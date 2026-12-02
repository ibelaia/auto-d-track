"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ClipboardList,
  CarFront,
  Eye,
  MessageCircle,
  Clock3,
  CheckCircle2,
  Wrench,
  Filter,
  Plus,
  X,
} from "lucide-react";

interface SpkDigitalItem {
  idOrder: string;
  id: string;
  tanggalTerbit: string;
  serviceAdvisor: string;
  plat: string;
  pelanggan: string;
  whatsapp: string;
  kendaraan: string;
  warna: string;
  tanggal: string;
  target: string;
  panel: number;
  biaya: number;
  status: string;
  tahapTerkini: string;
  progres: number;
}

const filters = [
  "Semua",
  "Menunggu Pengerjaan",
  "Dalam Pengerjaan",
  "Siap Diambil",
  "Selesai",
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
    Selesai: "bg-slate-900 text-white border-slate-900",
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

export default function DaftarSPKDigitalPage() {
  const [items, setItems] = useState<SpkDigitalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [selectedSpk, setSelectedSpk] = useState<SpkDigitalItem | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadSpkDigital = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/spk", { cache: "no-store" });
      const payload = await res.json();
      if (res.ok && Array.isArray(payload.data)) {
        setItems(payload.data);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSpkDigital();
  }, [loadSpkDigital]);

  async function handleUpdateStatus(idOrder: string, nextStatus: string) {
    setUpdatingId(idOrder);
    try {
      const res = await fetch("/api/admin/spk/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idOrder,
          statusOrder: nextStatus,
          tahap: nextStatus,
          persetujuan: nextStatus === "Menunggu Pengerjaan" ? 10 : 100,
        }),
      });
      if (res.ok) {
        await loadSpkDigital();
        if (selectedSpk?.idOrder === idOrder) {
          setSelectedSpk((prev) =>
            prev ? { ...prev, status: nextStatus } : null
          );
        }
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const daftar = useMemo(() => {
    const cari = keyword.trim().toLowerCase();
    return items.filter((item) => {
      const cocokFilter = filter === "Semua" || item.status === filter;
      const cocokCari =
        !cari ||
        item.id.toLowerCase().includes(cari) ||
        item.plat.toLowerCase().includes(cari) ||
        item.pelanggan.toLowerCase().includes(cari) ||
        item.kendaraan.toLowerCase().includes(cari);

      return cocokFilter && cocokCari;
    });
  }, [items, filter, keyword]);

  const jumlahMenunggu = items.filter(
    (item) => item.status === "Menunggu Pengerjaan"
  ).length;

  const jumlahProses = items.filter(
    (item) => item.status === "Dalam Pengerjaan"
  ).length;

  const jumlahSiap = items.filter(
    (item) => item.status === "Siap Diambil" || item.status === "Selesai"
  ).length;

  function bukaWhatsApp(nomor: string, spk: SpkDigitalItem) {
    const bersih = nomor.replace(/\D/g, "");
    const intl = bersih.startsWith("0") ? `62${bersih.slice(1)}` : bersih;
    const pesan = encodeURIComponent(
      `Halo ${spk.pelanggan}, SPK Digital ${spk.id} untuk kendaraan ${spk.kendaraan} (${spk.plat}) saat ini berstatus: ${spk.status}.`
    );
    window.open(`https://wa.me/${intl}?text=${pesan}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            FRONT OFFICE / OPERASIONAL BENGKEL
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Daftar SPK Digital Berjalan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            SPK digital terbit otomatis dari sistem bengkel saat registrasi
            diterbitkan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/registrasi"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={16} /> Terbitkan SPK Baru
          </Link>
          <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            <ClipboardList size={19} />
            {items.length} Total SPK Digital
          </div>
        </div>
      </section>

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
            <p className="text-sm text-slate-500">Siap Diambil / Selesai</p>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <CheckCircle2 size={21} />
            </div>
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {jumlahSiap}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Unit tuntas &amp; siap diserahkan
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Data SPK Digital Unit</h2>
            <p className="mt-1 text-xs text-slate-500">
              Seluruh SPK digital yang dihasilkan otomatis oleh sistem bengkel.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Filter size={16} />
            Filter dan pencarian SPK Digital
          </div>
        </div>

        <div className="mt-5">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nomor SPK digital, plat polisi, pelanggan, atau kendaraan..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                filter === item
                  ? "bg-blue-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item}
              {item === "Semua" && ` (${items.length})`}
            </button>
          ))}
        </div>

        <div className="mt-5 hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[920px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="px-4 py-4 font-bold">Nomor SPK Digital</th>
                <th className="px-4 py-4 font-bold">Pelanggan &amp; Kendaraan</th>
                <th className="px-4 py-4 font-bold">Tanggal Masuk</th>
                <th className="px-4 py-4 font-bold">Target Selesai</th>
                <th className="px-4 py-4 font-bold">Estimasi Biaya</th>
                <th className="px-4 py-4 font-bold">Status</th>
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
                    Memuat daftar SPK digital dari database...
                  </td>
                </tr>
              ) : (
                daftar.map((item) => (
                  <tr
                    key={item.idOrder}
                    className="border-b border-slate-100 transition hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-5">
                      <p className="text-xs font-bold text-blue-600">
                        {item.id}
                      </p>
                      <p className="mt-1 text-xs font-bold text-slate-800">
                        {item.plat}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        SA: {item.serviceAdvisor}
                      </p>
                    </td>

                    <td className="px-4 py-5">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.pelanggan}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.kendaraan} · {item.warna}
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
                        <select
                          aria-label={`Ubah status ${item.id}`}
                          disabled={updatingId === item.idOrder}
                          value={item.status}
                          onChange={(e) =>
                            handleUpdateStatus(item.idOrder, e.target.value)
                          }
                          className="block rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                        >
                          <option value="Menunggu Pengerjaan">
                            Menunggu Pengerjaan
                          </option>
                          <option value="Dalam Pengerjaan">
                            Dalam Pengerjaan
                          </option>
                          <option value="Siap Diambil">Siap Diambil</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </div>
                    </td>

                    <td className="px-4 py-5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          title="Lihat SPK Digital"
                          onClick={() => setSelectedSpk(item)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          title="WhatsApp"
                          onClick={() => bukaWhatsApp(item.whatsapp, item)}
                          className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                        >
                          <MessageCircle size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 space-y-3 lg:hidden">
          {daftar.map((item) => (
            <div
              key={item.idOrder}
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
                  <p className="mt-1 font-semibold text-slate-700">
                    {item.tanggal}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Target Selesai</p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {item.target}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Jumlah Panel</p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {item.panel} Panel
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Estimasi Biaya</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {formatRupiah(item.biaya)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedSpk(item)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 py-2.5 text-xs font-semibold text-blue-700 cursor-pointer"
                >
                  <Eye size={15} /> SPK Digital
                </button>
                <button
                  type="button"
                  onClick={() => bukaWhatsApp(item.whatsapp, item)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-700 cursor-pointer"
                >
                  <MessageCircle size={15} /> WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>

        {!loading && daftar.length === 0 && (
          <div className="py-12 text-center">
            <ClipboardList className="mx-auto text-slate-300" size={38} />
            <p className="mt-3 text-sm font-semibold text-slate-600">
              Data SPK digital tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Coba ubah kata kunci atau filter pencarian.
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-400">
            Menampilkan {daftar.length} dari {items.length} data SPK digital
          </p>
          <p className="text-xs text-slate-400">
            AUTO-D Track · Administrasi Bengkel
          </p>
        </div>
      </section>

      {/* MODAL DOKUMEN SPK DIGITAL OTOMATIS */}
      {selectedSpk && (
        <div
          onClick={() => setSelectedSpk(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  SURAT PERINTAH KERJA DIGITAL · AUTO-D TRACK
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {selectedSpk.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSpk(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
              <div>
                <p className="text-slate-400">Pelanggan</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {selectedSpk.pelanggan}
                </p>
              </div>
              <div>
                <p className="text-slate-400">No. WhatsApp</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {selectedSpk.whatsapp}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Kendaraan &amp; Plat</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {selectedSpk.kendaraan} ({selectedSpk.plat})
                </p>
              </div>
              <div>
                <p className="text-slate-400">Service Advisor</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {selectedSpk.serviceAdvisor}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Tanggal Masuk</p>
                <p className="mt-0.5 font-semibold text-slate-700">
                  {selectedSpk.tanggal}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Target Selesai</p>
                <p className="mt-0.5 font-semibold text-slate-700">
                  {selectedSpk.target}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-950 p-4 text-white">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">
                  Estimasi Biaya ({selectedSpk.panel} Panel)
                </p>
                <p className="mt-1 text-xl font-extrabold">
                  {formatRupiah(selectedSpk.biaya)}
                </p>
              </div>
              <StatusBadge status={selectedSpk.status} />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Link
                href={`/lacak?plat=${encodeURIComponent(selectedSpk.plat)}`}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Buka Halaman Lacak
              </Link>
              <button
                type="button"
                onClick={() => setSelectedSpk(null)}
                className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}