import { it } from 'vitest';
import { allSpoken } from '../src/content/spoken';
import { pieceClips, piecesOf } from '../src/content/pieces';
import { findName, names } from '../src/content/names';
import { defaultProfile } from '../src/core/text';
it('x',()=>{const t=[...allSpoken()].filter(x=>x.text.includes('{'));const c=pieceClips(t.map(x=>x.text));console.log(names.length,c.length,t.length);console.log(c.filter(x=>x.key.startsWith('part')).map(x=>x.text+(x.open?'→':'')).join(' | '));
console.log(new Set(names.map(n=>findName(n.latin)![0])).size, names.filter(n=>findName(n.latin)![0]!=='name:'+n.latin.toLowerCase().replace(/[^a-z]/g,'')).map(n=>n.latin));
for(const n of ['Hussam','Hussam Alsabbagh','Hosam Al Sabbagh','hossam','Tarik','Samer','Samar','Hassan','Hasan','Husein','Xaver','حسام','Shady','Ahmad Alali','Yousuf','Nour'])console.log(n,findName(n));
console.log(piecesOf('Ich bin {name}, komme aus {city} und habe als {job} gearbeitet.',{...defaultProfile,name:'Hussam'}));});
