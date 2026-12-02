"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  UserRound,
  UserPlus,
  CarFront,
  Settings,
  Wrench,
  LogOut,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Registrasi Unit Baru", href: "/admin/registrasi", icon: CarFront },
  {
    label: "Registrasi Pelanggan Lama",
    href: "/admin/registrasi-lama",
    icon: UserPlus,
  },
  {
    label: "Daftar SPK Digital Berjalan",
    href: "/admin/spk",
    icon: ClipboardList,
  },
  { label: "Database Pelanggan", href: "/admin/pelanggan", icon: UserRound },
  { label: "Master Tarif Panel", href: "/admin/tarif-panel", icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-white md:flex">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
          <Wrench size={22} />
        </div>
        <div>
          <h1 className="font-bold tracking-wide">AUTO-D Track</h1>
          <p className="text-xs text-slate-400">Admin Panel</p>
        </div>
      </div>

      <div className="px-5 py-6">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Menu Utama
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-5">
        <Link
          href="/login"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={19} />
          Keluar
        </Link>
      </div>
    </aside>
  );
}