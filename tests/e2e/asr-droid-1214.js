// Android 口語題：聲波會動、但語音辨識聽不到（教師 2026-12-14）→ 語音辨識優先；畫面顯示辨識狀態；相近的音自動過關
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,900))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const AND='Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1280,height:800},hasTouch:true,userAgent:AND,...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2MF!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.set.vf=true;S.set.oj='A';S.asrAgreed=1;S.asrDecl=0;__mic.voice(.3)});return p};
/* 開始 B01 ★（引導說詞），等到可以說話 */
const begin=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 const s=LA2.st('B01');FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels('B01');LA2.flow.toSetup('B01',1);document.querySelector('#fl_go').click();await sl(500);const go=document.querySelector('[onclick="V2.prepGo(1)"]');if(go)go.click();
 for(let i=0;i<100&&!(G.on&&S.set.mode==='speak'&&__srCur());i++)await sl(100);
 for(let i=0;i<160&&(LA2PZ.playing()||G.lock||Date.now()<ASR.skipUntil||!__srCur()||MV.busy());i++)await sl(50);await sl(800);
 return{on:G.on,mode:S.set.mode,mic:!!MIC.st,asrMode:LA2MF.asrMode,sr:!!__srCur(),heard:(document.querySelector('#la2heard')||{}).textContent||'',wst:(document.querySelector('#wst')||{}).textContent||''}});
