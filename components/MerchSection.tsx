'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X, Check, Bell } from 'lucide-react';
import { MERCH_ITEMS, type MerchItem } from '@/lib/kaze-data';
import { useLocalStorageList } from '@/lib/use-local-storage-list';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';
import ScrollReveal from '@/components/animations/ScrollReveal';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const RESERVED_KEY = 'kaze_drop04_reserved';

export default function MerchSection() {
  const { prefersReducedMotion } = useKazeAnimation();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const modalBackdropRef = useRef<HTMLDivElement | null>(null);

  const [selectedItem, setSelectedItem] = useState<MerchItem | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [reservedIds, toggleReservedId] = useLocalStorageList(RESERVED_KEY);

  // Staggered product reveal
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.merch-card', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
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
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.merch-card'));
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
            rotateY: px * 7,
            rotateX: -py * 6,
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

  const closeMerchModal = () => {
    if (prefersReducedMotion || !modalCardRef.current || !modalBackdropRef.current) {
      setSelectedItem(null);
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
      onComplete: () => setSelectedItem(null),
    });
  };

  useEffect(() => {
    if (!selectedItem) return;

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
      if (e.key === 'Escape') closeMerchModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedItem, prefersReducedMotion]);

  const openModal = (item: MerchItem) => {
    setSelectedItem(item);
    setSelectedSize(item.sizes[0] ?? '');
  };

  const handleReserve = (item: MerchItem) => {
    const key = `${item.id}:${selectedSize}`;
    if (!reservedIds.includes(key)) {
      toggleReservedId(key);
    }
  };

  const isReserved = selectedItem
    ? reservedIds.includes(`${selectedItem.id}:${selectedSize}`)
    : false;

  return (
    <section
      id="merch"
      className="relative max-w-[1360px] mx-auto px-6 py-24 border-b border-outline-variant"
    >
      <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span
            aria-hidden="true"
            className="font-display text-[64px] sm:text-[96px] font-extrabold text-surface-container-high select-none leading-none block mb-1"
          >
            06
          </span>
          <span className="font-label text-[13px] font-semibold uppercase tracking-[1.2px] text-primary block mb-1">
            06 · Brand Collection
          </span>
          <h2 className="font-headline text-[32px] sm:text-[44px] font-extrabold uppercase leading-[1.08] tracking-[-1px] text-on-surface text-balance">
            Wear The <span className="text-primary">Signal</span>
          </h2>
        </div>
        <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
          Lookbook Showcase · Limited Drop 04
        </span>
      </ScrollReveal>

      <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {MERCH_ITEMS.map((item) => (
          <article
            key={item.id}
            onClick={() => openModal(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(item);
              }
            }}
            className="merch-card group bg-surface-container border border-outline-variant rounded-[2px] overflow-hidden flex flex-col justify-between h-full transition-colors duration-150 hover:border-primary hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
          >
            <div>
              <div className="relative aspect-[4/3] bg-surface-container-highest overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 430px"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex flex-col gap-1">
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-primary">
                  {item.tag}
                </span>
                <h3 className="font-title text-xl font-bold uppercase tracking-[-0.25px] text-on-surface">
                  {item.name}
                </h3>
                <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-outline-variant flex items-center justify-between">
              <span className="font-label text-xl font-semibold text-on-surface tabular-nums">
                {item.price}
              </span>
              <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                {item.sizingLabel}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Merch Lookbook Quick-View Modal */}
      {selectedItem && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.name}
          className="fixed inset-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={closeMerchModal}
        >
          <div
            ref={modalCardRef}
            className="w-full max-w-3xl bg-surface-container border border-outline-variant rounded-[2px] overflow-hidden grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-6 relative aspect-[4/3] md:aspect-auto bg-surface-container-highest">
              <Image
                src={selectedItem.image}
                alt={selectedItem.alt}
                fill
                sizes="(max-width: 768px) 100vw, 380px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>

            <div className="md:col-span-6 p-6 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className="font-label text-xs font-medium uppercase tracking-[1px] text-primary">
                    {selectedItem.tag}
                  </span>
                  <button
                    type="button"
                    onClick={closeMerchModal}
                    aria-label="Close product lookbook"
                    className="w-8 h-8 flex items-center justify-center bg-surface-container-low border border-outline-variant rounded-[2px] text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-headline text-2xl font-bold uppercase text-on-surface mt-2">
                  {selectedItem.name}
                </h3>
                <p className="font-label text-xl font-semibold text-primary tabular-nums mt-1">
                  {selectedItem.price}
                </p>
                <p className="font-body text-[15px] leading-[24px] text-on-surface-variant mt-3">
                  {selectedItem.description}
                </p>

                <ul className="mt-4 pt-4 border-t border-outline-variant flex flex-col gap-1.5 font-body text-sm text-on-surface-variant">
                  {selectedItem.details.map((detail) => (
                    <li key={detail} className="flex items-center gap-2">
                      <span className="text-primary" aria-hidden="true">
                        ·
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-xs uppercase tracking-[1px] text-on-surface-variant">
                    Select Size
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.sizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-3 py-1.5 rounded-[2px] font-label text-xs uppercase border transition-colors cursor-pointer ${
                            active
                              ? 'bg-primary text-on-primary border-primary font-semibold'
                              : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleReserve(selectedItem)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] transition-colors cursor-pointer ${
                    isReserved
                      ? 'bg-primary/15 text-primary border border-primary/40'
                      : 'bg-primary text-on-primary hover:bg-on-primary-container'
                  }`}
                >
                  {isReserved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Drop Alert Saved ({selectedSize})</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" />
                      <span>Notify on Drop 04 Restock</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
