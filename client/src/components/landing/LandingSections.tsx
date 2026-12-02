import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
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
    detail: 'River gauge threshold benchmark',
    featured: true,
  },
  {
    label: 'Monitored Sectors',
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
    detail: 'NDRF, SDRF & medical unit synchronization',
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
    title: 'Confluence Flood Grid',
    description:
      'Hydrological monitoring across Sangam, Phaphamau, Daraganj, and Naini gauges with ward-level surge visibility.',
    badge: 'DEMO SCENARIO',
    targetModule: 'live_map' as DashboardModule,
    featured: true,
    metrics: [
      { label: 'Danger Contour', value: '84.73 m' },
      { label: 'Monitored Wards', value: '5 Sectors' },
    ],
  },
  {
    code: 'SECTOR 02 / DIGITAL TWIN',
    title: 'Interactive Flood Simulator',
    description:
      'Adjust river surge and rainfall controls to preview flood zone expansion, road closures, and shelter demand.',
    badge: 'SIMULATION MODEL',
    targetModule: 'digital_twin' as DashboardModule,
    featured: false,
    metrics: [
      { label: 'Surge Range', value: '+0.0 to +4.5 m' },
      { label: 'Corridors', value: '4 Arterial Links' },
    ],
  },
  {
    code: 'SECTOR 03 / TELEMETRY',
    title: 'AI Risk & Live Feeds',
    description:
      'Connects USGS earthquakes, NOAA alerts, GDACS events, and live Open-Meteo weather with AI flood risk trends.',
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
    name: 'Command Center',
    detail: 'Live incidents, severity status, alerts, and response summary.',
  },
  {
    module: 'evacuation' as DashboardModule,
    icon: <MapPin className="w-5 h-5 text-[#53D9D0]" />,
    name: 'Evacuation Planner',
    detail: 'Safe shelters, suggested corridors, and blocked road tracking.',
  },
  {
    module: 'rescue' as DashboardModule,
    icon: <Radio className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Rescue Dispatch',
    detail: 'Team availability, assigned incidents, and response progress.',
  },
  {
    module: 'sos' as DashboardModule,
    icon: <ShieldCheck className="w-5 h-5 text-[#53D9D0]" />,
    name: 'Emergency SOS',
    detail: 'Citizen distress intake, priority triage, and live API sync.',
  },
  {
    module: 'damage' as DashboardModule,
    icon: <Building2 className="w-5 h-5 text-[#5ED29C]" />,
    name: 'Damage Triage',
    detail: 'Substation, bridge, and utility inspection prioritization.',
  },
  {
    module: 'analytics' as DashboardModule,
    icon: <Activity className="w-5 h-5 text-[#53D9D0]" />,
    name: 'Analytics & Reports',
    detail: 'Risk curves, response metrics, and downloadable CSV/JSON briefs.',
  },
];

