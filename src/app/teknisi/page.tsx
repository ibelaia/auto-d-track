"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Wrench,
  Flame,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  ArrowRight,
  LogOut,
  Camera,
  Send,
  ShieldCheck,
  Car,
  Check,
  X,
  Menu,
  SlidersHorizontal,
} from "lucide-react";
import { WORKSHOP_STAGES } from "@/lib/workshop-stages";

interface PanelItem {
  idPanel: string;
  namaPanel: string;
  jenisTindakan: string;
  biayaEstimasi: number;
}

interface KerusakanItem {
  idKerusakan: string;
  deskripsi: string;
  fotoBukti: string;
  estimasiBiaya: number;
  statusApproval: string;
}

interface ProgressItem {
  idProgres: string;
  tahap: string;
  persetujuan: number;
  waktuUpdate: string;
}

interface AntreanUnit {
  fifoRank: number;
  fifoCode: string;
  idOrder: string;
  tanggalMasuk: string;
  targetSelesai: string | null;
  statusOrder: string;
  totalEstimasi: number;
  noPolisi: string;
  merk: string;
  warna: string;
  catatanKondisi: string;
  namaPelanggan: string;
  noWhatsApp: string;
  noSPK: string;
  serviceAdvisor: string;
  panelPerbaikan: PanelItem[];
  kerusakanTambahan: KerusakanItem[];
  progressHistory: ProgressItem[];
  currentStep: number;
  currentTahap: string;
  persentase: number;
  waktuUpdateTerakhir: string;
  nextStage: {
    step: number;
    tahapLabel: string;
    persentase: number;
  } | null;
}

interface CompletedUnit {
  fifoCode: string;
  idOrder: string;
  noPolisi: string;
  merk: string;
  warna: string;
  noSPK: string;
  waktuSelesai: string;
}

