
"use client";

import { useMemo, useState } from "react";
import type { ElementType } from "react";
import {
  Search,
  Settings2,
  FlaskConical,
  Calculator,
  ShieldCheck,
  RefreshCw,
  Printer,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CarFront,
  Paintbrush,
  ClipboardCheck,
  ArrowUpRight,
  BadgeCheck,
  Layers3,
} from "lucide-react";

type TarifPanel = {
  kode: string;
  nama: string;
  kategori: string;
  material: string;
  tindakan: string;
  durasi: number;
  tarif: number;
};

const dataTarif: TarifPanel[] = [
  {
    kode: "PNL-BD-01",
    nama: "Bumper Depan",
    kategori: "Eksterior",
    material: "Plastik ABS / PP Depan",
    tindakan: "Ketok / Rekondisi",
    durasi: 1.5,
    tarif: 350000,
  },
  {
    kode: "PNL-BD-02",
    nama: "Pintu Depan (Kiri / Kanan)",
    kategori: "Eksterior",
    material: "Plat Baja Galvanis",
    tindakan: "Dempul Elastis",
    durasi: 2,
    tarif: 450000,
  },
  {
    kode: "PNL-FN-03",
    nama: "Fender Depan (Kiri / Kanan)",
    kategori: "Eksterior",
    material: "Plat Baja Standar",
    tindakan: "Perataan Lekuk",
    durasi: 1.5,
    tarif: 150000,
  },
  {
    kode: "PNL-EN-04",
    nama: "Kap Mesin (Engine Hood)",
    kategori: "Eksterior",
    material: "Plat Baja Lapis",
    tindakan: "Ketok Spot Repair",
    durasi: 2.5,
    tarif: 650000,
  },
  {
    kode: "PNL-RF-05",
    nama: "Atap Kendaraan (Roof Panel)",
    kategori: "Eksterior",
    material: "Plat Baja Atas",
    tindakan: "Pengecatan Ulang",
    durasi: 5,
    tarif: 850000,
  },
  {
    kode: "PNL-RR-06",
    nama: "Bumper Belakang",
    kategori: "Eksterior",
    material: "Plastik ABS / PP",
    tindakan: "Perbaikan Retak",
    durasi: 2,
    tarif: 400000,
  },
  {
    kode: "PNL-DR-07",
    nama: "Pintu Belakang",
    kategori: "Eksterior",
    material: "Plat Baja Galvanis",
    tindakan: "Perataan dan Cat",
    durasi: 3,
    tarif: 550000,
  },
  {
    kode: "PNL-SD-08",
    nama: "Side Skirt",
    kategori: "Eksterior",
    material: "Plastik PP",
    tindakan: "Perbaikan Lecet",
    durasi: 1,
    tarif: 250000,
  },
  {
    kode: "PNL-IN-09",
    nama: "Dashboard Interior",
    kategori: "Interior",
    material: "Plastik ABS",
    tindakan: "Perbaikan Permukaan",
    durasi: 2,
    tarif: 300000,
  },
  {
    kode: "PNL-RR-10",
    nama: "Quarter Panel",
    kategori: "Eksterior",
    material: "Plat Baja",
    tindakan: "Ketok dan Pengecatan",
    durasi: 3.5,
    tarif: 700000,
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
  icon: ElementType;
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

export default function MasterTarifPage() {
  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [tindakan, setTindakan] = useState("Semua");
  const [ukuran, setUkuran] = useState("Semua");
  const [halaman, setHalaman] = useState(1);

  const jumlahPerHalaman = 5;

  const daftarTarif = useMemo(() => {
    return dataTarif.filter((item) => {
      const cari = keyword.toLowerCase();

      const cocokCari =
        item.kode.toLowerCase().includes(cari) ||
        item.nama.toLowerCase().includes(cari) ||
        item.material.toLowerCase().includes(cari);

      const cocokKategori =
        kategori === "Semua" || item.kategori === kategori;

      const cocokTindakan =
        tindakan === "Semua" || item.tindakan === tindakan;

      return cocokCari && cocokKategori && cocokTindakan;
    });
  }, [keyword, kategori, tindakan]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(daftarTarif.length / jumlahPerHalaman)
  );

  const dataHalaman = daftarTarif.slice(
    (halaman - 1) * jumlahPerHalaman,
    halaman * jumlahPerHalaman
  );

  const rataRata =
    dataTarif.reduce((total, item) => total + item.tarif, 0) /
    dataTarif.length;

  function cetakTarif() {
    window.print();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-500">
            <span>Front Office</span>
            <span>/</span>
            <span>Administrasi Operasional</span>
          </div>

          <h1 className="mt-3 text-xl font-bold leading-tight text-slate-900 sm:text-2xl">
            Katalog Master Tarif Panel &amp;
            <br className="hidden sm:block" /> Standar Perbaikan
          </h1>

          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[9px] font-bold text-blue-600">
            <BadgeCheck size={13} />
            STANDAR BIAYA 2026 · SOP BENGKEL
          </div>

          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-slate-500">
            Katalog tarif resmi jasa ketok, body repair, pengecatan bilik oven,
            serta pemolesan berbasis material Spies Hecker Jerman.
          </p>
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-[10px] font-semibold text-blue-700">
              <RefreshCw size={13} />
              Sinkronisasi Katalog: Real-Time Aktif
            </span>

            <button
              onClick={() =>
                alert("Data katalog berhasil diperbarui (simulasi).")
              }
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={13} />
              Segarkan Data
            </button>
          </div>

          <button
            onClick={cetakTarif}
            className="hidden rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 lg:hidden"
          >
            <Printer size={15} />
            Cetak Daftar Tarif
          </button>
        </div>
      </section>

      {/* STATISTIK */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KartuStatistik
          judul="Total Panel Terdaftar"
          nilai="32 Kategori"
          keterangan="Mencakup bodi kendaraan"
          icon={Layers3}
          warna="bg-blue-50 text-blue-600"
        />

        <KartuStatistik
          judul="Standar Bahan Baku"
          nilai="Spies Hecker"
          keterangan="Polyurethane High Performance"
          icon={FlaskConical}
          warna="bg-indigo-50 text-indigo-600"
        />

        <KartuStatistik
          judul="Rata-Rata Biaya Per Panel"
          nilai={formatRupiah(rataRata)}
          keterangan="Penghitungan tarif contoh"
          icon={Calculator}
          warna="bg-blue-50 text-blue-600"
        />

        <KartuStatistik
          judul="Status Garansi Hasil Cat"
          nilai="6 BULAN"
          keterangan="Anti retak, kusam, dan mengelupas"
          icon={ShieldCheck}
          warna="bg-blue-50 text-blue-600"
        />
      </section>

      {/* FILTER DAN TABEL */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Daftar Master Tarif Panel
              </h2>
              <p className="mt-1 text-[11px] text-slate-500">
                Standar harga jasa perbaikan setiap bagian kendaraan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                <Settings2 size={14} />
                Filter Katalog
              </span>

              <button
                onClick={cetakTarif}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Printer size={14} />
                Cetak Daftar Tarif Resmi
              </button>
            </div>
          </div>

          {/* FILTER */}
          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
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
                placeholder="Cari kode panel atau nama bagian..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                <option value="Semua">Kategori: Semua Bagian Bodi</option>
                <option value="Eksterior">Eksterior</option>
                <option value="Interior">Interior</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={tindakan}
                onChange={(e) => {
                  setTindakan(e.target.value);
                  setHalaman(1);
                }}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs text-slate-600 outline-none focus:border-blue-500"
              >
                <option value="Semua">Tindakan: Semua</option>
                <option value="Ketok / Rekondisi">Ketok / Rekondisi</option>
                <option value="Dempul Elastis">Dempul Elastis</option>
                <option value="Perataan Lekuk">Perataan Lekuk</option>
                <option value="Ketok Spot Repair">Ketok Spot Repair</option>
                <option value="Pengecatan Ulang">Pengecatan Ulang</option>
                <option value="Perbaikan Retak">Perbaikan Retak</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={ukuran}
                onChange={(e) => setUkuran(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs text-slate-600 outline-none focus:border-blue-500"
              >
                <option value="Semua">Ukuran Kendaraan: Semua (S/M/L)</option>
                <option value="S">Small (S)</option>
                <option value="M">Medium (M)</option>
                <option value="L">Large (L)</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* TABEL DESKTOP */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <th className="px-4 py-4 font-bold">Kode Panel</th>
                <th className="px-4 py-4 font-bold">Nama Panel Bodi</th>
                <th className="px-4 py-4 font-bold">Material & Posisi</th>
                <th className="px-4 py-4 font-bold">Ruang Lingkup Pekerjaan</th>
                <th className="px-4 py-4 font-bold">Estimasi Durasi</th>
                <th className="px-4 py-4 font-bold">Tarif Standar Resmi</th>
              </tr>
            </thead>

            <tbody>
              {dataHalaman.map((item) => (
                <tr
                  key={item.kode}
                  className="border-b border-slate-100 transition hover:bg-slate-50/70"
                >
                  <td className="px-4 py-5">
                    <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600">
                      {item.kode}
                    </span>
                  </td>

                  <td className="px-4 py-5">
                    <p className="max-w-[150px] text-xs font-bold leading-relaxed text-slate-800">
                      {item.nama}
                    </p>
                    <p className="mt-1 text-[9px] text-slate-400">
                      {item.kategori}
                    </p>
                  </td>

                  <td className="px-4 py-5">
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-600">
                      {item.material}
                    </span>
                  </td>

                  <td className="px-4 py-5">
                    <p className="max-w-[140px] text-xs text-slate-600">
                      {item.tindakan}
                    </p>
                  </td>

                  <td className="px-4 py-5">
                    <div className="flex items-center gap-1.5 whitespace-nowrap text-[10px] text-slate-600">
                      <Clock3 size={13} className="text-blue-500" />
                      {item.durasi} Hari Kerja
                    </div>
                  </td>

                  <td className="px-4 py-5">
                    <p className="whitespace-nowrap text-xs font-bold text-slate-800">
                      {formatRupiah(item.tarif)}
                    </p>
                    <span className="mt-1 inline-flex rounded bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-600">
                      RESMI
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* KARTU MOBILE */}
        <div className="space-y-3 p-4 lg:hidden">
          {dataHalaman.map((item) => (
            <div
              key={item.kode}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600">
                  {item.kode}
                </span>

                <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] text-slate-600">
                  {item.kategori}
                </span>
              </div>

              <h3 className="mt-3 text-sm font-bold text-slate-900">
                {item.nama}
              </h3>

              <div className="mt-3 space-y-2 text-xs">
                <p className="text-slate-500">
                  Material:{" "}
                  <span className="font-semibold text-slate-700">
                    {item.material}
                  </span>
                </p>

                <p className="text-slate-500">
                  Tindakan:{" "}
                  <span className="font-semibold text-slate-700">
                    {item.tindakan}
                  </span>
                </p>

                <p className="text-slate-500">
                  Durasi:{" "}
                  <span className="font-semibold text-slate-700">
                    {item.durasi} Hari Kerja
                  </span>
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[10px] text-slate-400">
                  Tarif Standar Resmi
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {formatRupiah(item.tarif)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* DATA KOSONG */}
        {daftarTarif.length === 0 && (
          <div className="py-12 text-center">
            <Search size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">
              Tarif panel tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Coba ubah kata kunci atau filter pencarian.
            </p>
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:flex-row sm:items-center">
          <p className="text-[10px] text-slate-400">
            Menampilkan{" "}
            {daftarTarif.length === 0
              ? 0
              : (halaman - 1) * jumlahPerHalaman + 1}
            -
            {Math.min(
              halaman * jumlahPerHalaman,
              daftarTarif.length
            )}{" "}
            dari {daftarTarif.length} data tarif (dummy)
          </p>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setHalaman((prev) => Math.max(1, prev - 1))}
              disabled={halaman === 1}
              className="rounded-md border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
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
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {nomor}
                </button>
              )
            )}

            <button
              onClick={() =>
                setHalaman((prev) => Math.min(totalHalaman, prev + 1))
              }
              disabled={halaman === totalHalaman}
              className="rounded-md border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* INFORMASI TAMBAHAN */}
      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-900">
                Garansi Cat 6 Bulan Tanpa Syarat Rumit
              </h3>
              <p className="mt-1 text-[10px] text-slate-500">
                Jaminan kualitas cat mengelupas, kusam, atau belang dengan
                inspeksi cepat.
              </p>
            </div>
          </div>

          <button
            onClick={() => alert("Informasi kebijakan garansi (simulasi).")}
            className="mt-4 flex items-center gap-1 text-[10px] font-semibold text-blue-600"
          >
            Pelajari Kebijakan Garansi
            <ArrowUpRight size={12} />
          </button>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <FlaskConical size={20} />
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-900">
                Formulasi Akurat Spies Hecker Jerman
              </h3>
              <p className="mt-1 text-[10px] text-slate-500">
                Rasio pencampuran clearcoat dan hardener sesuai standar
                pengecatan digital.
              </p>
            </div>
          </div>

          <button
            onClick={() => alert("Informasi material OEM (simulasi).")}
            className="mt-4 flex items-center gap-1 text-[10px] font-semibold text-blue-600"
          >
            Sertifikasi Material OEM
            <ArrowUpRight size={12} />
          </button>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <Calculator size={20} />
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-900">
                Integrasi Kalkulasi SPK Instan
              </h3>
              <p className="mt-1 text-[10px] text-slate-500">
                Kode panel otomatis terhubung ke modul estimasi biaya
                registrasi unit.
              </p>
            </div>
          </div>

          <button
            onClick={() =>
              alert("Integrasi kalkulasi SPK belum tersedia.")
            }
            className="mt-4 flex items-center gap-1 text-[10px] font-semibold text-blue-600"
          >
            Lihat Alur Kerja SPK
            <ArrowUpRight size={12} />
          </button>
        </div>
      </section>

      <div className="pb-3 text-center text-[10px] text-slate-400">
        AUTO-D Track · Master Tarif Panel
      </div>
    </div>
  );
}
