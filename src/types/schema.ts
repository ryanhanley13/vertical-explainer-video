import { z } from "zod";
import { zColor } from "@remotion/zod-types";

// ── Icon Types ──
export const IconTypeSchema = z.enum([
  "circle",
  "diamond",
  "line",
  "arrow-right",
  "check",
  "dots",
]);

// ── Transition Types ──
export const TransitionTypeSchema = z.enum([
  "fade",
  "slide-left",
  "slide-right",
  "slide-up",
  "slide-down",
  "wipe",
  "none",
]);

// ── Scene Template Types ──
export const SceneTemplateSchema = z.enum([
  // Text-focused
  "title",
  "bullets",
  "steps",
  "quote",
  "subheads",
  "cta",
  // Data & stats
  "stat",
  "comparison",
  "bar-chart",
  // Motion graphics
  "particle-burst",
  "geometric-flow",
  "morph-shapes",
  "radial-reveal",
  // Narrative props
  "floating-card",
  "progress-meter",
  "flow-diagram",
  // Media
  "image-reveal",
  // Structural
  "divider",
  "blank",
]);

// ── Sound Effect ──
export const SoundEffectSchema = z.object({
  file: z.string().describe("Filename in public/sfx/ directory"),
  frameOffset: z
    .number()
    .int()
    .min(0)
    .describe("Frame offset from scene start"),
  volume: z.number().min(0).max(1).default(0.8),
});

// ── Content Building Blocks ──
export const BulletItemSchema = z.object({
  text: z.string(),
  icon: IconTypeSchema.optional(),
});

export const StepItemSchema = z.object({
  num: z.string(),
  label: z.string(),
});

export const SubheadItemSchema = z.object({
  heading: z.string(),
  description: z.string(),
});

export const ComparisonColumnSchema = z.object({
  label: z.string(),
  items: z.array(z.string()),
  color: z.string().optional(),
});

export const BarDataSchema = z.object({
  label: z.string(),
  value: z.number(),
  color: z.string().optional(),
});

// Narrative-connected building blocks
export const CardItemSchema = z.object({
  text: z.string(),
  checked: z.boolean().optional(),
});

export const MeterMarkerSchema = z.object({
  value: z.number().min(0).max(100),
  label: z.string(),
});

export const FlowNodeSchema = z.object({
  label: z.string(),
  icon: IconTypeSchema.optional(),
});

// ── Scene Content (flat union — each template reads what it needs) ──
export const SceneContentSchema = z.object({
  // Text-focused fields
  heading: z.string().optional().describe("Small label above title (accent color)"),
  title: z.string().optional().describe("Main headline"),
  subtitle: z.string().optional().describe("Secondary text below title"),
  icon: IconTypeSchema.optional().describe("Animated icon"),

  // Bullets template
  bullets: z.array(BulletItemSchema).optional(),

  // Steps template
  steps: z.array(StepItemSchema).optional(),

  // Quote template
  quoteText: z.string().optional().describe("The quotation text"),
  quoteAttribution: z.string().optional().describe("Who said it"),

  // Subheads template
  subheads: z.array(SubheadItemSchema).optional(),

  // CTA template
  buttonText: z.string().optional(),

  // Stat template
  statValue: z.number().optional().describe("Number to count up to"),
  statSuffix: z.string().optional().describe("e.g. '%', 'x', '+'"),
  statLabel: z.string().optional().describe("Label below the number"),

  // Comparison template
  leftColumn: ComparisonColumnSchema.optional(),
  rightColumn: ComparisonColumnSchema.optional(),
  vsLabel: z.string().optional(),

  // Bar chart template
  bars: z.array(BarDataSchema).optional(),
  chartTitle: z.string().optional(),

  // Motion graphics
  particleCount: z.number().optional().describe("Particle count for motion templates (default: 40)"),
  seed: z.number().optional().describe("Random seed for deterministic motion (default: 42)"),

  // Image reveal
  imageSrc: z.string().optional().describe("Path relative to public/ or remote URL"),
  revealDirection: z
    .enum(["left", "right", "up", "down", "scale"])
    .optional(),

  // Floating card template
  cardTitle: z.string().optional().describe("Title text inside the floating card"),
  cardItems: z.array(CardItemSchema).optional().describe("Checklist items inside the card"),
  cardBody: z.string().optional().describe("Paragraph body text inside the card"),

  // Progress meter template
  meterValue: z.number().min(0).max(100).optional().describe("Target fill percentage (0-100)"),
  meterLabel: z.string().optional().describe("Label below the meter bar"),
  meterMarkers: z.array(MeterMarkerSchema).optional().describe("Labeled tick marks along the bar"),

  // Flow diagram template
  flowNodes: z.array(FlowNodeSchema).optional().describe("Labeled nodes in the flow"),
  flowDirection: z.enum(["horizontal", "vertical"]).optional().describe("Layout direction (default: horizontal)"),
});

