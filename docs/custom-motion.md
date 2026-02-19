---
name: custom-motion
description: Declarative SVG motion graphics — design unique, narrative-matched visuals per video using JSON element descriptors
metadata:
  tags: custom-motion, motion-graphics, svg, declarative, animation, creative
---

## What Is `custom-motion`?

A template that lets you design **unique motion graphics per video** using JSON. Instead of picking from 4 hardcoded presets (particle-burst, radial-reveal, etc.), you compose SVG elements — nodes, connections, rings, lines, polygons — with animation descriptors. Every video gets visuals that match its narrative.

## When to Use

Use `custom-motion` when the scene needs a **narrative-specific** visual that doesn't exist in the preset templates. Examples:
- An **agent network graph** for a multi-agent AI video
- A **clock/countdown** for an urgency beat
- A **branching tree** for growth or hierarchy concepts
- A **data pipeline flow** for technical process explanations

**When NOT to use**: For generic energy/pivot beats, the preset templates (`particle-burst`, `radial-reveal`, `morph-shapes`) still work great and are simpler.

## Script JSON Format

```json
{
  "id": "my-scene",
  "template": "custom-motion",
  "voiceoverText": "The narration for this scene.",
  "content": {
    "customMotion": {
      "coordinateSpace": "centered",
      "title": "On-Screen Title",
      "subtitle": "Secondary text",
      "elements": [
        { "type": "node", "id": "a", "x": 0, "y": -200, "nodeSize": 8,
          "nodeShape": "diamond", "stroke": "accent", "label": "CEO",
          "animations": [{ "type": "spring-in", "delay": 0 }] },
        { "type": "connection", "fromId": "a", "toId": "b",
          "stroke": "accent", "strokeWidth": 0.8, "opacity": 0.3,
          "animations": [{ "type": "draw-line", "delay": 6 }] },
        { "type": "crosshair", "stroke": "accent",
          "animations": [{ "type": "spring-in", "delay": 0 }] }
      ]
    }
  }
}
```

## Coordinate System

**Default: `"centered"`** — `(0, 0)` is the center of the 1080x1920 viewport. Positive X = right, positive Y = down. This makes it intuitive to place elements around a focal point.

`"viewport"` — absolute pixel coordinates from top-left.

## Element Types

### SVG Primitives

| Type | Required | Description |
|------|----------|-------------|
| `circle` | `x`, `y`, `r` | Circle at position with radius |
| `rect` | `x`, `y`, `width`, `height` | Rectangle (centered on position) |
| `line` | `x`, `y`, `x2`, `y2` | Line between two points |
| `polygon` | `x`, `y`, `r`, `sides` | Regular polygon with N sides |
| `path` | `d` | Raw SVG path data |

### Composites

| Type | Required | Description |
|------|----------|-------------|
| `node` | `x`, `y` | Circle or diamond marker + optional label. Set `id` for connections. |
| `connection` | `fromId`, `toId` | Animated line between two named nodes |
| `ring` | `r` | Concentric circle with optional tick marks |
| `crosshair` | — | Center targeting marker (brand identity element) |
| `grid-line` | `direction` | Dashed measurement line across viewport |
| `group` | `children[]` | Group of child elements with shared transform |

### Node Options

- `nodeSize` — marker size (default: 6)
- `nodeShape` — `"circle"`, `"diamond"`, or `"square"`
- `label` — text below the node
- Must have `id` if referenced by a `connection`

### Ring Options

- `tickCount` — number of tick marks (0 = no ticks)
- `majorEvery` — major tick interval (thicker marks)

### Grid Line Directions

`"horizontal"`, `"vertical"`, `"diagonal-tl"`, `"diagonal-tr"`

## Color Tokens

Use tokens instead of hex values so visuals adapt to any theme:

| Token | Resolves To | Use For |
|-------|-------------|---------|
| `"accent"` | `#f8f024` (yellow) | Primary elements, nodes, connections |
| `"text"` | `#ffffff` | Bright emphasis |
| `"muted"` | `#a1a1aa` | Secondary/background elements |
| `"bg"` | `#333333` | Background matching |
| `"highlight"` | `#0616eb` | Special accent |
| `"none"` | transparent | No fill/stroke |
| Any hex | Pass through | Custom colors (avoid when possible) |

## Animation Types

| Type | Effect | Key Params |
|------|--------|------------|
| `spring-in` | Spring entrance: opacity + scale 0→1 | `delay`, `damping`, `stiffness`, `mass` |
| `rotate` | Continuous rotation | `speed` (deg/frame, default: 0.5) |
| `drift` | Sinusoidal floating motion | `speed`, `amplitude` (px) |
| `pulse` | Opacity oscillation | `speed`, `amplitude` (0-1 range) |
| `draw-line` | Line draws from start to end | `delay`, `damping`, `stiffness` |
| `orbit` | Circular orbit around position | `speed`, `amplitude` (orbit radius) |
| `scale-pulse` | Scale breathing effect | `speed`, `amplitude` |

### Animation Examples

```json
// Snappy entrance at frame 5
{ "type": "spring-in", "delay": 5 }

// Slow rotation (0.3 degrees per frame)
{ "type": "rotate", "speed": 0.3 }

// Gentle floating motion
{ "type": "drift", "speed": 0.02, "amplitude": 15 }

// Soft opacity pulse
{ "type": "pulse", "speed": 0.08, "amplitude": 0.3 }

// Line draws in starting at frame 10
{ "type": "draw-line", "delay": 10 }
```

