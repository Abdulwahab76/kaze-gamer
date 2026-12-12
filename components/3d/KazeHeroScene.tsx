'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import KazeCharacterSlot, {
  type CharacterSourceConfig,
  type HeroScrollState,
} from '@/components/3d/KazeCharacterSlot';
import type { HeroTier } from '@/components/hero/heroSequenceConfig';

export interface KazeHeroSceneProps {
  tier: HeroTier;
  isSoftwareGl: boolean;
  isPlaying: boolean;
  isVisible: boolean;
  prefersReducedMotion: boolean;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  scrollStateRef: MutableRefObject<HeroScrollState>;
  invalidateFnRef?: MutableRefObject<(() => void) | null>;
  characterSource?: CharacterSourceConfig;
  onContextLost: () => void;
  onContextRestored: () => void;
}

// Pre-allocated math helpers at module scope to prevent GC churn inside useFrame
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3(0, 0.04, 0);
const _currentLookAt = new THREE.Vector3(0, 0.04, 0);
const _dummy = new THREE.Object3D();

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createParticleSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.72)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAtmosphericMistTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, 'rgba(196, 255, 0, 0.44)');
    grad.addColorStop(0.38, 'rgba(148, 208, 0, 0.18)');
    grad.addColorStop(0.72, 'rgba(42, 62, 10, 0.06)');
    grad.addColorStop(1, 'rgba(9, 9, 13, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createTacticalGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#09090D';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(38, 40, 54, 0.85)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(196, 255, 0, 0.42)';
    for (let x = 0; x <= 512; x += step * 2) {
      for (let y = 0; y <= 512; y += step * 2) {
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAngularShardGeometry(
  seed: number,
  scaleVec: [number, number, number] = [1, 1, 1]
): THREE.BufferGeometry {
  const base = new THREE.DodecahedronGeometry(0.45, 0);
  const pos = base.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = 0.72 + pseudoRandom(seed + i * 3.17) * 0.62;
    pos.setXYZ(i, vx * n * scaleVec[0], vy * n * scaleVec[1], vz * n * scaleVec[2]);
  }
  pos.needsUpdate = true;
  base.computeVertexNormals();
  return base;
}

interface HeroShardSpec {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  bobSpeed: number;
  bobAmp: number;
  rotSpeed: [number, number, number];
  parallaxWeight: number;
}

const HERO_SHARDS: HeroShardSpec[] = [
  {
    id: 'upper-left-perimeter',
    position: [-2.95, 1.38, -0.35],
    rotation: [0.42, 0.55, -0.32],
    scale: 0.92,
    bobSpeed: 0.75,
    bobAmp: 0.08,
    rotSpeed: [0.09, 0.14, 0.05],
    parallaxWeight: 1.05,
  },
  {
    id: 'mid-center-deep',
    position: [-0.32, 1.52, -1.15],
    rotation: [-0.3, 0.85, 0.45],
    scale: 0.76,
    bobSpeed: 0.95,
    bobAmp: 0.06,
    rotSpeed: [-0.08, 0.11, -0.06],
    parallaxWeight: 0.65,
  },
  {
    id: 'lower-left-fg',
    position: [-2.75, -1.35, 0.65],
    rotation: [0.22, -0.42, 0.65],
    scale: 1.15,
    bobSpeed: 0.6,
    bobAmp: 0.06,
    rotSpeed: [0.04, -0.07, 0.05],
    parallaxWeight: 1.35,
  },
  {
    id: 'upper-right-fg',
    position: [3.08, 1.26, 0.65],
    rotation: [0.58, -0.64, 0.28],
    scale: 0.96,
    bobSpeed: 0.82,
    bobAmp: 0.07,
    rotSpeed: [-0.07, -0.12, 0.04],
    parallaxWeight: 1.15,
  },
  {
    id: 'lower-right-fg',
    position: [2.92, -1.22, 0.95],
    rotation: [-0.45, 0.35, -0.52],
    scale: 1.02,
    bobSpeed: 0.7,
    bobAmp: 0.065,
    rotSpeed: [0.06, 0.09, -0.08],
    parallaxWeight: 1.25,
  },
];

interface DebrisInstanceMeta {
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  scale: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  bobPhase: number;
  bobSpeed: number;
  depthWeight: number;
}

function SoftwareLoopPacer({ active }: { active: boolean }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let timerId = 0;

    const context = gl.getContext() as WebGL2RenderingContext | null;

    const scheduleNext = () => {
      if (cancelled) return;
      if (context && typeof context.fenceSync === 'function') {
        const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
        context.flush();
        const poll = () => {
          if (cancelled) {
            if (sync) context.deleteSync(sync);
            return;
          }
          const status = sync
            ? context.getSyncParameter(sync, context.SYNC_STATUS)
            : context.SIGNALED;
          if (status === context.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) context.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (!cancelled) {
                invalidate();
                scheduleNext();
              }
            }, 80);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) {
            invalidate();
            scheduleNext();
          }
        }, 85);
      }
    };

    invalidate();
    scheduleNext();

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [active, gl, invalidate]);

  return null;
}

