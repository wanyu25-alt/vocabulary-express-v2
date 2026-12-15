/* 詞彙特快車｜新版學習架構設定（唯一來源）。只有資料，沒有畫面與作答邏輯。
   學生端、教師端、題型引擎、測試都讀這一份；改站別、層級、名稱、提示、教材需求時只改這裡。
   level 欄位：
     star 學習層級星（不是獎勵星星）｜n 題型名稱｜d 給學生看的操作說明｜ic 示意圖示
     act 題型元件代號（見 arch/la2-app.js 的 LA2.ACT；null＝還沒有元件）
     p   傳給題型元件的參數｜hint 提示方式｜need 教材需求代號（見 NEED）
     impl 實作狀態：ready 已有題型直接沿用／adapt 已有題型，本階段修改後接入／modify 已有題型，需要修改（未接入）／built 本階段新建並接入／new 需要新建
     stage 預定完成的開發階段｜gap 缺少的教材｜spec 尚待確認的教學規格｜ok 已確認的教學規格（教師確認日期）
     ad  適性練習（教師 2026-12-11）：題目本身的三段難度。中等＝p；ad[1] 容易、ad[3] 較難、ad[2] 中等時另外要改的值，蓋在 p 上（詞語不換）。
         口語秒數 sw／step、綜合題選圖 pkN／pkDist 會同步到這一題的練習設定。
   學習站停用：enabled:false（程式預設）；教師端另可個別停用，存在 S.set.la2off。 */
