// Answer-key fixes for questions that were shown with a broken text (e.g. "-3 stickers" that RTL showed as "3").
// On load, attempts on the OLD text are re-scored against the corrected question; if the child's picks don't
// contain the corrected answer, the row is moved to data.voided (kept on the device, just not counted).
import type { Data, ExerciseLog } from './storage'
type Fix = { id: string; oldText: string; oldOptions: string[] }
const FIXES: Fix[] = [
  { id: 'wq15', oldText: 'בקופסה היו -9 מדבקות', oldOptions: ['3', '5', '4', '2'] },
  { id: 'wq26', oldText: 'בקופסה היו -6 מדבקות', oldOptions: ['6', '5', '7', '4'] },
  { id: 'wq89', oldText: 'בקופסה היו -3 מדבקות', oldOptions: ['4', '2', '3', '5'] },
  { id: 'wq108', oldText: 'בקופסה היו -4 מדבקות', oldOptions: ['4', '5', '7', '6'] },
]
const FIX_TIME = Date.parse('2026-11-19T23:59:00+02:00') // rows without text from before this deploy count as old
const L = 'אבגד'
type Item = { options: string[]; correct: number; plain: string }
export function rescore(r: ExerciseLog, f: Fix, it: Item): ExerciseLog | null {
  const vals = r.answers.map((a) => f.oldOptions[L.indexOf(a)])
  const right = it.options[it.correct]
  const p = vals.indexOf(right)
  if (p < 0) return null
  const answers = vals.slice(0, p + 1).map((v) => { const k = it.options.indexOf(v); return k < 0 ? '–' : L[k] })
  return { ...r, answers, attempts: p + 1, outcome: p === 0 ? 'first' : 'solved', plain: it.plain, fixed: f.oldText }
}
export function migrateFixed(d: Data, item: (id: string) => Item | undefined): boolean {
  let changed = false
  const log: ExerciseLog[] = []
  for (const r of d.log) {
    const f = FIXES.find((x) => x.id === r.itemId)
    const it = f && item(f.id)
    const old = f && it && !r.fixed && (r.plain ? r.plain.includes(f.oldText) : r.at < FIX_TIME)
    if (!old) { log.push(r); continue }
    changed = true
    const n = rescore(r, f!, it!)
    if (n) log.push(n)
    else (d.voided ||= []).push({ ...r, fixed: f!.oldText })
  }
  if (changed) d.log = log
  return changed
}
