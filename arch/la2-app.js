/* 詞彙特快車｜新版學習架構：題型接入＋學生端流程＋教師端狀態表（第 01 階段）
   設定全部讀 LA2_CONFIG。流程函式集中在 LA2.flow，日後旅行冒險／夥伴探索可以呼叫 LA2.enter({...}) 帶入教材範圍。
   舊六站已由教師決定不再使用（2026-12-01），網址沒有回到舊版的入口。原題型的函式保留，供新版各站沿用；window.__LA2_OFF 只給自動測試使用。 */
const LA2={C:window.LA2_CONFIG,on:false,v:{view:'stations',sid:null,lv:0},entry:null};
LA2.on=!!LA2.C&&!window.__LA2_OFF;
LA2.mode=id=>LA2.C.modes.find(m=>m.id===id);
LA2.st=id=>LA2.C.stations.find(s=>s.id===id);
LA2.of=mode=>LA2.C.stations.filter(s=>s.mode===mode);
LA2.lv=(s,k)=>s&&s.levels.find(l=>l.star===k);
LA2.key=(sid,k)=>sid+'.'+k;
/* 教師 2026-12-10 詞彙認識站改層級：舊紀錄沒有 lid，舊 ★★ → 新 ★、舊 ★★★ → 新 ★★、舊 ★（已刪除）→ 0（不算進任何層級）。舊紀錄本身不改。 */
LA2.A01OLD={1:0,2:1,3:2};
LA2.lvOf=x=>{if(!x)return 0;const s=LA2.st(x.st);if(x.lid&&s){const l=s.levels.find(l=>l.lid===x.lid);return l?l.star:0}return x.st==='A01'?(LA2.A01OLD[x.level]||0):x.level};
/* 設定換算（每台裝置、每位學生各做一次；換算前先另存一份，可以回復） */
LA2.migBak=(k,v)=>{try{kvGet(k).then(o=>{if(!o)kvPut(k,JSON.parse(JSON.stringify(v)))})}catch(e){}};
LA2.migOff=()=>{const st=S.set;if(!st||st.la2a01===2)return;const a=Array.isArray(st.la2off)?st.la2off:null;
 if(a&&a.some(k=>/^A01\.\d$/.test(k))){LA2.migBak('backup-la2off-a01v2',{la2off:a,at:Date.now()});const m={'A01.1':null,'A01.2':'A01.1','A01.3':'A01.2'};st.la2off=[...new Set(a.map(k=>k in m?m[k]:k).filter(Boolean))]}
 st.la2a01=2};
LA2.offList=()=>{LA2.migOff();return Array.isArray(S.set.la2off)?S.set.la2off:[]};
LA2.enabled=(s,l)=>s.enabled!==false&&!LA2.offList().includes(s.id)&&(!l||l.enabled!==false&&!LA2.offList().includes(LA2.key(s.id,l.star)));
LA2.built=l=>!!(l&&l.act&&LA2.ACT[l.act]&&(l.impl==='ready'||l.impl==='adapt'||l.impl==='built'));
LA2.IMPL={ready:'已有題型，直接沿用',adapt:'已有題型，修改後已接入',built:'新建題型，已接入',modify:'已有題型，需要修改',new:'尚無題型，需要新建'};
LA2.stars=k=>'★'.repeat(k);

/* 新版的作答與離開紀錄加上標記，清除舊紀錄時用來辨認 */
{const _o=ok;ok=function(){const a=S.logs,n=a.length,r=_o.apply(this,arguments);if(LA2.on)for(let i=n;i<a.length;i++)a[i].la2=1;return r}}
{const _q=quitLog;quitLog=function(){const n=S.quits.length,r=_q.apply(this,arguments);if(LA2.on)for(let i=n;i<S.quits.length;i++)S.quits[i].la2=1;return r}}
/* ==================== 題型元件：每個元件回傳與原引擎相容的 cfg（t／ps／hl／ok／go）==================== */
LA2.ACT={
 pick:(s,l)=>FL.cPick('word',l.n,{pkN:l.p.n,pkDist:l.p.dist}),
 typePic:(s,l)=>({...P40.cfg(1,l.n),ok:()=>LA2.cnt(c=>c.zy&&c.img,'有圖片和注音的詞彙'),la2f:c=>c.zy&&c.img}),
 typeListen:(s,l)=>({...FL.cTyped('listen',l.n,{p:1,f:0,cap:0}),la2view:'listen',zg:'self',la2f:c=>!!c.zy}),
 typeWord:(s,l)=>({...P40.cfg(4,l.n),la2view:'word',la2f:c=>!!c.zy}),
 name:(s,l)=>{const p=l.p;return{...FL.cSpeak('obj',l.n,{hints:p.hints,auto:p.auto,sw:p.sw,step:p.step}),ok:()=>LA2.cnt(LA2.fName,'有圖片的名詞'),la2f:LA2.fName}},
 pickSay:(s,l)=>{const p=l.p;return{t:l.n,ps:{pkN:p.n,pkDist:p.dist,hints:p.hints,auto:p.auto,sw:p.sw,step:p.step,fade:0},la2f:LA2.fName,ok:()=>LA2.cnt(LA2.fName,'有圖片的名詞'),go:LA2.goPickSay}}};
