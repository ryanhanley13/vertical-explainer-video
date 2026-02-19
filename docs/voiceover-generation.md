---
name: voiceover-generation
description: ElevenLabs integration for AI voiceover generation with timestamps
metadata:
  tags: voiceover, elevenlabs, tts, audio, generation, timestamps
---

## Running the Generator

```bash
cd ~/Projects/explainer-video
npm run generate-voiceover -- ./scripts/input/my-video.script.json
```

### What It Does

1. Concatenates all scene `voiceoverText` values into one narration (period separators for natural pauses)
2. Calls ElevenLabs `convertWithTimestamps` — single API call for natural prosody
3. Saves `public/voiceover.mp3` (the audio file)
4. Saves `public/voiceover-timing.json` (character-level timestamps + scene boundaries)

### Output

The timing JSON includes:
- Raw character-level timestamps from ElevenLabs
- Pre-computed scene boundaries: `{ sceneId, startSec, endSec }` for each scene
- Padding applied: -0.1s before narration starts, +0.3s after it ends

## Prerequisites

ElevenLabs API key in `~/Projects/explainer-video/.env`:
```
ELEVENLABS_API_KEY=sk_your_key_here
```

## Ryan Hanley Voice Clone (Default)

The production voice is Ryan's custom clone:

```json
{
  "voiceId": "Vs1aGUxp6Uuqr3rdNl9v",
  "modelId": "eleven_multilingual_v2",
  "stability": 0.22,
  "similarityBoost": 0.85,
  "style": 0.45,
  "speed": 1.65
}
```

**Model**: Always use `eleven_multilingual_v2` for voice clones. It produces the most natural, expressive output.

## Voice Settings Deep Dive

| Setting | Range | Effect | Production Value |
|---------|-------|--------|-----------------|
| `stability` | 0-1 | Low = expressive/varied, High = monotonous/stable | **0.22** |
| `similarityBoost` | 0-1 | Low = creative, High = tight voice match | **0.85** |
| `style` | 0-1 | Personality exaggeration amount | **0.45** |
| `speed` | 0.5-2.0 | Playback speed multiplier | **1.65** |

### Speed Tuning

Speed varies by video length. Production-proven values:

| Format | Speed | Why |
|--------|-------|-----|
| 30s shorts | **1.65** | Punchy, high-energy, no wasted time |
| 60s videos | **1.35** | Natural conversational flow with room to breathe |

Speed progression through production testing:
- 1.0 → too slow, sounds like a lecture
- 1.15 → still drags
- 1.35 → **conversational sweet spot for 60s videos**
- 1.45 → good energy for 45s videos
- 1.65 → **punchy sweet spot for 30s shorts**
- 1.8+ → sounds rushed/robotic, avoid

If the voiceover sounds slow after listening, bump speed by 0.1-0.15 and regenerate.

### What Makes Voice Sound Robotic

**DO NOT:**
- Use `<break>` SSML tags — they create unnatural, mechanical pauses
- Set stability above 0.5 — produces monotone delivery
- Set style below 0.2 — removes personality
- Use speed below 1.2 for short-form — sounds like a lecture

**DO:**
- Use punctuation for pacing (em dashes, ellipses, commas)
- Keep stability low (0.2-0.3) for expressiveness
- Keep style moderate (0.4-0.5) for personality
- Target 1.5-1.7 speed for short-form energy

## Alternative Voices

If using a different voice for a specific video:

| Voice | ID | Style |
|-------|-----|-------|
| Rachel | `21m00Tcm4TlvDq8ikWAM` | Calm, professional female |
| Adam | `pNInz6obpgDQGcFmaJgB` | Warm, authoritative male |
| Antoni | `ErXwobaYiN019PkySvjV` | Friendly, conversational male |

Browse all: https://elevenlabs.io/voice-library

## Troubleshooting

**Voice sounds robotic** — Remove ALL `<break>` tags. Lower stability (try 0.20-0.25). Raise style (try 0.40-0.50). Use punctuation only for pacing.

**Voice too slow** — Bump speed by 0.10-0.15 increments. Current sweet spot is 1.65 for short-form.

**"ELEVENLABS_API_KEY not set"** — Check `.env` file exists at project root.

**API 429 error** — Rate limit. Wait 60 seconds and retry.

**Character count warning** — The API supports ~5000 characters per call. For longer scripts, the generator handles text normalization mismatches.

## Regenerating

Re-running overwrites both `voiceover.mp3` and `voiceover-timing.json`. The pipeline is idempotent — safe to re-run as many times as needed during iteration.
