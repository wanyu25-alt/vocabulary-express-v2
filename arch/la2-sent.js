/* 詞彙特快車｜第 04-B 階段：4｜語言理解站（A04）＋4｜語句表達站（B04）（教師 2026-12-10 決定）
   句子題庫：vocab/lang/sent-bank.json（tools/make-sent.mjs 產生；SENT-REVIEW.md 給教師檢查）。
   語句結構依星級：★ S0–S1、★★ S1–S2、★★★ S2–S4（各層級 p.ss，可調整）。
   火車：圖卡放進車廂（可以拖曳，也可以點一下自己飛進下一節空車廂）；「在、的、很、因為」等小字固定在車廂之間，不用排。
   A04 ★ 語句辨認：「句子填空」（聽句子，補上少了的圖卡）和「比一比」（聽句子，選出對的那一組圖卡）輪流出。
   A04 ★★ 分段排列：一段一段念，每念一段放一張卡；4 秒沒放，該放的卡輕輕發亮（記為提示）。
   A04 ★★★ 自主排列：念完整句；月台上多 1～2 張干擾卡；第一次放錯後，該放的卡發亮。
   B04 ★ 引導表達（句子補說）：念前半句，學生說後半句；提示：3 秒念後半句第一個詞，之後每 5 秒多念一個，最後念整句。
   B04 ★★ 線索表達：先排火車（同 A04 ★★★），再說整句。
   B04 ★★★ 自主表達（句子變長挑戰）：從短句開始說，過關後火車加掛車廂，再說一次；一題 1 顆星（最後一步才給）。
   說句子：圖卡上的詞都說到、順序對就過；小字漏說也算，多說其他字也算，只差聲調也算（沿用 la2-phrase.js）。辨識失敗不算答錯。
   放錯：卡片彈回月台搖一下，可以再試，不扣分、不限時。紀錄 ext.la2.sent。教師可在詞彙詳細頁關掉句子（S.set.sentOff）。 */
if(LA2.on&&window.LA2PH){
const SX={ok:0,items:[],idx:new Map(),by:new Map(),memo:{},mc:{}};window.LA2SX=SX;const PHR=window.LA2PH;
SX.load=()=>{try{fetch('vocab/lang/sent-bank.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!Array.isArray(j.items))return;SX.items=j.items;SX.idx=new Map(j.items.map(i=>[i.id,i]));
 for(const it of j.items)for(const g of it.segs)if(g.w){if(!SX.by.has(g.w))SX.by.set(g.w,[]);const a=SX.by.get(g.w);if(!a.includes(it))a.push(it)}SX.ok=1;SX._f={}}).catch(()=>{})}catch(e){}};
SX.load();
SX.off=()=>new Set(S.set.sentOff||[]);
SX.card=id=>{const c=byId(id);return c&&c.img&&!(window.LA2H&&LA2H(c))?c:null};
SX.mov=g=>!!(g.w||g.c);
SX.wd=g=>g.w?((byId(g.w)||{}).text||g.t):g.t;   /* 判定用的詞：圖卡的詞（「甜甜的」→ 甜） */
SX.usable=it=>it.segs.every(g=>!g.w||SX.card(g.w));
/* 一句裡一節一節念的字：固定小字併到後面那張卡（最後的小字併到最後一張） */
SX.units=it=>{const u=[];let pre='';it.segs.forEach((g,i)=>{if(g.f){if(u.length&&i===it.segs.length-1)u[u.length-1].t+=g.t;else pre+=g.t;return}u.push({t:pre+g.t,i});pre=''});if(pre&&u.length)u[u.length-1].t+=pre;return u};
SX.tts=t=>({k:'SX:'+t,tts:t,src:'tts',st:'ai'});
SX.segSay=g=>g.w&&g.t===SX.wd(g)&&byId(g.w)?PH.word(byId(g.w)):SX.tts(g.t);
/* ---------- 每個層級用哪些句子 ---------- */
SX.lvKey=()=>{const r=LA2.cur();return r?r.sid+'.'+r.lv:''};
SX.mode0=l=>(l&&l.p&&l.p.sx)||'';
/* 這個詞在這個層級可以出的句子 */
SX.cands=(c,l,mode)=>{if(!SX.ok||!c||!l)return[];const ss=l.p.ss||['S1'],off=SX.off(),L=(SX.by.get(c.id)||[]).filter(it=>ss.includes(it.s)&&!off.has(it.id)&&SX.usable(it));
 const m=mode||SX.mode0(l);
 if(m==='fill')return L.filter(it=>it.blank!=null&&it.segs[it.blank].w===c.id&&(it.dx||[]).filter(SX.card).length>=2);
 if(m==='cmp')return L.filter(it=>it.s!=='S0'&&SX.alts(it).length>=1);
 if(m==='tail')return L.filter(it=>{const mv=it.segs.filter(SX.mov);return mv.length>=2&&mv[mv.length-1].w===c.id&&it.s!=='S0'});
 if(m==='grow')return L.filter(it=>it.dn&&SX.chain(it).length>=2&&SX.chain(it)[SX.chain(it).length-1].segs.some(g=>g.w===c.id));
 return L.filter(it=>it.s!=='S0'&&it.segs.filter(SX.mov).length>=2)};
