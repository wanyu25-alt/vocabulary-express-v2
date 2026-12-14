/* 詞彙特快車｜口語題「👂 認真聽」與「🎤 換你說」兩種畫面（教師 2026-12-14，v23.18.0）
   原本網站念題目時只有一行小字「先聽一聽…」，學生分不出現在要聽還是要說；念題目時說的話也會被當成回答，聲音和麥克風互相打架。
   新做法（只在口語題 speak 模式）：
   1. 網站正在出聲（題目、提示、引導語）＝聽的時間：右欄換成會擺動的大耳朵 👂「認真聽」，題目區底色變淡藍；
      念到哪一張圖卡／哪一節車廂，那一張就發亮，其他變暗；只有一張圖時，圖片和題目字一起發亮。這段時間不收回答（la2-oral.js O.DURING=false）。
   2. 聲音停 0.4 秒後（而且辨識已經可以收回答）＝說的時間：換成會亮的 🎤「換你說」，聲波恢復，這時才開始收回答。
   念到第幾個字：整句只有一個錄音檔時，用「已播秒數 ÷ 總長度」換算（錄音是固定語速）；逐張念圖卡時，每一段就是那一張。 */
if(LA2.on){
const PS={k:'',qt:0,cur:null,hu:0};window.LA2PS=PS;
PS.on=()=>{try{return !!(G&&G.on&&G.cur&&!G.lock&&!G.paused&&S.set.mode==='speak'&&$('#micbox'))}catch(e){return false}};
/* v23.19.0：後面還有話要念（換一節的動畫、念前半句前的空檔），先保持「認真聽」，不在中間跳成「換你說」 */
PS.hold=ms=>{PS.hu=Math.max(PS.hu,Date.now()+(ms||0))};
PS.ready=()=>PS.k==='speak';
/* 「後面馬上還有話要念」的情況（最多等 3 秒，避免卡住）：
   1. 語句表達站：題目（前半句／整句說明／換一節的原句→動畫→「換了一節…」）還沒念完。
   2. 詞彙連結表達站 ★「聽問題、跟著說」：問題念完、立刻要念答案示範（等待 1 秒以內）。 */
PS.more=[
 ()=>{const S2=window.LA2SX;if(!(S2&&S2.sayOn&&S2.sayOn()))return false;const x=G.cur._sx,q=G.rid+':'+G.i;if(x.mode==='swap'&&!x.on)return true;
  if(x.mode==='tail'&&!(G.cur._ph&&G.cur._ph.from))return false;return !(S2.qt&&S2.qt.k===q)},
 ()=>{const Q=window.LA2QA;if(!(Q&&Q.model&&Q.model()))return false;const sk=G.sk,l=LA2.curLv();return !!(sk&&sk.lad&&sk.lad.i===0&&l&&l.p&&+l.p.sw<=1)}];
PS.pend=()=>{try{return PS.more.some(f=>{try{return f()}catch(e){return false}})}catch(e){return false}};
PS.busy=()=>{try{return !!(MV.busy()||ZQ.busy||AM.cur||SP.speaking)}catch(e){return false}};
/* 記下正在播的那一段（文字、audio、開始時間） */
{const _o=ZQ.one;ZQ.one=function(it,my,done){PS.cur={t:String((it&&(it.tts||it.text||it.t))||''),a:null,t0:performance.now(),url:!!(it&&it.url)};const r=_o.apply(this,arguments);try{if(it&&it.url)PS.cur.a=ZQ.a}catch(e){}return r}}
PS.units=()=>{const m=$('#mid');return m?[...m.querySelectorAll('.sxc[aria-label],.phk[aria-label]')]:[]};
/* 現在念到第幾個字（0～1 的比例 × 字數） */
PS.pos=c=>{const n=[...c.t].length;if(!n)return -1;let f=0;try{const a=c.a;if(a&&a.duration&&isFinite(a.duration))f=a.currentTime/a.duration;else f=(performance.now()-c.t0)/(n*260)}catch(e){}return Math.max(0,Math.min(n-0.01,f*n))};
PS.glow=()=>{const U=PS.units(),c=PS.cur,on=new Set();let single=false;
 if(c&&c.t&&(ZQ.busy||SP.speaking)){const T=c.t;if(U.length){const k=PS.pos(c);let cur=0;U.forEach((u,j)=>{const L=u.getAttribute('aria-label')||'';if(!L)return;if(T===L){on.add(j);return}const p=T.indexOf(L,cur);if(p<0)return;cur=p+L.length;if(k>=p&&k<p+L.length)on.add(j)})}else single=true}
 else if(AM.cur||(c&&!c.t))single=true;
 U.forEach((u,j)=>{u.classList.add('ph-u');u.classList.toggle('ph-on',on.has(j))});
 document.body.classList.toggle('ph-some',on.size>0);document.body.classList.toggle('ph-one',single||!U.length)};
PS.badge=()=>{const mb=$('#micbox');if(!mb)return null;let b=$('#la2ph');if(!b||b.parentNode!==mb){b&&b.remove();b=document.createElement('div');b.id='la2ph';b.setAttribute('aria-live','polite');mb.prepend(b)}return b};
PS.set=k=>{const B=document.body.classList;if(PS.k===k&&(k===''||$('#la2ph')))return;PS.k=k;B.toggle('ph-listen',k==='listen');B.toggle('ph-speak',k==='speak');
 if(!k){B.remove('ph-some','ph-one');document.querySelectorAll('.ph-u').forEach(e=>e.classList.remove('ph-u','ph-on'));const b=$('#la2ph');if(b)b.remove();return}
 const b=PS.badge();if(b)b.innerHTML=k==='listen'?'<span class="phi">👂</span><b>認真聽</b><small>電腦在說話，先不用講</small>':'<span class="phi">🎤</span><b>換你說</b><small>麥克風打開了，請說</small>';
 /* 標示變大後右欄變高：重新把題目區的圖片縮到放得下（不用捲動、不被切掉） */
 try{P46.fit()}catch(e){}
 if(k==='speak'){document.querySelectorAll('.ph-on').forEach(e=>e.classList.remove('ph-on'));B.remove('ph-some','ph-one')}};
PS.tick=()=>{try{if(!PS.on()){PS.qt=0;PS.set('');return}const now=Date.now();
 if(PS.busy()||now<PS.hu){PS.qt=0;PS.set('listen');PS.glow();return}
 if(!PS.qt)PS.qt=now;if(now-PS.qt<3000&&PS.pend()){PS.set('listen');PS.glow();return}let ready=now-PS.qt>=400;try{if(now<(ASR.skipUntil||0)||ASR.paused)ready=false}catch(e){}if(ready)PS.set('speak');else if(PS.k==='listen')PS.glow()}catch(e){}};
setInterval(PS.tick,80);
(()=>{const st=document.createElement('style');st.textContent=
 /* v23.19.0 教師：放大為原本 2.5 倍（字 26→65px、圖示 44→110px；畫面不夠高時依高度縮，作答畫面不用捲動），圖示加彩色圓底和擴散光圈，下面一行說明 */
 '#la2ph{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:65px;font-weight:900;line-height:1.05;padding:8px 20px 8px;border-radius:28px;margin:0 auto 4px;width:max-content;max-width:100%;box-sizing:border-box;text-align:center}'+
 '#la2ph .phi{font-size:110px;line-height:1;display:flex;align-items:center;justify-content:center;width:1.3em;height:1.3em;font-size:min(110px,22vw,12vh);border-radius:50%;position:relative}'+
 '#la2ph .phi::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:6px solid currentColor;opacity:0;animation:phring 1.4s ease-out infinite}'+
 '#la2ph b{font-size:min(65px,13vw,7.6vh)}#la2ph small{font-size:20px;font-weight:700;opacity:.9}'+
 'body.ph-listen #la2ph{color:#1d5fd0;background:#e3efff;border:4px solid #8db8f5}body.ph-listen #la2ph .phi{background:#bcd8ff;animation:phear 1s ease-in-out infinite}'+
 'body.ph-speak #la2ph{color:#1b7a43;background:#e4f7ea;border:4px solid #6fcf97}body.ph-speak #la2ph .phi{background:#b8ecc9;animation:phmic 1.2s ease-in-out infinite}'+
 '@keyframes phring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.35);opacity:0}}'+
 '@keyframes phear{0%,100%{transform:rotate(-12deg) scale(1)}50%{transform:rotate(12deg) scale(1.15)}}'+
 '@keyframes phmic{0%,100%{transform:scale(1);filter:drop-shadow(0 0 0 #27ae60)}50%{transform:scale(1.18);filter:drop-shadow(0 0 10px #27ae60)}}'+
 /* 聽的時候：聲波和「先聽一聽」小字收起來，題目區淡藍底 */
 'body.ph-listen #micbox .wv,body.ph-listen #micbox #wst{display:none!important}'+
 'body.ph-listen #mid{background:#eef5ff;transition:background .3s}body.ph-speak #mid{transition:background .3s}'+
 /* 念到的圖卡／車廂發亮，其他變暗 */
 'body.ph-listen.ph-some .ph-u{opacity:.35;filter:grayscale(.6);transition:opacity .15s,filter .15s,transform .15s}'+
 /* v23.19.0：往上浮（不往右擋到下一張）；火車車廂本來就用 translateX(-50%) 置中，要保留 */
 'body.ph-listen .ph-u.ph-on{opacity:1;filter:none;transform:translateY(-12%) scale(1.05);box-shadow:0 0 0 6px #ffd54a,0 0 24px 6px #ffd54acc!important;z-index:2}'+
 /* 只有一張圖：圖片和題目字一起發亮 */
 'body.ph-listen.ph-one #mid #pic{box-shadow:0 0 0 6px #ffd54a,0 0 26px 8px #ffd54acc;transition:box-shadow .2s}'+
 'body.ph-listen #mid .spq,body.ph-listen #mid>#word{color:#e08a00;text-shadow:0 0 12px #ffd54a}'+
 'body.ph-listen .sxc.ph-u.ph-on{transform:translateX(-50%) translateY(-18%) scale(1.05)}'+
 /* 筆電這類比較矮的畫面（高度 700 以下）：圖示在左、字在右，放大約 1.5 倍，避免圖片被擠掉、要捲動 */
 '@media (max-height:700px) and (min-height:521px){#la2ph{display:grid;grid-template-columns:auto auto;column-gap:10px;padding:4px 14px}#la2ph .phi{font-size:54px;grid-row:1/3}#la2ph b{font-size:40px;align-self:end}#la2ph small{font-size:14px;align-self:start}}'+
 '@media (max-height:520px){#la2ph{font-size:29px;padding:4px 12px;gap:2px;margin-bottom:2px;border-radius:18px}#la2ph b{font-size:29px}#la2ph .phi{font-size:47px}#la2ph small{font-size:12px}}';
 document.head.appendChild(st)})();
}
