/* 詞彙特快車｜詞彙認識站 ★★★ 看圖選字：點選項就念出那個詞（教師 2026-12-10）
   目的：學生透過聽，慢慢練習認字。
   選錯：念出點到的詞 → 1 秒後說「再一次喔」，那個選項變淡，可以再選別的。
   選對：念出點到的詞 → 1 秒後說「答對了」，照常進下一題。
   念的時候先不能再點（避免連點）；答題快慢（答對囉的計時、依秒數重複出題）仍以「按下的那一刻」計算。 */
if(LA2.on){
const PT={gap:1000,busy:0};window.LA2PT=PT;
PT.on=()=>!!(window.LA2A1&&LA2A1.pt()&&G.on&&G.pk&&S.set.mode==='pick');
{const _c=PICK.choose;PICK.choose=function(i){if(!PT.on())return _c.apply(this,arguments);
 const pk=G.pk;if(PT.busy||G.lock||G.paused||!pk||pk.dis.has(i)||!RE.cur)return;
 const o=pk.opts[i],c=o&&S.cards.find(x=>x.id===o.cid);if(!c)return _c.apply(this,arguments);
 const q=G.rid+':'+G.i,same=()=>G.on&&!G.paused&&G.rid+':'+G.i===q,self=this;
 PT.busy=1;try{LA2PZ.mark()}catch(e){}const b=document.querySelectorAll('#mid .pko')[i];if(b)b.classList.add('la2tap');
 const m=$('#msg');if(m){m.style.color='#2f6fe4';m.textContent='聽聽看：'+c.text}
 const go=()=>{PT.busy=0;if(!same())return;
  /* 按下的時間已經記好；這裡不要重新計時 */
  const mk=LA2PZ.mark,say=AM.say;LA2PZ.mark=()=>{};
  if(o.correct){LA2PZ.forceOk=1;try{_c.call(self,i)}finally{LA2PZ.mark=mk;setTimeout(()=>{LA2PZ.forceOk=0},1500)}return}
  /* 選錯：原本的錯誤音效照常，語音一律說「再一次喔」 */
  AM.say=function(k){return k==='retry'||k==='retry2'||k==='cheer'?false:say.apply(this,arguments)};
  try{_c.call(self,i)}finally{AM.say=say;LA2PZ.mark=mk}
  AM.say('retry');const n=$('#msg');if(n){n.style.color='#b8322b';n.textContent='再一次喔，選選看別的'}};
 PH.say([PH.word(c)],()=>setTimeout(go,PT.gap))}}
{const st=document.createElement('style');st.textContent='.pkg.la2pt .pko.la2tap{border-color:#ffb300;box-shadow:0 0 0 5px #ffe7a8}';document.head.appendChild(st)}
}
