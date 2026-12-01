import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AegisLogo } from '../common/AegisLogo';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface LandingHeaderProps {
  onOpenDashboard: () => void;
}

const NAV_LINKS = [
  { id: 'projects', label: 'PROJECTS' },
  { id: 'operations', label: 'OPERATIONS' },
  { id: 'about', label: 'ABOUT' },
  { id: 'resources', label: 'RESOURCES' },
] as const;

export const LandingHeader: React.FC<LandingHeaderProps> = ({ onOpenDashboard }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track active section cleanly via IntersectionObserver (no scroll-frame layout reads)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 }
    );

    NAV_LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#070B0A]/88 backdrop-blur-md border-b border-white/10 py-3.5 shadow-[0_12px_32px_-18px_rgba(0,0,0,0.9)]'
            : 'bg-transparent border-b border-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <AegisLogo
            onClick={() => {
              setMobileMenuOpen(false);
              setActiveSection('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className={`relative font-jakarta text-xs font-semibold tracking-[0.15em] transition-colors duration-200 py-1 ${
                    isActive ? 'text-[#5ED29C]' : 'text-white/75 hover:text-[#F4F7F5]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#5ED29C] transition-transform duration-300 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Desktop CTA + Mobile Hamburger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hidden md:inline-flex group items-center gap-2 px-4 py-2 rounded-full bg-[#0D1412]/90 hover:bg-[#5ED29C] text-[#F4F7F5] hover:text-[#070B0A] border border-white/15 hover:border-[#5ED29C] font-jakarta text-xs font-semibold tracking-[0.12em] transition-all duration-200 cursor-pointer"
            >
              <span>OPEN DASHBOARD</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0D1412]/80 border border-white/15 text-[#F4F7F5] hover:border-[#5ED29C]/60 hover:text-[#5ED29C] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATIONS.base, ease: MOTION_EASE.editorial }}
            className="fixed inset-0 z-[70] bg-[#070B0A]/98 backdrop-blur-md flex flex-col justify-between p-6 md:hidden"
          >
            <div className="flex items-center justify-between">
              <AegisLogo
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0D1412] border border-white/15 text-[#F4F7F5] hover:text-[#5ED29C] hover:border-[#5ED29C]/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav aria-label="Mobile Navigation" className="flex flex-col gap-5 my-auto">
              {NAV_LINKS.map((item, idx) => (
                <motion.a
                  key={item.id}
                  href={`#${item.id}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.05 + idx * 0.05,
                    duration: MOTION_DURATIONS.base,
                    ease: MOTION_EASE.editorial,
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className="text-2xl font-extrabold tracking-[-0.02em] text-[#F4F7F5] hover:text-[#5ED29C] transition-colors py-2 border-b border-white/10 flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#5ED29C]" />
                </motion.a>
              ))}
            </nav>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDashboard();
                }}
                className="aegis-btn-primary w-full py-3.5 px-6 rounded-full text-xs cursor-pointer"
              >
                <span>OPEN DASHBOARD</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="font-jakarta text-[11px] text-white/60 text-center">
                AEGIS Emergency Operations • Prayagraj Flood Intelligence
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
