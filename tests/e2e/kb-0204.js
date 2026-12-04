// 2026-12-04 教師：螢幕注音鍵盤比照手機／iPad 內建鍵盤位置；短語組合站、連連看圖片放大；三種畫面不用滑動
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const open=async(b,vp,mob)=>{const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:!!mob});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2KB!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.set.input='touch'});return p};
const begin=(p,sid,k)=>p.evaluate(async([sid,k])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 FL.mem().range='rec';FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(2000);return G.on},[sid,k]);
/* 讀鍵盤：每排的按鍵文字與位置 */
const kb=p=>p.evaluate(()=>{const k=document.querySelector('.la2kb');if(!k)return null;const R=e=>e.getBoundingClientRect();
 return{kind:k.dataset.kb,old:document.querySelectorAll('#bot>.tkr').length,rows:[...k.querySelectorAll('.kbr')].map(r=>[...r.querySelectorAll('.tkb')].map(b=>{const x=R(b);return{t:b.textContent,l:Math.round(x.left),r:Math.round(x.right),t0:Math.round(x.top),b:Math.round(x.bottom)}})),W:innerWidth,H:innerHeight,kl:Math.round(R(k).left),kr:Math.round(R(k).right)}});
const SIZES=[['手機',{width:390,height:660},1,'phone'],['iPad 直放',{width:820,height:1100},0,'pad'],['iPad 橫放',{width:1180,height:740},0,'pad']];
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();
 for(const [dn,vp,mob,kind] of SIZES){const p=await open(b,vp,mob);const t=(n,c,x)=>T(`[${nm}][${dn}] ${n}`,c,x);
  let on=await begin(p,'A03',1);let K=await kb(p);
  t('K1 注音打字站用對應裝置的鍵盤（'+kind+'），舊的按鍵排列已換掉，按鍵數量相同（37 個符號＋4 個聲調＋⌫＋一聲）',on&&K&&K.kind===kind&&K.old===0&&K.rows.flat().length===43,K&&{kind:K.kind,old:K.old,n:K.rows.flat().length});
  const row=s=>K.rows.findIndex(r=>r.some(x=>x.t===s)),bsRow=row('⌫'),last=K.rows[K.rows.length-1];
  t('K2 刪除鍵位置：'+(kind==='phone'?'第 4 排 ㄥ 的右邊':'第 1 排 ㄦ 的右邊'),kind==='phone'?(bsRow===3&&K.rows[3].at(-2).t==='ㄥ'&&K.rows[3].at(-1).t==='⌫'):(bsRow===0&&K.rows[0].at(-2).t==='ㄦ'&&K.rows[0].at(-1).t==='⌫'),K.rows.map(r=>r.map(x=>x.t).join('')));
  const sp=last[0],mid=(sp.l+sp.r)/2,kc=(K.kl+K.kr)/2;
  t('K3 一聲（空白鍵）在最下面一排中間，是長條',last.length===1&&/一聲/.test(sp.t)&&Math.abs(mid-kc)<(K.kr-K.kl)*.08&&(sp.r-sp.l)>(K.rows[0][0].r-K.rows[0][0].l)*4,{sp,kc});
  const first=K.rows.map(r=>r[0].l);
  t('K4 大千順序不變，每排錯開（第 2、3 排比第 1 排往右；iPad 第 4 排最右）',K.rows[0].slice(0,11).map(x=>x.t).join('')==='ㄅㄉˇˋㄓˊ˙ㄚㄞㄢㄦ'&&K.rows[1].map(x=>x.t).join('')==='ㄆㄊㄍㄐㄔㄗㄧㄛㄟㄣ'&&K.rows[2].map(x=>x.t).join('')==='ㄇㄋㄎㄑㄕㄘㄨㄜㄠㄤ'&&K.rows[3].slice(0,10).map(x=>x.t).join('')==='ㄈㄌㄏㄒㄖㄙㄩㄝㄡㄥ'&&first[1]>first[0]&&first[2]>first[1]&&(kind==='phone'?first[3]<first[1]:first[3]>first[2]),first);
  const all=K.rows.flat();t('K5 鍵盤完整在畫面內、按鍵不重疊、按鍵夠大（至少 28×34）',all.every(x=>x.l>=-1&&x.r<=K.W+1&&x.b<=K.H+1)&&K.rows.every(r=>r.every((x,i)=>!i||x.l>=r[i-1].r-1))&&K.rows.slice(0,4).flat().every(x=>x.r-x.l>=28&&x.b-x.t0>=34),{W:K.W,small:all.filter(x=>x.r-x.l<28||x.b-x.t0<34).slice(0,3)});
  /* 實際按按鍵打字、刪除 */
  const r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),down=b=>b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));for(let i=0;i<60&&(ZQ.busy||G.lock);i++)await sl(100);
   const first=K.seq[0][0],key=[...document.querySelectorAll('.la2kb .tkb')].find(b=>b.textContent===first);const n0=K.evs.length;down(key);await sl(250);const ok1=K.evs.length>n0&&K.evs.at(-1).ok===1;
   const wrong=[...document.querySelectorAll('.la2kb .tkb')].find(b=>b.textContent.length===1&&b.textContent!==K.seq[0][1]&&!/[ˊˇˋ˙]/.test(b.textContent));down(wrong);await sl(250);
   const bs=document.querySelector('.la2kb .kbbs');down(bs);await sl(250);return{ok1,evs:K.evs.slice(n0).map(e=>[e.e,e.a,e.ok])}});
  t('K6 按螢幕鍵盤可以打注音；⌫ 可以刪除',r.ok1&&r.evs.length>=2,r);
  const gp=await p.evaluate(()=>{const ac=[...document.querySelectorAll('#word.ans>.ac')],o=[];for(let i=1;i<ac.length;i++){const a=[...ac[i-1].querySelectorAll('.zs')].at(-1).getBoundingClientRect(),b=ac[i].querySelector('.zs').getBoundingClientRect();if(b.top<a.bottom-2)o.push(Math.round(b.left-a.right))}return o});
  t('K10 填答欄位：字和字之間至少留 16 像素（約 0.3 公分），不會黏在一起',gp.every(x=>x>=16&&x<=40),gp);
  if(SHOT)await p.screenshot({path:path.join(SHOT,`kb-${nm}-${kind}-${vp.width}.png`)});
  /* 不用滑動、圖片大小 */
  const lay=[];for(const [sid,k] of [['A03',1],['B03',1],['B03',2],['A02',2],['A01',2]]){await begin(p,sid,k);lay.push(await p.evaluate(sid=>{const de=document.documentElement,im=[...document.querySelectorAll('#mid img')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>2);
   return{sid,y:de.scrollHeight-innerHeight,x:de.scrollWidth-innerWidth,img:im.length?Math.round(Math.min(...im.map(r=>Math.min(r.width,r.height)))):0,out:im.filter(r=>r.bottom>innerHeight+1||r.top<0).length}},sid+'-'+k))}
  t('K7 注音打字、短語組合、連連看、詞彙認識：整個畫面不用上下左右滑動，圖片都在畫面內',lay.every(x=>x.y<=1&&x.x<=1&&!x.out),lay);
  const want={'手機':{'B03-1':140,'B03-2':90},'iPad 直放':{'B03-1':250,'B03-2':150},'iPad 橫放':{'B03-1':260,'B03-2':220,'A02-2':135}}[dn],sz=Object.fromEntries(lay.map(x=>[x.sid,x.img]));
  t('K8 短語組合站圖卡放大（雙元素、三元素）；iPad 橫放連連看圖片放大',Object.entries(want).every(([k,v])=>sz[k]>=v),{sz,want});
  t('K9 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));await p.context().close()}
 await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
