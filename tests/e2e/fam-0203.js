// 2026-12-03 教師：學習分析「各站詞彙熟悉度」＋下載複習教材（只用測試瀏覽器裡的假紀錄）
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
/* 假紀錄：[站, 詞彙ID, 次數, 獨立次數, 其他] */
const SEED=[['A01','VOC0001',5,4],['A01','VOC0002',4,3],['A01','VOC0003',5,2],['A01','VOC0004',3,1],['A01','VOC0005',2,2],['A01','VOC0006',5,5,'skip'],
 ['A03','VOC0001',3,0],['B01','VOC0013',4,4],['B02','VOC0094',3,3,'twostep']];
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1180,height:820},acceptDownloads:true,...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2FAM!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LIB!=='undefined'&&LIB.base,null,{timeout:60000});await p.waitForTimeout(600);
 await p.evaluate(seed=>{window.confirm=()=>true;window.alert=()=>{};S.recs=[];let t=Date.now()-1e6;const add=(st,id,ok,ind,o)=>S.recs.push({id:'T'+S.recs.length,itemId:id,itemText:byId(id).text,outcome:ok,independent:ind,ts:t++,ext:{la2:{st,level:1,...o}}});
  for(const [st,id,n,I,x] of seed){for(let i=0;i<n;i++){if(x==='twostep'){add(st,id,'correct',false,{step:1,of:2});add(st,id,'correct',i<I,{step:2,of:2})}else add(st,id,i<I?'correct':(i%2?'wrong':'correct'),i<I,{step:1,of:1})}
   if(x==='skip'){add(st,id,'skipped',false,{step:1,of:1});add(st,id,'tech',false,{step:1,of:1})}}},SEED);return p};
