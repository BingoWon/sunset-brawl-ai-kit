// Pure Zero-Three.js Deterministic 1,240m x 1,240m Five-Tribe Archipelago Heightfield & Tide Math
// Shared 1:1 between the 3D WebGL game (terrain.ts) AND the pure-Node 52-Core RL Simulator (BrawlSimCore.ts)!

import {
  ISLAND_RADIUS,
  WATER_LEVEL,
  LIGHTHOUSE_POS,
  PLAYER_SPAWN,
  CAVE_CENTER,
  CABIN_POS,
  SILENCE_SPHERE_POS,
  CROAKUS_POS,
  GRANITUS_POS,
  TOWERS,
} from "../config/constants";
import { BRAWL_ARENA } from "../config/brawlerClasses";

function hash2(ix: number, iz: number): number {
  let n = ix * 374761393 + iz * 668265263;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function valueNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x: number, z: number): number {
  let v = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * (valueNoise(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.48;
  }
  return v;
}

function gaussian(dx: number, dz: number, radius: number, height: number): number {
  const d2 = dx * dx + dz * dz;
  return height * Math.exp(-d2 / (2 * radius * radius));
}

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return Math.hypot(px - ax, pz - az);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - bx, pz - bz);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

const TRAILS: readonly (readonly [number, number, number, number])[] = [
  [0, 224, 0, 128],
  [0, 128, -14, 52],
  [-14, 52, 0, -16],
  [0, 165, 96, 84],
  [96, 84, 174, -18],
  [174, -18, 222, -62],
  [0, 165, -96, 88],
  [-96, 88, -168, 12],
  [-168, 12, -202, -24],
  [-202, -24, -222, -48],
  [-202, -24, -176, -82],
  [0, -16, 14, -138],
  [14, -138, 18, -254],
];

export function getWaterLevel(timeLeftSec: number): number {
  if (timeLeftSec >= 180) return WATER_LEVEL;
  if (timeLeftSec >= 90) {
    const t = (180 - timeLeftSec) / 90;
    return WATER_LEVEL + t * 1.1;
  }
  const t = Math.max(0, Math.min(1, (90 - timeLeftSec) / 90));
  return WATER_LEVEL + 1.1 + t * t * 3.4;
}

export function getTrailFactor(x: number, z: number): number {
  let minD = 999;
  for (const [ax, az, bx, bz] of TRAILS) {
    const d = distToSegment(x, z, ax, az, bx, bz);
    if (d < minD) minD = d;
  }
  return 1 - smoothstep(3.8, 10.5, minD);
}

