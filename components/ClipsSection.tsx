'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Pause, X, Share2, Check, Crosshair, Activity } from 'lucide-react';
import { CLIPS, type ClipItem } from '@/lib/kaze-data';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';
import ScrollReveal from '@/components/animations/ScrollReveal';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function TacticalHudPreview({ variant }: { variant: 'scrim-push' | 'kraber-flick' }) {
  if (variant === 'scrim-push') {
    return (
      <div className="relative w-full h-full bg-[#07080C] overflow-hidden select-none">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #262836 1px, transparent 1px), linear-gradient(to bottom, #262836 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#060609] via-transparent to-primary/10" />

        <div className="absolute top-3 inset-x-3 flex items-center justify-between font-label text-[11px] uppercase tracking-[1px]">
          <div className="flex items-center gap-2 bg-surface-container-lowest/90 border border-outline-variant px-2.5 py-1 rounded-[2px]">
            <span className="text-primary font-semibold">KAZE</span>
            <span className="text-on-surface tabular-nums font-bold">11</span>
            <span className="text-on-surface-variant">:</span>
            <span className="text-live-crimson tabular-nums font-bold">12</span>
            <span className="text-on-surface-variant">OPP</span>
          </div>
          <span className="bg-surface-container-lowest/90 border border-outline-variant px-2.5 py-1 rounded-[2px] text-on-surface-variant tabular-nums">
            SPLIT · MID EXEC
          </span>
        </div>

        <svg
          viewBox="0 0 400 220"
          className="w-full h-full opacity-90"
          aria-hidden="true"
        >
          <rect
            x="45"
            y="45"
            width="120"
            height="130"
            fill="none"
            stroke="#262836"
            strokeWidth="1.5"
          />
          <rect
            x="235"
            y="45"
            width="120"
            height="130"
            fill="none"
            stroke="#262836"
            strokeWidth="1.5"
          />
          <line
            x1="165"
            y1="110"
            x2="235"
            y2="110"
            stroke="#5C6075"
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />
          <path
            d="M 85 155 L 155 110 L 245 110 L 305 75"
            fill="none"
            stroke="#C4FF00"
            strokeWidth="2.5"
          />
          <circle cx="85" cy="155" r="5" fill="#C4FF00" />
          <circle cx="305" cy="75" r="7" fill="none" stroke="#D91B42" strokeWidth="2" />
          <circle cx="305" cy="75" r="2.5" fill="#D91B42" />
          <circle cx="280" cy="145" r="4" fill="#D91B42" opacity="0.7" />
        </svg>

        <div className="absolute bottom-3 left-3 flex flex-col gap-1 font-label text-[10px] uppercase tracking-[0.8px]">
          <div className="bg-surface-container-lowest/90 border border-primary/40 px-2 py-0.5 rounded-[2px] text-primary">
            KAZE ▸ VANDAL HS ▸ ENTRY
          </div>
          <div className="bg-surface-container-lowest/90 border border-primary/40 px-2 py-0.5 rounded-[2px] text-on-surface">
            KAZE ▸ VANDAL ▸ CLUTCH 2K
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#07080C] overflow-hidden select-none">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(#5C6075 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-live-crimson/10" />

      <div className="absolute top-3 inset-x-3 flex items-center justify-between font-label text-[11px] uppercase tracking-[1px]">
        <span className="bg-surface-container-lowest/90 border border-primary/40 text-primary px-2.5 py-1 rounded-[2px]">
          THERMAL OPTIC · 6X
        </span>
        <span className="bg-surface-container-lowest/90 border border-outline-variant text-on-surface-variant px-2.5 py-1 rounded-[2px] tabular-nums">
          DIST 142M · 0.18S FLICK
        </span>
      </div>

      <svg viewBox="0 0 400 220" className="w-full h-full" aria-hidden="true">
        <circle cx="200" cy="110" r="66" fill="none" stroke="#262836" strokeWidth="1.5" />
        <circle
          cx="200"
          cy="110"
          r="38"
          fill="none"
          stroke="#C4FF00"
          strokeWidth="1"
          strokeDasharray="6 4"
          opacity="0.7"
        />
        <line x1="90" y1="110" x2="176" y2="110" stroke="#A0A3B5" strokeWidth="1" />
        <line x1="224" y1="110" x2="310" y2="110" stroke="#A0A3B5" strokeWidth="1" />
        <line x1="200" y1="26" x2="200" y2="86" stroke="#A0A3B5" strokeWidth="1" />
        <line x1="200" y1="134" x2="200" y2="194" stroke="#A0A3B5" strokeWidth="1" />
        <line
          x1="145"
          y1="142"
          x2="200"
          y2="110"
          stroke="#C4FF00"
          strokeWidth="2"
          strokeDasharray="3 3"
        />
        <circle cx="200" cy="110" r="3" fill="#D91B42" />
      </svg>

      <div className="absolute bottom-3 left-3 flex items-center gap-2 font-label text-[10px] uppercase tracking-[0.8px]">
        <span className="bg-live-crimson text-on-live-crimson px-2 py-0.5 rounded-[2px] font-semibold">
          HEADSHOT 210
        </span>
        <span className="bg-surface-container-lowest/90 border border-outline-variant text-on-surface px-2 py-0.5 rounded-[2px]">
          KRABER .50-CAL
        </span>
      </div>
    </div>
  );
}

export default function ClipsSection() {
  const { prefersReducedMotion } = useKazeAnimation();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const modalBackdropRef = useRef<HTMLDivElement | null>(null);

  const [selectedClip, setSelectedClip] = useState<ClipItem | null>(null);
  const [modalPlaying, setModalPlaying] = useState(true);
  const [progress, setProgress] = useState(18);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // GSAP staggered card reveals
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.clip-card', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: grid,
          start: 'top 85%',
          once: true,
        },
      });
    }, gridRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Desktop-only subtle 3D tilt hover without quickTo context-revert warnings
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;
    const mq = window.matchMedia('(min-width: 1024px) and (hover: hover)');
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.clip-card'));
    const cleanups: Array<() => void> = [];

    const bind = () => {
      cleanups.forEach((fn) => fn());
      cleanups.length = 0;

      if (!mq.matches) {
        cards.forEach((card) => {
          gsap.killTweensOf(card);
          gsap.set(card, { clearProps: 'transform' });
        });
        return;
      }

      cards.forEach((card) => {
        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          gsap.to(card, {
            rotateY: px * 6,
            rotateX: -py * 5,
            transformPerspective: 950,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        };

        const onLeave = () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            transformPerspective: 950,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        };

        card.addEventListener('pointermove', onMove);
        card.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
          gsap.killTweensOf(card);
          gsap.set(card, { clearProps: 'transform' });
        });
      });
    };

    bind();
    mq.addEventListener('change', bind);
    return () => {
      mq.removeEventListener('change', bind);
      cleanups.forEach((fn) => fn());
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!selectedClip || !modalPlaying) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1.5));
    }, 250);
    return () => window.clearInterval(interval);
  }, [selectedClip, modalPlaying]);

  const closeClipModal = () => {
    if (prefersReducedMotion || !modalCardRef.current || !modalBackdropRef.current) {
      setSelectedClip(null);
      return;
    }

    gsap.to(modalCardRef.current, {
      opacity: 0,
      scale: 0.96,
      y: 10,
      duration: 0.18,
      ease: 'power2.in',
    });
    gsap.to(modalBackdropRef.current, {
      opacity: 0,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => setSelectedClip(null),
    });
  };

  useEffect(() => {
    if (!selectedClip) return;

    if (!prefersReducedMotion && modalCardRef.current && modalBackdropRef.current) {
      gsap.fromTo(
        modalBackdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: 'power2.out' }
      );
      gsap.fromTo(
        modalCardRef.current,
        { opacity: 0, scale: 0.96, y: 14 },
        { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'power3.out' }
      );
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeClipModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClip, prefersReducedMotion]);

  const openClip = (clip: ClipItem) => {
    setSelectedClip(clip);
    setModalPlaying(true);
    setProgress(12);
  };

  const handleCopyShare = (clip: ClipItem) => {
    const shareUrl = `${window.location.origin}/#clips?clip=${clip.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedId(clip.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section
      id="clips"
      className="relative max-w-[1360px] mx-auto px-6 py-24 border-b border-outline-variant"
    >
      <ScrollReveal className="mb-8">
        <span
          aria-hidden="true"
          className="font-display text-[64px] sm:text-[96px] font-extrabold text-surface-container-high select-none leading-none block mb-1"
        >
          03
        </span>
        <span className="font-label text-[13px] font-semibold uppercase tracking-[1.2px] text-primary block mb-1">
          03 · Clips &amp; Highlights
        </span>
        <h2 className="font-headline text-[32px] sm:text-[44px] font-extrabold uppercase leading-[1.08] tracking-[-1px] text-on-surface text-balance">
          The Clips That <span className="text-primary">Count</span>
        </h2>
      </ScrollReveal>

      {/* Asymmetric Editorial Video Grid */}
      <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {CLIPS.map((clip) => (
          <button
            key={clip.id}
            type="button"
            onClick={() => openClip(clip)}
            className={`clip-card ${clip.colSpanClass} text-left group bg-surface-container border border-outline-variant rounded-[2px] overflow-hidden flex flex-col transition-colors duration-150 hover:border-primary hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary cursor-pointer`}
          >
            <div className="relative aspect-video w-full overflow-hidden bg-surface-container-highest">
              {clip.image ? (
                <Image
                  src={clip.image}
                  alt={clip.alt}
                  fill
                  sizes={
                    clip.featured
                      ? '(max-width: 1024px) 100vw, 760px'
                      : '(max-width: 1024px) 100vw, 540px'
                  }
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <TacticalHudPreview variant={clip.hudVariant ?? 'scrim-push'} />
              )}

              <div className="absolute inset-0 bg-surface-container-lowest/35 flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity duration-150">
                <span
                  className={`rounded-[2px] flex items-center justify-center transition-colors duration-150 ${
                    clip.featured
                      ? 'w-14 h-14 bg-primary text-on-primary'
                      : 'w-12 h-12 bg-surface-container-lowest/90 border border-primary text-primary group-hover:bg-primary group-hover:text-on-primary'
                  }`}
                >
                  <Play className="w-6 h-6 fill-current" aria-hidden="true" />
                </span>
              </div>

              <span className="absolute bottom-3 right-3 bg-surface-container-lowest/90 text-on-surface px-2 py-1 rounded-[2px] font-label text-xs font-medium tabular-nums">
                {clip.duration}
              </span>
            </div>

            <div
              className={`${
                clip.compactPadding ? 'p-4' : 'p-6'
              } flex flex-col gap-1 w-full`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-primary">
                  {clip.category}
                </span>
                <span className="font-label text-xs font-medium text-on-surface-variant tabular-nums">
                  {clip.views}
                </span>
              </div>
              <h3 className="font-headline text-xl font-bold leading-[26px] tracking-[-0.25px] text-on-surface">
                {clip.title}
              </h3>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Clip Replay Modal */}
      {selectedClip && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-label={selectedClip.title}
          className="fixed inset-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={closeClipModal}
        >
          <div
            ref={modalCardRef}
            className="w-full max-w-4xl bg-surface-container border border-outline-variant rounded-[2px] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-outline-variant bg-surface-container-lowest">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-label text-xs uppercase tracking-[1px] text-primary shrink-0">
                  {selectedClip.gameTitle}
                </span>
                <span className="text-on-surface-variant" aria-hidden="true">
                  ·
                </span>
                <span className="font-body text-sm text-on-surface truncate">
                  {selectedClip.mapName}
                </span>
              </div>

              <button
                type="button"
                onClick={closeClipModal}
                aria-label="Close clip viewer"
                className="w-8 h-8 flex items-center justify-center bg-surface-container border border-outline-variant rounded-[2px] text-on-surface hover:border-primary hover:text-primary transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video Stage */}
            <div className="relative aspect-video bg-surface-container-lowest">
              {selectedClip.image ? (
                <Image
                  src={selectedClip.image}
                  alt={selectedClip.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              ) : (
                <TacticalHudPreview
                  variant={selectedClip.hudVariant ?? 'scrim-push'}
                />
              )}
              <div className="absolute top-3 left-3 bg-surface-container-lowest/90 border border-outline-variant px-2.5 py-1 rounded-[2px] font-label text-xs uppercase text-on-surface flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-primary" />
                <span>{modalPlaying ? 'Replay Active' : 'Paused'}</span>
              </div>
            </div>

            {/* Scrubber & Controls */}
            <div className="px-5 py-3 bg-surface-container-lowest border-t border-outline-variant flex items-center gap-4">
              <button
                type="button"
                onClick={() => setModalPlaying((p) => !p)}
                aria-label={modalPlaying ? 'Pause clip' : 'Play clip'}
                className="w-9 h-9 flex items-center justify-center bg-primary text-on-primary rounded-[2px] shrink-0 cursor-pointer"
              >
                {modalPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
              </button>

              <div className="flex-1 flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress)}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  aria-label="Clip playback timeline"
                  className="w-full accent-[#C4FF00] cursor-pointer"
                />
                <span className="font-label text-xs text-on-surface-variant tabular-nums shrink-0">
                  {selectedClip.duration}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleCopyShare(selectedClip)}
                className="inline-flex items-center gap-1.5 bg-surface-container border border-outline-variant px-3 py-1.5 rounded-[2px] font-label text-xs uppercase text-on-surface hover:border-primary hover:text-primary transition-colors shrink-0 cursor-pointer"
              >
                {copiedId === selectedClip.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-primary" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>

            {/* Clip Telemetry Breakdown */}
            <div className="p-5 bg-surface-container border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-headline text-xl font-bold text-on-surface">
                  {selectedClip.title}
                </h3>
                <p className="font-label text-xs uppercase text-on-surface-variant mt-1">
                  {selectedClip.category} · {selectedClip.views}
                </p>
              </div>

              <div className="grid grid-cols-4 gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-outline-variant">
                <div>
                  <span className="font-label text-[11px] uppercase text-on-surface-variant block">
                    Accuracy
                  </span>
                  <span className="font-headline text-sm font-bold text-primary tabular-nums">
                    {selectedClip.telemetry.accuracy}
                  </span>
                </div>
                <div>
                  <span className="font-label text-[11px] uppercase text-on-surface-variant block">
                    Damage
                  </span>
                  <span className="font-headline text-sm font-bold text-on-surface tabular-nums">
                    {selectedClip.telemetry.damage}
                  </span>
                </div>
                <div>
                  <span className="font-label text-[11px] uppercase text-on-surface-variant block">
                    TTK
                  </span>
                  <span className="font-headline text-sm font-bold text-on-surface tabular-nums">
                    {selectedClip.telemetry.ttk}
                  </span>
                </div>
                <div>
                  <span className="font-label text-[11px] uppercase text-on-surface-variant block">
                    Context
                  </span>
                  <span className="font-headline text-sm font-bold text-on-surface flex items-center gap-1">
                    <Crosshair className="w-3 h-3 text-primary shrink-0" />
                    <span className="truncate">{selectedClip.telemetry.roundOrRing}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
