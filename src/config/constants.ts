// Single Source of Truth for BEFORE DUSK (日落之前：荒岛大暴走 · 五部落热气球大逃亡)
// 1,240m Seamless 5-Tribe Archipelago · 3D Wardrobe Loadouts · Zero-Mic Emotes · 3-Act Countdown

export const BRAND = {
  zhName: "日落之前：荒岛大乱斗",
  enName: "BEFORE DUSK: SUNSET BRAWL",
  version: "v6.1",
  lobbyRoom: "before-dusk-brawl",
  privateRoomPrefix: "before-dusk-private",
} as const;

export const MULTIPLAYER_CONFIG = {
  maxHumansPerIsland: 5,
  lockJoinBelowSec: 40,
} as const;

// 5:00 crisp arcade countdown with 3 dramatic escalating acts!
export const TOTAL_TIME_SEC = 300;
export const ISLAND_SIZE = 1240;
export const ISLAND_RADIUS = 535;
export const WATER_LEVEL = 0;

// ── 5 Distinct Cultural Tribe Coordinates across the 1,240m Seamless Archipelago ──
export const LIGHTHOUSE_POS = { x: 0, z: -16 } as const;
export const BALLOON_PORT_POS = { x: 0, z: 2 } as const;

// South: Sunset Backpacker Hostel Village (Beginner 15s Hook)
export const PLAYER_SPAWN = { x: 0, z: 222, yaw: 0 } as const;
export const CABIN_POS = { x: -24, z: 204, radius: 28 } as const;
export const GOOSE_POS = { x: 10, z: 206 } as const;
export const MUSIC_CORNER_POS = { x: -12, z: 194 } as const;

// East: Crimson Red-Rock Canyon Tribe (Story: Wake Sleepy Stone Guardian Granitus!)
export const CANYON_CENTER = { x: 205, z: -48, radius: 64 } as const;
export const CANYON_BELL_POS = { x: 198, z: -42 } as const;
export const GRANITUS_POS = { x: 186, z: -26 } as const;

// North: Bioluminescent Glowworm Mushroom Tribe (Story: 123 Red-Light-Green-Light vs One-Eyed Bat!)
export const CAVE_CENTER = { x: 18, z: -236, radius: 38 } as const;
export const SPORY_CHIEF_POS = { x: 6, z: -192 } as const;
export const MIMIC_CHEST_POS = { x: -22, z: -214 } as const;

// West: Frog King Water Park & Silent Portal Sanctuary (Story: Dance-Off with Croakus The Great!)
export const SILENCE_SPHERE_POS = { x: -176, z: -82, radius: 24 } as const;
export const CROAKUS_POS = { x: -202, z: -24 } as const;
export const TIDE_DUCK_POS = { x: -145, z: 68 } as const;

export type StartRegionId = "south" | "east" | "north" | "west";

export interface StartRegionDef {
  readonly id: StartRegionId;
  readonly name: string;
  readonly shortName: string;
  readonly badge: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly cssColor: string;
}

export const START_REGIONS: readonly StartRegionDef[] = [
  {
    id: "south",
    name: "南岸·落日青旅村",
    shortName: "南岸青旅",
    badge: "新手推荐",
    desc: "追大鹅抢登机证，坐大炮直飞全岛",
    x: PLAYER_SPAWN.x,
    z: PLAYER_SPAWN.z,
    yaw: 0,
    cssColor: "#f7b83b",
  },
  {
    id: "east",
    name: "东岸·红岩牛仔峡谷",
    shortName: "东岸红岩",
    badge: "热辣摇滚",
    desc: "狮吼震钟叫醒贪睡石头巨人",
    x: 158,
    z: -4,
    yaw: -0.7,
    cssColor: "#ff6652",
  },
  {
    id: "north",
    name: "北岸·荧光蘑菇秘境",
    shortName: "北岸蓝洞",
    badge: "心跳潜行",
    desc: "装死躲独眼巨蝠，小心宝箱怪",
    x: 16,
    z: -178,
    yaw: 0,
    cssColor: "#3dbdff",
  },
  {
    id: "west",
    name: "西岸·青蛙水上乐园",
    shortName: "西岸蛙王",
    badge: "魔性尬舞",
    desc: "踩水上蹦床，跟青蛙王拼动作",
    x: -162,
    z: 18,
    yaw: 0.8,
    cssColor: "#4fd1b5",
  },
];

