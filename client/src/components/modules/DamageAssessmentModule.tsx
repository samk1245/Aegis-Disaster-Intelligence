import React, { useMemo, useState } from 'react';
import { Building2, CheckSquare } from 'lucide-react';
import { DamageRecord } from '../../types/disaster';
import { formatCompactNumber } from '../../utils/disasterUtils';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { AegisDataTable, AegisTableColumn } from '../common/AegisDataTable';
import { AegisTabs } from '../common/AegisTabs';
import { AegisBadge, RiskTierBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';

interface DamageAssessmentModuleProps {
  records: DamageRecord[];
  onUpdateStatus: (id: string, nextStatus: DamageRecord['inspectionStatus']) => void;
  showDemoBadges?: boolean;
}

export const DamageAssessmentModule: React.FC<DamageAssessmentModuleProps> = ({
  records,
  onUpdateStatus,
  showDemoBadges = true,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | DamageRecord['category']>('all');

  const filtered = useMemo(() => {
    return records.filter((r) => categoryFilter === 'all' || r.category === categoryFilter);
  }, [records, categoryFilter]);

  const totalAffected = records.reduce((s, r) => s + r.estimatedAffected, 0);
  const pendingCount = records.filter((r) => r.inspectionStatus === 'pending').length;
  const inspectedCount = records.filter((r) => r.inspectionStatus === 'inspected').length;
  const dispatchedCount = records.filter((r) => r.inspectionStatus === 'repair_dispatched').length;

  const columns: AegisTableColumn<DamageRecord>[] = useMemo(
    () => [
      {
        key: 'asset',
        header: 'Asset & Impact',
        sortable: true,
        sortValue: (r) => r.assetName,
        render: (rec) => (
          <div className="max-w-xs">
            <div className="font-semibold text-[#F5F8F6] leading-snug">{rec.assetName}</div>
            <div className="text-xs text-[#9AA9A2] mt-0.5 leading-relaxed">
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
        render: (rec) => <span className="text-[#F5F8F6]/85 font-medium">{rec.category}</span>,
      },
      {
        key: 'sector',
        header: 'Sector',
        sortable: true,
        sortValue: (r) => r.sector,
        render: (rec) => <span className="text-[#9AA9A2]">{rec.sector}</span>,
      },
      {
        key: 'severity',
        header: 'Severity',
        sortable: true,
        sortValue: (r) => (r.severity === 'critical' ? 3 : r.severity === 'high' ? 2 : 1),
        render: (rec) => <RiskTierBadge tier={rec.severity} />,
      },
      {
        key: 'affected',
        header: 'Affected',
        align: 'right',
        sortable: true,
        sortValue: (r) => r.estimatedAffected,
        render: (rec) => (
          <span className="font-mono font-bold text-[#F5F8F6] tabular-nums">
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
          <AegisBadge
            pill={false}
            tone={
              rec.inspectionStatus === 'repair_dispatched'
                ? 'safe'
                : rec.inspectionStatus === 'inspected'
                ? 'low'
                : 'high'
            }
          >
            {rec.inspectionStatus.replace('_', ' ')}
          </AegisBadge>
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
            <AegisButton
              variant="secondary"
              size="xs"
              leftIcon={<CheckSquare className="w-3.5 h-3.5 text-[#5ED29C]" />}
              onClick={() => onUpdateStatus(rec.id, nextStatus)}
              className="whitespace-nowrap"
            >
              {rec.inspectionStatus === 'pending'
                ? 'Mark Inspected'
                : rec.inspectionStatus === 'inspected'
                ? 'Dispatch Repair'
                : 'Re-Verify'}
            </AegisButton>
          );
        },
      },
    ],
    [onUpdateStatus]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        compact
        icon={<Building2 className="w-3.5 h-3.5" />}
        eyebrow="Infrastructure Impact Triage"
        title="Damage Assessment: Infrastructure, Roads & Utilities"
        description="Track impacted substations, embankment retaining walls, water lift stations, and residential clusters across Prayagraj."
        badges={
          showDemoBadges ? <AegisBadge tone="warning">Demo Assessment Log</AegisBadge> : undefined
        }
        actions={
          <div className="aegis-well px-5 py-3 font-mono tabular-nums">
            <span className="eyebrow-label text-[#9AA9A2] block">IMPACTED SERVICES</span>
            <span className="metric-number-compact text-orange-300">
              <AnimatedCounter value={totalAffected} compact />
            </span>
            <span className="text-[11px] text-[#9AA9A2] ml-1.5">residents</span>
          </div>
        }
      />

      {/* Triage Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Assets', val: records.length, color: 'text-[#F5F8F6]' },
          { label: 'Pending Inspection', val: pendingCount, color: 'text-orange-300' },
          { label: 'Inspected', val: inspectedCount, color: 'text-[#53D9D0]' },
          { label: 'Repair Dispatched', val: dispatchedCount, color: 'text-[#5ED29C]' },
        ].map((item, idx) => (
          <AegisCard
            key={item.label}
            reveal
            revealDelayMs={idx * 50}
            className="p-4 flex items-center justify-between"
          >
            <span className="eyebrow-label text-[#9AA9A2]">{item.label}</span>
            <span className={`metric-number-compact ${item.color}`}>
              <AnimatedCounter value={item.val} />
            </span>
          </AegisCard>
        ))}
      </div>

      {/* Category Filter */}
      <AegisTabs
        size="xs"
        ariaLabel="Filter infrastructure category"
        value={categoryFilter}
        onChange={setCategoryFilter}
        options={[
          { id: 'all', label: 'All Infrastructure', count: records.length },
          { id: 'Power & Substation', label: 'Power & Substation' },
          { id: 'Road & Bridge', label: 'Road & Bridge' },
          { id: 'Water Utility', label: 'Water Utility' },
          { id: 'Residential Ward', label: 'Residential Ward' },
          { id: 'Hospital / School', label: 'Hospital / School' },
        ]}
      />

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
