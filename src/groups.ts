// ---------- קבוצות ומשאבים להורים ----------
type Link = { name: string; desc?: string; url: string }
type Region = { title: string; links: Link[] }

const OURS: Link[] = [
  { name: 'אתר התרגול החינמי חושבים בכיף', desc: 'תרגול חינמי לשלב ב׳, בלי הרשמה.', url: 'https://bronfmanmarina15620-crypto.github.io/gifted-prep/' },
  { name: 'עמוד הפייסבוק חושבים בכיף', desc: 'חידות, סרטונים ועדכונים להורים.', url: 'https://www.facebook.com/profile.php?id=61597709984866' },
  { name: 'קבוצת הוואטסאפ "חושבים בכיף – פידבק הורים"', desc: 'מקום לשאלות, פידבק ועדכונים מההורים.', url: 'https://chat.whatsapp.com/H6L5jeHPNT0AmgmK83oZ8M' },
]

const NATIONAL: Link[] = [
  { name: 'מחוננים מכל הדורות – קהילת המחוננים של ישראל', desc: 'קהילה למחוננים בכל גיל ולכל מי שמתעניין במחוננות.', url: 'https://www.facebook.com/groups/1769048090126413' },
  { name: 'הורים למחוננים בכל הזמנים – ייעוץ, הכוונה, מבחני מחוננים', desc: 'קבוצת הורים לילדים לפני מבחני המחוננים ולילדים שכבר אותרו.', url: 'https://www.facebook.com/groups/2140293803167569' },
  { name: 'הורים שואלים על מחוננים', desc: 'קבוצה לשאלות לקראת מבחני האיתור, כולל מחוננים, כיתות מסלול וחטיבת ביניים.', url: 'https://www.facebook.com/groups/2745442818896851' },
  { name: 'הורים של מחוננים ומחוננות', desc: 'קבוצה סגורה להורים. הכללים אוסרים פרסום בלי אישור המנהלת, ואוסרים פוסטים על הכנה למבחנים.', url: 'https://www.facebook.com/groups/gifted.kids.parenting' },
  { name: 'מגדלים ילדים חושבים', desc: 'קבוצה להורים ולאנשי מקצוע על שאלות, ידע ומיומנויות חשיבה. לא קבוצה ייעודית רק למחוננים.', url: 'https://www.facebook.com/groups/239529206428170' },
  { name: 'ילדים חושבים אחרת – הקבוצה הרשמית', desc: 'קהילה להורים ולאנשי חינוך של ילדים שחושבים אחרת, כולל ילדים מחוננים וילדים עם לקויות למידה.', url: 'https://www.facebook.com/groups/beezylady' },
  { name: 'מחוננות והצטיינות בישראל', desc: 'עמוד מידע, לא קבוצת דיון. מידע בעברית על מאפיינים וצרכים של מחוננים.', url: 'https://www.facebook.com/giftedinisrael' },
]

