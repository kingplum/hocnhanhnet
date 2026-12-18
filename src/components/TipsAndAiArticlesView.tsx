import {
  AlertTriangle,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lightbulb,
  Loader2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type {
  CmsData,
  GradeLevel,
  ScheduleSlot,
  StudyArticleItem,
  SubjectName,
} from '../types/hocnhanh.ts';
import { PaginationControls } from './PaginationControls.tsx';

interface TipsAndAiArticlesViewProps {
  cms: CmsData;
  schedule: ScheduleSlot[];
  aiArticles: StudyArticleItem[];
  onAddAiArticle: (article: StudyArticleItem, linkedSlotId?: string) => void;
  onDeleteAiArticle: (id: string) => void;
  initialArticle?: StudyArticleItem | null;
  onClearInitialArticle?: () => void;
  onAskTutor: (prompt: string, subject: string) => void;
}

const STYLE_OPTIONS = [
  { id: 'memory_hacks', label: 'Mẹo nhớ & Giải nhanh' },
  { id: 'quick_summary', label: 'Tóm tắt siêu tốc 5p' },
  { id: 'exam_strategy', label: 'Chiến lược ăn điểm ĐH' },
  { id: 'deep_guide', label: 'Hiểu bản chất chuyên sâu' },
] as const;

export function TipsAndAiArticlesView({
  cms,
  schedule,
  aiArticles,
  onAddAiArticle,
  onDeleteAiArticle,
  initialArticle,
  onClearInitialArticle,
  onAskTutor,
}: TipsAndAiArticlesViewProps) {
  const [filterSource, setFilterSource] = useState<'all' | 'ai_schedule' | 'curated'>('all');
  const [filterSubject, setFilterSubject] = useState<'Tất cả' | SubjectName>('Tất cả');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(schedule[0]?.id || '');
  const [customSubject, setCustomSubject] = useState<SubjectName>('Toán học');
  const [customGrade, setCustomGrade] = useState<GradeLevel>('Lớp 12');
  const [customTopic, setCustomTopic] = useState('');
  const [style, setStyle] = useState<'memory_hacks' | 'quick_summary' | 'exam_strategy' | 'deep_guide'>('memory_hacks');
  const [generating, setGenerating] = useState(false);
  const [batchProgress, setBatchProgress] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [readingArticle, setReadingArticle] = useState<StudyArticleItem | null>(initialArticle || null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(cms.pagination.lists.tips.pageSize || 6);

  const activeArticle = readingArticle || initialArticle || null;

  const allArticles = useMemo(() => {
    const curated = [...cms.tips].sort((a, b) => a.order - b.order);
    return [...aiArticles, ...curated].filter((item) => {
      if (filterSource === 'ai_schedule' && item.source !== 'ai_schedule') return false;
      if (filterSource === 'curated' && item.source === 'ai_schedule') return false;
      if (filterSubject !== 'Tất cả' && item.subject !== filterSubject) return false;
      return true;
    });
  }, [aiArticles, cms.tips, filterSource, filterSubject]);

  const listCfg = cms.pagination.lists.tips;
  const pageSize = Math.max(1, listCfg.pageSize || 6);
  const displayed = useMemo(() => {
    if (listCfg.mode === 'all') return allArticles;
    if (listCfg.mode === 'loadMore') return allArticles.slice(0, visibleCount);
    const start = (currentPage - 1) * pageSize;
    return allArticles.slice(start, start + pageSize);
  }, [allArticles, listCfg.mode, currentPage, pageSize, visibleCount]);

  async function generateSingleArticle(params: {
    subject: SubjectName;
    grade: GradeLevel;
    topic: string;
    examBlock: string;
    scheduleSlotLabel: string;
    linkedSlotId?: string;
  }) {
    const res = await fetch('/api/ai/generate-article', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: params.subject,
        grade: params.grade,
        topic: params.topic,
        examBlock: params.examBlock,
        style,
        scheduleSlotLabel: params.scheduleSlotLabel,
        durationMinutes: 45,
      }),
    });
    const data = (await res.json()) as {
      article?: Omit<StudyArticleItem, 'id' | 'source' | 'createdAt' | 'showOnHome' | 'order'>;
      error?: string;
    };
    if (!res.ok || !data.article) {
      throw new Error(data.error || 'Không thể tạo bài viết AI lúc này.');
    }

    const newItem: StudyArticleItem = {
      id: `ai-art-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: data.article.title,
      subject: params.subject,
      grade: params.grade,
      summary: data.article.summary,
      readMinutes: data.article.readMinutes || 5,
      keyPoints: data.article.keyPoints || [],
      memoryHacks: data.article.memoryHacks || [],
      commonTraps: data.article.commonTraps || [],
      markdownContent: data.article.markdownContent || '',
      quickQuiz: data.article.quickQuiz || [],
      source: 'ai_schedule',
      scheduleSlotLabel: params.scheduleSlotLabel,
      createdAt: new Date().toISOString().slice(0, 10),
      showOnHome: true,
      order: 0,
    };

    onAddAiArticle(newItem, params.linkedSlotId);
    return newItem;
  }

  const handleGenerateOne = async () => {
    setErrorMsg(null);
    setGenerating(true);
    try {
      const chosenSlot = schedule.find((s) => s.id === selectedSlotId);
      const useCustom = customTopic.trim().length > 0;
      const created = await generateSingleArticle({
        subject: useCustom ? customSubject : chosenSlot?.subject || customSubject,
        grade: useCustom ? customGrade : chosenSlot?.grade || customGrade,
        topic: useCustom ? customTopic.trim() : chosenSlot?.topic || 'Ứng dụng Đạo hàm khảo sát hàm số',
        examBlock: chosenSlot?.examBlock || 'Khối A00',
        scheduleSlotLabel: useCustom
          ? 'Chủ đề tùy chọn'
          : chosenSlot
            ? `${chosenSlot.dayOfWeek} · ${chosenSlot.startTime}–${chosenSlot.endTime}`
            : 'Lịch ôn thi cá nhân',
        linkedSlotId: useCustom ? undefined : chosenSlot?.id,
      });
      setCustomTopic('');
      setQuizAnswers({});
      setReadingArticle(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi tạo bài viết AI.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSyncUpcomingSchedule = async () => {
    const pendingSlots = schedule.filter((s) => !s.completed && !s.linkedArticleId).slice(0, 2);
    if (pendingSlots.length === 0) {
      setErrorMsg('Tất cả các ca học chưa hoàn thành trong lịch đã có bài viết AI hoặc chưa có lịch mới.');
      return;
    }
    setErrorMsg(null);
    setGenerating(true);
    try {
      for (let i = 0; i < pendingSlots.length; i++) {
        const slot = pendingSlots[i];
        setBatchProgress(`Đang tự động biên soạn bài ${i + 1}/${pendingSlots.length}: ${slot.topic}...`);
        await generateSingleArticle({
          subject: slot.subject,
          grade: slot.grade,
          topic: slot.topic,
          examBlock: slot.examBlock,
          scheduleSlotLabel: `${slot.dayOfWeek} · ${slot.startTime}–${slot.endTime}`,
          linkedSlotId: slot.id,
        });
      }
      setFilterSource('ai_schedule');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Quá trình đồng bộ bị gián đoạn.');
    } finally {
      setBatchProgress(null);
      setGenerating(false);
    }
  };

  const closeModal = () => {
    setReadingArticle(null);
    setQuizAnswers({});
    onClearInitialArticle?.();
  };

  return (
    <div className="space-y-6">
      {/* AI Auto-Article Studio Panel */}
      <section className="bg-white rounded-2xl border border-emerald-200/80 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-1">
              <Sparkles className="w-4 h-4 notranslate" />
              <span>HỆ THỐNG AI TỰ ĐỘNG TẠO BÀI VIẾT THEO LỊCH TRÌNH</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Mẹo Học Siêu Tốc & Bài Ôn Tập AI Cá Nhân Hóa
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Chọn ca học từ thời khóa biểu của bạn hoặc nhập chuyên đề bất kỳ — AI tự động soạn bài tóm tắt, mẹo nhớ, bẫy phòng thi và 3 câu trắc nghiệm kiểm tra nhanh.
            </p>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={handleSyncUpcomingSchedule}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {generating && batchProgress ? (
              <Loader2 className="w-4 h-4 animate-spin notranslate" />
            ) : (
              <CalendarClock className="w-4 h-4 notranslate" />
            )}
            <span>Tự động tạo bài cho lịch sắp tới</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Lấy chủ đề từ Lịch học của bạn
            </label>
            <select
              value={selectedSlotId}
              onChange={(e) => setSelectedSlotId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-emerald-500"
            >
              {schedule.map((slot) => (
                <option key={slot.id} value={slot.id}>
                  [{slot.dayOfWeek} {slot.startTime}] {slot.subject}: {slot.topic}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Hoặc nhập chuyên đề mới (tùy chọn)
            </label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="VD: Cực trị hàm trị tuyệt đối, Sóng dừng..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Môn / Lớp (khi nhập mới)</label>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value as SubjectName)}
                className="px-2 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Toán học">Toán</option>
                <option value="Vật lý">Lý</option>
                <option value="Hóa học">Hóa</option>
                <option value="Ngữ văn">Văn</option>
                <option value="Tiếng Anh">Anh</option>
                <option value="Sinh học">Sinh</option>
              </select>
              <select
                value={customGrade}
                onChange={(e) => setCustomGrade(e.target.value as GradeLevel)}
                className="px-2 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="Lớp 12">Lớp 12</option>
                <option value="Lớp 11">Lớp 11</option>
                <option value="Lớp 10">Lớp 10</option>
                <option value="THPTQG">THPTQG</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateOne}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {generating && !batchProgress ? (
                <Loader2 className="w-4 h-4 animate-spin notranslate" />
              ) : (
                <Sparkles className="w-4 h-4 notranslate" />
              )}
              <span>{generating ? 'Đang tạo...' : 'Tạo bài AI'}</span>
            </button>
          </div>
        </div>

        {/* Optimization Style Tabs */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Định dạng bài học:</span>
          {STYLE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStyle(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                style === opt.id
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-transparent'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {batchProgress && (
          <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin notranslate" />
            <span>{batchProgress}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {[
            { id: 'all', label: `Tất cả (${aiArticles.length + cms.tips.length})` },
            { id: 'ai_schedule', label: `Bài AI theo lịch (${aiArticles.length})` },
            { id: 'curated', label: `Mẹo học tuyển chọn (${cms.tips.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilterSource(tab.id as 'all' | 'ai_schedule' | 'curated');
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filterSource === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={filterSubject}
          onChange={(e) => {
            setFilterSubject(e.target.value as 'Tất cả' | SubjectName);
            setCurrentPage(1);
          }}
          className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700"
        >
          <option value="Tất cả">Tất cả môn học</option>
          <option value="Toán học">Toán học</option>
          <option value="Vật lý">Vật lý</option>
          <option value="Hóa học">Hóa học</option>
          <option value="Ngữ văn">Ngữ văn</option>
          <option value="Tiếng Anh">Tiếng Anh</option>
          <option value="Sinh học">Sinh học</option>
          <option value="Ôn thi">Ôn thi</option>
        </select>
      </div>

      {/* Article Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayed.map((article) => (
          <article
            key={article.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between hover:border-emerald-300 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                <div className="font-semibold text-emerald-700 truncate">
                  {article.subject} · {article.grade}
                  {article.source === 'ai_schedule' && ' · AI Tạo tự động'}
                  {article.source === 'auto_cms' && ' · Tự động biên soạn'}
                </div>
                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                  <Clock className="w-3.5 h-3.5 notranslate" />
                  {article.readMinutes}p
                </span>
              </div>

              <h2 className="text-base font-bold text-slate-900 leading-snug mb-2">{article.title}</h2>
              <p className="text-sm text-slate-600 line-clamp-2 mb-3">{article.summary}</p>

              {article.scheduleSlotLabel && (
                <div className="text-xs font-medium text-blue-700 bg-blue-50/70 rounded-lg px-2.5 py-1.5 mb-3">
                  Đồng bộ lịch: {article.scheduleSlotLabel}
                </div>
              )}

              {article.memoryHacks[0] && (
                <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3 text-xs text-amber-950">
                  <span className="font-bold">Mẹo nhanh: </span>
                  {article.memoryHacks[0]}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setReadingArticle(article);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap"
              >
                Đọc bài & Làm 3 câu kiểm tra
              </button>

              {article.source === 'ai_schedule' && (
                <button
                  type="button"
                  onClick={() => onDeleteAiArticle(article.id)}
                  aria-label="Xóa bài AI"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4 notranslate" />
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <PaginationControls
        config={listCfg}
        defaultColors={cms.pagination.defaultColors}
        totalItems={allArticles.length}
        currentPage={currentPage}
        visibleCount={visibleCount}
        onPageChange={setCurrentPage}
        onLoadMore={() => setVisibleCount((c) => c + pageSize)}
        onCollapse={() => setVisibleCount(pageSize)}
      />

      {/* Fullscreen-friendly Article + Quick Quiz Reader Modal (100dvh compliant) */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
              <div>
                <div className="text-xs font-semibold text-emerald-700">
                  {activeArticle.subject} · {activeArticle.grade} · {activeArticle.readMinutes} phút đọc
                  {activeArticle.scheduleSlotLabel ? ` · ${activeArticle.scheduleSlotLabel}` : ''}
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5 leading-snug">
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Đóng bài viết"
                className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors shrink-0"
              >
                <X className="w-5 h-5 notranslate" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5 space-y-5">
              {/* Key Points */}
              {activeArticle.keyPoints.length > 0 && (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 notranslate" />
                    <span>KIẾN THỨC CỐT LÕI CẦN NẮM</span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-emerald-950 list-disc pl-5">
                    {activeArticle.keyPoints.map((kp, idx) => (
                      <li key={idx}>{kp}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Memory Hacks & Common Traps side-by-side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeArticle.memoryHacks.length > 0 && (
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 mb-2">
                      <Lightbulb className="w-4 h-4 text-amber-600 notranslate" />
                      <span>MẸO GHI NHỚ & GIẢI NHANH</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-amber-950 list-disc pl-4 leading-relaxed">
                      {activeArticle.memoryHacks.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeArticle.commonTraps.length > 0 && (
                  <div className="rounded-xl bg-rose-50/70 border border-rose-200/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-rose-900 mb-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 notranslate" />
                      <span>BẪY PHÒNG THI HAY MẤT ĐIỂM</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-rose-950 list-disc pl-4 leading-relaxed">
                      {activeArticle.commonTraps.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Markdown Lesson Body */}
              <div className="prose-hocnhanh text-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{activeArticle.markdownContent}</ReactMarkdown>
              </div>

              {/* Grounded Web Research Source Citations */}
              {activeArticle.sourceLinks && activeArticle.sourceLinks.length > 0 && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <div className="text-xs font-extrabold text-slate-700">NGUỒN THAM KHẢO TỔNG HỢP</div>
                  <div className="space-y-1.5">
                    {activeArticle.sourceLinks.map((link, idx) => (
                      <a
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-blue-700 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 notranslate" />
                        <span className="truncate">{link.title || link.url}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Embedded Quick Quiz */}
              {activeArticle.quickQuiz.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Tự kiểm tra nhanh ({activeArticle.quickQuiz.length} câu)
                  </h3>
                  {activeArticle.quickQuiz.map((q, qIdx) => {
                    const chosen = quizAnswers[qIdx];
                    const answered = chosen !== undefined;
                    return (
                      <div key={qIdx} className="rounded-xl border border-slate-200 p-4 bg-slate-50/60">
                        <p className="text-sm font-bold text-slate-900 mb-3">
                          Câu {qIdx + 1}: {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = chosen === oIdx;
                            const isCorrect = oIdx === q.correctIndex;
                            let btnClass = 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400';
                            if (answered) {
                              if (isCorrect) btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                              else if (isSelected) btnClass = 'bg-rose-50 border-rose-400 text-rose-900';
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${btnClass}`}
                              >
                                <span className="font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (
                          <div className="mt-3 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5">
                            <span className="font-bold text-emerald-700">Giải thích: </span>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const target = activeArticle;
                  closeModal();
                  onAskTutor(
                    `Mình vừa đọc bài "${target.title}". Hãy cho mình thêm 1 bài tập vận dụng mức 8.5+ về chủ đề này và hướng dẫn cách giải nhanh nhé!`,
                    target.subject,
                  );
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap"
              >
                <Bot className="w-4 h-4 notranslate" />
                <span>Luyện thêm cùng AI Gia Sư</span>
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
