import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured, mapSupabaseAuthError } from '../lib/supabase';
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DEMO_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });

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
  }, []);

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
  }, [fetchProfile]);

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
      return { error: null };
    } catch (err) {
      return { error: mapSupabaseAuthError(err) };
    }
  };

  const signOut = async () => {
    if (supabase && session) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setProfileError(null);
    setIsDemoMode(false);
    try {
      localStorage.removeItem(DEMO_MODE_KEY);
    } catch {
      // ignore
    }
  };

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
