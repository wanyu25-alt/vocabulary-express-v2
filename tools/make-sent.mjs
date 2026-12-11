// 語言理解站（A04）／語句表達站（B04）句子題庫（教師 2026-12-10 決定，第 04-B 階段）
// 用法：node tools/make-sent.mjs → vocab/lang/sent-bank.json、SENT-REVIEW.md、dist/sent-tts-list.txt（給 tools/make-tts-audio.sh 錄音）
// 句子結構（和星級分開）：S0 語句補充（妹妹吃＿＿）、S1 基本簡單句（妹妹吃蘋果）、S2 修飾語（妹妹吃紅色的蘋果）、
//   S3 時間與地點（妹妹中午在餐廳吃紅色的蘋果）、S4 因果複句（因為妹妹肚子餓，所以她吃麵包）。
// 每句切成段落 segs：
//   {t,w}  有圖片的詞（圖卡，可以拖進車廂）；t 是念出來的字（例如「甜甜的」），w 是詞的 ID
//   {t,c:1} 沒有圖片的詞（文字卡，例如「吃」「看」，也可以拖）
//   {t,f:1} 小字（在、的、很、因為…，固定在車廂之間，不用排）
// 其他欄位：blank＝S0 空格的段落序號；dx＝S0 空格的干擾圖卡（不能也說得通）；sw＝比一比／干擾卡可以替換的詞（依段落）；dn＝變長挑戰的上一階句子。
// 句子來源：1) 語言屬性的「動詞＋名詞」短語配上人物；2) 修飾語、時間地點、因果用下面的表格組合；3) 語言屬性的例句（sent）；4) HAND 手寫補句。
// 不適合的句子：寫進 FIX（句子文字→null 刪掉，或→新的句子文字不會自動切段，所以只用來刪）。教師在後台也可以關掉（S.set.sentOff）。
import fs from 'node:fs';import path from 'node:path';import url from 'node:url';
const ROOT=path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'..');
const rd=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
const M=rd('vocab/language-metadata.json'),V=rd('vocab/vocabulary.json');
const IMG=new Map(V.filter(v=>v.hasImage).map(v=>[v.word,v])),VID=new Map(V.map(v=>[v.id,v])),MW=new Map(M.words.map(w=>[w.word,w]));
const id=w=>(IMG.get(w)||{}).id,cat=w=>(IMG.get(w)||{}).category||'',hyp=w=>(MW.get(w)||{}).hyper||'';
const has=w=>IMG.has(w);
/* ---------- 人物 ---------- */
const PERS=[['爸爸','他'],['媽媽','她'],['哥哥','他'],['姐姐','她'],['弟弟','他'],['妹妹','她'],['爺爺','他'],['奶奶','她'],['外公','他'],['外婆','她'],['叔叔','他'],['阿姨','她'],['男孩','他'],['女孩','她']].filter(p=>has(p[0]));
const PRON=new Map(PERS);
const ADULT=['爸爸','媽媽','爺爺','奶奶','外公','外婆','叔叔','阿姨'],KID=['哥哥','姐姐','弟弟','妹妹','男孩','女孩'];
let rot=0;const who=(g,salt)=>{const L=g==='A'?ADULT:g==='K'?KID:PERS.map(p=>p[0]);let h=0;for(const ch of salt)h=(h*31+ch.charCodeAt(0))>>>0;return L[(h+rot++)%L.length]};
/* ---------- 動詞：人物範圍、時間地點（S3） ---------- */
// g：A 大人、K 小孩、* 都可以。tp(o)：回傳 [時間, 地點] 或 null（不做 S3）
const isC=(o,...cs)=>cs.includes(cat(o));
const VERB={
 吃:{g:'*',tp:o=>hyp(o)==='水果'?['晚上','客廳']:isC(o,'水果蔬菜')?['晚上','餐廳']:isC(o,'食物飲料')?['中午','餐廳']:null},
 看:{g:'*',tp:o=>isC(o,'動物昆蟲')?['星期六','動物園']:isC(o,'植物自然')?['早上','公園']:/電視|時鐘/.test(o)?['晚上','客廳']:null},
 買:{g:'A',tp:o=>isC(o,'食物飲料','水果蔬菜')?['下午','市場']:isC(o,'衣物')?['星期日','百貨公司']:null},
 洗:{g:'*',tp:o=>isC(o,'水果蔬菜')?['晚上','廚房']:/碗|盤子|杯子|湯匙|便當盒/.test(o)?['晚上','廚房']:/牙刷|毛巾|頭髮|臉/.test(o)?['晚上','浴室']:/衣服|褲子|床單/.test(o)?['早上','陽台']:null},
 煮:{g:'A',tp:()=>['晚上','廚房']},煎:{g:'A',tp:()=>['早上','廚房']},切:{g:'A',tp:()=>['晚上','廚房']},
 點:{g:'*',tp:()=>['中午','餐廳']},喝:{g:'*',tp:()=>['早上','餐廳']},
 穿:{g:'*',tp:o=>/泳|雨/.test(o)?null:['早上','臥室']},脫:{g:'*',tp:o=>/泳|雨|拖鞋|涼鞋|布鞋|球鞋|皮鞋|靴子|鞋子/.test(o)?null:['晚上','臥室']},
 坐:{g:'*',tp:o=>/^(公車|火車|高鐵|捷運|電車|校車|遊覽車)$/.test(o)?['早上','車站']:null},搭:{g:'*',tp:o=>/^(公車|火車|高鐵|捷運|電車|校車|遊覽車)$/.test(o)?['早上','車站']:null},
 借:{g:'K',tp:o=>/故事書|繪本|字典/.test(o)?['下午','圖書館']:['早上','教室']},
 聞:{g:'*',tp:()=>['早上','公園']},玩:{g:'K',tp:()=>['下午','客廳']},
 打:{g:'K',tp:()=>['下午','體育館']},踢:{g:'K',tp:()=>['下午','操場']},丟:{g:'K',tp:()=>['下午','操場']},騎:{g:'*',tp:o=>/腳踏車|滑板車|三輪車/.test(o)?['下午','公園']:null},
 打開:{g:'*',tp:o=>/電視|電燈|冷氣|電風扇|窗戶|窗簾/.test(o)?['晚上','客廳']:/冰箱|電鍋|微波爐|烤箱|瓦斯爐|電磁爐/.test(o)?['晚上','廚房']:null},
 關:{g:'*',tp:o=>/電燈|冷氣|電風扇|窗戶/.test(o)?['晚上','客廳']:/冰箱|瓦斯爐/.test(o)?['晚上','廚房']:null},
 拿:{g:'*',tp:o=>isC(o,'學校休閒')&&!/球|風箏|滑板|陀螺/.test(o)?['早上','教室']:null},
 擦:{g:'K',tp:o=>/黑板|白板/.test(o)?['下午','教室']:null},
 戴:{g:'*',tp:null},換:{g:'A',tp:null},收:{g:'*',tp:null},帶:{g:'*',tp:null},摸:{g:'*',tp:null},餵:{g:'*',tp:o=>o==='鴿子'?['早上','公園']:null},
 張開:{g:'*'},閉上:{g:'*'},抱:{g:'*'},繫:{g:'*'},拉:{g:'*'},摺:{g:'*'},抽:{g:'*'},轉:{g:'K'},剝:{g:'*'},推:{g:'*'},扣:{g:'*'},蓋:{g:'*'},敲:{g:'*'},鋪:{g:'A'},
 吹:{g:'K'},梳:{g:'*'},剪:{g:'A'},揉:{g:'*'},刷:{g:'*'},倒:{g:'*'},划:{g:'*'},綁:{g:'*'},掃:{g:'*'},拖:{g:'*'},走:{g:'*'},爬:{g:'*'},拔:{g:'*'},插:{g:'*'},提:{g:'*'},撐:{g:'*'},搬:{g:'*'},
 沖水:{g:'*'},背:{g:'K'},查:{g:'K'},疊:{g:'K'},拼:{g:'K'},彈:{g:'K'},跳:{g:'K'},拍:{g:'K'},搖:{g:'K'},按:{g:'*'},擠:{g:'*'},開:{g:'*'}};
