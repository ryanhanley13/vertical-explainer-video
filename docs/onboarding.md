---
name: onboarding
description: Step-by-step setup guide for new users — brand configuration, voice cloning, environment setup, and first video walkthrough
metadata:
  tags: onboarding, setup, getting-started, brand, voice, new-user
---

# New User Onboarding

Welcome to the Explainer Video Pipeline. This guide walks you through everything you need to configure before your first video. The pipeline generates professional short-form explainer videos (9:16 vertical) using AI voiceover, auto-generated music, and programmatic motion graphics.

---

## Step 1: Environment Setup

### Prerequisites

| Requirement | Why |
|-------------|-----|
| **Node.js 18+** | Runtime for Remotion and all pipeline scripts |
| **ffmpeg & ffprobe** | Video encoding (Remotion needs these) |
| **ElevenLabs API key** | Voice synthesis and music generation |

### Install Dependencies

```bash
# Clone the project
git clone <your-repo-url> explainer-video
cd explainer-video

# Install Node packages
npm install

# Create .env file with your ElevenLabs API key
echo "ELEVENLABS_API_KEY=your_key_here" > .env
```

Get your ElevenLabs API key at: https://elevenlabs.io/app/settings/api-keys

### Verify Installation

```bash
# Check Remotion works
npx remotion studio
```

This should open a browser window with the Remotion Studio preview.

---

## Step 2: Brand Configuration

Your brand identity is defined in the script JSON file. Every video starts from a script, and the script contains your theme, voice settings, and audio config.

### Define Your Theme

Edit these colors to match your brand:

```json
"theme": {
  "backgroundColor": "#333333",
  "accentColor": "#f8f024",
  "textColor": "#ffffff",
  "mutedColor": "#a1a1aa",
  "highlightColor": "#0616eb",
  "fontFamily": "Inter"
}
```

| Field | What It Controls | Tips |
|-------|-----------------|------|
| `backgroundColor` | Every scene background | Dark works best for short-form |
| `accentColor` | Headings, icons, motion graphics, glows | Your primary brand color |
| `textColor` | Main headlines | White or near-white for dark backgrounds |
| `mutedColor` | Subtitles, secondary text | 50-60% gray works well |
| `highlightColor` | Special emphasis moments | Use sparingly |
| `fontFamily` | All text (from Google Fonts) | Inter, Manrope, Space Grotesk are great choices |

The theme is set once in `video-config.json` and inherited by every scene.

### Add Your Logo

Place your logo file in the `public/` directory:

```bash
cp /path/to/your/logo.png public/logo.png
```

The logo appears as a persistent watermark at the bottom of every frame. To adjust:
- **Size**: Edit `LogoWatermark.tsx` → `width` prop (default: 260px)
- **Opacity**: Edit `ExplainerVideo.tsx` → `<LogoWatermark opacity={0.45} />`
- **Position**: The watermark is fixed at the bottom center

### Set Your Sign-Off

Every video should end with your signature phrase. Set this in the final scene of every script:

```json
{
  "id": "signoff",
  "template": "title",
  "voiceoverText": "Your sign-off phrase here.",
  "content": {
    "title": "Your sign-off phrase here."
  },
  "transition": "fade",
  "transitionDurationFrames": 8
}
```

---

## Step 3: Voice Setup

The pipeline uses ElevenLabs for AI voiceover. You have two options:

### Option A: Use a Stock Voice

ElevenLabs has dozens of stock voices. Browse them at https://elevenlabs.io/voice-library

Find a voice you like and copy its Voice ID from the voice settings page. Use it in your script:

```json
"voiceSettings": {
  "voiceId": "paste-voice-id-here",
  "modelId": "eleven_multilingual_v2",
  "stability": 0.35,
  "similarityBoost": 0.75,
  "style": 0.30,
  "speed": 1.4
}
```

### Option B: Clone Your Own Voice (Recommended)

For authentic personal brand content, clone your own voice:

1. Go to https://elevenlabs.io/voice-lab
2. Click "Add Generative or Cloned Voice" → "Instant Voice Clone"
3. Upload 1-3 minutes of clean audio (podcast clips, voice memos, etc.)
4. Name it and save
5. Copy the Voice ID from the voice settings

### Voice Parameter Tuning Guide

| Parameter | Range | What It Does | Starting Point |
|-----------|-------|-------------|----------------|
| `stability` | 0.0–1.0 | Lower = more expressive, Higher = more consistent | **0.22** for energy, 0.50 for calm |
| `similarityBoost` | 0.0–1.0 | How closely it matches the original voice | **0.85** (high fidelity) |
| `style` | 0.0–1.0 | Expressiveness and emotional range | **0.45** for punchy content |
| `speed` | 0.5–2.0 | Playback speed multiplier | **1.4** for conversational, **1.65** for high-energy |

### Speed Tuning Tips

