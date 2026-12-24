/**
 * أسماء إلها مقطع جاهز بأصوات المعلّمين: 'الاسم بالعربي|طرق كتابته باللاتيني'.
 * الصوت بيتولّد من الكتابة العربية، حتى ينلفظ الاسم متل ما بيلفظه صاحبه.
 */
const LIST = `
حسام|Hussam Hossam Husam Houssam
محمد|Mohammad Mohammed Muhammad Mohamed Mohamad Muhammed
أحمد|Ahmad Ahmed Ahmet
محمود|Mahmoud Mahmud Mahmood
خالد|Khaled Khalid Chaled
علي|Ali Aly
عمر|Omar Omer Umar
حسن|Hassan Hasan
حسين|Hussein Hussain Hossein Husain Hüseyin Hosein
يوسف|Youssef Yousef Yusuf Yousuf Josef Jussef Yousif
إبراهيم|Ibrahim Ebrahim Ibraheem
مصطفى|Mustafa Mostafa Moustafa
عبد الله|Abdullah Abdallah Abdulla
عبد الرحمن|Abdulrahman Abdelrahman Abdurrahman Abdalrahman Abdulrhman
عبد القادر|Abdulkader Abdelkader Abdulqader Abdalkader
عبد الكريم|Abdulkarim Abdelkarim Abdulkareem
عبد العزيز|Abdulaziz Abdelaziz
عبد الهادي|Abdulhadi Abdelhadi
عبدو|Abdo Abdou Abdu
سامي|Sami Samy
سامر|Samer
سمير|Samir Sameer
ماهر|Maher
ماجد|Majed Majid
مازن|Mazen Mazin
مالك|Malek Malik
معاذ|Muaz Moaz Muath Mouaz
معتز|Mutaz Moutaz Motaz Moataz
مهند|Muhannad Mohannad Mohanad Muhanad
مجد|Majd
مروان|Marwan
مؤيد|Moayad Muayad Mouayad
منير|Munir Mounir Moneer
مراد|Murad Mourad
موسى|Musa Moussa Mousa
طارق|Tarek Tariq Tarik Tareq
طلال|Talal
طه|Taha
زياد|Ziad Zyad Ziyad
زكريا|Zakaria Zakariya Zakaryia
زيد|Zaid Zeid Zayd
زاهر|Zaher
رامي|Rami Ramy
رائد|Raed Raid
رياض|Riad Riyad Reyad
رضا|Rida Reda Reza
ربيع|Rabie Rabea Rabih
راشد|Rashed Rashid
رفيق|Rafik Rafiq Rafeek
رغد|Raghad Raghd
وائل|Wael Wail
وليد|Walid Waleed
وسيم|Wasim Waseem Wassim
وسام|Wissam Wisam Wesam
يحيى|Yahya Yahia Yehia
ياسر|Yasser Yaser Yasir
ياسين|Yassin Yasin Yaseen Yassine
يزن|Yazan
يامن|Yamen Yamin
يونس|Younes Yunus Younis
نادر|Nader Nadir
نزار|Nizar Nezar
نور|Nour Noor Nur
نور الدين|Noureddin Nureddin Nouraldin Noureddine
نضال|Nidal Nedal
ناصر|Naser Nasser Nasir
نبيل|Nabil Nabeel
نعيم|Naim Naeem
أنس|Anas
أيمن|Ayman Aiman
أمجد|Amjad Amjed
أشرف|Ashraf
أكرم|Akram
أدهم|Adham
أيهم|Ayham Aiham
أسامة|Osama Usama Oussama
أمير|Amir Ameer Emir
أنور|Anwar
أسعد|Asaad Assad Asad
أيوب|Ayoub Ayyub Ayub
آدم|Adam
إسماعيل|Ismail Ismael Ismaeel Esmail
إلياس|Elias Ilyas Elyas Ilias
إياد|Iyad Eyad
إيهاب|Ihab Ehab
بلال|Bilal Belal
بشار|Bashar
باسل|Basel Bassel Basil
باسم|Bassem Basem Basim
بدر|Badr Bader
بهاء|Bahaa Baha
بشير|Bashir Basheer
تامر|Tamer
تيم|Taim Taym Tim Teim
جمال|Jamal Gamal Dschamal
جلال|Jalal Galal
جابر|Jaber Jabir
جهاد|Jihad Jehad
جورج|George Georg Jorge
جاد|Jad Gad
حازم|Hazem Hazim
حمزة|Hamza Hamzah Hamzeh
حمد|Hamad
حامد|Hamed Hamid
حيدر|Haidar Haider Haydar Hayder
حاتم|Hatem Hatim
داود|Dawood Daoud David Dawud Daud
ديار|Diyar Diar
سعيد|Said Saeed Saied
سليمان|Suleiman Sulaiman Soliman Suliman Sleiman Süleyman
سالم|Salem Salim
سعد|Saad
سيف|Saif Seif Sayf
شادي|Shadi Schadi Chadi
صالح|Saleh Salih
صلاح|Salah
صهيب|Suhaib Sohaib Suhayb
ضياء|Diaa Dia Diya
عادل|Adel Adil
عامر|Amer
عماد|Imad Emad
عمار|Ammar Amar
عمرو|Amr Amro
عصام|Issam Essam Isam
عيسى|Issa Isa Eissa
عدنان|Adnan
علاء|Alaa Ala
عبادة|Obada Ubada Oubada
عبيدة|Obaida Ubaida Obeida
عزام|Azzam Azam
غسان|Ghassan Gassan
غيث|Ghaith Gaith Ghayth
فادي|Fadi Fady
فراس|Firas Feras
فيصل|Faisal Faysal Fesal
فؤاد|Fouad Fuad Foad
فارس|Fares Faris
فهد|Fahd Fahed
فواز|Fawaz Fawwaz
قاسم|Qasem Kasem Qassem Kassem Qasim
قصي|Qusai Kusai Qusay Kosay Qosay
قيس|Qais Kais Qays
كريم|Karim Kareem Kerim
كمال|Kamal Kemal
كنان|Kinan Kenan
لؤي|Louai Loai Luay Louay
ليث|Laith Leith Layth
هادي|Hadi Hady
هاني|Hani Hany
هشام|Hisham Hicham Hesham Hischam
هيثم|Haitham Haytham Haysam
همام|Humam Hummam Homam
آزاد|Azad
آلان|Alan
روجار|Rojar
دلوفان|Dilovan Delovan
سيبان|Siban Sipan
شيرو|Shero Shero
جوان|Jwan Juan Joan Cwan Ciwan
رودي|Rodi Rudi
محمد علي|Mohammadali
فاطمة|Fatima Fatema Fatma Fatimah
مريم|Mariam Maryam Meryem Mariem Miriam
عائشة|Aisha Aischa Aicha Ayesha Ayscha
زينب|Zainab Zeinab Zaynab Zeynep
خديجة|Khadija Khadijah Chadidscha
آية|Aya Ayah Aia
آلاء|Alaah Aalaa
أسماء|Asmaa Asma
أماني|Amani
أمل|Amal
أميرة|Amira Ameera
إيمان|Iman Eman
إسراء|Israa Esraa Isra Esra
بتول|Batoul Batool Batul
بشرى|Bushra Boushra Buschra
بيان|Bayan
تالا|Tala
جنى|Jana Janna
جودي|Joudi Judi Judy Joudy
حلا|Hala
حنان|Hanan
هالة|Halah Hallah
هبة|Heba Hiba
هدى|Huda Houda Hoda
هند|Hind Hend
هناء|Hanaa Hana
دعاء|Duaa Doaa Dua
دانا|Dana
ديما|Dima Deema
دنيا|Dunia Dounia Donia
رنا|Rana
رانيا|Rania Raniya
راما|Rama
ريم|Reem Rim
ريما|Rima Reema
رهف|Rahaf
روان|Rawan Rowan
رولا|Rola Roula Rula
رشا|Rasha Rascha
رؤى|Roaa Ruaa Roua
رحمة|Rahma Rahmeh
زهراء|Zahraa Zahra
سارة|Sara Sarah
سلمى|Salma Selma
سمر|Samar
سميرة|Samira Sameera
سوزان|Suzan Susan Souzan
سوسن|Sawsan Sausan
سعاد|Suad Souad Soad
سناء|Sanaa Sana
سيرين|Sirin Sereen Cyrine
شام|Sham Scham
شهد|Shahd Shahed Schahd
شيماء|Shaimaa Shaima Schaima Shimaa
شيرين|Shirin Sherin Schirin Shereen
صفاء|Safaa Safa
ضحى|Duha Doha Douha
عبير|Abeer Abir
علا|Ola Oula Ula
غادة|Ghada Gada
غفران|Ghufran Ghofran
فرح|Farah
فداء|Fidaa Fida
لمى|Lama
لما|Lamah
لانا|Lana
لين|Leen Lin Lyn
ليلى|Layla Leila Laila Leyla
لينا|Lina Leena
لبنى|Lubna Loubna
مايا|Maya Maja
منى|Mona Muna Mouna
منال|Manal
مها|Maha
مي|May Mai
ميس|Mais Mays
ميساء|Maysaa Maisaa Maysa Maisa
مروة|Marwa Marwah
ملك|Malak
نادين|Nadine Nadin
نادية|Nadia Nadja
نجلاء|Najlaa Najla
نسرين|Nisreen Nasrin Nesrin Nisrin
نهى|Noha Nuha
نوال|Nawal
هيا|Haya
هيفاء|Haifa Hayfa Haifaa
وفاء|Wafaa Wafa
وعد|Waad Wad
ياسمين|Yasmin Yasmine Yasmeen Jasmin
يارا|Yara
روز|Rose
روجين|Rojin Rogin
نوروز|Nawroz Newroz
الصباغ|Alsabbagh Sabbagh Al-Sabbagh Alsabagh Elsabbagh
الأحمد|Alahmad Al-Ahmad
المحمد|Almohammad Al-Mohammad Almuhammad
العلي|Alali Al-Ali
الحسن|Alhassan Al-Hassan Alhasan
الحسين|Alhussein Al-Hussein Alhussain
الخطيب|Alkhatib Khatib Al-Khatib Alkhateeb
الحموي|Alhamwi Hamwi Al-Hamwi Hamawi
الحلبي|Alhalabi Halabi Al-Halabi
الشامي|Alshami Al-Shami Shami
الحمصي|Alhomsi Homsi Al-Homsi
المصري|Almasri Masri Al-Masri
النجار|Alnajjar Najjar Al-Najjar Alnajar
الحداد|Alhaddad Haddad Al-Haddad
الخوري|Alkhouri Khoury Khouri Al-Khoury
العبد الله|Alabdullah Al-Abdullah Alabdallah
الإبراهيم|Alibrahim Al-Ibrahim
الخالد|Alkhaled Al-Khaled
الجاسم|Aljasem Jasem Al-Jasem Jassem
درويش|Darwish Darwich Darwisch
`;