// ── Per-Scene Config ──
export const SceneConfigSchema = z.object({
  id: z.string().describe("Unique scene identifier"),
  template: SceneTemplateSchema,
  content: SceneContentSchema,
  voiceoverText: z
    .string()
    .optional()
    .describe("Voiceover narration text for this scene (used by pipeline scripts)"),
  startSec: z
    .number()
    .min(0)
    .describe("Voiceover start time for this scene (seconds)"),
  endSec: z
    .number()
    .min(0)
    .describe("Voiceover end time for this scene (seconds)"),
  transition: TransitionTypeSchema.default("fade"),
  transitionDurationFrames: z.number().int().default(15),
  soundEffects: z.array(SoundEffectSchema).default([]),
});

// ── Audio Config ──
export const AudioConfigSchema = z.object({
  voiceover: z.object({
    file: z.string().default("voiceover.mp3"),
    volume: z.number().min(0).max(1).default(1),
    enabled: z.boolean().default(false),
  }),
  music: z.object({
    file: z.string().default("music.mp3"),
    volume: z.number().min(0).max(1).default(0.15),
    duckTo: z
      .number()
      .min(0)
      .max(1)
      .default(0.08)
      .describe("Volume when VO is playing"),
    loop: z.boolean().default(true),
    enabled: z.boolean().default(false),
  }),
  enableSfx: z.boolean().default(true),
});

// ── Theme ──
export const ThemeSchema = z.object({
  backgroundColor: zColor().default("#333333"),
  accentColor: zColor().default("#f8f024"),
  textColor: zColor().default("#ffffff"),
  mutedColor: zColor().default("#a1a1aa"),
  highlightColor: zColor().default("#0616eb"),
  fontFamily: z.string().default("Inter"),
});

// ── Root Schema ──
export const VideoConfigSchema = z.object({
  theme: ThemeSchema,
  scenes: z.array(SceneConfigSchema).min(1),
  audio: AudioConfigSchema,
  fps: z.number().default(30),
});

// ── Inferred Types ──
export type VideoConfig = z.infer<typeof VideoConfigSchema>;
export type SceneConfig = z.infer<typeof SceneConfigSchema>;
export type SceneContent = z.infer<typeof SceneContentSchema>;
export type AudioConfig = z.infer<typeof AudioConfigSchema>;
export type Theme = z.infer<typeof ThemeSchema>;
export type BulletItem = z.infer<typeof BulletItemSchema>;
export type StepItem = z.infer<typeof StepItemSchema>;
export type SubheadItem = z.infer<typeof SubheadItemSchema>;
export type ComparisonColumn = z.infer<typeof ComparisonColumnSchema>;
export type BarData = z.infer<typeof BarDataSchema>;
export type SoundEffect = z.infer<typeof SoundEffectSchema>;
export type IconType = z.infer<typeof IconTypeSchema>;
export type TransitionType = z.infer<typeof TransitionTypeSchema>;
export type SceneTemplate = z.infer<typeof SceneTemplateSchema>;
export type CardItem = z.infer<typeof CardItemSchema>;
export type MeterMarker = z.infer<typeof MeterMarkerSchema>;
export type FlowNode = z.infer<typeof FlowNodeSchema>;