SX.modes=l=>{const m=SX.mode0(l);return m==='pick'?['fill','cmp']:[m]};
SX.f=(c,l)=>{if(!SX.ok||!c||!l)return false;const k=l.p.sx+'|'+(l.p.ss||[]).join(),o=SX._f[k]||(SX._f[k]=new Map());if(o.has(c.id))return o.get(c.id);const r=SX.modes(l).some(m=>SX.cands(c,l,m).length>0);o.set(c.id,r);return r};
SX.reset=()=>{SX._f={}};
/* 變長挑戰：從最短的句子到這一句 */
SX.chain=it=>{const a=[it];let x=it;for(let k=0;k<4&&x&&x.dn;k++){x=SX.idx.get(x.dn);if(x&&SX.usable(x))a.unshift(x);else break}return a};
/* 比一比：把一張圖卡換成別的（換了就不對） */
SX.alts=it=>{const out=[];for(const [k,ids] of Object.entries(it.sw||{})){const i=+k;if(!it.segs[i]||!it.segs[i].w)continue;for(const id of ids){const d=SX.card(id);if(d&&d.id!==it.segs[i].w&&d.img!==(SX.card(it.segs[i].w)||{}).img)out.push([i,d.id])}}return out};
/* 選句子：這台裝置最近最少出過的先出（只存句子編號） */
SX.used=()=>{try{return JSON.parse(localStorage.getItem('vx2-sxu')||'{}')}catch(e){return{}}};
SX.mark=id=>{try{const u=SX.used();u[id]=Date.now();const ks=Object.keys(u);if(ks.length>3000)ks.sort((a,b)=>u[a]-u[b]).slice(0,500).forEach(k=>delete u[k]);localStorage.setItem('vx2-sxu',JSON.stringify(u))}catch(e){}};
SX.choose=(c,l,mode)=>{const L=SX.cands(c,l,mode);if(!L.length)return null;const u=SX.used(),t=Math.min(...L.map(i=>u[i.id]||0)),cs=L.filter(i=>(u[i.id]||0)===t),it=cs[Math.random()*cs.length|0];SX.mark(it.id);return it};
SX.pickMode=(c,l)=>{const ms=SX.modes(l).filter(m=>SX.cands(c,l,m).length);if(ms.length<2)return ms[0];const k=G.rid,mc=SX.mc[k]||(SX.mc[k]={});ms.sort((a,b)=>(mc[a]||0)-(mc[b]||0)||Math.random()-.5);mc[ms[0]]=(mc[ms[0]]||0)+1;return ms[0]};

