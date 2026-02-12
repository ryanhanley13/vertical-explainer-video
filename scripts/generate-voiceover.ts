/**
 * generate-voiceover.ts
 *
 * Takes a VideoScript JSON, calls ElevenLabs convertWithTimestamps,
 * and saves:
 *   - public/voiceover.mp3  (the audio file)
 *   - public/voiceover-timing.json  (character-level timing + scene boundaries)
 *
 * Usage:
 *   npm run generate-voiceover -- ./scripts/input/my-video.script.json
 */

import "dotenv/config";
import * as fs from "node:fs";
import * as path from "node:path";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import type { VideoScript, VoiceoverTimingData, SceneBoundary } from "./types";

// ── Config ──

const PUBLIC_DIR = path.resolve(__dirname, "../public");
const VOICEOVER_FILE = path.join(PUBLIC_DIR, "voiceover.mp3");
const TIMING_FILE = path.join(PUBLIC_DIR, "voiceover-timing.json");

// Padding for scene boundaries (seconds)
const PRE_PADDING = 0.1; // Scene visual appears slightly before narration
const POST_PADDING = 0.3; // Scene visual lingers after narration ends

// Scene separator for concatenation (period creates natural TTS pause)
const SCENE_SEPARATOR = ". ";

// ── Load & Validate Script ──

