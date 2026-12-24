// بيكتب قائمة كل الجمل اللي بدها صوت، وبيحدّث src/content/audio-ids.json: node scripts/list-audio.mjs list.json
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const { filledSpoken, spokenPieces } = await vite.ssrLoadModule('/src/content/spoken.ts');
const { clipName, spokenText } = await vite.ssrLoadModule('/src/core/clips.ts');
const files = new Map();
for (const { text, voice } of filledSpoken()) { const id = clipName(text); if (!files.has(id)) files.set(id, { id, voice, text: spokenText(text) }); else if (files.get(id).text !== spokenText(text)) throw new Error('بصمة مكررة: ' + text); }
const pieces = spokenPieces().map((p) => ({ id: clipName(p.key), voice: 1, text: p.text, lang: p.lang, open: p.open }));
for (const p of pieces) if (files.has(p.id)) throw new Error('بصمة مكررة: ' + p.text);
const ids = (v) => [...files.values()].filter((f) => f.voice === v).map((f) => f.id).sort();
writeFileSync(process.argv[2] ?? 'audio-list.json', JSON.stringify([...files.values(), ...pieces]));
writeFileSync('src/content/audio-ids.json', JSON.stringify({ main: ids(1), other: ids(0), pieces: pieces.map((p) => p.id).sort() }));
console.log(files.size + pieces.length, 'مقطع');
await vite.close();
