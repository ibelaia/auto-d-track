
"use client";

import { useMemo, useState } from "react";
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
  Eye,
  ChevronLeft,
  ChevronRight,
  Bell,
  Plus,
  CalendarDays,
  CheckCircle2,
  Download,
  Filter,
} from "lucide-react";

type Pelanggan = {
  id: string;
  nama: string;
  inisial: string;
  whatsapp: string;
  tanggal: string;
  kendaraan: string;
  plat: string;
  warna: string;
  tahun: string;
  totalServis: number;
  totalBiaya: number;
  status: string;
  kategori: string;
};

const dataPelanggan: Pelanggan[] = [
  {
    id: "CUST-089",
    nama: "Budi Hartono",
    inisial: "BH",
    whatsapp: "0812-3456-7890",
    tanggal: "12 Mei 2026",
    kendaraan: "Toyota Avanza Veloz",
    plat: "W 1234 AB",
    warna: "Hitam Metalik",
    tahun: "2021",
    totalServis: 2,
    totalBiaya: 2950000,
    status: "Status 03 - Bilik Oven",
    kategori: "Repeat Customer",
  },
  {
    id: "CUST-082",
    nama: "Ricky Pratama",
    inisial: "RP",
    whatsapp: "0813-8899-1234",
    tanggal: "18 Apr 2026",
    kendaraan: "Mitsubishi Xpander",
    plat: "N 4455 CD",
    warna: "Putih Mutiara",
    tahun: "2021",
    totalServis: 1,
    totalBiaya: 3450000,
    status: "Status 04 - Poles Body",
    kategori: "Baru",
  },
  {
    id: "CUST-875",
    nama: "Agus Triyono",
    inisial: "AT",
    whatsapp: "0856-7788-9900",
    tanggal: "05 Mar 2026",
    kendaraan: "Toyota Yaris",
    plat: "L 1022 CB",
    warna: "Merah Solid",
    tahun: "2020",
    totalServis: 3,
    totalBiaya: 5200000,
    status: "Status 02 - Dempul/Primer",
    kategori: "VIP / Loyal",
  },
  {
    id: "CUST-861",
    nama: "Bambang M.",
    inisial: "BM",
    whatsapp: "0821-4565-6677",
    tanggal: "10 Feb 2026",
    kendaraan: "Honda Brio RS",
    plat: "N 5566 AB",
    warna: "Modern Steel Blue",
    tahun: "2023",
    totalServis: 2,
    totalBiaya: 3650000,
    status: "Selesai Siap Ambil (QC Pass)",
    kategori: "Repeat Customer",
  },
  {
    id: "CUST-844",
    nama: "Hendra K.",
    inisial: "HK",
    whatsapp: "0877-1122-3344",
    tanggal: "15 Jan 2026",
    kendaraan: "Daihatsu Rocky",
    plat: "W 9081 BC",
    warna: "Merah Maroon",
    tahun: "2022",
    totalServis: 1,
    totalBiaya: 850000,
    status: "Status 01 - Intake Body",
    kategori: "Baru",
  },
  {
    id: "CUST-831",
    nama: "Andi Pratama",
    inisial: "AP",
    whatsapp: "0812-3333-4444",
    tanggal: "08 Jan 2026",
    kendaraan: "Toyota Avanza",
    plat: "L 2233 EF",
    warna: "Silver",
    tahun: "2020",
    totalServis: 4,
    totalBiaya: 6100000,
    status: "Selesai Siap Ambil (QC Pass)",
    kategori: "VIP / Loyal",
  },
  {
    id: "CUST-820",
    nama: "Dimas Saputra",
    inisial: "DS",
    whatsapp: "0812-5555-6666",
    tanggal: "20 Des 2025",
    kendaraan: "Honda HR-V",
    plat: "W 7788 GH",
    warna: "Abu-Abu",
    tahun: "2022",
    totalServis: 2,
    totalBiaya: 2800000,
    status: "Status 03 - Bilik Oven",
    kategori: "Repeat Customer",
  },
  {
    id: "CUST-815",
    nama: "Rizky Maulana",
    inisial: "RM",
    whatsapp: "0857-1111-2222",
    tanggal: "11 Des 2025",
    kendaraan: "Suzuki XL7",
    plat: "L 9988 JK",
    warna: "Putih",
    tahun: "2023",
    totalServis: 1,
    totalBiaya: 1250000,
    status: "Status 04 - Poles Body",
    kategori: "Baru",
  },
  {
    id: "CUST-804",
    nama: "Fajar Nugraha",
    inisial: "FN",
    whatsapp: "0819-2222-3333",
    tanggal: "02 Des 2025",
    kendaraan: "Toyota Rush",
    plat: "N 3322 KL",
    warna: "Hitam",
    tahun: "2021",
    totalServis: 3,
    totalBiaya: 4750000,
    status: "Selesai Siap Ambil (QC Pass)",
    kategori: "VIP / Loyal",
  },
  {
    id: "CUST-799",
    nama: "Doni Setiawan",
    inisial: "DS",
    whatsapp: "0822-3333-4444",
    tanggal: "25 Nov 2025",
    kendaraan: "Daihatsu Xenia",
    plat: "W 1122 MN",
    warna: "Silver Metalik",
    tahun: "2019",
    totalServis: 1,
    totalBiaya: 950000,
    status: "Status 01 - Intake Body",
    kategori: "Baru",
  },
];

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
  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [urutkan, setUrutkan] = useState("Terbaru");
  const [halaman, setHalaman] = useState(1);

  const jumlahPerHalaman = 5;

  const daftarPelanggan = useMemo(() => {
    let hasil = dataPelanggan.filter((item) => {
      const cari = keyword.toLowerCase();

      const cocokCari =
        item.id.toLowerCase().includes(cari) ||
        item.nama.toLowerCase().includes(cari) ||
        item.whatsapp.toLowerCase().includes(cari) ||
        item.kendaraan.toLowerCase().includes(cari) ||
        item.plat.toLowerCase().includes(cari);

      const cocokKategori =
        kategori === "Semua" || item.kategori === kategori;

      const cocokStatus =
        status === "Semua" || item.status === status;

      return cocokCari && cocokKategori && cocokStatus;
    });

    if (urutkan === "Transaksi Terbanyak") {
      hasil.sort((a, b) => b.totalServis - a.totalServis);
    } else if (urutkan === "Biaya Tertinggi") {
      hasil.sort((a, b) => b.totalBiaya - a.totalBiaya);
    }

    return hasil;
  }, [keyword, kategori, status, urutkan]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(daftarPelanggan.length / jumlahPerHalaman)
  );

  const dataHalaman = daftarPelanggan.slice(
    (halaman - 1) * jumlahPerHalaman,
    halaman * jumlahPerHalaman
  );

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

    const rows = daftarPelanggan.map((item) => [
      item.id,
      item.nama,
      item.whatsapp,
      item.kendaraan,
      item.plat,
      item.totalServis,
      item.totalBiaya,
      item.status,
    ]);

    const csv = [header, ...rows]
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
      ? "62" + nomorBersih.slice(1)
      : nomorBersih;

    window.open(
      `https://wa.me/${nomorInternasional}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
            <span>Front Office</span>
            <span>/</span>
            <span className="text-blue-600">
              Database Pelanggan & CRM
            </span>
          </div>

          <h1 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl">
            Direktori & Database Pelanggan Bengkel
          </h1>

          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-600">
            <MessageCircle size={13} />
            24/8 Kontak Terintegrasi WhatsApp
          </div>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500">
            Kelola data profil pemilik kendaraan, riwayat perbaikan berkala,
            tracking garansi cat aktif, dan pengiriman notifikasi broadcast servis.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <button
            onClick={() =>
              alert("Form tambah pelanggan akan dibuat pada tahap berikutnya.")
            }
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={16} />
            Tambah Pelanggan Baru
          </button>

          <div className="flex flex-wrap gap-2">
            <span className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600">
              <ShieldCheck size={13} className="text-blue-600" />
              Sinkronisasi Data Eksternal: Aktif
            </span>

            <span className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600">
              <CheckCircle2 size={13} className="text-emerald-600" />
              Segarkan Data
            </span>
          </div>
        </div>
      </section>

      {/* STATISTIK */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KartuStatistik
          judul="Total Pelanggan Terdaftar"
          nilai="248"
          keterangan="+18 pelanggan baru bulan ini"
          icon={Users}
          warna="bg-blue-50 text-blue-600"
        />

        <KartuStatistik
          judul="Unit Sedang Servis Aktif"
          nilai="14"
          keterangan="Terhubung tracking real-time"
          icon={CarFront}
          warna="bg-indigo-50 text-indigo-600"
        />

        <KartuStatistik
          judul="Repeat Order / Loyalitas"
          nilai="42,5%"
          keterangan="105 kembali servis lebih dari 1 kali"
          icon={Award}
          warna="bg-amber-50 text-amber-600"
        />

        <KartuStatistik
          judul="WhatsApp Gateway Aktif"
          nilai="100%"
          keterangan="Update progres otomatis terhubung"
          icon={MessageCircle}
          warna="bg-blue-50 text-blue-600"
        />
      </section>

      {/* DAFTAR PELANGGAN */}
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

          {/* SEARCH DAN FILTER */}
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
                placeholder="Cari nama pemilik, no. WhatsApp..."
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
                <option value="Baru">Pelanggan Baru</option>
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
                <option value="Status 01 - Intake Body">Intake Body</option>
                <option value="Status 02 - Dempul/Primer">Dempul/Primer</option>
                <option value="Status 03 - Bilik Oven">Bilik Oven</option>
                <option value="Status 04 - Poles Body">Poles Body</option>
                <option value="Selesai Siap Ambil (QC Pass)">Selesai</option>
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
              onClick={exportCSV}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <FileSpreadsheet size={15} className="text-emerald-600" />
              Ekspor CSV
            </button>
          </div>
        </div>

        {/* TABEL DESKTOP */}
        <div className="hidden overflow-x-auto xl:block">
          <table className="w-full min-w-[1050px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <th className="px-4 py-4 font-bold">ID & Tanggal Daftar</th>
                <th className="px-4 py-4 font-bold">Nama Pelanggan & WhatsApp</th>
                <th className="px-4 py-4 font-bold">Data Kendaraan Terdaftar</th>
                <th className="px-4 py-4 font-bold">Total Servis</th>
                <th className="px-4 py-4 font-bold">Total Biaya (LTV)</th>
                <th className="px-4 py-4 font-bold">Status Terakhir</th>
                <th className="px-4 py-4 text-center font-bold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {dataHalaman.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-100 transition hover:bg-slate-50/70"
                >
                  <td className="px-4 py-4">
                    <p className="text-xs font-bold text-blue-600">
                      #{item.id}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {item.tanggal}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                        {item.inisial}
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
                          Warna: {item.warna} ({item.tahun})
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
                    <span className="inline-flex max-w-[145px] rounded-md bg-blue-50 px-2 py-1.5 text-[10px] font-semibold leading-relaxed text-blue-700">
                      {item.status}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        title="Riwayat SPK"
                        onClick={() =>
                          alert(
                            `Riwayat SPK ${item.nama}\nTotal servis: ${item.totalServis} kali`
                          )
                        }
                        className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-2 text-[10px] font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <ClipboardList size={13} />
                        Riwayat SPK
                      </button>

                      <button
                        title="Chat WhatsApp"
                        onClick={() => bukaWhatsApp(item.whatsapp)}
                        className="rounded-md bg-blue-600 p-2 text-white transition hover:bg-blue-700"
                      >
                        <MessageCircle size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* KARTU MOBILE */}
        <div className="space-y-3 p-4 xl:hidden">
          {dataHalaman.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold text-blue-600">
                    #{item.id}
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

              <div className="mt-3">
                <p className="text-[10px] text-slate-400">Status Terakhir</p>
                <p className="mt-1 inline-flex rounded-md bg-blue-50 px-2 py-1.5 text-[10px] font-semibold text-blue-700">
                  {item.status}
                </p>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() =>
                    alert(
                      `Riwayat SPK ${item.nama}\nTotal servis: ${item.totalServis} kali`
                    )
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 py-2.5 text-xs font-semibold text-slate-700"
                >
                  <ClipboardList size={15} />
                  Riwayat SPK
                </button>

                <button
                  onClick={() => bukaWhatsApp(item.whatsapp)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white"
                >
                  <MessageCircle size={15} />
                  Chat WA
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* DATA KOSONG */}
        {daftarPelanggan.length === 0 && (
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

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <p className="text-[10px] text-slate-400">
            Menampilkan{" "}
            {daftarPelanggan.length === 0
              ? 0
              : (halaman - 1) * jumlahPerHalaman + 1}
            -
            {Math.min(
              halaman * jumlahPerHalaman,
              daftarPelanggan.length
            )}{" "}
            dari {daftarPelanggan.length} data pelanggan (dummy)
          </p>

          <div className="flex items-center gap-1">
            <button
              disabled={halaman === 1}
              onClick={() => setHalaman((prev) => Math.max(1, prev - 1))}
              className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalHalaman }, (_, i) => i + 1).map(
              (nomor) => (
                <button
                  key={nomor}
                  onClick={() => setHalaman(nomor)}
                  className={`h-8 min-w-8 rounded-md px-2 text-xs font-semibold ${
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
              disabled={halaman === totalHalaman}
              onClick={() =>
                setHalaman((prev) => Math.min(totalHalaman, prev + 1))
              }
              className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* INFORMASI TAMBAHAN */}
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
              Bridging rekam foto SPK & persetujuan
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
