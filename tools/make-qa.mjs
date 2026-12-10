// 詞彙連結站／詞彙連結表達站「多種問法」題庫（教師 2026-12-10）
// 用法：node tools/make-qa.mjs → vocab/lang/qa-bank.json、QA-BANK-REVIEW.md、dist/qa-tts-list.txt（給 tools/make-tts-audio.sh 錄音）
// 四種問法：f 樣子／聲音、u 用途、a 可以對它做什麼、p 在哪裡／誰做什麼。
// - 原本教師確認的 313 句（language-metadata.json 的 clz）全部保留，算作其中一種問法（猜謎＝f，用途＝u）。
// - 新句子由語言屬性（feat、use、acts、rel）套句型產生，再用 FIX 逐句人工修正（null＝不出這題）。
// - x：其他「也符合這句描述」的詞（有圖片的），選圖時干擾圖片要避開；u1＝全部 1000 詞裡只有這個詞符合（目前只做紀錄）。
import fs from 'node:fs';import path from 'node:path';import url from 'node:url';import {FIX,HQ,ACT,PLACE,SYN} from './lang-src/qa-src.mjs';
const ROOT=path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'..');
const M=JSON.parse(fs.readFileSync(path.join(ROOT,'vocab/language-metadata.json'),'utf8')),V=JSON.parse(fs.readFileSync(path.join(ROOT,'vocab/vocabulary.json'),'utf8'));
const CL=JSON.parse(fs.readFileSync(path.join(ROOT,'vocab/lang/cloze.json'),'utf8')).items;
const img=new Set(V.filter(v=>v.hasImage).map(v=>v.id)),byId=new Map(M.words.map(w=>[w.id,w])),src=new Map(CL.map(i=>[i.id,i]));
const W=M.words.filter(w=>img.has(w.id)&&(w.pos||[]).includes('名詞'));
const PEOPLE=new Set(['職業','人','家人','親戚','學校的人']),PLACES=new Set(['地方','房間','學校的地方','商店']),BODY=new Set(['身體部位','身體裡面']);
const strip=s=>s.replace(/[，。、？！\s]+$/,'');
/* 描述詞要不要加「是」：形容（…的）、動作（會／有／在…）直接接；名詞片語前面加「是」 */
const VERBY=/^(在|有|會|可以|能|很|最|吃|像|用|住|喜歡|愛|跑|跳|走|爬|背|被|是|沒|不|要|跟|長在|長得|穿|戴|開|送|種|蓋|修|做|幫|保護|照顧|教|拍|報|寫|畫|唱|演|跳|看|讓|連接|包住|夾|裝|放|按|掛|上面|下面|外面|裡面)/;
const desc=f=>{f=strip(f);if(/(做|煮)的$/.test(f)&&!/^用/.test(f))return '是用'+f;if(VERBY.test(f))return f;return /的[^的]{1,4}$/.test(f)||/(小朋友|大人)$/.test(f)?'是'+f:f};
const hq=w=>HQ[w.hyper]||(w.sem||[]).includes('食物')&&'食物'||'東西';
const items=[];
for(const w of W){const qs=[],o=src.get(w.id),add=(k,q,from)=>{const key=w.word+'|'+k;if(Object.prototype.hasOwnProperty.call(FIX,key)){q=FIX[key];if(q===null)return}if(!q)return;q=q.trim();if(!/[？?]$/.test(q))q+='？';
  if(q.includes(w.word))return;if(qs.some(x=>x.q===q))return;qs.push({q,k,from})};
 /* 原本教師確認的問句 */
 if(w.clz)qs.push({q:w.clz,k:o&&o.src==='riddle'?'f':'u',from:'orig'});
 const has=k=>qs.some(x=>x.k===k);
 /* f 樣子／聲音 */
 const fs_=(w.feat||[]).map(strip).filter(f=>f&&!f.includes(w.word)).slice(0,2);
 if(!has('f')&&fs_.length){let q;
  if(PEOPLE.has(w.hyper)){const g=fs_.map(f=>f.replace(/的人$/,''));q=fs_.length===1||fs_[0].endsWith('的人')?`誰的工作是${g[0]}？`:`誰${g[0]}，${g[1]}？`;if(w.hyper!=='職業')q=`誰${desc(fs_[0])}？`}
  else if(PLACES.has(w.hyper))q=fs_[0].endsWith('的地方')?`哪裡是${fs_[0]}？`:`什麼地方${desc(fs_[0])}${fs_[1]?'，'+desc(fs_[1]):''}？`;
  else if(BODY.has(w.hyper))q=`身體的哪個部位${desc(fs_[0])}${fs_[1]?'，'+desc(fs_[1]):''}？`;
  else q=`哪一種${hq(w)}${desc(fs_[0])}${fs_[1]?'，'+desc(fs_[1]):''}？`;
  add('f',q,'feat')}
 else if(Object.prototype.hasOwnProperty.call(FIX,w.word+'|f'))add('f',null,'fix');
 /* u 用途 */
 const u=strip(w.use||'');
 if(!has('u')&&u){let q;if(/^用來/.test(u))q=`我們用什麼${u.slice(2)}？`;else q=`哪一種${hq(w)}可以${u}？`;add('u',q,'use')}
 else if(Object.prototype.hasOwnProperty.call(FIX,w.word+'|u'))add('u',null,'fix');
 /* a 可以對它做什麼：挑最不常見、有句型的動詞 */
 const vs=PEOPLE.has(w.hyper)?[]:(w.acts||[]).map(a=>a.w).filter(v=>ACT[v]);
 if(vs.length){vs.sort((a,b)=>(ACT[a].r||0)-(ACT[b].r||0));const v=vs[0],t=ACT[v];add('a',(typeof t==='function'?t:t.q).replace('{H}',hq(w)),'act:'+v)}
 else if(Object.prototype.hasOwnProperty.call(FIX,w.word+'|a'))add('a',null,'fix');
 /* p 在哪裡／誰做什麼 */
 if(PLACE[w.word])for(const q of[].concat(PLACE[w.word]))add('p',q,'place');
 for(const r of w.rel||[]){if(r.t!=='地點活動'||!r.id||!img.has(r.id))continue;const pl=byId.get(r.id);if(!pl)continue;
  if(PLACES.has(pl.hyper)||/園|館|室|院|廳|房|局|店|站|校/.test(pl.word)){const q=PEOPLE.has(w.hyper)?`在${pl.word}可以看到誰？`:/動物|鳥|魚|海洋/.test(w.hyper)?`在${pl.word}可以看到哪一種動物？`:`${pl.word}裡常常有什麼？`;add('p',q,'scene:'+pl.word)}}
 if(Object.prototype.hasOwnProperty.call(FIX,w.word+'|p')&&!qs.some(x=>x.k==='p'))add('p',null,'fix');
 if(qs.length)items.push({id:w.id,word:w.word,hyper:w.hyper,qs})}
