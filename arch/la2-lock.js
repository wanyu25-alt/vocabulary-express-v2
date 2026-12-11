/* 詞彙特快車｜教師端「🧱 學習架構」頁：一張勾選表（教師 2026-12-11）
   大人不在旁邊時，學生可能自己按到能力範圍外的站或層級；也有時候只想讓學生獨立練習某一站（例如注音打字）。
   一、勾選表：最上面選「這位學生／全部學生」，一站一行，☑ 整站、☑ ★、☑ ★★、☑ ★★★、☑ 適性練習（只有「這位學生」有）。
       這位學生：存在學生自己的資料（LRN.cur().ext.la2.off＝關掉的站或「站.星」；適性練習 ext.la2.adOn＝打開的站）。
       全部學生：原本的 S.set.la2off。兩邊都打勾，學生才按得到；取消勾選的按鈕在學生畫面變灰、按不下去。學習紀錄不會刪除。
   二、其他內容收進折疊區（預設收起）：詳細資料（原本的大表）、語意連連看配對檢查、易混淆詞、適性練習紀錄。
   三、配對檢查：取消勾選的配對不出題（S.set.matchOff＝['詞a|詞b'] 依字排序）。
       易混淆詞：同一細類、名稱有共同字的詞，打勾＝不會同時出現在同一題（S.set.confuseAdd＝['詞a|詞b']），原本的 params.confuse 照常使用。 */
