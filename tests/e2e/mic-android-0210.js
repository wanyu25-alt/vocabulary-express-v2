// Android 麥克風完全沒有音波（教師 2026-12-10）：測試麥克風自動判斷原因、自動重試；口語題在網頁麥克風全是 0 時改由語音辨識驅動
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,900))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const AND='Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1280,height:800},hasTouch:true,userAgent:AND,...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2MF!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.set.vf=true});return p};
/* 打開「開始前的裝置準備」，按測試麥克風，等 wait 毫秒 */
const prep=(p,setup,wait)=>p.evaluate(async([setup,wait])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());window.__gum=0;await (new Function('sl','return ('+(setup||'async()=>{}')+')()'))(sl);
 V2.prep(()=>{});await sl(200);__mic.voice(.3);V2.prepMic();await sl(wait);const o={gum:__gum,pp4:(document.querySelector('#pp4')||{}).textContent||'',pp5:(document.querySelector('#pp5')||{}).textContent||'',bars:[...document.querySelectorAll('#pmeter i')].filter(e=>e.style.opacity==='1').length,ac:ac&&ac.state,why:LA2MF.last&&LA2MF.last.why};
 let mx=o.bars;for(let i=0;i<10;i++){await sl(60);mx=Math.max(mx,[...document.querySelectorAll('#pmeter i')].filter(e=>e.style.opacity==='1').length)}o.mx=mx;__mic.voice(0);V2.prepX();return o},[setup,wait]);
