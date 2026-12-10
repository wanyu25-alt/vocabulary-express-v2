/* 詞彙特快車｜左下角「全螢幕」按鈕（教師 2026-12-10）
   平板上方的網址列會吃掉畫面 → 左下角固定一個「⛶ 全螢幕」按鈕，按了進入全螢幕，再按退出。
   使用瀏覽器的全螢幕功能（iPad 用 webkit 前綴）；不支援的裝置（例如 iPhone Safari）不顯示。
   全螢幕只能由使用者按按鈕開啟；重新整理網頁後瀏覽器會自動退出，要再按一次。 */
if(LA2.on){
const FS={};window.LA2FULL=FS;
const D=document,R=D.documentElement;
FS.can=()=>!!(D.fullscreenEnabled||D.webkitFullscreenEnabled)&&!!(R.requestFullscreen||R.webkitRequestFullscreen);
FS.cur=()=>D.fullscreenElement||D.webkitFullscreenElement||null;
FS.toggle=async()=>{try{if(FS.cur()){if(D.exitFullscreen)await D.exitFullscreen();else if(D.webkitExitFullscreen)D.webkitExitFullscreen()}
  else{if(R.requestFullscreen)await R.requestFullscreen({navigationUI:'hide'});else if(R.webkitRequestFullscreen)R.webkitRequestFullscreen()}}catch(e){console.warn('LA2 fullscreen',e);try{toast('這個瀏覽器目前不能全螢幕')}catch(x){}}FS.ui()};
FS.ui=()=>{const b=D.getElementById('la2fs');if(!b)return;const on=!!FS.cur();b.textContent=on?'↙ 退出全螢幕':'⛶ 全螢幕';b.setAttribute('aria-pressed',on?'true':'false');b.title=on?'退出全螢幕':'用全螢幕進行（重新整理網頁後要再按一次）'};
FS.mount=()=>{if(!FS.can()||D.getElementById('la2fs'))return;const b=D.createElement('button');b.id='la2fs';b.type='button';b.className='btn alt';b.onclick=FS.toggle;D.body.appendChild(b);FS.ui();D.body.classList.add('la2fsok')};
D.addEventListener('fullscreenchange',FS.ui);D.addEventListener('webkitfullscreenchange',FS.ui);
(()=>{const st=D.createElement('style');st.textContent=
 '#la2fs{position:fixed;left:8px;bottom:8px;z-index:60;font-size:15px;padding:6px 10px;min-height:38px;border-radius:12px;opacity:.92;background:#fff}'+
 /* 窄螢幕：只顯示小圖示，下方按鈕列左邊留 56px；打注音時（螢幕鍵盤在下方）不留空間、也不顯示，避免擠到鍵盤 */
 '@media (max-width:900px){#la2fs{font-size:0;width:44px;height:44px;padding:0}#la2fs::before{content:"⛶";font-size:22px}body.la2fsok:not(.tk) #bot{padding-left:56px}body.tk #la2fs{display:none}}'+
 '@media print{#la2fs{display:none}}';D.head.appendChild(st)})();
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',FS.mount);else FS.mount();
}
