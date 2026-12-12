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
A1.clash=(a,b)=>a.id===b.id||a.img===b.img||a.text.includes(b.text)||b.text.includes(a.text)||A1.part(a,b)||A1.part(b,a)||A1.hy(a)===b.text||A1.hy(b)===a.text||LA2.C.params.confuse.some(g=>g.includes(a.text)&&g.includes(b.text))||A1.cfAdd(a,b);
/* 教師在「學習架構 → 易混淆詞」勾選的組合（S.set.confuseAdd＝['詞a|詞b',…]，教師 2026-12-11） */
A1.cfAdd=(a,b)=>{const x=S.set&&S.set.confuseAdd;if(!Array.isArray(x)||!x.length)return false;const k1=a.text+'|'+b.text,k2=b.text+'|'+a.text;return x.includes(k1)||x.includes(k2)};
/* 同類程度：4 同細類、3 資料標為同類、2 同大類、1 同主題、0 不同 */
A1.near=(a,b)=>{const h=A1.hy(a);return h&&h===A1.hy(b)?4:(A1.w(a.id).rel||[]).some(r=>r.t==='同類'&&r.id===b.id)?3:A1.any(A1.sem(a),A1.sem(b))?2:A1.any(A1.theme(a),A1.theme(b))?1:0};
/* 教師 2026-12-11 語意選擇：同類、相似的圖為主；這一輪連續 p.missOpen 題第一次就選錯，下一題改回原本的不同類（答對一題後再回到同類） */
A1.same=l=>!!(l&&l.p.dist==='same'&&!(l.p.missOpen&&((G&&G.qaMiss)||0)>=l.p.missOpen));
A1.sameNow=()=>A1.same(A1.lv());
A1.pick=(c,n,same)=>{const scope=new Set((LRN.words(pool())||[]).map(x=>x.id)),cand=shuffle(S.cards.filter(x=>x.img&&!x.part&&!(window.LA2H&&LA2H(x))&&(scope.has(x.id)||x.lib)&&!A1.clash(c,x))).map(x=>({x,k:A1.near(c,x),s:scope.has(x.id)?1:0}));
 cand.sort((a,b)=>same?b.k-a.k||b.s-a.s:a.k-b.k||b.s-a.s);const out=[];
 for(const pass of[1,0]){for(const{x}of cand){if(out.length>=n)break;if(out.includes(x)||out.some(y=>A1.clash(x,y)||(pass&&!same&&A1.near(x,y)>0)))continue;out.push(x)}}
 return out};
{const _b=PICK.build;PICK.build=function(c){const r=_b.apply(this,arguments),l=A1.lv();if(!r||!l||r.sub!=='word')return r;
 const ok=r.opts.find(o=>o.correct),sm=A1.same(l),d=l.act==='picText'?A1.pickT(c,l.p.n-1,l.p.dist==='diff'):A1.pick(c,l.p.n-1,sm);if(!d.length)return r;r.dist0=l.act==='picText'?l.p.dist:sm?'same':'diff';
 r.opts=shuffle([ok,...d.map(x=>({cid:x.id,img:x.img,imgId:WD.imgId(x),correct:false,gen:false}))]);if(l.act==='picText'&&d.length<l.p.n-1)return r;r.ci=r.opts.findIndex(o=>o.correct);if(l.p.text)r.txt=1;return r}}
