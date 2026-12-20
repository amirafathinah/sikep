import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorPageProps {
  onRetry?: () => void;
  onReload?: () => void;
  onGoHome?: () => void;
  errorRef?: string;
  devMessage?: string;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  onRetry,
  onReload,
  onGoHome,
  errorRef,
  devMessage,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5 sm:p-8 text-slate-800">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xs p-8 sm:p-10 text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 text-rose-600" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-600">
            Error 500 · Gangguan Aplikasi
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0E5A7F] tracking-tight">
            Terjadi Kesalahan Sistem
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
            Maaf, terjadi gangguan tak terduga saat memuat halaman ini. Data Anda tetap aman. Silakan coba muat ulang halaman beberapa saat lagi.
          </p>
        </div>

        {(errorRef || (import.meta.env.DEV && devMessage)) && (
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 text-left text-xs text-slate-600 space-y-1">
            {errorRef && (
              <p className="font-mono text-[11px] text-slate-500">
                Kode Referensi: <span className="font-semibold text-slate-800">{errorRef}</span>
              </p>
            )}
            {import.meta.env.DEV && devMessage && (
              <p className="font-mono text-[11px] text-rose-700 break-words">
                {devMessage}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Coba Lagi</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReload ?? (() => window.location.reload())}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Muat Ulang Halaman</span>
          </button>

          <button
            type="button"
            onClick={
              onGoHome ??
              (() => {
                window.location.href = '/dashboard';
              })
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Beranda</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
          SIKEP DEMA UNIDA Gontor · Jika masalah berlanjut, laporkan kode referensi ke administrator.
        </p>
      </div>
    </div>
  );
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorRef: string;
  devMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorRef: '',
      devMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const errorRef = `ERR-${Date.now().toString(36).toUpperCase()}`;
    return {
      hasError: true,
      errorRef,
      devMessage: error?.message || 'Unknown runtime error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[SIKEP ErrorBoundary]', error, info.componentStack);
    }
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, errorRef: '', devMessage: '' });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <ErrorPage
          onRetry={this.handleRetry}
          errorRef={this.state.errorRef}
          devMessage={this.state.devMessage}
        />
      );
    }
    return this.props.children;
  }
}
