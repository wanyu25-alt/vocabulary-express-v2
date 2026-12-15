/* 詞彙特快車｜Android 麥克風完全沒有音波（教師 2026-12-10）
   真機上「拿到麥克風、但收到的聲音全是 0」，長條就完全不動。常見原因：
   ① Android 12 以上快速設定的「麥克風存取權」關閉（網頁照樣拿得到麥克風，系統只給靜音）
   ② 系統沒有給 Chrome 麥克風權限，或麥克風被其他 App 占用（Android 兩個程式同時收音，只有一個收得到）
   ③ 語音辨識（Google）優先拿走麥克風，網頁自己的麥克風變成全是 0
   ④ 音訊處理器（AudioContext）停在暫停狀態（原本只呼叫 resume()，沒有等、也沒有檢查）
   做法：測試麥克風時自動判斷原因、自動重試一次、用白話寫出要怎麼修；
         練習中如果網頁麥克風全是 0、但語音辨識開著，聲波與「有沒有開口」改由語音辨識的事件驅動（題目照常判定）。
   真的麥克風一定有一點背景雜音，所以「全是 0」只會在上面這些情況出現；電腦、iPad 正常時完全不會切換。 */
if(LA2.on){
const MF={asrMode:false,lv:0,recs:new Set()};window.LA2MF=MF;
MF.ua=navigator.userAgent||'';
MF.android=/Android/i.test(MF.ua);
MF.inApp=/\bLine\/|FBAN|FBAV|Instagram|MicroMessenger|KAKAOTALK/i.test(MF.ua);
MF.AC=()=>window.AudioContext||window.webkitAudioContext;
/* ---------- 叫醒音訊處理器：按下的瞬間先叫一次（不用等），拿到麥克風後再等它真的開始 ---------- */
MF.kick=()=>{try{const AC=MF.AC();if(!AC)return;ac=ac||new AC();if(ac.state!=='running'&&ac.resume)ac.resume().catch(()=>{})}catch(e){}};
MF.wake=async(fresh)=>{const AC=MF.AC();if(!AC)return null;try{ac=ac||new AC();if(ac.state!=='running'&&ac.resume)await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,600))])}catch(e){}
 if(ac.state!=='running'&&fresh){try{const n=new AC();if(n.resume)await Promise.race([n.resume(),new Promise(r=>setTimeout(r,600))]);if(n.state==='running'){try{ac.close&&ac.close()}catch(e){}ac=n}}catch(e){}}
 return ac.state};
/* 畫面任何地方被點一下：把暫停的音訊處理器叫醒（涵蓋所有用到麥克風、播放的地方） */
['pointerdown','touchend','keydown'].forEach(k=>addEventListener(k,()=>{try{if(typeof ac!=='undefined'&&ac&&ac.state==='suspended')ac.resume().catch(()=>{})}catch(e){}},{capture:true,passive:true}));
/* ---------- 檢查收到的聲音：1.5 秒內是不是全部是 0 ---------- */
MF.track=st=>{try{return st&&st.getAudioTracks&&st.getAudioTracks()[0]||null}catch(e){return null}};
MF.peek=an=>{const b=new Float32Array(an.fftSize);if(an.getFloatTimeDomainData)an.getFloatTimeDomainData(b);else{const u=new Uint8Array(an.fftSize);an.getByteTimeDomainData(u);for(let i=0;i<u.length;i++)b[i]=(u[i]-128)/128}
 let m=0,s=0,pk=0;for(const x of b)m+=x;m/=b.length;for(const x of b){const d=x-m;s+=d*d;const a=Math.abs(x);if(a>pk)pk=a}return{db:20*Math.log10(Math.sqrt(s/b.length)+1e-12),pk}};