/** مفتاح مرن: بيساوي بين Hussam وHosam، وبين Tarek وTariq */
const strict = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const loose = (s: string) => strict(s)
  .replace(/sch|sh|ch(?=a)/g, 'x').replace(/ou|oo|o/g, 'u').replace(/ee|ie|y|j(?=a)/g, 'i').replace(/q/g, 'k').replace(/e/g, 'a').replace(/(.)\1+/g, '$1');

export interface NameEntry { ar: string; latin: string }
export const names: NameEntry[] = [];
const exact = new Map<string, string>();
const near = new Map<string, string | null>();
for (const line of LIST.trim().split('\n')) {
  const [ar, all] = line.split('|') as [string, string];
  const latin = all.split(' ');
  const id = strict(latin[0]!);
  names.push({ ar, latin: latin[0]! });
  for (const l of latin) {
    if (!exact.has(strict(l))) exact.set(strict(l), id);
    const k = loose(l);
    /* إذا نفس المفتاح لاسمين مختلفين، ما منخمّن */
    near.set(k, near.has(k) && near.get(k) !== id ? null : id);
  }
}
export const nameKey = (latin: string): string => 'name:' + strict(latin);
/** الاسم متل ما كتبه الطالب ← مفاتيح مقاطعه، أو null إذا في قطعة ما إلها مقطع */
export function findName(typed: string): string[] | null {
  const find = (x: string) => exact.get(strict(x)) ?? near.get(loose(x)) ?? null;
  if (!strict(typed)) return null;
  const whole = find(typed);
  if (whole) return ['name:' + whole];
  const parts = typed.trim().split(/\s+/).filter((x) => !/^(al|el)$/i.test(x)).map(find);
  return parts.length > 1 && parts.every((x) => x !== null) ? parts.map((x) => 'name:' + x) : null;
}
