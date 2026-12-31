// 1:1 Faithful Pure-TypeScript Headless Deterministic Multi-Map & Open-World Simulation Core
// Zero Three.js / DOM dependencies -> runs across ALL 7 maps (96m Multi-Tier Ocean Decks + Canyon + Frost + Summit + 1,240m Open World)
// Directly shares ARENA_MAPS, arenaPhysicsSpec (SSOT), getHeight, BRAWLER_CLASSES, BRAWL_ARENA & BRAWL_TUNING with the real 3D WebGL game!

import {
  ALL_ARENA_MAP_IDS,
  OPEN_WORLD_FINAL_ZONES,
  getArenaMapDef,
  isGeyserErupting,
  type ArenaMapId,
} from "../config/arenaMaps";
import {
  AERIAL_COMBAT_SPEC,
  OCEAN_AIRDROP_SPEC,
  OCEAN_DECK_PICKUP_RADIUS,
  OCEAN_LAUNCH_PAD_BOOST_HORIZ,
  OCEAN_LAUNCH_PAD_BOOST_Y,
  OCEAN_SEESAW_SPEC,
  OCEAN_SKY_PLATFORMS,
  OCEAN_SPAWN_RADIUS,
  checkOceanCoverProjectileHit,
  computeDeckDriftForce,
  computeOceanDeckFloorY,
  getMapTntRadius,
  getMapTrampolineRadius,
  resolveOceanCoverCollisionXZ,
} from "../config/arenaPhysicsSpec";
import {
  BRAWLER_CLASSES,
  BRAWL_ARENA,
  BRAWL_MATCH_DURATION_SEC,
  BRAWL_STARTING_LIVES,
  MYSTERY_LOOTS,
  getBrawlerClass,
  type BrawlerClassId,
  type DroneDropKind,
  type MysteryLootKind,
} from "../config/brawlerClasses";
import {
  CLASS_DEFAULT_SHIELD,
  CLASS_DEFAULT_WEAPON,
  getShieldDef,
  getWeaponDef,
  getWeaponTierMult,
  pickBiomeWeapon,
  pickRandomShield,
  type WeaponStatusKind,
  type WeaponTier,
} from "../config/weaponArsenal";
import { BRAWL_TUNING } from "../config/brawlTuning";
import { BOUNCE_SHROOM_SPOTS, CANNON_SPOTS } from "../config/constants";
import { getHeight } from "../core/terrainMath";
import {
  OBS_DIM,
  makeRng,
  type NeuralPolicyRunner,
  type PolicyActionOutput,
  type PolicyLike,
} from "./NeuralPolicy";

export const SIM_DT = 1 / 30; // 30 Hz fixed-step deterministic simulation (5,400 max steps per 3:00 match)
const CLASS_INDEX: Record<BrawlerClassId, number> = {
  keyboard: 0,
  sonic: 1,
  plunger: 2,
  frost: 3,
  hammer: 4,
  mech: 5,
};

export interface SimFighterState {
  readonly idx: number;
  readonly id: string;
  readonly classId: BrawlerClassId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  grounded: boolean;
  airJumpsLeft: number;
  coyoteTimer: number;
  prevJumpPressed: boolean;
  jetpackFuel: number;
  jetpackActive: boolean;
  airSlamming: boolean;
  airSlamStartY: number;
  missileCd: number;
  lives: number;
  kb: number;
  kos: number;
  deaths: number;
  selfFalls: number;
  score: number;
  stunTimer: number;
  freezeTimer: number;
  floatTimer: number;
  slowTimer: number;
  shieldTimer: number;
  guardTimer: number;
  guardAge: number;
  invulnTimer: number;
  chargeTimer: number;
  dodgeCd: number;
  primaryCd: number;
  qCd: number;
  eCd: number;
  droneDropCd: number;
  respawnTimer: number;
  droneMode: boolean;
  starterWeaponId: string;
  weaponId: string;
  weaponTier: WeaponTier;
  weaponAmmo: number;
  shieldId: string;
  shieldHp: number;
  barrageWavesLeft: number;
  barrageTimer: number;
  sweeperImmunity: number;
  carryingIdx: number; // -1 none
  carryTimer: number;
  beingCarriedByIdx: number; // -1 none
  grabCd: number;
  cannonCd: number;
  lastAttackerIdx: number; // -1 none, -2 sweeper, -3 tnt, -4 banana, -5 boss, >=0 fighter idx
  lastAttackerKind: string;
  lastAttackerTimer: number;
  // Per-fighter telemetry
  survivalSec: number;
  crownSec: number;
  maxKb: number;
  distMoved: number;
  distCenterAccum: number;
  distCenterSamples: number;
  primaryUses: number;
  qUses: number;
  eUses: number;
  dodgeUses: number;
  jumpUses: number;
  grabUses: number;
  parryDeflects: number;
  cannonLaunches: number;
  hitsLanded: number;
  qHitsLanded: number;
  eHitsLanded: number;
  swapEdgeCheeses: number;
  shieldReflects: number;
  cratePickups: number;
  becameDroneAtSec: number;
  droneDrops: number;
  droneTrapHits: number;
  droneCausedKOs: number;
  hookKOs: number;
  freezeKOs: number;
  allyRobotKOs: number;
  sharkKOs: number;
}

interface SimOuterPad {
  readonly index: number;
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  readonly sinkAtTimeLeft: number;
  currentY: number;
  warning: boolean;
  sunk: boolean;
}

interface SimProjectile {
  ownerIdx: number;
  ownerTag: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  kbAdd: number;
  force: number;
  radius: number;
  blastRadius: number;
  statusKind: WeaponStatusKind;
  statusSec: number;
  pullStrength: number;
  bouncesLeft: number;
  homingTurnRate: number;
  homingTargetIdx?: number;
  isHomingMissile?: boolean;
  popArcTimer?: number;
  life: number;
}

interface SimWorldPickup {
  kind: "weapon" | "shield";
  weaponId?: string;
  weaponTier: WeaponTier;
  shieldId?: string;
  x: number;
  y: number;
  z: number;
  active: boolean;
  respawnTimer: number;
}

interface SimCrate {
  id: number;
  loot: MysteryLootKind;
  x: number;
  y: number;
  z: number;
  landingTimer: number;
}

interface SimBanana {
  ownerIdx: number;
  fromDrone: boolean;
  x: number;
  y: number;
  z: number;
  life: number;
}

interface SimTnt {
  x: number;
  y: number;
  z: number;
  active: boolean;
  respawnTimer: number;
  fuseTimer: number;
  temporary: boolean;
  ownerIdx: number;
  fromDrone: boolean;
}

interface SimZone {
  kind: "voice_mist" | "blizzard";
  ownerIdx: number;
  fromDrone: boolean;
  x: number;
  y: number;
  z: number;
  radius: number;
  life: number;
}

interface SimAllyRobot {
  ownerIdx: number;
  x: number;
  y: number;
  z: number;
  life: number;
  attackCd: number;
}

interface SimBoss {
  active: boolean;
  spawned: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  kb: number;
  slamCd: number;
  lastAttackerIdx: number;
}

export interface FighterMatchSummary {
  readonly idx: number;
  readonly classId: BrawlerClassId;
  readonly won: boolean;
  readonly rank: number;
  readonly fitness: number;
  readonly score: number;
  readonly kos: number;
  readonly deaths: number;
  readonly selfFalls: number;
  readonly livesLeft: number;
  readonly survivalSec: number;
  readonly crownSec: number;
  readonly maxKb: number;
  readonly avgDistCenter: number;
  readonly distMoved: number;
  readonly primaryUses: number;
  readonly qUses: number;
  readonly eUses: number;
  readonly dodgeUses: number;
  readonly jumpUses: number;
  readonly grabUses: number;
  readonly parryDeflects: number;
  readonly cannonLaunches: number;
  readonly hitsLanded: number;
  readonly qHitsLanded: number;
  readonly eHitsLanded: number;
  readonly swapEdgeCheeses: number;
  readonly shieldReflects: number;
  readonly cratePickups: number;
  readonly becameDroneAtSec: number;
  readonly droneDrops: number;
  readonly droneTrapHits: number;
  readonly droneCausedKOs: number;
  readonly hookKOs: number;
  readonly freezeKOs: number;
  readonly allyRobotKOs: number;
  readonly sharkKOs: number;
}

export interface MatchTelemetry {
  readonly seed: number;
  readonly mapId: ArenaMapId;
  readonly durationSec: number;
  readonly endedByTimeout: boolean;
  readonly winnerIdx: number;
  readonly winnerClass: BrawlerClassId;
  readonly leadChanges: number;
  readonly totalKOs: number;
  readonly stormKOs: number;
  readonly grabKOs: number;
  readonly cannonLaunches: number;
  readonly geyserBoosts: number;
  readonly parryDeflects: number;
  readonly koTimeBuckets: [number, number, number, number];
  readonly koKbSum: number;
  readonly koKbCount: number;
  readonly sweeperHits: number;
  readonly sweeperKOs: number;
  readonly trampolineUses: number;
  readonly tntBooms: number;
  readonly tntKOs: number;
  readonly bananaSlips: number;
  readonly bananaKOs: number;
  readonly cratesSpawned: number;
  readonly cratesClaimed: number;
  readonly bossSpawned: boolean;
  readonly bossKOsDealt: number;
  readonly bossDefeated: boolean;
  readonly killPairs: Array<[BrawlerClassId, BrawlerClassId]>;
  readonly fighters: FighterMatchSummary[];
}

export interface ObservationContext {
  readonly classId: BrawlerClassId;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly vx: number;
  readonly vy: number;
  readonly vz: number;
  readonly grounded: boolean;
  readonly kb: number;
  readonly lives: number;
  readonly hasCrown: boolean;
  readonly isDrone: boolean;
  readonly onOuterPad: boolean;
  readonly outerPadSinkingSoon: boolean;
  readonly primaryReady: boolean;
  readonly qReady: boolean;
  readonly eReady: boolean;
  readonly dodgeReady: boolean;
  readonly hasSuperWeapon: boolean;
  readonly shielded: boolean;
  readonly frozen: boolean;
  readonly inBlizzard: boolean;
  readonly timeLeft: number;
  readonly activePads: number;
  readonly rivalRelX: number;
  readonly rivalRelZ: number;
  readonly rivalDist: number;
  readonly rivalKb: number;
  readonly rivalHasCrown: boolean;
  readonly rivalEdgeDist: number;
  readonly rivalFrozen: boolean;
  readonly rivalShielded: boolean;
  readonly crownRelX: number;
  readonly crownRelZ: number;
  readonly crownFree: boolean;
  readonly crateRelX: number;
  readonly crateRelZ: number;
  readonly hasCrate: boolean;
  readonly sweeperDanger: number;
  readonly tntRelDist: number;
  readonly bossActive: boolean;
  readonly bossRelDist: number;
  // v5.0 Multi-Map & Open-World Spatial/Physics Context (+12 dims -> 60 total!)
  readonly centerX?: number;
  readonly centerZ?: number;
  readonly safeRadius?: number;
  readonly isOpenWorldOrIsland?: boolean;
  readonly tiltX?: number;
  readonly tiltZ?: number;
  readonly driftAx?: number;
  readonly driftAz?: number;
  readonly isIceSurface?: boolean;
  readonly hazardThreat?: number;
  readonly cannonRelX?: number;
  readonly cannonRelZ?: number;
  readonly canGrabOrCarrying?: boolean;
  readonly chaosActive?: boolean;
  // v6.0 Full 60-Weapon + 15-Breakable-Shield Arsenal Features (+4 dims -> 64 total!)
  readonly weaponRange?: number;
  readonly weaponTier?: number;
  readonly shieldHpRatio?: number;
  readonly pickupUpgradeUrgency?: number;
}

