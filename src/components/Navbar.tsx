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
  LogOut,
  User,
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
  onRequestLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onRequestLogout }) => {
  const {
    role,
    setRole,
    setActiveTab,
    currentStudent,
    notifications,
    markNotificationAsRead,
  } = useApp();
  const { isAuthenticated, isDemoMode, profile } = useAuth();
  const canSwitchRole = !isAuthenticated || isDemoMode || profile?.role === 'super_admin';

  const [openMenu, setOpenMenu] = useState<'none' | 'role' | 'notif' | 'profile'>('none');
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
      desc: 'Bagian PSDM Eksternal DEMA',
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

  return (
    <header ref={navRef} className="bg-white/80 backdrop-blur-xl border-b border-[#DDE9EE] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3 min-w-0">
            {role !== 'sekretaris' && (
              <button
                onClick={onToggleSidebar}
                className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:text-[#0E5A7F] hover:bg-[#EBF7F9]"
                aria-label="Toggle Navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/assets/aistudio/LOGO_DEMA__2__e112e6ed.png"
                alt="Logo DEMA UNIDA Gontor"
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-contain shrink-0"
              />
              <div className="flex items-baseline gap-2 truncate">
                <span className="font-bold text-lg text-[#0E5A7F] tracking-tight whitespace-nowrap">
                  SIKEP
                </span>
                <span className="text-xs text-slate-500 hidden sm:inline truncate">
                  DEMA UNIDA Gontor
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls: Role Switcher, Notifications, Profile */}
          <div className="flex items-center gap-2.5 shrink-0">

            {/* Role Switcher (editable in Demo Mode or for Super Admin) */}
            <div className="relative">
              {canSwitchRole ? (
                <button
                  onClick={() => setOpenMenu(openMenu === 'role' ? 'none' : 'role')}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DDE9EE] bg-[#F4F8FA] hover:bg-[#EBF7F9] text-xs text-[#0E5A7F] transition-colors whitespace-nowrap"
                >
                  <Shield className="w-3.5 h-3.5 text-[#16A3B2]" />
                  <span className="font-semibold text-[#0E5A7F]">
                    {roleLabels[role].label}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DDE9EE] bg-[#F4F8FA] text-xs text-[#0E5A7F] whitespace-nowrap">
                  <Shield className="w-3.5 h-3.5 text-[#16A3B2]" />
                  <span className="font-semibold">{roleLabels[role].label}</span>
                </div>
              )}

              {canSwitchRole && openMenu === 'role' && (
                <div className="absolute right-0 mt-2 w-72 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_18px_40px_-14px_rgba(14, 90, 127,0.16)] border border-[#DDE9EE] py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#0E5A7F]">Ganti Role Pengguna</p>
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
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between ${
                            role === r
                              ? 'bg-[#EBF7F9] text-[#0E5A7F] font-semibold'
                              : 'hover:bg-[#F4F8FA] text-slate-700'
                          }`}
                        >
                          <div>
                            <p className="font-medium">{roleLabels[r].label}</p>
                            <p className="text-[11px] text-slate-500">{roleLabels[r].desc}</p>
                          </div>
                          {role === r && (
                            <span className="text-[11px] font-semibold text-[#16A3B2]">Aktif</span>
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
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_18px_40px_-14px_rgba(14,90,127,0.16)] border border-[#DDE9EE] py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-[#0E5A7F]">Notifikasi</h4>
                      <p className="text-[11px] text-slate-500">
                        {unreadCount} belum dibaca
                      </p>
                    </div>
                    <button
                      onClick={() => setOpenMenu('none')}
                      className="text-slate-400 hover:text-[#0E5A7F]"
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
                          className={`p-3.5 text-xs cursor-pointer transition-colors hover:bg-[#F4F8FA] ${
                            !n.read ? 'bg-[#EBF7F9]/55' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {n.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : n.type === 'warning' ? (
                              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            ) : (
                              <Info className="w-4 h-4 text-[#16A3B2] shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <p className="font-semibold text-[#0E5A7F] leading-tight">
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

            {/* Profile Dropdown Menu (with Logout) */}
            <div className="relative pl-2.5 border-l border-[#DDE9EE]">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'profile' ? 'none' : 'profile')}
                className="flex items-center gap-2.5 p-1 pr-2 rounded-xl hover:bg-[#F4F8FA] transition-colors text-left"
                aria-label="Menu profil dan keluar"
                aria-expanded={openMenu === 'profile'}
              >
                <div className="w-8 h-8 rounded-full bg-[#0E5A7F] text-white flex items-center justify-center font-semibold text-xs uppercase shrink-0 overflow-hidden">
                  {role === 'mahasiswa' ? (
                    currentStudent.avatar ? (
                      <img
                        src={currentStudent.avatar}
                        alt={currentStudent.nama}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      currentStudent.nama.charAt(0)
                    )
                  ) : role === 'admin_eksternal' ? (
                    'AE'
                  ) : role === 'sekretaris' ? (
                    'SE'
                  ) : (
                    'SA'
                  )}
                </div>
                <div className="hidden md:flex flex-col">
                  <span className="text-xs font-semibold text-[#0E5A7F] leading-tight truncate max-w-[130px]">
                    {role === 'mahasiswa' ? currentStudent.nama : roleLabels[role].label}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {role === 'mahasiswa' ? currentStudent.nim : 'DEMA UNIDA'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
              </button>

              {openMenu === 'profile' && (
                <div className="absolute right-0 mt-2 w-60 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_18px_40px_-14px_rgba(14, 90, 127,0.16)] border border-[#DDE9EE] py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#0E5A7F] truncate">
                      {role === 'mahasiswa' ? currentStudent.nama : roleLabels[role].label}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono truncate mt-0.5">
                      {role === 'mahasiswa' ? currentStudent.email : roleLabels[role].desc}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    {role === 'mahasiswa' && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('profil');
                          setOpenMenu('none');
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:text-[#0E5A7F] hover:bg-[#EBF7F9]/80 flex items-center gap-2.5 transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-[#16A3B2]" />
                        <span>Profil Saya</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu('none');
                        onRequestLogout();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar Akun</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
