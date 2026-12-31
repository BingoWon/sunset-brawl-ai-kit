// Runs the EXACT official 18-match deterministic benchmark (`bd-bench-v1`) locally against Gen 7 Champion!
// Usage: pnpm bench ./my_model.json

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runOfficialBenchmarkSync } from "../src/benchmark";
import { compilePolicyBundle } from "../src/sim/NeuralPolicy";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASELINE_PATH = path.resolve(__dirname, "../baseline/gen7_champion.json");

function main(): void {
  const modelPath = process.argv[2] || BASELINE_PATH;
  const candidateRaw = JSON.parse(fs.readFileSync(path.resolve(modelPath), "utf8"));
  const baselineRaw = JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8"));

  const candidate = compilePolicyBundle(candidateRaw);
  const baseline = compilePolicyBundle(baselineRaw);

  console.log(`Benchmarking "${candidate.name}" [${candidate.archLabel}] against Official Gen 7 Champion...`);
  const summary = runOfficialBenchmarkSync(candidate, baseline);

  console.log(JSON.stringify(summary, null, 2));
  console.log(
    `\nOfficial Rating Score (Slot 5 Leaderboard): ${summary.ratingScore} | Wins: ${summary.wins}/${summary.matches} (${summary.winRatePct}%) | Avg Rank: #${summary.avgRank} | Avg KOs: ${summary.avgKos}`
  );
}

main();
