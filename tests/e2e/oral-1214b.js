// 教師 2026-12-14（v23.18.0）：口語題少重複（≤10%）、「👂 認真聽」與「🎤 換你說」分開（念題目時說的不算）、
// 念到的圖卡／車廂發亮、詞彙連結表達站 ★ 聽問題跟著說（示範不算提示）、句子說對的詞打勾
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,900))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const AND='Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2PS!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.asrAgreed=1;S.asrDecl=0;__mic.voice(0)});return p};
const begin=(p,sid,lv,n)=>p.evaluate(async([sid,lv,n])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 const m=FL.mem();m.range='pick';m.dim='theme';m.sel=m.sel||{};m.sel.theme=MAT.dims().theme.map(x=>x.id);m.cat='all';
 const s=LA2.st(sid);FL.setW(n||5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,lv);await sl(200);document.querySelector('#fl_go').click();await sl(500);const go=document.querySelector('[onclick="V2.prepGo(1)"]');if(go)go.click();
 for(let i=0;i<120&&!(G.on&&G.cur&&RE.cur&&!G.lock);i++)await sl(100);return{on:G.on,w:G.cur&&G.cur.text,n:G.n}},[sid,lv,n]);
/* 等到「換你說」而且辨識在聽 */
const speak=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<300&&(G.lock||!__srCur()||LA2PS.k!=='speak'||Date.now()<ASR.skipUntil+100||ASR.paused);i++)await sl(50);return LA2PS.k});
/* 一輪口語題：'ok' 全部說對；'hint' 全部先用提示再說對。回傳出過的題數與新詞數 */
const round=(p,how)=>p.evaluate(async how=>{const sl=t=>new Promise(r=>setTimeout(r,t)),seen=[];let g=0;
 while(G.on&&g++<60){for(let i=0;i<120&&G.on&&(G.lock||!__srCur()||LA2PS.k!=='speak'||Date.now()<ASR.skipUntil+100||ASR.paused||!RE.cur);i++)await sl(50);if(!G.on||!RE.cur||G.lock||LA2PS.k!=='speak')break;
  const k=G.rid+':'+G.i;seen.push({id:G.cur.id,rep:!!(G.cur._rt)});if(how==='hint'){RE.hint('P4_voice',{level:4,src:'button',what:'測試：用提示'});G.used.voice=true}__say(G.cur.text);
  for(let i=0;i<200&&G.on&&G.rid+':'+G.i===k;i++)await sl(50);await sl(150)}
 return{shown:seen.length,rep:seen.filter(x=>x.rep).length,uniq:new Set(seen.map(x=>x.id)).size}},how);
