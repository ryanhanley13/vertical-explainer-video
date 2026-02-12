/**
 * generate-music.ts
 *
 * Generates background music using ElevenLabs Sound Generation API.
 * Creates a looping ambient track suitable for explainer video backgrounds.
 *
 * Usage:
 *   npm run generate-music
 *   npm run generate-music -- --prompt "dark cinematic ambient pulse"
 *   npm run generate-music -- --duration 22
 */

import "dotenv/config";
import * as fs from "node:fs";
import * as path from "node:path";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

// ── Config ──

const PUBLIC_DIR = path.resolve(__dirname, "../public");
const MUSIC_FILE = path.join(PUBLIC_DIR, "music.mp3");

// Default prompt tuned for explainer video backgrounds
const DEFAULT_PROMPT =
  "Dark cinematic ambient electronic music, deep bass pulse, minimal and modern, tension building, motivational undertone, no vocals, loop-friendly";
const DEFAULT_DURATION = 30; // seconds (max 30)
const DEFAULT_PROMPT_INFLUENCE = 0.5; // 0-1, how strictly to follow the prompt

// ── Parse CLI args ──

function parseArgs(): { prompt: string; duration: number; influence: number } {
  const args = process.argv.slice(2);
  let prompt = DEFAULT_PROMPT;
  let duration = DEFAULT_DURATION;
  let influence = DEFAULT_PROMPT_INFLUENCE;

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--prompt":
        prompt = args[++i] || DEFAULT_PROMPT;
        break;
      case "--duration":
        duration = Math.min(30, Math.max(1, parseInt(args[++i], 10) || DEFAULT_DURATION));
        break;
      case "--influence":
        influence = Math.min(1, Math.max(0, parseFloat(args[++i]) || DEFAULT_PROMPT_INFLUENCE));
        break;
    }
  }

  return { prompt, duration, influence };
}

// ── Main ──

async function main() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey || apiKey === "your_api_key_here") {
    console.error(`❌ ELEVENLABS_API_KEY not set.`);
    process.exit(1);
  }

  const { prompt, duration, influence } = parseArgs();

  console.log(`\n🎵 Generating background music`);
  console.log(`   Prompt:    "${prompt}"`);
  console.log(`   Duration:  ${duration}s`);
  console.log(`   Influence: ${influence}`);
  console.log(`   Output:    ${MUSIC_FILE}`);

  const client = new ElevenLabsClient({ apiKey });

  console.log(`\n⏳ Calling ElevenLabs Sound Generation API...\n`);

  try {
    // SDK uses camelCase for parameter names
    const response = await client.textToSoundEffects.convert({
      text: prompt,
      // @ts-expect-error — SDK accepts camelCase durationSeconds
      durationSeconds: duration,
      prompt_influence: influence,
    });

    // Response is a ReadableStream — collect all chunks
    const chunks: Buffer[] = [];
    for await (const chunk of response) {
      chunks.push(Buffer.from(chunk));
    }

    const audioBuffer = Buffer.concat(chunks);

    if (audioBuffer.length === 0) {
      console.error(`❌ No audio data received from API.`);
      process.exit(1);
    }

    // Ensure public dir exists
    if (!fs.existsSync(PUBLIC_DIR)) {
      fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    }

    fs.writeFileSync(MUSIC_FILE, audioBuffer);
    console.log(`✅ Music saved: ${MUSIC_FILE} (${(audioBuffer.length / 1024).toFixed(1)} KB)`);
    console.log(`\n🎬 Next: Re-run sync-timing to enable music in the video config.`);
    console.log(`   npm run sync-timing -- ./scripts/input/<your-script>.json\n`);
  } catch (error: any) {
    console.error(`❌ ElevenLabs Sound Generation error:`);
    if (error.statusCode) {
      console.error(`   Status: ${error.statusCode}`);
    }
    if (error.message) {
      console.error(`   Message: ${error.message}`);
    }
    if (error.body) {
      console.error(`   Body: ${JSON.stringify(error.body)}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`❌ Unexpected error:`, err);
  process.exit(1);
});
