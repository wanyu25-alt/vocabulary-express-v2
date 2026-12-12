// 2026-12-12 教師：學習分析「詞彙熟悉度卡」（一詞一卡、聽說打三角形、熟悉度分類、下載）。只用測試瀏覽器裡的假紀錄。
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
/* 假紀錄：[站, 題型, 詞彙ID, 次數, 獨立次數, 其他] */
const SEED=[
 ['A01','pick','VOC0001',5,5],['A01','readPic','VOC0001',3,3],['B01','name','VOC0001',4,4],['A03','typePic','VOC0001',5,4],   /* 聽 8/8、說 4/4、打 4/5 → 全部熟悉 */
 ['A01','pick','VOC0002',5,4],['B01','name','VOC0002',5,1],                                                                /* 聽 80% 熟悉、說 20% 陌生 → 部分熟悉；不練打＝未練習 */
 ['A01','pick','VOC0003',4,1],['A03','typeWord','VOC0003',2,0],                                                           /* 全部陌生 → 陌生 */
 ['C01','pickSay','VOC0004',3,3,'twostep'],                                                                                /* 選圖算聽；說是仿說，不列入 */
 ['A02','match','VOC0005',3,3],['B03','phrase','VOC0006',3,3],                                                            /* 連連看、短語不列入 */
 ['A01','pick','VOC0007',4,4,'skip']];                                                                                     /* 略過、技術問題不算 */
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1180,height:820},acceptDownloads:true,...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2WC!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LIB!=='undefined'&&LIB.base,null,{timeout:60000});await p.waitForTimeout(600);
 await p.evaluate(seed=>{window.confirm=()=>true;window.alert=()=>{};S.recs=[];let t=Date.now()-1e6;const add=(st,act,id,ok,ind,o)=>S.recs.push({id:'T'+S.recs.length,itemId:id,itemText:byId(id).text,outcome:ok,independent:ind,ts:t++,ext:{la2:{st,act,level:1,...o}}});
  for(const [st,act,id,n,I,x] of seed){for(let i=0;i<n;i++){if(x==='twostep'){add(st,act,id,'correct',i<I,{step:1,of:2});add(st,act,id,'correct',false,{step:2,of:2,heard:true})}else add(st,act,id,i<I?'correct':(i%2?'wrong':'correct'),i<I,{step:1,of:1})}
   if(x==='skip'){add(st,act,id,'skipped',false,{step:1,of:1});add(st,act,id,'tech',false,{step:1,of:1})}}},SEED);return p};
const goWC=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));UI.navTo(4);await sl(300);PAR.ui.sec='wc';home();await sl(600);const tabs=[...document.querySelectorAll('button')].map(b=>b.textContent.trim());
 return{sec:!!document.querySelector('#wcsec'),tabs:tabs.filter(x=>/熟悉度|學習成果/.test(x))}});
