export interface KpiData {
  totalUnit: number;
  targetUnit: number;
  unitTrendLabel: string;
  leadTimeHari: number;
  targetLeadTimeHari: number;
  leadTimeStatusLabel: string;
  utilisasiStall: number;
  stallAktif: number;
  totalStall: number;
  stallStatusLabel: string;
  omzetBerjalan: number;
  hppBahanBaku: number;
  biayaJasaTeknisi: number;
  overheadBengkel: number;
  labaBersihBerjalan: number;
  targetOmzet: number;
  omzetTrendLabel: string;
  kepuasanPemilik: number;
}

export interface StationPipelineItem {
  kode: string;
  nama: string;
  jumlahUnit: number;
  statusTipe: 'aktif' | 'standby';
  highlight?: boolean;
  unitList: string[];
  avgCycleLabel?: string;
  flowBadge?: string;
  progressPct?: number;
}

export interface RevenueBreakdownItem {
  kategori: string;
  nominal: number;
  persenKontribusi: number;
  keteranganCount: string;
  warnaBar: string;
}

export interface WeeklyRevenueItem {
  label: string;
  nominal: number;
  mandiriPersen: number;
  asuransiPersen: number;
  isPeak?: boolean;
}

export interface TopSpkTransactionItem {
  idOrder: string;
  noSPK: string;
  unitLabel: string;
  noPolisi: string;
  jenisPekerjaan: string;
  jalurBayar: string;
  nilaiSPK: number;
  statusBayar: string;
  badgeTone: 'emerald' | 'blue' | 'amber';
}

export interface MonetizationSummaryData {
  totalDiajukan: number;
  disetujuiAcc: number;
  ditolakLanjut: number;
  konversiPersen: number;
  rataRataResponMenit: number;
  deskripsiSingkat: string;
}

export interface LaporanOperasionalRow {
  idLaporan: string;
  periode: string;
  jumlahSelesai: number;
  pemasukan: number;
  pengeluaran: number;
  labaBersih: number;
}

export interface ForemanEvalItem {
  inisial: string;
  nama: string;
  roleTitle?: string;
  shift: string;
  badge: string;
  badgeTone: 'emerald' | 'blue';
  slaTepatWaktu: string;
  ratingQc: string;
  unitSelesai: string;
  catatanSupervisi?: string;
  statusAktif?: string;
}

export interface TechnicianRankItem {
  id: string;
  inisial: string;
  nama: string;
  shiftLabel: string;
  nikLabel: string;
  stationGroup: 'KETOK' | 'DEMPUL' | 'OVEN' | 'POLES';
  stationLabel: string;
  spesialisasi: string;
  panelSelesai: number;
  slaPersen: number;
  skorQc: string;
  statusBadge: string;
  tone: 'emerald' | 'blue' | 'slate';
}

export interface ShiftComparisonData {
  totalUnit: number;
  shift1Unit: number;
  shift1Persen: number;
  shift1Personel: number;
  shift1Lead: string;
  shift2Unit: number;
  shift2Persen: number;
  shift2Personel: number;
  shift2Lead: string;
  insightText: string;
}

export interface K3ChecklistItem {
  judul: string;
  detail: string;
}

export interface TeamPerformanceData {
  totalPersonel: number;
  kehadiranLabel: string;
  kepatuhanSlaPersen: number;
  rataSkorQc: string;
  tingkatReworkPersen: number;
  reworkCatatan: string;
  rataKomisiPerTeknisi: number;
  technicians: TechnicianRankItem[];
  shiftComparison: ShiftComparisonData;
  k3ZeroIncidentDays: number;
  k3Items: K3ChecklistItem[];
  k3LastAuditNote: string;
}

export interface RecentOrderRow {
  idOrder: string;
  noSPK: string;
  noPolisi: string;
  merk: string;
  pelanggan: string;
  serviceAdvisor: string;
  statusOrder: string;
  tahapTerkini: string;
  totalEstimasi: number;
}

export interface HourlyOccupancyPoint {
  jam: string;
  persen: number;
  labelTahap: string;
  isPeak?: boolean;
}

export interface UtilizationTelemetryData {
  efisiensiBengkelPersen: number;
  efisiensiOvenPersen: number;
  ovenCycleMenit: number;
  ovenSiklusSelesai: number;
  rataWaktuTungguMenit: number;
  rasioLolosQcPersen: number;
  reworkUnitCount: number;
  suhuOvenCelsius: string;
  statusOvenLabel: string;
  prediksiAntreanOven: string;
  slaCompliancePersen: number;
  selesaiLebihCepatCount: number;
  selesaiSesuaiJadwalCount: number;
  melewatiSlaCount: number;
  hourlyOccupancy: HourlyOccupancyPoint[];
}