if(LA2.on){
const LK={scope:'me',open:new Set()};window.LA2LK=LK;
LK.list=()=>{try{const x=LA2.mem();return Array.isArray(x.off)?x.off:[]}catch(e){return[]}};
LK.has=k=>LK.list().includes(k);
{const _e=LA2.enabled;LA2.enabled=function(s,l){if(!_e.apply(this,arguments))return false;try{if(LK.has(s.id))return false;if(l&&LK.has(LA2.key(s.id,l.star)))return false}catch(e){}return true}}
LK.re=()=>{try{const y=scrollY;tch();scrollTo(0,y)}catch(e){}};
LK.set=a=>{const x=LA2.mem();x.off=[...new Set(a)];save();LK.re()};
LK.gset=a=>{S.set.la2off=[...new Set(a)];save();LK.re()};
/* 勾選：on＝打勾（可以按） */
LK.chk=(k,on)=>{if(LK.scope==='all'){const a=LA2.offList().filter(x=>x!==k);if(!on)a.push(k);LK.gset(a)}else{const a=LK.list().filter(x=>x!==k);if(!on)a.push(k);LK.set(a)}};
LK.tog=k=>LK.chk(k,LK.has(k));
LK.keys=()=>LA2.C.stations.flatMap(s=>[s.id,...s.levels.filter(LA2.built).map(l=>LA2.key(s.id,l.star))]);
LK.all=on=>{if(!on&&!confirm(LK.scope==='all'?'全部學生的練習都取消勾選？（學生畫面全部變灰）':'這位學生的練習全部取消勾選？（之後再勾想開的站）'))return;
 if(LK.scope==='all')LK.gset(on?[]:LK.keys());else LK.set(on?[]:LA2.C.stations.map(s=>s.id))};
LK.only=sid=>{const s=LA2.st(sid);if(!s)return;LK.set(LA2.C.stations.filter(x=>x.id!==sid).map(x=>x.id))};
LK.sc=v=>{LK.scope=v;LK.re()};
/* 適性練習（每位學生、每一站） */
LK.adList=()=>{try{const x=LA2.mem();return Array.isArray(x.adOn)?x.adOn:[]}catch(e){return[]}};
LK.adFits=s=>s.levels.some(l=>l.ad&&LA2.built(l));
LK.ad=(sid,on)=>{const x=LA2.mem(),a=LK.adList().filter(k=>k!==sid);if(on)a.push(sid);x.adOn=a;save();LK.re()};
LK.who=()=>{try{const p=LRN.cur();return p&&p.name||'目前學生'}catch(e){return'目前學生'}};
LK.html=()=>{const me=LK.scope!=='all',g=LA2.offList(),A=LK.adList();
 const box=(k,on,dis,lab,fn)=>`<label class="lkx${dis?' dis':''}"><input type="checkbox" data-k="${esc(k)}" ${on?'checked':''} ${dis?'disabled':''} onchange="${fn}" aria-label="${esc(lab)}"></label>`;
 const row=s=>{const gs=g.includes(s.id)||s.enabled===false,so=me?!LK.has(s.id):!gs,sdis=me&&gs;
  const cells=[1,2,3].map(k=>{const l=LA2.lv(s,k);if(!l)return'<td class="na">—</td>';if(!LA2.built(l))return'<td class="na"><small>準備中</small></td>';
   const key=LA2.key(s.id,k),gl=g.includes(key)||l.enabled===false,lo=me?!LK.has(key):!gl,dis=!so||sdis||me&&gl;
   return `<td title="${esc(l.n)}">${box(key,lo&&!(me&&gl),dis,s.n+' '+LA2.stars(k)+' '+l.n,`LA2LK.chk('${key}',this.checked)`)}${me&&gl&&!gs?'<small class="gx">全部學生已關</small>':''}</td>`}).join('');
  const ad=me?`<td>${LK.adFits(s)?box('ad.'+s.id,A.includes(s.id),!so||sdis,s.n+' 適性練習',`LA2LK.ad('${s.id}',this.checked)`):'<span class="na">—</span>'}</td>`:'';
  return `<tr class="${so&&!sdis?'':'off'}"><th scope="row">${s.ic} ${esc(s.n)}${sdis?'<br><small class="gx">全部學生已關</small>':''}</th><td>${box(s.id,so&&!sdis,sdis,s.n+' 整站',`LA2LK.chk('${s.id}',this.checked)`)}</td>${cells}${ad}</tr>`};
 return `<div class="panel" id="la2lk"><h3>✅ 可以練習的項目</h3>
 <div class="fseg lksc" aria-label="套用到"><span>套用到：</span><button class="fn ${me?'on':''}" onclick="LA2LK.sc('me')" aria-pressed="${me}">這位學生：${esc(LK.who())}</button><button class="fn ${me?'':'on'}" onclick="LA2LK.sc('all')" aria-pressed="${!me}">全部學生</button></div>
 <p class="lktip"><small>打勾＝學生可以按；取消勾選＝學生畫面變灰、按不下去（學習紀錄不會刪除）。${me?'「適性練習」打勾：依作答的快慢和對錯，題目自動變難或變簡單。':''}${typeof ACL!=='undefined'&&!ACL.has()?'<br><b style="color:#b8322b">⚠ 還沒有設定教師密碼：學生也能打開教師區把勾選改回來，建議到「🔒 存取與隱私」設定密碼。</b>':''}</small></p>
 <div style="overflow-x:auto"><table class="lkt"><thead><tr><th scope="col">學習站</th><th scope="col">整站</th><th scope="col">★</th><th scope="col">★★</th><th scope="col">★★★</th>${me?'<th scope="col">適性練習</th>':''}</tr></thead>
 ${LA2.C.modes.map(m=>`<tbody><tr class="lkm"><th colspan="${me?6:5}" scope="colgroup">${m.ic} ${esc(m.n)}</th></tr>${LA2.of(m.id).map(row).join('')}</tbody>`).join('')}</table></div>
 <p class="lkbt"><button class="btn alt" onclick="LA2LK.all(1)">全部打勾</button> <button class="btn alt" onclick="LA2LK.all(0)">全部取消</button></p></div>`};
/* ---------- 折疊區 ---------- */
LK.det=(id,title,fn)=>{const o=LK.open.has(id);let b='';if(o){try{b=fn()}catch(e){console.warn('LA2 det '+id,e);b='<p>（無法顯示）</p>'}}
 return `<details class="panel lkd" id="${id}" ${o?'open':''} ontoggle="LA2LK.tg('${id}',this.open)"><summary>${title}</summary>${b}</details>`};
LK.tg=(id,o)=>{const was=LK.open.has(id);if(o)LK.open.add(id);else LK.open.delete(id);if(o&&!was)LK.re()};
/* ---------- 語意連連看配對檢查 ---------- */
LK.mkey=(a,b)=>[a.text,b.text].sort().join('|');
LK.mOff=()=>new Set((S.set&&Array.isArray(S.set.matchOff))?S.set.matchOff:[]);
LK.mTog=(k,on)=>{const a=[...LK.mOff()].filter(x=>x!==k);if(!on)a.push(k);S.set.matchOff=a;save();const n=$('#lkmn');if(n)n.textContent=a.length};
LK.mAll=()=>{const M=window.LA2MT;if(!M||!M.pairsOf)return{};M._raw=1;try{M.fresh();const o={};Object.keys(M.KIND).forEach(k=>o[k]=M.pairsOf(k).slice());return o}finally{M._raw=0;M.fresh()}};
LK.mHtml=()=>{const M=window.LA2MT;if(!M||!M.KIND)return'<p>配對資料還沒有載入。</p>';const P=LK.mAll(),off=LK.mOff(),fixed=new Set((LA2.C.params.matchOff||[]).map(x=>[...x].sort().join('|')));
 return `<p><small>這些配對是從語言資料自動整理的。取消勾選＝這一組不會出現在「詞彙連結站 ★★ 語意連連看」。目前取消 <b id="lkmn">${off.size}</b> 組。</small></p>`+
 Object.entries(P).map(([k,L])=>`<h4>${esc(M.KIND[k].h)}（${L.length} 組）</h4><div class="lkp">${L.map(([a,b])=>{const key=LK.mkey(a,b),fx=fixed.has(key);
  return `<label><input type="checkbox" data-k="${esc(key)}" ${off.has(key)||fx?'':'checked'} ${fx?'disabled':''} onchange="LA2LK.mTog(this.dataset.k,this.checked)">${esc(a.text)}－${esc(b.text)}</label>`}).join('')}</div>`).join('')};
/* ---------- 易混淆詞：同一細類、名稱有共同字的詞（共同的字只是「的、子、兒、色」不算） ---------- */
LK.cOff=()=>new Set((S.set&&Array.isArray(S.set.confuseAdd))?S.set.confuseAdd:[]);
LK.cTog=(k,on)=>{const a=[...LK.cOff()].filter(x=>x!==k);if(on)a.push(k);S.set.confuseAdd=a;save();const n=$('#lkcn');if(n)n.textContent=a.length};
LK.cands=()=>{if(LK._cc&&LK._cc.n===S.cards.length)return LK._cc.g;const by=new Map();
 S.cards.forEach(c=>{if(!c.img||c.part||(window.LA2H&&LA2H(c)))return;const h=((LM.map.get(c.id)||{}).hyper)||'';if(!h)return;if(!by.has(h))by.set(h,[]);const L=by.get(h);if(!L.some(x=>x.text===c.text))L.push(c)});
 const g=[];for(const[h,L]of by){const ps=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const x=L[i].text,y=L[j].text;if(x.includes(y)||y.includes(x))continue;if([...x].some(ch=>y.includes(ch)&&!/[的子兒色]/.test(ch)))ps.push([x,y].sort())}if(ps.length)g.push([h,ps])}
 g.sort((a,b)=>b[1].length-a[1].length);LK._cc={n:S.cards.length,g};return g};
