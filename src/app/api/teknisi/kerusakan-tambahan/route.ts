import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface DamageBody {
  idOrder?: string;
  namaKomponen?: string;
  kategoriTindakan?: string;
  kronologi?: string;
  estimasiBiaya?: number;
  tambahanWaktu?: string;
  fotoBukti?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DamageBody;
    const idOrder = (body.idOrder || "").trim();
    const namaKomponen = (body.namaKomponen || "").trim();
    const kategoriTindakan = (body.kategoriTindakan || "").trim();
    const kronologi = (body.kronologi || "").trim();
    const tambahanWaktu = (body.tambahanWaktu || "").trim();
    const fotoBukti = (body.fotoBukti || "").trim();
    const estimasiBiaya = Number(body.estimasiBiaya || 0);

    if (
      !idOrder ||
      !namaKomponen ||
      !kronologi ||
      !fotoBukti ||
      estimasiBiaya <= 0
    ) {
      return NextResponse.json(
        {
          message:
            "Unit target, nama komponen, kronologi, foto bukti, dan estimasi biaya wajib diisi.",
        },
        { status: 400 }
      );
    }

    const deskripsiLengkap = [
      `${namaKomponen}${kategoriTindakan ? ` (${kategoriTindakan})` : ""}`,
      kronologi,
      tambahanWaktu ? `Est. Waktu: ${tambahanWaktu}` : "",
    ]
      .filter(Boolean)
      .join(" — ");

    const record = await prisma.kerusakanTambahan.create({
      data: {
        idOrder,
        deskripsi: deskripsiLengkap,
        fotoBukti,
        estimasiBiaya,
        statusApproval: "Pending",
      },
    });

    return NextResponse.json(
      {
        message:
          "Laporan kerusakan tambahan tersimpan dan menunggu ACC pelanggan.",
        data: record,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/teknisi/kerusakan-tambahan error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan laporan kerusakan tambahan." },
      { status: 500 }
    );
  }
}