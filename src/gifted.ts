import { buildMore } from './gifted_more'
import { buildOfficial } from './gifted_official'
import { buildExtra } from './gifted_extra'
import { buildLadder } from './gifted_ladder'
import { buildSentences3 } from './gifted_sent3'
/** Original Hebrew item bank for gifted stage-B style practice — all items written for this project. */

export type GType = 'analogy' | 'sentence' | 'word' | 'numshape' | 'figural'

export const GTYPE_META: Record<GType, { title: string; emoji: string; promptHe: string }> = {
  analogy: { title: 'מה הקשר בין המילים?', emoji: '🔗', promptHe: 'איזה זוג מילים מתאים באותו קשר?' },
  sentence: { title: 'השלמת משפטים', emoji: '✍️', promptHe: 'אילו מילים משלימות את המשפט הכי טוב?' },
  word: { title: 'בעיות מילוליות', emoji: '🧮', promptHe: 'מה הפתרון לבעיה?' },
  numshape: { title: 'מספר חסר בצורה', emoji: '🔺', promptHe: 'איזה מספר חסר בצורה האחרונה?' },
  figural: { title: 'צורות', emoji: '🔷', promptHe: 'איזו צורה מתאימה במקום סימן השאלה?' },
}

export const GTYPES: GType[] = ['analogy', 'sentence', 'word', 'numshape', 'figural']

