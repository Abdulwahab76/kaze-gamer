/**
 * KAZE hero — character sequence configuration.
 *
 * All per-image alignment lives here so it can be tuned without touching the
 * timeline. The three PNGs are different framing distances of the SAME
 * character, so every layer shares one box (see KazeCharacterLayers) and the
 * `origin` below is the point of the *image* the camera "pushes in" on
 * (roughly the helmet in each frame). Tune `origin` / `visor` against the real
 * art: percentages are of the layer box, which hugs the 2:3 PNG canvas.
 */

export type HeroTier = 'desktop' | 'tablet' | 'mobile';

export const HERO_HEADER_HEIGHT_PX = 64; // Header is `sticky top-0 h-16`

export const KAZE_CHARACTER_IMAGES = {
  fullBody: '/images/kaze-character-01.png',
  approach: '/images/kaze-character-02.png',
  helmetCloseUp: '/images/kaze-character-03.png',
} as const;

/** Scroll milestones, as 0–1 progress through the hero track. */
export const HERO_PROGRESS = {
  scene1End: 0.2, // full body holds 0 → 0.20
  t1End: 0.35, // 0.20 → 0.35 full body → waist-up
  scene2End: 0.55, // waist-up holds 0.35 → 0.55
  t2End: 0.68, // 0.55 → 0.68 waist-up → helmet
  scene3End: 0.85, // helmet holds 0.68 → 0.85
  exitEnd: 1, // 0.85 → 1 exit
} as const;

export function getHeroScene(p: number): '01' | 'transition-01' | '02' | 'transition-02' | '03' | 'exit' {
  if (p < HERO_PROGRESS.scene1End) return '01';
  if (p < HERO_PROGRESS.t1End) return 'transition-01';
  if (p < HERO_PROGRESS.scene2End) return '02';
  if (p < HERO_PROGRESS.t2End) return 'transition-02';
  if (p < HERO_PROGRESS.scene3End) return '03';
  return 'exit';
}

export interface LayerDefinition {
  id: 1 | 2 | 3;
  src: string;
  /** transform-origin of the layer (the point the "camera" pushes toward). */
  origin: string;
  /** Visor bloom centre as % of the layer box. */
  visor: { x: number; y: number; w: number; h: number };
}

export const CHARACTER_LAYERS: LayerDefinition[] = [
  {
    id: 1,
    src: KAZE_CHARACTER_IMAGES.fullBody,
    origin: '50% 24%',
    visor: { x: 50, y: 24, w: 18, h: 5 },
  },
  {
    id: 2,
    src: KAZE_CHARACTER_IMAGES.approach,
    origin: '50% 34%',
    visor: { x: 50, y: 34, w: 34, h: 8 },
  },
  {
    id: 3,
    src: KAZE_CHARACTER_IMAGES.helmetCloseUp,
    origin: '50% 45%',
    visor: { x: 50, y: 45, w: 58, h: 13 },
  },
];

export interface Pose {
  /** xPercent / yPercent of the layer box, and scale. */
  x: number;
  y: number;
  s: number;
}

export interface LayerPoses {
  /** pose the layer starts a transition IN from */
  enter: Pose;
  /** pose while it is the single visible image */
  rest: Pose;
  /** pose at the end of its hold (slow push-in during the scene) */
  holdEnd: Pose;
  /** pose it leaves toward while fading out */
  leave: Pose;
}

export interface TierConfig {
  layers: Record<1 | 2 | 3, LayerPoses>;
}

const desktop: TierConfig = {
  layers: {
    1: {
      enter: { x: 0, y: 0, s: 1 },
      rest: { x: 0, y: 0, s: 1 },
      holdEnd: { x: 0, y: 0, s: 1.04 },
      leave: { x: 0, y: 5, s: 1.34 },
    },
    2: {
      enter: { x: 0, y: -2, s: 0.84 },
      rest: { x: 0, y: 0, s: 1 },
      holdEnd: { x: 0, y: 0, s: 1.07 },
      leave: { x: 0, y: 5, s: 1.32 },
    },
    3: {
      enter: { x: 2, y: 2, s: 0.8 },
      rest: { x: 0, y: 0, s: 1 },
      // close-up drifts from the right toward centre-right while it holds
      holdEnd: { x: -9, y: 0, s: 1.1 },
      leave: { x: -12, y: -6, s: 1.26 },
    },
  },
};

const tablet: TierConfig = {
  layers: {
    1: desktop.layers[1],
    2: desktop.layers[2],
    3: { ...desktop.layers[3], holdEnd: { x: -5, y: 0, s: 1.08 }, leave: { x: -6, y: -6, s: 1.22 } },
  },
};

const mobile: TierConfig = {
  layers: {
    1: desktop.layers[1],
    2: desktop.layers[2],
    3: {
      enter: { x: 0, y: 2, s: 0.8 },
      rest: { x: 0, y: 0, s: 1 },
      holdEnd: { x: 0, y: 0, s: 1.08 },
      leave: { x: 0, y: -6, s: 1.2 },
    },
  },
};

export const TIER_CONFIG: Record<HeroTier, TierConfig> = { desktop, tablet, mobile };
