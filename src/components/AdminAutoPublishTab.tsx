import {
  Bot,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  Play,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type {
  AutoArticleDraft,
  AutoFrequency,
  AutoPublishMode,
  AutoPublisherState,
  AutoTopicItem,
  CmsData,
  EmailPublicConfig,
  GradeLevel,
  SubjectName,
} from '../types/hocnhanh.ts';

interface AdminAutoPublishTabProps {
  adminToken: string;
  state: AutoPublisherState;
  emailConfig: EmailPublicConfig | null;
  onStateChange: (next: AutoPublisherState) => void;
  onCmsUpdated: (nextCms: CmsData) => void;
  onOpenEmailSettings: () => void;
}

const SUBJECT_LIST: SubjectName[] = [
  'Toán học',
  'Vật lý',
  'Hóa học',
  'Ngữ văn',
  'Tiếng Anh',
  'Sinh học',
  'Ôn thi',
];

const GRADE_LIST: GradeLevel[] = ['Lớp 10', 'Lớp 11', 'Lớp 12', 'THPTQG'];

const STYLE_LABELS: Record<AutoTopicItem['style'], string> = {
  memory_hacks: 'Mẹo nhớ & Giải nhanh',
  quick_summary: 'Tóm tắt siêu tốc 5p',
  exam_strategy: 'Chiến lược ăn điểm ĐH',
  deep_guide: 'Hướng dẫn chuyên sâu',
};

const FREQUENCY_LABELS: Record<AutoFrequency, string> = {
  daily: 'Mỗi ngày 1 bài',
  every_2_days: '2 ngày / 1 bài',
  every_3_days: '3 ngày / 1 bài',
  weekly: 'Mỗi tuần 1 bài',
};

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminAutoPublishTab({
  adminToken,
  state,
  emailConfig,
  onStateChange,
  onCmsUpdated,
  onOpenEmailSettings,
}: AdminAutoPublishTabProps) {
  const [savingConfig, setSavingConfig] = useState(false);
  const [runningNow, setRunningNow] = useState(false);
  const [seedingTopics, setSeedingTopics] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add new suggested topic form
  const [topicSubject, setTopicSubject] = useState<SubjectName>('Toán học');
  const [topicGrade, setTopicGrade] = useState<GradeLevel>('Lớp 12');
  const [topicStyle, setTopicStyle] = useState<AutoTopicItem['style']>('memory_hacks');
  const [topicTitle, setTopicTitle] = useState('');
  const [topicKeywords, setTopicKeywords] = useState('');

  // Draft filters & edit modal
  const [draftFilter, setDraftFilter] = useState<'all' | 'pending_review' | 'published' | 'rejected'>('all');
  const [editingDraft, setEditingDraft] = useState<AutoArticleDraft | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editMarkdown, setEditMarkdown] = useState('');
  const [editKeyPoints, setEditKeyPoints] = useState('');
  const [editMemoryHacks, setEditMemoryHacks] = useState('');
  const [editCommonTraps, setEditCommonTraps] = useState('');
  const [editPreviewMode, setEditPreviewMode] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken}`,
  };

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
  };

  const saveConfigAndQueue = async (
    nextConfig = state.config,
    nextQueue = state.topicQueue,
    silent = false,
  ) => {
    setSavingConfig(true);
    if (!silent) setNotice(null);
    try {
      const res = await fetch('/api/admin/auto-publisher/config', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ config: nextConfig, topicQueue: nextQueue }),
      });
      const data = (await res.json()) as { state?: AutoPublisherState; error?: string };
      if (!res.ok || !data.state) {
        showNotice('err', data.error || 'Không thể lưu cấu hình tự động.');
        return;
      }
      onStateChange(data.state);
      if (!silent) {
        showNotice('ok', 'Đã lưu cấu hình lịch trình & hàng đợi chủ đề thành công.');
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim()) return;
    const newItem: AutoTopicItem = {
      id: `topic-${Date.now()}`,
      subject: topicSubject,
      grade: topicGrade,
      topic: topicTitle.trim(),
      keywords: topicKeywords.trim(),
      style: topicStyle,
      status: 'queued',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const nextQueue = [newItem, ...state.topicQueue];
    setTopicTitle('');
    setTopicKeywords('');
    await saveConfigAndQueue(state.config, nextQueue);
  };

  const handleSeedTopics = async () => {
    setSeedingTopics(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/auto-publisher/seed-topics', {
        method: 'POST',
        headers: authHeaders,
      });
      const data = (await res.json()) as { state?: AutoPublisherState; addedCount?: number; error?: string };
      if (!res.ok || !data.state) {
        showNotice('err', data.error || 'Không thể nạp chủ đề mẫu.');
        return;
      }
      onStateChange(data.state);
      showNotice(
        'ok',
        data.addedCount
          ? `Đã nạp thêm ${data.addedCount} chủ đề ôn thi THPTQG vào hàng đợi.`
          : 'Toàn bộ 12 chủ đề THPTQG mẫu đã có sẵn trong hàng đợi.',
      );
    } finally {
      setSeedingTopics(false);
    }
  };

  const handleRunNow = async () => {
    setRunningNow(true);
    setNotice(null);
    try {
      // Save latest local config first so engine / mode matches what Admin sees
      await saveConfigAndQueue(state.config, state.topicQueue, true);

      const res = await fetch('/api/admin/auto-publisher/run-now', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as {
        state?: AutoPublisherState;
        draft?: AutoArticleDraft;
        cms?: CmsData;
        error?: string;
      };
      if (!res.ok || !data.state) {
        showNotice('err', data.error || 'Chạy tạo bài tự động thất bại.');
        return;
      }
      onStateChange(data.state);
      if (data.cms) {
        onCmsUpdated(data.cms);
      }
      if (data.draft) {
        const statusMsg =
          data.draft.status === 'published'
            ? 'đã được đăng ngay lên trang công khai'
            : data.draft.autoPublishAt
              ? `đang ở mục Chờ duyệt (tự đăng vào ${formatDateTime(data.draft.autoPublishAt)})`
              : 'đang ở mục Chờ Admin duyệt tay';
        showNotice('ok', `Đã tạo xong bài "${data.draft.article.title}" — ${statusMsg}.`);
      }
    } finally {
      setRunningNow(false);
    }
  };

  const openEditModal = (draft: AutoArticleDraft) => {
    setEditingDraft(draft);
    setEditTitle(draft.article.title);
    setEditSummary(draft.article.summary);
    setEditMarkdown(draft.article.markdownContent);
    setEditKeyPoints(draft.article.keyPoints.join('\n'));
    setEditMemoryHacks(draft.article.memoryHacks.join('\n'));
    setEditCommonTraps(draft.article.commonTraps.join('\n'));
    setEditPreviewMode(false);
  };

  const handleSaveDraftEdit = async (andApprove = false) => {
    if (!editingDraft) return;
    setSavingDraft(true);
    setNotice(null);
    try {
      const putRes = await fetch(`/api/admin/auto-publisher/articles/${editingDraft.id}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({
          article: {
            title: editTitle.trim(),
            summary: editSummary.trim(),
            markdownContent: editMarkdown,
            keyPoints: editKeyPoints.split('\n').map((s) => s.trim()).filter(Boolean),
            memoryHacks: editMemoryHacks.split('\n').map((s) => s.trim()).filter(Boolean),
            commonTraps: editCommonTraps.split('\n').map((s) => s.trim()).filter(Boolean),
          },
        }),
      });
      const putData = (await putRes.json()) as { state?: AutoPublisherState; cms?: CmsData; error?: string };
      if (!putRes.ok || !putData.state) {
        showNotice('err', putData.error || 'Không thể lưu chỉnh sửa bài viết.');
        return;
      }
      onStateChange(putData.state);
      if (putData.cms) onCmsUpdated(putData.cms);

      if (andApprove) {
        await handleDraftAction(editingDraft.id, 'approve');
      } else {
        showNotice('ok', 'Đã lưu chỉnh sửa nội dung bài viết.');
      }
      setEditingDraft(null);
    } finally {
      setSavingDraft(false);
    }
  };

  const handleDraftAction = async (id: string, action: 'approve' | 'reject' | 'delete') => {
    setNotice(null);
    const url =
      action === 'delete'
        ? `/api/admin/auto-publisher/articles/${id}`
        : `/api/admin/auto-publisher/articles/${id}/${action}`;
    const res = await fetch(url, {
      method: action === 'delete' ? 'DELETE' : 'POST',
      headers: authHeaders,
    });
    const data = (await res.json()) as { state?: AutoPublisherState; cms?: CmsData; error?: string };
    if (!res.ok || !data.state) {
      showNotice('err', data.error || 'Thao tác thất bại.');
      return;
    }
    onStateChange(data.state);
    if (data.cms) onCmsUpdated(data.cms);
    if (action === 'approve') showNotice('ok', 'Đã duyệt & xuất bản bài viết lên trang công khai!');
    if (action === 'reject') showNotice('ok', 'Đã hủy lịch tự đăng / gỡ bài viết.');
    if (action === 'delete') showNotice('ok', 'Đã xóa bài viết khỏi danh sách.');
  };

  const cfg = state.config;
  const queuedCount = state.topicQueue.filter((t) => t.status === 'queued').length;
  const pendingCount = state.drafts.filter((d) => d.status === 'pending_review').length;
  const publishedCount = state.drafts.filter((d) => d.status === 'published').length;
  const filteredDrafts = state.drafts.filter((d) => (draftFilter === 'all' ? true : d.status === draftFilter));

  const emailReady = Boolean(
    emailConfig &&
      emailConfig.notifyEmails &&
      ((emailConfig.provider === 'gmail_oauth' && emailConfig.gmailConnected) ||
        (emailConfig.provider === 'smtp' && emailConfig.smtpHost && emailConfig.smtpUser && emailConfig.hasSmtpPassword)),
  );

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-bold border ${
            notice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Top Overview + Scheduler Configuration */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 mb-1">
              <CalendarClock className="w-4 h-4" />
              <span>HỆ THỐNG TỰ ĐỘNG TÌM NỘI DUNG, BIÊN SOẠN & ĐĂNG BÀI THEO LỊCH</span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Cấu hình Lịch trình, Công cụ AI / Nội bộ & Duyệt bài qua Email
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Máy chủ tự động chạy nền mỗi phút để biên soạn bài viết theo hàng đợi gợi ý, gửi mail cho Admin duyệt trước và tự động đăng lên mục Mẹo học & Trang chủ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={runningNow}
              onClick={() => void handleRunNow()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap"
            >
              {runningNow ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>{runningNow ? 'Đang biên soạn bài...' : 'Chạy tạo bài ngay (Test)'}</span>
            </button>
            <button
              type="button"
              disabled={savingConfig}
              onClick={() => void saveConfigAndQueue()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingConfig ? 'Đang lưu...' : 'Lưu cấu hình lịch'}</span>
            </button>
          </div>
        </div>

        {/* Status Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Trạng thái lịch tự động</div>
            <div className={`text-sm font-extrabold mt-1 ${cfg.enabled ? 'text-emerald-700' : 'text-slate-500'}`}>
              {cfg.enabled ? 'ĐANG BẬT TỰ ĐỘNG' : 'ĐANG TẠM DỪNG'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
              Lần kế tiếp: {cfg.enabled ? formatDateTime(cfg.nextRunAt) : 'Chưa kích hoạt'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Chủ đề gợi ý chờ chạy</div>
            <div className="text-sm font-extrabold text-slate-900 mt-1 tabular-nums">{queuedCount} chủ đề</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {cfg.autoCycleBuiltInTopics ? 'Tự nối kho THPTQG khi hết' : 'Dừng khi hết hàng đợi'}
            </div>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5">
            <div className="text-[11px] font-semibold text-amber-800">Bài đang chờ Admin duyệt</div>
            <div className="text-sm font-extrabold text-amber-900 mt-1 tabular-nums">{pendingCount} bài nháp</div>
            <div className="text-[11px] text-amber-800/80 mt-0.5">Có thể sửa / duyệt / hủy đăng</div>
          </div>
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5">
            <div className="text-[11px] font-semibold text-emerald-800">Bài tự động đã xuất bản</div>
            <div className="text-sm font-extrabold text-emerald-900 mt-1 tabular-nums">{publishedCount} bài công khai</div>
            <div className="text-[11px] text-emerald-800/80 mt-0.5 tabular-nums">
              Chạy gần nhất: {formatDateTime(cfg.lastRunAt)}
            </div>
          </div>
        </div>

        {/* Engine Selection: Gemini AI Free vs Built-in Offline Composer */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-slate-800 block">
              1. Chọn bộ máy tạo nội dung
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onStateChange({ ...state, config: { ...cfg, engine: 'gemini_free' } })
                }
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  cfg.engine === 'gemini_free'
                    ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/30'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Gemini AI Free (Google)</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  Dùng Gemini API miễn phí (Google AI Studio), hỗ trợ tự tìm tài liệu mới nhất trên Google Search và biên soạn chuyên sâu kèm trích dẫn nguồn.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  onStateChange({ ...state, config: { ...cfg, engine: 'internal_engine' } })
                }
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  cfg.engine === 'internal_engine'
                    ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500/30'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span>Chương trình nội bộ (0đ)</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  Chạy 100% nội bộ trên VPS không cần API key hay internet, chi phí 0đ, tự lắp ráp bài ôn thi chuẩn cấu trúc + 3 câu hỏi tự kiểm tra.
                </p>
              </button>
            </div>

            {cfg.engine === 'gemini_free' && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.enableWebResearch}
                  onChange={(e) =>
                    onStateChange({ ...state, config: { ...cfg, enableWebResearch: e.target.checked } })
                  }
                  className="mt-0.5 accent-emerald-600"
                />
                <span>
                  <strong className="text-slate-900">Tự động tìm kiếm Google Search trước khi biên soạn:</strong>{' '}
                  AI sẽ tra cứu nội dung ôn thi mới nhất trên web, tổng hợp lại và đính kèm đường dẫn nguồn tham khảo cuối bài.
                </span>
              </label>
            )}
          </div>

          {/* Schedule & Review Mode */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold text-slate-800 block">
              2. Lịch trình & Quy trình duyệt trước khi đăng
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.enabled}
                  onChange={(e) =>
                    onStateChange({ ...state, config: { ...cfg, enabled: e.target.checked } })
                  }
                  className="accent-emerald-600"
                />
                <span>Bật chạy tự động</span>
              </label>

              <select
                value={cfg.frequency}
                onChange={(e) =>
                  onStateChange({
                    ...state,
                    config: { ...cfg, frequency: e.target.value as AutoFrequency },
                  })
                }
                className="px-3 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                {Object.entries(FREQUENCY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="time"
                  value={cfg.publishTime}
                  onChange={(e) =>
                    onStateChange({ ...state, config: { ...cfg, publishTime: e.target.value } })
                  }
                  className="w-full text-xs font-bold bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <select
                value={cfg.publishMode}
                onChange={(e) =>
                  onStateChange({
                    ...state,
                    config: { ...cfg, publishMode: e.target.value as AutoPublishMode },
                  })
                }
                className="sm:col-span-8 px-3 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="review_then_auto_publish">
                  Gửi mail báo Admin xem duyệt → Tự động đăng sau X giờ nếu không hủy
                </option>
                <option value="manual_approval">
                  Chỉ tạo bản nháp & gửi mail → Chờ Admin bấm Duyệt mới đăng
                </option>
                <option value="instant_publish">
                  Tạo bài xong đăng ngay lập tức lên website
                </option>
              </select>

              {cfg.publishMode === 'review_then_auto_publish' && (
                <div className="sm:col-span-4 flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl">
                  <span className="text-[11px] font-bold text-amber-900 whitespace-nowrap">Chờ duyệt:</span>
                  <input
                    type="number"
                    min={1}
                    max={168}
                    value={cfg.reviewLeadHours}
                    onChange={(e) =>
                      onStateChange({
                        ...state,
                        config: { ...cfg, reviewLeadHours: Math.max(1, Number(e.target.value) || 6) },
                      })
                    }
                    className="w-14 px-2 py-0.5 text-xs font-extrabold bg-white border border-amber-300 rounded-lg text-center"
                  />
                  <span className="text-[11px] font-bold text-amber-900">giờ</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.notifyAdminEmail}
                  onChange={(e) =>
                    onStateChange({ ...state, config: { ...cfg, notifyAdminEmail: e.target.checked } })
                  }
                  className="accent-emerald-600"
                />
                <span className="font-semibold">Gửi Email thông báo Admin duyệt bài</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.autoCycleBuiltInTopics}
                  onChange={(e) =>
                    onStateChange({
                      ...state,
                      config: { ...cfg, autoCycleBuiltInTopics: e.target.checked },
                    })
                  }
                  className="accent-emerald-600"
                />
                <span className="font-semibold">Tự xoay vòng kho chủ đề THPTQG khi hết gợi ý</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.showPublishedOnHome}
                  onChange={(e) =>
                    onStateChange({
                      ...state,
                      config: { ...cfg, showPublishedOnHome: e.target.checked },
                    })
                  }
                  className="accent-emerald-600"
                />
                <span className="font-semibold">Đưa bài mới lên Trang chủ</span>
              </label>
            </div>
          </div>
        </div>

        {/* Email readiness bar */}
        <div
          className={`rounded-xl px-4 py-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            emailReady
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : 'bg-amber-50/80 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs">
            <Mail className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold">
                {emailReady
                  ? `Email thông báo duyệt bài đã sẵn sàng (${emailConfig?.notifyEmails})`
                  : 'Chưa hoàn tất cấu hình Email / SMTP để nhận thông báo duyệt bài'}
              </div>
              <div className="text-[11px] opacity-85 mt-0.5">
                {emailReady
                  ? `Kênh gửi hiện tại: ${
                      emailConfig?.provider === 'gmail_oauth'
                        ? `Gmail OAuth 2.0 (${emailConfig.gmailEmail || 'đã kết nối'})`
                        : `SMTP (${emailConfig?.smtpHost})`
                    }.`
                  : 'Vào Tab 6 (Email & Thông báo) để kết nối Gmail OAuth 2.0 hoặc nhập SMTP + Email nhận thông báo.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenEmailSettings}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Mở cài đặt Email / SMTP →
          </button>
        </div>
      </section>

      {/* Pre-Suggested Topic Queue */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Hàng đợi Chủ đề gợi ý trước ({queuedCount} chờ chạy / {state.topicQueue.length} tổng)
            </h3>
            <p className="text-xs text-slate-500">
              Nhập trước các chủ đề & từ khóa bạn muốn xuất bản. Đến giờ hẹn, hệ thống sẽ lấy lần lượt từng chủ đề để tìm nội dung và biên soạn.
            </p>
          </div>
          <button
            type="button"
            disabled={seedingTopics}
            onClick={() => void handleSeedTopics()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200 disabled:opacity-60 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>{seedingTopics ? 'Đang nạp...' : 'Nạp sẵn 12 chủ đề THPTQG'}</span>
          </button>
        </div>

        <form onSubmit={handleAddTopic} className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <select
            value={topicSubject}
            onChange={(e) => setTopicSubject(e.target.value as SubjectName)}
            className="lg:col-span-2 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl"
          >
            {SUBJECT_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={topicGrade}
            onChange={(e) => setTopicGrade(e.target.value as GradeLevel)}
            className="lg:col-span-2 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl"
          >
            {GRADE_LIST.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            value={topicStyle}
            onChange={(e) => setTopicStyle(e.target.value as AutoTopicItem['style'])}
            className="lg:col-span-2 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl"
          >
            {Object.entries(STYLE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            placeholder="Nhập chủ đề gợi ý (VD: Mẹo bấm máy giải nhanh Số phức 12)..."
            className="lg:col-span-6 px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
          <input
            type="text"
            value={topicKeywords}
            onChange={(e) => setTopicKeywords(e.target.value)}
            placeholder="Từ khóa trọng tâm cách nhau bởi dấu phẩy (tùy chọn)..."
            className="lg:col-span-9 px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
          <button
            type="submit"
            className="lg:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm vào hàng đợi</span>
          </button>
        </form>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {state.topicQueue.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">
              Chưa có chủ đề nào trong hàng đợi. Hãy thêm chủ đề mới hoặc bấm &ldquo;Nạp sẵn 12 chủ đề THPTQG&rdquo;.
            </p>
          ) : (
            state.topicQueue.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                        item.status === 'queued'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.status === 'queued' ? 'Chờ chạy' : 'Đã tạo bài'}
                    </span>
                    <span className="text-[11px] font-bold text-slate-600">
                      {item.subject} · {item.grade} · {STYLE_LABELS[item.style]}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 mt-1">{item.topic}</div>
                  {item.keywords && (
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">Từ khóa: {item.keywords}</div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.status === 'done' && (
                    <button
                      type="button"
                      title="Đưa lại vào hàng đợi"
                      onClick={() => {
                        const nextQueue = state.topicQueue.map((t) =>
                          t.id === item.id ? { ...t, status: 'queued' as const } : t,
                        );
                        void saveConfigAndQueue(state.config, nextQueue);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Chạy lại</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const nextQueue = state.topicQueue.filter((t) => t.id !== item.id);
                      void saveConfigAndQueue(state.config, nextQueue);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Editorial Review Queue & Published Articles */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Danh sách Bài viết Tự động & Hàng chờ duyệt ({state.drafts.length})
            </h3>
            <p className="text-xs text-slate-500">
              Xem trước, chỉnh sửa nội dung, duyệt đăng ngay hoặc hủy tự động đăng trước khi bài xuất hiện ngoài website.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold">
            {(
              [
                { id: 'all', label: `Tất cả (${state.drafts.length})` },
                { id: 'pending_review', label: `Chờ duyệt (${pendingCount})` },
                { id: 'published', label: `Đã đăng (${publishedCount})` },
                { id: 'rejected', label: 'Đã hủy' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDraftFilter(tab.id)}
                className={`px-3 py-1 rounded-lg whitespace-nowrap ${
                  draftFilter === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredDrafts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center space-y-2">
            <Bot className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-600">
              Chưa có bài viết tự động nào trong mục này. Bấm &ldquo;Chạy tạo bài ngay (Test)&rdquo; ở trên để tạo ngay bài đầu tiên!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDrafts.map((draft) => (
              <div
                key={draft.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      {draft.status === 'pending_review' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-extrabold">
                          <Clock className="w-3 h-3" />
                          <span>Chờ duyệt</span>
                        </span>
                      )}
                      {draft.status === 'published' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-extrabold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Đã xuất bản công khai</span>
                        </span>
                      )}
                      {draft.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 font-extrabold">
                          <XCircle className="w-3 h-3" />
                          <span>Đã hủy / Gỡ bài</span>
                        </span>
                      )}
                      <span className="font-bold text-slate-600">
                        {draft.article.subject} · {draft.article.grade}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-600">
                        {draft.engineUsed === 'gemini_free' ? 'Gemini AI Free' : 'Nội bộ 0đ'}
                      </span>
                      {draft.article.sourceLinks && draft.article.sourceLinks.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-blue-700 font-semibold">
                          <Globe className="w-3 h-3" />
                          <span>{draft.article.sourceLinks.length} nguồn web</span>
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-extrabold text-slate-900">{draft.article.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-2">{draft.article.summary}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-0.5">
                      <span>Tạo lúc: {formatDateTime(draft.createdAt)}</span>
                      {draft.status === 'pending_review' && draft.autoPublishAt && (
                        <span className="font-bold text-amber-800">
                          Tự động đăng vào: {formatDateTime(draft.autoPublishAt)}
                        </span>
                      )}
                      {draft.status === 'published' && draft.publishedAt && (
                        <span className="font-bold text-emerald-700">
                          Đã đăng lúc: {formatDateTime(draft.publishedAt)}
                        </span>
                      )}
                      <span className={draft.emailNotified ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                        Email báo Admin: {draft.emailNotified ? 'Đã gửi' : draft.emailDetail || 'Chưa gửi'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(draft)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Xem & Sửa</span>
                    </button>
                    {draft.status !== 'published' && (
                      <button
                        type="button"
                        onClick={() => void handleDraftAction(draft.id, 'approve')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Duyệt & Đăng ngay</span>
                      </button>
                    )}
                    {draft.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => void handleDraftAction(draft.id, 'reject')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold hover:bg-amber-200"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{draft.status === 'published' ? 'Gỡ xuống' : 'Hủy tự đăng'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDraftAction(draft.id, 'delete')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Xóa vĩnh viễn"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Scheduler Activity Logs */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900">
          Nhật ký chạy tự động gần đây ({state.logs.length})
        </h3>
        {state.logs.length === 0 ? (
          <p className="text-xs text-slate-500">Chưa có hoạt động nào được ghi nhận.</p>
        ) : (
          <div className="space-y-1.5 max-h-56 overflow-y-auto">
            {state.logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-2.5 text-xs px-3 py-2 rounded-lg bg-slate-50 border border-slate-100"
              >
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    log.level === 'success'
                      ? 'bg-emerald-500'
                      : log.level === 'error'
                        ? 'bg-rose-500'
                        : 'bg-slate-400'
                  }`}
                />
                <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                  {formatDateTime(log.timestamp)}
                </span>
                <span className="text-slate-700">{log.message}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Preview & Edit Draft Modal */}
      {editingDraft && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-xs font-extrabold text-emerald-700">
                  XEM DUYỆT & CHỈNH SỬA BÀI VIẾT TỰ ĐỘNG
                </div>
                <div className="text-[11px] text-slate-500">
                  {editingDraft.article.subject} · {editingDraft.article.grade} ·{' '}
                  {editingDraft.engineUsed === 'gemini_free' ? 'Gemini AI Free' : 'Chương trình nội bộ 0đ'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditPreviewMode((p) => !p)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  {editPreviewMode ? 'Chế độ Chỉnh sửa' : 'Xem trước Markdown'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingDraft(null)}
                  className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-6 py-5 space-y-4">
              {editPreviewMode ? (
                <div className="space-y-4">
                  <h2 className="text-xl font-extrabold text-slate-900">{editTitle}</h2>
                  <p className="text-sm text-slate-600">{editSummary}</p>
                  <div className="prose-hocnhanh text-sm">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{editMarkdown}</ReactMarkdown>
                  </div>
                  {editingDraft.article.sourceLinks && editingDraft.article.sourceLinks.length > 0 && (
                    <div className="pt-3 border-t border-slate-200 space-y-1">
                      <div className="text-xs font-extrabold text-slate-700">Nguồn tham khảo AI tìm được:</div>
                      {editingDraft.article.sourceLinks.map((lnk, idx) => (
                        <a
                          key={idx}
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-blue-700 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{lnk.title || lnk.url}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Tiêu đề bài viết</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm font-bold bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Tóm tắt ngắn (SEO & thẻ bài viết)</label>
                    <textarea
                      rows={2}
                      value={editSummary}
                      onChange={(e) => setEditSummary(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Kiến thức cốt lõi (mỗi dòng 1 ý)</label>
                      <textarea
                        rows={4}
                        value={editKeyPoints}
                        onChange={(e) => setEditKeyPoints(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Mẹo ghi nhớ (mỗi dòng 1 ý)</label>
                      <textarea
                        rows={4}
                        value={editMemoryHacks}
                        onChange={(e) => setEditMemoryHacks(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Bẫy hay sai (mỗi dòng 1 ý)</label>
                      <textarea
                        rows={4}
                        value={editCommonTraps}
                        onChange={(e) => setEditCommonTraps(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Nội dung chi tiết (Markdown)</label>
                    <textarea
                      rows={10}
                      value={editMarkdown}
                      onChange={(e) => setEditMarkdown(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditingDraft(null)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                Đóng
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={() => void handleSaveDraftEdit(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-60"
                >
                  Lưu chỉnh sửa
                </button>
                {editingDraft.status !== 'published' && (
                  <button
                    type="button"
                    disabled={savingDraft}
                    onClick={() => void handleSaveDraftEdit(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Lưu & Duyệt đăng ngay</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
