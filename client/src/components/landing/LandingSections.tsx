import React from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  Compass,
  Layers,
  MapPin,
  Radio,
  ShieldCheck,
  Waves,
} from 'lucide-react';
import { DashboardModule } from '../../types/disaster';
import { ScrollReveal } from '../common/ScrollReveal';

interface LandingSectionsProps {
  onOpenDashboard: (module?: DashboardModule) => void;
}

const PROJECTS = [
  {
    code: 'SECTOR 01 / PRAYAGRAJ',
    title: 'Ganga–Yamuna Confluence Flood Grid',
    accentWord: 'Confluence',
    description:
      'Hydrological threshold monitoring across Sangam, Phaphamau, Daraganj, and Naini gauges with ward-level surge simulation.',
    badge: 'INITIAL FOCUS • DEMO MODEL',
    targetModule: 'live_map' as DashboardModule,
    metrics: [
      { label: 'Danger Contour', value: '84.73 m' },
      { label: 'Monitored Sectors', value: '5 Wards' },
    ],
  },
  {
    code: 'SECTOR 02 / DIGITAL TWIN',
    title: 'Dynamic Flood-Level Scenario Twin',
    accentWord: 'Scenario',
    description:
      'Interactive river crest modeling that recalculates inundation radii, road closures, and shelter load before embankments peak.',
    badge: 'INTERACTIVE SIMULATION',
    targetModule: 'digital_twin' as DashboardModule,
    metrics: [
      { label: 'Surge Range', value: '+0.0 to +5.0 m' },
      { label: 'Corridor Analysis', value: '4 Arterial Links' },
    ],
  },
  {
    code: 'SECTOR 03 / GLOBAL TELEMETRY',
    title: 'Multi-Hazard Live Telemetry Mesh',
    accentWord: 'Telemetry',
    description:
      'Resilient backend integration pulling USGS earthquakes, NOAA alerts, GDACS events, and live Open-Meteo atmospheric probes.',
    badge: 'LIVE API READY',
    targetModule: 'risk' as DashboardModule,
    metrics: [
      { label: 'Upstream Feeds', value: 'USGS • NOAA • GDACS' },
      { label: 'Weather Probe', value: 'Open-Meteo / OWM' },
    ],
  },
];

const OPERATION_PILLARS = [
  {
    module: 'overview' as DashboardModule,
    icon: <Compass className="w-4 h-4 text-[#5ED29C]" />,
    name: 'Operations Overview',
    detail: 'Unified situational summary, live map, active alerts, rescue teams, and activity timeline.',
  },
  {
    module: 'evacuation' as DashboardModule,
    icon: <MapPin className="w-4 h-4 text-[#5ED29C]" />,
    name: 'Evacuation & Safe Havens',
    detail: 'Clear vs. submerged road status, corridor planning, and real-time shelter occupancy.',
  },
  {
    module: 'rescue' as DashboardModule,
    icon: <Radio className="w-4 h-4 text-[#5ED29C]" />,
    name: 'Rescue Dispatch',
    detail: 'Track NDRF/SDRF boat crews, medical ambulances, and UAV recon units with live re-assignment.',
  },
  {
    module: 'sos' as DashboardModule,
    icon: <ShieldCheck className="w-4 h-4 text-[#5ED29C]" />,
    name: 'Citizen SOS Intake',
    detail: 'Verify, prioritize, and dispatch incoming citizen distress reports linked to backend APIs.',
  },
  {
    module: 'damage' as DashboardModule,
    icon: <Building2 className="w-4 h-4 text-[#5ED29C]" />,
    name: 'Damage Assessment',
    detail: 'Structural triage for substations, bridges, lift stations, and residential clusters.',
  },
  {
    module: 'analytics' as DashboardModule,
    icon: <Activity className="w-4 h-4 text-[#5ED29C]" />,
    name: 'Trend Analytics & Reports',
    detail: 'Water-level curves, threat trends, hazard breakdowns, and exportable incident briefings.',
  },
];

