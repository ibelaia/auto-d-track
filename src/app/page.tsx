'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Wrench,
  Car,
  Search,
  ShieldCheck,
  Phone,
  Menu,
  X,
  LogIn,
  Clock,
  MapPin,
  Info,
  CheckCircle2,
} from 'lucide-react';

const SAMPLE_PLATES = ['W 1234 AB', 'L 5593 BC', 'N 9901 JI'];

const QUEUE_PREVIEW = [
  { plate: 'W 1234 AB', model: 'Toyota Avanza Veloz 1.5 AT', stage: 'Tahap 4 • Pengecatan & Clear', status: 'Dalam Pengerjaan' },
  { plate: 'L 5593 BC', model: 'Honda HR-V 1.5 SE', stage: 'Tahap 2 • Ketok & Tarik Bodi', status: 'Dalam Pengerjaan' },
  { plate: 'N 9901 JI', model: 'Mitsubishi Xpander Sport', stage: 'Tahap 6 • QC & Siap Ambil', status: 'Siap Ambil' },
];

export default function HomePage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [plateInput, setPlateInput] = useState<string>('W 1234 AB');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeInfoModal, setActiveInfoModal] = useState<'antrean' | 'bengkel' | null>(null);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPlate = plateInput.trim().toUpperCase() || 'W 1234 AB';
    setMobileMenuOpen(false);
    router.push(`/lacak?plat=${encodeURIComponent(cleanedPlate)}`);
  };

  const handleFocusSearch = () => {
    setMobileMenuOpen(false);
    setActiveInfoModal(null);
    setPlateInput('');
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 flex flex-col justify-between">
      {/* Navbar Atas */}
      <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 sticky top-0 z-50 shadow-xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/20 shrink-0">
              <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-slate-900 text-sm sm:text-base leading-tight truncate">
                AUTO-D Track
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">
                PORTAL PELACAKAN PROGRES SERVIS • WARU, SIDOARJO
              </p>
            </div>
          </Link>

          {/* Navigasi Desktop */}
          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600">
            <button
              type="button"
              onClick={handleFocusSearch}
              className="hover:text-blue-600 transition cursor-pointer"
            >
              Cari Unit Lain
            </button>
            <button
              type="button"
              onClick={() => setActiveInfoModal('antrean')}
              className="hover:text-blue-600 transition cursor-pointer"
            >
              Status Antrean
            </button>
            <button
              type="button"
              onClick={() => setActiveInfoModal('bengkel')}
              className="hover:text-blue-600 transition cursor-pointer"
            >
              Informasi Bengkel
            </button>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-blue-600 text-white px-4 py-2 rounded-xl transition shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login Staf &amp; Teknisi</span>
            </Link>
          </nav>

          {/* Tombol Hamburger Mobile yang Aktif */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center transition shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Panel Dropdown Menu Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden max-w-6xl mx-auto mt-3 pt-3 border-t border-slate-100 space-y-1.5 pb-1">
            <button
              type="button"
              onClick={handleFocusSearch}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span>Cari Unit Lain</span>
              <Search className="w-4 h-4 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveInfoModal('antrean');
              }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span>Status Antrean</span>
              <Clock className="w-4 h-4 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveInfoModal('bengkel');
              }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span>Informasi Bengkel</span>
              <Info className="w-4 h-4 text-slate-400" />
            </button>
            <div className="pt-1">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full bg-slate-900 hover:bg-blue-600 text-white px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Login Staf &amp; Teknisi</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Konten Utama Pencarian Unit */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Car className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Lacak Progres Perbaikan Kendaraan Anda
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Masukkan nomor plat kendaraan untuk memantau tahapan servis secara real-time.
            </p>
          </div>

          <form onSubmit={handleTrackSubmit} className="space-y-4 text-left">
            <div>
              <label
                htmlFor="plat-input"
                className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5"
              >
                NOMOR PLAT KENDARAAN
              </label>
              <div className="relative flex items-center">
                <Car className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="plat-input"
                  ref={inputRef}
                  type="text"
                  value={plateInput}
                  onChange={(e) => setPlateInput(e.target.value)}
                  placeholder="Contoh: W 1234 AB"
                  className="w-full pl-10 pr-9 py-3 text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-white transition uppercase"
                />
                {plateInput && (
                  <button
                    type="button"
                    onClick={() => setPlateInput('')}
                    aria-label="Hapus nomor plat"
                    className="w-5 h-5 rounded-full bg-slate-300 hover:bg-slate-400 text-white text-xs flex items-center justify-center absolute right-3 cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-blue-600 text-white font-semibold py-3.5 px-4 rounded-xl text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Lacak Progres Mobil</span>
            </button>
          </form>

          <p className="text-xs text-emerald-600 font-medium flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Pelanggan tidak perlu login atau registrasi akun.</span>
          </p>

          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <p className="text-[11px] text-slate-400">Contoh nomor plat (klik untuk pilih):</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SAMPLE_PLATES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setPlateInput(sample)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition cursor-pointer ${
                    plateInput.toUpperCase() === sample
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bantuan Service Advisor */}
        <div className="mt-6 text-center space-y-1 text-xs text-slate-500">
          <p>Butuh bantuan langsung? Hubungi Service Advisor:</p>
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-blue-600 font-semibold hover:underline"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>0812-3456-7890</span>
          </a>
        </div>
      </main>

      {/* Modal Ringkas Status Antrean / Informasi Bengkel */}
      {activeInfoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                {activeInfoModal === 'antrean' ? 'Status Antrean Unit Aktif' : 'Informasi Bengkel AUTO-D'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveInfoModal(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeInfoModal === 'antrean' ? (
              <div className="space-y-2.5 text-xs">
                {QUEUE_PREVIEW.map((item) => (
                  <div
                    key={item.plate}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-mono font-bold text-slate-900">{item.plate}</p>
                      <p className="text-slate-600">{item.model}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.stage}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveInfoModal(null);
                        router.push(`/lacak?plat=${encodeURIComponent(item.plate)}`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] shrink-0 cursor-pointer"
                    >
                      Lacak
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Bengkel Cat Mobil &amp; Body Repair AUTO-D</strong>
                    <br />
                    Area Waru, Kabupaten Sidoarjo, Jawa Timur.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Senin – Sabtu: 08.00 – 17.00 WIB</span>
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-4 text-center text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between max-w-6xl w-full mx-auto gap-2">
        <p>© 2026 Bengkel Cat Mobil &amp; Body Repair AUTO-D Waru, Sidoarjo.</p>
        <p className="text-[10px] text-slate-400 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Sistem Pelacakan Operasional v1.0
        </p>
      </footer>
    </div>
  );
}