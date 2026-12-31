// Zero-Dependency 64-Dim Normalized Neural Observation Encoder (Single Source of Truth)
// Shared 1:1 between 3D WebGL BrawlerAiManager, PlayerAutoPilot, AND Headless BrawlSimCore.
// Kept decoupled from BrawlSimCore so Frame-0 runtime never bundles the 2,600-line headless RL simulator.

import { BRAWL_ARENA, BRAWL_MATCH_DURATION_SEC, type BrawlerClassId } from "../config/brawlerClasses";

const CLASS_INDEX: Record<BrawlerClassId, number> = {
  keyboard: 0,
  sonic: 1,
  plunger: 2,
  frost: 3,
  hammer: 4,
  mech: 5,
};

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
  readonly weaponRange?: number;
  readonly weaponTier?: number;
  readonly shieldHpRatio?: number;
  readonly pickupUpgradeUrgency?: number;
}

/** Shared 64-dim normalized observation encoder — used 1:1 by BOTH BrawlSimCore AND real 3D BrawlerAiManager! */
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

  // 48..59: Multi-Map, Open-World & Physical Comedy Features (12)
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

  // 60..63: Full 60-Weapon + 15-Breakable-Shield Context (4)
  out[k++] = Math.max(0, Math.min(1.2, (ctx.weaponRange ?? 22) / 36));
  out[k++] = Math.max(0, Math.min(1, ((ctx.weaponTier ?? 1) - 1) / 2));
  out[k++] = Math.max(0, Math.min(1, ctx.shieldHpRatio ?? 1));
  out[k++] = Math.max(0, Math.min(1, ctx.pickupUpgradeUrgency ?? 0));
}