LA2.fName=c=>!!c.img&&PH.ok(c,'speak','obj');
LA2.pool=()=>{const b=S.lrn?LRN.words(pool()):pool();return b};
LA2.cnt=(f,t)=>{const n=new Set(LA2.pool().filter(f).map(c=>c.id)).size;return n?{ok:true,n}:{ok:false,n:0,msg:'目前的教材範圍沒有'+t}};
LA2.cfg=(s,l)=>LA2.built(l)?LA2.ACT[l.act](s,l):FL.cNA('這個題型還在準備');
/* 綜合：聽詞選圖 → 說詞。兩個步驟分別記錄，獎勵只在最後一步發一次 */
LA2.goPickSay=()=>{const b=LA2.pool().filter(LA2.fName),sn=SNAP.pick(b),ws=sn?sn.cards:shuffle(b).slice(0,+S.set.n||5);if(!ws.length)return false;
 const items=[];ws.forEach((c,i)=>{items.push({...c,_step:'pick',_sub:'word',_fw:i,_la2:{step:1,of:2}});items.push({...c,_step:'speak',_sub:'obj',_fw:i,_la2:{step:2,of:2,heard:true}})});
 S.set.mix=false;S.set.mode='listen';PH.m0=null;PH.qq={items,flow:true};save();startRound();return true};
/* 原引擎挑題時只挑這個元件可用的詞 */
{const _c=PH.cards;PH.cards=function(cs){const r=LA2.cur(),f=r&&FL.run&&FL.run.cfg&&FL.run.cfg.la2f;if(f&&!PH.qq)cs=cs.filter(f);return _c.call(this,cs)}}

/* ==================== 本輪狀態、獎勵、紀錄 ==================== */
LA2.cur=()=>FL.run&&FL.run.la2||null;
{const _s=FL.star;FL.star=function(){return LA2.on?LA2.C.params.rewardPerQuestion:_s.apply(this,arguments)}}
{const _a=FL.award;FL.award=function(){const x=G.cur&&G.cur._la2;if(LA2.cur()&&x&&x.step<x.of)return 0;return _a.apply(this,arguments)}}
/* 綜合題只有最後一步才算整題的獎勵；中間步驟不給鼓勵星，避免重複發放 */
{const _e=FL.encourage;FL.encourage=function(rec){const x=G.cur&&G.cur._la2;if(LA2.cur()&&x&&x.step<x.of)return;return _e.apply(this,arguments)}}
{const _c=RE.close;RE.close=function(){const r0=RE.cur,rv=LA2.on&&!LA2.cur()&&LA2.revOn,it=G&&G.cur&&r0&&G.cur.id===r0.cid?G.cur._la2:null,rec=_c.apply(this,arguments);try{const L=LA2.cur();if(rec&&L){rec.ext=rec.ext||{};
  rec.ext.la2={v:LA2.C.version,mode:L.mode,st:L.sid,level:L.lv,lid:((LA2.lv(LA2.st(L.sid),L.lv)||{}).lid)||undefined,act:L.act,step:it?it.step:1,of:it?it.of:1,heard:!!(it&&it.heard)};
  /* 剛聽過完整詞彙才說：不當作「自主提取」的證據 */
  if(it&&it.heard)rec.independent=false}else if(rec&&rv){rec.ext=rec.ext||{};rec.ext.la2={v:LA2.C.version,mode:FL.modeOf(),st:'REV',level:0,act:rec.game,step:1,of:1,heard:false}}}catch(e){console.warn('LA2 rec',e)}return rec}}
