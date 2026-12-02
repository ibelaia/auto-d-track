import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  resolveStageFromProgress,
  WORKSHOP_STAGES,
} from "@/lib/workshop-stages";

export async function GET() {
  try {
    const orders = await prisma.orderServis.findMany({
      orderBy: { tanggalMasuk: "asc" },
      include: {
        kendaraan: {
          include: {
            pelanggan: true,
          },
        },
        spkDigital: true,
        panelPerbaikan: true,
        kerusakanTambahan: true,
        progressServis: {
          orderBy: { waktuUpdate: "desc" },
        },
      },
    });

    const activeOrders = orders.filter(
      (o) => o.statusOrder !== "Selesai" && o.statusOrder !== "Sudah Diambil"
    );

    const antrean = activeOrders.map((order, idx) => {
      const latestProgress = order.progressServis[0];
      const stage = resolveStageFromProgress(
        latestProgress?.tahap,
        latestProgress?.persetujuan,
        order.statusOrder
      );

      const nextStageObj =
        stage.step < WORKSHOP_STAGES.length
          ? WORKSHOP_STAGES[stage.step]
          : null;

      return {
        fifoRank: idx + 1,
        fifoCode: `FIFO-${String(idx + 1).padStart(2, "0")}`,
        idOrder: order.idOrder,
        tanggalMasuk: order.tanggalMasuk.toISOString(),
        targetSelesai: order.targetSelesai
          ? order.targetSelesai.toISOString()
          : null,
        statusOrder: order.statusOrder,
        totalEstimasi: order.totalEstimasi,
        noPolisi: order.kendaraan.noPolisi,
        merk: order.kendaraan.merk,
        warna: order.kendaraan.warna,
        catatanKondisi: order.kendaraan.catatanKondisi || "-",
        namaPelanggan: order.kendaraan.pelanggan?.nama || "Pelanggan Bengkel",
        noWhatsApp: order.kendaraan.pelanggan?.noWhatsApp || "",
        noSPK:
          order.spkDigital?.noSPK || order.idOrder.slice(0, 8).toUpperCase(),
        serviceAdvisor: order.spkDigital?.serviceAdvisor || "Admin Bengkel",
        panelPerbaikan: order.panelPerbaikan,
        kerusakanTambahan: order.kerusakanTambahan,
        progressHistory: order.progressServis.map((p) => ({
          idProgres: p.idProgres,
          tahap: p.tahap,
          persetujuan: p.persetujuan,
          waktuUpdate: p.waktuUpdate.toISOString(),
        })),
        currentStep: stage.step,
        currentTahap: stage.namaStasiun,
        persentase: latestProgress?.persetujuan ?? stage.persentase,
        waktuUpdateTerakhir: latestProgress?.waktuUpdate
          ? latestProgress.waktuUpdate.toISOString()
          : order.tanggalMasuk.toISOString(),
        nextStage: nextStageObj
          ? {
              step: nextStageObj.step,
              tahapLabel: nextStageObj.namaStasiun,
              persentase: nextStageObj.persentase,
            }
          : null,
      };
    });

    const riwayatSelesai = orders
      .filter(
        (o) => o.statusOrder === "Selesai" || o.statusOrder === "Sudah Diambil"
      )
      .map((order, idx) => {
        const latestProgress = order.progressServis[0];
        return {
          fifoCode: `QC-${String(idx + 1).padStart(2, "0")}`,
          idOrder: order.idOrder,
          noPolisi: order.kendaraan.noPolisi,
          merk: order.kendaraan.merk,
          warna: order.kendaraan.warna,
          noSPK:
            order.spkDigital?.noSPK || order.idOrder.slice(0, 8).toUpperCase(),
          waktuSelesai: latestProgress?.waktuUpdate
            ? latestProgress.waktuUpdate.toISOString()
            : order.tanggalMasuk.toISOString(),
        };
      });

    return NextResponse.json({
      antrean,
      riwayatSelesai,
    });
  } catch (error) {
    console.error("GET /api/teknisi/antrean error:", error);
    return NextResponse.json(
      { message: "Gagal memuat antrean teknisi dari database." },
      { status: 500 }
    );
  }
}