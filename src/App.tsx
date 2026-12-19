import {
  Bot,
  Menu,
  Pencil,
  Send,
  Settings,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { InlineEditDrawer } from './components/AdminSettingsTabs.tsx';
import { AiTutorView } from './components/AiTutorView.tsx';
import { ExamPrepView } from './components/ExamPrepView.tsx';
import { FormulasView } from './components/FormulasView.tsx';
import { GoogleTranslateBridge } from './components/GoogleTranslateBridge.tsx';
import { HomeView } from './components/HomeView.tsx';
import { IconResolver } from './components/IconResolver.tsx';
import { TimePlannerView } from './components/TimePlannerView.tsx';
import { TipsAndAiArticlesView } from './components/TipsAndAiArticlesView.tsx';
import {
  DEFAULT_CMS,
  DEFAULT_STUDENT_GOAL,
  DEFAULT_STUDENT_SCHEDULE,
} from './data/defaultCms.ts';
import type {
  ActiveTab,
  ChatMessage,
  CmsData,
  FormulaItem,
  MockExamItem,
  ScheduleSlot,
  StudentGoal,
  StudyArticleItem,
} from './types/hocnhanh.ts';
import { buildSectionWrapperStyle } from './utils/sectionStyle.ts';

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    window.location.pathname.startsWith('/admin'),
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // CMS & Admin RAM-only session token (NEVER stored in localStorage/sessionStorage)
  const [cms, setCms] = useState<CmsData>(DEFAULT_CMS);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [inlineEditMode, setInlineEditMode] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [savingInline, setSavingInline] = useState(false);

  // Dynamic Language state
  const [activeLang, setActiveLang] = useState<string>('vi');

  // Student Workspace persisted locally
  const [schedule, setSchedule] = useState<ScheduleSlot[]>(() =>
    loadLocal('hn_schedule_v1', DEFAULT_STUDENT_SCHEDULE),
  );
  const [aiArticles, setAiArticles] = useState<StudyArticleItem[]>(() =>
    loadLocal('hn_ai_articles_v1', []),
  );
  const [studentGoal, setStudentGoal] = useState<StudentGoal>(() =>
    loadLocal('hn_goal_v1', DEFAULT_STUDENT_GOAL),
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    loadLocal('hn_bookmarks_v1', ['f-toan-12']),
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    loadLocal('hn_chat_v1', []),
  );

  // Cross-tab navigation payloads & modals
  const [formulaSearchQuery, setFormulaSearchQuery] = useState('');
  const [previewFormula, setPreviewFormula] = useState<FormulaItem | null>(null);
  const [initialArticle, setInitialArticle] = useState<StudyArticleItem | null>(null);
  const [initialExam, setInitialExam] = useState<MockExamItem | null>(null);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<{
    prompt: string;
    subject: string;
  } | null>(null);
  const [floatingTutorOpen, setFloatingTutorOpen] = useState(false);

  // Student consultation modal
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqGrade, setInqGrade] = useState('Lớp 12');
  const [inqTopic, setInqTopic] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqNotice, setInqNotice] = useState<string | null>(null);
  const [inqSubmitting, setInqSubmitting] = useState(false);

  // Fetch public CMS on boot
  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/cms');
        if (res.ok) {
          const data = (await res.json()) as { cms?: CmsData };
          if (data.cms) setCms(data.cms);
        }
      } catch {
        // Keep defaults if offline
      }
    })();
  }, []);

  // Listen for browser back/forward on /admin
  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync student local storage
  useEffect(() => {
    try {
      window.localStorage.setItem('hn_schedule_v1', JSON.stringify(schedule));
    } catch {
      // ignore quota error
    }
  }, [schedule]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hn_ai_articles_v1', JSON.stringify(aiArticles));
    } catch {
      // ignore
    }
  }, [aiArticles]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hn_goal_v1', JSON.stringify(studentGoal));
    } catch {
      // ignore
    }
  }, [studentGoal]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hn_bookmarks_v1', JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hn_chat_v1', JSON.stringify(chatMessages.slice(-40)));
    } catch {
      // ignore
    }
  }, [chatMessages]);

  // Sync SEO meta tags & <meta name="robots"> dynamically
  useEffect(() => {
    const pageSeo = cms.pages[activeTab] || cms.pages.home;
    const title = isAdminRoute ? 'Quản trị CMS | HocNhanh' : pageSeo?.title || 'HocNhanh';
    document.title = title;

    const setMeta = (selector: string, attrName: string, attrVal: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const robotsVal = isAdminRoute || !cms.allowSearchIndex ? 'noindex, nofollow' : 'index, follow';
    setMeta('meta[name="robots"]', 'name', 'robots', robotsVal);
    if (pageSeo?.description) {
      setMeta('meta[name="description"]', 'name', 'description', pageSeo.description);
    }
    if (pageSeo?.ogTitle) {
      setMeta('meta[property="og:title"]', 'property', 'og:title', pageSeo.ogTitle);
    }
    if (pageSeo?.ogDescription) {
      setMeta('meta[property="og:description"]', 'property', 'og:description', pageSeo.ogDescription);
    }
  }, [cms, activeTab, isAdminRoute]);

  const navigatePath = (nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setIsAdminRoute(nextPath.startsWith('/admin'));
  };

  const handleSaveCmsToServer = useCallback(
    async (overrideCms?: CmsData) => {
      if (!adminToken) return;
      const target = overrideCms || cms;
      const res = await fetch('/api/admin/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ cms: target }),
      });
      if (res.ok) {
        const data = (await res.json()) as { cms?: CmsData };
        if (data.cms) setCms(data.cms);
      }
    },
    [adminToken, cms],
  );

  const handleResetCmsOnServer = useCallback(async () => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/cms/reset', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      const data = (await res.json()) as { cms?: CmsData };
      if (data.cms) setCms(data.cms);
    }
  }, [adminToken]);

  const handleAddAiArticle = useCallback((article: StudyArticleItem, linkedSlotId?: string) => {
    setAiArticles((prev) => [article, ...prev]);
    if (linkedSlotId) {
      setSchedule((prev) =>
        prev.map((slot) => (slot.id === linkedSlotId ? { ...slot, linkedArticleId: article.id } : slot)),
      );
    }
  }, []);

  const handleAskTutor = useCallback((prompt: string, subject: string) => {
    setPendingTutorPrompt({ prompt, subject });
    setActiveTab('tutor');
    setFloatingTutorOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogPomodoro = useCallback((minutes: number) => {
    setStudentGoal((prev) => ({
      ...prev,
      focusedMinutesToday: prev.focusedMinutesToday + minutes,
      pomodoroSessionsCompleted: prev.pomodoroSessionsCompleted + 1,
    }));
  }, []);

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqNotice(null);
    setInqSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: inqName,
          email: inqEmail,
          grade: inqGrade,
          topic: inqTopic,
          message: inqMessage,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setInqNotice(data.error || 'Gửi yêu cầu thất bại.');
        return;
      }
      setInqNotice('Đã gửi yêu cầu thành công! Đội ngũ HocNhanh sẽ phản hồi qua email sớm nhất.');
      setInqName('');
      setInqEmail('');
      setInqTopic('');
      setInqMessage('');
    } finally {
      setInqSubmitting(false);
    }
  };

  const includedLangCodes = useMemo(
    () => cms.languages.enabled.map((l) => l.code),
    [cms.languages.enabled],
  );

  // Hidden /admin Dashboard view
  if (isAdminRoute) {
    return (
      <AdminDashboard
        cms={cms}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        onChangeCms={setCms}
        onSaveCms={handleSaveCmsToServer}
        onResetCms={handleResetCmsOnServer}
        onExitToSite={(enableInline) => {
          setInlineEditMode(Boolean(enableInline));
          navigatePath('/');
        }}
      />
    );
  }

  const headerStyle = buildSectionWrapperStyle(cms.sectionStyles.header);
  const footerStyle = buildSectionWrapperStyle(cms.sectionStyles.footer);
  const primaryColor = cms.theme.primaryColor || '#16A34A';

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'formulas', label: 'Công thức' },
    { id: 'tips', label: 'Mẹo học & Bài AI' },
    { id: 'exams', label: 'Ôn thi ĐH' },
    { id: 'planner', label: 'Quản lý thời gian' },
    { id: 'tutor', label: 'AI Gia Sư' },
  ];

  return (
    <div
      className="min-h-[100dvh] flex flex-col"
      style={{ backgroundColor: cms.theme.bgMain || '#F8FAFC' }}
    >
      {/* Singleton Google Translate Bridge outside React tree */}
      <GoogleTranslateBridge
        sourceLang={cms.languages.sourceLang || 'vi'}
        activeLang={activeLang}
        routeKey={activeTab}
        includedLangCodes={includedLangCodes}
      />

      {/* Clean 3-Zone Top Navigation Bar (NO Admin links in public UI) */}
      <header
        className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm"
        style={headerStyle.containerStyle}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-left"
          >
            {cms.brand.logoImageUrl ? (
              <img
                src={cms.brand.logoImageUrl}
                alt={`${cms.brand.namePrefix}${cms.brand.nameAccent}`}
                className="h-10 sm:h-11 w-auto max-w-[220px] object-contain notranslate"
              />
            ) : (
              <>
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 notranslate"
                  style={{ backgroundColor: primaryColor }}
                >
                  <IconResolver iconName={cms.brand.logoIcon || 'Zap'} className="w-5 h-5" color="#FFFFFF" />
                </span>
                <span className="text-xl font-extrabold tracking-tight leading-none notranslate">
                  <span style={{ color: primaryColor }}>{cms.brand.namePrefix}</span>
                  <span style={{ color: cms.theme.accentOrange || '#F97316' }}>{cms.brand.nameAccent}</span>
                </span>
              </>
            )}
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`text-sm font-semibold transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    active
                      ? 'text-slate-900 border-emerald-600'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                  style={active ? { borderColor: primaryColor, color: primaryColor } : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            {cms.languages.enabled.length > 0 && (
              <div className="notranslate hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 border border-slate-200/80 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setActiveLang(cms.languages.sourceLang || 'vi')}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    activeLang === (cms.languages.sourceLang || 'vi')
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  VI
                </button>
                {cms.languages.enabled.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setActiveLang(lang.code)}
                    className={`px-2 py-1 rounded-md transition-colors ${
                      activeLang === lang.code
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setActiveTab('planner');
                setMobileMenuOpen(false);
              }}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              Lịch học & AI
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Mở menu điều hướng"
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 notranslate" /> : <Menu className="w-5 h-5 notranslate" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                  activeTab === item.id ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            {cms.languages.enabled.length > 0 && (
              <div className="notranslate pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveLang(cms.languages.sourceLang || 'vi')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    activeLang === (cms.languages.sourceLang || 'vi')
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  VI
                </button>
                {cms.languages.enabled.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setActiveLang(lang.code)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      activeLang === lang.code
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1">
        {activeTab === 'home' && (
          <HomeView
            cms={cms}
            aiArticles={aiArticles}
            inlineEditMode={Boolean(adminToken && inlineEditMode)}
            onEditSection={(secId) => setEditingSectionId(secId)}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSearchSubmit={(q) => {
              setFormulaSearchQuery(q);
              setActiveTab('formulas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectFormula={(formula) => setPreviewFormula(formula)}
            onSelectArticle={(article) => {
              setInitialArticle(article);
              setActiveTab('tips');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectExam={(exam) => {
              setInitialExam(exam);
              setActiveTab('exams');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenInquiry={() => {
              setInqNotice(null);
              setInquiryOpen(true);
            }}
          />
        )}

        {activeTab === 'formulas' && (
          <FormulasView
            cms={cms}
            initialQuery={formulaSearchQuery}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={(id) =>
              setBookmarkedIds((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
              )
            }
            onAskTutor={handleAskTutor}
          />
        )}

        {activeTab === 'tips' && (
          <TipsAndAiArticlesView
            cms={cms}
            schedule={schedule}
            aiArticles={aiArticles}
            onAddAiArticle={handleAddAiArticle}
            onDeleteAiArticle={(id) => setAiArticles((prev) => prev.filter((a) => a.id !== id))}
            initialArticle={initialArticle}
            onClearInitialArticle={() => setInitialArticle(null)}
            onAskTutor={handleAskTutor}
          />
        )}

        {activeTab === 'exams' && (
          <ExamPrepView
            cms={cms}
            studentGoal={studentGoal}
            onUpdateGoal={setStudentGoal}
            initialExam={initialExam}
            onClearInitialExam={() => setInitialExam(null)}
            onAskTutor={handleAskTutor}
          />
        )}

        {activeTab === 'planner' && (
          <TimePlannerView
            schedule={schedule}
            studentGoal={studentGoal}
            aiArticles={aiArticles}
            onSaveSchedule={setSchedule}
            onLogPomodoro={handleLogPomodoro}
            onAddAiArticle={handleAddAiArticle}
            onOpenArticle={(article) => {
              setInitialArticle(article);
              setActiveTab('tips');
            }}
          />
        )}

        {activeTab === 'tutor' && (
          <AiTutorView
            messages={chatMessages}
            onUpdateMessages={setChatMessages}
            pendingPrompt={pendingTutorPrompt}
            onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
          />
        )}
      </main>

      {/* Clean Public Footer (STRICTLY NO Admin links) */}
      <footer
        className="border-t border-slate-200 bg-white mt-8"
        style={footerStyle.containerStyle}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            {cms.brand.logoImageUrl && (
              <img
                src={cms.brand.logoImageUrl}
                alt={`${cms.brand.namePrefix}${cms.brand.nameAccent}`}
                className="h-8 w-auto object-contain notranslate shrink-0"
              />
            )}
            <p>{cms.brand.copyright}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-semibold text-slate-600">
            <button type="button" onClick={() => setActiveTab('formulas')} className="hover:text-emerald-700">
              Kho Công thức
            </button>
            <button type="button" onClick={() => setActiveTab('tips')} className="hover:text-emerald-700">
              Mẹo học & Bài AI
            </button>
            <button type="button" onClick={() => setActiveTab('exams')} className="hover:text-emerald-700">
              Luyện thi THPTQG
            </button>
            <button type="button" onClick={() => setInquiryOpen(true)} className="hover:text-emerald-700">
              Góp ý & Tư vấn
            </button>
          </div>
        </div>
      </footer>

      {/* Floating 24/7 AI Tutor Widget (when not on full tutor page) */}
      {activeTab !== 'tutor' && (
        <div className="fixed bottom-5 right-5 z-40">
          {floatingTutorOpen ? (
            <div className="w-[calc(100vw-2rem)] sm:w-[440px] shadow-2xl rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <div className="bg-emerald-600 text-white px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs font-extrabold">AI Gia Sư Giải Bài Tập 24/7</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFloatingTutorOpen(false);
                      setActiveTab('tutor');
                    }}
                    className="text-[11px] font-semibold underline"
                  >
                    Mở toàn màn hình
                  </button>
                  <button
                    type="button"
                    onClick={() => setFloatingTutorOpen(false)}
                    aria-label="Đóng khung chat"
                    className="p-1 rounded-lg hover:bg-emerald-700"
                  >
                    <X className="w-4 h-4 notranslate" />
                  </button>
                </div>
              </div>
              <AiTutorView
                messages={chatMessages}
                onUpdateMessages={setChatMessages}
                pendingPrompt={pendingTutorPrompt}
                onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
                compact
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setFloatingTutorOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-white text-xs font-bold shadow-lg hover:opacity-95 transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: primaryColor }}
            >
              <Bot className="w-4 h-4 notranslate" />
              <span>Hỏi AI Gia Sư 24/7</span>
            </button>
          )}
        </div>
      )}

      {/* Floating Admin Inline Edit Toolbar (ONLY shown when Admin is already authenticated!) */}
      {adminToken && (
        <div className="notranslate fixed bottom-5 left-5 z-40 flex items-center gap-1.5 bg-slate-900 text-white px-3 py-2 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold">
          <button
            type="button"
            onClick={() => setInlineEditMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-colors ${
              inlineEditMode ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{inlineEditMode ? 'Đang Sửa trực tiếp' : 'Sửa trực tiếp'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigatePath('/admin')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Quản trị CMS</span>
          </button>
        </div>
      )}

      {/* Live Inline Edit Drawer */}
      {adminToken && editingSectionId && (
        <InlineEditDrawer
          sectionId={editingSectionId}
          cms={cms}
          onChangeCms={setCms}
          saving={savingInline}
          onSave={async () => {
            setSavingInline(true);
            try {
              await handleSaveCmsToServer(cms);
              setEditingSectionId(null);
            } finally {
              setSavingInline(false);
            }
          }}
          onClose={() => setEditingSectionId(null)}
        />
      )}

      {/* Formula Quick Preview Modal */}
      {previewFormula && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-700">
                  {previewFormula.subject} · {previewFormula.grade}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{previewFormula.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFormula(null)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4 notranslate" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              <p className="text-sm text-slate-600">{previewFormula.summary}</p>
              {previewFormula.entries.map((entry, idx) => (
                <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-xs font-bold text-slate-900">{entry.label}</div>
                  <code className="block mt-1 text-xs font-mono font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                    {entry.expression}
                  </code>
                  <p className="text-xs text-slate-500 mt-1">{entry.note}</p>
                </div>
              ))}
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950">
                <strong>Mẹo nhớ nhanh: </strong>
                {previewFormula.quickTip}
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const f = previewFormula;
                  setPreviewFormula(null);
                  handleAskTutor(`Giải thích chi tiết và cho ví dụ áp dụng "${f.title}".`, f.subject);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                <Bot className="w-3.5 h-3.5 notranslate" />
                <span>Hỏi AI ví dụ áp dụng</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewFormula(null)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Consultation & Feedback Modal */}
      {inquiryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md max-h-[92dvh] overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Đăng ký tư vấn lộ trình ôn thi ĐH</h3>
              <button
                type="button"
                onClick={() => setInquiryOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4 notranslate" />
              </button>
            </div>
            <form onSubmit={handleSubmitInquiry} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Họ tên học sinh</label>
                <input
                  type="text"
                  required
                  value={inqName}
                  onChange={(e) => setInqName(e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    placeholder="minhanh@gmail.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Khối lớp</label>
                  <select
                    value={inqGrade}
                    onChange={(e) => setInqGrade(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Lớp 10">Lớp 10</option>
                    <option value="Lớp 11">Lớp 11</option>
                    <option value="Lớp 12">Lớp 12</option>
                    <option value="Thí sinh tự do">Thí sinh tự do</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Chủ đề cần hỗ trợ</label>
                <input
                  type="text"
                  required
                  value={inqTopic}
                  onChange={(e) => setInqTopic(e.target.value)}
                  placeholder="VD: Lộ trình ôn thi khối A00 đạt 27+"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Chi tiết mục tiêu hoặc thắc mắc</label>
                <textarea
                  rows={3}
                  required
                  value={inqMessage}
                  onChange={(e) => setInqMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              {inqNotice && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 font-semibold text-emerald-800">
                  {inqNotice}
                </div>
              )}
              <button
                type="submit"
                disabled={inqSubmitting}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5 notranslate" />
                <span>{inqSubmitting ? 'Đang gửi...' : 'Gửi yêu cầu tư vấn'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