// ── 3D Modular Wardrobe Customization (Backed by Real 42-Bone Funny Characters + Wildlands Backpacks!) ──
export type WardrobeOutfitId =
  | "hoodie"
  | "explorer"
  | "vest"
  | "astronaut"
  | "banana"
  | "mushroom";

export type WardrobeHatId = "beanie" | "tophat" | "snorkel" | "jester" | "horns";
export type WardrobePackId = "pack0" | "pack1" | "pack2" | "pack3";

export interface WardrobeOutfitDef {
  readonly id: WardrobeOutfitId;
  readonly label: string;
  readonly meshName: string;
  readonly fullBody: boolean;
  readonly keepBodyUnder?: boolean;
}

export const WARDROBE_OUTFITS: readonly WardrobeOutfitDef[] = [
  { id: "hoodie", label: "连帽冲锋卫衣", meshName: "Outfit_Hoodie", fullBody: false },
  { id: "explorer", label: "南岛探险衬衫", meshName: "Outfit_Explorer", fullBody: false },
  { id: "vest", label: "海风露营背心", meshName: "Outfit_Vest", fullBody: false },
  { id: "astronaut", label: "搞笑宇航员装", meshName: "Suit_Astronaut", fullBody: true },
  { id: "banana", label: "暴走大香蕉装", meshName: "Suit_Banana", fullBody: true, keepBodyUnder: true },
  { id: "mushroom", label: "毒蘑菇精皮套", meshName: "Suit_Mushroom", fullBody: true, keepBodyUnder: true },
];

export const WARDROBE_HATS: readonly { id: WardrobeHatId; label: string; meshName: string }[] = [
  { id: "beanie", label: "针织暖毛帽", meshName: "Hat_Beanie" },
  { id: "tophat", label: "绅士探险礼帽", meshName: "Hat_TopHat" },
  { id: "snorkel", label: "海岛潜水镜", meshName: "Hat_Snorkel" },
  { id: "jester", label: "小丑铃铛帽", meshName: "Hat_Jester" },
  { id: "horns", label: "维京牛角盔", meshName: "Hat_Horns" },
];

export const WARDROBE_PACKS: readonly { id: WardrobePackId; label: string; meshName: string }[] = [
  { id: "pack0", label: "棕皮野营大包", meshName: "Pack_Wild0" },
  { id: "pack1", label: "薄荷睡袋行囊", meshName: "Pack_Wild1" },
  { id: "pack2", label: "珊瑚登山小包", meshName: "Pack_Wild2" },
  { id: "pack3", label: "深海防水旅包", meshName: "Pack_Wild3" },
];

export interface AvatarPalette {
  readonly name: string;
  readonly body: number;
  readonly hat: number;
  readonly accent: number;
  readonly accentCss: string;
}

export const PLAYER_AVATAR_STYLES: readonly AvatarPalette[] = [
  { name: "海风蓝橘", body: 0x2ca4be, hat: 0xffb338, accent: 0xff6b52, accentCss: "#ff6b52" },
  { name: "樱桃薄荷", body: 0xe6658c, hat: 0x4fd1b5, accent: 0xffbe3b, accentCss: "#ffbe3b" },
  { name: "暖阳焦糖", body: 0xf09f34, hat: 0x3b8fd6, accent: 0xe85a47, accentCss: "#e85a47" },
  { name: "森系青柠", body: 0x49a66b, hat: 0xff7052, accent: 0xffd24a, accentCss: "#ffd24a" },
  { name: "星夜紫金", body: 0x8d6bd9, hat: 0xffba42, accent: 0x4ef6ff, accentCss: "#4ef6ff" },
  { name: "珊瑚蜜桃", body: 0xee6b4d, hat: 0x38b8a8, accent: 0xffe066, accentCss: "#ffe066" },
];

