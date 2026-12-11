/* 詞彙特快車｜每位學生「可以按的練習」（教師 2026-12-11）
   大人不在旁邊時，學生可能自己按到能力範圍外的站或層級；也有時候只想讓學生獨立練習某一站（例如注音打字）。
   教師端「🧱 學習架構」最上面可以替「目前這位學生」關掉個別的站或學習層級：關掉的按鈕在學生畫面變灰、按不下去。
   存在學生自己的資料（LRN.cur().ext.la2.off），換學生就是另一份設定；原本表格的勾選（S.set.la2off）是全部學生共用，兩者都要開著才能按。
   不刪除任何紀錄；全部打開就回到原狀。 */
if(LA2.on){
const LK={};window.LA2LK=LK;
LK.list=()=>{try{const x=LA2.mem();return Array.isArray(x.off)?x.off:[]}catch(e){return[]}};
LK.has=k=>LK.list().includes(k);
{const _e=LA2.enabled;LA2.enabled=function(s,l){if(!_e.apply(this,arguments))return false;try{if(LK.has(s.id))return false;if(l&&LK.has(LA2.key(s.id,l.star)))return false}catch(e){}return true}}
LK.set=a=>{const x=LA2.mem();x.off=[...new Set(a)];save();try{const y=scrollY;tch();scrollTo(0,y)}catch(e){}};
LK.tog=k=>{const a=LK.list();LK.set(a.includes(k)?a.filter(x=>x!==k):[...a,k])};
LK.all=()=>LK.set([]);
/* 只打開一站：其他站全部關掉（例如只練注音打字） */
LK.only=sid=>{const s=LA2.st(sid);if(!s)return;LK.set(LA2.C.stations.filter(x=>x.mode===s.mode&&x.id!==sid).map(x=>x.id))};
LK.who=()=>{try{const p=LRN.cur();return p&&p.name||'目前學生'}catch(e){return'目前學生'}};
LK.html=()=>{const g=LA2.offList();
 return `<div class="panel" id="la2lk"><h3>🔒 這位學生可以按的練習</h3><p>目前學生：<b>${esc(LK.who())}</b>　（換學生後，這裡會顯示那位學生的設定）</p>
 <p><small>按一下就切換「開／關」。關掉的站或學習層級，學生畫面會變灰、按不下去；學習紀錄不會刪除。${typeof ACL!=='undefined'&&!ACL.has()?'<br><b style="color:#b8322b">⚠ 還沒有設定教師密碼：學生也能打開教師區把開關改回來，建議到「🔒 存取與隱私」設定密碼。</b>':''}</small></p>
 ${LA2.C.modes.map(m=>`<h4 style="margin:12px 0 6px">${m.ic} ${esc(m.n)}</h4><div class="lkg">${LA2.of(m.id).map(s=>{const so=!LK.has(s.id),gs=g.includes(s.id)||s.enabled===false;
  return `<div class="lkc ${so&&!gs?'':'off'}"><div class="lkh"><button class="btn ${so?'go':'alt'} lkb" onclick="LA2LK.tog('${s.id}')" ${gs?'disabled':''} aria-pressed="${so}" aria-label="${esc(s.n)}：${so?'開':'關'}">${so?'✅ 開':'🔒 關'}</button><b>${s.ic} ${esc(s.n)}</b>${gs?'<small>（全部學生都已停用）</small>':''}</div>
  <div class="lkl">${s.levels.map(l=>{const k=LA2.key(s.id,l.star),lo=!LK.has(k),gl=g.includes(k)||l.enabled===false||!LA2.built(l);
   return `<button class="lkv ${lo&&!gl&&so?'on':''}" onclick="LA2LK.tog('${k}')" ${gl||!so?'disabled':''} aria-pressed="${lo}" title="${esc(l.n)}"><span>${LA2.stars(l.star)}</span>${esc(l.n)}<em>${gl?(LA2.built(l)?'全部停用':'準備中'):lo?'開':'🔒 關'}</em></button>`}).join('')}</div>
  <div class="lko"><button class="btn alt sm" onclick="LA2LK.only('${s.id}')">只開這一站</button></div></div>`}).join('')}</div>`).join('')}
 <p style="margin-top:10px"><button class="btn alt" onclick="LA2LK.all()">全部打開</button></p></div>`};
{const _t=LA2.tHtml;LA2.tHtml=function(){let h='';try{h=LK.html()}catch(e){console.warn('LA2 lock',e)}return h+_t.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`
#la2lk .lkg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
#la2lk .lkc{border:3px solid #cfe3ff;border-radius:14px;padding:10px;background:#fff}#la2lk .lkc.off{background:#f3f4f6;border-color:#d7dbe0}
#la2lk .lkh{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#la2lk .lkb{min-width:86px}
#la2lk .lkl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#la2lk .lkv{display:flex;flex-direction:column;align-items:center;min-width:88px;padding:6px 8px;border:3px solid #d7dbe0;border-radius:12px;background:#f3f4f6;color:#5b6675;font:inherit;font-size:15px;cursor:pointer}
#la2lk .lkv.on{border-color:#2f6fe4;background:#eef4ff;color:#1f3a5f}#la2lk .lkv span{color:#2f6fe4;font-size:18px}#la2lk .lkv em{font-style:normal;font-size:13px}
#la2lk .lkv:disabled{cursor:default;opacity:.7}#la2lk .lko{margin-top:6px}`;document.head.appendChild(st)}
}
