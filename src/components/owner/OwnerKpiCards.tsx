'use client';

import React from 'react';
import { Car, Clock, Gauge, DollarSign, TrendingUp } from 'lucide-react';
import { formatRupiah, type KpiData } from '../../types/owner';

interface OwnerKpiCardsProps {
  kpi: KpiData;
  loading: boolean;
}

export function OwnerKpiCards({ kpi, loading }: OwnerKpiCardsProps) {
  const unitProgressPct = Math.min(
    100,
    Math.round((kpi.totalUnit / Math.max(1, kpi.targetUnit)) * 100)
  );
  const omzetProgressPct = Math.min(
    100,
    Math.round((kpi.omzetBerjalan / Math.max(1, kpi.targetOmzet)) * 100)
  );

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Total Unit Diproses</span>
          <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Car className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-2xl font-extrabold text-slate-900">
            {loading ? '—' : `${kpi.totalUnit} Unit`}
          </p>
          <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            Target {kpi.targetUnit}
          </span>
        </div>
        <div className="space-y-1">
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${unitProgressPct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">{unitProgressPct}% dari target bulanan</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Rata-rata Lead Time</span>
          <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-2xl font-extrabold text-slate-900">
            {loading ? '—' : `${kpi.leadTimeHari} Hari`}
          </p>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Target ≤ {kpi.targetLeadTimeHari}h
          </span>
        </div>
        <p className="text-[11px] text-slate-400 pt-1">
          Diukur dari unit masuk SPK hingga QC selesai.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Utilisasi Stall</span>
          <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Gauge className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-2xl font-extrabold text-slate-900">
            {loading ? '—' : `${kpi.utilisasiStall}%`}
          </p>
          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
            {kpi.stallAktif}/{kpi.totalStall} Stall Aktif
          </span>
        </div>
        <div className="space-y-1">
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, kpi.utilisasiStall)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">Kapasitas bay bodi, dempul, oven &amp; poles</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Omzet Berjalan</span>
          <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-4 h-4" />
          </span>
        </div>
        <div className="space-y-1">
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {loading ? '—' : formatRupiah(kpi.omzetBerjalan)}
          </p>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${omzetProgressPct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            {omzetProgressPct}% dari target {formatRupiah(kpi.targetOmzet)}
          </p>
        </div>
      </div>
    </section>
  );
}