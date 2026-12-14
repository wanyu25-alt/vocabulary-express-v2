// 各裝置是否一樣（教師 2026-12-14）：Mac Chrome、Mac Safari、iPad、iPhone、Android 平板、Android 手機
// 每一站每一層級開第一題：截圖、記下播了哪些聲音（錄音檔或裝置合成語音）、畫面上的字，再比較各裝置有沒有不同。
// 輸出：OUT（預設 ~/Downloads/裝置比較）裡的截圖與 result.json。這是模擬（真的聲音、麥克風要在真機確認）。
const {chromium,webkit,devices}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';
const OUT=process.env.OUT||path.join(os.homedir(),'Downloads','裝置比較');fs.mkdirSync(OUT,{recursive:true});
const SEED="(()=>{let a=12345;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();";/* 各裝置出一樣的詞（固定亂數） */
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=SEED+'\n'+rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const AND_TAB='Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const MAC_SAF='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const PROF=[
 {k:'mac-chrome',n:'Mac Chrome',eng:chromium,o:{viewport:{width:1440,height:900}}},
 {k:'mac-safari',n:'Mac Safari',eng:webkit,o:{viewport:{width:1440,height:900},userAgent:MAC_SAF}},
 {k:'ipad',n:'iPad（橫）',eng:webkit,o:{...devices['iPad Pro 11 landscape']}},
 {k:'iphone',n:'iPhone（橫）',eng:webkit,o:{...devices['iPhone 14 landscape']}},
 {k:'android-tab',n:'Android 平板',eng:chromium,o:{viewport:{width:1280,height:800},userAgent:AND_TAB,hasTouch:true,isMobile:true,deviceScaleFactor:2}},
 {k:'android-phone',n:'Android 手機（橫）',eng:chromium,o:{...devices['Pixel 7 landscape']}}];
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean);
(async()=>{const res={};let levels=null;
 for(const P of PROF){if(ONLY.length&&!ONLY.includes(P.k))continue;
  const b=await P.eng.launch(P.eng===chromium?{channel:'chromium'}:{});const c=await b.newContext({...P.o});await c.addInitScript({content:AS});
  /* 測試用的 WebKit 不能解 m4a 錄音檔（真的 Safari、iPad、iPhone 可以）：不理會這個「格式不支援」的錯誤，否則會誤以為要改用裝置合成語音 */
  if(P.eng===webkit)await c.addInitScript({content:"(()=>{const D=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'onerror')||Object.getOwnPropertyDescriptor(HTMLElement.prototype,'onerror');Object.defineProperty(HTMLMediaElement.prototype,'onerror',{configurable:true,get(){return this.__oe||null},set(f){this.__oe=f}});const ae=HTMLMediaElement.prototype.addEventListener;HTMLMediaElement.prototype.addEventListener=function(t,f,o){if(t==='error')return;return ae.call(this,t,f,o)}})();"});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE);await p.waitForFunction(()=>typeof LA2!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:90000});await p.waitForTimeout(800);
  await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.asrAgreed=1;S.asrDecl=0;__mic.voice(0)});
  levels=levels||await p.evaluate(()=>{const o=[];LA2.C.stations.forEach(s=>s.levels.forEach(l=>{if(LA2.built(l)&&LA2.enabled(s,l))o.push({sid:s.id,lv:l.star,n:s.n.replace(/^\d｜/,'')+' '+'★'.repeat(l.star)+' '+l.n})}));return o});
  res[P.k]={n:P.n,ua:await p.evaluate(()=>navigator.userAgent),ios:await p.evaluate(()=>P29.ios),android:await p.evaluate(()=>!!(window.LA2MF&&LA2MF.android)),lv:{}};
  const LV=(process.env.LV||'').split(',').filter(Boolean);
  for(const L of levels){if(LV.length&&!LV.includes(L.sid+'.'+L.lv))continue;const a0=await p.evaluate(()=>{let a=777;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};return __al.length});
   const st=await p.evaluate(async([sid,lv])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{if(G.on){G.on=false;FL.end()}}catch(e){}try{leave()}catch(e){}UI.navTo(1);await sl(200);
    const m=FL.mem();m.range='pick';m.dim='theme';m.sel=m.sel||{};m.sel.theme=MAT.dims().theme.map(x=>x.id);m.cat='all';FL.setW(5);
    const s=LA2.st(sid);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,lv);await sl(250);const go=document.querySelector('#fl_go');if(!go||go.disabled)return{ok:false,why:'無法開始：'+((document.querySelector('#fl_sum')||{}).innerText||'')};go.click();await sl(500);
    for(const x of[1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(500);break}}
    for(let i=0;i<100&&!(G.on&&G.cur);i++)await sl(100);
    /* 等第一題的聲音念完 */
    for(let i=0;i<40&&!(ZQ.busy||AM.cur||SP.speaking);i++)await sl(50);for(let i=0;i<120&&(ZQ.busy||AM.cur||SP.speaking);i++)await sl(50);await sl(600);
    return{ok:!!G.on,mode:S.set.mode,word:G.cur&&G.cur.text}},[L.sid,L.lv]);
   const f=`${P.k}__${L.sid}-${L.lv}.png`;try{await p.screenshot({path:path.join(OUT,f)})}catch(e){}
   const info=await p.evaluate(a0=>{const al=__al.slice(a0).map(x=>x.a?('檔:'+String(x.a).replace(/^.*\/voice\//,'voice/').replace(/\?.*$/,'')):('合成:'+x.tts));
    const mid=document.querySelector('#mid')||document.body,txt=(mid.innerText||'').replace(/\s+/g,' ').trim().slice(0,300);
    return{al,tts:al.filter(x=>x.startsWith('合成:')&&x.length>3).length,txt,iosTxt:!!document.querySelector('#iosTxt'),clzt:!!document.querySelector('#clzt'),pkTxt:!!(G.pk&&G.pk.txt),heard:(document.querySelector('#la2heard')||{}).innerText||'',wst:(document.querySelector('#wst')||{}).innerText||'',
     mic:!!MIC.st,sr:!!(window.__srCur&&__srCur()),mnote:(document.querySelector('#mnote')||{}).innerText||'',over:document.documentElement.scrollWidth>innerWidth+2}},a0);
   res[P.k].lv[L.sid+'.'+L.lv]={...L,...st,...info,shot:f};
   if(process.env.PROBE)res[P.k].lv[L.sid+'.'+L.lv].probe=await p.evaluate(()=>{const o=[];const w=(e,d)=>{if(d>7)return;const r=e.getBoundingClientRect();if(r.width&&r.height&&getComputedStyle(e).display!=='none')o.push('  '.repeat(d)+e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):'')+' '+[r.x,r.y,r.width,r.height].map(Math.round).join(',')+' '+((e.children.length?'':e.innerText||'').slice(0,20)));[...e.children].forEach(c=>w(c,d+1))};w(document.querySelector('#app')||document.body,0);return o.join('\n')});
   process.stdout.write('.')}
  res[P.k].errs=errs;await b.close();console.log(' '+P.k+' done')}
 fs.writeFileSync(path.join(OUT,'result.json'),JSON.stringify({levels,res},null,1));console.log('寫入',OUT)})();
