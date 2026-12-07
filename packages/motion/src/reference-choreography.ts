/**
 * Pure, reduced-motion-aware physical choreography utilities extracted from the 20 reference UI patterns:
 * - Polar orbital bloom (Navigation Tabs V20 Radial Menu)
 * - Damped pendulum / pull-cord spring integration (Lamp Login V5)
 * - 4-slot 1x4 -> 2x2 -> X-beam center implosion transforms (Glassy OTP V15)
 * - Deterministic card dust particle cloud dispersion/coalescence (Carousel Animation V20 - Dust)
 * - 3D cylindrical card bend transform (Carousel Animation V20 - Fold)
 * - Vertical slot-machine kinetic rolling text keyframes (Glassy Menu Navigation)
 */

export interface PolarPoint {
  index: number;
  angleDeg: number;
  x: number;
  y: number;
}

export function computePolarOrbitPositions(
  count: number,
  radiusPx = 92,
  startAngleDeg = -90,
  progress = 1,
): PolarPoint[] {
  const safeCount = Math.max(0, Math.trunc(count));
  if (safeCount === 0) return [];
  const clamped = Math.min(1, Math.max(0, progress));
  const out: PolarPoint[] = [];
  for (let i = 0; i < safeCount; i += 1) {
    const angleDeg = startAngleDeg + (360 / safeCount) * i;
    const rad = (angleDeg * Math.PI) / 180;
    out.push({
      index: i,
      angleDeg: Math.round(angleDeg * 100) / 100,
      x: Math.round(Math.cos(rad) * radiusPx * clamped * 100) / 100,
      y: Math.round(Math.sin(rad) * radiusPx * clamped * 100) / 100,
    });
  }
  return out;
}

export interface CordPhysicsState {
  stretchPx: number;
  velocityY: number;
  swingDeg: number;
  angularVelocity: number;
}

export function stepVerletCordSpring(
  state: CordPhysicsState,
  dtSec = 1 / 60,
  config: { stiffness?: number; damping?: number; pendulumGravity?: number } = {},
): CordPhysicsState {
  const k = config.stiffness ?? 260;
  const c = config.damping ?? 18;
  const g = config.pendulumGravity ?? 140;
  const dt = Math.min(0.05, Math.max(0.001, dtSec));

  const ay = -k * state.stretchPx - c * state.velocityY;
  const nextVy = state.velocityY + ay * dt;
  const nextStretch = state.stretchPx + nextVy * dt;

  const alpha = -g * Math.sin((state.swingDeg * Math.PI) / 180) - c * 0.35 * state.angularVelocity;
  const nextOmega = state.angularVelocity + alpha * dt;
  const nextSwing = state.swingDeg + nextOmega * dt;

  return {
    stretchPx: Math.abs(nextStretch) < 0.01 && Math.abs(nextVy) < 0.01 ? 0 : Math.round(nextStretch * 1000) / 1000,
    velocityY: Math.abs(nextVy) < 0.01 ? 0 : Math.round(nextVy * 1000) / 1000,
    swingDeg: Math.abs(nextSwing) < 0.01 && Math.abs(nextOmega) < 0.01 ? 0 : Math.round(nextSwing * 1000) / 1000,
    angularVelocity: Math.abs(nextOmega) < 0.01 ? 0 : Math.round(nextOmega * 1000) / 1000,
  };
}

export type OtpQuadStage = 'row-1x4' | 'quad-2x2' | 'x-implode';

/**
 * Computes relative `(dx, dy, scale)` offsets for 4 OTP slots transitioning from a horizontal
 * 1x4 row into a centered 2x2 grid (`[0,1]` top, `[2,3]` bottom) and imploding along an X-beam into `(0,0)`.
 */
export function computeOtpQuadMergeTransforms(
  slotIndex: number,
  stage: OtpQuadStage,
  slotPitchPx = 56,
): { dx: number; dy: number; scale: number; beamOpacity: number } {
  const idx = Math.max(0, Math.min(3, Math.trunc(slotIndex)));
  const rowCenterX = (idx - 1.5) * slotPitchPx;
  if (stage === 'row-1x4') {
    return { dx: 0, dy: 0, scale: 1, beamOpacity: 0 };
  }
  if (stage === 'quad-2x2') {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const targetX = (col - 0.5) * slotPitchPx;
    const targetY = (row - 0.5) * slotPitchPx;
    return {
      dx: Math.round((targetX - rowCenterX) * 100) / 100,
      dy: Math.round(targetY * 100) / 100,
      scale: 0.94,
      beamOpacity: 1,
    };
  }
  return {
    dx: Math.round(-rowCenterX * 100) / 100,
    dy: 0,
    scale: 0.35,
    beamOpacity: 0.4,
  };
}

export interface DustParticle {
  x: number;
  y: number;
  opacity: number;
  radius: number;
}

/**
 * Generates deterministic sand/dust point-cloud particle coordinates for Carousel Animation V20 (`Dust` mode).
 * At `dissolve = 0`, particles align tightly to the card grid; at `dissolve = 1`, they scatter outward.
 */
export function sampleCardDustParticles(
  width: number,
  height: number,
  count = 64,
  dissolve = 1,
  seed = 42,
): DustParticle[] {
  const n = Math.max(4, Math.min(1024, Math.trunc(count)));
  const d = Math.min(1, Math.max(0, dissolve));
  const cols = Math.max(2, Math.round(Math.sqrt((n * width) / Math.max(1, height))));
  const rows = Math.max(2, Math.ceil(n / cols));
  let state = (seed >>> 0) || 1;
  const nextRand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };

  const particles: DustParticle[] = [];
  for (let i = 0; i < n; i += 1) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const baseX = ((c + 0.5) / cols) * width;
    const baseY = ((r + 0.5) / rows) * height;
    const angle = nextRand() * Math.PI * 2;
    const spread = (14 + nextRand() * 38) * d;
    particles.push({
      x: Math.round((baseX + Math.cos(angle) * spread) * 100) / 100,
      y: Math.round((baseY + Math.sin(angle) * spread) * 100) / 100,
      opacity: Math.round((1 - d * (0.2 + nextRand() * 0.45)) * 1000) / 1000,
      radius: Math.round((1.2 + nextRand() * 1.6) * 100) / 100,
    });
  }
  return particles;
}

/**
 * Generates a 3D cylindrical card bend CSS transform string for Carousel Animation V20 (`Fold` mode).
 */
export function computeCylindricalFoldTransform(
  offset: number,
  options: { perspectivePx?: number; anglePerCardDeg?: number; depthPerCardPx?: number } = {},
): string {
  const perspective = options.perspectivePx ?? 900;
  const angle = Math.max(-60, Math.min(60, Math.round(-offset * (options.anglePerCardDeg ?? 28) * 100) / 100));
  const z = Math.round(-Math.abs(offset) * (options.depthPerCardPx ?? 68) * 100) / 100;
  const scale = Math.round(Math.max(0.78, 1 - Math.abs(offset) * 0.08) * 1000) / 1000;
  return `perspective(${perspective}px) translateZ(${z}px) rotateY(${angle}deg) scale(${scale})`;
}

/**
 * Returns WAAPI keyframes for vertical kinetic rolling text (Glassy Menu Navigation `Close` pill).
 */
export function createRollingTextKeyframes(): Keyframe[] {
  return [
    { transform: 'translateY(0%)' },
    { transform: 'translateY(-100%)' },
  ];
}