const REGIONS: Region[] = [
  { title: 'השרון', links: [
    { name: 'הקמפוס למצוינות ברעננה', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/rgifted/' },
    { name: 'מרכז שחפים למחוננים ולמצטיינים, הרצליה', desc: 'אתר המרכז', url: 'https://gifted-herzliya.mashov.info/' },
    { name: 'בית ספר רמ"ה למחוננים ולמצטיינים, רמת השרון', desc: 'אתר בית הספר', url: 'https://ramaschool.org.il/' },
    { name: 'חופים, המרכז למחוננים ולמצטיינים, עמק חפר והשרון', desc: 'אתר המרכז', url: 'https://www.hofim-edu.co.il/' },
    { name: 'מרכז מטמון, נתניה', desc: 'אתר המרכז', url: 'https://www.matmonetanya.com/' },
  ] },
  { title: 'תל אביב והמרכז', links: [
    { name: 'מרכז עמי"ת למחוננים ולמצטיינים, תל אביב', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/profile.php?id=100050979836016' },
    { name: 'מרכז עמי"ת למחוננים ולמצטיינים, תל אביב', desc: 'אתר המרכז', url: 'https://www.matlv.org.il/' },
    { name: 'קודקוד, המרכז למחוננים ולמצטיינים, פתח תקווה', desc: 'אתר המרכז', url: 'https://www.giftedkodkod.com/' },
    { name: 'מרכז רון ורדי למחוננים ולמצטיינים, ראשון לציון', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/ronvardischool' },
    { name: 'מרכז פל"א למחוננים ולמצטיינים, רחובות', desc: 'עמוד באתר העירייה', url: 'https://www.rehovot.muni.il/%D7%9E%D7%A8%D7%9B%D7%96-%D7%A4%D7%9C%D7%90/' },
  ] },
  { title: 'ירושלים', links: [
    { name: 'בית ספר אופק, המרכז למחוננים ולמצטיינים של ירושלים', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/ofekschooljerusalem' },
    { name: 'בית ספר אופק למחוננים ולמצטיינים, ירושלים', desc: 'אתר בית הספר', url: 'https://www.ofek-gifted.co.il/' },
  ] },
  { title: 'חיפה והצפון', links: [
    { name: 'מרכז המחוננים והמצטיינים, חיפה', desc: 'אתר המרכז', url: 'https://sites.google.com/gifted-haifa.org/home' },
    { name: 'מרכז מדע ודעת תל חי למחוננים ולמצטיינים', desc: 'אתר המרכז', url: 'https://gifted.telhai.ac.il/' },
  ] },
  { title: 'הדרום', links: [
    { name: 'מחוננים ומצטיינים מחוז דרום', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/mehonan.darom' },
    { name: 'מעוף באר שבע, מרכז למחוננים ולמצטיינים', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/MaofGifted' },
    { name: 'מרו"ם, מרכז למחוננים ולמצטיינים, אשדוד', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/MaromAshdod/' },
    { name: 'המרכז למחוננים ומצטיינים אשקלון', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/GiftChAshkelon' },
    { name: 'לרום, מרכז למחוננים ומצטיינים, קריית מלאכי', desc: 'עמוד פייסבוק', url: 'https://www.facebook.com/profile.php?id=100057077125413' },
  ] },
  { title: 'כל הארץ', links: [
    { name: 'רשימת מרכזי המחוננים של משרד החינוך', desc: 'קובץ PDF', url: 'https://meyda.education.gov.il/files/gifted/gifted-centers.pdf' },
  ] },
]

const MINISTRY: Link[] = [
  { name: 'אגף מחוננים ומצטיינים', desc: 'העמוד הרשמי של האגף שאחראי לאיתור ולטיפוח מחוננים ומצטיינים.', url: 'https://minhal-pedagogy.education.gov.il/units/gifted/' },
  { name: 'איתור מחוננים ומצטיינים', desc: 'מידע רשמי על תהליך האיתור, כולל מכתבים להורים ומבחני דוגמה.', url: 'https://mosdot.education.gov.il/students/gifted/find-gifted/' },
  { name: 'פורטל הורים – תהליך האיתור', desc: 'הסבר להורים על שלבי האיתור.', url: 'https://parents.education.gov.il/gifted/primary-education-frameworks/acceptance-primary-education/' },
  { name: 'פורטל הורים – מבחני קבלה לכיתות ב׳–ג׳', desc: 'לוח הזמנים הרשמי לשנתון שנבחן לראשונה.', url: 'https://parents.education.gov.il/gifted/primary-education-frameworks/first-test-b-and-c/' },
  { name: 'מבחן הדגמה לשלב ב׳', desc: 'מבחן הדגמה רשמי להורדה.', url: 'https://meyda.education.gov.il/files/gifted/test-shlav2-example.pdf' },
  { name: 'תיאור מבחן הקבלה לשלב ב׳', desc: 'תיאור רשמי של סוגי השאלות במבחן.', url: 'https://meyda.education.gov.il/files/gifted/test-shlav2-description.pdf' },
  { name: 'מרכזי מחוננים ומסלולי כיתות למחוננים', desc: 'הסבר על המסגרות אחרי האיתור.', url: 'https://parents.education.gov.il/gifted/gifted-educational-frameworks/gifted-centers' },
  { name: 'מחוננים ומצטיינים במרחב הפדגוגי', desc: 'מאמרים וחומרים של משרד החינוך על מחוננות.', url: 'https://pop.education.gov.il/mechnanim-mitztaynim/' },
]

const item = (l: Link) => `<li class="grp-item"><a href="${l.url}" target="_blank" rel="noopener">${l.name}</a>${l.desc ? `<span class="grp-desc">${l.desc}</span>` : ''}</li>`
const list = (ls: Link[]) => `<ul class="grp-list">${ls.map(item).join('')}</ul>`

export function groupsHtml(): string {
  return `<h2>קבוצות ומשאבים להורים 👪</h2>
  <p class="lead">כאן ריכזנו מקומות שבהם הורים למחוננים יכולים לשאול, לשתף ולקרוא מידע. לפני שמפרסמים בקבוצה, כדאי לקרוא את הכללים שלה.</p>
  <section class="panel grp"><h3>חושבים בכיף</h3>${list(OURS)}</section>
  <section class="panel grp"><h3>קבוצות וקהילות ארציות להורים</h3>${list(NATIONAL)}</section>
  <section class="panel grp"><h3>מרכזים ועמודים אזוריים למחוננים ולמצטיינים</h3>
    <p class="grp-intro">ריכזנו כאן מרכזים ועמודים אזוריים למחוננים ולמצטיינים, לפי אזור בארץ. הרשימה המלאה של מרכזי המחוננים נמצאת באתר משרד החינוך.</p>
    ${REGIONS.map((r) => `<h4 class="grp-region">${r.title}</h4>${list(r.links)}`).join('')}</section>
  <section class="panel grp"><h3>מקורות רשמיים של משרד החינוך</h3>${list(MINISTRY)}
    <p class="grp-intro">חושבים בכיף אינו קשור למשרד החינוך. המידע הרשמי נמצא בקישורים של המשרד.</p></section>
  <div class="panel grp-invite">מכירים עוד קבוצה טובה להורי מחוננים? כתבו לנו בתגובות או ב<a href="https://chat.whatsapp.com/H6L5jeHPNT0AmgmK83oZ8M" target="_blank" rel="noopener">קבוצת הוואטסאפ</a> ונוסיף!</div>`
}