/* 第二批人工修正（逐條讀過） */
Object.assign(FIX,{'摘花|c':null,'跑步|c':null,'跳躍|c':null,'看書|c':null,'騎車|c':null,'爬行|u':null,'舉手|u':null,'收拾|u':null,'摺衣服|u':null,
 '放|u':null,'丟|u':null,'說話|u':null,'說話|o':null,'躺下|u':null,'倒水|u':null,'裝水|u':null,'擦|u':null,'踢|u':null,'開燈|u':null,'關燈|u':null,
 '洗碗|u':'用洗碗精和菜瓜布，可以做什麼？','烤麵包|u':'用烤箱，可以做什麼？','剪|f':'拿著有兩片刀片的工具，喀擦喀擦把紙分開，這是在做什麼？','丟|f':'把東西用力往外扔出去，這是在做什麼？',
 '踢|f':'用腳把球用力碰出去，這是在做什麼？','呼吸|p':null,'擁抱|p':null,'走路|o':null,
 '星期一|c':null,'星期二|c':null,'星期三|c':null,'星期四|c':null,'星期五|c':null,'下午|c':null,'中午|c':null,'早上|c':null,'起床|c':null,'起床|p':null,'睡覺|c':null,'刷牙|c':null,'洗手|p':'上完廁所以後，要做什麼？','洗臉|u':null,'洗澡|u':null,'擦臉|u':null,'擤鼻涕|p':null,'打噴嚏|p':null,'咳嗽|p':null,'打哈欠|p':null});