/* ==================== 聽讀：A04（選圖引擎上的新畫面） ==================== */
SX.pickOn=c0=>{try{const c=c0||G.cur;if(!(G&&G.on&&c&&S.set.mode==='pick'))return false;if(c._sx)return true;const r=LA2.cur();return !!(r&&r.sid==='A04')}catch(e){return false}};
SX.st=()=>G.pk&&G.pk.sx;
SX.build=c=>{const l=LA2.curLv();let it=null,mode=null,x=c._sx;
 if(x){it=SX.idx.get(x.id);mode=x.mode}else{mode=SX.pickMode(c,l);it=mode&&SX.choose(c,l,mode)}
 if(!it)return null;const st={id:it.id,it,mode,wrong:0,taps:0,glow:-1,hints:0,dis:[],t0:Date.now()};
 const segs=it.segs,mv=segs.map((g,i)=>[g,i]).filter(([g])=>SX.mov(g));
 if(mode==='fill'){const ans=segs[it.blank],dx=shuffle((it.dx||[]).map(SX.card).filter(Boolean)).slice(0,2);st.cars=mv.map(([g,i])=>({i,fill:i===it.blank?null:'pre'}));
  st.pool=shuffle([{t:ans.t,w:ans.w,ok:it.blank},...dx.map(d=>({t:d.text,w:d.id,ok:-1}))]);return st}
 if(mode==='cmp'){const A=shuffle(SX.alts(it)),rows=[mv.map(([g])=>g)],used=new Set();
  for(const [i,id] of A){if(rows.length>=3)break;if(used.has(i)&&A.some(([j])=>!used.has(j)))continue;const r=mv.map(([g,j])=>j===i?{t:byId(id).text,w:id}:g);if(rows.some(x=>x.map(g=>g.w||g.t).join()===r.map(g=>g.w||g.t).join()))continue;rows.push(r);used.add(i)}
  if(rows.length<2)return null;const ord=shuffle(rows.map((_,k)=>k));st.rows=ord.map(k=>rows[k]);st.ans=ord.indexOf(0);return st}
 /* 火車 */
 const lv=l||{p:{}},extra=mode==='train'?Math.max(0,+(lv.p.extra||0)):0;st.seg=!!lv.p.seg&&!x;st.cars=mv.map(([g,i])=>({i,fill:null}));
 const ex=[];if(extra){const A=shuffle(SX.alts(it));for(const [i,id] of A){if(ex.length>=extra)break;if(!ex.some(e=>e.w===id)&&!mv.some(([g])=>g.w===id))ex.push({t:byId(id).text,w:id,ok:-1})}
  if(ex.length<extra){const fb=shuffle(S.cards.filter(d=>d.img&&!d.part&&!mv.some(([g])=>g.w===d.id))).slice(0,extra-ex.length);fb.forEach(d=>ex.push({t:d.text,w:d.id,ok:-1}))}}
 st.pool=shuffle([...mv.map(([g,i])=>({t:g.t,w:g.w||null,c:g.c?1:0,ok:i})),...ex]);
 if(st.seg){/* 一段一段：月台照順序以外排，但一次只念一段 */}
 return st};
{const _b=PICK.build;PICK.build=function(c){if(SX.pickOn(c)){let r=null;try{r=_b.apply(this,arguments)}catch(e){}r=r||{sub:'word',opts:[],ci:-1,ch:[],dis:new Set(),replays:0};try{r.sx=SX.build(c)}catch(e){console.warn('LA2 sent build',e)}return r}return _b.apply(this,arguments)}}
/* ---------- 畫面 ---------- */
SX.H={fill:'聽句子，補上少了的圖卡',cmp:'聽句子，選出對的那一組',train:'聽完句子，把圖卡排好',seg:'一段一段聽，把圖卡放進車廂'};
SX.hd=st=>st.mode==='train'&&st.seg?SX.H.seg:SX.H[st.mode]||SX.H.train;
SX.face=(g,cls,extra)=>{const d=g.w&&byId(g.w);return d&&d.img?`<img src="${d.img}" alt="">`:`<span class="sxtx">${esc(g.t)}</span>`};
SX.carHtml=(st,reveal)=>{const it=st.it;let h='<span class="sxeng" aria-hidden="true">🚂</span>';
 it.segs.forEach((g,i)=>{if(g.f){h+=`<span class="sxf">${esc(g.t)}</span>`;return}const j=st.cars.findIndex(c=>c.i===i),car=st.cars[j],full=reveal||(car&&car.fill!=null);
  h+=`<button class="sxc${full?' full':''}${car&&car.fill==='pre'?' pre':''}${!full&&st.next===j?' nx':''}" data-j="${j}" onclick="LA2SX.tapCar(${j})" aria-label="${full?esc(g.t):'空車廂'}">${full?SX.face(g):'<span class="sxq">？</span>'}</button>`});
 return h};
SX.show=reveal=>{const st=SX.st(),mid=$('#mid');if(!mid)return;if(!st){mid.innerHTML='<div class="box">這題目前沒有可以用的句子</div>';return}
 const it=st.it,rep=`<button class="btn alt sm" onclick="PICK.play(1)" aria-label="再聽一次">🔊</button>`;
 if(st.mode==='cmp'){mid.innerHTML=`<div class="sxw"><div class="sxh">${SX.hd(st)} ${rep}</div><div class="sxrows">${st.rows.map((r,k)=>`<button class="sxrow${st.dis.includes(k)?' dis':''}${reveal&&k===st.ans?' good':''}${reveal&&k!==st.ans?' dim':''}${st.glow===k&&!reveal?' glow':''}" onclick="LA2SX.row(${k})" aria-label="第 ${k+1} 組">${r.map(g=>`<span class="sxk">${SX.face(g)}</span>`).join('')}</button>`).join('')}</div>${reveal?`<div class="sxsen">${esc(it.text)}</div>`:''}</div>`;return}
 st.next=st.cars.findIndex(c=>c.fill==null);
 const pool=st.pool.map((p,k)=>p.used?'':`<button class="sxp${st.dis.includes(k)?' dis':''}${st.glow===k?' glow':''}" data-k="${k}" aria-label="${esc(p.t)}">${SX.face(p)}</button>`).join('');
 mid.innerHTML=`<div class="sxw"><div class="sxh">${SX.hd(st)} ${rep}</div><div class="sxtr${reveal?' go':''}">${SX.carHtml(st,reveal)}</div>${reveal?`<div class="sxsen">${esc(it.text)}</div>`:`<div class="sxpl">${pool}</div>`}</div>`;
 if(!reveal)SX.bind()};
{const _s=PICK.show;PICK.show=function(reveal){if(SX.pickOn()&&G.pk&&G.pk.sx){try{SX.show(reveal)}catch(e){console.warn('LA2 sent show',e)}return}return _s.apply(this,arguments)}}
/* ---------- 拖曳／點選 ---------- */
SX.bind=()=>{document.querySelectorAll('.sxp').forEach(b=>{b.addEventListener('pointerdown',SX.down);b.addEventListener('click',e=>e.preventDefault())})};
SX.down=e=>{const b=e.currentTarget,k=+b.dataset.k,st=SX.st();if(!st||!G.on||G.lock||G.paused||!RE.cur)return;if(e.button>0)return;
 const x0=e.clientX,y0=e.clientY;let drag=null;try{b.setPointerCapture(e.pointerId)}catch(x){}
 const mv=ev=>{const dx=ev.clientX-x0,dy=ev.clientY-y0;if(!drag&&Math.hypot(dx,dy)>12){const r=b.getBoundingClientRect();drag=b.cloneNode(true);drag.classList.add('sxdrag');drag.style.width=r.width+'px';drag.style.height=r.height+'px';document.body.appendChild(drag);b.classList.add('lift')}
  if(drag){drag.style.left=(ev.clientX-drag.offsetWidth/2)+'px';drag.style.top=(ev.clientY-drag.offsetHeight/2)+'px';document.querySelectorAll('.sxc.hov').forEach(x=>x.classList.remove('hov'));const t=SX.carAt(ev.clientX,ev.clientY);if(t)t.classList.add('hov')}};
 const up=ev=>{b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);
  if(drag){drag.remove();b.classList.remove('lift');const t=SX.carAt(ev.clientX,ev.clientY);if(t)SX.place(k,+t.dataset.j,'drag');else SX.show(false);return}
  if(ev.type==='pointerup')SX.place(k,null,'tap')};
 b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)};
