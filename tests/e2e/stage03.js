// 第 03 階段：語意選擇、語意連連看、選擇後表達、自主問答（教師 2026-12-02 決定）
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1180,height:820},...o});await c.addInitScript({content:AS});await c.addInitScript(()=>{window.__gum=0;const m=navigator.mediaDevices;if(m&&m.getUserMedia){const g=m.getUserMedia.bind(m);m.getUserMedia=function(){window.__gum++;return g.apply(null,arguments)}}});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof LA2MT!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__z=[];const z=ZQ.play;ZQ.play=function(a){__z.push({t:Date.now(),k:a.map(x=>x.k).join('+')});return z.apply(this,arguments)}});return p};
const begin=(p,sid,k)=>p.evaluate(async([sid,k])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);if(window.__z)__z.length=0;document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(1500);return G.on},[sid,k]);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 /* 入口 */
 let r=await p.evaluate(()=>['A02','B02'].map(s=>LA2.st(s).levels.map(l=>[l.n,LA2.built(l)])));t('S0 四個層級都可以玩',JSON.stringify(r)===JSON.stringify([[['語意選擇',true],['語意連連看',true]],[['聽問題、跟著說',true],['選擇後表達',true]]]),r);
 /* ---------- A02 ★ 語意選擇 ---------- */
 let on=await begin(p,'A02',1);r=await p.evaluate(()=>{const c=G.cur,o=G.pk.opts.map(x=>byId(x.cid));return{q:CLZ.q(c),z:__z.map(x=>x.k),qaq:(document.querySelector('#qaq')||{}).textContent,n:o.length,near:o.filter(x=>x.id!==c.id).map(x=>LA2A1.near(c,x)),d0:G.pk.dist0,xs:(()=>{const h=LA2QB.of(c,CLZ.q(c));return new Set((h&&h.x)||[]).size})(),pkt:document.querySelector('#pkt')?getComputedStyle(document.querySelector('#pkt')).display:'none',word:!!document.querySelector('#word'),mode:S.set.mode}});
 t('S1 念問題（不念答案），顯示問句文字，三張圖，不顯示答案的國字',on&&r.q&&r.z.length>=1&&r.z[0].startsWith('QA:')&&r.qaq===r.q&&r.n===3&&r.pkt==='none'&&!r.word,r);
 t('S2 另外兩張是同類、相似的圖（教師 2026-12-11；同類的圖也符合問句時才改用不同類）',r.d0==='same'&&(r.near.every(x=>x>=1)||r.xs>0),r);if(SHOT)await p.screenshot({path:path.join(SHOT,'s3-a02-1.png')});
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const a=__z.filter(x=>x.k.startsWith('QA:'));const t0=a[0].t;await sl(4800);const b=__z.filter(x=>x.k.startsWith('QA:'));await sl(4000);const c=__z.filter(x=>x.k.startsWith('QA:'));return{n1:b.length,d:b[1]?b[1].t-t0:null,n2:c.length}});
 t('S2b 念完問題 3 秒還沒選：再念一次（只多念一次）',r.n1===2&&r.d>=3000&&r.d<4800&&r.n2===2,r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),i=G.pk.opts.findIndex(o=>!o.correct);__z.length=0;PICK.choose(i);await sl(2500);return{dis:G.pk.dis.has(i),h:RE.cur.hints.map(h=>h.type),z:__z.map(x=>x.k)}});
 t('S3 選錯：那張變淡，可以再選，自動說類別線索',r.dis&&r.h.includes('P2'),r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),n=S.recs.length,s0=S.rw.stars;PICK.choose(G.pk.opts.findIndex(o=>o.correct));await sl(900);const x=S.recs[n]||{};return{add:S.rw.stars-s0,o:x.outcome,qa:x.ext&&x.ext.la2&&x.ext.la2.qa,sid:x.ext&&x.ext.la2&&x.ext.la2.st,gum:__gum}});
 t('S4 選對：1 顆星，紀錄有問句，沒有要求麥克風',r.add===1&&r.o==='correct'&&r.qa&&r.sid==='A02'&&r.gum===0,r);
 /* ---------- A02 ★★ 語意連連看 ---------- */
 on=await begin(p,'A02',2);r=await p.evaluate(()=>{const m=G.pk.mt,rel=(a,b)=>LA2MT.rel(a,b);let cross=0;m.L.forEach((a,i)=>m.R.forEach((b,j)=>{if(m.ans[j]!==i&&rel(a,b))cross++}));
  return{n:m.L.length,L:m.L.map(c=>c.text),R:m.R.map(c=>c.text),cross,btn:document.querySelectorAll('.mto').length,z:__z.map(x=>x.k),all:LA2MT.all().length,pairOk:m.L.every((c,i)=>LA2MT.partners(c).some(d=>d.id===m.R[m.ans.indexOf(i)].id))}});
 t('S5 一題 3 組圖對圖，答案都是「常一起出現」，不會有其他也能連的組合；開始時說明怎麼做',on&&r.n===3&&r.btn===6&&r.cross===0&&r.pairOk&&r.z.some(k=>k.startsWith('MT:intro'))&&r.all>=100,r);if(SHOT)await p.screenshot({path:path.join(SHOT,'s3-a02-2.png')});
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),m=G.pk.mt,s0=S.rw.stars;__z.length=0;const j=m.ans.findIndex(i=>i!==0);LA2MT.tap('L',0);await sl(100);LA2MT.tap('R',j);await sl(300);
  return{z:__z.map(x=>x.k),tries:G.tries,done:m.done.length,add:S.rw.stars-s0,lock:G.lock,shake:!!document.querySelector('.mto.no'),msg:document.querySelector('#msg').textContent}});
 t('S6 點圖會念出詞；連錯：搖一下、不算連上、可以再試',r.z.length===2&&r.z.every(k=>k.startsWith('W:'))&&r.tries===1&&r.done===0&&r.add===0&&!r.lock&&r.shake&&/再想想看/.test(r.msg),r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),m=G.pk.mt;__z.length=0;PICK.hint('P4');await sl(200);return{g:document.querySelectorAll('.mto.glow').length,z:__z.map(x=>x.k),h:RE.cur.hints.map(h=>h.type)}});
 t('S7 提示：指出一組並念出兩個詞',r.g===2&&r.z[0].split('+').length===2&&r.h.includes('P4_show'),r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),m=G.pk.mt,n=S.recs.length,s0=S.rw.stars,out=[];for(let i=0;i<m.L.length;i++){LA2MT.tap('R',m.ans.indexOf(i));await sl(80);LA2MT.tap('L',i);await sl(150);out.push(document.querySelectorAll('.mtl line').length)}await sl(1500);const x=S.recs[n]||{};return{lines:out,add:S.rw.stars-s0,o:x.outcome,mt:x.ext&&x.ext.la2&&x.ext.la2.match}});
 t('S8 右邊先點也可以；連對畫線；全部連完 1 顆星；紀錄配對與連錯次數',JSON.stringify(r.lines)==='[1,2,3]'&&r.add===1&&r.o==='correct'&&r.mt&&r.mt.pairs.length===3&&r.mt.wrong===1,r);
 /* ---------- B02 ★ 選擇後表達 ---------- */
 on=await begin(p,'B02',2);r=await p.evaluate(()=>({mode:S.set.mode,z:__z.map(x=>x.k),qaq:!!document.querySelector('#qaq'),q:G.q.map(c=>c._step).join(),n:G.pk.opts.length}));
 t('S9 B02 ★★（原本的 ★）：先聽問題選圖（三張），每題兩個步驟',on&&r.mode==='pick'&&r.z.some(k=>k.startsWith('QA:'))&&r.qaq&&r.n===3&&/^(pick,speak,?)+$/.test(r.q),r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s0=S.rw.stars;PICK.choose(G.pk.opts.findIndex(o=>o.correct));await sl(300);const mid=S.rw.stars-s0;for(let i=0;i<60&&S.set.mode!=='speak';i++)await sl(150);__z.length=0;window.__t0=Date.now();await sl(4600);
  const o={mid,mode:S.set.mode,ps:{sw:PS().sw,step:PS().step},z:__z.map(x=>({d:x.t-__t0,k:x.k})),h:RE.cur.hints.map(h=>h.type)};for(let i=0;i<40&&(ZQ.busy||Date.now()<ASR.skipUntil+100);i++)await sl(100);const n=S.recs.length;__say(G.cur.text);await sl(1200);o.add=S.rw.stars-s0;const R=S.recs.slice(n-1,n+1);o.rec=R.map(x=>[x.game,x.ext.la2.step,x.ext.la2.qa?1:0]);return o});
 t('S10 選對後說：選圖不給星；換你說 3 秒後念第 1 個字（v23.19.0 不念注音）；說對整題 1 顆星；兩步驟都記問句',r.mid===0&&r.mode==='speak'&&r.ps.sw===3&&r.ps.step===5&&r.z[0]&&r.z[0].d>=2500&&r.z[0].d<5800&&r.h[0]==='P3_char'&&r.add===1&&r.rec.length===2&&r.rec[0][0]==='pick'&&r.rec[1][0]==='speak'&&r.rec.every(x=>x[2]===1),r);
