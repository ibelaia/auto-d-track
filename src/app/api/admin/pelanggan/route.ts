import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function isCompletedPaidOrder(statusOrder: string): boolean {
  const s = statusOrder.trim().toLowerCase();
  return (
    s.includes("selesai") ||
    s.includes("siap") ||
    s.includes("diambil") ||
    s.includes("lunas")
  );
}

export async function GET(request: NextRequest) {
  try {
    const q = (request.nextUrl.searchParams.get("q") || "").trim().toLowerCase();

    const pelangganList = await prisma.pelanggan.findMany({
      include: {
        kendaraan: {
          include: {
            orderServis: {
              include: {
                spkDigital: true,
                panelPerbaikan: true,
              },
              orderBy: {
                tanggalMasuk: "desc",
              },
            },
          },
        },
      },
      orderBy: {
        nama: "asc",
      },
    });

    const formatted = pelangganList.flatMap((p) => {
      const vehicles =
        p.kendaraan.length > 0
          ? p.kendaraan
          : [
              {
                idKendaraan: `${p.idPelanggan}-none`,
                noPolisi: "-",
                merk: "Belum ada kendaraan",
                warna: "-",
                catatanKondisi: null,
                orderServis: [],
              },
            ];

      return vehicles.map((k) => {
        const allOrders =
          p.kendaraan.length > 0
            ? p.kendaraan.flatMap((v) => v.orderServis)
            : [];
        const latestOrder = k.orderServis[0] || allOrders[0] || null;

        // Hitung servis yang sudah selesai / terbayar
        const completedOrders = allOrders.filter((ord) =>
          isCompletedPaidOrder(ord.statusOrder)
        );
        const activeOrders = allOrders.filter(
          (ord) => !isCompletedPaidOrder(ord.statusOrder)
        );

        const totalServis = completedOrders.length;
        const totalBiaya = completedOrders.reduce(
          (sum, ord) => sum + Number(ord.totalEstimasi || 0),
          0
        );

        const kategori =
          totalServis >= 3
            ? "VIP / Loyal"
            : totalServis > 1
              ? "Repeat Customer"
              : "Baru";

        return {
          id: p.idPelanggan,
          idKendaraan: k.idKendaraan,
          nama: p.nama,
          whatsapp: p.noWhatsApp,
          kendaraan: k.merk,
          plat: k.noPolisi,
          warna: k.warna,
          tanggal: latestOrder
            ? new Date(latestOrder.tanggalMasuk).toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "Terdaftar",
          totalServis,
          servisAktif: activeOrders.length,
          totalBiaya,
          status: latestOrder?.statusOrder || "Terdaftar",
          kategori,
          riwayatOrder: k.orderServis.map((ord) => ({
            idOrder: ord.idOrder,
            noSPK:
              ord.spkDigital?.noSPK || ord.idOrder.slice(0, 8).toUpperCase(),
            statusOrder: ord.statusOrder,
            totalEstimasi: ord.totalEstimasi,
            tanggalMasuk: ord.tanggalMasuk.toISOString(),
            jumlahPanel: ord.panelPerbaikan.length,
          })),
        };
      });
    });

    const filtered = q
      ? formatted.filter(
          (item) =>
            item.nama.toLowerCase().includes(q) ||
            item.whatsapp.toLowerCase().includes(q) ||
            item.plat.toLowerCase().includes(q) ||
            item.kendaraan.toLowerCase().includes(q) ||
            item.id.toLowerCase().includes(q)
        )
      : formatted;

    return NextResponse.json({
      data: filtered,
      meta: {
        totalPelanggan: pelangganList.length,
        totalUnit: formatted.filter((f) => f.plat !== "-").length,
        totalRepeat: formatted.filter((f) => f.totalServis > 1).length,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/pelanggan error:", error);
    return NextResponse.json(
      { message: "Gagal memuat data pelanggan dari database." },
      { status: 500 }
    );
  }
}