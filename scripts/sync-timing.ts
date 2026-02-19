/**
 * sync-timing.ts
 *
 * Reads a VideoScript JSON + voiceover-timing.json, and produces a complete
 * Remotion-compatible VideoConfig JSON with accurate startSec/endSec per scene.
 *
 * Usage:
 *   npm run sync-timing -- ./scripts/input/my-video.script.json [--output ./video-config.json]
 */

import "dotenv/config";
import * as fs from "node:fs";
import * as path from "node:path";
import type { VideoScript, VoiceoverTimingData } from "./types";

// ── Config ──

const PUBLIC_DIR = path.resolve(__dirname, "../public");
const TIMING_FILE = path.join(PUBLIC_DIR, "voiceover-timing.json");
const DEFAULT_OUTPUT = path.resolve("video-config.json");

// Default duration for scenes without voiceover text (seconds)
const DEFAULT_SCENE_DURATION = 3.0;
// Duration for "cover" scenes (no voiceover, typically the opening hook)
const COVER_SCENE_DURATION = 2.5;
// Minimum scene duration (seconds)
const MIN_SCENE_DURATION = 1.5;
// Extra padding added to the LAST scene so audio doesn't clip at the end
const TAIL_PADDING_SEC = 1.5;

// Default theme values
const DEFAULT_THEME = {
  backgroundColor: "#333333",
  accentColor: "#f8f024",
  textColor: "#ffffff",
  mutedColor: "#a1a1aa",
  highlightColor: "#0616eb",
  fontFamily: "Inter",
};

// ── Parse CLI args ──

function parseArgs(): { scriptPath: string; outputPath: string } {
  const args = process.argv.slice(2);
  let scriptPath = "";
  let outputPath = DEFAULT_OUTPUT;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--output") {
      outputPath = path.resolve(args[++i] || DEFAULT_OUTPUT);
    } else if (!args[i].startsWith("--")) {
      scriptPath = args[i];
    }
  }

  if (!scriptPath) {
    console.error(`❌ Usage: npm run sync-timing -- <script.json> [--output <config.json>]`);
    process.exit(1);
  }

  return { scriptPath: path.resolve(scriptPath), outputPath };
}

// ── Load Files ──

function loadScript(scriptPath: string): VideoScript {
  if (!fs.existsSync(scriptPath)) {
    console.error(`❌ Script file not found: ${scriptPath}`);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(scriptPath, "utf-8"));
}

function loadTiming(): VoiceoverTimingData | null {
  if (!fs.existsSync(TIMING_FILE)) {
    console.warn(`⚠️  Timing file not found: ${TIMING_FILE}`);
    console.warn(`   Run 'npm run generate-voiceover' first, or timing will use estimates.\n`);
    return null;
  }
  return JSON.parse(fs.readFileSync(TIMING_FILE, "utf-8"));
}

// ── Build VideoConfig ──

interface SceneTiming {
  startSec: number;
  endSec: number;
}