const cards=p=>p.evaluate(()=>[...document.querySelectorAll('#wcsec .wc')].map(c=>({id:c.dataset.id,lv:c.dataset.lv,f:c.querySelector('.wcf').innerText,b:c.querySelector('.wcb').innerText})));
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch(nm==='chromium'?{channel:'chromium'}:{});const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 const w=await p.evaluate(ids=>Object.fromEntries(ids.map(i=>[i,{t:byId(i).text,z:byId(i).zy}])),['VOC0001','VOC0002','VOC0003','VOC0004','VOC0005','VOC0006','VOC0007']);
 const g=await goWC(p);t('W1 學習分析有「詞彙熟悉度卡」分頁，舊的「各站詞彙熟悉度」也還在',g.sec&&g.tabs.includes('詞彙熟悉度卡')&&g.tabs.includes('各站詞彙熟悉度'),g);
 let C=await cards(p);const by=id=>C.find(c=>c.id===id)||{};
 t('W2 同一個詞不同站合併成一張卡（不重複）',C.filter(c=>c.id==='VOC0001').length===1,C.map(c=>c.id));
 t('W3 正面只有詞語和注音',by('VOC0001').f.includes(w.VOC0001.t)&&by('VOC0001').f.includes(w.VOC0001.z)&&!/熟悉|%/.test(by('VOC0001').f),by('VOC0001').f);
 t('W4 全部能力熟悉 → 熟悉；背面列出聽 8／8、說 4／4、打 4／5',by('VOC0001').lv==='fa'&&/8／8/.test(by('VOC0001').b)&&/4／4/.test(by('VOC0001').b)&&/4／5/.test(by('VOC0001').b),by('VOC0001'));
 t('W5 聽熟悉、說陌生 → 部分熟悉；沒練過的「打」顯示未練習',by('VOC0002').lv==='mid'&&/未練習/.test(by('VOC0002').b),by('VOC0002'));
 t('W6 練過的全部陌生 → 陌生',by('VOC0003').lv==='weak',by('VOC0003'));
 t('W7 詞彙整合站：選圖算「聽」；剛聽過才說是仿說，另外列次數、不列入',by('VOC0004').lv==='fa'&&/仿說）3 次/.test(by('VOC0004').b)&&/說\s*未練習/.test(by('VOC0004').b),by('VOC0004'));
 t('W8 連連看、短語不列入',!by('VOC0005').id&&!by('VOC0006').id,C.map(c=>c.id));
 t('W9 略過、技術問題不算作答（4／4）',/4／4/.test(by('VOC0007').b)&&!/6/.test(by('VOC0007').b.replace(/[^0-9／]/g,'')),by('VOC0007').b);
 const tri=await p.evaluate(()=>{const s=document.querySelector('#wcsec .wc[data-id="VOC0001"] svg.wctri');return s?{poly:s.querySelectorAll('polygon').length,lab:[...s.querySelectorAll('text')].map(x=>x.textContent)}:null});
 t('W10 背面是三角形圖：三個角「聽、說、打」，有格線和學生的三角形',tri&&tri.poly===5&&['聽','說','打'].every(x=>tri.lab.includes(x)),tri);
 t('W11 預設排序：陌生的在前',C[0].lv==='weak'&&C[C.length-1].lv==='fa',C.map(c=>c.lv));
 const fl=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const c=document.querySelector('#wcsec .wc');c.click();await sl(600);const a=c.classList.contains('on'),r=c.querySelector('.wcin').getBoundingClientRect();
  c.click();await sl(100);const b2=c.classList.contains('on');LA2WC.flipAll(true);await sl(50);const all=[...document.querySelectorAll('#wcsec .wc')].every(x=>x.classList.contains('on'));LA2WC.flipAll(false);return{a,b2,all,h:r.height}});
 t('W12 點卡片翻面、再點翻回；「全部看背面」可以全部翻',fl.a&&!fl.b2&&fl.all,fl);
 if(SHOT){await p.evaluate(()=>{document.querySelector('#wcsec').scrollIntoView();LA2WC.flipAll(false);const c=document.querySelectorAll('#wcsec .wc');[1,3].forEach(i=>c[i]&&c[i].classList.add('on'))});await p.waitForTimeout(700);await p.screenshot({path:path.join(SHOT,'wc-'+nm+'.png')})}
 const flt=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const o={};LA2WC.set('lv','weak');await sl(50);o.weak=[...document.querySelectorAll('#wcsec .wc')].map(c=>c.dataset.lv);
  LA2WC.set('lv','all');const q=document.querySelector('#wcq');q.focus();q.value=byId('VOC0002').text;q.dispatchEvent(new Event('input'));await sl(50);o.q=[...document.querySelectorAll('#wcsec .wc')].map(c=>c.dataset.id);o.focus=document.activeElement===q;
  q.value='';q.dispatchEvent(new Event('input'));o.btn=[...document.querySelectorAll('#wcsec .wcbar button[data-lv]')].map(b=>b.textContent);return o});
 t('W13 依分類篩選、搜尋詞語（打字時不跳掉）；按鈕顯示各類數量',flt.weak.length===1&&flt.weak[0]==='weak'&&flt.q.length===1&&flt.q[0]==='VOC0002'&&flt.focus&&flt.btn.join()==='全部（5）,熟悉（3）,部分熟悉（1）,陌生（1）',flt);
 /* 下載可列印的詞彙卡 */
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.evaluate(()=>[...document.querySelectorAll('#wcsec button')].find(b=>/下載詞彙卡/.test(b.textContent)).click())]);
 const html=fs.readFileSync(await dl.path(),'utf8');const pages=(html.match(/class="pg"/g)||[]).length;
 t('W14 下載詞彙卡：HTML，有雙面列印（正面一頁、背面一頁）和並排兩種排法',/\.html$/.test(dl.suggestedFilename())&&/詞彙熟悉度卡/.test(dl.suggestedFilename())&&pages===2&&/雙面列印/.test(html)&&/正反面並排/.test(html),{f:dl.suggestedFilename(),pages});
 t('W15 下載檔內有每個詞的詞語、注音、三角形圖、分類',Object.entries(w).filter(([k])=>!['VOC0005','VOC0006'].includes(k)).every(([,v])=>html.includes(v.t)&&html.includes(v.z))&&(html.match(/class="wctri"/g)||[]).length===10&&/部分熟悉/.test(html),null);
 const mir=await p.evaluate(h=>{const d=new DOMParser().parseFromString(h,'text/html'),pg=d.querySelectorAll('.dup .pg');const f=[...pg[0].querySelectorAll('.cd')].map(c=>c.classList.contains('e')?'':c.querySelector('.w').textContent),bk=[...pg[1].querySelectorAll('.cd')].map(c=>c.classList.contains('e')?'':c.querySelector('.bh b').textContent);return{f,bk}},html);
 t('W16 背面每一排左右相反（雙面列印時對齊正面）',JSON.stringify(mir.bk.slice(0,3))===JSON.stringify(mir.f.slice(0,3).reverse())&&JSON.stringify(mir.bk.slice(3,6))===JSON.stringify(mir.f.slice(3,6).reverse()),mir);
 if(SHOT){const q=await b.newPage({viewport:{width:820,height:1100}});await q.setContent(html);await q.screenshot({path:path.join(SHOT,'wc-dl-front-'+nm+'.png')});await q.evaluate(()=>document.querySelectorAll('.pg')[1].scrollIntoView());await q.screenshot({path:path.join(SHOT,'wc-dl-back-'+nm+'.png')});
  await q.evaluate(()=>{document.body.classList.add('side');scrollTo(0,0)});await q.screenshot({path:path.join(SHOT,'wc-dl-side-'+nm+'.png')});await q.close()}
 const [d1]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.evaluate(()=>document.querySelector('#wcsec .wc[data-id="VOC0002"] .wcd').click())]);const h1=fs.readFileSync(await d1.path(),'utf8');
 t('W17 單張下載：只有這個詞；按下載鈕不會翻面',(h1.match(/class="cd f"/g)||[]).length===2&&h1.includes(w.VOC0002.t)&&!h1.includes('>'+w.VOC0001.t+'<')&&d1.suggestedFilename().includes(w.VOC0002.t)&&!(await p.evaluate(()=>document.querySelector('#wcsec .wc[data-id="VOC0002"]').classList.contains('on'))),d1.suggestedFilename());
 const [d2]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.evaluate(()=>[...document.querySelectorAll('#wcsec button')].find(b=>/下載表格/.test(b.textContent)).click())]);const csv=fs.readFileSync(await d2.path(),'utf8');const lines=csv.replace(/^﻿/,'').split(/\r\n/);
 t('W18 下載表格（CSV，Excel 可開）：每個詞一行，聽說打分開',/\.csv$/.test(d2.suggestedFilename())&&csv.charCodeAt(0)===0xfeff&&lines.length===6&&/整體熟悉度/.test(lines[0])&&lines.some(l=>l.startsWith('"'+w.VOC0002.t+'"')&&/"部分熟悉"/.test(l)&&/"未練習"/.test(l)),lines.slice(0,3));
 /* 沒有紀錄 */
 const em=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const k=S.recs;S.recs=[];home();await sl(300);const o={n:document.querySelectorAll('#wcsec .wc').length,t:(document.querySelector('#wcsec .wcno')||{}).textContent||'',dis:[...document.querySelectorAll('#wcsec button')].filter(b=>/下載/.test(b.textContent)).every(b=>b.disabled)};S.recs=k;home();return o});
 t('W19 沒有紀錄時顯示說明，下載鈕不能按',em.n===0&&/還沒有練習紀錄/.test(em.t)&&em.dis,em);
 const sv=await p.evaluate(()=>S.recs.length);t('W20 沒有新增或修改作答紀錄',sv===SEED.reduce((s,x)=>s+x[3]*(x[5]==='twostep'?2:1)+(x[5]==='skip'?2:0),0),sv);
 /* 手機 */
 const m=await open(b,{viewport:{width:390,height:844},hasTouch:true});await goWC(m);const ov=await m.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,c:getComputedStyle(document.querySelector('.wcg')).gridTemplateColumns.split(' ').length}));
 t('W21 手機寬度不用左右滑，一排兩張卡',ov.x<=1&&ov.c===2,ov);
 if(SHOT){await m.evaluate(()=>{document.querySelector('#wcsec .wcg').scrollIntoView();document.querySelectorAll('#wcsec .wc')[1].classList.add('on')});await m.waitForTimeout(700);await m.screenshot({path:path.join(SHOT,'wc-m-'+nm+'.png')})}
 t('W22 沒有頁面錯誤',!p.errs.length&&!m.errs.length,[...p.errs,...m.errs].slice(0,3));await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
