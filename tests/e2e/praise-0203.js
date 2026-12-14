// 2026-12-03 教師：「答對囉」只在「題目唸完後 1 秒內、第一次就按對、沒用提示」時才說；其他答對只放音效；打字、口語題不說；過關語音不變
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
const open=async b=>{const c=await b.newContext({viewport:{width:1180,height:820}});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2PZ!=='undefined'&&typeof LA2MT!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.set.vf=true});return p};
const begin=(p,sid,k)=>p.evaluate(async([sid,k])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}/* v23.7.0：★ 只念一次，不再等 1.5 秒，免得題目已經念完 */for(let i=0;i<30&&!(G.on&&(G.pk||G.sk));i++)await sl(100);return G.on},[sid,k]);
/* 等題目念完（ZQ 不再播放），再等 wait 毫秒，按下 fn；回傳之後有沒有播「答對囉」、過關語音、紀錄 */
const answer=(p,wait,fn)=>p.evaluate(async([wait,fn])=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(!G.pk||G.lock);i++)await sl(100);for(let i=0;i<60&&!ZQ.busy;i++)await sl(50);for(let i=0;i<80&&ZQ.busy;i++)await sl(50);await sl(wait);
 const a0=__al.length,n=S.recs.length,i0=G.i;await (new Function('sl','return ('+fn+')()'))(sl);await sl(1600);const al=__al.slice(a0).map(x=>x.a||'');const R=S.recs.slice(n).filter(r=>r.outcome==='correct');
 return{ok:al.filter(a=>/voice\/ok\.m4a/.test(a)).length,pass:al.filter(a=>/voice\/(pass|done)\.m4a/.test(a)).length,pr:R.length?R[R.length-1].ext.praise:null,o:R.length?R[R.length-1].outcome:null,moved:G.i!==i0||!G.on}},[wait,fn]);