/* ===== 第二批（教師 2026-12-10：用滿全部 1000 詞、各分類各 Level 平均）：動作、狀態情緒、時間方位、數字，以及名詞的生活句子 ===== */
const VC=new Map(V.map(v=>[v.id,v])),cat=id=>(VC.get(id)||{}).category||'',sameCat=id=>V.filter(v=>v.hasImage&&v.category===cat(id)&&v.id!==id).map(v=>v.id);
const W2=M.words.filter(w=>img.has(w.id)&&!(w.pos||[]).includes('名詞'));
const nm=id=>(byId.get(id)||{}).word;
const addQ=(it,w,k,q,xx)=>{const key=w.word+'|'+k;if(Object.prototype.hasOwnProperty.call(FIX,key)){q=FIX[key];if(q===null)return}if(!q)return;q=q.trim();if(!/[？?]$/.test(q))q+='？';if(q.includes(w.word)||it.qs.some(x=>x.q===q))return;it.qs.push({q,k,from:'b2',xx})};
const FF=w=>(w.feat||[]).map(strip).filter(f=>f&&!f.includes(w.word)).slice(0,2).join('，');
const SAY=/禮貌用語|打招呼|鼓勵|表達意願/,WORD=/人稱|疑問/,ILL=/身體不舒服|生病|身體狀況|身體需求/;
for(const w of W2){const c=cat(w.id),h=w.hyper||'',F=FF(w);let it=items.find(i=>i.id===w.id);if(!it){it={id:w.id,word:w.word,hyper:h,qs:[]};items.push(it)}
 const xc=[...new Set([...sameCat(w.id).filter(i=>((byId.get(i)||{}).hyper||'')===h),...(w.rel||[]).filter(r=>r.t==='同類'&&r.id).map(r=>r.id)])];
 /* f：描述 */
 if(F){let q;
  if(c==='動作')q=`${F}，這是在做什麼？`;
  else if(h==='情緒')q=`${F}，是什麼心情？`;
  else if(h==='味道')q=/^像/.test(F)?`什麼味道${F}？`:`${F}，是什麼味道？`;
  else if(h==='身體感覺')q=`${F}，是什麼感覺？`;
  else if(ILL.test(h))q=`${F}，是怎麼了？`;
  else if(SAY.test(h))q=`${F}，要說什麼？`;
  else if(WORD.test(h))q=`${F}，要用哪一個詞？`;
  else if(h==='星期')q=`${F}，是星期幾？`;
  else if(h==='季節')q=`${F}，是什麼季節？`;
  else if(h==='日子')q=`${F}，是哪一天？`;
  else if(/時間/.test(h))q=`${F}，是什麼時候？`;
  else if(h==='位置')q=`${F}，是哪裡？`;
  else if(h==='數字')q=`${F.replace('，','、')}的數字是幾？`;
  else q=`${F}，可以用哪一個詞來說？`;
  addQ(it,w,'f',q,xc)}
 /* o：意思相反 */
 for(const r of w.rel||[]){if(r.t!=='相反'||!r.id||!img.has(r.id))continue;const o=nm(r.id);if(!o)continue;addQ(it,w,'o',c==='動作'?`和「${o}」相反的動作是什麼？`:`和「${o}」意思相反的是什麼？`,[r.id,...xc]);break}
 /* u：動作用到的東西 */
 if(c==='動作'){const ob=(w.rel||[]).filter(r=>r.t==='常一起出現'&&r.id&&img.has(r.id)&&(byId.get(r.id).pos||[]).includes('名詞')).map(r=>nm(r.id)).filter(Boolean).slice(0,2);
  if(ob.length)addQ(it,w,'u',`用${ob.join('和')}，可以做什麼？`,xc)}
 /* p：在哪裡做 */
 for(const r of w.rel||[]){if(r.t!=='地點活動'||!r.id)continue;const pl=nm(r.id);if(!pl||c!=='動作')continue;addQ(it,w,'p',`在${pl}可以做什麼？`,xc);break}
 /* c：生活句子 */
 for(const s0 of(w.sent||[]).map(x=>x.ex).filter(Boolean)){const s1=strip(s0);if(!s1.includes(w.word))continue;let q=null;
  if(c==='動作'&&!/^請/.test(s1)){q=s1.replace(w.word,'做什麼');
   /* 只留有線索的句子：「睡覺前要做什麼？」「在陽台做什麼？」；「弟弟在做什麼？」這種太空泛的不用 */
   if(!/做什麼$/.test(q)||!(/(前|後|時|要先|早上|晚上|累了|，請|，要)/.test(q)||/在.{2,}做什麼$/.test(q.replace(/^[^在]*?在(做什麼)$/,'')))||/^.{0,4}在做什麼$/.test(q))q=null}
  else if(/一天的時間|季節/.test(h)){q=s1.replace(w.word,'什麼時候');if(q.replace('什麼時候','').length<3)q=null}
  if(q){addQ(it,w,'c',q,xc);break}}
 if(!it.qs.length)items.splice(items.indexOf(it),1)}
