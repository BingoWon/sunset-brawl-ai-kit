// Single Source of Truth — Party-Brawler Physics, Balance, Hazard & Scoring Tuning (Gen 5 — Final Converged Balance!)
// Shared 1:1 by BOTH the real 3D WebGL game AND the headless Self-Play RL simulator (ZERO sim-to-real gap!).

export const BRAWL_TUNING = {
  // ── Knockback & Movement Physics (Golden Smash Curve + 1x Air Recovery Double-Jump!) ──
  globalForceMult: 0.51, // Sweet spot: ~135-155% lethal KB, thrilling 65-85s matches!
  kbScaleDivisor: 68,
  kbLiftDivisor: 155,
  frozenKbMult: 1.32, // Tuned down from 1.55 (was pushing Frost to 52.3% WR!)
  maxKbPct: 260,
  gravity: 34,
  baseMoveSpeed: 16.5,
  sprintMoveSpeed: 21.5,
  jumpVel: 16.4,
  airJumpsMax: 1,
  airJumpVel: 15.4,
  dodgeSpeed: 21.5,
  dodgeLift: 2.2,
  dodgeCooldown: 3.2,
  dodgeInvulnSec: 0.30,
  grabCooldownSec: 4.5, // Gen 6 RL audit: prevents 54s chain-grab cheese while keeping clutch hurls hilarious!
  grabMinKb: 115,
  grabMinStunSec: 0.48,
  grabThrowForce: 28,
  grabThrowKb: 20,
  respawnDelaySec: 2.0,
  respawnInvulnSec: 2.4,

  // ── Scoring & Victory Incentives ──
  koScore: 180,
  bossKoScore: 500,
  crownPointsPerSec: 48,
  crownEndBonus: 450,
  crownKbResistance: 0.86,
  crownKnockLooseMinKb: 20,
  alivePriorityInTimeout: true,
  koEdgeBonusPct: 0,

  // ── Shrinking Arena & Hazards ──
  padSinkTimes: [152, 136, 120, 104, 88, 72] as readonly number[],
  sweeperBaseSpeed: 1.12,
  sweeperUrgentMult: 1.48,
  sweeperKbAdd: 24,
  sweeperForce: 22,
  sweeperLift: 11.0,
  sweeperHitMaxHeight: 1.82,
  tntBlastRadius: 10.8,
  tntKbAdd: 34,
  tntForce: 28,
  tntLift: 15.0,
  tntRespawnSec: 12,
  bananaSlipRadius: 2.25,
  bananaKbAdd: 20,
  bananaForce: 21,
  bananaStunSec: 0.95,
  trampolineBoostY: 25.5,

  // ── Airdrop Crates, Mid-Match Boss & Revenge Drone ──
  crateFirstDelaySec: 9,
  crateIntervalSec: 16,
  crateMaxActive: 3,
  bossSpawnAtTimeLeft: 136,
  bossSpeed: 9.4,
  bossSlamCooldown: 2.7,
  bossSlamRadius: 11.5,
  bossSlamKb: 36, // Boss is genuinely scary now!
  bossSlamForce: 34,
  bossKbResist: 0.64, // Heavier Titan so defeat rate lands in exciting ~45-65% zone!
  bossKbDivisor: 125,
  droneSpeed: 33,
  droneDropBananaCd: 2.3,
  droneDropTntCd: 3.6,
  droneDropMistCd: 5.0,
  droneTntFuseSec: 1.35,

  // ── Class Specific Combat Parameters (Gen 6 Multi-Map & Open-World Converged Balance!) ──
  keyboardShotgunPellets: 3,
  keyboardPelletKb: 13.0, // Open-World range/impact buff (was 18.3% WR across 7 maps)
  keyboardPelletForce: 17.2,
  keyboardPelletSpeed: 50,
  keyboardTrapThrowDist: 10.5,
  keyboardTrapBananaCount: 2,
  keyboardTrapFuseSec: 1.5,
  keyboardBarrageWaves: 3,
  keyboardBarragePelletKb: 11.5,
  keyboardBarrageForce: 17.5,

  sonicOrbRadius: 2.0, // Bigger chunky sonic pulse orb!
  sonicRoarRadius: 15.2, // True AoE blast king (buffed from 10.0% WR!)
  sonicRoarKb: 32,
  sonicRoarForce: 30,
  sonicVortexRadius: 16.0,
  sonicVortexKb: 30,
  sonicVortexForce: 26,
  sonicVortexPullForce: 18,

  plungerHookRange: 27,
  plungerHookMinDot: 0.46,
  plungerHookPullForce: 25,
  plungerHookKb: 17,
  plungerHookStunSec: 1.0,
  plungerAegisDuration: 1.8, // Gen 6 R2 audit: trimmed from 2.1s (was 37.2% WR across ocean decks)
  plungerAegisBlastRadius: 8.5,
  plungerAegisKb: 16,
  plungerAegisForce: 20,
  plungerReflectKb: 10,

  frostPrimaryFreezeSec: 0.0,
  frostQRange: 12.2, // Gen 6 R2 audit: slight open-world buff (was 11.7% WR)
  frostQKb: 21,
  frostQForce: 16.5,
  frostQFreezeSec: 1.85,
  frostBlizzardRadius: 12.0,
  frostBlizzardDuration: 6.5,
  frostBlizzardKb: 20,
  frostBlizzardForce: 16,
  frostBlizzardFreezeSec: 1.35,
  frostBlizzardSelfShieldSec: 0.0,
  frostImmuneToOwnBlizzard: true,

  hammerChargeDuration: 0.48,
  hammerChargeSpeed: 22.5,
  hammerChargeEdgeBrake: true,
  hammerChargeKb: 21.5, // Gen 6 R2 audit: restored after grab-chain nerf (was 16.3% WR)
  hammerChargeForce: 24.0,
  hammerSlamRadius: 13.0,
  hammerSlamKb: 31,
  hammerSlamForce: 27,
  hammerSlamLift: 15.0,

  mechSwapRange: 32,
  mechSwapMinDot: 0.5,
  mechSwapRequireGrounded: false,
  mechSwapMinYOffset: -2.2,
  mechSwapPostInvulnSec: 0.45,
  mechSwapShockKb: 14,
  mechAllyLifeSec: 9.5,
  mechAllySpeed: 10.8,
  mechAllyAttackCd: 1.35,
  mechAllyRange: 16.0,
  mechAllyKb: 18,
  mechAllyForce: 22.0,
} as const;
