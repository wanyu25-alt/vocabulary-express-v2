// 2026-12-03 教師：詞彙管理「複製」改成「隱藏／顯示」；隱藏的詞在練習中不出現
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const wait=p=>p.waitForFunction(()=>typeof LA2H!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});
const cards=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(2);await sl(300);sub='cards';tch();await sl(500);fl.q='叔叔';lst();await sl(200)});
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const c=await b.newContext({viewport:{width:1180,height:820}});await c.addInitScript({content:AS});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const t=(n,x,y)=>T(`[${nm}] ${n}`,x,y);
 await p.goto(BASE);await wait(p);await p.waitForTimeout(800);await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{}});
 await cards(p);let r=await p.evaluate(()=>{const cl=document.querySelector('#cl'),bs=[...cl.querySelectorAll('button')].map(b=>b.textContent.trim());return{bs,dup:/複製/.test(cl.innerText),n:document.querySelector('#hidn b').textContent}});
 t('H1 詞彙管理每張圖卡：編輯、隱藏、刪除（沒有「複製」）',!r.dup&&r.bs.includes('編輯')&&r.bs.some(x=>/隱藏/.test(x))&&r.bs.includes('刪除')&&r.n==='0',r);
 const ID='VOC0013';const before=await p.evaluate(id=>{UI.navTo(1);FL.mem().range='rec';return{inPool:pool().some(c=>c.id===id),n:S.cards.length}},ID);
 await cards(p);r=await p.evaluate(async id=>{const sl=t=>new Promise(r=>setTimeout(r,t));const b=[...document.querySelectorAll('#cl button')].find(x=>x.getAttribute('onclick')===`cardHide('${id}')`);b.click();await sl(300);
  const b2=[...document.querySelectorAll('#cl button')].find(x=>x.getAttribute('onclick')===`cardHide('${id}')`),card=b2.closest('.hid');return{txt:b2.textContent,tag:!!(card&&card.querySelector('.hidtag')),n:document.querySelector('#hidn b').textContent,still:!!byId(id),saved:!!S.hideCards[id]}},ID);
 t('H2 按「隱藏」：按鈕變「顯示」、圖卡變灰並標示「已隱藏」、圖卡沒有被刪除',/顯示/.test(r.txt)&&r.tag&&r.n==='1'&&r.still&&r.saved,r);if(SHOT)await p.screenshot({path:path.join(SHOT,'hide-cards.png')});
 await p.reload();await wait(p);await p.waitForTimeout(800);r=await p.evaluate(id=>({h:!!(S.hideCards&&S.hideCards[id]),card:!!byId(id)}),ID);t('H3 重新整理後仍然是隱藏（已存檔），內建詞彙重新同步也不會跑出來',r.h&&r.card,r);
 /* 練習中不出現 */
 r=await p.evaluate(async id=>{const sl=t=>new Promise(r=>setTimeout(r,t)),c=byId(id),o={};o.before=0;
  const begin=async(sid,k,mode)=>{document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(150);FL.mem().range='rec';FL.setW('all');UI.pick(mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);document.querySelector('#fl_go').click();await sl(600);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(300)};
  o.pool=pool().some(x=>x.id===id);o.la2=LA2.pool().some(x=>x.id===id);
  await begin('A01',1,'quiet');o.q1=G.q.some(x=>x.id===id);o.nq=G.q.length;
  await begin('A01',2,'quiet');o.q2=G.q.some(x=>x.id===id);
  /* 同類干擾選項：用和「叔叔」同類的「阿姨」出 ★★ 四選一很多次 */
  const t=byId('VOC0014');let seen=0;for(let i=0;i<40;i++){const d=LA2A1.pick(t,3,true);if(d.some(x=>x.id===id))seen++}o.dist=seen;
  let seen2=0;for(let i=0;i<30;i++){G.q[G.i]=t;ask();await sl(30);if(G.pk&&G.pk.opts.some(x=>x.cid===id))seen2++}o.opts=seen2;
  o.mt=LA2MT.all().some(([a,b])=>a.id===id||b.id===id);o.ph=LA2PH.all().some(x=>x.ids.includes(id));o.rev=VP.quickCands('quiet').some(x=>x.c.id===id);
  await begin('B01',1,'oral');o.qB=G.q.some(x=>x.id===id);return o},ID);
 t('H4 隱藏的詞不會出題：出題範圍、詞彙認識站 ★／★★（全部題目）、看圖說詞都沒有它',!r.pool&&!r.la2&&!r.q1&&!r.q2&&!r.qB&&r.nq>100,r);
 t('H5 也不會當成選項、連連看或短語圖卡、複習詞',r.dist===0&&r.opts===0&&!r.mt&&!r.ph&&!r.rev,r);
 await cards(p);r=await p.evaluate(async id=>{const sl=t=>new Promise(r=>setTimeout(r,t));[...document.querySelectorAll('#cl button')].find(x=>x.getAttribute('onclick')===`cardHide('${id}')`).click();await sl(300);
  const b=[...document.querySelectorAll('#cl button')].find(x=>x.getAttribute('onclick')===`cardHide('${id}')`);UI.navTo(1);FL.mem().range='rec';return{txt:b.textContent,inPool:pool().some(c=>c.id===id),n:Object.keys(S.hideCards).length}},ID);
 t('H6 再按「顯示」：恢復，練習時又會出現',/隱藏/.test(r.txt)&&r.inPool&&r.n===0,r);
 r=await p.evaluate(()=>{const n=S.cards.length;return{n}});t('H7 圖卡數量沒有變（隱藏不是刪除、也沒有多複製一張）',r.n===before.n,{r,before});
 t('H8 沒有頁面錯誤',!errs.length,errs.slice(0,3));await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
