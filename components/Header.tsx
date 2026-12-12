'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS, type NavSectionId } from '@/lib/kaze-data';
import { useKazeUI } from '@/components/KazeUIProvider';

export default function Header() {
  const { activeSection, setActiveSection, watchLive } = useKazeUI();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: NavSectionId) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#09090D]/95 border-b border-outline-variant">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Lockup */}
        <a
          href="#hero"
          className="flex items-center gap-2 whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-150 group-hover:scale-105"
          >
            <polygon points="3,6 29,6 24,13 10,13" fill="#C4FF00" />
            <polygon points="8,16 26,16 19,26 12,26" fill="#F4F4F8" />
            <polygon points="3,16 6,16 10,26 6,26" fill="#C4FF00" />
          </svg>
          <span className="font-display text-xl font-extrabold uppercase tracking-tight text-on-surface whitespace-nowrap shrink-0">
            KAZE
          </span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => handleNavClick(link.id)}
                className={`font-label text-xs font-medium uppercase tracking-[1px] pb-1 border-b transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                  isActive
                    ? 'text-primary border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-primary'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={watchLive}
            className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-[2px] font-label text-[13px] font-semibold uppercase tracking-[1.2px] transition-colors duration-150 hover:bg-on-primary-container focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span
              className="w-2 h-2 rounded-full bg-live-crimson shrink-0"
              aria-hidden="true"
            />
            <span>Watch Live</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 bg-surface-container border border-outline-variant rounded-[2px] text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-outline-variant bg-surface-container-low px-6 py-4 flex flex-col gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => handleNavClick(link.id)}
                className={`font-label text-xs uppercase tracking-[1px] py-2.5 px-3 rounded-[2px] transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
