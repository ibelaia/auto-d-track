import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { WORKSHOP_STAGES } from "@/lib/workshop-stages";

interface ProgressBody {
  idOrder?: string;
  targetStep?: number;
  catatanTeknisi?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ProgressBody;
    const idOrder = (body.idOrder || "").trim();
    const targetStep = Number(body.targetStep);
    const catatan = (body.catatanTeknisi || "").trim();

    if (!idOrder || Number.isNaN(targetStep)) {
      return NextResponse.json(
        { message: "ID order dan tahap tujuan wajib diisi." },
        { status: 400 }
      );
    }

    const stage = WORKSHOP_STAGES.find((s) => s.step === targetStep);
    if (!stage) {
      return NextResponse.json(
        { message: "Tahap pengerjaan tidak valid." },
        { status: 400 }
      );
    }

    const isFinalStage = stage.step === WORKSHOP_STAGES.length;
    const nextStatusOrder = isFinalStage ? "Selesai" : "Dalam Pengerjaan";
    const labelTahap = catatan
      ? `${stage.namaStasiun} — ${catatan}`
      : stage.namaStasiun;

    const updated = await prisma.$transaction(async (tx) => {
      const progress = await tx.progressServis.create({
        data: {
          idOrder,
          tahap: labelTahap,
          persetujuan: stage.persentase,
        },
      });

      const order = await tx.orderServis.update({
        where: { idOrder },
        data: {
          statusOrder: nextStatusOrder,
        },
      });

      return { progress, order };
    });

    return NextResponse.json({
      message: `Tahap berhasil diperbarui ke ${stage.namaStasiun} (${stage.persentase}%).`,
      data: updated,
    });
  } catch (error) {
    console.error("POST /api/teknisi/progress error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan pembaruan progres servis." },
      { status: 500 }
    );
  }
}