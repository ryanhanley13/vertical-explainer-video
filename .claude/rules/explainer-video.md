# Explainer Video Pipeline — Claude Code Instructions

Use these instructions when the user asks to create an explainer video, short-form video, or run any part of the video production pipeline.

## The Proven Workflow

Every video follows this exact sequence:

1. **Develop the premise** — Collaborate on the topic, angle, and narrative arc
2. **Write the script JSON** — Create scenes with voiceover text, templates, and content
3. **🛑 Creative Review** — Present the full script to the user for review. Ask for edits, special instructions, or creative ideas before proceeding. Do NOT move to step 4 until the user approves.
4. **Run the pipeline** — `npm run pipeline -- ./scripts/input/<slug>.script.json`
5. **Render** — `npx remotion render src/index.ts ExplainerVideo out/<slug>.mp4 --props=./video-config.json`
6. **Open for review** — `open out/<slug>.mp4`
7. **Iterate** — Adjust voice speed, music levels, or scene content and re-run

## Quick Reference

- **Script format**: See `scripts/input/example.script.json` for the full template
- **20 scene templates**: title, bullets, steps, quote, subheads, cta, stat, comparison, bar-chart, particle-burst, geometric-flow, morph-shapes, radial-reveal, custom-motion, floating-card, progress-meter, flow-diagram, image-reveal, divider, blank
- **Caption system**: Word-synced TikTok-style captions auto-generated from ElevenLabs timestamps. Renders as a **GlobalCaptions** overlay outside TransitionSeries using `globalFrame/fps` for perfect voiceover sync. Floating white words, active word in accent yellow, bottom-third positioning (top: 1380px).
- **Keyword highlighting**: Wrap words in `*asterisks*` in title/subtitle text + pass `accentColor` to TextReveal
- **Format**: 1080x1920 vertical (9:16), 30fps
- **Brand config**: Theme colors, voice settings, logo, sign-off — all set in the script JSON

## Quality Gates (MANDATORY before showing video to user)

1. **Script Tightening** — See `.claude/rules/script-tightening.md`. 60-80 words for 30s shorts, 130-150 for 60s videos. 5-Beat Framework. Cut fat but don't kill conversational flow.
2. **Motion Quality Review** — See `.claude/rules/motion-quality-review.md`. Every custom-motion scene checked against motion.dev standard before render.

## Documentation

Read these docs for detailed guidance:

- [docs/onboarding.md](docs/onboarding.md) — First-time setup: brand config, voice, environment
- [docs/pipeline-overview.md](docs/pipeline-overview.md) — End-to-end workflow and npm commands
- [docs/script-writing.md](docs/script-writing.md) — Script structure, pacing, voiceover text
- [docs/scene-mapping.md](docs/scene-mapping.md) — Which template for each narrative beat
- [docs/template-gallery.md](docs/template-gallery.md) — All 19 templates with descriptions
- [docs/voiceover-generation.md](docs/voiceover-generation.md) — ElevenLabs integration
- [docs/timing-sync.md](docs/timing-sync.md) — Timestamp → scene boundary mapping
- [docs/audio-layering.md](docs/audio-layering.md) — Music, ducking, volume calibration
- [docs/visual-polish.md](docs/visual-polish.md) — "Action Forward" motion graphics style
- [docs/rendering.md](docs/rendering.md) — Render commands and output formats
- [docs/config-reference.md](docs/config-reference.md) — Full VideoConfigSchema documentation
