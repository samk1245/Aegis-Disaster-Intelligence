import React, { useMemo, useState } from 'react';
import { Building2, CheckSquare } from 'lucide-react';
import { DamageRecord } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';

interface DamageAssessmentModuleProps {
  records: DamageRecord[];
  onUpdateStatus: (id: string, nextStatus: DamageRecord['inspectionStatus']) => void;
}

export const DamageAssessmentModule: React.FC<DamageAssessmentModuleProps> = ({
  records,
  onUpdateStatus,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | DamageRecord['category']>('all');

  const filtered = useMemo(() => {
    return records.filter((r) => categoryFilter === 'all' || r.category === categoryFilter);
  }, [records, categoryFilter]);

  const totalAffected = records.reduce((s, r) => s + r.estimatedAffected, 0);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Building2 className="w-4 h-4 text-[#5ED29C]" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              INFRASTRUCTURE IMPACT TRIAGE
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] font-mono text-[9px] text-amber-300 uppercase">
              Demo Assessment Log
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#F4F7F5]">
            Damage Assessment: Infrastructure, Roads &amp; Utilities
          </h1>
          <p className="text-xs text-white/60 mt-0.5">
            Track impacted substations, embankment retaining walls, water lift stations, and residential clusters across Prayagraj.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-lg bg-[#070B0A] border border-white/10 font-mono text-xs">
          IMPACTED SERVICES:{' '}
          <strong className="text-amber-300">{formatCompactNumber(totalAffected)}</strong> residents
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#0D1412] border border-white/10 w-fit">
        {(
          [
            'all',
            'Power & Substation',
            'Road & Bridge',
            'Water Utility',
            'Residential Ward',
            'Hospital / School',
          ] as const
        ).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-jakarta transition-colors cursor-pointer ${
              categoryFilter === cat
                ? 'bg-[#5ED29C] text-[#070B0A] font-bold'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {cat === 'all' ? 'All Infrastructure' : cat}
          </button>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block p-4 rounded-xl bg-[#0D1412] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/10 font-mono text-[10px] text-white/45 uppercase">
              <th className="py-2.5 pr-4">Asset</th>
              <th className="py-2.5 pr-4">Category</th>
              <th className="py-2.5 pr-4">Sector</th>
              <th className="py-2.5 pr-4">Severity</th>
              <th className="py-2.5 pr-4">Affected</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filtered.map((rec) => {
              const nextStatus: DamageRecord['inspectionStatus'] =
                rec.inspectionStatus === 'pending'
                  ? 'inspected'
                  : rec.inspectionStatus === 'inspected'
                  ? 'repair_dispatched'
                  : 'inspected';
              return (
                <tr key={rec.id} className="hover:bg-[#121C18]/60">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#F4F7F5]">{rec.assetName}</div>
                    <div className="text-[11px] text-white/55 mt-0.5">{rec.impactDescription}</div>
                  </td>
                  <td className="py-3 pr-4 text-white/75">{rec.category}</td>
                  <td className="py-3 pr-4 text-white/70">{rec.sector}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                        rec.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-300'
                          : rec.severity === 'high'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-[#5ED29C]/15 text-[#5ED29C]'
                      }`}
                    >
                      {rec.severity}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#F4F7F5]">
                    {formatCompactNumber(rec.estimatedAffected)}
                  </td>
                  <td className="py-3 pr-4 font-mono text-[10px] uppercase text-[#5ED29C]">
                    {rec.inspectionStatus.replace('_', ' ')}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(rec.id, nextStatus)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#121C18] hover:bg-[#5ED29C] text-[#F4F7F5] hover:text-[#070B0A] border border-white/10 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <CheckSquare className="w-3 h-3" />
                      <span>
                        {rec.inspectionStatus === 'pending'
                          ? 'Mark Inspected'
                          : rec.inspectionStatus === 'inspected'
                          ? 'Dispatch Repair'
                          : 'Re-Verify'}
                      </span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((rec) => {
          const nextStatus: DamageRecord['inspectionStatus'] =
            rec.inspectionStatus === 'pending'
              ? 'inspected'
              : rec.inspectionStatus === 'inspected'
              ? 'repair_dispatched'
              : 'inspected';
          return (
            <div
              key={rec.id}
              className="p-3.5 rounded-xl bg-[#0D1412] border border-white/10 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-[#5ED29C] uppercase">{rec.category}</span>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase font-bold ${
                    rec.severity === 'critical'
                      ? 'bg-rose-500/20 text-rose-300'
                      : rec.severity === 'high'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-[#5ED29C]/15 text-[#5ED29C]'
                  }`}
                >
                  {rec.severity}
                </span>
              </div>
              <div className="font-bold text-[#F4F7F5]">{rec.assetName}</div>
              <p className="text-white/60">{rec.impactDescription}</p>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="font-mono text-[10px] text-white/55">
                  {rec.sector} • {rec.inspectionStatus.replace('_', ' ')}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateStatus(rec.id, nextStatus)}
                  className="px-2.5 py-1 rounded bg-[#5ED29C] text-[#070B0A] font-jakarta text-[11px] font-bold cursor-pointer"
                >
                  Advance Status
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
