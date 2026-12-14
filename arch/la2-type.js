/* 詞彙特快車｜注音打字站 ★★ 聽音打字（教師 2026-12-01 決定）
   畫面：國字放大、圖片縮小（v23.19.0 教師要求圖片放大為原本 1.75 倍）、不顯示注音；打對的注音才出現在格子裡。
   聲音：先念詞，再一次念一個要打的音；安靜 params.typeRepeat 毫秒沒有打字就再念同一個音，不限次數，直到打出來。
   打對：念出打的那個音（打完一個字就念那個字），接著念下一個要打的音。逐音引導沿用 ZG／P40。 */
if(LA2.on){
const T2={q:0};window.LA2T2=T2;
T2.on=()=>!!(G&&G.on&&FL.run&&FL.run.cfg&&FL.run.cfg.la2snd&&typed());
LA2.ACT.typeListen=(s,l)=>({...P40.cfg(3,l.n),la2snd:1,ok:()=>LA2.cnt(c=>c.zy&&c.img,'有圖片和注音的詞彙'),la2f:c=>c.zy&&c.img});
/* 舊版中斷的 ★★ 練習（聽寫模式）接續時改用新的畫面 */
{const _g=UI.rsGet;UI.rsGet=function(){const r=_g.apply(this,arguments);if(r&&r.la2&&r.la2.sid==='A03'&&r.la2.lv===2&&r.set)r.set.mode='spell';return r}}
/* ---------- 畫面 ---------- */
{const _s=showK;showK=function(){const r=_s.apply(this,arguments);try{const m=$('#mid'),on=T2.on();m.classList.toggle('la2t2',on);if(on){const p=$('#pic'),rep=$('#rep'),h=$('#hint'),d=document.createElement('div');d.id='la2tt';if(p){p.id='la2tp';d.append(p)}if(rep)d.append(rep);m.prepend(d);if(h)d.after(h);m.style.setProperty('--la2n',[...G.cur.text].length)}}catch(e){console.warn('LA2 type',e)}return r}}
{const _q=showQ;showQ=function(){const r=_q.apply(this,arguments);if(!T2.on())$('#mid').classList.remove('la2t2');return r}}
{const _h=home;home=function(){const m=$('#mid');if(m)m.classList.remove('la2t2');return _h.apply(this,arguments)}}
/* 國字：放得下的範圍內取最大 */
{const _r=P46.run;P46.run=function(){const m=$('#mid');if(T2.on()&&m&&m.clientHeight){[...m.children].forEach(e=>{e.style.zoom=''});const n=[...G.cur.text].length,over=()=>m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1;
 let s=Math.floor(Math.min(230,(m.clientWidth-28)/n));for(m.style.setProperty('--la2z',s+'px');over()&&s>40;m.style.setProperty('--la2z',s+'px'))s-=4}return _r.apply(this,arguments)}}
{const _t=V2.tasks;V2.tasks=function(){return T2.on()?[['listen','👂 聽'],['type','⌨ 打']]:_t.apply(this,arguments)}}
/* ---------- 聲音 ---------- */
{const _p=ZG.prompt;ZG.prompt=function(why){if(T2.on()&&why==='next'&&ZG.on()&&K.ci<K.seq.length){const a=[];
 if(K.si===0&&K.ci>0)a.push(ZG.charPlan(K.ci-1));else if(!KV.on()&&K.si>0&&isSym(K.seq[K.ci][K.si-1]))a.push(ZG.symItem(K.seq[K.ci][K.si-1]));
 ZG.play([...a,ZG.curItem()],why);return}return _p.apply(this,arguments)}}
/* 重播：自己計時，任何聲音播放中、暫停、開著視窗都重新計算；不會因為別的聲音插進來而停掉 */
{const _i=ZG.idleMs;ZG.idleMs=()=>T2.on()?0:_i()}
T2.tick=()=>{try{if(!T2.on()||!ZG.on()||G.lock||G.paused||G.zgFin||K.ci>=K.seq.length||ZQ.busy||KV.cur||AM.cur||SP.speaking||ZG.pend||document.hidden||document.querySelector('.ov')){T2.q=Date.now();return}
 if(Date.now()-T2.q>=(+((LA2.curLv()||{p:{}}).p.rep)||LA2.C.params.typeRepeat)){T2.q=Date.now();ZG.prompt('idle')}}catch(e){console.warn('LA2 tick',e)}};
setInterval(T2.tick,200);
{const _k=kPress;kPress=function(){T2.q=Date.now();return _k.apply(this,arguments)}}
{const _b=kBack;kBack=function(){T2.q=Date.now();return _b.apply(this,arguments)}}
/* 這個層級一直有聲音提醒，不再插入 15 秒的「加油」，避免蓋住要聽的音 */
{const _n=pushNudge;pushNudge=function(){if(T2.on())return;return _n.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`
#mid.la2t2{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.la2t2 #la2tt{display:flex;align-items:center;justify-content:center;gap:12px}
.la2t2 #la2tp{height:clamp(91px,15.75vh,147px);aspect-ratio:4/3;object-fit:contain;background:#fff;border-radius:12px;border:3px solid #fff;box-shadow:0 2px 8px #0003}
.la2t2 #hint .hz{font-size:var(--la2z,120px);line-height:1.12;font-weight:700;white-space:nowrap}
.la2t2 #rep{font-size:18px;padding:4px 14px;min-height:40px;margin:0}
.la2t2 #ans-col{max-width:100%}.la2t2 #word.ans{flex-wrap:wrap;justify-content:center;max-width:100%;gap:6px clamp(8px,1.6vw,22px)}
.la2t2 .dm,.la2t2 .gl{display:none}`;document.head.appendChild(st)}
}

/* ==================== 注音打字站 ★★★ 看字打字（教師 2026-12-11）====================
   開始時念出詞語。5 秒沒有按任何鍵，念「詞語，再一個一個念注音」（例：釋迦 → 釋迦、ㄕ、釋、ㄐ、ㄧ、ㄚ、迦），一次念完；
   之後每 5 秒沒有按鍵就再念一樣的內容（params.typeWordIdle）。聲調沒有單獨的錄音，用那個字的讀音帶出聲調（和逐音引導相同）。
   有任何聲音在播、暫停、開著視窗時不計時。自動念出注音等於看到答案：這一題記為「有協助」（ext.la2.autoZy，不算獨立完成），不扣星星。 */
if(LA2.on){
const T3={q:0,k:'',n:0,said:0};window.LA2T3=T3;
T3.on=()=>{try{return !!(G&&G.on&&typed()&&LA2.view()==='word'&&K&&K.seq&&K.seq.length&&G.cur)}catch(e){return false}};
T3.MS=()=>+((LA2.curLv()||{p:{}}).p.idle)||LA2.C.params.typeWordIdle||5000;   /* 適性練習會換成 3／8 秒 */
T3.spell=()=>{const c=G.cur,a=[PH.word(c)];K.seq.forEach((t,ci)=>{t.filter(x=>isSym(x)).forEach(y=>a.push(ZG.symItem(y)));a.push(ZG.charPlan(ci))});return a};
T3.busy=()=>G.lock||G.paused||ZQ.busy||(typeof KV!=='undefined'&&KV.cur)||AM.cur||SP.speaking||document.hidden||!!document.querySelector('.ov');
T3.tick=()=>{try{if(!T3.on())return;const k=G.rid+':'+G.i;if(T3.k!==k){T3.k=k;T3.n=0;T3.said=0;T3.q=Date.now()}
 if(K.ci>=K.seq.length||T3.busy()){T3.q=Date.now();return}
 if(!T3.said){T3.said=1;T3.q=Date.now();ZQ.play([PH.word(G.cur)]);return}
 if(Date.now()-T3.q>=T3.MS()){T3.q=Date.now();T3.n++;try{if(RE.cur){RE.cur.autoHelp=RE.cur.autoHelp||{n:0,at:Date.now()-RE.cur.t0};RE.cur.autoHelp.n++}}catch(e){}ZQ.play(T3.spell())}}catch(e){console.warn('LA2 T3',e)}};
setInterval(T3.tick,200);
{const _k=kPress;kPress=function(){T3.q=Date.now();return _k.apply(this,arguments)}}
{const _b=kBack;kBack=function(){T3.q=Date.now();return _b.apply(this,arguments)}}
{const _n=pushNudge;pushNudge=function(){if(T3.on())return;return _n.apply(this,arguments)}}
{const _c=RE.close;RE.close=function(){const r0=RE.cur,rec=_c.apply(this,arguments);try{const a=r0&&r0.autoHelp;if(rec&&a&&a.n){rec.ext=rec.ext||{};if(rec.ext.la2)rec.ext.la2.autoZy=a.n;rec.ext.autoHelp={n:a.n,at:a.at,what:'念出詞語和注音'};rec.independent=false}}catch(e){}return rec}}
}
