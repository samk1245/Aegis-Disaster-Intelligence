import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bell, RotateCcw, Save, Settings as SettingsIcon, User } from 'lucide-react';
import { AegisSettings } from '../../types/disaster';
import { DEFAULT_AEGIS_SETTINGS } from '../../data/prayagrajData';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { MOTION_SPRINGS } from '../../utils/motionTokens';

interface SettingsModuleProps {
  settings: AegisSettings;
  onSaveSettings: (next: AegisSettings) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [draft, setDraft] = useState<AegisSettings>(settings);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
  };

  const handleReset = () => {
    setDraft(DEFAULT_AEGIS_SETTINGS);
    onSaveSettings(DEFAULT_AEGIS_SETTINGS);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-5xl">
      <PageHeader
        icon={<SettingsIcon className="w-3.5 h-3.5" />}
        eyebrow="OPERATOR & PLATFORM CONFIGURATION"
        title="System Settings & Preferences"
        description="Configure command profile, operational theater defaults, telemetry polling, and notification thresholds."
        actions={
          <>
            <button
              type="button"
              onClick={handleReset}
              className="aegis-btn-secondary px-3.5 py-2 rounded-xl text-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="aegis-btn-primary px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </>
        }
      />

      {/* Operator Profile */}
      <AegisCard reveal revealDelayMs={0} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
            <User className="w-4 h-4 text-[#5ED29C]" />
          </span>
          <h2 className="card-heading text-[#F4F7F5]">Operator Profile</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-op-name" className="eyebrow-label text-white/60 block mb-1.5">
              Operator Name
            </label>
            <input
              id="set-op-name"
              type="text"
              value={draft.operatorName}
              onChange={(e) => setDraft({ ...draft, operatorName: e.target.value })}
              className="aegis-input w-full px-3.5 py-2.5"
            />
          </div>
          <div>
            <label htmlFor="set-op-role" className="eyebrow-label text-white/60 block mb-1.5">
              Role / Designation
            </label>
            <input
              id="set-op-role"
              type="text"
              value={draft.operatorRole}
              onChange={(e) => setDraft({ ...draft, operatorRole: e.target.value })}
              className="aegis-input w-full px-3.5 py-2.5"
            />
          </div>
          <div>
            <label htmlFor="set-cmd-unit" className="eyebrow-label text-white/60 block mb-1.5">
              Command Unit
            </label>
            <input
              id="set-cmd-unit"
              type="text"
              value={draft.commandUnit}
              onChange={(e) => setDraft({ ...draft, commandUnit: e.target.value })}
              className="aegis-input w-full px-3.5 py-2.5"
            />
          </div>
        </div>
      </AegisCard>

      {/* System Configuration */}
      <AegisCard reveal revealDelayMs={70} className="p-5 sm:p-6 space-y-4">
        <h2 className="card-heading text-[#F4F7F5]">Operational Defaults</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-theater" className="eyebrow-label text-white/60 block mb-1.5">
              Default Theater
            </label>
            <select
              id="set-theater"
              value={draft.defaultTheater}
              onChange={(e) =>
                setDraft({ ...draft, defaultTheater: e.target.value as AegisSettings['defaultTheater'] })
              }
              className="aegis-input w-full px-3.5 py-2.5 cursor-pointer"
            >
              <option value="prayagraj">Prayagraj Flood Basin</option>
              <option value="global">Global Multi-Hazard Mesh</option>
            </select>
          </div>
          <div>
            <label htmlFor="set-sync" className="eyebrow-label text-white/60 block mb-1.5">
              Auto Sync Interval
            </label>
            <select
              id="set-sync"
              value={draft.autoRefreshSeconds}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  autoRefreshSeconds: Number(e.target.value) as AegisSettings['autoRefreshSeconds'],
                })
              }
              className="aegis-input w-full px-3.5 py-2.5 cursor-pointer"
            >
              <option value={0}>Manual Only</option>
              <option value={30}>Every 30 seconds</option>
              <option value={60}>Every 60 seconds</option>
              <option value={180}>Every 3 minutes</option>
            </select>
          </div>
          <div>
            <label htmlFor="set-units" className="eyebrow-label text-white/60 block mb-1.5">
              Measurement Units
            </label>
            <select
              id="set-units"
              value={draft.units}
              onChange={(e) =>
                setDraft({ ...draft, units: e.target.value as AegisSettings['units'] })
              }
              className="aegis-input w-full px-3.5 py-2.5 cursor-pointer"
            >
              <option value="metric">Metric (m, km/h, °C)</option>
              <option value="imperial">Imperial (ft, mph, °F)</option>
            </select>
          </div>
        </div>
      </AegisCard>

      {/* Notifications */}
      <AegisCard reveal revealDelayMs={140} className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="p-1.5 rounded-lg bg-[#121C18] border border-white/10">
            <Bell className="w-4 h-4 text-[#5ED29C]" />
          </span>
          <h2 className="card-heading text-[#F4F7F5]">Notifications &amp; Transparency</h2>
        </div>

        {(
          [
            {
              key: 'alertSoundEnabled' as const,
              title: 'Critical Alert Audio Cue',
              desc: 'Play subtle audio notification when Priority 1 alerts arrive',
            },
            {
              key: 'emailAlerts' as const,
              title: 'Email Situation Summaries',
              desc: 'Send shift handover digests for critical and high incidents',
            },
            {
              key: 'smsEscalation' as const,
              title: 'SMS Ward Nodal Escalation',
              desc: 'Enable SMS dispatch routing for Citizen SOS critical flags',
            },
            {
              key: 'showDemoBadges' as const,
              title: 'Explicit Demo / Simulation Labels',
              desc: 'Keep Demo Scenario and Simulation Model indicators visible across cards',
            },
          ] as const
        ).map((item) => {
          const checked = draft[item.key];
          return (
            <label
              key={item.key}
              className="aegis-well flex items-center justify-between gap-4 p-4 cursor-pointer hover:border-[#5ED29C]/35 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-[#F4F7F5]">{item.title}</div>
                <div className="secondary-copy mt-0.5">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setDraft({ ...draft, [item.key]: e.target.checked })}
                className="sr-only"
              />
              <span
                className={`w-10 h-5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                  checked ? 'bg-[#5ED29C] justify-end' : 'bg-[#121C18] border border-white/15 justify-start'
                }`}
              >
                <motion.span
                  layout
                  transition={MOTION_SPRINGS.toggle}
                  className={`w-4 h-4 rounded-full shadow-sm ${
                    checked ? 'bg-[#070B0A]' : 'bg-white/75'
                  }`}
                />
              </span>
            </label>
          );
        })}
      </AegisCard>
    </form>
  );
};