/* 名詞：生活句子（把詞換成「什麼」）；「我想要＋物品」這種太空泛的不用 */
const VAGUE=/^這個|^這對|不在|請幫我打開|^沙子在|可以借我什麼|請幫我.什麼|的什麼(好痛|不舒服|不見了)|^什麼是.{1,3}色的|^什麼在.{1,3}(裡|上|裡面|上面)$|把玩具放進|一起(打|丟|吹)什麼|坐什麼去玩|找東西吃|在吃東西|在玩什麼|在天上(飛|飄)|請問什麼|在什麼工作|走來走去|掉在地上|^請把什麼|不可以亂拉|用什麼打開|開得很快|^什麼在杯子|^什麼裝滿|^客廳地上/;
const norm=q=>q.replace(/我們|我/g,'').replace(/[，？]/g,'');
for(const w of W){const it=items.find(i=>i.id===w.id);if(!it)continue;const h=w.hyper||'',who=PEOPLE.has(h)||cat(w.id)==='人物',where=PLACES.has(h);
 for(const s0 of(w.sent||[]).map(x=>x.ex).filter(Boolean)){const s1=strip(s0);if(!s1.includes(w.word)||/^我(想要|需要|要|有)/.test(s1))continue;
  let q=s1.replace(w.word,h==='顏色'?'什麼顏色':/形狀/.test(h)?'什麼形狀':who?'誰':'什麼');if(where)q=q.replace(/(在|去|到)什麼/,'$1哪裡');
  if(/^(什麼|誰)，|需要幫忙/.test(q)||VAGUE.test(q+'？'.slice(1))||VAGUE.test(q)||q.replace(/什麼|誰|哪裡/,'').length<4)continue;
  if(it.qs.some(x=>norm(x.q)===norm(q+'？')))continue;addQ(it,w,'c',q,sameCat(w.id));break}}
/* 名詞：意思相反（男孩—女孩、太陽—月亮）、生活事件（游泳的時候會用到什麼？覺得冷的時候需要什麼？） */
const EV=new Map();for(const w of W)for(const r of w.rel||[]){if(r.t!=='生活事件')continue;const e=r.id?nm(r.id):r.ext;if(!e)continue;if(!EV.has(e))EV.set(e,[]);EV.get(e).push(w.id)}
for(const w of W){const it=items.find(i=>i.id===w.id);if(!it||BODY.has(w.hyper)||PEOPLE.has(w.hyper)||PLACES.has(w.hyper))continue;
 for(const r of w.rel||[]){if(r.t!=='相反'||!r.id||!img.has(r.id))continue;const o=nm(r.id);if(o){addQ(it,w,'o',`和「${o}」相反的是什麼？`,[r.id]);break}}
 for(const r of w.rel||[]){if(r.t!=='生活事件')continue;const e=r.id?nm(r.id):r.ext;if(!e)continue;const ec=r.id?cat(r.id):'';let q=null;
  if(/^(拉|整理|乾淨)$/.test(e))continue;if(ec==='動作'||/^(上廁所|休息)$/.test(e)||(!r.id&&/[游跑睡洗刷吃喝玩運動]/.test(e)))q=`${e}的時候，會用到什麼？`;else if(ec==='狀態情緒需求'||/^(冷|熱|下雨|天黑)$/.test(e))q=/雨|黑/.test(e)?`${e}的時候，需要什麼？`:`覺得${e}的時候，需要什麼？`;
  if(q){addQ(it,w,'p',q,EV.get(e)||[]);break}}}
