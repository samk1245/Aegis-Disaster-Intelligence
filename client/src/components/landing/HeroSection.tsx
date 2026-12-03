import React, { useEffect, useRef, useState } from 'react';
import type HlsType from 'hls.js';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Activity, ArrowDown, ArrowRight, Compass, Radio, ShieldCheck, Waves } from 'lucide-react';
import { MOTION_EASE } from '../../utils/motionTokens';
import { RevealText } from '../common/RevealText';
import { AegisButton } from '../common/AegisButton';
import { AegisBadge } from '../common/AegisBadge';

const HERO_HLS_STREAM =
  'https://stream.mux.com/tLkHO1qZoaaQOUeVWo8hEBeGQfySP02EPS02BmnNFyXys.m3u8';

const HERO_KINETIC_KEYWORDS = [
  { word: 'MONITOR', detail: 'Multi-hazard sensor streams & river stages' },
  { word: 'PREDICT', detail: 'AI crest projection 6 hours ahead' },
  { word: 'PROTECT', detail: 'Ward-level inundation & shelter readiness' },
  { word: 'RESPOND', detail: 'Coordinated NDRF, SDRF & medical dispatch' },
  { word: 'SAVE LIVES', detail: 'Verified Citizen SOS triage & safe corridors' },
] as const;

const HERO_MARQUEE_SEQUENCE = [
  'MONITOR',
  'PREDICT',
  'PROTECT',
  'RESPOND',
  'SAVE LIVES',
] as const;

interface TiltState {
  rotateX: number;
  rotateY: number;
}

