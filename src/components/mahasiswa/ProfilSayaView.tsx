import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { uploadAvatarFile } from '../../lib/storage';
import {
  type KategoriMahasiswa,
  KATEGORI_CODES,
  KATEGORI_LABELS,
} from '../../types';
import {
  Users,
  Award,
  Pencil,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  LogOut,
  Camera,
  Trash2,
} from 'lucide-react';

const KATEGORI_OPTIONS: KategoriMahasiswa[] = ['CR', 'CG 1', 'CG 2', 'CG 3', 'CG 4'];

interface ProfilSayaViewProps {
  onRequestLogout?: () => void;
}

export const ProfilSayaView: React.FC<ProfilSayaViewProps> = ({ onRequestLogout }) => {
  const { currentStudent, setCurrentStudent, prodiList, pengajuanList } = useApp();
  const { user, isAuthenticated, updateProfile, updateAvatarUrl } = useAuth();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    nama: currentStudent.nama,
    prodi: currentStudent.prodi,
    semester: currentStudent.semester,
    kategori: currentStudent.kategori,
    kamar: currentStudent.kamar,
    dosenPembimbing: currentStudent.dosenPembimbing,
    telegramId: currentStudent.telegramId,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});

  useEffect(() => {
    if (!isEditing) {
      setForm({
        nama: currentStudent.nama,
        prodi: currentStudent.prodi,
        semester: currentStudent.semester,
        kategori: currentStudent.kategori,
        kamar: currentStudent.kamar,
        dosenPembimbing: currentStudent.dosenPembimbing,
        telegramId: currentStudent.telegramId,
      });
    }
  }, [currentStudent, isEditing]);

  const activitiesCount = pengajuanList.filter(
    (p) =>
      p.pengaju.nim === currentStudent.nim ||
      p.anggota.some((m) => m.nim === currentStudent.nim)
  ).length;

  const prestasiCount = pengajuanList.filter(
    (p) =>
      (p.pengaju.nim === currentStudent.nim ||
        p.anggota.some((m) => m.nim === currentStudent.nim)) &&
      p.laporan?.status === 'disetujui'
  ).length;

  const handleOpenEdit = () => {
    setFeedback(null);
    setErrors({});
    setForm({
      nama: currentStudent.nama,
      prodi: currentStudent.prodi,
      semester: currentStudent.semester,
      kategori: currentStudent.kategori,
      kamar: currentStudent.kamar,
      dosenPembimbing: currentStudent.dosenPembimbing,
      telegramId: currentStudent.telegramId,
    });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setErrors({});
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof typeof form, string>> = {};
    if (form.nama.trim().length < 3) {
      nextErrors.nama = 'Nama lengkap minimal 3 karakter.';
    }
    if (!form.prodi.trim()) {
      nextErrors.prodi = 'Pilih program studi.';
    }
    if (!Number.isInteger(form.semester) || form.semester < 1 || form.semester > 14) {
      nextErrors.semester = 'Semester harus berupa angka antara 1 sampai 14.';
    }
    if (form.telegramId.trim() && form.telegramId.trim() !== '-' && /\s/.test(form.telegramId.trim())) {
      nextErrors.telegramId = 'ID Telegram tidak boleh mengandung spasi.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!validate()) return;

    const cleanTelegram = form.telegramId.trim();
    const normalizedTelegram =
      !cleanTelegram || cleanTelegram === '-'
        ? '-'
        : cleanTelegram.startsWith('@')
        ? cleanTelegram
        : `@${cleanTelegram}`;

    setIsSaving(true);
    try {
      if (isAuthenticated) {
        const { error } = await updateProfile({
          nama: form.nama.trim(),
          prodi: form.prodi.trim(),
          semester: form.semester,
          kategori: form.kategori,
          kamar: form.kamar.trim() || '-',
          dosenPembimbing: form.dosenPembimbing.trim() || '-',
          telegramId: normalizedTelegram === '-' ? '' : normalizedTelegram,
        });

        if (error) {
          setFeedback({ type: 'error', text: error });
          return;
        }
      }

      setCurrentStudent({
        ...currentStudent,
        nama: form.nama.trim(),
        prodi: form.prodi.trim(),
        semester: form.semester,
        kategori: form.kategori,
        kamar: form.kamar.trim() || '-',
        dosenPembimbing: form.dosenPembimbing.trim() || '-',
        telegramId: normalizedTelegram,
      });

      setIsEditing(false);
      setFeedback({
        type: 'success',
        text: isAuthenticated
          ? 'Profil berhasil diperbarui dan tersimpan ke database.'
          : 'Profil berhasil diperbarui.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setFeedback(null);
    setIsUploadingAvatar(true);
    try {
      const result = await uploadAvatarFile(file, user?.id);
      if (result.error || !result.url) {
        setFeedback({ type: 'error', text: result.error || 'Gagal mengunggah foto profil.' });
        return;
      }

      if (isAuthenticated && result.storedInSupabase) {
        const { error } = await updateAvatarUrl(result.url);
        if (error) {
          setFeedback({ type: 'error', text: error });
          return;
        }
      }

      setCurrentStudent({ ...currentStudent, avatar: result.url });
      setFeedback({
        type: 'success',
        text: result.notice
          ? result.notice
          : result.storedInSupabase
          ? 'Foto profil berhasil diperbarui dan tersimpan ke Supabase.'
          : 'Foto profil berhasil diperbarui.',
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setFeedback(null);
    setIsUploadingAvatar(true);
    try {
      if (isAuthenticated) {
        const { error } = await updateAvatarUrl(null);
        if (error) {
          setFeedback({ type: 'error', text: error });
          return;
        }
      }
      setCurrentStudent({ ...currentStudent, avatar: undefined });
      setFeedback({ type: 'success', text: 'Foto profil berhasil dihapus.' });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`flex items-start gap-2.5 px-4 py-3 rounded-xl border text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <span className="flex-1">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current opacity-60 hover:opacity-100"
            aria-label="Tutup pesan"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Profile Card Header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="h-32 bg-[#0E5A7F] relative">
          <div className="absolute -bottom-10 left-6 flex items-end gap-2">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full border-4 border-white bg-[#16A3B2] text-white flex items-center justify-center font-bold text-2xl shadow-md overflow-hidden">
                {currentStudent.avatar ? (
                  <img
                    src={currentStudent.avatar}
                    alt={`Foto profil ${currentStudent.nama}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  currentStudent.nama.charAt(0).toUpperCase()
                )}
              </div>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarSelected}
                className="hidden"
              />

              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
                title="Ubah foto profil (JPG/PNG/WebP, maks. 2 MB)"
                aria-label="Ubah foto profil"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#0E5A7F] hover:bg-[#0A4665] text-white border-2 border-white shadow-sm flex items-center justify-center transition-colors disabled:opacity-60"
              >
                {isUploadingAvatar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {currentStudent.avatar && (
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={handleRemoveAvatar}
                title="Hapus foto profil"
                className="mb-1 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/95 hover:bg-rose-50 text-rose-600 border border-slate-200 text-[10px] font-semibold shadow-2xs transition-colors disabled:opacity-60"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus PP</span>
              </button>
            )}
          </div>
        </div>

        <div className="pt-12 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">
                  {currentStudent.nama}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EBF7F9] text-[#0E5A7F] border border-[#16A3B2]/30">
                  {KATEGORI_CODES[currentStudent.kategori]} · {KATEGORI_LABELS[currentStudent.kategori]}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                NIM: {currentStudent.nim} · {currentStudent.prodi}
              </p>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={handleOpenEdit}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold transition-colors shrink-0"
              >
                <Pencil className="w-3.5 h-3.5 text-[#6CE0E8]" />
                <span>Edit Profil</span>
              </button>
            )}
          </div>

          {/* View Mode vs Edit Mode */}
          {!isEditing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-slate-400 font-semibold text-[10px] uppercase">Program Studi</span>
                <p className="font-bold text-slate-800 text-sm">{currentStudent.prodi}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-slate-400 font-semibold text-[10px] uppercase">Semester Aktif</span>
                <p className="font-bold text-slate-800 text-sm">Semester {currentStudent.semester}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-slate-400 font-semibold text-[10px] uppercase">Kamar Asrama</span>
                <p className="font-bold text-slate-800 text-sm">{currentStudent.kamar}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-slate-400 font-semibold text-[10px] uppercase">Dosen Pembimbing Akademik</span>
                <p className="font-bold text-slate-800 text-sm">{currentStudent.dosenPembimbing}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-slate-400 font-semibold text-[10px] uppercase">ID Telegram</span>
                <p className="font-mono font-bold text-[#16A3B2] text-sm">{currentStudent.telegramId}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg space-y-1">
                <span className="text-slate-400 font-semibold text-[10px] uppercase">Email Mahasiswa</span>
                <p className="font-mono font-medium text-slate-800 text-sm break-all">{currentStudent.email}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 pt-6 border-t border-slate-100 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profil-nama" className="block font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="profil-nama"
                    type="text"
                    value={form.nama}
                    onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-lg border bg-white focus:outline-none focus:ring-2 ${
                      errors.nama
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-[#16A3B2] focus:ring-[#16A3B2]/20'
                    }`}
                  />
                  {errors.nama && <p className="text-[11px] text-rose-600 mt-1">{errors.nama}</p>}
                </div>

                <div>
                  <label htmlFor="profil-prodi" className="block font-semibold text-slate-700 mb-1.5">
                    Program Studi <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="profil-prodi"
                    value={form.prodi}
                    onChange={(e) => setForm((prev) => ({ ...prev, prodi: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#16A3B2] focus:ring-2 focus:ring-[#16A3B2]/20"
                  >
                    {prodiList.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  {errors.prodi && <p className="text-[11px] text-rose-600 mt-1">{errors.prodi}</p>}
                </div>

                <div>
                  <label htmlFor="profil-semester" className="block font-semibold text-slate-700 mb-1.5">
                    Semester Aktif <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="profil-semester"
                    type="number"
                    min={1}
                    max={14}
                    value={form.semester}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, semester: Number(e.target.value) || 1 }))
                    }
                    className={`w-full px-3 py-2 rounded-lg border bg-white focus:outline-none focus:ring-2 ${
                      errors.semester
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-[#16A3B2] focus:ring-[#16A3B2]/20'
                    }`}
                  />
                  {errors.semester && (
                    <p className="text-[11px] text-rose-600 mt-1">{errors.semester}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="profil-kategori" className="block font-semibold text-slate-700 mb-1.5">
                    Kategori Mahasiswi
                  </label>
                  <select
                    id="profil-kategori"
                    value={form.kategori}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        kategori: e.target.value as KategoriMahasiswa,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#16A3B2] focus:ring-2 focus:ring-[#16A3B2]/20"
                  >
                    {KATEGORI_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {KATEGORI_CODES[k]} ({KATEGORI_LABELS[k]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="profil-kamar" className="block font-semibold text-slate-700 mb-1.5">
                    Kamar Asrama
                  </label>
                  <input
                    id="profil-kamar"
                    type="text"
                    value={form.kamar}
                    onChange={(e) => setForm((prev) => ({ ...prev, kamar: e.target.value }))}
                    placeholder="Contoh: Syiria 204"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#16A3B2] focus:ring-2 focus:ring-[#16A3B2]/20"
                  />
                </div>

                <div>
                  <label htmlFor="profil-dosen" className="block font-semibold text-slate-700 mb-1.5">
                    Dosen Pembimbing Akademik
                  </label>
                  <input
                    id="profil-dosen"
                    type="text"
                    value={form.dosenPembimbing}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, dosenPembimbing: e.target.value }))
                    }
                    placeholder="Nama dosen pembimbing"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#16A3B2] focus:ring-2 focus:ring-[#16A3B2]/20"
                  />
                </div>

                <div>
                  <label htmlFor="profil-telegram" className="block font-semibold text-slate-700 mb-1.5">
                    ID Telegram
                  </label>
                  <input
                    id="profil-telegram"
                    type="text"
                    value={form.telegramId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, telegramId: e.target.value }))
                    }
                    placeholder="@username_telegram"
                    className={`w-full px-3 py-2 rounded-lg border bg-white font-mono focus:outline-none focus:ring-2 ${
                      errors.telegramId
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-[#16A3B2] focus:ring-[#16A3B2]/20'
                    }`}
                  />
                  {errors.telegramId && (
                    <p className="text-[11px] text-rose-600 mt-1">{errors.telegramId}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-400 mb-1.5">
                    NIM & Email (Tidak Dapat Diubah)
                  </label>
                  <div className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 font-mono truncate">
                    {currentStudent.nim} · {currentStudent.email}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E5A7F] hover:bg-[#0A4665] disabled:opacity-60 text-white font-semibold transition-colors"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5 text-[#6CE0E8]" />
                      <span>Simpan Perubahan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-600 font-medium">Partisipasi Kegiatan</span>
                <p className="text-2xl font-bold text-[#0E5A7F] font-mono tabular-nums">{activitiesCount}</p>
              </div>
              <Users className="w-6 h-6 text-[#16A3B2]" />
            </div>

            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-600 font-medium">Prestasi Tervalidasi</span>
                <p className="text-2xl font-bold text-emerald-800 font-mono tabular-nums">{prestasiCount}</p>
              </div>
              <Award className="w-6 h-6 text-emerald-600" />
            </div>
          </div>

          {onRequestLogout && (
            <div className="mt-6 pt-5 border-t border-[#DDE9EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0E5A7F]">Sesi Akun</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Keluar dari akun SIKEP Anda pada perangkat ini.
                </p>
              </div>
              <button
                type="button"
                onClick={onRequestLogout}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar Akun</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