/* 紀錄的任務代號保留原題型（分析沿用），新站別與層級存在 ext.la2 */
/* 智慧出題會自動插入「聽詞認識」教學卡、混入其他題型，等於先念出答案。新版站別只出所選層級的題型；選詞順序仍依系統推薦。 */
{const _o=SM.on;SM.on=function(){return LA2.cur()?false:_o.apply(this,arguments)}}
/* ==================== 既有題型的小修改（只在新版站別內生效）==================== */
LA2.view=()=>G&&G.on&&FL.run&&FL.run.cfg&&FL.run.cfg.la2view||'';
{const _z=ZG.level;ZG.level=function(){const z=G&&G.on&&FL.run&&FL.run.la2&&FL.run.cfg&&FL.run.cfg.zg;return z||_z.apply(this,arguments)}}
{const _s=showK;showK=function(reveal){const r=_s.apply(this,arguments);try{const v=LA2.view(),m=$('#mid');if(v){const p=$('#mid #pic');if(p)p.remove()}if(m)m.classList.toggle('la2c1',!!v)}catch(e){}return r}}
/* 聽音打字：卡住時可以聽「下一個音」（部分提示，記為注音提示；不提供完整注音）。原本的提示鈕在這個題型不能用，所以換掉。 */
LA2.zyHint=()=>{if(LA2.view()!=='listen'||G.lock||!K||K.ci>=K.seq.length)return;const it=ZG.curItem();if(!it)return;G.used.zy=true;G.h.p=(G.h.p||0)+1;try{K.hlog.push({t:'la2',stages:['聽下一個音'],cost:0,ded:0,auto:0})}catch(e){}RE.hint('zy_stage',{stages:['聽下一個音'],cost:0,deducted:0,auto:0});ZQ.play([it]);foc()};
{const _b=kBot;kBot=function(){const r=_b.apply(this,arguments);try{if(LA2.view()==='listen'){const g=$('#bot .hzg');if(g){g.innerHTML='<button id="la2h" class="btn alt" onclick="LA2.zyHint()">💡 聽下一個音</button>'}else $('#bot').insertAdjacentHTML('beforeend','<button id="la2h" class="btn alt" onclick="LA2.zyHint()">💡 聽下一個音</button>')}}catch(e){console.warn('LA2 kBot',e)}return r}}
{const _q=showQ;showQ=function(){const r=_q.apply(this,arguments);try{if(!LA2.view()){const m=$('#mid');if(m)m.classList.remove('la2c1')}}catch(e){}return r}}
{const _h=home;home=function(){LA2.pass=null;const m=$('#mid');if(m)m.classList.remove('la2c1');return _h.apply(this,arguments)}}
{const _p=P37.tag;P37.tag=function(){_p.apply(this,arguments);try{const L=LA2.cur(),e=$('#lmbd');if(e&&L&&G.on){const s=LA2.st(L.sid);e.className='lm-'+L.mode;e.textContent=s.ic+' '+s.n+'｜學習層級 '+LA2.stars(L.lv);e.style.display='block'}}catch(x){}}}
{const _m=mbd;mbd=function(){const r=_m.apply(this,arguments);try{const L=LA2.cur(),e=$('#mbd');if(L&&e&&G.on)e.style.display='none';P37.tag()}catch(x){}return r}}

/* ==================== 學生流程：模式 → 站 → 層級 → 教材範圍與題數 → 開始 ==================== */
LA2.flow={
 toStations(mode){LA2.v={view:'stations',sid:null,lv:0};UI.mode=mode;FL.view='map';FL.st=null;UI.view='mode';home()},
 toLevels(sid){const s=LA2.st(sid);if(!s)return;LA2.v={view:'levels',sid,lv:0};UI.mode=s.mode;UI.view='mode';home();LA2.top()},
 toSetup(sid,k){const s=LA2.st(sid),l=LA2.lv(s,k);if(!l||!LA2.built(l)||!LA2.enabled(s,l))return;LA2.mem().lv[sid]=k;save();LA2.v={view:'setup',sid,lv:k};home();LA2.top()},
 back(){const v=LA2.v;if(v.view==='setup')LA2.flow.toLevels(v.sid);else LA2.flow.toStations(FL.modeOf())}};