export interface OwnerSummaryResponse {
  source: string;
  kpi: KpiData;
  stations: StationPipelineItem[];
  ovenAlert: {
    judul: string;
    deskripsi: string;
    badge: string;
  };
  addApproval: {
    persentase: number;
    judul: string;
    deskripsi: string;
    tambahanNilai: number;
  };
  revenueBreakdown: RevenueBreakdownItem[];
  weeklyRevenue: WeeklyRevenueItem[];
  topSpkTransactions: TopSpkTransactionItem[];
  monetization: MonetizationSummaryData;
  utilizationTelemetry: UtilizationTelemetryData;
  teamPerformance: TeamPerformanceData;
  laporanRows: LaporanOperasionalRow[];
  foremen: ForemanEvalItem[];
  recentOrders: RecentOrderRow[];
}

export type OwnerNavSection = 'ringkasan' | 'keuangan' | 'armada' | 'foreman';

export const DEFAULT_OWNER_KPI: KpiData = {
  totalUnit: 42,
  targetUnit: 50,
  unitTrendLabel: '+8.5% vs bulan lalu',
  leadTimeHari: 4.2,
  targetLeadTimeHari: 5.0,
  leadTimeStatusLabel: 'Target SLA: 5 Hari (Lebih Cepat 0.8 Hari)',
  utilisasiStall: 87.5,
  stallAktif: 7,
  totalStall: 8,
  stallStatusLabel: '7 dari 8 Stall Aktif • Status: Optimal',
  omzetBerjalan: 68450000,
  hppBahanBaku: 11200000,
  biayaJasaTeknisi: 21800000,
  overheadBengkel: 5800000,
  labaBersihBerjalan: 35450000,
  targetOmzet: 80000000,
  omzetTrendLabel: '+11.2% dari target minimum',
  kepuasanPemilik: 94.2,
};

export const DEFAULT_STATIONS: StationPipelineItem[] = [
  {
    kode: '01',
    nama: 'Ketok & Tarik Rangka',
    jumlahUnit: 2,
    statusTipe: 'aktif',
    unitList: ['L 1120 KX', 'W 8841 AB'],
    avgCycleLabel: 'Rata-rata: 6.5 Jam',
    flowBadge: 'NORMAL FLOW',
    progressPct: 65,
  },
  {
    kode: '02',
    nama: 'Dempul & Primer Prep',
    jumlahUnit: 1,
    statusTipe: 'aktif',
    unitList: ['W 1928 EF'],
    avgCycleLabel: 'Rata-rata: 8.2 Jam',
    flowBadge: 'BUFFER AMAN',
    progressPct: 45,
  },
  {
    kode: '03',
    nama: 'Bilik Oven Curing',
    jumlahUnit: 1,
    statusTipe: 'aktif',
    highlight: true,
    unitList: ['W 1234 AB • Veloz'],
    avgCycleLabel: 'Durasi: 45 Menit',
    flowBadge: 'BOTTLENECK TERJADWAL',
    progressPct: 82,
  },
  {
    kode: '04',
    nama: 'Poles & Detailing Akhir',
    jumlahUnit: 2,
    statusTipe: 'aktif',
    unitList: ['L 1870 KL', 'W 3421 CD'],
    avgCycleLabel: 'Rata-rata: 5.0 Jam',
    flowBadge: 'NORMAL FLOW',
    progressPct: 60,
  },
  {
    kode: '05',
    nama: 'QC Gate & Handover',
    jumlahUnit: 0,
    statusTipe: 'standby',
    unitList: ['Standby'],
    avgCycleLabel: 'Rata-rata: 30 Menit',
    flowBadge: 'STANDBY (SIAP)',
    progressPct: 20,
  },
];

export const DEFAULT_UTILIZATION_TELEMETRY: UtilizationTelemetryData = {
  efisiensiBengkelPersen: 89.2,
  efisiensiOvenPersen: 91.5,
  ovenCycleMenit: 45,
  ovenSiklusSelesai: 11,
  rataWaktuTungguMenit: 18,
  rasioLolosQcPersen: 95.2,
  reworkUnitCount: 2,
  suhuOvenCelsius: '60.0°C',
  statusOvenLabel: 'Curing Tahap II (Clearcoat)',
  prediksiAntreanOven:
    'Unit berikutnya siap masuk staging bilik oven setelah siklus curing berjalan tuntas agar antrean tetap terkendali.',
  slaCompliancePersen: 90.5,
  selesaiLebihCepatCount: 26,
  selesaiSesuaiJadwalCount: 12,
  melewatiSlaCount: 4,
  hourlyOccupancy: [
    { jam: '08:00 WIB', persen: 45, labelTahap: 'Briefing & Prep' },
    { jam: '10:00 WIB', persen: 80, labelTahap: 'Stall Aktif' },
    { jam: '12:00 WIB', persen: 100, labelTahap: 'Oven & Poles Peak', isPeak: true },
    { jam: '14:00 WIB', persen: 90, labelTahap: 'Transisi QC' },
    { jam: '16:00 WIB', persen: 65, labelTahap: 'Penyerahan Unit' },
  ],
};

