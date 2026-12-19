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
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 pt-6 pb-3">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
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
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors group ${
                  isActive
                    ? 'bg-[#142B4A] text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#E7B64B]' : 'text-slate-400 group-hover:text-slate-700'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold tabular-nums shrink-0 ml-2 ${
                      isActive
                        ? 'bg-[#E7B64B] text-[#142B4A]'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 text-[11px] text-slate-500">
          <p className="font-semibold text-slate-700">Kantor DEMA UNIDA</p>
          <p className="mt-0.5 leading-relaxed">
            Pengambilan surat fisik pukul 13.00–17.00 WIB di Gedung Utama Lt. 2.
          </p>
        </div>
      </aside>
    </>
  );
};
