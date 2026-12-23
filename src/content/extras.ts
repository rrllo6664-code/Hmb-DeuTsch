import type { PhoneCall, PlacementItem, SoundDrill } from './types';

export const calls: PhoneCall[] = [
  {
    id: 'practice', level: 'A1', title: 'العيادة عم تأكد موعدك', who: 'Praxis Dr. Weber',
    setup: 'عندك موعد عند الدكتور هالأسبوع. التلفون عم يرن.',
    turns: [
      { line: ['Guten Tag, Praxis Doktor Weber. Spreche ich mit {name}?', 'مرحبا، عيادة الدكتور ويبر. معي {name}؟'], goal: 'أكّد إنك إنت', reply: ['Ja, das bin ich.', 'إي، أنا هو.'] },
      { line: ['Ihr Termin am Donnerstag um neun muss leider ausfallen.', 'موعدك يوم الخميس عالتسعة انلغى للأسف.'], goal: 'اسأل عن موعد جديد', reply: ['Haben Sie einen neuen Termin für mich?', 'عندكم موعد جديد إلي؟'] },
      { line: ['Freitag um halb elf. Passt das?', 'الجمعة عالعشرة ونص. بيناسبك؟'], goal: 'وافق وعيد الموعد لتتأكد', reply: ['Ja, Freitag um halb elf passt.', 'إي، الجمعة عالعشرة ونص بيناسبني.'] },
      { line: ['Prima, bis Freitag. Auf Wiederhören!', 'ممتاز، للجمعة. مع السلامة!'], goal: 'ودّعها', reply: ['Danke, auf Wiederhören!', 'شكرًا، مع السلامة!'] },
    ],
    questions: [
      { q: 'إيمت الموعد الجديد؟', options: ['الخميس 9:00', 'الجمعة 10:30', 'الجمعة 11:30'], correct: 1 },
      { q: 'ليش اتصلت؟', options: ['الموعد القديم انلغى', 'لازم تدفع فاتورة', 'نتيجة التحليل جاهزة'], correct: 0 },
    ],
  },
  {
    id: 'parcel', level: 'A2', title: 'سائق الطرد ضايع', who: 'Paketdienst',
    setup: 'ناطر طرد من الصبح. رقم غريب عم يتصل.',
    turns: [
      { line: ['Hallo, Paketdienst hier. Ich finde Ihren Eingang nicht.', 'مرحبا، خدمة الطرود. مش لاقي مدخلك.'], goal: 'قله المدخل من ورا، من الحوش', reply: ['Der Eingang ist hinten, im Hof.', 'المدخل من ورا، بالحوش.'] },
      { line: ['Welche Hausnummer war das, vierzehn oder vierzig?', 'أي رقم بناية، 14 ولا 40؟'], goal: 'رقمك 14', reply: ['Vierzehn. Eins, vier.', 'أربعطعش. واحد أربعة.'] },
      { line: ['Okay. Ich habe zwei Pakete. Können Sie runterkommen?', 'تمام. معي طردين. فيك تنزل؟'], goal: 'هلق نازل', reply: ['Ja, ich komme sofort runter.', 'إي، هلق بنزل.'] },
      { line: ['Super, ich warte zwei Minuten.', 'ممتاز، بستنى دقيقتين.'], goal: 'اشكره', reply: ['Vielen Dank, bis gleich!', 'شكرًا كتير، هلق منلتقى!'] },
    ],
    questions: [
      { q: 'كم طرد معه؟', options: ['واحد', 'طردين', '14 طرد'], correct: 1 },
      { q: 'قديش رح يستنى؟', options: ['دقيقتين', 'عشر دقايق', 'ما رح يستنى'], correct: 0 },
    ],
  },
  {
    id: 'flat', level: 'B1', title: 'المؤجّر اتصل بخصوص البيت', who: 'Hausverwaltung',
    setup: 'بعتت طلب على بيت من أسبوع. هلق عم يتصلوا.',
    turns: [
      { line: ['Guten Tag, Hausverwaltung Berger. Sie hatten sich für die Zweizimmerwohnung interessiert.', 'مرحبا، إدارة أبنية بيرغر. كنت مهتم بالبيت أبو غرفتين.'], goal: 'أكّد واسأل إذا لسا فاضي', reply: ['Ja, genau. Ist sie noch frei?', 'إي بالضبط. لسا فاضي؟'] },
      { line: ['Ja, aber der Vormieter zieht erst Mitte Juli aus. Wäre das für Sie in Ordnung?', 'إي، بس المستأجر القديم بيطلع بنص تموز. بيناسبك؟'], goal: 'مش مشكلة، بدك تنتقل بآب', reply: ['Das ist kein Problem. Ich würde gern im August einziehen.', 'مش مشكلة. بحب انتقل بآب.'] },
      { line: ['Gut. Mir fehlt nur noch Ihre letzte Lohnabrechnung.', 'تمام. ناقصني بس آخر كشف راتب.'], goal: 'بتبعته اليوم بالإيميل', reply: ['Die schicke ich Ihnen heute noch per E-Mail.', 'ببعتلك ياه اليوم بالإيميل.'] },
      { line: ['Schön. Dann lade ich Sie für Dienstag, siebzehn Uhr, zur Besichtigung ein.', 'حلو. إذًا بعزمك عالمعاينة يوم الثلاثاء الساعة 5.'], goal: 'وافق واشكرها', reply: ['Dienstag um siebzehn Uhr, sehr gern. Vielen Dank!', 'الثلاثاء الساعة 5، بكل سرور. شكرًا كتير!'] },
    ],
    questions: [
      { q: 'شو الورقة الناقصة؟', options: ['كشف الراتب', 'نسخة الهوية', 'كشف Schufa'], correct: 0 },
      { q: 'إيمت المعاينة؟', options: ['الثلاثاء 5 المسا', 'الخميس 7 المسا', 'نص تموز'], correct: 0 },
    ],
  },
  {
    id: 'complaint', level: 'B2', title: 'خدمة الزباين عم تماطل', who: 'Kundenservice',
    setup: 'الشركة سحبت مبلغ مرتين من حسابك. هلق دورك تحكي معهم.',
    turns: [
      { line: ['Willkommen beim Kundenservice, mein Name ist Vogt. Was kann ich für Sie tun?', 'أهلا بخدمة الزباين، اسمي فوغت. شو بقدر ساعدك؟'], goal: 'انسحب مبلغ مرتين بأيار', reply: ['Im Mai wurde mir der Beitrag zweimal abgebucht.', 'بأيار انسحب مني الاشتراك مرتين.'] },
      { line: ['Das kann ich hier so nicht nachvollziehen. Haben Sie einen Beleg?', 'مش مبيّن عندي هالشي. معك إثبات؟'], goal: 'معك كشف الحساب، وبتقدر تبعته', reply: ['Ja, ich kann Ihnen den Kontoauszug zusenden.', 'إي، بقدر ابعتلك كشف الحساب.'] },
      { line: ['Gut, das kann allerdings bis zu sechs Wochen dauern.', 'تمام، بس ممكن ياخد لستة أسابيع.'], goal: 'مش مقبول، اطلب مهلة أقصر', reply: ['Das ist mir zu lange. Ich erwarte die Rückzahlung innerhalb von 14 Tagen.', 'هاد طويل عليي. بنتظر رجوع المبلغ خلال 14 يوم.'] },
      { line: ['Ich vermerke das als dringend. Sie bekommen heute noch eine Bestätigung.', 'بسجّلها مستعجلة. اليوم بيوصلك تأكيد.'], goal: 'اطلب رقم المعاملة', reply: ['Danke. Könnten Sie mir bitte noch die Vorgangsnummer nennen?', 'شكرًا. ممكن تعطيني رقم المعاملة؟'] },
    ],
    questions: [
      { q: 'قديش قالت ممكن ياخد وقت؟', options: ['14 يوم', 'لستة أسابيع', 'لآخر السنة'], correct: 1 },
      { q: 'شو رح يوصلك اليوم؟', options: ['المبلغ', 'تأكيد', 'عقد جديد'], correct: 1 },
    ],
  },
];

