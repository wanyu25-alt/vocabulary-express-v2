/* 詞彙特快車｜口語題即時顯示「聽到的字」、大人按鈕放大 1.5 倍（教師 2026-12-10）
   1. 像語音輸入一樣，把語音辨識邊聽邊出來的文字（中間結果＋最後結果）顯示在「正在聆聽」下面：「🎧 聽到：○○○」，
      讓陪同的大人知道電腦聽成什麼；聽對了卻沒過，可以按「✔ 正確說出」。換題時清空。
      系統自己在念題目（或剛答對的保護時間）時聽到的字顯示成灰色並標「不算」。只顯示，不改任何判斷。
   2. 口語題下方的大人按鈕（重新聆聽、正確說出、再試一次、跳過、大人選項）高度、字級、內距放大 1.5 倍。 */
if(LA2.on){
const HD={key:'',txt:'',off:false};window.LA2HEARD=HD;
HD.on=()=>{try{return !!(G&&G.on&&G.cur&&S.set.mode==='speak')}catch(e){return false}};
HD.k=()=>G.rid+':'+G.i;
HD.ignored=()=>{const now=Date.now();try{if(G.lock||G.paused||(typeof SP!=='undefined'&&SP.speaking)||AM.cur||ZQ.busy||now<ASR.skipUntil||now<(ASR.lockUntil||0))return true;if(typeof MV!=='undefined'&&MV.gate&&!MV.gate())return true}catch(e){}return false};
HD.el=()=>{let e=document.getElementById('la2heard');if(e&&e.isConnected)return e;const host=document.getElementById('micbox')||document.querySelector('#mid .spq')||document.getElementById('mid');if(!host)return null;
 e=document.createElement('div');e.id='la2heard';e.setAttribute('aria-live','polite');host.after?host.after(e):host.appendChild(e);return e};
HD.show=()=>{if(!HD.on())return;const e=HD.el();if(!e)return;if(!HD.txt){e.textContent='';e.className='';return}
 e.className=HD.off?'off':'';e.innerHTML='🎧 聽到：<b></b>'+(HD.off?'<small>（題目念的時候，不算）</small>':'');e.querySelector('b').textContent=HD.txt};
HD.reset=()=>{HD.txt='';HD.off=false;HD.key=HD.k();const e=document.getElementById('la2heard');if(e){e.textContent='';e.className=''}};
/* 包裝語音辨識結果：先顯示，再交給原本的判斷 */
{const _r=asrRes;asrRes=function(e){try{if(HD.on()){if(HD.key!==HD.k())HD.reset();let t='';for(let i=e.resultIndex||0;i<e.results.length;i++){const a=e.results[i]&&e.results[i][0];if(a&&a.transcript)t+=a.transcript}
   t=t.trim();if(t){HD.txt=t;HD.off=HD.ignored();HD.show()}}}catch(x){}return _r.apply(this,arguments)}}
/* 換題時清空；畫面重畫後再補上 */
{const _q=showQ;showQ=function(){const r=_q.apply(this,arguments);try{if(HD.on()){if(HD.key!==HD.k())HD.reset();else HD.show()}}catch(e){}return r}}
setInterval(()=>{try{if(HD.on()&&HD.key!==HD.k())HD.reset();else if(HD.on()&&HD.txt&&!document.getElementById('la2heard'))HD.show()}catch(e){}},500);
(()=>{const st=document.createElement('style');st.textContent=
 '#la2heard{margin:8px auto 0;max-width:92%;min-height:1.4em;font-size:24px;font-weight:700;color:#1d5fd0;text-align:center;word-break:break-all}'+
 '#la2heard b{color:#0d3b8a;font-size:28px}#la2heard.off{color:#9aa3ad}#la2heard.off b{color:#9aa3ad}#la2heard small{display:block;font-size:15px;font-weight:600}'+
 /* 口語題：大人按鈕放大 1.5 倍（原本約 36px 高、15px 字） */
 'body.la2sp #bot{flex-wrap:wrap;gap:8px}'+
 /* 原本 body.ig #bot.p47b .btn 會把按鈕壓回 36px／14px（!important），這裡提高優先順序 */
 'body.la2sp.ig #bot #asrb,body.la2sp.ig #bot #spadult .btn,body.la2sp.ig #bot #p46b,body.la2sp #bot #asrb,body.la2sp #bot #spadult .btn,body.la2sp #bot #p46b{min-height:54px!important;font-size:21px!important;padding:8px 18px!important;border-radius:14px}'+
 'body.la2sp #bot #spadult .btn[onclick*="correct"]{min-width:180px;box-shadow:0 3px 0 #1d6b3a}'+
 '@media (max-width:560px){body.la2sp.ig #bot #asrb,body.la2sp.ig #bot #spadult .btn,body.la2sp.ig #bot #p46b,body.la2sp #bot #asrb,body.la2sp #bot #spadult .btn,body.la2sp #bot #p46b{font-size:18px!important;padding:6px 12px!important;min-height:52px!important}}';
 document.head.appendChild(st)})();
setInterval(()=>{try{document.body.classList.toggle('la2sp',HD.on())}catch(e){}},300);
}