/* ---------- 國字：★ 直接顯示；★★ 不顯示（聲音播不出來時，原本的文字備援照常出現）---------- */
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{const l=A1.lv(),b=$('#pkt');if(l&&b)b.style.display='none'}catch(e){}return r}}
/* ---------- 念題：★ 念兩次，中間停一下；學生已經作答或按了按鈕就不再念 ---------- */
A1.idle=()=>!ZQ.busy&&!SP.speaking&&!AM.cur;
A1.again=()=>{const q=G.rid+':'+G.i,same=()=>G.on&&!G.lock&&!G.paused&&G.rid+':'+G.i===q&&G.pk&&!G.pk.ch.length&&!G.pk.replays&&!G.pk.rr&&!(RE.cur&&RE.cur.hints.length);let n=0,t=0;
 const tick=()=>{if(!same()||n++>80)return;if(A1.idle()){if(!t)t=Date.now();if(Date.now()-t>=LA2.C.params.readGap){G.pk.r2=1;PICK.play(0);return}}else t=0;setTimeout(tick,150)};setTimeout(tick,400)};
{const _p=PICK.play;PICK.play=function(man){const r=_p.apply(this,arguments);try{const l=A1.lv();if(l&&!man&&l.p.twice&&G.pk&&!G.pk.r1){G.pk.r1=1;A1.again()}}catch(e){}return r}}
/* ---------- 線索：★ 說出類別（選項裡有同類的圖時，說類別沒有幫助，改用原本的語意線索）---------- */
{const _s=PH.sem;PH.sem=function(c,n){try{const l=A1.lv();if(l&&l.p.clue&&c&&!n){const h=A1.hy(c),sm=G&&G.pk&&G.pk.opts&&G.pk.opts.some(o=>!o.correct&&A1.hy(A1.card(o.cid)||{})===h);if(h&&h!==c.text&&!h.includes(c.text)&&!sm)return'它屬於「'+h+'」'}}catch(e){}return _s.apply(this,arguments)}}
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
{const _c=RE.close;RE.close=function(){const l=A1.lv(),pk=G&&G.pk,rec=_c.apply(this,arguments);try{if(rec&&l&&pk&&rec.ext&&rec.ext.la2){rec.ext.la2.text=pk.txt||l.p.zyq?1:0;rec.ext.la2.opts=pk.opts.length;rec.ext.la2.dist=pk.dist0||l.p.dist;if(l.p.missOpen){const f=pk.ch&&pk.ch[0];if(f)G.qaMiss=f.ok?0:(G.qaMiss||0)+1;rec.ext.la2.miss=G.qaMiss||0}}}catch(e){}return rec}}
/* ==================== ★★★ 文字辨認 ==================== */
A1.rd=()=>{const l=A1.lv();return l&&l.p.read?l:null};
A1.pt=()=>{const l=A1.lv();return l&&l.act==='picText'?l:null};
/* 一個國字配一組注音才能出題 */
A1.toks=c=>{const t=zyToks(c.zy||'');return t.length===[...(c.text||'')].length?t:null};
A1.fRead=c=>!!(c.img&&c.zy&&c.text&&!c.part&&A1.toks(c)&&PH.ok(c,'pick','word'));
LA2.ACT.readPic=(s,l)=>({...FL.cPick('word',l.n,{pkN:l.p.n,pkDist:l.p.dist}),ok:()=>LA2.cnt(A1.fRead,'有圖片和注音的詞彙'),la2f:A1.fRead});
LA2.ACT.picText=LA2.ACT.readPic;
A1.card=id=>S.cards.find(x=>x.id===id);
/* 直式注音：輕聲在最上面，其他聲調在右邊 */
A1.zyHtml=c=>{const t=A1.toks(c)||[];return[...c.text].map((x,i)=>{const a=(t[i]||[]).filter(s=>s!==' '),sy=a.filter(s=>!/[ˊˇˋ˙]/.test(s)),tn=a.find(s=>/[ˊˇˋ]/.test(s))||'',li=a.includes('˙');
 return`<span class="la2z"><b>${esc(x)}</b><span class="la2zc"><i>${li?'<s class="q">˙</s>':''}${sy.map(s=>`<s>${esc(s)}</s>`).join('')}</i><u data-t="${tn?'ˊˇˋ'.indexOf(tn)+1:0}">${tn}</u></span></span>`}).join('')};
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{const m=$('#mid'),q=m&&m.querySelector('.pkq'),c=G.cur;if(A1.rd()&&!A1.pt()&&q&&c){const rep=q.querySelector('.rep'),t=$('#pkt'),w=$('#pkw');if(rep)rep.remove();if(t)t.parentNode.remove();if(w)w.remove();const d=m.querySelector('#word');
 if(d)d.remove();q.insertAdjacentHTML('afterbegin',`<div id="la2rd" aria-label="${esc(c.text)}">${A1.zyHtml(c)}</div>`)}}catch(e){console.warn('LA2 read',e)}return r}}