/** أصعب الأصوات على العربي */
export const sounds: SoundDrill[] = [
  { id: 'ue', title: 'ü و u', tip: 'قول «إي» وضلّك عم تقولها، وبس دوّر شفافك متل «أو».', mouth: 'اللسان لقدام متل «إي»، والشفاف مدوّرة.', pairs: [['Tür', 'Tour'], ['für', 'fuhr'], ['Brüder', 'Bruder'], ['Kühe', 'Kuh']], words: [['fünf', 'خمسة'], ['Schüler', 'طالب'], ['Tschüss!', 'مع السلامة!']] },
  { id: 'oe', title: 'ö و o', tip: 'قول «إيه» (متل é) ودوّر شفافك.', mouth: 'متل ü بس التم مفتوح أكتر شوي.', pairs: [['schön', 'schon'], ['können', 'konnten'], ['Öfen', 'Ofen'], ['Höhle', 'hohl']], words: [['Brötchen', 'رغيف صغير'], ['hören', 'يسمع'], ['zwölf', 'اثنا عشر']] },
  { id: 'pb', title: 'p و b', tip: 'مع p بيطلع هوا من تمّك. حط ورقة قدام شفافك: لازم تتحرك مع p، وما تتحرك مع b.', mouth: 'الشفاف مسكّرة بالتنين، الفرق بالهوا بس.', pairs: [['packen', 'backen'], ['Pass', 'Bass'], ['Oper', 'Ober'], ['Gepäck', 'Gebäck']], words: [['Pause', 'استراحة'], ['Papier', 'ورق'], ['Polizei', 'شرطة']] },
  { id: 'ei', title: 'ei و ie', tip: 'اقرا الحرف التاني بالإنجليزي: ei = «آي»، و ie = «إي» طويلة.', mouth: 'ei بتفتح التم وبعدين بتسكّره. ie ثابتة.', pairs: [['Wein', 'Wien'], ['Leid', 'Lied'], ['reisen', 'riesen'], ['bleiben', 'blieben']], words: [['Miete', 'أجرة البيت'], ['Arbeit', 'شغل'], ['vielleicht', 'يمكن']] },
  { id: 'ch', title: 'ich و ach', tip: 'بعد a, o, u هي «خ» عربية عادية: Buch. بعد i, e, ä, ö, ü هي أنعم، متل ه مع ابتسامة: ich.', mouth: 'ich: لسانك لفوق لقدام. ach: من الحلق متل خ.', pairs: [['dicht', 'Docht'], ['Bücher', 'Buch'], ['Nächte', 'Nacht'], ['Löcher', 'Loch']], words: [['ich möchte', 'بدي'], ['acht', 'ثمانية'], ['nicht', 'مش']] },
  { id: 'str', title: 'حروف متلاصقة', tip: 'لا تزيد «إ» قبل الكلمة ولا بنصها: Straße مش «إشتراسه». ابدأ من آخرها: raße، traße، Straße.', mouth: 'st و sp بأول الكلمة = «شت» و«شب».', pairs: [['Strand', 'Rand'], ['Sprache', 'Rache'], ['Stadt', 'satt'], ['Preis', 'Reis']], words: [['Straße', 'شارع'], ['sprechen', 'يحكي'], ['Strumpf', 'جراب']] },
  { id: 'wv', title: 'w و v و f', tip: 'w الألمانية = v الإنجليزية (الشفة التحتانية على الأسنان مع صوت). و v غالبًا = «ف».', mouth: 'حط سنانك على شفتك التحتانية: w فيها رجّة بالحلق، f بلا رجّة.', pairs: [['Wein', 'fein'], ['Wald', 'Fall'], ['wir', 'vier'], ['Wetter', 'Vetter']], words: [['Wasser', 'مي'], ['Vater', 'أب'], ['Wohnung', 'بيت']] },
  { id: 'z', title: 'z و s', tip: 'z = «تس» سوا بنفس واحد. و s بأول الكلمة = «ز».', mouth: 'z بتبلّش بلسانك على سنانك متل «ت».', pairs: [['Zeit', 'seit'], ['zehn', 'sehen'], ['Zoo', 'so'], ['zelten', 'selten']], words: [['Zug', 'قطار'], ['zwanzig', 'عشرون'], ['bezahlen', 'يدفع']] },
];