export type GItem = {
  id: string
  type: GType
  stem: string // html
  options: string[] // html, correct is options[correct]
  correct: number
  plain: string // short text description for the help list (does not include answer)
  diff: 1 | 2 | 3
  kind?: string // sub-kind label key (v2 items)
  prompt?: string // overrides the type prompt (v3 items)
  how?: string // clear instruction: what to look for (never the rule itself)
  retired?: boolean // kept only so old log rows still open; never picked again
  why?: string // v8: short child-level 'what was the rule' (html), shown only after a mistake / in the review
}

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWith<T>(arr: T[], r: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pack(id: string, type: GType, stem: string, right: string, wrongs: string[], plain: string, r: () => number, diff: 1 | 2 | 3 = 2): GItem {
  const opts = shuffleWith([right, ...wrongs.slice(0, 3)], r)
  return { id, type, stem, options: opts, correct: opts.indexOf(right), plain, diff }
}

// ---------- 1. Verbal analogies ----------
const ANALOGIES: [string, string[], string[][]][] = [
  ['סוס : אורווה', ['פרה', 'רפת'], [['חתול', 'חלב'], ['כלב', 'זנב'], ['תרנגולת', 'ביצה']]],
  ['ספר : ספרייה', ['תמונה', 'מוזיאון'], [['עט', 'כתיבה'], ['דף', 'מחברת'], ['מורה', 'כיתה']]],
  ['כבש : פועה', ['חמור', 'נוער'], [['סוס', 'דוהר'], ['דג', 'שוחה'], ['ציפור', 'עפה']]],
  ['ספרן : ספרייה', ['גנן', 'גינה'], [['רופא', 'תרופה'], ['נגר', 'עץ'], ['צייר', 'מכחול']]],
  ['אצבע : יד', ['ענף', 'עץ'], [['רגל', 'נעל'], ['פרח', 'אגרטל'], ['עין', 'משקפיים']]],
  ['חם : קר', ['גבוה', 'נמוך'], [['גדול', 'ענק'], ['מהיר', 'זריז'], ['שמח', 'צוחק']]],
  ['גור : כלב', ['עגל', 'פרה'], [['ביצה', 'קן'], ['חתול', 'עכבר'], ['סוס', 'אוכף']]],
  ['מספריים : גזירה', ['מטאטא', 'טאטוא'], [['סכין', 'מזלג'], ['צבע', 'קיר'], ['כפית', 'מרק']]],
  ['גשם : מטרייה', ['שמש', 'כובע'], [['שלג', 'חורף'], ['רוח', 'עננים'], ['גל', 'חוף']]],
  ['רעב : אוכל', ['צמא', 'מים'], [['עייף', 'ערב'], ['ילד', 'גן משחקים'], ['שמח', 'מסיבה']]],
  ['דג : ים', ['גמל', 'מדבר'], [['ציפור', 'נוצה'], ['נמלה', 'קטנה'], ['אריה', 'שאגה']]],
  ['חליל : מנגן', ['מברשת', 'מצחצח'], [['שיר', 'שר'], ['ספר', 'עמוד'], ['כדור', 'עגול']]],
  ['ענן : גשם', ['תרנגולת', 'ביצה'], [['שמש', 'ירח'], ['עץ', 'יער'], ['פרח', 'גינה']]],
  ['קטן : זעיר', ['גדול', 'ענק'], [['ארוך', 'קצר'], ['חם', 'קר'], ['יפה', 'מכוער']]],
  ['בוקר : ערב', ['קיץ', 'חורף'], [['יום', 'שבוע'], ['שעה', 'דקה'], ['אביב', 'פרחים']]],
  ['עיפרון : מחדד', ['סכין', 'משחזת'], [['מחק', 'טעות'], ['דף', 'כתיבה'], ['צבע', 'ציור']]],
  ['רגל : גרב', ['יד', 'כפפה'], [['ראש', 'שיער'], ['עין', 'ריס'], ['פה', 'שן']]],
  ['ספר : קורא', ['שיר', 'שומע'], [['עט', 'כותב'], ['מספריים', 'חותך'], ['כדור', 'משחק']]],
  ['זאב : להקה', ['דבורה', 'נחיל'], [['אריה', 'יער'], ['חתול', 'גור'], ['סוס', 'פרסה']]],
  ['מנעול : מפתח', ['בקבוק', 'פותחן'], [['דלת', 'חלון'], ['קופסה', 'מכסה'], ['שער', 'גדר']]],
  ['תלמיד : בית ספר', ['שחיין', 'בריכה'], [['מורה', 'לוח'], ['ספר', 'ספרייה'], ['שחקן', 'כדור']]],
  ['קמח : לחם', ['ענבים', 'מיץ'], [['תפוח', 'עץ'], ['חלב', 'פרה'], ['מים', 'כוס']]],
  ['צפרדע : קרקור', ['תרנגול', 'קריאה'], [['פרה', 'חלב'], ['דבורה', 'דבש'], ['נחש', 'זחילה']]],
  ['שעון : זמן', ['מדחום', 'חום'], [['סרגל', 'קו'], ['שולחן', 'כיסא'], ['טלפון', 'שיחה']]],
  ['אש : כבאי', ['מחלה', 'רופא'], [['גנב', 'כלא'], ['גשם', 'מטרייה'], ['בית', 'קבלן']]],
  ['ראשון : אחרון', ['התחלה', 'סוף'], [['בוקר', 'צהריים'], ['ראש', 'גוף'], ['תור', 'שורה']]],
  ['נמלה : חרק', ['כריש', 'דג'], [['חתול', 'כלב'], ['ורד', 'קוץ'], ['ציפור', 'קן']]],
  ['קדר : כד', ['תופרת', 'שמלה'], [['שחקן', 'במה'], ['זמר', 'מיקרופון'], ['רקדן', 'נעליים']]],
  ['גלגל : אופניים', ['כנף', 'מטוס'], [['רכבת', 'תחנה'], ['סירה', 'ים'], ['מכונית', 'כביש']]],
  ['ישן : ער', ['שותק', 'מדבר'], [['הולך', 'צועד'], ['אוכל', 'שבע'], ['רץ', 'מהיר']]],
  ['מים : צמא', ['שינה', 'עייפות'], [['אוכל', 'צלחת'], ['שמש', 'אור'], ['ספר', 'ידע']]],
  ['כוכב : שמיים', ['צדף', 'חוף'], [['ירח', 'לילה'], ['עץ', 'ענף'], ['דג', 'קשקש']]],
  ['לטרוף : לאכול', ['לזעוק', 'לקרוא'], [['ללמוד', 'לדעת'], ['לחשוב', 'לנחש'], ['לתת', 'לקחת']]],
  ['לרוץ : ללכת', ['לשאוג', 'לדבר'], [['לראות', 'להסתכל'], ['לקום', 'לשבת'], ['לבנות', 'להרוס']]],
  ['לבכות : להתייפח', ['לחייך', 'לצחוק'], [['לשיר', 'לרקוד'], ['לשמוע', 'לראות'], ['לכתוב', 'למחוק']]],
  ['מכתב : מעטפה', ['נעל', 'קופסה'], [['עיפרון', 'דף'], ['כובע', 'ראש'], ['ספר', 'סופר']]],
  ['עץ : קרש', ['ענבים', 'צימוקים'], [['עלה', 'ענף'], ['פרח', 'גינה'], ['שורש', 'אדמה']]],
  ['צמר : סוודר', ['קמח', 'עוגה'], [['כבשה', 'צמר'], ['חולצה', 'כפתור'], ['ארון', 'מדף']]],
  ['גדי : עז', ['סייח', 'סוסה'], [['פרה', 'שור'], ['כלב', 'חתול'], ['ארנב', 'גזר']]],
  ['ספרן : ספרייה', ['גנן', 'גינה'], [['מורה', 'מחברת'], ['שליח', 'חבילה'], ['טבח', 'סיר']]],
  ['תרנגול : קרקור', ['סוס', 'צהלה'], [['חתול', 'זנב'], ['כבשה', 'צמר'], ['פרה', 'רפת']]],
  ['מטבע : ארנק', ['כרית', 'מיטה'], [['שקל', 'כסף'], ['כוס', 'מים'], ['מפתח', 'דלת']]],
  ['ירקן : ירקות', ['אופה', 'לחם'], [['שוטר', 'גנב'], ['נהג', 'כביש'], ['צלם', 'מצלמה']]],
  ['לחש : צעקה', ['טפטוף', 'מבול'], [['שמש', 'חום'], ['רוח', 'עננים'], ['גשם', 'מטרייה']]],
  ['מזרק : הזרקה', ['מקדחה', 'קידוח'], [['פטיש', 'כלי'], ['מברשת', 'מסרק'], ['סיר', 'ארוחה']]],
  ['ציפור : גוזל', ['סוס', 'סייח'], [['סוס', 'עגלה'], ['סוס', 'חמור'], ['סוס', 'תבן']]],
  ['עייר : חמור', ['טלה', 'כבש'], [['כבש', 'צמר'], ['גמל', 'דבשת'], ['חמור', 'עגלה']]],
  ['חול : זכוכית', ['ענבים', 'יין'], [['ים', 'חוף'], ['זכוכית', 'חלון'], ['גפן', 'ענבים']]],
  ['אפודה : בגד', ['מברג', 'כלי עבודה'], [['גופייה', 'קיץ'], ['צמר', 'סוודר'], ['שולחן', 'מטבח']]],
  ['לקפץ : צפרדע', ['לזחול', 'תולעת'], [['לנבוח', 'זאב'], ['לאכול', 'כלב'], ['לישון', 'חתול']]],
  ['רעב : לאכול', ['עייף', 'לנוח'], [['שבע', 'לבשל'], ['שמח', 'לבכות'], ['צמא', 'מלח']]],
  ['ספר : פרק', ['שיר', 'בית'], [['ספר', 'ספרייה'], ['מכתב', 'בול'], ['מחברת', 'עט']]],
  ['תמים : לחשוד', ['שקט', 'להרעיש'], [['רגוע', 'לנוח'], ['שמח', 'לחייך'], ['חכם', 'ללמוד']]],
  ['להציץ : להסתכל', ['ללגום', 'לשתות'], [['לרוץ', 'ללכת'], ['לצעוק', 'לדבר'], ['לזרוק', 'לתפוס']]],
  ['מאה : שנה', ['עשור', 'שנה'], [['שבוע', 'חודש'], ['דקה', 'שנייה'], ['יום', 'לילה']]],
  ['סקרן : לשאול', ['נדיב', 'לתת'], [['עצלן', 'לעבוד'], ['פחדן', 'להעז'], ['קמצן', 'לחלק']]],
  ['חכם : טיפש', ['ענק', 'גמד'], [['שקט', 'דומם'], ['קטן', 'זעיר'], ['רוגז', 'כעס']]],
  ['מבוכה : בושה', ['זעם', 'רוגז'], [['מלא', 'ריק'], ['חם', 'פושר'], ['עמוק', 'רדוד']]],
  ['לנעול : לפתוח', ['להסתיר', 'לגלות'], [['לסייע', 'לעזור'], ['לבנות', 'לתכנן'], ['לשמור', 'לנצור']]],
  ['שבע : רעב', ['ער', 'ישן'], [['אדיב', 'מנומס'], ['סואן', 'הומה'], ['קר', 'צונן']]],
  ['התרברב : התפאר', ['סייע', 'עזר'], [['צם', 'סעד'], ['גנב', 'החזיר'], ['שתק', 'צעק']]],
  ['קללה : ברכה', ['ריב', 'פיוס'], [['סערה', 'רוח'], ['שקיעה', 'ערב'], ['זעם', 'רוגז']]],
  ['ביולוג : חיים', ['אסטרונום', 'כוכבים'], [['רופא', 'בית חולים'], ['טבח', 'סכין'], ['מורה', 'כיתה']]],
  ['עגלון : עגלה', ['טייס', 'מטוס'], [['סוס', 'עגלה'], ['נוסע', 'כרטיס'], ['רכבת', 'פסים']]],
  ['עומד : יושב', ['בוכה', 'צוחק'], [['ישן', 'נם'], ['אוכל', 'לועס'], ['הולך', 'צועד']]],
  ['שיטפון : טפטוף', ['שאגה', 'לחישה'], [['טיפה', 'ים'], ['ענן', 'שמיים'], ['חול', 'חוף']]],
]

// ---------- 2. Sentence completion ----------
const SENTENCES: [string, string, string[]][] = [
  ['אף על פי ש___, נועה ___ לשחק בחוץ.', 'היה קר מאוד / יצאה', ['היה חם ונעים / יצאה', 'היה קר מאוד / לא יצאה', 'השמש זרחה / רצתה']],
  ['הכלב רץ בגשם כל הבוקר, ___ הפרווה שלו הייתה ___.', 'ולכן / רטובה', ['אבל / רטובה', 'ולכן / יבשה', 'למרות זאת / רטובה']],
  ['___ קנינו עוגה, ו___ אכלנו אותה במסיבה.', 'אתמול / היום', ['מחר / אתמול', 'היום / שלשום', 'מחר / לפני שבוע']],
  ['הכלב לא רק ___ אלא גם ___.', 'נבח / נשך את הנעל', ['נבח / לא נבח', 'ישן / היה ער', 'קטן / גדול מאוד']],
  ['מכיוון ש___, המשחק ___.', 'ירד גשם חזק / נדחה', ['היה מזג אוויר נעים / נדחה', 'ירד גשם חזק / התקיים כרגיל', 'השמש זרחה / בוטל']],
  ['דנה התאמנה כל יום, ___ היא ___ בתחרות.', 'ולכן / ניצחה', ['אבל / ניצחה', 'ולכן / לא התאמנה', 'אף על פי כן / התאמנה']],
  ['למרות ש___ הייתה כבדה, עומר ___ אותה לבד.', 'התיבה / הרים', ['התיבה / לא הצליח להרים', 'הנוצה / הרים', 'הנוצה / לא הרים']],
  ['קודם ___ את הידיים, ואחר כך ___.', 'שוטפים / אוכלים', ['אוכלים / שוטפים', 'מלכלכים / ישנים', 'שוטפים / מלכלכים']],
  ['הספר היה ___ כל כך, ש___ לקרוא אותו בלילה אחד.', 'מרתק / סיימתי', ['משעמם / סיימתי', 'מרתק / הפסקתי', 'קצר / לא הצלחתי']],
  ['במקום ___ ברגל, החלטנו ___ באוטובוס.', 'ללכת / לנסוע', ['לנסוע / ללכת', 'לרוץ / לרוץ', 'לשבת / לעמוד']],
  ['אם ___ מחר, ___ לים.', 'יהיה חם / נלך', ['היה חם / הלכנו', 'יהיה קר / נשחה', 'יירד שלג / נשתזף']],
  ['הילדים ___ בשקט, ___ התינוק ישן.', 'דיברו / כי', ['צעקו / כי', 'דיברו / למרות ש', 'רקדו / אבל']],
  ['___ שהשעון צלצל, אורי ___ מהמיטה.', 'ברגע / קפץ', ['לפני / קפץ', 'ברגע / המשיך לישון ולא זז', 'אחרי שנה / ירד']],
  ['הפרח ___ כי ___ השקו אותו.', 'נבל / לא', ['פרח / לא', 'נבל / כל יום', 'גדל / לא']],
  ['גם ___ וגם ___ הם פירות.', 'תפוח / בננה', ['גזר / בננה', 'תפוח / מלפפון', 'לחם / גבינה']],
  ['שירה ___ לכתוב את שיעורי הבית, ___ המורה לא כעסה.', 'שכחה / ובכל זאת', ['שכחה / ולכן', 'זכרה / ובכל זאת', 'כתבה / למרות ש']],
  ['___ חיכינו בתור שעה, ___ לא נכנסנו.', 'אף על פי ש / בסוף', ['מכיוון ש / בסוף', 'אף על פי ש / ולכן', 'כי / תמיד']],
  ['השמש ___ במזרח ו___ במערב.', 'זורחת / שוקעת', ['שוקעת / זורחת', 'זורחת / זורחת', 'נעלמת / יורדת']],
  ['אבא ___ את המכונית, ___ היא הייתה מלוכלכת.', 'רחץ / כי', ['לכלך / כי', 'רחץ / למרות ש', 'מכר / ולכן']],
  ['הצב הולך ___, ו___ רץ מהר.', 'לאט / הארנב', ['מהר / הארנב', 'לאט / החילזון', 'מהר / הצב']],
  ['לא ___ לחופשה ___ שסיימנו את כל העבודה.', 'יצאנו / עד', ['יצאנו / כי', 'נשארנו / עד', 'רצינו / כדי']],
  ['למרות שהמבחן היה ___, רוב התלמידים ___.', 'קשה / הצליחו', ['קל / הצליחו', 'קשה / נכשלו', 'קצר / לא כתבו']],
  ['שלשום היה יום ראשון, ___ היה יום ___.', 'אתמול / שני', ['מחר / שני', 'אתמול / שבת', 'היום / ראשון']],
  ['החתול ___ על העץ, ___ לא הצליח לרדת.', 'טיפס / אבל', ['טיפס / ולכן', 'ירד / אבל', 'ישן / כי']],
  ['הגלידה ___ מהר, ___ היה חם מאוד.', 'נמסה / כי', ['קפאה / כי', 'נמסה / אף על פי ש', 'התקררה / ולכן']],
  ['מיכל ___ את חברתה, ___ שהיא נעלבה.', 'ביקשה סליחה מ / אחרי', ['צחקה על / אחרי', 'ביקשה סליחה מ / לפני', 'שכחה את / כדי']],
  ['___ התאמנו הרבה, הלהקה ניגנה ___.', 'מכיוון ש / נהדר', ['מכיוון ש / נורא', 'אף על פי ש / נהדר', 'כדי ש / לא']],
  ['הוא לא ___ את הסוד לאף אחד, ___ ביקשו ממנו.', 'גילה / כי', ['גילה / אף על פי ש', 'שמר / כי', 'סיפר / כי']],
  ['בחורף ___ מעיל, ובקיץ ___ חולצה קצרה.', 'לובשים / לובשים', ['פושטים / לובשים', 'לובשים / פושטים', 'קונים / זורקים']],
  ['האגם היה ___ מאוד, ___ אסור היה לשחות בו.', 'עמוק / ולכן', ['רדוד / ולכן', 'עמוק / אבל', 'נקי / כי']],
  ['___ שסיים לאכול, רון ___ את הצלחת לכיור.', 'אחרי / החזיר', ['לפני / החזיר', 'אחרי / שבר', 'בזמן / אכל']],
  ['ליה ביקשה ליום ההולדת ______ צבעים ו______ גדולה, כי בזמן הפנוי היא אוהבת ______.', 'קופסת / מחברת ציור / לצייר', ['קופסת / מחברת ציור / לשחות', 'שקית / מגבת / לצייר', 'ערכת / כדור / לקרוא']],
  ['שירה אמרה: "______ שיחקתי בגינה, כי ______ ירד גשם."', 'היום / אתמול', ['אתמול / מחר', 'מחר / היום', 'שלשום / מחר']],
  ['הצלחתי לסיים את כל ______ אף על פי ש______.', 'הפאזל / חסרו בו כמה חלקים בהתחלה', ['העוגה / היא הייתה טעימה', 'השיעורים / היו לי מעט שיעורים', 'הספר / הוא היה קצר מאוד']],
  ['נגה לומדת לשחות ______ בבריכה ______ בים.', 'גם / וגם', ['רק / וגם', 'גם / ורק', 'רק / ורק']],
  ['דני ______ לחבר שלו את הכדור, אבל החבר ______ אותו ולא החזיר.', 'השאיל / איבד', ['השאיל / החזיר', 'לקח / נתן', 'מכר / שמר']],
  ['כשהגענו לתחנה, האוטובוס כבר ______, ולכן ______ לחכות לאוטובוס הבא.', 'נסע / נאלצנו', ['הגיע / נאלצנו', 'נסע / לא היינו צריכים', 'עמד / רצינו']],
  ['______ שתמר הייתה חולה, היא ______ לבית הספר.', 'מכיוון / לא הלכה', ['מכיוון / הלכה מוקדם', 'למרות / לא הלכה', 'כדי / הלכה']],
  ['הדייג ______ כל הבוקר, אך ______ לא דג אף דג.', 'ישב ליד המים / בסוף', ['ישן בבית / בסוף', 'ישב ליד המים / לכן', 'שחה בים / תמיד']],
  ['______ הייתה מיכל ______, היא הסבירה לכל הכיתה את התרגיל הקשה.', 'אף על פי ש / הצעירה בכיתה', ['מפני ש / חולה', 'כי / עייפה מאוד', 'בגלל ש / הנמוכה בכיתה']],
  ['במאפייה שני סוגי לחם: האחד ______ והשני ______, ולכן כל אחד מצא מה שאהב.', 'מתוק / מלוח', ['טרי / טרי', 'מתוק / מתוק', 'גדול / ענק']],
  ['______ ידעתי שהמשחק בוטל, ______ נשארתי בבית ______ לנסוע סתם.', 'אילו / הייתי / במקום', ['כי / הייתי / כדי', 'אילו / לא הייתי / במקום', 'אחרי ש / הלכתי / כדי']],
  ['המורה ______ להכניס טלפונים לכיתה, כי היא ______ שהם מפריעים ללמידה.', 'אוסרת / חושבת', ['מרשה / חושבת', 'אוסרת / שוכחת', 'מבקשת / לא יודעת']],
  ['יואב ______ לבוא לטיול, אבל ברגע האחרון ______ ונשאר בבית.', 'הבטיח / חזר בו', ['סירב / חזר בו', 'הבטיח / התעקש', 'שכח / נזכר']],
  ['השבוע ירד גשם ______ ימים ברציפות, ולכן הנחל ______ מים לראשונה מזה שנים.', 'שלושה / התמלא', ['שלושה / התייבש', 'אפס / התמלא', 'מעט / נשפך']],
  ['______ שהכלב נבח בקול רם, התינוק ______ להמשיך לישון.', 'למרות / הצליח', ['כיוון / הצליח', 'למרות / התעורר ולא הצליח', 'כדי / ניסה']],
  ['גיא חלם מגיל צעיר להיות טייס, ______ הוא ______ כל ספר על מטוסים שמצא.', 'ולכן / קרא', ['אבל / קרא', 'ולכן / זרק', 'כאילו / שכח']],
  ['השוק היה ______ ומלא אנשים, ולכן ______ לשמוע זה את זה.', 'סואן / התקשינו', ['שקט / התקשינו', 'סואן / הצלחנו בקלות', 'ריק / שמחנו']],
  ['המוכר היה ______ אלינו: הוא חייך, עזר ו______ בסבלנות על כל שאלה.', 'אדיב / ענה', ['גס / ענה', 'אדיב / צעק', 'עייף / סירב']],
  ['אחרי ה______ במשחק, השחקנים היו ______ וירדו מהמגרש בראש מורכן.', 'תבוסה / נוגים', ['תבוסה / עליזים', 'ניצחון / נוגים', 'הפסקה / רעבים']],
  ['הסל היה ______ בפירות עד הסוף, ו______ אפשר היה להכניס אליו עוד תפוח.', 'גדוש / לא', ['ריק / לא', 'גדוש / בקלות', 'קטן / תמיד']],
  ['דני ______ שהוא הכי מהיר בכיתה, אבל במרוץ הוא ______ במקום האחרון.', 'התרברב / הגיע', ['התרברב / ניצח', 'התבייש / ניצח', 'שתק / הגיע ראשון']],
  ['______ שהסכין הייתה ______, אבא הצליח לחתוך את הלחם הקשה.', 'אף על פי / קהה', ['מכיוון / קהה', 'אף על פי / חדה מאוד', 'כדי / חדשה']],
  ['הסבתא גרה לבד בבית רחוק ואף אחד לא ביקר אותה, ______ היא הייתה ______.', 'כלומר / גלמודה', ['כלומר / שמחה מאוד', 'אבל / גלמודה', 'כדי ש / עסוקה']],
  ['הקיץ היה חם ויבש וכמעט לא ירד גשם, ______ הייתה ______ קשה.', 'ולכן / בצורת', ['ולכן / שיטפון', 'אף על פי כן / בצורת', 'כלומר / שלג']],
  ['עידו שבר את הכוס ______, ______ הוא לא התכוון לשבור אותה.', 'בשוגג / כלומר', ['בכוונה / כלומר', 'בשוגג / ולכן', 'בזהירות / כי']],
  ['האוהל שהקמנו בטיול היה מבנה ______, ______ פירקנו אותו כבר למחרת.', 'ארעי / ולכן', ['קבוע / ולכן', 'ארעי / אבל', 'ענק / כי']],
  ['אחי ______ לקרוא, ______ אני מעדיפה לשחק בכדור.', 'אוהב / לעומת זאת', ['שונא / לעומת זאת', 'אוהב / ולכן', 'אוהב / כלומר']],
  ['דיברנו ב______ ______ לא להעיר את התינוק.', 'קול חרישי / כדי', ['קול רם / כדי', 'קול חרישי / למרות', 'צעקות / כדי']],
  ['אחרי יום הליכה ארוך, המשפחה מצאה ______ קטנה ללון בה, ______ לא נאלצה לישון בחוץ.', 'אכסניה / ולכן', ['אכסניה / אבל', 'מכונית / ולכן', 'בעיה / כי']],
  ['אחרי שהכלב האהוב שלהם הלך לאיבוד, היה בבית ______ גדול, ______ כולם היו עצובים מאוד.', 'יגון / כלומר', ['שמחה / כלומר', 'יגון / אבל', 'רעש / למרות ש']],
  ['רוני לא נח, ______ המשיך לעבוד עד שסיים הכול.', 'אלא', ['ולכן', 'כי', 'כדי']],
  ['היה לגלי ______ חזקה לפגוש את סבתא, ______ שלא ראתה אותה שנה שלמה.', 'כמיהה / מפני', ['כמיהה / למרות', 'עצלות / מפני', 'אדישות / כדי']],
  ['הנהר היה ______ אחרי הסערה, ______ אי אפשר היה לראות את הדגים.', 'דלוח / ולכן', ['צלול / ולכן', 'דלוח / אבל', 'ריק / כדי']],
  ['השחקן ______ מן ההתחלה, ______ הוא הפסיד במשחק.', 'התאמץ מאוד / ובכל זאת', ['התאמץ מאוד / ולכן', 'לא שיחק / ובכל זאת', 'ניצח / כלומר']],
]

// ---------- builders ----------
// fill-the-word format: A : B / C : ___
const AN_FILL: [string, string, string, string[], 1 | 2 | 3][] = [
  ['עמוד', 'ספר', 'אצבע', ['טבעת', 'כפפה', 'ציפורן'], 2],
  ['זאב', 'להקה', 'פרה', ['חלב', 'רפת', 'עגל'], 2],
  ['ענף', 'עץ', 'גלגל', ['כביש', 'נהג', 'הגה'], 2],
  ['כבשה', 'צמר', 'תרנגולת', ['תרנגול', 'לול', 'גרגר'], 2],
  ['מעיל', 'חורף', 'כפכפים', ['חול', 'ים', 'רגליים'], 2],
  ['עצלן', 'חרוץ', 'קמצן', ['כסף', 'ארנק', 'חוסך'], 3],
  ['נמלה', 'זעירה', 'פיל', ['אפור', 'חדק', 'ג׳ונגל'], 3],
  ['מחט', 'תופרת', 'מסור', ['עץ', 'שן', 'קרש'], 2],
  ['לחש', 'שקט', 'רעם', ['ברק', 'ענן', 'גשם'], 3],
  ['עגל', 'פרה', 'סייח', ['אורווה', 'פרסה', 'רעמה'], 2],
  ['שיר', 'משורר', 'פֶּסֶל', ['אבן', 'מוזיאון', 'כן'], 3],
  ['דקה', 'שעה', 'יום', ['לילה', 'שמש', 'חודש'], 3],
]
const AN_FILL_RIGHT = ['גוף', 'עדר', 'מכונית', 'ביצה', 'קיץ', 'נדיב', 'ענק', 'נגר', 'רעש', 'סוסה', 'פַּסָּל', 'שבוע']
const AN_EASY = new Set([0, 1, 2, 3, 6, 10, 16, 20, 22, 27])
function buildAnalogies(): GItem[] {
  const r = rng(11)
  return ANALOGIES.map(([pair, right, wrongs], i) =>
    pack(
      `an${i}`,
      'analogy',
      `<div class="g-big">${pair}</div>`,
      `${right[0]} : ${right[1]}`,
      wrongs.map((w) => `${w[0]} : ${w[1]}`),
      `קשר בין מילים: ${pair}`,
      r,
      AN_EASY.has(i) ? 1 : i >= 32 && ![38, 39, 41, 42, 46].includes(i) ? 3 : 2,
    ),
  )
}

function sentDiff(s: string, right: string): 1 | 2 | 3 {
  const blanks = right.split('/').length
  if (blanks >= 3 || /אף על פי|למרות|ובכל זאת|שלשום|אתמול|במקום|לא רק|כלומר|לעומת זאת|גלמודה|בצורת|ארעי|יגון|כמיהה|דלוח|אכסניה/.test(s + right)) return 3
  if (/גם \/ וגם|קודם|זורחת|הם פירות|לובשים/.test(s + right)) return 1
  return 2
}
function buildAnalogyFill(): GItem[] {
  const r = rng(12)
  return AN_FILL.map(([a, b, c, wr, d], i) =>
    pack(`af${i}`, 'analogy', `<div class="g-big">${a} : ${b}</div><div class="g-big">${c} : ______</div>`, AN_FILL_RIGHT[i], wr, `השלמת קשר: ${a} : ${b} / ${c} : ?`, r, d),
  )
}
function buildSentences(): GItem[] {
  const r = rng(22)
  return SENTENCES.map(([s, right, wrongs], i) =>
    pack(`se${i}`, 'sentence', `<div class="g-sent">${s}</div>`, right, wrongs, `השלמת משפט: ${s}`, r, sentDiff(s, right)),
  )
}

function nums(right: number, cands: number[]): string[] {
  const out: number[] = []
  for (const c of cands) if (c !== right && c > 0 && !out.includes(c)) out.push(c)
  let k = 1
  while (out.length < 3) {
    const c = right + k * (k % 2 ? 1 : -1) * 2
    if (c > 0 && c !== right && !out.includes(c)) out.push(c)
    k++
  }
  return out.slice(0, 3).map(String)
}

function buildWordProblems(): GItem[] {
  const r = rng(33)
  const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const names = ['נועה', 'איתי', 'מאיה', 'עומר', 'תמר', 'יואב', 'שירה', 'אלון', 'הילה', 'רועי']
  const fem = (k: number) => k % 2 === 0
  const items: GItem[] = []
  for (let i = 0; i < 40; i++) {
    const n = names[i % names.length]
    const f = fem(i % names.length)
    const g = (a: string, b: string) => (f ? a : b)
    const t = i % 8
    let q = ''
    let ans = 0
    let wrong: number[] = []
    if (t === 0) {
      const a = ri(11, 19), d = ri(3, 5), e = ri(4, 9)
      q = `${n} ${g('קראה', 'קרא')} ${a} עמודים בכל יום במשך ${d} ימים, ועוד ${e} עמודים ביום שאחריהם. כמה עמודים ${g('קראה', 'קרא')} בסך הכול?`
      ans = a * d + e; wrong = [a * d, a * (d + 1), a + d + e]
    } else if (t === 1) {
      const p = ri(3, 9), k = ri(3, 6), have = p * k + ri(5, 20)
      q = `ל${n} יש ${have} שקלים. ${g('היא קנתה', 'הוא קנה')} ${k} מחברות, כל אחת ב־${p} שקלים. כמה שקלים נשארו ${g('לה', 'לו')}?`
      ans = have - p * k; wrong = [have - p, p * k, have - p - k]
    } else if (t === 2) {
      const g = ri(3, 6), per = ri(4, 8), extra = ri(1, per - 1)
      q = `בכיתה ${g * per + extra} ילדים. רוצים לחלק אותם לקבוצות של ${per}. כמה קבוצות מלאות יהיו?`
      ans = g; wrong = [g + 1, g - 1, per]
    } else if (t === 3) {
      const x = ri(4, 12), m = ri(2, 4)
      q = `ל${n} יש ${x} גולות. ${g('לאח שלה', 'לאח שלו')} יש פי ${m} יותר. כמה גולות יש לשניהם יחד?`
      ans = x + x * m; wrong = [x * m, x + m, x * (m + 2)]
    } else if (t === 4) {
      const tens = ri(2, 8), ones = ri(1, 9)
      const num = tens * 10 + ones
      q = `חשבתי על מספר דו־ספרתי. ספרת העשרות שלו היא ${tens}, וסכום הספרות שלו הוא ${tens + ones}. מהו המספר?`
      ans = num; wrong = [ones * 10 + tens === num ? num + 10 : ones * 10 + tens, tens * 10 + ones + 1, (tens + 1) * 10 + ones - 1]
    } else if (t === 5) {
      const legsC = ri(2, 6), legsD = ri(2, 6)
      q = `בחצר יש ${legsC} כלבים ו־${legsD} תרנגולות. כמה רגליים יש לכולם יחד?`
      ans = legsC * 4 + legsD * 2; wrong = [(legsC + legsD) * 4, (legsC + legsD) * 2, legsC * 2 + legsD * 4]
    } else if (t === 6) {
      const start = ri(8, 10), dur = ri(2, 4), mins = [15, 30, 45][ri(0, 2)]
      q = `${n} ${g('יצאה', 'יצא')} לטיול בשעה ${start}:00. הטיול נמשך ${dur} שעות ו־${mins} דקות. באיזו שעה הסתיים הטיול?`
      const end = `${start + dur}:${mins}`
      items.push(pack(`wp${i}`, 'word', `<div class="g-sent">${q}</div>`, end,
        [`${start + dur + 1}:${mins}`, `${start + dur}:00`, `${start + dur - 1}:${mins}`], `בעיה מילולית: ${q}`, r, 2))
      continue
    } else {
      const price = ri(3, 8), k = ri(3, 6)
      q = `${k} עפרונות עולים ${price * k} שקלים. כמה יעלו ${k * 2} עפרונות כאלה?`
      ans = price * k * 2; wrong = [price * k + 2, price * 2, price * k + k]
    }
    items.push(pack(`wp${i}`, 'word', `<div class="g-sent">${q}</div>`, String(ans), nums(ans, wrong), `בעיה מילולית: ${q}`, r, t === 4 || t === 7 ? 3 : 2))
  }
  // extras: division into groups, unit ratio, missing number, digit riddles
  const extras: [string, number, number[], 1 | 2 | 3][] = []
  for (let i = 0; i < 6; i++) {
    const per = ri(2, 4), people = ri(5, 9)
    extras.push([`כל אחד מהילדים במסיבה קיבל ${per} בלונים. בסך הכול חילקו ${per * people} בלונים. כמה ילדים היו במסיבה?`, people, [people - 1, per * people - per, people * 2], 1])
    const rows = ri(12, 19), seats = ri(11, 13)
    extras.push([`בגינה ${rows} ערוגות, ובכל ערוגה ${seats} שתילי עגבניות. כמה שתילים יש בגינה?`, rows * seats, [rows + seats, rows * 10, rows * seats - 10], 2])
    const boxes = ri(4, 6), per2 = ri(5, 9), sold = ri(2, 3)
    extras.push([`הספרנית סידרה ${boxes * per2} ספרים על ${boxes} מדפים, אותו מספר ספרים בכל מדף. הילדים לקחו הביתה את כל הספרים של ${sold} מדפים. כמה ספרים עדיין על המדפים?`, per2 * (boxes - sold), [per2 * sold, per2, boxes * per2 - sold], 3])
    const n = ri(10, 20), m = ri(3, 6)
    extras.push([`ברז ממלא ${n} ליטרים בדקה אחת. כמה דקות ייקח לו למלא אמבטיה של ${n * m} ליטרים?`, m, [m + 1, m * 2, n], 3])
    const a = ri(3, 6), b = ri(4, 8), c = ri(5, 12)
    if (a * b > c) extras.push([`השלימי את המספר בריבוע, כך שהתרגיל יהיה נכון: <span dir="ltr">${a} × ${b} = ${c} + □</span>`, a * b - c, [a * b, a * b + c, a + b], 2])
  }
  extras
    .filter((e) => e[1] > 0)
    .forEach(([q, ans, w, d], k) => items.push(pack(`wx${k}`, 'word', `<div class="g-sent">${q}</div>`, String(ans), nums(ans, w), `בעיה מילולית: ${q}`, r, d)))
  // top-of-range: unit rate then scale, part of whole, ages, multi-step
  for (let i = 0; i < 8; i++) {
    const unit = ri(3, 7), k1 = ri(3, 5), k2 = ri(6, 9)
    const q1 = `המחיר של ${k1} מחברות הוא ${unit * k1} שקלים. מה המחיר של ${k2} מחברות כאלה?`
    items.push(pack(`wh${i}a`, 'word', `<div class="g-sent">${q1}</div>`, String(unit * k2), nums(unit * k2, [unit * k1 + k2, unit * (k2 - 1), unit * k1 * 2]), `בעיה מילולית: ${q1}`, r, 3))
    const g = ri(2, 4), tot = g * ri(3, 6), part = tot / g
    const q2 = `בסל ${tot} פירות. ${part} מהם תפוחים והשאר אגסים. כמה אגסים יותר מתפוחים יש בסל?`
    items.push(pack(`wh${i}b`, 'word', `<div class="g-sent">${q2}</div>`, String(tot - 2 * part), nums(tot - 2 * part, [tot - part, part, tot - part + 1]), `בעיה מילולית: ${q2}`, r, 3))
    const kid = ri(6, 9), dad = kid * ri(4, 5), yrs = ri(2, 5)
    const q3 = `היום אבא בן ${dad} ונועם בן ${kid}. בעוד ${yrs} שנים, בן כמה יהיה אבא יותר מנועם?`
    items.push(pack(`wh${i}c`, 'word', `<div class="g-sent">${q3}</div>`, String(dad - kid), nums(dad - kid, [dad - kid + yrs, dad - kid - yrs, dad + yrs - kid + yrs]), `בעיה מילולית: ${q3}`, r, 3))
  }
  // logic / trap problems (relations chains, slipping climber)
  ;[[13, 5, 2], [15, 4, 1], [16, 6, 3], [14, 5, 3], [17, 6, 2], [19, 7, 4]].forEach(([depth, up, down], k) => {
    let h = 0, n = 0
    while (true) { n++; h += up; if (h >= depth) break; h -= down }
    const q = `סנאי רוצה להגיע לאגוז בראש עמוד שגובהו ${depth} מטרים. בכל דקה הוא מטפס ${up} מטרים, ואז נח ומחליק ${down === 1 ? 'מטר אחד' : down + ' מטרים'} למטה (אם עוד לא הגיע לאגוז). בסוף איזו דקה (ראשונה, שנייה, שלישית...) הוא יגיע לאגוז?`
    items.push(pack(`wt${k}`, 'word', `<div class="g-sent">${q}</div>`, String(n), nums(n, [Math.ceil(depth / (up - down)), n + 1, Math.ceil(depth / up)]), `בעיית היגיון: ${q}`, r, 3))
  })
  ;[[30, 4, 6], [25, 3, 7], [40, 8, 5], [35, 6, 2]].forEach(([c, a, b], k) => {
    const mid = c - b, top = mid + a
    const q = `שלושה מגדלי קוביות: הצהוב, הירוק והאדום. הצהוב גבוה מהירוק ב־${a} קוביות. הירוק נמוך מהאדום ב־${b} קוביות. באדום יש ${c} קוביות. כמה קוביות יש בצהוב?`
    items.push(pack(`wr${k}`, 'word', `<div class="g-sent">${q}</div>`, String(top), nums(top, [c + a + b, c - a - b, c + a - b + 2 * b]), `בעיית היגיון: ${q}`, r, 3))
  })
  // digit riddles (odd, units greater by d)
  ;[[12, 40, 'odd'], [18, 50, 'even'], [24, 50, 'even'], [20, 50, 'even'], [16, 30, 'odd'], [28, 50, 'even'], [30, 60, 'even'], [36, 50, 'odd']].forEach(([prod, lo, par], k) => {
    // two-digit number: product of digits, greater than lo, odd/even – keep only clue sets with exactly one answer
    const sols = [...Array(90).keys()].map((x) => x + 10).filter((n) => Math.floor(n / 10) * (n % 10) === prod && n > (lo as number) && (n % 2 === 1) === (par === 'odd'))
    if (sols.length !== 1) return
    const num = sols[0]
    const q = `אני מספר בן 2 ספרות, ${par === 'odd' ? 'אי־זוגי' : 'זוגי'}, וגדול מ־${lo}. כשכופלים את שתי הספרות שלי מקבלים ${prod}. מי אני?`
    items.push(pack(`wd${k}`, 'word', `<div class="g-sent">${q}</div>`, String(num), nums(num, [(num % 10) * 10 + Math.floor(num / 10), num + 2, num - 9]), `חידת ספרות: ${q}`, r, 3))
  })
  return items
}

// ---------- 4. Number in shape (SVG triangles) ----------
function triSvg(c: (number | string)[], mid: number | string): string {
  const t = (s: number | string, x: number, y: number, big = false) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${big ? 22 : 18}" font-weight="700" fill="${s === '?' ? '#e5533d' : '#223'}">${s}</text>`
  return `<svg viewBox="0 0 120 110" width="110" height="100" class="g-svg"><polygon points="60,8 112,100 8,100" fill="#eef6ff" stroke="#5aa9f7" stroke-width="3"/>${t(c[0], 60, 30)}${t(c[1], 100, 94)}${t(c[2], 20, 94)}${t(mid, 60, 76, true)}</svg>`
}

function buildNumShapes(): GItem[] {
  const r = rng(44)
  const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const rules: [string, (a: number, b: number, c: number) => number][] = [
    ['sum', (a, b, c) => a + b + c],
    ['prod', (a, b, c) => a * b * c],
    ['abminusc', (a, b, c) => a * b - c],
    ['abplusc', (a, b, c) => (a + b) * c],
    ['topdouble', (a, b, c) => a * 2 + b + c],
    ['bcminusa', (a, b, c) => b + c - a],
  ]
  const items: GItem[] = []
  for (let i = 0; i < 36; i++) {
    const [rname, f] = rules[i % rules.length]
    const nd: 1 | 2 | 3 = rname === 'sum' ? 1 : rname === 'prod' || rname === 'bcminusa' ? 2 : 3
    const triples: number[][] = []
    while (triples.length < 3) {
      const tr = [ri(1, 6), ri(1, 6), ri(1, 6)]
      if (f(tr[0], tr[1], tr[2]) > 0) triples.push(tr)
    }
    const ans = f(triples[2][0], triples[2][1], triples[2][2])
    const [a, b, c] = triples[2]
    const cands = [a + b + c, a * b * c, a * b + c, ans + 1, ans - 2, ans + 3]
    const stem = `<div class="g-row" dir="ltr">${triSvg(triples[0], f(triples[0][0], triples[0][1], triples[0][2]))}${triSvg(triples[1], f(triples[1][0], triples[1][1], triples[1][2]))}${triSvg(triples[2], '?')}</div>`
    items.push(pack(`ns${i}`, 'numshape', stem, String(ans), nums(ans, cands), `מספר חסר במשולשים (תרגיל ${i + 1})`, r, nd))
  }
  // circles: two numbers on top, one below
  const circ = (a: number | string, b: number | string, c: number | string) =>
    `<svg viewBox="0 0 100 100" width="96" height="96" class="g-svg"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#223" stroke-width="2.5"/><line x1="6" y1="50" x2="94" y2="50" stroke="#223" stroke-width="2"/><line x1="50" y1="4" x2="50" y2="50" stroke="#223" stroke-width="2"/>${[[a, 28, 36], [b, 72, 36], [c, 50, 80]].map(([v, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" font-weight="700" fill="${v === '?' ? '#e5533d' : '#223'}">${v}</text>`).join('')}</svg>`
  const crules: ((a: number, b: number) => number)[] = [(a, b) => a + b, (a, b) => a + b + 1, (a, b) => a * b, (a, b) => a * b - 1, (a, b) => (a + b) * 2, (a, b) => a * 2 + b]
  for (let i = 0; i < 18; i++) {
    const f = crules[i % crules.length]
    let tr = [0, 1, 2].map(() => [ri(2, 9), ri(1, 6)])
    if (i === 3) tr = [[3, 4], [5, 2], [9, 2]] // fix: old examples also fit "a − b" (answer 7 not offered)
    const ans = f(tr[2][0], tr[2][1])
    const [a, b] = tr[2]
    const stem = `<div class="g-row" dir="ltr">${circ(tr[0][0], tr[0][1], f(tr[0][0], tr[0][1]))}${circ(tr[1][0], tr[1][1], f(tr[1][0], tr[1][1]))}${circ(a, b, '?')}</div>`
    items.push(pack(`nc${i}`, 'numshape', stem, String(ans), nums(ans, [a + b, a * b, a + b + 1, ans + 2]), `מספר חסר בעיגולים (תרגיל ${i + 1})`, r, ([1, 2, 2, 3, 3, 3] as const)[i % 6]))
  }
  // arrow chains: left <- [center] -> right, same multipliers in both rows
  for (let i = 0; i < 12; i++) {
    const m1 = ri(2, 5), m2 = ri(2, 4) + (i % 2)
    const c1 = ri(2, 5), c2 = ri(2, 6)
    const row = (c: number, l: number | string, rr: number | string) =>
      `<div class="g-chain" dir="ltr"><span class="g-node">${l}</span><span>⟵</span><span class="g-box">${c}</span><span>⟶</span><span class="g-node">${rr}</span></div>`
    const ans = c2 * m1
    const stem = `<div>${row(c1, c1 * m1, c1 * m2)}${row(c2, '?', c2 * m2)}</div>`
    items.push(pack(`na${i}`, 'numshape', stem, String(ans), nums(ans, [c2 * m2, c2 + m1, ans * 2, ans + c2]), `שרשרת חצים עם מספר חסר (תרגיל ${i + 1})`, r, 3))
  }
  // number pyramids: each brick = sum of the two bricks below it
  const pyr = (b: (number | string)[], m: (number | string)[], t: number | string) => {
    const br = (v: number | string) => `<span class="g-brick${v === '?' ? ' q' : ''}">${v}</span>`
    return `<div class="g-pyr" dir="ltr"><div>${br(t)}</div><div>${m.map(br).join('')}</div><div>${b.map(br).join('')}</div></div>`
  }
  for (let i = 0; i < 12; i++) {
    const mk = () => { const b = [ri(2, 15), ri(2, 15), ri(2, 15)]; const m = [b[0] + b[1], b[1] + b[2]]; return { b, m, t: m[0] + m[1] } }
    const ex = mk(), q = mk()
    let stem: string, ans: number, cands: number[]
    if (i < 6) {
      ans = q.t
      stem = pyr(q.b, q.m, '?'); cands = [q.b[0] + q.b[1] + q.b[2], q.m[0], ans + 10, ans - 1]
      if (i >= 3) { stem = pyr(q.b, ['?', q.m[1]].map((v, k) => (k === 0 ? '?' : v)), q.t); ans = q.m[0]; cands = [q.t + q.m[1], q.b[0] * q.b[1], ans + 1, q.m[1]] }
    } else {
      ans = q.b[0]
      stem = pyr(['?', q.b[1], q.b[2]], q.m, q.t); cands = [q.m[0] + q.b[1], q.b[1], ans + 2, q.m[0]]
    }
    items.push(pack(`np${i}`, 'numshape', `<div class="g-row">${pyr(ex.b, ex.m, ex.t)}<span class="g-gap"></span>${stem}</div>`, String(ans), nums(ans, cands), `פירמידת מספרים (תרגיל ${i + 1})`, r, i < 3 ? 1 : i < 6 ? 2 : 3))
  }
  return items
}

// ---------- 5. Figural (SVG) ----------
const COLORS = ['#5aa9f7', '#f59e0b', '#22a06b', '#e5533d']
function shapeSvg(kind: number, opts: { size?: number; fill?: string; rot?: number; dots?: number; box?: number } = {}): string {
  const box = opts.box ?? 64
  const s = opts.size ?? 22
  const c = box / 2
  const fill = opts.fill ?? '#5aa9f7'
  const rot = opts.rot ?? 0
  let body = ''
  if (kind === 0) body = `<circle cx="${c}" cy="${c}" r="${s}" fill="${fill}" stroke="#223" stroke-width="2"/>`
  else if (kind === 1) body = `<rect x="${c - s}" y="${c - s}" width="${2 * s}" height="${2 * s}" fill="${fill}" stroke="#223" stroke-width="2"/>`
  else if (kind === 2) body = `<polygon points="${c},${c - s} ${c + s},${c + s} ${c - s},${c + s}" fill="${fill}" stroke="#223" stroke-width="2"/>`
  else if (kind === 3) body = `<polygon points="${c},${c - s} ${c + s},${c} ${c},${c + s} ${c - s},${c}" fill="${fill}" stroke="#223" stroke-width="2"/>`
  else body = `<path d="M${c - s} ${c} L${c + s * 0.4} ${c} L${c + s * 0.4} ${c - s * 0.6} L${c + s} ${c} L${c + s * 0.4} ${c + s * 0.6} L${c + s * 0.4} ${c} Z" fill="${fill}" stroke="#223" stroke-width="3" stroke-linejoin="round"/>`
  let dots = ''
  for (let i = 0; i < (opts.dots ?? 0); i++) {
    dots += `<circle cx="${10 + (i % 4) * 14}" cy="${box - 8 - Math.floor(i / 4) * 12}" r="4" fill="#223"/>`
  }
  return `<svg viewBox="0 0 ${box} ${box}" width="${box}" height="${box}" class="g-svg"><g transform="rotate(${rot} ${c} ${c})">${body}</g>${dots}</svg>`
}
const Q_BOX = `<svg viewBox="0 0 64 64" width="64" height="64" class="g-svg"><rect x="4" y="4" width="56" height="56" rx="8" fill="#fff" stroke="#e5533d" stroke-dasharray="5 4" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-size="28" font-weight="700" fill="#e5533d">?</text></svg>`

function buildFigural(): GItem[] {
  const r = rng(55)
  const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const items: GItem[] = []
  for (let i = 0; i < 36; i++) {
    const kind = i % 4
    if (kind === 0) {
      // rotation series
      const step = [45, 90][ri(0, 1)]
      const start = ri(0, 3) * 45
      const seq = [0, 1, 2, 3].map((k) => shapeSvg(4, { rot: start + step * k, fill: COLORS[i % 4] }))
      const right = shapeSvg(4, { rot: start + step * 4, fill: COLORS[i % 4] })
      const wrongs = [step * 4 + 180, step * 3, step * 4 + 90].map((d) => shapeSvg(4, { rot: start + (d % 360 === (step * 4) % 360 ? d + 45 : d), fill: COLORS[i % 4] }))
      items.push(pack(`fg${i}`, 'figural', `<div class="g-row" dir="ltr">${seq.join('')}${Q_BOX}</div>`, right, wrongs, `סדרת חצים מסתובבים (תרגיל ${i + 1})`, r, step === 45 ? 3 : 2))
    } else if (kind === 1) {
      // growing dots
      const sh = ri(0, 3), a = ri(1, 2), d = ri(1, 2)
      const seq = [0, 1, 2].map((k) => shapeSvg(sh, { dots: a + d * k, size: 16 }))
      const n = a + d * 3
      const right = shapeSvg(sh, { dots: n, size: 16 })
      const wrongs = [shapeSvg(sh, { dots: n - 1, size: 16 }), shapeSvg(sh, { dots: n + 1, size: 16 }), shapeSvg((sh + 1) % 4, { dots: n, size: 16 })]
      items.push(pack(`fg${i}`, 'figural', `<div class="g-row" dir="ltr">${seq.join('')}${Q_BOX}</div>`, right, wrongs, `סדרת צורות עם נקודות (תרגיל ${i + 1})`, r, 1))
    } else if (kind === 2) {
      // size + shape cycle: small, medium, big then next shape
      const s1 = ri(0, 3), s2 = (s1 + 1 + ri(0, 2)) % 4
      const sizes = [10, 17, 24]
      const seq = [shapeSvg(s1, { size: sizes[0] }), shapeSvg(s1, { size: sizes[1] }), shapeSvg(s1, { size: sizes[2] }), shapeSvg(s2, { size: sizes[0] })]
      const right = shapeSvg(s2, { size: sizes[1] })
      const wrongs = [shapeSvg(s2, { size: sizes[2] }), shapeSvg(s1, { size: sizes[1] }), shapeSvg(s2, { size: sizes[0] })]
      void right; void wrongs; void seq // dropped: too easy
    } else {
      // 3x3 matrix: rows = shape, cols = color
      const shapes = shuffleWith([0, 1, 2, 3], r).slice(0, 3)
      const cols = shuffleWith(COLORS, r).slice(0, 3)
      let grid = ''
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 3; col++)
          grid += row === 2 && col === 2 ? Q_BOX : shapeSvg(shapes[row], { fill: cols[col], size: 18 })
      const right = shapeSvg(shapes[2], { fill: cols[2], size: 18 })
      const wrongs = [shapeSvg(shapes[2], { fill: cols[0], size: 18 }), shapeSvg(shapes[1], { fill: cols[2], size: 18 }), shapeSvg(shapes[0], { fill: cols[1], size: 18 })]
      items.push(pack(`fg${i}`, 'figural', `<div class="g-matrix" dir="ltr">${grid}</div>`, right, wrongs, `טבלת צורות 3×3 (תרגיל ${i + 1})`, r, 2))
    }
  }
  // polygon sides +1
  const poly = (n: number, fill = '#fff') => {
    if (n < 3) return `<svg viewBox="0 0 64 64" width="64" height="64" class="g-svg"><circle cx="32" cy="32" r="24" fill="${fill}" stroke="#223" stroke-width="2.5"/></svg>`
    const pts = [...Array(n)].map((_, k) => {
      const a = -Math.PI / 2 + (2 * Math.PI * k) / n
      return `${(32 + 24 * Math.cos(a)).toFixed(1)},${(32 + 24 * Math.sin(a)).toFixed(1)}`
    })
    return `<svg viewBox="0 0 64 64" width="64" height="64" class="g-svg"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="#223" stroke-width="2.5"/></svg>`
  }
  for (let i = 0; i < 8; i++) {
    const start = 3 + (i % 3), step = i < 5 ? 1 : 2
    const seq = [0, 1, 2, 3].map((k) => poly(start + step * k, COLORS[i % 4] + '33'))
    const n = start + step * 4
    const fill = COLORS[i % 4] + '33'
    items.push(pack(`fp${i}`, 'figural', `<div class="g-row" dir="ltr">${seq.join('')}${Q_BOX}</div>`, poly(n, fill), [poly(n - 1, fill), poly(n + 1, fill), poly(2, fill)], `סדרת מצולעים (תרגיל ${i + 1})`, r, step === 1 ? 1 : 2))
  }
  // 3 rows, rule restarts every row
  const dotsBox = (n: number) => {
    let d = ''
    for (let k = 0; k < n; k++) d += `<circle cx="${14 + (k % 3) * 18}" cy="${16 + Math.floor(k / 3) * 18}" r="5" fill="#223"/>`
    return `<svg viewBox="0 0 64 64" width="64" height="64" class="g-svg"><rect x="3" y="3" width="58" height="58" rx="6" fill="#fff" stroke="#223" stroke-width="2"/>${d}</svg>`
  }
  for (let i = 0; i < 8; i++) {
    const step = 1 + (i % 2)
    const starts = [ri(1, 2), ri(1, 3), ri(1, 3)]
    let grid = ''
    starts.forEach((st, row) => [0, 1, 2].forEach((col) => (grid += row === 2 && col === 2 ? Q_BOX : dotsBox(st + step * col))))
    const n = starts[2] + step * 2
    items.push(pack(`fr${i}`, 'figural', `<div class="g-matrix" dir="ltr">${grid}</div>`, dotsBox(n), [dotsBox(n - 1), dotsBox(n + 1), dotsBox(starts[2])], `שלוש שורות של נקודות (תרגיל ${i + 1})`, r, step === 1 ? 1 : 2))
  }
  // carpet with a missing piece: multi-band ornamental rugs
  const PALS = [['#222', '#9a9a9a', '#e6e6e6'], ['#7a1f2b', '#d9a441', '#f4ead5'], ['#1f3b73', '#5aa9f7', '#eaf2fb'], ['#1e5b3a', '#9bc53d', '#eef5e0']]
  const motif = (m: number, row: number, col: number, x: number, y: number, S: number, P: string[]) => {
    const [D, M, L] = P
    const h = S / 2
    switch (m) {
      case 0: // checker of diamonds
        return `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${(row + col) % 2 ? D : L}"/><polygon points="${x + h},${y + 2} ${x + S - 2},${y + h} ${x + h},${y + S - 2} ${x + 2},${y + h}" fill="${(row + col) % 2 ? M : D}"/>`
      case 1: // zigzag triangles alternating direction
        return `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${L}"/>` + (col % 2 === row % 2 ? `<polygon points="${x},${y + S} ${x + h},${y} ${x + S},${y + S}" fill="${D}"/>` : `<polygon points="${x},${y} ${x + S},${y} ${x + h},${y + S}" fill="${M}"/>`)
      case 2: // stripes band
        return `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${L}"/>` + [0, 1, 2, 3].map((k) => `<rect x="${x}" y="${y + (k * S) / 4}" width="${S}" height="${S / 8}" fill="${(k + col) % 2 ? D : M}"/>`).join('')
      case 3: // quarter circles (eye)
        return `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${M}"/><path d="M${x + ((col % 2) ? S : 0)} ${y + ((row % 2) ? S : 0)} m0 0 A${S} ${S} 0 0 ${((col + row) % 2) ? 1 : 0} ${x + ((col % 2) ? 0 : S)} ${y + ((row % 2) ? S : 0)}" fill="${D}" stroke="${D}"/>`
      default: // half-diagonal split with dot
        return `<polygon points="${x},${y} ${x + S},${y} ${(col + row) % 2 ? `${x + S},${y + S}` : `${x},${y + S}`}" fill="${D}"/><polygon points="${(col + row) % 2 ? `${x},${y} ${x},${y + S} ${x + S},${y + S}` : `${x + S},${y} ${x + S},${y + S} ${x},${y + S}`}" fill="${L}"/><circle cx="${x + h}" cy="${y + h}" r="${S / 7}" fill="${M}"/>`
    }
  }
  for (let i = 0; i < 26; i++) {
    const P = PALS[i % PALS.length]
    const bands = [i % 5, (i + 2) % 5, (i + 1) % 5, (i + 4) % 5].slice(0, 2 + (i % 3)) // 2-4 different bands
    const rowsPerBand = i % 2 ? 2 : 3
    const R = Math.min(8, bands.length * rowsPerBand), C = 9, S = 22
    const cellAt = (row: number, col: number, x: number, y: number, swap = false) => {
      const band = bands[Math.floor(((row % R) + R) % R / rowsPerBand) % bands.length]
      const pal = swap ? [P[1], P[0], P[2]] : P
      return motif(band, row, col, x, y, S, pal)
    }
    const pr = 2 // piece 2x2 cells
    const mr = ri(0, R - pr), mc = ri(1, C - pr - 1)
    let svg = `<svg viewBox="0 0 ${C * S} ${R * S}" width="${C * S}" height="${R * S}" class="g-svg carpet"><rect width="${C * S}" height="${R * S}" fill="${P[2]}"/>`
    for (let row = 0; row < R; row++) for (let col = 0; col < C; col++) svg += cellAt(row, col, col * S, row * S)
    svg += `<rect x="${mc * S}" y="${mr * S}" width="${pr * S}" height="${pr * S}" fill="#fff" stroke="#222" stroke-width="1.5"/><text x="${mc * S + S}" y="${mr * S + S + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#e5533d">?</text></svg>`
    const piece = (dr: number, dc: number, swap = false, mirror = false) => {
      let p = `<svg viewBox="0 0 ${pr * S} ${pr * S}" width="${pr * S + 20}" height="${pr * S + 20}" class="g-svg"><g${mirror ? ` transform="translate(${pr * S} 0) scale(-1 1)"` : ''}>`
      for (let a = 0; a < pr; a++) for (let b = 0; b < pr; b++) p += cellAt(mr + a + dr, mc + b + dc, b * S, a * S, swap)
      return p + `</g><rect x="0" y="0" width="${pr * S}" height="${pr * S}" fill="none" stroke="#222" stroke-width="1"/></svg>`
    }
    const right = piece(0, 0)
    const cands = [piece(0, 1), piece(0, 0, false, true), piece(0, 0, true), piece(1, 0), piece(0, -1), piece(-1, 0), piece(1, 1)].filter((x) => x !== right)
    const uniq = [...new Set(cands)].slice(0, 3)
    const d: 1 | 2 | 3 = bands.length >= 4 ? 3 : bands.length === 3 ? 3 : 2
    if (uniq.length === 3) items.push(pack(`fc${i}`, 'figural', `<div class="g-row">${svg}</div>`, right, uniq, `שטיח שחסרה בו חתיכה (תרגיל ${i + 1})`, r, d))
  }
  // three rules at once: filled quarters grow clockwise, outer dot alternates up/down, center alternates light/dark
  const qc = (filled: number, dotUp: boolean, darkCenter: boolean, col: string) => {
    const seg = (k: number) => {
      const a0 = -90 + 90 * k, a1 = a0 + 90
      const p = (a: number) => `${(32 + 22 * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(32 + 22 * Math.sin((a * Math.PI) / 180)).toFixed(1)}`
      return `<path d="M32 32 L${p(a0)} A22 22 0 0 1 ${p(a1)} Z" fill="${k < filled ? col : '#fff'}" stroke="#222" stroke-width="1.5"/>`
    }
    return `<svg viewBox="0 0 64 64" width="64" height="64" class="g-svg">${[0, 1, 2, 3].map(seg).join('')}<circle cx="32" cy="32" r="6" fill="${darkCenter ? '#222' : '#fff'}" stroke="#222" stroke-width="1.5"/><circle cx="58" cy="${dotUp ? 6 : 58}" r="4" fill="#222"/></svg>`
  }
  for (let i = 0; i < 10; i++) {
    const col = COLORS[i % 4], up0 = i % 2 === 0, dk0 = i % 3 === 0
    const start = i % 2 // 0 or 1 quarters at start
    const seq = [0, 1, 2].map((k) => qc(start + k, k % 2 === 0 ? up0 : !up0, k % 2 === 0 ? dk0 : !dk0, col))
    const f = start + 3, up = !up0, dk = !dk0 // step 3 is odd
    const right = qc(Math.min(4, f), up, dk, col)
    const wrongs = [qc(Math.min(4, f) - 1, up, dk, col), qc(Math.min(4, f), !up, dk, col), qc(Math.min(4, f), up, !dk, col)]
    items.push(pack(`fq${i}`, 'figural', `<div class="g-row" dir="ltr">${seq.join('')}${Q_BOX}</div>`, right, wrongs, `סדרה עם שלושה כללים (תרגיל ${i + 1})`, r, 3))
  }
  // harder rows: two rules at once (arrow turns AND dots grow)
  for (let i = 0; i < 10; i++) {
    const step = [45, 90, 135][i % 3], start = ri(0, 7) * 45, d0 = ri(0, 1), dd = 1 + (i % 2)
    const fill = COLORS[i % 4]
    const seq = [0, 1, 2, 3].map((k) => shapeSvg(4, { rot: start + step * k, fill, dots: d0 + dd * k, size: 13 }))
    const rot4 = start + step * 4, n = d0 + dd * 4
    const right = shapeSvg(4, { rot: rot4, fill, dots: n, size: 13 })
    const wrongs = [shapeSvg(4, { rot: rot4, fill, dots: n - 1, size: 13 }), shapeSvg(4, { rot: rot4 + 90, fill, dots: n, size: 13 }), shapeSvg(4, { rot: rot4 + 180, fill, dots: n + 1, size: 13 })]
    items.push(pack(`fx${i}`, 'figural', `<div class="g-row" dir="ltr">${seq.join('')}${Q_BOX}</div>`, right, wrongs, `סדרה עם שני כללים: כיוון ונקודות (תרגיל ${i + 1})`, r, 3))
  }
  // harder 3-row: frame type per row; inner small square moves corner per column
  const frameBox = (frame: number, pos: number, inner: number) => {
    const corners = [[14, 14], [50, 14], [50, 50], [14, 50]]
    const [cx, cy] = corners[pos % 4]
    const fr = frame === 0 ? `<line x1="4" y1="4" x2="60" y2="60" stroke="#222" stroke-width="2"/>` : frame === 1 ? `<line x1="60" y1="4" x2="4" y2="60" stroke="#222" stroke-width="2"/>` : `<line x1="32" y1="4" x2="32" y2="60" stroke="#222" stroke-width="2"/>`
    const inn = inner === 0 ? `<rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" fill="#fff" stroke="#222" stroke-width="2"/>` : `<circle cx="${cx}" cy="${cy}" r="6" fill="#222"/>`
    return `<svg viewBox="0 0 64 64" width="64" height="64" class="g-svg"><rect x="3" y="3" width="58" height="58" fill="#fff" stroke="#222" stroke-width="2"/><rect x="18" y="18" width="28" height="28" fill="none" stroke="#222" stroke-width="2"/>${fr}${inn}</svg>`
  }
  for (let i = 0; i < 10; i++) {
    const frames = shuffleWith([0, 1, 2], r)
    const inner = i % 2
    const p0 = [ri(0, 3), ri(0, 3), ri(0, 3)]
    const mv = i % 3 === 2 ? 2 : 1
    let grid = ''
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) grid += row === 2 && col === 2 ? Q_BOX : frameBox(frames[row], p0[row] + mv * col, inner)
    const pos = p0[2] + mv * 2
    const right = frameBox(frames[2], pos, inner)
    const wrongs = [frameBox(frames[2], pos + 1, inner), frameBox(frames[1], pos, inner), frameBox(frames[2], pos, 1 - inner)]
    items.push(pack(`fy${i}`, 'figural', `<div class="g-matrix" dir="ltr">${grid}</div>`, right, wrongs, `שלוש שורות: מסגרת ומיקום (תרגיל ${i + 1})`, r, 3))
  }
  // latin squares: each shape (and colour) once in every row and column
  for (let i = 0; i < 10; i++) {
    const sh = shuffleWith([0, 1, 2, 3], r).slice(0, 3)
    const cl = shuffleWith(COLORS, r).slice(0, 3)
    const two = i >= 5
    const cs = ri(1, 2) // colour shift differs from shape shift so pairs don't repeat
    const cell = (row: number, col: number) => shapeSvg(sh[(row + col) % 3], { fill: two ? cl[(row * cs + col * (3 - cs) + 1) % 3] : cl[0], size: 18 })
    const qr = ri(1, 2), qc = ri(0, 2)
    let grid = ''
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) grid += row === qr && col === qc ? Q_BOX : cell(row, col)
    const rs = (qr + qc) % 3, rc = (qr * cs + qc * (3 - cs) + 1) % 3
    const right = cell(qr, qc)
    const f = (k: number, c: number) => shapeSvg(sh[k], { fill: two ? cl[c] : cl[0], size: 18 })
    const wrongs = two
      ? [f((rs + 1) % 3, rc), f(rs, (rc + 1) % 3), f((rs + 2) % 3, (rc + 2) % 3)]
      : [f((rs + 1) % 3, 0), f((rs + 2) % 3, 0), shapeSvg(sh[rs], { fill: cl[1], size: 18 })]
    items.push(pack(`fl${i}`, 'figural', `<div class="g-matrix" dir="ltr">${grid}</div>`, right, wrongs, `טבלה: כל צורה פעם אחת בכל שורה (תרגיל ${i + 1})`, r, two ? 3 : 2))
  }
  return items
}

