---
name: script-writing
description: How to write video scripts with scene breakdowns, pacing, and the VideoScript JSON format
metadata:
  tags: script, writing, narrative, structure, pacing, voice-settings
---

## Script Structure

Every explainer video follows this narrative arc:

1. **Cover** (2-2.5s) — Scroll-stopping text on screen, NO voiceover. First thing viewers see.
2. **Hook** (3-5s) — Bold claim or provocative question that hooks the viewer
3. **Problem** (5-8s) — Describe the pain point the audience relates to
4. **Evidence/Tension** (5-10s) — Deepen the problem with specifics, data, or examples
5. **Shift** (2-3s) — Pivot to the solution with a transitional beat
6. **Solution** (5-8s) — Present the answer, backed with data or process
7. **CTA** (3-5s) — Tell them what to do next
8. **Sign-off** (2-3s) — **ALWAYS** end with "This is the way."

For a 30-40s short: cover + 6-7 narrated scenes + signoff.
For a 60s video: cover + 8-10 narrated scenes + signoff.

### Mandatory Elements

**Cover scene** (first scene, no voiceover — the scroll-stopper):
```json
{
  "id": "cover",
  "template": "title",
  "content": { "icon": "diamond", "title": "STOP.", "subtitle": "Self-esteem is lying to you." },
  "transition": "none",
  "transitionDurationFrames": 0,
  "soundEffects": []
}
```

**Sign-off scene** (always the last scene):
```json
{
  "id": "signoff",
  "template": "title",
  "voiceoverText": "This is the way.",
  "content": { "title": "This is the way." },
  "transition": "fade",
  "transitionDurationFrames": 8
}
```

## Writing Voiceover Text

- **Conversational tone** — Write how people talk, not how they read
- **Short sentences** — 8-15 words max, one idea per sentence
- **Punchy fragments** — Use em dashes for rhythm: "You try — you fail — you learn."
- **Read it aloud** — If it sounds awkward spoken, rewrite it
- **No filler** — Every word earns its spot. Cut "basically", "actually", "really"

### Prosody & Inflection (Punctuation Only)

**CRITICAL: Do NOT use `<break>` SSML tags. They make TTS sound robotic and stilted.** Rely entirely on punctuation:

| Technique | Example | Effect |
|-----------|---------|--------|
| **Em dash** `—` | `"Self-esteem — is a trap."` | Dramatic pause before key word |
| **Ellipsis** `...` | `"A lost deal... a failed project..."` | Trailing, contemplative tone |
| **Question mark** | `"But self-confidence?"` | Rising inflection |
| **Comma** | `"Suddenly, you're questioning everything."` | Natural breathing pause |
| **Short fragments** | `"You try — you fail — you learn."` | Rhythmic, punchy delivery |
| **Period** | End of sentence | Full stop, natural pause |

## Dialed-In Voice Settings (Ryan Hanley Clone)

Production-tested settings — use these as the starting point for every video:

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

**Why these values:**
- `stability: 0.22` — Low = highly expressive, natural emotional range
- `style: 0.45` — Strong personality without over-the-top exaggeration
- `similarityBoost: 0.85` — Tight voice match to the clone
- `speed: 1.65` — Fast, punchy delivery for short-form (30-40s videos)
- `modelId: eleven_multilingual_v2` — Best quality model for voice clones

**Speed guide:**
| Speed | Feel | Best For |
|-------|------|----------|
| 1.0 | Too slow — sounds like a lecture | Never |
| 1.35 | **Conversational, natural flow** | **60s videos** (proven in production) |
| 1.45 | Good energy, slightly fast | 45s videos |
| 1.65 | Punchy, high-energy | **30-40s shorts** (proven in production) |
| 1.8+ | May sound rushed/robotic | Avoid |

> **Lesson learned**: For 60s videos with ~140 words, speed 1.35 produces the best natural conversational flow. Speed 1.45 was too fast for the longer format — it sounded choppy and lost its breathing room.

## Complete Script JSON Template

```json
{
  "title": "Video Title Here",
  "description": "Brief description of the video premise",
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
  "scenes": [
    {
      "id": "cover",
      "template": "title",
      "content": { "icon": "diamond", "title": "HEADLINE.", "subtitle": "Subtext here." },
      "transition": "none",
      "transitionDurationFrames": 0,
      "soundEffects": []
    },
    {
      "id": "hook",
      "template": "title",
      "voiceoverText": "Opening hook narration here.",
      "content": { "icon": "diamond", "title": "Hook Title." },
      "transition": "fade",
      "transitionDurationFrames": 6,
      "soundEffects": []
    },
    {
      "id": "signoff",
      "template": "title",
      "voiceoverText": "This is the way.",
      "content": { "title": "This is the way." },
      "transition": "fade",
      "transitionDurationFrames": 8,
      "soundEffects": []
    }
  ]
}
```

### Content vs Voiceover Text

`voiceoverText` = what gets spoken. `content` = what shows on screen. They complement each other:

```json
{
  "voiceoverText": "Every rep builds evidence. And evidence can't be shaken.",
  "content": { "statValue": 100, "statSuffix": "%", "statLabel": "Earned" }
}
```

Narrator says the full sentence. Screen shows "100%" animated big.

## Pre-Pipeline Review Checkpoint

**After writing the script, always pause and present it to the user before running the pipeline.** This is baked into the workflow — see [pipeline-overview.md](./pipeline-overview.md) Step 2.5.

Show the script (or a clean scene-by-scene summary) and ask:
1. Any edits to the voiceover text, templates, or visual content?
2. Any special instructions or creative ideas before we generate?

Never proceed to `npm run pipeline` without explicit user approval. Changes here are free — changes after voiceover generation cost API credits and time.

## Pacing Guidelines

| Video Length | Scenes (+ cover + signoff) | VO Words | Speed | Target Duration |
|-------------|---------------------------|----------|-------|-----------------|
| 30s short | 4-5 | 60-80 | 1.65 | 30-35s |
| 45s short | 6-7 | 100-130 | 1.45 | 38-45s |
| 60s video | 8-10 | 130-150 | 1.35 | 50-60s |

**Word count sweet spots by format:**
- **30s shorts**: 60-80 words. Every word earns its spot. Tight, punchy, no breathing room.
- **60s videos**: 130-150 words. Allow natural conversational flow. Don't over-cut — if it loses its rhythm when read aloud, it's too tight.

> **Lesson learned**: Cutting a 60s script too aggressively (~90 words) makes it sound choppy and loses conversational flow. The sweet spot for 60s videos is ~140 words at speed 1.35 — enough to breathe without dragging.

At speed=1.65, expect ~250 WPM throughput. At speed=1.35, expect ~200 WPM.
