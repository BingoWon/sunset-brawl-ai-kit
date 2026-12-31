// Single Source of Truth — Full 60-Weapon (12 Melee + 48 Ranged) × 3-Tier Evolution
// & 15-Breakable-Shield (Normal / Damaged / Broken) Party-Brawler Arsenal (BEFORE DUSK v6.0)
// Shared 1:1 between 3D WebGL Combat, Lobby 60-Weapon Armory Catalog, Biome Pedestals & 52-Core Gen 7 RL Sim!

import type { ArenaMapId } from "./arenaMaps";
import type { BrawlerClassId, CombatAnimName } from "./brawlerClasses";

export type WeaponCategory =
  | "melee"
  | "knockback"
  | "chaos"
  | "homing"
  | "heavy";

export type WeaponArchetype =
  | "melee_cleave"
  | "melee_deflect"
  | "melee_dash"
  | "shotgun_spread"
  | "heavy_blast"
  | "punch_line"
  | "homing_swarm"
  | "ricochet_disc"
  | "vortex_pull"
  | "stream_push"
  | "chaos_debuff"
  | "sonic_party";

export type WeaponStatusKind =
  | "none"
  | "freeze"
  | "float"
  | "slow"
  | "banana"
  | "dance"
  | "chipmunk"
  | "paint"
  | "stun";

export type WeaponTier = 1 | 2 | 3;

export type WeaponSoundStyle =
  | "whack"
  | "saber"
  | "pop"
  | "cannon"
  | "laser"
  | "horn"
  | "vacuum"
  | "spray"
  | "frost";

export type WeaponFireMode = "auto" | "charge" | "burst" | "semi" | "melee_combo";

export type WeaponDeliveryKind = "melee" | "projectile" | "hitscan_beam" | "stream" | "arc_lob";

export type WeaponReticleStyle = "dot" | "shotgun" | "cross" | "heavy" | "stream" | "melee";

export interface WeaponDef {
  readonly id: string;
  readonly index: number;
  readonly name: string;
  readonly shortName: string;
  readonly category: WeaponCategory;
  readonly archetype: WeaponArchetype;
  readonly isMelee: boolean;
  readonly fireMode: WeaponFireMode;
  readonly fireModeLabel: string;
  readonly deliveryKind: WeaponDeliveryKind;
  readonly reticleStyle: WeaponReticleStyle;
  readonly heatPerShot: number;
  readonly recoilPitch: number;
  readonly fovKick: number;
  readonly tier2Perk: string;
  readonly tier3Perk: string;
  readonly badge: string;
  readonly tagline: string;
  /** Node stem inside Blender atlases: melee -> atlas_weapons_melee (`${nodeBase}_t1/t2/t3`), ranged -> atlas_weapons_ranged_t1/t2/t3 (`${nodeBase}_t1/t2/t3`) */
  readonly nodeBase: string;
  /** Bespoke projectile node inside `atlas_weapons_projectiles` (empty for pure melee) */
  readonly projectileNode: string;
  readonly colorHex: number;
  readonly cssColor: string;
  readonly anim: CombatAnimName;
  readonly soundStyle: WeaponSoundStyle;
  readonly cooldown: number;
  readonly kbAdd: number;
  readonly baseForce: number;
  readonly range: number;
  readonly projSpeed: number;
  readonly projRadius: number;
  readonly pelletCount: number;
  readonly spreadRad: number;
  readonly blastRadius: number;
  readonly deflectProjectiles: boolean;
  readonly statusKind: WeaponStatusKind;
  readonly statusSec: number;
  readonly pullStrength: number; // >0 pulls target toward attacker before/instead of push
  readonly bounceCount: number;
  readonly homingTurnRate: number;
  readonly dashSpeed: number;
  readonly lootAmmo: number; // ammo when picked up from world/airdrop (-1 for starter infinite)
  readonly legendaryDrop: boolean;
  readonly biomeMaps: readonly ArenaMapId[];
}

export interface ShieldDef {
  readonly id: string;
  readonly index: number;
  readonly name: string;
  readonly shortName: string;
  readonly badge: string;
  readonly tagline: string;
  /** Node stem inside `atlas_shields_breakable`: `${nodeBase}_normal`, `_damaged`, `_broken` */
  readonly nodeBase: string;
  readonly maxHp: number;
  readonly blockReduction: number; // 0.45..0.68 knockback absorbed when shield intact
  readonly reflectProjectiles: boolean;
  readonly glideFallCap: number; // >0 (e.g. Umbrella 4.8 m/s) enables mid-air parachute glide!
  readonly counterStunSec: number; // >0 stuns melee attacker on block
  readonly colorHex: number;
  readonly cssColor: string;
}

type RawWeaponSeed = {
  id: string;
  name: string;
  shortName: string;
  category: WeaponCategory;
  archetype: WeaponArchetype;
  badge: string;
  tagline: string;
  nodeBase: string;
  projectileNode: string;
  colorHex: number;
  cssColor: string;
  anim?: CombatAnimName;
  soundStyle?: WeaponSoundStyle;
  cooldown?: number;
  kbAdd?: number;
  baseForce?: number;
  range?: number;
  projSpeed?: number;
  projRadius?: number;
  pelletCount?: number;
  spreadRad?: number;
  blastRadius?: number;
  deflectProjectiles?: boolean;
  statusKind?: WeaponStatusKind;
  statusSec?: number;
  pullStrength?: number;
  bounceCount?: number;
  homingTurnRate?: number;
  dashSpeed?: number;
  lootAmmo?: number;
  legendaryDrop?: boolean;
  biomeMaps?: readonly ArenaMapId[];
};

const ALL_MAPS: readonly ArenaMapId[] = [
  "open_world_island",
  "sunset_octagon",
  "pirate_seesaw",
  "turbo_conveyor",
  "canyon_crater",
  "frost_cavern",
  "summit_lighthouse",
];

const HITSCAN_BEAM_IDS = new Set([
  "wpn_energy_blaster",
  "wpn_inverter",
  "wpn_violin_crossbow",
  "wpn_pointer",
  "wpn_power_chord",
]);

const AUTO_FIRE_IDS = new Set([
  "wpn_water_blaster",
  "wpn_igniter",
  "wpn_minigun",
  "wpn_spice_launcher",
  "wpn_cash_cannon",
  "wpn_paint_gun",
  "wpn_sauce_gun",
  "wpn_banana_gun",
  "wpn_freezer",
  "wpn_vacuum_gun",
  "wpn_polarity_gun",
  "wpn_plunger_gun",
  "wpn_measurer",
]);

const BURST_FIRE_IDS = new Set([
  "wpn_tennis_cannon",
  "wpn_staple_gun",
  "wpn_bubble_gun",
  "wpn_inflatable_rifle",
  "wpn_beat_blaster",
  "wpn_toilet_roll_gun",
]);

const CHARGE_FIRE_IDS = new Set([
  "wpn_shark_cannon",
  "wpn_cannonball",
  "wpn_firework_gun",
  "wpn_dynamite",
  "wpn_grill_launcher",
  "wpn_potato_launcher",
  "wpn_gumball_cannon",
  "wpn_energy_blaster",
  "wpn_inverter",
  "wpn_violin_crossbow",
  "wpn_pointer",
  "wpn_boxing_bag",
  "wpn_bonebreaker",
]);

const ARC_LOB_IDS = new Set([
  "wpn_shark_cannon",
  "wpn_cannonball",
  "wpn_firework_gun",
  "wpn_dynamite",
  "wpn_grill_launcher",
  "wpn_potato_launcher",
  "wpn_gumball_cannon",
]);

