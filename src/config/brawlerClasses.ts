// Six Distinct Party-Brawler Classes, Mystery Airdrop Crates, Drone Revenge Drops & Arena Layout

import type { AvatarLoadout } from "./constants";

export type BrawlModeId = "shrink_brawl" | "endless_free" | "spectate_ai" | "weapon_range";

export type BotDifficultyId = "party" | "normal" | "champion" | "apex";

export interface BotDifficultyTierDef {
  readonly id: BotDifficultyId;
  readonly label: string;
  readonly shortLabel: string;
  readonly sub: string;
  readonly modelLabel: string;
  readonly scoreMult: number;
  readonly cssAccent: string;
}

export const BOT_DIFFICULTY_TIERS: readonly BotDifficultyTierDef[] = [
  {
    id: "party",
    label: "欢乐摸鱼",
    shortLabel: "欢乐AI",
    sub: "Gen8 陪练 · 轻松爽轰",
    modelLabel: "Gen 8 欢乐陪练脑",
    scoreMult: 1.0,
    cssAccent: "#2ec4b6",
  },
  {
    id: "normal",
    label: "标准竞技",
    shortLabel: "标准AI",
    sub: "Gen8 竞技 · 有来有回",
    modelLabel: "Gen 8 竞技脑",
    scoreMult: 1.05,
    cssAccent: "#3fa9f5",
  },
  {
    id: "champion",
    label: "硬核战神",
    shortLabel: "硬核战神",
    sub: "Gen8 满血 · 空战瞬防 ×1.15",
    modelLabel: "Gen 8 战神脑",
    scoreMult: 1.15,
    cssAccent: "#ff8c42",
  },
  {
    id: "apex",
    label: "终极魔王",
    shortLabel: "终极魔王",
    sub: "80×64 魔王 · 拉满上限 ×1.30",
    modelLabel: "Gen 8 终极魔王脑",
    scoreMult: 1.3,
    cssAccent: "#ff4d6d",
  },
];

export function getBotDifficultyTier(id: BotDifficultyId | string | undefined): BotDifficultyTierDef {
  return BOT_DIFFICULTY_TIERS.find((t) => t.id === id) ?? BOT_DIFFICULTY_TIERS[0];
}

export type BrawlerClassId = "keyboard" | "sonic" | "plunger" | "frost" | "hammer" | "mech";

export type CombatAnimName =
  | "Melee_Swing2H"
  | "Melee_Swing1H"
  | "Melee_Punch"
  | "Melee_Kick"
  | "Melee_ShieldBlock"
  | "Melee_Dodge"
  | "Melee_Hit"
  | "Melee_Knockdown";

export type PrimaryAttackKind =
  | "keycap_shotgun"
  | "sonic_pulse"
  | "plunger_smack"
  | "frost_bolt"
  | "hammer_smash"
  | "bubble_orb";

export type SkillQKind =
  | "banana_tnt_trap"
  | "sonic_roar"
  | "plunger_hook"
  | "ice_freeze"
  | "bull_charge"
  | "position_swap";

export type UltEKind =
  | "danmaku_barrage"
  | "voice_vortex"
  | "toilet_aegis"
  | "blizzard_rink"
  | "meteor_slam"
  | "summon_mech";

export interface BrawlerClassDef {
  readonly id: BrawlerClassId;
  readonly name: string;
  readonly shortName: string;
  readonly roleBadge: string;
  readonly tagline: string;
  readonly colorHex: number;
  readonly cssColor: string;
  readonly weaponNode: string;
  readonly shieldNode: string;
  readonly projectileNode: string;
  readonly defaultLoadout: AvatarLoadout;
  readonly primary: {
    readonly name: string;
    readonly kind: PrimaryAttackKind;
    readonly cooldown: number;
    readonly anim: CombatAnimName;
    readonly knockbackAdd: number;
    readonly baseForce: number;
    readonly range: number;
  };
  readonly skillQ: {
    readonly name: string;
    readonly desc: string;
    readonly kind: SkillQKind;
    readonly cooldown: number;
    readonly anim: CombatAnimName;
  };
  readonly ultE: {
    readonly name: string;
    readonly desc: string;
    readonly kind: UltEKind;
    readonly cooldown: number;
    readonly anim: CombatAnimName;
  };
  readonly comedyBubbles: readonly string[];
}

