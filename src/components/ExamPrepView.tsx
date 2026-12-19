import {
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Loader2,
  Play,
  Sparkles,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  CmsData,
  GradeLevel,
  MockExamItem,
  StudentGoal,
  SubjectName,
} from '../types/hocnhanh.ts';
import { PaginationControls } from './PaginationControls.tsx';
import { ThptqgExamRoomModal } from './ThptqgExamRoomModal.tsx';

interface ExamPrepViewProps {
  cms: CmsData;
  studentGoal: StudentGoal;
  onUpdateGoal: (next: StudentGoal) => void;
  initialExam?: MockExamItem | null;
  onClearInitialExam?: () => void;
  onAskTutor: (prompt: string, subject: string) => void;
}

const ROADMAP_STAGES = [
  {
    stage: 'Chặng 1: Xây chắc nền tảng (Mục tiêu 7.5 – 8.0+)',
    milestones: [
      { id: 'm-1', text: 'Nắm trọn kiến thức cốt lõi GDPT 2018: Khảo sát, Nguyên hàm, Oxyz, Xác suất có điều kiện' },
      { id: 'm-2', text: 'Hệ thống hóa trọng tâm Vật lý nhiệt – Từ trường – Hạt nhân & Hóa học 12 mới' },
      { id: 'm-3', text: 'Hoàn thành trọn vẹn Phần I (Nhiều lựa chọn) không sai sót lỗi sơ đẳng' },
    ],
  },
  {
    stage: 'Chặng 2: Làm chủ Phần II Đúng/Sai & Phần III Trả lời ngắn (Mục tiêu 8.5+)',
    milestones: [
      { id: 'm-4', text: 'Luyện tối thiểu 2 đề thi thử chuẩn 3 phần bấm giờ thật mỗi tuần' },
      { id: 'm-5', text: 'Tổng hợp Sổ tay lỗi sai & dùng AI Gia Sư giảng kỹ các ý Đúng/Sai hay bẫy' },
      { id: 'm-6', text: 'Rèn kỹ năng tính chính xác số thập phân Phần III Trả lời ngắn không phụ thuộc đáp án gợi ý' },
    ],
  },
  {
    stage: 'Chặng 3: Về đích 9+ & Ổn định tâm lý phòng thi',
    milestones: [
      { id: 'm-7', text: 'Chinh phục nhóm bài toán thực tế vận dụng cao (tối ưu hóa, xác suất Bayes, Oxyz)' },
      { id: 'm-8', text: 'Thi thử đúng khung giờ thật 07:30 và 14:30 liên tục 2 tuần cuối trước kỳ thi' },
    ],
  },
];

function getExamSummaryBadge(exam: MockExamItem): string {
  if (exam.structureLabel) return exam.structureLabel;
  const tfCount = exam.trueFalseQuestions?.length || 0;
  const saCount = exam.shortAnswerQuestions?.length || 0;
  if (tfCount > 0 || saCount > 0) {
    return `${exam.questions.length} MCQ + ${tfCount} Đúng/Sai + ${saCount} Trả lời ngắn`;
  }
  return `${exam.questions.length} câu trắc nghiệm`;
}

