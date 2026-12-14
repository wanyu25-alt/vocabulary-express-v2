// 口語 ★ 引導說詞：3 秒第一個注音，之後每 5 秒（第 1 個字 → 前 2 個字 → … → 整個詞重複）＋聲調不同也算過關（教師 2026-12-02 決定）
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async b=>{const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof S!=='undefined'&&S.cards&&S.cards.length>=1000&&typeof LA2!=='undefined'&&typeof LA2O!=='undefined',null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__z=[];const z=ZQ.play;ZQ.play=function(a){__z.push({t:Date.now(),k:a.map(x=>x.k).join('+')});return z.apply(this,arguments)}});return p};
/* 開始一個層級；word 有給就把第一題換成這個詞 */
const begin=(p,sid,k,word)=>p.evaluate(async([sid,k,word])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(400);
 if(word&&S.set.mode==='speak'){const c=S.cards.find(c=>c.text===word&&c.lib);G.q[G.i]={...c,...(G.q[G.i]._step?{_step:G.q[G.i]._step,_sub:G.q[G.i]._sub,_la2:G.q[G.i]._la2}:{})};window.__t0=Date.now();ask();await sl(300)}
 __z.length=0;return G.on},[sid,k,word]);
/* 預期的提示順序 */
const plan=p=>p.evaluate(()=>{const c=G.cur,n=LA2O.n(c),a=[];/* v23.19.0：口語練習不念注音首音 */for(let k=1;k<n;k++){const x=LA2O.prefix(c,k);if(!x)break;a.push(x.map(i=>i.k).join('+'))}a.push(PH.word(c).k,PH.word(c).k);return{w:c.text,n,a}});
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 /* ---------- B01 ★ ---------- */
 let on=await begin(p,'B01',1,'蘋果');const ps=await p.evaluate(()=>({sw:PS().sw,step:PS().step,m:S.set.mode,w:G.cur.text}));t('G1 B01 ★：口說模式，先等 3 秒，之後每 5 秒一步',on&&ps.m==='speak'&&ps.sw===3&&ps.step===5&&ps.w==='蘋果',ps);
 let e=await plan(p);await p.waitForTimeout((3+6.5*(e.a.length-1))*1000+3000);let z=await p.evaluate(()=>__z.map(x=>({d:x.t-__t0,k:x.k})));
 t('G2 v23.19.0 順序：第 1 個字（不念注音） → … → 整個詞 → 整個詞（重複）',z.length>=e.a.length&&e.a.every((k,i)=>z[i].k===k),{e,z});
 t('G3 第一個提示在 3 秒後才出現（不是馬上）',z[0]&&z[0].d>=2900&&z[0].d<5000,z[0]);
 const gap=z.slice(1).map((x,i)=>x.d-z[i].d);t('G4 之後每一步間隔：聲音播完後 5 秒',gap.length>=2&&gap.every(g=>g>=4900&&g<8500),gap);
 const ui=await p.evaluate(()=>({m:(document.querySelector('#msg')||{}).textContent,adult:!!document.querySelector('#spadult.att'),h:RE.cur.hints.map(h=>h.type)}));
 t('G5 念完每個字以後不停在「需要大人幫忙」，繼續念整個詞；提示都有記錄',/跟著說/.test(ui.m)&&!ui.adult&&ui.h[0]==='P3_char'&&ui.h.filter(x=>x==='P3_char').length===e.a.length-2&&ui.h.includes('P4_voice'),ui);
 /* 說話中不插入 */
 const sp=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));__z.length=0;const iv=setInterval(()=>{MIC.lastV=performance.now();MIC.state='speaking'},100);await sl(12000);clearInterval(iv);return{during:__z.length}});
 t('G6 環境聲音（偵測到聲音但沒有辨識結果）不會延後提示',sp.during>=2,sp);
 let r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),n=S.recs.length,s0=S.rw.stars;for(let i=0;i<40&&(ZQ.busy||AM.cur||Date.now()<ASR.skipUntil+100);i++)await sl(100);const dbg={sr:!!__srCur(),zb:ZQ.busy,su:ASR.skipUntil-Date.now()};__say('蘋果');await sl(1200);const x=S.recs[n]||{};return{add:S.rw.stars-s0,cls:x.sp&&x.sp.cls,ind:x.independent,o:x.ext&&x.ext.oral&&x.ext.oral.cls,dbg}});
 t('G7 每個字都念過以後說對：記為跟著說（不算自主），仍拿 1 顆星',r.add===1&&r.cls==='ok_imitated'&&r.ind===false&&r.o==='A',r);
 /* 只念到第 1 個字就說對 */
 on=await begin(p,'B01',1,'玉米濃湯');await p.waitForTimeout(10000);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),n=S.recs.length;for(let i=0;i<200&&(LA2PS.k!=='speak'||!__srCur()||Date.now()<ASR.skipUntil+100);i++)await sl(50);const h=RE.cur.hints.map(x=>x.type);__say('玉米濃湯');await sl(1200);const x=S.recs[n]||{};return{h,cls:x.sp&&x.sp.cls,ind:x.independent}});
 t('G8 v23.19.0 聽到前面幾個字的提示就說對：記為有提示',r.h.length>=1&&r.h.every(x=>x==='P3_char')&&(r.cls==='ok_prompted'||r.cls==='ok_imitated')&&r.ind===false,r);
 /* 聲調不同 */
 on=await begin(p,'B01',1,'蘋果');r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),j=a=>JSON.stringify(MV.judge(a));const o={tone:j(['瓶鍋']),one:j(['蘋']),diff:j(['蘋狗']),same:j(['平果'])};const n=S.recs.length,s0=S.rw.stars;__say('瓶鍋');await sl(1200);const x=S.recs[n]||{};o.add=S.rw.stars-s0;o.oral=x.ext&&x.ext.oral&&[x.ext.oral.cls,x.ext.oral.by];o.ok=x.outcome;return o});
 t('G9 只差聲調（瓶鍋）算過關；只說一個字、差一個音仍是「很接近」；同音照舊',r.tone==='{"by":"tone"}'&&r.one==='{"near":true}'&&r.diff==='{"near":true}'&&r.same==='{"by":"homophone"}',r);
 t('G10 聲調接近過關：拿 1 顆星，紀錄類別 C、方式 tone',r.add===1&&r.oral&&r.oral[0]==='C'&&r.oral[1]==='tone'&&r.ok==='correct',r);
 on=await begin(p,'B01',1,'狗');r=await p.evaluate(()=>({w:G.cur.text,a:JSON.stringify(MV.judge(['夠了'])),b:JSON.stringify(MV.judge(['足夠']))}));t('G11 單字詞「狗」：單獨說「夠」算過關；包在其他詞裡（足夠）不算',r.a==='{"by":"tone"}'&&r.b!=='{"by":"tone"}',r);
 /* ★★ 不變 */
 on=await begin(p,'B01',2,'蘋果');await p.waitForTimeout(6000);r=await p.evaluate(()=>({sw:PS().sw,step:PS().step,n:__z.length,h:RE.cur.hints.length,tone:JSON.stringify(MV.judge(['瓶鍋']))}));
 t('G12 B01 ★★ 維持 15 秒、不自動提示；聲調不同也算過關',on&&r.sw===15&&!r.step&&r.n===0&&r.h===0&&r.tone==='{"by":"tone"}',r);
 /* C01 ★：選圖後說詞 */
 on=await begin(p,'C01',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const o={step:PS().step,sw:PS().sw};PICK.choose(G.pk.opts.findIndex(x=>x.correct));for(let i=0;i<60&&S.set.mode!=='speak';i++)await sl(150);o.m=S.set.mode;__z.length=0;window.__t0=Date.now();const c=G.cur,n=LA2O.n(c);o.e=[];for(let k=1;k<n;k++){const x=LA2O.prefix(c,k);if(!x)break;o.e.push(x.map(i=>i.k).join('+'))}o.e.push(PH.word(c).k);await sl((3+6.5*(o.e.length-1))*1000+3000);o.z=__z.map(x=>({d:x.t-__t0,k:x.k}));return o});
 const zk=r.z.map(x=>x.k).filter((k,i,a)=>!(i===0&&k===r.e[r.e.length-1]&&r.e[0]!==k));
 t('G13 C01 ★：選對圖片後說詞，也照（v23.19.0 不念注音） 第 1 個字 → … → 整個詞',on&&r.step===5&&r.sw===3&&r.m==='speak'&&r.e.every((k,i)=>zk[i]===k),r);
 on=await begin(p,'C01',2);r=await p.evaluate(()=>({step:PS().step,sw:PS().sw,auto:PS().auto}));t('G14 C01 ★★ 不變（15 秒、不自動）',!r.step&&r.sw===15&&r.auto==='off',r);
 on=await begin(p,'B01',1,'玉米濃湯');r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const iv=setInterval(()=>{ZQ.busy=true;MIC.lastV=performance.now()},50);await sl(16000);clearInterval(iv);ZQ.busy=false;return{n:__z.length,h:RE.cur.hints.map(x=>x.type)}});
 t('G17 播放狀態或「正在說話」卡住：10 秒後照常給提示，不會一直停住',r.n>=1&&r.h[0]==='P3_char',r);
 on=await begin(p,'B01',1,'蘋果');r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),t0=Date.now();const iv=setInterval(()=>{try{MV.voiceNoAsr();SK.arm()}catch(e){}},700);await sl(11500);clearInterval(iv);return __z.map(x=>x.t-t0)});
 t('G19 一直有環境聲音（有聲音沒辨識、其他地方要求重新計時）：仍在「換你說」後 3 秒、再 5 秒給提示（v23.19.0 從換你說才算）',r.length>=2&&r[0]<4500&&r[1]-r[0]<7800,r);
 on=await begin(p,'B01',1,'玉米濃湯');e=await plan(p);await p.waitForTimeout(21000);z=await p.evaluate(()=>__z.map(x=>x.k));
 t('G18 四個字的詞：玉 → 玉米 → 玉米濃 → 玉米濃湯（累加，v23.19.0 不念注音）',e.a.length===5&&e.a[1].split('+').length===2&&e.a[2].split('+').length===3&&e.a.slice(0,3).every((k,i)=>z[i]===k),{e,z});
 await p.evaluate(()=>{try{leave();home()}catch(e){}__z.length=0});await p.waitForTimeout(4000);t('G15 離開後不再念',await p.evaluate(()=>!__z.length));
 t('G16 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));
 await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
