export const GYM_NAME = process.env.NEXT_PUBLIC_GYM_NAME || "Our Gym";
export const CHALLENGE_START = process.env.CHALLENGE_START || "2026-11-26";
export const CHALLENGE_END = process.env.CHALLENGE_END || "2026-12-24";

/** Concept2 result types that count. dynamic/slides are RowErg variants. */
export const COUNTED_TYPES = ["rower", "dynamic", "slides", "skierg", "bike"] as const;
/** BikeErg meters count half toward the challenge and donations. */
export const HALF_TYPES = ["bike"];

export function appUrl(fallbackOrigin?: string) {
  return (process.env.APP_URL || fallbackOrigin || "http://localhost:3000").replace(/\/$/, "");
}

export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}
