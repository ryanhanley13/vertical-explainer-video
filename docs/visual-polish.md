---
name: visual-polish
description: Theme customization, transition selection, and the "Action Forward" geometric motion graphics style
metadata:
  tags: theme, animation, visual, polish, transitions, motion, geometric, scientific
---

## Finding Peak Theme (Default)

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

| Field | Used For | Default |
|-------|----------|---------|
| `backgroundColor` | Scene backgrounds | `#333333` (dark gray) |
| `accentColor` | Headings, icons, wireframes, nodes, glows | `#f8f024` (yellow) |
| `textColor` | Main headlines, primary text | `#ffffff` (white) |
| `mutedColor` | Subtitles, secondary text | `#a1a1aa` (gray) |
| `highlightColor` | Special accents | `#0616eb` (blue) |
| `fontFamily` | All text (Google Fonts) | `Inter` |

### Alternative Palettes

| Style | Background | Accent | Text |
|-------|-----------|--------|------|
| Finding Peak (default) | `#333333` | `#f8f024` | `#ffffff` |
| Dark Minimal | `#0a0a0a` | `#6366f1` | `#ffffff` |
| Ocean | `#0f172a` | `#06b6d4` | `#f1f5f9` |
| Forest | `#0a1a0a` | `#22c55e` | `#f0fdf4` |
| Sunset | `#1a0a0a` | `#f97316` | `#fff7ed` |

## Transitions

| Type | Effect | Best For |
|------|--------|----------|
| `fade` | Cross-dissolve | Default, works everywhere |
| `slide-up` | Content rises | Reveals, solutions |
| `slide-right` | Content slides right | CTA scenes, forward progression |
| `wipe` | Horizontal wipe | Dramatic shifts (problem → solution) |
| `none` | Hard cut | **Cover scene only** |

### Transition Duration (Production Values)

| Frames | Duration @30fps | When to Use |
|--------|-----------------|-------------|
| 0 | 0s | Cover scene (`"none"`) |
| 5-6 | 0.17-0.20s | Fast-paced 30s shorts |
| 8 | 0.27s | Sign-off scene — slightly more breathing room |
| 10-12 | 0.33-0.40s | **60s videos** — smooth, professional feel |
| 15 | 0.50s | Slow/dramatic moments only |

**Production defaults**: 5-6 frames for 30s shorts (punchy). **10-12 frames for 60s videos** (smoother flow). All transitions should use `"fade"` for longer videos — wipe/slide at 10+ frames feels sluggish.

> **Lesson learned**: Short transitions (4-8 frames) with mixed types (wipe, slide, fade) create a "herky-jerky" feel in longer videos. For 60s+ content, standardize on `"fade"` at 10-12 frames.

---

## "Action Forward" Motion Graphics Style

**This is the locked-in visual identity for all Finding Peak motion graphics.** Every motion graphics scene follows these principles:

### Core Philosophy

The motion graphics are **geometric, scientific, and precise** — not organic or abstract. Every element looks like it belongs on a technical diagram, blueprint, or scientific instrument. Movement is **intentional** and corresponds to the narrative — it keeps viewers fixated on the content.

### Visual Language

| Element | Style | Purpose |
|---------|-------|---------|
| **Nodes** | Small circles + diamond markers | Data points in a network |
| **Connections** | Thin lines between nearby nodes | Network/constellation topology |
| **Wireframes** | Concentric hexagonal outlines | Geometric structure, depth |
| **Grid lines** | Dashed crosshairs + diagonals | Precision measurement feel |
| **Tick marks** | Protractor-style degree markers | Scientific instrument |
| **Scan arm** | Rotating line with tip dot | Radar/diagnostic sweep |
| **Construction lines** | Dashed center-to-vertex lines | Blueprint drafting |
| **Vertex markers** | Diamond inside circle ring | Technical annotation |
| **Center marker** | Dot + circle + cross gap | Targeting crosshair |

### What To Avoid

