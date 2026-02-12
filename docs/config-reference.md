---
name: config-reference
description: Full VideoConfigSchema documentation with all fields, types, and production defaults
metadata:
  tags: config, schema, reference, zod, props
---

## Root: VideoConfigSchema

```typescript
{
  fps: number;            // Default: 30
  theme: Theme;
  scenes: SceneConfig[];  // Min 1 scene
  audio: AudioConfig;
}
```

## Theme

```typescript
{
  backgroundColor: string;  // Default: "#333333"
  accentColor: string;      // Default: "#f8f024" (yellow)
  textColor: string;        // Default: "#ffffff"
  mutedColor: string;       // Default: "#a1a1aa"
  highlightColor: string;   // Default: "#0616eb" (blue)
  fontFamily: string;       // Default: "Inter"
}
```

Colors use `zColor()` from `@remotion/zod-types` — renders as a color picker in Studio.

## AudioConfig

```typescript
{
  voiceover: {
    file: string;         // Default: "voiceover.mp3" (in public/)
    volume: number;       // 0-1, default: 1
    enabled: boolean;     // Default: false (auto-enabled when file exists)
  };
  music: {
    file: string;         // Default: "music.mp3" (in public/)
    volume: number;       // 0-1, default: 0.55 (production: 0.65)
    duckTo: number;       // 0-1, default: 0.30 (production: 0.35)
    loop: boolean;        // Default: true
    enabled: boolean;     // Default: false (auto-enabled when file exists)
  };
  enableSfx: boolean;    // Default: true
}
```

**IMPORTANT**: For short-form videos where VO runs continuously, `duckTo` is effectively the music volume for 95%+ of the video. Keep it at 0.30-0.40 to be audible.

## SceneConfig

```typescript
{
  id: string;                    // Unique scene identifier
  template: SceneTemplate;       // One of 16 template types
  content: SceneContent;         // Flat union of all template fields
  voiceoverText?: string;        // Narration text (used by pipeline)
  startSec: number;              // When this scene starts (seconds)
  endSec: number;                // When this scene ends (seconds)
  transition: TransitionType;    // Default: "fade"
  transitionDurationFrames: number; // Default: 15 (production: 5-6)
  soundEffects: SoundEffect[];   // Default: []
}
```

## SceneContent (Flat Union)

Each template reads only the fields it needs. All fields are optional.

### Text Fields

| Field | Type | Used By |
|-------|------|---------|
| `heading` | `string` | title, bullets, steps, comparison, subheads, bar-chart, stat, radial-reveal |
| `title` | `string` | title, bullets, cta, particle-burst, morph-shapes, radial-reveal, image-reveal |
| `subtitle` | `string` | title, particle-burst, morph-shapes, image-reveal |
| `icon` | `IconType` | title, bullets (per-item), steps, cta, divider |

**IconType**: `"circle"`, `"diamond"`, `"line"`, `"arrow-right"`, `"check"`, `"dots"`

### Bullets Template

| Field | Type |
|-------|------|
| `bullets` | `Array<{ text: string; icon?: IconType }>` |

### Steps Template

| Field | Type |
|-------|------|
| `steps` | `Array<{ num: string; label: string }>` |

### Quote Template

| Field | Type |
|-------|------|
| `quoteText` | `string` |
| `quoteAttribution` | `string` |

### Subheads Template

| Field | Type |
|-------|------|
| `subheads` | `Array<{ heading: string; description: string }>` |

### CTA Template

| Field | Type |
|-------|------|
| `buttonText` | `string` |

### Stat Template

| Field | Type |
|-------|------|
| `statValue` | `number` (counts up to this) |
| `statSuffix` | `string` (e.g. `"%"`, `"x"`, `"+"`) |
| `statLabel` | `string` |

### Comparison Template

| Field | Type |
|-------|------|
| `leftColumn` | `{ label: string; items: string[]; color?: string }` |
| `rightColumn` | `{ label: string; items: string[]; color?: string }` |
| `vsLabel` | `string` (default: `"vs"`) |

### Bar Chart Template

| Field | Type |
|-------|------|
| `bars` | `Array<{ label: string; value: number; color?: string }>` |
| `chartTitle` | `string` |

### Motion Graphics Fields

| Field | Type | Default |
|-------|------|---------|
| `particleCount` | `number` | 40 |
| `seed` | `number` | 42 |

### Image Reveal Fields

| Field | Type |
|-------|------|
| `imageSrc` | `string` (path in public/ or URL) |
| `revealDirection` | `"left"`, `"right"`, `"up"`, `"down"`, `"scale"` |

## SoundEffect

```typescript
{
  file: string;         // Filename in public/sfx/
  frameOffset: number;  // Frames from scene start
  volume: number;       // 0-1, default: 0.8
}
```

## TransitionType

`"fade"`, `"slide-left"`, `"slide-right"`, `"slide-up"`, `"slide-down"`, `"wipe"`, `"none"`

## SceneTemplate (All 16)

`"title"`, `"bullets"`, `"steps"`, `"quote"`, `"subheads"`, `"cta"`, `"stat"`, `"comparison"`, `"bar-chart"`, `"particle-burst"`, `"geometric-flow"`, `"morph-shapes"`, `"radial-reveal"`, `"image-reveal"`, `"divider"`, `"blank"`
