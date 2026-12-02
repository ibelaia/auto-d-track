import { prisma } from "@/lib/prisma";

export interface OwnerSyncedOrderItem {
  idOrder: string;
  noSPK: string;
  tanggalMasuk: string;
  targetSelesai: string | null;
  statusOrder: string;
  bucketStatus: "Menunggu Pengerjaan" | "Dalam Pengerjaan" | "Siap Diambil";
  noPolisi: string;
  merk: string;
  warna: string;
  namaPelanggan: string;
  noWhatsApp: string;
  jumlahPanel: number;
  estimasiHarga: number;
  estimasiBiayaBahan: number;
  estimasiKeuntungan: number;
  persentaseProgres: number;
}

export interface OwnerSyncPayload {
  ringkasanStatus: {
    menungguPengerjaan: number;
    dalamPengerjaan: number;
    siapDiambil: number;
    totalUnitAktif: number;
  };
  keuangan: {
    totalEstimasiHarga: number;
    totalEstimasiBiayaBahan: number;
    totalEstimasiKeuntungan: number;
    marginPersen: number;
  };
  daftarUnit: OwnerSyncedOrderItem[];
}

function mapBucketStatus(
  statusOrder: string
): "Menunggu Pengerjaan" | "Dalam Pengerjaan" | "Siap Diambil" {
  const normalized = statusOrder.trim().toLowerCase();
  if (
    normalized.includes("siap") ||
    normalized.includes("selesai") ||
    normalized.includes("diambil")
  ) {
    return "Siap Diambil";
  }
  if (
    normalized.includes("menunggu") ||
    normalized.includes("antre") ||
    normalized.includes("draft")
  ) {
    return "Menunggu Pengerjaan";
  }
  return "Dalam Pengerjaan";
}

// Rasio estimasi biaya bahan/operasional default (mis. 35%), bisa disesuaikan dengan kebijakan bengkel
const DEFAULT_MATERIAL_COST_RATIO = 0.35;

export async function getOwnerSyncedData(): Promise<OwnerSyncPayload> {
  const orders = await prisma.orderServis.findMany({
    include: {
      spkDigital: true,
      panelPerbaikan: true,
      kerusakanTambahan: true,
      progressServis: {
        orderBy: {
          waktuUpdate: "desc",
        },
      },
      kendaraan: {
        include: {
          pelanggan: true,
        },
      },
    },
    orderBy: {
      tanggalMasuk: "desc",
    },
  });

  let menungguPengerjaan = 0;
  let dalamPengerjaan = 0;
  let siapDiambil = 0;

  let totalEstimasiHarga = 0;
  let totalEstimasiBiayaBahan = 0;
  let totalEstimasiKeuntungan = 0;

  const daftarUnit: OwnerSyncedOrderItem[] = orders.map((order, index) => {
    const bucketStatus = mapBucketStatus(order.statusOrder);
    if (bucketStatus === "Menunggu Pengerjaan") menungguPengerjaan += 1;
    else if (bucketStatus === "Dalam Pengerjaan") dalamPengerjaan += 1;
    else siapDiambil += 1;

    const approvedAddon = order.kerusakanTambahan
      .filter((item) => item.statusApproval.toLowerCase() === "disetujui")
      .reduce((acc, item) => acc + Number(item.estimasiBiaya || 0), 0);

    const baseEstimasi =
      Number(order.totalEstimasi || 0) > 0
        ? Number(order.totalEstimasi || 0)
        : order.panelPerbaikan.reduce(
            (acc, p) => acc + Number(p.biayaEstimasi || 0),
            0
          );

    const estimasiHarga = baseEstimasi + approvedAddon;
    const estimasiBiayaBahan = Math.round(
      estimasiHarga * DEFAULT_MATERIAL_COST_RATIO
    );
    const estimasiKeuntungan = Math.max(0, estimasiHarga - estimasiBiayaBahan);

    totalEstimasiHarga += estimasiHarga;
    totalEstimasiBiayaBahan += estimasiBiayaBahan;
    totalEstimasiKeuntungan += estimasiKeuntungan;

    const latestProgress = order.progressServis[0]?.persetujuan ?? 0;
    const fallbackCode = `SPK-${String(index + 1).padStart(3, "0")}`;

    return {
      idOrder: order.idOrder,
      noSPK: order.spkDigital?.noSPK || fallbackCode,
      tanggalMasuk: order.tanggalMasuk.toISOString(),
      targetSelesai: order.targetSelesai
        ? order.targetSelesai.toISOString()
        : null,
      statusOrder: order.statusOrder,
      bucketStatus,
      noPolisi: order.kendaraan.noPolisi,
      merk: order.kendaraan.merk,
      warna: order.kendaraan.warna,
      namaPelanggan: order.kendaraan.pelanggan.nama,
      noWhatsApp: order.kendaraan.pelanggan.noWhatsApp,
      jumlahPanel: order.panelPerbaikan.length,
      estimasiHarga,
      estimasiBiayaBahan,
      estimasiKeuntungan,
      persentaseProgres: latestProgress,
    };
  });

  const marginPersen =
    totalEstimasiHarga > 0
      ? Number(((totalEstimasiKeuntungan / totalEstimasiHarga) * 100).toFixed(1))
      : 0;

  return {
    ringkasanStatus: {
      menungguPengerjaan,
      dalamPengerjaan,
      siapDiambil,
      totalUnitAktif: menungguPengerjaan + dalamPengerjaan + siapDiambil,
    },
    keuangan: {
      totalEstimasiHarga,
      totalEstimasiBiayaBahan,
      totalEstimasiKeuntungan,
      marginPersen,
    },
    daftarUnit,
  };
}