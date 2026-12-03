import React, { useMemo, useRef } from 'react';
import { motion, MotionValue, useScroll, useTransform } from 'motion/react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export interface TextSegment {
  text: string;
  className?: string;
}

interface RevealTextProps {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  text?: string;
  segments?: TextSegment[];
  children?: React.ReactNode;
  className?: string;
  mode?: 'words' | 'chars' | 'line' | 'sharp';
  direction?: 'up' | 'left' | 'right';
  delayMs?: number;
  staggerMs?: number;
  durationMs?: number;
  immediate?: boolean;
}

/**
 * Progressive typography reveal component.
 * - 'chars': Letter-by-letter masked reveal with crisp expo-out deceleration.
 * - 'words': Masked slide-up word-by-word reveal with crisp expo-out deceleration.
 * - 'line': Single-block clip-path + directional rise/slide + subtle scale-up reveal.
 * - 'sharp': Gentle blur-to-sharp + scale-up reveal on entrance (runs once, never per-scroll).
 */
export const RevealText: React.FC<RevealTextProps> = ({
  as = 'div',
  text,
  segments,
  children,
  className = '',
  mode = 'line',
  direction = 'up',
  delayMs = 0,
  staggerMs = 42,
  durationMs = 680,
  immediate = false,
}) => {
  const { ref, isVisible: observedVisible, prefersReducedMotion } = useScrollReveal<HTMLDivElement>({
    threshold: 0.05,
    rootMargin: '0px 0px -16px 0px',
  });
  const [mountedVisible, setMountedVisible] = React.useState(false);

  React.useEffect(() => {
    if (!immediate || prefersReducedMotion) return;
    const raf = window.requestAnimationFrame(() => setMountedVisible(true));
    return () => window.cancelAnimationFrame(raf);
  }, [immediate, prefersReducedMotion]);

  const isVisible = immediate ? mountedVisible : observedVisible;

  const wordTokens = useMemo(() => {
    if (segments && segments.length > 0) {
      const tokens: { word: string; className?: string }[] = [];
      segments.forEach((seg) => {
        seg.text
          .split(/(\s+)/)
          .filter((part) => part.length > 0)
          .forEach((part) => {
            tokens.push({ word: part, className: seg.className });
          });
      });
      return tokens;
    }
    if (text) {
      return text
        .split(/(\s+)/)
        .filter((part) => part.length > 0)
        .map((word) => ({ word, className: undefined }));
    }
    return null;
  }, [text, segments]);

  const Component = as as React.ElementType;

  if (prefersReducedMotion) {
    return (
      <Component className={className}>
        {segments
          ? segments.map((s, i) => (
              <span key={i} className={s.className}>
                {s.text}
              </span>
            ))
          : text ?? children}
      </Component>
    );
  }

  if (mode === 'chars' && wordTokens) {
    let charIdx = 0;
    return (
      <Component ref={ref} className={className}>
        {wordTokens.map((tok, wIdx) => {
          if (/^\s+$/.test(tok.word)) {
            return <React.Fragment key={wIdx}>{tok.word}</React.Fragment>;
          }
          const chars = Array.from(tok.word);
          return (
            <span key={wIdx} className="inline-block whitespace-nowrap">
              {chars.map((ch, cIdx) => {
                const idx = charIdx++;
                const charDelay = delayMs + Math.min(idx * staggerMs, 640);
                return (
                  <span
                    key={cIdx}
                    className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
                  >
                    <span
                      className={`inline-block ${tok.className || ''}`}
                      style={{
                        transitionProperty: 'opacity, transform',
                        transitionDuration: `${durationMs}ms`,
                        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                        transitionDelay: isVisible ? `${charDelay}ms` : '0ms',
                        transform: isVisible
                          ? 'translate3d(0, 0, 0)'
                          : 'translate3d(0, 112%, 0)',
                        opacity: isVisible ? 1 : 0,
                      }}
                    >
                      {ch}
                    </span>
                  </span>
                );
              })}
            </span>
          );
        })}
      </Component>
    );
  }

  if (mode === 'words' && wordTokens) {
    let nonSpaceIdx = 0;
    return (
      <Component ref={ref} className={className}>
        {wordTokens.map((tok, i) => {
          if (/^\s+$/.test(tok.word)) {
            return <React.Fragment key={i}>{tok.word}</React.Fragment>;
          }
          const idx = nonSpaceIdx++;
          const wordDelay = delayMs + Math.min(idx * staggerMs, 380);
          return (
            <span
              key={i}
              className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
            >
              <span
                className={`inline-block ${tok.className || ''}`}
                style={{
                  transitionProperty: 'opacity, transform',
                  transitionDuration: `${durationMs}ms`,
                  transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                  transitionDelay: isVisible ? `${wordDelay}ms` : '0ms',
                  transform: isVisible
                    ? 'translate3d(0, 0, 0)'
                    : 'translate3d(0, 108%, 0)',
                  opacity: isVisible ? 1 : 0,
                }}
              >
                {tok.word}
              </span>
            </span>
          );
        })}
      </Component>
    );
  }

  const content = segments
    ? segments.map((s, i) => (
        <span key={i} className={s.className}>
          {s.text}
        </span>
      ))
    : text ?? children;

  const hiddenOffset =
    direction === 'left'
      ? 'translate3d(-32px, 0, 0)'
      : direction === 'right'
      ? 'translate3d(32px, 0, 0)'
      : 'translate3d(0, 20px, 0)';

  if (mode === 'sharp') {
    return (
      <Component
        ref={ref}
        className={className}
        style={{
          transitionProperty: 'opacity, transform, filter',
          transitionDuration: `${durationMs}ms`,
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          transitionDelay: isVisible ? `${delayMs}ms` : '0ms',
          transform: isVisible
            ? 'translate3d(0, 0, 0) scale(1)'
            : `${hiddenOffset} scale(0.985)`,
          opacity: isVisible ? 1 : 0,
          filter: isVisible ? 'blur(0px)' : 'blur(4px)',
        }}
      >
        {content}
      </Component>
    );
  }

  // Default 'line' reveal: crisp clip-path + directional rise + subtle scale
  return (
    <Component
      ref={ref}
      className={className}
      style={{
        transitionProperty: 'opacity, transform, clip-path',
        transitionDuration: `${durationMs}ms`,
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: isVisible ? `${delayMs}ms` : '0ms',
        transform: isVisible
          ? 'translate3d(0, 0, 0) scale(1)'
          : `${hiddenOffset} scale(0.985)`,
        opacity: isVisible ? 1 : 0,
        clipPath: isVisible ? 'inset(0 0 0% 0)' : 'inset(0 0 28% 0)',
      }}
    >
      {content}
    </Component>
  );
};

