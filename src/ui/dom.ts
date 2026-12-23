import { icon } from './icons';

export type Child = Node | string | number | null | undefined | false | Child[];
type Attrs = Record<string, unknown>;

/** عنصر DOM. النصوص دايمًا كنص، ولا مرة كـ HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = String(v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v as EventListener);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  add(node, kids);
  return node;
}
export function add(node: Element, kids: Child): void {
  if (Array.isArray(kids)) kids.forEach((k) => add(node, k));
  else if (kids !== null && kids !== undefined && kids !== false) {
    if (kids instanceof Node) node.append(kids);
    else node.append(...mixed(String(kids)));
  }
}

/** جمل ألمانية جوّا نص عربي: بدون عزل بيتخربط ترتيب كلماتها وعلاماتها بالعرض */
const GERMAN = /„[^“]*“|[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9’'-]*(?:[ ,]+(?:…|[A-Za-zÄÖÜäöüß0-9][A-Za-zÄÖÜäöüß0-9’'-]*))+[?!…]?|[A-Za-zÄÖÜäöüß]+[?!]/g;
function mixed(text: string): (Node | string)[] {
  if (!/[\u0600-\u06FF]/.test(text) || !/[A-Za-z]/.test(text)) return [text];
  const out: (Node | string)[] = [];
  let at = 0;
  for (const m of text.matchAll(GERMAN)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const bdi = document.createElement('bdi');
    bdi.lang = 'de';
    bdi.dir = 'ltr';
    bdi.textContent = m[0];
    out.push(bdi);
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}
export function set(node: Element, ...kids: Child[]): void { node.replaceChildren(); add(node, kids); }

/** نص ألماني جوّا صفحة عربية */
export const de = (text: string, cls = '') => el('span', { class: ('de ' + cls).trim(), lang: 'de', dir: 'ltr' }, text);

interface BtnOpts { icon?: string; cls?: string; label?: string; disabled?: boolean; id?: string }
export function btn(text: string, onclick: (e: MouseEvent) => void, o: BtnOpts = {}): HTMLButtonElement {
  return el('button', { type: 'button', id: o.id, class: ('btn ' + (o.cls ?? '')).trim(), onclick, 'aria-label': o.label, disabled: o.disabled }, o.icon ? icon(o.icon) : null, text);
}
export const link = (text: string, href: string, o: BtnOpts = {}) =>
  el('a', { href, class: ('btn ' + (o.cls ?? '')).trim(), 'aria-label': o.label }, o.icon ? icon(o.icon) : null, text);
export const iconBtn = (name: string, label: string, onclick: (e: MouseEvent) => void, cls = '') =>
  el('button', { type: 'button', class: ('icon-btn ' + cls).trim(), 'aria-label': label, title: label, onclick }, icon(name));

let toastTimer = 0;
export function toast(msg: string): void {
  const t = document.getElementById('toast')!;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('show'), 3200);
}

/** بديل confirm(): بيشتغل بكل مكان، ومفهوم لقارئ الشاشة */
export function ask(title: string, text: string, yes: string, cls = 'danger'): Promise<boolean> {
  return new Promise((resolve) => {
    const d = el('dialog', { class: 'modal', 'aria-labelledby': 'modal-title' },
      el('h2', { id: 'modal-title' }, title), el('p', {}, text),
      el('div', { class: 'row' }, btn(yes, () => d.close('yes'), { cls }), btn('لأ، رجوع', () => d.close(), { cls: 'quiet' })));
    d.addEventListener('close', () => { resolve(d.returnValue === 'yes'); d.remove(); });
    document.body.append(d);
    d.showModal();
  });
}
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
