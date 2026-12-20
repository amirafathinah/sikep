import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  Award,
  Send,
  Eye,
} from 'lucide-react';

export const RiwayatPengajuanView: React.FC = () => {
  const {
    currentStudent,
    pengajuanList,
    setActiveTab,
    setSelectedPengajuanForSurat,
    setSelectedPengajuanForLapor,
    openAkpamModal,
    openDetailModal,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<string>('all');

  const myActivities = pengajuanList.filter(
    (p) =>
      p.pengaju.nim === currentStudent.nim ||
      p.anggota.some((m) => m.nim === currentStudent.nim)
  );

  const filteredList = myActivities.filter((p) => {
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Riwayat Pengajuan & Perizinan
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Pantau status verifikasi, pengajuan surat izin ke sekretaris, dan pelaporan kegiatan Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium">
            {[
              { id: 'all', label: `Semua (${myActivities.length})` },
              { id: 'disetujui', label: 'Disetujui' },
              { id: 'menunggu_verifikasi', label: 'Menunggu' },
              { id: 'perlu_revisi', label: 'Revisi' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  filterStatus === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setActiveTab('ajukan')}
            className="px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            + Ajukan Baru
          </button>
        </div>
      </div>

      {/* Cards List */}
      <div className="space-y-5">
        {filteredList.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            Tidak ada data pengajuan yang sesuai dengan filter.
          </div>
        ) : (
          filteredList.map((keg) => {
            const isLeader = keg.pengaju.nim === currentStudent.nim;
            const canRequestSurat =
              keg.status === 'disetujui' &&
              (!keg.suratIzin || keg.suratIzin.status === 'belum_diajukan');
            const canReport =
              keg.status === 'disetujui' &&
              (!keg.laporan || keg.laporan.status === 'belum_melapor');
            const hasAkpamReady = keg.laporan && keg.laporan.status === 'disetujui';

            return (
              <article
                key={keg.id}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
              >
                {/* Top Metadata Line (No pill sandwich) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-800">
                      {keg.noRegistrasi}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Diajukan {keg.tanggalPengajuan}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#16A3B2] font-medium">
                      {keg.kategoriKegiatan} ({keg.tingkatKegiatan})
                    </span>
                  </div>

                  <span
                    className={`text-xs font-semibold ${
                      keg.status === 'disetujui'
                        ? 'text-emerald-700'
                        : keg.status === 'menunggu_verifikasi'
                        ? 'text-amber-700'
                        : keg.status === 'perlu_revisi'
                        ? 'text-rose-700'
                        : 'text-slate-600'
                    }`}
                  >
                    {keg.status === 'disetujui'
                      ? 'Pengajuan Disetujui'
                      : keg.status === 'menunggu_verifikasi'
                      ? 'Menunggu Verifikasi'
                      : keg.status === 'perlu_revisi'
                      ? 'Perlu Revisi'
                      : 'Ditolak'}
                  </span>
                </div>

                {/* Main Split Content (Clean hairline divider, no nested card) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-2.5">
                    <h3 className="font-bold text-base text-slate-900 leading-snug">
                      {keg.namaKegiatan}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Penyelenggara: <span className="font-medium text-slate-800">{keg.instansiPenyelenggara}</span>
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{keg.tanggalMulai} s/d {keg.tanggalSelesai}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span className="capitalize">
                          {keg.partisipasi} ({keg.anggota.length} Mahasiswi)
                        </span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                      <span className="text-slate-400">Peserta: </span>
                      {keg.anggota
                        .map((m) => (m.nim === keg.pengaju.nim ? `${m.nama} (Ketua)` : m.nama))
                        .join(', ')}
                    </p>
                  </div>

                  {/* Right Status Column separated by hairline */}
                  <div className="md:border-l md:border-slate-100 md:pl-6 flex flex-col justify-center space-y-4 text-xs">
                    <div>
                      <span className="text-[11px] text-slate-400 block">
                        Status Surat Izin (Sekretaris)
                      </span>
                      <span className="font-semibold text-slate-800 mt-0.5 block">
                        {!keg.suratIzin ? (
                          <span className="text-slate-400 font-normal">Belum Diajukan</span>
                        ) : keg.suratIzin.status === 'siap_diambil' ? (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Siap Diambil di Kantor DEMA</span>
                          </span>
                        ) : keg.suratIzin.status === 'sudah_diambil' ? (
                          <span>Sudah Diambil ({keg.suratIzin.nomorSurat})</span>
                        ) : (
                          <span className="text-amber-700">Sedang Diproses Sekretaris</span>
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-400 block">
                        Status Laporan & AKPAM
                      </span>
                      <span className="font-semibold text-slate-800 mt-0.5 block">
                        {!keg.laporan ? (
                          <span className="text-amber-700 font-medium">Belum Melapor</span>
                        ) : keg.laporan.status === 'disetujui' ? (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <Award className="w-3.5 h-3.5" />
                            <span>Terverifikasi · Bukti Terbit</span>
                          </span>
                        ) : (
                          <span className="text-amber-700">Menunggu Verifikasi Eksternal</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Revision Note */}
                {keg.status === 'perlu_revisi' && keg.catatanRevisi && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Catatan Revisi Admin Eksternal: </span>
                      <span>{keg.catatanRevisi}</span>
                    </div>
                  </div>
                )}

                {/* Footer Action Strip */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => openDetailModal(keg)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lihat Detail & Timeline</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {canRequestSurat && isLeader && (
                      <button
                        onClick={() => {
                          setSelectedPengajuanForSurat(keg.id);
                          setActiveTab('pengajuan_surat');
                        }}
                        className="px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
                      >
                        <Send className="w-3.5 h-3.5 text-[#6CE0E8]" />
                        <span>AJUKAN SURAT KE SEKRETARIS</span>
                      </button>
                    )}

                    {canReport && isLeader && (
                      <button
                        onClick={() => {
                          setSelectedPengajuanForLapor(keg.id);
                          setActiveTab('pelaporan');
                        }}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        Kumpulkan Laporan (LPJ)
                      </button>
                    )}

                    {hasAkpamReady && (
                      <button
                        onClick={() => openAkpamModal(keg, currentStudent.nim)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Unduh Bukti Pelaporan AKPAM</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
