'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  RefreshCw,
  CheckCircle2,
  Menu,
  Calendar,
  MapPin,
  FileDown,
  ArrowRight,
  BarChart3,
  Car,
  Gauge,
  Star,
  Database,
} from 'lucide-react';
import { OwnerSidebar } from '../../components/owner/OwnerSidebar';
import { OwnerKpiCards } from '../../components/owner/OwnerKpiCards';
import { OwnerOperationsSection } from '../../components/owner/OwnerOperationsSection';
import { OwnerFinancialSection } from '../../components/owner/OwnerFinancialSection';
import { OwnerUtilizationSection } from '../../components/owner/OwnerUtilizationSection';
import { OwnerForemanSection } from '../../components/owner/OwnerForemanSection';
import {
  DEFAULT_FOREMEN,
  DEFAULT_MONETIZATION,
  DEFAULT_OWNER_KPI,
  DEFAULT_REVENUE_BREAKDOWN,
  DEFAULT_STATIONS,
  DEFAULT_TEAM_PERFORMANCE,
  DEFAULT_TOP_SPK,
  DEFAULT_UTILIZATION_TELEMETRY,
  DEFAULT_WEEKLY_REVENUE,
  formatRupiah,
  type ForemanEvalItem,
  type KpiData,
  type LaporanOperasionalRow,
  type MonetizationSummaryData,
  type OwnerNavSection,
  type OwnerSummaryResponse,
  type RecentOrderRow,
  type RevenueBreakdownItem,
  type StationPipelineItem,
  type TeamPerformanceData,
  type TopSpkTransactionItem,
  type UtilizationTelemetryData,
  type WeeklyRevenueItem,
} from '../../types/owner';

const OWNER_DISPLAY_NAME = 'DONI FERRY SANDI';

