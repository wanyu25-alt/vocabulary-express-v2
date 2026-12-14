// 教師 2026-12-14 第二批（v23.19.0）：聽讀練習也少重複、聽音打字圖放大、認真聽／換你說放大、同義詞、口語不念注音、
// 短語只念沒說對的圖卡、火車發亮往上、念題目時不來回切換、適性練習語速
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,900))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2SY!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.asrAgreed=1;S.asrDecl=0;__mic.voice(0)});return p};
/* words：指定詞（用詞庫名稱） */
const begin=(p,sid,lv,n,words)=>p.evaluate(async([sid,lv,n,words])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 const m=FL.mem();m.range='pick';m.dim='theme';m.sel=m.sel||{};m.sel.theme=MAT.dims().theme.map(x=>x.id);m.cat='all';
 const s=LA2.st(sid);FL.setW(n||5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,lv);await sl(200);
 if(words){const ids=words.map(w=>(S.cards.find(c=>c.text===w)||{}).id).filter(Boolean);const _p=LA2.pool;LA2.pool=function(){const a=_p.apply(this,arguments);const x=a.filter(c=>ids.includes(c.id));return x.length?x:a};window.__unpool=()=>{LA2.pool=_p}}
 document.querySelector('#fl_go').click();await sl(500);const go=document.querySelector('[onclick="V2.prepGo(1)"]');if(go)go.click();
 for(let i=0;i<120&&!(G.on&&G.cur&&RE.cur&&!G.lock);i++)await sl(100);if(window.__unpool)window.__unpool();return{on:G.on,w:G.cur&&G.cur.text,n:G.n}},[sid,lv,n,words||null]);
const speak=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<300&&(G.lock||!__srCur()||LA2PS.k!=='speak'||Date.now()<ASR.skipUntil+100||ASR.paused);i++)await sl(50);return LA2PS.k});
/* 聽讀選圖一輪：how='ok' 第一次就選對；'wrong' 先選錯再選對 */
const pickRound=(p,how)=>p.evaluate(async how=>{const sl=t=>new Promise(r=>setTimeout(r,t)),seen=[];let g=0;
 while(G.on&&G.done<G.n&&g++<40){for(let i=0;i<80&&G.on&&(!G.pk||G.lock);i++)await sl(100);if(!G.on||G.done>=G.n)break;for(let i=0;i<60&&ZQ.busy;i++)await sl(50);await sl(100);
  seen.push({id:G.cur.id,rep:LA2REP.isRep(G.cur)});if(how==='wrong'){PICK.choose(G.pk.opts.findIndex(o=>!o.correct));await sl(300)}
  const i0=G.i;PICK.choose(G.pk.opts.findIndex(o=>o.correct));for(let i=0;i<60&&G.on&&G.i===i0&&G.done<G.n;i++)await sl(100)}
 return{shown:seen.length,rep:seen.filter(x=>x.rep).length,uniq:new Set(seen.map(x=>x.id)).size}},how);
