// v8 (Dec 1): a gradual ladder for the weakest sub-types on Eva's device
// (two-step table, branching circle, digit riddles, number table, missing number, triangles,
// arrows, repeated arrows, part & whole) + more sentence completion.
// Level 1 = one easy rule (adding small numbers), level 2 = a new operation, level 3 = two steps.
// Every item gets `why`: a short child-level "what was the rule" shown only after a mistake.
// Uniqueness: every rule from a WIDE family (the same family as tests/solver_all.py) that fits the
// examples must give the same answer, so exactly one option fits. New id prefixes only.
import type { GItem, GType } from './gifted'
import { digitRiddle } from './gifted_extra'

type D = 1 | 2 | 3
type H = {
  pack: (id: string, type: GType, stem: string, right: string, wrongs: string[], plain: string, r: () => number, diff?: D) => GItem
  rng: (seed: number) => () => number
  nums: (right: number, cands: number[]) => string[]
  triSvg: (c: (number | string)[], mid: number | string) => string
}
const INK = '#223'
const L = (s: string | number) => `<span dir="ltr" class="g-eq">${s}</span>`

// ---- wide rule families (port of tests/solver_all.py F1/F2/F3) ----
type F1 = (x: number) => number | null
const FAM1: F1[] = (() => {
  const fs: F1[] = []
  for (let k = 1; k <= 30; k++) fs.push((x) => x + k, (x) => x - k)
  for (let k = 2; k <= 10; k++) fs.push((x) => x * k)
  for (const k of [2, 3, 4]) for (const c of [-3, -2, -1, 1, 2, 3]) fs.push((x) => x * k + c)
  for (const k of [2, 3, 4, 5]) fs.push((x) => (x % k === 0 ? x / k : null))
  fs.push((x) => x * x, (x) => x * x + x)
  return fs
})()
type F2 = (x: number, y: number) => number | null
const FAM2: F2[] = (() => {
  const base: F2[] = [(x, y) => x + y, (x, y) => x - y, (x, y) => x * y, (x, y) => 2 * (x + y), (x, y) => 2 * x + y, (x, y) => 2 * x - y,
    (x, y) => x * y - x, (x, y) => x * y + x, (x, y) => 2 * (x - y), (x, y) => (y && x % y === 0 ? x / y : null), (x, y) => x * x + y,
    (x, y) => x * x - y, (x, y) => 3 * (x + y), (x, y) => (x + y) * y, (x, y) => (x - y) * y, (x, y) => x * y * 2, (x, y) => Math.abs(x - y) + x, (x, y) => Math.abs(x - y)]
  for (let k = 1; k <= 5; k++) base.push((x, y) => x + y + k, (x, y) => x + y - k)
  for (let k = 1; k <= 3; k++) base.push((x, y) => x * y + k, (x, y) => x * y - k)
  const out: F2[] = []
  for (const f of base) out.push(f, (x, y) => f(y, x))
  return out
})()
type F3 = (a: number, b: number, c: number) => number
const FAM3: F3[] = (() => {
  const pats: F3[] = [(p, q, r) => p + q + r, (p, q, r) => p * q * r, (p, q, r) => p * q - r, (p, q, r) => p * q + r, (p, q, r) => (p + q) * r,
    (p, q, r) => 2 * p + q + r, (p, q, r) => q + r - p, (p, q, r) => (p - q) * r, (p, q, r) => p * (q - r), (p, q, r) => p * q + p * r,
    (p, q, r) => p + q * r, (p, q, r) => (p + q + r) * 2]
  for (let k = 1; k <= 3; k++) pats.push((p, q, r) => p + q + r + k, (p, q, r) => p + q + r - k)
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]
  const out: F3[] = []
  for (const f of pats) for (const p of perms) out.push((a, b, c) => { const v = [a, b, c]; return f(v[p[0]], v[p[1]], v[p[2]]) })
  return out
})()
/** all values the wide family predicts for the hidden cell; the item is good only if this is exactly [answer] */
const predict1 = (ex: [number, number][], x: number) => [...new Set(FAM1.filter((f) => ex.every(([a, b]) => f(a) === b)).map((f) => f(x)).filter((v): v is number => v !== null))]
const predict2 = (ex: [number, number, number][], x: number, y: number) => [...new Set(FAM2.filter((f) => ex.every(([a, b, c]) => f(a, b) === c)).map((f) => f(x, y)).filter((v): v is number => v !== null))]
const predict3 = (ex: [number, number, number, number][], t: [number, number, number]) => [...new Set(FAM3.filter((f) => ex.every(([a, b, c, m]) => f(a, b, c) === m)).map((f) => f(...t)))]
const only = (vals: number[], right: number) => vals.length === 1 && vals[0] === right

