import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  UserRole,
  Mahasiswa,
  PengajuanKegiatan,
  PengajuanStatus,
  SuratStatus,
  LaporanStatus,
  SystemConfig,
  NotificationItem,
  DokumenFile,
} from '../types';
import {
  MASTER_MAHASISWA,
  CURRENT_STUDENT_DEFAULT,
  DEFAULT_CONFIG,
  INITIAL_PENGAJUAN,
  INITIAL_NOTIFICATIONS,
  PRODI_LIST,
} from '../data/mockData';
import { useAuth } from './AuthContext';
import {
  fetchRemotePengajuan,
  upsertRemotePengajuan,
  updateRemotePengajuan,
  fetchRemoteNotifications,
  insertRemoteNotification,
  markRemoteNotificationRead,
  subscribeSikepRealtime,
} from '../lib/sikepSync';

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentStudent: Mahasiswa;
  setCurrentStudent: (student: Mahasiswa) => void;
  students: Mahasiswa[];
  prodiList: string[];
  systemConfig: SystemConfig;
  pengajuanList: PengajuanKegiatan[];
  notifications: NotificationItem[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedPengajuanForSurat: string | null;
  setSelectedPengajuanForSurat: (id: string | null) => void;
  selectedPengajuanForLapor: string | null;
  setSelectedPengajuanForLapor: (id: string | null) => void;
  activeAkpamModal: { pengajuan: PengajuanKegiatan; selectedMemberNim?: string } | null;
  openAkpamModal: (pengajuan: PengajuanKegiatan, memberNim?: string) => void;
  closeAkpamModal: () => void;
  activeDetailModal: PengajuanKegiatan | null;
  openDetailModal: (pengajuan: PengajuanKegiatan) => void;
  closeDetailModal: () => void;
  scenarioBanner: { title: string; desc: string; number: number } | null;
  setScenarioBanner: (banner: { title: string; desc: string; number: number } | null) => void;
  
  // Handlers
  submitPengajuan: (data: {
    kategoriKegiatan: PengajuanKegiatan['kategoriKegiatan'];
    tingkatKegiatan: PengajuanKegiatan['tingkatKegiatan'];
    namaKegiatan: string;
    instansiPenyelenggara: string;
    tanggalMulai: string;
    tanggalSelesai: string;
    partisipasi: PengajuanKegiatan['partisipasi'];
    anggota: Mahasiswa[];
    dokumen: PengajuanKegiatan['dokumen'];
  }) => string;
  updatePengajuanStatus: (id: string, status: PengajuanStatus, catatanRevisi?: string) => void;
  submitPermintaanSurat: (
    pengajuanId: string,
    suratData: {
      hariTanggalIzin: string;
      tujuanLokasi: string;
      keterangan: string;
      butuhIzinHp: boolean;
      anggotaBawaHp: string[];
    }
  ) => void;
  updateSuratStatus: (pengajuanId: string, status: SuratStatus, catatanSekretaris?: string) => void;
  submitLaporan: (
    pengajuanId: string,
    laporanData: {
      pelaksanaan: 'Daring/Online' | 'Luring/Onsite';
      tanggalMulai: string;
      tanggalSelesai: string;
      suratIzinPenyelenggara: DokumenFile;
      scanLpj: DokumenFile;
      fotoUpp: DokumenFile;
      urlLamanPenyelenggara: string;
      prestasiCapaian?: string;
    }
  ) => void;
  updateLaporanStatus: (pengajuanId: string, status: LaporanStatus, catatanRevisi?: string) => void;
  markNotificationAsRead: (id: string) => void;
  resetAllData: () => void;
  runScenario: (scenarioNum: number) => void;
  calculateHpLimit: (participantCount: number) => number;
  syncError: string | null;
  isSyncing: boolean;
  refreshSyncData: () => Promise<void>;
}

