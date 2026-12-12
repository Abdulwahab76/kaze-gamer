'use client';

import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Bell, Check } from 'lucide-react';
import { SCHEDULE_DAYS } from '@/lib/kaze-data';
import { useLocalStorageList } from '@/lib/use-local-storage-list';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';
import ScrollReveal from '@/components/animations/ScrollReveal';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type ScheduleFilter = 'all' | 'live' | 'rest';

const STORAGE_KEY = 'kaze_schedule_reminders';

export default function ScheduleSection() {
  const [filter, setFilter] = useState<ScheduleFilter>('all');
  const [reminders, toggleReminder] = useLocalStorageList(STORAGE_KEY);
  const { prefersReducedMotion, refreshScrollTriggers } = useKazeAnimation();
  const tableRef = useRef<HTMLDivElement | null>(null);

  const visibleDays = SCHEDULE_DAYS.filter((item) => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  // Staggered row entrance on initial scroll + subtle live indicator highlight
  useEffect(() => {
    const table = tableRef.current;
    if (!table || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.schedule-row', {
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: table,
          start: 'top 86%',
          once: true,
        },
      });

      const liveBadge = table.querySelector('.schedule-live-indicator');
      if (liveBadge) {
        gsap.to(liveBadge, {
          opacity: 0.65,
          duration: 1.15,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, tableRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Animate filtered rows cleanly & refresh downstream ScrollTriggers
  const handleFilterChange = (nextFilter: ScheduleFilter) => {
    setFilter(nextFilter);
    refreshScrollTriggers();

    if (prefersReducedMotion || !tableRef.current) return;
    window.requestAnimationFrame(() => {
      if (!tableRef.current) return;
      const rows = tableRef.current.querySelectorAll('.schedule-row');
      gsap.fromTo(
        rows,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.035,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    });
  };

  return (
    <section
      id="schedule"
      className="relative max-w-[1360px] mx-auto px-6 py-24 border-b border-outline-variant"
    >
      <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="relative">
          <span
            aria-hidden="true"
            className="font-display text-[64px] sm:text-[96px] font-extrabold text-surface-container-high select-none leading-none block mb-1"
          >
            02
          </span>
          <span className="font-label text-[13px] font-semibold uppercase tracking-[1.2px] text-primary block mb-1">
            02 · Stream Schedule
          </span>
          <h2 className="font-headline text-[32px] sm:text-[44px] font-extrabold uppercase leading-[1.08] tracking-[-1px] text-on-surface text-balance">
            The Week <span className="text-primary">Live</span>
          </h2>
          <p className="font-body text-[15px] leading-[24px] text-on-surface-variant mt-1">
            Five nights live from Berlin, two recovery days. All times CET.
          </p>
        </div>

        {/* Interactive Schedule Filter */}
        <div
          className="flex items-center gap-2 shrink-0"
          role="tablist"
          aria-label="Filter stream schedule"
        >
          {(
            [
              { id: 'all', label: 'All Days' },
              { id: 'live', label: 'Live Nights' },
              { id: 'rest', label: 'Off-Air' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(tab.id)}
                className={`px-4 py-1.5 rounded-[2px] font-label text-xs font-medium uppercase tracking-[1px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface border border-outline-variant hover:border-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </ScrollReveal>

      {/* Architectural 7-Day Schedule Table */}
      <div
        ref={tableRef}
        className="border border-outline-variant rounded-[2px] divide-y divide-outline-variant bg-surface-container-low"
      >
        {visibleDays.map((row) => {
          const isRest = row.type === 'rest';
          const isHighlighted = Boolean(row.isLiveToday);
          const isReminded = reminders.includes(row.day);

          return (
            <div
              key={row.day}
              className={`schedule-row flex flex-col sm:grid sm:grid-cols-12 sm:items-center gap-2 sm:gap-4 px-6 py-4 transition-colors duration-150 ${
                isHighlighted
                  ? 'bg-surface-container ring-1 ring-inset ring-primary/40'
                  : 'hover:bg-surface-container'
              }`}
            >
              <div className="sm:col-span-2 flex items-center gap-2">
                <span
                  className={`font-headline text-xl font-bold uppercase tracking-[-0.25px] ${
                    isHighlighted
                      ? 'text-primary'
                      : isRest
                        ? 'text-on-surface-variant'
                        : 'text-on-surface'
                  }`}
                >
                  {row.day}
                </span>
                {isHighlighted && (
                  <span className="schedule-live-indicator font-label text-[11px] font-medium uppercase tracking-[0.8px] bg-primary/10 text-primary border border-primary/30 px-1.5 py-0.5 rounded-[2px]">
                    Live
                  </span>
                )}
              </div>

              <span
                className={`sm:col-span-3 font-label text-[13px] tracking-[1px] tabular-nums ${
                  isHighlighted ? 'text-on-surface' : 'text-on-surface-variant'
                }`}
              >
                {row.time}
              </span>

              <span
                className={`sm:col-span-2 font-label text-xs font-medium uppercase tracking-[1px] ${
                  isRest ? 'text-on-surface-variant' : 'text-primary'
                }`}
              >
                {row.game}
              </span>

              <div className="sm:col-span-5 flex items-center justify-between gap-4">
                <span
                  className={`font-body text-[15px] leading-[24px] ${
                    isRest ? 'text-on-surface-variant' : 'text-on-surface'
                  }`}
                >
                  {row.description}
                </span>

                {!isRest && (
                  <button
                    type="button"
                    onClick={() => toggleReminder(row.day)}
                    aria-label={
                      isReminded
                        ? `Remove reminder for ${row.day}`
                        : `Set reminder for ${row.day}`
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] font-label text-[11px] uppercase tracking-[0.8px] border transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
                      isReminded
                        ? 'bg-primary/15 text-primary border-primary/40'
                        : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary'
                    }`}
                  >
                    {isReminded ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bell className="w-3 h-3" aria-hidden="true" />
                        <span>Notify</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
