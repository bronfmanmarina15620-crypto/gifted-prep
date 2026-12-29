import './style.css'
import { kindOf, KIND_HE, bankItem, GTYPES, GTYPE_META, GIFTED_TIPS, pickSession, pickExamChapter, type GItem, type GType } from './gifted'
import { PHASES, PLAN_WEEKS, weekOf, phaseOf, taskFor, progress, dayKey } from './plan'
import { conclusions, secs } from './insights'
import { load, save, wipe, todayKey, type Data, type ExerciseLog, type MockItem } from './storage'
import { migrateFixed } from './fixes'
import { faqHtml } from './faq'
import { groupsHtml, bindGroups } from './groups'
import { readResume, writeResume, clearResume, type PracticeSave, type ExamSave, type ResumeSave } from './resume'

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
const HELP_MSG = 'כדאי לבקש מאמא, מאבא או מהמורה להסביר את התרגיל הזה'
const SESSION_N = 12
const L = 'אבגד'
const OFFICIAL_DESC = 'https://meyda.education.gov.il/files/gifted/test-shlav2-description.pdf'
const OFFICIAL_EX = 'https://meyda.education.gov.il/files/gifted/test-shlav2-example.pdf'
const OFFICIAL_ANS = 'https://meyda.education.gov.il/files/gifted/test-shlav2-example-answers.pdf'
const DISCLAIMER = 'לא קשור למשרד החינוך. תרגול בלבד. לא מבטיח הצלחה במבחן.'
const PRIVACY = 'ההתקדמות נשמרת ונבדקת רק במכשיר הזה. שום מידע לא נשלח לשום מקום, ואף אחד לא רואה אותו. אין הרשמה, אין פרסומות ואין כלי מעקב.'
const PRIVACY_FULL = `<ul class="land-ul">
      <li>🧠 האתר בודק את התשובות של הילדים כדי לבחור את התרגול של הימים הבאים ולהציג את מסך ההורים. הבדיקה הזו נעשית רק בתוך המכשיר.</li>
      <li>📵 שום מידע לא נשלח לשום מקום. אף אחד לא רואה אותו, גם לא מי שבנתה את האתר.</li>
      <li>🙅 אין הרשמה ואין פרסומות.</li>
      <li>🚫 אין כלים חיצוניים למעקב או לסטטיסטיקה (כמו Google Analytics), ואין עוגיות מעקב.</li>
      <li>🗑️ אפשר למחוק את כל הנתונים במסך ההורים.</li></ul>`
const CALM = 'המבחן קשה בכוונה. אף אחד לא אמור לדעת הכול. מותר לנחש, ומה שחשוב זה לנסות.'
const WA = 'https://chat.whatsapp.com/H6L5jeHPNT0AmgmK83oZ8M'
const WA_NOTE = 'שימו לב: מי שמצטרף לקבוצת הוואטסאפ, חברי הקבוצה רואים את מספר הטלפון שלו. האתר עצמו לא שולח שום מידע.'
let fbItem: GItem | null = null
const strip = (h: string) => { const d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim() }
export function feedbackText(it: GItem): string {
  const opts = it.options.map((o, i) => `${'אבגד'[i]}. ${strip(o) || '(צורה)'}`).join('\n')
  return `פידבק על שאלה ${it.id} (${GTYPE_META[it.type].title}):\n${it.plain}\n${opts}\nמה רציתי לומר: `
}
async function copyText(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true } catch {
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy') } catch { ok = false } ta.remove(); return ok
  }
}
function feedbackPopup(text: string, copied: boolean): void {
  const d = document.createElement('div'); d.className = 'fb-pop'; d.id = 'fbPop'
  d.innerHTML = `<div class="fb-box">${copied
    ? `<p class="fb-big">✅ השאלה הועתקה.</p><p class="fb-big">בוואטסאפ: לחיצה ארוכה בתיבת ההודעה ← הדבק ← כתבו מה רציתם לומר</p>`
    : `<p class="fb-big">לא הצלחנו להעתיק אוטומטית. סמנו את הטקסט, העתיקו, ובוואטסאפ: לחיצה ארוכה בתיבת ההודעה ← הדבק</p><textarea class="fb-ta" readonly>${esc(text)}</textarea>`}
    <a class="primary wa-link" id="fbOpen" href="${WA}" target="_blank" rel="noopener">פתיחת הקבוצה</a>
    <p class="fb-note">${WA_NOTE}</p><button class="ghost" id="fbClose">סגירה</button></div>`
  document.body.appendChild(d)
  const close = () => d.remove()
  d.querySelector('#fbOpen')!.addEventListener('click', () => setTimeout(close, 300))
  d.querySelector('#fbClose')!.addEventListener('click', close)
}
function bindFeedback(): void {
  app.querySelector('#fbBtn')?.addEventListener('click', async () => {
    if (!fbItem) return
    const t = feedbackText(fbItem)
    feedbackPopup(t, await copyText(t))
  })
}
const label = (t: string) => (t.startsWith('g:') ? GTYPE_META[t.slice(2) as GType]?.title || t : t)
const esc = (s: string) => s.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!))

function shell(inner: string, right = ''): void {
  app.innerHTML = `<div class="wrap"><div class="top"><div class="hello brand"><img src="${import.meta.env.BASE_URL}marina-logo.png" alt="MARINA" class="brand-logo"/> חושבים בכיף</div><div class="top-actions">${right}</div></div>${inner}
  <footer class="foot"><p>${DISCLAIMER}</p><p>🔒 ${PRIVACY}</p><p><a href="#" id="lnkAbout">אודות ופרטיות</a></p></footer></div>`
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
  const types = GTYPES.map((t) => `<li>${GTYPE_META[t].emoji} ${GTYPE_META[t].title}</li>`).join('')
  shell(`
    <div class="land">
    ${resumeBoxHtml()}
    <h1 class="land-h">תרגול חינמי לשלב ב׳ 🧠</h1>
    <p class="lead">אתר קטן וחמים לתרגול לשלב ב׳ של מבחן המחוננים בכיתה ג׳. בלי לחץ, בקצב של הילדים.</p>
    <p class="note land-year">מעודכן למבחן מחוננים שלב ב׳ 2027 (תשפ״ז)</p>
    <div class="panel calm"><b>🎯 המטרה</b><p>להכיר את המבחן ולהגיע אליו רגועים. זה לא "שינון" ולא אימון בכוח.</p><p>🌱 ${CALM}</p></div>
    <div class="panel"><b>חמישה סוגי שאלות</b><ul class="land-ul">${types}</ul></div>
    <div class="panel"><b>מה יש באתר?</b><ul class="land-ul">
      <li>✏️ תרגול לכל סוג שאלה, וגם תרגול מעורב</li><li>📝 מבחן דמה עם שעון, כמו על נייר: מדלגים, מסמנים 🚩 וחוזרים</li><li>🔎 לומדים מהטעויות אחרי מבחן הדמה</li><li>🖨️ דפי תרגול להדפסה, עם תשובון</li>
      <li>🗓️ תוכנית תרגול ל-5 חודשים</li><li>👪 מסך הורים: מה הולך טוב, מה קשה, ומה כדאי לתרגל מחר</li><li>🦉 שאלות ותשובות להורים על שלב ב׳</li><li>👪 קבוצות ומשאבים להורים: קהילות, מרכזים וקישורים רשמיים</li></ul></div>
    <div class="panel"><b>איך משתמשים?</b><ul class="land-ul">
      <li>⏱️ בערך 20 דקות ביום, וזה מספיק</li><li>🔁 בכל שאלה יש עד 3 ניסיונות</li>
      <li>🙈 התשובה לא נחשפת מיד, כדי שהילדים יחשבו בעצמם. אחרי 3 ניסיונות מופיע הסבר קצר על החוק (בחלק מהשאלות)</li><li>🤝 לא הצליח? מבקשים מאמא, מאבא או מהמורה להסביר</li></ul></div>
    <div class="panel"><b>🔒 פרטיות</b>${PRIVACY_FULL}</div>
    <div class="panel"><ul class="land-ul">
      <li>💛 חינם לגמרי</li>
      <li>⚠️ האתר לא רשמי ולא קשור למשרד החינוך. תרגול בלבד, לא מבטיח הצלחה במבחן</li></ul></div>
    <div class="panel"><b>💬 פידבק ושאלות</b><p>יש לכם רעיון או מצאתם טעות? <a href="${WA}" target="_blank" rel="noopener">לקבוצת הוואטסאפ</a></p><p class="note">${WA_NOTE}</p></div>
    <p class="note">נבנה באהבה על ידי אמא לילדה בכיתה ג׳ – מרינה 💛</p>
    <label class="land-rem"><input type="checkbox" id="rem"/> לא להציג את הדף הזה שוב</label>
    <button class="primary" id="start">מתחילים ▶</button>
    <p class="note"><a href="#" id="skip">דילוג לאתר</a></p>
    <div class="land-parents"><p class="note land-parents-t">להורים:</p>
    <button class="ghost wide" id="landFaq">🦉 שאלות ותשובות להורים</button>
    <button class="ghost wide" id="landGroups">👪 קבוצות ומשאבים להורים</button></div></div>`)
  bindResume()
  const enter = () => { if (app.querySelector<HTMLInputElement>('#rem')!.checked) localStorage.setItem(SEEN_KEY, '1'); go('home') }
  app.querySelector('#start')!.addEventListener('click', enter)
  app.querySelector('#skip')!.addEventListener('click', (e) => { e.preventDefault(); enter() })
  app.querySelector('#landFaq')!.addEventListener('click', () => { faqFrom = 'landing'; go('faq') })
  app.querySelector('#landGroups')!.addEventListener('click', () => { groupsFrom = 'landing'; go('groups') })
}

