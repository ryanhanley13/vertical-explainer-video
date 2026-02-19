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
  "custom-motion",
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

// ── Custom Motion Graphics (declarative SVG scene description) ──

export const CustomMotionAnimationSchema = z.object({
  type: z.enum([
    "spring-in",      // spring entrance: opacity 0→1, scale 0→1
    "rotate",         // continuous rotation (degrees per frame)
    "drift",          // sinusoidal positional drift
    "pulse",          // opacity oscillation
    "draw-line",      // SVG line draws from start to end
    "orbit",          // circular orbit around center
    "scale-pulse",    // scale oscillation (breathing effect)
    "sweep-in",       // radial wipe entrance (angle-based reveal)
    "blur-in",        // fade in with blur-to-sharp transition
    "slide-in",       // slide from off-screen direction with overshoot
    "typewriter",     // character-by-character text reveal
    "glow-pulse",     // pulsing glow filter intensity
    "path-trace",     // element follows an SVG path
    "cascade",        // staggered multi-step entrance (scale+rotate+slide)
    "morph-radius",   // animate border-radius / r over time
    "color-shift",    // animate between two color tokens
  ]),
  delay: z.number().default(0).describe("Frame delay before animation starts"),
  damping: z.number().optional().describe("Spring damping (default: 14)"),
  stiffness: z.number().optional().describe("Spring stiffness (default: 100)"),
  mass: z.number().optional().describe("Spring mass (default: 1)"),
  speed: z.number().optional().describe("Rotation deg/frame or drift/pulse speed multiplier"),
  amplitude: z.number().optional().describe("Drift px or pulse opacity range"),
  direction: z.enum(["up", "down", "left", "right"]).optional().describe("Direction for slide-in"),
  fromRadius: z.number().optional().describe("Starting radius for morph-radius"),
  toRadius: z.number().optional().describe("Ending radius for morph-radius"),
  fromColor: z.string().optional().describe("Starting color token for color-shift"),
  toColor: z.string().optional().describe("Ending color token for color-shift"),
  pathD: z.string().optional().describe("SVG path d for path-trace animation"),
  overshoot: z.number().optional().describe("Overshoot amount for slide-in (default: 1.15)"),
});

export type CustomMotionAnimation = z.infer<typeof CustomMotionAnimationSchema>;

const MotionElementTypeSchema = z.enum([
  // SVG primitives
  "circle", "rect", "line", "polygon", "path",
  // Composites
  "group",          // contains children
  "node",           // circle/diamond + optional label
  "connection",     // animated line between two named nodes
  "ring",           // concentric circle with optional ticks
  "crosshair",      // center targeting marker (brand element)
  "grid-line",      // dashed measurement line
  // Rich composites
  "arc",            // partial circle (sector/arc segment)
  "text-element",   // animated text within SVG layer
  "gradient-bg",    // animated gradient background overlay
  "particle-field", // seeded particle scatter with drift
  "radial-burst",   // expanding rays from center point
  "sweep-mask",     // animated angular mask reveal
]);

const MotionNodeShapeSchema = z.enum(["circle", "diamond", "square"]);
const GridLineDirectionSchema = z.enum(["horizontal", "vertical", "diagonal-tl", "diagonal-tr"]);