SX.carAt=(x,y)=>{const els=document.elementsFromPoint?document.elementsFromPoint(x,y):[document.elementFromPoint(x,y)];for(const el of els){const c=el&&el.closest&&el.closest('.sxc');if(c&&!c.classList.contains('full'))return c}return null};
SX.key=p=>p.w||p.t;
/* 放一張卡：j＝車廂（null＝下一節空的） */
SX.place=(k,j,how)=>{const st=SX.st();if(!st||!G.on||G.lock||G.paused||!RE.cur)return;const p=st.pool[k];if(!p||p.used||st.dis.includes(k))return;st.taps++;
 if(j==null)j=st.cars.findIndex(c=>c.fill==null);const car=st.cars[j];if(!car||car.fill!=null)return;RE.input();
 const g=st.it.segs[car.i],good=SX.key(p)===SX.key(g)&&(st.mode!=='train'||!st.seg||j===st.cars.findIndex(c=>c.fill==null));
 G.pk.ch.push({k,car:j,w:p.w||p.t,ok:good,how,at:Date.now()-RE.cur.t0});
 if(good){car.fill=k;p.used=1;st.glow=-1;clearTimeout(st.gt);SX.show(false);try{SX.ding(j)}catch(e){}
  const left=st.cars.some(c=>c.fill==null);if(!left){const q=G.rid+':'+G.i;setTimeout(()=>{if(G.on&&!G.lock&&G.rid+':'+G.i===q)ok()},st.seg?900:600);return}
  if(st.mode==='train'&&st.seg)setTimeout(()=>{if(SX.st()===st&&!G.lock)SX.playUnit(st)},450);else try{PH.say([SX.segSay(g)])}catch(e){}
  if(st.seg)SX.guide(st);return}
 st.wrong++;G.tries++;wrongHit();if(st.mode==='fill')st.dis.push(k);
 SX.show(false);const e=document.querySelector(`.sxp[data-k="${k}"]`);if(e){e.classList.add('no');setTimeout(()=>e.classList.remove('no'),600)}
 const m=$('#msg');if(m){m.style.color='#2f6fe4';m.textContent=st.mode==='fill'?'再聽一聽，選另一張':'再聽一聽，這一節要放哪一張？'}
 /* 自主排列：第一次放錯後，該放的卡發亮 */
 if(st.mode==='train'&&!st.seg&&st.wrong===1){const n=st.cars.findIndex(c=>c.fill==null),want=st.cars[n]&&st.it.segs[st.cars[n].i];const kk=st.pool.findIndex(q=>!q.used&&want&&SX.key(q)===SX.key(want));if(kk>=0){st.glow=kk;st.hints++;RE.hint('P3_glow',{level:3,src:'auto',what:'放錯後，該放的圖卡發亮'});SX.show(false)}}
 LA2.phUi&&LA2.phUi()};
SX.ding=j=>{const e=document.querySelector(`.sxc[data-j="${j}"]`);if(e){e.classList.add('ding');setTimeout(()=>e.classList.remove('ding'),500)}};
SX.tapCar=j=>{const st=SX.st();if(!st||!st.cars)return;const car=st.cars[j];if(!car)return;const g=st.it.segs[car.i];if(car.fill!=null||G.lock){try{PH.say([SX.segSay(g)])}catch(e){}}};
/* 比一比：點一組 */
SX.row=k=>{const st=SX.st();if(!st||!G.on||G.lock||G.paused||!RE.cur||st.dis.includes(k))return;RE.input();st.taps++;G.pk.ch.push({row:k,ok:k===st.ans,at:Date.now()-RE.cur.t0});
 if(k===st.ans){ok();return}st.wrong++;G.tries++;st.dis.push(k);wrongHit();SX.show(false);const m=$('#msg');if(m){m.style.color='#2f6fe4';m.textContent='再聽一聽，選另一組'}};
