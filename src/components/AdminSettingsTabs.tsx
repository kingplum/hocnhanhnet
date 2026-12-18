import {
  Check,
  Copy,
  Database,
  Download,
  Globe,
  Layers,
  ListOrdered,
  Mail,
  Palette,
  RotateCcw,
  Search,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_SECTION_STYLE } from '../data/defaultCms.ts';
import type {
  CmsData,
  EmailPublicConfig,
  PaginationListConfig,
  SectionStyleConfig,
} from '../types/hocnhanh.ts';
import { AVAILABLE_ICON_NAMES } from './IconResolver.tsx';

export type SettingsSubTab =
  | 'theme'
  | 'sections'
  | 'pagination'
  | 'seo'
  | 'languages'
  | 'email'
  | 'backup';

interface AdminSettingsTabsProps {
  cms: CmsData;
  onChangeCms: (next: CmsData) => void;
  onSaveCms: (next?: CmsData) => Promise<void>;
  onResetCms: () => Promise<void>;
  adminToken: string;
  activeSubTab: SettingsSubTab;
  onChangeSubTab: (tab: SettingsSubTab) => void;
  emailConfig: EmailPublicConfig | null;
  gmailRedirectUri: string;
  onReloadEmailConfig: () => Promise<void>;
}

const THEME_PRESETS = [
  { name: 'Xanh Ngọc HocNhanh', primaryColor: '#16A34A', bgMain: '#F8FAFC', bgAlt: '#FFFFFF', accentOrange: '#F97316' },
  { name: 'Xanh Dương Học Thuật', primaryColor: '#2563EB', bgMain: '#F8FAFC', bgAlt: '#FFFFFF', accentOrange: '#0EA5E9' },
  { name: 'Xanh Lục Cổ Điển', primaryColor: '#0D9488', bgMain: '#F0FDFA', bgAlt: '#FFFFFF', accentOrange: '#F59E0B' },
  { name: 'Chàm Năng Động', primaryColor: '#4F46E5', bgMain: '#F8FAFC', bgAlt: '#FFFFFF', accentOrange: '#EC4899' },
];

const SECTION_META: Array<{ id: string; label: string; group: 'home' | 'chrome' }> = [
  { id: 'header', label: 'Thanh Header', group: 'chrome' },
  { id: 'hero', label: 'Hero Banner đầu trang', group: 'home' },
  { id: 'quickAccess', label: 'Khối Truy cập nhanh', group: 'home' },
  { id: 'featured', label: 'Khối 3 cột Nổi bật', group: 'home' },
  { id: 'examBanner', label: 'Khối Luyện thi hiệu quả', group: 'home' },
  { id: 'valueProps', label: 'Thanh Cam kết giá trị', group: 'home' },
  { id: 'footer', label: 'Chân trang Footer', group: 'chrome' },
];

const LANG_PRESETS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'zh-CN', label: '中文', name: 'Tiếng Trung (Giản thể)' },
  { code: 'zh-TW', label: '繁體', name: 'Tiếng Trung (Phồn thể)' },
  { code: 'ko', label: 'KR', name: 'Tiếng Hàn' },
  { code: 'ja', label: 'JP', name: 'Tiếng Nhật' },
  { code: 'fr', label: 'FR', name: 'Tiếng Pháp' },
  { code: 'de', label: 'DE', name: 'Tiếng Đức' },
  { code: 'th', label: 'TH', name: 'Tiếng Thái' },
  { code: 'ru', label: 'RU', name: 'Tiếng Nga' },
];

