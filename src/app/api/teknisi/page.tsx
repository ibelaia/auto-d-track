"use client";

import React, { useEffect, useState } from "react";
import {
  getNextStage,
  getStageInfo,
  ServiceQueueItem,
  StageKey,
  WORKSHOP_STAGES,
} from "@/lib/workshop-stages";

export default function TeknisiPage() {
  const [queue, setQueue] = useState<ServiceQueueItem[]>([]);
  const [filterStage, setFilterStage] = useState<string>("ALL");
  const [loading, setLoading] = useState<boolean>(true);
  const [message, setMessage] = useState<string>("");

  // State form laporan kerusakan tambahan
  const [selectedId, setSelectedId] = useState<string>("SRV-001");
  const [component, setComponent] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [extraCost, setExtraCost] = useState<string>("0");
  const [photoName, setPhotoName] = useState<string>("");

  async function loadQueue(stageFilter = filterStage) {
    setLoading(true);
    try {
      const url =
        stageFilter && stageFilter !== "ALL"
          ? `/api/teknisi/antrean?stage=${encodeURIComponent(stageFilter)}`
          : "/api/teknisi/antrean";
      const res = await fetch(url, { cache: "no-store" });
      const json = await res.json();
      if (json.ok) {
        setQueue(json.data);
        if (json.data.length > 0 && !json.data.some((i: ServiceQueueItem) => i.id === selectedId)) {
          setSelectedId(json.data[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQueue(filterStage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStage]);

  async function handleNextStage(item: ServiceQueueItem) {
    const next = getNextStage(item.stage);
    if (!next) return;

    setMessage("");
    const res = await fetch("/api/teknisi/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, nextStage: next }),
    });
    const json = await res.json();
    if (json.ok) {
      setMessage(`Unit ${item.plateNumber} pindah ke tahap: ${getStageInfo(next).label}`);
      await loadQueue();
    } else {
      setMessage(`Gagal update: ${json.error}`);
    }
  }

  async function handleSubmitDamage(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const res = await fetch("/api/teknisi/kerusakan-tambahan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selectedId,
        component,
        description,
        extraCost: Number(extraCost),
        photoName: photoName || undefined,
      }),
    });
    const json = await res.json();
    if (json.ok) {
      setMessage(`Laporan kerusakan tambahan tersimpan untuk unit ${json.data.plateNumber}.`);
      setComponent("");
      setDescription("");
      setExtraCost("0");
      setPhotoName("");
      await loadQueue();
    } else {
      setMessage(`Gagal kirim laporan: ${json.error}`);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold">Dashboard Teknisi Lapangan</h1>
            <p className="text-sm text-slate-400">
              Antrean FIFO, update tahapan kerja, dan laporan kerusakan tambahan
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="stageFilter" className="text-sm text-slate-300">
              Filter Tahap:
            </label>
            <select
              id="stageFilter"
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-sm"
            >
              <option value="ALL">Semua Tahap</option>
              {WORKSHOP_STAGES.map((st) => (
                <option key={st.key} value={st.key}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {message && (
          <div className="bg-slate-900 border border-sky-500/50 text-sky-200 px-4 py-3 rounded text-sm">
            {message}
          </div>
        )}

        {/* Daftar Antrean FIFO */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Antrean Aktif (Urutan Masuk / FIFO)</h2>

          {loading ? (
            <p className="text-sm text-slate-400">Memuat antrean...</p>
          ) : queue.length === 0 ? (
            <p className="text-sm text-slate-400">Tidak ada unit pada tahap ini.</p>
          ) : (
            <div className="grid gap-3">
              {queue.map((item, index) => {
                const stageInfo = getStageInfo(item.stage);
                const nextStageKey = getNextStage(item.stage);
                return (
                  <div
                    key={item.id}
                    className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded text-amber-300">
                          #{index + 1} FIFO
                        </span>
                        <span className="font-bold text-base">{item.plateNumber}</span>
                        <span className="text-sm text-slate-400">
                          — {item.vehicleModel} ({item.customerName})
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">Keluhan: {item.complaint}</p>
                      <p className="text-xs text-emerald-400">
                        Tahap saat ini: <strong>{stageInfo.label}</strong> ({stageInfo.station})
                      </p>
                      {item.damageReports.length > 0 && (
                        <div className="pt-1 text-xs text-amber-200 space-y-0.5">
                          {item.damageReports.map((dmg) => (
                            <div key={dmg.id}>
                              Temuan: <strong>{dmg.component}</strong> — {dmg.description} (+Rp{" "}
                              {dmg.extraCost.toLocaleString("id-ID")})
                              {dmg.photoName ? ` [Foto: ${dmg.photoName}]` : ""}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      {nextStageKey ? (
                        <button
                          type="button"
                          onClick={() => handleNextStage(item)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 rounded cursor-pointer"
                        >
                          Lanjut ke: {getStageInfo(nextStageKey as StageKey).label}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded">
                          Sudah Selesai
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Form Lapor Kerusakan Tambahan */}
        <section className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
          <h2 className="text-lg font-semibold">Lapor Temuan Kerusakan Tambahan</h2>
          <form onSubmit={handleSubmitDamage} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Pilih Unit</label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
              >
                {queue.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.plateNumber} — {item.vehicleModel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Komponen Bermasalah</label>
              <input
                type="text"
                placeholder="Contoh: Shockbreaker depan kiri"
                value={component}
                onChange={(e) => setComponent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Kronologi / Catatan</label>
              <textarea
                rows={2}
                placeholder="Jelaskan kondisi temuan di lapangan..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Estimasi Biaya Tambahan (Rp)</label>
              <input
                type="number"
                min={0}
                value={extraCost}
                onChange={(e) => setExtraCost(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Foto Bukti (Opsional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? "")}
                className="w-full text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-slate-800 file:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium px-5 py-2 rounded cursor-pointer"
              >
                Kirim Laporan Kerusakan
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}