export const CustomMotionElementSchema: z.ZodType<CustomMotionElement> = z.lazy(() =>
  z.object({
    type: MotionElementTypeSchema,
    id: z.string().optional().describe("Element ID (required for nodes referenced by connections)"),

    // Geometry (centered coordinate space: 0,0 = viewport center)
    x: z.number().optional(),
    y: z.number().optional(),
    x2: z.number().optional(),
    y2: z.number().optional(),
    r: z.number().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    points: z.array(z.tuple([z.number(), z.number()])).optional(),
    d: z.string().optional().describe("SVG path d attribute"),
    sides: z.number().optional().describe("Polygon side count"),
    rotation: z.number().optional().describe("Initial rotation in degrees"),

    // Appearance — use color tokens: "accent", "text", "muted", "bg", "highlight", "none", or hex
    fill: z.string().optional(),
    stroke: z.string().optional(),
    strokeWidth: z.number().optional(),
    opacity: z.number().optional(),
    strokeDasharray: z.string().optional(),

    // Node composite
    label: z.string().optional().describe("Text label below node"),
    nodeSize: z.number().optional().describe("Node marker size (default: 6)"),
    nodeShape: MotionNodeShapeSchema.optional().describe("Node marker shape"),

    // Connection composite
    fromId: z.string().optional().describe("Source node ID"),
    toId: z.string().optional().describe("Target node ID"),

    // Ring composite
    tickCount: z.number().optional().describe("Number of tick marks around ring"),
    majorEvery: z.number().optional().describe("Major tick mark interval"),

    // Grid-line
    direction: GridLineDirectionSchema.optional(),

    // Group children (recursive)
    children: z.array(z.lazy(() => CustomMotionElementSchema)).optional(),

    // Arc-specific
    startAngle: z.number().optional().describe("Arc start angle in degrees"),
    endAngle: z.number().optional().describe("Arc end angle in degrees"),

    // Text element
    text: z.string().optional().describe("Text content for text-element"),
    fontSize: z.number().optional().describe("Font size for text-element"),
    fontWeight: z.number().optional().describe("Font weight for text-element"),
    textAnchor: z.enum(["start", "middle", "end"]).optional(),

    // Gradient background
    gradientColors: z.array(z.string()).optional().describe("Color tokens for gradient-bg"),
    gradientAngle: z.number().optional().describe("Gradient angle in degrees"),

    // Particle field
    count: z.number().optional().describe("Number of particles"),
    seed: z.number().optional().describe("Random seed for particle positions"),
    particleSize: z.number().optional().describe("Base particle size"),

    // Radial burst
    rayCount: z.number().optional().describe("Number of burst rays"),
    innerRadius: z.number().optional().describe("Inner radius of burst"),
    outerRadius: z.number().optional().describe("Outer radius of burst"),

    // Sweep mask
    sweepAngle: z.number().optional().describe("Sweep angle in degrees"),

    // Connection curve
    curved: z.boolean().optional().describe("Use curved connection line"),
    curveIntensity: z.number().optional().describe("Curve bend intensity (default: 0.3)"),

    // Animations
    animations: z.array(CustomMotionAnimationSchema).optional(),
  }) as unknown as z.ZodType<CustomMotionElement>
);

export interface CustomMotionElement {
  type: "circle" | "rect" | "line" | "polygon" | "path" | "group" | "node" | "connection" | "ring" | "crosshair" | "grid-line" | "arc" | "text-element" | "gradient-bg" | "particle-field" | "radial-burst" | "sweep-mask";
  id?: string;
  x?: number;
  y?: number;
  x2?: number;
  y2?: number;
  r?: number;
  width?: number;
  height?: number;
  points?: [number, number][];
  d?: string;
  sides?: number;
  rotation?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  strokeDasharray?: string;
  label?: string;
  nodeSize?: number;
  nodeShape?: "circle" | "diamond" | "square";
  fromId?: string;
  toId?: string;
  tickCount?: number;
  majorEvery?: number;
  direction?: "horizontal" | "vertical" | "diagonal-tl" | "diagonal-tr";
  children?: CustomMotionElement[];
  animations?: CustomMotionAnimation[];
  // Arc-specific
  startAngle?: number;
  endAngle?: number;
  // Text element
  text?: string;
  fontSize?: number;
  fontWeight?: number;
  textAnchor?: "start" | "middle" | "end";
  // Gradient background
  gradientColors?: string[];
  gradientAngle?: number;
  // Particle field
  count?: number;
  seed?: number;
  particleSize?: number;
  // Radial burst
  rayCount?: number;
  innerRadius?: number;
  outerRadius?: number;
  // Sweep mask
  sweepAngle?: number;
  // Connection curve
  curved?: boolean;
  curveIntensity?: number;
}

export const CustomMotionConfigSchema = z.object({
  coordinateSpace: z.enum(["viewport", "centered"]).default("centered")
    .describe("'centered' = (0,0) is viewport center; 'viewport' = absolute px"),
  elements: z.array(CustomMotionElementSchema),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  heading: z.string().optional(),
  seed: z.number().optional(),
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

  // Custom motion graphics (declarative SVG scene)
  customMotion: CustomMotionConfigSchema.optional()
    .describe("Declarative SVG motion graphics definition for custom-motion template"),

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

// ── Word Timing (for captions) ──
export const WordTimingSchema = z.object({
  word: z.string(),
  startSec: z.number(),
  endSec: z.number(),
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
  wordTimings: z.array(WordTimingSchema).optional()
    .describe("Word-level timing data for captions (computed by sync-timing)"),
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
export type WordTiming = z.infer<typeof WordTimingSchema>;
export type IconType = z.infer<typeof IconTypeSchema>;
export type TransitionType = z.infer<typeof TransitionTypeSchema>;
export type SceneTemplate = z.infer<typeof SceneTemplateSchema>;
export type CardItem = z.infer<typeof CardItemSchema>;
export type MeterMarker = z.infer<typeof MeterMarkerSchema>;
export type FlowNode = z.infer<typeof FlowNodeSchema>;
export type CustomMotionConfig = z.infer<typeof CustomMotionConfigSchema>;