/** المحطة صفر: [الحرف، لفظه بالعربي، كلمة، معناها] */
export const alphabet: [string, string, string, string][] = [
  ['A a', 'آ', 'Apfel', 'تفاحة'], ['B b', 'بِه', 'Ball', 'كرة'], ['C c', 'تسِه', 'Computer', 'كمبيوتر'], ['D d', 'دِه', 'Danke', 'شكرًا'],
  ['E e', 'إيه', 'Ei', 'بيضة'], ['F f', 'إف', 'Fisch', 'سمكة'], ['G g', 'گِه (ج مصرية)', 'Geld', 'مصاري'], ['H h', 'ها', 'Haus', 'بيت'],
  ['I i', 'إي', 'Idee', 'فكرة'], ['J j', 'يوت (ي)', 'Ja', 'نعم'], ['K k', 'كا', 'Kaffee', 'قهوة'], ['L l', 'إل', 'Licht', 'ضو'],
  ['M m', 'إم', 'Mutter', 'أم'], ['N n', 'إن', 'Nase', 'أنف'], ['O o', 'أو', 'Oma', 'ستّي'], ['P p', 'پِه', 'Park', 'حديقة'],
  ['Q q', 'كو', 'Quittung', 'إيصال'], ['R r', 'إر (متل غ خفيفة)', 'Reis', 'رز'], ['S s', 'إس', 'Sonne', 'شمس'], ['T t', 'تِه', 'Tee', 'شاي'],
  ['U u', 'أو (ضمّة)', 'Uhr', 'ساعة'], ['V v', 'فاو', 'Vater', 'أب'], ['W w', 'ڤِه', 'Wasser', 'مي'], ['X x', 'إكس', 'Taxi', 'تكسي'],
  ['Y y', 'أوبسيلون', 'Handy', 'موبايل'], ['Z z', 'تسِت', 'Zug', 'قطار'], ['Ä ä', 'إه (آ أوملاوت)', 'Äpfel', 'تفاح (جمع)'], ['Ö ö', 'أُو أوملاوت', 'Öl', 'زيت'],
  ['Ü ü', 'يو أوملاوت', 'Tür', 'باب'], ['ß', 'إستسِت (س مشددة)', 'Straße', 'شارع'],
];
export const letterGroups: [string, string, string, string][] = [
  ['sch', 'ش', 'Schule', 'مدرسة'], ['st (أول الكلمة)', 'شت', 'Stadt', 'مدينة'], ['sp (أول الكلمة)', 'شب', 'Sport', 'رياضة'], ['ei', 'آي', 'mein', 'إلي'],
  ['ie', 'إي طويلة', 'vier', 'أربعة'], ['eu / äu', 'أوي', 'heute', 'اليوم'], ['ch', 'خ أو ه ناعمة', 'Buch', 'كتاب'], ['tsch', 'تش', 'Deutsch', 'ألماني'],
];