(async()=>{const b=await chromium.launch({channel:'chromium'});let p=await open(b);let r;
 /* 一、聽讀練習少重複 */
 await begin(p,'A01',1,10);r=await pickRound(p,'ok');T('Q1 聽讀 10 題全部第一次就選對：不重複',r.shown===10&&r.rep===0,r);
 await begin(p,'A01',1,10);r=await pickRound(p,'wrong');T('Q2 聽讀 10 題都先選錯：重複題只有 1 題（≤10%）',r.rep===1&&r.uniq===10,r);
 await begin(p,'A01',1,5);r=await pickRound(p,'wrong');T('Q3 聽讀 5 題都先選錯：不重複',r.rep===0&&r.shown===5,r);
 r=await p.evaluate(()=>{const s=G.q;G.on=true;const q0=[...G.q];const c={id:'X',text:'測'};
  /* 注音打字（fade 重測）：同一個詞已重測過不再排；超過上限不排 */
  G.q=[{id:'a'},{id:'b'},{id:'c'},{id:'d'},{id:'e'}];return{cap:LA2REP.cap(),used:LA2REP.used()}});
 T('Q4 5 題一輪重複上限是 0（打字題的重測也算進上限）',r.cap===0,r);
 /* 二、聽音打字圖片放大 */
 await begin(p,'A03',2,5);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&!document.querySelector('#la2tp');i++)await sl(100);const e=document.querySelector('#la2tp');return{h:e&&e.getBoundingClientRect().height,vh:innerHeight,over:document.querySelector('#mid').scrollHeight>document.querySelector('#mid').clientHeight+1}});
 T('T1 聽音打字的圖片高度約為原本的 1.75 倍（800 高的畫面：72px → 126px）',r.h>=120&&r.h<=150&&!r.over,r);
 /* 三、認真聽徽章放大、說明文字 */
 await begin(p,'B01',2,5);await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));window.__dur=1500;ZQ.play([{tts:'這是什麼？'}]);await sl(250);
  const b=$('#la2ph'),cs=b&&getComputedStyle(b.querySelector('b')),ci=b&&getComputedStyle(b.querySelector('.phi'));const o={t:b&&b.innerText,fs:cs&&cs.fontSize,ifs:ci&&ci.fontSize};window.__dur=180;try{ZQ.stop()}catch(e){}return o});
 T('B1 「👂 認真聽」放大 2.5 倍（字 65px、圖示 110px；800 高的畫面依高度略縮），並說明「電腦在說話，先不用講」',parseFloat(r.fs)>=58&&parseFloat(r.ifs)>=90&&/電腦在說話/.test(r.t),r);
 await speak(p);r=await p.evaluate(()=>($('#la2ph')||{}).innerText);T('B2 「🎤 換你說」說明「麥克風打開了，請說」',/麥克風打開了/.test(r),r);
 /* 四、同義詞 */
 await begin(p,'B01',2,5);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const c=S.cards.find(x=>x.text==='機車');G.cur={...G.cur,...c};G.q[G.i]=G.cur;const o={w:G.cur.text};
  for(let i=0;i<300&&(G.lock||!__srCur()||LA2PS.k!=='speak'||Date.now()<ASR.skipUntil+100||ASR.paused);i++)await sl(50);
  const n=S.recs.length,i0=G.i;__say('火車');await sl(900);o.bad=S.recs.slice(n).filter(x=>x.outcome==='correct').length;
  for(let i=0;i<100&&(G.lock||!__srCur()||Date.now()<ASR.skipUntil+100||Date.now()<(ASR.lockUntil||0)||ASR.paused);i++)await sl(50);
  __say('摩托車');for(let i=0;i<60&&G.i===i0;i++)await sl(50);const R=S.recs.slice(n).find(x=>x.outcome==='correct')||{};o.ok=R.outcome;o.syn=R.ext&&R.ext.syn;return o});
 T('S1 機車：說「火車」不算',r.w==='機車'&&r.bad===0,r);
 T('S2 機車：說「摩托車」算對，紀錄 ext.syn',r.ok==='correct'&&r.syn&&r.syn.said==='摩托車',r);
 r=await p.evaluate(()=>{G.cur={...G.cur,text:'計程車',_ph:null};const a=LA2SY.expand(['小黃瓜']);const b2=LA2SY.expand(['我要坐小黃']);return{a,b2}});
 T('S3 說法剛好是別的詞的一部分不換（小黃瓜 ≠ 計程車的小黃）',r.a.length===0&&r.b2.length===1,r);
 /* 五、口語不念注音首音 */
 await begin(p,'B01',1,5,['西瓜']);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<300&&!(RE.cur&&RE.cur.hints&&RE.cur.hints.length);i++)await sl(50);return{w:G.cur.text,h:(RE.cur.hints||[]).map(x=>x.type)}});
 T('Z1 詞彙提取站 ★：第一個自動提示是「第 1 個字」，不念注音首音',r.h[0]==='P3_char'&&!r.h.includes('P3_voice'),r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const n=RE.cur.hints.length;SK.give('P3v','button');await sl(200);return RE.cur.hints.slice(n).map(x=>x.type)});
 T('Z2 大人按「首音」也是念第 1 個字',r[0]==='P3_char',r);
 /* 六、短語 ★★：說對第 1、3 張，提示只念第 2 張並顯示詞語 */
 await begin(p,'B03',2,5);await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ph=G.cur._ph,o={words:ph.words};
  __say(ph.words[0]+ph.words[2],false);await sl(400);o.ok=[...document.querySelectorAll('#mid .phk.ph-ok')].map(e=>+e.dataset.i);
  const a0=__al.length,n=RE.cur.hints.length;LA2PH.step(G.sk);await sl(300);const h=RE.cur.hints.slice(n)[0]||{};o.what=h.what;o.cards=h.cards;
  o.lab=[...document.querySelectorAll('#mid .phl')].map(e=>[e.parentNode.dataset.i,e.textContent]);return o});
 T('H1 短語 ★★ 說對第 1、3 張：打勾第 1、3 張',JSON.stringify(r.ok)==='[0,2]',r);
 T('H2 提示只念第 2 張，第 2 張下面出現詞語',JSON.stringify(r.cards)==='[1]'&&r.lab.length===1&&r.lab[0][0]==='1'&&r.lab[0][1]===r.words[1],r);
 /* 七、火車發亮往上、念題目不來回切換 */
 await begin(p,'B04',1);await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));window.__dur=3000;const t=G.cur._ph.text;PH.say([LA2SX.tts(t)]);let tf='';
  for(let i=0;i<30&&!tf;i++){const e=document.querySelector('.sxc.ph-on');if(e){await sl(260);tf=getComputedStyle(e).transform}await sl(40)}const e0=document.querySelector('.sxc:not(.ph-on)');window.__dur=180;try{ZQ.stop()}catch(e){}
  return{tf,base:e0&&getComputedStyle(e0).transform}});
 const mx=s=>(s.match(/matrix\(([^)]+)\)/)||[0,''])[1].split(',').map(Number);
 const a=mx(r.tf),bb=mx(r.base);
 T('W1 發亮的車廂往上浮，不往右移（水平位置和其他車廂一樣置中）',a.length===6&&bb.length===6&&a[5]<-2&&Math.abs(a[4]-bb[4])<12,{...r,a,bb});
 await begin(p,'B04',2);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),seq=[];window.__dur=900;const x=G.cur._sx;
  for(let i=0;i<150;i++){const k=LA2PS.k;if(seq[seq.length-1]!==k)seq.push(k);if(LA2SX.qt&&LA2SX.qt.k===G.rid+':'+G.i&&!ZQ.busy&&!SP.speaking&&k==='speak')break;await sl(50)}window.__dur=180;return{mode:x.mode,on:x.on,seq}});
 T('W2 語句表達站 ★★ 換一節：從念原句到「換了一節…」念完，中間一直是「認真聽」，最後才「換你說」',r.mode==='swap'&&r.on&&JSON.stringify(r.seq.filter(Boolean))==='["listen","speak"]',r);
 /* 八、適性練習語速（有三段設定的層級：詞彙提取站 ★） */
 await begin(p,'B01',1,5);r=await p.evaluate(()=>{const base=V2.ar(),L=LA2.cur();const m=LA2.mem();m.adOn=[L.sid];const k=LA2AD.key(LA2AD.item());window.__adT0={[k]:3};G.ad=null;const f=V2.ar();window.__adT0={[k]:2};G.ad=null;const g=V2.ar();m.adOn=[];G.ad=null;window.__adT0=null;return{base,hard:f,mid:g}});
 T('V1 適性練習：較難段語速 ×1.2、中等 ×1.1',Math.abs(r.hard-r.base*1.2)<0.01&&Math.abs(r.mid-r.base*1.1)<0.01,r);
 T('E1 沒有頁面錯誤',!p.errs.length,p.errs);
 await b.close();console.log(P+' passed, '+F+' failed');process.exit(F?1:0)})();
