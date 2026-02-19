---
name: scene-mapping
description: Which scene template to use for each narrative beat
metadata:
  tags: scenes, templates, mapping, narrative
---

## Narrative Beat to Template Mapping

| Narrative Beat | Recommended Templates | Why |
|---|---|---|
| **Cover** (scroll-stopper) | `title` | Bold text, icon, no VO — grabs attention in feed |
| **Hook** | `title`, `particle-burst`, `custom-motion` | Big text or striking visual hooks the viewer |
| **Problem** | `bullets`, `comparison`, `radial-reveal`, `flow-diagram`, `custom-motion` | Lists pain points, shows contrast, reveals the issue, or maps the concept |
| **Evidence / Tension** | `bullets`, `stat`, `bar-chart`, `floating-card`, `custom-motion` | Data, examples, checklists, or specifics that deepen the problem |
| **Shift / Pivot** | `particle-burst`, `morph-shapes`, `custom-motion` | Visual energy signals a change in direction |
| **Solution** | `title`, `steps`, `subheads`, `custom-motion` | Presents the answer clearly |
| **Proof** | `stat`, `bar-chart`, `quote`, `progress-meter`, `custom-motion` | Data, progress visualization, or testimonials back up the solution |
| **CTA** | `cta` | Button + headline drives next action |
| **Sign-off** | `title` | Always "This is the way." |

## Production-Proven Patterns

Based on the self-confidence video that works:

```
cover    → title (STOP. / Self-esteem is lying to you.)
hook     → title (It's a Trap.)
problem  → radial-reveal (Stories Shatter.)
evidence → bullets (One Bad Day. / Lost deal, Failed project, Harsh critique)
shift    → particle-burst (Different.)
solution → morph-shapes (Try. Fail. Learn. Repeat.)
proof    → stat (100% Earned)
cta      → cta (Build Competence. / Start Now)
signoff  → title (This is the way.)
```

## Template Selection Guide

### Text-Heavy Scenes
- **`title`** — One big idea. Icon + headline + subtitle. Use for hooks, reveals, signoff.
- **`bullets`** — List of 2-5 items. Great for problems, features, benefits.
- **`steps`** — Numbered process. "How it works in 3 steps."
- **`subheads`** — Heading + description pairs. Feature breakdowns.
- **`quote`** — Testimonials or authority citations.
- **`cta`** — Call to action with animated button. Always the penultimate scene.

### Data Scenes
- **`stat`** — Single number with count-up animation. Eye-catching for metrics.
- **`bar-chart`** — Multiple data points with animated bars.
- **`comparison`** — Two-column side-by-side. Before/after, old vs new.

### Motion Graphics Scenes
Use these as **visual energy** between text-heavy scenes:
- **`particle-burst`** — Energy, excitement, dramatic reveals. Best for pivots.
- **`radial-reveal`** — Unveiling, discovery. Starburst rays + expanding rings.
- **`morph-shapes`** — Transformation, evolution, change concepts.
- **`geometric-flow`** — Abstract sophistication, flowing motion.
- **`custom-motion`** — **Narrative-specific visuals** designed per video. Agent networks, hierarchies, clocks, pipelines — anything the presets can't express. See [custom-motion.md](./custom-motion.md).

### Narrative Props
Use these when the visual should **directly match the spoken content**:
- **`floating-card`** — 3D card with checklist items. "Plan ✓, Tweak ✓, Ship ✗"
- **`progress-meter`** — Animated bar filling to a target %. Milestone markers.
- **`flow-diagram`** — A → B → C node relationships. "Knowing → The Gap → Doing"

### Structural
- **`divider`** — Visual break between sections (1.5-2s)
- **`blank`** — Empty canvas for audio-only moments

## Key Insight: Motion Graphics WITH Voiceover

Motion graphics scenes don't have to be VO-free. In the proven production, `particle-burst`, `radial-reveal`, and `morph-shapes` all have voiceover text. The text overlays on top of the animation. This creates the most engaging viewing experience — visual energy + narration simultaneously.
