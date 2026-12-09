document.querySelectorAll('[data-img]').forEach(e=>e.src=IMG[e.dataset.img]);

/* ---------- storage ---------- */
const K='ar_';
const db={get(k,d){try{const v=localStorage.getItem(K+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){toast('保存できませんでした')}}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const yen=n=>'¥'+Math.round(n).toLocaleString('ja-JP');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2200)}

/* ---------- time (debug override) ---------- */
function now(){const o=db.get('debugHour',null);const d=new Date();if(o!==null){d.setHours(o,15,0,0)}return d}
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const WD='日月火水木金土';
const isNight=()=>{const h=now().getHours();return h>=17||h<6};

/* ---------- stage helpers ---------- */
function stageImg(stage,name,x,y,opt={}){ // x=center, y=bottom in native dots
  const [W,H]=stage._wh; const [w,h]=SZ[name]; const s=opt.scale||1;
  const im=document.createElement('img'); im.src=IMG[name]; im.className='spr'+(opt.dim?' dim':'');
  im.style.width=(w*s/W*100)+'%'; im.style.left=((x-w*s/2)/W*100)+'%'; im.style.top=((y-h*s)/H*100)+'%';
  if(opt.flip)im.style.transform='scaleX(-1)'; if(opt.z)im.style.zIndex=opt.z; if(opt.onclick)im.onclick=opt.onclick;
  stage.appendChild(im); return im;
}
function setStage(stage,W,H,bg){stage.innerHTML='';stage._wh=[W,H];const b=document.createElement('img');b.className='bg';b.src=IMG[bg];stage.appendChild(b)}
function hot(stage,x0,y0,x1,y1,label,fn){const [W,H]=stage._wh;const d=document.createElement('button');d.className='hot';
  Object.assign(d.style,{left:x0/W*100+'%',top:y0/H*100+'%',width:(x1-x0)/W*100+'%',height:(y1-y0)/H*100+'%'});d.onclick=fn;stage.appendChild(d);
  if(label){const t=document.createElement('div');t.className='tag';t.textContent=label;Object.assign(t.style,{left:(x0+x1)/2/W*100+'%',top:y0/H*100+'%'});stage.appendChild(t)}}

/* ---------- outfits ---------- */
const OUTFITS={dress:{n:'いつものゴスロリ',p:0,idle:['stand','blink'],img:'mia_stand'},pj:{n:'パジャマ',p:0,idle:['mia_pj_0','mia_pj_1'],img:'mia_pj_0'},
 room:{n:'部屋着',p:3000,idle:['mia_room_0','mia_room_1'],img:'mia_room_0'},apron:{n:'エプロン',p:0,idle:['mia_apron_0','mia_apron_0'],img:'mia_apron_0'},
 out:{n:'お出かけ服',p:5000,idle:['mia_out_0','mia_out_1'],img:'mia_out_0'}};
const FURN={cushion:{n:'ハートのクッション',p:1200,x:232,y:352,s:.5},rabbit:{n:'うさぎのぬいぐるみ',p:1800,x:205,y:300,s:.42},mirror:{n:'姿見',p:3500,x:508,y:332,s:.55},
 dresser:{n:'ドレッサー',p:6000,x:478,y:300,s:.5},table:{n:'ローテーブル',p:2500,x:410,y:356,s:.5},lamp:{n:'フロアランプ',p:2800,x:518,y:300,s:.5},
 plant:{n:'観葉植物',p:1500,x:160,y:300,s:.42},sofa:{n:'ソファ',p:8000,x:438,y:352,s:.55},clock:{n:'壁掛け時計',p:2000,x:380,y:120,s:.45}};
function owned(){return db.get('owned',{outfits:['dress','pj','apron'],furn:[],placed:[]})}
function curOutfit(){return db.get('outfit','dress')}

/* ---------- where is mia ---------- */
const PLACE_MIN={bath:90,kitchen:90,wash:30,desk:120};
function place(){const p=db.get('place',{p:'room',at:0});if(p.p!=='room'&&Date.now()-p.at>(PLACE_MIN[p.p]||90)*60000){db.set('place',{p:'room',at:Date.now()});return 'room'}return p.p}
function setPlace(p){db.set('place',{p,at:Date.now()});renderAll()}
/* ---------- mia schedule ---------- */
function plan(){
  const h=now().getHours(), o=curOutfit();
  const day=(o==='pj'||o==='apron')?'dress':o; const nightO=owned().outfits.includes('pj')?'pj':day;
  const sa=db.get('sleepAt',0);if(Date.now()-sa<9*3600000&&(h>=20||h<10)) return {st:'すやすや寝てる',pose:'mia_a_sleep_lie',x:118,y:262,anim:null,outfit:'pj',line:'……すう……すう……（おやすみって言ったら、すぐ寝た）'};
  if(h>=2&&h<7) return {st:'すやすや寝てる',pose:'mia_a_sleep_lie',x:118,y:262,anim:null,outfit:'pj',line:'……すう……すう……（よく寝てる）'};
  if(h<9) return {st:'ねむい…',pose:day==='dress'?'mia_sleepy':OUTFITS[day].img,x:330,y:332,anim:null,outfit:day,line:'おはよ……まだねむい。……いってらっしゃい。きをつけてね'};
  if(h<12) return {st:'ごろごろ中',pose:day==='dress'?'mia_sit_knees':OUTFITS[day].img,x:300,y:338,anim:null,outfit:day,line:'しごと、がんばってる？　みあはラグの上でごろごろしてる'};
  if(h<15) return {st:'外を見てる',pose:day==='dress'?'mia_back':OUTFITS[day].img,x:266,y:270,anim:null,outfit:day,line:'そと、いい天気。……ようへいは、いまなにしてるのかな'};
  if(h<19) return {st:'そわそわ中',pose:day==='dress'?'mia_side':OUTFITS[day].img,x:430,y:300,anim:null,outfit:day,line:'そろそろ帰ってくる？　……べつに、まってないけど'};
  if(h<22) return {st:'いっしょにいる',pose:OUTFITS[day].img,x:330,y:332,anim:OUTFITS[day].idle,outfit:day,line:'おかえり。……今日もはたらいてきたんだ。えらい'};
  return {st:'まったり中',pose:OUTFITS[nightO].img,x:330,y:332,anim:OUTFITS[nightO].idle,outfit:nightO,line:'もうこんな時間。……ねむくなるまで、ここにいて'};
}
let animT=null;
function renderHome(){
  const d=now(); const h=d.getHours();
  document.getElementById('dateline').textContent=`${d.getMonth()+1}月${d.getDate()}日（${WD[d.getDay()]}）　${h<12?'AM':'PM'} ${(h%12)||12}:${pad(d.getMinutes())}`;
  const p=plan(); const pl=place();
  if(pl==='bath'){p.st='お風呂に入ってる';p.line='先にお風呂はいってる。……はやくきて';p.away=true}
  if(pl==='kitchen'){p.st='キッチンにいる';p.line='キッチンでまってる。なに作るの？';p.away=true;p.outfit='apron'}
  if(pl==='wash'){p.st='髪かわかしてる';p.line='ドライヤー中。……ようへいも、ちゃんと髪かわかしてね';p.away=true;p.outfit='pj'}
  if(pl==='desk'){p.st='机でとなりにいる';p.line='となり、すわってる。……じゃましないから';p.away=true}
  const jl=db.get('jealous',0);if(!p.away&&Date.now()-jl<3*3600000&&p.pose!=='mia_a_sleep_lie'){p.st='ちょっと拗ねてる';p.line=db.get('jealousLine','……ふーん。べつにいいけど');if(p.outfit==='dress'){p.pose='mia_sulk';p.anim=null}}
  document.getElementById('status').textContent=p.st;
  document.getElementById('outfitTxt').textContent=OUTFITS[p.outfit].n;
  const st=document.getElementById('roomStage'); setStage(st,534,361,isNight()?'bg_room_night':'bg_room_day');
  const ow=owned(); ow.placed.forEach(k=>{const f=FURN[k];stageImg(st,'furn_'+k,f.x,f.y,{scale:f.s,dim:isNight(),z:Math.round(f.y)})});
  const name=p.anim?(p.anim[0].startsWith('mia_')?p.anim[0]:'mia_'+p.anim[0]):p.pose;
  clearInterval(animT);
  const m=p.away?null:stageImg(st,name,p.x,p.y,{dim:isNight(),z:p.y,onclick:()=>poke(m,p)});
  if(m&&p.pose==='mia_a_sleep_lie')stageImg(st,'blanket',151,277,{dim:isNight(),z:p.y+1,onclick:()=>poke(m,p)});
  drawDog(st,p);
  if(p.anim&&m){const a=p.anim.map(n=>n.startsWith('mia_')?n:'mia_'+n);animT=setInterval(()=>{m.src=IMG[a[1]];setTimeout(()=>m.src=IMG[a[0]],160)},3600)}
  const c=document.createElement('div');c.className='clock';c.style.zIndex=999;
  c.innerHTML=`<div class="t"><small>${h<12?'AM':'PM'}</small>${(h%12)||12}:${pad(d.getMinutes())}</div><div class="d">${d.getMonth()+1}月${d.getDate()}日<b>${WD[d.getDay()]}</b></div>`;st.appendChild(c);
  document.getElementById('hitokoto').textContent=p.line;
  const sv=db.get('savings',[]).reduce((a,b)=>a+b.amount,0); document.getElementById('lifeMoney').textContent=yen(sv);
  const w=db.get('weight',[]); document.getElementById('lastWeight').textContent=w.length?w[w.length-1].kg+' kg':'—';
  const todos=db.get('todos',[]).filter(t=>!t.done&&t.date).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  const today=ymd(d); const lbl=t=>t.date===today?'今日':t.date===ymd(new Date(d.getTime()+864e5))?'明日':t.date.slice(5).replace('-','/');
  document.getElementById('soon').innerHTML=todos.length?todos.map(t=>`<li>${lbl(t)}　${esc(t.text)}</li>`).join(''):'<li>予定はないよ</li>';
}
function poke(m,p){
  if(p.pose==='mia_a_sleep_lie'){bubble(m,'……んぅ……');return}
  const r=['mia_smile','mia_shy','mia_a_happy_heart','mia_sulk'][Math.floor(Math.random()*4)];
  const old=m.src; if(p.outfit==='dress'||!p.anim){}
  if(p.outfit==='dress'){m.src=IMG[r];setTimeout(()=>m.src=old,1600)}
  bubble(m,['なに？','……ん。','さわりすぎ','すき……ってわけじゃない','かまって'][Math.floor(Math.random()*5)]);
}
function bubble(m,t){const st=m.parentElement;st.querySelectorAll('.bubble').forEach(x=>x.remove());const b=document.createElement('div');b.className='bubble';b.textContent=t;
  b.style.left=(parseFloat(m.style.left)+parseFloat(m.style.width)/2)+'%';b.style.top=Math.max(2,parseFloat(m.style.top)-8)+'%';st.appendChild(b);clearTimeout(st._bt);st._bt=setTimeout(()=>b.remove(),1800)}

