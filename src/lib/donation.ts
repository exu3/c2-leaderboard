/**
 * Concept2 Holiday Challenge donation rules:
 * - Nothing until the participant reaches the threshold (100k; 50k for kids/adaptive).
 * - Once reached: $0.02/km for the first `threshold` km, then $0.04/km beyond it.
 * `meters` must already have BikeErg meters halved.
 */
export function thresholdMeters(isKidAdaptive: boolean) {
  return isKidAdaptive ? 50_000 : 100_000;
}

export function donationFor(meters: number, isKidAdaptive: boolean): number {
  const threshold = thresholdMeters(isKidAdaptive);
  if (meters < threshold) return 0;
  const km = meters / 1000;
  const tkm = threshold / 1000;
  return tkm * 0.02 + (km - tkm) * 0.04;
}
