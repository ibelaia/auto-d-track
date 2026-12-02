import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface PanelInput {
  nama: string;
  material?: string;
  tindakan: string;
  biaya: number;
  durasi?: number;
}

interface DokumentasiMasukInput {
  fotos?: string[];
  videos?: string[];
}

interface CreateSpkBody {
  nama?: string;
  whatsapp?: string;
  plat?: string;
  kendaraan?: string;
  warna?: string;
  pembayaran?: string;
  catatan?: string;
  fotoKondisi?: string | null;
  dokumentasiMasuk?: DokumentasiMasukInput | null;
  serviceAdvisor?: string;
  panels?: PanelInput[];
}

function generateSpkCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const suffix = Math.floor(100 + Math.random() * 900);
  return `#AD-WRU-${yy}${mm}-${suffix}`;
}

export async function GET() {
  try {
    const orders = await prisma.orderServis.findMany({
      include: {
        spkDigital: true,
        panelPerbaikan: true,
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

    const formatted = orders.map((order, idx) => {
      const latestProgress = order.progressServis[0]?.persetujuan ?? 10;
      const noSpk =
        order.spkDigital?.noSPK ||
        `#AD-WRU-2612-${String(idx + 1).padStart(3, "0")}`;

      return {
        idOrder: order.idOrder,
        id: noSpk,
        tanggalTerbit: order.spkDigital?.tanggalTerbit
          ? new Date(order.spkDigital.tanggalTerbit).toISOString()
          : new Date(order.tanggalMasuk).toISOString(),
        serviceAdvisor: order.spkDigital?.serviceAdvisor || "Admin Bengkel",
        plat: order.kendaraan.noPolisi,
        pelanggan: order.kendaraan.pelanggan.nama,
        whatsapp: order.kendaraan.pelanggan.noWhatsApp,
        kendaraan: order.kendaraan.merk,
        warna: order.kendaraan.warna,
        tanggal: new Date(order.tanggalMasuk).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        target: order.targetSelesai
          ? new Date(order.targetSelesai).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
        panel: order.panelPerbaikan.length,
        biaya: Number(order.totalEstimasi || 0),
        status: order.statusOrder,
        tahapTerkini: order.progressServis[0]?.tahap || order.statusOrder,
        progres: latestProgress,
      };
    });

    return NextResponse.json({ data: formatted });
  } catch (error) {
    console.error("GET /api/admin/spk error:", error);
    return NextResponse.json(
      { message: "Gagal memuat daftar SPK digital dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateSpkBody;

    const nama = (body.nama || "").trim();
    const whatsapp = (body.whatsapp || "").trim();
    const plat = (body.plat || "").trim().toUpperCase().replace(/\s+/g, " ");
    const merk = (body.kendaraan || "").trim();
    const warna = (body.warna || "").trim() || "Tidak Ditentukan";
    const pembayaran = (body.pembayaran || "Umum / Mandiri").trim();
    const catatan = (body.catatan || "").trim();
    const serviceAdvisor = (body.serviceAdvisor || "Admin Bengkel").trim();
    const panels = Array.isArray(body.panels) ? body.panels : [];

    const rawFotos = Array.isArray(body.dokumentasiMasuk?.fotos)
      ? body.dokumentasiMasuk.fotos
          .filter(
            (item): item is string =>
              typeof item === "string" && item.trim().length > 0
          )
          .map((item) => item.trim())
      : [];

    const rawVideos = Array.isArray(body.dokumentasiMasuk?.videos)
      ? body.dokumentasiMasuk.videos
          .filter(
            (item): item is string =>
              typeof item === "string" && item.trim().length > 0
          )
          .map((item) => item.trim())
      : [];

    if (!nama || !whatsapp || !plat || !merk || panels.length === 0) {
      return NextResponse.json(
        {
          message:
            "Nama pemilik, nomor WhatsApp, nomor plat, merek kendaraan, dan minimal 1 panel wajib diisi.",
        },
        { status: 400 }
      );
    }

    // Minimal ada 1 foto atau 1 video kondisi masuk
    if (rawFotos.length < 1 && rawVideos.length < 1) {
      return NextResponse.json(
        {
          message:
            "Minimal lampirkan 1 foto atau 1 video kondisi masuk sebelum SPK diterbitkan.",
        },
        { status: 400 }
      );
    }

    const safeFotos = rawFotos.filter((f) => f.length <= 2_000_000).slice(0, 6);
    const videoMarkers = rawVideos
      .slice(0, 3)
      .map((_, i) => `video-masuk-${i + 1}`);

    const dokumentasiKondisi = {
      fotos: safeFotos,
      videos: videoMarkers,
      jumlahFoto: rawFotos.length,
      jumlahVideo: rawVideos.length,
      diperbaruiPada: new Date().toISOString(),
    };

    const fotoUtama =
      safeFotos[0] ||
      (typeof body.fotoKondisi === "string" &&
      body.fotoKondisi.trim().length > 0 &&
      body.fotoKondisi.trim().length <= 2_000_000
        ? body.fotoKondisi.trim()
        : null);

    const totalEstimasi = panels.reduce(
      (sum, item) => sum + Number(item.biaya || 0),
      0
    );
    const totalDurasiHari = panels.reduce(
      (sum, item) => sum + Number(item.durasi || 1),
      0
    );

    const targetSelesai = new Date(
      Date.now() + Math.max(1, Math.ceil(totalDurasiHari)) * 24 * 60 * 60 * 1000
    );

    const catatanGabungan = [
      `Jalur Pembayaran: ${pembayaran}`,
      catatan ? `Catatan: ${catatan}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    const noSpkGenerated = generateSpkCode();

    const pelanggan = await prisma.pelanggan.upsert({
      where: { noWhatsApp: whatsapp },
      update: { nama },
      create: {
        nama,
        noWhatsApp: whatsapp,
      },
    });

    const kendaraanRecord = await prisma.kendaraan.upsert({
      where: { noPolisi: plat },
      update: {
        merk,
        warna,
        catatanKondisi: catatanGabungan || null,
        fotoKondisi: fotoUtama,
        dokumentasiKondisi,
        idPelanggan: pelanggan.idPelanggan,
      },
      create: {
        noPolisi: plat,
        merk,
        warna,
        catatanKondisi: catatanGabungan || null,
        fotoKondisi: fotoUtama,
        dokumentasiKondisi,
        idPelanggan: pelanggan.idPelanggan,
      },
    });

    const order = await prisma.orderServis.create({
      data: {
        statusOrder: "Menunggu Pengerjaan",
        totalEstimasi,
        targetSelesai,
        idKendaraan: kendaraanRecord.idKendaraan,
        spkDigital: {
          create: {
            noSPK: noSpkGenerated,
            serviceAdvisor,
          },
        },
        panelPerbaikan: {
          create: panels.map((panel) => ({
            namaPanel: panel.nama,
            jenisTindakan: panel.tindakan,
            biayaEstimasi: Number(panel.biaya || 0),
          })),
        },
        progressServis: {
          create: {
            tahap: "Penerimaan & SPK Digital Terbit",
            persetujuan: 10,
          },
        },
      },
      include: {
        spkDigital: true,
        panelPerbaikan: true,
        progressServis: true,
        kendaraan: {
          include: {
            pelanggan: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "SPK digital otomatis diterbitkan dan disimpan ke database.",
        data: order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/spk error:", error);
    const detail =
      error instanceof Error
        ? error.message
        : "Gagal menerbitkan SPK digital ke database.";
    return NextResponse.json(
      { message: `Gagal menerbitkan SPK digital ke database: ${detail}` },
      { status: 500 }
    );
  }
}