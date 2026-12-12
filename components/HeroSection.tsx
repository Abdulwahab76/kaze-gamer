'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Pause, Volume2, VolumeX, Eye, Maximize2, X } from 'lucide-react';
import { HERO_MASCOT_IMAGE, HERO_STATS } from '@/lib/kaze-data';
import { useKazeUI } from '@/components/KazeUIProvider';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';
import KazeHeroCanvas from '@/components/3d/KazeHeroCanvas';
import KazeCharacterLayers from '@/components/hero/KazeCharacterLayers';
import KazeCursor from '@/components/KazeCursor'; // <-- IMPORT ADD KIYA
import {
  createDefaultHeroScrollState,
  type HeroScrollState,
} from '@/components/3d/KazeCharacterSlot';
import {
  HERO_HEADER_HEIGHT_PX,
  HERO_PROGRESS as P,
  TIER_CONFIG,
  CHARACTER_LAYERS,
  getHeroScene,
  type HeroTier,
  type Pose,
} from '@/components/hero/heroSequenceConfig';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const poseVars = (p: Pose) => ({ xPercent: p.x, yPercent: p.y, scale: p.s });

export default function HeroSection() {
  const { theaterOpen, openTheater, closeTheater } = useKazeUI();
  const { prefersReducedMotion, refreshScrollTriggers } = useKazeAnimation();

  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const bgGlowRef = useRef<HTMLDivElement | null>(null);
  const scrollStateRef = useRef<HeroScrollState>(createDefaultHeroScrollState());
  const invalidateFnRef = useRef<(() => void) | null>(null);
  const theaterDialogRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [quality, setQuality] = useState<'1080P · 60FPS' | '720P · 60FPS'>('1080P · 60FPS');

  useEffect(() => {
    // ... (aapka existing scroll logic waisa hi rahega)
    const section = sectionRef.current;
    const track = trackRef.current;
    const scrollState = scrollStateRef.current;
    if (!section || !track) return;

    Object.assign(scrollState, createDefaultHeroScrollState());
    section.dataset.scene = '01';
    section.dataset.scrollProgress = '0.000';

    if (prefersReducedMotion) {
      return;
    }

    let mm: gsap.MatchMedia | null = null;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-stagger', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          clearProps: 'transform,opacity',
        })
        .from('.hero-stage', { opacity: 0, duration: 0.75, clearProps: 'opacity' }, '-=0.45')
        .from('[data-char-stage]', { opacity: 0, duration: 0.7, clearProps: 'opacity' }, '-=0.6');

      const sync = (progress: number) => {
        scrollState.progress = progress;
        section.dataset.scene = getHeroScene(progress);
        section.dataset.scrollProgress = progress.toFixed(3);
        invalidateFnRef.current?.();
      };

      mm = gsap.matchMedia();

      const build = (tier: HeroTier) => {
        const cfg = TIER_CONFIG[tier];
        const state = scrollState;
        Object.assign(state, createDefaultHeroScrollState(tier));

        if (tier === 'desktop') {
          state.ringOffsetX = 0;
        }

        const layer = (id: 1 | 2 | 3) => `[data-char-layer="${id}"]`;
        const glow = (id: 1 | 2 | 3) => `[data-char-glow="${id}"]`;
        const origin = (id: 1 | 2 | 3) =>
          CHARACTER_LAYERS.find((l) => l.id === id)?.origin ?? '50% 50%';
        const L1 = cfg.layers[1];
        const L2 = cfg.layers[2];
        const L3 = cfg.layers[3];

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: track,
            start: `top ${HERO_HEADER_HEIGHT_PX}px`,
            end: 'bottom bottom',
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => sync(self.progress),
            onRefresh: (self) => sync(self.progress),
          },
        });

        tl.set(layer(1), { opacity: 1, transformOrigin: origin(1), ...poseVars(L1.rest) }, 0)
          .set(layer(2), { opacity: 0, transformOrigin: origin(2), ...poseVars(L2.enter) }, 0)
          .set(layer(3), { opacity: 0, transformOrigin: origin(3), ...poseVars(L3.enter) }, 0)
          .set([glow(1), glow(2), glow(3)], { opacity: 0 }, 0)
          .set(glow(1), { opacity: 0.35 }, 0);

        // Scene 01
        tl.to(layer(1), { ...poseVars(L1.holdEnd), duration: P.scene1End }, 0).to(
          state,
          {
            camZ: tier === 'desktop' ? 5.95 : 6.1,
            camY: 0.08,
            lookY: 0.08,
            bgParallaxZ: -0.3,
            fgParallaxZ: 0.2,
            ringSpinBoost: 0.5,
            particleDepthShift: 0.2,
            duration: P.scene1End,
          },
          0
        );

        // Transition 01
        const t1 = P.t1End - P.scene1End;
        tl.to(
          layer(1),
          { ...poseVars(L1.leave), ease: 'power2.in', duration: t1 },
          P.scene1End
        )
          .to(layer(1), { opacity: 0, ease: 'none', duration: t1 * 0.6 }, P.scene1End + t1 * 0.4)
          .to(glow(1), { opacity: 0, duration: t1 * 0.5 }, P.scene1End)
          .to(layer(2), { opacity: 1, ease: 'none', duration: t1 * 0.6 }, P.scene1End)
          .to(layer(2), { ...poseVars(L2.rest), ease: 'power2.out', duration: t1 }, P.scene1End)
          .to(glow(2), { opacity: 0.45, duration: t1 }, P.scene1End)
          .to(
            state,
            {
              camZ: 5.6,
              camY: 0.12,
              lookY: 0.12,
              ringOffsetX: state.ringOffsetX * 0.96,
              ringSpinBoost: 0.9,
              ringTiltX: 0.18,
              ringTiltY: -0.22,
              bgParallaxZ: -0.7,
              fgParallaxZ: 0.45,
              limeRimIntensity: 1.25,
              mistOpacity: 0.76,
              particleDepthShift: 0.45,
              duration: t1,
            },
            P.scene1End
          )
          .to(
            '[data-hero-secondary]',
            { y: -22, opacity: 0, duration: t1 * 0.8 },
            P.scene1End
          )
          .to(
            '[data-hero-primary]',
            { x: -16, y: -8, opacity: 0.45, duration: t1 },
            P.scene1End
          );

        // Scene 02
        tl.to(layer(2), { ...poseVars(L2.holdEnd), duration: P.scene2End - P.t1End }, P.t1End)
          .to(
            state,
            {
              camZ: 5.25,
              camY: 0.16,
              lookY: 0.16,
              ringSpinBoost: 1.3,
              bgParallaxZ: -1.1,
              fgParallaxZ: 0.75,
              particleDepthShift: 0.75,
              mistOpacity: 0.84,
              duration: P.scene2End - P.t1End,
            },
            P.t1End
          )
          .to(bgGlowRef.current, { opacity: 0.95, duration: P.scene2End - P.t1End }, P.t1End);

        // Transition 02
        const t2 = P.t2End - P.scene2End;
        tl.to(layer(2), { ...poseVars(L2.leave), ease: 'power2.in', duration: t2 }, P.scene2End)
          .to(layer(2), { opacity: 0, ease: 'none', duration: t2 * 0.6 }, P.scene2End + t2 * 0.4)
          .to(glow(2), { opacity: 0, duration: t2 * 0.5 }, P.scene2End)
          .to(layer(3), { opacity: 1, ease: 'none', duration: t2 * 0.6 }, P.scene2End)
          .to(layer(3), { ...poseVars(L3.rest), ease: 'power2.out', duration: t2 }, P.scene2End)
          .to(glow(3), { opacity: 0.7, duration: t2 }, P.scene2End)
          .to(
            state,
            {
              camZ: 4.9,
              camY: 0.34,
              lookY: 0.32,
              ringSpinBoost: 1.7,
              ringTiltX: -0.1,
              ringTiltY: 0.22,
              bgParallaxZ: -1.7,
              fgParallaxZ: 1.1,
              limeRimIntensity: 1.7,
              mistOpacity: 0.95,
              particleDepthShift: 1.1,
              duration: t2,
            },
            P.scene2End
          )
          .to('[data-hero-primary]', { x: -30, y: -14, opacity: 0.1, duration: t2 }, P.scene2End)
          .to('[data-hero-dock]', { y: 18, opacity: 0, duration: t2 }, P.scene2End);

        // Scene 03 — Helmet close-up
        const s3 = P.scene3End - P.t2End;
        const l3Boost = tier === 'desktop' ? 1.16 : tier === 'tablet' ? 1.1 : 1.05;
        tl.to(
          layer(3),
          { ...poseVars(L3.holdEnd), scale: L3.holdEnd.s * l3Boost, duration: s3 },
          P.t2End
        )
          .to(glow(3), { opacity: 1, duration: s3 }, P.t2End)
          .to(
            state,
            {
              camZ: 4.55,
              camY: 0.46,
              lookY: 0.44,
              ringOffsetX: state.ringOffsetX * (tier === 'desktop' ? 0.88 : 1),
              ringSpinBoost: 2.2,
              ringTiltX: -0.18,
              ringTiltY: 0.4,
              bgParallaxZ: -2.2,
              fgParallaxZ: 1.4,
              limeRimIntensity: 1.9,
              mistOpacity: 1,
              particleDepthShift: 1.5,
              duration: s3,
            },
            P.t2End
          );

        // Scene 04 exit
        const s4 = P.exitEnd - P.scene3End;
        tl.to(layer(3), { ...poseVars(L3.leave), ease: 'power1.in', duration: s4 }, P.scene3End)
          .to(layer(3), { opacity: 0, ease: 'power1.in', duration: s4 * 0.85 }, P.scene3End)
          .to(glow(3), { opacity: 0, duration: s4 * 0.6 }, P.scene3End)
          .to(
            state,
            {
              camX: 0.2,
              camY: 1.3,
              camZ: 5.6,
              lookY: 1.2,
              ringOffsetY: state.ringOffsetY + 1.2,
              ringSpinBoost: 0.9,
              envOpacity: 0,
              limeRimIntensity: 0.15,
              mistOpacity: 0,
              particleDepthShift: 2.2,
              duration: s4,
            },
            P.scene3End
          )
          .to(bgGlowRef.current, { opacity: 0, duration: s4 }, P.scene3End)
          .to('[data-hero-primary]', { opacity: 0, y: -40, duration: s4 * 0.7 }, P.scene3End);

        tl.set({}, {}, 1);
        sync(0);
        return () => {
          Object.assign(scrollState, createDefaultHeroScrollState(tier));
        };
      };

      mm!.add('(min-width: 1024px)', () => build('desktop'));
      mm!.add('(min-width: 768px) and (max-width: 1023px)', () => build('tablet'));
      mm!.add('(max-width: 767px)', () => build('mobile'));

    }, section);

    refreshScrollTriggers();

    return () => {
      mm?.revert();
      ctx.revert();
      Object.assign(scrollState, createDefaultHeroScrollState());
      refreshScrollTriggers();
    };
  }, [prefersReducedMotion, refreshScrollTriggers]);

  useEffect(() => {
    if (!theaterOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTheater();
    };
    window.addEventListener('keydown', onKeyDown);

    if (!prefersReducedMotion && theaterDialogRef.current) {
      gsap.fromTo(
        theaterDialogRef.current,
        { opacity: 0, scale: 0.96, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'power3.out' }
      );
    }

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [theaterOpen, closeTheater, prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-scene="01"
      className="relative w-full bg-[#09090D]"
    >
      {/* CUSTOM CURSOR YAHAN ADD KAREIN */}
      <KazeCursor />

      <div
        ref={trackRef}
        data-hero-track
        className={
          prefersReducedMotion ? 'relative' : 'relative h-[340svh] md:h-[380svh] lg:h-[400svh]'
        }
      >
        <div
          data-hero-stage
          className={`${
            prefersReducedMotion ? 'relative min-h-[620px]' : 'sticky top-16'
          } h-[calc(100svh-4rem)] w-full overflow-hidden flex flex-col lg:block`}
        >
          {/* ... (baaki ka pura JSX bilkul same rahega jo aapne diya tha) ... */}

          <div
            ref={bgGlowRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] max-w-full h-[540px] opacity-65 z-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 44%, rgba(196, 255, 0, 0.1), rgba(217, 27, 66, 0.04) 48%, transparent 72%)',
            }}
          />

          <div className="hero-stage absolute inset-0 z-0">
            <KazeHeroCanvas
              isPlaying={isPlaying}
              scrollStateRef={scrollStateRef}
              invalidateFnRef={invalidateFnRef}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[35%] bg-gradient-to-b from-[#09090D]/90 via-[#09090D]/40 to-transparent z-[4]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-[#09090D]/90 via-[#09090D]/40 to-transparent z-[4]"
          />

          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-0 z-[4]"
            style={{
              background:
                'radial-gradient(ellipse 40% 65% at 50% 50%, rgba(0,0,0,0.85) 0%, rgba(9,9,13,0.5) 45%, transparent 75%)',
            }}
          />

          <div className="relative z-[5] order-2 flex-1 min-h-0 pointer-events-none lg:absolute lg:inset-0 lg:order-none">
            <KazeCharacterLayers
              className="
                aspect-[2/3]
                top-1 bottom-[64px] left-1/2 -translate-x-1/2
                md:bottom-[72px] md:left-auto md:right-[6%] md:translate-x-0
                lg:top-auto lg:bottom-[10%] lg:h-[80%] lg:left-1/2 lg:-translate-x-1/2 lg:right-auto
                xl:bottom-[8%] xl:h-[84%]
              "
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090D] to-transparent z-[7]"
          />

          {!isPlaying && (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label="Resume live broadcast preview"
              className="absolute inset-0 z-[25] flex items-center justify-center bg-surface-container-lowest/45 cursor-pointer"
            >
              <span className="w-16 h-16 rounded-[2px] bg-primary text-on-primary flex items-center justify-center shadow-lg transition-transform duration-150 hover:scale-105">
                <Play className="w-7 h-7 fill-current" />
              </span>
            </button>
          )}

          <div className="relative order-1 shrink-0 z-10 pointer-events-none lg:absolute lg:inset-0">
            <div className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none">
              <div data-hero-primary className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                <h1 className="hero-stagger absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[18vw] xl:text-[22vw] font-extrabold uppercase leading-none tracking-[-2.5px] text-white/[0.04] select-none pointer-events-none whitespace-nowrap">
                  KAZE
                </h1>
              </div>

              <div data-hero-primary className="absolute inset-0 w-full h-full z-20 pointer-events-none">
              </div>

              <div data-hero-secondary className="absolute inset-0 w-full h-full z-20 pointer-events-none">
                <div className="absolute left-[4%] xl:left-[8%] top-1/2 -translate-y-1/2 max-w-[240px] xl:max-w-[280px] pointer-events-auto">
                  <div className="hero-stagger flex flex-col gap-3">
                    <p className="font-body text-sm xl:text-base leading-[24px] xl:leading-[26px] text-on-surface-variant text-left">
                      Fastest entry in EU. Climbing Predator &amp; Radiant live every night from Berlin—zero hesitation, zero downtime.
                    </p>
                    <div className="h-px w-full bg-gradient-to-l from-primary/50 to-transparent" />
                  </div>

                  <div className=" mt-6">
                    <div className="hero-stagger flex items-center gap-4">
                      <button
                        type="button"
                        onClick={openTheater}
                        className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-6 py-3.5 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] transition-all duration-150 hover:bg-on-primary-container hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_20px_rgba(196,255,0,0.2)]"
                      >
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span>Watch Live</span>
                      </button>
                      <a
                        href="#schedule"
                        className="inline-flex items-center justify-center gap-2 bg-[#09090D]/80 backdrop-blur-md text-on-surface border border-white/20 px-6 py-3.5 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] transition-all duration-150 hover:border-primary hover:text-primary hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 whitespace-nowrap shrink-0"
                      >
                        <span>See The Schedule</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="absolute right-[4%] xl:right-[8%] top-1/2 -translate-y-1/2 pointer-events-auto">
                  <div className="hero-stagger flex flex-col gap-4 xl:gap-6">
                    {HERO_STATS.map((stat) => (
                      <div key={stat.label} className="flex flex-col gap-1 items-start text-left">
                        <span className="font-label text-[10px] xl:text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                          {stat.label}
                        </span>
                        <span className={`font-headline text-lg xl:text-2xl font-bold uppercase tracking-[-0.25px] tabular-nums ${stat.accent ? 'text-primary' : 'text-on-surface'}`}>
                          {stat.value}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="h-px w-full bg-gradient-to-r from-primary/50 to-transparent mt-4" />
                </div>
              </div>
            </div>

            <div className="flex lg:hidden flex-col items-center pt-5 sm:pt-8 px-6 text-center w-full h-full justify-center">
              <div className="w-full flex flex-col items-center gap-4 sm:gap-6 pointer-events-auto">
                <div data-hero-primary className="flex flex-col items-center gap-4 sm:gap-6">
                  <div className="hero-stagger flex items-center justify-center gap-2 font-label text-xs font-medium uppercase tracking-[1px]">
                    <span className="text-primary">01 · Apex &amp; Valorant Pro</span>
                    <span className="text-on-surface-variant" aria-hidden="true">·</span>
                    <span className="text-on-surface-variant">Challenger EU</span>
                  </div>

                  <h1 className="hero-stagger font-display text-[56px] sm:text-[72px] font-extrabold uppercase leading-[0.95] tracking-[-2.5px] text-on-surface text-balance">
                    KAZE
                  </h1>

                  <div className="hero-stagger flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={openTheater}
                      className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-4 sm:px-6 py-3.5 sm:py-4 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] transition-all duration-150 hover:bg-on-primary-container hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Watch Live</span>
                    </button>
                    <a
                      href="#schedule"
                      className="inline-flex items-center justify-center gap-2 bg-secondary text-on-secondary border border-outline-variant px-4 sm:px-6 py-3.5 sm:py-4 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] transition-all duration-150 hover:border-primary hover:text-primary hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 whitespace-nowrap shrink-0"
                    >
                      <span>See The Schedule</span>
                    </a>
                  </div>
                </div>

                <div data-hero-secondary className="flex flex-col items-center gap-4 sm:gap-6">
                  <p className="hero-stagger font-body text-base sm:text-lg leading-[24px] sm:leading-[28px] text-on-surface-variant max-w-prose mx-auto text-pretty">
                    Fastest entry in EU. Climbing Predator &amp; Radiant live every night from
                    Berlin—zero hesitation, zero downtime.
                  </p>

                  <div className="hero-stagger grid grid-cols-3 gap-4 pt-4 sm:pt-5 border-t border-outline-variant w-full max-w-md mx-auto">
                    {HERO_STATS.map((stat) => (
                      <div key={stat.label} className="flex flex-col items-center gap-1 text-center">
                        <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                          {stat.label}
                        </span>
                        <span
                          className={`font-headline text-xl font-bold uppercase tracking-[-0.25px] tabular-nums ${
                            stat.accent ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {stat.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            data-hero-dock
            className="absolute bottom-3 lg:bottom-5 inset-x-0 z-20 pointer-events-none"
          >
            <div className="max-w-[1360px] mx-auto px-6 w-full">
              <div className="pointer-events-auto w-full lg:max-w-2xl lg:mx-auto bg-[#101118]/95 border border-outline-variant rounded-[2px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xl backdrop-blur-md">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 bg-live-crimson text-on-live-crimson px-2 py-0.5 rounded-[2px] font-label text-[11px] font-medium uppercase tracking-[1px] shrink-0"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-on-live-crimson" aria-hidden="true" />
                    <span>{isPlaying ? 'Live' : 'Paused'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-label text-xs font-medium tabular-nums text-on-surface shrink-0">
                    <Eye className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    16,420
                  </span>
                  <span className="hidden sm:inline font-body text-xs text-on-surface-variant truncate">
                    Ranked · Predator #19 EU
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause stream preview' : 'Play stream preview'}
                    className="text-on-surface hover:text-primary transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Unmute stream audio' : 'Mute stream audio'}
                    className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-primary" />}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setQuality((q) => (q === '1080P · 60FPS' ? '720P · 60FPS' : '1080P · 60FPS'))
                    }
                    aria-label="Toggle stream quality"
                    className="font-label text-[11px] text-on-surface-variant hover:text-primary uppercase tabular-nums transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {quality}
                  </button>

                  <button
                    type="button"
                    onClick={openTheater}
                    aria-label="Open broadcast theater mode"
                    className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {theaterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="KAZE Live Broadcast Theater"
          className="fixed inset-0 z-50 bg-[#09090D]/95 flex items-center justify-center p-4 sm:p-8"
          onClick={closeTheater}
        >
          <div
            ref={theaterDialogRef}
            className="w-full max-w-5xl bg-surface-container border border-outline-variant rounded-[2px] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-outline-variant bg-surface-container-lowest">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 bg-live-crimson text-on-live-crimson px-2 py-0.5 rounded-[2px] font-label text-xs font-medium uppercase tracking-[1px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-on-live-crimson" />
                  Live
                </span>
                <span className="font-headline text-sm sm:text-base font-bold uppercase text-on-surface">
                  KAZE · Berlin Broadcast Theater
                </span>
                <span className="hidden sm:inline font-label text-xs text-on-surface-variant tabular-nums">
                  16,420 viewers · {quality}
                </span>
              </div>
              <button
                type="button"
                onClick={closeTheater}
                aria-label="Close theater mode"
                className="w-8 h-8 flex items-center justify-center bg-surface-container border border-outline-variant rounded-[2px] text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video bg-surface-container-lowest">
              <Image
                src={HERO_MASCOT_IMAGE}
                alt="KAZE live stream broadcast frame"
                fill
                sizes="(max-width: 1280px) 100vw, 1024px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="font-label text-xs uppercase tracking-[1px] text-primary block mb-1">
                    Apex Legends · Predator Lobby #19 EU
                  </span>
                  <p className="font-headline text-lg sm:text-xl font-bold text-on-surface">
                    Predator climb — pushing Top 10 EU with full comms tonight
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="inline-flex items-center gap-2 bg-surface-container/90 border border-outline-variant px-3 py-2 rounded-[2px] font-label text-xs uppercase text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-4 h-4" />
                        <span>Muted</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-primary" />
                        <span>Audio On</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-surface-container-low border-t border-outline-variant flex flex-wrap items-center justify-between gap-4 font-label text-xs text-on-surface-variant">
              <span>Server: Frankfurt EU-Central · 14ms Ping</span>
              <span>Match Streak: 11 Wins · 2.14 Ranked K/D</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}