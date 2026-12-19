import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';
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
  const { isSupabaseConfigured, signIn, signInWithGoogle, enterDemoMode } = useAuth();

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

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Subtle Ambience */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <img
          src="/src/assets/images/campus_unida_banner_1793507892989.jpg"
          alt="Latar belakang kampus UNIDA Gontor"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover blur-xs"
        />
      </div>

      {/* Header Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="flex justify-center">
          <img
            src="/src/assets/images/logo_sikep_unida_1793507891894.jpg"
            alt="Logo DEMA UNIDA Gontor"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-full shadow-lg border-2 border-[#E7B64B] bg-white p-1"
          />
        </div>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-white tracking-tight">
          SIKEP DEMA UNIDA
        </h1>
        <p className="mt-1.5 text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
          Sistem Informasi Kegiatan Eksternal & Prestasi Mahasiswi Dewan Mahasiswa Universitas Darussalam Gontor
        </p>
      </div>

      {/* Card Container */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-7 px-6 sm:px-8 shadow-2xl rounded-2xl border border-slate-200 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#142B4A]">Masuk ke Akun</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isSupabaseConfigured
                ? 'Gunakan email dan kata sandi yang terdaftar di SIKEP.'
                : 'Mode preview aktif — konfigurasi Supabase di .env atau Vercel untuk login asli.'}
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="p-3 bg-[#EAF2FA] border border-[#3977B8]/30 rounded-xl text-xs text-[#142B4A] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#3977B8] shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                Tambahkan <span className="font-mono font-semibold">VITE_SUPABASE_URL</span> dan{' '}
                <span className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</span> di Vercel atau{' '}
                <span className="font-mono font-semibold">.env.local</span> untuk mengaktifkan autentikasi langsung.
              </p>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{authError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="amira@student.unida.gontor.ac.id"
                  className={`w-full pl-9 pr-3 py-2.5 text-xs rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.email
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-[#3977B8] focus:ring-[#3977B8]/20'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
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
                  className={`w-full pl-9 pr-10 py-2.5 text-xs rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.password
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-[#3977B8] focus:ring-[#3977B8]/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-600"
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
              className="w-full py-2.5 px-4 bg-[#142B4A] hover:bg-[#1f3c64] disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E7B64B]" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[11px]">
              <span className="px-3 bg-white text-slate-400">atau</span>
            </div>
          </div>

          {/* Google OAuth Button */}
          <button
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading}
            type="button"
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-60 transition-colors"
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
            <span>
              {isSupabaseConfigured
                ? 'Masuk dengan Akun Google'
                : 'Masuk dengan Akun Google (Simulasi)'}
            </span>
          </button>

          {/* Register Link */}
          <p className="text-center text-xs text-slate-600 pt-1">
            Belum memiliki akun?{' '}
            <button
              type="button"
              onClick={onNavigateRegister}
              className="font-semibold text-[#3977B8] hover:text-[#142B4A] inline-flex items-center gap-1"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Daftar Sekarang</span>
            </button>
          </p>

          {/* Demo Role Switcher Section */}
          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowDemoRoles((prev) => !prev)}
              className="w-full text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5"
            >
              <span>{showDemoRoles ? 'Sembunyikan' : 'Coba'} Mode Demo (4 Role)</span>
            </button>

            {showDemoRoles && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { role: 'mahasiswa' as UserRole, label: 'Mahasiswi', icon: GraduationCap },
                  { role: 'admin_eksternal' as UserRole, label: 'Admin Eksternal', icon: FileCheck2 },
                  { role: 'sekretaris' as UserRole, label: 'Sekretaris DEMA', icon: FileText },
                  { role: 'super_admin' as UserRole, label: 'Super Admin', icon: Shield },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => handleDemoLogin(item.role)}
                      className="px-3 py-2 rounded-lg border border-slate-200 hover:border-[#3977B8] hover:bg-[#EAF2FA]/60 text-left text-xs font-medium text-slate-700 hover:text-[#142B4A] flex items-center gap-2 transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#3977B8] shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] text-slate-400">
          Universitas Darussalam Gontor · Dewan Mahasiswa (DEMA) 2026
        </p>
      </div>
    </div>
  );
};
