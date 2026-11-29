'use client';

import React from 'react';
import Link from 'next/link';
import { Users, ArrowUpRight } from 'lucide-react';
import { formatRupiah, type RecentOrderRow } from '../../types/owner';

interface OwnerOrdersTableProps {
  orders: RecentOrderRow[];
}

export function OwnerOrdersTable({ orders }: OwnerOrdersTableProps) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span>Ringkasan Unit &amp; Order Servis</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Data disinkronkan dari tabel <code className="text-slate-700">OrderServis</code> di database.
          </p>
        </div>
        <Link
          href="/lacak?plat=W%201234%20AB"
          className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 self-start sm:self-center"
        >
          <span>Buka Tampilan Pelanggan</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-8 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-1.5">
          <p className="text-xs sm:text-sm font-semibold text-slate-700">
            Belum ada data order servis di database
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Setelah staf Administrasi menginput data unit &amp; SPK baru, daftar order servis dan omzet otomatis tampil di sini.
          </p>
        </div>
      ) : (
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
              {orders.map((row) => (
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
      )}
    </section>
  );
}