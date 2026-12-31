// 7 Mechanically & Visually Distinct Open-World & Ocean Party-Brawler Maps (BEFORE DUSK v5.0)
// Single Source of Truth shared 1:1 between the 3D WebGL Game AND the 52-Core Headless RL Simulator!

import { BRAWL_ARENA } from "./brawlerClasses";

export type ArenaMapId =
  | "open_world_island"
  | "sunset_octagon"
  | "pirate_seesaw"
  | "turbo_conveyor"
  | "canyon_crater"
  | "frost_cavern"
  | "summit_lighthouse";

export type ArenaMapChoice = ArenaMapId | "random";
export type ArenaMapKind = "open_world" | "ocean_deck" | "island_zone";

export interface GeyserSpot {
  readonly x: number;
  readonly z: number;
  readonly phaseOffset: number;
}

export interface OpenWorldFinalZone {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly z: number;
}

/** 5 iconic tribe landmarks that Open-World Island Royale dynamically converges toward! */
export const OPEN_WORLD_FINAL_ZONES: readonly OpenWorldFinalZone[] = [
  { id: "hostel", name: "南岸·落日青旅广场", x: 0, z: 212 },
  { id: "canyon", name: "东岸·红岩牛仔峡谷", x: 182, z: -26 },
  { id: "frost", name: "北岸·荧光蘑菇冰林", x: 18, z: -214 },
  { id: "frog", name: "西岸·青蛙水上乐园", x: -184, z: -18 },
  { id: "summit", name: "中峰·落日灯塔巅峰", x: 0, z: 6 },
];

export interface ArenaMapDef {
  readonly id: ArenaMapId;
  readonly kind: ArenaMapKind;
  readonly name: string;
  readonly shortName: string;
  readonly badge: string;
  readonly desc: string;
  readonly cssColor: string;
  readonly accentHex: number;
  readonly centerX: number;
  readonly centerZ: number;
  readonly startRadius: number;
  readonly endRadius: number;
  readonly spawnRadius: number;
  readonly outerPadShrink: boolean;
  readonly hasSeesawTilt: boolean;
  readonly hasConveyorRings: boolean;
  readonly hasGeysers: boolean;
  readonly hasIceSurface: boolean;
  readonly hasMountainWind: boolean;
  readonly hasStormWall: boolean;
  readonly hasCannons: boolean;
  readonly hasIslandBouncers: boolean;
  readonly geysers: readonly GeyserSpot[];
}

