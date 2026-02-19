import React from "react";
import type { SceneConfig, Theme } from "../../types/schema";
import { TitleScene } from "./TitleScene";
import { BulletScene } from "./BulletScene";
import { StepsScene } from "./StepsScene";
import { QuoteScene } from "./QuoteScene";
import { SubheadsScene } from "./SubheadsScene";
import { CTAScene } from "./CTAScene";
import { StatScene } from "./StatScene";
import { ComparisonScene } from "./ComparisonScene";
import { BarChartScene } from "./BarChartScene";
import { ParticleBurstScene } from "./ParticleBurstScene";
import { GeometricFlowScene } from "./GeometricFlowScene";
import { MorphShapesScene } from "./MorphShapesScene";
import { RadialRevealScene } from "./RadialRevealScene";
import { CustomMotionScene } from "./CustomMotionScene";
import { ImageRevealScene } from "./ImageRevealScene";
import { DividerScene } from "./DividerScene";
import { BlankScene } from "./BlankScene";
// Narrative props
import { FloatingCardScene } from "./FloatingCardScene";
import { ProgressMeterScene } from "./ProgressMeterScene";
import { FlowDiagramScene } from "./FlowDiagramScene";

type Props = { scene: SceneConfig; theme: Theme };

export const SceneRenderer: React.FC<Props> = ({ scene, theme }) => {
  const { content } = scene;

  switch (scene.template) {
    // Text-focused
    case "title":
      return <TitleScene content={content} theme={theme} />;
    case "bullets":
      return <BulletScene content={content} theme={theme} />;
    case "steps":
      return <StepsScene content={content} theme={theme} />;
    case "quote":
      return <QuoteScene content={content} theme={theme} />;
    case "subheads":
      return <SubheadsScene content={content} theme={theme} />;
    case "cta":
      return <CTAScene content={content} theme={theme} />;

    // Data & stats
    case "stat":
      return <StatScene content={content} theme={theme} />;
    case "comparison":
      return <ComparisonScene content={content} theme={theme} />;
    case "bar-chart":
      return <BarChartScene content={content} theme={theme} />;

    // Motion graphics
    case "particle-burst":
      return <ParticleBurstScene content={content} theme={theme} />;
    case "geometric-flow":
      return <GeometricFlowScene content={content} theme={theme} />;
    case "morph-shapes":
      return <MorphShapesScene content={content} theme={theme} />;
    case "radial-reveal":
      return <RadialRevealScene content={content} theme={theme} />;
    case "custom-motion":
      return <CustomMotionScene content={content} theme={theme} />;

    // Narrative props
    case "floating-card":
      return <FloatingCardScene content={content} theme={theme} />;
    case "progress-meter":
      return <ProgressMeterScene content={content} theme={theme} />;
    case "flow-diagram":
      return <FlowDiagramScene content={content} theme={theme} />;

    // Media
    case "image-reveal":
      return <ImageRevealScene content={content} theme={theme} />;

    // Structural
    case "divider":
      return <DividerScene content={content} theme={theme} />;
    case "blank":
      return <BlankScene content={content} theme={theme} />;
  }
};
