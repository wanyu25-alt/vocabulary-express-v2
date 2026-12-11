/* 詞彙特快車｜詞彙連結站題庫擴充（教師 2026-12-10）
   一、同一個詞有多種問法（vocab/lang/qa-bank.json，tools/make-qa.mjs 產生）：樣子／聲音、用途、可以對它做什麼、在哪裡／誰做什麼；v23.9.0 起加上意思相反、生活句子，並涵蓋動作、情緒、時間方位、數字（共 999 詞、2000 多題）。
       每次出題輪流換問法（最久沒出過的先出）；同一題裡念題、顯示文字、紀錄都是同一句。
       原本教師確認的 313 句保留；教師在詞彙詳細頁改過的問句照用；教師可以在詞彙詳細頁關掉個別問句（S.set.qaOff）。
       選圖時，干擾圖片避開「也符合這句描述」的詞（qa-bank 的 x）。
   二、語意連連看加新配對：常一起出現、人或東西和它的地方、整體和部分、動作和用到的東西、意思相反。一題 3 組都是同一種，輪流出現。
   紀錄：ext.la2.qk（問法種類）、ext.la2.match.kind（配對種類）。 */
if(LA2.on){
const QB={ok:0,map:new Map(),K:{f:'樣子／描述',u:'用途',a:'可以對它做什麼',p:'在哪裡／什麼時候',o:'意思相反',c:'生活句子'},m:null,rk:{}};window.LA2QB=QB;
QB.load=()=>{try{fetch('vocab/lang/qa-bank.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.items)){j.items.forEach(i=>QB.map.set(i.id,i.qs||[]));QB.ok=1}}).catch(()=>{})}catch(e){}};
QB.load();
/* 這個詞全部的問法（教師改過的原句換成教師的版本） */
QB.all=c=>{if(!c)return[];const L=(QB.map.get(c.id)||[]).map(q=>({...q}));try{const w=LM.map.get(c.id),t=String(LM.tx(c.id).clz||'').trim();if(t){const o=L.find(q=>w&&q.q===w.clz);if(o)o.q=t;else if(!L.some(q=>q.q===t))L.unshift({q:t,k:'u'})}}catch(e){}return L};
QB.off=()=>new Set(S.set.qaOff||[]);
QB.list=c=>{const off=QB.off();return QB.all(c).filter(q=>!off.has(c.id+'|'+q.q))};
/* 最近出過的時間（這台裝置；只有詞的編號和問句，不含學生資料） */
QB.used=()=>{try{return JSON.parse(localStorage.getItem('vx2-qbu')||'{}')}catch(e){return{}}};
QB.mark=k=>{try{const u=QB.used();u[k]=Date.now();const ks=Object.keys(u);if(ks.length>3000)ks.sort((a,b)=>u[a]-u[b]).slice(0,ks.length-3000).forEach(x=>delete u[x]);localStorage.setItem('vx2-qbu',JSON.stringify(u))}catch(e){}};
QB.bc=null;
QB.now=c=>{try{return !!(G&&G.on&&c&&(G.cur&&G.cur.id===c.id||QB.bc===c.id))}catch(e){return false}};
/* 2026-12-11 修正：原本只記得「最後一次」選的問句，中間如果別的詞也問過問句（例如預先準備下一題），回到這一題會重抽、換成另一句，
   造成出題時排除干擾圖用的句子和畫面上的句子不一樣。另外系統會先準備下一題（PH.pre），那時候還沒輪到這個詞：準備時就選好問句（QB.bc），出題時沿用；這一題答完就忘掉，重複練習時可以換問法。 */
QB.mm={};QB.mmR=null;
QB.pick=(c,L)=>{const k=G.rid+':'+c.id,kk=k;if(QB.mmR!==G.rid){QB.mm={};QB.mmR=G.rid}if(QB.mm[kk]){const h=L.find(q=>q.q===QB.mm[kk]);if(h){QB.m={k,q:h.q,kd:h.k,r:G.rid};return h}}
 if(!QB.m||QB.m.r!==G.rid)QB.rk={};const u=QB.used(),sc=q=>(u[c.id+'|'+q.q]||0);
 const t=Math.min(...L.map(sc)),cand=L.filter(q=>sc(q)===t),kmin=Math.min(...cand.map(q=>QB.rk[q.k]||0)),c2=cand.filter(q=>(QB.rk[q.k]||0)===kmin),ch=c2[Math.random()*c2.length|0];
 QB.m={k,q:ch.q,kd:ch.k,r:G.rid};QB.mm[kk]=ch.q;QB.rk[ch.k]=(QB.rk[ch.k]||0)+1;QB.mark(c.id+'|'+ch.q);return ch};
{const _q=CLZ.q;CLZ.q=function(c){const base=_q.apply(this,arguments);try{if(!c||!QB.ok)return base;const L=QB.list(c);if(!L.length)return base;
  if(QB.now(c))return QB.pick(c,L).q;return base||L[0].q}catch(e){return base}}}
QB.of=(c,q)=>{const h=QB.all(c).find(x=>x.q===q);return h||null};
/* 選圖：干擾圖片不能也符合這句描述 */
{const _b=PICK.build;PICK.build=function(c){const b0=QB.bc;QB.bc=c&&c.id;try{const r=_b.apply(this,arguments);try{if(r&&QB.ok&&window.LA2QA&&(LA2QA.on()||S.set.mode==='pick'&&(LA2QA.lv()==='A02.1'||c&&c._qa))&&!(window.LA2MT&&LA2MT.on()))QB.fix(r,c)}catch(e){console.warn('LA2 qbank build',e)}return r}finally{QB.bc=b0}}}
QB.fix=(r,c)=>{const h=QB.of(c,CLZ.q(c)),x=new Set((h&&h.x)||[]);
  if(x.size&&r.opts.some(o=>!o.correct&&x.has(o.cid))){const keep=r.opts.filter(o=>o.correct||!x.has(o.cid)),need=r.opts.length-keep.length,
   okD=d=>!x.has(d.id)&&!keep.some(o=>{const e=byId(o.cid);return o.cid===d.id||(e&&LA2A1.clash(d,e))}),N=need+x.size+20,sm=LA2A1.sameNow();let cand=LA2A1.pick(c,N,sm).filter(okD);
   /* 同類的圖幾乎都符合這句（例如情緒）：不夠時改用不同類的圖補 */
   if(sm&&cand.length<need)cand=cand.concat(LA2A1.pick(c,N,false).filter(d=>okD(d)&&!cand.some(y=>y.id===d.id||LA2A1.clash(y,d))));
   cand.slice(0,need).forEach(d=>keep.push({cid:d.id,img:d.img,imgId:WD.imgId(d),correct:false,gen:false}));
   if(keep.length>=2){r.opts=shuffle(keep);r.ci=r.opts.findIndex(o=>o.correct)}}};
/* 出題時再檢查一次（問句以畫面上這一句為準） */
{const _s=PICK.show;PICK.show=function(){try{const pk=G.pk;if(pk&&!pk.qx&&QB.ok&&LA2QA.on()&&!(window.LA2MT&&LA2MT.on())&&!pk.ch.length){pk.qx=CLZ.q(G.cur)||1;QB.fix(pk,G.cur)}}catch(e){console.warn('LA2 qbank show',e)}return _s.apply(this,arguments)}}
/* 紀錄：問法種類 */
{const _c=RE.close;RE.close=function(){const c=G&&G.cur,rec=_c.apply(this,arguments);try{if(c&&QB.mm)delete QB.mm[G.rid+':'+c.id];const x=rec&&rec.ext&&rec.ext.la2,q=(x&&x.qa)||(rec&&rec.ext&&rec.ext.clz&&rec.ext.clz.q);if(x&&q&&c){const h=QB.of(c,q);if(h)x.qk=h.k}}catch(e){}return rec}}
/* 後台詞彙詳細頁：列出這個詞的所有問法，可以關掉不適合的 */
QB.tog=(id,i,on)=>{const c=byId(id),q=QB.all(c)[i];if(!q)return;const s=new Set(S.set.qaOff||[]),k=id+'|'+q.q;if(on)s.delete(k);else s.add(k);S.set.qaOff=[...s];save()};
{const _p=LM.panel;LM.panel=function(id){let h=_p.apply(this,arguments);try{const c=byId(id),L=QB.all(c);if(L.length){const off=QB.off();
  const box=`<details class="qbk" style="margin:6px 0"><summary>詞彙連結站問句（${L.length} 種問法；取消勾選就不出這題）</summary><ul style="margin:4px 0 4px 1.2em;padding:0;list-style:none">${L.map((q,i)=>`<li><label><input type="checkbox" ${off.has(id+'|'+q.q)?'':'checked'} onchange="LA2QB.tog('${id}',${i},this.checked)"> <small>［${QB.K[q.k]||''}］</small>${esc(q.q)}</label></li>`).join('')}</ul></details>`;
  const k='<p><button class="btn go sm" onclick="LM.saveEd(';h=h.includes(k)?h.replace(k,box+k):h+box}}catch(e){console.warn('LA2 qbank panel',e)}return h}}

/* ==================== 語意連連看：多種配對 ==================== */
const MT=window.LA2MT;
if(MT){
 /* 「地方」那一種：一邊一定要是地方（醫院、動物園、客廳…），例如「警察—警車」不算 */
 /* 「部分」只用東西（不用「低頭—頭」這種動作）；「相反」不用圖片難看出來的時間、方位詞 */
 MT.pos=(c,p)=>(((LM.map.get(c.id)||{}).pos)||[]).includes(p);MT.abs=c=>(((LM.map.get(c.id)||{}).sem)||[]).some(x=>x==='時間'||x==='方位');
 MT.isPlace=c=>{const h=((LM.map.get(c.id)||{}).hyper)||'';return /^(地方|房間|學校的地方|商店)$/.test(h)||/(園|館|室|院|廳|房|局|店|站|校|場)$/.test(c.text)};
 MT.KIND={co:{t:['常一起出現'],h:'把常常一起出現的東西連起來'},place:{t:['地點活動','人物職業'],h:'把人或東西，和它在的地方連起來'},part:{t:['整體部分'],h:'把東西和它的一部分連起來'},
  act:{t:['動作對象'],h:'把動作和用到的東西連起來'},opp:{t:['相反'],h:'把意思相反的連起來'}};
 MT.kind=null;MT._k={};
 /* 教師關閉的配對（matchOff）改了就重新整理 */
 MT.fresh=()=>{const k=JSON.stringify([LA2.C.params.matchOff||[],(S.set&&S.set.matchOff)||[],!!MT._raw]);if(MT._ck!==k){MT._ck=k;MT._k={};MT._u=null}};
 MT.pairsOf=k=>{MT.fresh();if(MT._k[k])return MT._k[k];const T=MT.KIND[k].t,off=MT.off(),seen=new Set(),out=[];
  for(const c of S.cards){if(!c.img||c.part||(window.LA2H&&LA2H(c)))continue;for(const r of MT.relOf(c)){if(!T.includes(r.t)||!r.id)continue;const d=MT.card(r.id);if(!d||d.id===c.id||d.img===c.img)continue;
   if(k==='place'&&!(MT.isPlace(c)||MT.isPlace(d)))continue;
   if(k==='part'&&!(MT.pos(c,'名詞')&&MT.pos(d,'名詞')))continue;
   if(k==='opp'&&(MT.abs(c)||MT.abs(d)))continue;
   const key=[c.id,d.id].sort().join('|');if(seen.has(key)||off.has([c.text,d.text].sort().join('|')))continue;seen.add(key);out.push([c,d])}}
  return MT._k[k]=out};
 MT.all=()=>(MT.fresh(),MT.kind)?MT.pairsOf(MT.kind):(MT._u||(MT._u=Object.keys(MT.KIND).flatMap(k=>MT.pairsOf(k))));
 MT.ku=()=>{try{return JSON.parse(localStorage.getItem('vx2-mtk')||'{}')}catch(e){return{}}};
 {const _b=PICK.build;PICK.build=function(c){const r=_b.apply(this,arguments);try{if(r&&MT.on()){const u=MT.ku(),ks=Object.keys(MT.KIND).filter(k=>MT.pairsOf(k).some(p=>p[0].id===c.id||p[1].id===c.id)).sort((a,b)=>(u[a]||0)-(u[b]||0)||Math.random()-.5);
   for(const k of ks){MT.kind=k;let m=null;try{m=MT.build(c)}finally{MT.kind=null}if(m){m.kind=k;r.mt=m;u[k]=Date.now();try{localStorage.setItem('vx2-mtk',JSON.stringify(u))}catch(e){}break}}
   if(r.mt&&!r.mt.kind)r.mt.kind='co'}}catch(e){console.warn('LA2 qbank match',e)}return r}}
 MT.head=()=>{const m=G.pk&&G.pk.mt;return(MT.KIND[(m&&m.kind)||'co']||MT.KIND.co).h};
 {const _s=MT.show;MT.show=function(){const r=_s.apply(this,arguments);try{const h=$('.mth');if(h&&h.firstChild&&h.firstChild.nodeType===3)h.firstChild.nodeValue='🔗 '+MT.head()+' '}catch(e){}return r}}
 {const _p=PICK.play;PICK.play=function(man){if(MT.on()){if(!G.on||G.lock)return;if(man&&G.pk)G.pk.replays++;const m=G.pk&&G.pk.mt;PH.say([{k:'MT:intro:'+((m&&m.kind)||'co'),tts:MT.head(),src:'tts',st:'ai'}]);return}return _p.apply(this,arguments)}}
 {const _c=RE.close;RE.close=function(){const m=MT.on()&&G.pk&&G.pk.mt,rec=_c.apply(this,arguments);try{if(rec&&m&&rec.ext&&rec.ext.la2&&rec.ext.la2.match)rec.ext.la2.match.kind=m.kind||'co'}catch(e){}return rec}}
 LA2.ACT.match=(s,l)=>({...FL.cPick('word',l.n,{pkN:2,pkDist:'mix'}),la2f:MT.f,ok:()=>LA2.cnt(MT.f,'有圖片配對（常一起出現、地方、部分、動作、相反）的詞語')});
}
}
