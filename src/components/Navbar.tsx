import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import {
  Bell,
  Shield,
  CheckCircle2,
  AlertCircle,
  Info,
  ChevronDown,
  Menu,
  X,
  PlayCircle,
  RotateCcw,
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const {
    role,
    setRole,
    currentStudent,
    notifications,
    markNotificationAsRead,
    runScenario,
    resetAllData,
    scenarioBanner,
  } = useApp();
  const { isAuthenticated, isDemoMode, profile } = useAuth();
  const canSwitchRole = !isAuthenticated || isDemoMode || profile?.role === 'super_admin';

  const [openMenu, setOpenMenu] = useState<'none' | 'demo' | 'role' | 'notif'>('none');
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const relevantNotifs = notifications.filter(
    (n) =>
      n.targetRole === 'all' ||
      n.targetRole === role ||
      (role === 'mahasiswa' && n.targetNim === currentStudent.nim)
  );

  const unreadCount = relevantNotifs.filter((n) => !n.read).length;

  const roleLabels: Record<UserRole, { label: string; desc: string }> = {
    mahasiswa: {
      label: 'Mahasiswi',
      desc: currentStudent.nama,
    },
    admin_eksternal: {
      label: 'Admin Eksternal',
      desc: 'Biro Hubungan Eksternal DEMA',
    },
    sekretaris: {
      label: 'Sekretaris DEMA',
      desc: 'Pengelolaan & Cetak Surat Izin',
    },
    super_admin: {
      label: 'Super Admin',
      desc: 'Master Data & Konfigurasi',
    },
  };

  const scenarios = [
    { num: 1, title: '1. Pengajuan Kegiatan Kelompok', roleLabel: 'Mahasiswi' },
    { num: 2, title: '2. Verifikasi Admin Eksternal', roleLabel: 'Admin Eksternal' },
    { num: 3, title: '3. Permohonan Surat & Izin HP', roleLabel: 'Mahasiswi' },
    { num: 4, title: '4. Proses & Surat Siap Diambil', roleLabel: 'Sekretaris' },
    { num: 5, title: '5. Pelaporan LPJ & Foto UPP', roleLabel: 'Mahasiswi' },
    { num: 6, title: '6. Bukti AKPAM Individual Terbit', roleLabel: 'Admin Eksternal' },
  ];

  return (
    <header ref={navRef} className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/src/assets/images/logo_sikep_unida_1793507891894.jpg"
                alt="Logo SIKEP DEMA UNIDA Gontor"
                referrerPolicy="no-referrer"
                className="w-9 h-9 object-contain rounded-full border border-slate-200 shrink-0"
              />
              <div className="flex items-baseline gap-2 truncate">
                <span className="font-bold text-lg text-[#142B4A] tracking-tight whitespace-nowrap">
                  SIKEP
                </span>
                <span className="text-xs text-slate-500 hidden sm:inline truncate">
                  DEMA UNIDA Gontor
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls: Demo Scenarios Dropdown, Role Switcher, Notifications, Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Demo Skenario Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === 'demo' ? 'none' : 'demo')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  scenarioBanner
                    ? 'bg-[#EAF2FA] border-[#3977B8]/40 text-[#142B4A]'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <PlayCircle className="w-4 h-4 text-[#3977B8]" />
                <span className="hidden sm:inline">Skenario Demo</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {openMenu === 'demo' && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">
                      Pemandu Simulasi (6 Skenario)
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Uji alur lengkap dari pengajuan hingga bukti AKPAM.
                    </p>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    {scenarios.map((sc) => {
                      const isActive = scenarioBanner?.number === sc.num;
                      return (
                        <button
                          key={sc.num}
                          onClick={() => {
                            runScenario(sc.num);
                            setOpenMenu('none');
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 ${
                            isActive
                              ? 'bg-[#EAF2FA] text-[#142B4A] font-semibold'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{sc.title}</span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            {sc.roleLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="px-2 pt-1.5 mt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        resetAllData();
                        setOpenMenu('none');
                      }}
                      className="w-full px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Data Simulasi ke Awal</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Role Switcher (editable in Demo Mode or for Super Admin) */}
            <div className="relative">
              {canSwitchRole ? (
                <button
                  onClick={() => setOpenMenu(openMenu === 'role' ? 'none' : 'role')}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-800 transition-colors whitespace-nowrap"
                >
                  <Shield className="w-3.5 h-3.5 text-[#142B4A]" />
                  <span className="font-semibold text-[#142B4A]">
                    {roleLabels[role].label}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-[#142B4A] whitespace-nowrap">
                  <Shield className="w-3.5 h-3.5 text-[#142B4A]" />
                  <span className="font-semibold">{roleLabels[role].label}</span>
                </div>
              )}

              {canSwitchRole && openMenu === 'role' && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">Ganti Role Pengguna</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Simulasi tampilan dashboard berdasarkan hak akses.
                    </p>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    {(['mahasiswa', 'admin_eksternal', 'sekretaris', 'super_admin'] as UserRole[]).map(
                      (r) => (
                        <button
                          key={r}
                          onClick={() => {
                            setRole(r);
                            setOpenMenu('none');
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between ${
                            role === r
                              ? 'bg-[#EAF2FA] text-[#142B4A] font-semibold'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div>
                            <p className="font-medium">{roleLabels[r].label}</p>
                            <p className="text-[11px] text-slate-500">{roleLabels[r].desc}</p>
                          </div>
                          {role === r && (
                            <span className="text-[11px] font-semibold text-[#3977B8]">Aktif</span>
                          )}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === 'notif' ? 'none' : 'notif')}
                className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Pemberitahuan"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {openMenu === 'notif' && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">Notifikasi</h4>
                      <p className="text-[11px] text-slate-500">
                        {unreadCount} belum dibaca
                      </p>
                    </div>
                    <button
                      onClick={() => setOpenMenu('none')}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {relevantNotifs.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        Tidak ada notifikasi saat ini
                      </div>
                    ) : (
                      relevantNotifs.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationAsRead(n.id)}
                          className={`p-3.5 text-xs cursor-pointer transition-colors hover:bg-slate-50 ${
                            !n.read ? 'bg-blue-50/40' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {n.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : n.type === 'warning' ? (
                              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            ) : (
                              <Info className="w-4 h-4 text-[#3977B8] shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <p className="font-semibold text-slate-800 leading-tight">
                                {n.title}
                              </p>
                              <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                                {n.message}
                              </p>
                              <span className="text-[10px] text-slate-400 mt-1 inline-block">
                                {n.timestamp}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#142B4A] text-white flex items-center justify-center font-semibold text-xs uppercase shrink-0">
                {role === 'mahasiswa'
                  ? currentStudent.nama.charAt(0)
                  : role === 'admin_eksternal'
                  ? 'AE'
                  : role === 'sekretaris'
                  ? 'SE'
                  : 'SA'}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[130px]">
                  {role === 'mahasiswa' ? currentStudent.nama : roleLabels[role].label}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {role === 'mahasiswa' ? currentStudent.nim : 'DEMA UNIDA'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
