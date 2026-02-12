import type { VideoConfig } from "../types/schema";

export const defaultVideoConfig: VideoConfig = {
  fps: 30,
  theme: {
    backgroundColor: "#333333",
    accentColor: "#f8f024",
    textColor: "#ffffff",
    mutedColor: "#a1a1aa",
    highlightColor: "#0616eb",
    fontFamily: "Inter",
  },
  audio: {
    voiceover: {
      file: "voiceover.mp3",
      volume: 1,
      enabled: false,
    },
    music: {
      file: "music.mp3",
      volume: 0.15,
      duckTo: 0.08,
      loop: true,
      enabled: false,
    },
    enableSfx: true,
  },
  scenes: [
    {
      id: "hook",
      template: "title",
      startSec: 0,
      endSec: 3,
      transition: "fade",
      transitionDurationFrames: 15,
      soundEffects: [],
      content: {
        icon: "diamond",
        title: "Did you know?",
        subtitle:
          "90% of information transmitted to the brain is visual.",
      },
    },
    {
      id: "problem",
      template: "bullets",
      startSec: 3,
      endSec: 7,
      transition: "fade",
      transitionDurationFrames: 15,
      soundEffects: [],
      content: {
        heading: "The Problem",
        title: "Static content gets ignored.",
        bullets: [
          { text: "Low engagement rates", icon: "line" },
          { text: "Forgettable messaging", icon: "line" },
          { text: "Lost conversions", icon: "line" },
        ],
      },
    },
    {
      id: "solution",
      template: "title",
      startSec: 7,
      endSec: 11,
      transition: "slide-up",
      transitionDurationFrames: 15,
      soundEffects: [],
      content: {
        heading: "The Solution",
        title: "Explainer videos that convert.",
        icon: "arrow-right",
        subtitle: "Simple. Clear. Effective.",
      },
    },
    {
      id: "how-it-works",
      template: "steps",
      startSec: 11,
      endSec: 16,
      transition: "fade",
      transitionDurationFrames: 15,
      soundEffects: [],
      content: {
        heading: "How It Works",
        steps: [
          { num: "01", label: "Script your message" },
          { num: "02", label: "Design the visuals" },
          { num: "03", label: "Animate with code" },
        ],
        icon: "check",
      },
    },
    {
      id: "cta",
      template: "cta",
      startSec: 16,
      endSec: 19,
      transition: "slide-right",
      transitionDurationFrames: 15,
      soundEffects: [],
      content: {
        icon: "circle",
        title: "Start creating today.",
        buttonText: "Get Started",
      },
    },
  ],
};
