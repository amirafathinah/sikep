import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';
import campusBanner from '../../assets/images/campus_unida_banner_1793507892989.jpg';
import {
  Shield,
  FileCheck2,
  FileText,
  GraduationCap,
  ArrowRight,
  Info,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  UserPlus,
  Award,
  ClipboardCheck,
} from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess?: () => void;
  onNavigateRegister?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  onNavigateRegister,
}) => {
  const { setRole } = useApp();
  const {
    isSupabaseConfigured,
    signIn,
    signInWithGoogle,
    enterDemoMode,
    sessionExpiredMessage,
    clearSessionExpiredMessage,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showDemoRoles, setShowDemoRoles] = useState(!isSupabaseConfigured);

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Alamat email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Format email tidak valid (contoh: nama@student.unida.gontor.ac.id).';
    }

    if (!password) {
      errors.password = 'Kata sandi wajib diisi.';
    } else if (password.length < 8) {
      errors.password = 'Kata sandi minimal 8 karakter.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    clearSessionExpiredMessage();

    if (!validate()) return;

    setIsSubmitting(true);
    const { error } = await signIn(email, password);
    setIsSubmitting(false);

    if (error) {
      setAuthError(error);
      return;
    }

    if (onLoginSuccess) onLoginSuccess();
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    clearSessionExpiredMessage();
    if (!isSupabaseConfigured) {
      handleDemoLogin('mahasiswa');
      return;
    }
    setIsGoogleLoading(true);
    const { error } = await signInWithGoogle();
    setIsGoogleLoading(false);
    if (error) {
      setAuthError(error);
    }
  };

  const handleDemoLogin = (r: UserRole) => {
    setRole(r);
    enterDemoMode();
    if (onLoginSuccess) onLoginSuccess();
  };

  const highlights = [
    {
      icon: ClipboardCheck,
      title: 'Pengajuan Terpadu',
      desc: 'Ajukan kegiatan individu maupun kelompok dari satu formulir digital.',
    },
    {
      icon: FileText,
      title: 'Surat Izin & Izin HP',
      desc: 'Pantau proses cetak surat izin dan batas kuota HP secara transparan.',
    },
    {
      icon: Award,
      title: 'Bukti AKPAM Individual',
      desc: 'Unduh bukti pelaporan resmi ber-nomor unik untuk setiap anggota tim.',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#EAF5F8] flex flex-col justify-between">
      {/* Soft Luminous Campus Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={campusBanner}
          alt="Kampus Universitas Darussalam Gontor"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 opacity-30 blur-[3px]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#E5F4F7]/90 via-[#F2F8FA]/82 to-[#E1F3F5]/88" />
        {/* Diffused Ambient Light Shapes for Glassmorphism Refraction */}
        <div className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-[#B3DCEB]/45 blur-[90px]" />
        <div className="absolute top-1/3 -right-28 w-[420px] h-[420px] rounded-full bg-[#9FE0E8]/40 blur-[95px]" />
        <div className="absolute -bottom-32 left-1/3 w-[500px] h-[500px] rounded-full bg-[#C5EDF0]/40 blur-[100px]" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/LOGO_DEMA__2__e112e6ed.png"
            alt="Logo DEMA UNIDA Gontor"
            referrerPolicy="no-referrer"
            className="w-11 h-11 object-contain drop-shadow-xs"
          />
          <span className="font-bold text-lg text-[#0E5A7F] tracking-tight whitespace-nowrap">
            SIKEP
          </span>
        </div>

        <button
          type="button"
          onClick={onNavigateRegister}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-[#0E5A7F] glass-tile hover:bg-white/75 transition-colors whitespace-nowrap shrink-0"
        >
          Daftar Akun
        </button>
      </header>

      {/* Main Split Glassmorphism Landing + Login */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 lg:py-14 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-wide text-[#16A3B2]">
                Dewan Mahasiswa Universitas Darussalam Gontor
              </p>

              <h1
                className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0E5A7F] leading-[1.18] tracking-tight max-w-xl mx-auto lg:mx-0"
                style={{ textWrap: 'balance' }}
              >
                Administrasi kegiatan eksternal yang lebih rapi dan tenang.
              </h1>

              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Satu portal terintegrasi untuk pengajuan izin lomba dan delegasi, pemantauan surat izin DEMA, pelaporan LPJ, hingga penerbitan bukti AKPAM.
              </p>
            </div>

            {/* Frosted Feature Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1 text-left">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="glass-tile rounded-2xl p-4 space-y-2 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#0E5A7F]/8 border border-white/80 flex items-center justify-center text-[#16A3B2]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-semibold text-[#0E5A7F]">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Glassmorphism Login Card */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#0E5A7F] tracking-tight">
                  Masuk ke SIKEP
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  {isSupabaseConfigured
                    ? 'Gunakan email dan kata sandi akun SIKEP Anda.'
                    : 'Hubungkan Supabase di Vercel atau .env.local untuk login langsung.'}
                </p>
              </div>

              {!isSupabaseConfigured && (
                <div className="p-3 bg-[#EBF7F9]/80 border border-[#16A3B2]/20 rounded-2xl text-[#0E5A7F] flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-[#16A3B2] shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    Tambahkan <span className="font-mono font-semibold">VITE_SUPABASE_URL</span> dan{' '}
                    <span className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</span> untuk mengaktifkan autentikasi asli.
                  </p>
                </div>
              )}

              {sessionExpiredMessage && !authError && (
                <div
                  role="status"
                  className="p-3 bg-amber-50/90 border border-amber-200/80 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5"
                >
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{sessionExpiredMessage}</span>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="p-3 bg-rose-50/90 border border-rose-200/80 rounded-2xl text-xs text-rose-800 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{authError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-[#0E5A7F] mb-1.5">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="nama@student.unida.gontor.ac.id"
                      className={`glass-input w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all ${
                        fieldErrors.email
                          ? 'border-rose-300 focus:ring-rose-200'
                          : 'border-white/90 focus:border-[#16A3B2]/60 focus:ring-[#16A3B2]/15'
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-[#0E5A7F] mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Minimal 8 karakter"
                      className={`glass-input w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all ${
                        fieldErrors.password
                          ? 'border-rose-300 focus:ring-rose-200'
                          : 'border-white/90 focus:border-[#16A3B2]/60 focus:ring-[#16A3B2]/15'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-[#0E5A7F] transition-colors"
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.password}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 bg-[#0E5A7F] hover:bg-[#0A4665] disabled:opacity-60 text-white text-xs font-semibold rounded-xl shadow-[0_10px_24px_-10px_rgba(14, 90, 127,0.45)] transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#7CE0E8]" />
                    </>
                  )}
                </button>
              </form>

              {/* Soft Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-300/60" />
                </div>
                <div className="relative flex justify-center text-[11px]">
                  <span className="px-3 text-slate-500 bg-white/60 backdrop-blur-sm rounded-full">
                    atau
                  </span>
                </div>
              </div>

              {/* Google OAuth Button */}
              <button
                onClick={handleGoogleLogin}
                disabled={isGoogleLoading}
                type="button"
                className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border border-white/90 bg-white/75 hover:bg-white text-xs font-semibold text-slate-700 disabled:opacity-60 shadow-2xs transition-all"
              >
                {isGoogleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                )}
                <span>Masuk dengan Akun Google</span>
              </button>

              <p className="text-center text-xs text-slate-600 pt-0.5">
                Belum memiliki akun?{' '}
                <button
                  type="button"
                  onClick={onNavigateRegister}
                  className="font-semibold text-[#16A3B2] hover:text-[#0E5A7F] inline-flex items-center gap-1 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar Sekarang</span>
                </button>
              </p>

              {/* Collapsible Preview Access when Supabase is not configured */}
              {!isSupabaseConfigured && (
                <div className="pt-3 border-t border-slate-300/50">
                  <button
                    type="button"
                    onClick={() => setShowDemoRoles((prev) => !prev)}
                    className="w-full text-[11px] font-medium text-slate-500 hover:text-[#0E5A7F] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>{showDemoRoles ? 'Sembunyikan' : 'Tampilkan'} Akses Preview (4 Role)</span>
                  </button>

                  {showDemoRoles && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {[
                        { role: 'mahasiswa' as UserRole, label: 'Mahasiswi', icon: GraduationCap },
                        { role: 'admin_eksternal' as UserRole, label: 'Admin Eksternal', icon: FileCheck2 },
                        { role: 'sekretaris' as UserRole, label: 'Sekretaris', icon: FileText },
                        { role: 'super_admin' as UserRole, label: 'Super Admin', icon: Shield },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.role}
                            type="button"
                            onClick={() => handleDemoLogin(item.role)}
                            className="px-3 py-2 rounded-xl border border-white/80 bg-white/60 hover:bg-white text-left text-[11px] font-medium text-[#0E5A7F] flex items-center gap-2 transition-all"
                          >
                            <Icon className="w-3.5 h-3.5 text-[#16A3B2] shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pb-6 text-center text-[11px] text-slate-500">
        Universitas Darussalam Gontor · Dewan Mahasiswa (DEMA) 2026
      </footer>
    </div>
  );
};