/* 分段排列：4 秒沒放，該放的卡輕輕發亮（記為提示） */
SX.guide=st=>{clearTimeout(st.gt);const q=G.rid+':'+G.i;st.gt=setTimeout(function w(){if(SX.st()!==st||G.lock||G.rid+':'+G.i!==q)return;if(ZQ.busy||SP.speaking||AM.cur||G.paused){st.gt=setTimeout(w,300);return}
  const n=st.cars.findIndex(c=>c.fill==null),want=n>=0&&st.it.segs[st.cars[n].i],kk=want?st.pool.findIndex(p=>!p.used&&SX.key(p)===SX.key(want)):-1;if(kk>=0&&st.glow!==kk){st.glow=kk;st.hints++;RE.hint('P3_glow',{level:3,src:'auto',what:'下一張圖卡發亮'});SX.show(false)}},(LA2.C.params.sxGuide||4000))};
/* ---------- 念題目 ---------- */
SX.playUnit=st=>{const n=st.cars.findIndex(c=>c.fill==null);if(n<0)return;const u=SX.units(st.it).find(x=>x.i===st.cars[n].i);if(u)PH.say([SX.tts(u.t)])};
{const _p=PICK.play;PICK.play=function(man){if(SX.pickOn()&&G.pk&&G.pk.sx){if(!G.on||G.lock)return;const st=G.pk.sx;if(man)G.pk.replays++;
  if(st.mode==='train'&&st.seg){if(man&&st.cars.every(c=>c.fill==null))PH.say([SX.tts(st.it.text)]);else SX.playUnit(st);if(!man)SX.guide(st);return}
  PH.say([SX.tts(st.it.text)]);if(!man&&!st.a1&&(st.mode==='fill'||st.mode==='cmp')){st.a1=1;SX.again(st)}return}return _p.apply(this,arguments)}}
/* 3 秒沒選：再念一次句子（一次，同語意選擇） */
SX.again=st=>{const q=G.rid+':'+G.i,same=()=>G.on&&!G.lock&&!G.paused&&SX.st()===st&&G.rid+':'+G.i===q&&!G.pk.ch.length&&!G.pk.replays&&!st.a2&&!(RE.cur&&RE.cur.hints.length);let n=0,t=0;
 const tick=()=>{if(!same()||n++>200)return;if(!ZQ.busy&&!SP.speaking&&!AM.cur){if(!t)t=Date.now();if(Date.now()-t>=(LA2.C.params.qaRepeat||3000)){st.a2=1;PH.say([SX.tts(st.it.text)]);return}}else t=0;setTimeout(tick,150)};setTimeout(tick,400)};
/* 提示（大人按）：P4＝指出答案；其他＝再念一次 */
{const _h=PICK.hint;PICK.hint=function(id){const st=SX.pickOn()&&G.pk&&G.pk.sx;if(st){if(!G.on||G.lock||!RE.cur)return false;
  if(id==='P1')return _h.apply(this,arguments);
  if(id==='P4'){if(st.mode==='cmp'){st.glow=st.ans}else{const n=st.cars.findIndex(c=>c.fill==null),want=n>=0&&st.it.segs[st.cars[n].i];st.glow=want?st.pool.findIndex(p=>!p.used&&SX.key(p)===SX.key(want)):-1;if(want)PH.say([SX.segSay(want)])}
   st.hints++;RE.hint('P4_show',{level:4,src:'button',what:'指出答案'});G.used.voice=true;SX.show(false);return true}
  st.hints++;PH.say([SX.tts(st.it.text)]);RE.hint('P2_repeat',{level:2,src:'button',what:'再念一次句子'});G.used.voice=true;return true}return _h.apply(this,arguments)}}
/* 原本的「選錯變淡」等選項功能不適用 */
{const _c=PICK.choose;PICK.choose=function(i){if(SX.pickOn()&&G.pk&&G.pk.sx)return;return _c.apply(this,arguments)}}
/* Android：比一比的那一組，手指一碰到就算（同選擇題 la2-touch.js） */
if(window.LA2TOUCH){LA2TOUCH.SEL+=',.sxrow';LA2TOUCH.FAST+=',.sxrow'}
addEventListener('resize',()=>{try{if(SX.pickOn()&&G.pk&&G.pk.sx&&!G.lock)SX.show(false)}catch(e){}});

/* ==================== 口語：B04 ==================== */
SX.sayOn=()=>{try{return !!(G&&G.on&&G.cur&&G.cur._sx&&S.set.mode==='speak')}catch(e){return false}};
/* 判定用：哪些詞要說（補說＝後半句；其他＝整句的圖卡／文字卡） */
SX.ph=(it,mode)=>{const mv=it.segs.map((g,i)=>[g,i]).filter(([g])=>SX.mov(g));let from=0;if(mode==='tail')from=mv.length-1;
 const ks=mv.slice(from);return{kind:'sent',ids:ks.map(([g])=>g.w||null),words:ks.map(([g])=>SX.wd(g)),text:it.text,say:it.text,from:from?mv[from][1]:0}};
