/* 詞彙特快車｜第 03 階段：語意關聯題型（教師 2026-12-02 決定）
   A02 ★ 語意選擇：聽問題（教師 11/27 確認的 313 句，CLZ.q），從三張不同類的圖選答案；選圖行為沿用詞彙認識站 ★（la2-pick.js）。
   A02 ★★ 語意連連看：「常一起出現」圖對圖 3 組，點左再點右（任一邊先點都可以），點圖念詞，連錯搖一下可再試，連完 1 顆星。
   B02 ★ 選擇後表達：選圖步驟同語意選擇，說的步驟沿用引導說詞（la2-oral.js，3 秒＋每 5 秒）。
   B02 ★★ 自主問答：不看圖，聽問題自己說；10 秒沒說出再念一次問題（la2-oral.js 的 qrep）；大人提示：看圖片 → 首音。 */
if(LA2.on){
const QA={};window.LA2QA=QA;
QA.f=c=>{try{return !!(c&&c.img&&CLZ.q(c))}catch(e){return false}};
QA.lv=()=>{const r=LA2.cur();return r?r.sid+'.'+r.lv:''};
/* 選圖時念問題：A02 ★，或 B02 ★ 的選圖步驟 */
QA.on=()=>{try{return !!(G&&G.on&&G.cur&&S.set.mode==='pick'&&(QA.lv()==='A02.1'||G.cur._qa))}catch(e){return false}};
LA2.ACT.qaPick=(s,l)=>({...FL.cPick('word',l.n,{pkN:l.p.n,pkDist:l.p.dist}),la2f:QA.f,ok:()=>LA2.cnt(QA.f,'有問句和圖片的詞語')});
/* v23.18.0 詞彙連結表達站 ★「聽問題、跟著說」（教師 2026-12-14：★ 和 ★★ 太像，改成仿說）：
   念完問題接著念答案（示範），換學生跟著說；沒說出每 step 秒再示範一次，最多 3 次，之後等大人確認。
   示範是這一級的設計，不記成提示（RE.cur.model 記次數，紀錄 ext.la2.model），讚美、重複題、熟悉度卡都當作沒用提示。
   適性練習較難（ad 3）：念完問題先等 3 秒，沒說出才示範。 */
QA.model=()=>{try{const l=LA2.curLv();return !!(l&&l.p&&l.p.model&&l.act==='qaSay'&&S.set.mode==='speak'&&G.cur&&!G.cur._ph)}catch(e){return false}};
QA.MAXM=3;
{const _st=LA2O.step;LA2O.step=function(){if(!QA.model())return _st.apply(this,arguments);const sk=G.sk,c=G.cur,L=sk.lad;
  if(L.i>=QA.MAXM){SK.msg('請大人幫忙確認');return}L.i++;
  try{PH.say([PH.word(c)]);if(RE.cur)RE.cur.model=(RE.cur.model||0)+1}catch(e){}SK.msg(L.i===1?'跟著說說看':'再聽一次，跟著說');try{SK.ui()}catch(e){}LA2O.arm()}}
{const _c=RE.close;RE.close=function(){const m=RE.cur&&RE.cur.model,rec=_c.apply(this,arguments);try{if(rec&&m){rec.ext=rec.ext||{};rec.ext.la2=rec.ext.la2||{};rec.ext.la2.model=m}}catch(e){}return rec}}
LA2.ACT.qaSay=(s,l)=>{const p=l.p,f=c=>QA.f(c)&&LA2.fName(c);return{...FL.cSpeak('clz',l.n,{hints:p.hints,auto:p.auto,sw:p.sw,step:p.step,qrep:p.qrep}),la2f:f,ok:()=>LA2.cnt(f,'有問句和圖片的名詞')}};
{const _p=LA2.ACT.pickSay;LA2.ACT.pickSay=(s,l)=>{const r=_p(s,l);if(!l.p.qa)return r;const f=c=>QA.f(c)&&LA2.fName(c);return{...r,la2f:f,ok:()=>LA2.cnt(f,'有問句和圖片的名詞'),go:()=>QA.goPickSay(f)}}};
QA.goPickSay=f=>{const b=LA2.pool().filter(f),sn=SNAP.pick(b),ws=sn?sn.cards:shuffle(b).slice(0,+S.set.n||5);if(!ws.length)return false;
 const items=[];ws.forEach((c,i)=>{items.push({...c,_step:'pick',_sub:'word',_qa:1,_fw:i,_la2:{step:1,of:2}});items.push({...c,_step:'speak',_sub:'obj',_qa:1,_fw:i,_la2:{step:2,of:2,heard:true}})});
 S.set.mix=false;S.set.mode='listen';PH.m0=null;PH.qq={items,flow:true};save();startRound();return true};
{const _i=PICK.item;PICK.item=function(c){try{if(QA.on()&&c&&!MT.on()){const q=CLZ.q(c);if(q)return{k:'QA:'+c.id,tts:q,src:'tts',st:'ai'}}}catch(e){}return _i.apply(this,arguments)}}
/* 念完問題 3 秒還沒選：再念一次問題（一次；教師 2026-12-03）。已經選過、按過「聽題目」或提示就不再自動念 */
QA.again=()=>{const q=G.rid+':'+G.i,same=()=>G.on&&!G.lock&&!G.paused&&QA.on()&&G.rid+':'+G.i===q&&G.pk&&!G.pk.ch.length&&!G.pk.replays&&!G.pk.qa2&&!(RE.cur&&RE.cur.hints.length);let n=0,t=0;
 const tick=()=>{if(!same()||n++>200)return;if(!ZQ.busy&&!SP.speaking&&!AM.cur){if(!t)t=Date.now();if(Date.now()-t>=(LA2.C.params.qaRepeat||3000)){G.pk.qa2=1;PICK.play(0);return}}else t=0;setTimeout(tick,150)};setTimeout(tick,400)};
{const _p=PICK.play;PICK.play=function(man){const r=_p.apply(this,arguments);try{if(!man&&QA.on()&&!MT.on()&&G.pk&&!G.pk.qa1){G.pk.qa1=1;QA.again()}}catch(e){}return r}}
/* 畫面：題目上方顯示問句文字 */
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{if(QA.on()&&!MT.on()){const q=$('#mid .pkq'),t=CLZ.q(G.cur);if(q&&t&&!$('#qaq')){q.insertAdjacentHTML('afterbegin','<div id="qaq">'+esc(t)+'</div>');try{P46.run()}catch(e){}requestAnimationFrame(()=>{try{P46.run()}catch(e){}})}}}catch(e){console.warn('LA2 qa show',e)}return r}}
/* 詞彙連結表達站 ★（教師 2026-12-03）：聽問題時圖片直接顯示，不用選圖 */
{const _st=CLZ.st;CLZ.st=function(){const k=CLZ.key(),fresh=!G.clz||G.clz.k!==k,s=_st.apply(this,arguments);try{const l=LA2.curLv();if(fresh&&l&&l.p&&l.p.pic){s.shown=true;s.pic0=1}}catch(e){}return s}}
/* 自主問答：自動再念問題的次數 */
{const _c=RE.close;RE.close=function(){const r0=RE.cur,rec=_c.apply(this,arguments);try{if(rec&&r0&&r0.clzAuto&&rec.ext&&rec.ext.clz)rec.ext.clz.autoReplays=r0.clzAuto}catch(e){}return rec}}
/* 紀錄：問句 */
{const _c=RE.close;RE.close=function(){const qa=QA.on()||(G&&G.cur&&G.cur._qa),c=G&&G.cur,rec=_c.apply(this,arguments);try{if(rec&&qa&&c&&rec.ext&&rec.ext.la2)rec.ext.la2.qa=CLZ.q(c)}catch(e){}return rec}}

