'use client';

import { useRef, useEffect, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  y?: number;
  duration?: number;
  delay?: number;
  staggerSelector?: string;
  stagger?: number;
  start?: string;
}

export default function ScrollReveal({
  children,
  className = '',
  y = 22,
  duration = 0.65,
  delay = 0,
  staggerSelector,
  stagger = 0.08,
  start = 'top 96%',
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = useKazeAnimation();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = staggerSelector
        ? el.querySelectorAll(staggerSelector)
        : [el];

      if (!targets || targets.length === 0) return;

      gsap.from(targets, {
        y,
        opacity: 0,
        duration,
        delay,
        stagger: staggerSelector ? stagger : 0,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start,
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, y, duration, delay, staggerSelector, stagger, start]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