// ---- child-level operation words ----
type Op = { t: string; say: string; d: D; f: (x: number) => number | null }
const add = (k: number, d: D): Op => ({ t: `+ ${k}`, say: `מוסיפים ${k}`, d, f: (x) => x + k })
const sub = (k: number, d: D): Op => ({ t: `− ${k}`, say: `מורידים ${k}`, d, f: (x) => (x - k > 0 ? x - k : null) })
const mul = (k: number, d: D): Op => ({ t: `× ${k}`, say: `כופלים ב־${k}`, d, f: (x) => x * k })
const div = (k: number, d: D): Op => ({ t: `÷ ${k}`, say: `מחלקים ל־${k}`, d, f: (x) => (x % k === 0 ? x / k : null) })
const mulc = (k: number, c: number): Op => ({ t: `× ${k} ${c > 0 ? '+' : '−'} ${Math.abs(c)}`, say: `כופלים ב־${k} ואז ${c > 0 ? 'מוסיפים' : 'מורידים'} ${Math.abs(c)}`, d: 3, f: (x) => x * k + c })
const OPS1 = [1, 2, 3, 4, 5].map((k) => add(k, 1))
const OPS2 = [...[6, 7, 8, 9, 10].map((k) => add(k, 2)), ...[1, 2, 3, 4, 5].map((k) => sub(k, 2)), mul(2, 2), mul(3, 2)]
const OPS3 = [mul(4, 3), mul(5, 3), div(2, 3), mulc(2, 1), mulc(2, -1), mulc(3, 1), mulc(3, -1), ...[6, 8].map((k) => sub(k, 3))]
const opsFor = (d: D) => (d === 1 ? OPS1 : d === 2 ? OPS2 : OPS3)
const eqn = (x: number, o: Op, y: number) => L(`${x} ${o.t} = ${y}`)

/** levels in equal thirds, no duplicate drawings, 4 different options; ids prefix0.. */
function finish(items: GItem[], per: number, prefix: string, kind: string, prompt?: string): GItem[] {
  const seen = new Set<string>(), out: GItem[] = []
  for (const d of [1, 2, 3]) {
    let k = 0
    for (const it of items) {
      if (it.diff !== d || k >= per) continue
      const sig = it.type === 'numshape' ? it.stem.replace(/<div class="g-sent">[^<]*<\/div>/g, '') : it.stem
      if (seen.has(sig) || new Set(it.options).size !== 4) continue
      seen.add(sig); it.id = prefix + out.length; it.kind = kind; if (prompt) it.prompt = prompt; out.push(it); k++
    }
  }
  return out
}
const pickOp = (r: () => number, a: Op[]) => a[Math.floor(r() * a.length)]

// ---------- 1. two-step table  a ➜ m ➜ z ----------
function twoStep(h: H): GItem[] {
  const r = h.rng(80101), ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const out: GItem[] = []
  for (let t = 0; t < 40000 && out.length < 150; t++) {
    const d = ([1, 2, 3] as D[])[t % 3]
    // 1: two small additions · 2: add then subtract / a new op · 3: × or ÷ with ±
    const o1 = d === 1 ? pickOp(r, OPS1) : d === 2 ? pickOp(r, [...OPS1, ...OPS2.slice(0, 5)]) : pickOp(r, [mul(2, 3), mul(3, 3), div(2, 3), ...OPS2.slice(0, 5)])
    const o2 = d === 1 ? pickOp(r, OPS1) : d === 2 ? pickOp(r, OPS2.slice(5)) : pickOp(r, d === 3 && o1.t.match(/[×÷]/) ? [...OPS1, ...OPS2.slice(5, 10)] : [mul(2, 3), mul(3, 3)])
    const rows: number[][] = []
    for (let j = 0; j < 3; j++) { const a = ri(2, 15); const m = o1.f(a); const z = m === null ? null : o2.f(m); if (m === null || z === null || z > 99) break; rows.push([a, m, z]) }
    if (rows.length < 3 || new Set(rows.map((x) => x[1])).size < 3) continue
    const right = rows[2][2]
    if (!only(predict1([[rows[0][1], rows[0][2]], [rows[1][1], rows[1][2]]], rows[2][1]), right)) continue
    if (predict1([[rows[0][0], rows[0][1]], [rows[1][0], rows[1][1]]], rows[2][0]).length !== 1) continue
    const cell = (v: number | string) => `<td>${v}</td>`
    const tbl = `<table class="g-numgrid g-arrowgrid" dir="ltr">${rows.map((x, j) => `<tr>${cell(x[0])}${cell('➜')}${cell(x[1])}${cell('➜')}${cell(j === 2 ? '?' : x[2])}</tr>`).join('')}</table>`
    const it = h.pack('tmp', 'numshape', tbl, String(right), h.nums(right, [right + 1, right - 1, rows[2][1], o1.f(rows[2][1]) ?? 0, right + 2]), `טבלת שני שלבים: ${rows.map((x) => x.join(' ➜ ')).join(' | ')}`, r, d)
    it.why = `בכל שורה, מהמספר הראשון לאמצעי <b>${o1.say}</b>, ומהאמצעי לאחרון <b>${o2.say}</b>. בשורה האחרונה: ${eqn(rows[2][1], o2, right)}.`
    out.push(it)
  }
  return finish(out, 10, 'lt', 'ntwostep', 'איזה מספר חסר בטבלה?')
}

