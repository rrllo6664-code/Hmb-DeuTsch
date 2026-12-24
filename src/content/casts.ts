import type { Mood } from '../stage/actor';
import type { Cast } from '../stage/stage';

/** شو بيعمل الشخص إذا الطالب قال Ja وهو مش فاهم */
export type OopsAct = Mood | 'helper' | 'leave';
const c = (set: Cast['set'], look: Cast['look'], voice: Cast['voice'], more: Partial<Cast> = {}): Cast => ({ set, look, voice, ...more });
const s = (act: OopsAct, cast: Cast) => ({ ...cast, act });

/** كل مشهد: وين صاير، ومين قدامك. الصوت لازم يناسب الشخصية: anna للست، paul للرجل. */
export const sceneCasts: Record<string, Cast & { act: OopsAct }> = {
  'pharmacy-other-meds': s('helper', c('pharmacy', 'pharmacist', 'anna')),
  'doctor-reception': s('puzzled', c('reception', 'receptionist', 'anna')),
  'doctor-pain': s('puzzled', c('clinic', 'doctor', 'paul')),
  checkout: s('happy', c('market', 'cashier', 'anna')),
  'missing-word': s('leave', c('tools', 'toolman', 'paul')),
  'return-item': s('happy', c('clothes', 'seller', 'anna')),
  'office-missing-paper': s('hurry', c('office', 'clerk', 'anna')),
  'office-number': s('happy', c('lobby', 'guard', 'paul')),
  'office-decision': s('write', c('office', 'officer', 'paul')),
  'ticket-control': s('puzzled', c('train', 'inspector', 'paul', { hold: 'scanner' })),
  announcement: s('leave', c('platform', 'trainstaff', 'paul')),
  'ask-directions-back': s('happy', c('street', 'oldlady', 'anna')),
  'work-instruction': s('leave', c('warehouse', 'foreman', 'paul', { hold: 'clipboard' })),
  'work-break': s('happy', c('breakroom', 'workmate', 'anna', { hold: 'mug' })),
  'work-meeting': s('puzzled', c('meeting', 'chief', 'anna')),
  'work-criticism': s('angry', c('meeting', 'critic', 'paul')),
  'neighbour-hall': s('puzzled', c('stairs', 'neighbour', 'anna')),
  'landlord-repair': s('leave', c('home', 'landlord', 'paul', { hold: 'phone', call: true })),
  'kita-door': s('leave', c('kita', 'kitateacher', 'anna')),
  'parents-evening': s('write', c('classroom', 'teacher', 'anna')),
  'phone-hold': s('happy', c('reception', 'operator', 'anna', { call: true })),
  'phone-delivery': s('leave', c('door', 'driver', 'paul', { hold: 'phone', call: true })),
  'street-compliment': s('puzzled', c('street', 'passerby', 'paul')),
  'street-english': s('happy', c('cafe', 'waiter', 'paul', { hold: 'tray' })),
  'street-rude': s('angry', c('bikepath', 'cyclist', 'paul', { mood: 'angry' })),
};

/** حوار كل محطة على الخريطة */
export const stationCasts: Record<string, Cast> = {
  hallo: c('classroom', 'classmate', 'anna'),
  baeckerei: c('bakery', 'baker', 'anna'),
  restaurant: c('cafe', 'waiter', 'paul', { hold: 'clipboard' }),
  supermarkt: c('aisle', 'shopboy', 'paul'),
  bahnhof: c('platform', 'passerby', 'paul'),
  termin: c('reception', 'receptionist', 'anna', { hold: 'phone', call: true }),
  arzt: c('clinic', 'doctorF', 'anna'),
  apotheke: c('pharmacy', 'colleague', 'paul'),
  buergeramt: c('office', 'clerk', 'anna'),
  familie: c('coffee', 'neighbour', 'anna'),
  kleidung: c('clothes', 'seller', 'anna'),
  freunde: c('classroom', 'friend', 'paul'),
  wochenende: c('breakroom', 'critic', 'paul', { hold: 'mug' }),
  wohnung: c('flat', 'landlord', 'paul', { hold: 'clipboard' }),
  telefon: c('clinic', 'operator', 'anna', { call: true }),
  post: c('post', 'postman', 'paul'),
  kita: c('kita', 'kitateacher', 'anna'),
  handyvertrag: c('phoneshop', 'phoneguy', 'paul'),
  jobcenter: c('jobcenter', 'clerk', 'anna'),
  vorstellung: c('meeting', 'chief', 'anna'),
  reklamation: c('phoneshop', 'phoneguy', 'paul'),
  nachbarn: c('stairs', 'downstairs', 'paul', { mood: 'angry' }),
  meinung: c('breakroom', 'friend', 'paul', { hold: 'mug' }),
  arbeit: c('meeting', 'chief', 'anna', { hold: 'phone', call: true }),
  gehalt: c('meeting', 'chief', 'anna'),
  praesentation: c('meeting', 'officer', 'paul'),
  diskussion: c('meeting', 'critic', 'paul'),
  widerspruch: c('office', 'officer', 'paul'),
  kritik: c('breakroom', 'workmate', 'anna', { hold: 'mug' }),
  smalltalk: c('party', 'friend', 'paul', { hold: 'glass' }),
};