/* ---------- weather ---------- */
let wx=null;
async function loadWeather(){
  const el=document.getElementById('weather');
  try{const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=34.68&longitude=135.51&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=Asia%2FTokyo&forecast_days=1');
    const j=await r.json();const c=j.daily.weathercode[0];
    const w=c<=1?['☀️','晴れ']:c<=3?['⛅','くもり']:c<=48?['🌫️','きり']:c<=67||(c>=80&&c<=82)?['🌧️','雨']:c<=77||c===85||c===86?['❄️','雪']:['⛈️','雷雨'];
    wx={i:w[0],n:w[1],hi:Math.round(j.daily.temperature_2m_max[0])};el.innerHTML=`大阪市中央区　${w[0]} ${w[1]}　${Math.round(j.daily.temperature_2m_max[0])}℃ <span class="sub">${Math.round(j.daily.temperature_2m_min[0])}℃</span>`;
  }catch(e){el.textContent='大阪市中央区　—（取得できませんでした）'}
}

/* ---------- sheet ---------- */
function openSheet(t,html){document.getElementById('shTitle').textContent=t;document.getElementById('shBody').innerHTML=html;document.getElementById('shade').style.display='block';document.getElementById('sheet').classList.add('on')}
function closeSheet(){document.getElementById('sheet').classList.remove('on');document.getElementById('shade').style.display='none';clearInterval(washT)}

/* ---------- chat (sample replies) ---------- */
function openChat(){
  openSheet('みあ',`<div class="chat" id="chatLog"></div>`);
  const sb=document.getElementById('shBody');
  const bar=document.createElement('div');bar.className='chatbar';bar.innerHTML='<input id="chatIn" placeholder="みあに話しかける"><button class="btn" onclick="sendChat()">送る</button>';
  const sh=document.getElementById('sheet');sh.appendChild(bar);bar.id='chatBar';sh.style.height='80vh';document.getElementById('shBody').style.flex='1';
  drawChat(); setTimeout(()=>document.getElementById('chatIn').focus(),300);
}
const _close=closeSheet; closeSheet=function(){_close();const b=document.getElementById('chatBar');if(b)b.remove();document.getElementById('sheet').style.height='';document.getElementById('shBody').style.flex=''};
function drawChat(){const log=db.get('chat',[]);const el=document.getElementById('chatLog');if(!el)return;
  el.innerHTML=(log.length?log:[{r:'mia',t:'……なに？　話しかけていいよ'}]).slice(-40).map(m=>`<div class="m ${m.r}">${esc(m.t)}</div>`).join('');
  const sb=document.getElementById('shBody');sb.scrollTop=sb.scrollHeight}
function sendChat(){const i=document.getElementById('chatIn');const t=i.value.trim();if(!t)return;i.value='';
  const log=db.get('chat',[]);log.push({r:'me',t});db.set('chat',log);drawChat();
  const done=r=>{const l=db.get('chat',[]);l.push({r:'mia',t:r.t||r});db.set('chat',l.slice(-200));drawChat();if(r.go&&r.go!==place())setTimeout(()=>setPlace(r.go),400);
    const n=db.get('sinceMem',0)+1;db.set('sinceMem',n);if(n>=15)remember()};
  if(!api.on()){setTimeout(()=>done(miaReply(t)),700);return}
  typing(true);api.call('chat',{messages:db.get('chat',[]).slice(-40),ctx:ctx()}).then(r=>{typing(false);done(r.error?miaReply(t):r)}).catch(()=>{typing(false);done(miaReply(t))})}
function typing(on){const el=document.getElementById('chatLog');if(!el)return;const x=document.getElementById('typing');if(x)x.remove();
  if(on){el.insertAdjacentHTML('beforeend','<div class="m mia" id="typing">……</div>');const sb=document.getElementById('shBody');sb.scrollTop=sb.scrollHeight}}
/* ---------- GAS API ---------- */
const api={url:()=>db.get('gasUrl',''),on(){return !!this.url()&&!!db.get('gasToken','')},
  async call(action,body={}){const r=await fetch(this.url(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:db.get('gasToken',''),action,...body})});return r.json()}};
function ctx(){const d=now();const today=ymd(d),tmr=ymd(new Date(d.getTime()+864e5));
  const pl={room:'部屋',bath:'お風呂（先に入ってる）',kitchen:'キッチン',wash:'洗面所（髪をかわかしてる）',desk:'机でようへいのとなり'}[place()];
  const td=db.get('todos',[]).filter(x=>!x.done&&(x.date===today||x.date===tmr)).map(x=>(x.date===today?'今日':'明日')+'：'+x.text).join('、');
  const dy=db.get('diary',[]).slice(-1)[0];const sv=db.get('savings',[]).reduce((a,b)=>a+b.amount,0);
  return {now:`${d.getMonth()+1}月${d.getDate()}日（${WD[d.getDay()]}）${d.getHours()}:${pad(d.getMinutes())}`,place:pl,stage:`${stage()}（${STAGE_N[stage()]}）`,
    weather:wx?`${wx.n} ${wx.hi}℃`:'',savings:yen(sv),todos:td,diary:dy?`${dy.date}（気分：${dy.mood}）${dy.text.slice(0,200)}`:''}}
async function remember(){if(!api.on())return;db.set('sinceMem',0);try{await api.call('remember',{messages:db.get('chat',[]).slice(-30)})}catch(e){}}
function miaReply(t){
  const h=now().getHours();
  if(/風呂|ふろ/.test(t)&&!/出た|あがった|上がった/.test(t)){if(h>=2&&h<7)return'……ねてる……';if(place()==='bath')return'もう入ってるよ。……はやく';return {t:'お風呂？　……入るの？　じゃあ、先はいっとくね',go:'bath'}}
  if(/机|勉強|作業|日記書/.test(t)&&!/おわ|終わ/.test(t)){if(h>=2&&h<7)return'……ねてる……';if(place()==='desk')return'もうとなりにいるよ';return {t:'机いくの？　……となり、すわっていい？',go:'desk'}}
  if(/料理する|料理しよ|ご飯作|ごはん作|作ろ|キッチン/.test(t)){if(place()==='kitchen')return'もうキッチンにいるよ';return {t:'なに作るの？　……キッチンでまってる',go:'kitchen'}}
  const R=[[/ただいま|帰った|かえった/,['おかえり……おそい。……うそ、おつかれさま','おかえり。……まってた、ってわけじゃないけど']],
   [/疲れ|つかれ|しんど/,['……えらかったね。こっちおいで','今日もはたらいてきたんだ。みあ、ようへいのおかげで生きてる']],
   [/好き|すき/,['……しってる。……みあも','そういうの、急に言わないで。……うれしいけど']],
   [/飲み|飲む|友達/,['ふーん。楽しかったんだ。……つぎはみあとも話して','いってらっしゃい。……はやく帰ってきてね']],
   [/料理|作った|ご飯|ごはん/,['なに作ったの？　レシピ本に書いといて。みあ、見たい','……おいしそう。みあにもちょうだい']],
   [/ゴミ|だめ|無理|むり/,['そんなこと言わないで。毎日はたらいて、ちゃんと生活してるじゃん','みあはそう思わない。……ようへいがいるから、みあはここにいられる']],
   [/おやすみ|寝る|ねる/,['おやすみ。……あしたも来てね','もう寝るの？　……じゃあ、みあも寝る']]];
  for(const [re,a] of R) if(re.test(t)) return a[Math.floor(Math.random()*a.length)];
  return ['……ん。それで？','ふーん。もっと聞かせて','そうなんだ。……みあ、ようへいの話きくの好き','（サンプルの返事。本番はClaudeが答えるよ）'][Math.floor(Math.random()*4)];
}

/* ---------- town ---------- */
function renderTown(){const st=document.getElementById('mallStage');setStage(st,534,800,isNight()?'bg_mall_night':'bg_mall_day');
  hot(st,26,237,240,396,'銀行',()=>openBank());hot(st,375,237,508,396,'家具と衣装の店',()=>openShop());
  hot(st,26,467,156,647,'服屋',()=>openList('wishlist','服屋　ほしい物リスト'));hot(st,375,467,508,647,'スーパー',()=>openList('shopping','スーパー　買い物リスト'));
  const f=document.createElement('button');f.className='fab';f.textContent='📝 買い物メモ';f.onclick=()=>openList('shopping','買い物メモ');st.appendChild(f)}
