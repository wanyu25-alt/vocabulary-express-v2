/* 詞彙特快車｜適性練習（教師 2026-12-11）
   依學生的作答表現，動態調整「下一題」詞語的難度（容易／中等／較難）。
   一、開關：練習設定頁（教材範圍、題數下面）「適性練習」，每位學生各自記住（LA2.mem().adapt），預設關閉。
       關閉時完全走原本的出題流程。開啟後沿用同樣的教材範圍、分類、題型、題數，只改「下一題出哪個詞」。
   二、詞彙難度：教材庫原本沒有逐詞難度資料（Level 01～20 是主題編排，不拿來推定難度）。
       由教師在「🧱 學習架構 → 🎚 詞彙難度」標記，存在 S.wdiff（以詞彙 ID 記錄）。未標記的詞照常出題，紀錄寫「未標記」。
   三、規則：每輪從「最接近中等」的可用難度開始；同一題型連續 3 題第一次就獨立答對 → 下一題提高一級；
       連續 2 題第一次明確答錯 → 下一題降低一級；達到門檻後重新計數；已到最高、最低就維持。
       每題只判定一次：第一次答錯、後來答對，仍算答錯。答題前用了提示、跳題、語音沒有辨識出來或無法確認：中斷連續計數，不算答錯。
       重複練習的題（依秒數重複出題）不列入判定。
       選詞：先選這一輪還沒出過、符合目標難度的詞；用完了就選最接近的難度；再沒有才用未標記的詞；都沒有就照原本的題目。
   四、題型分開計算：綜合題（先選圖再說）的「選圖」和「說」各自有自己的難度與連續紀錄；那一組詞用兩者中較低的難度。
       語言理解站、語句表達站、短語組合站的題目是句子和短語，不是單一詞語，不套用（它們的難度由學習層級決定）。
   五、學生畫面不顯示難度或「降級」；星星、提示、獎勵照原本運作。
   紀錄：每題 ext.adapt＝{type 題型, word 詞語, diff 實際難度（0＝未標記）, target 目標難度, first 首次結果, why 原因, hint 有沒有提示, adj 調整, adjWhy 調整原因, lv 調整後難度}。
         舊紀錄沒有這個欄位，照常讀取。 */
