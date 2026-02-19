---
name: pipeline-overview
description: End-to-end workflow for the explainer video production pipeline
metadata:
  tags: pipeline, workflow, overview, commands
---

## File Flow

```
                  generate-music ──> public/music.mp3
                       |
script.json ──> generate-voiceover ──> public/voiceover.mp3
                                   ──> public/voiceover-timing.json
                                           |
script.json ──> sync-timing ───────────────┘──> video-config.json
                                                    |
                               remotion render <────┘──> out/video.mp4
```

## The Full Pipeline (Start to Finish)

### Step 1: Develop the Premise

Collaborate with Ryan on:
- **Topic** — What concept are we explaining?
- **Angle** — What's the surprising, contrarian, or provocative take?
- **Target length** — 30s short? 60s explainer?

### Step 2: Write the Script JSON

Create the script file at `./scripts/input/<slug>.script.json`. Use the proven template:

```json
{
  "title": "Video Title",
  "description": "Brief description",
  "voiceSettings": {
    "voiceId": "Vs1aGUxp6Uuqr3rdNl9v",
    "modelId": "eleven_multilingual_v2",
    "stability": 0.22,
    "similarityBoost": 0.85,
    "style": 0.45,
    "speed": 1.65
  },
  "audio": {
    "musicFile": "music.mp3",
    "musicVolume": 0.65,
    "musicDuckTo": 0.35
  },
  "scenes": [ ... ]
}
```

See [script-writing.md](./script-writing.md) for narrative structure and voiceover text guidelines.

### Step 2.5: 🛑 Creative Review Checkpoint

**This step is mandatory. Never skip it.**

After writing the script JSON, present it to the user for review before running the pipeline. This is the cheapest place to make changes — before burning API credits on voiceover and music generation.

**What to show:**
- The full script JSON (or a readable summary: scene-by-scene with templates, voiceover text, and visual content)
- Total scene count and estimated duration

**What to ask:**
1. "Here's the script. Want to make any edits before I run the pipeline?"
2. "Any special instructions or creative ideas? (e.g., different pacing, tone shifts, visual experiments, template swaps)"

**Wait for explicit approval** (e.g., "looks good", "ship it", "go ahead") before proceeding to Step 3. If the user requests changes, apply them and re-present.

### Step 3: Run the Pipeline

```bash
cd ~/Projects/explainer-video
npm run pipeline -- ./scripts/input/my-video.script.json
```

This runs three commands in sequence:
1. `generate-music` — Creates `public/music.mp3` via ElevenLabs Sound API
2. `generate-voiceover` — Creates `public/voiceover.mp3` + `public/voiceover-timing.json`
3. `sync-timing` — Creates `video-config.json` with accurate scene timings + word-level `wordTimings[]` for captions

### Step 4: Render

```bash
npx remotion render src/index.ts ExplainerVideo out/my-video.mp4 --props=./video-config.json
```

### Step 5: Review

```bash
open out/my-video.mp4
```

### Step 6: Iterate

Common adjustments after first render:
- **Voice too slow** → Bump `speed` by 0.1-0.15, re-run pipeline
- **Music not audible** → Increase `musicDuckTo` (see [audio-layering.md](./audio-layering.md))
- **Scene too short** → Add more voiceover text or adjust content
- **Wrong template** → Change `template` field in script JSON
- **Timing off** → Edit `video-config.json` directly for fine-tuning

After any script change, re-run: `npm run pipeline -- ./scripts/input/my-video.script.json`
After config-only changes: just re-render.

## One-Shot Pipeline Command

Music + voiceover + timing sync in one command:

```bash
npm run pipeline -- ./scripts/input/my-video.script.json
```

## All npm Scripts

| Script | Description |
|--------|-------------|
| `npm run pipeline -- <script.json>` | **Full pipeline**: music + voiceover + sync |
| `npm run generate-music` | Generate background music via ElevenLabs |
| `npm run generate-voiceover -- <script.json>` | Generate voiceover + timing data |
| `npm run sync-timing -- <script.json>` | Sync timing from voiceover data |
| `npm run create-config -- --title "..." --scenes N` | Scaffold a starter script JSON |
| `npm run studio` | Launch Remotion Studio for preview |
| `npm run render:props -- <config.json>` | Render with external config |

## Render Command (Full)

```bash
npx remotion render src/index.ts ExplainerVideo out/<name>.mp4 --props=./video-config.json
```

Renders to `out/` directory. Typical render time: 20-40 seconds for a 35-second video.
