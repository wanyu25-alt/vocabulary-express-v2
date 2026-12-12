// 教師 2026-12-12：適性練習檢查第 1、2 項修正
//   1. 口語提示計時器：上一題按「跳過」、或離開後再開始，舊計時器不會提早在新題目念首音
//   2. 詞彙整合站（選圖後說）的干擾圖：不出現兩個都可能對的選項（上下位、互相包含、易混淆）
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async b=>{const c=await b.newContext({viewport:{width:1180,height:800}});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof S!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LA2AD!=='undefined'&&LM.map.size>=1000&&window.LA2QB&&LA2QB.ok,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__H=[];let tq=0;const a=ask;ask=function(){tq=Date.now();return a.apply(this,arguments)};const h=RE.hint;RE.hint=function(x){window.__H.push({x,i:G.i,s:(Date.now()-tq)/1000});return h.apply(this,arguments)}});return p};
const begin=(p,sid,k,ad)=>p.evaluate(async([sid,k,ad])=>{const sl=x=>new Promise(r=>setTimeout(r,x)),m=LA2.mem();m.adOn=ad?[sid]:[];m.adlv=ad||{};const s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(150);
 FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);LA2.go();await sl(600);
 for(const x of[1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}for(let i=0;i<40;i++){if(G.on&&RE.cur&&!G.lock)break;await sl(100)}window.__H=[];return G.on},[sid,k,ad]);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch(nm==='chromium'?{channel:'chromium'}:{});const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 /* 1a. 同一輪：第 1 題 6 秒按跳過，第 2 題要等滿 15 秒才念首音 */
 await begin(p,'B01',2);let r=await p.evaluate(async()=>{const sl=x=>new Promise(r=>setTimeout(r,x));await sl(6000);RE.skip();await sl(14000);const early=window.__H.slice();await sl(4000);return{early,all:window.__H.slice()}});
 t('F1 詞彙提取站 ★★：上一題按「跳過」，下一題不會提早念首音（14 秒內沒有提示，15 秒左右才念）',!r.early.length&&r.all.some(h=>h.x==='P3_voice'&&h.s>=14.5&&h.s<17),r);
 /* 1b. 跨輪：先開一輪等過首音，離開後馬上開始較難（20 秒），前 18 秒不能有提示 */
 await begin(p,'B01',2,{'B01.2':2});await p.waitForTimeout(24000);await begin(p,'B01',2,{'B01.2':3});
 r=await p.evaluate(async()=>{const sl=x=>new Promise(r=>setTimeout(r,x));await sl(17000);return window.__H.slice()});
 t('F2 離開後馬上再開始：上一輪的計時器不會在新題目提早觸發（較難 20 秒，前 17 秒沒有提示）',!r.length,r);
 /* 2. 詞彙整合站：全部詞彙、每一段都組一次題目，不能有易混淆的選項 */
 for(const k of[1,3]){await begin(p,'C01',k,{});r=await p.evaluate(([k])=>{const A=LA2A1,x=LA2.mem(),key='C01.'+k+':pick';x.adOn=['C01'];const f=FL.run.cfg.la2f,ws=S.cards.filter(c=>c.img&&c.lib&&!c.part&&(!f||f(c))),it0=G.q[G.i],o={n:0,bad:[],same:0,near:0,short:0};
   for(const t of[1,2,3]){x.adlv={};x.adlv[key]=t;for(const c of ws){G.q[G.i]={...c,_step:it0._step,_sub:it0._sub,_fw:0,_la2:it0._la2};G.cur=G.q[G.i];LA2AD.sync();const ps=FLR.ps,want=Math.max(2,Math.min(4,+ps.pkN||2)),r=PICK.build(c);o.n++;
    const ds=r.opts.filter(q=>!q.correct).map(q=>byId(q.cid));if(r.opts.length<want)o.short++;const all=[c,...ds];all.forEach((a,i)=>all.forEach((b2,j)=>{if(j>i&&A.clash(a,b2)&&o.bad.length<20)o.bad.push(c.text+'：'+a.text+'／'+b2.text)}));
    if(ps.pkDist==='near'){o.near++;if(ds.every(d=>A.near(c,d)>=3))o.same++}}}return o},[k]);
  t(`F3 詞彙整合站 ${'★'.repeat(k)}：三段全部詞彙都沒有兩個都可能對的選項、選項數量足夠`,r.n>2000&&!r.bad.length&&!r.short,r);
  t(`F4 詞彙整合站 ${'★'.repeat(k)}：「相似」那一段，至少 8 成題目的干擾圖全部同類`,r.near>0&&r.same/r.near>=.8,{same:r.same,near:r.near})}
 r=await p.evaluate(()=>{const x=LA2.mem();x.adOn=[];x.adlv={};const c=S.cards.find(z=>z.text==='爸爸'&&z.img);const o=[];for(let i=0;i<30;i++){G.q[G.i]={...G.q[G.i],...c};G.cur=G.q[G.i];LA2AD.sync();o.push(...PICK.build(c).opts.map(q=>byId(q.cid).text))}return[...new Set(o)]});
 t('F5 沒開適性練習的 ★★★（相似圖）：「爸爸」題不會出現「父母」「家人」',!r.includes('父母')&&!r.includes('家人')&&r.includes('爸爸'),r);
 t('F6 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