/* 不出的「動詞＋名詞」：意思不完整或不通順 */
const VBAD=new Set(['用','放','剝皮','保護','清潔','抹','等','倒垃圾','摀住']);
const VOBAD=new Set(['擦毛巾','貼牆壁','畫牆壁','開貨車','拿電線','拿書架','拿地毯','拿地墊','看天花板','看救護車','看警車','看消防車','擠海綿','按洗手乳','抽餐巾紙','收電線','脫圍裙','摸狗','摸貓','走樓梯','拔插頭','插插頭','剝蝦子','等垃圾車','開車門','開車窗','開門','坐馬桶','坐熱氣球','坐直升機','搭直升機','點陽春麵']);
/* ---------- 修飾語（S2）：只用有圖片的形容詞／顏色 ---------- */
const COLORS=V.filter(v=>v.hasImage&&/色$/.test(v.word)&&v.category==='顏色形狀數量').map(v=>v.word);
const ADJ={大:'大',小:'小',長:'長',短:'短',新:'新的',舊:'舊的',甜甜的:'甜',酸酸的:'酸',軟軟的:'軟',硬硬的:'硬',熱熱的:'熱',冰冰的:'冷',圓圓的:'圓',香香的:'香'};
const MOD=new Map();   /* 名詞 → [段落文字, 詞] */
const MODBAD=new Set(['黑色的木瓜','黑色的火龍果','黑色的老虎','紅色的柿子','綠色的網球','紅色的地瓜','黑色的桑葚','咖啡色的奇異果']);
const addMod=(o,t,w)=>{if(!has(o)||!has(w)||MOD.has(o)||o.includes(w.replace(/色$/,''))||MODBAD.has(t+o))return;MOD.set(o,[t,w])};
for(const w of M.words){if(!has(w.word))continue;
 for(const p of w.phrase||[]){if(p.p!=='形容詞+名詞')continue;
  for(const x of p.with||[]){
   if(COLORS.includes(w.word)){const n=x.replace(w.word+'的','');if(n!==x)addMod(n,w.word+'的',w.word)}
   else{const k=x.replace(/的$/,'');if(COLORS.includes(k))addMod(w.word,k+'的',k);else if(ADJ[x]||ADJ[k])addMod(w.word,ADJ[x]?x:k,ADJ[x]||ADJ[k])}}}
 /* 特徵裡只提到一種顏色 */
 if(!MOD.has(w.word)&&(w.pos||[]).includes('名詞')&&!COLORS.includes(w.word)){const t=(w.feat||[]).join('/'),f=COLORS.filter(k=>t.includes(k)&&!COLORS.some(j=>j!==k&&j.includes(k)&&t.includes(j)));if(f.length===1)addMod(w.word,f[0]+'的',f[0])}}