interface ScrubWordProps {
  word: string;
  className?: string;
  progress: MotionValue<number>;
  range: [number, number];
}

const ScrubWord: React.FC<ScrubWordProps> = ({ word, className, progress, range }) => {
  const opacity = useTransform(progress, range, [0.24, 1]);
  return (
    <motion.span style={{ opacity }} className={`inline-block ${className || ''}`}>
      {word}
    </motion.span>
  );
};

interface ScrollScrubTextProps {
  segments: TextSegment[];
  as?: 'h2' | 'h3' | 'p' | 'div';
  className?: string;
}

/**
 * Scroll-driven typography reveal where words progressively illuminate
 * as the user scrolls through the section. Falls back to 100% visibility
 * when prefers-reduced-motion is active.
 */
export const ScrollScrubText: React.FC<ScrollScrubTextProps> = ({
  segments,
  as = 'p',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = useScrollReveal<HTMLDivElement>();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'center 0.42'],
  });

  const words = useMemo(() => {
    const list: { word: string; isSpace: boolean; className?: string }[] = [];
    segments.forEach((seg) => {
      seg.text
        .split(/(\s+)/)
        .filter((p) => p.length > 0)
        .forEach((p) => {
          list.push({
            word: p,
            isSpace: /^\s+$/.test(p),
            className: seg.className,
          });
        });
    });
    return list;
  }, [segments]);

  const totalWords = useMemo(() => words.filter((w) => !w.isSpace).length, [words]);
  const Tag = as as React.ElementType;

  if (prefersReducedMotion) {
    return (
      <Tag className={className}>
        {segments.map((seg, i) => (
          <span key={i} className={seg.className}>
            {seg.text}
          </span>
        ))}
      </Tag>
    );
  }

  let wordIdx = 0;

  return (
    <div ref={containerRef}>
      <Tag className={className}>
        {words.map((item, idx) => {
          if (item.isSpace) {
            return <React.Fragment key={idx}>{item.word}</React.Fragment>;
          }
          const current = wordIdx++;
          const start = (current / Math.max(totalWords, 1)) * 0.78;
          const end = Math.min(1, start + 0.24);
          return (
            <ScrubWord
              key={idx}
              word={item.word}
              className={item.className}
              progress={scrollYProgress}
              range={[start, end]}
            />
          );
        })}
      </Tag>
    </div>
  );
};