/* 這個層級不播放題目 */
{const _p=PICK.play;PICK.play=function(){if(A1.rd())return;return _p.apply(this,arguments)}}
{const _c=PICK.choose;PICK.choose=function(){const n=G.tries,r=_c.apply(this,arguments);try{const m=$('#msg');if(A1.rd()&&m&&G.on&&!G.lock&&G.tries>n)m.textContent=A1.pt()?'再看看圖，念念看每個詞':'再看一次字，念念看'}catch(e){}return r}}
{const _t=V2.tasks;V2.tasks=function(){return A1.pt()?[['read','🖼 看圖'],['pick','字 選字']]:A1.rd()?[['read','👀 看字'],['pick','🖼 選']]:_t.apply(this,arguments)}}
/* 紀錄：自己讀字不是聽覺理解，改記為「認讀文字」，不進入聽覺理解統計，也不排進聽力複習 */
GAMEN.read='認讀文字（看字選圖、看圖選字）';
{const _u=REV.upd;REV.upd=function(){if(A1.rd())return;return _u.apply(this,arguments)}}
{const _c=RE.close;RE.close=function(){const l=A1.rd(),rec=_c.apply(this,arguments);if(rec&&l&&rec.game==='pick'){rec.game='read';rec.channel='literacy';rec.taskId='S1.read';rec.indicators=(LA2.st('A01').ind||[]).filter(x=>x!=='M1')}return rec}}
{const st=document.createElement('style');st.textContent='#la2rd,#la2zq{display:flex;justify-content:center;flex-wrap:nowrap;gap:clamp(6px,1.2vw,16px);line-height:1;font-size:clamp(34px,min(9vh,11vw),76px);padding:2px 0}.la2z{display:inline-flex;align-items:center;gap:.06em}.la2z b{font-weight:800}.la2zc{display:inline-flex;align-items:center;font-size:.4em;font-weight:700;min-width:1.7em}.la2zc i{display:flex;flex-direction:column;font-style:normal;line-height:1}.la2zc s{text-decoration:none;display:block;text-align:center}.la2zc s.q{font-size:1.9em;height:.35em;line-height:.6}.la2zc u{text-decoration:none;font-size:1.5em;line-height:1;margin-left:.02em;min-width:.5em}';document.head.appendChild(st)}

/* ==================== 教師 2026-12-10：★ 聽詞選圖的題目加國字＋注音（照樣念題目）==================== */
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{const l=A1.lv(),m=$('#mid'),q=m&&m.querySelector('.pkq'),c=G.cur;
 if(l&&l.p.zyq&&q&&c&&!q.querySelector('#la2zq'))q.insertAdjacentHTML('afterbegin',`<div id="la2zq" aria-label="${esc(c.text)}">${A1.zyHtml(c)}</div>`)}catch(e){console.warn('LA2 zyq',e)}return r}}
/* ==================== ★★★ 看圖選字：題目只有圖片、不念；三個選項是國字＋注音、字數一樣的同類詞 ==================== */
A1.len=c=>[...(c.text||'')].length;
/* 錯的選項：字數一樣＞同類＞教材範圍內；不夠時放寬字數。仍然避開互相包含、上下位、易混淆的詞 */
A1.pickT=(c,n,far)=>{const scope=new Set((LRN.words(pool())||[]).map(x=>x.id)),L=A1.len(c),
  cand=shuffle(S.cards.filter(x=>x.id!==c.id&&A1.fRead(x)&&!(window.LA2H&&LA2H(x))&&(scope.has(x.id)||x.lib)&&!A1.clash(c,x))).map(x=>({x,l:A1.len(x)===L?1:0,k:A1.near(c,x),s:scope.has(x.id)?1:0}));
 cand.sort((a,b)=>b.l-a.l||(far?a.k-b.k:b.k-a.k)||b.s-a.s);const out=[];
 for(const{x}of cand){if(out.length>=n)break;if(out.some(y=>A1.clash(x,y)||y.text===x.text))continue;out.push(x)}return out};
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{const m=$('#mid'),q=m&&m.querySelector('.pkq'),c=G.cur,pk=G.pk;if(A1.pt()&&q&&c&&pk){
  ['.rep','#pkw','#word','#la2rd','#la2zq'].forEach(k=>{const e=q.querySelector(k);if(e)e.remove()});const t=$('#pkt');if(t&&t.parentNode)t.parentNode.remove();
  const g=q.querySelector('.pkg');if(g){g.classList.add('la2pt');const mx=Math.max(...pk.opts.map(o=>A1.len(A1.card(o.cid)||{text:''}))) ;g.style.setProperty('--ptl',mx||2);
   [...g.querySelectorAll('.pko')].forEach((b,i)=>{const o=pk.opts[i],w=o&&A1.card(o.cid);if(!w)return;b.innerHTML=`<span class="la2ptw">${A1.zyHtml(w)}</span>`;b.setAttribute('aria-label',w.text)})}
  if(!q.querySelector('#la2pq'))q.insertAdjacentHTML('afterbegin',`<div id="la2pq"><img src="${esc(c.img)}" alt=""></div>`)}}catch(e){console.warn('LA2 picText',e)}return r}}
