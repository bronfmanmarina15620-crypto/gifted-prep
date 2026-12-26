// ---------- קבוצות ומשאבים להורים ----------
type Link = { name: string; desc?: string; url: string }
type Area = 'ארצי' | 'השרון' | 'תל אביב והמרכז' | 'חיפה והצפון' | 'ירושלים והסביבה' | 'הדרום'
type Place = { name: string; city: string; area: Area; platform: 'פייסבוק' | 'אתר' | 'אינסטגרם'; kind: 'קבוצת הורים' | 'מרכז מחוננים' | 'אתר מידע'; url: string; desc: string }

const OURS: Link[] = [
  { name: 'אתר התרגול החינמי חושבים בכיף', desc: 'תרגול חינמי לשלב ב׳, בלי הרשמה.', url: 'https://bronfmanmarina15620-crypto.github.io/gifted-prep/' },
  { name: 'עמוד הפייסבוק חושבים בכיף', desc: 'חידות, סרטונים ועדכונים להורים.', url: 'https://www.facebook.com/profile.php?id=61597709984866' },
  { name: 'קבוצת הוואטסאפ "חושבים בכיף – פידבק הורים"', desc: 'מקום לשאלות, פידבק ועדכונים מההורים.', url: 'https://chat.whatsapp.com/H6L5jeHPNT0AmgmK83oZ8M' },
  { name: 'ערוץ היוטיוב חושבים בכיף', desc: 'סרטוני חידות קצרים עם הינשוף קוקי.', url: 'https://www.youtube.com/@hoshvim_bekef' },
  { name: 'אינסטגרם חושבים בכיף', desc: 'חידות, כרטיסי מידע וטיפים להורים.', url: 'https://www.instagram.com/hoshvim_bekef/' },
  { name: 'טיקטוק חושבים בכיף', desc: 'חידות חשיבה קצרות עם קוקי.', url: 'https://www.tiktok.com/@hoshvim_bekef' },
]

