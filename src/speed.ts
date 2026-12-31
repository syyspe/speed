export function formatSpeed(metresPerSecond: number | null): string {
  if (metresPerSecond === null) return '--'
  return String(Math.round(metresPerSecond * 3.6))
}