/* ==================== A02 ★★ 語意連連看 ==================== */
const MT={};window.LA2MT=MT;
MT.on=()=>{try{return !!(G&&G.on&&S.set.mode==='pick'&&QA.lv()==='A02.2')}catch(e){return false}};
/* 設定檔的 matchOff＋教師在「學習架構 → 語意連連看配對檢查」取消勾選的配對（S.set.matchOff＝['詞a|詞b',…] 依字排序，教師 2026-12-11）；MT._raw＝檢查頁列出全部 */
MT.off=()=>MT._raw?new Set():new Set([...(LA2.C.params.matchOff||[]).map(x=>[...x].sort().join('|')),...((S.set&&Array.isArray(S.set.matchOff))?S.set.matchOff:[])]);
MT.card=id=>{const c=byId(id);return c&&c.img&&!c.part&&!(window.LA2H&&LA2H(c))?c:null};
MT.relOf=c=>((LM.map.get(c.id)||{}).rel||[]);
/* 所有「常一起出現」的圖對圖配對（兩個方向合併，教師關閉的配對不出現） */
MT.all=()=>{if(MT._all)return MT._all;const off=MT.off(),seen=new Set(),out=[];
 for(const c of S.cards){if(!c.img||c.part||(window.LA2H&&LA2H(c)))continue;for(const r of MT.relOf(c)){if(r.t!=='常一起出現'||!r.id)continue;const d=MT.card(r.id);if(!d||d.id===c.id||d.img===c.img)continue;
  const k=[c.id,d.id].sort().join('|');if(seen.has(k)||off.has([c.text,d.text].sort().join('|')))continue;seen.add(k);out.push([c,d])}}
 return MT._all=out};