window.LA2_CONFIG={
 version:'2.1-a01v2',
 params:{/* 可調整的測試設定，尚待教師與語言治療師確認 */
  rewardPerQuestion:1,   /* 每完成一題的獎勵星星（教師 2026-12-01 決定：一律 1 顆）；與學習層級無關 */
  pickHints:['P1','P2','P4'],  /* 選圖題的提示順序：慢慢想 → 線索 → 指出答案；各層級可用 p.ph 另訂 */
  stepEasy:.4,           /* 自主辨認：前 40% 的題目用一般干擾，之後才用相似的圖 */
  typeRepeat:3000,       /* 注音打字 ★★：安靜多久沒有打字就再念一次（毫秒） */
  typeWordIdle:5000,     /* 注音打字 ★★★：多久沒有按任何鍵，就念「詞語＋注音」；之後每隔這麼久再念一次（毫秒，教師 2026-12-11） */
  phraseOff:[],          /* 短語組合站：不要出現的短語，例如 '黑色木瓜'（教師檢查 PHRASE-REVIEW.md 後填入） */
  matchOff:[],           /* 語意連連看：不要出現的配對，例如 ['雞蛋','早上']（教師檢查 MATCH-PAIRS-REVIEW.md 後填入） */
  qaRepeat:3000,         /* 語意選擇、選擇後表達：念完問題多久還沒選，就再念一次（一次） */
  readGap:1200,          /* ★ 引導辨認：念兩次之間停多久（毫秒） */
  confuse:[['他','她'],['那裡','哪裡'],['桃子','水蜜桃'],['柳丁','橘子','柚子'],['爸爸','叔叔','伯伯','舅舅','姑丈','姨丈'],['媽媽','阿姨','姑姑','舅媽','嬸嬸','伯母'],['爺爺','外公'],['奶奶','外婆'],['哥哥','弟弟','兄弟','兒子'],['姐姐','妹妹','姊妹','女兒'],['青蛙','蟾蜍']],   /* 看圖分不出來、不同時當選項的詞 */
  counts:[5,10,15,20],
  similarOptions:3},
 NEED:{
  img:'有圖片的詞彙',imgZy:'有圖片和注音的詞彙',zy:'有注音的詞彙',name:'名詞類詞彙（有圖片）',
  rel:'語意關聯教材（顏色、用途、特徵、相關物品）',qa:'問句教材（問句、答案、答案圖片）',
  sent:'語句教材（人物、動作、物品）',scene:'相似的情境圖片',phrase:'短語教材（含詞彙關聯）',
  phraseScene:'完整情境圖片（短語用）',struct:'S0–S4 語句教材',gen:'類化教材：同一物品的不同圖片（目前只有 11 個詞有 2 張以上）、不同背景'},
 modes:[
  {id:'quiet',n:'聽讀練習',ic:'🎧',mic:false,goal:'語言理解、詞彙辨認、語意連結及符號轉換，不要求口語回答。',d:'聽一聽、看一看、選一選、打注音'},
  {id:'oral',n:'口語練習',ic:'🗣️',mic:true,goal:'自主詞彙提取、語意表達、語言組合及語句建構，逐步減少對仿說的依賴。',d:'想一想、說一說'},
  {id:'integ',n:'綜合練習',ic:'🧩',mic:true,goal:'整合語言理解與表達能力，促進不同語言能力之間的連結及類化。',d:'先聽懂，再說出來'}],
 stations:[
 /* ---------- 聽讀 ---------- */
 {id:'A01',mode:'quiet',n:'1｜詞彙認識站',ic:'👂',d:'聽詞語、讀文字、看圖選字',goal:'聽覺詞彙辨認、語意理解、文字認讀',ind:['M1','M3','M5','M7'],legacy:1,enabled:true,levels:[
  /* 教師 2026-12-10：刪除原 ★「引導辨認」（太簡單）；原 ★★ → ★（題目加國字＋注音）、原 ★★★ → ★★、新增 ★★★「看圖選字」。
     lid 是固定代號：舊紀錄只有星數，換算見 la2-app.js 的 LA2.lvOf */
  {star:1,lid:'pic4',n:'聽詞選圖',d:'聽詞語、看文字，從四張同類的圖裡選一張',ic:'🍎🍇🍌',act:'pick',p:{n:4,dist:'same',zyq:1,ph:['R']},ad:{1:{n:3,dist:'diff'},3:{zyq:0}},hint:'題目會念，也顯示國字＋注音；提示只有「再念一次」（不算提示）',need:['img'],impl:'ready',stage:1,ok:'同類依語言屬性的細分類；易混淆詞組：params.confuse＋教師在「學習架構 → 易混淆詞」勾選的組合（教師 2026-12-11）'},
  {star:2,lid:'readPic',n:'文字辨認',d:'自己念念看，從三張圖裡選一張',ic:'字🖼️',act:'readPic',p:{n:3,dist:'diff',text:1,read:1,clue:1,ph:['P2']},ad:{1:{n:2},3:{n:4,dist:'same'}},hint:'題目是國字＋注音，不念出讀音；點圖片會念出圖片的名稱，0.3 秒內跳出「答對了／再加油」；提示只說類別',need:['imgZy'],impl:'ready',stage:2},
  {star:3,lid:'picText',n:'看圖選字',d:'看圖片，從三個詞語裡選出對的文字',ic:'🖼️字',act:'picText',p:{n:3,dist:'same',len:1,opt:'zy',text:1,read:1,ph:['P2','P4']},ad:{1:{dist:'diff'},3:{n:4}},hint:'題目只有圖片、不念；三個選項是國字＋注音、字數一樣的同類詞；點選項會念出那個詞，0.3 秒內跳出「答對了／再加油」；提示：語意線索 → 指出答案',need:['imgZy'],impl:'ready',stage:2}]},
 {id:'A03',mode:'quiet',n:'2｜注音打字站',ic:'⌨️',d:'用注音把詞語打出來',goal:'語音、圖像與文字符號的連結及轉換',ind:['M2','M3','M5','M7'],legacy:2,enabled:true,levels:[
  {star:1,n:'看圖打字',d:'看圖、聽詞語，一個音一個音打',ic:'🖼️⌨️',act:'typePic',p:{},hint:'逐音語音引導',need:['imgZy'],impl:'ready',stage:1},
  {star:2,n:'聽音打字',d:'看國字、聽聲音，一個音一個音打',ic:'👂⌨️',act:'typeListen',p:{rep:3000},ad:{1:{rep:2000},3:{rep:5000}},hint:'畫面不顯示注音；一次念一個音，3 秒沒打就再念，直到打出來',need:['imgZy'],impl:'adapt',stage:1},
  {star:3,n:'看字打字',d:'看國字，打出注音',ic:'字⌨️',act:'typeWord',p:{idle:5000},ad:{1:{idle:4000},3:{idle:8000}},hint:'開始時念出詞語；5 秒沒有按任何鍵，念「詞語＋一個一個注音」，之後每 5 秒再念一次',need:['zy'],impl:'adapt',stage:1}]},
 {id:'A02',mode:'quiet',n:'3｜詞彙連結站',ic:'🔗',d:'把有關係的連在一起',goal:'語意關聯、問句理解',ind:['M1','M8','M5'],legacy:3,enabled:true,levels:[
  {star:1,n:'語意選擇',d:'聽問題，從三張圖裡選出答案',ic:'❓',act:'qaPick',p:{n:3,dist:'same',missOpen:2,clue:1,autoClue:1,nudge:1,ph:['R','P2','P4']},ad:{1:{dist:'diff',missOpen:0},2:{missOpen:0},3:{n:4,missOpen:0,autoClue:0}},hint:'念問題並顯示文字；三張同類、相似的圖（連續 2 題第一次就選錯，下一題改成不同類，答對後再回到同類；教師 2026-12-11）；選錯自動說線索；提示：再念一次 → 線索 → 指出答案',need:['qa'],impl:'built',stage:3},
  {star:2,n:'語意連連看',d:'把常常一起出現的東西連起來',ic:'🪢',act:'match',p:{pairs:3,ph:['P4'],nudge:1},ad:{1:{pairs:2},3:{pairs:4}},hint:'一題 3 組圖對圖；點圖會念出詞語；點左邊再點右邊；連錯搖一下可以再試；提示：指出一組',need:['rel'],impl:'built',stage:3,ok:'配對資料是自動整理的；教師在「學習架構 → 語意連連看配對檢查」取消勾選的配對不出題（教師 2026-12-11）'}]},
 {id:'A04',mode:'quiet',n:'4｜語言理解站',ic:'📖',d:'聽句子，選圖片或排順序',goal:'短語理解、語句理解、語言元素辨識及順序組織',ind:['M1','M8','M9','M5'],legacy:5,enabled:true,levels:[
  {star:1,n:'語句辨認',d:'聽句子，補上少了的圖卡，或選出對的那一組',ic:'🖼️🖼️',act:'sentPick',p:{sx:'pick',ss:['S0','S1']},hint:'「句子填空」和「比一比」輪流出；3 秒沒選再念一次句子；大人提示：再念一次 → 指出答案',need:['sent'],impl:'built',stage:4,ok:'情境圖：目前用圖卡組合代替，之後有情境圖再換（教師 2026-12-10）'},
  {star:2,n:'分段排列',d:'一段一段聽，把圖卡放進火車車廂',ic:'🔢',act:'sentPick',p:{sx:'train',seg:1,ss:['S1','S2']},hint:'一次念一段；4 秒沒放，該放的圖卡輕輕發亮；可以拖曳或點一下圖卡',need:['sent'],impl:'built',stage:4},
  {star:3,n:'自主排列',d:'聽完句子，自己選圖卡排進火車',ic:'🧩',act:'sentPick',p:{sx:'train',extra:2,ss:['S2','S3','S4']},hint:'念完整句；月台多 2 張干擾卡；第一次放錯後，該放的圖卡發亮',need:['sent'],impl:'built',stage:4,ok:'干擾圖卡 2 張（p.extra，教師 2026-12-11 確認）'}]},
 /* ---------- 口語 ---------- */
 {id:'B01',mode:'oral',n:'1｜詞彙提取站',ic:'💬',d:'看圖片，說出詞語',goal:'自主命名、詞彙提取',ind:['M4','M5','M7'],legacy:2,enabled:true,levels:[
  {star:1,n:'引導說詞',d:'先自己想，卡住時會給提示',ic:'🖼️🗣️',act:'name',p:{hints:['P3v','P4v'],auto:'P3',sw:3,step:5},ad:{1:{sw:2,step:4},3:{sw:5,step:7}},hint:'3 秒沒說出念第 1 個字，之後每 5 秒：前 2 個字 → … → 整個詞（重複）；不念注音（教師 2026-12-14）',need:['name'],impl:'ready',stage:1,ok:'提示秒數：3 秒、之後每 5 秒，從聲音播完開始算（教師 2026-12-11 確認）'},
  {star:2,n:'自主說詞',d:'自己想、自己說',ic:'🗣️',act:'name',p:{hints:['P3v'],auto:'P3',sw:15,noTurn:1},ad:{1:{sw:10},3:{sw:20}},hint:'15 秒沒說出，自動念第 1 個字一次；大人也可以按提示（口語練習不念注音，教師 2026-12-14）',need:['name'],impl:'ready',stage:1,ok:'15 秒沒說出自動念首音（教師 2026-12-11）'}]},
 {id:'B02',mode:'oral',n:'2｜詞彙連結表達站',ic:'🙋',d:'聽問題，說出答案',goal:'問句理解、語意提取與口語表達',ind:['M1','M4','M8','M5'],legacy:3,enabled:true,levels:[
  {star:1,n:'聽問題、跟著說',d:'聽問題，再聽答案，跟著說出來',ic:'👂🗣️',act:'qaSay',p:{pic:1,model:1,hints:['P3v','P4v'],auto:'P3',sw:0.5,step:3},ad:{1:{sw:0.5,step:3},3:{sw:3,step:4}},hint:'圖片直接顯示；念完問題接著念答案（示範，不算提示），學生跟著說；沒說出每 3 秒再示範一次，最多 3 次，之後請大人確認（教師 2026-12-14 由「看圖回答」改成仿說）',need:['qa'],impl:'adapt',stage:3},
  {star:2,n:'選擇後表達',d:'聽問題，先選圖片，再說出答案',ic:'👉🗣️',act:'pickSay',p:{qa:1,n:3,dist:'diff',clue:1,autoClue:1,nudge:1,ph:['R','P2','P4'],hints:['P3v','P4v'],auto:'P3',sw:3,step:5},ad:{1:{n:2,sw:2,step:4},3:{dist:'same',sw:5,step:7}},hint:'選圖同語意選擇；說的時候：3 秒沒說出念第 1 個字，之後每 5 秒多念一個字（不念注音）',need:['qa'],impl:'built',stage:3}]},
 {id:'B03',mode:'oral',n:'3｜短語組合站',ic:'➕',d:'把詞語組合起來說',goal:'語言組合、語意組織及組合彈性',ind:['M4','M8','M9','M5'],legacy:4,enabled:true,levels:[
  {star:1,n:'雙元素組合',d:'兩張圖卡合起來說',ic:'②',act:'phrase',p:{kinds:['vo','pa','co'],hints:['P4v'],auto:'P3',sw:3,step:5},hint:'動作＋物品、人物＋動作、顏色＋物品；點圖卡聽詞語；3 秒念每張圖卡，之後每 5 秒念整個短語',need:['phrase'],impl:'built',stage:4},
  {star:2,n:'三元素組合',d:'三張圖卡合起來說',ic:'③',act:'phrase',p:{kinds:['pvo'],part:2,hints:['P4v'],auto:'P3',sw:10,step:10},hint:'人物＋動作＋物品；點圖卡聽詞語；10 秒念第一張圖卡，再 10 秒念前兩張，之後由大人幫忙',need:['phrase'],impl:'built',stage:4},
  {star:3,n:'情境短語表達',d:'看情境圖，自己說短語',ic:'🏞️🗣️',act:null,p:{},hint:'必要時提示',need:['phrase','phraseScene'],impl:'modify',stage:4,gap:['phraseScene']}]},
 {id:'B04',mode:'oral',n:'4｜語句表達站',ic:'📝',d:'說出完整的句子',goal:'語句建構、語言完整度及語句擴展',ind:['M4','M8','M9','M5'],legacy:5,enabled:true,
  structures:[{id:'S0',n:'語句補充',ex:'妹妹吃＿＿。'},{id:'S1',n:'基本簡單句',ex:'妹妹吃蘋果。'},{id:'S2',n:'修飾語',ex:'妹妹吃紅色的蘋果。'},{id:'S3',n:'時間與地點',ex:'妹妹早上在家吃蘋果。'},{id:'S4',n:'因果複句',ex:'因為妹妹肚子餓，所以她吃蘋果。'}],levels:[
  {star:1,n:'引導表達',d:'聽前面，看圖卡說出後面',ic:'🧭🗣️',act:'sentSay',p:{sx:'tail',ss:['S0','S1'],hints:['P4v'],auto:'P3',sw:3,step:5},hint:'句子補說：念前半句；3 秒沒說出念後半句第一個詞，之後每 5 秒多念一個，最後念整句',need:['struct'],impl:'built',stage:4},
  {star:2,n:'線索表達',d:'換一節車廂，說出新的句子',ic:'🔎🗣️',act:'sentSay',p:{sx:'swap',ss:['S1','S2'],hints:['P4v'],auto:'P3',sw:5,step:5},hint:'先聽原句；隨機換一節車廂（人物、物品、顏色都可能，換完的句子要通順）後說出新句子；連續 2 題說對又快就一次換兩節；5 秒沒說出念新換上的詞，之後每 5 秒念整句新句子（教師 2026-12-15）',need:['struct'],impl:'built',stage:4},
  {star:3,n:'自主表達',d:'句子變長挑戰：火車加長，再說一次',ic:'🌟🗣️',act:'sentSay',p:{sx:'grow',ss:['S2','S3','S4'],hints:['P4v'],auto:'P3',sw:5,step:5},hint:'從短句開始說，過關後加掛車廂再說（最多 3 階）；說到一半以上的詞、而且新加的車廂都說到就過關（分幾次說也算）；5 秒沒說出念每張圖卡，之後每 5 秒念整句（教師 2026-12-15）',need:['struct'],impl:'built',stage:4,ok:'S0–S4 依星級自動分配（教師 2026-12-10），p.ss 可調整'}]},
 /* ---------- 綜合 ---------- */
 {id:'C01',mode:'integ',n:'1｜詞彙整合站',ic:'🎯',d:'先聽詞選圖，再說出來',goal:'詞彙理解與提取的整合、不同表徵間的轉換',ind:['M1','M3','M4','M5'],legacy:1,enabled:true,levels:[
  {star:1,n:'引導說詞',d:'選圖片，再跟著提示說',ic:'🖼️🗣️',act:'pickSay',p:{n:3,dist:'mix',nudge:1,hints:['P3v','P4v'],auto:'P3',sw:3,step:5},ad:{1:{pkN:2,sw:2,step:4},3:{pkDist:'near',sw:5,step:7}},hint:'3 秒沒說出念第 1 個字，之後每 5 秒：前 2 個字 → … → 整個詞（不念注音）',need:['name'],impl:'adapt',stage:1},
  {star:2,n:'自主說詞',d:'選圖片，再自己說',ic:'👂🗣️',act:'pickSay',p:{n:3,dist:'mix',hints:['P3v','P4v'],auto:'off',sw:15},ad:{1:{pkN:2,auto:'P3',noTurn:1},3:{pkDist:'near'}},hint:'必要時由大人按提示',need:['name'],impl:'adapt',stage:1},
  {star:3,n:'自主辨認與表達',d:'選比較像的圖片，再自己說',ic:'🌟',act:'pickSay',p:{n:3,dist:'near',ph:['P1','P2'],hints:['P3v'],auto:'off',sw:15},ad:{1:{pkDist:'mix',auto:'P3',sw:20,noTurn:1},3:{pkN:4}},hint:'第 1 個字（由大人按；口語練習不念注音）',need:['name'],impl:'adapt',stage:1,ok:'先不加入注音輸入（教師 2026-12-11）'}]},
 {id:'C02',mode:'integ',n:'2｜語意整合站',ic:'💡',d:'聽問題，選一選、說一說',goal:'語意理解與口語表達的整合',ind:['M1','M4','M8','M5'],legacy:3,enabled:true,levels:[
  {star:1,n:'引導問答',d:'聽問題、選圖片，再跟著說',ic:'❓🖼️',act:null,p:{},hint:'引導口語回答',need:['qa'],impl:'new',stage:5,todo:'教材已有（詞彙連結站的問句題庫），題型尚未製作'},
  {star:2,n:'自選自答',d:'自己選答案，再自己說',ic:'👉🗣️',act:null,p:{},hint:'必要時提示',need:['qa'],impl:'new',stage:5,todo:'教材已有（詞彙連結站的問句題庫），題型尚未製作'},
  {star:3,n:'先說再選',d:'先說答案，再選圖片確認',ic:'🗣️👉',act:null,p:{},hint:'必要時提示',need:['qa'],impl:'new',stage:5,todo:'教材已有（詞彙連結站的問句題庫），題型尚未製作'}]},
 {id:'C03',mode:'integ',n:'3｜語言組織站',ic:'🧩',d:'排圖卡，再說出來',goal:'語言元素的排列、組織及表達',ind:['M4','M8','M9','M5'],legacy:4,enabled:true,levels:[
  {star:1,n:'引導排列與表達',d:'照順序排圖卡，再說出來',ic:'🔢🗣️',act:null,p:{},hint:'排列順序及語音引導',need:['phrase','sent'],impl:'modify',stage:5,todo:'教材已有（短語、句子題庫），題型尚未製作'},
  {star:2,n:'自主排列與表達',d:'自己排圖卡，再說出來',ic:'🧩🗣️',act:null,p:{},hint:'提供必要圖卡',need:['phrase','sent'],impl:'modify',stage:5,todo:'教材已有（短語、句子題庫），題型尚未製作'},
  {star:3,n:'情境組織與表達',d:'看情境，自己選、排、說',ic:'🏞️🧩',act:null,p:{},hint:'必要時提示',need:['sent','scene'],impl:'new',stage:5,gap:['scene']}]},
 {id:'C04',mode:'integ',n:'4｜語言類化站',ic:'🌈',d:'換一張圖片，也認得、說得出',goal:'詞彙概念的遷移、語言運用的彈性',ind:['M6','M4','M9','M5'],legacy:6,enabled:true,levels:[
  {star:1,n:'引導類化',d:'看原來的圖，再認新的圖',ic:'⚓',act:null,p:{},hint:'定錨圖片及語音提示',need:['gen'],impl:'modify',stage:5,gap:['gen']},
  {star:2,n:'線索類化',d:'認新的圖，自己說',ic:'🔎',act:null,p:{},hint:'必要時提示',need:['gen'],impl:'modify',stage:5,gap:['gen']},
  {star:3,n:'自主類化',d:'沒看過的圖，也說得出來',ic:'🌈',act:null,p:{},hint:'不主動提示',need:['gen'],impl:'modify',stage:5,gap:['gen'],todo:'「未曾練習過」的判定方式：做這一站時再決定'}]}]
};