// ---------- home ----------
function renderHome(): void {
  shell(`
    ${resumeBoxHtml()}
    <p class="lead">תרגול חינמי לשלב ב׳ של מבחן המחוננים, כיתה ג׳. חמישה סוגי שאלות, מבחן דמה ותוכנית ל-5 חודשים.</p>
    <div class="mod-grid" id="mods"></div>
    <button class="primary" id="btnMixed">🎲 תרגול מעורב</button>
    <button class="primary" id="btnExam">📝 מבחן דמה</button>
    <button class="ghost" id="btnPaper">🖨️ תרגול על נייר</button>
    <button class="ghost" id="btnPlan">🗓️ תוכנית ל-5 חודשים</button>
    <button class="ghost" id="btnParent">👪 מסך הורים</button>
    <button class="ghost" id="btnFaq">🦉 שאלות ותשובות להורים</button>
    <button class="ghost wide" id="btnGroups">👪 קבוצות ומשאבים להורים</button>
    <p class="note"><a href="#" id="lnkLanding">מה זה האתר? ואיך משתמשים</a></p>
    <p class="note">בכל שאלה יש עד 3 ניסיונות. התשובה לא נחשפת מיד – כך לומדים לחשוב. אחרי 3 ניסיונות מופיע לפעמים הסבר קצר: מה היה החוק.</p>
    <p class="note">מידע רשמי על המבחן (קישור לאתר משרד החינוך): <a href="${OFFICIAL_DESC}" target="_blank" rel="noopener">תיאור המבחן (PDF)</a></p>`)
  bindResume()
  const grid = app.querySelector('#mods')!
  GTYPES.forEach((t) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mod-card'
    b.innerHTML = `<div class="mod-emoji">${GTYPE_META[t].emoji}</div><div class="mod-title">${GTYPE_META[t].title}</div>`
    b.addEventListener('click', () => startPractice(t)); grid.appendChild(b)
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
let qDone: null | 'ok' | 'help' = null // the current question is finished (already logged) and waits to move on
let pSpent = 0, pRunning = false // active time on the current question (not counted while the app is closed)
let practiceActive = false
function practiceSpent(): number { return pSpent + (pRunning ? Date.now() - itemStart : 0) }
function pausePracticeClock(): void { if (pRunning) { pSpent += Date.now() - itemStart; pRunning = false } }
function resumePracticeClock(): void { if (!pRunning) { itemStart = Date.now(); pRunning = true } }
function savePractice(): void {
  if (!practiceActive || !items.length) return
  const s: PracticeSave = { v: 1, kind: 'practice', savedAt: Date.now(), curType, ids: items.map((it) => it.id), qi, attempts, answers: [...answers], okCount, firstCount, helpList: [...helpList], spentMs: practiceSpent(), done: qDone }
  writeResume(s)
}
function startPractice(t: GType | 'mixed'): void {
  askBeforeReplacing(() => beginPractice(t))
}
function beginPractice(t: GType | 'mixed'): void {
  curType = t; items = pickSession(t, data.log, SESSION_N)
  qi = 0; attempts = 0; answers = []; okCount = 0; firstCount = 0; helpList = []; itemStart = Date.now()
  qDone = null; pSpent = 0; pRunning = true; practiceActive = true
  go('practice'); savePractice()
}
function itemHtml(it: GItem): string {
  fbItem = it
  return `<div class="qcard gcard"><div class="name-badge">${GTYPE_META[it.type].title}</div><div class="prompt">${it.prompt ?? GTYPE_META[it.type].promptHe}</div>${it.how ? `<div class="g-how">💡 ${it.how}</div>` : ''}<div class="g-stem">${it.stem}</div>
  <div class="opt-grid g-opts">${it.options.map((o, i) => `<button type="button" class="opt g-opt" data-i="${i}"><span class="g-letter">${'אבגד'[i]}.</span> <span class="g-optbody">${o}</span></button>`).join('')}</div></div>
  <button type="button" class="fb-btn" id="fbBtn">💬 פידבק על השאלה</button><p class="fb-note">השאלה מועתקת (בלי התשובה), ואז פותחים את קבוצת הוואטסאפ ומדביקים.</p>`
}
function renderPractice(): void {
  practiceActive = true
  if (!document.hidden) resumePracticeClock()
  const it = items[qi]
  shell(`
    <div class="stats"><div class="chip"><b>${qi + 1}/${items.length}</b><small>שאלה</small></div><div class="chip"><b>${okCount}</b><small>נכון</small></div></div>
    <div class="progress"><div class="bar" style="width:${(qi / items.length) * 100}%"></div></div>
    ${attempts > 0 ? `<p class="note">ניסיון ${attempts + 1} מתוך 3</p>` : ''}
    <div id="qhost">${itemHtml(it)}</div><div class="msg" id="msg"></div>
    <button class="ghost" id="btnStop">סיום</button>`)
  bindFeedback()
  app.querySelectorAll<HTMLButtonElement>('.g-opt').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.i))))
  app.querySelector('#btnStop')!.addEventListener('click', () => { if (confirm('לסיים את התרגול עכשיו?')) { practiceActive = false; clearResume(); qi > 0 ? go('summary') : go('home') } })
  if (qDone) showDone(it)
}
function log(it: GItem, outcome: ExerciseLog['outcome']): void {
  data.log = [...data.log, { at: Date.now(), date: todayKey(), area: 'gifted' as const, type: 'g:' + it.type, itemId: it.id, answers: [...answers], attempts, ms: practiceSpent(), outcome, plain: it.plain }].slice(-3000)
  save(data)
}
/** the message of a question that is already finished; same as right after answering */
function showDone(it: GItem): void {
  const msg = app.querySelector<HTMLElement>('#msg')!
  app.querySelectorAll<HTMLButtonElement>('.g-opt').forEach((b) => (b.disabled = true))
  if (qDone === 'ok') {
    msg.className = 'msg ok'; msg.textContent = attempts > 1 ? 'יופי! עכשיו נכון ⭐' : 'כל הכבוד! ⭐'
    setTimeout(next, 700); return
  }
  msg.className = 'msg no'
  const why = whyHtml(it)
  if (!why) { msg.textContent = HELP_MSG + ' 💛'; setTimeout(next, 2600); return }
  msg.innerHTML = `${esc(HELP_MSG)} 💛${why}<button type="button" class="primary" id="gotIt">הבנתי, ממשיכים ▶</button>`
  msg.querySelector('#gotIt')!.addEventListener('click', next)
}
function answer(i: number): void {
  if (qDone) return
  const it = items[qi]
  app.querySelectorAll<HTMLButtonElement>('.g-opt').forEach((b) => (b.disabled = true))
  attempts++; answers.push('אבגד'[i])
  const msg = app.querySelector<HTMLElement>('#msg')!
  if (i === it.correct) {
    msg.className = 'msg ok'; msg.textContent = attempts > 1 ? 'יופי! עכשיו נכון ⭐' : 'כל הכבוד! ⭐'
    okCount++; if (attempts === 1) firstCount++
    log(it, attempts === 1 ? 'first' : 'solved'); qDone = 'ok'; savePractice(); setTimeout(next, 700); return
  }
  msg.className = 'msg no'
  if (attempts < 3) { savePractice(); msg.textContent = attempts === 1 ? 'כמעט... אפשר לנסות שוב 💛' : 'עוד ניסיון אחד. חושבים בשקט ובודקים שוב 💛'; setTimeout(render, 1000); return }
  helpList.push(it.plain); log(it, 'help'); qDone = 'help'; savePractice()
  const why = whyHtml(it)
  if (!why) { msg.textContent = HELP_MSG + ' 💛'; setTimeout(next, 2600); return }
  msg.innerHTML = `${esc(HELP_MSG)} 💛${why}<button type="button" class="primary" id="gotIt">הבנתי, ממשיכים ▶</button>`
  msg.querySelector('#gotIt')!.addEventListener('click', next)
}
function next(): void {
  if (screen !== 'practice' || !practiceActive) return
  qi++; attempts = 0; answers = []; qDone = null; pSpent = 0; itemStart = Date.now(); pRunning = !document.hidden
  if (qi >= items.length) { practiceActive = false; clearResume(); go('summary') } else { render(); savePractice() }
}
function renderSummary(): void {
  const tip = curType === 'mixed' ? '' : `<div class="panel"><b>טיפ:</b> ${GIFTED_TIPS[curType]}</div>`
  shell(`<h2>סיימנו! 🎉</h2>
    <div class="stats"><div class="chip"><b>${okCount}/${qi}</b><small>נכון</small></div><div class="chip"><b>${firstCount}</b><small>בניסיון ראשון</small></div></div>
    ${helpList.length ? `<div class="panel"><b>כדאי לבקש מאמא, מאבא או מהמורה להסביר את התרגילים האלה:</b><ul class="help-list">${helpList.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></div>` : '<p class="lead">כל התרגילים נפתרו. כל הכבוד! ⭐</p>'}
    ${tip}
    <button class="primary" id="again">עוד סבב</button><button class="ghost" id="home">לדף הבית</button>`)
  app.querySelector('#again')!.addEventListener('click', () => startPractice(curType))
  app.querySelector('#home')!.addEventListener('click', () => go('home'))
}

// ---------- mock test (v8: paper-test navigation, full sitting, review) ----------
const EXAM_ORDER: GType[] = ['analogy', 'sentence', 'word', 'numshape', 'figural']
const EXAM_N = 10
const EXAM_CHAPTER_MS = 14 * 60 * 1000
const REMIND_MS = 2 * 60 * 1000
const EXAM_INSTR: Record<GType, string> = {
  analogy: 'למעלה יש שתי מילים שיש ביניהן קשר. מה הקשר? מחפשים בתשובות זוג מילים עם אותו קשר בדיוק, ובאותו סדר.',
  sentence: 'במשפט חסרות מילים, ובמקומן יש קו. בוחרים את התשובה שמשלימה את המשפט כך שיהיה הכי הגיוני.',
  word: 'קוראים את הסיפור לאט, עד הסוף. אפשר לצייר או לכתוב בצד. ואז בוחרים את התשובה הנכונה.',
  numshape: 'בתוך הצורה יש מספרים, והם מסודרים לפי חוק של חשבון. מוצאים את החוק ובודקים איזה מספר מתאים במקום סימן השאלה.',
  figural: 'הצורות משתנות לפי חוק. מוצאים את החוק ובוחרים את הצורה שחסרה.',
}
const NAV_TIP = 'כמו במבחן על נייר: אפשר לדלג על שאלה, לסמן אותה ב־🚩 ולחזור אליה, ולשנות תשובה. בכל שאלה בוחרים תשובה אחת.'
type Ch = { type: GType; items: GItem[]; ans: (number | null)[]; flag: boolean[]; start: number; ms: number[] }
type ExamMode = 'full' | 'breaks' | 'single'
let exam: Ch[] = [], ec = 0, eq = 0, qStart = 0
let examMode: ExamMode = 'breaks', examStart = 0, askEnd = false
let ephase: 'intro' | 'pick' | 'ch' | 'q' | 'res' = 'intro'
let examActive = false // an unfinished mock is in progress (also while the child is on another screen)
let examClockPaused = false, examPausedLeft = EXAM_CHAPTER_MS
let examElapsedBase = 0, examRunFrom = 0 // active time of a full sitting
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
  exam = types.map((t) => { const it = pickExamChapter(t, EXAM_N, seen, data.log); return { type: t, items: it, ans: it.map(() => null), flag: it.map(() => false), start: 0, ms: it.map(() => 0) } })
  examMode = mode; examStart = 0; ec = 0; eq = 0; askEnd = false; ephase = 'ch'
  examActive = true; examClockPaused = false; examElapsedBase = 0; examRunFrom = 0
  render(); window.scrollTo(0, 0); saveExam()
}
const left = () => examClockPaused ? examPausedLeft : Math.max(0, EXAM_CHAPTER_MS - (Date.now() - exam[ec].start))
const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`
const empties = (ch: Ch) => ch.ans.filter((a) => a === null).length
function remindHtml(): string {
  const ch = exam[ec], n = empties(ch)
  return left() <= REMIND_MS && n > 0 ? `⏰ נשארו פחות מ־2 דקות, ויש ${n === 1 ? 'שאלה אחת' : `${n} שאלות`} בלי תשובה. מותר לנחש! עדיף לסמן תשובה מאשר להשאיר ריק.` : ''
}
function tick(): void {
  stopTimer()
  timerId = window.setInterval(() => {
    const el = document.querySelector('#gtimer'); if (el) el.textContent = `⏱ ${fmt(left())} לחלק הזה`
    const rm = document.querySelector<HTMLElement>('#gremind'); if (rm) { const t = remindHtml(); rm.textContent = t; rm.hidden = !t }
    saveExam()
    if (left() === 0) { stopTimer(); leaveQ(); alert('הזמן של החלק הזה נגמר. עוברים הלאה.'); nextCh() }
  }, 1000)
}
/** stop the part clock (and the time counted on the current question) without losing the time left */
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
  const at = Date.now(), items: MockItem[] = []
  exam.forEach((ch) => ch.items.forEach((it, i) => {
    const a = ch.ans[i]; total++; if (a === it.correct) ok++
    items.push(ch.flag[i] ? { id: it.id, a, f: 1 } : { id: it.id, a })
    data.log.push({ at, date: todayKey(), area: 'gifted', type: 'g:' + it.type, itemId: it.id, answers: a == null ? [] : ['אבגד'[a]], attempts: a == null ? 0 : 1, ms: ch.ms[i], outcome: a === it.correct ? 'first' : 'help', plain: it.plain })
  }))
  data.mocks.push({ at, ok, total, mode: examMode, items }); save(data)
  ephase = 'res'; render(); window.scrollTo(0, 0)
}
function renderExam(): void {
  if (ephase === 'intro') {
    shell(`<h2>מבחן דמה 📝</h2><div class="panel calm">🌱 ${CALM}</div>
    <div class="panel exam-instr"><p>${NAV_TIP}</p><p class="note">אין 3 ניסיונות במבחן הדמה. התוצאות מוצגות רק בסוף, ואחר כך אפשר ללמוד מהטעויות. 14 דקות לכל חלק (החלוקה שלנו).</p></div>
    <button class="primary" id="mFull">🏁 ישיבה מלאה: 5 חלקים ברצף (כ־70 דקות)</button>
    <p class="note">כמו במבחן האמיתי, בלי הפסקות. מומלץ אחר הצהריים, בחדר שקט, עם שתייה ועם דף טיוטה ועיפרון ליד.</p>
    <button class="primary alt" id="mBreaks">📝 5 חלקים, עם הפסקה קצרה בין החלקים</button>
    <button class="ghost wide" id="mSingle">⏱️ רק חלק אחד (14 דקות)</button>
    <button class="ghost" id="back">→ חזרה</button>`)
    app.querySelector('#mFull')!.addEventListener('click', () => buildExam('full', EXAM_ORDER))
    app.querySelector('#mBreaks')!.addEventListener('click', () => buildExam('breaks', EXAM_ORDER))
    app.querySelector('#mSingle')!.addEventListener('click', () => { ephase = 'pick'; render() })
    app.querySelector('#back')!.addEventListener('click', () => go('home')); return
  }
  if (ephase === 'pick') {
    shell(`<h2>איזה חלק? ⏱️</h2><div class="mod-grid" id="mods"></div><button class="ghost" id="back">→ חזרה</button>`)
    const grid = app.querySelector('#mods')!
    EXAM_ORDER.forEach((t) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mod-card'
      b.innerHTML = `<div class="mod-emoji">${GTYPE_META[t].emoji}</div><div class="mod-title">${GTYPE_META[t].title}</div>`
      b.addEventListener('click', () => buildExam('single', [t])); grid.appendChild(b)
    })
    app.querySelector('#back')!.addEventListener('click', () => { ephase = 'intro'; render() }); return
  }
  if (ephase === 'ch') {
    const t = exam[ec].type
    const between = ec === 0 ? '' : examMode === 'full' ? `<div class="panel calm">🏁 ממשיכים ישר לחלק הבא, כמו במבחן האמיתי. כל הכבוד על ההתמדה!</div>` : examMode === 'breaks' ? `<div class="panel calm">☕ אפשר לנוח דקה, לשתות מים ולהתמתח. כשמוכנים, ממשיכים.</div>` : ''
    const total = examMode === 'full' && examStart ? `<p class="note">עברו ${Math.round(examElapsed() / 60000)} דקות מתחילת המבחן.</p>` : ''
    shell(`${between}<h2>חלק ${ec + 1}${exam.length > 1 ? ` מתוך ${exam.length}` : ''}: ${GTYPE_META[t].title}</h2><div class="panel exam-instr"><strong>הוראות</strong><p>${EXAM_INSTR[t]}</p><p class="note">${EXAM_N} שאלות · 14 דקות · ${NAV_TIP}</p></div>${total}<button class="primary" id="go">מתחילים את החלק</button>`)
    app.querySelector('#go')!.addEventListener('click', () => { if (!examStart) examStart = Date.now(); if (!examRunFrom) examRunFrom = Date.now(); exam[ec].start = Date.now(); qStart = Date.now(); eq = 0; ephase = 'q'; examClockPaused = false; tick(); render(); saveExam() }); return
  }
  if (ephase === 'q') {
    const ch = exam[ec], last = eq === ch.items.length - 1, n = empties(ch)
    const map = ch.items.map((_, i) => `<button type="button" class="qm ${ch.ans[i] !== null ? 'done' : 'empty'}${ch.flag[i] ? ' flag' : ''}${i === eq ? ' cur' : ''}" data-q="${i}" aria-label="שאלה ${i + 1}">${i + 1}${ch.flag[i] ? '<i>🚩</i>' : ''}</button>`).join('')
    const r = remindHtml()
    shell(`<div class="g-timer" id="gtimer">⏱ ${fmt(left())} לחלק הזה</div><div class="g-remind" id="gremind" ${r ? '' : 'hidden'}>${r}</div>
    <p class="note">חלק ${ec + 1} מתוך ${exam.length} · שאלה ${eq + 1} מתוך ${ch.items.length}</p>
    <div class="qmap" id="qmap">${map}</div><p class="qm-legend"><span class="qm done">✓</span> ענית <span class="qm empty">&nbsp;</span> עוד בלי תשובה <span class="qm flag">🚩</span> לחזור</p>
    <div id="qhost">${itemHtml(ch.items[eq])}</div>
    <div class="exnav"><button type="button" class="ghost" id="qPrev" ${eq === 0 ? 'disabled' : ''}>→ הקודמת</button><button type="button" class="ghost flagbtn${ch.flag[eq] ? ' on' : ''}" id="qFlag">🚩 ${ch.flag[eq] ? 'מסומנת' : 'לחזור אליה'}</button><button type="button" class="ghost" id="qNext">${last ? 'לסיום החלק' : 'הבאה / דילוג ←'}</button></div>
    ${askEnd ? `<div class="panel tip" id="endAsk"><b>יש עוד ${n === 1 ? 'שאלה אחת' : `${n} שאלות`} בלי תשובה.</b><p>מותר לנחש! שאלה ריקה בטוח לא נכונה, וניחוש אולי כן.</p><button class="primary" id="goEmpty">חוזרים לשאלות שבלי תשובה</button><button class="ghost wide" id="endNow">מסיימים את החלק</button></div>` : `<button class="ghost wide" id="qEnd">✔ סיום החלק</button>`}`)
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
  const rows = exam.map((ch, ci) => { const g = ch.items.filter((it, i) => ch.ans[i] === it.correct).length; ok += g; tot += ch.items.length; return `<tr><td>${ci + 1}. ${GTYPE_META[ch.type].title}</td><td>${g}/${ch.items.length}</td><td>${empties(ch)}</td><td>${secs(ch.ms.reduce((a, b) => a + b, 0))}</td></tr>` }).join('')
  const m = data.mocks[data.mocks.length - 1], toReview = m ? reviewList(m).length : 0
  shell(`<h2>תוצאות מבחן הדמה</h2><div class="panel calm">🌱 כל הכבוד שסיימת! ${CALM}</div><div class="stats"><div class="chip"><b>${ok}/${tot}</b><small>נכון</small></div></div>
  <table class="xlog-t"><tr><th>חלק</th><th>נכון</th><th>בלי תשובה</th><th>זמן</th></tr>${rows}</table>
  ${toReview ? `<button class="primary" id="rev">🔎 לומדים מהטעויות (${toReview} שאלות)</button><p class="note">כדאי לעבור על השאלות האלה יחד עם אמא או אבא, אפשר גם מחר. אפשר לחזור לזה בכל זמן ממסך ההורים.</p>` : '<p class="lead">כל התשובות נכונות! ⭐</p>'}
  <button class="ghost wide" id="home">לדף הבית</button>`)
  app.querySelector('#rev')?.addEventListener('click', () => startReview(m!))
  app.querySelector('#home')!.addEventListener('click', () => go('home'))
}

// ---------- learn from mistakes (after a mock test) ----------
type RevRow = { it: GItem; a: number | null; f?: boolean }
let review: RevRow[] = [], ri = 0
let reviewActive = false, reviewMockAt = 0
function saveReview(): void { if (reviewActive && review.length) writeResume({ v: 1, kind: 'review', savedAt: Date.now(), mockAt: reviewMockAt, ri }) }
/** wrong + skipped questions of one mock; old mocks (before v8) are rebuilt from the log rows saved with them */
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
/** short "what was the rule" for a question, only from data we have (never invented) */
function whyHtml(it: GItem): string {
  if (it.why) return `<div class="why"><b>💡 מה היה החוק?</b><p>${it.why}</p></div>`
  if (it.type === 'sentence') return `<div class="why"><b>📖 המשפט השלם:</b><p>${fillSentence(it)}</p><p class="note">קוראים בקול את המשפט השלם ובודקים שהוא הגיוני מההתחלה ועד הסוף.</p></div>`
  return ''
}
function renderReview(): void {
  if (!review.length) { shell(`<h2>לומדים מהטעויות 🔎</h2><p class="lead">אין כאן שאלות לחזור עליהן. כל הכבוד! ⭐</p><button class="ghost" id="back">→ חזרה</button>`); app.querySelector('#back')!.addEventListener('click', () => go('home')); return }
  const { it, a, f } = review[ri]
  const why = whyHtml(it)
  shell(`<h2>לומדים מהטעויות 🔎</h2><p class="note">שאלה ${ri + 1} מתוך ${review.length} · ${a === null ? 'על השאלה הזו דילגת (אין תשובה)' : `סימנת ${L[a]}`}${f ? ' · 🚩 סימנת לחזור' : ''}</p>
  <div id="qhost" class="review">${itemHtml(it)}</div>
  <div class="panel rev-ans">✅ התשובה הנכונה: <b>${L[it.correct]}</b>${it.type === 'figural' ? '' : ` (${esc(strip(it.options[it.correct]))})`}</div>
  ${why}
  ${why && it.why ? '' : `<div class="panel tip"><b>🤝 בואו נמצא את החוק יחד עם אמא או אבא</b><p>${it.how ? esc(it.how) + ' ' : ''}בודקים מה דומה בכל הדוגמאות, ומוודאים שהתשובה הנכונה מתאימה לחוק, ושהתשובות האחרות לא.</p></div>`}
  <div class="exnav"><button class="ghost" id="rPrev" ${ri === 0 ? 'disabled' : ''}>→ הקודמת</button><button class="ghost" id="rNext">${ri === review.length - 1 ? 'סיום' : 'הבאה ←'}</button></div>
  <button class="ghost wide" id="back">יציאה</button>`)
  app.querySelectorAll<HTMLButtonElement>('#qhost .g-opt').forEach((b) => { const i = Number(b.dataset.i); b.disabled = true; if (i === it.correct) b.classList.add('right'); else if (i === a) b.classList.add('wrong') })
  app.querySelector('#fbBtn')?.remove(); app.querySelector('#qhost .fb-note')?.remove()
  app.querySelector('#rPrev')!.addEventListener('click', () => { ri--; render(); window.scrollTo(0, 0); saveReview() })
  app.querySelector('#rNext')!.addEventListener('click', () => { if (ri === review.length - 1) { reviewActive = false; clearResume(); go('home') } else { ri++; render(); window.scrollTo(0, 0); saveReview() } })
  app.querySelector('#back')!.addEventListener('click', () => { reviewActive = false; clearResume(); go('home') })
}

// ---------- paper practice ----------
let sheetHtml = ''
const PAPER_TIPS = ['✖️ במבחן האמיתי מסמנים <b>X</b> במשבצת שליד התשובה שבחרת.', '✏️ רוצים לשנות תשובה? מוחקים היטב עם המחק ומסמנים את החדשה. רק תשובה אחת בכל שאלה.', '🧮 מותר לכתוב חישובים ולצייר על הדף של המבחן, ליד השאלה.', '⏭️ שאלה קשה? מסמנים אותה בעיגול קטן, ממשיכים, וחוזרים אליה בסוף החלק.', '🎯 בדקה האחרונה: אם נשארו שאלות ריקות, מנחשים. מותר לנחש!', '⏱️ שימו שעון לכל חלק, ותרגלו לשבת ברצף, כמו במבחן.']
function makeSheet(types: GType[], per: number, key: boolean): string {
  const seen: Record<string, number> = {}
  for (const r of data.log) seen[r.itemId] = (seen[r.itemId] ?? 0) + 1
  const keyRows: string[] = []
  let n = 0
  const parts = types.map((t, pi) => {
    const all = pickExamChapter(t, EXAM_N, seen, data.log)
    const picked = per >= all.length ? all : [0, 2, 4, 6, 9].slice(0, per).map((i) => all[i]).filter(Boolean)
    picked.forEach((it) => { seen[it.id] = (seen[it.id] ?? 0) + 1 })
    const qs = picked.map((it) => {
      n++; keyRows.push(`<tr><td>${pi + 1}</td><td>${n}</td><td><b>${L[it.correct]}</b></td></tr>`)
      return `<div class="pq"><div class="pq-h"><b>${n}.</b> ${it.prompt ?? GTYPE_META[it.type].promptHe}</div><div class="g-stem">${it.stem}</div>
      <div class="pq-opts">${it.options.map((o, i) => `<div class="pq-opt"><span class="pq-box"></span><b>${L[i]}.</b> <span class="g-optbody">${o}</span></div>`).join('')}</div></div>`
    }).join('')
    return `<section class="psec"><h3>חלק ${pi + 1}: ${GTYPE_META[t].title}</h3><p class="note">${EXAM_INSTR[t]} · כ־${Math.round((14 * picked.length) / EXAM_N)} דקות</p>${qs}</section>`
  }).join('')
  const d = new Date().toLocaleDateString('he-IL')
  return `<div class="sheet" dir="rtl"><div class="ps-head"><h2>🧠 דף תרגול על נייר · חושבים בכיף</h2><p>שם: ____________ &nbsp; תאריך: ${d}</p><p class="note">מסמנים X במשבצת שליד התשובה. מותר לכתוב חישובים על הדף. מותר לנחש. ${DISCLAIMER}</p></div>${parts}
  ${key ? `<section class="pkey"><h2>תשובון (להורים)</h2><table class="xlog-t"><tr><th>חלק</th><th>שאלה</th><th>תשובה</th></tr>${keyRows.join('')}</table></section>` : ''}</div>`
}
function renderPaper(): void {
  shell(`<div class="no-print"><h2>תרגול על נייר 🖨️</h2>
  <div class="panel"><b>המבחן האמיתי הוא חוברת ועיפרון. כדאי להתאמן גם כך:</b><ul class="land-ul">${PAPER_TIPS.map((t) => `<li>${t}</li>`).join('')}</ul></div>
  <div class="panel"><b>מבחן ההדגמה הרשמי של משרד החינוך (PDF)</b><a class="primary wa-link" href="${OFFICIAL_EX}" target="_blank" rel="noopener">📄 מבחן ההדגמה</a><a class="ghost wide wa-link" href="${OFFICIAL_ANS}" target="_blank" rel="noopener">✅ התשובות למבחן ההדגמה</a><p class="note">מדפיסים, עושים עם שעון, ובודקים יחד אחר כך.</p></div>
  <div class="panel"><b>דף תרגול מהשאלות של האתר</b><p class="note">כל לחיצה יוצרת דף חדש, עם שאלות שעוד לא נראו הרבה. התשובון מודפס בעמוד נפרד, בסוף.</p>
    <div class="pp-types">${EXAM_ORDER.map((t) => `<label><input type="checkbox" class="ptype" value="${t}" checked/> ${GTYPE_META[t].emoji} ${GTYPE_META[t].title}</label>`).join('')}</div>
    <label class="land-rem"><input type="radio" name="pper" value="5" checked/> 5 שאלות בכל חלק (כ־35 דקות)</label><label class="land-rem"><input type="radio" name="pper" value="10"/> 10 שאלות בכל חלק, כמו מבחן מלא (כ־70 דקות)</label>
    <label class="land-rem"><input type="checkbox" id="pkey" checked/> להוסיף תשובון בעמוד נפרד</label>
    <button class="primary" id="mk">🖨️ יצירת דף והדפסה</button>${sheetHtml ? '<button class="ghost wide" id="reprint">הדפסה שוב של הדף הזה</button>' : ''}</div>
  <button class="ghost" id="back">→ חזרה</button></div><div id="sheet">${sheetHtml}</div>`)
  app.querySelector('#mk')!.addEventListener('click', () => {
    const types = [...app.querySelectorAll<HTMLInputElement>('.ptype:checked')].map((x) => x.value as GType)
    if (!types.length) { alert('בחרו לפחות חלק אחד'); return }
    const per = Number(app.querySelector<HTMLInputElement>('input[name=pper]:checked')!.value)
    sheetHtml = makeSheet(types, per, app.querySelector<HTMLInputElement>('#pkey')!.checked)
    renderPaper(); setTimeout(() => window.print(), 300)
  })
  app.querySelector('#reprint')?.addEventListener('click', () => window.print())
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
  app.querySelector('.foot')?.classList.add('no-print'); app.querySelector('.top')?.classList.add('no-print')
}

// ---------- test-day & pacing (parents) ----------
const PACE_HTML = `<div class="panel" id="pace"><b>📅 קצב, שבוע לפני ובוקר המבחן</b><ul class="land-ul">
  <li>🌱 <b>לא להגזים:</b> בערך 20 דקות ביום מספיקות. אם יש עייפות או תסכול, עדיף פחות, או יום חופש. שחמט, חידות וקריאה גם הם תרגול.</li>
  <li>🗓️ <b>שבוע לפני:</b> מבחן דמה אחרון עד 4–5 ימים לפני. ביומיים האחרונים בלי מבחני דמה, רק כמה שאלות קלות להנאה.</li>
  <li>😴 <b>הלילה שלפני:</b> ללכת לישון מוקדם. לא ללמוד דברים חדשים.</li>
  <li>🥣 <b>בבוקר:</b> ארוחת בוקר טובה, בקבוק מים, עפרונות מחודדים ומחק. להגיע קצת מוקדם, בלי לחץ.</li>
  <li>💬 <b>מה להגיד לילד:</b> "המבחן קשה בכוונה, ואף אחד לא יודע הכול. מותר לנחש, ומה שחשוב זה לנסות."</li></ul></div>`

// ---------- plan ----------
function planStart(): Date {
  if (!data.planStart) { data.planStart = dayKey(new Date()); save(data) }
  const [y, m, d] = data.planStart.split('-').map(Number); return new Date(y, m - 1, d)
}
function renderPlan(): void {
  const start = planStart(), today = new Date()
  const week = Math.min(PLAN_WEEKS, Math.max(1, weekOf(start, today)))
  const ph = phaseOf(week) || PHASES[PHASES.length - 1]
  const task = taskFor(start, today, data.log), pr = progress(start, today, data.log)
  const btn = task.kind === 'practice' ? `<button class="primary" id="doTask">${pr.todayDone ? 'עוד סבב (היום כבר בוצע ⭐)' : 'מתחילים'} ▶</button>` : task.kind === 'mock' ? `<button class="primary" id="doTask">למבחן הדמה ▶</button>` : ''
  const nxt = [...Array(7)].map((_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1), t = taskFor(start, d, data.log)
    return `<div class="pl-day ${t.kind}"><b>יום&nbsp;${['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'][d.getDay()]}</b><span>${t.kind === 'rest' ? 'מנוחה' : t.kind === 'mock' ? '📝 מבחן דמה' : t.kind === 'done' ? '—' : t.text}</span></div>`
  }).join('')
  const phases = PHASES.map((p) => `<div class="pl-ph ${p === ph ? 'on' : week > p.to ? 'past' : ''}"><b>${p.name}</b><small>${p.to > p.from ? 'שבועות' : 'שבוע'}</small><small class="pl-wk" dir="ltr">${p.to > p.from ? `${p.from}–${p.to}` : p.from}</small></div>`).join('')
  shell(`<h2>🗓️ תוכנית ל-5 חודשים</h2><p class="lead">שבוע ${week} מתוך ${PLAN_WEEKS} · שלב: <b>${ph.name}</b></p>
    <div class="pl-phases">${phases}</div>
    <div class="panel pl-today"><h3>המשימה של היום</h3><p>${task.text}</p>${btn}</div>
    <div class="panel"><b>התקדמות:</b> ${pr.done} מתוך ${pr.planned} ימי תרגול בוצעו<div class="pl-bar"><i style="width:${pr.planned ? Math.round((pr.done / pr.planned) * 100) : 0}%"></i></div><small class="note">יום נחשב בוצע אחרי 10 תרגילים או יותר.</small></div>
    <p class="note">${ph.goal}</p><h3>7 הימים הבאים</h3><div class="pl-next">${nxt}</div>
    <button class="ghost" id="restart">להתחיל את התוכנית מהיום</button><button class="ghost" id="back">→ חזרה</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
  app.querySelector('#restart')!.addEventListener('click', () => { if (confirm('להתחיל את התוכנית מחדש מהיום?')) { data.planStart = dayKey(new Date()); save(data); render() } })
  app.querySelector('#doTask')?.addEventListener('click', () => { if (task.kind === 'mock') startExam(); else if (task.kind === 'practice') startPractice(task.type) })
}

