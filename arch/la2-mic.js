/* 詞彙特快車｜小聲學生的語音辨識（教師 2026-12-03）
   ① 實驗功能「放大聲音再辨識」：只在電腦版 Chrome／Edge（135 版以後支援把指定的聲音交給語音辨識）。
      開啟後，把麥克風聲音放大（再經過壓縮避免爆音）才交給辨識；iPad、手機與不支援的瀏覽器維持原本方式。
      教師在學生設定「麥克風靈敏度」下方開啟，預設關閉。
   ② 紀錄：學生在提示播放時就說對的次數（ext.oral.duringHint）、這一題有沒有用放大（ext.oral.boost）。 */
if(LA2.on){
const B={};window.LA2MIC=B;
B.ua=navigator.userAgent||'';
B.ok=()=>/Chrome\/(\d+)/.test(B.ua)&&+(B.ua.match(/Chrome\/(\d+)/)||[])[1]>=135&&!/Android|iPhone|iPad|Mobile|CriOS/.test(B.ua)&&!!(window.SpeechRecognition||window.webkitSpeechRecognition);
B.on=()=>!!(S.set.asrBoost&&B.ok());
B.gain=()=>Math.max(1,Math.min(8,+S.set.asrGain||3));
/* 放大後的聲音（沿用遊戲已經開啟的麥克風，不再另外要求權限） */
B.track=()=>{try{const st=MIC.st;if(!st||!st.active)return null;if(B.src&&B.st===st&&B.tr&&B.tr.readyState==='live'){B.g.gain.value=B.gain();return B.tr}
  const AC=window.AudioContext||window.webkitAudioContext;ac=ac||new AC();if(ac.resume)ac.resume();
  const src=ac.createMediaStreamSource(st),g=ac.createGain(),cp=ac.createDynamicsCompressor(),dst=ac.createMediaStreamDestination();g.gain.value=B.gain();
  cp.threshold.value=-24;cp.knee.value=20;cp.ratio.value=6;cp.attack.value=.003;cp.release.value=.25;src.connect(g);g.connect(cp);cp.connect(dst);
  Object.assign(B,{st,src,g,cp,dst,tr:dst.stream.getAudioTracks()[0]});return B.tr}catch(e){console.warn('LA2 boost',e);return null}};
(()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R||!R.prototype)return;const s=R.prototype.start;
 R.prototype.start=function(t){if(t===undefined&&B.on()){const tr=B.track();if(tr){try{const r=s.call(this,tr);B.used=1;return r}catch(e){console.warn('LA2 boost start',e);B.fail=(B.fail||0)+1}}}B.used=0;const r=s.apply(this,arguments);if(t===undefined&&B.on())B.later(this);return r}})();
/* 辨識比麥克風先開始時：等麥克風好了（3 秒內），重新開始一次辨識，改用放大的聲音 */
B.later=rec=>{let n=0;const w=()=>{if(++n>30||ASR.r!==rec||!G.on||G.lock)return;if(MIC.st&&MIC.st.active&&!MV.busy()&&MIC.state!=='speaking'){try{rec.abort()}catch(e){}return}setTimeout(w,100)};setTimeout(w,100)};
/* ---------- 紀錄 ---------- */
{const _c=RE.close;RE.close=function(){const r0=RE.cur,rec=_c.apply(this,arguments);try{if(rec&&r0&&rec.ext&&rec.ext.oral){if(r0.duringHint)rec.ext.oral.duringHint=r0.duringHint;if(B.on())rec.ext.oral.boost=B.used?B.gain():0}}catch(e){}return rec}}
/* ---------- 「⚙ 設定」頁加上「🎤 麥克風」（每位個案各自的設定）----------
   原本的「麥克風靈敏度」只在後台舊設定頁，而且被精簡版隱藏，老師找不到；這裡把它和「放大聲音再辨識」放在一起。 */
try{['micSens','asrBoost','asrGain'].forEach(k=>{if(!FL.PK.includes(k))FL.PK.push(k)})}catch(e){}
B.set=(k,v)=>{try{FL.set(k,v)}catch(e){S.set[k]=v;save()}};
B.html=()=>{const s=S.set,ok=B.ok(),v=+s.micSens||3;return `<div class="panel" id="la2micp"><h3>🎤 麥克風（聲音小的學生）</h3>
 <p><label>麥克風靈敏度 <input type="range" min="1" max="5" step="1" value="${v}" oninput="LA2MIC.set('micSens',+this.value);this.nextElementSibling.textContent=this.value" aria-label="麥克風靈敏度"> <b>${v}</b>（1 最低、3 預設、5 最高）</label><br><small>只影響「有沒有聽到聲音」（聲波和提示會不會等學生說完）。把話聽成文字是瀏覽器做的，這裡調不到。</small></p>
 <p><label id="la2boost"><input type="checkbox" ${s.asrBoost?'checked':''} ${ok?'':'disabled'} onchange="LA2MIC.set('asrBoost',this.checked)"> 放大聲音再辨識（實驗功能）</label>
 <label id="la2bgain">放大 <select onchange="LA2MIC.set('asrGain',+this.value)" ${ok?'':'disabled'}>${[2,3,4,6].map(g=>`<option value="${g}" ${B.gain()===g?'selected':''}>${g} 倍</option>`).join('')}</select></label><br>
 <small>${ok?'這台電腦的 Chrome 可以使用。':'只有電腦版 Chrome／Edge 可以使用，這台裝置（iPad、手機或其他瀏覽器）不支援。'}聲音太大反而會辨識錯，建議先試 3 倍。</small></p>
 <p><small>最有效的方法：使用外接麥克風或耳麥，讓麥克風靠近嘴巴。</small></p></div>`};
{const _s=UI.settings;UI.settings=function(){const r=_s.apply(this,arguments);try{if(typeof r==='string'&&!r.includes('la2micp')){const k=r.indexOf('<div class="panel"><h3>⌨ 輸入方式');return k>0?r.slice(0,k)+B.html()+r.slice(k):r+B.html()}}catch(e){}return r}}
}
