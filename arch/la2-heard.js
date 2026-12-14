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
/* 還沒聽到字時，顯示語音辨識現在的狀態（教師 2026-12-14：Android 看不出到底有沒有在聽） */
HD.ERR={'audio-capture':'麥克風被別的程式占用，語音辨識聽不到。請關掉其他正在用麥克風的 App。',network:'語音辨識需要網路，請確認平板有連上網路。','not-allowed':'語音辨識沒有麥克風權限。請用 Chrome 開啟，並允許麥克風。','service-not-allowed':'這個瀏覽器不允許語音辨識，請改用 Chrome 開啟。','language-not-supported':'平板的語音服務沒有「中文（台灣）」，請到設定加入這個語言。'};
HD.stat=()=>{try{if(!(window.SpeechRecognition||window.webkitSpeechRecognition))return['bad','這個瀏覽器不能用語音辨識，請改用 Chrome，或由大人確認。'];
  if(typeof V2!=='undefined'&&(!V2.micAllowed()||V2.noMic))return null;
  if(S.asrDecl)return['bad','語音辨識沒有開啟，現在由大人確認。','on'];
  if(HD.err&&Date.now()-HD.errT<15000)return['bad',HD.ERR[HD.err]||('語音辨識發生問題（'+HD.err+'），可以按「🎤 重新聆聽」或由大人確認。')];
  if(ASR.fatal||ASR.gave)return['bad','語音辨識停止了，請按「🎤 重新聆聽」，或由大人確認。'];
  if(ASR.on)return['ok','🎧 語音辨識在聽，說出來的字會顯示在這裡'];return null}catch(e){return null}};
HD.enable=()=>{try{S.asrDecl=0;S.asrAgreed=1;save();ASR.fatal=false;ASR.gave=false;asrStart(true);HD.show()}catch(e){}};
HD.show=()=>{if(!HD.on())return;const e=HD.el();if(!e)return;if(!HD.txt){const st=HD.stat(),k=st?st.join('|'):'';if(e.dataset.st===k)return;e.dataset.st=k;
  if(!st){e.textContent='';e.className='';return}e.className='st '+st[0];e.innerHTML='<small></small>'+(st[2]?' <button class="btn go" type="button" onclick="LA2HEARD.enable()">開啟語音辨識</button>':'');e.querySelector('small').textContent=st[1];return}
 e.dataset.st='';
 e.className=HD.off?'off':'';e.innerHTML='🎧 聽到：<b></b>'+(HD.off?'<small>（題目念的時候，不算）</small>':'');e.querySelector('b').textContent=HD.txt};
HD.reset=()=>{HD.txt='';HD.off=false;HD.key=HD.k();const e=document.getElementById('la2heard');if(e){e.textContent='';e.className='';e.dataset.st=''}};
/* 包裝語音辨識結果：先顯示，再交給原本的判斷 */
{const _r=asrRes;asrRes=function(e){try{if(HD.on()){if(HD.key!==HD.k())HD.reset();let t='';for(let i=e.resultIndex||0;i<e.results.length;i++){const a=e.results[i]&&e.results[i][0];if(a&&a.transcript)t+=a.transcript}
   t=t.trim();if(t){HD.err=null;HD.txt=t;HD.off=HD.ignored();HD.show()}}}catch(x){}return _r.apply(this,arguments)}}
