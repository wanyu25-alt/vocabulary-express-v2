// 2026-12-10 教師：1. 所有裝置播預錄 AI 音檔（Android 沒有合成語音）；2. 依答題秒數決定重複次數；3. 觸控一碰就算；
//                  4. 口語題即時顯示「聽到：」；5. 大人按鈕放大 1.5 倍；6. 左下角全螢幕
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const t=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const UA='Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
/* Android 沒有中文合成語音：沒有任何語音、念了也沒有開始／結束 */
const NOTTS='try{const ss=window.speechSynthesis;Object.defineProperty(ss,"getVoices",{value:()=>[],configurable:true});Object.defineProperty(ss,"speak",{value:u=>{window.__ttsN=(window.__ttsN||0)+1},configurable:true})}catch(e){}';
const open=async(b,o,extra)=>{const c=await b.newContext(o);await c.addInitScript({content:AS+'\n'+(extra||'')});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2REP!=='undefined'&&typeof LA2HEARD!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000&&P32.map,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.set.vf=true});return p};
const begin=(p,sid,k,w=5)=>p.evaluate(async([sid,k,w])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 FL.mem().range='rec';FL.setW(w);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(1500);return G.on},[sid,k,w]);
(async()=>{const b=await chromium.launch();
 /* ---------- 一、Android 沒有合成語音：題目改播預錄音檔 ---------- */
 let p=await open(b,{viewport:{width:1280,height:800},userAgent:UA,isMobile:true,hasTouch:true},NOTTS);
 let on=await begin(p,'A01',1);let r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));await sl(1500);return{on:P32.on(),tts:__al.filter(x=>/voice\/tts\//.test(x.a)).map(x=>x.a).slice(0,3),word:G.cur.text,n:window.__ttsN||0}});
 t('A1 Android（沒有合成語音）：聽讀 1 ★ 題目播預錄音檔 voice/tts/',on&&r.on&&r.tts.length>0,r);
 on=await begin(p,'A02',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const a0=__al.length;await sl(300);for(let i=0;i<40&&!__al.slice(a0).some(x=>/voice\/tts\//.test(x.a));i++)await sl(100);return __al.slice(a0).map(x=>x.a).filter(a=>/tts/.test(a)).slice(0,2)});
 t('A2 語意選擇的問句也播預錄音檔',on&&r.length>0,r);
 r=await p.evaluate(()=>{const T=new Set();LA2PH._all=null;LA2PH.all().forEach(x=>T.add(x.say));S.cards.filter(c=>c.lib).forEach(c=>{T.add(c.text);try{const q=CLZ.q(c);if(q)T.add(q)}catch(e){}});return[...T].filter(x=>x&&!P32.has(x)).slice(0,10)});
 t('A3 所有詞彙、短語、問句都有預錄音檔（缺 0 段）',r.length===0,r);
 t('A4 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await p.context().close();
 /* ---------- 二、依答題秒數重複 ---------- */
 p=await open(b,{viewport:{width:1180,height:820}});
 on=await begin(p,'A01',1,5);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const plan=[500,4000,8000,12000,'wrong'],seen=[],first=[];let guard=0;
  while(G.on&&G.done<G.n&&guard++<40){for(let i=0;i<80&&G.on&&(!G.pk||G.lock);i++)await sl(100);if(!G.on||G.done>=G.n)break;for(let i=0;i<60&&ZQ.busy;i++)await sl(50);await sl(100);
   const c=G.cur,rep=LA2REP.isRep(c);seen.push(c.id);if(!rep)first.push(c.id);const j=first.indexOf(c.id),ms=rep?3000:plan[j];
   if(ms==='wrong'){PICK.choose(G.pk.opts.findIndex(o=>!o.correct));await sl(300);LA2PZ.base=Date.now()-500}else LA2PZ.base=Date.now()-ms;
   const i0=G.i;PICK.choose(G.pk.opts.findIndex(o=>o.correct));for(let i=0;i<60&&G.on&&G.i===i0&&G.done<G.n;i++)await sl(100)}
  const cnt=first.map(id=>seen.filter(x=>x===id).length),adj=seen.filter((x,i)=>i&&seen[i-1]===x&&seen.slice(i).some(y=>y!==x)).length;   /* 後面還有別的詞卻連著出 */
  const reps=S.recs.slice(-seen.length).map(x=>x.ext&&x.ext.rep);return{cnt,adj,n:seen.length,first:first.length,reps:reps.slice(0,6)}});
 t('R1 v23.19.0 按鈕題：答對不論秒數都不重複；先答錯也只能再出 1 次，5 題一輪上限 0 → 各詞都只出 1 次',on&&JSON.stringify(r.cnt)==='[1,1,1,1,1]',r);
 t('R2 新詞數仍是 5 個；還有別的詞可以穿插時，同一個詞不連著出',r.first===5&&!r.adj,r);
 t('R3 作答紀錄有 ext.rep（排了幾次、上限、超過上限 over）',r.reps.some(x=>x&&x.plan===0&&x.cap===0&&x.over===1),r.reps);
 on=await begin(p,'A01',1,5);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const seen=[];let guard=0,first=null;
  while(G.on&&G.done<G.n&&guard++<30){for(let i=0;i<80&&G.on&&(!G.pk||G.lock);i++)await sl(100);if(!G.on||G.done>=G.n)break;for(let i=0;i<60&&ZQ.busy;i++)await sl(50);await sl(100);
   const c=G.cur,rep=LA2REP.isRep(c);seen.push(c.id+(rep?'*':''));if(first==null)first=c.id;LA2PZ.base=Date.now()-(c.id===first&&!rep?12000:500);
   const i0=G.i;PICK.choose(G.pk.opts.findIndex(o=>o.correct));for(let i=0;i<60&&G.on&&G.i===i0&&G.done<G.n;i++)await sl(100)}
  return{seen,firstN:seen.filter(x=>x.startsWith(first)).length}});
 t('R4 v23.19.0 答對（12 秒才答對也一樣）不重複',on&&r.firstN===1,r);
 /* 口語題：老師在 3 秒後按「正確說出」→ 再出 1 次；1 秒內開口說對 → 不重複 */
 on=await begin(p,'B01',2,5);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const wait=async()=>{for(let i=0;i<80&&(G.lock||!G.cur);i++)await sl(100);await sl(Math.max(0,700-(Date.now()-G.t0)));for(let i=0;i<80&&(LA2PZ.playing()||G.lock||Date.now()<ASR.skipUntil||Date.now()<(ASR.lockUntil||0)||!__srCur());i++)await sl(50)};
  await wait();const n0=G.n,id0=G.cur.id;await sl(3000);SK.mark('correct');await sl(1500);const n1=G.n,q1=G.q.filter(c=>c.id===id0).length;
  await wait();__mic.voice(.3);await sl(400);__say(G.cur.text);await sl(200);__mic.voice(0);await sl(1800);const n2=G.n;return{n0,n1,n2,q1,rep:(S.recs.at(-1).ext||{}).rep}});
 t('R5 v23.18.0 口語題：說對不重複（3 秒後大人按「正確說出」、1 秒內開口說對都不重複）',on&&r.n1===r.n0&&r.n2===r.n1,r);
 t('R6 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await p.context().close();
 /* ---------- 三、觸控一碰就算；四、即時字幕；五、按鈕放大；六、全螢幕 ---------- */
 p=await open(b,{viewport:{width:1280,height:800},userAgent:UA,isMobile:true,hasTouch:true,deviceScaleFactor:2});const cdp=await p.context().newCDPSession(p);
 on=await begin(p,'A01',1);await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(!G.pk||G.lock);i++)await sl(100);for(let i=0;i<80&&ZQ.busy;i++)await sl(50);window.__ch=[];const _c=PICK.choose;PICK.choose=function(i){__ch.push(i);return _c.apply(this,arguments)}});
 let bx=await p.locator('#stu .pko').first().boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bx.x+bx.width/2,y:bx.y+bx.height/2}]});await p.waitForTimeout(200);
 const n1=await p.evaluate(()=>__ch.length);await p.waitForTimeout(600);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(500);const n2=await p.evaluate(()=>__ch.length);
 t('T1 Android：手指一碰到答案就作答（還沒放開），放開後不會再算一次',n1===1&&n2===1,{n1,n2});
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(!G.pk||G.lock);i++)await sl(100);const b=[...document.querySelectorAll('#bot .btn')].find(x=>x.offsetParent&&!/上一步/.test(x.textContent));if(!b)return null;window.__bc=0;b.addEventListener('click',()=>__bc++,true);const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,t:b.textContent.trim()}});
 if(r){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y}]});await p.waitForTimeout(200);const a=await p.evaluate(()=>__bc);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(300);const c=await p.evaluate(()=>__bc);r.a=a;r.c=c}
 t('T2 下方大人按鈕：按下還不算，放開才算一次',r&&r.a===0&&r.c===1,r);
 on=await begin(p,'B01',2);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(G.lock||!G.cur);i++)await sl(100);await sl(800);for(let i=0;i<80&&(LA2PZ.playing()||G.lock||Date.now()<ASR.skipUntil||Date.now()<(ASR.lockUntil||0)||!__srCur());i++)await sl(50);
  const h=()=>{const e=document.getElementById('la2heard');return e?{t:e.textContent,off:e.classList.contains('off')}:null};__say('蘋',false);await sl(120);const a=h();__say('蘋果樹下',false);await sl(120);const b=h();
  ASR.skipUntil=Date.now()+3000;__say('哈哈哈',false);await sl(120);const c=h();
  const bs=[...document.querySelectorAll('#bot #asrb,#spadult .btn,#bot #p46b')].filter(x=>x.offsetParent).map(x=>[x.textContent.trim().slice(0,6),Math.round(x.getBoundingClientRect().height)]);return{a,b,c,bs}});
 t('H1 口語題即時顯示「聽到：」：中間結果「蘋」→「蘋果樹下」',on&&r.a&&/聽到：蘋/.test(r.a.t)&&!r.a.off&&r.b&&/蘋果樹下/.test(r.b.t),r);
 t('H2 題目念的時候聽到的字：灰色並標「不算」',r.c&&r.c.off&&/不算/.test(r.c.t),r.c);
 t('B1 口語題下方大人按鈕放大（「正確說出」在畫面上，每個按鈕高度 ≥ 52 像素）',r.bs.some(x=>/正確說出/.test(x[0]))&&r.bs.every(x=>x[1]>=52),r.bs);
 r=await p.evaluate(()=>{const b=document.getElementById('la2fs');if(!b)return null;const x=b.getBoundingClientRect();return{t:b.textContent,l:Math.round(x.left),b:Math.round(innerHeight-x.bottom)}});
 t('F1 左下角有「⛶ 全螢幕」按鈕',r&&/全螢幕/.test(r.t)&&r.l<=20&&r.b<=20,r);
 await p.click('#la2fs');await p.waitForTimeout(500);r=await p.evaluate(()=>({fs:!!document.fullscreenElement,t:document.getElementById('la2fs').textContent}));
 t('F2 按下進入全螢幕，按鈕變成「退出全螢幕」',r.fs&&/退出/.test(r.t),r);
 await p.click('#la2fs');await p.waitForTimeout(500);r=await p.evaluate(()=>!!document.fullscreenElement);t('F3 再按一次退出全螢幕',r===false,r);
 t('T9 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await p.context().close();
 await b.close();console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
