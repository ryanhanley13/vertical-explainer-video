---
name: captions
description: Word-synced TikTok-style captions — architecture, timing formula, styling, and the global overlay approach
metadata:
  tags: captions, subtitles, word-sync, timing, karaoke, GlobalCaptions
---

## Caption System Overview

Every video gets automatic word-synced captions powered by ElevenLabs character-level timestamps. The captions render as a **global overlay** outside the `TransitionSeries`, ensuring zero gaps between voiceover and on-screen text.

### What It Looks Like

- **Floating words** — no background box, just text with text-shadow for readability
- **TikTok-style karaoke highlight** — active word in accent yellow (`#f8f024`), spoken words in white, upcoming words slightly transparent
- **Bottom-third positioning** — `top: 1380px` in the 1920px vertical frame
- **3-5 word chunks** — words grouped naturally, breaking on pauses >0.3s

## Architecture: Global Overlay (Critical)

**The captions render as a single `GlobalCaptions` component OUTSIDE of `TransitionSeries`.**

```tsx
// ExplainerVideo.tsx — simplified structure
<>
  <TransitionSeries>
    {scenes.map(scene => (
      <TransitionSeries.Sequence>
        <SceneRenderer scene={scene} theme={theme} />
        {/* NO captions here */}
      </TransitionSeries.Sequence>
    ))}
  </TransitionSeries>

  <AudioLayer audio={audio} />
  <GlobalCaptions allWordTimings={allWordTimings} theme={theme} />
  <LogoWatermark />
</>
```

### Why Global (Not Per-Scene)

Inside a `TransitionSeries.Sequence`, `useCurrentFrame()` returns the **local** frame (0 when that scene starts). But the voiceover `<Audio>` plays from **global** frame 0. This creates two problems:

1. **Gaps**: Words spoken during the cover card or during transitions can't be displayed because the caption-bearing scene hasn't started yet
2. **Drift**: TransitionSeries compresses the visual timeline via transition overlaps. Each overlap makes the visual timeline shorter than the audio timeline, causing progressive drift

The global overlay solves both. `useCurrentFrame()` at the top level returns the true global frame, and since `<Audio>` also uses global frame 0 as its reference:

```
audioTimeSec = globalFrame / fps
```

This matches the voiceover perfectly at every frame. Zero gaps. Zero drift.

### Word Timings Data Flow

```
ElevenLabs API → character timestamps → sync-timing.ts → word boundaries per scene
                                                         ↓
                                               video-config.json (wordTimings[] per scene)
                                                         ↓
                                          ExplainerVideo.tsx flatMaps all into one array
                                                         ↓
                                              GlobalCaptions renders using global frame
```

Each word timing has:
```typescript
{ word: string; startSec: number; endSec: number }
```

Times are **absolute audio seconds** from the start of the voiceover MP3.

## The Timing Formula

```typescript
// Inside GlobalCaptions (outside TransitionSeries)
const frame = useCurrentFrame();  // global frame
const audioTimeSec = frame / fps; // matches <Audio> exactly
```

**This is the correct and only formula.** Do NOT use `sceneStartSec + localFrame/fps` — that approach requires per-scene offsets and is fragile across transition overlaps.

### Why Previous Per-Scene Approaches Failed

| Approach | Problem |
|----------|---------|
| `scene.startSec + localFrame/fps` | `scene.startSec` is audio-timeline seconds, but `localFrame` lives on the compressed visual timeline. Progressive drift grows to ~3.5s by end of video. |
| Delayed `<Audio>` with `<Sequence from={N}>` | Only fixes the cover-card offset, doesn't address accumulated transition overlap drift. |
| `(absStartFrame + localFrame - offset) / fps` | Mathematically correct but overly complex. Broke when any parameter was wrong. |
| `computeAbsStartFrame(i)/fps + localFrame/fps` (per-scene) | Works for timing but still has gaps because words spoken before a scene starts can't be shown inside that scene's Sequence. |

**The global overlay approach is simplest and correct by construction.**

## Caption Styling

### Word Colors
| State | Color | Font Weight |
|-------|-------|-------------|
| **Active** (currently being spoken) | `theme.accentColor` (#f8f024 yellow) | 900 |
| **Spoken** (already said) | `#FFFFFF` white | 700 |
| **Upcoming** (not yet spoken) | `rgba(255, 255, 255, 0.85)` | 700 |

### Typography
- Font: Inter (same as all video text)
- Size: 52px
- Transform: UPPERCASE
- Letter spacing: 0.5px
- Text shadow: `0 2px 8px rgba(0,0,0,0.8), 0 0px 20px rgba(0,0,0,0.5)`

### Layout
- Position: absolute, `top: 1380px` (bottom-third of 1920px frame)
- Max width: 88% of viewport
- Centered with `display: flex; justifyContent: center`
- Words in an inline-flex row with `gap: 4px 12px`

### Animation
- **Entrance**: spring (damping 18, stiffness 140, mass 0.6) — gentle fade + 12px rise
- **Exit**: 8-frame linear fade-out
- Chunk transitions feel smooth, not jarring

## Word Chunking Logic

Words are grouped into display chunks of 3-5 words:

1. Start a new chunk
2. Add words until chunk has 5 words
3. After 3+ words, check for natural pauses (gap > 0.3s between consecutive words)
4. If pause found, break the chunk early

This creates natural reading groups that match the voiceover's rhythm.

## Negative Space Rule

**Motion graphics should occupy the upper 60% of the viewport.** The bottom 40% (below y=0 in centered coordinates, or below ~960px in viewport coordinates) is reserved as the caption zone. This ensures captions never overlap with important scene content.

When designing `custom-motion` scenes, keep all focal elements above `y: 50` in centered coordinates.

## Troubleshooting

**Captions not appearing** — Check that `wordTimings` arrays exist in `video-config.json`. If they're missing, re-run `npm run sync-timing` which generates them from `voiceover-timing.json`.

**Captions out of sync** — Verify `GlobalCaptions` uses `useCurrentFrame() / fps` (global frame). If someone moves captions back inside `TransitionSeries`, the drift will return.

**Gaps between caption chunks** — The 0.25s gap tolerance and 0.08s early-show buffer handle most pauses. If gaps are noticeable, the voiceover text may have unnatural pauses — fix in the script text, not in the caption code.

**Captions overlapping scene content** — Move scene elements upward. The bottom-third (below 1380px) belongs to captions.
