# Motion Graphics Quality Review — Sub-Agent Protocol

After EVERY render, before showing the video to the user, run this quality checklist against the motion.dev standard. If ANY check fails, fix it and re-render before presenting.

## The Standard

Motion.dev quality = **simple elements, brilliant motion**. Not data visualization. Not particle soup. Bold, clean, confident.

## Mandatory Checks (fail = fix before showing)

### 1. Element Count
- **PASS**: ≤6 hero elements per scene (circles, shapes with labels)
- **FAIL**: >10 visible elements → scene looks cluttered, AI-generated
- **Fix**: Remove atmosphere elements. Keep only the 3-5 that tell the story.

### 2. Opacity
- **PASS**: Hero elements at 0.8-1.0 opacity. Connections at 0.35-0.8.
- **FAIL**: Any hero element below 0.5 opacity → ghostly, uncertain
- **Fix**: Bump opacity to 1.0 for focal elements.

### 3. Fills vs Strokes
- **PASS**: Hero elements use solid fills (no strokeWidth, or strokeWidth: 0)
- **FAIL**: Thin stroke outlines with no fill → wireframe / tech-demo look
- **Fix**: Add solid fill color. Use `"accent"`, `"highlight"`, or `"muted"`.

### 4. Glow/Blur Filters
- **PASS**: Zero glow halos, zero gaussian blur overlays
- **FAIL**: Any `<circle>` or `<rect>` used purely as a glow/haze layer
- **Fix**: Remove it. Clean edges only.

### 5. Spring Physics Feel
- **PASS**: Elements have organic, smooth motion with subtle overshoot. Damping 12-18, stiffness 80-160.
- **FAIL**: Elements glide in linearly, feel robotic (damping >30), or are too stiff/snappy (damping <7)
- **Fix**: Use damping 12-18 for most elements. Never use damping 200+ (kills all personality). See visual-polish.md for the full spring tuning guide.

### 6. Entrance Variety
- **PASS**: Mix of spring-in, slide-in (multiple directions), draw-line for connections
- **FAIL**: Everything uses the same animation type
- **Fix**: Vary entrance types. Hero = spring-in. Satellites = slide-in from edges. Lines = draw-line.

### 7. Negative Space
- **PASS**: Graphics occupy upper 60% of viewport. Bottom 40% is gradient scrim + captions zone.
- **FAIL**: Elements extend below y=100 in centered coords (below viewport center)
- **Fix**: Move graphics upward. Max y for bottom-most element: ~50 in centered coords.

### 8. Text Inside Shapes
- **PASS**: Labels (CEO, R&D, AI, CODE) are text-elements positioned at exact same coordinates as their parent circle
- **FAIL**: Labels floating detached from shapes, or labels below shapes as separate TextReveal
- **Fix**: Use `text-element` type at same (x, y) as the circle. Dark fill on light shapes, white fill on dark shapes.

## Process

1. After generating custom-motion scene data in the script JSON, mentally walk through each check above
2. Fix any violations in the JSON before running the pipeline
3. After render, if the video doesn't pass visual inspection, iterate on the JSON only (never touch renderer code for per-video fixes)

## Color Token Rules

- Yellow accent circle: `fill: "accent"`, text inside: `fill: "#333333"` (dark on light)
- Blue brand circle: `fill: "#0616eb"`, text inside: `fill: "#ffffff"` (white on dark)
- Grey muted circle: `fill: "#a1a1aa"`, text inside: `fill: "#333333"` (dark on medium)
- Connections: `stroke: "accent"`, strokeWidth 2-3.5
- Never use raw hex that isn't from the theme palette
