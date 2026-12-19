import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_CMS } from '../src/data/defaultCms.ts';
import type {
  AdminProfile,
  AutoPublisherState,
  CmsData,
  EmailPublicConfig,
  StudentInquiry,
} from '../src/types/hocnhanh.ts';

export interface EmailPrivateConfig {
  provider: 'gmail_oauth' | 'smtp';
  notifyEmails: string;
  enableNotifications: boolean;
  autoReplyStudent: boolean;
  gmailClientId: string;
  gmailClientSecret: string;
  gmailRefreshToken: string;
  gmailEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPassword: string;
  fromName: string;
}

interface AdminAuthRecord {
  passwordHash: string;
  passwordSalt: string;
  updatedAt: string;
}

interface LocalDbSchema {
  cms: CmsData;
  adminAuth: AdminAuthRecord | null;
  adminProfile: AdminProfile;
  emailConfig: EmailPrivateConfig;
  inquiries: StudentInquiry[];
  autoPublisher: AutoPublisherState;
}

const __storageDir = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__storageDir, '..', '.data');
const JSON_DB_PATH = path.join(DATA_DIR, 'hocnhanh-db.json');

const DEFAULT_ADMIN_PROFILE: AdminProfile = {
  fullName: 'Quản trị viên HocNhanh',
  title: 'Biên tập viên Học thuật THPT',
  email: 'admin@hocnhanh.edu.vn',
  phone: '',
  avatarUrl: '',
  bio: 'Quản lý kho công thức, mẹo học cấp 3, ngân hàng đề thi THPTQG và cấu hình hệ thống AI.',
};

const DEFAULT_EMAIL_CONFIG: EmailPrivateConfig = {
  provider: 'gmail_oauth',
  notifyEmails: '',
  enableNotifications: false,
  autoReplyStudent: false,
  gmailClientId: '',
  gmailClientSecret: '',
  gmailRefreshToken: '',
  gmailEmail: '',
  smtpHost: 'smtp.gmail.com',
  smtpPort: 465,
  smtpSecure: true,
  smtpUser: '',
  smtpPassword: '',
  fromName: 'HocNhanh - Ôn thi Đại học AI',
};

