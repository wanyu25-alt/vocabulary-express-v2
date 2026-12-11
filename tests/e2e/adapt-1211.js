// 教師 2026-12-11：每位學生可以按的練習、詞彙認識站 ★★／★★★ 點選即念＋0.3 秒回饋、注音打字 ★★★ 念詞＋5 秒念注音、
// 語意選擇同類干擾圖（連錯改回不同類）、適性練習（難度標記、升降級、提示／跳題／語音未辨識、混合題型、題庫不足、關閉時原流程）
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1500))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async b=>{const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof S!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LA2AD!=='undefined'&&LM.map.size>=1000&&window.LA2QB&&LA2QB.ok,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__zq=[];const z=ZQ.play;ZQ.play=function(a){(a||[]).forEach(x=>__zq.push(String(x&&(x.tts||x.k||x.url))));return z.apply(this,arguments)}});return p};
const begin=(p,sid,k,n,ad)=>p.evaluate(async([sid,k,n,ad])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(150);
 FL.mem().range='rec';FL.setW(n||5);LA2.mem().adapt=!!ad;UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const box=!!document.querySelector('#la2ad');__zq.length=0;LA2.go();await sl(600);
 for(const x of[1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(500);return{on:G.on,box}},[sid,k,n,ad]);
/* 等到可以作答的新題目 */
const ready=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80;i++){if(G.on&&!G.lock&&RE.cur&&(S.set.mode!=='pick'||G.pk))break;await sl(100)}await sl(250);return G.on&&!G.lock});
/* 選圖題作答：ok 第一次就對／bad 先錯再對／hint 先提示再對／skip 跳題 */
const pick=(p,how)=>p.evaluate(async how=>{const sl=t=>new Promise(r=>setTimeout(r,t)),c=G.cur,o={w:c.text,ad:c._ad,rt:!!c._rt,i:G.i},n=S.recs.length;LA2PZ.base=Date.now()-200;
 if(how==='skip'){RE.skip()}else{if(how==='hint')RE.hint('P4_show',{level:4,src:'button'});if(how==='bad'){PICK.choose(G.pk.opts.findIndex((x,i)=>!x.correct&&!G.pk.dis.has(i)));await sl(500)}PICK.choose(G.pk.ci)}
 for(let i=0;i<60&&S.recs.length===n;i++)await sl(100);const r=S.recs[n];o.x=r&&r.ext&&r.ext.adapt;await sl(1700);return o},how);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);

 /* ==================== 一、每位學生可以按的練習 ==================== */
 let r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));UI.navTo(2);await sl(300);sub='la2';tch();await sl(400);const k=document.querySelector('#la2lk');
  const o={panel:!!k,txt:k&&k.innerText.slice(0,400),n:k?k.querySelectorAll('.lkc').length:0};LA2LK.only('A03');await sl(200);o.off=LA2.mem().off.slice();o.g=(S.set.la2off||[]).slice();
  UI.navTo(1);await sl(200);UI.pick('quiet');await sl(200);o.st=[...document.querySelectorAll('[data-st]')].map(e=>e.dataset.st+(e.disabled?'x':''));o.go=LA2.start('A01',1);o.gon=!!(G&&G.on);
  LA2LK.tog('A03.3');LA2.flow.toLevels('A03');await sl(200);o.lv=[...document.querySelectorAll('[data-lv]')].map(e=>e.dataset.lv+(e.disabled?'x':''));return o});
 t('L1 教師端有「這位學生可以按的練習」，列出 12 站',r.panel&&r.n===12&&/注音打字站/.test(r.txt),r);
 t('L2 只開注音打字站：聽讀其他站變灰、按不下去，也不能直接開始',r.st.join()==='A01x,A03,A02x,A04x'&&r.go===false&&!r.gon,r);
 t('L3 關掉單一層級 ★★★：學生畫面變灰',r.lv.join()==='1,2,3x',r);
 t('L4 設定存在學生自己的資料，全部學生共用的設定沒有改',r.off.length===3&&r.g.length===0,r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),id0=S.lrn.cur,n0=S.lrn.list.length;LRN.add('測試學生乙');const nw=S.lrn.list[S.lrn.list.length-1];S.lrn.cur=nw.id;const o={other:LA2.enabled(LA2.st('A01'))};
  S.lrn.cur=id0;o.back=LA2.enabled(LA2.st('A01'));LA2LK.all();o.all=LA2.enabled(LA2.st('A01'))&&LA2.enabled(LA2.st('A03'),LA2.lv(LA2.st('A03'),3));S.lrn.list=S.lrn.list.filter(x=>x.id!==nw.id);return o});
 t('L5 換另一位學生不受影響；「全部打開」恢復',r.other&&!r.back&&r.all,r);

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
 t('Q1 一開始：干擾圖是同類、相似的',q[0].d==='same'&&q[0].near.every(x=>x>=1)&&q[1].d==='same',q);
 t('Q2 連續 2 題第一次就選錯：下一題改回不同類（原本的隨機）',q[2].miss===2&&q[2].d==='diff'&&q[2].near.every(x=>x===0),q);
 t('Q3 答對一題後回到同類',q[3].d==='same',q);
 r=await p.evaluate(()=>{const R=S.recs.slice(-4).map(r=>r.ext.la2);return R.map(x=>[x.dist,x.miss])});t('Q4 紀錄每題用的是同類或不同類、連錯題數',r.length===4&&r[0][0]==='same',r);

 /* ==================== 五、適性練習 ==================== */
 /* 標記難度：有圖的詞依序分成容易、中等、較難 */
 r=await p.evaluate(()=>{S.wdiff={};const L=S.cards.filter(c=>c.img&&!c.part&&c.lib);L.forEach((c,i)=>{S.wdiff[c.id]=1+i%3});return{n:LA2AD.count(),all:S.cards.length}});
 t('A0 教材庫原本沒有逐詞難度資料；教師標記後才有（這次測試標記 '+r.n+' 個）',r.n>900,r);
 let s=await begin(p,'A04',1,5,1);t('A1 句子、短語的站沒有「適性練習」開關（不套用）',!s.box,s);
 s=await begin(p,'A01',1,12,1);t('A1b 詞彙認識站設定頁有「適性練習」開關',s.box&&s.on,s);
 const seq=[];const run=async hows=>{for(const h of hows){for(let g=0;g<6;g++){await ready(p);const rt=await p.evaluate(()=>!!(G.cur&&G.cur._rt));if(!rt)break;await pick(p,'ok')}await ready(p);seq.push({h,...await pick(p,h)})}};
 await run(['ok','ok','ok','ok','bad','bad','hint','ok','skip']);
 const D=seq.map(x=>({h:x.h,w:x.w,t:x.ad&&x.ad.t,d:x.ad&&x.ad.d,f:x.x&&x.x.first,adj:x.x&&x.x.adj,why:x.x&&x.x.why}));
 t('A2 每輪從中等開始，出的是中等的詞',D[0].t===2&&D[0].d===2,D);
 t('A3 連續 3 題第一次就獨立答對 → 下一題提高一級（較難）',D[2].adj==='up'&&D[3].t===3&&D[3].d===3,D);
 t('A4 連續 2 題第一次答錯 → 下一題降低一級；答錯後再答對仍記為首次答錯',D[4].f==='bad'&&D[5].f==='bad'&&D[5].adj==='down'&&D[6].t===2,D);
 t('A5 先用提示：中斷連續計數、不算答錯；跳題也不算錯',D[6].f==='none'&&/提示/.test(D[6].why)&&D[8].f==='none'&&/跳題/.test(D[8].why),D);
 r=await p.evaluate(()=>{const x=S.recs.filter(r=>r.ext&&r.ext.adapt).slice(-1)[0].ext.adapt;return x});
 t('A6 紀錄有題型、詞語、實際難度、首次結果、提示、調整原因',r&&r.typeN&&r.word&&r.diffN&&r.first&&'hint' in r&&r.adjWhy,r);
 /* 口語：沒辨識出來不算錯；大人按「尚未正確說出」才算錯 */
 await begin(p,'B01',1,6,1);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={};const n=S.recs.length;__say('嗯嗯嗯');await sl(900);o.u=!!(G.ad.st['B01.1']&&G.ad.st['B01.1'].bad);SK.mark('wrong');await sl(300);if(RE.cur&&!G.lock)RE.skip();for(let i=0;i<40&&S.recs.length===n;i++)await sl(100);o.a=S.recs[n]&&S.recs[n].ext.adapt;
  for(let i=0;i<40&&(G.lock||!RE.cur);i++)await sl(100);await sl(400);const m=S.recs.length;window.__srErr&&__srErr('no-speech');await sl(500);RE.skip();for(let i=0;i<20&&S.recs.length===m;i++)await sl(100);o.b=S.recs[m]&&S.recs[m].ext.adapt;
  for(let i=0;i<40&&(G.lock||!RE.cur);i++)await sl(100);await sl(400);const k=S.recs.length;__say(G.cur.text);for(let i=0;i<40&&S.recs.length===k;i++)await sl(100);o.c=S.recs[k]&&S.recs[k].ext.adapt;o.st=JSON.stringify(G.ad.st);return o});
 t('A7 口說：說了別的、還沒確認的辨識結果不算錯；大人確認「尚未正確說出」才算首次答錯（之後跳題仍記為答錯）',!r.u&&r.a&&r.a.first==='bad'&&/大人確認/.test(r.a.why),r);
 t('A8 口說：辨識失敗後跳題，中斷計數、不算錯；第一次就說對算答對',r.b&&r.b.first==='none'&&r.c&&r.c.first==='ok',r);
 /* 綜合（先選圖再說）：兩種題型分開計算 */
 await begin(p,'C01',1,3,1);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={};const c=G.cur;o.pair=G.q[G.i+1]&&G.q[G.i+1].id===c.id;PICK.choose(G.pk.ci);for(let i=0;i<60&&!(G.cur&&G.cur._step==='speak'&&RE.cur&&!G.lock);i++)await sl(100);await sl(500);__say(G.cur.text);await sl(2500);
  o.keys=Object.keys(G.ad.st);o.st=G.ad.st;return o});
 t('A9 綜合題：選圖、說出來各自有自己的難度和連續紀錄；同一組用同一個詞',r.pair&&r.keys.includes('C01.1:pick')&&r.keys.includes('C01.1:speak')&&r.st['C01.1:pick'].ok===1,r);
 /* 打注音：第一次打錯算答錯（不是每個符號各算一次） */
 await begin(p,'A03',1,4,1);await ready(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={};const run=async bad=>{const c=G.cur,n=S.recs.length;if(bad){const e=K.seq[K.ci][K.si],w=['ㄅ','ㄆ','ㄇ'].find(x=>x!==e);kPress(w);await sl(100);kPress(w);await sl(100)}
   for(let i=0;i<40&&G.cur===c&&!G.lock;i++){kPress(K.seq[K.ci][K.si]);await sl(80)}for(let i=0;i<30&&S.recs.length===n;i++)await sl(100);const x=S.recs[n]&&S.recs[n].ext.adapt;for(let i=0;i<50&&(G.lock||G.cur===c);i++)await sl(100);await sl(400);return x};
  o.a=await run(0);o.b=await run(1);return o});
 t('A10 打注音：整題第一次就打對＝答對；打錯兩個符號只算一次答錯',r.a&&r.a.first==='ok'&&r.b&&r.b.first==='bad'&&r.b.streak.bad===1,r);
 /* 題庫不足：只有 2 個中等的詞，用完後選最接近的難度，再用未標記的 */
 r=await p.evaluate(()=>{const L=S.cards.filter(c=>c.img&&!c.part&&c.lib);S.wdiff={};S.wdiff[L[0].id]=2;S.wdiff[L[1].id]=3;
  G={on:true,q:[],i:0};const cs=L.slice(0,5);G.ad={on:1,cs,used:new Set(),st:{}};G.ad.start=2;const a=[];for(let i=0;i<6;i++){const c=LA2AD.choose(2);a.push(c?LA2AD.of(c):null);if(c)G.ad.used.add(c.id)}G={on:false,q:[],i:0};return a});
 t('A11 題庫不足：目標難度用完 → 最接近的難度 → 未標記；全部用完就照原本的題目',r.join()==='2,3,0,0,0,',r);
 /* 關閉：原本的出題流程，沒有 ext.adapt */
 await begin(p,'A01',1,4,0);await ready(p);
 r=await p.evaluate(async()=>{const q0=G.q.map(c=>c.id);const n=S.recs.length;for(let k=0;k<2;k++){for(let i=0;i<40&&(G.lock||!G.pk);i++)await new Promise(r=>setTimeout(r,100));PICK.choose(G.pk.ci);await new Promise(r=>setTimeout(r,1800))}
  return{ad:!!G.ad,same:G.q.slice(0,2).map(c=>c.id).join()===q0.slice(0,2).join(),x:S.recs.slice(n).some(r=>r.ext&&r.ext.adapt)}});
 t('A12 關閉時：照原本的流程出題，紀錄沒有適性欄位',!r.ad&&r.same&&!r.x,r);
 /* 教師端 */
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));try{G.on=false;FL.end()}catch(e){}document.querySelectorAll('.ov').forEach(e=>e.remove());UI.navTo(2);await sl(300);sub='la2';tch();await sl(300);LA2AD.setCat(LA2AD.catOf(S.cards.find(c=>c.lib)));await sl(300);
  const row=document.querySelector('#la2dl .dr'),id=row.dataset.id;row.querySelector('[data-v="3"]').click();await sl(100);return{dd:!!document.querySelector('#la2dd'),ar:document.querySelectorAll('#la2ar tr').length,v:S.wdiff[id],on:row.querySelector('.dv.on').dataset.v}});
 t('A13 教師端可以標記詞彙難度、看到每題的適性練習紀錄',r.dd&&r.ar>5&&r.v===3&&r.on==='3',r);
 t('Z 沒有程式錯誤',!p.errs.length,p.errs);
 await b.close()}
 console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0)})();
