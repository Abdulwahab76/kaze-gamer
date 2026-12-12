'use client';

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import type { HeroTier } from '@/components/hero/heroSequenceConfig';

/**
 * The three character PNG scenes are NOT rendered by Three.js any more — they are
 * HTML layers driven by GSAP (components/hero/KazeCharacterLayers.tsx). This module
 * now only owns the shared scroll-state contract for the 3D environment, plus the
 * optional rigged GLB slot for a future 3D operator.
 */

// Integration target for a future rigged 3D character asset placed in /public/models/kaze-operator.glb
export const KAZE_OPERATOR_GLB_PATH = '/models/kaze-operator.glb';

export type CharacterSourceConfig = { type: 'glb'; url: string };

/** Scroll-driven values the 3D environment reads each frame (mutated by GSAP, never React state). */
export interface HeroScrollState {
  progress: number;
  /** 3D camera choreography */
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  /** Rig position for the optional GLB operator */
  characterX: number;
  characterY: number;
  characterZ: number;
  characterRotX: number;
  characterRotY: number;
  characterRotZ: number;
  /** Orbital rings & environment parallax */
  ringOffsetX: number;
  ringOffsetY: number;
  ringSpinBoost: number;
  ringTiltX: number;
  ringTiltY: number;
  fgParallaxZ: number;
  bgParallaxZ: number;
  limeRimIntensity: number;
  mistOpacity: number;
  envOpacity: number;
  particleDepthShift: number;
}

export function createDefaultHeroScrollState(tier: HeroTier = 'desktop'): HeroScrollState {
  const base: HeroScrollState = {
    progress: 0,
    camX: 0,
    camY: 0.04,
    camZ: 6.2,
    lookX: 0,
    lookY: 0.04,
    characterX: 1.48,
    characterY: -0.06,
    characterZ: 0.12,
    characterRotX: 0,
    characterRotY: -0.06,
    characterRotZ: 0,
    ringOffsetX: 2.0,
    ringOffsetY: 0.12,
    ringSpinBoost: 0,
    ringTiltX: 0.12,
    ringTiltY: -0.14,
    fgParallaxZ: 0,
    bgParallaxZ: 0,
    limeRimIntensity: 1,
    mistOpacity: 0.62,
    envOpacity: 1,
    particleDepthShift: 0,
  };
  if (tier === 'tablet') {
    // character sits lower-right in the tablet stage
    Object.assign(base, { camY: -0.04, lookY: -0.04, characterX: 0, ringOffsetX: 0.7, ringOffsetY: -0.5 });
  } else if (tier === 'mobile') {
    // character sits bottom-centre in the mobile stage
    Object.assign(base, { camY: -0.04, lookY: -0.04, camZ: 6.5, characterX: 0, ringOffsetX: 0, ringOffsetY: -0.75 });
  }
  return base;
}

interface KazeCharacterSlotProps {
  source?: CharacterSourceConfig;
  tier: HeroTier;
  isPlaying: boolean;
  prefersReducedMotion: boolean;
  scrollStateRef: MutableRefObject<HeroScrollState>;
}

/**
 * Ready-to-activate rigged GLB character slot for /models/kaze-operator.glb.
 * Only mounted when `source.type === 'glb'`, ensuring zero 404 fetches
 * while the rigged model asset is not yet supplied in /public/models/.
 */
function OperatorGlbModel({
  url,
  tier,
  isPlaying,
  prefersReducedMotion,
  scrollStateRef,
}: {
  url: string;
  tier: HeroTier;
  isPlaying: boolean;
  prefersReducedMotion: boolean;
  scrollStateRef: MutableRefObject<HeroScrollState>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(url);
  const { actions, names } = useAnimations(gltf.animations, groupRef);

  const normalizedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHeight = Math.max(size.y, 0.001);
    const scaleFactor = 3.7 / maxHeight;
    clone.scale.setScalar(scaleFactor);
    clone.position.set(
      -center.x * scaleFactor,
      -center.y * scaleFactor,
      -center.z * scaleFactor
    );

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = mesh.material;
        if (mat && !Array.isArray(mat) && 'envMapIntensity' in mat) {
          (mat as THREE.MeshStandardMaterial).envMapIntensity = 1.15;
        }
      }
    });

    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    const primaryName = names[0];
    const action = primaryName ? actions[primaryName] : undefined;
    if (!action) return;

    if (isPlaying && !prefersReducedMotion) {
      action.reset().fadeIn(0.25).play();
    } else {
      action.fadeOut(0.2);
    }

    return () => {
      action.stop();
    };
  }, [actions, names, isPlaying, prefersReducedMotion]);

  const invalidateGlb = useThree((s) => s.invalidate);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.position.x = tier === 'desktop' ? scrollStateRef.current.characterX : 0;
    group.position.y = tier === 'desktop' ? scrollStateRef.current.characterY : -0.08;
    invalidateGlb();
  }, [tier, invalidateGlb, scrollStateRef]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || prefersReducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const scroll = scrollStateRef.current;
    const targetX = tier === 'desktop' ? scroll.characterX : 0;
    const targetY = tier === 'desktop' ? scroll.characterY : -0.08;

    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, 5.5, dt);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 5.5, dt);
    group.position.z = THREE.MathUtils.damp(group.position.z, scroll.characterZ, 5.5, dt);
    group.rotation.set(scroll.characterRotX, scroll.characterRotY, scroll.characterRotZ);
  });

  return (
    <group ref={groupRef} position={[tier === 'desktop' ? 1.54 : 0, -0.06, 0.12]}>
      <primitive object={normalizedScene} />
    </group>
  );
}

export default function KazeCharacterSlot({
  source,
  tier,
  isPlaying,
  prefersReducedMotion,
  scrollStateRef,
}: KazeCharacterSlotProps) {
  if (!source) return null;
  return (
    <Suspense fallback={null}>
      <OperatorGlbModel
        url={source.url}
        tier={tier}
        isPlaying={isPlaying}
        prefersReducedMotion={prefersReducedMotion}
        scrollStateRef={scrollStateRef}
      />
    </Suspense>
  );
}
