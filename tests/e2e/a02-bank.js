// v23.8.0 詞彙連結站題庫擴充（教師 2026-12-10）：同一個詞多種問法、更多詞可以出題、選圖干擾避開也符合的詞、教師可關掉問句、連連看多種配對
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1180,height:820},...o});await c.addInitScript({content:AS});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof LA2QB!=='undefined'&&LA2QB.ok&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__z=[];const z=ZQ.play;ZQ.play=function(a){__z.push({t:Date.now(),k:a.map(x=>x.k).join('+'),tx:a.map(x=>x.tts||'').join('+')});return z.apply(this,arguments)}});return p};
const begin=(p,sid,k)=>p.evaluate(async([sid,k])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);if(window.__z)__z.length=0;document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(1500);return G.on},[sid,k]);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 /* 題庫 */
 let r=await p.evaluate(()=>{let n=0,bad=[],noimg=[];const ks={};for(const [id,qs] of LA2QB.map){const c=byId(id);if(!c||!c.img)noimg.push(id);for(const q of qs){n++;ks[q.k]=(ks[q.k]||0)+1;if(c&&q.q.includes(c.text))bad.push(q.q)}}
  return{w:LA2QB.map.size,n,ks,bad,noimg,orig:S.cards.filter(c=>{const w=LM.map.get(c.id);return w&&w.clz}).length}});
 t('Q1 題庫：990 個詞以上、2000 題以上，六種問法都有；問句裡沒有答案；都有圖片',r.w>=990&&r.n>=2000&&['f','u','a','p','o','c'].every(k=>r.ks[k]>=100)&&!r.bad.length&&!r.noimg.length,r);
 r=await p.evaluate(async()=>{const V=await(await fetch('vocab/vocabulary.json')).json(),L={},C={};for(const c of V){if(!c.hasImage)continue;const qs=LA2QB.map.get(c.id)||[],l=L[c.levelId]=L[c.levelId]||{w:0,has:0,n:0},k=C[c.category]=C[c.category]||{w:0,has:0};l.w++;k.w++;if(qs.length){l.has++;k.has++;l.n+=qs.length}}return{L,C}});
 t('Q1b 每個 Level 的詞幾乎都有題（≥96%），每個 Level 至少 75 題',Object.keys(r.L).length===20&&Object.values(r.L).every(l=>l.has>=l.w*0.96&&l.n>=75),r.L);
 t('Q1c 每個分類的詞幾乎都有題（≥95%）',Object.keys(r.C).length>=10&&Object.values(r.C).every(k=>k.has>=k.w*0.95),r.C);
 r=await p.evaluate(()=>{const w=['狗','剪刀','醫生','醫院','頭','爸爸','吃飯','開心','大','早上','五','左邊','謝謝','紅色'].map(t=>S.cards.find(c=>c.text===t));return{qa:w.map(c=>[c.text,LA2QA.f(c)]),orig:w.map(c=>[c.text,!!(LM.map.get(c.id)||{}).clz])}});
 t('Q2 人物、職業、地點、身體，以及動作、情緒、形容、時間、方位、數字、禮貌用語、顏色的詞都能出題',r.qa.every(x=>x[1]),r);
 /* 輪流換問法 */
 r=await p.evaluate(()=>{localStorage.removeItem('vx2-qbu');const c=S.cards.find(x=>x.text==='鉛筆'),L=LA2QB.list(c),out=[];const g={on:G.on,cur:G.cur,rid:G.rid};
  G.on=true;G.cur=c;for(let i=0;i<L.length*2;i++){G.rid='qbt'+i;out.push(CLZ.q(c))}const same=CLZ.q(c);G.on=g.on;G.cur=g.cur;G.rid=g.rid;
  return{n:L.length,ks:L.map(q=>q.k),first:out.slice(0,L.length),uniq:new Set(out.slice(0,L.length)).size,again:same===out[out.length-1]}});
 t('Q3 同一個詞每次換不同問法（全部出過一輪才重複）；同一題裡固定同一句',r.n>=3&&r.uniq===r.n&&r.again,r);
 /* 實際遊戲：A02 ★ */
 const seen=[];
 for(let k=0;k<3;k++){const on=await begin(p,'A02',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),out=[];for(let i=0;i<4&&G.on&&G.pk;i++){const c=G.cur,q=CLZ.q(c),h=LA2QB.of(c,q),x=new Set((h&&h.x)||[]);
   out.push({w:c.text,q,k:h&&h.k,qaq:(document.querySelector('#qaq')||{}).textContent,said:__z.filter(z=>z.k==='QA:'+c.id).map(z=>z.tx)[0],bad:G.pk.opts.filter(o=>!o.correct&&x.has(o.cid)).map(o=>byId(o.cid).text),n:G.pk.opts.length});
   const n=S.recs.length;PICK.choose(G.pk.opts.findIndex(o=>o.correct));for(let j=0;j<30&&S.recs.length===n;j++)await sl(100);const rc=S.recs[n];out[out.length-1].qk=rc&&rc.ext&&rc.ext.la2&&rc.ext.la2.qk;out[out.length-1].rq=rc&&rc.ext&&rc.ext.la2&&rc.ext.la2.qa;
   for(let j=0;j<40&&G.on&&(G.lock||!G.pk||G.pk.ch.length);j++)await sl(150);__z.length=0;await sl(300)}return out});seen.push(...r)}
 t('Q4 A02 ★：念的、顯示的、紀錄的都是同一句；三張圖；干擾圖不會也符合問句',seen.length>=6&&seen.every(s=>s.q&&s.qaq===s.q&&(!s.said||s.said===s.q)&&s.rq===s.q&&s.n===3&&!s.bad.length),seen);
 t('Q5 紀錄記下問法種類',seen.every(s=>['f','u','a','p','o','c'].includes(s.qk)),seen.map(s=>[s.w,s.qk]));
 /* 非名詞的詞（動作、情緒、時間…）出題時的三張圖 */
 {await begin(p,'A02',1);r=await p.evaluate(()=>{const g={cur:G.cur,rid:G.rid,pk:G.pk},out=[];for(const t of['吃飯','開心','大','早上','五','左邊','謝謝','刷牙','害怕','星期六']){const c=S.cards.find(x=>x.text===t);G.cur=c;G.rid='nn'+t;const q=CLZ.q(c),h=LA2QB.of(c,q),x=new Set((h&&h.x)||[]),pk=PICK.build(c);
   out.push({w:t,q,n:pk&&pk.opts.length,ok:pk&&pk.opts.filter(o=>o.correct).length===1&&pk.opts.find(o=>o.correct).cid===c.id,bad:pk?pk.opts.filter(o=>!o.correct&&x.has(o.cid)).map(o=>byId(o.cid).text):['?'],img:pk&&pk.opts.every(o=>o.img),opts:pk&&pk.opts.map(o=>byId(o.cid).text)})}G.cur=g.cur;G.rid=g.rid;G.pk=g.pk;return out});
  t('Q4b 動作、情緒、形容、時間、方位、數字的詞：有問句、三張圖都有圖片、只有一個對、干擾圖不會也符合',r.every(s=>s.q&&s.n===3&&s.ok&&s.img&&!s.bad.length),r)}
 /* 教師關掉問句 */
 r=await p.evaluate(()=>{const c=S.cards.find(x=>x.text==='剪刀'),L=LA2QB.all(c);for(let i=1;i<L.length;i++)LA2QB.tog(c.id,i,false);const a=LA2QB.list(c).map(q=>q.q),g={on:G.on,cur:G.cur,rid:G.rid};G.on=true;G.cur=c;const qs=[];for(let i=0;i<5;i++){G.rid='off'+i;qs.push(CLZ.q(c))}G.on=g.on;G.cur=g.cur;G.rid=g.rid;
  const h=LM.panel(c.id),box=(h.match(/詞彙連結站問句（(\d+) 種問法/)||[])[1],unchk=(h.match(/type="checkbox" (?!checked)/g)||[]).length;for(let i=1;i<L.length;i++)LA2QB.tog(c.id,i,true);return{n:L.length,a,qs:[...new Set(qs)],box,unchk,back:LA2QB.list(c).length,off:(S.set.qaOff||[]).length}});
 t('Q6 詞彙詳細頁列出所有問法；取消勾選就不出那一題；再勾回來恢復',r.a.length===1&&r.qs.length===1&&r.qs[0]===r.a[0]&&+r.box===r.n&&r.unchk===r.n-1&&r.back===r.n&&r.off===0,r);
 /* 教師改過的原句照用 */
 r=await p.evaluate(()=>{const c=S.cards.find(x=>x.text==='狗'),w=LM.map.get(c.id);WD.x(c.id).clz='哪一種動物看到家人回來會開心地跑過來？';const L=LA2QB.all(c).map(q=>q.q);delete WD.x(c.id).clz;return{has:L.includes('哪一種動物看到家人回來會開心地跑過來？'),old:L.includes(w.clz)}});
 t('Q7 教師在詞彙詳細頁改過的問句，取代原本那一句',r.has&&!r.old,r);
 /* 連連看：多種配對 */
 r=await p.evaluate(()=>Object.fromEntries(Object.keys(LA2MT.KIND).map(k=>[k,LA2MT.pairsOf(k).length])));
 t('Q8 連連看有五種配對，每種都夠出題',Object.keys(r).length===5&&Object.values(r).every(n=>n>=10)&&r.co>=100,r);
 const ks=[];
 for(let k=0;k<6;k++){const on=await begin(p,'A02',2);const m=await p.evaluate(()=>{const m=G.pk&&G.pk.mt;if(!m)return null;let cross=0;m.L.forEach((a,i)=>m.R.forEach((b,j)=>{if(m.ans[j]!==i&&LA2MT.rel(a,b))cross++}));
   const T=LA2MT.KIND[m.kind].t,ok=m.L.every((c,i)=>{const d=m.R[m.ans.indexOf(i)];return LA2MT.relOf(c).some(r=>r.id===d.id&&T.includes(r.t))||LA2MT.relOf(d).some(r=>r.id===c.id&&T.includes(r.t))});
   return{kind:m.kind,n:m.L.length,cross,ok,head:document.querySelector('.mth').textContent.trim(),want:LA2MT.KIND[m.kind].h,said:__z.map(z=>z.tx).find(x=>x===LA2MT.KIND[m.kind].h),pairs:m.L.map((c,i)=>c.text+'—'+m.R[m.ans.indexOf(i)].text)}});
  ks.push(m);if(SHOT&&m)await p.screenshot({path:path.join(SHOT,`bank-mt-${nm}-${k}.png`)})}
 t('Q9 連連看：一題裡都是同一種配對、沒有可以互換的組合；標題和念的說明跟著配對種類',ks.every(m=>m&&m.n>=2&&m.cross===0&&m.ok&&m.head.includes(m.want)&&m.said===m.want),ks);
 r=await p.evaluate(()=>{const c=S.cards.find(x=>x.text==='門'),ks=Object.keys(LA2MT.KIND).filter(k=>LA2MT.pairsOf(k).some(p=>p[0].id===c.id||p[1].id===c.id)),out=[];for(let i=0;i<ks.length*2;i++){const r=PICK.build(c);out.push(r&&r.mt&&r.mt.kind)}return{ks,out}});
 t('Q10 同一個詞有好幾種配對時，每次輪流換種類（出過一輪才重複）',r.ks.length>=2&&new Set(r.out.slice(0,r.ks.length)).size===r.ks.length&&r.out.every((k,i)=>!i||k!==r.out[i-1]),r);
 t('Q10b 實際玩 6 題出現 2 種以上配對',new Set(ks.map(m=>m&&m.kind)).size>=2,ks.map(m=>m&&m.kind));
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),m=G.pk.mt,n=S.recs.length;for(let i=0;i<m.L.length;i++){LA2MT.tap('L',i);await sl(80);LA2MT.tap('R',m.ans.indexOf(i));await sl(150)}for(let j=0;j<30&&S.recs.length===n;j++)await sl(100);const x=S.recs[n];return{kind:m.kind,rk:x&&x.ext.la2.match&&x.ext.la2.match.kind}});
 t('Q11 紀錄記下配對種類',r.rk&&r.rk===r.kind,r);
 /* iPhone／iPad：每一句都有預錄音檔 */
 r=await p.evaluate(async()=>{for(let i=0;i<50&&!P32.map;i++){P32.load();await new Promise(r=>setTimeout(r,100))}const miss=[];for(const qs of LA2QB.map.values())for(const q of qs)if(!P32.has(q.q))miss.push(q.q);Object.values(LA2MT.KIND).forEach(k=>{if(!P32.has(k.h))miss.push(k.h)});return{miss:miss.length,ex:miss.slice(0,5)}});
 t('Q12 每一句問題和連連看說明都有預錄音檔（iPhone／iPad 用）',r.miss===0,r);
 /* B02 ★ 看圖回答也用新題 */
 const on=await begin(p,'B02',1);r=await p.evaluate(()=>{const c=G.cur,q=G.clz&&G.clz.q;return{q,in:LA2QB.list(c).some(x=>x.q===q),cur:CLZ.q(c)}});
 t('Q13 B02 看圖回答也從新題庫出題（同一句）',on&&r.q&&r.in&&r.cur===r.q,r);
 t('Q14 沒有程式錯誤',!p.errs.length,p.errs);
 await p.context().close();
 /* 各種畫面大小：最長的問句不會擠壞畫面 */
 for(const [dv,vp] of [['手機直',{width:375,height:740}],['手機橫',{width:740,height:375}],['iPad直',{width:820,height:1180}],['iPad橫',{width:1180,height:820}],['筆電',{width:1366,height:768}],['Android平板',{width:800,height:1280}]]){
  const q=await open(b,{viewport:vp});await begin(q,'A02',1);const o=await q.evaluate(()=>{const c=G.cur;let L='';for(const qs of LA2QB.map.values())for(const x of qs)if(x.q.length>L.length)L=x.q;const e=document.querySelector('#qaq');e.textContent=L;try{P46.run()}catch(e){}
   const er=e.getBoundingClientRect(),im=[...document.querySelectorAll('#mid .pko img')].map(i=>i.getBoundingClientRect()),W=innerWidth,H=innerHeight;return{len:L.length,w:er.width,over:e.scrollWidth>e.clientWidth+2||er.right>W+1||er.left<-1,img:im.map(r=>Math.round(Math.min(r.width,r.height))),inside:im.every(r=>r.bottom<=H+1&&r.right<=W+1)}});
  if(SHOT)await q.screenshot({path:path.join(SHOT,`bank-${dv}-${nm}.png`)});
  t(`Q15 ${dv}：最長的問句（${o.len} 字）自動換行、不超出畫面，圖片還在畫面裡`,!o.over&&o.inside&&o.img.length===3&&o.img.every(x=>x>=40),o);await q.context().close()}
 await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})();
