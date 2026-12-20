import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  CheckCircle2,
  Eye,
  Search,
  Award,
  Send,
  BarChart,
  PieChart,
  ExternalLink,
  FileText,
  Globe,
} from 'lucide-react';
import { PengajuanKegiatan } from '../../types';
import { isOpenableDocumentUrl } from '../../lib/storage';

export const AdminEksternalDashboard: React.FC = () => {
  const {
    pengajuanList,
    students,
    prodiList,
    activeTab,
    updatePengajuanStatus,
    updateLaporanStatus,
    openDetailModal,
    openAkpamModal,
  } = useApp();

  const currentView: 'overview' | 'pengajuan' | 'laporan' | 'belum_lapor' | 'monitoring' | 'arsip' =
    activeTab === 'verifikasi_pengajuan'
      ? 'pengajuan'
      : activeTab === 'verifikasi_laporan'
      ? 'laporan'
      : activeTab === 'belum_lapor'
      ? 'belum_lapor'
      : activeTab === 'monitoring'
      ? 'monitoring'
      : activeTab === 'arsip_prestasi'
      ? 'arsip'
      : 'overview';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProdi, setSelectedProdi] = useState('all');
  const [selectedKategori, setSelectedKategori] = useState('all');

  const [reviewModalKeg, setReviewModalKeg] = useState<PengajuanKegiatan | null>(null);
  const [reviewActionType, setReviewActionType] = useState<'pengajuan' | 'laporan'>('pengajuan');
  const [catatanRevisiInput, setCatatanRevisiInput] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [telegramAlertSent, setTelegramAlertSent] = useState<string | null>(null);

  const totalPengajuan = pengajuanList.length;
  const pengajuanMenunggu = pengajuanList.filter((p) => p.status === 'menunggu_verifikasi').length;
  const laporanTerkumpul = pengajuanList.filter((p) => p.laporan && p.laporan.status === 'disetujui').length;
  const belumLaporList = pengajuanList.filter(
    (p) => p.status === 'disetujui' && (!p.laporan || p.laporan.status === 'belum_melapor')
  );
  const totalBelumLapor = belumLaporList.length;

  const allInvolvedStudentNims = new Set<string>();
  pengajuanList.forEach((p) => {
    p.anggota.forEach((m) => allInvolvedStudentNims.add(m.nim));
  });
  const totalMahasiswiTerlibat = allInvolvedStudentNims.size;

  const osocUniqueStudents = new Set<string>();
  pengajuanList.forEach((p) => {
    if (p.laporan && p.laporan.status === 'disetujui') {
      p.anggota.forEach((m) => osocUniqueStudents.add(m.nim));
    }
  });
  const osocCount = osocUniqueStudents.size;
  const targetOsoc = students.length;
  const osocPercentage = Math.round((osocCount / targetOsoc) * 100);

  const prodiCounts: Record<string, number> = {};
  prodiList.forEach((p) => (prodiCounts[p] = 0));
  pengajuanList.forEach((keg) => {
    keg.anggota.forEach((m) => {
      if (prodiCounts[m.prodi] !== undefined) {
        prodiCounts[m.prodi] += 1;
      }
    });
  });
  const maxProdiCount = Math.max(...Object.values(prodiCounts), 1);

  const semesterPrestasiCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
  pengajuanList.forEach((keg) => {
    if (keg.laporan && keg.laporan.status === 'disetujui') {
      keg.anggota.forEach((m) => {
        if (semesterPrestasiCounts[m.semester] !== undefined) {
          semesterPrestasiCounts[m.semester] += 1;
        }
      });
    }
  });

  const kategoriCounts = {
    Prestasi: pengajuanList.filter((p) => p.kategoriKegiatan === 'Prestasi').length,
    Rekognisi: pengajuanList.filter((p) => p.kategoriKegiatan === 'Rekognisi').length,
    Mandiri: pengajuanList.filter((p) => p.kategoriKegiatan === 'Mandiri').length,
    Belmawa: pengajuanList.filter((p) => p.kategoriKegiatan === 'Belmawa').length,
  };

  const filteredMonitoringList = pengajuanList.filter((keg) => {
    const matchesSearch =
      keg.namaKegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      keg.pengaju.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      keg.pengaju.nim.includes(searchQuery) ||
      keg.noRegistrasi.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesProdi = selectedProdi === 'all' || keg.pengaju.prodi === selectedProdi;
    const matchesKategori = selectedKategori === 'all' || keg.kategoriKegiatan === selectedKategori;

    return matchesSearch && matchesProdi && matchesKategori;
  });

  const handleOpenReview = (keg: PengajuanKegiatan, type: 'pengajuan' | 'laporan') => {
    setReviewModalKeg(keg);
    setReviewActionType(type);
    setCatatanRevisiInput('');
    setShowConfirmModal(true);
  };

  const handleApprovePengajuan = () => {
    if (!reviewModalKeg) return;
    updatePengajuanStatus(reviewModalKeg.id, 'disetujui');
    setShowConfirmModal(false);
    setReviewModalKeg(null);
  };

  const handleRevisiPengajuan = () => {
    if (!reviewModalKeg) return;
    updatePengajuanStatus(
      reviewModalKeg.id,
      'perlu_revisi',
      catatanRevisiInput || 'Harap melengkapi dokumen persyaratan sesuai format DEMA.'
    );
    setShowConfirmModal(false);
    setReviewModalKeg(null);
  };

  const handleRejectPengajuan = () => {
    if (!reviewModalKeg) return;
    updatePengajuanStatus(
      reviewModalKeg.id,
      'ditolak',
      catatanRevisiInput || 'Kegiatan tidak sesuai dengan kualifikasi kegiatan eksternal DEMA UNIDA Gontor.'
    );
    setShowConfirmModal(false);
    setReviewModalKeg(null);
  };

  const handleApproveLaporan = () => {
    if (!reviewModalKeg) return;
    updateLaporanStatus(reviewModalKeg.id, 'disetujui');
    setShowConfirmModal(false);
    setReviewModalKeg(null);
  };

  const handleRevisiLaporan = () => {
    if (!reviewModalKeg) return;
    updateLaporanStatus(
      reviewModalKeg.id,
      'perlu_revisi',
      catatanRevisiInput || 'Dokumentasi foto UPP atau scan LPJ belum jelas.'
    );
    setShowConfirmModal(false);
    setReviewModalKeg(null);
  };

  const handleSendTelegramReminder = (keg: PengajuanKegiatan) => {
    setTelegramAlertSent(keg.id);
    setTimeout(() => {
      setTelegramAlertSent(null);
    }, 3000);
  };

  const pageHeaderMap: Record<typeof currentView, { title: string; subtitle: string }> = {
    overview: {
      title: 'Dashboard & Statistik Kegiatan Eksternal',
      subtitle: 'Ringkasan pengajuan, pelaporan, dan capaian OSOC seluruh program studi.',
    },
    pengajuan: {
      title: 'Verifikasi Pengajuan Kegiatan',
      subtitle:
        pengajuanMenunggu > 0
          ? `${pengajuanMenunggu} pengajuan menunggu peninjauan dan persetujuan.`
          : 'Semua pengajuan kegiatan telah ditinjau.',
    },
    laporan: {
      title: 'Verifikasi Laporan Kegiatan',
      subtitle: 'Periksa berkas LPJ dan dokumentasi UPP sebelum menerbitkan bukti AKPAM individual.',
    },
    belum_lapor: {
      title: 'Mahasiswi Belum Melapor',
      subtitle:
        totalBelumLapor > 0
          ? `${totalBelumLapor} kegiatan yang sudah disetujui belum memiliki laporan pasca kegiatan.`
          : 'Tidak ada tunggakan laporan kegiatan saat ini.',
    },
    monitoring: {
      title: 'Monitoring Mahasiswi',
      subtitle: 'Pantau status pengajuan, surat izin, dan pelaporan seluruh program studi.',
    },
    arsip: {
      title: 'Arsip Prestasi & OSOC',
      subtitle: 'Dokumentasi kegiatan terverifikasi lengkap dengan nomor registrasi bukti AKPAM.',
    },
  };

  const activeHeader = pageHeaderMap[currentView];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200/80">
        <p className="text-xs font-semibold text-[#16A3B2]">
          Bagian Eksternal DEMA UNIDA Gontor
        </p>
        <h2 className="text-xl font-bold text-slate-900 mt-0.5 tracking-tight">
          {activeHeader.title}
        </h2>
        <p className="text-xs text-slate-500 mt-1">{activeHeader.subtitle}</p>
      </div>

      {/* 1. OVERVIEW */}
      {currentView === 'overview' && (
        <div className="space-y-7">
          {/* 5 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 block">Mahasiswi Terlibat</span>
              <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-2">
                {totalMahasiswiTerlibat}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">Dari 5 prodi</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 block">Total Pengajuan</span>
              <p className="text-2xl font-bold text-[#0E5A7F] font-mono tabular-nums mt-2">
                {totalPengajuan}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">Semua kategori</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 block">Laporan Terverifikasi</span>
              <p className="text-2xl font-bold text-emerald-700 font-mono tabular-nums mt-2">
                {laporanTerkumpul}
              </p>
              <span className="text-[11px] text-emerald-600 mt-1 block">Bukti AKPAM terbit</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 block">Belum Melapor</span>
              <p className="text-2xl font-bold text-rose-600 font-mono tabular-nums mt-2">
                {totalBelumLapor}
              </p>
              <span className="text-[11px] text-rose-500 mt-1 block">Perlu pengingat</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 col-span-2 lg:col-span-1">
              <span className="text-xs text-slate-500 block">Menunggu Verifikasi</span>
              <p className="text-2xl font-bold text-amber-600 font-mono tabular-nums mt-2">
                {pengajuanMenunggu}
              </p>
              <span className="text-[11px] text-amber-600 mt-1 block">Perlu tinjauan</span>
            </div>
          </div>

          {/* OSOC Banner */}
          <div className="bg-[#0E5A7F] text-white rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-semibold text-[#6CE0E8]">
                One Student One Contribution (OSOC)
              </p>
              <h3 className="text-lg font-bold text-white">
                Indikator Partisipasi Unik Mahasiswi Berkontribusi
              </h3>
              <p className="text-xs text-cyan-50/85 leading-relaxed">
                Menghitung jumlah mahasiswi unik yang telah memiliki minimal satu kegiatan eksternal dengan laporan terverifikasi sah, tanpa duplikasi ganda.
              </p>
            </div>

            <div className="bg-white/10 rounded-xl p-4 border border-white/20 min-w-[230px] shrink-0 text-center">
              <div className="flex items-baseline justify-center gap-1.5 font-mono">
                <span className="text-3xl font-bold text-[#7CE0E8] tabular-nums">
                  {osocCount}
                </span>
                <span className="text-xs text-cyan-50/80">/ {targetOsoc} Mahasiswi</span>
              </div>
              <div className="w-full bg-black/25 h-2 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-[#7CE0E8] h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(osocPercentage, 100)}%` }}
                />
              </div>
              <span className="text-[11px] text-cyan-50/85 mt-2 block">
                {osocPercentage}% Capaian Kontribusi Unik
              </span>
            </div>
          </div>

          {/* 4 Charts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Distribusi per Program Studi
                  </h4>
                  <p className="text-xs text-slate-500">Partisipasi mahasiswi aktif</p>
                </div>
                <Users className="w-4 h-4 text-slate-400" />
              </div>

              <div className="space-y-3 pt-1">
                {Object.entries(prodiCounts).map(([pName, count]) => {
                  const percentage = Math.round((count / (maxProdiCount || 1)) * 100);
                  return (
                    <div key={pName} className="text-xs">
                      <div className="flex justify-between text-slate-700 mb-1.5">
                        <span className="font-medium truncate max-w-[210px]">{pName}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {count} Mahasiswi
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#16A3B2] h-full rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Mahasiswi Berprestasi per Semester
                  </h4>
                  <p className="text-xs text-slate-500">Kegiatan dengan laporan terverifikasi</p>
                </div>
                <Award className="w-4 h-4 text-emerald-600" />
              </div>

              <div className="pt-2 flex items-end justify-between h-40 gap-2.5 border-b border-slate-200 pb-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((smt) => {
                  const val = semesterPrestasiCounts[smt] || 0;
                  const height = val > 0 ? Math.min(val * 35, 115) : 8;
                  return (
                    <div key={smt} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[11px] font-mono font-semibold text-slate-700">
                        {val > 0 ? val : '-'}
                      </span>
                      <div
                        className={`w-full rounded-t ${
                          val > 0 ? 'bg-emerald-600' : 'bg-slate-200'
                        }`}
                        style={{ height: `${height}px` }}
                      />
                      <span className="text-[11px] text-slate-500 font-mono">S{smt}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Kegiatan Berdasarkan Kategori
                  </h4>
                  <p className="text-xs text-slate-500">Prestasi, Rekognisi, Mandiri, Belmawa</p>
                </div>
                <PieChart className="w-4 h-4 text-slate-400" />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-xs text-[#16A3B2] font-semibold block">Prestasi</span>
                  <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1 block">
                    {kategoriCounts.Prestasi}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-xs text-purple-700 font-semibold block">Rekognisi</span>
                  <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1 block">
                    {kategoriCounts.Rekognisi}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-xs text-amber-700 font-semibold block">Mandiri</span>
                  <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1 block">
                    {kategoriCounts.Mandiri}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-xs text-emerald-700 font-semibold block">Belmawa</span>
                  <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1 block">
                    {kategoriCounts.Belmawa}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Rasio Pengajuan vs Pelaporan
                  </h4>
                  <p className="text-xs text-slate-500">Kelengkapan LPJ pasca kegiatan</p>
                </div>
                <BarChart className="w-4 h-4 text-slate-400" />
              </div>

              <div className="space-y-4 pt-2 text-xs">
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="font-medium text-slate-700">Laporan Terverifikasi</span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {laporanTerkumpul} ({totalPengajuan > 0 ? Math.round((laporanTerkumpul / totalPengajuan) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full"
                      style={{
                        width: `${totalPengajuan > 0 ? (laporanTerkumpul / totalPengajuan) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="font-medium text-slate-700">Belum Melapor</span>
                    <span className="font-mono font-semibold text-rose-600">
                      {totalBelumLapor} ({totalPengajuan > 0 ? Math.round((totalBelumLapor / totalPengajuan) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-rose-500 h-full rounded-full"
                      style={{
                        width: `${totalPengajuan > 0 ? (totalBelumLapor / totalPengajuan) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1B. MONITORING MAHASISWI */}
      {currentView === 'monitoring' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">
                  Monitoring Administrasi Mahasiswi
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pantau status pengajuan, surat izin, dan pelaporan seluruh program studi
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama / NIM / kegiatan..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] w-48 sm:w-56"
                  />
                </div>

                <select
                  value={selectedProdi}
                  onChange={(e) => setSelectedProdi(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="all">Semua Prodi</option>
                  {prodiList.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedKategori}
                  onChange={(e) => setSelectedKategori(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="Prestasi">Prestasi</option>
                  <option value="Rekognisi">Rekognisi</option>
                  <option value="Mandiri">Mandiri</option>
                  <option value="Belmawa">Belmawa</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="px-6 py-3.5">Mahasiswi (Ketua)</th>
                    <th className="px-4 py-3.5">Kegiatan</th>
                    <th className="px-4 py-3.5">Pengajuan</th>
                    <th className="px-4 py-3.5">Surat Izin</th>
                    <th className="px-4 py-3.5">Laporan</th>
                    <th className="px-6 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMonitoringList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-slate-400">
                        Tidak ada data monitoring yang sesuai.
                      </td>
                    </tr>
                  ) : (
                    filteredMonitoringList.map((keg) => (
                      <tr key={keg.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900">{keg.pengaju.nama}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            <span className="font-mono">{keg.pengaju.nim}</span> · {keg.pengaju.prodi} · Smt {keg.pengaju.semester}
                          </p>
                        </td>

                        <td className="px-4 py-4 max-w-xs">
                          <p className="font-medium text-slate-900 line-clamp-1">
                            {keg.namaKegiatan}
                          </p>
                          <p className="text-[11px] text-[#16A3B2] mt-0.5">
                            {keg.kategoriKegiatan} · {keg.tingkatKegiatan}
                          </p>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap font-medium">
                          <span
                            className={
                              keg.status === 'disetujui'
                                ? 'text-emerald-700'
                                : keg.status === 'menunggu_verifikasi'
                                ? 'text-amber-700'
                                : keg.status === 'perlu_revisi'
                                ? 'text-rose-700'
                                : 'text-slate-600'
                            }
                          >
                            {keg.status === 'disetujui'
                              ? 'Disetujui'
                              : keg.status === 'menunggu_verifikasi'
                              ? 'Menunggu'
                              : keg.status === 'perlu_revisi'
                              ? 'Perlu Revisi'
                              : 'Ditolak'}
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          {!keg.suratIzin ? (
                            <span className="text-slate-400">Belum Diajukan</span>
                          ) : keg.suratIzin.status === 'siap_diambil' ? (
                            <span className="text-emerald-700 font-semibold">Siap Diambil</span>
                          ) : keg.suratIzin.status === 'sudah_diambil' ? (
                            <span className="text-slate-700">Sudah Diambil</span>
                          ) : (
                            <span className="text-amber-700">Sedang Diproses</span>
                          )}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          {!keg.laporan ? (
                            <span className="text-rose-600 font-medium">Belum Melapor</span>
                          ) : keg.laporan.status === 'disetujui' ? (
                            <span className="text-emerald-700 font-semibold">Disetujui</span>
                          ) : (
                            <span className="text-amber-700">Menunggu Verifikasi</span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => openDetailModal(keg)}
                            className="px-3 py-1.5 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md font-medium text-[11px] transition-colors"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
      )}

      {/* 2. VERIFIKASI PENGAJUAN */}
      {currentView === 'pengajuan' && (
        <div className="space-y-5">
          {pengajuanList.map((keg) => (
            <div
              key={keg.id}
              className="bg-white p-6 rounded-xl border border-slate-200 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-800">{keg.noRegistrasi}</span>
                  <span>·</span>
                  <span>{keg.tanggalPengajuan}</span>
                  <span>·</span>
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
                    ? 'Disetujui'
                    : keg.status === 'menunggu_verifikasi'
                    ? 'Menunggu Verifikasi'
                    : keg.status === 'perlu_revisi'
                    ? 'Perlu Revisi'
                    : 'Ditolak'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                <div className="md:col-span-2 space-y-2">
                  <h3 className="font-bold text-base text-slate-900">{keg.namaKegiatan}</h3>
                  <p className="text-slate-600">
                    Penyelenggara: <span className="font-medium text-slate-800">{keg.instansiPenyelenggara}</span>
                  </p>
                  <p className="text-slate-600">
                    Pengaju: <span className="font-medium text-slate-800">{keg.pengaju.nama}</span> ({keg.pengaju.nim} · {keg.pengaju.prodi} · Smt {keg.pengaju.semester})
                  </p>
                  <p className="text-slate-500">
                    Peserta: {keg.anggota.map((m) => m.nama).join(', ')} ({keg.partisipasi})
                  </p>
                </div>

                <div className="md:border-l md:border-slate-100 md:pl-6 space-y-1.5 text-[11px] font-mono text-slate-600">
                  <span className="font-sans font-semibold text-slate-800 block text-xs mb-1">
                    Berkas Terlampir
                  </span>
                  <div className="truncate">✓ {keg.dokumen.suratTugasMahasiswa.name}</div>
                  <div className="truncate">✓ {keg.dokumen.suratTugasDosen.name}</div>
                  <div className="truncate">✓ {keg.dokumen.proposalKegiatan.name}</div>
                  <div className="truncate">✓ {keg.dokumen.skLoa.name}</div>
                </div>
              </div>

              {keg.catatanRevisi && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                  <strong>Catatan Revisi:</strong> {keg.catatanRevisi}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => openDetailModal(keg)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Periksa Dokumen & Timeline</span>
                </button>

                <div>
                  {keg.status !== 'disetujui' ? (
                    <button
                      onClick={() => handleOpenReview(keg, 'pengajuan')}
                      className="px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      Tinjau & Ambil Keputusan
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Telah Disetujui</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. VERIFIKASI LAPORAN */}
      {currentView === 'laporan' && (
        <div className="space-y-5">
          {pengajuanList.filter((p) => p.laporan).length === 0 ? (
            <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-xs text-slate-400">
              Belum ada laporan kegiatan yang masuk untuk diverifikasi.
            </div>
          ) : (
            pengajuanList
              .filter((p) => p.laporan)
              .map((keg) => {
                const lap = keg.laporan!;
                const hasSafeWebUrl =
                  /^https?:\/\//i.test(lap.urlLamanPenyelenggara?.trim() || '');
                const reportFiles = [
                  { label: 'Surat Keterangan', file: lap.suratIzinPenyelenggara },
                  { label: 'Scan LPJ', file: lap.scanLpj },
                  { label: 'Foto UPP', file: lap.fotoUpp },
                ];
                return (
                  <div
                    key={keg.id}
                    className="bg-white p-6 rounded-xl border border-slate-200 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">{keg.noRegistrasi}</span>
                        <span>·</span>
                        <span>Dilaporkan {lap.tanggalLapor}</span>
                      </div>

                      <span
                        className={`text-xs font-semibold ${
                          lap.status === 'disetujui'
                            ? 'text-emerald-700'
                            : lap.status === 'menunggu_verifikasi'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {lap.status === 'disetujui'
                          ? 'Disetujui'
                          : lap.status === 'menunggu_verifikasi'
                          ? 'Menunggu Verifikasi'
                          : 'Perlu Revisi'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                      <div className="md:col-span-2 space-y-2">
                        <h3 className="font-bold text-base text-slate-900">{keg.namaKegiatan}</h3>
                        {lap.prestasiCapaian && (
                          <p className="text-emerald-700 font-semibold">
                            Capaian: {lap.prestasiCapaian}
                          </p>
                        )}
                        <p className="text-slate-600">
                          Pelaksanaan: <span className="font-medium text-slate-800">{lap.pelaksanaan}</span> ({lap.tanggalMulai} s/d {lap.tanggalSelesai})
                        </p>
                        <p className="text-slate-500">
                          Peserta ({keg.anggota.length} Mahasiswi): {keg.anggota.map((m) => m.nama).join(', ')}
                        </p>
                        {hasSafeWebUrl && (
                          <a
                            href={lap.urlLamanPenyelenggara.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0E5A7F] hover:underline"
                          >
                            <Globe className="w-3.5 h-3.5 text-[#16A3B2]" />
                            <span className="truncate max-w-md">{lap.urlLamanPenyelenggara}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        )}
                      </div>

                      <div className="md:border-l md:border-slate-100 md:pl-6 space-y-2 text-[11px]">
                        <span className="font-sans font-semibold text-slate-800 block text-xs">
                          Berkas LPJ & UPP
                        </span>
                        {reportFiles.map(({ label, file }) => (
                          <div
                            key={label}
                            className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5"
                          >
                            <div className="min-w-0">
                              <span className="block font-semibold text-slate-700">{label}</span>
                              <span className="block font-mono text-[10px] text-slate-500 truncate">
                                {file.name}
                              </span>
                            </div>
                            {isOpenableDocumentUrl(file.url) ? (
                              <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#EBF7F9] hover:bg-[#d7eff3] text-[#0E5A7F] font-semibold shrink-0 transition-colors"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Buka</span>
                              </a>
                            ) : (
                              <span className="text-[10px] text-slate-400 shrink-0">—</span>
                            )}
                          </div>
                        ))}
                        {lap.nomorVerifikasiAkpam && (
                          <div className="pt-1 text-emerald-700 font-semibold font-mono">
                            No. AKPAM: {lap.nomorVerifikasiAkpam}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetailModal(keg)}
                          className="px-3 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Periksa Detail & Timeline</span>
                        </button>

                        {lap.status === 'disetujui' && (
                          <button
                            onClick={() => openAkpamModal(keg)}
                            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>Preview Bukti AKPAM Anggota</span>
                          </button>
                        )}
                      </div>

                      <div>
                        {lap.status !== 'disetujui' ? (
                          <button
                            onClick={() => handleOpenReview(keg, 'laporan')}
                            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition-colors"
                          >
                            Tinjau & Setujui Laporan
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Laporan Disetujui</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      )}

      {/* 4. BELUM MELAPOR */}
      {currentView === 'belum_lapor' && (
        <div className="space-y-4">
          {belumLaporList.map((keg) => (
            <div
              key={keg.id}
              className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-800">{keg.noRegistrasi}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-rose-600 font-medium">Selesai pada {keg.tanggalSelesai}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{keg.namaKegiatan}</h4>
                <p className="text-xs text-slate-600">
                  Ketua: <span className="font-medium text-slate-800">{keg.pengaju.nama}</span> ({keg.pengaju.nim} · {keg.pengaju.prodi}) ·{' '}
                  <span className="font-mono text-[#16A3B2]">{keg.pengaju.telegramId}</span>
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => handleSendTelegramReminder(keg)}
                  className="px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white font-semibold text-xs rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {telegramAlertSent === keg.id ? 'Pengingat Terkirim' : 'Kirim Pengingat Telegram'}
                  </span>
                </button>
                <button
                  onClick={() => openDetailModal(keg)}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition-colors"
                >
                  Detail
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. ARSIP PRESTASI */}
      {currentView === 'arsip' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pengajuanList
            .filter((p) => p.laporan && p.laporan.status === 'disetujui')
            .map((keg) => (
              <div
                key={keg.id}
                className="bg-white p-6 rounded-xl border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#16A3B2]">
                    {keg.kategoriKegiatan} · {keg.tingkatKegiatan}
                  </span>
                  <span className="font-mono text-slate-400">
                    {keg.laporan?.nomorVerifikasiAkpam}
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-sm leading-snug">
                  {keg.namaKegiatan}
                </h4>

                <p className="text-xs text-emerald-700 font-semibold">
                  {keg.laporan?.prestasiCapaian || 'Peserta Delegasi Berprestasi'}
                </p>

                <div className="text-xs text-slate-600 space-y-1 pt-1">
                  <p>Penyelenggara: {keg.instansiPenyelenggara}</p>
                  <p>
                    Peserta ({keg.anggota.length}): {keg.anggota.map((m) => `${m.nama} (${m.prodi})`).join(', ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">
                    Disetujui {keg.laporan?.tanggalDisetujui}
                  </span>
                  <button
                    onClick={() => openAkpamModal(keg)}
                    className="px-3.5 py-1.5 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
                  >
                    <Award className="w-3.5 h-3.5 text-[#6CE0E8]" />
                    <span>Lihat Sertifikat AKPAM</span>
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* MODAL TINJAU */}
      {showConfirmModal && reviewModalKeg && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h4 className="font-bold text-slate-900 text-sm">
                {reviewActionType === 'pengajuan'
                  ? 'Verifikasi Pengajuan Kegiatan'
                  : 'Verifikasi Laporan & Terbitkan AKPAM'}
              </h4>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Tutup modal"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <p className="font-bold text-slate-900 text-sm">{reviewModalKeg.namaKegiatan}</p>
                <p className="text-slate-500 mt-1">
                  Pengaju: {reviewModalKeg.pengaju.nama} ({reviewModalKeg.pengaju.nim} · {reviewModalKeg.pengaju.prodi})
                </p>
              </div>

              {/* Detail & Berkas untuk Review Pengajuan */}
              {reviewActionType === 'pengajuan' && (
                <div className="space-y-2">
                  <span className="font-semibold text-slate-700 block">
                    Tinjau Berkas Persyaratan Pengajuan
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { label: '1. Surat Tugas Mahasiswa', file: reviewModalKeg.dokumen.suratTugasMahasiswa },
                      { label: '2. Surat Tugas Dosen', file: reviewModalKeg.dokumen.suratTugasDosen },
                      { label: '3. Proposal / Rundown', file: reviewModalKeg.dokumen.proposalKegiatan },
                      { label: '4. SK / LoA Penyelenggara', file: reviewModalKeg.dokumen.skLoa },
                    ].map(({ label, file }) => (
                      <div
                        key={label}
                        className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-800 block text-[11px]">{label}</span>
                          <span className="font-mono text-[10px] text-slate-500 block truncate">
                            {file.name}
                          </span>
                        </div>
                        {isOpenableDocumentUrl(file.url) ? (
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EBF7F9] hover:bg-[#d7eff3] text-[#0E5A7F] font-semibold text-[11px] shrink-0 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Buka</span>
                          </a>
                        ) : (
                          <span className="text-[10px] text-slate-400 shrink-0">Tidak tersedia</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detail & Berkas untuk Review Laporan */}
              {reviewActionType === 'laporan' && reviewModalKeg.laporan && (
                <div className="space-y-3">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                        Bentuk & Tanggal Pelaksanaan
                      </span>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {reviewModalKeg.laporan.pelaksanaan} ({reviewModalKeg.laporan.tanggalMulai} s/d {reviewModalKeg.laporan.tanggalSelesai})
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                        Capaian / Prestasi
                      </span>
                      <p className="font-semibold text-emerald-700 mt-0.5">
                        {reviewModalKeg.laporan.prestasiCapaian || 'Peserta Delegasi'}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                        URL Laman Resmi / Publikasi
                      </span>
                      {/^https?:\/\//i.test(reviewModalKeg.laporan.urlLamanPenyelenggara?.trim() || '') ? (
                        <a
                          href={reviewModalKeg.laporan.urlLamanPenyelenggara.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#0E5A7F] hover:underline font-medium mt-0.5 break-all"
                        >
                          <Globe className="w-3.5 h-3.5 text-[#16A3B2] shrink-0" />
                          <span>{reviewModalKeg.laporan.urlLamanPenyelenggara}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-500 mt-0.5 block">
                          {reviewModalKeg.laporan.urlLamanPenyelenggara || '-'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-semibold text-slate-700 block">
                      Tinjau Berkas Laporan (LPJ & UPP)
                    </span>
                    {[
                      { label: '1. Surat Keterangan / Izin Penyelenggara', file: reviewModalKeg.laporan.suratIzinPenyelenggara },
                      { label: '2. Pindaian LPJ Lengkap', file: reviewModalKeg.laporan.scanLpj },
                      { label: '3. Foto Dokumentasi UPP', file: reviewModalKeg.laporan.fotoUpp },
                    ].map(({ label, file }) => {
                      const isBlob = file.url?.startsWith('blob:');
                      const isImage =
                        /\.(jpe?g|png|webp)$/i.test(file.name) &&
                        /^https?:\/\//i.test(file.url || '');
                      return (
                        <div
                          key={label}
                          className="p-3 bg-white rounded-xl border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className="w-4 h-4 text-[#16A3B2] shrink-0" />
                              <div className="min-w-0">
                                <span className="font-semibold text-slate-800 block text-[11px]">
                                  {label}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500 block truncate">
                                  {file.name} {file.size ? `· ${file.size}` : ''}
                                </span>
                              </div>
                            </div>
                            {isOpenableDocumentUrl(file.url) ? (
                              <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0E5A7F] hover:bg-[#0A4665] text-white font-semibold text-[11px] shrink-0 transition-colors"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Buka File</span>
                              </a>
                            ) : (
                              <span className="text-[10px] text-slate-400 shrink-0">Tidak tersedia</span>
                            )}
                          </div>
                          {isBlob && (
                            <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-1">
                              File ini masih berformat lokal browser pengaju. Buat bucket privat <span className="font-mono font-semibold">dokumen-kegiatan</span> di Supabase Storage agar file bisa dibuka dari akun Admin.
                            </p>
                          )}
                          {isImage && (
                            <img
                              src={file.url}
                              alt={`Pratinjau ${label}`}
                              className="w-full max-h-48 object-contain rounded-lg border border-slate-200 bg-slate-50"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  Catatan Revisi / Keterangan (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={catatanRevisiInput}
                  onChange={(e) => setCatatanRevisiInput(e.target.value)}
                  placeholder="Isi catatan apabila meminta revisi berkas atau alasan penolakan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                />
              </div>

              {reviewActionType === 'laporan' && (
                <p className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 text-[11px] leading-relaxed">
                  Persetujuan laporan akan langsung menerbitkan dokumen Bukti Pelaporan AKPAM individual untuk seluruh {reviewModalKeg.anggota.length} peserta.
                </p>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-semibold"
              >
                Batal
              </button>

              <div className="flex items-center gap-2">
                {reviewActionType === 'pengajuan' ? (
                  <>
                    <button
                      type="button"
                      onClick={handleRejectPengajuan}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs rounded-lg border border-rose-200"
                    >
                      Tolak
                    </button>
                    <button
                      type="button"
                      onClick={handleRevisiPengajuan}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs rounded-lg"
                    >
                      Minta Revisi
                    </button>
                    <button
                      type="button"
                      onClick={handleApprovePengajuan}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg"
                    >
                      Setujui Pengajuan
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleRevisiLaporan}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs rounded-lg"
                    >
                      Minta Revisi LPJ
                    </button>
                    <button
                      type="button"
                      onClick={handleApproveLaporan}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg"
                    >
                      Setujui & Terbitkan AKPAM
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
