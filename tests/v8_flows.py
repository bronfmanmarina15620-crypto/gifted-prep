"""v8 end-to-end flows at 390px: old saved data still loads (and its old mock opens in the review),
paper-style mock (answer / skip / flag / map / change answer / 2-minute reminder / end with empties),
results -> learn-from-mistakes, full sitting (5 parts), practice rule after 3 misses, paper sheet + print.
usage: python3 tests/v8_flows.py [URL] [outdir]   (bank dump in /tmp/bank.json)"""
import json, sys, time, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/gifted-prep/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/v8shots'
os.makedirs(OUT, exist_ok=True)
B = json.load(open('/tmp/bank.json')); BY = {b['id']: b for b in B}
now = int(time.time() * 1000); day = time.strftime('%Y-%m-%d')
# an OLD-format save: practice rows + an old mock (rows at the same moment, mocks without items)
old_mock_at = now - 86400000
ids = [b['id'] for b in B if b['type'] == 'numshape' and not b.get('retired')][:10]
log = [{'at': now - 5 * 86400000 + i, 'date': day, 'area': 'gifted', 'type': 'g:' + BY[x]['type'], 'itemId': x, 'answers': ['א', 'ב'], 'attempts': 2, 'ms': 9000, 'outcome': 'solved', 'plain': BY[x]['plain']} for i, x in enumerate(ids)]
mock_rows = []
for i, x in enumerate(ids):
    c = BY[x]['correct']; a = c if i < 4 else (c + 1) % 4 if i < 8 else None
    mock_rows.append({'at': old_mock_at, 'date': day, 'area': 'gifted', 'type': 'g:numshape', 'itemId': x, 'answers': [] if a is None else ['אבגד'[a]], 'attempts': 0 if a is None else 1, 'ms': 5000, 'outcome': 'first' if a == c else 'help', 'plain': BY[x]['plain']})
OLD = {'log': log + mock_rows, 'planStart': day, 'mocks': [{'at': old_mock_at, 'ok': 4, 'total': 10}]}
fails = []
def check(cond, msg):
    print(('OK   ' if cond else 'FAIL ') + msg)
    if not cond: fails.append(msg)
