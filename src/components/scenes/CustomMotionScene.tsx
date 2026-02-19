import React, { useMemo } from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import { useCurrentFrame, useVideoConfig, AbsoluteFill, spring, interpolate } from "remotion";
import type {
  SceneContent,
  Theme,
  CustomMotionElement,
  CustomMotionConfig,
} from "../../types/schema";
import {
  resolveColor,
  resolveAnimations,
  regularPolygon,
  pointsToSvg,
  seededRandom,
  arcPath,
  sectorPath,
  lerpColor,
  curvedConnectionPath,
  type ResolvedAnimState,
} from "../../utils/motion";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

// ── Node position map for connection lookups ──
type NodeMap = Map<string, { x: number; y: number }>;

/**
 * Custom Motion Scene — declarative SVG motion graphics renderer.
 *
 * Interprets a JSON array of typed element descriptors with animation params
 * into animated SVG. Supports rich composites: particle fields, radial bursts,
 * gradient backgrounds, arcs, text elements, sweep masks, and curved connections.
 */
export const CustomMotionScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const config: CustomMotionConfig | undefined = content.customMotion;
  if (!config) {
    return (
      <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 60,
            fontFamily,
          }}
        >
          {content.title && (
            <TextReveal
              text={content.title}
              fontSize={56}
              fontWeight={700}
              color={theme.textColor}
              delay={8}
            />
          )}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  const centered = (config.coordinateSpace ?? "centered") === "centered";
  const cx = width / 2;
  const cy = height / 2;

  const resolveX = (x: number | undefined) =>
    centered ? cx + (x ?? 0) : (x ?? 0);
  const resolveY = (y: number | undefined) =>
    centered ? cy + (y ?? 0) : (y ?? 0);

  // ── Pass 1: build node position map ──
  const nodeMap = useMemo(() => {
    const map: NodeMap = new Map();
    const collectNodes = (elements: CustomMotionElement[]) => {
      for (const el of elements) {
        if (el.type === "node" && el.id) {
          map.set(el.id, { x: resolveX(el.x), y: resolveY(el.y) });
        }
        if (el.type === "group" && el.children) {
          collectNodes(el.children);
        }
      }
    };
    collectNodes(config.elements);
    return map;
  }, [config.elements, cx, cy, centered]);

  // ── Unique filter ID to avoid SVG clashes ──
  const filterId = useMemo(() => `cm-${Math.random().toString(36).slice(2, 8)}`, []);

  // ── Element renderer ──
  const renderElement = (
    el: CustomMotionElement,
    index: number,
    staggerOffset: number,
  ): React.ReactNode => {
    const animsWithStagger = el.animations?.map((a) => ({
      ...a,
      delay: (a.delay ?? 0) + staggerOffset,
    }));
    const anim = resolveAnimations(animsWithStagger, frame, fps, index);
    const fillColor = resolveColor(el.fill, theme);
    const strokeColor = resolveColor(el.stroke ?? "accent", theme);
    const sw = el.strokeWidth ?? 1;
    const baseOpacity = el.opacity ?? 1;
    const opacity = baseOpacity * anim.opacity;
    const dash = el.strokeDasharray;

    // Blur filter reference
    const blurFilter = anim.blurPx > 0.5
      ? `url(#${filterId}-blur-${index})`
      : undefined;

    // Glow filter for glow-pulse
    const glowFilter = anim.glowIntensity > 0.1
      ? `url(#${filterId}-glow)`
      : undefined;

    const px = resolveX(el.x);
    const py = resolveY(el.y);

    switch (el.type) {
      // ── SVG Primitives ──
      case "circle": {
        const r = el.r ?? 10;
        const animR = anim.radiusProgress < 1 && el.animations?.some(a => a.type === "morph-radius")
          ? interpolate(anim.radiusProgress, [0, 1], [el.animations?.find(a => a.type === "morph-radius")?.fromRadius ?? r * 0.3, el.animations?.find(a => a.type === "morph-radius")?.toRadius ?? r])
          : r * anim.scale;
        return (
          <circle
            key={`el-${index}`}
            cx={px + anim.translateX}
            cy={py + anim.translateY}
            r={animR}
            fill={fillColor ?? "none"}
            stroke={sw > 0 ? strokeColor : "none"}
            strokeWidth={sw}
            opacity={opacity}
            strokeDasharray={dash}
            filter={blurFilter}
          />
        );
      }

      case "rect":
        return (
          <rect
            key={`el-${index}`}
            x={px - ((el.width ?? 20) / 2) * anim.scale + anim.translateX}
            y={py - ((el.height ?? 20) / 2) * anim.scale + anim.translateY}
            width={(el.width ?? 20) * anim.scale}
            height={(el.height ?? 20) * anim.scale}
            rx={4}
            fill={fillColor ?? "none"}
            stroke={strokeColor}
            strokeWidth={sw}
            opacity={opacity}
            strokeDasharray={dash}
            filter={blurFilter}
            transform={
              anim.rotate || el.rotation
                ? `rotate(${(el.rotation ?? 0) + anim.rotate} ${px + anim.translateX} ${py + anim.translateY})`
                : undefined
            }
          />
        );

      case "line": {
        const x1 = px + anim.translateX;
        const y1 = py + anim.translateY;
        const x2Full = resolveX(el.x2) + anim.translateX;
        const y2Full = resolveY(el.y2) + anim.translateY;
        const x2 = x1 + (x2Full - x1) * anim.drawProgress;
        const y2 = y1 + (y2Full - y1) * anim.drawProgress;
        return (
          <line
            key={`el-${index}`}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={strokeColor}
            strokeWidth={sw}
            opacity={opacity}
            strokeDasharray={dash}
            strokeLinecap="round"
            filter={blurFilter}
          />
        );
      }

      case "polygon": {
        const sides = el.sides ?? 6;
        const r = (el.r ?? 40) * anim.scale;
        const rot = ((el.rotation ?? 0) + anim.rotate) * (Math.PI / 180);
        const pts = regularPolygon(px + anim.translateX, py + anim.translateY, r, sides, rot);
        return (
          <polygon
            key={`el-${index}`}
            points={pointsToSvg(pts)}
            fill={fillColor ?? "none"}
            stroke={strokeColor}
            strokeWidth={sw}
            opacity={opacity}
            strokeDasharray={dash}
            strokeLinejoin="round"
            filter={blurFilter}
          />
        );
      }

      case "path":
        return (
          <path
            key={`el-${index}`}
            d={el.d ?? ""}
            fill={fillColor ?? "none"}
            stroke={strokeColor}
            strokeWidth={sw}
            opacity={opacity}
            strokeDasharray={dash}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={blurFilter}
            transform={`translate(${anim.translateX}, ${anim.translateY}) scale(${anim.scale})`}
          />
        );

      // ── Arc ──
      case "arc": {
        const r = (el.r ?? 100) * anim.scale;
        const startA = el.startAngle ?? 0;
        const endA = el.endAngle ?? 180;
        const animEndA = startA + (endA - startA) * anim.drawProgress;
        const arcPx = px + anim.translateX;
        const arcPy = py + anim.translateY;
        const d = fillColor && fillColor !== "none"
          ? sectorPath(arcPx, arcPy, r, startA + anim.rotate, animEndA + anim.rotate)
          : arcPath(arcPx, arcPy, r, startA + anim.rotate, animEndA + anim.rotate);
        return (
          <path
            key={`el-${index}`}
            d={d}
            fill={fillColor && fillColor !== "none" ? fillColor : "none"}
            stroke={fillColor && fillColor !== "none" ? "none" : strokeColor}
            strokeWidth={sw}
            opacity={opacity}
            strokeDasharray={dash}
            strokeLinecap="round"
            filter={blurFilter}
          />
        );
      }

      // ── Text Element ──
      case "text-element": {
        const text = el.text ?? "";
        const fs = (el.fontSize ?? 24) * anim.scale;
        const fw = el.fontWeight ?? 700;
        const anchor = el.textAnchor ?? "middle";
        // Typewriter: reveal characters progressively
        const displayText = anim.drawProgress < 1 && el.animations?.some(a => a.type === "typewriter")
          ? text.slice(0, Math.floor(text.length * Math.min(1, anim.drawProgress)))
          : text;
        return (
          <text
            key={`el-${index}`}
            x={px + anim.translateX}
            y={py + anim.translateY}
            textAnchor={anchor}
            dominantBaseline="central"
            fill={fillColor && fillColor !== "none" ? fillColor : strokeColor}
            fontSize={fs}
            fontWeight={fw}
            fontFamily={fontFamily}
            opacity={opacity}
            filter={blurFilter}
          >
            {displayText}
          </text>
        );
      }

      // ── Particle Field ──
      case "particle-field": {
        const count = el.count ?? 40;
        const seed = el.seed ?? index * 17 + 42;
        const rng = seededRandom(seed);
        const pSize = el.particleSize ?? 3;
        const fieldR = el.r ?? 400;

        return (
          <React.Fragment key={`el-${index}`}>
            {Array.from({ length: count }, (_, pi) => {
              const angle = rng() * Math.PI * 2;
              const dist = rng() * fieldR;
              const ppx = px + Math.cos(angle) * dist + anim.translateX;
              const ppy = py + Math.sin(angle) * dist + anim.translateY;
              const size = (pSize * 0.4 + rng() * pSize * 0.6) * anim.scale;
              const pDelay = Math.floor(rng() * 20) + staggerOffset;
              const pProgress = spring({
                frame,
                fps,
                delay: pDelay,
                config: { damping: 12, stiffness: 100, mass: 0.6 },
              });
              const pOp = interpolate(pProgress, [0, 0.3, 1], [0, 0.6, 0.15 + rng() * 0.35]) * baseOpacity;
              const pScale = interpolate(pProgress, [0, 0.5, 1], [0, 1.3, 1]);
              // Subtle drift
              const driftX = Math.sin(frame * 0.015 + pi * 0.7) * 5;
              const driftY = Math.cos(frame * 0.012 + pi * 0.5) * 4;

              return rng() > 0.7 ? (
                // Diamond particles for variety
                <rect
                  key={`pf-${index}-${pi}`}
                  x={ppx + driftX - size * pScale}
                  y={ppy + driftY - size * pScale}
                  width={size * pScale * 2}
                  height={size * pScale * 2}
                  fill={strokeColor}
                  opacity={pOp}
                  transform={`rotate(45 ${ppx + driftX} ${ppy + driftY})`}
                />
              ) : (
                <circle
                  key={`pf-${index}-${pi}`}
                  cx={ppx + driftX}
                  cy={ppy + driftY}
                  r={size * pScale}
                  fill={strokeColor}
                  opacity={pOp}
                />
              );
            })}
          </React.Fragment>
        );
      }

      // ── Radial Burst ──
      case "radial-burst": {
        const rayCount = el.rayCount ?? 24;
        const innerR = (el.innerRadius ?? 30) * anim.scale;
        const outerR = (el.outerRadius ?? 350) * anim.scale;
        const burstX = px + anim.translateX;
        const burstY = py + anim.translateY;

        return (
          <React.Fragment key={`el-${index}`}>
            {Array.from({ length: rayCount }, (_, ri) => {
              const angle = (ri / rayCount) * Math.PI * 2 + anim.rotate * (Math.PI / 180);
              const rayDelay = Math.floor(ri * 0.5) + staggerOffset;
              const rayProgress = spring({
                frame,
                fps,
                delay: rayDelay,
                config: { damping: 20, stiffness: 80, mass: 0.8 },
              });
              const rayLen = interpolate(rayProgress, [0, 1], [0, outerR - innerR]);
              const rayOp = interpolate(rayProgress, [0, 0.3, 0.7, 1], [0, 0.5, 0.3, 0.08 + (ri % 3 === 0 ? 0.12 : 0)]) * baseOpacity;
              const rayWidth = ri % 3 === 0 ? sw * 2 : sw * 0.6;

              return (
                <line
                  key={`rb-${index}-${ri}`}
                  x1={burstX + Math.cos(angle) * innerR}
                  y1={burstY + Math.sin(angle) * innerR}
                  x2={burstX + Math.cos(angle) * (innerR + rayLen)}
                  y2={burstY + Math.sin(angle) * (innerR + rayLen)}
                  stroke={strokeColor}
                  strokeWidth={rayWidth}
                  opacity={rayOp}
                  strokeLinecap="round"
                />
              );
            })}
            {/* Center glow */}
            <circle
              cx={burstX}
              cy={burstY}
              r={innerR * 2}
              fill={strokeColor}
              opacity={opacity * 0.05}
              filter={`url(#${filterId}-glow)`}
            />
          </React.Fragment>
        );
      }

      // ── Gradient Background ──
      case "gradient-bg": {
        const colors = (el.gradientColors ?? ["accent", "highlight"]).map(c => resolveColor(c, theme));
        const angle = (el.gradientAngle ?? 135) + anim.rotate;
        const gradId = `${filterId}-grad-${index}`;
        const rad = angle * (Math.PI / 180);
        const x1 = 0.5 - Math.cos(rad) * 0.5;
        const y1 = 0.5 - Math.sin(rad) * 0.5;
        const x2 = 0.5 + Math.cos(rad) * 0.5;
        const y2 = 0.5 + Math.sin(rad) * 0.5;

        return (
          <React.Fragment key={`el-${index}`}>
            <defs>
              <linearGradient id={gradId} x1={x1} y1={y1} x2={x2} y2={y2}>
                {colors.map((c, ci) => (
                  <stop
                    key={ci}
                    offset={`${(ci / (colors.length - 1)) * 100}%`}
                    stopColor={c}
                    stopOpacity={opacity}
                  />
                ))}
              </linearGradient>
            </defs>
            <rect
              x={0} y={0}
              width={width} height={height}
              fill={`url(#${gradId})`}
              opacity={opacity * anim.scale}
              filter={blurFilter}
            />
          </React.Fragment>
        );
      }

      // ── Sweep Mask ──
      case "sweep-mask": {
        const sweepEnd = (el.sweepAngle ?? 360) * anim.drawProgress;
        const r = el.r ?? Math.max(width, height);
        const smX = px + anim.translateX;
        const smY = py + anim.translateY;

        if (sweepEnd < 1) return null;
        return (
          <path
            key={`el-${index}`}
            d={sectorPath(smX, smY, r, 0, sweepEnd)}
            fill={fillColor && fillColor !== "none" ? fillColor : strokeColor}
            opacity={opacity * 0.06}
            filter={blurFilter}
          />
        );
      }

      // ── Composite: Group ──
      case "group":
        return (
          <g
            key={`el-${index}`}
            opacity={opacity}
            transform={`translate(${anim.translateX}, ${anim.translateY}) rotate(${anim.rotate} ${px} ${py}) scale(${anim.scale})`}
            filter={blurFilter}
          >
            {(el.children ?? []).map((child, ci) =>
              renderElement(child, index * 100 + ci, staggerOffset + ci * 4),
            )}
          </g>
        );

      // ── Composite: Node ──
      case "node": {
        const size = (el.nodeSize ?? 8) * anim.scale;
        const shape = el.nodeShape ?? "circle";
        const nx = px + anim.translateX;
        const ny = py + anim.translateY;

        return (
          <React.Fragment key={`el-${index}`}>
            {/* Node marker — bold, solid, confident */}
            {shape === "diamond" ? (
              <rect
                x={nx - size * 0.8}
                y={ny - size * 0.8}
                width={size * 1.6}
                height={size * 1.6}
                fill={strokeColor}
                opacity={opacity}
                transform={`rotate(45 ${nx} ${ny})`}
                filter={blurFilter}
              />
            ) : shape === "square" ? (
              <rect
                x={nx - size}
                y={ny - size}
                width={size * 2}
                height={size * 2}
                fill={strokeColor}
                opacity={opacity}
                rx={4}
                filter={blurFilter}
              />
            ) : (
              <circle
                cx={nx}
                cy={ny}
                r={size}
                fill={strokeColor}
                opacity={opacity}
                filter={blurFilter}
              />
            )}
            {/* Label — clean, readable */}
            {el.label && (
              <text
                x={nx}
                y={ny + size + 24}
                textAnchor="middle"
                fill={resolveColor("text", theme)}
                fontSize={17}
                fontWeight={700}
                fontFamily={fontFamily}
                opacity={opacity * 0.9}
                letterSpacing={0.5}
              >
                {el.label.toUpperCase()}
              </text>
            )}
          </React.Fragment>
        );
      }

      // ── Composite: Connection ──
      case "connection": {
        const from = el.fromId ? nodeMap.get(el.fromId) : null;
        const to = el.toId ? nodeMap.get(el.toId) : null;
        if (!from || !to) return null;

        const connOpacity = opacity * (el.opacity ?? 0.6);
        const connSW = el.strokeWidth ?? 2.5;

        if (el.curved) {
          const intensity = el.curveIntensity ?? 0.3;
          const fullPath = curvedConnectionPath(from.x, from.y, to.x, to.y, intensity);
          const pathLen = Math.sqrt((to.x - from.x) ** 2 + (to.y - from.y) ** 2) * 1.3;
          const dashLen = pathLen * anim.drawProgress;
          return (
            <path
              key={`el-${index}`}
              d={fullPath}
              fill="none"
              stroke={strokeColor}
              strokeWidth={connSW}
              opacity={connOpacity}
              strokeDasharray={`${dashLen} ${pathLen}`}
              strokeLinecap="round"
            />
          );
        }

        // Straight connection
        const x1 = from.x;
        const y1 = from.y;
        const x2 = from.x + (to.x - from.x) * anim.drawProgress;
        const y2 = from.y + (to.y - from.y) * anim.drawProgress;

        return (
          <line
            key={`el-${index}`}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={strokeColor}
            strokeWidth={connSW}
            opacity={connOpacity}
            strokeDasharray={dash}
            strokeLinecap="round"
          />
        );
      }

      // ── Composite: Ring ──
      case "ring": {
        const r = (el.r ?? 200) * anim.scale;
        const ringX = px + anim.translateX;
        const ringY = py + anim.translateY;
        const tc = el.tickCount ?? 0;
        const major = el.majorEvery ?? 6;
        const ringRotation = anim.rotate * (Math.PI / 180);

        return (
          <React.Fragment key={`el-${index}`}>
            <circle
              cx={ringX}
              cy={ringY}
              r={r}
              fill="none"
              stroke={strokeColor}
              strokeWidth={el.strokeWidth ?? 0.8}
              opacity={opacity}
              strokeDasharray={dash}
            />
            {tc > 0 &&
              Array.from({ length: tc }, (_, ti) => {
                const angle = (ti / tc) * Math.PI * 2 - Math.PI / 2 + ringRotation;
                const isMajor = ti % major === 0;
                const inner = r - (isMajor ? 14 : 7);
                const outer = r + (isMajor ? 6 : 3);
                return (
                  <line
                    key={`tick-${index}-${ti}`}
                    x1={ringX + Math.cos(angle) * inner}
                    y1={ringY + Math.sin(angle) * inner}
                    x2={ringX + Math.cos(angle) * outer}
                    y2={ringY + Math.sin(angle) * outer}
                    stroke={strokeColor}
                    strokeWidth={isMajor ? 1.5 : 0.5}
                    opacity={opacity * (isMajor ? 0.6 : 0.25)}
                    strokeLinecap="round"
                  />
                );
              })}
          </React.Fragment>
        );
      }

      // ── Composite: Crosshair ──
      case "crosshair": {
        const chX = px + anim.translateX;
        const chY = py + anim.translateY;
        const chOpacity = opacity * (el.opacity ?? 0.15);
        const s = anim.scale;

        return (
          <React.Fragment key={`el-${index}`}>
            <circle cx={chX} cy={chY} r={4 * s} fill={strokeColor} opacity={chOpacity * 3} />
            <circle cx={chX} cy={chY} r={16 * s} fill="none" stroke={strokeColor} strokeWidth={1} opacity={chOpacity * 2} />
            {[[-28,0,-8,0],[8,0,28,0],[0,-28,0,-8],[0,8,0,28]].map(([dx1,dy1,dx2,dy2], i) => (
              <line key={`ch-${index}-${i}`} x1={chX+dx1*s} y1={chY+dy1*s} x2={chX+dx2*s} y2={chY+dy2*s} stroke={strokeColor} strokeWidth={1} opacity={chOpacity*2} strokeLinecap="round" />
            ))}
          </React.Fragment>
        );
      }

      // ── Composite: Grid Line ──
      case "grid-line": {
        const dir = el.direction ?? "horizontal";
        let lx1: number, ly1: number, lx2: number, ly2: number;

        if (dir === "horizontal") {
          lx1 = 0; ly1 = py + anim.translateY; lx2 = width; ly2 = ly1;
        } else if (dir === "vertical") {
          lx1 = px + anim.translateX; ly1 = 0; lx2 = lx1; ly2 = height;
        } else if (dir === "diagonal-tl") {
          lx1 = cx - 700; ly1 = cy - 700; lx2 = cx + 700; ly2 = cy + 700;
        } else {
          lx1 = cx + 700; ly1 = cy - 700; lx2 = cx - 700; ly2 = cy + 700;
        }

        return (
          <line
            key={`el-${index}`}
            x1={lx1} y1={ly1} x2={lx2} y2={ly2}
            stroke={strokeColor}
            strokeWidth={el.strokeWidth ?? 0.4}
            opacity={opacity * (el.opacity ?? 0.06)}
            strokeDasharray={dash ?? "4 8"}
          />
        );
      }

      default:
        return null;
    }
  };

  // Dynamic blur filter definitions
  const blurDefs = useMemo(() => {
    const defs: React.ReactNode[] = [];
    config.elements.forEach((el, i) => {
      if (el.animations?.some(a => a.type === "blur-in")) {
        // We'll add unique blur filters per element
        defs.push(
          <filter key={`blur-${i}`} id={`${filterId}-blur-${i}`}>
            <feGaussianBlur stdDeviation="6" />
          </filter>
        );
      }
    });
    return defs;
  }, [config.elements, filterId]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* SVG layer */}
      <AbsoluteFill>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
        >
          <defs>
            {/* Main glow filter — reusable */}
            <filter id={`${filterId}-glow`}>
              <feGaussianBlur stdDeviation="6" />
            </filter>
            {/* Stronger glow for emphasis */}
            <filter id={`${filterId}-glow-strong`}>
              <feGaussianBlur stdDeviation="12" />
            </filter>
            {blurDefs}
          </defs>

          {config.elements.map((el, i) => renderElement(el, i, 0))}
        </svg>
      </AbsoluteFill>

      {/* Gradient scrim at bottom — captions overlay reads over graphics */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(to bottom, transparent 60%, ${theme.backgroundColor}bb 78%, ${theme.backgroundColor} 92%)`,
          pointerEvents: "none" as const,
        }}
      />
    </AbsoluteFill>
  );
};
