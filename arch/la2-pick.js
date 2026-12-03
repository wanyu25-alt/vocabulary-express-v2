/* 詞彙特快車｜詞彙認識站的三個層級（教師 2026-12-01 決定）
   ★ 引導辨認：三張不同類、顯示國字、念兩次、選錯自動給線索。
   ★★ 自主辨認：四張同類（第一題起）、不顯示國字、念一次、提示只有「再念一次」。
   ★★★ 文字辨認：題目是國字＋注音，完全不念讀音，三張不同類；學生自己念、自己選。
   選錯變淡、可以試到對、每題 1 顆星：各層級都維持。設定在 learning-architecture-v2.js 的 p。 */
if(LA2.on){
const A1={};window.LA2A1=A1;
A1.lv=()=>{const l=LA2.curLv();return l&&S.set.mode==='pick'&&(l.p.dist==='same'||l.p.dist==='diff')?l:null};
/* ---------- 分類：細類（水果）→ 大類（食物）---------- */
A1.w=id=>LM.map.get(id)||{};
A1.hy=c=>A1.w(c.id).hyper||'';
A1.sem=c=>{const w=A1.w(c.id).sem;return w&&w.length?w:[cxOf(c).sem].filter(Boolean)};
A1.theme=c=>(c.cats||[]).filter(k=>/CAT/.test(k));
A1.any=(a,b)=>a.some(x=>b.includes(x));
A1.part=(a,b)=>(A1.w(a.id).rel||[]).some(r=>r.id===b.id&&['上位','下位','整體部分'].includes(r.t));
/* 不能同時出現的組合：互相包含、上下位、看圖分不出來 */
A1.clash=(a,b)=>a.id===b.id||a.img===b.img||a.text.includes(b.text)||b.text.includes(a.text)||A1.part(a,b)||A1.part(b,a)||A1.hy(a)===b.text||A1.hy(b)===a.text||LA2.C.params.confuse.some(g=>g.includes(a.text)&&g.includes(b.text));
/* 同類程度：4 同細類、3 資料標為同類、2 同大類、1 同主題、0 不同 */
A1.near=(a,b)=>{const h=A1.hy(a);return h&&h===A1.hy(b)?4:(A1.w(a.id).rel||[]).some(r=>r.t==='同類'&&r.id===b.id)?3:A1.any(A1.sem(a),A1.sem(b))?2:A1.any(A1.theme(a),A1.theme(b))?1:0};
A1.pick=(c,n,same)=>{const scope=new Set((LRN.words(pool())||[]).map(x=>x.id)),cand=shuffle(S.cards.filter(x=>x.img&&!x.part&&!(window.LA2H&&LA2H(x))&&(scope.has(x.id)||x.lib)&&!A1.clash(c,x))).map(x=>({x,k:A1.near(c,x),s:scope.has(x.id)?1:0}));
 cand.sort((a,b)=>same?b.k-a.k||b.s-a.s:a.k-b.k||b.s-a.s);const out=[];
 for(const pass of[1,0]){for(const{x}of cand){if(out.length>=n)break;if(out.includes(x)||out.some(y=>A1.clash(x,y)||(pass&&!same&&A1.near(x,y)>0)))continue;out.push(x)}}
 return out};
{const _b=PICK.build;PICK.build=function(c){const r=_b.apply(this,arguments),l=A1.lv();if(!r||!l||r.sub!=='word')return r;
 const ok=r.opts.find(o=>o.correct),d=A1.pick(c,l.p.n-1,l.p.dist==='same');if(!d.length)return r;
 r.opts=shuffle([ok,...d.map(x=>({cid:x.id,img:x.img,imgId:WD.imgId(x),correct:false,gen:false}))]);r.ci=r.opts.findIndex(o=>o.correct);if(l.p.text)r.txt=1;return r}}
/* ---------- 國字：★ 直接顯示；★★ 不顯示（聲音播不出來時，原本的文字備援照常出現）---------- */
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{const l=A1.lv(),b=$('#pkt');if(l&&b)b.style.display='none'}catch(e){}return r}}
/* ---------- 念題：★ 念兩次，中間停一下；學生已經作答或按了按鈕就不再念 ---------- */
A1.idle=()=>!ZQ.busy&&!SP.speaking&&!AM.cur;
A1.again=()=>{const q=G.rid+':'+G.i,same=()=>G.on&&!G.lock&&!G.paused&&G.rid+':'+G.i===q&&G.pk&&!G.pk.ch.length&&!G.pk.replays&&!G.pk.rr&&!(RE.cur&&RE.cur.hints.length);let n=0,t=0;
 const tick=()=>{if(!same()||n++>80)return;if(A1.idle()){if(!t)t=Date.now();if(Date.now()-t>=LA2.C.params.readGap){G.pk.r2=1;PICK.play(0);return}}else t=0;setTimeout(tick,150)};setTimeout(tick,400)};
{const _p=PICK.play;PICK.play=function(man){const r=_p.apply(this,arguments);try{const l=A1.lv();if(l&&!man&&l.p.twice&&G.pk&&!G.pk.r1){G.pk.r1=1;A1.again()}}catch(e){}return r}}
/* ---------- 線索：★ 說出類別 ---------- */
{const _s=PH.sem;PH.sem=function(c,n){try{const l=A1.lv();if(l&&l.p.clue&&c&&!n){const h=A1.hy(c);if(h&&h!==c.text&&!h.includes(c.text))return'它屬於「'+h+'」'}}catch(e){}return _s.apply(this,arguments)}}
/* ---------- 提示按鈕：「再念一次」等於按「聽題目」，不算提示；★★ 只有這一步，可以一直按 ---------- */
{const _n=LA2.phNext;LA2.phNext=()=>{const l=A1.lv();if(!l)return _n();if(l.p.ph.includes('R')&&(l.p.ph.length===1||!(G.pk&&G.pk.rr)))return'R';return _n()}}
LA2.PH.R=['再念一次',''];
{const _o=LA2.phOrder;LA2.phOrder=()=>_o().filter(k=>k!=='R')}
{const _g=LA2.phGo;LA2.phGo=()=>{if(A1.lv()&&G.on&&!G.lock&&LA2.phNext()==='R'){G.pk.rr=1;PICK.play(1);LA2.phUi();return}_g()}}
{const _u=LA2.phUi;LA2.phUi=()=>{_u();const b=$('#la2ph'),l=A1.lv();if(b&&l&&l.p.ph.length===1&&l.p.ph[0]==='R')b.textContent='🔊 再念一次'}}
/* ---------- ★ 選錯後：自動說線索（沒有線索或已經說過，就再念一次題目）---------- */
A1.help=()=>{const q=G.rid+':'+G.i,same=()=>G.on&&!G.lock&&!G.paused&&G.rid+':'+G.i===q;let n=0;const tick=()=>{if(!same()||n++>60)return;if(!A1.idle()){setTimeout(tick,150);return}
 const used=RE.cur&&RE.cur.hints.some(h=>h.type==='P2');if(!used&&LA2.phOrder().includes('P2'))PICK.hint('P2');else PICK.play(0);LA2.phUi()};setTimeout(tick,350)};
{const _c=PICK.choose;PICK.choose=function(){const n=G.tries,r=_c.apply(this,arguments);try{const l=A1.lv();if(l&&l.p.autoClue&&G.on&&!G.lock&&G.tries>n)A1.help()}catch(e){}return r}}
/* 紀錄：這一題有沒有顯示國字、幾個選項、是不是同類 */
{const _c=RE.close;RE.close=function(){const l=A1.lv(),pk=G&&G.pk,rec=_c.apply(this,arguments);try{if(rec&&l&&pk&&rec.ext&&rec.ext.la2){rec.ext.la2.text=pk.txt?1:0;rec.ext.la2.opts=pk.opts.length;rec.ext.la2.dist=l.p.dist}}catch(e){}return rec}}
/* ==================== ★★★ 文字辨認 ==================== */
A1.rd=()=>{const l=A1.lv();return l&&l.p.read?l:null};
/* 一個國字配一組注音才能出題 */
A1.toks=c=>{const t=zyToks(c.zy||'');return t.length===[...(c.text||'')].length?t:null};
A1.fRead=c=>!!(c.img&&c.zy&&c.text&&!c.part&&A1.toks(c)&&PH.ok(c,'pick','word'));
LA2.ACT.readPic=(s,l)=>({...FL.cPick('word',l.n,{pkN:l.p.n,pkDist:l.p.dist}),ok:()=>LA2.cnt(A1.fRead,'有圖片和注音的詞彙'),la2f:A1.fRead});
/* 直式注音：輕聲在最上面，其他聲調在右邊 */
A1.zyHtml=c=>{const t=A1.toks(c)||[];return[...c.text].map((x,i)=>{const a=(t[i]||[]).filter(s=>s!==' '),sy=a.filter(s=>!/[ˊˇˋ˙]/.test(s)),tn=a.find(s=>/[ˊˇˋ]/.test(s))||'',li=a.includes('˙');
 return`<span class="la2z"><b>${esc(x)}</b><span class="la2zc"><i>${li?'<s class="q">˙</s>':''}${sy.map(s=>`<s>${esc(s)}</s>`).join('')}</i><u>${tn}</u></span></span>`}).join('')};
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{const m=$('#mid'),q=m&&m.querySelector('.pkq'),c=G.cur;if(A1.rd()&&q&&c){const rep=q.querySelector('.rep'),t=$('#pkt'),w=$('#pkw');if(rep)rep.remove();if(t)t.parentNode.remove();if(w)w.remove();const d=m.querySelector('#word');
 if(d)d.remove();q.insertAdjacentHTML('afterbegin',`<div id="la2rd" aria-label="${esc(c.text)}">${A1.zyHtml(c)}</div>`)}}catch(e){console.warn('LA2 read',e)}return r}}