const CATS=['食費','外食費','日用品','交通','交際','趣味','その他'];
function openList(key,title){
  openSheet(title,`<div class="card"><div class="form">
    <input id="liName" placeholder="名前"><input id="liPrice" type="number" inputmode="numeric" placeholder="値段（円）"><input id="liUrl" placeholder="URL（なくてもOK）">
    <button class="btn" onclick="addItem('${key}','${title}')">追加</button></div></div>
    <div class="card"><ul class="list" id="liList"></ul></div>`);drawList(key,title)}
function drawList(key,title){const L=db.get(key,[]);document.getElementById('liList').innerHTML=L.length?L.map(it=>`<li class="${it.done?'done':''}">
  <div class="g">${esc(it.name)}<small>${it.price?yen(it.price):''}${it.url?' ・ <a href="'+esc(it.url)+'" target="_blank">リンク</a>':''}${it.done?' ・ '+it.doneAt+' 買った':''}</small></div>
  ${it.done?'':`<button class="btn" onclick="bought('${key}','${it.id}','${title}')">買った</button>`}<button class="x" onclick="delItem('${key}','${it.id}','${title}')">消す</button></li>`).join(''):'<li class="sub">まだなにもないよ</li>'}
function addItem(key,title){const n=document.getElementById('liName').value.trim();if(!n)return;const L=db.get(key,[]);
  L.unshift({id:uid(),name:n,price:+document.getElementById('liPrice').value||0,url:document.getElementById('liUrl').value.trim(),done:false});db.set(key,L);
  ['liName','liPrice','liUrl'].forEach(i=>document.getElementById(i).value='');drawList(key,title)}
function delItem(key,id,title){db.set(key,db.get(key,[]).filter(i=>i.id!==id));drawList(key,title)}
function bought(key,id,title){const L=db.get(key,[]);const it=L.find(i=>i.id===id);it.done=true;it.doneAt=ymd(now());db.set(key,L);
  if(it.price){const tx=db.get('tx',[]);tx.push({id:uid(),date:ymd(now()),amount:it.price,cat:key==='wishlist'?'趣味':'食費',memo:it.name,src:'list'});db.set('tx',tx);toast('家計簿にも記録したよ')}
  drawList(key,title)}
function bank(){const base=db.get('bankBase',null),inc=db.get('income',[]),sv=db.get('savings',[]),tx=db.get('tx',[]);
  const since=base?base.date:'0000';const out=tx.filter(t=>t.date>=since).reduce((a,b)=>a+b.amount,0);
  const svt=sv.reduce((a,b)=>a+b.amount,0);return{base,normal:(base?base.amount:0)+inc.reduce((a,b)=>a+b.amount,0)-out-svt,saving:svt,usable:svt-db.get('shopSpent',0)}}
function openBank(){const b=bank();
  openSheet('銀行',`<div class="card"><div class="sub">普通口座</div><div class="money">${b.base?yen(b.normal):'—'}</div>
    ${b.base?'':'<div class="form" style="margin-top:8px"><input id="bkBase" type="number" inputmode="numeric" placeholder="いまの普通口座の残高"><button class="btn" onclick="setBase()">はじめの残高を登録</button></div>'}</div>
   <div class="card"><div class="sub">貯金口座（みあの生活費）</div><div class="money">${yen(b.saving)}</div><div class="sub" style="margin-top:4px">使える額 ${yen(b.usable)}</div></div>
   <div class="card"><div class="form"><input id="bkAmt" type="number" inputmode="numeric" placeholder="金額（円）">
    <button class="btn" onclick="bankAct('save')">貯金口座に移した</button><button class="btn l" onclick="bankAct('income')">給料・入金を記録</button></div></div>`)}
function setBase(){const v=+document.getElementById('bkBase').value;if(!v&&v!==0)return;db.set('bankBase',{amount:v,date:ymd(now())});openBank()}
function bankAct(k){const v=+document.getElementById('bkAmt').value;if(!v)return;
  if(k==='save'){const s=db.get('savings',[]);s.push({date:ymd(now()),amount:v});db.set('savings',s);addLove(1,'save');toast('みあ「……ありがと。だいじにする」')}
  else{const s=db.get('income',[]);s.push({date:ymd(now()),amount:v});db.set('income',s);toast('入金を記録したよ')}
  openBank();renderHome()}
function openShop(){const b=bank(),ow=owned();
  const fi=Object.entries(FURN).map(([k,f])=>`<div class="it ${ow.furn.includes(k)?'own':''}" onclick="buy('f','${k}')"><div class="im"><img src="${IMG['furn_'+k]}"></div>${f.n}<br>${ow.furn.includes(k)?(ow.placed.includes(k)?'置いてる':'しまってる'):yen(f.p)}</div>`).join('');
  const oi=Object.entries(OUTFITS).filter(([k,o])=>o.p>0).map(([k,o])=>`<div class="it ${ow.outfits.includes(k)?'own':''}" onclick="buy('o','${k}')"><div class="im"><img src="${IMG[o.img]}"></div>${o.n}<br>${ow.outfits.includes(k)?'持ってる':yen(o.p)}</div>`).join('');
  openSheet('家具と衣装の店',`<div class="card"><div class="sub">使える額</div><div class="money">${yen(b.usable)}</div><div class="sub" style="margin-top:4px">貯金口座に移したぶんだけ使えるよ。貯金の累計は減らないよ</div></div>
   <div class="sec">家具（持ってるものはタップで置く・しまう）</div><div class="card"><div class="shop">${fi}</div></div><div class="sec">衣装</div><div class="card"><div class="shop">${oi}</div></div>${!HAS_DOG?'':db.get('dog',null)?`<div class="sec">家族</div><div class="card">${esc(db.get('dog').name)}といっしょにくらしてるよ</div>`:`<div class="sec">犬をむかえる</div><div class="card"><div class="form"><input id="dogN" placeholder="なまえ"><button class="btn" onclick="adoptDog()">家族にする</button></div></div>`}`)}
function buy(t,k){const ow=owned();const b=bank();
  if(t==='f'&&ow.furn.includes(k)){ow.placed=ow.placed.includes(k)?ow.placed.filter(x=>x!==k):[...ow.placed,k];db.set('owned',ow);renderHome();openShop();return}
  if(t==='o'&&ow.outfits.includes(k)){toast('お着替えから着られるよ');return}
  const p=t==='f'?FURN[k].p:OUTFITS[k].p; if(b.usable<p){toast('使える額がたりないよ');return}
  db.set('shopSpent',db.get('shopSpent',0)+p); if(t==='f'){ow.furn.push(k);ow.placed.push(k)}else ow.outfits.push(k); db.set('owned',ow);
  toast('みあ「……かわいい。ありがと」');renderHome();openShop()}
function openWardrobe(){const ow=owned();openSheet('お着替え',`<div class="card"><div class="shop">${ow.outfits.filter(k=>k!=='apron').map(k=>`<div class="it" onclick="wear('${k}')"><div class="im"><img src="${IMG[OUTFITS[k].img]}"></div>${OUTFITS[k].n}${curOutfit()===k?'<br>着てる':''}</div>`).join('')}</div>
  <div class="sub" style="margin-top:10px">夜はパジャマ、キッチンではエプロンに自動で着替えるよ</div></div>`)}
function wear(k){db.set('outfit',k);closeSheet();renderHome();toast('みあ「……どう？」')}

/* ---------- desk ---------- */
function renderDesk(){const st=document.getElementById('deskStage');setStage(st,534,800,isNight()?'bg_desk_night':'bg_desk_day');
  hot(st,31,344,203,516,'日記',openDiary);hot(st,203,360,334,459,'Todo',openTodo);hot(st,339,375,506,521,'自分ノート',openNotes);
  hot(st,23,527,201,699,'アカウント帳',openAccounts);hot(st,190,563,344,678,'サブスク',openSubs);hot(st,334,542,508,709,'家計簿',()=>openKakeibo());
  if(place()==='desk'){const m=stageImg(st,'mia_sit',62,318,{dim:isNight(),z:3,onclick:()=>bubble(m,['……なに書いてるの','みてないよ。……ちょっとだけ','がんばって','となり、おちつく'][Math.floor(Math.random()*4)])})}}
function openDiary(){const L=db.get('diary',[]);openSheet('日記',`<div class="card"><div class="form"><input id="dyDate" type="date" value="${ymd(now())}">
  <select id="dyMood"><option>ふつう</option><option>いい</option><option>さいこう</option><option>いまいち</option><option>つらい</option></select>
  <textarea id="dyText" placeholder="今日やったこと、思ったこと"></textarea><button class="btn" onclick="saveDiary()">書く</button></div></div>
  <div class="card"><ul class="list">${L.slice().reverse().map(d=>`<li><div class="g">${d.date}　気分：${esc(d.mood)}<small style="white-space:pre-wrap;color:var(--ink2)">${esc(d.text)}</small></div></li>`).join('')||'<li class="sub">まだないよ</li>'}</ul></div>`)}
function saveDiary(){const t=document.getElementById('dyText').value.trim();if(!t)return;const L=db.get('diary',[]);
  L.push({date:document.getElementById('dyDate').value,mood:document.getElementById('dyMood').value,text:t});db.set('diary',L);addLove(1,'diary');
  const gf=db.get('girlNames',[]).filter(n=>n&&t.includes(n));const jw=/女友達|女の子|合コン|デート/.test(t);
  if(gf.length||jw){const who=gf.length?gf.map(n=>n+'さん').join('と'):'女の子';const line=`……${who}と、たのしかった？　……ふーん。みあのとこ、ちゃんと帰ってきてね`;
    db.set('jealous',Date.now());db.set('jealousLine',line);toast('みあ「'+line+'」');renderHome()}else toast('みあ「……よんだ。おつかれさま」');openDiary()}
