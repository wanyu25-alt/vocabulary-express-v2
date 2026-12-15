/* 詞彙特快車｜「答對囉」只在「快又對」時才說（教師 2026-12-03 決定）
   原本每答對一題都有「音效＋老師語音『答對囉』」，孩子聽久了會疲乏，也會習慣高頻率的稱讚。
   新規則：有答案按鈕的題目（選圖、選詞、語意選擇、連連看、選擇後表達的選圖步驟），
   第一次就按對、沒有用提示，而且「題目唸完後 1 秒內」按下（題目還沒唸完就按也算），才說「答對囉」；
   其他答對只放音效。打注音、開口說的題目答對一律只放音效。過關、完成的語音（恭喜過關…）不變。
   作答紀錄加上 ext.praise:{fast,ms}（ms＝題目唸完到按下的毫秒數）。
   2026-12-09 教師：口語題也套用。題目念完後 1 秒內開口（麥克風偵測到說話開始；題目還在念時開口也算），
   而且這一題第一次辨識就說對、沒有用提示，才說「答對囉」；老師按「正確說出」不算（不知道孩子何時開口）。紀錄 ext.praise.by='voice'。 */
if(LA2.on){
const PZ={MS:1000,base:0,key:'',last:null};window.LA2PZ=PZ;
PZ.k=()=>G.rid+':'+G.i;
PZ.pick=()=>{try{return !!(G&&G.on&&S.set.mode==='pick'&&G.pk)}catch(e){return false}};
PZ.speak=()=>{try{return !!(G&&G.on&&S.set.mode==='speak'&&G.cur)}catch(e){return false}};
PZ.on=()=>PZ.pick()||PZ.speak();
/* 口語題的計時起點：題目、開場說明、提示在播，或畫面還在換題（還不能回答）時，都記下時間（每 0.1 秒看一次）；起點＝開口前最後一次「還不能回答」的時間 */
PZ.sk='';PZ.busyT=[];PZ.playing=()=>{try{return !!(ZQ.busy||AM.cur||(window.speechSynthesis&&speechSynthesis.speaking))}catch(e){return false}};
setInterval(()=>{try{if(!PZ.speak())return;const k=PZ.k();if(PZ.sk!==k){PZ.sk=k;PZ.busyT=[]}if(PZ.playing()||G.lock||(typeof ASR!=='undefined'&&(Date.now()<ASR.skipUntil||Date.now()<(ASR.lockUntil||0)))){PZ.busyT.push(Date.now());if(PZ.busyT.length>600)PZ.busyT.splice(0,300)}}catch(e){}},100);
PZ.sbase=vt=>{let b=G.t0||0;for(const t of PZ.busyT)if(t<=vt+50&&t>b)b=t;return b};
/* 口語題：這一題第一次「真的開口」的時間（VAD 偵測到說話開始，而且之後不是被判為雜音）；沒有偵測到就用第一次辨識結果的時間往前推 1.5 秒 */
PZ.voiceAt=()=>{try{const t0=G.t0||0,ev=(MV.evs||[]).filter(e=>e.t>=t0);for(let i=0;i<ev.length;i++){if(ev[i].ev!=='vad_start')continue;const nx=ev.slice(i+1).find(e=>e.ev!=='vad_start');if(!nx||nx.ev==='vad_end')return ev[i].t}}catch(e){}
 try{const a=RE.cur&&RE.cur.asr&&RE.cur.asr[0];if(a)return RE.cur.t0+a.at-1500}catch(e){}return null};
/* 換題時：從題目出現的時間開始算（默讀模式不播題目，就從這裡算） */
PZ.sync=()=>{const k=PZ.k();if(PZ.key!==k){PZ.key=k;PZ.base=Date.now();PZ.ms=null}};
{const _s=PICK.show;PICK.show=function(){try{PZ.sync()}catch(e){}return _s.apply(this,arguments)}}
/* 題目（或連連看點到的詞）唸完時，重新開始計時；還在唸的時候按下也算「快」 */
{const _z=ZQ.play;ZQ.play=function(items,o){o=o||{};try{if(PZ.on()){PZ.sync();const k=PZ.k(),e=o.end;o={...o,end:ok=>{try{if(PZ.key===k)PZ.base=Date.now()}catch(x){}e&&e(ok)}}}}catch(x){}return _z.call(this,items,o)}}
/* 按下答案的時間（第一次按下對的那一下） */
PZ.mark=()=>{try{if(PZ.pick()){PZ.sync();PZ.ms=ZQ.busy?0:Math.max(0,Date.now()-PZ.base)}}catch(e){}};   /* 在按下的當下算好（連連看最後一組會晚 0.7 秒才算答對） */
{const _c=PICK.choose;PICK.choose=function(){PZ.mark();return _c.apply(this,arguments)}}
if(window.LA2MT&&LA2MT.tap){const M=LA2MT,_t=M.tap;M.tap=function(){PZ.mark();return _t.apply(this,arguments)}}
/* 答對時判斷：第一次就對、沒有提示、1 秒內 */
{const _o=ok;ok=function(){let d=null;try{const pk=PZ.pick();if(pk)PZ.sync();
   const hint=!!(RE.cur&&RE.cur.hints&&RE.cur.hints.length)||!!(G.used&&(G.used.adult||G.used.zy||G.used.voice))||!!(G.pk&&(G.pk.aidM||G.pk.aidA));
   const ms=pk?(PZ.ms!=null?PZ.ms:Math.max(0,Date.now()-PZ.base)):null;
   d={key:PZ.k(),pick:pk,fast:pk&&!G.tries&&!hint&&ms!=null&&ms<=PZ.MS,ms,clean:pk&&!G.tries&&!hint};
   if(!pk&&PZ.speak()){const k=PZ.k(),A=(RE.cur&&RE.cur.asr)||[],mi=A.findIndex(a=>a.matched),vt=PZ.voiceAt(),base=vt==null?0:PZ.sbase(vt),
     ms2=vt==null?null:Math.max(0,Math.round(vt-base)),first=mi===0;   /* 第一次辨識就對（老師按「正確說出」時沒有對的辨識結果） */
    d={key:k,pick:false,speak:true,fast:first&&!hint&&ms2!=null&&ms2<=PZ.MS,ms:ms2,by:'voice'};
    /* 給「依秒數重複出題」（la2-repeat）用：老師按「正確說出」時，有偵測到開口就用開口時間，沒有就算到按下的時間；之前沒有聽錯的辨識結果才算第一次就對 */
    if(mi<0){const now=Date.now(),b2=vt==null?PZ.sbase(now):base;d.tms=Math.max(0,Math.round((vt==null?now:vt)-b2));d.tclean=!hint&&!A.length}else{d.tms=ms2;d.tclean=first&&!hint}}}catch(e){}
  PZ.last=d;const n=(S.recs||[]).length,r=_o.apply(this,arguments);
  try{if(d&&(d.pick||d.speak)&&S.recs.length>n){const rec=S.recs[S.recs.length-1];rec.ext=rec.ext||{};rec.ext.praise={fast:!!d.fast,ms:d.ms,...(d.by?{by:d.by}:{})}}}catch(e){}return r}}
/* 只攔「答對囉」（★★★ 看圖選字念完詞語後一律說，PZ.forceOk，教師 2026-12-10）；其他語音（再一次喔、恭喜過關…）完全不動 */
{const _a=AM.say;AM.say=function(k,o){o=o||{};if(k==='ok'&&!o.test&&!PZ.forceOk){try{const d=PZ.last;if(G&&G.on&&!(d&&d.key===PZ.k()&&d.fast))return false}catch(e){}}return _a.call(this,k,o)}}
/* v23.20.0（教師 2026-12-15）：過關、星星、答對的音效太大聲，蓋過題目和提示的語音。
   量測：錄音的「答對囉／恭喜過關」比題目語音小聲，問題在合成音效——用 2000～4000 赫茲的高音（平板喇叭與人耳最敏感的範圍），聽起來比語音大聲很多。
   做法：所有合成音效先整體降低（×PZ.FXK），再把 1800 赫茲以上的高音壓低 9 dB；音量仍跟著「提示音與 AI 語音音量」一起調整。 */
PZ.FXK=.55;
AM.bus=()=>{if(!AM.b){const g=ac.createGain();g.gain.value=PZ.FXK;let out=g;try{const f=ac.createBiquadFilter();f.type='highshelf';f.frequency.value=1800;f.gain.value=-9;g.connect(f);out=f}catch(e){}out.connect(ac.destination);AM.b=g}return AM.b};
}