/** Shared 60-dim normalized observation encoder — used 1:1 by BOTH BrawlSimCore AND real 3D BrawlerAiManager! */
export function encodeObservation(ctx: ObservationContext, out: Float32Array): void {
  const cx = ctx.centerX ?? BRAWL_ARENA.x;
  const cz = ctx.centerZ ?? BRAWL_ARENA.z;
  const safeR = Math.max(20, ctx.safeRadius ?? BRAWL_ARENA.coreRadius);
  const rx = ctx.x - cx;
  const rz = ctx.z - cz;
  const distCenter = Math.hypot(rx, rz);
  const distEdge = Math.max(-20, safeR - distCenter);
  const normSpan = Math.max(28, safeR);

  let k = 0;
  // 0..13: Self Spatial & Vital State relative to LIVE Arena Center & Safe Radius (14)
  out[k++] = Math.max(-1.5, Math.min(1.5, rx / normSpan));
  out[k++] = Math.max(-1.5, Math.min(1.5, rz / normSpan));
  out[k++] = Math.min(1.5, distCenter / normSpan);
  out[k++] = Math.max(-0.8, Math.min(1.2, distEdge / Math.min(48, safeR)));
  out[k++] = ctx.onOuterPad ? 1 : 0;
  out[k++] = ctx.outerPadSinkingSoon ? 1 : 0;
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.vx / 28));
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.vz / 28));
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.vy / 20));
  out[k++] = ctx.grounded ? 1 : 0;
  out[k++] = Math.min(1.5, ctx.kb / 160);
  out[k++] = ctx.lives / 3;
  out[k++] = ctx.hasCrown ? 1 : 0;
  out[k++] = ctx.isDrone ? 1 : 0;

  // 14..23: Self Cooldowns & Match Context (10)
  out[k++] = ctx.primaryReady ? 1 : 0;
  out[k++] = ctx.qReady ? 1 : 0;
  out[k++] = ctx.eReady ? 1 : 0;
  out[k++] = ctx.dodgeReady ? 1 : 0;
  out[k++] = ctx.hasSuperWeapon ? 1 : 0;
  out[k++] = ctx.shielded ? 1 : 0;
  out[k++] = ctx.frozen ? 1 : 0;
  out[k++] = ctx.inBlizzard ? 1 : 0;
  out[k++] = Math.max(0, Math.min(1, ctx.timeLeft / BRAWL_MATCH_DURATION_SEC));
  out[k++] = ctx.activePads / 6;

  // 24..29: Class One-Hot (6)
  const cIdx = CLASS_INDEX[ctx.classId] ?? 0;
  for (let i = 0; i < 6; i++) out[k++] = i === cIdx ? 1 : 0;

  // 30..37: Nearest Living Rival (8)
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.rivalRelX / 36));
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.rivalRelZ / 36));
  out[k++] = Math.min(1.5, ctx.rivalDist / 48);
  out[k++] = Math.min(1.5, ctx.rivalKb / 160);
  out[k++] = ctx.rivalHasCrown ? 1 : 0;
  out[k++] = Math.max(-0.8, Math.min(1.2, ctx.rivalEdgeDist / Math.min(48, safeR)));
  out[k++] = ctx.rivalFrozen ? 1 : 0;
  out[k++] = ctx.rivalShielded ? 1 : 0;

  // 38..43: Crown & Mystery Crate Objectives (6)
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.crownRelX / 42));
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.crownRelZ / 42));
  out[k++] = ctx.crownFree ? 1 : 0;
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.crateRelX / 42));
  out[k++] = Math.max(-1.5, Math.min(1.5, ctx.crateRelZ / 42));
  out[k++] = ctx.hasCrate ? 1 : 0;

  // 44..47: Arena Hazards & Mid-Match Boss (4)
  out[k++] = Math.max(0, Math.min(1, ctx.sweeperDanger));
  out[k++] = Math.min(1.5, ctx.tntRelDist / 18);
  out[k++] = ctx.bossActive ? 1 : 0;
  out[k++] = Math.min(1.5, ctx.bossRelDist / 36);

  // 48..59: v5.0 Multi-Map, Open-World & Physical Comedy Features (12)
  out[k++] = ctx.isOpenWorldOrIsland ? 1 : 0;
  out[k++] = Math.min(2.5, safeR / 100);
  out[k++] = Math.max(-1.2, Math.min(1.2, (ctx.tiltX ?? 0) / 0.25));
  out[k++] = Math.max(-1.2, Math.min(1.2, (ctx.tiltZ ?? 0) / 0.25));
  out[k++] = Math.max(-1.5, Math.min(1.5, (ctx.driftAx ?? 0) / 30));
  out[k++] = Math.max(-1.5, Math.min(1.5, (ctx.driftAz ?? 0) / 30));
  out[k++] = ctx.isIceSurface ? 1 : 0;
  out[k++] = Math.max(0, Math.min(1, ctx.hazardThreat ?? 0));
  out[k++] = Math.max(-1.5, Math.min(1.5, (ctx.cannonRelX ?? 0) / 60));
  out[k++] = Math.max(-1.5, Math.min(1.5, (ctx.cannonRelZ ?? 0) / 60));
  out[k++] = ctx.canGrabOrCarrying ? 1 : 0;
  out[k++] = ctx.chaosActive ? 1 : 0;

  // 60..63: v6.0 Full 60-Weapon + 15-Breakable-Shield Context (4)
  out[k++] = Math.max(0, Math.min(1.2, (ctx.weaponRange ?? 22) / 36));
  out[k++] = Math.max(0, Math.min(1, ((ctx.weaponTier ?? 1) - 1) / 2));
  out[k++] = Math.max(0, Math.min(1, ctx.shieldHpRatio ?? 1));
  out[k++] = Math.max(0, Math.min(1, ctx.pickupUpgradeUrgency ?? 0));
}