// ---------- 2. branching circle (top, left arrow, right arrow) ----------
const T = (x: number, y: number, v: number | string, fs = 16) => `<text x="${x.toFixed(1)}" y="${(y + fs * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${v === '?' ? '#e5533d' : INK}">${v}</text>`
const tree = (cx: number, top: number | string, l: number | string, rr: number | string) =>
  `<circle cx="${cx}" cy="26" r="20" fill="#fff" stroke="${INK}" stroke-width="2"/>${T(cx, 26, top)}` +
  `<line x1="${cx - 10}" y1="44" x2="${cx - 26}" y2="70" stroke="${INK}" stroke-width="2"/><polygon points="${cx - 30},66 ${cx - 28},76 ${cx - 21},70" fill="${INK}"/>` +
  `<line x1="${cx + 10}" y1="44" x2="${cx + 26}" y2="70" stroke="${INK}" stroke-width="2"/><polygon points="${cx + 30},66 ${cx + 28},76 ${cx + 21},70" fill="${INK}"/>` +
  `<circle cx="${cx - 32}" cy="94" r="19" fill="#fff" stroke="${INK}" stroke-width="2"/>${T(cx - 32, 94, l, 15)}<circle cx="${cx + 32}" cy="94" r="19" fill="#fff" stroke="${INK}" stroke-width="2"/>${T(cx + 32, 94, rr, 15)}`
type Side = (cs: number[], g1: Op, g2: Op) => GItem | null
function twoSided(h: H, seed: number, prefix: string, kind: string, prompt: string, xs: [number, number], draw: (cs: number[], L1: (number | string)[], R1: (number | string)[]) => string, plain: string, sideL: string, sideR: string, lastTxt = 'בציור האחרון'): GItem[] {
  const r = h.rng(seed), ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const out: GItem[] = []
  const make: Side = (cs, g1, g2) => {
    const Lv = cs.map(g1.f), Rv = cs.map(g2.f)
    if ([...Lv, ...Rv].some((v) => v === null || v > 99 || v <= 0)) return null
    const missRight = r() < 0.5
    const V = (missRight ? Rv : Lv) as number[], g = missRight ? g2 : g1, right = V[2]
    if (!only(predict1([[cs[0], V[0]], [cs[1], V[1]]], cs[2]), right)) return null
    const other = (missRight ? Lv : Rv) as number[]
    if (predict1([[cs[0], other[0]], [cs[1], other[1]]], cs[2]).length < 1) return null
    const Ls: (number | string)[] = [...Lv as number[]], Rs: (number | string)[] = [...Rv as number[]]
    if (missRight) Rs[2] = '?'; else Ls[2] = '?'
    const it = h.pack('tmp', 'numshape', draw(cs, Ls, Rs), String(right), h.nums(right, [right + 1, right - 1, other[2], g.f(right) ?? 0, right + cs[2]]), `${plain}: ${cs.join(',')}`, r, Math.max(g1.d, g2.d) as D)
    it.why = `${sideL} <b>${g1.say}</b>. ${sideR} <b>${g2.say}</b>. ${lastTxt}: ${eqn(cs[2], g, right)}.`
    return it
  }
  for (let t = 0; t < 30000 && out.length < 150; t++) {
    const d = ([1, 2, 3] as D[])[t % 3]
    const g1 = pickOp(r, d === 1 ? OPS1 : d === 2 ? [...OPS1, ...OPS2] : [...OPS2, ...OPS3]), g2 = pickOp(r, opsFor(d))
    if (g1.t === g2.t) continue
    const cs = [ri(xs[0], xs[1]), ri(xs[0], xs[1]), ri(xs[0], xs[1])]
    if (new Set(cs).size < 3) continue
    const swap = r() < 0.5
    const it = make(cs, swap ? g2 : g1, swap ? g1 : g2)
    if (it && it.diff === d) out.push(it)
  }
  return finish(out, 10, prefix, kind, prompt)
}
const svgBox = (w: number, hh: number, body: string) => `<svg viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" class="g-svg" style="max-width:100%">${body}</svg>`
const branch = (h: H) => twoSided(h, 80102, 'lb', 'nbranch', 'איזה מספר חסר בעיגול?', [2, 9],
  (cs, Lv, Rv) => `<div class="g-sent">בכל ציור, החץ השמאלי עושה תרגיל אחד והחץ הימני תרגיל אחר. אותם תרגילים בכל הציורים.</div>${svgBox(380, 118, tree(320, cs[0], Lv[0], Rv[0]) + tree(190, cs[1], Lv[1], Rv[1]) + tree(60, cs[2], Lv[2], Rv[2]))}`,
  'עיגול מתפצל', 'בחץ השמאלי ↙', 'בחץ הימני ↘')
