"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Clock,
  AlertTriangle,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  Phone,
  ShieldCheck,
  Download,
  MapPin,
  QrCode,
  Image as ImageIcon,
  User,
  Car,
  Wrench,
} from "lucide-react";

interface ProgressDbItem {
  idProgres: string;
  tahap: string;
  persetujuan: number;
  waktuUpdate: string;
}

interface PanelDbItem {
  idPanel: string;
  namaPanel: string;
  jenisTindakan: string;
  biayaEstimasi: number;
}

interface KerusakanDbItem {
  idKerusakan: string;
  deskripsi: string;
  fotoBukti: string | null;
  estimasiBiaya: number;
  statusApproval: string;
}

interface DokumentasiEntry {
  label: string;
  url: string;
}

interface LacakApiResponse {
  source?: string;
  message?: string;
  kendaraan?: {
    idKendaraan: string;
    noPolisi: string;
    merk: string;
    warna: string;
    catatanKondisi: string | null;
    fotoKondisi: string | null;
    dokumentasiKondisi: unknown;
    namaPelanggan: string;
    noWhatsApp: string;
  };
  order?: {
    idOrder: string;
    tanggalMasuk: string;
    targetSelesai: string | null;
    statusOrder: string;
    totalEstimasi: number | null;
    spkDigital: {
      noSPK: string;
      serviceAdvisor: string;
    } | null;
    panelPerbaikan: PanelDbItem[];
    kerusakanTambahan: KerusakanDbItem[];
    progressServis: ProgressDbItem[];
  } | null;
}

