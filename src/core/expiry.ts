export type Urgency = 'unknown' | 'review' | 'critical' | 'warning' | 'stable'
function day(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
  const timestamp = Date.parse(value + 'T00:00:00Z')
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value ? timestamp / 86400000 : NaN
}
export function assessExpiry(expiry: string, today: string): Urgency {
  const remaining = day(expiry) - day(today)
  if (!Number.isFinite(remaining)) return 'unknown'
  if (remaining < 0) return 'review'
  if (remaining <= 1) return 'critical'
  if (remaining <= 3) return 'warning'
  return 'stable'
}
export function localDate(now = new Date()): string {
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-')
}
