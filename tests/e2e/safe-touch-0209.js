// 2026-12-09 教師：1. 後台「🛡 資料保護狀態」；2. Android 平板點答案不靈敏、長按跳出文字選單
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const t=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const UA='Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const open=async(b,o)=>{const c=await b.newContext(o);await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2SAFE!=='undefined'&&typeof LA2TOUCH!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.set.vf=true});return p};
const begin=(p,sid,k)=>p.evaluate(async([sid,k])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(1500);return G.on},[sid,k]);
const ready=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(!G.pk||G.lock);i++)await sl(100);for(let i=0;i<80&&ZQ.busy;i++)await sl(50);await sl(200);return !!G.pk});
const box=async(p,sel)=>{const r=await p.locator(sel).first().boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2}};
/* CDP 觸控：按下 hold 毫秒後放開；dx 是放開前手指移動的距離 */
const touch=async(cdp,pt,hold,dx=0)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pt.x,y:pt.y}]});
 if(dx){for(let k=1;k<=4;k++){await new Promise(r=>setTimeout(r,hold/5));await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pt.x+dx*k/4,y:pt.y}]})}}else await new Promise(r=>setTimeout(r,hold));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
(async()=>{const b=await chromium.launch();
 /* ---------- 一、後台資料保護狀態 ---------- */
 let p=await open(b,{viewport:{width:1180,height:820},acceptDownloads:true});
 let r=await p.evaluate(async()=>{S.lastFullBackupAt=Date.now()-9*864e5;UI.navTo(2);await new Promise(r=>setTimeout(r,300));P39.go("io");await new Promise(r=>setTimeout(r,600));const e=document.querySelector('#sfsec');
  return{has:!!e,txt:e?e.textContent:'',bad:e?[...e.querySelectorAll('.sfbad')].map(x=>x.textContent):[],p:(document.querySelector('#sf_p')||{}).textContent||'',first:e&&e.parentElement.firstElementChild===e||!!(e&&e.previousElementSibling&&/提醒/.test(e.previousElementSibling.textContent))}});
 t('S1 「📦 資料搬家與備份」最上方出現「資料保護狀態」',r.has&&r.first&&/資料保護狀態/.test(r.txt),r);
 t('S2 顯示瀏覽器、個案數、作答紀錄數、上次備份天數、持久保存狀態',/Google Chrome/.test(r.txt)&&/位個案/.test(r.txt)&&/筆作答紀錄/.test(r.txt)&&/9 天前/.test(r.txt)&&/已開啟|尚未開啟|無法查詢/.test(r.p),r);
 t('S3 超過 7 天沒有完整備份：出現提醒',r.bad.some(x=>/9 天/.test(x)),r.bad);
 t('S4 有「什麼情況資料會不見」說明（清除瀏覽資料、移除瀏覽器、還原卡）',/清除瀏覽資料/.test(r.txt)&&/移除/.test(r.txt)&&/還原卡/.test(r.txt),r.txt.slice(0,400));
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:90000}),p.click('#sfsec button.go')]);const fn=dl.suggestedFilename(),fp=await dl.path(),sz=fs.statSync(fp).size;
 await p.waitForTimeout(800);r=await p.evaluate(()=>({d:BK.days(),txt:document.querySelector('#sfsec').innerText,bad:[...document.querySelectorAll('#sfsec .sfbad')].length}));
 t('S5 按「立即完整備份」真的下載完整備份檔（.zip、有內容）',/完整備份_.*\.zip$/.test(fn)&&sz>1000,{fn,sz});
 t('S6 備份後：上次備份顯示「今天」、天數提醒消失',r.d===0&&/今天/.test(r.txt)&&!/天前/.test(r.txt),r);
 r=await p.evaluate(()=>{const e=document.createElement('div');document.body.appendChild(e);const ua=Object.getOwnPropertyDescriptor(Navigator.prototype,'userAgent');Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (iPhone) AppleWebKit Line/14.0',configurable:true});const x=LA2SAFE.panel();delete navigator.userAgent;return x});
 t('S7 在 LINE 裡面打開：提醒改用 Chrome 或 Safari',/LINE 內建瀏覽器/.test(r)&&/改用 Chrome 或 Safari/.test(r),r.slice(0,300));
 t('S8 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await p.context().close();
 /* ---------- 二、Android 平板（Chrome）觸控 ---------- */
 for(const vp of [{width:1280,height:800,n:'平板橫'},{width:800,height:1280,n:'平板直'}]){
  p=await open(b,{viewport:{width:vp.width,height:vp.height},userAgent:UA,isMobile:true,hasTouch:true,deviceScaleFactor:2});const cdp=await p.context().newCDPSession(p);const n=vp.n;
  let on=await begin(p,'A01',1);await ready(p);
  await p.evaluate(()=>{window.__ch=[];const _c=PICK.choose;PICK.choose=function(i){__ch.push({i,t:performance.now()});return _c.apply(this,arguments)}});
  r=await p.evaluate(()=>{const b=document.querySelector('#stu .pko'),cs=getComputedStyle(b),q=document.querySelector('#stu #word,#stu .pkq,#stu h2')||b;const ev=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});b.dispatchEvent(ev);
   const im=b.querySelector('img');return{us:cs.userSelect||cs.webkitUserSelect,co:cs.webkitTouchCallout||([...document.querySelectorAll('style')].some(x=>/#stu \*\{[^}]*-webkit-touch-callout:none/.test(x.textContent))?'none(css)':''),ta:cs.touchAction,ctx:ev.defaultPrevented,drag:im?getComputedStyle(im).webkitUserDrag:'none',qs:getComputedStyle(q).userSelect}});
  t(`T1 [${n}] 遊戲中答案按鈕不能選取文字、沒有長按選單、不會拖曳圖片`,on&&r.us==='none'&&/^none/.test(r.co)&&r.ta==='manipulation'&&r.ctx&&r.drag==='none'&&r.qs==='none',r);
  /* 按住 0.8 秒再放開（Android 會當成長按）：要算作答 */
  let pt=await box(p,'#stu .pko');let n0=await p.evaluate(()=>__ch.length);await touch(cdp,pt,800);await p.waitForTimeout(500);
  r=await p.evaluate(n0=>({n:__ch.length-n0,sel:String(getSelection()),tc:LA2TOUCH.n}),n0);t(`T2 [${n}] 按住答案 0.8 秒再放開：算作答一次、沒有選到文字`,r.n===1&&!r.sel,r);
  /* 一般快點：只算一次（不會被 pointerup＋click 算兩次） */
  await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(G.lock||!G.pk);i++)await sl(100)});await ready(p);
  pt=await box(p,'#stu .pko:not(.dis)');n0=await p.evaluate(()=>__ch.length);await touch(cdp,pt,60);await p.waitForTimeout(600);
  r=await p.evaluate(n0=>__ch.length-n0,n0);t(`T3 [${n}] 一般快點：只算一次`,r===1,r);
  /* v23.6.6 起答案按鈕一碰到就算：按下後手指滑開也已經算了，只算一次 */
  await ready(p);pt=await box(p,'#stu .pko:not(.dis)');n0=await p.evaluate(()=>__ch.length);await touch(cdp,pt,300,40);await p.waitForTimeout(500);
  r=await p.evaluate(n0=>__ch.length-n0,n0);t(`T4 [${n}] 按下後手指滑開：按下時已作答，只算一次`,r===1,r);
  /* CPU 降速 4 倍（模擬較慢的平板）：量「放開手指」到「程式收到作答」的時間 */
  await ready(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});const lat=[];
  for(let k=0;k<3;k++){await ready(p);pt=await box(p,'#stu .pko:not(.dis)');n0=await p.evaluate(()=>__ch.length);const t0=await p.evaluate(()=>performance.now());await touch(cdp,pt,60);await p.waitForTimeout(800);
   const x=await p.evaluate(([n0,t0])=>__ch.length>n0?Math.round(__ch[n0].t-t0):null,[n0,t0]);lat.push(x)}
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});console.log(`  [${n}] CPU 降速 4 倍時，按下到收到作答（毫秒，含 60ms 按住）：`,lat.join('、'));
  t(`T5 [${n}] CPU 降速 4 倍：每次都收到作答，而且在 300 毫秒內`,lat.every(x=>x!=null&&x<=360),lat);
  /* 連連看：長按也算 */
  on=await begin(p,'A02',2);await ready(p);
  r=await p.evaluate(()=>!!document.querySelector('#stu .mto'));
  if(r){pt=await box(p,'#stu .mto[data-s="L"]');await touch(cdp,pt,800);await p.waitForTimeout(400);r=await p.evaluate(()=>!!document.querySelector('#stu .mto[data-s="L"].sel'))}
  t(`T6 [${n}] 連連看按住 0.8 秒再放開：有選到`,on&&r,r);
  t(`T7 [${n}] 沒有頁面錯誤`,!p.errs.length,p.errs.slice(0,3));await p.context().close()}
 /* ---------- 三、電腦滑鼠不受影響 ---------- */
 p=await open(b,{viewport:{width:1180,height:820}});await begin(p,'A01',1);await ready(p);
 await p.evaluate(()=>{window.__ch=[];const _c=PICK.choose;PICK.choose=function(i){__ch.push(i);return _c.apply(this,arguments)}});await p.click('#stu .pko');await p.waitForTimeout(500);
 r=await p.evaluate(()=>({n:__ch.length,tc:LA2TOUCH.n}));t('M1 電腦滑鼠點答案：算一次，不經過觸控處理',r.n===1&&r.tc===0,r);await p.context().close();
 await b.close();console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
