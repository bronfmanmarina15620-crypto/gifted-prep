import './style.css'
import { kindOf, bankItem, GTYPES, GTYPE_META, pickSession, pickExamChapter, type GItem, type GType } from './gifted'
import { getPhases, PLAN_WEEKS, weekOf, phaseOf, taskFor, progress, dayKey } from './plan'
import { conclusions, secs } from './insights'
import { load, save, wipe, todayKey, type Data, type ExerciseLog, type MockItem } from './storage'
import { migrateFixed } from './fixes'
import { faqHtml } from './faq'
import { groupsHtml, bindGroups } from './groups'
import { readResume, writeResume, clearResume, type PracticeSave, type ExamSave, type ResumeSave } from './resume'
import {
  initLang, getLang, setLang, getLangMeta, currentDir,
  backArrow, prevArrow, nextArrow, seqArrow,
  LANG_LIST, t, type Lang,
} from './i18n'

initLang()

const app = document.querySelector<HTMLDivElement>('#app')!
let data: Data = load()
try { if (migrateFixed(data, bankItem)) save(data) } catch { /* never block the app */ }
type Screen = 'landing' | 'home' | 'practice' | 'summary' | 'exam' | 'review' | 'paper' | 'plan' | 'pin' | 'parent' | 'about' | 'faq' | 'groups'
const SEEN_KEY = 'gifted-prep-skip-landing'
let faqFrom: Screen = 'home'
let groupsFrom: Screen = 'home'
const hashScreen = (): 'faq' | 'groups' | null => { const h = location.hash.replace(/^#/, '').toLowerCase(); return h === 'faq' || h === 'groups' ? h : null }
const initialHash = hashScreen()
let screen: Screen = initialHash ?? (localStorage.getItem(SEEN_KEY) ? 'home' : 'landing')
if (initialHash === 'faq') faqFrom = 'home'
if (initialHash === 'groups') groupsFrom = 'home'
const SESSION_N = 12
const L = 'אבגד'
const OFFICIAL_DESC = 'https://meyda.education.gov.il/files/gifted/test-shlav2-description.pdf'
const OFFICIAL_EX = 'https://meyda.education.gov.il/files/gifted/test-shlav2-example.pdf'
const OFFICIAL_ANS = 'https://meyda.education.gov.il/files/gifted/test-shlav2-example-answers.pdf'
const WA = 'https://chat.whatsapp.com/H6L5jeHPNT0AmgmK83oZ8M'

let fbItem: GItem | null = null
const strip = (h: string) => { const d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim() }
const esc = (s: string) => s.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!))
const label = (tp: string) => (tp.startsWith('g:') ? t().gtypeTitle[tp.slice(2) as GType] || tp : tp)
const heNoteHtml = () => { const n = t().hebrewQuestionsNote; return n ? `<div class="he-note">${n}</div>` : '' }
const privacyFullHtml = () => `<ul class="land-ul">${t().privacyList.map((li) => `<li>${li}</li>`).join('')}</ul>`

export function feedbackText(it: GItem): string {
  const u = t()
  const opts = it.options.map((o, i) => `${L[i]}. ${strip(o) || u.fbShape}`).join('\n')
  return u.fbPromptTemplate(it.id, u.gtypeTitle[it.type], it.plain, opts)
}
async function copyText(txt: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(txt); return true } catch {
    const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy') } catch { ok = false } ta.remove(); return ok
  }
}
function feedbackPopup(text: string, copied: boolean): void {
  const u = t()
  const arr = seqArrow()
  const d = document.createElement('div'); d.className = 'fb-pop'; d.id = 'fbPop'; d.dir = currentDir()
  d.innerHTML = `<div class="fb-box">${copied
    ? `<p class="fb-big">${u.fbCopied1}</p><p class="fb-big">${u.fbCopied2(arr)}</p>`
    : `<p class="fb-big">${u.fbNotCopied(arr)}</p><textarea class="fb-ta" readonly>${esc(text)}</textarea>`}
    <a class="primary wa-link" id="fbOpen" href="${WA}" target="_blank" rel="noopener">${u.fbOpenGroup}</a>
    <p class="fb-note">${u.waNote}</p><button class="ghost" id="fbClose">${u.close}</button></div>`
  document.body.appendChild(d)
  const close = () => d.remove()
  d.querySelector('#fbOpen')!.addEventListener('click', () => setTimeout(close, 300))
  d.querySelector('#fbClose')!.addEventListener('click', close)
}
function bindFeedback(): void {
  app.querySelector('#fbBtn')?.addEventListener('click', async () => {
    if (!fbItem) return
    const txt = feedbackText(fbItem)
    feedbackPopup(txt, await copyText(txt))
  })
}

// ---------- Language switcher ----------
let cleanupLangEvents: (() => void) | null = null

function langSwitcherHtml(): string {
  const u = t()
  const cur = getLangMeta()
  const opts = LANG_LIST.map((l) => {
    const active = l.code === cur.code
    return `<button type="button" class="lang-opt${active ? ' on' : ''}" role="menuitemradio" aria-checked="${active}" data-lang="${l.code}" lang="${l.code}"><span>${l.name}</span>${active ? '<span class="lang-chk" aria-hidden="true">✓</span>' : ''}</button>`
  }).join('')
  return `<div class="lang-wrap" id="langWrap">
    <button type="button" class="lang-btn" id="langBtn" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(u.langSwitchAria)}">
      <span aria-hidden="true">🌐</span><span class="lang-cur">${cur.name}</span><span class="lang-caret" aria-hidden="true">▾</span>
    </button>
    <div class="lang-menu" id="langMenu" role="menu" hidden>${opts}</div>
  </div>`
}

function bindLangSwitcher(): void {
  if (cleanupLangEvents) { cleanupLangEvents(); cleanupLangEvents = null }
  const wrap = app.querySelector<HTMLElement>('#langWrap')
  const btn = app.querySelector<HTMLButtonElement>('#langBtn')
  const menu = app.querySelector<HTMLElement>('#langMenu')
  if (!wrap || !btn || !menu) return

  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false') }
  const toggle = () => {
    const open = menu.hidden
    menu.hidden = !open
    btn.setAttribute('aria-expanded', String(open))
  }
  btn.addEventListener('click', (e) => { e.stopPropagation(); toggle() })
  menu.querySelectorAll<HTMLButtonElement>('.lang-opt').forEach((opt) => {
    opt.addEventListener('click', () => {
      const code = opt.dataset.lang as Lang
      close()
      if (code && code !== getLang()) {
        setLang(code)
        render()
      }
    })
  })
  const onDocClick = (e: MouseEvent) => { if (!wrap.contains(e.target as Node)) close() }
  const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus() } }
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeyDown)
  cleanupLangEvents = () => {
    document.removeEventListener('click', onDocClick)
    document.removeEventListener('keydown', onKeyDown)
  }
}

function shell(inner: string, right = ''): void {
  const u = t()
  document.title = u.siteTitle
  app.innerHTML = `<div class="wrap"><div class="top"><div class="hello brand"><img src="${import.meta.env.BASE_URL}marina-logo.png" alt="MARINA" class="brand-logo"/> <span class="brand-name">${u.brandName}</span></div><div class="top-actions">${right}${langSwitcherHtml()}</div></div>${inner}
  <footer class="foot"><p>${u.disclaimer}</p><p>🔒 ${u.privacy}</p><p><a href="#" id="lnkAbout">${u.aboutLink}</a></p></footer></div>`
  bindLangSwitcher()
  app.querySelector('#lnkAbout')?.addEventListener('click', (e) => { e.preventDefault(); go('about') })
}
function syncHash(s: Screen): void {
  try {
    if (s === 'faq' || s === 'groups') { if (location.hash !== '#' + s) history.replaceState(null, '', location.pathname + location.search + '#' + s) }
    else if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  } catch { /* restricted history: ignore */ }
}
function go(s: Screen): void {
  document.querySelector('#replacePop')?.remove()
  if (screen === 'exam' && s !== 'exam') pauseExamClock()
  if (screen === 'practice' && s !== 'practice') pausePracticeClock()
  if (screen === 'review' && s !== 'review') reviewActive = false
  stopTimer(); screen = s; syncHash(s); render(); window.scrollTo(0, 0)
}
window.addEventListener('hashchange', () => {
  const h = hashScreen()
  if (h) { if (h === 'faq') faqFrom = 'home'; else groupsFrom = 'home'; if (screen !== h) go(h) }
  else if (screen === 'faq' || screen === 'groups') go('home')
})
function render(): void {
  ;({ landing: renderLanding, home: renderHome, practice: renderPractice, summary: renderSummary, exam: renderExam, review: renderReview, paper: renderPaper, plan: renderPlan, pin: renderPin, parent: renderParent, about: renderAbout, faq: renderFaq, groups: renderGroups } as Record<Screen, () => void>)[screen]()
}


