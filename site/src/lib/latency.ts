/** Shared latency thresholds matching development/ui-spec.md (<100ms green, 100-249ms amber, >=250ms red). */
export const LATENCY_ELEVATED_MS = 100;
export const LATENCY_HIGH_MS = 250;

export type LatencyTone = "green" | "amber" | "red";

export function getLatencyTone(latencyMs: number): LatencyTone {
  if (latencyMs < LATENCY_ELEVATED_MS) return "green";
  if (latencyMs < LATENCY_HIGH_MS) return "amber";
  return "red";
}

export function getLatencyColor(latencyMs: number): string {
  const tone = getLatencyTone(latencyMs);
  if (tone === "green") return "var(--green-11)";
  if (tone === "amber") return "var(--amber-11)";
  return "var(--red-11)";
}