export const ARENA_MAPS: readonly ArenaMapDef[] = [
  {
    id: "open_world_island",
    kind: "open_world",
    name: "开放世界全岛大乱斗",
    shortName: "开放世界全岛",
    badge: "1240m自由",
    desc: "整座 1,240m 五部落海岛无缝畅游！坐 6 门跨岛大炮飞跃峡谷，随落日风暴圈收向五大部落决战！",
    cssColor: "#4fd1b5",
    accentHex: 0x4fd1b5,
    centerX: 0,
    centerZ: 24,
    startRadius: 210,
    endRadius: 26,
    spawnRadius: 84,
    outerPadShrink: false,
    hasSeesawTilt: false,
    hasConveyorRings: false,
    hasGeysers: false,
    hasIceSurface: false,
    hasMountainWind: false,
    hasStormWall: true,
    hasCannons: true,
    hasIslandBouncers: true,
    geysers: [],
  },
  {
    id: "sunset_octagon",
    kind: "ocean_deck",
    name: "落日八角浮海台",
    shortName: "落日浮海台",
    badge: "96m立体空战",
    desc: "96米超大立体八角浮海台 + 4 座悬浮高台/掩体石柱/定向弹射板 + 6 块外环定时塌海！",
    cssColor: "#ffbe3b",
    accentHex: 0xffbe3b,
    centerX: BRAWL_ARENA.x,
    centerZ: BRAWL_ARENA.z,
    startRadius: BRAWL_ARENA.coreRadius,
    endRadius: BRAWL_ARENA.coreRadius,
    spawnRadius: 32.0,
    outerPadShrink: true,
    hasSeesawTilt: false,
    hasConveyorRings: false,
    hasGeysers: false,
    hasIceSurface: false,
    hasMountainWind: false,
    hasStormWall: false,
    hasCannons: false,
    hasIslandBouncers: false,
    geysers: [],
  },
  {
    id: "pirate_seesaw",
    kind: "ocean_deck",
    name: "海盗动态跷跷板",
    shortName: "海盗跷跷板",
    badge: "实时倾斜",
    desc: "全员体重实时力矩驱动整座甲板倾斜（±14°），挤一边全员顺坡滑进太平洋！",
    cssColor: "#ff6f59",
    accentHex: 0xff6f59,
    centerX: BRAWL_ARENA.x,
    centerZ: BRAWL_ARENA.z,
    startRadius: BRAWL_ARENA.coreRadius,
    endRadius: BRAWL_ARENA.coreRadius,
    spawnRadius: 32.0,
    outerPadShrink: true,
    hasSeesawTilt: true,
    hasConveyorRings: false,
    hasGeysers: false,
    hasIceSurface: false,
    hasMountainWind: false,
    hasStormWall: false,
    hasCannons: false,
    hasIslandBouncers: false,
    geysers: [],
  },
  {
    id: "turbo_conveyor",
    kind: "ocean_deck",
    name: "霓虹涡轮传送带",
    shortName: "霓虹传送带",
    badge: "双环狂飙",
    desc: "内顺外逆双高速霓虹动力传送带，高速漂移互锤 + 超级甩尾击飞！",
    cssColor: "#38d9f5",
    accentHex: 0x38d9f5,
    centerX: BRAWL_ARENA.x,
    centerZ: BRAWL_ARENA.z,
    startRadius: BRAWL_ARENA.coreRadius,
    endRadius: BRAWL_ARENA.coreRadius,
    spawnRadius: 32.0,
    outerPadShrink: true,
    hasSeesawTilt: false,
    hasConveyorRings: true,
    hasGeysers: false,
    hasIceSurface: false,
    hasMountainWind: false,
    hasStormWall: false,
    hasCannons: false,
    hasIslandBouncers: false,
    geysers: [],
  },
  {
    id: "canyon_crater",
    kind: "island_zone",
    name: "东崖牛仔红岩峡谷",
    shortName: "红岩峡谷",
    badge: "间歇喷泉",
    desc: "实景东岸红岩峡谷（石头巨人 & 古钟旁）！4 口定时蒸汽间歇泉冲天狂弹 + 红岩风暴壁！",
    cssColor: "#ff7e47",
    accentHex: 0xff7e47,
    centerX: 182,
    centerZ: -26,
    startRadius: 68,
    endRadius: 28,
    spawnRadius: 30,
    outerPadShrink: false,
    hasSeesawTilt: false,
    hasConveyorRings: false,
    hasGeysers: true,
    hasIceSurface: false,
    hasMountainWind: false,
    hasStormWall: true,
    hasCannons: true,
    hasIslandBouncers: true,
    geysers: [
      { x: 168, z: -16, phaseOffset: 0 },
      { x: 196, z: -18, phaseOffset: 2.2 },
      { x: 194, z: -40, phaseOffset: 4.4 },
      { x: 170, z: -38, phaseOffset: 6.6 },
    ],
  },
  {
    id: "frost_cavern",
    kind: "island_zone",
    name: "西岸极地冰封乐园",
    shortName: "冰封乐园",
    badge: "极地滑冰",
    desc: "实景西岸青蛙王冰封水乐园！全场超滑极地冰面一锤变 30 米冰壶保龄球 + 弹跳蹦床！",
    cssColor: "#54d6ff",
    accentHex: 0x54d6ff,
    centerX: -196,
    centerZ: -24,
    startRadius: 58,
    endRadius: 26,
    spawnRadius: 26,
    outerPadShrink: false,
    hasSeesawTilt: false,
    hasConveyorRings: false,
    hasGeysers: false,
    hasIceSurface: true,
    hasMountainWind: false,
    hasStormWall: true,
    hasCannons: true,
    hasIslandBouncers: true,
    geysers: [],
  },
  {
    id: "summit_lighthouse",
    kind: "island_zone",
    name: "山顶灯塔绝壁之巅",
    shortName: "灯塔绝壁",
    badge: "山顶狂风",
    desc: "全岛最高峰大灯塔巅峰！360° 俯瞰五部落 + 周期山顶强海风阵风，顺风一锤直飞山崖！",
    cssColor: "#d18bff",
    accentHex: 0xd18bff,
    centerX: 0,
    centerZ: 10,
    startRadius: 64,
    endRadius: 26,
    spawnRadius: 26,
    outerPadShrink: false,
    hasSeesawTilt: false,
    hasConveyorRings: false,
    hasGeysers: false,
    hasIceSurface: false,
    hasMountainWind: true,
    hasStormWall: true,
    hasCannons: true,
    hasIslandBouncers: true,
    geysers: [],
  },
];

export const ALL_ARENA_MAP_IDS: readonly ArenaMapId[] = ARENA_MAPS.map((m) => m.id);

export function getArenaMapDef(id: ArenaMapId): ArenaMapDef {
  return ARENA_MAPS.find((m) => m.id === id) ?? ARENA_MAPS[0];
}

export function resolveArenaMapChoice(choice: ArenaMapChoice, rng: () => number = Math.random): ArenaMapId {
  if (choice !== "random") return choice;
  return ARENA_MAPS[Math.floor(rng() * ARENA_MAPS.length)].id;
}

/** Deterministic shared canyon geyser eruption check (1:1 between 3D & RL Sim!). */
export function isGeyserErupting(elapsedSec: number, phaseOffset: number): { active: boolean; warning: boolean } {
  const cycle = 8.8;
  const t = ((elapsedSec + phaseOffset) % cycle + cycle) % cycle;
  return {
    warning: t >= 5.4 && t < 6.8,
    active: t >= 6.8 && t < 8.4,
  };
}

/** Deterministic shared mountain gust wind vector on summit_lighthouse (1:1 between 3D & RL Sim!). */
export function getMountainWindForce(elapsedSec: number): { active: boolean; ax: number; az: number; angle: number } {
  const cycle = 13.5;
  const idx = Math.floor(elapsedSec / cycle);
  const t = elapsedSec - idx * cycle;
  if (t < 8.0) return { active: false, ax: 0, az: 0, angle: 0 };
  const angle = (idx * 1.6180339887 * Math.PI * 2) % (Math.PI * 2);
  const strength = 24.0;
  return {
    active: true,
    ax: Math.cos(angle) * strength,
    az: Math.sin(angle) * strength,
    angle,
  };
}