export interface AvatarLoadout {
  outfitIdx: number;
  hatIdx: number;
  packIdx: number;
  colorIdx: number;
}

export function packLoadout(l: Readonly<AvatarLoadout>): number {
  const o = Math.abs(Math.floor(l.outfitIdx)) % WARDROBE_OUTFITS.length;
  const h = Math.abs(Math.floor(l.hatIdx)) % WARDROBE_HATS.length;
  const p = Math.abs(Math.floor(l.packIdx)) % WARDROBE_PACKS.length;
  const c = Math.abs(Math.floor(l.colorIdx)) % PLAYER_AVATAR_STYLES.length;
  return (o & 0xf) | ((h & 0xf) << 4) | ((p & 0xf) << 8) | ((c & 0xf) << 12);
}

export function unpackLoadout(packed: number, fallbackSlot = 0): AvatarLoadout {
  if (!Number.isFinite(packed) || packed < 0) {
    return defaultLoadoutForSlot(fallbackSlot);
  }
  return {
    outfitIdx: (packed & 0xf) % WARDROBE_OUTFITS.length,
    hatIdx: ((packed >> 4) & 0xf) % WARDROBE_HATS.length,
    packIdx: ((packed >> 8) & 0xf) % WARDROBE_PACKS.length,
    colorIdx: ((packed >> 12) & 0xf) % PLAYER_AVATAR_STYLES.length,
  };
}

export function defaultLoadoutForSlot(slot: number): AvatarLoadout {
  const s = Math.abs(Math.floor(slot));
  return {
    outfitIdx: s % 3,
    hatIdx: s % WARDROBE_HATS.length,
    packIdx: s % WARDROBE_PACKS.length,
    colorIdx: s % PLAYER_AVATAR_STYLES.length,
  };
}

export function getAvatarStyle(index: number): AvatarPalette {
  const norm = Math.abs(Math.floor(index)) % PLAYER_AVATAR_STYLES.length;
  return PLAYER_AVATAR_STYLES[norm];
}

// ── Zero-Mic-First Emotes & Quick-Chat Bubbles ──
export type EmoteId = "none" | "wave" | "dance" | "roar" | "hide";

export interface EmoteDef {
  readonly id: Exclude<EmoteId, "none">;
  readonly key: string;
  readonly label: string;
  readonly bubble: string;
  readonly colorHex: number;
  readonly cssColor: string;
  readonly durationSec: number;
}

export const EMOTE_DEFS: readonly EmoteDef[] = [
  {
    id: "wave",
    key: "Z",
    label: "挥手招呼",
    bubble: "哈喽！看这边！",
    colorHex: 0xffe066,
    cssColor: "#ffd24a",
    durationSec: 1.5,
  },
  {
    id: "dance",
    key: "X",
    label: "魔性尬舞",
    bubble: "动次打次！一起嗨！",
    colorHex: 0xff70d8,
    cssColor: "#ff72c8",
    durationSec: 2.6,
  },
  {
    id: "roar",
    key: "C",
    label: "漫画狮吼",
    bubble: "啊————！！醒醒！！",
    colorHex: 0xff6648,
    cssColor: "#ff6648",
    durationSec: 1.35,
  },
  {
    id: "hide",
    key: "V",
    label: "装死躲猫猫",
    bubble: "看不见我…我是蘑菇…",
    colorHex: 0x4ef6ff,
    cssColor: "#48d8ff",
    durationSec: 2.8,
  },
];

