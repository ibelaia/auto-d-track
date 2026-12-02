import { Suspense } from "react";
import Link from "next/link";
import {
  CarFront,
  ClipboardList,
  Users,
  Wallet,
  ArrowUpRight,
  Plus,
  Clock3,
  CheckCircle2,
  Wrench,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

function formatRupiahRingkas(nominal: number) {
  if (nominal >= 1_000_000) {
    return `Rp ${(nominal / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

async function AdminDynamicContent() {
  let totalKendaraan = 0;
  let totalPelanggan = 0;
  let spkBerjalan = 0;
  let totalEstimasi = 0;
  let recentOrders: {
    idOrder: string;
    plate: string;
    customer: string;
    vehicle: string;
    status: string;
  }[] = [];

  try {
    const [kendaraanCount, pelangganCount, aktifCount, sumEstimasi, orders] =
      await Promise.all([
        prisma.kendaraan.count(),
        prisma.pelanggan.count(),
        prisma.orderServis.count({
          where: {
            statusOrder: { notIn: ["Selesai", "Sudah Diambil"] },
          },
        }),
        prisma.orderServis.aggregate({
          _sum: { totalEstimasi: true },
        }),
        prisma.orderServis.findMany({
          take: 5,
          orderBy: { tanggalMasuk: "desc" },
          include: {
            kendaraan: {
              include: { pelanggan: true },
            },
          },
        }),
      ]);

    totalKendaraan = kendaraanCount;
    totalPelanggan = pelangganCount;
    spkBerjalan = aktifCount;
    totalEstimasi = sumEstimasi._sum.totalEstimasi ?? 0;
    recentOrders = orders.map((order) => ({
      idOrder: order.idOrder,
      plate: order.kendaraan.noPolisi,
      customer: order.kendaraan.pelanggan.nama,
      vehicle: order.kendaraan.merk,
      status: order.statusOrder,
    }));
  } catch (error) {
    console.error("Gagal mengambil data dashboard admin:", error);
  }

  const statistics = [
    {
      title: "Total Kendaraan",
      value: String(totalKendaraan),
      description: "Kendaraan terdaftar",
      icon: CarFront,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "SPK Berjalan",
      value: String(spkBerjalan),
      description: "Sedang dikerjakan",
      icon: ClipboardList,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Total Pelanggan",
      value: String(totalPelanggan),
      description: "Pelanggan terdaftar",
      icon: Users,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Pendapatan",
      value: formatRupiahRingkas(totalEstimasi),
      description: "Total estimasi servis",
      icon: Wallet,
      color: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>
                <ArrowUpRight size={18} className="text-slate-300" />
              </div>

              <p className="mt-5 text-sm text-slate-500">{item.title}</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {item.value}
              </h2>
              <p className="mt-1 text-xs text-slate-400">{item.description}</p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">SPK Terbaru</h2>
              <p className="mt-1 text-xs text-slate-500">
                Ringkasan kendaraan yang masuk bengkel
              </p>
            </div>

            <Link
              href="/admin/spk"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="space-y-3">
            {recentOrders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                Belum ada data order servis di database.
              </p>
            ) : (
              recentOrders.map((order) => (
                <div
                  key={order.idOrder}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                      <CarFront size={21} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {order.plate}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.customer} · {order.vehicle}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                      order.status === "Siap Diambil" ||
                      order.status === "Selesai"
                        ? "bg-emerald-50 text-emerald-700"
                        : order.status === "Dalam Pengerjaan"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-900">Menu Cepat</h2>
          <p className="mt-1 text-xs text-slate-500">
            Akses fitur administrasi
          </p>

          <div className="mt-5 space-y-3">
            <Link
              href="/admin/registrasi"
              className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50"
            >
              <Plus className="text-blue-600" size={20} />
              <span className="text-sm font-medium">Registrasi Unit</span>
            </Link>

            <Link
              href="/admin/spk"
              className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50"
            >
              <Wrench className="text-blue-600" size={20} />
              <span className="text-sm font-medium">Kelola SPK</span>
            </Link>

            <Link
              href="/admin/pelanggan"
              className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50"
            >
              <Users className="text-blue-600" size={20} />
              <span className="text-sm font-medium">Data Pelanggan</span>
            </Link>

            <Link
              href="/admin/tarif-panel"
              className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50"
            >
              <Wallet className="text-blue-600" size={20} />
              <span className="text-sm font-medium">Master Tarif Panel</span>
            </Link>
          </div>

          <div className="mt-5 rounded-xl bg-blue-50 p-4">
            <div className="flex items-center gap-2 text-blue-700">
              <Clock3 size={17} />
              <p className="text-xs font-bold">Informasi Sistem</p>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-blue-800">
              Dashboard AUTO-D Track digunakan untuk membantu memantau aktivitas
              operasional bengkel.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export default function AdminDashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">
            Ringkasan operasional bengkel
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Dashboard Admin
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Selamat datang di panel administrasi AUTO-D Track.
          </p>
        </div>

        <Link
          href="/admin/registrasi"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Registrasi Unit Baru
        </Link>
      </section>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Memuat data operasional bengkel...
          </div>
        }
      >
        <AdminDynamicContent />
      </Suspense>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <CheckCircle2 size={15} className="text-emerald-500" />
        Sistem Administrasi AUTO-D Track
      </div>
    </div>
  );
}