/* 動作：在什麼情況下做（肚子餓了要做什麼？） */
for(const w of W2){if(cat(w.id)!=='動作')continue;const it=items.find(i=>i.id===w.id);if(!it)continue;
 for(const r of w.rel||[]){if(r.t!=='生活事件')continue;const e=r.id?nm(r.id):r.ext;const ec=r.id?cat(r.id):'';if(!e||ec==='動作'||/^(乾淨|骯髒)$/.test(e))continue;
  addQ(it,w,'p',`${e}的時候，要做什麼？`,sameCat(w.id));break}}
/* 人工補題：自動產生不出來的詞，以及數字的生活題 */
const HAND={
 '米粉':[['f','哪一種食物細細長長、白白的，常常炒來吃？',['河粉','麵條','冬粉']]],
 '河粉':[['f','哪一種食物白白的、寬寬扁扁的，是用米做的？',['米粉','麵條']]],
 '提':[['f','手拉著袋子的把手，把袋子拿起來，這是在做什麼？',['拿','搬']]],
 '刷':[['f','爸爸拿著有很多毛的工具，來來回回把鞋子弄乾淨，這是在做什麼？',['洗','擦']]],
 '種':[['f','把小樹苗放進土裡，再蓋上泥土，這是在做什麼？',['挖','澆水']]],
 '溜冰':[['f','穿著有輪子的鞋子，滑來滑去，這是在做什麼？',[]]],
 '一':[['f','比二少一的數字是幾？',[]],['c','我們有幾個鼻子？',[]]],
 '二':[['c','我們有幾隻眼睛？',[]]],
 '三':[['c','三角形有幾個角？',[]]],
 '四':[['c','小狗有幾隻腳？',[]]],
 '五':[['c','一隻手有幾根手指？',[]]],
 '六':[['c','螞蟻有幾隻腳？',[]]],
 '七':[['c','一個星期有幾天？',[]]],
 '八':[['c','蜘蛛有幾隻腳？',[]]],
 '十':[['c','兩隻手一共有幾根手指？',[]]],
 '零':[['c','盒子裡什麼都沒有，有幾個？',[]]],
 '對面':[['f','過了馬路，面向我的那一邊，是哪裡？',['旁邊','前面']]],
 '牙痛':[['f','牙齒好痛，要去看牙醫，是怎麼了？',['頭痛','肚子痛']]],
 /* 情緒、感覺、狀態：生活情境 */
 '開心':[['c','收到喜歡的禮物，心情是什麼？',['興奮','滿意','感動']]],
 '難過':[['c','心愛的玩具壞掉了，心情是什麼？',['失望','生氣']]],
 '生氣':[['c','別人一直搶我的東西，心情是什麼？',['難過']]],
 '害怕':[['c','晚上一個人在黑黑的房間，打雷了，心情是什麼？',['緊張','擔心']]],
 '緊張':[['c','要上台表演，等一下就輪到我，心情是什麼？',['害怕','害羞','興奮']]],
 '驚訝':[['c','打開盒子，突然跳出一個小丑，心情是什麼？',['害怕']]],
 '失望':[['c','下雨了，不能去遊樂園，心情是什麼？',['難過','生氣']]],
 '無聊':[['c','等了好久，都沒有事情可以做，心情是什麼？',['疲倦']]],
 '驕傲':[['c','自己完成一幅很棒的畫，心情是什麼？',['開心','滿意']]],
 '疲倦':[['c','跑了好久好久，沒有力氣了，是什麼感覺？',['口渴']]],
 '口渴':[['c','流了很多汗，很想喝水，是怎麼了？',['熱','疲倦']]],
 '肚子餓':[['c','肚子咕嚕咕嚕叫，是怎麼了？',['肚子痛']]],
 '危險':[['c','在馬路上亂跑，是安全還是什麼？',[]]],
 '安靜':[['c','在圖書館看書，要保持怎麼樣？',[]]],
 '乾淨':[['c','洗好的碗，摸起來沒有油，是怎麼樣？',[]]],
 /* LV19 題目較少，補第二種問法 */
 '桃子':[['c','哪一種水果，常常做成壽桃的樣子？',['水蜜桃']]],
 '李子':[['u','哪一種水果，可以做成酸酸的蜜餞？',['梅子']]],
 '櫻桃':[['c','蛋糕上面常常放一顆小小紅紅的什麼水果？',['草莓']]],
 '蓮霧':[['c','哪一種水果咬起來脆脆的，水水的，形狀像小鐘？',[]]],
 '釋迦':[['c','哪一種水果軟軟的，要用手一塊一塊剝開吃？',[]]],
 '柿子':[['u','哪一種水果，可以曬成柿餅？',[]]],
 '水蜜桃':[['c','哪一種水果軟軟的，咬一口會流很多汁，粉粉的？',['桃子']]],
 '藍莓':[['u','哪一種水果，常常加在優格或鬆餅上，小小一顆？',['草莓','桑葚']]],
 '桑葚':[['u','哪一種水果，吃了以後嘴巴和手會變紫紫的？',['葡萄','藍莓']]],
 '榴槤':[['c','哪一種水果，有人覺得很香，有人覺得很臭？',[]]],
 '燒餅':[['c','早餐店裡，常常夾著油條一起吃的是什麼？',['饅頭']]],
 '油條':[['c','早餐店裡，常常夾在燒餅裡面的是什麼？',[]]],
 '肉包':[['c','早餐店裡，咬一口有肉汁的包子是什麼？',['小籠包']]],
 '菜包':[['c','不吃肉的人，可以選哪一種包子？',['饅頭']]],
 '蔥油餅':[['c','哪一種餅，煎好可以加蛋，咬起來有蔥的香味？',['蛋餅']]],
 '蘿蔔糕':[['c','過年的時候，常常吃哪一種切成一塊一塊的糕？',['年糕']]],
 '煎餃':[['c','哪一種餃子，底下煎得黃黃的？',['鍋貼']]],
 '鍋貼':[['c','哪一種食物，兩頭開開的，煎得一排一排？',[]]],
 '湯圓':[['c','元宵節或冬至，碗裡圓圓的、泡在甜湯裡的是什麼？',[]]],
 '粽子':[['c','划龍舟的節日，大家吃什麼？',[]]],
 '月餅':[['c','中秋節賞月的時候，一邊吃什麼？',['柚子']]],
 '麻糬':[['u','哪一種點心，可以沾花生粉或芝麻粉吃？',[]]],
 '爆米花':[['u','哪一種零食，是用玉米粒加熱，砰砰砰跳出來的？',[]]],
 '洋芋片':[['u','哪一種零食，是用馬鈴薯切薄片炸出來的？',['薯條']]],
 '核桃':[['c','哪一種堅果，要用工具把殼敲開才能吃？',[]]],
 '腰果':[['c','哪一種堅果，形狀像一個小月亮？',[]]],
 '豆干':[['c','滷味裡面，咖啡色、方方的豆子食物是什麼？',[]]],
 '豆皮':[['c','哪一種食物，是煮豆漿時上面那一層薄膜做的？',[]]],
 '肉丸':[['c','哪一種食物，是用絞肉捏成一顆一顆的？',['貢丸']]],
 '貢丸':[['c','火鍋或湯裡面，常放哪一種圓圓的丸子？',['魚丸','肉丸']]],
 '蜻蜓':[['c','哪一種昆蟲，常常停在荷花上，尾巴長長的？',[]]],
 '瓢蟲':[['c','哪一種昆蟲，會吃掉植物上的小蚜蟲？',[]]]};
