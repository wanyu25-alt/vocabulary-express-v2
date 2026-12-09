/* 詞彙特快車｜後台「🛡 資料保護狀態」（教師 2026-12-09）
   起因：筆電 Chrome 關機、刪除瀏覽器後，學習紀錄全部不見。網站沒有伺服器，資料只存在「這台裝置的這個瀏覽器」，
   程式無法阻止瀏覽器把資料刪掉，唯一的保險是完整備份檔。這裡把狀態集中顯示在後台「📦 資料搬家與備份」最上方，
   並提供一鍵完整備份（沿用 ioExport('full')）與申請持久保存（沿用 BK.askPersist）。只讀狀態，不改任何資料。 */
if(LA2.on){
const SF={};window.LA2SAFE=SF;
SF.browser=()=>{const u=navigator.userAgent||'';
 if(/\bLine\//i.test(u))return{n:'LINE 內建瀏覽器',app:1};if(/FBAN|FBAV|Instagram|MicroMessenger/i.test(u))return{n:'App 內建瀏覽器',app:1};
 if(/SamsungBrowser/i.test(u))return{n:'三星瀏覽器'};if(/Edg\//.test(u))return{n:'Microsoft Edge'};if(/OPR\//.test(u))return{n:'Opera'};if(/Firefox|FxiOS/.test(u))return{n:'Firefox'};
 if(/CriOS|Chrome\//.test(u))return{n:'Google Chrome'};if(/Safari\//.test(u))return{n:'Safari'};return{n:'其他瀏覽器'}};
SF.dev=()=>{const u=navigator.userAgent||'';return /iPad|Macintosh.*Mobile|Macintosh/.test(u)&&navigator.maxTouchPoints>1?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':'裝置'};
SF.panel=()=>{let aud={learners:0,records:0,obs:0};try{aud=BK.audit()}catch(e){}const d=BK.days(),b=SF.browser(),bad=[];
 if(d==null)bad.push('還沒有做過完整備份');else if(d>=7)bad.push('距離上次完整備份已 '+d+' 天');
 if(b.app)bad.push('現在是在「'+b.n+'」裡面打開。App 裡面的網頁資料很容易被清掉，請改用 Chrome 或 Safari 打開');
 return `<div class="panel" id="sfsec" style="border:2px solid #2f6fe4;background:#f4f8ff"><h3 style="margin:0">🛡 資料保護狀態</h3>
 <p style="margin:6px 0">所有學習紀錄只存在<b>這台 ${esc(SF.dev())} 的 ${esc(b.n)}</b>裡，沒有存在網路上。</p>
 <table class="sft"><tr><td>個案／作答紀錄</td><td><b>${aud.learners}</b> 位個案、<b>${aud.records}</b> 筆作答紀錄、${aud.obs} 筆生活觀察</td></tr>
 <tr><td>上次完整備份</td><td>${d==null?'<b style="color:#b8322b">還沒有做過</b>':d===0?'<b style="color:#2d7a2d">今天</b>':'<b style="color:'+(d>=7?'#b8322b':'#2d7a2d')+'">'+d+' 天前</b>'}</td></tr>
 <tr><td>瀏覽器持久保存</td><td id="sf_p"><small>讀取中…</small></td></tr></table>
 <div id="sf_bad">${bad.map(x=>'<p class="sfbad">⚠️ '+esc(x)+'</p>').join('')}</div>
 <p style="margin:8px 0"><button class="btn go" onclick="LA2SAFE.backup()">⬇ 立即完整備份</button> <small>（下載一個檔案，含所有個案的學習紀錄與教材；請另存到 USB 或雲端硬碟）</small></p>
 <details><summary><b>什麼情況資料會不見？</b></summary><ul style="margin:4px 0">
 <li>在瀏覽器裡「清除瀏覽資料」並勾選「Cookie 和其他網站資料」。</li><li>移除（解除安裝）瀏覽器，或重灌電腦。</li>
 <li>Chrome 設定了「關閉所有視窗時清除 Cookie 和網站資料」（設定 → 隱私權和安全性 → 第三方 Cookie／網站資料）。</li>
 <li>學校電腦裝了還原卡或還原軟體：關機後會回到原本的狀態。</li><li>用無痕視窗、訪客模式，或在 LINE 等 App 裡面打開。</li>
 <li>換電腦、換瀏覽器：每個瀏覽器的資料是分開的。</li></ul>
 <p style="margin:4px 0"><b>建議：</b>每週按一次「立即完整備份」。資料不見時，到下面「匯入還原」選這個備份檔，就能找回來。</p></details></div>`};
SF.fill=()=>{BK.env().then(o=>{const e=$('#sf_p');if(!e)return;const mb=x=>x==null?'—':(x/1048576).toFixed(0)+' MB';
 const small=o.quota!=null&&o.quota<200*1048576;
 e.innerHTML=(o.persisted===true?'<b style="color:#2d7a2d">已開啟</b>（空間不足時，瀏覽器不會自己清掉；但手動清除或刪除瀏覽器仍會不見）':
  o.persisted===false?'<b style="color:#a0522d">尚未開啟</b>（空間不足時，瀏覽器可能自己清掉） <button class="btn alt sm" onclick="LA2SAFE.ask()">申請持久保存</button>':'這個瀏覽器無法查詢')+
  '<br><small>已用 '+mb(o.usage)+'</small>';
 if(small){const b=$('#sf_bad');if(b&&!b.querySelector('.sfin'))b.insertAdjacentHTML('beforeend','<p class="sfbad sfin">⚠️ 儲存空間上限特別小，可能是無痕視窗或訪客模式：關閉視窗後資料會不見</p>')}}).catch(()=>{})};
SF.ask=async()=>{const r=await BK.askPersist();alert(r?'已開啟持久保存。':'瀏覽器沒有同意。Chrome 通常要常常使用這個網站、或把它加入書籤後才會同意；這不影響使用，但請記得定期完整備份。');SF.fill()};
SF.backup=async()=>{try{await ioExport('full')}catch(e){console.warn('LA2 safe backup',e);alert('備份失敗，請再試一次')}try{const e=$('#sfsec');if(e){e.outerHTML=SF.panel();SF.fill()}}catch(e){}};
/* 放在「📦 資料搬家與備份」最上方（備份提醒的下面） */
{const _t=tIO;tIO=function(){const r=_t.apply(this,arguments);try{const sp=$('#sp');if(sp&&!sp.querySelector('#sfsec')){const rm=sp.firstElementChild&&/提醒/.test(sp.firstElementChild.textContent)?sp.firstElementChild:null;
   (rm?rm:sp).insertAdjacentHTML(rm?'afterend':'afterbegin',SF.panel());SF.fill()}}catch(e){console.warn('LA2 safe',e)}return r}}
(()=>{const st=document.createElement('style');st.textContent='.sft{width:100%;border-collapse:collapse;margin:4px 0}.sft td{text-align:left;padding:4px 6px;border-bottom:1px solid #d6dde8;vertical-align:top}.sft td:first-child{white-space:nowrap;color:#4a5a6e;width:8em}'+
 '.sfbad{margin:4px 0;padding:6px 10px;border-radius:8px;background:#fff0e0;border:1.5px solid #d9822b;color:#8a3b00;font-weight:700}';document.head.appendChild(st)})();
}
