'use client';

import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NAV_LINKS } from '@/lib/kaze-data';
import { useKazeUI } from '@/components/KazeUIProvider';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const SOCIAL_CHANNELS = [
  { code: 'TW', label: 'Twitch', handle: 'twitch.tv/kaze_eu' },
  { code: 'YT', label: 'YouTube', handle: 'youtube.com/@KAZE_EU' },
  { code: 'X', label: 'X', handle: '@KAZE_EU' },
  { code: 'DC', label: 'Discord', handle: 'discord.gg/kaze-eu' },
];

export default function Footer() {
  const { setActiveSection } = useKazeUI();
  const { prefersReducedMotion } = useKazeAnimation();
  const footerRef = useRef<HTMLElement | null>(null);
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.footer-inner', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 95%',
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleSocialClick = (code: string, handle: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(handle).catch(() => {});
    }
    setCopiedChannel(`${code}: ${handle}`);
    window.setTimeout(() => setCopiedChannel(null), 2400);
  };

  return (
    <footer
      ref={footerRef}
      className="border-t border-outline-variant bg-surface-container-lowest"
    >
      <div className="footer-inner max-w-[1360px] mx-auto px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <svg
              width="24"
              height="24"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <polygon points="3,6 29,6 24,13 10,13" fill="#C4FF00" />
              <polygon points="8,16 26,16 19,26 12,26" fill="#F4F4F8" />
              <polygon points="3,16 6,16 10,26 6,26" fill="#C4FF00" />
            </svg>
            <span className="font-display text-xl font-extrabold uppercase text-on-surface">
              KAZE
            </span>
          </div>
          <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
            © 2026 KAZE Esports · Berlin, EU. Fictional creator brand.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={() => setActiveSection(link.id)}
              className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col items-start md:items-end gap-1.5">
          <div className="flex items-center gap-2">
            {SOCIAL_CHANNELS.map((social) => (
              <button
                key={social.code}
                type="button"
                aria-label={`${social.label} (${social.handle})`}
                onClick={() => handleSocialClick(social.code, social.handle)}
                className="w-9 h-9 bg-surface-container border border-outline-variant rounded-[2px] flex items-center justify-center font-label text-xs font-medium text-on-surface hover:border-primary hover:text-primary hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
              >
                {social.code}
              </button>
            ))}
          </div>
          {copiedChannel && (
            <span
              role="status"
              className="font-label text-[11px] text-primary tabular-nums"
            >
              Copied {copiedChannel}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