/** Runs one complete 4-player 3-minute match across ANY of the 7 Ocean / Island / Open-World maps! */
export function runHeadlessMatch(params: {
  seed: number;
  mapId?: ArenaMapId;
  classes: readonly [BrawlerClassId, BrawlerClassId, BrawlerClassId, BrawlerClassId];
  policies: readonly [PolicyLike, PolicyLike, PolicyLike, PolicyLike];
  runner: NeuralPolicyRunner;
  exploreNoise?: number;
  initialWeaponTier?: WeaponTier;
}): MatchTelemetry {
  const rng = makeRng(params.seed);
  const T = BRAWL_TUNING;
  const explore = params.exploreNoise ?? 0;

  const mapId: ArenaMapId = params.mapId ?? ALL_ARENA_MAP_IDS[Math.abs(params.seed) % ALL_ARENA_MAP_IDS.length];
  const mapDef = getArenaMapDef(mapId);
  const isOceanDeck = mapDef.kind === "ocean_deck";
  const openTargetZone = OPEN_WORLD_FINAL_ZONES[Math.floor(rng() * OPEN_WORLD_FINAL_ZONES.length)];

  let liveCenterX = mapDef.centerX;
  let liveCenterZ = mapDef.centerZ;
  let liveCenterY = isOceanDeck ? BRAWL_ARENA.deckY : getHeight(liveCenterX, liveCenterZ);
  let liveSafeRadius = mapDef.startRadius;
  let tiltX = 0;
  let tiltZ = 0;

  // Mid-match Chaos Events state (faithful to PartyChaosDirector!)
  let chaosEvent: "none" | "low_gravity" | "big_head_fury" | "tidal_wave" = "none";
  let chaosTimer = 0;
  let chaosSlot1Fired = false;
  let chaosSlot2Fired = false;
  let waveActive = false;
  let waveProgress = -1;
  let waveDirX = 1;
  let waveDirZ = 0;
  let waveCooldown = 1.0;

  // 1. Initialize 4 fighters across map-appropriate dry-land / deck spawn ring
  const openSpawnSpots = [
    { x: 0, z: 214 },
    { x: 96, z: 18 },
    { x: -94, z: 16 },
    { x: 10, z: -108 },
  ];
  const fighters: SimFighterState[] = params.classes.map((classId, idx) => {
    let x: number;
    let z: number;
    let y: number;
    if (mapDef.kind === "open_world") {
      const sp = openSpawnSpots[idx % openSpawnSpots.length];
      x = sp.x + (rng() - 0.5) * 14;
      z = sp.z + (rng() - 0.5) * 14;
      y = getHeight(x, z) + 0.3;
    } else {
      const ang = (idx / 4) * Math.PI * 2 + 0.35;
      const spawnR = isOceanDeck ? OCEAN_SPAWN_RADIUS : mapDef.spawnRadius;
      x = mapDef.centerX + Math.cos(ang) * spawnR;
      z = mapDef.centerZ + Math.sin(ang) * spawnR;
      y = isOceanDeck ? BRAWL_ARENA.deckY + 0.2 : Math.max(4.0, getHeight(x, z)) + 0.3;
    }
    return {
      idx,
      id: `f_${idx}`,
      classId,
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: Math.atan2(x - liveCenterX, z - liveCenterZ),
      grounded: true,
      airJumpsLeft: T.airJumpsMax,
      coyoteTimer: 0,
      prevJumpPressed: false,
      jetpackFuel: 1.0,
      jetpackActive: false,
      airSlamming: false,
      airSlamStartY: y,
      missileCd: 8.0 + idx * 2.5,
      lives: BRAWL_STARTING_LIVES,
      kb: 0,
      kos: 0,
      deaths: 0,
      selfFalls: 0,
      score: 0,
      stunTimer: 0,
      freezeTimer: 0,
      floatTimer: 0,
      slowTimer: 0,
      shieldTimer: 0,
      guardTimer: 0,
      guardAge: 0,
      invulnTimer: 1.5,
      chargeTimer: 0,
      dodgeCd: 0,
      primaryCd: 0,
      qCd: 0,
      eCd: 0,
      droneDropCd: 0,
      respawnTimer: 0,
      droneMode: false,
      starterWeaponId: CLASS_DEFAULT_WEAPON[classId],
      weaponId: CLASS_DEFAULT_WEAPON[classId],
      weaponTier: params.initialWeaponTier ?? 1,
      weaponAmmo: -1,
      shieldId: CLASS_DEFAULT_SHIELD[classId],
      shieldHp: getShieldDef(CLASS_DEFAULT_SHIELD[classId]).maxHp,
      barrageWavesLeft: 0,
      barrageTimer: 0,
      sweeperImmunity: 0,
      carryingIdx: -1,
      carryTimer: 0,
      beingCarriedByIdx: -1,
      grabCd: 0,
      cannonCd: 0,
      lastAttackerIdx: -1,
      lastAttackerKind: "",
      lastAttackerTimer: 0,
      survivalSec: 0,
      crownSec: 0,
      maxKb: 0,
      distMoved: 0,
      distCenterAccum: 0,
      distCenterSamples: 0,
      primaryUses: 0,
      qUses: 0,
      eUses: 0,
      dodgeUses: 0,
      jumpUses: 0,
      grabUses: 0,
      parryDeflects: 0,
      cannonLaunches: 0,
      hitsLanded: 0,
      qHitsLanded: 0,
      eHitsLanded: 0,
      swapEdgeCheeses: 0,
      shieldReflects: 0,
      cratePickups: 0,
      becameDroneAtSec: -1,
      droneDrops: 0,
      droneTrapHits: 0,
      droneCausedKOs: 0,
      hookKOs: 0,
      freezeKOs: 0,
      allyRobotKOs: 0,
      sharkKOs: 0,
    };
  });

  // 2. Arena State: 6 outer pads, 4 trampolines, 4 respawning TNT barrels, World Weapon/Shield Pedestals, Crown, Crates, Boss
  const outerPads: SimOuterPad[] = [];
  const worldPickups: SimWorldPickup[] = [];
  if (isOceanDeck) {
    // Exact 1:1 mirror of BrawlerArena.ts: 4 High-Tier Pedestals atop the +6.4m Sky Platforms + 4 Deck Pedestals!
    for (let pi = 0; pi < OCEAN_SKY_PLATFORMS.length; pi++) {
      const plat = OCEAN_SKY_PLATFORMS[pi];
      const tier = (pi === 0 || pi === 2 ? 3 : 2) as WeaponTier;
      worldPickups.push({
        kind: "weapon",
        weaponId: pickBiomeWeapon(mapId, rng, tier >= 3).id,
        weaponTier: tier,
        x: plat.x,
        y: plat.topY,
        z: plat.z,
        active: true,
        respawnTimer: 0,
      });
    }
    for (let pi = 0; pi < 4; pi++) {
      const ang = (pi / 4) * Math.PI * 2 + 0.12;
      const isShield = pi === 1 || pi === 3;
      const tier = (pi % 2 === 0 ? 2 : 1) as WeaponTier;
      worldPickups.push({
        kind: isShield ? "shield" : "weapon",
        weaponId: isShield ? undefined : pickBiomeWeapon(mapId, rng, false).id,
        weaponTier: tier,
        shieldId: isShield ? pickRandomShield(rng).id : undefined,
        x: BRAWL_ARENA.x + Math.cos(ang) * OCEAN_DECK_PICKUP_RADIUS,
        y: BRAWL_ARENA.deckY,
        z: BRAWL_ARENA.z + Math.sin(ang) * OCEAN_DECK_PICKUP_RADIUS,
        active: true,
        respawnTimer: 0,
      });
    }
  } else {
    const pCount = mapDef.kind === "open_world" ? 12 : 8;
    const pR = mapDef.kind === "open_world" ? 120.0 : Math.min(24, mapDef.startRadius * 0.52);
    for (let pi = 0; pi < pCount; pi++) {
      const ang = (pi / pCount) * Math.PI * 2 + 0.2;
      const scale = mapDef.kind === "open_world" ? (pi % 2 === 0 ? 0.55 : 1.0) : 1.0;
      const px = mapDef.centerX + Math.cos(ang) * pR * scale;
      const pz = mapDef.centerZ + Math.sin(ang) * pR * scale;
      const py = Math.max(4, getHeight(px, pz));
      const isShield = pi % 4 === 2;
      const tier = (pi % 4 === 0 ? 3 : pi % 2 === 0 ? 2 : 1) as WeaponTier;
      worldPickups.push({
        kind: isShield ? "shield" : "weapon",
        weaponId: isShield ? undefined : pickBiomeWeapon(mapId, rng, tier >= 3).id,
        weaponTier: tier,
        shieldId: isShield ? pickRandomShield(rng).id : undefined,
        x: px,
        y: py,
        z: pz,
        active: true,
        respawnTimer: 0,
      });
    }
  }
  for (let i = 0; i < BRAWL_ARENA.outerPadCount; i++) {
    const angle = (i / BRAWL_ARENA.outerPadCount) * Math.PI * 2 + Math.PI / 6;
    outerPads.push({
      index: i,
      x: BRAWL_ARENA.x + Math.cos(angle) * BRAWL_ARENA.outerRingDist,
      z: BRAWL_ARENA.z + Math.sin(angle) * BRAWL_ARENA.outerRingDist,
      radius: BRAWL_ARENA.outerPadRadius,
      sinkAtTimeLeft: T.padSinkTimes[i % T.padSinkTimes.length],
      currentY: BRAWL_ARENA.outerPadY,
      warning: false,
      sunk: false,
    });
  }

  const trRadius = getMapTrampolineRadius(mapDef.kind, mapDef.startRadius);
  const tntRadius = getMapTntRadius(mapDef.kind, mapDef.startRadius);
  const trampolines = Array.from({ length: 4 }, (_, i) => {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tx = mapDef.centerX + Math.cos(ang) * trRadius;
    const tz = mapDef.centerZ + Math.sin(ang) * trRadius;
    return {
      x: tx,
      y: isOceanDeck ? BRAWL_ARENA.deckY : Math.max(4, getHeight(tx, tz)),
      z: tz,
      boostVx: -Math.cos(ang) * OCEAN_LAUNCH_PAD_BOOST_HORIZ,
      boostVz: -Math.sin(ang) * OCEAN_LAUNCH_PAD_BOOST_HORIZ,
      boostY: OCEAN_LAUNCH_PAD_BOOST_Y,
      cooldown: 0,
    };
  });

  const tnts: SimTnt[] = Array.from({ length: 4 }, (_, i) => {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 8;
    const hx = mapDef.centerX + Math.cos(ang) * tntRadius;
    const hz = mapDef.centerZ + Math.sin(ang) * tntRadius;
    return {
      x: hx,
      y: isOceanDeck ? BRAWL_ARENA.deckY : Math.max(4, getHeight(hx, hz)),
      z: hz,
      active: true,
      respawnTimer: 0,
      fuseTimer: 0,
      temporary: false,
      ownerIdx: -1,
      fromDrone: false,
    };
  });

  const crown: {
    holderIdx: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    pickupCd: number;
  } = {
    holderIdx: -1,
    x: liveCenterX,
    y: isOceanDeck ? BRAWL_ARENA.podiumY + 1.4 : liveCenterY + 1.7,
    z: liveCenterZ,
    vx: 0,
    vy: 0,
    vz: 0,
    pickupCd: 0,
  };

  const boss: SimBoss = {
    active: false,
    spawned: false,
    x: liveCenterX,
    y: liveCenterY + 24,
    z: liveCenterZ,
    vx: 0,
    vy: 0,
    vz: 0,
    kb: 0,
    slamCd: 2.6,
    lastAttackerIdx: -1,
  };

  const projectiles: SimProjectile[] = [];
  const crates: SimCrate[] = [];
  const bananas: SimBanana[] = [];
  const zones: SimZone[] = [];
  const allies: SimAllyRobot[] = [];

  let timeLeft = BRAWL_MATCH_DURATION_SEC;
  let sweeperAngle = 0;
  let airdropTimer: number = T.crateFirstDelaySec;
  let nextCrateId = 1;
  let currentLeaderIdx = -1;
  let leadChanges = 0;
  let totalKOs = 0;
  let stormKOs = 0;
  let grabKOs = 0;
  let cannonLaunchesTotal = 0;
  let geyserBoostsTotal = 0;
  let parryDeflectsTotal = 0;
  const koTimeBuckets: [number, number, number, number] = [0, 0, 0, 0];
  let koKbSum = 0;
  let koKbCount = 0;
  let sweeperHits = 0;
  let sweeperKOs = 0;
  let trampolineUses = 0;
  let tntBooms = 0;
  let tntKOs = 0;
  let bananaSlips = 0;
  let bananaKOs = 0;
  let cratesSpawned = 0;
  let cratesClaimed = 0;
  let bossKOsDealt = 0;
  let bossDefeated = false;
  const killPairs: Array<[BrawlerClassId, BrawlerClassId]> = [];

  const getDeckFloorY = (x: number, z: number, actorY = Infinity): number => {
    const deckY = computeOceanDeckFloorY(x, z, actorY, mapId, tiltX, tiltZ, outerPads, true);
    if (isOceanDeck) return deckY;
    return Math.max(deckY, getHeight(x, z));
  };

  const getPadStatus = (x: number, z: number): { onOuter: boolean; sinkingSoon: boolean } => {
    if (!isOceanDeck) return { onOuter: false, sinkingSoon: false };
    for (const pad of outerPads) {
      if (!pad.sunk && Math.hypot(x - pad.x, z - pad.z) <= pad.radius) {
        return { onOuter: true, sinkingSoon: pad.warning };
      }
    }
    return { onOuter: false, sinkingSoon: false };
  };

  const getDriftForce = (x: number, z: number, grounded: boolean, elapsedSec: number): { ax: number; az: number } => {
    if (!isOceanDeck && mapId !== "summit_lighthouse") return { ax: 0, az: 0 };
    return computeDeckDriftForce(x, z, grounded, elapsedSec, mapId, tiltX, tiltZ);
  };

  const resetCrown = (): void => {
    crown.holderIdx = -1;
    crown.x = liveCenterX;
    crown.y = isOceanDeck ? BRAWL_ARENA.podiumY + 1.4 : Math.max(4, getHeight(liveCenterX, liveCenterZ)) + 1.7;
    crown.z = liveCenterZ;
    crown.vx = 0;
    crown.vy = 0;
    crown.vz = 0;
    crown.pickupCd = 0;
  };

  const dropCrown = (fx: number, fy: number, fz: number): void => {
    crown.holderIdx = -1;
    crown.x = fx;
    crown.y = fy + 2.4;
    crown.z = fz;
    crown.vx = (rng() - 0.5) * 14;
    crown.vy = 11.5;
    crown.vz = (rng() - 0.5) * 14;
    crown.pickupCd = 0.75;
  };

  const hitFighter = (
    victim: SimFighterState,
    vx: number,
    vy: number,
    vz: number,
    kbAdd: number,
    stunSec: number,
    freezeSec: number,
    attackerIdx: number,
    tag: string,
    floatSec = 0,
    slowSec = 0,
    isMeleeHit = false,
    breakShield = false
  ): boolean => {
    if (victim.droneMode || victim.respawnTimer > 0 || victim.invulnTimer > 0) return false;
    if (victim.shieldTimer > 0) {
      victim.shieldReflects++;
      if (tag !== "reflect" && attackerIdx >= 0 && attackerIdx !== victim.idx) {
        const atk = fighters[attackerIdx];
        if (atk && !atk.droneMode && atk.respawnTimer <= 0 && atk.invulnTimer <= 0) {
          hitFighter(atk, -vx * 0.85, 10, -vz * 0.85, T.plungerReflectKb, 0.45, 0, victim.idx, "reflect");
        }
      }
      return false;
    }

    // Active Shield Guard & 0.18s Golden Just-Guard Perfect Parry (v3.2.0 3A Defense!)
    let shieldMult = 1.0;
    const hSpeed = Math.hypot(vx, vz);
    if (breakShield && victim.shieldHp > 0) {
      victim.shieldHp = 0;
      victim.guardTimer = 0;
    } else if (victim.guardTimer > 0 && victim.shieldHp > 0) {
      if (victim.guardAge <= 0.18 && tag !== "reflect") {
        // Perfect Just-Guard Parry: 0 shield wear, reflects projectile or stuns melee attacker!
        victim.parryDeflects++;
        parryDeflectsTotal++;
        victim.score += 60;
        if (attackerIdx >= 0 && attackerIdx !== victim.idx) {
          const atk = fighters[attackerIdx];
          if (atk && !atk.droneMode && atk.respawnTimer <= 0 && atk.invulnTimer <= 0) {
            hitFighter(atk, -vx * 0.9, 10.5, -vz * 0.9, Math.max(18, kbAdd * 0.9), 0.65, 0, victim.idx, "reflect");
          }
        }
        return false;
      }
      victim.shieldHp = Math.max(0, victim.shieldHp - 1);
      shieldMult = 0.18;
    } else if (victim.shieldHp > 0 && hSpeed > 1.0) {
      const fwdX = -Math.sin(victim.yaw);
      const fwdZ = -Math.cos(victim.yaw);
      const frontDot = -(vx * fwdX + vz * fwdZ) / hSpeed;
      if (frontDot > 0.25) {
        const sDef = getShieldDef(victim.shieldId);
        victim.shieldHp = Math.max(0, victim.shieldHp - 1);
        shieldMult = Math.max(0.32, 1.0 - sDef.blockReduction * 0.55);
        if (isMeleeHit && sDef.counterStunSec > 0 && attackerIdx >= 0 && attackerIdx !== victim.idx) {
          fighters[attackerIdx].stunTimer = Math.max(fighters[attackerIdx].stunTimer, sDef.counterStunSec);
        }
        if (!isMeleeHit && sDef.reflectProjectiles && frontDot > 0.62 && tag !== "reflect" && attackerIdx >= 0 && attackerIdx !== victim.idx) {
          victim.shieldReflects++;
          const atk = fighters[attackerIdx];
          if (atk && !atk.droneMode && atk.respawnTimer <= 0 && atk.invulnTimer <= 0) {
            hitFighter(atk, -vx * 0.85, 10, -vz * 0.85, T.plungerReflectKb, 0.45, 0, victim.idx, "reflect");
          }
          return false;
        }
      }
    }

    // v3.2.0 3A Weapon Chemistry: Shatter (1.85x vs Frozen) & Anti-Air (1.35x vs Airborne)!
    let chemMult = 1.0;
    if (victim.freezeTimer > 0 && (isMeleeHit || kbAdd >= 20)) {
      chemMult *= 1.85;
      victim.freezeTimer = 0;
      if (attackerIdx >= 0 && attackerIdx !== victim.idx) fighters[attackerIdx].score += 55;
    } else if (!victim.grounded && victim.y > liveCenterY + 2.2) {
      chemMult *= 1.35;
      if (attackerIdx >= 0 && attackerIdx !== victim.idx) fighters[attackerIdx].score += 30;
    }

    victim.kb = Math.min(T.maxKbPct, victim.kb + kbAdd * shieldMult * chemMult);
    if (victim.kb > victim.maxKb) victim.maxKb = victim.kb;
    const crownRes = crown.holderIdx === victim.idx ? T.crownKbResistance : 1.0;
    const mult =
      T.globalForceMult *
      crownRes *
      shieldMult *
      chemMult *
      (1 + victim.kb / T.kbScaleDivisor) *
      (victim.freezeTimer > 0 ? T.frozenKbMult : 1.0);
    victim.vx = vx * mult;
    victim.vy = Math.max(victim.vy, vy * (0.78 + victim.kb / T.kbLiftDivisor) * (0.65 + 0.35 * shieldMult));
    victim.vz = vz * mult;
    victim.grounded = false;
    if (freezeSec > 0) victim.freezeTimer = Math.max(victim.freezeTimer, freezeSec);
    if (stunSec > 0) victim.stunTimer = Math.max(victim.stunTimer, stunSec);
    if (floatSec > 0) {
      victim.floatTimer = Math.max(victim.floatTimer, floatSec);
      victim.vy = Math.max(victim.vy, 11.5);
    }
    if (slowSec > 0) victim.slowTimer = Math.max(victim.slowTimer, slowSec);

    if (attackerIdx >= 0) {
      victim.lastAttackerIdx = attackerIdx;
      victim.lastAttackerKind = tag;
      victim.lastAttackerTimer = 7.5;
      fighters[attackerIdx].hitsLanded++;
      if (tag === "q" || tag === "hook" || tag === "freeze") fighters[attackerIdx].qHitsLanded++;
      if (tag === "e" || tag === "barrage") fighters[attackerIdx].eHitsLanded++;
    } else if (victim.lastAttackerTimer <= 0) {
      victim.lastAttackerIdx = attackerIdx;
      victim.lastAttackerKind = tag;
      victim.lastAttackerTimer = 6.0;
    }

    if (crown.holderIdx === victim.idx && kbAdd >= T.crownKnockLooseMinKb) {
      dropCrown(victim.x, victim.y, victim.z);
    }
    return true;
  };

  const hitBoss = (vx: number, vy: number, vz: number, kbAdd: number, attackerIdx: number): void => {
    if (!boss.active) return;
    boss.kb = Math.min(280, boss.kb + kbAdd);
    const mult = T.bossKbResist + boss.kb / T.bossKbDivisor;
    boss.vx += vx * mult;
    boss.vy = Math.max(boss.vy, vy * 0.65);
    boss.vz += vz * mult;
    if (attackerIdx >= 0) boss.lastAttackerIdx = attackerIdx;
  };

  const applyRadialBlast = (
    cx: number,
    cz: number,
    radius: number,
    kbAdd: number,
    force: number,
    lift: number,
    stunSec: number,
    freezeSec: number,
    attackerIdx: number,
    tag: string
  ): void => {
    for (const f of fighters) {
      if (f.idx === attackerIdx || f.droneMode || f.respawnTimer > 0) continue;
      const rx = f.x - cx;
      const rz = f.z - cz;
      const d = Math.hypot(rx, rz);
      if (d > radius) continue;
      const falloff = 1 - (d / radius) * 0.4;
      const nx = d > 0.05 ? rx / d : 1;
      const nz = d > 0.05 ? rz / d : 0;
      hitFighter(f, nx * force * falloff, lift * falloff, nz * force * falloff, kbAdd, stunSec, freezeSec, attackerIdx, tag);
    }
    if (boss.active && attackerIdx !== -5) {
      const rx = boss.x - cx;
      const rz = boss.z - cz;
      const d = Math.hypot(rx, rz);
      if (d <= radius + 2.5) {
        const nx = d > 0.05 ? rx / d : 1;
        const nz = d > 0.05 ? rz / d : 0;
        hitBoss(nx * force * 0.9, lift * 0.6, nz * force * 0.9, kbAdd, attackerIdx);
      }
    }
  };

  const detonateTntsNear = (x: number, z: number, radius: number, triggerIdx: number): void => {
    for (let i = tnts.length - 1; i >= 0; i--) {
      const b = tnts[i];
      if (!b.active) continue;
      if (Math.hypot(b.x - x, b.z - z) <= radius) {
        const bx = b.x;
        const bz = b.z;
        const atk = b.ownerIdx >= 0 ? b.ownerIdx : triggerIdx >= 0 ? triggerIdx : -3;
        const tag = b.fromDrone ? "drone_tnt" : "tnt";
        if (b.temporary) tnts.splice(i, 1);
        else {
          b.active = false;
          b.respawnTimer = T.tntRespawnSec;
        }
        tntBooms++;
        applyRadialBlast(bx, bz, T.tntBlastRadius, T.tntKbAdd, T.tntForce, T.tntLift, 0.85, 0, atk, tag);
      }
    }
  };

  const applyMeleeArc = (
    atk: SimFighterState,
    dx: number,
    dz: number,
    range: number,
    kbAdd: number,
    force: number,
    lift: number,
    stunSec: number,
    freezeSec: number,
    tag: string
  ): number => {
    let hits = 0;
    for (const f of fighters) {
      if (f.idx === atk.idx || f.droneMode || f.respawnTimer > 0) continue;
      const rx = f.x - atk.x;
      const rz = f.z - atk.z;
      const d = Math.hypot(rx, rz);
      if (d > range || d < 0.01) continue;
      if ((rx * dx + rz * dz) / d < 0.25 && d > 2.4) continue;
      if (hitFighter(f, (rx / d) * force, lift, (rz / d) * force, kbAdd, stunSec, freezeSec, atk.idx, tag)) {
        hits++;
      }
    }
    if (boss.active) {
      const rx = boss.x - atk.x;
      const rz = boss.z - atk.z;
      const d = Math.hypot(rx, rz);
      if (d <= range + 2.2 && d > 0.01) {
        hitBoss((rx / d) * force * 0.9, lift * 0.7, (rz / d) * force * 0.9, kbAdd * 0.9, atk.idx);
        hits++;
      }
    }
    detonateTntsNear(atk.x + dx * 3, atk.z + dz * 3, range * 0.85, atk.idx);
    if (hits > 0) atk.score += hits * 35;
    return hits;
  };

  const findAimedTarget = (
    atk: SimFighterState,
    dx: number,
    dz: number,
    maxDist: number,
    minDot: number
  ): SimFighterState | null => {
    let best: SimFighterState | null = null;
    let bestScore = Infinity;
    for (const f of fighters) {
      if (f.idx === atk.idx || f.droneMode || f.respawnTimer > 0) continue;
      const rx = f.x - atk.x;
      const rz = f.z - atk.z;
      const dist = Math.hypot(rx, rz);
      if (dist < 1.2 || dist > maxDist) continue;
      const dot = (rx * dx + rz * dz) / dist;
      if (dot < minDot) continue;
      const sc = dist * (1.35 - dot);
      if (sc < bestScore) {
        bestScore = sc;
        best = f;
      }
    }
    return best;
  };

  const spawnTrap = (trap: DroneDropKind, x: number, y: number, z: number, ownerIdx: number, fromDrone: boolean): void => {
    if (trap === "banana") {
      bananas.push({ ownerIdx, fromDrone, x, y, z, life: 16 });
    } else if (trap === "tnt") {
      tnts.push({
        x,
        y,
        z,
        active: true,
        respawnTimer: 0,
        fuseTimer: T.droneTntFuseSec,
        temporary: true,
        ownerIdx,
        fromDrone,
      });
    } else {
      zones.push({ kind: "voice_mist", ownerIdx, fromDrone, x, y, z, radius: 8.5, life: 6.5 });
    }
  };

  const obsBuf = new Float32Array(OBS_DIM);
  const actBuf: PolicyActionOutput = {
    moveX: 0,
    moveZ: 0,
    aimX: 0,
    aimZ: -1,
    jump: false,
    dodge: false,
    primary: false,
    skillQ: false,
    ultE: false,
    droneDropSlot: 1,
    droneDropFire: false,
    grabThrow: false,
    pickupLoot: false,
    taunt: false,
  };

  let endedByTimeout = true;
  let stepCount = 0;

  // ── 3. Main Fixed-Step Match Simulation Loop (30 Hz across ALL 7 Maps!) ──
  while (timeLeft > 0) {
    stepCount++;
    const dt = SIM_DT;
    timeLeft = Math.max(0, timeLeft - dt);
    const progress = 1 - timeLeft / BRAWL_MATCH_DURATION_SEC;
    const waterLevel = Math.max(0, (progress - 0.5) * 7.6);
    const elapsedSec = BRAWL_MATCH_DURATION_SEC - timeLeft;

    // Map-specific dynamic physics updates (Open-World Storm / Pirate Seesaw Tilt / Mid-Match Chaos)
    if (!isOceanDeck) {
      if (mapDef.kind === "open_world") {
        const ease = Math.min(1, progress * 1.08);
        liveSafeRadius = mapDef.startRadius + (mapDef.endRadius - mapDef.startRadius) * ease;
        const ce = Math.min(1, progress * 1.15);
        liveCenterX = mapDef.centerX + (openTargetZone.x - mapDef.centerX) * ce;
        liveCenterZ = mapDef.centerZ + (openTargetZone.z - mapDef.centerZ) * ce;
        liveCenterY = getHeight(liveCenterX, liveCenterZ);
      } else {
        liveSafeRadius = mapDef.startRadius + (mapDef.endRadius - mapDef.startRadius) * progress;
      }
    } else if (mapId === "pirate_seesaw") {
      let torqueX = 0;
      let torqueZ = 0;
      for (const f of fighters) {
        if (f.droneMode || f.respawnTimer > 0) continue;
        const rx = f.x - BRAWL_ARENA.x;
        const rz = f.z - BRAWL_ARENA.z;
        if (Math.hypot(rx, rz) <= BRAWL_ARENA.coreRadius) {
          torqueX += rz / OCEAN_SEESAW_SPEC.torqueRadius;
          torqueZ -= rx / OCEAN_SEESAW_SPEC.torqueRadius;
        }
      }
      if (boss.active) {
        torqueX += ((boss.z - BRAWL_ARENA.z) / OCEAN_SEESAW_SPEC.torqueRadius) * 3.0;
        torqueZ -= ((boss.x - BRAWL_ARENA.x) / OCEAN_SEESAW_SPEC.torqueRadius) * 3.0;
      }
      const targetTX = Math.max(
        -OCEAN_SEESAW_SPEC.maxTiltRad,
        Math.min(OCEAN_SEESAW_SPEC.maxTiltRad, torqueX * OCEAN_SEESAW_SPEC.torqueGain + Math.sin(elapsedSec * 0.65) * OCEAN_SEESAW_SPEC.idleWaveAmp)
      );
      const targetTZ = Math.max(
        -OCEAN_SEESAW_SPEC.maxTiltRad,
        Math.min(OCEAN_SEESAW_SPEC.maxTiltRad, torqueZ * OCEAN_SEESAW_SPEC.torqueGain + Math.cos(elapsedSec * 0.55) * OCEAN_SEESAW_SPEC.idleWaveAmp)
      );
      tiltX += (targetTX - tiltX) * Math.min(1, dt * OCEAN_SEESAW_SPEC.tiltLerpRate);
      tiltZ += (targetTZ - tiltZ) * Math.min(1, dt * OCEAN_SEESAW_SPEC.tiltLerpRate);
    }

    // Mid-Match Chaos Twists (118s & 56s)
    if (chaosEvent === "none") {
      if ((!chaosSlot1Fired && timeLeft <= 118 && timeLeft > 95) || (!chaosSlot2Fired && timeLeft <= 56 && timeLeft > 25)) {
        if (timeLeft > 90) chaosSlot1Fired = true;
        else chaosSlot2Fired = true;
        const roll = rng();
        chaosEvent = roll < 0.34 ? "low_gravity" : roll < 0.68 ? "big_head_fury" : "tidal_wave";
        chaosTimer = 18;
        waveActive = false;
        waveCooldown = 0.8;
      }
    } else {
      chaosTimer -= dt;
      if (chaosTimer <= 0) {
        chaosEvent = "none";
        waveActive = false;
      } else if (chaosEvent === "tidal_wave") {
        if (!waveActive) {
          waveCooldown -= dt;
          if (waveCooldown <= 0) {
            waveActive = true;
            waveProgress = -1;
            const wa = rng() * Math.PI * 2;
            waveDirX = Math.cos(wa);
            waveDirZ = Math.sin(wa);
          }
        } else {
          waveProgress += dt * 0.56;
          if (waveProgress > 1.15) {
            waveActive = false;
            waveCooldown = 2.4;
          }
        }
      }
    }
    const gravityMult = chaosEvent === "low_gravity" ? 0.44 : 1.0;

    // Mid-match Boss Titan Spawn (over liveCenter!)
    if (!boss.spawned && timeLeft <= T.bossSpawnAtTimeLeft) {
      boss.spawned = true;
      boss.active = true;
      boss.x = liveCenterX;
      boss.y = liveCenterY + 24;
      boss.z = liveCenterZ;
      boss.vy = -12;
    }

    // Outer Pad Shrink Updates
    let activePads = 0;
    for (const pad of outerPads) {
      if (!pad.sunk) {
        const untilSink = timeLeft - pad.sinkAtTimeLeft;
        if (untilSink <= 0) {
          pad.sunk = true;
          pad.warning = false;
        } else if (untilSink <= 6.0) {
          pad.warning = true;
        }
      }
      if (pad.sunk) pad.currentY = Math.max(-3.5, pad.currentY - dt * 6.5);
      else activePads++;
    }

    // Sweeper Rotation & Trampolines & Crates
    const urgencyMult = timeLeft <= 65 ? T.sweeperUrgentMult : 1.0;
    sweeperAngle += dt * T.sweeperBaseSpeed * urgencyMult;
    for (const tr of trampolines) {
      if (tr.cooldown > 0) tr.cooldown = Math.max(0, tr.cooldown - dt);
    }

    airdropTimer -= dt;
    if (airdropTimer <= 0 && crates.length < T.crateMaxActive) {
      airdropTimer = T.crateIntervalSec;
      const loot = MYSTERY_LOOTS[Math.floor(rng() * MYSTERY_LOOTS.length)].kind;
      const ang = rng() * Math.PI * 2;
      const span = isOceanDeck ? OCEAN_AIRDROP_SPEC.oceanMaxSpan : Math.min(OCEAN_AIRDROP_SPEC.islandMaxSpan, Math.max(10, liveSafeRadius * 0.58));
      const r = OCEAN_AIRDROP_SPEC.minRadius + rng() * span;
      const cx = liveCenterX + Math.cos(ang) * r;
      const cz = liveCenterZ + Math.sin(ang) * r;
      const surf = getDeckFloorY(cx, cz);
      const cy = Math.max(BRAWL_ARENA.deckY, Number.isFinite(surf) ? surf : liveCenterY) + 1.15;
      crates.push({ id: nextCrateId++, loot, x: cx, y: cy, z: cz, landingTimer: 1.55 });
      cratesSpawned++;
    }
    for (const c of crates) {
      if (c.landingTimer > 0) c.landingTimer = Math.max(0, c.landingTimer - dt);
    }

    // TNT Respawn & Fuse
    for (let i = tnts.length - 1; i >= 0; i--) {
      const b = tnts[i];
      if (!b.active && !b.temporary) {
        b.respawnTimer -= dt;
        if (b.respawnTimer <= 0) b.active = true;
      } else if (b.active && b.fuseTimer > 0) {
        b.fuseTimer -= dt;
        if (b.fuseTimer <= 0) {
          const bx = b.x;
          const bz = b.z;
          const atk = b.ownerIdx >= 0 ? b.ownerIdx : -3;
          const tag = b.fromDrone ? "drone_tnt" : "tnt";
          if (b.temporary) tnts.splice(i, 1);
          else {
            b.active = false;
            b.respawnTimer = T.tntRespawnSec;
          }
          tntBooms++;
          applyRadialBlast(bx, bz, T.tntBlastRadius, T.tntKbAdd, T.tntForce, T.tntLift, 0.85, 0, atk, tag);
        }
      }
    }

    // Decay bananas & area zones
    for (let i = bananas.length - 1; i >= 0; i--) {
      bananas[i].life -= dt;
      if (bananas[i].life <= 0) bananas.splice(i, 1);
    }
    for (let i = zones.length - 1; i >= 0; i--) {
      zones[i].life -= dt;
      if (zones[i].life <= 0) zones.splice(i, 1);
    }

    // Crown Physics
    if (crown.pickupCd > 0) crown.pickupCd = Math.max(0, crown.pickupCd - dt);
    if (crown.holderIdx >= 0) {
      const h = fighters[crown.holderIdx];
      if (!h || h.droneMode || h.respawnTimer > 0) resetCrown();
      else {
        crown.x = h.x;
        crown.y = h.y + 3.0;
        crown.z = h.z;
        h.score += dt * T.crownPointsPerSec;
        h.crownSec += dt;
      }
    } else if (crown.vx !== 0 || crown.vy !== 0 || crown.vz !== 0 || crown.y > liveCenterY + 1.55) {
      crown.vy -= 28 * dt;
      crown.x += crown.vx * dt;
      crown.y += crown.vy * dt;
      crown.z += crown.vz * dt;
      const fl = getDeckFloorY(crown.x, crown.z);
      if (fl > -100 && crown.y <= fl + 1.25) {
        crown.y = fl + 1.25;
        crown.vy *= -0.35;
        crown.vx *= 0.65;
        crown.vz *= 0.65;
        if (Math.abs(crown.vy) < 1.2) {
          crown.vx = 0;
          crown.vy = 0;
          crown.vz = 0;
        }
      } else if (crown.y < 1.5) {
        resetCrown();
      }
    }
    if (!isOceanDeck && crown.holderIdx < 0 && Math.hypot(crown.x - liveCenterX, crown.z - liveCenterZ) > liveSafeRadius * 0.92) {
      resetCrown();
    }

    // ── 4. Step Each Fighter: Neural Inference -> Actions -> Physics -> KO ──
    for (const f of fighters) {
      if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
      if (f.stunTimer > 0) f.stunTimer = Math.max(0, f.stunTimer - dt);
      if (f.freezeTimer > 0) f.freezeTimer = Math.max(0, f.freezeTimer - dt);
      if (f.shieldTimer > 0) f.shieldTimer = Math.max(0, f.shieldTimer - dt);
      if (f.chargeTimer > 0) f.chargeTimer = Math.max(0, f.chargeTimer - dt);
      if (f.dodgeCd > 0) f.dodgeCd = Math.max(0, f.dodgeCd - dt);
      if (f.primaryCd > 0) f.primaryCd = Math.max(0, f.primaryCd - dt);
      if (f.qCd > 0) f.qCd = Math.max(0, f.qCd - dt);
      if (f.eCd > 0) f.eCd = Math.max(0, f.eCd - dt);
      if (f.droneDropCd > 0) f.droneDropCd = Math.max(0, f.droneDropCd - dt);
      if (f.sweeperImmunity > 0) f.sweeperImmunity = Math.max(0, f.sweeperImmunity - dt);
      if (f.grabCd > 0) f.grabCd = Math.max(0, f.grabCd - dt);
      if (f.cannonCd > 0) f.cannonCd = Math.max(0, f.cannonCd - dt);
      if (f.lastAttackerTimer > 0) {
        f.lastAttackerTimer -= dt;
        if (f.lastAttackerTimer <= 0) {
          f.lastAttackerIdx = -1;
          f.lastAttackerKind = "";
        }
      }

      if (!f.droneMode) f.survivalSec += dt;

      // Skip normal locomotion while carried overhead by a rival!
      if (f.beingCarriedByIdx >= 0) {
        const carrier = fighters[f.beingCarriedByIdx];
        if (!carrier || carrier.carryingIdx !== f.idx || carrier.droneMode || carrier.stunTimer > 0) {
          f.beingCarriedByIdx = -1;
        } else {
          f.x = carrier.x;
          f.y = carrier.y + 2.25;
          f.z = carrier.z;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
          f.grounded = false;
          continue;
        }
      }

      if (f.respawnTimer > 0) {
        f.respawnTimer -= dt;
        if (f.respawnTimer <= 0) {
          const ang = rng() * Math.PI * 2;
          const r = isOceanDeck ? 4.5 + rng() * 11.5 : 4 + rng() * Math.min(20, liveSafeRadius * 0.48);
          f.x = liveCenterX + Math.cos(ang) * r;
          f.z = liveCenterZ + Math.sin(ang) * r;
          const surf = getDeckFloorY(f.x, f.z);
          f.y = (Number.isFinite(surf) ? Math.max(4, surf) : liveCenterY) + 15.5;
          f.vx = 0;
          f.vy = -4;
          f.vz = 0;
          f.kb = 0;
          f.stunTimer = 0;
          f.freezeTimer = 0;
          f.airJumpsLeft = T.airJumpsMax;
          f.invulnTimer = T.respawnInvulnSec;
        }
        continue;
      }

      // Compute nearest rival, crate, TNT, sweeper/geyser threat, cannon direction & grabbable rival!
      let nearRival: SimFighterState | null = null;
      let nearRivalDist = Infinity;
      let grabbableRival: SimFighterState | null = null;
      for (const other of fighters) {
        if (other.idx === f.idx || other.droneMode || other.respawnTimer > 0 || other.beingCarriedByIdx >= 0) continue;
        const d = Math.hypot(other.x - f.x, other.z - f.z);
        if (d < nearRivalDist) {
          nearRivalDist = d;
          nearRival = other;
        }
        if (d <= 3.6 && (other.stunTimer >= T.grabMinStunSec || other.freezeTimer > 0 || other.kb >= T.grabMinKb)) {
          grabbableRival = other;
        }
      }

      let nearCrate: { x: number; z: number } | null = null;
      let nearCrateDist = Infinity;
      for (const c of crates) {
        if (c.landingTimer > 0) continue;
        const d = Math.hypot(c.x - f.x, c.z - f.z);
        if (d < nearCrateDist) {
          nearCrateDist = d;
          nearCrate = c;
        }
      }
      for (const wp of worldPickups) {
        if (!wp.active) continue;
        const isUseful =
          (wp.kind === "weapon" && (wp.weaponTier > f.weaponTier || (wp.weaponId === f.weaponId && f.weaponTier < 3))) ||
          (wp.kind === "shield" && f.shieldHp < getShieldDef(f.shieldId).maxHp);
        if (!isUseful) continue;
        const d = Math.hypot(wp.x - f.x, wp.z - f.z);
        const w = wp.weaponTier >= 3 ? d * 0.72 : d;
        if (w < nearCrateDist) {
          nearCrateDist = w;
          nearCrate = wp;
        }
      }

      let minTntDist = 30;
      for (const b of tnts) {
        if (!b.active) continue;
        const d = Math.hypot(b.x - f.x, b.z - f.z);
        if (d < minTntDist) minTntDist = d;
      }

      let inBlizzard = false;
      for (const z of zones) {
        if (
          z.kind === "blizzard" &&
          (!T.frostImmuneToOwnBlizzard || z.ownerIdx !== f.idx) &&
          Math.hypot(z.x - f.x, z.z - f.z) <= z.radius
        ) {
          inBlizzard = true;
          break;
        }
      }

      let sweeperDanger = 0;
      if (isOceanDeck) {
        const sRx = f.x - BRAWL_ARENA.x;
        const sRz = f.z - BRAWL_ARENA.z;
        const sDist = Math.hypot(sRx, sRz);
        if (sDist >= 3.5 && sDist <= 19.5) {
          const perp = Math.abs(sRx * Math.sin(sweeperAngle) + sRz * Math.cos(sweeperAngle));
          sweeperDanger = Math.max(0, 1 - perp / 6.0);
        }
      }

      let hazardThreat = 0;
      if (mapDef.hasGeysers) {
        for (const g of mapDef.geysers) {
          const st = isGeyserErupting(elapsedSec, g.phaseOffset);
          if (st.active || st.warning) {
            const gd = Math.hypot(f.x - g.x, f.z - g.z);
            if (gd < 8) hazardThreat = Math.max(hazardThreat, 1 - gd / 8);
          }
        }
      }
      if (waveActive) {
        const wSpan = Math.min(42, liveSafeRadius + 6);
        const wx = liveCenterX + waveDirX * waveProgress * wSpan;
        const wz = liveCenterZ + waveDirZ * waveProgress * wSpan;
        const wd = Math.abs((f.x - wx) * waveDirX + (f.z - wz) * waveDirZ);
        if (wd < 10) hazardThreat = Math.max(hazardThreat, 1 - wd / 10);
      }

      let cannonRelX = 0;
      let cannonRelZ = 0;
      if (mapDef.hasCannons) {
        let bestCD = Infinity;
        for (const c of CANNON_SPOTS) {
          const cd = Math.hypot(c.x - f.x, c.z - f.z);
          if (cd < bestCD) {
            bestCD = cd;
            cannonRelX = c.x - f.x;
            cannonRelZ = c.z - f.z;
          }
        }
      }

      const driftNow = getDriftForce(f.x, f.z, f.grounded, elapsedSec);
      const padSt = getPadStatus(f.x, f.z);
      encodeObservation(
        {
          classId: f.classId,
          x: f.x,
          y: f.y,
          z: f.z,
          vx: f.vx,
          vy: f.vy,
          vz: f.vz,
          grounded: f.grounded,
          kb: f.kb,
          lives: f.lives,
          hasCrown: crown.holderIdx === f.idx,
          isDrone: f.droneMode,
          onOuterPad: padSt.onOuter,
          outerPadSinkingSoon: padSt.sinkingSoon,
          primaryReady: f.primaryCd <= 0,
          qReady: f.qCd <= 0,
          eReady: f.eCd <= 0,
          dodgeReady: f.dodgeCd <= 0,
          hasSuperWeapon: f.weaponTier >= 2 || f.weaponAmmo > 0,
          shielded: f.shieldTimer > 0,
          frozen: f.freezeTimer > 0,
          inBlizzard,
          timeLeft,
          activePads,
          rivalRelX: nearRival ? nearRival.x - f.x : 0,
          rivalRelZ: nearRival ? nearRival.z - f.z : 0,
          rivalDist: nearRival ? nearRivalDist : 45,
          rivalKb: nearRival ? nearRival.kb : 0,
          rivalHasCrown: nearRival ? crown.holderIdx === nearRival.idx : false,
          rivalEdgeDist: nearRival
            ? liveSafeRadius - Math.hypot(nearRival.x - liveCenterX, nearRival.z - liveCenterZ)
            : liveSafeRadius,
          rivalFrozen: nearRival ? nearRival.freezeTimer > 0 : false,
          rivalShielded: nearRival ? nearRival.shieldTimer > 0 : false,
          crownRelX: crown.x - f.x,
          crownRelZ: crown.z - f.z,
          crownFree: crown.holderIdx < 0,
          crateRelX: nearCrate ? nearCrate.x - f.x : 0,
          crateRelZ: nearCrate ? nearCrate.z - f.z : 0,
          hasCrate: nearCrate !== null,
          sweeperDanger,
          tntRelDist: minTntDist,
          bossActive: boss.active,
          bossRelDist: boss.active ? Math.hypot(boss.x - f.x, boss.z - f.z) : 45,
          centerX: liveCenterX,
          centerZ: liveCenterZ,
          safeRadius: liveSafeRadius,
          isOpenWorldOrIsland: !isOceanDeck,
          tiltX,
          tiltZ,
          driftAx: driftNow.ax,
          driftAz: driftNow.az,
          isIceSurface: mapDef.hasIceSurface,
          hazardThreat,
          cannonRelX,
          cannonRelZ,
          canGrabOrCarrying: f.carryingIdx >= 0 || grabbableRival !== null,
          chaosActive: chaosEvent !== "none",
          weaponRange: getWeaponDef(f.weaponId).range,
          weaponTier: f.weaponTier,
          shieldHpRatio: f.shieldHp / Math.max(1, getShieldDef(f.shieldId).maxHp),
          pickupUpgradeUrgency: nearCrate ? Math.max(0, 1 - Math.hypot(nearCrate.x - f.x, nearCrate.z - f.z) / 28) : 0,
        },
        obsBuf
      );

      params.runner.forward(params.policies[f.idx], obsBuf, actBuf, explore, rng);

      // ── A. Revenge Drone Flight & Trap Dropping (centered on liveCenter!) ──
      if (f.droneMode) {
        f.x += actBuf.moveX * T.droneSpeed * dt;
        f.z += actBuf.moveZ * T.droneSpeed * dt;
        const drx = f.x - liveCenterX;
        const drz = f.z - liveCenterZ;
        const drd = Math.hypot(drx, drz);
        const maxDr = Math.max(38, liveSafeRadius + 16);
        if (drd > maxDr) {
          f.x = liveCenterX + (drx / drd) * maxDr;
          f.z = liveCenterZ + (drz / drd) * maxDr;
        }
        f.y = liveCenterY + 18.5;

        if (actBuf.droneDropFire && f.droneDropCd <= 0) {
          const dropKind: DroneDropKind =
            actBuf.droneDropSlot === 1 ? "banana" : actBuf.droneDropSlot === 2 ? "tnt" : "voice_mist";
          f.droneDropCd =
            dropKind === "banana"
              ? T.droneDropBananaCd
              : dropKind === "tnt"
                ? T.droneDropTntCd
                : T.droneDropMistCd;
          const deckY = getDeckFloorY(f.x, f.z);
          if (deckY > -100) {
            spawnTrap(dropKind, f.x, deckY, f.z, f.idx, true);
            f.droneDrops++;
            f.score += 20;
          }
        }
        continue;
      }

      // ── B. Living Fighter Movement, Dodge, Skills & Barrage ──
      const prevX = f.x;
      const prevY = f.y;
      const prevZ = f.z;
      const canAct = f.stunTimer <= 0 && f.freezeTimer <= 0;
      const cls = getBrawlerClass(f.classId);

      // Overhead Carry Timeout / [G] Grab-Throw Action (Party Animals signature move!)
      if (f.carryingIdx >= 0) {
        f.carryTimer -= dt;
        const victim = fighters[f.carryingIdx];
        if (!victim || victim.droneMode || f.stunTimer > 0) {
          if (victim) victim.beingCarriedByIdx = -1;
          f.carryingIdx = -1;
          f.carryTimer = 0;
        } else if (f.carryTimer <= 0 || actBuf.grabThrow || actBuf.primary) {
          // Hurl victim outward along aim!
          victim.beingCarriedByIdx = -1;
          f.carryingIdx = -1;
          f.carryTimer = 0;
          f.grabCd = T.grabCooldownSec;
          f.grabUses++;
          hitFighter(victim, actBuf.aimX * T.grabThrowForce, 14.0, actBuf.aimZ * T.grabThrowForce, T.grabThrowKb, 0.72, 0, f.idx, "grab");
          f.score += 75;
        }
      } else if (canAct && actBuf.grabThrow && f.grabCd <= 0 && grabbableRival) {
        f.carryingIdx = grabbableRival.idx;
        f.carryTimer = 2.4;
        grabbableRival.beingCarriedByIdx = f.idx;
        f.grabCd = T.grabCooldownSec;
        f.score += 35;
      }

      // Active Shield Guard Window (dodge while holding shield when dodge is on cooldown -> tactical guard!)
      if (f.guardTimer > 0) {
        f.guardTimer = Math.max(0, f.guardTimer - dt);
        f.guardAge += dt;
      }
      if (canAct && actBuf.dodge && !actBuf.primary && f.dodgeCd > 0 && f.guardTimer <= 0 && f.shieldHp > 0) {
        f.guardTimer = 0.38;
        f.guardAge = 0;
      }

      // Dodge Dash + Baseball Parry Deflect!
      if (canAct && actBuf.dodge && f.dodgeCd <= 0) {
        const ddx = Math.hypot(actBuf.moveX, actBuf.moveZ) > 0.1 ? actBuf.moveX : actBuf.aimX;
        const ddz = Math.hypot(actBuf.moveX, actBuf.moveZ) > 0.1 ? actBuf.moveZ : actBuf.aimZ;
        const dl = Math.hypot(ddx, ddz) || 1;
        f.vx = (ddx / dl) * T.dodgeSpeed;
        f.vz = (ddz / dl) * T.dodgeSpeed;
        f.vy = Math.max(f.vy, T.dodgeLift);
        f.dodgeCd = T.dodgeCooldown;
        f.invulnTimer = Math.max(f.invulnTimer, T.dodgeInvulnSec);
        f.dodgeUses++;
        for (const pr of projectiles) {
          if (pr.ownerIdx === f.idx) continue;
          if (Math.hypot(pr.x - f.x, pr.z - f.z) <= 4.5 && Math.abs(pr.y - (f.y + 1.3)) <= 3.0) {
            pr.ownerIdx = f.idx;
            pr.ownerTag = "parry";
            const spd = Math.hypot(pr.vx, pr.vz) * 1.48;
            pr.vx = (ddx / dl) * spd;
            pr.vz = (ddz / dl) * spd;
            pr.kbAdd += 10;
            pr.life = 1.5;
            f.parryDeflects++;
            parryDeflectsTotal++;
            f.score += 55;
          }
        }
      }

      // Primary Attack (Unified 60-Weapon × 12-Archetype × 3-Tier Executor 1:1 with 3D WebGL!)
      if (canAct && actBuf.primary && f.primaryCd <= 0) {
        f.primaryUses++;
        const dx = actBuf.aimX;
        const dz = actBuf.aimZ;
        f.yaw = Math.atan2(-dx, -dz);

        const wDef = getWeaponDef(f.weaponId);
        const tm = getWeaponTierMult(f.weaponTier);
        f.primaryCd = wDef.cooldown * tm.cd;
        const kbAdd = wDef.kbAdd * tm.kb;
        const force = wDef.baseForce * tm.force;

        if (wDef.isMelee) {
          if (wDef.deflectProjectiles) {
            for (const pr of projectiles) {
              if (pr.ownerIdx === f.idx) continue;
              if (Math.hypot(pr.x - f.x, pr.z - f.z) <= 6.6 && Math.abs(pr.y - (f.y + 1.3)) <= 3.0) {
                pr.ownerIdx = f.idx;
                pr.ownerTag = "parry";
                const spd = Math.hypot(pr.vx, pr.vz) * 1.45;
                pr.vx = dx * spd;
                pr.vz = dz * spd;
                pr.kbAdd += 10;
                pr.life = 1.5;
                f.parryDeflects++;
                parryDeflectsTotal++;
                f.score += 55;
              }
            }
          }
          if (wDef.dashSpeed > 0) {
            f.vx = dx * wDef.dashSpeed;
            f.vz = dz * wDef.dashSpeed;
            f.vy = Math.max(f.vy, 3.0);
          }
          applyMeleeArc(
            f,
            dx,
            dz,
            wDef.range,
            kbAdd,
            force,
            wDef.archetype === "melee_dash" ? 12.5 : 14.0,
            wDef.statusKind === "stun" ? wDef.statusSec : 0.45,
            0,
            "primary"
          );
        } else {
          const count = Math.max(1, wDef.pelletCount);
          const life = Math.max(0.55, Math.min(2.2, (wDef.range + 4) / Math.max(18, wDef.projSpeed)));
          for (let p = 0; p < count; p++) {
            const frac = count === 1 ? 0 : (p / (count - 1) - 0.5) * 2;
            const spread = frac * wDef.spreadRad;
            const ca = Math.cos(spread);
            const sa = Math.sin(spread);
            const sdx = dx * ca - dz * sa;
            const sdz = dx * sa + dz * ca;
            projectiles.push({
              ownerIdx: f.idx,
              ownerTag: wDef.blastRadius > 0 ? "shark" : wDef.statusKind === "freeze" ? "freeze" : "primary",
              x: f.x + sdx * 1.4,
              y: f.y + 1.5,
              z: f.z + sdz * 1.4,
              vx: sdx * wDef.projSpeed,
              vy: (wDef.blastRadius > 0 ? 0.08 : 0.03) * wDef.projSpeed,
              vz: sdz * wDef.projSpeed,
              kbAdd,
              force,
              radius: wDef.projRadius,
              blastRadius: wDef.blastRadius,
              statusKind: wDef.statusKind,
              statusSec: wDef.statusSec,
              pullStrength: wDef.pullStrength,
              bouncesLeft: wDef.bounceCount,
              homingTurnRate: wDef.homingTurnRate,
              life,
            });
          }
        }
        if (f.weaponAmmo > 0) {
          f.weaponAmmo--;
          if (f.weaponAmmo <= 0) {
            f.weaponId = f.starterWeaponId;
            f.weaponTier = Math.min(2, f.weaponTier) as WeaponTier;
            f.weaponAmmo = -1;
          }
        }
      }

      // Skill Q
      if (canAct && actBuf.skillQ && f.qCd <= 0) {
        const dx = actBuf.aimX;
        const dz = actBuf.aimZ;
        f.yaw = Math.atan2(-dx, -dz);
        f.qCd = cls.skillQ.cooldown;
        f.qUses++;

        switch (cls.skillQ.kind) {
          case "banana_tnt_trap": {
            const tx = f.x + dx * T.keyboardTrapThrowDist;
            const tz = f.z + dz * T.keyboardTrapThrowDist;
            const ty = Math.max(BRAWL_ARENA.deckY, getDeckFloorY(tx, tz));
            for (let bi = 0; bi < T.keyboardTrapBananaCount; bi++) {
              const off = (bi - (T.keyboardTrapBananaCount - 1) / 2) * 2.2;
              spawnTrap("banana", tx - dz * off, ty, tz + dx * off, f.idx, false);
            }
            tnts.push({
              x: tx,
              y: ty,
              z: tz,
              active: true,
              respawnTimer: 0,
              fuseTimer: T.keyboardTrapFuseSec,
              temporary: true,
              ownerIdx: f.idx,
              fromDrone: false,
            });
            break;
          }
          case "sonic_roar":
            applyRadialBlast(f.x, f.z, T.sonicRoarRadius, T.sonicRoarKb, T.sonicRoarForce, 13.5, 0.8, 0, f.idx, "q");
            detonateTntsNear(f.x, f.z, T.sonicRoarRadius + 0.5, f.idx);
            break;
          case "plunger_hook": {
            const hit = findAimedTarget(f, dx, dz, T.plungerHookRange, T.plungerHookMinDot);
            if (hit) {
              const px = f.x - hit.x;
              const pz = f.z - hit.z;
              const len = Math.hypot(px, pz) || 1;
              hitFighter(
                hit,
                (px / len) * T.plungerHookPullForce,
                10.5,
                (pz / len) * T.plungerHookPullForce,
                T.plungerHookKb,
                T.plungerHookStunSec,
                0,
                f.idx,
                "hook"
              );
              f.score += 65;
            }
            break;
          }
          case "ice_freeze":
            applyMeleeArc(f, dx, dz, T.frostQRange, T.frostQKb, T.frostQForce, 4, 0.4, T.frostQFreezeSec, "freeze");
            break;
          case "bull_charge":
            f.chargeTimer = T.hammerChargeDuration;
            f.shieldTimer = Math.max(f.shieldTimer, T.hammerChargeDuration + 0.05);
            break;
          case "position_swap": {
            const selfOffDeck = getDeckFloorY(f.x, f.z) < -50;
            const tooDeep = f.y < BRAWL_ARENA.deckY + T.mechSwapMinYOffset;
            if ((T.mechSwapRequireGrounded && (!f.grounded || selfOffDeck)) || tooDeep) {
              f.qCd = 1.5;
            } else {
              const hit = findAimedTarget(f, dx, dz, T.mechSwapRange, T.mechSwapMinDot);
              if (hit) {
                const ox = f.x;
                const oy = f.y;
                const oz = f.z;
                f.x = hit.x;
                f.y = hit.y + 0.35;
                f.z = hit.z;
                f.vx = 0;
                f.vz = 0;
                f.invulnTimer = Math.max(f.invulnTimer, T.mechSwapPostInvulnSec);
                hit.x = ox;
                hit.y = oy + 0.35;
                hit.z = oz;
                hit.vx = 0;
                hit.vz = 0;
                hit.kb = Math.min(T.maxKbPct, hit.kb + T.mechSwapShockKb);
                hit.stunTimer = Math.max(hit.stunTimer, 0.55);
                hit.lastAttackerIdx = f.idx;
                hit.lastAttackerKind = "swap";
                hit.lastAttackerTimer = 7.5;
                f.qHitsLanded++;
                f.score += 80;
                if (selfOffDeck || oy < BRAWL_ARENA.deckY - 0.5) f.swapEdgeCheeses++;
              } else {
                f.qCd = 1.5;
              }
            }
            break;
          }
        }
      }

      // Ult E
      if (canAct && actBuf.ultE && f.eCd <= 0) {
        const dx = actBuf.aimX;
        const dz = actBuf.aimZ;
        f.yaw = Math.atan2(-dx, -dz);
        f.eCd = cls.ultE.cooldown;
        f.eUses++;

        switch (cls.ultE.kind) {
          case "danmaku_barrage":
            f.barrageWavesLeft = T.keyboardBarrageWaves;
            f.barrageTimer = 0.01;
            break;
          case "voice_vortex":
            zones.push({ kind: "voice_mist", ownerIdx: f.idx, fromDrone: false, x: f.x, y: f.y, z: f.z, radius: 11.5, life: 6.5 });
            if (T.sonicVortexPullForce > 0) {
              for (const other of fighters) {
                if (other.idx === f.idx || other.droneMode || other.respawnTimer > 0) continue;
                const rx = f.x - other.x;
                const rz = f.z - other.z;
                const d = Math.hypot(rx, rz);
                if (d > 1.0 && d <= T.sonicVortexRadius) {
                  hitFighter(other, (rx / d) * T.sonicVortexPullForce, 9.5, (rz / d) * T.sonicVortexPullForce, T.sonicVortexKb, 0.7, 0, f.idx, "e");
                }
              }
            } else {
              applyRadialBlast(f.x, f.z, T.sonicVortexRadius, T.sonicVortexKb, T.sonicVortexForce, 12, 0.7, 0, f.idx, "e");
            }
            break;
          case "toilet_aegis":
            f.shieldTimer = T.plungerAegisDuration;
            applyRadialBlast(f.x, f.z, T.plungerAegisBlastRadius, T.plungerAegisKb, T.plungerAegisForce, 11, 0.65, 0, f.idx, "e");
            break;
          case "blizzard_rink":
            f.shieldTimer = Math.max(f.shieldTimer, T.frostBlizzardSelfShieldSec);
            zones.push({
              kind: "blizzard",
              ownerIdx: f.idx,
              fromDrone: false,
              x: f.x,
              y: f.y,
              z: f.z,
              radius: T.frostBlizzardRadius,
              life: T.frostBlizzardDuration,
            });
            applyRadialBlast(
              f.x,
              f.z,
              T.frostBlizzardRadius,
              T.frostBlizzardKb,
              T.frostBlizzardForce,
              7,
              0.4,
              T.frostBlizzardFreezeSec,
              f.idx,
              "e"
            );
            break;
          case "meteor_slam":
            f.vy = 17.5;
            f.vx = dx * 16;
            f.vz = dz * 16;
            f.shieldTimer = Math.max(f.shieldTimer, 1.0);
            applyRadialBlast(f.x, f.z, T.hammerSlamRadius, T.hammerSlamKb, T.hammerSlamForce, T.hammerSlamLift, 1.0, 0, f.idx, "e");
            detonateTntsNear(f.x, f.z, T.hammerSlamRadius + 0.5, f.idx);
            break;
          case "summon_mech":
            allies.push({
              ownerIdx: f.idx,
              x: f.x + dx * 3.0,
              y: f.y + 4,
              z: f.z + dz * 3.0,
              life: T.mechAllyLifeSec,
              attackCd: 1.0,
            });
            break;
        }
      }

      // Keyboard Barrage Waves
      if (f.barrageWavesLeft > 0) {
        f.barrageTimer -= dt;
        if (f.barrageTimer <= 0) {
          f.barrageWavesLeft--;
          f.barrageTimer = 0.24;
          const dx = actBuf.aimX;
          const dz = actBuf.aimZ;
          for (const sp of [-0.26, -0.13, 0, 0.13, 0.26]) {
            const ca = Math.cos(sp);
            const sa = Math.sin(sp);
            const sdx = dx * ca - dz * sa;
            const sdz = dx * sa + dz * ca;
            projectiles.push({
              ownerIdx: f.idx,
              ownerTag: "barrage",
              x: f.x + sdx * 1.4,
              y: f.y + 1.5,
              z: f.z + sdz * 1.4,
              vx: sdx * 48,
              vy: 0.03 * 48,
              vz: sdz * 48,
              kbAdd: T.keyboardBarragePelletKb,
              force: T.keyboardBarrageForce,
              radius: 1.5,
              blastRadius: 0,
              statusKind: "none",
              statusSec: 0,
              pullStrength: 0,
              bouncesLeft: 0,
              homingTurnRate: 0,
              life: 1.45,
            });
          }
        }
      }

      // Bull Charge Movement & Collision (with optional Smart Edge Brake!)
      if (f.chargeTimer > 0) {
        const cx = -Math.sin(f.yaw);
        const cz = -Math.cos(f.yaw);
        const lookFloor = getDeckFloorY(f.x + cx * 3.0, f.z + cz * 3.0);
        if (T.hammerChargeEdgeBrake && lookFloor < -50) {
          f.chargeTimer = 0;
          f.vx *= 0.2;
          f.vz *= 0.2;
        } else {
          f.vx = cx * T.hammerChargeSpeed;
          f.vz = cz * T.hammerChargeSpeed;
          applyMeleeArc(f, cx, cz, 3.8, T.hammerChargeKb, T.hammerChargeForce, 13.5, 0.7, 0, "q");
        }
      } else if (canAct && (actBuf.moveX !== 0 || actBuf.moveZ !== 0)) {
        if (inBlizzard) {
          f.vx += actBuf.moveX * 36 * dt;
          f.vz += actBuf.moveZ * 36 * dt;
          const spd = Math.hypot(f.vx, f.vz);
          if (spd > 23) {
            f.vx = (f.vx / spd) * 23;
            f.vz = (f.vz / spd) * 23;
          }
        } else {
          const slowM = f.slowTimer > 0 ? 0.56 : 1.0;
          f.x += actBuf.moveX * T.baseMoveSpeed * slowM * dt;
          f.z += actBuf.moveZ * T.baseMoveSpeed * slowM * dt;
        }
      }

      if (f.floatTimer > 0) f.floatTimer = Math.max(0, f.floatTimer - dt);
      if (f.slowTimer > 0) f.slowTimer = Math.max(0, f.slowTimer - dt);
      if (f.missileCd > 0) f.missileCd = Math.max(0, f.missileCd - dt);
      if (f.grounded) {
        f.coyoteTimer = AERIAL_COMBAT_SPEC.coyoteTimeSec;
        f.jetpackFuel = Math.min(1.0, f.jetpackFuel + AERIAL_COMBAT_SPEC.jetpackRegenPerSec * dt);
        f.jetpackActive = false;
      } else {
        f.coyoteTimer = Math.max(0, f.coyoteTimer - dt);
      }

      // Edge-triggered Double Jump + Coyote Time + Built-In Jetpack Aerial Hover/Recovery!
      const jumpJustPressed = actBuf.jump && !f.prevJumpPressed;
      f.prevJumpPressed = actBuf.jump;
      f.jetpackActive = false;
      if (canAct && jumpJustPressed) {
        if (f.grounded || f.coyoteTimer > 0) {
          f.vy = T.jumpVel;
          f.grounded = false;
          f.coyoteTimer = 0;
          f.jumpUses++;
        } else if (f.airJumpsLeft > 0) {
          f.airJumpsLeft--;
          f.vy = T.airJumpVel;
          f.vx = f.vx * 0.45 + actBuf.moveX * 14.5;
          f.vz = f.vz * 0.45 + actBuf.moveZ * 14.5;
          f.jumpUses++;
        }
      } else if (canAct && actBuf.jump && !f.grounded && f.airJumpsLeft <= 0 && f.jetpackFuel > 0.04) {
        f.jetpackActive = true;
        f.jetpackFuel = Math.max(0, f.jetpackFuel - AERIAL_COMBAT_SPEC.jetpackDrainPerSec * dt);
        f.vy = Math.min(AERIAL_COMBAT_SPEC.jetpackMaxAscentVel, f.vy + AERIAL_COMBAT_SPEC.jetpackThrustAccel * dt);
      }

      // Airborne Slam Dive when airborne above an adjacent rival and executing dodge+primary or high dive!
      if (!f.grounded && !f.airSlamming && canAct && f.y > liveCenterY + AERIAL_COMBAT_SPEC.airSlamMinHeight && nearRival && nearRivalDist < 9.0 && actBuf.dodge && actBuf.primary) {
        f.airSlamming = true;
        f.airSlamStartY = f.y;
        f.vy = AERIAL_COMBAT_SPEC.airSlamDiveVel;
      }

      // Tactical Lock-On Homing Missile (recharges every 10.5s, matching v3.0 live combat!)
      if (canAct && f.missileCd <= 0 && nearRival && nearRivalDist >= 14.0 && nearRivalDist <= 56.0 && actBuf.skillQ) {
        f.missileCd = AERIAL_COMBAT_SPEC.missileRechargeSec;
        const dxM = nearRival.x - f.x;
        const dzM = nearRival.z - f.z;
        const dlM = Math.hypot(dxM, dzM) || 1;
        projectiles.push({
          ownerIdx: f.idx,
          ownerTag: "homing_missile",
          x: f.x + (dxM / dlM) * 1.4,
          y: f.y + 1.9,
          z: f.z + (dzM / dlM) * 1.4,
          vx: (dxM / dlM) * AERIAL_COMBAT_SPEC.missileSpeed * 0.65,
          vy: 15.0,
          vz: (dzM / dlM) * AERIAL_COMBAT_SPEC.missileSpeed * 0.65,
          kbAdd: AERIAL_COMBAT_SPEC.missileKbAdd,
          force: AERIAL_COMBAT_SPEC.missileForce,
          radius: 1.05,
          blastRadius: AERIAL_COMBAT_SPEC.missileBlastRadius,
          statusKind: "none",
          statusSec: 0,
          pullStrength: 0,
          bouncesLeft: 0,
          homingTurnRate: AERIAL_COMBAT_SPEC.missileTurnRate,
          homingTargetIdx: nearRival.idx,
          isHomingMissile: true,
          popArcTimer: AERIAL_COMBAT_SPEC.missilePopArcSec,
          life: AERIAL_COMBAT_SPEC.missileLifeSec,
        });
      }

      // Gravity (scaled by Float debuff!), Umbrella Shield Glide, Drift Forces & Velocity Integration
      f.vx += driftNow.ax * dt;
      f.vz += driftNow.az * dt;
      const floatMult = f.floatTimer > 0 ? 0.36 : 1.0;
      if (!f.jetpackActive) {
        f.vy -= T.gravity * gravityMult * floatMult * dt;
      }
      if (!f.grounded && f.vy < 0 && f.shieldHp > 0) {
        const gCap = getShieldDef(f.shieldId).glideFallCap;
        if (gCap > 0) f.vy = Math.max(f.vy, -gCap);
      }
      f.y += f.vy * dt;
      f.x += f.vx * dt;
      f.z += f.vz * dt;
      if (isOceanDeck) {
        resolveOceanCoverCollisionXZ(f, 0.78);
      }

      const dragBase =
        f.freezeTimer > 0
          ? 0.78
          : mapDef.hasIceSurface
            ? 0.62
            : inBlizzard
              ? 0.42
              : f.grounded
                ? 0.015
                : 0.58;
      const drag = Math.pow(dragBase, dt);
      f.vx *= drag;
      f.vz *= drag;

      // Floor Landing on Multi-Tier Ocean Deck (+6.4m Sky Platforms & Pillars) OR 1,240m Open-World Terrain!
      const deckY = getDeckFloorY(f.x, f.z, prevY);
      if (deckY > -100 && prevY >= deckY - 1.8 && f.y <= deckY) {
        f.y = deckY;
        f.vy = 0;
        f.grounded = true;
        f.airJumpsLeft = T.airJumpsMax;
        if (f.airSlamming) {
          const dropH = Math.max(2, f.airSlamStartY - deckY);
          f.airSlamming = false;
          const multH = Math.min(1.5, 0.9 + dropH * 0.05);
          applyRadialBlast(
            f.x,
            f.z,
            AERIAL_COMBAT_SPEC.airSlamRadius,
            AERIAL_COMBAT_SPEC.airSlamKbAdd * multH,
            AERIAL_COMBAT_SPEC.airSlamBaseForce * multH,
            AERIAL_COMBAT_SPEC.airSlamLift,
            0.55,
            0,
            f.idx,
            "air_slam"
          );
        }
      } else if (f.y > deckY + 0.16) {
        f.grounded = false;
      }

      // Movement Telemetry
      f.distMoved += Math.hypot(f.x - prevX, f.z - prevZ);
      f.distCenterAccum += Math.hypot(f.x - liveCenterX, f.z - liveCenterZ);
      f.distCenterSamples++;

      // Hazards: Ocean Sweeper Bar (ocean_deck only!), Trampolines, Island Bounce Shrooms, Canyon Geysers, 6 Cannons & Tidal Wave!
      if (isOceanDeck && f.sweeperImmunity <= 0 && f.y >= BRAWL_ARENA.deckY - 0.5 && f.y <= BRAWL_ARENA.deckY + T.sweeperHitMaxHeight) {
        const rx = f.x - BRAWL_ARENA.x;
        const rz = f.z - BRAWL_ARENA.z;
        const dist = Math.hypot(rx, rz);
        if (dist >= 4.2 && dist <= 18.6) {
          const cosA = Math.cos(sweeperAngle);
          const sinA = Math.sin(sweeperAngle);
          if (Math.abs(rx * sinA + rz * cosA) <= 1.35) {
            f.sweeperImmunity = 0.7;
            const signAlong = rx * cosA - rz * sinA >= 0 ? 1 : -1;
            const tanX = -sinA * signAlong;
            const tanZ = -cosA * signAlong;
            if (
              hitFighter(
                f,
                (tanX * 0.72 + (rx / dist) * 0.55) * T.sweeperForce,
                T.sweeperLift,
                (tanZ * 0.72 + (rz / dist) * 0.55) * T.sweeperForce,
                T.sweeperKbAdd,
                0.65,
                0,
                -2,
                "sweeper"
              )
            ) {
              sweeperHits++;
            }
          }
        }
      }

      for (const tr of trampolines) {
        if (tr.cooldown <= 0 && Math.hypot(f.x - tr.x, f.z - tr.z) < 3.1 && Math.abs(f.y - tr.y) < 2.2) {
          tr.cooldown = 0.55;
          f.vx = tr.boostVx;
          f.vy = tr.boostY;
          f.vz = tr.boostVz;
          f.grounded = false;
          trampolineUses++;
          break;
        }
      }

      if (mapDef.hasGeysers) {
        for (const g of mapDef.geysers) {
          const st = isGeyserErupting(elapsedSec, g.phaseOffset);
          if (st.active && Math.hypot(f.x - g.x, f.z - g.z) < 4.2 && f.vy < 12) {
            f.vy = 27.5;
            f.grounded = false;
            geyserBoostsTotal++;
            break;
          }
        }
      }

      if (mapDef.hasIslandBouncers && f.vy < 10) {
        for (const sh of BOUNCE_SHROOM_SPOTS) {
          if (Math.hypot(f.x - sh.x, f.z - sh.z) < 3.6 && Math.abs(f.y - getHeight(sh.x, sh.z)) < 2.8) {
            f.vy = sh.boostY;
            f.grounded = false;
            trampolineUses++;
            break;
          }
        }
      }

      if (mapDef.hasCannons && f.cannonCd <= 0) {
        for (const c of CANNON_SPOTS) {
          if (Math.hypot(f.x - c.x, f.z - c.z) < 3.6 && Math.abs(f.y - getHeight(c.x, c.z)) < 3.4) {
            f.cannonCd = 3.2;
            f.vx = c.launchVx;
            f.vy = c.launchVy;
            f.vz = c.launchVz;
            f.grounded = false;
            f.cannonLaunches++;
            cannonLaunchesTotal++;
            f.score += 35;
            break;
          }
        }
      }

      if (waveActive && f.y < liveCenterY + 3.8 && f.y > liveCenterY - 2.0) {
        const wSpan = Math.min(42, liveSafeRadius + 6);
        const wx = liveCenterX + waveDirX * waveProgress * wSpan;
        const wz = liveCenterZ + waveDirZ * waveProgress * wSpan;
        const along = Math.abs((f.x - wx) * waveDirX + (f.z - wz) * waveDirZ);
        const perp = Math.abs(-(f.x - wx) * waveDirZ + (f.z - wz) * waveDirX);
        if (along <= 2.35 && perp <= 26) {
          hitFighter(f, waveDirX * 29, 11.5, waveDirZ * 29, 24, 0.7, 0, -2, "wave");
        }
      }

      for (let bi = bananas.length - 1; bi >= 0; bi--) {
        const b = bananas[bi];
        if (b.ownerIdx === f.idx && b.life > 14.4) continue;
        if (Math.hypot(f.x - b.x, f.z - b.z) < T.bananaSlipRadius && Math.abs(f.y - b.y) < 1.6) {
          bananas.splice(bi, 1);
          bananaSlips++;
          const fx = -Math.sin(f.yaw);
          const fz = -Math.cos(f.yaw);
          const owner = b.ownerIdx >= 0 && b.ownerIdx !== f.idx ? b.ownerIdx : -4;
          hitFighter(f, fx * T.bananaForce, 10.5, fz * T.bananaForce, T.bananaKbAdd, T.bananaStunSec, 0, owner, b.fromDrone ? "drone_banana" : "banana");
          if (b.fromDrone && b.ownerIdx >= 0) fighters[b.ownerIdx].droneTrapHits++;
          break;
        }
      }

      // Crown & Crate Pickups
      if (crown.holderIdx < 0 && crown.pickupCd <= 0 && Math.hypot(f.x - crown.x, f.z - crown.z) < 3.1 && Math.abs(f.y - crown.y) < 3.0) {
        crown.holderIdx = f.idx;
      }

      for (let ci = crates.length - 1; ci >= 0; ci--) {
        const c = crates[ci];
        if (c.landingTimer > 0) continue;
        if (Math.hypot(f.x - c.x, f.z - c.z) < 2.9) {
          crates.splice(ci, 1);
          cratesClaimed++;
          f.cratePickups++;
          f.score += 100;
          if (c.loot === "legendary_weapon") {
            const wDef = pickBiomeWeapon(mapId, rng, true);
            f.weaponId = wDef.id;
            f.weaponTier = 3;
            f.weaponAmmo = wDef.lootAmmo;
          } else if (c.loot === "weapon_upgrade") {
            f.weaponTier = Math.min(3, f.weaponTier + 1) as WeaponTier;
            f.shieldHp = getShieldDef(f.shieldId).maxHp;
          } else if (c.loot === "extra_heart") {
            f.lives = Math.min(4, f.lives + 1);
            f.kb = Math.round(f.kb * 0.5);
          } else if (c.loot === "chaos_bomb") {
            applyRadialBlast(f.x, f.z, 18, 28, 24, 13, 0.7, 0, f.idx, "chaos_bomb");
          }
          break;
        }
      }

      // World Weapon & Breakable Shield Pedestal Pickups (AI actively decides via actBuf.pickupLoot!)
      if (actBuf.pickupLoot) {
        for (const wp of worldPickups) {
          if (!wp.active) continue;
          if (Math.hypot(f.x - wp.x, f.z - wp.z) < 3.0) {
            if (wp.kind === "shield" && wp.shieldId && f.shieldHp < getShieldDef(f.shieldId).maxHp) {
              wp.active = false;
              wp.respawnTimer = 18;
              f.shieldId = wp.shieldId;
              f.shieldHp = getShieldDef(wp.shieldId).maxHp;
              f.cratePickups++;
              f.score += 45;
              break;
            } else if (wp.kind === "weapon" && wp.weaponId && (wp.weaponTier > f.weaponTier || (wp.weaponId === f.weaponId && f.weaponTier < 3))) {
              wp.active = false;
              wp.respawnTimer = 18;
              const wDef = getWeaponDef(wp.weaponId);
              if (f.weaponId === wDef.id) {
                f.weaponTier = Math.min(3, f.weaponTier + 1) as WeaponTier;
              } else {
                f.weaponId = wDef.id;
                f.weaponTier = wp.weaponTier;
                f.weaponAmmo = wDef.lootAmmo;
              }
              f.cratePickups++;
              f.score += 55;
              break;
            }
          }
        }
      }

      // Storm outside burn + Ocean Splash KO / Storm Star-KO Blast-Out Detection!
      let stormBlastKo = false;
      if (mapDef.hasStormWall) {
        const distStorm = Math.hypot(f.x - liveCenterX, f.z - liveCenterZ);
        if (distStorm > liveSafeRadius) {
          f.kb = Math.min(T.maxKbPct, f.kb + 18 * dt);
          if (distStorm - liveSafeRadius > 18.5 || f.kb >= 175) {
            stormBlastKo = true;
          }
        }
      }

      if (f.y <= waterLevel + BRAWL_ARENA.koWaterOffset || stormBlastKo) {
        f.deaths++;
        totalKOs++;
        if (stormBlastKo) stormKOs++;
        const bucket = Math.min(3, Math.floor(elapsedSec / 45));
        koTimeBuckets[bucket]++;
        koKbSum += f.kb;
        koKbCount++;

        const kIdx = f.lastAttackerIdx;
        const kKind = f.lastAttackerKind;
        f.lastAttackerIdx = -1;
        f.lastAttackerKind = "";
        f.lastAttackerTimer = 0;
        f.floatTimer = 0;
        f.slowTimer = 0;
        f.weaponId = f.starterWeaponId;
        f.weaponTier = 1;
        f.weaponAmmo = -1;
        f.shieldHp = getShieldDef(f.shieldId).maxHp;
        if (f.carryingIdx >= 0) {
          const carried = fighters[f.carryingIdx];
          if (carried) carried.beingCarriedByIdx = -1;
          f.carryingIdx = -1;
        }

        if (crown.holderIdx === f.idx) resetCrown();

        if (kIdx >= 0 && kIdx !== f.idx) {
          const killer = fighters[kIdx];
          killer.kos++;
          killer.weaponTier = Math.min(3, killer.weaponTier + 1) as WeaponTier;
          killer.score += T.koScore + Math.round(T.koScore * T.koEdgeBonusPct);
          killPairs.push([killer.classId, f.classId]);
          if (kKind === "grab") grabKOs++;
          if (kKind === "hook") killer.hookKOs++;
          if (kKind === "freeze") killer.freezeKOs++;
          if (kKind === "ally") killer.allyRobotKOs++;
          if (kKind === "shark") killer.sharkKOs++;
          if (kKind === "drone_banana" || kKind === "drone_tnt") killer.droneCausedKOs++;
          if (kKind === "tnt" || kKind === "drone_tnt") tntKOs++;
          if (kKind === "banana" || kKind === "drone_banana") bananaKOs++;
        } else if (kIdx === -2) {
          sweeperKOs++;
        } else if (kIdx === -3) {
          tntKOs++;
        } else if (kIdx === -4) {
          bananaKOs++;
        } else if (kIdx === -5) {
          bossKOsDealt++;
        } else {
          f.selfFalls++;
        }

        f.lives = Math.max(0, f.lives - 1);
        if (f.lives <= 0) {
          f.droneMode = true;
          f.becameDroneAtSec = elapsedSec;
          f.x = liveCenterX;
          f.y = liveCenterY + 18.5;
          f.z = liveCenterZ + 10;
          f.vx = 0;
          f.vy = 0;
          f.vz = 0;
        } else {
          f.respawnTimer = T.respawnDelaySec;
        }
      }
    }

    // Respawn World Pedestals with fresh random weapons from full 60-weapon pool!
    for (const wp of worldPickups) {
      if (!wp.active) {
        wp.respawnTimer -= dt;
        if (wp.respawnTimer <= 0) {
          wp.active = true;
          if (wp.kind === "weapon") {
            wp.weaponId = pickBiomeWeapon(mapId, rng, wp.weaponTier >= 3).id;
          } else {
            wp.shieldId = pickRandomShield(rng).id;
          }
        }
      }
    }

    // ── 5. Step Projectiles (Homing, Ricochet, Heavy Blasts, Vortex Pull, Banana Drops!), Summoned Blast Robots & Boss ──
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.life -= dt;
      if (pr.homingTurnRate > 0) {
        if (pr.popArcTimer && pr.popArcTimer > 0) {
          pr.popArcTimer = Math.max(0, pr.popArcTimer - dt);
        } else {
          let bestT: SimFighterState | null = null;
          if (typeof pr.homingTargetIdx === "number") {
            const locked = fighters[pr.homingTargetIdx];
            if (locked && locked.idx !== pr.ownerIdx && !locked.droneMode && locked.respawnTimer <= 0) {
              bestT = locked;
            }
          }
          if (!bestT) {
            let bestD = pr.isHomingMissile ? 65 : 32;
            for (const f of fighters) {
              if (f.idx === pr.ownerIdx || f.droneMode || f.respawnTimer > 0) continue;
              const d = Math.hypot(f.x - pr.x, f.z - pr.z);
              if (d < bestD) {
                bestD = d;
                bestT = f;
              }
            }
          }
          if (bestT) {
            const sp = pr.isHomingMissile ? AERIAL_COMBAT_SPEC.missileSpeed : Math.hypot(pr.vx, pr.vy, pr.vz) || 28;
            const tx = bestT.x - pr.x;
            const ty = bestT.y + 1.3 - pr.y;
            const tz = bestT.z - pr.z;
            const tl = Math.hypot(tx, ty, tz) || 1;
            const blend = Math.min(1, pr.homingTurnRate * dt);
            const curSp = Math.hypot(pr.vx, pr.vy, pr.vz) || sp;
            const nx = pr.vx / curSp + (tx / tl - pr.vx / curSp) * blend;
            const ny = pr.isHomingMissile ? pr.vy / curSp + (ty / tl - pr.vy / curSp) * blend : pr.vy / curSp;
            const nz = pr.vz / curSp + (tz / tl - pr.vz / curSp) * blend;
            const nl = Math.hypot(nx, ny, nz) || 1;
            pr.vx = (nx / nl) * sp;
            if (pr.isHomingMissile) pr.vy = (ny / nl) * sp;
            pr.vz = (nz / nl) * sp;
          }
        }
      }
      if (pr.blastRadius > 0 && !pr.isHomingMissile) pr.vy -= 10.5 * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.z += pr.vz * dt;
      let remove = pr.life <= 0 || pr.y < waterLevel;
      if (!remove && isOceanDeck && checkOceanCoverProjectileHit(pr.x, pr.y, pr.z, pr.radius)) {
        if (pr.blastRadius > 0) {
          applyRadialBlast(pr.x, pr.z, pr.blastRadius * 0.7, pr.kbAdd * 0.65, pr.force * 0.65, 11, 0.45, 0, pr.ownerIdx, pr.ownerTag);
        }
        remove = true;
      }
      if (!remove && pr.bouncesLeft > 0) {
        const floor = getDeckFloorY(pr.x, pr.z, pr.y + 0.8);
        if (floor > -100 && pr.y <= floor + 0.55) {
          pr.y = floor + 0.6;
          pr.vy = Math.max(4.5, Math.abs(pr.vy) * 0.75);
          pr.bouncesLeft--;
        }
      }

      if (!remove) {
        detonateTntsNear(pr.x, pr.z, pr.radius + 1.1, pr.ownerIdx);
        for (const f of fighters) {
          if (f.idx === pr.ownerIdx || f.droneMode || f.respawnTimer > 0) continue;
          if (Math.hypot(pr.x - f.x, pr.z - f.z) <= pr.radius + 0.9 && Math.abs(pr.y - (f.y + 1.3)) < 2.2) {
            const len = Math.hypot(pr.vx, pr.vz) || 1;
            let nx = pr.vx / len;
            let nz = pr.vz / len;
            if (pr.blastRadius > 0) {
              applyRadialBlast(pr.x, pr.z, pr.blastRadius, pr.kbAdd, pr.force, pr.statusKind === "float" ? 19.5 : 15.5, 0.75, 0, pr.ownerIdx, pr.ownerTag);
            } else {
              if (pr.pullStrength > 0) {
                nx = -nx;
                nz = -nz;
              }
              if (pr.statusKind === "banana") {
                bananas.push({ ownerIdx: pr.ownerIdx, fromDrone: false, x: f.x, y: f.y, z: f.z, life: 14 });
              }
              const lift = pr.statusKind === "float" ? 17.5 : pr.statusKind === "dance" ? 11.5 : 10.2;
              const hitForce = pr.pullStrength > 0 ? Math.max(pr.force, pr.pullStrength) : pr.force;
              hitFighter(
                f,
                nx * hitForce,
                lift,
                nz * hitForce,
                pr.kbAdd,
                pr.statusKind === "stun" ? pr.statusSec : 0.35,
                pr.statusKind === "freeze" ? pr.statusSec : 0,
                pr.ownerIdx,
                pr.ownerTag,
                pr.statusKind === "float" ? pr.statusSec : 0,
                pr.statusKind === "slow" ? pr.statusSec : 0,
                false
              );
            }
            remove = true;
            break;
          }
        }
        if (!remove && boss.active) {
          if (Math.hypot(pr.x - boss.x, pr.z - boss.z) <= pr.radius + 2.4 && Math.abs(pr.y - (boss.y + 2.1)) < 3.2) {
            const len = Math.hypot(pr.vx, pr.vz) || 1;
            hitBoss((pr.vx / len) * pr.force, 9, (pr.vz / len) * pr.force, pr.kbAdd, pr.ownerIdx);
            remove = true;
          }
        }
      }
      if (remove) projectiles.splice(i, 1);
    }

    for (let i = allies.length - 1; i >= 0; i--) {
      const a = allies[i];
      a.life -= dt;
      a.attackCd -= dt;
      let best: SimFighterState | null = null;
      let bestD = Infinity;
      for (const f of fighters) {
        if (f.idx === a.ownerIdx || f.droneMode || f.respawnTimer > 0) continue;
        const d = Math.hypot(f.x - a.x, f.z - a.z);
        if (d < bestD) {
          bestD = d;
          best = f;
        }
      }
      if (best) {
        const rx = best.x - a.x;
        const rz = best.z - a.z;
        const d = Math.hypot(rx, rz) || 1;
        if (d > 5.0) {
          a.x += (rx / d) * T.mechAllySpeed * dt;
          a.z += (rz / d) * T.mechAllySpeed * dt;
        }
        if (a.attackCd <= 0 && d < T.mechAllyRange) {
          a.attackCd = T.mechAllyAttackCd;
          projectiles.push({
            ownerIdx: a.ownerIdx,
            ownerTag: "ally",
            x: a.x,
            y: liveCenterY + 1.3,
            z: a.z,
            vx: (rx / d) * 38,
            vy: 0.04 * 38,
            vz: (rz / d) * 38,
            kbAdd: T.mechAllyKb,
            force: T.mechAllyForce,
            radius: 1.5,
            blastRadius: 0,
            statusKind: "none",
            statusSec: 0,
            pullStrength: 0,
            bouncesLeft: 0,
            homingTurnRate: 0,
            life: 1.45,
          });
        }
      }
      if (a.life <= 0) allies.splice(i, 1);
    }

    if (boss.active) {
      const bPrevY = boss.y;
      boss.vy -= 32 * dt;
      boss.y += boss.vy * dt;
      boss.x += boss.vx * dt;
      boss.z += boss.vz * dt;
      const bDrag = Math.pow(0.06, dt);
      boss.vx *= bDrag;
      boss.vz *= bDrag;

      const bDeck = getDeckFloorY(boss.x, boss.z);
      if (bDeck > -100 && bPrevY >= bDeck - 1.5 && boss.y <= bDeck) {
        boss.y = bDeck;
        boss.vy = 0;
      }

      let chase: SimFighterState | null = null;
      let chaseD = Infinity;
      for (const f of fighters) {
        if (f.droneMode || f.respawnTimer > 0) continue;
        const d = Math.hypot(f.x - boss.x, f.z - boss.z);
        if (d < chaseD) {
          chaseD = d;
          chase = f;
        }
      }
      if (chase && boss.y >= waterLevel + 1.2) {
        const rx = chase.x - boss.x;
        const rz = chase.z - boss.z;
        const d = Math.hypot(rx, rz) || 1;
        if (d > 4.2) {
          boss.x += (rx / d) * T.bossSpeed * dt;
          boss.z += (rz / d) * T.bossSpeed * dt;
        }
        boss.slamCd -= dt;
        if (boss.slamCd <= 0 && d < 9.5) {
          boss.slamCd = T.bossSlamCooldown;
          applyRadialBlast(boss.x, boss.z, T.bossSlamRadius, T.bossSlamKb, T.bossSlamForce, 15, 0.85, 0, -5, "boss");
        }
      }
      const bossBlastOut = mapDef.hasStormWall && Math.hypot(boss.x - liveCenterX, boss.z - liveCenterZ) > liveSafeRadius + 18.5;
      if (boss.y <= waterLevel + 0.8 || bossBlastOut) {
        boss.active = false;
        bossDefeated = true;
        if (boss.lastAttackerIdx >= 0) {
          fighters[boss.lastAttackerIdx].score += T.bossKoScore;
        }
      }
    }

    // Track Leader Changes every 1 second
    if (stepCount % 30 === 0) {
      let topIdx = 0;
      let topVal = -1;
      for (const f of fighters) {
        const val = f.score + (crown.holderIdx === f.idx ? T.crownEndBonus : 0) + (T.alivePriorityInTimeout && !f.droneMode ? 10000 : 0);
        if (val > topVal) {
          topVal = val;
          topIdx = f.idx;
        }
      }
      if (currentLeaderIdx >= 0 && topIdx !== currentLeaderIdx) leadChanges++;
      currentLeaderIdx = topIdx;
    }

    // Check Last Survivor Standing!
    let aliveCount = 0;
    for (const f of fighters) if (!f.droneMode) aliveCount++;
    if (aliveCount <= 1) {
      endedByTimeout = false;
      break;
    }
  }

  // ── 6. Rank Fighters & Compute Pure RL Reward Fitness (Aligned 100% with Real Game Win Rules!) ──
  const ranked = [...fighters].sort((a, b) => {
    if (T.alivePriorityInTimeout) {
      const aa = a.droneMode ? 0 : 1;
      const ba = b.droneMode ? 0 : 1;
      if (ba !== aa) return ba - aa;
    }
    const sa = a.score + (crown.holderIdx === a.idx ? T.crownEndBonus : 0);
    const sb = b.score + (crown.holderIdx === b.idx ? T.crownEndBonus : 0);
    return sb - sa;
  });

  const rankByIdx = new Map<number, number>();
  ranked.forEach((f, r) => rankByIdx.set(f.idx, r + 1));
  const winnerIdx = ranked[0].idx;

  const summaries: FighterMatchSummary[] = fighters.map((f) => {
    const rank = rankByIdx.get(f.idx) ?? 4;
    const won = rank === 1;
    const finalScore = f.score + (crown.holderIdx === f.idx ? T.crownEndBonus : 0);
    // Pure game-aligned fitness: strongly rewards actually WINNING the real ruleset (+1200/#1, +400/#2, +100/#3),
    // plus real game score, real KOs, hits landed, and light penalty for unforced self-falls!
    // Crucially: we do NOT artificially force AI to play "how we wish" — we reward REAL WINNING so AI exposes
    // EVERY genuine exploit & degenerate strategy in the ruleset!
    const rankBonus = rank === 1 ? 1200 : rank === 2 ? 420 : rank === 3 ? 100 : 0;
    const fitness = rankBonus + finalScore * 0.85 + f.hitsLanded * 10 - f.selfFalls * 120;

    return {
      idx: f.idx,
      classId: f.classId,
      won,
      rank,
      fitness,
      score: Math.round(finalScore),
      kos: f.kos,
      deaths: f.deaths,
      selfFalls: f.selfFalls,
      livesLeft: f.lives,
      survivalSec: Number(f.survivalSec.toFixed(1)),
      crownSec: Number(f.crownSec.toFixed(1)),
      maxKb: Math.round(f.maxKb),
      avgDistCenter: Number((f.distCenterAccum / Math.max(1, f.distCenterSamples)).toFixed(1)),
      distMoved: Math.round(f.distMoved),
      primaryUses: f.primaryUses,
      qUses: f.qUses,
      eUses: f.eUses,
      dodgeUses: f.dodgeUses,
      jumpUses: f.jumpUses,
      grabUses: f.grabUses,
      parryDeflects: f.parryDeflects,
      cannonLaunches: f.cannonLaunches,
      hitsLanded: f.hitsLanded,
      qHitsLanded: f.qHitsLanded,
      eHitsLanded: f.eHitsLanded,
      swapEdgeCheeses: f.swapEdgeCheeses,
      shieldReflects: f.shieldReflects,
      cratePickups: f.cratePickups,
      becameDroneAtSec: Number(f.becameDroneAtSec.toFixed(1)),
      droneDrops: f.droneDrops,
      droneTrapHits: f.droneTrapHits,
      droneCausedKOs: f.droneCausedKOs,
      hookKOs: f.hookKOs,
      freezeKOs: f.freezeKOs,
      allyRobotKOs: f.allyRobotKOs,
      sharkKOs: f.sharkKOs,
    };
  });

  return {
    seed: params.seed,
    mapId,
    durationSec: Number((BRAWL_MATCH_DURATION_SEC - timeLeft).toFixed(1)),
    endedByTimeout,
    winnerIdx,
    winnerClass: fighters[winnerIdx].classId,
    leadChanges,
    totalKOs,
    stormKOs,
    grabKOs,
    cannonLaunches: cannonLaunchesTotal,
    geyserBoosts: geyserBoostsTotal,
    parryDeflects: parryDeflectsTotal,
    koTimeBuckets,
    koKbSum,
    koKbCount,
    sweeperHits,
    sweeperKOs,
    trampolineUses,
    tntBooms,
    tntKOs,
    bananaSlips,
    bananaKOs,
    cratesSpawned,
    cratesClaimed,
    bossSpawned: boss.spawned,
    bossKOsDealt,
    bossDefeated,
    killPairs,
    fighters: summaries,
  };
}

export const ALL_CLASS_IDS: readonly BrawlerClassId[] = BRAWLER_CLASSES.map((c) => c.id);
