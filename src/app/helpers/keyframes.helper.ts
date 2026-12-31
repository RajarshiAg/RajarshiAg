/** Reads a value off a line drawn through `stops`, holding still at either end. */
export function interpolate(
  progress: number,
  stops: readonly number[],
  values: readonly number[],
): number {
  const last = stops.length - 1;
  if (progress <= stops[0]) return values[0];
  if (progress >= stops[last]) return values[last];
  const next = stops.findIndex((stop) => stop > progress);
  const share = (progress - stops[next - 1]) / (stops[next] - stops[next - 1]);
  return values[next - 1] + (values[next] - values[next - 1]) * share;
}