/* 食物、水果：用味道或口感（特徵裡有寫） */
const TASTE=[['甜','甜甜的'],['酸','酸酸的'],['軟','軟軟的'],['香','香香的']];
for(const w of M.words){if(!has(w.word)||MOD.has(w.word)||!isC(w.word,'水果蔬菜','食物飲料'))continue;const t=(w.feat||[]).join('/');for(const [a,s] of TASTE)if(t.includes(a)){addMod(w.word,s,a);break}}
/* ---------- 句子物件 ---------- */
const items=[],byText=new Map();
const C=(t,w)=>({t,w:id(w||t)}),F=t=>({t,f:1}),T=t=>has(t)?C(t):{t,c:1};
const textOf=segs=>segs.map(s=>s.t).join('');
let nid=0;const FIX={};
const GEN={泳褲:'他',洋裝:'她',裙子:'她'};
const genBad=segs=>{const g=segs.map(x=>x.w&&GEN[(VID.get(x.w)||{}).word]).find(Boolean);if(!g)return false;return segs.some(x=>x.w&&PRON.has((VID.get(x.w)||{}).word)&&PRON.get(VID.get(x.w).word)!==g)};
const add=(s,kind,segs,extra={})=>{const t0=textOf(segs),t=(s==='S0'?'S0:':'')+t0;if(genBad(segs))return null;if(Object.prototype.hasOwnProperty.call(FIX,t0)&&FIX[t0]===null)return null;
 if(byText.has(t))return byText.get(t);if(segs.some(x=>x.w===undefined&&!x.f&&!x.c))throw new Error('段落沒有圖片：'+t+' '+JSON.stringify(segs));
 if(segs.filter(x=>x.w).length<2)return null;const it={id:'s'+String(++nid).padStart(4,'0'),s,kind,text:t0,segs,...extra};items.push(it);byText.set(t,it);return it};
/* ---------- 一、動詞＋名詞 → S1、S0、S2、S3 ---------- */
const VO=new Map();   /* 動詞 → [名詞…] */
for(const w of M.words){if(!has(w.word))continue;for(const p of w.phrase||[]){if(p.p!=='動詞+名詞')continue;for(const v of p.with||[]){if(VBAD.has(v)||VOBAD.has(v+w.word)||!VERB[v])continue;if(!VO.has(v))VO.set(v,[]);if(!VO.get(v).includes(w.word))VO.get(v).push(w.word)}}}
const OBJ_ALL=[...new Set([...VO.values()].flat())];
const vseg=v=>T(v);
const core=new Map();   /* 動詞|名詞 → S1 句子 */
const SCHOOL=new Set(['教室','操場','體育館','圖書館']);
for(const [v,os] of VO){const g=VERB[v].g;for(const o of os){const tp0=VERB[v].tp&&VERB[v].tp(o);const p=who(tp0&&SCHOOL.has(tp0[1])?'K':g,v+o);const s1=add('S1','vo',[C(p),vseg(v),C(o)],{v,o,p});if(!s1)continue;core.set(v+'|'+o,s1);
  /* S0：空格＝物品；干擾卡＝別的動詞才用的東西、不同分類（不會也說得通） */
  const dx=OBJ_ALL.filter(x=>!os.includes(x)&&cat(x)!==cat(o)&&hyp(x)!==hyp(o)).map(id);
  if(dx.length>=4)add('S0','vo',[C(p),vseg(v),C(o)].map((x,i)=>i===2?{...x}:x),{v,o,p,blank:2,dx:dx.slice(0)});
  /* 比一比、干擾卡：人物換別人、物品換同一個動詞的別的東西 */
  s1.sw={0:PERS.map(x=>x[0]).filter(x=>x!==p).map(id),2:os.filter(x=>x!==o&&cat(x)===cat(o)).map(id)};
  const m=MOD.get(o);let top=s1,s2=null;
  if(m){s2=add('S2','vo',[C(p),vseg(v),C(m[0],m[1]),C(o)],{v,o,p,dn:s1.id});if(s2){s2.sw={0:s1.sw[0],2:COLORS.filter(k=>k!==m[1]).concat(Object.values(ADJ).filter(k=>k!==m[1]&&has(k))).map(id),3:s1.sw[2]};top=s2}}
  const tp=VERB[v].tp&&VERB[v].tp(o);
  if(tp&&has(tp[0])&&has(tp[1])){const segs=[C(p),C(tp[0]),F('在'),C(tp[1]),vseg(v),...(m?[C(m[0],m[1])]:[]),C(o)];const s3=add('S3','vo',segs,{v,o,p,dn:top.id});
   if(s3){const oi=segs.length-1;s3.sw={0:s1.sw[0],1:['早上','中午','下午','晚上'].filter(x=>x!==tp[0]&&has(x)).map(id),3:['廚房','客廳','臥室','浴室','餐廳','教室','公園','操場'].filter(x=>x!==tp[1]&&has(x)).map(id),[oi]:s1.sw[2]}}}}}
/* ---------- 二、人物＋動作（動作有圖片）→ S1；時間地點 → S3 ---------- */
const ACTW=V.filter(v=>v.hasImage&&v.category==='動作').map(v=>v.word);
const ACT_G={煮飯:'A',切菜:'A',炒菜:'A',洗衣服:'A',晾衣服:'A',打蛋:'A',烤麵包:'A',剝皮:'A',攪拌:'A',拖地:'A',量體溫:'A',爬行:'X',打字:'A'};
const ACT_TP={};   /* 動作 → [時間, 地點] 從語言屬性的「地點＋活動」「時間＋活動」 */
for(const w of M.words)for(const p of w.phrase||[]){if(p.p==='地點+活動'&&has(w.word))for(const a of p.with||[])if(has(a)){ACT_TP[a]=ACT_TP[a]||[null,null];ACT_TP[a][1]=ACT_TP[a][1]||w.word}
 if(p.p==='時間+活動'&&has(w.word)&&/^(早上|中午|下午|晚上)$/.test(w.word))for(const a of p.with||[])if(has(a)){ACT_TP[a]=ACT_TP[a]||[null,null];ACT_TP[a][0]=ACT_TP[a][0]||w.word}}
