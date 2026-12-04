/* 詞彙特快車｜螢幕注音鍵盤比照裝置內建鍵盤的位置（教師 2026-12-04 決定，依教師提供的 iPhone、iPad 截圖）
   注音符號順序本來就和內建鍵盤一樣（大千），這裡調整的是：
   ① 每排錯開的方式（一排比一排往右縮）
   ② 刪除鍵 ⌫：手機在第 4 排最右邊（ㄥ 右邊）；iPad 在第 1 排最右邊（ㄦ 右邊）
   ③ 一聲（空白鍵）：最下面一排中間的長條
   手機或 iPad 依螢幕短邊判斷（短邊 < 600 是手機）；電腦用 iPad 的排列（和實體鍵盤一樣，刪除鍵在右上）。
   按鍵的功能（tkP／tkB）、聲調鍵的淺藍色、按鍵高度都沿用原本的設定。 */
if(LA2.on){
const KB={};window.LA2KB=KB;
KB.phone=()=>{try{return Math.min(screen.width,screen.height)<600}catch(e){return false}};
/* 每排：[開頭空白（以一個鍵寬為單位）, 按鍵]；'BS'＝刪除鍵 */
KB.L={
 phone:{W:11.2,rows:[[.1,'1234567890-'],[.45,'qwertyuiop'],[.7,"asdfghjkl;"],[0,'zxcvbnm,./','BS']],sp:[2.6,6]},
 pad:{W:12.2,rows:[[0,'1234567890-','BS'],[.35,'qwertyuiop'],[.55,"asdfghjkl;"],[1.35,'zxcvbnm,./']],sp:[3,6.2]}};
KB.kind=()=>KB.phone()?'phone':'pad';
KB.html=()=>{const k=KB.kind(),L=KB.L[k],m=k==='phone'?2:3,u=x=>`calc(${(x*100/L.W).toFixed(3)}% - ${m*2}px)`,gap=x=>x?`<i class="kbg" style="width:${(x*100/L.W).toFixed(3)}%"></i>`:'';
 const key=c=>{const s=ZKK[c];return `<button class="tkb${/[ˊˇˋ˙]/.test(s)?' tn':''}" style="width:${u(1)}" onpointerdown="tkP(event,'${s}')">${s}</button>`};
 const bs=`<button class="tkb tks kbbs" style="width:${u(1.2)}" onpointerdown="tkB(event)" aria-label="倒退">⌫</button>`;
 return `<div class="la2kb" data-kb="${k}">`+L.rows.map(([o,s,x])=>`<div class="tkr kbr">${gap(o)}${[...s].map(key).join('')}${x==='BS'?bs:''}</div>`).join('')+
  `<div class="tkr kbr tkx">${gap(L.sp[0])}<button class="tkb tks kbsp" style="width:${u(L.sp[1])}" onpointerdown="tkP(event,' ')">空白（一聲）</button></div></div>`};
/* 原本的鍵盤畫好之後，換成依裝置排列的鍵盤（只換按鍵排列，其他按鈕不動） */
KB.swap=()=>{try{const b=$('#bot');if(!b||b.querySelector('.la2kb'))return;const rs=[...b.querySelectorAll(':scope>.tkr')];if(rs.length<5)return;
  rs[0].insertAdjacentHTML('beforebegin',KB.html());rs.forEach(r=>r.remove())}catch(e){console.warn('LA2 kb',e)}};
{const _k=kBot;kBot=function(){const r=_k.apply(this,arguments);KB.swap();return r}}
/* 填答欄位（會變藍色的格子）：字和字之間留約 0.3 公分（教師 2026-12-04）。
   手機上每個格子會比欄位寬一點、左右各凸出幾像素，看起來兩個字黏在一起；這裡量實際看得到的距離，補到 KB.GAP。 */
KB.GAP=18;   /* 像素；手機、iPad 上約 0.3 公分 */
KB.space=()=>{try{const w=document.querySelector('#word.ans');if(!w)return;const ac=[...w.children].filter(e=>e.classList.contains('ac'));ac.forEach(e=>e.style.marginLeft='');
  for(let i=1;i<ac.length;i++){const a=[...ac[i-1].querySelectorAll('.zs')],b=[...ac[i].querySelectorAll('.zs')];if(!a.length||!b.length)continue;
   const r1=a.at(-1).getBoundingClientRect(),r2=b[0].getBoundingClientRect();if(r2.top>r1.bottom-2)continue;   /* 換到下一行就不用補 */
   const vis=r2.left-r1.right;if(vis<KB.GAP-0.5)ac[i].style.marginLeft=(KB.GAP-vis)+'px'}}catch(e){console.warn('LA2 kb gap',e)}};
{const _s=showK;showK=function(){const r=_s.apply(this,arguments);KB.space();return r}}
addEventListener('resize',()=>{clearTimeout(KB.rt);KB.rt=setTimeout(KB.space,150)});
(()=>{const st=document.createElement('style');st.textContent=
 '.la2kb{width:100%;max-width:min(880px,100%);margin:0 auto;flex:0 0 100%}'+
 '.la2kb .kbr{display:flex;justify-content:flex-start;gap:0;width:100%;max-width:none;margin:3px 0}'+
 '.la2kb .kbg{display:block;flex:0 0 auto}'+
 '.la2kb .tkb{flex:0 0 auto;max-width:none;min-width:0;margin:0 3px;padding:0}'+
 '.la2kb[data-kb=phone] .tkb{margin:0 2px}'+
 '.la2kb .kbsp{font-size:clamp(13px,2.2vw,20px);color:#4a5a6e}.la2kb .kbbs{font-size:clamp(18px,3vw,28px)}'+
 '@media (max-height:520px){.la2kb .kbr{margin:2px 0}}';document.head.appendChild(st)})();
}
