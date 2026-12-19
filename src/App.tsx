import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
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
import { LogOut } from 'lucide-react';

function MainApp() {
  const { role, activeTab } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggedOut, setIsLoggedOut] = useState(false);

  if (isLoggedOut) {
    return <LoginPage onLoginSuccess={() => setIsLoggedOut(false)} />;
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
            SIKEP © 2026 Dewan Mahasiswa Universitas Darussalam Gontor. Prototype Sistem Informasi Terpadu.
          </p>
          <button
            onClick={() => setIsLoggedOut(true)}
            className="text-slate-600 hover:text-slate-900 font-medium flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Halaman Login Simulasi</span>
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
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
