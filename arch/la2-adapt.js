/* 詞彙特快車｜適性練習（教師 2026-12-11 第二版）
   一、不換詞：詞語照原本的方式出（老師選的範圍、系統推薦的順序）。變的是「題目本身」：
       每個學習層級有三段——容易／中等（＝原本的設定）／較難，設定在 learning-architecture-v2.js 各層級的 ad
       （例：選項變多、干擾圖變同類、選錯不自動給線索、注音或提示晚一點念；操作方式不變）。
       出題時把這一段的設定蓋在 p 上（包裝 LA2.curLv）；口語秒數 sw／step、綜合題選圖 pkN／pkDist 同步到這一題的練習設定（FLR.ps）。
   二、開關：教師端「🧱 學習架構」勾選表的「適性練習」欄，每位學生、每一站各自打勾（LA2.mem().adOn），預設不勾＝完全照原本。
   三、判斷（穩定版）：學生每題都會試到對，所以看「第一次有沒有對＋作答秒數」。秒數從題目念完開始算（題目還在念就按＝0 秒）。
       表現好：第一次就對、5 秒內（讀字題 7 秒、聽問句 6 秒、4 個選項再加 1 秒；見 AD.lim）、沒有按提示。打注音：沒有打錯、沒有自動念注音、平均每個注音 2.5 秒內。連連看：沒有連錯、平均每組 5 秒內。
       吃力：第一次選錯／打錯／連錯、大人按「尚未正確說出」、有按提示（打注音：已經自動念注音）、超過 10 秒（打注音：平均每個注音超過 5 秒；連連看：平均每組超過 10 秒）。
       5～10 秒答對：不升不降，連續計數重新開始；跳題也一樣。
       語音沒有辨識出來、無法確認、技術問題：不列入，也不中斷連續計數。口語題自動給的注音提示不算「按提示」，只反映在秒數上。
   四、每一輪練習都先從「容易」開始（教師 2026-12-14）。容易連續 2 題表現好 → 中等；中等連續 3 題表現好 → 較難；
       連續 2 題吃力 → 下一題簡單一級；最難、最容易就維持。
       選圖和說話分開算（綜合題、選擇後表達各有兩段）。這一輪的段別記在 G.ad.lv；LA2.mem().adlv 只記「上次停在哪一段」，不再決定起點。
   五、學生畫面看不到任何難度文字。紀錄 ext.adapt＝{v:2,type,typeN,word,itemId,tier,tierN,ms,first,why,adj,adjWhy,lv,streak}；舊紀錄照常讀取。
   v23.11.0 的「詞彙難度標記」（S.wdiff）不再使用，資料保留不刪。 */
