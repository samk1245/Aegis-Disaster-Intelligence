import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { MOTION_EASE } from '../../utils/motionTokens';
import { RevealText } from '../common/RevealText';

const HERO_HLS_STREAM =
  'https://stream.mux.com/tLkHO1qZoaaQOUeVWo8hEBeGQfySP02EPS02BmnNFyXys.m3u8';

interface HeroSectionProps {
  onExplore: () => void;
  onOpenDashboard: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplore,
  onOpenDashboard,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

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
          // Autoplay may be deferred by browser policy; keep fallback calm without throwing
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

  return (
    <section
      aria-label="AEGIS Hero"
      className="relative min-h-screen w-full overflow-hidden bg-[#070B0A] flex flex-col justify-between pt-28 pb-8 sm:pt-32 sm:pb-10"
    >
      {/* Background Video + Graceful Fallback */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 68% 42%, rgba(94, 210, 156, 0.14) 0%, rgba(13, 20, 18, 0.72) 48%, #070B0A 100%)',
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
            className={`w-full h-full object-cover transition-opacity duration-700 ${
              videoReady ? 'opacity-60' : 'opacity-0'
            }`}
          />
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #070B0A 0%, rgba(7,11,10,0.9) 36%, rgba(7,11,10,0.44) 70%, rgba(7,11,10,0.35) 100%)',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,11,10,0.5) 0%, rgba(7,11,10,0.12) 40%, rgba(7,11,10,0.85) 86%, #070B0A 100%)',
          }}
        />

        <div className="absolute inset-0 bg-[#070B0A]/25" />
      </div>

      {/* Three Thin Vertical Grid Lines at 25%, 50%, 75% */}
      <div className="absolute inset-0 z-[1] pointer-events-none hidden md:block" aria-hidden="true">
        <div
          className="absolute top-0 bottom-0 left-[25%] w-px"
          style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
        />
        <div
          className="absolute top-0 bottom-0 left-[50%] w-px"
          style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
        />
        <div
          className="absolute top-0 bottom-0 left-[75%] w-px"
          style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
        />
      </div>

      {/* Upper-Center Ambient Glow */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[920px] max-w-[140vw] h-[340px] z-[2] pointer-events-none opacity-80"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 920 340"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <defs>
            <filter id="aegis-ambient-ellipse-glow" x="-20%" y="-30%" width="140%" height="160%">
              <feGaussianBlur stdDeviation="25" />
            </filter>
            <linearGradient id="aegis-glow-grad" x1="180" y1="130" x2="740" y2="170" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.16" />
              <stop offset="48%" stopColor="#5ED29C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          <ellipse
            cx="460"
            cy="150"
            rx="340"
            ry="76"
            fill="url(#aegis-glow-grad)"
            filter="url(#aegis-ambient-ellipse-glow)"
          />
        </svg>
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 my-auto pt-12 sm:pt-14">
        <div className="max-w-4xl">
          {/* Floating Liquid Glass Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: MOTION_EASE.editorial }}
            className="mb-2 sm:mb-3"
          >
            <div className="aegis-glass-float aegis-liquid-glass w-[200px] h-[200px] rounded-2xl p-4 flex flex-col justify-between select-none">
              <div className="font-mono text-[10px] tracking-[0.14em] text-[#5ED29C] font-semibold">
                [ AEGIS / 2026 ]
              </div>

              <div>
                <div className="text-[19px] leading-[1.18] font-bold text-[#F4F7F5] tracking-tight">
                  Intelligent{' '}
                  <span className="font-serif italic font-normal text-[24px] text-[#80E8B5]">
                    Disaster
                  </span>{' '}
                  Response
                </div>
              </div>

              <p className="font-jakarta text-[11px] leading-[1.45] text-white/70">
                Real-time intelligence. Resilient communities.
              </p>
            </div>
          </motion.div>

          {/* Eyebrow */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: MOTION_EASE.editorial }}
            className="mb-4"
          >
            <span className="eyebrow-label text-[#5ED29C]">
              AI-POWERED DISASTER INTELLIGENCE
            </span>
          </motion.div>

          {/* Hero Headline with Staggered Word Mask Reveal */}
          <RevealText
            as="h1"
            mode="words"
            delayMs={130}
            staggerMs={75}
            durationMs={760}
            className="hero-heading uppercase"
            segments={[
              { text: 'PROTECT WHAT MATTERS' },
              { text: '.', className: 'text-[#5ED29C]' },
            ]}
          />

          {/* Description */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28, ease: MOTION_EASE.editorial }}
            className="mt-6 max-w-[540px] body-copy text-white/75 font-normal"
          >
            Intelligent disaster monitoring, predictive risk analysis, and coordinated emergency
            response — bringing critical information together when every second matters.
          </motion.p>

          {/* Primary CTA + Secondary Intelligence Status Indicator */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.36, ease: MOTION_EASE.editorial }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={onExplore}
              className="aegis-btn-primary group px-6 py-3.5 rounded-full text-xs cursor-pointer shadow-[0_10px_32px_-10px_rgba(94,210,156,0.48)]"
            >
              <span>EXPLORE AEGIS</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onOpenDashboard}
              className="aegis-btn-secondary px-5 py-3 rounded-full cursor-pointer"
            >
              <span className="relative flex h-2 w-2">
                {!prefersReducedMotion && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5ED29C] opacity-60" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#5ED29C]" />
              </span>
              <span className="eyebrow-label text-white/85">
                INTELLIGENCE SYSTEM
              </span>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45, ease: MOTION_EASE.editorial }}
        className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between"
      >
        <button
          type="button"
          onClick={onExplore}
          className="group inline-flex items-center gap-3 text-white/65 hover:text-[#5ED29C] transition-colors cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full border border-white/15 group-hover:border-[#5ED29C]/55 flex items-center justify-center transition-colors">
            <ArrowDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
          </span>
          <span className="eyebrow-label">
            Scroll to Architecture
          </span>
        </button>

        <span className="hidden sm:inline font-mono text-[11px] tracking-[0.12em] text-white/60">
          SECTOR FOCUS: PRAYAGRAJ BASIN • 25.4358°N, 81.8463°E
        </span>
      </motion.div>
    </section>
  );
};