MF.probe=async(st,ms)=>{const tr=MF.track(st),o={label:tr&&tr.label||'',muted:!!(tr&&tr.muted),ended:!tr||tr.readyState==='ended',ac:typeof ac!=='undefined'&&ac?ac.state:'none',zero:true,db:-240};
 if(o.ended||!ac)return{...o,why:'ended'};let src,an;try{src=ac.createMediaStreamSource(st);an=ac.createAnalyser();an.fftSize=1024;src.connect(an)}catch(e){return{...o,why:'fail',err:String(e&&e.name)}}
 const end=performance.now()+(ms||1500);while(performance.now()<end){await new Promise(r=>setTimeout(r,100));const p=MF.peek(an);if(p.db>o.db)o.db=p.db;if(p.pk>1e-6){o.zero=false;break}}
 try{src.disconnect()}catch(e){}o.ac=ac.state;o.muted=!!(tr&&tr.muted);o.db=Math.round(o.db);
 o.why=!o.zero?'ok':o.ac!=='running'?'suspended':o.muted?'muted':'zero';return o};
/* ---------- 停掉所有語音辨識（Android 上它會搶走麥克風）---------- */
MF.stopAsr=()=>{try{if(typeof stopAsr==='function'&&typeof ASR!=='undefined'&&ASR.r)stopAsr()}catch(e){}for(const r of MF.recs){try{r.abort()}catch(e){}}MF.recs.clear()};
/* 記下每一個開始的語音辨識，並聽它的「聽到聲音」事件 */
(()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R||!R.prototype)return;const s=R.prototype.start;
 R.prototype.start=function(){const r=this;MF.recs.add(r);if(!r.__mf&&r.addEventListener){r.__mf=1;
   ['audiostart','soundstart','speechstart'].forEach(k=>r.addEventListener(k,()=>MF.sound(k==='speechstart'?1:.6)));
   ['speechend','soundend'].forEach(k=>r.addEventListener(k,()=>MF.quiet()));
   r.addEventListener('end',()=>{MF.recs.delete(r);if(MF.afterAsr){const f=MF.afterAsr;MF.afterAsr=null;setTimeout(f,300)}})}
  return s.apply(this,arguments)}})();
/* ---------- 白話說明 ---------- */
MF.HELP={
 zero:'麥克風有開，但收到的聲音<b>全是靜音</b>。請檢查：<br>① 從螢幕最上方往下滑兩次，把「<b>麥克風存取權</b>」打開（Android 12 以上）<br>② 手機「設定 → 應用程式 → Chrome → 權限 → 麥克風」選「允許」<br>③ 關掉正在用麥克風的 App（語音助理、錄音、通話）<br>做完再按一次「🎤 測試麥克風」。',
 muted:'麥克風<b>被系統暫停</b>了，可能有其他 App 正在用麥克風（語音助理、錄音、通話、其他網頁分頁）。請關掉它們，再按一次「🎤 測試麥克風」。',
 suspended:'聲音處理還沒有開始。請<b>點一下畫面</b>，再按一次「🎤 測試麥克風」。',
 ended:'麥克風被關掉了，請再按一次「🎤 測試麥克風」。',
 quiet:'麥克風有開，但<b>沒有聽到說話的聲音</b>（長條不跳）。請試試：<br>① 對著平板（手機）上方的麥克風孔，大聲說「啊」<br>② 拔掉耳機、關掉藍牙耳機<br>③ 從螢幕最上方往下滑兩次，確認「<b>麥克風存取權</b>」是打開的<br>④ 關掉其他正在用麥克風的 App<br>再按一次「🎤 測試麥克風」。還是不行，請選「不使用麥克風（由老師確認）」，並把長條下面那行小字拍照回報。',
 inApp:'現在是在 LINE 等 App 裡面打開，麥克風常常不能用。請按右上角「⋯」選「用瀏覽器開啟」，改用 Chrome。'};
