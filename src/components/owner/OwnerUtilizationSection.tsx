'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Gauge,
  Flame,
  Clock,
  ShieldCheck,
  RefreshCw,
  FileDown,
  Activity,
  Thermometer,
  Zap,
  Timer,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import {
  formatRupiah,
  type KpiData,
  type RecentOrderRow,
  type StationPipelineItem,
  type UtilizationTelemetryData,
} from '../../types/owner';

interface OwnerUtilizationSectionProps {
  kpi: KpiData;
  stations: StationPipelineItem[];
  telemetry: UtilizationTelemetryData;
  recentOrders: RecentOrderRow[];
  dataSource: string;
  periode: string;
  onRefresh: () => void;
  refreshing: boolean;
}

export function OwnerUtilizationSection({
  kpi,
  stations,
  telemetry,
  recentOrders,
  dataSource,
  periode,
  onRefresh,
  refreshing,
}: OwnerUtilizationSectionProps) {
  const [stallFilter, setStallFilter] = useState<'SEMUA' | 'AKTIF' | 'STANDBY'>('SEMUA');

  const filteredStations = stations.filter((st) => {
    if (stallFilter === 'SEMUA') return true;
    if (stallFilter === 'AKTIF') return st.statusTipe === 'aktif';
    return st.statusTipe === 'standby';
  });

  const stallStandbyCount = Math.max(0, kpi.totalStall - kpi.stallAktif);

  return (
    <section className="space-y-6">
      {/* Header Halaman Utilisasi & Efisiensi */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <span className="text-blue-600 font-extrabold">OWNER PORTAL</span>
            <span>&gt;</span>
            <span>UTILISASI &amp; EFISIENSI BENGKEL</span>
            <span>•</span>
            <span>WARU, SIDOARJO</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Utilisasi &amp; Efisiensi Operasional Bengkel
          </h2>

          <p className="text-xs sm:text-sm text-slate-500">
            Lantai Kerja Waru, Sidoarjo • Monitoring efisiensi waktu siklus per stasiun (Cycle Time), beban antrean FIFO, dan produktivitas stall pengerjaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {dataSource === 'database' ? 'Sinkronisasi Database Aktif' : 'Mode Baseline Aktif'}
          </span>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Efisiensi Bengkel: {telemetry.efisiensiBengkelPersen}%
          </span>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Segarkan Data</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 rounded-lg transition cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Ekspor PDF</span>
          </button>
        </div>
      </div>

      {/* Filter Ringkas Stall / Periode */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-slate-200/80 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="font-semibold text-slate-800">Periode:</span>
          <span className="bg-slate-100 px-2.5 py-1 rounded-md font-semibold">{periode}</span>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg font-semibold">
          {(['SEMUA', 'AKTIF', 'STANDBY'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStallFilter(tab)}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                stallFilter === tab
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab === 'SEMUA' ? 'Semua Stasiun' : tab === 'AKTIF' ? 'Stasiun Aktif' : 'Standby'}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Kartu Metrik Operasional Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Tingkat Utilisasi Stall
            </span>
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Gauge className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">{kpi.utilisasiStall}%</p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              OPTIMAL
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {kpi.stallAktif} dari {kpi.totalStall} Stall Terpakai • Target 80%
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
            <span>Bay Aktif: <strong>{kpi.stallAktif}</strong></span>
            <span>Bay Standby: <strong>{stallStandbyCount}</strong></span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Efisiensi Bilik Oven
            </span>
            <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">
              {telemetry.efisiensiOvenPersen}%
            </p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
              UTILITAS TINGGI
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Cycle Time rata-rata: {telemetry.ovenCycleMenit} Menit / Unit
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
            <span>Siklus curing selesai</span>
            <strong className="text-slate-900">{telemetry.ovenSiklusSelesai} Siklus</strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Rata-Rata Waktu Tunggu (Idle)
            </span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">
              {telemetry.rataWaktuTungguMenit} Menit
            </p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              TERKONTROL
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Alur antrean FIFO terstruktur antar stasiun kerja
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
            <span>Toleransi antrean</span>
            <strong className="text-slate-900">&lt; 30 Menit</strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Rasio Lolos QC (FPY)
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">
              {telemetry.rasioLolosQcPersen}%
            </p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              GRADE A+
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Rework poles: {telemetry.reworkUnitCount} unit • {kpi.totalUnit} Unit terdata
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
            <span>Lead time rata-rata</span>
            <strong className="text-slate-900">{kpi.leadTimeHari} Hari</strong>
          </div>
        </div>
      </div>

      {/* Grid Utama: 5 Stasiun FIFO + Panel Telemetri Bilik Oven 01 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Analisis Beban Kerja &amp; Waktu Siklus 5 Stasiun FIFO</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Throughput lini produksi kontinu dari pembongkaran awal hingga penyerahan pelanggan
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
              MODE: {dataSource === 'database' ? 'DB SYNC' : 'BASELINE'}
            </span>
          </div>

          <div className="space-y-3">
            {filteredStations.map((st) => (
              <div
                key={st.kode}
                className={`rounded-xl border p-3.5 space-y-2 transition ${
                  st.highlight
                    ? 'border-blue-400 bg-blue-50/40'
                    : 'border-slate-200/80 bg-slate-50/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                      {st.kode}
                    </span>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">{st.nama}</p>
                      <p className="text-[11px] text-slate-500">
                        Terisi: <strong>{st.jumlahUnit} Unit</strong> •{' '}
                        {st.avgCycleLabel || 'Siklus aktif'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md ${
                      st.statusTipe === 'aktif'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {st.flowBadge || (st.statusTipe === 'aktif' ? 'NORMAL FLOW' : 'STANDBY')}
                  </span>
                </div>

                <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      st.highlight ? 'bg-blue-600' : 'bg-blue-500/80'
                    }`}
                    style={{ width: `${st.progressPct ?? 50}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {st.unitList.map((u) => (
                    <span
                      key={u}
                      className="text-[10px] font-mono bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded-md"
                    >
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3.5 text-xs text-emerald-950 space-y-1">
            <p className="font-bold">
              Efisiensi Throughput Keseluruhan: {kpi.leadTimeHari} Hari Lead Time Rata-Rata
            </p>
            <p className="text-[11px] text-emerald-900/80 leading-relaxed">
              Alur hand-off antar stasiun terpantau melalui pembaruan tahapan servis pada bengkel Waru, Sidoarjo.
            </p>
          </div>
        </div>

        {/* Panel Bilik Oven 01 & Kepatuhan Lead Time */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Bilik Oven Pengecatan (Bilik 01)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Status ruang pemanasan &amp; efektivitas waktu curing
                </p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            </div>

            <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-xl p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                  STATUS BILIK
                </p>
                <p className="text-sm font-extrabold mt-0.5">{telemetry.statusOvenLabel}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  SUHU KERJA
                </p>
                <p className="text-xl font-extrabold text-white">{telemetry.suhuOvenCelsius}</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-slate-600">
                  <Thermometer className="w-3.5 h-3.5 text-blue-600" />
                  <span>Suhu Kerja Stabil Presisi</span>
                </span>
                <strong className="text-slate-900">{telemetry.suhuOvenCelsius} (±0.5°C)</strong>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-slate-600">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Konsumsi Material &amp; Sirkulasi</span>
                </span>
                <strong className="text-slate-900">Terkontrol Optimal</strong>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-slate-600">
                  <Timer className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Turnaround Time Masuk/Keluar</span>
                </span>
                <strong className="text-slate-900">{telemetry.ovenCycleMenit} Mnt</strong>
              </div>
            </div>

            <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3.5 space-y-1">
              <p className="text-xs font-bold text-slate-900">Prediksi Antrean Oven</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {telemetry.prediksiAntreanOven}
              </p>
            </div>
          </div>

          {/* Matriks Kepatuhan Target Lead Time */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>Matriks Kepatuhan Target Lead Time</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tingkat ketepatan estimasi (SLA) pengerjaan SPK
                </p>
              </div>
              <span className="text-lg font-extrabold text-slate-900">
                {telemetry.slaCompliancePersen}%
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${Math.min(100, telemetry.slaCompliancePersen)}%` }}
              />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-700">• Selesai Lebih Cepat</span>
                <strong className="text-slate-900">{telemetry.selesaiLebihCepatCount} Unit</strong>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-700">• Selesai Sesuai Jadwal Tepat</span>
                <strong className="text-slate-900">{telemetry.selesaiSesuaiJadwalCount} Unit</strong>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-700">• Melewati SLA / Pending Part</span>
                <strong className="text-slate-900">{telemetry.melewatiSlaCount} Unit</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Beban Okupansi per Jam + Tabel Unit Aktif Database */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Grafik Beban Okupansi per Jam</h3>
              <p className="text-[11px] text-slate-500">
                Distribusi beban kerja jam operasional bengkel
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-md bg-slate-100 text-slate-600">
              SHIFT 1
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 items-end h-36 pt-4">
            {telemetry.hourlyOccupancy.map((pt) => (
              <div key={pt.jam} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-bold text-slate-700">{pt.persen}%</span>
                <div className="w-full h-24 bg-slate-100 rounded-lg p-1 flex items-end justify-center">
                  <div
                    className={`w-full rounded-t-md ${
                      pt.isPeak ? 'bg-blue-600' : 'bg-blue-400/90'
                    }`}
                    style={{ height: `${pt.persen}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono text-slate-500 text-center leading-tight">
                  {pt.jam.replace(' WIB', '')}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[10px]">
            {telemetry.hourlyOccupancy.slice(0, 3).map((pt) => (
              <div key={pt.jam} className="bg-slate-50 rounded-lg p-2 border border-slate-200/60">
                <p className="font-bold text-slate-800">{pt.jam}</p>
                <p className="text-slate-500 truncate">{pt.labelTahap}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Antrean Unit &amp; Tahap Servis Terkini ({recentOrders.length})
            </h3>
            <Link
              href="/lacak"
              className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Pelacakan Publik</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-500 py-6">
              Belum ada data order servis tercatat di database. Metrik di atas menampilkan acuan baseline operasional bengkel.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                    <th className="py-2 pr-3">No. SPK</th>
                    <th className="py-2 px-3">Unit &amp; Pelat</th>
                    <th className="py-2 px-3">Tahap Terkini</th>
                    <th className="py-2 pl-3 text-right">Estimasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.slice(0, 5).map((ord) => (
                    <tr key={ord.idOrder} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                        {ord.noSPK}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-slate-900">{ord.merk}</span>{' '}
                        <span className="font-mono text-slate-500">({ord.noPolisi})</span>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          {ord.tahapTerkini}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-right font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(ord.totalEstimasi)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}