const arrows = (h: H) => twoSided(h, 80103, 'la', 'narrow', 'איזה מספר חסר בעיגול?', [2, 9],
  (cs, Lv, Rv) => `<div>${cs.map((c, j) => `<div class="g-chain" dir="ltr"><span class="g-node">${Lv[j]}</span><span>⟵</span><span class="g-box">${c}</span><span>⟶</span><span class="g-node">${Rv[j]}</span></div>`).join('')}</div>`,
  'חצים לשני הצדדים', 'בחץ השמאלי ⟵', 'בחץ הימני ⟶', 'בשורה האחרונה')

// ---------- 3. number table  a | b | c ----------
type R2 = { d: D; say: string; f: (a: number, b: number) => number; eq: (a: number, b: number) => string }
const GRID: R2[] = [
  { d: 1, say: 'מחברים את שני המספרים', f: (a, b) => a + b, eq: (a, b) => `${a} + ${b} = ${a + b}` },
  { d: 1, say: 'מהמספר השמאלי מורידים את האמצעי', f: (a, b) => a - b, eq: (a, b) => `${a} − ${b} = ${a - b}` },
  { d: 2, say: 'כופלים את שני המספרים', f: (a, b) => a * b, eq: (a, b) => `${a} × ${b} = ${a * b}` },
  { d: 2, say: 'מחברים את שני המספרים ומוסיפים עוד 1', f: (a, b) => a + b + 1, eq: (a, b) => `${a} + ${b} + 1 = ${a + b + 1}` },
  { d: 2, say: 'מחברים את שני המספרים ומורידים 1', f: (a, b) => a + b - 1, eq: (a, b) => `${a} + ${b} − 1 = ${a + b - 1}` },
  { d: 3, say: 'כופלים את המספר השמאלי ב־2 ומוסיפים את האמצעי', f: (a, b) => 2 * a + b, eq: (a, b) => `${a} × 2 + ${b} = ${2 * a + b}` },
  { d: 3, say: 'מחברים את שני המספרים וכופלים ב־2', f: (a, b) => 2 * (a + b), eq: (a, b) => `(${a} + ${b}) × 2 = ${2 * (a + b)}` },
  { d: 3, say: 'כופלים את שני המספרים ומוסיפים 1', f: (a, b) => a * b + 1, eq: (a, b) => `${a} × ${b} + 1 = ${a * b + 1}` },
]
function grid(h: H): GItem[] {
  const r = h.rng(80104), ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const out: GItem[] = []
  for (let t = 0; t < 30000 && out.length < 150; t++) {
    const d = ([1, 2, 3] as D[])[t % 3]
    const lv = GRID.filter((g) => g.d === d), g = lv[ri(0, lv.length - 1)]
    const rows = [0, 1, 2].map(() => [ri(3, d === 1 ? 15 : 9), ri(1, d === 1 ? 9 : 6)])
    if (rows.some(([a, b]) => a <= b || g.f(a, b) <= 0 || g.f(a, b) > 99) || new Set(rows.map((x) => x[0])).size < 3) continue
    const ex = rows.slice(0, 2).map(([a, b]) => [a, b, g.f(a, b)] as [number, number, number])
    const [a, b] = rows[2], right = g.f(a, b)
    if (!only(predict2(ex, a, b), right)) continue
    const others = GRID.filter((o) => o !== g).map((o) => o.f(a, b))
    const tbl = `<table class="g-numgrid" dir="ltr">${[...ex, [a, b, '?']].map((e) => `<tr><td>${e[0]}</td><td>${e[1]}</td><td class="${e[2] === '?' ? 'q' : ''}">${e[2]}</td></tr>`).join('')}</table>`
    const it = h.pack('tmp', 'numshape', tbl, String(right), h.nums(right, [...others.filter((v) => v > 0).slice(0, 3), right + 1]), `טבלת מספרים: מה חסר בשורה האחרונה`, r, d)
    it.why = `בכל שורה <b>${g.say}</b>, והתוצאה כתובה בצד ימין. בשורה האחרונה: ${L(g.eq(a, b))}.`
    out.push(it)
  }
  return finish(out, 10, 'lg', 'ngrid', 'איזה מספר חסר בטבלה?')
}