Object.assign(ACT_TP,{煮飯:['晚上','廚房'],洗碗:['晚上','廚房'],刷牙:['早上','浴室'],洗澡:['晚上','浴室'],洗臉:['早上','浴室'],看書:['下午','圖書館'],寫字:['早上','教室'],畫畫:['下午','教室'],跑步:['早上','操場'],唱歌:['下午','教室'],跳舞:['下午','教室'],
 睡覺:['晚上','臥室'],吃飯:['中午','餐廳'],掃地:['下午','教室'],擦黑板:['下午','教室'],晾衣服:['早上','陽台'],舉手:['早上','教室'],切菜:['晚上','廚房'],炒菜:['晚上','廚房'],騎車:['下午','公園'],游泳:null,釣魚:null});
const SOLO=new Set(['起床','爬行','打噴嚏','咳嗽','打哈欠','呼吸','站起','坐下','蹲下','躺下','轉身','彎腰','抬頭','低頭','點頭','搖頭','伸手','拿','放','推','拉','搬','抬','提','抓','捏','揉','撕','剪','貼','摺','丟','接','踢','投','擦','洗','刷','挖','種','握手','拍肩','擁抱']);
for(const a of ACTW){if(SOLO.has(a)||!has(a))continue;const g=ACT_G[a]||'*';if(g==='X')continue;
 for(let k=0;k<2;k++){const tq=ACT_TP[a];const p=who(k===0&&tq&&SCHOOL.has(tq[1])?'K':g,a+k);const s1=add('S1','pa',[C(p),F('在'),C(a)],{a,p});if(!s1)continue;s1.sw={0:PERS.map(x=>x[0]).filter(x=>x!==p).map(id),2:ACTW.filter(x=>x!==a&&!SOLO.has(x)).map(id)};
  const tp=ACT_TP[a];if(tp&&tp[0]&&tp[1]&&k===0){const s3=add('S3','pa',[C(p),C(tp[0]),F('在'),C(tp[1]),C(a)],{a,p,dn:s1.id});if(s3)s3.sw={0:s1.sw[0],1:['早上','中午','下午','晚上'].filter(x=>x!==tp[0]).map(id),3:['廚房','客廳','臥室','浴室','餐廳','教室','公園','操場'].filter(x=>x!==tp[1]).map(id),4:s1.sw[2]}}}}
/* ---------- 三、因果（S4）：因為＋人物＋感覺，所以＋他／她＋做什麼 ---------- */
// 感覺：[念法前面的小字, 感覺詞, 後面的小字]；做法：[動詞或動作, 物品?]
const CAUSE=[
 [['','口渴',''],[['喝','牛奶'],['喝水']]],[['','肚子餓',''],[['吃','麵包'],['吃','飯糰'],['吃飯'],['吃','包子']]],
 [['很','疲倦',''],[['睡覺'],['休息']]],[['覺得','冷',''],[['穿','外套'],['戴','手套'],['戴','圍巾'],['穿','毛衣']]],
 [['覺得','熱',''],[['脫','外套'],['打開','冷氣'],['打開','電風扇'],['吃','冰淇淋']]],[['','發燒','了'],[['吃藥'],['休息']]],
 [['','頭痛',''],[['休息']]],[['','肚子痛',''],[['上廁所']]],[['很','難過',''],[['哭泣']]],[['很','開心',''],[['大笑'],['拍手'],['唱歌'],['跳舞']]],
 [['很','害怕',''],[['抱','娃娃']]],[['很','無聊',''],[['看書'],['玩','積木'],['畫畫'],['玩','拼圖']]],[['','流鼻水','了'],[['擤鼻涕']]],[['','受傷','了'],[['哭泣']]]];
for(const [[pre,cw,post],effs] of CAUSE){if(!has(cw))continue;effs.forEach((e,ei)=>{if(!has(e[0])&&!VERB[e[0]])return;if(e[1]&&!has(e[1]))return;
 for(let k=0;k<3;k++){const p=who(e[0]==='玩'||e[1]==='娃娃'?'K':'*',cw+e.join('')+k),pr=PRON.get(p);if(!has(pr))continue;
  const eff=e[1]?[vseg(e[0]),C(e[1])]:[C(e[0])];
  const short=add('S1',e[1]?'vo':'pa',e[1]?[C(p),...eff]:[C(p),F('在'),...eff],{p});
  const segs=[F('因為'),C(p),...(pre?[F(pre)]:[]),C(cw),...(post?[F(post)]:[]),F('，所以'),C(pr),...eff];
  const s4=add('S4','cause',segs,{p,dn:short&&short.id});if(s4){const pi=1,ci=pre?3:2;s4.sw={[pi]:PERS.map(x=>x[0]).filter(x=>x!==p&&PRON.get(x)===pr).map(id),[ci]:CAUSE.map(c=>c[0][1]).filter(x=>x!==cw&&has(x)).map(id)}}}})}
