import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/**
 * يكتب service-worker.js بعد ما يخلص البناء، من الملفات الموجودة فعلًا بـ dist.
 * مهم: ملف واحد ناقص بالقائمة بيفشّل تركيب وضع بلا إنترنت كله.
 */
function serviceWorker(): Plugin {
  return {
    name: 'hm-service-worker',
    apply: 'build',
    writeBundle({ dir }) {
      const files = readdirSync(dir!, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && !f.name.endsWith('.mp3') && !['og-image.png', 'service-worker.js'].includes(f.name))
        .map((f) => `${f.parentPath}/${f.name}`.slice(dir!.length + 1).replaceAll('\\', '/'))
        .sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(`${dir}/${f}`));
      const source = readFileSync('src/service-worker.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace("['__FILES__']", JSON.stringify(['./', ...files]));
      writeFileSync(`${dir}/service-worker.js`, source);
    },
  };
}

export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input: ['index.html', 'privacy.html'] } },
  plugins: [serviceWorker()],
});
