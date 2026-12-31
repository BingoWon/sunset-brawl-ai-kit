// Official 18-Match Deterministic Benchmark Schedule (`bd-bench-v1`)
// 1:1 identical to the in-game JoYiHub Model Workshop evaluator & local anti-cheat verifier!

import type { ArenaMapId } from "./config/arenaMaps";
import type { BrawlerClassId } from "./config/brawlerClasses";
import { runHeadlessMatch } from "./sim/BrawlSimCore";
import { NeuralPolicyRunner, type CompiledPolicyBundle } from "./sim/NeuralPolicy";

export const MODEL_BENCHMARK_ID = "bd-bench-v1";

export interface BenchmarkMatchSpec {
  readonly seed: number;
  readonly mapId: ArenaMapId;
  readonly candidateClass: BrawlerClassId;
  readonly opponentClasses: readonly [BrawlerClassId, BrawlerClassId, BrawlerClassId];
}

export const BENCHMARK_SCHEDULE: readonly BenchmarkMatchSpec[] = [
  { seed: 20260101, mapId: "sunset_octagon", candidateClass: "keyboard", opponentClasses: ["plunger", "sonic", "frost"] },
  { seed: 20260102, mapId: "sunset_octagon", candidateClass: "sonic", opponentClasses: ["hammer", "mech", "keyboard"] },
  { seed: 20260103, mapId: "sunset_octagon", candidateClass: "plunger", opponentClasses: ["frost", "keyboard", "hammer"] },
  { seed: 20260104, mapId: "sunset_octagon", candidateClass: "frost", opponentClasses: ["mech", "plunger", "sonic"] },
  { seed: 20260105, mapId: "sunset_octagon", candidateClass: "hammer", opponentClasses: ["keyboard", "frost", "mech"] },
  { seed: 20260106, mapId: "sunset_octagon", candidateClass: "mech", opponentClasses: ["sonic", "hammer", "plunger"] },
  { seed: 20260201, mapId: "pirate_seesaw", candidateClass: "keyboard", opponentClasses: ["hammer", "frost", "mech"] },
  { seed: 20260202, mapId: "pirate_seesaw", candidateClass: "sonic", opponentClasses: ["plunger", "keyboard", "hammer"] },
  { seed: 20260203, mapId: "pirate_seesaw", candidateClass: "plunger", opponentClasses: ["mech", "sonic", "frost"] },
  { seed: 20260204, mapId: "pirate_seesaw", candidateClass: "frost", opponentClasses: ["keyboard", "hammer", "plunger"] },
  { seed: 20260205, mapId: "pirate_seesaw", candidateClass: "hammer", opponentClasses: ["sonic", "mech", "keyboard"] },
  { seed: 20260206, mapId: "pirate_seesaw", candidateClass: "mech", opponentClasses: ["plunger", "frost", "sonic"] },
  { seed: 20260301, mapId: "open_world_island", candidateClass: "keyboard", opponentClasses: ["sonic", "plunger", "hammer"] },
  { seed: 20260302, mapId: "open_world_island", candidateClass: "sonic", opponentClasses: ["frost", "mech", "plunger"] },
  { seed: 20260303, mapId: "open_world_island", candidateClass: "plunger", opponentClasses: ["keyboard", "hammer", "mech"] },
  { seed: 20260304, mapId: "open_world_island", candidateClass: "frost", opponentClasses: ["sonic", "keyboard", "hammer"] },
  { seed: 20260305, mapId: "open_world_island", candidateClass: "hammer", opponentClasses: ["plunger", "frost", "sonic"] },
  { seed: 20260306, mapId: "open_world_island", candidateClass: "mech", opponentClasses: ["keyboard", "sonic", "frost"] },
];

export interface BenchmarkSummary {
  readonly benchmarkId: string;
  readonly ratingScore: number;
  readonly matches: number;
  readonly wins: number;
  readonly winRatePct: number;
  readonly avgRank: number;
  readonly avgScore: number;
  readonly avgKos: number;
  readonly mapWinRates: Record<string, number>;
  readonly elapsedMs: number;
}

export function runOfficialBenchmarkSync(
  candidate: CompiledPolicyBundle,
  baseline: CompiledPolicyBundle
): BenchmarkSummary {
  const runner = new NeuralPolicyRunner();
  const t0 = performance.now();
  let wins = 0;
  let rankSum = 0;
  let scoreSum = 0;
  let kosSum = 0;
  const mapWins: Record<string, number> = {};
  const mapPlayed: Record<string, number> = {};

  for (const spec of BENCHMARK_SCHEDULE) {
    const classes: [BrawlerClassId, BrawlerClassId, BrawlerClassId, BrawlerClassId] = [
      spec.candidateClass,
      spec.opponentClasses[0],
      spec.opponentClasses[1],
      spec.opponentClasses[2],
    ];
    const res = runHeadlessMatch({
      seed: spec.seed,
      mapId: spec.mapId,
      classes,
      policies: [
        candidate.classes[classes[0]],
        baseline.classes[classes[1]],
        baseline.classes[classes[2]],
        baseline.classes[classes[3]],
      ],
      runner,
      exploreNoise: 0,
    });
    const f0 = res.fighters[0];
    if (f0.won) {
      wins += 1;
      mapWins[spec.mapId] = (mapWins[spec.mapId] ?? 0) + 1;
    }
    mapPlayed[spec.mapId] = (mapPlayed[spec.mapId] ?? 0) + 1;
    rankSum += f0.rank;
    scoreSum += f0.score;
    kosSum += f0.kos;
  }

  const total = BENCHMARK_SCHEDULE.length;
  const winRate = wins / total;
  const avgRank = rankSum / total;
  const avgScore = scoreSum / total;
  const avgKos = kosSum / total;
  const rankScore = Math.max(0, Math.min(1, (4 - avgRank) / 3));
  const ratingScore = Math.max(1, Math.round(winRate * 900 + rankScore * 450 + avgScore * 0.45 + avgKos * 75));

  const mapWinRates: Record<string, number> = {};
  for (const [mid, cnt] of Object.entries(mapPlayed)) {
    mapWinRates[mid] = Math.round(((mapWins[mid] ?? 0) / Math.max(1, cnt)) * 100);
  }

  return {
    benchmarkId: MODEL_BENCHMARK_ID,
    ratingScore,
    matches: total,
    wins,
    winRatePct: Math.round(winRate * 100),
    avgRank: Number(avgRank.toFixed(2)),
    avgScore: Math.round(avgScore),
    avgKos: Number(avgKos.toFixed(2)),
    mapWinRates,
    elapsedMs: Math.round(performance.now() - t0),
  };
}
