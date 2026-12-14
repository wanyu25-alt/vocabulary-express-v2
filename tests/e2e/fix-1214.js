// 教師 2026-12-14：題目念的時候說的也算、「黃色的」說「黃色」也算、移除系統推薦、所有選項按下念出詞語（詞彙連結表達站 ★ 點圖片念答案）
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BASE=process.env.BASE||'http://localhost:'+(process.env.E2E_PORT||8124)+'/1124-1-TEST/';let P=0,F=0;const T=(n,c,x)=>{c?P++:F++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x===undefined?null:x).slice(0,900))};
const rd=f=>fs.readFileSync(path.join(__dirname,'lib',f),'utf8'),AS=rd('audio-stub.js')+'\n'+rd('mic-stub.js');
/* 開始某一站某一層級（教材：全部主題），等到可以作答 */
const begin=(p,sid,lv)=>p.evaluate(async([sid,lv])=>{const sl=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('.ov').forEach(e=>e.remove());try{G.on=false;FL.end()}catch(e){}UI.navTo(1);await sl(200);
 const m=FL.mem();m.range='pick';m.dim='theme';m.sel=m.sel||{};m.sel.theme=MAT.dims().theme.map(x=>x.id);m.cat='all';
 const s=LA2.st(sid);FL.setW(5);UI.pick(s.mode);LA2.flow.toLevels(sid);LA2.flow.toSetup(sid,lv);await sl(200);document.querySelector('#fl_go').click();await sl(500);const go=document.querySelector('[onclick="V2.prepGo(1)"]');if(go)go.click();
 for(let i=0;i<120&&!(G.on&&G.cur&&RE.cur&&!G.lock);i++)await sl(100);await sl(300);return{on:G.on,mode:S.set.mode,w:G.cur&&G.cur.text}},[sid,lv]);
