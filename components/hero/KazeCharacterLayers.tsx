'use client';

import Image from 'next/image';
import { CHARACTER_LAYERS } from '@/components/hero/heroSequenceConfig';

/**
 * Three absolutely-positioned, same-box transparent PNG layers.
 *
 * Opacity / scale / x / y / transform-origin of every `[data-char-layer]` is
 * owned exclusively by the hero's GSAP master timeline — there are no CSS
 * transitions or Tailwind transform utilities on these elements. The wrapper
 * is decorative-as-one-image for assistive tech.
 */
export default function KazeCharacterLayers({ className = '' }: { className?: string }) {
  return (
    <div
      data-char-stage
      role="img"
      aria-label="KAZE, armored tactical operator"
      className={`pointer-events-none absolute ${className}`}
    >
      {CHARACTER_LAYERS.map((layer) => (
        <div
          key={layer.id}
          data-char-layer={layer.id}
          className={`absolute inset-0 ${layer.id === 1 ? 'opacity-100' : 'opacity-0'}`}
          style={{
            transformOrigin: layer.origin,
            zIndex: layer.id,
            willChange: 'transform, opacity',
          }}
        >
          <Image
            src={layer.src}
            alt=""
            aria-hidden="true"
            fill
            unoptimized
            priority={layer.id === 1}
            loading={layer.id === 1 ? undefined : 'eager'}
            sizes="(max-width: 1024px) 60vw, 40vw"
            draggable={false}
            className="select-none object-contain object-center"
          />
          {/* Acid-lime visor bloom, aligned per layer, driven by the master timeline */}
          <span
            data-char-glow={layer.id}
            aria-hidden="true"
            className="absolute rounded-full opacity-0 mix-blend-screen"
            style={{
              left: `${layer.visor.x - layer.visor.w / 2}%`,
              top: `${layer.visor.y - layer.visor.h / 2}%`,
              width: `${layer.visor.w}%`,
              height: `${layer.visor.h}%`,
              background:
                'radial-gradient(ellipse at center, rgba(216,255,123,0.85) 0%, rgba(196,255,0,0.35) 42%, rgba(196,255,0,0) 72%)',
              filter: 'blur(6px)',
            }}
          />
        </div>
      ))}
    </div>
  );
}
