/* 詞彙特快車｜學習分析：詞彙熟悉度卡（教師 2026-12-12 決定）
   一個詞一張卡：正面是詞語＋注音，翻到背面是「聽、說、打」三角形圖和熟悉度分類。
   不分站別：同一個詞在不同學習站的紀錄合併到同一張卡，依能力分成三種：
     聽：聽詞選圖、文字辨認、看圖選字、語意選擇、詞彙整合站的「選圖」那一步
     說：引導說詞、自主說詞、看圖回答（自己想出來說）
     打：看圖打字、聽音打字、看字打字
   不列入：剛聽過答案才說（詞彙整合站、選擇後表達的「說」那一步，算仿說，另外記次數）、連連看、短語、句子（一題含好幾個詞）。
   每種能力的分級和「各站詞彙熟悉度」相同：獨立完成率 ≥80% 熟悉、40～79% 部分熟悉、<40% 陌生；沒練過＝未練習。
   整個詞：練過的能力全部熟悉＝熟悉；全部陌生＝陌生；其他＝部分熟悉。
   只讀既有作答紀錄 S.recs（目前個案），不新增第二套紀錄。
   位置：上方「📊 學習分析」的「詞彙熟悉度卡」分頁；可以下載可列印的詞彙卡（雙面或並排）和表格（Excel 可開）。 */
