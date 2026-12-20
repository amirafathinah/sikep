import React, { useEffect } from 'react';
import { LogOut, Loader2, X } from 'lucide-react';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  userLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  isLoading = false,
  userLabel,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E5A7F]/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      onClick={() => {
        if (!isLoading) onCancel();
      }}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl border border-[#DDE9EE] shadow-[0_24px_64px_-20px_rgba(14, 90, 127,0.28)] p-6 space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          aria-label="Tutup dialog"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-[#0E5A7F] hover:bg-[#F4F8FA] transition-colors disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-3 pt-1">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
            <LogOut className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h3
              id="logout-modal-title"
              className="text-base font-bold text-[#0E5A7F] tracking-tight"
            >
              Konfirmasi Keluar
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin keluar dari akun Anda
              {userLabel ? (
                <>
                  {' '}
                  (<span className="font-semibold text-[#0E5A7F]">{userLabel}</span>)
                </>
              ) : null}
              ? Anda perlu masuk kembali untuk mengakses SIKEP.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="py-2.5 px-4 rounded-xl border border-[#DDE9EE] bg-[#F4F8FA] hover:bg-[#EBF7F9] text-xs font-semibold text-[#0E5A7F] transition-colors disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Keluar...</span>
              </>
            ) : (
              <span>Ya, Keluar</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
