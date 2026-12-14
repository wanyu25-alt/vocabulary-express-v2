// 第 04-A 階段：短語組合站 ★ 雙元素、★★ 三元素（教師 2026-12-02 決定）
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1180,height:820},...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof LA2PH!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__z=[];const z=ZQ.play;ZQ.play=function(a){__z.push({t:Date.now(),k:a.map(x=>x.k).join('+')});return z.apply(this,arguments)}});return p};
const begin=(p,k,text)=>p.evaluate(async([k,text])=>{const sl=t=>new Promise(r=>setTimeout(r,t));__z.length=0;document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);FL.mem().range='rec';FL.setW(5);UI.pick('oral');LA2.flow.toLevels('B03');LA2.flow.toSetup('B03',k);document.querySelector('#fl_go').click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(400);
 if(text){const x=LA2PH.all().find(y=>y.say===text);G.q[G.i]={...byId(x.ids[x.ids.length-1]),_step:'speak',_sub:'obj',_ph:x,_la2:{step:1,of:1}};window.__t0=Date.now();ask();await sl(300)}__z.length=0;return G.on},[k,text]);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 let r=await p.evaluate(()=>{const a=LA2PH.all(),k={};a.forEach(x=>k[x.kind]=(k[x.kind]||0)+1);const L=LA2.st('B03').levels;return{k,b:L.map(l=>LA2.built(l)),rev:a.filter(x=>x.kind==='pa').every(x=>LA2PH.person(byId(x.ids[0]))&&!LA2PH.person(byId(x.ids[1]))),one:a.filter(x=>x.kind==='vo').every(x=>[...x.words[0]].length===1)}});
 t('P1 三種雙元素＋三元素都有短語；★、★★ 可以玩，★★★ 還在準備；人物都在前面；動作都是一個字',r.k.vo>100&&r.k.pa>100&&r.k.co>30&&r.k.pvo>100&&JSON.stringify(r.b)==='[true,true,false]'&&r.rev&&r.one,r);
 /* ★ */
 let on=await begin(p,1,'洗蘋果');r=await p.evaluate(()=>({mode:S.set.mode,cards:document.querySelectorAll('#phc .phk').length,word:document.querySelector('#word').textContent,ps:{sw:PS().sw,step:PS().step},kinds:(()=>{const s=new Set(G.q.map(c=>c._ph&&c._ph.kind));return[...s]})()}));
 t('P2 ★：兩張圖卡、不顯示答案；一輪混合三種組合',on&&r.mode==='speak'&&r.cards===2&&r.word==='？'&&r.ps.sw===3&&r.ps.step===5,r);
 await p.waitForTimeout(17500);/* v23.19.0 提示秒數從「換你說」才算，每一步多約 1.3 秒 */r=await p.evaluate(()=>({z:__z.map(x=>({d:x.t-__t0,k:x.k})),h:RE.cur.hints.map(h=>h.type)}));
 t('P3 ★：3 秒念每張圖卡，之後每 5 秒念整個短語',r.z.length>=3&&r.z[0].k==='W:洗+W:蘋果'&&r.z[0].d>=2500&&r.z[0].d<4800&&r.z[1].k==='PHR:洗蘋果'&&r.z[2].k==='PHR:洗蘋果'&&r.z[1].d-r.z[0].d>=4900&&r.h[0]==='P3_card'&&r.h.includes('P4_voice'),r);
 r=await p.evaluate(()=>{const j=a=>JSON.stringify(SK.match(a)||MV.judge(a));return{full:j(['洗蘋果']),more:j(['我要洗蘋果喔']),tone:j(['洗平鍋']),order:j(['蘋果洗']),part:j(['蘋果']),none:j(['小狗'])}});
 t('P4 判定：說到兩個詞且順序對就過；多說其他字也算；只差聲調也算；順序錯或只說一部分＝很接近；無關＝不算',r.full==='{"by":"phrase"}'&&r.more==='{"by":"phrase"}'&&r.tone==='{"by":"tone"}'&&/near/.test(r.order)&&/near/.test(r.part)&&r.none==='null',r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),n=S.recs.length,s0=S.rw.stars;for(let i=0;i<40&&(ZQ.busy||Date.now()<ASR.skipUntil+100);i++)await sl(100);__say('我要洗蘋果');await sl(1200);const x=S.recs[n]||{};return{add:S.rw.stars-s0,cls:x.sp&&x.sp.cls,ph:x.ext&&x.ext.la2&&x.ext.la2.phrase,word:document.querySelector('#word')&&document.querySelector('#word').textContent}});
 t('P5 說對：1 顆星；聽過示範記為跟著說；紀錄有短語',r.add===1&&r.cls==='ok_imitated'&&r.ph&&r.ph.text==='洗蘋果'&&r.ph.kind==='vo',r);
 on=await begin(p,1,'紅色的草莓');r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));__z.length=0;LA2PH.tap(1);await sl(200);const o={z:__z.map(x=>x.k),h:RE.cur.hints.map(h=>h.type)};const n=S.recs.length;for(let i=0;i<40&&(ZQ.busy||Date.now()<ASR.skipUntil+100);i++)await sl(100);__say('紅色的草莓');await sl(1200);const x=S.recs[n]||{};o.cls=x.sp&&x.sp.cls;return o});
 t('P6 點圖卡會念那個詞（記為提示）；之後說對記為有提示',r.z[0]==='W:草莓'&&r.h[0]==='P3_card'&&r.cls==='ok_prompted',r);
 on=await begin(p,1,'爸爸煮飯');r=await p.evaluate(()=>{SK.give('P4v','button');return{z:__z.map(x=>x.k).pop(),h:RE.cur.hints.map(h=>h.type)}});t('P8 大人按完整示範：念整個短語',r.z==='PHR:爸爸煮飯',r);
 on=await begin(p,1,'爸爸煮飯');r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),n=S.recs.length;__say('爸爸煮飯');await sl(1200);const x=S.recs[n]||{};return{cls:x.sp&&x.sp.cls,ind:x.independent}});
 t('P7 沒有提示就說對：記為自主',r.cls==='ok_indep'&&r.ind===true,r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'b03-1.png')});
 /* ★★ */
 const tx=await p.evaluate(()=>LA2PH.all().find(x=>x.kind==='pvo').say);on=await begin(p,2,tx);r=await p.evaluate(()=>({cards:document.querySelectorAll('#phc .phk').length,ps:{sw:PS().sw,step:PS().step}}));
 t('P9 ★★：三張圖卡（人物＋動作＋物品），10 秒才提示',on&&r.cards===3&&r.ps.sw===10&&r.ps.step===10,r);
 await p.waitForTimeout(33000);r=await p.evaluate(()=>({z:__z.map(x=>({d:x.t-__t0,k:x.k})),h:RE.cur.hints.map(h=>h.type),adult:!!document.querySelector('#spadult.att'),w:G.cur._ph.words}));
 t('P10 ★★：10 秒念第一張、再 10 秒念前兩張，之後不再自動念，等大人',r.z.length===2&&r.z[0].k==='W:'+r.w[0]&&r.z[1].k==='W:'+r.w[0]+'+W:'+r.w[1]&&r.z[0].d>=9500&&r.z[0].d<12000&&r.z[1].d-r.z[0].d>=9800&&r.adult&&!r.h.includes('P4_voice'),r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'b03-2.png')});
 /* 版面 */
 const bad=[];for(const [w,h] of [[390,844],[820,1180],[1366,657],[375,667]]){const q=await open(b,{viewport:{width:w,height:h},hasTouch:w<1000});for(const k of [1,2]){await begin(q,k);const x=await q.evaluate(()=>{const m=document.querySelector('#mid'),R=m.getBoundingClientRect();return{x:Math.max(m.scrollWidth-m.clientWidth,document.documentElement.scrollWidth-innerWidth),off:[...m.querySelectorAll('.phk')].filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.top<R.top-2||r.bottom>R.bottom+2||r.width<70}).length}});if(x.x>2||x.off)bad.push([w,h,k,x])}if(SHOT&&w===390)await q.screenshot({path:path.join(SHOT,'b03-phone.png')});await q.context().close()}
 t('P11 手機、iPad 直式和橫式：圖卡都在畫面內、不會太小',!bad.length,bad);
 r=await p.evaluate(()=>{const o=LA2.C.params.phraseOff,n=LA2PH.all().length;LA2.C.params.phraseOff=['黃色的香蕉'];LA2PH._all=null;const m=LA2PH.all(),has=m.some(x=>x.say==='黃色的香蕉');LA2.C.params.phraseOff=o;LA2PH._all=null;return{n,m:m.length,has}});
 t('P12 老師關閉的短語不會出現',!r.has&&r.m===r.n-1,r);
 t('P13 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));
 await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
