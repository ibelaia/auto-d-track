"use client";

import React, { useMemo, useState } from "react";
import { Settings, Plus, Search, Trash2, Check } from "lucide-react";

interface TarifPanelItem {
  id: string;
  namaPanel: string;
  material: string;
  jenisTindakan: string;
  estimasiHari: number;
  tarifDasar: number;
}

const INITIAL_TARIF: TarifPanelItem[] = [
  {
    id: "TRF-01",
    namaPanel: "Bumper Depan",
    material: "Plastik ABS",
    jenisTindakan: "Ketok Ringan + Cat Oven",
    estimasiHari: 1.5,
    tarifDasar: 350000,
  },
  {
    id: "TRF-02",
    namaPanel: "Pintu Depan Kiri",
    material: "Plat Baja",
    jenisTindakan: "Dempul + Epoxy + Cat Oven",
    estimasiHari: 2,
    tarifDasar: 450000,
  },
  {
    id: "TRF-03",
    namaPanel: "Fender Kanan Depan",
    material: "Plat Baja",
    jenisTindakan: "Poles + Touch-up",
    estimasiHari: 0.5,
    tarifDasar: 150000,
  },
  {
    id: "TRF-04",
    namaPanel: "Kap Mesin",
    material: "Plat Baja",
    jenisTindakan: "Perataan + Cat Oven",
    estimasiHari: 2.5,
    tarifDasar: 650000,
  },
  {
    id: "TRF-05",
    namaPanel: "Atap Kendaraan",
    material: "Plat Baja",
    jenisTindakan: "Pengecatan Ulang Oven",
    estimasiHari: 3,
    tarifDasar: 850000,
  },
];

function formatRupiah(val: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

export default function MasterTarifPanelPage() {
  const [items, setItems] = useState<TarifPanelItem[]>(INITIAL_TARIF);
  const [keyword, setKeyword] = useState("");
  const [namaPanel, setNamaPanel] = useState("");
  const [material, setMaterial] = useState("Plat Baja");
  const [jenisTindakan, setJenisTindakan] = useState("Ketok + Cat Oven");
  const [estimasiHari, setEstimasiHari] = useState("1");
  const [tarifDasar, setTarifDasar] = useState("350000");

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.namaPanel.toLowerCase().includes(q) ||
        i.material.toLowerCase().includes(q) ||
        i.jenisTindakan.toLowerCase().includes(q)
    );
  }, [items, keyword]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const cleanNama = namaPanel.trim();
    const cleanTarif = Number(tarifDasar.replace(/\D/g, ""));
    const cleanHari = Number(estimasiHari);

    if (!cleanNama || !cleanTarif || cleanTarif <= 0) return;

    const nextItem: TarifPanelItem = {
      id: `TRF-${String(items.length + 1).padStart(2, "0")}`,
      namaPanel: cleanNama,
      material: material.trim() || "Plat Baja",
      jenisTindakan: jenisTindakan.trim() || "Perbaikan & Cat Oven",
      estimasiHari: Number.isNaN(cleanHari) || cleanHari <= 0 ? 1 : cleanHari,
      tarifDasar: cleanTarif,
    };

    setItems((prev) => [nextItem, ...prev]);
    setNamaPanel("");
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            FRONT OFFICE / MASTER DATA BENGKEL
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Master Tarif Panel
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola acuan tarif dan estimasi pengerjaan per panel body repair &amp;
            cat oven.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          <Settings size={18} />
          {items.length} Panel Terdaftar
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-bold text-slate-900">
          Tambah Tarif Panel Baru
        </h2>
        <form
          onSubmit={handleAdd}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"
        >
          <input
            value={namaPanel}
            onChange={(e) => setNamaPanel(e.target.value)}
            placeholder="Nama panel (mis. Pintu Belakang)"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500 lg:col-span-2"
          />
          <input
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            placeholder="Material"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
          />
          <input
            value={jenisTindakan}
            onChange={(e) => setJenisTindakan(e.target.value)}
            placeholder="Jenis tindakan"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
          />
          <input
            type="text"
            inputMode="numeric"
            value={
              tarifDasar
                ? Number(tarifDasar.replace(/\D/g, "")).toLocaleString("id-ID")
                : ""
            }
            onChange={(e) => setTarifDasar(e.target.value.replace(/\D/g, ""))}
            placeholder="Tarif (Rp)"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
          >
            <Plus size={15} /> Simpan Tarif
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-4">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari nama panel, material, atau tindakan..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-blue-500"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-bold">Kode</th>
                <th className="px-4 py-3 font-bold">Nama Panel</th>
                <th className="px-4 py-3 font-bold">Material</th>
                <th className="px-4 py-3 font-bold">Jenis Tindakan</th>
                <th className="px-4 py-3 font-bold">Estimasi</th>
                <th className="px-4 py-3 font-bold">Tarif Dasar</th>
                <th className="px-4 py-3 text-center font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 text-xs">
                  <td className="px-4 py-3.5 font-bold text-blue-600">
                    {item.id}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">
                    {item.namaPanel}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{item.material}</td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {item.jenisTindakan}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <Check size={12} /> {item.estimasiHari} Hari
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">
                    {formatRupiah(item.tarifDasar)}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((r) => r.id !== item.id))
                      }
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}