export function ExamPrepView({
  cms,
  studentGoal,
  onUpdateGoal,
  initialExam,
  onClearInitialExam,
  onAskTutor,
}: ExamPrepViewProps) {
  const [filterSubject, setFilterSubject] = useState<'Tất cả' | SubjectName>('Tất cả');
  const [editingGoal, setEditingGoal] = useState(false);
  const [customExams, setCustomExams] = useState<MockExamItem[]>([]);
  const [activeExam, setActiveExam] = useState<MockExamItem | null>(initialExam || null);

  // AI Authentic THPTQG Exam Generator state
  const [aiSubject, setAiSubject] = useState<SubjectName>('Toán học');
  const [aiGrade] = useState<GradeLevel>('Lớp 12');
  const [aiTopic, setAiTopic] = useState('Tổng hợp đề thi thử chuẩn Bộ GD&ĐT 2025–2026');
  const [aiMode, setAiMode] = useState<'thptqg_full' | 'topic_drill'>('thptqg_full');
  const [aiDiff, setAiDiff] = useState<'foundation' | 'standard' | 'advanced'>('standard');
  const [creatingQuiz, setCreatingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(cms.pagination.lists.exams.pageSize || 6);

  const currentExam = activeExam || initialExam || null;

  useEffect(() => {
    if (initialExam && !activeExam) {
      setActiveExam(initialExam);
    }
  }, [initialExam, activeExam]);

  const daysUntilExam = useMemo(() => {
    const target = new Date(studentGoal.examDate).getTime();
    const diff = target - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [studentGoal.examDate]);

  const allExams = useMemo(() => {
    const merged = [...customExams, ...[...cms.exams].sort((a, b) => a.order - b.order)];
    return merged.filter((e) => (filterSubject === 'Tất cả' ? true : e.subject === filterSubject));
  }, [customExams, cms.exams, filterSubject]);

  const listCfg = cms.pagination.lists.exams;
  const pageSize = Math.max(1, listCfg.pageSize || 6);
  const displayedExams = useMemo(() => {
    if (listCfg.mode === 'all') return allExams;
    if (listCfg.mode === 'loadMore') return allExams.slice(0, visibleCount);
    const start = (currentPage - 1) * pageSize;
    return allExams.slice(start, start + pageSize);
  }, [allExams, listCfg.mode, currentPage, pageSize, visibleCount]);

  const closeExam = () => {
    setActiveExam(null);
    onClearInitialExam?.();
  };

  const toggleMilestone = (id: string) => {
    const exists = studentGoal.completedMilestones.includes(id);
    const next = exists
      ? studentGoal.completedMilestones.filter((m) => m !== id)
      : [...studentGoal.completedMilestones, id];
    onUpdateGoal({ ...studentGoal, completedMilestones: next });
  };

  const handleGenerateAiQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setQuizError(null);
    setCreatingQuiz(true);
    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: aiSubject,
          grade: aiGrade,
          topic: aiTopic.trim(),
          difficulty: aiDiff,
          examMode: aiMode,
        }),
      });
      const data = (await res.json()) as {
        quiz?: {
          title: string;
          durationMinutes: number;
          examCode?: string;
          structureLabel?: string;
          scoringWeights?: { mcqPoints: number; shortAnswerPoints: number };
          questions: MockExamItem['questions'];
          trueFalseQuestions?: MockExamItem['trueFalseQuestions'];
          shortAnswerQuestions?: MockExamItem['shortAnswerQuestions'];
        };
        error?: string;
      };
      if (!res.ok || !data.quiz || !data.quiz.questions?.length) {
        throw new Error(data.error || 'Không thể sinh đề thi thử bằng AI.');
      }

      const generatedExam: MockExamItem = {
        id: `ai-exam-${Date.now()}`,
        title: data.quiz.title || `Đề thi thử AI (${aiSubject}): ${aiTopic.trim()}`,
        subject: aiSubject,
        grade: aiGrade,
        year: '2025–2026',
        examCode: data.quiz.examCode || 'Mã đề AI',
        structureLabel: data.quiz.structureLabel,
        durationMinutes: data.quiz.durationMinutes || (aiSubject === 'Toán học' ? 90 : 50),
        difficulty:
          aiDiff === 'advanced'
            ? 'Vận dụng cao'
            : aiDiff === 'foundation'
              ? 'Cơ bản'
              : 'Chuẩn THPTQG',
        questions: data.quiz.questions,
        trueFalseQuestions: data.quiz.trueFalseQuestions || [],
        shortAnswerQuestions: data.quiz.shortAnswerQuestions || [],
        scoringWeights: data.quiz.scoringWeights,
        showOnHome: false,
        order: 0,
      };
      setCustomExams((prev) => [generatedExam, ...prev]);
      setActiveExam(generatedExam);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Lỗi tạo đề AI.');
    } finally {
      setCreatingQuiz(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* University Goal & THPTQG Countdown Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#ECFDF5] via-white to-[#EFF6FF] border border-emerald-200/80 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <Target className="w-4 h-4 notranslate" />
              <span>MỤC TIÊU ÔN THI ĐẠI HỌC (THPT QUỐC GIA 2025–2026)</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {studentGoal.targetUniversity} — {studentGoal.examBlock}
            </h1>
            <p className="text-sm text-slate-600 tabular-nums">
              Điểm mục tiêu: <strong className="text-emerald-700">{studentGoal.targetScore}/30</strong> · Còn{' '}
              <strong className="text-slate-900">{daysUntilExam} ngày</strong> đến kỳ thi dự kiến ({studentGoal.examDate})
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl border border-slate-200 px-4 py-2.5 text-center">
              <div className="text-2xl font-extrabold font-mono text-emerald-700 tabular-nums">
                {daysUntilExam}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">Ngày đếm ngược</div>
            </div>
            <button
              type="button"
              onClick={() => setEditingGoal((v) => !v)}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {editingGoal ? 'Xong' : 'Chỉnh mục tiêu'}
            </button>
          </div>
        </div>

        {editingGoal && (
          <div className="mt-5 pt-4 border-t border-emerald-200/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Trường Đại học mơ ước</label>
              <input
                type="text"
                value={studentGoal.targetUniversity}
                onChange={(e) => onUpdateGoal({ ...studentGoal, targetUniversity: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Khối thi</label>
              <select
                value={studentGoal.examBlock}
                onChange={(e) =>
                  onUpdateGoal({ ...studentGoal, examBlock: e.target.value as StudentGoal['examBlock'] })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              >
                <option value="Khối A00">Khối A00 (Toán - Lý - Hóa)</option>
                <option value="Khối A01">Khối A01 (Toán - Lý - Anh)</option>
                <option value="Khối B00">Khối B00 (Toán - Hóa - Sinh)</option>
                <option value="Khối D01">Khối D01 (Toán - Văn - Anh)</option>
                <option value="Khối C00">Khối C00 (Văn - Sử - Địa)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Điểm mục tiêu (/30)</label>
              <input
                type="number"
                step="0.25"
                min="15"
                max="30"
                value={studentGoal.targetScore}
                onChange={(e) => onUpdateGoal({ ...studentGoal, targetScore: Number(e.target.value) || 27 })}
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Ngày thi dự kiến</label>
              <input
                type="date"
                value={studentGoal.examDate}
                onChange={(e) => onUpdateGoal({ ...studentGoal, examDate: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        )}
      </section>

      {/* AI Authentic THPTQG Mock Exam Generator */}
      <form
        onSubmit={handleGenerateAiQuiz}
        className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
            <Sparkles className="w-4 h-4 notranslate" />
            <span>SINH ĐỀ THI THỬ MỚI BẰNG AI CHUẨN CẤU TRÚC BỘ GD&ĐT 2025–2026</span>
          </div>
          <span className="text-[11px] text-slate-500">
            Đầy đủ 3 phần: Nhiều lựa chọn + Đúng/Sai (4 ý) + Trả lời ngắn (hoặc 25 câu Tiếng Anh có bài đọc)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-slate-700 block mb-1">Môn thi</label>
            <select
              value={aiSubject}
              onChange={(e) => setAiSubject(e.target.value as SubjectName)}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="Toán học">Toán học</option>
              <option value="Vật lý">Vật lý</option>
              <option value="Hóa học">Hóa học</option>
              <option value="Tiếng Anh">Tiếng Anh</option>
              <option value="Sinh học">Sinh học</option>
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="text-xs font-bold text-slate-700 block mb-1">Cấu trúc đề</label>
            <select
              value={aiMode}
              onChange={(e) => setAiMode(e.target.value as 'thptqg_full' | 'topic_drill')}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="thptqg_full">Đề thi thử Full chuẩn Bộ GD&ĐT (3 phần)</option>
              <option value="topic_drill">Đề luyện chuyên đề (15 câu)</option>
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="text-xs font-bold text-slate-700 block mb-1">Trọng tâm / Chủ đề</label>
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="VD: Tổng hợp 12, Khảo sát hàm số & Oxyz..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-slate-700 block mb-1">Mức độ</label>
            <select
              value={aiDiff}
              onChange={(e) => setAiDiff(e.target.value as 'foundation' | 'standard' | 'advanced')}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="foundation">Nền tảng 7–8đ</option>
              <option value="standard">Chuẩn THPTQG</option>
              <option value="advanced">Phân loại 9+</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={creatingQuiz}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap"
            >
              {creatingQuiz ? (
                <Loader2 className="w-4 h-4 animate-spin notranslate" />
              ) : (
                <Sparkles className="w-4 h-4 notranslate" />
              )}
              <span>{creatingQuiz ? 'Đang sinh đề...' : 'Tạo đề chuẩn AI'}</span>
            </button>
          </div>
        </div>
      </form>

      {quizError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {quizError}
        </div>
      )}

      {/* 2-Column Layout: Exam Bank + 3-Stage Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Authentic Full-Length Mock Exams Bank */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Kho Đề Thi Thử Chuẩn THPT Quốc Gia 2025–2026
              </h2>
              <p className="text-xs text-slate-500">
                Bám sát ma trận & thang điểm chính thức Bộ GD&ĐT (Toán 90p · Lý/Hóa/Sinh 50p 3 phần · Anh 50p 40 câu).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['Tất cả', 'Toán học', 'Vật lý', 'Hóa học', 'Tiếng Anh', 'Sinh học'] as const).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setFilterSubject(sub);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    filterSubject === sub
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {displayedExams.map((exam) => (
              <div
                key={exam.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700">
                    <span>{exam.subject}</span>
                    {exam.examCode && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                        {exam.examCode}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                      <Clock className="w-3.5 h-3.5 notranslate" />
                      {exam.durationMinutes} phút
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{exam.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 notranslate" />
                    <span>{getExamSummaryBadge(exam)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveExam(exam)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 notranslate" />
                  <span>Vào phòng thi</span>
                </button>
              </div>
            ))}
          </div>

          <PaginationControls
            config={listCfg}
            defaultColors={cms.pagination.defaultColors}
            totalItems={allExams.length}
            currentPage={currentPage}
            visibleCount={visibleCount}
            onPageChange={setCurrentPage}
            onLoadMore={() => setVisibleCount((c) => c + pageSize)}
            onCollapse={() => setVisibleCount(pageSize)}
          />
        </div>

        {/* Right: Interactive 3-Stage University Exam Roadmap */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Lộ trình ôn thi 3 chặng</h2>
            <span className="text-xs font-bold text-emerald-700 tabular-nums">
              {studentGoal.completedMilestones.length}/8 mốc
            </span>
          </div>

          <div className="space-y-4">
            {ROADMAP_STAGES.map((st, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 space-y-2.5">
                <h3 className="text-xs font-extrabold text-slate-800">{st.stage}</h3>
                <div className="space-y-2">
                  {st.milestones.map((m) => {
                    const done = studentGoal.completedMilestones.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMilestone(m.id)}
                        className="w-full flex items-start gap-2.5 text-left text-xs leading-relaxed"
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 notranslate" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5 notranslate" />
                        )}
                        <span className={done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}>
                          {m.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fullscreen Official THPTQG Exam Room Modal */}
      {currentExam && (
        <ThptqgExamRoomModal
          exam={currentExam}
          onClose={closeExam}
          onAskTutor={onAskTutor}
        />
      )}
    </div>
  );
}
