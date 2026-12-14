// 2026-12-03 教師：小聲的學生常讀不到 → 提示播放時也接收回答；電腦 Chrome「放大聲音再辨識」（實驗）
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async b=>{const c=await b.newContext({viewport:{width:1180,height:820}});await c.addInitScript({content:AS});
 await c.addInitScript(()=>{window.__srArgs=[];const R=window.SpeechRecognition;if(R){const s=R.prototype.start;R.prototype.start=function(t){window.__srArgs.push(t?t.kind||'x':'none');return s.apply(this,arguments)}}});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof LA2MIC!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__z=[];const z=ZQ.play;ZQ.play=function(a){__z.push({t:Date.now(),k:a.map(x=>x.k).join('+')});return z.apply(this,arguments)}});return p};
const begin=(p,sid,k,word)=>p.evaluate(async([sid,k,word])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);FL.mem().range='rec';FL.setW(5);UI.pick('oral');LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);document.querySelector('#fl_go').click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(400);
 if(word){const c=S.cards.find(c=>c.text===word&&c.lib);G.q[G.i]=c;ask();await sl(300)}__z.length=0;return G.on},[sid,k,word]);
/* 等到某個聲音開始播放（播放中） */
const during=(p,re,said)=>p.evaluate(async([re,said])=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<200;i++){if(ZQ.busy&&__z.some(x=>new RegExp(re).test(x.k)))break;await sl(50)}
 const o={busy:ZQ.busy,k:__z.map(x=>x.k)},n=S.recs.length,s0=S.rw.stars;__say(said);await sl(300);o.add=S.rw.stars-s0;o.lock=G.lock;await sl(1200);const x=S.recs[n]||{};o.dh=x.ext&&x.ext.oral&&x.ext.oral.duringHint;o.cls=x.sp&&x.sp.cls;return o},[re,said]);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 await p.evaluate(()=>{window.__dur=2500});   /* 讓每段提示播比較久，才能在播放中說話 */
 await begin(p,'B01',1,'玉米濃湯');let r=await during(p,'^Y:','玉米濃湯');
 t('M1 v23.19.0 播放「第 1 個字」提示時說的不算（聽和說分開）',r.busy&&r.add===0,r);
 await begin(p,'B01',1,'蘋果');r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<600&&!(__z.some(x=>/^W:/.test(x.k))&&ZQ.busy);i++)await sl(50);const o={busy:ZQ.busy,k:__z.map(x=>x.k)},s0=S.rw.stars;__say('蘋果');await sl(400);o.add=S.rw.stars-s0;
  for(let i=0;i<160&&(ZQ.busy||Date.now()<ASR.skipUntil+100||LA2PS.k!=='speak'||!__srCur());i++)await sl(50);__say('蘋果');await sl(600);o.add2=S.rw.stars-s0;return o});
 t('M2 播放「整個詞」示範時聽到的不算（避免把喇叭聲當成學生說的）；播完再說就算',r.busy&&r.add===0&&r.add2===1,r);
 await begin(p,'B01',1,'玉米濃湯');r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<200&&!(__z.length&&ZQ.busy);i++)await sl(50);for(let i=0;i<100&&ZQ.busy;i++)await sl(50);await sl(120);const s0=S.rw.stars,o={skip:ASR.skipUntil-Date.now()};for(let i=0;i<60&&(Date.now()<ASR.skipUntil+50||LA2PS.k!=='speak');i++)await sl(50);__say('玉米濃湯');await sl(500);o.add=S.rw.stars-s0;return o});
 t('M3 部分提示播完，1.3 秒內就換你說、可以回答',r.add===1&&r.skip<=1300,r);
 await begin(p,'B01',1,'玉米濃湯');r=await during(p,'^S:','小狗');t('M4 提示播放時說了別的：不算、也不出現錯誤訊息',r.add===0&&!r.lock,r);
 await p.evaluate(()=>{window.__dur=180});
 /* 放大聲音再辨識 */
 r=await p.evaluate(()=>({ok:LA2MIC.ok(),def:!!S.set.asrBoost,html:LA2MIC.html()}));const ok=r.ok;
 t(`M5 設定在「麥克風靈敏度」下方，預設關閉；${nm==='chromium'?'電腦 Chrome 可以開啟':'這個瀏覽器不支援，選項不能勾'}`,!r.def&&/放大聲音再辨識/.test(r.html)&&(nm==='chromium'?ok&&!/disabled/.test(r.html):!ok&&/disabled/.test(r.html)),r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);UI.navTo(5);await sl(400);const t=document.body.innerText,o={sec:/🎤 麥克風/.test(t),sens:/麥克風靈敏度/.test(t),boost:/放大聲音再辨識/.test(t)};const rg=document.querySelector('#la2micp input[type=range]');rg.value=5;rg.dispatchEvent(new Event('input'));o.v=S.set.micSens;rg.value=3;rg.dispatchEvent(new Event('input'));UI.navTo(1);return o});t('M5b「⚙ 設定」頁有「🎤 麥克風」：靈敏度可以調、放大聲音再辨識',r.sec&&r.sens&&r.boost&&r.v===5,r);
 await p.evaluate(()=>{__srArgs.length=0});await begin(p,'B01',1);r=await p.evaluate(()=>({a:__srArgs.slice()}));t('M6 沒開啟時：照原本方式辨識（不另外處理聲音）',r.a.length>=1&&r.a.every(x=>x==='none'),r);
 await p.evaluate(()=>{S.set.asrBoost=true;S.set.asrGain=4;__srArgs.length=0});await begin(p,'B01',1);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={a:__srArgs.slice(),used:LA2MIC.used,g:LA2MIC.g&&LA2MIC.g.gain.value},n=S.recs.length;for(let i=0;i<40&&(ZQ.busy||Date.now()<ASR.skipUntil+100);i++)await sl(100);__say(G.cur.text);await sl(1200);const x=S.recs[n]||{};o.boost=x.ext&&x.ext.oral&&x.ext.oral.boost;o.ok=x.outcome;return o});
 if(nm==='chromium')t('M7 開啟後（電腦 Chrome）：把放大 4 倍的聲音交給辨識，作答照常，紀錄放大倍數',r.a.includes('audio')&&r.used===1&&r.g===4&&r.boost===4&&r.ok==='correct',r);
 else t('M7 開啟後（不支援的瀏覽器）：照原本方式，作答照常',r.a.every(x=>x==='none')&&!r.used&&r.ok==='correct',r);
 await p.evaluate(()=>{S.set.asrBoost=false});
 t('M8 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