// ================= Bank expansion v2 (new stable ids: aa, sb, nq, ng, wn) =================
const AN2: [string, [string, string], [string, string][], 1 | 2 | 3, string][] = [
  ['מברשת שיניים : שיניים', ['מסרק', 'שיער'], [['כרית', 'מיטה'], ['מגבת', 'מקלחת'], ['סבון', 'מים']], 1, 'tool'],
  ['דבורה : כוורת', ['ארנבת', 'מחילה'], [['פרה', 'חלב'], ['ציפור', 'כנף'], ['דג', 'סנפיר']], 1, 'place'],
  ['עלה : עץ', ['נוצה', 'ציפור'], [['פרח', 'אגרטל'], ['שורש', 'אדמה'], ['פרי', 'סל']], 1, 'part'],
  ['יום : לילה', ['אור', 'חושך'], [['בוקר', 'צהריים'], ['שמש', 'חום'], ['ירח', 'כוכב']], 1, 'opp'],
  ['אופה : מאפייה', ['רופא', 'מרפאה'], [['נהג', 'הגה'], ['מורה', 'תלמיד'], ['צייר', 'צבע']], 1, 'worker'],
  ['חתלתול : חתול', ['אפרוח', 'תרנגולת'], [['ביצה', 'קן'], ['כלב', 'גור'], ['עכבר', 'גבינה']], 1, 'animal'],
  ['מים : קרח', ['בצק', 'לחם'], [['שלג', 'חורף'], ['כוס', 'מים'], ['קמח', 'שק']], 2, 'produce'],
  ['עיניים : לראות', ['אוזניים', 'לשמוע'], [['ידיים', 'כפפות'], ['רגליים', 'נעליים'], ['אף', 'פנים']], 1, 'tool'],
  ['מלא : ריק', ['פתוח', 'סגור'], [['גדול', 'רחב'], ['שקט', 'רגוע'], ['חדש', 'נקי']], 1, 'opp'],
  ['סיר : לבשל', ['מחבת', 'לטגן'], [['צלחת', 'אוכל'], ['כף', 'מרק'], ['תנור', 'מטבח']], 2, 'tool'],
  ['גלגל הצלה : טביעה', ['קסדה', 'פציעה'], [['בריכה', 'שחייה'], ['אופניים', 'רכיבה'], ['משקפיים', 'עיניים']], 3, 'need'],
  ['מעיל : חורף', ['סנדלים', 'קיץ'], [['שמלה', 'בד'], ['כובע', 'ראש'], ['גרביים', 'נעליים']], 2, 'need'],
  ['מלך : ממלכה', ['מנהלת', 'בית ספר'], [['חייל', 'צבא'], ['שחקן', 'קבוצה'], ['תלמיד', 'כיתה']], 2, 'worker'],
  ['זחל : פרפר', ['ראשן', 'צפרדע'], [['גוזל', 'קן'], ['דג', 'ים'], ['דבורה', 'דבש']], 2, 'animal'],
  ['ענבים : אשכול', ['פרחים', 'זר'], [['תפוח', 'עץ'], ['לחם', 'פרוסה'], ['ספר', 'דף']], 2, 'category'],
  ['מהר : לאט', ['חזק', 'חלש'], [['מוקדם', 'בבוקר'], ['רחוק', 'הרחק'], ['יפה', 'נאה']], 1, 'opp'],
  ['מלח : מלוח', ['סוכר', 'מתוק'], [['לימון', 'צהוב'], ['קפה', 'כוס'], ['קרח', 'מים']], 1, 'trait'],
  ['קילומטר : מטר', ['שעה', 'דקה'], [['יום', 'לילה'], ['שקל', 'ארנק'], ['שנה', 'חורף']], 3, 'part'],
  ['מצפן : כיוון', ['מאזניים', 'משקל'], [['שעון', 'יד'], ['מפה', 'ארץ'], ['סרגל', 'מחברת']], 3, 'tool'],
  ['שוקולד : קקאו', ['גבינה', 'חלב'], [['עוגה', 'תנור'], ['לחם', 'פרוסה'], ['מיץ', 'כוס']], 2, 'produce'],
  ['נמר : חתול', ['זאב', 'כלב'], [['עכבר', 'חתול'], ['אריה', 'כלוב'], ['פרה', 'שדה']], 3, 'category'],
  ['מחק : טעות', ['מטאטא', 'לכלוך'], [['עיפרון', 'ציור'], ['דף', 'מחברת'], ['צבע', 'קיר']], 2, 'tool'],
  ['לשאול : לענות', ['לזרוק', 'לתפוס'], [['לרוץ', 'למהר'], ['לקרוא', 'ספר'], ['לשיר', 'שיר']], 2, 'opp'],
  ['שקר : אמת', ['פחד', 'אומץ'], [['כעס', 'רוגז'], ['שמחה', 'צחוק'], ['עצב', 'דמעה']], 3, 'opp'],
  ['מנורה : חשמל', ['מכונית', 'דלק'], [['אופניים', 'שביל'], ['מטוס', 'שמיים'], ['סירה', 'נמל']], 2, 'need'],
  ['מגדלור : ספינות', ['רמזור', 'מכוניות'], [['כביש', 'משאיות'], ['חוף', 'גלים'], ['שעון', 'זמן']], 3, 'tool'],
  ['קוביות : מגדל', ['לבנים', 'קיר'], [['צבעים', 'מברשת'], ['חול', 'דלי'], ['נייר', 'מספריים']], 2, 'produce'],
  ['כינור : מיתרים', ['פסנתר', 'קלידים'], [['תוף', 'מקל'], ['חליל', 'מנגן'], ['זמר', 'במה']], 2, 'part'],
  ['דוב : מערה', ['סוס', 'אורווה'], [['כלב', 'עצם'], ['חתול', 'שפם'], ['ציפור', 'נוצה']], 1, 'place'],
  ['חודש : שנה', ['יום', 'שבוע'], [['שעה', 'שעון'], ['לילה', 'ירח'], ['קיץ', 'חורף']], 2, 'part'],
  ['ספינה : קברניט', ['מטוס', 'טייס'], [['רכבת', 'פסים'], ['אוטובוס', 'נוסע'], ['אופניים', 'קסדה']], 2, 'worker'],
  ['נחש : זוחל', ['ציפור', 'עפה'], [['כלב', 'נובח'], ['סוס', 'רעמה'], ['חתול', 'שפם']], 2, 'animal'],
]
function buildAnalogies2(): GItem[] {
  const r = rng(111)
  return AN2.map(([pair, right, wrongs, d, kind], i) => ({
    ...pack(`aa${i}`, 'analogy', `<div class="g-big">${pair}</div>`, `${right[0]} : ${right[1]}`, wrongs.map((w) => `${w[0]} : ${w[1]}`), `קשר בין מילים: ${pair}`, r, d),
    kind,
  }))
}
const SENT2: [string, string, string[]][] = [
  ['הלכתי לישון מוקדם, ___ קמתי ___ בבוקר.', 'ולכן / רענן', ['אבל / רענן', 'ולכן / עייף מאוד', 'כי / רענן']],
  ['השמיים התכסו בעננים שחורים, ___ ___ מטרייה.', 'ולכן / לקחתי', ['אבל / לקחתי', 'ולכן / השארתי בבית', 'כי / לקחתי']],
  ['יעל ___ את הכלב לטייל, ___ הוא ישב ליד הדלת ויילל.', 'שכחה להוציא / ולכן', ['הוציאה / ולכן', 'שכחה להוציא / אבל', 'הוציאה / כי']],
  ['העוגה ___ כי שכחנו אותה בתנור ___.', 'נשרפה / יותר מדי זמן', ['תפחה יפה / יותר מדי זמן', 'נשרפה / רק לרגע', 'הייתה טעימה / יותר מדי זמן']],
  ['כשהגענו לתחנה, האוטובוס ___ יצא, ___ חיכינו לאוטובוס הבא.', 'כבר / ולכן', ['עוד לא / ולכן', 'כבר / אבל', 'עוד לא / כי']],
  ['הגמל יכול ללכת ימים רבים במדבר ___ לשתות, ___ הוא אוגר מים בגוף.', 'בלי / כי', ['עם / כי', 'בלי / אבל', 'בלי / למרות ש']],
  ['אחי הקטן ___ לשחות, ___ הוא נשאר במים הרדודים.', 'עדיין לא יודע / ולכן', ['כבר יודע היטב / ולכן', 'עדיין לא יודע / אבל', 'כבר יודע / כי']],
  ['החדר היה ___ כל כך, שלא מצאתי בו את ___ שלי.', 'מבולגן / הנעליים', ['מסודר / הנעליים', 'מבולגן / הבלגן', 'נקי / החדר']],
  ['נגה ___ למבחן היטב, ___ קיבלה ציון גבוה.', 'התכוננה / ולכן', ['לא התכוננה / ולכן', 'התכוננה / אבל', 'שכחה / ולכן']],
  ['במקום ___ בטלוויזיה, ___ לשחק בחצר.', 'לצפות / יצאנו', ['לשחק / יצאנו', 'לצפות / נשארנו לצפות', 'לישון / ישנו']],
  ['השעון המעורר ___, ולכן איחרתי ___ לבית הספר.', 'לא צלצל / בבוקר', ['צלצל בזמן / בבוקר', 'לא צלצל / בלילה', 'צלצל / בערב']],
  ['אף על פי שהמשחק היה ___, אף אחד לא רצה ___.', 'ארוך / להפסיק', ['קצר / להפסיק', 'ארוך / להמשיך', 'משעמם / להמשיך']],
  ['הנמלה ___ אבל ___ מאוד: היא מרימה דברים כבדים ממנה.', 'קטנה / חזקה', ['גדולה / חזקה', 'קטנה / חלשה', 'איטית / עייפה']],
  ['קודם ___ את הזרעים, אחר כך ___ אותם, ולבסוף צומחים פרחים.', 'שותלים / משקים', ['קוטפים / משקים', 'שותלים / קוטפים', 'משקים / שותלים']],
  ['הכביסה לא ___ כי כל היום ___ גשם.', 'התייבשה / ירד', ['התלכלכה / ירד', 'התייבשה / לא ירד', 'נקייה / זרח']],
  ['הספרייה ___ בשבת, ___ הלכנו אליה ביום ראשון.', 'סגורה / ולכן', ['פתוחה / ולכן', 'סגורה / אבל', 'פתוחה / כי']],
  ['עידו ___ על כך שדחף את חברו, ואחר כך הם ___.', 'התנצל / השלימו', ['צחק / השלימו', 'התנצל / רבו שוב', 'שמח / בכו']],
  ['כשהחשמל ___, הדלקנו ___.', 'הפסיק לעבוד / נרות', ['חזר / נרות', 'הפסיק לעבוד / את הטלוויזיה', 'עבד / חושך']],
  ['הדג ___ במים, ואילו הציפור ___ באוויר.', 'שוחה / עפה', ['עף / שוחה', 'שוחה / שוחה', 'הולך / רץ']],
  ['ככל ש___ יותר, כך ___ יותר.', 'מתאמנים / משתפרים', ['נחים / משתפרים', 'מתאמנים / שוכחים', 'ישנים / מתאמנים']],
  ['השולחן היה ___ מדי, ולכן לא ___ להכניס אותו בדלת.', 'רחב / הצלחנו', ['צר / הצלחנו', 'רחב / רצינו', 'קטן / הצלחנו']],
  ['למרות שהיה לה ___, מיכל ___ לחברה את הכדור שלה.', 'קשה להיפרד ממנו / השאילה', ['קל / השאילה', 'קשה להיפרד ממנו / לא נתנה', 'קל / לא השאילה']],
  ['אם משקים את העציץ ___, הוא ___.', 'כל יום / גדל', ['אף פעם / גדל', 'כל יום / מתייבש', 'מחר / גדל אתמול']],
  ['הבוקר היה ___, אבל בצהריים ___ חם מאוד.', 'קריר / נהיה', ['חם / נהיה', 'קריר / נהיה קר', 'לוהט / נהיה']],
  ['רק אחרי ש___ את השיעורים, ___ לצאת לשחק.', 'סיימתי / הרשו לי', ['התחלתי / הרשו לי', 'סיימתי / אסרו עליי', 'שכחתי / הרשו לי']],
  ['החתול ___ על העץ, ועכשיו הוא ___ לרדת.', 'טיפס / מפחד', ['ירד / מפחד', 'טיפס / רץ', 'ישן / טיפס']],
  ['לא רק ש___ את כל העוגה, הוא גם ___ את הצלחת.', 'אכל / ליקק', ['השאיר / ליקק', 'אכל / לא נגע ב', 'שכח / ליקק']],
  ['הרוח הייתה ___ כל כך, ש___ עפו מהעצים.', 'חזקה / העלים', ['חלשה / העלים', 'חזקה / השורשים', 'חמה / הגזעים']],
  ['מי שקם מוקדם ___ את הזריחה, ומי ש___ מפספס אותה.', 'רואה / ישן עד מאוחר', ['מפספס / ישן עד מאוחר', 'רואה / קם מוקדם', 'שומע / רואה']],
  ['הילדה הייתה ___, ולכן ___ עד שהגיע תורה.', 'סבלנית / חיכתה בשקט', ['חסרת סבלנות / חיכתה בשקט', 'סבלנית / צעקה', 'עצבנית / שתקה']],
  ['התרופה ___, ___ היא עזרה לי להבריא.', 'הייתה מרה / אבל', ['הייתה מתוקה / אבל', 'הייתה מרה / ולכן', 'הייתה טעימה / למרות ש']],
  ['השכנים נסעו ___, ו___ ביקשו שנשקה את הצמחים שלהם.', 'לחופשה / לפני כן', ['הביתה / לפני כן', 'לחופשה / אחרי שחזרו', 'לשעה / בשנה הבאה']],
  ['כשהמים ___ ל-100 מעלות, הם ___.', 'מגיעים / רותחים', ['מגיעים / קופאים', 'יורדים / רותחים', 'מגיעים / מתקררים']],
  ['איתי שכח את המפתח, ___ הוא ___ בחוץ עד שאמא חזרה.', 'ולכן / חיכה', ['אבל / חיכה', 'ולכן / נכנס מיד', 'כי / חיכה']],
  ['הדרך הייתה ___, ___ הלכנו בזהירות.', 'חלקה מהגשם / ולכן', ['יבשה ונוחה / ולכן', 'חלקה מהגשם / אבל', 'יבשה ונוחה / כי']],
  ['השיר היה ___, ולכן כולם ___ איתו.', 'קליט / שרו', ['משעמם / שרו', 'קליט / שתקו', 'עצוב / רקדו']],
  ['הבלון ___ אחרי שהשארנו אותו ___ לתנור החם.', 'התפוצץ / קרוב מדי', ['התנפח / רחוק מאוד', 'התפוצץ / רחוק מאוד', 'קפא / קרוב מדי']],
  ['הציפורים עפות דרומה ___, כי שם ___ יותר.', 'בסתיו / חם', ['באביב / קר', 'בסתיו / קר', 'בקיץ / שלג']],
]
function buildSentences2(): GItem[] {
  const r = rng(122)
  return SENT2.map(([s, right, wrongs], i) => pack(`sb${i}`, 'sentence', `<div class="g-sent">${s}</div>`, right, wrongs, `השלמת משפט: ${s}`, r, sentDiff(s, right)))
}

