import { supabase, isSupabaseConfigured } from './supabase';
import type { DokumenFile } from '../types';

export const STORAGE_BUCKET = 'dokumen-kegiatan';
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sanitizeFileName(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);
}

export interface UploadResult {
  file: DokumenFile | null;
  error: string | null;
  storedInSupabase: boolean;
  notice?: string;
}

/**
 * Validates and uploads a real PDF/image file.
 * - When Supabase is configured and the user is authenticated, uploads to Supabase Storage bucket `dokumen-kegiatan`.
 * - Otherwise (or if the Storage bucket has not been created yet), creates a live browser object URL so users can still attach and preview real PDF files immediately.
 */
export async function uploadDokumenFile(
  rawFile: File,
  folder: 'pengajuan' | 'laporan',
  userId?: string | null,
  acceptImages = false
): Promise<UploadResult> {
  const allowedMimes = acceptImages
    ? ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    : ['application/pdf'];
  const allowedExts = acceptImages
    ? ['.pdf', '.jpg', '.jpeg', '.png', '.webp']
    : ['.pdf'];

  const lowerName = rawFile.name.toLowerCase();
  const hasValidExt = allowedExts.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = allowedMimes.includes(rawFile.type) || (rawFile.type === '' && hasValidExt);

  if (!hasValidMime || !hasValidExt) {
    return {
      file: null,
      storedInSupabase: false,
      error: acceptImages
        ? 'Format file tidak didukung. Gunakan file PDF, JPG, PNG, atau WebP.'
        : 'Hanya file berformat PDF (.pdf) yang diperbolehkan.',
    };
  }

  if (rawFile.size === 0) {
    return {
      file: null,
      storedInSupabase: false,
      error: 'File kosong. Silakan pilih dokumen lain.',
    };
  }

  if (rawFile.size > MAX_FILE_SIZE_BYTES) {
    return {
      file: null,
      storedInSupabase: false,
      error: `Ukuran file (${formatFileSize(rawFile.size)}) melebihi batas maksimal 10 MB.`,
    };
  }

  const formattedSize = formatFileSize(rawFile.size);
  const uploadDate = new Date().toLocaleDateString('id-ID');

  // Upload to Supabase Storage when configured & authenticated
  if (isSupabaseConfigured && supabase && userId) {
    const safeName = sanitizeFileName(rawFile.name);
    const objectPath = `${userId}/${folder}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(objectPath, rawFile, {
        cacheControl: '3600',
        contentType: rawFile.type || 'application/pdf',
        upsert: false,
      });

    if (!uploadError) {
      const { data: signedData } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(objectPath, 60 * 60 * 24 * 7); // 7 days

      const resolvedUrl =
        signedData?.signedUrl ||
        supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath).data.publicUrl;

      return {
        file: {
          name: rawFile.name,
          url: resolvedUrl,
          size: formattedSize,
          uploadDate,
        },
        storedInSupabase: true,
        error: null,
      };
    }

    // Friendly fallback if Storage bucket hasn't been created yet
    const objectUrl = URL.createObjectURL(rawFile);
    return {
      file: {
        name: rawFile.name,
        url: objectUrl,
        size: formattedSize,
        uploadDate,
      },
      storedInSupabase: false,
      error: null,
      notice:
        'Bucket Supabase Storage "dokumen-kegiatan" belum aktif — file dipakai sementara di browser ini.',
    };
  }

  // Local / preview fallback with real browser blob URL so PDF can be opened & verified
  const objectUrl = URL.createObjectURL(rawFile);
  return {
    file: {
      name: rawFile.name,
      url: objectUrl,
      size: formattedSize,
      uploadDate,
    },
    storedInSupabase: false,
    error: null,
  };
}

export function isOpenableDocumentUrl(url?: string): boolean {
  if (!url || url === '#') return false;
  return url.startsWith('https://') || url.startsWith('http://') || url.startsWith('blob:');
}

export const AVATAR_BUCKET = 'avatars';
export const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export interface AvatarUploadResult {
  url: string | null;
  error: string | null;
  storedInSupabase: boolean;
  notice?: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Validates and uploads a profile photo (JPG/PNG/WebP, max 2 MB).
 * - Uploads to public Supabase Storage bucket `avatars` when configured & authenticated.
 * - Falls back to a browser preview Data URL if Supabase Storage is not configured or bucket is missing.
 */
export async function uploadAvatarFile(
  rawFile: File,
  userId?: string | null
): Promise<AvatarUploadResult> {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];

  const lowerName = rawFile.name.toLowerCase();
  const hasValidExt = allowedExts.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = allowedMimes.includes(rawFile.type) || (rawFile.type === '' && hasValidExt);

  if (!hasValidMime || !hasValidExt) {
    return {
      url: null,
      storedInSupabase: false,
      error: 'Format foto tidak didukung. Gunakan JPG, PNG, atau WebP.',
    };
  }

  if (rawFile.size === 0) {
    return {
      url: null,
      storedInSupabase: false,
      error: 'File foto kosong. Silakan pilih gambar lain.',
    };
  }

  if (rawFile.size > MAX_AVATAR_SIZE_BYTES) {
    return {
      url: null,
      storedInSupabase: false,
      error: `Ukuran foto (${formatFileSize(rawFile.size)}) melebihi batas maksimal 2 MB.`,
    };
  }

  if (isSupabaseConfigured && supabase && userId) {
    const ext = lowerName.split('.').pop() || 'jpg';
    const objectPath = `${userId}/avatar-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(objectPath, rawFile, {
        cacheControl: '3600',
        contentType: rawFile.type || 'image/jpeg',
        upsert: true,
      });

    if (!uploadError) {
      const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(objectPath);
      return {
        url: data.publicUrl,
        storedInSupabase: true,
        error: null,
      };
    }

    try {
      const dataUrl = await readFileAsDataUrl(rawFile);
      return {
        url: dataUrl,
        storedInSupabase: false,
        error: null,
        notice:
          'Bucket Supabase Storage "avatars" belum aktif — foto profil ditampilkan sementara di browser ini.',
      };
    } catch {
      return {
        url: null,
        storedInSupabase: false,
        error: 'Gagal membaca foto profil. Silakan coba gambar lain.',
      };
    }
  }

  try {
    const dataUrl = await readFileAsDataUrl(rawFile);
    return {
      url: dataUrl,
      storedInSupabase: false,
      error: null,
    };
  } catch {
    return {
      url: null,
      storedInSupabase: false,
      error: 'Gagal membaca foto profil. Silakan coba gambar lain.',
    };
  }
}
