'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  PaintBucket,
  Users,
  TrendingUp,
  BarChart3,
  PieChart,
  Receipt,
  MessageSquareCheck,
  RefreshCw,
  FileDown,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import {
  formatRupiah,
  formatShortJuta,
  type KpiData,
  type LaporanOperasionalRow,
  type MonetizationSummaryData,
  type RevenueBreakdownItem,
  type TopSpkTransactionItem,
  type WeeklyRevenueItem,
} from '../../types/owner';

interface OwnerFinancialSectionProps {
  kpi: KpiData;
  revenueBreakdown: RevenueBreakdownItem[];
  weeklyRevenue: WeeklyRevenueItem[];
  topSpkTransactions: TopSpkTransactionItem[];
  monetization: MonetizationSummaryData;
  laporanRows: LaporanOperasionalRow[];
  onRefresh: () => void;
  refreshing: boolean;
}

export function OwnerFinancialSection({
  kpi,
  revenueBreakdown,
  weeklyRevenue,
  topSpkTransactions,
  monetization,
  laporanRows,
  onRefresh,
  refreshing,
}: OwnerFinancialSectionProps) {
  const [jalurFilter, setJalurFilter] = useState<'SEMUA' | 'MANDIRI' | 'ASURANSI'>('SEMUA');

  const hppPersen =
    kpi.omzetBerjalan > 0 ? ((kpi.hppBahanBaku / kpi.omzetBerjalan) * 100).toFixed(1) : '16.4';
  const jasaPersen =
    kpi.omzetBerjalan > 0
      ? ((kpi.biayaJasaTeknisi / kpi.omzetBerjalan) * 100).toFixed(1)
      : '31.8';
  const overheadPersen =
    kpi.omzetBerjalan > 0
      ? ((kpi.overheadBengkel / kpi.omzetBerjalan) * 100).toFixed(1)
      : '8.5';
  const netMarginPersen =
    kpi.omzetBerjalan > 0
      ? ((kpi.labaBersihBerjalan / kpi.omzetBerjalan) * 100).toFixed(1)
      : '51.8';
  const targetPct = Math.min(
    100,
    Math.round((kpi.omzetBerjalan / Math.max(1, kpi.targetOmzet)) * 1000) / 10
  );

  const maxWeekly = Math.max(...weeklyRevenue.map((w) => w.nominal), 1);

  const filteredSpk = topSpkTransactions.filter((item) => {
    if (jalurFilter === 'SEMUA') return true;
    const jalur = item.jalurBayar.toLowerCase();
    if (jalurFilter === 'ASURANSI') return jalur.includes('asuransi');
    return !jalur.includes('asuransi');
  });

  const avgPerUnit = kpi.totalUnit > 0 ? Math.round(kpi.omzetBerjalan / kpi.totalUnit) : 1630000;

  return (
    <section className="space-y-6">
      {/* Header Laporan Finansial */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <span className="text-blue-600 font-extrabold">EXECUTIVE SUITE</span>
            <span>•</span>
            <span>WARU, SIDOARJO</span>
            <span>•</span>
            <span>PERIODE: NOVEMBER 2026</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Laporan Finansial &amp; Analisis Pendapatan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Ringkasan arus kas masuk, margin keuntungan kotor/bersih, dan efisiensi konsumsi material cat Spies Hecker Jerman.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Sinkronisasi Kasir &amp; SPK Aktif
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

      {/* 4 Kartu Finansial Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Pendapatan Kotor */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Total Pendapatan Kotor (Gross)
            </span>
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>

          <div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {formatRupiah(kpi.omzetBerjalan)}
            </p>
            <p className="text-[11px] font-semibold text-emerald-600 mt-0.5">
              {kpi.omzetTrendLabel}
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Target: {formatShortJuta(kpi.targetOmzet)}</span>
              <span className="font-bold text-blue-600">{targetPct}% Tercapai</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${targetPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* HPP Bahan Baku & Cat */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              HPP Bahan Baku &amp; Cat (COGS)
            </span>
            <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <PaintBucket className="w-4 h-4" />
            </span>
          </div>

          <div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {formatRupiah(kpi.hppBahanBaku)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              <strong className="text-slate-800">{hppPersen}%</strong> dari omzet (Target: &lt;18%)
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-2.5 text-[11px] space-y-1">
            <div className="flex items-center justify-between font-bold text-slate-800">
              <span>EFISIEN &amp; OPTIMAL</span>
              <span className="text-blue-600">Grade A</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Spies Hecker Jerman • Konsumsi clearcoat &amp; thinner terkontrol ketat di paint room.
            </p>
          </div>
        </div>

        {/* Biaya Jasa & Komisi Teknisi */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Biaya Jasa &amp; Komisi Teknisi
            </span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>

          <div>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {formatRupiah(kpi.biayaJasaTeknisi)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              <strong className="text-slate-800">{jasaPersen}%</strong> omzet • Alokasi panel tuntas
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-2.5 text-[11px] space-y-1">
            <div className="flex items-center justify-between font-bold text-slate-800">
              <span>TIM TEKNISI &amp; FOREMAN</span>
              <span className="text-emerald-600">SLA ON-TRACK</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Insentif ketok, pengecatan oven &amp; QC terdistribusi proporsional sesuai progres.
            </p>
          </div>
        </div>

        {/* Laba Bersih Berjalan */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Laba Bersih Berjalan (Net Profit)
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>

          <div>
            <p className="text-xl sm:text-2xl font-extrabold text-emerald-700">
              {formatRupiah(kpi.labaBersihBerjalan)}
            </p>
            <p className="text-[11px] font-semibold text-emerald-600 mt-0.5">
              Net Margin: {netMarginPersen}%
            </p>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-2.5 text-[11px] space-y-1">
            <p className="font-bold text-emerald-900 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Arus Kas Sehat</span>
            </p>
            <p className="text-[10px] text-emerald-800/85 leading-relaxed">
              Selisih pendapatan bersih setelah HPP material, jasa teknisi &amp; beban operasional.
            </p>
          </div>
        </div>
      </div>

      {/* Baris Analitik: Tren Mingguan + Struktur Margin & Alokasi Biaya */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Tren Pendapatan Mingguan & Jalur Bayar */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Tren Pendapatan Mingguan &amp; Komparasi Jalur Bayar</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Distribusi realisasi pendapatan mingguan berdasarkan metode pembayaran
              </p>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
                Pelanggan Mandiri (68%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-800" />
                Klaim Asuransi (32%)
              </span>
            </div>
          </div>

          {/* Grafik Batang Mingguan */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end pt-4 pb-2">
            {weeklyRevenue.map((week) => {
              const heightPct = Math.max(24, Math.round((week.nominal / maxWeekly) * 100));
              return (
                <div key={week.label} className="flex flex-col items-center gap-2">
                  <div className="text-center">
                    {week.isPeak && (
                      <span className="inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 mb-1">
                        PEAK WEEK
                      </span>
                    )}
                    <p className="text-xs font-extrabold text-slate-900">
                      {formatShortJuta(week.nominal)}
                    </p>
                  </div>

                  <div className="w-full h-36 bg-slate-50 rounded-xl border border-slate-200/70 p-2 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[54px] rounded-t-lg transition-all duration-300 flex flex-col justify-end overflow-hidden ${
                        week.isPeak ? 'bg-blue-600 shadow-sm shadow-blue-600/25' : 'bg-blue-500/85'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    >
                      <div
                        className="w-full bg-slate-900/25"
                        style={{ height: `${week.asuransiPersen}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs font-bold text-slate-700">{week.label}</p>
                </div>
              );
            })}
          </div>

          {/* 3 Metrik Bawah */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                Rata-rata Pendapatan / Mobil
              </p>
              <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                {formatRupiah(avgPerUnit)}
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                Rata-rata Nilai SPK / Panel
              </p>
              <p className="text-sm font-extrabold text-slate-900 mt-0.5">Rp 450.000</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60">
              <p className="text-[10px] font-bold uppercase text-slate-400">Unit Terdata</p>
              <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                {kpi.totalUnit} Unit SPK
              </p>
            </div>
          </div>
        </div>

        {/* Struktur Margin & Layanan + Alokasi Biaya */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-indigo-600" />
                <span>Struktur Margin &amp; Layanan</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Kontribusi omzet bengkel per unit spesialisasi kerja
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
              100% Omzet
            </span>
          </div>

          <div className="space-y-3.5">
            {revenueBreakdown.map((item) => (
              <div
                key={item.kategori}
                className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-3 space-y-1.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{item.kategori}</span>
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900 whitespace-nowrap">
                    {formatRupiah(item.nominal)}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.warnaBar} rounded-full`}
                    style={{ width: `${Math.min(100, item.persenKontribusi)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Volume: {item.keteranganCount}</span>
                  <span className="font-bold text-slate-700">{item.persenKontribusi}% Total</span>
                </div>
              </div>
            ))}
          </div>

          {/* Alokasi Biaya Operasional & Laba */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <span>Alokasi Biaya Operasional &amp; Laba</span>
              <span className="text-emerald-600">{netMarginPersen}% Net Margin</span>
            </div>

            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-100">
              <div className="bg-blue-600 h-full" style={{ width: `${hppPersen}%` }} />
              <div className="bg-amber-500 h-full" style={{ width: `${jasaPersen}%` }} />
              <div className="bg-slate-400 h-full" style={{ width: `${overheadPersen}%` }} />
              <div className="bg-emerald-500 h-full" style={{ width: `${netMarginPersen}%` }} />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                Bahan Baku Cat: <strong>{hppPersen}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Komisi Teknisi: <strong>{jasaPersen}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                Overhead Bengkel: <strong>{overheadPersen}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Laba Bersih: <strong>{netMarginPersen}%</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Baris Bawah: Daftar Transaksi SPK Terbesar + Monetisasi Temuan Tambahan */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-blue-600" />
                <span>Daftar Transaksi SPK Terbesar</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Transaksi dengan kontribusi omzet tertinggi periode berjalan
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-semibold">
              {(['SEMUA', 'MANDIRI', 'ASURANSI'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setJalurFilter(tab)}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    jalurFilter === tab
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab === 'SEMUA' ? 'Semua' : tab === 'MANDIRI' ? 'Mandiri' : 'Asuransi'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                  <th className="py-2.5 pr-3">No. SPK</th>
                  <th className="py-2.5 px-3">Unit &amp; Pelat</th>
                  <th className="py-2.5 px-3">Jenis Pekerjaan</th>
                  <th className="py-2.5 px-3 text-right">Nilai SPK</th>
                  <th className="py-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSpk.map((spk) => (
                  <tr key={spk.idOrder} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-mono text-[11px] font-bold text-slate-800 whitespace-nowrap">
                      {spk.noSPK}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-900 whitespace-nowrap">{spk.unitLabel}</p>
                      <p className="text-[11px] font-mono text-slate-500">{spk.noPolisi}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="text-slate-800 font-medium">{spk.jenisPekerjaan}</p>
                      <p className="text-[10px] text-slate-400">{spk.jalurBayar}</p>
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-slate-900 whitespace-nowrap">
                      {formatRupiah(spk.nilaiSPK)}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                          spk.badgeTone === 'emerald'
                            ? 'bg-emerald-100 text-emerald-800'
                            : spk.badgeTone === 'blue'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {spk.statusBayar}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Menampilkan {filteredSpk.length} transaksi prioritas
            </span>
            <Link
              href="/lacak?plat=W%201234%20AB"
              className="font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Lihat Pelacakan Unit &amp; SPK</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Monetisasi Temuan Tambahan (UC-08) */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                MODUL UC-08
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2 mt-0.5">
                <MessageSquareCheck className="w-4 h-4 text-emerald-600" />
                <span>Monetisasi Temuan Tambahan</span>
              </h3>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {monetization.konversiPersen}% Konversi
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <p className="text-[9px] font-bold uppercase text-slate-400">Total Diajukan</p>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 mt-1">
                {formatShortJuta(monetization.totalDiajukan)}
              </p>
            </div>
            <div className="bg-emerald-50/70 rounded-xl p-3 border border-emerald-200/70">
              <p className="text-[9px] font-bold uppercase text-emerald-700">Disetujui (ACC)</p>
              <p className="text-xs sm:text-sm font-extrabold text-emerald-800 mt-1">
                {formatShortJuta(monetization.disetujuiAcc)}
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <p className="text-[9px] font-bold uppercase text-slate-400">Ditolak / Lanjut</p>
              <p className="text-xs sm:text-sm font-extrabold text-slate-700 mt-1">
                {formatShortJuta(monetization.ditolakLanjut)}
              </p>
            </div>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3.5 space-y-1.5">
            <p className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Persetujuan Digital Transparan</span>
            </p>
            <p className="text-[11px] text-blue-900/85 leading-relaxed">
              {monetization.deskripsiSingkat}
            </p>
            <p className="text-[10px] font-semibold text-blue-700 pt-1">
              Rata-rata waktu respon pelanggan: {monetization.rataRataResponMenit} menit (Target &lt; 2 jam)
            </p>
          </div>

          {laporanRows.length > 0 && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Rekap Periode Database ({laporanRows.length})
              </p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {laporanRows.map((lap) => (
                  <div
                    key={lap.idLaporan}
                    className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/60"
                  >
                    <span className="font-semibold text-slate-800">{lap.periode}</span>
                    <span className="font-bold text-emerald-700">
                      {formatRupiah(lap.labaBersih)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}