if(LA2.on){
const AD={};window.LA2AD=AD;
AD.N={0:'未標記',1:'容易',2:'中等',3:'較難'};
AD.ACTS=['pick','readPic','picText','typePic','typeListen','typeWord','qaPick','match','name','qaSay','pickSay'];
/* ---------- 詞彙難度（教師標記）---------- */
AD.of=c=>{try{const v=c&&S.wdiff&&S.wdiff[c.id];return v===1||v===2||v===3?v:0}catch(e){return 0}};
AD.setD=(id,v)=>{S.wdiff=S.wdiff||{};v=+v;if(v>=1&&v<=3)S.wdiff[id]=v;else delete S.wdiff[id];save()};
AD.count=()=>{const w=S.wdiff||{};return Object.keys(w).filter(id=>byId(id)&&AD.of(byId(id))).length};
/* ---------- 開關 ---------- */
AD.want=()=>{try{return !!LA2.mem().adapt}catch(e){return false}};
AD.fits=l=>!!(l&&AD.ACTS.includes(l.act));
AD.set=v=>{LA2.mem().adapt=!!v;save();home()};
AD.run=()=>{try{const L=LA2.cur();return !!(G&&G.on&&L&&G.ad&&G.ad.on)}catch(e){return false}};
{const _s=LA2.setupHtml;LA2.setupHtml=function(){let h=_s.apply(this,arguments);try{const l=LA2.lv(LA2.st(LA2.v.sid),LA2.v.lv);if(AD.fits(l)){const on=AD.want();
 const box=`<h3>適性練習</h3><div class="fseg" id="la2ad"><button class="fn ${on?'':'on'}" onclick="LA2AD.set(0)" aria-pressed="${!on}">關閉</button><button class="fn ${on?'on':''}" onclick="LA2AD.set(1)" aria-pressed="${on}">開啟</button></div><p class="fdesc"><small>開啟後，會依照作答情形調整下一題詞語的難易。</small></p>`;
 h=h.replace('<div id="fl_sum">',box+'<div id="fl_sum">')}}catch(e){console.warn('LA2 adapt setup',e)}return h}}
/* ---------- 一輪開始：候選詞、各題型的狀態 ---------- */
AD.key=it=>{const L=LA2.cur();return L.sid+'.'+L.lv+(it&&it._step?':'+it._step:'')};
AD.kname=k=>{const [a,b]=k.split(':'),[sid,lv]=a.split('.'),s=LA2.st(sid),l=LA2.lv(s,+lv);return(s?s.n.replace(/^\d｜/,''):sid)+' '+LA2.stars(+lv)+(l?' '+l.n:'')+(b?'（'+(b==='pick'?'選圖':b==='speak'?'說出來':b)+'）':'')};
AD.cands=()=>{const cfg=FL.run&&FL.run.cfg,f=cfg&&cfg.la2f,base=LA2.pool();let r;
 if(f)r=base.filter(f);else{const q=PH.qq;PH.qq=null;try{r=PH.cards(base)}finally{PH.qq=q}}
 const m=new Map();(r||[]).forEach(c=>{if(c&&c.id&&!m.has(c.id)&&!(window.LA2H&&LA2H(c)))m.set(c.id,c)});(G.q||[]).forEach(c=>{if(c&&c.id&&!m.has(c.id)){const o=byId(c.id);if(o)m.set(o.id,o)}});return[...m.values()]};
AD.init=()=>{const L=LA2.cur();if(!L||!AD.want()||!AD.fits(LA2.curLv()))return;const cs=AD.cands();G.ad={on:1,cs,used:new Set(),st:{}};
 /* 最接近中等的可用難度 */
 const has=new Set(cs.map(AD.of).filter(Boolean));G.ad.start=has.has(2)?2:has.has(1)?1:has.has(3)?3:2};
AD.st=k=>G.ad.st[k]||(G.ad.st[k]={lv:G.ad.start,ok:0,bad:0});
/* 選詞：還沒出過＋目標難度 → 最接近的難度（一樣近先選容易的）→ 未標記 */
AD.choose=t=>{const free=G.ad.cs.filter(c=>!G.ad.used.has(c.id));if(!free.length)return null;
 for(const d of[t,t-1,t+1,t-2,t+2]){if(d<1||d>3)continue;const a=free.filter(c=>AD.of(c)===d);if(a.length)return a[Math.random()*a.length|0]}
 const u=free.filter(c=>!AD.of(c));return u.length?u[Math.random()*u.length|0]:null};
AD.keep=['_step','_sub','_qa','_fw','_la2'];
AD.wrap=(c,x)=>{const y={...c};AD.keep.forEach(k=>{if(x[k]!==undefined)y[k]=x[k]});return y};
AD.before=()=>{if(!G||!G.on||!LA2.cur())return;if(!G.ad&&G.i===0&&!G.adTried){G.adTried=1;AD.init()}if(!AD.run())return;
 const i=G.i,cur=G.q[i];if(!cur||cur._rt||cur._ad)return;
 /* 先選圖再說：第二步跟著第一步 */
 const u=cur._la2;if(u&&u.of===2&&u.step===2)return;
 const pair=u&&u.of===2&&u.step===1?G.q[i+1]:null,pairOk=pair&&pair.id===cur.id&&pair._la2&&pair._la2.step===2;
 const k1=AD.key(cur),k2=pairOk?AD.key(pair):null,t=Math.min(AD.st(k1).lv,k2?AD.st(k2).lv:9);
 const c=AD.choose(t);if(!c){G.ad.used.add(cur.id);cur._ad={t,d:AD.of(cur),keep:1};return}
 G.ad.used.add(c.id);const tag={t,d:AD.of(c)};
 G.q[i]=Object.assign(AD.wrap(c,cur),{_ad:tag});if(pairOk)G.q[i+1]=Object.assign(AD.wrap(c,pair),{_ad:tag})};
{const _a=ask;ask=function(){try{AD.before()}catch(e){console.warn('LA2 adapt',e)}return _a.apply(this,arguments)}}
/* 打注音：記下第一次打錯的時間（判斷「先錯」還是「先用提示」） */
{const _k=kPress;kPress=function(a){const n=G&&G.tries;const r=_k.apply(this,arguments);try{if(AD.run()&&G.tries>n&&RE.cur&&G.adW==null)G.adW=Date.now()-RE.cur.t0}catch(e){}return r}}
{const _a=ask;ask=function(){try{if(G)G.adW=null}catch(e){}return _a.apply(this,arguments)}}
/* ---------- 每題判定：ok 首次獨立答對／bad 首次明確答錯／none 中斷（不算錯）---------- */
AD.judge=(r0,rec,pk)=>{const out=rec.outcome,H=(rec.hints||[]).map(h=>+h.at||0),hAt=H.length?Math.min(...H):Infinity,auto=r0&&r0.autoHelp?r0.autoHelp.at:Infinity,help=Math.min(hAt,auto);
 const sk=out==='skipped'?{res:'none',why:'跳題'}:out==='tech_error'?{res:'none',why:'技術問題'}:null;
 const adult=!!(G.used&&G.used.adult),m=r0?r0.mode:S.set.mode;
 if(m==='pick'){const ch=(pk&&pk.ch)||[],f=ch[0];if(!f)return sk||{res:'none',why:'沒有作答'};const at=+f.at||0;
  if(help<=at||adult&&!f.ok)return{res:'none',why:'先用了提示'};return f.ok?{res:'ok',why:'第一次就答對'}:{res:'bad',why:'第一次答錯'}}
 if(['key','listen','spell'].includes(m)){const w=G.adW;if(w!=null&&w<help)return{res:'bad',why:'第一次打錯'};if(sk)return sk;if(help<Infinity||adult)return{res:'none',why:'先用了提示'};
  return out==='correct'&&!(rec.tries>0)?{res:'ok',why:'第一次就打對'}:{res:'none',why:'沒有完成'}}
 if(m==='speak'){const man=(r0&&r0.man||[]).filter(x=>x.choice!=='tech'),A=(r0&&r0.asr)||[],ma=man[0],okA=A.find(a=>a.matched);
  if(ma&&(ma.at||0)<help&&(ma.choice==='correct'||ma.choice==='ind'))return{res:'ok',why:'大人確認：正確說出'};
  if(ma&&(ma.at||0)<help&&ma.choice==='wrong')return{res:'bad',why:'大人確認：尚未正確說出'};
  if(ma&&(ma.at||0)<help)return{res:'none',why:'大人確認：'+(FL.CFN&&FL.CFN[ma.choice]||ma.choice)};
  if(sk)return sk;
  if(A[0]&&A[0].matched&&(A[0].at||0)<help&&!adult)return{res:'ok',why:'第一次說對'};
  if(okA&&(okA.at||0)>=help||help<Infinity&&!A.length)return{res:'none',why:'先用了提示'};
  return{res:'none',why:A.length?'語音沒有確認（不算錯）':'沒有辨識到聲音（不算錯）'}}
 return sk||{res:'none',why:'無法判定'}};
AD.after=(r0,rec,it,pk)=>{const tag=it._ad;if(!tag)return;const k=AD.key(it),st=AD.st(k),j=AD.judge(r0,rec,pk);let adj=null,adjWhy='';
 if(j.res==='ok'){st.ok++;st.bad=0;if(st.ok>=3){st.ok=0;if(st.lv<3){st.lv++;adj='up';adjWhy='連續 3 題第一次就獨立答對，下一題提高一級'}else adjWhy='連續 3 題第一次就獨立答對；已經是最難，維持'}}
 else if(j.res==='bad'){st.bad++;st.ok=0;if(st.bad>=2){st.bad=0;if(st.lv>1){st.lv--;adj='down';adjWhy='連續 2 題第一次答錯，下一題降低一級'}else adjWhy='連續 2 題第一次答錯；已經是最容易，維持'}}
 else{st.ok=0;st.bad=0;adjWhy='中斷連續計數（'+j.why+'）'}
 rec.ext=rec.ext||{};rec.ext.adapt={v:1,type:k,typeN:AD.kname(k),word:it.text,itemId:it.id,diff:tag.d||0,diffN:AD.N[tag.d||0],target:tag.t,keep:tag.keep?1:undefined,
  first:j.res,why:j.why,hint:!!((rec.hints||[]).length||(r0&&r0.autoHelp)||(G.used&&G.used.adult)),adj,adjWhy,lv:st.lv,streak:{ok:st.ok,bad:st.bad}}};
/* 這個包裝要在所有 RE.close 包裝的最外層，紀錄的其他欄位都已經寫好 */
{const _c=RE.close;RE.close=function(){const r0=RE.cur,it=G&&G.cur,pk=G&&G.pk,run=AD.run(),rec=_c.apply(this,arguments);try{if(rec&&run&&it&&!it._rt)AD.after(r0,rec,it,pk);else if(rec&&run&&it&&it._rt){rec.ext=rec.ext||{};rec.ext.adapt={v:1,type:AD.key(it),word:it.text,diff:AD.of(it),first:'none',why:'重複練習，不列入難度判定',adj:null}}}catch(e){console.warn('LA2 adapt rec',e)}return rec}}
/* 中斷接續：接回來時重新開始計算（從最接近中等開始） */

/* ==================== 教師端：詞彙難度標記、適性練習紀錄 ==================== */
AD.cat=null;
/* 分類（不含 Level 編排）：以分類 ID 為準，沒有分類的詞放在「未分類」 */
AD.catOf=c=>{for(const id of(c.cats||[])){if(/-LV\d/.test(id))continue;const k=(S.cats||[]).find(x=>x.id===id);if(k)return k.id}return'_none'};
AD.catName=id=>id==='_none'?'未分類':(((S.cats||[]).find(x=>x.id===id)||{}).name||id);
AD.cats=()=>{const m=new Map();S.cards.forEach(c=>{if(c.part)return;const k=AD.catOf(c);m.set(k,(m.get(k)||0)+1)});return[...m.entries()].sort((a,b)=>{const o=x=>(((S.cats||[]).find(y=>y.id===x)||{}).sort)||999;return o(a[0])-o(b[0])})};
AD.inCat=k=>S.cards.filter(c=>!c.part&&AD.catOf(c)===k);
AD.setCat=k=>{AD.cat=k;try{const y=scrollY;tch();scrollTo(0,y)}catch(e){}};
AD.mark=(id,v)=>{AD.setD(id,v);const row=document.querySelector(`#la2dl [data-id="${id}"]`);if(row)row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(+v||0)));const n=$('#la2dn');if(n)n.textContent=AD.count()};
AD.markAll=v=>{const k=AD.cat;if(!k)return;if(!confirm(`把「${AD.catName(k)}」這一類全部設為「${AD.N[v]}」？（已經標記的也會改掉）`))return;S.wdiff=S.wdiff||{};AD.inCat(k).forEach(c=>{if(v)S.wdiff[c.id]=v;else delete S.wdiff[c.id]});save();AD.setCat(k)};
AD.dHtml=()=>{const cs=AD.cats(),k=AD.cat&&cs.some(x=>x[0]===AD.cat)?AD.cat:null,L=k?AD.inCat(k):[];
 return `<div class="panel" id="la2dd"><h3>🎚 詞彙難度（適性練習用）</h3><p>已經標記：<b id="la2dn">${AD.count()}</b> 個詞　／　全部 ${S.cards.filter(c=>!c.part).length} 個。<small>教材庫原本沒有逐詞難度資料；Level 01～20 是主題編排，不代表難易。沒有標記的詞照常出題。</small></p>
 <p>選一個分類：<select onchange="LA2AD.setCat(this.value)" aria-label="分類"><option value="">（請選擇）</option>${cs.map(([n,c])=>`<option value="${esc(n)}" ${n===k?'selected':''}>${esc(AD.catName(n))}（${c}）</option>`).join('')}</select></p>
 ${k?`<p><small>整類一次設定：</small>${[1,2,3,0].map(v=>`<button class="btn alt sm" onclick="LA2AD.markAll(${v})">全部${v?'設為「'+AD.N[v]+'」':'清除'}</button>`).join(' ')}</p>
 <div id="la2dl">${L.map(c=>{const d=AD.of(c);return `<div class="dr" data-id="${c.id}"><b>${esc(c.text)}</b>${[1,2,3,0].map(v=>`<button class="dv${d===v?' on':''}" data-v="${v}" onclick="LA2AD.mark('${c.id}',${v})">${v?AD.N[v]:'未標記'}</button>`).join('')}</div>`}).join('')}</div>`:''}</div>`};
