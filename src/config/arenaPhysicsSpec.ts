// Single Source of Truth (SSOT) for Sunset Brawl Arena Geometry, Multi-Tier Surfaces, Cover & Aerial Mechanics.
// Zero Three.js dependency — imported identically by:
//   1. Live 3D WebGL Arena (`src/world/BrawlerArena.ts` + `src/world/ArenaHazards.ts`)
//   2. Headless 30Hz Benchmark Simulator (`src/sim/BrawlSimCore.ts`)
//   3. Open-Source Community AI Training Kit (`sunset-brawl-ai-kit`)

import { getMountainWindForce, type ArenaMapId, type ArenaMapKind } from "./arenaMaps";
import { BRAWL_ARENA } from "./brawlerClasses";

export interface SkyPlatformSpec {
  readonly index: number;
  readonly lx: number;
  readonly lz: number;
  readonly x: number;
  readonly z: number;
  readonly height: number;
  readonly topY: number;
  readonly radius: number;
  readonly legRadius: number;
}

export interface CoverPillarSpec {
  readonly index: number;
  readonly lx: number;
  readonly lz: number;
  readonly x: number;
  readonly z: number;
  readonly baseY: number;
  readonly height: number;
  readonly radius: number;
}

export interface LaunchPadSpec {
  readonly index: number;
  readonly angle: number;
  readonly x: number;
  readonly z: number;
  readonly boostY: number;
  readonly boostVx: number;
  readonly boostVz: number;
}

export interface OuterPadSurfaceLike {
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  readonly currentY: number;
  readonly sunk: boolean;
}

export const OCEAN_SPAWN_RADIUS = 32.0;
export const OCEAN_DECK_PICKUP_RADIUS = 34.0;
export const OCEAN_LAUNCH_PAD_RADIUS = 38.5;
export const OCEAN_LAUNCH_PAD_BOOST_Y = 26.5;
export const OCEAN_LAUNCH_PAD_BOOST_HORIZ = 14.5;
export const OCEAN_TNT_RADIUS = 25.5;

export const OCEAN_CONVEYOR_SPEC = {
  innerMin: 13.5,
  splitRadius: 29.0,
  outerMax: 46.0,
  innerBandVisualIn: 14.0,
  innerBandVisualOut: 28.0,
  outerBandVisualIn: 30.0,
  outerBandVisualOut: 45.2,
  innerSpeed: 28.0,
  outerSpeed: -32.0,
} as const;

export const OCEAN_SEESAW_SPEC = {
  torqueRadius: 46.0,
  torqueGain: 0.12,
  maxTiltRad: 0.19,
  idleWaveAmp: 0.03,
  gravitySlopeAccel: 44.0,
  tiltLerpRate: 2.6,
} as const;

export const OCEAN_AIRDROP_SPEC = {
  minRadius: 8.0,
  oceanMaxSpan: 34.0,
  islandMaxSpan: 38.0,
} as const;

export const AERIAL_COMBAT_SPEC = {
  coyoteTimeSec: 0.13,
  jetpackThrustAccel: 35.0,
  jetpackMaxAscentVel: 14.0,
  jetpackDrainPerSec: 0.44,
  jetpackRegenPerSec: 0.68,
  jetpackAirControlSpeed: 15.8,
  airSlamMinHeight: 3.0,
  airSlamDiveVel: -34.0,
  airSlamRadius: 12.5,
  airSlamKbAdd: 26.0,
  airSlamBaseForce: 24.5,
  airSlamLift: 13.5,
  missileMaxAmmo: 2,
  missileRechargeSec: 10.5,
  missileSpeed: 31.0,
  missileTurnRate: 4.9,
  missilePopArcSec: 0.36,
  missileBlastRadius: 7.2,
  missileKbAdd: 28.0,
  missileForce: 26.0,
  missileLifeSec: 4.2,
} as const;

export const OCEAN_SKY_PLATFORMS: readonly SkyPlatformSpec[] = Array.from({ length: 4 }, (_, index) => {
  const ang = (index / 4) * Math.PI * 2 + Math.PI / 4;
  const lx = Math.cos(ang) * 29.0;
  const lz = Math.sin(ang) * 29.0;
  const height = 6.4;
  return {
    index,
    lx,
    lz,
    x: BRAWL_ARENA.x + lx,
    z: BRAWL_ARENA.z + lz,
    height,
    topY: BRAWL_ARENA.deckY + height,
    radius: 7.8,
    legRadius: 1.55,
  };
});

