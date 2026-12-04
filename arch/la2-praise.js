/* 詞彙特快車｜「答對囉」只在「快又對」時才說（教師 2026-12-03 決定）
   原本每答對一題都有「音效＋老師語音『答對囉』」，孩子聽久了會疲乏，也會習慣高頻率的稱讚。
   新規則：有答案按鈕的題目（選圖、選詞、語意選擇、連連看、選擇後表達的選圖步驟），
   第一次就按對、沒有用提示，而且「題目唸完後 1 秒內」按下（題目還沒唸完就按也算），才說「答對囉」；
   其他答對只放音效。打注音、開口說的題目答對一律只放音效。過關、完成的語音（恭喜過關…）不變。
   作答紀錄加上 ext.praise:{fast,ms}（ms＝題目唸完到按下的毫秒數）。 */
if(LA2.on){
const PZ={MS:1000,base:0,key:'',last:null};window.LA2PZ=PZ;
PZ.k=()=>G.rid+':'+G.i;
PZ.pick=()=>{try{return !!(G&&G.on&&S.set.mode==='pick'&&G.pk)}catch(e){return false}};
/* 換題時：從題目出現的時間開始算（默讀模式不播題目，就從這裡算） */
PZ.sync=()=>{const k=PZ.k();if(PZ.key!==k){PZ.key=k;PZ.base=Date.now();PZ.ms=null}};
{const _s=PICK.show;PICK.show=function(){try{PZ.sync()}catch(e){}return _s.apply(this,arguments)}}
/* 題目（或連連看點到的詞）唸完時，重新開始計時；還在唸的時候按下也算「快」 */
{const _z=ZQ.play;ZQ.play=function(items,o){o=o||{};try{if(PZ.pick()){PZ.sync();const k=PZ.k(),e=o.end;o={...o,end:ok=>{try{if(PZ.key===k)PZ.base=Date.now()}catch(x){}e&&e(ok)}}}}catch(x){}return _z.call(this,items,o)}}
/* 按下答案的時間（第一次按下對的那一下） */
PZ.mark=()=>{try{if(PZ.pick()){PZ.sync();PZ.ms=ZQ.busy?0:Math.max(0,Date.now()-PZ.base)}}catch(e){}};   /* 在按下的當下算好（連連看最後一組會晚 0.7 秒才算答對） */
{const _c=PICK.choose;PICK.choose=function(){PZ.mark();return _c.apply(this,arguments)}}
if(window.LA2MT&&LA2MT.tap){const M=LA2MT,_t=M.tap;M.tap=function(){PZ.mark();return _t.apply(this,arguments)}}
/* 答對時判斷：第一次就對、沒有提示、1 秒內 */
{const _o=ok;ok=function(){let d=null;try{const pk=PZ.pick();if(pk)PZ.sync();
   const hint=!!(RE.cur&&RE.cur.hints&&RE.cur.hints.length)||!!(G.used&&(G.used.adult||G.used.zy||G.used.voice))||!!(G.pk&&(G.pk.aidM||G.pk.aidA));
   const ms=pk?(PZ.ms!=null?PZ.ms:Math.max(0,Date.now()-PZ.base)):null;
   d={key:PZ.k(),pick:pk,fast:pk&&!G.tries&&!hint&&ms!=null&&ms<=PZ.MS,ms}}catch(e){}
  PZ.last=d;const n=(S.recs||[]).length,r=_o.apply(this,arguments);
  try{if(d&&d.pick&&S.recs.length>n){const rec=S.recs[S.recs.length-1];rec.ext=rec.ext||{};rec.ext.praise={fast:!!d.fast,ms:d.ms}}}catch(e){}return r}}
/* 只攔「答對囉」；其他語音（再一次喔、恭喜過關…）完全不動 */
{const _a=AM.say;AM.say=function(k,o){o=o||{};if(k==='ok'&&!o.test){try{const d=PZ.last;if(G&&G.on&&!(d&&d.key===PZ.k()&&d.fast))return false}catch(e){}}return _a.call(this,k,o)}}
}