interface HeroSectionProps {
  onExplore: () => void;
  onOpenDashboard: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplore,
  onOpenDashboard,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [keywordIndex, setKeywordIndex] = useState(0);
  const [glassTilt, setGlassTilt] = useState<TiltState>({ rotateX: 0, rotateY: 0 });
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], ['0px', '-44px']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.88], [1, 0.25]);

  // Smooth rotating keyword animation
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setKeywordIndex((prev) => (prev + 1) % HERO_KINETIC_KEYWORDS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  // Optimized HLS video stream with offscreen pause to preserve laptop battery & CPU
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video) return;

    if (prefersReducedMotion) {
      video.pause();
      setVideoFailed(false);
      return;
    }

    let hls: HlsType | null = null;
    let isUnmounted = false;

    const handleCanPlay = () => {
      if (!isUnmounted) {
        setVideoReady(true);
        setVideoFailed(false);
      }
    };

    const handleVideoError = () => {
      if (!isUnmounted) {
        setVideoFailed(true);
      }
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleVideoError);

    const startPlayback = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Browser deferred autoplay; ambient backdrop stays crisp
        });
      }
    };

    (async () => {
      try {
        const { default: Hls } = await import('hls.js');
        if (isUnmounted) return;
        if (Hls.isSupported()) {
          hls = new Hls({
            enableWorker: false,
            capLevelToPlayerSize: true,
            maxBufferLength: 12,
            maxMaxBufferLength: 24,
          });

          hls.loadSource(HERO_HLS_STREAM);
          hls.attachMedia(video);

          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            if (!isUnmounted) startPlayback();
          });

          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (!data.fatal || isUnmounted) return;
            if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              hls?.recoverMediaError();
            } else {
              setVideoFailed(true);
              hls?.destroy();
              hls = null;
            }
          });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = HERO_HLS_STREAM;
          video.addEventListener('loadedmetadata', startPlayback, { once: true });
        } else {
          setVideoFailed(true);
        }
      } catch {
        if (!isUnmounted) setVideoFailed(true);
      }
    })();

    let observer: IntersectionObserver | null = null;
    if (section && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              startPlayback();
            } else {
              video.pause();
            }
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(section);
    }

    return () => {
      isUnmounted = true;
      observer?.disconnect();
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleVideoError);
      if (hls) {
        hls.destroy();
        hls = null;
      }
      video.removeAttribute('src');
      video.load();
    };
  }, [prefersReducedMotion]);

  const handlePointerTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setGlassTilt({
      rotateX: Number((-py * 8).toFixed(2)),
      rotateY: Number((px * 8).toFixed(2)),
    });
  };

  const activeKeyword = HERO_KINETIC_KEYWORDS[keywordIndex];

  return (
    <section
      ref={sectionRef}
      aria-label="AEGIS Hero"
      className="relative min-h-screen w-full overflow-hidden bg-[#070B0A] flex flex-col justify-between pt-20 sm:pt-24 pb-0"
    >
      {/* Full-Screen Video + Tactical Gradient Backdrop + Parallax */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: bgParallaxY }}
        className="absolute inset-0 -top-[8%] -bottom-[8%] z-0 pointer-events-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 58% at 72% 42%, rgba(83, 217, 208, 0.16) 0%, rgba(16, 37, 29, 0.72) 48%, #070B0A 100%)',
          }}
        />

        {/* Subtle Topographic Radar Rings (always crisp even if video is loading/offline) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 800"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
          preserveAspectRatio="xMidYMid slice"
        >
          <g stroke="rgba(94, 210, 156, 0.12)" fill="none" strokeWidth="1">
            <circle cx="860" cy="360" r="140" />
            <circle cx="860" cy="360" r="240" strokeDasharray="4 8" />
            <circle cx="860" cy="360" r="350" />
            <circle cx="860" cy="360" r="470" strokeDasharray="2 10" />
          </g>
        </svg>

        {!videoFailed && !prefersReducedMotion && (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className={`w-full h-full object-cover scale-[1.04] transition-opacity duration-700 ${
              videoReady ? 'opacity-55' : 'opacity-0'
            }`}
          />
        )}

        {/* Cinematic Dark Overlays */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(92deg, #070B0A 0%, rgba(7,11,10,0.92) 40%, rgba(7,11,10,0.52) 74%, rgba(7,11,10,0.44) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,11,10,0.62) 0%, rgba(7,11,10,0.12) 42%, rgba(7,11,10,0.88) 88%, #070B0A 100%)',
          }}
        />
      </motion.div>

      {/* Subtle Architectural Grid */}
      <div className="absolute inset-0 z-[1] pointer-events-none hidden md:block" aria-hidden="true">
        <div className="absolute top-0 bottom-0 left-[25%] w-px bg-white/[0.045]" />
        <div className="absolute top-0 bottom-0 left-[50%] w-px bg-white/[0.045]" />
        <div className="absolute top-0 bottom-0 left-[75%] w-px bg-white/[0.045]" />
        <div className="absolute left-0 right-0 top-[32%] h-px bg-white/[0.035]" />
        <div className="absolute left-0 right-0 top-[74%] h-px bg-white/[0.035]" />
      </div>

      {/* GPU-Composited Emerald & Cyan Ambient Light */}
      <div
        aria-hidden="true"
        className="aegis-ambient-glow absolute -top-28 left-1/2 w-[880px] max-w-[140vw] h-[340px] z-[2] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 48% at 50% 45%, rgba(94, 210, 156, 0.24) 0%, rgba(83, 217, 208, 0.12) 48%, transparent 76%)',
        }}
      />

      {/* Main Hero Composition */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: textParallaxY, opacity: heroOpacity }}
        className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 my-auto py-8 sm:py-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Focal Column: Headline + Animated Keywords + CTAs */}
          <div className="lg:col-span-7 xl:col-span-8">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, ease: MOTION_EASE.editorial }}
              className="mb-5 flex flex-wrap items-center gap-3"
            >
              <AegisBadge tone="accent" dot pulseDot>
                Disaster Intelligence Grid
              </AegisBadge>
              <span className="hidden sm:inline-block h-px w-8 bg-gradient-to-r from-[#5ED29C]/60 to-transparent" />
              <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#53D9D0]">
                PRAYAGRAJ • GLOBAL TELEMETRY
              </span>
            </motion.div>

            <RevealText
              as="h1"
              immediate
              mode="words"
              delayMs={40}
              staggerMs={55}
              durationMs={620}
              className="hero-heading"
              segments={[
                { text: 'Intelligence to ' },
                { text: 'predict', className: 'aegis-gradient-text' },
                { text: ' crisis and ' },
                { text: 'protect', className: 'aegis-gradient-text' },
                { text: ' every sector.' },
              ]}
            />

            {/* Animated Changing Keyword Band */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.18, ease: MOTION_EASE.editorial }}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#10251D] border border-[#5ED29C]/40 shrink-0">
                <Radio className="w-3.5 h-3.5 text-[#53D9D0]" />
              </span>

              <div className="relative overflow-hidden h-7 min-w-[126px] flex items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activeKeyword.word}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.32, ease: MOTION_EASE.editorial }}
                    className="font-display text-sm sm:text-base font-extrabold tracking-[0.16em] uppercase aegis-gradient-text"
                  >
                    {activeKeyword.word}
                  </motion.span>
                </AnimatePresence>
              </div>

              <span className="hidden sm:inline text-white/20">|</span>

              <div className="relative overflow-hidden h-6 flex items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activeKeyword.detail}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: MOTION_EASE.editorial }}
                    className="font-sans text-[13px] text-[#9AA9A2]"
                  >
                    {activeKeyword.detail}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Clean Single-Line Statement */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.25, ease: MOTION_EASE.editorial }}
              className="mt-4 max-w-lg body-copy text-[#9AA9A2]"
            >
              Real-time hazard maps, AI flood forecasting, Digital Twin simulation, and coordinated emergency rescue.
            </motion.p>

            {/* Animated CTA Row */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.32, ease: MOTION_EASE.editorial }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <AegisButton
                variant="primary"
                size="lg"
                pill
                onClick={onOpenDashboard}
                className="group uppercase tracking-[0.08em] shadow-[0_12px_34px_-10px_rgba(83,217,208,0.45)]"
                rightIcon={
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                }
              >
                Enter Command Center
              </AegisButton>

              <AegisButton
                variant="secondary"
                size="lg"
                pill
                onClick={onExplore}
                className="group"
                leftIcon={<Compass className="w-4 h-4 text-[#5ED29C]" />}
              >
                Explore Capabilities
              </AegisButton>
            </motion.div>
          </div>

          {/* Right Focal Column: Floating Liquid-Glass Command Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 24, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.68, delay: 0.2, ease: MOTION_EASE.editorial }}
            className="lg:col-span-5 xl:col-span-4 flex lg:justify-end"
          >
            <div
              onMouseMove={handlePointerTilt}
              onMouseLeave={() => setGlassTilt({ rotateX: 0, rotateY: 0 })}
              style={{
                transform: `perspective(900px) rotateX(${glassTilt.rotateX}deg) rotateY(${glassTilt.rotateY}deg)`,
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="w-full max-w-[360px]"
            >
              <div className="aegis-glass-float aegis-liquid-glass rounded-2xl p-6 space-y-5 select-none">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-[#10251D] border border-[#5ED29C]/35">
                      <Waves className="w-4 h-4 text-[#53D9D0]" />
                    </span>
                    <div>
                      <span className="eyebrow-label text-[#5ED29C] block">
                        AEGIS // LIVE SECTOR
                      </span>
                      <span className="font-mono text-[10px] text-[#9AA9A2]">
                        25.4358°N, 81.8463°E
                      </span>
                    </div>
                  </div>
                  <ShieldCheck className="w-4 h-4 text-[#5ED29C]" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums">
                  <div className="rounded-xl bg-[#070B0A]/75 border border-white/[0.08] p-3">
                    <span className="text-[10px] text-[#9AA9A2] block">SANGAM STAGE</span>
                    <span className="font-display text-lg font-extrabold text-[#F5F8F6] mt-0.5 block">
                      85.18 <span className="text-xs text-[#53D9D0]">m</span>
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#070B0A]/75 border border-white/[0.08] p-3">
                    <span className="text-[10px] text-[#9AA9A2] block">READINESS</span>
                    <span className="font-display text-lg font-extrabold aegis-gradient-text mt-0.5 block">
                      94.6%
                    </span>
                  </div>
                </div>

                <div className="space-y-2 font-mono text-[11px]">
                  <div className="flex items-center justify-between py-1.5 border-b border-white/[0.08]">
                    <span className="text-[#9AA9A2]">DANGER CONTOUR</span>
                    <span className="text-[#5ED29C] font-semibold">84.73 m MSL</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-white/[0.08]">
                    <span className="text-[#9AA9A2]">RESCUE MESH</span>
                    <span className="text-[#F5F8F6] font-semibold">6 ACTIVE SQUADS</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-[#9AA9A2]">TELEMETRY FEEDS</span>
                    <span className="text-[#53D9D0] font-semibold">USGS • NOAA • GDACS</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#10251D]/90 hover:bg-[#153126] border border-[#5ED29C]/35 hover:border-[#53D9D0]/55 text-[11px] font-sans font-semibold tracking-[0.08em] text-[#9AF0C5] uppercase flex items-center justify-between transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-[#53D9D0]" />
                    Launch Live Operations
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.56, delay: 0.42, ease: MOTION_EASE.editorial }}
          className="mt-10 sm:mt-12 flex items-center justify-between"
        >
          <button
            type="button"
            onClick={onExplore}
            className="group inline-flex items-center gap-3 text-[#9AA9A2] hover:text-[#9AF0C5] transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full border border-[#5ED29C]/30 group-hover:border-[#53D9D0] bg-[#10251D]/55 flex items-center justify-center transition-colors">
              <ArrowDown className="w-3.5 h-3.5 text-[#5ED29C] animate-bounce" />
            </span>
            <span className="eyebrow-label">Scroll to explore</span>
          </button>

          <span className="hidden sm:inline font-mono text-[11px] tracking-[0.1em] text-[#9AA9A2]">
            FLOOD INTELLIGENCE &amp; MULTI-HAZARD EOC
          </span>
        </motion.div>
      </motion.div>

      {/* Smooth Continuous Horizontal Marquee Strip */}
      <div className="relative z-10 border-t border-b border-white/[0.08] bg-[#0A110E]/92 backdrop-blur-sm py-3.5 overflow-hidden">
        <div className="aegis-marquee-track items-center gap-8 sm:gap-12">
          {[
            ...HERO_MARQUEE_SEQUENCE,
            ...HERO_MARQUEE_SEQUENCE,
            ...HERO_MARQUEE_SEQUENCE,
            ...HERO_MARQUEE_SEQUENCE,
          ].map((word, idx) => (
            <div key={idx} className="flex items-center gap-8 sm:gap-12 shrink-0">
              <span
                className={`font-display text-xs sm:text-[13px] font-extrabold tracking-[0.22em] uppercase ${
                  idx % 2 === 1 ? 'aegis-gradient-text' : 'text-[#F5F8F6]/85'
                }`}
              >
                {word}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