// ---------- landing ----------
function renderLanding(): void {
  const u = t()
  const types = GTYPES.map((tp) => `<li>${GTYPE_META[tp].emoji} ${u.gtypeTitle[tp]}</li>`).join('')
  shell(`
    <div class="land">
    ${resumeBoxHtml()}
    <h1 class="land-h">${u.landHeading}</h1>
    <p class="lead">${u.landLead}</p>
    <p class="note land-year">${u.landYear}</p>
    <div class="panel calm"><b>${u.landGoalTitle}</b><p>${u.landGoalBody}</p><p>🌱 ${u.calm}</p></div>
    <div class="panel"><b>${u.landTypesTitle}</b><ul class="land-ul">${types}</ul></div>
    <div class="panel"><b>${u.landWhatsTitle}</b><ul class="land-ul">${u.landWhatsList.map((li) => `<li>${li}</li>`).join('')}</ul></div>
    <div class="panel"><b>${u.landHowTitle}</b><ul class="land-ul">${u.landHowList.map((li) => `<li>${li}</li>`).join('')}</ul></div>
    <div class="panel"><b>${u.landPrivacyTitle}</b>${privacyFullHtml()}</div>
    <div class="panel"><ul class="land-ul">
      <li>${u.landFree}</li>
      <li>${u.landUnofficial}</li></ul></div>
    <div class="panel"><b>${u.landFeedbackTitle}</b><p>${u.landFeedbackBody(WA)}</p><p class="note">${u.waNote}</p></div>
    <p class="note">${u.landBuiltBy}</p>
    <label class="land-rem"><input type="checkbox" id="rem"/> ${u.landDontShow}</label>
    <button class="primary" id="start">${u.landStart}</button>
    <p class="note"><a href="#" id="skip">${u.landSkip}</a></p>
    <div class="land-parents"><p class="note land-parents-t">${u.landParentsLabel}</p>
    <button class="ghost wide" id="landFaq">${u.btnFaq}</button>
    <button class="ghost wide" id="landGroups">${u.btnGroups}</button></div></div>`)
  bindResume()
  const enter = () => { if (app.querySelector<HTMLInputElement>('#rem')!.checked) localStorage.setItem(SEEN_KEY, '1'); go('home') }
  app.querySelector('#start')!.addEventListener('click', enter)
  app.querySelector('#skip')!.addEventListener('click', (e) => { e.preventDefault(); enter() })
  app.querySelector('#landFaq')!.addEventListener('click', () => { faqFrom = 'landing'; go('faq') })
  app.querySelector('#landGroups')!.addEventListener('click', () => { groupsFrom = 'landing'; go('groups') })
}

// ---------- home ----------
function renderHome(): void {
  const u = t()
  shell(`
    ${resumeBoxHtml()}
    <p class="lead">${u.homeLead}</p>
    <div class="mod-grid" id="mods"></div>
    <button class="primary" id="btnMixed">${u.btnMixed}</button>
    <button class="primary" id="btnExam">${u.btnExam}</button>
    <button class="ghost" id="btnPaper">${u.btnPaper}</button>
    <button class="ghost" id="btnPlan">${u.btnPlan}</button>
    <button class="ghost" id="btnParent">${u.btnParent}</button>
    <button class="ghost" id="btnFaq">${u.btnFaq}</button>
    <button class="ghost wide" id="btnGroups">${u.btnGroups}</button>
    <p class="note"><a href="#" id="lnkLanding">${u.homeWhatIs}</a></p>
    <p class="note">${u.homeAttemptsNote}</p>
    <p class="note">${u.homeOfficialPrefix} <a href="${OFFICIAL_DESC}" target="_blank" rel="noopener">${u.homeOfficialLink}</a></p>`)
  bindResume()
  const grid = app.querySelector('#mods')!
  GTYPES.forEach((tp) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mod-card'
    b.innerHTML = `<div class="mod-emoji">${GTYPE_META[tp].emoji}</div><div class="mod-title">${u.gtypeTitle[tp]}</div>`
    b.addEventListener('click', () => startPractice(tp)); grid.appendChild(b)
  })
  app.querySelector('#btnMixed')!.addEventListener('click', () => startPractice('mixed'))
  app.querySelector('#btnExam')!.addEventListener('click', startExam)
  app.querySelector('#btnPlan')!.addEventListener('click', () => go('plan'))
  app.querySelector('#btnPaper')!.addEventListener('click', () => go('paper'))
  app.querySelector('#lnkLanding')!.addEventListener('click', (e) => { e.preventDefault(); go('landing') })
  app.querySelector('#btnParent')!.addEventListener('click', () => go(data.pin ? 'pin' : 'parent'))
  app.querySelector('#btnFaq')!.addEventListener('click', () => { faqFrom = 'home'; go('faq') })
  app.querySelector('#btnGroups')!.addEventListener('click', () => { groupsFrom = 'home'; go('groups') })
}