LA2.top=()=>{try{const m=$('#mid');if(m)m.scrollTop=0;window.scrollTo(0,0)}catch(e){}};
/* 日後由地圖或夥伴分類進入時使用：LA2.enter({mode,range,dim,sel}) 先設定教材範圍，再進站別頁 */
LA2.enter=o=>{o=o||{};const m=FL.mem();LA2.entry=o.from||null;if(o.range)m.range=o.range;if(o.dim){m.dim=o.dim;m.sel={...(m.sel||{}),[o.dim]:o.sel||[]};m.cat='sel'}save();UI.pick(o.mode||'quiet')};
/* 每位學生各自記住各站的學習層級；和獎勵星星（S.rw.stars）、舊版五星（ext.fl.star）是不同欄位 */
LA2.mem=()=>{const p=LRN.cur();p.ext=p.ext||{};const nw=!p.ext.la2,x=p.ext.la2=p.ext.la2||{lv:{}};x.lv=x.lv||{};
 if(x.a01!==2){if(!nw&&x.lv.A01!=null){LA2.migBak('backup-la2lv-a01v2-'+(p.id||'p'),{lv:{...x.lv},at:Date.now()});x.lv.A01={1:1,2:1,3:2}[x.lv.A01]||1}x.a01=2}return x};
LA2.chk=(s,l)=>{if(!LA2.enabled(s,l))return{ok:false,msg:'老師已停用'};if(!LA2.built(l))return{ok:false,soon:1,msg:'準備中'};const m=FL.mem();if((m.range||'rec')==='pick')FL.migDim();return FL.chk(LA2.cfg(s,l),m.range||'rec',m.cat||'all')};
LA2.back=t=>`<p class="bk"><button class="btn alt" onclick="${t==='home'?'UI.navTo(1)':'LA2.flow.back()'}">← ${t==='home'?'回首頁':'上一步'}</button></p>`;
LA2.head=m=>P37.band(m,'',0).replace('｜</span>','</span>');
LA2.stationsHtml=()=>{const mode=FL.modeOf(),M=LA2.mode(mode);
 return `<div class="hm3 md3 lm-${mode}">${LA2.back('home')}<h2>${M.ic} ${M.n}</h2><p class="hq2">選一站開始，每一站都可以自由選擇</p>${UI.packNote()}<div class="la2g">${LA2.of(mode).map(s=>{
  const ok=s.levels.filter(l=>LA2.enabled(s,l)&&LA2.built(l)).length,en=LA2.enabled(s);
  return `<button class="la2c ${ok?'':'off'}" data-st="${s.id}" ${en&&ok?`onclick="LA2.flow.toLevels('${s.id}')"`:'disabled'}><span class="la2i" aria-hidden="true">${s.ic}</span><span class="la2t"><b>${esc(s.n)}</b><span>${esc(s.d)}</span><em>${ok?'學習層級：'+s.levels.filter(l=>LA2.enabled(s,l)&&LA2.built(l)).map(l=>LA2.stars(l.star)).join('、'):en?'準備中':'老師已停用'}</em></span></button>`}).join('')}</div>${LA2.quickHtml(mode)}</div>`};
/* 原有的「複習學過的詞彙」入口 */
LA2.quickHtml=mode=>{try{const n=VP.quickCands(mode).length;return n?`<p class="hmf"><button class="btn alt" onclick="VP.quick()">🔁 複習學過的詞彙（${n} 個）</button></p>`:''}catch(e){return''}};
LA2.levelsHtml=()=>{const s=LA2.st(LA2.v.sid),m=s.mode;
 return `<div class="hm3 md3 lm-${m}">${LA2.back()}<h2>${s.ic} ${esc(s.n)}</h2><p class="hq2">選一種練習方式</p><div class="la2g la2l n${s.levels.length}">${s.levels.map(l=>{const on=LA2.enabled(s,l)&&LA2.built(l);
  return `<button class="la2c ${on?'':'off'}" data-lv="${l.star}" ${on?`onclick="LA2.flow.toSetup('${s.id}',${l.star})"`:'disabled'}><span class="la2s" aria-label="學習層級 ${l.star}">${LA2.stars(l.star)}</span><span class="la2i" aria-hidden="true">${l.ic}</span><span class="la2t"><b>${esc(l.n)}</b><span>${esc(l.d)}</span>${on?'':`<em>${LA2.enabled(s,l)?'準備中':'老師已停用'}</em>`}</span></button>`}).join('')}</div></div>`};
