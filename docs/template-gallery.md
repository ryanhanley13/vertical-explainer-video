---
name: template-gallery
description: All 20 scene templates with descriptions, content fields, and production recommendations
metadata:
  tags: templates, gallery, scenes, visual, reference
---

## Text-Focused Templates

### `title`
**Visual**: Centered layout — optional animated icon, large headline, smaller subtitle. Icon springs in, text reveals with snappy bounce.
**Required**: `title`
**Optional**: `heading` (accent label above), `subtitle`, `icon`
**Best for**: Hooks, covers, pivots, sign-off
**Production note**: Cover scene uses `"none"` transition, signoff uses `"fade"` with 8-frame duration.

### `bullets`
**Visual**: Heading at top, bullet items stagger in one-by-one with fade + slide. Each bullet can have an icon.
**Required**: `title`, `bullets[]`
**Optional**: `heading`, per-bullet `icon`
**Best for**: Problem lists, feature lists, evidence
**Duration**: 4-5s minimum (1s per bullet)

### `steps`
**Visual**: Heading at top, numbered steps stagger in. Each step has a number badge and label.
**Required**: `steps[]` (each with `num` and `label`)
**Optional**: `heading`, `icon`
**Best for**: Process explanations, "how it works"
**Duration**: 4-6s (1-1.5s per step)

### `quote`
**Visual**: Large italic quotation marks, centered text, attribution in muted color.
**Required**: `quoteText`
**Optional**: `quoteAttribution`
**Best for**: Testimonials, authority citations
**Duration**: 4s minimum

### `subheads`
**Visual**: Main heading, subhead items with heading + description pairs.
**Required**: `subheads[]` (each with `heading` and `description`)
**Optional**: `heading`
**Best for**: Feature breakdowns, "3 reasons why"
**Duration**: 5s (1.5s per subhead)

### `cta`
**Visual**: Animated icon, headline, pulsing/scaling button element.
**Required**: `title`, `buttonText`
**Optional**: `icon`, `subtitle`
**Best for**: Closing call-to-action (always penultimate scene before signoff)
**Duration**: 3-5s

---

## Data & Stats Templates

### `stat`
**Visual**: Large number counts up from 0 with pulsing glow text-shadow. Background expanding rings. Label text below.
**Required**: `statValue`
**Optional**: `statSuffix` (e.g. `"%"`), `statLabel`, `heading`
**Best for**: Impressive metrics, percentage highlights
**Duration**: 3-4s
**Production note**: Glow effect uses stacked text-shadows that pulse with the frame.

### `comparison`
**Visual**: Two side-by-side columns, items stagger in, VS badge springs between.
**Required**: `leftColumn`, `rightColumn` (each with `label` and `items[]`)
**Optional**: `heading`, `vsLabel`, column `color`
**Best for**: Before/after, old vs new, competitor vs you
**Duration**: 5s minimum

### `bar-chart`
**Visual**: Horizontal bars spring-animate to values. Labels on each bar.
**Required**: `bars[]` (each with `label` and `value`)
**Optional**: `chartTitle`, per-bar `color`
**Best for**: Comparing multiple data points
**Duration**: 4s minimum

---

## Motion Graphics Templates ("Action Forward" Style)

All motion graphics use the **Action Forward** geometric/scientific visual language: wireframes, nodes, construction lines, measurement ticks, and targeting crosshairs. No organic particles or glowing orbs.

### `particle-burst`
**Visual**: Geometric Network Burst — nodes snap into positions on a hexagonal lattice, connected by animated lines (constellation). 4 concentric hexagonal wireframe rings counter-rotate slowly. Dashed crosshair grid lines. Mix of circle and diamond node markers. Center targeting crosshair.
**Content**: `particleCount` (default 60), `seed`
**Optional text**: `title`, `subtitle`
**Best for**: High-energy emphasis, pivots, dramatic reveals
**Duration**: 2-4s

### `geometric-flow`
**Visual**: Three parallax layers of rotating polygons, concentric rings, flowing lines.
**Content**: `seed`
**Optional text**: `title`, `subtitle`
**Best for**: Abstract backgrounds, sophisticated transitions
**Duration**: 2-3s

### `morph-shapes`
**Visual**: Technical Blueprint Construction — wireframe shape morphs through triangle, square, pentagon, hexagon, circle. Dashed construction lines from center to each vertex. Blueprint-style inner trace (dashed parallel outline). Concentric dotted measurement grid rings. Protractor-style outer tick marks. Diamond + circle vertex markers. Inner shape counter-rotates. Center cross marker.
**Content**: `seed`
**Optional text**: `title`, `subtitle`
**Best for**: Transformation, evolution, change concepts
**Duration**: 3-5s