with sync_playwright() as p:
    br = p.chromium.launch()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='he-IL')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('dialog', lambda d: d.accept())
    pg.clock.install()
    pg.goto(URL)
    pg.evaluate("([d])=>{localStorage.setItem('gifted-prep-skip-landing','1');localStorage.setItem('gifted-prep-v1',JSON.stringify(d))}", [OLD])
    pg.reload(); pg.wait_for_timeout(500)
    check(pg.evaluate("document.documentElement.dir") == 'rtl', 'page is RTL')
    check(pg.is_visible('#btnPaper') and pg.is_visible('#btnExam'), 'home shows mock + paper buttons')
    pg.screenshot(path=f'{OUT}/01-home.png', full_page=True)
    saved = pg.evaluate("JSON.parse(localStorage.getItem('gifted-prep-v1'))")
    check(len(saved['log']) == len(OLD['log']) and saved['mocks'] == OLD['mocks'], 'old saved progress untouched after load')
    # parent screen: old mock -> review rebuilt from log
    pg.click('#btnParent'); pg.wait_for_timeout(400)
    check(pg.is_visible('#pace'), 'parent: pacing / test-day panel')
    btn = pg.query_selector('.rev-btn')
    check(btn is not None and '(6)' in btn.inner_text(), 'parent: old mock has review button with 6 wrong/skipped')
    pg.screenshot(path=f'{OUT}/02-parent.png', full_page=True)
    btn.click(); pg.wait_for_timeout(300)
    check(pg.query_selector('.g-opt.right') is not None and pg.query_selector('.g-opt.wrong') is not None, 'review (old mock): right and wrong marked')
    pg.screenshot(path=f'{OUT}/03-review-old.png', full_page=True)
    pg.click('#back'); pg.wait_for_timeout(200)
    # ---- single part, paper-style navigation
    pg.click('#btnExam'); pg.wait_for_timeout(200)
    pg.screenshot(path=f'{OUT}/04-exam-intro.png', full_page=True)
    pg.click('#mSingle'); pg.wait_for_timeout(200)
    pg.click('.mod-card >> nth=3'); pg.wait_for_timeout(200)
    pg.click('#go'); pg.wait_for_timeout(200)
    check(pg.locator('.qm').count() >= 10, 'question map shown')
    pg.click('.g-opt >> nth=0'); pg.wait_for_timeout(600)
    check('שאלה 2 מתוך' in pg.inner_text('body'), 'answering advances to next question')
    pg.click('#qFlag'); pg.wait_for_timeout(150)
    check('flag' in pg.get_attribute('.qm[data-q="1"]', 'class'), 'flag marks question 2 in the map')
    pg.click('#qNext'); pg.wait_for_timeout(150)
    check('done' not in pg.get_attribute('.qm[data-q="1"]', 'class'), 'skipped question stays empty')
    pg.click('.qm[data-q="5"]'); pg.wait_for_timeout(150)
    check('שאלה 6 מתוך' in pg.inner_text('body'), 'map jumps to question 6')
    pg.click('.qm[data-q="0"]'); pg.wait_for_timeout(150)
    check(pg.query_selector('.g-opt.sel') is not None, 'previous answer is shown as selected')
    pg.click('.g-opt >> nth=2'); pg.wait_for_timeout(500)
    check('שאלה 1 מתוך' in pg.inner_text('body') and pg.get_attribute('.g-opt >> nth=2', 'class').find('sel') >= 0, 'changing an answer stays on the question')
    pg.screenshot(path=f'{OUT}/05-exam-q.png', full_page=True)
    pg.clock.fast_forward('12:30'); pg.wait_for_timeout(1200)
    check(pg.is_visible('#gremind') and 'מותר לנחש' in pg.inner_text('#gremind'), '2-minute reminder to guess')
    pg.screenshot(path=f'{OUT}/06-exam-remind.png', full_page=False)
    pg.click('#qEnd'); pg.wait_for_timeout(200)
    check(pg.is_visible('#endAsk'), 'end with empty questions asks first')
    pg.screenshot(path=f'{OUT}/07-exam-endask.png', full_page=True)
    pg.click('#goEmpty'); pg.wait_for_timeout(200)
    check('שאלה 2 מתוך' in pg.inner_text('body'), 'back to first empty question')
    pg.click('#qEnd'); pg.wait_for_timeout(150); pg.click('#endNow'); pg.wait_for_timeout(300)
    check('תוצאות מבחן הדמה' in pg.inner_text('body'), 'results shown at the end')
    pg.screenshot(path=f'{OUT}/08-results.png', full_page=True)
    m = pg.evaluate("JSON.parse(localStorage.getItem('gifted-prep-v1')).mocks.at(-1)")
    check(m.get('mode') == 'single' and len(m.get('items', [])) == 10 and sum(1 for x in m['items'] if x['a'] is not None) == 1 and any(x.get('f') for x in m['items']), 'mock saved with its 10 questions, 1 answer, 1 flag')
    pg.click('#rev'); pg.wait_for_timeout(300)
    check(pg.query_selector('.g-opt.right') is not None, 'review after mock shows the correct answer')
    txt = pg.inner_text('body')
    check('מה היה החוק' in txt or 'בואו נמצא את החוק' in txt, 'review shows rule or find-the-rule prompt')
    pg.screenshot(path=f'{OUT}/09-review.png', full_page=True)
    # find a question with a "why" in the review list
    for _ in range(12):
        if pg.query_selector('.why'): break
        if pg.inner_text('#rNext').strip() == 'סיום': break
        pg.click('#rNext'); pg.wait_for_timeout(150)
    if pg.query_selector('.why'): pg.screenshot(path=f'{OUT}/10-review-why.png', full_page=True)
    pg.click('#back'); pg.wait_for_timeout(200)
    # ---- full sitting: 5 parts back to back
    pg.click('#btnExam'); pg.click('#mFull'); pg.wait_for_timeout(200)
    for part in range(5):
        check(f'חלק {part + 1} מתוך 5' in pg.inner_text('body'), f'full sitting: part {part + 1} intro')
        if part == 1: pg.screenshot(path=f'{OUT}/11-full-between.png', full_page=True)
        pg.click('#go'); pg.wait_for_timeout(150)
        for q in range(10): pg.click('.g-opt >> nth=0'); pg.wait_for_timeout(420 if q < 9 else 200)
        pg.click('#qNext'); pg.wait_for_timeout(250)
    check('תוצאות מבחן הדמה' in pg.inner_text('body'), 'full sitting: results after 5 parts')
    m = pg.evaluate("JSON.parse(localStorage.getItem('gifted-prep-v1')).mocks.at(-1)")
    check(m.get('mode') == 'full' and len(m['items']) == 50 and all(x['a'] == 0 for x in m['items']), 'full sitting saved 50 answers')
    pg.click('#home'); pg.wait_for_timeout(200)
    # ---- practice: rule after 3 misses (try until a question needs all 3)
    # find the shown question in the bank by its drawing, then miss it 3 times on purpose
    import re
    STEM = {}
    for x in B:
        if x['type'] == 'numshape' and not x.get('retired'): STEM.setdefault(re.sub(r'\s+', '', x['stem']), x)
    seen_why = False
    pg.click('.mod-card >> nth=3'); pg.wait_for_timeout(300)
    for q in range(12):
        st = re.sub(r'\s+', '', pg.inner_html('.g-stem'))
        it = STEM.get(st)
        if it is None:
            m = [x for k, x in STEM.items() if k == st or (len(st) > 40 and st in k)]
            it = m[0] if m else None
        if it is None or not it.get('why'):
            pg.click('.g-opt >> nth=%d' % (it['correct'] if it else 0)); pg.wait_for_timeout(900 if it else 3000)
            if 'סיימנו' in pg.inner_text('body'): break
            continue
        wrong = [i for i in range(4) if i != it['correct']]
        for k in wrong:
            pg.click('.g-opt >> nth=%d' % k); pg.wait_for_timeout(1200)
        seen_why = pg.query_selector('#msg .why') is not None
        pg.screenshot(path=f'{OUT}/12-practice-why.png', full_page=True)
        break
    check(seen_why, 'practice: rule explanation after 3 misses (numshape)')
    # ---- paper practice
    pg.goto(URL); pg.wait_for_timeout(300)
    pg.evaluate("() => { window.print = () => { window.__printed = (window.__printed || 0) + 1 } }")
    pg.click('#btnPaper'); pg.wait_for_timeout(200)
    check(pg.query_selector(f'a[href$="test-shlav2-example.pdf"]') is not None and pg.query_selector(f'a[href$="test-shlav2-example-answers.pdf"]') is not None, 'paper: official demo + answers links')
    pg.screenshot(path=f'{OUT}/13-paper.png', full_page=True)
    pg.click('#mk'); pg.wait_for_timeout(300); pg.clock.run_for(1000); pg.wait_for_timeout(200)
    check(pg.locator('.sheet .pq').count() == 25 and pg.query_selector('.pkey') is not None, 'paper: sheet with 25 questions + answer key')
    check(pg.evaluate('window.__printed') == 1, 'paper: print dialog opened')
    pg.emulate_media(media='print'); pg.wait_for_timeout(200)
    check(not pg.is_visible('#mk') and pg.is_visible('.sheet'), 'print view: only the sheet')
    pg.pdf(path=f'{OUT}/sheet.pdf', format='A4', print_background=True)
    pg.emulate_media(media='screen')
    saved = pg.evaluate("JSON.parse(localStorage.getItem('gifted-prep-v1'))")
    check(saved['mocks'][0] == OLD['mocks'][0] and all(r in saved['log'] for r in OLD['log'][:10]), 'old progress still there at the end')
    check(not errs, 'no page errors ' + '; '.join(errs[:3]))
    br.close()
print('FAILS', len(fails)); sys.exit(1 if fails else 0)
