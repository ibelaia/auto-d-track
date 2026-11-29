'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  MessageSquareCheck,
  Wallet,
  Award,
  ArrowUpRight,
  Users,
} from 'lucide-react';
import {
  formatRupiah,
  type ForemanEvalItem,
  type RecentOrderRow,
  type RevenueBreakdownItem,
  type StationPipelineItem,
} from '../../types/owner';

interface OwnerOperationsSectionProps {
  stations: StationPipelineItem[];
  ovenAlert: {
    judul: string;
    deskripsi: string;
    badge: string;
  };
  addApproval: {
    persentase: number;
    judul: string;
    deskripsi: string;
    tambahanNilai: number;
  };
  revenueBreakdown: RevenueBreakdownItem[];
  foremen: ForemanEvalItem[];
  recentOrders: RecentOrderRow[];
}

export function OwnerOperationsSection({
  stations,
  ovenAlert,
  addApproval,
  revenueBreakdown,
  foremen,
  recentOrders,
}: OwnerOperationsSectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Pipeline 5 Stasiun, Alert Oven & Persetujuan Tambahan */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Ringkasan Operasional Lantai Kerja Hari Ini</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pipeline progres alur kerja (5 tahap) • Kapasitas maksimal: 10 unit
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Real-Time
            </span>
          </div>

          {/* 5 Stasiun */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {stations.map((st) => (
              <div
                key={st.kode}
                className={`rounded-xl border p-3 flex flex-col justify-between space-y-2 ${
                  st.highlight
                    ? 'bg-blue-50/70 border-blue-200'
                    : 'bg-slate-50/70 border-slate-200/70'
                }`}
              >
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {st.kode}
                  </p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">{st.nama}</p>
                </div>

                <div>
                  <span
                    className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      st.statusTipe === 'aktif'
                        ? st.highlight
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-100 text-blue-700'
                        : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {st.jumlahUnit} Unit {st.statusTipe === 'aktif' ? '(Aktif)' : '(Standby)'}
                  </span>
                </div>

                <div className="space-y-0.5 pt-1 border-t border-slate-200/60 text-[10px] text-slate-600">
                  {st.unitList.map((u, idx) => (
                    <p key={idx} className="truncate font-medium">
                      {u}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Alert Bilik Oven */}
          <div className="bg-amber-50/90 border border-amber-200/90 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{ovenAlert.judul}</span>
              </p>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-200/80 text-amber-900">
                {ovenAlert.badge}
              </span>
            </div>
            <p className="text-[11px] text-amber-900/85 leading-relaxed">
              {ovenAlert.deskripsi}
            </p>
          </div>

          {/* Persetujuan Kerusakan Tambahan */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                {addApproval.persentase}%
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1">
                  <MessageSquareCheck className="w-3.5 h-3.5" />
                  <span>Tingkat Persetujuan Kerusakan Tambahan (UC-08)</span>
                </p>
                <p className="text-xs font-bold text-slate-900 mt-0.5">{addApproval.judul}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{addApproval.deskripsi}</p>
              </div>
            </div>

            <div className="sm:text-right shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
              <p className="text-[10px] font-bold uppercase text-slate-400">Tambahan Nilai SPK</p>
              <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                +{formatRupiah(addApproval.tambahanNilai)}
              </p>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Komposisi Pendapatan & Evaluasi Foreman */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-600" />
                <span>Performa Finansial &amp; Foreman</span>
              </h3>
              <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                Detail KPI
              </span>
            </div>

            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Komposisi Pendapatan Unit</span>
              <span>Total: 100%</span>
            </div>

            <div className="space-y-3.5">
              {revenueBreakdown.map((item) => (
                <div key={item.kategori} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">{item.kategori}</span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.nominal)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.warnaBar} rounded-full`}
                      style={{ width: `${Math.min(100, item.persenKontribusi)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{item.persenKontribusi}% Kontribusi Omzet</span>
                    <span>{item.keteranganCount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Evaluasi Foreman */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                <span>Evaluasi Kepala Regu (Foreman)</span>
              </p>
              <span className="text-[10px] font-semibold text-slate-400">BULAN INI</span>
            </div>

            <div className="space-y-2.5">
              {foremen.map((f) => (
                <div
                  key={f.nama}
                  className="bg-slate-50/90 border border-slate-200/70 rounded-xl p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {f.inisial}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{f.nama}</p>
                        <p className="text-[10px] text-slate-500 truncate">{f.shift}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        f.badgeTone === 'emerald'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {f.badge}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 text-center">
                    <div>
                      <p className="text-[9px] font-bold uppercase text-slate-400">SLA Tepat Waktu</p>
                      <p className="text-xs font-extrabold text-slate-800 mt-0.5">{f.slaTepatWaktu}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase text-slate-400">Rating QC</p>
                      <p className="text-xs font-extrabold text-slate-800 mt-0.5">{f.ratingQc}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase text-slate-400">Selesai</p>
                      <p className="text-xs font-extrabold text-slate-800 mt-0.5">{f.unitSelesai}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabel Order Servis Database (Muncul Jika Ada Data Riil di Neon) */}
      {recentOrders.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Order Servis Terbaru dari Database</span>
            </h3>
            <Link
              href="/lacak?plat=W%201234%20AB"
              className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Portal Pelanggan</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="py-2.5 pr-4">No. Polisi</th>
                  <th className="py-2.5 px-4">Kendaraan &amp; Pelanggan</th>
                  <th className="py-2.5 px-4">Tahap / Status</th>
                  <th className="py-2.5 pl-4 text-right">Estimasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((row) => (
                  <tr key={row.idOrder} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {row.noPolisi}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{row.merk}</p>
                      <p className="text-[11px] text-slate-500">{row.pelanggan}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700">
                        {row.tahapTerkini}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right font-semibold text-slate-900 whitespace-nowrap">
                      {formatRupiah(row.totalEstimasi)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}