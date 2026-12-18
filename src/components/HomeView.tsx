import { ArrowRight, Check, FileText, Lightbulb, Pencil, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type {
  ActiveTab,
  CmsData,
  FormulaItem,
  MockExamItem,
  StudyArticleItem,
} from '../types/hocnhanh.ts';
import { buildSectionWrapperStyle } from '../utils/sectionStyle.ts';
import {
  ExamArchIllustration,
  HeroStudyIllustration,
  ThptqgCapBooksIllustration,
} from './HocNhanhIllustrations.tsx';
import { IconResolver } from './IconResolver.tsx';

interface HomeViewProps {
  cms: CmsData;
  aiArticles: StudyArticleItem[];
  inlineEditMode: boolean;
  onEditSection: (sectionId: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onSearchSubmit: (query: string) => void;
  onSelectFormula: (formula: FormulaItem) => void;
  onSelectArticle: (article: StudyArticleItem) => void;
  onSelectExam: (exam: MockExamItem) => void;
  onOpenInquiry: () => void;
}

export function HomeView({
  cms,
  aiArticles,
  inlineEditMode,
  onEditSection,
  onNavigateTab,
  onSearchSubmit,
  onSelectFormula,
  onSelectArticle,
  onSelectExam,
  onOpenInquiry,
}: HomeViewProps) {
  const [searchInput, setSearchInput] = useState('');

  const featuredFormulas = [...cms.formulas]
    .filter((f) => f.showOnHome)
    .sort((a, b) => a.order - b.order)
    .slice(0, 5);

  const featuredTips = [
    ...aiArticles.slice(0, 2),
    ...[...cms.tips].filter((t) => t.showOnHome).sort((a, b) => a.order - b.order),
  ].slice(0, 5);

  const featuredExams = [...cms.exams]
    .filter((e) => e.showOnHome)
    .sort((a, b) => a.order - b.order)
    .slice(0, 5);

  const handleQuickTag = (tag: string) => {
    const lower = tag.toLowerCase();
    if (lower.includes('ai gia sư')) {
      onNavigateTab('tutor');
      return;
    }
    if (lower.includes('thptqg') || lower.includes('đề thi')) {
      onNavigateTab('exams');
      return;
    }
    if (lower.includes('lịch') || lower.includes('pomodoro')) {
      onNavigateTab('planner');
      return;
    }
    setSearchInput(tag);
    onSearchSubmit(tag);
  };

  const renderInlineBadge = (sectionId: string, label: string) => {
    if (!inlineEditMode) return null;
    return (
      <button
        type="button"
        onClick={() => onEditSection(sectionId)}
        className="notranslate absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-md hover:bg-emerald-600 transition-colors"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>Sửa {label}</span>
      </button>
    );
  };

  const renderSection = (sectionId: string) => {
    if (cms.sectionVisibility[sectionId] === false) return null;
    const styleConfig = cms.sectionStyles[sectionId];
    const { containerStyle, overlayStyle } = buildSectionWrapperStyle(styleConfig);
    const primaryColor = styleConfig?.accentColor || cms.theme.primaryColor || '#16A34A';

    if (sectionId === 'hero') {
      const hasCustomBg = styleConfig && styleConfig.mode !== 'default';
      return (
        <section
          key="hero"
          className={`relative overflow-hidden rounded-2xl border border-emerald-100/90 ${
            hasCustomBg
              ? ''
              : 'bg-gradient-to-br from-[#F4FCF7] via-[#ECFDF5] to-[#DCFCE7]'
          }`}
          style={containerStyle}
        >
          {overlayStyle && <div className="absolute inset-0 pointer-events-none" style={overlayStyle} />}
          {renderInlineBadge('hero', 'Hero')}

          <div className="relative z-10 px-6 py-8 md:px-10 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left column: Headline + Subtitle + Stats */}
            <div className="lg:col-span-5 space-y-5">
              <h1
                className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.15] tracking-tight text-slate-900"
                style={{
                  textWrap: 'balance',
                  ...(styleConfig?.headingColor ? { color: styleConfig.headingColor } : {}),
                }}
              >
                {cms.hero.headlineDark}
                <span className="block mt-1" style={{ color: primaryColor }}>
                  {cms.hero.headlineAccent}
                </span>
              </h1>

              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-md">
                {cms.hero.subtitle}
              </p>

              {/* Compact 4-item proof strip matching HocNhanh design */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-1">
                {cms.hero.stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 bg-white/95 rounded-xl px-3 py-2.5 border border-slate-200/70"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: stat.bg }}
                    >
                      <IconResolver iconName={stat.iconName} className="w-4 h-4" color={stat.color} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 tabular-nums leading-tight">
                        {stat.value}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500 truncate">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Center-Right: Search Panel + Educational Illustration */}
            <div className="lg:col-span-7 flex flex-col md:flex-row items-center gap-5">
              <div className="w-full bg-white/95 backdrop-blur-sm rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-3.5">{cms.hero.searchHeading}</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSearchSubmit(searchInput);
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none notranslate" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={cms.hero.searchPlaceholder}
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Tìm kiếm
                  </button>
                </form>

                {/* Quick Filter Buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs">
                  <span className="text-slate-500 font-medium">Tìm nhanh:</span>
                  {cms.hero.quickTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleQuickTag(tag)}
                      className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium transition-colors whitespace-nowrap"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="hidden xl:block w-[220px] shrink-0">
                <HeroStudyIllustration className="w-full h-auto" />
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (sectionId === 'quickAccess') {
      const visibleTiles = cms.quickAccess.filter((t) => t.visible);
      return (
        <section
          key="quickAccess"
          className="relative rounded-2xl py-2"
          style={containerStyle}
        >
          {overlayStyle && <div className="absolute inset-0 rounded-2xl pointer-events-none" style={overlayStyle} />}
          {renderInlineBadge('quickAccess', 'Truy cập nhanh')}

          <div className="relative z-10">
            <h2
              className="text-center text-base font-extrabold tracking-wide text-slate-900 mb-5"
              style={styleConfig?.headingColor ? { color: styleConfig.headingColor } : undefined}
            >
              TRUY CẬP NHANH
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
              {visibleTiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onNavigateTab(tile.targetTab)}
                  className="group relative flex flex-col items-center text-center bg-white rounded-2xl px-3.5 py-5 border border-slate-200/80 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-150"
                >
                  {tile.badgeText && (
                    <span className="absolute top-2.5 right-2.5 text-[10px] font-bold text-rose-600">
                      {tile.badgeText}
                    </span>
                  )}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform duration-150 group-hover:scale-105"
                    style={{ backgroundColor: tile.iconBg }}
                  >
                    <IconResolver
                      iconName={tile.iconName}
                      imageUrl={tile.iconImageUrl}
                      className="w-6 h-6"
                      color={tile.iconColor}
                    />
                  </div>
                  <div className="text-xs font-extrabold text-slate-900 leading-snug mb-1">
                    {tile.title}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                    {tile.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sectionId === 'featured') {
      return (
        <section
          key="featured"
          className="relative rounded-2xl"
          style={containerStyle}
        >
          {overlayStyle && <div className="absolute inset-0 rounded-2xl pointer-events-none" style={overlayStyle} />}
          {renderInlineBadge('featured', 'Nội dung nổi bật')}

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Column 1: Công thức nổi bật */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col">
              <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">CÔNG THỨC NỔI BẬT</h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab('formulas')}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap"
                  style={{ color: primaryColor }}
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="w-3.5 h-3.5 notranslate" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {featuredFormulas.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectFormula(item)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 notranslate" />
                      <span className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 transition-colors truncate">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-slate-400 shrink-0 whitespace-nowrap">
                      {item.subject} · {item.grade}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Column 2: Mẹo học hay & Bài viết AI */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col">
              <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">MẸO HỌC HAY & BÀI AI</h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab('tips')}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap"
                  style={{ color: primaryColor }}
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="w-3.5 h-3.5 notranslate" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {featuredTips.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectArticle(item)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {item.source === 'ai_schedule' || item.source === 'auto_cms' ? (
                        <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 notranslate" />
                      ) : (
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 notranslate" />
                      )}
                      <span className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 transition-colors truncate">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-slate-400 shrink-0 whitespace-nowrap">
                      {item.source === 'ai_schedule'
                        ? 'AI Lịch học'
                        : item.source === 'auto_cms'
                          ? 'Bài mới'
                          : item.subject}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Column 3: Đề thi mới cập nhật */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col">
              <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">ĐỀ THI MỚI CẬP NHẬT</h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab('exams')}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap"
                  style={{ color: primaryColor }}
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="w-3.5 h-3.5 notranslate" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 flex-1">
                {featuredExams.map((exam) => (
                  <button
                    key={exam.id}
                    type="button"
                    onClick={() => onSelectExam(exam)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-rose-500 shrink-0 mt-0.5 notranslate" />
                      <span className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 transition-colors truncate">
                        {exam.title}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-slate-400 shrink-0 whitespace-nowrap tabular-nums">
                      {exam.subject} · {exam.durationMinutes}p
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (sectionId === 'examBanner') {
      const hasCustomBg = styleConfig && styleConfig.mode !== 'default';
      return (
        <section
          key="examBanner"
          className={`relative overflow-hidden rounded-2xl border border-slate-200/80 p-6 md:p-8 ${
            hasCustomBg ? '' : 'bg-white'
          }`}
          style={containerStyle}
        >
          {overlayStyle && <div className="absolute inset-0 pointer-events-none" style={overlayStyle} />}
          {renderInlineBadge('examBanner', 'Luyện thi hiệu quả')}

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Intro + CTA */}
            <div className="lg:col-span-4 space-y-3.5">
              <h2
                className="text-xl font-extrabold tracking-tight"
                style={{ color: styleConfig?.headingColor || primaryColor }}
              >
                {cms.examBanner.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{cms.examBanner.description}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateTab('planner')}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap"
                  style={{ backgroundColor: primaryColor }}
                >
                  {cms.examBanner.ctaLabel}
                </button>
                <button
                  type="button"
                  onClick={onOpenInquiry}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap"
                >
                  Đăng ký tư vấn lộ trình
                </button>
              </div>
            </div>

            {/* Right Dual Illustrated Cards matching HocNhanh mockup */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Soft Mint - Ôn thi Đại học */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => onNavigateTab('exams')}
                onKeyDown={(e) => e.key === 'Enter' && onNavigateTab('exams')}
                className="group rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/70 border border-emerald-200/70 p-5 flex items-center justify-between gap-3 hover:border-emerald-400 transition-colors"
              >
                <div className="space-y-2.5">
                  <h3 className="text-base font-extrabold text-emerald-900">{cms.examBanner.card1Title}</h3>
                  <ul className="space-y-1.5 text-xs font-medium text-emerald-950/80">
                    {cms.examBanner.card1Points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 notranslate" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ExamArchIllustration className="w-28 h-20 shrink-0 transition-transform duration-150 group-hover:scale-105" />
              </div>

              {/* Card 2: Soft Sky Blue - Quản lý thời gian & AI tự động */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => onNavigateTab('planner')}
                onKeyDown={(e) => e.key === 'Enter' && onNavigateTab('planner')}
                className="group rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]/70 border border-blue-200/70 p-5 flex items-center justify-between gap-3 hover:border-blue-400 transition-colors"
              >
                <div className="space-y-2.5">
                  <h3 className="text-base font-extrabold text-blue-900">{cms.examBanner.card2Title}</h3>
                  <ul className="space-y-1.5 text-xs font-medium text-blue-950/80">
                    {cms.examBanner.card2Points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5 notranslate" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ThptqgCapBooksIllustration className="w-28 h-20 shrink-0 transition-transform duration-150 group-hover:scale-105" />
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (sectionId === 'valueProps') {
      const hasCustomBg = styleConfig && styleConfig.mode !== 'default';
      return (
        <section
          key="valueProps"
          className={`relative overflow-hidden rounded-2xl border border-slate-200/80 px-6 py-5 ${
            hasCustomBg ? '' : 'bg-white'
          }`}
          style={containerStyle}
        >
          {overlayStyle && <div className="absolute inset-0 pointer-events-none" style={overlayStyle} />}
          {renderInlineBadge('valueProps', 'Cam kết giá trị')}

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cms.valueProps.map((vp) => (
              <div key={vp.id} className="flex items-center gap-3.5">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: vp.iconBg }}
                >
                  <IconResolver iconName={vp.iconName} className="w-5 h-5" color={vp.iconColor} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">{vp.title}</div>
                  <div className="text-xs text-slate-500 leading-snug mt-0.5">{vp.description}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    return null;
  };

  return <div className="space-y-7">{cms.sectionOrder.map((id) => renderSection(id))}</div>;
}