const ALUR_TAHAPAN_CAT = [
  { step: 1, title: "Penerimaan & Cek Kerusakan" },
  { step: 2, title: "Ketok Magic / Tarik Body" },
  { step: 3, title: "Dempul / Epoxy" },
  { step: 4, title: "Amplas (Penggosokan)" },
  { step: 5, title: "Pembungkusan Kertas (Masking)" },
  { step: 6, title: "Penyemprotan Cat" },
  { step: 7, title: "Penyemprotan Pernis" },
  { step: 8, title: "Pemolesan Compound" },
  { step: 9, title: "Pemolesan Kit" },
  { step: 10, title: "Selesai & Siap Diambil" },
];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatTanggal(
  dateStr: string | null | undefined,
  fallback: string
): string {
  if (!dateStr) return fallback;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function isValidImageSrc(val: unknown): val is string {
  if (typeof val !== "string") return false;
  const trimmed = val.trim();
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

function parseJsonIfString(input: unknown): unknown {
  if (typeof input !== "string") return input;
  const trimmed = input.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return input;
  try {
    return JSON.parse(trimmed);
  } catch {
    return input;
  }
}

function extractDokumentasiMasuk(
  fotoKondisi: string | null | undefined,
  dokumentasiKondisi: unknown
): DokumentasiEntry[] {
  const results: DokumentasiEntry[] = [];
  const parsedDoc = parseJsonIfString(dokumentasiKondisi);

  if (Array.isArray(parsedDoc)) {
    parsedDoc.forEach((item, idx) => {
      if (typeof item === "string" && isValidImageSrc(item)) {
        results.push({ label: `Kondisi Masuk ${idx + 1}`, url: item });
      } else if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const rawUrl = record.url ?? record.foto ?? record.src ?? record.image;
        const rawLabel =
          record.label ??
          record.judul ??
          record.keterangan ??
          `Kondisi Masuk ${idx + 1}`;
        if (isValidImageSrc(rawUrl)) {
          results.push({
            label: String(rawLabel),
            url: rawUrl,
          });
        }
      }
    });
  } else if (parsedDoc && typeof parsedDoc === "object") {
    Object.entries(parsedDoc as Record<string, unknown>).forEach(
      ([key, val], idx) => {
        if (isValidImageSrc(val)) {
          results.push({
            label: key || `Kondisi Masuk ${idx + 1}`,
            url: val,
          });
        }
      }
    );
  }

  if (
    isValidImageSrc(fotoKondisi) &&
    !results.some((r) => r.url === fotoKondisi)
  ) {
    results.unshift({
      label: "Foto Kondisi Awal Kendaraan",
      url: fotoKondisi,
    });
  }

  return results;
}

function extractFotoKerusakanTambahan(
  fotoBukti: string | null | undefined
): string[] {
  if (!fotoBukti || typeof fotoBukti !== "string") return [];
  const parsed = parseJsonIfString(fotoBukti);
  if (Array.isArray(parsed)) {
    return parsed.filter((item): item is string => isValidImageSrc(item)).slice(0, 3);
  }
  const parts = fotoBukti
    .split(/[|,\n]/)
    .map((s) => s.trim())
    .filter((s) => isValidImageSrc(s));
  return parts.slice(0, 3);
}

function resolveCatStageNumber(
  latestStageText: string,
  latestPersetujuan: number | undefined,
  hasOrder: boolean
): number {
  if (!hasOrder) return 1;
  const text = latestStageText.toLowerCase();

  if (
    text.includes("selesai") ||
    text.includes("siap ambil") ||
    text.includes("siap diambil") ||
    text.includes("bayar") ||
    text.includes("st-06")
  ) {
    return 10;
  }
  if (text.includes("kit")) {
    return 9;
  }
  if (text.includes("compound") || text.includes("poles")) {
    return 8;
  }
  if (text.includes("pernis") || text.includes("clear")) {
    return 7;
  }
  if (
    text.includes("penyemprotan cat") ||
    text.includes("cat") ||
    text.includes("oven") ||
    text.includes("body & cat") ||
    text.includes("st-04")
  ) {
    return 6;
  }
  if (
    text.includes("pembungkusan") ||
    text.includes("kertas") ||
    text.includes("masking")
  ) {
    return 5;
  }
  if (text.includes("amplas") || text.includes("gosok")) {
    return 4;
  }
  if (
    text.includes("dempul") ||
    text.includes("epoxy") ||
    text.includes("perbaikan mesin") ||
    text.includes("st-03")
  ) {
    return 3;
  }
  if (
    text.includes("ketok") ||
    text.includes("tarik") ||
    text.includes("pemeriksaan") ||
    text.includes("st-02")
  ) {
    return 2;
  }
  if (
    text.includes("datang") ||
    text.includes("cek") ||
    text.includes("antre") ||
    text.includes("spk") ||
    text.includes("st-01")
  ) {
    return 1;
  }

  if (typeof latestPersetujuan === "number") {
    if (latestPersetujuan >= 100) return 10;
    if (latestPersetujuan >= 90) return 9;
    if (latestPersetujuan >= 80) return 8;
    if (latestPersetujuan >= 70) return 7;
    if (latestPersetujuan >= 60) return 6;
    if (latestPersetujuan >= 50) return 5;
    if (latestPersetujuan >= 40) return 4;
    if (latestPersetujuan >= 30) return 3;
    if (latestPersetujuan >= 20) return 2;
  }

  return 1;
}

function DetailPelacakanContent() {
  const searchParams = useSearchParams();
  const plat = (searchParams.get("plat") || "W 1234 AB").trim();

  const [statusPersetujuan, setStatusPersetujuan] = useState<
    "pending" | "disetujui" | "ditolak"
  >("pending");
  const [dbData, setDbData] = useState<LacakApiResponse | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [lastSyncedStage, setLastSyncedStage] = useState<string>("");

  const loadFromDatabase = useCallback(
    async (silent = false) => {
      try {
        const res = await fetch(
          `/api/admin/lacak?plat=${encodeURIComponent(plat)}`,
          {
            cache: "no-store",
          }
        );
        const json: LacakApiResponse = await res.json();

        if (!res.ok) {
          if (!silent) {
            setErrorNotice(
              json.message || `Data kendaraan dengan plat "${plat}" tidak ditemukan.`
            );
          }
          return;
        }

        setErrorNotice(null);

        const nextLatestTahap =
          json.order?.progressServis?.[0]?.tahap ||
          json.order?.statusOrder ||
          "";

        if (
          silent &&
          lastSyncedStage &&
          nextLatestTahap &&
          lastSyncedStage !== nextLatestTahap
        ) {
          setInfoNotice(
            `Progres unit ${json.kendaraan?.noPolisi || plat} diperbarui ke: ${nextLatestTahap}`
          );
        }

        if (nextLatestTahap) {
          setLastSyncedStage(nextLatestTahap);
        }

        setDbData(json);

        const addOn = json.order?.kerusakanTambahan?.[0];
        if (addOn?.statusApproval) {
          const approvalLower = addOn.statusApproval.toLowerCase();
          if (approvalLower === "approved" || approvalLower === "disetujui") {
            setStatusPersetujuan("disetujui");
          } else if (
            approvalLower === "rejected" ||
            approvalLower === "ditolak"
          ) {
            setStatusPersetujuan("ditolak");
          } else {
            setStatusPersetujuan("pending");
          }
        }
      } catch {
        if (!silent) {
          setErrorNotice("Gagal memuat data pelacakan dari server.");
        }
      }
    },
    [plat, lastSyncedStage]
  );

  useEffect(() => {
    loadFromDatabase(false);

    const intervalId = window.setInterval(() => {
      loadFromDatabase(true);
    }, 5000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadFromDatabase(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadFromDatabase]);

  const handleUpdatePersetujuan = async (
    nextStatus: "disetujui" | "ditolak"
  ) => {
    setStatusPersetujuan(nextStatus);
    const addOnId = dbData?.order?.kerusakanTambahan?.[0]?.idKerusakan;
    if (!addOnId) return;

    try {
      await fetch("/api/lacak/approval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idKerusakan: addOnId,
          statusApproval: nextStatus === "disetujui" ? "approved" : "rejected",
        }),
      });
      await loadFromDatabase(true);
    } catch {
      // Abaikan error jaringan non-blocking
    }
  };

  const namaPelanggan = dbData?.kendaraan?.namaPelanggan || "Pelanggan Bengkel";
  const noTelepon = dbData?.kendaraan?.noWhatsApp || "-";
  const noPolisi = dbData?.kendaraan?.noPolisi || plat;
  const kendaraanMerk = dbData?.kendaraan?.merk || "Kendaraan Pelanggan";
  const kendaraanWarna = dbData?.kendaraan?.warna || "-";
  const serviceAdvisor =
    dbData?.order?.spkDigital?.serviceAdvisor || "Admin Bengkel";
  const noSpk = dbData?.order?.spkDigital?.noSPK || "-";
  const targetSelesaiLabel = formatTanggal(
    dbData?.order?.targetSelesai,
    "Menunggu jadwal estimasi"
  );
  const tanggalMasukLabel = formatTanggal(dbData?.order?.tanggalMasuk, "-");

  const ringkasanMasalah =
    dbData?.order?.panelPerbaikan && dbData.order.panelPerbaikan.length > 0
      ? dbData.order.panelPerbaikan
          .map((p) => `${p.namaPanel} (${p.jenisTindakan})`)
          .join(", ")
      : dbData?.kendaraan?.catatanKondisi || "Pemeriksaan & perbaikan bodi";

  const latestProgressItem = dbData?.order?.progressServis?.[0];
  const latestStageText =
    latestProgressItem?.tahap || dbData?.order?.statusOrder || "";

  const currentStageNum = resolveCatStageNumber(
    latestStageText,
    latestProgressItem?.persetujuan,
    Boolean(dbData?.order)
  );

  const activeStageTitle =
    ALUR_TAHAPAN_CAT.find((item) => item.step === currentStageNum)?.title ||
    ALUR_TAHAPAN_CAT[0].title;

  const isSiapDiambil =
    currentStageNum === 10 ||
    (dbData?.order?.statusOrder || "").toLowerCase().includes("siap") ||
    (dbData?.order?.statusOrder || "").toLowerCase().includes("selesai");

  const dokumentasiMasukList = extractDokumentasiMasuk(
    dbData?.kendaraan?.fotoKondisi,
    dbData?.kendaraan?.dokumentasiKondisi
  );

  const progressList = dbData?.order?.progressServis || [];
  const kerusakanTambahanList = dbData?.order?.kerusakanTambahan || [];
  const addOnItem = kerusakanTambahanList[0];
  const adaKerusakanTambahan = kerusakanTambahanList.length > 0;

  const fotoKerusakanKetigaSlot = extractFotoKerusakanTambahan(
    addOnItem?.fotoBukti
  );

  const biayaTambahanDb =
    typeof addOnItem?.estimasiBiaya === "number" && addOnItem.estimasiBiaya > 0
      ? addOnItem.estimasiBiaya
      : 0;

  const subtotalSpkAwal =
    typeof dbData?.order?.totalEstimasi === "number" &&
    dbData.order.totalEstimasi > 0
      ? dbData.order.totalEstimasi
      : 0;
  const biayaPenyesuaianSelesai =
    statusPersetujuan === "disetujui" ? biayaTambahanDb : 0;
  const totalAkhirTagihan = subtotalSpkAwal + biayaPenyesuaianSelesai;

  const waHref =
    noTelepon && noTelepon !== "-"
      ? `https://wa.me/${noTelepon.replace(/\D/g, "")}`
      : "https://wa.me/6281234567890";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Header Atas */}
      <header className="bg-white border-b border-slate-200 px-3 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-2 shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            className="bg-slate-100 hover:bg-slate-200 px-2.5 sm:px-3 py-2 rounded-lg text-slate-700 transition text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Kembali ke Cari Unit</span>
          </Link>
          <div className="min-w-0">
            <h1 className="font-bold text-slate-800 text-xs sm:text-base leading-tight truncate">
              AUTO-D TRACK
            </h1>
            <p className="text-[9px] sm:text-xs text-slate-500 truncate">
              PORTAL PELACAKAN PROGRES SERVIS • WARU, SIDOARJO
            </p>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="hidden sm:flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow transition whitespace-nowrap shrink-0"
        >
          <Phone className="w-3.5 h-3.5" /> WhatsApp Advisor
        </a>
      </header>

      {errorNotice && (
        <div className="max-w-6xl w-full mx-auto px-3 sm:px-4 pt-4">
          <div className="bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold px-4 py-3 rounded-xl flex items-center justify-between gap-2">
            <span>{errorNotice}</span>
            <button
              type="button"
              onClick={() => setErrorNotice(null)}
              className="text-rose-700 hover:underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {infoNotice && (
        <div className="max-w-6xl w-full mx-auto px-3 sm:px-4 pt-4">
          <div className="bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold px-4 py-3 rounded-xl flex items-center justify-between gap-2">
            <span>{infoNotice}</span>
            <button
              type="button"
              onClick={() => setInfoNotice(null)}
              className="text-blue-700 hover:underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Konten Utama */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* 1. IDENTITAS PELANGGAN, PLAT & MASALAH */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="bg-slate-900 text-white font-mono text-xs sm:text-sm px-3 py-1 rounded-lg font-bold">
                  {noPolisi}
                </span>
                <h2 className="text-base sm:text-xl font-bold text-slate-900">
                  {kendaraanMerk}
                </h2>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    isSiapDiambil
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {isSiapDiambil ? "Siap Diambil" : "Dalam Pengerjaan"}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Warna: {kendaraanWarna}
                {noSpk !== "-" ? ` • No. SPK: ${noSpk}` : ""}
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1 self-stretch sm:self-auto">
              <p className="text-slate-500 text-[10px] sm:text-xs">
                Target Selesai Estimasi:
              </p>
              <p className="font-bold text-slate-800 flex items-center gap-1.5 text-xs sm:text-sm">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />{" "}
                {targetSelesaiLabel}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex items-start gap-2.5">
              <User className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Nama Pelanggan
                </p>
                <p className="font-bold text-slate-800 truncate">
                  {namaPelanggan}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Nomor Telepon / WhatsApp
                </p>
                <p className="font-bold text-slate-800 truncate">{noTelepon}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex items-start gap-2.5">
              <Car className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Masalah / Lingkup Perbaikan
                </p>
                <p className="font-semibold text-slate-800">
                  {ringkasanMasalah}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-2 text-xs text-slate-600 gap-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span>
                Service Advisor:{" "}
                <strong className="text-slate-800">{serviceAdvisor}</strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Tanggal Masuk:{" "}
              <strong className="text-slate-700">{tanggalMasukLabel}</strong>
            </span>
          </div>
        </section>

        {/* 2. ALUR TAHAPAN PENGERJAAN CAT */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6 flex-wrap">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Alur Tahapan Pengerjaan Cat
              </h3>
              <p className="text-[11px] text-slate-500">
                Urutan proses pengecatan &amp; bodi bengkel dari penerimaan hingga
                siap diambil.
              </p>
            </div>
            <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full">
              Tahap {currentStageNum} / 10 • {activeStageTitle}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {ALUR_TAHAPAN_CAT.map((st) => {
              const isDone = st.step < currentStageNum;
              const isCurrent = st.step === currentStageNum;
              return (
                <div
                  key={st.step}
                  className={`p-3 rounded-xl text-center space-y-1 border ${
                    isCurrent
                      ? "bg-amber-50 border-2 border-amber-400 shadow-sm"
                      : isDone
                        ? "bg-blue-50/70 border-blue-200"
                        : "bg-slate-50 border-slate-200 opacity-60"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center mx-auto text-[10px] font-bold ${
                      isCurrent
                        ? "bg-amber-500 text-white animate-pulse"
                        : isDone
                          ? "bg-blue-600 text-white"
                          : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isDone ? "✓" : st.step}
                  </div>
                  <h4
                    className={`text-[11px] font-bold leading-tight ${
                      isCurrent
                        ? "text-slate-900"
                        : isDone
                          ? "text-slate-800"
                          : "text-slate-600"
                    }`}
                  >
                    {st.step}. {st.title}
                  </h4>
                  <p
                    className={`text-[9px] ${
                      isCurrent
                        ? "text-amber-700 font-semibold"
                        : isDone
                          ? "text-slate-500"
                          : "text-slate-400"
                    }`}
                  >
                    {isDone
                      ? "Selesai"
                      : isCurrent
                        ? "Dikerjakan"
                        : "Menunggu"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. DOKUMENTASI VISUAL KONDISI MASUK (OLEH ADMINISTRASI) */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Dokumentasi Visual Kondisi Masuk (Oleh Administrasi)
            </h3>
            <p className="text-xs text-slate-500">
              Catatan kondisi awal: {dbData?.kendaraan?.catatanKondisi || "-"}
            </p>
          </div>

          {dokumentasiMasukList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {dokumentasiMasukList.map((doc, idx) => (
                <div
                  key={`${doc.label}-${idx}`}
                  className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2"
                >
                  <img
                    src={doc.url}
                    alt={doc.label}
                    className="h-32 w-full object-cover rounded-lg bg-slate-200"
                  />
                  <p className="text-xs font-bold text-slate-800">{doc.label}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl p-5 border border-dashed border-slate-200 text-center text-xs text-slate-500 space-y-1">
              <ImageIcon className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="font-semibold text-slate-700">
                Belum ada foto dokumentasi kondisi masuk dari administrasi
              </p>
              <p className="text-[11px]">
                Foto kondisi kendaraan saat diterima akan tampil di bagian ini.
              </p>
            </div>
          )}
        </section>

        {/* 4 & 5. CARD TERPADU: DOKUMENTASI PEKERJAAN TERKINI & LAPORAN TEMUAN KERUSAKAN (OLEH TEKNISI LAPANGAN) */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                <Wrench className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Dokumentasi Pekerjaan Terkini &amp; Laporan Temuan Kerusakan
                  (Oleh Teknisi Lapangan)
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Keterangan progres pengerjaan dan catatan temuan kerusakan dari
                teknisi lapangan.
              </p>
            </div>

            <span
              className={`text-[11px] font-bold px-3 py-1 rounded-full self-start sm:self-auto ${
                adaKerusakanTambahan
                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}
            >
              {adaKerusakanTambahan
                ? "Ada Temuan Kerusakan Tambahan"
                : "Tidak Ada Kerusakan Tambahan"}
            </span>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-xs sm:text-sm">
              Dokumentasi Progres Pekerjaan
            </h4>

            {progressList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {progressList.slice(0, 3).map((prog, idx) => (
                  <div
                    key={prog.idProgres}
                    className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2"
                  >
                    <div className="h-28 sm:h-32 bg-slate-200 rounded-lg flex flex-col items-center justify-center text-xs text-slate-600 font-mono px-2 text-center">
                      <span>[Log Progres #{idx + 1}]</span>
                      <span className="text-[11px] font-sans font-semibold mt-1">
                        {prog.persetujuan}% Selesai
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800">
                      {prog.tahap}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatTanggal(prog.waktuUpdate, "-")}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                  <div className="h-28 sm:h-32 bg-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-500 font-mono">
                    [Foto 1]
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    Menunggu dokumentasi teknisi lapangan
                  </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                  <div className="h-28 sm:h-32 bg-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-500 font-mono">
                    [Foto 2]
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    Pembaruan tahap pengerjaan
                  </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                  <div className="h-28 sm:h-32 bg-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-500 font-mono">
                    [Foto 3]
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    Inspeksi &amp; penyelesaian unit
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Keterangan Laporan Temuan Kerusakan (Hanya menampilkan 3 foto bukti bila ada temuan kerusakan) */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="font-bold text-slate-800 text-xs sm:text-sm">
                Keterangan Laporan Temuan Kerusakan
              </h4>
              {adaKerusakanTambahan && statusPersetujuan === "pending" && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  Menunggu Konfirmasi Pelanggan
                </span>
              )}
            </div>

            {adaKerusakanTambahan && addOnItem ? (
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    Keterangan Laporan Kerusakan
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    {addOnItem.deskripsi}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  {[0, 1, 2].map((slotIndex) => {
                    const fotoUrl = fotoKerusakanKetigaSlot[slotIndex] || null;
                    return (
                      <div
                        key={`temuan-slot-${slotIndex}`}
                        className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2"
                      >
                        {fotoUrl ? (
                          <img
                            src={fotoUrl}
                            alt={`Bukti Temuan Kerusakan ${slotIndex + 1}`}
                            className="h-32 w-full object-cover rounded-lg bg-slate-200"
                          />
                        ) : (
                          <div className="h-32 bg-slate-200/80 rounded-lg flex flex-col items-center justify-center text-xs text-slate-500 font-mono gap-1">
                            <ImageIcon className="w-5 h-5 text-slate-400" />
                            <span>[Foto Temuan {slotIndex + 1}]</span>
                          </div>
                        )}
                        <p className="text-xs font-bold text-slate-800">
                          Bukti Kerusakan #{slotIndex + 1}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {statusPersetujuan === "ditolak"
                        ? "Biaya Tambahan"
                        : "Estimasi Tambahan Komponen"}
                    </span>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-xl sm:text-2xl font-extrabold text-slate-900">
                        {statusPersetujuan === "ditolak"
                          ? "Rp 0"
                          : formatRupiah(biayaTambahanDb)}
                      </span>
                      <span className="text-[11px] sm:text-xs font-medium text-slate-600">
                        {statusPersetujuan === "ditolak"
                          ? "(Sesuai SPK Awal)"
                          : "(Estimasi Temuan Teknisi)"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch gap-2 w-full sm:w-auto">
                    {statusPersetujuan === "pending" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleUpdatePersetujuan("ditolak")}
                          className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition shadow-sm text-center cursor-pointer"
                        >
                          Tolak (Sesuai SPK Awal)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdatePersetujuan("disetujui")}
                          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow transition text-center cursor-pointer"
                        >
                          Setujui Perbaikan (ADD)
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                        <div
                          className={`w-full sm:w-auto text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 ${
                            statusPersetujuan === "disetujui"
                              ? "bg-blue-600 text-white shadow"
                              : "bg-slate-800 text-white shadow"
                          }`}
                        >
                          {statusPersetujuan === "disetujui" ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0" />
                          )}
                          <span>
                            {statusPersetujuan === "disetujui"
                              ? "Perbaikan Disetujui (ACC)"
                              : "Dilanjutkan Sesuai SPK Awal"}
                          </span>
                        </div>

                        {statusPersetujuan === "disetujui" && (
                          <button
                            type="button"
                            onClick={() =>
                              setInfoNotice(
                                `Lembar persetujuan digital SPK ${noSpk} siap diunduh dari Front Office.`
                              )
                            }
                            className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> Unduh PDF
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs text-slate-600">
                Tidak ada keterangan laporan kerusakan dari teknisi lapangan.
              </div>
            )}
          </div>
        </section>

        {/* Ringkasan E-Warranty & Tagihan saat Unit Siap Diambil */}
        {isSiapDiambil && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />{" "}
                  Sertifikat Elektronik Garansi Cat (E-Warranty)
                </h4>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-md">
                  GARANSI 6 BULAN AKTIF
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400">
                    NO. REGISTRASI GARANSI:
                  </p>
                  <p className="font-mono font-bold text-slate-800 text-sm">
                    {noSpk !== "-" ? `E-WAR/${noSpk}` : "E-WAR/AUTO-D"}
                  </p>
                  <p className="text-[11px] text-slate-600 leading-relaxed pt-1">
                    Menjamin kilap cat, ketahanan anti-retak, dan kesesuaian warna
                    sesuai standar bengkel.
                  </p>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-300 shrink-0 text-center">
                  <QrCode className="w-16 h-16 text-slate-800 mx-auto" />
                  <span className="text-[9px] text-slate-400 font-mono">
                    SCAN VALIDASI
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-bold text-slate-900 text-sm">
                  Rincian Tagihan &amp; Pengambilan Unit
                </h4>
                <span className="text-[10px] bg-emerald-600 text-white font-bold px-3 py-1 rounded-md">
                  SIAP DIAMBIL
                </span>
              </div>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Subtotal SPK Awal</span>
                  <span className="font-semibold text-slate-800">
                    {formatRupiah(subtotalSpkAwal)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Penyesuaian Kerusakan Disetujui (ACC)</span>
                  <span className="font-semibold text-slate-800">
                    {formatRupiah(biayaPenyesuaianSelesai)}
                  </span>
                </div>
              </div>
              <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                    TOTAL AKHIR TAGIHAN
                  </p>
                  <p className="text-xs text-emerald-400 font-medium">
                    Unit Siap Serah Terima
                  </p>
                </div>
                <p className="text-2xl font-extrabold">
                  {formatRupiah(totalAkhirTagihan)}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setInfoNotice(
                      `E-Kwitansi untuk SPK ${noSpk} siap diambil di Front Office.`
                    )
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Unduh E-Kwitansi
                </button>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-2 text-center"
                >
                  <MapPin className="w-4 h-4 text-rose-500" /> Rute Bengkel
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Bantuan WhatsApp */}
        <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="text-center sm:text-left">
            <h5 className="font-bold text-emerald-900 text-xs sm:text-sm">
              Butuh penjelasan teknis lebih lanjut?
            </h5>
            <p className="text-[11px] sm:text-xs text-emerald-700">
              Service Advisor {serviceAdvisor} siap membantu Anda.
            </p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow transition shrink-0"
          >
            <Phone className="w-4 h-4" /> Hubungi via WhatsApp
          </a>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6 text-center text-[11px] sm:text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© 2026 Bengkel Cat Mobil &amp; Body Repair AUTO-D Waru, Sidoarjo.</p>
        <p className="text-[10px] text-slate-400 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Sistem
          Pelacakan Operasional v1.0
        </p>
      </footer>
    </div>
  );
}

export default function DetailPelacakanPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">
          Memuat data pelacakan...
        </div>
      }
    >
      <DetailPelacakanContent />
    </Suspense>
  );
}