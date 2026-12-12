'use client';

import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACHIEVEMENT_METRICS, TOURNAMENT_RESULTS } from '@/lib/kaze-data';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';
import ScrollReveal from '@/components/animations/ScrollReveal';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ParsedMetric {
  target: number;
  decimals: number;
  suffix: string;
  useComma: boolean;
}

function parseMetricDisplay(display: string): ParsedMetric {
  const hasComma = display.includes(',');
  const suffix = display.endsWith('K') ? 'K' : '';
  const cleaned = display.replace(/,/g, '').replace(/K$/i, '');
  const decimals = cleaned.includes('.') ? cleaned.split('.')[1].length : 0;
  const target = parseFloat(cleaned);
  return {
    target: Number.isNaN(target) ? 0 : target,
    decimals,
    suffix,
    useComma: hasComma,
  };
}

function formatMetricValue(val: number, parsed: ParsedMetric): string {
  if (parsed.decimals > 0) {
    return `${val.toFixed(parsed.decimals)}${parsed.suffix}`;
  }
  const rounded = Math.round(val);
  const formatted = parsed.useComma ? rounded.toLocaleString('en-US') : String(rounded);
  return `${formatted}${parsed.suffix}`;
}

export default function ResultsSection() {
  const { prefersReducedMotion } = useKazeAnimation();
  const metricsGridRef = useRef<HTMLDivElement | null>(null);
  const ledgerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const metricsGrid = metricsGridRef.current;
    const ledger = ledgerRef.current;
    if (!metricsGrid || !ledger || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Stagger metric cards & animate count-up when visible
      const metricEls = Array.from(
        metricsGrid.querySelectorAll<HTMLElement>('.metric-value')
      );

      gsap.from('.metric-card', {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: metricsGrid,
          start: 'top 86%',
          once: true,
        },
      });

      metricEls.forEach((el) => {
        const raw = el.dataset.targetValue ?? '';
        const parsed = parseMetricDisplay(raw);
        const proxy = { val: 0 };

        gsap.to(proxy, {
          val: parsed.target,
          duration: 1.35,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: metricsGrid,
            start: 'top 86%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = formatMetricValue(proxy.val, parsed);
          },
          onComplete: () => {
            el.textContent = raw;
          },
        });
      });

      // Progressive reveal of tournament ledger entries
      gsap.from('.ledger-row', {
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: ledger,
          start: 'top 88%',
          once: true,
        },
      });
    });

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="results"
      className="relative max-w-[1360px] mx-auto px-6 py-24 border-b border-outline-variant"
    >
      <ScrollReveal className="mb-8">
        <span
          aria-hidden="true"
          className="font-display text-[64px] sm:text-[96px] font-extrabold text-surface-container-high select-none leading-none block mb-1"
        >
          04
        </span>
        <span className="font-label text-[13px] font-semibold uppercase tracking-[1.2px] text-primary block mb-1">
          04 · Achievements &amp; Results
        </span>
        <h2 className="font-headline text-[32px] sm:text-[44px] font-extrabold uppercase leading-[1.08] tracking-[-1px] text-on-surface text-balance">
          Numbers, Not <span className="text-primary">Promises</span>
        </h2>
      </ScrollReveal>

      {/* Oversized Typography-Driven Metrics */}
      <div
        ref={metricsGridRef}
        className="grid grid-cols-2 lg:grid-cols-4 border border-outline-variant rounded-[2px] divide-y lg:divide-y-0 lg:divide-x divide-outline-variant bg-surface-container-low mb-8"
      >
        {ACHIEVEMENT_METRICS.map((metric) => (
          <div key={metric.label} className="metric-card p-6 flex flex-col gap-1">
            <span
              data-target-value={metric.value}
              className={`metric-value font-display text-[44px] sm:text-[64px] font-extrabold leading-none tracking-[-1.5px] tabular-nums ${
                metric.accent ? 'text-primary' : 'text-on-surface'
              }`}
            >
              {metric.value}
            </span>
            <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant mt-2">
              {metric.label}
            </span>
          </div>
        ))}
      </div>

      {/* Tournament Ledger */}
      <div
        ref={ledgerRef}
        className="divide-y divide-outline-variant border-t border-b border-outline-variant"
      >
        {TOURNAMENT_RESULTS.map((result) => (
          <div
            key={result.event}
            className="ledger-row grid grid-cols-12 items-center gap-4 py-4 transition-colors duration-150 hover:bg-surface-container-low/70 px-2 -mx-2 rounded-[2px]"
          >
            <span
              className={`col-span-3 sm:col-span-2 font-headline text-2xl sm:text-[28px] font-bold tracking-[-0.5px] tabular-nums ${
                result.isFirst
                  ? 'text-primary'
                  : result.isMuted
                    ? 'text-on-surface-variant'
                    : 'text-on-surface'
              }`}
            >
              {result.placement}
            </span>
            <span className="col-span-9 sm:col-span-5 font-title text-lg sm:text-xl font-bold uppercase tracking-[-0.25px] text-on-surface">
              {result.event}
            </span>
            <span className="col-span-7 sm:col-span-3 font-body text-[15px] leading-[24px] text-on-surface-variant">
              {result.highlight}
            </span>
            <span className="col-span-5 sm:col-span-2 font-label text-xs font-medium text-on-surface-variant text-right tabular-nums">
              {result.prizeAndYear}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