/* ---------- 四、語言屬性的例句（切段） ---------- */
const WORDS=[...IMG.keys()].sort((a,b)=>b.length-a.length);
const TEXTV=new Set([...VO.keys()].filter(v=>!has(v)));
const FUNC=/^(在|的|很|好|是|了|要|和|跟|把|給|到|去|裡|上|下|有|會|也|都|一起|我覺得|覺得|想|想要|可以|請|，|。|！|？|嗎|呢|吧|啊)+$/;
const FUNCW=['一起','一直','大家','東西','慢慢','高高','一團','一轉','打招呼','散步','回家','上學','上班','上課','上山','出海','加熱','打開'];
const SOLO1=new Set(['我','你','他','她']);
const segText=s=>{const out=[];let i=0,buf='';const flush=()=>{if(!buf)return;out.push(TEXTV.has(buf)?{t:buf,c:1}:{t:buf,f:1});buf=''};
 while(i<s.length){const fw=FUNCW.find(x=>s.startsWith(x,i));if(fw){buf+=fw;i+=fw.length;continue}
  const w=WORDS.find(x=>s.startsWith(x,i)&&(x.length>1||SOLO1.has(x)||cat(x)==='動作'||i+1>=s.length||/[的，。了]/.test(s[i+1])));
  if(w){flush();out.push(C(w));i+=w.length}else{buf+=s[i];i++}}flush();
 /* 動詞後面黏著沒有圖的受詞（挖土、吃飯）：併進動詞那張卡，不要單獨一個字 */
 for(let k=1;k<out.length;k++){const g=out[k],pv=out[k-1];if(g.f&&pv.w&&g.t.length<=2&&!FUNC.test(g.t)&&!/[，。！？、]/.test(g.t)){const pw=VID.get(pv.w);if(pw&&(pw.category==='動作'||VO.has(pw.word))){pv.t+=g.t;out.splice(k,1);k--}}}
 return out};
const SKIP=/嗎|？|吧|請幫我|可以借我|我想要|我需要|不是故意|^這個|^好，|用.{1,4}用$|^我用(水龍頭|馬桶|面紙)|^我的(?!頭|肚子).{1,3}好痛|^我扭到|^我的胃/;
for(const w of M.words){if(!has(w.word))continue;for(const x of w.sent||[]){for(const s0 of (x.ex||'').split('/')){const s=s0.trim().replace(/[。！]$/,'');if(!s||SKIP.test(s)||s.length<4)continue;
  const segs=segText(s);if(!segs.some(g=>g.w===id(w.word)))continue;if(segs.filter(g=>g.w).length<2)continue;if(segs.some(g=>g.f&&!FUNC.test(g.t)&&g.t.length>3))continue;
  const S=/因為/.test(s)?'S4':segs.some(g=>g.w&&/^(早上|中午|下午|晚上|今天|昨天|明天|星期.)$/.test(g.t))||/在.*(裡|上)|在(公園|學校|教室|廚房|操場|圖書館|醫院)/.test(s)?'S3':/的/.test(s)&&segs.some(g=>g.w&&/色$/.test(g.t))?'S2':'S1';
  const it=add(S,'ex',segs,{src:w.word});if(it){const wi=segs.findIndex(g=>g.w===id(w.word));const ow=segs.filter(g=>g.w&&g.w!==id(w.word));it.sw={[wi]:V.filter(v=>v.hasImage&&v.category===cat(w.word)&&v.word!==w.word).map(v=>v.id).slice(0,40)}}}}}
