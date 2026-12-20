import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  MailQuestion,
  FileCheck,
  Trophy,
  User,
  CheckSquare,
  Users,
  BarChart3,
  Archive,
  Inbox,
  Settings,
  GraduationCap,
  Clock,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { role, activeTab, setActiveTab, pengajuanList } = useApp();

  const pendingPengajuanCount = pengajuanList.filter((p) => p.status === 'menunggu_verifikasi').length;
  const pendingSuratCount = pengajuanList.filter(
    (p) => p.suratIzin && (p.suratIzin.status === 'menunggu_diproses' || p.suratIzin.status === 'sedang_diproses')
  ).length;
  const pendingLaporanCount = pengajuanList.filter(
    (p) => p.laporan && p.laporan.status === 'menunggu_verifikasi'
  ).length;
  const belumLaporCount = pengajuanList.filter(
    (p) => p.status === 'disetujui' && (!p.laporan || p.laporan.status === 'belum_melapor')
  ).length;

  const getMenuItems = () => {
    switch (role) {
      case 'mahasiswa':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'ajukan', label: 'Ajukan Kegiatan', icon: PlusCircle },
          { id: 'riwayat', label: 'Riwayat Pengajuan', icon: FileText },
          { id: 'pengajuan_surat', label: 'Pengajuan Surat Izin', icon: MailQuestion },
          { id: 'pelaporan', label: 'Pelaporan Kegiatan', icon: FileCheck },
          { id: 'prestasi', label: 'Riwayat Prestasi', icon: Trophy },
          { id: 'profil', label: 'Profil Saya', icon: User },
        ];
      case 'admin_eksternal':
        return [
          { id: 'dashboard', label: 'Dashboard & Statistik', icon: BarChart3 },
          { id: 'verifikasi_pengajuan', label: 'Verifikasi Pengajuan', icon: CheckSquare, badge: pendingPengajuanCount },
          { id: 'verifikasi_laporan', label: 'Verifikasi Laporan', icon: FileCheck, badge: pendingLaporanCount },
          { id: 'belum_lapor', label: 'Belum Melapor', icon: Clock, badge: belumLaporCount },
          { id: 'monitoring', label: 'Monitoring Mahasiswi', icon: Users },
          { id: 'arsip_prestasi', label: 'Arsip Prestasi & OSOC', icon: Archive },
        ];
      case 'sekretaris':
        return [
          { id: 'dashboard', label: 'Dashboard Sekretaris', icon: LayoutDashboard },
          { id: 'daftar_surat', label: 'Permintaan Surat Izin', icon: Inbox, badge: pendingSuratCount },
          { id: 'arsip_surat', label: 'Pengambilan & Arsip', icon: Archive },
        ];
      case 'super_admin':
        return [
          { id: 'dashboard', label: 'Ringkasan Sistem', icon: LayoutDashboard },
          { id: 'manajemen_user', label: 'Kelola Pengguna & Role', icon: Users },
          { id: 'master_data', label: 'Prodi & Data Mahasiswi', icon: GraduationCap },
          { id: 'konfigurasi', label: 'Konfigurasi Sistem', icon: Settings },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-2xs"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 lg:top-16 bottom-0 lg:bottom-auto left-0 z-40 w-64 lg:h-[calc(100vh-4rem)] lg:self-start shrink-0 bg-white/85 backdrop-blur-xl border-r border-[#DDE9EE] flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 pt-6 pb-3">
          <p className="text-[11px] font-medium text-slate-400 tracking-wide">
            Menu Navigasi
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-[#0E5A7F] text-white shadow-[0_8px_18px_-8px_rgba(14, 90, 127,0.45)]'
                    : 'text-slate-600 hover:text-[#0E5A7F] hover:bg-[#EBF7F9]/80'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#7CE0E8]' : 'text-slate-400 group-hover:text-[#16A3B2]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold tabular-nums shrink-0 ml-2 ${
                      isActive
                        ? 'bg-[#7CE0E8] text-[#0E5A7F]'
                        : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#DDE9EE] text-[11px] text-slate-500">
          <p className="font-semibold text-[#0E5A7F]">Kantor DEMA UNIDA</p>
          <p className="mt-0.5 leading-relaxed">
            Pengambilan surat fisik pukul 13.00–17.00 WIB di Gedung Uzbekistan Lama Lt. 2.
          </p>
        </div>
      </aside>
    </>
  );
};
