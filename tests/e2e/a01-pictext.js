// 詞彙認識站新層級（教師 2026-12-10）：★ 聽詞選圖（加國字＋注音）、★★ 文字辨認、★★★ 看圖選字；舊資料換算；各裝置版面
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,900))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof S!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LA2!=='undefined'&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__say=[];const z=ZQ.play;ZQ.play=function(a){(a||[]).forEach(x=>__say.push(String(x&&(x.tts||x.k||x.url))));return z.apply(this,arguments)};const t=TTSX.say;TTSX.say=function(x){__say.push(String(x));return t.apply(this,arguments)}});return p};
const begin=(p,k,n)=>p.evaluate(async([k,n])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(150);FL.mem().range='rec';FL.setW(n||5);UI.pick('quiet');LA2.flow.toLevels('A01');LA2.flow.toSetup('A01',k);__say.length=0;LA2.go();await sl(900);return G.on},[k,n]);
const said=(p,txt)=>p.evaluate(t=>__say.some(x=>x.includes(t)),txt);
const pt=p=>p.evaluate(()=>{const o=[...document.querySelectorAll('.pko')].map(b=>({t:b.getAttribute('aria-label'),w:[...b.querySelectorAll('.la2ptw .la2z b')].map(e=>e.textContent).join(''),z:b.querySelectorAll('.la2zc').length,img:b.querySelectorAll('img').length}));
 const c=G.cur,ws=G.pk.opts.map(x=>S.cards.find(y=>y.id===x.cid));return{o,cur:c.text,img:(document.querySelector('#la2pq img')||{}).src||'',cimg:c.img,rep:document.querySelectorAll('#mid .rep,#la2rd,#la2zq,#word').length,
  near:ws.filter(w=>w.id!==c.id).map(w=>LA2A1.near(c,w)),len:ws.map(w=>[...w.text].length)}});
