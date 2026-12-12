'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function KazeCursor() {
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Mobile/Touch devices par cursor disable kar dein
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const dot = cursorDotRef.current;
    const ring = cursorRingRef.current;
    if (!dot || !ring) return;

    // GSAP quickTo for smooth, high-performance tracking
    const xToDot = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3' });
    const yToDot = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3' });
    
    const xToRing = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3' });
    const yToRing = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3' });

    const onMouseMove = (e: MouseEvent) => {
      xToDot(e.clientX);
      yToDot(e.clientY);
      xToRing(e.clientX);
      yToRing(e.clientY);
    };

    window.addEventListener('mousemove', onMouseMove);

    // Hover Effects
    const handleMouseEnter = () => {
      gsap.to(ring, {
        scale: 1.8,
        borderColor: '#C4FF00', // Theme Primary
        backgroundColor: 'rgba(196, 255, 0, 0.15)',
        duration: 0.3,
        ease: 'back.out(1.5)',
      });
      gsap.to(dot, { scale: 0, duration: 0.2 });
    };

    const handleMouseLeave = () => {
      gsap.to(ring, {
        scale: 1,
        borderColor: 'rgba(196, 255, 0, 0.4)', // Theme Primary (faded)
        backgroundColor: 'transparent',
        duration: 0.3,
        ease: 'power2.out',
      });
      gsap.to(dot, { scale: 1, duration: 0.2 });
    };

    // Interactive elements par hover detect karein
    const addHoverListeners = () => {
      const interactiveElements = document.querySelectorAll('a, button, [data-cursor="hover"]');
      interactiveElements.forEach((el) => {
        el.addEventListener('mouseenter', handleMouseEnter);
        el.addEventListener('mouseleave', handleMouseLeave);
      });
    };

    // Initial setup aur DOM changes detect karne ke liye MutationObserver
    addHoverListeners();
    const observer = new MutationObserver(addHoverListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    // Body se default cursor hide karein
    document.body.style.cursor = 'none';

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      observer.disconnect();
      document.body.style.cursor = 'auto';
      const interactiveElements = document.querySelectorAll('a, button, [data-cursor="hover"]');
      interactiveElements.forEach((el) => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  return (
    <div className="hidden lg:block pointer-events-none">
      {/* Inner Dot */}
      <div
        ref={cursorDotRef}
        className="fixed top-0 left-0 w-2 h-2 bg-primary rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2"
        style={{ willChange: 'transform' }}
      />
      {/* Outer Ring */}
      <div
        ref={cursorRingRef}
        className="fixed top-0 left-0 w-10 h-10 border border-primary/40 rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2"
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}