LK.cHtml=()=>{const G2=LK.cands(),on=LK.cOff(),base=LA2.C.params.confuse.map(x=>x.join('／')).join('、');
 return `<p><small>打勾＝這兩個詞看圖不好分，不會同時出現在同一題（聽詞選圖、看圖選字等）。已經內建：${esc(base)}。目前另外勾了 <b id="lkcn">${on.size}</b> 組。</small></p>`+
 G2.map(([h,ps])=>`<h4>${esc(h)}（${ps.length} 組）</h4><div class="lkp">${ps.map(p=>{const k=p.join('|');return `<label><input type="checkbox" data-k="${esc(k)}" ${on.has(k)?'checked':''} onchange="LA2LK.cTog(this.dataset.k,this.checked)">${esc(p[0])}／${esc(p[1])}</label>`}).join('')}</div>`).join('')};
/* ---------- 整頁 ---------- */
{const _t=LA2.tHtml;LA2.tHtml=function(){const a=arguments,self=this;let h='';try{h=LK.html()}catch(e){console.warn('LA2 lock',e)}
 return h+LK.det('lkdet','📋 詳細資料（題型說明、可用教材、缺少教材）',()=>_t.apply(self,a))
  +LK.det('lkmat','🪢 語意連連看配對檢查',LK.mHtml)
  +LK.det('lkcf','🍊 易混淆詞（不同時出現）',LK.cHtml)
  +(window.LA2AD&&LA2AD.rHtml?LK.det('lkar','📈 適性練習紀錄（'+esc(LK.who())+'）',LA2AD.rHtml):'')}}
{const st=document.createElement('style');st.textContent=`
#la2lk .lksc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 6px}#la2lk .lksc span{font-weight:700}
#la2lk .lkt{border-collapse:collapse;width:100%;min-width:520px;font-size:18px}
#la2lk .lkt th,#la2lk .lkt td{border-bottom:1px solid #e3e8ef;padding:6px 8px;text-align:center}
#la2lk .lkt th[scope=row]{text-align:left;font-weight:700;white-space:nowrap}#la2lk .lkt thead th{background:#eef4ff;color:#1f3a5f}
#la2lk .lkm th{text-align:left;background:#f7f9fc;color:#2f6fe4;font-size:17px}
#la2lk tr.off th[scope=row]{color:#8a94a3}#la2lk .na{color:#9aa3af}#la2lk .gx{color:#b8322b;font-size:12px;display:block}
#la2lk .lkx{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;cursor:pointer}
#la2lk .lkx input{width:26px;height:26px;cursor:pointer;accent-color:#2f6fe4}#la2lk .lkx.dis input{cursor:default}
#la2lk .lkbt{margin-top:10px}#la2lk .lktip{margin:4px 0 8px}
.lkd>summary{font-size:19px;font-weight:700;cursor:pointer;padding:4px 0}.lkd[open]>summary{margin-bottom:8px}
.lkd .lkp{display:flex;flex-wrap:wrap;gap:4px 14px;margin-bottom:8px}.lkd .lkp label{display:inline-flex;align-items:center;gap:4px;min-height:36px;font-size:17px;cursor:pointer}
.lkd .lkp input{width:20px;height:20px}.lkd h4{margin:10px 0 4px}
@media (max-width:620px){#la2lk .lkt{min-width:0;font-size:15px}#la2lk .lkt th,#la2lk .lkt td{padding:4px 2px}#la2lk .lkt th[scope=row]{white-space:normal;min-width:6.5em}
 #la2lk .lkt thead th{font-size:13px}#la2lk .lkx{min-width:34px;min-height:40px}#la2lk .lkx input{width:24px;height:24px}#la2lk .lksc .fn{font-size:16px;padding:6px 10px}}`;document.head.appendChild(st)}
}
