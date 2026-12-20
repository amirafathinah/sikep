import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MahasiswaDashboard } from './components/mahasiswa/MahasiswaDashboard';
import { FormPengajuanKegiatan } from './components/mahasiswa/FormPengajuanKegiatan';
import { RiwayatPengajuanView } from './components/mahasiswa/RiwayatPengajuanView';
import { FormPengajuanSurat } from './components/mahasiswa/FormPengajuanSurat';
import { FormPelaporanKegiatan } from './components/mahasiswa/FormPelaporanKegiatan';
import { RiwayatPrestasiView } from './components/mahasiswa/RiwayatPrestasiView';
import { ProfilSayaView } from './components/mahasiswa/ProfilSayaView';
import { AdminEksternalDashboard } from './components/admin/AdminEksternalDashboard';
import { SekretarisDashboard } from './components/sekretaris/SekretarisDashboard';
import { SuperAdminDashboard } from './components/superadmin/SuperAdminDashboard';
import { BuktiAkpamModal } from './components/common/BuktiAkpamModal';
import { DetailPengajuanModal } from './components/common/DetailPengajuanModal';
import { LogoutConfirmModal } from './components/common/LogoutConfirmModal';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { NotFoundPage } from './components/errors/NotFoundPage';
import { ErrorBoundary } from './components/errors/ErrorBoundary';
import { usePageMetadata, type PageMetadata } from './lib/seo';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';

type RoutePath = '/login' | '/register' | '/dashboard' | '/404';

function normalizePath(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/dashboard' || clean.startsWith('/dashboard/')) return '/dashboard';
  if (clean === '/register') return '/register';
  if (clean === '/login') return '/login';
  return '/404';
}

const ROUTE_METADATA: Record<RoutePath, PageMetadata> = {
  '/dashboard': {
    title: 'Dashboard – SIKEP DEMA UNIDA Gontor',
    description:
      'Kelola pengajuan kegiatan eksternal, surat izin, pelaporan LPJ, dan bukti AKPAM mahasiswi UNIDA Gontor.',
    robots: 'noindex, nofollow',
    canonicalPath: '/dashboard',
  },
  '/login': {
    title: 'Masuk – SIKEP DEMA UNIDA Gontor',
    description:
      'Masuk ke portal SIKEP DEMA UNIDA Gontor untuk mengajukan perizinan kegiatan eksternal dan memantau status AKPAM.',
    robots: 'index, follow',
    canonicalPath: '/login',
  },
  '/register': {
    title: 'Daftar Akun – SIKEP DEMA UNIDA Gontor',
    description:
      'Daftarkan akun mahasiswi baru di SIKEP DEMA UNIDA Gontor untuk akses digital administrasi kegiatan eksternal.',
    robots: 'index, follow',
    canonicalPath: '/register',
  },
  '/404': {
    title: '404 Halaman Tidak Ditemukan – SIKEP UNIDA',
    description:
      'Halaman yang Anda cari tidak tersedia di SIKEP DEMA UNIDA Gontor. Silakan kembali ke dashboard atau halaman login.',
    robots: 'noindex, nofollow',
  },
};