// ---- verified number generators: the true rule is the ONLY rule in its family matching the examples ----
type Rule = { name: string; d: 1 | 2 | 3; f: (v: number[]) => number }
function uniqueRuleItems(seed: number, prefix: string, count: number, rules: Rule[], gen: (ri: (a: number, b: number) => number) => number[], render: (ex: { v: number[]; out: number | string }[]) => string, label: string): GItem[] {
  const r = rng(seed)
  const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const ok = (x: number) => Number.isInteger(x) && x > 0 && x < 100
  const items: GItem[] = []
  let i = 0, guard = 0
  while (items.length < count && guard++ < 100000) {
    const rule = rules[i % rules.length]
    const xs = [gen(ri), gen(ri), gen(ri)]
    if (!xs.every((v) => ok(rule.f(v)))) continue
    // every other rule must contradict at least one of the two examples
    if (rules.some((o) => o !== rule && xs.slice(0, 2).every((v) => o.f(v) === rule.f(v)))) continue
    const ans = rule.f(xs[2])
    const wr = rules.filter((o) => o !== rule).map((o) => o.f(xs[2])).filter((x) => ok(x) && x !== ans)
    const opts = nums(ans, wr)
    if (new Set([String(ans), ...opts]).size !== 4) continue
    const stem = render([{ v: xs[0], out: rule.f(xs[0]) }, { v: xs[1], out: rule.f(xs[1]) }, { v: xs[2], out: '?' }])
    items.push(pack(`${prefix}${items.length}`, 'numshape', stem, String(ans), opts, `${label} (תרגיל ${items.length + 1})`, r, rule.d))
    i++
  }
  return items
}
const sqSvg = (v: number[], mid: number | string) => {
  const t = (s: number | string, x: number, y: number, big = false) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${big ? 22 : 17}" font-weight="700" fill="${s === '?' ? '#e5533d' : '#223'}">${s}</text>`
  return `<svg viewBox="0 0 110 110" width="100" height="100" class="g-svg"><rect x="6" y="6" width="98" height="98" rx="6" fill="#f3fbef" stroke="#59a85a" stroke-width="3"/>${t(v[0], 22, 26)}${t(v[1], 88, 26)}${t(v[2], 22, 98)}${t(v[3], 88, 98)}${t(mid, 55, 63, true)}</svg>`
}
function buildNumShapes2(): GItem[] {
  const sq: Rule[] = [
    { name: 'sum4', d: 1, f: ([a, b, c, d]) => a + b + c + d },
    { name: 'topMinusBottom', d: 2, f: ([a, b, c, d]) => a + b - c - d },
    { name: 'topProdPlus', d: 2, f: ([a, b, c, d]) => a * b + c + d },
    { name: 'diagProd', d: 3, f: ([a, b, c, d]) => a * d + b * c },
    { name: 'rowsProdDiff', d: 3, f: ([a, b, c, d]) => a * b - c * d },
    { name: 'sumTimesSum', d: 3, f: ([a, b, c, d]) => (a + b) * (c + d) },
  ]
  const squares = uniqueRuleItems(441, 'nq', 36, sq, (ri) => [ri(1, 9), ri(1, 9), ri(1, 6), ri(1, 6)],
    (ex) => `<div class="g-row" dir="ltr">${ex.map((e) => sqSvg(e.v, e.out)).join('')}</div>`, 'מספר חסר בריבועים')
  const gr: Rule[] = [
    { name: 'add', d: 1, f: ([a, b]) => a + b },
    { name: 'sub', d: 1, f: ([a, b]) => a - b },
    { name: 'mul', d: 2, f: ([a, b]) => a * b },
    { name: 'addPlus1', d: 2, f: ([a, b]) => a + b + 1 },
    { name: 'twoAplusB', d: 3, f: ([a, b]) => 2 * a + b },
    { name: 'mulMinusA', d: 3, f: ([a, b]) => a * b - a },
  ]
  const grids = uniqueRuleItems(442, 'ng', 36, gr, (ri) => [ri(2, 12), ri(1, 9)],
    (ex) => `<table class="g-numgrid" dir="ltr">${ex.map((e) => `<tr><td>${e.v[0]}</td><td>${e.v[1]}</td><td class="${e.out === '?' ? 'q' : ''}">${e.out}</td></tr>`).join('')}</table>`, 'טבלת מספרים: מה חסר בשורה האחרונה')
  return [...squares, ...grids]
}

