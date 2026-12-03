"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  CarFront,
  ClipboardList,
  Plus,
  Trash2,
  ShieldCheck,
  Wallet,
  Upload,
  CheckCircle2,
  ExternalLink,
  Camera,
  Video,
  Eye,
  X,
  PlayCircle,
  Check,
  UserCheck,
  Users,
  ArrowUpRight,
  Calendar,
  Clock,
  Wrench,
} from "lucide-react";

const MAX_IMAGES = 6;
const MAX_VIDEOS = 2;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

const panelTemplates = [
  {
    nama: "Bumper Depan",
    material: "Plastik ABS",
    tindakan: "Ketok Ringan + Cat Oven",
    biayaDefault: 350000,
    durasiDefault: 1.5,
  },
  {
    nama: "Pintu Depan Kiri",
    material: "Plat Baja",
    tindakan: "Dempul + Epoxy + Cat Oven",
    biayaDefault: 450000,
    durasiDefault: 2,
  },
  {
    nama: "Fender Kanan Depan",
    material: "Plat Baja",
    tindakan: "Poles + Touch-up",
    biayaDefault: 150000,
    durasiDefault: 0.5,
  },
  {
    nama: "Kap Mesin",
    material: "Plat Baja",
    tindakan: "Perataan + Cat",
    biayaDefault: 650000,
    durasiDefault: 2.5,
  },
  {
    nama: "Atap Kendaraan",
    material: "Plat Baja",
    tindakan: "Pengecatan Ulang",
    biayaDefault: 850000,
    durasiDefault: 3,
  },
];

interface ExistingCustomerRow {
  id: string;
  idKendaraan: string;
  nama: string;
  whatsapp: string;
  kendaraan: string;
  plat: string;
  warna: string;
  totalServis: number;
  servisAktif?: number;
}

interface MediaItem {
  id: string;
  kind: "image" | "video";
  name: string;
  url: string;
}

interface DraftPanelCard {
  id: string;
  nama: string;
  material: string;
  tindakan: string;
  biaya: string;
  durasi: string;
}

interface SelectedPanel {
  id: string;
  nama: string;
  material: string;
  tindakan: string;
  biaya: number;
  durasi: number;
}

interface CreatedSpkResponse {
  noSPK: string;
  noPolisi: string;
  statusOrder: string;
  totalEstimasi: number;
}

