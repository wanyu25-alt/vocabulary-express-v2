/* 詞彙特快車｜詞彙管理「隱藏／顯示」（教師 2026-12-03）
   詞彙管理每張圖卡原本有「編輯、複製、刪除」，「複製」改成「隱藏／顯示」。
   隱藏＝暫時不在練習中出現（題目、選項、連連看、短語圖卡、複習都不出現）；再按一次「顯示」就恢復。
   不刪除圖卡、不改詞彙資料，學習紀錄照常保留。隱藏清單存在 S.hideCards（以詞彙 ID 記錄，內建詞彙重新同步也不會消失）。 */
(()=>{
const H=c=>{try{return !!(c&&S.hideCards&&S.hideCards[c.id])}catch(e){return false}};window.LA2H=H;
/* 練習出題來源：全部經過 pool()，在這裡把隱藏的詞拿掉 */
{const _p=pool;pool=function(){const r=_p.apply(this,arguments);return Array.isArray(r)?r.filter(c=>!H(c)):r}}
/* 選圖題的干擾選項：萬一抽到隱藏的詞，換成其他有圖的詞 */
{const _b=PICK.build;PICK.build=function(c){const pk=_b.apply(this,arguments);try{if(pk&&pk.opts&&pk.opts.some(o=>!o.correct&&H(byId(o.cid)))){const used=new Set(pk.opts.map(o=>o.cid)),alt=shuffle(S.cards.filter(d=>d.img&&!d.part&&!H(d)&&!used.has(d.id)&&d.id!==c.id));
  pk.opts=pk.opts.map(o=>{if(o.correct||!H(byId(o.cid)))return o;const r=alt.shift();if(!r)return o;used.add(r.id);return{cid:r.id,img:r.img,imgId:WD.imgId(r),correct:false,gen:false}});pk.ci=pk.opts.findIndex(o=>o.correct)}}catch(e){console.warn('hide pick',e)}return pk}}
/* 首頁「複習學過的詞彙」 */
try{if(typeof VP!=='undefined'&&VP.quickCands){const _q=VP.quickCands;VP.quickCands=function(){const r=_q.apply(this,arguments);return Array.isArray(r)?r.filter(x=>!H(x&&x.c?x.c:x)):r}}}catch(e){}
/* ---------- 詞彙管理：「複製」改成「隱藏／顯示」 ---------- */
window.cardHide=id=>{S.hideCards=S.hideCards||{};if(S.hideCards[id])delete S.hideCards[id];else S.hideCards[id]=1;
 try{if(window.LA2MT)LA2MT._all=null;if(window.LA2PH)LA2PH._all=null}catch(e){}save();const y=scrollY;lst();scrollTo(0,y)};
{const _l=lst;lst=function(){const r=_l.apply(this,arguments);try{document.querySelectorAll('#cl button[onclick^="cardDup("]').forEach(b=>{const id=(b.getAttribute('onclick').match(/cardDup\('([^']+)'\)/)||[])[1];if(!id)return;const c=byId(id),h=H(c);
   b.setAttribute('onclick',`cardHide('${id}')`);b.textContent=h?'👁 顯示':'🙈 隱藏';b.title=h?'恢復：練習時會出現':'暫時隱藏：練習時不出現';b.className='btn '+(h?'go':'alt');
   const card=b.closest('.card,.mini,div');if(card){card.classList.toggle('hid',h);if(h&&!card.querySelector('.hidtag'))b.insertAdjacentHTML('beforebegin','<span class="hidtag">已隱藏（練習時不出現）</span><br>')}});
  const n=Object.keys(S.hideCards||{}).filter(id=>byId(id)).length,p=document.getElementById('cl');const hn=document.getElementById('hidn');if(hn)hn.querySelector('b').textContent=n;else if(p)p.insertAdjacentHTML('beforebegin',`<p id="hidn"><small>目前隱藏 <b>${n}</b> 張圖卡（練習時不出現；按「顯示」恢復）</small></p>`)}catch(e){console.warn('hide lst',e)}return r}}
const st=document.createElement('style');st.textContent='#cl .hid{outline:3px dashed #b0b8c4;outline-offset:-3px;background:#f4f6f9}#cl .hid img{filter:grayscale(1);opacity:.5}#cl .hid>*:not(button):not(.hidtag){opacity:.6}.hidtag{display:inline-block;margin:2px 0;padding:1px 8px;border-radius:999px;background:#eef1f5;color:#5a6472;font-size:13px}';document.head.appendChild(st);
})();
