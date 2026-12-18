import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CalendarClock,
  Eye,
  EyeOff,
  GripVertical,
  Image,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  UserCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  AdminProfile,
  AutoPublisherState,
  CmsData,
  EmailPublicConfig,
  FormulaItem,
  StudentInquiry,
} from '../types/hocnhanh.ts';
import { AdminAutoPublishTab } from './AdminAutoPublishTab.tsx';
import { AdminSettingsTabs } from './AdminSettingsTabs.tsx';
import type { SettingsSubTab } from './AdminSettingsTabs.tsx';
import { AVAILABLE_ICON_NAMES } from './IconResolver.tsx';
import { ResilientImage } from './ResilientImage.tsx';

interface AdminDashboardProps {
  cms: CmsData;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onChangeCms: (next: CmsData) => void;
  onSaveCms: (next?: CmsData) => Promise<void>;
  onResetCms: () => Promise<void>;
  onExitToSite: (enableInlineEdit?: boolean) => void;
}

type AdminMainTab = 'content' | 'auto_publish' | 'media' | 'inquiries' | 'settings' | 'profile';

async function compressImageToDataUrl(file: File, maxDim = 1400): Promise<string> {
  if (file.type === 'image/svg+xml') {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error('Không đọc được tệp SVG.'));
      r.readAsDataURL(file);
    });
  }
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Không thể xử lý ảnh.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Tệp hình ảnh bị lỗi.'));
    };
    img.src = url;
  });
}