export const DEFAULT_FOREMEN: ForemanEvalItem[] = [
  {
    inisial: 'SP',
    nama: 'Supratman',
    roleTitle: 'Foreman Lapangan • Shift 1 (Pagi)',
    shift: '08:00 - 16:30 WIB',
    badge: 'LEAD FOREMAN',
    badgeTone: 'blue',
    slaTepatWaktu: '96%',
    ratingQc: '4.9',
    unitSelesai: '24 Unit',
    catatanSupervisi:
      'Konsisten mengawal antrean FIFO dan mengecek kesiapan panel sebelum masuk bilik oven agar alur kerja tetap lancar.',
    statusAktif: 'Aktif Bertugas',
  },
  {
    inisial: 'BS',
    nama: 'Bambang Santoso',
    roleTitle: 'Foreman Lapangan • Shift 2 (Siang/Malam)',
    shift: '13:00 - 21:30 WIB',
    badge: 'SHIFT 2',
    badgeTone: 'emerald',
    slaTepatWaktu: '91%',
    ratingQc: '4.7',
    unitSelesai: '18 Unit',
    catatanSupervisi:
      'Efektif mengontrol pemakaian kompon & wax di stasiun poles serta memastikan pemeriksaan akhir berjalan tertib.',
    statusAktif: 'Aktif Bertugas',
  },
];

export const DEFAULT_TEAM_PERFORMANCE: TeamPerformanceData = {
  totalPersonel: 12,
  kehadiranLabel: '2 Shift Aktif • 100% Kehadiran Hari Ini',
  kepatuhanSlaPersen: 94.2,
  rataSkorQc: '4.85',
  tingkatReworkPersen: 1.2,
  reworkCatatan: 'Target < 2.5% • Zero major paint defect',
  rataKomisiPerTeknisi: 681250,
  technicians: [
    {
      id: 'tech-1',
      inisial: 'AR',
      nama: 'Agus R.',
      shiftLabel: 'Shift 1',
      nikLabel: 'NIK: 2108',
      stationGroup: 'OVEN',
      stationLabel: 'Stasiun 03',
      spesialisasi: 'Master Painter • Spies Hecker',
      panelSelesai: 34,
      slaPersen: 98,
      skorQc: '4.95',
      statusBadge: 'PERFORMA TERBAIK',
      tone: 'emerald',
    },
    {
      id: 'tech-2',
      inisial: 'JW',
      nama: 'Joko W.',
      shiftLabel: 'Shift 1',
      nikLabel: 'NIK: 1944',
      stationGroup: 'KETOK',
      stationLabel: 'Stasiun 01',
      spesialisasi: 'Ketok & Rangka Presisi',
      panelSelesai: 28,
      slaPersen: 95,
      skorQc: '4.80',
      statusBadge: 'OPTIMAL',
      tone: 'blue',
    },
    {
      id: 'tech-3',
      inisial: 'KD',
      nama: 'Kurniawan D.',
      shiftLabel: 'Shift 2',
      nikLabel: 'NIK: 2210',
      stationGroup: 'DEMPUL',
      stationLabel: 'Stasiun 02',
      spesialisasi: 'Dempul & Primer Prep',
      panelSelesai: 26,
      slaPersen: 92,
      skorQc: '4.75',
      statusBadge: 'OPTIMAL',
      tone: 'blue',
    },
    {
      id: 'tech-4',
      inisial: 'RP',
      nama: 'Ricky P.',
      shiftLabel: 'Shift 2',
      nikLabel: 'NIK: 2306',
      stationGroup: 'POLES',
      stationLabel: 'Stasiun 04',
      spesialisasi: 'Poles & Multi-Step Finishing',
      panelSelesai: 31,
      slaPersen: 94,
      skorQc: '4.88',
      statusBadge: 'OPTIMAL',
      tone: 'blue',
    },
    {
      id: 'tech-5',
      inisial: 'SR',
      nama: 'Slamet Riyadi',
      shiftLabel: 'Shift 1',
      nikLabel: 'NIK: 1890',
      stationGroup: 'KETOK',
      stationLabel: 'Stasiun 01',
      spesialisasi: 'Las & Ketok Bodi Ringan',
      panelSelesai: 24,
      slaPersen: 91,
      skorQc: '4.70',
      statusBadge: 'STANDAR',
      tone: 'slate',
    },
  ],
  shiftComparison: {
    totalUnit: 42,
    shift1Unit: 24,
    shift1Persen: 63,
    shift1Personel: 7,
    shift1Lead: 'Foreman Supratman',
    shift2Unit: 18,
    shift2Persen: 37,
    shift2Personel: 5,
    shift2Lead: 'Foreman Bambang Santoso',
    insightText:
      'Shift 1 mendominasi pekerjaan persiapan awal (ketok, dempul & baking oven), sedangkan Shift 2 fokus pada penyelesaian poles akhir, curing sekunder, dan persiapan serah terima unit.',
  },
  k3ZeroIncidentDays: 312,
  k3Items: [
    {
      judul: 'Penggunaan Masker Respirator di Bilik Cat Oven',
      detail: '100% Patuh • Filter karbon aktif terverifikasi',
    },
    {
      judul: 'Kacamata Pelindung & Sarung Tangan Kerja Bodi',
      detail: '100% Patuh • Standar keselamatan bengkel',
    },
    {
      judul: 'Pembuangan Residu Thinner & Limbah Cat',
      detail: 'Terverifikasi SOP lingkungan & penampungan aman',
    },
    {
      judul: 'Kalibrasi Tekanan Selang & Kompresor Udara',
      detail: 'Diinspeksi berkala • Tekanan manifold stabil',
    },
  ],
  k3LastAuditNote: 'Inspeksi K3 Terakhir • Bengkel Waru, Sidoarjo',
};