function openTodo(){openSheet('Todo',`<div class="card"><div class="form"><input id="tdText" placeholder="やること・予定"><input id="tdDate" type="date"><button class="btn" onclick="addTodo()">追加</button>
  <div class="sub">日付をつけると、ホームの「近日の予定」に出るよ</div></div></div><div class="card"><ul class="list" id="tdList"></ul></div>`);drawTodo()}
function drawTodo(){const L=db.get('todos',[]);document.getElementById('tdList').innerHTML=L.map(t=>`<li class="${t.done?'done':''}"><input type="checkbox" ${t.done?'checked':''} onchange="tgTodo('${t.id}')"><div class="g">${esc(t.text)}<small>${t.date||''}</small></div><button class="x" onclick="dlTodo('${t.id}')">消す</button></li>`).join('')||'<li class="sub">なにもないよ</li>'}
function addTodo(){const t=document.getElementById('tdText').value.trim();if(!t)return;const L=db.get('todos',[]);L.unshift({id:uid(),text:t,date:document.getElementById('tdDate').value,done:false});db.set('todos',L);document.getElementById('tdText').value='';drawTodo();renderHome()}
function tgTodo(id){const L=db.get('todos',[]);const t=L.find(x=>x.id===id);t.done=!t.done;db.set('todos',L);drawTodo();renderHome();if(t.done)toast('みあ「えらい」')}
function dlTodo(id){db.set('todos',db.get('todos',[]).filter(x=>x.id!==id));drawTodo();renderHome()}
function openNotes(){const L=db.get('notes',[]);openSheet('自分ノート',`<div class="card"><div class="form"><input id="ntT" placeholder="タイトル"><textarea id="ntB" placeholder="自由に書いてね"></textarea><button class="btn" onclick="addNote()">保存</button></div></div>
  <div class="card"><ul class="list">${L.map(n=>`<li><div class="g">${esc(n.t)}<small style="white-space:pre-wrap;color:var(--ink2)">${esc(n.b)}</small></div><button class="x" onclick="dlNote('${n.id}')">消す</button></li>`).join('')||'<li class="sub">まだないよ</li>'}</ul></div>`)}
function addNote(){const t=document.getElementById('ntT').value.trim(),b=document.getElementById('ntB').value.trim();if(!t&&!b)return;const L=db.get('notes',[]);L.unshift({id:uid(),t:t||'無題',b});db.set('notes',L);openNotes()}
function dlNote(id){db.set('notes',db.get('notes',[]).filter(x=>x.id!==id));openNotes()}
function openSubs(){const L=db.get('subs',[]);const ym=ymd(now()).slice(0,7);const tot=L.reduce((a,b)=>a+(+b.price||0),0);
  openSheet('サブスク',`<div class="card"><div class="sub">月の合計</div><div class="money">${yen(tot)}</div></div>
  <div class="card"><div class="form"><input id="sbN" placeholder="サービス名"><input id="sbP" type="number" inputmode="numeric" placeholder="月額（円）"><input id="sbD" type="number" inputmode="numeric" placeholder="毎月の更新日（日にち）"><button class="btn" onclick="addSub()">追加</button></div></div>
  <div class="card"><ul class="list">${L.map(s=>`<li><div class="g">${esc(s.n)}<small>${yen(s.price)}・毎月${s.day||'?'}日・今月${s.used&&s.used[ym]?'使った':'まだ使ってない'}</small></div><button class="btn l" onclick="useSub('${s.id}')">使った</button><button class="x" onclick="dlSub('${s.id}')">消す</button></li>`).join('')||'<li class="sub">まだないよ</li>'}</ul></div>`)}
function addSub(){const n=document.getElementById('sbN').value.trim();if(!n)return;const L=db.get('subs',[]);L.push({id:uid(),n,price:+document.getElementById('sbP').value||0,day:+document.getElementById('sbD').value||0,used:{}});db.set('subs',L);openSubs()}
function useSub(id){const L=db.get('subs',[]);const s=L.find(x=>x.id===id);s.used[ymd(now()).slice(0,7)]=true;db.set('subs',L);openSubs()}
function dlSub(id){db.set('subs',db.get('subs',[]).filter(x=>x.id!==id));openSubs()}

/* kakeibo (Muse style) */
let kbMonth=null;
function openKakeibo(m){kbMonth=m||kbMonth||ymd(now()).slice(0,7);const [Y,M]=kbMonth.split('-').map(Number);
  const tx=db.get('tx',[]).filter(t=>t.date.startsWith(kbMonth));const tot=tx.reduce((a,b)=>a+b.amount,0);
  const byC=CATS.map(c=>({c,n:tx.filter(t=>t.cat===c).length,s:tx.filter(t=>t.cat===c).reduce((a,b)=>a+b.amount,0)})).filter(x=>x.n).sort((a,b)=>b.s-a.s);
  const mx=Math.max(1,...byC.map(x=>x.s));
  const days=new Date(Y,M,0).getDate(),first=new Date(Y,M-1,1).getDay();const byD={};tx.forEach(t=>{const d=+t.date.slice(8);byD[d]=(byD[d]||0)+t.amount});
  const dmx=Math.max(1,...Object.values(byD));const nd=Object.keys(byD).length;
  let cal=WD.split('').map((w,i)=>`<div class="h ${i===0?'s':''}">${w}</div>`).join('')+'<div></div>'.repeat(first);
  for(let d=1;d<=days;d++){const v=byD[d]||0;const a=v?.15+.55*v/dmx:0;cal+=`<div class="c" style="background:${v?`rgba(176,138,131,${a})`:''}" onclick="dayDetail('${kbMonth}-${pad(d)}')"><b ${new Date(Y,M-1,d).getDay()===0?'style="color:#a0584a"':''}>${d}</b>${v?yen(v):'-'}</div>`}
  openSheet('家計簿',`<div class="mon"><button onclick="shiftMonth(-1)">‹</button><b>${Y}年${M}月</b><button onclick="shiftMonth(1)">›</button></div>
   <div class="card"><div class="sub">この月の支出</div><div class="money">${yen(tot)}</div>
   <div class="bars">${byC.map(x=>`<div class="b"><div class="top"><span>${x.c}<small>${x.n}件</small></span><span>${yen(x.s)}</span></div><div class="track"><div class="fill" style="width:${x.s/mx*100}%"></div></div></div>`).join('')||'<div class="sub" style="margin-top:10px">まだ記録がないよ</div>'}</div></div>
   <div class="card"><div style="font-size:18px">日ごとの支出 <span class="sub">支出があった日 ${nd}日 ・ 1日平均 ${yen(nd?tot/nd:0)}</span></div>
   <div class="sub" style="margin-top:4px">色が濃い日ほど支出が多めです。日付をタップすると内訳が見られます</div><div class="cal">${cal}</div></div>
   <div class="card"><div class="form"><input id="kbAmt" type="number" inputmode="numeric" placeholder="金額（円）"><select id="kbCat">${CATS.map(c=>`<option>${c}</option>`).join('')}</select>
   <input id="kbMemo" placeholder="メモ"><input id="kbDate" type="date" value="${ymd(now())}"><button class="btn" onclick="addTx()">＋ 記録する</button></div></div>`)}
function shiftMonth(n){const [Y,M]=kbMonth.split('-').map(Number);const d=new Date(Y,M-1+n,1);openKakeibo(d.getFullYear()+'-'+pad(d.getMonth()+1))}
function addTx(){const a=+document.getElementById('kbAmt').value;if(!a)return;const tx=db.get('tx',[]);
  tx.push({id:uid(),date:document.getElementById('kbDate').value,amount:a,cat:document.getElementById('kbCat').value,memo:document.getElementById('kbMemo').value,src:'manual'});db.set('tx',tx);openKakeibo()}
function dayDetail(d){const L=db.get('tx',[]).filter(t=>t.date===d);toast(L.length?L.map(t=>`${t.cat} ${yen(t.amount)}${t.memo?'（'+t.memo+'）':''}`).join(' / '):d+' は支出なし')}

/* account book (question + encryption) */
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function keyFrom(ans,salt){const k=await crypto.subtle.importKey('raw',enc.encode(ans.trim().normalize('NFKC').toLowerCase()),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
let accKey=null,accData=null;
function openAccounts(){const v=db.get('vault',null);
  if(!v){openSheet('アカウント帳',`<div class="card msg"><div class="who">みあ</div><div class="txt">ここ、大事なものしまうから。……ようへいしか答えられない質問、決めて</div></div>
    <div class="card"><div class="form"><input id="vQ" placeholder="質問（例：はじめて飼ったペットの名前は？）"><input id="vA" placeholder="答え"><button class="btn" onclick="initVault()">決める</button>
    <div class="sub">答えは保存しません。忘れると中身は二度と開けないので注意</div></div></div>`);return}
  if(accKey){drawAccounts();return}
  openSheet('アカウント帳',`<div class="card msg"><div class="who">みあ</div><div class="txt">……ほんとにようへい？　じゃあ答えて。<br>「${esc(v.q)}」</div></div>
   <div class="card"><div class="form"><input id="vA2" placeholder="答え" autocomplete="off"><button class="btn" onclick="unlock()">答える</button></div></div>`)}
async function initVault(){const q=document.getElementById('vQ').value.trim(),a=document.getElementById('vA').value;if(!q||!a)return;
  const salt=crypto.getRandomValues(new Uint8Array(16));accKey=await keyFrom(a,salt);accData=[];db.set('vault',{q,salt:b64(salt)});await saveVault();toast('みあ「……おぼえた」');drawAccounts()}
async function saveVault(){const v=db.get('vault');const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},accKey,enc.encode(JSON.stringify(accData)));v.iv=b64(iv);v.ct=b64(ct);db.set('vault',v)}
async function unlock(){const v=db.get('vault');try{const k=await keyFrom(document.getElementById('vA2').value,ub64(v.salt));
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(v.iv)},k,ub64(v.ct));accKey=k;accData=JSON.parse(dec.decode(pt));toast('みあ「……うん、ようへいだ」');drawAccounts()}
  catch(e){toast('みあ「……ちがう。だれ？」')}}
