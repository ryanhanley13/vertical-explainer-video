/**
 * Pipeline Types
 *
 * These types define the data formats used by the explainer video pipeline scripts.
 * They are separate from the Remotion Zod schema (which defines runtime video config).
 */

// Re-export Remotion schema types that scripts need
export type {
  SceneContent,
  SceneTemplate,
  TransitionType,
  SoundEffect,
  IconType,
} from "../src/types/schema";

// ── Voice Settings ──

export interface VoiceSettings {
  /** ElevenLabs voice ID */
  voiceId: string;
  /** ElevenLabs model (e.g. "eleven_multilingual_v2", "eleven_turbo_v2_5") */
  modelId: string;
  /** 0-1: Higher = more monotonous/stable delivery */
  stability: number;
  /** 0-1: Adherence to original voice characteristics */
  similarityBoost: number;
  /** 0-1: Exaggeration intensity of speaker style */
  style: number;
  /** 0.5-2.0: Speech rate (1.0 = default) */
  speed: number;
}

// ── Script Scene (input — no timing yet) ──

export interface ScriptScene {
  /** Unique scene identifier */
  id: string;
  /** Which template to render */
  template: string;
  /** The voiceover narration for this scene */
  voiceoverText: string;
  /** Template-specific content fields */
  content: Record<string, unknown>;
  /** Transition type (defaults to "fade") */
  transition?: string;
  /** Transition duration in frames (defaults to 15) */
  transitionDurationFrames?: number;
  /** Sound effects for this scene */
  soundEffects?: Array<{
    file: string;
    frameOffset: number;
    volume?: number;
  }>;
}

// ── Video Script (pipeline input format) ──

export interface VideoScript {
  /** Video title (for reference) */
  title: string;
  /** Brief description of the video */
  description: string;
  /** ElevenLabs voice configuration */
  voiceSettings: VoiceSettings;
  /** Optional theme overrides */
  theme?: {
    backgroundColor?: string;
    accentColor?: string;
    textColor?: string;
    mutedColor?: string;
    fontFamily?: string;
  };
  /** Optional audio configuration */
  audio?: {
    /** Background music filename in public/ */
    musicFile?: string;
    /** Music volume (0-1, default 0.15) */
    musicVolume?: number;
    /** Volume when VO is playing (0-1, default 0.08) */
    musicDuckTo?: number;
  };
  /** Scene definitions (order matters — this is the video sequence) */
  scenes: ScriptScene[];
}

// ── Scene Boundary (computed from ElevenLabs timestamps) ──

export interface SceneBoundary {
  sceneId: string;
  /** Character index range in concatenated text */
  textStartIndex: number;
  textEndIndex: number;
  /** Computed timing (seconds) */
  startSec: number;
  endSec: number;
}

// ── Voiceover Timing Data (output of generate-voiceover) ──

export interface VoiceoverTimingData {
  /** ISO timestamp of generation */
  generatedAt: string;
  /** Total audio duration in seconds */
  totalDurationSec: number;
  /** Raw alignment data from ElevenLabs */
  alignment: {
    characters: string[];
    character_start_times_seconds: number[];
    character_end_times_seconds: number[];
  };
  /** Normalized alignment (if available) */
  normalizedAlignment?: {
    characters: string[];
    character_start_times_seconds: number[];
    character_end_times_seconds: number[];
  };
  /** Pre-computed scene boundaries */
  sceneBoundaries: SceneBoundary[];
}
