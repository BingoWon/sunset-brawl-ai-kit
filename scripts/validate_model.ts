// Validates any Sunset Brawl AI model JSON (v1 or v2) and optionally compacts it to `int16_b64` v2!
// Usage:
//   pnpm validate ./my_model.json
//   pnpm validate ./my_model.json --compact ./my_model.compact.json --name "MyChamp"

import fs from "node:fs";
import path from "node:path";
import {
  MAX_POLICY_JSON_BYTES,
  compilePolicyBundle,
  serializeCompactPolicyV2,
} from "../src/sim/NeuralPolicy";

function main(): void {
  const args = process.argv.slice(2);
  const inputPath = args[0];
  if (!inputPath) {
    console.error("Usage: pnpm validate <model.json> [--compact <out.json>] [--name <title>] [--author <name>]");
    process.exit(1);
  }
  const absIn = path.resolve(inputPath);
  const rawText = fs.readFileSync(absIn, "utf8");
  const parsed = JSON.parse(rawText);
  const compiled = compilePolicyBundle(parsed);

  const compactIdx = args.indexOf("--compact");
  const nameIdx = args.indexOf("--name");
  const authorIdx = args.indexOf("--author");
  const compactPayload = serializeCompactPolicyV2(compiled, {
    name: nameIdx >= 0 ? args[nameIdx + 1] : undefined,
    author: authorIdx >= 0 ? args[authorIdx + 1] : undefined,
  });
  const compactJson = JSON.stringify(compactPayload);
  const compactBytes = Buffer.byteLength(compactJson, "utf8");

  console.log("Model Validation: PASS");
  console.log(`  Name:            ${compiled.name}`);
  console.log(`  Format:          ${compiled.format}`);
  console.log(`  Architecture:    ${compiled.archLabel}`);
  console.log(`  Class Layout:    ${compiled.sharedAcrossClasses ? "Shared across 6 classes" : "6 per-class networks"}`);
  console.log(`  Params / Net:    ${compiled.paramCountPerNet.toLocaleString()}`);
  console.log(`  Unique Params:   ${compiled.totalUniqueParams.toLocaleString()}`);
  console.log(`  Raw Size:        ${(Buffer.byteLength(rawText, "utf8") / 1024).toFixed(1)} KiB`);
  console.log(
    `  Compact v2 Size: ${(compactBytes / 1024).toFixed(1)} KiB / ${(MAX_POLICY_JSON_BYTES / 1024).toFixed(0)} KiB (${compactBytes <= MAX_POLICY_JSON_BYTES ? "OK for JoYiHub UGC" : "TOO LARGE"})`
  );

  if (compactBytes > MAX_POLICY_JSON_BYTES) {
    process.exit(2);
  }

  if (compactIdx >= 0 && args[compactIdx + 1]) {
    const outPath = path.resolve(args[compactIdx + 1]);
    fs.writeFileSync(outPath, compactJson, "utf8");
    console.log(`  Wrote compact v2 model -> ${outPath}`);
  }
}

main();
