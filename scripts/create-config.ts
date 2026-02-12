/**
 * create-config.ts
 *
 * Scaffolds a starter VideoScript JSON with placeholder content.
 *
 * Usage:
 *   npm run create-config -- --title "My Video" --scenes 6 --output ./scripts/input/my-video.script.json
 */

import * as fs from "node:fs";
import * as path from "node:path";
import type { VideoScript, ScriptScene } from "./types";

// ── Parse CLI args ──

function parseArgs(): { title: string; sceneCount: number; output: string } {
  const args = process.argv.slice(2);
  let title = "Untitled Explainer Video";
  let sceneCount = 5;
  let output = "./scripts/input/new-video.script.json";

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--title":
        title = args[++i] || title;
        break;
      case "--scenes":
        sceneCount = parseInt(args[++i], 10) || sceneCount;
        break;
      case "--output":
        output = args[++i] || output;
        break;
    }
  }

  return { title, sceneCount, output };
}

// ── Template rotation for scaffolding ──

const TEMPLATE_ROTATION: Array<{
  template: string;
  narrativeBeat: string;
  placeholderContent: Record<string, unknown>;
}> = [
  {
    template: "title",
    narrativeBeat: "Hook",
    placeholderContent: {
      icon: "diamond",
      title: "Your attention-grabbing hook here",
      subtitle: "A compelling supporting statement",
    },
  },
  {
    template: "bullets",
    narrativeBeat: "Problem",
    placeholderContent: {
      heading: "The Problem",
      title: "Why the status quo isn't working",
      bullets: [
        { text: "First pain point", icon: "line" },
        { text: "Second pain point", icon: "line" },
        { text: "Third pain point", icon: "line" },
      ],
    },
  },
  {
    template: "title",
    narrativeBeat: "Solution",
    placeholderContent: {
      heading: "The Solution",
      title: "How we solve this",
      icon: "arrow-right",
      subtitle: "Clear. Simple. Effective.",
    },
  },
  {
    template: "steps",
    narrativeBeat: "How It Works",
    placeholderContent: {
      heading: "How It Works",
      steps: [
        { num: "01", label: "First step" },
        { num: "02", label: "Second step" },
        { num: "03", label: "Third step" },
      ],
      icon: "check",
    },
  },
  {
    template: "stat",
    narrativeBeat: "Evidence",
    placeholderContent: {
      statValue: 95,
      statSuffix: "%",
      statLabel: "Key metric that proves your point",
    },
  },
  {
    template: "quote",
    narrativeBeat: "Testimonial",
    placeholderContent: {
      quoteText: "A powerful testimonial or authority quote goes here.",
      quoteAttribution: "Speaker Name, Title",
    },
  },
  {
    template: "comparison",
    narrativeBeat: "Before vs After",
    placeholderContent: {
      heading: "The Difference",
      leftColumn: {
        label: "Before",
        items: ["Old way #1", "Old way #2", "Old way #3"],
        color: "#ef4444",
      },
      rightColumn: {
        label: "After",
        items: ["New way #1", "New way #2", "New way #3"],
        color: "#22c55e",
      },
    },
  },
  {
    template: "subheads",
    narrativeBeat: "Features",
    placeholderContent: {
      heading: "Key Features",
      subheads: [
        {
          heading: "Feature One",
          description: "Brief description of the first feature",
        },
        {
          heading: "Feature Two",
          description: "Brief description of the second feature",
        },
      ],
    },
  },
  {
    template: "bar-chart",
    narrativeBeat: "Data",
    placeholderContent: {
      chartTitle: "Performance Metrics",
      bars: [
        { label: "Metric A", value: 85 },
        { label: "Metric B", value: 62 },
        { label: "Metric C", value: 94 },
      ],
    },
  },
  {
    template: "cta",
    narrativeBeat: "CTA",
    placeholderContent: {
      icon: "circle",
      title: "Ready to get started?",
      buttonText: "Get Started",
    },
  },
];

// ── Build scaffold ──

function buildScaffold(title: string, sceneCount: number): VideoScript {
  const scenes: ScriptScene[] = [];

  for (let i = 0; i < sceneCount; i++) {
    const templateInfo = TEMPLATE_ROTATION[i % TEMPLATE_ROTATION.length];

    // First scene is always a hook, last is always CTA
    let sceneTemplate = templateInfo;
    if (i === 0) {
      sceneTemplate = TEMPLATE_ROTATION[0]; // title/hook
    } else if (i === sceneCount - 1) {
      sceneTemplate = TEMPLATE_ROTATION[TEMPLATE_ROTATION.length - 1]; // cta
    }

    scenes.push({
      id: `scene-${i + 1}-${sceneTemplate.template}`,
      template: sceneTemplate.template,
      voiceoverText: `[${sceneTemplate.narrativeBeat}] Replace with your voiceover narration for this scene.`,
      content: { ...sceneTemplate.placeholderContent },
      transition: i === 0 ? "none" : "fade",
      transitionDurationFrames: 15,
      soundEffects: [],
    });
  }

  // Always append the "This is the way." trademark sign-off
  scenes.push({
    id: "signoff",
    template: "title",
    voiceoverText: "This is the way.",
    content: { title: "This is the way." },
    transition: "fade",
    transitionDurationFrames: 12,
    soundEffects: [],
  });

  return {
    title,
    description: `A ${sceneCount}-scene explainer video`,
    voiceSettings: {
      voiceId: "YOUR_VOICE_ID_HERE",
      modelId: "eleven_multilingual_v2",
      stability: 0.5,
      similarityBoost: 0.75,
      style: 0.0,
      speed: 1.0,
    },
    scenes,
  };
}

// ── Main ──

function main() {
  const { title, sceneCount, output } = parseArgs();

  console.log(`\n📋 Creating video script scaffold:`);
  console.log(`   Title:  ${title}`);
  console.log(`   Scenes: ${sceneCount}`);
  console.log(`   Output: ${output}\n`);

  const script = buildScaffold(title, sceneCount);

  // Ensure output directory exists
  const dir = path.dirname(output);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(output, JSON.stringify(script, null, 2), "utf-8");

  console.log(`✅ Script scaffold created at: ${output}`);
  console.log(`\n📝 Next steps:`);
  console.log(`   1. Edit the script JSON — fill in voiceoverText and content for each scene`);
  console.log(`   2. Set your ElevenLabs voice ID in voiceSettings.voiceId`);
  console.log(`   3. Run: npm run pipeline -- ${output}`);
  console.log(``);
}

main();
