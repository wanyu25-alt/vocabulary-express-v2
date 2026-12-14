// 第 04-B 階段：4｜語言理解站（A04）＋4｜語句表達站（B04）（教師 2026-12-10 決定）
// 理解站：★ 句子填空／比一比輪流、★★ 分段排列（一段一段念、4 秒發亮）、★★★ 自主排列（干擾卡、放錯後發亮）；拖曳和點選都可以；不要求麥克風
// 表達站：★ 句子補說、★★ 先排火車再說、★★★ 句子變長挑戰；小字漏說也算、只差聲調也算；一題 1 顆星
const {chromium,webkit}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,1200))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');const SHOT=process.env.SHOTS;
const open=async(b,o={})=>{const c=await b.newContext({viewport:{width:1180,height:820},...o});await c.addInitScript({content:AS});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);await p.waitForFunction(()=>typeof LA2SX!=='undefined'&&LA2SX.ok&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};window.__z=[];const z=ZQ.play;ZQ.play=function(a){__z.push({t:Date.now(),k:a.map(x=>x.k).join('+')});return z.apply(this,arguments)};
  /* 這一題的正確放法（月台卡片的順序） */
  window.__ord=()=>{const st=G.pk.sx;return st.cars.map(c=>c.fill!=null?null:st.pool.findIndex(p=>!p.used&&LA2SX.key(p)===LA2SX.key(st.it.segs[c.i]))).filter(x=>x!=null)};
  window.__wrongK=()=>{const st=G.pk.sx,n=st.cars.findIndex(c=>c.fill==null),want=st.it.segs[st.cars[n].i];return st.pool.findIndex(p=>!p.used&&LA2SX.key(p)!==LA2SX.key(want))};
  window.__next=async i0=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let k=0;k<120;k++){if(!G.on||G.done>=G.n)return 'end';/* v23.19.0：5 題一輪不重複，最後一題後是過關畫面 */if(G.i!==i0&&!G.lock&&RE.cur)return 'next';await sl(100)}return 'stuck'};
  window.__idle=async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&(ZQ.busy||SP.speaking||AM.cur||G.lock);i++)await sl(100)}});return p};