export function getHeight(x: number, z: number): number {
  const angle = Math.atan2(z, x);
  const coastWarp =
    1 +
    0.11 * Math.sin(angle * 3 + 0.45) +
    0.07 * Math.cos(angle * 5 - 1.1) +
    0.05 * Math.sin(angle * 7 + 1.9);
  const effRadius = ISLAND_RADIUS * coastWarp;
  const r = Math.hypot(x, z);
  const normR = r / effRadius;

  const islandMask = 1 - smoothstep(0.64, 1.02, normR);
  let h = -4.8 + islandMask * 11.8;

  const hills =
    fbm(x * 0.0056 + 4.3, z * 0.0056 - 2.7) * 15.2 +
    fbm(x * 0.014 - 8.1, z * 0.014 + 5.2) * 3.1;
  h += hills * smoothstep(1.0, 0.22, normR);

  // Scenic outer ridges around the 5-tribe archipelago
  h += gaussian(x - 140, z - 160, 68, 12.0);
  h += gaussian(x + 155, z - 150, 72, 12.5);
  h += gaussian(x - 275, z + 130, 70, 11.5);
  h += gaussian(x + 260, z + 145, 72, 11.0);
  h += gaussian(x - 310, z - 185, 76, 16.0);
  h += gaussian(x + 315, z - 210, 78, 17.0);

  // West Turquoise Water Park Lagoon
  const dLagoon = Math.hypot(x + 148, z - 52);
  h -= (1 - smoothstep(18, 48, dLagoon)) * 9.8;

  // East Crimson Red-Rock Canyon twin mesas
  h += gaussian(x - 184, z + 98, 30, 26.5);
  h += gaussian(x - 242, z + 22, 28, 24.5);

  // Central Lighthouse & Hot-Air Balloon Summit Peak
  h += gaussian(x - LIGHTHOUSE_POS.x, z - LIGHTHOUSE_POS.z, 76, 33.5);

  const dLight = Math.hypot(x - LIGHTHOUSE_POS.x, z - LIGHTHOUSE_POS.z);
  const lightFlat = 1 - smoothstep(16.5, 34, dLight);
  h = h * (1 - lightFlat) + 39.0 * lightFlat;

  // East Canyon walkable floor
  const dCanyonWalk = distToSegment(x, z, 154, -4, 222, -62);
  const canyonFloor = 1 - smoothstep(14, 28, dCanyonWalk);
  h = h * (1 - canyonFloor) + 19.5 * canyonFloor;

  // North Bioluminescent Cave floor
  const dCave = Math.hypot(x - CAVE_CENTER.x, z - CAVE_CENTER.z);
  const caveFloor = 1 - smoothstep(30, 50, dCave);
  h = h * (1 - caveFloor) + 14.0 * caveFloor;

  // South Hostel Village plaza + spawn flat
  const dSpawn = Math.hypot(x - PLAYER_SPAWN.x, z - PLAYER_SPAWN.z);
  const spawnFlat = 1 - smoothstep(26, 48, dSpawn);
  h = h * (1 - spawnFlat) + 9.2 * spawnFlat;

  const dCabin = Math.hypot(x - CABIN_POS.x, z - CABIN_POS.z);
  const cabinFlat = 1 - smoothstep(16, 30, dCabin);
  h = h * (1 - cabinFlat) + 9.2 * cabinFlat;

  // West Frog King Throne & Silent Sanctuary plateaus
  const dCroak = Math.hypot(x - CROAKUS_POS.x, z - CROAKUS_POS.z);
  const croakFlat = 1 - smoothstep(18, 34, dCroak);
  h = h * (1 - croakFlat) + 12.0 * croakFlat;

  const dSilence = Math.hypot(x - SILENCE_SPHERE_POS.x, z - SILENCE_SPHERE_POS.z);
  const silFlat = 1 - smoothstep(20, 36, dSilence);
  h = h * (1 - silFlat) + 15.5 * silFlat;

  const dGran = Math.hypot(x - GRANITUS_POS.x, z - GRANITUS_POS.z);
  const granFlat = 1 - smoothstep(12, 24, dGran);
  h = h * (1 - granFlat) + 19.5 * granFlat;

  for (const tw of TOWERS) {
    const d = Math.hypot(x - tw.x, z - tw.z);
    const flat = 1 - smoothstep(11.5, 25.0, d);
    h = h * (1 - flat) + tw.plateauHeight * flat;
  }

  // Sunset Brawler Floating Stadium Turquoise Bay Lagoon (spacious 96m deck + 62.5m outer pads!)
  const dBrawlBay = Math.hypot(x - BRAWL_ARENA.x, z - BRAWL_ARENA.z);
  const bayCarve = 1 - smoothstep(82, BRAWL_ARENA.lagoonRadius, dBrawlBay);
  h = h * (1 - bayCarve) + -6.8 * bayCarve;

  return h;
}

export function getNormal(x: number, z: number): { x: number; y: number; z: number } {
  const e = 1.2;
  const nx = getHeight(x - e, z) - getHeight(x + e, z);
  const ny = 2 * e;
  const nz = getHeight(x, z - e) - getHeight(x, z + e);
  const len = Math.hypot(nx, ny, nz) || 1;
  return { x: nx / len, y: ny / len, z: nz / len };
}

export function getMinFootprintHeight(x: number, z: number, radius: number): number {
  let minH = getHeight(x, z);
  if (radius <= 0.15) return minH;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const h = getHeight(x + Math.cos(ang) * radius, z + Math.sin(ang) * radius);
    if (h < minH) minH = h;
  }
  return minH;
}
