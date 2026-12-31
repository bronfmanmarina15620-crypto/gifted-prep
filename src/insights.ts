// Parent insights: per-exercise log view, automatic conclusions and a bottom line
import type { ExerciseLog } from './storage'
import { t } from './i18n'

type Label = (type: string) => string
const DAY = 86400000

export function secs(ms: number): string {
  if (!ms) return '—'
  const u = t()
  const s = Math.round(ms / 1000)
  return s < 60 ? u.insSec(s) : u.insMin(Math.floor(s / 60), String(s % 60).padStart(2, '0'))
}
const esc = (s: string) => s.replace(/</g, '&lt;')
const median = (xs: number[]) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : 0 }

type TStat = { type: string; n: number; first: number; help: number; firstPct: number }
function byType(rows: ExerciseLog[]): TStat[] {
  const m: Record<string, ExerciseLog[]> = {}
  rows.forEach((r) => (m[r.type] ||= []).push(r))
  return Object.entries(m).map(([type, rs]) => {
    const first = rs.filter((r) => r.outcome === 'first').length
    return { type, n: rs.length, first, help: rs.filter((r) => r.outcome === 'help').length, firstPct: Math.round((first / rs.length) * 100) }
  })
}

export function conclusions(log: ExerciseLog[], label: Label, now = Date.now()): { bottom: string; points: string[] } {
  const u = t()
  const recent = log.filter((r) => r.at >= now - 14 * DAY)
  if (recent.length < 5) return { bottom: u.insNotEnough, points: [] }
  const points: string[] = []
  const ts = byType(recent).filter((x) => x.n >= 5).sort((a, b) => a.firstPct - b.firstPct)
  const weak = ts[0], strong = ts[ts.length - 1]
  if (ts.length >= 2) {
    points.push(u.insStrongest(label(strong.type), strong.firstPct))
    points.push(u.insHardest(label(weak.type), weak.firstPct, weak.help))
  }
  const days = [...new Set(recent.map((r) => r.date))].sort()
  if (days.length >= 4) {
    const pct = (ds: string[]) => { const rs = recent.filter((r) => ds.includes(r.date)); return Math.round((rs.filter((r) => r.outcome === 'first').length / rs.length) * 100) }
    const half = Math.floor(days.length / 2)
    const a = pct(days.slice(0, half)), b = pct(days.slice(half))
    points.push(b >= a + 8 ? u.insImproving(a, b) : b <= a - 8 ? u.insDeclining(a, b) : u.insSteady(b))
  }
  const slow: string[] = [], fast: string[] = []
  for (const x of ts) {
    const rs = recent.filter((r) => r.type === x.type && r.ms > 0)
    const med = median(rs.map((r) => r.ms))
    if (rs.length < 5 || !med) continue
    const sc = rs.filter((r) => r.outcome !== 'help' && r.ms > med * 2).length
    const fw = rs.filter((r) => r.outcome !== 'first' && r.ms < med * 0.5).length
    if (sc >= 2) slow.push(label(x.type))
    if (fw >= 2) fast.push(label(x.type))
  }
  if (slow.length) points.push(u.insSlowCorrect(slow.join(', ')))
  if (fast.length) points.push(u.insFastWrong(fast.join(', ')))
  const miss: Record<string, number> = {}
  recent.filter((r) => r.outcome !== 'first').forEach((r) => (miss[r.plain || r.itemId] = (miss[r.plain || r.itemId] || 0) + 1))
  const rep = Object.entries(miss).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3)
  if (rep.length) points.push(u.insRepeatedMiss(rep.map(([p, c]) => `"${esc(p)}" (${u.insTimes(c)})`).join(' · ')))
  const week = log.filter((r) => r.at >= now - 7 * DAY)
  const wp = week.length ? Math.round((week.filter((r) => r.outcome === 'first').length / week.length) * 100) : 0
  let bottom = week.length ? u.insWeekSummary(week.length, wp) : u.insWeekNone
  if (ts.length >= 2) bottom += u.insBottomBestFocus(label(strong.type), label(weak.type))
  if (fast.length) bottom += u.insBottomDontRush
  return { bottom, points }
}