const STORAGE_KEY = 'SIKEP_DEMA_STATE_V3';

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, isAuthenticated, isSupabaseConfigured } = useAuth();
  const [role, setRoleState] = useState<UserRole>('mahasiswa');
  const [currentStudent, setCurrentStudent] = useState<Mahasiswa>(CURRENT_STUDENT_DEFAULT);
  const [students] = useState<Mahasiswa[]>(MASTER_MAHASISWA);
  const [prodiList] = useState<string[]>(PRODI_LIST);
  const [systemConfig] = useState<SystemConfig>(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedPengajuanForSurat, setSelectedPengajuanForSurat] = useState<string | null>(null);
  const [selectedPengajuanForLapor, setSelectedPengajuanForLapor] = useState<string | null>(null);
  const [activeAkpamModal, setActiveAkpamModal] = useState<{ pengajuan: PengajuanKegiatan; selectedMemberNim?: string } | null>(null);
  const [activeDetailModal, setActiveDetailModal] = useState<PengajuanKegiatan | null>(null);
  const [scenarioBanner, setScenarioBanner] = useState<{ title: string; desc: string; number: number } | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const migratedForUserRef = useRef<string | null>(null);

  // Load from LocalStorage if available
  const [pengajuanList, setPengajuanList] = useState<PengajuanKegiatan[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_pengajuan`);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_PENGAJUAN;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_notifications`);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_NOTIFICATIONS;
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_pengajuan`, JSON.stringify(pengajuanList));
    } catch {
      // ignore
    }
  }, [pengajuanList]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_notifications`, JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications]);

  const pengajuanListRef = useRef<PengajuanKegiatan[]>(pengajuanList);
  useEffect(() => {
    pengajuanListRef.current = pengajuanList;
  }, [pengajuanList]);

  const refreshSyncData = useCallback(async () => {
    if (!isSupabaseConfigured || !isAuthenticated || !user) {
      setSyncError(null);
      return;
    }

    setIsSyncing(true);
    try {
      const [pengRes, notifRes] = await Promise.all([
        fetchRemotePengajuan(),
        fetchRemoteNotifications(),
      ]);

      if (pengRes.error) {
        setSyncError(pengRes.error);
        return;
      }

      setSyncError(null);
      let remoteItems = pengRes.data || [];

      // One-time safe migration: if student already submitted locally before sync existed, upload their own records to Supabase
      if (
        migratedForUserRef.current !== user.id &&
        profile &&
        profile.role === 'mahasiswa'
      ) {
        migratedForUserRef.current = user.id;
        const remoteIds = new Set(remoteItems.map((r) => r.id));
        const localOwned = pengajuanListRef.current.filter(
          (item) =>
            !remoteIds.has(item.id) &&
            ((profile.nim && item.pengaju.nim === profile.nim) ||
              (profile.email && item.pengaju.email?.toLowerCase() === profile.email.toLowerCase()))
        );

        if (localOwned.length > 0) {
          await Promise.all(
            localOwned.map((item) => upsertRemotePengajuan(item, user.id))
          );
          remoteItems = [...localOwned, ...remoteItems];
        }
      }

      setPengajuanList(remoteItems);

      if (!notifRes.error && notifRes.data) {
        setNotifications(notifRes.data);
      }
    } finally {
      setIsSyncing(false);
    }
  }, [isSupabaseConfigured, isAuthenticated, user, profile]);

  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated || !user) {
      setSyncError(null);
      migratedForUserRef.current = null;
      return;
    }

    void refreshSyncData();
    const unsubscribe = subscribeSikepRealtime(
      () => {
        void refreshSyncData();
      },
      () => {
        void fetchRemoteNotifications().then((res) => {
          if (!res.error && res.data) setNotifications(res.data);
        });
      }
    );

    return () => unsubscribe();
  }, [isSupabaseConfigured, isAuthenticated, user, refreshSyncData]);

  // When role changes, set default tab
  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    setActiveTab('dashboard');
  };

  const calculateHpLimit = (count: number): number => {
    if (count <= 3) return 1;
    if (count <= 6) return 2;
    if (count <= 10) return 3;
    return 4;
  };

  const openAkpamModal = (pengajuan: PengajuanKegiatan, memberNim?: string) => {
    setActiveAkpamModal({ pengajuan, selectedMemberNim: memberNim });
  };

  const closeAkpamModal = () => {
    setActiveAkpamModal(null);
  };

  const openDetailModal = (pengajuan: PengajuanKegiatan) => {
    setActiveDetailModal(pengajuan);
  };

  const closeDetailModal = () => {
    setActiveDetailModal(null);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    if (isAuthenticated && isSupabaseConfigured) {
      void markRemoteNotificationRead(id);
    }
  };

  // 1. Submit Pengajuan
  const submitPengajuan = (data: {
    kategoriKegiatan: PengajuanKegiatan['kategoriKegiatan'];
    tingkatKegiatan: PengajuanKegiatan['tingkatKegiatan'];
    namaKegiatan: string;
    instansiPenyelenggara: string;
    tanggalMulai: string;
    tanggalSelesai: string;
    partisipasi: PengajuanKegiatan['partisipasi'];
    anggota: Mahasiswa[];
    dokumen: PengajuanKegiatan['dokumen'];
  }): string => {
    const newId = `keg-${Date.now()}`;
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const noReg = `REG-DEMA-2026-${randomNum}`;

    const newPengajuan: PengajuanKegiatan = {
      id: newId,
      noRegistrasi: noReg,
      pengaju: currentStudent,
      partisipasi: data.partisipasi,
      anggota: data.partisipasi === 'individu' ? [currentStudent] : data.anggota,
      kategoriKegiatan: data.kategoriKegiatan,
      tingkatKegiatan: data.tingkatKegiatan,
      namaKegiatan: data.namaKegiatan,
      instansiPenyelenggara: data.instansiPenyelenggara,
      tanggalMulai: data.tanggalMulai,
      tanggalSelesai: data.tanggalSelesai,
      status: 'menunggu_verifikasi',
      tanggalPengajuan: new Date().toISOString().split('T')[0],
      dokumen: data.dokumen,
      timeline: [
        {
          id: `t-${Date.now()}`,
          title: 'Pengajuan Didaftarkan',
          description: `Pengajuan kegiatan berhasil diajukan oleh ${currentStudent.nama}. Berkas menunggu peninjauan Admin Eksternal DEMA.`,
          timestamp: 'Hari ini, Baru saja',
          actor: currentStudent.nama,
          status: 'current',
        },
      ],
    };

    setPengajuanList((prev) => [newPengajuan, ...prev]);

    // Add notification for Admin Eksternal
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      targetRole: 'admin_eksternal',
      title: 'Pengajuan Baru Masuk',
      message: `${currentStudent.nama} mengajukan perizinan "${data.namaKegiatan}".`,
      timestamp: 'Baru saja',
      read: false,
      type: 'info',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    if (isAuthenticated && isSupabaseConfigured) {
      void upsertRemotePengajuan(newPengajuan, user?.id).then((res) => {
        if (res.error) setSyncError(res.error);
        else setSyncError(null);
      });
      void insertRemoteNotification(newNotif);
    }

    return newId;
  };

  // 2. Update Pengajuan Status (Admin Eksternal)
  const updatePengajuanStatus = (
    id: string,
    status: PengajuanStatus,
    catatanRevisi?: string
  ) => {
    const existing = pengajuanListRef.current.find((item) => item.id === id);
    if (!existing) return;

    let statusText = '';
    if (status === 'disetujui') statusText = 'Disetujui oleh Bagian PSDM Eksternal DEMA.';
    else if (status === 'perlu_revisi') statusText = `Perlu Revisi: ${catatanRevisi || 'Silakan lengkapi berkas.'}`;
    else if (status === 'ditolak') statusText = `Pengajuan Ditolak: ${catatanRevisi || 'Tidak memenuhi kriteria perizinan.'}`;
    else statusText = 'Status pengajuan diperbarui.';

    const newTimeline = [
      ...existing.timeline.map((t) => ({ ...t, status: 'completed' as const })),
      {
        id: `t-${Date.now()}`,
        title: status === 'disetujui' ? 'Pengajuan Disetujui' : status === 'perlu_revisi' ? 'Catatan Revisi Diberikan' : 'Pengajuan Ditolak',
        description: statusText,
        timestamp: 'Hari ini, Baru saja',
        actor: 'Bagian PSDM Eksternal DEMA',
        status: status === 'ditolak' ? ('rejected' as const) : ('current' as const),
      },
    ];

    const updatedItem: PengajuanKegiatan = {
      ...existing,
      status,
      catatanRevisi: status === 'perlu_revisi' || status === 'ditolak' ? catatanRevisi : undefined,
      timeline: newTimeline,
    };

    setPengajuanList((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));

    if (isAuthenticated && isSupabaseConfigured) {
      void updateRemotePengajuan(updatedItem).then((res) => {
        if (res.error) setSyncError(res.error);
        else setSyncError(null);
      });
    }

    // Notify student
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      targetRole: 'mahasiswa',
      targetNim: existing.pengaju.nim,
      title: status === 'disetujui' ? 'Pengajuan Kegiatan Disetujui' : status === 'perlu_revisi' ? 'Pengajuan Memerlukan Revisi' : 'Pengajuan Ditolak',
      message: status === 'disetujui'
        ? `Pengajuan "${existing.namaKegiatan}" telah disetujui! Anda sekarang dapat mengajukan surat izin ke Sekretaris DEMA.`
        : `Pemberitahuan terkait pengajuan "${existing.namaKegiatan}": ${catatanRevisi || 'Periksa detail pengajuan.'}`,
      timestamp: 'Baru saja',
      read: false,
      type: status === 'disetujui' ? 'success' : status === 'perlu_revisi' ? 'warning' : 'error',
    };
    setNotifications((prev) => [notif, ...prev]);
    if (isAuthenticated && isSupabaseConfigured) {
      void insertRemoteNotification(notif);
    }
  };

  // 3. Submit Permintaan Surat Izin (Mahasiswa -> Sekretaris)
  const submitPermintaanSurat = (
    pengajuanId: string,
    suratData: {
      hariTanggalIzin: string;
      tujuanLokasi: string;
      keterangan: string;
      butuhIzinHp: boolean;
      anggotaBawaHp: string[];
    }
  ) => {
    const existing = pengajuanListRef.current.find((item) => item.id === pengajuanId);
    if (!existing) return;

    const maxHp = calculateHpLimit(existing.anggota.length);
    const filteredHp = suratData.butuhIzinHp
      ? suratData.anggotaBawaHp.slice(0, maxHp)
      : [];

    const surat = {
      id: `srt-${Date.now()}`,
      pengajuanId,
      hariTanggalIzin: suratData.hariTanggalIzin,
      tujuanLokasi: suratData.tujuanLokasi,
      keterangan: suratData.keterangan,
      butuhIzinHp: suratData.butuhIzinHp,
      maxHpAllowed: maxHp,
      anggotaBawaHp: filteredHp,
      status: 'menunggu_diproses' as SuratStatus,
      tanggalPermintaan: new Date().toISOString().split('T')[0],
      tanggalUpdate: new Date().toISOString().split('T')[0],
    };

    const updatedTimeline = [
      ...existing.timeline.map((t) => ({ ...t, status: 'completed' as const })),
      {
        id: `t-${Date.now()}`,
        title: 'Permintaan Surat Diajukan ke Sekretaris',
        description: `Izin kegiatan pada ${suratData.hariTanggalIzin} menuju ${suratData.tujuanLokasi}. ${suratData.butuhIzinHp ? `(Permintaan izin ${filteredHp.length} HP)` : '(Tanpa izin HP)'}`,
        timestamp: 'Hari ini, Baru saja',
        actor: existing.pengaju.nama,
        status: 'current' as const,
      },
    ];

    const updatedItem: PengajuanKegiatan = {
      ...existing,
      suratIzin: surat,
      timeline: updatedTimeline,
    };

    setPengajuanList((prev) =>
      prev.map((item) => (item.id === pengajuanId ? updatedItem : item))
    );

    if (isAuthenticated && isSupabaseConfigured) {
      void updateRemotePengajuan(updatedItem, user?.id).then((res) => {
        if (res.error) setSyncError(res.error);
        else setSyncError(null);
      });
    }

    // Notify sekretaris
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      targetRole: 'sekretaris',
      title: 'Permintaan Surat Baru',
      message: `Permintaan surat izin kegiatan baru masuk dari ${currentStudent.nama}.`,
      timestamp: 'Baru saja',
      read: false,
      type: 'warning',
    };
    setNotifications((prev) => [notif, ...prev]);
    if (isAuthenticated && isSupabaseConfigured) {
      void insertRemoteNotification(notif);
    }
  };

  // 4. Update Status Surat (Sekretaris)
  const updateSuratStatus = (
    pengajuanId: string,
    status: SuratStatus,
    catatanSekretaris?: string
  ) => {
    const existing = pengajuanListRef.current.find((item) => item.id === pengajuanId);
    if (!existing || !existing.suratIzin) return;

    const nomorSurat =
      status === 'siap_diambil' || status === 'sudah_diambil'
        ? existing.suratIzin.nomorSurat ||
          `0${Math.floor(100 + Math.random() * 899)}/DEMA/EXT/XI/2026`
        : existing.suratIzin.nomorSurat;

    let statusDesc = '';
    if (status === 'sedang_diproses') statusDesc = 'Surat sedang disusun dan menunggu pengesahan stempel.';
    else if (status === 'siap_diambil') statusDesc = 'Surat izin kegiatan eksternal Anda sudah selesai dicetak dan dapat diambil di Kantor Dewan Mahasiswa.';
    else if (status === 'sudah_diambil') statusDesc = 'Surat izin telah diserahkan langsung di kantor DEMA.';

    const updatedTimeline = [
      ...existing.timeline.map((t) => ({ ...t, status: 'completed' as const })),
      {
        id: `t-${Date.now()}`,
        title:
          status === 'sedang_diproses'
            ? 'Surat Sedang Diproses'
            : status === 'siap_diambil'
            ? 'Surat Siap Diambil di Kantor DEMA'
            : 'Surat Sudah Diambil',
        description: catatanSekretaris || statusDesc,
        timestamp: 'Hari ini, Baru saja',
        actor: 'Sekretaris DEMA Unida Gontor',
        status: status === 'sudah_diambil' ? ('completed' as const) : ('current' as const),
      },
    ];

    const updatedItem: PengajuanKegiatan = {
      ...existing,
      suratIzin: {
        ...existing.suratIzin,
        nomorSurat,
        status,
        catatanSekretaris: catatanSekretaris || existing.suratIzin.catatanSekretaris,
        tanggalUpdate: new Date().toISOString().split('T')[0],
      },
      timeline: updatedTimeline,
    };

    setPengajuanList((prev) =>
      prev.map((item) => (item.id === pengajuanId ? updatedItem : item))
    );

    if (isAuthenticated && isSupabaseConfigured) {
      void updateRemotePengajuan(updatedItem).then((res) => {
        if (res.error) setSyncError(res.error);
        else setSyncError(null);
      });
    }

    if (status === 'siap_diambil') {
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        targetRole: 'mahasiswa',
        targetNim: existing.pengaju.nim,
        title: 'Surat Izin Siap Diambil',
        message: 'Surat izin kegiatan eksternal Anda sudah selesai dicetak dan dapat diambil di Kantor Dewan Mahasiswa.',
        timestamp: 'Baru saja',
        read: false,
        type: 'success',
      };
      setNotifications((prev) => [notif, ...prev]);
      if (isAuthenticated && isSupabaseConfigured) {
        void insertRemoteNotification(notif);
      }
    }
  };

  // 5. Submit Laporan Kegiatan (Mahasiswa -> Admin Eksternal)
  const submitLaporan = (
    pengajuanId: string,
    laporanData: {
      pelaksanaan: 'Daring/Online' | 'Luring/Onsite';
      tanggalMulai: string;
      tanggalSelesai: string;
      suratIzinPenyelenggara: DokumenFile;
      scanLpj: DokumenFile;
      fotoUpp: DokumenFile;
      urlLamanPenyelenggara: string;
      prestasiCapaian?: string;
    }
  ) => {
    const existing = pengajuanListRef.current.find((item) => item.id === pengajuanId);
    if (!existing) return;

    const newLaporan = {
      id: `lap-${Date.now()}`,
      pengajuanId,
      namaKegiatan: existing.namaKegiatan,
      kategori: existing.kategoriKegiatan,
      pelaksanaan: laporanData.pelaksanaan,
      tanggalMulai: laporanData.tanggalMulai,
      tanggalSelesai: laporanData.tanggalSelesai,
      prestasiCapaian: laporanData.prestasiCapaian || 'Peserta Delegasi Terverifikasi',
      suratIzinPenyelenggara: laporanData.suratIzinPenyelenggara,
      scanLpj: laporanData.scanLpj,
      fotoUpp: laporanData.fotoUpp,
      urlLamanPenyelenggara: laporanData.urlLamanPenyelenggara,
      status: 'menunggu_verifikasi' as LaporanStatus,
      tanggalLapor: new Date().toISOString().split('T')[0],
    };

    const updatedTimeline = [
      ...existing.timeline.map((t) => ({ ...t, status: 'completed' as const })),
      {
        id: `t-${Date.now()}`,
        title: 'Laporan Kegiatan Diunggah',
        description: `Berkas LPJ, dokumentasi UPP, dan surat keterangan telah diserahkan untuk verifikasi AKPAM.`,
        timestamp: 'Hari ini, Baru saja',
        actor: existing.pengaju.nama,
        status: 'current' as const,
      },
    ];

    const updatedItem: PengajuanKegiatan = {
      ...existing,
      laporan: newLaporan,
      timeline: updatedTimeline,
    };

    setPengajuanList((prev) =>
      prev.map((item) => (item.id === pengajuanId ? updatedItem : item))
    );

    if (isAuthenticated && isSupabaseConfigured) {
      void updateRemotePengajuan(updatedItem, user?.id).then((res) => {
        if (res.error) setSyncError(res.error);
        else setSyncError(null);
      });
    }

    // Notify Admin Eksternal
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      targetRole: 'admin_eksternal',
      title: 'Laporan Kegiatan Masuk',
      message: `Ketua tim mengunggah laporan kegiatan eksternal untuk diverifikasi Bagian PSDM Eksternal.`,
      timestamp: 'Baru saja',
      read: false,
      type: 'info',
    };
    setNotifications((prev) => [notif, ...prev]);
    if (isAuthenticated && isSupabaseConfigured) {
      void insertRemoteNotification(notif);
    }
  };

  // 6. Update Laporan Status & Issue AKPAM Proof (Admin Eksternal)
  const updateLaporanStatus = (
    pengajuanId: string,
    status: LaporanStatus,
    catatanRevisi?: string
  ) => {
    const existing = pengajuanListRef.current.find((item) => item.id === pengajuanId);
    if (!existing || !existing.laporan) return;

    const akpamCode = `AKPAM-UNIDA-2026-X${Math.floor(1000 + Math.random() * 9000)}`;

    const updatedLaporan = {
      ...existing.laporan,
      status,
      catatanRevisi: status === 'perlu_revisi' ? catatanRevisi : undefined,
      nomorVerifikasiAkpam:
        status === 'disetujui'
          ? existing.laporan.nomorVerifikasiAkpam || akpamCode
          : undefined,
      tanggalDisetujui:
        status === 'disetujui'
          ? new Date().toISOString().split('T')[0]
          : undefined,
    };

    const updatedTimeline = [
      ...existing.timeline.map((t) => ({ ...t, status: 'completed' as const })),
      {
        id: `t-${Date.now()}`,
        title: status === 'disetujui' ? 'Laporan Disetujui & Bukti AKPAM Diterbitkan' : 'Laporan Memerlukan Revisi',
        description:
          status === 'disetujui'
            ? `Laporan dinyatakan valid. Bukti Pelaporan AKPAM individual telah diterbitkan untuk ${existing.anggota.length} peserta.`
            : `Catatan revisi laporan: ${catatanRevisi || 'Lengkapi dokumentasi.'}`,
        timestamp: 'Hari ini, Baru saja',
        actor: 'Bagian PSDM Eksternal DEMA',
        status: status === 'disetujui' ? ('completed' as const) : ('current' as const),
      },
    ];

    const updatedItem: PengajuanKegiatan = {
      ...existing,
      laporan: updatedLaporan,
      timeline: updatedTimeline,
    };

    setPengajuanList((prev) =>
      prev.map((item) => (item.id === pengajuanId ? updatedItem : item))
    );

    if (isAuthenticated && isSupabaseConfigured) {
      void updateRemotePengajuan(updatedItem).then((res) => {
        if (res.error) setSyncError(res.error);
        else setSyncError(null);
      });
    }

    if (status === 'disetujui') {
      existing.anggota.forEach((mhs) => {
        const notif: NotificationItem = {
          id: `notif-${Date.now()}-${mhs.nim}`,
          targetRole: 'mahasiswa',
          targetNim: mhs.nim,
          title: 'Bukti Pelaporan AKPAM Siap Diunduh',
          message: `Laporan kegiatan "${existing.namaKegiatan}" telah disetujui. Bukti pelaporan individual Anda sudah dapat diunduh di SIKEP.`,
          timestamp: 'Baru saja',
          read: false,
          type: 'success',
        };
        setNotifications((prev) => [notif, ...prev]);
        if (isAuthenticated && isSupabaseConfigured) {
          void insertRemoteNotification(notif);
        }
      });
    }
  };

  // Reset to default
  const resetAllData = () => {
    localStorage.removeItem(`${STORAGE_KEY}_pengajuan`);
    localStorage.removeItem(`${STORAGE_KEY}_notifications`);
    setPengajuanList(INITIAL_PENGAJUAN);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentStudent(CURRENT_STUDENT_DEFAULT);
    setRoleState('mahasiswa');
    setActiveTab('dashboard');
    setSelectedPengajuanForSurat(null);
    setSelectedPengajuanForLapor(null);
    setActiveAkpamModal(null);
    setActiveDetailModal(null);
    setScenarioBanner({
      title: 'Sistem Direset ke Data Default',
      desc: 'Semua simulasi telah dikembalikan ke kondisi awal demonstrasi.',
      number: 0,
    });
  };

  // Run Scenario Automation Helper
  const runScenario = (scenarioNum: number) => {
    if (scenarioNum === 1) {
      // Skenario 1: Mahasiswa membuat pengajuan lomba secara berkelompok, tambah 2 anggota
      setRoleState('mahasiswa');
      setCurrentStudent(MASTER_MAHASISWA[0]); // Amira Fathinah
      setActiveTab('ajukan');
      setScenarioBanner({
        number: 1,
        title: 'Skenario 1: Mahasiswi Mengajukan Kegiatan Kelompok',
        desc: 'Formulir pengajuan terbuka. Anda berada di role Mahasiswa (Amira Fathinah). Pilih partisipasi Kelompok dan tambahkan 2 anggota (misal Nabila Azzahra & Siti Rahmawati), lalu unggah berkas dan kirim.',
      });
    } else if (scenarioNum === 2) {
      // Skenario 2: Admin Eksternal menyetujui pengajuan tersebut
      setRoleState('admin_eksternal');
      setActiveTab('verifikasi_pengajuan');
      // If keg-001 or any pending pengajuan exists, we highlight it
      setScenarioBanner({
        number: 2,
        title: 'Skenario 2: Admin Eksternal Menyetujui Pengajuan',
        desc: 'Anda kini sebagai Admin Eksternal DEMA. Klik "Tinjau Berkas" pada pengajuan, lalu klik tombol "Setujui Pengajuan" untuk meloloskan perizinan mahasiswa.',
      });
    } else if (scenarioNum === 3) {
      // Skenario 3: Ketua kelompok mengajukan surat izin, isi tujuan, tanggal, dan anggota HP
      setRoleState('mahasiswa');
      setCurrentStudent(MASTER_MAHASISWA[0]);
      // find approved pengajuan without surat
      const approvedKeg = pengajuanList.find((p) => p.status === 'disetujui' && (!p.suratIzin || p.suratIzin.status === 'belum_diajukan')) || pengajuanList[0];
      setSelectedPengajuanForSurat(approvedKeg.id);
      setActiveTab('pengajuan_surat');
      setScenarioBanner({
        number: 3,
        title: 'Skenario 3: Pengajuan Surat Izin & Izin HP',
        desc: 'Ketua kelompok mengisi permohonan surat izin. Kuota HP otomatis dibatasi (1-3 peserta = max 1 HP). Pilih anggota pemegang HP dan ajukan ke Sekretaris DEMA.',
      });
    } else if (scenarioNum === 4) {
      // Skenario 4: Sekretaris memproses surat dan mengubah status menjadi Siap Diambil
      setRoleState('sekretaris');
      setActiveTab('daftar_surat');
      setScenarioBanner({
        number: 4,
        title: 'Skenario 4: Sekretaris Memproses & Menyiapkan Surat',
        desc: 'Sekretaris DEMA melihat permohonan surat dan daftar anggota pembawa HP. Ubah status menjadi "Siap Diambil". Mahasiswa akan otomatis menerima notifikasi pengambilan di kantor DEMA.',
      });
    } else if (scenarioNum === 5) {
      // Skenario 5: Kegiatan selesai, ketua kelompok mengunggah laporan
      setRoleState('mahasiswa');
      // Look for keg-005 (KineFest) which is ready for reporting
      const targetKeg = pengajuanList.find((p) => p.id === 'keg-005') || pengajuanList[0];
      setSelectedPengajuanForLapor(targetKeg.id);
      setActiveTab('pelaporan');
      setScenarioBanner({
        number: 5,
        title: 'Skenario 5: Pelaporan Kegiatan Pasca Pelaksanaan',
        desc: 'Kegiatan telah berakhir. Mahasiswa mengunggah LPJ, foto penghargaan UPP, dan tautan publikasi untuk verifikasi DEMA.',
      });
    } else if (scenarioNum === 6) {
      // Skenario 6: Admin Eksternal menyetujui laporan & terbit bukti AKPAM
      setRoleState('admin_eksternal');
      setActiveTab('verifikasi_laporan');
      setScenarioBanner({
        number: 6,
        title: 'Skenario 6: Verifikasi Laporan & Penerbitan Bukti AKPAM',
        desc: 'Admin Eksternal memeriksa LPJ dan dokumentasi. Setelah disetujui, bukti pelaporan resmi dengan nomor registrasi unik diterbitkan untuk setiap anggota kelompok secara individual!',
      });
    }
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        currentStudent,
        setCurrentStudent,
        students,
        prodiList,
        systemConfig,
        pengajuanList,
        notifications,
        activeTab,
        setActiveTab,
        selectedPengajuanForSurat,
        setSelectedPengajuanForSurat,
        selectedPengajuanForLapor,
        setSelectedPengajuanForLapor,
        activeAkpamModal,
        openAkpamModal,
        closeAkpamModal,
        activeDetailModal,
        openDetailModal,
        closeDetailModal,
        scenarioBanner,
        setScenarioBanner,
        submitPengajuan,
        updatePengajuanStatus,
        submitPermintaanSurat,
        updateSuratStatus,
        submitLaporan,
        updateLaporanStatus,
        markNotificationAsRead,
        resetAllData,
        runScenario,
        calculateHpLimit,
        syncError,
        isSyncing,
        refreshSyncData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
