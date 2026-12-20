import { supabase, isSupabaseConfigured, isJwtExpiredError, notifyJwtExpired } from './supabase';
import type { PengajuanKegiatan, NotificationItem } from '../types';

export const PENGAJUAN_SYNC_TABLE = 'sikep_pengajuan_records';
export const NOTIFICATIONS_SYNC_TABLE = 'sikep_notifications';

export interface SyncResult<T> {
  data: T | null;
  error: string | null;
  missingTable?: boolean;
}

function classifySyncError(error: unknown): { message: string; missingTable: boolean } {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : '';
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  const lower = raw.toLowerCase();
  const missingTable =
    code === '42P01' ||
    code === 'PGRST205' ||
    lower.includes('does not exist') ||
    lower.includes('could not find the table') ||
    lower.includes('schema cache');

  if (missingTable) {
    return {
      missingTable: true,
      message:
        'Tabel sinkronisasi Supabase (sikep_pengajuan_records) belum dibuat. Jalankan SQL sinkronisasi di Supabase SQL Editor agar pengajuan mahasiswi langsung masuk ke Admin Eksternal & Sekretaris.',
    };
  }

  if (lower.includes('permission denied') || lower.includes('row-level security')) {
    return {
      missingTable: false,
      message:
        'Akses sinkronisasi ke Supabase ditolak (RLS/GRANT). Pastikan policy SQL untuk sikep_pengajuan_records sudah dijalankan.',
    };
  }

  if (isJwtExpiredError(error)) {
    notifyJwtExpired();
    return {
      missingTable: false,
      message: 'Sesi token (JWT) Anda telah berakhir. Mengarahkan ke halaman login...',
    };
  }

  return {
    missingTable: false,
    message: raw || 'Gagal menyinkronkan data dengan Supabase.',
  };
}

export async function fetchRemotePengajuan(): Promise<SyncResult<PengajuanKegiatan[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: null };
  }

  try {
    const { data, error } = await supabase
      .from(PENGAJUAN_SYNC_TABLE)
      .select('id, payload, updated_at')
      .order('updated_at', { ascending: false });

    if (error) {
      const info = classifySyncError(error);
      return { data: null, error: info.message, missingTable: info.missingTable };
    }

    const items = (data || [])
      .map((row) => row.payload as PengajuanKegiatan)
      .filter((item) => Boolean(item && item.id));

    return { data: items, error: null };
  } catch (err) {
    const info = classifySyncError(err);
    return { data: null, error: info.message, missingTable: info.missingTable };
  }
}

export async function upsertRemotePengajuan(
  item: PengajuanKegiatan,
  ownerId?: string | null
): Promise<SyncResult<null>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: null };
  }

  try {
    const memberNims = Array.from(
      new Set([
        item.pengaju.nim,
        ...(item.anggota || []).map((m) => m.nim),
      ].filter(Boolean))
    );

    const row: Record<string, unknown> = {
      id: item.id,
      owner_nim: item.pengaju.nim,
      member_nims: memberNims,
      status: item.status,
      payload: item,
      updated_at: new Date().toISOString(),
    };
    if (ownerId) {
      row.owner_id = ownerId;
    }

    const { error } = await supabase
      .from(PENGAJUAN_SYNC_TABLE)
      .upsert(row, { onConflict: 'id' });

    if (error) {
      const info = classifySyncError(error);
      return { data: null, error: info.message, missingTable: info.missingTable };
    }

    return { data: null, error: null };
  } catch (err) {
    const info = classifySyncError(err);
    return { data: null, error: info.message, missingTable: info.missingTable };
  }
}

/**
 * Updates an existing pengajuan row via SQL UPDATE (not UPSERT) so PostgreSQL
 * evaluates only the UPDATE RLS policy and preserves the original owner_id.
 * If the row does not exist remotely yet and fallbackOwnerId is supplied, inserts it.
 */
export async function updateRemotePengajuan(
  item: PengajuanKegiatan,
  fallbackOwnerId?: string | null
): Promise<SyncResult<null>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: null };
  }

  try {
    const memberNims = Array.from(
      new Set([
        item.pengaju.nim,
        ...(item.anggota || []).map((m) => m.nim),
      ].filter(Boolean))
    );

    const updateFields = {
      owner_nim: item.pengaju.nim,
      member_nims: memberNims,
      status: item.status,
      payload: item,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from(PENGAJUAN_SYNC_TABLE)
      .update(updateFields)
      .eq('id', item.id)
      .select('id');

    if (error) {
      const info = classifySyncError(error);
      return { data: null, error: info.message, missingTable: info.missingTable };
    }

    // Row was never inserted remotely yet — insert it with owner_id
    if ((!data || data.length === 0) && fallbackOwnerId) {
      return upsertRemotePengajuan(item, fallbackOwnerId);
    }

    return { data: null, error: null };
  } catch (err) {
    const info = classifySyncError(err);
    return { data: null, error: info.message, missingTable: info.missingTable };
  }
}

export async function fetchRemoteNotifications(): Promise<SyncResult<NotificationItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: null };
  }

  try {
    const { data, error } = await supabase
      .from(NOTIFICATIONS_SYNC_TABLE)
      .select('id, payload, read, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      const info = classifySyncError(error);
      return { data: null, error: info.message, missingTable: info.missingTable };
    }

    const items = (data || [])
      .map((row) => {
        const notif = row.payload as NotificationItem;
        if (!notif || !notif.id) return null;
        return { ...notif, read: Boolean(row.read ?? notif.read) };
      })
      .filter((item): item is NotificationItem => item !== null);

    return { data: items, error: null };
  } catch (err) {
    const info = classifySyncError(err);
    return { data: null, error: info.message, missingTable: info.missingTable };
  }
}

export async function insertRemoteNotification(
  notif: NotificationItem
): Promise<SyncResult<null>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: null };
  }

  try {
    const { error } = await supabase.from(NOTIFICATIONS_SYNC_TABLE).upsert(
      {
        id: notif.id,
        target_role: notif.targetRole,
        target_nim: notif.targetNim || null,
        read: notif.read,
        payload: notif,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      const info = classifySyncError(error);
      return { data: null, error: info.message, missingTable: info.missingTable };
    }

    return { data: null, error: null };
  } catch (err) {
    const info = classifySyncError(err);
    return { data: null, error: info.message, missingTable: info.missingTable };
  }
}

export async function markRemoteNotificationRead(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    await supabase
      .from(NOTIFICATIONS_SYNC_TABLE)
      .update({ read: true })
      .eq('id', id);
  } catch {
    // ignore transient error
  }
}

export function subscribeSikepRealtime(
  onPengajuanChange: () => void,
  onNotificationChange: () => void
): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }

  const channel = supabase
    .channel('sikep-live-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: PENGAJUAN_SYNC_TABLE },
      () => onPengajuanChange()
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: NOTIFICATIONS_SYNC_TABLE },
      () => onNotificationChange()
    )
    .subscribe();

  return () => {
    supabase?.removeChannel(channel);
  };
}