// ---------- 4. triangles: top, bottom-right, bottom-left -> middle ----------
type R3 = { d: D; say: string; f: (t: number, br: number, bl: number) => number; eq: (t: number, br: number, bl: number) => string }
const TRI: R3[] = [
  { d: 1, say: 'מחברים את שלושת המספרים שבפינות', f: (t, a, b) => t + a + b, eq: (t, a, b) => `${t} + ${a} + ${b} = ${t + a + b}` },
  { d: 2, say: 'מחברים את שני המספרים שלמטה ומורידים את המספר שלמעלה', f: (t, a, b) => a + b - t, eq: (t, a, b) => `${a} + ${b} − ${t} = ${a + b - t}` },
  { d: 2, say: 'כופלים את שני המספרים שלמטה ומוסיפים את המספר שלמעלה', f: (t, a, b) => a * b + t, eq: (t, a, b) => `${a} × ${b} + ${t} = ${a * b + t}` },
  { d: 3, say: 'מחברים את שני המספרים שלמטה וכופלים במספר שלמעלה', f: (t, a, b) => (a + b) * t, eq: (t, a, b) => `(${a} + ${b}) × ${t} = ${(a + b) * t}` },
  { d: 3, say: 'כופלים את המספר שלמעלה ב־2 ומוסיפים את שני המספרים שלמטה', f: (t, a, b) => 2 * t + a + b, eq: (t, a, b) => `${t} × 2 + ${a} + ${b} = ${2 * t + a + b}` },
  { d: 3, say: 'כופלים את שני המספרים שלמטה ומורידים את המספר שלמעלה', f: (t, a, b) => a * b - t, eq: (t, a, b) => `${a} × ${b} − ${t} = ${a * b - t}` },
]
function triangles(h: H): GItem[] {
  const r = h.rng(80105), ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const out: GItem[] = []
  for (let t = 0; t < 30000 && out.length < 150; t++) {
    const d = ([1, 2, 3] as D[])[t % 3]
    const lv = TRI.filter((g) => g.d === d), g = lv[ri(0, lv.length - 1)]
    const tr = [0, 1, 2].map(() => [ri(1, d === 3 ? 4 : 8), ri(1, 7), ri(1, 7)] as [number, number, number])
    if (tr.some((x) => g.f(...x) <= 0 || g.f(...x) > 99)) continue
    const right = g.f(...tr[2])
    if (!only(predict3(tr.slice(0, 2).map((x) => [...x, g.f(...x)] as [number, number, number, number]), tr[2]), right)) continue
    const others = TRI.filter((o) => o !== g).map((o) => o.f(...tr[2]))
    const stem = `<div class="g-row" dir="ltr">${tr.map((x, j) => h.triSvg(x, j === 2 ? '?' : g.f(...x))).join('')}</div>`
    const it = h.pack('tmp', 'numshape', stem, String(right), h.nums(right, [...others.filter((v) => v > 0).slice(0, 3), right + 2]), `מספר חסר במשולשים`, r, d)
    it.why = `בכל משולש <b>${g.say}</b>, והתוצאה באמצע. במשולש האחרון: ${L(g.eq(...tr[2]))}.`
    out.push(it)
  }
  return finish(out, 10, 'ls', 'ntri', 'איזה מספר חסר במשולש האחרון?')
}

// ---------- 5. repeated arrows: x0 ➜ x1 ➜➜ x2 / y0 ➜➜ y1 ➜➜➜ ? ----------
function chain(h: H): GItem[] {
  const r = h.rng(80106), ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const box = (v: number | string) => `<span class="g-chbox">${v}</span>`
  const arr = (k: number) => `<span class="g-charr">${'➜'.repeat(k)}</span>`
  const rep = (f: F1, x: number, k: number) => { let v: number | null = x; for (let i = 0; i < k && v !== null; i++) v = f(v); return v }
  const out: GItem[] = []
  for (let t = 0; t < 30000 && out.length < 150; t++) {
    const d = ([1, 2, 3] as D[])[t % 3]
    const o = d === 1 ? add(ri(1, 3), 1) : d === 2 ? (r() < 0.5 ? add(ri(4, 9), 2) : sub(ri(2, 6), 2)) : r() < 0.5 ? mul(2, 3) : sub(ri(7, 9), 3)
    const x0 = o.t.startsWith('×') ? ri(1, 3) : o.t.startsWith('−') ? ri(50, 80) : ri(1, 15)
    const y0 = o.t.startsWith('×') ? ri(1, 4) : o.t.startsWith('−') ? ri(55, 90) : ri(2, 20)
    const x1 = rep(o.f, x0, 1), x2 = rep(o.f, x0, 3), y1 = rep(o.f, y0, 2), right = y1 === null ? null : rep(o.f, y1, 3)
    if ([x1, x2, y1, right].some((v) => v === null || v <= 0 || v > 200) || x0 === y0) continue
    const fits = [...new Set(FAM1.filter((f) => rep(f, x0, 1) === x1 && rep(f, x1!, 2) === x2 && rep(f, y0, 2) === y1).map((f) => rep(f, y1!, 3)).filter((v) => v !== null))]
    if (!only(fits as number[], right!)) continue
    const steps = [y1!]; for (let i = 0; i < 3; i++) steps.push(o.f(steps[i])!)
    const stem = `<div class="g-chain">${box(x0)}${arr(1)}${box(x1!)}${arr(2)}${box(x2!)}</div><div class="g-chain">${box(y0)}${arr(2)}${box(y1!)}${arr(3)}${box('?')}</div>`
    const it = h.pack('tmp', 'numshape', stem, String(right), h.nums(right!, [o.f(y1!)!, rep(o.f, y1!, 2)!, (o.f(right!) ?? 0), right! + 1]), `שרשרת חצים: ${y0} ➜➜ ${y1} ➜➜➜ ?`, r, d)
    it.why = `חץ אחד ➜ = <b>${o.say}</b>. שני חצים = עושים את זה פעמיים, ושלושה חצים = שלוש פעמים. בשורה השנייה: ${L(steps.join(' ➜ '))}.`
    out.push(it)
  }
  return finish(out, 10, 'lc', 'nchain', 'איזה מספר חסר בסוף השרשרת?')
}