// ---------- parent ----------
function optText(it: GItem | undefined, letter: string): string {
  if (!it) return letter
  const i = L.indexOf(letter); if (i < 0) return letter
  const t = it.type === 'figural' ? '' : strip(it.options[i] || '')
  return t ? `${letter} (${esc(t)})` : letter
}
type KS = { k: string; n: number; first: number; help: number }
function kindStats(rows: ExerciseLog[]): KS[] {
  const m: Record<string, KS> = {}
  rows.forEach((r) => { const k = kindOf(r.itemId); const x = (m[k] ||= { k, n: 0, first: 0, help: 0 }); x.n++; if (r.outcome === 'first') x.first++; if (r.outcome === 'help') x.help++ })
  return Object.values(m)
}
const kname = (k: string) => KIND_HE[k] || 'אחר'
function easyHard(rows: ExerciseLog[]): string {
  const ks = kindStats(rows)
  const easy = ks.filter((x) => x.first / x.n >= 0.7).sort((a, b) => b.n - a.n).map((x) => kname(x.k))
  const hard = ks.filter((x) => x.first / x.n < 0.5 || x.help > 0).sort((a, b) => b.help - a.help || a.first / a.n - b.first / b.n).map((x) => kname(x.k))
  const parts: string[] = []
  if (easy.length) parts.push(`✅ היה קל: ${easy.slice(0, 3).join(', ')}.`)
  if (hard.length) parts.push(`🎯 היה קשה: ${hard.slice(0, 3).join(', ')}.`)
  if (!parts.length) parts.push('לא היה משהו קל במיוחד או קשה במיוחד.')
  return parts.join(' ')
}
function onlyOneNote(rows: ExerciseLog[], day = false): string {
  const types = new Set(rows.map((r) => r.type))
  if (types.size !== 1) return ''
  return day ? `<p class="note">ℹ️ היום תורגל רק נושא אחד: ${label([...types][0])}.</p>` : `<p class="note">ℹ️ כרגע תורגל רק נושא אחד (${label([...types][0])}) – שאר הנושאים עוד לא התחילו.</p>`
}
function kindSummary(rows: ExerciseLog[]): string {
  if (!rows.length) return '<p class="note">עוד אין תרגול.</p>'
  const ks = kindStats(rows).sort((a, b) => a.first / a.n - b.first / b.n)
  return `<p>${easyHard(rows)}</p>${onlyOneNote(data.log)}
  <table class="xlog-t"><tr><th>סוג</th><th>תרגילים</th><th>נכון בניסיון ראשון</th></tr>${ks.map((x) => `<tr><td>${kname(x.k)}</td><td>${x.n}</td><td>${Math.round((x.first / x.n) * 100)}%</td></tr>`).join('')}</table>
  <p class="note">הטבלה מסודרת מהקשה לקל.</p>`
}
const GROUPS: [string, string, (r: ExerciseLog) => boolean][] = [
  ['g1', '✅ נכון מיד', (r) => r.outcome === 'first'],
  ['g2', '🟡 נכון בניסיון השני', (r) => r.outcome === 'solved' && r.attempts <= 2],
  ['g3', '🟠 נכון בניסיון השלישי', (r) => r.outcome === 'solved' && r.attempts >= 3],
  ['g4', '🔴 צריך הסבר', (r) => r.outcome === 'help'],
]
function card(r: ExerciseLog): string {
  const it = bankItem(r.itemId)
  const tm = new Date(r.at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })
  const title = esc(strip(r.plain || it?.plain || r.itemId).replace(/^[^:]{0,20}:\s*/, ''))
  const ans = r.answers.length ? r.answers.map((a) => optText(it, a)).join(' ← ') : 'לא נבחרה תשובה'
  let body: string
  if (it && r.plain && r.plain !== it.plain) body = `<p class="note">השאלה עודכנה אחרי התרגול הזה, ולכן לא מוצגות כאן האפשרויות.</p>`
  else if (it) {
    const opts = it.options.map((o, k) => {
      const tries = r.answers.map((a, n) => (a === L[k] ? n + 1 : 0)).filter(Boolean)
      const ok = k === it.correct
      const tags = [...tries.map((n) => `<span class="ex-tag ${ok ? 'good' : 'bad'}">ניסיון ${n}</span>`), ok ? '<span class="ex-tag key">✓ התשובה הנכונה</span>' : ''].join('')
      return `<div class="opt ex-opt${ok ? ' is-key' : ''}${tries.length && !ok ? ' is-wrong' : ''}"><span class="g-letter">${L[k]}.</span> <span class="g-optbody">${o}</span><div class="ex-tags">${tags}</div></div>`
    }).join('')
    body = `<div class="qcard gcard ex-q"><div class="name-badge">${GTYPE_META[it.type].title}</div><div class="prompt">${it.prompt ?? GTYPE_META[it.type].promptHe}</div>${it.how ? `<div class="g-how">💡 ${it.how}</div>` : ''}<div class="g-stem">${it.stem}</div><div class="opt-grid g-opts">${opts}</div></div>`
  } else body = '<p class="note">התרגיל הזה כבר לא נמצא במאגר.</p>'
  const res = r.outcome === 'first' ? 'נכון מיד' : r.outcome === 'solved' ? `נפתר בניסיון ${r.attempts}` : 'לא נפתר אחרי 3 ניסיונות'
  return `<details class="log-row c ex ${r.outcome}"><summary class="lr-top"><span class="ex-t"><b>${title}</b><span class="ex-open">👁 לראות את התרגיל המלא</span><span class="ex-close">▲ סגירה</span></span><small>${tm}</small></summary>
    <div class="ex-body"><div class="lr-meta">${kname(kindOf(r.itemId))} · ${res} · ניסיונות: <b>${r.attempts}</b> · זמן: <b>${secs(r.ms)}</b></div>
    <div class="lr-meta">סדר הבחירות: <b>${ans}</b></div>${body}</div></details>`
}
function renderDays(log: ExerciseLog[]): string {
  if (!log.length) return '<p class="note">עוד אין תרגול.</p>'
  const by: Record<string, ExerciseLog[]> = {}
  ;[...log].sort((a, b) => b.at - a.at).forEach((r) => (by[r.date] ||= []).push(r))
  return `<p class="note">לוחצים על יום כדי לראות פירוט.</p>` + Object.entries(by).slice(0, 60).map(([d, rs]) => {
    const cnt = (f: (r: ExerciseLog) => boolean) => rs.filter(f).length
    const avg = rs.reduce((a, r) => a + (r.ms || 0), 0) / rs.length
    const dn = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'][new Date(d + 'T12:00').getDay()]
    const byType: Record<string, ExerciseLog[]> = {}
    rs.forEach((r) => (byType[r.type] ||= []).push(r))
    const topics = Object.entries(byType).map(([t, trs]) => {
      const groups = GROUPS.map(([, name, f]) => { const g = trs.filter(f); return g.length ? `<details class="grp"><summary>${name} <b>(${g.length})</b></summary>${g.map(card).join('')}</details>` : '' }).join('')
      return `<div class="topic"><div class="topic-h">${label(t)} · ${trs.length} תרגילים</div>${groups}</div>`
    }).join('')
    return `<details class="day-card"><summary class="day-sum"><span class="day-d">יום ${dn}, ${d.split('-').reverse().slice(0, 2).join('.')}</span>
      <span class="day-c">${rs.length} תרגילים · ✅ ${cnt(GROUPS[0][2])} · 🟡 ${cnt(GROUPS[1][2])} · 🟠 ${cnt(GROUPS[2][2])} · 🔴 ${cnt(GROUPS[3][2])}</span></summary>
      <p class="day-line">⏱ ${secs(avg)} בממוצע לתרגיל. ${easyHard(rs)}</p>${onlyOneNote(rs, true)}${topics}</details>`
  }).join('')
}
function renderPin(): void {
  shell(`<h2>מסך הורים 🔒</h2><p class="lead">הקוד שבחרתם:</p><input id="pin" type="password" inputmode="numeric" class="pin-in" maxlength="8"/><button class="primary" id="ok">כניסה</button><button class="ghost" id="back">חזרה</button>
  <p class="note">שכחתם את הקוד? אפשר למחוק את נתוני האתר בהגדרות הדפדפן (כל ההתקדמות תימחק).</p>`)
  const inp = app.querySelector<HTMLInputElement>('#pin')!; inp.focus()
  const ok = () => { if (inp.value === data.pin) go('parent'); else { alert('הקוד לא נכון'); inp.value = '' } }
  app.querySelector('#ok')!.addEventListener('click', ok); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok() })
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
}
function renderParent(): void {
  const c = conclusions(data.log, label)
  const recent = data.mocks.map((m, i) => ({ m, i })).slice(-5).reverse()
  const mocks = recent.map(({ m, i }) => { const n = reviewList(m).length; return `<li>${new Date(m.at).toLocaleDateString('he-IL')}: ${m.ok}/${m.total}${m.mode === 'full' ? ' · ישיבה מלאה' : m.mode === 'single' ? ' · חלק אחד' : ''}${n ? ` <button type="button" class="ghost mini rev-btn" data-m="${i}">🔎 לומדים מהטעויות (${n})</button>` : ''}</li>` }).join('')
  shell(`<h2>מסך הורים 👪</h2>
    <div class="panel" id="bline"><b>השורה התחתונה:</b> ${c.bottom}</div>
    ${c.points.length ? `<div class="panel" id="concl"><b>מסקנות:</b><ul>${c.points.map((p) => `<li>${p}</li>`).join('')}</ul></div>` : ''}
    ${mocks ? `<div class="panel" id="mocks"><b>מבחני דמה אחרונים:</b><ul class="mock-ul">${mocks}</ul><p class="note">בלומדים מהטעויות רואים את השאלות שהיו שגויות או ריקות, עם התשובה הנכונה. מומלץ לעבור עליהן יחד.</p></div>` : ''}
    ${PACE_HTML}
    <button class="ghost wide" id="btnFaqP">🦉 שאלות ותשובות להורים על שלב ב׳</button>
    <button class="ghost wide" id="btnGroupsP">👪 קבוצות ומשאבים להורים</button>
    <div class="panel"><b>טיפים למחר:</b><ul>${GTYPES.map((t) => `<li><b>${GTYPE_META[t].title}:</b> ${GIFTED_TIPS[t]}</li>`).join('')}</ul></div>
    <h3>מה קל ומה קשה (14 ימים)</h3><div class="panel" id="kinds">${kindSummary(data.log.filter((r) => r.at >= Date.now() - 14 * 86400000))}</div>
    <h3>יומן לפי ימים</h3><div id="xlog">${renderDays(data.log)}</div>
    <div class="panel"><b>קוד הורים (לא חובה)</b><p class="note">${data.pin ? 'יש קוד. ' : 'אין קוד – כל אחד יכול להיכנס למסך הזה. '}הקוד נשמר רק במכשיר הזה.</p>
      <input id="npin" type="password" inputmode="numeric" maxlength="8" class="pin-in" placeholder="קוד חדש (4–8 ספרות)"/><button class="ghost" id="setpin">שמירת קוד</button>${data.pin ? '<button class="ghost" id="rmpin">ביטול הקוד</button>' : ''}</div>
    <div class="panel"><b>יש לכם רעיון או מצאתם טעות?</b><a class="primary wa-link" id="waIdeas" href="${WA}" target="_blank" rel="noopener">💡 רעיונות ושיפורים — לקבוצת הוואטסאפ</a><p class="note">${WA_NOTE}</p></div>
    <button class="danger" id="wipe">מחיקת כל הנתונים מהמכשיר</button>
    <button class="ghost" id="back">→ חזרה</button>`)
  app.querySelectorAll<HTMLButtonElement>('.rev-btn').forEach((b) => b.addEventListener('click', () => startReview(data.mocks[Number(b.dataset.m)])))
  app.querySelector('#setpin')!.addEventListener('click', () => { const v = app.querySelector<HTMLInputElement>('#npin')!.value; if (!/^\d{4,8}$/.test(v)) { alert('קוד של 4 עד 8 ספרות'); return } data.pin = v; save(data); alert('הקוד נשמר'); render() })
  app.querySelector('#rmpin')?.addEventListener('click', () => { data.pin = undefined; save(data); render() })
  app.querySelector('#btnFaqP')!.addEventListener('click', () => { faqFrom = 'parent'; go('faq') })
  app.querySelector('#btnGroupsP')!.addEventListener('click', () => { groupsFrom = 'parent'; go('groups') })
  app.querySelector('#wipe')!.addEventListener('click', () => { if (confirm('למחוק את כל ההתקדמות מהמכשיר הזה?')) { wipe(); clearResume(); data = load(); go('home') } })
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
}
function renderFaq(): void {
  shell(faqHtml(OFFICIAL_DESC, OFFICIAL_EX) + `<button class="ghost" id="back">→ חזרה</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go(faqFrom))
}
function renderAbout(): void {
  shell(`<h2>אודות ופרטיות</h2>
  <div class="panel"><p><b>מה זה?</b> אתר תרגול חינמי לשלב ב׳ של מבחן המחוננים לכיתה ג׳. כל השאלות נכתבו במיוחד לאתר הזה.</p>
  <p><b>חשוב:</b> ${DISCLAIMER} האתר לא רשמי ואין לו שום קשר למשרד החינוך או לגוף שעורך את המבחן.</p>
  <p><b>פרטיות:</b></p>${PRIVACY_FULL}
  <p><b>מידע רשמי:</b> קישורים לאתר משרד החינוך: <a href="${OFFICIAL_DESC}" target="_blank" rel="noopener">תיאור המבחן</a> · <a href="${OFFICIAL_EX}" target="_blank" rel="noopener">מבחן לדוגמה</a> · <a href="${OFFICIAL_ANS}" target="_blank" rel="noopener">תשובות לדוגמה</a> (PDF)</p>
  <p class="note">נבנה בהתנדבות על ידי MARINA. נמצאה טעות? נשמח לשמוע ב<a href="${WA}" target="_blank" rel="noopener">קבוצת הוואטסאפ</a>.</p><p class="note">${WA_NOTE}</p></div>
  <button class="ghost" id="back">→ חזרה</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go('home'))
}

