import { Bookmark, Bot, Lightbulb, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CmsData, FormulaItem, GradeLevel, SubjectName } from '../types/hocnhanh.ts';
import { PaginationControls } from './PaginationControls.tsx';

interface FormulasViewProps {
  cms: CmsData;
  initialQuery?: string;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  onAskTutor: (prompt: string, subject: string) => void;
}

const SUBJECTS: Array<'Tất cả' | SubjectName> = [
  'Tất cả',
  'Toán học',
  'Vật lý',
  'Hóa học',
  'Sinh học',
  'Tiếng Anh',
  'Ngữ văn',
];

const GRADES: Array<'Tất cả' | GradeLevel> = ['Tất cả', 'Lớp 10', 'Lớp 11', 'Lớp 12'];

export function FormulasView({
  cms,
  initialQuery = '',
  bookmarkedIds,
  onToggleBookmark,
  onAskTutor,
}: FormulasViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [subject, setSubject] = useState<'Tất cả' | SubjectName>('Tất cả');
  const [grade, setGrade] = useState<'Tất cả' | GradeLevel>('Tất cả');
  const [onlySaved, setOnlySaved] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState<FormulaItem | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(cms.pagination.lists.formulas.pageSize || 6);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...cms.formulas]
      .sort((a, b) => a.order - b.order)
      .filter((item) => {
        if (subject !== 'Tất cả' && item.subject !== subject) return false;
        if (grade !== 'Tất cả' && item.grade !== grade) return false;
        if (onlySaved && !bookmarkedIds.includes(item.id)) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.subject.toLowerCase().includes(q) ||
          item.entries.some(
            (e) =>
              e.label.toLowerCase().includes(q) ||
              e.expression.toLowerCase().includes(q) ||
              e.note.toLowerCase().includes(q),
          )
        );
      });
  }, [cms.formulas, subject, grade, onlySaved, bookmarkedIds, query]);

  const listCfg = cms.pagination.lists.formulas;
  const pageSize = Math.max(1, listCfg.pageSize || 6);
  const displayed = useMemo(() => {
    if (listCfg.mode === 'all') return filtered;
    if (listCfg.mode === 'loadMore') return filtered.slice(0, visibleCount);
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, listCfg.mode, currentPage, pageSize, visibleCount]);

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Kho Công Thức & Kiến Thức Trọng Tâm THPT
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Tra cứu nhanh công thức chuẩn chương trình lớp 10–12, kèm mẹo nhớ nhanh và hỗ trợ giải thích từ AI Gia Sư.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none notranslate" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Tìm đạo hàm, sóng cơ, este..."
              className="w-full pl-10 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {SUBJECTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSubject(s);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  subject === s
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value as 'Tất cả' | GradeLevel);
                setCurrentPage(1);
              }}
              aria-label="Lọc theo lớp"
              className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                onlySaved
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 notranslate" />
              <span>Đã lưu ({bookmarkedIds.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Formula Cards Grid */}
      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            Không tìm thấy bộ công thức nào khớp với bộ lọc hiện tại.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {displayed.map((item) => {
            const saved = bookmarkedIds.includes(item.id);
            const expanded = selectedFormula?.id === item.id;
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="text-xs font-semibold text-emerald-700">
                      {item.subject} <span className="text-slate-300 mx-1">·</span> {item.grade}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={saved ? 'Bỏ lưu công thức' : 'Lưu công thức'}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        saved
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Bookmark className="w-4 h-4 notranslate" />
                    </button>
                  </div>

                  <h2 className="text-base font-bold text-slate-900 leading-snug mb-1.5">{item.title}</h2>
                  <p className="text-sm text-slate-600 mb-4">{item.summary}</p>

                  {/* Formula Table */}
                  <div className="space-y-2.5">
                    {(expanded ? item.entries : item.entries.slice(0, 3)).map((entry, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="text-xs font-bold text-slate-800">{entry.label}</span>
                          <code className="text-xs font-mono font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                            {entry.expression}
                          </code>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{entry.note}</p>
                      </div>
                    ))}
                  </div>

                  {/* Quick Memory Tip */}
                  <div className="mt-4 rounded-xl bg-amber-50/70 border border-amber-200/70 px-3.5 py-2.5 flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 notranslate" />
                    <p className="text-xs text-amber-950 leading-relaxed">
                      <span className="font-bold">Mẹo nhớ nhanh: </span>
                      {item.quickTip}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                  {item.entries.length > 3 ? (
                    <button
                      type="button"
                      onClick={() => setSelectedFormula(expanded ? null : item)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      {expanded ? 'Thu gọn công thức' : `Xem đủ ${item.entries.length} công thức`}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400 tabular-nums">{item.entries.length} công thức trọng tâm</span>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onAskTutor(
                        `Hãy giải thích bản chất và cho tôi 2 ví dụ bài tập minh họa áp dụng bộ "${item.title}" (${item.subject} ${item.grade}).`,
                        item.subject,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5 notranslate" />
                    <span>Hỏi AI ví dụ áp dụng</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <PaginationControls
        config={listCfg}
        defaultColors={cms.pagination.defaultColors}
        totalItems={filtered.length}
        currentPage={currentPage}
        visibleCount={visibleCount}
        onPageChange={setCurrentPage}
        onLoadMore={() => setVisibleCount((c) => c + pageSize)}
        onCollapse={() => setVisibleCount(pageSize)}
      />
    </div>
  );
}
