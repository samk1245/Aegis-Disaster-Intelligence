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

interface ResourceDirectoryProps {
  resources: EmergencyResource[];
  onNotify?: (message: string) => void;
}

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
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4 text-[#5ED29C]" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              SAFE ZONES, SHELTERS &amp; MEDICAL GRID
            </span>
          </div>
          <h3 className="text-base font-bold text-[#F4F7F5]">
            Emergency Shelter &amp; Resource Directory
          </h3>
          <p className="text-xs text-white/60 mt-0.5">
            Real-time occupancy, supply reserves, and hotlines across operational shelters and trauma centers.
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-lg bg-[#121C18] border border-[#5ED29C]/30 text-[#5ED29C] font-mono text-xs font-semibold tabular-nums">
          {resources.length} MONITORED ASSETS
        </span>
      </div>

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
                  active ? 'text-[#070B0A] font-bold' : 'text-white/60 hover:text-white'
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
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search facility, sector, service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#0D1412] border border-white/10 text-xs text-[#F4F7F5] placeholder-white/40 focus:outline-none focus:border-[#5ED29C]/60 transition-colors"
          />
        </div>
      </div>

      {/* Resource Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.length === 0 ? (
            <motion.div
              key="empty-resources"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical }}
              className="col-span-full flex flex-col items-center justify-center py-12 text-center text-white/50 rounded-xl bg-[#0D1412] border border-white/10"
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
                  className="p-4 rounded-xl bg-[#0D1412] border border-white/10 hover:border-[#5ED29C]/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#5ED29C]">
                        <span>{catMeta.icon}</span>
                        <span>{catMeta.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {res.isDemoScenario && (
                          <span className="px-1.5 py-0.5 rounded bg-white/[0.05] text-[9px] font-mono text-amber-300 uppercase">
                            Demo
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                            isFull
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : isNearCapacity
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-[#5ED29C]/15 text-[#5ED29C] border border-[#5ED29C]/30'
                          }`}
                        >
                          {isFull ? 'Full' : isNearCapacity ? 'Near Cap' : 'Open'}
                        </span>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-[#F4F7F5] mb-1">{res.name}</h4>

                    <div className="flex items-start gap-1.5 text-xs text-white/55 mb-3">
                      <MapPin className="w-3.5 h-3.5 text-[#5ED29C]/70 shrink-0 mt-0.5" />
                      <span>{res.location.address}</span>
                    </div>

                    <div className="mb-3 p-2.5 rounded-lg bg-[#070B0A] border border-white/10 text-xs font-mono tabular-nums">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-white/50">OCCUPANCY:</span>
                        <span className="font-bold text-[#F4F7F5]">
                          {res.capacity.current} / {res.capacity.max} ({occupancyPercent}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#121C18] overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: MOTION_DURATIONS.meter,
                            ease: MOTION_EASE.tactical,
                          }}
                          className={`h-full rounded-full origin-left ${
                            isFull
                              ? 'bg-rose-500'
                              : isNearCapacity
                              ? 'bg-amber-400'
                              : 'bg-[#5ED29C]'
                          }`}
                          style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <div className="text-[10px] font-mono text-white/45 uppercase tracking-wider mb-1">
                        Supply Reserves
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono text-center">
                        {(['medical', 'rations', 'water'] as const).map((supply) => (
                          <div
                            key={supply}
                            className="p-1.5 rounded bg-[#121C18] border border-white/[0.08]"
                          >
                            <span className="text-white/45 block uppercase">{supply}</span>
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

                    <div className="flex flex-wrap gap-1 mb-3">
                      {res.services.map((serv, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded text-[10px] bg-[#121C18] text-white/75 border border-white/[0.08]"
                        >
                          {serv}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs font-mono tabular-nums">
                    <div className="text-white/55">
                      Hotline: <strong className="text-[#5ED29C]">{res.contact.emergencyHotline}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const msg = `Dispatch contact logged for ${res.name} (${res.contact.phone} • Hotline ${res.contact.emergencyHotline})`;
                        onNotify?.(msg);
                      }}
                      className="px-3 py-1 rounded-lg bg-[#121C18] hover:bg-[#5ED29C] text-[#F4F7F5] hover:text-[#070B0A] border border-white/10 hover:border-[#5ED29C] text-xs font-jakarta font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Phone className="w-3 h-3" />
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
