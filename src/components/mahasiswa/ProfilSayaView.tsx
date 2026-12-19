import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  GraduationCap,
  Building,
  Send,
  Phone,
  Mail,
  Shield,
  CheckCircle2,
  Users,
  Award,
} from 'lucide-react';
import { Mahasiswa } from '../../types';

export const ProfilSayaView: React.FC = () => {
  const { currentStudent, setCurrentStudent, students, pengajuanList } = useApp();
  const [copied, setCopied] = useState(false);

  const activitiesCount = pengajuanList.filter(
    (p) =>
      p.pengaju.nim === currentStudent.nim ||
      p.anggota.some((m) => m.nim === currentStudent.nim)
  ).length;

  const prestasiCount = pengajuanList.filter(
    (p) =>
      (p.pengaju.nim === currentStudent.nim ||
        p.anggota.some((m) => m.nim === currentStudent.nim)) &&
      p.laporan?.status === 'disetujui'
  ).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Card Header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-[#142B4A] via-[#1E3A8A] to-[#3977B8] relative">
          <div className="absolute -bottom-10 left-6">
            <div className="w-20 h-20 rounded-full border-4 border-white bg-[#142B4A] text-white flex items-center justify-center font-bold text-2xl shadow-md">
              {currentStudent.nama.charAt(0)}
            </div>
          </div>
        </div>

        <div className="pt-12 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  {currentStudent.nama}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EAF2FA] text-[#3977B8] border border-[#3977B8]/30">
                  {currentStudent.kategori}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                NIM: {currentStudent.nim} · {currentStudent.prodi}
              </p>
            </div>

            {/* Quick Switcher for Testing Different Students */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Uji Akun Mahasiswa Lain:</span>
              <select
                value={currentStudent.nim}
                onChange={(e) => {
                  const selected = students.find((s) => s.nim === e.target.value);
                  if (selected) setCurrentStudent(selected);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-800 bg-white"
              >
                {students.map((s) => (
                  <option key={s.nim} value={s.nim}>
                    {s.nama} ({s.prodi})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Profile Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg space-y-1">
              <span className="text-slate-400 font-semibold text-[10px] uppercase">Program Studi</span>
              <p className="font-bold text-slate-800 text-sm">{currentStudent.prodi}</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg space-y-1">
              <span className="text-slate-400 font-semibold text-[10px] uppercase">Semester Aktif</span>
              <p className="font-bold text-slate-800 text-sm">Semester {currentStudent.semester}</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg space-y-1">
              <span className="text-slate-400 font-semibold text-[10px] uppercase">Kamar Asrama</span>
              <p className="font-bold text-slate-800 text-sm">{currentStudent.kamar}</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg space-y-1">
              <span className="text-slate-400 font-semibold text-[10px] uppercase">Dosen Pembimbing Akademik</span>
              <p className="font-bold text-slate-800 text-sm">{currentStudent.dosenPembimbing}</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg space-y-1">
              <span className="text-slate-400 font-semibold text-[10px] uppercase">ID Telegram</span>
              <p className="font-mono font-bold text-blue-700 text-sm">{currentStudent.telegramId}</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg space-y-1">
              <span className="text-slate-400 font-semibold text-[10px] uppercase">Email Mahasiswa</span>
              <p className="font-mono font-medium text-slate-800 text-sm">{currentStudent.email}</p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-600 font-medium">Partisipasi Kegiatan</span>
                <p className="text-2xl font-bold text-[#142B4A] font-mono tabular-nums">{activitiesCount}</p>
              </div>
              <Users className="w-6 h-6 text-[#3977B8]" />
            </div>

            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-600 font-medium">Prestasi Tervalidasi</span>
                <p className="text-2xl font-bold text-emerald-800 font-mono tabular-nums">{prestasiCount}</p>
              </div>
              <Award className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
