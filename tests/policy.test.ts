import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runOfficialBenchmarkSync } from "../src/benchmark";
import {
  ACT_DIM,
  OBS_DIM,
  POLICY_V2_FORMAT,
  NeuralPolicyRunner,
  compilePolicyBundle,
  createRandomMlpWeights,
  decodeWeightsInt16Base64,
  encodeWeightsInt16Base64,
  serializeCompactPolicyV2,
  type PolicyActionOutput,
} from "../src/sim/NeuralPolicy";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASELINE_PATH = path.resolve(__dirname, "../baseline/gen7_champion.json");

function makeOut(): PolicyActionOutput {
  return {
    moveX: 0, moveZ: 0, aimX: 0, aimZ: -1,
    jump: false, dodge: false, primary: false, skillQ: false, ultE: false,
    droneDropSlot: 1, droneDropFire: false, grabThrow: false, pickupLoot: false, taunt: false,
  };
}

test("compiles classic v1 Gen 7 baseline & compacts cleanly to v2 int16_b64", () => {
  const raw = JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8"));
  const v1 = compilePolicyBundle(raw);
  assert.equal(v1.format, "v1");
  assert.deepEqual(v1.hiddenDims, [52]);
  assert.equal(v1.paramCountPerNet, 4175);

  const compact = serializeCompactPolicyV2(v1, { name: "Gen7Compact", author: "Test" });
  const bytes = Buffer.byteLength(JSON.stringify(compact), "utf8");
  assert.ok(bytes < 80 * 1024, `Expected compact 6-class policy < 80 KiB, got ${bytes}`);

  const roundtrip = compilePolicyBundle(compact);
  assert.equal(roundtrip.format, "v2");
  assert.equal(roundtrip.paramCountPerNet, 4175);

  // Verify quantization error is tiny (< 5e-4)
  const wA = v1.classes.keyboard.weights;
  const wB = roundtrip.classes.keyboard.weights;
  let maxErr = 0;
  for (let i = 0; i < wA.length; i++) {
    maxErr = Math.max(maxErr, Math.abs(wA[i] - wB[i]));
  }
  assert.ok(maxErr < 5e-4, `Quantization maxErr too large: ${maxErr}`);
});

test("supports 2-layer & 3-layer custom MLPs with tanh / relu / gelu activations", () => {
  const runner = new NeuralPolicyRunner();
  const obs = new Float32Array(OBS_DIM);
  for (let i = 0; i < OBS_DIM; i++) obs[i] = Math.sin(i * 0.37);

  for (const [hiddenDims, activation] of [
    [[64, 32], "relu"],
    [[64, 48, 24], "gelu"],
    [[32, 32], "tanh"],
  ] as const) {
    const weights = createRandomMlpWeights(1234, hiddenDims);
    const { b64, scale } = encodeWeightsInt16Base64(weights);
    const decoded = decodeWeightsInt16Base64(b64, scale, weights.length);
    assert.equal(decoded.length, weights.length);

    const compiled = compilePolicyBundle({
      format: POLICY_V2_FORMAT,
      name: `Test-${activation}`,
      obsDim: OBS_DIM,
      hiddenDims,
      actDim: ACT_DIM,
      activation,
      encoding: "int16_b64",
      scale,
      shared: b64,
    });
    const out = makeOut();
    runner.forward(compiled.classes.keyboard, obs, out);
    assert.ok(Number.isFinite(out.moveX) && Number.isFinite(out.aimX));
    assert.ok(Math.abs(Math.hypot(out.aimX, out.aimZ) - 1) < 1e-4);
  }
});

test("strictly rejects malformed / NaN / oversized / invalid-activation payloads", () => {
  assert.throws(() => compilePolicyBundle(null));
  assert.throws(() =>
    compilePolicyBundle({
      format: POLICY_V2_FORMAT,
      name: "TooDeep",
      obsDim: OBS_DIM,
      hiddenDims: [64, 64, 64, 64],
      actDim: ACT_DIM,
      activation: "tanh",
      encoding: "f32",
      shared: [],
    })
  );
  assert.throws(() =>
    compilePolicyBundle({
      format: POLICY_V2_FORMAT,
      name: "BadAct",
      obsDim: OBS_DIM,
      hiddenDims: [32],
      actDim: ACT_DIM,
      activation: "eval(alert(1))",
      encoding: "f32",
      shared: new Array(64 * 32 + 32 + 32 * 15 + 15).fill(0),
    })
  );
  const withNaN = new Array(64 * 16 + 16 + 16 * 15 + 15).fill(0);
  withNaN[10] = Number.NaN;
  assert.throws(() =>
    compilePolicyBundle({
      format: POLICY_V2_FORMAT,
      name: "HasNaN",
      obsDim: OBS_DIM,
      hiddenDims: [16],
      actDim: ACT_DIM,
      activation: "relu",
      encoding: "f32",
      shared: withNaN,
    })
  );
});

test("official 18-match deterministic benchmark is 100% reproducible", () => {
  const baseline = compilePolicyBundle(JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8")));
  const run1 = runOfficialBenchmarkSync(baseline, baseline);
  const run2 = runOfficialBenchmarkSync(baseline, baseline);
  assert.equal(run1.ratingScore, run2.ratingScore);
  assert.equal(run1.wins, run2.wins);
  assert.equal(run1.avgScore, run2.avgScore);
  assert.ok(run1.ratingScore > 400, `Baseline score unexpectedly low: ${run1.ratingScore}`);
});
