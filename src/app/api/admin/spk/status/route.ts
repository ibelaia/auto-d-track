import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface UpdateSpkStatusBody {
  idOrder?: string;
  noSPK?: string;
  statusOrder?: string;
  tahap?: string;
  persetujuan?: number;
}

function isCompletedOrPaidStatus(status: string): boolean {
  const s = status.trim().toLowerCase();
  return (
    s.includes("selesai") ||
    s.includes("lunas") ||
    s.includes("siap") ||
    s.includes("diambil")
  );
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as UpdateSpkStatusBody;
    const statusOrder = (body.statusOrder || "").trim();

    if (!statusOrder) {
      return NextResponse.json(
        { message: "statusOrder wajib diisi." },
        { status: 400 }
      );
    }

    if (!body.idOrder && !body.noSPK) {
      return NextResponse.json(
        { message: "idOrder atau noSPK wajib diisi." },
        { status: 400 }
      );
    }

    const updatedResult = await prisma.$transaction(async (tx) => {
      let targetOrder = body.idOrder
        ? await tx.orderServis.findUnique({
            where: { idOrder: body.idOrder.trim() },
            include: {
              kendaraan: {
                include: {
                  pelanggan: true,
                  orderServis: true,
                },
              },
              spkDigital: true,
            },
          })
        : null;

      if (!targetOrder && body.noSPK) {
        const spk = await tx.sPKDigital.findUnique({
          where: { noSPK: body.noSPK.trim() },
          include: {
            orderServis: {
              include: {
                kendaraan: {
                  include: {
                    pelanggan: true,
                    orderServis: true,
                  },
                },
                spkDigital: true,
              },
            },
          },
        });
        targetOrder = spk?.orderServis ?? null;
      }

      if (!targetOrder) {
        return null;
      }

      const updatedOrder = await tx.orderServis.update({
        where: { idOrder: targetOrder.idOrder },
        data: {
          statusOrder,
          progressServis: {
            create: {
              tahap: (body.tahap || statusOrder).trim(),
              persetujuan:
                typeof body.persetujuan === "number"
                  ? Math.max(0, Math.min(100, body.persetujuan))
                  : isCompletedOrPaidStatus(statusOrder)
                    ? 100
                    : 50,
            },
          },
        },
        include: {
          spkDigital: true,
          progressServis: {
            orderBy: { waktuUpdate: "desc" },
          },
          kendaraan: {
            include: {
              pelanggan: {
                include: {
                  kendaraan: {
                    include: {
                      orderServis: true,
                    },
                  },
                },
              },
              orderServis: true,
            },
          },
        },
      });

      const allCustomerOrders = updatedOrder.kendaraan.pelanggan.kendaraan.flatMap(
        (k) => k.orderServis
      );
      const jumlahServisSelesai = allCustomerOrders.filter((ord) =>
        isCompletedOrPaidStatus(ord.statusOrder)
      ).length;

      return {
        order: updatedOrder,
        jumlahServisSelesai,
      };
    });

    if (!updatedResult) {
      return NextResponse.json(
        { message: "Data SPK / Order tidak ditemukan di database." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Status diperbarui menjadi "${updatedResult.order.statusOrder}". Total servis selesai: ${updatedResult.jumlahServisSelesai}x Servis.`,
      data: updatedResult.order,
      jumlahServisSelesai: updatedResult.jumlahServisSelesai,
    });
  } catch (error) {
    console.error("PATCH /api/admin/spk/status error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui status SPK di database." },
      { status: 500 }
    );
  }
}