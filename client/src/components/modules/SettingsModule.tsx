import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Bell, RotateCcw, Save, Settings as SettingsIcon, Sliders, User } from 'lucide-react';
import { AegisSettings } from '../../types/disaster';
import { DEFAULT_AEGIS_SETTINGS } from '../../data/prayagrajData';
import { PageHeader } from '../common/PageHeader';
import { AegisCard } from '../common/AegisCard';
import { AegisButton } from '../common/AegisButton';
import { AegisBadge } from '../common/AegisBadge';
import { AegisSelect } from '../common/AegisSelect';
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

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(settings),
    [draft, settings]
  );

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
        compact
        icon={<SettingsIcon className="w-3.5 h-3.5" />}
        eyebrow="Operator & Platform Configuration"
        title="System Settings & Preferences"
        description="Configure command profile, operational theater defaults, telemetry polling, and notification thresholds."
        badges={isDirty ? <AegisBadge tone="high">Unsaved Changes</AegisBadge> : undefined}
        actions={
          <>
            <AegisButton
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleReset}
            >
              Reset Defaults
            </AegisButton>
            <AegisButton
              type="submit"
              variant="primary"
              size="sm"
              leftIcon={<Save className="w-3.5 h-3.5" />}
            >
              Save Changes
            </AegisButton>
          </>
        }
      />

      {/* Operator Profile */}
      <AegisCard reveal revealDelayMs={0} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
            <User className="w-4 h-4 text-[#5ED29C]" />
          </span>
          <h2 className="card-heading text-[#F5F8F6]">Operator Profile</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-op-name" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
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
            <label htmlFor="set-op-role" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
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
            <label htmlFor="set-cmd-unit" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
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
      <AegisCard reveal revealDelayMs={65} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
            <Sliders className="w-4 h-4 text-[#53D9D0]" />
          </span>
          <h2 className="card-heading text-[#F5F8F6]">Operational Defaults</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-theater" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
              Default Theater
            </label>
            <AegisSelect
              id="set-theater"
              ariaLabel="Default Theater"
              value={draft.defaultTheater}
              onChange={(val) =>
                setDraft({ ...draft, defaultTheater: val as AegisSettings['defaultTheater'] })
              }
              options={[
                { value: 'prayagraj', label: 'Prayagraj Flood Basin' },
                { value: 'global', label: 'Global Multi-Hazard Mesh' },
              ]}
            />
          </div>
          <div>
            <label htmlFor="set-sync" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
              Auto Sync Interval
            </label>
            <AegisSelect
              id="set-sync"
              ariaLabel="Auto Sync Interval"
              value={draft.autoRefreshSeconds}
              onChange={(val) =>
                setDraft({
                  ...draft,
                  autoRefreshSeconds: Number(val) as AegisSettings['autoRefreshSeconds'],
                })
              }
              options={[
                { value: 0, label: 'Manual Only' },
                { value: 30, label: 'Every 30 seconds' },
                { value: 60, label: 'Every 60 seconds' },
                { value: 180, label: 'Every 3 minutes' },
              ]}
            />
          </div>
          <div>
            <label htmlFor="set-units" className="eyebrow-label text-[#9AA9A2] block mb-1.5">
              Measurement Units
            </label>
            <AegisSelect
              id="set-units"
              ariaLabel="Measurement Units"
              value={draft.units}
              onChange={(val) => setDraft({ ...draft, units: val as AegisSettings['units'] })}
              options={[
                { value: 'metric', label: 'Metric (m, km/h, °C)' },
                { value: 'imperial', label: 'Imperial (ft, mph, °F)' },
              ]}
            />
          </div>
        </div>
      </AegisCard>

      {/* Notifications */}
      <AegisCard reveal revealDelayMs={130} className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="p-1.5 rounded-lg bg-[#10251D] border border-white/10">
            <Bell className="w-4 h-4 text-[#5ED29C]" />
          </span>
          <h2 className="card-heading text-[#F5F8F6]">Notifications &amp; Transparency</h2>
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
                <div className="text-sm font-semibold text-[#F5F8F6]">{item.title}</div>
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
                  checked
                    ? 'bg-[#5ED29C] justify-end'
                    : 'bg-[#10201A] border border-white/15 justify-start'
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