function deriveWeaponAaaProfile(
  id: string,
  arch: WeaponArchetype,
  isMelee: boolean,
  blastRadius: number
): {
  fireMode: WeaponFireMode;
  fireModeLabel: string;
  deliveryKind: WeaponDeliveryKind;
  reticleStyle: WeaponReticleStyle;
  heatPerShot: number;
  recoilPitch: number;
  fovKick: number;
  tier2Perk: string;
  tier3Perk: string;
} {
  if (isMelee) {
    return {
      fireMode: "melee_combo",
      fireModeLabel: "3段连招·长按破盾",
      deliveryKind: "melee",
      reticleStyle: "melee",
      heatPerShot: 0,
      recoilPitch: 0.014,
      fovKick: 1.6,
      tier2Perk: arch === "melee_deflect" ? "范围+22% · 劈弹自动追踪原发射者" : "范围+22% · 3段终结附带破盾震荡波",
      tier3Perk: "终结技/蓄力额外斩出 18m 穿透剑气波",
    };
  }

  const deliveryKind: WeaponDeliveryKind = HITSCAN_BEAM_IDS.has(id)
    ? "hitscan_beam"
    : arch === "stream_push" || arch === "vortex_pull"
      ? "stream"
      : ARC_LOB_IDS.has(id) || blastRadius > 0
        ? "arc_lob"
        : "projectile";

  const fireMode: WeaponFireMode = AUTO_FIRE_IDS.has(id)
    ? "auto"
    : CHARGE_FIRE_IDS.has(id)
      ? "charge"
      : BURST_FIRE_IDS.has(id)
        ? "burst"
        : "semi";

  const fireModeLabel =
    fireMode === "auto"
      ? arch === "vortex_pull"
        ? "按住持续吸入·松手反喷"
        : "按住全自动倾泻"
      : fireMode === "charge"
        ? deliveryKind === "hitscan_beam"
          ? "蓄力即中穿透光束"
          : "蓄力抛物线破盾重炮"
        : fireMode === "burst"
          ? "三连发脉冲点射"
          : "半自动精准快射";

  const reticleStyle: WeaponReticleStyle =
    arch === "shotgun_spread"
      ? "shotgun"
      : deliveryKind === "hitscan_beam"
        ? "cross"
        : deliveryKind === "arc_lob"
          ? "heavy"
          : deliveryKind === "stream"
            ? "stream"
            : "dot";

  const heatPerShot =
    fireMode === "auto"
      ? arch === "vortex_pull"
        ? 4.5
        : 6.5
      : fireMode === "burst"
        ? 5.0
        : deliveryKind === "hitscan_beam"
          ? 24.0
          : 0;

  const recoilPitch =
    deliveryKind === "arc_lob"
      ? 0.048
      : arch === "shotgun_spread"
        ? 0.042
        : deliveryKind === "hitscan_beam"
          ? 0.036
          : fireMode === "auto"
            ? 0.014
            : 0.024;

  const fovKick =
    deliveryKind === "arc_lob"
      ? 3.2
      : arch === "shotgun_spread"
        ? 2.4
        : deliveryKind === "hitscan_beam"
          ? 2.8
          : fireMode === "auto"
            ? 0.55
            : 1.2;

  let tier2Perk = "弹体穿透首位目标 + 溅射强化";
  let tier3Perk = "每 3 发触发超载黄金破盾星爆";
  if (arch === "shotgun_spread") {
    tier2Perk = "弹丸 +2 颗 · 9m 内贴脸 1.25× 暴击";
    tier3Perk = "弹丸 +4 颗 · 外缘弹丸支持墙面弹跳";
  } else if (arch === "heavy_blast") {
    tier2Perk = "爆破半径 +24% · 落地留 3.5s 灼烧池";
    tier3Perk = "主爆分裂 3 枚子母集束炸弹连环轰炸";
  } else if (arch === "homing_swarm") {
    tier2Perk = "双联追踪弹齐射 · 左右弧线包抄";
    tier3Perk = "三联蜂群齐射 · 命中触发迷你震荡爆";
  } else if (arch === "ricochet_disc") {
    tier2Perk = "弹跳 +2 次 · 每次反弹伤害速度 +18%";
    tier3Perk = "命中自动连锁弹射向 14m 内下名对手";
  } else if (arch === "vortex_pull") {
    tier2Perk = "吸力漏斗 +35% · 可吸 TNT/香蕉皮反吐";
    tier3Perk = "松手吐出 10m 聚怪重力黑洞爆弹";
  } else if (arch === "stream_push") {
    tier2Perk = "射程 +25% · 落地生成 4s 减速元素池";
    tier3Perk = "持续喷射 0.8s 释放过压巨浪轰海波";
  } else if (deliveryKind === "hitscan_beam") {
    tier2Perk = "激光无限穿透目标 · 爆头 1.5× 击飞";
    tier3Perk = "蓄满发射必破盾超导天雷连锁电弧";
  }

  return {
    fireMode,
    fireModeLabel,
    deliveryKind,
    reticleStyle,
    heatPerShot,
    recoilPitch,
    fovKick,
    tier2Perk,
    tier3Perk,
  };
}

function makeWeapon(seed: RawWeaponSeed, index: number): WeaponDef {
  const isMelee = seed.category === "melee";
  const arch = seed.archetype;
  const defCooldown =
    arch === "stream_push"
      ? 0.14
      : arch === "melee_cleave"
        ? 0.44
        : arch === "melee_deflect"
          ? 0.4
          : arch === "melee_dash"
            ? 0.5
            : arch === "heavy_blast"
              ? 0.72
              : arch === "shotgun_spread"
                ? 0.56
                : arch === "vortex_pull"
                  ? 0.22
                  : 0.44;
  const defRange = isMelee
    ? arch === "melee_dash"
      ? 7.4
      : 6.4
    : arch === "stream_push"
      ? 20
      : arch === "vortex_pull"
        ? 24
        : arch === "shotgun_spread"
          ? 24
          : HITSCAN_BEAM_IDS.has(seed.id)
            ? 56
            : 32;

  const resolvedBlast = seed.blastRadius ?? (arch === "heavy_blast" ? 7.8 : 0);
  const aaa = deriveWeaponAaaProfile(seed.id, arch, isMelee, resolvedBlast);

  return {
    id: seed.id,
    index,
    name: seed.name,
    shortName: seed.shortName,
    category: seed.category,
    archetype: arch,
    isMelee,
    fireMode: aaa.fireMode,
    fireModeLabel: aaa.fireModeLabel,
    deliveryKind: aaa.deliveryKind,
    reticleStyle: aaa.reticleStyle,
    heatPerShot: aaa.heatPerShot,
    recoilPitch: aaa.recoilPitch,
    fovKick: aaa.fovKick,
    tier2Perk: aaa.tier2Perk,
    tier3Perk: aaa.tier3Perk,
    badge: seed.badge,
    tagline: seed.tagline,
    nodeBase: seed.nodeBase,
    projectileNode: seed.projectileNode,
    colorHex: seed.colorHex,
    cssColor: seed.cssColor,
    anim: seed.anim ?? (isMelee ? (arch === "melee_dash" ? "Melee_Kick" : "Melee_Swing2H") : "Melee_Swing1H"),
    soundStyle:
      seed.soundStyle ??
      (arch === "melee_deflect"
        ? "saber"
        : isMelee
          ? "whack"
          : arch === "heavy_blast"
            ? "cannon"
            : arch === "sonic_party"
              ? "horn"
              : arch === "vortex_pull"
                ? "vacuum"
                : arch === "stream_push"
                  ? "spray"
                  : "pop"),
    cooldown: seed.cooldown ?? defCooldown,
    kbAdd: seed.kbAdd ?? (isMelee ? 20 : arch === "heavy_blast" ? 26 : arch === "stream_push" ? 9 : 16),
    baseForce: seed.baseForce ?? (isMelee ? 21 : arch === "heavy_blast" ? 26 : arch === "stream_push" ? 13 : 18),
    range: seed.range ?? defRange,
    projSpeed: seed.projSpeed ?? (arch === "heavy_blast" ? 40 : arch === "homing_swarm" ? 32 : arch === "stream_push" ? 48 : 46),
    projRadius: seed.projRadius ?? (arch === "heavy_blast" ? 1.85 : arch === "sonic_party" ? 2.0 : 1.15),
    pelletCount: seed.pelletCount ?? (arch === "shotgun_spread" ? 3 : 1),
    spreadRad: seed.spreadRad ?? (arch === "shotgun_spread" ? 0.16 : 0.04),
    blastRadius: seed.blastRadius ?? (arch === "heavy_blast" ? 7.8 : 0),
    deflectProjectiles: seed.deflectProjectiles ?? arch === "melee_deflect",
    statusKind: seed.statusKind ?? "none",
    statusSec: seed.statusSec ?? 0,
    pullStrength: seed.pullStrength ?? (arch === "vortex_pull" ? 18 : 0),
    bounceCount: seed.bounceCount ?? (arch === "ricochet_disc" ? 2 : 0),
    homingTurnRate: seed.homingTurnRate ?? (arch === "homing_swarm" ? 3.8 : 0),
    dashSpeed: seed.dashSpeed ?? (arch === "melee_dash" ? 19 : 0),
    lootAmmo: seed.lootAmmo ?? (isMelee ? 16 : arch === "stream_push" ? 36 : arch === "heavy_blast" ? 8 : 18),
    legendaryDrop: Boolean(seed.legendaryDrop),
    biomeMaps: seed.biomeMaps ?? ALL_MAPS,
  };
}

