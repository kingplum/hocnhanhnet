import { resolveGeminiApiKey } from './server/loadEnv.ts';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  createSessionToken,
  hashPassword,
  storage,
  toPublicEmailConfig,
  verifyPasswordHash,
  verifyPlaintextConstantTime,
  verifySessionToken,
} from './server/storage.ts';
import type { EmailPrivateConfig } from './server/storage.ts';
import {
  BUILTIN_THPT_TOPICS,
  computeNextRunAt,
  publishDraftToCms,
  removeArticleFromCms,
  runAutoPublishCycle,
  startAutoPublishScheduler,
} from './server/autoPublisher.ts';
import type {
  AdminProfile,
  AutoPublisherConfig,
  AutoTopicItem,
  CmsData,
  GradeLevel,
  StudentInquiry,
  SubjectName,
} from './src/types/hocnhanh.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const ALLOWED_IMG_WIDTHS = [320, 480, 640, 800, 1024, 1280, 1600];
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const UPLOADS_DIR = path.resolve(PUBLIC_DIR, 'uploads');
const ASSETS_DIR = path.resolve(PUBLIC_DIR, 'assets');
const IMG_CACHE_DIR = path.resolve(__dirname, '.data', 'img-cache');

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getAiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('MISSING_API_KEY')) {
    return {
      status: 503,
      message:
        'Hệ thống AI chưa nhận được GEMINI_API_KEY. Hãy kiểm tra file .env nằm cùng thư mục server.ts (dạng GEMINI_API_KEY=AIza...) rồi khởi động lại PM2 (--update-env), hoặc kiểm tra Settings > Secrets.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Khóa Gemini API không hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY trong file .env hoặc Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Hệ thống AI đang quá tải hạn mức tạm thời. Vui lòng thử lại sau vài giây.',
    };
  }
  return {
    status: 500,
    message: 'Không thể kết nối tới dịch vụ AI lúc này. Vui lòng thử lại sau.',
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('503') || msg.includes('500') || msg.includes('ECONNRESET');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Phiên quản trị không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.' });
    return;
  }
  next();
}

function getAppBaseUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL.trim().startsWith('http')) {
    return process.env.APP_URL.trim().replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function sendMailNotification(
  cfg: EmailPrivateConfig,
  toList: string[],
  subject: string,
  htmlBody: string,
): Promise<{ sent: boolean; detail: string }> {
  const recipients = toList.map((e) => e.trim()).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  if (!recipients.length) {
    return { sent: false, detail: 'Chưa cấu hình địa chỉ email nhận hợp lệ.' };
  }

  if (cfg.provider === 'gmail_oauth') {
    if (!cfg.gmailClientId || !cfg.gmailClientSecret || !cfg.gmailRefreshToken) {
      return { sent: false, detail: 'Chưa hoàn tất kết nối Gmail OAuth 2.0.' };
    }
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: cfg.gmailClientId,
        client_secret: cfg.gmailClientSecret,
        refresh_token: cfg.gmailRefreshToken,
        grant_type: 'refresh_token',
      }),
    });
    if (!tokenRes.ok) {
      return { sent: false, detail: 'Không thể làm mới Access Token Gmail OAuth.' };
    }
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return { sent: false, detail: 'Thiếu access_token từ Google OAuth.' };
    }

    const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`;
    const fromHeader = cfg.gmailEmail
      ? `=?UTF-8?B?${Buffer.from(cfg.fromName || 'HocNhanh', 'utf8').toString('base64')}?= <${cfg.gmailEmail}>`
      : 'me';
    const rawMime = [
      `From: ${fromHeader}`,
      `To: ${recipients.join(', ')}`,
      `Subject: ${encodedSubject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=UTF-8',
      '',
      htmlBody,
    ].join('\r\n');

    const rawBase64Url = Buffer.from(rawMime, 'utf8').toString('base64url');
    const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw: rawBase64Url }),
    });
    if (!sendRes.ok) {
      return { sent: false, detail: `Gmail API từ chối gửi mail (${sendRes.status}).` };
    }
    return { sent: true, detail: 'Đã gửi email thành công qua Gmail REST API (HTTPS 443).' };
  }

  // SMTP mode with dynamic nodemailer import so server never crashes if not installed
  if (!cfg.smtpHost || !cfg.smtpUser || !cfg.smtpPassword) {
    return { sent: false, detail: 'Thiếu thông tin máy chủ SMTP (Host / User / Password).' };
  }
  try {
    const nodemailerModule = (await import('nodemailer' as string)) as {
      default?: { createTransport: (opts: Record<string, unknown>) => { sendMail: (m: Record<string, unknown>) => Promise<unknown> } };
      createTransport?: (opts: Record<string, unknown>) => { sendMail: (m: Record<string, unknown>) => Promise<unknown> };
    };
    const nm = nodemailerModule.default || nodemailerModule;
    if (!nm.createTransport) {
      return { sent: false, detail: 'Không tìm thấy hàm createTransport của nodemailer.' };
    }
    const transporter = nm.createTransport({
      host: cfg.smtpHost,
      port: Number(cfg.smtpPort) || 465,
      secure: Boolean(cfg.smtpSecure),
      auth: {
        user: cfg.smtpUser,
        pass: cfg.smtpPassword,
      },
    });
    await transporter.sendMail({
      from: `"${cfg.fromName || 'HocNhanh'}" <${cfg.smtpUser}>`,
      to: recipients.join(', '),
      subject,
      html: htmlBody,
    });
    return { sent: true, detail: 'Đã gửi email thành công qua SMTP.' };
  } catch (err) {
    return {
      sent: false,
      detail: `Lỗi gửi SMTP (hãy đảm bảo đã cài nodemailer trên VPS): ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  message?: string;
  history?: ChatHistoryItem[];
  subject?: string;
  mode?: 'step_by_step' | 'socratic_hint';
  imageBase64?: string;
  imageMimeType?: string;
}

interface GenerateArticleRequestBody {
  subject?: string;
  topic?: string;
  grade?: string;
  examBlock?: string;
  style?: 'quick_summary' | 'memory_hacks' | 'exam_strategy' | 'deep_guide';
  scheduleSlotLabel?: string;
  durationMinutes?: number;
}

interface GenerateQuizRequestBody {
  subject?: string;
  topic?: string;
  grade?: string;
  difficulty?: 'foundation' | 'standard' | 'advanced';
  examMode?: 'thptqg_full' | 'topic_drill';
}

function parseCookies(header?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

async function createServer() {
  await storage.init();

  const autoPublisherDeps = {
    getAiClient,
    sendMail: sendMailNotification,
    escapeHtml,
    getDefaultBaseUrl: () =>
      (process.env.APP_URL && process.env.APP_URL.trim().startsWith('http')
        ? process.env.APP_URL.trim().replace(/\/+$/, '')
        : `http://localhost:${PORT}`),
  };
  startAutoPublishScheduler(autoPublisherDeps);

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '12mb' }));

  // Global X-Robots-Tag middleware
  app.use(async (req, res, next) => {
    try {
      if (req.path.startsWith('/admin') || req.path.startsWith('/api/') || req.path.startsWith('/auth/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      } else {
        const cms = await storage.getCms();
        res.setHeader('X-Robots-Tag', cms.allowSearchIndex ? 'index, follow' : 'noindex, nofollow');
      }
    } catch {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // Dynamic robots.txt
  app.get('/robots.txt', async (_req, res) => {
    const cms = await storage.getCms();
    res.type('text/plain');
    if (!cms.allowSearchIndex) {
      res.send('User-agent: *\nDisallow: /\n');
      return;
    }
    res.send('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /auth/\n');
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      storageMode: storage.getMode(),
      aiConfigured: Boolean(resolveGeminiApiKey()),
    });
  });

  // Public CMS endpoint (NEVER exposes private admin auth, SMTP secrets, or inquiries)
  app.get('/api/cms', async (_req, res) => {
    try {
      const cms = await storage.getCms();
      res.json({ cms });
    } catch {
      res.status(500).json({ error: 'Không thể tải dữ liệu CMS.' });
    }
  });

  // Safe local image optimizer endpoint (/api/img?src=/assets/...&w=800) with disk cache
  app.get('/api/img', async (req, res) => {
    const src = typeof req.query.src === 'string' ? req.query.src.trim() : '';
    const requestedW = Number(req.query.w) || 800;

    if (!src.startsWith('/assets/') && !src.startsWith('/uploads/')) {
      res.status(400).json({ error: 'Chỉ hỗ trợ tối ưu hóa hình ảnh nội bộ trong /assets/ hoặc /uploads/.' });
      return;
    }

    const allowedBase = src.startsWith('/uploads/') ? UPLOADS_DIR : ASSETS_DIR;
    const relativePart = src.replace(/^\/(uploads|assets)\//, '');
    const resolvedFile = path.resolve(allowedBase, relativePart);

    if (!resolvedFile.startsWith(allowedBase + path.sep) || !fs.existsSync(resolvedFile)) {
      res.status(404).json({ error: 'Không tìm thấy tệp hình ảnh.' });
      return;
    }

    const width =
      ALLOWED_IMG_WIDTHS.find((w) => w >= requestedW) ||
      ALLOWED_IMG_WIDTHS[ALLOWED_IMG_WIDTHS.length - 1];
    const acceptsWebp = (req.headers.accept || '').includes('image/webp');
    const format = acceptsWebp ? 'webp' : path.extname(resolvedFile).replace('.', '').toLowerCase() || 'jpeg';

    res.setHeader('Vary', 'Accept');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    try {
      const sharpMod = (await import('sharp' as string)) as {
        default?: (input: string) => {
          resize: (opts: { width: number; withoutEnlargement: boolean }) => {
            webp: (opts: { quality: number }) => { toFile: (out: string) => Promise<unknown> };
            jpeg: (opts: { quality: number }) => { toFile: (out: string) => Promise<unknown> };
          };
        };
      };
      const sharpFn = sharpMod.default;
      if (sharpFn) {
        if (!fs.existsSync(IMG_CACHE_DIR)) {
          fs.mkdirSync(IMG_CACHE_DIR, { recursive: true });
        }
        const stat = fs.statSync(resolvedFile);
        const cacheKey = crypto
          .createHash('sha1')
          .update(`${resolvedFile}:${stat.mtimeMs}:${width}:${format}`)
          .digest('hex');
        const cacheFile = path.join(IMG_CACHE_DIR, `${cacheKey}.${acceptsWebp ? 'webp' : 'jpg'}`);
        if (!fs.existsSync(cacheFile)) {
          const pipeline = sharpFn(resolvedFile).resize({ width, withoutEnlargement: true });
          if (acceptsWebp) {
            await pipeline.webp({ quality: 82 }).toFile(cacheFile);
          } else {
            await pipeline.jpeg({ quality: 84 }).toFile(cacheFile);
          }
        }
        res.type(acceptsWebp ? 'image/webp' : 'image/jpeg');
        res.sendFile(cacheFile);
        return;
      }
    } catch {
      // Fall back gracefully to serving the original local image if sharp isn't installed
    }

    res.sendFile(resolvedFile);
  });

  // Public student inquiry / consultation submission (saves DB first, notifies async)
  app.post('/api/inquiries', async (req, res) => {
    const body = (req.body || {}) as Partial<StudentInquiry>;
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    const grade = typeof body.grade === 'string' ? body.grade.trim().slice(0, 40) : 'Lớp 12';
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 200) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    if (!studentName || !email || !topic || !message) {
      res.status(400).json({ error: 'Vui lòng điền đầy đủ họ tên, email, chủ đề và nội dung.' });
      return;
    }

    const inquiry: StudentInquiry = {
      id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      studentName,
      email,
      grade,
      topic,
      message,
      createdAt: new Date().toISOString(),
    };

    try {
      await storage.addInquiry(inquiry);
      res.status(201).json({ ok: true, id: inquiry.id });

      // Async email notification (never blocks or fails student submission)
      const emailCfg = await storage.getEmailConfig();
      if (emailCfg.enableNotifications && emailCfg.notifyEmails) {
        const recipients = emailCfg.notifyEmails.split(',');
        const html = `
          <h3>Yêu cầu tư vấn / góp ý mới từ HocNhanh</h3>
          <p><strong>Học sinh:</strong> ${escapeHtml(studentName)} (${escapeHtml(grade)})</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Chủ đề:</strong> ${escapeHtml(topic)}</p>
          <p><strong>Nội dung:</strong><br/>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>
        `;
        void sendMailNotification(emailCfg, recipients, `[HocNhanh] Liên hệ mới: ${topic}`, html);
      }
      if (emailCfg.autoReplyStudent && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        const replyHtml = `
          <p>Chào ${escapeHtml(studentName)},</p>
          <p>HocNhanh đã nhận được yêu cầu <strong>${escapeHtml(topic)}</strong> của bạn và sẽ phản hồi sớm nhất.</p>
          <p>Chúc bạn ôn thi Đại học thật hiệu quả!</p>
        `;
        void sendMailNotification(emailCfg, [email], 'HocNhanh đã nhận được yêu cầu của bạn', replyHtml);
      }
    } catch {
      res.status(500).json({ error: 'Không thể lưu yêu cầu lúc này.' });
    }
  });

  // --- ADMIN AUTH ROUTES ---
  app.get('/api/admin/status', async (_req, res) => {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    const authRecord = await storage.getAdminAuth();
    res.json({
      configured: Boolean(envPass || authRecord),
      envManaged: Boolean(envPass),
      storageMode: storage.getMode(),
    });
  });

  // One-time bootstrap claim when ADMIN_PASSCODE is unset and no hash exists yet
  app.post('/api/admin/bootstrap', async (req, res) => {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    const existing = await storage.getAdminAuth();
    if (envPass || existing) {
      res.status(409).json({ error: 'Mật khẩu quản trị đã được thiết lập trước đó.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Mật khẩu quản trị phải có tối thiểu 8 ký tự.' });
      return;
    }

    const { hash, salt } = hashPassword(passcode);
    await storage.saveAdminAuth(hash, salt);
    const token = createSessionToken();
    res.json({ token, message: 'Đã thiết lập mật khẩu quản trị thành công.' });
  });

  app.post('/api/admin/login', async (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode) {
      res.status(400).json({ error: 'Vui lòng nhập mật khẩu quản trị.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSCODE?.trim();
    const authRecord = await storage.getAdminAuth();

    if (!envPass && !authRecord) {
      res.status(409).json({ error: 'Chưa thiết lập mật khẩu quản trị lần đầu.' });
      return;
    }

    let valid = false;
    if (envPass) {
      valid = verifyPlaintextConstantTime(passcode, envPass);
    } else if (authRecord) {
      valid = verifyPasswordHash(passcode, authRecord.passwordHash, authRecord.passwordSalt);
    }

    if (!valid) {
      res.status(401).json({ error: 'Mật khẩu quản trị không chính xác.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token });
  });

  // --- ADMIN PROTECTED ROUTES ---
  app.put('/api/admin/cms', requireAdminAuth, async (req, res) => {
    const cms = req.body?.cms as CmsData | undefined;
    if (!cms || typeof cms !== 'object' || !cms.brand || !cms.theme) {
      res.status(400).json({ error: 'Dữ liệu CMS không hợp lệ.' });
      return;
    }
    const saved = await storage.saveCms(cms);
    res.json({ cms: saved });
  });

  app.post('/api/admin/cms/reset', requireAdminAuth, async (_req, res) => {
    const cms = await storage.resetCms();
    res.json({ cms });
  });

  app.get('/api/admin/profile', requireAdminAuth, async (_req, res) => {
    const profile = await storage.getAdminProfile();
    res.json({ profile });
  });

  app.put('/api/admin/profile', requireAdminAuth, async (req, res) => {
    const body = (req.body?.profile || {}) as Partial<AdminProfile>;
    const current = await storage.getAdminProfile();
    const nextProfile: AdminProfile = {
      fullName: typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 150) : current.fullName,
      title: typeof body.title === 'string' ? body.title.trim().slice(0, 150) : current.title,
      email: typeof body.email === 'string' ? body.email.trim().slice(0, 180) : current.email,
      phone: typeof body.phone === 'string' ? body.phone.trim().slice(0, 60) : current.phone,
      avatarUrl: typeof body.avatarUrl === 'string' ? body.avatarUrl.trim().slice(0, 500) : current.avatarUrl,
      bio: typeof body.bio === 'string' ? body.bio.trim().slice(0, 1000) : current.bio,
    };
    const saved = await storage.saveAdminProfile(nextProfile);
    res.json({ profile: saved });
  });

  app.post('/api/admin/change-password', requireAdminAuth, async (req, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

    if (newPassword.length < 8) {
      res.status(400).json({ error: 'Mật khẩu mới cần tối thiểu 8 ký tự.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSCODE?.trim();
    const authRecord = await storage.getAdminAuth();

    let currentValid = false;
    if (envPass) {
      currentValid = verifyPlaintextConstantTime(currentPassword, envPass);
    } else if (authRecord) {
      currentValid = verifyPasswordHash(currentPassword, authRecord.passwordHash, authRecord.passwordSalt);
    }

    if (!currentValid) {
      res.status(401).json({ error: 'Mật khẩu hiện tại không đúng.' });
      return;
    }

    if (envPass) {
      res.status(400).json({
        error: 'Mật khẩu hiện đang được khóa theo biến môi trường ADMIN_PASSCODE trong .env. Hãy cập nhật ADMIN_PASSCODE trên server để đổi.',
      });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    await storage.saveAdminAuth(hash, salt);
    const freshToken = createSessionToken();
    res.json({ token: freshToken, message: 'Đổi mật khẩu thành công và đã cấp lại phiên đăng nhập mới.' });
  });

  // Admin Media Upload (local storage in public/uploads/)
  app.post('/api/admin/media/upload', requireAdminAuth, async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const originalName = typeof req.body?.name === 'string' ? req.body.name : 'image';
    const match = /^data:(image\/(?:png|jpeg|jpg|webp|svg\+xml));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Định dạng ảnh không hợp lệ (chỉ nhận PNG, JPG, WebP, SVG).' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Ảnh vượt quá giới hạn 4MB.' });
      return;
    }
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
    };
    const ext = extMap[mime] || 'jpg';
    const safeStem = originalName
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40) || 'media';
    const fileName = `${safeStem}-${Date.now()}.${ext}`;

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const dest = path.resolve(UPLOADS_DIR, fileName);
    if (!dest.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
      return;
    }
    fs.writeFileSync(dest, buffer);

    const url = `/uploads/${fileName}`;
    const cms = await storage.getCms();
    const mediaItem = {
      id: `media-${Date.now()}`,
      name: originalName.slice(0, 80),
      url,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    cms.media = [mediaItem, ...cms.media];
    await storage.saveCms(cms);
    res.json({ item: mediaItem, cms });
  });

  // Admin Email & Gmail OAuth Config
  app.get('/api/admin/email-config', requireAdminAuth, async (req, res) => {
    const cfg = await storage.getEmailConfig();
    res.json({
      config: toPublicEmailConfig(cfg),
      redirectUri: `${getAppBaseUrl(req)}/auth/gmail/callback`,
    });
  });

  app.put('/api/admin/email-config', requireAdminAuth, async (req, res) => {
    const body = (req.body || {}) as Partial<EmailPrivateConfig> & { disconnectGmail?: boolean };
    const current = await storage.getEmailConfig();
    const updated: EmailPrivateConfig = {
      provider: body.provider === 'smtp' ? 'smtp' : 'gmail_oauth',
      notifyEmails: typeof body.notifyEmails === 'string' ? body.notifyEmails.trim() : current.notifyEmails,
      enableNotifications:
        typeof body.enableNotifications === 'boolean' ? body.enableNotifications : current.enableNotifications,
      autoReplyStudent:
        typeof body.autoReplyStudent === 'boolean' ? body.autoReplyStudent : current.autoReplyStudent,
      gmailClientId: typeof body.gmailClientId === 'string' ? body.gmailClientId.trim() : current.gmailClientId,
      gmailClientSecret:
        typeof body.gmailClientSecret === 'string' && body.gmailClientSecret.trim()
          ? body.gmailClientSecret.trim()
          : current.gmailClientSecret,
      gmailRefreshToken: body.disconnectGmail ? '' : current.gmailRefreshToken,
      gmailEmail: body.disconnectGmail ? '' : current.gmailEmail,
      smtpHost: typeof body.smtpHost === 'string' ? body.smtpHost.trim() : current.smtpHost,
      smtpPort: typeof body.smtpPort === 'number' ? body.smtpPort : current.smtpPort,
      smtpSecure: typeof body.smtpSecure === 'boolean' ? body.smtpSecure : current.smtpSecure,
      smtpUser: typeof body.smtpUser === 'string' ? body.smtpUser.trim() : current.smtpUser,
      smtpPassword:
        typeof body.smtpPassword === 'string' && body.smtpPassword.trim()
          ? body.smtpPassword.trim()
          : current.smtpPassword,
      fromName: typeof body.fromName === 'string' ? body.fromName.trim() : current.fromName,
    };
    await storage.saveEmailConfig(updated);
    res.json({ config: toPublicEmailConfig(updated) });
  });

  app.post('/api/admin/email-test', requireAdminAuth, async (req, res) => {
    const to = typeof req.body?.to === 'string' ? req.body.to.trim() : '';
    const cfg = await storage.getEmailConfig();
    const targetList = to ? [to] : cfg.notifyEmails.split(',');
    const result = await sendMailNotification(
      cfg,
      targetList,
      '[HocNhanh] Kiểm tra kết nối gửi Email thành công',
      `<p>Xin chào,</p><p>Hệ thống gửi thông báo từ <strong>HocNhanh CMS</strong> đang hoạt động bình thường.</p>`,
    );
    if (!result.sent) {
      res.status(400).json({ error: result.detail });
      return;
    }
    res.json({ message: result.detail });
  });

  // Gmail OAuth 2.0 Start & Callback
  app.post('/api/admin/gmail/oauth-url', requireAdminAuth, async (req, res) => {
    const cfg = await storage.getEmailConfig();
    if (!cfg.gmailClientId || !cfg.gmailClientSecret) {
      res.status(400).json({ error: 'Vui lòng lưu Client ID và Client Secret trước khi kết nối Gmail.' });
      return;
    }
    const state = crypto.randomBytes(24).toString('hex');
    const redirectUri = `${getAppBaseUrl(req)}/auth/gmail/callback`;
    res.cookie('hn_gmail_state', state, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 10 * 60 * 1000,
    });
    const params = new URLSearchParams({
      client_id: cfg.gmailClientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.email',
      access_type: 'offline',
      prompt: 'consent',
      state,
    });
    res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
  });

  app.get('/auth/gmail/callback', async (req, res) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const cookies = parseCookies(req.headers.cookie);

    if (!code || !state || cookies.hn_gmail_state !== state) {
      res.status(400).send('Phiên xác thực Gmail OAuth không hợp lệ hoặc đã hết hạn. Bạn có thể đóng cửa sổ này.');
      return;
    }

    const cfg = await storage.getEmailConfig();
    const redirectUri = `${getAppBaseUrl(req)}/auth/gmail/callback`;
    try {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: cfg.gmailClientId,
          client_secret: cfg.gmailClientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });
      const tokenData = (await tokenRes.json()) as {
        refresh_token?: string;
        access_token?: string;
      };
      if (!tokenRes.ok || !tokenData.access_token) {
        res.status(400).send('Không lấy được mã truy cập từ Google. Hãy kiểm tra lại Client ID/Secret và Redirect URI.');
        return;
      }

      let email = cfg.gmailEmail;
      try {
        const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        if (userRes.ok) {
          const userInfo = (await userRes.json()) as { email?: string };
          if (userInfo.email) email = userInfo.email;
        }
      } catch {
        // Optional profile lookup
      }

      await storage.saveEmailConfig({
        ...cfg,
        provider: 'gmail_oauth',
        gmailRefreshToken: tokenData.refresh_token || cfg.gmailRefreshToken,
        gmailEmail: email,
      });

      res.clearCookie('hn_gmail_state');
      res.send(`<!doctype html><html lang="vi"><body style="font-family:sans-serif;padding:32px;text-align:center;">
        <h2>Kết nối Gmail OAuth 2.0 thành công!</h2>
        <p>Tài khoản: <strong>${escapeHtml(email || 'Đã xác thực')}</strong></p>
        <script>if(window.opener){window.opener.postMessage({type:'GMAIL_OAUTH_CONNECTED'},window.location.origin);window.close();}</script>
      </body></html>`);
    } catch {
      res.status(500).send('Có lỗi xảy ra khi hoàn tất kết nối Gmail.');
    }
  });

  // Admin Inquiries management
  app.get('/api/admin/inquiries', requireAdminAuth, async (_req, res) => {
    const inquiries = await storage.listInquiries();
    res.json({ inquiries });
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, async (req, res) => {
    const id = String(req.params.id || '');
    await storage.deleteInquiry(id);
    res.json({ ok: true });
  });

  // --- ADMIN AUTO-PUBLISHER & EDITORIAL REVIEW ROUTES ---
  app.get('/api/admin/auto-publisher', requireAdminAuth, async (_req, res) => {
    const state = await storage.getAutoPublisherState();
    res.json({ state });
  });

  app.put('/api/admin/auto-publisher/config', requireAdminAuth, async (req, res) => {
    const state = await storage.getAutoPublisherState();
    const body = (req.body || {}) as {
      config?: Partial<AutoPublisherConfig>;
      topicQueue?: AutoTopicItem[];
    };

    if (body.config && typeof body.config === 'object') {
      const incoming = body.config;
      const enabled = typeof incoming.enabled === 'boolean' ? incoming.enabled : state.config.enabled;
      const frequency =
        incoming.frequency === 'daily' ||
        incoming.frequency === 'every_2_days' ||
        incoming.frequency === 'every_3_days' ||
        incoming.frequency === 'weekly'
          ? incoming.frequency
          : state.config.frequency;
      const publishTime =
        typeof incoming.publishTime === 'string' && /^\d{1,2}:\d{2}$/.test(incoming.publishTime.trim())
          ? incoming.publishTime.trim()
          : state.config.publishTime;

      const scheduleChanged =
        enabled !== state.config.enabled ||
        frequency !== state.config.frequency ||
        publishTime !== state.config.publishTime;

      state.config = {
        ...state.config,
        enabled,
        engine: incoming.engine === 'internal_engine' ? 'internal_engine' : 'gemini_free',
        enableWebResearch:
          typeof incoming.enableWebResearch === 'boolean'
            ? incoming.enableWebResearch
            : state.config.enableWebResearch,
        publishMode:
          incoming.publishMode === 'manual_approval' || incoming.publishMode === 'instant_publish'
            ? incoming.publishMode
            : 'review_then_auto_publish',
        reviewLeadHours:
          typeof incoming.reviewLeadHours === 'number' && Number.isFinite(incoming.reviewLeadHours)
            ? Math.max(1, Math.min(168, Math.round(incoming.reviewLeadHours)))
            : state.config.reviewLeadHours,
        frequency,
        publishTime,
        notifyAdminEmail:
          typeof incoming.notifyAdminEmail === 'boolean'
            ? incoming.notifyAdminEmail
            : state.config.notifyAdminEmail,
        autoCycleBuiltInTopics:
          typeof incoming.autoCycleBuiltInTopics === 'boolean'
            ? incoming.autoCycleBuiltInTopics
            : state.config.autoCycleBuiltInTopics,
        showPublishedOnHome:
          typeof incoming.showPublishedOnHome === 'boolean'
            ? incoming.showPublishedOnHome
            : state.config.showPublishedOnHome,
        nextRunAt: enabled
          ? scheduleChanged || !state.config.nextRunAt
            ? computeNextRunAt(frequency, publishTime, new Date(), false)
            : state.config.nextRunAt
          : undefined,
      };
    }

    if (Array.isArray(body.topicQueue)) {
      state.topicQueue = body.topicQueue
        .slice(0, 100)
        .map((t): AutoTopicItem => {
          const style: AutoTopicItem['style'] =
            t.style === 'quick_summary' ||
            t.style === 'exam_strategy' ||
            t.style === 'deep_guide'
              ? t.style
              : 'memory_hacks';
          const status: AutoTopicItem['status'] = t.status === 'done' ? 'done' : 'queued';
          return {
            id: String(t.id || `topic-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`),
            subject: (t.subject || 'Toán học') as SubjectName,
            grade: (t.grade || 'Lớp 12') as GradeLevel,
            topic: String(t.topic || '').trim().slice(0, 220),
            keywords: String(t.keywords || '').trim().slice(0, 300),
            style,
            status,
            createdAt: String(t.createdAt || new Date().toISOString().slice(0, 10)),
          };
        })
        .filter((t) => t.topic.length > 0);
    }

    const saved = await storage.saveAutoPublisherState(state);
    res.json({ state: saved });
  });

  app.post('/api/admin/auto-publisher/seed-topics', requireAdminAuth, async (_req, res) => {
    const state = await storage.getAutoPublisherState();
    const existingSet = new Set(state.topicQueue.map((t) => t.topic.toLowerCase()));
    const today = new Date().toISOString().slice(0, 10);
    const additions: AutoTopicItem[] = [];
    for (const item of BUILTIN_THPT_TOPICS) {
      if (!existingSet.has(item.topic.toLowerCase())) {
        additions.push({
          id: `topic-preset-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          subject: item.subject,
          grade: item.grade,
          topic: item.topic,
          keywords: item.keywords,
          style: item.style,
          status: 'queued',
          createdAt: today,
        });
      }
    }
    state.topicQueue = [...state.topicQueue, ...additions].slice(0, 100);
    const saved = await storage.saveAutoPublisherState(state);
    res.json({ state: saved, addedCount: additions.length });
  });

  app.post('/api/admin/auto-publisher/run-now', requireAdminAuth, async (req, res) => {
    const body = (req.body || {}) as {
      customTopic?: {
        subject?: SubjectName;
        grade?: GradeLevel;
        topic?: string;
        keywords?: string;
        style?: AutoTopicItem['style'];
      };
    };
    try {
      const custom =
        body.customTopic && typeof body.customTopic.topic === 'string' && body.customTopic.topic.trim()
          ? {
              subject: (body.customTopic.subject || 'Toán học') as SubjectName,
              grade: (body.customTopic.grade || 'Lớp 12') as GradeLevel,
              topic: body.customTopic.topic.trim().slice(0, 220),
              keywords: typeof body.customTopic.keywords === 'string' ? body.customTopic.keywords.trim().slice(0, 300) : '',
              style: body.customTopic.style || 'memory_hacks',
            }
          : undefined;

      const result = await runAutoPublishCycle(autoPublisherDeps, {
        manual: true,
        baseUrl: getAppBaseUrl(req),
        customTopic: custom,
      });
      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      const rawMsg = err instanceof Error ? err.message : String(err);
      const isBusinessErr = rawMsg.includes('Hàng đợi chủ đề') || rawMsg.includes('Gemini không trả về');
      res.status(isBusinessErr ? 400 : formatted.status).json({
        error: isBusinessErr ? rawMsg : formatted.message,
      });
    }
  });

  app.put('/api/admin/auto-publisher/articles/:id', requireAdminAuth, async (req, res) => {
    const id = String(req.params.id || '');
    const state = await storage.getAutoPublisherState();
    const draft = state.drafts.find((d) => d.id === id);
    if (!draft) {
      res.status(404).json({ error: 'Không tìm thấy bài viết cần chỉnh sửa.' });
      return;
    }

    const patch = (req.body?.article || {}) as Partial<typeof draft.article>;
    draft.article = {
      ...draft.article,
      title: typeof patch.title === 'string' && patch.title.trim() ? patch.title.trim().slice(0, 240) : draft.article.title,
      summary: typeof patch.summary === 'string' ? patch.summary.trim().slice(0, 600) : draft.article.summary,
      markdownContent:
        typeof patch.markdownContent === 'string' ? patch.markdownContent : draft.article.markdownContent,
      keyPoints: Array.isArray(patch.keyPoints)
        ? patch.keyPoints.map((x) => String(x).trim()).filter(Boolean)
        : draft.article.keyPoints,
      memoryHacks: Array.isArray(patch.memoryHacks)
        ? patch.memoryHacks.map((x) => String(x).trim()).filter(Boolean)
        : draft.article.memoryHacks,
      commonTraps: Array.isArray(patch.commonTraps)
        ? patch.commonTraps.map((x) => String(x).trim()).filter(Boolean)
        : draft.article.commonTraps,
    };

    let updatedCms: CmsData | undefined;
    if (draft.status === 'published') {
      updatedCms = await publishDraftToCms(draft, state.config.showPublishedOnHome);
    }

    const saved = await storage.saveAutoPublisherState(state);
    res.json({ state: saved, draft, cms: updatedCms });
  });

  app.post('/api/admin/auto-publisher/articles/:id/approve', requireAdminAuth, async (req, res) => {
    const id = String(req.params.id || '');
    const state = await storage.getAutoPublisherState();
    const draft = state.drafts.find((d) => d.id === id);
    if (!draft) {
      res.status(404).json({ error: 'Không tìm thấy bài viết cần duyệt.' });
      return;
    }

    const cms = await publishDraftToCms(draft, state.config.showPublishedOnHome);
    draft.status = 'published';
    draft.publishedAt = new Date().toISOString();
    draft.autoPublishAt = undefined;
    state.logs = [
      {
        id: `log-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        timestamp: new Date().toISOString(),
        level: 'success' as const,
        message: `[Admin duyệt] Đã duyệt và đăng ngay bài "${draft.article.title}" lên trang công khai.`,
      },
      ...state.logs,
    ].slice(0, 60);

    const saved = await storage.saveAutoPublisherState(state);
    res.json({ state: saved, draft, cms });
  });

  app.post('/api/admin/auto-publisher/articles/:id/reject', requireAdminAuth, async (req, res) => {
    const id = String(req.params.id || '');
    const state = await storage.getAutoPublisherState();
    const draft = state.drafts.find((d) => d.id === id);
    if (!draft) {
      res.status(404).json({ error: 'Không tìm thấy bài viết.' });
      return;
    }

    let cms: CmsData | undefined;
    if (draft.status === 'published') {
      cms = await removeArticleFromCms(draft.article.id);
    }
    draft.status = 'rejected';
    draft.autoPublishAt = undefined;
    state.logs = [
      {
        id: `log-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        timestamp: new Date().toISOString(),
        level: 'info' as const,
        message: `[Admin hủy đăng] Đã hủy/gỡ bài "${draft.article.title}".`,
      },
      ...state.logs,
    ].slice(0, 60);

    const saved = await storage.saveAutoPublisherState(state);
    res.json({ state: saved, draft, cms });
  });

  app.delete('/api/admin/auto-publisher/articles/:id', requireAdminAuth, async (req, res) => {
    const id = String(req.params.id || '');
    const state = await storage.getAutoPublisherState();
    const target = state.drafts.find((d) => d.id === id);
    let cms: CmsData | undefined;
    if (target && target.status === 'published') {
      cms = await removeArticleFromCms(target.article.id);
    }
    state.drafts = state.drafts.filter((d) => d.id !== id);
    const saved = await storage.saveAutoPublisherState(state);
    res.json({ state: saved, cms });
  });

  // --- GEMINI AI ROUTES ---
  // 1. 24/7 AI Tutor Chatbot (Streaming SSE + Multimodal image support)
  app.post('/api/ai/chat', async (req, res) => {
    const body = (req.body || {}) as ChatRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject : 'Tổng hợp THPT';
    const mode = body.mode === 'socratic_hint' ? 'socratic_hint' : 'step_by_step';
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const imageMimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType.trim() : 'image/jpeg';

    if (!message && !imageBase64) {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi hoặc tải ảnh bài tập lên.' });
      return;
    }

    const modeGuidance =
      mode === 'socratic_hint'
        ? 'Chế độ Gợi ý tư duy: Không đưa đáp án cuối cùng ngay lập tức trừ khi học sinh yêu cầu; hãy phân tích dữ kiện, nhắc lại công thức liên quan và đặt 1-2 câu hỏi dẫn dắt để học sinh tự tìm ra bước tiếp theo.'
        : 'Chế độ Giải chi tiết từng bước: Trình bày lời giải rõ ràng theo từng bước (Bước 1, Bước 2...), nêu rõ công thức áp dụng, đáp án cuối cùng in đậm, kèm 1 mẹo giải nhanh hoặc lưu ý tránh sai lầm khi thi THPTQG.';

    const systemInstruction = [
      'Bạn là AI Gia Sư 24/7 của nền tảng học tập HocNhanh dành cho học sinh THPT (lớp 10, 11, 12) ôn thi Đại học tại Việt Nam.',
      `Môn học đang ưu tiên: ${subject}.`,
      modeGuidance,
      'Trả lời hoàn toàn bằng tiếng Việt chuẩn xác, dễ hiểu, định dạng Markdown gọn gàng (tiêu đề ngắn, gạch đầu dòng, công thức viết rõ ràng).',
      'Giữ giọng văn thân thiện, khích lệ, đi thẳng vào trọng tâm kiến thức.',
    ].join('\n');

    const transcriptParts: string[] = [];
    if (history.length > 0) {
      transcriptParts.push('Ngữ cảnh hội thoại gần đây:');
      for (const item of history) {
        if (item && typeof item.content === 'string') {
          const speaker = item.role === 'assistant' ? 'Gia sư AI' : 'Học sinh';
          transcriptParts.push(`${speaker}: ${item.content.slice(0, 1200)}`);
        }
      }
      transcriptParts.push('---');
    }
    transcriptParts.push(
      `Câu hỏi hiện tại của học sinh: ${message || 'Hãy phân tích và giải bài tập trong ảnh đính kèm.'}`,
    );

    const inputBlocks: Array<
      { type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string }
    > = [];

    if (imageBase64) {
      const cleanedBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      inputBlocks.push({
        type: 'image',
        mime_type: imageMimeType || 'image/jpeg',
        data: cleanedBase64,
      });
    }
    inputBlocks.push({ type: 'text', text: transcriptParts.join('\n') });

    try {
      const ai = getAiClient();
      const stream = await ai.interactions.create({
        model: MODEL_NAME,
        input: inputBlocks,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        stream: true,
        store: false,
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const formatted = formatApiError(err);
      if (!res.headersSent) {
        res.status(formatted.status).json({ error: formatted.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  // 2. AI Auto-Article Generator synced to Student's Study Schedule
  app.post('/api/ai/generate-article', async (req, res) => {
    const body = (req.body || {}) as GenerateArticleRequestBody;
    const subject = typeof body.subject === 'string' && body.subject.trim() ? body.subject.trim() : 'Toán học';
    const topic = typeof body.topic === 'string' && body.topic.trim() ? body.topic.trim() : '';
    const grade = typeof body.grade === 'string' && body.grade.trim() ? body.grade.trim() : 'Lớp 12';
    const examBlock = typeof body.examBlock === 'string' && body.examBlock.trim() ? body.examBlock.trim() : 'THPTQG';
    const style = body.style || 'memory_hacks';
    const scheduleSlotLabel =
      typeof body.scheduleSlotLabel === 'string' ? body.scheduleSlotLabel : 'Lịch ôn tập cá nhân';
    const durationMinutes =
      typeof body.durationMinutes === 'number' && body.durationMinutes > 0 ? body.durationMinutes : 45;

    if (!topic) {
      res.status(400).json({ error: 'Vui lòng chọn hoặc nhập chủ đề bài học cần tạo.' });
      return;
    }

    const styleDescriptions: Record<string, string> = {
      quick_summary:
        'Tóm tắt siêu tốc 5 phút: Cô đọng toàn bộ công thức cốt lõi, sơ đồ ý chính để ôn nhanh ngay trước giờ học.',
      memory_hacks:
        'Mẹo ghi nhớ & Kỹ thuật giải nhanh: Câu thần chú dễ thuộc, mẹo loại trừ đáp án trắc nghiệm, bấm máy tính nhanh và các bẫy hay mất điểm.',
      exam_strategy:
        'Chiến lược ăn điểm THPTQG: Phân tích mức độ xuất hiện trong đề thi Đại học, ví dụ minh họa có lời giải chuẩn và chiến thuật phân bổ thời gian.',
      deep_guide:
        'Hiểu bản chất chuyên sâu: Giải thích gốc rễ vấn đề, phương pháp tư duy ngược và bài tập vận dụng cao.',
    };

    const prompt = [
      `Hãy soạn một bài viết học tập chất lượng cao cho học sinh THPT Việt Nam (${grade}, định hướng ${examBlock}).`,
      `Môn học: ${subject}`,
      `Chủ đề: ${topic}`,
      `Khung giờ học trong lịch trình: ${scheduleSlotLabel} (Thời lượng ${durationMinutes} phút)`,
      `Phong cách tối ưu: ${styleDescriptions[style] || styleDescriptions.memory_hacks}`,
      'Yêu cầu nội dung chính xác theo chương trình GDPT mới của Bộ GD&ĐT Việt Nam, súc tích, thực chiến, có đúng 3 câu hỏi trắc nghiệm tự kiểm tra nhanh ở cuối bài kèm giải thích ngắn.',
    ].join('\n');

    try {
      const ai = getAiClient();
      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction:
            'Bạn là biên tập viên học thuật cao cấp của HocNhanh chuyên viết bài mẹo học và tổng ôn thi Đại học cho học sinh cấp 3 Việt Nam. Luôn trả về JSON hợp lệ đúng theo schema.',
          generation_config: { thinking_level: 'low' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                summary: { type: 'string' },
                readMinutes: { type: 'integer' },
                keyPoints: { type: 'array', items: { type: 'string' } },
                memoryHacks: { type: 'array', items: { type: 'string' } },
                commonTraps: { type: 'array', items: { type: 'string' } },
                markdownContent: { type: 'string' },
                quickQuiz: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      question: { type: 'string' },
                      options: { type: 'array', items: { type: 'string' } },
                      correctIndex: { type: 'integer' },
                      explanation: { type: 'string' },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation'],
                  },
                },
              },
              required: [
                'title',
                'summary',
                'readMinutes',
                'keyPoints',
                'memoryHacks',
                'commonTraps',
                'markdownContent',
                'quickQuiz',
              ],
            },
          },
        }),
      );

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'AI không trả về dữ liệu bài viết. Vui lòng thử lại.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({
        article: {
          ...parsed,
          subject,
          grade,
          topic,
          style,
          scheduleSlotLabel,
        },
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. AI Authentic THPTQG Mock Exam Generator (Full 3-part 2025-2026 structure or 15-question Topic Drill)
  app.post('/api/ai/generate-quiz', async (req, res) => {
    const body = (req.body || {}) as GenerateQuizRequestBody;
    const subject = typeof body.subject === 'string' && body.subject.trim() ? body.subject.trim() : 'Toán học';
    const topic = typeof body.topic === 'string' && body.topic.trim() ? body.topic.trim() : 'Tổng hợp chương trình THPTQG 2025–2026';
    const grade = typeof body.grade === 'string' && body.grade.trim() ? body.grade.trim() : 'Lớp 12';
    const difficulty = body.difficulty || 'standard';
    const examMode = body.examMode === 'topic_drill' ? 'topic_drill' : 'thptqg_full';

    const diffMap: Record<string, string> = {
      foundation: 'Nhận biết - Thông hiểu (Mục tiêu 7-8 điểm)',
      standard: 'Chuẩn ma trận đề thi tốt nghiệp THPT Quốc Gia 2025-2026 (70% nền tảng + 30% vận dụng/vận dụng cao)',
      advanced: 'Phân loại cao (Mục tiêu chinh phục 9+ Đại học)',
    };

    const isMath = subject === 'Toán học';
    const isEnglish = subject === 'Tiếng Anh';

    let prompt = '';
    let defaultDuration = 50;
    let defaultStructureLabel = '';
    let scoringWeights = { mcqPoints: 0.25, shortAnswerPoints: 0.25 };

    if (examMode === 'topic_drill') {
      defaultDuration = 25;
      defaultStructureLabel = '15 câu chuyên đề chọn lọc chuẩn THPTQG';
      prompt = [
        `Hãy biên soạn một đề luyện chuyên đề thực chiến gồm ĐÚNG 15 câu hỏi trắc nghiệm 4 lựa chọn (A, B, C, D) bám sát cấu trúc đề thi tốt nghiệp THPT Quốc Gia 2025–2026 (chương trình GDPT 2018).`,
        `Môn: ${subject} (${grade})`,
        `Trọng tâm chuyên đề: ${topic}`,
        `Mức độ: ${diffMap[difficulty] || diffMap.standard}`,
        'Đảm bảo phân hóa từ nhận biết đến vận dụng, kiểm tra kỹ toàn bộ phép tính, đáp án chính xác tuyệt đối và có lời giải ngắn gọn, rõ ràng cho từng câu.',
        'Để mảng trueFalseQuestions và shortAnswerQuestions là mảng rỗng [].',
      ].join('\n');
    } else if (isEnglish) {
      defaultDuration = 50;
      defaultStructureLabel = '25 câu chuẩn cấu trúc Tiếng Anh THPTQG 2025–2026 (Điền từ, Sắp xếp, Đọc hiểu)';
      prompt = [
        `Hãy biên soạn một ĐỀ THI THỬ TỐT NGHIỆP THPT QUỐC GIA 2025–2026 MÔN TIẾNG ANH gồm ĐÚNG 25 câu trắc nghiệm 4 lựa chọn (A, B, C, D) bám sát cấu trúc thật của Bộ GD&ĐT:`,
        '- Câu 1–6: Đọc điền thông báo/tờ rơi (ghi rõ đoạn văn vào trường passage của câu 1, sectionTitle cho câu 1).',
        '- Câu 7–11: Sắp xếp đoạn hội thoại / lá thư / đoạn văn (5 câu chuẩn format a-b-c-d-e).',
        '- Câu 12–16: Đọc điền cấu trúc câu hoàn chỉnh (ghi đoạn văn vào trường passage của câu 12).',
        '- Câu 17–25: Đọc hiểu chuyên sâu 9 câu (ghi đoạn văn học thuật ~220 từ vào trường passage của câu 17, gồm từ vựng, đại từ thay thế, paraphrase, NOT true, suy luận, ý chính).',
        `Chủ đề gợi ý lồng ghép: ${topic}. Mức độ: ${diffMap[difficulty] || diffMap.standard}.`,
        'Giải thích đáp án bằng tiếng Việt rõ ràng. Để mảng trueFalseQuestions và shortAnswerQuestions là mảng rỗng [].',
      ].join('\n');
    } else {
      const mcqCount = isMath ? 12 : 18;
      defaultDuration = isMath ? 90 : 50;
      scoringWeights = { mcqPoints: 0.25, shortAnswerPoints: isMath ? 0.5 : 0.25 };
      defaultStructureLabel = `${mcqCount} Trắc nghiệm + 4 Đúng/Sai (16 ý) + 6 Trả lời ngắn`;
      prompt = [
        `Hãy biên soạn một ĐỀ THI THỬ TỐT NGHIỆP THPT QUỐC GIA 2025–2026 HOÀN CHỈNH chuẩn cấu trúc 3 phần mới nhất của Bộ GD&ĐT Việt Nam (Chương trình GDPT 2018):`,
        `Môn: ${subject} (${grade})`,
        `Trọng tâm kiến thức: ${topic}`,
        `Mức độ: ${diffMap[difficulty] || diffMap.standard}`,
        `YÊU CẦU SỐ LƯỢNG CHÍNH XÁC:`,
        `1. questions (PHẦN I - Nhiều lựa chọn A/B/C/D): ĐÚNG ${mcqCount} câu hỏi (mỗi câu 0,25 điểm), ghi sectionTitle ở câu 1.`,
        `2. trueFalseQuestions (PHẦN II - Trắc nghiệm Đúng/Sai): ĐÚNG 4 câu hỏi bài toán thực tế/thí nghiệm/khảo sát, mỗi câu có ĐÚNG 4 ý a, b, c, d với giá trị boolean isTrue chính xác và lời giải thích chi tiết từng ý.`,
        `3. shortAnswerQuestions (PHẦN III - Trả lời ngắn): ĐÚNG 6 câu hỏi tính toán có đáp số là một con số gọn gàng (nhập vào correctAnswer dưới dạng số thập phân dấu chấm, ví dụ "48" hoặc "2.45"), kèm đơn vị (unit) và lời giải rõ ràng.`,
        'BẮT BUỘC tự kiểm tra lại toàn bộ phép tính toán học/vật lý/hóa học/sinh học trước khi xuất JSON để đáp án đúng tuyệt đối 100%.',
      ].join('\n');
    }

    try {
      const ai = getAiClient();
      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction:
            'Bạn là chuyên gia ra đề thi tốt nghiệp THPT Quốc Gia của Bộ GD&ĐT Việt Nam theo chương trình GDPT 2018. Luôn xuất JSON hợp lệ đúng schema, câu hỏi chất lượng cao sát đề thi thật 2025-2026 và kiểm tra kỹ đáp án số học.',
          generation_config: { thinking_level: 'low' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                durationMinutes: { type: 'integer' },
                questions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      sectionTitle: { type: 'string' },
                      passage: { type: 'string' },
                      question: { type: 'string' },
                      options: { type: 'array', items: { type: 'string' } },
                      correctIndex: { type: 'integer' },
                      explanation: { type: 'string' },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation'],
                  },
                },
                trueFalseQuestions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      prompt: { type: 'string' },
                      statements: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            label: { type: 'string' },
                            text: { type: 'string' },
                            isTrue: { type: 'boolean' },
                            explanation: { type: 'string' },
                          },
                          required: ['label', 'text', 'isTrue', 'explanation'],
                        },
                      },
                    },
                    required: ['prompt', 'statements'],
                  },
                },
                shortAnswerQuestions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      question: { type: 'string' },
                      correctAnswer: { type: 'string' },
                      unit: { type: 'string' },
                      explanation: { type: 'string' },
                    },
                    required: ['question', 'correctAnswer', 'explanation'],
                  },
                },
              },
              required: ['title', 'durationMinutes', 'questions', 'trueFalseQuestions', 'shortAnswerQuestions'],
            },
          },
        }),
      );

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Không tạo được đề thi thử. Vui lòng thử lại.' });
        return;
      }

      const parsed = JSON.parse(rawJson) as {
        title?: string;
        durationMinutes?: number;
        questions?: unknown[];
        trueFalseQuestions?: unknown[];
        shortAnswerQuestions?: unknown[];
      };
      res.json({
        quiz: {
          ...parsed,
          durationMinutes: parsed.durationMinutes || defaultDuration,
          examCode: `Mã đề AI-${String(Math.floor(100 + Math.random() * 900))}`,
          structureLabel: defaultStructureLabel,
          scoringWeights,
        },
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Serve static uploads and public assets reliably in both dev and production
  app.use('/uploads', express.static(UPLOADS_DIR));
  app.use('/assets', express.static(ASSETS_DIR));

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: hmrEnabled ? { server: httpServer } : false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexFile = path.join(distPath, 'index.html');
    app.use(express.static(distPath, { index: false }));

    // Express 4 & 5 compatible SPA fallback (replaces Express 5-only '/{*splat}' that caused 'Cannot GET /')
    app.use(async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      if (req.path.startsWith('/api/') || req.path.startsWith('/auth/')) {
        next();
        return;
      }
      if (!fs.existsSync(indexFile)) {
        res
          .status(503)
          .type('text/plain; charset=utf-8')
          .send('Chưa tìm thấy dist/index.html. Vui lòng chạy "npm run build" rồi khởi động lại PM2.');
        return;
      }
      let html = fs.readFileSync(indexFile, 'utf8');
      try {
        const cms = await storage.getCms();
        const isAdmin = req.path.startsWith('/admin');
        const robotsValue = isAdmin || !cms.allowSearchIndex ? 'noindex, nofollow' : 'index, follow';
        const pageKey = req.path.replace(/^\/+/, '').split('/')[0] || 'home';
        const pageSeo = cms.pages[pageKey] || cms.pages.home;
        const title = escapeHtml(pageSeo?.title || 'HocNhanh - Mẹo Học Cấp 3 & Ôn Thi Đại Học AI');
        const desc = escapeHtml(pageSeo?.description || '');
        const ogTitle = escapeHtml(pageSeo?.ogTitle || title);
        const ogDesc = escapeHtml(pageSeo?.ogDescription || desc);
        const ogImage = pageSeo?.ogImage ? `<meta property="og:image" content="${escapeHtml(pageSeo.ogImage)}" />` : '';

        html = html
          .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
            `<meta name="description" content="${desc}" />`,
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
            `<meta property="og:title" content="${ogTitle}" />`,
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
            `<meta property="og:description" content="${ogDesc}" />`,
          )
          .replace(
            '</head>',
            `<meta name="robots" content="${robotsValue}" />\n${ogImage}\n</head>`,
          );
      } catch {
        // Keep base index.html if CMS read fails
      }
      res.type('text/html; charset=utf-8').send(html);
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`HocNhanh server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