MF.note=(h,c)=>{let e=$('#pp4');const m=$('#pmeter');if(!e&&m){e=document.createElement('p');e.id='pp4';e.style.cssText='margin:4px 0;font-size:15px;line-height:1.5';m.insertAdjacentElement('afterend',e)}if(e){e.innerHTML=h||'';e.style.color=c||'#1f3a5f'}};
MF.stat=(st,db,z)=>{const tr=MF.track(st),e=$('#pp5');let x=e;const m=$('#pmeter');if(!x&&m){x=document.createElement('p');x.id='pp5';x.style.cssText='margin:2px 0;font-size:13px;color:#5a6b80';m.insertAdjacentElement('afterend',x)}
 if(x)x.textContent=`🎤 ${tr&&tr.label?tr.label.slice(0,40):'麥克風'}｜音量 ${db<-200?'—':Math.round(db)+' dB'}｜聲音處理 ${ac?ac.state:'—'}｜${z?'全是靜音':'收到聲音'}${tr&&tr.muted?'｜被系統暫停':''}`};
/* ---------- 「開始前的裝置準備」→ 🎤 測試麥克風（取代原本的 V2.prepMic）---------- */
MF.cons=plain=>plain?{audio:true}:((typeof MV!=='undefined'&&MV.constraints)?MV.constraints():{audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
MF.prepMic=async function(plain){V2.prepStop();MF.kick();MF.note('');if(MF.inApp)MF.note(MF.HELP.inApp,'#b8322b');
 if(MF.android)MF.stopAsr();
 const p1=$('#pp1');let st;
 try{try{st=await navigator.mediaDevices.getUserMedia(MF.cons(plain))}catch(e){if(e&&/Overconstrained/.test(e.name))st=await navigator.mediaDevices.getUserMedia({audio:true});else throw e}}
 catch(e){if(p1)p1.textContent='麥克風權限：'+(/NotAllowed|Security/.test(e&&e.name)?'被拒絕。請開啟權限，或選「不使用麥克風」':'找不到可用的麥克風');
  if(/NotAllowed/.test(e&&e.name))MF.note('請點網址列左邊的圖示 → 權限 → 麥克風「允許」；如果沒有詢問視窗，請到手機「設定 → 應用程式 → Chrome → 權限 → 麥克風」選「允許」。','#b8322b');return}
 if(!$('#prep')){st.getTracks().forEach(t=>t.stop());return}
 await MF.wake(plain);V2.pst=st;
 let an,src;try{src=ac.createMediaStreamSource(st);an=ac.createAnalyser();an.fftSize=1024;src.connect(an)}catch(e){MF.note('聲音處理無法啟動（'+(e&&e.name)+'），請重新整理網頁再試。','#b8322b');return}
 V2.pan=an;V2.psrc=src;let floor=-60,last=0,zero=true;const t0=performance.now();MF.rise=0;
 const loop=()=>{if(V2.pan!==an)return;const p=MF.peek(an);if(p.pk>1e-6)zero=false;if(performance.now()-t0>600&&p.db>-200){const d=p.db-floor;if(d>MF.rise)MF.rise=d}
  /* 依「比背景大多少」顯示：背景自動慢慢跟上，小聲也看得到跳動 */
  if(p.db>-200)floor=p.db<floor?p.db:floor+.02;const lv=Math.max(0,Math.min(1,(p.db-floor-3)/28));
  document.querySelectorAll('#pmeter i').forEach((e,i)=>e.style.opacity=lv*12>i?1:.18);
  const now=performance.now();if(now-last>300){last=now;MF.stat(st,p.db,zero)}V2.praf=requestAnimationFrame(loop)};loop();
 if(p1)p1.textContent='麥克風權限：已允許 ✔　麥克風運作中';
 const r=await MF.probe(st,1500);MF.last=r;if(V2.pan!==an)return;
 if(r.why==='ok'){MF.note('麥克風有開。請對著平板（手機）說「啊」，看長條有沒有跳動…','#2f6fe4');
  /* v23.7.2：收得到一點點聲音、但說話時長條不跳（真機照片：只亮第一格）→ 換最單純的方式重開一次；成功就記住這台裝置用這個方式 */
  for(let i=0;i<70&&V2.pan===an&&MF.rise<MF.SPEAK;i++)await new Promise(r=>setTimeout(r,100));if(V2.pan!==an)return;
  if(MF.rise>=MF.SPEAK){MF.note('✔ 有聽到說話的聲音，麥克風可以使用。','var(--leaf)');if(plain)MF.keepPlain(true);return}
  if(!plain){MF.note('沒有聽到說話的聲音，正在換一種方式重新開麥克風…','#b06a00');return MF.prepMic(true)}
  MF.note(MF.HELP.quiet,'#b8322b');try{RE.tech&&RE.tech('mic_quiet')}catch(e){}return}
 if(!plain&&(r.why==='zero'||r.why==='suspended'||r.why==='muted')){MF.note('沒有收到聲音，正在自動重新開啟麥克風…','#b06a00');return MF.prepMic(true)}
 MF.note(MF.HELP[r.why]||MF.HELP.zero,'#b8322b');try{RE.tech&&RE.tech('mic_'+r.why)}catch(e){}};
V2.prepMic=MF.prepMic;
/* 裝置準備畫面顯示版本，確認平板拿到的是新版 */
{const _p=V2.prep;V2.prep=function(){const r=_p.apply(this,arguments);try{const b=$('#prep .box');if(b&&!$('#prepver'))b.insertAdjacentHTML('beforeend',`<div id="prepver" style="text-align:right;font-size:12px;color:#8a97a8">版本 ${esc(APP.build)}</div>`)}catch(e){}return r}}
/* 🗣 測試語音辨識：Android 上先把音波的麥克風關掉，辨識結束後自動恢復（看得出「辨識聽得到、音波聽不到」） */
{const _a=V2.prepAsr;V2.prepAsr=function(){if(MF.android&&V2.pst&&typeof asrOK==="function"&&asrOK()&&S.asrAgreed){V2.prepStop();MF.afterAsr=()=>{if($('#prep'))V2.prepMic()}}return _a.apply(this,arguments)}}
/* ---------- 練習中：拿到麥克風後檢查；全是 0 時自動補救 ---------- */
MF.SPEAK=12;   /* 比背景大 12 dB 以上才算「有聽到說話」 */
MF.keepPlain=v=>{MF.plain=!!v;try{localStorage.setItem('vx2-micplain',v?'1':'0')}catch(e){}};
MF.plain=(()=>{try{return localStorage.getItem('vx2-micplain')==='1'}catch(e){return false}})();
{const _c=MV.constraints;MV.constraints=function(){return MF.plain?{audio:true}:_c.apply(this,arguments)}}
MF.asrJudge=()=>typeof asrOK==='function'&&asrOK()&&(S.set.oj||'A')==='C';
MF.watch=async()=>{const st=MIC.st;if(!st||!G.on)return;await MF.wake(false);const r=await MF.probe(st,1500);MF.last=r;if(MIC.st!==st||!G.on)return;
 if(r.why==='ok'){MF.asrMode=false;return}
 try{RE.tech&&RE.tech('mic_'+r.why)}catch(e){}
 /* 語音辨識負責判定：讓聲波跟著辨識走（Android 上辨識會搶走麥克風，這是正常的） */
 if(MF.asrJudge()){MF.asrMode=true;return}
 /* 只偵測有沒有聲音：自動用最單純的方式重開一次 */
 if(!MF.plain){MF.plain=true;try{micStop()}catch(e){}await micStart(true);return}
 if(typeof toast==='function')toast('🎤 麥克風收不到聲音：請打開手機的「麥克風存取權」，或關掉正在用麥克風的 App；也可以請大人按「正確說出」。')};
{const _s=micStart;micStart=async function(){const r=await _s.apply(this,arguments);try{if(r&&MIC.st&&MIC.st!==MF.wst){MF.wst=MIC.st;MF.watch()}}catch(e){}return r}}
{const _s=micStop;micStop=function(){MF.wst=null;MF.lv=0;MF.inUtt=0;return _s.apply(this,arguments)}}
/* ---------- 改由語音辨識驅動聲波與「有沒有開口」---------- */
MF.on=()=>MF.asrMode&&G.on&&S.set.mode==='speak';
MF.sound=v=>{if(!MF.on())return;if(MV.busy&&MV.busy())return;MF.lv=Math.max(MF.lv,v||.6);const now=performance.now();MF.lastS=now;
 if(!MF.inUtt){MF.inUtt=1;MV.evs=MV.evs||[];MV.evs.push({ev:'vad_start',t:Date.now(),src:'asr'});if(MV.evs.length>60)MV.evs.shift();if(MV.cnt)MV.cnt.voice++;
  const r=RE.cur;if(r){const x=r.vad=r.vad||{n:0,ms:0,peakDb:null,avgDb:null,noVoice:0,voiceNoAsr:0,asrFail:0};x.n++;x.src='asr'}}
 MIC.state='speaking';MIC.lastV=now;IDL.act=Date.now()};
MF.quiet=()=>{if(!MF.inUtt)return;MF.inUtt=0;MV.evs.push({ev:'vad_end',t:Date.now(),src:'asr'});if(MIC.state==='speaking')MIC.state='done'};
{const _r=asrRes;asrRes=function(e){try{if(MF.on()&&!(MV.busy&&MV.busy()))MF.sound(1)}catch(x){}return _r.apply(this,arguments)}}
MF.draw=()=>{if(!MF.on())return;MF.lv*=.92;if(MF.inUtt){MIC.state='speaking';MIC.lastV=Math.max(MIC.lastV||0,MF.lastS||0)}MIC.sm=MF.lv;const bars=document.querySelectorAll('#wave i');bars.forEach((b,i)=>{const e=MF.lv*(.55+.45*Math.abs(Math.sin(performance.now()/90+i*1.7)));b.style.height=(8+Math.min(92,e*100))+'%'});
 if(MF.inUtt&&MF.lv<.05&&performance.now()-(MF.lastS||0)>1500)MF.quiet()};
{const _m=micLoop;micLoop=function(){const r=_m.apply(this,arguments);try{MF.draw()}catch(e){}return r}}
/* 辨識已經聽到聲音：不要再提醒「靠近麥克風」 */
{const _n=MV.noVoice;MV.noVoice=function(){if(MF.on()&&RE.cur&&RE.cur.vad&&RE.cur.vad.n)return;return _n.apply(this,arguments)}}
/* ---------- Android：口語題改成「語音辨識優先」（教師 2026-12-14） ----------
   真機回報：聲波會動，但說什麼都不會答對，「🎧 聽到」也沒有字。
   原因：練習一開始，網頁自己的麥克風（畫聲波用）和語音辨識同時要麥克風；Android 一次只給一個，聲波拿到了，語音辨識就什麼都聽不到。
   做法：Android 上可以用語音辨識時，練習中不開網頁自己的麥克風；聲波和「有沒有開口」改由語音辨識的事件驅動（上面的 MF.asrMode）。
   語音辨識不能用（權限被拒絕、連續停掉）→ 這一輪自動改回網頁麥克風，由大人確認；下一輪再試。電腦、iPad 完全不變。 */
MF.droid=()=>{try{return !!(MF.android&&!MF.droidOff&&typeof asrOK==='function'&&asrOK()&&S.asrAgreed&&!S.asrDecl&&G&&G.on)}catch(e){return false}};
MF.give=()=>{try{if(MIC.st)micStop()}catch(e){}MF.asrMode=true;MF.loop()};
{const _s=micStart;micStart=async function(){if(MF.droid()){MF.give();return true}return _s.apply(this,arguments)}}
{const _a=asrStart;asrStart=function(){try{if(MF.droid()&&S.set.mode==='speak')MF.give()}catch(e){}return _a.apply(this,arguments)}}
MF.loop=()=>{if(MF.tk)return;MF.tk=setInterval(()=>{try{
  if(!G||!G.on){clearInterval(MF.tk);MF.tk=0;return}
  if(!MF.droid()){clearInterval(MF.tk);MF.tk=0;return}
  if(ASR.fatal||ASR.gave){MF.droidOff=1;MF.asrMode=false;clearInterval(MF.tk);MF.tk=0;try{RE.tech&&RE.tech('asr_droid_fallback')}catch(x){}micStart(1);return}
  if(MIC.st)micStop();MF.asrMode=true;if(!MIC.raf)MF.draw();
  if(S.set.mode==='speak'){const b=MV.busy(),now=Date.now();if(b){if(!MF.bt){MF.bt=now;MF.hush()}else MF.mid(now)}else{MF.bt=0;MF.resume()}const n=$('#mnote');if(n&&n.innerHTML)micUI()}}catch(e){}},60)};
{const _s=startRound;startRound=function(){MF.droidOff=0;MF.pz=0;return _s.apply(this,arguments)}}
/* 系統說話時先停聽（教師 2026-12-14 真機：第 1 題辨識聽到網站自己念的「這是什麼」；第 2 題起題目完全沒有聲音）
   原因：Android 上語音辨識一直開著時，會把網頁的聲音（題目、提示、稱讚）關掉；開始播放前辨識還沒開的第 1 題才聽得到。
   做法：網站要出聲前先停掉語音辨識，聲音開始播以後再開始聽（見 MF.mid）。 */
MF.hush=()=>{try{if(MF.droid()&&S.set.mode==='speak'&&(ASR.r||ASR.on)){MF.pz=1;stopAsr()}}catch(e){}};
{const _z=ZQ.play;ZQ.play=function(){if(MF.droid()&&S.set.mode==='speak')MF.bt=Date.now();MF.hush();return _z.apply(this,arguments)}}
/* 題目開始播 0.6 秒後再開始聽（教師 2026-12-14：題目念的時候說的也要算）。
   真機第 1 題：先開始播、辨識才開，題目聽得到，也聽得到學生；第 2 題起是辨識先開著才播，題目就沒有聲音。所以一律「先播、再聽」。
   正在念整個詞（或每一張圖卡）的提示時不開，等念完。 */
/* v23.18.0 念題目時不再提早開始聽（教師 2026-12-14：聽和說分開），播完才由 MF.resume 開始 */
MF.mid=now=>{if(!(window.LA2O&&LA2O.DURING))return;if(!MF.pz||now-MF.bt<600||ASR.r||ASR.on||!G.on||G.lock||G.paused)return;try{if(window.LA2O&&LA2O.reveal())return}catch(e){}MF.pz=0;try{asrStart(true)}catch(e){}if(!ASR.on)MF.pz=1};
/* v23.19.0：等畫面換成「🎤 換你說」才重開麥克風（兩段語音中間的空檔不開，Android 不會一直響提示音） */
MF.resume=()=>{if(!MF.pz||ASR.r||ASR.on||!G.on||G.lock||G.paused||S.set.mode!=='speak'||MV.busy())return;try{if(window.LA2PS&&LA2PS.on()&&!LA2PS.ready())return}catch(e){}MF.pz=0;try{asrStart()}catch(e){}};
/* 沒有網頁麥克風時，不顯示「點一下啟用麥克風，才會有聲音動畫」（聲波由語音辨識驅動） */
/* v23.17.0 各裝置一樣：Android 念題目時暫停辨識（念完自動再聽），按鈕仍顯示「🎤 重新聆聽」，和 iPad、電腦相同，不會變成綠色「開始聆聽」 */
{const _b=asrBtn;asrBtn=function(){const r=_b.apply(this,arguments);try{const b=$('#asrb');if(b&&MF.pz&&MF.droid()&&G.on&&!ASR.fatal&&!ASR.gave){b.className='btn alt';b.textContent='🎤 重新聆聽'}}catch(e){}return r}}
{const _u=micUI;micUI=function(){const r=_u.apply(this,arguments);try{const b=$('#micbox');if(b&&MF.on()&&!MIC.st){b.querySelector('#mnote').innerHTML='';b.querySelector('#wave').style.display='flex';b.querySelector('#wst').style.display='block'}}catch(e){}return r}}
/* 沒有網頁麥克風時，聲波區的狀態跟著語音辨識（原本會一直顯示「麥克風準備中…」） */
{const _st=P28.state;P28.state=function(){try{if(MF.on()&&!MIC.st){const now=performance.now(),sk=G&&G.sk;
   if(G.lock&&sk&&sk.out==='correct'&&sk.by==='asr')return 'done';
   if(ASR.fatal||ASR.gave||(P28.err&&now-P28.err.t<6000))return 'err:asr';
   if(!MV.gate(now))return 'wait';if(MIC.state==='speaking')return 'voice';
   if(now<P28.procUntil||(MV.asrWait&&now<MV.asrWait))return 'proc';if(MIC.state==='done')return 'after';return ASR.on?'listen':'idle'}}catch(e){}return _st.apply(this,arguments)}}
/* v23.20.0（教師 2026-12-15）：第一次沒說對，第二、三、四次越來越聽不到，螢幕上聽到的字還會和前一次混在一起。
   原因：同一段聆聽一直開著（連續辨識），有些裝置（特別是 Android）會把前後幾次說的話接成一長串，越來越不準。
   做法：每聽完一句（辨識結果確定）、這一題還沒過，就把這一段聆聽關掉，馬上重新開一段乾淨的（和第一次一樣）。
   紀錄 RE.cur.fresh＝這一題重新開始聆聽幾次。MF.FRESH=false 可關閉。 */
MF.FRESH=true;MF.fr=0;
{const _r=asrRes;asrRes=function(e){const r0=ASR.r,out=_r.apply(this,arguments);try{if(MF.FRESH&&r0&&ASR.r===r0&&G.on&&!G.lock&&S.set.mode==='speak'&&G.cur){let fin=false;for(let i=e.resultIndex||0;i<e.results.length;i++)if(e.results[i]&&e.results[i].isFinal)fin=true;
   if(fin&&Date.now()-MF.fr>600){MF.fr=Date.now();setTimeout(()=>{if(ASR.r!==r0||!G.on||G.lock||S.set.mode!=='speak')return;ASR.t0=performance.now()-5000;   /* 不算「一開就斷」，不會被當成瀏覽器停止聆聽 */
     try{if(RE.cur)RE.cur.fresh=(RE.cur.fresh||0)+1}catch(x){}try{r0.abort()}catch(x){}},150)}}}catch(x){console.warn('LA2 asr fresh',x)}return out}}
/* 看門：練習中「應該在聽、卻沒有在聽」超過 0.8 秒（例如重開聆聽的那一刻剛好在念引導語，被暫停後沒有再打開），自動重新開始聆聽。
   Android 照原本的做法：電腦說話時先關，換你說才開（MF.pz／MF.resume），這裡不插手。紀錄 RE.cur.asrWd。 */
MF.wd0=0;
setInterval(()=>{try{if(!(G&&G.on&&!G.lock&&!G.paused&&S.set.mode==='speak'&&G.cur&&RE.cur)||ASR.r||ASR.on||ASR.paused||ASR.fatal||ASR.gave||MF.pz||!S.asrAgreed||S.asrDecl||!asrOK()||document.querySelector('.ov')){MF.wd0=0;return}
  if(MF.android&&window.LA2PS&&LA2PS.on()&&!LA2PS.ready()){MF.wd0=0;return}
  const now=Date.now();if(!MF.wd0){MF.wd0=now;return}if(now-MF.wd0<800)return;MF.wd0=0;ASR.t0=performance.now()-5000;asrStart();if(ASR.on&&RE.cur)RE.cur.asrWd=(RE.cur.asrWd||0)+1}catch(e){}},200);
{const _c=RE.close;RE.close=function(){const f=RE.cur&&RE.cur.fresh,wd=RE.cur&&RE.cur.asrWd,rec=_c.apply(this,arguments);try{if(rec&&f){rec.ext=rec.ext||{};rec.ext.asrFresh=f}if(rec&&wd){rec.ext=rec.ext||{};rec.ext.asrWd=wd}}catch(e){}return rec}}
}
