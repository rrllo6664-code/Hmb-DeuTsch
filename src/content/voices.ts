/** أصوات المعلّم. الأسماء بمجلدات public/audio وبـ scripts/make-audio.py، فلا تغيّرها. */
export const VOICES = [
  { id: 'anna', name: 'Anna', ar: 'صوت ست، نبرة عالية', female: true },
  { id: 'lena', name: 'Lena', ar: 'صوت ست، نبرة متوسطة', female: true },
  { id: 'marie', name: 'Marie', ar: 'صوت ست، نبرة أخفض', female: true },
  { id: 'paul', name: 'Paul', ar: 'صوت رجل', female: false },
] as const;
export type VoiceId = (typeof VOICES)[number]['id'];
export const isVoice = (v: unknown): v is VoiceId => VOICES.some((x) => x.id === v);
/** الشخص التاني بالحوار دايمًا من الجنس التاني، ليضل الفرق مسموع */
export const otherVoice = (v: VoiceId): 'anna' | 'paul' => (v === 'paul' ? 'anna' : 'paul');