MT.partners=c=>MT.all().filter(p=>p[0].id===c.id||p[1].id===c.id).map(p=>p[0].id===c.id?p[1]:p[0]);
MT.f=c=>!!(c&&c.img&&MT.partners(c).length);
/* 兩張圖之間有沒有任何關係（避免一題裡出現「也可以連」的組合） */
MT.rel=(a,b)=>a.id===b.id||a.img===b.img||a.text.includes(b.text)||b.text.includes(a.text)||MT.relOf(a).some(r=>r.id===b.id)||MT.relOf(b).some(r=>r.id===a.id)||(LA2A1&&LA2A1.near(a,b)>=3);
MT.build=c=>{const n=Math.max(2,Math.min(4,+(LA2.curLv()||{p:{}}).p.pairs||3)),ps=shuffle(MT.partners(c));if(!ps.length)return null;
 const L=[c],R=[ps[0]],ok=(x,y)=>[...L,...R].every(u=>u.id!==x.id&&u.id!==y.id&&u.img!==x.img&&u.img!==y.img)&&L.every((u,i)=>!MT.rel(x,R[i])&&!MT.rel(u,y)&&!MT.rel(x,u)&&!MT.rel(y,R[i]));
 for(const [x,y] of shuffle(MT.all().slice())){if(L.length>=n)break;const [a,b]=Math.random()<.5?[x,y]:[y,x];if(ok(a,b)){L.push(a);R.push(b)}}
 if(L.length<2)return null;const ri=shuffle(L.map((_,i)=>i));return{L,R:ri.map(i=>R[i]),ans:ri.map((_,j)=>ri[j]),done:[],sel:{},wrong:0,taps:0}};