export const QUICK_CHATS: readonly { text: string; color: string }[] = [
  { text: "谁钩的我！！气死啦！", color: "#ff6652" },
  { text: "快集火王冠大佬！", color: "#ffb838" },
  { text: "别在天上砸香蕉皮！", color: "#ffe066" },
  { text: "冻住成冰壶了救命！", color: "#6cb8ff" },
  { text: "移形换影反杀哈哈！", color: "#a77bff" },
  { text: "先联手推机甲Boss下海！", color: "#4fd1b5" },
];

// ── 12 High-Speed Bounce Shroom Chains & 6 Cross-Tribe Sky Cannons ──
export interface BounceShroomDef {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly z: number;
  readonly boostY: number;
}

export const BOUNCE_SHROOM_SPOTS: readonly BounceShroomDef[] = [
  { id: "bounce_s1", label: "南坡弹跳菇", x: 16, z: 168, boostY: 28.0 },
  { id: "bounce_s2", label: "林间弹跳菇", x: -16, z: 112, boostY: 28.5 },
  { id: "bounce_summit", label: "冲顶音浪菇", x: 0, z: 46, boostY: 30.0 },
  { id: "bounce_e1", label: "红岩谷口弹跳菇", x: 112, z: 48, boostY: 28.5 },
  { id: "bounce_e2", label: "红岩高台弹跳菇", x: 176, z: -12, boostY: 29.5 },
  { id: "bounce_e3", label: "东崖峭壁弹跳菇", x: 214, z: -64, boostY: 29.0 },
  { id: "bounce_n1", label: "北林幽光弹跳菇", x: 22, z: -156, boostY: 28.0 },
  { id: "bounce_n2", label: "洞口逃生弹跳菇", x: 24, z: -206, boostY: 28.5 },
  { id: "bounce_w1", label: "水上乐园跳板A", x: -126, z: 54, boostY: 28.0 },
  { id: "bounce_w2", label: "水上乐园跳板B", x: -164, z: 12, boostY: 28.5 },
  { id: "bounce_w3", label: "青蛙王座跳板", x: -188, z: -42, boostY: 29.0 },
  { id: "bounce_sil", label: "遗迹环门弹跳菇", x: -138, z: -98, boostY: 28.5 },
];

export interface CannonDef {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly launchVx: number;
  readonly launchVy: number;
  readonly launchVz: number;
}

export const CANNON_SPOTS: readonly CannonDef[] = [
  { id: "cannon_south_center", label: "青旅冲顶大炮", x: 26, z: 192, yaw: 0.12, launchVx: -4.0, launchVy: 38.0, launchVz: -46.0 },
  { id: "cannon_south_east", label: "直飞红岩峡谷大炮", x: 46, z: 172, yaw: -0.78, launchVx: 44.0, launchVy: 38.5, launchVz: -36.0 },
  { id: "cannon_south_west", label: "直飞青蛙乐园大炮", x: -46, z: 176, yaw: 0.82, launchVx: -44.0, launchVy: 38.5, launchVz: -36.0 },
  { id: "cannon_east_summit", label: "红岩直飞灯塔大炮", x: 162, z: -18, yaw: 1.48, launchVx: -48.0, launchVy: 40.0, launchVz: -4.0 },
  { id: "cannon_north_summit", label: "蓝洞直飞灯塔大炮", x: 4, z: -176, yaw: 3.1, launchVx: -2.0, launchVy: 40.0, launchVz: 48.0 },
  { id: "cannon_west_summit", label: "蛙王直飞灯塔大炮", x: -162, z: -18, yaw: -1.48, launchVx: 48.0, launchVy: 40.0, launchVz: 2.0 },
];

// ── 3 Tribe Towers (Each Guarded by a Distinct Zero-Mic Mini-Story!) ──
export type TowerId = "red" | "yellow" | "blue";
export type MorphFxKind = "none" | "chipmunk" | "titan" | "robot";
export type AcousticZoneId = "open" | "canyon" | "cave" | "cabin" | "lighthouse" | "underwater" | "silence";

