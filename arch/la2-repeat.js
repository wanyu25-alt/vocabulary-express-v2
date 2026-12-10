/* 詞彙特快車｜依答題秒數決定同一個詞要再練幾次（教師 2026-12-10）
   原本：用了提示（含答錯後選項變淡）就排「不給提示再問一次」，每個詞最多再問 2 次（PH.sched），孩子覺得會的詞一直出現很煩。
   新規則（只限按鈕題：選圖、選詞、語意選擇、連連看；口語題：B01、B02、B03）：從題目念完、可以回答算起
     2 秒內第一次就對、沒提示 → 不重複；2～6 秒 → 再出 1 次；6～10 秒 → 2 次；超過 10 秒、先答錯或用了提示 → 3 次（最多）。
   重複題加在後面（間隔約 3 題，同一個詞不連續），新詞數不變；重複題 2 秒內第一次就對 → 後面還沒出的同一個詞取消。
   秒數沿用 la2-praise.js（LA2PZ.last）。新詞教學卡、打注音題維持原本做法。紀錄 ext.rep:{plan,ms}。 */
if(LA2.on&&window.LA2PZ){
const RP={F:'speed',pend:null};window.LA2REP=RP;
RP.on=()=>{try{const m=S.set.mode;return !!(G&&G.on&&G.cur&&(m==='pick'||m==='speak'))}catch(e){return false}};
RP.n=(clean,ms)=>!clean||ms==null?3:ms<=2000?0:ms<=6000?1:ms<=10000?2:3;
RP.gap=()=>{try{return Math.max(1,Math.min(8,+PS().fg||3))}catch(e){return 3}};
RP.isRep=c=>!!(c&&c._rt&&c._rt.from===RP.F);
/* 這一題的「單位」：選擇後表達（先選圖再說）是兩個項目，重複時整組重出 */
RP.unit=()=>{const c=G.cur,u=c._la2;if(u&&u.of===2&&u.step===2){const p=G.q[G.i-1];if(p&&p.id===c.id&&p._la2&&p._la2.step===1)return[p,c]}return[c]};
/* 還沒出的重複題取消 */
RP.cut=id=>{let k=0;for(let j=G.q.length-1;j>G.i;j--){const x=G.q[j];if(x&&x.id===id&&RP.isRep(x)){G.q.splice(j,1);k++}}G.n=Math.max(G.done+1,G.n-k);return k};
RP.plan=()=>{const d=LA2PZ.last;if(!d||d.key!==LA2PZ.k())return null;const pk=!!d.pick,wrong=!!(G.pk&&G.pk.ch&&G.pk.ch.some(x=>!x.ok)),clean=pk?(!!d.clean&&!wrong):!!d.tclean,ms=pk?d.ms:d.tms;return{clean,ms,n:RP.n(clean,ms)}};
/* 一個詞一次只排「下一個」重複題（約 3 題後），答完再排下一個 → 幾個詞的重複題會互相穿插；同一個詞盡量不連續，只剩這個詞時才連著出 */
RP.put=(unit,k,left)=>{const id=unit[unit.length-1].id,gap=RP.gap(),L=unit.length;let pos=Math.min(G.q.length,G.i+1+gap);
 while(pos<G.q.length&&((G.q[pos-1]||{}).id===id||(G.q[pos]||{}).id===id))pos++;
 G.q.splice(pos,0,...unit.map(x=>({...x,_rt:{of:null,n:k,from:RP.F,left}})));G.n+=L};
RP.sched=()=>{const c=G.cur,u=c._la2;if(u&&u.of===2&&u.step===1)return;   /* 選擇後表達的選圖步驟：等說完再算 */
 const p=RP.plan();if(!p)return;const unit=RP.unit();
 if(RP.isRep(c)){const left=c._rt.left||0;RP.pend={plan:0,ms:p.ms,rep:c._rt.n};
  if(p.clean&&p.ms!=null&&p.ms<=2000){RP.pend.cut=left;return}   /* 重複題 2 秒內第一次就對：剩下的不再出 */
  if(left>0)RP.put(unit.map(x=>{const y={...x};delete y._rt;return y}),c._rt.n+1,left-1);return}
 if(p.n>0)RP.put(unit,1,p.n-1);RP.pend={plan:p.n,ms:p.ms}};
/* 範圍內改用新規則；範圍外照舊 */
{const _s=PH.sched;PH.sched=function(){if(!RP.on())return _s.apply(this,arguments);G.fs=null;RP.pend=null;try{RP.sched()}catch(e){console.warn('LA2 repeat',e)}}}
{const _a=PH.after;PH.after=function(rec){try{if(rec&&RP.pend){rec.ext=rec.ext||{};rec.ext.rep={...RP.pend}}}catch(e){}RP.pend=null;return _a.apply(this,arguments)}}
}
