'use client';

import React, { useState } from 'react';
import {
  Users,
  Clock,
  Award,
  AlertTriangle,
  RefreshCw,
  FileDown,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  formatRupiah,
  type ForemanEvalItem,
  type TeamPerformanceData,
} from '../../types/owner';

interface OwnerForemanSectionProps {
  foremen: ForemanEvalItem[];
  teamPerformance: TeamPerformanceData;
  dataSource: string;
  periode: string;
  onRefresh: () => void;
  refreshing: boolean;
}

export function OwnerForemanSection({
  foremen,
  teamPerformance,
  dataSource,
  periode,
  onRefresh,
  refreshing,
}: OwnerForemanSectionProps) {
  const [stationFilter, setStationFilter] = useState<
    'ALL' | 'KETOK' | 'DEMPUL' | 'OVEN' | 'POLES'
  >('ALL');

  const filteredTechs = teamPerformance.technicians.filter((tech) => {
    if (stationFilter === 'ALL') return true;
    return tech.stationGroup === stationFilter;
  });

  const filterTabs: { id: 'ALL' | 'KETOK' | 'DEMPUL' | 'OVEN' | 'POLES'; label: string }[] = [
    { id: 'ALL', label: `Semua Stasiun (${teamPerformance.technicians.length})` },
    { id: 'KETOK', label: 'Ketok' },
    { id: 'DEMPUL', label: 'Dempul' },
    { id: 'OVEN', label: 'Cat Oven' },
    { id: 'POLES', label: 'Poles' },
  ];

  return (
    <section className="space-y-6">
      {/* Header Evaluasi Tim & Foreman */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <span className="text-blue-600 font-extrabold">OWNER PORTAL</span>
            <span>&gt;</span>
            <span>PERFORMA TIM &amp; FOREMAN</span>
            <span>•</span>
            <span>WARU, SIDOARJO</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Evaluasi Kinerja Tim Lapangan &amp; Kepala Regu (Foreman)
          </h2>

          <p className="text-xs sm:text-sm text-slate-500">
            {teamPerformance.kehadiranLabel} • Pemantauan produktivitas teknisi per stasiun kerja, skor audit kualitas (QC), dan ketepatan jadwal pengerjaan ({periode}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {dataSource === 'database' ? 'Sinkronisasi Database Aktif' : 'Mode Baseline Aktif'}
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

      {/* 4 Kartu Metrik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Total Teknisi &amp; Foreman
            </span>
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">
              {teamPerformance.totalPersonel} Personel
            </p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
              LENGKAP
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Shift 1: {teamPerformance.shiftComparison.shift1Personel} Org • Shift 2:{' '}
            {teamPerformance.shiftComparison.shift2Personel} Org
          </p>
          <p className="text-[11px] font-semibold text-emerald-700 pt-1 border-t border-slate-100">
            100% Hadir di Bengkel Waru
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Kepatuhan SLA Pengerjaan
            </span>
            <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">
              {teamPerformance.kepatuhanSlaPersen}%
            </p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              SANGAT BAIK
            </span>
          </div>
          <p className="text-xs text-slate-500">
            +3.8% peningkatan efisiensi waktu kerja
          </p>
          <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-100">
            Alur FIFO antar stasiun terpantau rapi
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Rata-Rata Skor Kualitas QC
            </span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">
              {teamPerformance.rataSkorQc}
              <span className="text-xs font-semibold text-slate-400"> / 5.0</span>
            </p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
              PREMIUM
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Berdasarkan inspeksi akhir unit bengkel
          </p>
          <p className="text-[11px] font-semibold text-emerald-700 pt-1 border-t border-slate-100">
            First Pass Yield Terjaga
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Tingkat Rework (Cacat Cat)
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-extrabold text-slate-900">
              {teamPerformance.tingkatReworkPersen}%
            </p>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              ON TARGET
            </span>
          </div>
          <p className="text-xs text-slate-500">{teamPerformance.reworkCatatan}</p>
          <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-100">
            Koreksi minor terkendali di stasiun poles
          </p>
        </div>
      </div>

      {/* Grid Utama: Peringkat Teknisi + Evaluasi Kepala Regu (Foreman) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Papan Peringkat Produktivitas Teknisi */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="space-y-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Papan Peringkat Produktivitas Teknisi
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Metrik panel terselesaikan, persentase SLA, serta skor kontrol mutu per stasiun
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {filterTabs.map((tab) => {
                const active = stationFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStationFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white font-bold shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                  <th className="py-2.5 pr-3">Nama Teknisi</th>
                  <th className="py-2.5 px-3">Stasiun / Spesialisasi</th>
                  <th className="py-2.5 px-3 text-center">Panel</th>
                  <th className="py-2.5 px-3 text-center">SLA</th>
                  <th className="py-2.5 px-3 text-center">Skor QC</th>
                  <th className="py-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTechs.map((tech) => (
                  <tr key={tech.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                          {tech.inisial}
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">{tech.nama}</p>
                          <p className="text-[10px] text-slate-400">
                            {tech.shiftLabel} • {tech.nikLabel}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-800">{tech.stationLabel}</p>
                      <p className="text-[11px] text-slate-500">{tech.spesialisasi}</p>
                    </td>
                    <td className="py-3 px-3 text-center font-extrabold text-slate-900 whitespace-nowrap">
                      {tech.panelSelesai}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-blue-700 whitespace-nowrap">
                      {tech.slaPersen}%
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800 whitespace-nowrap">
                      {tech.skorQc}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-md ${
                          tech.tone === 'emerald'
                            ? 'bg-emerald-100 text-emerald-800'
                            : tech.tone === 'blue'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {tech.statusBadge}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3 text-[11px] text-blue-950 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Skema insentif performa panel selesai terhubung dengan perhitungan komisi teknisi. Rata-rata komisi berjalan:{' '}
              <strong>{formatRupiah(teamPerformance.rataKomisiPerTeknisi)} / teknisi</strong>.
            </span>
          </div>
        </div>

        {/* Evaluasi Kepala Regu (Foreman) */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Evaluasi Kepala Regu (Foreman)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Supervisi alur kerja FIFO, pengecekan teknis, dan pergantian shift
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">
              HEAD-TO-HEAD
            </span>
          </div>

          <div className="space-y-4">
            {foremen.map((fm) => (
              <div
                key={fm.nama}
                className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-slate-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      {fm.inisial}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{fm.nama}</p>
                      <p className="text-[11px] text-slate-500">
                        {fm.roleTitle || 'Foreman Lapangan'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md ${
                      fm.badgeTone === 'blue'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {fm.badge}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-white rounded-xl p-2.5 border border-slate-200/70">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400">Unit Ditangani</p>
                    <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                      {fm.unitSelesai}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400">Kepatuhan SLA</p>
                    <p className="text-xs font-extrabold text-blue-700 mt-0.5">
                      {fm.slaTepatWaktu}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400">Rating Mutu</p>
                    <p className="text-xs font-extrabold text-amber-600 mt-0.5">
                      {fm.ratingQc}
                    </p>
                  </div>
                </div>

                {fm.catatanSupervisi && (
                  <div className="text-[11px] text-slate-600 leading-relaxed bg-white/80 rounded-lg p-2.5 border border-slate-200/50">
                    <span className="font-bold text-slate-800">Catatan Supervisi: </span>
                    &ldquo;{fm.catatanSupervisi}&rdquo;
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="text-slate-500">
                    Jam Kerja: <strong className="text-slate-800">{fm.shift}</strong>
                  </span>
                  <span className="font-bold text-emerald-700">
                    • {fm.statusAktif || 'Aktif Bertugas'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Baris Bawah: Komparasi Shift 1 vs Shift 2 + Kepatuhan K3 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Komparasi Output Produktivitas Shift 1 vs Shift 2
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Distribusi kontribusi unit selesai antar jam operasional kerja
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
              TOTAL: {teamPerformance.shiftComparison.totalUnit} UNIT
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
              <span>
                Shift 1 ({teamPerformance.shiftComparison.shift1Persen}%) •{' '}
                {teamPerformance.shiftComparison.shift1Unit} Unit
              </span>
              <span>
                Shift 2 ({teamPerformance.shiftComparison.shift2Persen}%) •{' '}
                {teamPerformance.shiftComparison.shift2Unit} Unit
              </span>
            </div>
            <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100">
              <div
                className="bg-blue-600 h-full"
                style={{ width: `${teamPerformance.shiftComparison.shift1Persen}%` }}
              />
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${teamPerformance.shiftComparison.shift2Persen}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 space-y-1">
              <p className="text-xs font-extrabold text-slate-900">
                Shift 1 (Pagi: 08:00 - 16:30 WIB)
              </p>
              <p className="text-lg font-extrabold text-blue-700">
                {teamPerformance.shiftComparison.shift1Unit} Unit{' '}
                <span className="text-xs font-semibold text-slate-500">
                  ({teamPerformance.shiftComparison.shift1Persen}% Kontribusi)
                </span>
              </p>
              <p className="text-[11px] text-slate-500">
                {teamPerformance.shiftComparison.shift1Personel} Personel • Lead:{' '}
                {teamPerformance.shiftComparison.shift1Lead}
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 space-y-1">
              <p className="text-xs font-extrabold text-slate-900">
                Shift 2 (Siang: 13:00 - 21:30 WIB)
              </p>
              <p className="text-lg font-extrabold text-emerald-700">
                {teamPerformance.shiftComparison.shift2Unit} Unit{' '}
                <span className="text-xs font-semibold text-slate-500">
                  ({teamPerformance.shiftComparison.shift2Persen}% Kontribusi)
                </span>
              </p>
              <p className="text-[11px] text-slate-500">
                {teamPerformance.shiftComparison.shift2Personel} Personel • Lead:{' '}
                {teamPerformance.shiftComparison.shift2Lead}
              </p>
            </div>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3.5 text-xs text-blue-950 leading-relaxed">
            <strong className="font-bold">Insight Supervisi: </strong>
            {teamPerformance.shiftComparison.insightText}
          </div>
        </div>

        {/* Kepatuhan K3 Terverifikasi */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="bg-blue-600 text-white rounded-xl p-4 space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-100 shrink-0" />
              <h3 className="text-sm font-extrabold">100% Kepatuhan K3 Terverifikasi</h3>
            </div>
            <p className="text-[11px] text-blue-100 font-semibold">
              {teamPerformance.k3ZeroIncidentDays} HARI TANPA KECELAKAAN KERJA (ZERO INCIDENT)
            </p>
          </div>

          <div className="space-y-3">
            {teamPerformance.k3Items.map((item) => (
              <div
                key={item.judul}
                className="flex items-start gap-2.5 border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-900">{item.judul}</p>
                  <p className="text-[11px] text-slate-500">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">{teamPerformance.k3LastAuditNote}</span>
            <span className="font-extrabold text-blue-700 uppercase">STANDAR BENGKEL</span>
          </div>
        </div>
      </div>
    </section>
  );
}