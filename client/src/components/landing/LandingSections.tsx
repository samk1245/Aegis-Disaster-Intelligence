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
import { RevealText, ScrollScrubText } from '../common/RevealText';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { AegisCard } from '../common/AegisCard';

interface LandingSectionsProps {
  onOpenDashboard: (module?: DashboardModule) => void;
}

const READINESS_METRICS = [
  {
    label: 'Sangam Danger Contour',
    value: 84.73,
    decimals: 2,
    suffix: ' m',
    detail: 'Live river gauge monitoring benchmark',
    featured: true,
  },
  {
    label: 'Monitored Basin Sectors',
    value: 5,
    decimals: 0,
    suffix: ' Wards',
    detail: 'Sangam, Baghada, Phaphamau, Kareli & Jhusi',
    featured: false,
  },
  {
    label: 'Command Readiness',
    value: 94.6,
    decimals: 1,
    suffix: '%',
    detail: 'NDRF, SDRF & medical squad synchronization',
    featured: true,
  },
  {
    label: 'Live Telemetry Mesh',
    value: 4,
    decimals: 0,
    suffix: ' Feeds',
    detail: 'USGS • NOAA/NWS • GDACS • Open-Meteo',
    featured: false,
  },
] as const;

const PROJECTS = [
  {
    code: 'SECTOR 01 / PRAYAGRAJ',
    title: 'Ganga–Yamuna Confluence Flood Grid',
    description:
      'Hydrological threshold monitoring across Sangam, Phaphamau, Daraganj, and Naini gauges with ward-level surge simulation.',
    badge: 'INITIAL FOCUS • DEMO MODEL',
    targetModule: 'live_map' as DashboardModule,
    featured: true,
    metrics: [
      { label: 'Danger Contour', value: '84.73 m' },
      { label: 'Monitored Sectors', value: '5 Wards' },
    ],
  },
  {
    code: 'SECTOR 02 / DIGITAL TWIN',
    title: 'Dynamic Flood-Level Scenario Twin',
    description:
      'Interactive river crest modeling that recalculates inundation radii, road closures, and shelter load before embankments peak.',
    badge: 'INTERACTIVE SIMULATION',
    targetModule: 'digital_twin' as DashboardModule,
    featured: false,
    metrics: [
      { label: 'Surge Range', value: '+0.0 to +5.0 m' },
      { label: 'Corridor Analysis', value: '4 Arterial Links' },
    ],
  },
  {
    code: 'SECTOR 03 / GLOBAL TELEMETRY',
    title: 'Multi-Hazard Live Telemetry Mesh',
    description:
      'Resilient backend integration pulling USGS earthquakes, NOAA alerts, GDACS events, and live Open-Meteo atmospheric probes.',
    badge: 'LIVE API READY',
    targetModule: 'risk' as DashboardModule,
    featured: false,
    metrics: [
      { label: 'Upstream Feeds', value: 'USGS • NOAA • GDACS' },
      { label: 'Weather Probe', value: 'Open-Meteo / OWM' },
    ],
  },
];

const OPERATION_PILLARS = [
  {
    module: 'overview' as DashboardModule,
    icon: <Compass className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Operations Overview',
    detail:
      'Unified situational summary, live map, active alerts, rescue teams, and activity timeline.',
  },
  {
    module: 'evacuation' as DashboardModule,
    icon: <MapPin className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Evacuation & Safe Havens',
    detail:
      'Clear vs. submerged road status, corridor planning, and real-time shelter occupancy.',
  },
  {
    module: 'rescue' as DashboardModule,
    icon: <Radio className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Rescue Dispatch',
    detail:
      'Track NDRF/SDRF boat crews, medical ambulances, and UAV recon units with live re-assignment.',
  },
  {
    module: 'sos' as DashboardModule,
    icon: <ShieldCheck className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Citizen SOS Intake',
    detail:
      'Verify, prioritize, and dispatch incoming citizen distress reports linked to backend APIs.',
  },
  {
    module: 'damage' as DashboardModule,
    icon: <Building2 className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Damage Assessment',
    detail:
      'Structural triage for substations, bridges, lift stations, and residential clusters.',
  },
  {
    module: 'analytics' as DashboardModule,
    icon: <Activity className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Trend Analytics & Reports',
    detail:
      'Water-level curves, threat trends, hazard breakdowns, and exportable incident briefings.',
  },
];

