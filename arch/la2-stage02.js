/* 詞彙特快車｜第 02 階段：基礎題型整合（提示、回饋、教材篩選、進度、中斷接續）
   都是包裝 la2-app.js 與原引擎的函式；window.__LA2_OFF 時完全不作用。數值放在 learning-architecture-v2.js。 */
if(LA2.on){
/* ---------- ① 看圖說詞的教材：只出名詞（詞性取自語言屬性；老師自訂、沒有填詞性的圖卡照常可用）---------- */
{const f=LA2.fName;LA2.fName=c=>{if(!f(c))return false;const p=cxOf(c).pos;return p==='名詞'||(!p&&!c.lib)}}
/* ---------- ② 選圖題的提示：一個按鈕，一次給一步（順序由層級設定 p.ph 決定）---------- */
LA2.curLv=()=>{const r=LA2.cur();return r?LA2.lv(LA2.st(r.sid),r.lv):null};
LA2.PH={P1:['慢慢想','P1'],P2:['聽線索','P2'],P4:['指出答案','P4_show']};
LA2.phOrder=()=>{const l=LA2.curLv(),a=l&&l.p.ph||LA2.C.params.pickHints,h=PS().hon||{};return a.filter(k=>LA2.PH[k]&&h[k==='P4'?'P4v':k]!==0&&h[k==='P4'?'P4v':k]!==false&&(k!=='P2'||PH.sem(G.cur,G.pk&&G.pk.sub==='use')))};
LA2.phNext=()=>{const u=RE.cur?RE.cur.hints.map(h=>h.type):[];return LA2.phOrder().find(k=>!u.includes(LA2.PH[k][1]))||null};
LA2.phGo=()=>{if(!G.on||G.lock||S.set.mode!=='pick')return;const k=LA2.phNext();if(k)PICK.hint(k);LA2.phUi()};
LA2.phUi=()=>{const b=$('#la2ph');if(!b)return;const k=G.on&&G.cur&&G.pk?LA2.phNext():null;b.disabled=!k||G.lock;b.textContent=k?'💡 提示':'💡 提示用完了';b.title=k?LA2.PH[k][0]:'';b.classList.toggle('la2glow',!!k&&!G.lock&&!!(LA2.curLv()&&LA2.curLv().p.nudge)&&(G.wc||0)>0)};
PICK.bot=()=>{$('#bot').innerHTML=`<div id="msg"></div><div class="row"><button id="la2ph" class="btn alt" onclick="LA2.phGo()">💡 提示</button>${S.set.sk===false?'':'<button class="btn alt sm" onclick="hSkip()">⏭ 跳過</button>'}</div>`;LA2.phUi()};
{const _s=PICK.show;PICK.show=function(){const r=_s.apply(this,arguments);try{LA2.phUi()}catch(e){console.warn('LA2 ph',e)}return r}}
/* 選錯時的回饋：用平穩的顏色；引導層級會說明可以按提示 */
{const _c=PICK.choose;PICK.choose=function(){const n=G.tries,r=_c.apply(this,arguments);try{if(G.on&&!G.lock&&S.set.mode==='pick'&&G.tries>n){const m=$('#msg'),l=LA2.curLv();if(m){m.style.color='#2f6fe4';m.textContent=l&&l.p.nudge&&LA2.phNext()?'再聽一次，也可以按提示':'再聽一次，再選選看'}LA2.phUi()}}catch(e){}return r}}
/* ---------- ③ 自主辨認：相似的干擾圖逐步加入（前面幾題一般，後面才相似）---------- */
{const _b=PICK.build;PICK.build=function(){const l=LA2.curLv(),ps=FL.run&&FL.run.ps;if(!l||l.p.dist!=='step'||!ps)return _b.apply(this,arguments);
 const o=ps.pkDist;ps.pkDist=G.i<Math.ceil(G.n*LA2.C.params.stepEasy)?'mix':'near';try{return _b.apply(this,arguments)}finally{ps.pkDist=o}}}
/* ---------- ④ 左上角的步驟燈號：只顯示這一題真的要做的事 ---------- */
V2.tasks=()=>{const m=S.set.mode,x=G&&G.cur&&G.cur._la2,p=x&&x.of>1?['①','②'][x.step-1]+' ':'';
 if(m==='pick')return[['listen','👂 '+p+'聽'],['pick','🖼 選']];
 if(m==='speak')return[['oral','🎤 '+p+'口語']];
 if(m==='spell')return[['type','⌨ 打']];
 return[['listen','👂 聽'],['type','⌨ 打']]};
/* ---------- ⑤ 綜合題：進度與完成題數以「整題」計算，不是步驟 ---------- */
LA2.two=()=>!!(LA2.cur()&&LA2.cur().act==='pickSay');
{const _j=journey;journey=function(done,n){const r=_j.apply(this,arguments);try{const e=$('#prog .jqs');if(e&&G.on&&LA2.two())e.textContent=Math.min(Math.floor(done/2)+1,n/2)+'/'+n/2}catch(e){}return r}}
{const _a=arrive;arrive=function(){const two=LA2.two(),k=S.rw.journeys.length,r=_a.apply(this,arguments);try{if(two){const b=document.querySelector('#arr .stats b');if(b)b.textContent=G.n/2;const J=S.rw.journeys;if(J.length>k&&!J[J.length-1].la2){const j=J[J.length-1];j.n=G.n/2;j.la2=1;save()}}}catch(e){console.warn('LA2 arr',e)}return r}}
/* ---------- ⑥ 綜合題中斷後可以接續：從還沒完成的那一題的第一步開始 ---------- */
LA2.pairs=ws=>ws.flatMap((c,i)=>[{...c,_step:'pick',_sub:'word',_fw:i,_la2:{step:1,of:2}},{...c,_step:'speak',_sub:'obj',_fw:i,_la2:{step:2,of:2,heard:true}}]);
{const _s=UI.snap;UI.snap=function(){_s.apply(this,arguments);try{if(!G||!G.on||!LA2.two()||!G.cur||!G.cur._la2)return;const p=LRN.cur(),L=LA2.cur();if(!p||!p.ext)return;
 const ids=G.q.slice(G.i).filter((c,i)=>c._la2&&(c._la2.step===1||i===0)).map(c=>c.id).filter((id,i,a)=>a.indexOf(id)===i);if(!ids.length||ids.some(id=>!byId(id)))return;
 const old=p.ext.rs;if(old&&old.rid===G.rid&&old.ids.length===ids.length)return;
 p.ext.rs={v:1,ts:Date.now(),rid:G.rid,set:{mode:'pick',mix:false,theme:S.set.theme,lm:S.set.lm},ids,done:Math.floor((G.done||0)/2),total:G.n/2,lid:p.id,la2:{sid:L.sid,lv:L.lv,pair:1}};save()}catch(e){console.error('LA2 snap',e)}}}
/* 「繼續上次的練習」寫出站名 */
{const _h=UI.rsHtml;UI.rsHtml=function(){const h=_h.apply(this,arguments);try{const r=UI.rsGet(),s=r&&r.la2&&LA2.st(r.la2.sid);return s&&h?h.replace(/<span>[^<]*<\/span>/,`<span>${esc(s.n)} ${LA2.stars(r.la2.lv)}，還剩 ${r.ids.length} 題（已完成的題目已保存）。</span>`):h}catch(e){return h}}}
{const st=document.createElement('style');st.textContent='.la2glow{outline:4px solid #f6c945;outline-offset:2px}';document.head.appendChild(st)}
}