export interface TowerDef {
  readonly id: TowerId;
  readonly name: string;
  readonly shortName: string;
  readonly tribeName: string;
  readonly puzzleHint: string;
  readonly colorHex: number;
  readonly cssColor: string;
  readonly x: number;
  readonly z: number;
  readonly plateauHeight: number;
}

export const TOWERS: readonly TowerDef[] = [
  {
    id: "red",
    name: "东岸·红岩峡谷红塔",
    shortName: "红岩红塔",
    tribeName: "红岩牛仔部落",
    puzzleHint: "按[C]狮吼/喇叭震钟叫醒石头人 Granitus",
    colorHex: 0xff5a52,
    cssColor: "#ff5a52",
    x: 222,
    z: -62,
    plateauHeight: 19.5,
  },
  {
    id: "yellow",
    name: "西岸·青蛙水上金塔",
    shortName: "蛙王金塔",
    tribeName: "青蛙水上乐园",
    puzzleHint: "在青蛙国王前按[Z/X/跳]尬舞接龙（或踩石板）",
    colorHex: 0xf7c344,
    cssColor: "#f7c344",
    x: -222,
    z: -48,
    plateauHeight: 17.0,
  },
  {
    id: "blue",
    name: "北岸·荧光秘境蓝塔",
    shortName: "蓝洞蓝塔",
    tribeName: "荧光蘑菇秘境",
    puzzleHint: "红光扫洞时按[V]装死伪装躲过独眼巨蝠",
    colorHex: 0x3dbdff,
    cssColor: "#3dbdff",
    x: 18,
    z: -254,
    plateauHeight: 14.0,
  },
];

// ── 3 Gap Year AI Roommates (Wearing Distinct Modular Outfits!) ──
export interface CompanionDef {
  readonly id: "milo" | "chloe" | "leo";
  readonly name: string;
  readonly shortName: string;
  readonly roleTitle: string;
  readonly towerId: TowerId;
  readonly spawnX: number;
  readonly spawnZ: number;
  readonly loadout: AvatarLoadout;
  readonly flareColor: number;
  readonly pitchShift: number;
  readonly voicePrefix: "milo" | "chloe" | "leo";
  readonly cssColor: string;
}

export const COMPANION_DEFS: readonly CompanionDef[] = [
  {
    id: "milo",
    name: "阿豪（青旅向导）",
    shortName: "阿豪",
    roleTitle: "热心向导",
    towerId: "yellow",
    spawnX: -6,
    spawnZ: 208,
    loadout: { outfitIdx: 1, hatIdx: 1, packIdx: 0, colorIdx: 2 },
    flareColor: 0xf7c344,
    pitchShift: 1.0,
    voicePrefix: "milo",
    cssColor: "#f7c344",
  },
  {
    id: "chloe",
    name: "小辣椒（红岩打卡狂）",
    shortName: "小辣椒",
    roleTitle: "冲刺特种兵",
    towerId: "red",
    spawnX: 164,
    spawnZ: -16,
    loadout: { outfitIdx: 0, hatIdx: 3, packIdx: 2, colorIdx: 1 },
    flareColor: 0xff5a52,
    pitchShift: 1.24,
    voicePrefix: "chloe",
    cssColor: "#ff7266",
  },
  {
    id: "leo",
    name: "里奥（社牛潜水客）",
    shortName: "里奥",
    roleTitle: "海岛社牛",
    towerId: "blue",
    spawnX: 12,
    spawnZ: -186,
    loadout: { outfitIdx: 2, hatIdx: 2, packIdx: 3, colorIdx: 0 },
    flareColor: 0x3dbdff,
    pitchShift: 0.86,
    voicePrefix: "leo",
    cssColor: "#58ccff",
  },
];

export interface CipherColorDef {
  readonly id: "red" | "gold" | "blue";
  readonly label: string;
  readonly hex: number;
  readonly css: string;
  readonly freq: number;
}