if(LA2.on){
const AD={};window.LA2AD=AD;
AD.N={1:'容易',2:'中等',3:'較難'};
AD.GOOD=5000;AD.SLOW=10000;AD.ZG=2500;AD.ZS=5000;
/* ---------- 開關與目前狀態 ---------- */
AD.want=sid=>{try{const a=LA2.mem().adOn;return Array.isArray(a)&&a.includes(sid)}catch(e){return false}};
AD._lv=LA2.curLv;
AD.act=()=>{try{const L=LA2.cur();if(!(G&&G.on&&L&&AD.want(L.sid)))return false;const l=AD._lv();return !!(l&&l.ad)}catch(e){return false}};
AD.item=()=>(G&&G.q&&G.q[G.i])||G.cur;
AD.key=it=>{const L=LA2.cur();return L.sid+'.'+L.lv+(it&&it._step?':'+it._step:'')};
AD.kname=k=>{const [a,b]=k.split(':'),[sid,lv]=a.split('.'),s=LA2.st(sid),l=LA2.lv(s,+lv);return(s?s.n.replace(/^\d｜/,''):sid)+' '+LA2.stars(+lv)+(l?' '+l.n:'')+(b?'（'+(b==='pick'?'選圖':b==='speak'?'說出來':b)+'）':'')};
AD.mem=()=>{const x=LA2.mem();x.adlv=x.adlv||{};return x.adlv};
/* 這一輪的段別（教師 2026-12-14：每一輪都先從容易開始）：記在 G.ad.lv，換一輪就重來；adlv 只留「上次停在哪一段」，不再決定起點 */
AD.rd=()=>{if(!G)return null;if(!G.ad||G.ad.rid!==G.rid)G.ad={rid:G.rid,st:{},lv:{...(window.__adT0||{})}};G.ad.lv=G.ad.lv||{};return G.ad};
AD.tier=k=>{try{const g=G&&G.ad;if(g&&g.rid===G.rid&&g.lv){const v=g.lv[k];if(v===1||v===2||v===3)return v}const t=window.__adT0&&window.__adT0[k];if(t===1||t===2||t===3)return t}catch(e){}return 1};
AD.set=(k,t)=>{const g=AD.rd();if(g)g.lv[k]=t;try{AD.mem()[k]=t}catch(e){}};
/* 這一題的設定：中等＝原本的 p；容易／較難蓋上 ad[段] */
{const _l=LA2.curLv;LA2.curLv=function(){const l=_l.apply(this,arguments);try{if(l&&l.ad&&AD.act()){const o=l.ad[AD.tier(AD.key(AD.item()))];if(o)return{...l,p:{...l.p,...o}}}}catch(e){}return l}}
AD.PS=['pkN','pkDist','sw','step','auto'];
AD.sync=()=>{if(!AD.act()){if(FLR&&FLR.adPs0){FLR.ps=FLR.adPs0;FLR.adPs0=null}return}
 AD.rd();
 const l=AD._lv(),k=AD.key(AD.item()),o=l.ad[AD.tier(k)]||{};
 if(FLR){if(!FLR.adPs0)FLR.adPs0={...(FLR.ps||{})};const ps={...FLR.adPs0};AD.PS.forEach(x=>{if(o[x]!==undefined)ps[x]=o[x]});FLR.ps=ps}
 G.adB=Date.now();G.adBz=0;G.adF=null;G.adK=null;G.adW=null};
/* 這個包裝在所有 ask 包裝的最外層（最先執行），系統準備這一題（PH.pre）之前就換好設定 */
{const _a=ask;ask=function(){try{AD.sync()}catch(e){console.warn('LA2 adapt sync',e)}return _a.apply(this,arguments)}}
/* 計時起點：換題後 1.5 秒內開始播的第一段聲音（題目、詞語）播完的時間；沒有聲音就從換題算 */
{const _z=ZQ.play;ZQ.play=function(items,o){o=o||{};try{if(G&&G.on&&G.ad&&!G.adBz&&Date.now()-G.adB<1500&&AD.act()){G.adBz=1;const q=G.rid+':'+G.i,e=o.end;o={...o,end:x=>{try{if(G.rid+':'+G.i===q&&!G.adF&&!G.adK)G.adB=Date.now()}catch(y){}e&&e(x)}}}}catch(x){}return _z.call(this,items,o)}}
/* 第一次作答：選圖（題目還在念就按＝0 秒）、打字（第一次按鍵、第一次打錯） */
{const _c=PICK.choose;PICK.choose=function(){try{if(G&&G.ad&&!G.adF&&AD.act())G.adF={at:Date.now(),busy:!!ZQ.busy}}catch(e){}return _c.apply(this,arguments)}}
{const _k=kPress;kPress=function(a){const n=G&&G.tries;try{if(G&&G.ad&&!G.adK)G.adK=Date.now()}catch(e){}const r=_k.apply(this,arguments);try{if(G&&G.ad&&G.tries>n&&G.adW==null)G.adW=Date.now()}catch(e){}return r}}
/* ---------- 每題判定：good 表現好／hard 吃力／mid 不升不降（重新計數）／skip 不列入（不中斷） ---------- */
AD.nz=c=>Math.max(1,[...((c&&c.zy)||'')].filter(ch=>/[ㄅ-ㄩˊˇˋ˙]/.test(ch)).length);
AD.byMs=(ms,g,s,what)=>ms<=g?{res:'good',why:what+'，'+AD.sec(ms)}:ms>s?{res:'hard',why:'超過 '+s/1000+' 秒（'+AD.sec(ms)+'）'}:{res:'mid',why:'答對，但比較慢（'+AD.sec(ms)+'）'};
/* 快／慢的秒數依題型（教師 2026-12-12 確認，適性練習檢查第 4～7 項）：
   要先讀字（文字辨認、看圖選字）7／14 秒；聽問句（語意選擇、選擇後表達的選圖）6／12 秒；其他選圖 5／10 秒；
   4 個選項時快、慢各多 1 秒。詞彙提取站 ★★ 自主說詞：等到自動念首音（這一段的 sw 秒）才說出來才算慢。 */
AD.lim=(m,pk)=>{let g=AD.GOOD,s=AD.SLOW;try{const l=LA2.curLv()||{p:{}},a=l.act,p=l.p||{};
  if(m==='pick'){if(a==='readPic'||a==='picText'){g=7000;s=14000}else if(a==='qaPick'||(a==='pickSay'&&p.qa)){g=6000;s=12000}
   if(pk&&pk.opts&&pk.opts.length>=4){g+=1000;s+=1000}}
  else if(m==='speak'&&p.noTurn){const sw=+((FLR&&FLR.ps&&FLR.ps.sw)||p.sw)||15;s=Math.max(s,sw*1000)}}catch(e){}return[g,s]};
AD.sec=ms=>(Math.round(ms/100)/10)+' 秒';
AD.judge=(r0,rec,pk,it)=>{const out=rec.outcome,now=Date.now(),t0=r0?r0.t0:now,H=(rec.hints||[]).map(h=>t0+(+h.at||0)),hAt=H.length?Math.min(...H):Infinity,adult=!!(G.used&&G.used.adult),m=r0?r0.mode:S.set.mode;
 if(out==='tech_error')return{res:'skip',why:'技術問題，不列入'};
 const sk=out==='skipped'?{res:'mid',why:'跳題'}:null;
 /* 連連看 */
 if(window.LA2MT&&LA2MT.on&&LA2MT.on()){if(sk)return sk;if(rec.tries>0||G.tries>0)return{res:'hard',why:'有連錯'};if(H.length||adult)return{res:'hard',why:'按了提示'};
  const n=Math.max(1,+((LA2.curLv()||{p:{}}).p.pairs)||3),ms=Math.max(0,now-G.adB)/n;return AD.byMs(ms,AD.GOOD,AD.SLOW,'沒有連錯，平均每組')}
 if(m==='pick'){const f=G.adF,ch=(pk&&pk.ch)||[],c0=ch[0];if(!f||!c0)return sk||{res:'skip',why:'沒有作答'};
  if(hAt<=f.at||adult&&!c0.ok)return{res:'hard',why:'先按了提示'};if(!c0.ok)return{res:'hard',why:'第一次選錯'};
  const ms=f.busy?0:Math.max(0,f.at-G.adB),[g,sl]=AD.lim('pick',pk);return AD.byMs(ms,g,sl,'第一次就選對')}
 if(['key','listen','spell'].includes(m)){if(G.adW!=null)return{res:'hard',why:'第一次打錯'};if(sk)return sk;
  if(r0&&r0.autoHelp&&r0.autoHelp.n)return{res:'hard',why:'等到自動念注音'};if(H.length||adult)return{res:'hard',why:'按了提示'};
  if(out!=='correct')return{res:'skip',why:'沒有完成'};const n=AD.nz(it),ms=Math.max(0,now-G.adB)/n;return AD.byMs(ms,AD.ZG,AD.ZS,'沒有打錯，平均每個注音')}
 if(m==='speak'){const man=((r0&&r0.man)||[]).filter(x=>x.choice!=='tech'),A=(r0&&r0.asr)||[],ma=man[0];
  let vt=null;try{vt=window.LA2PZ&&LA2PZ.voiceAt()}catch(e){}
  const tm=x=>Math.max(0,(x!=null?x:now)-G.adB),manual=H.filter(t=>{const h=(rec.hints||[]).find(y=>t0+(+y.at||0)===t);return h&&h.src!=='auto'}).length||adult;
  if(ma&&ma.choice==='wrong')return{res:'hard',why:'大人確認：尚未正確說出'};
  if(ma&&(ma.choice==='correct'||ma.choice==='ind')){if(manual)return{res:'hard',why:'按了提示'};return AD.byMs(tm(vt!=null?vt:t0+(+ma.at||0)),...AD.lim('speak'),'大人確認：正確說出')}
  if(ma&&(ma.choice==='partial'||ma.choice==='attempt'))return{res:'mid',why:'大人確認：'+(FL.CFN&&FL.CFN[ma.choice]||ma.choice)};
  if(sk)return{res:'skip',why:'沒有說出或語音沒有辨識出來就跳題，不列入（不算錯）'};
  if(A[0]&&A[0].matched){if(manual)return{res:'hard',why:'按了提示'};return AD.byMs(tm(vt!=null?vt:t0+(+A[0].at||0)-1500),...AD.lim('speak'),'第一次就說對')}
  return{res:'skip',why:A.length?'語音沒有辨識出來，不列入（不算錯）':'沒有辨識到聲音，不列入（不算錯）'}}
 return sk||{res:'skip',why:'無法判定'}};
AD.UP={1:2,2:3,3:3};
AD.after=(r0,rec,it,pk)=>{const k=AD.key(it),lv0=AD.tier(k),st=G.ad.st[k]||(G.ad.st[k]={ok:0,bad:0}),j=AD.judge(r0,rec,pk,it),up=AD.UP[lv0];let adj=null,adjWhy='';
 if(j.res==='good'){st.ok++;st.bad=0;if(st.ok>=up){st.ok=0;if(lv0<3){AD.set(k,lv0+1);adj='up';adjWhy='連續 '+up+' 題表現好，下一題難一級'}else adjWhy='連續 3 題表現好；已經是較難，維持'}}
 else if(j.res==='hard'){st.bad++;st.ok=0;if(st.bad>=2){st.bad=0;if(lv0>1){AD.set(k,lv0-1);adj='down';adjWhy='連續 2 題吃力，下一題簡單一級'}else adjWhy='連續 2 題吃力；已經是容易，維持'}}
 else if(j.res==='mid'){st.ok=0;st.bad=0;adjWhy='重新計數（'+j.why+'）'}
 else adjWhy='不列入，連續計數不變';
 rec.ext=rec.ext||{};rec.ext.adapt={v:2,type:k,typeN:AD.kname(k),word:it.text,itemId:it.id,tier:lv0,tierN:AD.N[lv0],first:j.res,why:j.why,adj,adjWhy,lv:AD.tier(k),streak:{ok:st.ok,bad:st.bad}}};
/* 這個包裝要在所有 RE.close 包裝的最外層，紀錄的其他欄位都已經寫好 */
{const _c=RE.close;RE.close=function(){const r0=RE.cur,it=G&&G.cur,pk=G&&G.pk,run=AD.act()&&G.ad,rec=_c.apply(this,arguments);
 try{if(rec&&run&&it){if(it._rt){rec.ext=rec.ext||{};rec.ext.adapt={v:2,type:AD.key(it),typeN:AD.kname(AD.key(it)),word:it.text,itemId:it.id,tier:AD.tier(AD.key(it)),tierN:AD.N[AD.tier(AD.key(it))],first:'skip',why:'重複練習，不列入',adj:null}}else AD.after(r0,rec,it,pk)}}catch(e){console.warn('LA2 adapt rec',e)}return rec}}
/* 一輪結束：練習設定還原 */
{const _e=typeof endRound==='function'?endRound:null;if(_e)endRound=function(){try{if(FLR&&FLR.adPs0){FLR.ps=FLR.adPs0;FLR.adPs0=null}}catch(e){}return _e.apply(this,arguments)}}

/* ==================== 教師端：適性練習紀錄（在「🧱 學習架構」的折疊區） ==================== */
AD.rHtml=()=>{let R=[];try{const id=LRN.id();R=(S.recs||[]).filter(r=>r&&r.ext&&r.ext.adapt&&r.learnerId===id).slice(-60).reverse()}catch(e){}
 const F={good:'😊 表現好',hard:'💪 吃力',mid:'— 普通',skip:'（不列入）',ok:'第一次就對',bad:'第一次錯',none:'（不列入）'},A={up:'⬆ 難一級',down:'⬇ 簡單一級'};
 const cur=(()=>{try{const M=AD.mem();return Object.keys(M).filter(k=>M[k]!==2).map(k=>`${esc(AD.kname(k))}：<b>${AD.N[M[k]]}</b>`).join('、')}catch(e){return''}})();
 return `<p><small>依作答的快慢和對錯，題目自動變難或變簡單（詞語不換）。連續 3 題表現好 → 難一級；連續 2 題吃力 → 簡單一級。學生畫面看不到。<br>目前不是「中等」的題型：${cur||'（全部是中等）'}</small></p>`+
 (R.length?`<div style="overflow-x:auto"><table class="lat" style="width:100%"><tr><th>時間</th><th>題型</th><th>詞語</th><th>這題的難度</th><th>判斷</th><th>調整</th></tr>${R.map(r=>{const a=r.ext.adapt,d=new Date(r.ts||r.t||Date.now());
  return `<tr><td><small>${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</small></td><td><small>${esc(a.typeN||a.type||'')}</small></td><td>${esc(a.word||'')}</td><td>${esc(a.tierN||(a.v===2?'':'（舊版）'))}</td><td>${F[a.first]||'—'}<br><small>${esc(a.why||'')}</small></td><td>${a.adj?A[a.adj]:'—'}<br><small>${esc(a.adjWhy||'')}</small></td></tr>`}).join('')}</table></div>`:'<p>還沒有適性練習的紀錄。</p>')};
/* v23.19.0（教師 2026-12-14）：口語站有勾「適性練習」時，答得越快、念得也越快：
   這一題的段別 容易 ×1.0、中等 ×1.1、較難 ×1.2（以老師設定的 AI 語速、錄音速度為基準；上限照原本範圍再放寬到 ×1.2）。紀錄 ext.adapt.rate。 */
AD.RATE={1:1,2:1.1,3:1.2};
AD.rf=()=>{try{if(!AD.act()||S.set.mode!=='speak')return 1;return AD.RATE[AD.tier(AD.key(AD.item()))]||1}catch(e){return 1}};
{const _a=V2.ar;V2.ar=function(){const r=_a.apply(this,arguments),f=AD.rf();return f===1?r:Math.min(1.45,r*f)}}
{const _r=V2.rr;V2.rr=function(){const r=_r.apply(this,arguments),f=AD.rf();return f===1?r:Math.min(1.9,r*f)}}
{const _c=RE.close;RE.close=function(){const f=AD.rf(),rec=_c.apply(this,arguments);try{if(rec&&rec.ext&&rec.ext.adapt&&f!==1)rec.ext.adapt.rate=f}catch(e){}return rec}}
}
