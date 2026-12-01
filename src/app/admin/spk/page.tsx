
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ClipboardList,
  CarFront,
  UserRound,
  CalendarDays,
  Eye,
  Pencil,
  MessageCircle,
  Clock3,
  CheckCircle2,
  Wrench,
  Filter,
} from "lucide-react";

const dataSPK = [
  {
    id: "SPK-2026-001",
    plat: "W 1234 AB",
    pelanggan: "Andi Pratama",
    whatsapp: "081234567890",
    kendaraan: "Toyota Avanza Veloz",
    tanggal: "27 Nov 2026",
    target: "05 Des 2026",
    panel: 3,
    biaya: 1100000,
    status: "Dalam Pengerjaan",
    progres: 65,
  },
  {
    id: "SPK-2026-002",
    plat: "L 5593 BC",
    pelanggan: "Budi Santoso",
    whatsapp: "081234567891",
    kendaraan: "Honda HR-V",
    tanggal: "28 Nov 2026",
    target: "04 Des 2026",
    panel: 2,
    biaya: 800000,
    status: "Menunggu Pengerjaan",
    progres: 0,
  },
  {
    id: "SPK-2026-003",
    plat: "N 9901 JI",
    pelanggan: "Dimas Saputra",
    whatsapp: "081234567892",
    kendaraan: "Mitsubishi Xpander",
    tanggal: "25 Nov 2026",
    target: "02 Des 2026",
    panel: 4,
    biaya: 1750000,
    status: "Dalam Pengerjaan",
    progres: 80,
  },
  {
    id: "SPK-2026-004",
    plat: "W 7788 CD",
    pelanggan: "Rizky Pratama",
    whatsapp: "081234567893",
    kendaraan: "Toyota Yaris",
    tanggal: "20 Nov 2026",
    target: "29 Nov 2026",
    panel: 2,
    biaya: 650000,
    status: "Siap Diambil",
    progres: 100,
  },
  {
    id: "SPK-2026-005",
    plat: "L 1122 EF",
    pelanggan: "Agus Triyono",
    whatsapp: "081234567894",
    kendaraan: "Daihatsu Xenia",
    tanggal: "29 Nov 2026",
    target: "07 Des 2026",
    panel: 1,
    biaya: 350000,
    status: "Menunggu Pengerjaan",
    progres: 0,
  },
];

