// 教師 2026-12-11：每位學生可以按的練習、詞彙認識站 ★★／★★★ 點選即念＋0.3 秒回饋、注音打字 ★★★ 念詞＋5 秒念注音、
// 語意選擇同類干擾圖（連錯改回不同類）、適性練習第二版（題目變難／變簡單、秒數判斷、口語、綜合、打字、連連看、記住段別、關閉時原流程）；v23.12.0 勾選表
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1500))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async b=>{const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof S!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LA2AD!=='undefined'&&LM.map.size>=1000&&window.LA2QB&&LA2QB.ok,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__zq=[];const z=ZQ.play;ZQ.play=function(a){(a||[]).forEach(x=>__zq.push(String(x&&(x.tts||x.k||x.url))));return z.apply(this,arguments)}});return p};
const begin=(p,sid,k,n,ad)=>p.evaluate(async([sid,k,n,ad])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(150);
 FL.mem().range='rec';FL.setW(n||5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const box=false;__zq.length=0;LA2.go();await sl(600);
 for(const x of[1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(500);return{on:G.on,box}},[sid,k,n,ad]);
/* 等到可以作答的新題目 */
const ready=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80;i++){if(G.on&&!G.lock&&RE.cur&&(S.set.mode!=='pick'||G.pk))break;await sl(100)}await sl(250);return G.on&&!G.lock});
/* 選圖題作答：ok 第一次就對／bad 先錯再對／hint 先提示再對／skip 跳題 */
const pick=(p,how)=>p.evaluate(async how=>{const sl=t=>new Promise(r=>setTimeout(r,t)),c=G.cur,o={w:c.text,rt:!!c._rt,i:G.i},n=S.recs.length;LA2PZ.base=Date.now()-200;G.adB=Date.now()-(how==='slow'?7000:how==='vslow'?12000:300);if(how==='slow'||how==='vslow'){how='ok';ZQ.stop()}
 if(how==='skip'){RE.skip()}else{if(how==='hint')RE.hint('P4_show',{level:4,src:'button'});if(how==='bad'){PICK.choose(G.pk.opts.findIndex((x,i)=>!x.correct&&!G.pk.dis.has(i)));await sl(500)}PICK.choose(G.pk.ci)}
 for(let i=0;i<60&&S.recs.length===n;i++)await sl(100);const r=S.recs[n];o.x=r&&r.ext&&r.ext.adapt;await sl(1700);return o},how);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);

 /* ==================== 一、教師端勾選表（教師 2026-12-11 簡化） ==================== */
 let r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),ck=k=>{const e=document.querySelector(`#la2lk input[data-k="${k}"]`);e.click();return sl(250)};LA2LK.scope='me';LA2.mem().off=[];UI.navTo(2);await sl(300);sub='la2';tch();await sl(400);const k=document.querySelector('#la2lk');
  const o={panel:!!k,rows:k?k.querySelectorAll('tr th[scope=row]').length:0,boxes:k?k.querySelectorAll('input[type=checkbox]').length:0,det:[...document.querySelectorAll('details.lkd')].map(d=>d.id+(d.open?'+':'')),bigHidden:!document.querySelector('#sp > .panel table.lat'),txt:k&&k.innerText.slice(0,300)};
  for(const x of['A01','A02','A04'])await ck(x);o.off=LA2.mem().off.slice();o.g=(S.set.la2off||[]).slice();await ck('A03.3');
  UI.navTo(1);await sl(200);UI.pick('quiet');await sl(200);o.st=[...document.querySelectorAll('[data-st]')].map(e=>e.dataset.st+(e.disabled?'x':''));o.go=LA2.start('A01',1);o.gon=!!(G&&G.on);
  LA2.flow.toLevels('A03');await sl(200);o.lv=[...document.querySelectorAll('[data-lv]')].map(e=>e.dataset.lv+(e.disabled?'x':''));return o});
 t('L1 學習架構頁最上面是一張勾選表：12 站一行一站，其他內容收在折疊區（預設收起）',r.panel&&r.rows===12&&r.boxes>=40&&r.det.join()==='lkdet,lkmat,lkcf,lkar'&&r.bigHidden,r);
 t('L2 取消勾選三站：學生畫面變灰、按不下去，也不能直接開始',r.st.join()==='A01x,A03,A02x,A04x'&&r.go===false&&!r.gon,r);
 t('L3 取消勾選單一層級 ★★★：學生畫面變灰',r.lv.join()==='1,2,3x',r);
 t('L4 「這位學生」存在學生自己的資料，全部學生共用的設定沒有改',r.off.join()==='A01,A02,A04'&&r.g.length===0,r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),id0=S.lrn.cur;LRN.add('測試學生乙');const nw=S.lrn.list[S.lrn.list.length-1];S.lrn.cur=nw.id;const o={other:LA2.enabled(LA2.st('A01'))};
  S.lrn.cur=id0;o.back=LA2.enabled(LA2.st('A01'));LA2LK.all(1);o.all=LA2.enabled(LA2.st('A01'))&&LA2.enabled(LA2.st('A03'),LA2.lv(LA2.st('A03'),3));S.lrn.list=S.lrn.list.filter(x=>x.id!==nw.id);
  UI.navTo(2);await sl(200);sub='la2';tch();await sl(300);LA2LK.sc('all');await sl(200);o.allCols=document.querySelectorAll('#la2lk thead th').length;document.querySelector('#la2lk input[data-k="A02"]').click();await sl(250);o.g=(S.set.la2off||[]).slice();
  LA2LK.sc('me');await sl(200);const a2=document.querySelector('#la2lk input[data-k="A02"]');o.meDis=a2.disabled;o.gx=/全部學生已關/.test(a2.closest('tr').innerText);o.meCols=document.querySelectorAll('#la2lk thead th').length;
  LA2LK.sc('all');await sl(150);LA2LK.all(1);LA2LK.sc('me');o.g2=(S.set.la2off||[]).length;return o});
 t('L5 換另一位學生不受影響；「全部打勾」恢復',r.other&&!r.back&&r.all,r);
 t('L6 切到「全部學生」：勾選存在共用設定；回到「這位學生」顯示「全部學生已關」、不能勾；只有「這位學生」有適性練習欄',r.g.join()==='A02'&&r.meDis&&r.gx&&r.allCols===5&&r.meCols===6&&r.g2===0,r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={};LA2LK.tg('lkmat',true);await sl(300);const bx=[...document.querySelectorAll('#lkmat input[type=checkbox]:not(:disabled)')];o.n=bx.length;const k=bx[0].dataset.k;bx[0].click();await sl(150);
  o.off=(S.set.matchOff||[]).slice();o.gone=!LA2MT.all().some(([a,b])=>[a.text,b.text].sort().join('|')===k);bx[0].click();await sl(100);o.back=LA2MT.all().some(([a,b])=>[a.text,b.text].sort().join('|')===k);
  LA2LK.tg('lkcf',true);await sl(400);const c=document.querySelector('#lkcf input[data-k="堂哥|表哥"]');o.cf=!!c;const A=S.cards.find(x=>x.text==='表哥'&&x.img),B=S.cards.find(x=>x.text==='堂哥'&&x.img);o.c0=LA2A1.clash(A,B);c.click();await sl(100);o.c1=LA2A1.clash(A,B);o.cadd=(S.set.confuseAdd||[]).slice();c.click();
  LA2LK.tg('lkdet',true);await sl(300);const d=document.querySelector('#lkdet').innerText;o.ok=(d.match(/已確認/g)||[]).length;o.spec=/待確認/.test(d);LA2LK.open.clear();return o});
 t('L7 語意連連看配對檢查：取消勾選的配對不再出題，勾回來又會出',r.n>50&&r.off.length===1&&r.gone&&r.back,r);
 t('L8 易混淆詞：勾「表哥／堂哥」後，這兩個詞不會同時出現在同一題',r.cf&&!r.c0&&r.c1&&r.cadd.join()==='堂哥|表哥',r);
 t('L9 詳細資料：原本的「待確認」都已確認，不再顯示「待確認」',r.ok>=8&&!r.spec,r);

 /* ==================== 二、詞彙認識站 ★★／★★★：點選即念，0.3 秒回饋 ==================== */
 for(const k of[2,3]){await begin(p,'A01',k,5);await ready(p);
  r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={};window.__dur=1200;const i0=G.i,wi=G.pk.opts.findIndex(x=>!x.correct),wt=S.cards.find(c=>c.id===G.pk.opts[wi].cid).text;__zq.length=0;const a0=__al.length,t0=performance.now();
   PICK.choose(wi);await sl(120);o.said=__zq.some(x=>x.includes(wt));o.dis0=document.querySelectorAll('.pko.dis').length;await sl(260);o.dis=document.querySelectorAll('.pko.dis').length;o.m=document.querySelector('#msg').textContent;o.fb=(document.querySelector('.la2fb.no')||{}).textContent||'';
   o.r0=__al.slice(a0).filter(x=>/voice\/(retry|cheer)/.test(x.a||'')).length;await sl(1500);const rv=__al.slice(a0).filter(x=>/voice\/(retry|cheer)/.test(x.a||''));o.r1=rv.length;o.rAt=rv[0]?Math.round(rv[0].t-t0):null;
   const a1=__al.length,t1=performance.now(),ct=G.cur.text;__zq.length=0;PICK.choose(G.pk.ci);await sl(120);o.said2=__zq.some(x=>x.includes(ct));await sl(260);o.m2=document.querySelector('#msg').textContent;o.fb2=(document.querySelector('.la2fb.ok')||{}).textContent||'';o.lock=G.lock;
   o.ok0=__al.slice(a1).filter(x=>/voice\/ok/.test(x.a||'')).length;for(let k=0;k<40&&o.same==null;k++){if(__al.slice(a1).some(x=>/voice\/ok/.test(x.a||'')))o.same=G.i===i0;await sl(50)}const ov=__al.slice(a1).filter(x=>/voice\/ok/.test(x.a||''));o.ok1=ov.length;o.okAt=ov[0]?Math.round(ov[0].t-t1):null;await sl(2500);o.adv=G.i>i0;window.__dur=180;return o});
  t(`P${k}a ★${'★'.repeat(k-1)} 點錯：馬上念出點到的詞，0.3 秒就跳出「再加油」、選項變淡`,r.said&&r.dis0===0&&r.dis===1&&/再加油/.test(r.m)&&/再加油/.test(r.fb),r);
  t(`P${k}b 「再一次喔」等詞念完才說，不和詞疊在一起（只說一次）`,r.r0===0&&r.r1===1&&r.rAt>=1150,r);
  t(`P${k}c 點對：馬上念詞，0.3 秒跳出「答對了」；詞念完才說「答對了」，說完才換題`,r.said2&&/答對了/.test(r.m2)&&/答對了/.test(r.fb2)&&r.lock&&r.ok0===0&&r.ok1===1&&r.okAt>=1150&&r.same&&r.adv,r)}

 /* ==================== 三、注音打字 ★★★：念詞，5 秒沒按鍵念「詞語＋注音」==================== */
 await begin(p,'A03',3,3);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),c=G.cur,o={w:c.text};o.word=__zq.filter(x=>x.includes(c.text)).length;__zq.length=0;LA2T3.q=Date.now();await sl(4500);o.early=__zq.length;await sl(1300);o.sp=__zq.slice();o.n1=RE.cur.autoHelp&&RE.cur.autoHelp.n;
  await sl(8000);o.n2=RE.cur.autoHelp&&RE.cur.autoHelp.n;const s=K.seq[0].find(x=>isSym(x));o.exp=K.seq.map(t=>t.filter(x=>isSym(x)).map(y=>'S:'+y)).flat();kPress(K.seq[K.ci][K.si]);await sl(3000);o.n3=RE.cur.autoHelp.n;
  const n=S.recs.length;for(let i=0;i<40&&G.cur===c&&!G.lock;i++){kPress(K.seq[K.ci][K.si]);await sl(60)}for(let i=0;i<30&&S.recs.length===n;i++)await sl(100);const r=S.recs[n];o.rec=r&&{a:r.ext.la2&&r.ext.la2.autoZy,i:r.independent,h:r.ext.autoHelp};return o});
 t('T1 ★★★ 開始時念出詞語',r.word>=1,r);
 t('T2 5 秒沒按鍵：念「詞語，再一個一個注音和字」，一次念完',r.early===0&&r.sp[0]&&r.sp[0].includes(r.w)&&r.exp.every(k=>r.sp.includes(k))&&r.n1===1,r);
 t('T3 再過 5 秒念一樣的內容；按了鍵就重新計時',r.n2===2&&r.n3===2,r);
 t('T4 紀錄：自動念了幾次注音，不算獨立完成',r.rec&&r.rec.a===2&&r.rec.i===false&&r.rec.h&&r.rec.h.n===2,r);

 /* ==================== 四、語意選擇：同類干擾圖；連續 2 題第一次選錯 → 下一題不同類 ==================== */
 await begin(p,'A02',1,8);
 const q=[];for(const how of['bad','bad','ok','ok']){await ready(p);const s=await p.evaluate(()=>{const c=G.cur,ws=G.pk.opts.filter(o=>!o.correct).map(o=>byId(o.cid));return{w:c.text,d:G.pk.dist0,near:ws.map(w=>LA2A1.near(c,w)),rt:!!c._rt,miss:G.qaMiss||0}});const a=await pick(p,how);q.push({...s,how})}
 t('Q1 一開始：干擾圖是同類、相似的（題目「也符合」的詞被排除時，可能補不同類的圖）',q[0].d==='same'&&q[1].d==='same'&&(q[0].near.every(x=>x>=1)||q[1].near.every(x=>x>=1)),q);
 t('Q2 連續 2 題第一次就選錯：下一題改回不同類（原本的隨機）',q[2].miss===2&&q[2].d==='diff'&&q[2].near.every(x=>x===0),q);
 t('Q3 答對一題後回到同類',q[3].d==='same',q);
 r=await p.evaluate(()=>{const R=S.recs.slice(-4).map(r=>r.ext.la2);return R.map(x=>[x.dist,x.miss])});t('Q4 紀錄每題用的是同類或不同類、連錯題數',r.length===4&&r[0][0]==='same',r);

 /* ==================== 五、適性練習（第二版：詞語不換，題目變難／變簡單） ==================== */
 const adOn=(p,a,lv)=>p.evaluate(([a,lv])=>{const x=LA2.mem();x.adOn=a;x.adlv={...(lv||{})};window.__adT0=lv||{}},[a,lv]);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));LA2.mem().adOn=[];UI.navTo(2);await sl(200);sub='la2';tch();await sl(300);const o={a01:!!document.querySelector('#la2lk input[data-k="ad.A01"]'),a04:!!document.querySelector('#la2lk input[data-k="ad.A04"]')};
  document.querySelector('#la2lk input[data-k="ad.A01"]').click();await sl(200);o.on=LA2.mem().adOn.slice();o.setup=null;return o});
 t('A1 勾選表的「適性練習」欄：詞彙認識站可以勾，句子的站（語言理解站）沒有；勾了存在學生自己的資料',r.a01&&!r.a04&&r.on.join()==='A01',r);
 await adOn(p,['A01'],{});let s=await begin(p,'A01',1,14);
 const seq=[];const run=async hows=>{for(const h of hows){for(let g=0;g<6;g++){await ready(p);const rt=await p.evaluate(()=>!!(G.cur&&G.cur._rt));if(!rt)break;await pick(p,'ok')}await ready(p);
   const q=await p.evaluate(()=>({n:G.pk.opts.length,d:G.pk.dist0,zq:!!document.querySelector('#la2zq'),q:G.q.filter(c=>!c._rt).map(c=>c.id).join()}));seq.push({h,...q,...await pick(p,h)})}};
 const q0=await p.evaluate(()=>G.q.filter(c=>!c._rt).map(c=>c.id).join());
 await run(['ok','ok','ok','ok','ok','bad','bad','bad','bad','ok','slow','vslow','hint']);
 const D=seq.map(x=>({h:x.h,w:x.w,n:x.n,d:x.d,zq:x.zq,tier:x.x&&x.x.tier,f:x.x&&x.x.first,adj:x.x&&x.x.adj,why:x.x&&x.x.why,lv:x.x&&x.x.lv}));
 t('A2 每一輪第一題是容易（3 張不同類、顯示國字＋注音）',D[0].tier===1&&D[0].n===3&&D[0].d==='diff'&&D[0].zq,D);
 t('A3 容易連續 2 題表現好 → 中等（4 張同類）；中等連續 3 題 → 較難（只念、不顯示國字）',D[1].adj==='up'&&D[2].tier===2&&D[2].n===4&&D[2].d==='same'&&D[2].zq&&D[3].adj==null&&D[4].adj==='up'&&D[5].tier===3&&!D[5].zq&&D[5].n===4,D);
 t('A4 連續 2 題第一次選錯 → 簡單一級；再 2 題 → 容易（3 張不同類）',D[6].adj==='down'&&D[7].tier===2&&D[8].adj==='down'&&D[9].tier===1&&D[9].n===3&&D[9].d==='diff',D);
 t('A5 5～10 秒答對：不升不降、重新計數；超過 10 秒、先按提示＝吃力',D[10].f==='mid'&&/比較慢/.test(D[10].why)&&D[11].f==='hard'&&/超過 10 秒/.test(D[11].why)&&D[12].f==='hard'&&/提示/.test(D[12].why),D);
 t('A6 詞語不換：出題順序和原本一樣',seq.every(x=>x.q===q0),{q0,q:seq.map(x=>x.q)});
 r=await p.evaluate(()=>S.recs.filter(r=>r.ext&&r.ext.adapt).slice(-1)[0].ext.adapt);
 t('A7 紀錄有題型、詞語、這題的難度、判斷、原因、調整',r&&r.v===2&&r.typeN&&r.word&&r.tierN&&r.first&&r.why&&r.adjWhy,r);
 /* 下一輪從上次的段別開始 */
 r=await p.evaluate(()=>{LA2.mem().adlv['A01.1']=3;return LA2.mem().adlv['A01.1']});await begin(p,'A01',1,3);await ready(p);
 s=await p.evaluate(()=>({n:G.pk.opts.length,d:G.pk.dist0}));t('A8 上次停在較難，下一輪還是先從容易開始（3 張不同類）',r===3&&s.n===3&&s.d==='diff',{r,s});
 /* 口語：秒數跟著難度；沒辨識出來不列入、不中斷；大人按「尚未正確說出」＝吃力 */
 await adOn(p,['B01'],{'B01.1':1});await begin(p,'B01',1,6);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={sw:PS().sw,step:PS().step};G.ad.st['B01.1']={ok:2,bad:0};const n=S.recs.length;window.__srErr&&__srErr('no-speech');await sl(500);RE.skip();for(let i=0;i<20&&S.recs.length===n;i++)await sl(100);o.a=S.recs[n]&&S.recs[n].ext.adapt;o.st1={...G.ad.st['B01.1']};
  for(let i=0;i<40&&(G.lock||!RE.cur);i++)await sl(100);await sl(400);const m=S.recs.length;SK.mark('wrong');await sl(300);if(RE.cur&&!G.lock)RE.skip();for(let i=0;i<40&&S.recs.length===m;i++)await sl(100);o.b=S.recs[m]&&S.recs[m].ext.adapt;
  for(let i=0;i<40&&(G.lock||!RE.cur);i++)await sl(100);await sl(400);const k=S.recs.length;G.adB=Date.now()-500;SK.mark('correct');await sl(300);for(let i=0;i<80&&S.recs.length===k;i++)await sl(100);o.c=S.recs[k]&&S.recs[k].ext.adapt;return o});
 t('A9 口說：容易段的提示秒數變成 2 秒＋每 4 秒',r.sw===2&&r.step===4,r);
 t('A10 口說：語音沒辨識出來（跳題）不列入、連續計數不變；大人按「尚未正確說出」＝吃力',r.a&&r.a.first==='skip'&&r.st1.ok===2&&r.b&&r.b.first==='hard'&&/大人確認/.test(r.b.why),r);
 t('A11 口說：大人確認正確說出、5 秒內＝表現好',r.c&&r.c.first==='good',r);
 /* 綜合（先選圖再說）：選圖、說出來分開 */
 await adOn(p,['C01'],{'C01.1:pick':3,'C01.1:speak':1});await begin(p,'C01',1,3);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={};const c=G.cur;o.step1=c._step;o.ps1={n:PS().pkN,d:PS().pkDist};PICK.choose(G.pk.ci);for(let i=0;i<60&&!(G.cur&&G.cur._step==='speak'&&RE.cur&&!G.lock);i++)await sl(100);
  o.ps2={sw:PS().sw,step:PS().step};await sl(400);const n=S.recs.length;SK.mark('correct');await sl(300);for(let i=0;i<80&&S.recs.length===n;i++)await sl(100);o.keys=Object.keys(G.ad.st);o.st=G.ad.st;return o});
 t('A12 綜合題：選圖用「較難」（相似的圖）、說出來用「容易」（2 秒＋每 4 秒），兩段分開計算',r.step1==='pick'&&r.ps1.d==='near'&&r.ps2.sw===2&&r.ps2.step===4&&r.keys.includes('C01.1:pick')&&r.keys.includes('C01.1:speak'),r);
 /* 打注音：第一次打錯＝吃力（整題只算一次）；較難段 8 秒才念注音 */
 await adOn(p,['A03'],{'A03.3':3});await begin(p,'A03',3,3);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={ms:LA2T3.MS()};const run=async bad=>{const c=G.cur,n=S.recs.length;if(bad){const e=K.seq[K.ci][K.si],w=['ㄅ','ㄆ','ㄇ'].find(x=>x!==e);kPress(w);await sl(100);kPress(w);await sl(100)}
   G.adB=Date.now();for(let i=0;i<40&&G.cur===c&&!G.lock;i++){kPress(K.seq[K.ci][K.si]);await sl(80)}for(let i=0;i<30&&S.recs.length===n;i++)await sl(100);const x=S.recs[n]&&S.recs[n].ext.adapt;for(let i=0;i<50&&(G.lock||G.cur===c);i++)await sl(100);await sl(400);return x};
  o.a=await run(0);o.b=await run(1);return o});
 t('A13 打注音：較難段 8 秒沒按鍵才念注音；沒打錯又快＝表現好；打錯兩個符號只算一次吃力',r.ms===8000&&r.a&&r.a.first==='good'&&r.b&&r.b.first==='hard'&&r.b.streak.bad===1,r);
 /* 連連看：較難段 4 組 */
 await adOn(p,['A02'],{'A02.2':3});await begin(p,'A02',2,3);await ready(p);
 r=await p.evaluate(async()=>{for(let i=0;i<30&&!document.querySelector('.mto');i++)await new Promise(r=>setTimeout(r,100));return{L:document.querySelectorAll('.mto[data-s="L"]').length}});
 t('A14 語意連連看：較難段一題 4 組',r.L===4,r);
 /* 關閉：原本的設定，紀錄沒有適性欄位 */
 await adOn(p,[],{'A01.1':3});await begin(p,'A01',1,4);await ready(p);
 r=await p.evaluate(async()=>{const o={n:G.pk.opts.length,zq:!!document.querySelector('#la2zq')};const n=S.recs.length;PICK.choose(G.pk.ci);await new Promise(r=>setTimeout(r,1800));o.x=S.recs.slice(n).some(r=>r.ext&&r.ext.adapt);o.ad=!!G.ad;return o});
 t('A15 沒有勾「適性練習」：照原本的設定（4 張、顯示國字），紀錄沒有適性欄位',r.n===4&&r.zq&&!r.x&&!r.ad,r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));try{G.on=false;FL.end()}catch(e){}document.querySelectorAll('.ov').forEach(e=>e.remove());UI.navTo(2);await sl(300);sub='la2';tch();await sl(300);LA2LK.tg('lkar',true);await sl(300);
  const o={rows:document.querySelectorAll('#lkar tr').length,txt:document.querySelector('#lkar').innerText.slice(0,300)};LA2LK.open.clear();return o});
 t('A16 教師端可以看到每題的適性練習紀錄',r.rows>5&&/表現好|吃力/.test(r.txt),r);
 /* 詞彙提取站 ★★：15 秒沒說出，自動念首音一次（教師 2026-12-11） */
 await adOn(p,[],{});await begin(p,'B01',2,3);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),t0=Date.now(),o={};for(let i=0;i<240;i++){const h=RE.cur&&RE.cur.hints||[];if(h.length&&o.at==null)o.at=Math.round((Date.now()-t0)/1000);if(Date.now()-t0>22000)break;await sl(100)}
  o.h=(RE.cur&&RE.cur.hints||[]).map(x=>x.type+':'+x.src);return o});
 t('B1 詞彙提取站 ★★：15 秒沒說出，自動念首音（只念一次）',r.at>=14&&r.at<=17&&/^P3_(voice|char):auto$/.test(r.h.join()),r);
 t('Z 沒有程式錯誤',!p.errs.length,p.errs);
 await b.close()}
 console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0)})();