/* ans[j]＝右邊第 j 張對應的左邊序號 */
{const _b=PICK.build;PICK.build=function(c){const r=_b.apply(this,arguments);try{if(MT.on()&&r){r.mt=MT.build(c)}}catch(e){console.warn('LA2 match build',e)}return r}}
MT.COL=['#2f80ed','#e8833a','#27ae60','#9b51e0'];
MT.show=()=>{const pk=G.pk,m=pk&&pk.mt,mid=$('#mid');if(!m||!mid)return;
 const btn=(side,i,c)=>{const j=side==='L'?m.done.find(d=>d[0]===i):m.done.find(d=>d[1]===i),k=j?m.done.indexOf(j):-1,sel=m.sel[side]===i;
  return `<button class="mto${k>=0?' ok':''}${sel?' sel':''}" data-s="${side}" data-i="${i}" style="${k>=0?'--mc:'+MT.COL[k%4]:''}" onclick="LA2MT.tap('${side}',${i})" aria-label="${esc(c.text)}"><img src="${c.img}" alt=""></button>`};
 mid.innerHTML=`<div class="mtw"><div class="mth">🔗 把常常一起出現的東西連起來 <button class="btn alt sm" onclick="PICK.play(1)" aria-label="再聽一次">🔊</button></div><div class="mtb" style="--mtn:${m.L.length}"><svg class="mtl"></svg><div class="mtc">${m.L.map((c,i)=>btn('L',i,c)).join('')}</div><div class="mtc">${m.R.map((c,i)=>btn('R',i,c)).join('')}</div></div></div>`;
 MT.fit();requestAnimationFrame(MT.lines)};
MT.fit=()=>{const mid=$('#mid'),b=$('.mtb'),h=$('.mth');if(!mid||!b)return;const H=mid.clientHeight-(h?h.offsetHeight:0)-16;b.style.height=Math.max(180,H)+'px'};
MT.lines=()=>{const m=G.pk&&G.pk.mt,b=$('.mtb'),sv=$('.mtl');if(!m||!b||!sv)return;const B=b.getBoundingClientRect(),pt=(s,i,e)=>{const r=b.querySelector(`[data-s="${s}"][data-i="${i}"]`).getBoundingClientRect();return[(e?r.left:r.right)-B.left,r.top+r.height/2-B.top]};
 sv.setAttribute('viewBox',`0 0 ${B.width} ${B.height}`);sv.innerHTML=m.done.map((d,k)=>{const a=pt('L',d[0],0),c=pt('R',d[1],1);return `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" stroke="${MT.COL[k%4]}" stroke-width="6" stroke-linecap="round"/>`}).join('')};
addEventListener('resize',()=>{if(MT.on()){MT.fit();MT.lines()}});
MT.say=c=>{try{PH.say([PH.word(c)])}catch(e){}};
MT.tap=(side,i)=>{const pk=G.pk,m=pk&&pk.mt;if(!m||!G.on||G.lock||G.paused||!RE.cur)return;const c=(side==='L'?m.L:m.R)[i];MT.say(c);m.taps++;
 if(m.done.some(d=>(side==='L'?d[0]:d[1])===i))return;RE.input();m.sel[side]=i;
 if(m.sel.L==null||m.sel.R==null){MT.show();return}
 const l=m.sel.L,r=m.sel.R;m.sel={};pk.ch.push({l:m.L[l].id,r:m.R[r].id,ok:m.ans[r]===l,at:Date.now()-RE.cur.t0});
 if(m.ans[r]===l){m.done.push([l,r]);MT.show();const ms=$('#msg');if(ms){ms.style.color='var(--leaf)';ms.textContent='連對了！'}
  if(m.done.length>=m.L.length){const q=G.rid+':'+G.i;setTimeout(()=>{if(G.on&&!G.lock&&G.rid+':'+G.i===q)ok()},700)}return}
 m.wrong++;G.tries++;wrongHit();MT.show();const e=$(`.mto[data-s="R"][data-i="${r}"]`),f=$(`.mto[data-s="L"][data-i="${l}"]`);[e,f].forEach(x=>{if(x){x.classList.add('no');setTimeout(()=>x.classList.remove('no'),600)}});
 const ms=$('#msg');if(ms){ms.style.color='#2f6fe4';ms.textContent=LA2.phNext()?'再想想看，也可以按提示':'再想想看'}LA2.phUi()};
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{if(MT.on()&&G.pk&&G.pk.mt)MT.show()}catch(e){console.warn('LA2 match show',e)}return r}}
/* 念題目：說明要做什麼（不念答案） */
{const _p=PICK.play;PICK.play=function(man){if(MT.on()){if(!G.on||G.lock)return;if(man&&G.pk)G.pk.replays++;PH.say([{k:'MT:intro',tts:'把常常一起出現的東西連起來',src:'tts',st:'ai'}]);return}return _p.apply(this,arguments)}}
/* 提示：指出一組還沒連的配對（念出兩個詞） */
{const _h=PICK.hint;PICK.hint=function(id){const m=G.pk&&G.pk.mt;if(MT.on()&&m){if(id!=='P4'||!RE.cur)return false;const r=m.R.findIndex((_,j)=>!m.done.some(d=>d[1]===j));if(r<0)return false;const l=m.ans[r];
  const a=$(`.mto[data-s="L"][data-i="${l}"]`),b=$(`.mto[data-s="R"][data-i="${r}"]`);[a,b].forEach(x=>x&&x.classList.add('glow'));PH.say([PH.word(m.L[l]),PH.word(m.R[r])]);
  RE.hint('P4_show',{level:4,src:'button',what:'指出一組配對：'+m.L[l].text+'—'+m.R[r].text});G.used.voice=true;return true}return _h.apply(this,arguments)}}