export const LandingSections: React.FC<LandingSectionsProps> = ({ onOpenDashboard }) => {
  return (
    <div className="bg-[#070B0A] text-[#F4F7F5]">
      {/* PROJECTS SECTION */}
      <section
        id="projects"
        className="relative py-20 sm:py-28 border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="font-jakarta text-[11px] font-bold tracking-[0.2em] text-[#5ED29C] uppercase mb-3">
                  ACTIVE DEPLOYMENT ARCHITECTURE
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F7F5]">
                  Built for real flood command,{' '}
                  <span className="font-serif italic font-normal text-[#80E8B5]">
                    engineered
                  </span>{' '}
                  for scale.
                </h2>
              </div>
              <p className="max-w-md text-sm text-white/65 leading-relaxed">
                AEGIS initializes on the Prayagraj Ganga–Yamuna river basin while maintaining an
                extensible multi-hazard pipeline for cyclones, earthquakes, and urban emergencies.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {PROJECTS.map((project, idx) => (
              <ScrollReveal key={project.code} delayMs={idx * 90}>
                <div className="group h-full p-6 rounded-xl bg-[#0D1412] border border-white/10 hover:border-[#5ED29C]/45 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <span className="font-mono text-[10px] tracking-[0.14em] text-[#5ED29C]">
                        {project.code}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#121C18] border border-white/10 font-jakarta text-[9px] font-semibold tracking-[0.1em] text-white/70">
                        {project.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#F4F7F5] mb-3 leading-snug">
                      {project.title}
                    </h3>
                    <p className="text-sm text-white/65 leading-relaxed mb-6">
                      {project.description}
                    </p>
                  </div>

                  <div>
                    <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#121C18] border border-white/[0.07] mb-5">
                      {project.metrics.map((m) => (
                        <div key={m.label}>
                          <div className="font-jakarta text-[10px] text-white/50 uppercase tracking-wider">
                            {m.label}
                          </div>
                          <div className="font-mono text-xs font-semibold text-[#F4F7F5] mt-0.5">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDashboard(project.targetModule)}
                      className="inline-flex items-center gap-2 font-jakarta text-xs font-semibold tracking-[0.1em] text-[#5ED29C] group-hover:text-[#80E8B5] uppercase cursor-pointer"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* OPERATIONS SECTION */}
      <section
        id="operations"
        className="py-20 sm:py-28 border-t border-white/10 bg-[#090F0D]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div>
                <p className="font-jakarta text-[11px] font-bold tracking-[0.2em] text-[#5ED29C] uppercase mb-3">
                  UNIFIED COMMAND MODULES
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F7F5]">
                  Every operational workflow in{' '}
                  <span className="font-serif italic font-normal text-[#80E8B5]">
                    one command loop
                  </span>
                  .
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onOpenDashboard('overview')}
                className="group self-start lg:self-auto inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-xs font-bold tracking-[0.12em] uppercase transition-all duration-200 cursor-pointer"
              >
                <span>LAUNCH OPERATIONS CENTER</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {OPERATION_PILLARS.map((item, idx) => (
              <ScrollReveal key={item.module} delayMs={idx * 65}>
                <button
                  type="button"
                  onClick={() => onOpenDashboard(item.module)}
                  className="w-full h-full text-left p-5 rounded-xl bg-[#0D1412] border border-white/10 hover:border-[#5ED29C]/45 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-[#121C18] border border-white/10 flex items-center justify-center mb-4 group-hover:border-[#5ED29C]/40 transition-colors">
                      {item.icon}
                    </div>
                    <h3 className="text-base font-semibold text-[#F4F7F5] mb-1.5 group-hover:text-[#80E8B5] transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs text-white/65 leading-relaxed">{item.detail}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between font-jakarta text-[10px] font-semibold tracking-[0.14em] text-white/50 group-hover:text-[#5ED29C] uppercase">
                    <span>Inspect Module</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-20 sm:py-28 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <ScrollReveal>
              <p className="font-jakarta text-[11px] font-bold tracking-[0.2em] text-[#5ED29C] uppercase mb-3">
                ABOUT THE PLATFORM
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F7F5] mb-5">
                Designed for clarity when{' '}
                <span className="font-serif italic font-normal text-[#80E8B5]">
                  seconds decide outcomes
                </span>
                .
              </h2>
              <p className="text-sm sm:text-base text-white/65 leading-relaxed mb-4">
                During severe monsoon surges along the Ganga and Yamuna confluence in Prayagraj,
                responders need direct visibility into rising water levels, blocked embankments,
                available elevated relief camps, and verified citizen SOS requests.
              </p>
              <p className="text-sm text-white/60 leading-relaxed">
                AEGIS pairs a geospatial command interface with resilient Express/MongoDB REST APIs,
                live atmospheric telemetry probes (Open-Meteo / OpenWeatherMap), and global disaster
                feeds (USGS, NOAA/NWS, GDACS) with strict separation between live telemetry and
                scenario simulations.
              </p>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-5">
            <ScrollReveal delayMs={100}>
              <div className="p-6 rounded-xl bg-[#0D1412] border border-white/10 space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                  <div className="p-2.5 rounded-lg bg-[#121C18] border border-[#5ED29C]/30">
                    <Waves className="w-5 h-5 text-[#5ED29C]" />
                  </div>
                  <div>
                    <div className="font-jakarta text-[10px] tracking-[0.16em] text-[#5ED29C] uppercase font-bold">
                      DATA INTEGRITY STANDARD
                    </div>
                    <div className="text-sm font-semibold text-[#F4F7F5]">
                      Live Telemetry vs. Scenario Models
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-white/65">
                  <div className="p-3 rounded-lg bg-[#121C18] border border-white/[0.07]">
                    <span className="font-mono text-[#5ED29C] block mb-1">01 // LIVE FEEDS</span>
                    USGS GeoJSON, NOAA/NWS Alerts, GDACS Hazards, and coordinate weather probes pull
                    directly from `/api/telemetry` when the backend server is connected.
                  </div>
                  <div className="p-3 rounded-lg bg-[#121C18] border border-white/[0.07]">
                    <span className="font-mono text-amber-300 block mb-1">
                      02 // PRAYAGRAJ DEMO &amp; SIMULATION
                    </span>
                    Local flood zones, gauge forecasts, rescue units, and Digital Twin surge sliders
                    are clearly tagged as Demo Scenarios or Simulation Models—never misrepresented as
                    live sensor telemetry.
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* RESOURCES & FOOTER */}
      <section
        id="resources"
        className="py-16 sm:py-24 border-t border-white/10 bg-[#090F0D]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <div className="p-8 sm:p-10 rounded-2xl bg-[#0D1412] border border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 font-jakarta text-[11px] font-bold tracking-[0.18em] text-[#5ED29C] uppercase mb-2">
                  <Layers className="w-3.5 h-3.5" />
                  <span>OPERATIONS WORKSPACE READY</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F4F7F5] mb-2">
                  Enter the AEGIS Command Center
                </h2>
                <p className="text-sm text-white/65">
                  Explore live mapping, run flood-level simulations in the Digital Twin, coordinate
                  rescue squads, or submit and triage Citizen SOS reports.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenDashboard('overview')}
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#5ED29C] hover:bg-[#80E8B5] text-[#070B0A] font-jakarta text-xs font-bold tracking-[0.14em] uppercase transition-all duration-200 cursor-pointer"
                >
                  <span>OPEN DASHBOARD</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDashboard('digital_twin')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#121C18] hover:bg-[#192721] text-[#F4F7F5] border border-white/15 font-jakarta text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
                >
                  <span>TRY DIGITAL TWIN</span>
                </button>
              </div>
            </div>
          </ScrollReveal>

          <footer className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45 font-jakarta">
            <span>AEGIS — AI-Powered Disaster Intelligence &amp; Emergency Response Platform</span>
            <span>Initial Focus: Prayagraj Flood Operations • Multi-Hazard Architecture</span>
          </footer>
        </div>
      </section>
    </div>
  );
};