if(LA2.on){
const WC={ui:{lv:'all',q:'',sort:'lv'}};window.LA2WC=WC;
WC.AB=[['L','聽','👂'],['S','說','🗣️'],['T','打','⌨️']];
WC.LV=[['fa','熟悉','#2e9e5b'],['mid','部分熟悉','#e3a21a'],['weak','陌生','#d1574e']];
WC.HI=.8;WC.LO=.4;WC.FEW=3;
WC.lvOf=r=>r>=WC.HI?'fa':r>=WC.LO?'mid':'weak';
WC.lvN=k=>(WC.LV.find(x=>x[0]===k)||[0,'未練習','#9aa5b1']);
WC.LISTEN=['pick','readPic','picText','qaPick'];WC.SPEAK=['name','qaSay'];WC.TYPE=['typePic','typeListen','typeWord'];
/* 一筆紀錄屬於哪一種能力：L／S／T；'H'＝剛聽過才說（仿說）；null＝不列入 */
WC.kind=x=>{if(!x||!x.act)return null;const a=x.act,sp=x.of>1?x.step===x.of:WC.SPEAK.includes(a);
 if(WC.TYPE.includes(a))return 'T';
 if(a==='pickSay')return x.step<x.of?'L':(x.heard?'H':'S');
 if(WC.SPEAK.includes(a))return x.heard?'H':'S';
 if(WC.LISTEN.includes(a))return sp&&x.of>1?null:'L';
 return null};
WC.data=()=>{const m=new Map();for(const r of S.recs||[]){const x=r&&r.ext&&r.ext.la2;if(!x||x.st==='REV'||!LA.valid(r))continue;const k=WC.kind(x);if(!k)continue;
  const id=r.itemId||r.cid;if(!id)continue;const c=byId(id)||{};
  const o=m.get(id)||{id,text:c.text||r.itemText||id,zy:c.zy||'',L:{n:0,I:0},S:{n:0,I:0},T:{n:0,I:0},H:0,last:0};
  if(k==='H')o.H++;else{o[k].n++;if(r.independent===true)o[k].I++}o.last=Math.max(o.last,r.ts||r.t||0);m.set(id,o)}
 const out=[];for(const o of m.values()){const lvs=[];for(const [a] of WC.AB){const s=o[a];s.rate=s.n?s.I/s.n:null;s.lv=s.n?WC.lvOf(s.rate):null;s.few=s.n>0&&s.n<WC.FEW;if(s.lv)lvs.push(s.lv)}
  if(!lvs.length)continue;   /* 只有仿說紀錄：沒有可判定的能力 */
  o.lv=lvs.every(v=>v==='fa')?'fa':lvs.every(v=>v==='weak')?'weak':'mid';o.nAb=lvs.length;out.push(o)}
 return out};
WC.ord={fa:0,mid:1,weak:2};
WC.list=()=>{const u=WC.ui,q=(u.q||'').trim();let a=WC.data();const cnt={all:a.length,fa:0,mid:0,weak:0};a.forEach(o=>cnt[o.lv]++);
 if(u.lv!=='all')a=a.filter(o=>o.lv===u.lv);if(q)a=a.filter(o=>o.text.includes(q)||(o.zy||'').replace(/\s/g,'').includes(q.replace(/\s/g,'')));
 a.sort(u.sort==='txt'?(x,y)=>x.text.localeCompare(y.text,'zh-Hant'):u.sort==='new'?(x,y)=>y.last-x.last:(x,y)=>WC.ord[y.lv]-WC.ord[x.lv]||x.text.localeCompare(y.text,'zh-Hant'));
 return{a,cnt}};
/* ---------- 三角形圖（和「孩子目前的學習狀況」五角形同一種畫法） ---------- */
WC.tri=(o,W)=>{W=W||200;const C=W/2,cy=W*.54,R=W*.33,pt=(i,f)=>{const a=-Math.PI/2+i*2*Math.PI/3;return[C+R*f*Math.cos(a),cy+R*f*Math.sin(a)]},col=WC.lvN(o.lv)[2],fs=Math.round(W*.075);
 let s=`<svg class="wctri" viewBox="0 0 ${W} ${W}" width="100%" role="img" aria-label="${WC.AB.map(([k,n])=>n+' '+(o[k].n?Math.round(o[k].rate*100)+'%':'未練習')).join('、')}">`+[.25,.5,.75,1].map(f=>`<polygon points="${[0,1,2].map(i=>pt(i,f).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#ccd3dd"/>`).join('');
 WC.AB.forEach(([k,n],i)=>{const s0=o[k],[x2,y2]=pt(i,1),[x,y]=pt(i,i?1.32:1.28);
  s+=`<line x1="${C}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#dde3ec" ${s0.n?'':'stroke-dasharray="4 4"'}/>`+
   `<text x="${x.toFixed(1)}" y="${(y-(i?0:fs*.4)).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${fs+2}" font-weight="700" fill="${s0.n?'#222':'#9aa5b1'}">${n}</text>`+
   `<text x="${x.toFixed(1)}" y="${(y+(i?fs*1.05:fs*.75)).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${fs-1}" fill="${s0.n?WC.lvN(s0.lv)[2]:'#9aa5b1'}">${s0.n?Math.round(s0.rate*100)+'%':'未練習'}</text>`});
 s+=`<polygon points="${WC.AB.map(([k],i)=>pt(i,o[k].n?Math.max(o[k].rate,.04):0).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="${col}33" stroke="${col}" stroke-width="2"/>`;
 WC.AB.forEach(([k],i)=>{if(!o[k].n)return;const[x,y]=pt(i,Math.max(o[k].rate,.04));s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(W*.022).toFixed(1)}" fill="${col}"/>`});return s+'</svg>'};
WC.rows=o=>WC.AB.map(([k,n,ic])=>{const s=o[k];return `<div class="wcr"><span>${ic} ${n}</span>${s.n?`<b style="color:${WC.lvN(s.lv)[2]}">${WC.lvN(s.lv)[1]}</b><small>${s.I}／${s.n} 次${s.few?'・次數少':''}</small>`:'<b style="color:#9aa5b1">未練習</b><small></small>'}</div>`}).join('')+
 (o.H?`<div class="wcr wch"><small>另有先聽再說（仿說）${o.H} 次，不列入</small></div>`:'');
WC.badge=o=>{const[,t,c]=WC.lvN(o.lv);return `<span class="wcbg" style="background:${c}">${t}</span>`};
WC.card=o=>`<div class="wc" data-id="${esc(o.id)}" data-lv="${o.lv}" onclick="LA2WC.flip(this,event)" role="button" tabindex="0" aria-label="${esc(o.text)}，點一下翻面">
 <div class="wcin"><div class="wcf"><div class="wcw">${esc(o.text)}</div><div class="wcz">${esc(o.zy)}</div><small class="wct">點一下翻面</small></div>
 <div class="wcb"><div class="wcbh"><b>${esc(o.text)}</b>${WC.badge(o)}</div>${WC.tri(o,170)}${WC.rows(o)}
  <button class="btn alt sm wcd" onclick="event.stopPropagation();LA2WC.dl([${JSON.stringify(o.id).replace(/"/g,'&quot;')}])">⬇ 下載這張</button></div></div></div>`;
WC.flip=(el,ev)=>{if(ev&&ev.target&&ev.target.closest('button'))return;el.classList.toggle('on')};
WC.flipAll=on=>document.querySelectorAll('#wcsec .wc').forEach(e=>e.classList.toggle('on',on));
WC.set=(k,v)=>{WC.ui[k]=v;const b=document.getElementById('wcbody');if(b){b.innerHTML=WC.body();if(k==='q'){}}else home()};
WC.body=()=>{const{a,cnt}=WC.list(),u=WC.ui;
 return `<div class="wcbar">${[['all','全部'],...WC.LV.map(x=>[x[0],x[1]])].map(([k,t])=>`<button class="btn sm ${u.lv===k?'go':'alt'}" data-lv="${k}" onclick="LA2WC.set('lv','${k}')">${t}（${cnt[k]}）</button>`).join('')}</div>
 <div class="wcbar"><button class="btn alt sm" onclick="LA2WC.flipAll(false)">全部看正面</button><button class="btn alt sm" onclick="LA2WC.flipAll(true)">全部看背面</button>
  <button class="btn go sm" ${a.length?'':'disabled'} onclick="LA2WC.dl()">⬇ 下載詞彙卡（${a.length} 張，可列印）</button><button class="btn alt sm" ${a.length?'':'disabled'} onclick="LA2WC.csv()">⬇ 下載表格</button></div>
 ${a.length?`<div class="wcg">${a.map(WC.card).join('')}</div>`:`<p class="wcno">${cnt.all?'沒有符合條件的詞彙':'還沒有練習紀錄。孩子在聽讀、口語或綜合練習作答後，這裡會出現詞彙卡。'}</p>`}`};
WC.html=()=>{const u=WC.ui;return `<div class="box" id="wcsec" style="width:min(820px,96%);text-align:left"><h3 style="margin:0 0 2px">🃏 詞彙熟悉度卡</h3><small>一個詞一張卡，不分學習站。正面是詞語和注音，點一下翻到背面，看孩子在「聽、說、打」的熟悉度。</small>
 <details><summary><small>怎麼計算？</small></summary><small>
 <b>聽</b>：聽詞選圖、文字辨認、看圖選字、語意選擇、詞彙整合站的「選圖」那一步。<b>說</b>：引導說詞、自主說詞、看圖回答（自己想出來說）。<b>打</b>：看圖打字、聽音打字、看字打字。<br>
 每一種能力：獨立完成率＝沒有提示就答對的次數÷有效作答次數（略過、技術問題、語音沒辨識出來不算）。<b>熟悉</b> 80% 以上；<b>部分熟悉</b> 40%～79%；<b>陌生</b> 不到 40%；沒有練過就是「未練習」。少於 ${WC.FEW} 次標示「次數少」。<br>
 <b>整個詞的分類</b>：練過的能力全部熟悉＝熟悉；全部陌生＝陌生；其他＝部分熟悉。<br>
 不列入：剛聽過答案才說（詞彙整合站、選擇後表達的「說」那一步，屬於仿說，卡片背面另外列次數）、連連看、短語和句子（一題有好幾個詞）。</small></details>
 <p class="wcbar"><input id="wcq" placeholder="🔍 找詞語或注音" value="${esc(u.q)}" oninput="LA2WC.ui.q=this.value;document.getElementById('wcbody').innerHTML=LA2WC.body()" style="flex:1;min-width:140px">
  <select id="wcs" onchange="LA2WC.set('sort',this.value)">${[['lv','排序：陌生的在前'],['txt','排序：依詞語'],['new','排序：最近練習']].map(([k,t])=>`<option value="${k}" ${u.sort===k?'selected':''}>${t}</option>`).join('')}</select></p>
 <div id="wcbody">${WC.body()}</div></div>`};
/* 放在「📊 學習分析」，排在「各站詞彙熟悉度」前面（舊的分頁保留） */
try{PAR.TABS=[...PAR.TABS.filter(([k])=>k!=='wc'&&k!=='fam'),['wc','詞彙熟悉度卡'],...PAR.TABS.filter(([k])=>k==='fam')];PAR.sec.wc=()=>{try{return WC.html()}catch(e){console.warn('LA2 wcard',e);return '<div class="box">目前無法顯示，請重新整理。</div>'}}}catch(e){console.warn('LA2 wcard tab',e)}
/* ---------- 下載：可列印的詞彙卡（雙面列印或正反面並排）、表格 ---------- */
WC.pick=ids=>{const all=WC.data();return ids?all.filter(o=>ids.includes(o.id)):WC.list().a};
WC.doc=list=>{const p=LRN.cur(),day=new Date().toLocaleDateString('zh-TW'),e=esc,PER=9,pages=[];
 for(let i=0;i<list.length;i+=PER)pages.push(list.slice(i,i+PER));
 const F=o=>`<div class="cd f"><div class="w">${e(o.text)}</div><div class="z">${e(o.zy)}</div></div>`,
  B=o=>`<div class="cd b"><div class="bh"><b>${e(o.text)}</b>${WC.badge(o)}</div>${WC.tri(o,200)}${WC.rows(o)}</div>`,
  pad=(a,n)=>a.concat(Array(n-a.length).fill(null)),
  mir=a=>{const r=[];for(let i=0;i<a.length;i+=3)r.push(...a.slice(i,i+3).reverse());return r};   /* 背面每一排左右相反，雙面列印（長邊翻頁）時正反面才會對齊 */
 const duplex=pages.map(pg=>`<section class="pg"><div class="g">${pad(pg,PER).map(o=>o?F(o):'<div class="cd e"></div>').join('')}</div></section><section class="pg"><div class="g">${mir(pad(pg,PER)).map(o=>o?B(o):'<div class="cd e"></div>').join('')}</div></section>`).join('');
 const side=`<div class="sb">${list.map(o=>`<div class="pr">${F(o)}${B(o)}</div>`).join('')}</div>`;
 const cnt={fa:0,mid:0,weak:0};list.forEach(o=>cnt[o.lv]++);
 return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>詞彙熟悉度卡${p&&p.name?'｜'+e(p.name):''}</title>
<style>@page{size:A4;margin:10mm}*{box-sizing:border-box}body{font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;margin:0 auto;max-width:190mm;color:#1f2a37;background:#fff}
h1{font-size:20px;margin:8px 0 2px}.meta{color:#555;margin:0 0 8px;font-size:13px}.pb{margin:8px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pb button{font-size:16px;padding:6px 14px}.pb small{color:#555}
.g{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:85mm;gap:4mm}.pg{break-after:page;page-break-after:always}.pg:last-child{break-after:auto}
.cd{border:1.5px dashed #b8c3d1;border-radius:8px;padding:3mm;text-align:center;overflow:hidden;break-inside:avoid;page-break-inside:avoid}.cd.e{border-color:transparent}
.f{display:flex;flex-direction:column;justify-content:center}.w{font-size:34px;font-weight:700;letter-spacing:2px}.z{font-size:18px;color:#c0392b;margin-top:2mm}
.bh{display:flex;justify-content:space-between;align-items:center;font-size:17px}.wcbg{color:#fff;border-radius:10px;padding:1px 8px;font-size:13px}.wctri{max-width:46mm;display:block;margin:0 auto}
.wcr{display:flex;justify-content:space-between;gap:4px;font-size:12.5px;line-height:1.5;text-align:left}.wcr small{color:#667}.wch small{color:#7a8699;font-size:11px}
.sb{display:none}.pr{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-bottom:4mm;break-inside:avoid;page-break-inside:avoid;height:85mm}
body.side .dup{display:none}body.side .sb{display:block}@media print{.pb,.meta2{display:none}}</style></head><body>
<div class="pb"><button onclick="print()">🖨 列印</button><label><input type="radio" name="m" checked onchange="document.body.classList.remove('side')"> 雙面列印（正面、背面各一頁，長邊翻頁）</label><label><input type="radio" name="m" onchange="document.body.classList.add('side')"> 正反面並排（單面列印，剪下對折）</label></div>
<h1>詞彙熟悉度卡（${list.length} 張）</h1><p class="meta">${p&&p.name?'學生：'+e(p.name)+'　':''}日期：${e(day)}　熟悉 ${cnt.fa}、部分熟悉 ${cnt.mid}、陌生 ${cnt.weak}</p>
<p class="meta meta2">聽：聽詞選圖、文字辨認、看圖選字、語意選擇。說：自己想出來說。打：注音打字。百分比是沒有提示就答對的比例；80% 以上熟悉、40%～79% 部分熟悉、不到 40% 陌生。</p>
<div class="dup">${duplex}</div>${side}</body></html>`};
WC.fname=ext=>{const p=LRN.cur();return ('詞彙熟悉度卡_'+((p&&p.name)||'學生')+'_'+ymd()+ext).replace(/[\\/:*?"<>|\s]/g,'')};
WC.dl=ids=>{try{const list=WC.pick(ids);if(!list.length)return;const html=WC.doc(list),nm=WC.fname(ids&&ids.length===1?'_'+list[0].text+'.html':'.html');WC.last={name:nm,html};RE.dl(nm,'text/html;charset=utf-8',html);
  try{ACL.log('下載詞彙熟悉度卡 '+list.length+' 張',(LRN.cur()||{}).id);save()}catch(e){}}catch(e){console.warn('LA2 wcard dl',e);alert('下載失敗，請再試一次')}};
WC.csv=()=>{try{const list=WC.pick(),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',pc=s=>s.n?Math.round(s.rate*100)+'%':'',lv=s=>s.n?WC.lvN(s.lv)[1]:'未練習';
  const rows=[['詞語','注音','整體熟悉度','聽','聽 獨立/次數','聽 完成率','說','說 獨立/次數','說 完成率','打','打 獨立/次數','打 完成率','仿說次數（不列入）','最近練習']];
  for(const o of list)rows.push([o.text,o.zy,WC.lvN(o.lv)[1],...WC.AB.flatMap(([k])=>[lv(o[k]),o[k].n?o[k].I+'/'+o[k].n:'',pc(o[k])]),o.H||'',o.last?new Date(o.last).toLocaleDateString('zh-TW'):'']);
  const txt='﻿'+rows.map(r=>r.map(q).join(',')).join('\r\n'),nm=WC.fname('.csv');WC.lastCsv={name:nm,txt};RE.dl(nm,'text/csv;charset=utf-8',txt);
  try{ACL.log('下載詞彙熟悉度表格 '+list.length+' 個詞',(LRN.cur()||{}).id);save()}catch(e){}}catch(e){console.warn('LA2 wcard csv',e);alert('下載失敗，請再試一次')}};
(()=>{const st=document.createElement('style');st.textContent=
 '#wcsec .wcbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}#wcsec .wcbar button:disabled{opacity:.4}#wcsec input,#wcsec select{font-size:16px;padding:5px 8px;border-radius:8px;border:1.5px solid #c9d3df}'+
 '.wcg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin-top:6px}.wc{cursor:pointer;height:330px;outline:none}.wc:focus-visible .wcin{box-shadow:0 0 0 3px #2f6fe4}'+
 '.wcin{position:relative;width:100%;height:100%;border-radius:14px}'+
 /* 翻面不用 3D（iPad／iPhone 的 Safari 會把背面字左右顛倒）：只顯示一面，加一個縮放動畫 */
 '.wcf,.wcb{position:absolute;inset:0;border:2px solid #d6dde8;border-radius:14px;background:#fff;padding:8px 10px;animation:wcfl .3s ease-out}.wc .wcb,.wc.on .wcf{display:none!important}@keyframes wcfl{from{transform:scaleX(.15);opacity:.4}to{transform:scaleX(1);opacity:1}}'+
 '.wcf{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.wcw{font-size:36px;font-weight:700;letter-spacing:2px;word-break:break-all}.wcz{font-size:19px;color:#c0392b;margin-top:6px}.wct{position:absolute;bottom:8px;color:#9aa5b1}'+
 '.wc[data-lv="fa"] .wcf{border-top:8px solid #2e9e5b}.wc[data-lv="mid"] .wcf{border-top:8px solid #e3a21a}.wc[data-lv="weak"] .wcf{border-top:8px solid #d1574e}'+
 '.wc.on .wcb{display:flex!important;flex-direction:column}.wcbh{display:flex;justify-content:space-between;align-items:center;font-size:18px}.wcbg{color:#fff;border-radius:10px;padding:1px 8px;font-size:13px;white-space:nowrap}'+
 '.wcb .wctri{max-width:170px;margin:0 auto;display:block}.wcr{display:flex;justify-content:space-between;gap:4px;font-size:14px;line-height:1.55}.wcr small{color:#667}.wch small{color:#7a8699;font-size:12px}.wcd{margin-top:auto;align-self:center}'+
 '.wcno{color:#7a8699}@media (max-width:460px){.wcg{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.wc{height:318px}.wcw{font-size:28px}.wcz{font-size:16px}.wcr{font-size:12.5px}.wcb{padding:6px}}';document.head.appendChild(st)})();
}