/* 紀錄：配對內容、連錯次數 */
{const _c=RE.close;RE.close=function(){const m=MT.on()&&G.pk&&G.pk.mt,rec=_c.apply(this,arguments);try{if(rec&&m&&rec.ext&&rec.ext.la2){rec.ext.la2.match={pairs:m.L.map((c,i)=>[c.text,m.R[m.ans.indexOf(i)].text]),wrong:m.wrong,taps:m.taps}}}catch(e){}return rec}}
LA2.ACT.match=(s,l)=>({...FL.cPick('word',l.n,{pkN:2,pkDist:'mix'}),la2f:MT.f,ok:()=>LA2.cnt(MT.f,'有「常一起出現」圖片配對的詞語')});
(()=>{const st=document.createElement('style');st.textContent=
 '#qaq{font-size:26px;font-weight:700;margin:2px 0 4px;text-align:center;line-height:1.35}'+
 '.mtw{display:flex;flex-direction:column;width:100%;height:100%}.mth{font-size:20px;font-weight:700;text-align:center;margin:2px 0 8px}'+
 '.mtb{position:relative;display:grid;grid-template-columns:1fr 1fr;column-gap:24%;width:100%;max-width:760px;margin:0 auto}'+
 '.mtl{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}'+
 '.mtc{display:grid;grid-template-rows:repeat(var(--mtn),minmax(0,1fr));gap:10px;min-height:0}'+
 '.mto{position:relative;min-height:0;padding:4px;border:4px solid #d6dde8;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden}'+
 '.mto img{max-width:100%;max-height:100%;object-fit:contain;pointer-events:none}'+
 '.mto.sel{border-color:#f2c94c;box-shadow:0 0 0 4px #f2c94c88}.mto.ok{border-color:var(--mc)}.mto.glow{box-shadow:0 0 0 5px #2f80ed88}'+
 '.mto.no{animation:mtno .5s}@keyframes mtno{0%,100%{transform:none}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
 '@media (prefers-reduced-motion:reduce){.mto.no{animation:none;border-color:#e0a0a0}}'+
 /* 2026-12-04：高度有限的橫放畫面，縮小間距讓圖片大一點 */
 '@media (orientation:landscape) and (max-height:900px){.mtc{gap:6px}.mth{margin:0 0 4px}.mto{padding:2px;border-width:3px}}';document.head.appendChild(st)})();
}
