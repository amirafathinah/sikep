import React from 'react';
import { useApp } from '../../context/AppContext';
import { isOpenableDocumentUrl } from '../../lib/storage';
import {
  X,
  Calendar,
  FileText,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  Smartphone,
  Award,
  Send,
  Building,
} from 'lucide-react';

export const DetailPengajuanModal: React.FC = () => {
  const {
    activeDetailModal,
    closeDetailModal,
    openAkpamModal,
    role,
    setSelectedPengajuanForSurat,
    setActiveTab,
  } = useApp();

  if (!activeDetailModal) return null;

  const keg = activeDetailModal;
  const hasAkpamReady = keg.laporan && keg.laporan.status === 'disetujui';

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-2xs z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-3xl my-auto overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#0E5A7F] text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/10 text-[#6CE0E8] font-bold">
                {keg.noRegistrasi}
              </span>
              <span className="text-xs text-slate-300">· Diajukan {keg.tanggalPengajuan}</span>
            </div>
            <h3 className="font-bold text-base sm:text-lg mt-1 text-white line-clamp-1">
              {keg.namaKegiatan}
            </h3>
          </div>

          <button
            onClick={closeDetailModal}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto space-y-6 text-xs text-slate-700">
          {/* Status Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                Status Pengajuan
              </span>
              <span className="font-bold text-slate-900 capitalize block mt-0.5">
                {keg.status.replace('_', ' ')}
              </span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                Status Surat Izin DEMA
              </span>
              <span className="font-bold text-slate-900 capitalize block mt-0.5">
                {keg.suratIzin ? keg.suratIzin.status.replace('_', ' ') : 'Belum Diajukan'}
              </span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                Status Laporan LPJ & AKPAM
              </span>
              <span className="font-bold text-slate-900 capitalize block mt-0.5">
                {keg.laporan ? keg.laporan.status.replace('_', ' ') : 'Belum Melapor'}
              </span>
            </div>
          </div>

          {/* Rincian Kegiatan */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1">
              Rincian Informasi Agenda
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Penyelenggara</span>
                <span className="font-medium text-slate-900">{keg.instansiPenyelenggara}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Kategori & Tingkat</span>
                <span className="font-medium text-[#16A3B2]">
                  {keg.kategoriKegiatan} · Tingkat {keg.tingkatKegiatan}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Tanggal Pelaksanaan</span>
                <span className="font-medium text-slate-900">
                  {keg.tanggalMulai} s/d {keg.tanggalSelesai}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Ketua Tim Pengaju</span>
                <span className="font-medium text-slate-900">
                  {keg.pengaju.nama} ({keg.pengaju.nim})
                </span>
              </div>
            </div>
          </div>

          {/* Anggota Delegasi */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1">
              <h4 className="font-bold text-slate-900 text-sm">
                Peserta Delegasi Mahasiswa ({keg.anggota.length} Orang)
              </h4>
              <span className="text-[11px] text-slate-500 capitalize">
                Bentuk: {keg.partisipasi}
              </span>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {keg.anggota.map((m, idx) => (
                <div key={m.nim} className="p-2.5 flex items-center justify-between bg-white hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <div>
                      <span className="font-bold text-slate-900">{m.nama}</span>
                      <span className="text-[11px] text-slate-500 font-mono ml-2">
                        {m.nim} · {m.prodi} · Smt {m.semester} ({m.kategori})
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{m.telegramId}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dokumen yang Diunggah */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1">
              Dokumen Persyaratan Awal
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: 'Surat Tugas Mahasiswa', file: keg.dokumen.suratTugasMahasiswa },
                { label: 'Surat Tugas Dosen', file: keg.dokumen.suratTugasDosen },
                { label: 'Proposal / Rundown', file: keg.dokumen.proposalKegiatan },
                { label: 'SK Penerimaan / LoA', file: keg.dokumen.skLoa },
              ].map(({ label, file }) => (
                <div
                  key={label}
                  className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold block text-slate-800">{label}</span>
                    <span className="text-[10px] text-slate-500 font-mono block truncate">
                      {file.name}
                    </span>
                  </div>
                  {isOpenableDocumentUrl(file.url) ? (
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0E5A7F] bg-[#EBF7F9] hover:bg-[#d7eff3] px-2 py-1 rounded-md shrink-0 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Buka</span>
                    </a>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                      Tervalidasi
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Rincian Surat Izin & Izin HP */}
          {keg.suratIzin && (
            <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-950 text-xs flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-purple-700" />
                  <span>Permohonan Surat Izin & Alokasi HP</span>
                </span>
                <span className="font-mono text-[11px] font-bold text-purple-900 bg-white px-2 py-0.5 rounded border border-purple-200">
                  {keg.suratIzin.nomorSurat || 'Nomor Surat Pending'}
                </span>
              </div>
              <div className="text-slate-700 space-y-1">
                <p>
                  <strong>Tanggal Izin:</strong> {keg.suratIzin.hariTanggalIzin}
                </p>
                <p>
                  <strong>Tujuan:</strong> {keg.suratIzin.tujuanLokasi}
                </p>
                <p>
                  <strong>Anggota Pemegang HP ({keg.suratIzin.anggotaBawaHp.length}/{keg.suratIzin.maxHpAllowed} Maks):</strong>{' '}
                  {keg.suratIzin.anggotaBawaHp.length === 0
                    ? 'Tidak ada permohonan HP'
                    : keg.suratIzin.anggotaBawaHp
                        .map((nim) => {
                          const m = keg.anggota.find((a) => a.nim === nim);
                          return m ? `${m.nama} (${nim})` : nim;
                        })
                        .join(', ')}
                </p>
              </div>
            </div>
          )}

          {/* Dokumen Laporan (LPJ & UPP) */}
          {keg.laporan && (
            <div className="space-y-2.5">
              <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1">
                Berkas Laporan Kegiatan (LPJ & UPP)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { label: 'Surat Keterangan', file: keg.laporan.suratIzinPenyelenggara },
                  { label: 'Pindaian LPJ Lengkap', file: keg.laporan.scanLpj },
                  { label: 'Foto Dokumentasi UPP', file: keg.laporan.fotoUpp },
                ].map(({ label, file }) => (
                  <div
                    key={label}
                    className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold block text-slate-800">{label}</span>
                      <span className="text-[10px] text-slate-500 font-mono block truncate">
                        {file.name}
                      </span>
                    </div>
                    {isOpenableDocumentUrl(file.url) ? (
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0E5A7F] bg-[#EBF7F9] hover:bg-[#d7eff3] px-2 py-1 rounded-md shrink-0 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Buka</span>
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400 shrink-0">—</span>
                    )}
                  </div>
                ))}
              </div>
              {/^https?:\/\//i.test(keg.laporan.urlLamanPenyelenggara?.trim() || '') && (
                <a
                  href={keg.laporan.urlLamanPenyelenggara.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0E5A7F] hover:underline"
                >
                  <ExternalLink className="w-3 h-3 text-[#16A3B2]" />
                  <span>{keg.laporan.urlLamanPenyelenggara}</span>
                </a>
              )}
            </div>
          )}

          {/* Timeline Riwayat */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1">
              Timeline Status & Jejak Audit
            </h4>
            <div className="space-y-2.5">
              {keg.timeline.map((step, idx) => (
                <div key={step.id || idx} className="flex items-start gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                      step.status === 'completed'
                        ? 'bg-emerald-600 text-white'
                        : step.status === 'current'
                        ? 'bg-[#16A3B2] text-white ring-2 ring-[#16A3B2]/30'
                        : step.status === 'rejected'
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{step.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{step.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">{step.description}</p>
                    <span className="text-[10px] text-slate-400 mt-0.5 inline-block">
                      Oleh: {step.actor}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {hasAkpamReady && (
              <button
                onClick={() => {
                  closeDetailModal();
                  openAkpamModal(keg);
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Lihat Bukti AKPAM</span>
              </button>
            )}
          </div>

          <button
            onClick={closeDetailModal}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
