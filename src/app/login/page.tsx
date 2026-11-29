'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Wrench,
  ShieldCheck,
  UserCog,
  Briefcase,
  Lock,
  Mail,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export type StaffRole = 'OWNER' | 'ADMIN' | 'TEKNISI';

interface RoleConfig {
  role: StaffRole;
  label: string;
  subtitle: string;
  name: string;
  email: string;
  password: string;
  redirectTo: string;
}

const ROLE_CONFIGS: Record<StaffRole, RoleConfig> = {
  OWNER: {
    role: 'OWNER',
    label: 'Owner / Direktur',
    subtitle: 'Executive Suite, KPI & Laporan Keuangan',
    name: 'DONI FERRY SANDI',
    email: 'owner@autodtrack.id',
    password: 'password123',
    redirectTo: '/owner',
  },
  ADMIN: {
    role: 'ADMIN',
    label: 'Administrasi',
    subtitle: 'SPK, Penagihan, E-Warranty & Front Office',
    name: 'Staf Administrasi',
    email: 'admin@autodtrack.id',
    password: 'password123',
    redirectTo: '/admin',
  },
  TEKNISI: {
    role: 'TEKNISI',
    label: 'Teknisi Lapangan',
    subtitle: 'Update 6 Tahap Servis, Foto & Temuan ADD',
    name: 'Tim Teknisi Workshop',
    email: 'teknisi@autodtrack.id',
    password: 'password123',
    redirectTo: '/teknisi',
  },
};

export default function LoginMultiRolePage() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState<StaffRole>('OWNER');
  const [email, setEmail] = useState<string>(ROLE_CONFIGS.OWNER.email);
  const [password, setPassword] = useState<string>(ROLE_CONFIGS.OWNER.password);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleSelectRole = (role: StaffRole) => {
    setSelectedRole(role);
    setErrorMsg('');
    setEmail(ROLE_CONFIGS[role].email);
    setPassword(ROLE_CONFIGS[role].password);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Email/ID pengguna dan kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: email.trim(),
          password,
          role: selectedRole,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || 'Gagal melakukan autentikasi.');
        setIsLoading(false);
        return;
      }

      const matchedAccount = ROLE_CONFIGS[selectedRole];
      localStorage.setItem(
        'auto_d_session',
        JSON.stringify({
          idPengguna: data.user.idPengguna,
          userName: matchedAccount.name,
          email: data.user.username,
          role: data.user.peran,
          workshop: 'AUTO-D Waru, Sidoarjo',
          loggedInAt: new Date().toISOString(),
        })
      );

      router.push(data.redirectTo || matchedAccount.redirectTo);
    } catch {
      setErrorMsg('Tidak dapat terhubung ke server. Periksa koneksi internet atau database.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 flex flex-col justify-between">
      <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 group">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600 group-hover:bg-blue-700 text-white flex items-center justify-center shadow-sm shadow-blue-600/20 transition shrink-0">
              <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-slate-900 text-sm sm:text-base leading-tight truncate">
                AUTO-D Track
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">
                PORTAL INTERNAL STAF &amp; TEKNISI • WARU, SIDOARJO
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 px-3 sm:px-4 py-2 rounded-xl transition shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Portal Pelanggan</span>
            <span className="hidden sm:inline">Kembali ke Portal Pelanggan</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white rounded-2xl p-5 sm:p-7 flex flex-col justify-between shadow-lg border border-slate-800">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-400/30 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Akses Berbasis Peran (Multi-Role)
              </span>

              <h2 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight">
                Masuk ke Sistem Operasional Bengkel AUTO-D
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Pilih peran Anda untuk mengakses ruang kerja sesuai wewenang operasional di cabang Waru, Sidoarjo.
              </p>

              <div className="space-y-2.5 pt-1 text-xs">
                <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3.5 transition">
                  <p className="font-bold text-white flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                      <Briefcase className="w-3.5 h-3.5" />
                    </span>
                    <span>Owner / Direktur</span>
                  </p>
                  <p className="text-slate-300/90 text-[11px] mt-1 leading-relaxed">
                    Memantau ringkasan eksekutif, KPI, omzet, utilisasi stall, dan performa tim.
                  </p>
                </div>

                <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3.5 transition">
                  <p className="font-bold text-white flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                      <UserCog className="w-3.5 h-3.5" />
                    </span>
                    <span>Administrasi</span>
                  </p>
                  <p className="text-slate-300/90 text-[11px] mt-1 leading-relaxed">
                    Mengelola data unit masuk, SPK, status pembayaran, dan dokumen e-Warranty.
                  </p>
                </div>

                <div className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3.5 transition">
                  <p className="font-bold text-white flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                      <Wrench className="w-3.5 h-3.5" />
                    </span>
                    <span>Teknisi Lapangan</span>
                  </p>
                  <p className="text-slate-300/90 text-[11px] mt-1 leading-relaxed">
                    Memperbarui tahapan servis, unggah foto progres, dan input temuan kerusakan.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-white/10 flex items-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Terhubung langsung ke database PostgreSQL AUTO-D Waru.</span>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-sm flex flex-col justify-center">
            <div className="mb-5 sm:mb-6">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                Autentikasi Internal
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-slate-900">Login Staf &amp; Teknisi</h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Pilih aktor di bawah ini lalu klik masuk untuk membuka dashboard kerja.
              </p>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-bold text-slate-700 mb-2">
                1. Pilih Peran Pengguna
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(Object.keys(ROLE_CONFIGS) as StaffRole[]).map((roleKey) => {
                  const item = ROLE_CONFIGS[roleKey];
                  const active = selectedRole === roleKey;
                  return (
                    <button
                      key={roleKey}
                      type="button"
                      onClick={() => handleSelectRole(roleKey)}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex sm:flex-col items-center sm:items-start justify-between gap-2 ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold leading-snug">{item.label}</p>
                        <p
                          className={`text-[11px] sm:text-[10px] mt-0.5 leading-snug ${
                            active ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          {item.subtitle}
                        </p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold sm:hidden ${
                          active ? 'bg-white text-blue-600' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {active ? '✓' : '•'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-3.5 py-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email / Username Staf
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Masukkan email atau username"
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-slate-400 hover:text-slate-700 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 flex items-center text-[11px] text-slate-600">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Tujuan arah: <strong className="text-slate-900">{ROLE_CONFIGS[selectedRole].redirectTo}</strong>
                  </span>
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-slate-900 hover:bg-blue-600 disabled:opacity-60 text-white font-semibold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {isLoading ? 'Memverifikasi akses...' : `Masuk sebagai ${ROLE_CONFIGS[selectedRole].label}`}
                </span>
                {!isLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-3.5 px-4 text-center text-[11px] text-slate-500">
        © 2026 Bengkel Cat Mobil &amp; Body Repair AUTO-D Waru, Sidoarjo.
      </footer>
    </div>
  );
}