export const CIPHER_COLORS: readonly CipherColorDef[] = [
  { id: "red", label: "红", hex: 0xff5a52, css: "#ff6b63", freq: 523.25 },
  { id: "gold", label: "金", hex: 0xf7c344, css: "#ffd25a", freq: 659.25 },
  { id: "blue", label: "蓝", hex: 0x3dbdff, css: "#58d0ff", freq: 783.99 },
];

export interface ShroomDef {
  readonly id: string;
  readonly preset: "chipmunk" | "titan" | "robot";
  readonly morphFx: Exclude<MorphFxKind, "none">;
  readonly label: string;
  readonly shortName: string;
  readonly x: number;
  readonly z: number;
  readonly colorHex: number;
  readonly cssColor: string;
}

export const SHROOM_DEFS: readonly ShroomDef[] = [
  {
    id: "helium_shroom",
    preset: "chipmunk",
    morphFx: "chipmunk",
    label: "暴走毒蘑菇 · 迷你蘑菇人20s",
    shortName: "蘑菇变身菇",
    x: 14,
    z: 184,
    colorHex: 0xff62b6,
    cssColor: "#ff7cc8",
  },
  {
    id: "titan_mask",
    preset: "titan",
    morphFx: "titan",
    label: "巨无霸香蕉 · 2.2倍大香蕉20s",
    shortName: "香蕉巨人菇",
    x: 142,
    z: 14,
    colorHex: 0xffb830,
    cssColor: "#ffc848",
  },
  {
    id: "cyber_antenna",
    preset: "robot",
    morphFx: "robot",
    label: "星际宇航舱 · 发光宇航员20s",
    shortName: "宇航变身菇",
    x: -14,
    z: -164,
    colorHex: 0x4ef6ff,
    cssColor: "#6bf6ff",
  },
];

export const FLARE_COLORS = [0xff5a52, 0xffd152, 0x52d4ff, 0x7eff9a, 0xff70d8] as const;
export const NEON_PAINTS = [0xff4fd8, 0x52ff9b, 0x4ae3ff, 0xffae3b, 0xc36eff] as const;
export const BANTER_LIST = ["banter_1_gapyear", "banter_2_hostel_dinner", "banter_3_no_map_magic"] as const;

export const PLAYER_SIGNS = ["哈喽！看这边！", "坐大炮起飞！", "跟我冲灯塔→", "涨潮快跑！", "一起蹦迪！"] as const;
export const COMP_SILENCE_SIGNS: Record<CompanionDef["id"], string> = {
  milo: "看暗号或找青蛙王尬舞！",
  chloe: "哈哈这里静音了！看动作！",
  leo: "DANCE WITH FROG KING!!",
};

export interface WonderSpot {
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly hint: string;
}

export const WONDER_SPOTS: readonly WonderSpot[] = [
  { name: "南岸·落日青旅与大鹅广场", x: 0, z: 220, yaw: 0, hint: "追大鹅拿登机证、踩大炮飞跃全岛！" },
  { name: "东岸·红岩峡谷与石头巨人", x: 174, z: -18, yaw: -0.65, hint: "按[C]漫画狮吼或吹[3]大喇叭震钟叫醒石头人 Granitus！" },
  { name: "北岸·荧光秘境与独眼蝙蝠洞", x: 18, z: -194, yaw: 0, hint: "红光扫洞时按[V]装死伪装躲过独眼巨蝠，点亮蓝塔！" },
  { name: "西岸·青蛙国王水上乐园", x: -186, z: -10, yaw: 0.85, hint: "在青蛙国王面前按屏幕提示模仿[挥手/尬舞/跳跃]，赢下金塔！" },
  { name: "中央·落日灯塔热气球港", x: 0, z: 26, yaw: 0, hint: "三塔全亮后跳进热气球撤离光环，触发起飞烟花大结局！" },
];