export const OCEAN_COVER_PILLARS: readonly CoverPillarSpec[] = Array.from({ length: 4 }, (_, index) => {
  const ang = (index / 4) * Math.PI * 2;
  const lx = Math.cos(ang) * 21.5;
  const lz = Math.sin(ang) * 21.5;
  return {
    index,
    lx,
    lz,
    x: BRAWL_ARENA.x + lx,
    z: BRAWL_ARENA.z + lz,
    baseY: BRAWL_ARENA.deckY,
    height: 4.6,
    radius: 2.15,
  };
});

export const OCEAN_LAUNCH_PADS: readonly LaunchPadSpec[] = Array.from({ length: 4 }, (_, index) => {
  const angle = (index / 4) * Math.PI * 2 + Math.PI / 4;
  return {
    index,
    angle,
    x: BRAWL_ARENA.x + Math.cos(angle) * OCEAN_LAUNCH_PAD_RADIUS,
    z: BRAWL_ARENA.z + Math.sin(angle) * OCEAN_LAUNCH_PAD_RADIUS,
    boostY: OCEAN_LAUNCH_PAD_BOOST_Y,
    boostVx: -Math.cos(angle) * OCEAN_LAUNCH_PAD_BOOST_HORIZ,
    boostVz: -Math.sin(angle) * OCEAN_LAUNCH_PAD_BOOST_HORIZ,
  };
});

export function getMapTrampolineRadius(kind: ArenaMapKind, startRadius: number): number {
  if (kind === "ocean_deck") return OCEAN_LAUNCH_PAD_RADIUS;
  if (kind === "open_world") return 32.0;
  return Math.min(34.0, startRadius * 0.62);
}

export function getMapTntRadius(kind: ArenaMapKind, startRadius: number): number {
  if (kind === "ocean_deck") return OCEAN_TNT_RADIUS;
  if (kind === "open_world") return 22.0;
  return Math.min(24.0, startRadius * 0.42);
}

/** Pure SSOT ocean deck surface resolver (supports +6.4m Sky Platforms, Cover Pillar caps, Seesaw Tilt & 6 Outer Pads). */
export function computeOceanDeckFloorY(
  x: number,
  z: number,
  actorY: number,
  activeMapId: ArenaMapId,
  tiltX: number,
  tiltZ: number,
  outerPads: readonly OuterPadSurfaceLike[],
  enableUpperStructures = true
): number {
  const dx = x - BRAWL_ARENA.x;
  const dz = z - BRAWL_ARENA.z;
  const dist = Math.hypot(dx, dz);

  const tiltOffset =
    activeMapId === "pirate_seesaw" && enableUpperStructures
      ? dz * Math.sin(tiltX) - dx * Math.sin(tiltZ)
      : 0;

  if (enableUpperStructures && dist <= BRAWL_ARENA.coreRadius) {
    for (const plat of OCEAN_SKY_PLATFORMS) {
      if (Math.hypot(x - plat.x, z - plat.z) <= plat.radius) {
        const topH = plat.topY + tiltOffset;
        if (actorY >= topH - 1.55) return topH;
      }
    }
    for (const pil of OCEAN_COVER_PILLARS) {
      if (Math.hypot(x - pil.x, z - pil.z) <= pil.radius + 0.15) {
        const capH = pil.baseY + pil.height + tiltOffset;
        if (actorY >= capH - 1.2) return capH;
      }
    }
  }

  if (dist <= BRAWL_ARENA.podiumRadius) return BRAWL_ARENA.podiumY + tiltOffset;
  if (dist <= BRAWL_ARENA.coreRadius) return BRAWL_ARENA.deckY + tiltOffset;

  for (const pad of outerPads) {
    if (pad.sunk) continue;
    if (Math.hypot(x - pad.x, z - pad.z) <= pad.radius) {
      return pad.currentY;
    }
  }
  return -Infinity;
}

