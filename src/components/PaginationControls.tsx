import type { PaginationColors, PaginationListConfig } from '../types/hocnhanh.ts';

interface PaginationControlsProps {
  config: PaginationListConfig;
  defaultColors: PaginationColors;
  totalItems: number;
  currentPage: number;
  visibleCount: number;
  onPageChange: (page: number) => void;
  onLoadMore: () => void;
  onCollapse: () => void;
}

export function PaginationControls({
  config,
  defaultColors,
  totalItems,
  currentPage,
  visibleCount,
  onPageChange,
  onLoadMore,
  onCollapse,
}: PaginationControlsProps) {
  if (config.mode === 'all' || totalItems === 0) return null;

  const colors = config.useCustomColors ? config.colors : defaultColors;
  const pageSize = Math.max(1, config.pageSize || 6);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const shown =
    config.mode === 'pages'
      ? Math.min(totalItems, currentPage * pageSize) - (currentPage - 1) * pageSize
      : Math.min(totalItems, visibleCount);
  const remaining = Math.max(0, totalItems - Math.min(totalItems, visibleCount));

  const formatText = (tpl: string) =>
    tpl
      .replaceAll('{shown}', String(Math.max(0, shown)))
      .replaceAll('{total}', String(totalItems))
      .replaceAll('{page}', String(currentPage))
      .replaceAll('{totalPages}', String(totalPages))
      .replaceAll('{remaining}', String(remaining));

  const summary = formatText(config.summaryTemplate || 'Hiển thị {shown} / {total}');

  if (config.mode === 'loadMore') {
    if (totalItems <= pageSize) return null;
    return (
      <div className="mt-6 flex flex-col items-center gap-3">
        <p className="text-xs text-slate-500 tabular-nums">{summary}</p>
        <div className="flex items-center gap-2">
          {remaining > 0 ? (
            <button
              type="button"
              onClick={onLoadMore}
              className="px-4 py-2 text-sm font-semibold rounded-lg border transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: colors.activeBg,
                color: colors.activeText,
                borderColor: colors.activeBg,
              }}
            >
              {formatText(config.loadMoreLabel || 'Xem thêm ({remaining})')}
            </button>
          ) : (
            <button
              type="button"
              onClick={onCollapse}
              className="px-4 py-2 text-sm font-semibold rounded-lg border transition-colors hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: colors.buttonBg,
                color: colors.buttonText,
                borderColor: colors.buttonBorder,
              }}
            >
              {config.collapseLabel || 'Thu gọn'}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
      <p className="text-xs text-slate-500 tabular-nums">{summary}</p>
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-45 whitespace-nowrap"
          style={{
            backgroundColor: colors.buttonBg,
            color: colors.buttonText,
            borderColor: colors.buttonBorder,
          }}
        >
          {config.prevLabel || 'Trang trước'}
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => {
          const active = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className="w-8 h-8 text-xs font-semibold rounded-lg border tabular-nums transition-colors"
              style={{
                backgroundColor: active ? colors.activeBg : colors.buttonBg,
                color: active ? colors.activeText : colors.buttonText,
                borderColor: active ? colors.activeBg : colors.buttonBorder,
              }}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-45 whitespace-nowrap"
          style={{
            backgroundColor: colors.buttonBg,
            color: colors.buttonText,
            borderColor: colors.buttonBorder,
          }}
        >
          {config.nextLabel || 'Trang sau'}
        </button>
      </div>
    </div>
  );
}
