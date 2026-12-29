// "Continue where I stopped": an unfinished practice, mock exam or mistakes-review is kept on this device only.
// Saved on every answer / navigation, and cleared when the session ends. Corrupt or old saves are ignored.
export const RESUME_KEY = 'gifted-prep-resume'
export const RESUME_V = 1

export type PracticeSave = {
  v: 1; kind: 'practice'; savedAt: number
  curType: string; ids: string[]; qi: number; attempts: number; answers: string[]
  okCount: number; firstCount: number; helpList: string[]; spentMs: number
  done: null | 'ok' | 'help'
}
export type ExamChSave = { type: string; ids: string[]; ans: (number | null)[]; flag: boolean[]; ms: number[] }
export type ExamSave = {
  v: 1; kind: 'exam'; savedAt: number
  mode: 'full' | 'breaks' | 'single'; phase: 'ch' | 'q'
  ec: number; eq: number; askEnd: boolean
  leftMs: number // time left in the current part (the clock does not run while the app is closed)
  examElapsedMs: number // active time since the start of a full sitting
  qSpentMs: number // active time already spent on the current question
  chapters: ExamChSave[]
}
export type ReviewSave = { v: 1; kind: 'review'; savedAt: number; mockAt: number; ri: number }
export type ResumeSave = PracticeSave | ExamSave | ReviewSave

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const isInt = (x: unknown): x is number => isNum(x) && Number.isInteger(x)
const isStrArr = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string')

function valid(s: unknown): s is ResumeSave {
  if (!s || typeof s !== 'object') return false
  const o = s as Record<string, unknown>
  if (o.v !== RESUME_V || !isNum(o.savedAt)) return false
  if (o.kind === 'practice') {
    if (typeof o.curType !== 'string' || !isStrArr(o.ids) || !o.ids.length) return false
    const n = (o.ids as string[]).length
    if (!isInt(o.qi) || o.qi < 0 || o.qi >= n) return false
    if (!isInt(o.attempts) || o.attempts < 0 || o.attempts > 3) return false
    if (!isStrArr(o.answers) || (o.answers as string[]).length !== o.attempts) return false
    if (!isInt(o.okCount) || !isInt(o.firstCount) || !isStrArr(o.helpList) || !isNum(o.spentMs)) return false
    return o.done === null || o.done === 'ok' || o.done === 'help'
  }
  if (o.kind === 'exam') {
    if (!['full', 'breaks', 'single'].includes(o.mode as string) || !['ch', 'q'].includes(o.phase as string)) return false
    if (!Array.isArray(o.chapters) || !o.chapters.length) return false
    for (const c of o.chapters as Record<string, unknown>[]) {
      if (!c || typeof c.type !== 'string' || !isStrArr(c.ids) || !(c.ids as string[]).length) return false
      const n = (c.ids as string[]).length
      if (!Array.isArray(c.ans) || c.ans.length !== n || !c.ans.every((a) => a === null || (isInt(a) && a >= 0 && a < 4))) return false
      if (!Array.isArray(c.flag) || c.flag.length !== n || !c.flag.every((f) => typeof f === 'boolean')) return false
      if (!Array.isArray(c.ms) || c.ms.length !== n || !c.ms.every(isNum)) return false
    }
    const chs = o.chapters as ExamChSave[]
    if (!isInt(o.ec) || o.ec < 0 || o.ec >= chs.length) return false
    if (!isInt(o.eq) || o.eq < 0 || o.eq >= chs[o.ec].ids.length) return false
    if (typeof o.askEnd !== 'boolean') return false
    return isNum(o.leftMs) && o.leftMs >= 0 && isNum(o.examElapsedMs) && isNum(o.qSpentMs)
  }
  if (o.kind === 'review') return isNum(o.mockAt) && isInt(o.ri) && o.ri >= 0
  return false
}

export function readResume(): ResumeSave | null {
  try {
    const raw = localStorage.getItem(RESUME_KEY)
    if (!raw) return null
    const s = JSON.parse(raw)
    if (valid(s)) return s
  } catch { /* corrupt: ignore */ }
  try { localStorage.removeItem(RESUME_KEY) } catch { /* ignore */ }
  return null
}
export function writeResume(s: ResumeSave): void {
  try { localStorage.setItem(RESUME_KEY, JSON.stringify(s)) } catch { /* storage full or blocked: the app keeps working */ }
}
export function clearResume(): void {
  try { localStorage.removeItem(RESUME_KEY) } catch { /* ignore */ }
}