/* 版面：手機直放或窄畫面三個選項排一欄，其他排一列；圖片和字依畫面大小自動調整，不用捲動 */
{const _r=P46.run;P46.run=function(){const m=$('#mid'),g=m&&m.querySelector('.pkg.la2pt'),pq=m&&m.querySelector('#la2pq');if(!g||!pq||!G.on||!A1.pt())return _r.apply(this,arguments);
 try{const cs=getComputedStyle(m),H=m.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),W=m.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),set=(k,v)=>m.style.setProperty(k,v),
  over=()=>m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1,L=+g.style.getPropertyValue('--ptl')||2;
  [...m.children].forEach(e=>{e.style.zoom=''});g.classList.remove('p46');
  let rest=0;[...g.parentNode.children].forEach(e=>{if(e!==g&&e!==pq)rest+=e.getBoundingClientRect().height+8});
  const fr=(W/3-70)/(L*2),fc=(W-70)/(L*2),col=W<560||W/H<.8||(fr<38&&H-rest-3*(Math.min(64,fc)*1.3+30)-24>=200);g.classList.toggle('la2col',col);
  let f=Math.floor(Math.min(64,col?fc:fr));f=Math.max(24,f);
  const optH=f=>col?3*(f*1.3+30)+24:f*1.3+30;
  let s=Math.floor(Math.min(420,W*(col?.8:.6),H-rest-optH(f)-24));
  while(s<120&&f>28){f-=2;s=Math.floor(Math.min(420,W*(col?.8:.6),H-rest-optH(f)-24))}
  set('--ptf',f+'px');set('--pts',Math.max(80,s)+'px');
  const wide=()=>m.scrollWidth>m.clientWidth+1||g.scrollWidth>g.clientWidth+1,tall=()=>m.scrollHeight>m.clientHeight+1;
  for(let i=0;i<30&&wide()&&f>24;i++){f-=2;set('--ptf',f+'px')}
  for(let i=0;i<40&&tall()&&s>80;i++){s-=8;set('--pts',s+'px')}
  for(let i=0;i<20&&over()&&f>24;i++){f-=2;set('--ptf',f+'px')}}catch(e){console.warn('LA2 picText fit',e)}}}
{const st=document.createElement('style');st.textContent='#la2pq{display:flex;justify-content:center}#la2pq img{width:var(--pts,260px);height:var(--pts,260px);object-fit:contain;border-radius:18px;background:#fff;border:3px solid #dbe5f3}'
 +'#la2zq{font-size:clamp(30px,min(7vh,9vw),60px)}'
 +'.pkg.la2pt{grid-template-columns:repeat(3,auto);gap:12px;width:auto}.pkg.la2pt.la2col{grid-template-columns:1fr;width:min(100%,560px)}'
 +'.pkg.la2pt .pko{min-height:0;display:flex;align-items:center;justify-content:center;padding:10px 18px;font-size:var(--ptf,44px);color:#1f3a5f}'
 +'.la2ptw{display:flex;justify-content:center;flex-wrap:nowrap;gap:.12em;line-height:1;pointer-events:none}';document.head.appendChild(st)}

/* ==================== 教師 2026-12-10：聲調放在注音的中間（比照課本「您好」）====================
   ˊˇˋ 這幾個符號在字型裡畫在偏上方，直接置中看起來會在右上角。
   用畫布量出這台裝置字型裡聲調符號實際的上下位置，再往下移到注音那一欄的正中間（iPhone、Android、電腦的字型不同，各自量）。 */
