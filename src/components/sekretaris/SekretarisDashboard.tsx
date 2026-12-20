import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SuratStatus, PengajuanKegiatan } from '../../types';
import {
  Inbox,
  Clock,
  CheckCircle2,
  PackageCheck,
  Smartphone,
  Search,
} from 'lucide-react';

export const SekretarisDashboard: React.FC = () => {
  const { pengajuanList, updateSuratStatus } = useApp();

  const suratList = pengajuanList.filter((p) => p.suratIzin !== undefined);

  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeSuratModal, setActiveSuratModal] = useState<PengajuanKegiatan | null>(null);
  const [newStatus, setNewStatus] = useState<SuratStatus>('sedang_diproses');
  const [catatanSekretaris, setCatatanSekretaris] = useState('');

  const countMenunggu = suratList.filter((s) => s.suratIzin?.status === 'menunggu_diproses').length;
  const countDiproses = suratList.filter((s) => s.suratIzin?.status === 'sedang_diproses').length;
  const countSiap = suratList.filter((s) => s.suratIzin?.status === 'siap_diambil').length;
  const countSudahDiambil = suratList.filter((s) => s.suratIzin?.status === 'sudah_diambil').length;

  const toggleStatusFilter = (status: SuratStatus) => {
    setSelectedStatusFilter((prev) => (prev === status ? 'all' : status));
  };

  const filteredSurat = suratList.filter((p) => {
    const s = p.suratIzin!;
    if (selectedStatusFilter !== 'all' && s.status !== selectedStatusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchLeader = p.pengaju.nama.toLowerCase().includes(q) || p.pengaju.nim.includes(q);
      const matchKeg = p.namaKegiatan.toLowerCase().includes(q);
      const matchTujuan = s.tujuanLokasi.toLowerCase().includes(q);
      return matchLeader || matchKeg || matchTujuan;
    }
    return true;
  });

  const handleOpenStatusModal = (keg: PengajuanKegiatan) => {
    setActiveSuratModal(keg);
    setNewStatus(keg.suratIzin?.status || 'sedang_diproses');
    setCatatanSekretaris(keg.suratIzin?.catatanSekretaris || '');
  };

  const handleSaveStatus = () => {
    if (!activeSuratModal) return;
    updateSuratStatus(activeSuratModal.id, newStatus, catatanSekretaris);
    setActiveSuratModal(null);
  };

  const renderStatusLabel = (status: SuratStatus) => {
    switch (status) {
      case 'siap_diambil':
        return {
          text: 'Siap Diambil',
          className: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        };
      case 'sudah_diambil':
        return {
          text: 'Sudah Diambil',
          className: 'text-slate-700 bg-slate-100 border-slate-200',
        };
      case 'sedang_diproses':
        return {
          text: 'Sedang Diproses',
          className: 'text-[#0E5A7F] bg-[#EBF7F9] border-[#7CE0E8]/60',
        };
      default:
        return {
          text: 'Menunggu Diproses',
          className: 'text-amber-700 bg-amber-50 border-amber-200',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#16A3B2]">
            Sekretaris DEMA Unida Gontor
          </p>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5 tracking-tight">
            Pengelolaan Surat Izin Kegiatan Eksternal
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Kelola permintaan surat izin yang telah disetujui Bagian Eksternal beserta alokasi izin HP delegasi.
          </p>
        </div>
        <p className="text-[11px] text-slate-500 shrink-0">
          Pengambilan surat fisik: 13.00–17.00 WIB · Gedung Uzbekistan Lama Lt. 2
        </p>
      </div>

      {/* 4 Summary Cards (klik untuk filter langsung di tabel) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => toggleStatusFilter('menunggu_diproses')}
          className={`text-left bg-white p-5 rounded-xl border transition-colors ${
            selectedStatusFilter === 'menunggu_diproses'
              ? 'border-amber-400 ring-1 ring-amber-200'
              : 'border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Permintaan Baru</span>
            <Inbox className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-3">
            {countMenunggu}
          </p>
          <span className="text-[11px] text-amber-700 mt-1 block">Menunggu diproses</span>
        </button>

        <button
          type="button"
          onClick={() => toggleStatusFilter('sedang_diproses')}
          className={`text-left bg-white p-5 rounded-xl border transition-colors ${
            selectedStatusFilter === 'sedang_diproses'
              ? 'border-[#16A3B2] ring-1 ring-[#7CE0E8]'
              : 'border-slate-200 hover:border-[#16A3B2]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Sedang Diproses</span>
            <Clock className="w-4 h-4 text-[#16A3B2]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-3">
            {countDiproses}
          </p>
          <span className="text-[11px] text-[#16A3B2] mt-1 block">Penyusunan & stempel</span>
        </button>

        <button
          type="button"
          onClick={() => toggleStatusFilter('siap_diambil')}
          className={`text-left bg-white p-5 rounded-xl border transition-colors ${
            selectedStatusFilter === 'siap_diambil'
              ? 'border-emerald-400 ring-1 ring-emerald-200'
              : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Siap Diambil</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 font-mono tabular-nums mt-3">
            {countSiap}
          </p>
          <span className="text-[11px] text-emerald-700 mt-1 block">Tercetak di kantor DEMA</span>
        </button>

        <button
          type="button"
          onClick={() => toggleStatusFilter('sudah_diambil')}
          className={`text-left bg-white p-5 rounded-xl border transition-colors ${
            selectedStatusFilter === 'sudah_diambil'
              ? 'border-slate-400 ring-1 ring-slate-200'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Sudah Diambil</span>
            <PackageCheck className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800 font-mono tabular-nums mt-3">
            {countSudahDiambil}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Selesai diserahkan</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">
              Daftar Permintaan Surat Izin
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Hanya menampilkan kegiatan yang telah disetujui Bagian Eksternal
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ketua / kegiatan / tujuan..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] w-48 sm:w-60"
              />
            </div>

            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
            >
              <option value="all">Semua Status ({suratList.length})</option>
              <option value="menunggu_diproses">Menunggu Diproses ({countMenunggu})</option>
              <option value="sedang_diproses">Sedang Diproses ({countDiproses})</option>
              <option value="siap_diambil">Siap Diambil ({countSiap})</option>
              <option value="sudah_diambil">Sudah Diambil ({countSudahDiambil})</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
              <tr>
                <th className="px-5 py-3.5">Ketua Delegasi</th>
                <th className="px-4 py-3.5">Kegiatan & Tujuan</th>
                <th className="px-4 py-3.5">Tanggal Izin</th>
                <th className="px-4 py-3.5 text-center">Peserta</th>
                <th className="px-4 py-3.5">Izin HP</th>
                <th className="px-4 py-3.5">Status Surat</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSurat.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    Belum ada permintaan surat yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredSurat.map((keg) => {
                  const s = keg.suratIzin!;
                  const badge = renderStatusLabel(s.status);
                  return (
                    <tr key={keg.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{keg.pengaju.nama}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          <span className="font-mono">{keg.pengaju.nim}</span> · {keg.pengaju.prodi}
                        </p>
                      </td>

                      <td className="px-4 py-4 max-w-xs">
                        <p className="font-medium text-slate-900 line-clamp-1">
                          {keg.namaKegiatan}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {s.tujuanLokasi}
                        </p>
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap text-slate-700">
                        {s.hariTanggalIzin}
                      </td>

                      <td className="px-4 py-4 text-center whitespace-nowrap font-mono font-medium text-slate-800">
                        {keg.anggota.length}
                      </td>

                      <td className="px-4 py-4 text-xs max-w-xs">
                        {!s.butuhIzinHp || s.anggotaBawaHp.length === 0 ? (
                          <span className="text-slate-400">Tidak Ada</span>
                        ) : (
                          <div>
                            <span className="font-medium text-[#0E5A7F] inline-flex items-center gap-1 whitespace-nowrap">
                              <Smartphone className="w-3 h-3 text-[#16A3B2]" />
                              <span>{s.anggotaBawaHp.length} HP</span>
                            </span>
                            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {s.anggotaBawaHp
                                .map((nim) => keg.anggota.find((a) => a.nim === nim)?.nama || nim)
                                .join(', ')}
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.text}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenStatusModal(keg)}
                          className="px-3.5 py-1.5 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          Kelola Status
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Kelola Status */}
      {activeSuratModal && activeSuratModal.suratIzin && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  Kelola Pembuatan Surat Izin
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui status pembuatan dan pengambilan fisik di kantor DEMA
                </p>
              </div>
              <button
                onClick={() => setActiveSuratModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                <p className="font-bold text-slate-900 text-sm">
                  {activeSuratModal.namaKegiatan}
                </p>
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <p>Ketua: <strong className="text-slate-800">{activeSuratModal.pengaju.nama}</strong></p>
                  <p>Tujuan: <strong className="text-slate-800">{activeSuratModal.suratIzin.tujuanLokasi}</strong></p>
                  <p>Tanggal: <strong className="text-slate-800">{activeSuratModal.suratIzin.hariTanggalIzin}</strong></p>
                  <p>Peserta: <strong className="text-slate-800">{activeSuratModal.anggota.length} Mahasiswi</strong></p>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="font-semibold text-slate-800 block">
                    Anggota Diizinkan Membawa HP:
                  </span>
                  {activeSuratModal.suratIzin.anggotaBawaHp.length === 0 ? (
                    <span className="text-slate-500 italic">Tidak ada permohonan HP.</span>
                  ) : (
                    <ul className="list-disc list-inside text-slate-700 mt-1 space-y-0.5">
                      {activeSuratModal.suratIzin.anggotaBawaHp.map((nim) => {
                        const m = activeSuratModal.anggota.find((a) => a.nim === nim);
                        return (
                          <li key={nim}>
                            {m ? m.nama : nim} (NIM: {nim})
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-2">
                  Pilih Tahapan Status Surat:
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'menunggu_diproses', label: '1. Menunggu Diproses' },
                    { id: 'sedang_diproses', label: '2. Sedang Diproses' },
                    { id: 'siap_diambil', label: '3. Siap Diambil' },
                    { id: 'sudah_diambil', label: '4. Sudah Diambil' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setNewStatus(st.id as SuratStatus)}
                      className={`p-2.5 rounded-lg border text-left text-xs font-semibold transition-colors ${
                        newStatus === st.id
                          ? 'bg-[#0E5A7F] text-white border-[#0E5A7F]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  Catatan untuk Mahasiswi (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={catatanSekretaris}
                  onChange={(e) => setCatatanSekretaris(e.target.value)}
                  placeholder="cth: Surat sudah selesai dicetak. Silakan ambil di kantor DEMA lantai 2."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                />
              </div>

              {newStatus === 'siap_diambil' && (
                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 text-[11px] leading-relaxed">
                  <strong>Pemberitahuan Otomatis:</strong> Mahasiswi akan menerima notifikasi:
                  <span className="italic block mt-0.5 text-emerald-800">
                    "Surat izin kegiatan eksternal Anda sudah selesai dicetak dan dapat diambil di Kantor Dewan Mahasiswa."
                  </span>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveSuratModal(null)}
                className="px-3.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveStatus}
                className="px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white font-semibold text-xs rounded-lg transition-colors"
              >
                Simpan Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
