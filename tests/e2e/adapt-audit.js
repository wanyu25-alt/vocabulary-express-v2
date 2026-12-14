// 教師 2026-12-12：適性練習檢查（不是通過／失敗的測試，是產生檢查報告）。只用測試瀏覽器和假學生，不碰真實資料。
//   node tests/e2e/adapt-audit.js            → 二、教材夠不夠用（全部詞彙，每一段都實際組一次題目）
//   AUDIT=shots node tests/e2e/adapt-audit.js → 一、三段難度截圖＋提示秒數；三、題目語音長度
//   輸出：環境變數 OUT（預設 ~/Downloads/適性練習檢查）
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';const OUT=process.env.OUT||path.join(os.homedir(),'Downloads','適性練習檢查');fs.mkdirSync(OUT,{recursive:true});
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async(b,vp)=>{const c=await b.newContext({viewport:vp||{width:1280,height:800}});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof S!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LA2AD!=='undefined'&&LM.map.size>=1000&&window.LA2QB&&LA2QB.ok,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{}});return p};
const begin=(p,sid,k,n)=>p.evaluate(async([sid,k,n])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(150);
 FL.mem().range='rec';FL.setW(n||5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);LA2.go();await sl(600);
 for(const x of[1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(500);return G.on},[sid,k,n]);
/* 有畫面差異（選項）的層級；step＝綜合題的選圖步驟 */
const PICKS=[['A01',1],['A01',2],['A01',3],['A02',1],['B02',2,'pick'],['C01',1,'pick'],['C01',2,'pick'],['C01',3,'pick']];
/* AUDIT=report：把 material.json、shots.json 整理成 對照表.html（不開瀏覽器） */
if(process.env.AUDIT==='report'){const M=JSON.parse(fs.readFileSync(path.join(OUT,'material.json'),'utf8')),R=JSON.parse(fs.readFileSync(path.join(OUT,'shots.json'),'utf8')),e=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const NM={'A01.1':'詞彙認識站 ★ 聽詞選圖','A01.2':'詞彙認識站 ★★ 文字辨認','A01.3':'詞彙認識站 ★★★ 看圖選字','A02.1':'詞彙連結站 ★ 語意選擇','A02.2':'詞彙連結站 ★★ 語意連連看','B02.2':'詞彙連結表達站 ★★ 選擇後表達（選圖）','C01.1':'詞彙整合站 ★ 引導說詞（選圖）','C01.2':'詞彙整合站 ★★ 自主說詞（選圖）','C01.3':'詞彙整合站 ★★★ 自主辨認與表達（選圖）',
  'A03.2':'注音打字站 ★★ 聽音打字','A03.3':'注音打字站 ★★★ 看字打字','B01.1':'詞彙提取站 ★ 引導說詞','B01.2':'詞彙提取站 ★★ 自主說詞','B02.1':'詞彙連結表達站 ★ 看圖回答'};
 const TN={1:'容易',2:'中等',3:'較難'},DN={same:'同類',diff:'不同類',mix:'隨機',near:'相似'};
 const pct=(a,b)=>b?Math.round(a/b*100)+'%':'—';
 let h=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>適性練習檢查｜三段對照表</title><style>body{font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;margin:16px auto;max-width:1200px;color:#1f2a37;padding:0 12px}h1{font-size:24px}h2{font-size:20px;margin:28px 0 6px;border-left:6px solid #2f6fe4;padding-left:8px}table{border-collapse:collapse;width:100%;margin:6px 0}td,th{border:1px solid #d6dde8;padding:6px;vertical-align:top;font-size:14px}th{background:#f1f5fb}img{width:100%;border:1px solid #ccd;border-radius:6px}.ok{color:#2e9e5b;font-weight:700}.bad{color:#d1574e;font-weight:700}.mid{color:#b7791f;font-weight:700}small{color:#667}.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}</style></head><body>
 <h1>適性練習檢查｜三段難度對照表</h1><p>檢查日期：${new Date().toLocaleDateString('zh-TW')}（網站版本 v23.13.0）。全部用測試瀏覽器和假學生產生，沒有用到學生資料。<br>每一段用<b>同一個詞</b>出題，方便比較；點圖片可以放大。「同類」以語言資料的細類（例如家人、水果）判斷。</p>`;
 h+=`<h2>一、看得到的差別（選項、國字、連連看組數）</h2>`;
 for(const [key,v] of Object.entries(R.pick)){const mk=key.split(':')[0],mm=M[mk]||{};h+=`<h3>${e(NM[mk]||key)}</h3>`;
  const ts=mm.tiers||{};h+=`<table><tr><th style="width:9em"></th>${[1,2,3].map(t=>`<th>${TN[t]}</th>`).join('')}</tr><tr><td>設定</td>${[1,2,3].map(t=>{const T=ts[t]||{};return `<td>${mk==='A02.2'?T.want+' 組':(T.want||'')+' 個選項，'+(DN[T.dist]||T.dist||'')}</td>`}).join('')}</tr>`;
  if(ts[1]&&mk!=='A02.2')h+=`<tr><td>全部詞彙實際組題<br><small>（${mm.n} 個詞）</small></td>${[1,2,3].map(t=>{const T=ts[t];if(!T)return '<td></td>';const s=T.sameW?`干擾圖全部同細類：<span class="${T.sameOk/T.sameW>=.8?'ok':T.sameOk/T.sameW>=.5?'mid':'bad'}">${pct(T.sameOk,T.sameW)}</span><br>至少同大類：${pct(T.big,T.sameW)}`:`混進同類的題目：<span class="${T.diffBad/T.diffW<=.05?'ok':'mid'}">${pct(T.diffBad,T.diffW)}</span>`;
    return `<td>${s}<br>選項不足：${T.short?'<span class="bad">'+T.short+' 題</span>':'<span class="ok">0</span>'}<br>兩個都可能對／易混淆：${T.clash?'<span class="bad">'+T.clash+' 題</span>':'<span class="ok">0</span>'}</td>`}).join('')}</tr>`;
  if(mk==='A02.2'&&ts[1])h+=`<tr><td>全部詞彙實際組題<br><small>（${mm.n} 個詞）</small></td>${[1,2,3].map(t=>`<td>湊不滿：${ts[t].short?'<span class="bad">'+ts[t].short+' 題</span>':'<span class="ok">0</span>'}</td>`).join('')}</tr>`;
  for(const [wid,T] of Object.entries(v))h+=`<tr><td>例：${e(T[1].w)}</td>${[1,2,3].map(t=>`<td><a href="shots/${e(T[t].f)}" target="_blank"><img src="shots/${e(T[t].f)}" loading="lazy" alt=""></a><small>${T[t].pairs?e(T[t].pairs.join('、')):e((T[t].ops||[]).join('、'))}</small></td>`).join('')}</tr>`;
  h+='</table>';const ex=[...new Set([].concat(...[1,2,3].map(t=>(ts[t]&&ts[t].clx)||[])))];if(ex.length)h+=`<details><summary>兩個都可能對／易混淆的例子（${ex.length}）</summary><small>${e(ex.join('；'))}</small></details>`;
  const ex2=(ts[3]&&ts[3].sameW&&ts[3].ex)||[];if(ex2.length)h+=`<details><summary>較難那一段沒有湊滿同類的例子（打 × 的是不同細類）</summary><small>${e(ex2.slice(0,150).join('；'))}</small></details>`}
 h+=`<h2>二、只有秒數的差別（實際量到的時間）</h2><p><small>從題目出現開始算，到系統第一次自動幫忙（重念、念注音、念首音）的秒數。</small></p><table><tr><th>層級</th>${[1,2,3].map(t=>`<th>${TN[t]}</th>`).join('')}</tr>`;
 const first=ev=>{const x=(ev||[]).find(a=>/提示|S:|Y:/.test(a[1])&&!/^提示/.test(a[1])&&a[0]>800)||(ev||[])[1];return x?(x[0]/1000).toFixed(1)+' 秒':'—'};
 for(const [key,v] of Object.entries(R.time))h+=`<tr><td>${e(NM[key]||key)}</td>${[1,2,3].map(t=>`<td>${first(v[t]&&v[t].ev)}<br><small>${e(((v[t]&&v[t].ev)||[]).filter(a=>!/^提示/.test(a[1])).map(a=>(a[0]/1000).toFixed(1)).join('、'))} 秒有聲音</small></td>`).join('')}</tr>`;
 h+=`</table><p><small>⚠ 詞彙提取站 ★★「較難」量到 3 秒多就念首音：這是<b>真的問題</b>。上一輪（或上一題按「跳過」）留下的計時器沒有清掉，會提早在新題目觸發；單獨開始時約 20 秒才念。見 ADAPT-AUDIT.md 清單第 1 項。</small></p></body></html>`;
 fs.writeFileSync(path.join(OUT,'對照表.html'),h);console.log('寫好',path.join(OUT,'對照表.html'));process.exit(0)}
(async()=>{const b=await chromium.launch({channel:'chromium'});const p=await open(b);
if(process.env.AUDIT==='shots'){const SD=path.join(OUT,'shots');fs.mkdirSync(SD,{recursive:true});const R={pick:{},time:{}};
 /* 固定兩個詞（Level 01、Level 15 各一個，要符合這個層級的教材），每一段都出同一個詞 */
 const force=(t,key,sid,wid)=>p.evaluate(async([t,key,sid,wid])=>{const sl=x=>new Promise(r=>setTimeout(r,x));const m=LA2.mem();m.adOn=[sid];m.adlv={};m.adlv[key]=t;window.__adT0={[key]:t};if(G.ad)G.ad.lv={};
  for(let i=0;i<60;i++){if(G.on&&(G.pk||S.set.mode!=='pick'))break;await sl(100)}await sl(300);const tg=byId(wid);try{RE.cur=null}catch(e){}ZQ.stop&&ZQ.stop();
  G.q[G.i]={...G.q[G.i],...tg};window.__zt=[];ask();const t0=Date.now();window.__t0=t0;await sl(1600);const pk=G.pk||{},mt=pk.mt;
  return{w:tg.text,n:pk.opts?pk.opts.length:0,ops:pk.opts?pk.opts.map(o=>(byId(o.cid)||{}).text):[],pairs:mt?mt.L.map((c,i)=>c.text+'—'+mt.R[mt.ans.indexOf(i)].text):null,txt:!!(document.querySelector('#pkt')&&getComputedStyle(document.querySelector('#pkt')).display!=='none'&&document.querySelector('#pkt').textContent.trim())}},[t,key,sid,wid]);
 const pickW=(sid,k)=>p.evaluate(([sid,k])=>{const f=FL.run&&FL.run.cfg&&FL.run.cfg.la2f,ok=c=>c.img&&c.lib&&!c.part&&(!f||f(c))&&(sid!=='A02'||k!==2||LA2MT.f(c)),lv=c=>((c.cats||[]).find(z=>/^LIB-LV/.test(z))||'');
  return['LIB-LV01','LIB-LV15'].map(L=>(S.cards.find(c=>ok(c)&&lv(c)===L)||S.cards.find(ok)).id)},[sid,k]);
 for(const [sid,k,step] of [...PICKS,['A02',2]]){const key=sid+'.'+k+(step?':'+step:'');await begin(p,sid,k,5);const ws=await pickW(sid,k);R.pick[key]={};
  for(const wid of ws)for(const t of[1,2,3]){await begin(p,sid,k,5);const r=await force(t,key,sid,wid);const f=key.replace(':','_')+'_'+wid+'_'+t+'.jpg';await p.screenshot({path:path.join(SD,f),type:'jpeg',quality:55});(R.pick[key][wid]=R.pick[key][wid]||{})[t]={...r,f}}}
 /* 只有秒數差異的層級：記下開始後 25 秒內每一段聲音的時間 */
 await p.evaluate(()=>{const z=ZQ.play;ZQ.play=function(a){try{if(window.__zt)window.__zt.push([Date.now()-window.__t0,(a||[]).map(x=>String(x&&(x.k||x.tts||x.url))).join('+').slice(0,60)])}catch(e){}return z.apply(this,arguments)};
  const h=RE.hint;RE.hint=function(t){try{if(window.__zt)window.__zt.push([Date.now()-window.__t0,'提示:'+t])}catch(e){}return h.apply(this,arguments)}});
 for(const [sid,k,ms] of [['A03',2,14000],['A03',3,14000],['B01',1,22000],['B01',2,26000],['B02',1,22000]]){const key=sid+'.'+k;R.time[key]={};
  for(const t of[1,2,3]){await p.evaluate(([sid,key,t])=>{const m=LA2.mem();m.adOn=[sid];m.adlv={};m.adlv[key]=t;window.__adT0={[key]:t};if(G.ad)G.ad.lv={};if(!window.__aw){window.__aw=1;const a=ask;ask=function(){if(!window.__one){window.__t0=Date.now();window.__zt=[]}window.__one=1;return a.apply(this,arguments)}}window.__one=0},[sid,key,t]);
   await begin(p,sid,k,5);await p.waitForTimeout(ms);R.time[key][t]={w:await p.evaluate(()=>G.cur&&G.cur.text),ev:await p.evaluate(()=>window.__zt.slice())}}}
 fs.writeFileSync(path.join(OUT,'shots.json'),JSON.stringify(R,null,1));console.log(JSON.stringify(R.time,null,0).slice(0,6000));await b.close();return}
 /* ==================== 二、教材夠不夠用 ==================== */
 const res={};
 for(const [sid,k,step] of PICKS){await begin(p,sid,k,5);
  res[sid+'.'+k]=await p.evaluate(([sid,k,step])=>{const A=LA2A1,L=LA2.cur(),key=sid+'.'+k+(step?':'+step:''),x=LA2.mem();x.adOn=[sid];x.adlv=x.adlv||{};const f=FL.run&&FL.run.cfg&&FL.run.cfg.la2f;
   const lvOf=c=>((c.cats||[]).find(z=>/^LIB-LV/.test(z))||'').replace('LIB-LV',''),thOf=c=>((c.cats||[]).find(z=>/^LIB-CAT/.test(z))||'');
   const words=S.cards.filter(c=>c.img&&c.lib&&!c.part&&(!f||f(c)));const out={key,n:words.length,tiers:{}};
   const it0=G.q[G.i];
   for(const t of[1,2,3]){x.adlv[key]=t;window.__adT0={[key]:t};if(G.ad)G.ad.lv={};const T={big:0,want:0,got:[],short:0,sameW:0,sameOk:0,diffW:0,diffBad:0,clash:0,near:[0,0,0,0,0],txt:null,ex:[],byLv:{}};
    for(const c of words){G.q[G.i]={...c,_step:it0&&it0._step,_sub:it0&&it0._sub,_qa:it0&&it0._qa,_fw:0,_la2:it0&&it0._la2};G.cur=G.q[G.i];G.qaMiss=0;LA2AD.sync();
     const l=LA2.curLv(),ps=FLR.ps||{},isA1=!!A.lv(),want=isA1?l.p.n:Math.max(2,Math.min(4,+ps.pkN||2)),dist=isA1?l.p.dist:ps.pkDist;let r=null;try{r=PICK.build(c)}catch(e){}
     T.want=want;T.dist=dist;T.txt=isA1?(l.p.zyq===0?'不顯示國字':l.p.text?'顯示國字':''):'';if(!r)continue;
     const ds=r.opts.filter(o=>!o.correct).map(o=>byId(o.cid)).filter(Boolean),nz=ds.map(d=>A.near(c,d)),lv=lvOf(c)||'?',B=T.byLv[lv]=T.byLv[lv]||{n:0,short:0,miss:0};B.n++;
     T.got.push(r.opts.length);if(r.opts.length<want){T.short++;B.short++}nz.forEach(z=>T.near[z]++);
     const sameN=nz.filter(z=>z>=3).length;if((dist==='same'||dist==='near')&&nz.every(z=>z>=2)&&ds.length===want-1)T.big++;
     if(dist==='same'||dist==='near'){T.sameW++;if(sameN===ds.length&&ds.length===want-1)T.sameOk++;else{B.miss++;if(T.ex.length<400)T.ex.push(c.text+'（'+ds.map((d,i)=>d.text+(nz[i]>=3?'':'×')).join('、')+'）')}}
     if(dist==='diff'||dist==='mix'){T.diffW++;if(sameN>0){T.diffBad++;if(dist==='diff'&&T.ex.length<400)T.ex.push(c.text+'（'+ds.map((d,i)=>d.text+(nz[i]>=3?'＝同類':'')).join('、')+'）')}}
     const all=[c,...ds];const cp=[];all.forEach((a,i)=>all.forEach((b2,j)=>{if(j>i&&A.clash(a,b2))cp.push(a.text+'／'+b2.text)}));if(cp.length){T.clash++;(T.clx=T.clx||[]).length<120&&T.clx.push(c.text+'：'+cp.join('、'))}}
    out.tiers[t]=T}
   return out},[sid,k,step].map(v=>v===undefined?null:v)).catch(e=>({err:String(e)}))}
 /* 連連看：每一段實際組 4 組能不能湊滿 */
 await begin(p,'A02',2,5);
 res['A02.2']=await p.evaluate(()=>{const x=LA2.mem();x.adOn=['A02'];x.adlv=x.adlv||{};const words=S.cards.filter(c=>c.img&&c.lib&&LA2MT.f(c)),o={key:'A02.2',n:words.length,tiers:{}};
  for(const t of[1,2,3]){x.adlv['A02.2']=t;window.__adT0={'A02.2':t};if(G.ad)G.ad.lv={};const T={want:0,got:[],short:0,ex:[]};for(const c of words){G.q[G.i]={...c};G.cur=G.q[G.i];LA2AD.sync();const want=+LA2.curLv().p.pairs;T.want=want;
    let best=0;for(let k=0;k<3;k++){const m=LA2MT.build(c);best=Math.max(best,m?m.L.length:0)}T.got.push(best);if(best<want){T.short++;if(T.ex.length<200)T.ex.push(c.text+'（'+best+' 組）')}}o.tiers[t]=T}return o}).catch(e=>({err:String(e)}));
 fs.writeFileSync(path.join(OUT,'material.json'),JSON.stringify(res,null,1));
 for(const [k,v] of Object.entries(res)){if(v.err){console.log(k,'ERR',v.err);continue}console.log('\n==',k,'詞數',v.n);for(const t of[1,2,3]){const T=v.tiers[t];if(!T)continue;
  console.log(' 段'+t,'要',T.want,T.dist||'',T.txt||'','| 不足',T.short,T.sameW?'| 同類湊滿 '+T.sameOk+'/'+T.sameW:'',T.diffW?'| 不同類卻混同類 '+T.diffBad+'/'+T.diffW:'',T.clash!=null?'| 易混 '+T.clash:'',T.near?'| 相近度分布 '+T.near.join('/'):'')}}
 console.log('\n頁面錯誤',p.errs.slice(0,3));await b.close()})().catch(e=>{console.error('CRASH',e);process.exit(2)});