const byWord=new Map(M.words.map(w=>[w.word,w]));
for(const [wd,list] of Object.entries(HAND)){const w=byWord.get(wd);if(!w||!img.has(w.id))continue;let it=items.find(i=>i.id===w.id);if(!it){it={id:w.id,word:w.word,hyper:w.hyper||'',qs:[]};items.push(it)}
 for(const [k,q,xs] of list)addQ(it,w,k,q,xs.map(x=>(byWord.get(x)||{}).id).filter(Boolean))}
/* 地點詞反過來問：X 在哪裡 */
for(const w of W){if(!(PEOPLE.has(w.hyper)||/動物|鳥|魚|海洋/.test(w.hyper)))continue;for(const r of w.rel||[]){if(r.t!=='地點活動'||!r.id||!img.has(r.id))continue;const pl=byId.get(r.id);if(!pl||!(PLACES.has(pl.hyper)||/園|館|室|院|廳|房|局|店|站|校/.test(pl.word)))continue;
 let it=items.find(i=>i.id===pl.id);if(!it){it={id:pl.id,word:pl.word,hyper:pl.hyper,qs:[]};items.push(it)}
 const q=w.hyper==='職業'?`${w.word}在哪裡工作？`:`去哪裡可以看到${w.word}？`,key=pl.word+'|p:'+w.word;
 let qq=q;if(Object.prototype.hasOwnProperty.call(FIX,key)){qq=FIX[key];if(qq===null)continue}
 if(!it.qs.some(x=>x.q===qq)&&!qq.includes(pl.word))it.qs.push({q:qq,k:'p',from:'place:'+w.word})}}
