// 套用「詞彙連結站問句排除名單」縮小建議（教師 2026-12-12 同意 QA-EXCLUDE-REVIEW.md）
//   node tools/qa-x-apply.mjs
// - 先備份 vocab/lang/qa-bank.json → vocab/lang/qa-bank.before-xnarrow-2026-12-12.json（已存在就不覆蓋）
// - tools/qa-x-proposal.json 裡是陣列的問句：x 改成「同一句的其他答案＋也算對的詞」，並標記 xn:1；"keep" 的問句不動。
// - 重新執行 tools/make-qa.mjs 產生題庫後，要再執行一次這個檔案。
// - 要復原：把備份檔改名回 qa-bank.json。
import fs from 'fs';
const U=p=>new URL('../'+p,import.meta.url),R=p=>JSON.parse(fs.readFileSync(U(p),'utf8'));
const BK='vocab/lang/qa-bank.before-xnarrow-2026-12-12.json';
if(!fs.existsSync(U(BK)))fs.copyFileSync(U('vocab/lang/qa-bank.json'),U(BK));
const QB=R('vocab/lang/qa-bank.json'),V=R('vocab/vocabulary.json'),P=R('tools/qa-x-proposal.json').q;
const byWord=new Map(V.filter(v=>v.hasImage!==false).map(v=>[v.word,v.id]));
const ansOf=new Map();for(const it of QB.items)for(const q of it.qs){if(!ansOf.has(q.q))ansOf.set(q.q,new Set());ansOf.get(q.q).add(it.id)}
let n=0,before=0,after=0;
for(const it of QB.items)for(const q of it.qs){const p=P[q.q];if(!Array.isArray(p)||!(q.x&&q.x.length>=20||q.xn))continue;
 const x=new Set([...ansOf.get(q.q)].filter(i=>i!==it.id));p.forEach(w=>{const i=byWord.get(w);if(i&&i!==it.id)x.add(i)});
 before+=(q.x||[]).length;q.x=[...x];after+=q.x.length;if(!q.x.length)delete q.x;q.xn=1;n++}
QB.xnarrow={date:'2026-12-12',by:'教師同意 QA-EXCLUDE-REVIEW.md',n,backup:BK.split('/').pop()};
fs.writeFileSync(U('vocab/lang/qa-bank.json'),JSON.stringify(QB));
console.log('縮小',n,'題；排除的詞',before,'→',after);
