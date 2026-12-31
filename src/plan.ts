// 5-month gifted stage-B practice plan (21 weeks), adaptive to weak types from the log
import type { ExerciseLog } from './storage'
import { GTYPES, type GType } from './gifted'
import { t } from './i18n'

export const PLAN_WEEKS = 21
export type PhaseId = 'intro' | 'build' | 'boost' | 'mocks' | 'rest'
export type Phase = { id: PhaseId; name: string; from: number; to: number; days: number[]; goal: string }

const PHASE_SCHED: readonly { id: PhaseId; from: number; to: number; days: number[] }[] = [
  { id: 'intro', from: 1, to: 4, days: [0, 2, 4] },
  { id: 'build', from: 5, to: 10, days: [0, 1, 3, 4] },
  { id: 'boost', from: 11, to: 16, days: [0, 1, 3, 4] },
  { id: 'mocks', from: 17, to: 20, days: [0, 1, 3, 4] },
  { id: 'rest', from: 21, to: 21, days: [0, 2] },
]

export function getPhases(): Phase[] {
  const tr = t().planPhases
  return PHASE_SCHED.map((s) => {
    const meta = tr.find((p) => p.id === s.id)!
    return { ...s, name: meta.name, goal: meta.goal }
  })
}

export type Task =
  | { kind: 'rest'; text: string }
  | { kind: 'practice'; type: GType | 'mixed'; text: string; minutes: number }
  | { kind: 'mock'; text: string; minutes: number }
  | { kind: 'done'; text: string }

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export function weekOf(start: Date, d: Date): number {
  return Math.floor((startOfDay(d).getTime() - startOfDay(start).getTime()) / (7 * 86400000)) + 1
}
export function phaseOf(week: number): Phase | null {
  return getPhases().find((p) => week >= p.from && week <= p.to) || null
}

/** Weakest gifted types, by first-try rate over the last 21 days (needs 5+ answers per type). */
export function weakTypes(log: ExerciseLog[], now: number): GType[] {
  const rs = log.filter((r) => r.area === 'gifted' && r.at >= now - 21 * 86400000)
  const st = GTYPES.map((tp) => {
    const x = rs.filter((r) => r.type === 'g:' + tp)
    return { t: tp, n: x.length, p: x.length ? x.filter((r) => r.outcome === 'first').length / x.length : 1 }
  }).filter((s) => s.n >= 5)
  return st.sort((a, b) => a.p - b.p).map((s) => s.t)
}

function sessionIndex(start: Date, d: Date): number {
  let n = 0
  for (let x = startOfDay(start); x < startOfDay(d); x = new Date(x.getFullYear(), x.getMonth(), x.getDate() + 1)) {
    if (isPracticeDay(start, x)) n++
  }
  return n
}

export function isPracticeDay(start: Date, d: Date): boolean {
  const ph = phaseOf(weekOf(start, d))
  if (!ph) return false
  if (startOfDay(d).getTime() === startOfDay(start).getTime()) return true
  return ph.days.includes(d.getDay())
}

export function taskFor(start: Date, d: Date, log: ExerciseLog[]): Task {
  const s = t()
  const week = weekOf(start, d)
  const ph = phaseOf(week)
  if (week > PLAN_WEEKS) return { kind: 'done', text: s.planDoneText }
  if (!ph || week < 1) return { kind: 'rest', text: s.planNotStartedText }
  if (!isPracticeDay(start, d)) return { kind: 'rest', text: s.planRestText }
  const idx = sessionIndex(start, d)
  const weak = weakTypes(log, d.getTime())
  const rot = GTYPES[idx % GTYPES.length]
  const isMockDay = d.getDay() === 4 && ((ph.id === 'boost' && week % 2 === 0) || ph.id === 'mocks')
  if (isMockDay) return { kind: 'mock', text: s.planMockText, minutes: 70 }
  if (ph.id === 'intro') return { kind: 'practice', type: rot, minutes: 15, text: s.planPracticeIntro(s.gtypeShort[rot]) }
  if (ph.id === 'build') {
    if (idx % 3 === 2 && weak[0]) return { kind: 'practice', type: weak[0], minutes: 20, text: s.planPracticeWeak(s.gtypeShort[weak[0]]) }
    if (idx % 4 === 3) return { kind: 'practice', type: 'mixed', minutes: 20, text: s.planPracticeMixed }
    return { kind: 'practice', type: rot, minutes: 20, text: s.planPracticeRot(s.gtypeShort[rot]) }
  }
  if (ph.id === 'rest') return { kind: 'practice', type: 'mixed', minutes: 10, text: s.planPracticeRestWeek }
  const w = weak[idx % Math.max(1, Math.min(2, weak.length))] || rot
  if (idx % 3 === 0) return { kind: 'practice', type: 'mixed', minutes: 20, text: s.planPracticeMixed }
  return { kind: 'practice', type: w, minutes: 20, text: s.planPracticeFocus(s.gtypeShort[w]) }
}

/** A practice day counts as done with 10+ gifted answers that day (or a mock). */
export function progress(start: Date, today: Date, log: ExerciseLog[]): { planned: number; done: number; todayDone: boolean } {
  const cnt: Record<string, number> = {}
  log.filter((r) => r.area === 'gifted').forEach((r) => (cnt[r.date] = (cnt[r.date] || 0) + 1))
  let planned = 0, done = 0
  for (let x = startOfDay(start); x <= startOfDay(today); x = new Date(x.getFullYear(), x.getMonth(), x.getDate() + 1)) {
    if (!isPracticeDay(start, x)) continue
    planned++
    if ((cnt[dayKey(x)] || 0) >= 10) done++
  }
  return { planned, done, todayDone: (cnt[dayKey(today)] || 0) >= 10 }
}