/** Pure SSOT horizontal drift acceleration (Seesaw gravity slide / Dual Neon Conveyor / Summit Gust Winds). */
export function computeDeckDriftForce(
  x: number,
  z: number,
  grounded: boolean,
  elapsedSec: number,
  activeMapId: ArenaMapId,
  tiltX: number,
  tiltZ: number
): { ax: number; az: number } {
  if (activeMapId === "summit_lighthouse") {
    const w = getMountainWindForce(elapsedSec);
    if (w.active) {
      const mult = grounded ? 0.72 : 1.05;
      return { ax: w.ax * mult, az: w.az * mult };
    }
    return { ax: 0, az: 0 };
  }

  if (!grounded) return { ax: 0, az: 0 };
  const dx = x - BRAWL_ARENA.x;
  const dz = z - BRAWL_ARENA.z;
  const dist = Math.hypot(dx, dz);
  if (dist > BRAWL_ARENA.coreRadius) return { ax: 0, az: 0 };

  if (activeMapId === "pirate_seesaw") {
    return {
      ax: Math.sin(tiltZ) * OCEAN_SEESAW_SPEC.gravitySlopeAccel,
      az: -Math.sin(tiltX) * OCEAN_SEESAW_SPEC.gravitySlopeAccel,
    };
  }

  if (activeMapId === "turbo_conveyor" && dist >= OCEAN_CONVEYOR_SPEC.innerMin && dist <= OCEAN_CONVEYOR_SPEC.outerMax) {
    const tx = -dz / (dist || 1);
    const tz = dx / (dist || 1);
    const spd = dist < OCEAN_CONVEYOR_SPEC.splitRadius ? OCEAN_CONVEYOR_SPEC.innerSpeed : OCEAN_CONVEYOR_SPEC.outerSpeed;
    return { ax: tx * spd, az: tz * spd };
  }

  return { ax: 0, az: 0 };
}

/** Pushes a fighter cleanly out of the 4 solid cover pillars and 4 sky-platform support columns. */
export function resolveOceanCoverCollisionXZ(pos: { x: number; y: number; z: number }, actorRadius = 0.78): void {
  for (const pil of OCEAN_COVER_PILLARS) {
    if (pos.y > pil.baseY + pil.height - 0.25 || pos.y + 1.9 < pil.baseY) continue;
    const dx = pos.x - pil.x;
    const dz = pos.z - pil.z;
    const minD = pil.radius + actorRadius;
    const d = Math.hypot(dx, dz);
    if (d < minD) {
      const nx = d > 0.001 ? dx / d : 1;
      const nz = d > 0.001 ? dz / d : 0;
      pos.x = pil.x + nx * minD;
      pos.z = pil.z + nz * minD;
    }
  }
  for (const plat of OCEAN_SKY_PLATFORMS) {
    if (pos.y >= plat.topY - 0.95 || pos.y + 1.9 < BRAWL_ARENA.deckY) continue;
    const dx = pos.x - plat.x;
    const dz = pos.z - plat.z;
    const minD = plat.legRadius + actorRadius;
    const d = Math.hypot(dx, dz);
    if (d < minD) {
      const nx = d > 0.001 ? dx / d : 1;
      const nz = d > 0.001 ? dz / d : 0;
      pos.x = plat.x + nx * minD;
      pos.z = plat.z + nz * minD;
    }
  }
}

/** Returns true if a projectile or homing missile hits a solid cover pillar or sky-platform slab. */
export function checkOceanCoverProjectileHit(x: number, y: number, z: number, projRadius = 0.65): boolean {
  for (const pil of OCEAN_COVER_PILLARS) {
    if (y < pil.baseY - 0.4 || y > pil.baseY + pil.height + projRadius) continue;
    if (Math.hypot(x - pil.x, z - pil.z) <= pil.radius + projRadius) {
      return true;
    }
  }
  for (const plat of OCEAN_SKY_PLATFORMS) {
    if (y >= plat.topY - 0.95 && y <= plat.topY + 0.25) {
      if (Math.hypot(x - plat.x, z - plat.z) <= plat.radius + projRadius * 0.5) {
        return true;
      }
    }
  }
  return false;
}