export function AdminDashboard({
  cms,
  adminToken,
  onSetAdminToken,
  onChangeCms,
  onSaveCms,
  onResetCms,
  onExitToSite,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<{
    loaded: boolean;
    configured: boolean;
    envManaged: boolean;
    storageMode: string;
  }>({ loaded: false, configured: true, envManaged: false, storageMode: 'json' });

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [mainTab, setMainTab] = useState<AdminMainTab>('content');
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>('theme');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [inquiries, setInquiries] = useState<StudentInquiry[]>([]);
  const [emailConfig, setEmailConfig] = useState<EmailPublicConfig | null>(null);
  const [gmailRedirectUri, setGmailRedirectUri] = useState('');
  const [autoPublisher, setAutoPublisher] = useState<AutoPublisherState | null>(null);

  // Change password fields
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);

  // Content filter & drag state
  const [formulaFilter, setFormulaFilter] = useState<'all' | 'home'>('all');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [newFormulaTitle, setNewFormulaTitle] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaName, setNewMediaName] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/admin/status');
        const data = (await res.json()) as {
          configured: boolean;
          envManaged: boolean;
          storageMode: string;
        };
        setAuthStatus({
          loaded: true,
          configured: Boolean(data.configured),
          envManaged: Boolean(data.envManaged),
          storageMode: data.storageMode || 'json',
        });
      } catch {
        setAuthStatus((s) => ({ ...s, loaded: true }));
      }
    })();
  }, []);

  const loadProtectedData = async (token: string) => {
    const headers = { Authorization: `Bearer ${token}` };
    const [profRes, inqRes, emailRes, autoRes] = await Promise.all([
      fetch('/api/admin/profile', { headers }),
      fetch('/api/admin/inquiries', { headers }),
      fetch('/api/admin/email-config', { headers }),
      fetch('/api/admin/auto-publisher', { headers }),
    ]);
    if (profRes.ok) {
      const pData = (await profRes.json()) as { profile: AdminProfile };
      setProfile(pData.profile);
    }
    if (inqRes.ok) {
      const iData = (await inqRes.json()) as { inquiries: StudentInquiry[] };
      setInquiries(iData.inquiries || []);
    }
    if (emailRes.ok) {
      const eData = (await emailRes.json()) as { config: EmailPublicConfig; redirectUri: string };
      setEmailConfig(eData.config);
      setGmailRedirectUri(eData.redirectUri || '');
    }
    if (autoRes.ok) {
      const aData = (await autoRes.json()) as { state: AutoPublisherState };
      setAutoPublisher(aData.state);
    }
  };

  useEffect(() => {
    if (adminToken) {
      void loadProtectedData(adminToken);
    }
  }, [adminToken]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 8) {
      setAuthError('Mật khẩu quản trị phải có tối thiểu 8 ký tự.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Không thể thiết lập mật khẩu.');
        return;
      }
      setAuthStatus((s) => ({ ...s, configured: true }));
      onSetAdminToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Mật khẩu không chính xác.');
        return;
      }
      onSetAdminToken(data.token);
      setPasscode('');
    } finally {
      setAuthLoading(false);
    }
  };

  // Fullscreen Login / First-Run Setup Gate when unauthenticated
  if (!adminToken) {
    return (
      <div className="notranslate min-h-[100dvh] bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-emerald-700 font-extrabold text-sm">
              <Lock className="w-4 h-4" />
              <span>QUẢN TRỊ CMS HOCNHANH</span>
            </div>
            <button
              type="button"
              onClick={() => onExitToSite(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Về trang chủ</span>
            </button>
          </div>

          {!authStatus.loaded ? (
            <p className="text-xs text-slate-500">Đang kiểm tra trạng thái bảo mật...</p>
          ) : !authStatus.configured ? (
            <form onSubmit={handleBootstrap} className="space-y-4">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">Thiết lập mật khẩu quản trị lần đầu</h1>
                <p className="text-xs text-slate-600 mt-1">
                  Hệ thống chưa có mật khẩu quản trị. Hãy tạo mật khẩu mạnh (tối thiểu 8 ký tự) — mật khẩu sẽ được băm bảo mật scrypt trên máy chủ.
                </p>
              </div>
              <input
                type="password"
                required
                minLength={8}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Nhập mật khẩu quản trị mới (≥ 8 ký tự)"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="password"
                required
                minLength={8}
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder="Nhập lại mật khẩu để xác nhận"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              {authError && <p className="text-xs font-semibold text-rose-600">{authError}</p>}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-60"
              >
                {authLoading ? 'Đang khởi tạo...' : 'Xác nhận & Đăng nhập CMS'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">Đăng nhập quản trị viên</h1>
                <p className="text-xs text-slate-600 mt-1">
                  Phiên đăng nhập sử dụng token bảo mật lưu trong bộ nhớ tạm (không lưu localStorage).
                </p>
              </div>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Nhập mật khẩu quản trị..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
              {authError && <p className="text-xs font-semibold text-rose-600">{authError}</p>}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-60"
              >
                {authLoading ? 'Đang xác thực...' : 'Đăng nhập Quản trị'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const handleSaveAll = async () => {
    setSaving(true);
    setSaveNotice(null);
    try {
      await onSaveCms(cms);
      setSaveNotice('Đã lưu toàn bộ thay đổi CMS thành công!');
      setTimeout(() => setSaveNotice(null), 2600);
    } finally {
      setSaving(false);
    }
  };

  const moveSectionOrder = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= cms.sectionOrder.length) return;
    const next = [...cms.sectionOrder];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    onChangeCms({ ...cms, sectionOrder: next });
  };

  const reorderFormulas = (fromIdx: number, toIdx: number) => {
    const sorted = [...cms.formulas].sort((a, b) => a.order - b.order);
    if (toIdx < 0 || toIdx >= sorted.length) return;
    const [moved] = sorted.splice(fromIdx, 1);
    sorted.splice(toIdx, 0, moved);
    const reindexed = sorted.map((item, i) => ({ ...item, order: i + 1 }));
    onChangeCms({ ...cms, formulas: reindexed });
  };

  const handleUploadMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ name: file.name, dataUrl: compressed }),
      });
      const data = (await res.json()) as { cms?: CmsData };
      if (res.ok && data.cms) {
        onChangeCms(data.cms);
        setSaveNotice('Đã nén và tải ảnh lên Thư viện Media.');
      }
    } catch {
      // handled silently
    }
    e.target.value = '';
  };

  const findMediaUsage = (url: string): string[] => {
    const uses: string[] = [];
    if (cms.brand.logoImageUrl === url) uses.push('Logo thương hiệu');
    Object.entries(cms.sectionStyles).forEach(([secId, st]) => {
      if (st.imageUrl === url) uses.push(`Nền khối ${secId}`);
    });
    cms.quickAccess.forEach((qa) => {
      if (qa.iconImageUrl === url) uses.push(`Icon Truy cập nhanh: ${qa.title}`);
    });
    Object.values(cms.pages).forEach((p) => {
      if (p.ogImage === url) uses.push(`SEO OG Image: ${p.label}`);
    });
    return uses;
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const res = await fetch('/api/admin/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ profile }),
    });
    if (res.ok) {
      setSaveNotice('Đã cập nhật Hồ sơ Quản trị viên.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ currentPassword: currentPwd, newPassword: newPwd }),
    });
    const data = (await res.json()) as { token?: string; message?: string; error?: string };
    if (!res.ok) {
      setPwdMsg(data.error || 'Đổi mật khẩu thất bại.');
      return;
    }
    if (data.token) onSetAdminToken(data.token);
    setCurrentPwd('');
    setNewPwd('');
    setPwdMsg(data.message || 'Đổi mật khẩu thành công!');
  };

  const sortedFormulas = [...cms.formulas]
    .sort((a, b) => a.order - b.order)
    .filter((f) => (formulaFilter === 'home' ? f.showOnHome : true));

  return (
    <div className="notranslate min-h-[100dvh] bg-[#F8FAFC] flex flex-col">
      {/* Admin Top Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900">HocNhanh CMS Quản trị</div>
              <div className="text-[11px] text-slate-500">
                Chế độ lưu trữ: {authStatus.storageMode === 'mysql' ? 'MySQL / MariaDB' : 'JSON cục bộ (.data/hocnhanh-db.json)'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onExitToSite(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200 whitespace-nowrap"
            >
              Mở chế độ Sửa trực tiếp trên Web
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveAll()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Đang lưu...' : 'Lưu tất cả'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSetAdminToken(null);
                onExitToSite(false);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {saveNotice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
            {saveNotice}
          </div>
        )}

        {/* Primary Admin Nav Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'content', label: 'Nội dung & Sắp xếp', icon: LayoutDashboard },
              {
                id: 'auto_publish',
                label: (() => {
                  const pending = autoPublisher?.drafts.filter((d) => d.status === 'pending_review').length || 0;
                  return pending > 0 ? `Tự động tạo & Đăng bài (${pending} chờ duyệt)` : 'Tự động tạo & Đăng bài';
                })(),
                icon: CalendarClock,
              },
              { id: 'media', label: `Thư viện Media (${cms.media.length})`, icon: Image },
              { id: 'inquiries', label: `Liên hệ học sinh (${inquiries.length})`, icon: Inbox },
              { id: 'settings', label: 'Cài đặt (7 Tab)', icon: Settings },
              { id: 'profile', label: 'Hồ sơ & Đổi mật khẩu', icon: UserCircle },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMainTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                  mainTab === tab.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* MAIN TAB 1B: Tự động tạo & Đăng bài theo lịch */}
        {mainTab === 'auto_publish' && autoPublisher && (
          <AdminAutoPublishTab
            adminToken={adminToken}
            state={autoPublisher}
            emailConfig={emailConfig}
            onStateChange={setAutoPublisher}
            onCmsUpdated={onChangeCms}
            onOpenEmailSettings={() => {
              setMainTab('settings');
              setSettingsSubTab('email');
            }}
          />
        )}

        {/* MAIN TAB 1: Nội dung, Section Order, Quick Access Icons & Drag-and-Drop Formulas */}
        {mainTab === 'content' && (
          <div className="space-y-6">
            {/* Section Visibility & Ordering */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Bật/Tắt & Sắp xếp thứ tự các khối Trang chủ
              </h2>
              <div className="space-y-2">
                {cms.sectionOrder.map((secId, idx) => {
                  const visible = cms.sectionVisibility[secId] !== false;
                  return (
                    <div
                      key={secId}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 border border-slate-200"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-slate-400">0{idx + 1}</span>
                        <span className="text-sm font-bold text-slate-900">{secId}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onChangeCms({
                              ...cms,
                              sectionVisibility: { ...cms.sectionVisibility, [secId]: !visible },
                            })
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                            visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          <span>{visible ? 'Đang hiện' : 'Đang ẩn'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, -1)}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, 1)}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Quick Access Icon Picker Editor */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Tùy biến khối Truy cập nhanh (Chọn Icon Lucide hoặc Ảnh Icon riêng)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cms.quickAccess.map((qa, idx) => (
                  <div key={qa.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={qa.title}
                        onChange={(e) => {
                          const next = [...cms.quickAccess];
                          next[idx] = { ...qa, title: e.target.value };
                          onChangeCms({ ...cms, quickAccess: next });
                        }}
                        className="font-bold text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg flex-1"
                      />
                      <label className="inline-flex items-center gap-1 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={qa.visible}
                          onChange={(e) => {
                            const next = [...cms.quickAccess];
                            next[idx] = { ...qa, visible: e.target.checked };
                            onChangeCms({ ...cms, quickAccess: next });
                          }}
                          className="accent-emerald-600"
                        />
                        <span>Hiện</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={qa.iconName}
                        onChange={(e) => {
                          const next = [...cms.quickAccess];
                          next[idx] = { ...qa, iconName: e.target.value };
                          onChangeCms({ ...cms, quickAccess: next });
                        }}
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      >
                        {AVAILABLE_ICON_NAMES.map((ic) => (
                          <option key={ic} value={ic}>
                            Icon: {ic}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={qa.iconImageUrl || ''}
                        onChange={(e) => {
                          const next = [...cms.quickAccess];
                          next[idx] = { ...qa, iconImageUrl: e.target.value };
                          onChangeCms({ ...cms, quickAccess: next });
                        }}
                        placeholder="Hoặc URL ảnh icon..."
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Drag-and-Drop Reorderable Formulas List */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Quản lý Công thức (Kéo-thả sắp xếp thứ tự & Chọn Hiện ở trang chủ)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kéo biểu tượng tay cầm hoặc dùng nút mũi tên để đồng bộ thứ tự hiển thị ngoài website.
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setFormulaFilter('all')}
                    className={`px-3 py-1 rounded-lg ${formulaFilter === 'all' ? 'bg-white text-slate-900' : 'text-slate-600'}`}
                  >
                    Tất cả ({cms.formulas.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormulaFilter('home')}
                    className={`px-3 py-1 rounded-lg ${formulaFilter === 'home' ? 'bg-white text-slate-900' : 'text-slate-600'}`}
                  >
                    Trang chủ ({cms.formulas.filter((f) => f.showOnHome).length})
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newFormulaTitle}
                  onChange={(e) => setNewFormulaTitle(e.target.value)}
                  placeholder="Thêm nhanh bộ công thức mới (VD: Công thức Số phức Toán 12)..."
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newFormulaTitle.trim()) return;
                    const created: FormulaItem = {
                      id: `f-${Date.now()}`,
                      title: newFormulaTitle.trim(),
                      subject: 'Toán học',
                      grade: 'Lớp 12',
                      summary: 'Tổng hợp công thức trọng tâm dễ nhớ cho kỳ thi THPTQG.',
                      entries: [{ label: 'Công thức chuẩn', expression: 'y = ax + b', note: 'Cập nhật chi tiết trong CMS' }],
                      quickTip: 'Ghi nhớ và luyện tập ngay cùng AI Gia Sư.',
                      showOnHome: true,
                      order: cms.formulas.length + 1,
                    };
                    onChangeCms({ ...cms, formulas: [...cms.formulas, created] });
                    setNewFormulaTitle('');
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm công thức</span>
                </button>
              </div>

              <div className="space-y-2">
                {sortedFormulas.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable={formulaFilter === 'all'}
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null && dragIndex !== idx) {
                        reorderFormulas(dragIndex, idx);
                      }
                      setDragIndex(null);
                    }}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <GripVertical className="w-4 h-4 text-slate-400 shrink-0 cursor-grab" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{item.title}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.subject} · {item.grade} · Thứ tự #{item.order}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={item.showOnHome}
                          onChange={(e) =>
                            onChangeCms({
                              ...cms,
                              formulas: cms.formulas.map((f) =>
                                f.id === item.id ? { ...f, showOnHome: e.target.checked } : f,
                              ),
                            })
                          }
                          className="accent-emerald-600"
                        />
                        <span>Hiện ở trang chủ</span>
                      </label>
                      {formulaFilter === 'all' && (
                        <>
                          <button
                            type="button"
                            onClick={() => reorderFormulas(idx, idx - 1)}
                            className="p-1.5 rounded-lg bg-white border border-slate-200"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => reorderFormulas(idx, idx + 1)}
                            className="p-1.5 rounded-lg bg-white border border-slate-200"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onChangeCms({
                            ...cms,
                            formulas: cms.formulas.filter((f) => f.id !== item.id),
                          })
                        }
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* MAIN TAB 2: Thư viện Media */}
        {mainTab === 'media' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Thư viện Media cục bộ</h2>
                <p className="text-xs text-slate-500">
                  Ảnh tải lên được tự nén tối ưu và lưu trong /public/uploads/, hỗ trợ kiểm tra vị trí đang dùng trước khi xóa.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
                <Upload className="w-4 h-4" />
                <span>Tải ảnh từ máy tính</span>
                <input type="file" accept="image/*" onChange={handleUploadMedia} className="hidden" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newMediaName}
                onChange={(e) => setNewMediaName(e.target.value)}
                placeholder="Tên gợi nhớ hình ảnh..."
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                placeholder="Hoặc dán URL hình ảnh (/assets/... hoặc https://...)"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newMediaUrl.trim()) return;
                  onChangeCms({
                    ...cms,
                    media: [
                      {
                        id: `media-${Date.now()}`,
                        name: newMediaName.trim() || 'Ảnh Media',
                        url: newMediaUrl.trim(),
                        createdAt: new Date().toISOString().slice(0, 10),
                      },
                      ...cms.media,
                    ],
                  });
                  setNewMediaName('');
                  setNewMediaUrl('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Thêm từ URL
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cms.media.map((m) => {
                const usages = findMediaUsage(m.url);
                return (
                  <div key={m.id} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                    <div className="h-36 bg-white flex items-center justify-center overflow-hidden">
                      <ResilientImage src={m.url} alt={m.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <div className="text-xs font-bold text-slate-900 truncate">{m.name}</div>
                      <div className="text-[11px] font-mono text-slate-500 truncate">{m.url}</div>
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        {usages.length > 0 ? `Đang dùng tại: ${usages.join(', ')}` : 'Chưa gắn vào khối nào'}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeCms({
                            ...cms,
                            media: cms.media.filter((item) => item.id !== m.id),
                          })
                        }
                        className="text-xs font-bold text-rose-600 hover:underline pt-1"
                      >
                        Xóa khỏi thư viện
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MAIN TAB 3: Liên hệ học sinh + Thanh thông báo Email nhanh */}
        {mainTab === 'inquiries' && (
          <div className="space-y-4">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-emerald-900">
                  Email nhận thông báo tự động: {emailConfig?.notifyEmails || 'Chưa thiết lập'}
                </div>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  Trạng thái gửi thông báo: {emailConfig?.enableNotifications ? 'Đang BẬT' : 'Đang TẮT'} · Phản hồi tự động cho học sinh:{' '}
                  {emailConfig?.autoReplyStudent ? 'BẬT' : 'TẮT'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMainTab('settings');
                  setSettingsSubTab('email');
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 whitespace-nowrap"
              >
                Cấu hình Gmail OAuth / SMTP →
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-base font-extrabold text-slate-900 mb-4">
                Danh sách yêu cầu tư vấn lộ trình từ học sinh ({inquiries.length})
              </h2>
              {inquiries.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">Chưa có yêu cầu tư vấn nào được gửi.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="py-4 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-900">
                          {inq.studentName} ({inq.grade}) · <span className="text-emerald-700">{inq.email}</span>
                        </div>
                        <div className="text-sm font-extrabold text-slate-800">{inq.topic}</div>
                        <p className="text-xs text-slate-600 whitespace-pre-wrap">{inq.message}</p>
                        <div className="text-[11px] text-slate-400 tabular-nums">{inq.createdAt}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/inquiries/${inq.id}`, {
                            method: 'DELETE',
                            headers: { Authorization: `Bearer ${adminToken}` },
                          });
                          setInquiries((prev) => prev.filter((i) => i.id !== inq.id));
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* MAIN TAB 4: 7-Tab Settings */}
        {mainTab === 'settings' && (
          <AdminSettingsTabs
            cms={cms}
            onChangeCms={onChangeCms}
            onSaveCms={onSaveCms}
            onResetCms={onResetCms}
            adminToken={adminToken}
            activeSubTab={settingsSubTab}
            onChangeSubTab={setSettingsSubTab}
            emailConfig={emailConfig}
            gmailRedirectUri={gmailRedirectUri}
            onReloadEmailConfig={() => loadProtectedData(adminToken)}
          />
        )}

        {/* MAIN TAB 5: Hồ sơ Admin & Đổi mật khẩu */}
        {mainTab === 'profile' && profile && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-base font-extrabold text-slate-900">Hồ sơ Quản trị viên</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Họ và tên</label>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Chức danh</label>
                  <input
                    type="text"
                    value={profile.title}
                    onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Số điện thoại</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Ảnh đại diện (URL hoặc chọn từ Media)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={profile.avatarUrl}
                    onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                    className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <select
                    value=""
                    onChange={(e) => e.target.value && setProfile({ ...profile, avatarUrl: e.target.value })}
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="">Chọn Media...</option>
                    {cms.media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Giới thiệu ngắn</label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                Lưu Hồ sơ Admin
              </button>
            </form>

            <form
              onSubmit={handleChangePassword}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 h-fit"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-600" />
                <h2 className="text-base font-extrabold text-slate-900">Đổi mật khẩu quản trị</h2>
              </div>
              <p className="text-xs text-slate-500">
                Xác thực mật khẩu hiện tại trên server, lưu hash scrypt mới và tự động cấp lại phiên đăng nhập.
              </p>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  required
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Mật khẩu mới (tối thiểu 8 ký tự)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              {pwdMsg && (
                <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                  {pwdMsg}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
              >
                Cập nhật mật khẩu
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