function loadScript(scriptPath: string): VideoScript {
  if (!fs.existsSync(scriptPath)) {
    console.error(`❌ Script file not found: ${scriptPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(scriptPath, "utf-8");
  let script: VideoScript;

  try {
    script = JSON.parse(raw);
  } catch {
    console.error(`❌ Invalid JSON in script file: ${scriptPath}`);
    process.exit(1);
  }

  // Basic validation
  if (!script.voiceSettings?.voiceId || script.voiceSettings.voiceId === "YOUR_VOICE_ID_HERE") {
    console.error(`❌ Missing or placeholder voiceId in voiceSettings.`);
    console.error(`   Set a valid ElevenLabs voice ID in your script JSON.`);
    process.exit(1);
  }

  if (!script.scenes || script.scenes.length === 0) {
    console.error(`❌ Script has no scenes.`);
    process.exit(1);
  }

  const scenesWithText = script.scenes.filter((s) => s.voiceoverText?.trim());
  if (scenesWithText.length === 0) {
    console.error(`❌ No scenes have voiceoverText.`);
    process.exit(1);
  }

  return script;
}

// ── Concatenate Scene Texts ──

interface SceneRange {
  sceneId: string;
  startIdx: number;
  endIdx: number;
  hasText: boolean;
}

function concatenateSceneTexts(script: VideoScript): {
  fullText: string;
  sceneRanges: SceneRange[];
} {
  let fullText = "";
  const sceneRanges: SceneRange[] = [];

  for (let i = 0; i < script.scenes.length; i++) {
    const scene = script.scenes[i];
    const text = scene.voiceoverText?.trim() || "";

    if (!text) {
      // Scene with no voiceover — mark as no-text
      sceneRanges.push({
        sceneId: scene.id,
        startIdx: fullText.length,
        endIdx: fullText.length,
        hasText: false,
      });
      continue;
    }

    const startIdx = fullText.length;
    fullText += text;
    const endIdx = fullText.length;

    sceneRanges.push({
      sceneId: scene.id,
      startIdx,
      endIdx,
      hasText: true,
    });

    // Add separator between scenes (not after the last one with text)
    const remainingScenes = script.scenes.slice(i + 1);
    const hasMoreText = remainingScenes.some((s) => s.voiceoverText?.trim());
    if (hasMoreText) {
      fullText += SCENE_SEPARATOR;
    }
  }

  return { fullText, sceneRanges };
}

// ── Map Character Timestamps to Scene Boundaries ──

function computeSceneBoundaries(
  sceneRanges: SceneRange[],
  alignment: VoiceoverTimingData["alignment"],
  totalDuration: number
): SceneBoundary[] {
  const boundaries: SceneBoundary[] = [];
  const { characters, character_start_times_seconds, character_end_times_seconds } = alignment;

  // ElevenLabs may normalize text (contractions, numbers), so the returned
  // characters array may not exactly match our input. We use a best-effort
  // approach: map our character index ranges to the alignment array.
  // The alignment array length corresponds to the returned characters, which
  // should closely match the input text length.

  for (const range of sceneRanges) {
    if (!range.hasText) {
      // No-text scenes get boundary assigned later by sync-timing
      boundaries.push({
        sceneId: range.sceneId,
        textStartIndex: range.startIdx,
        textEndIndex: range.endIdx,
        startSec: -1, // Sentinel: will be filled by sync-timing
        endSec: -1,
      });
      continue;
    }

    // Clamp indices to alignment array bounds
    const startCharIdx = Math.min(range.startIdx, characters.length - 1);
    const endCharIdx = Math.min(range.endIdx - 1, characters.length - 1);

    if (startCharIdx < 0 || endCharIdx < 0) {
      console.warn(`⚠️  Could not map timing for scene "${range.sceneId}" — empty alignment`);
      boundaries.push({
        sceneId: range.sceneId,
        textStartIndex: range.startIdx,
        textEndIndex: range.endIdx,
        startSec: -1,
        endSec: -1,
      });
      continue;
    }

    const rawStart = character_start_times_seconds[startCharIdx];
    const rawEnd = character_end_times_seconds[endCharIdx];

    // Apply padding, clamped to valid range
    const startSec = Math.max(0, rawStart - PRE_PADDING);
    const endSec = Math.min(totalDuration, rawEnd + POST_PADDING);

    boundaries.push({
      sceneId: range.sceneId,
      textStartIndex: range.startIdx,
      textEndIndex: range.endIdx,
      startSec: Math.round(startSec * 1000) / 1000, // Round to ms precision
      endSec: Math.round(endSec * 1000) / 1000,
    });
  }

  return boundaries;
}

// ── Main ──

async function main() {
  // Validate API key
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey || apiKey === "your_api_key_here") {
    console.error(`❌ ELEVENLABS_API_KEY not set or still placeholder.`);
    console.error(`   Add your key to .env: ELEVENLABS_API_KEY=sk_...`);
    process.exit(1);
  }

  // Load script
  const scriptPath = process.argv[2];
  if (!scriptPath) {
    console.error(`❌ Usage: npm run generate-voiceover -- <script.json>`);
    process.exit(1);
  }

  const resolvedPath = path.resolve(scriptPath);
  const script = loadScript(resolvedPath);

  console.log(`\n🎙️  Generating voiceover for: "${script.title}"`);
  console.log(`   Scenes: ${script.scenes.length}`);

  // Concatenate texts
  const { fullText, sceneRanges } = concatenateSceneTexts(script);
  const textScenes = sceneRanges.filter((r) => r.hasText);

  console.log(`   Narrated scenes: ${textScenes.length}`);
  console.log(`   Total characters: ${fullText.length}`);

  if (fullText.length > 5000) {
    console.warn(`\n⚠️  Text is ${fullText.length} chars (limit ~5000 for non-streaming).`);
    console.warn(`   If the API call fails, try shortening voiceover text.\n`);
  }

  // Call ElevenLabs
  const client = new ElevenLabsClient({ apiKey });
  const { voiceId, modelId, stability, similarityBoost, style, speed } = script.voiceSettings;

  console.log(`\n   Voice ID: ${voiceId}`);
  console.log(`   Model:    ${modelId}`);
  console.log(`   Settings: stability=${stability} similarity=${similarityBoost} style=${style} speed=${speed}`);
  console.log(`\n⏳ Calling ElevenLabs API (convertWithTimestamps)...\n`);

  let response: any;
  try {
    response = await client.textToSpeech.convertWithTimestamps(voiceId, {
      text: fullText,
      model_id: modelId,
      output_format: "mp3_44100_128",
      voice_settings: {
        stability,
        similarity_boost: similarityBoost,
        style,
        use_speaker_boost: true,
      },
      enable_ssml_parsing: true,
    });
  } catch (error: any) {
    console.error(`❌ ElevenLabs API error:`);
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

  // Save audio — SDK returns camelCase: audioBase64, not audio_base64
  const audioBase64 = response.audioBase64 || response.audio_base64;
  if (!audioBase64) {
    console.error(`❌ No audio data in response. Keys: ${Object.keys(response).join(", ")}`);
    process.exit(1);
  }

  const audioBuffer = Buffer.from(audioBase64, "base64");
  fs.writeFileSync(VOICEOVER_FILE, audioBuffer);
  console.log(`✅ Audio saved: ${VOICEOVER_FILE} (${(audioBuffer.length / 1024).toFixed(1)} KB)`);

  // Process alignment data — SDK returns camelCase property names
  const rawAlignment = response.alignment;
  if (!rawAlignment) {
    console.warn(`⚠️  No alignment data in response — timing sync will use estimates.`);

    const timingData: VoiceoverTimingData = {
      generatedAt: new Date().toISOString(),
      totalDurationSec: 0,
      alignment: {
        characters: [],
        character_start_times_seconds: [],
        character_end_times_seconds: [],
      },
      sceneBoundaries: sceneRanges.map((r) => ({
        sceneId: r.sceneId,
        textStartIndex: r.startIdx,
        textEndIndex: r.endIdx,
        startSec: -1,
        endSec: -1,
      })),
    };

    fs.writeFileSync(TIMING_FILE, JSON.stringify(timingData, null, 2), "utf-8");
    console.log(`⚠️  Timing file saved with empty alignment: ${TIMING_FILE}`);
    return;
  }

  // Normalize SDK camelCase to our snake_case format
  const alignment: VoiceoverTimingData["alignment"] = {
    characters: rawAlignment.characters || rawAlignment.characters,
    character_start_times_seconds:
      rawAlignment.characterStartTimesSeconds || rawAlignment.character_start_times_seconds || [],
    character_end_times_seconds:
      rawAlignment.characterEndTimesSeconds || rawAlignment.character_end_times_seconds || [],
  };

  // Compute total duration from the last character's end time
  const endTimes = alignment.character_end_times_seconds;
  const totalDurationSec = endTimes.length > 0 ? endTimes[endTimes.length - 1] + POST_PADDING : 0;

  console.log(`\n📊 Alignment data:`);
  console.log(`   Characters in alignment: ${alignment.characters.length}`);
  console.log(`   Total audio duration: ${totalDurationSec.toFixed(2)}s`);

  // Check for mismatch
  if (Math.abs(alignment.characters.length - fullText.length) > 10) {
    console.warn(
      `\n⚠️  Character count mismatch: input=${fullText.length}, alignment=${alignment.characters.length}`
    );
    console.warn(`   This can happen when ElevenLabs normalizes text (contractions, numbers).`);
    console.warn(`   Scene boundaries will use best-effort mapping.\n`);
  }

  // Compute scene boundaries
  const sceneBoundaries = computeSceneBoundaries(sceneRanges, alignment, totalDurationSec);

  // Normalize the optional normalizedAlignment too
  const rawNorm = response.normalizedAlignment || response.normalized_alignment;

  // Build timing data
  const timingData: VoiceoverTimingData = {
    generatedAt: new Date().toISOString(),
    totalDurationSec,
    alignment,
    normalizedAlignment: rawNorm
      ? {
          characters: rawNorm.characters,
          character_start_times_seconds:
            rawNorm.characterStartTimesSeconds || rawNorm.character_start_times_seconds || [],
          character_end_times_seconds:
            rawNorm.characterEndTimesSeconds || rawNorm.character_end_times_seconds || [],
        }
      : undefined,
    sceneBoundaries,
  };

  fs.writeFileSync(TIMING_FILE, JSON.stringify(timingData, null, 2), "utf-8");
  console.log(`✅ Timing saved: ${TIMING_FILE}`);

  // Print scene timing summary
  console.log(`\n📋 Scene Timing Summary:`);
  console.log(`${"─".repeat(60)}`);
  console.log(`${"Scene".padEnd(25)} ${"Start".padEnd(10)} ${"End".padEnd(10)} Duration`);
  console.log(`${"─".repeat(60)}`);

  for (const boundary of sceneBoundaries) {
    if (boundary.startSec < 0) {
      console.log(`${boundary.sceneId.padEnd(25)} ${"—".padEnd(10)} ${"—".padEnd(10)} (no text)`);
    } else {
      const duration = boundary.endSec - boundary.startSec;
      console.log(
        `${boundary.sceneId.padEnd(25)} ${boundary.startSec.toFixed(2).padEnd(10)} ${boundary.endSec.toFixed(2).padEnd(10)} ${duration.toFixed(2)}s`
      );
    }
  }

  console.log(`${"─".repeat(60)}`);
  console.log(`Total: ${totalDurationSec.toFixed(2)}s\n`);
  console.log(`🎬 Next: npm run sync-timing -- ${scriptPath}\n`);
}

main().catch((err) => {
  console.error(`❌ Unexpected error:`, err);
  process.exit(1);
});