function InvalidateBridge({
  invalidateFnRef,
}: {
  invalidateFnRef?: MutableRefObject<(() => void) | null>;
}) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!invalidateFnRef) return;
    invalidateFnRef.current = () => invalidate();
    return () => {
      invalidateFnRef.current = null;
    };
  }, [invalidate, invalidateFnRef]);
  return null;
}

function KazeEnvironmentStage({
  tier,
  isSoftwareGl,
  isPlaying,
  isVisible,
  prefersReducedMotion,
  pointerRef,
  scrollStateRef,
  invalidateFnRef,
  characterSource,
}: Pick<
  KazeHeroSceneProps,
  | 'tier'
  | 'isSoftwareGl'
  | 'isPlaying'
  | 'isVisible'
  | 'prefersReducedMotion'
  | 'pointerRef'
  | 'scrollStateRef'
  | 'invalidateFnRef'
  | 'characterSource'
>) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const maxAnisotropy = gl.capabilities.getMaxAnisotropy();

  const orbitalRigRef = useRef<THREE.Group>(null);
  const outerRingGroupRef = useRef<THREE.Group>(null);
  const innerRingGroupRef = useRef<THREE.Group>(null);
  const gyroRingGroupRef = useRef<THREE.Group>(null);
  const bgMonolithGroupRef = useRef<THREE.Group>(null);
  const mistBackdropRef = useRef<THREE.Mesh>(null);
  const heroShardsRef = useRef<(THREE.Group | null)[]>([]);
  const debrisInstancedRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const rimLightCenterRef = useRef<THREE.PointLight>(null);
  const rimLightLeftRef = useRef<THREE.PointLight>(null);
  const rimLightRightRef = useRef<THREE.PointLight>(null);
  const mistBackdropMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const mistFloorMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const particlesMatRef = useRef<THREE.PointsMaterial>(null);

  const particleSprite = useMemo(() => createParticleSpriteTexture(), []);
  const mistTexture = useMemo(() => createAtmosphericMistTexture(), []);
  const gridTexture = useMemo(() => {
    const tex = createTacticalGridTexture();
    tex.anisotropy = Math.min(8, maxAnisotropy);
    return tex;
  }, [maxAnisotropy]);

  const geometries = useMemo(() => {
    const portalMainRing = new THREE.TorusGeometry(2.05, 0.048, 16, 128);
    const portalCoreFilament = new THREE.TorusGeometry(1.94, 0.016, 10, 96);
    const outerHousingRing = new THREE.TorusGeometry(2.38, 0.046, 14, 112);
    const outerLimeArc = new THREE.TorusGeometry(2.58, 0.024, 10, 64, Math.PI * 0.44);
    const innerTelemetryArc = new THREE.TorusGeometry(1.64, 0.018, 10, 64, Math.PI * 0.72);
    const gyroRing = new THREE.TorusGeometry(2.96, 0.018, 10, 96);
    const beaconNode = new THREE.OctahedronGeometry(0.072, 0);

    const shardBodyA = createAngularShardGeometry(11, [1.2, 0.78, 0.95]);
    const shardPlateB = createAngularShardGeometry(29, [0.95, 0.36, 0.85]);
    const shardFissureCore = new THREE.BoxGeometry(0.46, 0.028, 0.14);

    const instancedShard = createAngularShardGeometry(71, [1.0, 0.65, 0.85]);

    const mistBackdrop = new THREE.PlaneGeometry(7.8, 7.8);
    const mistFloor = new THREE.PlaneGeometry(11, 4.6);
    const bgMonolith = new THREE.BoxGeometry(1.2, 6.8, 0.68);
    const floorDeck = new THREE.PlaneGeometry(24, 18);

    return {
      portalMainRing,
      portalCoreFilament,
      outerHousingRing,
      outerLimeArc,
      innerTelemetryArc,
      gyroRing,
      beaconNode,
      shardBodyA,
      shardPlateB,
      shardFissureCore,
      instancedShard,
      mistBackdrop,
      mistFloor,
      bgMonolith,
      floorDeck,
    };
  }, []);

  const materials = useMemo(() => {
    const brushedGraphite = new THREE.MeshStandardMaterial({
      color: '#171923',
      metalness: 0.85,
      roughness: 0.28,
    });

    const roughBasalt = new THREE.MeshStandardMaterial({
      color: '#0F1117',
      metalness: 0.14,
      roughness: 0.88,
      envMapIntensity: 0.42,
      flatShading: true,
    });

    const beveledCarbon = new THREE.MeshStandardMaterial({
      color: '#0B0D12',
      metalness: 0.35,
      roughness: 0.52,
      envMapIntensity: 0.55,
      flatShading: true,
    });

    const acidLimeRing = new THREE.MeshStandardMaterial({
      color: '#C4FF00',
      metalness: 0.35,
      roughness: 0.2,
      emissive: new THREE.Color('#C4FF00'),
      emissiveIntensity: 1.75,
    });

    const acidLimeFilament = new THREE.MeshBasicMaterial({
      color: '#D8FF7B',
      toneMapped: false,
    });

    const acidLimeFissure = new THREE.MeshStandardMaterial({
      color: '#C4FF00',
      metalness: 0.2,
      roughness: 0.25,
      emissive: new THREE.Color('#C4FF00'),
      emissiveIntensity: 1.55,
    });

    const instancedDebris = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      metalness: 0.18,
      roughness: 0.86,
      envMapIntensity: 0.4,
      flatShading: true,
    });

    const bgSlab = new THREE.MeshStandardMaterial({
      color: '#0D0E14',
      metalness: 0.45,
      roughness: 0.65,
    });

    return {
      brushedGraphite,
      roughBasalt,
      beveledCarbon,
      acidLimeRing,
      acidLimeFilament,
      acidLimeFissure,
      instancedDebris,
      bgSlab,
    };
  }, []);

  const debrisCount = tier === 'desktop' ? 28 : tier === 'tablet' ? 14 : 8;
  const debrisMeta = useMemo<DebrisInstanceMeta[]>(() => {
    const items: DebrisInstanceMeta[] = [];
    for (let i = 0; i < debrisCount; i++) {
      const angle = (i / debrisCount) * Math.PI * 2 + pseudoRandom(i * 4.1) * 0.4;
      const radius = 2.0 + pseudoRandom(i * 7.3) * 2.4;
      const x = Math.cos(angle) * radius * 1.25 + (tier === 'desktop' ? 0.5 : 0);
      const y = Math.sin(angle) * radius * 0.85;
      const z = (pseudoRandom(i * 11.7) - 0.5) * 3.4 - 0.35;

      const baseScale = 0.2 + pseudoRandom(i * 5.9) * 0.42;
      items.push({
        basePos: new THREE.Vector3(x, y, z),
        baseRot: new THREE.Euler(
          pseudoRandom(i * 2.3) * Math.PI,
          pseudoRandom(i * 3.7) * Math.PI,
          pseudoRandom(i * 5.1) * Math.PI
        ),
        scale: new THREE.Vector3(
          baseScale * (0.8 + pseudoRandom(i * 1.7) * 0.6),
          baseScale * (0.65 + pseudoRandom(i * 2.9) * 0.5),
          baseScale * (0.7 + pseudoRandom(i * 3.3) * 0.65)
        ),
        rotSpeed: new THREE.Vector3(
          (pseudoRandom(i * 6.1) - 0.5) * 0.28,
          (pseudoRandom(i * 8.3) - 0.5) * 0.34,
          (pseudoRandom(i * 9.7) - 0.5) * 0.22
        ),
        bobPhase: pseudoRandom(i * 13.1) * Math.PI * 2,
        bobSpeed: 0.45 + pseudoRandom(i * 14.3) * 0.65,
        depthWeight: z > 0 ? 0.9 : -0.6,
      });
    }
    return items;
  }, [debrisCount, tier]);

  useEffect(() => {
    const mesh = debrisInstancedRef.current;
    if (!mesh) return;
    const tempColor = new THREE.Color();

    for (let i = 0; i < debrisMeta.length; i++) {
      const item = debrisMeta[i];
      _dummy.position.copy(item.basePos);
      _dummy.rotation.copy(item.baseRot);
      _dummy.scale.copy(item.scale);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);

      const shade = 0.045 + pseudoRandom(i * 19.3) * 0.065;
      if (i % 5 === 0) {
        tempColor.setRGB(shade * 0.9, shade * 1.15, shade * 0.55);
      } else {
        tempColor.setRGB(shade, shade * 1.04, shade * 1.25);
      }
      mesh.setColorAt(i, tempColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [debrisMeta]);

  const particleCount = tier === 'desktop' ? 160 : tier === 'tablet' ? 75 : 32;
  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const lime = new THREE.Color('#C4FF00');
    const paleLime = new THREE.Color('#D8FF7B');
    const graphiteMist = new THREE.Color('#6E7387');

    for (let i = 0; i < particleCount; i++) {
      const rx = pseudoRandom(i * 1.31);
      const ry = pseudoRandom(i * 2.71);
      const rz = pseudoRandom(i * 4.19);

      positions[i * 3] = (rx - 0.5) * 10.6;
      positions[i * 3 + 1] = (ry - 0.5) * 5.8;
      positions[i * 3 + 2] = (rz - 0.5) * 4.8 - 0.35;

      const c = i % 4 === 0 ? lime : i % 7 === 0 ? paleLime : graphiteMist;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      particleGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
      particleSprite.dispose();
      mistTexture.dispose();
      gridTexture.dispose();
    };
  }, [geometries, particleGeo, materials, particleSprite, mistTexture, gridTexture]);

  // Snap horizontal offsets immediately when crossing desktop <-> tablet/mobile breakpoints
  useEffect(() => {
    const scroll = scrollStateRef.current;
    const targetRingX = scroll.ringOffsetX;
    const targetRingY = scroll.ringOffsetY;

    if (orbitalRigRef.current) {
      orbitalRigRef.current.position.x = targetRingX;
      orbitalRigRef.current.position.y = targetRingY;
    }
    if (mistBackdropRef.current) {
      mistBackdropRef.current.position.x = targetRingX;
      mistBackdropRef.current.position.y = targetRingY;
    }
    if (rimLightCenterRef.current) {
      rimLightCenterRef.current.position.x = targetRingX;
    }
    camera.position.set(scroll.camX, scroll.camY, scroll.camZ);
    _currentLookAt.set(scroll.lookX, scroll.lookY, 0);
    camera.lookAt(_currentLookAt);
    invalidate();
  }, [tier, camera, invalidate, scrollStateRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const cam = state.camera;
    const scroll = scrollStateRef.current;
    const isDesktop = tier === 'desktop';

    if (prefersReducedMotion) {
      cam.position.set(0, isDesktop ? 0.04 : -0.04, tier === 'mobile' ? 6.5 : 6.2);
      _currentLookAt.set(0, isDesktop ? 0.04 : -0.04, 0);
      cam.lookAt(_currentLookAt);
      return;
    }

    const px = isDesktop ? pointerRef.current.x : 0;
    const py = isDesktop ? pointerRef.current.y : 0;
    const idleFactor = (isPlaying ? 1 : 0.22) * (1 - scroll.progress * 0.45);
    const pointerFactor = 1 - scroll.progress * 0.5;

    const idleX = Math.sin(elapsed * 0.34) * 0.11 * idleFactor;
    const idleY = Math.cos(elapsed * 0.26) * 0.048 * idleFactor;
    const idleZ = Math.sin(elapsed * 0.2) * 0.06 * idleFactor;

    _targetCamPos.set(
      scroll.camX + px * 0.24 * pointerFactor + idleX,
      scroll.camY + py * 0.12 * pointerFactor + idleY,
      scroll.camZ + idleZ
    );

    cam.position.x = THREE.MathUtils.damp(cam.position.x, _targetCamPos.x, 9, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, _targetCamPos.y, 9, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, _targetCamPos.z, 9, dt);

    _targetLookAt.set(scroll.lookX, scroll.lookY, 0);
    _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _targetLookAt.x, 9.5, dt);
    _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _targetLookAt.y, 9.5, dt);
    cam.lookAt(_currentLookAt);

    const rotRate = isPlaying ? 1 : 0.2;
    const envFade = scroll.envOpacity;
    const fadeTransparent = envFade < 0.995;

    const applyGroupEnvFade = (group: THREE.Object3D | null) => {
      if (!group) return;
      group.visible = envFade > 0.015;
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.Material & {
            opacity?: number;
            transparent?: boolean;
            depthWrite?: boolean;
          };
          if (mat && 'opacity' in mat) {
            mat.transparent = fadeTransparent;
            mat.depthWrite = !fadeTransparent;
            mat.opacity = envFade;
          }
        }
      });
    };

    const targetRingX = scroll.ringOffsetX;
    const targetRingY = scroll.ringOffsetY;

    if (orbitalRigRef.current) {
      orbitalRigRef.current.position.x = THREE.MathUtils.damp(
        orbitalRigRef.current.position.x,
        targetRingX,
        5,
        dt
      );
      orbitalRigRef.current.position.y = THREE.MathUtils.damp(
        orbitalRigRef.current.position.y,
        targetRingY,
        5,
        dt
      );
      orbitalRigRef.current.position.z = THREE.MathUtils.damp(
        orbitalRigRef.current.position.z,
        -0.78 + scroll.bgParallaxZ * 0.35,
        4.5,
        dt
      );
      orbitalRigRef.current.rotation.x = THREE.MathUtils.damp(
        orbitalRigRef.current.rotation.x,
        scroll.ringTiltX,
        4.5,
        dt
      );
      orbitalRigRef.current.rotation.y = THREE.MathUtils.damp(
        orbitalRigRef.current.rotation.y,
        scroll.ringTiltY,
        4.5,
        dt
      );
      const rigScale = THREE.MathUtils.damp(
        orbitalRigRef.current.scale.x,
        0.55 + 0.45 * envFade,
        5,
        dt
      );
      orbitalRigRef.current.scale.setScalar(rigScale);
      applyGroupEnvFade(orbitalRigRef.current);
    }

    if (mistBackdropRef.current) {
      mistBackdropRef.current.position.x = THREE.MathUtils.damp(
        mistBackdropRef.current.position.x,
        targetRingX,
        5,
        dt
      );
      mistBackdropRef.current.position.y = THREE.MathUtils.damp(
        mistBackdropRef.current.position.y,
        targetRingY,
        5,
        dt
      );
    }

    const outerSpeed = (0.14 + scroll.ringSpinBoost * 0.38) * rotRate;
    const innerSpeed = (0.24 + scroll.ringSpinBoost * 0.62) * rotRate;
    const gyroSpeed = (0.1 + scroll.ringSpinBoost * 0.28) * rotRate;

    if (outerRingGroupRef.current) {
      outerRingGroupRef.current.rotation.z += dt * outerSpeed;
      outerRingGroupRef.current.rotation.y =
        -0.12 + Math.sin(elapsed * 0.35) * 0.06 + scroll.ringTiltY * 0.35;
    }

    if (innerRingGroupRef.current) {
      innerRingGroupRef.current.rotation.z -= dt * innerSpeed;
      innerRingGroupRef.current.rotation.x =
        0.16 + Math.cos(elapsed * 0.42) * 0.05 + scroll.ringTiltX * 0.45;
    }

    if (gyroRingGroupRef.current) {
      gyroRingGroupRef.current.rotation.z += dt * gyroSpeed;
    }

    if (bgMonolithGroupRef.current) {
      bgMonolithGroupRef.current.position.z = THREE.MathUtils.damp(
        bgMonolithGroupRef.current.position.z,
        -4.6 + scroll.bgParallaxZ,
        4.2,
        dt
      );
      applyGroupEnvFade(bgMonolithGroupRef.current);
    }

    for (let i = 0; i < HERO_SHARDS.length; i++) {
      const spec = HERO_SHARDS[i];
      const shardGroup = heroShardsRef.current[i];
      if (!shardGroup) continue;
      shardGroup.position.y =
        spec.position[1] + Math.sin(elapsed * spec.bobSpeed + i * 1.4) * spec.bobAmp * rotRate;
      const targetShardZ = spec.position[2] + scroll.fgParallaxZ * spec.parallaxWeight;
      shardGroup.position.z = THREE.MathUtils.damp(shardGroup.position.z, targetShardZ, 4.6, dt);
      const shardScale = spec.scale * (0.25 + 0.75 * envFade);
      shardGroup.scale.setScalar(
        THREE.MathUtils.damp(shardGroup.scale.x, shardScale, 5.5, dt)
      );
      shardGroup.rotation.x += dt * spec.rotSpeed[0] * rotRate;
      shardGroup.rotation.y += dt * spec.rotSpeed[1] * rotRate;
      shardGroup.rotation.z += dt * spec.rotSpeed[2] * rotRate;
      applyGroupEnvFade(shardGroup);
    }

    const debrisMesh = debrisInstancedRef.current;
    if (debrisMesh) {
      debrisMesh.visible = envFade > 0.015;
      const debrisMat = debrisMesh.material as THREE.MeshStandardMaterial;
      debrisMat.transparent = fadeTransparent;
      debrisMat.depthWrite = !fadeTransparent;
      debrisMat.opacity = envFade;

      const debrisScaleMult = 0.2 + 0.8 * envFade;
      for (let i = 0; i < debrisMeta.length; i++) {
        const meta = debrisMeta[i];
        const depthOffset =
          meta.depthWeight > 0
            ? scroll.fgParallaxZ * meta.depthWeight
            : scroll.bgParallaxZ * -meta.depthWeight;
        _dummy.position.set(
          meta.basePos.x,
          meta.basePos.y + Math.sin(elapsed * meta.bobSpeed + meta.bobPhase) * 0.09 * rotRate,
          meta.basePos.z + depthOffset
        );
        _dummy.rotation.set(
          meta.baseRot.x + elapsed * meta.rotSpeed.x * rotRate,
          meta.baseRot.y + elapsed * meta.rotSpeed.y * rotRate,
          meta.baseRot.z + elapsed * meta.rotSpeed.z * rotRate
        );
        _dummy.scale.copy(meta.scale).multiplyScalar(debrisScaleMult);
        _dummy.updateMatrix();
        debrisMesh.setMatrixAt(i, _dummy.matrix);
      }
      debrisMesh.instanceMatrix.needsUpdate = true;
    }

    const limeMult = scroll.limeRimIntensity * envFade;
    if (rimLightCenterRef.current) {
      rimLightCenterRef.current.position.x = THREE.MathUtils.damp(
        rimLightCenterRef.current.position.x,
        targetRingX,
        5,
        dt
      );
      rimLightCenterRef.current.intensity = THREE.MathUtils.damp(
        rimLightCenterRef.current.intensity,
        12 * limeMult,
        5,
        dt
      );
    }
    if (rimLightLeftRef.current) {
      rimLightLeftRef.current.intensity = THREE.MathUtils.damp(
        rimLightLeftRef.current.intensity,
        11 * limeMult,
        5,
        dt
      );
    }
    if (rimLightRightRef.current) {
      rimLightRightRef.current.intensity = THREE.MathUtils.damp(
        rimLightRightRef.current.intensity,
        14 * limeMult,
        5,
        dt
      );
    }

    if (mistBackdropMatRef.current) {
      const targetMist = (isPlaying ? scroll.mistOpacity : scroll.mistOpacity * 0.5) * envFade;
      mistBackdropMatRef.current.opacity = THREE.MathUtils.damp(
        mistBackdropMatRef.current.opacity,
        targetMist,
        5.5,
        dt
      );
    }
    if (mistFloorMatRef.current) {
      const targetFloorMist = (isPlaying ? 0.34 : 0.16) * envFade;
      mistFloorMatRef.current.opacity = THREE.MathUtils.damp(
        mistFloorMatRef.current.opacity,
        targetFloorMist,
        5.5,
        dt
      );
    }
    if (floorMatRef.current) {
      floorMatRef.current.opacity = THREE.MathUtils.damp(
        floorMatRef.current.opacity,
        0.66 * envFade,
        5.5,
        dt
      );
    }
    if (particlesMatRef.current) {
      particlesMatRef.current.opacity = THREE.MathUtils.damp(
        particlesMatRef.current.opacity,
        0.78 * envFade,
        5.5,
        dt
      );
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y =
        elapsed * 0.025 * rotRate + scroll.progress * 0.38;
      particlesRef.current.position.y = Math.sin(elapsed * 0.22) * 0.08 + (1 - envFade) * 0.95;
      particlesRef.current.position.z = THREE.MathUtils.damp(
        particlesRef.current.position.z,
        scroll.particleDepthShift,
        4.5,
        dt
      );
    }
  });

  const visibleHeroShards =
    tier === 'mobile' ? HERO_SHARDS.slice(0, 3) : HERO_SHARDS;

  // First-paint ring x; the useFrame loop then follows scrollStateRef (seeded per tier by HeroSection)
  const initialRingX = tier === 'desktop' ? 2.0 : tier === 'tablet' ? 0.7 : 0;

  return (
    <>
      <color attach="background" args={['#09090D']} />
      <fogExp2 attach="fog" args={['#09090D', 0.068]} />

      <InvalidateBridge invalidateFnRef={invalidateFnRef} />
      <SoftwareLoopPacer active={isSoftwareGl && isVisible && isPlaying && !prefersReducedMotion} />

      {/* Dark Graphite & Dynamic Acid-Lime Rim Lighting Rig */}
      <hemisphereLight args={['#32394B', '#050508', 0.52]} />
      <directionalLight position={[2.8, 4.8, 5.4]} intensity={0.92} color="#E3E9F5" />
      <pointLight
        ref={rimLightCenterRef}
        position={[initialRingX, 0.35, -0.9]}
        intensity={12}
        distance={10}
        decay={2}
        color="#C4FF00"
      />
      <pointLight
        ref={rimLightLeftRef}
        position={[-2.6, 1.5, -1.6]}
        intensity={11}
        distance={11}
        decay={2}
        color="#C4FF00"
      />
      <pointLight
        ref={rimLightRightRef}
        position={[3.4, 1.1, -1.2]}
        intensity={14}
        distance={11}
        decay={2}
        color="#C4FF00"
      />
      <pointLight position={[initialRingX, -2.05, 1.6]} intensity={2.8} distance={7.5} decay={2} color="#8AC400" />

      {/* Atmospheric Acid-Lime Backlight Halo Tracking Character Silhouette */}
      <mesh
        ref={mistBackdropRef}
        geometry={geometries.mistBackdrop}
        position={[initialRingX, 0.18, -1.55]}
      >
        <meshBasicMaterial
          ref={mistBackdropMatRef}
          map={mistTexture}
          transparent
          opacity={isPlaying ? 0.62 : 0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={geometries.mistFloor} position={[initialRingX * 0.6, -1.55, -1.45]}>
        <meshBasicMaterial
          ref={mistFloorMatRef}
          map={mistTexture}
          transparent
          opacity={isPlaying ? 0.34 : 0.16}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Deep Background Architectural Monolith Slabs */}
      <group ref={bgMonolithGroupRef} position={[0, 0, -4.6]}>
        <mesh
          geometry={geometries.bgMonolith}
          material={materials.bgSlab}
          position={[-3.8, 0.3, -0.2]}
          rotation={[0, 0.25, -0.14]}
        />
        <mesh
          geometry={geometries.bgMonolith}
          material={materials.bgSlab}
          position={[3.6, 0.1, -0.8]}
          rotation={[0, -0.3, 0.12]}
        />
        {tier === 'desktop' && (
          <mesh
            geometry={geometries.bgMonolith}
            material={materials.bgSlab}
            position={[-0.6, 0.9, -1.35]}
            rotation={[0.1, 0.1, -0.05]}
          />
        )}
      </group>

      {/* Cinematic Orbital Rings Following Behind Character */}
      <group ref={orbitalRigRef} position={[initialRingX, 0.18, -0.78]}>
        <group ref={outerRingGroupRef} rotation={[0.14, -0.12, 0]}>
          <mesh geometry={geometries.portalMainRing} material={materials.acidLimeRing} />
          <mesh geometry={geometries.portalCoreFilament} material={materials.acidLimeFilament} />
          <mesh geometry={geometries.outerHousingRing} material={materials.brushedGraphite} />
          <mesh
            geometry={geometries.outerLimeArc}
            material={materials.acidLimeRing}
            rotation={[0, 0, 0.25]}
          />
          <mesh
            geometry={geometries.outerLimeArc}
            material={materials.acidLimeRing}
            rotation={[0, 0, Math.PI + 0.25]}
          />
        </group>

        <group ref={innerRingGroupRef} position={[0, 0, 0.22]} rotation={[0.16, 0.18, 0]}>
          <mesh geometry={geometries.innerTelemetryArc} material={materials.acidLimeRing} />
          <mesh
            geometry={geometries.innerTelemetryArc}
            material={materials.brushedGraphite}
            rotation={[0, 0, Math.PI]}
          />
        </group>

        {tier !== 'mobile' && (
          <group ref={gyroRingGroupRef} position={[0, 0, 0.48]} rotation={[0.48, -0.38, 0]}>
            <mesh geometry={geometries.gyroRing} material={materials.brushedGraphite} />
            <mesh
              geometry={geometries.beaconNode}
              material={materials.acidLimeRing}
              position={[2.96, 0, 0]}
            />
            <mesh
              geometry={geometries.beaconNode}
              material={materials.acidLimeRing}
              position={[-2.96, 0, 0]}
            />
            <mesh
              geometry={geometries.beaconNode}
              material={materials.acidLimeRing}
              position={[0, 2.96, 0]}
            />
            <mesh
              geometry={geometries.beaconNode}
              material={materials.acidLimeRing}
              position={[0, -2.96, 0]}
            />
          </group>
        )}
      </group>

      {/* Optional rigged GLB operator. The PNG character scenes are HTML layers above this canvas. */}
      {characterSource && (
        <KazeCharacterSlot
          source={characterSource}
          tier={tier}
          isPlaying={isPlaying}
          prefersReducedMotion={prefersReducedMotion}
          scrollStateRef={scrollStateRef}
        />
      )}

      {/* Composite Hero Angular Debris Shards */}
      {visibleHeroShards.map((spec, idx) => (
        <group
          key={spec.id}
          ref={(el) => {
            heroShardsRef.current[idx] = el;
          }}
          position={spec.position}
          rotation={spec.rotation}
          scale={spec.scale}
        >
          <mesh geometry={geometries.shardBodyA} material={materials.roughBasalt} />
          <mesh
            geometry={geometries.shardPlateB}
            material={materials.beveledCarbon}
            position={[0.08, 0.04, 0.1]}
            rotation={[0.28, -0.35, 0.2]}
          />
          <mesh
            geometry={geometries.shardFissureCore}
            material={materials.acidLimeFissure}
            position={[0.04, -0.02, 0.16]}
            rotation={[0.1, 0.2, -0.35]}
          />
        </group>
      ))}

      {/* Instanced Floating Angular Debris Field */}
      <instancedMesh
        ref={debrisInstancedRef}
        args={[geometries.instancedShard, materials.instancedDebris, debrisCount]}
        frustumCulled={false}
      />

      {/* Grounded Dark Tactical Horizon Floor */}
      <mesh
        geometry={geometries.floorDeck}
        position={[0, -2.14, -1.8]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshStandardMaterial
          ref={floorMatRef}
          map={gridTexture}
          roughness={0.76}
          metalness={0.24}
          transparent
          opacity={0.66}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>

      {/* Subtle Floating Atmospheric Particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          ref={particlesMatRef}
          size={tier === 'mobile' ? 0.068 : 0.082}
          map={particleSprite}
          vertexColors
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

export default function KazeHeroScene(props: KazeHeroSceneProps) {
  const {
    tier,
    isSoftwareGl,
    isPlaying,
    isVisible,
    prefersReducedMotion,
    onContextLost,
    onContextRestored,
  } = props;

  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const dpr: [number, number] = isSoftwareGl
    ? [1, 1]
    : tier === 'desktop'
      ? [1, 1.75]
      : [1, 1.25];

  const shouldLoop = isVisible && isPlaying && !prefersReducedMotion;
  const frameloop = shouldLoop && !isSoftwareGl ? 'always' : 'demand';

  return (
    <Canvas
      dpr={dpr}
      frameloop={frameloop}
      camera={{
        position: [
          0,
          tier === 'desktop' ? 0.04 : -0.04,
          tier === 'mobile' ? 6.5 : 6.2,
        ],
        fov: 40,
        near: 0.1,
        far: 45,
      }}
      gl={{
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;

        const pmremGenerator = new THREE.PMREMGenerator(gl);
        const roomEnv = new RoomEnvironment();
        const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
        scene.environment = envTarget.texture;
        roomEnv.dispose();
        pmremGenerator.dispose();

        const canvas = gl.domElement;
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost();
        };
        const handleRestored = () => {
          onContextRestored();
        };

        canvas.addEventListener('webglcontextlost', handleLost);
        canvas.addEventListener('webglcontextrestored', handleRestored);

        cleanupRef.current = () => {
          canvas.removeEventListener('webglcontextlost', handleLost);
          canvas.removeEventListener('webglcontextrestored', handleRestored);
          scene.environment = null;
          envTarget.dispose();
        };
      }}
      aria-hidden="true"
      className="w-full h-full block"
    >
      <KazeEnvironmentStage
        tier={tier}
        isSoftwareGl={isSoftwareGl}
        isPlaying={isPlaying}
        isVisible={isVisible}
        prefersReducedMotion={prefersReducedMotion}
        pointerRef={props.pointerRef}
        scrollStateRef={props.scrollStateRef}
        invalidateFnRef={props.invalidateFnRef}
        characterSource={props.characterSource}
      />
    </Canvas>
  );
}
