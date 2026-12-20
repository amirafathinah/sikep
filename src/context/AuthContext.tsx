import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  supabase,
  isSupabaseConfigured,
  mapSupabaseAuthError,
  isJwtExpiredError,
  onJwtExpired,
} from '../lib/supabase';
import type { UserRole, KategoriMahasiswa } from '../types';

export interface UserProfile {
  id: string;
  email: string;
  nim: string | null;
  nama: string;
  prodi: string | null;
  semester: number | null;
  kategori: KategoriMahasiswa | null;
  kamar: string | null;
  dosen_pembimbing: string | null;
  telegram_id: string | null;
  avatar_url: string | null;
  role: UserRole;
}

export interface RegisterPayload {
  email: string;
  password: string;
  nama: string;
  nim: string;
  prodi: string;
  semester: number;
}

export interface UpdateProfilePayload {
  nama: string;
  prodi: string;
  semester: number;
  kategori: KategoriMahasiswa;
  kamar: string;
  dosenPembimbing: string;
  telegramId: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  profileError: string | null;
  loading: boolean;
  isSupabaseConfigured: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  sessionIdleMinutes: number;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (payload: RegisterPayload) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  refreshProfile: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<{ error: string | null }>;
  updateAvatarUrl: (avatarUrl: string | null) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_MODE_KEY = 'SIKEP_DEMO_MODE';
const LAST_ACTIVITY_KEY = 'SIKEP_LAST_ACTIVITY_AT';

const parsedIdleMinutes = Number(import.meta.env.VITE_SESSION_IDLE_MINUTES);
const SESSION_IDLE_MINUTES =
  Number.isFinite(parsedIdleMinutes) && parsedIdleMinutes >= 1
    ? Math.floor(parsedIdleMinutes)
    : 30;
const SESSION_IDLE_MS = SESSION_IDLE_MINUTES * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 15 * 1000;
const SESSION_CHECK_INTERVAL_MS = 30 * 1000;

function readLastActivity(): number {
  try {
    const raw = localStorage.getItem(LAST_ACTIVITY_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : Date.now();
  } catch {
    return Date.now();
  }
}

function writeLastActivity(ts: number): void {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(ts));
  } catch {
    // ignore
  }
}