// ---------- practice ----------
let items: GItem[] = []
let qi = 0, attempts = 0, answers: string[] = [], itemStart = 0, okCount = 0, firstCount = 0
let helpList: string[] = []
let curType: GType | 'mixed' = 'mixed'
let qDone: null | 'ok' | 'help' = null
let pSpent = 0, pRunning = false
let practiceActive = false
function practiceSpent(): number { return pSpent + (pRunning ? Date.now() - itemStart : 0) }
function pausePracticeClock(): void { if (pRunning) { pSpent += Date.now() - itemStart; pRunning = false } }
function resumePracticeClock(): void { if (!pRunning) { itemStart = Date.now(); pRunning = true } }
function savePractice(): void {
  if (!practiceActive || !items.length) return
  const s: PracticeSave = { v: 1, kind: 'practice', savedAt: Date.now(), curType, ids: items.map((it) => it.id), qi, attempts, answers: [...answers], okCount, firstCount, helpList: [...helpList], spentMs: practiceSpent(), done: qDone }
  writeResume(s)
}
function startPractice(tp: GType | 'mixed'): void {
  askBeforeReplacing(() => beginPractice(tp))
}
function beginPractice(tp: GType | 'mixed'): void {
  curType = tp; items = pickSession(tp, data.log, SESSION_N)
  qi = 0; attempts = 0; answers = []; okCount = 0; firstCount = 0; helpList = []; itemStart = Date.now()
  qDone = null; pSpent = 0; pRunning = true; practiceActive = true
  go('practice'); savePractice()
}
function itemHtml(it: GItem): string {
  const u = t()
  fbItem = it
  return `<div class="qcard gcard" dir="rtl" lang="he"><div class="name-badge" dir="${currentDir()}">${u.gtypeTitle[it.type]}</div><div class="prompt">${it.prompt ?? GTYPE_META[it.type].promptHe}</div>${it.how ? `<div class="g-how">💡 ${it.how}</div>` : ''}<div class="g-stem">${it.stem}</div>
  <div class="opt-grid g-opts">${it.options.map((o, i) => `<button type="button" class="opt g-opt" data-i="${i}"><span class="g-letter">${L[i]}.</span> <span class="g-optbody">${o}</span></button>`).join('')}</div></div>
  <button type="button" class="fb-btn" id="fbBtn">${u.fbBtn}</button><p class="fb-note">${u.fbNote}</p>`
}
function renderPractice(): void {
  const u = t()
  practiceActive = true
  if (!document.hidden) resumePracticeClock()
  const it = items[qi]
  shell(`
    ${heNoteHtml()}
    <div class="stats"><div class="chip"><b>${qi + 1}/${items.length}</b><small>${u.chipQuestion}</small></div><div class="chip"><b>${okCount}</b><small>${u.chipCorrect}</small></div></div>
    <div class="progress"><div class="bar" style="width:${(qi / items.length) * 100}%"></div></div>
    ${attempts > 0 ? `<p class="note">${u.attemptOf3(attempts + 1)}</p>` : ''}
    <div id="qhost">${itemHtml(it)}</div><div class="msg" id="msg"></div>
    <button class="ghost" id="btnStop">${u.btnStop}</button>`)
  bindFeedback()
  app.querySelectorAll<HTMLButtonElement>('.g-opt').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.i))))
  app.querySelector('#btnStop')!.addEventListener('click', () => { if (confirm(t().confirmStopPractice)) { practiceActive = false; clearResume(); qi > 0 ? go('summary') : go('home') } })
  if (qDone) showDone(it)
}
function log(it: GItem, outcome: ExerciseLog['outcome']): void {
  data.log = [...data.log, { at: Date.now(), date: todayKey(), area: 'gifted' as const, type: 'g:' + it.type, itemId: it.id, answers: [...answers], attempts, ms: practiceSpent(), outcome, plain: it.plain }].slice(-3000)
  save(data)
}
function showDone(it: GItem): void {
  const u = t()
  const msg = app.querySelector<HTMLElement>('#msg')!
  app.querySelectorAll<HTMLButtonElement>('.g-opt').forEach((b) => (b.disabled = true))
  if (qDone === 'ok') {
    msg.className = 'msg ok'; msg.textContent = attempts > 1 ? u.msgGoodNow : u.msgGreat
    setTimeout(next, 700); return
  }
  msg.className = 'msg no'
  const why = whyHtml(it)
  if (!why) { msg.textContent = u.helpMsg + ' 💛'; setTimeout(next, 2600); return }
  msg.innerHTML = `${esc(u.helpMsg)} 💛${why}<button type="button" class="primary" id="gotIt">${u.btnGotIt}</button>`
  msg.querySelector('#gotIt')!.addEventListener('click', next)
}
function answer(i: number): void {
  if (qDone) return
  const u = t()
  const it = items[qi]
  app.querySelectorAll<HTMLButtonElement>('.g-opt').forEach((b) => (b.disabled = true))
  attempts++; answers.push(L[i])
  const msg = app.querySelector<HTMLElement>('#msg')!
  if (i === it.correct) {
    msg.className = 'msg ok'; msg.textContent = attempts > 1 ? u.msgGoodNow : u.msgGreat
    okCount++; if (attempts === 1) firstCount++
    log(it, attempts === 1 ? 'first' : 'solved'); qDone = 'ok'; savePractice(); setTimeout(next, 700); return
  }
  msg.className = 'msg no'
  if (attempts < 3) { savePractice(); msg.textContent = attempts === 1 ? u.msgTryAgain1 : u.msgTryAgain2; setTimeout(render, 1000); return }
  helpList.push(it.plain); log(it, 'help'); qDone = 'help'; savePractice()
  const why = whyHtml(it)
  if (!why) { msg.textContent = u.helpMsg + ' 💛'; setTimeout(next, 2600); return }
  msg.innerHTML = `${esc(u.helpMsg)} 💛${why}<button type="button" class="primary" id="gotIt">${u.btnGotIt}</button>`
  msg.querySelector('#gotIt')!.addEventListener('click', next)
}
function next(): void {
  if (screen !== 'practice' || !practiceActive) return
  qi++; attempts = 0; answers = []; qDone = null; pSpent = 0; itemStart = Date.now(); pRunning = !document.hidden
  if (qi >= items.length) { practiceActive = false; clearResume(); go('summary') } else { render(); savePractice() }
}
function renderSummary(): void {
  const u = t()
  const tip = curType === 'mixed' ? '' : `<div class="panel"><b>${u.sumTipLabel}</b> ${u.gtypeTip[curType]}</div>`
  shell(`<h2>${u.sumTitle}</h2>
    <div class="stats"><div class="chip"><b>${okCount}/${qi}</b><small>${u.chipCorrect}</small></div><div class="chip"><b>${firstCount}</b><small>${u.chipFirstTry}</small></div></div>
    ${helpList.length ? `<div class="panel"><b>${u.sumHelpHeader}</b><ul class="help-list" dir="rtl" lang="he">${helpList.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></div>` : `<p class="lead">${u.sumAllSolved}</p>`}
    ${tip}
    <button class="primary" id="again">${u.sumAgain}</button><button class="ghost" id="home">${u.homeBtn}</button>`)
  app.querySelector('#again')!.addEventListener('click', () => startPractice(curType))
  app.querySelector('#home')!.addEventListener('click', () => go('home'))
}

// ---------- mock test (v8: paper-test navigation, full sitting, review) ----------
const EXAM_ORDER: GType[] = ['analogy', 'sentence', 'word', 'numshape', 'figural']
const EXAM_N = 10
const EXAM_CHAPTER_MS = 14 * 60 * 1000
const REMIND_MS = 2 * 60 * 1000
type Ch = { type: GType; items: GItem[]; ans: (number | null)[]; flag: boolean[]; start: number; ms: number[] }
type ExamMode = 'full' | 'breaks' | 'single'
let exam: Ch[] = [], ec = 0, eq = 0, qStart = 0
let examMode: ExamMode = 'breaks', examStart = 0, askEnd = false
let ephase: 'intro' | 'pick' | 'ch' | 'q' | 'res' = 'intro'
let examActive = false
let examClockPaused = false, examPausedLeft = EXAM_CHAPTER_MS
let examElapsedBase = 0, examRunFrom = 0
function examElapsed(): number { return examElapsedBase + (examRunFrom ? Date.now() - examRunFrom : 0) }
function saveExam(): void {
  if (!examActive || !exam.length || (ephase !== 'ch' && ephase !== 'q')) return
  const s: ExamSave = {
    v: 1, kind: 'exam', savedAt: Date.now(), mode: examMode, phase: ephase, ec, eq, askEnd,
    leftMs: ephase === 'q' ? left() : EXAM_CHAPTER_MS, examElapsedMs: examElapsed(),
    qSpentMs: ephase === 'q' && !examClockPaused ? Math.max(0, Date.now() - qStart) : 0,
    chapters: exam.map((c) => ({ type: c.type, ids: c.items.map((it) => it.id), ans: [...c.ans], flag: [...c.flag], ms: [...c.ms] })),
  }
  writeResume(s)
}
let timerId: number | undefined
function stopTimer(): void { if (timerId) clearInterval(timerId); timerId = undefined }
function startExam(): void { ephase = 'intro'; go('exam') }
function buildExam(mode: ExamMode, types: GType[]): void {
  askBeforeReplacing(() => beginExam(mode, types))
}
function beginExam(mode: ExamMode, types: GType[]): void {
  const seen: Record<string, number> = {}
  for (const r of data.log) seen[r.itemId] = (seen[r.itemId] ?? 0) + 1
  exam = types.map((tp) => { const it = pickExamChapter(tp, EXAM_N, seen, data.log); return { type: tp, items: it, ans: it.map(() => null), flag: it.map(() => false), start: 0, ms: it.map(() => 0) } })
  examMode = mode; examStart = 0; ec = 0; eq = 0; askEnd = false; ephase = 'ch'
  examActive = true; examClockPaused = false; examElapsedBase = 0; examRunFrom = 0
  render(); window.scrollTo(0, 0); saveExam()
}
const left = () => examClockPaused ? examPausedLeft : Math.max(0, EXAM_CHAPTER_MS - (Date.now() - exam[ec].start))
const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`
const empties = (ch: Ch) => ch.ans.filter((a) => a === null).length
function remindHtml(): string {
  const ch = exam[ec], n = empties(ch)
  return left() <= REMIND_MS && n > 0 ? t().examRemind(n) : ''
}
function tick(): void {
  stopTimer()
  timerId = window.setInterval(() => {
    const el = document.querySelector('#gtimer'); if (el) el.textContent = t().examTimer(fmt(left()))
    const rm = document.querySelector<HTMLElement>('#gremind'); if (rm) { const txt = remindHtml(); rm.textContent = txt; rm.hidden = !txt }
    saveExam()
    if (left() === 0) { stopTimer(); leaveQ(); alert(t().examTimeUp); nextCh() }
  }, 1000)
}
function pauseExamClock(): void {
  if (!examActive) return
  if (ephase === 'q' && exam[ec] && !examClockPaused) {
    examPausedLeft = left()
    exam[ec].ms[eq] += Math.max(0, Date.now() - qStart); qStart = Date.now()
    examClockPaused = true
    if (examRunFrom) { examElapsedBase += Date.now() - examRunFrom; examRunFrom = 0 }
  }
  stopTimer(); saveExam()
}
function resumeExamClock(): void {
  if (!examClockPaused || ephase !== 'q' || !exam[ec] || screen !== 'exam') return
  exam[ec].start = Date.now() - (EXAM_CHAPTER_MS - examPausedLeft)
  qStart = Date.now(); examClockPaused = false
  if (examStart && !examRunFrom) examRunFrom = Date.now()
  tick()
}
function leaveQ(): void { if (ephase === 'q' && exam[ec] && !examClockPaused) { exam[ec].ms[eq] += Date.now() - qStart; qStart = Date.now() } }
function gotoQ(i: number): void { leaveQ(); eq = Math.max(0, Math.min(exam[ec].items.length - 1, i)); askEnd = false; render(); window.scrollTo(0, 0); saveExam() }
function nextCh(): void {
  stopTimer(); ec++; eq = 0; askEnd = false; examClockPaused = false
  if (ec >= exam.length) finishExam(); else { ephase = 'ch'; render(); window.scrollTo(0, 0); saveExam() }
}
function finishExam(): void {
  stopTimer(); examActive = false; examClockPaused = false; examRunFrom = 0; clearResume(); ec = exam.length - 1
  let ok = 0, total = 0
  const at = Date.now(), mItems: MockItem[] = []
  exam.forEach((ch) => ch.items.forEach((it, i) => {
    const a = ch.ans[i]; total++; if (a === it.correct) ok++
    mItems.push(ch.flag[i] ? { id: it.id, a, f: 1 } : { id: it.id, a })
    data.log.push({ at, date: todayKey(), area: 'gifted', type: 'g:' + it.type, itemId: it.id, answers: a == null ? [] : [L[a]], attempts: a == null ? 0 : 1, ms: ch.ms[i], outcome: a === it.correct ? 'first' : 'help', plain: it.plain })
  }))
  data.mocks.push({ at, ok, total, mode: examMode, items: mItems }); save(data)
  ephase = 'res'; render(); window.scrollTo(0, 0)
}
function renderExam(): void {
  const u = t()
  const ba = backArrow()
  if (ephase === 'intro') {
    shell(`<h2>${u.examTitle}</h2>${heNoteHtml()}<div class="panel calm">🌱 ${u.calm}</div>
    <div class="panel exam-instr"><p>${u.navTip}</p><p class="note">${u.examIntroNote}</p></div>
    <button class="primary" id="mFull">${u.examFullBtn}</button>
    <p class="note">${u.examFullNote}</p>
    <button class="primary alt" id="mBreaks">${u.examBreaksBtn}</button>
    <button class="ghost wide" id="mSingle">${u.examSingleBtn}</button>
    <button class="ghost" id="back">${ba} ${u.back}</button>`)
    app.querySelector('#mFull')!.addEventListener('click', () => buildExam('full', EXAM_ORDER))
    app.querySelector('#mBreaks')!.addEventListener('click', () => buildExam('breaks', EXAM_ORDER))
    app.querySelector('#mSingle')!.addEventListener('click', () => { ephase = 'pick'; render() })
    app.querySelector('#back')!.addEventListener('click', () => go('home')); return
  }
  if (ephase === 'pick') {
    shell(`<h2>${u.examPickTitle}</h2><div class="mod-grid" id="mods"></div><button class="ghost" id="back">${ba} ${u.back}</button>`)
    const grid = app.querySelector('#mods')!
    EXAM_ORDER.forEach((tp) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mod-card'
      b.innerHTML = `<div class="mod-emoji">${GTYPE_META[tp].emoji}</div><div class="mod-title">${u.gtypeTitle[tp]}</div>`
      b.addEventListener('click', () => buildExam('single', [tp])); grid.appendChild(b)
    })
    app.querySelector('#back')!.addEventListener('click', () => { ephase = 'intro'; render() }); return
  }
  if (ephase === 'ch') {
    const tp = exam[ec].type
    const between = ec === 0 ? '' : examMode === 'full' ? `<div class="panel calm">${u.examBetweenFull}</div>` : examMode === 'breaks' ? `<div class="panel calm">${u.examBetweenBreaks}</div>` : ''
    const total = examMode === 'full' && examStart ? `<p class="note">${u.examElapsed(Math.round(examElapsed() / 60000))}</p>` : ''
    shell(`${between}${heNoteHtml()}<h2>${u.examPartHeader(ec + 1, exam.length, u.gtypeTitle[tp])}</h2><div class="panel exam-instr"><strong>${u.examInstrHeading}</strong><p>${u.examInstr[tp]}</p><p class="note">${u.examPartMeta(EXAM_N)} · ${u.navTip}</p></div>${total}<button class="primary" id="go">${u.examStartPart}</button>`)
    app.querySelector('#go')!.addEventListener('click', () => { if (!examStart) examStart = Date.now(); if (!examRunFrom) examRunFrom = Date.now(); exam[ec].start = Date.now(); qStart = Date.now(); eq = 0; ephase = 'q'; examClockPaused = false; tick(); render(); saveExam() }); return
  }
  if (ephase === 'q') {
    const ch = exam[ec], last = eq === ch.items.length - 1, n = empties(ch)
    const map = ch.items.map((_, i) => `<button type="button" class="qm ${ch.ans[i] !== null ? 'done' : 'empty'}${ch.flag[i] ? ' flag' : ''}${i === eq ? ' cur' : ''}" data-q="${i}" aria-label="${esc(u.examQMapAria(i + 1))}">${i + 1}${ch.flag[i] ? '<i>🚩</i>' : ''}</button>`).join('')
    const r = remindHtml()
    const pa = prevArrow(), na = nextArrow()
    shell(`${heNoteHtml()}<div class="g-timer" id="gtimer">${u.examTimer(fmt(left()))}</div><div class="g-remind" id="gremind" ${r ? '' : 'hidden'}>${r}</div>
    <p class="note">${u.examPartProgress(ec + 1, exam.length, eq + 1, ch.items.length)}</p>
    <div class="qmap" id="qmap">${map}</div><p class="qm-legend"><span class="qm done">✓</span> ${u.examLegendDone} <span class="qm empty">&nbsp;</span> ${u.examLegendEmpty} <span class="qm flag">🚩</span> ${u.examLegendFlag}</p>
    <div id="qhost">${itemHtml(ch.items[eq])}</div>
    <div class="exnav"><button type="button" class="ghost" id="qPrev" ${eq === 0 ? 'disabled' : ''}>${pa} ${u.examPrev}</button><button type="button" class="ghost flagbtn${ch.flag[eq] ? ' on' : ''}" id="qFlag">🚩 ${ch.flag[eq] ? u.examFlagged : u.examFlag}</button><button type="button" class="ghost" id="qNext">${last ? u.examToEnd : `${u.examNext} ${na}`}</button></div>
    ${askEnd ? `<div class="panel tip" id="endAsk"><b>${u.examUnansweredTitle(n)}</b><p>${u.examUnansweredBody}</p><button class="primary" id="goEmpty">${u.examGoEmpty}</button><button class="ghost wide" id="endNow">${u.examEndNow}</button></div>` : `<button class="ghost wide" id="qEnd">${u.examEndPart}</button>`}`)
    bindFeedback()
    const a = ch.ans[eq]
    app.querySelectorAll<HTMLButtonElement>('.g-opt').forEach((b) => {
      if (a !== null && Number(b.dataset.i) === a) b.classList.add('sel')
      b.addEventListener('click', () => {
        const was = ch.ans[eq]; ch.ans[eq] = Number(b.dataset.i); saveExam()
        app.querySelectorAll('.g-opt').forEach((x) => x.classList.remove('sel')); b.classList.add('sel')
        if (was === null && !last) setTimeout(() => gotoQ(eq + 1), 350); else gotoQ(eq)
      })
    })
    app.querySelectorAll<HTMLButtonElement>('.qm[data-q]').forEach((b) => b.addEventListener('click', () => gotoQ(Number(b.dataset.q))))
    app.querySelector('#qPrev')!.addEventListener('click', () => gotoQ(eq - 1))
    app.querySelector('#qFlag')!.addEventListener('click', () => { ch.flag[eq] = !ch.flag[eq]; gotoQ(eq) })
    const end = () => { if (empties(ch)) { askEnd = true; render(); saveExam() } else { leaveQ(); nextCh() } }
    app.querySelector('#qNext')!.addEventListener('click', () => (last ? end() : gotoQ(eq + 1)))
    app.querySelector('#qEnd')?.addEventListener('click', end)
    app.querySelector('#goEmpty')?.addEventListener('click', () => gotoQ(ch.ans.findIndex((x) => x === null)))
    app.querySelector('#endNow')?.addEventListener('click', () => { leaveQ(); nextCh() })
    return
  }
  let ok = 0, tot = 0
  const rows = exam.map((ch, ci) => { const g = ch.items.filter((it, i) => ch.ans[i] === it.correct).length; ok += g; tot += ch.items.length; return `<tr><td>${ci + 1}. ${u.gtypeTitle[ch.type]}</td><td>${g}/${ch.items.length}</td><td>${empties(ch)}</td><td>${secs(ch.ms.reduce((a, b) => a + b, 0))}</td></tr>` }).join('')
  const m = data.mocks[data.mocks.length - 1], toReview = m ? reviewList(m).length : 0
  shell(`<h2>${u.examResultsTitle}</h2><div class="panel calm">🌱 ${u.examResultsWellDone} ${u.calm}</div><div class="stats"><div class="chip"><b>${ok}/${tot}</b><small>${u.chipCorrect}</small></div></div>
  <table class="xlog-t"><tr><th>${u.examTblPart}</th><th>${u.examTblCorrect}</th><th>${u.examTblEmpty}</th><th>${u.examTblTime}</th></tr>${rows}</table>
  ${toReview ? `<button class="primary" id="rev">${u.examReviewBtn(toReview)}</button><p class="note">${u.examReviewNote}</p>` : `<p class="lead">${u.examAllRight}</p>`}
  <button class="ghost wide" id="home">${u.homeBtn}</button>`)
  app.querySelector('#rev')?.addEventListener('click', () => startReview(m!))
  app.querySelector('#home')!.addEventListener('click', () => go('home'))
}

// ---------- learn from mistakes (after a mock test) ----------
type RevRow = { it: GItem; a: number | null; f?: boolean }
let review: RevRow[] = [], ri = 0
let reviewActive = false, reviewMockAt = 0
function saveReview(): void { if (reviewActive && review.length) writeResume({ v: 1, kind: 'review', savedAt: Date.now(), mockAt: reviewMockAt, ri }) }
function reviewList(m: Data['mocks'][number]): RevRow[] {
  let rows: { id: string; a: number | null; f?: number }[] = m.items ?? []
  if (!m.items) rows = data.log.filter((r) => Math.abs(r.at - m.at) < 3000 && r.attempts <= 1).map((r) => ({ id: r.itemId, a: r.answers.length ? L.indexOf(r.answers[0]) : null }))
  const out: RevRow[] = []
  for (const x of rows) { const it = bankItem(x.id); if (it && x.a !== it.correct) out.push({ it, a: x.a, f: !!x.f }) }
  return out
}
function startReview(m: Data['mocks'][number]): void {
  if (reviewList(m).length) askBeforeReplacing(() => beginReview(m)); else beginReview(m)
}
function beginReview(m: Data['mocks'][number]): void { review = reviewList(m); ri = 0; reviewMockAt = m.at; reviewActive = review.length > 0; go('review'); saveReview() }
function fillSentence(it: GItem): string {
  const parts = strip(it.options[it.correct]).split('/').map((s) => s.trim())
  let k = 0
  return strip(it.stem).replace(/_{2,}/g, () => `<b class="fill">${esc(parts[k++] ?? '___')}</b>`)
}
function whyHtml(it: GItem): string {
  const u = t()
  if (it.why) return `<div class="why"><b>${u.whyRuleTitle}</b><p dir="rtl" lang="he">${it.why}</p></div>`
  if (it.type === 'sentence') return `<div class="why"><b>${u.whySentenceTitle}</b><p dir="rtl" lang="he">${fillSentence(it)}</p><p class="note">${u.whySentenceNote}</p></div>`
  return ''
}
function renderReview(): void {
  const u = t()
  const ba = backArrow(), pa = prevArrow(), na = nextArrow()
  if (!review.length) { shell(`<h2>${u.revTitle}</h2><p class="lead">${u.revEmpty}</p><button class="ghost" id="back">${ba} ${u.back}</button>`); app.querySelector('#back')!.addEventListener('click', () => go('home')); return }
  const { it, a, f } = review[ri]
  const why = whyHtml(it)
  const choiceTxt = a === null ? u.revSkipped : u.revPicked(L[a])
  shell(`<h2>${u.revTitle}</h2>${heNoteHtml()}<p class="note">${u.revMeta(ri + 1, review.length, choiceTxt, !!f)}</p>
  <div id="qhost" class="review">${itemHtml(it)}</div>
  <div class="panel rev-ans">${u.revCorrectLabel} <b>${L[it.correct]}</b>${it.type === 'figural' ? '' : ` (<span dir="rtl" lang="he">${esc(strip(it.options[it.correct]))}</span>)`}</div>
  ${why}
  ${why && it.why ? '' : `<div class="panel tip"><b>${u.revTogetherTitle}</b><p>${it.how ? `<span dir="rtl" lang="he">${esc(it.how)}</span> ` : ''}${u.revTogetherBody}</p></div>`}
  <div class="exnav"><button class="ghost" id="rPrev" ${ri === 0 ? 'disabled' : ''}>${pa} ${u.examPrev}</button><button class="ghost" id="rNext">${ri === review.length - 1 ? u.finish : `${u.examNext.split(' / ')[0]} ${na}`}</button></div>
  <button class="ghost wide" id="back">${u.exit}</button>`)
  app.querySelectorAll<HTMLButtonElement>('#qhost .g-opt').forEach((b) => { const i = Number(b.dataset.i); b.disabled = true; if (i === it.correct) b.classList.add('right'); else if (i === a) b.classList.add('wrong') })
  app.querySelector('#fbBtn')?.remove(); app.querySelector('#qhost .fb-note')?.remove()
  app.querySelector('#rPrev')!.addEventListener('click', () => { ri--; render(); window.scrollTo(0, 0); saveReview() })
  app.querySelector('#rNext')!.addEventListener('click', () => { if (ri === review.length - 1) { reviewActive = false; clearResume(); go('home') } else { ri++; render(); window.scrollTo(0, 0); saveReview() } })
  app.querySelector('#back')!.addEventListener('click', () => { reviewActive = false; clearResume(); go('home') })
}

// ---------- paper practice ----------
let sheetHtml = ''
function makeSheet(types: GType[], per: number, key: boolean): string {
  const u = t()
  const seen: Record<string, number> = {}
  for (const r of data.log) seen[r.itemId] = (seen[r.itemId] ?? 0) + 1
  const keyRows: string[] = []
  let n = 0
  const parts = types.map((tp, pi) => {
    const all = pickExamChapter(tp, EXAM_N, seen, data.log)
    const picked = per >= all.length ? all : [0, 2, 4, 6, 9].slice(0, per).map((i) => all[i]).filter(Boolean)
    picked.forEach((it) => { seen[it.id] = (seen[it.id] ?? 0) + 1 })
    const qs = picked.map((it) => {
      n++; keyRows.push(`<tr><td>${pi + 1}</td><td>${n}</td><td><b>${L[it.correct]}</b></td></tr>`)
      return `<div class="pq" dir="rtl" lang="he"><div class="pq-h"><b>${n}.</b> ${it.prompt ?? GTYPE_META[it.type].promptHe}</div><div class="g-stem">${it.stem}</div>
      <div class="pq-opts">${it.options.map((o, i) => `<div class="pq-opt"><span class="pq-box"></span><b>${L[i]}.</b> <span class="g-optbody">${o}</span></div>`).join('')}</div></div>`
    }).join('')
    return `<section class="psec"><h3>${u.paperPartHead(pi + 1, u.gtypeTitle[tp])}</h3><p class="note">${u.examInstr[tp]} · ${u.paperPartMins(Math.round((14 * picked.length) / EXAM_N))}</p>${qs}</section>`
  }).join('')
  const d = new Date().toLocaleDateString(getLangMeta().locale)
  return `<div class="sheet" dir="${currentDir()}"><div class="ps-head"><h2>${u.paperSheetHead}</h2><p>${u.paperSheetNameDate(d)}</p><p class="note">${u.paperSheetNote} ${u.disclaimer}</p></div>${parts}
  ${key ? `<section class="pkey"><h2>${u.paperKeyHead}</h2><table class="xlog-t"><tr><th>${u.paperKeyPart}</th><th>${u.paperKeyQ}</th><th>${u.paperKeyA}</th></tr>${keyRows.join('')}</table></section>` : ''}</div>`
}
function renderPaper(): void {
  const u = t()
  const ba = backArrow()
  shell(`<div class="no-print"><h2>${u.paperTitle}</h2>
  <div class="panel"><b>${u.paperIntroTitle}</b><ul class="land-ul">${u.paperTips.map((tip) => `<li>${tip}</li>`).join('')}</ul></div>
  <div class="panel"><b>${u.paperOfficialTitle}</b><a class="primary wa-link" href="${OFFICIAL_EX}" target="_blank" rel="noopener">${u.paperOfficialEx}</a><a class="ghost wide wa-link" href="${OFFICIAL_ANS}" target="_blank" rel="noopener">${u.paperOfficialAns}</a><p class="note">${u.paperOfficialNote}</p></div>
  <div class="panel"><b>${u.paperSiteTitle}</b>${heNoteHtml()}<p class="note">${u.paperSiteNote}</p>
    <div class="pp-types">${EXAM_ORDER.map((tp) => `<label><input type="checkbox" class="ptype" value="${tp}" checked/> ${GTYPE_META[tp].emoji} ${u.gtypeTitle[tp]}</label>`).join('')}</div>
    <label class="land-rem"><input type="radio" name="pper" value="5" checked/> ${u.paperPer5}</label><label class="land-rem"><input type="radio" name="pper" value="10"/> ${u.paperPer10}</label>
    <label class="land-rem"><input type="checkbox" id="pkey" checked/> ${u.paperAddKey}</label>
    <button class="primary" id="mk">${u.paperMakeBtn}</button>${sheetHtml ? `<button class="ghost wide" id="reprint">${u.paperReprintBtn}</button>` : ''}</div>
  <button class="ghost" id="back">${ba} ${u.back}</button></div><div id="sheet">${sheetHtml}</div>`)
  app.querySelector('#mk')!.addEventListener('click', () => {
    const types = [...app.querySelectorAll<HTMLInputElement>('.ptype:checked')].map((x) => x.value as GType)
    if (!types.length) { alert(t().paperPickOneAlert); return }
    const per = Number(app.querySelector<HTMLInputElement>('input[name=pper]:checked')!.value)
    sheetHtml = makeSheet(types, per, app.querySelector<HTMLInputElement>('#pkey')!.checked)
    renderPaper(); setTimeout(() => window.print(), 300)
  })
  app.querySelector('#reprint')?.addEventListener('click', () => window.print())
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
  app.querySelector('.foot')?.classList.add('no-print'); app.querySelector('.top')?.classList.add('no-print')
}

// ---------- plan ----------
function planStart(): Date {
  if (!data.planStart) { data.planStart = dayKey(new Date()); save(data) }
  const [y, m, d] = data.planStart.split('-').map(Number); return new Date(y, m - 1, d)
}
function renderPlan(): void {
  const u = t()
  const ba = backArrow()
  const allPhases = getPhases()
  const start = planStart(), today = new Date()
  const week = Math.min(PLAN_WEEKS, Math.max(1, weekOf(start, today)))
  const ph = phaseOf(week) || allPhases[allPhases.length - 1]
  const task = taskFor(start, today, data.log), pr = progress(start, today, data.log)
  const btn = task.kind === 'practice' ? `<button class="primary" id="doTask">${pr.todayDone ? u.planBtnDoneAgain : u.planBtnStart} ▶</button>` : task.kind === 'mock' ? `<button class="primary" id="doTask">${u.planBtnMock}</button>` : ''
  const nxt = [...Array(7)].map((_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1), tk = taskFor(start, d, data.log)
    return `<div class="pl-day ${tk.kind}"><b>${u.dayPrefix(u.weekdaysShort[d.getDay()])}</b><span>${tk.kind === 'rest' ? u.planRestShort : tk.kind === 'mock' ? u.planMockShort : tk.kind === 'done' ? '—' : tk.text}</span></div>`
  }).join('')
  const phases = allPhases.map((p) => `<div class="pl-ph ${p.id === ph.id ? 'on' : week > p.to ? 'past' : ''}"><b>${p.name}</b><small>${p.to > p.from ? u.planWeeksPlur : u.planWeekSing}</small><small class="pl-wk" dir="ltr">${p.to > p.from ? `${p.from}–${p.to}` : p.from}</small></div>`).join('')
  shell(`<h2>${u.planTitle}</h2><p class="lead">${u.planWeekOf(week, PLAN_WEEKS, ph.name)}</p>
    <div class="pl-phases">${phases}</div>
    <div class="panel pl-today"><h3>${u.planTodayTitle}</h3><p>${task.text}</p>${btn}</div>
    <div class="panel"><b>${u.planProgressLabel}</b> ${u.planProgressText(pr.done, pr.planned)}<div class="pl-bar"><i style="width:${pr.planned ? Math.round((pr.done / pr.planned) * 100) : 0}%"></i></div><small class="note">${u.planProgressNote}</small></div>
    <p class="note">${ph.goal}</p><h3>${u.planNext7}</h3><div class="pl-next">${nxt}</div>
    <button class="ghost" id="restart">${u.planRestartBtn}</button><button class="ghost" id="back">${ba} ${u.back}</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
  app.querySelector('#restart')!.addEventListener('click', () => { if (confirm(t().planRestartConfirm)) { data.planStart = dayKey(new Date()); save(data); render() } })
  app.querySelector('#doTask')?.addEventListener('click', () => { if (task.kind === 'mock') startExam(); else if (task.kind === 'practice') startPractice(task.type) })
}

