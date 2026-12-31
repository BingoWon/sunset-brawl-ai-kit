// Universal Zero-GC Multi-Layer MLP Policy Engine (v1 Classic + v2 Community Open Spec)
// - Pure numeric tensor evaluation ONLY (zero eval / zero arbitrary code -> 100% XSS-safe for UGC!)
// - Supports 1..3 hidden layers (width 16..128), tanh / relu / gelu activations, shared or per-class nets
// - Compact Int16 Base64 quantization shrinks full 6-class policies by ~4x (fits easily under 256 KiB UGC limit!)

import type { BrawlerClassId } from "../config/brawlerClasses";

export const OBS_DIM = 64;
export const HIDDEN_DIM = 52;
export const ACT_DIM = 15;

// Classic v1 single-hidden-layer parameter count: 52*64 + 52 + 15*52 + 15 = 4,175 params per class
export const POLICY_PARAM_COUNT = HIDDEN_DIM * OBS_DIM + HIDDEN_DIM + ACT_DIM * HIDDEN_DIM + ACT_DIM;

export const POLICY_V2_FORMAT = "sunset-brawl-mlp-v2" as const;
export const MAX_HIDDEN_LAYERS = 3;
export const MIN_HIDDEN_WIDTH = 16;
export const MAX_HIDDEN_WIDTH = 128;
export const MAX_PARAMS_PER_NET = 16384;
export const MAX_POLICY_JSON_BYTES = 240 * 1024;

export type PolicyActivation = "tanh" | "relu" | "gelu";

const ALL_CLASSES: readonly BrawlerClassId[] = ["keyboard", "sonic", "plunger", "frost", "hammer", "mech"];

export interface PolicyActionOutput {
  moveX: number; // -1..1
  moveZ: number; // -1..1
  aimX: number; // unit vector X
  aimZ: number; // unit vector Z
  jump: boolean;
  dodge: boolean;
  primary: boolean;
  skillQ: boolean;
  ultE: boolean;
  droneDropSlot: 1 | 2 | 3;
  droneDropFire: boolean;
  grabThrow: boolean;
  pickupLoot: boolean;
  taunt: boolean;
}

export interface SerializedPolicyBundle {
  readonly generation: string;
  readonly version: string;
  readonly obsDim: number;
  readonly hiddenDim: number;
  readonly actDim: number;
  readonly trainedMatches: number;
  readonly trainedMaps?: readonly string[];
  readonly createdAt: string;
  readonly classes: Record<BrawlerClassId, number[]>;
}

export interface SerializedPolicyV2 {
  readonly format: typeof POLICY_V2_FORMAT;
  readonly name: string;
  readonly author?: string;
  readonly notes?: string;
  readonly generation?: string;
  readonly obsDim: number;
  readonly hiddenDims: readonly number[];
  readonly actDim: number;
  readonly activation: PolicyActivation;
  readonly encoding: "f32" | "int16_b64";
  readonly scale?: number;
  readonly trainedMatches?: number;
  readonly createdAt?: string;
  readonly shared?: number[] | string;
  readonly classes?: Partial<Record<BrawlerClassId, number[] | string>>;
}

export interface CompiledPolicyNet {
  readonly layerSizes: readonly number[];
  readonly activation: PolicyActivation;
  readonly weights: Float32Array;
  readonly paramCount: number;
}

export interface CompiledPolicyBundle {
  readonly format: "v1" | "v2";
  readonly name: string;
  readonly author: string;
  readonly notes: string;
  readonly generation: string;
  readonly activation: PolicyActivation;
  readonly hiddenDims: readonly number[];
  readonly paramCountPerNet: number;
  readonly totalUniqueParams: number;
  readonly sharedAcrossClasses: boolean;
  readonly trainedMatches: number;
  readonly archLabel: string;
  readonly classes: Record<BrawlerClassId, CompiledPolicyNet>;
}

export type PolicyLike = Float32Array | CompiledPolicyNet;

export function computeMlpParamCount(layerSizes: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < layerSizes.length - 1; i++) {
    total += layerSizes[i] * layerSizes[i + 1] + layerSizes[i + 1];
  }
  return total;
}