function computeSceneTimings(
  script: VideoScript,
  timing: VoiceoverTimingData | null
): Map<string, SceneTiming> {
  const timings = new Map<string, SceneTiming>();

  if (timing && timing.sceneBoundaries.length > 0) {
    // Use ElevenLabs timing data
    let lastEndSec = 0;
    const totalScenes = script.scenes.length;

    for (let idx = 0; idx < totalScenes; idx++) {
      const scene = script.scenes[idx];
      const isLastScene = idx === totalScenes - 1;
      const boundary = timing.sceneBoundaries.find((b) => b.sceneId === scene.id);

      if (boundary && boundary.startSec >= 0 && boundary.endSec >= 0) {
        // Valid timing from ElevenLabs
        const startSec = boundary.startSec;
        let endSec = Math.max(boundary.endSec, startSec + MIN_SCENE_DURATION);

        // Add tail padding to last scene so audio doesn't clip
        if (isLastScene) {
          endSec += TAIL_PADDING_SEC;
        }

        timings.set(scene.id, { startSec, endSec });
        lastEndSec = endSec;
      } else {
        // No voiceover for this scene — place it after the previous scene
        const startSec = lastEndSec;
        // Cover scenes (first scene, no voiceover) get a shorter duration
        const isCoverScene = idx === 0 && !scene.voiceoverText?.trim();
        const duration = isCoverScene ? COVER_SCENE_DURATION : DEFAULT_SCENE_DURATION;
        let endSec = startSec + duration;

        if (isLastScene) {
          endSec += TAIL_PADDING_SEC;
        }

        timings.set(scene.id, { startSec, endSec });
        lastEndSec = endSec;
      }
    }
  } else {
    // No timing data — estimate based on text length
    console.log(`   Using estimated timing (no alignment data available)`);
    let currentSec = 0;

    for (let i = 0; i < script.scenes.length; i++) {
      const scene = script.scenes[i];
      const text = scene.voiceoverText?.trim() || "";
      // Rough estimate: ~150 words per minute = ~2.5 words per second
      // Average word length ~5 chars, so ~12.5 chars per second
      const charRate = 12.5;
      const isCoverScene = i === 0 && !text;
      const estimatedDuration = text.length > 0
        ? Math.max(MIN_SCENE_DURATION, text.length / charRate)
        : isCoverScene ? COVER_SCENE_DURATION : DEFAULT_SCENE_DURATION;

      timings.set(scene.id, {
        startSec: currentSec,
        endSec: currentSec + estimatedDuration,
      });

      currentSec += estimatedDuration;
    }
  }

  return timings;
}

// ── Compute word-level timings from character alignment ──

interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

function computeWordTimings(
  timing: VoiceoverTimingData | null,
  script: VideoScript
): Map<string, WordTiming[]> {
  const wordTimingsMap = new Map<string, WordTiming[]>();

  if (!timing || !timing.alignment || timing.alignment.characters.length === 0) {
    return wordTimingsMap;
  }

  const { characters, character_start_times_seconds, character_end_times_seconds } = timing.alignment;

  for (const boundary of timing.sceneBoundaries) {
    if (boundary.startSec < 0) continue;

    const scene = script.scenes.find((s) => s.id === boundary.sceneId);
    if (!scene || !scene.voiceoverText?.trim()) continue;

    const words: WordTiming[] = [];
    const startIdx = Math.min(boundary.textStartIndex, characters.length - 1);
    const endIdx = Math.min(boundary.textEndIndex, characters.length);

    let wordStartIdx = -1;
    let wordChars: string[] = [];

    for (let i = startIdx; i < endIdx && i < characters.length; i++) {
      const ch = characters[i];

      if (ch === " " || ch === "\n" || ch === "\t") {
        if (wordChars.length > 0 && wordStartIdx >= 0) {
          const word = wordChars.join("");
          if (word.replace(/[^a-zA-Z0-9]/g, "").length > 0) {
            words.push({
              word,
              startSec: Math.round(character_start_times_seconds[wordStartIdx] * 1000) / 1000,
              endSec: Math.round(character_end_times_seconds[i - 1] * 1000) / 1000,
            });
          }
        }
        wordChars = [];
        wordStartIdx = -1;
      } else {
        if (wordStartIdx < 0) wordStartIdx = i;
        wordChars.push(ch);
      }
    }

    // Last word
    if (wordChars.length > 0 && wordStartIdx >= 0) {
      const word = wordChars.join("");
      if (word.replace(/[^a-zA-Z0-9]/g, "").length > 0) {
        words.push({
          word,
          startSec: Math.round(character_start_times_seconds[wordStartIdx] * 1000) / 1000,
          endSec: Math.round(character_end_times_seconds[Math.min(wordStartIdx + wordChars.length - 1, characters.length - 1)] * 1000) / 1000,
        });
      }
    }

    if (words.length > 0) {
      wordTimingsMap.set(boundary.sceneId, words);
    }
  }

  return wordTimingsMap;
}

