// 教師 2026-12-15（v23.20.0）：點圖片都念、音效音量、口語各層級不念注音、複習範圍隨機、短語說一半馬上念沒說到的、
// 換車廂隨機（含兩節）、句子累計說到也過關、自主表達說到一半以上過關、沒說對就重新開始聆聽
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
 const wait=(p,f,ms)=>p.waitForFunction(f,null,{timeout:ms||15000}).then(()=>true,()=>false);
 /* 一、口語各層級都不念注音首音 */
 await begin(p,'B01',2,5,['西瓜']);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&!(RE.cur&&G.sk);i++)await sl(100);const n=RE.cur.hints.length;SK.give('P3v','auto');await sl(200);return{w:G.cur.text,h:RE.cur.hints.slice(n).map(x=>x.type)}});
 T('Z1 詞彙提取站 ★★（沒有分段計時）：自動提示念第 1 個字，不念注音',r.h[0]==='P3_char'&&!r.h.includes('P3_voice'),r);
 await begin(p,'C01',2,5);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(!G.pk||G.lock);i++)await sl(100);await sl(600);PICK.choose(G.pk.opts.findIndex(o=>o.correct));
  for(let i=0;i<120&&!(S.set.mode==='speak'&&G.sk&&RE.cur&&RE.cur.mode==='speak'&&!G.lock);i++)await sl(100);const n=RE.cur.hints.length;SK.give('P3v','button');await sl(200);return{h:RE.cur.hints.slice(n).map(x=>x.type)}});
 T('Z2 詞彙整合站 ★★：大人按「首音」也念第 1 個字',r.h[0]==='P3_char'||r.h[0]==='P4_voice',r);
 /* 二、複習學過的詞彙：隨機、不照順序 */
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ids=S.cards.filter(c=>c.img&&!c.part).slice(0,40).map(c=>c.id),L=new Set(ids);FL.learned=c=>L.has(c.id);
  const runs=[];for(let k=0;k<3;k++){document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(150);const m=FL.mem();m.range='rv';const s=LA2.st('A01');FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels('A01');LA2.flow.toSetup('A01',1);await sl(150);
   document.querySelector('#fl_go').click();await sl(400);for(let i=0;i<60&&!(G.on&&G.cur);i++)await sl(100);runs.push({q:G.q.map(c=>c.id),sm:SM.active(),src:S.set.src})}
  try{G.on=false;FL.end()}catch(e){}return runs});
 const same=r.every(x=>x.q.join()===r[0].q.join()),dup=r.some(x=>new Set(x.q).size!==x.q.length),inOrder=r.every(x=>x.q.join()===[...x.q].sort().join());
 T('R1 複習範圍：不用舊的到期排程、每次題目不同、不照編號順序、同一輪不重複',r.every(x=>x.src==='rv'&&!x.sm)&&!same&&!dup&&!inOrder,r);
 /* 三、音效降低 */
 r=await p.evaluate(()=>{try{sfx('pass')}catch(e){}const b=AM.b;return{g:b&&b.gain.value,n:b&&b.numberOfOutputs}});
 T('V1 合成音效整體降低（×0.55，高音再壓低）',Math.abs(r.g-0.55)<0.01,r);
 /* 四、語言理解站 ★★★：點到哪張念哪張（放錯的、最後一張也念） */
 await begin(p,'A04',3,5);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&!(G.pk&&G.pk.sx&&!G.lock);i++)await sl(100);for(let i=0;i<80&&(ZQ.busy||SP.speaking||AM.cur);i++)await sl(100);
  const st=G.pk.sx,out=[];const say=async k=>{const a0=__al.length;LA2SX.place(k,null,'tap');await sl(500);const x=__al.slice(a0)[0];out.push({t:st.pool[k].t,said:x&&(x.tts||x.a)||null});for(let i=0;i<60&&(ZQ.busy||SP.speaking||AM.cur);i++)await sl(100)};
  const wrong=st.pool.findIndex(q=>q.ok===-1);if(wrong>=0)await say(wrong);
  while(G.pk&&G.pk.sx===st&&st.cars.some(c=>c.fill==null)){const n=st.cars.findIndex(c=>c.fill==null),want=st.it.segs[st.cars[n].i],k=st.pool.findIndex(q=>!q.used&&(q.w||q.t)===(want.w||want.t));if(k<0)break;await say(k)}
  return out});
 T('T1 語言理解站 ★★★：干擾卡、每一張（含最後一張）點了都念',r.length>=3&&r.every(x=>x.said),r);
 /* 五、詞彙提取站：點圖片念詞語（記為提示） */
 await begin(p,'B01',1,5);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&!(RE.cur&&G.sk);i++)await sl(100);for(let i=0;i<80&&(ZQ.busy||SP.speaking||AM.cur);i++)await sl(100);const a0=__al.length,n=RE.cur.hints.length;document.querySelector('#pic').click();await sl(300);return{al:__al.slice(a0).length,h:RE.cur.hints.slice(n).map(x=>x.type+':'+x.src)}});
 T('P1 詞彙提取站 ★：點圖片念出詞語，記為提示',r.al>=1&&r.h[0]==='P4_voice:tap',r);
 /* 六、短語 ★★：說了第 1、3 張停下來 → 1.5 秒後念第 2 張（不用等 10 秒） */
 await begin(p,'B03',2,5);await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ph=G.cur._ph,n=RE.cur.hints.length;__say(ph.words[0]+'嗯'+ph.words[2],true);const t0=Date.now();
  for(let i=0;i<60&&RE.cur.hints.length===n;i++)await sl(100);const h=RE.cur.hints.slice(n)[0]||{};await sl(300);return{ms:Date.now()-t0,cards:h.cards,quick:h.quick,lab:[...document.querySelectorAll('#mid .phl')].map(e=>e.parentNode.dataset.i)}});
 T('H1 短語 ★★ 說了一部分：約 1.5 秒後念「還沒打勾」的那一張，下面出現詞語',JSON.stringify(r.cards)==='[1]'&&r.quick===1&&r.ms<3500&&r.lab.includes('1'),r);
 /* 七、換車廂：每一節都可能換、合乎語意 */
 r=await p.evaluate(()=>{const SX=LA2SX,L=[...SX.idx.values()].filter(it=>(it.s==='S1'||it.s==='S2')&&SX.usable(it)),pos={};let n=0,noun=0;
  for(const it of L.slice(0,600)){const ch=SX.pickSwap(it,1);if(!ch)continue;n++;const g=it.segs[ch[0].i];if(SX.isP(g.w))pos.p=(pos.p||0)+1;else{pos.o=(pos.o||0)+1}}
  const it=L.find(x=>x.text==='叔叔看粉紅色的櫻花'),P=it?SX.swapPos(it):[],o=P.find(x=>x.i===3),nm=o?o.ids.map(i=>byId(i).text):[];
  const ap=L.find(x=>/紅色的蘋果/.test(x.text)),col=ap?(SX.swapPos(ap).find(x=>/的$/.test(ap.segs[x.i].t))||{ids:[]}).ids.map(i=>byId(i).text):[];
  return{n,pos,pink:nm,apple:col}});
 T('W1 換車廂不再幾乎都換人物：人物以外的車廂至少三成',r.pos.o/r.n>=0.3,r);
 T('W2 粉紅色的櫻花 → 可換成粉紅色的桃子（不會換成不是粉紅色的東西）',r.pink.includes('桃子')&&!r.pink.includes('香蕉')&&r.pink.length<=6,r);
 T('W3 紅色的蘋果：顏色只換成蘋果也有的顏色（綠色），不會變成白色、黑色',r.apple.length>0&&!r.apple.includes('白色')&&!r.apple.includes('黑色'),r);
 /* 八、連續答對又快 → 一次換兩節 */
 await begin(p,'B04',2,5);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),log=[];
  for(let k=0;k<3;k++){for(let i=0;i<300&&!(G.cur&&G.cur._sx&&G.cur._sx.on&&LA2PS.k==='speak'&&__srCur()&&!G.lock&&Date.now()>ASR.skipUntil+100&&!ASR.paused);i++)await sl(50);
   const x=G.cur._sx;let can=0;try{can=LA2SX.cands(byId(G.cur.id),LA2.curLv(),'swap').some(y=>(LA2SX.pickSwap(y,2)||[]).length===2)}catch(e){}log.push({n:LA2SX.chOf(x).length,q:LA2SX.q(),say:G.cur._ph.say,can});if(k===2)break;const i0=G.i;__say(G.cur._ph.say,true);for(let i=0;i<200&&G.i===i0;i++)await sl(50)}
  return log});
 T('W4 換一節：連續 2 題第一次就說對又快，第 3 題一次換兩節（念「換了兩節」；這個詞沒有可以換兩節的句子才維持一節）',r.length===3&&r[0].n===1&&r[1].n===1&&(r[2].n===2&&/兩節/.test(r[2].q)||!r[2].can&&r[2].n===1),r);
 /* 九、句子：分幾次說到每個詞也過關；自主表達說到一半以上（含新加的車廂）過關 */
 await begin(p,'B04',1,5);await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ph=G.cur._ph,i0=G.i,n=S.recs.length;
  for(const w of ph.words){for(let i=0;i<100&&(!__srCur()||Date.now()<ASR.skipUntil+100||ASR.paused);i++)await sl(50);__say('嗯'+w,true);await sl(400)}for(let i=0;i<60&&G.i===i0;i++)await sl(50);const R=S.recs.slice(n).find(x=>x.outcome==='correct')||{};return{words:ph.words,out:R.outcome,by:R.ext&&R.ext.sentBy}});
 T('G1 語句表達站：分好幾次把每個詞都說到，也算過關（by:sent_acc）',r.out==='correct'&&(r.words.length===1||r.by&&r.by.by==='sent_acc'),r);
 await begin(p,'B04',3,5);await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ph=G.cur._ph,i0=G.i,n=S.recs.length,k=Math.ceil(ph.words.length/2);
  __say(ph.words.slice(0,k).join('那個'),true);for(let i=0;i<60&&G.i===i0&&!G.lock;i++)await sl(50);const R=S.recs.slice(n).find(x=>x.outcome==='correct')||{};return{words:ph.words,k,out:R.outcome,by:R.ext&&R.ext.sentBy}});
 T('G2 自主表達（第一階）：說到一半以上的詞就過關（by:sent_part）',r.out==='correct'&&r.by&&/sent_/.test(r.by.by),r);
 /* 十、沒說對：第二、三次也重新開始一段乾淨的聆聽（原本只有第一次「沒有聽清楚」會重開，之後一直用同一段） */
 await begin(p,'B01',2,5);await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ready=async()=>{for(let i=0;i<160&&(!__srCur()||Date.now()<ASR.skipUntil+100||ASR.paused||G.lock||LA2PS.k!=='speak');i++)await sl(50)};
  const o={tries:[]};for(let k=0;k<3;k++){await ready();const r0=__srCur(),l0=__srLog.length;__say('完全不對的話'+k,true);await sl(900);o.tries.push({ev:__srLog.slice(l0).map(x=>x.ev).join(','),fresh:!!__srCur()&&__srCur()!==r0})}
  await ready();const i0=G.i,n=S.recs.length;__say(G.cur.text,true);for(let i=0;i<60&&G.i===i0;i++)await sl(50);
  const R=S.recs.slice(n).find(x=>x.outcome==='correct')||{};o.out=R.outcome;o.fr=R.ext&&R.ext.asrFresh;return o});
 T('M1 第 1、2、3 次沒說對：每次都關掉這段聆聽、重新開一段乾淨的',r.tries.length===3&&r.tries.every(x=>/abort|stop/.test(x.ev)&&/start/.test(x.ev)&&x.fresh),r);
 T('M2 重新聆聽後說對，照常過關，紀錄重新聆聽次數',r.out==='correct'&&r.fr>=1,r);
 T('E1 沒有頁面錯誤',!p.errs.length,p.errs);
 await b.close();console.log(P+' passed, '+F+' failed');process.exit(F?1:0)})();