// ---------- 6. digit riddles (same clue language as the checked v7 riddles) ----------
function digits(h: H): GItem[] {
  const r = h.rng(80107), ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const out: GItem[] = []
  for (let t = 0; t < 4000 && out.length < 150; t++) {
    const d = ([1, 2, 3] as D[])[t % 3]
    const q = digitRiddle(ri, d)
    if (!q) continue
    const right = String(q.right)
    const wr = [...new Set(q.wr.map(String))].filter((w) => w !== right)
    if (wr.length < 3) continue
    const it = h.pack('tmp', 'word', `<div class="g-sent">${q.s}</div>`, right, wr.slice(0, 3), q.plain ?? q.s, r, d)
    const clues = q.s.replace(/^חידה: אני מספר בן \d ספרות\. /, '').replace(/\. מי אני\?$/, '').split('. ')
    it.why = `${right} מתאים לכל הרמזים: ${clues.map((c) => `«${c}» ✔`).join(' · ')}. טיפ: בודקים כל תשובה מול כל רמז, ומוחקים תשובה ששוברת רמז אחד.`
    out.push(it)
  }
  return finish(out, 10, 'lv', 'wdigits')
}

// ---------- 7. missing number & sharing ----------
type MQ = { d: D; s: string; right: number; wr: number[]; why: string }
const NAMES = ['נועה', 'מאיה', 'שירה', 'טל', 'הילה', 'ליה', 'רון', 'עומר', 'איתי', 'נדב']
function missingGens(): ((ri: (a: number, b: number) => number) => MQ)[] {
  return [
    (ri) => { const a = ri(3, 30), b = ri(2, 9), s = a + b; return { d: 1, s: `בקופסה היו כמה עפרונות. הוסיפו לה עוד ${b} עפרונות, ועכשיו יש בה ${s} עפרונות. כמה עפרונות היו בקופסה בהתחלה?`, right: a, wr: [s + b, s, a + 1, a - 1], why: `מה שהיה + ${b} = ${s}. לכן מה שהיה: ${L(`${s} − ${b} = ${a}`)}.` } },
    (ri) => { const n = ri(2, 5), k = ri(2, 6); return { d: 1, s: `${n} ילדים חילקו ביניהם ${n * k} מדבקות שווה בשווה. כמה מדבקות קיבל כל ילד?`, right: k, wr: [n * k - n, k + 1, n, k - 1], why: `מחלקים שווה בשווה: ${L(`${n * k} ÷ ${n} = ${k}`)}. בודקים: ${L(`${n} × ${k} = ${n * k}`)} ✔` } },
    (ri) => { const a = ri(4, 20), b = ri(2, 9); return { d: 1, s: `השלימי את המספר החסר: ${L(`${a} + □ = ${a + b}`)}`, right: b, wr: [a + b, a, b + 1, b - 1], why: `כמה צריך להוסיף ל־${a} כדי להגיע ל־${a + b}? ${L(`${a + b} − ${a} = ${b}`)}.` } },
    (ri) => { const k = ri(3, 6), p = ri(3, 8); return { d: 2, s: `סבתא אפתה ${k * p} עוגיות וסידרה אותן בצלחות, ${k} עוגיות בכל צלחת. כמה צלחות היא צריכה?`, right: p, wr: [k * p - k, p + 1, k, p - 1], why: `בכל צלחת ${k} עוגיות: ${L(`${k * p} ÷ ${k} = ${p}`)} צלחות. בודקים: ${L(`${p} × ${k} = ${k * p}`)} ✔` } },
    (ri) => { const a = ri(2, 9), b = ri(2, 9); return { d: 2, s: `השלימי את המספר החסר: ${L(`□ × ${a} = ${a * b}`)}`, right: b, wr: [a * b - a, b + 1, a, b + 2], why: `איזה מספר כפול ${a} נותן ${a * b}? ${L(`${a * b} ÷ ${a} = ${b}`)}.` } },
    (ri) => { const a = ri(20, 60), b = ri(5, 15), c = a - b; return { d: 2, s: `השלימי את המספר החסר: ${L(`${a} − □ = ${c}`)}`, right: b, wr: [a + c, c, b + 1, b - 1], why: `כמה צריך להוריד מ־${a} כדי להגיע ל־${c}? ${L(`${a} − ${c} = ${b}`)}.` } },
    (ri) => { const n = ri(3, 5), k = ri(3, 7), rem = ri(1, n - 1); const tot = n * k + rem; return { d: 3, s: `${n} חברים חילקו ביניהם שווה בשווה ${tot} קלפים, ונשארו ${rem} קלפים שלא חולקו. כמה קלפים קיבל כל אחד?`, right: k, wr: [k + 1, tot - rem, n, k - 1], why: `קודם מורידים את מה שנשאר: ${L(`${tot} − ${rem} = ${tot - rem}`)}. אחר כך מחלקים: ${L(`${tot - rem} ÷ ${n} = ${k}`)}.` } },
    (ri) => { const a = ri(2, 5), x = ri(2, 9), c = ri(1, 9); const v = a * x + c; return { d: 3, s: `${NAMES[ri(0, 5)]} חשבה על מספר. היא כפלה אותו ב־${a} והוסיפה ${c}, וקיבלה ${v}. על איזה מספר היא חשבה?`, right: x, wr: [x + 1, (v - c), v - a, x - 1], why: `הולכים אחורה: קודם מורידים ${c}: ${L(`${v} − ${c} = ${v - c}`)}. אחר כך מחלקים ב־${a}: ${L(`${v - c} ÷ ${a} = ${x}`)}.` } },
    (ri) => { const a = ri(2, 6), x = ri(2, 9), c = ri(2, 12); return { d: 3, s: `השלימי את המספר החסר: ${L(`${a} × □ + ${c} = ${a * x + c}`)}`, right: x, wr: [x + 1, a * x, x + c, x - 1], why: `קודם מורידים ${c}: ${L(`${a * x + c} − ${c} = ${a * x}`)}. ואז ${L(`${a * x} ÷ ${a} = ${x}`)}.` } },
  ]
}
function missing(h: H): GItem[] {
  const r = h.rng(80108), ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const gens = missingGens(), out: GItem[] = []
  for (let t = 0; t < 3000 && out.length < 150; t++) {
    const q = gens[t % gens.length](ri)
    const wr = [...new Set(q.wr.filter((w) => w > 0 && w !== q.right))]
    if (wr.length < 3) continue
    const it = h.pack('tmp', 'word', `<div class="g-sent">${q.s}</div>`, String(q.right), wr.slice(0, 3).map(String), `בעיה מילולית: ${q.s.replace(/<[^>]+>/g, '')}`, r, q.d)
    it.why = q.why
    out.push(it)
  }
  return finish(out, 10, 'lm', 'wmissing')
}

