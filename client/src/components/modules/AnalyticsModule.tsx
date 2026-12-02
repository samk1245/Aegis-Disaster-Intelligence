import React, { useMemo } from 'react';
import { BarChart3, Copy, Download, Gauge, Waves } from 'lucide-react';
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DashboardStats,
  DisasterIncident,
  EmergencyResource,
  WaterGaugeReading,
} from '../../types/disaster';
import {
  formatCompactNumber,
  getDisasterMeta,
  getSeverityBadgeClass,
  getStatusBadgeClass,
} from '../../utils/disasterUtils';
import { AnalyticsCharts } from '../dashboard/AnalyticsCharts';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { ScrollReveal } from '../common/ScrollReveal';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { AegisDataTable, AegisTableColumn } from '../common/AegisDataTable';

interface AnalyticsModuleProps {
  incidents: DisasterIncident[];
  resources: EmergencyResource[];
  waterGauges: WaterGaugeReading[];
  stats: DashboardStats;
  onNotify: (msg: string) => void;
}

export const AnalyticsModule: React.FC<AnalyticsModuleProps> = ({
  incidents,
  resources,
  waterGauges,
  stats,
  onNotify,
}) => {
  const chartsReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.06 });

  const shelterChartData = resources.map((r) => ({
    name: r.name.split(' ').slice(0, 2).join(' '),
    occupied: r.capacity.current,
    available: Math.max(0, r.capacity.max - r.capacity.current),
  }));

  const gaugeSeries = useMemo(() => {
    const times = waterGauges[0]?.history.map((h) => h.time) || [];
    return times.map((time, idx) => {
      const row: Record<string, string | number> = { time };
      waterGauges.forEach((gauge) => {
        row[gauge.station] = gauge.history[idx]?.level ?? 0;
      });
      return row;
    });
  }, [waterGauges]);

  const gaugeColors = ['#5ED29C', '#f43f5e', '#38bdf8'];

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: 'AEGIS Emergency Operations',
      stats,
      incidents,
      waterGauges,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegis-situation-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported JSON incident report.');
  };

  const handleExportCsv = () => {
    const header = 'ID,Title,Type,Severity,Status,Location,ThreatScore,AffectedPopulation,Demo\n';
    const rows = incidents
      .map((i) =>
        [
          i.id,
          `"${i.title.replace(/"/g, '""')}"`,
          i.type,
          i.severity,
          i.status,
          `"${i.location.name.replace(/"/g, '""')}"`,
          i.threatScore,
          i.impact?.affectedPopulation ?? 0,
          Boolean(i.isDemoScenario),
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegis-incidents-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported CSV incident summary.');
  };

  const handleCopySummary = async () => {
    const text = `AEGIS Briefing (${new Date().toLocaleString()}): ${incidents.length} active incidents, ${stats.criticalZones} critical zones, ${stats.sheltersOpen} shelters monitored.`;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Copied executive summary to clipboard.');
    } catch {
      onNotify('Clipboard unavailable in this browser context.');
    }
  };

  const incidentColumns: AegisTableColumn<DisasterIncident>[] = useMemo(
    () => [
      {
        key: 'title',
        header: 'Incident & Sector',
        sortable: true,
        sortValue: (i) => i.title,
        render: (inc) => {
          const meta = getDisasterMeta(inc.type);
          return (
            <div className="max-w-xs">
              <div className="font-bold text-[#F4F7F5] leading-snug">{inc.title}</div>
              <div className="text-[11px] text-white/65 mt-0.5 flex items-center gap-1.5">
                <span style={{ color: meta.colorHex }}>{meta.label}</span>
                <span>•</span>
                <span>{inc.location.name}</span>
              </div>
            </div>
          );
        },
      },
      {
        key: 'severity',
        header: 'Severity',
        sortable: true,
        sortValue: (i) =>
          i.severity === 'critical' ? 4 : i.severity === 'high' ? 3 : i.severity === 'moderate' ? 2 : 1,
        render: (inc) => (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${getSeverityBadgeClass(
              inc.severity
            )}`}
          >
            {inc.severity}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        sortValue: (i) => i.status,
        render: (inc) => (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${getStatusBadgeClass(
              inc.status
            )}`}
          >
            {inc.status}
          </span>
        ),
      },
      {
        key: 'threatScore',
        header: 'Threat Index',
        align: 'right',
        sortable: true,
        sortValue: (i) => i.threatScore,
        render: (inc) => (
          <span className="font-mono font-extrabold text-[#5ED29C] tabular-nums">
            {inc.threatScore}/100
          </span>
        ),
      },
      {
        key: 'exposed',
        header: 'Exposed Pop.',
        align: 'right',
        sortable: true,
        sortValue: (i) => i.impact?.affectedPopulation ?? 0,
        render: (inc) => (
          <span className="font-mono font-bold text-[#F4F7F5] tabular-nums">
            {formatCompactNumber(inc.impact?.affectedPopulation)}
          </span>
        ),
      },
      {
        key: 'source',
        header: 'Telemetry Source',
        render: (inc) => (
          <span className="text-xs font-mono text-white/65">
            {inc.isDemoScenario ? 'Demo Scenario' : inc.source}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-5">
      <PageHeader
        icon={<BarChart3 className="w-3.5 h-3.5" />}
        eyebrow="TREND ANALYTICS & REPORTING"
        title="Historical Trends, Shelter Load & Incident Reports"
        description="Visualize composite threat indices, hazard proportions, facility utilization, and download structured operational briefings."
        actions={
          <>
            <button
              type="button"
              onClick={handleCopySummary}
              className="aegis-btn-secondary px-3.5 py-2 rounded-xl text-xs cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#5ED29C]" />
              <span>Copy Summary</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="aegis-btn-secondary px-3.5 py-2 rounded-xl text-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#5ED29C]" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="aegis-btn-primary px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </>
        }
      />

      <AnalyticsCharts incidents={incidents} />

      {/* Response Performance Metrics */}
      <AegisCard variant="featured" reveal className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#10251D] border border-[#53D9D0]/35">
              <Gauge className="w-4 h-4 text-[#53D9D0]" />
            </span>
            <div>
              <h2 className="card-heading text-[#F5F8F6]">Response Performance Summary</h2>
              <p className="text-[11px] text-[#A5B3AC]">
                Operational efficiency metrics calculated from current theater &amp; shelter capacity
              </p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] text-amber-300 uppercase">
            Operations Telemetry
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 font-mono tabular-nums">
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#A5B3AC] block mb-1">READINESS SCORE</span>
            <span className="metric-number-compact aegis-gradient-text">
              <AnimatedCounter value={stats.systemReadinessPercent} decimals={1} suffix="%" />
            </span>
          </div>
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#A5B3AC] block mb-1">DISPATCH TARGET</span>
            <span className="metric-number-compact text-[#53D9D0]">
              <AnimatedCounter value={8} suffix=" min" />
            </span>
          </div>
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#A5B3AC] block mb-1">SHELTER HEADROOM</span>
            <span className="metric-number-compact text-[#5ED29C]">
              <AnimatedCounter
                value={Math.max(
                  0,
                  Math.round(
                    (resources.reduce((s, r) => s + (r.capacity.max - r.capacity.current), 0) /
                      Math.max(
                        1,
                        resources.reduce((s, r) => s + r.capacity.max, 0)
                      )) *
                      100
                  )
                )}
                suffix="%"
              />
            </span>
          </div>
          <div className="aegis-well p-3.5">
            <span className="eyebrow-label text-[#A5B3AC] block mb-1">UNITS ACTIVE</span>
            <span className="metric-number-compact text-[#F5F8F6]">
              <AnimatedCounter value={stats.emergencyUnitsDeployed} />
            </span>
          </div>
        </div>
      </AegisCard>

      <ScrollReveal yOffset={22} durationMs={620}>
        <div ref={chartsReveal.ref} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="aegis-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
                  <Waves className="w-4 h-4 text-[#5ED29C]" />
                </span>
                <h2 className="card-heading text-[#F4F7F5]">
                  Prayagraj River Water-Level Curves
                </h2>
              </div>
              <span className="font-mono text-[10px] font-semibold text-amber-300">
                DEMO GAUGE SERIES (MSL m)
              </span>
            </div>
            <div className="flex flex-wrap gap-3.5 mb-3 text-[11px] font-mono">
              {waterGauges.map((g, idx) => (
                <span key={g.station} className="flex items-center gap-1.5 text-white/80">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: gaugeColors[idx % gaugeColors.length] }}
                  />
                  {g.station}
                </span>
              ))}
            </div>
            <div className="h-60 w-full">
              {chartsReveal.isVisible && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={gaugeSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <XAxis
                      dataKey="time"
                      stroke="rgba(255,255,255,0.22)"
                      tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.7)' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[82.8, 85.8]}
                      stroke="rgba(255,255,255,0.22)"
                      tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.65)' }}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0D1412',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '10px',
                        fontSize: '11px',
                      }}
                    />
                    <ReferenceLine
                      y={84.73}
                      stroke="#f43f5e"
                      strokeDasharray="4 4"
                      label={{ value: 'Danger 84.73m', fill: '#fda4af', fontSize: 10 }}
                    />
                    {waterGauges.map((g, idx) => (
                      <Line
                        key={g.station}
                        type="monotone"
                        dataKey={g.station}
                        stroke={gaugeColors[idx % gaugeColors.length]}
                        strokeWidth={2.2}
                        dot={{ r: 2.5 }}
                        isAnimationActive={!chartsReveal.prefersReducedMotion}
                        animationDuration={700}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="aegis-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="card-heading text-[#F4F7F5]">
                Shelter &amp; Medical Capacity Utilization
              </h2>
              <span className="font-mono text-[10px] font-semibold text-white/60">
                OCCUPIED VS HEADROOM
              </span>
            </div>
            <div className="h-64 w-full">
              {chartsReveal.isVisible && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={shelterChartData}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      stroke="rgba(255,255,255,0.22)"
                      tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.7)' }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="rgba(255,255,255,0.22)"
                      tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.65)' }}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0D1412',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '10px',
                        fontSize: '11px',
                      }}
                    />
                    <Bar
                      dataKey="occupied"
                      stackId="cap"
                      fill="#f59e0b"
                      radius={[0, 0, 0, 0]}
                      isAnimationActive={!chartsReveal.prefersReducedMotion}
                      animationDuration={650}
                    />
                    <Bar
                      dataKey="available"
                      stackId="cap"
                      fill="#5ED29C"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={!chartsReveal.prefersReducedMotion}
                      animationDuration={750}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Active Incident Intelligence Ledger */}
      <AegisDataTable
        title="Active Incident Intelligence Ledger"
        subtitle="Sortable operational breakdown matching current theater telemetry and CSV/JSON export datasets."
        columns={incidentColumns}
        data={incidents}
        getRowKey={(inc) => inc.id}
        searchableText={(inc) =>
          `${inc.title} ${inc.location.name} ${inc.type} ${inc.severity} ${inc.status}`
        }
        searchPlaceholder="Search incident or sector..."
        initialSortKey="threatScore"
        initialSortDir="desc"
        minWidthClass="min-w-[780px]"
      />
    </div>
  );
};