AD.rHtml=()=>{let R=[];try{const id=LRN.id();R=(S.recs||[]).filter(r=>r&&r.ext&&r.ext.adapt&&r.learnerId===id).slice(-60).reverse()}catch(e){}
 const F={ok:'✅ 第一次就對',bad:'✘ 第一次錯',none:'— 不列入'};
 return `<div class="panel" id="la2ar"><h3>📈 適性練習紀錄（${esc(window.LA2LK?LA2LK.who():'目前學生')}，最近 60 題）</h3>${R.length?`<div style="overflow-x:auto"><table class="lat" style="width:100%"><tr><th>時間</th><th>題型</th><th>詞語</th><th>實際難度</th><th>目標</th><th>首次作答</th><th>提示</th><th>難度調整</th></tr>${R.map(r=>{const a=r.ext.adapt,d=new Date(r.ts);
  return `<tr><td><small>${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</small></td><td><small>${esc(a.typeN||a.type||'')}</small></td><td>${esc(a.word||'')}</td><td>${esc(AD.N[a.diff||0])}</td><td>${a.target?esc(AD.N[a.target]):'—'}</td><td>${F[a.first]||'—'}<br><small>${esc(a.why||'')}</small></td><td>${a.hint?'有':'—'}</td><td>${a.adj==='up'?'⬆ ':a.adj==='down'?'⬇ ':''}<small>${esc(a.adjWhy||'')}</small></td></tr>`}).join('')}</table></div>`:'<p><small>這位學生還沒有開啟「適性練習」的作答紀錄。</small></p>'}</div>`};
{const _t=LA2.tHtml;LA2.tHtml=function(){const h=_t.apply(this,arguments);let a='';try{a=AD.dHtml()+AD.rHtml()}catch(e){console.warn('LA2 adapt teacher',e)}return h+a}}
{const st=document.createElement('style');st.textContent=`
#la2dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:6px}
#la2dl .dr{display:flex;align-items:center;gap:6px;padding:4px 8px;border:2px solid #e3e8ef;border-radius:10px;background:#fff}#la2dl .dr b{min-width:5.5em;font-size:18px}
#la2dl .dv{padding:4px 8px;border:2px solid #d7dbe0;border-radius:8px;background:#f6f7f9;font:inherit;font-size:14px;cursor:pointer}
#la2dl .dv.on{border-color:#2f6fe4;background:#2f6fe4;color:#fff}`;document.head.appendChild(st)}
}