const DEFAULT_AUTO_PUBLISHER_STATE: AutoPublisherState = {
  config: {
    enabled: false,
    engine: 'gemini_free',
    enableWebResearch: true,
    publishMode: 'review_then_auto_publish',
    reviewLeadHours: 6,
    frequency: 'daily',
    publishTime: '07:30',
    notifyAdminEmail: true,
    autoCycleBuiltInTopics: true,
    showPublishedOnHome: true,
  },
  topicQueue: [
    {
      id: 'topic-seed-1',
      subject: 'Toán học',
      grade: 'Lớp 12',
      topic: 'Mẹo giải nhanh bài toán Cực trị hàm hợp & hàm trị tuyệt đối thi THPTQG',
      keywords: 'đạo hàm hàm hợp, số điểm cực trị, ghép trục, bấm máy Casio 580',
      style: 'memory_hacks',
      status: 'queued',
      createdAt: '2026-08-24',
    },
    {
      id: 'topic-seed-2',
      subject: 'Vật lý',
      grade: 'Lớp 12',
      topic: 'Kỹ thuật Vòng tròn lượng giác giải siêu tốc Dao động điều hòa',
      keywords: 'vòng tròn lượng giác, pha ban đầu, quãng đường cực đại, thời gian ngắn nhất',
      style: 'exam_strategy',
      status: 'queued',
      createdAt: '2026-08-24',
    },
    {
      id: 'topic-seed-3',
      subject: 'Hóa học',
      grade: 'THPTQG',
      topic: 'Bảo toàn Electron & Bảo toàn khối lượng: 5 bẫy hay sai nhất đề Hóa 12',
      keywords: 'bảo toàn electron, kim loại tác dụng HNO3, muối amoni NH4NO3, bài toán este',
      style: 'memory_hacks',
      status: 'queued',
      createdAt: '2026-08-24',
    },
    {
      id: 'topic-seed-4',
      subject: 'Ôn thi',
      grade: 'THPTQG',
      topic: 'Lộ trình quản lý thời gian ôn thi Đại học theo chu kỳ Pomodoro & Spaced Repetition',
      keywords: 'pomodoro 25/5, lặp lại ngắt quãng, phân bổ thời gian 3 môn tổ hợp, chống quên',
      style: 'deep_guide',
      status: 'queued',
      createdAt: '2026-08-24',
    },
  ],
  drafts: [],
  logs: [],
};

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPasswordHash(password: string, hash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  const bufA = Buffer.from(derived, 'hex');
  const bufB = Buffer.from(hash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPlaintextConstantTime(input: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(input).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'admin',
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function toPublicEmailConfig(cfg: EmailPrivateConfig): EmailPublicConfig {
  return {
    provider: cfg.provider,
    notifyEmails: cfg.notifyEmails,
    enableNotifications: cfg.enableNotifications,
    autoReplyStudent: cfg.autoReplyStudent,
    gmailClientId: cfg.gmailClientId,
    hasGmailClientSecret: Boolean(cfg.gmailClientSecret),
    gmailConnected: Boolean(cfg.gmailRefreshToken),
    gmailEmail: cfg.gmailEmail,
    smtpHost: cfg.smtpHost,
    smtpPort: cfg.smtpPort,
    smtpSecure: cfg.smtpSecure,
    smtpUser: cfg.smtpUser,
    hasSmtpPassword: Boolean(cfg.smtpPassword),
    fromName: cfg.fromName,
  };
}

interface MysqlPoolLike {
  execute: (sql: string, params?: unknown[]) => Promise<[unknown, unknown]>;
}

class DualStorage {
  private pool: MysqlPoolLike | null = null;
  private mode: 'mysql' | 'json' = 'json';
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    const host = process.env.DB_HOST?.trim();
    const database = process.env.DB_NAME?.trim();
    const user = process.env.DB_USER?.trim();
    const password = process.env.DB_PASSWORD ?? '';
    const port = Number(process.env.DB_PORT) || 3306;

    if (host && database && user) {
      try {
        const mysqlModule = (await import('mysql2/promise' as string)) as {
          createPool: (cfg: Record<string, unknown>) => MysqlPoolLike;
        };
        this.pool = mysqlModule.createPool({
          host,
          port,
          database,
          user,
          password,
          waitForConnections: true,
          connectionLimit: 10,
          charset: 'utf8mb4',
        });
        await this.ensureMysqlTables();
        this.mode = 'mysql';
        this.initialized = true;
        console.log('[HocNhanh Storage] Connected to MySQL/MariaDB dual-storage.');
        return;
      } catch (err) {
        console.warn(
          '[HocNhanh Storage] MySQL unavailable or mysql2 not installed, falling back to local JSON storage:',
          err instanceof Error ? err.message : String(err),
        );
      }
    }

    this.ensureJsonFile();
    this.mode = 'json';
    this.initialized = true;
    console.log('[HocNhanh Storage] Running in local JSON storage mode (.data/hocnhanh-db.json).');
  }

  getMode(): 'mysql' | 'json' {
    return this.mode;
  }

  private ensureJsonFile(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(JSON_DB_PATH)) {
      const initial: LocalDbSchema = {
        cms: structuredClone(DEFAULT_CMS),
        adminAuth: null,
        adminProfile: { ...DEFAULT_ADMIN_PROFILE },
        emailConfig: { ...DEFAULT_EMAIL_CONFIG },
        inquiries: [],
        autoPublisher: structuredClone(DEFAULT_AUTO_PUBLISHER_STATE),
      };
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    }
  }

  private readJson(): LocalDbSchema {
    this.ensureJsonFile();
    try {
      const raw = fs.readFileSync(JSON_DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
      return {
        cms: parsed.cms ? { ...structuredClone(DEFAULT_CMS), ...parsed.cms } : structuredClone(DEFAULT_CMS),
        adminAuth: parsed.adminAuth ?? null,
        adminProfile: parsed.adminProfile
          ? { ...DEFAULT_ADMIN_PROFILE, ...parsed.adminProfile }
          : { ...DEFAULT_ADMIN_PROFILE },
        emailConfig: parsed.emailConfig
          ? { ...DEFAULT_EMAIL_CONFIG, ...parsed.emailConfig }
          : { ...DEFAULT_EMAIL_CONFIG },
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        autoPublisher: parsed.autoPublisher
          ? {
              config: { ...DEFAULT_AUTO_PUBLISHER_STATE.config, ...parsed.autoPublisher.config },
              topicQueue: Array.isArray(parsed.autoPublisher.topicQueue)
                ? parsed.autoPublisher.topicQueue
                : structuredClone(DEFAULT_AUTO_PUBLISHER_STATE.topicQueue),
              drafts: Array.isArray(parsed.autoPublisher.drafts) ? parsed.autoPublisher.drafts : [],
              logs: Array.isArray(parsed.autoPublisher.logs) ? parsed.autoPublisher.logs : [],
            }
          : structuredClone(DEFAULT_AUTO_PUBLISHER_STATE),
      };
    } catch {
      return {
        cms: structuredClone(DEFAULT_CMS),
        adminAuth: null,
        adminProfile: { ...DEFAULT_ADMIN_PROFILE },
        emailConfig: { ...DEFAULT_EMAIL_CONFIG },
        inquiries: [],
        autoPublisher: structuredClone(DEFAULT_AUTO_PUBLISHER_STATE),
      };
    }
  }

  private writeJson(data: LocalDbSchema): void {
    this.ensureJsonFile();
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  }

  private async ensureMysqlTables(): Promise<void> {
    if (!this.pool) return;
    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS hocnhanh_cms (
        id VARCHAR(64) PRIMARY KEY,
        payload LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS hocnhanh_admin_auth (
        id VARCHAR(64) PRIMARY KEY,
        password_hash VARCHAR(255) NOT NULL,
        password_salt VARCHAR(128) NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS hocnhanh_admin_profile (
        id VARCHAR(64) PRIMARY KEY,
        full_name VARCHAR(160) NOT NULL DEFAULT 'Quản trị viên HocNhanh',
        title VARCHAR(160) NOT NULL DEFAULT 'Biên tập viên Học thuật',
        email VARCHAR(190) NOT NULL DEFAULT '',
        phone VARCHAR(60) NOT NULL DEFAULT '',
        avatar_url TEXT,
        bio TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS hocnhanh_smtp_config (
        id VARCHAR(64) PRIMARY KEY,
        payload LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS hocnhanh_inquiries (
        id VARCHAR(64) PRIMARY KEY,
        student_name VARCHAR(160) NOT NULL,
        email VARCHAR(190) NOT NULL,
        grade VARCHAR(40) NOT NULL DEFAULT 'Lớp 12',
        topic VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.execute(`
      CREATE TABLE IF NOT EXISTS hocnhanh_auto_publisher (
        id VARCHAR(64) PRIMARY KEY,
        payload LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [cmsRows] = (await this.pool.execute('SELECT id FROM hocnhanh_cms WHERE id = ?', ['main'])) as [
      Array<{ id: string }>,
      unknown,
    ];
    if (!cmsRows.length) {
      await this.pool.execute('INSERT INTO hocnhanh_cms (id, payload) VALUES (?, ?)', [
        'main',
        JSON.stringify(DEFAULT_CMS),
      ]);
    }

    const [profileRows] = (await this.pool.execute('SELECT id FROM hocnhanh_admin_profile WHERE id = ?', [
      'main',
    ])) as [Array<{ id: string }>, unknown];
    if (!profileRows.length) {
      await this.pool.execute(
        'INSERT INTO hocnhanh_admin_profile (id, full_name, title, email, phone, avatar_url, bio) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          'main',
          DEFAULT_ADMIN_PROFILE.fullName,
          DEFAULT_ADMIN_PROFILE.title,
          DEFAULT_ADMIN_PROFILE.email,
          DEFAULT_ADMIN_PROFILE.phone,
          DEFAULT_ADMIN_PROFILE.avatarUrl,
          DEFAULT_ADMIN_PROFILE.bio,
        ],
      );
    }

    const [smtpRows] = (await this.pool.execute('SELECT id FROM hocnhanh_smtp_config WHERE id = ?', [
      'main',
    ])) as [Array<{ id: string }>, unknown];
    if (!smtpRows.length) {
      await this.pool.execute('INSERT INTO hocnhanh_smtp_config (id, payload) VALUES (?, ?)', [
        'main',
        JSON.stringify(DEFAULT_EMAIL_CONFIG),
      ]);
    }

    const [autoRows] = (await this.pool.execute('SELECT id FROM hocnhanh_auto_publisher WHERE id = ?', [
      'main',
    ])) as [Array<{ id: string }>, unknown];
    if (!autoRows.length) {
      await this.pool.execute('INSERT INTO hocnhanh_auto_publisher (id, payload) VALUES (?, ?)', [
        'main',
        JSON.stringify(DEFAULT_AUTO_PUBLISHER_STATE),
      ]);
    }
  }

  private upgradeLegacyStubExams(cms: CmsData): { cms: CmsData; changed: boolean } {
    let nextCms = cms;
    let changed = false;

    const legacyStubIds = new Set([
      'exam-toan-2026',
      'exam-ly-2026',
      'exam-hoa-2026',
      'exam-anh-2026',
      'exam-toan-nangcao',
    ]);
    const hasLegacyStubs =
      Array.isArray(nextCms.exams) &&
      nextCms.exams.some((ex) => legacyStubIds.has(ex.id) && (ex.questions?.length || 0) < 10);

    if (hasLegacyStubs) {
      const customExams = nextCms.exams.filter(
        (ex) => !legacyStubIds.has(ex.id) && ex.id !== 'exam-sinh-2026',
      );
      const upgradedExams = [...structuredClone(DEFAULT_CMS.exams), ...customExams].map((ex, idx) => ({
        ...ex,
        order: idx + 1,
      }));
      const upgradedPagination = {
        ...nextCms.pagination,
        lists: {
          ...nextCms.pagination.lists,
          exams: {
            ...nextCms.pagination.lists.exams,
            pageSize: Math.max(6, nextCms.pagination.lists.exams?.pageSize || 6),
          },
        },
      };
      nextCms = { ...nextCms, exams: upgradedExams, pagination: upgradedPagination };
      changed = true;
    }

    // One-time migration to adopt the official HocNhanh logo on existing JSON/MySQL records
    const existingMedia = Array.isArray(nextCms.media) ? nextCms.media : [];
    const hasOfficialLogoAsset = existingMedia.some((m) => m.id === 'media-logo-hocnhanh');
    if (!hasOfficialLogoAsset) {
      const officialLogoItem = DEFAULT_CMS.media.find((m) => m.id === 'media-logo-hocnhanh');
      const nextMedia = officialLogoItem ? [officialLogoItem, ...existingMedia] : existingMedia;
      const nextBrand = {
        ...nextCms.brand,
        logoImageUrl: nextCms.brand?.logoImageUrl || DEFAULT_CMS.brand.logoImageUrl,
      };
      nextCms = { ...nextCms, brand: nextBrand, media: nextMedia };
      changed = true;
    }

    return { cms: nextCms, changed };
  }

  async getCms(): Promise<CmsData> {
    if (this.mode === 'mysql' && this.pool) {
      const [rows] = (await this.pool.execute('SELECT payload FROM hocnhanh_cms WHERE id = ?', [
        'main',
      ])) as [Array<{ payload: string }>, unknown];
      if (rows.length) {
        const merged = { ...structuredClone(DEFAULT_CMS), ...(JSON.parse(rows[0].payload) as Partial<CmsData>) };
        const { cms, changed } = this.upgradeLegacyStubExams(merged);
        if (changed) await this.saveCms(cms);
        return cms;
      }
      return structuredClone(DEFAULT_CMS);
    }
    const localCms = this.readJson().cms;
    const { cms, changed } = this.upgradeLegacyStubExams(localCms);
    if (changed) {
      await this.saveCms(cms);
    }
    return cms;
  }

  async saveCms(cms: CmsData): Promise<CmsData> {
    if (this.mode === 'mysql' && this.pool) {
      await this.pool.execute(
        'INSERT INTO hocnhanh_cms (id, payload) VALUES (?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
        ['main', JSON.stringify(cms)],
      );
      return cms;
    }
    const db = this.readJson();
    db.cms = cms;
    this.writeJson(db);
    return cms;
  }

  async resetCms(): Promise<CmsData> {
    const fresh = structuredClone(DEFAULT_CMS);
    return this.saveCms(fresh);
  }

  async getAdminAuth(): Promise<AdminAuthRecord | null> {
    if (this.mode === 'mysql' && this.pool) {
      const [rows] = (await this.pool.execute(
        'SELECT password_hash, password_salt, updated_at FROM hocnhanh_admin_auth WHERE id = ?',
        ['main'],
      )) as [Array<{ password_hash: string; password_salt: string; updated_at: string }>, unknown];
      if (!rows.length) return null;
      return {
        passwordHash: rows[0].password_hash,
        passwordSalt: rows[0].password_salt,
        updatedAt: String(rows[0].updated_at),
      };
    }
    return this.readJson().adminAuth;
  }

  async saveAdminAuth(passwordHash: string, passwordSalt: string): Promise<void> {
    if (this.mode === 'mysql' && this.pool) {
      await this.pool.execute(
        'INSERT INTO hocnhanh_admin_auth (id, password_hash, password_salt) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), password_salt = VALUES(password_salt)',
        ['main', passwordHash, passwordSalt],
      );
      return;
    }
    const db = this.readJson();
    db.adminAuth = {
      passwordHash,
      passwordSalt,
      updatedAt: new Date().toISOString(),
    };
    this.writeJson(db);
  }

  async getAdminProfile(): Promise<AdminProfile> {
    if (this.mode === 'mysql' && this.pool) {
      const [rows] = (await this.pool.execute(
        'SELECT full_name, title, email, phone, avatar_url, bio FROM hocnhanh_admin_profile WHERE id = ?',
        ['main'],
      )) as [
        Array<{
          full_name: string;
          title: string;
          email: string;
          phone: string;
          avatar_url: string;
          bio: string;
        }>,
        unknown,
      ];
      if (!rows.length) return { ...DEFAULT_ADMIN_PROFILE };
      return {
        fullName: rows[0].full_name,
        title: rows[0].title,
        email: rows[0].email,
        phone: rows[0].phone,
        avatarUrl: rows[0].avatar_url || '',
        bio: rows[0].bio || '',
      };
    }
    return this.readJson().adminProfile;
  }

  async saveAdminProfile(profile: AdminProfile): Promise<AdminProfile> {
    if (this.mode === 'mysql' && this.pool) {
      await this.pool.execute(
        'INSERT INTO hocnhanh_admin_profile (id, full_name, title, email, phone, avatar_url, bio) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE full_name=VALUES(full_name), title=VALUES(title), email=VALUES(email), phone=VALUES(phone), avatar_url=VALUES(avatar_url), bio=VALUES(bio)',
        [
          'main',
          profile.fullName,
          profile.title,
          profile.email,
          profile.phone,
          profile.avatarUrl,
          profile.bio,
        ],
      );
      return profile;
    }
    const db = this.readJson();
    db.adminProfile = profile;
    this.writeJson(db);
    return profile;
  }

  async getEmailConfig(): Promise<EmailPrivateConfig> {
    if (this.mode === 'mysql' && this.pool) {
      const [rows] = (await this.pool.execute('SELECT payload FROM hocnhanh_smtp_config WHERE id = ?', [
        'main',
      ])) as [Array<{ payload: string }>, unknown];
      if (!rows.length) return { ...DEFAULT_EMAIL_CONFIG };
      return { ...DEFAULT_EMAIL_CONFIG, ...(JSON.parse(rows[0].payload) as Partial<EmailPrivateConfig>) };
    }
    return this.readJson().emailConfig;
  }

  async saveEmailConfig(cfg: EmailPrivateConfig): Promise<EmailPrivateConfig> {
    if (this.mode === 'mysql' && this.pool) {
      await this.pool.execute(
        'INSERT INTO hocnhanh_smtp_config (id, payload) VALUES (?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
        ['main', JSON.stringify(cfg)],
      );
      return cfg;
    }
    const db = this.readJson();
    db.emailConfig = cfg;
    this.writeJson(db);
    return cfg;
  }

  async listInquiries(): Promise<StudentInquiry[]> {
    if (this.mode === 'mysql' && this.pool) {
      const [rows] = (await this.pool.execute(
        'SELECT id, student_name, email, grade, topic, message, created_at FROM hocnhanh_inquiries ORDER BY created_at DESC LIMIT 200',
      )) as [
        Array<{
          id: string;
          student_name: string;
          email: string;
          grade: string;
          topic: string;
          message: string;
          created_at: string;
        }>,
        unknown,
      ];
      return rows.map((r) => ({
        id: r.id,
        studentName: r.student_name,
        email: r.email,
        grade: r.grade,
        topic: r.topic,
        message: r.message,
        createdAt: String(r.created_at),
      }));
    }
    return this.readJson().inquiries;
  }

  async addInquiry(item: StudentInquiry): Promise<StudentInquiry> {
    if (this.mode === 'mysql' && this.pool) {
      await this.pool.execute(
        'INSERT INTO hocnhanh_inquiries (id, student_name, email, grade, topic, message) VALUES (?, ?, ?, ?, ?, ?)',
        [item.id, item.studentName, item.email, item.grade, item.topic, item.message],
      );
      return item;
    }
    const db = this.readJson();
    db.inquiries = [item, ...db.inquiries].slice(0, 200);
    this.writeJson(db);
    return item;
  }

  async deleteInquiry(id: string): Promise<void> {
    if (this.mode === 'mysql' && this.pool) {
      await this.pool.execute('DELETE FROM hocnhanh_inquiries WHERE id = ?', [id]);
      return;
    }
    const db = this.readJson();
    db.inquiries = db.inquiries.filter((i) => i.id !== id);
    this.writeJson(db);
  }

  async getAutoPublisherState(): Promise<AutoPublisherState> {
    if (this.mode === 'mysql' && this.pool) {
      const [rows] = (await this.pool.execute('SELECT payload FROM hocnhanh_auto_publisher WHERE id = ?', [
        'main',
      ])) as [Array<{ payload: string }>, unknown];
      if (!rows.length) return structuredClone(DEFAULT_AUTO_PUBLISHER_STATE);
      const parsed = JSON.parse(rows[0].payload) as Partial<AutoPublisherState>;
      return {
        config: { ...DEFAULT_AUTO_PUBLISHER_STATE.config, ...parsed.config },
        topicQueue: Array.isArray(parsed.topicQueue) ? parsed.topicQueue : [],
        drafts: Array.isArray(parsed.drafts) ? parsed.drafts : [],
        logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      };
    }
    return this.readJson().autoPublisher;
  }

  async saveAutoPublisherState(state: AutoPublisherState): Promise<AutoPublisherState> {
    if (this.mode === 'mysql' && this.pool) {
      await this.pool.execute(
        'INSERT INTO hocnhanh_auto_publisher (id, payload) VALUES (?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
        ['main', JSON.stringify(state)],
      );
      return state;
    }
    const db = this.readJson();
    db.autoPublisher = state;
    this.writeJson(db);
    return state;
  }
}

export const storage = new DualStorage();
