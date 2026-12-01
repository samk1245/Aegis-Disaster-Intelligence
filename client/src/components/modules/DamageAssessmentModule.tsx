import React, { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Building2, CheckSquare } from 'lucide-react';
import { DamageRecord } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';
import { PageHeader } from '../common/PageHeader';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { AegisDataTable, AegisTableColumn } from '../common/AegisDataTable';
import { MOTION_SPRINGS } from '../../utils/motionTokens';

interface DamageAssessmentModuleProps {
  records: DamageRecord[];
  onUpdateStatus: (id: string, nextStatus: DamageRecord['inspectionStatus']) => void;
}

export const DamageAssessmentModule: React.FC<DamageAssessmentModuleProps> = ({
  records,
  onUpdateStatus,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | DamageRecord['category']>('all');
  const instanceId = useId();

  const filtered = useMemo(() => {
    return records.filter((r) => categoryFilter === 'all' || r.category === categoryFilter);
  }, [records, categoryFilter]);

  const totalAffected = records.reduce((s, r) => s + r.estimatedAffected, 0);

  const columns: AegisTableColumn<DamageRecord>[] = useMemo(
    () => [
      {
        key: 'asset',
        header: 'Asset & Impact',
        sortable: true,
        sortValue: (r) => r.assetName,
        render: (rec) => (
          <div className="max-w-xs">
            <div className="font-bold text-[#F4F7F5] leading-snug">{rec.assetName}</div>
            <div className="text-xs text-white/65 mt-0.5 leading-relaxed">
              {rec.impactDescription}
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        header: 'Category',
        sortable: true,
        sortValue: (r) => r.category,
        render: (rec) => <span className="text-white/80 font-medium">{rec.category}</span>,
      },
      {
        key: 'sector',
        header: 'Sector',
        sortable: true,
        sortValue: (r) => r.sector,
        render: (rec) => <span className="text-white/75">{rec.sector}</span>,
      },
      {
        key: 'severity',
        header: 'Severity',
        sortable: true,
        sortValue: (r) =>
          r.severity === 'critical' ? 3 : r.severity === 'high' ? 2 : 1,
        render: (rec) => (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase font-bold border ${
              rec.severity === 'critical'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/35'
                : rec.severity === 'high'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
                : 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                rec.severity === 'critical'
                  ? 'bg-rose-400'
                  : rec.severity === 'high'
                  ? 'bg-amber-400'
                  : 'bg-[#5ED29C]'
              }`}
            />
            {rec.severity}
          </span>
        ),
      },
      {
        key: 'affected',
        header: 'Affected',
        align: 'right',
        sortable: true,
        sortValue: (r) => r.estimatedAffected,
        render: (rec) => (
          <span className="font-mono font-bold text-[#F4F7F5] tabular-nums">
            {formatCompactNumber(rec.estimatedAffected)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        sortValue: (r) => r.inspectionStatus,
        render: (rec) => (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-md font-mono text-[10px] font-bold uppercase border ${
              rec.inspectionStatus === 'repair_dispatched'
                ? 'bg-[#5ED29C]/15 text-[#5ED29C] border-[#5ED29C]/35'
                : rec.inspectionStatus === 'inspected'
                ? 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
            }`}
          >
            {rec.inspectionStatus.replace('_', ' ')}
          </span>
        ),
      },
      {
        key: 'action',
        header: 'Action',
        align: 'right',
        render: (rec) => {
          const nextStatus: DamageRecord['inspectionStatus'] =
            rec.inspectionStatus === 'pending'
              ? 'inspected'
              : rec.inspectionStatus === 'inspected'
              ? 'repair_dispatched'
              : 'inspected';
          return (
            <button
              type="button"
              onClick={() => onUpdateStatus(rec.id, nextStatus)}
              className="aegis-btn-secondary px-3 py-1.5 rounded-xl text-[11px] cursor-pointer whitespace-nowrap"
            >
              <CheckSquare className="w-3.5 h-3.5 text-[#5ED29C]" />
              <span>
                {rec.inspectionStatus === 'pending'
                  ? 'Mark Inspected'
                  : rec.inspectionStatus === 'inspected'
                  ? 'Dispatch Repair'
                  : 'Re-Verify'}
              </span>
            </button>
          );
        },
      },
    ],
    [onUpdateStatus]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        icon={<Building2 className="w-3.5 h-3.5" />}
        eyebrow="INFRASTRUCTURE IMPACT TRIAGE"
        title="Damage Assessment: Infrastructure, Roads & Utilities"
        description="Track impacted substations, embankment retaining walls, water lift stations, and residential clusters across Prayagraj."
        badges={
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] font-semibold text-amber-300 uppercase">
            Demo Assessment Log
          </span>
        }
        actions={
          <div className="aegis-well px-5 py-3 font-mono tabular-nums">
            <span className="eyebrow-label text-white/55 block">IMPACTED SERVICES</span>
            <span className="metric-number-compact text-amber-300">
              <AnimatedCounter value={totalAffected} compact />
            </span>
            <span className="text-[11px] text-white/65 ml-1.5">residents</span>
          </div>
        }
      />

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0D1412] border border-white/10 w-fit">
        {(
          [
            'all',
            'Power & Substation',
            'Road & Bridge',
            'Water Utility',
            'Residential Ward',
            'Hospital / School',
          ] as const
        ).map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`relative px-3 py-1.5 rounded-lg text-[11px] font-jakarta transition-colors cursor-pointer ${
                active ? 'text-[#070B0A] font-bold' : 'text-white/65 hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`damage-cat-${instanceId}`}
                  transition={MOTION_SPRINGS.reticle}
                  className="absolute inset-0 rounded-lg bg-[#5ED29C] pointer-events-none"
                />
              )}
              <span className="relative z-10">
                {cat === 'all' ? 'All Infrastructure' : cat}
              </span>
            </button>
          );
        })}
      </div>

      {/* Responsive Operations Table */}
      <AegisDataTable
        title="Infrastructure Triage Registry"
        subtitle="Click any column header to sort assets by severity, affected residents, or inspection status."
        columns={columns}
        data={filtered}
        getRowKey={(rec) => rec.id}
        searchableText={(rec) =>
          `${rec.assetName} ${rec.category} ${rec.sector} ${rec.impactDescription} ${rec.severity}`
        }
        searchPlaceholder="Filter asset, sector, or utility..."
        initialSortKey="affected"
        initialSortDir="desc"
        minWidthClass="min-w-[820px]"
      />
    </div>
  );
};
