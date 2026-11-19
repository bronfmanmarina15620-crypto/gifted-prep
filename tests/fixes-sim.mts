// Re-scoring of attempts on questions whose answer key was corrected (src/fixes.ts).
import { migrateFixed } from '../src/fixes.ts'
import { bankItem } from '../src/gifted.ts'
const old = 'בעיה: בקופסה היו -3 מדבקות, וסבא הוסיף עוד 12. אם מחלקים את כל המדבקות שווה בשווה בין 3 ילדים, כמה מדבקות יקבל כל ילד?'
const row = (o: any) => ({ at: 1, date: '2026-11-19', area: 'gifted' as const, type: 'g:word', itemId: 'wq89', ms: 9000, ...o })
const d: any = { mocks: [], log: [
  row({ answers: ['ד', 'ד', 'ד'], attempts: 3, outcome: 'help', plain: old }),          // Eva: picked 5 every time
  row({ answers: ['ג'], attempts: 1, outcome: 'first', plain: old }),                     // picked old key 3 -> not correct now
  row({ answers: ['א', 'ד'], attempts: 2, outcome: 'solved', plain: old }),
  row({ itemId: 'wq4', answers: ['א'], attempts: 1, outcome: 'first', plain: 'x' }),     // untouched
] }
const it = bankItem('wq89')!
const ch = migrateFixed(d, bankItem)
const fail = (m: string) => { console.error('FAIL', m, JSON.stringify(d, null, 1)); process.exit(1) }
if (!ch) fail('no change')
const [a, b, c] = d.log
if (a.outcome !== 'first' || a.attempts !== 1 || it.options['אבגד'.indexOf(a.answers[0])] !== '5' || a.plain !== it.plain) fail('eva row')
if (b.outcome !== 'solved' || b.attempts !== 2 || b.answers.length !== 2) fail('row 3 -> solved in 2')
if (c.itemId !== 'wq4' || d.log.length !== 3) fail('untouched row')
if (d.voided?.length !== 1 || d.voided[0].answers[0] !== 'ג') fail('voided kept')
if (migrateFixed(d, bankItem)) fail('not idempotent')
console.log('fixes-sim OK', it.options, 'key', it.options[it.correct])
