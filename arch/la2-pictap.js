/* 詞彙特快車｜詞彙認識站 ★★ 文字辨認、★★★ 看圖選字：點選項就念出那個詞
   教師 2026-12-10：★★★ 點文字選項念出那個詞（學生透過聽，慢慢練習認字）。
   教師 2026-12-11：★★ 點圖片也念出圖片的名稱；不論對錯，按下後 0.3 秒內就跳出「答對了」或「再加油」，不用等詞念完再等 1 秒。
     （取代 2026-12-0x「★★ 答對後不念讀音」的決定）
   流程：按下 → 馬上念點到的詞、選項亮框 → 0.3 秒：判定對錯，畫面跳出「答對了！」或「再加油！」，答對的音效、選錯的選項變淡
         → 詞念完，馬上說「答對了」或「再一次喔」（不和詞語疊在一起）→ 答對的話說完才進下一題。
   答題快慢（答對囉、依秒數重複出題）仍以「按下的那一刻」計算。 */
if(LA2.on){
const PT={fb:300,busy:0,hold:null};window.LA2PT=PT;
PT.on=()=>!!(window.LA2A1&&LA2A1.rd()&&G.on&&G.pk&&S.set.mode==='pick');
PT.k=()=>G.rid+':'+G.i;
/* 念詞的時候，「答對了／再一次喔」先記著，詞念完馬上說 */
PT.VO=new Set(['ok','retry','retry2','cheer','done','pass']);
{const _a=AM.say;AM.say=function(k,o){const h=PT.hold;if(h&&PT.VO.has(k)&&!(o&&o.test)){try{if(h.k===PT.k()&&G.on){h.v=k==='ok'||k==='done'||k==='pass'?k:'retry';h.o=o;return false}}catch(e){}}return _a.apply(this,arguments)}}
PT.out=h=>{if(!h.v)return;try{if(!(G.on&&PT.k()===h.k))return}catch(e){return}if(h.v==='ok'){LA2PZ.forceOk=1;clearTimeout(PT.fo);try{AM.say('ok')}finally{PT.fo=setTimeout(()=>{LA2PZ.forceOk=0},1500)}}else AM.say(h.v,h.o)};
/* 畫面上跳出的字（不擋住按鈕） */
PT.pop=(good,i)=>{try{document.querySelectorAll('.la2fb').forEach(e=>e.remove());const b=document.querySelectorAll('#mid .pko')[i],m=$('#mid'),R=(b||m).getBoundingClientRect(),d=document.createElement('div');
 d.className='la2fb '+(good?'ok':'no');d.textContent=good?'⭕ 答對了！':'再加油！';d.setAttribute('aria-hidden','true');d.style.left=(R.left+R.width/2)+'px';d.style.top=(R.top+R.height/2)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1300)}catch(e){}};
{const _c=PICK.choose;PICK.choose=function(i){if(!PT.on())return _c.apply(this,arguments);
 const pk=G.pk;if(PT.busy||G.lock||G.paused||!pk||pk.dis.has(i)||!RE.cur)return;
 const o=pk.opts[i],c=o&&S.cards.find(x=>x.id===o.cid);if(!c)return _c.apply(this,arguments);
 const q=PT.k(),self=this,h={k:q,v:null};
 PT.busy=1;try{LA2PZ.mark()}catch(e){}const b=document.querySelectorAll('#mid .pko')[i];if(b)b.classList.add('la2tap');
 const m=$('#msg');if(m){m.style.color='#2f6fe4';m.textContent='聽聽看：'+c.text}
 PT.hold=h;let ended=0;const end=()=>{if(ended)return;ended=1;if(PT.hold===h){PT.hold=null;PT.out(h)}};
 PH.say([PH.word(c)],end);setTimeout(end,4000);
 setTimeout(()=>{PT.busy=0;if(!(G.on&&!G.paused&&PT.k()===q)){if(PT.hold===h)PT.hold=null;return}
  /* 按下的時間已經記好；這裡不要重新計時 */
  /* 答對時原本會停掉正在播的聲音（V2.done）：詞還沒念完就先不要停 */
  /* 這兩個層級答對一律說「答對了」（不論快慢、有沒有先錯）*/
  if(o.correct){LA2PZ.forceOk=1;clearTimeout(PT.fo);PT.fo=setTimeout(()=>{LA2PZ.forceOk=0},2500)}
  const mk=LA2PZ.mark,zs=ZQ.stop;LA2PZ.mark=()=>{};if(!ended)ZQ.stop=()=>{};try{_c.call(self,i)}finally{LA2PZ.mark=mk;ZQ.stop=zs}
  const n=$('#msg');if(n){if(o.correct){n.style.color='var(--leaf)';n.textContent='答對了！'}else{n.style.color='#b8322b';n.textContent='再加油！選選看別的'}}
  PT.pop(!!o.correct,i);
  /* 詞已經念完（很短的詞）：直接說 */
  if(ended&&h.v){const v=h.v;h.v=null;PT.out({k:q,v})}},PT.fb)}}
/* 答對後：「答對了」說完才換下一題 */
{const _a=FL.adv;FL.adv=function(fn,ms){if(!PT.on())return _a.apply(this,arguments);const t0=Date.now(),w=function(){if((PT.hold||ZQ.busy||AM.cur)&&Date.now()-t0<ms+5000){setTimeout(w,120);return}fn()};return _a.call(this,w,ms)}}
{const st=document.createElement('style');st.textContent='.pkg .pko.la2tap{border-color:#ffb300;box-shadow:0 0 0 5px #ffe7a8}'
 +'.la2fb{position:fixed;z-index:60;transform:translate(-50%,-50%);pointer-events:none;font-size:clamp(30px,5vw,52px);font-weight:800;padding:8px 22px;border-radius:999px;background:#fff;box-shadow:0 4px 16px #0003;white-space:nowrap;animation:la2fb 1.3s ease-out forwards}'
 +'.la2fb.ok{color:#1e8a3c;border:4px solid #7fd08f}.la2fb.no{color:#c0502b;border:4px solid #f3b38f}'
 +'@keyframes la2fb{0%{opacity:0;transform:translate(-50%,-30%) scale(.7)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}22%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%)}}'
 +'@media (prefers-reduced-motion:reduce){.la2fb{animation:none}}';document.head.appendChild(st)}
}