/* 也符合這句描述的詞：同樣的特徵／用途／動作／地點 */
const key=(w,k,from)=>{if(k==='f')return null;if(from&&from.startsWith('act:'))return 'a:'+from.slice(4);if(from&&from.startsWith('scene:'))return 's:'+from.slice(6)+':'+(PEOPLE.has(w.hyper)?'P':/動物|鳥|魚|海洋/.test(w.hyper)?'A':'O');return null};
const groups=new Map();for(const it of items)for(const q of it.qs){const k=key(byId.get(it.id),q.k,q.from);if(k){if(!groups.has(k))groups.set(k,new Set());groups.get(k).add(it.id)}}
/* 動作：有同樣動作的詞都算符合 */
for(const w of W)for(const a of w.acts||[])for(const v of[a.w]){for(const [k0,g] of groups)if(k0.startsWith('a:')){const v0=k0.slice(2);if(v===v0||(SYN[v0]||[]).includes(v))g.add(w.id)}}
for(const w of W)for(const r of w.rel||[]){if(r.t!=='地點活動'||!r.id)continue;const pl=byId.get(r.id);if(!pl)continue;const k='s:'+pl.word+':'+(PEOPLE.has(w.hyper)?'P':/動物|鳥|魚|海洋/.test(w.hyper)?'A':'O');if(groups.has(k))groups.get(k).add(w.id)}
const feats=new Map();for(const w of W)for(const f of w.feat||[]){const s=strip(f);if(!feats.has(s))feats.set(s,new Set());feats.get(s).add(w.id)}
const uses=new Map();for(const w of W){const s=strip(w.use||'');if(s){if(!uses.has(s))uses.set(s,new Set());uses.get(s).add(w.id)}}
const pl2=new Map();for(const w of W)for(const r of w.rel||[])if(r.t==='地點活動'&&r.id)(pl2.get(w.id)||pl2.set(w.id,new Set()).get(w.id)).add(r.id);
for(const it of items){const w=byId.get(it.id);for(const q of it.qs){const x=new Set();const k=key(w,q.k,q.from);if(k&&groups.has(k))groups.get(k).forEach(i=>x.add(i));
  if(q.k==='f')for(const f of w.feat||[]){const s=strip(f);if(q.q.includes(s.replace(/的$/,'')))(feats.get(s)||[]).forEach(i=>x.add(i))}
  if(q.k==='u'&&w.use)(uses.get(strip(w.use))||[]).forEach(i=>x.add(i));
  if(q.from&&q.from.startsWith('place:')){const who=W.find(z=>z.word===q.from.slice(6));if(who)(pl2.get(who.id)||[]).forEach(i=>x.add(i))}
  (q.xx||[]).forEach(i=>x.add(i));delete q.xx;
  x.delete(it.id);if(x.size)q.x=[...x];delete q.from}}