const filters = [
  "Semua",
  "Menunggu Pengerjaan",
  "Dalam Pengerjaan",
  "Siap Diambil",
];

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "Menunggu Pengerjaan": "bg-amber-50 text-amber-700 border-amber-100",
    "Dalam Pengerjaan": "bg-blue-50 text-blue-700 border-blue-100",
    "Siap Diambil": "bg-emerald-50 text-emerald-700 border-emerald-100",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1.5 text-[11px] font-bold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function DaftarSPKPage() {
  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState("Semua");

  const daftar = useMemo(() => {
    return dataSPK.filter((item) => {
      const cocokFilter = filter === "Semua" || item.status === filter;
      const cari = keyword.toLowerCase();

      const cocokCari =
        item.id.toLowerCase().includes(cari) ||
        item.plat.toLowerCase().includes(cari) ||
        item.pelanggan.toLowerCase().includes(cari) ||
        item.kendaraan.toLowerCase().includes(cari);

      return cocokFilter && cocokCari;
    });
  }, [filter, keyword]);

  const jumlahMenunggu = dataSPK.filter(
    (item) => item.status === "Menunggu Pengerjaan"
  ).length;

  const jumlahProses = dataSPK.filter(
    (item) => item.status === "Dalam Pengerjaan"
  ).length;

  const jumlahSelesai = dataSPK.filter(
    (item) => item.status === "Siap Diambil"
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            FRONT OFFICE / OPERASIONAL BENGKEL
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Daftar SPK Berjalan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau dan kelola seluruh Surat Perintah Kerja kendaraan.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          <ClipboardList size={19} />
          {dataSPK.length} Total SPK
        </div>
      </section>

      {/* STATISTIK */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Menunggu Pengerjaan</p>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
              <Clock3 size={21} />
            </div>
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {jumlahMenunggu}
          </h2>
          <p className="mt-1 text-xs text-slate-400">SPK belum dikerjakan</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Dalam Pengerjaan</p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Wrench size={21} />
            </div>
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {jumlahProses}
          </h2>
          <p className="mt-1 text-xs text-slate-400">Kendaraan sedang diservis</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Siap Diambil</p>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <CheckCircle2 size={21} />
            </div>
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {jumlahSelesai}
          </h2>
          <p className="mt-1 text-xs text-slate-400">Menunggu pengambilan unit</p>
        </div>
      </section>

      {/* DAFTAR SPK */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Data SPK Kendaraan</h2>
            <p className="mt-1 text-xs text-slate-500">
              Daftar transaksi servis yang terdaftar di sistem.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Filter size={16} />
            Filter dan pencarian SPK
          </div>
        </div>

        {/* SEARCH */}
        <div className="mt-5">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nomor SPK, plat polisi, pelanggan, atau kendaraan..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* FILTER */}
        <div className="mt-4 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                filter === item
                  ? "bg-blue-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item}
              {item === "Semua" && ` (${dataSPK.length})`}
            </button>
          ))}
        </div>

        {/* TABEL DESKTOP */}
        <div className="mt-5 hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="px-4 py-4 font-bold">Nomor SPK</th>
                <th className="px-4 py-4 font-bold">Pelanggan & Kendaraan</th>
                <th className="px-4 py-4 font-bold">Tanggal Masuk</th>
                <th className="px-4 py-4 font-bold">Target Selesai</th>
                <th className="px-4 py-4 font-bold">Estimasi Biaya</th>
                <th className="px-4 py-4 font-bold">Status</th>
                <th className="px-4 py-4 text-center font-bold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {daftar.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-100 transition hover:bg-slate-50/70"
                >
                  <td className="px-4 py-5">
                    <p className="text-xs font-bold text-blue-600">{item.id}</p>
                    <p className="mt-1 text-xs font-bold text-slate-800">
                      {item.plat}
                    </p>
                  </td>

                  <td className="px-4 py-5">
                    <p className="text-sm font-semibold text-slate-800">
                      {item.pelanggan}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.kendaraan}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {item.panel} Panel Perbaikan
                    </p>
                  </td>

                  <td className="px-4 py-5 text-xs text-slate-600">
                    {item.tanggal}
                  </td>

                  <td className="px-4 py-5 text-xs text-slate-600">
                    {item.target}
                  </td>

                  <td className="px-4 py-5 text-xs font-bold text-slate-800">
                    {formatRupiah(item.biaya)}
                  </td>

                  <td className="px-4 py-5">
                    <div className="space-y-2">
                      <StatusBadge status={item.status} />
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${item.progres}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400">
                        {item.progres}% progres
                      </p>
                    </div>
                  </td>

                  <td className="px-4 py-5">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        title="Detail SPK"
                        onClick={() => alert(`Detail ${item.id}\nPelanggan: ${item.pelanggan}\nKendaraan: ${item.kendaraan}`)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={17} />
                      </button>
                      <button
                        title="Edit SPK"
                        onClick={() => alert("Fitur edit SPK akan dibuat pada tahap berikutnya.")}
                        className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        title="WhatsApp"
                        onClick={() => window.open(`https://wa.me/${item.whatsapp}`, "_blank")}
                        className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                      >
                        <MessageCircle size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* KARTU MOBILE */}
        <div className="mt-5 space-y-3 lg:hidden">
          {daftar.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-blue-600">{item.id}</p>
                  <p className="mt-1 font-bold text-slate-900">{item.plat}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                  <CarFront size={22} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.pelanggan}
                  </p>
                  <p className="text-xs text-slate-500">{item.kendaraan}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-slate-400">Tanggal Masuk</p>
                  <p className="mt-1 font-semibold text-slate-700">{item.tanggal}</p>
                </div>
                <div>
                  <p className="text-slate-400">Target Selesai</p>
                  <p className="mt-1 font-semibold text-slate-700">{item.target}</p>
                </div>
                <div>
                  <p className="text-slate-400">Jumlah Panel</p>
                  <p className="mt-1 font-semibold text-slate-700">{item.panel} Panel</p>
                </div>
                <div>
                  <p className="text-slate-400">Estimasi Biaya</p>
                  <p className="mt-1 font-bold text-slate-900">{formatRupiah(item.biaya)}</p>
                </div>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${item.progres}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Progres pengerjaan {item.progres}%
              </p>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => alert(`Detail ${item.id}`)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 py-2.5 text-xs font-semibold text-blue-700"
                >
                  <Eye size={15} /> Detail
                </button>
                <button
                  onClick={() => alert("Fitur edit SPK akan dibuat pada tahap berikutnya.")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-50 py-2.5 text-xs font-semibold text-amber-700"
                >
                  <Pencil size={15} /> Edit
                </button>
                <button
                  onClick={() => window.open(`https://wa.me/${item.whatsapp}`, "_blank")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-700"
                >
                  <MessageCircle size={15} /> WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>

        {daftar.length === 0 && (
          <div className="py-12 text-center">
            <ClipboardList className="mx-auto text-slate-300" size={38} />
            <p className="mt-3 text-sm font-semibold text-slate-600">
              Data SPK tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Coba ubah kata kunci atau filter pencarian.
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-400">
            Menampilkan {daftar.length} dari {dataSPK.length} data SPK
          </p>
          <p className="text-xs text-slate-400">
            AUTO-D Track · Administrasi Bengkel
          </p>
        </div>
      </section>
    </div>
  );
}