- ❌ Organic glowing orbs with pulsing box-shadow bloom
- ❌ Random particles with no structure
- ❌ Breathing/pulsing motion (`Math.sin` on opacity)
- ❌ Soft, diffuse glow halos everywhere
- ❌ Starburst rays or firework-style bursts

### What To Embrace

- ✅ Hexagonal lattice placement for nodes
- ✅ Thin wireframe outlines (0.4–2px strokes)
- ✅ Dashed lines for construction/measurement feel
- ✅ Diamond markers rotated 45° for data points
- ✅ Counter-rotating elements for mechanical depth
- ✅ Spring-based entrance that snaps into precise position
- ✅ Connections that draw line-by-line (animated endpoints)

### Per-Scene Breakdown

**Particle Burst → Geometric Network Burst**
- Nodes placed on concentric hexagonal shells (not random)
- Nearby nodes connected by animated lines (constellation)
- 4 concentric hexagonal wireframe rings, slowly counter-rotating
- Dashed crosshair grid lines (vertical, horizontal, diagonal)
- Mix of circle and diamond node markers
- `particleCount`: 60 recommended

**Radial Reveal → Precision Scanner Reveal**
- Rotating scan arm sweeps 360°+ with glowing tip
- Swept sector fill (subtle accent tint behind the arm)
- 4 concentric targeting rings
- 72 degree tick marks (every 5°, major every 30°)
- Diamond data-readout nodes at precise positions on rings
- Horizontal dashed scan lines for depth
- Center targeting crosshair with gap cross

**Morph Shapes → Technical Blueprint Construction**
- Same shape morphing (triangle→square→pentagon→hexagon→circle)
- Dashed construction lines from center to each active vertex
- Blueprint-style inner trace (dashed parallel outline at 92% scale)
- Concentric dotted measurement grid rings
- Protractor-style outer tick marks (every 10°, major every 30°)
- Diamond + circle vertex markers at each corner
- Center cross marker

### Spring Animation Tuning

**Critical rule: Never use `damping: 200` or similar high values.** Damping above 30 kills all organic motion and makes animations look robotic/mechanical. The sweet spot for Finding Peak is **damping 12-18**.

Text reveals:
```typescript
{ damping: 16, stiffness: 90, mass: 0.6 }   // TextReveal — smooth with subtle overshoot, 24px offset
```

Scene element entrances:
```typescript
{ damping: 14, stiffness: 120, mass: 0.5 }  // AnimatedIcon — organic spring
{ damping: 18, stiffness: 80, mass: 0.7 }   // StatScene counter — smooth count-up
{ damping: 14, stiffness: 100 }              // StatScene scale — bouncy entrance 0.7→1.0
{ damping: 16, stiffness: 60, mass: 0.8 }   // StatScene rings — slow expansion
```

Geometric elements (custom-motion):
```typescript
{ damping: 16, stiffness: 90, mass: 1 }     // Nodes — snaps into grid position
{ damping: 18, stiffness: 80 }              // Wireframe rings — smooth expansion
{ damping: 22, stiffness: 100 }             // Targeting rings — controlled reveal
{ damping: 30, stiffness: 40, mass: 1.5 }   // Scan arm — deliberate sweep
```

| Damping Range | Feel | Use For |
|---------------|------|---------|
| 7-10 | Very bouncy, playful | Attention-grabbing elements |
| 12-18 | **Organic, smooth** | Most animations (Finding Peak default) |
| 20-30 | Controlled, deliberate | Slow mechanical elements (scan arms) |
| 30+ | Overdamped, robotic | **Avoid** — kills personality |

### Tips

- Use motion graphics as **visual breaks** between text-heavy scenes
- 2-3 seconds is enough for most motion scenes (with VO over them)
- Match accent color → all wireframes, nodes, and markers inherit from theme
- The `seed` field creates deterministic node patterns — same seed = same layout every render
- Movement should feel like a **scientific instrument activating**, not a firework