/* 移除「系統推薦」（教師 2026-12-14）：系統推薦常出還沒學過的詞，學生答不出來。所有站的練習範圍只留「複習學過的詞彙」「自行選擇教材」。
   原本是系統推薦的學生，改成「自行選擇教材」；還沒選過教材的，先只選 Level 01（老師可以在練習設定頁再改）。舊的學習紀錄不變。 */
delete FL.RANGE.rec;
LA2.noRec=m=>{try{if(m&&(!m.range||m.range==='rec')){m.range='pick';if(!m.dim){const L=(MAT.dims().level||[]).filter(x=>x.words>0)[0];m.sel=m.sel||{theme:[],level:[],custom:[]};m.sel.custom=m.sel.custom||[];
  if(L){m.dim='level';m.sel.level=[L.id];m.cat='all'}}}}catch(e){console.warn('LA2 noRec',e)}return m};
{const _m=FL.mem;FL.mem=function(){return LA2.noRec(_m.apply(this,arguments))}}
LA2.setupHtml=()=>{const s=LA2.st(LA2.v.sid),l=LA2.lv(s,LA2.v.lv),mm=FL.mem(),rng=mm.range||'rec';if(rng==='pick')FL.migDim();
 const c=LA2.chk(s,l),w=MAT.wOf();
 return `<div class="hm3 md3 fsu lm-${s.mode}">${LA2.back()}<h2>${s.ic} ${esc(s.n)}　<small>${LA2.stars(l.star)} ${esc(l.n)}</small></h2>
 <div class="panel fpan"><h3>教材範圍</h3><div class="fseg">${Object.entries(FL.RANGE).map(([k,t])=>`<button class="fn ${k===rng?'on':''}" onclick="FL.setRange('${k}')" aria-pressed="${k===rng}">${t}</button>`).join('')}</div>${rng==='pick'?FL.catHtml():''}
 <h3>練習題數</h3><div class="fseg">${LA2.C.params.counts.map(k=>`<button class="fn ${w===k?'on':''}" onclick="FL.setW(${k})" aria-pressed="${w===k}" ${c.ok&&c.n<k?'disabled':''}>${k} 題</button>`).join('')}<button class="fn ${w==='all'?'on':''}" onclick="FL.setW('all')" aria-pressed="${w==='all'}">全部</button></div>
 <div id="fl_sum">${LA2.sumHtml()}</div><p class="fgo"><button class="btn go fgob" id="fl_go" onclick="LA2.go()" ${LA2.canGo()?'':'disabled'}>▶ 開始練習</button></p></div></div>`};
LA2.sumHtml=()=>{const s=LA2.st(LA2.v.sid),l=LA2.lv(s,LA2.v.lv),c=LA2.chk(s,l);if(!c.ok)return `<p class="fdesc" style="color:#b8322b">${esc(c.msg||'目前沒有可用教材')}</p>`;const k=LA2.num(c.n);
 return `<p class="fdesc">目前範圍有 <b>${c.n}</b> 個可以練習的詞語，這次練習 <b>${k}</b> 題${l.act==='pickSay'?'（每題有兩個步驟）':''}。</p>`};
/* 題數不會超過實際可用教材 */
LA2.num=n=>{const w=MAT.wOf();return w==='all'?n:Math.max(1,Math.min(+w||5,n))};
LA2.canGo=()=>{const s=LA2.st(LA2.v.sid),l=LA2.lv(s,LA2.v.lv);return LA2.chk(s,l).ok};
{const _p=FL.part;FL.part=function(){if(!LA2.on)return _p.apply(this,arguments);if(LA2.v.view!=='setup')return;const e=$('#fl_sum'),b=$('#fl_go');if(e)e.innerHTML=LA2.sumHtml();if(b)b.disabled=!LA2.canGo();const c=$('#fl_selc');if(c&&FL.mem().dim&&FL.mem().dim!=='sp')c.textContent=FL.selSum(FL.mem().dim)}}
LA2.go=()=>LA2.start(LA2.v.sid,LA2.v.lv);
LA2.start=(sid,k)=>{const s=LA2.st(sid),l=LA2.lv(s,k);if(!s||!l||!LA2.enabled(s,l)||!LA2.built(l))return false;
 const c=LA2.chk(s,l);if(!c.ok){alert(c.msg||'目前沒有可用教材');return false}
 S.set.lm=s.mode;V2.noMic=false;
 /* 需要麥克風的模式先處理「啟用麥克風」畫面，再開始，避免這一輪的設定被清掉 */
 const cfg=LA2.cfg(s,l),m=FL.mem(),n=LA2.num(c.n);
 const run=()=>{UI.origin={view:'mode',mode:s.mode};FL.sticky=null;
  FL.begin({st:s.legacy,mode:s.mode,star:k,n,w:{want:MAT.wOf()==='all'?'all':n,avail:c.n,dim:m.range==='pick'?m.dim:null,cats:null},range:m.range||'rec',cat:m.cat||'all',veh:FL.vehFor(k),ps:cfg.ps||null,hl:cfg.hl||null,gen:null,t:cfg.t,cfg,act:null,enc:{},tot:0,la2:{mode:s.mode,sid,lv:k,act:l.act}});
  let ok=false;try{ok=cfg.go()!==false}catch(e){console.error('LA2.start',e)}
  if(!ok||!G.on){FL.restore();FL.run=null;UI.origin=null;home()}return ok};
 const mic=LA2.mode(s.mode).mic;if(mic&&V2.micAllowed()&&!V2.prepDone&&!V2.noMic){V2.prep(run);return true}
 return run()};
