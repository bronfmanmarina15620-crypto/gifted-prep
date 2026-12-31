import type { Lang } from './types'

export const PARENTS_PORTAL = 'https://parents.education.gov.il/gifted/primary-education-frameworks/tested-before-c-e/'
export const MANKAL_URL = 'https://apps.education.gov.il/mankal/horaa.aspx?siduri=243'

const d = (s: string) => `<bdi dir="ltr">${s}</bdi>`

export interface FaqItem {
  q: string
  a: string
}

export interface FaqBundle {
  title: string
  lead: string
  sourcesTitle: string
  srcPortal: string
  srcMankal: string
  srcDesc: string
  srcExample: string
  items: FaqItem[]
}

export const FAQ_DATA: Record<Lang, FaqBundle> = {
  he: {
    title: 'שאלות ותשובות להורים: שלב ב׳ 🦉',
    lead: `ריכזנו את השאלות שהורים שואלים הכי הרבה לקראת שלב ב׳ של מבחן המחוננים 2027 (תשפ״ז). כל התשובות מבוססות על המידע הרשמי של משרד החינוך. המועדים עלולים להשתנות, ולכן תמיד כדאי לבדוק גם ב<a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">פורטל ההורים</a>.`,
    sourcesTitle: 'מקורות רשמיים (קישורים לאתר משרד החינוך):',
    srcPortal: 'פורטל ההורים: מבחנים לתלמידי ג׳–ה׳',
    srcMankal: 'חוזר מנכ"ל: מבחנים בשפה מותאמת (עברית קלה / אנגלית / צרפתית / רוסית)',
    srcDesc: 'תיאור מבחן שלב ב׳ (PDF)',
    srcExample: 'מבחן הדגמה שלב ב׳ (PDF)',
    items: [
      {
        q: 'באיזו כיתה נבחנים למחוננים (א׳, ב׳, ג׳ או ד׳), ומה ההבדל בין שלב א׳ לשלב ב׳?',
        a: `<ul class="faq-ul">
    <li><b>כיתה א׳:</b> עדיין אין מבחני איתור של משרד החינוך. אפשר ליהנות מחידות חשיבה ומשחקי היגיון בכיף.</li>
    <li><b>כיתה ב׳ (המועד הרשמי בחברה היהודית):</b> כל הכיתה עושה בבית הספר את <b>שלב א׳</b> (מבחן סינון). כ־15% מכל כיתה מופנים ממנו ל<b>שלב ב׳</b> — מבחן האיתור עצמו במרכז בחינה אזורי אחר הצהריים. (בחברה הערבית, הדרוזית, הבדואית והצ׳רקסית שלב א׳ מתקיים בכיתה ג׳).</li>
    <li><b>כיתה ג׳ וד׳:</b> אין מבחן כיתתי דרך בית הספר, ולכן המחנכת לא מעדכנת על כך. מי שרוצה לגשת מגיש בקשה עצמאית בפורטל ההורים של משרד החינוך.</li></ul>`,
      },
      {
        q: 'למה אפשר לגשת למבחן שלב ב׳ גם בכיתה ג׳ או ד׳, והאם פספסנו משהו אם המורה לא עדכנה?',
        a: `<ul class="faq-ul">
    <li>לא פספסתם כלום — בכיתה ג׳ וד׳ הרישום הוא ביוזמת ההורים בלבד דרך <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">פורטל ההורים</a>.</li>
    <li>יש שתי סיבות עיקריות לגשת בכיתה ג׳ או ד׳:
      <ul class="faq-ul">
      <li><b>בשלות גדולה יותר (נבחנים לראשונה):</b> משרד החינוך מאפשר להורים לבחור שהילד ייגש לראשונה בכיתה ג׳ במקום בכיתה ב׳, ומציין שהאיתור יעיל יותר כשהילד בשל יותר רגשית וקוגניטיבית.</li>
      <li><b>מבחן חוזר:</b> ילד שניגש בכיתה ב׳ ולא עבר יכול לבקש מבחן חוזר בשלב ב׳ בכיתה ג׳ או ד׳ (עד פעמיים בסך הכול ביסודי, לא באותה שנה).</li></ul></li>
    <li>הבקשות לכיתות ג׳–ד׳ פתוחות השנה מ־${d('23.11.2026')} ועד ${d('31.1.2027')}, והמבחן מתקיים במרץ–אפריל 2027.</li></ul>`,
      },
      {
        q: 'מהם המועדים החשובים השנה?',
        a: `<ul class="faq-ul">
    <li>מבחן שלב א׳ בבית הספר: יום שני, ${d('30.11.2026')}.</li>
    <li>מכתב מבית הספר אם הילד הופנה לשלב ב׳: בין ${d('22.12.2026')} ל־${d('30.12.2026')}.</li>
    <li>המועד האחרון להגיש בקשה או ערעור לשלב ב׳: יום ראשון, ${d('31.1.2027')}.</li>
    <li>הזימון למבחן מגיע במהלך פברואר, עד ${d('17.2.2027')}.</li>
    <li>מבחן שלב ב׳: מרץ–אפריל 2027, במרכזי בחינה אזוריים, בשעות אחר הצהריים.</li>
    <li>התשובה אם הילד התקבל לתוכנית: במהלך יוני 2027.</li></ul>`,
      },
      {
        q: 'עד מתי אפשר להגיש ערעור או בקשה לשלב ב׳?',
        a: `<p>המועד האחרון לכולם הוא יום ראשון, ${d('31.1.2027')}. מועד הפתיחה תלוי בכיתה:</p>
    <ul class="faq-ul">
    <li><b>כיתה ב׳ (השנתון שנבחן לראשונה):</b> מ־${d('30.12.2026')} ועד ${d('31.1.2027')}. זה כולל ערעור על תוצאות שלב א׳ ובקשה לשלב ב׳.</li>
    <li><b>כיתה ג׳ (השנתון שנבחן בעבר):</b> מ־${d('23.11.2026')} ועד ${d('31.1.2027')}. זה כולל בקשה לשלב ב׳ ראשון, או ערעור ובקשה למבחן חוזר.</li></ul>
    <p>ההגשה היא רק ב<a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">פורטל ההורים</a>, ובלי עלות. לפי משרד החינוך, פניות שמגיעות אחרי המועד לא יטופלו.</p>`,
      },
      {
        q: 'הילד לא הופנה לשלב ב׳. מה אפשר לעשות?',
        a: `<p>אפשר להגיש ערעור על תוצאות שלב א׳ ולבקש שהילד ייבחן בשלב ב׳. גם הורים שבית הספר שלהם לא ערך את שלב א׳, או שהילד לא נבחן בו, יכולים להגיש בקשה לשלב ב׳.</p>`,
      },
      {
        q: 'איך מגישים ערעור או בקשה?',
        a: `<p>רק בפנייה מקוונת ב<a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">פורטל ההורים של משרד החינוך</a>. בבקשה בוחרים את סוג המבחן:</p>
    <ul class="faq-ul">
    <li>מבחן רגיל</li>
    <li>מבחן בתנאים מותאמים (לילדים עם צרכים מיוחדים, למשל לקות למידה או הפרעת קשב וריכוז). לבקשה כזו מצרפים מסמכים, כמו דוח אבחון וחוות דעת של המורה או היועצת.</li>
    <li>מבחן בשפה מותאמת (לעולים חדשים, תושבים חוזרים או תלמידים שלמדו במסגרת שאינה דוברת עברית או ערבית)</li></ul>
    <p>הרישום לשלב ב׳ וההשתתפות בו בבית הספר היסודי לא עולים כסף.</p>`,
      },
      {
        q: 'האם אפשר להיבחן בשפה אחרת?',
        a: `<ul class="faq-ul">
    <li><b>בערבית:</b> בחברה הערבית, הדרוזית, הבדואית והצ׳רקסית המבחן מתקיים באופן רגיל בערבית, ושלב א׳ נערך בכיתה ג׳.</li>
    <li><b>בעברית קלה או בתרגום:</b> לפי <a href="${MANKAL_URL}" target="_blank" rel="noopener">חוזר מנכ"ל של משרד החינוך</a>, עולים חדשים, תושבים חוזרים ותלמידים שלמדו באחת משתי השנים שלפני המבחן במסגרת שלא דוברת עברית או ערבית יכולים לבקש להיבחן בשלב ב׳ ב<b>עברית קלה</b>, או במבחן מתורגם ל<b>אנגלית, צרפתית או רוסית בלבד</b>.</li>
    <li><b>איך מבקשים?</b> מגישים בקשה מקוונת ב<a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">פורטל ההורים</a>, ומצרפים אישור רשמי על תאריך העלייה, תאריך החזרה לארץ או הלימודים בחו"ל.</li></ul>`,
      },
      {
        q: 'איך יודעים שהבקשה נקלטה, ומתי מגיע הזימון?',
        a: `<ul class="faq-ul">
    <li>ילד שבית הספר הפנה לשלב ב׳: ההורים מקבלים מסרון שמאשר שהדיווח נקלט. אם המסרון לא הגיע, כדאי לבדוק מול מוקד השירות להורים בין ${d('30.12.2026')} ל־${d('14.1.2027')}.</li>
    <li>הורים שהגישו בקשה בפורטל: כדאי לעקוב אחרי תשובת האגף עד ${d('3.2.2027')}.</li>
    <li>הזימון למבחן מגיע מהגוף הבוחן במהלך פברואר, עד ${d('17.2.2027')}.</li></ul>`,
      },
      {
        q: 'איך בנוי מבחן שלב ב׳?',
        a: `<p>זה מבחן שבודק יכולות חשיבה כלליות. הוא בנוי מפרקים, ובכל פרק כ־10 שאלות עם זמן מוקצב. כל השאלות הן שאלות רב־ברירה, ובוחרים תשובה אחת.</p>
    <p>דוגמאות לפרקים:</p>
    <ul class="faq-ul">
    <li>מה הקשר בין המילים? (אנלוגיות)</li>
    <li>מהן המילים החסרות במשפט? (השלמת משפטים)</li>
    <li>מה הפתרון לבעיה? (בעיות מילוליות)</li>
    <li>מה המספר החסר בצורה? (סדרות חשבוניות)</li>
    <li>מה הצורה הבאה? (סדרות צורניות)</li></ul>
    <p>משרד החינוך יכול להוסיף פרקים נוספים. בתיאור הרשמי של תשפ״ו נכתב שאורך המבחן 70 דקות.</p>`,
      },
      {
        q: 'איפה מסמנים את התשובות?',
        a: `<p>בתוך חוברת המבחן עצמה, במשבצת שליד התשובה, ואין דף תשובות נפרד. בתיאור הרשמי של תשפ״ו כתוב שמשחירים את המשבצת בעיפרון, ובמבחן ההדגמה של תשפ״ה כתוב שמסמנים X. לכן הכי בטוח להקריא לילד את ההוראות שכתובות בחוברת ביום המבחן ולפעול לפיהן. בכל מקרה מסמנים רק תשובה אחת בכל שאלה.</p>`,
      },
      {
        q: 'מה עושים כשלא יודעים תשובה?',
        a: `<p>לפי ההנחיות הרשמיות, כדאי לענות על כל השאלות בפרק, ואם לא יודעים, מותר לנחש. אם נשאר זמן לפני סוף הפרק, כדאי לחזור לשאלות שלא נפתרו. אפשר גם לסמן שאלה קשה, להמשיך הלאה ולחזור אליה אחר כך.</p>`,
      },
      {
        q: 'האם מקבלים את הציון של שלב ב׳?',
        a: `<p>לא. ההורים מקבלים רק תשובה אם הילד מתאים לתוכניות לפי רף הקבלה, או לא. לתוכניות למחוננים נבחרים ילדים שהגיעו לאחוזון הארצי של כ־97 ומעלה בשנתון שלהם.</p>`,
      },
      {
        q: 'כמה פעמים אפשר להיבחן בשלב ב׳?',
        a: `<p>לפי משרד החינוך, אפשר להיבחן בשלב ב׳ פעם אחת, ועוד פעם אחת במבחן חוזר. כלומר, פעמיים בסך הכול בבית הספר היסודי. אי אפשר להיבחן פעמיים באותה שנת לימודים.</p>`,
      },
      {
        q: 'איך כדאי לתרגל בלי לחץ?',
        a: `<ul class="faq-ul">
    <li>בערך 20 דקות ביום, וזה מספיק.</li>
    <li>המטרה היא להכיר את סוגי השאלות ולהגיע רגועים, לא לשנן.</li>
    <li>כדאי לתרגל גם על נייר ובעיפרון, כי המבחן האמיתי הוא חוברת.</li>
    <li>מדי פעם כדאי לעשות מבחן דמה עם שעון, כדי להתרגל לזמן.</li>
    <li>אם משהו קשה, עוצרים, מסבירים ברוגע ומנסים שוב ביום אחר.</li></ul>`,
      },
      {
        q: 'האם האתר "חושבים בכיף" רשמי?',
        a: `<p>לא. "חושבים בכיף" הוא אתר תרגול חינמי שבנתה אמא, והוא לא קשור למשרד החינוך. כל השאלות באתר נכתבו במיוחד בשבילו. האתר לא אוסף מידע ולא מבטיח הצלחה במבחן.</p>`,
      },
    ],
  },

  ar: {
    title: 'أسئلة وأجوبة للأهل: المرحلة ب 🦉',
    lead: `جمعنا هنا أكثر الأسئلة التي يطرحها الأهل استعداداً للمرحلة ب من امتحان الموهوبين 2027. جميع الإجابات مبنية على المعلومات الرسمية لوزارة التربية والتعليم. قد تتغير المواعيد، لذلك يُنصح دائماً بالتحقق أيضاً في <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">بوابة الأهل</a>.`,
    sourcesTitle: 'مصادر رسمية (روابط لموقع وزارة التربية والتعليم):',
    srcPortal: 'بوابة الأهل: امتحانات لطلاب الصفوف الثالث حتى الخامس',
    srcMankal: 'منشور المدير العام: امتحانات بلغة ملائمة (عبرية سهلة / إنجليزية / فرنسية / روسية)',
    srcDesc: 'وصف امتحان المرحلة ب (PDF)',
    srcExample: 'نموذج امتحان المرحلة ب (PDF)',
    items: [
      {
        q: 'في أي صف يُجرى امتحان الموهوبين (الأول، الثاني، الثالث أم الرابع)، وما الفرق بين المرحلة أ والمرحلة ب؟',
        a: `<ul class="faq-ul">
    <li><b>الصف الأول:</b> لا توجد بعد امتحانات تشخيص من وزارة التربية والتعليم. يمكن الاستمتاع بألغاز التفكير وألعاب المنطق بمرح.</li>
    <li><b>الصف الثاني (الموعد الرسمي في المجتمع اليهودي):</b> يتقدم الصف كله في المدرسة إلى <b>المرحلة أ</b> (امتحان تصفية). يتم توجيه نحو 15% من كل صف إلى <b>المرحلة ب</b> — وهو امتحان التشخيص نفسه في مركز امتحان إقليمي بعد الظهر. (في المجتمع العربي والدرزي والبدوي والشركسي تُجرى المرحلة أ في <b>الصف الثالث</b>).</li>
    <li><b>الصف الثالث والرابع:</b> في المدارس التي تُجرى فيها المرحلة أ في الصف الثاني، لا يوجد امتحان صفي في الثالث أو الرابع ولذلك لا تُبلغ المعلمة عنه. من يرغب في التقدم يقدم طلباً مستقلاً عبر بوابة الأهل التابعة لوزارة التربية والتعليم.</li></ul>`,
      },
      {
        q: 'لماذا يمكن التقدم لامتحان المرحلة ب أيضاً في الصف الثالث أو الرابع، وهل فاتنا شيء إذا لم تُبلغ المعلمة؟',
        a: `<ul class="faq-ul">
    <li>لم يفتكم شيء — في الصفين الثالث والرابع (في المجتمع اليهودي) يكون التسجيل بمبادرة الأهل فقط عبر <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">بوابة الأهل</a>.</li>
    <li>هناك سببان رئيسيان للتقدم في الصف الثالث أو الرابع:
      <ul class="faq-ul">
      <li><b>نضج أكبر (التقدم لأول مرة):</b> تتيح وزارة التربية والتعليم للأهل اختيار أن يتقدم الطفل لأول مرة في الصف الثالث بدلاً من الثاني، وتشير إلى أن التشخيص يكون أكثر دقة عندما يكون الطفل أكثر نضجاً عاطفياً وإدراكياً.</li>
      <li><b>امتحان إعادة:</b> الطفل الذي تقدم في الصف الثاني ولم يجتز يمكنه طلب امتحان إعادة في المرحلة ب في الصف الثالث أو الرابع (مرتان كحد أقصى في المرحلة الابتدائية، وليس في نفس السنة الدراسية).</li></ul></li>
    <li>الطلبات للصفوف الثالث والرابع مفتوحة هذا العام من ${d('23.11.2026')} حتى ${d('31.1.2027')}، ويُعقد الامتحان في آذار–نيسان 2027.</li></ul>`,
      },
      {
        q: 'ما هي المواعيد المهمة هذا العام؟',
        a: `<ul class="faq-ul">
    <li>امتحان المرحلة أ في المدرسة: الاثنين ${d('30.11.2026')}.</li>
    <li>رسالة من المدرسة إذا تم توجيه الطفل للمرحلة ب: بين ${d('22.12.2026')} و${d('30.12.2026')}.</li>
    <li>الموعد الأخير لتقديم طلب أو استئناف للمرحلة ب: الأحد ${d('31.1.2027')}.</li>
    <li>تصل الدعوة للامتحان خلال شهر شباط، حتى ${d('17.2.2027')}.</li>
    <li>امتحان المرحلة ب: آذار–نيسان 2027، في مراكز امتحان إقليمية، في ساعات بعد الظهر.</li>
    <li>الرد حول قبول الطفل في البرنامج: خلال حزيران 2027.</li></ul>`,
      },
      {
        q: 'حتى متى يمكن تقديم استئناف أو طلب للمرحلة ب؟',
        a: `<p>الموعد الأخير للجميع هو الأحد ${d('31.1.2027')}. ويعتمد موعد فتح التقديم على الصف:</p>
    <ul class="faq-ul">
    <li><b>الصف الثاني (الفوج الذي يُمتحن لأول مرة):</b> من ${d('30.12.2026')} حتى ${d('31.1.2027')}. ويشمل الاستئناف على نتائج المرحلة أ وطلب التقدم للمرحلة ب.</li>
    <li><b>الصف الثالث (الفوج الذي امتُحن سابقاً):</b> من ${d('23.11.2026')} حتى ${d('31.1.2027')}. ويشمل طلب المرحلة ب لأول مرة، أو استئناف وطلب امتحان إعادة.</li></ul>
    <p>التقديم يتم فقط عبر <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">بوابة الأهل</a>، وهو مجاني تماماً. وبحسب وزارة التربية والتعليم، لن تُعالج الطلبات التي تصل بعد الموعد النهائي.</p>`,
      },
      {
        q: 'لم يتم توجيه طفلي إلى المرحلة ب. ماذا يمكننا أن نفعل؟',
        a: `<p>يمكن تقديم استئناف على نتائج المرحلة أ وطلب أن يتقدم الطفل لامتحان المرحلة ب. كما يمكن للأهل الذين لم تُجرِ مدرستهم امتحان المرحلة أ، أو لم يشارك فيه الطفل، تقديم طلب للمرحلة ب.</p>`,
      },
      {
        q: 'كيف نقدم استئنافاً أو طلباً؟',
        a: `<p>فقط عبر طلب إلكتروني في <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">بوابة الأهل لوزارة التربية والتعليم</a>. في الطلب تختارون نوع الامتحان:</p>
    <ul class="faq-ul">
    <li>امتحان عادي</li>
    <li>امتحان بشروط ملائمة (للأطفال ذوي الاحتياجات الخاصة، مثل صعوبات التعلم أو اضطراب نقص الانتباه). يُرفق بالطلب مستندات مثل تقرير تشخيص وتوصية من المعلمة أو المستشارة.</li>
    <li>امتحان بلغة ملائمة (للقادمين الجدد، العائدين، أو الطلاب الذين تعلموا في إطار غير ناطق بالعبرية أو العربية)</li></ul>
    <p>التسجيل للمرحلة ب والمشاركة فيها في المرحلة الابتدائية مجانيان بالكامل.</p>`,
      },
      {
        q: 'هل يمكن التقدم للامتحان بلغة أخرى؟',
        a: `<ul class="faq-ul">
    <li><b>بالعربية:</b> في المجتمع العربي والدرزي والبدوي والشركسي يُجرى الامتحان بشكل اعتيادي باللغة العربية، وتُعقد المرحلة أ في الصف الثالث.</li>
    <li><b>بالعبرية السهلة أو بترجمة:</b> وفقاً <a href="${MANKAL_URL}" target="_blank" rel="noopener">لمنشور المدير العام لوزارة التربية والتعليم</a>، يمكن للقادمين الجدد والمواطنين العائدين والطلاب الذين درسوا خلال إحدى السنتين السابقتين للامتحان في إطار تعليمي غير ناطق بالعبرية أو العربية، طلب التقدم للمرحلة ب بـ<b>العبرية السهلة</b>، أو بامتحان مترجم إلى <b>الإنجليزية أو الفرنسية أو الروسية فقط</b>.</li>
    <li><b>كيف نقدم الطلب؟</b> عبر الإنترنت في <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">بوابة الأهل</a>، مع إرفاق مستند رسمي يثبت تاريخ القدوم، تاريخ العودة إلى البلاد، أو الدراسة في الخارج.</li></ul>`,
      },
      {
        q: 'كيف نعرف أن الطلب قد استُلم، ومتى تصل الدعوة للامتحان؟',
        a: `<ul class="faq-ul">
    <li>الطفل الذي وجهته المدرسة للمرحلة ب: يتلقى الأهل رسالة نصية تؤكد استلام التبليغ. إذا لم تصل الرسالة، يُنصح بالتواصل مع مركز خدمة الأهل بين ${d('30.12.2026')} و${d('14.1.2027')}.</li>
    <li>الأهل الذين قدموا طلباً في البوابة: يُنصح بمتابعة رد القسم حتى ${d('3.2.2027')}.</li>
    <li>تصل الدعوة للامتحان من الجهة الممتحِنة خلال شهر شباط، حتى ${d('17.2.2027')}.</li></ul>`,
      },
      {
        q: 'كيف يُبنى امتحان المرحلة ب؟',
        a: `<p>إنه امتحان يفحص قدرات التفكير العامة. يتكون من أقسام، وفي كل قسم نحو 10 أسئلة بزمن محدد. جميع الأسئلة من نوع الاختيار من متعدد، ويُختار جواب واحد فقط.</p>
    <p>أمثلة على الأقسام:</p>
    <ul class="faq-ul">
    <li>ما العلاقة بين الكلمات؟ (التناظر اللفظي)</li>
    <li>ما الكلمات الناقصة في الجملة؟ (إكمال الجمل)</li>
    <li>ما حل المسألة؟ (المسائل الكلامية)</li>
    <li>ما العدد الناقص في الشكل؟ (المتواليات العددية)</li>
    <li>ما الشكل التالي؟ (متواليات الأشكال)</li></ul>
    <p>يمكن لوزارة التربية والتعليم إضافة أقسام أخرى. في الوصف الرسمي للعام الماضي ذُكر أن مدة الامتحان 70 دقيقة.</p>`,
      },
      {
        q: 'أين نؤشّر على الإجابات؟',
        a: `<p>داخل كتيّب الامتحان نفسه، في المربع المجاور للإجابة، ولا توجد ورقة إجابات منفصلة. في الوصف الرسمي ذُكر أنه يتم تظليل المربع بقلم رصاص، وفي نموذج الامتحان ذُكر وضع إشارة X. لذلك من الأفضل دائماً قراءة التعليمات المكتوبة في الكتيّب يوم الامتحان والعمل وفقها. وفي كل الأحوال نختار إجابة واحدة فقط لكل سؤال.</p>`,
      },
      {
        q: 'ماذا نفعل عندما لا نعرف الإجابة؟',
        a: `<p>بحسب التعليمات الرسمية، يُنصح بالإجابة عن جميع الأسئلة في القسم، وإذا لم نعرف يُسمح بالتخمين. إذا بقي وقت قبل نهاية القسم، نعود للأسئلة التي لم تُحل. ويمكن أيضاً وضع علامة على السؤال الصعب والانتقال للتالي ثم العودة إليه لاحقاً.</p>`,
      },
      {
        q: 'هل نحصل على علامة المرحلة ب؟',
        a: `<p>لا. يتلقى الأهل فقط رداً يوضح ما إذا كان الطفل ملائماً للبرامج وفق حد القبول أم لا. يُختار لبرامج الموهوبين الأطفال الذين وصلوا إلى النسبة المئوية القطرية نحو 97% فما فوق في فوجهم العمري.</p>`,
      },
      {
        q: 'كم مرة يمكن التقدم للمرحلة ب؟',
        a: `<p>بحسب وزارة التربية والتعليم، يمكن التقدم للمرحلة ب مرة واحدة، ومرة إضافية في امتحان إعادة. أي مرتين في المجموع خلال المرحلة الابتدائية. ولا يمكن التقدم مرتين في نفس السنة الدراسية.</p>`,
      },
      {
        q: 'كيف نتدرب من دون ضغط؟',
        a: `<ul class="faq-ul">
    <li>نحو 20 دقيقة يومياً، وهذا يكفي تماماً.</li>
    <li>الهدف هو التعرف على أنواع الأسئلة والوصول بهدوء، وليس الحفظ.</li>
    <li>يُنصح بالتدرب أيضاً على الورق وبقلم رصاص، لأن الامتحان الحقيقي عبارة عن كتيّب.</li>
    <li>من حين لآخر يُفضل عمل امتحان تجريبي مع ساعة، للتعود على الوقت.</li>
    <li>إذا كان هناك سؤال صعب، نتوقف، نشرح بهدوء ونحاول مجدداً في يوم آخر.</li></ul>`,
      },
      {
        q: 'هل موقع حوشفيم بكيف رسمي؟',
        a: `<p>لا. موقع حوشفيم بكيف هو موقع تدريب مجاني أنشأته أم، ولا علاقة له بوزارة التربية والتعليم. جميع الأسئلة كُتبت خصيصاً له. الموقع لا يجمع أي بيانات ولا يضمن النجاح في الامتحان.</p>`,
      },
    ],
  },

  ru: {
    title: 'Вопросы и ответы для родителей: этап Б 🦉',
    lead: `Мы собрали самые частые вопросы родителей перед этапом Б экзамена для одарённых детей 2027 года. Все ответы основаны на официальных данных Министерства просвещения Израиля. Даты могут меняться, поэтому всегда стоит дополнительно проверить их на <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">портале родителей</a>.`,
    sourcesTitle: 'Официальные источники (ссылки на сайт Министерства просвещения):',
    srcPortal: 'Портал родителей: экзамены для учеников 3–5 классов',
    srcMankal: 'Циркуляр гендиректора: экзамен на адаптированном языке (лёгкий иврит / английский / французский / русский)',
    srcDesc: 'Описание экзамена этапа Б (PDF)',
    srcExample: 'Демонстрационный вариант этапа Б (PDF)',
    items: [
      {
        q: 'В каком классе сдают экзамен для одарённых (1, 2, 3 или 4), и чем этап А отличается от этапа Б?',
        a: `<ul class="faq-ul">
    <li><b>1 класс:</b> отборочных экзаменов Министерства просвещения ещё нет. Можно просто с удовольствием решать логические задачки и головоломки.</li>
    <li><b>2 класс (официальный срок в еврейском секторе):</b> весь класс пишет в школе <b>этап А</b> (отборочный тест). Около 15% учеников каждого класса направляют на <b>этап Б</b> — основной экзамен, который проходит во второй половине дня в региональном центре. (В арабском, друзском, бедуинском и черкесском секторах этап А проводится в 3 классе).</li>
    <li><b>3 и 4 классы:</b> школьного экзамена всем классом уже нет, поэтому классный руководитель об этом не сообщает. Если родители хотят, чтобы ребёнок сдавал, они подают заявку самостоятельно через портал родителей Министерства просвещения.</li></ul>`,
      },
      {
        q: 'Почему можно сдавать этап Б в 3 или 4 классе, и пропустили ли мы что-то, если учитель не предупредил?',
        a: `<ul class="faq-ul">
    <li>Вы ничего не пропустили — в 3 и 4 классах запись происходит только по инициативе родителей через <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">портал родителей</a>.</li>
    <li>Есть две основные причины сдавать в 3 или 4 классе:
      <ul class="faq-ul">
      <li><b>Большая зрелость (сдача впервые):</b> Министерство просвещения разрешает родителям выбрать первую сдачу в 3 классе вместо 2-го и отмечает, что выявление способностей эффективнее, когда ребёнок более зрелый эмоционально и когнитивно.</li>
      <li><b>Повторный экзамен:</b> ребёнок, который сдавал во 2 классе и не прошёл, может подать заявку на пересдачу этапа Б в 3 или 4 классе (всего до двух раз за начальную школу, но не в один учебный год).</li></ul></li>
    <li>Заявки для 3–4 классов открыты в этом году с ${d('23.11.2026')} по ${d('31.1.2027')}, а сам экзамен проходит в марте–апреле 2027 года.</li></ul>`,
      },
      {
        q: 'Какие важные даты в этом учебном году?',
        a: `<ul class="faq-ul">
    <li>Этап А в школе: понедельник, ${d('30.11.2026')}.</li>
    <li>Письмо из школы, если ребёнка направили на этап Б: с ${d('22.12.2026')} по ${d('30.12.2026')}.</li>
    <li>Последний день подачи заявки или апелляции на этап Б: воскресенье, ${d('31.1.2027')}.</li>
    <li>Приглашение на экзамен приходит в феврале, до ${d('17.2.2027')}.</li>
    <li>Экзамен этапа Б: март–апрель 2027 года, в региональных центрах, во второй половине дня.</li>
    <li>Ответ о зачислении в программу: в июне 2027 года.</li></ul>`,
      },
      {
        q: 'До какого числа можно подать апелляцию или заявку на этап Б?',
        a: `<p>Последний срок для всех — воскресенье, ${d('31.1.2027')}. Дата открытия зависит от класса:</p>
    <ul class="faq-ul">
    <li><b>2 класс (год первой сдачи):</b> с ${d('30.12.2026')} по ${d('31.1.2027')}. Это включает апелляцию на результаты этапа А и заявку на этап Б.</li>
    <li><b>3 класс (поток, сдававший ранее):</b> с ${d('23.11.2026')} по ${d('31.1.2027')}. Это включает заявку на первый этап Б либо апелляцию и заявку на повторный экзамен.</li></ul>
    <p>Подача — только онлайн через <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">портал родителей</a>, бесплатно. По правилам Министерства просвещения, обращения, поданные после срока, не рассматриваются.</p>`,
      },
      {
        q: 'Ребёнка не направили на этап Б. Что можно сделать?',
        a: `<p>Можно подать апелляцию на результаты этапа А и попросить допустить ребёнка к этапу Б. Родители, в чьей школе этап А не проводился или ребёнок его пропустил, также могут подать заявку на этап Б.</p>`,
      },
      {
        q: 'Как подать апелляцию или заявку?',
        a: `<p>Только онлайн через <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">портал родителей Министерства просвещения</a>. В заявке выбирают тип экзамена:</p>
    <ul class="faq-ul">
    <li>Обычный экзамен</li>
    <li>Экзамен с особыми условиями (для детей с особыми потребностями, например с трудностями обучения или СДВГ). К такой заявке прикладывают документы: заключение диагностики и характеристику от учителя или школьного консультанта.</li>
    <li>Экзамен на адаптированном языке (для новых репатриантов, возвращающихся граждан или учеников, учившихся не на иврите и не на арабском)</li></ul>
    <p>Регистрация и участие в этапе Б в начальной школе полностью бесплатны.</p>`,
      },
      {
        q: 'Можно ли сдавать экзамен на другом языке?',
        a: `<ul class="faq-ul">
    <li><b>На арабском:</b> в арабском, друзском, бедуинском и черкесском секторах экзамен проводится на арабском языке в обычном порядке, а этап А проходит в 3 классе.</li>
    <li><b>На лёгком иврите или в переводе:</b> согласно <a href="${MANKAL_URL}" target="_blank" rel="noopener">циркуляру гендиректора Министерства просвещения</a>, новые репатрианты, возвращающиеся жители и ученики, которые в один из двух лет до экзамена учились не на иврите и не на арабском, могут попросить этап Б на <b>лёгком иврите</b> или переведённый только на <b>английский, французский или русский язык</b>.</li>
    <li><b>Как подать запрос?</b> Онлайн через <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">портал родителей</a>, приложив официальное подтверждение даты репатриации, даты возвращения в Израиль или учёбы за границей.</li></ul>`,
      },
      {
        q: 'Как узнать, что заявка принята, и когда придёт приглашение?',
        a: `<ul class="faq-ul">
    <li>Если ребёнка направила школа: родители получают SMS-подтверждение. Если SMS не пришло, стоит обратиться в службу поддержки родителей с ${d('30.12.2026')} по ${d('14.1.2027')}.</li>
    <li>Если вы подали заявку на портале: следите за ответом отдела до ${d('3.2.2027')}.</li>
    <li>Приглашение на экзамен приходит от экзаменационной организации в феврале, до ${d('17.2.2027')}.</li></ul>`,
      },
      {
        q: 'Как устроен экзамен этапа Б?',
        a: `<p>Это тест на общие мыслительные способности. Он состоит из разделов, в каждом около 10 заданий с ограниченным временем. Все задания с выбором ответа — нужно выбрать один правильный вариант.</p>
    <p>Примеры разделов:</p>
    <ul class="faq-ul">
    <li>Какая связь между словами? (аналогии)</li>
    <li>Какие слова пропущены в предложении? (дополнение предложений)</li>
    <li>Каково решение задачи? (текстовые задачи)</li>
    <li>Какого числа не хватает в фигуре? (числовые закономерности)</li>
    <li>Какая фигура следующая? (фигурные ряды)</li></ul>
    <p>Министерство просвещения может добавить и другие разделы. В официальном описании прошлого года указана длительность экзамена — 70 минут.</p>`,
      },
      {
        q: 'Где отмечаются ответы?',
        a: `<p>Прямо в самой экзаменационной тетради, в квадратике рядом с ответом — отдельного бланка ответов нет. В одних официальных материалах указано закрашивать квадратик карандашом, в других — ставить крестик X. Поэтому надёжнее всего в день экзамена внимательно прочитать инструкцию в тетради и следовать ей. В любом случае в каждом вопросе отмечают только один ответ.</p>`,
      },
      {
        q: 'Что делать, если не знаешь ответ?',
        a: `<p>По официальным рекомендациям лучше ответить на все вопросы раздела: если ребёнок не уверен, угадывать можно. Если до конца раздела осталось время, стоит вернуться к пропущенным заданиям. Можно также пометить трудный вопрос, пойти дальше и вернуться к нему позже.</p>`,
      },
      {
        q: 'Сообщают ли балл за этап Б?',
        a: `<p>Нет. Родители получают только ответ, подходит ли ребёнок для программ по проходному порогу или нет. В программы для одарённых отбирают детей, попавших примерно в верхние 3% (97-й процентиль и выше) по стране в своей возрастной группе.</p>`,
      },
      {
        q: 'Сколько раз можно сдавать этап Б?',
        a: `<p>По правилам Министерства просвещения этап Б можно сдавать один раз и ещё один раз на повторном экзамене — то есть всего дважды за начальную школу. Два раза в одном учебном году сдавать нельзя.</p>`,
      },
      {
        q: 'Как заниматься спокойно и без стресса?',
        a: `<ul class="faq-ul">
    <li>Около 20 минут в день — этого вполне достаточно.</li>
    <li>Цель — познакомиться с типами заданий и прийти спокойными, а не зазубривать.</li>
    <li>Полезно тренироваться и на бумаге с карандашом, ведь настоящий экзамен проходит в тетради.</li>
    <li>Время от времени стоит делать пробный тест с таймером, чтобы привыкнуть к темпу.</li>
    <li>Если что-то не получается — остановитесь, спокойно объясните и попробуйте снова в другой день.</li></ul>`,
      },
      {
        q: 'Является ли сайт Хошвим бе-Кейф официальным?',
        a: `<p>Нет. Хошвим бе-Кейф — это бесплатный тренажёр, который сделала мама, и он никак не связан с Министерством просвещения. Все задания написаны специально для этого сайта. Сайт не собирает никаких данных и не гарантирует успех на экзамене.</p>`,
      },
    ],
  },

  en: {
    title: 'Parent FAQ: Stage B 🦉',
    lead: `Here are the questions parents ask most often ahead of Stage B of Israel's 2027 gifted test. Every answer is based on official Ministry of Education information. Dates can change, so it is always best to double-check the <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">Parents Portal</a> as well.`,
    sourcesTitle: 'Official sources (links to the Ministry of Education website):',
    srcPortal: 'Parents Portal: Tests for Grades 3–5',
    srcMankal: 'Director General Circular: Language-adapted tests (Easy Hebrew / English / French / Russian)',
    srcDesc: 'Stage B Test Description (PDF)',
    srcExample: 'Stage B Sample Test (PDF)',
    items: [
      {
        q: 'Which grade takes the gifted test (Grade 1, 2, 3, or 4), and what is the difference between Stage A and Stage B?',
        a: `<ul class="faq-ul">
    <li><b>Grade 1:</b> There are no Ministry of Education screening tests yet. Kids can simply enjoy thinking puzzles and logic games for fun.</li>
    <li><b>Grade 2 (the regular year in the Jewish sector):</b> The whole class takes <b>Stage A</b> at school (a screening test). About 15% of each class is referred to <b>Stage B</b> — the main identification test, held in the afternoon at a regional testing center. (In Arab, Druze, Bedouin, and Circassian schools, Stage A takes place in Grade 3.)</li>
    <li><b>Grades 3 and 4:</b> There is no school-wide class test, so the homeroom teacher does not send a notice. Parents who want their child to take Stage B submit an independent request on the Ministry of Education Parents Portal.</li></ul>`,
      },
      {
        q: 'Why can a child take Stage B in Grade 3 or 4, and did we miss anything if the teacher did not mention it?',
        a: `<ul class="faq-ul">
    <li>You did not miss anything — in Grades 3 and 4, registration is initiated by parents only through the <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">Parents Portal</a>.</li>
    <li>There are two main reasons families apply in Grade 3 or 4:
      <ul class="faq-ul">
      <li><b>Greater maturity (first-time test takers):</b> The Ministry allows parents to have their child take the test for the first time in Grade 3 instead of Grade 2, noting that identification is more effective when a child is more emotionally and cognitively ready.</li>
      <li><b>Retest:</b> A child who took Stage B in Grade 2 and did not pass may request a retest in Grade 3 or 4 (up to two attempts total in elementary school, never in the same school year).</li></ul></li>
    <li>Applications for Grades 3–4 are open this year from ${d('23.11.2026')} to ${d('31.1.2027')}, and the test takes place in March–April 2027.</li></ul>`,
      },
      {
        q: 'What are the key dates this year?',
        a: `<ul class="faq-ul">
    <li>Stage A at school: Monday, ${d('30.11.2026')}.</li>
    <li>School letter if your child was referred to Stage B: between ${d('22.12.2026')} and ${d('30.12.2026')}.</li>
    <li>Final deadline to submit a Stage B request or appeal: Sunday, ${d('31.1.2027')}.</li>
    <li>Test invitation arrives during February, by ${d('17.2.2027')}.</li>
    <li>Stage B test: March–April 2027, at regional testing centers in the afternoon.</li>
    <li>Acceptance results: during June 2027.</li></ul>`,
      },
      {
        q: 'Until when can we submit an appeal or request for Stage B?',
        a: `<p>The final deadline for everyone is Sunday, ${d('31.1.2027')}. The opening date depends on the grade:</p>
    <ul class="faq-ul">
    <li><b>Grade 2 (first-time cohort):</b> from ${d('30.12.2026')} to ${d('31.1.2027')}. This includes appeals on Stage A results and requests for Stage B.</li>
    <li><b>Grade 3 (previously tested cohort):</b> from ${d('23.11.2026')} to ${d('31.1.2027')}. This includes a first-time Stage B request, or an appeal and retest request.</li></ul>
    <p>Requests are submitted online only via the <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">Parents Portal</a>, at no cost. According to the Ministry of Education, late requests will not be processed.</p>`,
      },
      {
        q: 'My child was not referred to Stage B. What can we do?',
        a: `<p>You can submit an appeal on the Stage A results and ask for your child to take Stage B. Parents whose school did not hold Stage A, or whose child missed it, can also submit a request for Stage B.</p>`,
      },
      {
        q: 'How do we submit an appeal or request?',
        a: `<p>Online only, through the <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">Ministry of Education Parents Portal</a>. In the form you choose the test type:</p>
    <ul class="faq-ul">
    <li>Regular test</li>
    <li>Test with accommodations (for children with special needs, such as a learning disability or ADHD). Supporting documents are attached, such as an evaluation report and teacher or counselor feedback.</li>
    <li>Language-adapted test (for new immigrants, returning residents, or students who studied in a non-Hebrew, non-Arabic framework)</li></ul>
    <p>Registration and participation in Stage B in elementary school are completely free.</p>`,
      },
      {
        q: 'Can my child take the test in another language?',
        a: `<ul class="faq-ul">
    <li><b>Arabic:</b> In Arab, Druze, Bedouin, and Circassian schools, the regular test is conducted in Arabic, and Stage A takes place in Grade 3.</li>
    <li><b>Easy Hebrew or translated test:</b> Under the Ministry of Education's <a href="${MANKAL_URL}" target="_blank" rel="noopener">Director General Circular</a>, new immigrants, returning residents, and students who studied during one of the two years before the exam in a framework that is neither Hebrew- nor Arabic-speaking may request Stage B in <b>Easy Hebrew</b>, or translated into <b>English, French, or Russian only</b>.</li>
    <li><b>How to apply:</b> Submit the request online through the <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">Parents Portal</a>, attaching official proof of the aliyah date, the return date to Israel, or studies abroad.</li></ul>`,
      },
      {
        q: 'How do we know the request was received, and when does the invitation arrive?',
        a: `<ul class="faq-ul">
    <li>Children referred by their school: parents receive an SMS confirming the referral was logged. If no SMS arrives, check with the parents' service center between ${d('30.12.2026')} and ${d('14.1.2027')}.</li>
    <li>Parents who applied via the portal: follow up on the department's response until ${d('3.2.2027')}.</li>
    <li>The test invitation arrives from the testing body during February, by ${d('17.2.2027')}.</li></ul>`,
      },
      {
        q: 'How is the Stage B test structured?',
        a: `<p>It assesses general reasoning abilities. The test is divided into timed sections of about 10 questions each. All questions are multiple choice, and you choose one answer.</p>
    <p>Examples of sections:</p>
    <ul class="faq-ul">
    <li>What is the relationship between the words? (verbal analogies)</li>
    <li>Which words are missing from the sentence? (sentence completion)</li>
    <li>What is the solution to the problem? (word problems)</li>
    <li>Which number is missing in the shape? (number patterns)</li>
    <li>Which shape comes next? (figural sequences)</li></ul>
    <p>The Ministry of Education may include additional sections. Last year's official description listed a total test length of 70 minutes.</p>`,
      },
      {
        q: 'Where do children mark their answers?',
        a: `<p>Directly inside the test booklet, in the box next to the chosen answer — there is no separate answer sheet. One official guide says to shade the box with a pencil, while the sample booklet says to mark an X. The safest approach is to follow the instructions printed in the booklet on test day. Always mark only one answer per question.</p>`,
      },
      {
        q: 'What should a child do when they do not know an answer?',
        a: `<p>According to official guidelines, it is best to answer every question in the section — guessing is allowed. If time remains before the section ends, go back to skipped questions. A child can also mark a tricky question, move on, and return to it later.</p>`,
      },
      {
        q: 'Do parents receive the Stage B numerical score?',
        a: `<p>No. Parents are only notified whether the child met the threshold for the programs or not. Gifted programs select children who scored around the 97th national percentile or higher in their age cohort.</p>`,
      },
      {
        q: 'How many times can a child take Stage B?',
        a: `<p>Under Ministry of Education rules, a child may take Stage B once, plus one retest — twice in total during elementary school. A child cannot take it twice in the same school year.</p>`,
      },
      {
        q: 'How can we practice without pressure?',
        a: `<ul class="faq-ul">
    <li>About 20 minutes a day is plenty.</li>
    <li>The goal is to get familiar with the question types and arrive calm, not to memorize.</li>
    <li>Practice on paper with a pencil as well, since the real test is a printed booklet.</li>
    <li>Every now and then, try a timed mock test to get comfortable with the pace.</li>
    <li>If something feels hard, pause, explain calmly, and try again another day.</li></ul>`,
      },
      {
        q: 'Is Hoshvim BeKef an official website?',
        a: `<p>No. Hoshvim BeKef is a free practice site built by a mom, and it is not affiliated with the Ministry of Education. Every question was written specifically for this site. It collects no personal data and does not guarantee test success.</p>`,
      },
    ],
  },

  fr: {
    title: 'Questions fréquentes pour les parents : Étape B 🦉',
    lead: `Nous avons rassemblé les questions que les parents posent le plus souvent à l'approche de l'Étape B du test pour enfants surdoués 2027. Toutes les réponses reposent sur les informations officielles du ministère de l'Éducation. Les dates pouvant évoluer, vérifiez toujours sur le <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">portail des parents</a>.`,
    sourcesTitle: 'Sources officielles (liens vers le site du ministère de l\'Éducation) :',
    srcPortal: 'Portail des parents : examens pour les classes de CE2 à CM2',
    srcMankal: 'Circulaire officielle : examens en langue adaptée (hébreu facile / anglais / français / russe)',
    srcDesc: 'Description du test Étape B (PDF)',
    srcExample: 'Exemple de test Étape B (PDF)',
    items: [
      {
        q: 'En quelle classe passe-t-on le test (CP, CE1, CE2 ou CM1), et quelle est la différence entre l\'Étape A et l\'Étape B ?',
        a: `<ul class="faq-ul">
    <li><b>CP (Kitah Alef) :</b> il n'y a pas encore de test du ministère de l'Éducation. Les enfants peuvent simplement s'amuser avec des énigmes et jeux de logique.</li>
    <li><b>CE1 (Kitah Bet, année habituelle dans le secteur juif) :</b> toute la classe passe l'<b>Étape A</b> à l'école (test de présélection). Environ 15 % de chaque classe est orienté vers l'<b>Étape B</b> — le véritable examen, qui a lieu l'après-midi dans un centre régional. (Dans les écoles arabes, druzes, bédouines et circassiennes, l'Étape A a lieu en CE2 / Kitah Gimel.)</li>
    <li><b>CE2 et CM1 (Kitah Gimel et Dalet) :</b> il n'y a plus de test collectif à l'école, donc l'enseignante n'en informe pas les familles. Les parents qui souhaitent inscrire leur enfant font une demande directe sur le portail des parents du ministère.</li></ul>`,
      },
      {
        q: 'Pourquoi peut-on passer l\'Étape B en CE2 ou CM1, et avons-nous raté quelque chose si l\'enseignante n\'en a pas parlé ?',
        a: `<ul class="faq-ul">
    <li>Vous n'avez rien raté : en CE2 et CM1, l'inscription se fait uniquement à l'initiative des parents sur le <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">portail des parents</a>.</li>
    <li>Il y a deux raisons principales :
      <ul class="faq-ul">
      <li><b>Une plus grande maturité (première présentation) :</b> le ministère permet aux parents de présenter leur enfant pour la première fois en CE2 plutôt qu'en CE1, en indiquant que l'identification est plus fiable lorsque l'enfant est plus mûr sur le plan émotionnel et cognitif.</li>
      <li><b>Nouvel essai :</b> un enfant qui a passé l'Étape B en CE1 sans être retenu peut demander à la repasser en CE2 ou en CM1 (deux fois au maximum en primaire, jamais la même année scolaire).</li></ul></li>
    <li>Les demandes pour le CE2–CM1 sont ouvertes cette année du ${d('23.11.2026')} au ${d('31.1.2027')}, et le test a lieu en mars–avril 2027.</li></ul>`,
      },
      {
        q: 'Quelles sont les dates importantes cette année ?',
        a: `<ul class="faq-ul">
    <li>Étape A à l'école : lundi ${d('30.11.2026')}.</li>
    <li>Courrier de l'école si l'enfant est orienté vers l'Étape B : entre le ${d('22.12.2026')} et le ${d('30.12.2026')}.</li>
    <li>Date limite pour déposer une demande ou un recours pour l'Étape B : dimanche ${d('31.1.2027')}.</li>
    <li>La convocation arrive en février, jusqu'au ${d('17.2.2027')}.</li>
    <li>Examen Étape B : mars–avril 2027, dans les centres régionaux, l'après-midi.</li>
    <li>Réponse d'admission au programme : en juin 2027.</li></ul>`,
      },
      {
        q: 'Jusqu\'à quand peut-on déposer un recours ou une demande pour l\'Étape B ?',
        a: `<p>La date limite pour tous est le dimanche ${d('31.1.2027')}. La date d'ouverture dépend de la classe :</p>
    <ul class="faq-ul">
    <li><b>CE1 (Kitah Bet, première présentation) :</b> du ${d('30.12.2026')} au ${d('31.1.2027')}. Cela inclut les recours sur l'Étape A et les demandes pour l'Étape B.</li>
    <li><b>CE2 (Kitah Gimel, cohorte déjà testée) :</b> du ${d('23.11.2026')} au ${d('31.1.2027')}. Cela inclut une première demande d'Étape B ou une demande de nouvel essai.</li></ul>
    <p>La demande se fait uniquement en ligne via le <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">portail des parents</a>, gratuitement. Selon le ministère de l'Éducation, aucune demande reçue après la date limite ne sera traitée.</p>`,
      },
      {
        q: 'Mon enfant n\'a pas été orienté vers l\'Étape B. Que faire ?',
        a: `<p>Vous pouvez déposer un recours sur les résultats de l'Étape A et demander que votre enfant passe l'Étape B. Les parents dont l'école n'a pas organisé l'Étape A, ou dont l'enfant était absent, peuvent également déposer une demande pour l'Étape B.</p>`,
      },
      {
        q: 'Comment déposer un recours ou une demande ?',
        a: `<p>Uniquement en ligne sur le <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">portail des parents du ministère de l'Éducation</a>. Dans le formulaire, vous choisissez le type de test :</p>
    <ul class="faq-ul">
    <li>Test ordinaire</li>
    <li>Test avec aménagements (pour les enfants à besoins particuliers, par exemple troubles des apprentissages ou TDAH). Il faut joindre des justificatifs tels qu'un bilan et l'avis de l'enseignante ou de la conseillère.</li>
    <li>Test en langue adaptée (pour les nouveaux immigrants, résidents de retour ou élèves ayant étudié hors système hébréophone ou arabophone)</li></ul>
    <p>L'inscription et la participation à l'Étape B en primaire sont entièrement gratuites.</p>`,
      },
      {
        q: 'Mon enfant peut-il passer le test dans une autre langue ?',
        a: `<ul class="faq-ul">
    <li><b>En arabe :</b> dans le secteur arabe, druze, bédouin et circassien, le test a lieu normalement en arabe, et l'Étape A se déroule en CE2 (Kitah Gimel).</li>
    <li><b>En hébreu facile ou en version traduite :</b> selon la <a href="${MANKAL_URL}" target="_blank" rel="noopener">circulaire officielle du ministère de l'Éducation</a>, les nouveaux immigrants (olim hadashim), les résidents de retour et les élèves ayant étudié au cours de l'une des deux années précédant le test dans un cadre non hébréophone ni arabophone peuvent demander l'Étape B en <b>hébreu facile</b>, ou traduite en <b>anglais, français ou russe uniquement</b>.</li>
    <li><b>Comment faire la demande ?</b> En ligne via le <a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">portail des parents</a>, en joignant un justificatif officiel de la date d'alyah, de la date de retour en Israël ou des études à l'étranger.</li></ul>`,
      },
      {
        q: 'Comment savoir si la demande est enregistrée, et quand arrive la convocation ?',
        a: `<ul class="faq-ul">
    <li>Enfant orienté par l'école : les parents reçoivent un SMS confirmant l'enregistrement. Sans SMS, contactez le centre d'assistance aux parents entre le ${d('30.12.2026')} et le ${d('14.1.2027')}.</li>
    <li>Parents ayant déposé une demande sur le portail : suivez la réponse du service jusqu'au ${d('3.2.2027')}.</li>
    <li>La convocation arrive en février, au plus tard le ${d('17.2.2027')}.</li></ul>`,
      },
      {
        q: 'Comment se présente le test de l\'Étape B ?',
        a: `<p>Il évalue les capacités générales de raisonnement. Il est divisé en parties chronométrées d'environ 10 questions chacune. Toutes les questions sont à choix multiples, avec une seule bonne réponse.</p>
    <p>Exemples de parties :</p>
    <ul class="faq-ul">
    <li>Quel est le lien entre les mots ? (analogies)</li>
    <li>Quels mots manquent dans la phrase ? (phrases à compléter)</li>
    <li>Quelle est la solution du problème ? (problèmes écrits)</li>
    <li>Quel nombre manque dans la figure ? (suites numériques)</li>
    <li>Quelle figure vient ensuite ? (suites de formes)</li></ul>
    <p>Le ministère de l'Éducation peut ajouter d'autres parties. La description officielle de l'an dernier indiquait une durée totale de 70 minutes.</p>`,
      },
      {
        q: 'Où coche-t-on les réponses ?',
        a: `<p>Directement dans le cahier d'examen, dans la case à côté de la réponse choisie — il n'y a pas de feuille de réponses séparée. Certains guides officiels indiquent de noircir la case au crayon, tandis que le cahier d'exemple indique de tracer un X. Le plus sûr est donc de suivre les consignes écrites dans le cahier le jour du test. On ne coche toujours qu'une seule réponse par question.</p>`,
      },
      {
        q: 'Que faire si l\'enfant ne connaît pas une réponse ?',
        a: `<p>Selon les consignes officielles, mieux vaut répondre à toutes les questions de la partie : deviner est autorisé. S'il reste du temps avant la fin de la partie, on revient aux questions laissées de côté. L'enfant peut aussi marquer une question difficile, continuer et y revenir ensuite.</p>`,
      },
      {
        q: 'Reçoit-on la note de l\'Étape B ?',
        a: `<p>Non. Les parents reçoivent uniquement une réponse indiquant si l'enfant atteint le seuil d'admission aux programmes ou non. Les programmes pour enfants surdoués retiennent environ les 3 % meilleurs résultats nationaux (97e centile et plus) dans la classe d'âge.</p>`,
      },
      {
        q: 'Combien de fois peut-on passer l\'Étape B ?',
        a: `<p>Selon le ministère de l'Éducation, un enfant peut passer l'Étape B une fois, plus une seconde fois en cas de nouvel essai — soit deux fois au total en primaire, mais jamais deux fois la même année scolaire.</p>`,
      },
      {
        q: 'Comment s\'entraîner sans pression ?',
        a: `<ul class="faq-ul">
    <li>Environ 20 minutes par jour suffisent largement.</li>
    <li>Le but est de découvrir les types de questions et d'arriver serein, pas de faire du par cœur.</li>
    <li>Entraînez-vous aussi sur papier avec un crayon, car le vrai test est un cahier imprimé.</li>
    <li>De temps en temps, faites un test blanc chronométré pour s'habituer au rythme.</li>
    <li>Si un exercice est difficile, faites une pause, expliquez calmement et réessayez un autre jour.</li></ul>`,
      },
      {
        q: 'Le site Hoshvim BeKef est-il officiel ?',
        a: `<p>Non. Hoshvim BeKef est un site d'entraînement gratuit créé par une maman, sans aucun lien avec le ministère de l'Éducation. Toutes les questions ont été rédigées spécialement pour ce site. Il ne collecte aucune donnée personnelle et ne garantit pas la réussite au test.</p>`,
      },
    ],
  },
}
