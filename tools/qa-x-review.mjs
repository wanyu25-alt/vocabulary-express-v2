// 產生「詞彙連結站問句排除名單」確認清單（教師 2026-12-12，ADAPT-AUDIT.md 第 3 項）
//   node tools/qa-x-review.mjs → QA-EXCLUDE-REVIEW.md
// 只讀 vocab/lang/qa-bank.json 和 tools/qa-x-proposal.json，不修改題庫。
import fs from 'fs';
const R=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const BK='vocab/lang/qa-bank.before-xnarrow-2026-12-12.json',QB=R(fs.existsSync(new URL('../'+BK,import.meta.url))?BK:'vocab/lang/qa-bank.json')/* 已套用縮小時，讀原本的題庫才找得到整類排除的問句 */,V=R('vocab/vocabulary.json'),P=R('tools/qa-x-proposal.json').q;
const W=new Map(V.map(v=>[v.id,v])),byWord=new Map(V.filter(v=>v.hasImage!==false).map(v=>[v.word,v.id]));
/* 每一句：答案、原本排除幾個 */
const Q=new Map();for(const it of QB.items)for(const q of it.qs){if((q.x||[]).length<20)continue;const o=Q.get(q.q)||{q:q.q,ans:[],x:new Set(),ids:[]};o.ans.push(W.get(it.id).word);o.ids.push(it.id);q.x.forEach(i=>o.x.add(i));Q.set(q.q,o)}
const miss=[...Q.keys()].filter(k=>!(k in P));if(miss.length){console.error('沒有建議的問句：',miss);process.exit(1)}
const keep=[],nar=[],unk=new Set();
for(const o of Q.values()){const p=P[o.q];if(p==='keep'){keep.push(o);continue}
 const ex=p.filter(w=>{if(o.ans.includes(w))return false;if(!byWord.has(w)){unk.add(w);return false}return true});
 o.ex=ex;o.free=[...o.x].filter(i=>!o.ids.includes(i)&&!ex.includes(W.get(i).word)).length;nar.push(o)}
const L=[];L.push('# 詞彙連結站問句：排除名單確認清單（2026-12-12）','',
 '**這是什麼**：「詞彙連結站 ★ 語意選擇」出題時，為了避免兩個選項都對，題庫會把「也符合這句話」的詞排除，不拿來當干擾圖。',
 `有 ${Q.size} 句問句（${[...Q.values()].reduce((s,o)=>s+o.ans.length,0)} 題）把一整類的詞都排除了，例如「什麼在汪汪叫？」排除全部動物，所以干擾圖只能用別類的圖，「較難」那一段沒辦法真的變難。`,'',
 '**我的建議分兩種**：',
 `- **A. 縮小排除名單**（${nar.length} 句）：只有答案，或列出的少數幾個詞也算對。其他同類的詞就可以當干擾圖。`,
 `- **B. 維持整類排除**（${keep.length} 句）：同類的詞大多都答得對（例如「誰帶我去公園？」任何家人都可以），維持現在的做法。`,'',
 '**請您做的事**：看 A 表，「也算對的詞」如果漏了，請直接寫上去；不同意縮小的，在框框打 ✗。都看完告訴我，我再套用到題庫。',
 '題庫目前**沒有修改**。建議檔：`tools/qa-x-proposal.json`；套用前會先備份原本的 `vocab/lang/qa-bank.json`。','');
L.push(`## A. 縮小排除名單（${nar.length} 句）`,'','| ✔ | 問句 | 答案 | 也算對的詞（不當干擾圖） | 可以多用的同類干擾圖 |','|---|---|---|---|---|');
for(const o of nar)L.push(`| ☐ | ${o.q} | ${[...new Set(o.ans)].join('、')} | ${o.ex.length?o.ex.join('、'):'（只有答案）'} | ${o.free} 個 |`);
L.push('',`## B. 維持整類排除（${keep.length} 句）`,'','同類的詞大多都答得對，這些問句的干擾圖會繼續用其他類的圖。如果您覺得某一句其實只有少數幾個答案，請告訴我。','','| 問句 | 答案 |','|---|---|');
for(const o of keep)L.push(`| ${o.q} | ${[...new Set(o.ans)].join('、')} |`);
if(unk.size)L.push('',`<small>建議裡提到、但詞彙庫沒有（或沒有圖片）的詞，已自動略過：${[...unk].join('、')}</small>`);
fs.writeFileSync(new URL('../QA-EXCLUDE-REVIEW.md',import.meta.url),L.join('\n')+'\n');
console.log('A 縮小',nar.length,'B 維持',keep.length,'略過的詞',unk.size);