/* ==================== 接到首頁與導覽 ==================== */
if(LA2.on){
 LA2.C.modes.forEach(m=>{const L=UI.LM[m.id];if(L){L.n=m.n;L.ic=m.ic;L.s=m.d}});
 {const _p=UI.pick;UI.pick=function(k){LA2.v={view:'stations',sid:null,lv:0};return _p.apply(this,arguments)}}
 {const _m=UI.modeHtml;UI.modeHtml=function(){const k=FL.modeOf();UI.mode=k;const s=LA2.st(LA2.v.sid);if(LA2.v.sid&&(!s||s.mode!==k))LA2.v={view:'stations',sid:null,lv:0};
  try{return LA2.v.view==='setup'?LA2.setupHtml():LA2.v.view==='levels'?LA2.levelsHtml():LA2.stationsHtml()}catch(e){console.error('LA2',e);return '<div class="box"><h3>這個畫面暫時打不開</h3><p>學習紀錄沒有遺失，請回首頁再試一次。</p><button class="btn go" onclick="UI.navTo(1)">回首頁</button></div>'}}}
 /* 其他地方呼叫「開第 n 站」時，改到新版的站別頁（只帶到同模式，不自動對應層級） */
 FL.open=st=>{LA2.v={view:'stations',sid:null,lv:0};UI.view='mode';UI.mode=FL.modeOf();home()};
 {const _o=arrOther;arrOther=function(){LA2.v={view:'stations',sid:null,lv:0};return _o.apply(this,arguments)}}
 FL.extras=()=>[];
 /* ---------- 舊六站不再使用：所有出題都要經過這裡，只放行新版站別與「複習學過的詞彙」---------- */
 LA2.REV={pick:['word'],speak:['obj'],key:[undefined]};
 LA2.revOk=q=>!!q&&q.flow&&Array.isArray(q.items)&&q.items.length>0&&q.items.every(c=>c&&!c._la2&&LA2.REV[c._step]&&LA2.REV[c._step].includes(c._sub));
 LA2.toNew=()=>{PH.qq=null;try{PH.restore()}catch(e){}if(FL.run){FL.restore();FL.run=null}G.on=false;LA2.revOn=false;document.querySelectorAll('.ov,#arr').forEach(e=>e.remove());const t=$('#tch');if(t&&!t.classList.contains('hide'))tab(1);LA2.flow.toStations(FL.modeOf());return false};
 {const _b=FL.begin;FL.begin=function(){const x=_b.apply(this,arguments);LA2.pass=FL.run&&FL.run.la2?FL.run:null;return x}}
 {const _s=startRound;startRound=function(){const q=PH.qq;
  if(LA2.revOk(q)){if(FL.run){FL.restore();FL.run=null}LA2.pass=null;LA2.revOn=true;return _s.apply(this,arguments)}
  if(FL.run&&FL.run.la2&&LA2.pass===FL.run){LA2.revOn=false;return _s.apply(this,arguments)}
  return LA2.toNew()}}
 {const _g=arrAgain;arrAgain=function(){if(!LA2.revOn||FL.run)return _g.apply(this,arguments);arrClose();if(!VP.quickCands(FL.modeOf()).length||VP.quick()===false)LA2.toNew()}}
 {const _v=VP.stepFor;VP.stepFor=function(){const r=_v.apply(this,arguments);return r&&LA2.REV[r.step]&&LA2.REV[r.step].includes(r.sub)?r:null}}
 MAP.show=()=>LA2.toNew();RC.iaShow=()=>LA2.toNew();RC.start=()=>LA2.toNew();goV=()=>LA2.toNew();
 RC.sync=()=>{};   /* 舊版「今日學習」任務停用：不再自動完成、不再另外發獎勵 */
 /* 舊版中斷的練習不再接續 */
 {const _g=UI.rsGet;UI.rsGet=function(){const r=_g.apply(this,arguments);if(r&&!r.la2&&!(G&&G.on)){try{delete LRN.cur().ext.rs;save()}catch(e){}return null}return r}}
 /* 學習成果：加上這次的站別與學習層級 */
 {const _a=arrive;arrive=function(){const L=LA2.cur(),r=_a.apply(this,arguments);try{const h=L&&document.querySelector('#arr .arrinfo h1');if(h&&!$('#la2res')){const s=LA2.st(L.sid),l=LA2.lv(s,L.lv);h.insertAdjacentHTML('afterend',`<p id="la2res">${s.ic} ${esc(s.n)}｜學習層級 ${LA2.stars(L.lv)} ${esc(l.n)}</p>`)}}catch(e){}return r}}
 /* 中斷接續：記住站別與層級，接續時沿用同一個題型設定 */
 {const _s=UI.snap;UI.snap=function(){_s.apply(this,arguments);try{const L=LA2.cur(),p=LRN.cur(),rs=p&&p.ext&&p.ext.rs;if(L&&rs&&rs.rid===G.rid&&!rs.la2&&!G.flow){rs.la2={sid:L.sid,lv:L.lv};save()}}catch(e){}}}
 {const _r=UI.resume;UI.resume=function(){const rs=UI.rsGet();if(!rs||!rs.la2||!UI.rsOk(rs))return _r.apply(this,arguments);
  const s=LA2.st(rs.la2.sid),l=LA2.lv(s,rs.la2.lv);if(!s||!LA2.built(l)||!LA2.enabled(s,l)){UI.rsClear();alert('這個練習目前沒有開放，請重新選擇。');home();return false}
  const items=UI.rsCards(rs),x=rs.la2;UI.rsClear();S.set.lm=s.mode;V2.noMic=false;
  const run=()=>{const cfg=LA2.cfg(s,l),go0=cfg.go,pr=x.pair&&l.act==='pickSay';UI.origin={view:'home',mode:null};
   FL.begin({st:s.legacy,mode:s.mode,star:l.star,n:items.length,w:null,range:'rec',cat:'all',veh:FL.vehFor(l.star),ps:cfg.ps||null,hl:cfg.hl||null,gen:null,t:cfg.t,cfg,act:null,enc:{},tot:0,la2:{mode:s.mode,sid:s.id,lv:l.star,act:l.act}});
   S.set.mode=rs.set.mode;S.set.mix=false;if(rs.set.pks)S.set.pks=rs.set.pks;if(rs.set.sps)S.set.sps=rs.set.sps;PH.qq={items:pr?LA2.pairs(items):items,flow:!!pr};save();startRound();return true};
  if(LA2.mode(s.mode).mic&&!V2.prepDone){V2.prep(run);return true}return run()}}
}
/* ==================== 教師端：學習架構狀態表（只看狀態、停用；不能進入未完成題型）==================== */
LA2.count=()=>{const L=LA2.C.stations.flatMap(s=>s.levels.map(l=>({s,l})));return{modes:LA2.C.modes.length,st:LA2.C.stations.length,set:L.length,ready:L.filter(x=>LA2.built(x.l)).length,by:L.reduce((a,x)=>(a[x.l.impl]=(a[x.l.impl]||0)+1,a),{})}};
LA2.tog=(k,on)=>{let a=LA2.offList().filter(x=>x!==k);if(!on)a.push(k);S.set.la2off=a;save();tch()};
LA2.tHtml=()=>{const c=LA2.count();
 return `<div class="panel"><h3>🧱 學習架構（新版 12 站）</h3><p>已完成設定：<b>${c.st} 站、${c.set} 個學習層級</b>　可以正常作答：<b>${c.ready} 個</b></p>
 <p>${Object.entries(LA2.IMPL).map(([k,t])=>`${t} <b>${c.by[k]||0}</b>`).join('　｜　')}</p><small>還沒完成的題型，學生端只會看到「準備中」，不能進入。取消打勾＝對學生停用。可用教材依目前學生、全部教材計算。</small></div>`+
 LA2.C.modes.map(m=>`<div class="panel"><h3>${m.ic} ${m.n}</h3><div style="overflow-x:auto"><table class="lat" style="width:100%"><tr><th>啟用</th><th>學習站</th><th>層級</th><th>題型</th><th>狀態</th><th>可用教材</th><th>缺少教材／確認事項</th></tr>${LA2.of(m.id).flatMap(s=>s.levels.map((l,i)=>{const k=LA2.key(s.id,l.star),b=LA2.built(l),n=b?FL.withSrc('all',()=>{try{return LA2.cfg(s,l).ok()}catch(e){return{n:0}}}):null;
  return `<tr>${i?'':`<td rowspan="${s.levels.length}"><input type="checkbox" ${LA2.offList().includes(s.id)?'':'checked'} onchange="LA2.tog('${s.id}',this.checked)" aria-label="啟用 ${s.n}"></td><td rowspan="${s.levels.length}"><b>${s.ic} ${esc(s.n)}</b><br><small>${esc(s.goal)}</small></td>`}<td>${LA2.stars(l.star)} <input type="checkbox" ${LA2.offList().includes(k)?'':'checked'} onchange="LA2.tog('${k}',this.checked)" aria-label="啟用層級 ${l.star}"></td><td>${esc(l.n)}<br><small>提示：${esc(l.hint)}</small></td><td>${b?'✅':'⏳'} ${LA2.IMPL[l.impl]}${b?'':`<br><small>預定第 ${String(l.stage).padStart(2,'0')} 階段</small>`}</td><td>${n?(n.n||0)+' 個詞':'—'}</td><td><small>${[(l.gap||[]).map(g=>'缺：'+LA2.C.NEED[g]).join('<br>'),l.todo?esc(l.todo):'',l.spec?'待確認：'+esc(l.spec):'',l.ok?'✔ 已確認：'+esc(l.ok):''].filter(Boolean).join('<br>')||'—'}</small></td></tr>`})).join('')}</table></div></div>`).join('')};
