// Self-Contained Antithetic Evolution Strategies (ES) RL Trainer for Sunset Brawl
// Supports custom 1..3 hidden layers, tanh/relu/gelu activations & direct compact `sunset-brawl-mlp-v2` export!
// Usage:
//   pnpm train -- --name "MyBot" --hidden 64,32 --activation tanh --generations 30 --pop 16 --out ./my_model.json

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_ARENA_MAP_IDS, type ArenaMapId } from "../src/config/arenaMaps";
import type { BrawlerClassId } from "../src/config/brawlerClasses";
import { runOfficialBenchmarkSync } from "../src/benchmark";
import { ALL_CLASS_IDS, runHeadlessMatch } from "../src/sim/BrawlSimCore";
import {
  ACT_DIM,
  OBS_DIM,
  NeuralPolicyRunner,
  compilePolicyBundle,
  computeMlpParamCount,
  createRandomMlpWeights,
  makeRng,
  randn,
  serializeCompactPolicyV2,
  type CompiledPolicyBundle,
  type CompiledPolicyNet,
  type PolicyActivation,
} from "../src/sim/NeuralPolicy";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASELINE_PATH = path.resolve(__dirname, "../baseline/gen7_champion.json");

function getArg(flag: string, fallback: string): string {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

function makeBundleFromShared(
  weights: Float32Array,
  hiddenDims: readonly number[],
  activation: PolicyActivation,
  meta: { name: string; author: string; trainedMatches: number }
): CompiledPolicyBundle {
  const layerSizes = [OBS_DIM, ...hiddenDims, ACT_DIM];
  const paramCount = computeMlpParamCount(layerSizes);
  const net: CompiledPolicyNet = { layerSizes, activation, weights: new Float32Array(weights), paramCount };
  const classes = {} as Record<BrawlerClassId, CompiledPolicyNet>;
  for (const cid of ALL_CLASS_IDS) classes[cid] = net;
  return {
    format: "v2",
    name: meta.name,
    author: meta.author,
    notes: `ES trained ${meta.trainedMatches} matches`,
    generation: "community_es_v2",
    activation,
    hiddenDims,
    paramCountPerNet: paramCount,
    totalUniqueParams: paramCount,
    sharedAcrossClasses: true,
    trainedMatches: meta.trainedMatches,
    archLabel: `${OBS_DIM}→${hiddenDims.join("→")}→${ACT_DIM} (${activation})`,
    classes,
  };
}

function main(): void {
  const name = getArg("--name", "CommunityChamp");
  const author = getArg("--author", "CommunityDev");
  const hiddenDims = getArg("--hidden", "64,32")
    .split(",")
    .map((s) => Math.max(16, Math.min(128, parseInt(s.trim(), 10) || 48)));
  const activation = getArg("--activation", "tanh") as PolicyActivation;
  const generations = Math.max(1, parseInt(getArg("--generations", "25"), 10) || 25);
  const popPairs = Math.max(2, parseInt(getArg("--pop", "12"), 10) || 12);
  const matchesPerEval = Math.max(1, parseInt(getArg("--matches", "3"), 10) || 3);
  const sigma = Number(getArg("--sigma", "0.06")) || 0.06;
  const lr = Number(getArg("--lr", "0.025")) || 0.025;
  const seedBase = parseInt(getArg("--seed", "20261231"), 10) || 20261231;
  const outPath = path.resolve(getArg("--out", "./trained_model.json"));

  const baseline = compilePolicyBundle(JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8")));
  const layerSizes = [OBS_DIM, ...hiddenDims, ACT_DIM];
  const paramCount = computeMlpParamCount(layerSizes);
  const theta = createRandomMlpWeights(seedBase, hiddenDims);
  const mAdam = new Float32Array(paramCount);
  const vAdam = new Float32Array(paramCount);
  const grad = new Float32Array(paramCount);
  const posW = new Float32Array(paramCount);
  const negW = new Float32Array(paramCount);
  const runner = new NeuralPolicyRunner();

  console.log(
    `Training "${name}" | Arch: ${OBS_DIM}→${hiddenDims.join("→")}→${ACT_DIM} (${activation}) | Params: ${paramCount} | Gens: ${generations} x ${popPairs} pairs`
  );

  let totalMatches = 0;
  let bestScore = -1;
  let bestWeights = new Float32Array(theta);

  for (let gen = 1; gen <= generations; gen++) {
    grad.fill(0);
    const pairFitPos: number[] = [];
    const pairFitNeg: number[] = [];
    const pairSeeds: number[] = [];

    for (let p = 0; p < popPairs; p++) {
      const pSeed = (seedBase + gen * 10007 + p * 97) >>> 0;
      pairSeeds.push(pSeed);
      const pRng = makeRng(pSeed);
      for (let i = 0; i < paramCount; i++) {
        const eps = randn(pRng) * sigma;
        posW[i] = theta[i] + eps;
        negW[i] = theta[i] - eps;
      }

      const posNet: CompiledPolicyNet = { layerSizes, activation, weights: posW, paramCount };
      const negNet: CompiledPolicyNet = { layerSizes, activation, weights: negW, paramCount };

      let fPos = 0;
      let fNeg = 0;
      for (let m = 0; m < matchesPerEval; m++) {
        const mSeed = (seedBase + gen * 31337 + p * 131 + m * 17) >>> 0;
        const heroClass = ALL_CLASS_IDS[(gen + p + m) % ALL_CLASS_IDS.length];
        const opp1 = ALL_CLASS_IDS[(gen + p + m + 1) % ALL_CLASS_IDS.length];
        const opp2 = ALL_CLASS_IDS[(gen + p + m + 3) % ALL_CLASS_IDS.length];
        const opp3 = ALL_CLASS_IDS[(gen + p + m + 5) % ALL_CLASS_IDS.length];
        const mapId: ArenaMapId = ALL_ARENA_MAP_IDS[(gen + m) % ALL_ARENA_MAP_IDS.length];
        const classes: [BrawlerClassId, BrawlerClassId, BrawlerClassId, BrawlerClassId] = [heroClass, opp1, opp2, opp3];

        const rPos = runHeadlessMatch({
          seed: mSeed,
          mapId,
          classes,
          policies: [posNet, baseline.classes[opp1], baseline.classes[opp2], baseline.classes[opp3]],
          runner,
          exploreNoise: 0.02,
        });
        const rNeg = runHeadlessMatch({
          seed: mSeed,
          mapId,
          classes,
          policies: [negNet, baseline.classes[opp1], baseline.classes[opp2], baseline.classes[opp3]],
          runner,
          exploreNoise: 0.02,
        });
        fPos += rPos.fighters[0].fitness;
        fNeg += rNeg.fighters[0].fitness;
        totalMatches += 2;
      }
      pairFitPos.push(fPos / matchesPerEval);
      pairFitNeg.push(fNeg / matchesPerEval);
    }

    // Standardize antithetic advantages
    const diffs = pairFitPos.map((fp, idx) => fp - pairFitNeg[idx]);
    const meanD = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    const varD = diffs.reduce((a, d) => a + (d - meanD) * (d - meanD), 0) / diffs.length;
    const stdD = Math.sqrt(varD) + 1e-6;

    for (let p = 0; p < popPairs; p++) {
      const adv = (diffs[p] - meanD) / stdD;
      const pRng = makeRng(pairSeeds[p]);
      for (let i = 0; i < paramCount; i++) {
        grad[i] += adv * randn(pRng);
      }
    }

    // Adam ascent step with mild L2 weight decay
    const b1 = 0.9;
    const b2 = 0.999;
    const invN = 1 / (popPairs * sigma);
    const bc1 = 1 - Math.pow(b1, gen);
    const bc2 = 1 - Math.pow(b2, gen);
    for (let i = 0; i < paramCount; i++) {
      const g = grad[i] * invN - 0.0005 * theta[i];
      mAdam[i] = b1 * mAdam[i] + (1 - b1) * g;
      vAdam[i] = b2 * vAdam[i] + (1 - b2) * g * g;
      const mHat = mAdam[i] / bc1;
      const vHat = vAdam[i] / bc2;
      theta[i] += (lr * mHat) / (Math.sqrt(vHat) + 1e-8);
    }

    if (gen === 1 || gen % 5 === 0 || gen === generations) {
      const curBundle = makeBundleFromShared(theta, hiddenDims, activation, { name, author, trainedMatches: totalMatches });
      const bench = runOfficialBenchmarkSync(curBundle, baseline);
      if (bench.ratingScore > bestScore) {
        bestScore = bench.ratingScore;
        bestWeights = new Float32Array(theta);
      }
      console.log(
        `[Gen ${String(gen).padStart(3, " ")}/${generations}] Matches=${totalMatches} | Rating=${bench.ratingScore} | WinRate=${bench.winRatePct}% | AvgRank=#${bench.avgRank} | Best=${bestScore}`
      );
    }
  }

  const finalBundle = makeBundleFromShared(bestWeights, hiddenDims, activation, {
    name,
    author,
    trainedMatches: totalMatches,
  });
  const compact = serializeCompactPolicyV2(finalBundle, {
    name,
    author,
    notes: `Open ES Trainer · ${generations} gens / ${totalMatches} matches · Best Rating ${bestScore}`,
  });
  fs.writeFileSync(outPath, JSON.stringify(compact), "utf8");
  console.log(`\nSaved compact v2 policy -> ${outPath} (${(Buffer.byteLength(JSON.stringify(compact), "utf8") / 1024).toFixed(1)} KiB)`);
}

main();
