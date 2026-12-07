'use strict';
/* ---------- damage ---------- */
function dmgStruct(s,d,x,y,z){
 if(G.demo||!s.alive||G.mode!=='play')return;
 if(s.t==='cvy'){dmgConvoy(s,d,x,y,z);return}
 if(G.dome>0){puff(s.x,2,s.z,3,3,CY,.5,.3);return}
 for(const h of G.S){
  if(h.t!=='shd'||h.down)continue;
  const dx=h.x-s.x,dz=h.z-s.z;if(dx*dx+dz*dz>h.R*h.R)continue;
  if(h.gT>0){h.flash=1;return}
  h.sh-=d;h.flash=1;h.reg=3;if(h.sh<=0){h.sh=0;h.down=1;note('Shield overloaded','w');radio('shield_down',null,2)}return;
 }
 s.hp-=d;s.flash=.15;radioHurt(s);
 if(s.t==='cc'){G.shake=Math.max(G.shake,.2);flashScreen()}
 if(x!==undefined){puff(x,y,z,4,4,AM,.45,.3,6);puff(x,y,z,2,5,0xffd9a0,.16,.25,10);if(Math.random()<.4)debris(x,y,z,1,3,.06,1.5,0)}
 if(s.hp<=0){
  if(s.t==='cc'){s.hp=0;endRun();return}
  G.losses++;G.noLoss=0;addShake(s.x,s.z,.35);note(ST[s.t].n+' destroyed','d');radio('lost_struct',{n:ST[s.t].n},2);removeStruct(s,true);
 }
}
/* ---------- enemies ---------- */
const POOL={},ringGeo=new THREE.TorusGeometry(1,.06,4,6),shGeo=new THREE.IcosahedronGeometry(1,1);
const ringMats={k:new THREE.MeshBasicMaterial({color:0xff9a3d,fog:false}),m:new THREE.MeshBasicMaterial({color:0xc7d2e0,fog:false}),e:new THREE.MeshBasicMaterial({color:0xff4dd2,fog:false})};
const shMat=new THREE.MeshBasicMaterial({color:0x5dff9a,wireframe:true,transparent:true,opacity:.6,fog:false});
function getEnemy(k){
 const pl=POOL[k]||(POOL[k]=[]);let e=pl.pop();
 if(e)return e;
 const M=getEMod(k),g=new THREE.Group(),body=mkMesh({lit:M.body.lit,glow:M.body.glow},3);g.add(body);
 e={k,g,body,def:EN[k]};
 if(M.rot){const r=new THREE.Mesh(M.rot.lit,matLit);r.position.y=M.rotY;g.add(r);e.rot=r}
 e.ring=new THREE.Mesh(ringGeo,ringMats.k);e.ring.rotation.x=Math.PI/2;e.ring.scale.setScalar(EN[k].r*1.3);e.ring.visible=false;g.add(e.ring);
 e.sring=new THREE.Mesh(shGeo,shMat);e.sring.scale.setScalar(EN[k].r*1.25);e.sring.visible=false;g.add(e.sring);
 g.rotation.order='YXZ';scene.add(g);return e;
}
const hpScale=()=>G.demo?1:1+Math.min(G.t/700,.8);
function spawnEnemy(k,x,z,grp,o){
 o=o||{};const e=getEnemy(k),d=EN[k];
 e.alive=1;e.maxhp=d.hp*hpScale()*(o.hpm||1);e.hp=e.maxhp;e.x=x;e.z=z;e.y=rnd(d.alt[0],d.alt[1]);e.alt=e.y;
 e.yaw=Math.atan2(-x,-z);e.vx=e.vz=0;e.cd=rnd(.6,1.6);e.stun=0;e.slow=0;e.slowF=1;e.tgt=null;e.ph=0;e.tm=0;e.ang=rnd(0,TAU);e.dir=Math.random()<.5?1:-1;
 e.cloak=k==='ste';e.vis=!e.cloak;e.rev=0;e.shT=0;e.shCD=rnd(4,8);e.grp=grp||null;e.res=null;e.flash=0;e.bank=0;e.visitor=!!o.visitor;e.bombs=3;e.pt=4;e.pn=0;e.beam=0;e.burst=0;e.bt=0;e.lastS=null;e.lastDT='k';e.spin=0;e.suic=0;
 e.ring.visible=false;e.sring.visible=false;if(e.cone)e.cone.visible=true;
 if(!G.demo&&k!=='hel'){
  let best=null,bv=0;for(const t of['k','m','e'])if(G.adapt[t]>bv){bv=G.adapt[t];best=t}
  if(best&&Math.random()<.55){e.res={};e.res[best]=bv;e.ring.material=ringMats[best];e.ring.visible=true}
 }
 setCloak(e,e.cloak&&!e.vis);
 e.g.visible=true;e.g.position.set(x,e.y,z);e.g.rotation.set(0,e.yaw,0);
 G.E.push(e);return e;
}
function setCloak(e,on){
 const b=e.body.userData;if(b.lit)b.lit.material=on?matCloakL:matLit;if(b.glow)b.glow.material=on?matCloakG:matGlow;
}
function pickTarget(e){
 const S=G.S;if(!S.length)return null;const pf=e.def.pf;let c=null;
 if(e.k==='bos')return G.cc;
 if(CV&&CV.alive&&Math.random()<.45&&Math.hypot(CV.x-e.x,CV.z-e.z)<60)return CV;
 if(pf===1&&Math.random()<.7)return G.cc;
 if(pf===2){let bs=-1;for(const s of S){let n=0;for(const o of S)if(Math.abs(o.x-s.x)+Math.abs(o.z-s.z)<5)n++;n+=Math.random();if(n>bs){bs=n;c=s}}return c}
 if(pf===3){const r=S.filter(s=>s.t==='rad');if(r.length)return pick(r)}
  if(pf===5){const r=S.filter(s=>ST[s.t].dmg>0);if(r.length)return pick(r)}
 if(pf===4){const r=S.filter(s=>s.t==='pow'||s.t==='shd'||s.t==='rad'||s.t==='rep');if(r.length&&Math.random()<.75)return pick(r)}
 if(Math.random()<.18)return G.cc;
 return pick(S);
}
const wrapA=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
function steer(e,gx,gz,gy,turn,spd,dt){
 const df=wrapA(Math.atan2(gx-e.x,gz-e.z)-e.yaw),st=clamp(df,-turn*dt,turn*dt);
 e.yaw+=st;e.x+=Math.sin(e.yaw)*spd*dt;e.z+=Math.cos(e.yaw)*spd*dt;e.y+=(gy-e.y)*Math.min(1,dt*1.5);
 e.bank+=(clamp(-df,-.8,.8)*.7-e.bank)*Math.min(1,dt*4);
}
function glide(e,gx,gz,gy,spd,dt,lx,lz){
 const dx=gx-e.x,dz=gz-e.z,d=Math.hypot(dx,dz);
 if(d>.05){const m=Math.min(spd*dt,d);e.x+=dx/d*m;e.z+=dz/d*m}
 e.y+=(gy-e.y)*Math.min(1,dt*1.2);
 const df=wrapA(Math.atan2(lx-e.x,lz-e.z)-e.yaw);e.yaw+=clamp(df,-2.5*dt,2.5*dt);
 e.bank+=((d>1?.12:0)-e.bank)*Math.min(1,dt*3);
}
const eDmg=e=>e.def.dmg*(G.demo?1:1+Math.min(G.t/900,.5));
function eFire(e,t,mul,col,spd){
 if(!t)return;
 e.rev=1.2;
 const dx=t.x-e.x,dy=(t.y||0)+.7-e.y,dz=t.z-e.z,d=Math.hypot(dx,dy,dz)||1,sp=spd||26;
 shoot({kind:'bolt',team:1,x:e.x,y:e.y,z:e.z,vx:dx/d*sp,vy:dy/d*sp,vz:dz/d*sp,life:d/sp+.3,dmg:eDmg(e)*(mul||1),col:col||0xff6a4d,tgt:t});
 sfx('eshot');
}
function updEnemy(e,dt){
 const d=e.def,ox=e.x,oz=e.z;e.tm+=dt;
 if(e.flash>0)e.flash-=dt;
 if(e.rev>0)e.rev-=dt;
 if(e.shT>0)e.shT-=dt;
 const stunned=e.stun>0;
 if(stunned){e.stun-=dt;e.y+=Math.sin(e.tm*20)*.01}
 else{
  let sp=d.spd;if(e.slow>0){e.slow-=dt;sp*=e.slowF}
  if(!e.tgt||!e.tgt.alive)e.tgt=pickTarget(e);
  const T=e.tgt;
  if(T){
   const dx=T.x-e.x,dz=T.z-e.z,hd=Math.hypot(dx,dz);
   e.cd-=dt;
   switch(d.ai){
   case'orbit':{
    e.ang+=e.dir*.55*dt;const R=7+d.rng*.3;
    glide(e,T.x+Math.cos(e.ang)*R,T.z+Math.sin(e.ang)*R,e.alt,sp,dt,T.x,T.z);
    if(hd<d.rng+4&&e.cd<=0){eFire(e,T,1,0x8aa8ff,24);e.cd=1/d.rate}
    break;}
   case'strafe':{
    if(e.ph===0){
     steer(e,T.x,T.z,hd<30?lerpN(e.alt,5,1-hd/30):e.alt,2.6,sp,dt);
     const df=Math.abs(wrapA(Math.atan2(dx,dz)-e.yaw));
     if(hd<d.rng&&hd>6&&df<.4&&e.cd<=0){eFire(e,T,1,d.col===0x7a5cff?0xa67bff:0xff7a4d,34);e.cd=1/d.rate}
     if(hd<5){e.ph=1;e.tm=0;const a=e.yaw+rnd(.5,1.0)*(Math.random()<.5?-1:1);e.wx=e.x+Math.sin(a)*50;e.wz=e.z+Math.cos(a)*50}
    }else{
     steer(e,e.wx,e.wz,e.alt,2.2,sp,dt);
     if(Math.hypot(e.wx-e.x,e.wz-e.z)<8||e.tm>7){e.ph=0;if(Math.random()<.5)e.tgt=null}
    }
    break;}
   case'bomb':{
    if(e.ph===0){
     steer(e,T.x,T.z,e.alt,.7,sp,dt);
     if(hd<14&&e.cd<=0&&e.bombs>0){
      const t=Math.sqrt(2*e.y/22),n=pick(G.S.filter(s=>Math.abs(s.x-T.x)+Math.abs(s.z-T.z)<5)),B=n||T;
      shoot({kind:'bomb',team:1,x:e.x,y:e.y-.5,z:e.z,vx:(B.x-e.x)/t,vy:0,vz:(B.z-e.z)/t,grav:22,life:4,dmg:eDmg(e),splash:2.8,col:0xffb53d});
      e.bombs--;e.cd=.4;sfx('bomb');
      if(e.bombs<=0){e.ph=1;e.tm=0;e.wx=e.x+Math.sin(e.yaw)*45;e.wz=e.z+Math.cos(e.yaw)*45}
     }
    }else{
     steer(e,e.wx,e.wz,e.alt,.8,sp,dt);
     if(Math.hypot(e.wx-e.x,e.wz-e.z)<8||e.tm>9){e.ph=0;e.bombs=3;e.tgt=null}
    }
    break;}
   case'hover':{
    e.ang+=e.dir*.22*dt;const R=d.rng*.8;
    glide(e,T.x+Math.cos(e.ang)*R,T.z+Math.sin(e.ang)*R,e.alt,sp,dt,T.x,T.z);
    if(hd<d.rng+3&&e.cd<=0){eFire(e,T,1,0x40ffb0,22);setTimeout(()=>{if(e.alive&&e.tgt&&e.tgt.alive&&!e.stun)eFire(e,e.tgt,1,0x40ffb0,22)},140);e.cd=1/d.rate}
    e.shCD-=dt;if(e.shCD<=0){e.shT=2.2;e.shCD=9}
    e.spin+=dt*2;break;}
   case'kami':{
    steer(e,T.x,T.z,hd<24?lerpN(e.alt,(T.y||0)+1.1,1-hd/24):e.alt,3.4,sp,dt);
    if(hd<20)e.y+=((T.y||0)+1-e.y)*Math.min(1,dt*3.5);
    if(hd<2.4&&e.y<(T.y||0)+4.5)kamiBoom(e,T);
    else if(e.tm>16){e.tgt=null;e.tm=0}
    break;}
   case'disrupt':{
    e.ang+=e.dir*.3*dt;const R=d.rng*.55;
    glide(e,T.x+Math.cos(e.ang)*R,T.z+Math.sin(e.ang)*R,e.alt,sp,dt,T.x,T.z);
    e.spin+=dt*1.6;e.shCD-=dt;
    if(hd<d.rng+4&&e.shCD<=0){e.shCD=9;empPulse(e)}
    if(hd<d.rng+3&&e.cd<=0){eFire(e,T,1,0xff4dd2,22);e.cd=1/d.rate}
    break;}
   case'siege':{
    e.ang+=e.dir*.05*dt;const R=d.rng*.88;
    glide(e,T.x+Math.cos(e.ang)*R,T.z+Math.sin(e.ang)*R,e.alt,sp,dt,T.x,T.z);
    if(hd<d.rng+6&&e.cd<=0){
     const nb=G.S.filter(s=>Math.abs(s.x-T.x)+Math.abs(s.z-T.z)<6);
     lob(e,T,eDmg(e));lob(e,pick(nb)||T,eDmg(e));e.cd=1/d.rate;sfx('bomb');
    }
    break;}
   case'boss':{
    const C=G.cc;e.ang+=e.dir*.04*dt;const R=d.rng*.78;
    glide(e,C.x+Math.cos(e.ang)*R,C.z+Math.sin(e.ang)*R,e.alt,sp,dt,C.x,C.z);
    const fast=e.hp<e.maxhp*.5?.7:1;
    if(e.beam>0){
     e.beam-=dt;const live=e.beam<1.9;
     beam(e.x,e.y-1,e.z,C.x,1,C.z,live?0xff3d6a:0x884466,live?.7:.14,.06);
     if(live){e.bt-=dt;if(e.bt<=0){e.bt=.25;dmgStruct(C,15);for(const s of G.S)if(s!==C&&Math.random()<.3)dmgStruct(s,10)}}
    }else if(e.burst>0){
     e.bt-=dt;if(e.bt<=0){e.bt=.13;e.burst--;eFire(e,Math.random()<.4?C:pick(G.S),.8,0xff3d6a,26)}
    }else{
     e.pt-=dt;
     if(e.pt<=0){
      e.pt=5.5*fast;const p=e.pn++%4;
      if(p===0){e.burst=6;e.bt=0}
      else if(p===1){e.burst=10;e.bt=0}
      else if(p===2){note('Carrier launching scouts','w');for(let i=0;i<3;i++)spawnEnemy('hel',e.x+rnd(-4,4),e.z+rnd(-4,4),e.grp)}
      else{e.beam=3.2;e.bt=0;note('Carrier charging beam weapon!','d');sfx('alarm')}
     }
    }
    break;}
   }
  }
 }
 /* velocity estimate for target leading */
 if(dt>0){e.vx=(e.x-ox)/dt;e.vz=(e.z-oz)/dt}
 e.g.position.set(e.x,e.y+(d.ai==='hover'||d.ai==='orbit'||d.ai==='siege'?Math.sin(e.tm*2.2+e.ang*3)*.22:0),e.z);e.g.rotation.set(Math.sin(e.tm*1.7+e.ang)*.03,e.yaw,e.bank);
 if(e.rot)e.rot.rotation.y+=dt*24;
 if(d.ai==='hover'||d.ai==='disrupt')e.body.rotation.y=e.spin;
 e.sring.visible=e.shT>0;
 if(e.sring.visible)e.sring.rotation.y+=dt*3;
 if(e.ring.visible)e.ring.rotation.z+=dt*2;
 if(d.cr&&Math.random()<dt*1.2&&e.k!=='hel')puff(e.x-Math.sin(e.yaw)*d.r*.9,e.y,e.z-Math.cos(e.yaw)*d.r*.9,1,.6,d.col===0x7a5cff?VI:AM,.45,.35);
}
/* kamikaze drone: dives into a building and blows up (no reward if it gets there) */
function kamiBoom(e,T){
 e.suic=1;
 flashLight(e.x,e.y,e.z,0xffa050,1.6);puff(e.x,e.y,e.z,12,5,AM,.8,.5,2);puff(e.x,e.y,e.z,5,3,WH,1,.2);ringFx(e.x,e.y,e.z,5,0xffc46a,.35);sfx('boom');
 const D=eDmg(e);
 for(const s of G.S.slice()){const q=Math.hypot(s.x-e.x,s.z-e.z);if(q<2.6)dmgStruct(s,q<1.8?D:D*.5,s.x,s.y+1,s.z)}
 if(CV&&CV.alive&&Math.hypot(CV.x-e.x,CV.z-e.z)<2.6)dmgConvoy(CV,D,CV.x,CV.y+.8,CV.z);
 killEnemy(e);
}
/* siege airship: lobs artillery shells from far away */
function lob(e,B,dmg){
 const D=Math.hypot(B.x-e.x,B.z-e.z),t=Math.max(.9,D/20),g=22,vy=((B.y||0)+.5-e.y+.5*g*t*t)/t;
 shoot({kind:'bomb',team:1,x:e.x,y:e.y-1.5,z:e.z,vx:(B.x-e.x)/t,vy,vz:(B.z-e.z)/t,grav:g,life:t+.8,dmg,splash:3,col:0xffb53d});
 puff(e.x,e.y-1.5,e.z,3,2,0xffaa77,.9,.3);
}
/* disruptor: EMP pulse knocks nearby turrets offline for a few seconds */
function empPulse(e){
 let n=0;
 for(const s of G.S){if((ST[s.t].dmg>0||s.t==='rpt')&&Math.hypot(s.x-e.x,s.z-e.z)<14){s.emp=2.8;n++}}
 ringFx(e.x,e.y,e.z,28,0xff4dd2,.7);flashLight(e.x,e.y,e.z,0xff4dd2,2.2);
 if(n){note('EMP pulse: '+n+' defense'+(n>1?'s':'')+' offline for 3 s','w');sfx('alarm');radio('emp',null,2)}
}
const lerpN=(a,b,t)=>a+(b-a)*clamp(t,0,1);
function hitEnemy(e,dmg,dt,src,ab){
 if(!e.alive)return;
 let m=1;if(e.markT>G.t)m*=1.25;if(e.shT>0)m*=.12;if(e.res&&e.res[dt])m*=1-e.res[dt];
 e.hp-=dmg*m;e.flash=.1;G.dealt[dt]+=dmg;e.lastS=src?src.t:null;e.lastDT=dt;
 if(ab==='slow'){e.slow=1.6;e.slowF=.6}
 if(e.hp<=0)killEnemy(e);
}
function blast(x,y,z,r,dmg,dt,src,ab){
 flashLight(x,y,z,0xffb060,1.4+r*.3);puff(x,y,z,Math.round(10+r*4),r*3,AM,.9,.5,2);puff(x,y,z,6,r*1.5,WH,1.1,.25);sfx('boom');
 for(let i=G.E.length-1;i>=0;i--){
  const e=G.E[i],dx=e.x-x,dy=e.y-y,dz=e.z-z,dd=Math.sqrt(dx*dx+dy*dy+dz*dz)-e.def.r*.5;
  if(dd<r)hitEnemy(e,dmg*(1-clamp(dd/r,0,1)*.45),dt,src,ab);
 }
}
function addScore(n){G.score+=n}
function killEnemy(e){
 const d=e.def,i=G.E.indexOf(e);if(i<0)return;
 G.E.splice(i,1);e.alive=0;
 if(e.cone)e.cone.visible=false;if(e.pool)e.pool.visible=false;e.sring.visible=false;
 if(e.cloak&&!e.vis)setCloak(e,false);
 debris(e.x,e.y,e.z,d.r>2.5?14:5,6,d.r>2.5?.3:.14,2);fireball(e.x,e.y,e.z,d.r*2.6+1.2,.35);e.wt=e.wm=d.r>2.5?2.4:.8;e.wr=(Math.random()<.5?-1:1)*rnd(2,5);G.W.push(e);
 puff(e.x,e.y,e.z,8,5,AM,.9,.5,3);puff(e.x,e.y,e.z,d.r>2.5?24:9,d.r>2.5?14:9,0xffd9a0,.26,.9,14,3);ringFx(e.x,e.y,e.z,d.r*2.4,0xffc46a,.4);sfx(d.r>2.5?'bigboom':'boom');addShake(e.x,e.z,d.r>2.5?.5:.05);
 if(e.suic){e.suic=0;e.wt=e.wm=.05;if(e.grp)e.grp.alive--;return}
 if(G.demo)return;
 G.kills++;radioKill(e);addScore(d.sc*(e.visitor?2:1));
 const cr=Math.round(d.cr*(1+.05*tech('logi'))*(e.visitor?3:1));G.credits+=cr;G.earned+=cr;
 if(e.lastS==='gat')G.chP.gatK=(G.chP.gatK||0)+1;
 if(e.lastDT==='e')G.chP.engK=(G.chP.engK||0)+1;
 if(e.k==='ste')G.chP.steK=(G.chP.steK||0)+1;
 if(e.k==='bom'||e.k==='bos'||e.k==='zep')G.chP.heavy=1;
 if(e.maxhp>G.strong.hp){G.strong.hp=e.maxhp;G.strong.n=d.n}
 if(e.k==='bos'){G.boss=0;G.bossKills++;note('Colossal Carrier destroyed! +'+cr,'g');G.bossNext=G.t+270}
 const bpc=e.k==='bos'||e.visitor?1:e.k==='bom'||e.k==='spc'||e.k==='zep'||e.k==='dsr'?.12:e.k==='drn'?.004:.015;
 if(Math.random()<bpc)dropBlueprint();
 if(e.grp){e.grp.alive--;if(e.grp.alive<=0){const fl=G.losses===e.grp.loss,b=Math.round(e.grp.size*12*(fl?2:1));addScore(b);if(e.grp.size>=4)toast((fl?'Flawless defense +':'Wave cleared +')+b)}}
}
/* shot-down aircraft tumble and smoke for a moment, then blow up */
function updWrecks(dt){
 for(let i=G.W.length-1;i>=0;i--){
  const e=G.W[i];e.wt-=dt;
  e.y-=(9+(1-e.wt/e.wm)*14)*dt;e.x+=Math.sin(e.yaw)*e.def.spd*.35*dt;e.z+=Math.cos(e.yaw)*e.def.spd*.35*dt;
  e.bank+=e.wr*dt;e.yaw+=e.wr*.25*dt;
  e.g.position.set(e.x,e.y,e.z);e.g.rotation.set(0,e.yaw,e.bank);
  if(Math.random()<dt*40)puff(e.x,e.y,e.z,1,1,Math.random()<.5?0xff7a3a:0x777788,1.1,.7,-1);
  if(Math.random()<dt*(e.k==='bos'?9:3))debris(e.x,e.y,e.z,1,2,e.k==='bos'?.3:.12,0);
  if(e.k==='bos'&&Math.random()<dt*6){const px=e.x+rnd(-6,6),pz=e.z+rnd(-6,6);puff(px,e.y+rnd(-1,2),pz,12,6,AM,1.4,.9,2);ringFx(px,e.y,pz,5,0xffc46a,.5);sfx('boom')}
  if(e.wt<=0||e.y<=.4){wreckEnd(e);G.W.splice(i,1)}
 }
}
function wreckEnd(e){
 const d=e.def,big=d.r>2.5?3:d.r>1.5?1.6:1,y=Math.max(e.y,.5);flashLight(e.x,y,e.z,0xff9040,Math.min(4,1.2+big));
 puff(e.x,y,e.z,Math.round(14*big),6*big,AM,1,.8*big,3);puff(e.x,y,e.z,Math.round(8*big),4*big,0xff5533,1.3,1,1);puff(e.x,y,e.z,6,3,0x6a7a9a,1.6,1.5,-1);
 ringFx(e.x,y,e.z,d.r*3.2,0xff8a4a,.55);
 if(e.k==='bos')for(let k=0;k<6;k++)puff(e.x+rnd(-6,6),e.y+rnd(-2,2),e.z+rnd(-6,6),20,8,AM,1.4,1.2,2);
 sfx(d.r>2.5?'bigboom':'boom');addShake(e.x,e.z,big>2?.8:big>1?.14:.05);

 debris(e.x,y,e.z,Math.round(9*big),8*Math.min(big,2),.15*big,3);fireball(e.x,y,e.z,d.r*3.4+2,.6);fireball(e.x+rnd(-1,1)*big,y+.4,e.z+rnd(-1,1)*big,d.r*2.2+1.4,.75);smokeBall(e.x,y,e.z,d.r*2.4+1.5,2.8);if(big>2)for(let k=0;k<4;k++)setTimeout(()=>{fireball(e.x+rnd(-5,5),y+rnd(-1,2),e.z+rnd(-5,5),rnd(4,7),.7);sfx('boom')},k*140);
 if(hasCell(Math.floor(e.x/CELL),Math.floor(e.z/CELL))&&y<3){addScorch(e.x,e.z,1.2*big);addFire(e.x,gAt(e.x,e.z),e.z,2.5+big,big>2?2:1)}
 e.g.visible=false;(POOL[e.k]||(POOL[e.k]=[])).push(e);
}
function dropBlueprint(){
 const pool=Object.keys(VAR).filter(k=>!SV.bp[k]);if(!pool.length)return;
 const w=pool.map(k=>[5,3,1.5,.6][VAR[k].r-1]);let r=Math.random()*w.reduce((a,b)=>a+b,0),pk=pool[0];
 for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0){pk=pool[i];break}}
 SV.bp[pk]=1;G.newBP.push(pk);save();toast('NEW BLUEPRINT: '+VAR[pk].n);note('Blueprint recovered: '+VAR[pk].n+' ('+RAR[VAR[pk].r]+')','v');sfx('good');
}
/* ---------- projectile update ---------- */
function updProj(dt){
 let n=0;
 for(const p of PROJ){
  if(!p.a)continue;
  p.life-=dt;
  if(p.team===0){
   if(p.home){
    if(!p.home.alive)p.home=null;
    else{
     p.sp=Math.min(p.sp+26*dt,34);
     let dx=p.home.x-p.x,dy=p.home.y-p.y,dz=p.home.z-p.z;const dl=Math.hypot(dx,dy,dz)||1;
     const k=Math.min(1,7*dt);p.vx+=(dx/dl*p.sp-p.vx)*k;p.vy+=(dy/dl*p.sp-p.vy)*k;p.vz+=(dz/dl*p.sp-p.vz)*k;
     if(Math.random()<dt*30)puff(p.x,p.y,p.z,1,.4,0xff9a5a,.5,.35);
    }
   }
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   let hit=null;
   for(const e of G.E){const dx=e.x-p.x,dy=e.y-p.y,dz=e.z-p.z,r=e.def.r*.85+.35;if(dx*dx+dy*dy+dz*dz<r*r){hit=e;break}}
   if(hit){
    if(p.splash)blast(p.x,p.y,p.z,p.splash,p.dmg,p.dt,p.src,p.ab);
    else{hitEnemy(hit,p.dmg,p.dt,p.src,p.ab);puff(p.x,p.y,p.z,3,3,p.col,.4,.25)}
    p.a=0;continue;
   }
   if(p.y<terrH(p.x,p.z)+.1||p.life<=0){if(p.splash&&p.y<5)blast(p.x,Math.max(p.y,.3),p.z,p.splash,p.dmg,p.dt,p.src,p.ab);p.a=0;continue}
  }else{
   if(p.grav)p.vy-=p.grav*dt;
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   if(p.kind==='bomb'){
    if(p.mark&&Math.random()<dt*14)puff(p.tx,.2,p.tz,1,.3,RD,1,.25);
    if(p.y<=terrH(p.x,p.z)+.25){
     flashLight(p.x,.8,p.z,0xff9a4d,2);puff(p.x,.4,p.z,16,5,AM,.9,.6,2);puff(p.x,.4,p.z,8,3,0x666677,1.3,1,-1);sfx('boom');
     for(const s of G.S.slice())if(Math.hypot(s.x-p.x,s.z-p.z)<p.splash+.5)dmgStruct(s,p.dmg,s.x,s.y+1,s.z);
     if(CV&&CV.alive&&Math.hypot(CV.x-p.x,CV.z-p.z)<p.splash+.9)dmgConvoy(CV,p.dmg,CV.x,CV.y+.8,CV.z);
     p.a=0;continue;
    }
   }else{
    const t=p.tgt;
    if(!t||!t.alive||p.life<=0){if(t&&t.alive&&p.life<=0)dmgStruct(t,p.dmg,p.x,p.y,p.z);p.a=0;continue}
    const dx=t.x-p.x,dy=.8-p.y,dz=t.z-p.z;
    if(dx*dx+dy*dy+dz*dz<.9){dmgStruct(t,p.dmg,p.x,p.y,p.z);p.a=0;continue}
   }
  }
  if(n>=240)continue;
  const sc=PK[p.kind]||PK.bul;
  _d.set(p.vx,p.vy,p.vz);
  if(_d.lengthSq()<1e-6)_d.set(0,-1,0);
  _o.set(0,0,0);_m.lookAt(_o,_d,_up);_m.scale(_s.set(sc.s[0],sc.s[1],sc.s[2]));_m.setPosition(p.x,p.y,p.z);
  projMesh.setMatrixAt(n,_m);_col.set(p.col);projMesh.setColorAt(n,_col);n++;
 }
 projMesh.count=n;projMesh.instanceMatrix.needsUpdate=true;if(projMesh.instanceColor)projMesh.instanceColor.needsUpdate=true;
}
