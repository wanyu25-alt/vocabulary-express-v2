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
/* 注音（教師 2026-12-11：國字旁邊都要有注音）：有圖片的詞用詞庫注音；其他字（文字卡、小字、題目說明）用 vocab/lang/sent-zy.json
   （tools/make-sent-zy.mjs 產生，破音字已對照教育部辭典；SENT-ZY-REVIEW.md 給教師檢查）。查不到就只顯示國字。 */
SX.ZY={};SX.loadZy=()=>{try{fetch('vocab/lang/sent-zy.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.zy){SX.ZY=j.zy;try{if(G&&G.on&&$('#mid .sxw')){if(SX.sayOn())showS(false);else if(SX.pickOn()&&G.pk&&G.pk.sx)SX.show(false)}}catch(e){}}}).catch(()=>{})}catch(e){}};
SX.HAN=/[\u4e00-\u9fff]/;
SX.zyT=(t,z)=>{t=String(t||'');z=z||SX.ZY[t];const tk=z?String(z).trim().split(/\s+/):[],hn=[...t].filter(c=>SX.HAN.test(c)).length;
 const A=window.LA2A1;if(!tk.length||tk.length!==hn||!A||!A.zyHtml)return esc(t);let k=0;
 return [...t].map(c=>SX.HAN.test(c)?A.zyHtml({text:c,zy:tk[k++]}):`<b class="sxzp">${esc(c)}</b>`).join('')};
SX.zyG=g=>{const c=g&&g.w&&byId(g.w),A=window.LA2A1;if(c&&c.text===g.t&&c.zy&&A&&A.toks&&A.toks(c))return A.zyHtml(c);return SX.zyT(g?g.t:'')};
SX.zySen=segs=>(segs||[]).map(SX.zyG).join('');
/* 麥克風區（#wst）和提示列（#msg）的字也加注音，只在這兩站：攔下這兩個元素的 textContent，
   讀出來仍是原本的字（其他程式比對文字不受影響），畫面上顯示有注音的版本；表裡沒有的字只顯示國字。 */
SX.TC=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
SX.zon=()=>{try{return !!(G&&G.on&&document.querySelector('#mid .sxw'))}catch(e){return false}};
SX.hook=()=>{const on=SX.zon(),B=document.body.classList;if(B.contains('sxzy')!==on)B.toggle('sxzy',on);
 for(const id of ['msg','wst']){const e=document.getElementById(id);if(!e)continue;
  if(!e._sxz){const t0=e.textContent;e._sxz={t:t0,z:null,h:null};Object.defineProperty(e,'textContent',{configurable:true,get(){const o=e._sxz;if(o.h!=null&&e.innerHTML!==o.h){o.t=SX.TC.get.call(e);o.h=null;o.z=null}return o.t},set(v){v=v==null?'':String(v);e._sxz.t=v;e._sxz.z=null;SX.zpaint(e)}})}
  SX.zpaint(e)}};
SX.zpaint=e=>{const o=e._sxz;if(!o)return;const on=SX.zon();if(o.z===on)return;o.z=on;e.innerHTML=on?SX.zyT(o.t):esc(o.t);o.h=e.innerHTML;if(on&&o.t)e.setAttribute('aria-label',o.t);else e.removeAttribute('aria-label')};
{const _u=P28.ui;P28.ui=function(){try{SX.hook()}catch(e){}return _u.apply(this,arguments)}}
SX.load();SX.loadZy();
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
 if(m==='fill')return L.filter(it=>{const i=SX.fillI(it,c);return i>=0&&(i===it.blank?SX.dxs(it).length>=2:SX.fdx(it,i).length>=2)});
 if(m==='cmp')return L.filter(it=>it.s!=='S0'&&SX.alts(it).length>=1);
 if(m==='tail')return L.filter(it=>{const mv=it.segs.filter(SX.mov);return mv.length>=2&&mv[mv.length-1].w===c.id&&it.s!=='S0'});
 if(m==='swap')return L.filter(it=>it.s!=='S0'&&SX.swapPos(it).length);
 if(m==='grow')return L.filter(it=>it.dn&&SX.chain(it).length>=2&&SX.chain(it)[SX.chain(it).length-1].segs.some(g=>g.w===c.id));
 return L.filter(it=>it.s!=='S0'&&it.segs.filter(SX.mov).length>=2)};
SX.modes=l=>{const m=SX.mode0(l);return m==='pick'?['fill','cmp']:[m]};
SX.f=(c,l)=>{if(!SX.ok||!c||!l)return false;const k=l.p.sx+'|'+(l.p.ss||[]).join(),o=SX._f[k]||(SX._f[k]=new Map());if(o.has(c.id))return o.get(c.id);const r=SX.modes(l).some(m=>SX.cands(c,l,m).length>0);o.set(c.id,r);return r};
SX.reset=()=>{SX._f={}};
/* 換一節再說（B04 ★★，教師 2026-12-11）：題庫的 vx＝換掉一節車廂後的新句子（都有錄音） */
SX.vxOk=it=>(it.vx||[]).filter(v=>!SX.alike(v.w,(it.segs[v.i]||{}).w)&&SX.card(v.w)&&it.segs[v.i]&&SX.card(it.segs[v.i].w||'')!==null);
SX.vseg=(it,v)=>it.segs.map((g,i)=>i===v.i?{t:byId(v.w).text,w:v.w}:g);
/* v23.20.0（教師 2026-12-15）換一節改成「隨機換一節」：原本只用題庫準備的換法，而且為了保留題目的詞，幾乎都換第一節（人物）。
   現在每一節都可能換：人物 → 其他人物；物品 → 這個動作可以用、也符合前面形容（例：粉紅色的櫻花 → 粉紅色的桃子）的物品；顏色 → 這個物品也會有的顏色。
   依據：語言屬性資料（acts＝這個東西可以做的動作、feat／短語＝特徵）。有形容（例：粉紅色的）時，「看」可以接任何有這個特徵的具體物品。
   連續 2 題第一次就說對、而且說得快 → 下一題一次換兩節；沒說好就回到換一節。 */
SX.GV=new Set(['看']);
SX.NOSEM=new Set(['人物','職業','身體','地點','動作','顏色','形狀','數量','時間','方位','特徵','感覺','情緒','需求','禮貌用語','其他']);
SX.FAST=6500;   /* 從念「換了一節，說說看新的句子」開始算，幾毫秒內說對算快 */
SX.meta=id=>{try{return LM.map.get(id)||{}}catch(e){return{}}};
SX.isP=id=>{try{return PHR.person(byId(id))||(SX.meta(id).sem||[]).some(x=>x==='人物'||x==='職業')}catch(e){return false}};
SX.occ=id=>(SX.meta(id).sem||[]).includes('職業');
SX.mtx=id=>{const m=SX.meta(id);return[(m.feat||[]).join('/'),(m.phrase||[]).flatMap(p=>p.with||[]).join('/')].join('/')};
SX.attr=(nid,adj)=>{const k=(adj||'').replace(/的$/,'');if(!k)return false;const t=SX.mtx(nid);let b=k.replace(/色$/,'');const rd=b.length===2&&b[0]===b[1]?b[0]:null;let T=t;if(b==='紅')T=T.replace(/粉紅/g,'');
 if(T.includes(b))return true;if(b==='粉紅'&&/粉粉/.test(t))return true;return !!(rd&&T.includes(rd))};
SX.vOk=(id,v,mod)=>{if(!v)return false;if(mod&&SX.GV.has(v))return true;const m=SX.meta(id);return (m.acts||[]).some(a=>a.w===v)||(m.phrase||[]).some(p=>p.p==='動詞+名詞'&&(p.with||[]).includes(v))};
SX.nouns=()=>{const n=(S.cards||[]).length;if(SX._nn&&SX._nnN===n)return SX._nn;SX._nnN=n;return SX._nn=(S.cards||[]).filter(d=>{const m=SX.meta(d.id);return SX.card(d.id)&&!d.part&&(m.pos||[]).includes('名詞')&&!SX.isP(d.id)&&(m.sem||[]).length&&!(m.sem||[]).some(x=>SX.NOSEM.has(x))}).map(d=>d.id)};
SX.swapPos=it=>{if(it._swp)return it._swp;const segs=it.segs,out=[],has=new Set(segs.map(g=>g.w).filter(Boolean));
 segs.forEach((g,i)=>{if(!g.w||!SX.card(g.w))return;const cur=g.w,nx=segs[i+1],pv=segs[i-1],sw=(it.sw&&it.sw[i])||[];let C=[];
  if(SX.isP(cur)){const oc=SX.occ(cur);C=oc?[]:sw.filter(id=>SX.isP(id)&&!SX.occ(id))}   /* 職業人物（警察開警車）只用題庫準備好的換法；家人換家人 */
  else if(/的$/.test(g.t)&&nx&&nx.w&&/色$/.test((byId(cur)||{}).text||''))C=sw.filter(id=>/色$/.test((byId(id)||{}).text||'')&&SX.attr(nx.w,byId(id).text));
  else if(g.t===it.o||(i===segs.length-1&&!/的$/.test(g.t))){const mod=pv&&/的$/.test(pv.t)&&pv.w?pv.t:null,P=new Set([...sw,...SX.nouns()]);
   C=[...P].filter(id=>!SX.isP(id)&&SX.vOk(id,it.v,mod)&&(!mod||SX.attr(id,mod)))}
  C=C.filter(id=>{const d=SX.card(id),o=SX.card(cur);return d&&id!==cur&&!has.has(id)&&(!o||d.img!==o.img)&&!SX.alike(id,cur)});
  if(C.length)out.push({i,ids:[...new Set(C)]})});
 for(const v of SX.vxOk(it)){let o=out.find(x=>x.i===v.i);if(!o){o={i:v.i,ids:[]};out.push(o)}if(!o.ids.includes(v.w))o.ids.push(v.w)}
 return it._swp=out};
SX.pickSwap=(it,n)=>{const P=shuffle(SX.swapPos(it).slice()),ch=[];for(const p of P){if(ch.length>=n)break;
  if(ch.some(c=>{const a=Math.min(c.i,p.i);return Math.abs(c.i-p.i)===1&&/的$/.test(it.segs[a].t)}))continue;   /* 顏色和它後面的物品不同時換 */
  ch.push({i:p.i,w:p.ids[Math.random()*p.ids.length|0]})}return ch.length?ch.sort((a,b)=>a.i-b.i):null};
SX.vsegN=(it,ch)=>it.segs.map((g,i)=>{const c=ch.find(x=>x.i===i);if(!c)return g;let t=(byId(c.w)||{}).text||g.t;if(/的$/.test(g.t)&&!/的$/.test(t))t+='的';return{t,w:c.w}});
SX.chText=(it,ch)=>{const v=ch.length===1&&(it.vx||[]).find(x=>x.i===ch[0].i&&x.w===ch[0].w);return v?v.text:SX.vsegN(it,ch).map(g=>g.t).join('')};
SX.chOf=x=>x.ch||[{i:x.i,w:x.w}];
/* 新句子沒有預先錄好的整句錄音時，改成一個詞一個詞念（每個詞都有錄音） */
SX.sayS=(t,segs)=>{try{if(window.P32&&P32.has&&!P32.has(t)&&segs&&segs.length)return segs.map(SX.segSay)}catch(e){}return[SX.tts(t)]};
SX.stk=null;SX.two=()=>!!(SX.stk&&SX.stk.rid===G.rid&&SX.stk.n>=2);
/* 變長挑戰：從最短的句子到這一句 */
SX.chain=it=>{const a=[it];let x=it;for(let k=0;k<4&&x&&x.dn;k++){x=SX.idx.get(x.dn);if(x&&SX.usable(x))a.unshift(x);else break}return a};
/* 比一比：把一張圖卡換成別的（換了就不對） */
/* 長得像的人物照片（教師 2026-12-11）：同一組的人不互相當干擾，也不互相換 */
SX.LOOK=(()=>{const m={};[['爸爸','叔叔','男人','舅舅'],['媽媽','阿姨','女人','舅媽'],['哥哥','弟弟','男孩'],['姐姐','妹妹','女孩'],['爺爺','外公'],['奶奶','外婆']].forEach((g,k)=>g.forEach(w=>m[w]=k));return m})();
SX.alike=(a,b)=>{const x=(byId(a)||{}).text,y=(byId(b)||{}).text,ga=SX.LOOK[x],gb=SX.LOOK[y];return ga!=null&&ga===gb};
SX.dxs=it=>(it.dx||[]).map(SX.card).filter(d=>d&&!SX.alike(d.id,it.segs[it.blank].w));
/* 句子填空（教師 2026-12-11）：題庫準備好的 S0 空格之外，S1 句子也可以把這個詞挖空，
   干擾卡用不同類的圖卡（和原本填空的規則一樣），讓「填空」和「比一比」比較能輪流出 */
SX.fillI=(it,c)=>{if(it.blank!=null&&it.segs[it.blank].w===c.id)return it.blank;if(it.s!=='S1')return -1;return it.segs.findIndex(g=>g.w===c.id)};
SX.fdx=(it,i)=>{if(i===it.blank)return SX.dxs(it);const a=byId(it.segs[i].w)||{},inS=new Set(it.segs.map(g=>g.w).filter(Boolean));
 const n=(S.cards||[]).length;if(!SX._img||SX._imgN!==n){SX._imgN=n;SX._img=(S.cards||[]).filter(x=>SX.card(x.id))}return SX._img.filter(d=>d.category!==a.category&&!inS.has(d.id)&&d.img!==a.img)};
SX.alts=it=>{const out=[];for(const [k,ids] of Object.entries(it.sw||{})){const i=+k;if(!it.segs[i]||!it.segs[i].w)continue;for(const id of ids){const d=SX.card(id);if(d&&d.id!==it.segs[i].w&&d.img!==(SX.card(it.segs[i].w)||{}).img&&!SX.alike(d.id,it.segs[i].w))out.push([i,d.id])}}return out};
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
 if(mode==='fill'){const bi=SX.fillI(it,c)>=0?SX.fillI(it,c):it.blank,ans=segs[bi],dx=shuffle(SX.fdx(it,bi)).slice(0,2);st.blank=bi;st.cars=mv.map(([g,i])=>({i,fill:i===bi?null:'pre'}));
  st.pool=shuffle([{t:ans.t,w:ans.w,ok:bi},...dx.map(d=>({t:d.text,w:d.id,ok:-1}))]);return st}
 if(mode==='cmp'){const A=shuffle(SX.alts(it)),rows=[segs],used=new Set(),sig=r=>r.filter(g=>!g.f).map(g=>g.w||g.t).join();
  for(const [i,id] of A){if(rows.length>=3)break;if(used.has(i)&&A.some(([j])=>!used.has(j)))continue;const r=segs.map((g,j)=>j===i?{t:byId(id).text,w:id}:g);if(rows.some(x=>sig(x)===sig(r)||x[i]&&x[i].w&&SX.alike(x[i].w,id)))continue;rows.push(r);used.add(i)}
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
SX.face=(g,cls,extra)=>{const d=g.w&&byId(g.w);return d&&d.img?`<img src="${d.img}" alt="">`:`<span class="sxtx">${SX.zyG(g)}</span>`};
/* 火車（教師 2026-12-11）：火車頭在右邊（前面），車廂由左往右照句子順序排；圖卡放在車廂的窗戶上；小字是車廂之間的小牌子 */
SX.VEH='assets/themes/nature-journey/vehicles/';
SX.train=(segs,car)=>{let h='',prev=null;segs.forEach((g,i)=>{if(g.f){h+=`<span class="sxf"><b>${SX.zyG(g)}</b></span>`;prev='f';return}
  if(prev==='w')h+='<span class="sxcp" aria-hidden="true"></span>';h+=`<span class="sxwg">${car(g,i)}</span>`;prev='w'});
 if(prev==='w')h+='<span class="sxcp" aria-hidden="true"></span>';
 return h+`<span class="sxen" aria-hidden="true"><img class="sxei" src="${SX.VEH}train-engine.webp" alt=""><img class="sxsm a" src="${SX.VEH}train-smoke.webp" alt=""><img class="sxsm b" src="${SX.VEH}train-smoke.webp" alt=""><img class="sxsm c" src="${SX.VEH}train-smoke.webp" alt=""></span>`};
SX.carHtml=(st,reveal)=>SX.train(st.it.segs,(g,i)=>{const j=st.cars.findIndex(c=>c.i===i),car=st.cars[j],full=reveal||(car&&car.fill!=null);
  return `<button class="sxc${full?' full':''}${car&&car.fill==='pre'?' pre':''}${!full&&st.next===j?' nx':''}" data-j="${j}" onclick="LA2SX.tapCar(${j})" aria-label="${full?esc(g.t):'空車廂'}">${full?SX.face(g):'<span class="sxq">？</span>'}</button>`});
/* 開進來的動畫：每一題只有第一次畫的時候 */
SX.inCls=key=>{if(SX._in===key)return'';SX._in=key;return' in'};
/* 依畫面大小決定圖卡大小：先試一排，放不下才分兩排；高度也要放得下 */
SX.fit=()=>{const w=document.querySelector('#mid .sxw'),mid=$('#mid');if(!w||!mid)return;const ps=document.body.classList.contains('p47')&&$('#p47s'),H=mid.clientHeight-6,wcs=getComputedStyle(w),W=Math.min(mid.clientWidth-10-(ps&&!parseFloat(wcs.paddingRight)?ps.offsetWidth+24:0),w.clientWidth-parseFloat(wcs.paddingLeft)-parseFloat(wcs.paddingRight)-10),tr=w.querySelector('.sxtr'),rows=w.querySelector('.sxrows');
 const need=()=>{let a=0;const ch=[...w.children];ch.forEach(c=>a+=c.offsetHeight);return a+8*(ch.length-1)+8};
 /* 置中排列時，超出左邊的部分不算在 scrollWidth 裡，所以直接加總每一節的寬度 */
 const sumW=el=>[...el.children].reduce((a,c)=>a+c.offsetWidth,0);   /* offsetWidth：不受進場縮放動畫影響 */
 const ok=()=>need()<=H&&(!tr||tr.classList.contains('wrap')||sumW(tr)+8<=W)&&(!rows||[...rows.children].every(r=>r.scrollWidth<=W+1));
 const set=x=>{w.style.setProperty('--sxs',x+'px');w.style.setProperty('--sxp',Math.round(x*.86)+'px');w.style.setProperty('--sxr',x+'px')};
 /* 兩種排法各找出最大的圖卡，選比較大的（火車分兩排、比一比改成左右排，要大很多才換） */
 const el=tr||rows,alt=tr?'wrap':'hz',best=on=>{if(!el)on=false;if(el)el.classList.toggle(alt,on);for(let x=240;x>=40;x=Math.floor(x*.94)){set(x);if(ok())return x}return 40};
 const a=best(false),b=el?best(true):0;const useB=b>a*1.3;if(el)el.classList.toggle(alt,useB);set(useB?b:a)};
/* 句子題：畫面不夠寬（直式 iPad 等）時，聲波欄不放在右邊（火車需要整個寬度），改放下方 */
{const _w=P47.wide;P47.wide=function(){if(G&&G.on&&G.cur&&G.cur._sx&&innerWidth<1000)return false;return _w.apply(this,arguments)}}
/* 口語題右邊的聲波欄出現後（P46／P47 版面），重新計算；也不要讓原本的縮小功能把火車縮小 */
/* 橫式手機（矮又寬）：句子題時把最上面的選單列收起來，題目區多 56px（「上一步」在風景列，仍可離開） */
SX.short=()=>{const w=document.querySelector('#mid .sxw'),on=!!(w&&G&&G.on&&innerHeight<500&&innerWidth>innerHeight*1.3),B=document.body.classList;if(B.contains('sxshort')!==on)B.toggle('sxshort',on)};
addEventListener('resize',()=>{try{SX.short()}catch(e){}});
{const _r=P46.run;P46.run=function(){const r=_r.apply(this,arguments);try{SX.short();const w=document.querySelector('#mid .sxw');if(w&&G.on){w.style.zoom='';SX.fit()}}catch(e){}return r}}
SX.show=reveal=>{const st=SX.st(),mid=$('#mid');if(!mid)return;if(!st){mid.innerHTML='<div class="box">這題目前沒有可以用的句子</div>';return}
 const it=st.it,rep=`<button class="btn alt sm" onclick="PICK.play(1)" aria-label="再聽一次">🔊</button>`;
 if(st.mode==='cmp'){mid.innerHTML=`<div class="sxw"><div class="sxh"><span class="sxht">${SX.zyT(SX.hd(st))}</span> ${rep}</div><div class="sxrows">${st.rows.map((r,k)=>`<button class="sxrow${st.dis.includes(k)?' dis':''}${reveal&&k===st.ans?' good':''}${reveal&&k!==st.ans?' dim':''}${st.glow===k&&!reveal?' glow':''}" onclick="LA2SX.row(${k})" aria-label="第 ${k+1} 組">${r.map(g=>g.f?`<span class="sxrf">${SX.zyG(g)}</span>`:`<span class="sxk">${SX.face(g)}</span>`).join('')}</button>`).join('')}</div>${reveal?`<div class="sxsen">${SX.zySen(it.segs)}</div>`:''}</div>`;SX.fit();return}
 st.next=st.cars.findIndex(c=>c.fill==null);
 const pool=st.pool.map((p,k)=>p.used?'':`<button class="sxp${st.dis.includes(k)?' dis':''}${st.glow===k?' glow':''}" data-k="${k}" aria-label="${esc(p.t)}">${SX.face(p)}</button>`).join('');
 mid.innerHTML=`<div class="sxw"><div class="sxh"><span class="sxht">${SX.zyT(SX.hd(st))}</span> ${rep}</div><div class="sxtr${reveal?' go':SX.inCls('p'+G.rid+':'+G.i)}">${SX.carHtml(st,reveal)}</div>${reveal?`<div class="sxsen">${SX.zySen(it.segs)}</div>`:`<div class="sxpl">${pool}</div>`}</div>`;
 SX.fit();if(!reveal)SX.bind();try{SX.hook()}catch(e){}};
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
/* v23.20.0：點圖卡念出來；「答對了／再一次喔」等詞念完才說（借用 la2-pictap.js 的 PT.hold），念的時候不被停掉 */
SX.tapSay0=items=>{const PT=window.LA2PT;let res;const pr=new Promise(r=>res=r);let ended=0;const h=PT?{k:PT.k(),v:null}:null;if(PT)PT.hold=h;
 const end=()=>{if(ended)return;ended=1;pr.done=1;if(PT&&PT.hold===h){PT.hold=null;PT.out(h)}res()};try{PH.say(items,end)}catch(e){end()}setTimeout(end,Math.max(4000,items.length*1600));pr.end=end;return pr};
SX.quiet=(S0,fn)=>{const zs=ZQ.stop;if(!S0.done)ZQ.stop=()=>{};try{fn()}finally{ZQ.stop=zs}};
/* 放一張卡：j＝車廂（null＝下一節空的） */
SX.place=(k,j,how)=>{const st=SX.st();if(!st||!G.on||G.lock||G.paused||!RE.cur)return;const p=st.pool[k];if(!p||p.used||st.dis.includes(k))return;st.taps++;
 if(j==null)j=st.cars.findIndex(c=>c.fill==null);const car=st.cars[j];if(!car||car.fill!=null)return;RE.input();
 const g=st.it.segs[car.i],good=SX.key(p)===SX.key(g)&&(st.mode!=='train'||!st.seg||j===st.cars.findIndex(c=>c.fill==null));
 /* v23.20.0（教師 2026-12-15）：點到哪一張圖卡就念哪一張（對的、錯的、最後一張都念；原本只有放對、而且不是最後一張才念） */
 const S0=SX.tapSay0([SX.segSay(p)]);
 G.pk.ch.push({k,car:j,w:p.w||p.t,ok:good,how,at:Date.now()-RE.cur.t0});
 if(good){car.fill=k;p.used=1;st.glow=-1;clearTimeout(st.gt);SX.show(false);try{SX.ding(j)}catch(e){}
  const left=st.cars.some(c=>c.fill==null);if(!left){const q=G.rid+':'+G.i;setTimeout(()=>{if(G.on&&!G.lock&&G.rid+':'+G.i===q)SX.quiet(S0,ok)},st.seg?900:600);return}
  if(st.mode==='train'&&st.seg)S0.then(()=>setTimeout(()=>{if(SX.st()===st&&!G.lock)SX.playUnit(st)},250));
  if(st.seg)SX.guide(st);return}
 st.wrong++;G.tries++;SX.quiet(S0,wrongHit);if(st.mode==='fill')st.dis.push(k);
 SX.show(false);const e=document.querySelector(`.sxp[data-k="${k}"]`);if(e){e.classList.add('no');setTimeout(()=>e.classList.remove('no'),600)}
 const m=$('#msg');if(m){m.style.color='#2f6fe4';m.textContent=st.mode==='fill'?'再聽一聽，選另一張':'再聽一聽，這一節要放哪一張？'}
 /* 自主排列：第一次放錯後，該放的卡發亮 */
 if(st.mode==='train'&&!st.seg&&st.wrong===1){const n=st.cars.findIndex(c=>c.fill==null),want=st.cars[n]&&st.it.segs[st.cars[n].i];const kk=st.pool.findIndex(q=>!q.used&&want&&SX.key(q)===SX.key(want));if(kk>=0){st.glow=kk;st.hints++;RE.hint('P3_glow',{level:3,src:'auto',what:'放錯後，該放的圖卡發亮'});SX.show(false)}}
 LA2.phUi&&LA2.phUi()};
SX.ding=j=>{const e=document.querySelector(`.sxc[data-j="${j}"]`);if(e){e.classList.add('ding');setTimeout(()=>e.classList.remove('ding'),500)}};
SX.tapCar=j=>{const st=SX.st();if(!st||!st.cars)return;const car=st.cars[j];if(!car)return;const g=st.it.segs[car.i];if(car.fill!=null||G.lock){try{PH.say([SX.segSay(g)])}catch(e){}}};
/* 比一比：點一組 */
SX.row=k=>{const st=SX.st();if(!st||!G.on||G.lock||G.paused||!RE.cur||st.dis.includes(k))return;RE.input();st.taps++;G.pk.ch.push({row:k,ok:k===st.ans,at:Date.now()-RE.cur.t0});
 const S0=SX.tapSay0((st.rows[k]||[]).map(SX.segSay));
 if(k===st.ans){SX.quiet(S0,ok);return}st.wrong++;G.tries++;st.dis.push(k);SX.quiet(S0,wrongHit);SX.show(false);const m=$('#msg');if(m){m.style.color='#2f6fe4';m.textContent='再聽一聽，選另一組'}};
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
addEventListener('resize',()=>{try{if(SX.pickOn()&&G.pk&&G.pk.sx&&!G.lock)SX.show(false);else if(document.querySelector('#mid .sxw'))SX.fit()}catch(e){}});

/* ==================== 口語：B04 ==================== */
SX.sayOn=()=>{try{return !!(G&&G.on&&G.cur&&G.cur._sx&&S.set.mode==='speak')}catch(e){return false}};
/* 判定用：哪些詞要說（補說＝後半句；其他＝整句的圖卡／文字卡） */
SX.ph=(it,mode)=>{const mv=it.segs.map((g,i)=>[g,i]).filter(([g])=>SX.mov(g));let from=0;if(mode==='tail')from=mv.length-1;
 const ks=mv.slice(from);return{kind:'sent',ids:ks.map(([g])=>g.w||null),si:ks.map(([g,i])=>i),words:ks.map(([g])=>SX.wd(g)),text:it.text,say:it.text,from:from?mv[from][1]:0}};
SX.item=(c,it,mode,step,of,extra)=>({...c,_step:'speak',_sub:'obj',_sx:{id:it.id,mode,...(extra||{})},_ph:SX.ph(it,mode),_la2:{step,of,heard:mode==='built'}});
SX.pickCards=(l,mode,n)=>{const b=LA2.pool().filter(c=>SX.cands(c,l,mode).length),sn=SNAP.pick(b);return sn?sn.cards:shuffle(b).slice(0,n)};
SX.go=(l,mode)=>()=>{const n=+S.set.n||5,ws=SX.pickCards(l,mode,n);if(!ws.length)return false;const items=[];
 ws.forEach((c,fi)=>{const it=SX.choose(c,l,mode);if(!it)return;
  if(mode==='tail')items.push({...SX.item(c,it,'tail',1,1),_fw:fi});
  else if(mode==='built'){items.push({...c,_step:'pick',_sub:'word',_sx:{id:it.id,mode:'train'},_fw:fi,_la2:{step:1,of:2}});items.push({...SX.item(c,it,'built',2,2),_fw:fi})}
  else if(mode==='swap'){const ch=SX.pickSwap(it,1);if(!ch)return;const nit={...it,segs:SX.vsegN(it,ch),text:SX.chText(it,ch)};
   items.push({...c,_step:'speak',_sub:'obj',_sx:{id:it.id,mode:'swap',i:ch[0].i,w:ch[0].w,ch,on:false},_ph:SX.ph(nit,'swap'),_la2:{step:1,of:1},_fw:fi})}
  else if(mode==='grow'){const ch=SX.chain(it).slice(-3);ch.forEach((x,k)=>items.push({...SX.item(c,x,'grow',k+1,ch.length,{k,prev:k?ch[k-1].id:null}),_fw:fi}))}});
 if(!items.length)return false;S.set.mix=false;S.set.mode=mode==='built'?'listen':'speak';PH.m0=null;PH.qq={items,flow:true};save();startRound();return true};
SX.it=()=>G.cur&&G.cur._sx&&SX.idx.get(G.cur._sx.id);
SX.sayText=()=>G.cur&&G.cur._ph?G.cur._ph.say:'';
/* 畫面：火車（圖卡都在車廂裡）；補說＝後半句的車廂發亮；變長＝新加的車廂有星星 */
SX.sayHtml=(reveal)=>{const x=G.cur._sx,it=SX.it();if(!it)return'';const prev=x.prev&&SX.idx.get(x.prev),old=new Set(prev?prev.segs.filter(g=>g.w||g.c).map(g=>g.w||g.t):[]),from=G.cur._ph.from||0;
 return SX.train(SX.segsOf(),(g,i)=>{const say=x.mode==='tail'&&i>=from,nw=x.mode==='grow'&&prev&&!old.has(g.w||g.t)||x.mode==='swap'&&x.on&&SX.chOf(x).some(c=>c.i===i);
  return `<button class="sxc full${say&&!reveal?' say':''}${nw?' new':''}" data-i="${i}" onclick="LA2SX.tapSay(${i})" aria-label="${esc(g.t)}">${SX.face(g)}</button>`})};
SX.segsOf=()=>{const it=SX.it(),x=G.cur&&G.cur._sx;if(!it)return[];if(x&&x.mode==='swap'&&x.on)return SX.vsegN(it,SX.chOf(x));return it.segs};
SX.Q={swap0:'先聽一聽這一句',swap:'換了一節，說說看新的句子',swap2:'換了兩節，說說看新的句子',tail:'聽前面，說出後面',built:'說出整個句子',grow:'說出整個句子',grow2:'句子變長了，再說一次'};
SX.q=()=>{const x=G.cur._sx;if(x.mode==='swap')return x.on?(SX.chOf(x).length>1?SX.Q.swap2:SX.Q.swap):SX.Q.swap0;return x.mode==='grow'&&x.k?SX.Q.grow2:SX.Q[x.mode]||SX.Q.built};
{const _s=showS;showS=function(reveal){const r=_s.apply(this,arguments);try{if(SX.sayOn()){const it=SX.it(),mid=$('#mid');if(it&&mid){
   mid.innerHTML=`<div class="sxw say"><div class="sxtr${reveal?' go':SX.inCls('s'+G.rid+':'+G.i)}">${SX.sayHtml(reveal)}</div><div id="word" class="sxwd" aria-label="${reveal?esc(SX.sayText()):''}">${reveal?SX.zySen(SX.segsOf()):''}</div><div class="spq" aria-label="${reveal?'':esc(SX.q())}">${reveal?'':SX.zyT(SX.q())}</div></div>`;SX.fit();
   try{SX.hook()}catch(e){}const key=G.rid+':'+G.i;if(!reveal&&SX.sk!==key){SX.sk=key;SX.intro()}}}}catch(e){console.warn('LA2 sent say show',e)}return r}}
/* 一開始念：補說＝前半句；變長第 2 步以後＝「句子變長了，再說一次」 */
SX.intro=()=>{const x=G.cur._sx,it=SX.it();if(!it)return;const q=G.rid+':'+G.i;let a=null;
 if(x.mode==='swap'&&!x.on){if(!x.dyn){x.dyn=1;if(SX.two()){let it2=it,ch=SX.pickSwap(it,2);
   /* 這一句只有一節可以換：改用同一個詞、可以換兩節的另一句 */
   if(!(ch&&ch.length===2)){try{const A=shuffle(SX.cands(byId(G.cur.id)||G.cur,LA2.curLv(),'swap').filter(y=>y.id!==it.id));for(const y of A){const c2=SX.pickSwap(y,2);if(c2&&c2.length===2){it2=y;ch=c2;break}}}catch(e){}}
   if(ch&&ch.length===2){x.ch=ch;x.i=ch[0].i;x.w=ch[0].w;G.cur._ph=SX.ph({...it2,segs:SX.vsegN(it2,ch),text:SX.chText(it2,ch)},'swap');if(it2!==it){x.id=it2.id;it=it2;try{showS(false)}catch(e){}}}}}SX.swapRun(q,it);return}
 if(x.mode==='tail'){const pre=it.segs.slice(0,G.cur._ph.from).map(g=>g.t).join('');if(pre)a=[SX.tts(pre)]}
 else if(x.mode==='grow'&&x.k)a=[SX.tts(SX.Q.grow2)];
 else if(x.mode==='grow'||x.mode==='built')a=[SX.tts(SX.Q.built)];
 if(a)setTimeout(()=>{if(G.on&&!G.lock&&G.rid+':'+G.i===q)try{SX.qMark(q);PH.say(a)}catch(e){}},350)};
/* 換一節：先念原句，念完後那一節車廂退出、新的車廂開進來，再請孩子說新的句子 */
SX.swapRun=(q,it)=>{const same=()=>G.on&&!G.lock&&G.rid+':'+G.i===q&&G.cur._sx&&!G.cur._sx.on,idle=()=>!ZQ.busy&&!SP.speaking&&!AM.cur;
 setTimeout(()=>{if(!same())return;try{PH.say([SX.tts(it.text)])}catch(e){}let n=0,t=0;
  const tick=()=>{if(!same()||n++>120)return;if(idle()){if(!t)t=Date.now();if(Date.now()-t>=600){SX.swapDo(q);return}}else t=0;setTimeout(tick,150)};setTimeout(tick,500)},450)};
SX.swapDo=q=>{const x=G.cur._sx;SX.chOf(x).forEach(c=>{const e=document.querySelector(`#mid .sxc[data-i="${c.i}"]`);if(e)e.classList.add('out')});
 setTimeout(()=>{if(!(G.on&&!G.lock&&G.rid+':'+G.i===q))return;x.on=true;try{showS(false)}catch(e){}SX.chOf(x).forEach(c=>{const n=document.querySelector(`#mid .sxc[data-i="${c.i}"]`);if(n)n.classList.add('swin')});
  try{if(window.SK&&G.sk&&G.sk.lad)G.sk.lad.t0=Date.now()}catch(e){}setTimeout(()=>{if(G.on&&!G.lock&&G.rid+':'+G.i===q)try{SX.qMark(q);PH.say([SX.tts(SX.q())])}catch(e){}},500)},550)};
/* 念題目時（教師 2026-12-11「題目唸的時候應該也要算」）：
   1. 念題目的時候孩子就說出來，也算答對（題目不會念出答案，所以不會把喇叭的聲音當成孩子說的；換一節的原句和新句子不同）。
   2. 第一個提示的 5 秒從開始念題目就算起；題目還沒念完不會插話，念完才給提示。
   換一節：從念「換了一節，說說看新的句子」開始算（換之前孩子還不知道新句子）。 */
SX.qt=null;
SX.qMark=q=>{SX.qt={k:q,t:Date.now()};try{LA2O.ppStart()}catch(e){}};
{const _a=LA2O.arm;LA2O.arm=function(){const sk=G.sk;try{if(sk&&G.cur&&G.cur._sx&&SX.sayOn()&&!(sk.lad&&sk.lad.i)){clearTimeout(sk.t);const q=G.rid+':'+G.i,x=G.cur._sx;
   let n=0;const w=()=>{if(G.sk!==sk||!G.on||G.lock||(sk.lad&&sk.lad.i))return;
    if(!(SX.qt&&SX.qt.k===q)||(x.mode==='swap'&&!x.on)){if(++n>(x.mode==='swap'?150:25)){_a.call(LA2O);return}sk.t=setTimeout(w,200);return}
    /* v23.19.0：題目念完、畫面換成「換你說」才開始算第一個提示的秒數（念題目時說的已經不算，不再從開始念題目算起） */
    _a.call(LA2O)};
   sk.t=setTimeout(w,150);return}}catch(e){console.warn('LA2 sent arm',e)}return _a.apply(this,arguments)}}
SX.tapSay=i=>{if(!SX.sayOn()||G.lock||!RE.cur)return;const g=SX.segsOf()[i];if(!g)return;PH.say([SX.segSay(g)]);RE.hint('P3_card',{level:3,src:'tap',what:'點圖卡聽詞語：'+g.t});G.used.voice=true;try{SK.ui()}catch(e){}};
/* 短語模組的圖卡：只回傳有圖片的（文字卡沒有圖） */
{const _c=PHR.cards;PHR.cards=function(){if(G&&G.cur&&G.cur._sx)return G.cur._ph.ids.map(id=>id&&byId(id)).filter(Boolean);return _c.apply(this,arguments)}}
/* 自動提示：補說＝後半句一個詞一個詞加；其他＝先念每張圖卡，再念整句（重複） */
{const _st=PHR.step;PHR.step=function(sk){if(!(G.cur&&G.cur._sx))return _st.apply(this,arguments);const L=sk.lad,it=SX.it(),x=G.cur._sx;if(!it)return;
  const mv=it.segs.filter(SX.mov),from=G.cur._ph.from||0,tail=it.segs.slice(from).filter(SX.mov);
  if(x.mode==='swap'){if(!x.on)return;if(L.i===0){L.i=1;const gs=SX.chOf(x).map(c=>SX.segsOf()[c.i]).filter(Boolean);LA2O.play(gs.map(SX.segSay),'P3_card',{level:3,what:'新換上的車廂：'+gs.map(g=>g.t).join('、'),partial:1},'聽聽看新的車廂');return}
   L.i++;sk.demo=true;if(!sk.used.includes('P4v'))sk.used.push('P4v');LA2O.play(SX.sayS(G.cur._ph.say,SX.segsOf()),'P4_voice',{level:4,audio:'ai',what:'新句子示範（自動重複）'},'跟著說說看');return}
  if(x.mode==='tail'){if(L.i<tail.length){const k=++L.i;LA2O.play(tail.slice(0,k).map(SX.segSay),'P3_card',{level:3,what:k===1?'後半句第一個詞':'後半句前 '+k+' 個詞',partial:1},'聽聽看');return}}
  else if(L.i===0){L.i=1;/* v23.19.0：已經打勾的車廂不再念，只念還沒說對的，並在車廂下面顯示詞語 */
   const ph=G.cur._ph,hs=new Set([...PHR.hit()].map(i=>ph.si?ph.si[i]:i)),rest=it.segs.map((g,j)=>[g,j]).filter(([g,j])=>SX.mov(g)&&!hs.has(j)),use=rest.length?rest:it.segs.map((g,j)=>[g,j]).filter(([g])=>SX.mov(g));
   use.forEach(([g,j])=>{try{PHR.lab(document.querySelector('#mid .sxc[data-i="'+j+'"]'),g.t)}catch(e){}});
   LA2O.play(use.map(([g])=>SX.segSay(g)),'P3_card',{level:3,what:use.length===mv.length?'每一張圖卡的詞語':'還沒說對的圖卡',partial:1},use.length===mv.length?'聽聽看每一張圖卡':'聽聽看這幾張圖卡');return}
  L.i++;sk.demo=true;if(!sk.used.includes('P4v'))sk.used.push('P4v');LA2O.play([SX.tts(it.text)],'P4_voice',{level:4,audio:'ai',what:'整句示範（自動重複）'},'跟著說說看')}}
/* v23.20.0（教師 2026-12-15）：句子很長時，辨識常常把話切成好幾段、或和前一次混在一起，整句一次對上很難。
   ① 語句表達站各層級：這一題累計打勾的詞全部說到了，就算過關（不用同一次說完整句；紀錄 by:'sent_acc'）。
   ② 自主表達（句子變長）：有說到一半以上的詞、而且新加上的車廂都說到了，就算過關（紀錄 by:'sent_part'，part／of＝說到幾個詞）。 */
SX.acc=alts=>{if(!(G.cur&&G.cur._sx&&SX.sayOn()))return null;const ph=G.cur._ph,n=ph.words.length,s=new Set(PHR.hit());PHR.hits(alts).forEach(i=>s.add(i));if(n&&s.size>=n)return{by:'sent_acc'};
 const x=G.cur._sx,it=SX.it();if(x.mode!=='grow'||!it)return null;const prev=x.prev&&SX.idx.get(x.prev),old=new Set(prev?prev.segs.filter(SX.mov).map(g=>g.w||g.t):[]);
 const nw=ph.words.map((w,i)=>i).filter(i=>{const g=it.segs[ph.si[i]];return prev&&g&&!old.has(g.w||g.t)});
 return s.size>=Math.max(1,Math.ceil(n/2))&&nw.every(i=>s.has(i))?{by:'sent_part',part:s.size,of:n}:null};
{const _m=SK.match;SK.match=function(alts){const r=_m.apply(this,arguments);if(r&&r.by)return r;try{const a=SX.acc(alts);if(a){if(RE.cur)RE.cur.sentBy=a;return a}}catch(e){console.warn('LA2 sent acc',e)}return r}}
{const _c=RE.close;RE.close=function(){const sb=RE.cur&&RE.cur.sentBy,rec=_c.apply(this,arguments);try{if(rec&&sb){rec.ext=rec.ext||{};rec.ext.sentBy=sb}}catch(e){}return rec}}
{const _si=PHR.sayItem;PHR.sayItem=function(){if(G.cur&&G.cur._sx){const a=G.cur._sx.mode==='swap'?SX.sayS(G.cur._ph.say,SX.segsOf()):[SX.tts(G.cur._ph.say)];return a.length===1?a[0]:a}return _si.apply(this,arguments)}}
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
 try{if(rec&&x.mode==='swap'&&x.on){const q=G.rid+':'+G.i,ms=SX.qt&&SX.qt.k===q?Date.now()-SX.qt.t:null,good=rec.outcome==='correct'&&!(rec.hints||[]).length&&ms!=null&&ms<=SX.FAST,p0=SX.stk&&SX.stk.rid===G.rid?SX.stk.n:0;
  SX.stk={rid:G.rid,n:good?p0+1:0};rec.ext=rec.ext||{};rec.ext.swap={ch:SX.chOf(x).map(c=>({i:c.i,w:c.w,t:(byId(c.w)||{}).text})),n:SX.chOf(x).length,ms,fast:good}}}catch(e){console.warn('LA2 swap streak',e)}
 try{if(it&&rec&&rec.ext&&rec.ext.la2)rec.ext.la2.sent={id:it.id,s:it.s,text:x.mode==='swap'?c._ph.say:it.text,orig:x.mode==='swap'?it.text:undefined,mode:st?st.mode+(st.seg?'-seg':''):x.mode,step:x.k!=null?x.k+1:undefined,wrong:st?st.wrong:undefined,glow:st?st.hints:undefined,taps:st?st.taps:undefined}}catch(e){console.warn('LA2 sent rec',e)}return rec}}
/* ---------- 層級元件 ---------- */
LA2.ACT.sentPick=(s,l)=>({...FL.cPick('word',l.n,{pkN:2,pkDist:'mix'}),la2f:c=>SX.f(c,l),ok:()=>LA2.cnt(c=>SX.f(c,l),'有句子題的詞語')});
LA2.ACT.sentSay=(s,l)=>{const p=l.p,m=p.sx;return{t:l.n,ps:{hints:p.hints,auto:p.auto,sw:p.sw,step:p.step,fade:0,pkN:2,pkDist:'mix'},la2f:()=>true,ok:()=>LA2.cnt(c=>SX.f(c,l),'有句子題的詞語'),go:SX.go(l,m)}};
/* ---------- 後台詞彙詳細頁：含這個詞的句子，可以關掉 ---------- */
SX.tog=(sid,on)=>{const s=new Set(S.set.sentOff||[]);if(on)s.delete(sid);else s.add(sid);S.set.sentOff=[...s];SX.reset();save()};
{const _p=LM.panel;LM.panel=function(id){let h=_p.apply(this,arguments);try{const L=(SX.by.get(id)||[]).filter(it=>it.s!=='S0');if(L.length){const off=SX.off(),N={S1:'簡單句',S2:'加修飾',S3:'時間地點',S4:'因為所以'};
  const box=`<details class="sxbk" style="margin:6px 0"><summary>語言理解站／語句表達站句子（${L.length} 句；取消勾選就不出這句）</summary><ul style="margin:4px 0 4px 1.2em;padding:0;list-style:none;max-height:260px;overflow:auto">${L.map(it=>`<li><label><input type="checkbox" ${off.has(it.id)?'':'checked'} onchange="LA2SX.tog('${it.id}',this.checked)"> <small>［${N[it.s]||it.s}］</small>${esc(it.text)}</label></li>`).join('')}</ul></details>`;
  const k='<p><button class="btn go sm" onclick="LM.saveEd(';h=h.includes(k)?h.replace(k,box+k):h+box}}catch(e){console.warn('LA2 sent panel',e)}return h}}
(()=>{const st=document.createElement('style');st.textContent=
 '.sxw{--sxs:120px;--sxp:104px;--sxr:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;gap:8px;min-height:0;overflow:hidden}'+
 'body.sxshort>nav{display:none!important}body.sxshort .sxh{font-size:17px;gap:6px}body.sxshort .sxh .btn{padding:2px 8px;min-height:0}body.sxshort .sxw{gap:4px}'+
 '.sxh{font-size:clamp(20px,2.4vw,30px);font-weight:700;text-align:center;display:flex;align-items:center;gap:10px;justify-content:center;flex:none}'+
 /* 火車：車廂、連結器、小字牌、火車頭，下面是鐵軌 */
 '.sxtr{display:flex;align-items:flex-end;justify-content:center;flex-wrap:nowrap;row-gap:calc(var(--sxs)*.12);padding:calc(var(--sxs)*.32) 4px 0;max-width:100%;flex:none;position:relative}'+
 '.sxtr.wrap{flex-wrap:wrap}'+
 '.sxwg,.sxf,.sxcp,.sxen{flex:none;align-self:stretch;display:flex;align-items:flex-end;justify-content:center;position:relative;padding-bottom:7px;background:linear-gradient(#6f7a8c,#6f7a8c) left bottom/100% 5px no-repeat,repeating-linear-gradient(90deg,#a7825c 0 8px,transparent 8px 20px) left calc(100% - 0px)/100% 9px no-repeat}'+
 '.sxwg{width:calc(var(--sxs)*1.3);height:calc(var(--sxs)*1.22)}'+
 '.sxwg::before{content:"";position:absolute;left:0;right:0;bottom:7px;height:calc(var(--sxs)*.95);background:url(assets/themes/nature-journey/vehicles/train-carriage.webp) center bottom/100% 100% no-repeat}'+
 '.sxcp{width:calc(var(--sxs)*.1)}.sxcp::before{content:"";position:absolute;left:-4px;right:-4px;bottom:calc(var(--sxs)*.16);height:6px;border-radius:3px;background:#4b5563}'+
 '.sxf{min-width:calc(var(--sxs)*.3);padding-left:2px;padding-right:2px}.sxf::before{content:"";position:absolute;left:-4px;right:-4px;bottom:calc(var(--sxs)*.16);height:6px;border-radius:3px;background:#4b5563}'+
 '.sxf b{margin-bottom:calc(var(--sxs)*.3);font-size:clamp(16px,calc(var(--sxs)*.3),40px);color:#3b4658;background:#fff8e6;border:3px solid #f0c674;border-radius:10px;padding:2px 6px;white-space:nowrap;line-height:1.2}'+
 '.sxen{height:calc(var(--sxs)*1.22);margin-left:-2px}.sxei{height:calc(var(--sxs)*1.08);width:auto;display:block;position:relative;z-index:1}'+
 '.sxsm{position:absolute;width:calc(var(--sxs)*.75);right:2%;bottom:calc(var(--sxs)*1.0);transform:scaleX(-1);opacity:0;pointer-events:none;z-index:2}'+
 '.sxtr .sxsm.a{animation:sxpuff 3s ease-out infinite}.sxtr.go .sxsm{animation-duration:1s}.sxtr.go .sxsm.b{animation:sxpuff 1s ease-out .33s infinite}.sxtr.go .sxsm.c{animation:sxpuff 1s ease-out .66s infinite}'+
 '@keyframes sxpuff{0%{opacity:0;transform:scaleX(-1) translate(0,0) scale(.35)}20%{opacity:.85}100%{opacity:0;transform:scaleX(-1) translate(45%,-70%) scale(1.15)}}'+
 /* 圖卡在車廂窗戶上 */
 '.sxc{position:absolute;z-index:1;left:50%;transform:translateX(-50%);bottom:calc(var(--sxs)*.34);width:calc(var(--sxs)*.98);height:calc(var(--sxs)*.86);padding:3px;border:4px dashed #a9b4c6;border-radius:14px;background:#fff;box-shadow:0 2px 6px #0002;display:flex;align-items:center;justify-content:center;cursor:pointer}'+
 '.sxc.full{border:4px solid #3d7dd8;background:#fff}.sxc.pre{border-color:#9fb6d9}.sxc.nx{border-color:#f2a93b;background:#fff7e8}.sxc.hov{border-color:#27ae60;background:#eafaf0}'+
 '.sxc.ding{animation:sxding .45s}@keyframes sxding{50%{transform:translateX(-50%) translateY(-14%) scale(1.06)}}'+
 '.sxc.say{border-color:#f2a93b;box-shadow:0 0 0 5px #f2a93b66}.sxc.new{border-color:#27ae60;box-shadow:0 0 0 5px #27ae6055}.sxc.new::after{content:"✨";position:absolute;top:-18px;right:-10px;font-size:24px}'+
 '.sxc.out{transition:transform .5s ease-in,opacity .5s;transform:translateX(-50%) translateY(-160%);opacity:0}.sxc.swin{animation:sxswin .6s cubic-bezier(.2,.8,.3,1.2)}@keyframes sxswin{from{transform:translateX(-50%) translateY(-160%);opacity:0}to{transform:translateX(-50%);opacity:1}}'+
 '.sxc img,.sxp img,.sxk img{max-width:100%;max-height:100%;object-fit:contain;pointer-events:none}'+
 '.sxq{font-size:calc(var(--sxs)*.36);color:#a9b4c6;font-weight:700}.sxtx{font-size:clamp(20px,calc(var(--sxs)*.3),44px);font-weight:700;color:#253248}'+
 /* 開進來、開走（整列跳動＝輪子在動） */
 '.sxtr.in{animation:sxin 1s cubic-bezier(.15,.7,.3,1)}@keyframes sxin{from{transform:translateX(-110vw)}to{transform:none}}'+
 '.sxtr.go{animation:sxgo 1.9s cubic-bezier(.55,0,.9,.5) .2s forwards}@keyframes sxgo{0%{transform:none}12%{transform:translateX(-8px)}100%{transform:translateX(125vw)}}'+
 '.sxtr.in .sxwg,.sxtr.in .sxen,.sxtr.go .sxwg,.sxtr.go .sxen{animation:sxbob .2s ease-in-out infinite alternate}@keyframes sxbob{to{translate:0 -3px}}'+
 /* 月台 */
 '.sxpl{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;padding:6px;flex:none;max-width:100%}'+
 '.sxp{width:var(--sxp);height:var(--sxp);padding:4px;border:4px solid #d6dde8;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}'+
 '.sxp.lift{opacity:.35}.sxp.dis{opacity:.3;pointer-events:none}.sxp.glow,.sxrow.glow{box-shadow:0 0 0 6px #2f80ed88;border-color:#2f80ed}'+
 '.sxp.no{animation:mtno .5s}.sxdrag{position:fixed;z-index:9999;pointer-events:none;opacity:.9;box-shadow:0 8px 20px #0004;transform:scale(1.05)}'+
 /* 比一比 */
 '.sxrows{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:100%;flex:none}'+
 '.sxrow{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:6px 14px;min-width:min(100%,420px);border:4px solid #d6dde8;border-radius:18px;background:#fff;cursor:pointer}'+
 '.sxrows.hz{flex-direction:row;flex-wrap:wrap;justify-content:center}.sxrows.hz .sxrow{min-width:0;padding:6px 8px}'+
 '.sxrow.dis{opacity:.3;pointer-events:none}.sxrow.good{border-color:var(--leaf)}.sxrow.dim{opacity:.35}'+
 '.sxk{width:var(--sxr);height:var(--sxr);display:flex;align-items:center;justify-content:center}'+
 '.sxrf{font-size:clamp(16px,calc(var(--sxr)*.28),36px);font-weight:700;color:#556275}'+
 '.sxsen{font-size:clamp(22px,3vw,36px);font-weight:700;text-align:center;flex:none}'+
 '.sxw.say .sxwd:empty{display:none}.sxw.say .sxwd{font-size:clamp(30px,calc(var(--sxs)*.4),60px);flex:none;margin:0}.sxw.say .spq{flex:none;margin:0}'+
 '.sxw .la2zc{font-size:.46em}.sxzp{font-weight:800}.sxht{display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:center}'+
 '.sxtx .la2z,.sxf .la2z,.sxrf .la2z{gap:0}.sxsen,.sxw.say .sxwd,.sxw.say .spq{display:flex;flex-wrap:wrap;justify-content:center;align-items:center}'+
 'body.sxzy #msg,body.sxzy #wst{font-size:20px}body.sxzy #msg .la2zc,body.sxzy #wst .la2zc{font-size:.5em}body.sxzy #msg,body.sxzy #wst{display:flex;flex-wrap:wrap;justify-content:center;align-items:center}'+
 '@media (max-width:420px){.sxc,.sxp{border-width:3px;border-radius:10px}}'+
 '@media (prefers-reduced-motion:reduce){.sxtr.in,.sxtr.go,.sxc.ding,.sxp.no,.sxsm,.sxwg,.sxen{animation:none!important}}';document.head.appendChild(st)})();
}
