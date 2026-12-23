// يولّد أيقونات PNG وصورة المشاركة من icon.svg. بده Playwright: npx playwright install chromium
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = readFileSync('public/icon.svg', 'utf8');
const font = (f) => `url(data:font/woff2;base64,${readFileSync('node_modules/' + f).toString('base64')})`;
const b = await chromium.launch();
const shot = async (w, h, html, path) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path, omitBackground: true }); await p.close(); };
const page = (size, extra = '') => `<style>body{margin:0;${extra}}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`;
await shot(192, 192, page(192), 'public/icon-192.png');
await shot(512, 512, page(512), 'public/icon-512.png');
await shot(512, 512, page(400, 'display:grid;place-items:center;height:512px;background:#0f3d34').replace('rx="104"', ''), 'public/icon-maskable.png');
const wag = (t, k = '') => `<span class="w ${k}"><i>${t}</i></span>`;
await shot(1200, 630, `<html dir="rtl"><style>
@font-face{font-family:R;src:${font('@fontsource-variable/readex-pro/files/readex-pro-arabic-wght-normal.woff2')};font-weight:160 700}
@font-face{font-family:B;src:${font('@fontsource/barlow/files/barlow-latin-700-normal.woff2')};font-weight:700}
body{margin:0;width:1200px;height:630px;background:#0f3d34;color:#fff;font:600 72px/1.35 R,B;display:flex;flex-direction:column;justify-content:space-between;padding:64px 0 0;box-sizing:border-box}
h1,p{margin:0;padding:0 72px;font-size:72px;font-weight:600}p{font-size:32px;font-weight:400;color:#d5e8e0}
.t{direction:ltr;display:flex;gap:10px;padding-left:72px;font:700 45px/1.2 B}.w{background:#cfe2da;border-radius:14px;padding:14px 14px 22px;color:#10211d}.w i{font-style:normal;display:block;background:#fff;border-radius:8px;padding:12px 20px}.w.v,.w.e{background:#ffd21f}.v i{background:#10211d;color:#ffd21f}.e i{background:#ffeb9c}.w:first-child{border-top-left-radius:44px}
.r{height:96px;border-top:6px solid #8fb3a6;background:#0a2c25}</style><div><h1>احكي ألماني من أول دقيقة</h1><p>مواقف حقيقية، وجوابك بصوتك. من A1 لحد B2</p></div><div><div class="t">${wag('Heute')}${wag('möchte', 'v')}${wag('ich')}${wag('Deutsch')}${wag('sprechen', 'e')}</div><div class="r" style="margin-top:8px"></div></div></html>`, 'public/og-image.png');
await b.close();
