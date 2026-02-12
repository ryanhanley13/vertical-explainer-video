/**
 * pipeline-runner.ts
 *
 * Runs the full video production pipeline in sequence:
 *   1. Generate background music (ElevenLabs Sound API)
 *   2. Generate voiceover with timestamps (ElevenLabs TTS)
 *   3. Sync timing to produce video-config.json
 *
 * Usage:
 *   npm run pipeline -- ./scripts/input/my-video.script.json
 */

import { execSync } from "node:child_process";
import * as path from "node:path";

const args = process.argv.slice(2);
const scriptPath = args.find((a) => !a.startsWith("--"));

if (!scriptPath) {
  console.error(
    `❌ Usage: npm run pipeline -- <script.json>\n\n   Example: npm run pipeline -- ./scripts/input/my-video.script.json`
  );
  process.exit(1);
}

const resolvedPath = path.resolve(scriptPath);

const steps = [
  { label: "🎵 Step 1/3: Generate Music", cmd: `tsx scripts/generate-music.ts` },
  { label: "🎙️  Step 2/3: Generate Voiceover", cmd: `tsx scripts/generate-voiceover.ts "${resolvedPath}"` },
  { label: "🔄 Step 3/3: Sync Timing", cmd: `tsx scripts/sync-timing.ts "${resolvedPath}"` },
];

console.log(`\n🚀 Running full pipeline for: ${scriptPath}\n`);

for (const step of steps) {
  console.log(`\n${"═".repeat(60)}`);
  console.log(step.label);
  console.log(`${"═".repeat(60)}\n`);

  try {
    execSync(step.cmd, { stdio: "inherit", cwd: process.cwd() });
  } catch (err) {
    console.error(`\n❌ Pipeline failed at: ${step.label}`);
    process.exit(1);
  }
}

console.log(`\n${"═".repeat(60)}`);
console.log(`✅ Pipeline complete!`);
console.log(`${"═".repeat(60)}`);
console.log(`\n🎬 Next: Render the video`);
console.log(`   npx remotion render src/index.ts ExplainerVideo out/video.mp4 --props=./video-config.json\n`);
