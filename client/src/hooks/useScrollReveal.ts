import { useEffect, useRef, useState } from 'react';

interface UseScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

/**
 * Reusable IntersectionObserver reveal hook.
 * - Triggers once by default for clean, non-repetitive scroll entrance.
 * - Also reveals elements already above or inside the viewport (e.g. after End/hash jumps).
 * - Respects prefers-reduced-motion dynamically and immediately.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>({
  threshold = 0.04,
  rootMargin = '0px 0px -24px 0px',
  triggerOnce = true,
}: UseScrollRevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setIsVisible(true);
    };
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    let revealed = false;

    const cleanupListeners = () => {
      window.removeEventListener('scroll', checkPassedOrVisible);
      observer.disconnect();
    };

    const reveal = () => {
      if (revealed && triggerOnce) return;
      revealed = true;
      setIsVisible(true);
      if (triggerOnce) {
        cleanupListeners();
      }
    };

    const checkPassedOrVisible = () => {
      const rect = node.getBoundingClientRect();
      // Reveal if inside viewport OR already scrolled past above it (handles End/hash jumps)
      if (rect.top <= window.innerHeight * 0.98) {
        reveal();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.98) {
            reveal();
          } else if (!triggerOnce) {
            setIsVisible(false);
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    if (triggerOnce) {
      window.addEventListener('scroll', checkPassedOrVisible, { passive: true });
    }

    const rafId = window.requestAnimationFrame(checkPassedOrVisible);

    return () => {
      window.cancelAnimationFrame(rafId);
      cleanupListeners();
    };
  }, [threshold, rootMargin, triggerOnce, prefersReducedMotion]);

  return { ref, isVisible, prefersReducedMotion };
}
