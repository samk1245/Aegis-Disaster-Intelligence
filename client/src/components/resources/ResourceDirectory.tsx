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
      {/* Header Banner */}
      <div className="p-4 rounded-xl bg-[#0b101c] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
              TACTICAL LOGISTICS & SAFE HAVEN GRID
            </span>
          </div>
          <h2 className="text-lg font-bold text-white">
            Emergency Resource & Evacuation Shelter Locator
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time status of critical medical facilities, reinforced cyclone/fire havens, relief hubs, and emergency stocks.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
          <span className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 font-bold">
            {resources.length} MONITORED ASSETS
          </span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0b101c] border border-slate-800 w-full sm:w-auto">
          {['all', 'shelter', 'hospital', 'fire_station', 'relief_center'].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  active ? 'text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`resource-cat-${instanceId}`}
                    transition={MOTION_SPRINGS.reticle}
                    className="absolute inset-0 rounded-lg bg-emerald-600 shadow-sm pointer-events-none"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'all' ? 'All Resources' : cat.replace('_', ' ')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search facility name, address, services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#0b101c] border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/70 transition-colors"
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
              className="col-span-full flex flex-col items-center justify-center py-12 text-center text-slate-500 rounded-xl bg-[#0b101c] border border-slate-800/80"
            >
              <Filter className="w-8 h-8 mb-2 stroke-1" />
              <p className="text-xs font-mono">No emergency facilities match current filters</p>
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
                  className="p-4 rounded-xl bg-[#0b101c] border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between shadow-lg"
                >
                  <div>
                    {/* Category & Status */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-400">
                        <span>{catMeta.icon}</span>
                        <span>{catMeta.label}</span>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          isFull
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : isNearCapacity
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {isFull ? 'At Capacity' : isNearCapacity ? 'Near Capacity' : 'Operational'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white mb-1">{res.name}</h3>

                    <div className="flex items-start gap-1.5 text-xs text-slate-400 mb-3 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span>{res.location.address}</span>
                    </div>

                    {/* Occupancy Progress */}
                    <div className="mb-3 p-2.5 rounded-lg bg-[#070c17] border border-slate-800 text-xs font-mono tabular-nums">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-slate-400">Current Occupancy:</span>
                        <span className="font-bold text-white">
                          {res.capacity.current} / {res.capacity.max} ({occupancyPercent}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: MOTION_DURATIONS.meter,
                            ease: MOTION_EASE.tactical,
                          }}
                          className={`h-full rounded-full origin-left ${
                            isFull ? 'bg-rose-500' : isNearCapacity ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Supply Stock Matrix */}
                    <div className="mb-3">
                      <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                        Emergency Stock Levels:
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono text-center">
                        <div className="p-1 rounded bg-[#090f1d] border border-slate-800">
                          <span className="text-slate-500 block">Medical</span>
                          <span
                            className={
                              res.supplyStock.medical === 'adequate'
                                ? 'text-emerald-400 font-bold'
                                : 'text-rose-400 font-bold'
                            }
                          >
                            {res.supplyStock.medical.toUpperCase()}
                          </span>
                        </div>
                        <div className="p-1 rounded bg-[#090f1d] border border-slate-800">
                          <span className="text-slate-500 block">Rations</span>
                          <span
                            className={
                              res.supplyStock.rations === 'adequate'
                                ? 'text-emerald-400 font-bold'
                                : 'text-rose-400 font-bold'
                            }
                          >
                            {res.supplyStock.rations.toUpperCase()}
                          </span>
                        </div>
                        <div className="p-1 rounded bg-[#090f1d] border border-slate-800">
                          <span className="text-slate-500 block">Water</span>
                          <span
                            className={
                              res.supplyStock.water === 'adequate'
                                ? 'text-emerald-400 font-bold'
                                : 'text-rose-400 font-bold'
                            }
                          >
                            {res.supplyStock.water.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Services list */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {res.services.map((serv, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded text-[10px] bg-slate-900 text-slate-300 border border-slate-800"
                        >
                          {serv}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Contact Hotline & Dispatch Button */}
                  <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs font-mono tabular-nums">
                    <div className="text-slate-400">
                      Hotline: <strong className="text-cyan-400">{res.contact.emergencyHotline}</strong>
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        const msg = `Dispatch line opened for ${res.name} (${res.contact.phone} • Hotline: ${res.contact.emergencyHotline})`;
                        if (onNotify) onNotify(msg);
                        else alert(msg);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-300 text-xs transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call Dispatch</span>
                    </motion.button>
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