if(LA2.on&&!P39.full){P39.G.splice(3,0,{k:'la2',n:'🧱 學習架構'});
 const _t=tch;tch=function(){if(sub!=='la2')return _t.apply(this,arguments);sub='cards';let r;try{r=_t.apply(this,arguments)}finally{sub='la2'}try{P39.bar()}catch(e){}const sp=$('#sp');if(sp){sp.innerHTML=LA2.tHtml()+'<div id="la2cl"></div>';if(window.LA2CL)LA2CL.show()}return r}}
(()=>{const st=document.createElement('style');st.id='la2css';st.textContent=`
.la2g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;width:100%;margin:6px 0}
.la2l.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
.la2c{display:flex;align-items:center;gap:14px;background:#fff;border:4px solid #cfe3ff;border-radius:22px;padding:16px;min-height:120px;text-align:left;cursor:pointer;font:inherit;color:inherit}
.la2c:not(:disabled):hover,.la2c:focus-visible{border-color:#2f6fe4}.la2c.off{opacity:.55;cursor:default;background:#f1f3f6}
.la2l .la2c{flex-direction:column;text-align:center;min-height:210px;justify-content:center;gap:8px}
.la2i{font-size:clamp(34px,5vw,56px);line-height:1.1}.la2s{font-size:30px;color:#2f6fe4;letter-spacing:4px}
.la2t{display:flex;flex-direction:column;gap:4px}.la2t b{font-size:clamp(20px,2.4vw,28px)}.la2t>span{font-size:clamp(15px,1.7vw,19px)}.la2t em{font-style:normal;font-size:15px;color:#5b6675}
#la2res{font-size:20px;font-weight:700;margin:2px 0 8px}
body.ig #mid.la2c1{flex-direction:column}
@media (max-width:620px){.la2g,.la2l.n3{grid-template-columns:1fr;gap:10px}.la2c,.la2l .la2c{min-height:84px;padding:10px 14px;flex-direction:row;text-align:left;justify-content:flex-start}.la2s{font-size:20px;min-width:74px;letter-spacing:1px}.la2i{font-size:32px}}
@media (max-height:520px){.la2c,.la2l .la2c{min-height:0;padding:8px 12px}.la2i{font-size:30px}}`;document.head.appendChild(st)})();