export default function OwnerDashboardPage() {
  const router = useRouter();
  const analyticsSectionRef = useRef<HTMLDivElement | null>(null);

  const [kpi, setKpi] = useState<KpiData>(DEFAULT_OWNER_KPI);
  const [stations, setStations] = useState<StationPipelineItem[]>(DEFAULT_STATIONS);
  const [revenueBreakdown, setRevenueBreakdown] = useState<RevenueBreakdownItem[]>(
    DEFAULT_REVENUE_BREAKDOWN
  );
  const [weeklyRevenue, setWeeklyRevenue] = useState<WeeklyRevenueItem[]>(DEFAULT_WEEKLY_REVENUE);
  const [topSpkTransactions, setTopSpkTransactions] =
    useState<TopSpkTransactionItem[]>(DEFAULT_TOP_SPK);
  const [monetization, setMonetization] = useState<MonetizationSummaryData>(DEFAULT_MONETIZATION);
  const [utilizationTelemetry, setUtilizationTelemetry] = useState<UtilizationTelemetryData>(
    DEFAULT_UTILIZATION_TELEMETRY
  );
  const [teamPerformance, setTeamPerformance] = useState<TeamPerformanceData>(
    DEFAULT_TEAM_PERFORMANCE
  );
  const [laporanRows, setLaporanRows] = useState<LaporanOperasionalRow[]>([]);
  const [foremen, setForemen] = useState<ForemanEvalItem[]>(DEFAULT_FOREMEN);
  const [recentOrders, setRecentOrders] = useState<RecentOrderRow[]>([]);
  const [ovenAlert, setOvenAlert] = useState({
    judul: 'Perhatian Kapasitas Bilik Oven 01',
    deskripsi:
      'Bilik Oven 01 sedang dalam siklus curing (Avanza Veloz W 1234 AB, sisa 25 mnt). Unit berikutnya (Honda HR-V L 1890 XX) sudah menunggu di buffer staging pra-oven. Estimasi antrean 40 menit jika tidak dilakukan penjadwalan paralel.',
    badge: 'CRITICAL PATH',
  });
  const [addApproval, setAddApproval] = useState({
    persentase: 82,
    judul: 'Persetujuan Pelanggan via WhatsApp Otomatis',
    deskripsi: '14 dari 17 usulan penambahan panel disetujui (ACC) pemilik kendaraan.',
    tambahanNilai: 12450000,
  });

  const [dataSource, setDataSource] = useState<string>('initial_baseline');
  const [userName, setUserName] = useState<string>(OWNER_DISPLAY_NAME);
  const [periode, setPeriode] = useState<string>('Bulan Ini (M-T-D)');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [activeNav, setActiveNav] = useState<OwnerNavSection>('ringkasan');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  const loadSummary = useCallback(
    async (isManualRefresh = false, targetPeriode = periode) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const res = await fetch(
          `/api/owner/summary?periode=${encodeURIComponent(targetPeriode)}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const data: OwnerSummaryResponse = await res.json();
          if (data.kpi) setKpi(data.kpi);
          if (Array.isArray(data.stations) && data.stations.length > 0) setStations(data.stations);
          if (Array.isArray(data.revenueBreakdown) && data.revenueBreakdown.length > 0) {
            setRevenueBreakdown(data.revenueBreakdown);
          }
          if (Array.isArray(data.weeklyRevenue) && data.weeklyRevenue.length > 0) {
            setWeeklyRevenue(data.weeklyRevenue);
          }
          if (Array.isArray(data.topSpkTransactions) && data.topSpkTransactions.length > 0) {
            setTopSpkTransactions(data.topSpkTransactions);
          }
          if (data.monetization) setMonetization(data.monetization);
          if (data.utilizationTelemetry) setUtilizationTelemetry(data.utilizationTelemetry);
          if (data.teamPerformance) setTeamPerformance(data.teamPerformance);
          if (Array.isArray(data.laporanRows)) setLaporanRows(data.laporanRows);
          if (Array.isArray(data.foremen) && data.foremen.length > 0) setForemen(data.foremen);
          if (Array.isArray(data.recentOrders)) setRecentOrders(data.recentOrders);
          if (data.ovenAlert) setOvenAlert(data.ovenAlert);
          if (data.addApproval) setAddApproval(data.addApproval);
          if (data.source) setDataSource(data.source);
        }
      } catch (err) {
        console.error('Gagal memuat ringkasan Owner:', err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [periode]
  );

  useEffect(() => {
    try {
      const rawSession = localStorage.getItem('auto_d_session');
      if (rawSession) {
        const parsed = JSON.parse(rawSession);
        if (parsed.userName && parsed.userName !== 'Pak Hendro') {
          setUserName(parsed.userName);
        }
      }
    } catch {
      // Abaikan jika localStorage kosong atau tidak valid
    }

    loadSummary(false, periode);
  }, [loadSummary, periode]);

  const handleOpenOperationalAnalytics = () => {
    setActiveNav('armada');
    requestAnimationFrame(() => {
      analyticsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      localStorage.removeItem('auto_d_session');
    } finally {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-100/70 flex">
      <OwnerSidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        userName={userName}
      />

      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <header className="bg-white border-b border-slate-200/90 px-4 sm:px-6 py-3 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Buka menu navigasi"
                >
                  <Menu className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
                  <span className="font-semibold text-slate-700">Direksi</span>
                  <span>/</span>
                  <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-lg">
                    <MapPin className="w-3 h-3 text-blue-600" />
                    Waru, Sidoarjo
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    setPeriode((prev) =>
                      prev === 'Bulan Ini (M-T-D)' ? 'Minggu Ini (W-T-D)' : 'Bulan Ini (M-T-D)'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{periode}</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadSummary(true, periode)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">
                    {dataSource === 'database' ? 'DB Live' : 'Segarkan'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg shadow-xs transition cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Ekspor PDF</span>
                </button>
              </div>
            </div>
          </header>

          <main
            ref={analyticsSectionRef}
            className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 scroll-mt-20"
          >
            {activeNav === 'keuangan' && (
              <OwnerFinancialSection
                kpi={kpi}
                revenueBreakdown={revenueBreakdown}
                weeklyRevenue={weeklyRevenue}
                topSpkTransactions={topSpkTransactions}
                monetization={monetization}
                laporanRows={laporanRows}
                onRefresh={() => loadSummary(true, periode)}
                refreshing={refreshing}
              />
            )}

            {activeNav === 'armada' && (
              <OwnerUtilizationSection
                kpi={kpi}
                stations={stations}
                telemetry={utilizationTelemetry}
                recentOrders={recentOrders}
                dataSource={dataSource}
                periode={periode}
                onRefresh={() => loadSummary(true, periode)}
                refreshing={refreshing}
              />
            )}

            {activeNav === 'foreman' && (
              <OwnerForemanSection
                foremen={foremen}
                teamPerformance={teamPerformance}
                dataSource={dataSource}
                periode={periode}
                onRefresh={() => loadSummary(true, periode)}
                refreshing={refreshing}
              />
            )}

            {activeNav === 'ringkasan' && (
              <>
                <section className="bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-md">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-3 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                        <span className="inline-flex items-center gap-1.5 bg-white/15 text-white px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3 text-emerald-300" /> Portal Eksekutif Owner
                        </span>
                        <span className="bg-blue-950/60 text-blue-200 px-2.5 py-1 rounded-full border border-white/10">
                          Bengkel AUTO-D • Waru, Sidoarjo
                        </span>
                        <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-200 px-2.5 py-1 rounded-full border border-emerald-400/30">
                          <Database className="w-3 h-3" />
                          {dataSource === 'database' ? 'Database Terhubung' : 'Baseline Siap Sinkron'}
                        </span>
                      </div>

                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                        Selamat Datang Kembali, {userName}
                      </h1>

                      <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                        Operasional bengkel Waru, Sidoarjo berjalan optimal ({periode}). Kapasitas terisi{' '}
                        <strong className="text-white">{kpi.utilisasiStall}%</strong> dengan{' '}
                        <strong className="text-white">{kpi.totalUnit} unit</strong> dan total omzet mencapai{' '}
                        <strong className="text-white">{formatRupiah(kpi.omzetBerjalan)}</strong>.
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1.5 bg-white/12 px-3 py-1.5 rounded-lg border border-white/15">
                          <Car className="w-3.5 h-3.5 text-blue-200" />
                          {kpi.totalUnit} Unit Dalam Pengerjaan
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-white/12 px-3 py-1.5 rounded-lg border border-white/15">
                          <Gauge className="w-3.5 h-3.5 text-blue-200" />
                          {kpi.totalStall} Stall Operasional
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-white/12 px-3 py-1.5 rounded-lg border border-white/15">
                          <Star className="w-3.5 h-3.5 text-amber-300" />
                          {kpi.kepuasanPemilik}% Indeks Kepuasan Pemilik
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleOpenOperationalAnalytics}
                        className="inline-flex items-center justify-center gap-2 bg-white text-blue-800 hover:bg-blue-50 font-bold text-xs px-4 py-3 rounded-xl shadow-xs transition cursor-pointer"
                      >
                        <BarChart3 className="w-4 h-4" />
                        <span>Buka Dasbor Analitik Operasional</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveNav('keuangan')}
                        className="inline-flex items-center justify-center gap-2 bg-blue-950/60 hover:bg-blue-950/80 text-white border border-white/20 font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer"
                      >
                        <span>Periksa Laporan Keuangan</span>
                      </button>
                    </div>
                  </div>
                </section>

                <OwnerKpiCards kpi={kpi} loading={loading} />

                <OwnerOperationsSection
                  stations={stations}
                  ovenAlert={ovenAlert}
                  addApproval={addApproval}
                  revenueBreakdown={revenueBreakdown}
                  foremen={foremen}
                  recentOrders={recentOrders}
                />
              </>
            )}
          </main>
        </div>

        <footer className="bg-white border-t border-slate-200 py-3.5 px-4 sm:px-6 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Bengkel Cat Mobil &amp; Body Repair AUTO-D Waru, Sidoarjo.</p>
          <p className="text-[10px] text-slate-400">Executive Suite • Owner Portal</p>
        </footer>
      </div>
    </div>
  );
}