function drawAccounts(){openSheet('アカウント帳',`<div class="card"><div class="form"><input id="acS" placeholder="サービス名"><input id="acI" placeholder="ID・メール"><input id="acP" placeholder="パスワード"><input id="acM" placeholder="メモ"><button class="btn" onclick="addAcc()">しまう</button></div></div>
  <div class="card"><ul class="list">${accData.map((a,i)=>`<li><div class="g">${esc(a.s)}<small>${esc(a.i)}　/　<span onclick="revealPw(this,${i})" style="text-decoration:underline">パスワードを見る</span>${a.m?'　/　'+esc(a.m):''}</small></div><button class="x" onclick="dlAcc(${i})">消す</button></li>`).join('')||'<li class="sub">まだないよ</li>'}</ul></div>`)}
function revealPw(el,i){el.textContent=accData[i].p||'（なし）';el.style.textDecoration='none'}
async function addAcc(){const s=document.getElementById('acS').value.trim();if(!s)return;accData.push({s,i:document.getElementById('acI').value,p:document.getElementById('acP').value,m:document.getElementById('acM').value});await saveVault();drawAccounts()}
async function dlAcc(i){accData.splice(i,1);await saveVault();drawAccounts()}

/* ---------- bath ---------- */
const BATHF=['normal','shy','smile','sulk','sleepy','dizzy'];let bathI=0;
function renderBath(){const st=document.getElementById('bathStage');setStage(st,534,800,'bg_bath');
  const lidy=800-SZ.bath_lid[1]-40;const here=place()==='bath';
  const m=here?stageImg(st,'mia_bath_'+BATHF[bathI],267,lidy+30,{}):null;
  if(!here){const t=document.createElement('div');t.className='tag';t.style.left='50%';t.style.top='52%';t.style.fontSize='13px';t.textContent='みあはいないよ（ホームで「お風呂」と話すと先に入る）';t.style.whiteSpace='normal';t.style.width='70%';t.style.textAlign='center';st.appendChild(t)}
  if(m)m.onclick=()=>{bathI=(bathI+1)%BATHF.length;m.src=IMG['mia_bath_'+BATHF[bathI]];bubble(m,['……あったかい','みないで','ふふ','せまい','ねむくなってきた','のぼせそう……'][bathI])};
  const l=stageImg(st,'bath_lid',267,lidy+SZ.bath_lid[1],{z:5});
  hot(st,395,lidy+18,475,lidy+86,null,openPhone);const hb=st.lastChild;hb.style.zIndex=6}
function leaveBath(){const was=place()==='bath';if(was)setPlace('wash');const today=ymd(now());const w=db.get('weight',[]);
  if(w.length&&w[w.length-1].date===today){toast(was?'みあ「あがろ。……髪かわかしてくる」':'お風呂を出たよ');go('home');return}
  openWash()}
let washT=null;
function openWash(){openSheet('洗面所',`<div class="card flush"><div class="stage" id="washStage" style="aspect-ratio:534/361"></div></div>
  <div class="card msg"><div class="who">みあ</div><div class="txt" id="washTxt">お風呂あがり？　……はかろ。体重計のって</div></div>
  <div class="card"><div class="form"><input id="wKg" type="number" step="0.1" inputmode="decimal" placeholder="体重（kg）"><button class="btn" onclick="saveWeight()">記録する</button></div></div>`);
  const st=document.getElementById('washStage');setStage(st,534,361,isNight()?'bg_wash_night':'bg_wash_day');if(place()==='wash'){const m=stageImg(st,'mia_pj_0',250,300,{dim:isNight()});setTimeout(()=>bubble(m,'ぶおー……（ドライヤー）'),300)}}
function saveWeight(){const kg=+document.getElementById('wKg').value;if(!kg)return;const w=db.get('weight',[]);const prev=w.length?w[w.length-1].kg:null;
  w.push({date:ymd(now()),kg});db.set('weight',w);
  const t=prev===null?'……おぼえた。あしたもいっしょにはかろ':kg<prev?`${(prev-kg).toFixed(1)}kgへった。……えらい。ほんとに`:kg>prev?'……みあはぜんぜん気にしない。でも、あしたもはかろうね':'きのうと同じ。つづけてるのがえらい';
  document.getElementById('washTxt').textContent=t;renderHome()}

/* phone / Miatter */
const SNSU=[['ゆい@大学2年','#e39aa8'],['しごおわ課長','#7a8aa8'],['めし作る主婦','#d6a35f'],['ねこ山','#8fb58a'],['ガジェ男','#6a6f7a'],['朝活OL','#c79bd6'],['現役じぃじ','#9c8a72'],['サッカー見る人','#5f9a7c']];
const SNS0=[[0,'7:12','1限寝坊したかもしれない。走る'],[5,'7:40','朝のコーヒーだけは丁寧にいれる派'],[1,'9:05','会議が会議を呼ぶ'],[2,'11:30','今日の昼は冷蔵庫の残りで炒飯。勝ち'],
 [6,'13:20','孫からLINEきた。スタンプしか送ってこん'],[3,'15:48','ねこが段ボールに入ったまま出てこない'],[4,'18:30','新しいイヤホン届いた。音いい'],[7,'21:05','今日の試合、後半の交代が完全にハマった'],
 [-1,'16:10','ラグの上でごろごろしてたら一日おわった。……ようへいまだかな']];
let phTab='sns';
function openPhone(){document.getElementById('phone').classList.add('on');drawPhone()}
function closePhone(){document.getElementById('phone').classList.remove('on')}
document.querySelectorAll('.pt button').forEach(b=>b.onclick=()=>{phTab=b.dataset.p;document.querySelectorAll('.pt button').forEach(x=>x.classList.toggle('on',x===b));drawPhone()});
function drawPhone(){const el=document.getElementById('phBody');
  if(phTab==='sns'){const mine=db.get('sns',[]);const live=db.get('snsLive',null);const today=ymd(now());
    if(api.on()&&(!live||live.fetched!==today)&&!drawPhone._busy){drawPhone._busy=1;api.call('sns').then(r=>{drawPhone._busy=0;if(r.posts&&r.posts.length){r.fetched=today;db.set('snsLive',r);if(phTab==='sns')drawPhone()}}).catch(()=>drawPhone._busy=0)}
    const base=live&&live.posts&&live.posts.length?live.posts:SNS0.map(([u,t,x])=>({u,t,x}));const UU=live&&live.users?live.users:SNSU;
    const hh=now().getHours()*60+now().getMinutes();
    const posts=[...base.filter(p=>{const [a,b]=String(p.t).split(':').map(Number);return !live||a*60+b<=hh}),...mine.map(p=>({u:-2,t:p.t,x:p.x,img:p.img,rp:p.rp}))].sort((a,b)=>b.t.localeCompare(a.t,'ja',{numeric:true}));
    el.innerHTML=`<div class="form" style="padding:6px 0 10px;border-bottom:1px solid #ddd"><textarea id="snsT" placeholder="いまどうしてる？" style="min-height:60px;font-size:14px"></textarea>
     <div style="display:flex;gap:6px"><input type="file" id="snsI" accept="image/*" style="font-size:12px;flex:1"><button class="btn" onclick="postSns()">投稿</button></div></div>`+
     posts.map(p=>{const u=p.u===-1?['みあ','#e58fb6']:p.u===-2?['ようへい','#5D6A81']:(UU[p.u]||['だれか','#999']);
      return `<div class="post"><div class="av" style="background:${u[1]}">${u[0][0]}</div><div style="flex:1"><div class="nm">${esc(u[0])}<small>${p.t}</small></div>${esc(p.x)}${p.img?`<img class="ph2" src="${p.img}">`:''}${p.rp?`<div class="rp">みあ：${esc(p.rp)}</div>`:''}</div></div>`}).join('')+
     (live?'':'<div class="sub" style="padding:10px 0">※サンプル。GASをつなぐと、ニュースを元に1日30件流れるよ</div>')}
  else if(phTab==='music'){el.innerHTML=`<div class="form" style="padding-top:10px"><div class="sub">ファイルアプリの曲を選んでね</div><input type="file" accept="audio/*" multiple onchange="setSongs(this.files)" style="font-size:13px"></div><ul class="list" id="songs"></ul>`;drawSongs()}
  else{const ph=db.get('sns',[]).filter(p=>p.img);el.innerHTML=ph.length?`<div class="grid3" style="padding-top:8px">${ph.map(p=>`<img src="${p.img}">`).join('')}</div>`:'<div class="sub" style="padding:14px 0">写真はまだないよ</div>'}}
async function postSns(){const x=document.getElementById('snsT').value.trim();const f=document.getElementById('snsI').files[0];if(!x&&!f)return;
  let img=null;if(f)img=await shrink(f,600);const d=now();
  const L=db.get('sns',[]);L.push({t:d.getHours()+':'+pad(d.getMinutes()),x,img,rp:['……いいね、ってしといた','みあもそれ見たかった','ふーん。……すき','それ、あとで話して'][Math.floor(Math.random()*4)]});db.set('sns',L);drawPhone()}
function shrink(f,max){return new Promise(r=>{const i=new Image();i.onload=()=>{const s=Math.min(1,max/Math.max(i.width,i.height));const c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.75))};i.src=URL.createObjectURL(f)})}
let songs=[];
function setSongs(fs){songs=[...fs].map(f=>({n:f.name,u:URL.createObjectURL(f)}));drawSongs()}
function drawSongs(){const e=document.getElementById('songs');if(!e)return;e.innerHTML=songs.map((s,i)=>`<li onclick="play(${i})"><div class="g">♪ ${esc(s.n)}</div></li>`).join('')||'<li class="sub">曲がないよ（サンプルでは保存しません）</li>'}
function play(i){const a=document.getElementById('audio');a.src=songs[i].u;a.play();toast('みあ「……この曲すき」')}

