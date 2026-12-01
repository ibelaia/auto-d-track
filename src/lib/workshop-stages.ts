export type StageKey =
  | "MENUNGGU_ANTRIAN"
  | "PEMERIKSAAN_AWAL"
  | "PERBAIKAN_MESIN_KAKI"
  | "BODY_CAT"
  | "QUALITY_CONTROL"
  | "SIAP_DIAMBIL";

export interface StageInfo {
  key: StageKey;
  label: string;
  station: string;
  step: number;
  kodeStasiun: string;
  namaStasiun: string;
  subStasiun: string;
  kapasitasBay: number;
}

export interface DamageReport {
  id: string;
  component: string;
  description: string;
  extraCost: number;
  photoName?: string;
  createdAt: string;
}

export interface ServiceQueueItem {
  id: string;
  plateNumber: string;
  vehicleModel: string;
  customerName: string;
  complaint: string;
  arrivedAt: string; // dipakai untuk urutan FIFO (paling awal masuk di depan)
  stage: StageKey;
  damageReports: DamageReport[];
}

export const WORKSHOP_STAGES: StageInfo[] = [
  {
    key: "MENUNGGU_ANTRIAN",
    label: "Menunggu Antrean",
    station: "Antrean Masuk",
    step: 1,
    kodeStasiun: "ST-01",
    namaStasiun: "Menunggu Antrean",
    subStasiun: "Antrean Masuk",
    kapasitasBay: 5,
  },
  {
    key: "PEMERIKSAAN_AWAL",
    label: "Pemeriksaan Awal",
    station: "Diagnosa",
    step: 2,
    kodeStasiun: "ST-02",
    namaStasiun: "Pemeriksaan Awal",
    subStasiun: "Diagnosa & Cek",
    kapasitasBay: 4,
  },
  {
    key: "PERBAIKAN_MESIN_KAKI",
    label: "Perbaikan Mesin & Kaki-Kaki",
    station: "Mesin & Kaki",
    step: 3,
    kodeStasiun: "ST-03",
    namaStasiun: "Perbaikan Mesin & Kaki",
    subStasiun: "Mesin & Kaki-Kaki",
    kapasitasBay: 6,
  },
  {
    key: "BODY_CAT",
    label: "Body & Cat",
    station: "Body Repair",
    step: 4,
    kodeStasiun: "ST-04",
    namaStasiun: "Body & Cat",
    subStasiun: "Body Repair & Cat",
    kapasitasBay: 4,
  },
  {
    key: "QUALITY_CONTROL",
    label: "Quality Control",
    station: "QC",
    step: 5,
    kodeStasiun: "ST-05",
    namaStasiun: "Quality Control",
    subStasiun: "Inspeksi Akhir",
    kapasitasBay: 3,
  },
  {
    key: "SIAP_DIAMBIL",
    label: "Siap Diambil",
    station: "Selesai",
    step: 6,
    kodeStasiun: "ST-06",
    namaStasiun: "Siap Diambil",
    subStasiun: "Serah Terima Unit",
    kapasitasBay: 5,
  },
];

export function getNextStage(current: StageKey): StageKey | null {
  const idx = WORKSHOP_STAGES.findIndex((s) => s.key === current);
  if (idx === -1 || idx >= WORKSHOP_STAGES.length - 1) return null;
  return WORKSHOP_STAGES[idx + 1].key;
}

export function getStageInfo(key: StageKey): StageInfo {
  return (
    WORKSHOP_STAGES.find((s) => s.key === key) ?? {
      key: "MENUNGGU_ANTRIAN",
      label: "Menunggu Antrean",
      station: "Antrean Masuk",
      step: 1,
      kodeStasiun: "ST-01",
      namaStasiun: "Menunggu Antrean",
      subStasiun: "Antrean Masuk",
      kapasitasBay: 5,
    }
  );
}

// Data contoh di memori (FIFO: urutan masuk paling lama di atas)
const globalForQueue = globalThis as unknown as {
  __autoDQueue?: ServiceQueueItem[];
};

export function getQueueStore(): ServiceQueueItem[] {
  if (!globalForQueue.__autoDQueue) {
    globalForQueue.__autoDQueue = [
      {
        id: "SRV-001",
        plateNumber: "W 1234 AB",
        vehicleModel: "Toyota Avanza 1.3",
        customerName: "Budi Santoso",
        complaint: "Bunyi gluduk di kaki-kaki depan dan rem bergetar",
        arrivedAt: "2026-11-30T08:00:00.000Z",
        stage: "PERBAIKAN_MESIN_KAKI",
        damageReports: [],
      },
      {
        id: "SRV-002",
        plateNumber: "L 5678 CD",
        vehicleModel: "Honda Brio Satya",
        customerName: "Siti Rahma",
        complaint: "Bumper depan lecet dan lampu sein kiri mati",
        arrivedAt: "2026-11-30T09:15:00.000Z",
        stage: "PEMERIKSAAN_AWAL",
        damageReports: [],
      },
      {
        id: "SRV-003",
        plateNumber: "N 9012 EF",
        vehicleModel: "Mitsubishi Xpander",
        customerName: "Andi Wijaya",
        complaint: "Servis berkala 40.000 km dan AC kurang dingin",
        arrivedAt: "2026-11-30T10:30:00.000Z",
        stage: "MENUNGGU_ANTRIAN",
        damageReports: [],
      },
    ];
  }

  // Selalu urutkan FIFO (arrivedAt paling awal di depan)
  return [...globalForQueue.__autoDQueue].sort(
    (a, b) => new Date(a.arrivedAt).getTime() - new Date(b.arrivedAt).getTime()
  );
}

export function updateQueueItem(
  id: string,
  updater: (item: ServiceQueueItem) => ServiceQueueItem
): ServiceQueueItem | null {
  const list = getQueueStore();
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const updated = updater(list[idx]);
  list[idx] = updated;
  globalForQueue.__autoDQueue = list;
  return updated;
}