
"use client";

import { useState } from "react";
import {
  Camera,
  CarFront,
  ClipboardList,
  Plus,
  Trash2,
  ShieldCheck,
  Wallet,
  Upload,
} from "lucide-react";

const panelOptions = [
  { nama: "Bumper Depan", material: "Plastik ABS", tindakan: "Ketok Ringan + Cat Oven", biaya: 350000, durasi: 1.5 },
  { nama: "Pintu Depan Kiri", material: "Plat Baja", tindakan: "Dempul + Epoxy + Cat Oven", biaya: 450000, durasi: 2 },
  { nama: "Fender Kanan Depan", material: "Plat Baja", tindakan: "Poles + Touch-up", biaya: 150000, durasi: 0.5 },
  { nama: "Kap Mesin", material: "Plat Baja", tindakan: "Perataan + Cat", biaya: 650000, durasi: 2.5 },
  { nama: "Atap Kendaraan", material: "Plat Baja", tindakan: "Pengecatan Ulang", biaya: 850000, durasi: 3 },
];

type Panel = (typeof panelOptions)[number];

export default function RegistrasiPage() {
  const [nama, setNama] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [plat, setPlat] = useState("");
  const [kendaraan, setKendaraan] = useState("");
  const [warna, setWarna] = useState("");
  const [pembayaran, setPembayaran] = useState("Umum / Mandiri");
  const [catatan, setCatatan] = useState("");
  const [panelTerpilih, setPanelTerpilih] = useState<Panel[]>([]);
  const [foto, setFoto] = useState<File | null>(null);

  const total = panelTerpilih.reduce((sum, panel) => sum + panel.biaya, 0);
  const durasi = panelTerpilih.reduce((sum, panel) => sum + panel.durasi, 0);

  const tambahPanel = (namaPanel: string) => {
    const panel = panelOptions.find((item) => item.nama === namaPanel);
    if (!panel) return;

    if (panelTerpilih.some((item) => item.nama === namaPanel)) return;

    setPanelTerpilih((prev) => [...prev, panel]);
  };

  const hapusPanel = (namaPanel: string) => {
    setPanelTerpilih((prev) => prev.filter((item) => item.nama !== namaPanel));
  };

  const formatRupiah = (angka: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(angka);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert("Tampilan formulir berhasil diuji. Data belum disimpan ke database.");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-blue-600">
          FRONT OFFICE / REGISTRASI UNIT BARU
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Registrasi Unit Baru
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Input identitas pelanggan dan penerbitan SPK digital.
            </p>
          </div>
          <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
            STATUS: DRAFT KOSONG
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">

            {/* IDENTITAS PELANGGAN */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <CarFront size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      1. Identitas Pemilik & Kendaraan
                    </h2>
                    <p className="text-xs text-slate-500">
                      Data pelanggan dan identitas kendaraan
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">
                  LANGKAH 1/2
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Nama Lengkap Pemilik *
                  </label>
                  <input
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Masukkan nama lengkap pelanggan"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Nomor WhatsApp *
                  </label>
                  <input
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Contoh: 08123456789"
                    type="tel"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-2 text-[11px] text-blue-600">
                    <ShieldCheck className="mr-1 inline" size={13} />
                    Notifikasi live tracking otomatis ke pemilik
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Nomor Plat Polisi *
                  </label>
                  <input
                    required
                    value={plat}
                    onChange={(e) => setPlat(e.target.value.toUpperCase())}
                    placeholder="Contoh: W 1234 AB"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold uppercase outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Merek & Tipe Kendaraan *
                  </label>
                  <input
                    required
                    value={kendaraan}
                    onChange={(e) => setKendaraan(e.target.value)}
                    placeholder="Contoh: Toyota Avanza Veloz"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Warna & Kode Cat Pabrikan
                  </label>
                  <input
                    value={warna}
                    onChange={(e) => setWarna(e.target.value)}
                    placeholder="Contoh: Hitam Metalik (209)"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Jalur Penjaminan & Pembayaran
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["Umum / Mandiri", "Klaim Asuransi"].map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPembayaran(item)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                          pembayaran === item
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-500"
                        }`}
                      >
                        {pembayaran === item ? "●" : "○"} {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* FOTO */}
              <div className="mt-6">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Dokumentasi Visual Kondisi Masuk
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/70 px-4 py-8 text-center transition hover:bg-blue-50">
                  <div className="rounded-xl bg-white p-3 text-blue-600 shadow-sm">
                    <Camera size={25} />
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-800">
                    {foto ? foto.name : "Ambil / Unggah Foto Kendaraan"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Foto sudut depan, samping, dan area kerusakan
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white">
                    <Upload size={15} /> Buka Kamera / Pilih File
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => setFoto(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </section>

            {/* CHECKLIST PANEL */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <ClipboardList size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      2. Checklist Panel Kerusakan
                    </h2>
                    <p className="text-xs text-slate-500">
                      Pilih panel dan jenis pekerjaan perbaikan
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-700">
                  {panelTerpilih.length} PANEL TERPILIH
                </span>
              </div>

              {panelTerpilih.length === 0 ? (
                <div className="rounded-xl bg-blue-50 px-4 py-10 text-center">
                  <WrenchIcon />
                  <h3 className="mt-3 font-bold text-slate-700">
                    Belum Ada Panel yang Dipilih
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500">
                    Pilih panel bodi mobil yang memerlukan perbaikan untuk
                    menghitung estimasi biaya dan durasi kerja secara otomatis.
                  </p>
                  <button
                    type="button"
                    onClick={() => tambahPanel(panelOptions[0].nama)}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <Plus size={15} /> Pilih Panel Reparasi Pertama
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {panelTerpilih.map((panel, index) => (
                    <div
                      key={panel.nama}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {index + 1}. {panel.nama}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {panel.material} · {panel.tindakan}
                        </p>
                        <p className="mt-2 text-[11px] text-blue-600">
                          Estimasi {panel.durasi} Hari Kerja
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-bold text-slate-900">
                          {formatRupiah(panel.biaya)}
                        </p>
                        <button
                          type="button"
                          onClick={() => hapusPanel(panel.nama)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label="Hapus panel"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Tambah Panel Perbaikan Lainnya
                </label>
                <select
                  value=""
                  onChange={(e) => tambahPanel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Pilih panel kendaraan...</option>
                  {panelOptions
                    .filter(
                      (item) =>
                        !panelTerpilih.some((p) => p.nama === item.nama)
                    )
                    .map((item) => (
                      <option key={item.nama} value={item.nama}>
                        {item.nama} - {formatRupiah(item.biaya)}
                      </option>
                    ))}
                </select>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Catatan Khusus Pelanggan / Keluhan Teknisi
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  rows={3}
                  placeholder="Tuliskan keluhan atau permintaan khusus pemilik unit..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </section>
          </div>

          {/* RINGKASAN SPK */}
          <aside className="space-y-5 xl:sticky xl:top-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  3. Ringkasan Estimasi SPK
                </h2>
                <span className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                  {panelTerpilih.length ? "DRAFT" : "MENUNGGU DATA"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Total Panel</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {panelTerpilih.length} Panel
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Estimasi Durasi</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {durasi ? `${durasi} Hari` : "-"}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Target Selesai</span>
                  <span className="font-semibold text-slate-700">
                    {durasi ? `Estimasi ${durasi} Hari` : "Menunggu input panel"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal Pengecatan</span>
                  <span className="font-semibold">{formatRupiah(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Bahan Baku & Konsumsi</span>
                  <span className="font-semibold">Rp 0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Administrasi & E-Garansi</span>
                  <span className="font-semibold text-emerald-600">GRATIS</span>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-slate-950 p-5 text-white">
                <p className="text-[10px] font-bold tracking-wider text-slate-400">
                  TOTAL ESTIMASI SPK
                </p>
                <p className="mt-2 text-3xl font-extrabold">
                  {formatRupiah(total)}
                </p>
                <p className="mt-2 text-[10px] text-slate-400">
                  Estimasi biaya, belum termasuk biaya tambahan.
                </p>
              </div>

              <div className="mt-4 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">
                <ShieldCheck size={16} className="mb-1 inline" /> Link live
                tracking WhatsApp dibuat setelah SPK diterbitkan.
              </div>

              <button
                type="submit"
                disabled={
                  !nama.trim() ||
                  !whatsapp.trim() ||
                  !plat.trim() ||
                  !kendaraan.trim() ||
                  panelTerpilih.length === 0
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Wallet size={17} />
                Terbitkan SPK & Kirim Tracking
              </button>

              <p className="mt-3 text-center text-[10px] text-slate-400">
                Simpan sebagai draft atau lanjutkan penerbitan SPK
              </p>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}

function WrenchIcon() {
  return (
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
      <CarFront size={25} />
    </div>
  );
}
