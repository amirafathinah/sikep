import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Calendar,
  MapPin,
  Smartphone,
  AlertCircle,
  CheckCircle,
  Users,
  Send,
  Info,
} from 'lucide-react';

export const FormPengajuanSurat: React.FC = () => {
  const {
    pengajuanList,
    currentStudent,
    selectedPengajuanForSurat,
    setSelectedPengajuanForSurat,
    submitPermintaanSurat,
    setActiveTab,
    calculateHpLimit,
  } = useApp();

  // Find approved activities that don't have active permits yet
  const eligibleActivities = pengajuanList.filter(
    (p) =>
      p.status === 'disetujui' &&
      p.pengaju.nim === currentStudent.nim &&
      (!p.suratIzin || p.suratIzin.status === 'belum_diajukan')
  );

  const [selectedId, setSelectedId] = useState<string>(
    selectedPengajuanForSurat || (eligibleActivities[0]?.id ?? '')
  );

  useEffect(() => {
    if (selectedPengajuanForSurat) {
      setSelectedId(selectedPengajuanForSurat);
    } else if (eligibleActivities.length > 0 && !selectedId) {
      setSelectedId(eligibleActivities[0].id);
    }
  }, [selectedPengajuanForSurat, eligibleActivities]);

  const activeKegiatan = pengajuanList.find((p) => p.id === selectedId);

  // Form Fields
  const [hariTanggalIzin, setHariTanggalIzin] = useState('');
  const [tujuanLokasi, setTujuanLokasi] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [butuhIzinHp, setButuhIzinHp] = useState(true);
  const [anggotaBawaHp, setAnggotaBawaHp] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  // Set default dates & location from activity when activeKegiatan changes
  useEffect(() => {
    if (activeKegiatan) {
      setHariTanggalIzin(
        `${activeKegiatan.tanggalMulai} s/d ${activeKegiatan.tanggalSelesai}`
      );
      setTujuanLokasi(activeKegiatan.instansiPenyelenggara);
      setKeterangan(
        `Izin mengikuti ${activeKegiatan.namaKegiatan} tingkat ${activeKegiatan.tingkatKegiatan}.`
      );
      // default leader carries HP
      setAnggotaBawaHp([activeKegiatan.pengaju.nim]);
    }
  }, [activeKegiatan]);

  const participantCount = activeKegiatan?.anggota.length || 1;
  const maxHp = calculateHpLimit(participantCount);

  const handleToggleMemberHp = (nim: string) => {
    if (anggotaBawaHp.includes(nim)) {
      setAnggotaBawaHp(anggotaBawaHp.filter((id) => id !== nim));
    } else {
      if (anggotaBawaHp.length >= maxHp) {
        setErrorMsg(
          `Batas kuota izin HP untuk ${participantCount} peserta adalah maksimal ${maxHp} HP.`
        );
        return;
      }
      setErrorMsg('');
      setAnggotaBawaHp([...anggotaBawaHp, nim]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedId || !activeKegiatan) {
      setErrorMsg('Pilih kegiatan yang telah disetujui terlebih dahulu.');
      return;
    }
    if (!hariTanggalIzin.trim()) {
      setErrorMsg('Harap isi hari dan tanggal izin.');
      return;
    }
    if (!tujuanLokasi.trim()) {
      setErrorMsg('Harap isi tujuan / lokasi perizinan.');
      return;
    }
    if (butuhIzinHp && anggotaBawaHp.length === 0) {
      setErrorMsg('Anda memilih izin HP. Harap pilih minimal 1 anggota pembawa HP.');
      return;
    }
    if (butuhIzinHp && anggotaBawaHp.length > maxHp) {
      setErrorMsg(
        `Pilihan pembawa HP melebihi kuota aturan DEMA (Maksimal ${maxHp} HP untuk ${participantCount} peserta).`
      );
      return;
    }

    submitPermintaanSurat(selectedId, {
      hariTanggalIzin,
      tujuanLokasi,
      keterangan,
      butuhIzinHp,
      anggotaBawaHp,
    });

    setSuccessMsg(true);
    setTimeout(() => {
      setSelectedPengajuanForSurat(null);
      setActiveTab('riwayat');
    }, 1300);
  };

  if (!activeKegiatan) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center max-w-2xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-slate-900 text-lg">
          Belum Ada Kegiatan yang Siap Diajukan Surat
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Permohonan surat izin hanya dapat dilakukan setelah pengajuan kegiatan Anda diverifikasi dan <strong>Disetujui</strong> oleh Bagian Eksternal DEMA.
        </p>
        <button
          onClick={() => setActiveTab('riwayat')}
          className="px-4 py-2 bg-[#0E5A7F] hover:bg-[#0A4665] text-white text-xs font-semibold rounded-lg"
        >
          Lihat Riwayat Pengajuan
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-900 uppercase">
            Sekretaris DEMA Unida Gontor
          </span>
          <span className="text-xs text-slate-500">Alur Pengurusan Surat Izin</span>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mt-1">
          Formulir Permohonan Surat Izin Kegiatan Eksternal
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Data kegiatan diambil otomatis dari pengajuan Anda yang telah disetujui oleh Bagian Eksternal.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-bold text-sm">Permintaan Surat Berhasil Dikirim ke Sekretaris!</p>
            <p className="text-xs text-emerald-700">
              Sekretariat DEMA akan memproses pembuatan surat fisik. Anda akan diberi tahu setelah surat siap diambil.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 p-4 rounded-xl flex items-center gap-3 text-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Box Data Kegiatan Terpilih */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            <label className="block text-slate-700 font-bold text-xs mb-1">
              Pilih Kegiatan yang Telah Disetujui:
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 bg-white"
            >
              {eligibleActivities.map((k) => (
                <option key={k.id} value={k.id}>
                  [{k.noRegistrasi}] {k.namaKegiatan} ({k.partisipasi})
                </option>
              ))}
            </select>
          </div>

          <div className="p-5 space-y-3 text-xs bg-slate-50/40 border-b border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Nama Kegiatan
                </span>
                <span className="font-bold text-slate-900">{activeKegiatan.namaKegiatan}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  Instansi Penyelenggara
                </span>
                <span className="font-medium text-slate-800">
                  {activeKegiatan.instansiPenyelenggara}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold mb-1">
                Daftar Peserta Delegasi Terdaftar ({participantCount} Mahasiswa)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeKegiatan.anggota.map((m) => (
                  <span
                    key={m.nim}
                    className="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-700 text-[11px]"
                  >
                    {m.nama} ({m.nim})
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Form Detail Tambahan */}
          <div className="p-5 space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Hari dan Tanggal Izin
              </label>
              <input
                type="text"
                value={hariTanggalIzin}
                onChange={(e) => setHariTanggalIzin(e.target.value)}
                placeholder="cth: Kamis s/d Ahad, 12 - 15 November 2026"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Tujuan / Lokasi Kegiatan
              </label>
              <input
                type="text"
                value={tujuanLokasi}
                onChange={(e) => setTujuanLokasi(e.target.value)}
                placeholder="cth: Kampus Universitas Brawijaya, Malang, Jawa Timur"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Keterangan Tambahan Kegiatan
              </label>
              <textarea
                rows={2}
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Keperluan transportasi, pendampingan, atau informasi khusus lainnya..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#16A3B2]"
              />
            </div>

            {/* Bagian Izin HP & Kuota */}
            <div className="pt-3 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#16A3B2]" />
                  <span className="font-bold text-slate-800">
                    Apakah memerlukan izin pengambilan Handphone (HP)?
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setButuhIzinHp(true)}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                      butuhIzinHp
                        ? 'bg-[#0E5A7F] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Ya
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setButuhIzinHp(false);
                      setAnggotaBawaHp([]);
                    }}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                      !butuhIzinHp
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Tidak
                  </button>
                </div>
              </div>

              {butuhIzinHp && (
                <div className="mt-4 p-4 rounded-xl bg-purple-50/60 border border-purple-200 space-y-3">
                  {/* Aturan Kuota HP */}
                  <div className="p-3 bg-white rounded-lg border border-purple-100 text-purple-900 text-xs flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Ketentuan Kuota Izin HP DEMA UNIDA Gontor:</p>
                      <ul className="list-disc list-inside mt-0.5 text-[11px] text-purple-800 space-y-0.5">
                        <li>1 – 3 peserta: maksimal 1 HP</li>
                        <li>4 – 6 peserta: maksimal 2 HP</li>
                        <li>7 – 10 peserta: maksimal 3 HP</li>
                      </ul>
                      <p className="mt-1 font-semibold text-[11px] text-purple-900">
                        Delegasi Anda ({participantCount} peserta):{' '}
                        <span className="underline">Maksimal {maxHp} HP diperbolehkan</span>.
                        (Terpilih: {anggotaBawaHp.length}/{maxHp})
                      </p>
                    </div>
                  </div>

                  {/* Checkbox Anggota yang membawa HP */}
                  <div>
                    <label className="block text-slate-700 font-bold mb-1.5">
                      Pilih Anggota yang Diberi Izin Membawa HP:
                    </label>
                    <div className="space-y-1.5">
                      {activeKegiatan.anggota.map((m) => {
                        const isChecked = anggotaBawaHp.includes(m.nim);
                        return (
                          <label
                            key={m.nim}
                            className={`p-2.5 rounded-lg border cursor-pointer flex items-center justify-between text-xs transition-colors ${
                              isChecked
                                ? 'bg-purple-100/70 border-purple-300 text-purple-900 font-semibold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleMemberHp(m.nim)}
                                className="rounded text-purple-700 focus:ring-purple-500"
                              />
                              <div>
                                <span>{m.nama}</span>
                                <span className="text-[11px] text-slate-500 ml-2 font-mono">
                                  ({m.nim})
                                </span>
                              </div>
                            </div>

                            {isChecked && (
                              <span className="text-[10px] bg-purple-700 text-white px-1.5 py-0.5 rounded font-bold">
                                Pemegang HP
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notice of Manual Office Process */}
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Prosedur Penerbitan Surat Fisik:</p>
            <p className="text-amber-800 text-[11px] leading-relaxed">
              Permintaan ini akan diteruskan kepada <strong>Sekretaris DEMA</strong> untuk diproses dan dicetak secara resmi. Pengambilan surat izin fisik beserta cap stempel basah tetap dilakukan secara langsung oleh ketua delegasi di Kantor Dewan Mahasiswa UNIDA Gontor.
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('riwayat')}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0E5A7F] hover:bg-[#0A4665] text-white font-bold text-xs rounded-lg transition-colors shadow-sm flex items-center gap-2"
          >
            <Send className="w-4 h-4 text-[#6CE0E8]" />
            <span>Kirim Permintaan ke Sekretaris DEMA</span>
          </button>
        </div>
      </form>
    </div>
  );
};