### `radial-reveal`
**Visual**: Precision Scanner Reveal — rotating scan arm sweeps 360°+ with glowing tip and subtle swept sector fill. 4 concentric targeting rings. 72 degree tick marks (every 5°, major every 30°). Diamond data-readout nodes at precise positions on rings. Horizontal dashed scan lines. Center targeting crosshair with gap cross.
**Content**: `seed`
**Optional text**: `title`, `subtitle`
**Best for**: Unveiling moments, discovery, problem reveals
**Duration**: 2-4s

### `custom-motion`
**Visual**: Declarative SVG motion graphics — you compose unique scenes from primitives (nodes, connections, rings, polygons, lines, crosshairs, grid-lines) with animation descriptors. Each video gets narrative-matched visuals instead of generic presets.
**Required**: `customMotion` object with `elements[]` array
**Optional text**: `title`, `subtitle`, `heading` (inside `customMotion` or top-level content)
**Best for**: Narrative-specific visuals — agent networks, hierarchies, clocks, custom data flows, anything the 4 presets can't express
**Duration**: 3-10s (matches voiceover)
**Production note**: See [custom-motion.md](./custom-motion.md) for full element reference, animation types, color tokens, and recipe examples. Always include a `crosshair` element for brand consistency.

---

## Narrative Props Templates

These templates display content that directly matches the spoken narration — visual props that reinforce the story.

### `floating-card`
**Visual**: 3D-perspective card floating in space with CSS `perspective(1200px)`. Bouncy entrance spring, slow floating bob animation. Semi-transparent dark card with subtle border and deep shadow. Supports checklist items with green checkmarks and muted unchecked circles.
**Optional**: `cardTitle` (accent color heading inside card), `cardItems[]` (each with `text` and `checked` boolean), `cardBody` (paragraph text), `title` (below card, supports `*keyword*` highlighting), `subtitle`
**Best for**: Checklists, feature cards, "do this / don't do this", showing the gap between plan and execution
**Duration**: 5-8s
**Production note**: Title below the card supports `*keyword*` highlighting via accentColor.

### `progress-meter`
**Visual**: Animated horizontal progress bar that fills to a target percentage. Large counting number above with glow pulse. Labeled milestone markers appear as vertical tick lines along the bar track.
**Required**: `meterValue` (0-100)
**Optional**: `statSuffix` (default "%"), `heading`, `meterLabel` (below bar), `meterMarkers[]` (each with `value` 0-100 and `label`), `title` (supports `*keyword*` highlighting)
**Best for**: Percentage stats with context, progress toward goals, "90 days to outpace 90%"
**Duration**: 4-6s
**Production note**: Uses same counting animation pattern as `stat` template but with visual bar context.

### `flow-diagram`
**Visual**: SVG pill-shaped nodes connected by animated arrows (line-draw effect with arrowheads). Nodes appear with staggered springs, arrows draw between them. Auto-scales sizing based on node count.
**Required**: `flowNodes[]` (each with `label`)
**Optional**: `flowDirection` (`"horizontal"` or `"vertical"`, default horizontal), `title` (supports `*keyword*` highlighting), `subtitle`
**Best for**: A → B → C relationships, cause and effect, process flows, "knowing → the gap → doing"
**Duration**: 4-7s
**Production note**: Keep to 2-4 nodes for readability. Horizontal works best for 2-3, vertical for 3+.

---

## Media Template

### `image-reveal`
**Visual**: Image with animated clip-path reveal (directional wipe or scale-in). Text overlay at bottom.
**Required**: `imageSrc` (path in `public/` or URL)
**Optional**: `revealDirection` (`"left"`, `"right"`, `"up"`, `"down"`, `"scale"`), `title`, `subtitle`
**Best for**: Product screenshots, diagrams, photos
**Duration**: 3-4s

---

## Structural Templates

### `divider`
**Visual**: Minimal animated separator line or icon.
**Optional**: `icon`
**Best for**: Pacing breaks between sections
**Duration**: 1.5-2s

### `blank`
**Visual**: Empty dark canvas.
**No required fields**
**Best for**: Audio-only moments, dramatic pauses
**Duration**: 1-2s

---

## Icon Reference

Available icons for `title`, `cta`, `bullets`, `steps`, `divider`:

`"circle"` | `"diamond"` | `"line"` | `"arrow-right"` | `"check"` | `"dots"`