// ---- original word problems, answers computed ----
function buildWordProblems2(): GItem[] {
  const r = rng(133)
  const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const items: GItem[] = []
  const add = (stem: string, ans: number, cands: number[], plain: string, d: 1 | 2 | 3, unit = '') =>
    items.push({ ...pack(`wn${items.length}`, 'word', `<div class="g-sent">${stem}</div>`, `${ans}${unit}`, nums(ans, cands).map((x) => `${x}${unit}`), plain, r, d), kind: 'wstory' })
  for (let k = 0; k < 6; k++) {
    const boxes = ri(2, 5), per = ri(3, 8), kids = ri(3, 6), each = (boxes * per) % kids === 0 ? 0 : 0
    void each
    const total = boxes * per * kids
    add(`ב-${kids} שקיות יש בכל אחת ${boxes * per} גולות. מחלקים את כל הגולות שווה בשווה ל-${boxes * kids} ילדים. כמה גולות מקבל כל ילד?`, total / (boxes * kids), [total, boxes * per, per + 1, total / kids], `חלוקת גולות (${k + 1})`, 2)
  }
  for (let k = 0; k < 6; k++) {
    const a = ri(5, 20) * 2, b = ri(3, 15)
    add(`לנועה היו ${a} קלפים. היא נתנה חצי מהם לאחיה, ואחר כך קיבלה ${b} קלפים מחברה. כמה קלפים יש לה עכשיו?`, a / 2 + b, [a + b, a - b, a / 2, a / 2 - b], `קלפים של נועה (${k + 1})`, 1)
  }
  for (let k = 0; k < 6; k++) {
    const heads = ri(6, 14), sheep = ri(1, heads - 1), legs = sheep * 4 + (heads - sheep) * 2
    add(`בחצר יש תרנגולות וכבשים. סופרים ${heads} ראשים ו-${legs} רגליים. כמה כבשים יש בחצר?`, sheep, [heads - sheep, legs / 4, heads, legs - heads], `ראשים ורגליים (${k + 1})`, 3)
  }
  for (let k = 0; k < 6; k++) {
    const R = ri(120, 150), y = ri(3, 12), x = ri(2, 9)
    add(`רון גבוה ${R} ס״מ. גיל נמוך מרון ב-${y} ס״מ. דן גבוה מגיל ב-${x} ס״מ. מה הגובה של דן?`, R - y + x, [R + y + x, R - y - x, R - y, R + x], `גבהים (${k + 1})`, 2, ' ס״מ')
  }
  for (let k = 0; k < 6; k++) {
    const every = ri(2, 5), n = ri(4, 9), steps = n - 1
    add(`בשורה עומדים עמודים. בין כל שני עמודים סמוכים יש ${every} מטרים. יש ${n} עמודים. מה המרחק מהעמוד הראשון עד האחרון?`, steps * every, [n * every, (n + 1) * every, n + every, steps + every], `עמודים בשורה (${k + 1})`, 3, ' מטר')
  }
  return items
}

