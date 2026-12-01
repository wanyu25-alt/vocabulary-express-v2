/* 詞彙特快車｜清除舊版（六站）學習紀錄。只能由教師在後台「🧱 學習架構」自己按，不會自動執行。
   順序：完整備份下載成功 → 輸入「清除」→ 存還原點並讀回核對 → 寫入新資料並讀回核對；任何一步失敗就停止並恢復原狀。
   清除：沒有新版標記的作答紀錄與離開紀錄、由它們累計的複習資料與舊任務進度。
   保留：新版紀錄、星星與收藏（rw）、老師手動標記的熟練／加強（mst、mflag）、生活觀察、教師補充與設定、所有教材。 */
window.LA2CL=(()=>{
const KEY='backup-before-la2-clean',C=x=>x==null?x:JSON.parse(JSON.stringify(x));
const J=x=>JSON.stringify(x),D=id=>id===S.lrn.cur?S:(S.lrn.store[id]=S.lrn.store[id]||perDef());
const isNew=r=>!!(r&&r.ext&&r.ext.la2);
/* 舊格式的作答歷程（logs）沒有標記時，用「同一個詞、同一時間」對應新版作答紀錄 */
const keepLog=(l,recs)=>!!l.la2||recs.some(r=>r.itemId===l.cid&&Math.abs(r.ts-(l.te||l.t))<3000);
const RC0=['daily','active','lastSug','cancelled'];
const split=d=>{const recs=(d.recs||[]).filter(isNew);return{recs,logs:(d.logs||[]).filter(l=>keepLog(l,recs)),quits:(d.quits||[]).filter(q=>keepLog(q,recs))}};
const stat=()=>S.lrn.list.map(p=>{const d=D(p.id),k=split(d),o=x=>(d[x]||[]).length-k[x].length;return{id:p.id,name:p.name,arch:!!p.archived,old:o('recs'),neu:k.recs.length,oldLog:o('logs')+o('quits'),
 other:Object.keys(d.rv||{}).some(id=>!k.recs.some(r=>r.itemId===id))}});
/* 複習資料：只用保留下來的新版紀錄，依現有規則重新累計 */
const rebuild=recs=>{const keep=S.rv;S.rv={};try{recs.forEach(rec=>{try{REV.upd(rec)}catch(e){}const rv=S.rv[rec.itemId]=S.rv[rec.itemId]||{teach:0,assess:0,ok:0,last:0};if(rec.purpose==='assess')rv.assess++;else rv.teach++;if(rec.outcome==='correct')rv.ok++;rv.last=rec.ts;rv.lastOutcome=rec.outcome});return S.rv}finally{S.rv=keep}};
const fields=d=>({recs:d.recs||[],logs:d.logs||[],quits:d.quits||[],rv:d.rv||{},rounds:d.rounds||{started:0,completed:0}});
const extOf=p=>{const e=p.ext||{},o={};if(e.vp)o.vp={snap:e.vp.snap,log:e.vp.log,plans:e.vp.plans};if(e.rc){o.rc={};RC0.forEach(k=>o.rc[k]=e.rc[k])}if(e.rs&&!e.rs.la2)o.rs=e.rs;return C(o)};
const fresh=()=>{try{VP._k=null}catch(e){}try{MAT.bump()}catch(e){}};
const same=(a,b)=>J(a)===J(b);
const write=async()=>{LRN.sync();const x=await stored();return !!x&&S.lrn.list.every(p=>{const a=D(p.id),b=p.id===x.lrn.cur?x:x.lrn.store[p.id];return b&&same(fields(a),fields(b))&&same(a.rw,b.rw)})};
const st={step:'',msg:'',file:'',has:null,busy:false};
const allowed=()=>{try{return !ACL.need()}catch(e){return true}};
const begin=async()=>{if(st.busy||!allowed()||G.on)return false;if(await kvGet(KEY)){st.msg='上一次清除還可以復原。請先按「復原」或「不需要復原了」。';show();return false}
 if(!confirm('要清除所有學生的「舊版學習紀錄」嗎？\n\n下一步會先下載一份完整備份，還不會刪除任何東西。'))return false;
 st.busy=true;const before=IOP.last,t0=S.lastFullBackupAt||0;let ok=false;try{await ioExport('full');ok=!!IOP.last&&IOP.last!==before&&IOP.last.blob.size>0&&(S.lastFullBackupAt||0)>=t0&&!!S.lastFullBackupAt}catch(e){console.error('LA2CL',e)}
 st.busy=false;st.step=ok?'type':'';st.file=ok?IOP.last.name:'';st.msg=ok?'':'備份沒有成功，所以沒有清除任何資料。請重新整理網頁後再試。';show();return ok};
const cancel=()=>{st.step='';st.msg='已取消，沒有清除任何資料。';show()};
const run=async word=>{if(st.busy||st.step!=='type'||!allowed()||G.on)return false;if(String(word||'').trim()!=='清除'){st.msg='輸入的字不是「清除」，所以沒有清除任何資料。';show();return false}
 if(S.acl&&S.acl.h){const pin=($('#la2pin')||{}).value;if(!ACL.verify(pin)){st.msg='教師密碼不正確，沒有清除任何資料。';show();return false}}
 st.busy=true;const bak={v:1,at:Date.now(),exp:C(S.expLogs||null),by:{}},old={};
 try{LRN.sync();S.lrn.list.forEach(p=>{const d=D(p.id);bak.by[p.id]={name:p.name,data:C(fields(d)),ext:extOf(p)};old[p.id]={d:fields(d),ext:p.ext}});
  /* 先算好清除後的資料，和還原點一起存 */
  const next={};S.lrn.list.forEach(p=>{const d=D(p.id),k=split(d);next[p.id]={...k,rv:rebuild(k.recs),rounds:{started:0,completed:0}};bak.by[p.id].after={rv:C(next[p.id].rv)}});
  if(!(await kvPut(KEY,bak)))throw new Error('存不下還原點');const chk=await kvGet(KEY);if(!chk||!same(chk,bak))throw new Error('還原點核對不符');
  const exp=S.expLogs;
  try{S.lrn.list.forEach(p=>{Object.assign(D(p.id),next[p.id]);const e=C(p.ext||{});if(e.vp){e.vp.snap={};e.vp.log=[];e.vp.plans=[]}if(e.rc){const b=RC.blank();RC0.forEach(k=>e.rc[k]=b[k])}if(e.rs&&!e.rs.la2)delete e.rs;p.ext=e});if(S.expLogs)S.expLogs=[];fresh();
   if(!(await LA2CL._write()))throw new Error('寫入核對不符')}
  catch(e){S.lrn.list.forEach(p=>{Object.assign(D(p.id),old[p.id].d);p.ext=old[p.id].ext});if(exp)S.expLogs=exp;fresh();await save();await kvDel(KEY);throw e}
  try{ACL.log('清除舊版學習紀錄')}catch(e){}await save();st.step='';st.msg='已清除舊版學習紀錄。星星、收藏、教材和設定都保留。';st.busy=false;tch();return true}
 catch(e){console.error('LA2CL',e);st.busy=false;st.step='';st.msg='沒有清除：'+(e&&e.message||e)+'。資料維持原樣。';show();return false}};
const undo=async()=>{if(st.busy||!allowed()||G.on)return false;const b=await kvGet(KEY);if(!b)return false;if(!confirm('要把清除的舊紀錄放回來嗎？清除之後新增的練習紀錄也會保留。'))return false;st.busy=true;
 const key=l=>(l.t||0)+'|'+l.cid+'|'+(l.t0||0),join=(a,c,k)=>{const now=new Map(c.map(x=>[k(x),x])),h=new Set(a.map(k));return a.map(x=>now.get(k(x))||x).concat(c.filter(x=>!h.has(k(x))))};
 const old={};S.lrn.list.forEach(p=>old[p.id]={d:fields(D(p.id)),ext:p.ext});const exp=S.expLogs;
 try{S.lrn.list.forEach(p=>{const x=b.by[p.id];if(!x)return;const d=D(p.id),A=x.data,f=fields(d),rv=C(A.rv);
   Object.entries(f.rv).forEach(([id,v])=>{const a=x.after.rv[id];if(same(v,a))return;const o=rv[id];if(!o){rv[id]=v;return}const m={...o,...v};['teach','assess','ok','exposed'].forEach(k=>{if(o[k]!=null||v[k]!=null)m[k]=(o[k]||0)+(v[k]||0)-((a&&a[k])||0)});rv[id]=m});
   Object.assign(d,{recs:join(A.recs,f.recs,r=>r.id),logs:join(A.logs,f.logs,key),quits:join(A.quits,f.quits,key),rv,rounds:{...A.rounds,started:(A.rounds.started||0)+(f.rounds.started||0),completed:(A.rounds.completed||0)+(f.rounds.completed||0)}});
   const e=C(p.ext||{});if(x.ext.vp&&e.vp){e.vp.snap={...x.ext.vp.snap,...e.vp.snap};['log','plans'].forEach(k=>{if(x.ext.vp[k])e.vp[k]=x.ext.vp[k].concat(e.vp[k]||[])})}
   if(x.ext.rc&&e.rc)RC0.forEach(k=>{if(x.ext.rc[k]===undefined)delete e.rc[k];else e.rc[k]=x.ext.rc[k]});if(x.ext.rs&&!e.rs)e.rs=x.ext.rs;p.ext=e});
  if(b.exp)S.expLogs=b.exp.concat(S.expLogs||[]);fresh();if(!(await LA2CL._write()))throw new Error('寫入核對不符');await kvDel(KEY);st.busy=false;st.msg='已復原，舊版學習紀錄都放回來了。';tch();return true}
 catch(e){console.error('LA2CL',e);S.lrn.list.forEach(p=>{Object.assign(D(p.id),old[p.id].d);p.ext=old[p.id].ext});S.expLogs=exp;fresh();await save();st.busy=false;st.msg='復原沒有成功，還原點仍保留：'+(e&&e.message||e);show();return false}};
const drop=async()=>{if(!allowed())return false;if(!confirm('確定不需要復原了嗎？\n之後只能用下載的完整備份檔還原。'))return false;await kvDel(KEY);st.msg='已移除還原點。';await show();return true};
const html=b=>{const L=stat(),n=L.reduce((a,x)=>a+x.old+x.oldLog,0);
 return `<div class="panel" style="border:2px solid #c9a0a0"><h3>🧹 清除舊版學習紀錄</h3><p>舊六站已不再使用。這裡可以清除<b>這台裝置</b>上所有學生的舊練習紀錄；每台 iPad 或電腦要各做一次。請先關閉其他開著這個網站的分頁。</p>
 <table class="lat"><tr><th>學生</th><th>舊版作答</th><th>新版作答（保留）</th></tr>${L.map(x=>`<tr><td>${esc(x.name)}${x.arch?'（已封存）':''}</td><td>${x.old}</td><td>${x.neu}</td></tr>`).join('')}</table>
 <p><b>會清除：</b>舊版作答與離開紀錄、由它們算出的熟悉度和複習安排、舊任務進度。清除後學習分析會只剩新版紀錄。<br><b>會保留：</b>星星、收藏、交通工具、學生名單、自訂圖卡與錄音、組合與句子、生活觀察、老師手動標記、所有設定。</p>
 ${st.msg?`<p id="la2clm" style="font-weight:700;color:#7a4a00">${esc(st.msg)}</p>`:''}
 ${b?`<p>上次清除：${new Date(b.at).toLocaleString('zh-TW',{hour12:false})}</p><button class="btn go" id="la2undo" onclick="LA2CL.undo()">↩ 復原剛才的清除</button> <button class="btn alt" id="la2drop" onclick="LA2CL.drop()">不需要復原了</button>`
 :st.step==='type'?`<p>備份已送到下載項目：<b>${esc(st.file)}</b>。請先確認「下載項目」裡有這個檔案。</p><p>確定要清除，請輸入「清除」兩個字：<input type="text" id="la2word" style="width:6em" autocomplete="off"> ${S.acl&&S.acl.h?'教師密碼 <input type="password" id="la2pin" style="width:6em"> ':''}<button class="btn red" id="la2run" onclick="LA2CL.run($('#la2word').value)">清除</button> <button class="btn alt" onclick="LA2CL.cancel()">取消</button></p>`
 :n||L.some(x=>x.other)?`<button class="btn red" id="la2cb" onclick="LA2CL.begin()">🧹 先備份，再清除舊紀錄</button>`:'<p>這台裝置沒有舊版學習紀錄。</p>'}</div>`};
const show=async()=>{const b=await kvGet(KEY),e=$('#la2cl');if(!e)return;e.innerHTML=html(b);if(st.msg||st.step)e.scrollIntoView({block:'end'})};
return{KEY,stat,begin,cancel,run,undo,drop,show,_write:write,st}})();
