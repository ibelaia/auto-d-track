import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [
      totalKendaraan,
      totalPelanggan,
      spkBerjalan,
      aggregasiEstimasi,
      recentOrdersRaw,
    ] = await Promise.all([
      prisma.kendaraan.count(),
      prisma.pelanggan.count(),
      prisma.orderServis.count({
        where: {
          statusOrder: {
            notIn: ['Selesai', 'Sudah Diambil'],
          },
        },
      }),
      prisma.orderServis.aggregate({
        _sum: {
          totalEstimasi: true,
        },
      }),
      prisma.orderServis.findMany({
        take: 5,
        orderBy: {
          tanggalMasuk: 'desc',
        },
        include: {
          spkDigital: true,
          kendaraan: {
            include: {
              pelanggan: true,
            },
          },
        },
      }),
    ]);

    const recentOrders = recentOrdersRaw.map((order) => ({
      idOrder: order.idOrder,
      noSPK: order.spkDigital?.noSPK ?? '-',
      plate: order.kendaraan.noPolisi,
      customer: order.kendaraan.pelanggan.nama,
      vehicle: order.kendaraan.merk,
      status: order.statusOrder,
      totalEstimasi: order.totalEstimasi,
    }));

    return NextResponse.json({
      statistics: {
        totalKendaraan,
        spkBerjalan,
        totalPelanggan,
        totalPendapatan: aggregasiEstimasi._sum.totalEstimasi ?? 0,
      },
      recentOrders,
    });
  } catch (error) {
    console.error('Admin Dashboard API Error:', error);
    return NextResponse.json(
      { message: 'Gagal memuat ringkasan dashboard admin.' },
      { status: 500 }
    );
  }
}