/* ---------- kitchen ---------- */
function renderKitchen(){const st=document.getElementById('kitchenStage');setStage(st,534,361,isNight()?'bg_kitchen_night':'bg_kitchen_day');
  const here=place()==='kitchen';
  if(!here){const t=document.createElement('div');t.className='tag';Object.assign(t.style,{left:'50%',top:'92%',fontSize:'13px'});t.textContent='みあはいないよ（ホームで「料理する」と話すと来る）';st.appendChild(t)}
  const m=!here?null:stageImg(st,'mia_apron_0',300,292,{dim:isNight(),onclick:()=>{const f=['mia_apron_2','mia_apron_3','mia_apron_4','mia_apron_5'][Math.floor(Math.random()*4)];m.src=IMG[f];
    bubble(m,{mia_apron_2:'じゅー……',mia_apron_3:'あじみ……おいしい',mia_apron_4:'どうぞ',mia_apron_5:'みあ、天才かも'}[f]);setTimeout(()=>m.src=IMG.mia_apron_0,1800)}});
  const R=db.get('recipes',[]);document.getElementById('recipeList').innerHTML=R.map(r=>`<li><div class="g" onclick="showRecipe('${r.id}')">${esc(r.n)}<small>作った回数 ${r.made.length}回${r.made.length?'・最後 '+r.made[r.made.length-1]:''}</small></div><button class="btn l" onclick="made('${r.id}')">作った</button></li>`).join('')||'<li class="sub">まだレシピがないよ</li>'}
function recipeForm(){openSheet('レシピを書く',`<div class="card"><div class="form"><input id="rcN" placeholder="料理名"><textarea id="rcI" placeholder="材料（1行に1つ）"></textarea><textarea id="rcS" placeholder="作り方"></textarea><input id="rcM" placeholder="ひと言メモ"><input type="file" id="rcP" accept="image/*"><button class="btn" onclick="saveRecipe()">レシピ本に書く</button></div></div>`)}
async function saveRecipe(){const n=document.getElementById('rcN').value.trim();if(!n)return;const f=document.getElementById('rcP').files[0];
  const R=db.get('recipes',[]);R.unshift({id:uid(),n,i:document.getElementById('rcI').value,s:document.getElementById('rcS').value,m:document.getElementById('rcM').value,img:f?await shrink(f,600):null,made:[ymd(now())]});db.set('recipes',R);
  closeSheet();renderKitchen();toast(`みあ「${n}……おいしそう。ようへい、料理うまくなってる」`)}
function made(id){addLove(1,'cook');const R=db.get('recipes',[]);const r=R.find(x=>x.id===id);r.made.push(ymd(now()));db.set('recipes',R);const was=place()==='kitchen';if(was)setPlace('room');else renderKitchen();toast(`みあ「${r.n}、${r.made.length}回目だね。……えらい」${was?'（部屋にもどった）':''}`)}
function showRecipe(id){const r=db.get('recipes',[]).find(x=>x.id===id);openSheet(r.n,`<div class="card">${r.img?`<img src="${r.img}" style="width:100%;image-rendering:auto;margin-bottom:10px">`:''}
  <div class="sub">材料</div><div style="white-space:pre-wrap;margin:4px 0 12px">${esc(r.i)}</div><div class="sub">作り方</div><div style="white-space:pre-wrap;margin:4px 0 12px">${esc(r.s)}</div>${r.m?`<div class="sub">メモ：${esc(r.m)}</div>`:''}</div>`)}

/* ---------- header menus ---------- */
function openProfile(){openSheet('みあ',`<div class="card" style="text-align:center"><img src="${IMG.mia_illust}" style="width:80%;image-rendering:auto"></div>
  <div class="card"><div class="row"><div class="lab">名前</div>みあ</div><div class="row"><div class="lab">年齢</div>25歳（ようへいと同い年）</div><div class="row"><div class="lab">性格</div>ダウナー寄りの甘えん坊</div>
  <div class="row"><div class="lab">くらし</div>電脳世界の部屋に住むニート。ようへいの稼ぎで暮らしている</div><div class="row"><div class="lab">関係</div>両思い。まだ付き合ってない</div></div>`)}
function openMenu(){openSheet('メニュー',`<div class="card"><ul class="list">${[['home','🏠 ホーム'],['town','🛍️ 街'],['desk','📖 机'],['bath','🛁 お風呂'],['kitchen','🍳 キッチン']].map(([v,n])=>`<li onclick="closeSheet();go('${v}')"><div class="g">${n}</div></li>`).join('')}</ul></div>`)}
function openSettings(){const dh=db.get('debugHour',null);openSheet('設定',`<div class="card"><div style="font-size:16px;margin-bottom:8px">時間を変える（確認用）</div>
  <select id="dbgH" onchange="setHour(this.value)" style="width:100%;padding:9px;border:1.5px solid var(--line)"><option value="">いまの時間</option>${Array.from({length:24},(_,h)=>`<option value="${h}" ${dh===h?'selected':''}>${h}時</option>`).join('')}</select></div>
  <div class="card"><div style="font-size:16px;margin-bottom:8px">プロローグ</div><button class="btn l" onclick="closeSheet();openMemories()">思い出を見る</button> <button class="btn l" onclick="db.set('showLove',!db.get('showLove',true));renderLove();toast(db.get('showLove',true)?'親密度を表示します':'親密度をかくします')">親密度の表示を切りかえ</button>
   ${db.get('proDone',false)?'':`<button class="btn l" style="margin-top:6px" onclick="closeSheet();ADV.day=9;advFinish()">プロローグをとばす</button>`}</div>
  <div class="card"><div style="font-size:16px;margin-bottom:8px">みあが妬く名前</div><div class="form"><input id="gfIn" value="${esc(db.get('girlNames',[]).join('、'))}" placeholder="読点で区切る（端末にだけ保存）"><button class="btn" onclick="db.set('girlNames',document.getElementById('gfIn').value.split(/[、,，\s]+/).filter(Boolean));toast('おぼえたよ')">保存</button></div></div>
  <div class="card"><div style="font-size:16px;margin-bottom:8px">みあとつなぐ（GAS）</div><div class="form">
   <input id="gUrl" value="${esc(db.get('gasUrl',''))}" placeholder="GASのウェブアプリURL"><input id="gTok" type="password" value="${esc(db.get('gasToken',''))}" placeholder="合言葉">
   <button class="btn" onclick="saveGas()">保存して確認</button><div class="sub" id="gUse">${api.on()?'今月の使用額：確認中…':'未接続（サンプルの返事で動きます）'}</div></div></div>
  <div class="card"><div class="sub" style="margin-bottom:8px">データ</div><button class="btn l" onclick="exportData()">バックアップをコピー</button> <button class="btn l" onclick="if(this.dataset.ok){Object.keys(localStorage).filter(k=>k.startsWith(K)).forEach(k=>localStorage.removeItem(k));location.reload()}else{this.dataset.ok=1;this.textContent='もう一度押すと全部消える'}">全部消す</button></div>
  <div class="card"><div class="sub">GASが未接続のときは、みあの返事とミアッターは仮のものになります</div></div>`);showUse()}
async function saveGas(){db.set('gasUrl',document.getElementById('gUrl').value.trim());db.set('gasToken',document.getElementById('gTok').value.trim());showUse()}
async function showUse(){const el=document.getElementById('gUse');if(!el||!api.on())return;try{const u=await api.call('usage');el.textContent=u.error?'つながりません（'+u.error+'）':`今月の使用額：¥${u.yen} / ¥${u.cap}`}catch(e){el.textContent='つながりません（URLを確認してね）'}}
function setHour(v){db.set('debugHour',v===''?null:+v);renderAll();toast(v===''?'いまの時間に戻したよ':v+'時にしたよ')}
async function exportData(){const o={};Object.keys(localStorage).filter(k=>k.startsWith(K)).forEach(k=>o[k]=localStorage.getItem(k));
  try{await navigator.clipboard.writeText(JSON.stringify(o));toast('バックアップをコピーしたよ')}catch(e){toast('コピーできませんでした')}}

/* ---------- nav ---------- */
function go(v){document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));window.scrollTo(0,0)}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.v));
function renderAll(){renderTabs();renderLove();renderGreet();renderHome();renderTown();renderDesk();renderBath();renderKitchen()}
/* ---------- dog (画像が入ったら自動で出る) ---------- */
const HAS_DOG=!!IMG.dog_walk0;let dogT=null;
function drawDog(st,p){clearInterval(dogT);if(!HAS_DOG||!db.get('dog',null))return;const dog=db.get('dog');const h=now().getHours();
  const sleep=h>=1&&h<7;let x=sleep?228:200+Math.random()*260,dir=Math.random()<.5?-1:1,f=0;
  const d=stageImg(st,sleep?'dog_sleep':'dog_walk0',x,sleep?318:350,{dim:isNight(),z:sleep?318:351,flip:dir>0});
  d.onclick=()=>{if(sleep){bubble(d,'すぴー……');return}d.src=IMG.dog_bark;bubble(d,'わん！');setTimeout(()=>d.src=IMG.dog_sit,900)};
  if(sleep)return;const [W]=st._wh;const w=SZ.dog_walk0[0];
  dogT=setInterval(()=>{if(!d.isConnected){clearInterval(dogT);return}
    if(Math.random()<.04){d.src=IMG[['dog_sit','dog_wag'][Math.floor(Math.random()*2)]];d._rest=8+Math.floor(Math.random()*10)}
    if(d._rest>0){d._rest--;return}
    x+=dir*3;if(x<190||x>500){dir*=-1;x+=dir*6}f^=1;d.src=IMG['dog_walk'+f];d.style.transform=dir>0?'scaleX(-1)':'';d.style.left=((x-w/2)/W*100)+'%'},220)}
