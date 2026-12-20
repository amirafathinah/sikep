import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const rawKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

const isPlaceholder = (value: string) =>
  !value ||
  value.includes('YOUR_PROJECT_REF') ||
  value.includes('YOUR_SUPABASE_');

const isValidHttpUrl = (value: string) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured: boolean =
  !isPlaceholder(rawUrl) && !isPlaceholder(rawKey) && isValidHttpUrl(rawUrl);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

type JwtExpiredListener = () => void;
const jwtExpiredListeners = new Set<JwtExpiredListener>();

export function onJwtExpired(listener: JwtExpiredListener): () => void {
  jwtExpiredListeners.add(listener);
  return () => {
    jwtExpiredListeners.delete(listener);
  };
}

export function notifyJwtExpired(): void {
  jwtExpiredListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // ignore listener errors
    }
  });
}

/**
 * Mendeteksi error token JWT kedaluwarsa / tidak valid dari PostgREST atau Supabase Auth.
 */
export function isJwtExpiredError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : '';
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status: unknown }).status)
      : 0;

  const lower = message.toLowerCase();
  return (
    code === 'PGRST301' ||
    code === 'PGRST302' ||
    code === 'PGRST303' ||
    (status === 401 && lower.includes('jwt')) ||
    lower.includes('jwt expired') ||
    lower.includes('invalid jwt') ||
    lower.includes('token has expired') ||
    lower.includes('exp claim')
  );
}

/**
 * Mengubah pesan error Supabase Auth ke pesan berbahasa Indonesia yang ramah pengguna.
 */
export function mapSupabaseAuthError(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : '';

  const lower = message.toLowerCase();

  if (isJwtExpiredError(error)) {
    return 'Sesi token (JWT) Anda telah berakhir. Silakan masuk kembali.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah. Silakan periksa kembali data Anda.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email Anda belum dikonfirmasi. Silakan cek kotak masuk atau folder spam email Anda.';
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.';
  }
  if (lower.includes('password should be at least')) {
    return 'Kata sandi terlalu pendek. Gunakan minimal 8 karakter.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Format alamat email tidak valid.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Terlalu banyak percobaan. Silakan tunggu beberapa saat sebelum mencoba lagi.';
  }
  if (lower.includes('provider is not enabled')) {
    return 'Login Google belum diaktifkan di proyek Supabase ini. Aktifkan di Authentication -> Providers -> Google.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Tidak dapat terhubung ke server Supabase. Periksa koneksi internet dan konfigurasi URL Supabase.';
  }
  if (lower.includes('database error saving new user')) {
    return 'Gagal menyimpan profil baru. Pastikan NIM belum dipakai akun lain dan trigger handle_new_user sudah aktif.';
  }
  if (lower.includes('permission denied')) {
    return 'Akses ke tabel database ditolak oleh Supabase (permission denied). Jalankan perintah GRANT & RLS policy di SQL Editor Supabase.';
  }
  if (lower.includes('row-level security') || lower.includes('violates row-level security')) {
    return 'Perubahan diblokir oleh kebijakan keamanan (RLS) Supabase. Pastikan policy UPDATE/SELECT untuk tabel profiles sudah aktif.';
  }

  return message || 'Terjadi kesalahan saat memproses autentikasi. Silakan coba kembali.';
}
