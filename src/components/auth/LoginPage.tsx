import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  Shield,
  UserCheck,
  FileCheck2,
  FileText,
  Key,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const { setRole } = useApp();
  const [selectedDemoRole, setSelectedDemoRole] = useState<UserRole>('mahasiswa');

  const handleDemoLogin = (r: UserRole) => {
    setRole(r);
    if (onLoginSuccess) onLoginSuccess();
  };

  const handleGoogleSimulate = () => {
    // defaults to Mahasiswa
    handleDemoLogin('mahasiswa');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Subtle Ambience */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <img
          src="/src/assets/images/campus_unida_banner_1793507892989.jpg"
          alt="UNIDA Gontor Campus Background"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover filter blur-xs"
        />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <img
            src="/src/assets/images/logo_sikep_unida_1793507891894.jpg"
            alt="Logo DEMA UNIDA Gontor"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-full shadow-lg border-2 border-[#E7B64B] bg-white p-1"
          />
        </div>

        <h1 className="mt-4 text-center text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          SIKEP DEMA UNIDA
        </h1>
        <p className="mt-1 text-center text-xs text-slate-300 max-w-sm mx-auto">
          Sistem Informasi Kegiatan Eksternal & Prestasi Mahasiswa Dewan Mahasiswa Universitas Darussalam Gontor
        </p>

        {/* Prototype Indicator */}
        <div className="mt-3 mx-auto flex items-center justify-center gap-1.5 px-3 py-1 bg-[#E7B64B]/20 border border-[#E7B64B]/40 rounded-full text-[#E7B64B] text-[11px] font-semibold w-fit">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PORTAL DEMONSTRASI & PROTOTYPE RESMI</span>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg relative z-10">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-2xl rounded-2xl border border-slate-200 space-y-6">
          {/* Simulation Notice */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#142B4A] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#3977B8] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Penanda Simulasi Prototype:</p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Login yang tersedia berupa <strong>simulasi terpadu</strong>. Anda dapat memilih role di bawah ini untuk mencoba seluruh dashboard tanpa autentikasi eksternal asli.
              </p>
            </div>
          </div>

          {/* Google Login Simulation Button */}
          <div>
            <button
              onClick={handleGoogleSimulate}
              type="button"
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Masuk dengan Akun Google Kampus (Simulasi)</span>
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-slate-500 font-medium">
                Atau pilih role untuk demonstrasi instan:
              </span>
            </div>
          </div>

          {/* 4 Demo Role Cards */}
          <div className="space-y-2">
            {[
              {
                role: 'mahasiswa' as UserRole,
                title: '1. Mahasiswa (Ketua / Anggota)',
                desc: 'Ajukan kegiatan kelompok, cari anggota by NIM, ajukan surat & alokasi HP, pelaporan LPJ & download bukti AKPAM.',
                icon: GraduationCap,
                bg: 'hover:border-emerald-500 hover:bg-emerald-50/40',
                color: 'text-emerald-700',
              },
              {
                role: 'admin_eksternal' as UserRole,
                title: '2. Admin Eksternal DEMA',
                desc: 'Verifikasi berkas, monitoring mahasiswa belum lapor, terbitkan bukti AKPAM individual, analitik grafik OSOC.',
                icon: FileCheck2,
                bg: 'hover:border-[#3977B8] hover:bg-blue-50/40',
                color: 'text-[#3977B8]',
              },
              {
                role: 'sekretaris' as UserRole,
                title: '3. Sekretaris DEMA',
                desc: 'Proses permohonan surat izin, kelola alokasi HP, update status surat siap diambil di kantor DEMA.',
                icon: FileText,
                bg: 'hover:border-purple-500 hover:bg-purple-50/40',
                color: 'text-purple-700',
              },
              {
                role: 'super_admin' as UserRole,
                title: '4. Super Admin',
                desc: 'Manajemen master mahasiswa, konfigurasi kuota HP, data prodi, reset basis data prototype.',
                icon: Shield,
                bg: 'hover:border-amber-500 hover:bg-amber-50/40',
                color: 'text-amber-700',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handleDemoLogin(item.role)}
                  className={`w-full p-3.5 rounded-xl border border-slate-200 text-left transition-all duration-150 flex items-start gap-3.5 group ${item.bg}`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 ${item.color} group-hover:bg-white group-hover:shadow-2xs`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-[#142B4A]">
                        {item.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-center text-[10px] text-slate-400">
            Universitas Darussalam Gontor · Dewan Mahasiswa (DEMA) 2026
          </p>
        </div>
      </div>
    </div>
  );
};
