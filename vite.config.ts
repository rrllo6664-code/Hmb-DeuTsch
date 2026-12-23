import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** يولّد service-worker.js بقائمة الملفات الفعلية ورقم نسخة بيتغيّر لحاله مع كل بناء */
function serviceWorker(): Plugin {
  return {
    name: 'hm-service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const statics = readdirSync('public').filter((f) => f !== 'og-image.png');
      const hash = createHash('sha256');
      for (const f of built) { const b = bundle[f]!; hash.update(f).update(b.type === 'chunk' ? b.code : b.source); }
      for (const f of statics) hash.update(readFileSync(`public/${f}`));
      const files = ['./', ...new Set(['index.html', 'privacy.html', ...built, ...statics])];
      const source = readFileSync('src/service-worker.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace("['__FILES__']", JSON.stringify(files));
      this.emitFile({ type: 'asset', fileName: 'service-worker.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input: ['index.html', 'privacy.html'] } },
  plugins: [serviceWorker()],
});
