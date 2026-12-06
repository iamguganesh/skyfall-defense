'use strict';
/* ---------- UI helpers ---------- */
const show=(id,on)=>$(id).classList.toggle('on',!!on);
function toast(t){const d=document.createElement('div');d.className='toast chamf';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}
function note(t,c){
 if(G.demo)return;
 const n=$('notes'),d=document.createElement('div');d.className='note '+(c||'');d.textContent=t;n.appendChild(d);
 while(n.children.length>3)n.removeChild(n.firstChild);setTimeout(()=>d.remove(),6000);
}
let flT=0;
function flashScreen(){const n=performance.now();if(n-flT<300)return;flT=n;const f=$('flash');if(!f)return;f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
const rcol=s=>s.v?RCOL[VAR[s.v].r]:RCOL[0];
const sname=s=>s.v?VAR[s.v].n:ST[s.t].n;
/* ---------- placement ghost + selection rings ---------- */
const ghost=new THREE.Group(),gMat=new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.5,depthWrite:false});
const gFoot=new THREE.Mesh(new THREE.BoxGeometry(1,.08,1),new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.45,depthWrite:false}));
const gRange=new THREE.Mesh(new THREE.RingGeometry(.97,1,48),new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));gRange.rotation.x=-Math.PI/2;gRange.position.y=.06;
let gModel=null;ghost.add(gFoot);ghost.add(gRange);ghost.visible=false;scene.add(ghost);
const selRing=new THREE.Mesh(new THREE.RingGeometry(.9,1.05,6),new THREE.MeshBasicMaterial({color:0xffb53d,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));selRing.rotation.x=-Math.PI/2;selRing.position.y=.08;selRing.visible=false;scene.add(selRing);
const selRange=new THREE.Mesh(new THREE.RingGeometry(.985,1,56),new THREE.MeshBasicMaterial({color:0xffb53d,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));selRange.rotation.x=-Math.PI/2;selRange.position.y=.07;selRange.visible=false;scene.add(selRange);
function ghostOff(){ghost.visible=false}
function ghostBuild(){
 if(gModel){ghost.remove(gModel);gModel=null}
 const p=G.place;if(!p)return;const M=getModel(p.t);gModel=new THREE.Group();
 if(M.base.lit)gModel.add(new THREE.Mesh(M.base.lit,gMat));if(M.base.glow)gModel.add(new THREE.Mesh(M.base.glow,gMat));
 if(M.head){for(const k of['lit','glow'])if(M.head[k]){const m=new THREE.Mesh(M.head[k],gMat);m.position.y=M.hy;gModel.add(m)}}
 ghost.add(gModel);
 const w=ST[p.t].w;gFoot.scale.set(w*CELL*.96,1,w*CELL*.96);
 const r=ST[p.t].rng;gRange.visible=r>0&&ST[p.t].cat!==2||p.t==='rad'||p.t==='boo';
 if(gRange.visible){const rr=r*(p.t==='shd'?1:1)*(1+.04*tech('targ'));gRange.scale.set(rr,rr,1)}
}
function ghostMove(){
 const p=G.place;if(!p)return;const w=ST[p.t].w,c=cellW(p.i,p.j),ok=occFree(p.i,p.j,w);
 ghost.position.set(c[0]+(w-1)*CELL/2,padInfo(p.i,p.j,w).hi,c[1]+(w-1)*CELL/2);ghost.visible=CAM.mode==='base';
 const col=ok?0x5dff9a:0xff4d6a;gMat.color.setHex(col);gFoot.material.color.setHex(col);gRange.material.color.setHex(col);p.ok=ok;
}
function findFree(i,j,w){
 for(let r=0;r<12;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(occFree(i+a,j+b,w))return[i+a,j+b]}
 return null;
}
function updSel(){
 const s=G.sel;
 if(!s||!s.alive||CAM.mode!=='base'){selRing.visible=false;selRange.visible=false;return}
 selRing.visible=true;selRing.position.set(s.x,s.y+.08,s.z);selRing.scale.setScalar(s.w*CELL*.62);selRing.rotation.z+=.02;
 const r=ST[s.t].cat===2&&s.t!=='rad'&&s.t!=='boo'?0:(s.st?s.st.rng:0);
 selRange.visible=r>0;if(r>0){selRange.position.set(s.x,s.y+.07,s.z);selRange.scale.setScalar(r)}
}
/* ---------- HUD ---------- */
function abBtns(){
 const L=[['dome','DOME','dome'],['emp','EMP','emp'],['strike','STRIKE','strike'],['fix','REPAIR','fix']];
 $('ability').innerHTML=L.map(a=>`<button class="ab" data-ab="${a[0]}">${ic(a[2])}${a[1]}<span class="cd" id="cd_${a[0]}"></span></button>`).join('');
}
function updHUD(force){
 $('hT').textContent=tfmt(G.t);
 const hs=$('hS'),sv=Math.floor(G.score);if(hs._v!==sv){hs.textContent=fmt(sv);if(hs._v!==undefined){hs.classList.remove('bump');void hs.offsetWidth;hs.classList.add('bump')}hs._v=sv}$('hC').textContent=fmt(G.credits);
 const pw=$('hP');pw.textContent=Math.round(G.use)+'/'+Math.round(G.gen);pw.style.color=G.use>G.gen?'var(--rd)':'';
 $('hL').textContent=STAGES[stageOf(G.secs.size)-1];
 const cc=G.cc;if(cc){const f=clamp(cc.hp/cc.maxhp,0,1);$('hCC').textContent=Math.ceil(cc.hp)+' / '+Math.ceil(cc.maxhp);const b=$('hCCb');b.style.width=f*100+'%';b.style.background=f>.6?'var(--gn)':f>.3?'var(--am)':'var(--rd)'}
 for(const k in G.ab){const el=$('cd_'+k),btn=el&&el.parentNode;if(!el)continue;const v=G.ab[k];if(btn._cd>0&&v<=0){btn.classList.remove('rdy');void btn.offsetWidth;btn.classList.add('rdy');sfx('blip')}btn._cd=v;el.textContent=v>0?Math.ceil(v):'';btn.classList.toggle('cool',v>0);btn.classList.toggle('arm',k==='strike'&&G.armed)}
 document.querySelectorAll('#bottom [data-cost]').forEach(c=>c.classList.toggle('no',+c.dataset.cost>G.credits));
 const ub=document.querySelector('#bottom [data-a="up"]');if(ub&&G.sel)ub.disabled=G.sel.lvl>=5||upCost(G.sel)>G.credits;
 const rb=document.querySelector('#bottom [data-a="rep"]');if(rb&&G.sel){const c=repCost(G.sel);rb.disabled=c<=0||c>G.credits}
 const bb=document.querySelector('#bottom [data-a="ok"]');if(bb&&G.place)bb.disabled=!G.place.ok||structCost(G.place.t,G.place.v)>G.credits;
 updSel();
 if(G.sel&&G.sel.alive){const f=document.getElementById('selHP');if(f){f.style.width=clamp(G.sel.hp/G.sel.maxhp,0,1)*100+'%';document.getElementById('selHPt').textContent=Math.ceil(G.sel.hp)+'/'+Math.ceil(G.sel.maxhp)}}
}
function renderChalMini(){
 const el=document.getElementById('pCh');if(!el)return;
 el.innerHTML='<div class="sec">ACTIVE CHALLENGES</div>'+G.ch.map(id=>{const c=CH.find(x=>x.id===id),p=Math.min(c.g,Math.floor(G.chP[c.k]||0)),d=G.chDone[id];return`<div class="li" style="margin-bottom:4px;padding:6px 10px"><div class="t"><b class="${d?'done':''}">${c.n}${d?' ✓':''}</b><span>${c.d} (${p}/${c.g})</span></div></div>`}).join('');
}
/* ---------- bottom panel ---------- */
const TABS=['ATTACK','DEFENSE','SUPPORT','UPGRADE','LAND'];
function cardHTML(t,v,locked){
 const b=ST[t],r=v?VAR[v].r:0,cost=structCost(t,v);
 return`<button class="card${locked?' no':''}" data-a="${locked?'lock':'build'}" data-t="${t}" data-v="${v||''}" ${locked?'':`data-cost="${cost}"`} style="--rc:${RCOL[r]}">${ic(t)}<div style="min-height:26px">${v?VAR[v].n:b.n}</div>${locked?'<div class="c" style="color:var(--dim)">LOCKED</div>':`<div class="c">${cost}</div>`}<div class="r">${RAR[r].toUpperCase()}</div></button>`;
}
function renderBuild(){
 let h='<div class="tabs">'+TABS.map((n,i)=>`<button class="tab${G.tab===i?' on':''}" data-a="tab" data-i="${i}">${n}</button>`).join('')+'</div>';
 if(G.tab<3){
  h+='<div class="cards">';
  for(const t of Object.keys(ST))if(ST[t].cat===G.tab){
   h+=cardHTML(t,null,!SV.unl[t]);
   for(const v in VAR)if(VAR[v].b===t&&SV.bp[v])h+=cardHTML(t,v,false);
  }
  h+='</div>';
 }else if(G.tab===3){
  h+='<div class="cards">';
  const L=G.S.filter(s=>s.t!=='cc').sort((a,b)=>a.t<b.t?-1:1);
  if(!L.length)h+='<div class="hint pn chamf" style="width:100%">Build something first.</div>';
  for(const s of L)h+=`<button class="card" data-a="pick" data-id="${G.S.indexOf(s)}" style="--rc:${rcol(s)}">${ic(s.t)}<div style="min-height:26px">${sname(s)}</div><div class="c">${s.lvl>=5?'MAX':upCost(s)}</div><div class="r">LV ${s.lvl}</div></button>`;
  h+='</div>';
 }else{
  const full=G.secs.size>=16,c=expandCost();
  h+=`<div class="pn chamf" style="padding:8px 10px;font-size:14px">${full?'Land is at maximum size.':`Tap a green tile on the map to expand there.<br><span style="color:var(--am)">Cost ${c}</span> · Next stage at ${[3,5,8,12].find(n=>n>G.secs.size)||'-'} sections`}</div>`;
 }
 $('bottom').innerHTML=h;updHUD();
}
function renderPlace(){
 const p=G.place,c=structCost(p.t,p.v),b=ST[p.t];
 $('bottom').innerHTML=`<div id="sel" class="pn chamf"><h3><span>${p.v?VAR[p.v].n:b.n}</span><span style="color:var(--am)">${c}</span></h3><div style="color:var(--dim);font-size:13px">${p.v?VAR[p.v].d:b.d}<br>Drag or tap the land to move. Green means valid.</div><div class="row"><button class="btn x" data-a="cancel">CANCEL</button><button class="btn p" data-a="ok">BUILD</button></div></div>`;updHUD();
}
function renderSel(){
 const s=G.sel;if(!s||!s.alive){G.sel=null;return renderBuild()}
 const b=ST[s.t],st=s.st||stats(s),att=b.dmg>0;
 const g=att?[['DAMAGE',Math.round(st.dmg)],['RANGE',st.rng.toFixed(0)],['RATE',(st.rate*(1+s.bF)*G.pf).toFixed(1)+'/s']]:
  s.t==='shd'?[['SHIELD',Math.round(s.sh)+'/'+s.shMax],['RADIUS',s.R.toFixed(1)],['LEVEL',s.lvl]]:
  s.t==='rpt'?[['REPAIR TIME',repTime(s).toFixed(1)+'s'],['RANGE',st.rng.toFixed(0)],['STATUS',s.emp>0?'EMP':s.rj?'WORKING':'READY']]:
  s.t==='rep'?[['HEAL',(4+2*s.lvl)+'/s'],['RANGE',st.rng.toFixed(0)],['LEVEL',s.lvl]]:
  s.t==='pow'?[['OUTPUT','+'+Math.round(8*(1+.25*(s.lvl-1))*(s.v&&VAR[s.v].powm||1))],['POWER',Math.round(G.use)+'/'+Math.round(G.gen)],['LEVEL',s.lvl]]:
  s.t==='col'?[['INCOME',(1.2*(1+.3*(s.lvl-1))*(s.v&&VAR[s.v].colm||1)).toFixed(1)+'/s'],['LEVEL',s.lvl],['HEALTH',Math.round(s.maxhp)]]:
  s.t==='rad'?[['DETECT',st.rng.toFixed(0)],['LEVEL',s.lvl],['HEALTH',Math.round(s.maxhp)]]:
  s.t==='boo'?[['RANGE+',Math.round((.12+.03*(s.lvl-1))*100)+'%'],['RATE+',Math.round((.08+.03*(s.lvl-1))*100)+'%'],['LEVEL',s.lvl]]:
  [['HEALTH',Math.round(s.maxhp)],['LEVEL',s.lvl],['TYPE',b.cat===1?'Defense':'Core']];
 const pr=['NEAREST','STRONGEST','FASTEST'][s.pri];
 const rc=repCost(s),isc=s.t==='cc';
 $('bottom').innerHTML=`<div id="sel" class="pn chamf"><h3><span style="color:${rcol(s)}">${sname(s)} <small style="color:var(--dim)">${s.v?RAR[VAR[s.v].r].toUpperCase():''}</small></span><button data-a="close" style="color:var(--dim);font-size:18px;padding:0 4px">✕</button></h3>
 <div class="bar" style="height:11px;margin-top:5px"><i id="selHP" style="width:${s.hp/s.maxhp*100}%"></i></div><div style="font-size:12px;color:var(--dim);margin-top:2px">HEALTH <span id="selHPt">${Math.ceil(s.hp)}/${Math.ceil(s.maxhp)}</span> · LV ${s.lvl} ${TIERN[s.lvl]}${s.lvl>=5?' MAX':''}</div>
 <div class="g">${g.map(x=>`<div>${x[0]}<b>${x[1]}</b></div>`).join('')}</div>
 <div class="row">${att?`<button class="btn" data-a="pri">TARGET: ${pr}</button>`:''}<button class="btn a" data-a="rep">REPAIR ${rc||''}</button>${isc?'':`<button class="btn p" data-a="up">${s.lvl>=5?'MAX':'UPGRADE '+upCost(s)}</button>`}</div>
 ${isc?'':`<div class="row"><button class="btn x" data-a="sell" style="padding:6px">SELL +${Math.round(structCost(s.t,s.v)*.6)}</button></div>`}</div>`;updHUD();
}
function refreshPanels(){
 if(G.mode!=='play')return;
 const sky=CAM.mode==='sky';
 $('bMode').innerHTML=sky?'BASE<br>MODE':'SKY<br>MODE';
 expandGroup.visible=!sky&&G.expand;
 if(sky){$('bottom').innerHTML=`<div class="hint pn chamf">${G.armed?'SKY STRIKE armed. Tap an enemy.':'Stick or WASD to walk. Drag to look around. Lights show enemies.'}</div>`;ghostOff();return}
 if(G.place){ghostBuild();ghostMove();renderPlace()}else if(G.sel)renderSel();else{ghostOff();renderBuild()}
}
/* ---------- actions ---------- */
function doPlace(){
 const p=G.place;if(!p||!p.ok)return;const c=structCost(p.t,p.v);
 if(c>G.credits){toast('Not enough credits');sfx('bad');return}
 G.credits-=c;const ns=addStruct(p.t,p.v,p.i,p.j,1);if(ns.y>.4&&ST[ns.t].dmg>0)note('High ground: range +'+Math.round(Math.min(.18,ns.y*.05)*100)+'%','g');sfx('good');slowTick();
 const f=findFree(p.i,p.j,ST[p.t].w);
 if(f&&structCost(p.t,p.v)<=G.credits){p.i=f[0];p.j=f[1];ghostMove();updHUD()}else{G.place=null;ghostOff();refreshPanels()}
}
function selectStruct(s){G.sel=s;G.place=null;ghostOff();refreshPanels()}
function buyExpand(sx,sz){
 const c=expandCost();if(c>G.credits){toast('Need '+c+' credits to expand');sfx('bad');return}
 G.credits-=c;const before=stageOf(G.secs.size);addSection(sx,sz);rebuildExpand();note('Unlocked: '+KINDN[landKind(sx,sz)],'g');radio('land',{k:KINDN[landKind(sx,sz)]});
 const st=stageOf(G.secs.size);if(st>before){toast('LAND STAGE: '+STAGES[st-1].toUpperCase());addScore(150*st);sfx('good')}
 refreshPanels();
}
function useAbility(id){
 if(G.mode!=='play')return;
 if(G.ab[id]>0){sfx('bad');return}
 if(id==='dome'){G.dome=6;G.ab.dome=70;note('Energy dome online','g');sfx('good')}
 else if(id==='emp'){
  G.ab.emp=45;let n=0;for(const e of G.E)if(Math.hypot(e.x-G.cc.x,e.z-G.cc.z)<60){e.stun=e.k==='bos'?2:4;n++;puff(e.x,e.y,e.z,10,5,0x8aa8ff,.8,.5)}
  for(let i=0;i<40;i++){const a=i/40*TAU;puff(G.cc.x+Math.sin(a)*3,1.5,G.cc.z+Math.cos(a)*3,1,14,0x8aa8ff,1.2,.8)}
  note('EMP pulse: '+n+' enemies disabled','g');sfx('zap');
 }
 else if(id==='strike'){G.armed=!G.armed;toast(G.armed?'SKY STRIKE: tap an enemy':'Strike cancelled');refreshPanels();return}
 else if(id==='fix'){
  G.ab.fix=Math.round(40*(1-.08*tech('fix')));G.noRep=0;
  for(const s of G.S){s.hp=Math.min(s.maxhp,s.hp+s.maxhp*(s.t==='cc'?.2:.35));puff(s.x,s.y+1,s.z,6,3,GN,.6,.6,0,2)}
  note('Emergency repair complete','g');sfx('good');radio('fix_all',null,2);
 }
 updHUD();
}
function strikeAt(e){
 G.armed=false;G.ab.strike=25;
 beam(e.x,e.y+70,e.z,e.x,e.y,e.z,0xffe9a0,1.2,.35);beam(e.x,e.y+70,e.z,e.x,e.y,e.z,0xffffff,.4,.35);
 blast(e.x,e.y,e.z,4.5,250,'e',null);if(e.alive)hitEnemy(e,250,'e',null);
 sfx('bigboom');refreshPanels();updHUD();
}
function enemyAt(cx,cy){
 let best=null,bd=75*75;
 for(const e of G.E){_v.set(e.x,e.y,e.z).project(camera);if(_v.z>1)continue;const sx=(_v.x+1)/2*innerWidth,sy=(1-_v.y)/2*innerHeight,d=(sx-cx)**2+(sy-cy)**2;if(d<bd){bd=d;best=e}}
 return best;
}
/* ---------- input ---------- */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function groundAt(cx,cy){ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const o=ray.ray.origin,d=ray.ray.direction;if(d.y>=-1e-4)return null;let t=-o.y/d.y,x=o.x+d.x*t,z=o.z+d.z*t;for(let k=0;k<4;k++){t=(terrH(x,z)-o.y)/d.y;x=o.x+d.x*t;z=o.z+d.z*t}return[x,z]}
function setGhostFromPoint(cx,cy){
 const g=groundAt(cx,cy);if(!g||!G.place)return;const w=ST[G.place.t].w;
 G.place.i=Math.floor(g[0]/CELL-(w-1)/2);G.place.j=Math.floor(g[1]/CELL-(w-1)/2);ghostMove();updHUD();
}
function onTap(cx,cy){
 if(G.mode!=='play'||G.paused)return;
 if(G.armed){const e=enemyAt(cx,cy);if(e)strikeAt(e);else toast('No enemy there');return}
 if(CAM.mode!=='base')return;
 if(G.expand){
  ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);
  const h=ray.intersectObjects(expandGroup.children,false)[0];if(h){buyExpand(h.object.userData.sec[0],h.object.userData.sec[1]);return}
 }
 const g=groundAt(cx,cy);if(!g)return;
 if(G.place){
  const w=ST[G.place.t].w,i=Math.floor(g[0]/CELL-(w-1)/2),j=Math.floor(g[1]/CELL-(w-1)/2);
  if(i===G.place.i&&j===G.place.j)doPlace();else{G.place.i=i;G.place.j=j;ghostMove();updHUD()}
  return;
 }
 const s=G.occ.get(Math.floor(g[0]/CELL)+','+Math.floor(g[1]/CELL));
 if(s)selectStruct(s);else if(G.sel){G.sel=null;refreshPanels()}
}
/* walking stick (touch) and WASD / arrows (keyboard) for the ground camera */
{
 const st=document.createElement('style');
 st.textContent='#joy{position:fixed;left:18px;bottom:calc(112px + env(safe-area-inset-bottom));width:116px;height:116px;border-radius:50%;background:rgba(10,14,20,.38);border:1px solid rgba(200,210,225,.35);touch-action:none;z-index:6;display:none}#joy i{position:absolute;left:36px;top:36px;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e8edf4,#7d8794);box-shadow:0 2px 8px #0008}';
 document.head.appendChild(st);
 const j=document.createElement('div'),k=document.createElement('i');j.id='joy';j.appendChild(k);document.body.appendChild(j);
 let pid=null,shown=false;
 const set=(x,y)=>{const r=58,m=Math.hypot(x,y),s=m>r?r/m:1;x*=s;y*=s;k.style.transform='translate('+x+'px,'+y+'px)';CAM.mx=Math.abs(x)>8?x/r:0;CAM.mz=Math.abs(y)>8?-y/r:0};
 const mv=e=>{const b=j.getBoundingClientRect();set(e.clientX-b.left-58,e.clientY-b.top-58)};
 j.addEventListener('pointerdown',e=>{e.stopPropagation();pid=e.pointerId;try{j.setPointerCapture(pid)}catch(_){}mv(e)});
 j.addEventListener('pointermove',e=>{if(e.pointerId===pid)mv(e)});
 const up=e=>{if(e.pointerId!==pid)return;pid=null;set(0,0);CAM.mx=CAM.mz=0};
 j.addEventListener('pointerup',up);j.addEventListener('pointercancel',up);
 window.joyVis=v=>{if(v===shown)return;shown=v;j.style.display=v?'block':'none';if(!v){set(0,0);CAM.mx=CAM.mz=0}};
 const kd={};
 const kk=e=>{const d=e.type==='keydown',c=e.key.toLowerCase();if('wasd'.includes(c)&&c.length===1){kd[c]=d;CAM.mz=(kd.w?1:0)-(kd.s?1:0);CAM.mx=(kd.d?1:0)-(kd.a?1:0)}};
 addEventListener('keydown',kk);addEventListener('keyup',kk);
}
const ptrs=new Map();let dn=null;
canvas.addEventListener('pointerdown',e=>{
 audioInit();try{canvas.setPointerCapture(e.pointerId)}catch(_){}
 CAM.drag=true;CAM.yv=0;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});dn={x:e.clientX,y:e.clientY,t:performance.now(),m:0};
});
canvas.addEventListener('pointermove',e=>{
 const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(dn)dn.m+=Math.abs(dx)+Math.abs(dy);
 if(G.mode==='play'&&!G.paused){
  if(CAM.mode==='sky'){CAM.yaw-=dx*.0055;CAM.yv=CAM.yv*.5-dx*.0055*30;CAM.pitch=clamp(CAM.pitch+dy*.004,-.12,1.52)}
  else if(G.place&&dn&&dn.m>10)setGhostFromPoint(e.clientX,e.clientY);
 }
});
const pend=e=>{
 ptrs.delete(e.pointerId);if(!ptrs.size)CAM.drag=false;
 if(dn&&e.type==='pointerup'&&dn.m<12&&performance.now()-dn.t<500)onTap(e.clientX,e.clientY);
 dn=null;
};
canvas.addEventListener('pointerup',pend);canvas.addEventListener('pointercancel',pend);
$('bottom').addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b||G.mode!=='play')return;sfx('ui');const a=b.dataset.a;
 if(a==='tab'){G.tab=+b.dataset.i;G.expand=G.tab===4;expandGroup.visible=G.expand&&CAM.mode==='base';renderBuild();return}
 if(a==='lock'){toast('Locked. Unlock it in RESEARCH on the home screen.');return}
 if(a==='build'){G.place={t:b.dataset.t,v:b.dataset.v||null,i:0,j:0,ok:false};const f=findFree(-1,-1,ST[b.dataset.t].w);if(!f){G.place=null;toast('No free space. Expand your land.');return}
  G.place.i=f[0];G.place.j=f[1];G.sel=null;G.expand=false;refreshPanels();return}
 if(a==='cancel'){G.place=null;ghostOff();refreshPanels();return}
 if(a==='ok'){doPlace();return}
 if(a==='pick'){selectStruct(G.S[+b.dataset.id]);return}
 if(a==='close'){G.sel=null;refreshPanels();return}
 const s=G.sel;if(!s)return;
 if(a==='pri'){s.pri=(s.pri+1)%3;renderSel()}
 else if(a==='up'){
  const c=upCost(s);if(s.lvl>=5||c>G.credits){sfx('bad');return}
  G.credits-=c;s.lvl++;const o=s.maxhp;s.st=stats(s);s.maxhp=s.st.hp;s.hp+=s.maxhp-o;
  if(s.t==='shd'){s.shMax=160+60*(s.lvl-1);s.sh=s.shMax;const nr=s.st.rng;s.dome.scale.multiplyScalar(nr/s.R);s.R=nr}
  applyUpg(s);ringFx(s.x,s.y+.3,s.z,s.w*2.8,0xffd98a,.6,1);flashLight(s.x,1.3,s.z,0xffe0a0,1.6);puff(s.x,s.y+1,s.z,22,6,0xffd9a0,.3,.8,10,3);puff(s.x,s.y+1,s.z,10,4,AM,.6,.6,0,2);sfx('good');slowTick();renderSel();
 }
 else if(a==='rep'){const c=repCost(s);if(c<=0||c>G.credits){sfx('bad');return}G.credits-=c;s.hp=s.maxhp;G.noRep=0;puff(s.x,s.y+1,s.z,10,3,GN,.6,.6,0,2);sfx('good');radio('fixed',{n:ST[s.t].n});renderSel()}
 else if(a==='sell'){G.credits+=Math.round(structCost(s.t,s.v)*.6);removeStruct(s,false);G.sel=null;puff(s.x,.5,s.z,12,3,AM,.5,.5);slowTick();refreshPanels()}
});
$('ability').addEventListener('click',e=>{const b=e.target.closest('[data-ab]');if(b){audioInit();useAbility(b.dataset.ab)}});
$('bMode').addEventListener('click',()=>{if(G.mode!=='play')return;sfx('ui');setCam(CAM.mode==='sky'?'base':'sky')});
$('bPause').addEventListener('click',()=>{if(G.mode!=='play')return;G.paused=true;$('pSnd').textContent='SOUND: '+(SV.snd?'ON':'OFF');renderChalMini();show('pause',1)});
$('bHelp').addEventListener('click',()=>{if(G.mode!=='play')return;G.paused=true;helpFromGame=true;openModal('how')});
$('pRes').addEventListener('click',()=>{G.paused=false;show('pause',0)});
$('pSnd').addEventListener('click',()=>{SV.snd=SV.snd?0:1;save();$('pSnd').textContent='SOUND: '+(SV.snd?'ON':'OFF')});
$('pQuit').addEventListener('click',()=>{G.paused=false;show('pause',0);endRun()});
addEventListener('keydown',e=>{
 if(G.mode!=='play')return;
 if(e.code==='Space'||e.key==='Tab'){e.preventDefault();setCam(CAM.mode==='sky'?'base':'sky')}
 else if(e.key==='Escape'){G.paused=!G.paused;show('pause',G.paused);renderChalMini()}
 else if(e.key>='1'&&e.key<='4')useAbility(['dome','emp','strike','fix'][+e.key-1]);
 else if(CAM.mode==='sky'&&e.key==='ArrowLeft')CAM.yaw+=.15;
 else if(CAM.mode==='sky'&&e.key==='ArrowRight')CAM.yaw-=.15;
 else if(CAM.mode==='sky'&&e.key==='ArrowUp')CAM.pitch=clamp(CAM.pitch+.08,-.12,1.52);
 else if(CAM.mode==='sky'&&e.key==='ArrowDown')CAM.pitch=clamp(CAM.pitch-.08,-.12,1.52);
});
