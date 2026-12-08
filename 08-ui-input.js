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
 const p=G.place;if(!p)return;const w=ST[p.t].w,c=cellW(p.i,p.j),ok=occFree(p.i,p.j,w)&&!roadHit(c[0]+(w-1)*CELL/2,c[1]+(w-1)*CELL/2,w*CELL/2);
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
const TABS=['ATTACK','DEFENSE','SUPPORT','UPGRADE','LAND','CONVOY','TROOPS','STRIKE'];
function cardHTML(t,v,locked){
 const b=ST[t],r=v?VAR[v].r:0,cost=structCost(t,v);
 return`<button class="card${locked?' no':''}" data-a="${locked?'lock':'build'}" data-t="${t}" data-v="${v||''}" ${locked?'':`data-cost="${cost}"`} style="--rc:${RCOL[r]}">${ic(t)}<div style="min-height:26px">${v?VAR[v].n:b.n}</div>${locked?'<div class="c" style="color:var(--dim)">LOCKED</div>':`<div class="c">${cost}</div>`}<div class="r">${RAR[r].toUpperCase()}</div></button>`;
}
function renderBuild(){
 let h='<div class="tabs">'+TABS.map((n,i)=>`<button class="tab${G.tab===i?' on':''}" data-a="tab" data-i="${i}" style="font-size:10px;letter-spacing:.2px;padding:6px 1px">${n}</button>`).join('')+'</div>';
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
 }else if(G.tab===5){
  h+=`<div class="pn chamf" style="padding:6px 9px;font-size:13px;min-width:150px">Supply convoy<br><span style="color:var(--am)">Pays ${cvPay()}</span> per delivery<br>Hull ${cvHP()}${CVS.lv.g?' · Dmg '+cvDmg():''}<br><span style="color:var(--dim)">Delivered ${CVS.done} · Lost ${CVS.lost}</span></div><div class="cards">`;
  for(const k in CVU){const u=CVU[k],lv=CVS.lv[k];h+=`<button class="card" data-a="cvup" data-k="${k}" style="--rc:#ffb53d"><div style="min-height:26px">${u.n} L${lv}</div>${lv>=5?'<div class="c">MAX</div>':`<div class="c">${u.c[lv]}</div>`}<div style="font-size:10px;color:var(--dim);max-width:92px">${u.d}</div></button>`}
  h+='</div>';
 }else if(G.tab===7){
  h+=`<div class="pn chamf" style="padding:6px 9px;font-size:13px;min-width:150px">Strike Wing <b style="color:var(--am)">${G.wingCD>0?Math.ceil(G.wingCD)+'s':'READY'}</b><br><span style="color:var(--dim)">${WING_COST} credits per strike.<br>Hit a site to cut its waves.</span></div><div class="cards">`;
  for(const s of SITES){const st=s.dead?'DESTROYED '+Math.ceil(s.dead)+'s':s.sup>0?'SUPPRESSED '+Math.ceil(s.sup)+'s':'ACTIVE',ok=!s.dead&&G.wingCD<=0;h+=`<button class="card${ok?'':' no'}" data-a="wing" data-i="${s.i}" ${ok?`data-cost="${WING_COST}"`:''} style="--rc:#ff4d4d;min-width:104px"><div style="min-height:22px">SITE ${SITE_NAMES[s.i]} · LV${s.lvl}</div><div style="height:5px;background:#1a2236;margin:3px 0"><div style="height:5px;width:${Math.round(100*s.hp/s.maxhp)}%;background:${s.dead?'#4a5566':'#ff4d4d'}"></div></div><div style="font-size:10px;color:var(--dim)">${st}</div></button>`}
  if(!SITES.length)h+='<div style="color:var(--dim);padding:8px">Launch sites appear when the run starts.</div>';
  h+='</div>';
 }else if(G.tab===6){
  const l=G.tcl||0,ml=l>=TCAP_COST.length;
  h+=`<div class="pn chamf" style="padding:6px 9px;font-size:13px;min-width:150px">Troops <b style="color:var(--am)">${tUsed()}/${tCap()}</b><br><span style="color:var(--dim)">Repairers heal for free.<br>Missile teams shoot air.</span></div><div class="cards">`;
  for(const k in TR){const u=TR[k],ok=tUsed()+u.sz<=tCap();h+=`<button class="card${ok?'':' no'}" data-a="trn" data-k="${k}" ${ok?`data-cost="${u.cost}"`:''} style="--rc:#5dff9a">${ic(u.ic)}<div style="min-height:26px">${u.n}</div><div class="c">${u.cost}</div><div class="r">${u.sz} TROOP${u.sz>1?'S':''}</div></button>`}
  h+=`<button class="card" data-a="tcap" ${ml?'':`data-cost="${TCAP_COST[l]}"`} style="--rc:#ffb53d"><div style="min-height:26px">LIMIT +10</div><div class="c">${ml?'MAX':TCAP_COST[l]}</div><div style="font-size:10px;color:var(--dim)">${tCap()} → ${ml?tCap():tCap()+10}</div></button>`;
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
 <div class="row">${att&&s.t!=='snt'?`<button class="btn" data-a="pri">TARGET: ${pr}</button>`:att?`<button class="btn" data-a="pri">${pr.slice(0,4)}</button><button class="btn a" data-a="smode">MODE: AUTO → MANUAL</button>`:''}<button class="btn a" data-a="rep">REPAIR ${rc||''}</button>${isc?'':`<button class="btn p" data-a="up">${s.lvl>=5?'MAX':'UPGRADE '+upCost(s)}</button>`}</div>
 ${isc?'':`<div class="row"><button class="btn x" data-a="sell" style="padding:6px">SELL +${Math.round(structCost(s.t,s.v)*.6)}</button></div>`}</div>`;updHUD();
}
function refreshPanels(){
 if(G.mode!=='play')return;
 if(CAM.mode==='man'){$('bMode').innerHTML='EXIT<br>MANUAL';$('bottom').innerHTML='<div class="hint pn chamf">MANUAL: drag to aim, hold FIRE. The crosshair turns red when a target is locked.</div>';ghostOff();return}
 const sky=CAM.mode==='sky';
 $('bMode').innerHTML=sky?'BASE<br>MODE':'SKY<br>MODE';
 expandGroup.visible=!sky&&G.expand;
 if(sky){$('bottom').innerHTML=`<div class="hint pn chamf">${G.armed?'SKY STRIKE armed. Tap an enemy.':'Stick or WASD to walk. Drag to look around. Lights show enemies.'}</div>`;ghostOff();return}
 if(G.tdep){ghostOff();$('bottom').innerHTML=`<div id="sel" class="pn chamf"><h3><span>${TR[G.tdep.k].n}</span></h3><div style="color:var(--dim);font-size:13px">Tap free land to deploy.</div><div class="row"><button class="btn x" data-a="tcancel">CANCEL</button></div></div>`;return}
 G.tsel=(G.tsel||[]).filter(t=>TROOPS.indexOf(t)>=0);
 if(G.tsel.length){ghostOff();const S=G.tsel,t=S[0],one=S.length===1,nm=one?TR[t.k].n:S.length+' TROOPS',st=one?(t.k==='rep'?(t.state==='work'?'Repairing':t.state==='go'?'On the way':t.post?'Holding post':'Waiting for damage'):t.dest?'Moving':t.k==='msl'?(t.loaded?'Loaded, ready':'Reloading'):t.k==='mg'?(t.rel>0?'Reloading':'Firing line'):'Watching the sky'):'Selected together';$('bottom').innerHTML=`<div id="sel" class="pn chamf"><h3><span>${nm}</span><button data-a="tclose" style="color:var(--dim);font-size:18px;padding:0 6px">×</button></h3><div style="color:var(--dim);font-size:13px">${st}<br><span style="color:var(--am)">Tap land to stand there.</span></div><div class="row">${one?'<button class="btn a" data-a="tsame">SAME TYPE</button>':''}<button class="btn a" data-a="tall">ALL</button><button class="btn x" data-a="tdis">DISBAND +${S.reduce((a,t)=>a+Math.round(TR[t.k].cost*.6),0)}</button></div></div>`;return}
 G.tsel=[];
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
 if(G.tdep){
  if(trainTroop(G.tdep.k,g[0],g[1])){G.tdep=null;refreshPanels()}return;
 }
 const tt=troopAt(g[0],g[1]);if(tt&&!G.place){G.tsel=[tt];G.sel=null;refreshPanels();return}
 if(G.tsel&&G.tsel.length&&!G.place){orderMove(G.tsel,g[0],g[1]);refreshPanels();return}
 if(G.place){
  const w=ST[G.place.t].w,i=Math.floor(g[0]/CELL-(w-1)/2),j=Math.floor(g[1]/CELL-(w-1)/2);
  if(i===G.place.i&&j===G.place.j)doPlace();else{G.place.i=i;G.place.j=j;ghostMove();updHUD()}
  return;
 }
 const s=G.occ.get(Math.floor(g[0]/CELL)+','+Math.floor(g[1]/CELL));
 if(s){G.tsel=[];selectStruct(s)}else if(G.sel){G.sel=null;refreshPanels()}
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
/* ---------- manual launcher: take control of a Sentinel, camera drops to ground level looking up ---------- */
const _mv=new THREE.Vector3();
let manHeld=false,manKey=false,manCd=0,manLock=null,manHud=null;
{
 const st=document.createElement('style');
 st.textContent='#manHud{position:fixed;left:0;top:0;right:0;bottom:0;z-index:7;display:none;pointer-events:none}#manHud .xh{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border:2px solid rgba(255,255,255,.75);border-radius:50%;transition:transform .08s,border-color .08s}#manHud .xh:before,#manHud .xh:after{content:"";position:absolute;background:rgba(255,255,255,.85)}#manHud .xh:before{left:50%;top:-10px;width:2px;height:84px;margin-left:-1px}#manHud .xh:after{top:50%;left:-10px;height:2px;width:84px;margin-top:-1px}#manHud.lock .xh{border-color:#ff4d3a;transform:scale(.72)}#manHud.lock .xh:before,#manHud.lock .xh:after{background:#ff4d3a}#mFire{position:absolute;right:18px;bottom:calc(120px + env(safe-area-inset-bottom));width:104px;height:104px;border-radius:50%;pointer-events:auto;touch-action:none;font-family:var(--d);font-weight:700;letter-spacing:2px;font-size:18px;color:#fff;border:2px solid #ff9a5a;background:rgba(120,30,10,.6)}#mExit{position:absolute;left:14px;top:calc(124px + env(safe-area-inset-top));pointer-events:auto;padding:8px 14px;font-family:var(--d);font-weight:700;background:rgba(10,14,20,.75);color:#fff;border:1px solid #8a94a4}#mInfo{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);font-family:var(--d);font-size:12px;letter-spacing:2px;color:#ffd9a0;text-shadow:0 1px 3px #000;white-space:nowrap}';
 document.head.appendChild(st);
 manHud=document.createElement('div');manHud.id='manHud';manHud.innerHTML='<div class="xh"></div><button id="mExit">EXIT</button><div id="mInfo">MANUAL · DRAG TO AIM · HOLD FIRE</div><button id="mFire">FIRE</button>';document.body.appendChild(manHud);
 const f=manHud.querySelector('#mFire');
 f.addEventListener('pointerdown',e=>{e.stopPropagation();manHeld=true;try{f.setPointerCapture(e.pointerId)}catch(_){}});
 const up=()=>{manHeld=false};f.addEventListener('pointerup',up);f.addEventListener('pointercancel',up);
 manHud.querySelector('#mExit').addEventListener('click',()=>exitManual());
 addEventListener('keydown',e=>{if(!G.man)return;if(e.code==='Space'){manKey=true;e.preventDefault()}else if(e.key==='Escape'||e.key==='q')exitManual()});
 addEventListener('keyup',e=>{if(e.code==='Space')manKey=false});
}
function enterManual(s){
 if(!s||!s.alive||G.mode!=='play')return;
 G.man=s;s.mm=1;s.mesh.visible=false;s.tg=null;s.tgs=[];G.place=null;G.sel=null;
 let best=null,bd=1e9;for(const e of G.E){const d=(e.x-s.x)**2+(e.z-s.z)**2;if(d<bd){bd=d;best=e}}
 setCam('man');
 CAM.yaw=best?Math.atan2(-(best.x-s.x),-(best.z-s.z)):CAM.yaw;CAM.pitch=best?clamp(Math.atan2(best.y-s.y,Math.sqrt(bd)),.3,1.1):.7;
 manHud.style.display='block';manCd=.2;toast('MANUAL CONTROL');
}
function exitManual(silent){
 const s=G.man;if(s){s.mm=0;if(s.mesh)s.mesh.visible=true}
 G.man=null;manHeld=false;manKey=false;manLock=null;if(manHud)manHud.style.display='none';
 if(!silent&&G.mode==='play'){if(s&&s.alive)G.sel=s;setCam('base')}
}
window.manReset=()=>{G.man=null;manHeld=false;manKey=false;if(manHud)manHud.style.display='none'};
window.manUpd=dt=>{
 const s=G.man;if(!s)return;
 if(!s.alive||G.mode!=='play'){exitManual(true);return}
 manCd-=dt;camera.getWorldDirection(_mv);
 let best=null,ba=.2;
 for(const e of G.E){
  if(e.cloak&&!e.vis)continue;
  const dx=e.x-camera.position.x,dy=e.y-camera.position.y,dz=e.z-camera.position.z,d=Math.hypot(dx,dy,dz);
  if(d>s.st.rng+14||d<3)continue;
  const a=Math.acos(Math.min(1,(dx*_mv.x+dy*_mv.y+dz*_mv.z)/d));if(a<ba){ba=a;best=e}
 }
 manLock=best;manHud.classList.toggle('lock',!!best);
 const rdy=manCd<=0;manHud.querySelector('#mFire').style.opacity=rdy?1:.55;
 if((manHeld||manKey)&&rdy&&!G.paused){
  manCd=.55*(s.hp<s.maxhp*.3?1.5:1)/(1+s.bF);
  const sn=_mv,x=s.x+sn.x*.9,y=s.y+1.3+sn.y*.9,z=s.z+sn.z*.9,sp=best?22:30;
  shoot({kind:'mis',x,y,z,vx:sn.x*sp,vy:sn.y*sp,vz:sn.z*sp,sp,life:6,dmg:s.st.dmg*1.3,dt:'m',src:s,home:best,splash:3.4,col:0xff8a5a});
  puff(x,y,z,5,3,0xffaa77,.8,.3);puff(x,y-.3,z,4,2,0x888890,1.1,.7,-.5);sfx('mis');flashLight(x,y,z,0xffd9a0,1);G.shake=Math.max(G.shake,.05);CAM.pitch=Math.min(1.5,CAM.pitch+.012);
 }
};
/* top-down camera: pinch / wheel / buttons to zoom, two fingers or an empty-land drag to pan */
CAM.zoom=1;CAM.px=0;CAM.pz=0;
const zoomBy=f=>{CAM.zoom=clamp((CAM.zoom==null?1:CAM.zoom)*f,.28,1.5)};
{
 const st=document.createElement('style');
 st.textContent='#zm{position:fixed;left:12px;bottom:calc(172px + env(safe-area-inset-bottom));z-index:6;display:none;flex-direction:column;gap:6px}#zm button{width:42px;height:42px;border-radius:50%;background:rgba(10,14,20,.6);border:1px solid rgba(200,210,225,.45);color:#fff;font-family:var(--d);font-size:22px;font-weight:700;line-height:1;touch-action:manipulation}#zm button:active{transform:scale(.92)}';
 document.head.appendChild(st);
 const z=document.createElement('div');z.id='zm';z.innerHTML='<button data-z="in">+</button><button data-z="out">−</button><button data-z="rs" style="font-size:16px">⌖</button>';document.body.appendChild(z);
 z.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;sfx('ui');if(b.dataset.z==='in')zoomBy(.8);else if(b.dataset.z==='out')zoomBy(1.25);else{CAM.zoom=1;CAM.px=0;CAM.pz=0}});
 let sh=false;window.zoomVis=v=>{if(v===sh)return;sh=v;z.style.display=v?'flex':'none'};
 canvas.addEventListener('wheel',e=>{if(CAM.mode!=='base'||G.mode!=='play')return;e.preventDefault();zoomBy(Math.exp(e.deltaY*.0012))},{passive:false});
 addEventListener('keydown',e=>{if(CAM.mode!=='base'||G.mode!=='play')return;if(e.key==='=')zoomBy(.85);else if(e.key==='-')zoomBy(1.18);else if(e.key==='0'){CAM.zoom=1;CAM.px=0;CAM.pz=0}});
}
const panBy=(dx,dy)=>{const wpp=2*Math.tan(camera.fov*Math.PI/360)*(CAM.dd||40)/innerHeight;CAM.px-=dx*wpp;CAM.pz-=dy*wpp*1.15};
const ptrs=new Map();let dn=null;
canvas.addEventListener('pointerdown',e=>{
 audioInit();try{canvas.setPointerCapture(e.pointerId)}catch(_){}
 CAM.drag=true;CAM.yv=0;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});dn={x:e.clientX,y:e.clientY,t:performance.now(),m:0};
});
canvas.addEventListener('pointermove',e=>{
 const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
 const o=ptrs.size===2?[...ptrs.entries()].find(q=>q[0]!==e.pointerId):null;
 if(o&&CAM.mode==='base'&&G.mode==='play'){
  const q=o[1],d0=Math.hypot(p.x-q.x,p.y-q.y)||1,d1=Math.hypot(e.clientX-q.x,e.clientY-q.y)||1;
  zoomBy(d0/d1);panBy(dx/2,dy/2);if(dn)dn.m=999;p.x=e.clientX;p.y=e.clientY;return;
 }
 p.x=e.clientX;p.y=e.clientY;
 if(dn)dn.m+=Math.abs(dx)+Math.abs(dy);
 if(G.mode==='play'&&!G.paused){
  if(CAM.mode==='sky'||CAM.mode==='man'){CAM.yaw-=dx*.0055;CAM.yv=CAM.yv*.5-dx*.0055*30;CAM.pitch=clamp(CAM.pitch+dy*.004,-.12,1.52)}
  else if(G.place&&dn&&dn.m>10)setGhostFromPoint(e.clientX,e.clientY);
  else if(CAM.mode==='base'&&!G.place&&dn&&dn.m>10)panBy(dx,dy);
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
 if(a==='tab'){G.tdep=null;G.tsel=[];G.tab=+b.dataset.i;G.expand=G.tab===4;expandGroup.visible=G.expand&&CAM.mode==='base';renderBuild();return}
 if(a==='cvup'){buyCv(b.dataset.k);renderBuild();return}
 if(a==='wing'){launchWing(+b.dataset.i);renderBuild();return}
 if(a==='trn'){const k=b.dataset.k;if(k==='rep'){trainTroop('rep');renderBuild()}else{if(TR[k].cost>G.credits){sfx('bad');return}if(tUsed()+TR[k].sz>tCap()){toast('Troop limit reached.');sfx('bad');return}G.tdep={k};G.sel=null;G.place=null;refreshPanels()}return}
 if(a==='tcap'){buyTcap();renderBuild();return}
 if(a==='tcancel'){G.tdep=null;refreshPanels();return}
 if(a==='tdis'){for(const t of G.tsel.slice())disband(t);G.tsel=[];refreshPanels();return}
 if(a==='tclose'){G.tsel=[];refreshPanels();return}
 if(a==='tsame'){const k=G.tsel[0].k;G.tsel=TROOPS.filter(t=>t.k===k);refreshPanels();return}
 if(a==='tall'){G.tsel=TROOPS.slice();refreshPanels();return}
 if(a==='lock'){toast('Locked. Unlock it in RESEARCH on the home screen.');return}
 if(a==='build'){G.tdep=null;G.tsel=[];G.place={t:b.dataset.t,v:b.dataset.v||null,i:0,j:0,ok:false};const f=findFree(-1,-1,ST[b.dataset.t].w);if(!f){G.place=null;toast('No free space. Expand your land.');return}
  G.place.i=f[0];G.place.j=f[1];G.sel=null;G.expand=false;refreshPanels();return}
 if(a==='cancel'){G.place=null;ghostOff();refreshPanels();return}
 if(a==='ok'){doPlace();return}
 if(a==='pick'){selectStruct(G.S[+b.dataset.id]);return}
 if(a==='close'){G.sel=null;refreshPanels();return}
 const s=G.sel;if(!s)return;
 if(a==='smode'){enterManual(G.sel);return}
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
$('bMode').addEventListener('click',()=>{if(G.mode!=='play')return;sfx('ui');if(CAM.mode==='man'){exitManual();return}setCam(CAM.mode==='sky'?'base':'sky')});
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
