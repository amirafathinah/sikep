import React from 'react';
import { useApp } from '../../context/AppContext';
import { Award, Calendar, ExternalLink, CheckCircle2, Trophy, Star } from 'lucide-react';

export const RiwayatPrestasiView: React.FC = () => {
  const { currentStudent, pengajuanList, openAkpamModal } = useApp();

  // Find verified activities where currentStudent is either pengaju or member
  const myPrestasi = pengajuanList.filter(
    (p) =>
      (p.pengaju.nim === currentStudent.nim || p.anggota.some((m) => m.nim === currentStudent.nim)) &&
      p.laporan &&
      p.laporan.status === 'disetujui'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 uppercase">
              Portofolio Mahasiswa
            </span>
            <span className="text-xs text-slate-500">Rekam Prestasi Terverifikasi</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Riwayat Prestasi & Rekognisi Eksternal
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar kegiatan eksternal Anda yang telah tervalidasi oleh Bagian Eksternal DEMA UNIDA Gontor.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#EBF7F9] rounded-lg border border-[#16A3B2]/20">
          <Trophy className="w-4 h-4 text-[#0D8E9C]" />
          <span className="text-xs font-bold text-[#0E5A7F]">
            {myPrestasi.length} Prestasi Terdata
          </span>
        </div>
      </div>

      {myPrestasi.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">Belum Ada Prestasi Terverifikasi</h3>
          <p className="text-xs text-slate-500">
            Prestasi akan muncul di sini setelah laporan kegiatan (LPJ & UPP) Anda disetujui oleh Bagian Eksternal DEMA.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myPrestasi.map((keg) => {
            const lap = keg.laporan!;
            return (
              <div
                key={keg.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-[#16A3B2] transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                    {keg.kategoriKegiatan} · {keg.tingkatKegiatan}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {lap.nomorVerifikasiAkpam}
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-sm">{keg.namaKegiatan}</h4>

                <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-emerald-900 font-semibold flex items-center gap-2">
                  <Star className="w-4 h-4 text-emerald-600 fill-emerald-600 shrink-0" />
                  <span>{lap.prestasiCapaian || 'Peserta Delegasi Berprestasi'}</span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>
                    <strong>Penyelenggara:</strong> {keg.instansiPenyelenggara}
                  </p>
                  <p>
                    <strong>Waktu:</strong> {keg.tanggalMulai} s/d {keg.tanggalSelesai}
                  </p>
                  <p>
                    <strong>Tim ({keg.anggota.length} orang):</strong>{' '}
                    {keg.anggota.map((m) => m.nama).join(', ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">
                    Disetujui: {lap.tanggalDisetujui}
                  </span>
                  <button
                    onClick={() => openAkpamModal(keg, currentStudent.nim)}
                    className="px-3 py-1.5 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
                  >
                    <Award className="w-3.5 h-3.5 text-[#6CE0E8]" />
                    <span>Unduh Bukti AKPAM</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
