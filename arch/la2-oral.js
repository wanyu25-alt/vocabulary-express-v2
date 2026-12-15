/* 詞彙特快車｜口語 ★ 引導說詞：自動提示＋聲調不同也算過關（教師 2026-12-02 決定，同日第二次調整）
   適用：口語練習「詞彙提取站」★（B01）、綜合練習「詞彙整合站」★（C01，選圖後說詞）。關卡參數 sw＝第一次等待秒數、step＝之後每一步秒數。
   順序：sw 秒（3）沒說出 → 第一個注音；之後每 step 秒（5）：第 1 個字 → 前 2 個字 → 前 3 個字 … → 整個詞，之後每 step 秒重複整個詞。
   秒數從聲音播完開始算。環境聲音不再延後提示（原本偵測到聲音會一直等，教室裡常空等十幾秒）；只有辨識中最多再等 2 秒。
   聲調不同：B01、C01 各星級，學生說的每個音聲母韻母都對、只差聲調，算過關，紀錄為「C 聲調接近」（by:'tone'）。 */
if(LA2.on){
const O={};window.LA2O=O;
O.qrep=()=>{try{return +PS().qrep||0}catch(e){return 0}};
O.sec=()=>{try{return +PS().step||O.qrep()}catch(e){return 0}};
O.first=()=>{try{return +PS().sw||O.sec()}catch(e){return O.sec()}};
O.on=()=>{try{return !!(G&&G.on&&S.set.mode==='speak'&&LA2.cur()&&O.sec()>0)}catch(e){return false}};
O.oral=()=>{try{const r=LA2.cur();return !!(G&&G.on&&S.set.mode==='speak'&&r&&(r.sid==='B01'||r.sid==='C01'||r.sid==='B02'))}catch(e){return false}};
O.n=c=>{const h=[...(c.text||'')].filter(x=>/[一-鿿]/.test(x)).length,z=zyToks(c.zy||'').length;return c.zy?Math.min(h,z):0};
O.busy=()=>!!(SP.speaking||AM.cur||ZQ.busy);
O.hard=()=>!!(G.paused||document.querySelector('.ov'));
/* 保險：播放狀態卡住超過 10 秒（裝置沒有回報播放結束）就照常計時；辨識中最多多等 2 秒 */
O.held=(sk,k,why,max)=>{const now=Date.now();sk.hold=sk.hold||{};if(!why){sk.hold[k]=0;return false}if(!sk.hold[k])sk.hold[k]=now;return now-sk.hold[k]<max};
O.go=sk=>{if(G.sk===sk)SK.tick()};
/* 計時：等聲音播完，再等 sw（第一次）或 step 秒 */
/* v23.19.0（教師 2026-12-14）：提示的秒數從畫面換成「🎤 換你說」才開始算（原本從聲音停就算，扣掉辨識準備的時間，「換你說」常常只出現 1 秒就又念下一個詞） */
O.lis=()=>{try{const P=window.LA2PS;return !!(P&&P.on()&&P.k!=='speak'&&!P.pend())}catch(e){return false}};
O.arm=()=>{const sk=G.sk;if(!sk)return;clearTimeout(sk.t);
 const w=()=>{if(G.sk!==sk||!G.on||G.lock)return;if(O.hard()||O.held(sk,'play',O.busy(),10000)||O.held(sk,'ph',O.lis(),6000)){sk.t=setTimeout(w,200);return}sk.hold={};const L=sk.lad;sk.t=setTimeout(()=>O.go(sk),(L&&L.i===0?O.first():O.sec())*1000)};
 sk.t=setTimeout(w,(O.qrep()||CLZ.is())&&!(sk.lad&&sk.lad.i)?900:150)};   /* 聽問題的題型：問題在出題後 0.5 秒才開始念，先等它開始 */
/* 自動提示的計時只由這裡控制：環境聲音、「有聽到你的聲音」、說錯等其他地方要求重新計時，一律不理會（原本教室有聲音就會一直重算，空等很久） */
{const _a=SK.arm;SK.arm=function(){if(O.on()){if(G.sk&&G.sk.lad)return;return O.arm()}return _a.apply(this,arguments)}}
{const _s=SK.start;SK.start=function(){const r=_s.apply(this,arguments);try{if(G.sk&&O.on()){G.sk.lad={i:0,ch:[]};O.arm()}}catch(e){console.warn('LA2 oral start',e)}return r}}
/* 只念一部分答案的提示（首音、前幾個字、問題）：播放中與剛播完也接收學生的回答（教師 2026-12-03：小聲的學生常在提示時回答，原本會被丟掉）。
   念出完整答案的提示（整個詞、整個短語）維持原本的保護：播放中不收，避免把喇叭的聲音當成學生說的。 */
O.pp=null;
/* v23.18.0 教師 2026-12-14：念題目／提示時說的不算，聽和說分開（先聽完，再換你說）→ 播放中一律不收。O.DURING 改成 true 可恢復舊做法 */
O.DURING=false;
O.ppStart=()=>{if(!O.DURING){O.pp=null;return}const pp=O.pp={base:typeof ASR!=='undefined'?ASR.base:0};const w=()=>{if(O.pp!==pp)return;if(ZQ.busy||SP.speaking||AM.cur){setTimeout(w,100);return}
 try{ASR.base=Math.min(ASR.base,pp.base);ASR.skipUntil=0;MIC.deafUntil=0;MV.quietUntil=0}catch(e){}O.pp=null};setTimeout(w,150)};
{const _r=asrRes;asrRes=function(e){const pp=O.pp;try{if(pp&&G.on&&!G.lock&&!G.paused&&S.set.mode==='speak'&&G.cur&&RE.cur){
   let hit=null;for(let i=Math.max(e.resultIndex||0,0);i<e.results.length&&!hit;i++){const alts=[...e.results[i]].map(x=>nz(x.transcript));const m=SK.match(alts)||MV.judge(alts);if(m&&m.by)hit=m}
   if(hit){O.pp=null;try{ZQ.stop()}catch(x){}ASR.base=Math.min(ASR.base,pp.base,e.resultIndex||0);ASR.skipUntil=0;MIC.deafUntil=0;MV.quietUntil=0;ZQ.busy=false;if(RE.cur)RE.cur.duringHint=(RE.cur.duringHint||0)+1}}}catch(x){console.warn('LA2 pp',x)}
  return _r.apply(this,arguments)}}
O.play=(items,hint,det,msg)=>{if(det&&det.partial)O.ppStart();else O.pp=null;PH.say(items);RE.hint(hint,{src:'auto',...det});G.used.voice=true;SK.msg(msg);try{SK.ui()}catch(e){}O.arm()};
/* 前 k 個字：逐字念；遇到輕聲等沒辦法單獨念準的字，改念整個詞 */
O.prefix=(c,k)=>{const a=[];for(let i=0;i<k;i++){const it=ZG.charPlan(i,c);if(it.how==='context')return null;a.push(it)}return a};
O.step=()=>{const sk=G.sk,c=G.cur,L=sk.lad,n=O.n(c);
 /* 短語組合站：提示內容由 la2-phrase.js 決定 */
 if(c&&c._ph&&window.LA2PH)return LA2PH.step(sk);
 /* 自主問答：沒說出就再念一次問題（不算提示，記在 clzAuto） */
 if(O.qrep()){L.i++;try{O.ppStart();CLZ.play(0);if(RE.cur)RE.cur.clzAuto=(RE.cur.clzAuto||0)+1}catch(e){}SK.msg('再聽一次問題');O.arm();return}
 /* v23.19.0（教師 2026-12-14）：口語練習不念注音首音（說話時不會說注音），直接從「第一個字」開始 */
 if(L.i===0)L.i=1;
 if(L.i>=1&&L.i<n){const k=L.i,a=O.prefix(c,k);if(a){L.i++;for(let i=0;i<k;i++)if(!L.ch.includes(i))L.ch.push(i);
  O.play(a,'P3_char',{level:3,audio:a.some(x=>x.src==='tts')?'ai':'human',what:k===1?'第 1 個字':'前 '+k+' 個字',n:k,of:n,partial:1},k===1?'聽聽看第一個字':'聽聽看前 '+k+' 個字');return}}
 L.i=n+1;const w=PH.word(c);sk.demo=true;if(!sk.used.includes('P4v'))sk.used.push('P4v');
 O.play([w],'P4_voice',{level:4,audio:w.st,what:'完整詞彙示範（自動重複）'},'跟著說說看')};
/* v23.19.0：大人按「首音」也改念第一個字（口語練習不念注音）；一個字的詞念整個詞 */
/* v23.20.0（教師 2026-12-15）：所有口語練習（含 ★★ 自主說詞、詞彙整合站 ★★／★★★ 這些沒有分段計時的層級）都不念注音首音 */
O.sp=()=>{try{return !!(G&&G.on&&S.set.mode==='speak'&&LA2.cur())}catch(e){return false}};
try{HM.P3v.n='第一個字（語音）'}catch(e){}
O.firstChar=c=>{const a=O.prefix(c,1);return a&&a.length?a:null};
{const _g=SK.give;SK.give=function(id,src){try{if(id==='P3v'&&O.sp()&&G.sk&&!G.lock&&RE.cur&&G.cur&&!G.cur._ph&&!(window.CLZ&&CLZ.is&&CLZ.is()&&!CLZ.st().shown)){const c=G.cur,n=O.n(c),a=n>1?O.firstChar(c):null;
   if(a){PH.say(a);RE.hint('P3_char',{level:3,src:src||'button',audio:a.some(x=>x.src==='tts')?'ai':'human',what:'第 1 個字',n:1,of:n,partial:1});if(!G.sk.used.includes('P3v'))G.sk.used.push('P3v');G.used.voice=true;SK.msg('聽聽看第一個字');try{if(!O.on())SK.arm();SK.ui()}catch(e){}return true}
   return _g.call(this,'P4v',src)}}catch(e){console.warn('LA2 firstChar',e)}return _g.apply(this,arguments)}}
/* p.noTurn（詞彙提取站 ★★，教師 2026-12-11）：逾時直接念首音，不先說「換你說」（否則要 2 倍時間才有首音） */
{const _s=SK.start;SK.start=function(){const r=_s.apply(this,arguments);try{const l=LA2.curLv();if(G.sk&&l&&l.p.noTurn)G.sk.gvT=1}catch(e){}return r}}
{const _t=SK.tick;SK.tick=function(){const sk=G&&G.sk;
 if(!(sk&&sk.lad&&O.on()))return _t.apply(this,arguments);
 try{if(G.lock||!RE.cur||RE.cur.sk!==sk)return;
  const now=performance.now();let wait=0;
  if(O.hard())wait=600;else if(O.held(sk,'play',O.busy(),10000))wait=300;else if(O.held(sk,'asr',now<(P28.procUntil||0),2000))wait=300;
  if(wait){clearTimeout(sk.t);sk.t=setTimeout(()=>O.go(sk),wait);return}
  sk.hold={};O.step()}catch(e){console.warn('LA2 oral tick',e)}}}
/* 每個字都聽過＝跟著說 */
{const _c=SK.clsHints;SK.clsHints=function(h){const r=_c.apply(this,arguments);try{const sk=G&&G.sk;if(r==='ok_prompted'&&sk&&sk.lad&&G.cur){const n=O.n(G.cur);if(n&&sk.lad.ch.length>=n)return 'ok_imitated'}}catch(e){}return r}}
/* ---------- 聲調不同也算過關 ---------- */
O.base=s=>(s||'').replace(/[ˊˇˋ˙]/g,'');
O.tone=alts=>{const c=G.cur;if(!c)return false;const tz=MV.tgtZy(c);if(!tz.length)return false;
 const short=typeof P28!=='undefined'&&P28.short(c);
 for(const a of alts||[]){let t=a;if(!t)continue;if(short){t=P28.core(t);if([...t].length!==1)continue}
  if(!/[一-鿿]/.test(t))continue;const hz=MV.zy(t);if(!hz)continue;
  for(const z of tz){const w=z.length;for(let i=0;i+w<=hz.length;i++){let ok=true;for(let k=0;k<w;k++)if(O.base(hz[i+k])!==O.base(z[k])){ok=false;break}if(ok)return true}}}
 return false};
{const _j=MV.judge;MV.judge=function(alts){const r=_j.apply(this,arguments);try{if(r&&r.near&&O.oral()&&O.tone(alts))return{by:'tone'}}catch(e){console.warn('LA2 tone',e)}return r}}
/* 紀錄：P28 會記 by:'tone'，類別改為 C（接近） */
{const _k=P28.cls;P28.cls=function(o){return o&&(o.by==='tone'||o.by==='similar')?'C':_k.apply(this,arguments)}}
/* ---------- 相近的音也自動過關（教師 2026-12-14） ----------
   每個音都對得上、只差下面這些常見的相近音（或聲調），就算說對，不用大人再按：
   ㄓ／ㄗ、ㄔ／ㄘ、ㄕ／ㄙ（捲舌、不捲舌）、ㄖ／ㄌ、ㄋ／ㄌ、ㄈ／ㄏㄨ（飛／灰）、ㄣ／ㄥ（含 ㄧㄣ／ㄧㄥ）。
   只說出一部分、或有一個音完全不同，仍是「很接近，再說一次」。紀錄 by:'similar'，口語紀錄類別 C（接近）。 */
O.simz=s=>O.base(s).replace(/^ㄓ/,'ㄗ').replace(/^ㄔ/,'ㄘ').replace(/^ㄕ/,'ㄙ').replace(/^[ㄖㄋ]/,'ㄌ').replace(/^ㄈㄨ?/,'ㄏㄨ').replace(/ㄥ$/,'ㄣ');
O.sim=alts=>{const c=G.cur;if(!c)return false;const tz=MV.tgtZy(c);if(!tz.length)return false;
 const short=typeof P28!=='undefined'&&P28.short(c);
 for(const a of alts||[]){let t=a;if(!t)continue;if(short){t=P28.core(t);if([...t].length!==1)continue}
  if(!/[一-鿿]/.test(t))continue;const hz=MV.zy(t);if(!hz)continue;
  for(const z of tz){const w=z.length;for(let i=0;i+w<=hz.length;i++){let ok=true;for(let k=0;k<w;k++)if(O.simz(hz[i+k])!==O.simz(z[k])){ok=false;break}if(ok)return true}}}
 return false};
{const _j=MV.judge;MV.judge=function(alts){const r=_j.apply(this,arguments);try{if((!r||r.near)&&O.oral()&&O.sim(alts))return{by:'similar'}}catch(e){console.warn('LA2 similar',e)}return r}}
/* ---------- 計時器清乾淨（教師 2026-12-12，適性練習檢查第 1 項）----------
   原本的問題：每一題開始時會建立新的提示狀態，但上一題（或上一輪）的提示計時器沒有清掉。
   上一題按「跳過」、或離開後馬上再開始，舊的計時器到時間會在新題目觸發，首音提早出現（例：應等 15 秒，8 秒就念）。
   修正：記住最後一題的提示狀態；新題目開始前，把它和目前的計時器都清掉（所有提示計時器都存在 sk.t）。 */
O.lastSk=null;
{const _s=SK.start;SK.start=function(){try{[O.lastSk,G&&G.sk].forEach(k=>{if(k&&k.t){clearTimeout(k.t);k.t=0}})}catch(e){}const r=_s.apply(this,arguments);try{O.lastSk=G.sk||null}catch(e){}return r}}
{const _e=FL.end;FL.end=function(){try{[O.lastSk,G&&G.sk].forEach(k=>{if(k&&k.t){clearTimeout(k.t);k.t=0}})}catch(e){}return _e.apply(this,arguments)}}
/* ---------- 題目念的時候說的也算（教師 2026-12-14） ----------
   原本只有「這是什麼／換你說囉」播放中說對才算；其他題目語音（聽問題、請說出圖片中的詞語…）播放中說的話都不算。
   現在：題目或只念一部分的提示播放中，學生說對（含同音、相近的音），馬上停掉語音、算答對。
   例外：正在念「整個詞」或「每一張圖卡」的提示（以及念完 1.5 秒內）不收，避免把喇叭念的答案當成學生說的。
   適用：詞彙提取站、詞彙連結表達站、綜合練習、說短語／句子。 */
O.rv=null;O.rvEnd=0;
{const _h=RE.hint;RE.hint=function(t,d){try{if(G&&G.on&&S.set.mode==='speak'&&(t==='P4_voice'||t==='P3_card')&&!(d&&d.partial)){O.rv=RE.cur;O.rvEnd=0}}catch(e){}return _h.apply(this,arguments)}}
O.reveal=()=>{try{if(!O.rv||O.rv!==RE.cur)return false;if(O.busy()){O.rvEnd=0;return true}if(!O.rvEnd)O.rvEnd=Date.now();return Date.now()-O.rvEnd<1500}catch(e){return false}};
/* 辨識常把網站念的題目和學生的回答連在一起（「這是什麼蟬」）：先拿掉題目的字再比對（只有一個字的詞才比得到） */
O.PQ=['這是什麼','請說出圖片中的詞語','請說出圖片中的詞','說出圖片中的詞語','換你說囉','換你說','說說看','請說出來'];
O.unq=alts=>{let q=[];try{if(window.CLZ&&CLZ.q)q=[nz(CLZ.q(G.cur)||'')].filter(Boolean)}catch(e){}const P=[...q,...O.PQ.map(nz)].sort((a,b)=>b.length-a.length);
 const out=[];(alts||[]).forEach(a=>{if(!a)return;out.push(a);let t=a;P.forEach(x=>{if(x)t=t.split(x).join('')});t=t.replace(/^[嗎呢啊吧？?]+/,'');if(t&&t!==a)out.push(t)});return out};
{const _m=SK.match;SK.match=function(alts){const r=_m.apply(this,arguments);if(r)return r;try{if(O.oral()){const A=O.unq(alts).filter(x=>!(alts||[]).includes(x));if(A.length)return _m.call(this,A)}}catch(e){}return r}}
{const _j=MV.judge;MV.judge=function(alts){const r=_j.apply(this,arguments);if(r&&r.by)return r;try{if(O.oral()){const A=O.unq(alts).filter(x=>!(alts||[]).includes(x));if(A.length){const r2=_j.call(this,A);if(r2&&r2.by)return r2}}}catch(e){}return r}}
O.talk=()=>{try{return O.busy()||ASR.paused||Date.now()<ASR.skipUntil||(MV.gate&&!MV.gate())}catch(e){return false}};
{const _r=asrRes;asrRes=function(e){try{if(O.DURING&&(O.oral()||(window.LA2PH&&LA2PH.on()))&&!G.lock&&!G.paused&&G.cur&&RE.cur&&Date.now()>=(ASR.lockUntil||0)&&O.talk()&&!O.reveal()&&typeof P34!=='undefined'){
   const alts=[];for(let i=e.resultIndex||0;i<e.results.length;i++){const r=e.results[i];if(r)for(const x of r)alts.push(nz(x.transcript))}
   const m=alts.length?(SK.match(alts)||MV.judge(alts)):null;
   if(m&&m.by){O.pp=null;try{ZQ.stop()}catch(x){}try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(x){}ZQ.busy=false;ASR.skipUntil=0;MIC.deafUntil=0;MV.quietUntil=0;MV.holdQuiet=0;
    if(RE.cur)RE.cur.duringHint=(RE.cur.duringHint||0)+1;P34.take(m,alts);return}}}catch(x){console.warn('LA2 talk',x)}return _r.apply(this,arguments)}}
}