// מאגר מקומות להורים: 28 שהיו באתר + 63 מקומות מאומתים חדשים (25.12.2026)
const PLACES: Place[] = [
  { name: 'מחוננים מכל הדורות – קהילת המחוננים של ישראל', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1769048090126413', desc: 'קהילה למחוננים בכל גיל ולכל מי שמתעניין במחוננות.' },
  { name: 'הורים למחוננים בכל הזמנים – ייעוץ, הכוונה, מבחני מחוננים', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/2140293803167569', desc: 'קבוצת הורים לילדים לפני מבחני המחוננים ולילדים שכבר אותרו.' },
  { name: 'הורים שואלים על מחוננים', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/2745442818896851', desc: 'קבוצה לשאלות לקראת מבחני האיתור, כולל מחוננים, כיתות מסלול וחטיבת ביניים.' },
  { name: 'הורים של מחוננים ומחוננות', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/gifted.kids.parenting', desc: 'קבוצה סגורה להורים. הכללים אוסרים פרסום בלי אישור המנהלת, ואוסרים פוסטים על הכנה למבחנים.' },
  { name: 'מגדלים ילדים חושבים', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/239529206428170', desc: 'קבוצה להורים ולאנשי מקצוע על שאלות, ידע ומיומנויות חשיבה. לא קבוצה ייעודית רק למחוננים.' },
  { name: 'ילדים חושבים אחרת – הקבוצה הרשמית', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/beezylady', desc: 'קהילה להורים ולאנשי חינוך של ילדים שחושבים אחרת, כולל ילדים מחוננים וילדים עם לקויות למידה.' },
  { name: 'מחוננות והצטיינות בישראל', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'אתר מידע', url: 'https://www.facebook.com/giftedinisrael', desc: 'עמוד מידע, לא קבוצת דיון. מידע בעברית על מאפיינים וצרכים של מחוננים.' },
  { name: 'הורים בכל הארץ', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/822495536030952/', desc: 'קבוצת הורים ארצית להתייעצות, המלצות ושיתוף.' },
  { name: 'כל מה שמעניין הורים לילדים', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/horim.leyladim/', desc: 'קבוצה ארצית לכל מה שמעניין הורים לילדים.' },
  { name: 'הורים ממליצים על פעילויות לילדים', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/horimmamlizim/', desc: 'קבוצה להמלצות ולרעיונות של הורים על פעילויות לילדים.' },
  { name: 'הורים בישראל', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/153969775022343/', desc: 'קבוצת הורים ארצית.' },
  { name: 'מאמיז – קהילת האמהות של ישראל', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/288755976691270/', desc: 'קהילת אמהות ארצית בנושאי היריון, לידה והורות.' },
  { name: 'מורים ביסודי ובחט"ב – חומרי העשרה לתלמידים מתקדמים', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1708350373732814/', desc: 'קבוצה למורים בחינוך היסודי ובחטיבת הביניים, לשיתוף חומרי העשרה לתלמידים מתקדמים.' },
  { name: 'הנהגת ההורים הארצית – הקבוצה הרשמית', city: 'כל הארץ', area: 'ארצי', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/israelparents/', desc: 'הקבוצה הרשמית של הנהגת ההורים הארצית.' },
  { name: 'הורים למחוננים – פורום תפוז', city: 'כל הארץ', area: 'ארצי', platform: 'אתר', kind: 'אתר מידע', url: 'https://www.tapuz.co.il/forums/%D7%94%D7%95%D7%A8%D7%99%D7%9D-%D7%9C%D7%9E%D7%97%D7%95%D7%A0%D7%A0%D7%99%D7%9D.1559/', desc: 'פורום להורים למחוננים, לשאלות על ילדים מחוננים ועל מבחני האיתור.' },
  { name: 'חוכמולוגי – המרכז הישראלי לילד המחונן', city: 'כל הארץ', area: 'ארצי', platform: 'אתר', kind: 'אתר מידע', url: 'https://gifted.org.il/', desc: 'אתר מידע על ילדים מחוננים, עם חומר מקצועי להורים.' },
  { name: 'מחוננים ישראל', city: 'כל הארץ', area: 'ארצי', platform: 'אינסטגרם', kind: 'אתר מידע', url: 'https://www.instagram.com/gifted_il/', desc: 'עמוד אינסטגרם בשם מחוננים ישראל.' },
  { name: 'המרכז הישראלי למצוינות בחינוך', city: 'כל הארץ', area: 'ארצי', platform: 'אינסטגרם', kind: 'מרכז מחוננים', url: 'https://www.instagram.com/iasa_2020/', desc: 'עמוד האינסטגרם של המרכז הישראלי למצוינות בחינוך.' },
  { name: 'רשימת מרכזי המחוננים של משרד החינוך', city: 'כל הארץ', area: 'ארצי', platform: 'אתר', kind: 'אתר מידע', url: 'https://meyda.education.gov.il/files/gifted/gifted-centers.pdf', desc: 'קובץ רשמי של משרד החינוך עם רשימת מרכזי ההעשרה למחוננים ולמצטיינים.' },
  { name: 'מרכזי מחוננים ומסלולי כיתות למחוננים', city: 'כל הארץ', area: 'ארצי', platform: 'אתר', kind: 'אתר מידע', url: 'https://parents.education.gov.il/gifted/gifted-educational-frameworks/gifted-centers', desc: 'הסבר על המסגרות אחרי האיתור.' },
  { name: 'יש"י, ילדים שוחרי ידע – מסגרת למחוננים ולמצטיינים', city: 'כפר סבא', area: 'השרון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.kfar-saba.muni.il/%D7%9E%D7%A8%D7%9B%D7%96-%D7%99%D7%A9%D7%99/', desc: 'יש"י, המסגרת החינוכית לילדים מחוננים ומצטיינים בכפר סבא, באתר העירייה.' },
  { name: 'בית ספר יש"י למחוננים ולמצטיינים, כפר סבא', city: 'כפר סבא', area: 'השרון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.ishay-gifted.com/', desc: 'אתר בית ספר יש"י לילדים מחוננים ומצטיינים בכפר סבא, עם תכניות לכיתות ג עד ט.' },
  { name: 'מאמות בכפר סבא', city: 'כפר סבא', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/KfarSabaMoms/', desc: 'קבוצת אמהות ותיקה בכפר סבא, פועלת משנת 2012.' },
  { name: 'אמאבא כפר סבא', city: 'כפר סבא', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/971234777066599/', desc: 'קבוצה להורים בכפר סבא, לאמהות ולאבות.' },
  { name: 'כפר סבא שלנו', city: 'כפר סבא', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/kolkfarsaba/', desc: 'קבוצת התושבים הוותיקה של כפר סבא.' },
  { name: 'המאמות של כפר סבא והסביבה', city: 'כפר סבא', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/331740447721003', desc: 'קבוצת אמהות מכפר סבא והסביבה.' },
  { name: 'מאמות כפר סבא רעננה הוד השרון והסביבה', city: 'כפר סבא', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/230779797928869', desc: 'קבוצת אמהות מכפר סבא, רעננה, הוד השרון והסביבה.' },
  { name: 'מאמות רעננה כפר-סבא', city: 'רעננה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/877803852398205/', desc: 'קבוצת אמהות מרעננה ומכפר סבא. לפי הכללים, פוסטים חופשיים מותרים בימי ראשון בלבד.' },
  { name: 'הקמפוס למצוינות ברעננה', city: 'רעננה', area: 'השרון', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/rgifted/', desc: 'המרכז למחוננים ולמצטיינים של רעננה.' },
  { name: 'רעננה שלי', city: 'רעננה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1587102504950911/', desc: 'קבוצת תושבים של רעננה.' },
  { name: 'אמהות רעננה', city: 'רעננה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1434175636794596/', desc: 'קבוצת אמהות ותיקה ברעננה, עם יותר מ-7,000 חברות.' },
  { name: 'הורים לב הפארק רעננה', city: 'רעננה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1142537835804437/', desc: 'קבוצת הורים של משפחות משכונת לב הפארק ברעננה.' },
  { name: 'מרכז שחפים למחוננים ולמצטיינים, הרצליה', city: 'הרצליה', area: 'השרון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://gifted-herzliya.mashov.info/', desc: 'מרכז שחפים לטיפוח מחוננים ומצטיינים בהרצליה.' },
  { name: 'Herze-Mama – פורום האמהות של הרצליה', city: 'הרצליה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/215813048545511/', desc: 'פורום אמהות של הרצליה והסביבה, להמלצות, לשאלות ולשיתוף.' },
  { name: 'מאמות בהרצליה', city: 'הרצליה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/449977121679022/', desc: 'קבוצת אמהות מהרצליה והסביבה לשיתוף ולהתייעצות.' },
  { name: 'אמהות מפרסמות הרצליה / רעננה / רמת השרון', city: 'הרצליה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1502235390129917/', desc: 'קבוצת פרסום של אמהות מהרצליה, רעננה ורמת השרון.' },
  { name: 'הרצליה, רעננה, הוד השרון, כפר סבא – לוח אזורי', city: 'השרון', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/269182117049624/', desc: 'קבוצת פרסום ושיתוף אזורית להרצליה, רעננה, הוד השרון, כפר סבא, רמת השרון, פתח תקווה וראש העין.' },
  { name: 'מרכז המצטיינים העירוני של הוד השרון', city: 'הוד השרון', area: 'השרון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.hod-hasharon.muni.il/%D7%9E%D7%A8%D7%9B%D7%96-%D7%94%D7%9E%D7%A6%D7%98%D7%99%D7%99%D7%A0%D7%99%D7%9D-%D7%94%D7%A2%D7%99%D7%A8%D7%95%D7%A0%D7%99/', desc: 'תכנית עירונית בהוד השרון לילדים שעברו לפחות את שלב א במבחני האיתור, כולל תכנית תה"ל.' },
  { name: 'הוד השרון אמהות ומשפחות', city: 'הוד השרון', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/677303462315770/', desc: 'קבוצת אמהות ומשפחות בהוד השרון.' },
  { name: 'ציר החינוך בהוד השרון – פורום הורים', city: 'הוד השרון', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/806795874353037', desc: 'פורום הורים של משפחות שכונת ציר החינוך בהוד השרון.' },
  { name: 'בית ספר רמ"ה למחוננים ולמצטיינים, רמת השרון', city: 'רמת השרון', area: 'השרון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://ramaschool.org.il/', desc: 'בית ספר רמ"ה למחוננים ולמצטיינים ברמת השרון.' },
  { name: 'הורים רמת השרון', city: 'רמת השרון', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/220929368056023/', desc: 'קבוצת הורים ברמת השרון לעדכונים ולשאלות על גנים, בתי ספר ופעילויות.' },
  { name: 'חופים, המרכז למחוננים ולמצטיינים, עמק חפר והשרון', city: 'עמק חפר', area: 'השרון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.hofim-edu.co.il/', desc: 'המרכז למחוננים ולמצטיינים של עמק חפר והשרון.' },
  { name: 'מרכז מטמון, נתניה', city: 'נתניה', area: 'השרון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.matmonetanya.com/', desc: 'מרכז מטמון להעשרה ולפיתוח מצוינות של תלמידים מחוננים ומצטיינים בנתניה.' },
  { name: 'אמהות נתניה והשרון', city: 'נתניה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/151682698289015/', desc: 'קבוצת אמהות מנתניה ומהשרון.' },
  { name: 'ועד הורים עירוני נתניה – הדף הרשמי', city: 'נתניה', area: 'השרון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/693009037454520/', desc: 'הדף הרשמי של ועד ההורים העירוני בנתניה, לרווחת הורי התלמידים בעיר.' },
  { name: 'מרכז עמי"ת למחוננים ולמצטיינים, תל אביב', city: 'תל אביב', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/profile.php?id=100050979836016', desc: 'מרכז עמי"ת למחוננים ולמצטיינים בתל אביב.' },
  { name: 'מרכז עמי"ת למחוננים ולמצטיינים, תל אביב', city: 'תל אביב', area: 'תל אביב והמרכז', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.matlv.org.il/', desc: 'אתר מרכז עמי"ת למחוננים ולמצטיינים בתל אביב.' },
  { name: 'Urban Moms Tel-Aviv', city: 'תל אביב', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/843122822494993/', desc: 'קבוצת אמהות בתל אביב להתייעצות, לשיתוף ולהיכרות.' },
  { name: 'סחל"ב – סביבה חינוכית למחוננים ומצטיינים', city: 'גבעתיים', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/profile.php?id=100063912677192', desc: 'סחל"ב, תכנית העשרה למחוננים ולמצטיינים בגבעתיים.' },
  { name: 'סחל"ב, המרכז למחוננים ולמצטיינים, גבעתיים', city: 'גבעתיים', area: 'תל אביב והמרכז', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.giftedsahlav.com/', desc: 'אתר סחל"ב, המרכז למחוננים ולמצטיינים בגבעתיים.' },
  { name: 'מרכז למחוננים ומצטיינים רמת גן (מאור)', city: 'רמת גן', area: 'תל אביב והמרכז', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.giftedbareket.com/', desc: 'המרכז למחוננים ולמצטיינים מאור ברמת גן, לתלמידי כיתות ג עד ו.' },
  { name: 'הורים רמת גן גבעתיים', city: 'רמת גן', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/momformomcenter/', desc: 'קהילת הורים של רמת גן, גבעתיים ותל אביב.' },
  { name: 'הורים מרמת גן', city: 'רמת גן', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/348018978626957/', desc: 'קבוצת הורים מרמת גן, לחברויות, לעזרה בין שכנים ולפרסום עסקים קטנים.' },
  { name: 'פורום הורים – בתי ספר וגנים ברמת גן', city: 'רמת גן', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1651949458394181/', desc: 'פורום הורים של בתי ספר וגנים ברמת גן.' },
  { name: 'אמהות רמת גן גבעתיים והסביבה', city: 'רמת גן', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1617968218481727/', desc: 'קבוצת אמהות מרמת גן, גבעתיים והסביבה.' },
  { name: 'קודקוד, המרכז למחוננים ולמצטיינים, פתח תקווה', city: 'פתח תקווה', area: 'תל אביב והמרכז', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.giftedkodkod.com/', desc: 'קודקוד, המרכז למחוננים ולמצטיינים בפתח תקווה.' },
  { name: 'אמהות פתח תקווה', city: 'פתח תקווה', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/413074588765139/', desc: 'קבוצה לאמהות ולנשות פתח תקווה להתייעצות ולשיחה.' },
  { name: 'אימהות פתח תקווה', city: 'פתח תקווה', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/807016322645119/', desc: 'קבוצת אמהות בפתח תקווה והסביבה להתייעצות, לשיתוף ולעדכונים.' },
  { name: 'אמהות פתח תקווה והסביבה – כל מה שמעניין', city: 'פתח תקווה', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/532519781517221/', desc: 'קבוצת אמהות בפתח תקווה והסביבה על פעילויות, אטרקציות וכיף עם ילדים.' },
  { name: 'מרכז רון ורדי למחוננים ולמצטיינים, ראשון לציון', city: 'ראשון לציון', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/ronvardischool', desc: 'מרכז רון ורדי למחוננים ולמצטיינים בראשון לציון.' },
  { name: 'אמהות ראשון לציון והסביבה', city: 'ראשון לציון', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/597998561893378/', desc: 'קבוצת אמהות בראשון לציון לשיתוף רעיונות, עצות והמלצות.' },
  { name: 'אמהות ונשים ראשון לציון והסביבה, מתייעצות ונהנות', city: 'ראשון לציון', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1625547720996357/', desc: 'קבוצה לנשים ולאמהות בראשון לציון והסביבה, לעזרה ולהתייעצות.' },
  { name: 'אמהות מחולון משתפות', city: 'חולון', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/355423918211629/', desc: 'קבוצת אמהות מחולון לשיתוף, להתייעצות ולשאלות.' },
  { name: 'אמהות מחולון והסביבה', city: 'חולון', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/holon.moms/', desc: 'קבוצת אמהות מחולון והסביבה להיכרות ולחברויות.' },
  { name: 'מרכז מחוננים יד"ע בת ים', city: 'בת ים', area: 'תל אביב והמרכז', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://yedagifted.wixsite.com/home', desc: 'מרכז המחוננים יד"ע בבת ים.' },
  { name: 'פורום תושבי בת ים', city: 'בת ים', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/FORUM.BATYAM/', desc: 'הבמה של תושבי בת ים בפייסבוק.' },
  { name: 'מרכז פל"א למחוננים ולמצטיינים, רחובות', city: 'רחובות', area: 'תל אביב והמרכז', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.rehovot.muni.il/%D7%9E%D7%A8%D7%9B%D7%96-%D7%A4%D7%9C%D7%90/', desc: 'מרכז פל"א למחוננים ולמצטיינים ברחובות, בעמוד של אתר העירייה.' },
  { name: 'אמהות רחובותיות ממליצות', city: 'רחובות', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/596482554208406/', desc: 'קבוצת אמהות ברחובות לכתיבה, לשאלות, להמלצות ולשיתוף.' },
  { name: 'מרחב המצוינות העירוני ע"ש נתי גולן', city: 'מודיעין', area: 'תל אביב והמרכז', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.modiin.muni.il/Modiinwebsite/ArticlePage.aspx?PageID=1170_2727', desc: 'מרחב עירוני במודיעין מכבים רעות לידע, ייעוץ והכוונה לתלמידים מחוננים ומצטיינים.' },
  { name: 'MOM – אימהות חבל מודיעין', city: 'מודיעין', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1738658116403481/', desc: 'קהילת אמהות ביישובי חבל מודיעין לשיתוף, להמלצות ולשאלות.' },
  { name: 'מודיעין שלנו', city: 'מודיעין', area: 'תל אביב והמרכז', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/OurModin/', desc: 'קבוצת הפייסבוק הגדולה של מודיעין מכבים רעות.' },
  { name: 'בית ספר אופק, המרכז למחוננים ולמצטיינים של ירושלים', city: 'ירושלים', area: 'ירושלים והסביבה', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/ofekschooljerusalem', desc: 'אופק, המרכז המחוזי בירושלים ללימוד והעשרה של מחוננים ומצטיינים.' },
  { name: 'בית ספר אופק למחוננים ולמצטיינים, ירושלים', city: 'ירושלים', area: 'ירושלים והסביבה', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.ofek-gifted.co.il/', desc: 'אתר בית ספר אופק למחוננים ולמצטיינים בירושלים.' },
  { name: 'אמהות ירושלמיות והסביבה', city: 'ירושלים', area: 'ירושלים והסביבה', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/588339231189347/', desc: 'קבוצת אמהות מירושלים והסביבה להתייעצות, לתמיכה ולשיתוף.' },
  { name: 'מרכז מחוננים אפיקים', city: 'גוש עציון', area: 'ירושלים והסביבה', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://afikimgifted.tik-tak.net/', desc: 'מרכז מחוננים לילדים מגוש עציון, אפרת, קריית ארבע ודרום הר חברון.' },
  { name: 'מרכז המחוננים והמצטיינים, חיפה', city: 'חיפה', area: 'חיפה והצפון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://sites.google.com/gifted-haifa.org/home', desc: 'מרכז המחוננים והמצטיינים של חיפה.' },
  { name: 'הורים בחיפה, קריות והסביבה', city: 'חיפה', area: 'חיפה והצפון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/224104071365172/', desc: 'קבוצת הורים בחיפה, בקריות והסביבה להתייעצות ולהמלצות.' },
  { name: 'הורים בחיפה, קריות, נשר, טירת כרמל', city: 'חיפה', area: 'חיפה והצפון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/598709306887186/', desc: 'קבוצת הורים בחיפה, בקריות, בנשר ובטירת כרמל.' },
  { name: 'אמהות בקריות והסביבה', city: 'הקריות', area: 'חיפה והצפון', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/1066290023406108/', desc: 'קבוצת אמהות בקריות והסביבה.' },
  { name: 'מרכז מדע ודעת תל חי למחוננים ולמצטיינים', city: 'תל חי', area: 'חיפה והצפון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://gifted.telhai.ac.il/', desc: 'מרכז מדע ודעת תל חי למחוננים ולמצטיינים.' },
  { name: 'מחוננים כרמיאל', city: 'כרמיאל', area: 'חיפה והצפון', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://gifted-karmiel.org.il/', desc: 'מרכז המחוננים והמצטיינים של כרמיאל, עם תכניות למחוננים ולמצטיינים.' },
  { name: 'מחוננים ומצטיינים מחוז דרום', city: 'מחוז דרום', area: 'הדרום', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/mehonan.darom', desc: 'עמוד שמציג את העשייה בתחום המחוננים והמצטיינים במחוז דרום.' },
  { name: 'מעוף באר שבע, מרכז למחוננים ולמצטיינים', city: 'באר שבע', area: 'הדרום', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/MaofGifted', desc: 'מעוף, מרכז למחוננים ולמצטיינים בבאר שבע.' },
  { name: 'מאמאשבע – האמהות של באר שבע', city: 'באר שבע', area: 'הדרום', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/3411454535842715/', desc: 'קבוצת האמהות של באר שבע.' },
  { name: 'מרו"ם, מרכז למחוננים ולמצטיינים, אשדוד', city: 'אשדוד', area: 'הדרום', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/MaromAshdod/', desc: 'מרו"ם, מרכז רוח ומדע למחוננים ולמצטיינים באשדוד.' },
  { name: 'מרו"ם, מרכז למחוננים ולמצטיינים, אשדוד', city: 'אשדוד', area: 'הדרום', platform: 'אתר', kind: 'מרכז מחוננים', url: 'https://www.marom-ashdod.co.il/', desc: 'אתר מרכז מרו"ם למחוננים ולמצטיינים באשדוד.' },
  { name: 'קהילת הורים אשדוד גדרה אשקלון והסביבה', city: 'אשדוד', area: 'הדרום', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/678629942323526/', desc: 'קהילת הורים מאשדוד, גדרה, אשקלון והסביבה.' },
  { name: 'המרכז למחוננים ומצטיינים אשקלון', city: 'אשקלון', area: 'הדרום', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/GiftChAshkelon', desc: 'המרכז לטיפוח תלמידים מחוננים ומצטיינים באשקלון.' },
  { name: 'מאמאאשקלון', city: 'אשקלון', area: 'הדרום', platform: 'פייסבוק', kind: 'קבוצת הורים', url: 'https://www.facebook.com/groups/2541896019449103/', desc: 'קבוצת אמהות באשקלון.' },
  { name: 'לרום, מרכז למחוננים ומצטיינים, קריית מלאכי', city: 'קריית מלאכי', area: 'הדרום', platform: 'פייסבוק', kind: 'מרכז מחוננים', url: 'https://www.facebook.com/profile.php?id=100057077125413', desc: 'מרכז לרום לתלמידים מחוננים ומצטיינים בקריית מלאכי.' },
]

const AREAS: Area[] = ['ארצי', 'השרון', 'תל אביב והמרכז', 'חיפה והצפון', 'ירושלים והסביבה', 'הדרום']

const MINISTRY: Link[] = [
  { name: 'אגף מחוננים ומצטיינים', desc: 'העמוד הרשמי של האגף שאחראי לאיתור ולטיפוח מחוננים ומצטיינים.', url: 'https://minhal-pedagogy.education.gov.il/units/gifted/' },
  { name: 'איתור מחוננים ומצטיינים', desc: 'מידע רשמי על תהליך האיתור, כולל מכתבים להורים ומבחני דוגמה.', url: 'https://mosdot.education.gov.il/students/gifted/find-gifted/' },
  { name: 'פורטל הורים – תהליך האיתור', desc: 'הסבר להורים על שלבי האיתור.', url: 'https://parents.education.gov.il/gifted/primary-education-frameworks/acceptance-primary-education/' },
  { name: 'פורטל הורים – מבחני קבלה לכיתות ב׳–ג׳', desc: 'לוח הזמנים הרשמי לשנתון שנבחן לראשונה.', url: 'https://parents.education.gov.il/gifted/primary-education-frameworks/first-test-b-and-c/' },
  { name: 'מבחן הדגמה לשלב ב׳', desc: 'מבחן הדגמה רשמי להורדה.', url: 'https://meyda.education.gov.il/files/gifted/test-shlav2-example.pdf' },
  { name: 'תיאור מבחן הקבלה לשלב ב׳', desc: 'תיאור רשמי של סוגי השאלות במבחן.', url: 'https://meyda.education.gov.il/files/gifted/test-shlav2-description.pdf' },
  { name: 'מחוננים ומצטיינים במרחב הפדגוגי', desc: 'מאמרים וחומרים של משרד החינוך על מחוננות.', url: 'https://pop.education.gov.il/mechnanim-mitztaynim/' },
]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const norm = (s: string) => s.toLowerCase().replace(/["'׳״\-–]/g, '').replace(/\s+/g, ' ').trim()

const item = (l: Link) => `<li class="grp-item"><a href="${l.url}" target="_blank" rel="noopener">${l.name}</a>${l.desc ? `<span class="grp-desc">${l.desc}</span>` : ''}</li>`
const list = (ls: Link[]) => `<ul class="grp-list">${ls.map(item).join('')}</ul>`

const place = (p: Place) => `<li class="grp-item grp-place" data-area="${esc(p.area)}" data-find="${esc(norm([p.name, p.city, p.area, p.desc].join(' ')))}">
      <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a>
      <span class="grp-meta"><span class="grp-pill">${esc(p.city)}</span><span class="grp-pill">${esc(p.platform)}</span><span class="grp-pill">${esc(p.kind)}</span></span>
      <span class="grp-desc">${esc(p.desc)}</span></li>`

export function groupsHtml(): string {
  const chips = ['הכול', ...AREAS].map((a, i) => `<button type="button" class="grp-chip${i === 0 ? ' on' : ''}" data-area="${a === 'הכול' ? '' : a}" aria-pressed="${i === 0}">${a}</button>`).join('')
  const sections = AREAS.map((a) => {
    const ps = PLACES.filter((p) => p.area === a)
    return `<div class="grp-area" data-area="${a}"><h4 class="grp-region">${a} <span class="grp-n">(${ps.length})</span></h4><ul class="grp-list">${ps.map(place).join('')}</ul></div>`
  }).join('')
  return `<h2>קבוצות ומשאבים להורים 👪</h2>
  <p class="lead">כאן ריכזנו ${PLACES.length} מקומות שבהם הורים יכולים לשאול, לשתף ולקרוא מידע: קבוצות הורים, מרכזי מחוננים ואתרי מידע, לפי אזור בארץ. לפני שמפרסמים בקבוצה, כדאי לקרוא את הכללים שלה.</p>
  <section class="panel grp"><h3>חושבים בכיף</h3>${list(OURS)}</section>
  <section class="panel grp grp-dir" id="grpDir">
    <h3>מאגר הקבוצות, המרכזים ואתרי המידע</h3>
    <label class="grp-label" for="grpSearch">חיפוש לפי עיר או שם</label>
    <input class="grp-search" id="grpSearch" type="search" placeholder="למשל: כפר סבא, אשדוד, אמהות" autocomplete="off" enterkeyhint="search">
    <div class="grp-chips" role="group" aria-label="סינון לפי אזור">${chips}</div>
    <p class="grp-count" id="grpCount" aria-live="polite">מוצגים ${PLACES.length} מקומות</p>
    ${sections}
    <p class="grp-empty" id="grpEmpty" hidden>לא מצאנו מקום מתאים. אפשר לנסות מילה אחרת או לבחור "הכול".</p>
  </section>
  <section class="panel grp"><h3>מקורות רשמיים של משרד החינוך</h3>${list(MINISTRY)}
    <p class="grp-intro">חושבים בכיף אינו קשור למשרד החינוך. המידע הרשמי נמצא בקישורים של המשרד. הרשימה המלאה של מרכזי המחוננים נמצאת במאגר למעלה, באזור ארצי.</p></section>
  <div class="panel grp-invite">מכירים עוד קבוצה טובה להורי מחוננים? כתבו לנו בתגובות או ב<a href="https://chat.whatsapp.com/H6L5jeHPNT0AmgmK83oZ8M" target="_blank" rel="noopener">קבוצת הוואטסאפ</a> ונוסיף!</div>`
}

export function bindGroups(): void {
  const dir = document.getElementById('grpDir')
  if (!dir) return
  const input = dir.querySelector<HTMLInputElement>('#grpSearch')!
  const chips = Array.from(dir.querySelectorAll<HTMLButtonElement>('.grp-chip'))
  const places = Array.from(dir.querySelectorAll<HTMLElement>('.grp-place'))
  const areas = Array.from(dir.querySelectorAll<HTMLElement>('.grp-area'))
  const count = dir.querySelector<HTMLElement>('#grpCount')!
  const empty = dir.querySelector<HTMLElement>('#grpEmpty')!
  let area = ''
  const apply = () => {
    const words = norm(input.value).split(' ').filter(Boolean)
    let shown = 0
    for (const el of places) {
      const okArea = !area || el.dataset.area === area
      const hay = el.dataset.find ?? ''
      const okText = words.every((w) => hay.includes(w))
      const show = okArea && okText
      el.hidden = !show
      if (show) shown++
    }
    for (const sec of areas) sec.hidden = !sec.querySelector('.grp-place:not([hidden])')
    empty.hidden = shown > 0
    count.textContent = shown === places.length ? `מוצגים ${shown} מקומות` : `מוצגים ${shown} מתוך ${places.length} מקומות`
  }
  input.addEventListener('input', apply)
  for (const c of chips) c.addEventListener('click', () => {
    area = c.dataset.area ?? ''
    for (const o of chips) { const on = o === c; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)) }
    apply()
  })
}