export const DEFAULT_REVENUE_BREAKDOWN: RevenueBreakdownItem[] = [
  {
    kategori: 'Pengecatan Oven & Clearcoat',
    nominal: 45200000,
    persenKontribusi: 66,
    keteranganCount: '28 Panel / SPK Utama',
    warnaBar: 'bg-blue-600',
  },
  {
    kategori: 'Ketok Rangka & Rekondisi Plat',
    nominal: 14800000,
    persenKontribusi: 21.6,
    keteranganCount: '14 Unit Body Repair',
    warnaBar: 'bg-indigo-500',
  },
  {
    kategori: 'Poles Multi-Step & Coating',
    nominal: 8450000,
    persenKontribusi: 12.4,
    keteranganCount: '19 Paket Detailing',
    warnaBar: 'bg-emerald-500',
  },
];

export const DEFAULT_WEEKLY_REVENUE: WeeklyRevenueItem[] = [
  { label: 'Minggu 1', nominal: 16200000, mandiriPersen: 68, asuransiPersen: 32 },
  { label: 'Minggu 2', nominal: 18500000, mandiriPersen: 72, asuransiPersen: 28, isPeak: true },
  { label: 'Minggu 3', nominal: 17150000, mandiriPersen: 65, asuransiPersen: 35 },
  { label: 'Minggu 4', nominal: 16600000, mandiriPersen: 67, asuransiPersen: 33 },
];

export const DEFAULT_TOP_SPK: TopSpkTransactionItem[] = [
  {
    idOrder: 'spk-102',
    noSPK: '#AD-WRU-2610-102',
    unitLabel: 'Mitsubishi Xpander',
    noPolisi: 'W 4455 ED',
    jenisPekerjaan: 'Full Body Oven Cat + Poles Hecker',
    jalurBayar: 'Mandiri / Transfer',
    nilaiSPK: 5800000,
    statusBayar: 'LUNAS 100%',
    badgeTone: 'emerald',
  },
  {
    idOrder: 'spk-998',
    noSPK: '#AD-WRU-2610-998',
    unitLabel: 'Toyota Yaris',
    noPolisi: 'L 1822 CS',
    jenisPekerjaan: 'Repaint 4 Panel + Poles Multi-Step',
    jalurBayar: 'Asuransi Garda Oto',
    nilaiSPK: 2450000,
    statusBayar: 'KLAIM ACC',
    badgeTone: 'blue',
  },
  {
    idOrder: 'spk-089',
    noSPK: '#AD-WRU-2610-089',
    unitLabel: 'Avanza Veloz',
    noPolisi: 'W 1234 AB',
    jenisPekerjaan: 'Bumper + Pintu + Temuan Tambahan UC-08',
    jalurBayar: 'Mandiri / QRIS',
    nilaiSPK: 1850000,
    statusBayar: 'DP 50% LUNAS',
    badgeTone: 'amber',
  },
];

export const DEFAULT_MONETIZATION: MonetizationSummaryData = {
  totalDiajukan: 15250000,
  disetujuiAcc: 12450000,
  ditolakLanjut: 2800000,
  konversiPersen: 81.6,
  rataRataResponMenit: 42,
  deskripsiSingkat:
    'Fitur digital approval instan via WhatsApp berkontribusi menyumbang Rp 12,45 Juta pendapatan tambahan tanpa sengketa estimasi di akhir pengerjaan.',
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortJuta(amount: number): string {
  if (amount >= 1000000) {
    return `Rp ${(amount / 1000000).toFixed(1).replace('.', ',')}M`;
  }
  return formatRupiah(amount);
}