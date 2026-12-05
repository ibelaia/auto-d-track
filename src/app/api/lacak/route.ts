import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const platRaw = (request.nextUrl.searchParams.get("plat") || "").trim();
    if (!platRaw) {
      return NextResponse.json(
        { message: "Nomor plat kendaraan wajib diisi." },
        { status: 400 }
      );
    }

    const normalizedPlat = platRaw.replace(/\s+/g, "").toLowerCase();

    const semuaKendaraan = await prisma.kendaraan.findMany({
      include: {
        pelanggan: true,
        orderServis: {
          orderBy: { tanggalMasuk: "desc" },
          include: {
            spkDigital: true,
            panelPerbaikan: true,
            kerusakanTambahan: true,
            progressServis: {
              orderBy: { waktuUpdate: "desc" },
            },
          },
        },
      },
    });

    const kendaraan = semuaKendaraan.find(
      (item) =>
        item.noPolisi.replace(/\s+/g, "").toLowerCase() === normalizedPlat
    );

    if (!kendaraan) {
      return NextResponse.json(
        {
          message: `Kendaraan dengan plat "${platRaw}" tidak ditemukan di database.`,
        },
        { status: 404 }
      );
    }

    const orderTerbaru = kendaraan.orderServis[0] || null;

    return NextResponse.json({
      source: "database",
      kendaraan: {
        idKendaraan: kendaraan.idKendaraan,
        noPolisi: kendaraan.noPolisi,
        merk: kendaraan.merk,
        warna: kendaraan.warna,
        catatanKondisi: kendaraan.catatanKondisi,
        fotoKondisi: kendaraan.fotoKondisi,
        dokumentasiKondisi: kendaraan.dokumentasiKondisi,
        namaPelanggan: kendaraan.pelanggan?.nama || "Pelanggan Bengkel",
        noWhatsApp: kendaraan.pelanggan?.noWhatsApp || "",
      },
      order: orderTerbaru,
    });
  } catch (error) {
    console.error("API Lacak Error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data pelacakan kendaraan dari database." },
      { status: 500 }
    );
  }
}