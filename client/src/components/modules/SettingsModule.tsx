import React, { useEffect, useState } from 'react';
import { Bell, RotateCcw, Save, Settings as SettingsIcon, User } from 'lucide-react';
import { AegisSettings } from '../../types/disaster';
import { DEFAULT_AEGIS_SETTINGS } from '../../data/prayagrajData';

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
    <form onSubmit={handleSubmit} className="space-y-4 max-w-4xl">
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <SettingsIcon className="w-4 h-4 text-[#5ED29C]" />
            <span className="font-jakarta text-[10px] font-bold uppercase tracking-[0.16em] text-[#5ED29C]">
              OPERATOR &amp; PLATFORM CONFIGURATION
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#F4F7F5]">System Settings &amp; Preferences</h1>
          <p className="text-xs text-white/60 mt-0.5">
            Configure command profile, operational theater defaults, telemetry polling, and notification thresholds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#121C18] hover:bg-white/10 border border-white/10 text-xs text-white/80 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Operator Profile */}
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 space-y-3">
        <div className="flex items-center gap-2 font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
          <User className="w-4 h-4 text-[#5ED29C]" />
          <span>Operator Profile</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-white/50 mb-1">OPERATOR NAME</label>
            <input
              type="text"
              value={draft.operatorName}
              onChange={(e) => setDraft({ ...draft, operatorName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-white/50 mb-1">ROLE / DESIGNATION</label>
            <input
              type="text"
              value={draft.operatorRole}
              onChange={(e) => setDraft({ ...draft, operatorRole: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-white/50 mb-1">COMMAND UNIT</label>
            <input
              type="text"
              value={draft.commandUnit}
              onChange={(e) => setDraft({ ...draft, commandUnit: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            />
          </div>
        </div>
      </div>

      {/* System Configuration */}
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 space-y-3">
        <div className="font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
          Operational Defaults
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-white/50 mb-1">DEFAULT THEATER</label>
            <select
              value={draft.defaultTheater}
              onChange={(e) =>
                setDraft({ ...draft, defaultTheater: e.target.value as AegisSettings['defaultTheater'] })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            >
              <option value="prayagraj">Prayagraj Flood Basin</option>
              <option value="global">Global Multi-Hazard Mesh</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-white/50 mb-1">AUTO SYNC INTERVAL</label>
            <select
              value={draft.autoRefreshSeconds}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  autoRefreshSeconds: Number(e.target.value) as AegisSettings['autoRefreshSeconds'],
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            >
              <option value={0}>Manual Only</option>
              <option value={30}>Every 30 seconds</option>
              <option value={60}>Every 60 seconds</option>
              <option value={180}>Every 3 minutes</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-white/50 mb-1">MEASUREMENT UNITS</label>
            <select
              value={draft.units}
              onChange={(e) =>
                setDraft({ ...draft, units: e.target.value as AegisSettings['units'] })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070B0A] border border-white/10 text-xs text-[#F4F7F5]"
            >
              <option value="metric">Metric (m, km/h, °C)</option>
              <option value="imperial">Imperial (ft, mph, °F)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="p-4 rounded-xl bg-[#0D1412] border border-white/10 space-y-2.5">
        <div className="flex items-center gap-2 font-jakarta text-xs font-bold uppercase tracking-wider text-[#F4F7F5]">
          <Bell className="w-4 h-4 text-[#5ED29C]" />
          <span>Notifications &amp; Transparency</span>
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
        ).map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between p-3 rounded-lg bg-[#070B0A] border border-white/10 cursor-pointer"
          >
            <div>
              <div className="text-xs font-semibold text-[#F4F7F5]">{item.title}</div>
              <div className="text-[11px] text-white/50">{item.desc}</div>
            </div>
            <input
              type="checkbox"
              checked={draft[item.key]}
              onChange={(e) => setDraft({ ...draft, [item.key]: e.target.checked })}
              className="w-4 h-4 accent-[#5ED29C] cursor-pointer"
            />
          </label>
        ))}
      </div>
    </form>
  );
};