/* ---------- B02 ★ 看圖回答（教師 2026-12-03：圖片直接顯示，不用選） ---------- */
 on=await begin(p,'B02',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const o={mode:S.set.mode,pic:getComputedStyle(document.querySelector('#pic')).display,ps:{sw:PS().sw,step:PS().step},q:CLZ.q(G.cur)};
  const t0=(__z.find(x=>x.k.startsWith('CLZ:'))||{t:0}).t;o.q1=!!t0;await sl(5200);o.z=__z.filter(x=>x.t>t0).map(x=>({d:x.t-t0,k:x.k}));o.h=RE.cur.hints.map(h=>h.type);
  const n=S.recs.length,s0=S.rw.stars;for(let i=0;i<40&&(ZQ.busy||Date.now()<ASR.skipUntil+100);i++)await sl(100);__say(G.cur.text);await sl(1200);const x=S.recs[n]||{};o.add=S.rw.stars-s0;o.cls=x.sp&&x.sp.cls;o.qa=x.ext&&x.ext.clz&&x.ext.clz.q;return o});
 t('S11 B02 ★（v23.18.0 聽問題、跟著說）：念問題、圖片直接顯示；念完接著念答案示範（不算提示）；跟著說對 1 顆星',on&&r.mode==='speak'&&r.pic!=='none'&&r.q1&&r.ps.sw===0.5&&r.ps.step===3&&r.z[0]&&/^W:/.test(r.z[0].k)&&r.z[0].d<2500&&r.h.length===0&&r.add===1&&r.cls==='ok_indep'&&r.qa===r.q,r);
 on=await begin(p,'B02',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),n=S.recs.length;for(let i=0;i<40&&(ZQ.busy||Date.now()<ASR.skipUntil+100);i++)await sl(100);__say(G.cur.text);await sl(1200);const x=S.recs[n]||{};return{cls:x.sp&&x.sp.cls,ind:x.independent}});
 t('S12 B02 ★ 沒有提示就說對：記為自主',r.cls==='ok_indep'&&r.ind===true,r);
 r=await p.evaluate(()=>{const tz=MV.tgtZy(G.cur);return{w:G.cur.text,ok:!!tz.length}});
 /* ---------- 版面 ---------- */
 const bad=[];for(const [w,h] of [[390,844],[820,1180],[1366,657],[375,667]]){const q=await open(b,{viewport:{width:w,height:h},hasTouch:w<1000});for(const [sid,k] of [['A02',1],['A02',2],['B02',2]]){await begin(q,sid,k);const x=await q.evaluate(()=>{const m=document.querySelector('#mid'),R=m.getBoundingClientRect();return{x:Math.max(m.scrollWidth-m.clientWidth,document.documentElement.scrollWidth-innerWidth),y:m.scrollHeight-m.clientHeight,off:[...m.querySelectorAll('.pko,.mto,#qaq')].filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.top<R.top-2||r.bottom>R.bottom+2||(e.id!=='qaq'&&r.height<50)}).length}});if(x.x>2||x.y>2||x.off)bad.push([w,h,sid,k,x])}
  if(SHOT&&w===390){await begin(q,'A02',2);await q.screenshot({path:path.join(SHOT,'s3-match-phone.png')})}await q.context().close()}
 t('S14 手機、iPad 直式和橫式：不需要捲動、圖片都在畫面內',!bad.length,bad);
 r=await p.evaluate(()=>{const n=LA2MT.all().length,o=LA2.C.params.matchOff;LA2.C.params.matchOff=[['早上','雞蛋']];LA2MT._all=null;const a=LA2MT.all(),has=a.some(([x,y])=>[x.text,y.text].sort().join()==='早上,雞蛋');LA2.C.params.matchOff=o;LA2MT._all=null;return{n,m:a.length,has}});
 t('S16 老師關閉的配對（不分左右）不會出現',r.m===r.n-1&&!r.has,r);
 t('S15 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));
 await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