function MainApp() {
  const { role, setRole, setCurrentStudent, activeTab, syncError, refreshSyncData } = useApp();
  const {
    user,
    profile,
    profileError,
    refreshProfile,
    loading,
    isSupabaseConfigured,
    isAuthenticated,
    isDemoMode,
    signOut,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [route, setRoute] = useState<RoutePath>(() => normalizePath(window.location.pathname));
  const lastSyncedProfileKey = useRef<string | null>(null);

  usePageMetadata(ROUTE_METADATA[route]);

  const navigate = useCallback((nextPath: RoutePath, replace = false) => {
    setRoute(nextPath);
    if (window.location.pathname !== nextPath) {
      if (replace) {
        window.history.replaceState({}, '', nextPath);
      } else {
        window.history.pushState({}, '', nextPath);
      }
    }
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync authenticated Supabase profile into AppContext only when profile changes
  useEffect(() => {
    if (!isAuthenticated || !user) {
      lastSyncedProfileKey.current = null;
      return;
    }

    if (!profile) {
      const metaName =
        (user.user_metadata?.nama as string | undefined) ||
        (user.user_metadata?.full_name as string | undefined) ||
        user.email?.split('@')[0] ||
        'Pengguna SIKEP';
      const fallbackKey = `fallback:${user.id}:${user.email || ''}:${metaName}`;
      if (lastSyncedProfileKey.current === fallbackKey) return;
      lastSyncedProfileKey.current = fallbackKey;

      setCurrentStudent({
        id: user.id,
        nim: (user.user_metadata?.nim as string | undefined) || '-',
        nama: metaName,
        prodi: (user.user_metadata?.prodi as string | undefined) || 'Belum dimuat',
        semester: Number(user.user_metadata?.semester) || 1,
        kategori: 'CR',
        kamar: '-',
        dosenPembimbing: '-',
        telegramId: '-',
        email: user.email || '-',
      });
      return;
    }

    const syncKey = JSON.stringify([
      profile.id,
      profile.role,
      profile.nama,
      profile.nim,
      profile.prodi,
      profile.semester,
      profile.kategori,
      profile.kamar,
      profile.dosen_pembimbing,
      profile.telegram_id,
      profile.email,
      profile.avatar_url,
    ]);

    if (lastSyncedProfileKey.current === syncKey) return;
    lastSyncedProfileKey.current = syncKey;

    setRole(profile.role);
    setCurrentStudent({
      id: profile.id,
      nim: profile.nim || '-',
      nama: profile.nama,
      prodi: profile.prodi || 'Belum diisi',
      semester: profile.semester || 1,
      kategori: profile.kategori || 'CR',
      kamar: profile.kamar || '-',
      dosenPembimbing: profile.dosen_pembimbing || '-',
      telegramId: profile.telegram_id || '-',
      email: profile.email,
      avatar: profile.avatar_url || undefined,
    });
  }, [isAuthenticated, user, profile, setRole, setCurrentStudent]);

  // Client-side route guard for /dashboard when Supabase is configured
  useEffect(() => {
    if (loading) return;

    if (isSupabaseConfigured && !isAuthenticated && !isDemoMode && route === '/dashboard') {
      navigate('/login', true);
    }

    if (isAuthenticated && (route === '/login' || route === '/register')) {
      navigate('/dashboard', true);
    }
  }, [loading, isSupabaseConfigured, isAuthenticated, isDemoMode, route, navigate]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      setShowLogoutModal(false);
      navigate('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-7 h-7 animate-spin text-[#0E5A7F]" />
        <p className="text-xs font-medium">Memuat sesi SIKEP DEMA UNIDA...</p>
      </div>
    );
  }

  if (route === '/404') {
    return (
      <NotFoundPage
        onNavigateDashboard={() => navigate('/dashboard', true)}
        onNavigateLogin={() => navigate('/login')}
      />
    );
  }

  if (route === '/register') {
    return (
      <RegisterPage
        onRegisterSuccess={() => navigate('/dashboard', true)}
        onNavigateLogin={() => navigate('/login')}
      />
    );
  }

  if (route === '/login') {
    return (
      <LoginPage
        onLoginSuccess={() => navigate('/dashboard', true)}
        onNavigateRegister={() => navigate('/register')}
      />
    );
  }

  const renderContent = () => {
    if (isAuthenticated && !profile && profileError) {
      return (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            Role akun belum dapat dimuat
          </p>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Silakan tekan <strong>Muat Ulang</strong> pada pemberitahuan di atas, atau keluar lalu masuk kembali.
          </p>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold transition-colors"
          >
            Kembali ke Halaman Login
          </button>
        </div>
      );
    }

    if (role === 'mahasiswa') {
      switch (activeTab) {
        case 'ajukan':
          return <FormPengajuanKegiatan />;
        case 'riwayat':
          return <RiwayatPengajuanView />;
        case 'pengajuan_surat':
          return <FormPengajuanSurat />;
        case 'pelaporan':
          return <FormPelaporanKegiatan />;
        case 'prestasi':
          return <RiwayatPrestasiView />;
        case 'profil':
          return <ProfilSayaView onRequestLogout={() => setShowLogoutModal(true)} />;
        case 'dashboard':
        default:
          return <MahasiswaDashboard />;
      }
    }

    if (role === 'admin_eksternal') {
      return <AdminEksternalDashboard />;
    }

    if (role === 'sekretaris') {
      return <SekretarisDashboard />;
    }

    if (role === 'super_admin') {
      return <SuperAdminDashboard />;
    }

    return <MahasiswaDashboard />;
  };

  return (
    <div className="min-h-screen bg-[#F4F8FA] flex flex-col font-sans text-[#1E2F3D]">
      {/* Top Navigation */}
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onRequestLogout={() => setShowLogoutModal(true)}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {role !== 'sekretaris' && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        <main className="flex-1 p-5 sm:p-7 lg:p-8 min-w-0 space-y-5">
          {isAuthenticated && profileError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-rose-900">
                    Profil & role akun ({user?.email}) gagal dimuat
                  </p>
                  <p className="mt-0.5 leading-relaxed">{profileError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => refreshProfile()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-100 text-rose-800 font-semibold shrink-0 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Muat Ulang</span>
              </button>
            </div>
          )}
          {isAuthenticated && syncError && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-950">Sinkronisasi data belum aktif</p>
                  <p className="mt-0.5 leading-relaxed">{syncError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void refreshSyncData()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-200 hover:bg-amber-100 text-amber-900 font-semibold shrink-0 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}
          {renderContent()}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#DDE9EE] bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 text-xs text-slate-500 flex items-center justify-center sm:justify-between">
          <p>
            SIKEP © 2026 Dewan Mahasiswa Universitas Darussalam Gontor.
          </p>
        </div>
      </footer>

      <BuktiAkpamModal />
      <DetailPengajuanModal />
      <LogoutConfirmModal
        isOpen={showLogoutModal}
        isLoading={isLoggingOut}
        userLabel={profile?.nama}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppProvider>
          <MainApp />
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
