import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PRODI_LIST } from '../../data/mockData';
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
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <img
          src="/src/assets/images/campus_unida_banner_1793507892989.jpg"
          alt="Latar belakang kampus UNIDA Gontor"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover blur-xs"
        />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-lg relative z-10 text-center">
        <div className="flex justify-center">
          <img
            src="/src/assets/images/logo_sikep_unida_1793507891894.jpg"
            alt="Logo DEMA UNIDA Gontor"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full shadow-lg border-2 border-[#E7B64B] bg-white p-1"
          />
        </div>
        <h1 className="mt-3 text-2xl font-bold text-white tracking-tight">
          Daftar Akun SIKEP
        </h1>
        <p className="mt-1 text-xs text-slate-300">
          Profil mahasiswi akan dibuat otomatis di database saat pendaftaran selesai.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg relative z-10">
        <div className="bg-white py-7 px-6 sm:px-8 shadow-2xl rounded-2xl border border-slate-200 space-y-5">
          {!isSupabaseConfigured && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-relaxed">
              Supabase belum terhubung. Tambahkan{' '}
              <span className="font-mono font-semibold">VITE_SUPABASE_URL</span> dan{' '}
              <span className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</span> terlebih dahulu agar pendaftaran dapat disimpan.
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{formError}</span>
            </div>
          )}

          {successMessage ? (
            <div className="space-y-4 py-2">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Akun Berhasil Dibuat</p>
                  <p className="mt-1 leading-relaxed">{successMessage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onNavigateLogin}
                className="w-full py-2.5 bg-[#142B4A] hover:bg-[#1f3c64] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Kembali ke Halaman Masuk
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
              <div>
                <label htmlFor="reg-nama" className="block font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="reg-nama"
                    type="text"
                    value={nama}
                    onChange={(e) => {
                      setNama(e.target.value);
                      clearError('nama');
                    }}
                    placeholder="Contoh: Amira Fathinah"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 ${
                      fieldErrors.nama
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-[#3977B8] focus:ring-[#3977B8]/20'
                    }`}
                  />
                </div>
                {fieldErrors.nama && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.nama}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-nim" className="block font-semibold text-slate-700 mb-1.5">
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
                    className={`w-full px-3 py-2.5 font-mono rounded-lg border focus:outline-none focus:ring-2 ${
                      fieldErrors.nim
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-[#3977B8] focus:ring-[#3977B8]/20'
                    }`}
                  />
                  {fieldErrors.nim && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.nim}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-semester" className="block font-semibold text-slate-700 mb-1.5">
                    Semester
                  </label>
                  <select
                    id="reg-semester"
                    value={semester}
                    onChange={(e) => {
                      setSemester(Number(e.target.value));
                      clearError('semester');
                    }}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#3977B8] focus:ring-2 focus:ring-[#3977B8]/20"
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
                <label htmlFor="reg-prodi" className="block font-semibold text-slate-700 mb-1.5">
                  Program Studi
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <select
                    id="reg-prodi"
                    value={prodi}
                    onChange={(e) => {
                      setProdi(e.target.value);
                      clearError('prodi');
                    }}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#3977B8] focus:ring-2 focus:ring-[#3977B8]/20"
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
                <label htmlFor="reg-email" className="block font-semibold text-slate-700 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError('email');
                    }}
                    placeholder="amira@student.unida.gontor.ac.id"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 ${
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="block font-semibold text-slate-700 mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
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
                      className={`w-full pl-9 pr-9 py-2.5 rounded-lg border focus:outline-none focus:ring-2 ${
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

                <div>
                  <label htmlFor="reg-confirm" className="block font-semibold text-slate-700 mb-1.5">
                    Konfirmasi Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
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
                      className={`w-full pl-9 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 ${
                        fieldErrors.confirmPassword
                          ? 'border-rose-400 focus:ring-rose-200'
                          : 'border-slate-300 focus:border-[#3977B8] focus:ring-[#3977B8]/20'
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
                className="w-full py-2.5 px-4 bg-[#142B4A] hover:bg-[#1f3c64] disabled:opacity-60 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 mt-2"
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

          <div className="pt-3 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onNavigateLogin}
              className="text-xs font-semibold text-slate-600 hover:text-[#142B4A] inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Sudah punya akun? Kembali ke Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
