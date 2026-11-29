import React from 'react';
import { motion } from 'motion/react';
import { RegionalRiskMetric } from '../../types/disaster';
import { getDisasterMeta } from '../../utils/disasterUtils';
import { ArrowUpRight, ArrowDownRight, Minus, BrainCircuit } from 'lucide-react';
import {
  tacticalGridVariants,
  tacticalItemVariants,
  MOTION_DURATIONS,
  MOTION_EASE,
} from '../../utils/motionTokens';

interface RiskMatrixViewProps {
  risks: RegionalRiskMetric[];
}

export const RiskMatrixView: React.FC<RiskMatrixViewProps> = ({ risks }) => {
  return (
    <div className="space-y-4">
      {/* Top Advisory Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/40 to-[#0b101c] border border-purple-800/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BrainCircuit className="w-4 h-4 text-purple-400" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-400">
              AI RISK ASSESSMENT ENGINE (GEMINI PRO GEO-SPATIAL)
            </span>
          </div>
          <h2 className="text-lg font-bold text-white">
            Global Vulnerability & Regional Risk Matrix
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl mt-0.5">
            Real-time synthesis of environmental sensor data, terrain saturation indices, population exposure, and infrastructure stress metrics across active emergency theaters.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#0d1424] px-4 py-2.5 rounded-lg border border-slate-800 font-mono text-xs tabular-nums">
          <div>
            <span className="text-slate-500 block text-[10px]">MONITORED THEATERS</span>
            <span className="text-purple-400 font-bold text-base">{risks.length} REGIONS</span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <span className="text-slate-500 block text-[10px]">CRITICAL ZONES</span>
            <span className="text-rose-400 font-bold text-base">
              {risks.filter((r) => r.category === 'Critical').length} ACTIVE
            </span>
          </div>
        </div>
      </div>

      {/* Risk Cards Grid */}
      <motion.div
        variants={tacticalGridVariants}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
      >
        {risks.map((risk, index) => {
          const meta = getDisasterMeta(risk.primaryHazard);
          const isCritical = risk.category === 'Critical';
          const isHigh = risk.category === 'High';

          return (
            <motion.div
              key={risk.id}
              variants={tacticalItemVariants}
              className={`p-4 rounded-xl border transition-colors duration-150 relative overflow-hidden flex flex-col justify-between ${
                isCritical
                  ? 'bg-[#100f1c] border-rose-900/60 hover:border-rose-700/70 shadow-lg'
                  : isHigh
                  ? 'bg-[#0f121d] border-amber-900/60 hover:border-amber-700/70'
                  : 'bg-[#0c101c] border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Region & Hazard Header */}
                <div className="flex items-center justify-between mb-2">
                  <div
                    className="flex items-center gap-1.5 font-mono text-xs font-semibold"
                    style={{ color: meta.colorHex }}
                  >
                    <span>{meta.iconSymbol}</span>
                    <span>{meta.label}</span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      isCritical
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : isHigh
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                    }`}
                  >
                    {risk.category} Risk
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white mb-1">{risk.region}</h3>
                <p className="text-xs text-slate-400 mb-3">{risk.country}</p>

                {/* Composite Risk Score Meter */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs font-mono mb-1.5 tabular-nums">
                    <span className="text-slate-400">COMPOSITE RISK INDEX:</span>
                    <span
                      className={`font-bold ${
                        isCritical
                          ? 'text-rose-400'
                          : isHigh
                          ? 'text-amber-400'
                          : 'text-yellow-400'
                      }`}
                    >
                      {risk.compositeRiskScore} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: MOTION_DURATIONS.meter,
                        delay: Math.min(index * 0.04, 0.24),
                        ease: MOTION_EASE.tactical,
                      }}
                      className={`h-full rounded-full origin-left ${
                        isCritical ? 'bg-rose-500' : isHigh ? 'bg-amber-500' : 'bg-yellow-500'
                      }`}
                      style={{ width: `${risk.compositeRiskScore}%` }}
                    />
                  </div>
                </div>

                {/* Risk Sub-factors Breakdown */}
                <div className="space-y-1.5 text-[11px] font-mono mb-4 tabular-nums">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Environmental Threat:</span>
                    <span className="text-slate-200 font-bold">{risk.factors.environmental}%</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Population Exposure:</span>
                    <span className="text-slate-200 font-bold">
                      {risk.factors.populationDensity}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Infrastructure Fragility:</span>
                    <span className="text-slate-200 font-bold">
                      {risk.factors.infrastructureVulnerability}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Early Warning Efficacy:</span>
                    <span className="text-emerald-400 font-bold">
                      {risk.factors.earlyWarningCoverage}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer Trend & Alerts count */}
              <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                <div className="flex items-center gap-1">
                  <span>Trend:</span>
                  {risk.trend === 'increasing' ? (
                    <span className="text-rose-400 flex items-center gap-0.5 font-bold">
                      <ArrowUpRight className="w-3.5 h-3.5" /> Rising
                    </span>
                  ) : risk.trend === 'decreasing' ? (
                    <span className="text-emerald-400 flex items-center gap-0.5 font-bold">
                      <ArrowDownRight className="w-3.5 h-3.5" /> Lowering
                    </span>
                  ) : (
                    <span className="text-slate-300 flex items-center gap-0.5">
                      <Minus className="w-3.5 h-3.5" /> Stable
                    </span>
                  )}
                </div>
                <span className="text-cyan-400">{risk.alertCount} Active Alerts</span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};
