import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ScenarioRunnerBanner } from './components/ScenarioRunnerBanner';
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
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { LogOut, Loader2 } from 'lucide-react';

type RoutePath = '/login' | '/register' | '/dashboard';

function normalizePath(pathname: string): RoutePath {
  if (pathname.startsWith('/register')) return '/register';
  if (pathname.startsWith('/login')) return '/login';
  return '/dashboard';
}

function MainApp() {
  const { role, setRole, setCurrentStudent, activeTab } = useApp();
  const {
    profile,
    loading,
    isSupabaseConfigured,
    isAuthenticated,
    isDemoMode,
    signOut,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [route, setRoute] = useState<RoutePath>(() => normalizePath(window.location.pathname));
  const lastSyncedProfileKey = useRef<string | null>(null);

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
    if (!isAuthenticated || !profile) {
      lastSyncedProfileKey.current = null;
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
  }, [isAuthenticated, profile, setRole, setCurrentStudent]);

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
    await signOut();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-7 h-7 animate-spin text-[#142B4A]" />
        <p className="text-xs font-medium">Memuat sesi SIKEP DEMA UNIDA...</p>
      </div>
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
          return <ProfilSayaView />;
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
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Navigation */}
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-5 sm:p-7 lg:p-8 min-w-0">
          <ScenarioRunnerBanner />
          {renderContent()}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            SIKEP © 2026 Dewan Mahasiswa Universitas Darussalam Gontor.{' '}
            {isAuthenticated ? 'Terhubung ke Supabase.' : 'Mode Simulasi Terpadu.'}
          </p>
          <button
            onClick={handleLogout}
            className="text-slate-600 hover:text-slate-900 font-medium flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isAuthenticated ? 'Keluar' : 'Halaman Login / Daftar'}</span>
          </button>
        </div>
      </footer>

      <BuktiAkpamModal />
      <DetailPengajuanModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <MainApp />
      </AppProvider>
    </AuthProvider>
  );
}
