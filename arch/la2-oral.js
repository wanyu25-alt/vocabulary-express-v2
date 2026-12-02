/* 詞彙特快車｜口語 ★ 引導說詞：每 3 秒一步的自動提示＋聲調不同也算過關（教師 2026-12-02 決定）
   適用：口語練習「詞彙提取站」★（B01）、綜合練習「詞彙選擇表達站」★（C01，選圖後說詞）。關卡參數 step＝秒數。
   順序：首音 → 第 1 個字 → 第 2 個字 … → 整個詞，之後每 step 秒重複整個詞，直到學生說出來。
   秒數從聲音播完才開始算；學生正在說話、剛說完或辨識中時不插入（沿用 P28 規則）。
   聲調不同：B01、C01 各星級，學生說的每個音聲母韻母都對、只差聲調，算過關，紀錄為「C 聲調接近」（by:'tone'）。 */
if(LA2.on){
const O={};window.LA2O=O;
O.sec=()=>{try{return +PS().step||0}catch(e){return 0}};
O.on=()=>{try{return !!(G&&G.on&&S.set.mode==='speak'&&LA2.cur()&&O.sec()>0)}catch(e){return false}};
O.oral=()=>{try{const r=LA2.cur();return !!(G&&G.on&&S.set.mode==='speak'&&r&&(r.sid==='B01'||r.sid==='C01'))}catch(e){return false}};
O.n=c=>{const h=[...(c.text||'')].filter(x=>/[一-鿿]/.test(x)).length,z=zyToks(c.zy||'').length;return c.zy?Math.min(h,z):0};
O.busy=()=>!!(G.paused||SP.speaking||AM.cur||ZQ.busy||document.querySelector('.ov'));
/* 保險：播放或「正在說話」狀態卡住超過 10 秒（例如裝置沒有回報播放結束、環境聲音持續），就照常給下一個提示；暫停與彈出視窗仍會等 */
O.HOLD=10000;O.held=(sk,why)=>{const now=Date.now();if(!why){sk.hold=0;return false}if(!sk.hold)sk.hold=now;return now-sk.hold<O.HOLD};O.hard=()=>!!(G.paused||document.querySelector('.ov'));
/* 計時：等聲音播完，再等 step 秒 */
O.arm=()=>{const sk=G.sk;if(!sk)return;clearTimeout(sk.t);sk.wt=0;
 const w=()=>{const s=G.sk;if(s!==sk||!G.on||G.lock)return;if(O.hard()||O.held(sk,O.busy())){sk.t=setTimeout(w,200);return}sk.hold=0;sk.wt=Date.now();sk.t=setTimeout(()=>{if(G.sk===sk)SK.tick()},O.sec()*1000)};
 sk.t=setTimeout(w,150)};
{const _a=SK.arm;SK.arm=function(){if(O.on())return O.arm();return _a.apply(this,arguments)}}
{const _s=SK.start;SK.start=function(){const r=_s.apply(this,arguments);try{if(G.sk&&O.on()){G.sk.lad={i:0,ch:[]};O.arm()}}catch(e){console.warn('LA2 oral start',e)}return r}}
O.play=(it,hint,det,msg)=>{const sk=G.sk;PH.say([it]);RE.hint(hint,{src:'auto',...det});G.used.voice=true;SK.msg(msg);try{SK.ui()}catch(e){}O.arm();return sk};
O.step=()=>{const sk=G.sk,c=G.cur,L=sk.lad;const n=O.n(c);
 if(L.i===0){L.i=1;const f=PH.first(c);if(f){if(!sk.used.includes('P3v'))sk.used.push('P3v');O.play(f,'P3_voice',{level:3,audio:f.st,what:f.what},'聽聽看第一個音');return}}
 if(L.i>=1&&L.i<=n){const ci=L.i-1;L.i++;const it=ZG.charPlan(ci,c);if(!L.ch.includes(ci))L.ch.push(ci);
  O.play(it,'P3_char',{level:3,audio:it.src==='tts'?'ai':'human',what:'第 '+(ci+1)+' 個字',how:it.how,n:ci+1,of:n},n>1?'聽聽看第 '+(ci+1)+' 個字':'聽聽看這個字');return}
 L.i=n+1;const w=PH.word(c);sk.demo=true;if(!sk.used.includes('P4v'))sk.used.push('P4v');
 O.play(w,'P4_voice',{level:4,audio:w.st,what:'完整詞彙示範（自動重複）'},'跟著說說看')};
{const _t=SK.tick;SK.tick=function(){const sk=G&&G.sk;
 if(!(sk&&sk.lad&&O.on()))return _t.apply(this,arguments);
 try{if(G.lock||!RE.cur||RE.cur.sk!==sk)return;
  const now=performance.now();let wait=0;
  if(O.hard())wait=600;else if(O.held(sk,O.busy()||MIC.state==='speaking'||now-(MIC.lastV||-1e9)<P28.PAUSE||now<(P28.procUntil||0)))wait=800;
  if(wait){clearTimeout(sk.t);sk.t=setTimeout(()=>{if(G.sk===sk)SK.tick()},wait);return}
  sk.hold=0;O.step()}catch(e){console.warn('LA2 oral tick',e)}}}
/* 每個字都念過＝跟著說 */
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
{const _k=P28.cls;P28.cls=function(o){return o&&o.by==='tone'?'C':_k.apply(this,arguments)}}
}
