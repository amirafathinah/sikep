import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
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

  // Find activities eligible for reporting
  const eligibleActivities = pengajuanList.filter(
    (p) =>
      p.status === 'disetujui' &&
      (!p.laporan || p.laporan.status === 'belum_melapor' || p.laporan.status === 'perlu_revisi')
  );

  const [selectedId, setSelectedId] = useState<string>(
    selectedPengajuanForLapor || eligibleActivities[0]?.id || ''
  );

  useEffect(() => {
    if (selectedPengajuanForLapor) {
      setSelectedId(selectedPengajuanForLapor);
    } else if (eligibleActivities.length > 0 && !selectedId) {
      setSelectedId(eligibleActivities[0].id);
    }
  }, [selectedPengajuanForLapor, eligibleActivities]);

  const activeKegiatan = pengajuanList.find((p) => p.id === selectedId);

  // Form State
  const [pelaksanaan, setPelaksanaan] = useState<'Daring/Online' | 'Luring/Onsite'>('Luring/Onsite');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [prestasiCapaian, setPrestasiCapaian] = useState('');
  const [urlLamanPenyelenggara, setUrlLamanPenyelenggara] = useState('');

  // Uploaded mock files
  const [suratIzinPenyelenggara, setSuratIzinPenyelenggara] = useState<DokumenFile>({
    name: 'Surat_Izin_dan_Sertifikat_Penyelenggara.pdf',
    url: '#',
    size: '1.4 MB',
    uploadDate: new Date().toLocaleDateString('id-ID'),
  });
  const [scanLpj, setScanLpj] = useState<DokumenFile>({
    name: 'LPJ_Lengkap_Kegiatan_Eksternal_2026.pdf',
    url: '#',
    size: '4.2 MB',
    uploadDate: new Date().toLocaleDateString('id-ID'),
  });
  const [fotoUpp, setFotoUpp] = useState<DokumenFile>({
    name: 'Dokumentasi_UPP_Penyerahan_Penghargaan.jpg',
    url: '#',
    size: '2.1 MB',
    uploadDate: new Date().toLocaleDateString('id-ID'),
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (activeKegiatan) {
      setTanggalMulai(activeKegiatan.tanggalMulai);
      setTanggalSelesai(activeKegiatan.tanggalSelesai);
      setUrlLamanPenyelenggara('https://puspresnas.kemdikbud.go.id/kegiatan-mahasiswa');
      setPrestasiCapaian('Juara 1 Tingkat Nasional & Best Innovation Paper');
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
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <FileCheck2 className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-slate-900 text-lg">
          Semua Kegiatan Telah Selesai Dilaporkan
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Tidak ada kegiatan yang berstatus belum melapor. Anda dapat mengunduh bukti pelaporan AKPAM untuk kegiatan yang telah diverifikasi pada menu Riwayat Pengajuan.
        </p>
        <button
          onClick={() => setActiveTab('riwayat')}
          className="px-4 py-2 bg-[#142B4A] hover:bg-[#1f3c64] text-white text-xs font-semibold rounded-lg"
        >
          Lihat Riwayat & Bukti AKPAM
        </button>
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
                <span className="font-medium text-[#3977B8]">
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
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] bg-white font-medium"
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
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Tanggal Selesai</label>
                <input
                  type="date"
                  value={tanggalSelesai}
                  onChange={(e) => setTanggalSelesai(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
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
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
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
                {/* 1. Surat Izin Penyelenggara */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-[11px]">
                      1. Surat Keterangan Penyelenggara
                    </span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                      Siap
                    </span>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200 text-[11px] truncate font-mono text-slate-700">
                    {suratIzinPenyelenggara.name}
                  </div>
                </div>

                {/* 2. Pindaian LPJ */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-[11px]">
                      2. Pindaian LPJ Lengkap
                    </span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                      Siap
                    </span>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200 text-[11px] truncate font-mono text-slate-700">
                    {scanLpj.name}
                  </div>
                </div>

                {/* 3. Foto UPP */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-[11px]">
                      3. Foto Penyerahan & UPP
                    </span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                      Siap
                    </span>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200 text-[11px] truncate font-mono text-slate-700">
                    {fotoUpp.name}
                  </div>
                </div>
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