const RIGHT="async()=>{PICK.choose(G.pk.opts.findIndex(o=>o.correct))}";
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 /* ---------- 聽讀 1｜詞彙認識站 ★（選圖） ---------- */
 let on=await begin(p,'A01',1);
 let r=await answer(p,300,RIGHT);t('P1 題目念完 0.3 秒就按對：說「答對囉」，紀錄 fast',on&&r.ok===1&&r.pr&&r.pr.fast===true&&r.pr.ms<1000,r);
 r=await answer(p,0,"async()=>{for(let i=0;i<120&&!G.pk.rr;i++)await sl(50);await sl(100);for(let i=0;i<80&&ZQ.busy;i++)await sl(50);await sl(2000);PICK.choose(G.pk.opts.findIndex(o=>o.correct))}");t('P2 題目念完 2 秒才按對：只有音效，不說「答對囉」（仍然答對）',r.ok===0&&r.o==='correct'&&r.pr&&r.pr.fast===false&&r.pr.ms>=2000,r);
 r=await answer(p,0,"async()=>{await sl(1800);PICK.play(1);for(let i=0;i<40&&!ZQ.busy;i++)await sl(25);for(let i=0;i<80&&ZQ.busy;i++)await sl(50);await sl(300);PICK.choose(G.pk.opts.findIndex(o=>o.correct))}");
 t('P3 按「聽題目」重播，重播念完 1 秒內按對：說「答對囉」',r.ok===1&&r.pr&&r.pr.fast===true,r);
 r=await answer(p,200,"async()=>{PICK.choose(G.pk.opts.findIndex(o=>!o.correct));await sl(450);PICK.choose(G.pk.opts.findIndex(o=>o.correct))}");
 t('P4 第一次按錯、第二次才按對（v23.17.0 起按下會先念詞，0.3 秒內不收第二下）：不說「答對囉」',r.ok===0&&r.o==='correct'&&r.pr&&r.pr.fast===false,r);
 r=await answer(p,100,"async()=>{const h=SK.order('pick').find(id=>PICK.hint(id));for(let i=0;i<60&&ZQ.busy;i++)await sl(50);PICK.choose(G.pk.opts.findIndex(o=>o.correct))}");
 t('P5 用了提示才按對：不說「答對囉」（v23.6.6 起這個詞之後會再出 3 次）',r.ok===0&&r.o==='correct'&&r.pr&&r.pr.fast===false,r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),a0=__al.length;let g=0;while(G.on&&G.done<G.n&&g++<20){for(let i=0;i<80&&G.on&&(!G.pk||G.lock);i++)await sl(100);if(!G.on||G.done>=G.n)break;for(let i=0;i<60&&ZQ.busy;i++)await sl(50);LA2PZ.base=Date.now()-300;const i0=G.i;PICK.choose(G.pk.opts.findIndex(o=>o.correct));for(let i=0;i<60&&G.on&&G.i===i0&&G.done<G.n;i++)await sl(100)}
  await sl(1600);/* v23.19.0：5 題一輪不重複，可能前一題就已過關 → 從最近的聲音找 */return{pass:__al.slice(g?a0:Math.max(0,a0-25)).filter(x=>/voice\/(pass|done)\.m4a/.test(x.a||'')).length,g}});
 t('P5b 最後一題過關：仍然說「恭喜過關」（v23.19.0 起 5 題一輪不重複）',r.pass===1,r);
 /* 題目還沒念完就按對 */
 await p.evaluate(()=>{window.__dur=2500});on=await begin(p,'A01',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));window.__dur=2500;for(let i=0;i<80&&!ZQ.busy;i++)await sl(50);const a0=__al.length,n=S.recs.length;window.__dur=180;/* v23.17.0 起按下會先念詞：念詞用短音，題目仍是 2.5 秒 */PICK.choose(G.pk.opts.findIndex(o=>o.correct));await sl(1500);
  const R=S.recs.slice(n).filter(x=>x.outcome==='correct');return{ok:__al.slice(a0).filter(x=>/voice\/ok\.m4a/.test(x.a||'')).length,pr:R[0]&&R[0].ext.praise}});
 t('P6 題目還沒念完就按對：也算快，說「答對囉」',on&&r.ok===1&&r.pr&&r.pr.fast&&r.pr.ms===0,r);
 /* 關閉老師鼓勵語音 */
 await p.evaluate(()=>{S.set.vf=false});r=await answer(p,200,RIGHT);await p.evaluate(()=>{S.set.vf=true});
 t('P7 關閉「老師鼓勵語音」：快又對也不說',r.ok===0&&r.o==='correct'&&r.pr&&r.pr.fast===true,r);
 /* ---------- 2｜語意連連看（A02 ★★） ---------- */
 on=await begin(p,'A02',2);r=await answer(p,200,"async()=>{const m=G.pk.mt;for(let i=0;i<m.L.length;i++){LA2MT.tap('L',i);await sl(120);LA2MT.tap('R',m.ans.indexOf(i));await sl(200)}await sl(800)}");
 t('P8 連連看：全部連對、沒有連錯、每次很快：說「答對囉」',on&&r.ok===1&&r.pr&&r.pr.fast===true,r);
 r=await answer(p,200,"async()=>{const m=G.pk.mt;for(let i=0;i<m.L.length;i++){LA2MT.tap('L',i);for(let k=0;k<40&&ZQ.busy;k++)await sl(50);await sl(1500);LA2MT.tap('R',m.ans.indexOf(i));await sl(200)}await sl(800)}");
 t('P9 連連看：最後一組想了 1.5 秒才連：只有音效',r.ok===0&&r.o==='correct'&&r.pr&&r.pr.fast===false,r);
 /* ---------- 口語題（教師 2026-12-09：口語題也套用 1 秒規則） ---------- */
 const SAY=(p,o)=>p.evaluate(async o=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<80&&(G.lock||!G.cur||S.set.mode!=='speak');i++)await sl(100);await sl(Math.max(0,700-(Date.now()-G.t0)));for(let i=0;i<80&&(LA2PZ.playing()||G.lock||Date.now()<ASR.skipUntil||Date.now()<(ASR.lockUntil||0)||!__srCur());i++)await sl(50);await sl(o.wait);
  const a0=__al.length,n=S.recs.length,i0=G.i;  if(o.wrong){__mic.voice(.3);await sl(400);__say('火星人');__mic.voice(0);await sl(1500)}
  if(o.teacher){await sl(300);SK.mark('correct')}else{__mic.voice(.3);await sl(400);__say(G.cur.text);await sl(200);__mic.voice(0)}
  for(let i=0;i<80&&G.i===i0;i++)await sl(50);await sl(50);const R=S.recs.slice(n).filter(r=>r.outcome==='correct');return{mode:S.set.mode,ok:__al.slice(a0).filter(x=>/voice\/ok\.m4a/.test(x.a||'')).length,pr:R.length?R[R.length-1].ext.praise:null,o:R.map(x=>x.outcome),moved:G.i!==i0}},o);
 on=await begin(p,'B01',2);
 r=await SAY(p,{wait:2200});t('P10b 口語題：2 秒以後才開口：說對了也只有音效',r.ok===0&&r.o.includes('correct')&&r.pr&&r.pr.fast===false&&r.pr.ms>1000,r);
 r=await SAY(p,{wait:200});t('P10 口語題：題目念完 1 秒內開口、第一次就說對：說「答對囉」，紀錄 by=voice',on&&r.mode==='speak'&&r.ok===1&&r.pr&&r.pr.fast===true&&r.pr.by==='voice'&&r.pr.ms<=1000,r);
 r=await SAY(p,{wait:200,wrong:1});t('P10c 口語題：第一次說錯、第二次才說對：不說「答對囉」',r.ok===0&&r.o.includes('correct')&&r.pr&&r.pr.fast===false,r);
 r=await SAY(p,{wait:200,teacher:1});t('P10d 口語題：老師按「正確說出」：不說「答對囉」',r.ok===0&&r.o.includes('correct')&&r.pr&&r.pr.fast===false,r);
 /* 打注音題答對：仍然不說 */
 on=await begin(p,'A03',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&(ZQ.busy||G.lock);i++)await sl(100);const a0=__al.length,n=S.recs.length;for(const w of K.seq)for(const x of w)kPress(x,'touch_keyboard');await sl(1800);
  const R=S.recs.slice(n);return{o:R.map(x=>x.outcome),ok:__al.slice(a0).filter(x=>/voice\/ok\.m4a/.test(x.a||'')).length}});
 t('P10e 打注音題答對：只有音效，不說「答對囉」',on&&r.o.includes('correct')&&r.ok===0,r);
 /* 其他語音不受影響：設定頁的試聽 */
 r=await p.evaluate(()=>{const a0=__al.length;AM.say('ok',{test:1});return __al.slice(a0).some(x=>/voice\/ok\.m4a/.test(x.a||''))});t('P11 設定頁試聽「答對囉」仍然會播',r,r);
 t('P12 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