/* ---------- 五、手寫補句（自動組不出來、但有圖片的詞） ---------- */
const HAND=[
 /* 人物 */['S1','舅媽 _在 煮飯'],['S1','同學 _在 看書'],['S1','學生 _在 寫字'],['S1','女人 _在 走路'],['S1','大人 _在 打字'],['S3','夫妻 _一起去 公園'],['S1','兄弟 _一起 踢 球'],
 /* 身體 */['S1','媽媽 摸 弟弟 _的 額頭'],['S1','姐姐 畫 眉毛'],['S1','妹妹 _的 嘴唇 _很 乾'],['S1','弟弟 _用 舌頭 _舔 冰淇淋'],['S1','爸爸 _把 圍巾 _圍在 脖子 _上'],['S1','老師 _拍拍 我 _的 肩膀'],
 ['S1','哥哥 _舉起 手臂'],['S1','我 _的 手肘 _放在 桌子 _上'],['S1','爸爸 _把 手錶 _戴在 手腕 _上'],['S1','媽媽 _幫 妹妹 剪 指甲'],['S1','奶奶 _幫我 _拍拍 背部'],['S1','奶奶 _的 腰 _好痛'],
 ['S1','弟弟 _把 毛巾 _放在 大腿 _上'],['S1','姐姐 _的 小腿 _被 蚊子 _咬了'],['S1','弟弟 _的 膝蓋 受傷 _了'],['S1','哥哥 _扭到 腳踝 _了'],['S1','妹妹 _的 腳趾 _很 小'],['S1','太陽 _會曬黑 皮膚'],['S1','跑步 _讓 肌肉 _變強壯'],
 /* 動物昆蟲 */['S1','兔子 _在 吃 胡蘿蔔'],['S1','馬 _在 跑步'],['S1','牛 _在 吃 小草'],['S1','羊 _在 吃 小草'],['S1','豬 _在 睡覺'],['S1','奶奶 餵 雞'],['S3','鴨 _在 池塘 _裡 游泳'],['S3','鵝 _在 池塘 _裡 游泳'],
 ['S3','鳥 _在 天空 _飛'],['S3','蝸牛 _在 樹葉 _上 _慢慢爬'],['S1','螞蟻 搬 餅乾'],['S3','蝴蝶 _在 花朵 _上'],['S3','蜜蜂 _在 花朵 _裡 _採花蜜'],['S3','蜻蜓 _停在 荷花 _上'],['S1','蚊子 _咬了 弟弟'],
 ['S3','蒼蠅 _停在 蛋糕 _上'],['S3','蟑螂 _在 廚房 _裡'],['S3','瓢蟲 _在 樹葉 _上'],['S3','蜘蛛 _在 牆壁 _上'],
 /* 植物自然 */['S3','鳥 _在 樹枝 _上'],['S3','花瓣 _掉在 草地 _上'],['S3','仙人掌 _放在 窗戶 旁邊'],['S3','椰子樹 _在 沙灘 _上'],['S1','秋天 楓樹 _的葉子 _變紅了'],['S3','森林 _裡 _有 熊'],['S3','山丘 _上 _有 大樹'],
 ['S3','鴨 _在 河流 _裡 游泳'],['S3','小溪 _裡 _有 青蛙'],['S3','海洋 _裡 _有 鯨魚'],['S1','我們 _去 _看 瀑布'],['S1','爸爸 _在 電視 _上 _看到 火山'],['S3','月亮 _在 天空 _上'],['S1','晚上 _可以 _看到 月亮'],
 ['S1','雨滴 _從 天空 _掉下來'],['S1','雪花 _從 天空 _飄下來'],
 /* 交通 */['S1','消防員 _開 消防車'],['S1','警察 _開 警車'],['S1','貨車 _載 箱子'],['S1','垃圾車 _來了， 媽媽 _去倒垃圾'],['S1','腳踏車 _的 車輪 _在 _轉'],['S1','爸爸 _握著 方向盤'],
 /* 居家、餐廚 */['S3','弟弟 _在 床 _上 睡覺'],['S1','爸爸 拔 插頭'],['S3','我 _在 洗手台 洗手'],['S1','我 _用 肥皂 洗手'],['S1','我 _用 洗手乳 洗手'],['S3','故事書 _在 書架 _上'],
 /* 職業 */['S3','護理師 _在 醫院 _照顧病人'],['S3','廚師 _在 廚房 炒菜'],['S1','司機 _開 公車'],['S1','郵差 騎 機車 _送信'],['S3','店員 _在 超市 _工作'],['S1','農夫 種 _菜'],['S1','農夫 _在 _田裡 種 花朵'],
 ['S3','漁夫 _在 船 _上 釣魚'],['S1','工人 _開 挖土機'],['S1','水電工 _在 _修 水龍頭'],['S3','藥師 _在 藥局 _工作'],['S1','獸醫 _在 _幫 狗 _看病'],['S3','空服員 _在 飛機 _上 _送飲料'],
 ['S3','演員 _在 電視 _上 _表演'],['S3','攝影師 _在 公園 _拍照'],['S3','記者 _在 電視 _上 _報新聞'],['S1','作家 _在 _寫 故事書'],['S1','救生員 _在 _看 _大家 游泳'],['S3','裁判 _在 操場 _吹哨子'],['S3','園丁 _在 公園 澆水'],
 /* 動作 */['S1','學生 站起 _來'],['S1','弟弟 蹲下 _來 _撿 球'],['S3','妹妹 _在 床 _上 躺下'],['S1','哥哥 轉身 _跟 我 揮手'],['S1','我 _把 書包 放 _在 椅子 _上'],['S1','爸爸 _和 叔叔 _一起 抬 桌子'],
 ['S1','貓 _在 抓 老鼠'],['S1','妹妹 _在 捏 黏土'],['S1','弟弟 _把 色紙 撕 _開'],['S1','我 _把 色紙 貼 _在 圖畫紙 _上'],['S1','哥哥 接 球'],['S1','哥哥 投 籃球'],['S3','弟弟 _在 沙灘 挖 沙子'],['S1','爺爺 種 花朵'],
 /* 顏色形狀 */['S2','哥哥 _拿到 金色 _的 金牌'],['S2','媽媽 穿 米色 _的 外套'],['S2','妹妹 穿 淺綠色 _的 裙子'],['S1','盤子 _是 圓形 _的'],['S1','餅乾 _是 正方形 _的'],['S1','桌子 _是 長方形 _的'],
 ['S1','三明治 _是 三角形 _的'],['S1','巧克力 _是 心形 _的'],['S1','積木 _是 梯形 _的'],['S1','杯子 _是 圓柱體'],['S1','球 _是 球體'],['S1','積木 _是 正方體'],
 /* 數字（數量放在東西前面＝修飾語） */['S2','我 _有 一 _個 蘋果'],['S2','桌子 _上 _有 三 _個 杯子'],['S2','狗 _有 四 _隻 腳'],['S2','我 _的 手 _有 五 _根 手指'],['S2','盒子 _裡 _有 六 _顆 糖果'],
 ['S2','蜘蛛 _有 八 _隻 腳'],['S2','我 _有 九 _枝 鉛筆'],['S2','我 _有 十 _根 手指'],['S2','盒子 _裡 _有 零 _顆 糖果'],['S2','螞蟻 _有 六 _隻 腳'],['S2','弟弟 _有 七 _顆 彈珠'],
 /* 時間方位 */['S3','半夜 _大家 _都在 睡覺'],['S3','今天 我 _要 _去 動物園'],['S3','現在 我 _要 吃飯'],['S3','剛才 弟弟 _在 哭泣'],['S3','等一下 我們 _去 公園'],['S3','星期一 我 _要 _去 學校'],
 ['S3','星期二 我 _在 操場 跑步'],['S3','星期三 我 _在 教室 畫畫'],['S3','星期四 我 _在 圖書館 看書'],['S3','星期五 我 _在 教室 唱歌'],['S1','杯子 _在 盤子 _的 左邊'],['S1','外面 _在下雨，我 _要帶 雨傘'],
 ['S1','球 _在 桌子 _的 下面'],['S1','貓 _在 箱子 _的 裡面'],['S1','書包 _在 椅子 _的 右邊'],['S1','老師 _站在 黑板 _的 前面'],['S1','弟弟 _躲在 門 _的 後面'],['S1','鳥 _在 大樹 _的 上面'],
 /* 狀態 */['S1','弟弟 _的 鞋子 _很 小'],['S1','弟弟 _比 哥哥 矮'],['S1','字典 _很 厚'],['S1','氣球 _很 輕'],['S1','電風扇 _吹起來 _很 涼'],['S1','衣服 _都 濕 _了'],['S1','火鍋 _很 辣'],['S1','海苔 _很 鹹'],
 ['S1','垃圾桶 _很 臭'],['S1','衣服 _很 骯髒'],['S1','書櫃 _很 整齊'],['S1','客廳 _很 混亂'],['S1','圖書館 _很 安靜'],['S2','我 穿 新 _的 鞋子'],['S1','爺爺 _的 腳踏車 _很 舊'],['S1','月亮 _很 圓'],
 ['S1','菜刀 _很 鈍'],['S1','鏡子 _摸起來 _很 光滑'],['S1','樹幹 _摸起來 _很 粗糙'],['S1','妹妹 _覺得 _有點 害羞'],['S1','走路 _要 小心'],['S1','瓦斯爐 _很 危險'],['S1','汽車 _要 停止'],
 ['S1','弟弟 _跟 妹妹 _說 對不起'],['S1','請問 廁所 _在 哪裡'],['S1','老師 _說 請進'],['S1','媽媽 _對 客人 _說 請坐'],['S1','你 _在 看書'],['S1','你們 _一起去 公園'],['S1','你 _在 _吃 什麼'],['S1','誰 _在 唱歌'],
 ['S1','西瓜 _很 大'],['S1','長頸鹿 _很 高'],['S1','火車 _很 長'],['S1','鉛筆 _很 短'],['S1','書包 _很 重'],['S1','兔子 _跑得 _很 快'],['S1','烏龜 _走得 _很 慢'],['S1','石頭 _很 硬'],['S1','棉被 _很 軟'],
 ['S1','糖果 _很 甜'],['S1','檸檬 _很 酸'],['S1','苦瓜 _很 苦'],['S1','花朵 _很 香'],['S1','杯子 _空了'],['S1','杯子 _裡 _裝滿了 牛奶'],['S1','鉛筆 _很 尖'],
 /* 補：還沒有句子的詞 */['S1','醫生 _聽 我 _的 心臟'],['S1','我 _用 胸部 _呼吸'],['S1','跑步 _讓 我 _的 肺 _變強壯'],['S1','我 _吃飽了，胃 _很 舒服'],['S1','我 _坐下來，臀部 _碰到 椅子'],
 ['S1','襪子 _包住 我 _的 腳跟'],['S1','醫生 _看 我 _的 血液'],['S2','我 _會數 一 _、 二 _、 三'],['S2','天空 _有一 百 _顆 星星'],['S2','樹上 _有一 千 _片 樹葉']];
