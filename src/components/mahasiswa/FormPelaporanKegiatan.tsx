import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { FileUploadField } from '../common/FileUploadField';
import {
  FileCheck2,
  Calendar,
  Globe,
  Upload,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
  Award,
} from 'lucide-react';
import { DokumenFile } from '../../types';

export const FormPelaporanKegiatan: React.FC = () => {
  const {
    pengajuanList,
    currentStudent,
    selectedPengajuanForLapor,
    setSelectedPengajuanForLapor,
    submitLaporan,
    setActiveTab,
  } = useApp();
  const { user } = useAuth();

  // Find activities belonging to current student that are eligible for reporting
  const eligibleActivities = pengajuanList.filter(
    (p) =>
      p.status === 'disetujui' &&
      (p.pengaju.nim === currentStudent.nim ||
        p.anggota.some((m) => m.nim === currentStudent.nim)) &&
      (!p.laporan || p.laporan.status === 'belum_melapor' || p.laporan.status === 'perlu_revisi')
  );

  const [selectedId, setSelectedId] = useState<string>(
    selectedPengajuanForLapor || eligibleActivities[0]?.id || ''
  );

  useEffect(() => {
    if (selectedPengajuanForLapor) {
      setSelectedId(selectedPengajuanForLapor);
    } else if (eligibleActivities.length > 0 && !eligibleActivities.some((k) => k.id === selectedId)) {
      setSelectedId(eligibleActivities[0].id);
    } else if (eligibleActivities.length === 0 && selectedId) {
      setSelectedId('');
    }
  }, [selectedPengajuanForLapor, eligibleActivities, selectedId]);

  const activeKegiatan = eligibleActivities.find((p) => p.id === selectedId);

  // Form State
  const [pelaksanaan, setPelaksanaan] = useState<'Daring/Online' | 'Luring/Onsite'>('Luring/Onsite');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [prestasiCapaian, setPrestasiCapaian] = useState('');
  const [urlLamanPenyelenggara, setUrlLamanPenyelenggara] = useState('');

  // Berkas laporan asli (PDF / Foto)
  const [suratIzinPenyelenggara, setSuratIzinPenyelenggara] = useState<DokumenFile | null>(null);
  const [scanLpj, setScanLpj] = useState<DokumenFile | null>(null);
  const [fotoUpp, setFotoUpp] = useState<DokumenFile | null>(null);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (activeKegiatan) {
      setTanggalMulai(activeKegiatan.tanggalMulai);
      setTanggalSelesai(activeKegiatan.tanggalSelesai);
      setUrlLamanPenyelenggara(activeKegiatan.laporan?.urlLamanPenyelenggara || '');
      setPrestasiCapaian(activeKegiatan.laporan?.prestasiCapaian || '');
    } else {
      setTanggalMulai('');
      setTanggalSelesai('');
      setUrlLamanPenyelenggara('');
      setPrestasiCapaian('');
    }
  }, [activeKegiatan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedId || !activeKegiatan) {
      setErrorMsg('Pilih kegiatan yang akan dilaporkan.');
      return;
    }
    if (!urlLamanPenyelenggara.trim()) {
      setErrorMsg('Harap masukkan URL laman resmi penyelenggara / pengumuman hasil.');
      return;
    }
    if (!suratIzinPenyelenggara || !scanLpj || !fotoUpp) {
      setErrorMsg('Harap unggah seluruh 3 berkas laporan (PDF / foto dokumentasi UPP).');
      return;
    }

    submitLaporan(selectedId, {
      pelaksanaan,
      tanggalMulai,
      tanggalSelesai,
      prestasiCapaian,
      suratIzinPenyelenggara,
      scanLpj,
      fotoUpp,
      urlLamanPenyelenggara,
    });

    setSuccessMsg(true);
    setTimeout(() => {
      setSelectedPengajuanForLapor(null);
      setActiveTab('riwayat');
    }, 1300);
  };

  if (!activeKegiatan) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center max-w-2xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#EBF7F9] text-[#0E5A7F] flex items-center justify-center mx-auto">
          <FileCheck2 className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-slate-900 text-lg">
          Belum Ada Kegiatan untuk Dilaporkan
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          Anda belum memiliki kegiatan yang berstatus disetujui dan siap dilaporkan. Ajukan kegiatan terlebih dahulu, lalu tunggu persetujuan Bagian PSDM Eksternal DEMA.
        </p>
        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <button
            onClick={() => setActiveTab('ajukan')}
            className="px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg"
          >
            Ajukan Kegiatan
          </button>
          <button
            onClick={() => setActiveTab('riwayat')}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
          >
            Lihat Riwayat Pengajuan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 uppercase">
            Administrasi Pasca Kegiatan
          </span>
          <span className="text-xs text-slate-500">Penerbitan Bukti AKPAM</span>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mt-1">
          Formulir Pelaporan Kegiatan Eksternal (LPJ & UPP)
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Ketua tim cukup mengisi 1 laporan untuk seluruh anggota kegiatan. Setelah disetujui Admin Eksternal, bukti AKPAM otomatis terbit untuk masing-masing peserta.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-bold text-sm">Laporan Berhasil Dikirim ke Bagian Eksternal!</p>
            <p className="text-xs text-emerald-700">
              Admin Eksternal DEMA akan memeriksa berkas LPJ dan UPP. Anda akan segera menerima Bukti Pelaporan AKPAM resmi.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 p-4 rounded-xl flex items-center gap-3 text-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Box Kegiatan Otomatis */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            <label className="block text-slate-700 font-bold text-xs mb-1">
              Pilih Kegiatan yang Akan Dilaporkan:
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 bg-white"
            >
              {eligibleActivities.map((k) => (
                <option key={k.id} value={k.id}>
                  [{k.noRegistrasi}] {k.namaKegiatan}
                </option>
              ))}
            </select>
          </div>

          <div className="p-5 space-y-4 text-xs">
            {/* Auto-filled details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Nama Kegiatan
                </span>
                <span className="font-bold text-slate-900">{activeKegiatan.namaKegiatan}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Kategori & Tingkat
                </span>
                <span className="font-medium text-[#16A3B2]">
                  {activeKegiatan.kategoriKegiatan} · {activeKegiatan.tingkatKegiatan}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Instansi Penyelenggara
                </span>
                <span className="font-medium text-slate-800">
                  {activeKegiatan.instansiPenyelenggara}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Peserta yang Menerima Bukti AKPAM ({activeKegiatan.anggota.length} Orang)
                </span>
                <span className="font-medium text-slate-800 truncate block">
                  {activeKegiatan.anggota.map((m) => m.nama).join(', ')}
                </span>
              </div>
            </div>

            {/* Pelaksanaan & Tanggal */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Bentuk Pelaksanaan
                </label>
                <select
                  value={pelaksanaan}
                  onChange={(e) => setPelaksanaan(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] bg-white font-medium"
                >
                  <option value="Luring/Onsite">Luring / Onsite (Tatap Muka)</option>
                  <option value="Daring/Online">Daring / Online</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Tanggal Mulai</label>
                <input
                  type="date"
                  value={tanggalMulai}
                  onChange={(e) => setTanggalMulai(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Tanggal Selesai</label>
                <input
                  type="date"
                  value={tanggalSelesai}
                  onChange={(e) => setTanggalSelesai(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                  required
                />
              </div>
            </div>

            {/* Prestasi Capaian */}
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Capaian / Prestasi yang Diraih (Opsional)
              </label>
              <input
                type="text"
                value={prestasiCapaian}
                onChange={(e) => setPrestasiCapaian(e.target.value)}
                placeholder="cth: Juara 1 Tingkat Nasional / Finalis / Best Speaker / Peserta Terpilih"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
              />
            </div>

            {/* URL Penyelenggara */}
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                URL Laman Resmi / Berita Publikasi Penyelenggara
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="url"
                  value={urlLamanPenyelenggara}
                  onChange={(e) => setUrlLamanPenyelenggara(e.target.value)}
                  placeholder="https://penyelenggara.ac.id/pengumuman-juara"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                  required
                />
              </div>
            </div>

            {/* Berkas Laporan */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <span className="font-bold text-slate-800 block">
                Berkas Pertanggungjawaban & Dokumentasi
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FileUploadField
                  label="1. Surat Keterangan"
                  description="Surat / sertifikat penyelenggara (PDF)"
                  value={suratIzinPenyelenggara}
                  onChange={setSuratIzinPenyelenggara}
                  folder="laporan"
                  userId={user?.id}
                />

                <FileUploadField
                  label="2. Pindaian LPJ Lengkap"
                  description="Laporan pertanggungjawaban (PDF)"
                  value={scanLpj}
                  onChange={setScanLpj}
                  folder="laporan"
                  userId={user?.id}
                />

                <FileUploadField
                  label="3. Foto Penyerahan / UPP"
                  description="Dokumentasi foto atau PDF"
                  value={fotoUpp}
                  onChange={setFotoUpp}
                  folder="laporan"
                  userId={user?.id}
                  acceptImages
                />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('riwayat')}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center gap-2"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Kirim Laporan ke Bagian Eksternal</span>
          </button>
        </div>
      </form>
    </div>
  );
};