export const LandingSections: React.FC<LandingSectionsProps> = ({ onOpenDashboard }) => {
  const kineticRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress: kineticScroll } = useScroll({
    target: kineticRef,
    offset: ['start end', 'end start'],
  });

  const leftSlideX = useTransform(kineticScroll, [0, 1], ['4%', '-14%']);
  const rightSlideX = useTransform(kineticScroll, [0, 1], ['-14%', '4%']);

  return (
    <div className="bg-[#070B0A] text-[#F5F8F6]">
      {/* SCROLL-DRIVEN TELEMETRY MANIFESTO & READINESS METRICS */}
      <section
        id="architecture"
        className="scroll-mt-24 relative py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <ScrollReveal direction="left" yOffset={0}>
            <p className="eyebrow-label text-[#5ED29C] mb-4">
              UNIFIED SITUATIONAL INTELLIGENCE
            </p>
          </ScrollReveal>

          <ScrollScrubText
            as="h2"
            className="text-[clamp(1.65rem,3.1vw,2.75rem)] font-display font-extrabold leading-[1.15] tracking-[-0.035em] max-w-5xl mb-14"
            segments={[
              { text: 'AEGIS unifies ' },
              {
                text: 'hydrological telemetry',
                className: 'font-serif italic font-normal aegis-gradient-text',
              },
              {
                text: ', AI flood forecasting, evacuation corridors, and citizen SOS triage in one command loop.',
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
                className="p-5 sm:p-6 flex flex-col justify-between min-h-[168px]"
              >
                <span className="eyebrow-label text-[#A5B3AC]">{item.label}</span>
                <div className="my-3">
                  <span
                    className={`metric-number ${
                      item.featured ? 'aegis-gradient-text' : 'text-[#F5F8F6]'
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

      {/* HORIZONTAL SCROLL-LINKED KINETIC TYPOGRAPHY BAND */}
      <div
        ref={kineticRef}
        aria-hidden="true"
        className="relative py-10 sm:py-12 border-y border-white/10 bg-[#0A1310] overflow-hidden select-none"
      >
        <div className="space-y-3">
          <motion.div
            style={prefersReducedMotion ? undefined : { x: leftSlideX }}
            className="flex items-center gap-8 whitespace-nowrap will-change-transform"
          >
            {[
              'MONITOR DISASTERS',
              'PREDICT RISKS',
              'SAVE LIVES',
              'RESPOND FASTER',
              'MONITOR DISASTERS',
              'PREDICT RISKS',
            ].map((word, idx) => (
              <span
                key={idx}
                className={`font-display text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] uppercase ${
                  idx % 2 === 1 ? 'aegis-gradient-text' : 'text-[#F5F8F6]/25'
                }`}
              >
                {word} •
              </span>
            ))}
          </motion.div>

          <motion.div
            style={prefersReducedMotion ? undefined : { x: rightSlideX }}
            className="flex items-center gap-8 whitespace-nowrap will-change-transform"
          >
            {[
              'FLOOD INTELLIGENCE',
              'LIVE MAP',
              'RESCUE DISPATCH',
              'DIGITAL TWIN',
              'EVACUATION ROUTES',
              'CITIZEN SOS',
            ].map((word, idx) => (
              <span
                key={idx}
                className={`font-display text-xl sm:text-3xl font-extrabold tracking-[-0.02em] uppercase ${
                  idx % 2 === 0 ? 'text-[#53D9D0]/60' : 'text-[#F5F8F6]/15'
                }`}
              >
                {word} —
              </span>
            ))}
          </motion.div>
        </div>
      </div>

      {/* PROJECTS SECTION */}
      <section
        id="projects"
        className="scroll-mt-24 relative py-20 sm:py-28 bg-[#080D0B]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <ScrollReveal direction="left" yOffset={0}>
                <p className="eyebrow-label text-[#5ED29C] mb-3">
                  ACTIVE ARCHITECTURE
                </p>
              </ScrollReveal>
              <RevealText
                as="h2"
                mode="words"
                staggerMs={40}
                className="section-heading"
                segments={[
                  { text: 'Built for flood command, ' },
                  {
                    text: 'engineered',
                    className: 'font-serif italic font-normal aegis-gradient-text',
                  },
                  { text: ' for clarity.' },
                ]}
              />
            </div>

            <ScrollReveal direction="right" delayMs={100} yOffset={0}>
              <p className="max-w-md secondary-copy">
                Initializes on the Prayagraj Ganga–Yamuna basin while syncing global multi-hazard telemetry.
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
                    <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#53D9D0]">
                      {project.code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#10251D] border border-[#5ED29C]/25 font-jakarta text-[10px] font-semibold tracking-[0.1em] text-[#9AF0C5] uppercase">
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
                        <div className="eyebrow-label text-[#A5B3AC]/75">{m.label}</div>
                        <div className="font-mono text-xs font-bold text-[#F5F8F6] mt-1">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDashboard(project.targetModule)}
                    className="inline-flex items-center gap-2 font-jakarta text-xs font-bold tracking-[0.12em] text-[#5ED29C] group-hover:text-[#53D9D0] uppercase cursor-pointer transition-colors"
                  >
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1.5" />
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
              <ScrollReveal direction="left" yOffset={0}>
                <p className="eyebrow-label text-[#5ED29C] mb-3">
                  COMMAND MODULES
                </p>
              </ScrollReveal>
              <RevealText
                as="h2"
                mode="sharp"
                className="section-heading"
                segments={[
                  { text: 'Every workflow in ' },
                  {
                    text: 'one command loop',
                    className: 'font-serif italic font-normal aegis-gradient-text',
                  },
                  { text: '.' },
                ]}
              />
            </div>

            <ScrollReveal direction="right" delayMs={80} yOffset={0}>
              <button
                type="button"
                onClick={() => onOpenDashboard('overview')}
                className="aegis-btn-primary group self-start lg:self-auto px-6 py-3.5 rounded-full text-xs cursor-pointer"
              >
                <span>LAUNCH COMMAND CENTER</span>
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
                    <div className="w-10 h-10 rounded-xl bg-[#10251D] border border-[#5ED29C]/25 flex items-center justify-center mb-5 group-hover:border-[#53D9D0]/60 transition-colors">
                      {item.icon}
                    </div>
                    <h3 className="card-heading mb-2 group-hover:text-[#9AF0C5] transition-colors">
                      {item.name}
                    </h3>
                    <p className="secondary-copy">{item.detail}</p>
                  </div>
                  <div className="mt-5 pt-3.5 border-t border-white/[0.08] flex items-center justify-between eyebrow-label text-[#A5B3AC] group-hover:text-[#53D9D0] transition-colors">
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1.5" />
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION WITH STICKY EDITORIAL COLUMN */}
      <section id="about" className="scroll-mt-24 py-20 sm:py-28 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <ScrollReveal direction="left" yOffset={0}>
              <p className="eyebrow-label text-[#5ED29C] mb-3">
                DATA TRANSPARENCY
              </p>
            </ScrollReveal>

            <RevealText
              as="h2"
              mode="words"
              staggerMs={38}
              className="section-heading mb-5"
              segments={[
                { text: 'Clarity when ' },
                {
                  text: 'seconds decide outcomes',
                  className: 'font-serif italic font-normal aegis-gradient-text',
                },
                { text: '.' },
              ]}
            />

            <ScrollReveal delayMs={100} yOffset={16}>
              <p className="body-copy text-[#F5F8F6]/80 mb-4">
                AEGIS separates live sensor feeds from demo scenarios and flood simulations so
                responders always know what is observed versus projected.
              </p>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <AegisCard variant="featured" interactive reveal revealDelayMs={80} className="p-6 space-y-4">
              <div className="flex items-center gap-3.5 pb-4 border-b border-white/10">
                <div className="p-2.5 rounded-xl bg-[#10251D] border border-[#5ED29C]/35">
                  <Waves className="w-5 h-5 text-[#53D9D0]" />
                </div>
                <div>
                  <div className="eyebrow-label text-[#5ED29C]">VERIFIED TELEMETRY</div>
                  <div className="card-heading mt-0.5">Live Feeds vs. Scenario Models</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="aegis-well p-4 secondary-copy">
                  <span className="font-mono text-xs font-bold text-[#53D9D0] block mb-1.5">
                    01 // LIVE FEEDS
                  </span>
                  USGS GeoJSON, NOAA/NWS Alerts, GDACS Hazards, and coordinate weather probes sync
                  directly through <code className="text-[#9AF0C5] font-mono">/api/telemetry</code>.
                </div>
                <div className="aegis-well p-4 secondary-copy">
                  <span className="font-mono text-xs font-bold text-amber-300 block mb-1.5">
                    02 // DEMO &amp; SIMULATION
                  </span>
                  Prayagraj ward flood zones, gauge projections, rescue teams, and Digital Twin
                  scenarios are explicitly labeled as Demo or Simulation models.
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
              <div className="flex items-center gap-2 eyebrow-label text-[#53D9D0] mb-2.5">
                <Layers className="w-3.5 h-3.5" />
                <span>READY FOR OPERATIONS</span>
              </div>
              <h2 className="section-heading mb-2">Enter the AEGIS Command Center</h2>
              <p className="secondary-copy">
                Inspect live hazard maps, run Digital Twin flood simulations, coordinate rescue
                teams, or manage Citizen SOS reports.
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

          <footer className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A5B3AC] font-jakarta">
            <span>AEGIS — AI Disaster Intelligence &amp; Emergency Response Platform</span>
            <span>Prayagraj Flood Operations • Multi-Hazard Architecture</span>
          </footer>
        </div>
      </section>
    </div>
  );
};
