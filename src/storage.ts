// Everything stays on this device (localStorage). Nothing is sent anywhere.
export type ExerciseLog = {
  at: number; date: string; area: 'gifted'; type: string; itemId: string
  answers: string[]; attempts: number; ms: number; outcome: 'first' | 'solved' | 'help'; plain?: string
  fixed?: string // set when the question's answer key was corrected after this attempt
}
// v8: a mock also keeps its questions (answer index or null = skipped, f = flagged) for the "learn from mistakes" review.
// Older mocks have only at/ok/total; their questions are rebuilt from the log rows saved at the same moment.
export type MockItem = { id: string; a: number | null; f?: 1 }
export type Mock = { at: number; ok: number; total: number; mode?: 'full' | 'breaks' | 'single'; items?: MockItem[] }
export type Data = { log: ExerciseLog[]; pin?: string; planStart?: string; mocks: Mock[]; voided?: ExerciseLog[] }
const KEY = 'gifted-prep-v1'
export function load(): Data {
  try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { log: d.log || [], pin: d.pin, planStart: d.planStart, mocks: d.mocks || [], voided: d.voided } }
  catch { return { log: [], mocks: [] } }
}
export function save(d: Data): void { localStorage.setItem(KEY, JSON.stringify(d)) }
export function wipe(): void { localStorage.removeItem(KEY) }
export const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
