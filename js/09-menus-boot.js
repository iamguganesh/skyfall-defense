'use strict';
/* ---------- home / menus / result ---------- */
let modalKind=null;
function homeStats(){$('hRP').textContent=SV.rp;$('hBest').textContent='BEST '+fmt(SV.rec.score)}
const li=(ic_,col,title,sub,btn)=>`<div class="li" style="--rc:${col}">${ic(ic_)}<div class="t"><b>${title}</b><span>${sub}</span></div>${btn||''}</div>`;
const buyBtn=(key,cost,have,label)=>have?`<div class="btn" style="opacity:.55">${label||'OWNED'}</div>`:`<button class="btn ${SV.rp>=cost?'p':''}" data-buy="${key}" ${SV.rp>=cost?'':'disabled'}>${cost} RP</button>`;
const MB={
 research(){
  let h=`<div class="rs"><span>Research Points</span><b style="color:var(--vi)">${SV.rp}</b></div><div class="sec">NEW INSTALLATIONS</div>`;
  for(const r of RES)h+=li(r.id,RCOL[0],r.n,ST[r.id].d,buyBtn('u:'+r.id,r.c,SV.unl[r.id],'UNLOCKED'));
  h+='<div class="sec">TECHNOLOGY</div>';
  for(const t of TECH){const l=tech(t.id),mx=l>=t.c.length;h+=li('atom',RCOL[2],t.n+' Lv '+l+'/'+t.c.length,t.d,mx?'<div class="btn" style="opacity:.55">MAX</div>':buyBtn('t:'+t.id,t.c[l],false))}
  h+='<div class="sec">GRID COLORS</div>';
  for(const c of COS){const own=SV.cosOwn[c.id],on=SV.cos===c.id;h+=li('gear','#'+c.col.toString(16).padStart(6,'0'),c.n,'Base edge glow',own?`<button class="btn ${on?'':'p'}" data-buy="c:${c.id}" ${on?'disabled':''}>${on?'EQUIPPED':'EQUIP'}</button>`:buyBtn('c:'+c.id,c.c,false))}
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
 rec(){
  const r=SV.rec,row=(a,b)=>`<span>${a}</span><b>${b}</b>`;
  return`<div class="rs">${row('Best survival time',tfmt(r.time))}${row('Highest score',fmt(r.score))}${row('Total enemies destroyed',fmt(r.kills))}${row('Highest land stage',STAGES[r.stage-1])}${row('Strongest enemy defeated',r.strong)}${row('Longest run without a loss',tfmt(r.streak))}${row('Runs played',SV.runs)}${row('Blueprints found',Object.keys(SV.bp).length+' / '+Object.keys(VAR).length)}</div>`;
 },
 set(){
  return`<div class="li"><div class="t"><b>Sound</b><span>Effects and alerts</span></div><button class="btn p" data-buy="s:snd">${SV.snd?'ON':'OFF'}</button></div>
  <div class="li"><div class="t"><b>Graphics</b><span>Lower is smoother on older phones</span></div><button class="btn p" data-buy="s:q">${['LOW','MEDIUM','HIGH'][QL]}</button></div>
  <div class="li"><div class="t"><b>Reset progress</b><span>Erases research, blueprints and records</span></div><button class="btn x" data-buy="s:reset">RESET</button></div>`;
 }
};
function openModal(k){
 modalKind=k;const body=$('mbody'),sc=body.scrollTop;
 $('mT').textContent={research:'RESEARCH',blue:'BLUEPRINTS',chal:'CHALLENGES',rec:'RECORDS',set:'SETTINGS'}[k];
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
  else if(id==='q'){QL=(QL+1)%3;SV.q=QL;applyQ()}
  else if(id==='reset'){if(!resetArm){resetArm=1;b.textContent='TAP AGAIN';setTimeout(()=>resetArm=0,3000);return}SV=defSave();resetArm=0;newRun(true);toast('Progress reset')}
 }
 save();homeStats();openModal(modalKind);
});
$('mX').addEventListener('click',()=>{sfx('ui');show('modal',0);homeStats()});
document.querySelectorAll('.mb[data-m]').forEach(b=>b.addEventListener('click',()=>{audioInit();sfx('ui');openModal(b.dataset.m)}));
$('bPlay').addEventListener('click',()=>startRun());
$('rAgain').addEventListener('click',()=>startRun());
$('rHome').addEventListener('click',()=>goHome());
function showResult(){
 const r=G.res,R=SV.rec,nw=r.nw,tag=k=>nw[k]?' <span class="new">NEW BEST</span>':'';
 $('rScore').textContent=fmt(G.score);
 const row=(a,b)=>`<span>${a}</span><b>${b}</b>`;
 let h=`<div class="rs">${row('Survival time',tfmt(G.t)+tag('time'))}${row('Enemies destroyed',fmt(G.kills))}${row('Land stage',STAGES[r.stage-1]+tag('stage'))}${row('Strongest enemy',G.strong.n+tag('strong'))}${row('Longest run without a loss',tfmt(G.bestStreak)+tag('streak'))}</div>`;
 h+=`<div class="rs">${row('Research Points earned','<span style="color:var(--vi)">+'+(r.rp+G.rpGain)+'</span>')}${row('Total Research Points',SV.rp)}</div>`;
 h+=`<div class="rs">${row('Final score'+(nw.score?'':' vs best'),nw.score?'<span class="new">NEW BEST</span>':fmt(G.score)+' / '+fmt(R.score))}${row('Best survival',tfmt(R.time))}</div>`;
 if(G.newBP.length)h+='<div class="sec">NEW BLUEPRINTS</div>'+G.newBP.map(k=>`<div class="li" style="--rc:${RCOL[VAR[k].r]}">${ic(VAR[k].b)}<div class="t"><b>${VAR[k].n}</b><span>${RAR[VAR[k].r]} · ${VAR[k].d}</span></div></div>`).join('');
 $('rBody').innerHTML=h;show('result',1);sfx('bad');
}
/* ---------- boot ---------- */
const pch=document.createElement('div');pch.id='pCh';pch.style.cssText='width:100%;max-width:360px';$('pause').insertBefore(pch,$('pause').querySelector('.menu'));
function setK(){pMat.uniforms.uK.value=renderer.domElement.height/2/Math.tan(camera.fov*Math.PI/360)}
addEventListener('resize',setK);
const _ap=applyQ;applyQ=function(){_ap();setK()};
abBtns();applyQ();goHome();requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play'&&!G.paused){G.paused=true;$('pSnd').textContent='SOUND: '+(SV.snd?'ON':'OFF');renderChalMini();show('pause',1)}});
