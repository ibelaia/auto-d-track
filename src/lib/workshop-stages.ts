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
  persentase: number;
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
  arrivedAt: string;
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
    persentase: 10,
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
    persentase: 25,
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
    persentase: 45,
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
    persentase: 70,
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
    persentase: 88,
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
    persentase: 100,
    kapasitasBay: 5,
  },
];

export function getNextStage(current: StageKey): StageKey | null {
  const idx = WORKSHOP_STAGES.findIndex((s) => s.key === current);
  if (idx === -1 || idx >= WORKSHOP_STAGES.length - 1) return null;
  return WORKSHOP_STAGES[idx + 1].key;
}

export function getStageInfo(key: StageKey): StageInfo {
  return WORKSHOP_STAGES.find((s) => s.key === key) ?? WORKSHOP_STAGES[0];
}

export function resolveStageFromProgress(
  latestTahap?: string | null,
  latestPersen?: number | null,
  statusOrder?: string | null
): StageInfo {
  if (statusOrder === "Selesai" || statusOrder === "Sudah Diambil") {
    return WORKSHOP_STAGES[5];
  }

  const normalized = (latestTahap || "").toLowerCase();
  if (normalized) {
    const matched = WORKSHOP_STAGES.find((st) =>
      normalized.includes(st.namaStasiun.toLowerCase().split(" ")[0])
    );
    if (matched) return matched;
  }

  const pct = Number(latestPersen ?? 0);
  if (pct >= 100) return WORKSHOP_STAGES[5];
  if (pct >= 80) return WORKSHOP_STAGES[4];
  if (pct >= 60) return WORKSHOP_STAGES[3];
  if (pct >= 40) return WORKSHOP_STAGES[2];
  if (pct >= 20) return WORKSHOP_STAGES[1];
  return WORKSHOP_STAGES[0];
}