const HTOK=x=>x.startsWith('_')?F(x.slice(1)):has(x)?C(x):{t:x,c:1};
for(const [S,str] of HAND){const it=add(S,'hand',str.split(' ').map(HTOK));if(it){const ws=it.segs.map((g,i)=>[g,i]).filter(([g])=>g.w);it.sw={};for(const [g,i] of ws){const w=VID.get(g.w);it.sw[i]=V.filter(v=>v.hasImage&&v.category===w.category&&v.id!==w.id).map(v=>v.id).slice(0,30)}}}
/* ---------- 輸出 ---------- */
const sw2=it=>{for(const k of Object.keys(it.sw||{})){it.sw[k]=[...new Set(it.sw[k].filter(Boolean))];if(!it.sw[k].length)delete it.sw[k]}if(it.sw&&!Object.keys(it.sw).length)delete it.sw};
items.forEach(sw2);
/* 換一節再說（語句表達站 ★★，教師 2026-12-11）：S1／S2 的「人物＋動詞＋東西」「人物＋在＋動作」換一節車廂，成為新的句子
   東西只換同一個動詞也能用的同類東西；S2 有修飾語（紅色的…）只換人物，避免「紅色的香蕉」 */
/* 長得像的人物照片：同一組不互相換（教師 2026-12-11），和 arch/la2-sent.js 的 SX.LOOK 相同 */
const LOOK={};[['爸爸','叔叔','男人','舅舅'],['媽媽','阿姨','女人','舅媽'],['哥哥','弟弟','男孩'],['姐姐','妹妹','女孩'],['爺爺','外公'],['奶奶','外婆']].forEach((g,k)=>g.forEach(w=>LOOK[w]=k));
const alike=(a,b)=>LOOK[a]!=null&&LOOK[a]===LOOK[b];
const hsh=t=>{let h=0;for(const ch of t)h=(h*31+ch.charCodeAt(0))>>>0;return h};
for(const it of items){if(!(it.kind==='vo'||it.kind==='pa')||!(it.s==='S1'||it.s==='S2')||!it.sw)continue;
 const ks=it.s==='S2'?['0']:['2','0'],vx=[];
 for(const k of ks){const L=(it.sw[k]||[]).filter(x=>x!==it.segs[+k].w);if(!L.length)continue;const h=hsh(it.id+k);
  for(let j=0;j<Math.min(L.length,6);j++){const nw=L[(h+j)%L.length],v=VID.get(nw);if(!v)continue;const segs=it.segs.map((g,i)=>i===+k?{t:v.word,w:nw}:g);if(genBad(segs))continue;const ot=it.segs[+k].t||'';if(!ot||ot.includes(v.word)||v.word.includes(ot)||it.text.includes(v.word)||alike(ot,v.word))continue;   /* 足球→球：說原句也會過，不要 */vx.push({i:+k,w:nw,text:textOf(segs)});break}}
 if(vx.length)it.vx=vx}
