import {
  Award,
  Bot,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  X,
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
      { id: 'm-1', text: 'Nắm trọn công thức Toán 12 (Khảo sát, Mũ-Logarit, Nguyên hàm, Oxyz)' },
      { id: 'm-2', text: 'Hệ thống hóa lý thuyết cốt lõi Vật lý / Hóa học / Tiếng Anh lớp 12' },
      { id: 'm-3', text: 'Hoàn thành 35 câu nhận biết – thông hiểu dưới 30 phút không sai sót' },
    ],
  },
  {
    stage: 'Chặng 2: Tổng ôn & Luyện đề chuyên sâu (Mục tiêu 8.5+)',
    milestones: [
      { id: 'm-4', text: 'Luyện tối thiểu 2 đề bấm giờ chuẩn mỗi tuần theo khối thi đã chọn' },
      { id: 'm-5', text: 'Tổng hợp Sổ tay lỗi sai & nhờ AI tạo bài củng cố chuyên đề yếu' },
      { id: 'm-6', text: 'Thành thạo kỹ thuật Casio, loại trừ nhanh và phân bổ thời gian 3 vòng' },
    ],
  },
  {
    stage: 'Chặng 3: Về đích 9+ & Ổn định tâm lý phòng thi',
    milestones: [
      { id: 'm-7', text: 'Chinh phục nhóm câu hỏi Vận dụng cao đúng thế mạnh cá nhân' },
      { id: 'm-8', text: 'Thi thử đúng khung giờ thật 07:30 và 14:30 liên tục 2 tuần cuối' },
    ],
  },
];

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
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  // AI Mini Exam Generator state
  const [aiSubject, setAiSubject] = useState<SubjectName>('Toán học');
  const [aiGrade, setAiGrade] = useState<GradeLevel>('Lớp 12');
  const [aiTopic, setAiTopic] = useState('Cực trị & Tích phân ứng dụng');
  const [aiDiff, setAiDiff] = useState<'foundation' | 'standard' | 'advanced'>('standard');
  const [creatingQuiz, setCreatingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(cms.pagination.lists.exams.pageSize || 4);

  const currentExam = activeExam || initialExam || null;

  useEffect(() => {
    if (initialExam && !activeExam) {
      setActiveExam(initialExam);
      setAnswers({});
      setSubmitted(false);
      setSecondsRemaining(initialExam.durationMinutes * 60);
    }
  }, [initialExam, activeExam]);

  useEffect(() => {
    if (!currentExam || submitted || secondsRemaining <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [currentExam, submitted, secondsRemaining]);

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
  const pageSize = Math.max(1, listCfg.pageSize || 4);
  const displayedExams = useMemo(() => {
    if (listCfg.mode === 'all') return allExams;
    if (listCfg.mode === 'loadMore') return allExams.slice(0, visibleCount);
    const start = (currentPage - 1) * pageSize;
    return allExams.slice(start, start + pageSize);
  }, [allExams, listCfg.mode, currentPage, pageSize, visibleCount]);

  const startExam = (exam: MockExamItem) => {
    setActiveExam(exam);
    setAnswers({});
    setSubmitted(false);
    setSecondsRemaining(exam.durationMinutes * 60);
  };

  const closeExam = () => {
    setActiveExam(null);
    setAnswers({});
    setSubmitted(false);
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
        }),
      });
      const data = (await res.json()) as {
        quiz?: { title: string; durationMinutes: number; questions: MockExamItem['questions'] };
        error?: string;
      };
      if (!res.ok || !data.quiz || !data.quiz.questions?.length) {
        throw new Error(data.error || 'Không thể sinh đề luyện tập bằng AI.');
      }

      const generatedExam: MockExamItem = {
        id: `ai-exam-${Date.now()}`,
        title: data.quiz.title || `Đề luyện AI: ${aiTopic.trim()}`,
        subject: aiSubject,
        grade: aiGrade,
        year: 'AI 2026',
        durationMinutes: data.quiz.durationMinutes || 10,
        difficulty:
          aiDiff === 'advanced'
            ? 'Vận dụng cao'
            : aiDiff === 'foundation'
              ? 'Cơ bản'
              : 'Chuẩn THPTQG',
        questions: data.quiz.questions,
        showOnHome: false,
        order: 0,
      };
      setCustomExams((prev) => [generatedExam, ...prev]);
      startExam(generatedExam);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Lỗi tạo đề AI.');
    } finally {
      setCreatingQuiz(false);
    }
  };

  const examScoreInfo = useMemo(() => {
    if (!currentExam) return { correct: 0, score10: '0.0' };
    let correct = 0;
    currentExam.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct += 1;
    });
    const score10 = ((correct / Math.max(1, currentExam.questions.length)) * 10).toFixed(1);
    return { correct, score10 };
  }, [currentExam, answers]);

  return (
    <div className="space-y-6">
      {/* University Goal & THPTQG Countdown Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#ECFDF5] via-white to-[#EFF6FF] border border-emerald-200/80 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <Target className="w-4 h-4 notranslate" />
              <span>MỤC TIÊU ÔN THI ĐẠI HỌC (THPT QUỐC GIA)</span>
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

      {/* AI Mini Quiz Generator */}
      <form
        onSubmit={handleGenerateAiQuiz}
        className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col lg:flex-row lg:items-end gap-3"
      >
        <div className="lg:w-44">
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
        <div className="flex-1">
          <label className="text-xs font-bold text-slate-700 block mb-1">
            Tạo đề luyện mini 5 câu bằng AI theo chuyên đề
          </label>
          <input
            type="text"
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="VD: Số phức, Dao động cơ, Este - Lipit, Câu điều kiện..."
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
          />
        </div>
        <div className="lg:w-44">
          <label className="text-xs font-bold text-slate-700 block mb-1">Mức độ</label>
          <select
            value={aiDiff}
            onChange={(e) => setAiDiff(e.target.value as 'foundation' | 'standard' | 'advanced')}
            className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="foundation">Nền tảng 7–8đ</option>
            <option value="standard">Chuẩn THPTQG 8–9đ</option>
            <option value="advanced">Vận dụng cao 9+</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={creatingQuiz}
          className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap"
        >
          {creatingQuiz ? <Loader2 className="w-4 h-4 animate-spin notranslate" /> : <Sparkles className="w-4 h-4 notranslate" />}
          <span>{creatingQuiz ? 'Đang sinh đề...' : 'Tạo đề AI ngay'}</span>
        </button>
      </form>
      {quizError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {quizError}
        </div>
      )}

      {/* 2-Column Layout: Exam Bank + 3-Stage Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mock Exams Bank */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">Phòng Luyện Đề Thi Thử THPTQG</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['Tất cả', 'Toán học', 'Vật lý', 'Hóa học', 'Tiếng Anh'] as const).map((sub) => (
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
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-emerald-700 tabular-nums">
                    {exam.subject} · {exam.grade} · {exam.difficulty} · {exam.questions.length} câu · {exam.durationMinutes} phút
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{exam.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => startExam(exam)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 notranslate" />
                  <span>Làm bài ngay</span>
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

      {/* Interactive Timed Exam Room Modal */}
      {currentExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-emerald-700">
                  {currentExam.subject} · {currentExam.difficulty}
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  {currentExam.title}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {!submitted && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono font-bold tabular-nums">
                    <Clock className="w-3.5 h-3.5 notranslate" />
                    <span>
                      {String(Math.floor(secondsRemaining / 60)).padStart(2, '0')}:
                      {String(secondsRemaining % 60).padStart(2, '0')}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={closeExam}
                  aria-label="Thoát phòng thi"
                  className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  <X className="w-5 h-5 notranslate" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-6 py-5 space-y-5">
              {submitted && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6 notranslate" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-emerald-950 tabular-nums">
                        Kết quả: {examScoreInfo.score10} / 10 điểm ({examScoreInfo.correct}/{currentExam.questions.length} câu đúng)
                      </div>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Xem kỹ lời giải bên dưới hoặc nhấn nút AI Gia Sư để được giảng sâu thêm từng câu sai.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startExam(currentExam)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 notranslate" />
                    <span>Làm lại đề</span>
                  </button>
                </div>
              )}

              {currentExam.questions.map((q, qIdx) => {
                const selected = answers[qIdx];
                return (
                  <div key={qIdx} className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <div className="flex items-start gap-2">
                      <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 notranslate" />
                      <p className="text-sm font-bold text-slate-900">
                        Câu {qIdx + 1}: {q.question}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = selected === oIdx;
                        const isRight = oIdx === q.correctIndex;
                        let styleCls = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-400';
                        if (!submitted && isPicked) {
                          styleCls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                        } else if (submitted) {
                          if (isRight) styleCls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                          else if (isPicked && !isRight) styleCls = 'bg-rose-50 border-rose-400 text-rose-900';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                            className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${styleCls}`}
                          >
                            <span className="font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                        <p className="text-slate-700">
                          <strong className="text-emerald-700">Lời giải: </strong>
                          {q.explanation}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            closeExam();
                            onAskTutor(
                              `Hãy giảng giải chi tiết từng bước câu trắc nghiệm này giúp mình:\n"${q.question}"\nCác đáp án: ${q.options.join(' | ')}`,
                              currentExam.subject,
                            );
                          }}
                          className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline whitespace-nowrap shrink-0"
                        >
                          <Bot className="w-3.5 h-3.5 notranslate" />
                          <span>Nhờ AI giảng lại</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                Đã chọn {Object.keys(answers).length}/{currentExam.questions.length} câu
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeExam}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Đóng
                </button>
                {!submitted && (
                  <button
                    type="button"
                    onClick={() => setSubmitted(true)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                  >
                    Nộp bài & Chấm điểm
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