export const BRAWL_MATCH_DURATION_SEC = 180;
export const BRAWL_STARTING_LIVES = 3;

export const BRAWL_ARENA = {
  x: 0,
  z: 368,
  deckY: 7.2,
  podiumY: 8.15,
  podiumRadius: 4.6,
  coreRadius: 48.0,
  outerRingDist: 62.5,
  outerPadRadius: 12.2,
  outerPadY: 6.8,
  outerPadCount: 6,
  lagoonRadius: 128,
  koWaterOffset: 0.7,
} as const;

export const BRAWLER_CLASSES: readonly BrawlerClassDef[] = [
  {
    id: "keyboard",
    name: "办公室键盘侠",
    shortName: "键盘侠",
    roleBadge: "中距连射",
    tagline: "键帽霰弹狂轰 + 加班香蕉雷，专治摸鱼第一名！",
    colorHex: 0x4fd1b5,
    cssColor: "#4fd1b5",
    weaponNode: "wpn_keycap_shotgun",
    shieldNode: "shd_stop",
    projectileNode: "proj_keycap",
    defaultLoadout: { outfitIdx: 0, hatIdx: 0, packIdx: 1, colorIdx: 0 },
    primary: {
      name: "键帽三连霰弹",
      kind: "keycap_shotgun",
      cooldown: 0.55,
      anim: "Melee_Swing1H",
      knockbackAdd: 14,
      baseForce: 15,
      range: 22,
    },
    skillQ: {
      name: "加班香蕉雷",
      desc: "向前抛掷香蕉皮+定时爆竹陷阱，远程封路",
      kind: "banana_tnt_trap",
      cooldown: 7.5,
      anim: "Melee_Punch",
    },
    ultE: {
      name: "全屏弹幕狂轰",
      desc: "三波高频键帽弹幕把全场推下海",
      kind: "danmaku_barrage",
      cooldown: 13.0,
      anim: "Melee_Swing1H",
    },
    comedyBubbles: ["收到！马上改！", "需求再改一版！", "键来！！", "谁把锅甩我头上了！"],
  },
  {
    id: "sonic",
    name: "声波大魔王",
    shortName: "声波王",
    roleBadge: "团控变声",
    tagline: "DJ 声波震飞全场，大招强制全员变花栗鼠尖叫！",
    colorHex: 0xff6f59,
    cssColor: "#ff6f59",
    weaponNode: "wpn_beat_blaster",
    shieldNode: "shd_pizza",
    projectileNode: "proj_note",
    defaultLoadout: { outfitIdx: 2, hatIdx: 3, packIdx: 2, colorIdx: 5 },
    primary: {
      name: "脉冲音波球",
      kind: "sonic_pulse",
      cooldown: 0.48,
      anim: "Melee_Punch",
      knockbackAdd: 20,
      baseForce: 20.5,
      range: 26,
    },
    skillQ: {
      name: "360° 超级狮吼",
      desc: "巨幅声浪震飞周围所有人并引爆 TNT",
      kind: "sonic_roar",
      cooldown: 6.2,
      anim: "Melee_Swing2H",
    },
    ultE: {
      name: "强制变声黑洞",
      desc: "引力聚拢并强制目标变花栗鼠/大魔王 6 秒",
      kind: "voice_vortex",
      cooldown: 13.0,
      anim: "Melee_Swing2H",
    },
    comedyBubbles: ["麦克风爆音警告！", "听我一曲狮吼功！", "变声花栗鼠吧！", "音量拉满！！"],
  },
  {
    id: "plunger",
    name: "骚气马桶侠",
    shortName: "马桶侠",
    roleBadge: "飞钩反杀",
    tagline: "28 米马桶塞神钩扯回王冠大佬 + 马桶盖反弹金钟罩！",
    colorHex: 0xffbe3b,
    cssColor: "#ffbe3b",
    weaponNode: "wpn_plunger_gun",
    shieldNode: "shd_toilet",
    projectileNode: "proj_plunger",
    defaultLoadout: { outfitIdx: 4, hatIdx: 2, packIdx: 0, colorIdx: 2 },
    primary: {
      name: "马桶塞贴脸啪叽",
      kind: "plunger_smack",
      cooldown: 0.56,
      anim: "Melee_Swing1H",
      knockbackAdd: 16.5,
      baseForce: 17.0,
      range: 5.8,
    },
    skillQ: {
      name: "27m 马桶塞神钩",
      desc: "把逃跑或持冠目标一把扯回面前晕眩",
      kind: "plunger_hook",
      cooldown: 7.5,
      anim: "Melee_Punch",
    },
    ultE: {
      name: "马桶盖金钟罩",
      desc: "2.1 秒霸体反伤弹射所有子弹并震开敌人",
      kind: "toilet_aegis",
      cooldown: 15.0,
      anim: "Melee_ShieldBlock",
    },
    comedyBubbles: ["回来吧你！！", "马桶塞精准命中！", "反弹！气不气！", "休想带走王冠！"],
  },
  {
    id: "frost",
    name: "极地冰棍王",
    shortName: "冰棍王",
    roleBadge: "冰壶滑海",
    tagline: "冻成冰块一脚踹成滑冰冰壶直滑进海里！",
    colorHex: 0x6cb8ff,
    cssColor: "#6cb8ff",
    weaponNode: "wpn_freezer",
    shieldNode: "shd_bin",
    projectileNode: "proj_ice",
    defaultLoadout: { outfitIdx: 3, hatIdx: 2, packIdx: 3, colorIdx: 4 },
    primary: {
      name: "急冻冰球枪",
      kind: "frost_bolt",
      cooldown: 0.54,
      anim: "Melee_Punch",
      knockbackAdd: 16,
      baseForce: 15,
      range: 26,
    },
    skillQ: {
      name: "绝对零度冰封",
      desc: "冻结面前敌人 2.6 秒，踹一脚滑出 40 米！",
      kind: "ice_freeze",
      cooldown: 8.0,
      anim: "Melee_Kick",
    },
    ultE: {
      name: "暴雪滑冰场",
      desc: "大范围零摩擦滑冰区，全员刹不住车冲进海",
      kind: "blizzard_rink",
      cooldown: 14.0,
      anim: "Melee_Swing2H",
    },
    comedyBubbles: ["冷静一下，冻住！", "冰壶发球进海咯！", "脚滑刹不住了吧！", "寒潮来袭！"],
  },
  {
    id: "hammer",
    name: "巨锤狂战士",
    shortName: "巨锤哥",
    roleBadge: "超高击飞",
    tagline: "充气巨锤重击倍率全场第一，铁山靠连人带球全撞飞！",
    colorHex: 0xff5a52,
    cssColor: "#ff5a52",
    weaponNode: "melee_toy_hammer",
    shieldNode: "shd_manhole",
    projectileNode: "proj_bomb",
    defaultLoadout: { outfitIdx: 1, hatIdx: 4, packIdx: 0, colorIdx: 1 },
    primary: {
      name: "巨锤重击全垒打",
      kind: "hammer_smash",
      cooldown: 0.62,
      anim: "Melee_Swing2H",
      knockbackAdd: 22,
      baseForce: 22,
      range: 6.2,
    },
    skillQ: {
      name: "霸体铁山靠冲锋",
      desc: "霸体可控冲锋并自动护边急停，撞飞沿途一切对手",
      kind: "bull_charge",
      cooldown: 7.2,
      anim: "Melee_Kick",
    },
    ultE: {
      name: "泰山压顶大跳砸",
      desc: "腾空重砸擂台，超大冲击波震飞全场",
      kind: "meteor_slam",
      cooldown: 14.5,
      anim: "Melee_Swing2H",
    },
    comedyBubbles: ["吃我一记全垒打！", "铁山靠！闪开！", "泰山压顶！！", "起飞吧兄弟！"],
  },
  {
    id: "mech",
    name: "机甲召唤师",
    shortName: "机甲师",
    roleBadge: "换位召唤",
    tagline: "落海前移形换影反坑第一名 + 空投萌娃机甲自动追锤！",
    colorHex: 0xa77bff,
    cssColor: "#a77bff",
    weaponNode: "wpn_bubble_gun",
    shieldNode: "shd_police",
    projectileNode: "proj_bubble",
    defaultLoadout: { outfitIdx: 5, hatIdx: 1, packIdx: 3, colorIdx: 3 },
    primary: {
      name: "失重浮空泡泡",
      kind: "bubble_orb",
      cooldown: 0.46,
      anim: "Melee_Punch",
      knockbackAdd: 20,
      baseForce: 20,
      range: 26,
    },
    skillQ: {
      name: "移形换影换位",
      desc: "与准星 32m 内目标瞬间互换位置并震荡对手！",
      kind: "position_swap",
      cooldown: 7.5,
      anim: "Melee_Dodge",
    },
    ultE: {
      name: "空投旋风萌娃机甲",
      desc: "召唤改造 Blast 机甲自动追击狂轰 12 秒",
      kind: "summon_mech",
      cooldown: 16.0,
      anim: "Melee_Swing1H",
    },
    comedyBubbles: ["移形换影！你下去吧！", "萌娃机甲出击！", "泡泡带你上天！", "科技碾压！"],
  },
];