export const GIFTED_BANK: GItem[] = [
  ...buildAnalogies(),
  ...buildAnalogyFill(),
  ...buildSentences(),
  ...buildWordProblems(),
  ...buildNumShapes(),
  ...buildFigural(),
  ...buildAnalogies2(),
  ...buildSentences2(),
  ...buildWordProblems2(),
  ...buildNumShapes2(),
  ...buildMore({ pack, rng, nums }),
  ...buildOfficial({ pack, rng, nums }),
  ...buildExtra({ pack, rng, nums }),
  ...buildLadder({ pack, rng, nums, triSvg }),
  ...buildSentences3({ pack, rng, nums }),
]

// ---------- v5: one clear instruction per format (what to look for, not the rule) ----------
const HOW_TABLE_F = 'בכל שורה הצורות משתנות לפי אותו כלל. בדקו מה קורה בשתי השורות הראשונות, ועשו אותו דבר בשורה האחרונה.'
const HOW_SERIES_F = 'הצורות משתנות משמאל לימין לפי כלל קבוע: למשל סיבוב, מספר, צבע או גודל. בדקו מה משתנה בכל צעד, ובחרו את הצורה שבאה במקום סימן השאלה.'
const HOW_SENT = 'קראו את המשפט עם כל תשובה. כשיש שני קווים, המילה הראשונה בתשובה נכנסת לקו הראשון והשנייה לקו השני. בחרו את התשובה שבה כל המשפט נכון והגיוני.'
const HOW_FILL = 'מה הקשר בין שתי המילים בשורה הראשונה? חפשו מילה שקשורה למילה בשורה השנייה באותה דרך בדיוק.'
const HOW_PAIR = 'קודם אומרים במשפט מה הקשר בין שתי המילים שלמעלה (למשל: «ציפור גרה בקן»). אחר כך בודקים איזה זוג בתשובות קשור באותה דרך ובאותו סדר.'
const HOW_CIRC = 'בכל עיגול, המספר שבחצי התחתון בא משני המספרים שבחלק העליון. בכל העיגולים זה אותו חשבון. מצאו את החשבון בעיגולים המלאים והשלימו את העיגול עם סימן השאלה.'
const HOW_PYR = 'כל מספר בפירמידה בא משני המספרים שמתחתיו, ובכל הפירמידה זה אותו חשבון. מצאו את החשבון בפירמידה המלאה, והשלימו את המספר החסר.'
export const FORMAT_HOW: Record<string, { prompt?: string; how: string }> = {
  an: { prompt: 'איזה זוג מילים קשור באותה דרך כמו הזוג שלמעלה?', how: HOW_PAIR },
  aa: { prompt: 'איזה זוג מילים קשור באותה דרך כמו הזוג שלמעלה?', how: HOW_PAIR },
  af: { prompt: 'איזו מילה חסרה?', how: HOW_FILL },
  ag: { prompt: 'איזו מילה חסרה?', how: HOW_FILL },
  se: { how: HOW_SENT }, sb: { how: HOW_SENT }, sc: { how: HOW_SENT },
  ns: { prompt: 'איזה מספר חסר במשולש האחרון?', how: 'בכל משולש, המספר הגדול שבאמצע בא משלושת המספרים שבפינות. בכל המשולשים זה אותו חשבון. מצאו את החשבון בשני המשולשים הראשונים והשלימו את השלישי.' },
  nc: { prompt: 'איזה מספר חסר בעיגול?', how: HOW_CIRC },
  ps: { prompt: 'איזה מספר חסר בעיגול?', how: HOW_CIRC },
  nq: { prompt: 'איזה מספר חסר בריבוע האחרון?', how: 'בכל ריבוע, המספר הגדול שבאמצע בא מארבעת המספרים שבפינות. בכל הריבועים זה אותו חשבון. מצאו אותו בשני הריבועים הראשונים.' },
  ng: { prompt: 'איזה מספר חסר בטבלה?', how: 'בכל שורה, המספר שבצד ימין בא משני המספרים שמשמאלו. בכל השורות זה אותו חשבון. מצאו אותו בשורות המלאות והשלימו את השורה האחרונה.' },
  na: { prompt: 'איזה מספר חסר בעיגול?', how: 'המספר שבריבוע יוצא בחץ שמאלה ובחץ ימינה. החץ השמאלי עושה תמיד אותו חשבון, וגם החץ הימני עושה תמיד אותו חשבון (יכול להיות חשבון אחר). בדקו בשורה הראשונה מה עושה כל חץ.' },
  np: { prompt: 'איזה מספר חסר בפירמידה?', how: HOW_PYR },
  pt: { prompt: 'איזה מספר חסר בראש הפירמידה?', how: HOW_PYR },
  po: { prompt: 'איזה מספר חסר באליפסה?', how: 'בכל שורה לוקחים את המספר שבאליפסה השמאלית ואת המספר שבריבוע, ועושים איתם חשבון. התוצאה כתובה באליפסה הימנית. בכל השורות זה אותו חשבון בדיוק: חיבור, חיסור, כפל, או שניים מהם יחד. מצאו את החשבון בשתי השורות הראשונות והשלימו את השורה האחרונה.' },
  pb: { prompt: 'איזה מספר חסר בעיגול?', how: 'מהעיגול העליון יוצאים שני חצים. החץ השמאלי עושה תמיד אותו חשבון, והחץ הימני עושה תמיד חשבון משלו. מצאו מה עושה כל חץ בציורים המלאים והשלימו את הציור עם סימן השאלה.' },
  nr: { prompt: 'איזה מספר חסר בעיגול?', how: 'המספרים מסודרים לפי כיוון השעון ↻ ומתחילים מהעיגול הצהוב. בדקו איך המספר משתנה מעיגול לעיגול, והשלימו את החסר.' },
  nx: { prompt: 'איזה מספר חסר בסוף השרשרת?', how: 'בשורה הראשונה רואים מה עושה חץ אחד ➜ (תמיד אותו חשבון). שני חצים ➜➜ = עושים את אותו חשבון פעמיים, שלושה חצים = שלוש פעמים. השלימו את השורה השנייה.' },
  nz: { prompt: 'איזה מספר חסר בטבלה?', how: 'בכל שורה הולכים לפי החצים: מהמספר השמאלי לאמצעי עושים חשבון אחד, ומהאמצעי לימני עושים חשבון אחר. בכל השורות אלה אותם שני חשבונות.' },
  fo: { prompt: 'איזו צורה יוצאת דופן?', how: 'שלוש צורות מתאימות לאותו כלל, ואחת לא. הכלל יכול להיות סוג הצורה, מספר הנקודות, או הקשר בין הנקודות למספר הצלעות. מצאו את הצורה שלא מתאימה.' },
  fc: { prompt: 'איזו חתיכה משלימה את השטיח?', how: 'בשטיח יש דוגמה שחוזרת על עצמה. הסתכלו על החתיכות שמסביב לסימן השאלה (מימין, משמאל, מלמעלה ומלמטה), ובחרו את החתיכה שממשיכה את הדוגמה בדיוק, כולל צבע וכיוון.' },
  pk: { prompt: 'איזו חתיכה משלימה את השטיח?', how: 'בשטיח יש דוגמה שחוזרת על עצמה. הסתכלו על החתיכות שמסביב לסימן השאלה (מימין, משמאל, מלמעלה ומלמטה), ובחרו את החתיכה שממשיכה את הדוגמה בדיוק, כולל צבע וכיוון.' },
  pm: { prompt: 'מה חסר בטבלה?', how: 'בכל שורה מספר הנקודות גדל באותה כמות מתיבה לתיבה. בדקו בכל שורה בכמה הוא גדל, והשלימו את התיבה החסרה.' },
  fr: { prompt: 'מה חסר בטבלה?', how: HOW_TABLE_F }, fy: { prompt: 'מה חסר בטבלה?', how: HOW_TABLE_F }, fl: { prompt: 'מה חסר בטבלה?', how: 'בכל שורה ובכל עמודה כל צורה מופיעה פעם אחת בלבד. בדקו מה חסר בשורה ובעמודה של סימן השאלה.' },
  fp: { prompt: 'מה הצורה הבאה בשורה?', how: HOW_SERIES_F }, fq: { prompt: 'מה הצורה הבאה בשורה?', how: HOW_SERIES_F }, fx: { prompt: 'מה הצורה הבאה בשורה?', how: HOW_SERIES_F },
  pd: { prompt: 'מה הצורה הבאה בשורה?', how: HOW_SERIES_F }, pc: { prompt: 'מה הצורה הבאה בשורה?', how: HOW_SERIES_F },
}
for (const [nw, old] of [['ah', 'ag'], ['sd', 'se'], ['nh', 'nr'], ['nj', 'nx'], ['ny', 'nz'], ['pf', 'pb'], ['lt', 'nz'], ['lb', 'pb'], ['lg', 'ng'], ['ls', 'ns'], ['lc', 'nx'], ['lp', 'ag'], ['lq', 'se']] as const) FORMAT_HOW[nw] = FORMAT_HOW[old]
FORMAT_HOW.nk = { prompt: 'איזה מספר חסר בעיגול?', how: 'המספר שבריבוע יוצא בחץ שמאלה ובחץ ימינה. החץ השמאלי עושה תמיד אותו חשבון עם המספר שבריבוע (למשל מוסיף לו מספר, או כופל אותו), וגם החץ הימני עושה תמיד חשבון משלו. בדקו בשתי השורות הראשונות מה עושה כל חץ, והשלימו את השורה השלישית.' }
FORMAT_HOW.la = FORMAT_HOW.nk
// questions the wide solver (tests/solver_all.py) found with more than one fitting option: never picked again
const RETIRED = new Set(['na1', 'na3', 'na4', 'po23'])
for (const it of GIFTED_BANK) {
  const f = it.id.replace(/\d+[a-c]?$/, '')
  let h = FORMAT_HOW[f]
  if (f === 'fg') h = /טבל|שורות/.test(it.plain) ? { prompt: 'מה חסר בטבלה?', how: HOW_TABLE_F } : { prompt: 'מה הצורה הבאה בשורה?', how: HOW_SERIES_F }
  if (h) { if (h.prompt) it.prompt = h.prompt; it.how = h.how }
  // the old one-line instruction inside the drawing is replaced by the clear one above
  if (it.type === 'numshape' || it.type === 'figural') it.stem = it.stem.replace(/<div class="g-sent">[^<]*<\/div>/g, '')
  if (RETIRED.has(it.id)) it.retired = true
}