/* 記下語音辨識的錯誤代碼（顯示白話原因用） */
{const _a=asrStart;asrStart=function(){const r=_a.apply(this,arguments);try{const sr=ASR.r;if(sr&&!sr.__hd){sr.__hd=1;const oe=sr.onerror;sr.onerror=function(e){try{const c=e&&e.error;if(c&&!/no-speech|aborted/.test(c)){HD.err=c;HD.errT=Date.now()}}catch(x){}return oe&&oe.apply(this,arguments)}}}catch(e){}return r}}
/* 換題時清空；畫面重畫後再補上 */
{const _q=showQ;showQ=function(){const r=_q.apply(this,arguments);try{if(HD.on()){if(HD.key!==HD.k())HD.reset();else HD.show()}}catch(e){}return r}}
setInterval(()=>{try{if(HD.on()&&HD.key!==HD.k())HD.reset();else if(HD.on()&&(HD.txt&&!document.getElementById('la2heard')||!HD.txt))HD.show()}catch(e){}},500);
(()=>{const st=document.createElement('style');st.textContent=
 '#la2heard{margin:8px auto 0;max-width:92%;min-height:1.4em;font-size:24px;font-weight:700;color:#1d5fd0;text-align:center;word-break:break-all}'+
 '#la2heard.st small{display:inline;font-size:15px;font-weight:600;color:#5a6b80}#la2heard.st.bad small{color:#b8322b}#la2heard.st .btn{font-size:15px;padding:4px 12px;margin-left:6px}'+
 '#la2heard b{color:#0d3b8a;font-size:28px}#la2heard.off{color:#9aa3ad}#la2heard.off b{color:#9aa3ad}#la2heard small{display:block;font-size:15px;font-weight:600}'+
 /* 口語題：大人按鈕放大 1.5 倍（原本約 36px 高、15px 字） */
 'body.la2sp #bot{flex-wrap:wrap;gap:8px}'+
 /* 原本 body.ig #bot.p47b .btn 會把按鈕壓回 36px／14px（!important），這裡提高優先順序 */
 'body.la2sp.ig #bot #asrb,body.la2sp.ig #bot #spadult .btn,body.la2sp.ig #bot #p46b,body.la2sp #bot #asrb,body.la2sp #bot #spadult .btn,body.la2sp #bot #p46b{min-height:54px!important;font-size:21px!important;padding:8px 18px!important;border-radius:14px}'+
 'body.la2sp #bot #spadult .btn[onclick*="correct"]{min-width:180px;box-shadow:0 3px 0 #1d6b3a}'+
 '@media (max-width:560px){body.la2sp.ig #bot #asrb,body.la2sp.ig #bot #spadult .btn,body.la2sp.ig #bot #p46b,body.la2sp #bot #asrb,body.la2sp #bot #spadult .btn,body.la2sp #bot #p46b{font-size:18px!important;padding:6px 12px!important;min-height:52px!important}}'+
 /* v23.17.0 手機橫放（畫面高度 520 以下）：放大的按鈕會排成兩列、把圖片擠到看不見；改回一列小按鈕，上方選單變矮，聽到的字縮小 */
 '@media (max-height:520px){body.ig>nav{padding-top:2px;padding-bottom:2px}body.ig>nav button{min-height:28px!important;padding:2px 4px;font-size:13px!important}'+
 'body.la2sp #bot.p47b{flex-wrap:nowrap;gap:4px}body.la2sp #bot .btn{white-space:nowrap;flex-shrink:0}body.la2sp:not(.p47) #bot.p47b #p47s{flex:1 1 0;min-width:0}body.la2sp:not(.p47) #bot.p47b #p47s #msg{font-size:15px}'+
 'body.la2sp.ig #bot #asrb,body.la2sp.ig #bot #spadult .btn,body.la2sp.ig #bot #p46b,body.la2sp #bot #asrb,body.la2sp #bot #spadult .btn,body.la2sp #bot #p46b{min-height:38px!important;font-size:15px!important;padding:3px 10px!important;border-radius:10px}'+
 'body.la2sp #bot #spadult .btn[onclick*="correct"]{min-width:0}'+
 '#la2heard{margin-top:2px;font-size:15px;min-height:0}#la2heard b{font-size:17px}#la2heard small,#la2heard.st small{font-size:12px}#la2heard.st .btn{font-size:13px;padding:2px 8px}'+
 'body.ig.p47 #p47s{gap:2px}body.ig.p47 #p47s .wv{height:44px!important}body.ig.p47 #p47s #micbox{gap:2px}body.ig.p47 #p47s #wst,body.ig.p47 #p47s #msg{font-size:15px!important}#la2heard.st small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;max-width:100%}'+
 'body.ig.p47.p47p #mid>#clzq{grid-row:1;align-self:end;margin:0!important}body.ig #clzq>div:first-child{display:none}body.ig #clzq .btn{min-height:30px;padding:2px 10px;font-size:14px}}';
 document.head.appendChild(st)})();
setInterval(()=>{try{document.body.classList.toggle('la2sp',HD.on())}catch(e){}},300);
}
