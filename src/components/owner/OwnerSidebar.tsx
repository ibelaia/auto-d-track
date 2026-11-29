'use client';

import React from 'react';
import Link from 'next/link';
import {
  Wrench,
  LayoutDashboard,
  Wallet,
  Gauge,
  Users,
  ClipboardList,
  LogOut,
  ArrowUpRight,
  X,
} from 'lucide-react';
import type { OwnerNavSection } from '../../types/owner';

interface OwnerSidebarProps {
  activeNav: OwnerNavSection;
  onSelectNav: (nav: OwnerNavSection) => void;
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onLogout: () => void;
  userName: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function OwnerSidebar({
  activeNav,
  onSelectNav,
  sidebarOpen,
  onCloseSidebar,
  onLogout,
  userName,
}: OwnerSidebarProps) {
  const navItems: { id: OwnerNavSection; label: string; icon: React.ReactNode }[] = [
    {
      id: 'ringkasan',
      label: 'Ringkasan Eksekutif (KPI)',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'keuangan',
      label: 'Laporan Finansial & Pendapatan',
      icon: <Wallet className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'armada',
      label: 'Utilisasi & Efisiensi Bengkel',
      icon: <Gauge className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'foreman',
      label: 'Performa Tim & Foreman',
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
  ];

  return (
    <>
      {sidebarOpen && (
        <div
          onClick={onCloseSidebar}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-950 text-white flex flex-col justify-between transition-transform duration-200 shrink-0 border-r border-slate-800/80 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
            <Link href="/" className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-600/30">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight tracking-tight truncate">
                  AUTO-D TRACK
                </p>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
                  EXECUTIVE SUITE • WARU, SIDOARJO
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={onCloseSidebar}
              className="lg:hidden w-8 h-8 rounded-lg bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              aria-label="Tutup sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Operasional &amp; Keuangan
            </p>
            <nav className="space-y-1 text-xs font-semibold">
              {navItems.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectNav(item.id);
                      onCloseSidebar();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 mt-3 border-t border-white/10">
              <Link
                href="/"
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition"
              >
                <span className="flex items-center gap-2.5">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  <span>Portal Pelanggan</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/25 text-blue-300 font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(userName)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{userName}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
                OWNER / DIREKTUR
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-400/20 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>
    </>
  );
}