const cnt={},words=new Set();for(const it of items){cnt[it.s]=(cnt[it.s]||0)+1;it.segs.forEach(g=>g.w&&words.add(g.w))}
const out={schema:'vx2-sent-bank-1',kind:'sentence',made:new Date().toISOString().slice(0,10),note:'node tools/make-sent.mjs 產生；S0–S4 語句結構；segs 的 w＝有圖片的詞、c＝文字卡、f＝固定小字',items};
fs.writeFileSync(path.join(ROOT,'vocab/lang/sent-bank.json'),JSON.stringify(out));
/* 錄音清單：整句、前半句（補說用）、每一節車廂念的字 */
const tts=new Set();const unit=segs=>{const u=[];let pre='';segs.forEach((g,i)=>{if(g.f){if(u.length&&i===segs.length-1)u[u.length-1]+=g.t;else pre+=g.t;return}u.push(pre+g.t);pre=''});if(pre&&u.length)u[u.length-1]+=pre;return u};
for(const it of items){tts.add(it.text);(it.vx||[]).forEach(x=>tts.add(x.text));unit(it.segs).forEach(t=>tts.add(t));const last=it.segs.map((g,i)=>[g,i]).filter(([g])=>!g.f).pop();if(last){const pre=textOf(it.segs.slice(0,last[1]));if(pre)tts.add(pre)}}
['把圖卡放進火車車廂','聽句子，補上少了的圖卡','聽句子，選出對的那一組','一段一段聽，把圖卡放進車廂','聽完句子，把圖卡排好','聽前面，說出後面','先排好火車，再說出整句','換了一節，說說看新的句子','句子變長了，再說一次','說出整個句子'].forEach(t=>tts.add(t));
fs.mkdirSync(path.join(ROOT,'dist'),{recursive:true});fs.writeFileSync(path.join(ROOT,'dist/sent-tts-list.txt'),[...tts].join('\n')+'\n');
/* 檢查表 */
const lv={},ct={};for(const it of items){const ws=new Set(it.segs.filter(g=>g.w).map(g=>g.w));for(const w of ws){const v=VID.get(w);lv[v.levelId]=(lv[v.levelId]||0)+1;ct[v.category]=(ct[v.category]||0)+1}}
const lvw={};for(const w of words){const v=VID.get(w);lvw[v.levelId]=(lvw[v.levelId]||0)+1}
let md='# SENT-REVIEW｜語言理解站、語句表達站 句子題庫（待教師檢查）\n\n由 `node tools/make-sent.mjs` 產生。不適合的句子：告訴我，或在後台詞彙詳細頁取消勾選。\n\n';
md+=`共 ${items.length} 句（${Object.entries(cnt).sort().map(([k,n])=>k+' '+n).join('、')}），用到 ${words.size} 個有圖片的詞。\n\n`;
md+='| Level | 用到的詞 | 句子次數 |\n|---|---|---|\n'+Object.keys(lv).sort().map(k=>`| ${k} | ${lvw[k]||0} | ${lv[k]} |`).join('\n')+'\n\n';
const SN={S0:'S0 語句補充（＿＿是空格）',S1:'S1 基本簡單句',S2:'S2 加修飾語',S3:'S3 加時間與地點',S4:'S4 因為…所以…'};
for(const S of ['S0','S1','S2','S3','S4']){const L=items.filter(i=>i.s===S);md+=`## ${SN[S]}（${L.length} 句）\n\n`;md+=L.map(i=>'- '+(i.blank!=null?i.segs.map((g,k)=>k===i.blank?'＿＿':g.t).join(''):i.segs.map(g=>g.f?g.t:g.w?'【'+g.t+'】':'〔'+g.t+'〕').join(''))).join('\n')+'\n\n'}
{const V2=items.filter(i=>i.vx);md+=`## 換一節再說（語句表達站 ★★；${V2.length} 句，${V2.reduce((a,i)=>a+i.vx.length,0)} 種換法）\n\n`+V2.map(i=>'- '+i.text+' → '+i.vx.map(x=>x.text).join('／')).join('\n')+'\n\n'}
fs.writeFileSync(path.join(ROOT,'SENT-REVIEW.md'),md);
console.log('句子',items.length,cnt,'用到的詞',words.size,'錄音',tts.size);
console.log(Object.keys(lv).sort().map(k=>k+':'+(lvw[k]||0)+'詞/'+lv[k]).join(' '));console.log(Object.entries(ct).map(x=>x.join(':')).join(' '));