export function AdminSettingsTabs({
  cms,
  onChangeCms,
  onSaveCms,
  onResetCms,
  adminToken,
  activeSubTab,
  onChangeSubTab,
  emailConfig,
  gmailRedirectUri,
  onReloadEmailConfig,
}: AdminSettingsTabsProps) {
  const [sectionGroupFilter, setSectionGroupFilter] = useState<'all' | 'home' | 'chrome'>('all');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('hero');
  const [selectedListKey, setSelectedListKey] = useState<'formulas' | 'tips' | 'exams'>('formulas');
  const [selectedPageKey, setSelectedPageKey] = useState<string>('home');
  const [customLangCode, setCustomLangCode] = useState('');
  const [customLangLabel, setCustomLangLabel] = useState('');
  const [customLangName, setCustomLangName] = useState('');

  // Email local draft
  const [emailProvider, setEmailProvider] = useState<'gmail_oauth' | 'smtp'>(
    emailConfig?.provider || 'gmail_oauth',
  );
  const [notifyEmails, setNotifyEmails] = useState(emailConfig?.notifyEmails || '');
  const [enableNotifications, setEnableNotifications] = useState(
    emailConfig?.enableNotifications || false,
  );
  const [autoReplyStudent, setAutoReplyStudent] = useState(emailConfig?.autoReplyStudent || false);
  const [gmailClientId, setGmailClientId] = useState(emailConfig?.gmailClientId || '');
  const [gmailClientSecret, setGmailClientSecret] = useState('');
  const [smtpHost, setSmtpHost] = useState(emailConfig?.smtpHost || 'smtp.gmail.com');
  const [smtpPort, setSmtpPort] = useState(emailConfig?.smtpPort || 465);
  const [smtpSecure, setSmtpSecure] = useState(emailConfig?.smtpSecure ?? true);
  const [smtpUser, setSmtpUser] = useState(emailConfig?.smtpUser || '');
  const [smtpPassword, setSmtpPassword] = useState('');
  const [fromName, setFromName] = useState(emailConfig?.fromName || 'HocNhanh');
  const [testEmailTo, setTestEmailTo] = useState('');
  const [emailStatusMsg, setEmailStatusMsg] = useState<string | null>(null);
  const [copiedUri, setCopiedUri] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const customizedSectionCount = Object.values(cms.sectionStyles || {}).filter(
    (s) => s && s.mode !== 'default',
  ).length;

  const currentSectionStyle: SectionStyleConfig = {
    ...DEFAULT_SECTION_STYLE,
    ...(cms.sectionStyles[selectedSectionId] || {}),
  };

  const updateSectionStyle = (patch: Partial<SectionStyleConfig>) => {
    onChangeCms({
      ...cms,
      sectionStyles: {
        ...cms.sectionStyles,
        [selectedSectionId]: { ...currentSectionStyle, ...patch },
      },
    });
  };

  const currentListCfg: PaginationListConfig = cms.pagination.lists[selectedListKey];
  const updateListCfg = (patch: Partial<PaginationListConfig>) => {
    onChangeCms({
      ...cms,
      pagination: {
        ...cms.pagination,
        lists: {
          ...cms.pagination.lists,
          [selectedListKey]: { ...currentListCfg, ...patch },
        },
      },
    });
  };

  const currentPageSeo = cms.pages[selectedPageKey] || cms.pages.home;
  const updatePageSeo = (patch: Partial<typeof currentPageSeo>) => {
    onChangeCms({
      ...cms,
      pages: {
        ...cms.pages,
        [selectedPageKey]: { ...currentPageSeo, ...patch },
      },
    });
  };

  const handleSaveEmail = async (disconnectGmail = false) => {
    setEmailStatusMsg(null);
    const res = await fetch('/api/admin/email-config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        provider: emailProvider,
        notifyEmails,
        enableNotifications,
        autoReplyStudent,
        gmailClientId,
        gmailClientSecret: gmailClientSecret || undefined,
        smtpHost,
        smtpPort: Number(smtpPort) || 465,
        smtpSecure,
        smtpUser,
        smtpPassword: smtpPassword || undefined,
        fromName,
        disconnectGmail,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setEmailStatusMsg(data.error || 'Lỗi lưu cấu hình email.');
      return;
    }
    setGmailClientSecret('');
    setSmtpPassword('');
    await onReloadEmailConfig();
    setEmailStatusMsg(disconnectGmail ? 'Đã ngắt kết nối Gmail OAuth.' : 'Đã lưu cấu hình Email & SMTP an toàn.');
  };

  const handleConnectGmail = async () => {
    await handleSaveEmail(false);
    const res = await fetch('/api/admin/gmail/oauth-url', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      setEmailStatusMsg(data.error || 'Chưa thể mở cửa sổ xác thực Gmail.');
      return;
    }
    const popup = window.open(data.url, 'hn_gmail_oauth', 'width=560,height=680');
    const listener = (ev: MessageEvent) => {
      if (ev.origin === window.location.origin && ev.data?.type === 'GMAIL_OAUTH_CONNECTED') {
        void onReloadEmailConfig();
        setEmailStatusMsg('Kết nối Gmail OAuth 2.0 thành công!');
        window.removeEventListener('message', listener);
        popup?.close();
      }
    };
    window.addEventListener('message', listener);
  };

  const handleTestEmail = async () => {
    setEmailStatusMsg('Đang gửi email kiểm tra...');
    const res = await fetch('/api/admin/email-test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ to: testEmailTo || notifyEmails.split(',')[0] || '' }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    setEmailStatusMsg(res.ok ? data.message || 'Gửi thử thành công!' : data.error || 'Gửi thử thất bại.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hocnhanh-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as CmsData;
        if (parsed.brand && parsed.theme) {
          onChangeCms(parsed);
          await onSaveCms(parsed);
        }
      } catch {
        // invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const subTabs: Array<{ id: SettingsSubTab; label: string; icon: typeof Palette; badge?: number | string }> = [
    { id: 'theme', label: '1. Màu sắc & Thương hiệu', icon: Palette },
    { id: 'sections', label: '2. Nền từng Section', icon: Layers, badge: customizedSectionCount },
    { id: 'pagination', label: '3. Phân trang & Load More', icon: ListOrdered },
    { id: 'seo', label: '4. SEO & Bot Index', icon: Search, badge: cms.allowSearchIndex ? 'Public' : 'Chặn' },
    { id: 'languages', label: '5. Đa ngôn ngữ', icon: Globe, badge: cms.languages.enabled.length },
    { id: 'email', label: '6. Email & SMTP', icon: Mail },
    { id: 'backup', label: '7. Sao lưu & Khôi phục', icon: Database },
  ];

  return (
    <div className="space-y-5 notranslate">
      {/* 7 Sub-Tabs Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                active ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                    active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Màu sắc & Thương hiệu */}
      {activeSubTab === 'theme' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 mb-3">Bộ màu mẫu nhanh (Theme Presets)</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    onChangeCms({
                      ...cms,
                      theme: {
                        primaryColor: preset.primaryColor,
                        bgMain: preset.bgMain,
                        bgAlt: preset.bgAlt,
                        accentOrange: preset.accentOrange,
                      },
                    })
                  }
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 text-left space-y-2"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full border border-slate-200" style={{ backgroundColor: preset.primaryColor }} />
                    <span className="w-5 h-5 rounded-full border border-slate-200" style={{ backgroundColor: preset.accentOrange }} />
                    <span className="w-5 h-5 rounded-full border border-slate-200" style={{ backgroundColor: preset.bgMain }} />
                  </div>
                  <div className="text-xs font-bold text-slate-800">{preset.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { key: 'primaryColor' as const, label: 'Màu chủ đạo toàn trang' },
              { key: 'bgMain' as const, label: 'Màu nền sáng chính' },
              { key: 'bgAlt' as const, label: 'Màu nền phụ xen kẽ' },
            ].map((item) => (
              <div key={item.key} className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{item.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={cms.theme[item.key]}
                    onChange={(e) =>
                      onChangeCms({
                        ...cms,
                        theme: { ...cms.theme, [item.key]: e.target.value },
                      })
                    }
                    className="w-10 h-9 rounded-lg border border-slate-200"
                  />
                  <input
                    type="text"
                    value={cms.theme[item.key]}
                    onChange={(e) =>
                      onChangeCms({
                        ...cms,
                        theme: { ...cms.theme, [item.key]: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Tên thương hiệu (Phần 1)</label>
              <input
                type="text"
                value={cms.brand.namePrefix}
                onChange={(e) => onChangeCms({ ...cms, brand: { ...cms.brand, namePrefix: e.target.value } })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Tên thương hiệu (Phần nhấn màu)</label>
              <input
                type="text"
                value={cms.brand.nameAccent}
                onChange={(e) => onChangeCms({ ...cms, brand: { ...cms.brand, nameAccent: e.target.value } })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Biểu tượng Logo (Lucide Icon)</label>
              <select
                value={cms.brand.logoIcon}
                onChange={(e) => onChangeCms({ ...cms, brand: { ...cms.brand, logoIcon: e.target.value } })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {AVAILABLE_ICON_NAMES.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Hoặc URL ảnh Logo riêng</label>
              <input
                type="text"
                value={cms.brand.logoImageUrl}
                onChange={(e) => onChangeCms({ ...cms, brand: { ...cms.brand, logoImageUrl: e.target.value } })}
                placeholder="/uploads/logo.png"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 block mb-1">Dòng bản quyền Footer</label>
              <input
                type="text"
                value={cms.brand.copyright}
                onChange={(e) => onChangeCms({ ...cms, brand: { ...cms.brand, copyright: e.target.value } })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Nền từng Section */}
      {activeSubTab === 'sections' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'home', label: 'Trang chủ' },
                { id: 'chrome', label: 'Header & Footer' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSectionGroupFilter(g.id as 'all' | 'home' | 'chrome')}
                  className={`flex-1 py-1.5 rounded-lg ${
                    sectionGroupFilter === g.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              {SECTION_META.filter(
                (s) => sectionGroupFilter === 'all' || s.group === sectionGroupFilter,
              ).map((sec) => {
                const st = cms.sectionStyles[sec.id];
                const isCustom = st && st.mode !== 'default';
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSelectedSectionId(sec.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                      selectedSectionId === sec.id
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{sec.label}</span>
                    {isCustom && <span className="text-[10px] text-emerald-700">{st.mode}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'default', label: 'Mặc định Admin' },
                  { id: 'solid', label: 'Màu đơn sắc #Hex' },
                  { id: 'gradient', label: 'Chuyển sắc Gradient' },
                  { id: 'image', label: 'Hình nền + Lớp phủ' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateSectionStyle({ mode: m.id })}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    currentSectionStyle.mode === m.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {currentSectionStyle.mode === 'solid' && (
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={currentSectionStyle.solidColor}
                  onChange={(e) => updateSectionStyle({ solidColor: e.target.value })}
                  className="w-12 h-10 rounded-lg border border-slate-200"
                />
                <input
                  type="text"
                  value={currentSectionStyle.solidColor}
                  onChange={(e) => updateSectionStyle({ solidColor: e.target.value })}
                  className="px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            )}

            {currentSectionStyle.mode === 'gradient' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Kiểu Gradient</label>
                  <select
                    value={currentSectionStyle.gradientType}
                    onChange={(e) =>
                      updateSectionStyle({ gradientType: e.target.value as 'linear' | 'radial' | 'conic' })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="linear">Linear (Tuyến tính)</option>
                    <option value="radial">Radial (Tỏa tròn)</option>
                    <option value="conic">Conic (Xoay nón)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Góc xoay: {currentSectionStyle.gradientAngle}°
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={currentSectionStyle.gradientAngle}
                    onChange={(e) => updateSectionStyle({ gradientAngle: Number(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Màu bắt đầu</label>
                  <input
                    type="color"
                    value={currentSectionStyle.gradientFrom}
                    onChange={(e) => updateSectionStyle({ gradientFrom: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Màu kết thúc</label>
                  <input
                    type="color"
                    value={currentSectionStyle.gradientTo}
                    onChange={(e) => updateSectionStyle({ gradientTo: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200"
                  />
                </div>
              </div>
            )}

            {currentSectionStyle.mode === 'image' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Chọn từ Thư viện Media hoặc nhập URL ảnh nền
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={currentSectionStyle.imageUrl}
                      onChange={(e) => updateSectionStyle({ imageUrl: e.target.value })}
                      placeholder="/uploads/banner.jpg"
                      className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <select
                      value=""
                      onChange={(e) => e.target.value && updateSectionStyle({ imageUrl: e.target.value })}
                      className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="">Chọn từ Media...</option>
                      {cms.media.map((m) => (
                        <option key={m.id} value={m.url}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Kích thước</label>
                    <select
                      value={currentSectionStyle.bgSize}
                      onChange={(e) =>
                        updateSectionStyle({ bgSize: e.target.value as 'cover' | 'contain' | 'auto' })
                      }
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="cover">Cover (Phủ kín)</option>
                      <option value="contain">Contain</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Vị trí</label>
                    <select
                      value={currentSectionStyle.bgPosition}
                      onChange={(e) =>
                        updateSectionStyle({ bgPosition: e.target.value as 'center' | 'top' | 'bottom' })
                      }
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="center">Giữa (Center)</option>
                      <option value="top">Trên (Top)</option>
                      <option value="bottom">Dưới (Bottom)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Lớp phủ Overlay ({currentSectionStyle.overlayOpacity}%)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={currentSectionStyle.overlayColor}
                        onChange={(e) => updateSectionStyle({ overlayColor: e.target.value })}
                        className="w-9 h-8 rounded border border-slate-200"
                      />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={currentSectionStyle.overlayOpacity}
                        onChange={(e) => updateSectionStyle({ overlayOpacity: Number(e.target.value) })}
                        className="flex-1 accent-emerald-600"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Màu chữ riêng (tùy chọn)</label>
                <input
                  type="text"
                  value={currentSectionStyle.textColor}
                  onChange={(e) => updateSectionStyle({ textColor: e.target.value })}
                  placeholder="#0F172A"
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Màu tiêu đề riêng</label>
                <input
                  type="text"
                  value={currentSectionStyle.headingColor}
                  onChange={(e) => updateSectionStyle({ headingColor: e.target.value })}
                  placeholder="#16A34A"
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Màu nút nhấn riêng</label>
                <input
                  type="text"
                  value={currentSectionStyle.accentColor}
                  onChange={(e) => updateSectionStyle({ accentColor: e.target.value })}
                  placeholder="#16A34A"
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Phân trang & Load More */}
      {activeSubTab === 'pagination' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'formulas', label: 'Danh sách Công thức' },
                { key: 'tips', label: 'Mẹo học & Bài AI' },
                { key: 'exams', label: 'Ngân hàng Đề thi' },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedListKey(item.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  selectedListKey === item.key
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Chế độ hiển thị</label>
              <select
                value={currentListCfg.mode}
                onChange={(e) => updateListCfg({ mode: e.target.value as 'pages' | 'loadMore' | 'all' })}
                className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="pages">Phân trang số</option>
                <option value="loadMore">Tải thêm (Load More)</option>
                <option value="all">Hiện tất cả (Tắt)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Số mục mỗi lần hiển thị</label>
              <input
                type="number"
                min={1}
                max={50}
                value={currentListCfg.pageSize}
                onChange={(e) => updateListCfg({ pageSize: Number(e.target.value) || 6 })}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Mẫu dòng thống kê ({'{shown}'}, {'{total}'}, {'{page}'}, {'{totalPages}'})
              </label>
              <input
                type="text"
                value={currentListCfg.summaryTemplate}
                onChange={(e) => updateListCfg({ summaryTemplate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Nhãn nút Trang trước</label>
              <input
                type="text"
                value={currentListCfg.prevLabel}
                onChange={(e) => updateListCfg({ prevLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Nhãn nút Trang sau</label>
              <input
                type="text"
                value={currentListCfg.nextLabel}
                onChange={(e) => updateListCfg({ nextLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Nhãn nút Xem thêm ({'{remaining}'})</label>
              <input
                type="text"
                value={currentListCfg.loadMoreLabel}
                onChange={(e) => updateListCfg({ loadMoreLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-800">Bảng 5 màu nút phân trang mặc định</h4>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={currentListCfg.useCustomColors}
                  onChange={(e) => updateListCfg({ useCustomColors: e.target.checked })}
                  className="accent-emerald-600"
                />
                <span>Ghi đè màu riêng cho danh sách này</span>
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(
                [
                  { k: 'buttonBg', l: 'Nền nút' },
                  { k: 'buttonText', l: 'Chữ nút' },
                  { k: 'buttonBorder', l: 'Viền nút' },
                  { k: 'activeBg', l: 'Nền đang chọn' },
                  { k: 'activeText', l: 'Chữ đang chọn' },
                ] as const
              ).map((c) => {
                const targetPalette = currentListCfg.useCustomColors
                  ? currentListCfg.colors
                  : cms.pagination.defaultColors;
                return (
                  <div key={c.k}>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">{c.l}</label>
                    <input
                      type="color"
                      value={targetPalette[c.k]}
                      onChange={(e) => {
                        if (currentListCfg.useCustomColors) {
                          updateListCfg({ colors: { ...currentListCfg.colors, [c.k]: e.target.value } });
                        } else {
                          onChangeCms({
                            ...cms,
                            pagination: {
                              ...cms.pagination,
                              defaultColors: { ...cms.pagination.defaultColors, [c.k]: e.target.value },
                            },
                          });
                        }
                      }}
                      className="w-full h-9 rounded-lg border border-slate-200"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SEO & Bot Index */}
      {activeSubTab === 'seo' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50">
            <div>
              <div className="text-sm font-extrabold text-slate-900">
                Trạng thái Index Google & Công cụ tìm kiếm ({cms.allowSearchIndex ? 'Đã Public · Cho phép Google Index' : 'Chưa Public · Đang chặn Index'})
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Tự động đồng bộ thẻ &lt;meta name="robots"&gt;, tệp /robots.txt và HTTP header X-Robots-Tag. Riêng /admin và /api/* luôn luôn chặn noindex.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeCms({ ...cms, allowSearchIndex: !cms.allowSearchIndex })}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                cms.allowSearchIndex
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-amber-500 text-white hover:bg-amber-600'
              }`}
            >
              {cms.allowSearchIndex ? 'Đang BẬT Index (Nhấn để tắt)' : 'Đang TẮT Index (Nhấn để Public)'}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {Object.values(cms.pages).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPageKey(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  selectedPageKey === p.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Tiêu đề SEO (&lt;title&gt;)</span>
                  <span className="tabular-nums text-slate-400">{currentPageSeo.title.length} / 60 ký tự</span>
                </div>
                <input
                  type="text"
                  value={currentPageSeo.title}
                  onChange={(e) => updatePageSeo({ title: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Mô tả SEO (meta description)</span>
                  <span className="tabular-nums text-slate-400">{currentPageSeo.description.length} / 160 ký tự</span>
                </div>
                <textarea
                  rows={3}
                  value={currentPageSeo.description}
                  onChange={(e) => updatePageSeo({ description: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">OpenGraph Title</label>
                  <input
                    type="text"
                    value={currentPageSeo.ogTitle}
                    onChange={(e) => updatePageSeo({ ogTitle: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Ảnh chia sẻ (og:image URL)</label>
                  <input
                    type="text"
                    value={currentPageSeo.ogImage}
                    onChange={(e) => updatePageSeo({ ogImage: e.target.value })}
                    placeholder="/uploads/og-cover.jpg"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Google Search Preview */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="text-[11px] font-bold text-slate-400">XEM TRƯỚC KẾT QUẢ GOOGLE</div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-1">
                <div className="text-xs text-slate-500">https://hocnhanh.edu.vn/{selectedPageKey === 'home' ? '' : selectedPageKey}</div>
                <div className="text-base font-bold text-blue-700 leading-snug">{currentPageSeo.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {currentPageSeo.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Đa ngôn ngữ */}
      {activeSubTab === 'languages' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Đa ngôn ngữ động (Google Translate không cần API Key)
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Ngôn ngữ gốc cố định: <strong>Tiếng Việt (vi)</strong>. Các nút ngôn ngữ bên dưới sẽ hiển thị trên thanh Header công khai.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
              VI · Tiếng Việt (Gốc)
            </div>
            {cms.languages.enabled.map((lang) => (
              <div
                key={lang.code}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800"
              >
                <span>
                  {lang.label} · {lang.name} ({lang.code})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeCms({
                      ...cms,
                      languages: {
                        ...cms.languages,
                        enabled: cms.languages.enabled.filter((l) => l.code !== lang.code),
                      },
                    })
                  }
                  className="text-slate-400 hover:text-rose-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <div className="text-xs font-bold text-slate-700 mb-2">Thêm nhanh ngôn ngữ phổ biến:</div>
            <div className="flex flex-wrap gap-2">
              {LANG_PRESETS.filter(
                (p) => !cms.languages.enabled.some((l) => l.code === p.code),
              ).map((preset) => (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() =>
                    onChangeCms({
                      ...cms,
                      languages: {
                        ...cms.languages,
                        enabled: [...cms.languages.enabled, preset],
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700"
                >
                  + {preset.label} ({preset.name})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-100">
            <input
              type="text"
              value={customLangCode}
              onChange={(e) => setCustomLangCode(e.target.value)}
              placeholder="Mã Google (VD: es)"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={customLangLabel}
              onChange={(e) => setCustomLangLabel(e.target.value)}
              placeholder="Nhãn nút (VD: ES)"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={customLangName}
              onChange={(e) => setCustomLangName(e.target.value)}
              placeholder="Tên hiển thị (VD: Tây Ban Nha)"
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="button"
              onClick={() => {
                if (!customLangCode.trim() || !customLangLabel.trim()) return;
                onChangeCms({
                  ...cms,
                  languages: {
                    ...cms.languages,
                    enabled: [
                      ...cms.languages.enabled,
                      {
                        code: customLangCode.trim(),
                        label: customLangLabel.trim(),
                        name: customLangName.trim() || customLangLabel.trim(),
                      },
                    ],
                  },
                });
                setCustomLangCode('');
                setCustomLangLabel('');
                setCustomLangName('');
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
            >
              Thêm ngôn ngữ
            </button>
          </div>
        </div>
      )}

      {/* TAB 6: Email & SMTP (Gmail OAuth 2.0 + SMTP truyền thống) */}
      {activeSubTab === 'email' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEmailProvider('gmail_oauth')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                emailProvider === 'gmail_oauth'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              Chế độ 1: Google / Gmail OAuth 2.0 (Khuyên dùng - HTTPS 443)
            </button>
            <button
              type="button"
              onClick={() => setEmailProvider('smtp')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                emailProvider === 'smtp'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              Chế độ 2: SMTP truyền thống (Nodemailer)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Email nhận thông báo (cách nhau bằng dấu phẩy)
              </label>
              <input
                type="text"
                value={notifyEmails}
                onChange={(e) => setNotifyEmails(e.target.value)}
                placeholder="admin@hocnhanh.edu.vn, cskh@hocnhanh.edu.vn"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Tên người gửi (From Name)</label>
              <input
                type="text"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={enableNotifications}
                onChange={(e) => setEnableNotifications(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>Bật gửi email thông báo khi học sinh gửi liên hệ/tư vấn</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={autoReplyStudent}
                onChange={(e) => setAutoReplyStudent(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>Tự động gửi email xác nhận lại cho học sinh</span>
            </label>
          </div>

          {emailProvider === 'gmail_oauth' ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                <div className="text-xs font-bold text-blue-900">
                  Authorized Redirect URI (dán vào Google Cloud Console OAuth 2.0 Client):
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-white px-3 py-2 rounded-lg border border-blue-200 text-blue-950 truncate">
                    {gmailRedirectUri}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(gmailRedirectUri);
                      setCopiedUri(true);
                      setTimeout(() => setCopiedUri(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap"
                  >
                    {copiedUri ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUri ? 'Đã chép' : 'Sao chép'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Google Client ID (App Key)</label>
                  <input
                    type="text"
                    value={gmailClientId}
                    onChange={(e) => setGmailClientId(e.target.value)}
                    placeholder="xxxx.apps.googleusercontent.com"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Google Client Secret {emailConfig?.hasGmailClientSecret ? '(Đã lưu trên server)' : ''}
                  </label>
                  <input
                    type="password"
                    value={gmailClientSecret}
                    onChange={(e) => setGmailClientSecret(e.target.value)}
                    placeholder={emailConfig?.hasGmailClientSecret ? 'Để trống nếu giữ nguyên secret cũ' : 'Nhập Client Secret'}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleConnectGmail()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                >
                  Lưu & Kết nối Gmail (Xin quyền gửi mail)
                </button>
                {emailConfig?.gmailConnected && (
                  <>
                    <span className="text-xs font-bold text-emerald-700">
                      Đang kết nối: {emailConfig.gmailEmail || 'Gmail OAuth đã sẵn sàng'}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSaveEmail(true)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                    >
                      Ngắt kết nối
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSmtpHost('smtp.gmail.com');
                    setSmtpPort(465);
                    setSmtpSecure(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold"
                >
                  Mẫu Gmail SSL 465
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSmtpHost('smtp.gmail.com');
                    setSmtpPort(587);
                    setSmtpSecure(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold"
                >
                  Mẫu Gmail TLS 587
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">SMTP Host</label>
                  <input
                    type="text"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Port</label>
                  <input
                    type="number"
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={smtpSecure}
                      onChange={(e) => setSmtpSecure(e.target.checked)}
                      className="accent-emerald-600"
                    />
                    <span>Dùng SSL/TLS trực tiếp</span>
                  </label>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">SMTP Username</label>
                  <input
                    type="text"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    SMTP Password / App Password {emailConfig?.hasSmtpPassword ? '(Đã lưu bảo mật)' : ''}
                  </label>
                  <input
                    type="password"
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    placeholder={emailConfig?.hasSmtpPassword ? 'Để trống để giữ nguyên mật khẩu cũ' : 'Nhập mật khẩu ứng dụng'}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleSaveEmail(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                Lưu cấu hình SMTP
              </button>
            </div>
          )}

          {/* Test email row */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="email"
              value={testEmailTo}
              onChange={(e) => setTestEmailTo(e.target.value)}
              placeholder="Nhập email để gửi thử kiểm tra kết nối..."
              className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="button"
              onClick={() => void handleTestEmail()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi email thử</span>
            </button>
          </div>
          {emailStatusMsg && (
            <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
              {emailStatusMsg}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: Sao lưu & Khôi phục */}
      {activeSubTab === 'backup' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 space-y-3">
              <h4 className="text-sm font-extrabold text-slate-900">Xuất bản sao lưu JSON</h4>
              <p className="text-xs text-slate-600">
                Tải toàn bộ dữ liệu công thức, mẹo học, đề thi, màu sắc và SEO về máy.
              </p>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải tệp JSON</span>
              </button>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-3">
              <h4 className="text-sm font-extrabold text-slate-900">Nhập lại từ tệp JSON</h4>
              <p className="text-xs text-slate-600">
                Khôi phục nhanh cấu hình CMS từ tệp sao lưu đã xuất trước đó.
              </p>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800">
                <Upload className="w-3.5 h-3.5" />
                <span>Chọn tệp JSON</span>
                <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
              </label>
            </div>

            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-3">
              <h4 className="text-sm font-extrabold text-rose-900">Khôi phục mặc định</h4>
              <p className="text-xs text-rose-800">
                Đưa toàn bộ giao diện và nội dung CMS về trạng thái gốc ban đầu.
              </p>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục mặc định</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await onResetCms();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-bold"
                  >
                    Xác nhận xóa & khôi phục
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface InlineEditDrawerProps {
  sectionId: string;
  cms: CmsData;
  onChangeCms: (next: CmsData) => void;
  onSave: () => Promise<void>;
  onClose: () => void;
  saving: boolean;
}

export function InlineEditDrawer({
  sectionId,
  cms,
  onChangeCms,
  onSave,
  onClose,
  saving,
}: InlineEditDrawerProps) {
  const styleCfg: SectionStyleConfig = {
    ...DEFAULT_SECTION_STYLE,
    ...(cms.sectionStyles[sectionId] || {}),
  };

  const updateStyle = (patch: Partial<SectionStyleConfig>) => {
    onChangeCms({
      ...cms,
      sectionStyles: {
        ...cms.sectionStyles,
        [sectionId]: { ...styleCfg, ...patch },
      },
    });
  };

  return (
    <div className="notranslate fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
      <div className="w-full max-w-md bg-white h-[100dvh] flex flex-col shadow-2xl border-l border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-emerald-700">SỬA TRỰC TIẾP (LIVE PREVIEW)</div>
            <h3 className="text-base font-extrabold text-slate-900">Khối: {sectionId}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Content editors per section */}
          {sectionId === 'hero' && (
            <div className="space-y-3 pb-4 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900">Nội dung Hero</h4>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Tiêu đề dòng 1</label>
                <input
                  type="text"
                  value={cms.hero.headlineDark}
                  onChange={(e) =>
                    onChangeCms({ ...cms, hero: { ...cms.hero, headlineDark: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Tiêu đề nhấn màu</label>
                <input
                  type="text"
                  value={cms.hero.headlineAccent}
                  onChange={(e) =>
                    onChangeCms({ ...cms, hero: { ...cms.hero, headlineAccent: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Mô tả phụ</label>
                <textarea
                  rows={3}
                  value={cms.hero.subtitle}
                  onChange={(e) =>
                    onChangeCms({ ...cms, hero: { ...cms.hero, subtitle: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          )}

          {sectionId === 'examBanner' && (
            <div className="space-y-3 pb-4 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900">Nội dung Khối Luyện thi</h4>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Tiêu đề chính</label>
                <input
                  type="text"
                  value={cms.examBanner.title}
                  onChange={(e) =>
                    onChangeCms({ ...cms, examBanner: { ...cms.examBanner, title: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Mô tả</label>
                <textarea
                  rows={3}
                  value={cms.examBanner.description}
                  onChange={(e) =>
                    onChangeCms({
                      ...cms,
                      examBanner: { ...cms.examBanner, description: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Nhãn nút CTA</label>
                <input
                  type="text"
                  value={cms.examBanner.ctaLabel}
                  onChange={(e) =>
                    onChangeCms({
                      ...cms,
                      examBanner: { ...cms.examBanner, ctaLabel: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          )}

          {/* Style Controls */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-slate-900">Kiểu nền & Màu sắc khối</h4>
            <div className="grid grid-cols-2 gap-1.5">
              {(['default', 'solid', 'gradient', 'image'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateStyle({ mode: m })}
                  className={`py-2 rounded-lg font-bold border ${
                    styleCfg.mode === m
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {m === 'default'
                    ? 'Mặc định'
                    : m === 'solid'
                      ? 'Màu đơn sắc'
                      : m === 'gradient'
                        ? 'Gradient'
                        : 'Hình nền'}
                </button>
              ))}
            </div>

            {styleCfg.mode === 'solid' && (
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={styleCfg.solidColor}
                  onChange={(e) => updateStyle({ solidColor: e.target.value })}
                  className="w-10 h-9 rounded border border-slate-200"
                />
                <input
                  type="text"
                  value={styleCfg.solidColor}
                  onChange={(e) => updateStyle({ solidColor: e.target.value })}
                  className="flex-1 px-3 py-2 font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            )}

            {styleCfg.mode === 'gradient' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">Màu đầu</label>
                  <input
                    type="color"
                    value={styleCfg.gradientFrom}
                    onChange={(e) => updateStyle({ gradientFrom: e.target.value })}
                    className="w-full h-9 rounded border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Màu cuối</label>
                  <input
                    type="color"
                    value={styleCfg.gradientTo}
                    onChange={(e) => updateStyle({ gradientTo: e.target.value })}
                    className="w-full h-9 rounded border border-slate-200"
                  />
                </div>
              </div>
            )}

            {styleCfg.mode === 'image' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={styleCfg.imageUrl}
                  onChange={(e) => updateStyle({ imageUrl: e.target.value })}
                  placeholder="URL hình nền hoặc chọn từ Media"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
                <div>
                  <label className="font-semibold block mb-1">Độ mờ lớp phủ ({styleCfg.overlayOpacity}%)</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={styleCfg.overlayOpacity}
                    onChange={(e) => updateStyle({ overlayOpacity: Number(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold block mb-1">Màu tiêu đề</label>
                <input
                  type="text"
                  value={styleCfg.headingColor}
                  onChange={(e) => updateStyle({ headingColor: e.target.value })}
                  placeholder="#0F172A"
                  className="w-full px-3 py-2 font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Màu chữ</label>
                <input
                  type="text"
                  value={styleCfg.textColor}
                  onChange={(e) => updateStyle({ textColor: e.target.value })}
                  placeholder="#334155"
                  className="w-full px-3 py-2 font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700"
          >
            Đóng
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void onSave()}
            className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>
    </div>
  );
}