- **1.0–1.2**: Slow, deliberate (educational, meditation)
- **1.3–1.5**: Conversational pace (podcasts, talking head)
- **1.5–1.7**: Punchy and energetic (short-form, social media) ← recommended for most explainer content
- **1.7+**: Fast, urgent (countdown content, hype)

### What Makes Voice Sound Robotic

- ❌ `stability` above 0.6 — kills natural rhythm
- ❌ `<break>` SSML tags — ElevenLabs handles pauses poorly with these
- ✅ Use punctuation for pacing: periods, em dashes, ellipses
- ✅ Keep `similarityBoost` above 0.7 for voice fidelity

---

## Step 4: Audio & Music

### Background Music

Music is auto-generated using the ElevenLabs Sound Generation API. The pipeline handles this automatically — just include your audio preferences in the script:

```json
"audio": {
  "musicFile": "music.mp3",
  "musicVolume": 0.65,
  "musicDuckTo": 0.35
}
```

### Critical Volume Calibration

In short-form video, voiceover runs **wall-to-wall** — there are no silent gaps between scenes. This means the `musicDuckTo` value is effectively the music volume for 95%+ of the video.

| Parameter | What It Does | Recommended |
|-----------|-------------|-------------|
| `musicVolume` | Base volume when no VO is playing | **0.55–0.65** |
| `musicDuckTo` | Volume during voiceover (which is almost always) | **0.30–0.40** |

If your music sounds inaudible, the `duckTo` value is too low. If the music competes with the voice, it's too high.

---

## Step 5: Your First Video

### Write a Script

Create a new JSON file in `scripts/input/`:

```json
{
  "title": "Your Video Title",
  "description": "Brief description of the video concept",
  "voiceSettings": {
    "voiceId": "your-voice-id",
    "modelId": "eleven_multilingual_v2",
    "stability": 0.22,
    "similarityBoost": 0.85,
    "style": 0.45,
    "speed": 1.5
  },
  "audio": {
    "musicFile": "music.mp3",
    "musicVolume": 0.65,
    "musicDuckTo": 0.35
  },
  "scenes": [
    {
      "id": "cover",
      "template": "title",
      "content": {
        "icon": "diamond",
        "title": "Your Hook Here",
        "subtitle": "Supporting text"
      },
      "transition": "none",
      "transitionDurationFrames": 0
    },
    {
      "id": "hook",
      "template": "particle-burst",
      "voiceoverText": "Your opening line that grabs attention.",
      "content": {
        "title": "Key Phrase",
        "particleCount": 60,
        "seed": 42
      },
      "transition": "fade",
      "transitionDurationFrames": 6
    }
  ]
}
```

See [script-writing.md](script-writing.md) for the full narrative arc structure and all available templates.

### Run the Pipeline

```bash
# Generate music + voiceover + sync timing (one command)
npm run pipeline -- ./scripts/input/your-video.script.json
```

### Render

```bash
npx remotion render src/index.ts ExplainerVideo out/your-video.mp4 --props=./video-config.json
```

### Review

```bash
open out/your-video.mp4
```

### Iterate

Not happy with something? Common adjustments:

| Issue | Fix |
|-------|-----|
| Voice too slow/fast | Adjust `speed` in voiceSettings, re-run pipeline |
| Music too quiet | Increase `musicDuckTo` (e.g., 0.35 → 0.45) |
| Script too long | Cut words, tighten phrasing — aim for 30-45s total |
| Motion graphics feel wrong | Change scene `template` values in the script |
| Want different transitions | Change `transition` and `transitionDurationFrames` per scene |

---

## Quick Reference: File Structure

```
explainer-video/
├── .env                           # ELEVENLABS_API_KEY
├── package.json                   # npm scripts (pipeline, render)
├── video-config.json              # Generated by pipeline (Remotion reads this)
├── scripts/
│   ├── input/                     # Your script JSON files go here
│   ├── pipeline-runner.ts         # Orchestrates the full pipeline
│   ├── generate-music.ts          # Auto music via ElevenLabs
│   ├── generate-voiceover.ts      # VO generation with timestamps
│   └── sync-timing.ts             # Maps timestamps to scene boundaries
├── public/
│   ├── logo.png                   # Your brand logo
│   ├── voiceover.mp3              # Generated by pipeline
│   └── music.mp3                  # Generated by pipeline
├── src/
│   ├── index.ts                   # Remotion entry point
│   ├── ExplainerVideo.tsx         # Main composition
│   └── components/scenes/         # All 16 scene templates
└── out/                           # Rendered videos land here
```

---

## Next Steps

Once you've rendered your first video:

1. Read [scene-mapping.md](scene-mapping.md) to learn which template works best for each narrative beat
2. Read [template-gallery.md](template-gallery.md) for all 16 templates with descriptions
3. Read [visual-polish.md](visual-polish.md) for the "Action Forward" motion graphics style guide
4. Read [audio-layering.md](audio-layering.md) for advanced music/VO calibration
