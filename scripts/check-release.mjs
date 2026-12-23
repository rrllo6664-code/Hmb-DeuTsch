// قبل النشر: بينبّه إذا لسا في خانات فاضية بصفحة الخصوصية و Impressum
import { readFileSync } from 'node:fs';
const left = [...readFileSync('privacy.html', 'utf8').matchAll(/\[[^\]\n]+\]/g)].map((m) => m[0].replaceAll('&nbsp;', ' '));
if (left.length) {
  console.log(`::warning file=privacy.html::خانات لازم تتعبّى قبل ما تعلن عن الموقع: ${left.join(' ')}`);
  if (process.argv.includes('--strict')) process.exit(1);
} else console.log('صفحة الخصوصية معبّاة.');
