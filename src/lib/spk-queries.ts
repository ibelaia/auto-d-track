import { prisma } from "@/lib/prisma";

export const spkDetailInclude = {
  spkDigital: true,
  panelPerbaikan: true,
  kerusakanTambahan: true,
  progressServis: {
    orderBy: {
      waktuUpdate: "asc" as const,
    },
  },
  kendaraan: {
    include: {
      pelanggan: true,
    },
  },
};

export async function getDaftarSpkBerjalan() {
  return prisma.orderServis.findMany({
    where: {
      spkDigital: {
        isNot: null,
      },
      NOT: {
        statusOrder: "Selesai",
      },
    },
    include: spkDetailInclude,
    orderBy: {
      tanggalMasuk: "desc",
    },
  });
}

export async function getSpkByPlat(noPolisi: string) {
  const normalizedPlat = noPolisi.trim().toUpperCase().replace(/\s+/g, " ");

  const kendaraan = await prisma.kendaraan.findUnique({
    where: { noPolisi: normalizedPlat },
    include: {
      pelanggan: true,
      orderServis: {
        include: {
          spkDigital: true,
          panelPerbaikan: true,
          kerusakanTambahan: true,
          progressServis: {
            orderBy: {
              waktuUpdate: "asc",
            },
          },
        },
        orderBy: {
          tanggalMasuk: "desc",
        },
      },
    },
  });

  if (!kendaraan) return null;

  return {
    kendaraan,
    orderTerbaru: kendaraan.orderServis[0] ?? null,
  };
}