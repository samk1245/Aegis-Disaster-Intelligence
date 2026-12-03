import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EmergencyResource } from '../../types/disaster';
import { getResourceCategoryMeta } from '../../utils/disasterUtils';
import { Search, Building2, Phone, MapPin } from 'lucide-react';
import {
  tacticalItemVariants,
  MOTION_DURATIONS,
  MOTION_EASE,
  MOTION_SPRINGS,
} from '../../utils/motionTokens';
import { AegisCard } from '../common/AegisCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { AegisTabs } from '../common/AegisTabs';
import { AegisBadge } from '../common/AegisBadge';
import { AegisButton } from '../common/AegisButton';
import { AegisEmptyState } from '../common/AegisEmptyState';
import { ResourceCategoryIcon } from '../common/DisasterIcon';

interface ResourceDirectoryProps {
  resources: EmergencyResource[];
  onNotify?: (message: string) => void;
  showDemoBadges?: boolean;
}

const OccupancyMeter: React.FC<{
  percent: number;
  isFull: boolean;
  isNearCapacity: boolean;
}> = ({ percent, isFull, isNearCapacity }) => {
  const { ref, isVisible, prefersReducedMotion } = useScrollReveal<HTMLDivElement>({
    threshold: 0.1,
  });

  return (
    <div ref={ref} className="w-full h-2 rounded-full bg-[#10201A] overflow-hidden">
      <motion.div
        initial={prefersReducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: isVisible ? 1 : 0 }}
        transition={{
          duration: MOTION_DURATIONS.meter,
          ease: MOTION_EASE.tactical,
        }}
        className={`h-full rounded-full origin-left ${
          isFull ? 'bg-rose-500' : isNearCapacity ? 'bg-orange-400' : 'bg-[#5ED29C]'
        }`}
        style={{ width: `${Math.min(percent, 100)}%` }}
      />
    </div>
  );
};

export const ResourceDirectory: React.FC<ResourceDirectoryProps> = ({
  resources,
  onNotify,
  showDemoBadges = true,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'shelter' | 'hospital' | 'fire_station' | 'relief_center'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    return resources.filter((res) => {
      const matchesCat = selectedCategory === 'all' || res.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        res.name.toLowerCase().includes(q) ||
        res.location.name.toLowerCase().includes(q) ||
        res.location.address.toLowerCase().includes(q) ||
        res.services.some((s) => s.toLowerCase().includes(q));

      return matchesCat && matchesSearch;
    });
  }, [resources, selectedCategory, searchQuery]);

  return (
    <div className="space-y-4">
      <AegisCard
        variant="featured"
        reveal
        className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Building2 className="w-4 h-4 text-[#5ED29C]" />
            <span className="eyebrow-label text-[#5ED29C]">
              Safe Zones, Shelters &amp; Medical Grid
            </span>
          </div>
          <h3 className="section-heading text-[#F5F8F6]">
            Emergency Shelter &amp; Resource Directory
          </h3>
          <p className="secondary-copy mt-1">
            Real-time occupancy, supply reserves, and hotlines across operational shelters and
            trauma centers.
          </p>
        </div>

        <AegisBadge tone="accent">{resources.length} MONITORED ASSETS</AegisBadge>
      </AegisCard>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <AegisTabs
          size="xs"
          ariaLabel="Filter resource category"
          value={selectedCategory}
          onChange={setSelectedCategory}
          options={[
            { id: 'all', label: 'All Assets' },
            { id: 'shelter', label: 'Shelter' },
            { id: 'hospital', label: 'Hospital' },
            { id: 'fire_station', label: 'Rescue Depot' },
            { id: 'relief_center', label: 'Relief Hub' },
          ]}
        />

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA9A2] pointer-events-none" />
          <input
            type="text"
            placeholder="Search facility, sector, service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search shelters and resources"
            className="aegis-input w-full pl-9 pr-3 py-2"
          />
        </div>
      </div>

      {/* Resource Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.length === 0 ? (
            <div className="col-span-full">
              <AegisEmptyState
                title="No matching facilities"
                description="No shelters or emergency depots match the current search and category filter."
                actionLabel="Reset filters"
                onAction={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
              />
            </div>
          ) : (
            filtered.map((res) => {
              const catMeta = getResourceCategoryMeta(res.category);
              const occupancyPercent = Math.round((res.capacity.current / res.capacity.max) * 100);
              const isFull = occupancyPercent >= 100;
              const isNearCapacity = occupancyPercent >= 85 && !isFull;

              return (
                <motion.div
                  layout="position"
                  key={res.id}
                  variants={tacticalItemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={MOTION_SPRINGS.panel}
                  className="aegis-card aegis-card-interactive p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#5ED29C]">
                        <ResourceCategoryIcon category={res.category} className="w-3.5 h-3.5" />
                        <span>{catMeta.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {showDemoBadges && res.isDemoScenario && (
                          <AegisBadge tone="warning" pill={false}>
                            Demo
                          </AegisBadge>
                        )}
                        <AegisBadge
                          tone={isFull ? 'critical' : isNearCapacity ? 'high' : 'safe'}
                          pill={false}
                        >
                          {isFull ? 'Full' : isNearCapacity ? 'Near Cap' : 'Open'}
                        </AegisBadge>
                      </div>
                    </div>

                    <h4 className="card-heading text-[#F5F8F6] mb-1.5">{res.name}</h4>

                    <div className="flex items-start gap-1.5 secondary-copy mb-4">
                      <MapPin className="w-3.5 h-3.5 text-[#5ED29C]/75 shrink-0 mt-0.5" />
                      <span>{res.location.address}</span>
                    </div>

                    <div className="aegis-well mb-3.5 p-3 text-xs font-mono tabular-nums">
                      <div className="flex items-center justify-between mb-2">
                        <span className="eyebrow-label text-[#9AA9A2]">OCCUPANCY</span>
                        <span className="font-bold text-[#F5F8F6]">
                          {res.capacity.current} / {res.capacity.max} ({occupancyPercent}%)
                        </span>
                      </div>
                      <OccupancyMeter
                        percent={occupancyPercent}
                        isFull={isFull}
                        isNearCapacity={isNearCapacity}
                      />
                    </div>

                    <div className="mb-3.5">
                      <div className="eyebrow-label text-[#9AA9A2] mb-1.5">Supply Reserves</div>
                      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-center">
                        {(['medical', 'rations', 'water'] as const).map((supply) => (
                          <div key={supply} className="aegis-well-elevated p-2">
                            <span className="text-[#9AA9A2] block text-[10px] uppercase">
                              {supply}
                            </span>
                            <span
                              className={
                                res.supplyStock[supply] === 'adequate'
                                  ? 'text-[#5ED29C] font-bold'
                                  : 'text-rose-300 font-bold'
                              }
                            >
                              {res.supplyStock[supply].toUpperCase()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {res.services.map((serv, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md text-[11px] bg-[#10201A] text-[#F5F8F6]/80 border border-white/[0.08]"
                        >
                          {serv}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono tabular-nums">
                    <div className="text-[#9AA9A2]">
                      Hotline:{' '}
                      <strong className="text-[#5ED29C]">{res.contact.emergencyHotline}</strong>
                    </div>

                    <AegisButton
                      variant="secondary"
                      size="xs"
                      leftIcon={<Phone className="w-3 h-3 text-[#5ED29C]" />}
                      onClick={() => {
                        const msg = `Dispatch contact logged for ${res.name} (${res.contact.phone} • Hotline ${res.contact.emergencyHotline})`;
                        onNotify?.(msg);
                      }}
                    >
                      Call Desk
                    </AegisButton>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