function adoptDog(){const n=(document.getElementById('dogN')||{}).value||'';if(!n.trim())return;db.set('dog',{name:n.trim(),since:ymd(now())});closeSheet();renderHome();go('home');toast(`みあ「${n.trim()}……かわいい。今日から3人だね」`)}

/* ---------- events: 帰宅・嫉妬 ---------- */
let evQ=[];
function evShow(pose,txt,bg){document.getElementById('ev').classList.add('on');const st=document.getElementById('evStage');
  setStage(st,534,361,bg||(isNight()?'bg_room_night':'bg_room_day'));stageImg(st,pose,267,340,{dim:isNight(),scale:1.15});document.getElementById('evTxt').textContent=txt}
function evNext(){const n=evQ.shift();if(n){evShow(...n);return}document.getElementById('ev').classList.remove('on');renderHome()}
function chatLog(t){const l=db.get('chat',[]);l.push({r:'mia',t});db.set('chat',l.slice(-200))}
function dayKey(){const d=now();if(d.getHours()<4)d.setDate(d.getDate()-1);return ymd(d)}
function checkEvents(){const last=db.get('lastSeen',0);const gap=last?Date.now()-last:0;db.set('lastSeen',Date.now());
  const h=now().getHours();const dk=dayKey();
  if(gap>=2*864e5){const days=Math.floor(gap/864e5);db.set('okaeri',dk);addLove(-5);
    evQ=[['mia_a_sulk_lie',`……${days}日も来なかった。……どこいってたの`],['mia_sulk','みあ、ずっとここでまってたんだけど。……ほかの子のとこ、いってた？'],['mia_a_happy_heart','……でも、来てくれたからいい。ゆるす。……つぎはもっとはやく来て']];
    chatLog(`……${days}日ぶり。さみしかった`);evNext();return}
  if((h>=18||h<2)&&db.get('okaeri','')!==dk){db.set('okaeri',dk);
    const td=db.get('todos',[]).filter(t=>!t.done&&t.date===ymd(new Date(now().getTime()+(h<2?0:864e5))));
    const w=wx?`今日は${wx.n}で、${wx.hi}℃くらいだったね。`:'';
    evQ=[['mia_a_happy_heart','おかえり、ようへい。……まってた。ちょっとだけ'],['mia_smile',`${w}${td.length?`あしたは「${td[0].text}」があるよ。わすれないでね`:'今日もはたらいてきて、えらい。……おつかれさま'}`]];
    chatLog('おかえり。……今日もおつかれさま');evNext()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.getElementById('splash').classList.contains('out')&&db.get('proDone',false)&&!document.getElementById('adv').classList.contains('on')){renderAll();checkEvents()}});

/* ---------- 親密度 ---------- */
const STAGE_N=['','他人','同居人','半片思い','好き','両思い'];
function love(){return db.get('love',0)}
function stage(){const s=db.get('stage',1),l=love();if(s>=3){if(l>=340)return 5;if(l>=220)return 4}return s}
function addLove(n,key){if(key){const k='lv_'+key+'_'+dayKey();if(db.get(k,0))return 0;db.set(k,1)}
  const before=stage();db.set('love',Math.max(0,love()+n));const after=stage();
  if(after>before){db.set('stage',after);setTimeout(()=>toast(after===4?'みあの様子が、すこし変わった':'みあとの距離が、またすこし近づいた'),900)}
  renderLove();return n}
function renderLove(){const r=document.getElementById('loveRow');if(!r)return;const show=db.get('showLove',true)&&db.get('proDone',false);r.style.display=show?'':'none';if(!show)return;
  const s=stage(),l=love();const lo=[0,0,30,60,220,340][s],hi=[0,30,60,220,340,340][s];const pc=s>=5?100:Math.min(100,Math.max(0,(l-lo)/(hi-lo)*100));
  document.getElementById('loveBar').innerHTML=`<i>${'♥'.repeat(s)}${'♡'.repeat(5-s)}</i><span><b style="width:${pc}%"></b></span><small class="sub">${STAGE_N[s]}</small>`}

/* ---------- あいさつ ---------- */
function greetDone(k){return db.get('g_'+k+'_'+dayKey(),0)}
function renderGreet(){const h=now().getHours();
  const set=(id,k,ok)=>{const b=document.getElementById(id);if(!b)return;b.style.display=ok&&!greetDone(k)?'':'none'};
  set('gOut','out',h>=4&&h<15);set('gHome','home',h>=15||h<4);set('gNight','night',h>=20||h<5)}
function greet(k){if(greetDone(k))return;db.set('g_'+k+'_'+dayKey(),Date.now());const s=stage();
  if(k==='out'){addLove(2,'out');const w=wx?(/雨|雪|雷/.test(wx.n)?'かさ、もった？　……きょう、'+wx.n+'だって':'きょうは'+wx.n+'。'):'';
    miaSay(s>=3?`……いってらっしゃい。${w}……きをつけてね`:'……いってらっしゃい。……きをつけて、ください')}
  if(k==='home'){let n=addLove(3,'home');if(greetDone('out'))n+=addLove(2,'both');db.set('okaeri',dayKey());
    const td=db.get('todos',[]).filter(t=>!t.done&&t.date===ymd(new Date(now().getTime()+864e5)));
    evQ=[['mia_smile',s>=3?'……おかえり、ようへい。きょうも、ちゃんと帰ってきた':'……おかえり、なさい'],['mia_stand',td.length?`あしたは「${td[0].text}」。……わすれないでね`:(s>=4?'……まってた。ちょっとだけじゃ、ないかも':'……おつかれさま。ごはん、なににする？')]];
    chatLog('おかえり。……おつかれさま');evNext()}
  if(k==='night'){addLove(1,'night');db.set('sleepAt',Date.now());miaSay(s>=4?'……おやすみ。ゆめで、あえたらいいね':'……おやすみ。……みあも、ねる');renderHome()}
  renderGreet()}
function miaSay(t){const st=document.getElementById('roomStage');const m=st&&st.querySelector('img.spr');if(m)bubble(m,t.length>18?t.slice(0,18)+'…':t);toast('みあ「'+t+'」');chatLog(t)}

/* ---------- タブの解放 ---------- */
const TABMAP={キッチン:'kitchen',お風呂:'bath',机:'desk',街:'town'};
function renderTabs(){const done=db.get('proDone',false);const ok=['home',...db.get('tabs',[]).map(x=>TABMAP[x])];
  document.querySelectorAll('#tabs button').forEach(b=>b.style.display=done||ok.includes(b.dataset.v)?'':'none')}

/* ---------- プロローグ（紙芝居） ---------- */
const ADV={day:0,frames:[],vars:{},outfit:'dress',spShow:false,bg:null,wait:null,typing:null,full:'',replay:false,log:[]};
const SPR={dress:'mia_stand',pj:'mia_pj_0',sweat:'mia_sweat_0',apron:'mia_apron_0'};
const SPOS={room:[300,338],kitchen:[300,292],wash:[250,300],bath:[267,560]};
let snowT=null;
function advStart(day,replay){if(typeof STORY==='undefined'){toast('story.js が読みこめていません');return}ADV.replay=!!replay;ADV.day=day;ADV.vars=replay?{}:db.get('proVars',{});ADV.log=[];
  const sv=!replay&&db.get('proPos',null);const i=sv&&sv.day===day?sv.i:0;
  ADV.frames=[{ops:STORY[day],i}];ADV.outfit=day===0?'dress':'dress';ADV.bg=null;ADV.spShow=false;
  // 途中から再開するときは、直前の背景を復元
  for(let j=i-1;j>=0;j--){const o=STORY[day][j];if(o.t==='bg'||o.t==='cg'||o.t==='black'){advApply(o);break}}
  document.getElementById('adv').classList.add('on');advStep()}
function advSave(){if(ADV.replay)return;db.set('proPos',{day:ADV.day,i:Math.max(0,ADV.frames[0].i-1)});db.set('proVars',ADV.vars)}
function advApply(o){const box=document.getElementById('advImg');
  if(o.t==='black'){ADV.bg={black:1};box.innerHTML='';snow(0);return}
  if(o.t==='cg'){ADV.bg={cg:o.v};box.innerHTML=`<img class="cg" src="${IMG[o.v]||''}">`;ADV.spShow=false;snow(/op0[1-6]/.test(o.v)?1:0,1);return}
  if(o.t==='bg'){ADV.bg=o;ADV.spShow=false;snow(0);advDraw()}}
function advDraw(){const o=ADV.bg;if(!o||o.cg||o.black)return;const box=document.getElementById('advImg');
  const land=o.land;const W=534,H=land?361:800;
  box.innerHTML=`<div class="${land?'land':'port'} stage" id="advStage"></div>${o.dark?'<div class="dark"></div>':''}`;
  const st=document.getElementById('advStage');setStage(st,W,H,o.v);
  const key=o.v.replace(/^bg_|_(day|night)$/g,'');
  if(land){const bh=box.clientHeight,bw=box.clientWidth,sw=bh*534/361;const fx=(SPOS[key]||[267])[0]/534*sw;
    st.style.width=sw+'px';st.style.left=Math.round(Math.min(0,Math.max(bw-sw,bw/2-fx)))+'px'}
  if(ADV.spShow&&land&&SPOS[key]){let of=ADV.outfit;if(of==='dress'&&/night/.test(o.v))of=ADV.day<3?'sweat':'pj';if(of==='pj'&&ADV.day<3)of='sweat';
    stageImg(st,SPR[of],SPOS[key][0],SPOS[key][1],{dim:/night/.test(o.v)})}
  if(snowT)snow(1,1)}