// ---------- continue where I stopped ----------
let pendingResume: ResumeSave | null = null
const MODE_HE: Record<ExamSave['mode'], string> = { full: 'ישיבה מלאה', breaks: 'עם הפסקות בין החלקים', single: 'חלק אחד' }
function resumeTitle(s: ResumeSave): string {
  if (s.kind === 'practice') return `✏️ תרגול: ${s.curType === 'mixed' ? 'תרגול מעורב' : GTYPE_META[s.curType as GType]?.title ?? ''}`
  if (s.kind === 'exam') return `📝 מבחן דמה (${MODE_HE[s.mode]})`
  return '🔎 לומדים מהטעויות'
}
function resumeWhere(s: ResumeSave): string {
  if (s.kind === 'practice') return `שאלה ${s.qi + 1} מתוך ${s.ids.length}`
  if (s.kind === 'exam') {
    const part = `חלק ${s.ec + 1} מתוך ${s.chapters.length}`
    if (s.phase === 'ch') return `${part} · לפני תחילת החלק`
    return `${part} · שאלה ${s.eq + 1} מתוך ${s.chapters[s.ec].ids.length} · נשארו ${fmt(s.leftMs)}`
  }
  return `שאלה ${s.ri + 1}`
}
/** the saved session, or null if it points to questions that no longer exist */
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
  document.querySelector('#replacePop')?.remove()
  const previous = document.activeElement as HTMLElement | null
  const d = document.createElement('div')
  d.className = 'fb-pop'; d.id = 'replacePop'; d.dir = 'rtl'
  d.innerHTML = '<div class="fb-box replace-box" role="alertdialog" aria-modal="true" aria-labelledby="replaceText">' +
    '<p class="replace-text" id="replaceText">יש לך תרגול שעוד לא סיימת.<br>להתחיל משהו חדש?<br>מה שנשמר יימחק</p>' +
    '<button type="button" class="ghost wide" id="replaceYes">כן, להתחיל חדש</button>' +
    '<button type="button" class="primary" id="replaceNo">לא, לחזור לתרגול שלי</button>' +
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
  return `<div class="panel resume-box" id="resumeBox"><b class="resume-h">💛 עצרת באמצע</b>
    <p class="resume-what">${esc(resumeTitle(s))}</p><p class="resume-where">${esc(resumeWhere(s))}</p>
    <button type="button" class="primary" id="btnResume">▶ להמשיך מאיפה שעצרתי</button>
    <button type="button" class="ghost wide" id="btnRestart">להתחיל מחדש</button></div>`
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
  shell(groupsHtml() + `<button class="ghost" id="back">→ חזרה</button>`)
  app.querySelector('#back')!.addEventListener('click', () => go(groupsFrom))
  bindGroups()
}