function buildVideoConfig(script: VideoScript, timings: Map<string, SceneTiming>, wordTimings?: Map<string, WordTiming[]>): Record<string, unknown> {
  const theme = {
    ...DEFAULT_THEME,
    ...script.theme,
  };

  const musicFileName = script.audio?.musicFile ?? "music.mp3";
  const hasMusicFile = !!script.audio?.musicFile && fs.existsSync(path.join(PUBLIC_DIR, musicFileName));
  const voiceoverExists = fs.existsSync(path.join(PUBLIC_DIR, "voiceover.mp3"));

  if (script.audio?.musicFile && !hasMusicFile) {
    console.warn(`⚠️  Music file not found: public/${musicFileName} — music will be disabled.`);
    console.warn(`   Drop an MP3 into public/ and re-run sync-timing to enable music.\n`);
  }

  const config = {
    fps: 30,
    theme,
    audio: {
      voiceover: {
        file: "voiceover.mp3",
        volume: 1,
        enabled: voiceoverExists,
      },
      music: {
        file: script.audio?.musicFile ?? "music.mp3",
        volume: script.audio?.musicVolume ?? 0.55,
        duckTo: script.audio?.musicDuckTo ?? 0.30,
        loop: true,
        enabled: hasMusicFile,
      },
      enableSfx: true,
    },
    scenes: script.scenes.map((scene) => {
      const timing = timings.get(scene.id)!;
      const sceneWordTimings = wordTimings?.get(scene.id);

      return {
        id: scene.id,
        template: scene.template,
        content: scene.content,
        voiceoverText: scene.voiceoverText || undefined,
        startSec: timing.startSec,
        endSec: timing.endSec,
        ...(sceneWordTimings && sceneWordTimings.length > 0 ? { wordTimings: sceneWordTimings } : {}),
        transition: scene.transition ?? "fade",
        transitionDurationFrames: scene.transitionDurationFrames ?? 15,
        soundEffects: scene.soundEffects ?? [],
      };
    }),
  };

  return config;
}

// ── Main ──

function main() {
  const { scriptPath, outputPath } = parseArgs();

  console.log(`\n🔄 Syncing timing for video config`);
  console.log(`   Script: ${scriptPath}`);
  console.log(`   Output: ${outputPath}`);

  const script = loadScript(scriptPath);
  const timing = loadTiming();

  console.log(`   Scenes: ${script.scenes.length}`);

  if (timing) {
    console.log(`   Timing source: ElevenLabs alignment data`);
    console.log(`   Total audio: ${timing.totalDurationSec.toFixed(2)}s`);
  }

  // Compute scene timings
  const sceneTimings = computeSceneTimings(script, timing);

  // Compute word-level timings for captions
  const wordTimings = computeWordTimings(timing, script);
  if (wordTimings.size > 0) {
    console.log(`   Word timings: ${wordTimings.size} scenes with caption data`);
  }

  // Build config
  const config = buildVideoConfig(script, sceneTimings, wordTimings);

  // Write output
  fs.writeFileSync(outputPath, JSON.stringify(config, null, 2), "utf-8");

  // Print summary
  console.log(`\n📋 Video Config Summary:`);
  console.log(`${"─".repeat(60)}`);
  console.log(`${"Scene".padEnd(30)} ${"Template".padEnd(15)} ${"Start".padEnd(8)} ${"End".padEnd(8)} Dur`);
  console.log(`${"─".repeat(60)}`);

  let totalDuration = 0;
  for (const scene of script.scenes) {
    const t = sceneTimings.get(scene.id)!;
    const dur = t.endSec - t.startSec;
    totalDuration = Math.max(totalDuration, t.endSec);

    console.log(
      `${scene.id.padEnd(30)} ${scene.template.padEnd(15)} ${t.startSec.toFixed(2).padEnd(8)} ${t.endSec.toFixed(2).padEnd(8)} ${dur.toFixed(2)}s`
    );
  }

  console.log(`${"─".repeat(60)}`);
  console.log(`Total video duration: ~${totalDuration.toFixed(2)}s`);

  console.log(`\n✅ Config saved: ${outputPath}`);
  console.log(`\n🎬 Next steps:`);
  console.log(`   Preview:  npm run studio`);
  console.log(`   Render:   npm run render:props -- ${outputPath}`);
  console.log(``);
}

main();
