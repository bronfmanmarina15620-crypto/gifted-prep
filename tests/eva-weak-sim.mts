// Eva's first-try rates (parents' screen, Dec 1): the adaptive picker must favour her weak sub-types.
import { GIFTED_BANK, kindOf, pickSession, KIND_HE } from '../src/gifted.ts'
const rate: Record<string, number> = { ntwostep: 0.31, nbranch: 0.38, wdigits: 0.4, ngrid: 0.41, wmissing: 0.42, ntri: 0.44, narrow: 0.44, part: 0.5, nchain: 0.5, sconn: 0.89, svocab: 0.89 }
const now = Date.now(), log: any[] = []
const byKind = new Map<string, string[]>()
for (const it of GIFTED_BANK) if (!it.retired) { const k = kindOf(it.id); if (!byKind.has(k)) byKind.set(k, []); byKind.get(k)!.push(it.id) }
let t = now - 30 * 86400000
for (const [k, ids] of byKind) {
  const p = rate[k] ?? 0.75
  for (let i = 0; i < 20; i++) log.push({ at: t++, type: 'g:' + GIFTED_BANK.find((x) => x.id === ids[i % ids.length])!.type, itemId: ids[i % ids.length], outcome: i < Math.round(p * 20) ? 'first' : 'help' })
}
const cnt: Record<string, number> = {}; let n = 0
for (let s = 0; s < 300; s++) for (const it of pickSession('mixed', log, 12, now)) { const k = kindOf(it.id); cnt[k] = (cnt[k] ?? 0) + 1; n++ }
const weak = Object.keys(rate).filter((k) => rate[k] < 0.6)
const share = (ks: string[]) => (100 * ks.reduce((a, k) => a + (cnt[k] ?? 0), 0)) / n
console.log('kinds in bank', byKind.size)
for (const k of [...weak, 'sconn', 'svocab']) console.log(`${KIND_HE[k] ?? k}: ${(100 * (cnt[k] ?? 0) / n).toFixed(1)}%`)
const w = share(weak), even = (100 * weak.length) / byKind.size
console.log(`weak 9 together: ${w.toFixed(1)}% of mixed questions (an even split would be ${even.toFixed(1)}%); sentences ${share(['sconn', 'svocab']).toFixed(1)}%`)
process.exit(w > even * 1.5 && share(['sconn', 'svocab']) < 5 ? 0 : 1)
