"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Users,
  CarFront,
  Award,
  MessageCircle,
  ShieldCheck,
  FileSpreadsheet,
  ChevronDown,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Bell,
  Plus,
  CheckCircle2,
  Filter,
} from "lucide-react";

interface RiwayatOrderItem {
  idOrder: string;
  noSPK: string;
  statusOrder: string;
  totalEstimasi: number;
  tanggalMasuk: string;
  jumlahPanel: number;
}

interface PelangganRow {
  id: string;
  idKendaraan: string;
  nama: string;
  whatsapp: string;
  tanggal: string;
  kendaraan: string;
  plat: string;
  warna: string;
  totalServis: number;
  totalBiaya: number;
  status: string;
  kategori: string;
  riwayatOrder: RiwayatOrderItem[];
}

function getInisial(nama: string) {
  return nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function KartuStatistik({
  judul,
  nilai,
  keterangan,
  icon: Icon,
  warna,
}: {
  judul: string;
  nilai: string;
  keterangan: string;
  icon: React.ElementType;
  warna: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          {judul}
        </p>
        <div className={`rounded-lg p-2 ${warna}`}>
          <Icon size={18} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-slate-900">{nilai}</h2>

      <p className="mt-2 text-[10px] text-slate-400">{keterangan}</p>
    </div>
  );
}

export default function DatabasePelangganPage() {
  const [rows, setRows] = useState<PelangganRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [urutkan, setUrutkan] = useState("Terbaru");
  const [halaman, setHalaman] = useState(1);

  const jumlahPerHalaman = 5;

  async function loadPelanggan() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/pelanggan", { cache: "no-store" });
      const payload = await res.json();
      if (res.ok && Array.isArray(payload.data)) {
        setRows(payload.data);
      } else {
        setRows([]);
      }
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPelanggan();
  }, []);

  const daftarPelanggan = useMemo(() => {
    const cari = keyword.trim().toLowerCase();

    const hasil = rows.filter((item) => {
      const cocokCari =
        !cari ||
        item.id.toLowerCase().includes(cari) ||
        item.nama.toLowerCase().includes(cari) ||
        item.whatsapp.toLowerCase().includes(cari) ||
        item.kendaraan.toLowerCase().includes(cari) ||
        item.plat.toLowerCase().includes(cari);

      const cocokKategori = kategori === "Semua" || item.kategori === kategori;
      const cocokStatus = status === "Semua" || item.status === status;

      return cocokCari && cocokKategori && cocokStatus;
    });

    const sorted = [...hasil];
    if (urutkan === "Transaksi Terbanyak") {
      sorted.sort((a, b) => b.totalServis - a.totalServis);
    } else if (urutkan === "Biaya Tertinggi") {
      sorted.sort((a, b) => b.totalBiaya - a.totalBiaya);
    }

    return sorted;
  }, [rows, keyword, kategori, status, urutkan]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(daftarPelanggan.length / jumlahPerHalaman)
  );

  const dataHalaman = daftarPelanggan.slice(
    (halaman - 1) * jumlahPerHalaman,
    halaman * jumlahPerHalaman
  );

  const uniqueCustomerCount = useMemo(() => {
    return new Set(rows.map((r) => r.id)).size;
  }, [rows]);

  const repeatCustomerCount = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r) => map.set(r.id, Math.max(map.get(r.id) || 0, r.totalServis)));
    let repeat = 0;
    map.forEach((count) => {
      if (count > 1) repeat += 1;
    });
    return {
      repeat,
      pct:
        uniqueCustomerCount > 0
          ? `${((repeat / uniqueCustomerCount) * 100).toFixed(1)}%`
          : "0%",
    };
  }, [rows, uniqueCustomerCount]);

  function exportCSV() {
    const header = [
      "ID Pelanggan",
      "Nama",
      "WhatsApp",
      "Kendaraan",
      "Plat Nomor",
      "Total Servis",
      "Total Biaya",
      "Status",
    ];

    const csvRows = daftarPelanggan.map((item) => [
      item.id,
      item.nama,
      item.whatsapp,
      item.kendaraan,
      item.plat,
      item.totalServis,
      item.totalBiaya,
      item.status,
    ]);

    const csv = [header, ...csvRows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "database-pelanggan-auto-d-track.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function bukaWhatsApp(nomor: string) {
    const nomorBersih = nomor.replace(/\D/g, "");
    const nomorInternasional = nomorBersih.startsWith("0")
      ? `62${nomorBersih.slice(1)}`
      : nomorBersih;

    window.open(
      `https://wa.me/${nomorInternasional}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
            <span>Front Office</span>
            <span>/</span>
            <span className="text-blue-600">Database Pelanggan &amp; CRM</span>
          </div>

          <h1 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl">
            Direktori &amp; Database Pelanggan Bengkel
          </h1>

          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-600">
            <MessageCircle size={13} />
            24/7 Kontak Terintegrasi WhatsApp
          </div>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500">
            Kelola data profil pemilik kendaraan, riwayat servis berulang, dan
            terbitkan SPK baru untuk pelanggan lama.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <Link
            href="/admin/registrasi-lama"
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={16} />
            SPK Pelanggan Lama
          </Link>

          <div className="flex flex-wrap gap-2">
            <span className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600">
              <ShieldCheck size={13} className="text-blue-600" />
              Database Neon: Terhubung
            </span>

            <button
              type="button"
              onClick={loadPelanggan}
              className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <CheckCircle2 size={13} className="text-emerald-600" />
              Segarkan Data
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KartuStatistik
          judul="Total Pelanggan Terdaftar"
          nilai={String(uniqueCustomerCount)}
          keterangan={`${rows.length} baris kendaraan terdaftar`}
          icon={Users}
          warna="bg-blue-50 text-blue-600"
        />

        <KartuStatistik
          judul="Unit Sedang Servis Aktif"
          nilai={String(
            rows.filter((r) => !r.status.toLowerCase().includes("selesai")).length
          )}
          keterangan="Terhubung pelacakan SPK"
          icon={CarFront}
          warna="bg-indigo-50 text-indigo-600"
        />

        <KartuStatistik
          judul="Repeat Order / Loyalitas"
          nilai={repeatCustomerCount.pct}
          keterangan={`${repeatCustomerCount.repeat} pelanggan servis > 1 kali`}
          icon={Award}
          warna="bg-amber-50 text-amber-600"
        />

        <KartuStatistik
          judul="WhatsApp Gateway Aktif"
          nilai="100%"
          keterangan="Akses kontak langsung pemilik"
          icon={MessageCircle}
          warna="bg-blue-50 text-blue-600"
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Direktori Pelanggan
              </h2>
              <p className="mt-1 text-[11px] text-slate-500">
                Kelola seluruh data pemilik kendaraan yang terdaftar.
              </p>
            </div>

            <div className="hidden items-center gap-1 text-[10px] text-slate-400 sm:flex">
              <Filter size={14} />
              Filter Data
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setHalaman(1);
                }}
                placeholder="Cari nama pemilik, no. WhatsApp, plat..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="relative">
              <select
                value={kategori}
                onChange={(e) => {
                  setKategori(e.target.value);
                  setHalaman(1);
                }}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs text-slate-600 outline-none focus:border-blue-500"
              >
                <option value="Semua">Kategori: Semua</option>
                <option value="Baru">Baru</option>
                <option value="Repeat Customer">Repeat Customer</option>
                <option value="VIP / Loyal">VIP / Loyal</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setHalaman(1);
                }}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs text-slate-600 outline-none focus:border-blue-500"
              >
                <option value="Semua">Status: Semua</option>
                <option value="Menunggu Pengerjaan">Menunggu Pengerjaan</option>
                <option value="Dalam Pengerjaan">Dalam Pengerjaan</option>
                <option value="Siap Diambil">Siap Diambil</option>
                <option value="Selesai">Selesai</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={urutkan}
                onChange={(e) => {
                  setUrutkan(e.target.value);
                  setHalaman(1);
                }}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs text-slate-600 outline-none focus:border-blue-500"
              >
                <option value="Terbaru">Urutkan: Terbaru</option>
                <option value="Transaksi Terbanyak">Transaksi Terbanyak</option>
                <option value="Biaya Tertinggi">Biaya Tertinggi</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <button
              type="button"
              onClick={exportCSV}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              <FileSpreadsheet size={15} className="text-emerald-600" />
              Ekspor CSV
            </button>
          </div>
        </div>

        <div className="hidden overflow-x-auto xl:block">
          <table className="w-full min-w-[1050px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <th className="px-4 py-4 font-bold">ID &amp; Aktivitas</th>
                <th className="px-4 py-4 font-bold">
                  Nama Pelanggan &amp; WhatsApp
                </th>
                <th className="px-4 py-4 font-bold">
                  Data Kendaraan Terdaftar
                </th>
                <th className="px-4 py-4 font-bold">Total Servis</th>
                <th className="px-4 py-4 font-bold">Total Biaya (LTV)</th>
                <th className="px-4 py-4 font-bold">Status Terakhir</th>
                <th className="px-4 py-4 text-center font-bold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    Memuat data pelanggan dari database...
                  </td>
                </tr>
              ) : (
                dataHalaman.map((item) => (
                  <tr
                    key={`${item.id}-${item.idKendaraan}`}
                    className="border-b border-slate-100 transition hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-4">
                      <p className="text-xs font-bold text-blue-600">
                        #{item.id.slice(0, 8)}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {item.tanggal}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                          {getInisial(item.nama) || "PL"}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">
                            {item.nama}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            {item.whatsapp}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-start gap-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-800 text-white">
                          <CarFront size={19} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">
                            {item.kendaraan}
                          </p>
                          <p className="mt-1 text-[10px] font-semibold text-slate-600">
                            {item.plat}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            Warna: {item.warna}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-xs font-bold text-slate-800">
                        {item.totalServis} Kali
                      </p>
                      <span
                        className={`mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold ${
                          item.kategori === "VIP / Loyal"
                            ? "bg-amber-50 text-amber-700"
                            : item.kategori === "Repeat Customer"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.kategori}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-xs font-bold text-slate-800">
                        {formatRupiah(item.totalBiaya)}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        LTV Akumulasi
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex max-w-[160px] rounded-md bg-blue-50 px-2 py-1.5 text-[10px] font-semibold leading-relaxed text-blue-700">
                        {item.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <Link
                          href={`/admin/registrasi-lama?plat=${encodeURIComponent(
                            item.plat
                          )}`}
                          className="flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-2 text-[10px] font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          <ClipboardList size={13} />
                          Buat SPK
                        </Link>

                        <button
                          type="button"
                          title="Chat WhatsApp"
                          onClick={() => bukaWhatsApp(item.whatsapp)}
                          className="rounded-md bg-blue-600 p-2 text-white transition hover:bg-blue-700 cursor-pointer"
                        >
                          <MessageCircle size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 p-4 xl:hidden">
          {dataHalaman.map((item) => (
            <div
              key={`${item.id}-${item.idKendaraan}-m`}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold text-blue-600">
                    #{item.id.slice(0, 8)}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {item.nama}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {item.whatsapp}
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-2 py-1 text-[9px] font-semibold text-blue-700">
                  {item.kategori}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                <CarFront size={24} className="text-slate-600" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {item.kendaraan}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {item.plat} · {item.warna}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-slate-400">Total Servis</p>
                  <p className="mt-1 text-xs font-bold text-slate-800">
                    {item.totalServis} Kali
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Total Biaya</p>
                  <p className="mt-1 text-xs font-bold text-slate-800">
                    {formatRupiah(item.totalBiaya)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <Link
                  href={`/admin/registrasi-lama?plat=${encodeURIComponent(
                    item.plat
                  )}`}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 py-2.5 text-xs font-semibold text-slate-700"
                >
                  <ClipboardList size={15} />
                  Buat SPK
                </Link>

                <button
                  type="button"
                  onClick={() => bukaWhatsApp(item.whatsapp)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <MessageCircle size={15} />
                  Chat WA
                </button>
              </div>
            </div>
          ))}
        </div>

        {!loading && daftarPelanggan.length === 0 && (
          <div className="py-12 text-center">
            <Users size={38} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">
              Pelanggan tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Coba ubah kata kunci atau filter pencarian.
            </p>
          </div>
        )}

        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <p className="text-[10px] text-slate-400">
            Menampilkan{" "}
            {daftarPelanggan.length === 0
              ? 0
              : (halaman - 1) * jumlahPerHalaman + 1}
            -{Math.min(halaman * jumlahPerHalaman, daftarPelanggan.length)} dari{" "}
            {daftarPelanggan.length} data pelanggan
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={halaman === 1}
              onClick={() => setHalaman((prev) => Math.max(1, prev - 1))}
              className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalHalaman }, (_, i) => i + 1).map(
              (nomor) => (
                <button
                  type="button"
                  key={nomor}
                  onClick={() => setHalaman(nomor)}
                  className={`h-8 min-w-8 rounded-md px-2 text-xs font-semibold cursor-pointer ${
                    halaman === nomor
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {nomor}
                </button>
              )
            )}

            <button
              type="button"
              disabled={halaman === totalHalaman}
              onClick={() =>
                setHalaman((prev) => Math.min(totalHalaman, prev + 1))
              }
              className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4">
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">
              Garansi Cat Oven 12 Bulan
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              Sertifikasi QC Standar Auto-D Wani Lari
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4">
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <Bell size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">
              Auto-Notification Trigger
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              Pesan WA terkirim otomatis pada tiap progres
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4">
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">
              Integrasi Klaim Asuransi
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              Bridging rekam foto SPK &amp; persetujuan
            </p>
          </div>
        </div>
      </section>

      <div className="pb-3 text-center text-[10px] text-slate-400">
        AUTO-D Track · Administrasi Bengkel
      </div>
    </div>
  );
}