(async()=>{const b=await chromium.launch();let p=await open(b);
 /* 1 正常 */
 let r=await prep(p,null,2600);
 T('M1 正常：長條會動，寫「有聽到說話的聲音」，狀態列寫收到聲音',r.mx>=3&&/有聽到說話的聲音/.test(r.pp4)&&/收到聲音/.test(r.pp5)&&r.gum===1,r);
 /* 1b 版本號 */
 T('M1b 裝置準備畫面顯示版本號',await p.evaluate(()=>{V2.prep(()=>{});const t=(document.querySelector('#prepver')||{}).textContent||'';V2.prepX();return t.includes(APP.build)}));
 /* 1c 收得到一點點聲音、但說話時長條不跳（真機照片：只亮第一格）→ 換最單純的方式重開，成功就記住 */
 r=await prep(p,"async()=>{localStorage.removeItem('vx2-micplain');LA2MF.plain=false;const md=navigator.mediaDevices,g=md.getUserMedia.bind(md);md.getUserMedia=async c=>{const s=await g(c);__mic.voice(c&&c.audio===true?.3:0);return s}}",12000);
 const kp=await p.evaluate(()=>{delete navigator.mediaDevices.getUserMedia;return localStorage.getItem('vx2-micplain')});
 T('M1c 很小聲、說話長條不跳：自動換方式重開，成功後記住這台裝置',r.gum===2&&/有聽到說話的聲音/.test(r.pp4)&&kp==='1',{r,kp});
 r=await prep(p,"async()=>{const md=navigator.mediaDevices,g=md.getUserMedia.bind(md);md.getUserMedia=async c=>{const s=await g(c);__mic.voice(0);return s}}",20000);
 await p.evaluate(()=>{delete navigator.mediaDevices.getUserMedia;localStorage.removeItem('vx2-micplain');LA2MF.plain=false});
 T('M1d 一直沒有說話的聲音：寫出靠近麥克風、拔耳機、麥克風存取權等步驟',/沒有聽到說話的聲音/.test(r.pp4)&&/拔掉耳機/.test(r.pp4)&&/麥克風存取權/.test(r.pp4),r);
 /* 2 全是 0，重開後就好（例如剛打開麥克風存取權） */
 r=await prep(p,"async()=>{window.__micZ=1;const md=navigator.mediaDevices,g=md.getUserMedia.bind(md);md.getUserMedia=async c=>{const s=await g(c);window.__micZ=0;window.__cons=(window.__cons||[]).concat([JSON.stringify(c)]);return s}}",5200);
 const cs=await p.evaluate(()=>{const c=window.__cons;delete navigator.mediaDevices.getUserMedia;return c});
 T('M2 全是 0：自動用最單純的方式重開一次，重開後長條會動',r.gum===2&&/有聽到說話的聲音/.test(r.pp4)&&r.mx>=3&&cs[1]==='{"audio":true}',{r,cs});
 /* 3 一直全是 0 */
 r=await prep(p,"async()=>{window.__micZ=1}",5200);await p.evaluate(()=>{window.__micZ=0});
 T('M3 一直全是 0：寫出「麥克風存取權」與 Chrome 權限的步驟，狀態列寫全是靜音',r.gum===2&&/麥克風存取權/.test(r.pp4)&&/設定 → 應用程式 → Chrome/.test(r.pp4)&&/全是靜音/.test(r.pp5)&&r.why==='zero',r);
 /* 4 被系統暫停 */
 r=await prep(p,"async()=>{window.__micZ=1;const md=navigator.mediaDevices,g=md.getUserMedia.bind(md);md.getUserMedia=async c=>{const s=await g(c);const t=s.getAudioTracks()[0];Object.defineProperty(t,'muted',{get:()=>true});return s}}",5200);
 await p.evaluate(()=>{window.__micZ=0;delete navigator.mediaDevices.getUserMedia});
 T('M4 被系統暫停：說明有其他 App 正在用麥克風',/被系統暫停/.test(r.pp4)&&/其他 App/.test(r.pp4)&&r.why==='muted',r);
 /* 5 音訊處理器叫不醒 → 自動換新的 */
 r=await prep(p,"async()=>{await ac.suspend();ac.resume=()=>Promise.resolve()}",5200);
 T('M5 聲音處理停住、叫不醒：自動換一個新的，長條會動',/有聽到說話的聲音/.test(r.pp4)&&r.ac==='running'&&r.mx>=3,r);
 /* 6 點一下畫面就叫醒 */
 const w=await p.evaluate(async()=>{await ac.suspend();const a=ac.state;document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await new Promise(r=>setTimeout(r,300));return[a,ac.state]});
 T('M6 聲音處理暫停時，點一下畫面就恢復',w.join()==='suspended,running',w);
 /* 7 測試語音辨識：Android 上先關音波，辨識結束後自動恢復 */
 const a7=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));S.asrAgreed=1;const mA=V2.micAllowed;V2.micAllowed=()=>true;V2.prep(()=>{});await sl(200);V2.prepMic();await sl(2000);const o={pst1:!!V2.pst};V2.prepAsr();await sl(100);o.pst2=!!V2.pst;__say('你好');await sl(1500);o.pst3=!!(V2.pst&&V2.pst.active);o.pp3=document.querySelector('#pp3').textContent;V2.prepX();V2.micAllowed=mA;return o});
 T('M7 Android 測試語音辨識：先關音波麥克風，辨識完自動恢復',a7.pst1&&!a7.pst2&&a7.pst3&&/你好/.test(a7.pp3),a7);
 /* 8 口語題：網頁麥克風全是 0、語音辨識照常 → 聲波跟著辨識、說對就答對 */
 const g=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));S.set.oj='C';S.asrAgreed=1;window.__micZ=1;document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
  const s=LA2.st('B01');FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels('B01');LA2.flow.toSetup('B01',2);document.querySelector('#fl_go').click();await sl(500);const go=document.querySelector('[onclick="V2.prepGo(1)"]');if(go)go.click();
  for(let i=0;i<100&&!(G.on&&S.set.mode==='speak'&&LA2MF.asrMode);i++)await sl(100);const o={mode:S.set.mode,asrMode:LA2MF.asrMode,mic:!!MIC.st};
  for(let i=0;i<120&&(LA2PZ.playing()||G.lock||Date.now()<ASR.skipUntil||!__srCur()||MV.busy());i++)await sl(50);await sl(300);for(let i=0;i<100&&(Date.now()<ASR.skipUntil+100||MV.busy()||!MV.gate());i++)await sl(30);
  const h0=Math.max(...[...document.querySelectorAll('#wave i')].map(e=>parseFloat(e.style.height)||0));__srEv('speechstart');await sl(120);
  o.h0=h0;o.h1=Math.max(...[...document.querySelectorAll('#wave i')].map(e=>parseFloat(e.style.height)||0));o.ev=(MV.evs||[]).filter(e=>e.src==='asr').map(e=>e.ev);
  const n=S.recs.length,i0=G.i;__say(G.cur.text,false);await sl(150);o.heard=(document.querySelector('#la2heard')||{}).textContent||'';__say(G.cur.text);for(let i=0;i<60&&G.i===i0;i++)await sl(50);
  const R=S.recs.slice(n).filter(x=>x.outcome==='correct');o.ok=R.length;o.pr=R[0]&&R[0].ext.praise;o.vad=R[0]&&R[0].vad;window.__micZ=0;try{G.on=false;FL.end()}catch(e){}leave();return o});
 T('M8 口語題（Android，v23.16.0 起）：不開網頁麥克風，改由語音辨識驅動',g.mode==='speak'&&g.asrMode&&!g.mic,g);
 T('M9 開口時聲波會跳動，並記下開口時間',g.h1>g.h0+20&&g.ev.includes('vad_start'),g);
 T('M10 「🎧 聽到：」出現文字，說對就答對，紀錄是 by=voice',/聽到/.test(g.heard)&&g.ok===1&&g.pr&&g.pr.by==='voice',g);
 T('M11 沒有頁面錯誤',!p.errs.length,p.errs);await p.context().close();
 /* 12 電腦版、麥克風正常：不切換 */
 p=await open(b,{userAgent:undefined});
 const d=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));S.set.oj='C';S.asrAgreed=1;__mic.voice(0);document.querySelectorAll('.ov').forEach(e=>e.remove());UI.navTo(1);await sl(200);
  const s=LA2.st('B01');FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels('B01');LA2.flow.toSetup('B01',2);document.querySelector('#fl_go').click();await sl(500);const go=document.querySelector('[onclick="V2.prepGo(1)"]');if(go)go.click();await sl(3500);return{on:G.on,asrMode:LA2MF.asrMode,why:LA2MF.last&&LA2MF.last.why,android:LA2MF.android}});
 T('M12 電腦、麥克風正常：維持原本做法（不改用辨識驅動）',d.on&&!d.asrMode&&d.why==='ok'&&!d.android,d);
 T('M13 沒有頁面錯誤',!p.errs.length,p.errs);
 await b.close();console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0)})();
