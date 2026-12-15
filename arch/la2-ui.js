/* 詞彙特快車｜教師 2026-12-03 要求的介面調整
   ① 學習站依難易度編號（站名前「1｜」等，設定在 learning-architecture-v2.js），排列：1 左上、2 左下、3 右上、4 右下；手機一欄由上到下。
   ② 每次隨機出題：原本「系統推薦」固定依順序，選 5 題永遠是同樣 5 個詞。新版層級改為隨機，且這個層級練得比較少的詞優先。
   ③ 遊戲中可以按「← 上一步」回到這個層級的設定畫面（會先確認，和「首頁」一樣）。 */
if(LA2.on){
const U={};window.LA2UI=U;
/* ---------- ② 隨機出題：這個層級練得少的詞先出，同樣次數的隨機 ---------- */
U.cnt=()=>{const L=LA2.cur(),m=new Map();if(!L)return m;for(const r of S.recs||[]){const x=r&&r.ext&&r.ext.la2;const id=r.itemId||r.cid;if(x&&x.st===L.sid&&LA2.lvOf(x)===L.lv&&id)m.set(id,(m.get(id)||0)+1)}return m};
/* 先排好順序（練得少的先、同次數隨機），再讓原本的程式「依這個順序」取前幾個 */
{const _p=SNAP.pick;SNAP.pick=function(cs){try{if(SNAP.on()&&!SNAP.s.ids&&LA2.cur()&&Array.isArray(cs)){const m=U.cnt(),o=S.set.order;
   const sorted=shuffle(cs.slice()).map((c,i)=>({c,i,n:m.get(c.id)||0})).sort((a,b)=>a.n-b.n||a.i-b.i).map(x=>x.c);
   S.set.order='seq';try{return _p.call(this,sorted)}finally{S.set.order=o}}}catch(e){console.warn('LA2 rand',e)}return _p.apply(this,arguments)}}
/* v23.20.0（教師 2026-12-15）：「複習學過的詞彙」也隨機出題、練得少的先出（原本這個範圍走舊的「到期複習」排程，依固定分數排序，常常照順序、出同一批詞）。
   新版學習站一律用上面的隨機規則；舊版的複習排程只留給舊功能。 */
{const _a=SM.active;SM.active=function(){try{if(LA2.cur())return false}catch(e){}return _a.apply(this,arguments)}}
/* ---------- ③ 遊戲中的「上一步」 ---------- */
U.back=()=>{const L=LA2.cur();if(!L)return;const go=()=>{const o=$('#hm');if(o)o.remove();G.paused=false;if(G.on&&!G.lock)quitLog();leave();try{LA2.flow.toSetup(L.sid,L.lv)}catch(e){}};
 if(!G.on||G.lock||$('#hm')){go();return}
 G.paused=true;G.pt=Date.now();ZQ.stop();if(V2.stp)V2.stopJudge();const o=document.createElement('div');o.className='ov';o.id='hm';
 o.innerHTML=`<div class="box"><h2>要回到上一步嗎？</h2><p>這一題還沒完成，會停在這裡。</p><button class="btn go" style="font-size:22px" onclick="hmGo(1)">繼續遊戲</button> <button class="btn alt" style="font-size:22px" onclick="LA2UI.go()">← 回上一步</button></div>`;document.body.appendChild(o);U.go=go};
{const _p=P37.tag;P37.tag=function(){const r=_p.apply(this,arguments);try{const sc=$('#scene');if(!sc)return r;let b=$('#la2bk');const on=!!(G.on&&LA2.cur());
  if(on&&!b){b=document.createElement('button');b.id='la2bk';b.className='btn alt';b.type='button';b.textContent='← 上一步';b.setAttribute('aria-label','回到上一步');b.onclick=()=>U.back();sc.appendChild(b)}if(b)b.style.display=on?'':'none'}catch(e){}return r}}
{const _l=leave;leave=function(){const r=_l.apply(this,arguments);try{const b=$('#la2bk');if(b)b.style.display='none'}catch(e){}return r}}
(()=>{const st=document.createElement('style');st.textContent=
 /* ① 學習站排列：1 左上、2 左下、3 右上、4 右下 */
 '.la2g:not(.la2l){grid-auto-flow:column;grid-template-rows:repeat(2,auto)}'+
 '@media (max-width:620px){.la2g:not(.la2l){grid-auto-flow:row;grid-template-rows:none}}'+
 '#la2bk{position:absolute;left:8px;top:6px;z-index:6;font-size:15px;padding:4px 12px;min-height:0;border-radius:999px;background:#fff;box-shadow:0 1px 4px #0002}';document.head.appendChild(st)})();
}