/** اختبار تحديد المستوى: 4 أسئلة لكل مستوى، بيوقف أول ما يصعب */
export const placement: PlacementItem[] = [
  { level: 'A1', say: 'Wie heißt du?', ask: 'شو الجواب المناسب؟', options: ['Ich heiße Sara.', 'Ich bin gut, danke.', 'Aus Syrien.'], correct: 0 },
  { level: 'A1', say: 'Was kostet das Brot?', ask: 'عن شو عم يسأل؟', options: ['عن السعر', 'عن الحجم', 'عن المكان'], correct: 0 },
  { level: 'A1', say: 'Heute … ich Kaffee.', ask: 'شو الكلمة الناقصة؟', options: ['trinke', 'trinken', 'trinkt'], correct: 0 },
  { level: 'A1', say: 'Der Termin ist um halb neun.', ask: 'أي ساعة الموعد؟', options: ['9:30', '8:30', '9:00'], correct: 1 },
  { level: 'A2', say: 'Was hast du gestern gemacht?', ask: 'شو الجواب المناسب؟', options: ['Ich bin zu Hause geblieben.', 'Ich gehe ins Kino.', 'Ich möchte schlafen.'], correct: 0 },
  { level: 'A2', say: 'Ich komme nicht, weil ich …', ask: 'كمّل الجملة صح:', options: ['muss arbeiten.', 'arbeiten muss.', 'arbeite muss.'], correct: 1 },
  { level: 'A2', say: 'Ihr Paket liegt beim Nachbarn.', ask: 'وين الطرد؟', options: ['عند الجيران', 'بمركز البريد', 'ضاع'], correct: 0 },
  { level: 'A2', say: 'Diese Wohnung ist … als die andere.', ask: 'شو الكلمة الناقصة؟', options: ['mehr billig', 'billiger', 'am billigsten'], correct: 1 },
  { level: 'B1', say: 'Könnten Sie mir sagen, …', ask: 'كمّل الجملة صح:', options: ['wo ist das Lager?', 'wo das Lager ist?', 'das Lager wo ist?'], correct: 1 },
  { level: 'B1', say: 'Das sehe ich anders.', ask: 'شو بتعني؟', options: ['ما شفت الشي', 'رأيي غير رأيك', 'شفت واحد تاني'], correct: 1 },
  { level: 'B1', say: 'Das ist die Frau, … mir geholfen hat.', ask: 'شو الكلمة الناقصة؟', options: ['die', 'der', 'das'], correct: 0 },
  { level: 'B1', say: 'Reduzierte Ware ist vom Umtausch ausgeschlossen.', ask: 'شو بتعني؟', options: ['المخفّض فيك تبدّله', 'المخفّض ما بيتبدّل', 'المحل مسكّر'], correct: 1 },
  { level: 'B2', say: 'Der Antrag … letzte Woche abgelehnt.', ask: 'شو الكلمة الناقصة؟', options: ['hat', 'wurde', 'ist'], correct: 1 },
  { level: 'B2', say: 'Wenn du mich gefragt hättest, …', ask: 'كمّل الجملة صح:', options: ['hätte ich dir geholfen.', 'ich helfe dir.', 'ich habe dir geholfen.'], correct: 0 },
  { level: 'B2', say: 'Das Argument greift zu kurz.', ask: 'شو بتعني؟', options: ['الحجّة قصيرة وواضحة', 'الحجّة مش كافية', 'الوقت خلص'], correct: 1 },
  { level: 'B2', say: 'Na toll, der Zug fällt aus.', ask: 'كيف حاسس المتكلم؟', options: ['مبسوط', 'متضايق', 'متفاجئ بفرح'], correct: 1 },
];