(async()=>{const b=await chromium.launch({channel:'chromium'});let p=await open(b);
 let r=await begin(p);
 T('D1 Android：練習中不開網頁自己的麥克風，語音辨識在聽，聲波改由語音辨識驅動',r.on&&r.mode==='speak'&&!r.mic&&r.asrMode&&r.sr,r);
 T('D2 還沒說話時，畫面寫「語音辨識在聽」；聲波區不是「麥克風準備中」',/語音辨識在聽/.test(r.heard)&&!/準備中/.test(r.wst),r);
 const z=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={note:(document.querySelector('#mnote')||{}).textContent||'',sr0:!!__srCur()};
  let fin=0;ZQ.play([{tts:'這是什麼'}],{end:()=>{fin=1}});await sl(150);o.sr1=!!__srCur();o.busy=MV.busy();for(let i=0;i<100&&!fin;i++)await sl(50);
  for(let i=0;i<80&&!__srCur();i++)await sl(50);o.sr2=!!__srCur();return o});
 T('D2b 不顯示「點一下啟用麥克風」',!/啟用麥克風/.test(z.note),z);
 T('D2c 網站自己說話時先停掉語音辨識（Android 才聽得到題目），說完再開始聽',z.sr0&&!z.sr1&&z.sr2,z);
 const y=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<100&&(G.lock||MV.busy()||!__srCur());i++)await sl(50);const o={};const n=S.recs.length,i0=G.i,d0=window.__dur;window.__dur=2500;
  ZQ.play([{tts:'這是什麼？請說出圖片中的詞語。請說出圖片中的詞語。請說出圖片中的詞語。'}]);await sl(150);o.sr1=!!__srCur();await sl(1200);o.sr2=!!__srCur();o.busy=MV.busy();
  for(let i=0;i<120&&(MV.busy()||!__srCur()||Date.now()<ASR.skipUntil+100);i++)await sl(50);o.sr3=!!__srCur();__say(G.cur.text);for(let i=0;i<60&&G.i===i0;i++)await sl(50);o.ok=S.recs.slice(n).filter(x=>x.outcome==='correct').length;window.__dur=d0;return o});
 T('D2d 題目念的時候不聽（v23.18.0 聽和說分開），念完才開始聽，說對過關',!y.sr1&&!y.sr2&&y.busy&&y.sr3&&y.ok===1,y);
 const g=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),H=()=>Math.max(...[...document.querySelectorAll('#wave i')].map(e=>parseFloat(e.style.height)||0));
  for(let i=0;i<200&&(G.lock||MV.busy()||!__srCur()||Date.now()<ASR.skipUntil+100);i++)await sl(50);await sl(200);const o={h0:H()};__srEv('speechstart');await sl(150);o.h1=H();
  for(let i=0;i<100&&(Date.now()<ASR.skipUntil+100||MV.busy()||!MV.gate());i++)await sl(30);const n=S.recs.length,i0=G.i;o.w=G.cur.text;{const t=performance.now();o.g={busy:MV.busy(),zq:ZQ.busy,am:!!AM.cur,sp:SP.speaking,mus:MV.musicOn(),deaf:Math.round((MIC.deafUntil||0)-t),q:Math.round(MV.quietUntil-t),hq:Math.round(MV.holdQuiet-t),sfx:Math.round(MV.sfxAt+650-t),skip:ASR.skipUntil-Date.now(),lock:G.lock,pz:LA2PZ.playing()}}__say(G.cur.text,false);await sl(200);o.heard=(document.querySelector('#la2heard')||{}).textContent||'';__say(G.cur.text);for(let i=0;i<60&&G.i===i0;i++)await sl(50);
  o.ok=S.recs.slice(n).filter(x=>x.outcome==='correct').length;o.mic=!!MIC.st;return o});
 T('D3 開口時聲波會跳動',g.h1>g.h0+20,g);
 T('D4 說出來的字顯示在畫面上（🎧 聽到：），說對就自動答對',/聽到/.test(g.heard)&&g.heard.includes(g.w)&&g.ok===1&&!g.mic,g);
 /* 相近的音 */
 const s=await p.evaluate(()=>{const c0=G.cur,o={};const J=(w,a)=>{const c=S.cards.find(x=>x.text===w);if(!c)return 'no card '+w;G.cur=c;const m=MV.judge([a]);return m?(m.by||'near'):null};
  o.sz=J('獅子','司子');o.zh=J('桌子','左子');o.ng=J('蜻蜓','親停');o.nl=J('牛奶','流奶');o.fh=J('飛機','灰機');o.tone=J('獅子','柿子');o.diff=J('桌子','杯子');o.part=J('蜻蜓','蜻');G.cur=c0;return o});
 T('D5 相近的音自動過關：ㄕ／ㄙ、ㄓ／ㄗ、ㄥ／ㄣ、ㄋ／ㄌ、ㄈ／ㄏ',s.sz==='similar'&&s.zh==='similar'&&s.ng==='similar'&&s.nl==='similar'&&s.fh==='similar',s);
 T('D6 只差聲調照舊過關；有一個字完全不同、只說一半，仍是「很接近，再說一次」',s.tone==='tone'&&s.diff!=='similar'&&s.diff!=='tone'&&s.part!=='similar',s);
 /* 語音辨識被拒絕 → 改回網頁麥克風 */
 const f=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&(G.lock||!__srCur());i++)await sl(100);__srErr('not-allowed');await sl(1500);
  return{mic:!!MIC.st,asrMode:LA2MF.asrMode,heard:(LA2HEARD.stat()||[]).join(' ')}});
 T('D7 語音辨識不能用：自動改回網頁麥克風（聲波照常），畫面寫出原因',f.mic&&!f.asrMode&&/權限|不允許|停止/.test(f.heard),f);
 /* 之前選了不使用語音辨識 */
 await p.evaluate(()=>{S.asrDecl=1;S.asrAgreed=0});r=await begin(p);
 const e=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={t:(document.querySelector('#la2heard')||{}).textContent||'',mic:!!MIC.st};const bt=document.querySelector('#la2heard button');o.btn=!!bt;if(bt)bt.click();await sl(800);o.sr=!!__srCur();o.dec=S.asrDecl;o.mic2=!!MIC.st;return o});
 T('D8 之前選了不使用語音辨識：畫面寫明並有「開啟語音辨識」按鈕，按了就開始聽',/沒有開啟/.test(e.t)&&e.btn&&e.sr&&!e.dec&&!e.mic2,e);
 T('D9 沒有頁面錯誤',!p.errs.length,p.errs);await p.evaluate(()=>{try{G.on=false;FL.end()}catch(e){}});await p.context().close();
 /* 電腦：維持原本（網頁麥克風＋語音辨識同時） */
 p=await open(b,{userAgent:undefined});r=await begin(p);
 T('D10 電腦：不改變，網頁麥克風照常開著，語音辨識也在聽',r.on&&r.mic&&!r.asrMode&&r.sr,r);
 T('D11 沒有頁面錯誤',!p.errs.length,p.errs);
 await b.close();console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0)})();
