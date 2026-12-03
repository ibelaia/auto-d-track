"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Video,
  CarFront,
  ClipboardList,
  Plus,
  Trash2,
  ShieldCheck,
  Wallet,
  Upload,
  CheckCircle2,
  ExternalLink,
  Eye,
  X,
  PlayCircle,
  Check,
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

interface MediaItem {
  id: string;
  kind: "image" | "video";
  name: string;
  size: number;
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

type DurasiUnit = "hari" | "jam";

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
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Gagal membaca file media."));
      }
    };
    reader.onerror = () => reject(new Error("Gagal membaca file media."));
    reader.readAsDataURL(file);
  });
}

export default function RegistrasiPage() {
  const [nama, setNama] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [plat, setPlat] = useState("");
  const [kendaraan, setKendaraan] = useState("");
  const [warna, setWarna] = useState("");
  const [tanggalMasuk, setTanggalMasuk] = useState("");
  const [jamMasuk, setJamMasuk] = useState("");
  const [keteranganKerusakan, setKeteranganKerusakan] = useState("");
  const [pembayaran, setPembayaran] = useState("Umum / Mandiri");
  const [catatan, setCatatan] = useState("");

  useEffect(() => {
    setTanggalMasuk((prev) => prev || getTodayDateInput());
    setJamMasuk((prev) => prev || getCurrentTimeInput());
  }, []);

  // Pilihan card dokumen aktif (bisa pilih foto saja, video saja, atau keduanya)
  const [showPhotoCard, setShowPhotoCard] = useState(false);
  const [showVideoCard, setShowVideoCard] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);

  // Media dokumentasi kondisi masuk: minimal 1 foto atau 1 video
  const [images, setImages] = useState<MediaItem[]>([]);
  const [videos, setVideos] = useState<MediaItem[]>([]);
  const [popupMedia, setPopupMedia] = useState<MediaItem | null>(null);

  // Multi-card form input panel (unlimited) sebelum masuk ke ringkasan SPK
  const [draftCards, setDraftCards] = useState<DraftPanelCard[]>([]);
  const [panelTerpilih, setPanelTerpilih] = useState<SelectedPanel[]>([]);

  // Estimasi durasi: otomatis dari panel atau manual (per hari / per jam)
  const [customDurasi, setCustomDurasi] = useState<string>("");
  const [durasiUnit, setDurasiUnit] = useState<DurasiUnit>("hari");
  const [isCustomDurasi, setIsCustomDurasi] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdSpk, setCreatedSpk] = useState<CreatedSpkResponse | null>(null);

  const total = panelTerpilih.reduce((sum, panel) => sum + panel.biaya, 0);
  const panelDurasiHariTotal = panelTerpilih.reduce(
    (sum, panel) => sum + panel.durasi,
    0
  );

  const nilaiInputDurasi = isCustomDurasi
    ? Math.max(0, Number(customDurasi) || 0)
    : durasiUnit === "jam"
      ? Number((panelDurasiHariTotal * 24).toFixed(1))
      : panelDurasiHariTotal;

  // Durasi dalam satuan hari untuk perhitungan target & payload API
  const durasiHariEfektif =
    durasiUnit === "jam" ? nilaiInputDurasi / 24 : nilaiInputDurasi;

  const labelDurasiRingkas = nilaiInputDurasi
    ? `${nilaiInputDurasi} ${durasiUnit === "jam" ? "Jam" : "Hari"}`
    : "-";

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

  const togglePhotoCard = () => {
    setShowPhotoCard((prev) => {
      const next = !prev;
      const nextVideo = showVideoCard;
      if (next && nextVideo) {
        setMediaNotice(
          "Card Unggah Foto dan Unggah Video aktif. Anda bisa mengunggah keduanya."
        );
      } else if (next) {
        setMediaNotice(
          "Card Unggah Foto ditampilkan. Anda juga bisa menekan card Video jika ingin mengunggah keduanya."
        );
      } else if (nextVideo) {
        setMediaNotice(
          "Card Unggah Foto disembunyikan; Card Unggah Video tetap aktif."
        );
      } else {
        setMediaNotice(null);
      }
      return next;
    });
  };

  const toggleVideoCard = () => {
    setShowVideoCard((prev) => {
      const next = !prev;
      const nextPhoto = showPhotoCard;
      if (nextPhoto && next) {
        setMediaNotice(
          "Card Unggah Foto dan Unggah Video aktif. Anda bisa mengunggah keduanya."
        );
      } else if (next) {
        setMediaNotice(
          "Card Unggah Video ditampilkan. Anda juga bisa menekan card Foto jika ingin mengunggah keduanya."
        );
      } else if (nextPhoto) {
        setMediaNotice(
          "Card Unggah Video disembunyikan; Card Unggah Foto tetap aktif."
        );
      } else {
        setMediaNotice(null);
      }
      return next;
    });
  };

  const handleImagesUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setErrorMsg(null);
    const availableSlots = MAX_IMAGES - images.length;
    if (availableSlots <= 0) {
      setErrorMsg(`Maksimal ${MAX_IMAGES} gambar kondisi masuk.`);
      return;
    }

    const chosen = files.slice(0, availableSlots);
    if (files.length > availableSlots) {
      setErrorMsg(
        `Hanya ${availableSlots} gambar yang ditambahkan karena batas maksimal ${MAX_IMAGES} gambar.`
      );
    }

    const added: MediaItem[] = [];
    for (const file of chosen) {
      if (file.size > MAX_IMAGE_BYTES) {
        setErrorMsg(`File "${file.name}" melebihi batas 2 MB.`);
        continue;
      }
      const url = await readFileAsDataUrl(file);
      added.push({
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: "image",
        name: file.name,
        size: file.size,
        url,
      });
    }

    if (added.length > 0) {
      setImages((prev) => [...prev, ...added]);
      setMediaNotice(`${added.length} foto kondisi berhasil ditambahkan.`);
    }
  };

  const handleVideosUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setErrorMsg(null);
    const availableSlots = MAX_VIDEOS - videos.length;
    if (availableSlots <= 0) {
      setErrorMsg(`Maksimal ${MAX_VIDEOS} video kondisi masuk.`);
      return;
    }

    const chosen = files.slice(0, availableSlots);
    if (files.length > availableSlots) {
      setErrorMsg(
        `Hanya ${availableSlots} video yang ditambahkan karena batas maksimal ${MAX_VIDEOS} video.`
      );
    }

    const added: MediaItem[] = [];
    for (const file of chosen) {
      if (file.size > MAX_VIDEO_BYTES) {
        setErrorMsg(`Video "${file.name}" melebihi batas 50 MB.`);
        continue;
      }
      const url = await readFileAsDataUrl(file);
      added.push({
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: "video",
        name: file.name,
        size: file.size,
        url,
      });
    }

    if (added.length > 0) {
      setVideos((prev) => [...prev, ...added]);
      setMediaNotice(`${added.length} video kondisi berhasil ditambahkan.`);
    }
  };

  const removeMedia = (id: string, kind: "image" | "video") => {
    if (popupMedia?.id === id) setPopupMedia(null);
    if (kind === "image") {
      setImages((prev) => prev.filter((item) => item.id !== id));
    } else {
      setVideos((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const openInitialDraftCards = (count = 3) => {
    setDraftCards((prev) => {
      const startIdx = prev.length;
      const next = Array.from({ length: count }, (_, i) =>
        createDraftCard(startIdx + i)
      );
      return [...prev, ...next];
    });
  };

  const addDraftCard = () => {
    setDraftCards((prev) => [...prev, createDraftCard(prev.length)]);
  };

  const removeDraftCard = (id: string) => {
    setDraftCards((prev) => prev.filter((card) => card.id !== id));
  };

  const updateDraftCard = (
    id: string,
    field: keyof Omit<DraftPanelCard, "id">,
    value: string
  ) => {
    setDraftCards((prev) =>
      prev.map((card) => {
        if (card.id !== id) return card;
        if (field === "nama") {
          const tpl = panelTemplates.find((t) => t.nama === value);
          if (tpl) {
            return {
              ...card,
              nama: tpl.nama,
              material: tpl.material,
              tindakan: tpl.tindakan,
              biaya: String(tpl.biayaDefault),
              durasi: String(tpl.durasiDefault),
            };
          }
        }
        return { ...card, [field]: value };
      })
    );
  };

  const commitSingleDraftCard = (card: DraftPanelCard): boolean => {
    const cleanNama = card.nama.trim();
    const biayaNum = Number(card.biaya.replace(/\D/g, ""));
    const durasiNum = Number(card.durasi);

    if (!cleanNama || !biayaNum || biayaNum <= 0) {
      setErrorMsg(
        `Lengkapi nama panel dan estimasi biaya (> 0) pada card "${cleanNama || "Tanpa Nama"}".`
      );
      return false;
    }

    const selected: SelectedPanel = {
      id: `sel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nama: cleanNama,
      material: card.material.trim() || "Plat Baja",
      tindakan: card.tindakan.trim() || "Perbaikan & Cat Oven",
      biaya: biayaNum,
      durasi: Number.isNaN(durasiNum) || durasiNum <= 0 ? 1 : durasiNum,
    };

    setPanelTerpilih((prev) => [...prev, selected]);
    removeDraftCard(card.id);
    return true;
  };

  const commitAllDraftCards = () => {
    if (draftCards.length === 0) return;
    setErrorMsg(null);

    const validItems: SelectedPanel[] = [];
    const remainingCards: DraftPanelCard[] = [];

    for (const card of draftCards) {
      const cleanNama = card.nama.trim();
      const biayaNum = Number(card.biaya.replace(/\D/g, ""));
      const durasiNum = Number(card.durasi);

      if (!cleanNama || !biayaNum || biayaNum <= 0) {
        remainingCards.push(card);
        continue;
      }

      validItems.push({
        id: `sel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        nama: cleanNama,
        material: card.material.trim() || "Plat Baja",
        tindakan: card.tindakan.trim() || "Perbaikan & Cat Oven",
        biaya: biayaNum,
        durasi: Number.isNaN(durasiNum) || durasiNum <= 0 ? 1 : durasiNum,
      });
    }

    if (validItems.length === 0) {
      setErrorMsg(
        "Pastikan minimal satu card memiliki nama panel dan harga lebih dari Rp 0."
      );
      return;
    }

    setPanelTerpilih((prev) => [...prev, ...validItems]);
    setDraftCards(remainingCards);
  };

  const handleUpdatePanelBiaya = (id: string, rawBiaya: string) => {
    const num = Number(rawBiaya.replace(/\D/g, ""));
    setPanelTerpilih((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, biaya: Number.isNaN(num) ? 0 : num } : p
      )
    );
  };

  const hapusPanel = (id: string) => {
    setPanelTerpilih((prev) => prev.filter((item) => item.id !== id));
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

    if (!mediaValid) {
      setErrorMsg(
        "Minimal lampirkan 1 foto atau 1 video kondisi masuk sebelum SPK diterbitkan."
      );
      return;
    }

    if (panelTerpilih.length === 0) {
      setErrorMsg(
        "Masukkan minimal 1 panel ke ringkasan SPK sebelum menerbitkan SPK."
      );
      return;
    }

    if (
      !nama.trim() ||
      !whatsapp.trim() ||
      !plat.trim() ||
      !kendaraan.trim() ||
      !tanggalMasuk.trim() ||
      !jamMasuk.trim()
    ) {
      setErrorMsg(
        "Lengkapi nama pemilik, nomor WhatsApp, nomor plat, merek kendaraan, tanggal masuk, dan jam masuk."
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
            fotos: images.map((img) => img.url),
            videos: videos.map((vid) => vid.url),
          },
          estimasiDurasiHari:
            durasiHariEfektif > 0 ? durasiHariEfektif : undefined,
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
        setErrorMsg(payload.message || "Gagal menerbitkan SPK.");
        return;
      }

      setCreatedSpk({
        noSPK: payload.data?.spkDigital?.noSPK || "-",
        noPolisi: payload.data?.kendaraan?.noPolisi || normalizedPlat,
        statusOrder: payload.data?.statusOrder || "Menunggu Pengerjaan",
        totalEstimasi: payload.data?.totalEstimasi ?? total,
      });

      setNama("");
      setWhatsapp("");
      setPlat("");
      setKendaraan("");
      setWarna("");
      setTanggalMasuk(getTodayDateInput());
      setJamMasuk(getCurrentTimeInput());
      setKeteranganKerusakan("");
      setCatatan("");
      setPanelTerpilih([]);
      setDraftCards([]);
      setCustomDurasi("");
      setDurasiUnit("hari");
      setIsCustomDurasi(false);
      setImages([]);
      setVideos([]);
      setShowPhotoCard(false);
      setShowVideoCard(false);
      setMediaNotice(null);
    } catch {
      setErrorMsg("Terjadi gangguan jaringan saat menyimpan SPK ke database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-blue-600">
          FRONT OFFICE / REGISTRASI UNIT BARU
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Registrasi Unit Baru
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Input identitas pelanggan, waktu masuk, keterangan kerusakan, dan
              penerbitan SPK digital.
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
                SPK Berhasil Diterbitkan untuk Plat {createdSpk.noPolisi}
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

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            {/* IDENTITAS, WAKTU MASUK & DOKUMENTASI KONDISI MASUK */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <CarFront size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      1. Identitas Pemilik, Kendaraan &amp; Waktu Masuk
                    </h2>
                    <p className="text-xs text-slate-500">
                      Data pelanggan, kendaraan, tanggal/jam masuk, dan bukti
                      kondisi
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">
                  LANGKAH 1/2
                </span>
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
                    placeholder="Masukkan nama lengkap pelanggan"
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
                    placeholder="Contoh: 08123456789"
                    type="tel"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-2 text-[11px] text-blue-600">
                    <ShieldCheck className="mr-1 inline" size={13} />
                    Notifikasi live tracking otomatis ke pemilik
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    Nomor Plat Polisi *
                  </label>
                  <input
                    required
                    value={plat}
                    onChange={(e) => setPlat(e.target.value.toUpperCase())}
                    placeholder="Contoh: W 1234 AB"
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
                    placeholder="Contoh: Toyota Avanza Veloz"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-700">
                    <Calendar size={13} className="mr-1 inline text-blue-600" />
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
                    Warna &amp; Kode Cat Pabrikan
                  </label>
                  <input
                    value={warna}
                    onChange={(e) => setWarna(e.target.value)}
                    placeholder="Contoh: Hitam Metalik (209)"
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

              {/* KETERANGAN RUSAKNYA KENAPA UNTUK TEKNISI & LACAK */}
              <div className="mt-5">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  <Wrench size={13} className="mr-1 inline text-blue-600" />
                  Keterangan Rusaknya Kenapa (Penyebab / Kronologi Kerusakan)
                </label>
                <textarea
                  value={keteranganKerusakan}
                  onChange={(e) => setKeteranganKerusakan(e.target.value)}
                  rows={2}
                  placeholder="Contoh: Terserempet motor di area parkir, bumper depan baret dalam dan pintu kiri sedikit penyok..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Ditampilkan ke bagian teknis dan halaman lacak agar acuan
                  pengerjaan jelas.
                </p>
              </div>

              {/* DOKUMENTASI VISUAL KONDISI MASUK */}
              <div className="mt-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Pilih Dokumen yang Tersedia *
                    </p>
                    <p className="text-xs text-slate-500">
                      Catatan: Pilih salah satu (foto atau video), atau tekan
                      kedua card di bawah untuk menampilkan keduanya.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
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

                {/* 2 CARD PILIHAN DOKUMEN (FOTO & VIDEO) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={togglePhotoCard}
                    className={`flex flex-col items-center justify-center rounded-xl border-2 px-4 py-5 text-center transition cursor-pointer ${
                      showPhotoCard
                        ? "border-blue-600 bg-blue-50/90 shadow-sm"
                        : "border-dashed border-blue-200 bg-blue-50/40 hover:bg-blue-50/80"
                    }`}
                  >
                    <div className="rounded-xl bg-white p-2.5 text-blue-600 shadow-sm">
                      <Camera size={22} />
                    </div>
                    <p className="mt-2.5 text-xs sm:text-sm font-bold text-slate-800">
                      Card Foto Kondisi
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Tekan untuk{" "}
                      {showPhotoCard ? "menyembunyikan" : "menampilkan"} form
                      Unggah Foto
                    </p>
                    <span
                      className={`mt-2.5 inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-bold ${
                        showPhotoCard
                          ? "bg-blue-600 text-white"
                          : "bg-white text-blue-700 border border-blue-200"
                      }`}
                    >
                      {showPhotoCard ? "● Foto Dipilih" : "○ Pilih Foto"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleVideoCard}
                    className={`flex flex-col items-center justify-center rounded-xl border-2 px-4 py-5 text-center transition cursor-pointer ${
                      showVideoCard
                        ? "border-indigo-600 bg-indigo-50/90 shadow-sm"
                        : "border-dashed border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/80"
                    }`}
                  >
                    <div className="rounded-xl bg-white p-2.5 text-indigo-600 shadow-sm">
                      <Video size={22} />
                    </div>
                    <p className="mt-2.5 text-xs sm:text-sm font-bold text-slate-800">
                      Card Video Kondisi
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Tekan untuk{" "}
                      {showVideoCard ? "menyembunyikan" : "menampilkan"} form
                      Unggah Video
                    </p>
                    <span
                      className={`mt-2.5 inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-bold ${
                        showVideoCard
                          ? "bg-indigo-600 text-white"
                          : "bg-white text-indigo-700 border border-indigo-200"
                      }`}
                    >
                      {showVideoCard ? "● Video Dipilih" : "○ Pilih Video"}
                    </span>
                  </button>
                </div>

                {mediaNotice && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-blue-800">
                    {mediaNotice}
                  </div>
                )}

                {/* AREA UNGGAH MUNCUL SESUAI CARD YANG DITEKAN */}
                {(showPhotoCard || showVideoCard) && (
                  <div
                    className={`grid grid-cols-1 gap-4 ${
                      showPhotoCard && showVideoCard
                        ? "sm:grid-cols-2"
                        : "sm:grid-cols-1"
                    }`}
                  >
                    {showPhotoCard && (
                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/60 px-4 py-6 text-center transition hover:bg-blue-50">
                        <div className="rounded-xl bg-white p-2.5 text-blue-600 shadow-sm">
                          <Camera size={22} />
                        </div>
                        <p className="mt-2.5 text-xs sm:text-sm font-bold text-slate-800">
                          Unggah Foto Kondisi
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          Depan, belakang, sisi kiri/kanan &amp; detail (maks. 2
                          MB/foto)
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white">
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
                    )}

                    {showVideoCard && (
                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/60 px-4 py-6 text-center transition hover:bg-indigo-50">
                        <div className="rounded-xl bg-white p-2.5 text-indigo-600 shadow-sm">
                          <Video size={22} />
                        </div>
                        <p className="mt-2.5 text-xs sm:text-sm font-bold text-slate-800">
                          Unggah Video Kondisi
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          Rekaman keliling bodi saat masuk (maks. 50 MB/video)
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white">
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
                    )}
                  </div>
                )}

                {/* Preview Thumbnail Foto (Klik untuk Pop-up) */}
                {images.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-slate-600">
                      Foto Terunggah (klik gambar untuk buka pop-up):
                    </p>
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
                              className="h-28 w-full object-cover transition group-hover:scale-105"
                            />
                            <div className="flex items-center justify-between gap-1 px-2.5 py-1.5 text-[10px] font-semibold text-slate-700">
                              <span className="truncate">
                                #{idx + 1} {img.name}
                              </span>
                              <Eye className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMedia(img.id, "image")}
                            aria-label="Hapus foto"
                            className="absolute top-1.5 right-1.5 rounded-full bg-slate-900/75 p-1 text-white hover:bg-red-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Preview Thumbnail Video (Klik untuk Pop-video) */}
                {videos.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-slate-600">
                      Video Terunggah (klik untuk buka pop-video):
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {videos.map((vid, idx) => (
                        <div
                          key={vid.id}
                          className="relative flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3"
                        >
                          <button
                            type="button"
                            onClick={() => setPopupMedia(vid)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                          >
                            <PlayCircle className="w-8 h-8 text-indigo-600 shrink-0" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-slate-800">
                                Video #{idx + 1}: {vid.name}
                              </p>
                              <p className="text-[10px] text-indigo-600 font-semibold">
                                Klik untuk putar pop-video
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMedia(vid.id, "video")}
                            aria-label="Hapus video"
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* CHECKLIST PANEL (MULTI-CARD UNLIMITED) */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <ClipboardList size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      2. Checklist Panel Kerusakan
                    </h2>
                    <p className="text-xs text-slate-500">
                      Buka banyak card panel sekaligus, atur harga, lalu
                      masukkan ke ringkasan SPK
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {draftCards.length > 0 && (
                    <span className="rounded-md bg-amber-50 px-2.5 py-1.5 text-[10px] font-bold text-amber-700">
                      {draftCards.length} CARD TERBUKA
                    </span>
                  )}
                  <span className="rounded-md bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-700">
                    {panelTerpilih.length} PANEL DI RINGKASAN
                  </span>
                </div>
              </div>

              {draftCards.length > 0 && (
                <div className="mb-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800">
                      Card Input Panel ({draftCards.length} aktif)
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={addDraftCard}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                      >
                        <Plus size={14} /> Tambah Card Lagi
                      </button>
                      <button
                        type="button"
                        onClick={commitAllDraftCards}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Check size={14} /> Masukkan Semua ke Ringkasan
                      </button>
                    </div>
                  </div>

                  {draftCards.map((card, idx) => (
                    <div
                      key={card.id}
                      className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-900">
                          Card Panel #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeDraftCard(card.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          <Trash2 size={14} /> Hapus Card
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Nama Panel *
                          </label>
                          <input
                            list="panel-suggestions"
                            value={card.nama}
                            onChange={(e) =>
                              updateDraftCard(card.id, "nama", e.target.value)
                            }
                            placeholder="Contoh: Pintu Belakang Kanan"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Jenis Pekerjaan / Tindakan
                          </label>
                          <input
                            value={card.tindakan}
                            onChange={(e) =>
                              updateDraftCard(
                                card.id,
                                "tindakan",
                                e.target.value
                              )
                            }
                            placeholder="Contoh: Dempul + Epoxy + Cat Oven"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Harga / Estimasi Biaya (Rp) *
                          </label>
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
                            placeholder="350.000"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Estimasi Durasi (Hari)
                          </label>
                          <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            value={card.durasi}
                            onChange={(e) =>
                              updateDraftCard(card.id, "durasi", e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMsg(null);
                            commitSingleDraftCard(card);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus size={14} /> Masukkan Panel Ini ke Ringkasan
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <datalist id="panel-suggestions">
                {panelTemplates.map((t) => (
                  <option key={t.nama} value={t.nama} />
                ))}
              </datalist>

              {panelTerpilih.length === 0 && draftCards.length === 0 ? (
                <div className="rounded-xl bg-blue-50 px-4 py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                    <CarFront size={25} />
                  </div>
                  <h3 className="mt-3 font-bold text-slate-700">
                    Belum Ada Panel yang Dipilih
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500">
                    Buka card input panel untuk mengisi beberapa kerusakan
                    sekaligus dan menentukan harga sebelum masuk ke ringkasan
                    SPK.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => openInitialDraftCards(3)}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      <Plus size={15} /> Buka 3 Card Panel Kerusakan
                    </button>
                    <button
                      type="button"
                      onClick={addDraftCard}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-4 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"
                    >
                      <Plus size={15} /> Buka 1 Card Saja
                    </button>
                  </div>
                </div>
              ) : (
                panelTerpilih.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-800">
                      Panel Terdaftar di Ringkasan SPK:
                    </p>
                    {panelTerpilih.map((panel, index) => (
                      <div
                        key={panel.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {index + 1}. {panel.nama}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {panel.material} · {panel.tindakan}
                          </p>
                          <p className="mt-2 text-[11px] text-blue-600">
                            Estimasi {panel.durasi} Hari Kerja
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                            <span className="text-xs font-semibold text-slate-500">
                              Rp
                            </span>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={panel.biaya.toLocaleString("id-ID")}
                              onChange={(e) =>
                                handleUpdatePanelBiaya(panel.id, e.target.value)
                              }
                              aria-label={`Harga ${panel.nama}`}
                              className="w-24 text-right text-sm font-bold text-slate-900 outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => hapusPanel(panel.id)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 cursor-pointer"
                            aria-label="Hapus panel"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={addDraftCard}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                      >
                        <Plus size={14} /> Tambah Card Panel Baru
                      </button>
                    </div>
                  </div>
                )
              )}

              <div className="mt-5">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Catatan Khusus Pelanggan / Instruksi Teknisi
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  rows={3}
                  placeholder="Tuliskan instruksi pengerjaan, permintaan warna, atau catatan khusus untuk teknisi..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </section>
          </div>

          {/* RINGKASAN SPK */}
          <aside className="space-y-5 xl:sticky xl:top-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  3. Ringkasan Estimasi SPK
                </h2>
                <span className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                  {panelTerpilih.length ? "DRAFT" : "MENUNGGU DATA"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Total Panel</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {panelTerpilih.length} Panel
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[11px] text-slate-500">Estimasi Durasi</p>
                    {isCustomDurasi && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomDurasi(false);
                          setCustomDurasi("");
                          setDurasiUnit("hari");
                        }}
                        className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        Auto
                      </button>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1">
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      aria-label="Atur estimasi durasi"
                      value={
                        isCustomDurasi ? customDurasi : nilaiInputDurasi || ""
                      }
                      placeholder="-"
                      onChange={(e) => {
                        setIsCustomDurasi(true);
                        setCustomDurasi(e.target.value);
                      }}
                      className="w-14 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
                    />
                    <select
                      aria-label="Satuan estimasi durasi"
                      value={durasiUnit}
                      onChange={(e) => {
                        const nextUnit = e.target.value as DurasiUnit;
                        setDurasiUnit(nextUnit);
                      }}
                      className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="hari">Hari</option>
                      <option value="jam">Jam</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Waktu Masuk</span>
                  <span className="font-semibold text-slate-700">
                    {tanggalMasuk || "-"} · {jamMasuk || "-"}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Target Selesai</span>
                  <span className="font-semibold text-slate-700">
                    {nilaiInputDurasi
                      ? `Estimasi ${labelDurasiRingkas}`
                      : "Menunggu input panel"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal Pengecatan</span>
                  <span className="font-semibold">{formatRupiah(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Bahan Baku &amp; Konsumsi
                  </span>
                  <span className="font-semibold">Rp 0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Administrasi &amp; E-Garansi
                  </span>
                  <span className="font-semibold text-emerald-600">GRATIS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Bukti Foto &amp; Video</span>
                  <span
                    className={`font-semibold ${
                      mediaValid ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {images.length} Foto, {videos.length} Video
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
                <p className="mt-2 text-[10px] text-slate-400">
                  Estimasi biaya, belum termasuk biaya tambahan.
                </p>
              </div>

              <div className="mt-4 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">
                <ShieldCheck size={16} className="mb-1 inline" /> Minimal
                lampirkan foto atau video kondisi masuk sebelum SPK diterbitkan.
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

              <p className="mt-3 text-center text-[10px] text-slate-400">
                Simpan data ke database dan aktifkan pelacakan unit
              </p>
            </section>
          </aside>
        </div>
      </form>

      {/* POP-UP MODAL PREVIEW FOTO / VIDEO */}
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
              <div className="min-w-0 pr-2">
                <p className="text-[10px] font-bold uppercase text-blue-600">
                  {popupMedia.kind === "image"
                    ? "Preview Foto Kondisi Masuk"
                    : "Preview Video Kondisi Masuk"}
                </p>
                <h3 className="truncate text-sm font-bold text-slate-900">
                  {popupMedia.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPopupMedia(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl bg-slate-950 flex items-center justify-center">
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
