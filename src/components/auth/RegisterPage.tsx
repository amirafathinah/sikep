import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PRODI_LIST } from '../../data/mockData';
import campusBanner from '../../assets/images/campus_unida_banner_1793507892989.jpg';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  GraduationCap,
} from 'lucide-react';

interface RegisterPageProps {
  onRegisterSuccess?: () => void;
  onNavigateLogin?: () => void;
}

interface RegisterErrors {
  nama?: string;
  nim?: string;
  prodi?: string;
  semester?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onRegisterSuccess,
  onNavigateLogin,
}) => {
  const { signUp, isSupabaseConfigured } = useAuth();

  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [prodi, setProdi] = useState(PRODI_LIST[0]);
  const [semester, setSemester] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearError = (field: keyof RegisterErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const errors: RegisterErrors = {};

    if (!nama.trim()) {
      errors.nama = 'Nama lengkap wajib diisi.';
    } else if (nama.trim().length < 3) {
      errors.nama = 'Nama lengkap minimal 3 karakter.';
    }

    const cleanedNim = nim.trim();
    if (!cleanedNim) {
      errors.nim = 'NIM wajib diisi.';
    } else if (!/^\d{8,15}$/.test(cleanedNim)) {
      errors.nim = 'NIM harus berupa angka (8–15 digit).';
    }

    if (!prodi) {
      errors.prodi = 'Pilih program studi.';
    }

    if (semester < 1 || semester > 14) {
      errors.semester = 'Semester harus antara 1 sampai 14.';
    }

    const cleanedEmail = email.trim();
    if (!cleanedEmail) {
      errors.email = 'Alamat email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      errors.email = 'Format alamat email tidak valid.';
    }

    if (!password) {
      errors.password = 'Kata sandi wajib diisi.';
    } else if (password.length < 8) {
      errors.password = 'Kata sandi minimal 8 karakter.';
    } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
      errors.password = 'Kata sandi harus mengandung kombinasi huruf dan angka.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Konfirmasi kata sandi wajib diisi.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    if (!validate()) return;

    setIsSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp({
      email,
      password,
      nama,
      nim,
      prodi,
      semester,
    });
    setIsSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    if (needsEmailConfirmation) {
      setSuccessMessage(
        'Pendaftaran berhasil! Silakan buka email Anda dan klik tautan konfirmasi untuk mengaktifkan akun.'
      );
      return;
    }

    if (onRegisterSuccess) onRegisterSuccess();
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#EAF5F8] flex flex-col justify-between">
      {/* Soft Luminous Campus Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={campusBanner}
          alt="Kampus Universitas Darussalam Gontor"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 opacity-28 blur-[3px]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#E5F4F7]/90 via-[#F2F8FA]/84 to-[#E1F3F5]/88" />
        <div className="absolute -top-32 -left-24 w-[440px] h-[440px] rounded-full bg-[#B3DCEB]/45 blur-[90px]" />
        <div className="absolute bottom-0 -right-24 w-[440px] h-[440px] rounded-full bg-[#9FE0E8]/40 blur-[95px]" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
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
          onClick={onNavigateLogin}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-[#0E5A7F] glass-tile hover:bg-white/75 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Login</span>
        </button>
      </header>

      <main className="relative z-10 w-full max-w-lg mx-auto px-5 sm:px-6 py-8 flex-1 flex flex-col justify-center">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0E5A7F] tracking-tight">
            Buat Akun Mahasiswi
          </h1>
          <p className="mt-1.5 text-xs text-slate-600">
            Lengkapi data berikut untuk mengakses layanan kegiatan eksternal DEMA UNIDA Gontor.
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
          {!isSupabaseConfigured && (
            <div className="p-3 bg-[#EBF7F9]/90 border border-[#16A3B2]/30 rounded-2xl text-[11px] text-[#0E5A7F] leading-relaxed">
              Supabase belum terhubung. Tambahkan{' '}
              <span className="font-mono font-semibold">VITE_SUPABASE_URL</span> dan{' '}
              <span className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</span> terlebih dahulu agar pendaftaran tersimpan.
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="p-3 bg-rose-50/90 border border-rose-200/80 rounded-2xl text-xs text-rose-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{formError}</span>
            </div>
          )}

          {successMessage ? (
            <div className="space-y-4 py-2">
              <div className="p-4 bg-emerald-50/90 border border-emerald-200/80 rounded-2xl text-xs text-emerald-900 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Akun Berhasil Dibuat</p>
                  <p className="mt-1 leading-relaxed">{successMessage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onNavigateLogin}
                className="w-full py-3 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-xl transition-colors"
              >
                Kembali ke Halaman Masuk
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
              <div>
                <label htmlFor="reg-nama" className="block font-medium text-[#0E5A7F] mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="reg-nama"
                    type="text"
                    value={nama}
                    onChange={(e) => {
                      setNama(e.target.value);
                      clearError('nama');
                    }}
                    placeholder="Contoh: Amira Fathinah"
                    className={`glass-input w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all ${
                      fieldErrors.nama
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-white/90 focus:border-[#16A3B2]/60 focus:ring-[#16A3B2]/15'
                    }`}
                  />
                </div>
                {fieldErrors.nama && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.nama}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-nim" className="block font-medium text-[#0E5A7F] mb-1.5">
                    NIM
                  </label>
                  <input
                    id="reg-nim"
                    type="text"
                    inputMode="numeric"
                    value={nim}
                    onChange={(e) => {
                      setNim(e.target.value.replace(/\D/g, ''));
                      clearError('nim');
                    }}
                    placeholder="432021611001"
                    className={`glass-input w-full px-3.5 py-2.5 font-mono rounded-xl border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all ${
                      fieldErrors.nim
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-white/90 focus:border-[#16A3B2]/60 focus:ring-[#16A3B2]/15'
                    }`}
                  />
                  {fieldErrors.nim && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.nim}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-semester" className="block font-medium text-[#0E5A7F] mb-1.5">
                    Semester
                  </label>
                  <select
                    id="reg-semester"
                    value={semester}
                    onChange={(e) => {
                      setSemester(Number(e.target.value));
                      clearError('semester');
                    }}
                    className="glass-input w-full px-3.5 py-2.5 rounded-xl border border-white/90 text-slate-800 focus:outline-none focus:bg-white focus:border-[#16A3B2]/60 focus:ring-2 focus:ring-[#16A3B2]/15 transition-all"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-prodi" className="block font-medium text-[#0E5A7F] mb-1.5">
                  Program Studi
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <select
                    id="reg-prodi"
                    value={prodi}
                    onChange={(e) => {
                      setProdi(e.target.value);
                      clearError('prodi');
                    }}
                    className="glass-input w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/90 text-slate-800 focus:outline-none focus:bg-white focus:border-[#16A3B2]/60 focus:ring-2 focus:ring-[#16A3B2]/15 transition-all"
                  >
                    {PRODI_LIST.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                {fieldErrors.prodi && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.prodi}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-email" className="block font-medium text-[#0E5A7F] mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError('email');
                    }}
                    placeholder="nama@student.unida.gontor.ac.id"
                    className={`glass-input w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all ${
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="block font-medium text-[#0E5A7F] mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError('password');
                      }}
                      placeholder="Min. 8 karakter"
                      className={`glass-input w-full pl-10 pr-9 py-2.5 rounded-xl border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all ${
                        fieldErrors.password
                          ? 'border-rose-300 focus:ring-rose-200'
                          : 'border-white/90 focus:border-[#16A3B2]/60 focus:ring-[#16A3B2]/15'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-2.5 p-0.5 text-slate-400 hover:text-[#0E5A7F]"
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.password}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="block font-medium text-[#0E5A7F] mb-1.5">
                    Konfirmasi Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="reg-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearError('confirmPassword');
                      }}
                      placeholder="Ulangi kata sandi"
                      className={`glass-input w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all ${
                        fieldErrors.confirmPassword
                          ? 'border-rose-300 focus:ring-rose-200'
                          : 'border-white/90 focus:border-[#16A3B2]/60 focus:ring-[#16A3B2]/15'
                      }`}
                    />
                  </div>
                  {fieldErrors.confirmPassword && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 bg-[#0E5A7F] hover:bg-[#0A4665] disabled:opacity-60 text-white font-semibold rounded-xl shadow-[0_10px_24px_-10px_rgba(14, 90, 127,0.45)] transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mendaftarkan akun...</span>
                  </>
                ) : (
                  <span>Buat Akun Mahasiswi</span>
                )}
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 pb-6 text-center text-[11px] text-slate-500">
        Universitas Darussalam Gontor · Dewan Mahasiswa (DEMA) 2026
      </footer>
    </div>
  );
};