function getTodayDateInput(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCurrentTimeInput(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function createDraftCard(indexOffset = 0): DraftPanelCard {
  const tpl = panelTemplates[indexOffset % panelTemplates.length];
  return {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nama: tpl.nama,
    material: tpl.material,
    tindakan: tpl.tindakan,
    biaya: String(tpl.biayaDefault),
    durasi: String(tpl.durasiDefault),
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Gagal membaca file."));
    };
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
}

function RegistrasiPelangganLamaContent() {
  const searchParams = useSearchParams();
  const initialPlatQuery = searchParams.get("plat") || "";
  const formSectionRef = useRef<HTMLDivElement | null>(null);

  const [cariKeyword, setCariKeyword] = useState(initialPlatQuery);
  const [daftarLama, setDaftarLama] = useState<ExistingCustomerRow[]>([]);
  const [metaStats, setMetaStats] = useState({
    totalPelanggan: 0,
    totalUnit: 0,
    totalRepeat: 0,
  });
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  const [nama, setNama] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [plat, setPlat] = useState("");
  const [kendaraan, setKendaraan] = useState("");
  const [warna, setWarna] = useState("");
  const [tanggalMasuk, setTanggalMasuk] = useState<string>(() =>
    getTodayDateInput()
  );
  const [jamMasuk, setJamMasuk] = useState<string>(() => getCurrentTimeInput());
  const [keteranganKerusakan, setKeteranganKerusakan] = useState("");
  const [pembayaran, setPembayaran] = useState("Umum / Mandiri");
  const [catatan, setCatatan] = useState("");

  const [images, setImages] = useState<MediaItem[]>([]);
  const [videos, setVideos] = useState<MediaItem[]>([]);
  const [popupMedia, setPopupMedia] = useState<MediaItem | null>(null);

  const [draftCards, setDraftCards] = useState<DraftPanelCard[]>([]);
  const [panelTerpilih, setPanelTerpilih] = useState<SelectedPanel[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdSpk, setCreatedSpk] = useState<CreatedSpkResponse | null>(null);

  const applyExistingRow = useCallback(
    (row: ExistingCustomerRow, shouldScroll = false) => {
      setSelectedUnitId(row.idKendaraan);
      setNama(row.nama);
      setWhatsapp(row.whatsapp);
      setPlat(row.plat);
      setKendaraan(row.kendaraan);
      setWarna(row.warna === "-" ? "" : row.warna);
      setErrorMsg(null);

      if (shouldScroll && formSectionRef.current) {
        formSectionRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    },
    []
  );

  const fetchExistingUnits = useCallback(
    async (autoSelectPlat?: string) => {
      try {
        const res = await fetch("/api/admin/pelanggan", { cache: "no-store" });
        const payload = await res.json();
        if (res.ok && Array.isArray(payload.data)) {
          const validRows = (payload.data as ExistingCustomerRow[]).filter(
            (item) => item.plat && item.plat !== "-"
          );
          setDaftarLama(validRows);
          if (payload.meta) {
            setMetaStats({
              totalPelanggan: payload.meta.totalPelanggan ?? validRows.length,
              totalUnit: payload.meta.totalUnit ?? validRows.length,
              totalRepeat:
                payload.meta.totalRepeat ??
                validRows.filter((v) => v.totalServis > 1).length,
            });
          } else {
            setMetaStats({
              totalPelanggan: validRows.length,
              totalUnit: validRows.length,
              totalRepeat: validRows.filter((v) => v.totalServis > 1).length,
            });
          }

          if (autoSelectPlat) {
            const matched = validRows.find(
              (r) =>
                r.plat.toLowerCase() === autoSelectPlat.trim().toLowerCase()
            );
            if (matched) {
              applyExistingRow(matched, false);
            }
          }
        }
      } catch {
        // Abaikan jika gagal memuat
      }
    },
    [applyExistingRow]
  );

  useEffect(() => {
    fetchExistingUnits(initialPlatQuery);
  }, [fetchExistingUnits, initialPlatQuery]);

  const filteredUnits = daftarLama.filter((item) => {
    const q = cariKeyword.trim().toLowerCase();
    if (!q) return true;
    return (
      item.nama.toLowerCase().includes(q) ||
      item.whatsapp.toLowerCase().includes(q) ||
      item.plat.toLowerCase().includes(q) ||
      item.kendaraan.toLowerCase().includes(q)
    );
  });

  // Maksimal 5 card pelanggan + 1 card ringkasan total pelanggan lama di posisi ke-6
  const visibleCustomerCards = filteredUnits.slice(0, 5);

  const total = panelTerpilih.reduce((sum, p) => sum + p.biaya, 0);
  const durasi = panelTerpilih.reduce((sum, p) => sum + p.durasi, 0);

  const mediaValid = images.length >= 1 || videos.length >= 1;

  const isFormValid =
    Boolean(nama.trim()) &&
    Boolean(whatsapp.trim()) &&
    Boolean(plat.trim()) &&
    Boolean(kendaraan.trim()) &&
    Boolean(tanggalMasuk.trim()) &&
    Boolean(jamMasuk.trim()) &&
    panelTerpilih.length > 0 &&
    mediaValid;

  const handleImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setErrorMsg(null);

    const slots = MAX_IMAGES - images.length;
    if (slots <= 0) {
      setErrorMsg(`Maksimal ${MAX_IMAGES} foto kondisi masuk.`);
      return;
    }

    const added: MediaItem[] = [];
    for (const file of files.slice(0, slots)) {
      if (file.size > MAX_IMAGE_BYTES) {
        setErrorMsg(`Foto "${file.name}" melebihi batas 2 MB.`);
        continue;
      }
      const url = await readFileAsDataUrl(file);
      added.push({
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: "image",
        name: file.name,
        url,
      });
    }
    if (added.length) setImages((prev) => [...prev, ...added]);
  };

  const handleVideosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setErrorMsg(null);

    const slots = MAX_VIDEOS - videos.length;
    if (slots <= 0) {
      setErrorMsg(`Maksimal ${MAX_VIDEOS} video kondisi masuk.`);
      return;
    }

    const added: MediaItem[] = [];
    for (const file of files.slice(0, slots)) {
      if (file.size > MAX_VIDEO_BYTES) {
        setErrorMsg(`Video "${file.name}" melebihi batas 50 MB.`);
        continue;
      }
      const url = await readFileAsDataUrl(file);
      added.push({
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: "video",
        name: file.name,
        url,
      });
    }
    if (added.length) setVideos((prev) => [...prev, ...added]);
  };

  const removeMedia = (id: string, kind: "image" | "video") => {
    if (popupMedia?.id === id) setPopupMedia(null);
    if (kind === "image") setImages((prev) => prev.filter((i) => i.id !== id));
    else setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  const openDraftCards = (count: number) => {
    setDraftCards((prev) => [
      ...prev,
      ...Array.from({ length: count }, (_, i) =>
        createDraftCard(prev.length + i)
      ),
    ]);
  };

  const updateDraftCard = (
    id: string,
    field: keyof Omit<DraftPanelCard, "id">,
    value: string
  ) => {
    setDraftCards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (field === "nama") {
          const tpl = panelTemplates.find((t) => t.nama === value);
          if (tpl) {
            return {
              ...c,
              nama: tpl.nama,
              material: tpl.material,
              tindakan: tpl.tindakan,
              biaya: String(tpl.biayaDefault),
              durasi: String(tpl.durasiDefault),
            };
          }
        }
        return { ...c, [field]: value };
      })
    );
  };

  const commitCard = (card: DraftPanelCard): boolean => {
    const cleanNama = card.nama.trim();
    const biayaNum = Number(card.biaya.replace(/\D/g, ""));
    const durasiNum = Number(card.durasi);

    if (!cleanNama || !biayaNum || biayaNum <= 0) {
      setErrorMsg(
        `Lengkapi nama panel dan harga (> 0) pada card "${cleanNama || "Tanpa Nama"}".`
      );
      return false;
    }

    setPanelTerpilih((prev) => [
      ...prev,
      {
        id: `sel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        nama: cleanNama,
        material: card.material.trim() || "Plat Baja",
        tindakan: card.tindakan.trim() || "Perbaikan & Cat Oven",
        biaya: biayaNum,
        durasi: Number.isNaN(durasiNum) || durasiNum <= 0 ? 1 : durasiNum,
      },
    ]);
    setDraftCards((prev) => prev.filter((c) => c.id !== card.id));
    return true;
  };

  const commitAllCards = () => {
    if (!draftCards.length) return;
    setErrorMsg(null);
    const valid: SelectedPanel[] = [];
    const invalid: DraftPanelCard[] = [];

    for (const card of draftCards) {
      const cleanNama = card.nama.trim();
      const biayaNum = Number(card.biaya.replace(/\D/g, ""));
      const durasiNum = Number(card.durasi);
      if (!cleanNama || !biayaNum || biayaNum <= 0) {
        invalid.push(card);
        continue;
      }
      valid.push({
        id: `sel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        nama: cleanNama,
        material: card.material.trim() || "Plat Baja",
        tindakan: card.tindakan.trim() || "Perbaikan & Cat Oven",
        biaya: biayaNum,
        durasi: Number.isNaN(durasiNum) || durasiNum <= 0 ? 1 : durasiNum,
      });
    }

    if (!valid.length) {
      setErrorMsg("Pastikan minimal satu card memiliki nama dan harga valid.");
      return;
    }

    setPanelTerpilih((prev) => [...prev, ...valid]);
    setDraftCards(invalid);
  };

  const formatRupiah = (angka: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(angka);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setCreatedSpk(null);

    if (!isFormValid) {
      setErrorMsg(
        "Lengkapi data pelanggan/kendaraan, tanggal & jam masuk, minimal 1 panel di ringkasan, serta minimal 1 foto atau 1 video kondisi masuk."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedPlat = plat.trim().toUpperCase().replace(/\s+/g, " ");
      const res = await fetch("/api/admin/spk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: nama.trim(),
          whatsapp: whatsapp.trim(),
          plat: normalizedPlat,
          kendaraan: kendaraan.trim(),
          warna: warna.trim(),
          tanggalMasuk: tanggalMasuk.trim(),
          jamMasuk: jamMasuk.trim(),
          keteranganKerusakan: keteranganKerusakan.trim(),
          pembayaran,
          catatan: catatan.trim(),
          fotoKondisi: images[0]?.url || null,
          dokumentasiMasuk: {
            fotos: images.map((i) => i.url),
            videos: videos.map((v) => v.url),
          },
          panels: panelTerpilih.map(
            ({ nama: n, material, tindakan, biaya, durasi: d }) => ({
              nama: n,
              material,
              tindakan,
              biaya,
              durasi: d,
            })
          ),
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setErrorMsg(payload.message || "Gagal menerbitkan SPK pelanggan lama.");
        return;
      }

      setCreatedSpk({
        noSPK: payload.data?.spkDigital?.noSPK || "-",
        noPolisi: payload.data?.kendaraan?.noPolisi || normalizedPlat,
        statusOrder: payload.data?.statusOrder || "Menunggu Pengerjaan",
        totalEstimasi: payload.data?.totalEstimasi ?? total,
      });

      await fetchExistingUnits();

      setPanelTerpilih([]);
      setDraftCards([]);
      setImages([]);
      setVideos([]);
      setTanggalMasuk(getTodayDateInput());
      setJamMasuk(getCurrentTimeInput());
      setKeteranganKerusakan("");
      setCatatan("");
    } catch {
      setErrorMsg("Terjadi gangguan jaringan saat menerbitkan SPK.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-blue-600">
          FRONT OFFICE / REGISTRASI PELANGGAN LAMA
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Registrasi Pelanggan Lama
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Pilih unit terdaftar, atur waktu masuk &amp; keterangan
              kerusakan, lalu terbitkan SPK baru.
            </p>
          </div>
          <span
            className={`rounded-lg px-3 py-2 text-xs font-bold ${
              isFormValid
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isFormValid ? "STATUS: SIAP TERBITKAN SPK" : "STATUS: DRAFT KOSONG"}
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {createdSpk && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 shrink-0 text-emerald-600"
              size={22}
            />
            <div className="text-sm">
              <p className="font-bold">
                SPK Pelanggan Lama Terbit untuk Plat {createdSpk.noPolisi}
              </p>
              <p className="mt-1 text-xs text-emerald-800">
                No. SPK:{" "}
                <span className="font-mono font-semibold">
                  {createdSpk.noSPK}
                </span>{" "}
                · Status:{" "}
                <span className="font-semibold">{createdSpk.statusOrder}</span> ·
                Estimasi:{" "}
                <span className="font-semibold">
                  {formatRupiah(createdSpk.totalEstimasi)}
                </span>
              </p>
            </div>
          </div>

          <Link
            href={`/lacak?plat=${encodeURIComponent(createdSpk.noPolisi)}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800"
          >
            Cek Tracking Pelanggan
            <ExternalLink size={14} />
          </Link>
        </div>
      )}

      {/* PENCARIAN PELANGGAN / UNIT LAMA (5 CARD UNIT + 1 CARD RINGKASAN TOTAL) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <UserCheck size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Cari Data Pelanggan &amp; Kendaraan Terdaftar
              </h2>
              <p className="text-xs text-slate-500">
                Klik salah satu kartu unit untuk menarik identitas otomatis ke
                form SPK di bawah
              </p>
            </div>
          </div>

          {selectedUnitId && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              <CheckCircle2 size={14} /> Unit Terpilih: {plat}
            </span>
          )}
        </div>

        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={cariKeyword}
            onChange={(e) => setCariKeyword(e.target.value)}
            placeholder="Contoh: W 1234 AB, Budi Hartono, atau 0812..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visibleCustomerCards.map((item) => {
            const active = selectedUnitId === item.idKendaraan;
            return (
              <button
                type="button"
                key={item.idKendaraan}
                onClick={() => applyExistingRow(item, true)}
                className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                  active
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-100"
                    : "border-slate-200 bg-slate-50/50 hover:border-blue-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {item.plat}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {Boolean(item.servisAktif && item.servisAktif > 0) && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        Aktif
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-blue-700">
                      {item.totalServis}x Servis
                    </span>
                  </div>
                </div>
                <p className="mt-2.5 text-xs font-bold text-slate-900">
                  {item.nama}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {item.kendaraan} · {item.warna}
                </p>
                <p className="mt-1.5 text-[10px] text-slate-400">
                  WA: {item.whatsapp}
                </p>
              </button>
            );
          })}

          {/* SLOT KE-6: CARD RINGKASAN TOTAL PELANGGAN LAMA */}
          <div className="flex flex-col justify-between rounded-xl border border-dashed border-blue-200 bg-gradient-to-br from-blue-50/80 to-indigo-50/60 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  Rekap Pelanggan Lama
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {metaStats.totalPelanggan} Pelanggan
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {metaStats.totalUnit} Unit Terdaftar · {metaStats.totalRepeat}{" "}
                  Repeat Order
                </p>
              </div>
              <div className="rounded-lg bg-white p-2 text-blue-600 shadow-sm">
                <Users size={18} />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-blue-100">
              <span className="text-[10px] text-slate-500">
                {filteredUnits.length > 5
                  ? `+${filteredUnits.length - 5} unit lainnya di pencarian`
                  : "Semua unit siap dipilih"}
              </span>
              <Link
                href="/admin/pelanggan"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:underline"
              >
                Lihat Semua <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div ref={formSectionRef} className="scroll-mt-4">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              {/* IDENTITAS, WAKTU MASUK & BUKTI KONDISI MASUK */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <CarFront size={21} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900">
                        1. Konfirmasi Identitas, Waktu Masuk &amp; Kondisi
                      </h2>
                      <p className="text-xs text-slate-500">
                        Terisi otomatis saat memilih unit lama, atur tanggal/jam
                        masuk &amp; penyebab kerusakan
                      </p>
                    </div>
                  </div>
                  {selectedUnitId && (
                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                      DATA DITARIK
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      Nama Lengkap Pemilik *
                    </label>
                    <input
                      required
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Nama pemilik"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      Nomor WhatsApp *
                    </label>
                    <input
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="08123456789"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      Nomor Plat Polisi *
                    </label>
                    <input
                      required
                      value={plat}
                      onChange={(e) => setPlat(e.target.value.toUpperCase())}
                      placeholder="W 1234 AB"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold uppercase outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      Merek &amp; Tipe Kendaraan *
                    </label>
                    <input
                      required
                      value={kendaraan}
                      onChange={(e) => setKendaraan(e.target.value)}
                      placeholder="Toyota Avanza Veloz"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      <Calendar
                        size={13}
                        className="mr-1 inline text-blue-600"
                      />
                      Tanggal Masuk *
                    </label>
                    <input
                      required
                      type="date"
                      value={tanggalMasuk}
                      onChange={(e) => setTanggalMasuk(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      <Clock size={13} className="mr-1 inline text-blue-600" />
                      Jam Masuk *
                    </label>
                    <input
                      required
                      type="time"
                      value={jamMasuk}
                      onChange={(e) => setJamMasuk(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      Warna &amp; Kode Cat
                    </label>
                    <input
                      value={warna}
                      onChange={(e) => setWarna(e.target.value)}
                      placeholder="Hitam Metalik"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                      Jalur Penjaminan &amp; Pembayaran
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {["Umum / Mandiri", "Klaim Asuransi"].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPembayaran(item)}
                          className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                            pembayaran === item
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-slate-200 text-slate-500"
                          }`}
                        >
                          {pembayaran === item ? "●" : "○"} {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* KETERANGAN RUSAKNYA KENAPA */}
                <div className="mt-5">
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    <Wrench size={13} className="mr-1 inline text-blue-600" />
                    Keterangan Rusaknya Kenapa (Penyebab / Kronologi Kerusakan)
                  </label>
                  <textarea
                    value={keteranganKerusakan}
                    onChange={(e) => setKeteranganKerusakan(e.target.value)}
                    rows={2}
                    placeholder="Contoh: Terserempet saat keluar gang, pintu kanan penyok dan kap mesin baret..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Meneruskan informasi penyebab kerusakan ke bagian teknisi
                    dan halaman lacak pelanggan.
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Dokumentasi Visual Kondisi Masuk *
                    </label>
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span
                        className={`rounded-md px-2.5 py-1 ${
                          images.length >= 1
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        Foto: {images.length} (maks. {MAX_IMAGES})
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-1 ${
                          videos.length >= 1
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        Video: {videos.length} (maks. {MAX_VIDEOS})
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/70 px-4 py-5 text-center transition hover:bg-blue-50">
                      <Camera size={22} className="text-blue-600" />
                      <p className="mt-2 text-xs font-bold text-slate-800">
                        Unggah Foto Kondisi (maks. {MAX_IMAGES})
                      </p>
                      <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white">
                        <Upload size={14} /> Pilih Foto
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleImagesUpload}
                      />
                    </label>

                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/60 px-4 py-5 text-center transition hover:bg-indigo-50">
                      <Video size={22} className="text-indigo-600" />
                      <p className="mt-2 text-xs font-bold text-slate-800">
                        Unggah Video Kondisi (maks. {MAX_VIDEOS})
                      </p>
                      <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">
                        <Upload size={14} /> Pilih Video
                      </span>
                      <input
                        type="file"
                        accept="video/*"
                        multiple
                        className="hidden"
                        onChange={handleVideosUpload}
                      />
                    </label>
                  </div>

                  {images.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {images.map((img, idx) => (
                        <div
                          key={img.id}
                          className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                        >
                          <button
                            type="button"
                            onClick={() => setPopupMedia(img)}
                            className="block w-full text-left cursor-pointer"
                          >
                            <img
                              src={img.url}
                              alt={img.name}
                              className="h-24 w-full object-cover"
                            />
                            <div className="flex items-center justify-between px-2.5 py-1.5 text-[10px] font-semibold text-slate-700">
                              <span className="truncate">
                                #{idx + 1} {img.name}
                              </span>
                              <Eye
                                size={13}
                                className="text-blue-600 shrink-0"
                              />
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMedia(img.id, "image")}
                            className="absolute top-1.5 right-1.5 rounded-full bg-slate-900/75 p-1 text-white hover:bg-red-600 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {videos.length > 0 && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {videos.map((vid, idx) => (
                        <div
                          key={vid.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3"
                        >
                          <button
                            type="button"
                            onClick={() => setPopupMedia(vid)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                          >
                            <PlayCircle
                              size={28}
                              className="text-indigo-600 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-slate-800">
                                Video #{idx + 1}: {vid.name}
                              </p>
                              <p className="text-[10px] font-semibold text-indigo-600">
                                Putar pop-video
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMedia(vid.id, "video")}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* CHECKLIST PANEL MULTI-CARD */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <ClipboardList size={21} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900">
                        2. Checklist Panel Kerusakan Baru
                      </h2>
                      <p className="text-xs text-slate-500">
                        Buka beberapa card sekaligus dan atur harga sebelum
                        masuk ringkasan SPK
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-700">
                    {panelTerpilih.length} PANEL DI RINGKASAN
                  </span>
                </div>

                {draftCards.length > 0 && (
                  <div className="mb-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {draftCards.length} Card Terbuka
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openDraftCards(1)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 cursor-pointer"
                        >
                          <Plus size={14} /> Tambah Card
                        </button>
                        <button
                          type="button"
                          onClick={commitAllCards}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          <Check size={14} /> Masukkan Semua
                        </button>
                      </div>
                    </div>

                    {draftCards.map((card, i) => (
                      <div
                        key={card.id}
                        className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-blue-900">
                            Card #{i + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftCards((prev) =>
                                prev.filter((item) => item.id !== card.id)
                              )
                            }
                            className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            list="panel-suggestions-lama"
                            value={card.nama}
                            onChange={(e) =>
                              updateDraftCard(card.id, "nama", e.target.value)
                            }
                            placeholder="Nama panel"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm outline-none"
                          />
                          <input
                            value={card.tindakan}
                            onChange={(e) =>
                              updateDraftCard(
                                card.id,
                                "tindakan",
                                e.target.value
                              )
                            }
                            placeholder="Jenis tindakan"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm outline-none"
                          />
                          <input
                            type="text"
                            inputMode="numeric"
                            value={
                              card.biaya
                                ? Number(
                                    card.biaya.replace(/\D/g, "")
                                  ).toLocaleString("id-ID")
                                : ""
                            }
                            onChange={(e) =>
                              updateDraftCard(
                                card.id,
                                "biaya",
                                e.target.value.replace(/\D/g, "")
                              )
                            }
                            placeholder="Harga (Rp)"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold outline-none"
                          />
                          <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            value={card.durasi}
                            onChange={(e) =>
                              updateDraftCard(card.id, "durasi", e.target.value)
                            }
                            placeholder="Durasi (hari)"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm outline-none"
                          />
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setErrorMsg(null);
                              commitCard(card);
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                          >
                            <Plus size={14} /> Masukkan ke Ringkasan
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <datalist id="panel-suggestions-lama">
                  {panelTemplates.map((t) => (
                    <option key={t.nama} value={t.nama} />
                  ))}
                </datalist>

                {panelTerpilih.length === 0 && draftCards.length === 0 ? (
                  <div className="rounded-xl bg-blue-50 px-4 py-8 text-center">
                    <p className="text-sm font-bold text-slate-700">
                      Belum Ada Panel di Ringkasan SPK
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => openDraftCards(3)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <Plus size={15} /> Buka 3 Card Panel
                      </button>
                      <button
                        type="button"
                        onClick={() => openDraftCards(1)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-4 py-2.5 text-xs font-bold text-blue-700 cursor-pointer"
                      >
                        <Plus size={15} /> Buka 1 Card
                      </button>
                    </div>
                  </div>
                ) : (
                  panelTerpilih.length > 0 && (
                    <div className="space-y-3">
                      {panelTerpilih.map((p, idx) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                        >
                          <div>
                            <p className="text-xs font-bold text-slate-800">
                              {idx + 1}. {p.nama}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {p.tindakan} · {p.durasi} Hari
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {formatRupiah(p.biaya)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setPanelTerpilih((prev) =>
                                  prev.filter((item) => item.id !== p.id)
                                )
                              }
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => openDraftCards(1)}
                        className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 cursor-pointer"
                      >
                        <Plus size={14} /> Tambah Card Panel
                      </button>
                    </div>
                  )
                )}

                <div className="mt-5">
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Catatan Kunjungan / Instruksi Teknisi
                  </label>
                  <textarea
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    rows={3}
                    placeholder="Catatan tambahan servis ulang atau arahan untuk teknisi..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none"
                  />
                </div>
              </section>
            </div>

            <aside className="space-y-5 xl:sticky xl:top-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="font-bold text-slate-900">
                  3. Ringkasan Estimasi SPK
                </h2>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-500">Total Panel</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {panelTerpilih.length} Panel
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-500">
                      Estimasi Durasi
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {durasi ? `${durasi} Hari` : "-"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-b border-slate-100 pb-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Waktu Masuk</span>
                    <span className="font-semibold text-slate-700">
                      {tanggalMasuk || "-"} · {jamMasuk || "-"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-950 p-5 text-white">
                  <p className="text-[10px] font-bold tracking-wider text-slate-400">
                    TOTAL ESTIMASI SPK
                  </p>
                  <p className="mt-2 text-3xl font-extrabold">
                    {formatRupiah(total)}
                  </p>
                </div>

                <div className="mt-4 rounded-xl bg-blue-50 p-3 text-xs text-blue-800">
                  <ShieldCheck size={15} className="mr-1 inline" />
                  Minimal 1 foto atau 1 video kondisi masuk sebelum SPK
                  diterbitkan.
                </div>

                <button
                  type="submit"
                  disabled={!isFormValid || isSubmitting}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <Wallet size={17} />
                  {isSubmitting
                    ? "Menerbitkan SPK..."
                    : "Terbitkan SPK & Kirim Tracking"}
                </button>
              </section>
            </aside>
          </div>
        </form>
      </div>

      {popupMedia && (
        <div
          onClick={() => setPopupMedia(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <p className="truncate text-sm font-bold text-slate-900">
                {popupMedia.name}
              </p>
              <button
                type="button"
                onClick={() => setPopupMedia(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex items-center justify-center overflow-hidden rounded-xl bg-slate-950">
              {popupMedia.kind === "image" ? (
                <img
                  src={popupMedia.url}
                  alt={popupMedia.name}
                  className="max-h-[70vh] w-auto object-contain"
                />
              ) : (
                <video
                  src={popupMedia.url}
                  controls
                  autoPlay
                  className="max-h-[70vh] w-full"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RegistrasiPelangganLamaPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-xs text-slate-500">
          Memuat halaman registrasi pelanggan lama...
        </div>
      }
    >
      <RegistrasiPelangganLamaContent />
    </Suspense>
  );
}