'use client';

import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Copy, Check } from 'lucide-react';
import { CORE_RIG_SPECS, PERIPHERALS } from '@/lib/kaze-data';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';
import ScrollReveal from '@/components/animations/ScrollReveal';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const AIM_CONFIG =
  'KAZE Sensitivity Config — Mouse: 800 DPI @ 8KHz | Apex: 1.35 (1.0 ADS) | Valorant: 0.34 (eDPI 272) | FOV: 110';

export default function SetupSection() {
  const [copied, setCopied] = useState(false);
  const { prefersReducedMotion } = useKazeAnimation();
  const layoutRef = useRef<HTMLDivElement | null>(null);
  const coreRigRef = useRef<HTMLDivElement | null>(null);
  const peripheralsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layout = layoutRef.current;
    if (!layout || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Reveal Core Rig specs & peripheral cards cleanly
      gsap.from('.setup-core-card', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: layout,
          start: 'top 85%',
          once: true,
        },
      });

      gsap.from('.setup-spec-row', {
        x: -12,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: layout,
          start: 'top 85%',
          once: true,
        },
      });

      gsap.from('.setup-peripheral-card', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: layout,
          start: 'top 85%',
          once: true,
        },
      });

      // Layered parallax depth offset on desktop only
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (coreRigRef.current && peripheralsRef.current) {
          gsap.fromTo(
            coreRigRef.current,
            { y: 14 },
            {
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: layout,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );

          gsap.fromTo(
            peripheralsRef.current,
            { y: -10 },
            {
              y: 12,
              ease: 'none',
              scrollTrigger: {
                trigger: layout,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      });
    }, layoutRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleCopyConfig = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(AIM_CONFIG).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="setup"
      className="relative max-w-[1360px] mx-auto px-6 py-24 border-b border-outline-variant"
    >
      <ScrollReveal className="mb-8">
        <span
          aria-hidden="true"
          className="font-display text-[64px] sm:text-[96px] font-extrabold text-surface-container-high select-none leading-none block mb-1"
        >
          05
        </span>
        <span className="font-label text-[13px] font-semibold uppercase tracking-[1.2px] text-primary block mb-1">
          05 · Gaming Setup
        </span>
        <h2 className="font-headline text-[32px] sm:text-[44px] font-extrabold uppercase leading-[1.08] tracking-[-1px] text-on-surface text-balance">
          The Gear Behind <span className="text-primary">The Aim</span>
        </h2>
      </ScrollReveal>

      {/* Asymmetric 2-Column Hardware Layout */}
      <div
        ref={layoutRef}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Flagship Core Rig & Display (5 cols) */}
        <div
          ref={coreRigRef}
          className="setup-core-card lg:col-span-5 bg-surface-container border border-outline-variant rounded-[2px] p-8 flex flex-col justify-between gap-6 transition-colors duration-150 hover:border-primary/60"
        >
          <div className="flex flex-col gap-4">
            <span className="font-label text-xs font-medium uppercase tracking-[1px] text-primary">
              Core Rig &amp; Display
            </span>
            <h3 className="font-headline text-[28px] font-bold uppercase leading-[34px] tracking-[-0.5px] text-on-surface">
              Zero-Bottleneck Broadcast Station
            </h3>
            <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
              Single-PC competition rig tuned for locked 360+ FPS in 1080p while
              encoding 60FPS stream output.
            </p>
          </div>

          <div className="flex flex-col gap-4 pt-6 border-t border-outline-variant">
            {CORE_RIG_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="setup-spec-row flex items-baseline justify-between gap-4"
              >
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant shrink-0">
                  {spec.label}
                </span>
                <span
                  className={`font-title text-base font-bold text-right tabular-nums ${
                    spec.accent ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  {spec.value}
                </span>
              </div>
            ))}

            <div className="pt-2">
              <button
                type="button"
                onClick={handleCopyConfig}
                className="w-full inline-flex items-center justify-center gap-2 bg-surface-container-low border border-outline-variant px-4 py-2.5 rounded-[2px] font-label text-xs font-medium uppercase tracking-[1px] text-on-surface hover:border-primary hover:text-primary transition-colors duration-150 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    <span className="text-primary">Copied 800 DPI · 1.35 Sens</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Pro Aim Config</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 4 Peripherals Grid (7 cols) */}
        <div
          ref={peripheralsRef}
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6"
        >
          {PERIPHERALS.map((item) => (
            <article
              key={item.name}
              className="setup-peripheral-card bg-surface-container border border-outline-variant rounded-[2px] p-6 flex flex-col gap-2 transition-all duration-150 hover:border-primary/70 hover:bg-surface-container-high hover:-translate-y-0.5"
            >
              <header className="flex items-baseline justify-between gap-2">
                <h3 className="font-title text-xl font-bold uppercase tracking-[-0.25px] text-on-surface">
                  {item.name}
                </h3>
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-primary shrink-0">
                  {item.category}
                </span>
              </header>
              <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