const RAW_WEAPONS: readonly RawWeaponSeed[] = [
  // ==================== A. ALL 12 FUNNY MELEE WEAPONS ====================
  {
    id: "melee_toy_hammer",
    name: "充气玩具巨锤",
    shortName: "充气锤",
    category: "melee",
    archetype: "melee_cleave",
    badge: "重砸全垒打",
    tagline: "巨锤哥招牌！重击击飞全场最高，砸出甜甜圈冲击波",
    nodeBase: "melee_toy_hammer",
    projectileNode: "",
    colorHex: 0xff5a52,
    cssColor: "#ff5a52",
    cooldown: 0.64,
    kbAdd: 19.5,
    baseForce: 20.0,
    range: 6.4,
    biomeMaps: ["sunset_octagon", "pirate_seesaw", "open_world_island"],
  },
  {
    id: "melee_lightsaber",
    name: "星战等离子光剑",
    shortName: "光剑",
    category: "melee",
    archetype: "melee_deflect",
    badge: "劈弹反杀",
    tagline: "近身光刃疾斩 + 挥砍直接劈飞反弹敌方所有子弹！",
    nodeBase: "melee_lightsaber",
    projectileNode: "",
    colorHex: 0x3ef2ff,
    cssColor: "#3ef2ff",
    soundStyle: "saber",
    cooldown: 0.46,
    kbAdd: 19,
    baseForce: 21,
    range: 6.6,
    deflectProjectiles: true,
    legendaryDrop: true,
    biomeMaps: ["summit_lighthouse", "turbo_conveyor", "open_world_island"],
  },
  {
    id: "melee_racket",
    name: "全垒打网球拍",
    shortName: "网球拍",
    category: "melee",
    archetype: "melee_deflect",
    badge: "抽球反弹",
    tagline: "一记大力抽击把对手连同飞来的导弹全抽回太平洋！",
    nodeBase: "melee_racket",
    projectileNode: "",
    colorHex: 0x62e67c,
    cssColor: "#62e67c",
    cooldown: 0.5,
    kbAdd: 18,
    baseForce: 23,
    range: 6.3,
    deflectProjectiles: true,
    biomeMaps: ["open_world_island", "sunset_octagon", "turbo_conveyor"],
  },
  {
    id: "melee_baguette",
    name: "三天隔夜法棍",
    shortName: "脆皮法棍",
    category: "melee",
    archetype: "melee_cleave",
    badge: "极速连抽",
    tagline: "攻速全近战最快，砰砰三连抽敲得对手眼冒金星！",
    nodeBase: "melee_baguette",
    projectileNode: "",
    colorHex: 0xf0ad4e,
    cssColor: "#f0ad4e",
    anim: "Melee_Swing1H",
    cooldown: 0.38,
    kbAdd: 15,
    baseForce: 17.5,
    range: 5.8,
    biomeMaps: ["open_world_island", "sunset_octagon", "pirate_seesaw"],
  },
  {
    id: "melee_kebab",
    name: "新疆烤肉大铁串",
    shortName: "烤肉串",
    category: "melee",
    archetype: "melee_dash",
    badge: "突刺串人",
    tagline: "持串向前突进冲刺，把整排对手一串顶出悬崖边！",
    nodeBase: "melee_kebab",
    projectileNode: "",
    colorHex: 0xe66a3c,
    cssColor: "#e66a3c",
    cooldown: 0.58,
    kbAdd: 20,
    baseForce: 21,
    range: 7.4,
    dashSpeed: 21,
    biomeMaps: ["canyon_crater", "pirate_seesaw", "open_world_island"],
  },
  {
    id: "melee_broom",
    name: "女巫涡轮扫把",
    shortName: "魔法扫把",
    category: "melee",
    archetype: "melee_dash",
    badge: "冲刺清场",
    tagline: "短距御帚突袭！瞬间横扫大片对手加追击救场",
    nodeBase: "melee_broom",
    projectileNode: "",
    colorHex: 0xb072ff,
    cssColor: "#b072ff",
    cooldown: 0.56,
    kbAdd: 18,
    baseForce: 20,
    range: 7.0,
    dashSpeed: 22.5,
    biomeMaps: ["summit_lighthouse", "frost_cavern", "open_world_island"],
  },
  {
    id: "melee_hammer",
    name: "工地大铁锤",
    shortName: "大铁锤",
    category: "melee",
    archetype: "melee_cleave",
    badge: "破盾重击",
    tagline: "势大力沉一锤砸裂盾牌，直接送高轻飘目标上太空！",
    nodeBase: "melee_hammer",
    projectileNode: "",
    colorHex: 0xd9483b,
    cssColor: "#d9483b",
    cooldown: 0.68,
    kbAdd: 25,
    baseForce: 25,
    range: 6.4,
    legendaryDrop: true,
    biomeMaps: ["canyon_crater", "sunset_octagon", "open_world_island"],
  },
  {
    id: "melee_lollipop",
    name: "巨无霸棒棒糖",
    shortName: "棒棒糖",
    category: "melee",
    archetype: "melee_cleave",
    badge: "黏糖减速",
    tagline: "甜蜜暴击！砸中对手裹满黏糖减速 2 秒跑不掉",
    nodeBase: "melee_lollipop",
    projectileNode: "",
    colorHex: 0xff75b5,
    cssColor: "#ff75b5",
    cooldown: 0.54,
    kbAdd: 18,
    baseForce: 19,
    range: 6.1,
    statusKind: "slow",
    statusSec: 2.0,
    biomeMaps: ["open_world_island", "frost_cavern", "sunset_octagon"],
  },
  {
    id: "melee_balloon_sword",
    name: "小丑气球大宝剑",
    shortName: "气球剑",
    category: "melee",
    archetype: "melee_deflect",
    badge: "弹弹浮空",
    tagline: "手感超轻快！劈弹反弹 + 把对手拍成低重力浮空球",
    nodeBase: "melee_balloon_sword",
    projectileNode: "",
    colorHex: 0xffb347,
    cssColor: "#ffb347",
    anim: "Melee_Swing1H",
    cooldown: 0.44,
    kbAdd: 16,
    baseForce: 19,
    range: 6.2,
    deflectProjectiles: true,
    statusKind: "float",
    statusSec: 1.6,
    biomeMaps: ["open_world_island", "pirate_seesaw", "summit_lighthouse"],
  },
  {
    id: "melee_rake",
    name: "农场铁齿大钉耙",
    shortName: "大钉耙",
    category: "melee",
    archetype: "melee_dash",
    badge: "广角横扫",
    tagline: "天蓬元帅附体！超大扇形冲扫一耙钩飞俩！",
    nodeBase: "melee_rake",
    projectileNode: "",
    colorHex: 0xc27b48,
    cssColor: "#c27b48",
    cooldown: 0.6,
    kbAdd: 19,
    baseForce: 21,
    range: 7.2,
    dashSpeed: 18,
    biomeMaps: ["canyon_crater", "open_world_island", "sunset_octagon"],
  },
  {
    id: "melee_cane",
    name: "魔术师文明拐杖",
    shortName: "绅士拐杖",
    category: "melee",
    archetype: "melee_cleave",
    badge: "勾腿晕眩",
    tagline: "优雅一勾直接绊晕对手 0.7 秒，顺手接个大招送走",
    nodeBase: "melee_cane",
    projectileNode: "",
    colorHex: 0xdba948,
    cssColor: "#dba948",
    anim: "Melee_Swing1H",
    cooldown: 0.5,
    kbAdd: 17,
    baseForce: 18.5,
    range: 6.3,
    statusKind: "stun",
    statusSec: 0.7,
    biomeMaps: ["open_world_island", "summit_lighthouse", "sunset_octagon"],
  },
  {
    id: "melee_stick",
    name: "彩虹油漆大刷棍",
    shortName: "彩虹刷",
    category: "melee",
    archetype: "melee_cleave",
    badge: "霓虹染色",
    tagline: "大刷一挥给敌人刷满荧光彩虹漆并附带快速击飞！",
    nodeBase: "melee_stick",
    projectileNode: "",
    colorHex: 0x52e0c4,
    cssColor: "#52e0c4",
    anim: "Melee_Swing1H",
    cooldown: 0.44,
    kbAdd: 16,
    baseForce: 18,
    range: 6.0,
    statusKind: "paint",
    statusSec: 3.0,
    biomeMaps: ["turbo_conveyor", "open_world_island", "frost_cavern"],
  },

  // ==================== B. ALL 48 FUNNY RANGED / GADGET WEAPONS ====================
  // -- 5 Class Signatures + 2 Classic Supers + 41 Brand-New Pack Weapons! --
  {
    id: "wpn_keycap_shotgun",
    name: "机械键盘霰弹枪",
    shortName: "键盘霰弹",
    category: "heavy",
    archetype: "shotgun_spread",
    badge: "三连键帽",
    tagline: "键盘侠招牌！三发机械键帽/U盘扇形散射，中近距超猛",
    nodeBase: "wpn_keycap_shotgun",
    projectileNode: "proj_keycap",
    colorHex: 0x4fd1b5,
    cssColor: "#4fd1b5",
    cooldown: 0.46,
    kbAdd: 16.2,
    baseForce: 19.6,
    range: 25,
    projSpeed: 54,
    projRadius: 1.55,
    pelletCount: 3,
    spreadRad: 0.12,
  },
  {
    id: "wpn_beat_blaster",
    name: "声波音箱大炮",
    shortName: "声波炮",
    category: "knockback",
    archetype: "sonic_party",
    badge: "大口径音浪",
    tagline: "声波王招牌！巨型低音炮音浪震飞连带撞响地形",
    nodeBase: "wpn_beat_blaster",
    projectileNode: "proj_note",
    colorHex: 0xff6f59,
    cssColor: "#ff6f59",
    soundStyle: "horn",
    cooldown: 0.52,
    kbAdd: 18.0,
    baseForce: 18.8,
    range: 26,
    projSpeed: 42,
    projRadius: 1.9,
  },
  {
    id: "wpn_plunger_gun",
    name: "骚气马桶塞枪",
    shortName: "马桶塞枪",
    category: "chaos",
    archetype: "vortex_pull",
    badge: "贴脸吸扯",
    tagline: "马桶侠招牌！射出强力马桶塞把对手啪叽拽回面前",
    nodeBase: "wpn_plunger_gun",
    projectileNode: "proj_plunger",
    colorHex: 0xffbe3b,
    cssColor: "#ffbe3b",
    soundStyle: "vacuum",
    cooldown: 0.52,
    kbAdd: 17.5,
    baseForce: 18.5,
    range: 23,
    projSpeed: 48,
    pullStrength: 16,
  },
  {
    id: "wpn_freezer",
    name: "极地急冻冰枪",
    shortName: "急冻冰枪",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "冰冻滑海",
    tagline: "冰棍王招牌！极寒冰球减速并在连击时冻成冰壶！",
    nodeBase: "wpn_freezer",
    projectileNode: "proj_ice",
    colorHex: 0x6cb8ff,
    cssColor: "#6cb8ff",
    soundStyle: "frost",
    cooldown: 0.47,
    kbAdd: 19.8,
    baseForce: 19.5,
    range: 28,
    projSpeed: 52,
    projRadius: 1.65,
    statusKind: "freeze",
    statusSec: 1.15,
  },
  {
    id: "wpn_bubble_gun",
    name: "失重浮空泡泡枪",
    shortName: "浮空泡泡",
    category: "homing",
    archetype: "homing_swarm",
    badge: "缓追浮空",
    tagline: "机甲师招牌！轻微追踪的失重彩泡把敌人托上天",
    nodeBase: "wpn_bubble_gun",
    projectileNode: "proj_bubble",
    colorHex: 0xa77bff,
    cssColor: "#a77bff",
    cooldown: 0.58,
    kbAdd: 14.2,
    baseForce: 15.5,
    range: 24,
    projSpeed: 32,
    homingTurnRate: 0.85,
    statusKind: "float",
    statusSec: 0.45,
  },
  {
    id: "wpn_shark_cannon",
    name: "鲨鱼导弹巨炮",
    shortName: "鲨鱼导弹",
    category: "heavy",
    archetype: "heavy_blast",
    badge: "传奇轰飞",
    tagline: "射出张嘴鲨鱼鱼雷，命中轰飞半个擂台全员起飞！",
    nodeBase: "wpn_shark_cannon",
    projectileNode: "proj_shark",
    colorHex: 0x38d9f5,
    cssColor: "#38d9f5",
    soundStyle: "cannon",
    cooldown: 0.72,
    kbAdd: 28,
    baseForce: 28,
    range: 34,
    projSpeed: 44,
    projRadius: 2.1,
    blastRadius: 9.2,
    lootAmmo: 6,
    legendaryDrop: true,
  },
  {
    id: "wpn_cash_cannon",
    name: "撒币钞票机枪",
    shortName: "撒币枪",
    category: "chaos",
    archetype: "sonic_party",
    badge: "强迫尬舞",
    tagline: "满天钞票砸脸！强迫目标原地跳尬舞并狂爆积分！",
    nodeBase: "wpn_cash_cannon",
    projectileNode: "proj_cash",
    colorHex: 0xffd24a,
    cssColor: "#ffd24a",
    cooldown: 0.42,
    kbAdd: 18,
    baseForce: 18,
    range: 26,
    projSpeed: 46,
    statusKind: "dance",
    statusSec: 1.8,
    lootAmmo: 10,
    legendaryDrop: true,
  },
  {
    id: "wpn_vacuum_gun",
    name: "飓风吸尘器炮",
    shortName: "吸尘器枪",
    category: "chaos",
    archetype: "vortex_pull",
    badge: "强力吸扯",
    tagline: "把远处拿王冠的敌人猛吸到悬崖边，一脚踹进太平洋！",
    nodeBase: "wpn_vacuum_gun",
    projectileNode: "proj_bubble",
    colorHex: 0x4ad4ff,
    cssColor: "#4ad4ff",
    soundStyle: "vacuum",
    cooldown: 0.52,
    kbAdd: 17,
    baseForce: 21,
    range: 25,
    projSpeed: 48,
    pullStrength: 24,
    legendaryDrop: true,
    biomeMaps: ["frost_cavern", "open_world_island", "turbo_conveyor"],
  },
  {
    id: "wpn_polarity_gun",
    name: "磁铁极性脉冲枪",
    shortName: "磁铁极性枪",
    category: "chaos",
    archetype: "vortex_pull",
    badge: "磁力扯飞",
    tagline: "强磁场瞬间牵引扰乱走位，专克守台大佬！",
    nodeBase: "wpn_polarity_gun",
    projectileNode: "proj_inverter",
    colorHex: 0xff5a7a,
    cssColor: "#ff5a7a",
    soundStyle: "laser",
    cooldown: 0.54,
    kbAdd: 19,
    baseForce: 22,
    range: 28,
    projSpeed: 50,
    pullStrength: 22,
    legendaryDrop: true,
    biomeMaps: ["summit_lighthouse", "turbo_conveyor", "open_world_island"],
  },
  {
    id: "wpn_boxing_bag",
    name: "弹簧拳击手套炮",
    shortName: "拳击弹簧炮",
    category: "knockback",
    archetype: "punch_line",
    badge: "超强直拳",
    tagline: "一记硕大红色拳套炮弹直轰下巴，单体击飞王！",
    nodeBase: "wpn_boxing_bag",
    projectileNode: "proj_boxing_glove",
    colorHex: 0xff4c4c,
    cssColor: "#ff4c4c",
    soundStyle: "cannon",
    cooldown: 0.62,
    kbAdd: 25,
    baseForce: 27.5,
    range: 26,
    projSpeed: 54,
    projRadius: 1.8,
    legendaryDrop: true,
    biomeMaps: ["sunset_octagon", "pirate_seesaw", "open_world_island"],
  },
  {
    id: "wpn_bee_launcher",
    name: "马蜂窝追踪发射器",
    shortName: "马蜂窝炮",
    category: "homing",
    archetype: "homing_swarm",
    badge: "追踪蜂群",
    tagline: "一次射出 2 只狂暴大黄蜂自动拐弯追着第一名蛰！",
    nodeBase: "wpn_bee_launcher",
    projectileNode: "proj_bee",
    colorHex: 0xffc82c,
    cssColor: "#ffc82c",
    cooldown: 0.66,
    kbAdd: 14,
    baseForce: 17,
    range: 34,
    projSpeed: 34,
    pelletCount: 2,
    spreadRad: 0.24,
    homingTurnRate: 5.2,
    legendaryDrop: true,
    biomeMaps: ["open_world_island", "canyon_crater", "summit_lighthouse"],
  },
  {
    id: "wpn_jaw_launcher",
    name: "发条弹簧假牙炮",
    shortName: "假牙咬人炮",
    category: "homing",
    archetype: "homing_swarm",
    badge: "追踪咬屁股",
    tagline: "射出嘎嘣作响的追踪假牙，追咬目标附加短暂晕眩！",
    nodeBase: "wpn_jaw_launcher",
    projectileNode: "proj_jaw",
    colorHex: 0xff82a9,
    cssColor: "#ff82a9",
    cooldown: 0.58,
    kbAdd: 17,
    baseForce: 18.5,
    range: 30,
    projSpeed: 36,
    homingTurnRate: 4.5,
    statusKind: "stun",
    statusSec: 0.55,
    biomeMaps: ["open_world_island", "sunset_octagon", "frost_cavern"],
  },
  {
    id: "wpn_cd_gun",
    name: "怀旧光盘飞碟枪",
    shortName: "光盘枪",
    category: "homing",
    archetype: "ricochet_disc",
    badge: "弹射反弹",
    tagline: "高速旋转光盘撞墙/撞柱连续弹射 3 次，狭路神装！",
    nodeBase: "wpn_cd_gun",
    projectileNode: "proj_cd",
    colorHex: 0x62f2ff,
    cssColor: "#62f2ff",
    soundStyle: "saber",
    cooldown: 0.42,
    kbAdd: 15,
    baseForce: 18,
    range: 32,
    projSpeed: 54,
    bounceCount: 3,
    biomeMaps: ["turbo_conveyor", "canyon_crater", "open_world_island"],
  },
  {
    id: "wpn_cannonball",
    name: "海盗黑火药重炮",
    shortName: "海盗重炮",
    category: "heavy",
    archetype: "heavy_blast",
    badge: "巨浪爆破",
    tagline: "海盗船扛下来的真铁球大炮，超大爆破范围震翻甲板！",
    nodeBase: "wpn_cannonball",
    projectileNode: "proj_bomb",
    colorHex: 0xff6b3d,
    cssColor: "#ff6b3d",
    soundStyle: "cannon",
    cooldown: 0.78,
    kbAdd: 26,
    baseForce: 27,
    range: 32,
    projSpeed: 40,
    projRadius: 1.9,
    blastRadius: 8.4,
    legendaryDrop: true,
    biomeMaps: ["pirate_seesaw", "open_world_island", "canyon_crater"],
  },
  {
    id: "wpn_firework_gun",
    name: "新年冲天烟花炮",
    shortName: "烟花礼炮",
    category: "heavy",
    archetype: "heavy_blast",
    badge: "冲天礼花",
    tagline: "炸开漫天炫彩彩带，超高向上升力把全员送上云端！",
    nodeBase: "wpn_firework_gun",
    projectileNode: "proj_confetti",
    colorHex: 0xff548e,
    cssColor: "#ff548e",
    soundStyle: "cannon",
    cooldown: 0.68,
    kbAdd: 23,
    baseForce: 25,
    range: 32,
    projSpeed: 44,
    blastRadius: 8.0,
    statusKind: "float",
    statusSec: 1.3,
    legendaryDrop: true,
    biomeMaps: ["summit_lighthouse", "open_world_island", "sunset_octagon"],
  },
  {
    id: "wpn_dynamite",
    name: "荒野炸药雷管束",
    shortName: "雷管炸药",
    category: "heavy",
    archetype: "heavy_blast",
    badge: "抛射大爆",
    tagline: "牛仔峡谷特产！扔出引爆超大冲击波，连人带盾一起炸！",
    nodeBase: "wpn_dynamite",
    projectileNode: "proj_bomb",
    colorHex: 0xe83b2e,
    cssColor: "#e83b2e",
    soundStyle: "cannon",
    cooldown: 0.74,
    kbAdd: 27,
    baseForce: 26,
    range: 26,
    projSpeed: 36,
    blastRadius: 8.6,
    biomeMaps: ["canyon_crater", "open_world_island", "pirate_seesaw"],
  },
  {
    id: "wpn_power_chord",
    name: "重金属摇滚电吉他",
    shortName: "电吉他炮",
    category: "knockback",
    archetype: "sonic_party",
    badge: "三弦音浪",
    tagline: "一记滑弦扫出三道摇滚音符冲击波，全场跟着摇头！",
    nodeBase: "wpn_power_chord",
    projectileNode: "proj_guitar_note",
    colorHex: 0xd94dff,
    cssColor: "#d94dff",
    soundStyle: "horn",
    cooldown: 0.56,
    kbAdd: 14,
    baseForce: 18,
    range: 28,
    projSpeed: 46,
    pelletCount: 3,
    spreadRad: 0.18,
    legendaryDrop: true,
    biomeMaps: ["summit_lighthouse", "turbo_conveyor", "open_world_island"],
  },
  {
    id: "wpn_horn_blaster",
    name: "广场舞黄金大喇叭",
    shortName: "大喇叭炮",
    category: "chaos",
    archetype: "sonic_party",
    badge: "花栗鼠震荡",
    tagline: "超高分贝魔音穿耳，轰飞同时强制对手变声花栗鼠！",
    nodeBase: "wpn_horn_blaster",
    projectileNode: "proj_horn_note",
    colorHex: 0xffc83b,
    cssColor: "#ffc83b",
    soundStyle: "horn",
    cooldown: 0.56,
    kbAdd: 19,
    baseForce: 21,
    range: 24,
    projSpeed: 44,
    projRadius: 2.1,
    statusKind: "chipmunk",
    statusSec: 3.5,
    biomeMaps: ["open_world_island", "sunset_octagon", "summit_lighthouse"],
  },
  {
    id: "wpn_energy_blaster",
    name: "赛博能量激光炮",
    shortName: "能量激光",
    category: "knockback",
    archetype: "sonic_party",
    badge: "极速贯穿",
    tagline: "科幻感拉满的超高速高能脉冲光弹，指哪打哪！",
    nodeBase: "wpn_energy_blaster",
    projectileNode: "proj_inverter",
    colorHex: 0x3bf0ff,
    cssColor: "#3bf0ff",
    soundStyle: "laser",
    cooldown: 0.44,
    kbAdd: 18,
    baseForce: 21,
    range: 34,
    projSpeed: 64,
    legendaryDrop: true,
    biomeMaps: ["turbo_conveyor", "summit_lighthouse", "open_world_island"],
  },
  {
    id: "wpn_inflatable_rifle",
    name: "气球充气步枪",
    shortName: "充气步枪",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "充气飘天",
    tagline: "打中瞬间把对手充成漂浮气球，再轻轻一碰飞出岛外！",
    nodeBase: "wpn_inflatable_rifle",
    projectileNode: "proj_balloon",
    colorHex: 0xff70b8,
    cssColor: "#ff70b8",
    cooldown: 0.5,
    kbAdd: 15,
    baseForce: 17,
    range: 28,
    projSpeed: 46,
    statusKind: "float",
    statusSec: 2.4,
    biomeMaps: ["open_world_island", "summit_lighthouse", "sunset_octagon"],
  },
  {
    id: "wpn_inverter",
    name: "黑科技重力反转枪",
    shortName: "重力反转枪",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "失重上天",
    tagline: "命中直接把对手朝天空掀翻失重漂浮，空中随便补刀！",
    nodeBase: "wpn_inverter",
    projectileNode: "proj_inverter",
    colorHex: 0x9b6bff,
    cssColor: "#9b6bff",
    soundStyle: "laser",
    cooldown: 0.56,
    kbAdd: 18,
    baseForce: 20,
    range: 30,
    projSpeed: 50,
    statusKind: "float",
    statusSec: 2.6,
    legendaryDrop: true,
    biomeMaps: ["summit_lighthouse", "frost_cavern", "open_world_island"],
  },
  {
    id: "wpn_banana_gun",
    name: "香蕉皮连射整活枪",
    shortName: "香蕉皮枪",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "满地滑梯",
    tagline: "每发命中或落地都会留下一块真·滑倒香蕉皮陷阱！",
    nodeBase: "wpn_banana_gun",
    projectileNode: "proj_banana",
    colorHex: 0xffe44d,
    cssColor: "#ffe44d",
    cooldown: 0.58,
    kbAdd: 15,
    baseForce: 17,
    range: 26,
    projSpeed: 42,
    statusKind: "banana",
    statusSec: 1.0,
    biomeMaps: ["open_world_island", "pirate_seesaw", "sunset_octagon"],
  },
  {
    id: "wpn_gumball_cannon",
    name: "泡泡糖黏球巨炮",
    shortName: "口香糖炮",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "强力粘脚",
    tagline: "巨大粉红泡泡糖糊脚，目标移速暴降沦为活靶子！",
    nodeBase: "wpn_gumball_cannon",
    projectileNode: "proj_bubblegum",
    colorHex: 0xff66c4,
    cssColor: "#ff66c4",
    cooldown: 0.54,
    kbAdd: 16,
    baseForce: 17,
    range: 26,
    projSpeed: 42,
    projRadius: 1.6,
    statusKind: "slow",
    statusSec: 2.6,
    biomeMaps: ["frost_cavern", "open_world_island", "sunset_octagon"],
  },
  {
    id: "wpn_sauce_gun",
    name: "暴走番茄酱喷枪",
    shortName: "番茄酱枪",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "酱汁打滑",
    tagline: "狂喷红彤彤番茄酱，命中糊脸减速 + 染色羞辱！",
    nodeBase: "wpn_sauce_gun",
    projectileNode: "proj_ketchup",
    colorHex: 0xe63932,
    cssColor: "#e63932",
    soundStyle: "spray",
    cooldown: 0.36,
    kbAdd: 12,
    baseForce: 15,
    range: 22,
    projSpeed: 44,
    statusKind: "slow",
    statusSec: 2.0,
    biomeMaps: ["open_world_island", "pirate_seesaw", "sunset_octagon"],
  },
  {
    id: "wpn_toilet_roll_gun",
    name: "卫生卷纸木乃伊枪",
    shortName: "卷纸机枪",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "缠绕定身",
    tagline: "高速喷出卫生纸把对手缠成木乃伊短暂晕眩 0.85 秒！",
    nodeBase: "wpn_toilet_roll_gun",
    projectileNode: "proj_toilet_roll",
    colorHex: 0xf0f4ff,
    cssColor: "#d9e8ff",
    cooldown: 0.56,
    kbAdd: 16,
    baseForce: 16.5,
    range: 24,
    projSpeed: 45,
    statusKind: "stun",
    statusSec: 0.85,
    biomeMaps: ["frost_cavern", "open_world_island", "sunset_octagon"],
  },
  {
    id: "wpn_paint_gun",
    name: "派对彩弹喷枪",
    shortName: "颜料喷枪",
    category: "chaos",
    archetype: "chaos_debuff",
    badge: "霓虹连喷",
    tagline: "高射速五彩颜料弹，把所有对手染成发光荧光棒！",
    nodeBase: "wpn_paint_gun",
    projectileNode: "proj_paint",
    colorHex: 0xff8c3b,
    cssColor: "#ff8c3b",
    soundStyle: "spray",
    cooldown: 0.34,
    kbAdd: 12,
    baseForce: 15.5,
    range: 24,
    projSpeed: 50,
    statusKind: "paint",
    statusSec: 3.5,
    biomeMaps: ["turbo_conveyor", "open_world_island", "sunset_octagon"],
  },
  {
    id: "wpn_water_blaster",
    name: "高压洗车大水枪",
    shortName: "高压水枪",
    category: "heavy",
    archetype: "stream_push",
    badge: "持续冲海",
    tagline: "超强连续水柱！像洗车一样活生生把对手冲下悬崖！",
    nodeBase: "wpn_water_blaster",
    projectileNode: "proj_water",
    colorHex: 0x38b6ff,
    cssColor: "#38b6ff",
    soundStyle: "spray",
    cooldown: 0.22,
    kbAdd: 8.5,
    baseForce: 14.5,
    range: 20,
    projSpeed: 52,
    biomeMaps: ["open_world_island", "frost_cavern", "pirate_seesaw"],
  },
  {
    id: "wpn_igniter",
    name: "烧烤瓦斯喷火器",
    shortName: "瓦斯喷火器",
    category: "heavy",
    archetype: "stream_push",
    badge: "烈焰压制",
    tagline: "狂暴火焰连喷压制！近中距烧得全场无处落脚",
    nodeBase: "wpn_igniter",
    projectileNode: "proj_gas",
    colorHex: 0xff5a26,
    cssColor: "#ff5a26",
    soundStyle: "spray",
    cooldown: 0.24,
    kbAdd: 9.5,
    baseForce: 14,
    range: 19,
    projSpeed: 46,
    biomeMaps: ["canyon_crater", "open_world_island", "pirate_seesaw"],
  },
  {
    id: "wpn_minigun",
    name: "六管狂暴加特林",
    shortName: "加特林",
    category: "heavy",
    archetype: "stream_push",
    badge: "火力倾泻",
    tagline: "哒哒哒极速弹幕火力压制，把敌人一路扫进太平洋！",
    nodeBase: "wpn_minigun",
    projectileNode: "proj_bullet",
    colorHex: 0xffa62b,
    cssColor: "#ffa62b",
    soundStyle: "pop",
    cooldown: 0.2,
    kbAdd: 8.0,
    baseForce: 13.5,
    range: 26,
    projSpeed: 62,
    legendaryDrop: true,
    biomeMaps: ["canyon_crater", "turbo_conveyor", "open_world_island"],
  },
  {
    id: "wpn_spice_launcher",
    name: "麻辣胡椒喷雾器",
    shortName: "胡椒喷雾",
    category: "chaos",
    archetype: "stream_push",
    badge: "呛鼻连推",
    tagline: "高速喷射胡椒粉盐粒云，持续推退并让目标减速！",
    nodeBase: "wpn_spice_launcher",
    projectileNode: "proj_pepper",
    colorHex: 0xd96432,
    cssColor: "#d96432",
    soundStyle: "spray",
    cooldown: 0.26,
    kbAdd: 9,
    baseForce: 13.5,
    range: 19,
    projSpeed: 46,
    statusKind: "slow",
    statusSec: 1.2,
    biomeMaps: ["open_world_island", "canyon_crater", "sunset_octagon"],
  },
  {
    id: "wpn_multibarrel",
    name: "四管齐射礼花筒",
    shortName: "四管火箭",
    category: "heavy",
    archetype: "shotgun_spread",
    badge: "四弹齐飞",
    tagline: "扣动扳机瞬间四发弹头呈扇面爆射，近战贴脸蒸发！",
    nodeBase: "wpn_multibarrel",
    projectileNode: "proj_rocket",
    colorHex: 0xff5a42,
    cssColor: "#ff5a42",
    soundStyle: "cannon",
    cooldown: 0.68,
    kbAdd: 12,
    baseForce: 17,
    range: 25,
    projSpeed: 48,
    pelletCount: 4,
    spreadRad: 0.22,
    legendaryDrop: true,
    biomeMaps: ["canyon_crater", "pirate_seesaw", "open_world_island"],
  },
  {
    id: "wpn_popcorn_cannon",
    name: "影院爆米花霰弹机",
    shortName: "爆米花炮",
    category: "heavy",
    archetype: "shotgun_spread",
    badge: "五连爆喷",
    tagline: "一次炸出 5 颗脆香爆米花大散射，覆盖整条逃跑路！",
    nodeBase: "wpn_popcorn_cannon",
    projectileNode: "proj_popcorn",
    colorHex: 0xffe078,
    cssColor: "#ffe078",
    cooldown: 0.6,
    kbAdd: 10.5,
    baseForce: 15.5,
    range: 21,
    projSpeed: 46,
    pelletCount: 5,
    spreadRad: 0.26,
    biomeMaps: ["open_world_island", "sunset_octagon", "turbo_conveyor"],
  },
  {
    id: "wpn_toy_launcher",
    name: "毛绒恐龙礼盒炮",
    shortName: "恐龙玩偶炮",
    category: "heavy",
    archetype: "shotgun_spread",
    badge: "萌偶三连",
    tagline: "射出三只胖乎乎的恐龙玩偶滚滚砸飞对手！",
    nodeBase: "wpn_toy_launcher",
    projectileNode: "proj_toy_dino",
    colorHex: 0x5be0a4,
    cssColor: "#5be0a4",
    cooldown: 0.58,
    kbAdd: 13.5,
    baseForce: 17.5,
    range: 24,
    projSpeed: 44,
    pelletCount: 3,
    spreadRad: 0.18,
    biomeMaps: ["open_world_island", "frost_cavern", "sunset_octagon"],
  },
  {
    id: "wpn_woodgrain_gun",
    name: "松鼠森林坚果枪",
    shortName: "坚果霰弹",
    category: "heavy",
    archetype: "shotgun_spread",
    badge: "松果四连",
    tagline: "丛林游侠专属！4 颗硬邦邦松果橡子铺天盖地横扫",
    nodeBase: "wpn_woodgrain_gun",
    projectileNode: "proj_acorn",
    colorHex: 0xb8763e,
    cssColor: "#b8763e",
    cooldown: 0.56,
    kbAdd: 11.5,
    baseForce: 16,
    range: 23,
    projSpeed: 50,
    pelletCount: 4,
    spreadRad: 0.18,
    biomeMaps: ["open_world_island", "summit_lighthouse", "frost_cavern"],
  },
  {
    id: "wpn_baseball_cannon",
    name: "大联盟棒球发炮机",
    shortName: "棒球重炮",
    category: "knockback",
    archetype: "punch_line",
    badge: "高速全垒打",
    tagline: "160km/h 超快棒球直球，打中直接打出全垒打特效！",
    nodeBase: "wpn_baseball_cannon",
    projectileNode: "proj_baseball",
    colorHex: 0xf5f5f5,
    cssColor: "#ffb84d",
    cooldown: 0.5,
    kbAdd: 20,
    baseForce: 23,
    range: 32,
    projSpeed: 62,
    biomeMaps: ["sunset_octagon", "open_world_island", "turbo_conveyor"],
  },
  {
    id: "wpn_tennis_cannon",
    name: "狂暴网球发球机",
    shortName: "网球发球机",
    category: "knockback",
    archetype: "punch_line",
    badge: "高频快球",
    tagline: "射速极快的旋转网球，中远距离点杀拿冠目标！",
    nodeBase: "wpn_tennis_cannon",
    projectileNode: "proj_tennis",
    colorHex: 0xc8f542,
    cssColor: "#b2e635",
    cooldown: 0.36,
    kbAdd: 14,
    baseForce: 18,
    range: 34,
    projSpeed: 64,
    biomeMaps: ["open_world_island", "sunset_octagon", "summit_lighthouse"],
  },
  {
    id: "wpn_toaster_gun",
    name: "叮咚烤吐司弹射枪",
    shortName: "烤吐司枪",
    category: "knockback",
    archetype: "punch_line",
    badge: "焦香暴击",
    tagline: "叮！弹出滚烫金黄大吐司，高击飞 + 高手感！",
    nodeBase: "wpn_toaster_gun",
    projectileNode: "proj_toast",
    colorHex: 0xf2a74b,
    cssColor: "#f2a74b",
    cooldown: 0.52,
    kbAdd: 21,
    baseForce: 22.5,
    range: 28,
    projSpeed: 52,
    biomeMaps: ["open_world_island", "sunset_octagon", "pirate_seesaw"],
  },
  {
    id: "wpn_bonebreaker",
    name: "远古恐龙大骨炮",
    shortName: "大骨头炮",
    category: "knockback",
    archetype: "punch_line",
    badge: "重骨震晕",
    tagline: "粗壮旋转大骨头砸脑袋！重击飞并附加短暂眩晕",
    nodeBase: "wpn_bonebreaker",
    projectileNode: "proj_bone",
    colorHex: 0xf0e4cf,
    cssColor: "#e6cfa8",
    cooldown: 0.62,
    kbAdd: 22,
    baseForce: 23.5,
    range: 28,
    projSpeed: 48,
    statusKind: "stun",
    statusSec: 0.55,
    biomeMaps: ["canyon_crater", "open_world_island", "pirate_seesaw"],
  },
  {
    id: "wpn_staple_gun",
    name: "社畜暴走订书机",
    shortName: "订书机枪",
    category: "knockback",
    archetype: "punch_line",
    badge: "极速连钉",
    tagline: "办公室利器！极快射速哒哒钉飞加班同事",
    nodeBase: "wpn_staple_gun",
    projectileNode: "proj_staple",
    colorHex: 0x738fa8,
    cssColor: "#738fa8",
    cooldown: 0.3,
    kbAdd: 11.5,
    baseForce: 15.5,
    range: 26,
    projSpeed: 58,
    biomeMaps: ["open_world_island", "turbo_conveyor", "sunset_octagon"],
  },
  {
    id: "wpn_violin_crossbow",
    name: "古典小提琴狙击弩",
    shortName: "小提琴弩",
    category: "knockback",
    archetype: "punch_line",
    badge: "超远狙击",
    tagline: "全武器最远射程！优雅一箭 40 米外精准点飞残血",
    nodeBase: "wpn_violin_crossbow",
    projectileNode: "proj_arrow",
    colorHex: 0xc97336,
    cssColor: "#c97336",
    cooldown: 0.58,
    kbAdd: 22,
    baseForce: 24.5,
    range: 40,
    projSpeed: 72,
    legendaryDrop: true,
    biomeMaps: ["summit_lighthouse", "open_world_island", "canyon_crater"],
  },
  {
    id: "wpn_pointer",
    name: "荒岛路标箭头枪",
    shortName: "路标箭头枪",
    category: "knockback",
    archetype: "punch_line",
    badge: "指海飞箭",
    tagline: "精准射出大号路标箭头，明确指示对手“请往海里走”！",
    nodeBase: "wpn_pointer",
    projectileNode: "proj_pointer_arrow",
    colorHex: 0x3ec496,
    cssColor: "#3ec496",
    cooldown: 0.48,
    kbAdd: 18,
    baseForce: 21.5,
    range: 34,
    projSpeed: 60,
    biomeMaps: ["open_world_island", "summit_lighthouse", "canyon_crater"],
  },
  {
    id: "wpn_measurer",
    name: "工程钢卷尺钩索枪",
    shortName: "卷尺钩索枪",
    category: "chaos",
    archetype: "vortex_pull",
    badge: "量身拉人",
    tagline: "嗖地甩出钢卷尺量完身高顺手把对手拽进坑里！",
    nodeBase: "wpn_measurer",
    projectileNode: "proj_laser_tape",
    colorHex: 0xffc83b,
    cssColor: "#ffc83b",
    soundStyle: "vacuum",
    cooldown: 0.54,
    kbAdd: 17,
    baseForce: 19,
    range: 26,
    projSpeed: 54,
    pullStrength: 20,
    biomeMaps: ["turbo_conveyor", "open_world_island", "sunset_octagon"],
  },
  {
    id: "wpn_donut_cannon",
    name: "糖霜甜甜圈弹射炮",
    shortName: "甜甜圈炮",
    category: "homing",
    archetype: "ricochet_disc",
    badge: "Q弹连弹",
    tagline: "圆滚滚甜甜圈落地连弹 2 次，角度刁钻专门补刀！",
    nodeBase: "wpn_donut_cannon",
    projectileNode: "proj_donut",
    colorHex: 0xff82c2,
    cssColor: "#ff82c2",
    cooldown: 0.46,
    kbAdd: 16,
    baseForce: 19,
    range: 30,
    projSpeed: 48,
    bounceCount: 2,
    biomeMaps: ["open_world_island", "sunset_octagon", "frost_cavern"],
  },
  {
    id: "wpn_pickle_cannon",
    name: "魔性酸黄瓜弹跳炮",
    shortName: "酸黄瓜炮",
    category: "homing",
    archetype: "ricochet_disc",
    badge: "怪异弹跳",
    tagline: "滑溜溜的酸黄瓜到处乱弹，砸中还带减速酸爽！",
    nodeBase: "wpn_pickle_cannon",
    projectileNode: "proj_cucumber",
    colorHex: 0x52c44b,
    cssColor: "#52c44b",
    cooldown: 0.48,
    kbAdd: 16,
    baseForce: 18.5,
    range: 28,
    projSpeed: 46,
    bounceCount: 2,
    statusKind: "slow",
    statusSec: 1.5,
    biomeMaps: ["open_world_island", "pirate_seesaw", "frost_cavern"],
  },
  {
    id: "wpn_soda_blaster",
    name: "摇晃汽水易拉罐炮",
    shortName: "汽水炮",
    category: "homing",
    archetype: "ricochet_disc",
    badge: "气泡连弹",
    tagline: "剧烈摇晃过的汽水罐弹跳冲锋，撞人爆开高压泡沫！",
    nodeBase: "wpn_soda_blaster",
    projectileNode: "proj_soda_can",
    colorHex: 0x38d9f5,
    cssColor: "#38d9f5",
    cooldown: 0.44,
    kbAdd: 16.5,
    baseForce: 19.5,
    range: 30,
    projSpeed: 50,
    bounceCount: 2,
    biomeMaps: ["turbo_conveyor", "open_world_island", "sunset_octagon"],
  },
  {
    id: "wpn_slingshot",
    name: "童年尖叫鸡大弹弓",
    shortName: "尖叫鸡弹弓",
    category: "homing",
    archetype: "homing_swarm",
    badge: "魔性追击",
    tagline: "射出惨叫连连的橡皮鸡，自动微调弹道糊对手一脸！",
    nodeBase: "wpn_slingshot",
    projectileNode: "proj_toy_chicken",
    colorHex: 0xffd23b,
    cssColor: "#ffd23b",
    soundStyle: "horn",
    cooldown: 0.52,
    kbAdd: 18,
    baseForce: 20,
    range: 30,
    projSpeed: 40,
    homingTurnRate: 3.4,
    statusKind: "chipmunk",
    statusSec: 2.2,
    biomeMaps: ["open_world_island", "sunset_octagon", "pirate_seesaw"],
  },
  {
    id: "wpn_grill_launcher",
    name: "露天烧烤架烤鸡炮",
    shortName: "烧烤架炮",
    category: "heavy",
    archetype: "heavy_blast",
    badge: "烤鸡爆破",
    tagline: "射出滚烫香脆大烤鸡，落地轰出大片热浪范围击飞！",
    nodeBase: "wpn_grill_launcher",
    projectileNode: "proj_chicken",
    colorHex: 0xe67c32,
    cssColor: "#e67c32",
    soundStyle: "cannon",
    cooldown: 0.72,
    kbAdd: 24,
    baseForce: 24.5,
    range: 28,
    projSpeed: 42,
    blastRadius: 7.4,
    biomeMaps: ["open_world_island", "canyon_crater", "pirate_seesaw"],
  },
  {
    id: "wpn_potato_launcher",
    name: "农家黄金大土豆炮",
    shortName: "土豆重炮",
    category: "heavy",
    archetype: "heavy_blast",
    badge: "重磅薯泥",
    tagline: "大口径空气炮射出巨型土豆，炸开一地土豆泥冲击波！",
    nodeBase: "wpn_potato_launcher",
    projectileNode: "proj_potato",
    colorHex: 0xd49b4b,
    cssColor: "#d49b4b",
    soundStyle: "cannon",
    cooldown: 0.68,
    kbAdd: 23,
    baseForce: 24,
    range: 30,
    projSpeed: 44,
    blastRadius: 7.2,
    biomeMaps: ["canyon_crater", "open_world_island", "sunset_octagon"],
  },
];