SX.item=(c,it,mode,step,of,extra)=>({...c,_step:'speak',_sub:'obj',_sx:{id:it.id,mode,...(extra||{})},_ph:SX.ph(it,mode),_la2:{step,of,heard:mode==='built'}});
SX.pickCards=(l,mode,n)=>{const b=LA2.pool().filter(c=>SX.cands(c,l,mode).length),sn=SNAP.pick(b);return sn?sn.cards:shuffle(b).slice(0,n)};
SX.go=(l,mode)=>()=>{const n=+S.set.n||5,ws=SX.pickCards(l,mode,n);if(!ws.length)return false;const items=[];
 ws.forEach((c,fi)=>{const it=SX.choose(c,l,mode);if(!it)return;
  if(mode==='tail')items.push({...SX.item(c,it,'tail',1,1),_fw:fi});
  else if(mode==='built'){items.push({...c,_step:'pick',_sub:'word',_sx:{id:it.id,mode:'train'},_fw:fi,_la2:{step:1,of:2}});items.push({...SX.item(c,it,'built',2,2),_fw:fi})}
  else if(mode==='grow'){const ch=SX.chain(it).slice(-3);ch.forEach((x,k)=>items.push({...SX.item(c,x,'grow',k+1,ch.length,{k,prev:k?ch[k-1].id:null}),_fw:fi}))}});
 if(!items.length)return false;S.set.mix=false;S.set.mode=mode==='built'?'listen':'speak';PH.m0=null;PH.qq={items,flow:true};save();startRound();return true};
SX.it=()=>G.cur&&G.cur._sx&&SX.idx.get(G.cur._sx.id);
/* 畫面：火車（圖卡都在車廂裡）；補說＝後半句的車廂發亮；變長＝新加的車廂有星星 */
SX.sayHtml=(reveal)=>{const x=G.cur._sx,it=SX.it();if(!it)return'';const prev=x.prev&&SX.idx.get(x.prev),old=new Set(prev?prev.segs.filter(g=>g.w||g.c).map(g=>g.w||g.t):[]),from=G.cur._ph.from||0;
 let h='<span class="sxeng" aria-hidden="true">🚂</span>';it.segs.forEach((g,i)=>{if(g.f){h+=`<span class="sxf">${esc(g.t)}</span>`;return}
  const say=x.mode==='tail'&&i>=from,nw=x.mode==='grow'&&prev&&!old.has(g.w||g.t);
  h+=`<button class="sxc full${say&&!reveal?' say':''}${nw?' new':''}" onclick="LA2SX.tapSay(${i})" aria-label="${esc(g.t)}">${SX.face(g)}</button>`});return h};
SX.Q={tail:'聽前面，說出後面',built:'說出整個句子',grow:'說出整個句子',grow2:'句子變長了，再說一次'};
SX.q=()=>{const x=G.cur._sx;return x.mode==='grow'&&x.k?SX.Q.grow2:SX.Q[x.mode]||SX.Q.built};
{const _s=showS;showS=function(reveal){const r=_s.apply(this,arguments);try{if(SX.sayOn()){const it=SX.it(),mid=$('#mid');if(it&&mid){
   mid.innerHTML=`<div class="sxw say"><div class="sxtr">${SX.sayHtml(reveal)}</div><div id="word">${reveal?esc(it.text):'？'}</div><div class="spq">${reveal?'':esc(SX.q())}</div></div>`;
   const key=G.rid+':'+G.i;if(!reveal&&SX.sk!==key){SX.sk=key;SX.intro()}}}}catch(e){console.warn('LA2 sent say show',e)}return r}}
/* 一開始念：補說＝前半句；變長第 2 步以後＝「句子變長了，再說一次」 */
SX.intro=()=>{const x=G.cur._sx,it=SX.it();if(!it)return;const q=G.rid+':'+G.i;let a=null;
 if(x.mode==='tail'){const pre=it.segs.slice(0,G.cur._ph.from).map(g=>g.t).join('');if(pre)a=[SX.tts(pre)]}
 else if(x.mode==='grow'&&x.k)a=[SX.tts(SX.Q.grow2)];
 else if(x.mode==='grow'||x.mode==='built')a=[SX.tts(SX.Q.built)];
 if(a)setTimeout(()=>{if(G.on&&!G.lock&&G.rid+':'+G.i===q)try{PH.say(a)}catch(e){}},350)};