/* 這個層級不播放題目 */
{const _p=PICK.play;PICK.play=function(){if(A1.rd())return;return _p.apply(this,arguments)}}
{const _c=PICK.choose;PICK.choose=function(){const n=G.tries,r=_c.apply(this,arguments);try{const m=$('#msg');if(A1.rd()&&m&&G.on&&!G.lock&&G.tries>n)m.textContent='再看一次字，念念看'}catch(e){}return r}}
{const _t=V2.tasks;V2.tasks=function(){return A1.rd()?[['read','👀 看字'],['pick','🖼 選']]:_t.apply(this,arguments)}}
/* 紀錄：自己讀字不是聽覺理解，改記為「認讀文字」，不進入聽覺理解統計，也不排進聽力複習 */
GAMEN.read='認讀文字（看字選圖）';
{const _u=REV.upd;REV.upd=function(){if(A1.rd())return;return _u.apply(this,arguments)}}
{const _c=RE.close;RE.close=function(){const l=A1.rd(),rec=_c.apply(this,arguments);if(rec&&l&&rec.game==='pick'){rec.game='read';rec.channel='literacy';rec.taskId='S1.read';rec.indicators=(LA2.st('A01').ind||[]).filter(x=>x!=='M1')}return rec}}
{const st=document.createElement('style');st.textContent='#la2rd{display:flex;justify-content:center;flex-wrap:nowrap;gap:clamp(6px,1.2vw,16px);line-height:1;font-size:clamp(34px,min(9vh,11vw),76px);padding:2px 0}.la2z{display:inline-flex;align-items:center;gap:.06em}.la2z b{font-weight:800}.la2zc{display:inline-flex;align-items:center;font-size:.4em;font-weight:700;min-width:1.7em}.la2zc i{display:flex;flex-direction:column;font-style:normal;line-height:1}.la2zc s{text-decoration:none;display:block;text-align:center}.la2zc s.q{font-size:1.9em;height:.35em;line-height:.6}.la2zc u{text-decoration:none;font-size:1.5em;line-height:1;margin-left:.02em;min-width:.5em}';document.head.appendChild(st)}
}