export const WEAPON_ARSENAL: readonly WeaponDef[] = RAW_WEAPONS.map((s, i) => makeWeapon(s, i));
export const WEAPON_BY_ID = new Map<string, WeaponDef>(WEAPON_ARSENAL.map((w) => [w.id, w]));
export const LEGENDARY_AIRDROP_WEAPONS: readonly WeaponDef[] = WEAPON_ARSENAL.filter((w) => w.legendaryDrop);

export function getWeaponDef(id: string | null | undefined): WeaponDef {
  if (id) {
    const found = WEAPON_BY_ID.get(id);
    if (found) return found;
  }
  return WEAPON_ARSENAL[0];
}

export function getWeaponAtlasAndNode(
  weaponId: string,
  tier: WeaponTier = 1
): { atlasId: "atlas_weapons_melee" | "atlas_weapons_ranged_t1" | "atlas_weapons_ranged_t2" | "atlas_weapons_ranged_t3"; nodeName: string } {
  const def = getWeaponDef(weaponId);
  const t = Math.max(1, Math.min(3, tier)) as WeaponTier;
  if (def.isMelee) {
    return { atlasId: "atlas_weapons_melee", nodeName: `${def.nodeBase}_t${t}` };
  }
  const atlasId =
    t === 1 ? "atlas_weapons_ranged_t1" : t === 2 ? "atlas_weapons_ranged_t2" : "atlas_weapons_ranged_t3";
  return { atlasId, nodeName: `${def.nodeBase}_t${t}` };
}

