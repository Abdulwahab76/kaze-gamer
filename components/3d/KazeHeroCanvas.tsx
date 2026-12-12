'use client';

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  Suspense,
  type MutableRefObject,
} from 'react';
import dynamic from 'next/dynamic';
import { useKazeAnimation } from '@/components/animations/KazeAnimationProvider';
import type { CharacterSourceConfig, HeroScrollState } from '@/components/3d/KazeCharacterSlot';
import type { HeroTier } from '@/components/hero/heroSequenceConfig';

const KazeHeroScene = dynamic(
  () => import('@/components/3d/KazeHeroScene'),
  { ssr: false }
);

interface KazeHeroCanvasProps {
  isPlaying: boolean;
  scrollStateRef: MutableRefObject<HeroScrollState>;
  invalidateFnRef?: MutableRefObject<(() => void) | null>;
  characterSource?: CharacterSourceConfig;
}

function detectWebGLCapability(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export default function KazeHeroCanvas({
  isPlaying,
  scrollStateRef,
  invalidateFnRef,
  characterSource,
}: KazeHeroCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const { prefersReducedMotion } = useKazeAnimation();

  const [mounted, setMounted] = useState(false);
  const [webglState, setWebglState] = useState<{
    supported: boolean;
    isSoftwareGl: boolean;
  }>({ supported: true, isSoftwareGl: false });
  const [contextLost, setContextLost] = useState(false);
  const [tier, setTier] = useState<HeroTier>('desktop');
  const [isVisible, setIsVisible] = useState(true);

  // Client-only WebGL capability and viewport tier detection
  useEffect(() => {
    const cap = detectWebGLCapability();
    const updateTier = () => {
      const w = window.innerWidth;
      if (w >= 1024) setTier('desktop');
      else if (w >= 768) setTier('tablet');
      else setTier('mobile');
    };

    const raf = window.requestAnimationFrame(() => {
      setWebglState(cap);
      updateTier();
      setMounted(true);
    });

    window.addEventListener('resize', updateTier);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateTier);
    };
  }, []);

  // Pause 3D render loop when hero stage is offscreen or document tab is hidden
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting && !document.hidden);
        }
      },
      { threshold: 0.05 }
    );

    const onVisibilityChange = () => {
      if (document.hidden) setIsVisible(false);
      else setIsVisible(true);
    };

    observer.observe(el);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Subtle desktop pointer parallax tracked via ref (zero React re-renders)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (tier !== 'desktop' || prefersReducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    },
    [tier, prefersReducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }, []);

  const handleContextLost = useCallback(() => setContextLost(true), []);
  const handleContextRestored = useCallback(() => setContextLost(false), []);

  const showFallback = !mounted || !webglState.supported || contextLost;

  // Environment-only placeholder (WebGL unsupported / still booting). The character is an
  // HTML layer above this canvas, so no character image is ever rendered here.
  const fallbackPoster = (
    <div className="relative w-full h-full bg-[#09090D] overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 72% 48%, rgba(196, 255, 0, 0.2) 0%, rgba(196, 255, 0, 0.05) 34%, rgba(9, 9, 13, 0.96) 66%)',
        }}
      />
      {/* <div
        aria-hidden="true"
        className="absolute right-[10%] top-1/2 -translate-y-1/2 w-[min(440px,70vw)] aspect-square rounded-full border border-primary/40 pointer-events-none"
      /> */}
    </div>
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-full overflow-hidden bg-[#09090D]"
    >
      {showFallback ? (
        fallbackPoster
      ) : (
        <Suspense fallback={fallbackPoster}>
          <KazeHeroScene
            tier={tier}
            isSoftwareGl={webglState.isSoftwareGl}
            isPlaying={isPlaying}
            isVisible={isVisible}
            prefersReducedMotion={prefersReducedMotion}
            pointerRef={pointerRef}
            scrollStateRef={scrollStateRef}
            invalidateFnRef={invalidateFnRef}
            characterSource={characterSource}
            onContextLost={handleContextLost}
            onContextRestored={handleContextRestored}
          />
        </Suspense>
      )}
    </div>
  );
}