## Design Guard-Rails

Follow these rules for consistent quality:

1. **Always include a `crosshair` element** — maintains Finding Peak "Action Forward" brand identity
2. **Use `spring-in` for all entrances** — never instant pop
3. **Background elements: opacity 0.05-0.15** — rings, grid-lines, ambient shapes
4. **Focal elements: opacity 0.3-0.8** — nodes, key connections
5. **Use color tokens** (`"accent"`, `"text"`, `"muted"`) not hex values
6. **Limit to 30-50 elements per scene** for render performance
7. **Always provide `title`** — maintain VO + visual pairing
8. **Default to `"centered"` coordinate space**
9. **Stagger node entrances by 3-6 frames** — creates cascading reveal
10. **Connection `draw-line` delay should follow its source node** — draw after node appears

## Recipe: Agent Network

```json
{
  "elements": [
    { "type": "node", "id": "hub", "x": 0, "y": -180, "nodeSize": 10,
      "nodeShape": "diamond", "stroke": "accent", "label": "Hub",
      "animations": [{ "type": "spring-in", "delay": 0 }] },
    { "type": "node", "id": "n1", "x": -200, "y": 40, "nodeSize": 6,
      "stroke": "accent", "label": "Agent 1",
      "animations": [{ "type": "spring-in", "delay": 6 }] },
    { "type": "node", "id": "n2", "x": 200, "y": 40, "nodeSize": 6,
      "stroke": "accent", "label": "Agent 2",
      "animations": [{ "type": "spring-in", "delay": 9 }] },
    { "type": "connection", "fromId": "hub", "toId": "n1",
      "stroke": "accent", "animations": [{ "type": "draw-line", "delay": 4 }] },
    { "type": "connection", "fromId": "hub", "toId": "n2",
      "stroke": "accent", "animations": [{ "type": "draw-line", "delay": 7 }] },
    { "type": "ring", "r": 300, "stroke": "accent", "strokeWidth": 0.4,
      "opacity": 0.06, "strokeDasharray": "3 8",
      "animations": [{ "type": "spring-in", "delay": 2 }] },
    { "type": "crosshair", "stroke": "accent",
      "animations": [{ "type": "spring-in", "delay": 0 }] }
  ]
}
```

## Recipe: Clock/Countdown

```json
{
  "elements": [
    { "type": "ring", "r": 250, "stroke": "accent", "strokeWidth": 1.5,
      "tickCount": 60, "majorEvery": 5,
      "animations": [{ "type": "spring-in", "delay": 0 }] },
    { "type": "ring", "r": 180, "stroke": "accent", "strokeWidth": 0.4,
      "opacity": 0.15, "strokeDasharray": "2 6",
      "animations": [{ "type": "spring-in", "delay": 3 }] },
    { "type": "line", "x": 0, "y": 0, "x2": 0, "y2": -200,
      "stroke": "accent", "strokeWidth": 2,
      "animations": [{ "type": "rotate", "speed": -0.6 }] },
    { "type": "line", "x": 0, "y": 0, "x2": 0, "y2": -130,
      "stroke": "accent", "strokeWidth": 3,
      "animations": [{ "type": "rotate", "speed": -3.0 }] },
    { "type": "crosshair", "stroke": "accent",
      "animations": [{ "type": "spring-in", "delay": 0 }] }
  ]
}
```

## Recipe: Branching Hierarchy

```json
{
  "elements": [
    { "type": "node", "id": "root", "x": 0, "y": 250, "nodeSize": 10,
      "nodeShape": "diamond", "stroke": "accent",
      "animations": [{ "type": "spring-in", "delay": 0 }] },
    { "type": "node", "id": "l", "x": -140, "y": 80, "nodeSize": 7,
      "stroke": "accent",
      "animations": [{ "type": "spring-in", "delay": 6 }] },
    { "type": "node", "id": "r", "x": 140, "y": 80, "nodeSize": 7,
      "stroke": "accent",
      "animations": [{ "type": "spring-in", "delay": 8 }] },
    { "type": "node", "id": "ll", "x": -240, "y": -100, "nodeSize": 5,
      "stroke": "accent",
      "animations": [{ "type": "spring-in", "delay": 14 }] },
    { "type": "node", "id": "lr", "x": -60, "y": -100, "nodeSize": 5,
      "stroke": "accent",
      "animations": [{ "type": "spring-in", "delay": 16 }] },
    { "type": "connection", "fromId": "root", "toId": "l",
      "stroke": "accent", "animations": [{ "type": "draw-line", "delay": 4 }] },
    { "type": "connection", "fromId": "root", "toId": "r",
      "stroke": "accent", "animations": [{ "type": "draw-line", "delay": 6 }] },
    { "type": "connection", "fromId": "l", "toId": "ll",
      "stroke": "accent", "animations": [{ "type": "draw-line", "delay": 12 }] },
    { "type": "connection", "fromId": "l", "toId": "lr",
      "stroke": "accent", "animations": [{ "type": "draw-line", "delay": 14 }] },
    { "type": "crosshair", "stroke": "accent", "opacity": 0.1,
      "animations": [{ "type": "spring-in", "delay": 0 }] }
  ]
}
```
