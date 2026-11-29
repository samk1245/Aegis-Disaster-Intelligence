import React, { useMemo } from 'react';
import { motion } from 'motion/react';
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
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface AnalyticsChartsProps {
  incidents?: DisasterIncident[];
}

const CustomAreaTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2.5 rounded-lg bg-[#0d1527] border border-slate-700 text-xs font-mono shadow-2xl tabular-nums">
        <p className="text-slate-400 font-semibold mb-1">TIME: {label} UTC</p>
        <p className="text-rose-400 font-bold">THREAT SCORE: {payload[0]?.value}/100</p>
        <p className="text-cyan-400">EMERGENCY CALLS: {payload[1]?.value}</p>
      </div>
    );
  }
  return null;
};

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ incidents = [] }) => {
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

  const totalActiveCount = incidents.length || 6;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATIONS.base, ease: MOTION_EASE.tactical }}
      className="grid grid-cols-1 lg:grid-cols-3 gap-3"
    >
      {/* 24-Hour Threat Level & Sensor Load (2 Columns) */}
      <div className="lg:col-span-2 p-3.5 rounded-xl bg-[#0b101c] border border-slate-800/80 shadow-lg flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-rose-500" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              Composite Threat Index (24h Trend)
            </h3>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-mono">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Threat Level
            </span>
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              Emergency Load
            </span>
          </div>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MOCK_SENSOR_TIMELINE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="callsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} />
              <YAxis stroke="#475569" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} />
              <Tooltip content={<CustomAreaTooltip />} />
              <Area
                type="monotone"
                dataKey="threatLevel"
                stroke="#ef4444"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#threatGradient)"
                animationDuration={450}
                animationEasing="ease-out"
              />
              <Area
                type="monotone"
                dataKey="emergencyCalls"
                stroke="#06b6d4"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#callsGradient)"
                animationDuration={450}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hazard Distribution (1 Column) */}
      <div className="p-3.5 rounded-xl bg-[#0b101c] border border-slate-800/80 shadow-lg flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              Active Hazard Types
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-500 tabular-nums">
            {totalActiveCount} ACTIVE
          </span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={distribution}
              layout="vertical"
              margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 10, fill: '#cbd5e1' }}
                tickLine={false}
                axisLine={false}
                width={84}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    return (
                      <div className="p-1.5 rounded bg-[#0d1527] border border-slate-700 text-[10px] font-mono text-slate-200 tabular-nums">
                        {item.name}: {item.count} {item.count === 1 ? 'incident' : 'incidents'} ({item.percentage}%)
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="percentage" radius={[0, 4, 4, 0]} animationDuration={450} animationEasing="ease-out">
                {distribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};