const begin=(p,sid,k,w)=>p.evaluate(async([sid,k,w])=>{const sl=t=>new Promise(r=>setTimeout(r,t)),s=LA2.st(sid);__z.length=0;document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 {const m=FL.mem();m.range='pick';m.dim='theme';m.sel=m.sel||{};m.sel.theme=MAT.dims().theme.map(x=>x.id);m.cat='all'}/* v23.17.0 起沒有系統推薦：用全部主題 */FL.setW(w||5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,k);const b=document.querySelector('#fl_go');if(b)b.click();await sl(500);for(const x of [1,0]){const g=document.querySelector('[onclick="V2.prepGo('+x+')"]');if(g){g.click();await sl(800);break}}await sl(1200);window.__t0=Date.now();return G.on},[sid,k,w]);
(async()=>{for(const[nm,eng]of[['chromium',chromium],['webkit',webkit]]){const b=await eng.launch();const p=await open(b);const t=(n,c,x)=>T(`[${nm}] ${n}`,c,x);
 /* 題庫 */
 let r=await p.evaluate(()=>{const it=LA2SX.items,bad=it.filter(x=>x.segs.some(g=>g.w&&!byId(g.w))).length,ws=new Set();it.forEach(x=>x.segs.forEach(g=>g.w&&ws.add(g.w)));const cnt={};it.forEach(x=>cnt[x.s]=(cnt[x.s]||0)+1);
  const lv={};for(const sid of ['A04','B04'])for(const l of LA2.st(sid).levels)lv[sid+l.star]={built:LA2.built(l),n:S.cards.filter(c=>LA2SX.f(c,l)).length};
  const fill=it.filter(x=>x.blank!=null),fbad=fill.filter(x=>{const a=byId(x.segs[x.blank].w);return (x.dx||[]).some(d=>{const c=byId(d);return !c||c.id===a.id})}).length;return{n:it.length,cnt,bad,ws:ws.size,lv,fbad}});
 t('S1 句子題庫 2,000 句以上、用到 900 個以上的詞；每張圖卡都有圖片；六個層級都可以玩，每層 300 個以上的詞可以出題；填空的干擾卡不是答案',r.n>=2000&&r.ws>=900&&!r.bad&&!r.fbad&&Object.values(r.lv).every(x=>x.built&&x.n>=300),r);
 /* ---------- A04 ★ ---------- */
 let on=await begin(p,'A04',1,8);/* v23.19.0：5 題一輪不重複，題數加到 8 才一定兩種題目都出 */const seen=new Set();let star0=await p.evaluate(()=>S.rw.stars);let firstOK=null,cmpOK=null,fillOK=null,wrongOK=null;
 for(let q=0;q<8;q++){r=await p.evaluate(async()=>{await __idle();const st=G.pk.sx,o={mode:st.mode,i:G.i,text:st.it.text};
   if(st.mode==='fill'){const ans=st.pool.filter(x=>x.ok>=0);o.uniq=ans.length===1&&st.pool.length===3;const a=byId(st.it.segs[st.blank].w);o.dcat=st.pool.filter(x=>x.ok<0).every(x=>byId(x.w).category!==a.category||byId(x.w).img!==a.img);
    const wk=st.pool.findIndex(x=>x.ok<0),t0=G.tries;document.querySelector(`.sxp[data-k="${wk}"]`).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));document.querySelector(`.sxp[data-k="${wk}"]`).dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));
    o.wrong=G.tries===t0+1&&st.dis.includes(wk)&&st.cars.every(c=>c.fill!=='x');const k=st.pool.findIndex(x=>x.ok>=0);LA2SX.place(k,null,'tap')}
   else{const sig=r=>r.map(g=>g.w||g.t).join();o.uniq=new Set(st.rows.map(sig)).size===st.rows.length&&st.rows.length>=2;const wk=(st.ans+1)%st.rows.length;LA2SX.row(wk);o.wrong=st.dis.includes(wk);LA2SX.row(st.ans)}
   o.go=await __next(o.i);return o});
  if(process.env.DBG)console.log('ITEM',q,JSON.stringify(r));seen.add(r.mode);if(r.mode==='fill')fillOK=(fillOK!==false)&&r.uniq&&r.dcat;else cmpOK=(cmpOK!==false)&&r.uniq;wrongOK=(wrongOK!==false)&&r.wrong&&r.go!=='stuck';if(q===0)firstOK=r}
 r=await p.evaluate(()=>({gum:__gum,stars:S.rw.stars,rec:(S.recs.filter(x=>x.ext&&x.ext.la2&&x.ext.la2.sent).pop()||{}).ext}));
 t('A1 ★ 語句辨認：「句子填空」和「比一比」輪流出',on&&seen.has('fill')&&seen.has('cmp'),[...seen]);
 t('A2 ★ 填空：三張卡只有一張對，干擾卡和答案不同類；比一比：每一組都不一樣',fillOK!==false&&cmpOK!==false,{fillOK,cmpOK,firstOK});
 t('A3 ★ 選錯：可以再選（選錯的變淡），再選對就過關，題目繼續',wrongOK===true,firstOK);
 t('A4 理解站不要求麥克風；答對有星星；紀錄有句子資料',r.gum===0&&r.stars>star0&&r.rec&&r.rec.la2.sent&&r.rec.la2.sent.id&&/fill|cmp/.test(r.rec.la2.sent.mode)&&r.rec.la2.sent.wrong===1,r);
 /* 比一比：3 秒沒選，再念一次句子 */
 for(let k=0;k<6;k++){on=await begin(p,'A04',1);const m=await p.evaluate(()=>G.pk.sx.mode);if(m==='cmp')break}
 await p.waitForTimeout(6000);r=await p.evaluate(()=>({m:G.pk.sx.mode,z:__z.map(x=>({d:x.t-__t0,k:x.k})).filter(x=>x.k.startsWith('SX:')),txt:'SX:'+G.pk.sx.it.text}));
 t('A5 ★ 念完句子 3 秒沒選，再念一次句子（只一次）',r.z.length===2&&r.z.every(x=>x.k===r.txt)&&r.z[1].d-r.z[0].d>=3000,r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'a04-1.png')});
 /* ---------- A04 ★★ ---------- */
 on=await begin(p,'A04',2);await p.waitForTimeout(800);
 r=await p.evaluate(()=>{const st=G.pk.sx,u=LA2SX.units(st.it);return{seg:st.seg,mode:st.mode,s:st.it.s,first:__z.map(x=>x.k).filter(k=>k.startsWith('SX:'))[0],u0:'SX:'+u[0].t,pool:st.pool.length,mv:st.cars.length}});
 t('A6 ★★ 分段排列：S1–S2 句子，一開始只念第一段；月台沒有干擾卡',on&&r.seg&&r.mode==='train'&&/S1|S2/.test(r.s)&&r.first===r.u0&&r.pool===r.mv,r);
 await p.waitForTimeout(4800);r=await p.evaluate(()=>{const st=G.pk.sx;return{glow:st.glow,want:__ord()[0],h:RE.cur.hints.map(h=>h.type)}});
 t('A7 ★★ 4 秒沒放：該放的卡發亮（記為提示）',r.glow>=0&&r.glow===r.want&&r.h.includes('P3_glow'),r);
 r=await p.evaluate(async()=>{const st=G.pk.sx,o={};const wk=__wrongK(),t0=G.tries;if(wk>=0){LA2SX.place(wk,null,'tap');o.bounce=G.tries===t0+1&&!st.pool[wk].used&&st.cars.every(c=>c.fill!==wk)}else o.bounce=true;
  const i0=G.i,s0=S.rw.stars;__z.length=0;for(const k of __ord()){await __idle();const e=document.querySelector(`.sxp[data-k="${k}"]`);e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));await new Promise(r=>setTimeout(r,500))}
  o.unit=__z.some(x=>x.k.startsWith('SX:'));o.go=await __next(i0);o.add=S.rw.stars-s0;const rec=S.recs.filter(x=>x.ext&&x.ext.la2&&x.ext.la2.sent).pop();o.rec=rec&&rec.ext.la2.sent;return o});
 t('A8 ★★ 放錯：卡片彈回月台、可以再試；一段一段放好後火車開走、1 顆星；紀錄是分段排列',r.bounce&&r.unit&&r.go==='next'&&r.add===1&&r.rec&&r.rec.mode==='train-seg'&&r.rec.wrong>=1,r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'a04-2.png')});
 /* ---------- A04 ★★★ ---------- */
 on=await begin(p,'A04',3);await p.waitForTimeout(600);
 r=await p.evaluate(()=>{const st=G.pk.sx;return{s:st.it.s,seg:st.seg,extra:st.pool.length-st.cars.length,z:__z.map(x=>x.k).filter(k=>k.startsWith('SX:')),txt:'SX:'+st.it.text}});
 t('A9 ★★★ 自主排列：S2–S4 句子，先念完整句；月台多 2 張干擾卡',on&&/S2|S3|S4/.test(r.s)&&!r.seg&&r.extra===2&&r.z[0]===r.txt,r);
 /* 真的用滑鼠拖曳第一張 */
 const k0=await p.evaluate(()=>__ord()[0]);const src=await p.locator(`.sxp[data-k="${k0}"]`).boundingBox(),dst=await p.locator('.sxc[data-j="0"]').boundingBox();
 await p.mouse.move(src.x+src.width/2,src.y+src.height/2);await p.mouse.down();await p.mouse.move(src.x+src.width/2+30,src.y+src.height/2-20,{steps:4});await p.mouse.move(dst.x+dst.width/2,dst.y+dst.height/2,{steps:8});await p.mouse.up();await p.waitForTimeout(300);
 r=await p.evaluate(()=>{const st=G.pk.sx;return{fill:st.cars[0].fill,how:(G.pk.ch[0]||{}).how,drag:!!document.querySelector('.sxdrag')}});
 const k1=await p.evaluate(()=>__wrongK());
 t('A10 拖曳：把圖卡拖進車廂就放進去',r.fill===k0&&r.how==='drag'&&!r.drag,r);
 /* 拖到錯的車廂 → 彈回 */
 await p.evaluate(k=>{LA2SX.place(k,null,'tap')},k1);await p.waitForTimeout(200);r=await p.evaluate(k=>{const st=G.pk.sx;return{glow:st.glow,want:__ord()[0],used:st.pool[k].used,h:RE.cur.hints.map(h=>h.type),msg:document.querySelector('#msg').textContent}},k1);
 t('A11 ★★★ 第一次放錯：卡片彈回，該放的卡發亮（記為提示）',r.glow===r.want&&!r.used&&r.h.includes('P3_glow')&&/再聽/.test(r.msg),r);
 /* 點車廂裡的卡會念詞 */
 r=await p.evaluate(()=>{__z.length=0;LA2SX.tapCar(0);return __z.map(x=>x.k)});t('A12 點車廂裡的圖卡會念那個詞',r.length===1,r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'a04-3.png')});
 r=await p.evaluate(async()=>{const i0=G.i,s0=S.rw.stars;for(const k of __ord()){await __idle();LA2SX.place(k,null,'tap');await new Promise(r=>setTimeout(r,150))}await new Promise(r=>setTimeout(r,1000));const go=!!document.querySelector('.sxtr.go');const n=await __next(i0);return{go,n,add:S.rw.stars-s0,gum:__gum}});
 t('A13 ★★★ 排好：火車開走、1 顆星；整個理解站都沒有要求麥克風',r.go&&r.n==='next'&&r.add===1&&r.gum===0,r);
 /* ---------- B04 判定 ---------- */
 on=await begin(p,'B04',1);r=await p.evaluate(async()=>{const it=LA2SX.items.find(x=>x.text==='我在客廳看電視');const c=byId(it.segs[it.segs.length-1].w);G.q[G.i]={...LA2SX.item(c,it,'grow',1,1),_fw:0};ask();await new Promise(r=>setTimeout(r,400));
  const j=a=>JSON.stringify(SK.match(a)||MV.judge(a));return{full:j(['我在客廳看電視']),nofn:j(['我客廳看電視']),more:j(['我現在在客廳看電視喔']),tone:j(['我在客聽看電示']),miss:j(['我看電視']),none:j(['小狗跑步'])}});
 t('B1 說句子判定：整句對、漏說「在」也算、多說也算、只差聲調也算；少說一個圖卡的詞＝不算過；無關＝不算',/phrase|tone/.test(r.full)&&/phrase|tone/.test(r.nofn)&&/phrase|tone/.test(r.more)&&/phrase|tone/.test(r.tone)&&!/phrase|tone/.test(r.miss)&&r.none==='null',r);
 /* ---------- B04 ★ 句子補說 ---------- */
 on=await begin(p,'B04',1);await p.waitForTimeout(700);
 r=await p.evaluate(()=>{const x=G.cur._sx,it=LA2SX.it(),from=G.cur._ph.from,pre=it.segs.slice(0,from).map(g=>g.t).join('');return{mode:x.mode,s:it.s,pre:'SX:'+pre,z:__z.map(x=>x.k),say:document.querySelectorAll('.sxc.say').length,words:G.cur._ph.words,word:document.querySelector('#word').textContent,gum:__gum}});
 t('B2 ★ 句子補說：S0–S1，先念前半句；後半句的圖卡發亮；不顯示答案',on&&r.mode==='tail'&&/S0|S1/.test(r.s)&&r.z.includes(r.pre)&&r.say===r.words.length&&r.word==='',r);
 await p.waitForTimeout(3600);r=await p.evaluate(()=>({z:__z.map(x=>({d:x.t-__t0,k:x.k})),h:RE.cur.hints.map(h=>h.type)}));
 t('B3 ★ 3 秒沒說：念後半句的第一個詞（記為提示）',r.h.includes('P3_card'),r);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),n=S.recs.length,s0=S.rw.stars;for(let i=0;i<60&&(ZQ.busy||Date.now()<ASR.skipUntil+100||!__srCur());i++)await sl(100);__say(LA2SX.it().text);await sl(1400);const x=S.recs[n]||{};return{add:S.rw.stars-s0,cls:x.sp&&x.sp.cls,sent:x.ext&&x.ext.la2&&x.ext.la2.sent}});
 t('B4 ★ 說對：1 顆星；紀錄有句子、玩法是補說',r.add===1&&/^ok/.test(r.cls)&&r.sent&&r.sent.mode==='tail',r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'b04-1.png')});
 /* 辨識失敗不算答錯 */
 on=await begin(p,'B04',1);r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),t0=G.tries;for(let i=0;i<40&&ZQ.busy;i++)await sl(100);__srErr('network');await sl(600);return{tries:G.tries-t0,on:G.on,cur:!!RE.cur}});
 t('B5 辨識失敗不算答錯',r.tries===0&&r.on,r);
 /* ---------- 注音（教師 2026-12-11：國字旁邊都要有注音） ---------- */
 r=await p.evaluate(()=>{const H=/[\u4e00-\u9fff]/,miss=new Set();let n=0;for(const it of LA2SX.items)for(const g of it.segs){if(!H.test(g.t))continue;n++;if(!/la2z/.test(LA2SX.zyG(g)))miss.add(g.t)}
  const ui=[...Object.values(LA2SX.Q),...Object.values(LA2SX.H)].filter(t=>!LA2SX.ZY[t]);return{n,miss:[...miss].slice(0,10),ui}});
 t('B12 注音：題庫裡每一段字（圖卡的詞、文字卡、小字）和題目說明都有注音',r.n>5000&&!r.miss.length&&!r.ui.length,r);
 on=await begin(p,'B04',1);await p.waitForTimeout(900);
 r=await p.evaluate(()=>{const q=document.querySelector('#mid .spq'),m=document.querySelector('#msg'),w=document.querySelector('#wst');const Z=/[\u3105-\u3129]/;
  return{q:!!(q&&q.querySelector('.la2z')),qa:q&&q.getAttribute('aria-label'),fb:[...document.querySelectorAll('#mid .sxf>b,#mid .sxtx')].filter(e=>/[\u4e00-\u9fff]/.test(e.textContent)&&!e.querySelector('.la2z')).map(e=>e.outerHTML.slice(0,200)),
   msgT:m&&m.textContent,msgZ:!!(m&&m.querySelector('.la2z')),msgPlain:m&&!Z.test(m.textContent),wst:w&&w.textContent,wstZ:!!(w&&w.querySelector('.la2z'))}});
 t('B13 說句子的畫面：題目、文字卡、小字、麥克風區的字都有注音；讀出的文字仍是原本的國字',r.q&&r.qa&&!r.fb.length&&r.msgZ&&r.msgPlain&&r.wstZ&&!/[\u3105-\u3129]/.test(r.wst),r);
 /* ---------- 念題目的時候（教師 2026-12-11「題目唸的時候應該也要算」） ---------- */
 await p.evaluate(()=>{window.__dur=2600});on=await begin(p,'B04',1);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),k=()=>G.rid+':'+G.i,busy=()=>!!(ZQ.busy||SP.speaking||AM.cur);
  for(let i=0;i<60&&!(LA2SX.qt&&LA2SX.qt.k===k()&&busy()&&__srCur());i++)await sl(50);const o={busy:busy(),s0:S.rw.stars,n:S.recs.length};__say(LA2SX.it().text);await sl(1500);
  o.add=S.rw.stars-o.s0;const x=S.recs[o.n]||{};o.cls=x.sp&&x.sp.cls;return o});
 t('B14 v23.18.0 題目還在念的時候說的不算（聽和說分開）',on&&r.busy&&r.add===0,r);
 on=await begin(p,'B04',1);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),k=()=>G.rid+':'+G.i;for(let i=0;i<80&&!(LA2SX.qt&&LA2SX.qt.k===k());i++)await sl(50);const t0=LA2SX.qt.t,first=LA2O.first()*1000;let end=0,hint=0;
  for(let i=0;i<120&&!hint;i++){if(!end&&!(ZQ.busy||SP.speaking||AM.cur))end=Date.now();if(RE.cur&&RE.cur.hints.length)hint=Date.now();await sl(50)}return{first,read:end-t0,hint:hint-t0}});
 t('B15 v23.19.0 第一個提示的等待從題目念完、出現「換你說」才算起（教師 2026-12-14），也不會打斷題目',r.hint>0&&r.hint>=r.read+r.first&&r.hint<r.read+r.first+2500&&r.read>2000,r);
 await p.evaluate(()=>{window.__dur=180});
 /* ---------- B04 ★★ 換一節再說 ---------- */
 on=await begin(p,'B04',2);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),x=G.cur._sx,it=LA2SX.it(),o={mode:S.set.mode,sx:x.mode,s:it.s,orig:it.text,say:G.cur._ph.say,on0:x.on,gum0:__gum};
  const a=it.segs.map(g=>g.w||g.t),v=LA2SX.segsOf;for(let i=0;i<120&&!x.on;i++)await sl(100);o.on=x.on;const b=v().map(g=>g.w||g.t);o.diff=a.filter((w,i)=>w!==b[i]).length;o.len=a.length===b.length;
  await sl(900);o.newCard=document.querySelectorAll('.sxc.new').length;o.z=__z.map(z=>z.k);o.audio=!!(window.P32&&P32.has?P32.has(o.say):true);
  const j=t=>JSON.stringify(SK.match([t])||MV.judge([t]));o.jNew=j(o.say);o.jOld=j(o.orig);
  const s0=S.rw.stars;for(let i=0;i<60&&(ZQ.busy||Date.now()<ASR.skipUntil+100||!__srCur());i++)await sl(100);const n=S.recs.length;__say(o.say);await sl(1400);o.add=S.rw.stars-s0;const r=S.recs[n]||{};o.sent=r.ext&&r.ext.la2&&r.ext.la2.sent;return o});
 t('B6 ★★ 換一節再說：S1–S2；先念原句，換掉剛好一節（有標記），再請孩子說新句子',on&&r.mode==='speak'&&r.sx==='swap'&&/S1|S2/.test(r.s)&&!r.on0&&r.on&&r.diff===1&&r.len&&r.newCard===1&&r.say!==r.orig&&r.z.some(k=>k.includes(r.orig))&&r.z.some(k=>k.includes('換了一節')),r);
 t('B6b 說新句子才算對、說原句不算；說對 1 顆星；紀錄有原句和新句',/phrase|tone/.test(r.jNew)&&!/phrase|tone/.test(r.jOld)&&r.add===1&&r.sent&&r.sent.mode==='swap'&&r.sent.text===r.say&&r.sent.orig===r.orig,r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'b04-2.png')});
 /* ---------- B04 ★★★ 句子變長挑戰 ---------- */
 on=await begin(p,'B04',3);await p.waitForTimeout(500);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={steps:[]},s0=S.rw.stars,of=G.cur._la2.of;o.of=of;
  for(let k=0;k<of;k++){const it=LA2SX.it();o.steps.push({s:it.s,text:it.text,k:G.cur._sx.k,nw:document.querySelectorAll('.sxc.new').length,add:S.rw.stars-s0});for(let i=0;i<50&&(ZQ.busy||Date.now()<ASR.skipUntil+100||!__srCur());i++)await sl(100);const i0=G.i;__say(it.text);await sl(300);if(k<of-1)o.n=await __next(i0);else await sl(1200)}
  o.add=S.rw.stars-s0;const L=o.steps.map(x=>x.text.length);o.longer=L.every((x,i)=>!i||x>L[i-1]);return o});
 t('B7 ★★★ 句子變長：2～3 階、一階比一階長、加掛的車廂有標記；只在最後一階給 1 顆星',on&&r.of>=2&&r.of<=3&&r.longer&&r.steps.slice(1).every(x=>x.nw>=1&&x.add===0)&&r.steps[0].add===0&&r.add===1&&/S2|S3|S4/.test(r.steps[r.of-1].s),r);
 if(SHOT)await p.screenshot({path:path.join(SHOT,'b04-3.png')});
 /* ---------- 教師關掉句子 ---------- */
 r=await p.evaluate(()=>{const c=S.cards.find(x=>LA2SX.by.get(x.id)&&LA2SX.by.get(x.id).length>=3),L=LA2SX.by.get(c.id).filter(x=>x.s!=='S0'),h=LM.panel(c.id),box=/語言理解站／語句表達站句子/.test(h);const l=LA2.st('A04').levels[2];const before=LA2SX.cands(c,l,'train').length;
  const id=LA2SX.cands(c,l,'train')[0];if(id)LA2SX.tog(id.id,false);const after=LA2SX.cands(c,l,'train').length;if(id)LA2SX.tog(id.id,true);return{box,before,after,back:LA2SX.cands(c,l,'train').length}});
 t('B8 後台詞彙詳細頁可以關掉句子；關掉的不會出現，打勾就回來',r.box&&(r.before===0||r.after===r.before-1&&r.back===r.before),r);
 /* ---------- 版面：手機、iPad、電腦 ---------- */
 const bad=[];for(const [w,h] of [[390,844],[375,667],[820,1180],[1180,820],[1366,657],[844,390]]){const q=await open(b,{viewport:{width:w,height:h},hasTouch:w<1000});
  for(const k of [1,3]){for(let tr=0;tr<3;tr++){await begin(q,'A04',k);const L=await q.evaluate(()=>G.pk.sx.mode==='cmp'?0:G.pk.sx.it.segs.length);if(k===1||L>=6)break}
   const x=await q.evaluate(()=>{const m=document.querySelector('#mid'),R=m.getBoundingClientRect(),els=[...m.querySelectorAll('.sxc,.sxp,.sxrow,.sxk')];return{x:document.documentElement.scrollWidth-innerWidth,off:els.filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.top<R.top-2||r.bottom>Math.min(R.bottom,innerHeight)+2||r.width<44}).map(e=>e.className).slice(0,3),segs:G.pk.sx.it.text}});
   if(x.x>2||x.off.length)bad.push([w,h,k,x])}
  if(SHOT&&(w===390||w===844))await q.screenshot({path:path.join(SHOT,'a04-'+w+'.png')});await q.context().close()}
 t('B9 手機、iPad、電腦（直式、橫式）：火車和月台的圖卡都在畫面內、不會太小',!bad.length,bad);
 /* Android 平板：手指點圖卡、點比一比的那一組 */
 {const q=await open(b,{viewport:{width:1280,height:800},hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'});await begin(q,'A04',3);
  const k=await q.evaluate(()=>__ord()[0]);await q.tap(`.sxp[data-k="${k}"]`);await q.waitForTimeout(300);let x=await q.evaluate(()=>({f:G.pk.sx.cars[0].fill,how:(G.pk.ch[0]||{}).how,n:G.pk.ch.length}));
  let m='';for(let i=0;i<6;i++){await begin(q,'A04',1);m=await q.evaluate(()=>G.pk.sx.mode);if(m==='cmp')break}
  const wk=await q.evaluate(()=>(G.pk.sx.ans+1)%G.pk.sx.rows.length);await q.tap(`.sxrow:nth-child(${wk+1})`);await q.waitForTimeout(300);const y=await q.evaluate(()=>({dis:G.pk.sx.dis,n:G.pk.ch.length}));
  t('B11 Android 平板：手指點一下圖卡就放進車廂（只算一次）；點比一比的一組也有反應',x.f===k&&x.how==='tap'&&x.n===1&&(m!=='cmp'||y.dis.length===1&&y.n===1),{x,m,y,wk});await q.context().close()}
 t('B10 沒有頁面錯誤',!p.errs.length,p.errs.slice(0,3));
 await b.close()}
 console.log(`\n${P} 通過 / ${F} 失敗`);process.exit(F?1:0)})().catch(e=>{console.error('CRASH',e);process.exit(2)});
