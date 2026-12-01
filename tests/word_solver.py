"""Independent solver for EVERY word problem in the bank (type 'word').
Each template is parsed from the Hebrew text with a regex and the answer is recomputed from scratch
(not from the generator). An item passes only if:
  - the stem has no negative or zero 'count' numbers,
  - exactly one option equals the recomputed answer, and it is the marked one.
Unparsed items fail too, so a new template can't slip through unchecked.
usage: python3 tests/word_solver.py [/tmp/bank.json]"""
import json, re, sys
B = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/bank.json'))
N = r'(\d+(?:\.\d+)?)'
DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
def num(x): v = float(x); return int(v) if v == int(v) else v
def hm(t): h, m = t.split(':'); return int(h) * 60 + int(m)
def fmt(m): return f'{m // 60}:{m % 60:02d}'
def climb(depth, up, down):
    h = n = 0
    while True:
        n += 1; h += up
        if h >= depth: return n
        h -= down
def digits(s):
    two = 'בן 2 ספרות' in s
    conds = []
    if 'אי־זוגי' in s: conds.append(lambda x: x % 2 == 1)
    elif 'זוגי' in s: conds.append(lambda x: x % 2 == 0)
    m = re.search(r'גדול מ־(\d+)', s)
    if m: conds.append(lambda x, L=int(m[1]): x > L)
    m = re.search(r'מקבלים (\d+)', s)
    if m: conds.append(lambda x, p=int(m[1]): (x // 10) * (x % 10) == p)
    fit = [x for x in range(10, 100) if all(c(x) for c in conds)]
    return fit[0] if len(fit) == 1 else ('AMBIG', fit)

def heights(s):
    # "A גבוה מB. B גבוה מC. מי הכי נמוך/גבוה?" / "A מבוגרת מB. C צעירה מB. מי הכי צעירה?"
    rel = []  # (bigger, smaller)
    for a, w, b in re.findall(r'(\S+) (גבוה|מבוגרת|צעירה|נמוך) מ(\S+?)\.', s):
        rel.append((a, b) if w in ('גבוה', 'מבוגרת') else (b, a))
    names = {x for r in rel for x in r}
    top = [n for n in names if all(r[1] != n for r in rel)]
    bot = [n for n in names if all(r[0] != n for r in rel)]
    q = s.rsplit('.', 1)[-1]
    want = top if ('גבוה' in q or 'מבוגר' in q) else bot
    return want[0] if len(want) == 1 else 'אי אפשר לדעת'

R = [
 # v8 ladder: missing number & sharing (lm*)
 (rf'הוסיפו לה עוד {N} עפרונות, ועכשיו יש בה {N} עפרונות', lambda b, t: t - b),
 (rf'^{N} ילדים חילקו ביניהם {N} מדבקות שווה בשווה', lambda n, t: t / n),
 (rf'{N} \+ □ = {N}', lambda a, c: c - a),
 (rf'סבתא אפתה {N} עוגיות וסידרה אותן בצלחות, {N} עוגיות בכל צלחת', lambda t, k: t / k),
 (rf'□ × {N} = {N}', lambda a, p: p / a),
 (rf'{N} − □ = {N}', lambda a, c: a - c),
 (rf'^{N} חברים חילקו ביניהם שווה בשווה {N} קלפים, ונשארו {N}', lambda n, t, r: (t - r) / n),
 (rf'כפלה אותו ב־{N} והוסיפה {N}, וקיבלה {N}', lambda a, c, v: (v - c) / a),
 (rf'{N} × □ \+ {N} = {N}', lambda a, c, d: (d - c) / a),
 (rf'קרא[ה]? {N} עמודים בכל יום במשך {N} ימים, ועוד {N} עמודים', lambda a, d, e: a * d + e),
 (rf'יש {N} שקלים\. \S+ \S+ {N} מחברות, כל אחת ב־{N} שקלים', lambda h, k, p: h - k * p),
 (rf'בכיתה {N} ילדים\. רוצים לחלק אותם לקבוצות של {N}', lambda t, p: t // p),
 (rf'יש {N} גולות\. לאח \S+ יש פי {N} יותר', lambda x, m: x + x * m),
 (rf'ספרת העשרות שלו היא {N}, וסכום הספרות שלו הוא {N}', lambda t, s: t * 10 + (s - t)),
 (rf'יש {N} כלבים ו־{N} תרנגולות', lambda c, d: 4 * c + 2 * d),
 (rf'בשעה (\d+:\d+)\. הטיול נמשך {N} שעות ו־{N} דקות', lambda st, h, m: fmt(hm(st) + 60 * h + m)),
 (rf'^{N} עפרונות עולים {N} שקלים\. כמה יעלו {N}', lambda k, p, k2: p / k * k2),
 (rf'קיבל {N} בלונים\. בסך הכול חילקו {N}', lambda per, tot: tot / per),
 (rf'בגינה {N} ערוגות, ובכל ערוגה {N}', lambda a, b: a * b),
 (rf'סידרה {N} ספרים על {N} מדפים.*?של {N} מדפים', lambda t, sh, k: t / sh * (sh - k)),
 (rf'ברז ממלא {N} ליטרים בדקה אחת\. כמה דקות ייקח לו למלא אמבטיה של {N}', lambda a, t: t / a),
 (rf'{N} × {N} = {N} \+ □', lambda a, b, c: a * b - c),
 (rf'המחיר של {N} מחברות הוא {N} שקלים\. מה המחיר של {N}', lambda k, p, k2: p / k * k2),
 (rf'בסל {N} פירות\. {N} מהם תפוחים', lambda t, a: (t - a) - a),
 (rf'אבא בן {N} ונועם בן {N}\. בעוד {N} שנים', lambda d, k, y: (d + y) - (k + y)),
 (rf'שגובהו {N} מטרים\. בכל דקה הוא מטפס {N} מטרים.*?מחליק {N}', climb),
 (rf'בגובה {N} מטרים\. בכל יום הוא עולה {N} מטרים.*?מחליק {N}', climb),
 (rf'באדום יש {N} קוביות', None),  # handled below (wr)
 (rf'ב-{N} שקיות יש בכל אחת {N} גולות\. .*?ל-{N} ילדים', lambda b, g, k: b * g / k),
 (rf'היו {N} קלפים\. היא נתנה חצי מהם .*?קיבלה {N}', lambda a, b: a / 2 + b),
 (rf'סופרים {N} ראשים ו-{N} רגליים\. כמה כבשים', lambda h, l: (l - 2 * h) / 2),
 (rf'סופרים {N} ראשים ו-{N} רגליים\. כמה תרנגולות', lambda h, l: h - (l - 2 * h) / 2),
 (rf'גבוה {N} ס״מ\. \S+ נמוך מ\S+ ב-{N} ס״מ\. \S+ גבוה מ\S+ ב-{N}', lambda a, b, c: f'{num(a - b + c)} ס״מ'),
 (rf'סמוכים יש {N} מטרים\. יש {N} עמודים', lambda d, n: f'{num(d * (n - 1))} מטר'),
 (rf'בשעה (\d+:\d+) ונמשכה {N} שעות ו־{N} דקות', lambda st, h, m: fmt(hm(st) + 60 * h + m)),
 (rf'בשעה (\d+:\d+) ונגמרה בשעה (\d+:\d+)', lambda a, b: hm(b) - hm(a)),
 (rf'אורזת {N} קופסאות בשעה, ומכונה שנייה אורזת {N} קופסאות בשעה\. .*?ב־{N} שעות', lambda a, b, t: (a + b) * t),
 (rf'מחברת עולה {N} ₪ ועט עולה {N} ₪\. קנו {N} מחברות ו־{N} עטים', lambda p, q, n, m: n * p + m * q),
 (rf'בקופסה היו {N} מדבקות, וסבא הוסיף עוד {N}\. .*?בין {N} ילדים', lambda a, e, n: (a + e) / n),
 (rf'בת {N}\. אחיה הגדול מבוגר ממנה ב־{N} שנים, וגיל אבא גדול פי {N}', lambda y, k, m: (y + k) * m),
 (rf'בסל היו {N} תפוחים\. ביום ראשון אכלו {N}, ביום שני {N} יותר.*?פי 2', lambda t, a, k: t - a - (a + k) - 2 * a),
 (rf'כפלתי אותו בעצמו והוספתי {N}\. יצא {N}', lambda k, v: [x for x in range(0, 100) if x * x + k == v][0]),
 (rf'לצבוע {N} מטרים של גדר צריך {N} פחיות צבע\. .*?לצבוע {N}', lambda u, p, t: p / u * t),
 (rf'בשחייה {N} שעות בכל יום, {N} ימים בשבוע\. .*?חולה (יום אחד|יומיים)', lambda h, d, o: h * (d - (1 if o == 'יום אחד' else 2))),
 (rf'כדור קטן עולה {N} ₪\. כמה עולים {N}', lambda p, n: p * n),
 (rf'^\S+ עולה {N} שקלים\. כמה עולות {N}', lambda p, n: p * n),
 (rf'בת {N} וסבא בן {N}', lambda a, b: b - a),
 (rf'בן {N}\. אחותו מבוגרת ממנו ב־{N} שנים', lambda a, k: a + k),
 (rf'בן {N}\. אחותו מבוגרת ממנו בשנה אחת', lambda a: a + 1),
 (rf'חתוכה ל־{N} משולשים\. אכלנו רבע', lambda a: a / 4),
 (rf'היו {N} סוכריות\. היא נתנה חצי', lambda a: a / 2),
 (rf'עולה {N} שקלים\. נתתי למוכר {N}', lambda p, g: g - p),
 (rf'ממלא {N} ליטרים של מים בכל דקה\. כמה ליטרים ימלא ב־{N}', lambda a, t: a * t),
 (rf'צובע {N} כיסאות ביום, וחבר שלו צובע {N} כיסאות ביום\. .*?ב־{N} ימים', lambda a, b, t: (a + b) * t),
 (rf'ממלא {N} ליטרים בדקה, והשני {N} ליטרים בדקה\. בבריכה נכנסים {N}', lambda a, b, v: v / (a + b)),
 (rf'מקפלת {N} ציפורי נייר בכל שעה\. .*?ב־{N} שעות', lambda a, t: a * t),
 (rf'מכינה {N} עוגיות בכל דקה\. .*?להכין {N}', lambda a, t: t / a),
 (rf'נכנסים לבריכה {N} ליטרים .*?יוצאים ממנה {N} ליטרים.*?אחרי {N} שעות', lambda i, o, t: (i - o) * t),
 (rf'קוראת {N} עמודים בכל יום\. בשבוע הראשון היא קראה {N} ימים, ובשבוע השני עוד {N}', lambda p, a, b: p * (a + b)),
 (rf'השעה עכשיו (\d+:\d+)\. מה תהיה השעה בעוד {N} שעות', lambda t, h: fmt(hm(t) + 60 * h)),
 (rf'השעה עכשיו (\d+:\d+)\. מה תהיה השעה בעוד {N} דקות', lambda t, m: fmt(hm(t) + m)),
 (rf'השעה עכשיו (\d+:\d+)\. מה תהיה השעה בעוד שעה אחת', lambda t: fmt(hm(t) + 60)),
 (rf'השעה עכשיו (\d+:\d+)\. מה הייתה השעה לפני שעה אחת', lambda t: fmt(hm(t) - 60)),
 (rf'השעה עכשיו (\d+:\d+)\. מה הייתה השעה לפני שעתיים', lambda t: fmt(hm(t) - 120)),
 (rf'נמשך {N} דקות\. כמה דקות נמשכים {N}', lambda a, n: a * n),
 (r'כמה דקות יש בשעה וחצי', lambda: 90), (r'כמה דקות יש בחצי שעה', lambda: 30), (r'כמה דקות יש ברבע שעה', lambda: 15),
 (r'כמה שעות יש ביממה', lambda: 24),
 (rf'בין כל שני עצים יש {N} מטרים\. אורך השורה {N}', lambda d, L: L / d + 1),
 (rf'יש {N} גולות\. ל\S+ יש {N} גולות יותר מ\S+\. כמה גולות יש לשניהם', lambda a, k: 2 * a + k),
 (rf'יש {N} גולות\. ל\S+ יש גולה אחת יותר מ\S+\. כמה גולות יש לשניהם', lambda a: 2 * a + 1),
 (rf'במקום ה־{N} מההתחלה, ובמקום ה־{N} מהסוף', lambda a, b: a + b - 1),
 (rf'^{N} חברים נפגשו, וכל אחד לחץ יד', lambda n: n * (n - 1) / 2),
 (rf'במגדל האדום {N} קוביות\. הירוק נמוך מהאדום ב־{N} קוביות\. הצהוב גבוה מהירוק ב־{N}', lambda r, a, b: r - a + b),
 (rf'לחתוך קרש אחד ל־{N} חתיכות.*?כל ניסור לוקח {N} דקות', lambda p, m: (p - 1) * m),
 (rf'היום יום (\S+)\. איזה יום יהיה בעוד {N} ימים', lambda d, k: DAYS[(DAYS.index(d) + int(k)) % 7]),
 (r'(גבוה|מבוגרת|צעירה|נמוך) מ\S+\. .*מי הכי', heights),
 (r'אני מספר בן 2 ספרות, (אי־)?זוגי, וגדול מ', None),
]
def solve(s):
    if re.search(r'הצהוב גבוה מהירוק ב־(\d+) קוביות\. הירוק נמוך מהאדום ב־(\d+) קוביות\. באדום יש (\d+)', s):
        a, b, r = map(int, re.search(r'הצהוב גבוה מהירוק ב־(\d+) קוביות\. הירוק נמוך מהאדום ב־(\d+) קוביות\. באדום יש (\d+)', s).groups())
        return r - b + a
    if s.startswith('אני מספר בן 2 ספרות, '): return digits(s)
    for pat, f in R:
        if f is None: continue
        m = re.search(pat, s)
        if m:
            args = [g if (g is None or ':' in g or not re.fullmatch(r'[\d.]+', g)) else num(g) for g in m.groups()]
            if f is heights: return heights(s)
            return f(*args)
    return 'UNPARSED'
def norm(v):
    if isinstance(v, float) and v == int(v): v = int(v)
    return str(v)
bad, total, skipped = [], 0, 0
for it in B:
    if it['type'] != 'word' or it.get('retired'): continue
    s = re.sub(r'<[^>]+>', '', it['stem']).strip().replace('מחליק מטר אחד', 'מחליק 1 מטרים')
    if re.match(r'(wv|lv)\d', it['id']): skipped += 1; continue  # digit riddles: tests/word_check.py
    total += 1
    neg = re.search(r'(^|[\s(])-\d', s) or re.search(r'היו 0 ', s)
    ans = solve(s)
    want = norm(ans)
    hits = [i for i, o in enumerate(it['options']) if o.strip() == want]
    if neg or hits != [it['correct']] or len(set(it['options'])) != 4:
        bad.append((it['id'], s, it['options'], it['options'][it['correct']], want, 'NEG/ZERO' if neg else ''))
print('word problems checked', total, '(+', skipped, 'digit riddles in word_check.py)  bad', len(bad))
for b in bad: print('BAD', *b)
json.dump([b[0] for b in bad], open('/tmp/word_bad.json', 'w'))
sys.exit(1 if bad else 0)
