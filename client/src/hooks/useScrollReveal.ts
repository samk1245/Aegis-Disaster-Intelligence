import { useEffect, useRef, useState } from 'react';

interface UseScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

/**
 * Single shared rAF-throttled scroll fallback registry so N scroll-revealed cards
 * share ONE passive window scroll listener instead of N per-component listeners.
 */
const scrollCheckCallbacks = new Set<() => void>();
let scrollRafScheduled = false;

function handleSharedScroll() {
  if (scrollRafScheduled) return;
  scrollRafScheduled = true;
  window.requestAnimationFrame(() => {
    scrollRafScheduled = false;
    scrollCheckCallbacks.forEach((cb) => cb());
  });
}

function subscribeScrollCheck(cb: () => void): () => void {
  if (scrollCheckCallbacks.size === 0) {
    window.addEventListener('scroll', handleSharedScroll, { passive: true });
  }
  scrollCheckCallbacks.add(cb);
  return () => {
    scrollCheckCallbacks.delete(cb);
    if (scrollCheckCallbacks.size === 0) {
      window.removeEventListener('scroll', handleSharedScroll);
    }
  };
}

/**
 * Reusable IntersectionObserver reveal hook.
 * - Triggers once by default for clean, non-repetitive scroll entrance.
 * - Reveals elements already inside or scrolled past above the viewport (End/hash jumps).
 * - Respects prefers-reduced-motion dynamically and immediately.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>({
  threshold = 0.04,
  rootMargin = '0px 0px -20px 0px',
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
    let unsubscribeScroll: (() => void) | null = null;

    const cleanup = () => {
      unsubscribeScroll?.();
      unsubscribeScroll = null;
      observer.disconnect();
    };

    const reveal = () => {
      if (revealed && triggerOnce) return;
      revealed = true;
      setIsVisible(true);
      if (triggerOnce) {
        cleanup();
      }
    };

    const checkPassedOrVisible = () => {
      const rect = node.getBoundingClientRect();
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
      unsubscribeScroll = subscribeScrollCheck(checkPassedOrVisible);
    }

    const rafId = window.requestAnimationFrame(checkPassedOrVisible);

    return () => {
      window.cancelAnimationFrame(rafId);
      cleanup();
    };
  }, [threshold, rootMargin, triggerOnce, prefersReducedMotion]);

  return { ref, isVisible, prefersReducedMotion };
}
