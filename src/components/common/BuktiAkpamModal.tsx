import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Printer,
  Download,
  Award,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Mahasiswa } from '../../types';
import capDemaEksternal from '../../assets/images/cap_dema_eksternal_1793507892748.jpg';

export const BuktiAkpamModal: React.FC = () => {
  const { activeAkpamModal, closeAkpamModal, systemConfig } = useApp();

  if (!activeAkpamModal) return null;

  const { pengajuan, selectedMemberNim } = activeAkpamModal;

  // Selected student to preview/print (defaults to selectedMemberNim or pengaju)
  const [currentNim, setCurrentNim] = useState<string>(
    selectedMemberNim || pengajuan.pengaju.nim
  );

  const targetStudent: Mahasiswa =
    pengajuan.anggota.find((m) => m.nim === currentNim) || pengajuan.pengaju;

  const isLeader = targetStudent.nim === pengajuan.pengaju.nim;
  const noVerifikasi =
    pengajuan.laporan?.nomorVerifikasiAkpam || 'AKPAM-UNIDA-2026-X1089';
  const tanggalVerifikasi =
    pengajuan.laporan?.tanggalDisetujui || new Date().toISOString().split('T')[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-4xl my-auto overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Top Control Bar (Hidden on print) */}
        <div className="p-4 bg-slate-100 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm">
                  Bukti Pelaporan Individual untuk AKPAM
                </h3>
                <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded border border-emerald-300">
                  Resmi Terverifikasi
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Dokumen formal pengesahan Bagian Eksternal DEMA UNIDA Gontor.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Member Switcher Dropdown */}
            {pengajuan.anggota.length > 1 && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium hidden md:inline">Cetak Untuk:</span>
                <select
                  value={currentNim}
                  onChange={(e) => setCurrentNim(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
                >
                  {pengajuan.anggota.map((m) => (
                    <option key={m.nim} value={m.nim}>
                      {m.nama} ({m.nim === pengajuan.pengaju.nim ? 'Ketua' : 'Anggota'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              title="Cetak atau Simpan sebagai PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / Unduh PDF</span>
            </button>

            <button
              onClick={closeAkpamModal}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= DOCUMENT CONTAINER (CANVAS / PRINTABLE) ================= */}
        <div className="p-6 sm:p-10 max-h-[80vh] overflow-y-auto bg-slate-100/60 print:p-0 print:bg-white print:max-h-none">
          <div
            id="printable-akpam-doc"
            className="bg-white border border-slate-300 rounded-lg p-8 sm:p-12 shadow-sm max-w-3xl mx-auto font-serif text-slate-900 relative print:border-none print:shadow-none print:p-6"
          >
            {/* Watermark Prototype / Simulasi */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
              <span className="text-slate-200/60 text-6xl sm:text-7xl font-bold tracking-widest uppercase rotate-[-30deg]">
                CONTOH / SIMULASI
              </span>
            </div>

            <div className="relative z-10">
              {/* Kop Surat Resmi */}
              <div className="flex items-center gap-5 border-b-2 border-slate-900 pb-4 mb-6">
                <img
                  src="/assets/aistudio/LOGO_DEMA__2__e112e6ed.png"
                  alt="Logo DEMA UNIDA Gontor"
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 object-contain shrink-0"
                />
                <div className="flex-1 text-center pr-4">
                  <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-slate-900 font-sans">
                    DEWAN MAHASISWA (DEMA)
                  </h2>
                  <h1 className="text-base sm:text-lg font-extrabold uppercase tracking-tight text-[#0E5A7F] font-sans">
                    UNIVERSITAS DARUSSALAM GONTOR
                  </h1>
                  <h3 className="text-xs sm:text-sm font-semibold tracking-normal text-slate-800 font-sans">
                    DEWAN MAHASISWI - PSDM EKSTERNAL
                  </h3>
                  <p className="text-[10px] text-slate-600 font-sans mt-0.5">
                    Kampus Pusat: Jl. Raya Siman Km. 6, Mantingan, Ngawi, Jawa Timur 63471 | Email: dema@unida.gontor.ac.id
                  </p>
                </div>
              </div>

              {/* Judul Surat Keterangan */}
              <div className="text-center my-6">
                <h3 className="text-sm sm:text-base font-bold tracking-wide uppercase underline decoration-2 underline-offset-4">
                  SURAT KETERANGAN PENYELESAIAN PELAPORAN KEGIATAN EKSTERNAL
                </h3>
                <p className="text-xs font-mono text-slate-700 mt-1">
                  Nomor Verifikasi: <strong>{noVerifikasi}</strong>
                </p>
              </div>

              {/* Pengantar */}
              <p className="text-xs sm:text-sm leading-relaxed text-justify mb-4">
                Bagian Eksternal Dewan Mahasiswa Universitas Darussalam Gontor, setelah meneliti dan memverifikasi kelengkapan berkas Laporan Pertanggungjawaban (LPJ), foto penyerahan penghargaan (UPP), serta dokumentasi kegiatan yang bersangkutan, dengan ini menerangkan bahwa:
              </p>

              {/* Data Mahasiswa Individual */}
              <div className="my-4 px-4 py-3 bg-slate-50/70 border border-slate-200 rounded text-xs sm:text-sm space-y-1.5 font-sans">
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Nama Lengkap</span>
                  <span className="col-span-2 font-bold text-slate-900 uppercase">
                    : {targetStudent.nama}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Nomor Induk Mahasiswa (NIM)</span>
                  <span className="col-span-2 font-mono font-semibold text-slate-900">
                    : {targetStudent.nim}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Program Studi</span>
                  <span className="col-span-2 text-slate-800">: {targetStudent.prodi}</span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Semester / Kategori</span>
                  <span className="col-span-2 text-slate-800">
                    : Semester {targetStudent.semester} ({targetStudent.kategori})
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Kedudukan dalam Kegiatan</span>
                  <span className="col-span-2 font-semibold text-[#0E5A7F]">
                    : {isLeader ? 'Ketua Tim / Delegasi' : 'Anggota Delegasi'}
                  </span>
                </div>
              </div>

              {/* Pernyataan Resmi */}
              <p className="text-xs sm:text-sm leading-relaxed text-justify mb-3">
                Benar telah berpartisipasi aktif dan <strong>telah menyelesaikan seluruh kewajiban administrasi pelaporan pertanggungjawaban kegiatan eksternal</strong> pada agenda berikut:
              </p>

              {/* Rincian Agenda */}
              <div className="my-3 px-4 py-3 bg-slate-50/70 border border-slate-200 rounded text-xs sm:text-sm space-y-1.5 font-sans">
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Nama Kegiatan</span>
                  <span className="col-span-2 font-bold text-slate-900">
                    : {pengajuan.namaKegiatan}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Kategori & Tingkat</span>
                  <span className="col-span-2 text-slate-800">
                    : {pengajuan.kategoriKegiatan} · Tingkat {pengajuan.tingkatKegiatan}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Penyelenggara</span>
                  <span className="col-span-2 text-slate-800">
                    : {pengajuan.instansiPenyelenggara}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-slate-600 font-medium">Waktu Pelaksanaan</span>
                  <span className="col-span-2 text-slate-800">
                    : {pengajuan.tanggalMulai} s/d {pengajuan.tanggalSelesai}
                  </span>
                </div>
                {pengajuan.laporan?.prestasiCapaian && (
                  <div className="grid grid-cols-3">
                    <span className="text-slate-600 font-medium">Capaian Prestasi</span>
                    <span className="col-span-2 font-bold text-emerald-800">
                      : {pengajuan.laporan.prestasiCapaian}
                    </span>
                  </div>
                )}
              </div>

              {/* Penutup */}
              <p className="text-xs sm:text-sm leading-relaxed text-justify mt-4 mb-8">
                Demikian surat keterangan pelaporan ini diterbitkan secara sah oleh Dewan Mahasiswa Universitas Darussalam Gontor untuk dapat dipergunakan sebagai <strong>bukti kelengkapan pengajuan Poin Angka Kredit Penunjang Akademik Mahasiswa (AKPAM)</strong> sesuai ketentuan yang berlaku.
              </p>

              {/* Tanda Tangan & Cap Stempel */}
              <div className="grid grid-cols-2 gap-4 text-xs font-sans mt-8 pt-4">
                {/* QR Code Verifikasi */}
                <div className="flex flex-col justify-end space-y-1">
                  <div className="p-2 border border-slate-300 w-24 h-24 bg-white flex flex-col items-center justify-center rounded">
                    <QrCode className="w-16 h-16 text-slate-800" />
                    <span className="text-[8px] font-mono mt-0.5 text-slate-500">VERIFIKASI RESMI</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    ID Dok: {pengajuan.noRegistrasi}
                  </span>
                </div>

                {/* Stempel & Pengesahan */}
                <div className="text-center relative">
                  <p className="text-slate-700">Mantingan, Ngawi, {tanggalVerifikasi}</p>
                  <p className="font-bold text-slate-900 mt-1">
                    Bagian Eksternal DEMA UNIDA Gontor
                  </p>

                  {/* Stamp Overlay */}
                  <div className="relative h-24 flex items-center justify-center my-1">
                    <img
                      src={capDemaEksternal}
                      alt="Cap Eksternal DEMA"
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 object-contain opacity-85 rotate-[-5deg] mix-blend-multiply"
                    />
                    <span className="absolute bottom-1 font-sans text-[10px] font-semibold text-blue-900 border border-blue-400 bg-white/80 px-1 py-0.2 rounded">
                      TERVERIFIKASI
                    </span>
                  </div>

                  <p className="font-bold text-slate-900 underline uppercase mt-1">
                    {systemConfig.namaMenteriEksternal}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Ketua PSDM Eksternal DEMA
                  </p>
                </div>
              </div>

              {/* Important Campus Notice Bar */}
              <div className="mt-8 pt-3 border-t border-slate-300 text-[10px] text-slate-600 font-sans leading-tight">
                <strong>PENTING:</strong> Sistem SIKEP hanya menerbitkan bukti verifikasi bahwa mahasiswa telah menyelesaikan proses pelaporan kegiatan secara lengkap dan sah di DEMA. Pengajuan poin AKPAM tetap dilakukan mahasiswa secara mandiri kepada Bagian AKPAM Universitas dengan melampirkan lembar bukti ini beserta sertifikat kegiatan.
              </div>
            </div>
          </div>
        </div>

        {/* Footer info in Modal */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-right print:hidden">
          <button
            onClick={closeAkpamModal}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 rounded-lg"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
