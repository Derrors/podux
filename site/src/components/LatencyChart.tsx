import { useMemo } from "react";
import { Flex, Text } from "@radix-ui/themes";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  type DotItemDotProps,
} from "recharts";
import type { ProbePoint } from "../types/server";
import { parseProbeTime } from "../lib/probe";
import { formatClockTime } from "../lib/format";

interface ChartPoint {
  time: string;
  fullTime: string;
  ms: number;
}

function toChartPoints(points: ProbePoint[]): ChartPoint[] {
  return points
    .filter((p) => p.val >= 0)
    .map((p) => {
      const date = parseProbeTime(p.t);
      return {
        time: formatClockTime(date, false),
        fullTime: formatClockTime(date, true),
        ms: Math.round(p.val),
      };
    });
}

// ── Custom tooltip ────────────────────────────────────────────────────────────

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number; payload?: ChartPoint }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const displayLabel = payload[0]?.payload?.fullTime ?? label;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      style={{
        background: "var(--color-panel-solid)",
        border: "1px solid var(--gray-5)",
        borderRadius: 10,
        padding: "8px 12px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
      }}
    >
      <Text size="1" color="gray" style={{ fontVariantNumeric: "tabular-nums" }}>{displayLabel}</Text>
      <Flex align="center" gap="2" mt="1">
        <div
          style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green-9)" }}
        />
        <Text size="2" weight="bold" style={{ fontVariantNumeric: "tabular-nums" }}>{payload[0].value}ms</Text>
      </Flex>
    </motion.div>
  );
}

// ── Pulsing dot on the last data point ───────────────────────────────────────

interface DotProps {
  cx?: number;
  cy?: number;
  index?: number;
  dataLength: number;
  reducedMotion?: boolean;
}

function PulsingDot({ cx = 0, cy = 0, index = 0, dataLength, reducedMotion }: DotProps) {
  if (index !== dataLength - 1) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={4} fill="var(--green-9)" />
      {!reducedMotion && (
        <circle cx={cx} cy={cy} r={4} fill="var(--green-9)" opacity={0.5}>
          <animate attributeName="r" from="4" to="14" dur="1.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.5" to="0" dur="1.6s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
}

// ── Skeleton loader ───────────────────────────────────────────────────────────

function ChartSkeleton({ reducedMotion }: { reducedMotion?: boolean }) {
  // Fake wave path to mimic a latency curve
  const path = "M0,60 C20,55 40,70 60,50 C80,30 100,65 120,45 C140,25 160,55 180,40 C200,25 220,50 240,35 C260,20 280,45 300,30 C320,15 340,40 360,25";
  return (
    <svg width="100%" height={180} style={{ overflow: "hidden" }}>
      <defs>
        <linearGradient id="shimmer" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--gray-3)" />
          <stop offset="40%" stopColor="var(--gray-5)" />
          <stop offset="100%" stopColor="var(--gray-3)" />
          {!reducedMotion && (
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="-1 0"
              to="2 0"
              dur="1.4s"
              repeatCount="indefinite"
            />
          )}
        </linearGradient>
        <clipPath id="skeletonClip">
          <rect x="0" y="0" width="100%" height="100%" />
        </clipPath>
      </defs>
      {/* Fake grid lines */}
      {[40, 80, 120, 160].map((y) => (
        <line key={y} x1="52" y1={y} x2="100%" y2={y} stroke="var(--gray-3)" strokeDasharray="4 4" />
      ))}
      {/* Fake Y-axis labels */}
      {[40, 80, 120].map((y, i) => (
        <rect key={i} x="0" y={y - 6} width="36" height="10" rx="4" fill="url(#shimmer)" />
      ))}
      {/* Fake curve area */}
      <path
        d={`${path} L360,180 L0,180 Z`}
        fill="url(#shimmer)"
        opacity={0.5}
        clipPath="url(#skeletonClip)"
      />
      {/* Fake curve line */}
      <path d={path} fill="none" stroke="url(#shimmer)" strokeWidth="2" />
    </svg>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface LatencyChartProps {
  points: ProbePoint[];
  loading: boolean;
}

export function LatencyChart({ points, loading }: LatencyChartProps) {
  const { t } = useTranslation();
  const reducedMotion = Boolean(useReducedMotion());
  const data = useMemo(() => toChartPoints(points), [points]);
  // Remount (and replay the reveal animation) only when the data actually changed,
  // not on every poll that returns the same points.
  const lastPoint = points[points.length - 1];
  const dataKey = `${points.length}:${lastPoint?.t ?? ""}:${lastPoint?.val ?? ""}`;

  const isEmpty = !loading && data.length === 0;

  return (
    <div style={{ position: "relative", height: 180 }}>
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ position: "absolute", inset: 0 }}
          >
            <ChartSkeleton reducedMotion={reducedMotion} />
          </motion.div>
        ) : isEmpty ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <Text size="2" color="gray">{t("server.probeNoData")}</Text>
          </motion.div>
        ) : (
          <motion.div
            key={`chart-${dataKey}`}
            initial={{ opacity: 0, clipPath: reducedMotion ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: reducedMotion ? 0 : 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ position: "absolute", inset: 0 }}
          >
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--green-9)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--green-9)" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-4)" vertical={false} />

                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 11, fill: "var(--gray-11)" }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "var(--gray-11)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}ms`}
                  width="auto"
                />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: "var(--green-7)", strokeWidth: 1, strokeDasharray: "4 4" }}
                />

                <Area
                  type="monotone"
                  dataKey="ms"
                  stroke="var(--green-9)"
                  strokeWidth={2}
                  fill="url(#latencyGrad)"
                  dot={(props: DotItemDotProps) => (
                    <PulsingDot
                      key={props.index}
                      cx={props.cx}
                      cy={props.cy}
                      index={props.index}
                      dataLength={data.length}
                      reducedMotion={reducedMotion}
                    />
                  )}
                  activeDot={{
                    r: 5,
                    fill: "var(--green-9)",
                    stroke: "var(--color-panel-solid)",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={!reducedMotion}
                  animationDuration={900}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
