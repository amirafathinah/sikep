import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Shield,
  Users,
  GraduationCap,
  Settings,
  Database,
  Plus,
  Trash2,
  Edit,
  RotateCcw,
  CheckCircle2,
  Smartphone,
  Save,
} from 'lucide-react';
import { Mahasiswa, KategoriMahasiswa } from '../../types';

export const SuperAdminDashboard: React.FC = () => {
  const {
    students,
    prodiList,
    systemConfig,
    activeTab,
    resetAllData,
  } = useApp();

  const [activeTabSub, setActiveTabSub] = useState<'users' | 'prodi_students' | 'config'>('users');
  const [saveSuccess, setSaveSuccess] = useState(false);

  React.useEffect(() => {
    if (activeTab === 'master_data') setActiveTabSub('prodi_students');
    else if (activeTab === 'konfigurasi') setActiveTabSub('config');
    else setActiveTabSub('users');
  }, [activeTab]);

  // System Configuration Local State
  const [configData, setConfigData] = useState(systemConfig);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#16A3B2]">
            Super Admin · Konfigurasi & Master Data
          </p>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5 tracking-tight">
            Manajemen Master Data & Sistem SIKEP
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Kelola hak akses pengguna, program studi, data mahasiswi UNIDA Gontor, dan batasan kuota surat.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium self-start md:self-center">
          <button
            onClick={() => setActiveTabSub('users')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTabSub === 'users'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pengguna & Role
          </button>
          <button
            onClick={() => setActiveTabSub('prodi_students')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTabSub === 'prodi_students'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Master Mahasiswa ({students.length})
          </button>
          <button
            onClick={() => setActiveTabSub('config')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTabSub === 'config'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Konfigurasi Sistem
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: USERS & ROLES */}
      {activeTabSub === 'users' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">
                Daftar Akun dan Hak Akses Pengguna
              </h3>
              <p className="text-xs text-slate-500">
                Sistem SIKEP menerapkan 4 tingkat role: Mahasiswa, Admin Eksternal DEMA, Sekretaris DEMA, dan Super Admin.
              </p>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                    MHS
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Portal Mahasiswa</p>
                    <p className="text-slate-500">
                      Pengajuan individu/kelompok, permohonan surat izin, pelaporan LPJ & UPP, unduh bukti AKPAM.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold border border-emerald-200">
                  Role: mahasiswa
                </span>
              </div>

              <div className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-xs">
                    EXT
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Bagian PSDM Eksternal DEMA</p>
                    <p className="text-slate-500">
                      Verifikasi kelayakan berkas pengajuan, penerbitan bukti pelaporan AKPAM, statistik OSOC.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-semibold border border-blue-200">
                  Role: admin_eksternal
                </span>
              </div>

              <div className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-900 flex items-center justify-center font-bold text-xs">
                    SEK
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Sekretaris DEMA Unida Gontor</p>
                    <p className="text-slate-500">
                      Pemrosesan surat izin keluar kampus, validasi kuota HP delegasi, pengelolaan pengambilan fisik.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-semibold border border-purple-200">
                  Role: sekretaris
                </span>
              </div>

              <div className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-xs">
                    ADM
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Super Administrator</p>
                    <p className="text-slate-500">
                      Pengelolaan master data mahasiswa, program studi, konfigurasi kuota, dan kontrol penuh basis data.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-amber-800 bg-amber-50 px-2 py-0.5 rounded font-semibold border border-amber-200">
                  Role: super_admin
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: MASTER MAHASISWA & PRODI */}
      {activeTabSub === 'prodi_students' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Master Data Mahasiswa Universitas Darussalam Gontor
                </h3>
                <p className="text-xs text-slate-500">
                  Data yang terdaftar untuk pencarian anggota kelompok kegiatan eksternal
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-semibold">
                  <tr>
                    <th className="px-4 py-3">Nama Mahasiswa</th>
                    <th className="px-4 py-3">NIM</th>
                    <th className="px-4 py-3">Program Studi</th>
                    <th className="px-4 py-3">Semester / Kat</th>
                    <th className="px-4 py-3">Kamar Asrama</th>
                    <th className="px-4 py-3">Dosen Pembimbing</th>
                    <th className="px-4 py-3">Telegram</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((s) => (
                    <tr key={s.nim} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-bold text-slate-900">{s.nama}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{s.nim}</td>
                      <td className="px-4 py-3 text-slate-700">{s.prodi}</td>
                      <td className="px-4 py-3 text-slate-700">
                        Semester {s.semester} · <span className="font-semibold text-[#16A3B2]">{s.kategori}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 truncate max-w-xs">{s.kamar}</td>
                      <td className="px-4 py-3 text-slate-600 truncate max-w-xs">{s.dosenPembimbing}</td>
                      <td className="px-4 py-3 font-mono text-blue-700">{s.telegramId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: SYSTEM CONFIG */}
      {activeTabSub === 'config' && (
        <form onSubmit={handleSaveConfig} className="space-y-4">
          {saveSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl flex items-center gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Konfigurasi sistem berhasil diperbarui dan disimpan!</span>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-5 text-xs">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
              Konfigurasi Tahun Akademik & Pejabat DEMA UNIDA Gontor
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Tahun Akademik</label>
                <input
                  type="text"
                  value={configData.tahunAkademik}
                  onChange={(e) => setConfigData({ ...configData, tahunAkademik: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Semester Aktif</label>
                <select
                  value={configData.semesterAktif}
                  onChange={(e) => setConfigData({ ...configData, semesterAktif: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Ganjil">Semester Ganjil</option>
                  <option value="Genap">Semester Genap</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Ketua DEMA UNIDA Gontor</label>
                <input
                  type="text"
                  value={configData.namaKetuaDema}
                  onChange={(e) => setConfigData({ ...configData, namaKetuaDema: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Menteri Hubungan Eksternal</label>
                <input
                  type="text"
                  value={configData.namaMenteriEksternal}
                  onChange={(e) => setConfigData({ ...configData, namaMenteriEksternal: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">Sekretaris Jenderal DEMA</label>
                <input
                  type="text"
                  value={configData.namaSekretarisDema}
                  onChange={(e) => setConfigData({ ...configData, namaSekretarisDema: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>

            {/* Aturan Kuota HP */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-purple-700" />
                <h4 className="font-bold text-slate-900 text-sm">
                  Aturan Kuota Izin HP Delegasi (Enforced by System)
                </h4>
              </div>
              <p className="text-slate-500 text-[11px]">
                Batasan jumlah mahasiswa pembawa handphone yang otomatis diterapkan pada formulir permohonan surat izin.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <span className="text-[11px] font-bold text-purple-900 block">1 – 3 Peserta</span>
                  <span className="text-xl font-bold text-purple-950 font-mono mt-1 block">
                    Maksimal 1 HP
                  </span>
                  <span className="text-[10px] text-purple-700">Standar delegasi kecil</span>
                </div>

                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <span className="text-[11px] font-bold text-purple-900 block">4 – 6 Peserta</span>
                  <span className="text-xl font-bold text-purple-950 font-mono mt-1 block">
                    Maksimal 2 HP
                  </span>
                  <span className="text-[10px] text-purple-700">Delegasi medium</span>
                </div>

                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <span className="text-[11px] font-bold text-purple-900 block">7 – 10 Peserta</span>
                  <span className="text-xl font-bold text-purple-950 font-mono mt-1 block">
                    Maksimal 3 HP
                  </span>
                  <span className="text-[10px] text-purple-700">Delegasi besar</span>
                </div>
              </div>
            </div>

            {/* Tombol Simpan & Reset */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={resetAllData}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-semibold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Seluruh Basis Data Prototype</span>
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white font-bold rounded-lg transition-colors shadow-2xs flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Konfigurasi</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