SX.tapSay=i=>{if(!SX.sayOn()||G.lock||!RE.cur)return;const it=SX.it(),g=it&&it.segs[i];if(!g)return;PH.say([SX.segSay(g)]);RE.hint('P3_card',{level:3,src:'tap',what:'點圖卡聽詞語：'+g.t});G.used.voice=true;try{SK.ui()}catch(e){}};
/* 短語模組的圖卡：只回傳有圖片的（文字卡沒有圖） */
{const _c=PHR.cards;PHR.cards=function(){if(G&&G.cur&&G.cur._sx)return G.cur._ph.ids.map(id=>id&&byId(id)).filter(Boolean);return _c.apply(this,arguments)}}
/* 自動提示：補說＝後半句一個詞一個詞加；其他＝先念每張圖卡，再念整句（重複） */
{const _st=PHR.step;PHR.step=function(sk){if(!(G.cur&&G.cur._sx))return _st.apply(this,arguments);const L=sk.lad,it=SX.it(),x=G.cur._sx;if(!it)return;
  const mv=it.segs.filter(SX.mov),from=G.cur._ph.from||0,tail=it.segs.slice(from).filter(SX.mov);
  if(x.mode==='tail'){if(L.i<tail.length){const k=++L.i;LA2O.play(tail.slice(0,k).map(SX.segSay),'P3_card',{level:3,what:k===1?'後半句第一個詞':'後半句前 '+k+' 個詞',partial:1},'聽聽看');return}}
  else if(L.i===0){L.i=1;LA2O.play(mv.map(SX.segSay),'P3_card',{level:3,what:'每一張圖卡的詞語',partial:1},'聽聽看每一張圖卡');return}
  L.i++;sk.demo=true;if(!sk.used.includes('P4v'))sk.used.push('P4v');LA2O.play([SX.tts(it.text)],'P4_voice',{level:4,audio:'ai',what:'整句示範（自動重複）'},'跟著說說看')}}
{const _si=PHR.sayItem;PHR.sayItem=function(){if(G.cur&&G.cur._sx)return SX.tts(G.cur._ph.say);return _si.apply(this,arguments)}}
/* 句子題不念「這是什麼」，畫面提示改成「請說出句子」 */
{const _n=GV.naming;GV.naming=function(){if(G&&G.cur&&G.cur._sx)return false;return _n.apply(this,arguments)}}
{const _g=GV.say;GV.say=function(id){if(id==='what_is_this'&&G&&G.cur&&G.cur._sx&&S.set.mode==='speak')return;return _g.apply(this,arguments)}}
{const _m=asrMsg;asrMsg=function(t){if(t==='請說出圖片中的詞語'&&G&&G.cur&&G.cur._sx)t=G.cur._sx.mode==='tail'?'請說出後面的句子':'請說出整個句子';return _m.apply(this,[t,...[].slice.call(arguments,1)])}}
/* ---------- 重複出題：變長挑戰是一整組 ---------- */
if(window.LA2REP){const RP=window.LA2REP;
 const _u=RP.unit;RP.unit=function(){const c=G.cur,u=c&&c._la2;if(c&&c._sx&&u&&u.of>2&&u.step===u.of){const a=G.q.slice(G.i-u.of+1,G.i+1);if(a.length===u.of&&a.every(x=>x._sx&&x.id===c.id))return a}return _u.apply(this,arguments)};
 const _s=RP.sched;RP.sched=function(){const c=G.cur,u=c&&c._la2;if(c&&c._sx&&u&&u.of>2&&u.step<u.of)return;return _s.apply(this,arguments)}}
/* ---------- 紀錄 ---------- */
{const _c=RE.close;RE.close=function(){const c=G&&G.cur,st=SX.pickOn()&&G.pk&&G.pk.sx,it=st?st.it:(c&&c._sx?SX.it():null),x=(c&&c._sx)||{},rec=_c.apply(this,arguments);
 try{if(it&&rec&&rec.ext&&rec.ext.la2)rec.ext.la2.sent={id:it.id,s:it.s,text:it.text,mode:st?st.mode+(st.seg?'-seg':''):x.mode,step:x.k!=null?x.k+1:undefined,wrong:st?st.wrong:undefined,glow:st?st.hints:undefined,taps:st?st.taps:undefined}}catch(e){console.warn('LA2 sent rec',e)}return rec}}
/* ---------- 層級元件 ---------- */
LA2.ACT.sentPick=(s,l)=>({...FL.cPick('word',l.n,{pkN:2,pkDist:'mix'}),la2f:c=>SX.f(c,l),ok:()=>LA2.cnt(c=>SX.f(c,l),'有句子題的詞語')});
LA2.ACT.sentSay=(s,l)=>{const p=l.p,m=p.sx;return{t:l.n,ps:{hints:p.hints,auto:p.auto,sw:p.sw,step:p.step,fade:0,pkN:2,pkDist:'mix'},la2f:()=>true,ok:()=>LA2.cnt(c=>SX.f(c,l),'有句子題的詞語'),go:SX.go(l,m)}};
/* ---------- 後台詞彙詳細頁：含這個詞的句子，可以關掉 ---------- */
SX.tog=(sid,on)=>{const s=new Set(S.set.sentOff||[]);if(on)s.delete(sid);else s.add(sid);S.set.sentOff=[...s];SX.reset();save()};
{const _p=LM.panel;LM.panel=function(id){let h=_p.apply(this,arguments);try{const L=(SX.by.get(id)||[]).filter(it=>it.s!=='S0');if(L.length){const off=SX.off(),N={S1:'簡單句',S2:'加修飾',S3:'時間地點',S4:'因為所以'};
  const box=`<details class="sxbk" style="margin:6px 0"><summary>語言理解站／語句表達站句子（${L.length} 句；取消勾選就不出這句）</summary><ul style="margin:4px 0 4px 1.2em;padding:0;list-style:none;max-height:260px;overflow:auto">${L.map(it=>`<li><label><input type="checkbox" ${off.has(it.id)?'':'checked'} onchange="LA2SX.tog('${it.id}',this.checked)"> <small>［${N[it.s]||it.s}］</small>${esc(it.text)}</label></li>`).join('')}</ul></details>`;
  const k='<p><button class="btn go sm" onclick="LM.saveEd(';h=h.includes(k)?h.replace(k,box+k):h+box}}catch(e){console.warn('LA2 sent panel',e)}return h}}