/** Tier scaling multipliers (Basic T1 -> Improved T2 -> Ultimate T3) */
export function getWeaponTierMult(tier: WeaponTier): { force: number; kb: number; cd: number; label: string } {
  if (tier >= 3) return { force: 1.24, kb: 1.22, cd: 0.86, label: "终极★3" };
  if (tier === 2) return { force: 1.12, kb: 1.11, cd: 0.93, label: "改装★2" };
  return { force: 1.0, kb: 1.0, cd: 1.0, label: "基础★1" };
}

// ==================== ALL 15 BREAKABLE FUNNY SHIELDS (Normal / Damaged / Broken) ====================
export const SHIELD_ARSENAL: readonly ShieldDef[] = [
  {
    id: "shd_stop",
    index: 0,
    name: "禁行停车牌",
    shortName: "停车牌",
    badge: "标准减伤",
    tagline: "键盘侠原配！红底白边稳健挡弹 4 次",
    nodeBase: "shd_stop",
    maxHp: 4,
    blockReduction: 0.54,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0xd93f32,
    cssColor: "#d93f32",
  },
  {
    id: "shd_pizza",
    index: 1,
    name: "巨型拉丝披萨",
    shortName: "巨型披萨",
    badge: "弹软减震",
    tagline: "声波王原配！又香又能扛 4 下重击",
    nodeBase: "shd_pizza",
    maxHp: 4,
    blockReduction: 0.52,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0xffb83b,
    cssColor: "#ffb83b",
  },
  {
    id: "shd_toilet",
    index: 2,
    name: "黄金马桶圈",
    shortName: "马桶圈",
    badge: "格挡反伤",
    tagline: "马桶侠原配！正面闪避格挡直接反弹敌方子弹",
    nodeBase: "shd_toilet",
    maxHp: 4,
    blockReduction: 0.54,
    reflectProjectiles: true,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0x4fd1b5,
    cssColor: "#4fd1b5",
  },
  {
    id: "shd_bin",
    index: 3,
    name: "铁皮垃圾桶盖",
    shortName: "垃圾桶盖",
    badge: "经典圆盾",
    tagline: "冰棍王原配！叮当脆响吸收 56% 击飞",
    nodeBase: "shd_bin",
    maxHp: 4,
    blockReduction: 0.56,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0x738fa8,
    cssColor: "#738fa8",
  },
  {
    id: "shd_manhole",
    index: 4,
    name: "市政厚重井盖",
    shortName: "市政井盖",
    badge: "4 血铁盾",
    tagline: "巨锤哥原配！铸铁 4 次耐久，减伤 56%",
    nodeBase: "shd_manhole",
    maxHp: 4,
    blockReduction: 0.56,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0xa67442,
    cssColor: "#a67442",
  },
  {
    id: "shd_police",
    index: 5,
    name: "特警防爆盾",
    shortName: "防爆盾",
    badge: "4 血重盾",
    tagline: "机甲师原配！4 血坚固盾牌稳定减伤 56%",
    nodeBase: "shd_police",
    maxHp: 4,
    blockReduction: 0.56,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0x478ce6,
    cssColor: "#478ce6",
  },
  {
    id: "shd_umbrella",
    index: 6,
    name: "防风滑翔大雨伞",
    shortName: "滑翔雨伞",
    badge: "空中滑翔",
    tagline: "神器！空中按住空格开伞缓降滑翔回岛救命！",
    nodeBase: "shd_umbrella",
    maxHp: 3,
    blockReduction: 0.48,
    reflectProjectiles: false,
    glideFallCap: 5.2,
    counterStunSec: 0,
    colorHex: 0xff6b8b,
    cssColor: "#ff6b8b",
  },
  {
    id: "shd_car_door",
    index: 7,
    name: "拆车重甲大车门",
    shortName: "大车门",
    badge: "6 血超硬",
    tagline: "全岛最厚重盾牌！高达 6 次耐久和 65% 减伤",
    nodeBase: "shd_car_door",
    maxHp: 6,
    blockReduction: 0.65,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0xe85a47,
    cssColor: "#e85a47",
  },
  {
    id: "shd_caution_sign",
    index: 8,
    name: "小心地滑警示牌",
    shortName: "地滑牌",
    badge: "近战反晕",
    tagline: "被近战劈中时反手震晕偷袭者 0.65 秒！",
    nodeBase: "shd_caution_sign",
    maxHp: 4,
    blockReduction: 0.52,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0.65,
    colorHex: 0xffd23b,
    cssColor: "#ffd23b",
  },
  {
    id: "shd_darts",
    index: 9,
    name: "酒馆木质飞镖靶",
    shortName: "飞镖靶",
    badge: "子弹反弹",
    tagline: "正中靶心把射来的远程子弹反弹回去！",
    nodeBase: "shd_darts",
    maxHp: 4,
    blockReduction: 0.52,
    reflectProjectiles: true,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0x3ec47c,
    cssColor: "#3ec47c",
  },
  {
    id: "shd_ironing_board",
    index: 10,
    name: "折叠熨衣板长盾",
    shortName: "熨衣板",
    badge: "大面积格挡",
    tagline: "超长护身面积，正面减伤 58% 稳如泰山",
    nodeBase: "shd_ironing_board",
    maxHp: 4,
    blockReduction: 0.58,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0x62d9e6,
    cssColor: "#62d9e6",
  },
  {
    id: "shd_metal_sheet",
    index: 11,
    name: "废土铆钉厚铁皮",
    shortName: "厚铁皮",
    badge: "5 血重盾",
    tagline: "峡谷重工锻造，5 血 62% 抗飞绝不退半步",
    nodeBase: "shd_metal_sheet",
    maxHp: 5,
    blockReduction: 0.62,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0x8a99a8,
    cssColor: "#8a99a8",
  },
  {
    id: "shd_shell",
    index: 12,
    name: "深海巨型大龟壳",
    shortName: "大龟壳",
    badge: "5 血反震",
    tagline: "背上坚硬龟壳，硬扛 5 次冲击并反震近战对手",
    nodeBase: "shd_shell",
    maxHp: 5,
    blockReduction: 0.6,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0.55,
    colorHex: 0x45b868,
    cssColor: "#45b868",
  },
  {
    id: "shd_tray",
    index: 13,
    name: "食堂不锈钢餐盘",
    shortName: "食堂餐盘",
    badge: "轻巧弹反",
    tagline: "当啷一声弹回敌方子弹，打饭顺便打人！",
    nodeBase: "shd_tray",
    maxHp: 3,
    blockReduction: 0.5,
    reflectProjectiles: true,
    glideFallCap: 0,
    counterStunSec: 0,
    colorHex: 0xc2d4e6,
    cssColor: "#a8bfd6",
  },
  {
    id: "shd_washboard",
    index: 14,
    name: "居家惩罚搓衣板",
    shortName: "搓衣板",
    badge: "近战震晕",
    tagline: "谁敢贴脸打你直接被搓衣板震晕 0.7 秒跪地求饶！",
    nodeBase: "shd_washboard",
    maxHp: 4,
    blockReduction: 0.54,
    reflectProjectiles: false,
    glideFallCap: 0,
    counterStunSec: 0.7,
    colorHex: 0xd99b52,
    cssColor: "#d99b52",
  },
];