export function getBrawlerClass(id: string | undefined): BrawlerClassDef {
  return BRAWLER_CLASSES.find((c) => c.id === id) ?? BRAWLER_CLASSES[0];
}

export type MysteryLootKind = "legendary_weapon" | "weapon_upgrade" | "extra_heart" | "chaos_bomb";

export interface MysteryLootDef {
  readonly kind: MysteryLootKind;
  readonly label: string;
  readonly desc: string;
  readonly colorHex: number;
}

export const MYSTERY_LOOTS: readonly MysteryLootDef[] = [
  {
    kind: "legendary_weapon",
    label: "终极★3 传说神装",
    desc: "空降随机终极形态神武（鲨鱼炮/光剑/吸尘器/马蜂窝/加特林等）！",
    colorHex: 0x38d9f5,
  },
  {
    kind: "weapon_upgrade",
    label: "神武进化星 + 满盾修复",
    desc: "当前武器立刻进阶（基础→改装→终极★3）并满额修复副手盾牌！",
    colorHex: 0xffd24a,
  },
  {
    kind: "extra_heart",
    label: "超级红心（+1命）",
    desc: "立刻增加 1 条命并清空一半轻飘值！",
    colorHex: 0xff5a7a,
  },
  {
    kind: "chaos_bomb",
    label: "全员变声核弹",
    desc: "立刻引爆冲击波并让全场变声 6 秒！",
    colorHex: 0xb26eff,
  },
];

export type DroneDropKind = "banana" | "tnt" | "voice_mist";

export const DRONE_DROPS: readonly {
  readonly kind: DroneDropKind;
  readonly label: string;
  readonly key: string;
  readonly cooldown: number;
  readonly colorHex: number;
}[] = [
  { kind: "banana", label: "空投香蕉皮", key: "1 / 左键", cooldown: 3.5, colorHex: 0xffe44d },
  { kind: "tnt", label: "空投定时炸弹", key: "2 / Q", cooldown: 5.5, colorHex: 0xff5a42 },
  { kind: "voice_mist", label: "空投变声迷雾", key: "3 / E", cooldown: 7.0, colorHex: 0xb26eff },
];
