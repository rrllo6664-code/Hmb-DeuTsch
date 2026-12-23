/** مقاطع الصوت الجاهزة: اسم الملف محسوب من النص نفسه، فما بدنا جدول يربطهن */

/** النص متل ما بينقال: بلا علامات ما بتنسمع */
export const spokenText = (t: string): string =>
  t.normalize('NFC').replace(/[„“”"]/g, '').replace(/…/g, ' ').replace(/\s+/g, ' ').trim().replace(/[\s.]+$/, '');

/** cyrb53: بصمة قصيرة وثابتة */
export function clipName(text: string): string {
  const s = spokenText(text);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
