import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { MOCK_SENSOR_TIMELINE, MOCK_DISASTER_DISTRIBUTION } from '../../data/mockData';
import { DisasterIncident, DisasterType } from '../../types/disaster';
import { getDisasterMeta } from '../../utils/disasterUtils';
import { TrendingUp, PieChart as PieIcon } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { AegisCard } from '../common/AegisCard';

interface AnalyticsChartsProps {
  incidents?: DisasterIncident[];
}

const CustomAreaTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 rounded-xl bg-[#0D1412] border border-white/15 text-xs font-mono shadow-2xl tabular-nums">
        <p className="text-white/65 font-semibold mb-1">TIME: {label}</p>
        <p className="text-rose-300 font-bold">THREAT SCORE: {payload[0]?.value}/100</p>
        <p className="text-[#5ED29C] font-semibold">EMERGENCY CALLS: {payload[1]?.value}</p>
      </div>
    );
  }
  return null;
};

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ incidents = [] }) => {
  const { ref, isVisible, prefersReducedMotion } = useScrollReveal<HTMLDivElement>({
    threshold: 0.05,
  });

  const distribution = useMemo(() => {
    if (!incidents.length) {
      return MOCK_DISASTER_DISTRIBUTION.map((d) => ({
        ...d,
        count: 1,
      }));
    }

    const counts = new Map<DisasterType, number>();
    for (const inc of incidents) {
      counts.set(inc.type, (counts.get(inc.type) || 0) + 1);
    }

    const total = incidents.length;
    return Array.from(counts.entries())
      .map(([type, count]) => {
        const meta = getDisasterMeta(type);
        return {
          name: meta.label,
          count,
          percentage: Math.round((count / total) * 100),
          color: meta.colorHex,
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [incidents]);

  const totalActiveCount = incidents.length || 4;

  return (
    <div
      ref={ref}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transitionProperty: 'opacity, transform',
              transitionDuration: '620ms',
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              transform: isVisible
                ? 'translate3d(0, 0, 0) scale(1)'
                : 'translate3d(0, 24px, 0) scale(0.985)',
              opacity: isVisible ? 1 : 0,
            }
      }
      className="grid grid-cols-1 lg:grid-cols-3 gap-4"
    >
      {/* 24-Hour Threat Level & Sensor Load */}
      <AegisCard className="lg:col-span-2 p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
              <TrendingUp className="w-4 h-4 text-[#5ED29C]" />
            </span>
            <h3 className="card-heading text-[#F4F7F5]">
              Composite Threat Index (24h Model)
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] text-white/65">
              DEMO SERIES
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-rose-300">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Threat Level
            </span>
            <span className="flex items-center gap-1.5 text-[#5ED29C]">
              <span className="w-2 h-2 rounded-full bg-[#5ED29C]" />
              Response Load
            </span>
          </div>
        </div>

        <div className="h-48 w-full">
          {isVisible && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={MOCK_SENSOR_TIMELINE}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="callsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5ED29C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#5ED29C" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  stroke="rgba(255,255,255,0.22)"
                  tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.65)' }}
                  tickLine={false}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.22)"
                  tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.65)' }}
                  tickLine={false}
                />
                <Tooltip content={<CustomAreaTooltip />} />
                <Area
                  type="monotone"
                  dataKey="threatLevel"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#threatGradient)"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={650}
                  animationEasing="ease-out"
                />
                <Area
                  type="monotone"
                  dataKey="emergencyCalls"
                  stroke="#5ED29C"
                  strokeWidth={1.85}
                  strokeDasharray="4 4"
                  fillOpacity={1}
                  fill="url(#callsGradient)"
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={750}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </AegisCard>

      {/* Hazard Distribution */}
      <AegisCard className="p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
              <PieIcon className="w-4 h-4 text-[#5ED29C]" />
            </span>
            <h3 className="card-heading text-[#F4F7F5]">Active Hazard Types</h3>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#5ED29C] tabular-nums">
            {totalActiveCount} ACTIVE
          </span>
        </div>

        <div className="h-48 w-full">
          {isVisible && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distribution}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.78)' }}
                  tickLine={false}
                  axisLine={false}
                  width={98}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      return (
                        <div className="p-2.5 rounded-xl bg-[#0D1412] border border-white/15 text-xs font-mono text-[#F4F7F5] tabular-nums shadow-xl">
                          {item.name}: {item.count}{' '}
                          {item.count === 1 ? 'incident' : 'incidents'} ({item.percentage}%)
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="percentage"
                  radius={[0, 6, 6, 0]}
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={650}
                  animationEasing="ease-out"
                >
                  {distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </AegisCard>
    </div>
  );
};
