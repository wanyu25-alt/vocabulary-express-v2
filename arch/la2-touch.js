/* 詞彙特快車｜Android 平板點答案不靈敏、跳出長按文字選單（教師 2026-12-09）
   現象：孩子按得比較久，Android Chrome 把它當成「長按」：不算點擊，改跳出「複製／全選／網頁搜尋／詢問 Gemini」選單。
   處理：1. 學生畫面（#stu）禁止選取文字、長按選單、拖曳圖片；輸入框除外。
         2. 遊戲中攔下 contextmenu／selectstart／dragstart。
         3. 答案按鈕（選擇題 .pko、連連看 .mto、詞組卡 .phk、下方按鈕 #bot .btn）：手指按下、在同一個按鈕上放開就算點擊，
            不管按多久；放開時手指移動超過 15 像素不算（避免滑動誤觸）。之後瀏覽器自己補發的 click 會被擋掉，不會算兩次。
         電腦滑鼠不受影響（只處理觸控／觸控筆）。
   v23.6.6（教師 2026-12-10「手指一碰到就算」）：答案按鈕（.pko、.mto、.phk）改成手指按下的瞬間就作答，不等放開；
         下方的大人按鈕（#bot .btn）維持放開才算，避免誤按「跳過」。之後補發的 click 一樣擋掉。 */
if(LA2.on){
const TC={MOVE:15,SEL:'.pko,.mto,.phk,#bot .btn',FAST:'.pko,.mto,.phk',down:null,done:null,pass:0,n:0};window.LA2TOUCH=TC;
TC.inGame=()=>{try{return !!(G&&G.on)}catch(e){return false}};
TC.editable=el=>!!(el&&el.closest&&el.closest('input,textarea,select,[contenteditable="true"]'));
TC.target=el=>{const b=el&&el.closest?el.closest(TC.SEL):null;return b&&b.closest('#stu')&&!b.disabled?b:null};
(()=>{const st=document.createElement('style');st.textContent=
 '#stu,#stu *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}'+
 '#stu input,#stu textarea,#stu select,#stu [contenteditable="true"]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}'+
 '#stu img{-webkit-user-drag:none;user-drag:none}'+
 '#stu .pko,#stu .mto,#stu .phk,#stu .btn,#stu .tkb{touch-action:manipulation}';document.head.appendChild(st)})();
for(const ev of ['contextmenu','selectstart','dragstart'])document.addEventListener(ev,e=>{const t=e.target;if(t&&t.closest&&t.closest('#stu')&&TC.inGame()&&!TC.editable(t))e.preventDefault()},true);
TC.fire=(b,x,y,hold)=>{TC.done={b,t:Date.now(),x,y,hold};TC.n++;TC.pass=1;try{b.click()}finally{TC.pass=0}};
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!e.isPrimary)return;const b=TC.target(e.target);TC.down=null;if(!b)return;
 if(b.matches(TC.FAST)){TC.fire(b,e.clientX,e.clientY,e.pointerId);return}   /* 答案按鈕：一碰到就算 */
 TC.down={b,x:e.clientX,y:e.clientY,t:Date.now(),id:e.pointerId}},true);
/* 一碰到就算的按鈕：放開（或取消）後再擋 0.8 秒的補發 click */
const rel=e=>{const d=TC.done;if(d&&d.hold!=null&&d.hold===e.pointerId){d.hold=null;d.t=Date.now()}};
document.addEventListener('pointerup',rel,true);document.addEventListener('pointercancel',rel,true);
document.addEventListener('pointercancel',e=>{if(TC.down&&TC.down.id===e.pointerId)TC.down=null},true);
document.addEventListener('pointerup',e=>{const d=TC.down;TC.down=null;if(!d||d.id!==e.pointerId)return;
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>TC.MOVE)return;
 const at=document.elementFromPoint(e.clientX,e.clientY);if(!at||!d.b.contains(at)||!d.b.isConnected)return;
 TC.fire(d.b,e.clientX,e.clientY,null)},true);
/* 瀏覽器在放開後自己補發的 click：已經處理過，擋掉，避免算兩次 */
document.addEventListener('click',e=>{if(TC.pass)return;const d=TC.done;if(!d)return;if(d.hold==null&&Date.now()-d.t>800){TC.done=null;return}
 /* 按下後畫面可能已經換成新的按鈕，所以用「同一個位置」判斷，不用同一個元素 */
 const near=e.detail===0?false:Math.hypot((e.clientX||0)-d.x,(e.clientY||0)-d.y)<=40;if(near||e.target===d.b||d.b.contains(e.target)){e.stopPropagation();e.preventDefault();TC.done=null}},true);
}
