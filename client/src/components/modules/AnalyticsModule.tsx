import React, { useMemo } from 'react';
import { BarChart3, Copy, Download, Waves } from 'lucide-react';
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
import { AnalyticsCharts } from '../dashboard/AnalyticsCharts';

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

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-[#5ED29C]" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              TREND ANALYTICS &amp; REPORTING
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#F4F7F5]">
            Historical Trends, Shelter Load &amp; Incident Reports
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            Visualize composite threat indices, hazard proportions, facility utilization, and download structured operational briefings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121C18] hover:bg-[#192822] border border-white/10 text-xs text-[#F4F7F5] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[#5ED29C]" />
            <span>Copy Summary</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121C18] hover:bg-[#192822] border border-white/10 text-xs text-[#F4F7F5] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#5ED29C]" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta font-bold text-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <AnalyticsCharts incidents={incidents} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Waves className="w-4 h-4 text-[#5ED29C]" />
              <h2 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
                Prayagraj River Water-Level Curves
              </h2>
            </div>
            <span className="font-mono text-[10px] text-amber-300">
              DEMO GAUGE SERIES (MSL m)
            </span>
          </div>
          <div className="flex flex-wrap gap-3 mb-2 text-[10px] font-mono">
            {waterGauges.map((g, idx) => (
              <span key={g.station} className="flex items-center gap-1.5 text-white/75">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: gaugeColors[idx % gaugeColors.length] }}
                />
                {g.station}
              </span>
            ))}
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gaugeSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <XAxis
                  dataKey="time"
                  stroke="rgba(255,255,255,0.2)"
                  tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.65)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[82.8, 85.8]}
                  stroke="rgba(255,255,255,0.2)"
                  tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.55)' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1412',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px',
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
                    strokeWidth={2}
                    dot={{ r: 2.5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
              Shelter &amp; Medical Capacity Utilization
            </h2>
            <span className="font-mono text-[10px] text-white/50">OCCUPIED VS HEADROOM</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shelterChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  stroke="rgba(255,255,255,0.2)"
                  tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.65)' }}
                  tickLine={false}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.2)"
                  tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.55)' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1412',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="occupied" stackId="cap" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="available" stackId="cap" fill="#5ED29C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
