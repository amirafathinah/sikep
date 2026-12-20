import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  FileCheck2,
  Clock,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  CheckCircle2,
  Award,
} from 'lucide-react';

export const MahasiswaDashboard: React.FC = () => {
  const {
    currentStudent,
    pengajuanList,
    setActiveTab,
    setSelectedPengajuanForSurat,
    setSelectedPengajuanForLapor,
    openAkpamModal,
    openDetailModal,
  } = useApp();

  const myActivities = pengajuanList.filter(
    (p) =>
      p.pengaju.nim === currentStudent.nim ||
      p.anggota.some((m) => m.nim === currentStudent.nim)
  );

  const totalKegiatan = myActivities.length;
  const pengajuanDiproses = myActivities.filter(
    (p) => p.status === 'menunggu_verifikasi' || p.status === 'perlu_revisi'
  ).length;
  const laporanSelesai = myActivities.filter(
    (p) => p.laporan && p.laporan.status === 'disetujui'
  ).length;
  const laporanPerluDikumpulkan = myActivities.filter(
    (p) =>
      p.status === 'disetujui' &&
      (!p.laporan || p.laporan.status === 'belum_melapor' || p.laporan.status === 'perlu_revisi')
  ).length;

  const readyForSurat = myActivities.find(
    (p) =>
      p.pengaju.nim === currentStudent.nim &&
      p.status === 'disetujui' &&
      (!p.suratIzin || p.suratIzin.status === 'belum_diajukan')
  );

  const readyForLapor = myActivities.find(
    (p) =>
      p.pengaju.nim === currentStudent.nim &&
      p.status === 'disetujui' &&
      (!p.laporan || p.laporan.status === 'belum_melapor')
  );

  const suratSiapDiambil = myActivities.find(
    (p) => p.suratIzin && p.suratIzin.status === 'siap_diambil'
  );

  return (
    <div className="space-y-7">
      {/* Greeting & Student Summary Card */}
      <section className="bg-white rounded-2xl border border-[#DDE9EE] shadow-[0_8px_30px_-16px_rgba(14, 90, 127,0.12)] overflow-hidden">
        <div className="bg-gradient-to-br from-[#0E5A7F] via-[#0E6D8C] to-[#1390A1] text-white px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs text-[#7CE0E8] font-medium">
              Portal Mahasiswi · Semester Ganjil 2026/2027
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Ahlan wa Sahlan, {currentStudent.nama}
            </h1>
            <p className="text-xs text-cyan-50/90 max-w-xl leading-relaxed">
              Kelola pengajuan kegiatan eksternal, permohonan surat izin, dan bukti pelaporan AKPAM dalam satu sistem.
            </p>
          </div>

          <button
            onClick={() => setActiveTab('ajukan')}
            className="px-4 py-2.5 bg-white hover:bg-[#EBF7F9] text-[#0E5A7F] font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-2 shrink-0 self-start sm:self-center"
          >
            <PlusCircle className="w-4 h-4 text-[#16A3B2]" />
            <span>Ajukan Kegiatan</span>
          </button>
        </div>

        {/* Clean Unboxed Student Info Row */}
        <div className="px-6 py-4 bg-white border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">NIM</span>
            <span className="font-mono font-semibold text-slate-800 mt-0.5 block">
              {currentStudent.nim}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Program Studi</span>
            <span className="font-medium text-slate-800 mt-0.5 block truncate">
              {currentStudent.prodi}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Semester & Kategori</span>
            <span className="font-medium text-slate-800 mt-0.5 block">
              Semester {currentStudent.semester} · <span className="text-[#16A3B2] font-semibold">{currentStudent.kategori}</span>
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Kamar Asrama</span>
            <span className="font-medium text-slate-800 mt-0.5 block truncate">
              {currentStudent.kamar}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-slate-400 block text-[11px]">Dosen Pembimbing</span>
            <span className="font-medium text-slate-800 mt-0.5 block truncate">
              {currentStudent.dosenPembimbing}
            </span>
          </div>
        </div>
      </section>

      {/* 4 Primary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Kegiatan Diikuti</span>
            <Calendar className="w-4 h-4 text-[#16A3B2]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3 font-mono tabular-nums">
            {totalKegiatan}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Total partisipasi aktif</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Sedang Diproses</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3 font-mono tabular-nums">
            {pengajuanDiproses}
          </p>
          <p className="text-[11px] text-amber-700 mt-1">Menunggu verifikasi DEMA</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Laporan Selesai</span>
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3 font-mono tabular-nums">
            {laporanSelesai}
          </p>
          <p className="text-[11px] text-emerald-700 mt-1">Bukti AKPAM tersedia</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Perlu Dilaporkan</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-3 font-mono tabular-nums">
            {laporanPerluDikumpulkan}
          </p>
          <p className="text-[11px] text-rose-600 mt-1">Wajib unggah LPJ & UPP</p>
        </div>
      </section>

      {/* Priority Notices / Next Steps (Only shown when relevant, clean single-level layout) */}
      {(suratSiapDiambil || readyForSurat || readyForLapor) && (
        <section className="space-y-3">
          {suratSiapDiambil && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-xs text-emerald-900">
                    Surat Izin Siap Diambil di Kantor DEMA
                  </p>
                  <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                    Surat izin untuk <strong>{suratSiapDiambil.namaKegiatan}</strong> telah selesai dicetak. Silakan ambil fisik surat di Kantor DEMA lantai 2.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('riwayat')}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs rounded-lg whitespace-nowrap transition-colors self-start sm:self-center"
              >
                Lihat Detail Surat
              </button>
            </div>
          )}

          {(readyForSurat || readyForLapor) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {readyForSurat && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold text-[#16A3B2]">
                      Langkah Selanjutnya · Pengajuan Disetujui
                    </p>
                    <h4 className="font-semibold text-slate-900 text-sm mt-1 leading-snug">
                      {readyForSurat.namaKegiatan}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                      Ajukan permohonan surat izin dan izin HP delegasi ke Sekretaris DEMA.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPengajuanForSurat(readyForSurat.id);
                      setActiveTab('pengajuan_surat');
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 self-start"
                  >
                    <span>Ajukan Surat ke Sekretaris</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {readyForLapor && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold text-amber-700">
                      Menunggu Pelaporan · Pasca Kegiatan
                    </p>
                    <h4 className="font-semibold text-slate-900 text-sm mt-1 leading-snug">
                      {readyForLapor.namaKegiatan}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                      Unggah pindaian LPJ dan foto dokumentasi UPP untuk menerbitkan bukti AKPAM.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPengajuanForLapor(readyForLapor.id);
                      setActiveTab('pelaporan');
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 self-start"
                  >
                    <span>Unggah Laporan Kegiatan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Recent Submissions Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
              Aktivitas & Pengajuan Terbaru
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Kegiatan yang Anda ikuti secara individu maupun kelompok
            </p>
          </div>
          <button
            onClick={() => setActiveTab('riwayat')}
            className="text-xs font-semibold text-[#16A3B2] hover:text-[#0E5A7F] flex items-center gap-1 whitespace-nowrap"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
              <tr>
                <th className="px-6 py-3.5">Kegiatan</th>
                <th className="px-4 py-3.5">Partisipasi</th>
                <th className="px-4 py-3.5">Status Pengajuan</th>
                <th className="px-4 py-3.5">Surat Izin</th>
                <th className="px-4 py-3.5">Laporan</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myActivities.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    Belum ada pengajuan kegiatan eksternal.
                  </td>
                </tr>
              ) : (
                myActivities.slice(0, 5).map((keg) => (
                  <tr key={keg.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 max-w-xs">
                      <p className="font-semibold text-slate-900 line-clamp-1">
                        {keg.namaKegiatan}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {keg.kategoriKegiatan} · {keg.tingkatKegiatan} ·{' '}
                        <span className="font-mono">{keg.tanggalMulai}</span>
                      </p>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-700">
                      <span className="capitalize">{keg.partisipasi}</span> ({keg.anggota.length})
                      {keg.pengaju.nim === currentStudent.nim && (
                        <span className="text-[11px] text-[#16A3B2] font-medium ml-1.5">
                          · Ketua
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`font-medium ${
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
                          ? 'Disetujui'
                          : keg.status === 'menunggu_verifikasi'
                          ? 'Menunggu Verifikasi'
                          : keg.status === 'perlu_revisi'
                          ? 'Perlu Revisi'
                          : 'Ditolak'}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      {!keg.suratIzin ? (
                        <span className="text-slate-400">Belum Diajukan</span>
                      ) : (
                        <span
                          className={`font-medium ${
                            keg.suratIzin.status === 'siap_diambil'
                              ? 'text-emerald-700 font-semibold'
                              : keg.suratIzin.status === 'sudah_diambil'
                              ? 'text-slate-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {keg.suratIzin.status === 'siap_diambil'
                            ? 'Siap Diambil'
                            : keg.suratIzin.status === 'sudah_diambil'
                            ? 'Sudah Diambil'
                            : keg.suratIzin.status === 'sedang_diproses'
                            ? 'Sedang Diproses'
                            : 'Menunggu Diproses'}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      {!keg.laporan ? (
                        <span className="text-amber-700">Belum Melapor</span>
                      ) : (
                        <span
                          className={`font-medium ${
                            keg.laporan.status === 'disetujui'
                              ? 'text-emerald-700 font-semibold'
                              : keg.laporan.status === 'menunggu_verifikasi'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {keg.laporan.status === 'disetujui'
                            ? 'Terverifikasi'
                            : keg.laporan.status === 'menunggu_verifikasi'
                            ? 'Menunggu Verifikasi'
                            : 'Perlu Revisi'}
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {keg.laporan && keg.laporan.status === 'disetujui' && (
                          <button
                            onClick={() => openAkpamModal(keg, currentStudent.nim)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-medium text-[11px] transition-colors inline-flex items-center gap-1"
                          >
                            <Award className="w-3 h-3" />
                            <span>Bukti AKPAM</span>
                          </button>
                        )}
                        <button
                          onClick={() => openDetailModal(keg)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-[11px] transition-colors"
                        >
                          Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Clean Horizontal Workflow Strip (No nested boxes) */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h4 className="font-semibold text-slate-900 text-sm mb-4">
          Alur Administrasi Kegiatan Eksternal DEMA
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 text-xs divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[
            { step: '01', title: 'Ajukan Kegiatan', desc: 'Isi formulir & lampirkan berkas persyaratan.' },
            { step: '02', title: 'Verifikasi Eksternal', desc: 'Peninjauan kelayakan berkas oleh DEMA.' },
            { step: '03', title: 'Permohonan Surat', desc: 'Ajukan surat izin & kuota HP ke Sekretaris.' },
            { step: '04', title: 'Ambil Surat Fisik', desc: 'Pengambilan surat resmi di kantor DEMA.' },
            { step: '05', title: 'LPJ & Bukti AKPAM', desc: 'Unggah laporan & unduh bukti untuk AKPAM.' },
          ].map((item, index) => (
            <div key={item.step} className={index > 0 ? 'pt-4 sm:pt-0 sm:pl-5' : ''}>
              <span className="font-mono text-xs font-bold text-[#16A3B2]">{item.step}</span>
              <p className="font-semibold text-slate-900 mt-1">{item.title}</p>
              <p className="text-slate-500 text-[11px] mt-1 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