/** [مذكر، مؤنث، عربي] */
export const jobs: [string, string, string][] = [
  ['Koch', 'Köchin', 'طباخ'], ['Fahrer', 'Fahrerin', 'سائق'], ['Verkäufer', 'Verkäuferin', 'بائع'], ['Lehrer', 'Lehrerin', 'معلم'],
  ['Pfleger', 'Pflegerin', 'ممرض / عناية'], ['Arzt', 'Ärztin', 'طبيب'], ['Apotheker', 'Apothekerin', 'صيدلاني'], ['Ingenieur', 'Ingenieurin', 'مهندس'],
  ['Elektriker', 'Elektrikerin', 'كهربائي'], ['Friseur', 'Friseurin', 'حلاق'], ['Schneider', 'Schneiderin', 'خياط'], ['Mechaniker', 'Mechanikerin', 'ميكانيكي'],
  ['Programmierer', 'Programmiererin', 'مبرمج'], ['Buchhalter', 'Buchhalterin', 'محاسب'], ['Lagerarbeiter', 'Lagerarbeiterin', 'عامل مستودع'], ['Student', 'Studentin', 'طالب جامعي'],
  ['Schüler', 'Schülerin', 'طالب مدرسة'], ['Hausmann', 'Hausfrau', 'بالبيت مع العيلة'],
];
/** [ألماني، عربي] */
export const homeCities: [string, string][] = [
  ['Damaskus', 'الشام'], ['Aleppo', 'حلب'], ['Homs', 'حمص'], ['Hama', 'حماة'], ['Latakia', 'اللادقية'], ['Tartus', 'طرطوس'], ['Idlib', 'إدلب'],
  ['Daraa', 'درعا'], ['Suweida', 'السويدا'], ['Deir ez-Zor', 'دير الزور'], ['Rakka', 'الرقة'], ['Hasaka', 'الحسكة'], ['Qamischli', 'القامشلي'],
  ['Bagdad', 'بغداد'], ['Beirut', 'بيروت'], ['Gaza', 'غزة'], ['Kairo', 'القاهرة'],
];

/** «احكي عن حالك»: مرتبة من السهل للأصعب */
export const aboutMe: { level: 'A1' | 'A2' | 'B1' | 'B2'; de: string; ar: string }[] = [
  { level: 'A1', de: 'Hallo, ich heiße {name}.', ar: 'مرحبا، اسمي {name}.' },
  { level: 'A1', de: 'Ich komme aus {city} und wohne in {town}.', ar: 'أنا من {city} وساكن بـ {town}.' },
  { level: 'A1', de: 'Ich bin {job} von Beruf.', ar: 'مهنتي {jobAr}.' },
  { level: 'A2', de: 'Ich bin seit {months} Monaten in Deutschland.', ar: 'صرلي {months} شهر بألمانيا.' },
  { level: 'A2', de: 'In {city} habe ich als {job} gearbeitet.', ar: 'بـ {city} اشتغلت {jobAr}.' },
  { level: 'B1', de: 'Ich lerne Deutsch, damit ich hier als {job} arbeiten kann.', ar: 'عم أتعلم ألماني لأقدر اشتغل هون {jobAr}.' },
  { level: 'B1', de: 'Am Anfang war es schwer, aber inzwischen fühle ich mich in {town} wohl.', ar: 'بالأول كان صعب، بس هلق مرتاح بـ {town}.' },
  { level: 'B2', de: 'Rückblickend bin ich froh, dass ich trotz aller Schwierigkeiten drangeblieben bin.', ar: 'لما برجع لورا بفكري، مبسوط إني كمّلت رغم كل الصعوبات.' },
];
