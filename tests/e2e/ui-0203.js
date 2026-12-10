// 2026-12-03 教師要求：站名編號與排列、每次隨機出題、遊戲中的「上一步」
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1180,height:820},...o});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof LA2UI!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{}});return p};
const begin=(p,sid,k,n)=>p.evaluate(async([sid,k,n])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);FL.mem().range='rec';FL.setW(n||5);UI.pick(LA2.st(sid).mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);document.querySelector('#fl_go').click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(300);return G.on},[sid,k,n]);
const pos=p=>p.evaluate(()=>[...document.querySelectorAll('.la2g:not(.la2l) .la2c')].map(e=>{const r=e.getBoundingClientRect();return{n:e.querySelector('b').textContent,x:Math.round(r.left),y:Math.round(r.top)}}));
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 for(const m of ['quiet','oral','integ']){await p.evaluate(m=>{UI.navTo(1);UI.pick(m)},m);await p.waitForTimeout(200);const a=await pos(p);
  t(`U1 ${m}：站名有 1～4 的編號，排列 1 左上、2 左下、3 右上、4 右下`,a.length===4&&a.every((x,i)=>x.n.startsWith((i+1)+'｜'))&&a[0].x===a[1].x&&a[2].x===a[3].x&&a[0].x<a[2].x&&a[0].y<a[1].y&&a[0].y===a[2].y,a);if(SHOT&&m==='quiet')await p.screenshot({path:path.join(SHOT,'u-stations.png')})}
 let a=await p.evaluate(()=>LA2.of('quiet').map(s=>s.id));t('U2 聽讀練習：注音打字站排第 2、詞彙連結站排第 3（學習站代號不變）',JSON.stringify(a)==='["A01","A03","A02","A04"]',a);
 const q=await open(b,{viewport:{width:390,height:844},hasTouch:true});await q.evaluate(()=>{UI.pick('oral')});await q.waitForTimeout(200);a=await pos(q);
 t('U3 手機一欄：由上到下 1、2、3、4',a.every((x,i)=>x.n.startsWith((i+1)+'｜'))&&a.every((x,i)=>!i||x.y>a[i-1].y),a);await q.context().close();
 /* 隨機出題 */
 const R=[];for(let i=0;i<4;i++){await begin(p,'A01',1);R.push(await p.evaluate(()=>G.q.map(c=>c.id).join()))}
 t('U4 系統推薦：每一輪的詞不一樣（不是永遠同樣 5 個）',new Set(R).size>=3,R);
 let r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));const pool=LA2.pool().filter(c=>c.img),done=new Set(pool.slice(0,pool.length-3).map(c=>c.id));
  const L={sid:'A01',lv:1},keep=S.recs;S.recs=[...pool.filter(c=>done.has(c.id)).map(c=>({itemId:c.id,ext:{la2:{st:'A01',level:1,lid:'pic4'}}}))];document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);FL.mem().range='rec';FL.setW(5);UI.pick('quiet');LA2.flow.toLevels('A01');LA2.flow.toSetup('A01',1);document.querySelector('#fl_go').click();await sl(800);
  const ids=G.q.map(c=>c.id),fresh=ids.filter(id=>!done.has(id)).length;S.recs=keep;return{fresh,n:ids.length}});
 t('U5 這個層級還沒練過的詞會先出',r.fresh===3,r);
 /* 上一步 */
 await begin(p,'B01',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),b=document.querySelector('#la2bk'),o={vis:!!b&&getComputedStyle(b).display!=='none',txt:b&&b.textContent};b.click();await sl(200);o.ask=!!document.querySelector('#hm');o.paused=G.paused;
  [...document.querySelectorAll('#hm button')].find(x=>/繼續/.test(x.textContent)).click();await sl(200);o.cont=G.on&&!G.paused;b.click();await sl(200);LA2UI.go();await sl(400);o.on=G.on;o.view=LA2.v.view;o.sid=LA2.v.sid;o.lv=LA2.v.lv;o.go=!!document.querySelector('#fl_go');o.bk=getComputedStyle(document.querySelector('#la2bk')).display;return o});
 t('U6 遊戲中有「← 上一步」：先問要不要離開，可以繼續；確定後回到這個層級的設定畫面',r.vis&&/上一步/.test(r.txt)&&r.ask&&r.paused&&r.cont&&!r.on&&r.view==='setup'&&r.sid==='B01'&&r.lv===1&&r.go&&r.bk==='none',r);
 if(SHOT){await begin(p,'A01',1);await p.screenshot({path:path.join(SHOT,'u-back.png')})}
 t('U7 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