(async()=>{const b=await chromium.launch({channel:'chromium'});let p=await open(b);let r;
 /* 一、重複題 */
 r=await begin(p,'B01',2,10);r=await round(p,'ok');
 T('R1 10 題一輪全部說對：不重複（10 題都是新詞）',r.shown===10&&r.rep===0&&r.uniq===10,r);
 r=await begin(p,'B01',2,10);r=await round(p,'hint');
 T('R2 10 題一輪都用了提示才說對：重複題只有 1 題（≤10%）',r.rep===1&&r.uniq===10&&r.shown===11,r);
 r=await begin(p,'B01',2,5);r=await round(p,'hint');
 T('R3 5 題一輪都用了提示才說對：不重複（5 題的 10% 不到 1 題）',r.rep===0&&r.shown===5,r);
 /* 二、聽和說分開 */
 const phase=async(p,label)=>{await begin(p,'B01',2,5);await speak(p);
  return p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={w:G.cur.text};const n=S.recs.length,i0=G.i;window.__dur=1500;
   ZQ.play([{tts:'這是什麼？請說出圖片中的詞語。'}]);await sl(250);o.L=document.body.classList.contains('ph-listen');o.badge=($('#la2ph')||{}).innerText||'';
   __say(G.cur.text);await sl(500);o.okDuring=S.recs.slice(n).filter(x=>x.outcome==='correct').length;
   for(let i=0;i<300&&(LA2PS.k!=='speak'||!__srCur()||Date.now()<ASR.skipUntil+100||ASR.paused);i++)await sl(50);
   o.S=document.body.classList.contains('ph-speak');o.badge2=($('#la2ph')||{}).innerText||'';__say(G.cur.text);for(let i=0;i<60&&G.i===i0;i++)await sl(50);
   o.ok=S.recs.slice(n).filter(x=>x.outcome==='correct').length;window.__dur=180;return o})};
 r=await phase(p);
 T('P1 念題目時：畫面變成「👂 認真聽」，這時說答案不算',r.L&&/👂/.test(r.badge)&&/認真聽/.test(r.badge)&&r.okDuring===0,r);
 T('P2 念完：換成「🎤 換你說」，說對就過關',r.S&&/🎤/.test(r.badge2)&&/換你說/.test(r.badge2)&&r.ok===1,r);
 const pa=await open(b,{userAgent:AND,hasTouch:true});r=await phase(pa);
 T('P3 Android：念題目時說的不算，念完說對就過關',r.L&&r.okDuring===0&&r.S&&r.ok===1,r);
 /* 三、念到的車廂發亮 */
 r=await begin(p,'B04',1);await speak(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={seq:[]};window.__dur=3000;const t=G.cur._ph.text;o.t=t;PH.say([LA2SX.tts?LA2SX.tts(t):{tts:t}]);
  for(let i=0;i<40;i++){const e=document.querySelector('.ph-on');const k=e?e.getAttribute('data-i'):'-';if(o.seq[o.seq.length-1]!==k)o.seq.push(k);await sl(80)}
  o.dim=getComputedStyle(document.querySelector('.ph-u:not(.ph-on)')||document.body).opacity;window.__dur=180;try{ZQ.stop()}catch(e){}return o});
 const lit=r.seq.filter(x=>x!=='-').map(Number);
 T('P4 語句表達站念整句：車廂依序發亮（至少 2 節、由前往後）',lit.length>=2&&lit.every((x,i)=>!i||x>=lit[i-1]),r);
 /* 四、說對的詞打勾 */
 await speak(p);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ph=G.cur._ph,o={words:ph.words};const n=S.recs.length,i0=G.i;
  __say(ph.words[0],false);await sl(400);o.one=document.querySelectorAll('#mid .ph-ok').length;o.v=document.querySelectorAll('#mid .phv').length;o.first=!!document.querySelector('#mid .sxc[data-i="'+ph.si[0]+'"].ph-ok');
  __say(ph.text||ph.say);for(let i=0;i<60&&G.i===i0;i++)await sl(50);const R=S.recs.slice(n);o.ok=R.filter(x=>x.outcome==='correct').length;o.hit=R[0]&&R[0].ext.la2&&R[0].ext.la2.phrase&&R[0].ext.la2.phrase.hit;return o});
 T('P5 說出句子裡的一個詞：那一節車廂打勾 ✔，其他沒有',r.one===1&&r.v===1&&r.first,r);
 T('P6 說完整句：過關，紀錄說對了哪些詞',r.ok===1&&Array.isArray(r.hit)&&r.hit.length===r.words.length,r);
 /* 五、詞彙連結表達站 ★ 聽問題、跟著說 */
 r=await begin(p,'B02',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={w:G.cur.text,lv:LA2.curLv().n};const a0=__al.length,n=S.recs.length,i0=G.i;
  for(let i=0;i<200&&!(RE.cur&&RE.cur.model);i++)await sl(50);for(let i=0;i<300&&(LA2PS.k!=='speak'||!__srCur()||Date.now()<ASR.skipUntil+100||ASR.paused);i++)await sl(50);
  o.al=__al.slice(Math.max(0,a0-6)).filter(x=>x.a&&/voice\/tts/.test(x.a)).map(x=>decodeURIComponent(x.a.replace(/^.*\//,'')));o.model=RE.cur&&RE.cur.model;o.msg=($('#msg')||{}).innerText;
  __say(G.cur.text);for(let i=0;i<60&&G.i===i0;i++)await sl(50);const R=S.recs.slice(n)[0]||{};o.out=R.outcome;o.m=R.ext&&R.ext.la2&&R.ext.la2.model;o.hints=(R.hints||[]).length;return o});
 T('P7 詞彙連結表達站 ★ 改名「聽問題、跟著說」：念完問題接著念答案示範，再換你說',r.lv==='聽問題、跟著說'&&r.model>=1&&r.al.length>=2,r);
 T('P8 跟著說對：過關，紀錄 model、沒有算提示',r.out==='correct'&&r.m>=1&&r.hints===0,r);
 T('P9 沒有頁面錯誤',!p.errs.length&&!pa.errs.length,[...p.errs,...pa.errs]);
 await b.close();console.log(P+' passed, '+F+' failed');process.exit(F?1:0)})();