export type GStats = Record<string, { tries: number; fails: number; firstOk: number; last: number; lastFail: number }>

/** Adaptive pick: weight types by error rate (mixed) and items by past failures / unseen. */
export function pickGiftedItems(type: GType | 'mixed', stats: GStats, typeErr: Record<string, number>, n = 40): GItem[] {
  const pool = GIFTED_BANK.filter((it) => type === 'mixed' || it.type === type)
  const w = (it: GItem) => {
    const s = stats[it.id]
    let x = 1
    if (!s) x = 2.5
    else {
      x = 0.6 + s.fails * 2.5 - s.firstOk * 0.4
      if (Date.now() - s.lastFail < 3 * 86400000) x += 3
      if (Date.now() - s.last < 3600000 && s.fails === 0) x *= 0.1
    }
    if (type === 'mixed') x *= 1 + 3 * (typeErr[it.type] ?? 0.5)
    return Math.max(0.05, x)
  }
  const left = [...pool]
  const out: GItem[] = []
  while (out.length < n && left.length) {
    const tot = left.reduce((a, it) => a + w(it), 0)
    let p = Math.random() * tot
    let k = 0
    for (; k < left.length - 1; k++) {
      p -= w(left[k])
      if (p <= 0) break
    }
    out.push(left.splice(k, 1)[0])
  }
  return out
}

export const GIFTED_TIPS: Record<GType, string> = {
  analogy: 'לפני שבוחרים, לומר במשפט מה הקשר בזוג הראשון («ציפור גרה בקן») ולבדוק אותו על כל תשובה. לתרגל גם בעל־פה בדרך.',
  sentence: 'לסמן את מילת המפתח (אף על פי ש / לכן / כי / אתמול) ולקרוא בקול את המשפט המלא עם כל תשובה.',
  word: 'לקרוא את הבעיה פעמיים, לכתוב את השלבים (קודם… ואז…), ולבדוק אם התשובה הגיונית.',
  numshape: 'למצוא כלל בצורה הראשונה ולבדוק שהוא עובד גם בשנייה, לפני שמחשבים את החסר.',
  figural: 'לשאול: מה משתנה מצורה לצורה (כיוון, גודל, מספר, צבע) ומה נשאר קבוע. לבדוק בטבלה גם את השורה וגם את העמודה.',
}

/** Exam chapter: easy→hard ordering (3 easy, 4 medium, 3 hard when available). */
export function pickExamChapter(type: GType, n = 10, seen?: Record<string, number>, log?: GLogRow[], now = Date.now()): GItem[] {
  // Same 5 parts, 10 questions each, 3 easy / 4 medium / 3 hard, as before.
  // Inside the part: weak / little-practised sub-types are chosen more often, unseen questions first.
  if (!log) return pickExamChapterOld(type, n, seen)
  countFormats(log)
  return pickWeighted(log, now, { n, types: [type], diffs: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3] }).sort((a, b) => a.diff - b.diff)
}
export function pickExamChapterOld(type: GType, n = 10, seen?: Record<string, number>): GItem[] {
  // one item per format in turn (least-seen format first), levels spread 3 easy / 4 medium / 3 hard
  const pool = GIFTED_BANK.filter((it) => it.type === type && !it.retired)
  const fseen = new Map<string, number>()
  for (const [id, k] of Object.entries(seen ?? {})) fseen.set(formatOf(id), (fseen.get(formatOf(id)) ?? 0) + k)
  const groups = new Map<string, GItem[]>()
  for (const it of pool) { const f = formatOf(it.id); if (!groups.has(f)) groups.set(f, []); groups.get(f)!.push(it) }
  const fmts = [...groups.keys()].sort((a, b) => fmtKey(fseen, a) - fmtKey(fseen, b) || Math.random() - 0.5)
  const want: number[] = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3]
  const out: GItem[] = []
  for (let i = 0; out.length < n && i < n * 4; i++) {
    const g = groups.get(fmts[i % fmts.length])!.filter((it) => !out.includes(it))
    if (!g.length) continue
    const d = want[out.length % want.length]
    const sc = (it: GItem) => Math.abs(it.diff - d) * 10 + (seen?.[it.id] ?? 0) + Math.random()
    out.push(g.sort((a, b) => sc(a) - sc(b))[0])
  }
  return out.sort((a, b) => a.diff - b.diff)
}