// ---------- 8. part & whole (fill format A : B / C : ?) "A|B|C|answer|w1,w2,w3|level|why" ----------
const PART = `
שעון|מחוג|מצפן|מחט|מפה,כיוון,צפון|3|המחוג הוא החלק שזז ומראה את השעה בשעון, והמחט היא החלק שזז ומראה את הכיוון במצפן.
ספינה|עוגן|מטוס|כנף|טייס,שמיים,נוסע|2|לספינה יש עוגן, ולמטוס יש כנף: חלק של כלי התחבורה.
פרח|עלה כותרת|תפוז|פלח|מיץ,כתום,עץ|1|הפרח בנוי מעלי כותרת, והתפוז בנוי מפלחים. (כאן השלם בא קודם!)
בית|גג|סירה|מפרש|ים,דייג,גל|2|לבית יש גג, ולסירה יש מפרש: חלק של כלי השיט. (כאן השלם בא קודם!)
ענף|עץ|קרן|צבי|יער,ציד,חורף|1|ענף הוא חלק מעץ, וקרן היא חלק מצבי.
גלגל|מכונית|משוט|סירה|ים,דייג,מים|1|גלגל הוא חלק ממכונית, ומשוט הוא חלק מסירה.
מקור|ציפור|חוטם|פיל|אף,ג׳ונגל,אפור|1|המקור הוא חלק מהציפור, והחדק (חוטם) הוא חלק מהפיל.
מסך|מחשב|עמוד|ספר|קריאה,ספרייה,מילה|1|המסך הוא חלק מהמחשב, והעמוד הוא חלק מהספר.
מדרגה|סולם|חוליה|שרשרת|צוואר,זהב,מנעול|1|מדרגה היא חלק מסולם, וחוליה היא חלק משרשרת.
בוהן|רגל|אצבע|כף יד|טבעת,ציפורן,כפפה|2|הבוהן היא חלק מהרגל, והאצבע היא חלק מכף היד.
גבעול|פרח|ידית|מטרייה|גשם,פתוחה,מעיל|2|הגבעול הוא החלק שמחזיקים בו את הפרח, והידית היא החלק שמחזיקים בו את המטרייה.
קליפה|תפוז|שריון|צב|איטי,ים,סלט|2|הקליפה עוטפת ושומרת על התפוז, והשריון עוטף ושומר על הצב.
שחקן|קבוצה|חייל|צבא|מדים,מלחמה,רובה|2|שחקן הוא אחד מהקבוצה, וחייל הוא אחד מהצבא.
תלמיד|כיתה|זאב|להקה|יער,יילל,כלב|2|תלמיד הוא אחד מהכיתה, וזאב הוא אחד מהלהקה.
מכונית|הגה|אופניים|כידון|רוכב,קסדה,שביל|2|ההגה הוא החלק שבו מכוונים את המכונית, והכידון הוא החלק שבו מכוונים את האופניים. (כאן השלם בא קודם!)
סנטימטר|מטר|גרם|קילוגרם|משקל,כבד,מאזניים|3|סנטימטר הוא חלק קטן ממטר, וגרם הוא חלק קטן מקילוגרם.
אות|מילה|תו|מנגינה|זמר,פסנתר,שקט|3|מאותיות בונים מילה, ומתווים בונים מנגינה.
פאזל|חלק|שרשרת|חרוז|צוואר,ארוכה,זהב|2|הפאזל בנוי מחלקים, והשרשרת בנויה מחרוזים. (כאן השלם בא קודם!)
עץ|ענף|יד|אצבע|רגל,כפפה,טבעת|2|לעץ יש ענפים, וליד יש אצבעות. (כאן השלם בא קודם!)
בית|חדר|ספר|פרק|סופר,קריאה,מדף|2|בבית יש חדרים, ובספר יש פרקים. (כאן השלם בא קודם!)
רכבת|קרון|שבוע|יום|חודש,חופשה,לוח|3|הרכבת בנויה מקרונות, והשבוע בנוי מימים. (כאן השלם בא קודם!)
אופניים|דוושה|פסנתר|קליד|מוזיקה,נגן,שיר|2|לאופניים יש דוושה, ולפסנתר יש קלידים. (כאן השלם בא קודם!)
מקהלה|זמר|תזמורת|נגן|מנגינה,במה,כרטיס|3|במקהלה יש הרבה זמרים, ובתזמורת יש הרבה נגנים. (כאן השלם בא קודם!)
תפוח|גרעין|אפרסק|חרצן|עסיסי,עץ,קיץ|2|בתוך התפוח יש גרעין, ובתוך האפרסק יש חרצן.
עיפרון|חוד|סכין|להב|מטבח,חותך,מזלג|2|החוד הוא החלק החד של העיפרון, והלהב הוא החלק החד של הסכין.
דג|קשקשים|כבשה|צמר|רועה,עדר,חלב|2|הגוף של הדג מכוסה קשקשים, והגוף של הכבשה מכוסה צמר.
שולחן|רגל|כיסא|משענת|ישיבה,עץ,שולחן|2|לשולחן יש רגל, ולכיסא יש משענת: חלק של הרהיט.
חולצה|שרוול|מכנסיים|כיס|חגורה,ג׳ינס,חנות|2|לחולצה יש שרוול, ולמכנסיים יש כיס.
תרנגול|כרבולת|סוס|רעמה|אורווה,רוכב,מרוץ|3|לתרנגול יש כרבולת על הראש, ולסוס יש רעמה על הצוואר: חלק מהגוף של החיה.
ספרייה|ספר|יער|עץ|מדבר,ירוק,גשם|2|בספרייה יש הרבה ספרים, וביער יש הרבה עצים. (כאן השלם בא קודם!)
`
function part(h: H): GItem[] {
  const r = h.rng(80109)
  return PART.trim().split('\n').map((line, i) => {
    const [a, b, c, right, w, d, why] = line.split('|')
    const it = h.pack(`lp${i}`, 'analogy', `<div class="g-big">${a} : ${b}</div><div class="g-big">${c} : ______</div>`, right, w.split(','), `השלמת קשר: ${a} : ${b} / ${c} : ?`, r, Number(d) as D)
    it.kind = 'part'; it.prompt = 'איזו מילה משלימה את הזוג השני באותו קשר?'; it.why = why
    return it
  })
}

export function buildLadder(h: H): GItem[] {
  return [...twoStep(h), ...branch(h), ...digits(h), ...grid(h), ...missing(h), ...triangles(h), ...arrows(h), ...chain(h), ...part(h)]
}