A1.toneFix=()=>{try{const u=document.createElement('span');u.className='la2z';u.style.cssText='position:absolute;left:-9999px;top:0;font-size:100px';u.innerHTML='<b>好</b><span class="la2zc"><i><s>ㄏ</s><s>ㄠ</s></i><u data-t="2">ˇ</u></span>';document.body.appendChild(u);
 const e=u.querySelector('.la2zc u'),cs=getComputedStyle(e),F=parseFloat(cs.fontSize),cv=document.createElement('canvas').getContext('2d');cv.font=`${cs.fontWeight} ${F}px ${cs.fontFamily}`;
 /* 不靠字型的上下邊界資料（各瀏覽器給的不一樣）：以注音符號「ㄨ」的中心當作一格的正中間，把聲調符號的中心移到同一高度 */
 /* 把字畫在畫布上、掃描有顏色的列，找出墨跡的上下緣（iPhone／iPad 的 Safari 量不到聲調符號的下緣，所以不用 measureText 的數值） */
 const W=Math.ceil(F*2),H=Math.ceil(F*3),cn=cv.canvas;cn.width=W;cn.height=H;cv.font=`${cs.fontWeight} ${F}px ${cs.fontFamily}`;cv.textBaseline='alphabetic';
 const ink=t=>{cv.clearRect(0,0,W,H);cv.fillStyle='#000';cv.fillText(t,F*.3,F*2);const d=cv.getImageData(0,0,W,H).data;let top=-1,bot=-1;for(let y=0;y<H;y++){let on=0;for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){on=1;break}if(on){if(top<0)top=y;bot=y}}return top<0?null:F*2-(top+bot+1)/2},ref=ink('ㄨ'),R=document.documentElement.style;
 if(ref!=null)['ˊ','ˇ','ˋ'].forEach((t,i)=>{const c=ink(t);if(c==null)return;R.setProperty('--la2t'+(i+1),((c-ref)/F).toFixed(3)+'em')});
 u.remove();A1.tf=1}catch(e){console.warn('LA2 tone',e)}};
{const st=document.createElement('style');st.textContent='.la2zc u{display:inline-block}.la2zc u[data-t="1"]{transform:translateY(var(--la2t1,.3em))}.la2zc u[data-t="2"]{transform:translateY(var(--la2t2,.3em))}.la2zc u[data-t="3"]{transform:translateY(var(--la2t3,.3em))}';document.head.appendChild(st)}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(A1.toneFix);if(document.body)A1.toneFix();else addEventListener('DOMContentLoaded',A1.toneFix);
/* ---------- 詞彙整合站（選圖後說）的干擾圖：避開兩個都可能對的選項（教師 2026-12-12，適性練習檢查第 2 項）----------
   原本用舊的挑圖方式：「相似」只看語意、主題、詞性，沒有避開上下位（父母／爸爸、家人／爸爸）、互相包含（桃子／水蜜桃）、易混淆（堂姐／姐姐）。
   修正：「相似」改用詞彙認識站同一套挑圖（A1.pick 同類優先，會避開上面這些，也套用老師勾的易混淆詞）；
   「隨機」維持隨機，只把會混淆的那張換掉。只影響「選圖後說」（不含問句版，問句版另有題庫檢查）。 */
A1.ok3=(c,ds)=>{const all=[c,...ds];return all.every((a,i)=>all.every((b,j)=>j<=i||!A1.clash(a,b)))};
{const _b=PICK.build;PICK.build=function(c){const r=_b.apply(this,arguments);try{const L=LA2.cur(),l=LA2.curLv();
  if(!r||r.sub!=='word'||!L||!l||l.act!=='pickSay'||l.p.qa||A1.lv()||!c)return r;
  const ok=r.opts.find(o=>o.correct),n=r.opts.length,ps=PS(),mk=x=>({cid:x.id,img:x.img,imgId:WD.imgId(x),correct:false,gen:false});
  let ds=r.opts.filter(o=>!o.correct).map(o=>byId(o.cid)).filter(Boolean);
  if(ps.pkDist==='near'){const d=A1.pick(c,n-1,true);if(d.length===n-1)ds=d}
  else if(!A1.ok3(c,ds)){const keep=[];for(const d of ds)if(A1.ok3(c,[...keep,d]))keep.push(d);
   const pool=shuffle(S.cards.filter(x=>x.img&&!x.part&&x.lib&&x.id!==c.id&&!(window.LA2H&&LA2H(x))));for(const x of pool){if(keep.length>=n-1)break;if(!keep.some(y=>y.id===x.id)&&A1.ok3(c,[...keep,x]))keep.push(x)}
   if(keep.length===n-1)ds=keep}
  r.opts=shuffle([ok,...ds.map(mk)]);r.ci=r.opts.findIndex(o=>o.correct)}catch(e){console.warn('LA2 pickSay dist',e)}return r}}
}