export const LandingSections: React.FC<LandingSectionsProps> = ({ onOpenDashboard }) => {
  return (
    <div className="bg-[#070B0A] text-[#F4F7F5]">
      {/* SCROLL-DRIVEN TELEMETRY MANIFESTO & READINESS METRICS */}
      <section
        id="architecture"
        className="scroll-mt-24 relative py-20 sm:py-28 border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <ScrollReveal yOffset={16}>
            <p className="eyebrow-label text-[#5ED29C] mb-4">
              UNIFIED SITUATIONAL INTELLIGENCE
            </p>
          </ScrollReveal>

          <ScrollScrubText
            as="h2"
            className="text-[clamp(1.65rem,3.1vw,2.75rem)] font-bold leading-[1.18] tracking-[-0.035em] max-w-5xl mb-14"
            segments={[
              { text: 'AEGIS unifies ' },
              {
                text: 'hydrological telemetry',
                className: 'font-serif italic font-normal text-[#80E8B5]',
              },
              {
                text: ', predictive flood modeling, evacuation corridors, and citizen SOS triage inside a single resilient emergency command loop.',
              },
            ]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {READINESS_METRICS.map((item, idx) => (
              <AegisCard
                key={item.label}
                variant={item.featured ? 'featured' : 'default'}
                interactive
                reveal
                revealDelayMs={idx * 70}
                className="p-5 sm:p-6 flex flex-col justify-between min-h-[164px]"
              >
                <span className="eyebrow-label text-white/65">{item.label}</span>
                <div className="my-3">
                  <span
                    className={`metric-number ${
                      item.featured ? 'text-[#5ED29C]' : 'text-[#F4F7F5]'
                    }`}
                  >
                    <AnimatedCounter
                      value={item.value}
                      decimals={item.decimals}
                      suffix={item.suffix}
                    />
                  </span>
                </div>
                <p className="secondary-copy">{item.detail}</p>
              </AegisCard>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS SECTION */}
      <section
        id="projects"
        className="scroll-mt-24 relative py-20 sm:py-28 border-t border-white/10 bg-[#080D0B]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <ScrollReveal yOffset={14}>
                <p className="eyebrow-label text-[#5ED29C] mb-3">
                  ACTIVE DEPLOYMENT ARCHITECTURE
                </p>
              </ScrollReveal>
              <RevealText
                as="h2"
                mode="words"
                staggerMs={40}
                className="section-heading"
                segments={[
                  { text: 'Built for real flood command, ' },
                  {
                    text: 'engineered',
                    className: 'font-serif italic font-normal text-[#80E8B5]',
                  },
                  { text: ' for scale.' },
                ]}
              />
            </div>

            <ScrollReveal delayMs={100} yOffset={18}>
              <p className="max-w-md secondary-copy">
                AEGIS initializes on the Prayagraj Ganga–Yamuna river basin while maintaining an
                extensible multi-hazard pipeline for cyclones, earthquakes, and urban emergencies.
              </p>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {PROJECTS.map((project, idx) => (
              <AegisCard
                key={project.code}
                variant={project.featured ? 'featured' : 'default'}
                interactive
                reveal
                revealDelayMs={idx * 90}
                className="group h-full p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#5ED29C]">
                      {project.code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#121C18] border border-white/10 font-jakarta text-[10px] font-semibold tracking-[0.1em] text-white/75 uppercase">
                      {project.badge}
                    </span>
                  </div>

                  <h3 className="card-heading mb-3">{project.title}</h3>
                  <p className="secondary-copy mb-6">{project.description}</p>
                </div>

                <div>
                  <div className="aegis-well grid grid-cols-2 gap-3 p-3.5 mb-5">
                    {project.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="eyebrow-label text-white/55">{m.label}</div>
                        <div className="font-mono text-xs font-bold text-[#F4F7F5] mt-1">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDashboard(project.targetModule)}
                    className="inline-flex items-center gap-2 font-jakarta text-xs font-bold tracking-[0.12em] text-[#5ED29C] group-hover:text-[#80E8B5] uppercase cursor-pointer transition-colors"
                  >
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </AegisCard>
            ))}
          </div>
        </div>
      </section>

      {/* OPERATIONS SECTION */}
      <section
        id="operations"
        className="scroll-mt-24 py-20 sm:py-28 border-t border-white/10 bg-[#090F0D]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <ScrollReveal yOffset={14}>
                <p className="eyebrow-label text-[#5ED29C] mb-3">
                  UNIFIED COMMAND MODULES
                </p>
              </ScrollReveal>
              <RevealText
                as="h2"
                mode="sharp"
                className="section-heading"
                segments={[
                  { text: 'Every operational workflow in ' },
                  {
                    text: 'one command loop',
                    className: 'font-serif italic font-normal text-[#80E8B5]',
                  },
                  { text: '.' },
                ]}
              />
            </div>

            <ScrollReveal delayMs={80} yOffset={16}>
              <button
                type="button"
                onClick={() => onOpenDashboard('overview')}
                className="aegis-btn-primary group self-start lg:self-auto px-6 py-3 rounded-full text-xs cursor-pointer"
              >
                <span>LAUNCH OPERATIONS CENTER</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {OPERATION_PILLARS.map((item, idx) => (
              <ScrollReveal key={item.module} delayMs={idx * 65} className="h-full">
                <button
                  type="button"
                  onClick={() => onOpenDashboard(item.module)}
                  className="aegis-card aegis-card-interactive w-full h-full text-left p-6 flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-[#121C18] border border-white/10 flex items-center justify-center mb-5 group-hover:border-[#5ED29C]/45 transition-colors">
                      {item.icon}
                    </div>
                    <h3 className="card-heading mb-2 group-hover:text-[#80E8B5] transition-colors">
                      {item.name}
                    </h3>
                    <p className="secondary-copy">{item.detail}</p>
                  </div>
                  <div className="mt-5 pt-3.5 border-t border-white/[0.08] flex items-center justify-between eyebrow-label text-white/60 group-hover:text-[#5ED29C] transition-colors">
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
      <section id="about" className="scroll-mt-24 py-20 sm:py-28 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <ScrollReveal yOffset={14}>
              <p className="eyebrow-label text-[#5ED29C] mb-3">
                ABOUT THE PLATFORM
              </p>
            </ScrollReveal>

            <RevealText
              as="h2"
              mode="words"
              staggerMs={38}
              className="section-heading mb-5"
              segments={[
                { text: 'Designed for clarity when ' },
                {
                  text: 'seconds decide outcomes',
                  className: 'font-serif italic font-normal text-[#80E8B5]',
                },
                { text: '.' },
              ]}
            />

            <ScrollReveal delayMs={100} yOffset={18}>
              <p className="body-copy text-white/75 mb-4">
                During severe monsoon surges along the Ganga and Yamuna confluence in Prayagraj,
                responders need direct visibility into rising water levels, blocked embankments,
                available elevated relief camps, and verified citizen SOS requests.
              </p>
              <p className="secondary-copy">
                AEGIS pairs a geospatial command interface with resilient Express/MongoDB REST APIs,
                live atmospheric telemetry probes (Open-Meteo / OpenWeatherMap), and global disaster
                feeds (USGS, NOAA/NWS, GDACS) with strict separation between live telemetry and
                scenario simulations.
              </p>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-5">
            <AegisCard variant="featured" interactive reveal revealDelayMs={120} className="p-6 space-y-4">
              <div className="flex items-center gap-3.5 pb-4 border-b border-white/10">
                <div className="p-2.5 rounded-xl bg-[#121C18] border border-[#5ED29C]/35">
                  <Waves className="w-5 h-5 text-[#5ED29C]" />
                </div>
                <div>
                  <div className="eyebrow-label text-[#5ED29C]">
                    DATA INTEGRITY STANDARD
                  </div>
                  <div className="card-heading mt-0.5">
                    Live Telemetry vs. Scenario Models
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="aegis-well p-4 secondary-copy">
                  <span className="font-mono text-xs font-bold text-[#5ED29C] block mb-1.5">
                    01 // LIVE FEEDS
                  </span>
                  USGS GeoJSON, NOAA/NWS Alerts, GDACS Hazards, and coordinate weather probes pull
                  directly from <code className="text-[#80E8B5] font-mono">/api/telemetry</code> when
                  the backend server is connected.
                </div>
                <div className="aegis-well p-4 secondary-copy">
                  <span className="font-mono text-xs font-bold text-amber-300 block mb-1.5">
                    02 // PRAYAGRAJ DEMO &amp; SIMULATION
                  </span>
                  Local flood zones, gauge forecasts, rescue units, and Digital Twin surge sliders
                  are clearly tagged as Demo Scenarios or Simulation Models — never misrepresented as
                  live sensor telemetry.
                </div>
              </div>
            </AegisCard>
          </div>
        </div>
      </section>

      {/* RESOURCES & FOOTER */}
      <section
        id="resources"
        className="scroll-mt-24 py-16 sm:py-24 border-t border-white/10 bg-[#090F0D]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <AegisCard
            variant="featured"
            reveal
            className="p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2 eyebrow-label text-[#5ED29C] mb-2.5">
                <Layers className="w-3.5 h-3.5" />
                <span>OPERATIONS WORKSPACE READY</span>
              </div>
              <h2 className="section-heading mb-2.5">Enter the AEGIS Command Center</h2>
              <p className="secondary-copy">
                Explore live mapping, run flood-level simulations in the Digital Twin, coordinate
                rescue squads, or submit and triage Citizen SOS reports.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenDashboard('overview')}
                className="aegis-btn-primary group px-6 py-3.5 rounded-full text-xs cursor-pointer"
              >
                <span>OPEN DASHBOARD</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => onOpenDashboard('digital_twin')}
                className="aegis-btn-secondary px-5 py-3.5 rounded-full text-xs uppercase tracking-[0.12em] cursor-pointer"
              >
                <span>TRY DIGITAL TWIN</span>
              </button>
            </div>
          </AegisCard>

          <footer className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60 font-jakarta">
            <span>AEGIS — AI-Powered Disaster Intelligence &amp; Emergency Response Platform</span>
            <span>Initial Focus: Prayagraj Flood Operations • Multi-Hazard Architecture</span>
          </footer>
        </div>
      </section>
    </div>
  );
};
