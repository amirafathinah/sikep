import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { FileUploadField } from '../common/FileUploadField';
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
  const { user } = useAuth();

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

  // Bagian 4: Dokumen Persyaratan (Upload PDF asli)
  const [suratTugasMahasiswa, setSuratTugasMahasiswa] = useState<DokumenFile | null>(null);
  const [suratTugasDosen, setSuratTugasDosen] = useState<DokumenFile | null>(null);
  const [proposalKegiatan, setProposalKegiatan] = useState<DokumenFile | null>(null);
  const [skLoa, setSkLoa] = useState<DokumenFile | null>(null);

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
    if (!suratTugasMahasiswa || !suratTugasDosen || !proposalKegiatan || !skLoa) {
      setErrorMessage('Harap unggah seluruh 4 dokumen persyaratan dalam format PDF (maks. 10 MB per file).');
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
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#0E5A7F] text-[#6CE0E8] uppercase tracking-wider">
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
            className="px-2.5 py-1 text-xs bg-[#EBF7F9] hover:bg-blue-100 text-[#0E5A7F] font-medium rounded border border-[#16A3B2]/30 transition-colors"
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
              <span className="w-6 h-6 rounded-full bg-[#0E5A7F] text-white flex items-center justify-center font-bold text-xs">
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] bg-slate-50/50"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] bg-white"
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
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] bg-white"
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
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] bg-white font-medium text-[#16A3B2]"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] font-mono"
                required
              />
            </div>
          </div>
        </div>

        {/* ================= BAGIAN 2: INFORMASI KEGIATAN ================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0E5A7F] text-white flex items-center justify-center font-bold text-xs">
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] bg-white font-medium text-slate-900"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2] bg-white font-medium text-slate-900"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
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
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Tanggal Mulai Pelaksanaan</label>
              <input
                type="date"
                value={tanggalMulai}
                onChange={(e) => setTanggalMulai(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Tanggal Selesai Pelaksanaan</label>
              <input
                type="date"
                value={tanggalSelesai}
                onChange={(e) => setTanggalSelesai(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1.5">Bentuk Partisipasi</label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`p-3 rounded-lg border cursor-pointer flex items-center gap-3 transition-colors ${
                    partisipasi === 'individu'
                      ? 'border-[#16A3B2] bg-[#EBF7F9] text-[#0E5A7F]'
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
                    className="text-[#16A3B2]"
                  />
                  <div>
                    <span className="font-bold block">Individu</span>
                    <span className="text-[11px] text-slate-500">1 Orang (Hanya pengaju)</span>
                  </div>
                </label>

                <label
                  className={`p-3 rounded-lg border cursor-pointer flex items-center gap-3 transition-colors ${
                    partisipasi === 'kelompok'
                      ? 'border-[#16A3B2] bg-[#EBF7F9] text-[#0E5A7F]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="partisipasi"
                    checked={partisipasi === 'kelompok'}
                    onChange={() => setPartisipasi('kelompok')}
                    className="text-[#16A3B2]"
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
                <span className="w-6 h-6 rounded-full bg-[#0E5A7F] text-white flex items-center justify-center font-bold text-xs">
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
                className="px-3 py-1.5 bg-[#0E5A7F] hover:bg-[#0A4665] text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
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
                              ? 'bg-[#0E5A7F] text-[#6CE0E8]'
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
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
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
                          className="px-2.5 py-1 bg-[#16A3B2] hover:bg-[#2e629a] text-white text-xs font-semibold rounded transition-colors"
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
              <span className="w-6 h-6 rounded-full bg-[#0E5A7F] text-white flex items-center justify-center font-bold text-xs">
                4
              </span>
              <h3 className="font-bold text-slate-900 text-sm">
                Bagian 4: Dokumen Persyaratan
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">Format PDF / Dokumen Resmi (Maks 10MB)</span>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <FileUploadField
              label="1. Surat Tugas Mahasiswa"
              description="Dari Dekan Fakultas / Ka. Prodi"
              value={suratTugasMahasiswa}
              onChange={setSuratTugasMahasiswa}
              folder="pengajuan"
              userId={user?.id}
            />

            <FileUploadField
              label="2. Surat Tugas Dosen Pembimbing"
              description="Surat tugas pendampingan resmi"
              value={suratTugasDosen}
              onChange={setSuratTugasDosen}
              folder="pengajuan"
              userId={user?.id}
            />

            <FileUploadField
              label="3. Proposal Kegiatan / Rundown"
              description="Timing dan jadwal kegiatan lengkap"
              value={proposalKegiatan}
              onChange={setProposalKegiatan}
              folder="pengajuan"
              userId={user?.id}
            />

            <FileUploadField
              label="4. SK Penerimaan / LoA Penyelenggara"
              description="Bukti lolos seleksi / undangan resmi"
              value={skLoa}
              onChange={setSkLoa}
              folder="pengajuan"
              userId={user?.id}
            />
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
            className="px-6 py-2.5 bg-[#0E5A7F] hover:bg-[#0A4665] text-white font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center gap-2"
          >
            <span>Kirim Pengajuan Kegiatan</span>
            <FileCheck className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
