import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  GradeLevel,
  ScheduleSlot,
  StudentGoal,
  StudyArticleItem,
  SubjectName,
} from '../types/hocnhanh.ts';

interface TimePlannerViewProps {
  schedule: ScheduleSlot[];
  studentGoal: StudentGoal;
  aiArticles: StudyArticleItem[];
  onSaveSchedule: (next: ScheduleSlot[]) => void;
  onLogPomodoro: (minutes: number) => void;
  onAddAiArticle: (article: StudyArticleItem, linkedSlotId?: string) => void;
  onOpenArticle: (article: StudyArticleItem) => void;
}

const DAYS: Array<ScheduleSlot['dayOfWeek']> = [
  'Thứ 2',
  'Thứ 3',
  'Thứ 4',
  'Thứ 5',
  'Thứ 6',
  'Thứ 7',
  'Chủ nhật',
];

const TIMER_MODES = [
  { id: 'focus25', label: 'Pomodoro 25p', minutes: 25 },
  { id: 'deep50', label: 'Luyện đề 50p', minutes: 50 },
  { id: 'short5', label: 'Nghỉ ngắn 5p', minutes: 5 },
  { id: 'long15', label: 'Nghỉ dài 15p', minutes: 15 },
] as const;

export function TimePlannerView({
  schedule,
  studentGoal,
  aiArticles,
  onSaveSchedule,
  onLogPomodoro,
  onAddAiArticle,
  onOpenArticle,
}: TimePlannerViewProps) {
  const [selectedDay, setSelectedDay] = useState<'Tất cả' | ScheduleSlot['dayOfWeek']>('Tất cả');
  const [autoGenerateOnAdd, setAutoGenerateOnAdd] = useState(true);
  const [generatingSlotId, setGeneratingSlotId] = useState<string | null>(null);
  const [plannerError, setPlannerError] = useState<string | null>(null);

  // Add new schedule slot form
  const [dayOfWeek, setDayOfWeek] = useState<ScheduleSlot['dayOfWeek']>('Thứ 2');
  const [startTime, setStartTime] = useState('19:30');
  const [endTime, setEndTime] = useState('20:30');
  const [subject, setSubject] = useState<SubjectName>('Toán học');
  const [grade, setGrade] = useState<GradeLevel>('Lớp 12');
  const [topic, setTopic] = useState('');
  const [priority, setPriority] = useState<ScheduleSlot['priority']>('Cao');

  // Pomodoro state
  const [timerModeId, setTimerModeId] = useState<(typeof TIMER_MODES)[number]['id']>('focus25');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [activeSlotId, setActiveSlotId] = useState<string>(schedule[0]?.id || '');

  const activeTimerMode = TIMER_MODES.find((m) => m.id === timerModeId) || TIMER_MODES[0];

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (timerModeId === 'focus25' || timerModeId === 'deep50') {
            onLogPomodoro(activeTimerMode.minutes);
          }
          return activeTimerMode.minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, timerModeId, activeTimerMode.minutes, onLogPomodoro]);

  const switchTimerMode = (modeId: (typeof TIMER_MODES)[number]['id']) => {
    const found = TIMER_MODES.find((m) => m.id === modeId) || TIMER_MODES[0];
    setRunning(false);
    setTimerModeId(modeId);
    setSecondsLeft(found.minutes * 60);
  };

  const formattedTime = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  const timerProgressPct = useMemo(() => {
    const total = activeTimerMode.minutes * 60;
    return Math.round(((total - secondsLeft) / total) * 100);
  }, [secondsLeft, activeTimerMode.minutes]);

  const filteredSchedule = useMemo(() => {
    if (selectedDay === 'Tất cả') return schedule;
    return schedule.filter((s) => s.dayOfWeek === selectedDay);
  }, [schedule, selectedDay]);

  const completedCount = schedule.filter((s) => s.completed).length;
  const completionPct = schedule.length > 0 ? Math.round((completedCount / schedule.length) * 100) : 0;

  const triggerAiArticleForSlot = async (slot: ScheduleSlot) => {
    setPlannerError(null);
    setGeneratingSlotId(slot.id);
    try {
      const res = await fetch('/api/ai/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: slot.subject,
          grade: slot.grade,
          topic: slot.topic,
          examBlock: slot.examBlock,
          style: 'memory_hacks',
          scheduleSlotLabel: `${slot.dayOfWeek} · ${slot.startTime}–${slot.endTime}`,
          durationMinutes: 45,
        }),
      });
      const data = (await res.json()) as {
        article?: Omit<StudyArticleItem, 'id' | 'source' | 'createdAt' | 'showOnHome' | 'order'>;
        error?: string;
      };
      if (!res.ok || !data.article) {
        throw new Error(data.error || 'Không thể tự động tạo bài học AI cho lịch này.');
      }

      const newArticle: StudyArticleItem = {
        id: `ai-art-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: data.article.title,
        subject: slot.subject,
        grade: slot.grade,
        summary: data.article.summary,
        readMinutes: data.article.readMinutes || 5,
        keyPoints: data.article.keyPoints || [],
        memoryHacks: data.article.memoryHacks || [],
        commonTraps: data.article.commonTraps || [],
        markdownContent: data.article.markdownContent || '',
        quickQuiz: data.article.quickQuiz || [],
        source: 'ai_schedule',
        scheduleSlotLabel: `${slot.dayOfWeek} · ${slot.startTime}–${slot.endTime}`,
        createdAt: new Date().toISOString().slice(0, 10),
        showOnHome: true,
        order: 0,
      };
      onAddAiArticle(newArticle, slot.id);
    } catch (err) {
      setPlannerError(err instanceof Error ? err.message : 'Lỗi tạo bài viết tự động.');
    } finally {
      setGeneratingSlotId(null);
    }
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    const newSlot: ScheduleSlot = {
      id: `slot-${Date.now()}`,
      dayOfWeek,
      startTime,
      endTime,
      subject,
      grade,
      topic: topic.trim(),
      examBlock: studentGoal.examBlock,
      priority,
      completed: false,
    };
    const nextSchedule = [newSlot, ...schedule];
    onSaveSchedule(nextSchedule);
    setTopic('');
    if (autoGenerateOnAdd) {
      await triggerAiArticleForSlot(newSlot);
    }
  };

  const toggleSlotComplete = (id: string) => {
    onSaveSchedule(schedule.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)));
  };

  const deleteSlot = (id: string) => {
    onSaveSchedule(schedule.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="text-xs font-semibold text-slate-500">Tiến độ lịch tuần này</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {completedCount}/{schedule.length} ca học
            </span>
            <span className="text-sm font-bold text-emerald-600 tabular-nums">{completionPct}%</span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="text-xs font-semibold text-slate-500">Tập trung Pomodoro hôm nay</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
            {studentGoal.focusedMinutesToday} phút
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            Đã hoàn thành {studentGoal.pomodoroSessionsCompleted} phiên tập trung sâu
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="text-xs font-semibold text-slate-500">Bài viết AI gắn với lịch học</div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {aiArticles.length} bài ôn tập
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Tự động tối ưu kiến thức trước giờ học
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace: Left Pomodoro + Add Form | Right Schedule Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Pomodoro Focus Timer & Add Study Slot */}
        <div className="lg:col-span-5 space-y-5">
          {/* Pomodoro Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600 notranslate" />
                <h2 className="text-base font-extrabold text-slate-900">Đồng hồ tập trung Pomodoro</h2>
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">{timerProgressPct}%</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-5">
              {TIMER_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchTimerMode(m.id)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    timerModeId === m.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 py-7 px-4 text-center">
              <div className="text-5xl font-extrabold font-mono text-slate-900 tabular-nums tracking-tight">
                {formattedTime}
              </div>
              <div className="mt-4 max-w-xs mx-auto">
                <select
                  value={activeSlotId}
                  onChange={(e) => setActiveSlotId(e.target.value)}
                  aria-label="Chọn ca học đang tập trung"
                  className="w-full px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700"
                >
                  {schedule.map((s) => (
                    <option key={s.id} value={s.id}>
                      Đang ôn: {s.subject} — {s.topic}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  {running ? <Pause className="w-4 h-4 notranslate" /> : <Play className="w-4 h-4 notranslate" />}
                  <span>{running ? 'Tạm dừng' : 'Bắt đầu học'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(activeTimerMode.minutes * 60);
                  }}
                  aria-label="Đặt lại đồng hồ"
                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                >
                  <RotateCcw className="w-4 h-4 notranslate" />
                </button>
              </div>
            </div>
          </div>

          {/* Add Study Slot Form */}
          <form onSubmit={handleAddSlot} className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Thêm ca học vào lịch trình</h2>
              <Calendar className="w-4 h-4 text-emerald-600 notranslate" />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Ngày</label>
                <select
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(e.target.value as ScheduleSlot['dayOfWeek'])}
                  className="w-full px-2.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Bắt đầu</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Kết thúc</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Môn học</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectName)}
                  className="w-full px-2.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Toán học">Toán học</option>
                  <option value="Vật lý">Vật lý</option>
                  <option value="Hóa học">Hóa học</option>
                  <option value="Ngữ văn">Ngữ văn</option>
                  <option value="Tiếng Anh">Tiếng Anh</option>
                  <option value="Sinh học">Sinh học</option>
                  <option value="Ôn thi">Ôn thi</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Lớp</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as GradeLevel)}
                  className="w-full px-2.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Lớp 12">Lớp 12</option>
                  <option value="Lớp 11">Lớp 11</option>
                  <option value="Lớp 10">Lớp 10</option>
                  <option value="THPTQG">THPTQG</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Ưu tiên</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ScheduleSlot['priority'])}
                  className="w-full px-2.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Cao">Cao</option>
                  <option value="Trung bình">Trung bình</option>
                  <option value="Ôn nhẹ">Ôn nhẹ</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Nội dung / Chuyên đề ôn tập</label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="VD: Khảo sát hàm số & Cực trị chứa tham số m"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-3">
              <input
                type="checkbox"
                checked={autoGenerateOnAdd}
                onChange={(e) => setAutoGenerateOnAdd(e.target.checked)}
                className="mt-0.5 accent-emerald-600"
              />
              <span>
                <strong className="text-emerald-900">Tự động tạo bài học AI ngay khi lưu ca học:</strong> Hệ thống sẽ tự biên soạn bài tóm tắt & mẹo nhớ gắn liền với khung giờ này.
              </span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-4 h-4 notranslate" />
              <span>Lưu vào lịch trình ôn thi</span>
            </button>
          </form>
        </div>

        {/* Right Column: Weekly Study Schedule List */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-extrabold text-slate-900">Thời khóa biểu ôn thi cá nhân</h2>
            <div className="flex flex-wrap items-center gap-1">
              {(['Tất cả', ...DAYS] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedDay === d
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {plannerError && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {plannerError}
            </div>
          )}

          {filteredSchedule.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Chưa có ca học nào cho ngày này. Hãy thêm ca học ở bảng bên trái.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredSchedule.map((slot) => {
                const linkedArticle = aiArticles.find((a) => a.id === slot.linkedArticleId);
                const isGenerating = generatingSlotId === slot.id;
                return (
                  <div
                    key={slot.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleSlotComplete(slot.id)}
                        aria-label="Đánh dấu hoàn thành ca học"
                        className="mt-0.5 text-emerald-600 shrink-0"
                      >
                        {slot.completed ? (
                          <CheckCircle2 className="w-5 h-5 notranslate" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 hover:text-emerald-500 notranslate" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 tabular-nums">
                          <span className="font-bold text-slate-800">{slot.dayOfWeek}</span>
                          <span>·</span>
                          <span className="font-mono">{slot.startTime} – {slot.endTime}</span>
                          <span>·</span>
                          <span className="font-semibold text-emerald-700">{slot.subject}</span>
                          <span>·</span>
                          <span>Ưu tiên: {slot.priority}</span>
                        </div>
                        <p
                          className={`text-sm font-bold mt-1 ${
                            slot.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {slot.topic}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                      {linkedArticle ? (
                        <button
                          type="button"
                          onClick={() => onOpenArticle(linkedArticle)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5 notranslate" />
                          <span>Đọc bài AI</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={() => triggerAiArticleForSlot(slot)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
                        >
                          {isGenerating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin notranslate" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 notranslate" />
                          )}
                          <span>{isGenerating ? 'Đang tạo bài...' : 'AI tạo bài học'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteSlot(slot.id)}
                        aria-label="Xóa ca học"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4 notranslate" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
