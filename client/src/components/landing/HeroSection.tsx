import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowRight, Radio, ShieldCheck } from 'lucide-react';
import { MOTION_EASE } from '../../utils/motionTokens';
import { RevealText } from '../common/RevealText';

const HERO_HLS_STREAM =
  'https://stream.mux.com/tLkHO1qZoaaQOUeVWo8hEBeGQfySP02EPS02BmnNFyXys.m3u8';

const HERO_KINETIC_PHRASES = [
  'MONITOR DISASTERS.',
  'PREDICT RISKS.',
  'SAVE LIVES.',
  'RESPOND FASTER.',
] as const;

const HERO_MARQUEE_ITEMS = [
  'MONITOR DISASTERS',
  'PREDICT RISKS',
  'SAVE LIVES',
  'RESPOND FASTER',
  'LIVE TELEMETRY MESH',
  'PRAYAGRAJ BASIN GRID',
] as const;

const HERO_PARTICLES = [
  { left: '12%', top: '74%', size: 3, duration: '11s', delay: '0s', color: '#5ED29C' },
  { left: '22%', top: '38%', size: 2, duration: '13s', delay: '1.2s', color: '#53D9D0' },
  { left: '34%', top: '66%', size: 2.5, duration: '9.5s', delay: '0.6s', color: '#9AF0C5' },
  { left: '46%', top: '28%', size: 2, duration: '12s', delay: '2.1s', color: '#5ED29C' },
  { left: '58%', top: '70%', size: 3, duration: '10.5s', delay: '1.5s', color: '#53D9D0' },
  { left: '68%', top: '44%', size: 2, duration: '14s', delay: '0.4s', color: '#9AF0C5' },
  { left: '76%', top: '62%', size: 2.5, duration: '11.5s', delay: '2.8s', color: '#5ED29C' },
  { left: '86%', top: '34%', size: 3, duration: '12.5s', delay: '0.9s', color: '#53D9D0' },
  { left: '91%', top: '76%', size: 2, duration: '10s', delay: '1.8s', color: '#9AF0C5' },
  { left: '28%', top: '84%', size: 2, duration: '12s', delay: '2.4s', color: '#53D9D0' },
  { left: '63%', top: '20%', size: 2.5, duration: '13.5s', delay: '0.7s', color: '#5ED29C' },
  { left: '81%', top: '52%', size: 2, duration: '9.8s', delay: '1.9s', color: '#9AF0C5' },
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
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [cardTilt, setCardTilt] = useState<TiltState>({ rotateX: 0, rotateY: 0 });
  const [telemetryTilt, setTelemetryTilt] = useState<TiltState>({ rotateX: 0, rotateY: 0 });
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], ['0px', '-52px']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % HERO_KINETIC_PHRASES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (prefersReducedMotion) {
      video.pause();
      setVideoFailed(false);
      return;
    }

    let hls: Hls | null = null;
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
          // Autoplay may be deferred by browser policy; keep calm ambient fallback
        });
      }
    };

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: false,
        capLevelToPlayerSize: true,
        maxBufferLength: 16,
        maxMaxBufferLength: 32,
      });

      hls.loadSource(HERO_HLS_STREAM);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (!isUnmounted) startPlayback();
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal || isUnmounted) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          setVideoFailed(true);
          hls?.destroy();
          hls = null;
        } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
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

    return () => {
      isUnmounted = true;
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

  const handlePointerTilt = (
    e: React.MouseEvent<HTMLDivElement>,
    setter: React.Dispatch<React.SetStateAction<TiltState>>
  ) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setter({
      rotateX: Number((-py * 11).toFixed(2)),
      rotateY: Number((px * 11).toFixed(2)),
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="AEGIS Hero"
      className="relative min-h-screen w-full overflow-hidden bg-[#070B0A] flex flex-col justify-between pt-24 pb-0 sm:pt-28"
    >
      {/* Background Video + Scroll Parallax + Emerald/Cyan Ambient Gradients */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: bgParallaxY }}
        className="absolute inset-0 -top-[8%] -bottom-[8%] z-0 pointer-events-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 82% 62% at 72% 40%, rgba(83, 217, 208, 0.14) 0%, rgba(16, 37, 29, 0.68) 46%, #070B0A 100%)',
          }}
        />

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
              videoReady ? 'opacity-60' : 'opacity-0'
            }`}
          />
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #070B0A 0%, rgba(7,11,10,0.92) 38%, rgba(7,11,10,0.48) 72%, rgba(7,11,10,0.42) 100%)',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,11,10,0.55) 0%, rgba(7,11,10,0.12) 42%, rgba(7,11,10,0.88) 88%, #070B0A 100%)',
          }}
        />

        <div className="absolute inset-0 bg-[#070B0A]/25" />
      </motion.div>

      {/* Thin Architectural Grid Lines */}
      <div className="absolute inset-0 z-[1] pointer-events-none hidden md:block" aria-hidden="true">
        <div className="absolute top-0 bottom-0 left-[25%] w-px bg-white/[0.06]" />
        <div className="absolute top-0 bottom-0 left-[50%] w-px bg-white/[0.06]" />
        <div className="absolute top-0 bottom-0 left-[75%] w-px bg-white/[0.06]" />
        <div className="absolute left-0 right-0 top-[34%] h-px bg-white/[0.04]" />
        <div className="absolute left-0 right-0 top-[72%] h-px bg-white/[0.04]" />
      </div>

      {/* Subtle Floating Micro-Particles */}
      {!prefersReducedMotion && (
        <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden" aria-hidden="true">
          {HERO_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="aegis-particle absolute rounded-full"
              style={
                {
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: `0 0 10px ${p.color}`,
                  '--particle-duration': p.duration,
                  '--particle-delay': p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Drifting Soft Emerald & Cyan Ambient Glow */}
      <div
        className="aegis-ambient-glow absolute -top-24 left-1/2 w-[960px] max-w-[145vw] h-[360px] z-[2] pointer-events-none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 960 360" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <defs>
            <filter id="aegis-ambient-ellipse-glow" x="-20%" y="-30%" width="140%" height="160%">
              <feGaussianBlur stdDeviation="28" />
            </filter>
            <linearGradient id="aegis-glow-grad" x1="160" y1="120" x2="780" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#53D9D0" stopOpacity="0.24" />
              <stop offset="50%" stopColor="#5ED29C" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#9AF0C5" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <ellipse
            cx="480"
            cy="155"
            rx="360"
            ry="82"
            fill="url(#aegis-glow-grad)"
            filter="url(#aegis-ambient-ellipse-glow)"
          />
        </svg>
      </div>

      {/* Main Hero Content with Smooth Upward Scroll Parallax */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: textParallaxY, opacity: heroOpacity }}
        className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 my-auto pt-8 sm:pt-10 pb-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            {/* Floating Liquid Glass Card with 3D Tilt */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: -24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.72, ease: MOTION_EASE.editorial }}
              className="mb-6 w-fit"
            >
              <div
                onMouseMove={(e) => handlePointerTilt(e, setCardTilt)}
                onMouseLeave={() => setCardTilt({ rotateX: 0, rotateY: 0 })}
                style={{
                  transform: `perspective(820px) rotateX(${cardTilt.rotateX}deg) rotateY(${cardTilt.rotateY}deg)`,
                  transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <div className="aegis-glass-float aegis-liquid-glass w-[212px] h-[176px] rounded-2xl p-4 flex flex-col justify-between select-none">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] font-semibold">
                    <span className="text-[#5ED29C]">[ AEGIS / 2026 ]</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#53D9D0]" />
                  </div>

                  <div className="font-display text-[19px] leading-[1.16] font-extrabold text-[#F5F8F6] tracking-tight">
                    Intelligent{' '}
                    <span className="font-serif italic font-normal text-[24px] aegis-gradient-text">
                      Disaster
                    </span>{' '}
                    Response
                  </div>

                  <p className="font-jakarta text-[11px] leading-[1.4] text-[#A5B3AC]">
                    Real-time telemetry. Faster rescue.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Eyebrow entering from Left */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.58, delay: 0.08, ease: MOTION_EASE.editorial }}
              className="mb-3 flex flex-wrap items-center gap-3"
            >
              <span className="eyebrow-label text-[#5ED29C]">
                AI-POWERED DISASTER INTELLIGENCE
              </span>
              <span className="hidden sm:inline-block h-px w-8 bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]" />
              <span className="font-mono text-[11px] tracking-[0.12em] text-[#53D9D0]">
                GLOBAL COMMAND GRID
              </span>
            </motion.div>

            {/* Letter-by-Letter Hero Headline */}
            <RevealText
              as="h1"
              mode="chars"
              delayMs={100}
              staggerMs={22}
              durationMs={620}
              className="hero-heading uppercase"
              segments={[
                { text: 'PROTECT ' },
                { text: 'WHAT ', className: 'text-[#F5F8F6]' },
                { text: 'MATTERS', className: 'aegis-gradient-text' },
                { text: '.', className: 'text-[#53D9D0]' },
              ]}
            />

            {/* Rotating Kinetic Phrase Sequence */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: MOTION_EASE.editorial }}
              className="mt-4 flex items-center gap-3 min-h-[34px]"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#10251D] border border-[#5ED29C]/40 shrink-0">
                <Radio className="w-3.5 h-3.5 text-[#53D9D0]" />
              </span>
              <div className="relative overflow-hidden h-7 flex items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={HERO_KINETIC_PHRASES[phraseIndex]}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -14 }}
                    transition={{ duration: 0.36, ease: MOTION_EASE.editorial }}
                    className="font-display text-sm sm:text-base font-extrabold tracking-[0.18em] uppercase aegis-gradient-text"
                  >
                    {HERO_KINETIC_PHRASES[phraseIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Short Description */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: MOTION_EASE.editorial }}
              className="mt-4 max-w-[520px] body-copy text-[#A5B3AC] font-normal"
            >
              Real-time monitoring, AI flood forecasting, and coordinated emergency rescue in one clear command platform.
            </motion.p>

            {/* Animated CTA Buttons */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.36, ease: MOTION_EASE.editorial }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onExplore}
                className="aegis-btn-primary group px-6 py-3.5 rounded-full text-xs cursor-pointer shadow-[0_12px_34px_-10px_rgba(83,217,208,0.45)]"
              >
                <span>EXPLORE AEGIS</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5" />
              </button>

              <button
                type="button"
                onClick={onOpenDashboard}
                className="aegis-btn-secondary group px-5 py-3.5 rounded-full cursor-pointer"
              >
                <span className="relative flex h-2 w-2">
                  {!prefersReducedMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#53D9D0] opacity-65" />
                  )}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#5ED29C]" />
                </span>
                <span className="eyebrow-label text-[#F5F8F6]">
                  OPEN COMMAND CENTER
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5ED29C] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>

          {/* Right Floating Liquid Glass Status Card (Desktop) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.72, delay: 0.24, ease: MOTION_EASE.editorial }}
            className="hidden lg:flex lg:col-span-4 justify-end"
          >
            <div
              onMouseMove={(e) => handlePointerTilt(e, setTelemetryTilt)}
              onMouseLeave={() => setTelemetryTilt({ rotateX: 0, rotateY: 0 })}
              style={{
                transform: `perspective(820px) rotateX(${telemetryTilt.rotateX}deg) rotateY(${telemetryTilt.rotateY}deg)`,
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="aegis-liquid-glass rounded-2xl p-5 w-full max-w-[300px] space-y-4 select-none"
            >
              <div className="flex items-center justify-between">
                <span className="eyebrow-label text-[#53D9D0]">SECTOR SNAPSHOT</span>
                <ShieldCheck className="w-4 h-4 text-[#5ED29C]" />
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-white/10">
                  <span className="text-[#A5B3AC]">BASIN FOCUS</span>
                  <span className="text-[#F5F8F6] font-bold">PRAYAGRAJ</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-white/10">
                  <span className="text-[#A5B3AC]">DANGER CONTOUR</span>
                  <span className="text-[#5ED29C] font-bold">84.73 m</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-[#A5B3AC]">UPSTREAM FEEDS</span>
                  <span className="text-[#53D9D0] font-bold">USGS • NOAA • GDACS</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenDashboard}
                className="w-full py-2.5 px-3 rounded-xl bg-[#10251D]/85 hover:bg-[#163328] border border-[#5ED29C]/35 text-[11px] font-jakarta font-bold tracking-[0.12em] text-[#9AF0C5] uppercase flex items-center justify-between transition-colors cursor-pointer group"
              >
                <span>LIVE TELEMETRY VIEW</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease: MOTION_EASE.editorial }}
          className="mt-10 flex items-center justify-between"
        >
          <button
            type="button"
            onClick={onExplore}
            className="group inline-flex items-center gap-3 text-[#A5B3AC] hover:text-[#9AF0C5] transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full border border-[#5ED29C]/30 group-hover:border-[#53D9D0] bg-[#10251D]/50 flex items-center justify-center transition-colors">
              <ArrowDown className="w-3.5 h-3.5 text-[#5ED29C] animate-bounce" />
            </span>
            <span className="eyebrow-label">Scroll to Explore</span>
          </button>

          <span className="hidden sm:inline font-mono text-[11px] tracking-[0.12em] text-[#A5B3AC]">
            25.4358°N, 81.8463°E • FLOOD INTELLIGENCE MESH
          </span>
        </motion.div>
      </motion.div>

      {/* Smooth Horizontal Sliding Marquee Transition */}
      <div className="relative z-10 border-t border-b border-white/10 bg-[#0A120F]/90 backdrop-blur-sm py-3 overflow-hidden">
        <div className="aegis-marquee-track items-center gap-10">
          {[...HERO_MARQUEE_ITEMS, ...HERO_MARQUEE_ITEMS].map((phrase, idx) => (
            <div key={idx} className="flex items-center gap-10 shrink-0">
              <span className="font-display text-xs sm:text-[13px] font-extrabold tracking-[0.22em] uppercase text-[#F5F8F6]/85">
                {phrase}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#5ED29C] to-[#53D9D0]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