(()=>{const st=document.createElement('style');st.textContent=
 '.sxw{display:flex;flex-direction:column;align-items:center;width:100%;height:100%;gap:8px;min-height:0}'+
 '.sxh{font-size:20px;font-weight:700;text-align:center;display:flex;align-items:center;gap:8px;justify-content:center}'+
 '.sxtr{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px;padding:8px 6px 14px;border-bottom:6px solid #8a94a6;border-radius:4px;max-width:100%;position:relative}'+
 '.sxtr.go{animation:sxgo 1.6s ease-in .2s forwards}@keyframes sxgo{0%{transform:none}20%{transform:translateX(-10px)}100%{transform:translateX(110vw)}}'+
 '.sxeng{font-size:44px;line-height:1;margin-right:2px;transform:scaleX(-1)}'+
 '.sxc{width:var(--sxs,96px);height:var(--sxs,96px);padding:3px;border:4px dashed #a9b4c6;border-radius:14px;background:#f6f8fb;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}'+
 '.sxc.full{border:4px solid #3d7dd8;background:#fff}.sxc.pre{border-color:#9fb6d9}.sxc.nx{border-color:#f2a93b;background:#fff7e8}.sxc.hov{border-color:#27ae60;background:#eafaf0}'+
 '.sxc.ding{animation:sxding .45s}@keyframes sxding{50%{transform:scale(1.12)}}'+
 '.sxc.say{border-color:#f2a93b;box-shadow:0 0 0 4px #f2a93b55}.sxc.new::after{content:"✨";position:absolute;top:-14px;right:-8px;font-size:20px}'+
 '.sxc img,.sxp img,.sxk img{max-width:100%;max-height:100%;object-fit:contain;pointer-events:none}'+
 '.sxq{font-size:34px;color:#a9b4c6;font-weight:700}.sxtx{font-size:clamp(22px,4vw,34px);font-weight:700;color:#253248}'+
 '.sxf{font-size:clamp(18px,3vw,26px);font-weight:700;color:#556275;padding:0 2px}'+
 '.sxpl{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:6px;min-height:0}'+
 '.sxp{width:var(--sxp,110px);height:var(--sxp,110px);padding:4px;border:4px solid #d6dde8;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}'+
 '.sxp.lift{opacity:.35}.sxp.dis{opacity:.3;pointer-events:none}.sxp.glow,.sxrow.glow{box-shadow:0 0 0 6px #2f80ed88;border-color:#2f80ed}'+
 '.sxp.no{animation:mtno .5s}.sxdrag{position:fixed;z-index:9999;pointer-events:none;opacity:.9;box-shadow:0 8px 20px #0004;transform:scale(1.05)}'+
 '.sxrows{display:flex;flex-direction:column;gap:10px;width:100%;max-width:760px;min-height:0}'+
 '.sxrow{display:flex;justify-content:center;gap:8px;padding:6px;border:4px solid #d6dde8;border-radius:16px;background:#fff;cursor:pointer}'+
 '.sxrow.dis{opacity:.3;pointer-events:none}.sxrow.good{border-color:var(--leaf)}.sxrow.dim{opacity:.35}'+
 '.sxk{width:var(--sxr,84px);height:var(--sxr,84px);display:flex;align-items:center;justify-content:center}'+
 '.sxsen{font-size:clamp(22px,4vw,32px);font-weight:700;text-align:center}'+
 '.sxw.say .sxtr{border-bottom-color:#b8c2d4}.sxw.say{justify-content:center}'+
 '@media (max-width:700px){.sxw{--sxs:64px;--sxp:76px;--sxr:60px}.sxeng{font-size:30px}.sxh{font-size:17px}}'+
 '@media (max-width:420px){.sxw{--sxs:52px;--sxp:64px;--sxr:50px}.sxc,.sxp{border-width:3px;border-radius:10px}}'+
 '@media (orientation:landscape) and (max-height:560px){.sxw{--sxs:58px;--sxp:66px;--sxr:52px;gap:4px}}'+
 '@media (prefers-reduced-motion:reduce){.sxtr.go,.sxc.ding,.sxp.no{animation:none}}';document.head.appendChild(st)})();
}