const quiet=p=>p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<200&&(G.lock||!__srCur()||MV.busy()||Date.now()<ASR.skipUntil+100);i++)await sl(50)});
(async()=>{const b=await chromium.launch({channel:'chromium'});const c=await b.newContext({viewport:{width:1280,height:800}});await c.addInitScript({content:AS});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(BASE);
 await p.waitForFunction(()=>typeof LA2O!=='undefined'&&S.cards&&S.cards.length>=1000&&LM.map.size>=1000,null,{timeout:60000});await p.waitForTimeout(800);
 await p.evaluate(()=>{window.confirm=()=>true;window.alert=()=>{};S.set.vf=true;S.asrAgreed=1;S.asrDecl=0;__mic.voice(0)});
 /* 一、題目念的時候說對也算 */
 let r=await begin(p,'B01',2);await quiet(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={w:G.cur.text};const n=S.recs.length,i0=G.i;
  ZQ.play([{tts:'這是什麼？請說出圖片中的詞語。請說出圖片中的詞語。'}]);await sl(100);o.busy=MV.busy();__say('這是什麼'+G.cur.text);for(let i=0;i<60&&G.i===i0;i++)await sl(50);
  const R=S.recs.slice(n);o.ok=R.filter(x=>x.outcome==='correct').length;o.dp=R[0]&&R[0].ext&&R[0].ext.oral&&R[0].ext.oral.duringPrompt;return o});
 T('S1 v23.18.0 題目還在念的時候說的不算（聽和說分開）',r.busy&&r.ok===0,r);await p.evaluate(()=>{try{ZQ.stop()}catch(e){}});
 r=await p.evaluate(()=>{const c0=G.cur,c=S.cards.find(x=>x.text==='蟬'&&x.img),o={};G.cur=c;const M=a=>{const m=SK.match([a])||MV.judge([a]);return m?(m.by||'near'):null};o.a=M('這是什麼蟬');o.b=M('請說出圖片中的詞語蟬');o.c=M('這是什麼');o.d=M('蟬子');G.cur=c0;return o});
 T('S1b 一個字的詞：辨識把題目和回答連在一起（這是什麼蟬）也算對；只有題目不算',!!r.a&&r.a!=='near'&&!!r.b&&r.b!=='near'&&(!r.c||r.c==='near'),r);
 await quiet(p);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t)),o={w:G.cur.text};const n=S.recs.length,i0=G.i;
  RE.hint('P4_voice',{level:4,src:'auto',what:'整個詞'});ZQ.play([{tts:G.cur.text+'。'+G.cur.text+'。'+G.cur.text}]);await sl(100);o.busy=MV.busy();__say(G.cur.text);await sl(600);o.ok=S.recs.slice(n).filter(x=>x.outcome==='correct').length;o.same=G.i===i0;
  try{ZQ.stop()}catch(e){}return o});
 T('S2 正在念「整個詞」的提示時不收（避免把喇叭的聲音當成學生說的）',r.busy&&r.ok===0&&r.same,r);
 /* 二、句子：「黃色的」說「黃色」也算 */
 r=await p.evaluate(()=>{const c0=G.cur,m0=S.set.mode;const id=w=>(S.cards.find(x=>x.text===w)||{}).id;
  G.cur={...c0,_ph:{words:['阿姨','黃色的','馬鈴薯'],ids:[id('阿姨'),'VOC0809',id('馬鈴薯')],say:'阿姨吃黃色的馬鈴薯'}};S.set.mode='speak';
  const J=a=>{const x=LA2PH.judge([a]);return x?(x.by||'near'):null};const o={a:J('阿姨吃黃色馬鈴薯'),b:J('阿姨吃黃色的馬鈴薯'),c:J('阿姨吃馬鈴薯'),d:J('阿姨吃黃色的')};G.cur=c0;S.set.mode=m0;return o});
 T('S3 說句子：「黃色的馬鈴薯」說成「黃色馬鈴薯」也算對；漏掉「黃色」或「馬鈴薯」仍是很接近',r.a==='phrase'&&r.b==='phrase'&&r.c==='near'&&r.d==='near',r);
 /* 三、移除系統推薦 */
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));try{G.on=false;FL.end()}catch(e){}const m=FL.mem();m.range='rec';delete m.dim;const m2=FL.mem();
  const o={keys:Object.keys(FL.RANGE),range:m2.range,dim:m2.dim,lv:(m2.sel||{}).level,first:(MAT.dims().level.filter(x=>x.words>0)[0]||{}).id};
  UI.navTo(1);await sl(200);const s=LA2.st('A01');UI.pick(s.mode);LA2.flow.toLevels('A01');LA2.flow.toSetup('A01',1);await sl(300);o.html=document.body.innerText.includes('系統推薦');o.pickOn=!!document.querySelector('button.fn.on[onclick="FL.setRange(\'pick\')"]');return o});
 T('S4 練習範圍沒有「系統推薦」；原本是系統推薦的改成「自行選擇教材」、先選 Level 01',r.keys.join()==='rv,pick'&&r.range==='pick'&&r.dim==='level'&&r.lv&&r.lv.length===1&&r.lv[0]===r.first&&!r.html&&r.pickOn,r);
 /* 四、所有選項按下都念出詞語 */
 const tap=async(sid,lv)=>{const s=await begin(p,sid,lv);return p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<100&&!(G.pk&&S.set.mode==='pick'&&!G.lock);i++)await sl(100);
  if(!G.pk)return{pk:false};const said=[];const ps=PH.say;PH.say=function(items){try{(items||[]).forEach(x=>said.push(x&&(x.tts||x.k||'')))}catch(e){}return ps.apply(this,arguments)};
  const i=G.pk.opts.findIndex(o=>!o.correct);const o0=G.pk.opts[i>=0?i:0],c=S.cards.find(x=>x.id===o0.cid);PICK.choose(i>=0?i:0);await sl(500);PH.say=ps;return{pk:true,want:c&&c.text,said}})};
 for(const [sid,lv,n] of [['A01',1,'詞彙認識站 ★'],['A02',1,'詞彙連結站 ★ 語意選擇'],['B02',2,'詞彙連結表達站 ★★ 選擇後表達'],['C01',1,'綜合練習 ★ 選圖']]){
  r=await tap(sid,lv);T('S5 '+n+'：按下選項就念出那個詞',r.pk&&r.said.some(x=>String(x).includes(r.want)),r)}
 r=await begin(p,'B02',1);
 r=await p.evaluate(async()=>{const sl=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&(G.lock||!RE.cur);i++)await sl(100);const said=[];const ps=PH.say;PH.say=function(items){try{(items||[]).forEach(x=>said.push(x&&(x.tts||x.k||'')))}catch(e){}return ps.apply(this,arguments)};
  const pic=document.querySelector('#pic');if(pic)pic.click();await sl(300);PH.say=ps;return{pic:!!pic,w:G.cur.text,said,h:(RE.cur&&RE.cur.hints||[]).map(h=>h.type+':'+h.src)}});
 T('S6 詞彙連結表達站 ★ 看圖回答：點圖片念出答案，記為「聽了答案」的提示',r.pic&&r.said.some(x=>String(x).includes(r.w))&&r.h.includes('P4_voice:tap'),r);
 T('S7 沒有頁面錯誤',!p.errs.length,p.errs);
 await b.close();console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0)})();