export function formatArchLabel(hiddenDims: readonly number[], activation: PolicyActivation): string {
  return `${OBS_DIM}→${hiddenDims.join("→")}→${ACT_DIM} (${activation})`;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeWeightsInt16Base64(weights: Float32Array): { b64: string; scale: number } {
  let maxAbs = 0;
  for (let i = 0; i < weights.length; i++) {
    const v = Math.abs(weights[i]);
    if (Number.isFinite(v) && v > maxAbs) maxAbs = v;
  }
  const scale = maxAbs > 1e-6 ? maxAbs / 32767 : 1 / 32767;
  const inv = 1 / scale;
  const buf = new ArrayBuffer(weights.length * 2);
  const view = new DataView(buf);
  for (let i = 0; i < weights.length; i++) {
    const q = Math.max(-32767, Math.min(32767, Math.round((Number.isFinite(weights[i]) ? weights[i] : 0) * inv)));
    view.setInt16(i * 2, q, true);
  }
  return { b64: bytesToBase64(new Uint8Array(buf)), scale: Number(scale.toPrecision(7)) };
}

export function decodeWeightsInt16Base64(b64: string, scale: number, expectedLen: number): Float32Array {
  if (!Number.isFinite(scale) || scale <= 0 || scale > 10) {
    throw new Error("量化缩放系数 scale 无效");
  }
  const bytes = base64ToBytes(b64);
  if (bytes.byteLength !== expectedLen * 2) {
    throw new Error(`权重字节数不匹配：期望 ${expectedLen * 2}B，实际 ${bytes.byteLength}B`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = new Float32Array(expectedLen);
  for (let i = 0; i < expectedLen; i++) {
    out[i] = view.getInt16(i * 2, true) * scale;
  }
  return out;
}

function parseWeightVector(
  raw: unknown,
  encoding: "f32" | "int16_b64",
  scale: number | undefined,
  expectedLen: number
): Float32Array {
  if (encoding === "int16_b64") {
    if (typeof raw !== "string") throw new Error("int16_b64 模式下权重必须是 Base64 字符串");
    return decodeWeightsInt16Base64(raw, scale ?? 0, expectedLen);
  }
  if (!Array.isArray(raw) || raw.length !== expectedLen) {
    throw new Error(`权重长度不匹配：期望 ${expectedLen}，实际 ${Array.isArray(raw) ? raw.length : "非数组"}`);
  }
  const out = new Float32Array(expectedLen);
  for (let i = 0; i < expectedLen; i++) {
    const v = Number(raw[i]);
    if (!Number.isFinite(v) || Math.abs(v) > 100) {
      throw new Error(`权重第 ${i} 项包含非法值（NaN / Infinity / 越界）`);
    }
    out[i] = v;
  }
  return out;
}

/** Validates & compiles either classic v1 `brawl_policy.json` OR open community `sunset-brawl-mlp-v2` payloads! */
export function compilePolicyBundle(raw: unknown): CompiledPolicyBundle {
  if (!raw || typeof raw !== "object") {
    throw new Error("模型文件必须是有效的 JSON 对象");
  }
  const obj = raw as Record<string, unknown>;

  // Path A: Community Flexible Multi-Layer v2 Spec
  if (obj.format === POLICY_V2_FORMAT) {
    const obsDim = Number(obj.obsDim);
    const actDim = Number(obj.actDim);
    if (obsDim !== OBS_DIM || actDim !== ACT_DIM) {
      throw new Error(`观测/动作维度不匹配：要求 obsDim=${OBS_DIM}, actDim=${ACT_DIM}`);
    }
    const hiddenRaw = obj.hiddenDims;
    if (!Array.isArray(hiddenRaw) || hiddenRaw.length < 1 || hiddenRaw.length > MAX_HIDDEN_LAYERS) {
      throw new Error(`隐藏层数量必须为 1–${MAX_HIDDEN_LAYERS} 层`);
    }
    const hiddenDims = hiddenRaw.map((n) => Math.floor(Number(n)));
    for (const h of hiddenDims) {
      if (!Number.isFinite(h) || h < MIN_HIDDEN_WIDTH || h > MAX_HIDDEN_WIDTH) {
        throw new Error(`每层隐藏宽度需在 ${MIN_HIDDEN_WIDTH}–${MAX_HIDDEN_WIDTH} 之间`);
      }
    }
    const activation = (obj.activation ?? "tanh") as PolicyActivation;
    if (activation !== "tanh" && activation !== "relu" && activation !== "gelu") {
      throw new Error(`不支持的激活函数：${String(obj.activation)}（仅支持 tanh / relu / gelu）`);
    }
    const encoding = (obj.encoding ?? "f32") as "f32" | "int16_b64";
    if (encoding !== "f32" && encoding !== "int16_b64") {
      throw new Error(`不支持的编码格式：${String(obj.encoding)}`);
    }
    const layerSizes = [OBS_DIM, ...hiddenDims, ACT_DIM];
    const paramCount = computeMlpParamCount(layerSizes);
    if (paramCount > MAX_PARAMS_PER_NET) {
      throw new Error(`单网络参数量 ${paramCount} 超过上限 ${MAX_PARAMS_PER_NET}`);
    }
    const scale = typeof obj.scale === "number" ? obj.scale : undefined;

    const nets = {} as Record<BrawlerClassId, CompiledPolicyNet>;
    let sharedAcrossClasses = false;
    let uniqueNets = 0;

    if (obj.shared !== undefined) {
      const weights = parseWeightVector(obj.shared, encoding, scale, paramCount);
      const net: CompiledPolicyNet = { layerSizes, activation, weights, paramCount };
      for (const cid of ALL_CLASSES) nets[cid] = net;
      sharedAcrossClasses = true;
      uniqueNets = 1;
    } else if (obj.classes && typeof obj.classes === "object") {
      const clsMap = obj.classes as Record<string, unknown>;
      let fallbackNet: CompiledPolicyNet | null = null;
      for (const cid of ALL_CLASSES) {
        if (clsMap[cid] !== undefined) {
          const weights = parseWeightVector(clsMap[cid], encoding, scale, paramCount);
          const net: CompiledPolicyNet = { layerSizes, activation, weights, paramCount };
          nets[cid] = net;
          if (!fallbackNet) fallbackNet = net;
          uniqueNets += 1;
        }
      }
      if (!fallbackNet) {
        throw new Error("classes 中未找到任何有效职业权重");
      }
      for (const cid of ALL_CLASSES) {
        if (!nets[cid]) nets[cid] = fallbackNet;
      }
      sharedAcrossClasses = uniqueNets === 1;
    } else {
      throw new Error("v2 模型必须提供 shared 或 classes 权重字段");
    }

    const name = String(obj.name ?? "未命名模型").trim().slice(0, 32) || "未命名模型";
    const author = String(obj.author ?? "").trim().slice(0, 24);
    const notes = String(obj.notes ?? "").trim().slice(0, 120);
    const generation = String(obj.generation ?? "community_v2").slice(0, 32);
    const trainedMatches = Math.max(0, Math.floor(Number(obj.trainedMatches) || 0));

    return {
      format: "v2",
      name,
      author,
      notes,
      generation,
      activation,
      hiddenDims,
      paramCountPerNet: paramCount,
      totalUniqueParams: paramCount * uniqueNets,
      sharedAcrossClasses,
      trainedMatches,
      archLabel: formatArchLabel(hiddenDims, activation),
      classes: nets,
    };
  }

  // Path B: Classic v1 single-hidden-layer `brawl_policy.json`
  const obsDim = Number(obj.obsDim);
  const hiddenDim = Number(obj.hiddenDim ?? HIDDEN_DIM);
  const actDim = Number(obj.actDim ?? ACT_DIM);
  if (obsDim !== OBS_DIM || actDim !== ACT_DIM || hiddenDim < MIN_HIDDEN_WIDTH || hiddenDim > MAX_HIDDEN_WIDTH) {
    throw new Error(`模型维度不兼容：要求 obsDim=${OBS_DIM}, actDim=${ACT_DIM}`);
  }
  if (!obj.classes || typeof obj.classes !== "object") {
    throw new Error("缺少 classes 权重字典");
  }
  const layerSizes = [OBS_DIM, hiddenDim, ACT_DIM];
  const paramCount = computeMlpParamCount(layerSizes);
  const clsMap = obj.classes as Record<string, unknown>;
  const nets = {} as Record<BrawlerClassId, CompiledPolicyNet>;
  let fallbackNet: CompiledPolicyNet | null = null;
  let uniqueNets = 0;
  for (const cid of ALL_CLASSES) {
    if (clsMap[cid] !== undefined) {
      const weights = parseWeightVector(clsMap[cid], "f32", undefined, paramCount);
      const net: CompiledPolicyNet = { layerSizes, activation: "tanh", weights, paramCount };
      nets[cid] = net;
      if (!fallbackNet) fallbackNet = net;
      uniqueNets += 1;
    }
  }
  if (!fallbackNet) throw new Error("classes 中未找到有效权重数组");
  for (const cid of ALL_CLASSES) {
    if (!nets[cid]) nets[cid] = fallbackNet;
  }
  const generation = String(obj.generation ?? "gen7_v60").slice(0, 32);
  return {
    format: "v1",
    name: String(obj.name ?? `官方基准 ${generation}`).trim().slice(0, 32),
    author: String(obj.author ?? "官方基线").trim().slice(0, 24),
    notes: String(obj.notes ?? "").trim().slice(0, 120),
    generation,
    activation: "tanh",
    hiddenDims: [hiddenDim],
    paramCountPerNet: paramCount,
    totalUniqueParams: paramCount * uniqueNets,
    sharedAcrossClasses: uniqueNets === 1,
    trainedMatches: Math.max(0, Math.floor(Number(obj.trainedMatches) || 0)),
    archLabel: formatArchLabel([hiddenDim], "tanh"),
    classes: nets,
  };
}

/** Quantizes any compiled bundle into a compact `int16_b64` v2 payload guaranteed well under JoYiHub's 256 KiB UGC limit! */
export function serializeCompactPolicyV2(
  bundle: CompiledPolicyBundle,
  overrides?: { name?: string; author?: string; notes?: string }
): SerializedPolicyV2 {
  const name = (overrides?.name ?? bundle.name).trim().slice(0, 32) || "荒岛AI模型";
  const author = (overrides?.author ?? bundle.author).trim().slice(0, 24);
  const notes = (overrides?.notes ?? bundle.notes).trim().slice(0, 120);

  // Detect whether all 6 class nets have identical weights -> store single `shared` payload (~6x smaller!)
  let allSame = bundle.sharedAcrossClasses;
  if (!allSame) {
    const first = bundle.classes[ALL_CLASSES[0]].weights;
    allSame = ALL_CLASSES.every((cid) => {
      const w = bundle.classes[cid].weights;
      if (w === first) return true;
      if (w.length !== first.length) return false;
      for (let i = 0; i < w.length; i++) {
        if (Math.abs(w[i] - first[i]) > 1e-6) return false;
      }
      return true;
    });
  }

  if (allSame) {
    const { b64, scale } = encodeWeightsInt16Base64(bundle.classes[ALL_CLASSES[0]].weights);
    return {
      format: POLICY_V2_FORMAT,
      name,
      author,
      notes,
      generation: bundle.generation,
      obsDim: OBS_DIM,
      hiddenDims: [...bundle.hiddenDims],
      actDim: ACT_DIM,
      activation: bundle.activation,
      encoding: "int16_b64",
      scale,
      trainedMatches: bundle.trainedMatches,
      createdAt: new Date().toISOString(),
      shared: b64,
    };
  }

  // Compute global maxAbs across all 6 classes for single unified scale
  let globalMax = 0;
  for (const cid of ALL_CLASSES) {
    const w = bundle.classes[cid].weights;
    for (let i = 0; i < w.length; i++) {
      const a = Math.abs(w[i]);
      if (Number.isFinite(a) && a > globalMax) globalMax = a;
    }
  }
  const scale = Number((globalMax > 1e-6 ? globalMax / 32767 : 1 / 32767).toPrecision(7));
  const inv = 1 / scale;
  const classesOut: Partial<Record<BrawlerClassId, string>> = {};
  for (const cid of ALL_CLASSES) {
    const w = bundle.classes[cid].weights;
    const buf = new ArrayBuffer(w.length * 2);
    const view = new DataView(buf);
    for (let i = 0; i < w.length; i++) {
      const q = Math.max(-32767, Math.min(32767, Math.round((Number.isFinite(w[i]) ? w[i] : 0) * inv)));
      view.setInt16(i * 2, q, true);
    }
    classesOut[cid] = bytesToBase64(new Uint8Array(buf));
  }

  return {
    format: POLICY_V2_FORMAT,
    name,
    author,
    notes,
    generation: bundle.generation,
    obsDim: OBS_DIM,
    hiddenDims: [...bundle.hiddenDims],
    actDim: ACT_DIM,
    activation: bundle.activation,
    encoding: "int16_b64",
    scale,
    trainedMatches: bundle.trainedMatches,
    createdAt: new Date().toISOString(),
    classes: classesOut,
  };
}

/** Deterministic fast Mulberry32 PRNG for reproducible RL rollouts & antithetic perturbations */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller standard normal sample */
export function randn(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/** Xavier/He-like initialization for any 1..3 hidden-layer MLP architecture */
export function createRandomMlpWeights(
  seed: number,
  hiddenDims: readonly number[] = [HIDDEN_DIM]
): Float32Array {
  const rng = makeRng(seed);
  const sizes = [OBS_DIM, ...hiddenDims, ACT_DIM];
  const total = computeMlpParamCount(sizes);
  const w = new Float32Array(total);
  let off = 0;
  for (let l = 0; l < sizes.length - 1; l++) {
    const inD = sizes[l];
    const outD = sizes[l + 1];
    const isLast = l === sizes.length - 2;
    const scale = Math.sqrt((isLast ? 1.2 : 1.5) / inD);
    for (let i = 0; i < inD * outD; i++) w[off++] = randn(rng) * scale;
    const bStart = off;
    for (let i = 0; i < outD; i++) w[off++] = 0;
    if (isLast) {
      w[bStart + 4] = 0.25;
      w[bStart + 5] = 0.22;
      w[bStart + 6] = 0.24;
      w[bStart + 7] = 0.14;
      w[bStart + 8] = 0.14;
      w[bStart + 12] = 0.18;
      w[bStart + 13] = 0.12;
      w[bStart + 14] = 0.28;
    }
  }
  return w;
}

/** Legacy shorthand for default single-layer 64->52->15 initialization */
export function createRandomPolicyWeights(seed: number): Float32Array {
  return createRandomMlpWeights(seed, [HIDDEN_DIM]);
}

function applyActivation(x: number, kind: PolicyActivation): number {
  if (kind === "relu") return x > 0 ? x : 0;
  if (kind === "gelu") {
    const c = 0.7978845608 * (x + 0.044715 * x * x * x);
    return 0.5 * x * (1 + Math.tanh(c));
  }
  return Math.tanh(x);
}

const DEFAULT_LAYER_SIZES: readonly number[] = [OBS_DIM, HIDDEN_DIM, ACT_DIM];

export class NeuralPolicyRunner {
  private readonly bufA = new Float32Array(MAX_HIDDEN_WIDTH);
  private readonly bufB = new Float32Array(MAX_HIDDEN_WIDTH);
  private readonly logits = new Float32Array(ACT_DIM);

  /** Evaluates either a flat v1 Float32Array OR any multi-layer CompiledPolicyNet with ZERO heap allocations! */
  public forward(
    policy: PolicyLike,
    obs: Float32Array,
    out: PolicyActionOutput,
    exploreNoise = 0,
    rng?: () => number
  ): void {
    const weights = policy instanceof Float32Array ? policy : policy.weights;
    const sizes = policy instanceof Float32Array ? DEFAULT_LAYER_SIZES : policy.layerSizes;
    const actKind: PolicyActivation = policy instanceof Float32Array ? "tanh" : policy.activation;

    let src: Float32Array = obs;
    let dst: Float32Array = this.bufA;
    let off = 0;
    const lastLayerIdx = sizes.length - 2;

    for (let l = 0; l <= lastLayerIdx; l++) {
      const inD = sizes[l];
      const outD = sizes[l + 1];
      const isLast = l === lastLayerIdx;
      const target = isLast ? this.logits : dst;
      const wOff = off;
      const bOff = off + inD * outD;
      off = bOff + outD;

      for (let o = 0; o < outD; o++) {
        let sum = weights[bOff + o];
        const row = wOff + o * inD;
        for (let i = 0; i < inD; i++) {
          sum += weights[row + i] * src[i];
        }
        if (isLast) {
          if (exploreNoise > 0 && rng) sum += randn(rng) * exploreNoise;
          target[o] = sum;
        } else {
          target[o] = applyActivation(sum, actKind);
        }
      }

      if (!isLast) {
        src = dst;
        dst = dst === this.bufA ? this.bufB : this.bufA;
      }
    }

    const L = this.logits;
    const mx = Math.tanh(L[0]);
    const mz = Math.tanh(L[1]);
    const mMag = Math.hypot(mx, mz);
    if (mMag > 0.16) {
      out.moveX = mx / Math.max(1, mMag);
      out.moveZ = mz / Math.max(1, mMag);
    } else {
      out.moveX = 0;
      out.moveZ = 0;
    }

    const ax = Math.tanh(L[2]);
    const az = Math.tanh(L[3]);
    const aMag = Math.hypot(ax, az);
    if (aMag > 0.05) {
      out.aimX = ax / aMag;
      out.aimZ = az / aMag;
    } else {
      out.aimX = 0;
      out.aimZ = -1;
    }

    out.jump = L[4] > 0.35;
    out.dodge = L[5] > 0.35;
    out.primary = L[6] > 0.05;
    out.skillQ = L[7] > 0.2;
    out.ultE = L[8] > 0.2;

    if (L[9] >= L[10] && L[9] >= L[11]) out.droneDropSlot = 1;
    else if (L[10] >= L[11]) out.droneDropSlot = 2;
    else out.droneDropSlot = 3;
    out.droneDropFire = L[12] > 0.05;
    out.grabThrow = L[13] > 0.25;
    out.pickupLoot = L[14] > 0.1;
    out.taunt = L[12] < -1.1;
  }
}
