---
name: rendering
description: Render commands, output formats, and the iteration workflow
metadata:
  tags: render, studio, preview, output, export
---

## Render Command

```bash
cd ~/Projects/explainer-video
npx remotion render src/index.ts ExplainerVideo out/my-video.mp4 --props=./video-config.json
```

**Typical render time**: 20-40 seconds for a 35-second video.

### Output Specs

- Resolution: 1080x1920 (9:16 vertical)
- Frame rate: 30fps
- Codec: H.264 (MP4)
- Audio: AAC embedded

### Open After Render

```bash
open out/my-video.mp4
```

## Studio Preview (Optional)

```bash
npm run studio
```

Opens Remotion Studio at `localhost:3000`. Useful for:
- Scrubbing through the timeline frame-by-frame
- Editing props in the sidebar
- Testing audio playback
- But **not required** — most iteration is faster with render + review

## Alternative Formats

```bash
# WebM
npx remotion render src/index.ts ExplainerVideo out/video.webm --codec=vp8 --props=./video-config.json

# ProRes (for editing)
npx remotion render src/index.ts ExplainerVideo out/video.mov --codec=prores --props=./video-config.json

# Test first 30 frames only
npx remotion render src/index.ts ExplainerVideo out/test.mp4 --frames=0-30 --props=./video-config.json
```

## The Iteration Loop

The typical production cycle:

1. **Write/edit script JSON** — adjust voiceover text, templates, content
2. **Run pipeline** — `npm run pipeline -- ./scripts/input/my-video.script.json`
3. **Render** — `npx remotion render src/index.ts ExplainerVideo out/my-video.mp4 --props=./video-config.json`
4. **Review** — `open out/my-video.mp4`
5. **Adjust** — common tweaks:
   - Voice too slow → bump `speed` by 0.1-0.15
   - Music inaudible → raise `musicDuckTo`
   - Scene too short → add more VO text
   - Wrong vibe → change template or transition
6. **Repeat** from step 2

**Key insight**: The script JSON is the single source of truth. Always edit that, then re-run the pipeline. Don't manually edit `video-config.json` except for fine-tuning timing.

## Troubleshooting

**Render fails with "composition not found"** — The composition ID must be `ExplainerVideo` (case-sensitive).

**Black screen in Studio** — Check browser console. Common cause: missing audio file referenced in config.

**Audio not playing in Studio** — Click the volume icon to unmute.

**Music not audible in render** — Check `duckTo` value. For short-form videos, VO runs wall-to-wall so `duckTo` IS the effective music volume. Use 0.30-0.40.

**Slow renders** — Motion graphics scenes (particles, geometric flow) are render-intensive. Reduce `particleCount` for faster test renders.
