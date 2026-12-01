
import Link from "next/link";
import {
  LayoutDashboard,
  ClipboardList,
  UserRound,
  CarFront,
  Settings,
  Wrench,
  LogOut,
  Menu,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Registrasi Unit Baru", href: "/admin/registrasi", icon: CarFront },
  { label: "Daftar SPK Berjalan", href: "/admin/spk", icon: ClipboardList },
  { label: "Database Pelanggan", href: "/admin/pelanggan", icon: UserRound },
  { label: "Master Tarif Panel", href: "/admin/tarif-panel", icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-slate-950 text-white">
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

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-blue-600 hover:text-white"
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
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Keluar
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <Menu className="text-slate-500 md:hidden" size={22} />
            <div>
              <p className="text-xs text-slate-400">AUTO-D Track / Admin</p>
              <h2 className="font-bold text-slate-800">Panel Administrasi</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-slate-400">Admin Bengkel</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              A
            </div>
          </div>
        </header>

        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