(async()=>{
 /* ---------- 功能（Chromium＋WebKit）---------- */
 for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
  await p.evaluate(()=>{UI.navTo(1);UI.pick('quiet');LA2.flow.toLevels('A01')});await p.waitForTimeout(200);
  const lv=await p.evaluate(()=>[...document.querySelectorAll('[data-lv]')].map(e=>e.dataset.lv+e.querySelector('b').textContent+(e.disabled?'x':'')));
  t('L1 詞彙認識站只有三個層級：聽詞選圖、文字辨認、看圖選字',lv.join()==='1聽詞選圖,2文字辨認,3看圖選字',lv);
  /* ★ 聽詞選圖 */
  await begin(p,1);await p.waitForTimeout(1500);
  const a=await p.evaluate(()=>({n:document.querySelectorAll('.pko img').length,zq:[...document.querySelectorAll('#la2zq .la2z b')].map(e=>e.textContent).join(''),zy:document.querySelectorAll('#la2zq .la2zc').length,cur:G.cur.text,rep:!!document.querySelector('#mid .rep'),same:G.pk.opts.filter(o=>!o.correct).map(o=>LA2A1.near(G.cur,S.cards.find(y=>y.id===o.cid)))}));
  t('S1 ★ 四張圖、題目上方有國字＋注音、有「聽題目」',a.n===4&&a.zq===a.cur&&a.zy===[...a.cur].length&&a.rep,a);
  t('S2 ★ 會念題目',await said(p,a.cur),await p.evaluate(()=>__say));
  t('S3 ★ 錯的圖是同類',a.same.filter(x=>x>=1).length>=2,a.same);
  /* ★★ 文字辨認（原 ★★★） */
  await begin(p,2);await p.waitForTimeout(1500);
  const b2=await p.evaluate(()=>({n:document.querySelectorAll('.pko img').length,rd:[...document.querySelectorAll('#la2rd .la2z b')].map(e=>e.textContent).join(''),cur:G.cur.text,rep:document.querySelectorAll('#mid .rep').length}));
  t('D1 ★★ 三張圖、題目國字＋注音、沒有聽題目',b2.n===3&&b2.rd===b2.cur&&!b2.rep,b2);
  t('D2 ★★ 不念題目',!(await said(p,b2.cur)),await p.evaluate(()=>__say));
  /* ★★★ 看圖選字 */
  await begin(p,3,8);await p.waitForTimeout(1500);
  const c=await pt(p);
  t('P1 ★★★ 題目只有一張圖（就是答案的圖），沒有字、沒有聽題目',c.img.endsWith(c.cimg.replace(/^\.?\//,''))&&c.rep===0,c);
  t('P2 三個選項都是國字＋注音（沒有圖片），只有一個是答案',c.o.length===3&&c.o.every(x=>x.img===0&&x.w===x.t&&x.z===[...x.t].length)&&c.o.filter(x=>x.t===c.cur).length===1&&new Set(c.o.map(x=>x.t)).size===3,c);
  t('P3 三個詞字數一樣',new Set(c.len).size===1,c.len);
  t('P4 不念題目',!(await said(p,c.cur)),await p.evaluate(()=>__say));
  t('P5 步驟燈號是「看圖」',await p.evaluate(()=>document.body.innerText.includes('🖼 看圖')));
  /* 多題統計：字數一樣、同類 */
  const st=await p.evaluate(()=>{const o={n:0,len:0,near:0};const sc=S.cards.filter(c=>c.lib&&LA2A1.fRead(c)).slice(0,300);for(let i=0;i<sc.length;i+=10){const c=sc[i],d=LA2A1.pickT(c,2);o.n++;if(d.length===2&&d.every(x=>[...x.text].length===[...c.text].length))o.len++;if(d.length===2&&d.every(x=>LA2A1.near(c,x)>=1))o.near++}return o});
  t('P6 錯的選項幾乎都字數一樣、同類',st.len/st.n>=.9&&st.near/st.n>=.6,st);
  /* 教師 2026-12-10：點選項就念出那個詞；選錯 1 秒後說「再一次喔」，選對 1 秒後說「答對了」 */
  const w=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={};const i0=G.i,wi=G.pk.opts.findIndex(x=>!x.correct),wt=S.cards.find(c=>c.id===G.pk.opts[wi].cid).text;__say.length=0;const a0=__al.length;
   PICK.choose(wi);await sl(100);o.said=__say.slice();o.dis0=document.querySelectorAll('.pko.dis').length;PICK.choose(G.pk.ci);await sl(150);o.busyIgnored=G.i===i0&&!document.querySelector('.pko.good');
   await sl(400);o.dis05=document.querySelectorAll('.pko.dis').length;await sl(1200);o.dis=document.querySelectorAll('.pko.dis').length;o.m=document.querySelector('#msg').textContent;o.pq=!!document.querySelector('#la2pq img');
   o.retry=__al.slice(a0).map(x=>x.a||'').filter(a=>/voice\/(retry|cheer)/.test(a));o.wt=wt;
   const a1=__al.length;__say.length=0;const ct=G.cur.text;PICK.choose(G.pk.ci);await sl(100);o.said2=__say.slice();o.ct=ct;await sl(500);o.early=G.i===i0;await sl(3500);
   o.ok=__al.slice(a1).map(x=>x.a||'').filter(a=>/voice\/ok/.test(a)).length;const r=S.recs[S.recs.length-1];o.x=r&&r.ext&&r.ext.la2;o.game=r&&r.game;o.pr=r&&r.ext&&r.ext.praise;o.adv=G.i>i0||G.done>0;return o});
  /* 教師 2026-12-11：點了馬上念詞，0.3 秒就顯示對錯；語音「再一次喔／答對了」等詞念完才說 */
  t('P7 點錯的選項：先念出那個詞；0.3 秒內（還沒判定前）不能再點',w.said.some(x=>x.includes(w.wt))&&w.dis0===0&&w.busyIgnored,w);
  t('P7b 0.3 秒後選項變淡、顯示「再加油」，說「再一次喔」（只說這一句），題目圖還在',w.dis05===1&&w.dis===1&&/再加油/.test(w.m)&&w.retry.join()==='voice/retry.m4a'&&w.pq,w);
  t('P7c 點對的選項：先念出那個詞，說「答對了」再進下一題（先錯過也說）',w.said2.some(x=>x.includes(w.ct))&&w.early&&w.ok===1,w);
  t('P8 紀錄 lid=picText、層級 3、認讀文字；選錯過所以不算快',w.adv&&w.x&&w.x.lid==='picText'&&w.x.level===3&&w.game==='read'&&w.pr&&w.pr.fast===false,w);
  const f=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let k=0;k<40&&(G.lock||!G.pk);k++)await sl(100);await sl(200);LA2PZ.base=Date.now()-300;const i0=G.i;PICK.choose(G.pk.ci);await sl(4500);const r=S.recs[S.recs.length-1];return{pr:r&&r.ext&&r.ext.praise,adv:G.i>i0||G.done>0}});
  t('P8b 第一次就點對、按得快：仍記為快（以按下那一刻計時，不含念詞的時間）',f.adv&&f.pr&&f.pr.fast===true&&f.pr.ms<1000,f);
  /* 聲調在注音中間 */
  const tz=await p.evaluate(()=>[...document.querySelectorAll('.la2zc')].slice(0,6).map(z=>{const u=z.querySelector('u'),i=z.querySelector('i');if(!u||!u.textContent)return null;const a=u.getBoundingClientRect(),b=i.getBoundingClientRect(),tr=getComputedStyle(u).transform;return{t:u.textContent,mid:Math.round((a.top+a.bottom)/2-(b.top+b.bottom)/2),tr}}).filter(Boolean));
  t('P9b 聲調符號往下移（量過字型），放在注音那一欄的中間',tz.length>0&&tz.every(x=>x.tr&&x.tr!=='none'&&x.mid>8),tz);
  const h=await p.evaluate(()=>{const sem=!!PH.sem(G.cur);LA2.phGo();return{sem,h:RE.cur&&RE.cur.hints.map(x=>x.type),said:__say.slice(-1)[0],cur:G.cur.text}});
  t('P9 提示第一步是語意線索，不念出答案（這個詞沒有語意線索時才直接指出答案）',h.h&&(h.sem?h.h[0]==='P2'&&!(h.said||'').includes(h.cur):h.h[0]==='P4_show'),h);
  /* ---------- 舊資料換算 ---------- */
  const m=await p.evaluate(async()=>{try{G.on=false;FL.end()}catch(e){}const sl=t=>new Promise(r=>setTimeout(r,t));const o={};
   delete S.set.la2a01;S.set.la2off=['A01.1','A01.3','B01.2'];const pr=LRN.cur();pr.ext=pr.ext||{};pr.ext.la2={lv:{A01:3,B01:2}};
   const ids=S.cards.filter(c=>c.lib&&c.img).slice(0,3).map(c=>c.id);const mk=(id,lv)=>({itemId:id,game:'pick',ext:{la2:{st:'A01',level:lv}}});
   const fk=[mk(ids[0],2),mk(ids[0],2),mk(ids[1],3),mk(ids[2],1)];S.recs.push(...fk);
   o.off=LA2.offList().slice();o.off2=LA2.offList().slice();o.lv=LA2.mem().lv.A01;o.b01=LA2.mem().lv.B01;o.lv2=LA2.mem().lv.A01;
   o.map=[{st:'A01',level:1},{st:'A01',level:2},{st:'A01',level:3},{st:'A01',level:3,lid:'picText'},{st:'A01',level:2,lid:'readPic'},{st:'B01',level:2}].map(LA2.lvOf);
   await sl(400);o.bak=!!(await kvGet('backup-la2off-a01v2'));o.bakLv=!!(await kvGet('backup-la2lv-a01v2-'+pr.id));
   FL.mem().range='rec';UI.navTo(1);UI.pick('quiet');LA2.flow.toLevels('A01');LA2.flow.toSetup('A01',1);LA2.go();await sl(600);const c1=LA2UI.cnt();o.c1=[c1.get(ids[0])||0,c1.get(ids[1])||0,c1.get(ids[2])||0];
   G.on=false;FL.end();S.set.la2off=[];UI.navTo(1);UI.pick('quiet');LA2.flow.toLevels('A01');LA2.flow.toSetup('A01',2);LA2.go();await sl(600);const c2=LA2UI.cnt();o.c2=[c2.get(ids[0])||0,c2.get(ids[1])||0,c2.get(ids[2])||0];G.on=false;FL.end();
   o.keep=fk.map(r=>r.ext.la2.level+(r.ext.la2.lid||'')).join();return o});
  t('M1 老師停用的層級跟著換算（舊★刪除、舊★★★→★★），其他站不動，只換一次',m.off.join()==='A01.2,B01.2'&&m.off2.join()===m.off.join(),m);
  t('M2 學生上次選的舊★★★ → 新★★；其他站不動；只換一次',m.lv===2&&m.lv2===2&&m.b01===2,m);
  t('M3 舊紀錄換算：舊★→不算、舊★★→新★、舊★★★→新★★；新紀錄看 lid',m.map.join()==='0,1,2,3,2,2',m.map);
  t('M4 換算前有備份',m.bak&&m.bakLv,m);
  t('M5 練得少的先：舊★★ 紀錄算到新★，舊★★★ 算到新★★',m.c1.join()==='2,0,0'&&m.c2.join()==='0,1,0',m);
  t('M6 舊紀錄本身沒有被改',m.keep==='2,2,3,1',m.keep);
  t('E 沒有程式錯誤',!p.errs.length,p.errs);await b.close()}
 /* ---------- 各裝置版面（iPhone、iPad 用 WebKit；Android、電腦用 Chromium）---------- */
 const DEV=[['iPhone直',webkit,{viewport:{width:390,height:844},isMobile:true,hasTouch:true},28],['Android手機直',chromium,{viewport:{width:412,height:915},isMobile:true,hasTouch:true},28],['iPad直',webkit,{viewport:{width:820,height:1180},hasTouch:true},36],['iPad橫',webkit,{viewport:{width:1180,height:820},hasTouch:true},36],['Android平板橫',chromium,{viewport:{width:1280,height:800},hasTouch:true},36],['電腦',chromium,{viewport:{width:1440,height:900}},36]];
 for(const[nm,eng,o,minF]of DEV){const b=await eng.launch();const p=await open(b,o);const bad=[];
  for(const k of[1,2,3]){await begin(p,k,5);await p.waitForTimeout(1200);
   const r=await p.evaluate(()=>{const m=$('#mid'),vh=innerHeight,vw=innerWidth,inV=e=>{const q=e.getBoundingClientRect();return q.top>=-1&&q.left>=-1&&q.bottom<=vh+1&&q.right<=vw+1&&q.width>0};
    const els=[...document.querySelectorAll('.pko'),...document.querySelectorAll('#bot .btn')].filter(e=>e.offsetParent);const ws=[...document.querySelectorAll('.la2ptw .la2z b,#la2rd .la2z b,#la2zq .la2z b')];
    return{over:m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1||document.documentElement.scrollWidth>vw+1,out:els.filter(e=>!inV(e)).map(e=>e.className+':'+e.textContent.slice(0,6)),opt:document.querySelectorAll('.pko').length,
     f:Math.min(...[...document.querySelectorAll('.la2ptw .la2z b')].map(e=>parseFloat(getComputedStyle(e).fontSize)).concat([999])),q:Math.min(...ws.map(e=>parseFloat(getComputedStyle(e).fontSize)).concat([999])),pq:(document.querySelector('#la2pq img')||{}).clientHeight||0,zoom:[...m.children].some(e=>e.style.zoom&&e.style.zoom!=='1')}});
   if(r.over||r.out.length||r.q<minF||(k===3&&(r.f<minF||r.pq<90))||r.opt!==[4,3,3][k-1])bad.push({k,...r});
   if(SHOT)await p.screenshot({path:`${SHOT}/${nm}-${'★'.repeat(k)}.png`})}
  T(`V ${nm}（${o.viewport.width}×${o.viewport.height}）三個層級都在畫面內、不用捲動、字夠大`,!bad.length&&!p.errs.length,{bad,err:p.errs});await b.close()}
 console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0)})();
