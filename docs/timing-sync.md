---
name: timing-sync
description: How voiceover timestamps map to scene boundaries and timing adjustments
metadata:
  tags: timing, sync, timestamps, alignment, scenes
---

## Running Timing Sync

```bash
cd ~/Projects/explainer-video
npm run sync-timing -- ./scripts/input/my-video.script.json [--output ./video-config.json]
```

### What It Does

1. Reads your script JSON + `public/voiceover-timing.json`
2. Maps each scene to its timing boundary from ElevenLabs character timestamps
3. Builds a complete `VideoConfig` JSON with `startSec`/`endSec` per scene
4. Auto-detects `public/music.mp3` and enables music if present
5. Writes `video-config.json` (ready for rendering)

## How Scene Boundaries Work

The `generate-voiceover` script concatenates all scene texts into one narration:

```
"High self-esteem — is a trap." + ". " + "Self-esteem? It's a story..." + ". " + ...
```

ElevenLabs returns character-level timestamps. The generator maps character index ranges back to each scene:

```
Scene "hook":    chars 0-70   → startSec: 0.00, endSec: 5.05
Scene "problem": chars 72-134 → startSec: 4.93, endSec: 10.12
```

Padding: -0.1s before, +0.3s after each scene.

## Special Scene Types

### Cover Scene (No Voiceover)

The first scene with no `voiceoverText` gets a fixed **2.5 second** duration. It's placed before the voiceover starts (at time 0). This is the scroll-stopping text that viewers see before narration begins.

### Last Scene (Tail Padding)

The final scene gets **+1.5 seconds** padding so the audio doesn't clip at the end. This gives breathing room for the sign-off to land.

## How Timing Affects the Video

`startSec`/`endSec` drives three things:

1. **Scene duration** — `(endSec - startSec) * fps` = frames for that scene
2. **Total video length** — computed from all scene durations minus transition overlaps
3. **Music ducking** — `MusicTrack` reads timing to duck music during voiceover

## Manual Timing Adjustments

After generating the config, fine-tune `startSec`/`endSec` directly in `video-config.json`:

```json
{
  "id": "hook",
  "startSec": 0,
  "endSec": 5.5
}
```

**Common adjustments:**
- Add 0.5-1s to `endSec` for scenes with complex animations
- Increase `endSec` on CTA scene to let the button linger
- For standalone motion graphics scenes, 2-3s is enough

## Estimated Timing (No ElevenLabs)

If you run `sync-timing` before generating voiceover, it estimates from text length:
- ~12.5 characters per second (~150 WPM)
- Minimum 1.5s per scene
- Cover scene: 2.5s fixed

This lets you preview structure before committing to an API call.

## Re-syncing

Re-running `sync-timing` overwrites `video-config.json`. The script JSON is the source of truth — edit that, not the config.

After editing the script JSON, re-run the full pipeline:
```bash
npm run pipeline -- ./scripts/input/my-video.script.json
```