type TeknisiMenu = "antrean" | "oven" | "kerusakan" | "qc";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatWaktu(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export default function TeknisiWorkshopPage() {
  const router = useRouter();

  const [activeMenu, setActiveMenu] = useState<TeknisiMenu>("antrean");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [teknisiName, setTeknisiName] = useState("Supratman (Foreman)");

  const [antrean, setAntrean] = useState<AntreanUnit[]>([]);
  const [riwayatSelesai, setRiwayatSelesai] = useState<CompletedUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastStageNotice, setLastStageNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStepFilter, setSelectedStepFilter] = useState<number | "ALL">(
    "ALL"
  );

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [updateModalUnit, setUpdateModalUnit] = useState<AntreanUnit | null>(
    null
  );
  const [catatanProgress, setCatatanProgress] = useState("");
  const [submittingProgress, setSubmittingProgress] = useState(false);

  const [targetOrderId, setTargetOrderId] = useState("");
  const [namaKomponen, setNamaKomponen] = useState("");
  const [kategoriTindakan, setKategoriTindakan] = useState("");
  const [kronologi, setKronologi] = useState("");
  const [estimasiBiaya, setEstimasiBiaya] = useState("");
  const [tambahanWaktu, setTambahanWaktu] = useState("");
  const [fotoPreview, setFotoPreview] = useState("");
  const [submittingDamage, setSubmittingDamage] = useState(false);

  const [ovenNote, setOvenNote] = useState("");
  const [ovenLogs, setOvenLogs] = useState<
    { waktu: string; penulis: string; isi: string }[]
  >([
    {
      waktu: "11:35 WIB",
      penulis: "Agus R. (Teknisi Cat)",
      isi: "Bumper depan aman, tidak ada debu menempel (dust-free). Ventilasi udara lancar.",
    },
  ]);

  const loadAntrean = useCallback(async (manual = false, silent = false) => {
    if (manual) setRefreshing(true);
    else if (!silent) setLoading(true);

    try {
      const res = await fetch("/api/teknisi/antrean", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: AntreanUnit[] = Array.isArray(data.antrean)
          ? data.antrean
          : [];
        setAntrean((prev) => {
          if (prev.length > 0 && list.length > prev.length) {
            const newest = list.find(
              (item) => !prev.some((oldItem) => oldItem.idOrder === item.idOrder)
            );
            if (newest) {
              setLastStageNotice(
                `SPK baru masuk ke ST-01 (Menunggu Antrean): ${newest.noPolisi} • ${newest.merk} (No. SPK: ${newest.noSPK})`
              );
            }
          } else if (prev.length > 0 && list.length > 0) {
            for (const item of list) {
              const oldItem = prev.find((p) => p.idOrder === item.idOrder);
              if (oldItem && oldItem.currentStep !== item.currentStep) {
                setLastStageNotice(
                  `Tahap ${item.noPolisi} diperbarui: Tahap ${item.currentStep}/6 • ${item.currentTahap} (${item.persentase}%)`
                );
                break;
              }
            }
          }
          return list;
        });
        setRiwayatSelesai(
          Array.isArray(data.riwayatSelesai) ? data.riwayatSelesai : []
        );
        if (list.length > 0) {
          setTargetOrderId((prev) => prev || list[0].idOrder);
        }
      }
    } catch (err) {
      console.error("Gagal memuat antrean teknisi:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    try {
      const rawSession = localStorage.getItem("auto_d_session");
      if (rawSession) {
        const parsed = JSON.parse(rawSession);
        if (parsed.userName) setTeknisiName(parsed.userName);
      }
    } catch {
      // Abaikan jika localStorage kosong
    }

    loadAntrean(false, false);

    const intervalId = window.setInterval(() => {
      loadAntrean(false, true);
    }, 5000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadAntrean(false, true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadAntrean]);

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback(null);
    }, 4500);
  };

  const pipelineCounts = useMemo(() => {
    return WORKSHOP_STAGES.map((stage) => {
      const units = antrean.filter((u) => u.currentStep === stage.step);
      return {
        ...stage,
        count: units.length,
        units,
      };
    });
  }, [antrean]);

  const filteredAntrean = useMemo(() => {
    return antrean.filter((item) => {
      const matchStep =
        selectedStepFilter === "ALL" || item.currentStep === selectedStepFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.noPolisi.toLowerCase().includes(q) ||
        item.merk.toLowerCase().includes(q) ||
        item.noSPK.toLowerCase().includes(q) ||
        item.namaPelanggan.toLowerCase().includes(q);
      return matchStep && matchQuery;
    });
  }, [antrean, selectedStepFilter, searchQuery]);

  const ovenUnits = useMemo(
    () => antrean.filter((u) => u.currentStep === 4),
    [antrean]
  );
  const preOvenUnits = useMemo(
    () => antrean.filter((u) => u.currentStep === 3),
    [antrean]
  );
  const qcReadyUnits = useMemo(
    () => antrean.filter((u) => u.currentStep >= 5),
    [antrean]
  );

  const allDamageReports = useMemo(() => {
    return antrean.flatMap((u) =>
      u.kerusakanTambahan.map((k) => ({
        ...k,
        noPolisi: u.noPolisi,
        merk: u.merk,
        noSPK: u.noSPK,
      }))
    );
  }, [antrean]);

  const handleConfirmUpdateStage = async (
    unit: AntreanUnit,
    targetStep: number,
    note = ""
  ) => {
    setSubmittingProgress(true);
    try {
      const res = await fetch("/api/teknisi/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idOrder: unit.idOrder,
          targetStep,
          catatanTeknisi: note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.message || "Gagal memperbarui tahapan.");
        return;
      }

      const targetStageObj = WORKSHOP_STAGES.find((s) => s.step === targetStep);
      setLastStageNotice(
        `${unit.noPolisi} pindah ke Tahap ${targetStep}/6 • ${
          targetStageObj?.namaStasiun || "Tahap Diperbarui"
        } dan tersinkron ke pelanggan.`
      );
      showToast("success", data.message || "Status unit berhasil diperbarui.");
      setUpdateModalUnit(null);
      setCatatanProgress("");
      await loadAntrean(true, false);
    } catch {
      showToast("error", "Terjadi kesalahan jaringan saat menyimpan status.");
    } finally {
      setSubmittingProgress(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("error", "Ukuran foto maksimal 2 MB agar unggahan cepat.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitKerusakan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetOrderId) {
      showToast("error", "Pilih unit kendaraan terlebih dahulu.");
      return;
    }
    if (!namaKomponen.trim() || !kronologi.trim()) {
      showToast("error", "Nama komponen dan kronologi temuan wajib diisi.");
      return;
    }
    if (!fotoPreview) {
      showToast("error", "Foto bukti temuan kerusakan wajib dilampirkan.");
      return;
    }
    const biayaNum = Number(estimasiBiaya.replace(/\D/g, ""));
    if (!biayaNum || biayaNum <= 0) {
      showToast("error", "Masukkan nominal estimasi biaya tambahan yang valid.");
      return;
    }

    setSubmittingDamage(true);
    try {
      const res = await fetch("/api/teknisi/kerusakan-tambahan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idOrder: targetOrderId,
          namaKomponen,
          kategoriTindakan,
          kronologi,
          estimasiBiaya: biayaNum,
          tambahanWaktu,
          fotoBukti: fotoPreview,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.message || "Gagal mengirim laporan kerusakan.");
        return;
      }

      showToast(
        "success",
        data.message ||
          "Laporan kerusakan tambahan berhasil dikirim ke pelanggan."
      );
      setNamaKomponen("");
      setKronologi("");
      setEstimasiBiaya("");
      setFotoPreview("");
      await loadAntrean(true, false);
    } catch {
      showToast("error", "Gagal terhubung ke server saat mengirim laporan.");
    } finally {
      setSubmittingDamage(false);
    }
  };

  const handleOpenLaporForUnit = (unit: AntreanUnit) => {
    setTargetOrderId(unit.idOrder);
    setActiveMenu("kerusakan");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem("auto_d_session");
    } finally {
      router.push("/login");
    }
  };

  const navItems: {
    key: TeknisiMenu;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    {
      key: "antrean",
      label: "Antrean Workshop FIFO",
      icon: Wrench,
      badge: antrean.length,
    },
    {
      key: "oven",
      label: "Bilik Oven Pengecatan",
      icon: Flame,
      badge: ovenUnits.length,
    },
    {
      key: "kerusakan",
      label: "Lapor Temuan Kerusakan",
      icon: AlertTriangle,
      badge: allDamageReports.filter(
        (d) => d.statusApproval.toLowerCase() === "pending"
      ).length,
    },
    {
      key: "qc",
      label: "Kontrol Kualitas & Poles",
      icon: CheckCircle2,
      badge: qcReadyUnits.length,
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-100/80 flex">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/50 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-slate-950 text-white flex flex-col justify-between border-r border-slate-800 transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="px-5 py-5 border-b border-slate-800/90 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/30">
                <Wrench className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-bold text-sm tracking-tight leading-tight">
                  AUTO-D Track
                </p>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                  WORKSHOP FLOOR • WARU
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3.5 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveMenu(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800/90 space-y-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 font-bold text-xs flex items-center justify-center shrink-0">
              SP
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">
                {teknisiName}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                Teknisi Lapangan / Foreman
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-rose-600/90 border border-slate-800 py-2 rounded-xl transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi Teknisi</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
                  <span className="font-semibold text-slate-700">
                    Workshop Floor
                  </span>
                  <span>›</span>
                  <span className="font-bold text-blue-600 truncate">
                    {navItems.find((n) => n.key === activeMenu)?.label}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Sinkron Neon PostgreSQL
                </span>
                <button
                  type="button"
                  onClick={() => loadAntrean(true, false)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                  />
                  <span>Segarkan</span>
                </button>
              </div>
            </div>
          </header>

          {feedback && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
              <div
                className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                  feedback.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                <span className="flex items-center gap-2">
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {lastStageNotice && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3">
              <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/90 text-blue-900 text-xs font-semibold flex items-center justify-between gap-2">
                <span>{lastStageNotice}</span>
                <button
                  type="button"
                  onClick={() => setLastStageNotice(null)}
                  className="text-blue-500 hover:text-blue-800 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5">
            {activeMenu === "antrean" && (
              <>
                <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                        <span>Lajur Alur Kerja Bengkel (FIFO Pipeline)</span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          [BENGKEL WARU LOT A]
                        </span>
                      </h2>
                    </div>
                    <span className="text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full">
                      TOTAL {antrean.length} UNIT AKTIF DI LANTAI
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {pipelineCounts.map((st) => {
                      const isSelected = selectedStepFilter === st.step;
                      return (
                        <button
                          key={st.step}
                          type="button"
                          onClick={() =>
                            setSelectedStepFilter((prev) =>
                              prev === st.step ? "ALL" : st.step
                            )
                          }
                          className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
                            isSelected
                              ? "bg-slate-900 text-white border-slate-900 shadow-md"
                              : st.count > 0
                                ? "bg-blue-50/40 hover:bg-blue-50 text-slate-800 border-blue-200"
                                : "bg-slate-50/80 hover:bg-slate-100 text-slate-800 border-slate-200"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[9px] font-bold uppercase tracking-wider ${
                                isSelected ? "text-blue-300" : "text-slate-400"
                              }`}
                            >
                              {st.kodeStasiun}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                isSelected
                                  ? "bg-blue-600 text-white"
                                  : st.count > 0
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {st.count} Unit
                            </span>
                          </div>

                          <div>
                            <p className="text-xs font-bold leading-snug">
                              {st.namaStasiun}
                            </p>
                            <p
                              className={`text-[10px] truncate mt-0.5 ${
                                isSelected ? "text-slate-300" : "text-slate-500"
                              }`}
                            >
                              {st.subStasiun}
                            </p>
                          </div>

                          <div className="w-full h-1.5 rounded-full bg-slate-200/70 overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full transition-all"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((st.count / st.kapasitasBay) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        Daftar Antrean Unit Berjalan di Lantai Kerja (Urutan
                        Kedatangan FIFO)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Tersinkronisasi otomatis dengan SPK aktif Front Office
                        dan Portal Pelacakan Pelanggan.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari no plat / SPK..."
                          className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>

                      <div className="relative flex items-center">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                        <select
                          value={String(selectedStepFilter)}
                          onChange={(e) =>
                            setSelectedStepFilter(
                              e.target.value === "ALL"
                                ? "ALL"
                                : Number(e.target.value)
                            )
                          }
                          className="pl-7 pr-6 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="ALL">Semua Stasiun Kerja</option>
                          {WORKSHOP_STAGES.map((s) => (
                            <option key={s.step} value={s.step}>
                              Tahap {s.step}: {s.namaStasiun}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {loading ? (
                    <div className="py-12 text-center text-xs text-slate-500">
                      Memuat antrean kendaraan dari database Neon PostgreSQL...
                    </div>
                  ) : filteredAntrean.length === 0 ? (
                    <div className="py-12 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
                      <Car className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-sm font-bold text-slate-700">
                        Belum ada antrean kerja yang cocok
                      </p>
                      <p className="text-xs text-slate-500">
                        Unit akan otomatis muncul setelah Staf Administrasi
                        menerbitkan SPK Digital.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredAntrean.map((unit) => {
                        const pendingAddOn = unit.kerusakanTambahan.find(
                          (k) => k.statusApproval.toLowerCase() === "pending"
                        );
                        const approvedAddOn = unit.kerusakanTambahan.find(
                          (k) =>
                            k.statusApproval.toLowerCase() === "approved" ||
                            k.statusApproval.toLowerCase() === "disetujui"
                        );

                        return (
                          <div
                            key={unit.idOrder}
                            className="border border-slate-200 hover:border-blue-300 rounded-2xl p-4 bg-white transition shadow-2xs space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="bg-slate-900 text-white font-mono text-[11px] font-bold px-2.5 py-1 rounded-md">
                                  PRIORITAS {unit.fifoRank} • {unit.fifoCode}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  Masuk: {formatWaktu(unit.tanggalMasuk)}
                                </span>
                                <span className="text-[11px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                                  No. SPK: {unit.noSPK}
                                </span>
                                {pendingAddOn && (
                                  <span className="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-full">
                                    Menunggu ACC Pelanggan (
                                    {formatRupiah(pendingAddOn.estimasiBiaya)})
                                  </span>
                                )}
                                {approvedAddOn && (
                                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-full">
                                    ACC Tambahan Disetujui (
                                    {formatRupiah(approvedAddOn.estimasiBiaya)})
                                  </span>
                                )}
                              </div>

                              <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full">
                                Tahap {unit.currentStep}/6 • {unit.currentTahap}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                              <div className="md:col-span-4 flex items-center gap-3">
                                <span className="bg-slate-900 text-white font-mono text-xs sm:text-sm font-bold px-3 py-1.5 rounded-lg shrink-0">
                                  {unit.noPolisi}
                                </span>
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 text-sm truncate">
                                    {unit.merk}
                                  </p>
                                  <p className="text-xs text-slate-500 truncate">
                                    {unit.warna} • Pemilik: {unit.namaPelanggan}
                                  </p>
                                </div>
                              </div>

                              <div className="md:col-span-5 text-xs">
                                <p className="text-[10px] font-bold text-slate-400 uppercase">
                                  Lingkup Perbaikan Panel
                                </p>
                                <p className="font-semibold text-slate-700 truncate">
                                  {unit.panelPerbaikan.length > 0
                                    ? unit.panelPerbaikan
                                        .map(
                                          (p) =>
                                            `${p.namaPanel} (${p.jenisTindakan})`
                                        )
                                        .join(", ")
                                    : unit.catatanKondisi}
                                </p>
                              </div>

                              <div className="md:col-span-3 text-xs md:text-right">
                                <p className="text-[10px] font-bold text-slate-400 uppercase">
                                  Service Advisor / PJ
                                </p>
                                <p className="font-bold text-slate-800">
                                  {unit.serviceAdvisor}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-700">
                                  Tahap {unit.currentStep} dari 6:{" "}
                                  {unit.currentTahap}
                                </span>
                                <span className="font-bold text-blue-700">
                                  {unit.persentase}% Selesai
                                </span>
                              </div>
                              <div className="grid grid-cols-6 gap-1.5">
                                {[1, 2, 3, 4, 5, 6].map((seg) => (
                                  <div
                                    key={seg}
                                    className={`h-2 rounded-full ${
                                      seg <= unit.currentStep
                                        ? "bg-blue-600"
                                        : "bg-slate-200"
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="text-xs text-slate-500">
                                {unit.nextStage ? (
                                  <span>
                                    Tahap Selanjutnya:{" "}
                                    <strong className="text-slate-800">
                                      {unit.nextStage.tahapLabel}
                                    </strong>
                                  </span>
                                ) : (
                                  <span className="text-emerald-700 font-semibold">
                                    Unit siap untuk inspeksi akhir QC
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenLaporForUnit(unit)}
                                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-amber-50 hover:border-amber-300 text-slate-800 text-xs font-semibold transition cursor-pointer"
                                >
                                  + Lapor Kerusakan Tambahan
                                </button>

                                {unit.nextStage && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setUpdateModalUnit(unit);
                                      setCatatanProgress("");
                                    }}
                                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                                  >
                                    <span>Update Status</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </>
            )}

            {activeMenu === "oven" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                          Bilik Oven 01 • Standar Spies Hecker
                        </span>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900">
                          Monitoring Bilik Oven &amp; Formula Pengecatan
                        </h2>
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                        {ovenUnits.length > 0
                          ? "Sedang Siklus Oven (Baking)"
                          : "Bilik Oven Standby"}
                      </span>
                    </div>

                    {ovenUnits.length > 0 ? (
                      ovenUnits.map((unit) => (
                        <div key={unit.idOrder} className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                            <div className="flex items-center gap-2.5">
                              <span className="bg-slate-900 text-white font-mono text-xs font-bold px-2.5 py-1 rounded">
                                {unit.noPolisi}
                              </span>
                              <div>
                                <p className="font-bold text-sm text-slate-900">
                                  {unit.merk} ({unit.warna})
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  No. SPK: {unit.noSPK}
                                </p>
                              </div>
                            </div>

                            {unit.nextStage && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleConfirmUpdateStage(
                                    unit,
                                    unit.nextStage!.step,
                                    "Selesai siklus oven 60°C, lanjut ke Poles & Finishing"
                                  )
                                }
                                disabled={submittingProgress}
                                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
                              >
                                Selesaikan Oven &amp; Dorong ke Poles →
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-1">
                              <p className="text-[10px] font-bold text-slate-400 uppercase">
                                Suhu Aktual Sensor Bilik
                              </p>
                              <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-extrabold">
                                  59.8°C
                                </span>
                                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold">
                                  STABIL ±0.2°C
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400">
                                Target Siklus Baking: 60.0°C
                              </p>
                            </div>

                            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
                              <p className="text-[10px] font-bold text-blue-700 uppercase">
                                Formula Racikan &amp; Spray Gun
                              </p>
                              <p className="text-sm font-bold text-slate-900">
                                100/10 Hardener VHS : 20 Tiner Lambat
                              </p>
                              <p className="text-[11px] text-slate-600">
                                SATAjet 5000B HVLP 1.3mm • Tekanan 2.0 Bar
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-1">
                        <Flame className="w-7 h-7 text-slate-400 mx-auto" />
                        <p className="text-xs font-bold text-slate-700">
                          Tidak ada unit yang sedang dipanggang di Bilik Oven
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Pindahkan unit dari tahap Dempul &amp; Epoxy untuk
                          memulai siklus oven.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Antrean Masuk Oven Berikutnya
                    </h3>
                    {preOvenUnits.length > 0 ? (
                      preOvenUnits.map((u) => (
                        <div
                          key={u.idOrder}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="bg-slate-900 text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded">
                              {u.noPolisi}
                            </span>
                            <span className="text-[10px] font-bold text-blue-700">
                              Siap Masuk Oven
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">
                            {u.merk}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              handleConfirmUpdateStage(
                                u,
                                4,
                                "Masuk Bilik Oven 01 untuk siklus pengecatan"
                              )
                            }
                            disabled={submittingProgress}
                            className="w-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold py-2 rounded-lg transition cursor-pointer"
                          >
                            Masukkan Unit ke Bilik Oven
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">
                        Belum ada unit di tahap Dempul &amp; Epoxy.
                      </p>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Buku Catatan Teknisi Bilik Oven
                    </h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {ovenLogs.map((log, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                        >
                          <p className="font-bold text-slate-800 text-[11px]">
                            {log.penulis} • {log.waktu}
                          </p>
                          <p className="text-slate-600 text-[11px]">{log.isi}</p>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={ovenNote}
                        onChange={(e) => setOvenNote(e.target.value)}
                        placeholder="Tulis catatan suhu / hasil semprot..."
                        className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!ovenNote.trim()) return;
                          setOvenLogs((prev) => [
                            {
                              waktu: new Intl.DateTimeFormat("id-ID", {
                                hour: "2-digit",
                                minute: "2-digit",
                              }).format(new Date()),
                              penulis: teknisiName,
                              isi: ovenNote.trim(),
                            },
                            ...prev,
                          ]);
                          setOvenNote("");
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 rounded-xl cursor-pointer"
                      >
                        Simpan Catatan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeMenu === "kerusakan" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <form
                  onSubmit={handleSubmitKerusakan}
                  className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
                >
                  <div className="border-b border-slate-100 pb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                      Formulir Kerusakan Tersembunyi (UC-08)
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      Formulir Pelaporan Kerusakan Baru (Add-on Damage)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Catat temuan kerusakan yang baru teridentifikasi saat
                      pembongkaran agar pelanggan dapat memberikan ACC digital.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Pilih Kendaraan Target (SPK Aktif) *
                    </label>
                    <select
                      value={targetOrderId}
                      onChange={(e) => setTargetOrderId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white text-slate-900 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="" className="bg-white text-slate-900">
                        -- Pilih Unit Aktif --
                      </option>
                      {antrean.map((u) => (
                        <option
                          key={u.idOrder}
                          value={u.idOrder}
                          className="bg-white text-slate-900"
                        >
                          {u.noPolisi} — {u.merk} (SPK: {u.noSPK})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Nama Komponen / Area Kerusakan *
                      </label>
                      <input
                        type="text"
                        value={namaKomponen}
                        onChange={(e) => setNamaKomponen(e.target.value)}
                        placeholder="Contoh: Braket Bumper Depan Kanan Patah"
                        className="w-full px-3.5 py-2.5 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Kategori Tindakan / Perbaikan
                      </label>
                      <input
                        type="text"
                        value={kategoriTindakan}
                        onChange={(e) => setKategoriTindakan(e.target.value)}
                        placeholder="Perbaikan Bodi Tambahan / Las Plastik"
                        className="w-full px-3.5 py-2.5 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Kronologi &amp; Analisis Teknis Lapangan *
                    </label>
                    <textarea
                      rows={3}
                      value={kronologi}
                      onChange={(e) => setKronologi(e.target.value)}
                      placeholder="Jelaskan kondisi fisik kerusakan tersembunyi dan urgensi perbaikannya..."
                      className="w-full p-3 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Estimasi Biaya Tambahan (Rp) *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={estimasiBiaya}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, "");
                          if (!digitsOnly) {
                            setEstimasiBiaya("");
                            return;
                          }
                          setEstimasiBiaya(
                            Number(digitsOnly).toLocaleString("id-ID")
                          );
                        }}
                        placeholder="150.000"
                        className="w-full px-3.5 py-2.5 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Tambahan Estimasi Waktu
                      </label>
                      <input
                        type="text"
                        value={tambahanWaktu}
                        onChange={(e) => setTambahanWaktu(e.target.value)}
                        placeholder="Masukkan Estimasi"
                        className="w-full px-3.5 py-2.5 text-xs bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Foto Bukti Fisik Kerusakan *
                    </label>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Camera className="w-6 h-6 text-blue-600 shrink-0" />
                        <div className="text-xs">
                          <p className="font-bold text-slate-800">
                            Unggah foto komponen rusak (Maks. 2 MB)
                          </p>
                          <p className="text-slate-500">
                            Foto akan langsung ditampilkan pada portal persetujuan
                            pelanggan.
                          </p>
                        </div>
                      </div>
                      <label className="px-3.5 py-2 bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold rounded-xl cursor-pointer transition shrink-0">
                        Pilih Foto
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {fotoPreview && (
                      <div className="relative w-44 rounded-xl overflow-hidden border border-slate-200">
                        <img
                          src={fotoPreview}
                          alt="Preview Kerusakan"
                          className="w-full h-28 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setFotoPreview("")}
                          className="absolute top-1.5 right-1.5 bg-slate-900/80 text-white p-1 rounded-full cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submittingDamage}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {submittingDamage
                          ? "Mengirim laporan..."
                          : "Kirim Laporan & Minta ACC Pelanggan"}
                      </span>
                    </button>
                  </div>
                </form>

                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 h-fit">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Status Pengajuan ACC Aktif
                  </h3>
                  {allDamageReports.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Belum ada laporan kerusakan tambahan pada antrean aktif.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {allDamageReports.map((item) => {
                        const statusLower = item.statusApproval.toLowerCase();
                        const isApproved =
                          statusLower === "approved" ||
                          statusLower === "disetujui";
                        const isRejected =
                          statusLower === "rejected" ||
                          statusLower === "ditolak";

                        return (
                          <div
                            key={item.idKerusakan}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-bold text-slate-900">
                                {item.noPolisi}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isApproved
                                    ? "bg-emerald-100 text-emerald-800"
                                    : isRejected
                                      ? "bg-rose-100 text-rose-800"
                                      : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {isApproved
                                  ? "DISETUJUI (ACC)"
                                  : isRejected
                                    ? "DITOLAK"
                                    : "MENUNGGU ACC"}
                              </span>
                            </div>
                            <p className="text-slate-700 font-medium line-clamp-2">
                              {item.deskripsi}
                            </p>
                            <p className="font-bold text-blue-700">
                              {formatRupiah(item.estimasiBiaya)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeMenu === "qc" && (
              <div className="space-y-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                        Stall Inspeksi Akhir • Quality Gate
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Inspeksi Akhir Kendaraan &amp; Validasi Siap Serah
                      </h2>
                    </div>
                    <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                      {riwayatSelesai.length} Unit Lolos QC
                    </span>
                  </div>

                  {qcReadyUnits.length === 0 ? (
                    <div className="py-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-1.5">
                      <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto" />
                      <p className="text-sm font-bold text-slate-800">
                        Belum Ada Unit Menunggu di Stall QC
                      </p>
                      <p className="text-xs text-slate-500">
                        Unit yang selesai tahap Poles &amp; Finishing akan muncul
                        di sini untuk rilis serah terima.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {qcReadyUnits.map((unit) => (
                        <div
                          key={unit.idOrder}
                          className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="bg-slate-900 text-white font-mono text-xs font-bold px-2.5 py-0.5 rounded">
                                {unit.noPolisi}
                              </span>
                              <span className="font-bold text-sm text-slate-900">
                                {unit.merk}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">
                              Status Saat Ini:{" "}
                              <strong>{unit.currentTahap}</strong> • SPK:{" "}
                              {unit.noSPK}
                            </p>
                          </div>

                          {unit.currentStep === 5 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleConfirmUpdateStage(
                                  unit,
                                  6,
                                  "Lulus QC 100% (Ketebalan cat, glossmeter & panel gap terverifikasi)"
                                )
                              }
                              disabled={submittingProgress}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                              <span>Lolos QC &amp; Rilis Unit ke Pelanggan</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {riwayatSelesai.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Riwayat Unit Lolos QC &amp; Siap Ambil
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {riwayatSelesai.map((item) => (
                        <div
                          key={item.idOrder}
                          className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-slate-900">
                              {item.noPolisi}
                            </span>
                            <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded">
                              LOLOS QC
                            </span>
                          </div>
                          <p className="font-bold text-slate-800">{item.merk}</p>
                          <p className="text-[11px] text-slate-500">
                            SPK: {item.noSPK} • {formatWaktu(item.waktuSelesai)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        <footer className="bg-white border-t border-slate-200 py-3.5 px-4 sm:px-6 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Bengkel Cat Mobil &amp; Body Repair AUTO-D Waru, Sidoarjo.</p>
          <p className="text-[10px] text-slate-400">
            Workshop Floor Operations • Teknisi Portal
          </p>
        </footer>
      </div>

      {updateModalUnit && updateModalUnit.nextStage && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-bold text-blue-600 uppercase">
                  Pembaruan Status Progres (UC-07)
                </p>
                <h3 className="text-base font-bold text-slate-900">
                  {updateModalUnit.noPolisi} • {updateModalUnit.merk}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setUpdateModalUnit(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Tahap Saat Ini:</span>
                <span className="font-bold text-slate-800">
                  {updateModalUnit.currentStep}. {updateModalUnit.currentTahap}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Tahap Berikutnya:</span>
                <span className="font-bold text-blue-700">
                  {updateModalUnit.nextStage.step}.{" "}
                  {updateModalUnit.nextStage.tahapLabel} (
                  {updateModalUnit.nextStage.persentase}%)
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Catatan Teknis Pengerjaan (Opsional)
              </label>
              <textarea
                rows={2}
                value={catatanProgress}
                onChange={(e) => setCatatanProgress(e.target.value)}
                placeholder="Contoh: Aplikasi epoxy primer selesai, siap masuk bilik oven"
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUpdateModalUnit(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={submittingProgress}
                onClick={() =>
                  handleConfirmUpdateStage(
                    updateModalUnit,
                    updateModalUnit.nextStage!.step,
                    catatanProgress
                  )
                }
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                {submittingProgress
                  ? "Menyimpan..."
                  : "Simpan & Sinkronkan ke Pelanggan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}