// ---------- parent ----------
function optText(it: GItem | undefined, letter: string): string {
  if (!it) return letter
  const i = L.indexOf(letter); if (i < 0) return letter
  const txt = it.type === 'figural' ? '' : strip(it.options[i] || '')
  return txt ? `${letter} (${esc(txt)})` : letter
}
type KS = { k: string; n: number; first: number; help: number }
function kindStats(rows: ExerciseLog[]): KS[] {
  const m: Record<string, KS> = {}
  rows.forEach((r) => { const k = kindOf(r.itemId); const x = (m[k] ||= { k, n: 0, first: 0, help: 0 }); x.n++; if (r.outcome === 'first') x.first++; if (r.outcome === 'help') x.help++ })
  return Object.values(m)
}
const kname = (k: string) => t().kindNames[k] || t().kindOther
function easyHard(rows: ExerciseLog[]): string {
  const u = t()
  const ks = kindStats(rows)
  const easy = ks.filter((x) => x.first / x.n >= 0.7).sort((a, b) => b.n - a.n).map((x) => kname(x.k))
  const hard = ks.filter((x) => x.first / x.n < 0.5 || x.help > 0).sort((a, b) => b.help - a.help || a.first / a.n - b.first / b.n).map((x) => kname(x.k))
  const parts: string[] = []
  if (easy.length) parts.push(u.parentEasy(easy.slice(0, 3).join(', ')))
  if (hard.length) parts.push(u.parentHard(hard.slice(0, 3).join(', ')))
  if (!parts.length) parts.push(u.parentNeither)
  return parts.join(' ')
}
function onlyOneNote(rows: ExerciseLog[], day = false): string {
  const types = new Set(rows.map((r) => r.type))
  if (types.size !== 1) return ''
  const topic = label([...types][0])
  return `<p class="note">${day ? t().parentOnlyOneDay(topic) : t().parentOnlyOneAll(topic)}</p>`
}
function kindSummary(rows: ExerciseLog[]): string {
  const u = t()
  if (!rows.length) return `<p class="note">${u.parentNoPracticeYet}</p>`
  const ks = kindStats(rows).sort((a, b) => a.first / a.n - b.first / b.n)
  return `<p>${easyHard(rows)}</p>${onlyOneNote(data.log)}
  <table class="xlog-t"><tr><th>${u.parentTblType}</th><th>${u.parentTblCount}</th><th>${u.parentTblFirst}</th></tr>${ks.map((x) => `<tr><td>${kname(x.k)}</td><td>${x.n}</td><td>${Math.round((x.first / x.n) * 100)}%</td></tr>`).join('')}</table>
  <p class="note">${u.parentTblOrderNote}</p>`
}
const GROUP_FNS: ((r: ExerciseLog) => boolean)[] = [
  (r) => r.outcome === 'first',
  (r) => r.outcome === 'solved' && r.attempts <= 2,
  (r) => r.outcome === 'solved' && r.attempts >= 3,
  (r) => r.outcome === 'help',
]
function card(r: ExerciseLog): string {
  const u = t()
  const it = bankItem(r.itemId)
  const tm = new Date(r.at).toLocaleTimeString(getLangMeta().locale, { hour: '2-digit', minute: '2-digit' })
  const title = esc(strip(r.plain || it?.plain || r.itemId).replace(/^[^:]{0,20}:\s*/, ''))
  const ans = r.answers.length ? r.answers.map((a) => optText(it, a)).join(` ${seqArrow()} `) : u.parentNoAnswer
  let body: string
  if (it && r.plain && r.plain !== it.plain) body = `<p class="note">${u.parentUpdatedNote}</p>`
  else if (it) {
    const opts = it.options.map((o, k) => {
      const tries = r.answers.map((a, n) => (a === L[k] ? n + 1 : 0)).filter(Boolean)
      const ok = k === it.correct
      const tags = [...tries.map((n) => `<span class="ex-tag ${ok ? 'good' : 'bad'}">${u.parentTryTag(n)}</span>`), ok ? `<span class="ex-tag key">${u.parentCorrectTag}</span>` : ''].join('')
      return `<div class="opt ex-opt${ok ? ' is-key' : ''}${tries.length && !ok ? ' is-wrong' : ''}"><span class="g-letter">${L[k]}.</span> <span class="g-optbody">${o}</span><div class="ex-tags">${tags}</div></div>`
    }).join('')
    body = `<div class="qcard gcard ex-q" dir="rtl" lang="he"><div class="name-badge" dir="${currentDir()}">${u.gtypeTitle[it.type]}</div><div class="prompt">${it.prompt ?? GTYPE_META[it.type].promptHe}</div>${it.how ? `<div class="g-how">💡 ${it.how}</div>` : ''}<div class="g-stem">${it.stem}</div><div class="opt-grid g-opts">${opts}</div></div>`
  } else body = `<p class="note">${u.parentNotInBank}</p>`
  const res = r.outcome === 'first' ? u.parentOutcomeFirst : r.outcome === 'solved' ? u.parentOutcomeSolved(r.attempts) : u.parentOutcomeHelp
  return `<details class="log-row c ex ${r.outcome}"><summary class="lr-top"><span class="ex-t"><b dir="auto">${title}</b><span class="ex-open">${u.parentSeeFull}</span><span class="ex-close">${u.parentCloseFull}</span></span><small>${tm}</small></summary>
    <div class="ex-body"><div class="lr-meta">${kname(kindOf(r.itemId))} · ${res} · ${u.parentAttemptsLabel} <b>${r.attempts}</b> · ${u.parentTimeLabel} <b>${secs(r.ms)}</b></div>
    <div class="lr-meta">${u.parentOrderLabel} <b dir="auto">${ans}</b></div>${body}</div></details>`
}
function renderDays(logRows: ExerciseLog[]): string {
  const u = t()
  if (!logRows.length) return `<p class="note">${u.parentNoPracticeYet}</p>`
  const by: Record<string, ExerciseLog[]> = {}
  ;[...logRows].sort((a, b) => b.at - a.at).forEach((r) => (by[r.date] ||= []).push(r))
  return `<p class="note">${u.parentTapDay}</p>` + Object.entries(by).slice(0, 60).map(([d, rs]) => {
    const cnt = (f: (r: ExerciseLog) => boolean) => rs.filter(f).length
    const avg = rs.reduce((a, r) => a + (r.ms || 0), 0) / rs.length
    const dn = u.weekdaysShort[new Date(d + 'T12:00').getDay()]
    const byType: Record<string, ExerciseLog[]> = {}
    rs.forEach((r) => (byType[r.type] ||= []).push(r))
    const topics = Object.entries(byType).map(([tp, trs]) => {
      const groups = GROUP_FNS.map((f, idx) => { const g = trs.filter(f); return g.length ? `<details class="grp"><summary>${u.parentGroups[idx]} <b>(${g.length})</b></summary>${g.map(card).join('')}</details>` : '' }).join('')
      return `<div class="topic"><div class="topic-h">${label(tp)} · ${u.parentExercisesCount(trs.length)}</div>${groups}</div>`
    }).join('')
    return `<details class="day-card"><summary class="day-sum"><span class="day-d">${u.dayPrefix(dn)}, ${d.split('-').reverse().slice(0, 2).join('.')}</span>
      <span class="day-c">${u.parentExercisesCount(rs.length)} · ✅ ${cnt(GROUP_FNS[0])} · 🟡 ${cnt(GROUP_FNS[1])} · 🟠 ${cnt(GROUP_FNS[2])} · 🔴 ${cnt(GROUP_FNS[3])}</span></summary>
      <p class="day-line">${u.parentAvgPerExercise(secs(avg))} ${easyHard(rs)}</p>${onlyOneNote(rs, true)}${topics}</details>`
  }).join('')
}
function renderPin(): void {
  const u = t()
  shell(`<h2>${u.pinTitle}</h2><p class="lead">${u.pinLead}</p><input id="pin" type="password" inputmode="numeric" class="pin-in" maxlength="8"/><button class="primary" id="ok">${u.pinEnter}</button><button class="ghost" id="back">${u.back}</button>
  <p class="note">${u.pinForgot}</p>`)
  const inp = app.querySelector<HTMLInputElement>('#pin')!; inp.focus()
  const ok = () => { if (inp.value === data.pin) go('parent'); else { alert(t().pinWrong); inp.value = '' } }
  app.querySelector('#ok')!.addEventListener('click', ok); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok() })
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
}
function renderParent(): void {
  const u = t()
  const ba = backArrow()
  const c = conclusions(data.log, label)
  const recent = data.mocks.map((m, i) => ({ m, i })).slice(-5).reverse()
  const mocks = recent.map(({ m, i }) => { const n = reviewList(m).length; return `<li>${new Date(m.at).toLocaleDateString(getLangMeta().locale)}: ${m.ok}/${m.total}${m.mode === 'full' ? ` · ${u.parentMockFull}` : m.mode === 'single' ? ` · ${u.parentMockSingle}` : ''}${n ? ` <button type="button" class="ghost mini rev-btn" data-m="${i}">${u.parentReviewMini(n)}</button>` : ''}</li>` }).join('')
  const paceHtml = `<div class="panel" id="pace"><b>${u.parentPaceTitle}</b><ul class="land-ul">${u.parentPaceList.map((li) => `<li>${li}</li>`).join('')}</ul></div>`
  shell(`<h2>${u.parentTitle}</h2>
    <div class="panel" id="bline"><b>${u.parentBottomLine}</b> ${c.bottom}</div>
    ${c.points.length ? `<div class="panel" id="concl"><b>${u.parentConclusions}</b><ul>${c.points.map((p) => `<li>${p}</li>`).join('')}</ul></div>` : ''}
    ${mocks ? `<div class="panel" id="mocks"><b>${u.parentRecentMocks}</b><ul class="mock-ul">${mocks}</ul><p class="note">${u.parentMocksNote}</p></div>` : ''}
    ${paceHtml}
    <button class="ghost wide" id="btnFaqP">${u.parentFaqBtn}</button>
    <button class="ghost wide" id="btnGroupsP">${u.btnGroups}</button>
    <div class="panel"><b>${u.parentTipsTitle}</b><ul>${GTYPES.map((tp) => `<li><b>${u.gtypeTitle[tp]}:</b> ${u.gtypeTip[tp]}</li>`).join('')}</ul></div>
    <h3>${u.parentEasyHardTitle}</h3><div class="panel" id="kinds">${kindSummary(data.log.filter((r) => r.at >= Date.now() - 14 * 86400000))}</div>
    <h3>${u.parentDailyLogTitle}</h3><div id="xlog">${renderDays(data.log)}</div>
    <div class="panel"><b>${u.parentPinTitle}</b><p class="note">${data.pin ? u.parentPinHas : u.parentPinNone}${u.parentPinLocal}</p>
      <input id="npin" type="password" inputmode="numeric" maxlength="8" class="pin-in" placeholder="${esc(u.parentPinPlaceholder)}"/><button class="ghost" id="setpin">${u.parentPinSave}</button>${data.pin ? `<button class="ghost" id="rmpin">${u.parentPinRemove}</button>` : ''}</div>
    <div class="panel"><b>${u.parentIdeasTitle}</b><a class="primary wa-link" id="waIdeas" href="${WA}" target="_blank" rel="noopener">${u.parentIdeasBtn}</a><p class="note">${u.waNote}</p></div>
    <button class="danger" id="wipe">${u.parentWipeBtn}</button>
    <button class="ghost" id="back">${ba} ${u.back}</button>`)
  app.querySelectorAll<HTMLButtonElement>('.rev-btn').forEach((b) => b.addEventListener('click', () => startReview(data.mocks[Number(b.dataset.m)])))
  app.querySelector('#setpin')!.addEventListener('click', () => { const v = app.querySelector<HTMLInputElement>('#npin')!.value; if (!/^\d{4,8}$/.test(v)) { alert(t().parentPinInvalid); return } data.pin = v; save(data); alert(t().parentPinSaved); render() })
  app.querySelector('#rmpin')?.addEventListener('click', () => { data.pin = undefined; save(data); render() })
  app.querySelector('#btnFaqP')!.addEventListener('click', () => { faqFrom = 'parent'; go('faq') })
  app.querySelector('#btnGroupsP')!.addEventListener('click', () => { groupsFrom = 'parent'; go('groups') })
  app.querySelector('#wipe')!.addEventListener('click', () => { if (confirm(t().parentWipeConfirm)) { wipe(); clearResume(); data = load(); go('home') } })
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
}
function renderFaq(): void {
  const u = t()
  shell(faqHtml(OFFICIAL_DESC, OFFICIAL_EX) + `<button class="ghost" id="back">${backArrow()} ${u.back}</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go(faqFrom))
}
function renderAbout(): void {
  const u = t()
  shell(`<h2>${u.aboutTitle}</h2>
  <div class="panel"><p><b>${u.aboutWhatLabel}</b> ${u.aboutWhatBody}</p>
  <p><b>${u.aboutImportantLabel}</b> ${u.disclaimer} ${u.aboutImportantExtra}</p>
  <p><b>${u.aboutPrivacyLabel}</b></p>${privacyFullHtml()}
  <p><b>${u.aboutOfficialLabel}</b> ${u.aboutOfficialPrefix} <a href="${OFFICIAL_DESC}" target="_blank" rel="noopener">${u.aboutOfficialDesc}</a> · <a href="${OFFICIAL_EX}" target="_blank" rel="noopener">${u.aboutOfficialEx}</a> · <a href="${OFFICIAL_ANS}" target="_blank" rel="noopener">${u.aboutOfficialAns}</a> (PDF)</p>
  <p class="note">${u.aboutBuiltBy(WA)}</p><p class="note">${u.waNote}</p></div>
  <button class="ghost" id="back">${backArrow()} ${u.back}</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
}

// ---------- continue where I stopped ----------
let pendingResume: ResumeSave | null = null
function resumeTitle(s: ResumeSave): string {
  const u = t()
  if (s.kind === 'practice') return u.resumePractice(s.curType === 'mixed' ? u.resumeMixed : u.gtypeTitle[s.curType as GType] ?? '')
  if (s.kind === 'exam') return u.resumeExam(u.resumeMode[s.mode])
  return u.resumeReview
}
function resumeWhere(s: ResumeSave): string {
  const u = t()
  if (s.kind === 'practice') return u.resumeQOf(s.qi + 1, s.ids.length)
  if (s.kind === 'exam') {
    const part = u.resumePartOf(s.ec + 1, s.chapters.length)
    if (s.phase === 'ch') return `${part} · ${u.resumeBeforePart}`
    return `${part} · ${u.resumeQOf(s.eq + 1, s.chapters[s.ec].ids.length)} · ${u.resumeLeft(fmt(s.leftMs))}`
  }
  return u.resumeQNum(s.ri + 1)
}
function usableResume(): ResumeSave | null {
  const s = readResume()
  if (!s) return null
  const ok = s.kind === 'practice' ? s.ids.every((id: string) => !!bankItem(id)) && (s.curType === 'mixed' || GTYPES.includes(s.curType as GType))
    : s.kind === 'exam' ? s.chapters.every((c) => GTYPES.includes(c.type as GType) && c.ids.every((id: string) => !!bankItem(id)))
    : (() => { const m = data.mocks.find((x) => x.at === s.mockAt); return !!m && s.ri < reviewList(m).length })()
  if (ok) return s
  clearResume(); return null
}
function askBeforeReplacing(start: () => void): void {
  if (!usableResume()) { start(); return }
  const u = t()
  document.querySelector('#replacePop')?.remove()
  const previous = document.activeElement as HTMLElement | null
  const d = document.createElement('div')
  d.className = 'fb-pop'; d.id = 'replacePop'; d.dir = currentDir()
  d.innerHTML = '<div class="fb-box replace-box" role="alertdialog" aria-modal="true" aria-labelledby="replaceText">' +
    `<p class="replace-text" id="replaceText">${u.replaceText}</p>` +
    `<button type="button" class="ghost wide" id="replaceYes">${u.replaceYes}</button>` +
    `<button type="button" class="primary" id="replaceNo">${u.replaceNo}</button>` +
    '</div>'
  document.body.appendChild(d)
  const close = () => { d.remove(); document.removeEventListener('keydown', onKey) }
  const resetPrevious = () => {
    clearResume(); pendingResume = null
    practiceActive = false; examActive = false; reviewActive = false; examClockPaused = false
  }
  const onKey = (e: KeyboardEvent) => {
    if (!d.isConnected) { document.removeEventListener('keydown', onKey); return }
    if (e.key === 'Escape') { close(); previous?.focus() }
    else if (e.key === 'Tab') {
      const buttons = Array.from(d.querySelectorAll<HTMLButtonElement>('button'))
      e.preventDefault()
      const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
      buttons[(i + (e.shiftKey ? buttons.length - 1 : 1)) % buttons.length].focus()
    }
  }
  document.addEventListener('keydown', onKey)
  d.querySelector('#replaceYes')!.addEventListener('click', () => { close(); resetPrevious(); start() })
  d.querySelector('#replaceNo')!.addEventListener('click', () => {
    close()
    const latest = usableResume()
    if (latest) { resetPrevious(); writeResume(latest); restoreResume(latest) }
  })
  d.querySelector<HTMLButtonElement>('#replaceNo')!.focus()
}

function resumeBoxHtml(): string {
  const s = usableResume()
  pendingResume = s
  if (!s) return ''
  const u = t()
  return `<div class="panel resume-box" id="resumeBox"><b class="resume-h">${u.resumeHeading}</b>
    <p class="resume-what">${esc(resumeTitle(s))}</p><p class="resume-where">${esc(resumeWhere(s))}</p>
    <button type="button" class="primary" id="btnResume">${u.resumeContinueBtn}</button>
    <button type="button" class="ghost wide" id="btnRestart">${u.resumeRestartBtn}</button></div>`
}
function bindResume(): void {
  app.querySelector('#btnResume')?.addEventListener('click', () => { const s = pendingResume; if (s) restoreResume(s) })
  app.querySelector('#btnRestart')?.addEventListener('click', () => {
    clearResume(); pendingResume = null
    practiceActive = false; examActive = false; reviewActive = false
    document.querySelector('#resumeBox')?.remove()
  })
}
function restoreResume(s: ResumeSave): void {
  pendingResume = null
  if (s.kind === 'practice') {
    curType = s.curType as GType | 'mixed'; items = s.ids.map((id) => bankItem(id)!)
    qi = s.qi; attempts = s.attempts; answers = [...s.answers]; okCount = s.okCount; firstCount = s.firstCount; helpList = [...s.helpList]
    qDone = s.done; pSpent = Math.max(0, s.spentMs); pRunning = false; itemStart = Date.now(); practiceActive = true
    go('practice'); return
  }
  if (s.kind === 'exam') {
    exam = s.chapters.map((c) => ({ type: c.type as GType, items: c.ids.map((id) => bankItem(id)!), ans: [...c.ans], flag: [...c.flag], start: 0, ms: [...c.ms] }))
    examMode = s.mode; ec = s.ec; eq = s.eq; askEnd = s.askEnd; ephase = s.phase
    examActive = true
    examElapsedBase = Math.max(0, s.examElapsedMs); examRunFrom = 0
    examStart = s.examElapsedMs > 0 || s.phase === 'q' || s.ec > 0 ? Date.now() : 0
    if (s.phase === 'q') {
      examPausedLeft = Math.min(EXAM_CHAPTER_MS, Math.max(0, s.leftMs)); examClockPaused = true
      exam[ec].ms[eq] += Math.max(0, s.qSpentMs)
      if (examPausedLeft === 0) { examClockPaused = false; go('exam'); nextCh(); return }
    } else examClockPaused = false
    go('exam')
    if (s.phase === 'q' && !document.hidden) resumeExamClock()
    return
  }
  const m = data.mocks.find((x) => x.at === s.mockAt)!
  review = reviewList(m); ri = Math.min(s.ri, review.length - 1); reviewMockAt = m.at; reviewActive = true
  go('review')
}
function onHidden(): void {
  if (screen === 'exam') pauseExamClock()
  if (screen === 'practice') { pausePracticeClock(); savePractice() }
}
function onVisible(): void {
  if (document.hidden) return
  if (screen === 'exam') resumeExamClock()
  if (screen === 'practice') resumePracticeClock()
}
document.addEventListener('visibilitychange', () => { if (document.hidden) onHidden(); else onVisible() })
window.addEventListener('pagehide', onHidden)
window.addEventListener('pageshow', onVisible)

render()
function renderGroups(): void {
  const u = t()
  shell(groupsHtml() + `<button class="ghost" id="back">${backArrow()} ${u.back}</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go(groupsFrom))
  bindGroups()
}
