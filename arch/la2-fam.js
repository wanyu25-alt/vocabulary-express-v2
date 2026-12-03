/* 詞彙特快車｜學習分析：各站詞彙熟悉度＋下載複習教材（教師 2026-12-03 決定）
   聽讀練習 1～4 站、口語練習 1～4 站分開；依「獨立完成率」（沒有提示就答對÷有效作答）分三級：
   ≥80% 熟悉、40～79% 部分熟悉、<40% 完全陌生。練過 1 次就分級，少於 3 次標「練習次數少」，沒練過的不列。
   只讀既有作答紀錄 S.recs（目前個案），不新增第二套紀錄。每一級可以下載含國字、注音、圖片的複習教材（可列印的 HTML）。
   位置：上方「📊 學習分析」的「各站詞彙熟悉度」分頁（家長可以直接看、直接下載，不需要教師密碼）。 */
if(LA2.on){
const FM={HI:.8,LO:.4,FEW:3};window.LA2FAM=FM;
FM.LV=[['fa','熟悉','#2e9e5b'],['mid','部分熟悉','#e3a21a'],['weak','完全陌生','#d1574e']];
FM.MODES=[['quiet','🎧 聽讀練習'],['oral','🗣️ 口語練習']];
FM.lv=r=>r>=FM.HI?'fa':r>=FM.LO?'mid':'weak';
/* 一個站的每個詞：有效次數、獨立次數 */
FM.station=sid=>{const m=new Map();for(const r of S.recs||[]){const x=r&&r.ext&&r.ext.la2;if(!x||x.st!==sid||!LA.valid(r))continue;if(x.of>1&&x.step!==x.of)continue;   /* 兩步驟的題只算最後一步（說） */
  const id=r.itemId||r.cid;if(!id)continue;const o=m.get(id)||{id,text:r.itemText||((byId(id)||{}).text)||id,n:0,I:0,last:0};o.n++;if(r.independent===true)o.I++;o.last=Math.max(o.last,r.ts||r.t||0);m.set(id,o)}
 const out={fa:[],mid:[],weak:[]};for(const o of m.values()){o.rate=o.I/o.n;o.few=o.n<FM.FEW;out[FM.lv(o.rate)].push(o)}
 for(const k in out)out[k].sort((a,b)=>a.rate-b.rate||a.text.localeCompare(b.text,'zh-Hant'));return out};
FM.bar=d=>{const n=d.fa.length+d.mid.length+d.weak.length;return `<div class="fmbar" role="img" aria-label="${FM.LV.map(([k,t])=>t+' '+d[k].length).join('、')}">${FM.LV.map(([k,t,c])=>d[k].length?`<i style="flex:${d[k].length};background:${c}" title="${t} ${d[k].length}"></i>`:'').join('')}</div>
 <div class="fmleg">${FM.LV.map(([k,t,c])=>`<span><b style="background:${c}"></b>${t} ${d[k].length}</span>`).join('')}<span>共 ${n} 個詞</span></div>`};
FM.words=a=>a.map(o=>`<span class="fmw" title="獨立完成 ${o.I}／${o.n} 次">${esc(o.text)}${o.few?'<small>（練習次數少）</small>':''}</span>`).join('');
FM.html=()=>{let h=`<div class="box" id="fmsec" style="width:min(720px,96%);text-align:left"><h3 style="margin:0 0 2px">📋 各站詞彙熟悉度</h3> <small>（依每個詞在這一站的獨立完成率；聽、說、讀、打各站分開）</small>
 <details><summary><small>怎麼分級？</small></summary><small>獨立完成率＝沒有提示就答對的次數÷有效作答次數（略過、技術問題不算）。<b>熟悉</b>：80% 以上；<b>部分熟悉</b>：40%～79%；<b>完全陌生</b>：不到 40%。練習過 1 次就分級，少於 ${FM.FEW} 次會標示「練習次數少」，還沒練過的詞不列出。「選擇後表達」只算說的那一步。</small></details>`;
 for(const [mode,mn] of FM.MODES){h+=`<h4 class="fmh">${mn}</h4>`;for(const s of LA2.of(mode)){const d=FM.station(s.id),n=d.fa.length+d.mid.length+d.weak.length;
   h+=`<div class="fmst" data-st="${s.id}"><div class="fmt">${s.ic} ${esc(s.n)}</div>`+(n?FM.bar(d)+`<div class="fmg">${FM.LV.map(([k,t,c])=>`<div class="fml" data-lv="${k}"><div class="fmlh" style="border-color:${c}"><b>${t}（${d[k].length}）</b><button class="btn alt sm" ${d[k].length?'':'disabled'} onclick="LA2FAM.dl('${s.id}','${k}')">⬇ 下載複習教材</button></div><div class="fmws">${d[k].length?FM.words(d[k]):'<small>—</small>'}</div></div>`).join('')}</div>`:'<small class="fmno">還沒有練習紀錄</small>')+`</div>`}}
 return h+'</div>'};
/* 放在上方「📊 學習分析」（家長看的頁面）的第三個分頁；後台的學習分析不列出（教師 2026-12-03） */
try{PAR.TABS=[...PAR.TABS.filter(([k])=>k!=='fam'),['fam','各站詞彙熟悉度']];PAR.sec.fam=()=>{try{return FM.html()}catch(e){console.warn('LA2 fam',e);return '<div class="box">目前無法顯示，請重新整理。</div>'}}}catch(e){console.warn('LA2 fam tab',e)}
/* ---------- 下載複習教材（可列印的 HTML；圖片內嵌，換電腦也看得到） ---------- */
FM.img64=src=>new Promise(res=>{if(!src)return res('');if(/^data:/.test(src))return res(src);fetch(src).then(r=>r.ok?r.blob():null).then(b=>{if(!b)return res('');const f=new FileReader();f.onload=()=>res(f.result);f.onerror=()=>res('');f.readAsDataURL(b)}).catch(()=>res(''))});
FM.doc=async(sid,k)=>{const s=LA2.st(sid),lvn=FM.LV.find(x=>x[0]===k)[1],d=FM.station(sid)[k],p=LRN.cur(),day=new Date().toLocaleDateString('zh-TW'),e=esc;
 const cards=[];for(const o of d){const c=byId(o.id)||{},src=await FM.img64(c.img);cards.push(`<div class="cd">${src?`<img src="${src}" alt="">`:'<div class="ni"></div>'}<div class="w">${e(c.text||o.text)}</div><div class="z">${e(c.zy||'')}</div></div>`)}
 return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>複習教材｜${e(s.n)}｜${lvn}</title>
<style>@page{size:A4;margin:12mm}body{font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;margin:0 auto;max-width:190mm;color:#1f2a37;background:#fff}h1{font-size:22px;margin:8px 0 2px}.meta{color:#555;margin:0 0 10px;font-size:14px}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm}.cd{border:1.5px solid #c9d3df;border-radius:10px;padding:4mm;text-align:center;break-inside:avoid;page-break-inside:avoid}.cd img{width:100%;aspect-ratio:1;object-fit:contain}.ni{aspect-ratio:1}
.w{font-size:30px;font-weight:700;margin-top:2mm;letter-spacing:2px}.z{font-size:18px;color:#c0392b;margin-top:1mm}.pb{margin:10px 0}@media print{.pb{display:none}}</style></head><body>
<p class="pb"><button onclick="print()" style="font-size:18px;padding:6px 16px">🖨 列印</button></p>
<h1>詞彙特快車 複習教材｜${e(s.n)}｜${lvn}（${d.length} 個詞）</h1><p class="meta">${p&&p.name?'學生：'+e(p.name)+'　':''}日期：${e(day)}　請陪孩子看圖、念一念、說一說。</p>
<div class="g">${cards.join('')}</div></body></html>`};
FM.dl=async(sid,k)=>{try{const s=LA2.st(sid),lvn=FM.LV.find(x=>x[0]===k)[1],p=LRN.cur(),html=await FM.doc(sid,k);
  const nm=('複習教材_'+((p&&p.name)||'學生')+'_'+s.n.replace(/[｜|\\/:*?"<>]/g,'')+'_'+lvn+'_'+ymd()+'.html').replace(/\s+/g,'');FM.last={name:nm,html};RE.dl(nm,'text/html;charset=utf-8',html);
  try{ACL.log('下載複習教材：'+s.n+' '+lvn,p&&p.id);save()}catch(e){}}catch(e){console.warn('LA2 fam dl',e);alert('下載失敗，請再試一次')}};
(()=>{const st=document.createElement('style');st.textContent=
 '#fmsec .fmh{margin:12px 0 4px}.fmst{border:1.5px solid #d6dde8;border-radius:12px;padding:8px 10px;margin:6px 0;background:#fff}.fmt{font-weight:700;font-size:17px;margin-bottom:4px}'+
 '.fmbar{display:flex;height:18px;border-radius:9px;overflow:hidden;background:#eef1f5}.fmbar i{display:block;height:100%}'+
 '.fmleg{display:flex;flex-wrap:wrap;gap:12px;font-size:14px;margin:4px 0 6px}.fmleg b{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}'+
 '.fmg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.fml{min-width:0}.fmlh{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;border-left:5px solid;padding-left:6px;margin-bottom:4px}'+
 '.fml button:disabled{opacity:.35;cursor:default}.fmws{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:16px;line-height:1.5}.fmw small{color:#7a8699;font-size:12px}.fmno{color:#7a8699}'+
 '@media (max-width:760px){.fmg{grid-template-columns:1fr}}';document.head.appendChild(st)})();
}