items.sort((a,b)=>a.id<b.id?-1:1);
const all=items.flatMap(i=>i.qs),dup=new Map();for(const it of items)for(const q of it.qs){if(!dup.has(q.q))dup.set(q.q,[]);dup.get(q.q).push(it.word)}
const dups=[...dup].filter(([,v])=>v.length>1);
/* 同一句問好幾個詞（例如「我們用什麼寫字？」鉛筆、原子筆）：彼此都算「也符合」 */
const ids=new Map();for(const it of items)for(const q of it.qs){if(!ids.has(q.q))ids.set(q.q,[]);ids.get(q.q).push(it.id)}
for(const it of items)for(const q of it.qs){const o=ids.get(q.q).filter(i=>i!==it.id);if(o.length)q.x=[...new Set([...(q.x||[]),...o])]}
console.log('同一句對應好幾個詞：',dups.length,'句');
const out={schema:1,kind:'qa-bank',made:'2026-12-10',note:'詞彙連結站多種問法。k：f 樣子／聲音、u 用途、a 可以對它做什麼、p 在哪裡／誰做什麼；x：也符合這句的詞（選圖時不當干擾圖）。由 tools/make-qa.mjs 產生，教師確認前就出題（教師 2026-12-10 決定），可在詞彙詳細頁關掉個別問句。',items};
fs.writeFileSync(path.join(ROOT,'vocab/lang/qa-bank.json'),JSON.stringify(out,null,0).replace(/\},\{"id"/g,'},\n{"id"'));
const KN={f:'樣子／聲音／描述',u:'用途',a:'可以對它做什麼',p:'在哪裡／誰做什麼',o:'意思相反',c:'生活句子'};
const by={};for(const it of items)(by[it.hyper]=by[it.hyper]||[]).push(it);
const md=['# 詞彙連結站題庫檢查表（v23.8.0，2026-12-10）','','新題已經會出現在「詞彙連結站 ★ 語意選擇」和「詞彙連結表達站」。看到不好的題目，可以在後台「🖼 詞彙管理」點那個詞 → 「詞彙連結站問句」把那一題關掉。','',
 `共 ${all.length} 題、${items.length} 個詞（原本 313 題）。✔＝原本老師確認過的句子。`,'',
 ...Object.entries(by).sort((a,b)=>b[1].length-a[1].length).flatMap(([h,its])=>['## '+h,'',...its.map(it=>`- **${it.word}**：`+it.qs.map(q=>`（${KN[q.k]}）${q.q}${M.words.find(z=>z.id===it.id).clz===q.q?' ✔':''}`).join('　')),''])];
fs.writeFileSync(path.join(ROOT,'QA-BANK-REVIEW.md'),md.join('\n'));
fs.mkdirSync(path.join(ROOT,'dist'),{recursive:true});
fs.writeFileSync(path.join(ROOT,'dist/qa-tts-list.txt'),[...new Set([...all.map(q=>q.q),/* 語意連連看的說明（arch/la2-qbank.js 的 MT.KIND） */'把常常一起出現的東西連起來','把人或東西，和它在的地方連起來','把東西和它的一部分連起來','把動作和用到的東西連起來','把意思相反的連起來'])].join('\n')+'\n');
const kc={};all.forEach(q=>kc[q.k]=(kc[q.k]||0)+1);
console.log(`題庫：${items.length} 個詞、${all.length} 題`,kc,'原本',W.filter(w=>w.clz).length,'個詞有題');
