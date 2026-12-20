export type UserRole = 'mahasiswa' | 'admin_eksternal' | 'sekretaris' | 'super_admin';

export type KategoriMahasiswa = 'CR' | 'CG 1' | 'CG 2' | 'CG 3' | 'CG 4';

export const KATEGORI_CODES: Record<KategoriMahasiswa, string> = {
  CR: 'CR',
  'CG 1': 'CG1',
  'CG 2': 'CG2',
  'CG 3': 'CG3',
  'CG 4': 'CG4',
};

export const KATEGORI_LABELS: Record<KategoriMahasiswa, string> = {
  CR: 'Reguler',
  'CG 1': 'Guru GP 1',
  'CG 2': 'Guru GP 2',
  'CG 3': 'Guru GP 3',
  'CG 4': 'Guru GP 4',
};

export interface Mahasiswa {
  id: string;
  nim: string;
  nama: string;
  prodi: string;
  semester: number;
  kategori: KategoriMahasiswa;
  kamar: string;
  dosenPembimbing: string;
  telegramId: string;
  email: string;
  avatar?: string;
}

export type KegiatanKategori = 'Prestasi' | 'Rekognisi' | 'Mandiri' | 'Belmawa';

export type TingkatKegiatan = 'Provinsi' | 'Nasional' | 'Internasional';

export type PartisipasiTipe = 'individu' | 'kelompok';

export type PengajuanStatus = 'menunggu_verifikasi' | 'perlu_revisi' | 'disetujui' | 'ditolak';

export type SuratStatus = 'belum_diajukan' | 'menunggu_diproses' | 'sedang_diproses' | 'siap_diambil' | 'sudah_diambil';

export type LaporanStatus = 'belum_melapor' | 'menunggu_verifikasi' | 'perlu_revisi' | 'disetujui';

export interface DokumenFile {
  name: string;
  url: string;
  size?: string;
  uploadDate?: string;
  caption?: string;
}

export interface DokumenPersyaratan {
  suratTugasMahasiswa: DokumenFile;
  suratTugasDosen: DokumenFile;
  proposalKegiatan: DokumenFile;
  skLoa: DokumenFile;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  status: 'completed' | 'current' | 'pending' | 'rejected';
}

export interface PermintaanSurat {
  id: string;
  pengajuanId: string;
  nomorSurat?: string;
  hariTanggalIzin: string;
  tujuanLokasi: string;
  keterangan: string;
  butuhIzinHp: boolean;
  maxHpAllowed: number;
  anggotaBawaHp: string[]; // List of NIMs
  status: SuratStatus;
  tanggalPermintaan: string;
  tanggalUpdate: string;
  catatanSekretaris?: string;
}

export interface LaporanKegiatan {
  id: string;
  pengajuanId: string;
  namaKegiatan: string;
  kategori: KegiatanKategori;
  pelaksanaan: 'Daring/Online' | 'Luring/Onsite';
  tanggalMulai: string;
  tanggalSelesai: string;
  prestasiCapaian?: string;
  suratIzinPenyelenggara: DokumenFile;
  scanLpj: DokumenFile;
  fotoUpp: DokumenFile;
  urlLamanPenyelenggara: string;
  status: LaporanStatus;
  catatanRevisi?: string;
  tanggalLapor: string;
  tanggalDisetujui?: string;
  nomorVerifikasiAkpam?: string;
}

export interface PengajuanKegiatan {
  id: string;
  noRegistrasi: string;
  pengaju: Mahasiswa;
  partisipasi: PartisipasiTipe;
  anggota: Mahasiswa[];
  kategoriKegiatan: KegiatanKategori;
  tingkatKegiatan: TingkatKegiatan;
  namaKegiatan: string;
  instansiPenyelenggara: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  status: PengajuanStatus;
  catatanRevisi?: string;
  tanggalPengajuan: string;
  dokumen: DokumenPersyaratan;
  timeline: TimelineEvent[];
  suratIzin?: PermintaanSurat;
  laporan?: LaporanKegiatan;
}

export interface NotificationItem {
  id: string;
  targetRole: UserRole | 'all';
  targetNim?: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
  linkAction?: string;
}

export interface SystemConfig {
  tahunAkademik: string;
  semesterAktif: 'Ganjil' | 'Genap';
  hpRuleMax3: number;
  hpRuleMax6: number;
  hpRuleMax10: number;
  namaKetuaDema: string;
  namaMenteriEksternal: string;
  namaSekretarisDema: string;
}