const goLA=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));UI.navTo(4);await sl(300);PAR.ui.sec='fam';home();await sl(600);const tabs=[...document.querySelectorAll('button')].map(b=>b.textContent.trim());return !!document.querySelector('#fmsec')&&tabs.includes('各站詞彙熟悉度')&&tabs.includes('學習成果')});
const lists=p=>p.evaluate(()=>{const o={};document.querySelectorAll('#fmsec .fmst').forEach(s=>{const x={t:s.querySelector('.fmt').textContent,no:!!s.querySelector('.fmno'),leg:(s.querySelector('.fmleg')||{}).textContent||''};
 s.querySelectorAll('.fml').forEach(l=>{x[l.dataset.lv]=[...l.querySelectorAll('.fmw')].map(w=>w.textContent);x[l.dataset.lv+'Btn']=!l.querySelector('button').disabled});o[s.dataset.st]=x});return o});
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 let ok=await goLA(p);let L=await lists(p);const N=id=>p.evaluate(id=>byId(id).text,id);const w=await p.evaluate(ids=>Object.fromEntries(ids.map(i=>[i,byId(i).text])),['VOC0001','VOC0002','VOC0003','VOC0004','VOC0005','VOC0006','VOC0013','VOC0094']);
 const ord=await p.evaluate(()=>[...document.querySelectorAll('#fmsec .fmst')].map(s=>s.dataset.st));
 t('F1 上方「📊 學習分析」多一個「各站詞彙熟悉度」分頁；聽讀 1～4、口語 1～4 各站分開、依編號排列',ok&&JSON.stringify(ord)==='["A01","A03","A02","A04","B01","B02","B03","B04"]'&&/1｜詞彙認識站/.test(L.A01.t),{ok,ord});
 const A=L.A01,has=(arr,x)=>(arr||[]).some(s=>s.startsWith(x));
 t('F2 分級：4/5＝80% 熟悉；3/4＝75%、2/5＝40% 部分熟悉；1/3＝33% 完全陌生',has(A.fa,w.VOC0001)&&has(A.mid,w.VOC0002)&&has(A.mid,w.VOC0003)&&has(A.weak,w.VOC0004),A);
 t('F3 少於 3 次標「練習次數少」；略過與技術問題不算作答',A.fa.some(s=>s===w.VOC0005+'（練習次數少）')&&has(A.fa,w.VOC0006)&&!A.fa.find(s=>s.startsWith(w.VOC0006)).includes('練習次數少'),A);
 t('F4 長條圖數量和清單一致',/熟悉 3/.test(A.leg)&&/部分熟悉 2/.test(A.leg)&&/完全陌生 1/.test(A.leg)&&/共 6 個詞/.test(A.leg),A.leg);
 t('F5 各站分開：同一個詞在注音打字站另外分級；沒有紀錄的站顯示「還沒有練習紀錄」',has(L.A03.weak,w.VOC0001)&&L.A02.no&&L.B03.no,{A03:L.A03,A02:L.A02});
 t('F6 兩步驟的「選擇後表達」只算說的那一步（選圖不影響）',has(L.B02.fa,w.VOC0094)&&has(L.B01.fa,w.VOC0013),{B02:L.B02});
 t('F7 0 個詞的等級，下載按鈕不能按；有詞的可以按',L.A01.faBtn&&L.A01.weakBtn&&!L.B01.weakBtn,L.B01);
 const tx=await p.evaluate(()=>({t:document.querySelector('#fmsec').innerText,img:!!document.querySelector('#fmsec img')})),txt=tx.t;t('F8 清單只有文字：沒有圖片、沒有注音',!/[ㄅ-ㄩ]/.test(txt.replace(/怎麼分級[\s\S]*?」只算說的那一步。/,''))&&!tx.img,txt.slice(0,300));
 if(SHOT)await p.evaluate(()=>document.querySelector('#fmsec').scrollIntoView()),await p.screenshot({path:path.join(SHOT,'fam-'+nm+'.png'),fullPage:false});
 /* 下載 */
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.evaluate(()=>{[...document.querySelectorAll('#fmsec .fmst[data-st="A01"] .fml[data-lv="mid"] button')][0].click()})]);
 const fp=await dl.path(),html=fs.readFileSync(fp,'utf8'),fname=dl.suggestedFilename();
 const imgs=(html.match(/<img src="data:image\//g)||[]).length,cards=(html.match(/class="cd"/g)||[]).length;
 const zy=await p.evaluate(ids=>ids.map(i=>byId(i).zy),['VOC0002','VOC0003']);
 t('F9 下載複習教材：檔名有站名與等級，內容是可列印的 HTML（A4、列印按鈕）',/^複習教材_.*詞彙認識站_部分熟悉_\d+\.html$/.test(fname)&&/<!doctype html>/i.test(html)&&/@page\{size:A4/.test(html)&&/print\(\)/.test(html),{fname});
 t('F10 每個詞一張詞卡：國字＋注音＋圖片（圖片內嵌，換電腦也看得到）',cards===2&&imgs===2&&html.includes(w.VOC0002)&&html.includes(w.VOC0003)&&zy.every(z=>html.includes(z)),{cards,imgs});
 if(SHOT){const q=await b.newPage();await q.setContent(html);await q.screenshot({path:path.join(SHOT,'fam-dl-'+nm+'.png')});await q.close()}
 /* 手機版面 */
 const m=await open(b,{viewport:{width:390,height:844},hasTouch:true});await goLA(m);const ov=await m.evaluate(()=>{const s=document.querySelector('#fmsec');return{x:document.documentElement.scrollWidth-innerWidth,w:s.scrollWidth-s.clientWidth}});
 t('F11 手機：不會左右超出畫面',ov.x<=2&&ov.w<=2,ov);await m.context().close();
 const r2=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));UI.navTo(2);await sl(300);sub='la';tch();await sl(600);return{inTch:!!document.querySelector('#tch #fmsec'),la:!!document.querySelector('#tch')}});t('F13 後台更改的學習分析不再列出這一區',!r2.inTch&&r2.la,r2);
 t('F12 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