function clearLastActivity(): void {
  try {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DEMO_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const isExpiringRef = useRef<boolean>(false);
  const lastWriteRef = useRef<number>(0);
  const sessionRef = useRef<Session | null>(null);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  const signOut = useCallback(async (expiredReason?: string) => {
    const activeSession = sessionRef.current;
    if (supabase && (activeSession || expiredReason)) {
      try {
        await supabase.auth.signOut(expiredReason ? { scope: 'local' } : undefined);
      } catch {
        // Pastikan state lokal tetap dibersihkan meski server menolak token kedaluwarsa
      }
    }
    sessionRef.current = null;
    setSession(null);
    setUser(null);
    setProfile(null);
    setProfileError(null);
    setIsDemoMode(false);
    setSessionExpiredMessage(expiredReason ?? null);
    clearLastActivity();
    try {
      localStorage.removeItem(DEMO_MODE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const triggerExpiredSignOut = useCallback(
    async (reason: string) => {
      if (isExpiringRef.current) return;
      isExpiringRef.current = true;
      try {
        await signOut(reason);
      } finally {
        isExpiringRef.current = false;
      }
    },
    [signOut]
  );

  // Tangkap error JWT expired dari layer sinkronisasi/data mana pun
  useEffect(() => {
    return onJwtExpired(() => {
      void triggerExpiredSignOut('Sesi token (JWT) Anda telah berakhir. Silakan masuk kembali.');
    });
  }, [triggerExpiredSignOut]);

  const fetchProfile = useCallback(async (userId: string) => {
    if (!supabase) return null;

    setProfileError(null);
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        id,
        email,
        nim,
        nama,
        semester,
        kategori,
        kamar,
        dosen_pembimbing,
        telegram_id,
        avatar_url,
        role,
        program_studi ( nama )
      `)
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      if (isJwtExpiredError(error)) {
        await triggerExpiredSignOut('Sesi token (JWT) Anda telah berakhir. Silakan masuk kembali.');
        return null;
      }
      setProfile(null);
      setProfileError(mapSupabaseAuthError(error));
      return null;
    }

    if (!data) {
      setProfile(null);
      setProfileError(
        'Data profil akun ini belum ditemukan di tabel public.profiles. Pastikan trigger handle_new_user aktif atau tambahkan baris profil akun Anda di Supabase.'
      );
      return null;
    }

    const prodiRelation = data.program_studi as unknown as { nama: string } | { nama: string }[] | null;
    const prodiNama = Array.isArray(prodiRelation)
      ? prodiRelation[0]?.nama ?? null
      : prodiRelation?.nama ?? null;

    const loadedProfile: UserProfile = {
      id: data.id,
      email: data.email,
      nim: data.nim,
      nama: data.nama,
      prodi: prodiNama,
      semester: data.semester,
      kategori: data.kategori as KategoriMahasiswa | null,
      kamar: data.kamar,
      dosen_pembimbing: data.dosen_pembimbing,
      telegram_id: data.telegram_id,
      avatar_url: data.avatar_url,
      role: (data.role as UserRole) || 'mahasiswa',
    };

    setProfile(loadedProfile);
    return loadedProfile;
  }, [triggerExpiredSignOut]);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  }, [user, fetchProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const initSession = async () => {
      try {
        const { data: { session: initialSession } } = await supabase!.auth.getSession();
        if (!isMounted) return;

        if (initialSession?.user) {
          const now = Date.now();
          const lastActivityRaw = localStorage.getItem(LAST_ACTIVITY_KEY);
          const isIdleExpired =
            Boolean(lastActivityRaw) && now - readLastActivity() >= SESSION_IDLE_MS;

          if (isIdleExpired) {
            await triggerExpiredSignOut(
              `Sesi Anda telah berakhir karena tidak ada aktivitas selama ${SESSION_IDLE_MINUTES} menit. Silakan masuk kembali.`
            );
            return;
          }

          if (initialSession.expires_at && initialSession.expires_at * 1000 <= now) {
            await triggerExpiredSignOut('Sesi token (JWT) Anda telah berakhir. Silakan masuk kembali.');
            return;
          }
        }

        setSession(initialSession);
        setUser(initialSession?.user ?? null);
        if (initialSession?.user) {
          setIsDemoMode(false);
          try {
            localStorage.removeItem(DEMO_MODE_KEY);
          } catch {
            // ignore
          }
          if (window.location.hash.includes('access_token=')) {
            window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
          }
          await fetchProfile(initialSession.user.id);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, newSession) => {
        if (!isMounted) return;
        setSession(newSession);
        setUser(newSession?.user ?? null);
        if (newSession?.user) {
          setIsDemoMode(false);
          try {
            localStorage.removeItem(DEMO_MODE_KEY);
          } catch {
            // ignore
          }
          if (window.location.hash.includes('access_token=')) {
            window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
          }
          await fetchProfile(newSession.user.id);
        } else {
          setProfile(null);
          setProfileError(null);
        }
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile, triggerExpiredSignOut]);

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      return {
        error: 'Supabase belum dikonfigurasi. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terlebih dahulu.',
      };
    }
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) {
        return { error: mapSupabaseAuthError(error) };
      }
      setSessionExpiredMessage(null);
      writeLastActivity(Date.now());
      return { error: null };
    } catch (err) {
      return { error: mapSupabaseAuthError(err) };
    }
  };

  const signUp = async (payload: RegisterPayload) => {
    if (!supabase) {
      return {
        error: 'Supabase belum dikonfigurasi. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terlebih dahulu.',
        needsEmailConfirmation: false,
      };
    }
    try {
      const { data, error } = await supabase.auth.signUp({
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            nama: payload.nama.trim(),
            nim: payload.nim.trim(),
            prodi: payload.prodi,
            semester: String(payload.semester),
          },
        },
      });
      if (error) {
        return { error: mapSupabaseAuthError(error), needsEmailConfirmation: false };
      }
      const needsEmailConfirmation = !data.session;
      return { error: null, needsEmailConfirmation };
    } catch (err) {
      return { error: mapSupabaseAuthError(err), needsEmailConfirmation: false };
    }
  };

  const signInWithGoogle = async () => {
    if (!supabase) {
      return {
        error: 'Supabase belum dikonfigurasi. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terlebih dahulu.',
      };
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) {
        return { error: mapSupabaseAuthError(error) };
      }
      setSessionExpiredMessage(null);
      writeLastActivity(Date.now());
      return { error: null };
    } catch (err) {
      return { error: mapSupabaseAuthError(err) };
    }
  };

  // Pantau batas waktu JWT (exp) dan batas waktu tidak aktif (idle timeout)
  useEffect(() => {
    if (!user || !session) return;

    // Pastikan timestamp awal selalu ada saat sesi aktif dimulai
    if (!localStorage.getItem(LAST_ACTIVITY_KEY)) {
      const now = Date.now();
      writeLastActivity(now);
      lastWriteRef.current = now;
    }

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastWriteRef.current < ACTIVITY_THROTTLE_MS) return;
      lastWriteRef.current = now;
      writeLastActivity(now);
    };

    const enforceSessionTimeout = async () => {
      const now = Date.now();
      const lastActivity = readLastActivity();
      if (now - lastActivity >= SESSION_IDLE_MS) {
        await triggerExpiredSignOut(
          `Sesi Anda telah berakhir karena tidak ada aktivitas selama ${SESSION_IDLE_MINUTES} menit. Silakan masuk kembali.`
        );
        return;
      }

      if (session.expires_at && session.expires_at * 1000 <= now) {
        if (!supabase) return;
        const { data } = await supabase.auth.getSession();
        const freshSession = data.session;
        if (!freshSession || (freshSession.expires_at && freshSession.expires_at * 1000 <= Date.now())) {
          await triggerExpiredSignOut('Sesi token (JWT) Anda telah berakhir. Silakan masuk kembali.');
        }
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'pointerdown',
      'keydown',
      'scroll',
      'mousemove',
      'touchstart',
    ];
    activityEvents.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void enforceSessionTimeout();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const timer = window.setInterval(() => {
      void enforceSessionTimeout();
    }, SESSION_CHECK_INTERVAL_MS);

    void enforceSessionTimeout();

    return () => {
      activityEvents.forEach((evt) => window.removeEventListener(evt, recordActivity));
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(timer);
    };
  }, [user, session, triggerExpiredSignOut]);

  const enterDemoMode = () => {
    setIsDemoMode(true);
    try {
      localStorage.setItem(DEMO_MODE_KEY, 'true');
    } catch {
      // ignore
    }
  };

  const exitDemoMode = () => {
    setIsDemoMode(false);
    try {
      localStorage.removeItem(DEMO_MODE_KEY);
    } catch {
      // ignore
    }
  };

  const updateProfile = async (payload: UpdateProfilePayload): Promise<{ error: string | null }> => {
    if (!supabase || !user) {
      return { error: null };
    }

    try {
      let prodiId: string | null = null;
      if (payload.prodi.trim()) {
        const { data: prodiRow } = await supabase
          .from('program_studi')
          .select('id')
          .eq('nama', payload.prodi.trim())
          .maybeSingle();
        prodiId = prodiRow?.id ?? null;
      }

      const updateFields: Record<string, unknown> = {
        nama: payload.nama.trim(),
        semester: payload.semester,
        kategori: payload.kategori,
        kamar: payload.kamar.trim() || null,
        dosen_pembimbing: payload.dosenPembimbing.trim() || null,
        telegram_id: payload.telegramId.trim() || null,
      };
      if (prodiId) {
        updateFields.prodi_id = prodiId;
      }

      const { error } = await supabase
        .from('profiles')
        .update(updateFields)
        .eq('id', user.id);

      if (error) {
        return { error: mapSupabaseAuthError(error) };
      }

      await fetchProfile(user.id);
      return { error: null };
    } catch (err) {
      return { error: mapSupabaseAuthError(err) };
    }
  };

  const updateAvatarUrl = async (avatarUrl: string | null): Promise<{ error: string | null }> => {
    if (!supabase || !user) {
      return { error: null };
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', user.id);

      if (error) {
        return { error: mapSupabaseAuthError(error) };
      }

      await fetchProfile(user.id);
      return { error: null };
    } catch (err) {
      return { error: mapSupabaseAuthError(err) };
    }
  };

  const isAuthenticated = Boolean(user && session);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        profileError,
        loading,
        isSupabaseConfigured,
        isAuthenticated,
        isDemoMode,
        sessionIdleMinutes: SESSION_IDLE_MINUTES,
        sessionExpiredMessage,
        clearSessionExpiredMessage,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        enterDemoMode,
        exitDemoMode,
        refreshProfile,
        updateProfile,
        updateAvatarUrl,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
