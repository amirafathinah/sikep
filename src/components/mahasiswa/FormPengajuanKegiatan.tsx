import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Mahasiswa,
  KegiatanKategori,
  TingkatKegiatan,
  PartisipasiTipe,
  DokumenFile,
} from '../../types';
import {
  User,
  Users,
  Search,
  Plus,
  Trash2,
  Upload,
  FileCheck,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export const FormPengajuanKegiatan: React.FC = () => {
  const { currentStudent, students, prodiList, submitPengajuan, setActiveTab } = useApp();

  // Bagian 1: Data Pengaju
  const [namaPengaju, setNamaPengaju] = useState(currentStudent.nama);
  const [nimPengaju, setNimPengaju] = useState(currentStudent.nim);
  const [prodiPengaju, setProdiPengaju] = useState(currentStudent.prodi);
  const [semesterPengaju, setSemesterPengaju] = useState(currentStudent.semester);
  const [kategoriPengaju, setKategoriPengaju] = useState(currentStudent.kategori);
  const [kamarPengaju, setKamarPengaju] = useState(currentStudent.kamar);
  const [dosenPembimbing, setDosenPembimbing] = useState(currentStudent.dosenPembimbing);
  const [telegramId, setTelegramId] = useState(currentStudent.telegramId);

  // Bagian 2: Informasi Kegiatan
  const [kategoriKegiatan, setKategoriKegiatan] = useState<KegiatanKategori>('Prestasi');
  const [tingkatKegiatan, setTingkatKegiatan] = useState<TingkatKegiatan>('Nasional');
  const [namaKegiatan, setNamaKegiatan] = useState('');
  const [instansiPenyelenggara, setInstansiPenyelenggara] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [partisipasi, setPartisipasi] = useState<PartisipasiTipe>('kelompok');

  // Bagian 3: Anggota Kelompok
  const [anggota, setAnggota] = useState<Mahasiswa[]>([currentStudent]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Bagian 4: Dokumen Persyaratan
  const [suratTugasMahasiswa, setSuratTugasMahasiswa] = useState<DokumenFile>({
    name: 'Surat_Tugas_Fakultas_2026.pdf',
    url: '#',
    size: '1.2 MB',
    uploadDate: new Date().toLocaleDateString('id-ID'),
  });
  const [suratTugasDosen, setSuratTugasDosen] = useState<DokumenFile>({
    name: 'ST_Dosen_Pembimbing.pdf',
    url: '#',
    size: '850 KB',
    uploadDate: new Date().toLocaleDateString('id-ID'),
  });
  const [proposalKegiatan, setProposalKegiatan] = useState<DokumenFile>({
    name: 'Proposal_dan_Rundown_Lomba.pdf',
    url: '#',
    size: '2.8 MB',
    uploadDate: new Date().toLocaleDateString('id-ID'),
  });
  const [skLoa, setSkLoa] = useState<DokumenFile>({
    name: 'Letter_of_Acceptance_LoA.pdf',
    url: '#',
    size: '950 KB',
    uploadDate: new Date().toLocaleDateString('id-ID'),
  });

  const [errorMessage, setErrorMessage] = useState('');
  const [successSubmitted, setSuccessSubmitted] = useState(false);

  // Filter students for search in add member
  const filteredStudents = students.filter((s) => {
    const isAlreadyMember = anggota.some((m) => m.nim === s.nim);
    const matchesSearch =
      s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nim.includes(searchQuery);
    return !isAlreadyMember && matchesSearch;
  });

  const handleAddMember = (student: Mahasiswa) => {
    setAnggota((prev) => [...prev, student]);
    setSearchQuery('');
    setShowSearchModal(false);
  };

  const handleRemoveMember = (nim: string) => {
    if (nim === currentStudent.nim) return; // cannot remove leader
    setAnggota((prev) => prev.filter((m) => m.nim !== nim));
  };

  const handleQuickPreset = (type: 'lktin' | 'debat' | 'ai') => {
    if (type === 'lktin') {
      setNamaKegiatan('Lomba Karya Tulis Ilmiah Nasional (LKTIN) Sains Terapan');
      setInstansiPenyelenggara('Institut Teknologi Sepuluh Nopember (ITS) Surabaya');
      setKategoriKegiatan('Prestasi');
      setTingkatKegiatan('Nasional');
      setTanggalMulai('2026-11-18');
      setTanggalSelesai('2026-11-21');
      setPartisipasi('kelompok');
      // Add Nabila Azzahra and Siti Rahmawati
      const nabila = students.find((s) => s.nim === '432021611005');
      const siti = students.find((s) => s.nim === '432021611012');
      const newMembers = [currentStudent];
      if (nabila) newMembers.push(nabila);
      if (siti) newMembers.push(siti);
      setAnggota(newMembers);
    } else if (type === 'debat') {
      setNamaKegiatan('Musabaqah Munazharah Ilmiah Bahasa Arab se-ASEAN');
      setInstansiPenyelenggara('Universitas Islam Antarabangsa Sultan Abdul Halim Mu\'adzam Shah');
      setKategoriKegiatan('Prestasi');
      setTingkatKegiatan('Internasional');
      setTanggalMulai('2026-12-01');
      setTanggalSelesai('2026-12-05');
      setPartisipasi('kelompok');
      const zahra = students.find((s) => s.nim === '412021521044');
      const aisyah = students.find((s) => s.nim === '412020521018');
      const newMembers = [currentStudent];
      if (zahra) newMembers.push(zahra);
      if (aisyah) newMembers.push(aisyah);
      setAnggota(newMembers);
    } else {
      setNamaKegiatan('Call for Papers & Seminar Internasional AI & Sustainable Tech');
      setInstansiPenyelenggara('IEEE Indonesia Section');
      setKategoriKegiatan('Rekognisi');
      setTingkatKegiatan('Internasional');
      setTanggalMulai('2026-11-28');
      setTanggalSelesai('2026-11-29');
      setPartisipasi('individu');
      setAnggota([currentStudent]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!namaKegiatan.trim()) {
      setErrorMessage('Harap masukkan nama kegiatan.');
      return;
    }
    if (!instansiPenyelenggara.trim()) {
      setErrorMessage('Harap masukkan nama instansi penyelenggara.');
      return;
    }
    if (!tanggalMulai || !tanggalSelesai) {
      setErrorMessage('Harap lengkapi tanggal mulai dan tanggal selesai kegiatan.');
      return;
    }
    if (new Date(tanggalSelesai) < new Date(tanggalMulai)) {
      setErrorMessage('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
      return;
    }
    if (partisipasi === 'kelompok' && anggota.length < 2) {
      setErrorMessage('Pengajuan kelompok minimal terdiri dari 2 orang (ketua dan 1 anggota).');
      return;
    }

    submitPengajuan({
      kategoriKegiatan,
      tingkatKegiatan,
      namaKegiatan,
      instansiPenyelenggara,
      tanggalMulai,
      tanggalSelesai,
      partisipasi,
      anggota: partisipasi === 'individu' ? [currentStudent] : anggota,
      dokumen: {
        suratTugasMahasiswa,
        suratTugasDosen,
        proposalKegiatan,
        skLoa,
      },
    });

    setSuccessSubmitted(true);
    setTimeout(() => {
      setActiveTab('riwayat');
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Form */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#142B4A] text-[#E7B64B] uppercase tracking-wider">
              Formulir Terpadu DEMA
            </span>
            <span className="text-xs text-slate-500">Siklus Perizinan Eksternal</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Formulir Pengajuan Izin Kegiatan Eksternal
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Lengkapi formulir di bawah ini untuk pengajuan perizinan individu atau delegasi kelompok.
          </p>
        </div>

        {/* Quick Demo Preset Filler */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <span className="text-[11px] text-slate-500 hidden md:inline">Contoh Cepat:</span>
          <button
            type="button"
            onClick={() => handleQuickPreset('lktin')}
            className="px-2.5 py-1 text-xs bg-[#EAF2FA] hover:bg-blue-100 text-[#142B4A] font-medium rounded border border-[#3977B8]/30 transition-colors"
          >
            LKTIN (Kelompok)
          </button>
          <button
            type="button"
            onClick={() => handleQuickPreset('debat')}
            className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded transition-colors"
          >
            Debat ASEAN
          </button>
        </div>
      </div>

      {successSubmitted && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-bold text-sm">Pengajuan Berhasil Disimpan!</p>
            <p className="text-xs text-emerald-700">
              Sedang mengarahkan ke halaman Riwayat Pengajuan & Timeline Status...
            </p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 p-4 rounded-xl flex items-center gap-3 text-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ================= BAGIAN 1: INFORMASI PENGAJU ================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#142B4A] text-white flex items-center justify-center font-bold text-xs">
                1
              </span>
              <h3 className="font-bold text-slate-900 text-sm">
                Bagian 1: Informasi Pengaju (Ketua Delegasi)
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">Data otomatis terhubung dengan akun Anda</span>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={namaPengaju}
                onChange={(e) => setNamaPengaju(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] bg-slate-50/50"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">NIM</label>
              <input
                type="text"
                value={nimPengaju}
                readOnly
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 font-mono text-slate-600 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Program Studi</label>
              <select
                value={prodiPengaju}
                onChange={(e) => setProdiPengaju(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] bg-white"
              >
                {prodiList.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Semester</label>
                <select
                  value={semesterPengaju}
                  onChange={(e) => setSemesterPengaju(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kategori</label>
                <select
                  value={kategoriPengaju}
                  onChange={(e) => setKategoriPengaju(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] bg-white font-medium text-[#3977B8]"
                >
                  <option value="CR">CR (Calon Reguler)</option>
                  <option value="CG 1">CG 1 (Calon Guru 1)</option>
                  <option value="CG 2">CG 2 (Calon Guru 2)</option>
                  <option value="CG 3">CG 3 (Calon Guru 3)</option>
                  <option value="CG 4">CG 4 (Calon Guru 4)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Kamar Asrama</label>
              <input
                type="text"
                value={kamarPengaju}
                onChange={(e) => setKamarPengaju(e.target.value)}
                placeholder="cth: Asrama Khadijah Lt. 2 / No. 14"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Dosen Pembimbing</label>
              <input
                type="text"
                value={dosenPembimbing}
                onChange={(e) => setDosenPembimbing(e.target.value)}
                placeholder="Nama Dosen Pembimbing beserta Gelar"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">
                ID Telegram Mahasiswa (Wajib untuk koordinasi mendesak & notifikasi perizinan)
              </label>
              <input
                type="text"
                value={telegramId}
                onChange={(e) => setTelegramId(e.target.value)}
                placeholder="@username_telegram"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] font-mono"
                required
              />
            </div>
          </div>
        </div>

        {/* ================= BAGIAN 2: INFORMASI KEGIATAN ================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#142B4A] text-white flex items-center justify-center font-bold text-xs">
                2
              </span>
              <h3 className="font-bold text-slate-900 text-sm">
                Bagian 2: Informasi Kegiatan
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">Rincian nama dan jadwal agenda eksternal</span>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Kategori Kegiatan</label>
              <select
                value={kategoriKegiatan}
                onChange={(e) => setKategoriKegiatan(e.target.value as KegiatanKategori)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] bg-white font-medium text-slate-900"
              >
                <option value="Prestasi">Prestasi (Lomba, Sayembara, Turnamen)</option>
                <option value="Rekognisi">Rekognisi (Pemakalah Seminar, Narasumber, Juri)</option>
                <option value="Mandiri">Mandiri (Workshop, Pelatihan Khusus, Studi Banding)</option>
                <option value="Belmawa">Belmawa (Program Kemendikbudristek / Simbelmawa)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Tingkat Kegiatan</label>
              <select
                value={tingkatKegiatan}
                onChange={(e) => setTingkatKegiatan(e.target.value as TingkatKegiatan)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8] bg-white font-medium text-slate-900"
              >
                <option value="Provinsi">Provinsi / Regional</option>
                <option value="Nasional">Nasional</option>
                <option value="Internasional">Internasional</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Nama Kegiatan Lengkap</label>
              <input
                type="text"
                value={namaKegiatan}
                onChange={(e) => setNamaKegiatan(e.target.value)}
                placeholder="cth: Lomba Karya Tulis Ilmiah Nasional (LKTIN) Inovasi Kampus 2026"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Instansi Penyelenggara</label>
              <input
                type="text"
                value={instansiPenyelenggara}
                onChange={(e) => setInstansiPenyelenggara(e.target.value)}
                placeholder="cth: Universitas Brawijaya Malang bekerjasama dengan Balai Pengembangan Talenta Indonesia"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Tanggal Mulai Pelaksanaan</label>
              <input
                type="date"
                value={tanggalMulai}
                onChange={(e) => setTanggalMulai(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Tanggal Selesai Pelaksanaan</label>
              <input
                type="date"
                value={tanggalSelesai}
                onChange={(e) => setTanggalSelesai(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1.5">Bentuk Partisipasi</label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`p-3 rounded-lg border cursor-pointer flex items-center gap-3 transition-colors ${
                    partisipasi === 'individu'
                      ? 'border-[#3977B8] bg-[#EAF2FA] text-[#142B4A]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="partisipasi"
                    checked={partisipasi === 'individu'}
                    onChange={() => {
                      setPartisipasi('individu');
                      setAnggota([currentStudent]);
                    }}
                    className="text-[#3977B8]"
                  />
                  <div>
                    <span className="font-bold block">Individu</span>
                    <span className="text-[11px] text-slate-500">1 Orang (Hanya pengaju)</span>
                  </div>
                </label>

                <label
                  className={`p-3 rounded-lg border cursor-pointer flex items-center gap-3 transition-colors ${
                    partisipasi === 'kelompok'
                      ? 'border-[#3977B8] bg-[#EAF2FA] text-[#142B4A]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="partisipasi"
                    checked={partisipasi === 'kelompok'}
                    onChange={() => setPartisipasi('kelompok')}
                    className="text-[#3977B8]"
                  />
                  <div>
                    <span className="font-bold block">Kelompok / Delegasi</span>
                    <span className="text-[11px] text-slate-500">Tim (Ketua + Anggota delegasi)</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ================= BAGIAN 3: ANGGOTA KELOMPOK ================= */}
        {partisipasi === 'kelompok' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#142B4A] text-white flex items-center justify-center font-bold text-xs">
                  3
                </span>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Bagian 3: Anggota Kelompok
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Ketua pengajuan otomatis menjadi ketua. Tambahkan mahasiswa lain berdasarkan NIM atau Nama.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowSearchModal(true)}
                className="px-3 py-1.5 bg-[#142B4A] hover:bg-[#1f3c64] text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Anggota</span>
              </button>
            </div>

            <div className="p-5">
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {anggota.map((mhs, idx) => {
                  const isLeader = mhs.nim === currentStudent.nim;
                  return (
                    <div
                      key={mhs.nim}
                      className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                            isLeader
                              ? 'bg-[#142B4A] text-[#E7B64B]'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{mhs.nama}</span>
                            {isLeader ? (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300">
                                KETUA TIM
                              </span>
                            ) : (
                              <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                                ANGGOTA
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                            NIM: {mhs.nim} · {mhs.prodi} · Semester {mhs.semester} · {mhs.kategori}
                          </div>
                        </div>
                      </div>

                      {!isLeader && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(mhs.nim)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                          title="Hapus dari daftar anggota"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                * Anggota yang ditambahkan akan otomatis terdaftar sebagai peserta kegiatan dan berhak memperoleh Bukti Pelaporan AKPAM individual setelah kegiatan selesai dilaporkan.
              </p>
            </div>
          </div>
        )}

        {/* Modal Cari Mahasiswa */}
        {showSearchModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Cari Mahasiswa UNIDA Gontor</h4>
                  <p className="text-xs text-slate-500">Cari berdasarkan Nama Lengkap atau NIM</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSearchModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik nama mahasiswa atau NIM..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#3977B8]"
                    autoFocus
                  />
                </div>

                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {filteredStudents.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      {searchQuery
                        ? 'Mahasiswa tidak ditemukan atau sudah ditambahkan.'
                        : 'Ketik kata kunci untuk mencari mahasiswa.'}
                    </div>
                  ) : (
                    filteredStudents.map((s) => (
                      <div
                        key={s.nim}
                        className="p-3 flex items-center justify-between hover:bg-blue-50/50 transition-colors text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{s.nama}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            NIM: {s.nim} · {s.prodi} · Smt {s.semester} ({s.kategori})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddMember(s)}
                          className="px-2.5 py-1 bg-[#3977B8] hover:bg-[#2e629a] text-white text-xs font-semibold rounded transition-colors"
                        >
                          Pilih
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-3 bg-slate-50 border-t border-slate-200 text-right">
                <button
                  type="button"
                  onClick={() => setShowSearchModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= BAGIAN 4: DOKUMEN PERSYARATAN ================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#142B4A] text-white flex items-center justify-center font-bold text-xs">
                4
              </span>
              <h3 className="font-bold text-slate-900 text-sm">
                Bagian 4: Dokumen Persyaratan
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">Format PDF / Dokumen Resmi (Maks 10MB)</span>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* 1. Surat Tugas Mahasiswa */}
            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">
                    1. Surat Tugas Mahasiswa
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Dari Dekan Fakultas / Ka. Prodi
                  </span>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                  Terunggah
                </span>
              </div>
              <div className="mt-2.5 p-2 bg-white rounded border border-slate-200 flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-[200px]">
                  {suratTugasMahasiswa.name}
                </span>
                <span className="text-[10px] text-slate-400">{suratTugasMahasiswa.size}</span>
              </div>
            </div>

            {/* 2. Surat Tugas Dosen Pembimbing */}
            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">
                    2. Surat Tugas Dosen Pembimbing
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Surat tugas pendampingan resmi
                  </span>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                  Terunggah
                </span>
              </div>
              <div className="mt-2.5 p-2 bg-white rounded border border-slate-200 flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-[200px]">
                  {suratTugasDosen.name}
                </span>
                <span className="text-[10px] text-slate-400">{suratTugasDosen.size}</span>
              </div>
            </div>

            {/* 3. Proposal Kegiatan / Rundown */}
            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">
                    3. Proposal Kegiatan / Rundown
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Timing dan jadwal kegiatan lengkap
                  </span>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                  Terunggah
                </span>
              </div>
              <div className="mt-2.5 p-2 bg-white rounded border border-slate-200 flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-[200px]">
                  {proposalKegiatan.name}
                </span>
                <span className="text-[10px] text-slate-400">{proposalKegiatan.size}</span>
              </div>
            </div>

            {/* 4. SK Penerimaan / LoA */}
            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">
                    4. SK Penerimaan / LoA Penyelenggara
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Bukti lolos seleksi / undangan resmi
                  </span>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                  Terunggah
                </span>
              </div>
              <div className="mt-2.5 p-2 bg-white rounded border border-slate-200 flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-[200px]">
                  {skLoa.name}
                </span>
                <span className="text-[10px] text-slate-400">{skLoa.size}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#142B4A] hover:bg-[#1f3c64] text-white font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center gap-2"
          >
            <span>Kirim Pengajuan Kegiatan</span>
            <FileCheck className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
