'use strict';
/* ---------- home / menus / result ---------- */
let modalKind=null,helpFromGame=false,pendingStart=false;
const RANKS=[['CADET',0],['PILOT',3],['LIEUTENANT',8],['CAPTAIN',16],['MAJOR',28],['COLONEL',45],['GENERAL',70]];
function homeStats(){
 $('hRP').textContent=SV.rp;$('hBest').textContent='BEST '+fmt(SV.rec.score);
 const n=SV.runs||0;let k=0;for(let i=0;i<RANKS.length;i++)if(n>=RANKS[i][1])k=i;
 const nx=RANKS[k+1],pc=nx?Math.round((n-RANKS[k][1])/(nx[1]-RANKS[k][1])*100):100;
 const r=$('rank');if(r)r.innerHTML='<div><span>RANK</span><b>'+RANKS[k][0]+'</b></div><i><u style="width:'+pc+'%"></u></i>'+(nx?'<div style="margin:4px 0 0"><span>'+(nx[1]-n)+' more runs to '+nx[0]+'</span><span></span></div>':'');
}
const li=(ic_,col,title,sub,btn)=>`<div class="li" style="--rc:${col}">${ic(ic_)}<div class="t"><b>${title}</b><span>${sub}</span></div>${btn||''}</div>`;
const buyBtn=(key,cost,have,label)=>have?`<div class="btn" style="opacity:.55">${label||'OWNED'}</div>`:`<button class="btn ${SV.rp>=cost?'p':''}" data-buy="${key}" ${SV.rp>=cost?'':'disabled'}>${cost} RP</button>`;
const MB={
 research(){
  let h=`<div class="rs"><span>Research Points</span><b style="color:var(--vi)">${SV.rp}</b></div><div class="sec">NEW INSTALLATIONS</div>`;
  for(const r of RES)h+=li(r.id,RCOL[0],r.n,ST[r.id].d,buyBtn('u:'+r.id,r.c,SV.unl[r.id],'UNLOCKED'));
  h+='<div class="sec">TECHNOLOGY</div>';
  for(const t of TECH){const l=tech(t.id),mx=l>=t.c.length;h+=li('atom',RCOL[2],t.n+' Lv '+l+'/'+t.c.length,t.d,mx?'<div class="btn" style="opacity:.55">MAX</div>':buyBtn('t:'+t.id,t.c[l],false))}
  h+='<div class="sec">LAND STYLES</div>';
  for(const c of COS){const own=SV.cosOwn[c.id],on=SV.cos===c.id;h+=li('gear','#'+c.col.toString(16).padStart(6,'0'),c.n,'How your land looks',own?`<button class="btn ${on?'':'p'}" data-buy="c:${c.id}" ${on?'disabled':''}>${on?'EQUIPPED':'EQUIP'}</button>`:buyBtn('c:'+c.id,c.c,false))}
  return h;
 },
 blue(){
  const ks=Object.keys(VAR).sort((a,b)=>VAR[b].r-VAR[a].r),n=ks.filter(k=>SV.bp[k]).length;
  let h=`<div class="rs"><span>Collected</span><b>${n} / ${ks.length}</b></div><div style="color:var(--dim);margin-bottom:8px;font-size:14px">Find blueprints by destroying heavy vessels, bosses, visitors and by finishing challenges. Collected variants appear in your build menu.</div>`;
  for(const k of ks){const v=VAR[k],f=SV.bp[k];h+=`<div class="li ${f?'':'lock'}" style="--rc:${RCOL[v.r]}">${ic(f?v.b:'chip')}<div class="t"><b>${f?v.n:'Unknown blueprint'}</b><span>${f?v.d:'Not discovered yet'}</span></div><div style="font-family:var(--d);font-size:11px;color:${RCOL[v.r]}">${RAR[v.r].toUpperCase()}</div></div>`}
  return h;
 },
 chal(){
  let h='<div style="color:var(--dim);margin-bottom:8px;font-size:14px">Three random challenges are active each run. Finish them for Research Points. Repeats pay less.</div>';
  for(const c of CH){const d=SV.chal[c.id];h+=li('flag',d?'#5dff9a':RCOL[0],c.n+(d?' ✓':''),c.d,`<div style="font-family:var(--d);font-size:12px;color:var(--vi)">+${c.rp} RP</div>`)}
  return h;
 },
 how(){
  const S=t=>`<div class="sec">${t}</div>`,C=RCOL[0];
  return`<div class="rs" style="grid-template-columns:1fr"><span>You are the commander. Your turrets shoot by themselves. You decide what to build, where to put it and what to upgrade. Protect the <b style="display:inline;color:var(--gn)">Command Core</b> (the big building in the middle) from air attacks in the night sky. If it is destroyed, the run ends. Then you spend Research Points and start a stronger run.</span></div>`
  +S('BUILDING (BASE MODE)')
  +li('gat',RCOL[1],'Tap a card, then tap the land','Cards are at the bottom: ATTACK, DEFENSE, SUPPORT. The grid appears only while you place something, and a green preview shows where it goes. Drag or tap to move it. Tap it again, or press BUILD, to place it. Red means blocked.')
  +li('col',RCOL[3],'Credits are your money','Shown at the top. You get credits for every enemy you shoot down and from Resource Collectors.')
  +li('pow',RCOL[3],'Power','Weapons need power. If PWR at the top is red (used is higher than output), they fire slower. Build Power Generators.')
  +li('rep',RCOL[1],'Tap a building to manage it','See its health, repair it, upgrade it, or choose who it shoots first: NEAREST, STRONGEST or FASTEST.')
  +li('rpt',RCOL[2],'Auto-Repair Tower (research it first)','Locked until you research it on the home screen. Once built, it fixes damaged buildings in its range by itself: about 3 seconds each, and it spends credits. No tapping.')
  +li('col',RCOL[3],'CONVOY tab','Every minute or so a supply truck drives the road to your base. Enemies hunt it. If it arrives you get credits, if it dies you get nothing. Spend credits on ARMOR (health), CARGO (more credits) and GUNS (it shoots back).')
  +li('col',RCOL[1],'TROOPS tab','Repairer: heals damaged buildings slowly, free. Missile Team: gunner plus two loaders, homing missiles. Gun Crew: fast fire from behind sandbags. Sniper: long range, marks targets so all damage on them rises 25%. Tap a troop to select it, then tap land to make it stand there. SAME TYPE and ALL select more. Troop limit starts at 30.')
  +li('col',RCOL[1],'STRIKE tab','Enemy waves launch from three sites (A, B, C) shown on the radar rim. Pay to send the Strike Wing at a site: it cuts that direction\'s waves for a while, and two strikes destroy it. Sites rebuild and grow stronger over time.')
  +li('snt',RCOL[2],'Sentinel Launcher (research it first)','A heavy missile tower. It fires by itself. Tap it and choose MANUAL to take control: the view drops to ground level, drag to aim, hold FIRE. The crosshair turns red on a lock. EXIT returns it to auto.')
  +li('boo',RCOL[2],'LAND tab','Tap a green tile on the map to buy more land. More land means more room for buildings.')
  +S('WATCHING THE FIGHT')
  +li('rad',RCOL[2],'Radar (top right)','Grey dot: something far away. Coloured: type known. Real shape: identified. Radar Stations see farther and clearer. Electronic storms scramble it.')
  +li('las',RCOL[2],'SKY / BASE button (bottom right)','BASE is the high view for building and watching the fight. SKY puts you on the ground inside the base: use the stick (or W A S D) to walk, drag to look around, and watch enemy lights in the dark.')
  +li('dome',RCOL[3],'Four emergency buttons','DOME: base cannot be hurt for a few seconds. EMP: stuns nearby enemies. STRIKE: press it, then tap an enemy. REPAIR: heals everything. Each one has a cooldown.')
  +S('ENEMIES')
  +li('hel',C,'Scout Copter','Weak and fast. Comes in groups.')
  +li('fig',C,'Fighter','Very fast. Often goes straight for the core.')
  +li('bom',C,'Heavy Bomber','Slow and tough. Bombs hit several buildings at once.')
  +li('ste',C,'Stealth Raider','Almost invisible until it fires or flies near a radar.')
  +li('spc',C,'Saucer','Pulses a shield. Shoot it between pulses.')
  +li('drn',C,'Kamikaze Drone','Tiny and very fast. Arrives in packs and dives into buildings. Point Defense and Flak stop them.')
  +li('dsr',C,'Disruptor','Its EMP pulse switches nearby turrets off for 3 seconds. Kill it fast.')
  +li('zep',C,'Siege Airship','Huge and slow. Shells your base from far away. Use long range weapons like Missiles and the Railgun.')
  +li('bos',C,'Colossal Carrier','Boss. Watch for its beam warning and use DOME.')
  +S('AFTER A RUN')
  +li('atom',RCOL[2],'Daily Sortie','The gold button on the home screen. Everyone gets the same land and the same attack pattern each day. Beat your best score, keep your streak and share the result.')
  +li('atom',RCOL[2],'Research Points','Spend them on the home screen to unlock new buildings and permanent upgrades. Blueprints you find stay in your collection.');
 },
 rec(){
  const r=SV.rec,row=(a,b)=>`<span>${a}</span><b>${b}</b>`;
  return`<div class="rs">${row('Best survival time',tfmt(r.time))}${row('Highest score',fmt(r.score))}${row('Total enemies destroyed',fmt(r.kills))}${row('Highest land stage',STAGES[r.stage-1])}${row('Strongest enemy defeated',r.strong)}${row('Longest run without a loss',tfmt(r.streak))}${row('Runs played',SV.runs)}${row('Blueprints found',Object.keys(SV.bp).length+' / '+Object.keys(VAR).length)}</div>`;
 },
 set(){
  return`<div class="li"><div class="t"><b>Sound</b><span>Effects and alerts</span></div><button class="btn p" data-buy="s:snd">${SV.snd?'ON':'OFF'}</button></div>
  <div class="li"><div class="t"><b>Music</b><span>Sci-fi background music</span></div><button class="btn p" data-buy="s:mus">${SV.mus===0?'OFF':'ON'}</button></div>
  <div class="li"><div class="t"><b>Commander voice</b><span>Spoken radio warnings (subtitles always show)</span></div><button class="btn p" data-buy="s:cmd">${SV.cmd===0?'OFF':'ON'}</button></div>
  <div class="li"><div class="t"><b>Graphics</b><span>BALANCED is best for most phones. HIGH is sharpest but uses more battery.</span></div><button class="btn p" data-buy="s:q">${['LOW','BALANCED','HIGH'][QL]}</button></div>
  <div class="li"><div class="t"><b>Battery saver</b><span>30 FPS uses less power and heat on weak phones</span></div><button class="btn p" data-buy="s:fps">${SV.fps?'30 FPS':'60 FPS'}</button></div>
  <div class="li"><div class="t"><b>How to play</b><span>Quick guide to the game</span></div><button class="btn p" data-buy="s:how">OPEN</button></div>
  <div class="li"><div class="t"><b>Reset progress</b><span>Erases research, blueprints and records</span></div><button class="btn x" data-buy="s:reset">RESET</button></div>`;
 }
};
function openModal(k){
 modalKind=k;const body=$('mbody'),sc=body.scrollTop;
 $('mT').textContent={research:'RESEARCH',blue:'BLUEPRINTS',chal:'CHALLENGES',rec:'RECORDS',set:'SETTINGS',how:'HOW TO PLAY'}[k];
 $('mX').textContent=pendingStart?'START':'BACK';
 body.innerHTML=MB[k]();body.scrollTop=sc;show('modal',1);
}
let resetArm=0;
$('mbody').addEventListener('click',e=>{
 const b=e.target.closest('[data-buy]');if(!b)return;const [k,id]=b.dataset.buy.split(':');sfx('ui');
 if(k==='u'){const r=RES.find(x=>x.id===id);if(SV.rp>=r.c&&!SV.unl[id]){SV.rp-=r.c;SV.unl[id]=1;sfx('good')}}
 else if(k==='t'){const t=TECH.find(x=>x.id===id),l=tech(id);if(l<t.c.length&&SV.rp>=t.c[l]){SV.rp-=t.c[l];SV.tech[id]=l+1;sfx('good')}}
 else if(k==='c'){const c=COS.find(x=>x.id===id);if(!SV.cosOwn[id]&&SV.rp>=c.c){SV.rp-=c.c;SV.cosOwn[id]=1}if(SV.cosOwn[id]){SV.cos=id;newRun(true)}}
 else if(k==='s'){
  if(id==='snd'){SV.snd=SV.snd?0:1}
  else if(id==='mus'){SV.mus=SV.mus===0?1:0}
  else if(id==='cmd'){SV.cmd=SV.cmd===0?1:0;if(SV.cmd===0)try{speechSynthesis.cancel()}catch(e){}}
  else if(id==='q'){QL=(QL+1)%3;SV.q=QL;SV.qSet=1;applyQ()}
  else if(id==='fps'){SV.fps=SV.fps?0:1}
  else if(id==='how'){save();openModal('how');return}
  else if(id==='reset'){if(!resetArm){resetArm=1;b.textContent='TAP AGAIN';setTimeout(()=>resetArm=0,3000);return}SV=defSave();resetArm=0;newRun(true);toast('Progress reset')}
 }
 save();homeStats();openModal(modalKind);
});
$('mX').addEventListener('click',()=>{
 sfx('ui');show('modal',0);homeStats();
 if(helpFromGame){helpFromGame=false;G.paused=false}
 if(pendingStart){pendingStart=false;startRun()}
});
document.querySelectorAll('.mb[data-m]').forEach(b=>b.addEventListener('click',()=>{audioInit();sfx('ui');openModal(b.dataset.m)}));
$('bPlay').addEventListener('click',()=>{audioInit();if(!SV.help){SV.help=1;save();pendingStart=true;openModal('how')}else startRun()});
$('rAgain').addEventListener('click',()=>startRun(G.daily));
$('rHome').addEventListener('click',()=>goHome());
function showResult(){
 const r=G.res,R=SV.rec,nw=r.nw,tag=k=>nw[k]?' <span class="new">NEW BEST</span>':'';
 $('rScore').textContent=fmt(G.score);
 const row=(a,b)=>`<span>${a}</span><b>${b}</b>`;
 let h=`<div class="rs">${row('Survival time',tfmt(G.t)+tag('time'))}${row('Enemies destroyed',fmt(G.kills))}${row('Land stage',STAGES[r.stage-1]+tag('stage'))}${row('Strongest enemy',G.strong.n+tag('strong'))}${row('Longest run without a loss',tfmt(G.bestStreak)+tag('streak'))}</div>`;
 h+=`<div class="rs">${row('Research Points earned','<span style="color:var(--vi)">+'+(r.rp+G.rpGain)+'</span>')}${row('Total Research Points',SV.rp)}</div>`;
 h+=`<div class="rs">${row('Final score'+(nw.score?'':' vs best'),nw.score?'<span class="new">NEW BEST</span>':fmt(G.score)+' / '+fmt(R.score))}${row('Best survival',tfmt(R.time))}</div>`;
 if(G.newBP.length)h+='<div class="sec">NEW BLUEPRINTS</div>'+G.newBP.map(k=>`<div class="li" style="--rc:${RCOL[VAR[k].r]}">${ic(VAR[k].b)}<div class="t"><b>${VAR[k].n}</b><span>${RAR[VAR[k].r]} · ${VAR[k].d}</span></div></div>`).join('');
 /* one more try: how close you were, what you unlock next, and the daily result */
 const pv=r.prev;let hk='';
 if(nw.time)hk+=`<div class="rs"><span>New survival record</span><b style="color:var(--gn)">+${Math.max(1,Math.round(G.t-pv.time))}s over your old best</b></div>`;
 else if(pv.time>0&&G.t>pv.time*.55)hk+=`<div class="rs"><span>So close!</span><b style="color:var(--am)">${Math.max(1,Math.round(pv.time-G.t))}s short of your best</b></div>`;
 const nx=RES.filter(x=>!SV.unl[x.id]).sort((a,b)=>a.c-b.c)[0];
 if(nx){const left=nx.c-SV.rp;hk+=`<div class="rs"><span>Next unlock: ${nx.n}</span><b style="color:var(--vi)">${left<=0?'READY TO BUY':left+' RP to go'}</b></div><div style="height:6px;background:rgba(255,255,255,.12);margin:-2px 0 8px"><i style="display:block;height:100%;width:${Math.min(100,Math.round(SV.rp/nx.c*100))}%;background:var(--vi)"></i></div>`}
 if(r.dl)hk=`<div class="sec">DAILY SORTIE ${dayLbl(r.dl.day)}</div><div class="rs"><span>Today's best score</span><b>${fmt(r.dl.best)}${r.dl.nb?' <span class="new">NEW</span>':''}</b><span>Daily streak</span><b>${r.dl.streak} day${r.dl.streak>1?'s':''}</b><span>Attempts today</span><b>${r.dl.plays}</b></div>`+hk;
 h+=hk+'<button class="btn p" id="rShare" style="width:100%;margin:6px 0">SHARE RESULT</button>';
 $('rBody').innerHTML=h;show('result',1);sfx('bad');
}
const dayLbl=d=>{const s=String(d);return s.slice(6)+'/'+s.slice(4,6)};
$('rBody').addEventListener('click',e=>{
 if(!e.target.closest('#rShare'))return;
 const t='SKYFALL DEFENSE'+(G.daily?' · Daily '+dayLbl(dayNum()):'')+' | Survived '+tfmt(G.t)+' | Score '+fmt(G.score)+' | '+STAGES[G.res.stage-1]+' land | Can you beat it?';
 if(navigator.share)navigator.share({text:t}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast('Result copied')).catch(()=>toast(t));
 else toast(t);
});
/* ---------- daily sortie button on the home screen ---------- */
{
 const st=document.createElement('style');
 st.textContent='#bDaily{padding:11px;font-family:var(--d);font-weight:700;color:#ffe2b0;background:linear-gradient(100deg,#4a3410,#7a5a1c);border:0;display:flex;flex-direction:column;align-items:center;gap:2px;letter-spacing:3px;font-size:17px;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);box-shadow:inset 0 0 0 1px #ffb53d;transition:transform .1s}#bDaily small{font-size:11px;letter-spacing:1px;color:#ffcf8a;font-weight:400}#bDaily:active{transform:scale(.96)}';
 document.head.appendChild(st);
 const bd=document.createElement('button');bd.id='bDaily';$('bPlay').insertAdjacentElement('afterend',bd);
 window.dailyBtn=()=>{
  const D=SV.daily,td=dayNum(),yd=dayNum(new Date(Date.now()-864e5)),done=D&&D.last===td,stk=D&&(D.last===td||D.last===yd)?D.streak:0;
  bd.innerHTML='DAILY SORTIE '+dayLbl(td)+'<small>'+(done?'Today best '+fmt(D.best)+' · try again':'Same map for everyone, new each day')+(stk?' · streak '+stk+'d':'')+'</small>';
 };
 bd.addEventListener('click',()=>{audioInit();startRun(true)});
 dailyBtn();
}
const _gh=goHome;goHome=function(){_gh();dailyBtn()};
/* ---------- boot ---------- */
const pch=document.createElement('div');pch.id='pCh';pch.style.cssText='width:100%;max-width:360px';$('pause').insertBefore(pch,$('pause').querySelector('.menu'));
function setK(){const k=renderer.domElement.height/2/Math.tan(camera.fov*Math.PI/360);pMat.uniforms.uK.value=k;lampMat.uniforms.uK.value=k}
addEventListener('resize',setK);
const grain=document.createElement('div');grain.style.cssText="position:fixed;inset:0;pointer-events:none;opacity:.09;mix-blend-mode:overlay;background-image:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")";canvas.insertAdjacentElement('afterend',grain);
const _ap=applyQ;applyQ=function(){_ap();setK();grain.style.display=QL===0?'none':'block'};
abBtns();applyQ();
{const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 100%)';canvas.insertAdjacentElement('afterend',v)}
goHome();requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play'&&!G.paused){G.paused=true;$('pSnd').textContent='SOUND: '+(SV.snd?'ON':'OFF');renderChalMini();show('pause',1)}});
