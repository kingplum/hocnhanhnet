import {
  Award,
  Bot,
  Check,
  Clock,
  FileText,
  Flag,
  RotateCcw,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { MockExamItem, ShortAnswerQuestion } from '../types/hocnhanh.ts';

interface ThptqgExamRoomModalProps {
  exam: MockExamItem;
  onClose: () => void;
  onAskTutor: (prompt: string, subject: string) => void;
}

function scoreTrueFalseItem(correctStatements: number): number {
  if (correctStatements === 1) return 0.1;
  if (correctStatements === 2) return 0.25;
  if (correctStatements === 3) return 0.5;
  if (correctStatements >= 4) return 1.0;
  return 0;
}

function normalizeAnswerToken(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '').replaceAll(',', '.');
}

function isShortAnswerCorrect(input: string | undefined, item: ShortAnswerQuestion): boolean {
  if (!input || !input.trim()) return false;
  const norm = normalizeAnswerToken(input);
  const candidates = [item.correctAnswer, ...(item.acceptedAnswers || [])].map(normalizeAnswerToken);
  if (candidates.includes(norm)) return true;

  const numInput = Number(norm);
  if (Number.isFinite(numInput)) {
    for (const c of candidates) {
      const numCand = Number(c);
      if (Number.isFinite(numCand) && Math.abs(numInput - numCand) <= 0.015) {
        return true;
      }
    }
  }
  return false;
}

