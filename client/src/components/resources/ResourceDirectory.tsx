import React, { useState, useMemo, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EmergencyResource } from '../../types/disaster';
import { getResourceCategoryMeta } from '../../utils/disasterUtils';
import { Search, Building2, Phone, MapPin, Filter } from 'lucide-react';
import {
  tacticalItemVariants,
  MOTION_DURATIONS,
  MOTION_EASE,
  MOTION_SPRINGS,
} from '../../utils/motionTokens';
import { AegisCard } from '../common/AegisCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';

interface ResourceDirectoryProps {
  resources: EmergencyResource[];
  onNotify?: (message: string) => void;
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
    <div ref={ref} className="w-full h-2 rounded-full bg-[#121C18] overflow-hidden">
      <motion.div
        initial={prefersReducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: isVisible ? 1 : 0 }}
        transition={{
          duration: MOTION_DURATIONS.meter,
          ease: MOTION_EASE.tactical,
        }}
        className={`h-full rounded-full origin-left ${
          isFull ? 'bg-rose-500' : isNearCapacity ? 'bg-amber-400' : 'bg-[#5ED29C]'
        }`}
        style={{ width: `${Math.min(percent, 100)}%` }}
      />
    </div>
  );
};

export const ResourceDirectory: React.FC<ResourceDirectoryProps> = ({ resources, onNotify }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const instanceId = useId();

  const filtered = useMemo(() => {
    return resources.filter((res) => {
      const matchesCat = selectedCategory === 'all' || res.category === selectedCategory;
      const matchesSearch =
        res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.services.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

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
              SAFE ZONES, SHELTERS &amp; MEDICAL GRID
            </span>
          </div>
          <h3 className="section-heading text-[#F4F7F5]">
            Emergency Shelter &amp; Resource Directory
          </h3>
          <p className="secondary-copy mt-1">
            Real-time occupancy, supply reserves, and hotlines across operational shelters and trauma centers.
          </p>
        </div>

        <span className="px-3.5 py-2 rounded-xl bg-[#121C18] border border-[#5ED29C]/35 text-[#5ED29C] font-mono text-xs font-bold tabular-nums shrink-0">
          {resources.length} MONITORED ASSETS
        </span>
      </AegisCard>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0D1412] border border-white/10 w-full sm:w-auto">
          {['all', 'shelter', 'hospital', 'fire_station', 'relief_center'].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3 py-1.5 rounded-lg text-[11px] font-jakarta uppercase tracking-wider transition-colors cursor-pointer ${
                  active ? 'text-[#070B0A] font-bold' : 'text-white/65 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`resource-cat-${instanceId}`}
                    transition={MOTION_SPRINGS.reticle}
                    className="absolute inset-0 rounded-lg bg-[#5ED29C] pointer-events-none"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'all' ? 'All Assets' : cat.replace('_', ' ')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
          <input
            type="text"
            placeholder="Search facility, sector, service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="aegis-input w-full pl-9 pr-3 py-2"
          />
        </div>
      </div>

      {/* Resource Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.length === 0 ? (
            <motion.div
              key="empty-resources"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
              className="aegis-card col-span-full flex flex-col items-center justify-center py-12 text-center text-white/60"
            >
              <Filter className="w-8 h-8 mb-2 stroke-1" />
              <p className="text-xs font-mono">No facilities match current filter criteria</p>
            </motion.div>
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
                        <span>{catMeta.icon}</span>
                        <span>{catMeta.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {res.isDemoScenario && (
                          <span className="px-2 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono text-amber-300 uppercase">
                            Demo
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${
                            isFull
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                              : isNearCapacity
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                              : 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/35'
                          }`}
                        >
                          {isFull ? 'Full' : isNearCapacity ? 'Near Cap' : 'Open'}
                        </span>
                      </div>
                    </div>

                    <h4 className="card-heading text-[#F4F7F5] mb-1.5">{res.name}</h4>

                    <div className="flex items-start gap-1.5 secondary-copy mb-4">
                      <MapPin className="w-3.5 h-3.5 text-[#5ED29C]/75 shrink-0 mt-0.5" />
                      <span>{res.location.address}</span>
                    </div>

                    <div className="aegis-well mb-3.5 p-3 text-xs font-mono tabular-nums">
                      <div className="flex items-center justify-between mb-2">
                        <span className="eyebrow-label text-white/55">OCCUPANCY</span>
                        <span className="font-bold text-[#F4F7F5]">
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
                      <div className="eyebrow-label text-white/55 mb-1.5">Supply Reserves</div>
                      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-center">
                        {(['medical', 'rations', 'water'] as const).map((supply) => (
                          <div key={supply} className="aegis-well-elevated p-2">
                            <span className="text-white/55 block text-[10px] uppercase">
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
                          className="px-2 py-0.5 rounded-md text-[11px] bg-[#121C18] text-white/80 border border-white/[0.08]"
                        >
                          {serv}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono tabular-nums">
                    <div className="text-white/65">
                      Hotline:{' '}
                      <strong className="text-[#5ED29C]">{res.contact.emergencyHotline}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const msg = `Dispatch contact logged for ${res.name} (${res.contact.phone} • Hotline ${res.contact.emergencyHotline})`;
                        onNotify?.(msg);
                      }}
                      className="aegis-btn-secondary px-3 py-1.5 rounded-xl text-xs cursor-pointer"
                    >
                      <Phone className="w-3 h-3 text-[#5ED29C]" />
                      <span>Call Desk</span>
                    </button>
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
