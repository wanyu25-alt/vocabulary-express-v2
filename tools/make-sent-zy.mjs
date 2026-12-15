// 句子畫面的注音表（教師 2026-12-11：國字旁邊都要有注音）
// 有圖片的詞用詞庫的注音；這裡只產生「沒有圖片的字」：文字卡（梳、吃…）、小字（在、的、因為…）、題目說明。
// 自動注音用 pinyin-pro 整段一起判斷（破音字較準），再套用 OVR 的人工修正（已對照教育部《重編國語辭典修訂本》）。
// 用法：node tools/make-sent-zy.mjs   → vocab/lang/sent-zy.json、SENT-ZY-REVIEW.md
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = new URL('..', import.meta.url).pathname;
const P = require(ROOT + 'lib/pinyin-pro.js');
const html = fs.readFileSync(ROOT + 'index.html', 'utf8');
const pick = n => { const m = html.match(new RegExp('^const ' + n + '=(.*);\\s*$', 'm')); return eval('(' + m[1] + ')') };
const INI = pick('INI'), FIN = pick('FIN'), TONE = pick('TONE');
const py2zy = p => { let s = p.toLowerCase().replace(/ü/g, 'v'), t = 1; const m = s.match(/([0-5])$/); if (m) { t = +m[1] || 5; s = s.slice(0, -1) }
  let ini = '', fin;
  if (s[0] === 'y') { const r = s.slice(1); fin = r[0] === 'i' ? r : r[0] === 'u' ? 'v' + r.slice(1) : 'i' + r }
  else if (s[0] === 'w') { const r = s.slice(1); fin = r[0] === 'u' ? r : 'u' + r }
  else { const k = s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/); if (k) { ini = k[1]; fin = s.slice(ini.length) } else fin = s;
    if ('jqx'.includes(ini) && ini && fin[0] === 'u') fin = 'v' + fin.slice(1);
    if (['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(ini) && fin === 'i') fin = '' }
  const f = fin === '' ? '' : FIN[fin]; if (f === undefined) return '?';
  return (INI[ini] || '') + f + TONE[t] };
const HAN = /[一-鿿]/;

// 題目說明（要和 arch/la2-sent.js 的 SX.H、SX.Q 一致；測試會檢查）
const UI = ['聽句子，補上少了的圖卡', '聽句子，選出對的那一組', '聽完句子，把圖卡排好', '一段一段聽，把圖卡放進車廂',
  '先聽一聽這一句', '換了一節，說說看新的句子', '換了兩節，說說看新的句子', '聽前面，說出後面', '說出整個句子', '句子變長了，再說一次',
  // 麥克風區和提示列的字（只在這兩站加注音；不在表裡的字只顯示國字）
  '麥克風準備中…', '正在聆聽，請說出來', '我正在聽你說話…', '說完了嗎？讓老師確認吧！', '正在辨識…', '辨識完成！', '先聽一聽…', '準備好就可以說話',
  '請說出後面的句子', '請說出整個句子', '聽聽看新的車廂', '聽聽看每一張圖卡', '聽聽看', '跟著說說看', '收到！', '收到！下一站出發！',
  '系統聽不清楚', '沒關係，再試一次', '我在聽…慢慢說', '我們一起想想看', '慢慢想，再試試看', '慢慢想，不急', '很接近了！再說一次看看',
  '已經用過所有提示了', '可以靠近麥克風，慢慢說喔！', '再聽一次問題', '需要大人幫忙嗎？可以按提示或確認按鈕', '再試一次，你可以的！'];
// 「答對囉」的「囉」（語尾助詞）簡編本、重編本都沒有收這個讀音，所以不加注音（畫面只顯示國字）

// 逐字修正：一、不 照詞庫慣例標本調（詞庫：等一下 ㄉㄥˇ ㄧ ㄒㄧㄚˋ、不要 ㄅㄨˋ ㄧㄠˋ）
const CH = { '一': 'ㄧ', '不': 'ㄅㄨˋ' };
// 句子裡一律這樣念的字（教育部《國語辭典簡編本》2026-12-11 查）：
//   了＝助詞 ˙ㄌㄜ；得＝助詞 ˙ㄉㄜ（跑得很快、覺得）；著＝助詞 ˙ㄓㄜ；垃圾＝ㄌㄜˋ ㄙㄜˋ；夾＝ㄐㄧㄚˊ；划＝ㄏㄨㄚˊ；剝＝ㄅㄛ；
//   繫（繫鞋帶）＝ㄐㄧˋ；背（背書包）＝ㄅㄟ；倒（倒垃圾、倒茶水）＝ㄉㄠˋ；還（還沒）＝ㄏㄞˊ；數（數數）＝ㄕㄨˇ；
//   轉（轉圈、自轉：轉陀螺、呼拉圈、地球儀、車輪在轉）＝ㄓㄨㄢˋ；教（教書、教人）＝ㄐㄧㄠ；彈（彈彈珠：用手指彈）＝ㄊㄢˊ
const CH2 = { '了': 'ㄌㄜ˙', '得': 'ㄉㄜ˙', '著': 'ㄓㄜ˙', '垃': 'ㄌㄜˋ', '圾': 'ㄙㄜˋ', '夾': 'ㄐㄧㄚˊ', '划': 'ㄏㄨㄚˊ', '剝': 'ㄅㄛ',
  '繫': 'ㄐㄧˋ', '背': 'ㄅㄟ', '倒': 'ㄉㄠˋ', '還': 'ㄏㄞˊ', '數': 'ㄕㄨˇ', '轉': 'ㄓㄨㄢˋ', '教': 'ㄐㄧㄠ', '彈': 'ㄊㄢˊ',
  '車': 'ㄔㄜ', '切': 'ㄑㄧㄝ', '間': 'ㄐㄧㄢ',
  '嗎': 'ㄇㄚ˙', '們': 'ㄇㄣ˙', '識': 'ㄕˋ', '喔': 'ㄛ' };   // 嗎 ˙ㄇㄚ；我們 ㄨㄛˇ ˙ㄇㄣ；辨識 ㄅㄧㄢˋ ㄕˋ；喔（嘆詞）ㄛ   // 切（切菜、切開）＝ㄑㄧㄝ；間（房間）＝ㄐㄧㄢ   // 車＝ㄔㄜ（ㄐㄩ 只用在象棋）
// 整段修正（教育部辭典）：key＝文字，value＝整段注音（只含國字，空白分開）
const OVR = {
  '長得好': 'ㄓㄤˇ ㄉㄜ˙ ㄏㄠˇ',          // 生長 ㄕㄥ ㄓㄤˇ
  '樹上長': 'ㄕㄨˋ ㄕㄤˋ ㄓㄤˇ',          // 樹上長滿了果實
  '的東西': 'ㄉㄜ˙ ㄉㄨㄥ ㄒㄧ˙',          // 東西（物品）ㄉㄨㄥ ˙ㄒㄧ
  '吃東西': 'ㄔ ㄉㄨㄥ ㄒㄧ˙', '買東西': 'ㄇㄞˇ ㄉㄨㄥ ㄒㄧ˙', '撿東西': 'ㄐㄧㄢˇ ㄉㄨㄥ ㄒㄧ˙', '煎東西': 'ㄐㄧㄢ ㄉㄨㄥ ㄒㄧ˙',
  '這個': 'ㄓㄜˋ ㄍㄜ˙',                  // 這個 ㄓㄜˋ ˙ㄍㄜ
  '吹哨子': 'ㄔㄨㄟ ㄕㄠˋ ㄗ˙', '的葉子': 'ㄉㄜ˙ ㄧㄝˋ ㄗ˙', '提袋子': 'ㄊㄧˊ ㄉㄞˋ ㄗ˙', '搬東西': 'ㄅㄢ ㄉㄨㄥ ㄒㄧ˙',
  '因為': 'ㄧㄣ ㄨㄟˋ',                   // 因為 ㄧㄣ ㄨㄟˋ
};

const bank = JSON.parse(fs.readFileSync(ROOT + 'vocab/lang/sent-bank.json', 'utf8'));
const texts = new Map();
const add = (t, ctx, pre) => { if (!HAN.test(t)) return; if (!texts.has(t)) texts.set(t, { n: 0, ctx, pre }); texts.get(t).n++ };
const voc = new Map(JSON.parse(fs.readFileSync(ROOT + 'vocab/vocabulary.json', 'utf8')).map(x => [x.id, x]));
// 有圖片的詞：文字和詞庫一樣就用詞庫注音（畫面上同一套）；不一樣的才放進這張表
for (const it of bank.items) for (const g of it.segs) { const c = g.w && voc.get(g.w); if (!g.w || !c || c.word !== g.t || !c.zhuyin) add(g.t, it.text, c && c.zhuyin && g.t.startsWith(c.word) ? c : null) }
for (const t of UI) add(t, '（題目說明）');

// 開頭是圖卡的詞（例：騎車要戴、睡覺前要）：前面用詞庫注音，後面才自動
const auto0 = (t, pre) => { if (!pre) return auto(t); const z = pre.zhuyin.replace(/˙([\u3105-\u3129]+)/g, '$1˙').trim().split(/\s+/), rest = t.slice(pre.word.length);
  return [...z, ...(HAN.test(rest) ? auto(rest).split(' ') : [])].join(' ') };
const auto = t => { const han = [...t].filter(c => HAN.test(c)).join('');
  const a = P.pinyin(han, { type: 'array', toneType: 'num', v: true });
  return [...han].map((c, i) => CH[c] || CH2[c] || py2zy(a[i])).join(' ') };
const out = {}, rows = [];
for (const [t, o] of [...texts].sort((a, b) => a[0].localeCompare(b[0], 'zh-Hant'))) {
  const z = OVR[t] || auto0(t, o.pre), n = [...t].filter(c => HAN.test(c)).length;
  if (z.split(' ').length !== n || z.includes('?')) throw new Error('注音數量不對：' + t + ' ' + z);
  const fix = OVR[t] || [...t].some(c => CH2[c]);
  out[t] = z; rows.push(`| ${t} | ${z} | ${fix ? '人工修正' : ''} | ${o.n} | ${o.ctx} |`) }
fs.writeFileSync(ROOT + 'vocab/lang/sent-zy.json', JSON.stringify({ schema: 'vx2-sent-zy-1', note: 'node tools/make-sent-zy.mjs 產生；有圖片的詞用詞庫注音，不在這裡', ui: UI, zy: out }, null, 0) + '\n');
fs.writeFileSync(ROOT + 'SENT-ZY-REVIEW.md', `# 句子畫面的注音（沒有圖片的字）\n\n由 \`node tools/make-sent-zy.mjs\` 產生，共 ${rows.length} 種。有圖片的詞用詞庫的注音，不列在這裡。\n「一」「不」照詞庫慣例標本調。標「人工修正」的是對照教育部《重編國語辭典修訂本》改過的。\n\n| 文字 | 注音 | 備註 | 出現次數 | 例句 |\n|---|---|---|---|---|\n${rows.join('\n')}\n`);
console.log('寫入', rows.length, '種');