export function ThptqgExamRoomModal({
  exam,
  onClose,
  onAskTutor,
}: ThptqgExamRoomModalProps) {
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  // key: `${qIdx}-${stmtIdx}` -> true | false
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [saAnswers, setSaAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showWrongOnly, setShowWrongOnly] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(exam.durationMinutes * 60);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const tfList = exam.trueFalseQuestions || [];
  const saList = exam.shortAnswerQuestions || [];
  const hasMultiParts = tfList.length > 0 || saList.length > 0;

  useEffect(() => {
    setMcqAnswers({});
    setTfAnswers({});
    setSaAnswers({});
    setFlagged({});
    setSubmitted(false);
    setShowWrongOnly(false);
    setSecondsRemaining(exam.durationMinutes * 60);
  }, [exam]);

  useEffect(() => {
    if (submitted || secondsRemaining <= 0) return;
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
  }, [submitted, secondsRemaining]);

  const toggleFlag = (key: string) => {
    setFlagged((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollToQuestion = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRestart = () => {
    setMcqAnswers({});
    setTfAnswers({});
    setSaAnswers({});
    setFlagged({});
    setSubmitted(false);
    setShowWrongOnly(false);
    setSecondsRemaining(exam.durationMinutes * 60);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalQuestionUnits = exam.questions.length + tfList.length + saList.length;

  const answeredUnitsCount = useMemo(() => {
    let count = Object.keys(mcqAnswers).length;
    tfList.forEach((tf, idx) => {
      const answeredAny = tf.statements.some((_, sIdx) => tfAnswers[`${idx}-${sIdx}`] !== undefined);
      if (answeredAny) count += 1;
    });
    saList.forEach((_, idx) => {
      if ((saAnswers[idx] || '').trim().length > 0) count += 1;
    });
    return count;
  }, [mcqAnswers, tfAnswers, saAnswers, tfList, saList]);

  // Official Bộ GD&ĐT 2025/2026 scoring calculation
  const grading = useMemo(() => {
    const mcqWeight = hasMultiParts
      ? exam.scoringWeights?.mcqPoints ?? 0.25
      : 10 / Math.max(1, exam.questions.length);
    const saWeight = exam.scoringWeights?.shortAnswerPoints ?? 0.25;

    let mcqCorrect = 0;
    exam.questions.forEach((q, idx) => {
      if (mcqAnswers[idx] === q.correctIndex) mcqCorrect += 1;
    });
    const mcqScore = mcqCorrect * mcqWeight;

    let tfScore = 0;
    const tfPerQuestion: Array<{ correctCount: number; points: number }> = [];
    tfList.forEach((tf, qIdx) => {
      let right = 0;
      tf.statements.forEach((st, sIdx) => {
        if (tfAnswers[`${qIdx}-${sIdx}`] === st.isTrue) right += 1;
      });
      const pts = scoreTrueFalseItem(right);
      tfScore += pts;
      tfPerQuestion.push({ correctCount: right, points: pts });
    });

    let saCorrect = 0;
    saList.forEach((sa, idx) => {
      if (isShortAnswerCorrect(saAnswers[idx], sa)) saCorrect += 1;
    });
    const saScore = saCorrect * saWeight;

    const maxScore = hasMultiParts
      ? exam.questions.length * mcqWeight + tfList.length * 1.0 + saList.length * saWeight
      : 10;
    const rawTotal = mcqScore + tfScore + saScore;
    const normalized10 = maxScore > 0 ? (rawTotal / maxScore) * 10 : 0;

    return {
      mcqCorrect,
      mcqScore,
      mcqMax: exam.questions.length * mcqWeight,
      tfScore,
      tfMax: tfList.length * 1.0,
      tfPerQuestion,
      saCorrect,
      saScore,
      saMax: saList.length * saWeight,
      totalScore: Math.min(10, normalized10),
    };
  }, [exam, mcqAnswers, tfAnswers, saAnswers, tfList, saList, hasMultiParts]);

  const mins = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
  const secs = String(secondsRemaining % 60).padStart(2, '0');
  const isLowTime = !submitted && secondsRemaining <= 300;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-6xl h-[94dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Official Exam Room Header */}
        <header className="px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-emerald-700">
              <span>KỲ THI TỐT NGHIỆP THPT {exam.year}</span>
              {exam.examCode && (
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                  {exam.examCode}
                </span>
              )}
              <span className="text-slate-500">· Môn: {exam.subject}</span>
            </div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate mt-0.5">
              {exam.title}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!submitted && (
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-extrabold tabular-nums ${
                  isLowTime
                    ? 'bg-rose-50 border-rose-300 text-rose-700'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <Clock className="w-3.5 h-3.5 notranslate" />
                <span>
                  {mins}:{secs}
                </span>
              </div>
            )}

            {!submitted ? (
              <button
                type="button"
                onClick={() => {
                  setSubmitted(true);
                  scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 whitespace-nowrap"
              >
                Nộp bài ({answeredUnitsCount}/{totalQuestionUnits})
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 notranslate" />
                <span>Làm lại</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Thoát phòng thi"
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4 notranslate" />
            </button>
          </div>
        </header>

        {/* Body: 2 Columns (Left: Official Exam Sheet, Right: Sticky Navigator / Answer Sheet) */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Exam Paper */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 sm:px-7 py-5 space-y-6">
            {/* Printed Exam Cover Notice */}
            {!submitted && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-extrabold text-slate-900">
                    ĐỀ THI CHÍNH THỨC CHUẨN CẤU TRÚC BỘ GD&ĐT (GDPT 2018)
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Cấu trúc: <strong>{exam.structureLabel || `${exam.questions.length} câu trắc nghiệm`}</strong> · Thời gian làm bài:{' '}
                    <strong>{exam.durationMinutes} phút</strong> (không kể thời gian phát đề).
                  </div>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                  Thang điểm 10,00
                </span>
              </div>
            )}

            {/* Official Score Report Card after Submission */}
            {submitted && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex flex-col items-center justify-center shrink-0">
                      <Award className="w-6 h-6 notranslate" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-emerald-800">KẾT QUẢ CHẤM ĐIỂM CHUẨN THPTQG</div>
                      <div className="text-2xl font-extrabold text-emerald-950 tabular-nums">
                        {grading.totalScore.toFixed(2).replace('.', ',')} / 10,00 điểm
                      </div>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Hệ thống đã tự động chấm theo thang điểm chính thức của Bộ GD&ĐT (Phần II tính mốc 0,1 – 0,25 – 0,5 – 1,0đ/câu).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWrongOnly((v) => !v)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap ${
                        showWrongOnly
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-slate-800 border-emerald-300 hover:bg-emerald-100'
                      }`}
                    >
                      {showWrongOnly ? 'Đang lọc câu sai / thiếu ý' : 'Chỉ xem câu làm sai'}
                    </button>
                  </div>
                </div>

                {/* Score breakdown by Part */}
                <div className={`grid grid-cols-1 ${hasMultiParts ? 'sm:grid-cols-3' : ''} gap-3`}>
                  <div className="rounded-xl bg-white border border-emerald-200/80 p-3 text-xs">
                    <div className="font-bold text-slate-500">Phần I — Nhiều lựa chọn</div>
                    <div className="text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      {grading.mcqScore.toFixed(2).replace('.', ',')} / {grading.mcqMax.toFixed(2).replace('.', ',')} đ
                    </div>
                    <div className="text-[11px] text-emerald-700 font-semibold">
                      Đúng {grading.mcqCorrect}/{exam.questions.length} câu
                    </div>
                  </div>
                  {tfList.length > 0 && (
                    <div className="rounded-xl bg-white border border-emerald-200/80 p-3 text-xs">
                      <div className="font-bold text-slate-500">Phần II — Đúng / Sai (4 ý)</div>
                      <div className="text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                        {grading.tfScore.toFixed(2).replace('.', ',')} / {grading.tfMax.toFixed(2).replace('.', ',')} đ
                      </div>
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        {tfList.length} câu ({tfList.length * 4} lệnh hỏi)
                      </div>
                    </div>
                  )}
                  {saList.length > 0 && (
                    <div className="rounded-xl bg-white border border-emerald-200/80 p-3 text-xs">
                      <div className="font-bold text-slate-500">Phần III — Trả lời ngắn</div>
                      <div className="text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                        {grading.saScore.toFixed(2).replace('.', ',')} / {grading.saMax.toFixed(2).replace('.', ',')} đ
                      </div>
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        Đúng {grading.saCorrect}/{saList.length} câu
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PART I: Multiple Choice Questions */}
            <div className="space-y-4">
              {exam.questions.map((q, qIdx) => {
                const selected = mcqAnswers[qIdx];
                const isRight = selected === q.correctIndex;
                if (submitted && showWrongOnly && isRight) return null;
                const flagKey = `mcq-${qIdx}`;

                return (
                  <div key={qIdx} id={`q-${flagKey}`} className="space-y-3 scroll-mt-4">
                    {q.sectionTitle && (
                      <div className="pt-2 pb-1 border-b-2 border-emerald-600/20">
                        <h3 className="text-xs sm:text-sm font-extrabold text-emerald-800 uppercase tracking-wide">
                          {q.sectionTitle}
                        </h3>
                      </div>
                    )}

                    {q.passage && (
                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line font-normal">
                        {q.passage}
                      </div>
                    )}

                    <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 notranslate" />
                          <p className="text-sm font-bold text-slate-900 whitespace-pre-line leading-relaxed">
                            {q.question.startsWith('Question') || q.question.startsWith('Câu')
                              ? q.question
                              : `Câu ${qIdx + 1}: ${q.question}`}
                          </p>
                        </div>
                        {!submitted && (
                          <button
                            type="button"
                            onClick={() => toggleFlag(flagKey)}
                            title="Đánh dấu xem lại"
                            className={`p-1.5 rounded-lg border shrink-0 transition-colors ${
                              flagged[flagKey]
                                ? 'bg-amber-100 border-amber-400 text-amber-800'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-amber-600'
                            }`}
                          >
                            <Flag className="w-3.5 h-3.5 notranslate" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isPicked = selected === oIdx;
                          const isCorrectOpt = oIdx === q.correctIndex;
                          let styleCls = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-400';
                          if (!submitted && isPicked) {
                            styleCls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold ring-1 ring-emerald-500/30';
                          } else if (submitted) {
                            if (isCorrectOpt) {
                              styleCls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                            } else if (isPicked && !isCorrectOpt) {
                              styleCls = 'bg-rose-50 border-rose-400 text-rose-900';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={submitted}
                              onClick={() => setMcqAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`text-left px-3.5 py-2.5 rounded-xl border text-xs leading-relaxed transition-colors ${styleCls}`}
                            >
                              <span className="font-extrabold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <p className="text-slate-700 leading-relaxed">
                            <strong className={isRight ? 'text-emerald-700' : 'text-rose-700'}>
                              {isRight ? 'Chính xác · ' : `Đáp án đúng: ${String.fromCharCode(65 + q.correctIndex)} · `}
                            </strong>
                            {q.explanation}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onAskTutor(
                                `Hãy giảng giải chi tiết từng bước câu hỏi thi thử THPTQG này giúp mình:\n"${q.question}"\nCác lựa chọn: ${q.options.join(' | ')}`,
                                exam.subject,
                              );
                            }}
                            className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline whitespace-nowrap shrink-0"
                          >
                            <Bot className="w-3.5 h-3.5 notranslate" />
                            <span>Hỏi AI Gia Sư</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* PART II: True / False 4-Statement Questions */}
            {tfList.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="pb-2 border-b-2 border-blue-600/20">
                  <h3 className="text-xs sm:text-sm font-extrabold text-blue-900 uppercase tracking-wide">
                    PHẦN II. Câu trắc nghiệm đúng sai ({tfList.length} câu — {tfList.length},0 điểm)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn Đúng hoặc Sai. (Chấm điểm chuẩn: 1 ý = 0,1đ · 2 ý = 0,25đ · 3 ý = 0,5đ · 4 ý = 1,0đ).
                  </p>
                </div>

                {tfList.map((tf, qIdx) => {
                  const stats = grading.tfPerQuestion[qIdx];
                  if (submitted && showWrongOnly && stats?.correctCount === tf.statements.length) return null;
                  const flagKey = `tf-${qIdx}`;

                  return (
                    <div
                      key={qIdx}
                      id={`q-${flagKey}`}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white scroll-mt-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-bold text-slate-900 leading-relaxed">{tf.prompt}</p>
                        <div className="flex items-center gap-2 shrink-0">
                          {submitted && stats && (
                            <span className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[11px] font-extrabold text-blue-900 tabular-nums">
                              +{stats.points.toFixed(2).replace('.', ',')}đ ({stats.correctCount}/4 ý)
                            </span>
                          )}
                          {!submitted && (
                            <button
                              type="button"
                              onClick={() => toggleFlag(flagKey)}
                              title="Đánh dấu xem lại"
                              className={`p-1.5 rounded-lg border ${
                                flagged[flagKey]
                                  ? 'bg-amber-100 border-amber-400 text-amber-800'
                                  : 'bg-white border-slate-200 text-slate-400 hover:text-amber-600'
                              }`}
                            >
                              <Flag className="w-3.5 h-3.5 notranslate" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {tf.statements.map((st, sIdx) => {
                          const key = `${qIdx}-${sIdx}`;
                          const picked = tfAnswers[key];
                          const isCorrectStmt = picked === st.isTrue;

                          return (
                            <div
                              key={sIdx}
                              className={`rounded-xl border p-3 space-y-2 ${
                                submitted
                                  ? isCorrectStmt
                                    ? 'bg-emerald-50/60 border-emerald-300'
                                    : 'bg-rose-50/60 border-rose-300'
                                  : 'bg-slate-50/70 border-slate-200'
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed flex-1">
                                  <span className="font-extrabold text-slate-900 mr-1.5">{st.label})</span>
                                  {st.text}
                                </p>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={submitted}
                                    onClick={() => setTfAnswers((prev) => ({ ...prev, [key]: true }))}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                      picked === true
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'
                                    }`}
                                  >
                                    Đúng
                                  </button>
                                  <button
                                    type="button"
                                    disabled={submitted}
                                    onClick={() => setTfAnswers((prev) => ({ ...prev, [key]: false }))}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                      picked === false
                                        ? 'bg-slate-900 text-white border-slate-900'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                                    }`}
                                  >
                                    Sai
                                  </button>
                                </div>
                              </div>

                              {submitted && (
                                <div className="text-[11px] text-slate-700 pt-1 border-t border-slate-200/70">
                                  <strong className={isCorrectStmt ? 'text-emerald-700' : 'text-rose-700'}>
                                    Đáp án: {st.isTrue ? 'ĐÚNG' : 'SAI'} ·{' '}
                                  </strong>
                                  {st.explanation}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* PART III: Short Answer Questions */}
            {saList.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="pb-2 border-b-2 border-violet-600/20">
                  <h3 className="text-xs sm:text-sm font-extrabold text-violet-900 uppercase tracking-wide">
                    PHẦN III. Câu trắc nghiệm trả lời ngắn ({saList.length} câu —{' '}
                    {(saList.length * (exam.scoringWeights?.shortAnswerPoints ?? 0.25))
                      .toFixed(1)
                      .replace('.', ',')}{' '}
                    điểm)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Nhập kết quả số vào ô trả lời (hỗ trợ cả dấu phẩy hoặc dấu chấm thập phân, ví dụ 2,45 hoặc 2.45).
                  </p>
                </div>

                {saList.map((sa, idx) => {
                  const val = saAnswers[idx] || '';
                  const isRight = isShortAnswerCorrect(val, sa);
                  if (submitted && showWrongOnly && isRight) return null;
                  const flagKey = `sa-${idx}`;

                  return (
                    <div
                      key={idx}
                      id={`q-${flagKey}`}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white scroll-mt-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-bold text-slate-900 leading-relaxed">{sa.question}</p>
                        {!submitted && (
                          <button
                            type="button"
                            onClick={() => toggleFlag(flagKey)}
                            title="Đánh dấu xem lại"
                            className={`p-1.5 rounded-lg border shrink-0 ${
                              flagged[flagKey]
                                ? 'bg-amber-100 border-amber-400 text-amber-800'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-amber-600'
                            }`}
                          >
                            <Flag className="w-3.5 h-3.5 notranslate" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <label className="text-xs font-bold text-slate-600">Đáp số của bạn:</label>
                        <input
                          type="text"
                          disabled={submitted}
                          value={val}
                          onChange={(e) => setSaAnswers((prev) => ({ ...prev, [idx]: e.target.value }))}
                          placeholder="Nhập số (VD: 48 hoặc 2,45)"
                          className={`w-48 px-3.5 py-2 text-sm font-mono font-bold rounded-xl border focus:outline-none ${
                            submitted
                              ? isRight
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                : 'bg-rose-50 border-rose-400 text-rose-900'
                              : 'bg-slate-50 border-slate-300 text-slate-900 focus:bg-white focus:border-emerald-500'
                          }`}
                        />
                        {sa.unit && <span className="text-xs font-semibold text-slate-500">{sa.unit}</span>}
                        {submitted && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                              isRight ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isRight ? <Check className="w-4 h-4 notranslate" /> : null}
                            <span>Đáp án chuẩn: {sa.correctAnswer.replace('.', ',')} {sa.unit || ''}</span>
                          </span>
                        )}
                      </div>

                      {submitted && (
                        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <p className="text-slate-700 leading-relaxed">
                            <strong className="text-emerald-700">Lời giải: </strong>
                            {sa.explanation}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onAskTutor(
                                `Hãy giải chi tiết từng bước bài toán trả lời ngắn THPTQG này giúp mình:\n"${sa.question}"`,
                                exam.subject,
                              );
                            }}
                            className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline whitespace-nowrap shrink-0"
                          >
                            <Bot className="w-3.5 h-3.5 notranslate" />
                            <span>Hỏi AI Gia Sư</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sticky Answer Sheet / Question Navigator */}
          <aside className="hidden lg:flex lg:w-72 border-l border-slate-200 bg-slate-50/70 flex-col overflow-hidden shrink-0">
            <div className="px-4 py-3 border-b border-slate-200 bg-white">
              <div className="text-xs font-extrabold text-slate-900">PHIẾU TRẢ LỜI & ĐIỀU HƯỚNG</div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                Hoàn thành: <strong>{answeredUnitsCount}/{totalQuestionUnits}</strong> câu
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Part I Grid */}
              <div>
                <div className="text-[11px] font-extrabold text-slate-600 mb-2">
                  PHẦN I ({exam.questions.length} câu)
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {exam.questions.map((q, idx) => {
                    const key = `mcq-${idx}`;
                    const ans = mcqAnswers[idx];
                    const isFlag = flagged[key];
                    let cls = 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400';
                    if (submitted) {
                      cls =
                        ans === q.correctIndex
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-rose-500 border-rose-500 text-white';
                    } else if (isFlag) {
                      cls = 'bg-amber-100 border-amber-400 text-amber-900';
                    } else if (ans !== undefined) {
                      cls = 'bg-emerald-600 border-emerald-600 text-white';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => scrollToQuestion(`q-${key}`)}
                        className={`h-8 rounded-lg border text-[11px] font-bold tabular-nums transition-colors ${cls}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Part II Grid */}
              {tfList.length > 0 && (
                <div>
                  <div className="text-[11px] font-extrabold text-blue-800 mb-2">
                    PHẦN II — ĐÚNG/SAI ({tfList.length} câu)
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {tfList.map((tf, idx) => {
                      const key = `tf-${idx}`;
                      const filled = tf.statements.filter((_, sIdx) => tfAnswers[`${idx}-${sIdx}`] !== undefined).length;
                      const isFlag = flagged[key];
                      const stats = grading.tfPerQuestion[idx];
                      let cls = 'bg-white border-slate-200 text-slate-700';
                      if (submitted && stats) {
                        cls =
                          stats.correctCount === 4
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : stats.correctCount >= 2
                              ? 'bg-amber-500 border-amber-500 text-white'
                              : 'bg-rose-500 border-rose-500 text-white';
                      } else if (isFlag) {
                        cls = 'bg-amber-100 border-amber-400 text-amber-900';
                      } else if (filled === 4) {
                        cls = 'bg-blue-600 border-blue-600 text-white';
                      } else if (filled > 0) {
                        cls = 'bg-blue-50 border-blue-300 text-blue-900';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => scrollToQuestion(`q-${key}`)}
                          className={`h-9 rounded-lg border text-[11px] font-bold tabular-nums ${cls}`}
                        >
                          C{idx + 1} ({filled}/4)
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Part III Grid */}
              {saList.length > 0 && (
                <div>
                  <div className="text-[11px] font-extrabold text-violet-800 mb-2">
                    PHẦN III — TRẢ LỜI NGẮN ({saList.length} câu)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {saList.map((sa, idx) => {
                      const key = `sa-${idx}`;
                      const filled = (saAnswers[idx] || '').trim().length > 0;
                      const isFlag = flagged[key];
                      let cls = 'bg-white border-slate-200 text-slate-700';
                      if (submitted) {
                        cls = isShortAnswerCorrect(saAnswers[idx], sa)
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-rose-500 border-rose-500 text-white';
                      } else if (isFlag) {
                        cls = 'bg-amber-100 border-amber-400 text-amber-900';
                      } else if (filled) {
                        cls = 'bg-violet-600 border-violet-600 text-white';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => scrollToQuestion(`q-${key}`)}
                          className={`h-8 rounded-lg border text-[11px] font-bold tabular-nums ${cls}`}
                        >
                          Câu {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Legend */}
              <div className="pt-3 border-t border-slate-200 space-y-1.5 text-[11px] text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
                  <span>{submitted ? 'Trả lời đúng' : 'Đã chọn đáp án'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-amber-200 border border-amber-400 inline-block" />
                  <span>{submitted ? 'Đúng một phần (Phần II)' : 'Đánh dấu xem lại'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" />
                  <span>{submitted ? 'Chưa làm / Sai' : 'Chưa làm'}</span>
                </div>
              </div>
            </div>

            {!submitted && (
              <div className="p-4 border-t border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(true);
                    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
                >
                  Nộp bài & Chấm điểm ngay
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
