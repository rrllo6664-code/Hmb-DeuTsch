import type { Appointment } from './types';

/** «عندي موعد بكرا»: أهم الجمل قبل ما تروح */
export const appointments: Appointment[] = [
  {
    id: 'doctor', name: 'دكتور', nameDe: 'Arzttermin', icon: 'pulse',
    say: [['Ich habe einen Termin um zehn Uhr.', 'عندي موعد عالعشرة.'], ['Seit drei Tagen habe ich starke Schmerzen, hier.', 'من تلات أيام عندي وجع قوي، هون.'], ['Ich nehme keine anderen Medikamente.', 'ما عم آخد أدوية تانية.'], ['Ich brauche eine Krankmeldung für die Arbeit.', 'بدي تقرير مرضي للشغل.'], ['Muss ich noch einmal wiederkommen?', 'لازم إرجع مرة تانية؟']],
    hear: [
      { line: ['Haben Sie Ihre Versichertenkarte dabei?', 'معك كرت التأمين؟'], reply: ['Ja, hier bitte.', 'إي، تفضلي.'] },
      { line: ['Was führt Sie zu mir?', 'شو جابك لعندي؟'], reply: ['Ich habe seit drei Tagen starke Schmerzen.', 'من تلات أيام عندي وجع قوي.'] },
      { line: ['Machen Sie sich bitte frei.', 'شيل تيابك من فوق من فضلك.'], reply: ['Nur den Pullover?', 'الكنزة بس؟'] },
      { line: ['Haben Sie Vorerkrankungen?', 'عندك أمراض سابقة؟'], reply: ['Nein, ich bin sonst gesund.', 'لأ، غير هيك صحتي منيحة.'] },
    ],
    bring: [['die Versichertenkarte', 'كرت التأمين'], ['die Überweisung', 'التحويلة (إذا طبيب مختص)'], ['die Liste Ihrer Medikamente', 'قائمة أدويتك']],
    tip: 'اكتب أعراضك وتاريخ بدايتها على ورقة قبل ما تروح. إذا نسيت كلمة، فرجيه الورقة.',
  },
  {
    id: 'jobcenter', name: 'Jobcenter', nameDe: 'Jobcenter', icon: 'brief',
    say: [['Ich habe eine Einladung bekommen.', 'وصلتني دعوة.'], ['Ich habe mich bei drei Firmen beworben.', 'قدّمت على تلات شركات.'], ['Ich möchte einen Deutschkurs machen.', 'بدي أعمل دورة ألماني.'], ['Können Sie mir das bitte schriftlich geben?', 'فيك تعطيني ياها مكتوبة؟'], ['Bis wann muss ich das abgeben?', 'لإيمت لازم سلّم هالشي؟']],
    hear: [
      { line: ['Was haben Sie seit dem letzten Termin gemacht?', 'شو عملت من آخر موعد؟'], reply: ['Ich habe Bewerbungen geschrieben und Deutsch gelernt.', 'كتبت طلبات شغل ودرست ألماني.'] },
      { line: ['Hat sich bei Ihnen etwas geändert?', 'تغيّر شي بوضعك؟'], reply: ['Nein, alles ist gleich geblieben.', 'لأ، كلشي متل ما هو.'] },
      { line: ['Haben Sie Ihren Lebenslauf dabei?', 'معك سيرتك الذاتية؟'], reply: ['Ja, hier ist er.', 'إي، تفضل.'] },
      { line: ['Bitte unterschreiben Sie hier.', 'وقّع هون من فضلك.'], reply: ['Darf ich es zuerst lesen?', 'فيني اقراه أول؟'] },
    ],
    bring: [['der Ausweis', 'الهوية أو الإقامة'], ['die Einladung', 'ورقة الدعوة'], ['der Lebenslauf', 'السيرة الذاتية'], ['Ihre Bewerbungen', 'طلبات الشغل اللي بعتها']],
    tip: 'من حقك تجيب حدا معك (Beistand) ليساعدك باللغة.',
  },
  {
    id: 'buergeramt', name: 'البلدية', nameDe: 'Bürgeramt', icon: 'doc',
    say: [['Ich möchte meine neue Adresse anmelden.', 'بدي سجّل عنواني الجديد.'], ['Hier sind meine Unterlagen.', 'تفضلي أوراقي.'], ['Ich buchstabiere meinen Namen.', 'رح هجّي اسمي.'], ['Bekomme ich eine Bestätigung?', 'بيعطوني تأكيد؟'], ['Wie viel kostet das?', 'قديش بيكلّف؟']],
    hear: [
      { line: ['Worum geht es?', 'شو الموضوع؟'], reply: ['Ich möchte mich anmelden.', 'بدي سجّل عنواني.'] },
      { line: ['Seit wann wohnen Sie dort?', 'من إيمت ساكن هنيك؟'], reply: ['Seit dem ersten März.', 'من أول آذار.'] },
      { line: ['Die Wohnungsgeberbestätigung fehlt.', 'ناقصة ورقة تأكيد السكن.'], reply: ['Kann ich sie per E-Mail schicken?', 'فيني ابعتها بالإيميل؟'] },
      { line: ['Stimmen diese Daten so?', 'هالبيانات صحيحة؟'], reply: ['Moment, hier ist ein Fehler.', 'لحظة، هون في غلط.'] },
    ],
    bring: [['der Pass oder Ausweis', 'جواز السفر أو الهوية'], ['die Wohnungsgeberbestätigung', 'تأكيد السكن من صاحب البيت'], ['das Anmeldeformular', 'فورم التسجيل']],
    tip: 'اقرا كلشي قبل ما توقّع، وخصوصًا تهجية اسمك وتاريخ ميلادك.',
  },
  {
    id: 'auslaenderbehoerde', name: 'دائرة الأجانب', nameDe: 'Ausländerbehörde', icon: 'pass',
    say: [['Ich möchte meinen Aufenthaltstitel verlängern.', 'بدي مدّد إقامتي.'], ['Hier sind mein Pass und das Foto.', 'تفضل جواز سفري والصورة.'], ['Welche Unterlagen fehlen noch?', 'شو الأوراق اللي لسا ناقصة؟'], ['Wie lange dauert die Bearbeitung?', 'قديش بتاخد المعاملة؟'], ['Bekomme ich eine Fiktionsbescheinigung?', 'بيعطوني Fiktionsbescheinigung؟ (وثيقة مؤقتة)']],
    hear: [
      { line: ['Ihr Aufenthaltstitel läuft bald ab.', 'إقامتك قربت تنتهي.'], reply: ['Ja, deshalb möchte ich ihn verlängern.', 'إي، لهيك بدي مددها.'] },
      { line: ['Arbeiten Sie zurzeit?', 'عم تشتغل حاليًا؟'], reply: ['Ja, hier ist mein Arbeitsvertrag.', 'إي، تفضل عقد شغلي.'] },
      { line: ['Legen Sie bitte den Finger hier auf.', 'حط إصبعك هون من فضلك.'], reply: ['Welchen Finger?', 'أي إصبع؟'] },
      { line: ['Sie bekommen dann Post von uns.', 'بعدين بيوصلك بريد من عنا.'], reply: ['Ungefähr wann?', 'تقريبًا إيمت؟'] },
    ],
    bring: [['der Pass', 'جواز السفر'], ['der Aufenthaltstitel', 'كرت الإقامة'], ['ein biometrisches Foto', 'صورة بيومترية'], ['Arbeitsvertrag und Lohnabrechnungen', 'عقد الشغل وكشوف الراتب'], ['der Mietvertrag', 'عقد الإيجار']],
    tip: 'هاي جمل لغوية بس، مش نصيحة قانونية. لأسئلة الإقامة راجع مركز استشارة للهجرة (Migrationsberatung)، وهي مجانية.',
  },
  {
    id: 'besichtigung', name: 'معاينة بيت', nameDe: 'Besichtigung', icon: 'home',
    say: [['Vielen Dank, dass ich kommen durfte.', 'شكرًا إنكم خليتوني إجي.'], ['Wie hoch sind die Nebenkosten?', 'قديش المصاريف الإضافية؟'], ['Ab wann ist die Wohnung frei?', 'من إيمت البيت فاضي؟'], ['Die Wohnung gefällt mir sehr.', 'البيت عاجبني كتير.'], ['Hier ist meine Bewerbungsmappe.', 'تفضل ملفي.']],
    hear: [
      { line: ['Was machen Sie beruflich?', 'شو بتشتغل؟'], reply: ['Ich arbeite als {job}.', 'بشتغل {job}.'] },
      { line: ['Haben Sie eine Schufa-Auskunft?', 'معك كشف Schufa؟'], reply: ['Ja, sie ist in der Mappe.', 'إي، بالملف.'] },
      { line: ['Wie viele Personen ziehen ein?', 'كم شخص رح يسكن؟'], reply: ['Wir sind zu viert.', 'نحنا أربعة.'] },
      { line: ['Wir melden uns bei Ihnen.', 'منتواصل معك.'], reply: ['Bis wann entscheiden Sie?', 'لإيمت بتقرروا؟'] },
    ],
    bring: [['die Schufa-Auskunft', 'كشف Schufa'], ['drei Lohnabrechnungen', 'آخر تلات كشوف راتب'], ['eine Ausweiskopie', 'نسخة عن الهوية'], ['die Mietschuldenfreiheitsbescheinigung', 'ورقة إنو ما عليك أجارات متأخرة']],
    tip: 'وصولك قبل بخمس دقايق وسلامك بالاسم بيفرقوا أكتر مما بتتخيل.',
  },
  {
    id: 'interview', name: 'مقابلة شغل', nameDe: 'Vorstellungsgespräch', icon: 'users',
    say: [['Vielen Dank für die Einladung.', 'شكرًا على الدعوة.'], ['Ich habe als {job} gearbeitet.', 'اشتغلت {job}.'], ['Ich lerne schnell und bin zuverlässig.', 'بتعلّم بسرعة وبينعتمد عليي.'], ['Mein Deutsch wird jeden Tag besser.', 'ألمانيتي عم تتحسّن كل يوم.'], ['Wann höre ich von Ihnen?', 'إيمت بتردوا عليي؟']],
    hear: [
      { line: ['Erzählen Sie etwas über sich.', 'احكيلنا عن حالك.'], reply: ['Ich bin {name}, komme aus {city} und habe als {job} gearbeitet.', 'أنا {name} من {city}، واشتغلت {job}.'] },
      { line: ['Warum möchten Sie bei uns arbeiten?', 'ليش بدك تشتغل عنا؟'], reply: ['Ihre Firma hat einen guten Ruf, und die Arbeit passt zu mir.', 'شركتكم سمعتها منيحة والشغل بيناسبني.'] },
      { line: ['Ab wann könnten Sie anfangen?', 'من إيمت فيك تبلّش؟'], reply: ['Ab dem ersten des nächsten Monats.', 'من أول الشهر الجاي.'] },
      { line: ['Haben Sie noch Fragen?', 'عندك أسئلة؟'], reply: ['Ja, wie groß ist das Team?', 'إي، قديش عدد الفريق؟'] },
    ],
    bring: [['der Lebenslauf', 'السيرة الذاتية'], ['Ihre Zeugnisse', 'شهاداتك'], ['ein Stift und Papier', 'قلم وورقة']],
    tip: 'احفظ أول جملتين غيب. إذا البداية مشيت، الباقي بيصير أسهل.',
  },
  {
    id: 'kita', name: 'روضة أو مدرسة', nameDe: 'Elterngespräch', icon: 'child',
    say: [['Ich bin der Vater von Omar.', 'أنا أبو عمر. (الأم: Ich bin die Mutter von …)'], ['Wie geht es ihm in der Gruppe?', 'كيف وضعه بالمجموعة؟'], ['Was können wir zu Hause üben?', 'شو فينا ندرّب عليه بالبيت؟'], ['Zu Hause sprechen wir Arabisch.', 'بالبيت منحكي عربي.'], ['Können Sie das bitte einfacher sagen?', 'فيك تقوليها أبسط؟']],
    hear: [
      { line: ['Wie sehen Sie die Entwicklung?', 'كيف شايف تطوّره؟'], reply: ['Ich finde, er spricht schon viel mehr.', 'برأيي صار يحكي أكتر بكتير.'] },
      { line: ['Er spielt am liebsten allein.', 'بيفضّل يلعب لحاله.'], reply: ['Ist das ein Problem?', 'هالشي مشكلة؟'] },
      { line: ['Wir empfehlen eine Sprachförderung.', 'مننصح ببرنامج دعم لغوي.'], reply: ['Was bedeutet das genau?', 'شو يعني بالضبط؟'] },
      { line: ['Haben Sie noch etwas auf dem Herzen?', 'في شي تاني بقلبك بدك تقوله؟'], reply: ['Ja, er isst kein Schweinefleisch.', 'إي، ما بياكل خنزير.'] },
    ],
    bring: [['ein Notizbuch', 'دفتر للملاحظات'], ['das Untersuchungsheft (gelb)', 'دفتر الفحوصات الأصفر، إذا طلبوه']],
    tip: 'المعلمة رح تبلّش غالبًا بالإيجابي. إذا حكت بسرعة، خليها تكتب أهم نقطة.',
  },
  {
    id: 'bank', name: 'بنك', nameDe: 'Bank', icon: 'card',
    say: [['Ich möchte ein Konto eröffnen.', 'بدي افتح حساب.'], ['Gibt es monatliche Gebühren?', 'في رسوم شهرية؟'], ['Meine Karte funktioniert nicht.', 'كرتي ما عم يشتغل.'], ['Ich möchte meine Karte sperren lassen.', 'بدي وقّف كرتي.'], ['Ich möchte Geld überweisen.', 'بدي حوّل مصاري.']],
    hear: [
      { line: ['Haben Sie einen Ausweis und eine Meldebescheinigung?', 'معك هوية وورقة تسجيل العنوان؟'], reply: ['Ja, beides ist hier.', 'إي، التنين هون.'] },
      { line: ['Haben Sie ein regelmäßiges Einkommen?', 'عندك دخل ثابت؟'], reply: ['Ja, ich arbeite in Teilzeit.', 'إي، بشتغل دوام جزئي.'] },
      { line: ['Die PIN kommt getrennt mit der Post.', 'الرقم السري بيجي لحاله بالبريد.'], reply: ['Wie lange dauert das?', 'قديش بياخد وقت؟'] },
      { line: ['Möchten Sie auch Online-Banking?', 'بدك كمان الخدمة أونلاين؟'], reply: ['Ja, bitte. Können Sie es mir zeigen?', 'إي من فضلك. فيك تفرجيني ياه؟'] },
    ],
    bring: [['der Ausweis oder Pass', 'الهوية أو جواز السفر'], ['die Meldebescheinigung', 'ورقة تسجيل العنوان']],
    tip: 'البنك ما رح يطلب منك أبدًا الرقم السري (PIN) بالتلفون أو بالإيميل.',
  },
];
