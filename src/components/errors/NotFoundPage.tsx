import React from 'react';
import { ArrowLeft, Compass, LogIn } from 'lucide-react';

interface NotFoundPageProps {
  onNavigateDashboard: () => void;
  onNavigateLogin: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onNavigateDashboard,
  onNavigateLogin,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5 sm:p-8 text-slate-800">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xs p-8 sm:p-10 text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#EBF7F9] border border-[#16A3B2]/20 flex items-center justify-center text-[#0E5A7F]">
          <Compass className="w-7 h-7 text-[#16A3B2]" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#16A3B2]">
            Error 404 · SIKEP DEMA UNIDA Gontor
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0E5A7F] tracking-tight">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
            Alamat yang Anda tuju tidak tersedia, sudah dipindahkan, atau mungkin terdapat kesalahan penulisan tautan.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 text-xs text-slate-500 font-mono truncate">
          {window.location.pathname}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onNavigateDashboard}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dashboard</span>
          </button>

          <button
            type="button"
            onClick={onNavigateLogin}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Halaman Login</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
          Jika Anda merasa ini adalah kesalahan sistem, hubungi Bagian Eksternal DEMA UNIDA Gontor.
        </p>
      </div>
    </div>
  );
};
