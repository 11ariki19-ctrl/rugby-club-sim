import './style.css';
document.querySelector('#app').innerHTML = `
<div class="app-shell">
 <section class="sky noon">
  <div class="sun"></div><div class="cloud"></div><div class="cloud two"></div><div class="dune back"></div><div class="dune"></div><div class="dune front"></div>
  <header class="topbar"><div class="brand">PYRAMID BUILDER<small>𓂀 SOLO CONSTRUCTION SIMULATOR</small></div><div class="day-pill">☀️ 日中</div></header>
  <div class="pyramid-wrap"><div class="pyramid"></div><div class="pyramid-label" id="pyramid-status">建設進捗 · 0 / 15 層</div></div>
 </section>
 <section class="hero-stats">
  <div class="resource-grid">
   <div class="resource"><span class="r-icon">🪨</span><span class="r-name">石材</span><strong id="stone">0</strong></div>
   <div class="resource"><span class="r-icon">🧱</span><span class="r-name">レンガ</span><strong id="bricks">0</strong></div>
   <div class="resource"><span class="r-icon">🏺</span><span class="r-name">粘土</span><strong id="clay">0</strong></div>
  </div>
  <div class="build-progress"><div class="progress-head"><span>ピラミッド建設　<span id="layer-count">1 / 15 層</span></span><span id="progress-label">0 / 120 石材</span></div><div class="progress-track"><div class="progress-fill"></div></div></div>
 </section>
 <section class="tap-zone"><div class="section-kicker">THE GREAT WORK</div><h1 class="tap-title">王のピラミッドを築こう</h1><p class="tap-sub">タップで石材を採取。集めた石材で建設隊を雇おう。</p><button class="mine-button" id="mine">⛏ 石材を採取<span>+1 石材</span></button><div class="tap-hint">タップするたびに資材を獲得 · 自動生産は雇用後に開始</div></section>
 <section class="panel"><div class="panel-heading"><h2>🏗️ 建設現場</h2><small id="rate">0 /秒</small></div><button class="prestige" id="build-now">🧱 石材をピラミッドに積む<small>保有する石材を使って建設を進める</small></button></section>
 <section class="panel"><div class="panel-heading"><h2>👥 建設隊を雇う</h2><small>×1 / ×10</small></div><div class="workers"></div></section>
 <section class="panel"><div class="panel-heading"><h2>⚒️ 王朝の技術・強化</h2><small>7種類の強化</small></div><div class="upgrades"></div></section>
 <section class="panel"><div class="panel-heading"><h2>📜 建設記録</h2><small>王朝の歩み</small></div><div class="stats-row"><div class="stat-chip"><small>累計建設石材</small><strong id="total-built">0</strong></div><div class="stat-chip"><small>雇用人数</small><strong id="workforce">0</strong></div><div class="stat-chip"><small>タップ採取量</small><strong id="tap-power">1</strong></div><div class="stat-chip"><small>転生回数</small><strong id="prestige-count">0</strong></div></div><button class="prestige" id="prestige" disabled style="margin-top:10px">𓋹 新しい王朝を築く<small id="prestige-bonus">全生産量 +0% · ピラミッド15層完成で解放</small></button></section>
 <div class="bottom-note">自動セーブ対応 · オフライン収益 50%（最大8時間） · この端末に保存</div>
</div><div class="toast"></div>`;
\nconst SAVE_KEY='pyramid-builder-solo-v1';
const WORKERS=[
 {id:'labor',name:'建設労働者',icon:'👷',desc:'粘土を採取し、建設現場へ石材を運ぶ',base:15,growth:1.16,rate:0.7},
 {id:'camel',name:'ラクダ運搬隊',icon:'🐪',desc:'遠方の採石場から資材を効率よく輸送',base:90,growth:1.17,rate:4},
 {id:'quarry',name:'採石チーム',icon:'⛏️',desc:'良質な石材を切り出す専門集団',base:520,growth:1.18,rate:22},
 {id:'crane',name:'木製クレーン',icon:'🏗️',desc:'大型石材を持ち上げ、建設を加速',base:2800,growth:1.19,rate:125},
 {id:'priest',name:'神官の加護',icon:'𓋹',desc:'神殿の祝福で建設隊全体の生産力を高める',base:16000,growth:1.2,rate:680}
];
const UPGRADES=[
 {id:'tools',name:'銅製工具',icon:'🪓',desc:'採取効率 +25%',cost:180,effect:'tap'},
 {id:'kiln',name:'大型焼成窯',icon:'🔥',desc:'レンガ製造効率 +30%',cost:650,effect:'brick'},
 {id:'rope',name:'強化ロープ',icon:'🪢',desc:'運搬効率 +25%',cost:1800,effect:'carry'},
 {id:'survey',name:'測量技術',icon:'📐',desc:'石材加工効率 +35%',cost:6200,effect:'stone'},
 {id:'water',name:'ナイル水路',icon:'🌊',desc:'全生産量 +20%',cost:18000,effect:'all'},
 {id:'scribe',name:'王室書記官',icon:'📜',desc:'雇用コストを10%軽減',cost:52000,effect:'discount'},
 {id:'sun',name:'太陽神ラーの祭壇',icon:'☀️',desc:'全生産量 +50%',cost:180000,effect:'all2'}
];
const fresh=()=>({clay:0,bricks:0,stone:0,layers:0,layerProgress:0,workers:{labor:0,camel:0,quarry:0,crane:0,priest:0},upgrades:[],prestige:0,totalStone:0,last:Date.now(),sound:false});
let state=load(),toastTimer;
function load(){try{const x=JSON.parse(localStorage.getItem(SAVE_KEY));return x?{...fresh(),...x,workers:{...fresh().workers,...x.workers}}:fresh()}catch{return fresh()}}
function save(){state.last=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}catch{}}
function fmt(n){if(!Number.isFinite(n))return '∞';if(n<1000)return Math.floor(n).toLocaleString('ja-JP');const units=['','K','M','B','T','Qa','Qi'];let i=0;while(n>=1000&&i<units.length-1){n/=1000;i++}return n.toFixed(n<10?2:n<100?1:0)+units[i]}
function cost(w,count=1){let c=0;for(let i=0;i<count;i++)c+=w.base*Math.pow(w.growth,state.workers[w.id]+i);return c*(state.upgrades.includes('discount')?.9:1)}
function ownedTotal(){return Object.values(state.workers).reduce((a,b)=>a+b,0)}
function multiplier(){return (1+state.prestige*.1)*(state.upgrades.includes('all')?1.2:1)*(state.upgrades.includes('all2')?1.5:1)}
function production(){let base=WORKERS.reduce((s,w)=>s+w.rate*state.workers[w.id],0);return base*multiplier()*(state.upgrades.includes('carry')?1.25:1)*(state.upgrades.includes('stone')?1.35:1)}
function tapPower(){return (1+state.workers.labor*.6)*(state.upgrades.includes('tap')?1.25:1)*multiplier()}
function layerNeed(){return 120*Math.pow(state.layers+1,1.65)}
function totalBuilt(){return state.layers>=15?15:state.layers}
function render(){
 const sky=document.querySelector('.sky');if(!sky)return;
 const h=new Date().getHours();sky.className='sky '+(h>=5&&h<9?'dawn':h>=9&&h<16?'noon':h>=16&&h<19?'dusk':h>=19||h<5?'night':'noon');
 document.querySelector('.day-pill').textContent=['🌅 夜明け','☀️ 日中','🌇 夕暮れ','🌙 夜'][h>=5&&h<9?0:h>=9&&h<16?1:h>=16&&h<19?2:3];
 document.querySelector('#clay').textContent=fmt(state.clay);document.querySelector('#bricks').textContent=fmt(state.bricks);document.querySelector('#stone').textContent=fmt(state.stone);
 document.querySelector('#rate').textContent=fmt(production())+'/秒';
 const need=layerNeed(),pct=state.layers>=15?100:Math.min(100,state.layerProgress/need*100);
 document.querySelector('#layer-count').textContent=state.layers>=15?'完成':(state.layers+1)+' / 15 層';
 document.querySelector('#progress-label').textContent=state.layers>=15?'王のピラミッド完成！':fmt(state.layerProgress)+' / '+fmt(need)+' 石材';
 document.querySelector('.progress-fill').style.width=pct+'%';
 const pyramid=document.querySelector('.pyramid');pyramid.innerHTML='';
 if(state.layers===0){pyramid.innerHTML='<div class="pyramid-empty">最初の石を積み上げよう</div>'}
 else{for(let i=0;i<state.layers;i++){let el=document.createElement('div');el.className='pyramid-layer';el.style.width=(10+(i+1)*5.9)+'%';el.style.animationDelay=(i*.025)+'s';pyramid.append(el)}if(state.layers<15){let ghost=document.createElement('div');ghost.style.cssText='height:6.66%;width:'+(10+(state.layers+1)*5.9)+'%;border:1px dashed #ffe4a777;background:#fff2;';pyramid.append(ghost)}}
 document.querySelector('#pyramid-status').textContent=state.layers>=15?'𓂀 王の永遠なる墓所':'建設進捗 · '+state.layers+' / 15 層';
 const workerRoot=document.querySelector('.workers');workerRoot.innerHTML='';
 WORKERS.forEach(w=>{const n=state.workers[w.id],c1=cost(w,1),c10=cost(w,10),card=document.createElement('div');card.className='worker-card'+(state.stone>=c1?' afford':'');card.innerHTML='<div class="worker-icon">'+w.icon+'</div><div class="worker-info"><strong>'+w.name+'</strong><small>'+w.desc+'</small><div class="owned">雇用数 '+n+' · '+fmt(n*w.rate*multiplier())+'/秒</div></div><div class="buy-stack"><button class="buy-btn" data-worker="'+w.id+'" data-count="1" '+(state.stone<c1?'disabled':'')+'>雇う ×1<em>'+fmt(c1)+' 石材</em></button><button class="buy-btn" data-worker="'+w.id+'" data-count="10" '+(state.stone<c10?'disabled':'')+'>まとめて ×10<em>'+fmt(c10)+' 石材</em></button></div>';workerRoot.append(card)});
 const upRoot=document.querySelector('.upgrades');upRoot.innerHTML='';
 UPGRADES.forEach(u=>{const bought=state.upgrades.includes(u.effect==='discount'?'discount':u.id),c=u.cost*(state.upgrades.includes('discount')?.9:1),b=document.createElement('button');b.className='upgrade';b.disabled=bought||state.stone<c;b.dataset.upgrade=u.id;b.innerHTML='<strong>'+u.icon+' '+u.name+(bought?' ✓':'')+'</strong><small>'+u.desc+'</small><span class="cost">'+(bought?'取得済み':fmt(c)+' 石材')+'</span>';upRoot.append(b)});
 document.querySelector('#prestige-count').textContent=state.prestige;document.querySelector('#prestige-bonus').textContent='全生産量 +'+(state.prestige*10)+'%';document.querySelector('#prestige').disabled=state.layers<15;
 document.querySelector('#total-built').textContent=fmt(state.totalStone);document.querySelector('#workforce').textContent=fmt(ownedTotal());document.querySelector('#tap-power').textContent=fmt(tapPower());
 document.querySelector('#mine').querySelector('span').textContent='+'+fmt(tapPower())+' 粘土';
}
function toast(msg){let el=document.querySelector('.toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900)}
function floatAt(x,y,text){const el=document.createElement('div');el.className='float-number';el.textContent=text;el.style.left=x+'px';el.style.top=y+'px';document.body.append(el);setTimeout(()=>el.remove(),900)}
function burst(x,y){for(let i=0;i<7;i++){const p=document.createElement('i');p.className='particle';p.style.left=x+'px';p.style.top=y+'px';p.style.setProperty('--dx',(Math.random()*90-45)+'px');p.style.setProperty('--dy',(Math.random()*-75-10)+'px');document.body.append(p);setTimeout(()=>p.remove(),700)}}
function mine(e){const r=e.currentTarget.getBoundingClientRect(),x=e.clientX||r.left+r.width/2,y=e.clientY||r.top+r.height/2;state.clay+=tapPower()*.25;state.bricks+=tapPower()*.1;state.stone+=tapPower();floatAt(x,y,'+'+fmt(tapPower())+' 🧱');burst(x,y);render();save()}
function hire(id,count){const w=WORKERS.find(x=>x.id===id),c=cost(w,count);if(state.stone<c)return;state.stone-=c;state.workers[id]+=count;toast(w.name+'を'+count+'人雇用！');render();save()}
function buyUpgrade(id){const u=UPGRADES.find(x=>x.id===id),key=u.effect==='discount'?'discount':id,c=u.cost*(state.upgrades.includes('discount')?.9:1);if(state.upgrades.includes(key)||state.stone<c)return;state.stone-=c;state.upgrades.push(key);toast('強化完了：'+u.name);render();save()}
function buildStone(){if(state.layers>=15)return;let n=Math.min(state.stone,Math.max(0,layerNeed()-state.layerProgress));if(n<=0)return;state.stone-=n;state.layerProgress+=n;state.totalStone+=n;if(state.layerProgress>=layerNeed()){state.layerProgress-=layerNeed();state.layers++;toast('✨ '+state.layers+'層目が完成！');const p=document.querySelector('.pyramid-wrap');p?.animate([{transform:'translateX(-50%) scale(1)'},{transform:'translateX(-50%) scale(1.06)'},{transform:'translateX(-50%) scale(1)'}],{duration:550});}render();save()}
function prestige(){if(state.layers<15)return;const next=state.prestige+1;const keep={prestige:next,totalStone:state.totalStone};state={...fresh(),...keep};save();render();modal('新たなる王朝','ピラミッドが完成しました。建設の知識は永遠に受け継がれます。<br><b>永続生産ボーナス +10%</b><br>資源と雇用はリセットされます。', '新しい王朝を始める')}
function modal(title,body,button){const el=document.createElement('div');el.className='modal-backdrop';el.innerHTML='<div class="modal"><h2>'+title+'</h2><p>'+body+'</p><button>閉じる</button></div>';el.querySelector('button').onclick=()=>el.remove();document.body.append(el)}
function tick(){const dt=Math.min(1.5,(Date.now()-(state.last||Date.now()))/1000),p=production()*dt;state.clay+=p*.48;state.bricks+=p*.2;state.stone+=p*.32;state.totalStone+=p*.32;buildStone();render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-worker]');if(b)hire(b.dataset.worker,Number(b.dataset.count));const u=e.target.closest('[data-upgrade]');if(u)buyUpgrade(u.dataset.upgrade)});
document.querySelector('#mine').addEventListener('pointerdown',mine);
document.querySelector('#build-now').addEventListener('click',buildStone);
document.querySelector('#prestige').addEventListener('click',()=>{if(state.layers>=15)prestige()});
const offline=Math.min(8*3600,Math.max(0,(Date.now()-(state.last||Date.now()))/1000));if(offline>30){const gain=production()*offline*.5;state.stone+=gain*.32;state.clay+=gain*.48;state.bricks+=gain*.2;setTimeout(()=>modal('おかえりなさい！','留守の間も建設隊が働いていました。<br>放置時間：'+(offline/3600).toFixed(1)+'時間<br>獲得資源：'+fmt(gain)+'相当（生産量50%）','現場に戻る'),500)}
render();save();let lastTick=Date.now();setInterval(()=>{const now=Date.now(),elapsed=Math.min(1.5,(now-lastTick)/1000);lastTick=now;if(elapsed>0){const p=production()*elapsed;state.clay+=p*.48;state.bricks+=p*.2;state.stone+=p*.32;state.totalStone+=p*.32;render()}if(now-state.last>5000)save()},1000);;document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});window.addEventListener('beforeunload',save);