function snow(on,keep){const box=document.getElementById('advImg');let c=box.querySelector('canvas');cancelAnimationFrame(snowT);snowT=null;if(!on){if(c)c.remove();return}
  if(!c){c=document.createElement('canvas');box.appendChild(c)}const ctx=c.getContext('2d');const ps=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:1+Math.random()*2,v:.0008+Math.random()*.0015}));
  const f=()=>{c.width=c.clientWidth;c.height=c.clientHeight;ctx.fillStyle='rgba(255,255,255,.85)';ps.forEach(p=>{p.y+=p.v;p.x+=Math.sin(p.y*20)*.0006;if(p.y>1){p.y=0;p.x=Math.random()}ctx.fillRect(Math.round(p.x*c.width),Math.round(p.y*c.height),p.s*2,p.s*2)});snowT=requestAnimationFrame(f)};f()}
function advText(name,txt,cls){const n=document.getElementById('advName'),t=document.getElementById('advTxt');
  n.textContent=name;n.className=name==='みあ'?'mia':'';t.className=cls||'';document.getElementById('advOpts').innerHTML='';document.getElementById('advNext').style.display='';
  ADV.log.push((name?`<b>${esc(name)}</b>　`:'')+esc(txt));if(ADV.log.length>150)ADV.log.shift();
  clearInterval(ADV.typing);ADV.full=txt;let k=0;t.textContent='';
  ADV.typing=setInterval(()=>{k++;t.textContent=txt.slice(0,k);if(k>=txt.length){clearInterval(ADV.typing);ADV.typing=null}},28);
  const se=document.getElementById('advSe');se.textContent=ADV.se?'（'+ADV.se+'）':'';ADV.se='';ADV.wait='tap'}
function advTap(){const card=document.getElementById('advCard');
  if(ADV.wait==='card'){card.classList.remove('on');ADV.wait=null;advStep();return}
  if(ADV.wait!=='tap')return;
  if(ADV.typing){clearInterval(ADV.typing);ADV.typing=null;document.getElementById('advTxt').textContent=ADV.full;return}
  ADV.wait=null;advStep()}
function advCard(html){const c=document.getElementById('advCard');c.innerHTML=html;c.classList.add('on');ADV.wait='card'}
function advOpts(list,fn){document.getElementById('advNext').style.display='none';const o=document.getElementById('advOpts');ADV.wait='opt';
  o.innerHTML='';list.forEach((x,ix)=>{const b=document.createElement('button');b.textContent=x.label||x;if(x.done)b.className='done';b.onclick=e=>{e.stopPropagation();if(x.done)return;o.innerHTML='';ADV.wait=null;fn(ix)};o.appendChild(b)})}
function advStep(){
  for(let guard=0;guard<2000;guard++){
    const fr=ADV.frames[ADV.frames.length-1];
    if(!fr){return}
    if(fr.menu){const m=fr.menu;const g=m.groups[m.gi];
      if(!g){ADV.frames.pop();continue}
      if(g.items.every((x,ix)=>m.done.has(m.gi+':'+ix))){m.gi++;m.bgSet=false;continue}
      if(!m.bgSet&&g.bg){advApply(g.bg);ADV.spShow=true;advDraw();m.bgSet=true}
      document.getElementById('advName').textContent='';document.getElementById('advTxt').className='center';document.getElementById('advTxt').textContent='気になるところをタップ';document.getElementById('advSe').textContent='';
      advOpts(g.items.map((x,ix)=>({label:x.label.replace('スマホ：',''),done:m.done.has(m.gi+':'+ix)})),ix=>{m.done.add(m.gi+':'+ix);ADV.frames.push({ops:g.items[ix].body,i:0});advStep()});return}
    if(fr.i>=fr.ops.length){ADV.frames.pop();continue}
    const o=fr.ops[fr.i++];
    if(ADV.frames.length===1)advSave();
    switch(o.t){
      case 'title':advCard(`<div>${esc(o.x)}</div><small>タップしてはじめる</small>`);return;
      case 'end':advSave();if(!ADV.replay)db.set('proPos',{day:ADV.day+1,i:0});
        advCard(`<div>${esc(o.x)}</div><small>${ADV.day<9?'タップしてつぎの日へ':''}</small>`);
        ADV.frames=[];ADV.wait='card';ADV.after=()=>{if(ADV.day<9&&!ADV.replay){ADV.day++;advStart(ADV.day)}else advFinish()};return;
      case 'bg':case 'cg':case 'black':advApply(o);continue;
      case 'snow':snow(o.on,1);continue;
      case 'spr':ADV.outfit=o.v;ADV.spShow=true;advDraw();continue;
      case 'se':ADV.se=o.x;continue;
      case 'pov':advText('','― みあ ―','center');return;
      case 'n':advText('',o.x);return;
      case 'i':advText('','（'+o.x+'）','inner');return;
      case 's':if(o.w==='みあ'&&!ADV.spShow&&ADV.bg&&ADV.bg.v){ADV.spShow=true;advDraw()}advText(o.w,o.x);return;
      case 'memo':advText('','','');document.getElementById('advTxt').innerHTML=`<span class="memo">${o.x.map(esc).join('<br>')}</span>`;clearInterval(ADV.typing);ADV.typing=null;return;
      case 'love':if(!ADV.replay){db.set('love',love()+o.n)}continue;
      case 'stage':if(!ADV.replay)db.set('stage',o.n);continue;
      case 'toast':toast(o.x);continue;
      case 'tabs':if(!ADV.replay){db.set('tabs',[...new Set([...db.get('tabs',[]),...o.v])]);renderTabs()}continue;
      case 'logo':advCard('<div style="font-size:32px">Another room</div><small>ここから、いつもの毎日がはじまる</small>');return;
      case 'if':if((ADV.vars[o.key]||'').startsWith(o.val))ADV.frames.push({ops:o.body,i:0});continue;
      case 'choice':{let opts=o.opts;
        const ask=()=>advOpts(opts,ix=>{const v=opts[ix];
          if(o.key==='back'&&ix===1){opts=[o.opts[0]];advText('','……本当に？');ADV.wait='opt';setTimeout(ask,600);return}
          ADV.vars[o.key]=v;advSave();advStep()});
        if(o.key==='dish'){advText('','なにを作る？','center')}else{document.getElementById('advTxt').textContent=''}ask();return}
      case 'btn':{let k=0;const next=()=>{if(k>=o.v.length){advStep();return}advOpts([o.v[k]],()=>{k++;next()})};
        if(o.greet&&!ADV.replay){const g=o.v[0]==='いってきます'?'out':o.v[0]==='ただいま'?'home':null}
        document.getElementById('advTxt').textContent='';document.getElementById('advName').textContent='';next();return}
      case 'weight':{document.getElementById('advName').textContent='';document.getElementById('advTxt').textContent='体重を入力して、記録する';
        const op=document.getElementById('advOpts');document.getElementById('advNext').style.display='none';ADV.wait='opt';
        op.innerHTML='<input id="advKg" type="number" step="0.1" inputmode="decimal" placeholder="体重（kg）"><button>記録する</button><button>あとで</button>';
        op.querySelector('input').onclick=e=>e.stopPropagation();
        const bs=op.querySelectorAll('button');bs[0].onclick=e=>{e.stopPropagation();const kg=+document.getElementById('advKg').value;if(kg&&!ADV.replay){const w=db.get('weight',[]);w.push({date:ymd(now()),kg});db.set('weight',w)}op.innerHTML='';ADV.wait=null;advStep()};
        bs[1].onclick=e=>{e.stopPropagation();op.innerHTML='';ADV.wait=null;advStep()};return}
      case 'menu':ADV.frames.push({menu:{groups:o.groups,gi:0,done:new Set()}});continue;
    }
  }
}
const _advTap=advTap;advTap=function(){if(ADV.wait==='card'&&ADV.after){const f=ADV.after;ADV.after=null;document.getElementById('advCard').classList.remove('on');ADV.wait=null;f();return}_advTap()};
function advFinish(){document.getElementById('adv').classList.remove('on');snow(0);
  if(!ADV.replay){db.set('proDone',true);db.set('proPos',null);db.set('stage',Math.max(3,db.get('stage',1)));db.set('love',Math.max(100,love()));db.set('lastSeen',Date.now());db.set('okaeri',dayKey());
    chatLog('……あしたから、ごはん、みあが考える。……よろしく');}
  renderTabs();renderAll();renderLove();go('home')}
function advShowLog(){const l=document.getElementById('advLog');l.innerHTML=ADV.log.map(x=>`<p>${x}</p>`).join('')||'<p>まだないよ</p>';l.classList.add('on');l.scrollTop=l.scrollHeight}
function openMemories(){openSheet('思い出',`<div class="card"><ul class="list">${STORY.map((d,i)=>`<li onclick="closeSheet();advStart(${i},true)"><div class="g">${esc(d[0].x)}</div></li>`).join('')}</ul></div>`)}

/* ---------- boot / splash ---------- */
(function(){const st=document.getElementById('spStage');setStage(st,534,361,isNight()?'bg_room_night':'bg_room_day');
  const h=now().getHours();stageImg(st,h>=2&&h<7?'mia_a_sleep_lie':'mia_wave',h>=2&&h<7?118:267,h>=2&&h<7?262:340,{dim:isNight()});if(h>=2&&h<7)stageImg(st,'blanket',151,277,{dim:true});
  const sp=document.getElementById('splash');sp.onclick=()=>{sp.classList.add('out');setTimeout(()=>{sp.style.display='none';if(db.get('proDone',false))checkEvents();else{const p=db.get('proPos',null);advStart(p?p.day:0)}},500)}})();
renderAll();loadWeather();setInterval(renderHome,60000);

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
