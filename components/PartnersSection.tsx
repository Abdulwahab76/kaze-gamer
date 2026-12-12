'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Download, Check } from 'lucide-react';
import { AUDIENCE_METRICS, PARTNERSHIP_FORMATS } from '@/lib/kaze-data';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const MEDIA_KIT_TEXT = `KAZE ESPORTS — 2026 CREATOR MEDIA KIT
Location: Berlin, EU (DACH & Western Europe)
Primary Titles: Apex Legends (Predator #19 EU) · Valorant (Radiant)

AUDIENCE SNAPSHOT
- Followers: 192,000+
- Monthly Views: 2.4M
- Core Demographic: 84% Aged 18–34
- Regional Concentration: 68% EU Audience

BROADCAST SCHEDULE (CET)
- MON 19:00–23:00 | Apex Legends
- TUE 20:00–00:00 | Valorant
- THU 19:00–23:30 | Apex Legends
- FRI 20:00–02:00 | EU Scrims
- SAT 15:00–22:00 | Marathon & 1v1 Customs

PARTNERSHIP FORMATS
1. Live Integration — On-stream hardware placement, live shoutout, pinned chat command
2. Dedicated Reel — 60s scripted product showcase across YouTube Shorts & TikTok
3. Tournament Overlay — Co-branded HUD frame during EU Challenger & LAN broadcasts
4. Season Ambassador — 90-day exclusive partnership, creator code & event appearances

Direct Contact: partnerships@kaze.gg
`;

export default function PartnersSection() {
  const { prefersReducedMotion } = useKazeAnimation();
  const sectionRef = useRef<HTMLElement | null>(null);

  const [kitDownloaded, setKitDownloaded] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [format, setFormat] = useState('Live Integration');
  const [brief, setBrief] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.partner-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('.partner-format-card', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.partner-formats-grid',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('.partner-form-card', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        delay: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleDownloadKit = () => {
    try {
      const blob = new Blob([MEDIA_KIT_TEXT], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'KAZE-Media-Kit-2026.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback silent
    }
    setKitDownloaded(true);
    window.setTimeout(() => setKitDownloaded(false), 3000);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    if (!name.trim() || !trimmedEmail || !company.trim() || !brief.trim()) {
      setErrorMsg('Please complete all required inquiry fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <section
      ref={sectionRef}
      id="partners"
      className="relative max-w-[1360px] mx-auto px-6 py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Sponsorship & Media Kit */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="partner-reveal">
            <span
              aria-hidden="true"
              className="font-display text-[64px] sm:text-[96px] font-extrabold text-surface-container-high select-none leading-none block mb-1"
            >
              07
            </span>
            <span className="font-label text-[13px] font-semibold uppercase tracking-[1.2px] text-primary block mb-1">
              07 · Partners &amp; Contact
            </span>
            <h2 className="font-headline text-[32px] sm:text-[44px] font-extrabold uppercase leading-[1.08] tracking-[-1px] text-on-surface text-balance">
              Partner With <span className="text-primary">KAZE</span>
            </h2>
            <p className="font-body text-lg leading-[28px] text-on-surface-variant mt-2 max-w-prose">
              High-retention competitive FPS audience across DACH and Western
              Europe. Available for hardware launches, tournament overlays, and
              seasonal ambassadorships.
            </p>
          </div>

          {/* Audience Reach Strip */}
          <div className="partner-reveal grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-outline-variant">
            {AUDIENCE_METRICS.map((item) => (
              <div key={item.label}>
                <span
                  className={`font-headline text-[28px] font-bold leading-[34px] tracking-[-0.5px] tabular-nums block ${
                    item.accent ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  {item.value}
                </span>
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Partnership Formats */}
          <div className="partner-formats-grid grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PARTNERSHIP_FORMATS.map((fmt) => (
              <div
                key={fmt.title}
                className="partner-format-card bg-surface-container border border-outline-variant rounded-[2px] p-4 transition-colors duration-150 hover:border-primary/60"
              >
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-primary block mb-1">
                  {fmt.title}
                </span>
                <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                  {fmt.description}
                </p>
              </div>
            ))}
          </div>

          <div className="partner-reveal">
            <button
              type="button"
              onClick={handleDownloadKit}
              className="inline-flex items-center gap-2 bg-secondary text-on-secondary border border-outline-variant px-6 py-4 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] hover:border-primary hover:text-primary hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap cursor-pointer"
            >
              {kitDownloaded ? (
                <>
                  <Check className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span className="text-primary">Media Kit 2026 Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download Media Kit 2026</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Business Inquiry Form */}
        <div className="partner-form-card lg:col-span-6 bg-surface-container border border-outline-variant rounded-[2px] p-8 flex flex-col justify-between">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
            <div>
              <span className="font-label text-xs font-medium uppercase tracking-[1px] text-primary block mb-1">
                Direct Management
              </span>
              <h3 className="font-headline text-[28px] font-bold uppercase leading-[34px] tracking-[-0.5px] text-on-surface">
                Business Inquiry
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                  Your Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="Alex Mercer"
                  className="bg-surface-container-low border border-outline-variant rounded-[2px] px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-variant/60 transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                  Work Email
                </span>
                <input
                  type="email"
                  required
                  inputMode="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="partnerships@brand.gg"
                  className="bg-surface-container-low border border-outline-variant rounded-[2px] px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-variant/60 transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                Company / Brand
              </span>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Vortex Peripherals GmbH"
                className="bg-surface-container-low border border-outline-variant rounded-[2px] px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-variant/60 transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                Preferred Format
              </span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="bg-surface-container-low border border-outline-variant rounded-[2px] px-4 py-2.5 text-[15px] text-on-surface transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="Live Integration">Live Integration</option>
                <option value="Dedicated Reel">Dedicated Reel</option>
                <option value="Tournament Overlay">Tournament Overlay</option>
                <option value="Season Ambassador">Season Ambassador</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-medium uppercase tracking-[1px] text-on-surface-variant">
                Campaign Brief
              </span>
              <textarea
                rows={3}
                required
                value={brief}
                onChange={(e) => {
                  setBrief(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Timeline, deliverables, and campaign goals..."
                className="bg-surface-container-low border border-outline-variant rounded-[2px] px-4 py-2.5 text-[15px] text-on-surface placeholder:text-on-surface-variant/60 transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            {errorMsg && (
              <p role="alert" className="font-label text-xs text-error">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-8 py-4 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] transition-all duration-150 hover:bg-on-primary-container hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary whitespace-nowrap cursor-pointer"
              >
                <span>Send Inquiry</span>
              </button>

              {submitted && (
                <span
                  role="status"
                  className="font-label text-xs font-medium text-primary"
                >
                  Inquiry received — reply within 24h.
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