export const SHIELD_BY_ID = new Map<string, ShieldDef>(SHIELD_ARSENAL.map((s) => [s.id, s]));

export function getShieldDef(id: string | null | undefined): ShieldDef {
  if (id) {
    const found = SHIELD_BY_ID.get(id);
    if (found) return found;
  }
  return SHIELD_ARSENAL[0];
}

export type ShieldVisualDamage = "normal" | "damaged" | "broken";

export function getShieldVisualDamage(hp: number, maxHp: number): ShieldVisualDamage {
  if (hp <= 0) return "broken";
  if (hp <= Math.ceil(maxHp * 0.5)) return "damaged";
  return "normal";
}

export function getShieldNodeName(shieldId: string, hp: number): string {
  const def = getShieldDef(shieldId);
  const dmg = getShieldVisualDamage(hp, def.maxHp);
  return `${def.nodeBase}_${dmg}`;
}

export const CLASS_DEFAULT_WEAPON: Record<BrawlerClassId, string> = {
  keyboard: "wpn_keycap_shotgun",
  sonic: "wpn_beat_blaster",
  plunger: "wpn_plunger_gun",
  frost: "wpn_freezer",
  hammer: "melee_toy_hammer",
  mech: "wpn_bubble_gun",
};

/** Contrasting Slot-2 backup weapon per class (enables instant remote-poke + melee-finisher / chemistry combos!) */
export const CLASS_BACKUP_WEAPON: Record<BrawlerClassId, string> = {
  keyboard: "melee_lightsaber", // Ranged shotgun -> instant swap to Lightsaber parry/combo!
  sonic: "melee_racket",        // Sonic disruption -> Tennis Racket home-run deflect!
  plunger: "melee_kebab",       // Vortex pull -> Kebab dash skewer!
  frost: "melee_hammer",        // Freeze gun -> instant swap to Sledgehammer 1.9x ICE SHATTER!
  hammer: "wpn_shark_cannon",   // Melee juggernaut -> Shark Cannon ranged finisher!
  mech: "wpn_energy_blaster",   // Float bubble -> instant swap to Laser Beam 1.35x ANTI-AIR!
};

export const CLASS_DEFAULT_SHIELD: Record<BrawlerClassId, string> = {
  keyboard: "shd_stop",
  sonic: "shd_pizza",
  plunger: "shd_toilet",
  frost: "shd_bin",
  hammer: "shd_manhole",
  mech: "shd_police",
};

export function pickBiomeWeapon(mapId: ArenaMapId, rng: () => number = Math.random, legendaryOnly = false): WeaponDef {
  const base = legendaryOnly ? LEGENDARY_AIRDROP_WEAPONS : WEAPON_ARSENAL;
  const themed = base.filter((w) => w.biomeMaps.includes(mapId));
  const pool = themed.length > 0 ? themed : base;
  return pool[Math.floor(rng() * pool.length)];
}

export function pickRandomShield(rng: () => number = Math.random): ShieldDef {
  return SHIELD_ARSENAL[Math.floor(rng() * SHIELD_ARSENAL.length)];
}
