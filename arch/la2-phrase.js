/* 詞彙特快車｜第 04-A 階段：短語組合站（教師 2026-12-02 決定）
   ★ 雙元素組合：兩張圖卡合起來說（動作＋物品、人物＋動作、顏色＋物品）。3 秒念每一張圖卡的詞，之後每 5 秒念整個短語。
   ★★ 三元素組合：三張圖卡（人物＋動作＋物品）。10 秒念第一張圖卡，再 10 秒念前兩張，之後等大人幫忙（不自動念整句）。
   過關：每個詞都說到、順序對（多說其他字也算，只差聲調也算）；只說到一部分＝很接近，再說一次。
   ★★★ 情境短語表達：沒有情境圖，維持「準備中」。
   短語由語言屬性自動整理（PHRASE-REVIEW.md 待教師檢查），不適合的填入 params.phraseOff。 */
if(LA2.on){
const PHR={};window.LA2PH=PHR;
PHR.FAM=['爸爸','媽媽','哥哥','姐姐','弟弟','妹妹','爺爺','奶奶'];
/* 人物＋動作：家人都可以做的日常活動 */
PHR.DAILY=['吃飯','喝水','睡覺','起床','洗手','刷牙','洗臉','走路','跑步','跳舞','拍手','唱歌','看書','寫字','畫畫','掃地','拖地','洗碗','煮飯','游泳','騎車'];
PHR.card=t=>{const c=S.cards.find(x=>x.text===t&&x.lib&&x.img&&!x.part);return c&&!(window.LA2H&&LA2H(c))?c:null};
PHR.meta=c=>LM.map.get(c.id)||{};
PHR.person=c=>!!c&&(c.cats||[]).some(k=>/CAT01$/.test(k));
PHR.off=()=>new Set(LA2.C.params.phraseOff||[]);
PHR.mk=(kind,els,say)=>{const cs=els.map(t=>typeof t==='string'?PHR.card(t):t);if(cs.some(x=>!x))return null;const text=cs.map(x=>x.text).join('');return{kind,ids:cs.map(x=>x.id),words:cs.map(x=>x.text),text,say:say||text}};
PHR.all=()=>{if(PHR._all)return PHR._all;const off=PHR.off(),out=[],seen=new Set(),add=x=>{if(x&&!seen.has(x.text)&&!off.has(x.text)&&!off.has(x.say)){seen.add(x.text);out.push(x)}};
 const cols=S.cards.filter(c=>c.lib&&c.img&&/色$/.test(c.text)).map(c=>c.text),isAct=t=>{const c=PHR.card(t);return !!c&&((PHR.meta(c).pos||[]).includes('動詞')||cxOf(c).pos==='動詞')};
 for(const c of S.cards){if(!c.lib||!c.img||c.part)continue;const m=PHR.meta(c);
  for(const p of m.phrase||[]){
   if(p.p==='動詞+名詞')(p.with||[]).forEach(w=>{const v=PHR.card(w);if(v&&isAct(w)&&[...w].length===1)add(PHR.mk('vo',[v,c]))});   /* 只用一個字的動詞（「剝皮」+香蕉 不通順） */
   if(p.p==='人物+動作')(p.with||[]).forEach(w=>{const d=PHR.card(w);if(!d)return;if(PHR.person(c)&&!PHR.person(d))add(PHR.mk('pa',[c,d]));else if(PHR.person(d)&&!PHR.person(c))add(PHR.mk('pa',[d,c]))});   /* 人物一定在前面 */
   if(p.p==='形容詞+名詞')(p.with||[]).forEach(w=>{const k=w.replace(/的$/,'');if(cols.includes(k))add(PHR.mk('co',[k,c],k+'的'+c.text))})}
  if(!/色$/.test(c.text)&&cxOf(c).pos==='名詞'){const t=(m.feat||[]).join('/')+'/'+(m.sent||[]).map(s=>s.ex).join('/'),f=cols.filter(k=>t.includes(k));if(f.length===1)add(PHR.mk('co',[f[0],c],f[0]+'的'+c.text))}}
 PHR.FAM.forEach(p=>PHR.DAILY.forEach(a=>add(PHR.mk('pa',[p,a]))));
 /* 三元素：每一組「動作＋物品」配一位家人（固定，不是全部排列，數量才好檢查） */
 const vo=out.filter(x=>x.kind==='vo');vo.forEach((x,i)=>{const y=PHR.mk('pvo',[PHR.FAM[(i*5+x.text.length)%PHR.FAM.length],...x.words]);if(y)add(y)});
 return PHR._all=out};
PHR.kinds=l=>l&&l.p&&l.p.kinds||[];
PHR.list=l=>PHR.all().filter(x=>PHR.kinds(l).includes(x.kind));
/* 出題：盡量用目前教材範圍內的詞；各種組合平均 */
PHR.pickN=(l,n)=>{const scope=new Set(LA2.pool().map(c=>c.id)),L=PHR.list(l),inS=L.filter(x=>x.ids.some(id=>scope.has(id))),src=inS.length>=n?inS:L,by={};
 shuffle(src.slice()).forEach(x=>(by[x.kind]=by[x.kind]||[]).push(x));const ks=Object.keys(by),out=[];let i=0;while(out.length<n&&ks.some(k=>by[k].length)){const k=ks[i++%ks.length];const x=by[k].shift();if(x&&!out.some(y=>y.ids.join()===x.ids.join()||(x.kind!=='co'&&y.kind===x.kind&&y.words[y.words.length-2]===x.words[x.words.length-2])))out.push(x)}return out};   /* 同一輪不重複同一個動作 */
PHR.go=l=>()=>{const ws=PHR.pickN(l,+S.set.n||5);if(!ws.length)return false;const items=ws.map((x,i)=>{const c=byId(x.ids[x.ids.length-1]);return{...c,_step:'speak',_sub:'obj',_ph:x,_fw:i,_la2:{step:1,of:1}}});
 S.set.mix=false;S.set.mode='speak';PH.m0=null;PH.qq={items,flow:true};save();startRound();return true};
LA2.ACT.phrase=(s,l)=>{const p=l.p,n=PHR.list(l).length;return{t:l.n,ps:{hints:p.hints,auto:p.auto,sw:p.sw,step:p.step,fade:0},la2f:()=>true,ok:()=>n?{ok:true,n}:{ok:false,n:0,msg:'目前沒有可以用的短語'},go:PHR.go(l)}};
PHR.on=()=>{try{return !!(G&&G.on&&G.cur&&G.cur._ph&&S.set.mode==='speak')}catch(e){return false}};
PHR.cards=()=>G.cur._ph.ids.map(byId);
PHR.sayItem=()=>({k:'PHR:'+G.cur._ph.say,tts:G.cur._ph.say,src:'tts',st:'ai'});
/* ---------- 畫面：圖卡＋圖卡（點圖卡會念出詞） ---------- */
{const _s=showS;showS=function(reveal){const r=_s.apply(this,arguments);try{if(PHR.on()){const cs=PHR.cards(),p=$('#pic'),h=cs.map((c,i)=>`<button class="phk" data-i="${i}" onclick="LA2PH.tap(${i})" aria-label="${esc(c.text)}"><img src="${c.img}" alt=""></button>`).join('<b class="php">＋</b>');
  if(p)p.outerHTML=`<div id="phc" class="n${cs.length}">${h}</div>`;const w=$('#word');if(w)w.textContent=reveal?G.cur._ph.say:'？';const q=$('#mid .spq');if(q&&!reveal)q.textContent='把圖卡合起來說說看'}}catch(e){console.warn('LA2 phrase show',e)}return r}}
PHR.tap=i=>{if(!PHR.on()||G.lock||!RE.cur)return;const c=PHR.cards()[i];if(!c)return;PH.say([PH.word(c)]);try{PHR.lab(PHR.el(i),G.cur._ph.words[i]||c.text)}catch(e){}RE.hint('P3_card',{level:3,src:'tap',what:'點圖卡聽詞語：'+c.text});G.used.voice=true;try{SK.ui()}catch(e){}};
/* ---------- 自動提示（由 la2-oral.js 的計時呼叫） ---------- */
/* v23.19.0（教師 2026-12-14）：已經說對（打勾）的圖卡不再念；只念還沒說對的，並在那張圖卡下面顯示詞語，讓孩子知道那張圖是什麼 */
PHR.miss=()=>{const s=PHR.hit();return G.cur._ph.words.map((w,i)=>i).filter(i=>!s.has(i))};   /* 用詞的位置（句子裡的文字卡沒有圖，不能用圖卡清單的位置） */
PHR.step=sk=>{const L=sk.lad,cs=PHR.cards(),l=LA2.curLv(),max=l&&l.p.part,ms=PHR.miss(),say=ix=>{ix.forEach(i=>PHR.lab(PHR.el(i),G.cur._ph.words[i]||cs[i].text));return ix.map(i=>PH.word(cs[i]))};
 if(max){/* ★★：一次多念一張「還沒說對」的圖卡，最多 max 次，之後等大人 */
  if(L.i<max&&ms.length){const k=Math.min(++L.i,ms.length),ix=ms.slice(0,k);LA2O.play(say(ix),'P3_card',{level:3,what:ix.map(i=>'第 '+(i+1)+' 張').join('、')+'圖卡',cards:ix,partial:1},ix.length===1?'聽聽看這一張圖卡':'聽聽看這幾張圖卡');return}
  SK.msg('需要大人幫忙嗎？可以按提示或確認按鈕');const a=$('#spadult');if(a)a.classList.add('att');return}
 /* ★：先念還沒說對的圖卡，之後念整個短語（重複） */
 if(L.i===0){L.i=1;const ix=ms.length?ms:cs.map((c,i)=>i);LA2O.play(say(ix),'P3_card',{level:3,what:ix.length===cs.length?'每一張圖卡的詞語':'還沒說對的圖卡',cards:ix,partial:ix.length<cs.length?1:undefined},'聽聽看'+(ix.length===cs.length?'每一張圖卡':'這'+(ix.length===1?'一張':'幾張')+'圖卡'));return}
 L.i++;sk.demo=true;if(!sk.used.includes('P4v'))sk.used.push('P4v');LA2O.play([].concat(PHR.sayItem()),'P4_voice',{level:4,audio:'ai',what:'短語示範（自動重複）'},'跟著說說看')};
/* 大人按「完整示範」：念整個短語 */
{const _g=SK.give;SK.give=function(id,src){if(PHR.on()&&id==='P4v'&&G.sk&&!G.lock){PH.say([].concat(PHR.sayItem()));G.sk.demo=true;if(!G.sk.used.includes('P4v'))G.sk.used.push('P4v');RE.hint('P4_voice',{level:4,src:src||'button',what:'短語示範'});G.used.voice=true;SK.msg('跟著說說看');try{SK.ui()}catch(e){}return true}return _g.apply(this,arguments)}}
/* ---------- 判定：每個詞都說到、順序對；只差聲調也算 ---------- */
PHR.base=s=>(s||'').replace(/[ˊˇˋ˙]/g,'');
PHR.find=(hz,z,from,exact)=>{for(let i=from;i+z.length<=hz.length;i++){let ok=true;for(let k=0;k<z.length;k++){const a=hz[i+k],b=z[k];if(exact?a!==b:PHR.base(a)!==PHR.base(b)){ok=false;break}}if(ok)return i+z.length}return -1};
/* 每個詞的讀音：詞庫的注音（臺灣讀音）和自動拼音都可以 */
PHR.zys=(w,id)=>{const c=byId(id),a=[MV.zy(w)||[],c&&c.zy?zyFix(c.zy).trim().split(/\s+/).filter(Boolean):[]].filter(x=>x.length);return a};
/* 「黃色的」這類詞卡：說「黃色」也算（教師 2026-12-14：「黃色的馬鈴薯」說成「黃色馬鈴薯」要算對） */
PHR.judge=alts=>{const ws=G.cur._ph.words.map(w=>[...w].length>1?w.replace(/的$/,''):w),zs=ws.map((w,i)=>PHR.zys(w,G.cur._ph.ids[i]));let best=0;
 for(const a of alts||[]){if(!a)continue;const t=nz(a);
  /* 文字直接比對 */
  let pos=0,n=0;for(const w of ws){const j=t.indexOf(w,pos);if(j<0)break;pos=j+w.length;n++}if(n===ws.length)return{by:'phrase'};best=Math.max(best,n,ws.filter(w=>t.includes(w)).length);
  /* 讀音比對（同音字、只差聲調） */
  const hz=/[一-鿿]/.test(t)?MV.zy(t):null;if(!hz)continue;for(const exact of[true,false]){let p=0,k=0;for(const zz of zs){let e=-1;for(const z of zz){const x=PHR.find(hz,z,p,exact);if(x>=0&&(e<0||x<e))e=x}if(e<0)break;p=e;k++}
   if(k===ws.length)return{by:exact?'phrase_homophone':'tone'};best=Math.max(best,k)}}
 return best>0?{near:true,part:best}:null};
{const _m=SK.match;SK.match=function(alts){if(PHR.on()){const r=PHR.judge(alts);return r&&r.by?r:null}return _m.apply(this,arguments)}}
{const _j=MV.judge;MV.judge=function(alts){if(PHR.on()){const r=PHR.judge(alts);return r&&r.near?r:r&&r.by?r:null}return _j.apply(this,arguments)}}
/* v23.18.0 說對的詞打勾（教師 2026-12-14：句子很長，常常只差一兩個詞，要看得出哪幾個已經說對）
   每次辨識結果（含說到一半的暫時結果）逐詞檢查有沒有說到（文字或讀音，不管順序，「的」可省略）；同一題累計，換題清空。
   語句表達站：火車車廂（.sxc[data-i]，_ph.si 對應）；短語組合站：圖卡（.phk[data-i]）。紀錄 ext.la2.phrase.hit。 */
PHR.hits=alts=>{const ph=G.cur._ph,ws=ph.words.map(w=>[...w].length>1?w.replace(/的$/,''):w),out=new Set();
 for(const a of alts||[]){if(!a)continue;const t=nz(a);let hz=null;try{hz=/[一-鿿]/.test(t)?MV.zy(t):null}catch(e){}
  ws.forEach((w,i)=>{if(out.has(i))return;if(w&&t.includes(w)){out.add(i);return}if(!hz)return;const zz=PHR.zys(w,ph.ids[i]);for(const z of zz)if(z.length&&PHR.find(hz,z,0,false)>=0){out.add(i);return}})}
 return out};
PHR.hk=()=>G.rid+':'+G.i;
PHR.hit=()=>{const k=PHR.hk();if(!PHR.H||PHR.H.k!==k)PHR.H={k,s:new Set()};return PHR.H.s};
PHR.el=i=>{const ph=G.cur._ph,m=$('#mid');if(!m)return null;if(ph.si)return m.querySelector('.sxc[data-i="'+ph.si[i]+'"]');return m.querySelector('.phk[data-i="'+i+'"]')};
PHR.LB=null;PHR.lab=(e,t)=>{if(!e||!t)return;const k=PHR.hk();if(!PHR.LB||PHR.LB.k!==k)PHR.LB={k,m:new Map()};PHR.LB.m.set(e.getAttribute('data-i')+'|'+(e.classList.contains('sxc')?'s':'p'),t);PHR.labs()};
PHR.labs=()=>{const B=PHR.LB;if(!B||B.k!==PHR.hk())return;const m=$('#mid');if(!m)return;B.m.forEach((t,key)=>{const [i,ty]=key.split('|'),e=m.querySelector((ty==='s'?'.sxc':'.phk')+'[data-i="'+i+'"]');if(!e||e.classList.contains('ph-ok')){const o=e&&e.querySelector('.phl');if(o)o.remove();return}if(!e.querySelector('.phl')){const v=document.createElement('span');v.className='phl';v.textContent=t;v.setAttribute('aria-hidden','true');e.appendChild(v)}})};
PHR.mark=()=>{try{if(!PHR.on())return;PHR.labs();const s=PHR.hit();s.forEach(i=>{const e=PHR.el(i);if(e&&!e.classList.contains('ph-ok')){e.classList.add('ph-ok');const v=document.createElement('span');v.className='phv';v.textContent='✔';v.setAttribute('aria-hidden','true');e.appendChild(v)}})}catch(e){}};
{const _r=asrRes;asrRes=function(e){try{if(PHR.on()&&!G.lock&&!G.paused&&RE.cur&&!(window.LA2O&&LA2O.talk&&LA2O.talk())){const alts=[];for(let i=e.resultIndex||0;i<e.results.length;i++){const r=e.results[i];if(r)for(const x of r)alts.push(nz(x.transcript))}
   const s=PHR.hit();PHR.hits(alts).forEach(i=>s.add(i));PHR.mark()}}catch(x){console.warn('LA2 phrase hit',x)}return _r.apply(this,arguments)}}
setInterval(PHR.mark,250);
/* v23.20.0（教師 2026-12-15）：說了一部分（有的圖卡打勾、有的沒有），停下來 1.5 秒就念「還沒打勾」的圖卡（圖卡發亮往上浮、下面出現詞語），
   不用等提示秒數，也不是從第一張念起。同一組打勾狀態只念一次；短語組合站、語句表達站都適用。 */
PHR.sayI=i=>{const ph=G.cur._ph,id=ph.ids[i],c=id&&byId(id),w=ph.words[i];return c&&c.text===w?PH.word(c):{k:'PHR:'+w,tts:w,src:'tts',st:'ai'}};
PHR.qArm=()=>{const k=PHR.hk(),sig=()=>k+'|'+[...PHR.hit()].sort().join();if(PHR.qs===sig())return;clearTimeout(PHR.qt);
 PHR.qt=setTimeout(function w(){if(PHR.hk()!==k||!PHR.on()||G.lock||!G.sk||!RE.cur)return;if(ZQ.busy||SP.speaking||AM.cur||G.paused){PHR.qt=setTimeout(w,300);return}
  const ms=PHR.miss();if(!ms.length||!PHR.hit().size||PHR.qs===sig())return;PHR.qs=sig();const ph=G.cur._ph;ms.forEach(i=>PHR.lab(PHR.el(i),ph.words[i]));
  LA2O.play(ms.map(PHR.sayI),'P3_card',{level:3,what:'說了一部分，念還沒說對的圖卡：'+ms.map(i=>ph.words[i]).join('、'),cards:ms,partial:1,quick:1},'還沒說到的是這'+(ms.length===1?'一張':'幾張')+'，聽聽看')},PHR.QMS)};
PHR.QMS=1500;
{const _r=asrRes;asrRes=function(e){const r=_r.apply(this,arguments);try{if(PHR.on()&&!G.lock&&!G.paused&&RE.cur&&G.sk){let fin=false;for(let i=e.resultIndex||0;i<e.results.length;i++)if(e.results[i]&&e.results[i].isFinal)fin=true;
   if(fin&&PHR.hit().size&&PHR.miss().length)PHR.qArm()}}catch(x){console.warn('LA2 phrase quick',x)}return r}}
/* ---------- 紀錄 ---------- */
{const _c=RE.close;RE.close=function(){PHR.k0=PHR.hk();const x=PHR.on()&&G.cur._ph,rec=_c.apply(this,arguments);try{if(rec&&x&&rec.ext&&rec.ext.la2)rec.ext.la2.phrase={text:x.say,kind:x.kind,words:x.words,hit:PHR.H&&PHR.H.k===PHR.k0?[...PHR.H.s].sort():[]}}catch(e){}return rec}}
(()=>{const st=document.createElement('style');st.textContent=
 '#phc{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;flex-wrap:nowrap}'+
 '#phc .phk{flex:0 1 auto;width:min(38vw,240px);aspect-ratio:1;padding:4px;border:4px solid #d6dde8;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}'+
 '#phc.n3 .phk{width:min(28vw,200px)}#phc .phk img{max-width:100%;max-height:100%;object-fit:contain;pointer-events:none}'+
 '#phc .php{font-size:30px;color:#7a8699}'+
 '.phk,.sxc{position:relative}.phv{position:absolute;top:-14px;right:-12px;width:40px;height:40px;border-radius:50%;background:#27ae60;color:#fff;font-size:26px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px #0004;animation:phpop .45s cubic-bezier(.3,1.6,.5,1);z-index:3;pointer-events:none}'+
 '.ph-ok{border-color:#27ae60!important;box-shadow:0 0 0 4px #27ae6055}@keyframes phpop{0%{transform:scale(0) rotate(-30deg)}70%{transform:scale(1.25)}100%{transform:scale(1)}}'+
 '.phl{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);background:#fff8d6;border:3px solid #f0b400;color:#5a3d00;border-radius:12px;padding:1px 12px;font-size:28px;font-weight:900;white-space:nowrap;z-index:3;pointer-events:none;box-shadow:0 2px 6px #0003;animation:phlin .35s}@keyframes phlin{from{opacity:0}to{opacity:1}}'+
 '@media (max-height:520px){.phl{font-size:17px;bottom:-10px;padding:0 8px}.phv{width:26px;height:26px;font-size:17px;top:-9px;right:-8px}}'+
 /* 2026-12-04 教師：圖卡依畫面可用空間放大（寬度與高度取小的，不會擠出畫面） */
 '#phc .phk{width:min(calc((100% - 40px)/2),40vh,320px)}#phc.n3 .phk{width:min(calc((100% - 70px)/3),34vh,280px)}'+
 '@media (max-width:560px){#phc{gap:2px}#phc .php{font-size:22px}#phc .phk{padding:2px;border-width:3px;border-radius:12px}#phc.n3 .phk{width:min(calc((100% - 44px)/3),34vh)}}';document.head.appendChild(st)})();
}