// ---------- sub-kinds (parent screen only) ----------
const AN_KIND = 'place place animal worker part opp animal tool need need place tool produce similar opp need need tool category need worker produce animal tool worker opp category worker part opp need place similar similar similar place produce produce animal worker animal place worker similar tool animal animal produce category animal need part trait similar part trait opp similar opp opp similar opp worker worker opp similar'.split(' ')
export const KIND_HE: Record<string, string> = {
  part: 'חלק ושלם', tool: 'כלי ומה עושים בו', opp: 'הפכים', similar: 'מילים דומות (חזק / חלש)', animal: 'בעלי חיים: גור, קול, תנועה',
  place: 'מה נמצא איפה', worker: 'מקצועות', produce: 'ממה עושים מה', need: 'מה צריך / מה עוזר', category: 'סוג וקבוצה', trait: 'תכונה ומה עושים',
  anfill: 'השלמת זוג מילים', sconn: 'מילות קישור (לכן, אבל, כי...)', svocab: 'בחירת המילה המתאימה',
  wstory: 'סיפור עם חשבון', wmissing: 'מספר חסר וחלוקה', wratio: 'מחירים, חלקים וגילאים', wlogic: 'חידות היגיון', wdigits: 'חידות ספרות',
  ntri: 'משולשים', nsquare: 'ריבועים', ngrid: 'טבלת מספרים', ncirc: 'עיגולים', narrow: 'שרשרת חצים', npyr: 'פירמידות',
  grammar: 'זמנים ודקדוק', wtime: 'שעון וזמן', wrate: 'קצב עבודה', nring: 'עיגול לפי כיוון השעון', nchain: 'חצים חוזרים', ntwostep: 'טבלה בשני שלבים', noper: 'אליפסה, ריבוע ואליפסה', nbranch: 'עיגול שמתפצל לשניים', fdots: 'עיגולים עם נקודות', fpoly: 'מצולעים בתוך עיגול', fmatrix: 'טבלת 3×3', fodd: 'יוצא דופן',
  fseries: 'סדרת צורות', ftable: 'טבלת צורות', fcarpet: 'שטיח עם חלק חסר',
}
const BANK_BY_ID: Record<string, GItem> = Object.fromEntries(GIFTED_BANK.map((it) => [it.id, it]))
export const bankItem = (id: string): GItem | undefined => BANK_BY_ID[id]
export function kindOf(id: string): string {
  const p0 = id.replace(/\d+[a-c]?$/, '')
  let p2 = p0
  if (BANK_BY_ID[id]?.kind) return BANK_BY_ID[id].kind!
  if (p0 === 'sb') p2 = 'se'
  const p = p2
  if (p === 'an') return AN_KIND[Number(id.slice(2))] || 'other'
  const m: Record<string, string> = { af: 'anfill', wp: 'wstory', wx: 'wmissing', wh: 'wratio', wt: 'wlogic', wr: 'wlogic', wd: 'wdigits', nq: 'nsquare', ng: 'ngrid', ns: 'ntri', nc: 'ncirc', na: 'narrow', np: 'npyr', fc: 'fcarpet', fr: 'ftable', fy: 'ftable', fl: 'ftable', fp: 'fseries', fq: 'fseries', fx: 'fseries' }
  if (m[p]) return m[p]
  const it = BANK_BY_ID[id]
  if (p === 'se') return it && /(^|[\s/])(ו?לכן|אבל|כי|למרות|אף על פי|אולם|בגלל|משום|כדי|אז|אם|כאשר|לפיכך|אלא|ואילו|עד ש|מפני|בזכות|במקום|גם|רק|עוד|כבר|בינתיים|לבסוף|ואז|לעומת|אך)($|[\s/])/.test(it.options[it.correct]) ? 'sconn' : 'svocab'
  if (p === 'fg') return it && /טבל|שורות/.test(it.plain) ? 'ftable' : 'fseries'
  return 'other'
}

// ================= Session scheduler (no repeats + spaced review + easy→hard) =================
export type GLogRow = { at: number; type: string; itemId: string; outcome: 'first' | 'solved' | 'help' }
export const REVIEW_DAYS = 3
type ItemState = { kind: 'fail' | 'check' | 'wait' | 'retired'; last: number }
/** help → back next session; correct once → one check after 3 days; correct twice (after last miss) → retired. */
export function itemStates(log: GLogRow[], now = Date.now()): Record<string, ItemState> {
  const by: Record<string, GLogRow[]> = {}
  for (const r of log) if (r.type?.startsWith('g:')) (by[r.itemId] ||= []).push(r)
  const out: Record<string, ItemState> = {}
  for (const [id, rows] of Object.entries(by)) {
    rows.sort((a, b) => a.at - b.at)
    const last = rows[rows.length - 1]
    if (last.outcome === 'help') { out[id] = { kind: 'fail', last: last.at }; continue }
    let ok = 0
    for (let k = rows.length - 1; k >= 0 && rows[k].outcome !== 'help'; k--) ok++
    out[id] = { kind: ok >= 2 ? 'retired' : now - last.at >= REVIEW_DAYS * 86400000 ? 'check' : 'wait', last: last.at }
  }
  return out
}
/** Current level 1-3 for a type: move up after ≥5 answers at the level with ≥70% first-try; down if recent <40%. */
export function typeLevel(log: GLogRow[], type: GType): 1 | 2 | 3 {
  const rows = log.filter((r) => r.type === 'g:' + type).sort((a, b) => a.at - b.at)
  let lvl: 1 | 2 | 3 = 1
  for (const d of [1, 2] as const) {
    const at = rows.filter((r) => BANK_BY_ID[r.itemId]?.diff === d).slice(-10)
    if (lvl === d && at.length >= 5 && at.filter((r) => r.outcome === 'first').length / at.length >= 0.7) lvl = (d + 1) as 2 | 3
  }
  const recent = rows.slice(-8)
  if (lvl > 1 && recent.length >= 6 && recent.filter((r) => r.outcome === 'first').length / recent.length < 0.4) lvl = (lvl - 1) as 1 | 2
  return lvl
}
function shuffled<T>(a: T[]): T[] { return a.map((x) => [x, Math.random()] as const).sort((p, q) => p[1] - q[1]).map((p) => p[0]) }
/** Format = id prefix (one renderer / question layout). */
export const formatOf = (id: string) => { const p = id.replace(/\d+[a-c]?$/, ''); return p === 'sb' ? 'se' : p }
let FMT_SEEN = new Map<string, number>()
// formats laid out like the public Ministry demo test come first when counts are equal
const OFFICIAL_FMT = new Set(['nc', 'ps', 'pt', 'np', 'po', 'na', 'pb', 'nx', 'fg', 'pd', 'pc', 'fp', 'pm', 'fr', 'fy', 'fl', 'pk', 'fc'])
const fmtKey = (m: Map<string, number>, f: string) => (m.get(f) ?? 0) - (OFFICIAL_FMT.has(f) ? 0.5 : 0)
function countFormats(log: GLogRow[]) { FMT_SEEN = new Map(); for (const r of log) { const f = formatOf(r.itemId); FMT_SEEN.set(f, (FMT_SEEN.get(f) ?? 0) + 1) } }
function pickForType(type: GType, st: Record<string, ItemState>, lvl: number, n: number, taken: Set<string>): GItem[] {
  const pool = GIFTED_BANK.filter((it) => it.type === type && !it.retired && !taken.has(it.id))
  const oldest = (a: GItem, b: GItem) => st[a.id].last - st[b.id].last
  const fails = pool.filter((it) => st[it.id]?.kind === 'fail').sort(oldest).slice(0, Math.ceil(n / 3))
  const checks = pool.filter((it) => st[it.id]?.kind === 'check').sort(oldest).slice(0, Math.max(n >= 8 ? 2 : 1, Math.floor(n / 4)))
  const out = [...fails, ...checks]
  // unseen: round-robin over the formats of this type, least-practised format first,
  // so every format (even one that has only harder items) comes up within a session or two.
  const unseen = pool.filter((it) => !st[it.id] && !out.includes(it))
  const groups = new Map<string, GItem[]>()
  for (const it of shuffled(unseen)) { const f = formatOf(it.id); if (!groups.has(f)) groups.set(f, []); groups.get(f)!.push(it) }
  const fmts = [...groups.keys()].sort((a, b) => fmtKey(FMT_SEEN, a) - fmtKey(FMT_SEEN, b) || Math.random() - 0.5)
  while (out.length < n && fmts.some((f) => groups.get(f)!.length)) {
    for (const f of fmts) {
      if (out.length >= n) break
      const g = groups.get(f)!
      if (!g.length) continue
      g.sort((a, b) => Math.abs(a.diff - lvl) - Math.abs(b.diff - lvl))
      out.push(g.shift()!)
    }
  }
  // bank exhausted: least-recently seen first (waiting, then retired)
  for (const k of ['wait', 'retired']) {
    if (out.length >= n) break
    out.push(...pool.filter((it) => st[it.id]?.kind === k && !out.includes(it)).sort(oldest).slice(0, n - out.length))
  }
  return out.slice(0, n)
}
// ---------- v6: adaptive choice by sub-type (the "kinds" shown on the parent screen) ----------
// Every sub-type gets a weight from THIS device's log (its last 20 answers):
//   weak (low first-try rate)  -> high weight
//   few answers so far         -> extra boost ("need data")
//   strong (>=85% first-try with >=10 answers) -> small weight, still appears for maintenance
// The weight belongs to the sub-type, not to its number of questions, so a big bank does not dominate.
export const ADAPT_LAST = 20
export type KindStat = { n: number; first: number }
export function kindStatsFromLog(log: GLogRow[], now = Date.now()): Record<string, KindStat> {
  // the last ADAPT_LAST answers of each sub-type (any age), so a strong sub-type that is now shown
  // rarely keeps its "strong" status instead of looking like "no data" again
  const out: Record<string, KindStat> = {}
  const rows = log.filter((r) => r.type?.startsWith('g:') && r.at <= now).sort((a, b) => b.at - a.at)
  for (const r of rows) {
    const k = kindOf(r.itemId); const x = (out[k] ||= { n: 0, first: 0 })
    if (x.n >= ADAPT_LAST) continue
    x.n++; if (r.outcome === 'first') x.first++
  }
  return out
}
export function kindWeight(s: KindStat | undefined): number {
  const n = s?.n ?? 0, first = s?.first ?? 0
  if (n >= 10 && first / n >= 0.85) return 0.25 // strong: maintenance only
  const p = (first + 0.6) / (n + 1) // smoothed first-try rate (no data -> 0.6)
  const needData = n < 8 ? 0.6 * (1 - n / 8) : 0
  return 0.2 + 4 * (1 - p) ** 2 + needData
}
/** Best next question inside one sub-type: due re-try → due check → unseen (near level) → oldest seen. */
function pickInKind(pool: GItem[], st: Record<string, ItemState>, lvl: number, wantDiff?: number): GItem | undefined {
  const oldest = (a: GItem, b: GItem) => st[a.id].last - st[b.id].last
  const target = wantDiff ?? lvl
  for (const k of ['fail', 'check'] as const) { const x = pool.filter((it) => st[it.id]?.kind === k).sort(oldest); if (x.length && wantDiff === undefined) return x[0] }
  // least-practised layout (format) inside the sub-type first, then the level closest to the child's
  const unseen = shuffled(pool.filter((it) => !st[it.id])).sort((a, b) => (FMT_SEEN.get(formatOf(a.id)) ?? 0) - (FMT_SEEN.get(formatOf(b.id)) ?? 0) || Math.abs(a.diff - target) - Math.abs(b.diff - target))
  if (unseen.length && (wantDiff === undefined || unseen[0].diff === wantDiff)) return unseen[0]
  if (wantDiff !== undefined) { const same = pool.filter((it) => it.diff === wantDiff).sort((a, b) => (st[a.id]?.last ?? 0) - (st[b.id]?.last ?? 0)); if (same.length) return same[0]; if (unseen.length) return unseen[0] }
  for (const k of ['fail', 'check', 'wait', 'retired'] as const) { const x = pool.filter((it) => st[it.id]?.kind === k).sort(oldest); if (x.length) return x[0] }
  return undefined
}
type WeightedOpts = { n: number; types: GType[]; diffs?: number[]; rand?: () => number }
function pickWeighted(log: GLogRow[], now: number, o: WeightedOpts): GItem[] {
  const st = itemStates(log, now)
  const stats = kindStatsFromLog(log, now)
  const rand = o.rand ?? Math.random
  const byKind = new Map<string, GItem[]>()
  for (const it of GIFTED_BANK) if (!it.retired && o.types.includes(it.type)) { const k = kindOf(it.id); if (!byKind.has(k)) byKind.set(k, []); byKind.get(k)!.push(it) }
  const lvl: Record<string, number> = {}
  for (const t of o.types) lvl[t] = typeLevel(log, t)
  // no sub-type takes over a whole session (a part with only 2 sub-types, like sentences, may fill up)
  const cap = Math.max(2, Math.ceil(o.n / 4), Math.ceil(o.n / Math.max(1, byKind.size)))
  const used = new Map<string, number>(), taken = new Set<string>(), out: GItem[] = []
  while (out.length < o.n) {
    const ks = [...byKind.keys()].filter((k) => (used.get(k) ?? 0) < cap && byKind.get(k)!.some((it) => !taken.has(it.id)))
    if (!ks.length) break
    const want = o.diffs?.[out.length]
    const w = ks.map((k) => kindWeight(stats[k]) * 0.55 ** (used.get(k) ?? 0) * (want === undefined || byKind.get(k)!.some((it) => !taken.has(it.id) && it.diff === want) ? 1 : 0.1))
    let x = rand() * w.reduce((a, b) => a + b, 0), i = 0
    while (i < ks.length - 1 && (x -= w[i]) > 0) i++
    const k = ks[i], pool = byKind.get(k)!.filter((it) => !taken.has(it.id))
    const it = pickInKind(pool, st, lvl[pool[0].type], want)
    if (!it) { byKind.delete(k); continue }
    out.push(it); taken.add(it.id); used.set(k, (used.get(k) ?? 0) + 1)
  }
  return out
}
export function pickSession(type: GType | 'mixed', log: GLogRow[], n = 12, now = Date.now()): GItem[] {
  countFormats(log)
  const types = type === 'mixed' ? GTYPES : [type]
  return pickWeighted(log, now, { n, types }).sort((a, b) => a.diff - b.diff)
}
/** v5 picker kept for comparison in tests/adaptive-sim.mts */
export function pickSessionOld(type: GType | 'mixed', log: GLogRow[], n = 12, now = Date.now()): GItem[] {
  const st = itemStates(log, now)
  countFormats(log)
  if (type !== 'mixed') return pickForType(type, st, typeLevel(log, type), n, new Set()).sort((a, b) => a.diff - b.diff)
  const types: GType[] = ['analogy', 'sentence', 'word', 'numshape', 'figural']
  const share: Record<GType, number> = { analogy: 2, sentence: 2, word: 2, numshape: 3, figural: 3 }
  const per = Math.max(...Object.values(share)) * Math.ceil(n / 12)
  const taken = new Set<string>()
  const lists = types.map((t) => pickForType(t, st, typeLevel(log, t), share[t] * Math.ceil(n / 12), taken))
  const out: GItem[] = []
  for (let k = 0; out.length < n && k < per; k++) for (const l of lists) if (l[k] && out.length < n) out.push(l[k])
  return out.sort((a, b) => a.diff - b.diff)
}
