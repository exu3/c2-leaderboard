import type { DisplayFormat } from "./db";

export const DISPLAY_FORMATS: { value: DisplayFormat; label: string }[] = [
  { value: "full", label: "John Smith" },
  { value: "initial_last", label: "J. Smith" },
  { value: "first_initial", label: "John S." },
  { value: "first", label: "John" },
];

export function displayName(first: string, last: string, fmt: DisplayFormat): string {
  const f = first.trim();
  const l = last.trim();
  if (!f) return l || "Anonymous";
  switch (fmt) {
    case "full":
      return l ? `${f} ${l}` : f;
    case "initial_last":
      return l ? `${f[0]}. ${l}` : f;
    case "first_initial":
      return l ? `${f} ${l[0]}.` : f;
    case "first":
    default:
      return f;
  }
}

export const fmtMeters = (m: number) => Math.floor(m).toLocaleString("en-US");
export const fmtUsd = (d: number) =>
  d.toLocaleString("en-US", { style: "currency", currency: "USD" });
