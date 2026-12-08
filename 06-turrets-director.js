'use strict';
/* ---------- turrets ---------- */
const _v=new THREE.Vector3();
function findOne(s){
 const rr=s.st.rng*s.st.rng,hy=s.hy||.8;let best=null,bk=-1e9;
 for(const e of G.E){
  if(e.cloak&&!e.vis)continue;
  const dx=e.x-s.x,dy=e.y-hy,dz=e.z-s.z,d2=dx*dx+dy*dy+dz*dz;if(d2>rr)continue;
  const k=s.pri===0?-d2:s.pri===1?e.maxhp+e.hp*.001:e.def.spd*(e.slow>0?e.slowF:1)-d2*1e-5;
  if(k>bk){bk=k;best=e}
 }
 return best;
}
function findMany(s,n){
 const rr=s.st.rng*s.st.rng,hy=s.hy||.8,a=[];
 for(const e of G.E){
  if(e.cloak&&!e.vis)continue;
  const dx=e.x-s.x,dy=e.y-hy,dz=e.z-s.z,d2=dx*dx+dy*dy+dz*dz;if(d2>rr)continue;
  a.push([s.pri===0?-d2:s.pri===1?e.maxhp:e.def.spd,e]);
 }
 a.sort((p,q)=>q[0]-p[0]);return a.slice(0,n).map(x=>x[1]);
}
function aimV(mx,my,mz,e,sp){
 const d=Math.hypot(e.x-mx,e.y-my,e.z-mz),t=d/sp;let dx=e.x+e.vx*t-mx,dy=e.y-my,dz=e.z+e.vz*t-mz;const l=Math.hypot(dx,dy,dz)||1;
 return[dx/l*sp,dy/l*sp,dz/l*sp];
}
function updTurret(s,dt){
 const b=ST[s.t];if(!b.dmg)return;
 if(s.mm)return;
 if(s.emp>0){s.emp-=dt;s.tg=null;s.tgs=[];return}
 s.scan-=dt;
 if(s.scan<=0){s.scan=QL===0?.2:.12;s.tgs=s.t==='flak'||s.t==='pdl'?findMany(s,s.t==='pdl'?2:s.v==='f_aegis'?5:3):(s.tg=findOne(s))?[s.tg]:[];s.tg=s.tgs[0]||null}
 else if(s.tg&&!s.tg.alive){s.tg=null;s.tgs=[]}
 if(s.tg&&s.head){
  const dx=s.tg.x-s.x,dz=s.tg.z-s.z,hd=Math.hypot(dx,dz),h=s.head;
  const df=wrapA(Math.atan2(dx,dz)-h.rotation.y);h.rotation.y+=clamp(df,-7*dt,7*dt);
  h.rotation.x=clamp(-Math.atan2(s.tg.y-s.hy,hd),-1.1,.15);
 }
 s.cd-=dt;
 if(s.cd<=0&&s.tg){
  const rate=s.st.rate*(1+s.bF)*G.pf*(s.hp<s.maxhp*.3?.6:1);
  s.cd=1/Math.max(.1,rate);fire(s);
 }
}
function fire(s){
 const st=s.st,e=s.tg,M=getModel(s.t),V=s.v?VAR[s.v]:null;
 s.head.updateMatrixWorld(true);_v.set(M.muz[0],M.muz[1],M.muz[2]);s.head.localToWorld(_v);
 const mx=_v.x,my=_v.y,mz=_v.z,rg=st.rng;
 switch(s.t){
 case'gat':{const v=aimV(mx,my,mz,e,70),fr=V&&V.ab==='slow';
  shoot({kind:'bul',x:mx,y:my,z:mz,vx:v[0],vy:v[1],vz:v[2],life:rg/70+.3,dmg:st.dmg,dt:st.dt,src:s,ab:V&&V.ab,col:fr?0xcfe3f2:0xffe38a});
  puff(mx,my,mz,1,2,fr?0xcfe3f2:0xffd06a,.5,.1);sfx('gat');break;}
 case'can':
  if(V&&V.ab==='chain'){
   let cur=e,d=st.dmg;const hit=new Set([e]);beam(mx,my,mz,cur.x,cur.y,cur.z,0xd9c8ff,.16,.18);
   const chain=[];
   for(let i=0;i<3;i++){let nb=null,nd=81;for(const o of G.E){if(hit.has(o))continue;const q=(o.x-cur.x)**2+(o.y-cur.y)**2+(o.z-cur.z)**2;if(q<nd){nd=q;nb=o}}if(!nb)break;hit.add(nb);chain.push([cur,nb]);cur=nb}
   hitEnemy(e,d,'e',s);let k=1;for(const [a,b2] of chain){beam(a.x,a.y,a.z,b2.x,b2.y,b2.z,0xd9c8ff,.14,.2);d*=.75;hitEnemy(b2,d,'e',s);k++}
   puff(mx,my,mz,4,3,0xd9c8ff,.7,.2);sfx('zap');
  }else{
   const v=aimV(mx,my,mz,e,48);shoot({kind:'shell',x:mx,y:my,z:mz,vx:v[0],vy:v[1],vz:v[2],life:rg/48+.4,dmg:st.dmg,dt:st.dt,src:s,splash:2.3,col:0xffc46a});
   puff(mx,my,mz,6,3,0xffc46a,.9,.2);sfx('can');
  }break;
 case'mis':case'snt':
  shoot({kind:'mis',x:mx,y:my,z:mz,vx:0,vy:9,vz:0,sp:12,life:5,dmg:st.dmg,dt:'m',src:s,home:e,splash:V&&V.ab==='splash'?4.4:2.7,col:0xff8a5a});
  puff(mx,my,mz,3,2,0xffaa77,.7,.3);sfx('mis');break;
 case'las':{
  const dx=e.x-mx,dy=e.y-my,dz=e.z-mz,L=Math.hypot(dx,dy,dz)||1,pr=V&&V.ab==='pierce',col=pr?0xff6ad8:0x9a6aff;
  if(pr){
   const ex=mx+dx/L*rg,ey=my+dy/L*rg,ez=mz+dz/L*rg;beam(mx,my,mz,ex,ey,ez,col,.2,.12);
   for(const o of G.E.slice()){const t=((o.x-mx)*dx+(o.y-my)*dy+(o.z-mz)*dz)/(L*L)*L;if(t<0||t>rg)continue;
    const px=mx+dx/L*t-o.x,py=my+dy/L*t-o.y,pz=mz+dz/L*t-o.z;if(px*px+py*py+pz*pz<(o.def.r*.7+.5)**2){hitEnemy(o,st.dmg,'e',s)}}
  }else{beam(mx,my,mz,e.x,e.y,e.z,col,.12,.1);hitEnemy(e,st.dmg,'e',s)}
  puff(e.x,e.y,e.z,3,3,col,.6,.2);sfx('laser');break;}
 case'pdl':
  for(const t of s.tgs){beam(mx,my,mz,t.x,t.y,t.z,0xffd27a,.05,.05);hitEnemy(t,st.dmg*(t.k==='drn'?3:1),'k',s);puff(t.x,t.y,t.z,1,2,0xffd27a,.4,.15)}
  sfx('gat');break;
 case'tes':{
  let cur=e,d=st.dmg;const hit=new Set([e]);beam(mx,my,mz,cur.x,cur.y,cur.z,0xdce8f6,.18,.16);
  hitEnemy(e,d,'e',s);e.stun=Math.max(e.stun,.4);
  for(let i=0;i<4;i++){let nb=null,nd=64;for(const o of G.E){if(hit.has(o))continue;const q=(o.x-cur.x)**2+(o.y-cur.y)**2+(o.z-cur.z)**2;if(q<nd){nd=q;nb=o}}if(!nb)break;hit.add(nb);beam(cur.x,cur.y,cur.z,nb.x,nb.y,nb.z,0xdce8f6,.14,.18);d*=.8;hitEnemy(nb,d,'e',s);nb.stun=Math.max(nb.stun,.3);cur=nb}
  puff(mx,my,mz,4,3,0xdce8f6,.7,.2);sfx('zap');break;}
 case'rail':{
  const dx=e.x-mx,dy=e.y-my,dz=e.z-mz,L=Math.hypot(dx,dy,dz)||1,ux=dx/L,uy=dy/L,uz=dz/L;
  beam(mx,my,mz,mx+ux*rg,my+uy*rg,mz+uz*rg,0xdff6ff,.34,.22);
  for(const o of G.E.slice()){const t=(o.x-mx)*ux+(o.y-my)*uy+(o.z-mz)*uz;if(t<0||t>rg)continue;
   const px=mx+ux*t-o.x,py=my+uy*t-o.y,pz=mz+uz*t-o.z;if(px*px+py*py+pz*pz<(o.def.r*.8+.6)**2){hitEnemy(o,st.dmg,'k',s);puff(o.x,o.y,o.z,5,4,0xdff6ff,.6,.25)}}
  addShake(s.x,s.z,.08);puff(mx,my,mz,8,5,0xdff6ff,.8,.2);sfx('can');break;}
 case'flak':
  for(const t of s.tgs){const v=aimV(mx,my,mz,t,58);shoot({kind:'bul',x:mx,y:my,z:mz,vx:v[0],vy:v[1],vz:v[2],life:rg/58+.3,dmg:st.dmg,dt:'k',src:s,col:0xb8ff8a})}
  puff(mx,my,mz,3,2,0xb8ff8a,.6,.15);sfx('gat');break;
 }
 s.rec=1;if(s.t!=='gat'&&s.t!=='flak'&&s.t!=='pdl')flashLight(mx,my+.3,mz,s.t==='las'?0xc9a8ff:s.t==='tes'||s.t==='rail'?0xbfe8ff:0xffd9a0,s.t==='rail'?1.4:.9);
}
/* ---------- auto-repair tower: picks the most damaged building in range, works on it, then pays credits ---------- */
function updRepairTower(s,dt){
 if(s.emp>0){s.emp-=dt;s.rj=null;s.rp=0;return}
 const R=s.st.rng;let j=s.rj;
 if(j&&(!j.alive||j.hp>=j.maxhp-.5||Math.hypot(j.x-s.x,j.z-s.z)>R)){j=s.rj=null;s.rp=0}
 if(!j){
  s.rs=(s.rs||0)-dt;if(s.rs>0)return;s.rs=.3;
  let bv=.999;for(const o of G.S){if(o===s||o.hp>=o.maxhp-.5||Math.hypot(o.x-s.x,o.z-s.z)>R)continue;const r=o.hp/o.maxhp;if(r<bv){bv=r;j=o}}
  s.rj=j;s.rp=0;if(!j)return;
 }
 const c=repCost(j);
 if(c>G.credits){if(!s.warn||G.t-s.warn>10){s.warn=G.t;note('Repair Tower waiting for credits','w')}return}
 s.rp+=dt;s.bt=(s.bt||0)-dt;
 if(s.bt<=0){s.bt=.2;beam(s.x,s.y+(s.hy||1.4)+.1,s.z,j.x,1,j.z,0x5dff9a,.07+.06*Math.min(1,s.rp/repTime(s)),.14)}
 if(s.rp>=repTime(s)){
  G.credits-=c;j.hp=j.maxhp;G.noRep=0;s.rp=0;s.rj=null;
  puff(j.x,1,j.z,10,3,GN,.6,.6,0,2);ringFx(j.x,.3,j.z,j.w*2,0x5dff9a,.5,1);sfx('good');radio('fixed',{n:ST[j.t].n});
 }
}
/* ---------- slow tick: power, radar, boosters, stealth, challenges ---------- */
function slowTick(){
 let gen=6,use=0,rad=0,rlv=0;
 for(const s of G.S){
  const b=ST[s.t],V=s.v?VAR[s.v]:null;
  if(s.t==='pow')gen+=8*(1+.25*(s.lvl-1))*(V&&V.powm||1);
  if(b&&b.pw<0)use-=b.pw;
  if(s.t==='rad'){rad=Math.max(rad,stats(s).rng);rlv+=s.lvl*(V&&V.rngm?1.4:1)}
  s.bR=0;s.bF=0;
 }
 for(const h of G.S)if(h.t==='boo'){
  const r=7+h.lvl*.4,br=.12+.03*(h.lvl-1),bf=.08+.03*(h.lvl-1);
  for(const s of G.S){if(s===h)continue;if(Math.hypot(s.x-h.x,s.z-h.z)<r){s.bR=Math.max(s.bR,br);s.bF=Math.max(s.bF,bf)}}
 }
 G.pf=use>0?clamp(gen/use,.35,1):1;G.gen=gen;G.use=use;G.radR=Math.max(38,rad);G.radAcc=Math.min(.3,.07*rlv);G.radLv=rlv;
 for(const s of G.S){if(ST[s.t].dmg>0){s.st=stats(s);s.st.rng*=1+s.bR}else s.st=s.st||stats(s)}
 for(const e of G.E){
  if(!e.cloak)continue;
  let v=e.rev>0||Math.hypot(e.x,e.z)<16;
  if(!v)for(const s of G.S)if(s.t==='rad'&&Math.hypot(s.x-e.x,s.z-e.z)<20+2*s.lvl){v=true;break}
  if(v!==e.vis){e.vis=v;setCloak(e,!v)}
 }
 pickLightEnemies();
 if(G.demo||G.mode!=='play')return;
 const P=G.chP;P.noRepT=G.noRep;P.noLossT=G.noLoss;P.stage=stageOf(G.secs.size);P.earn=G.earned;
 for(const id of G.ch){
  const c=CH.find(x=>x.id===id);if(G.chDone[id])continue;
  if((P[c.k]||0)>=c.g){
   G.chDone[id]=1;const first=!SV.chal[id];SV.chal[id]=1;const rg=first?c.rp:3;SV.rp+=rg;G.rpGain+=rg;G.credits+=80;addScore(200);save();
   toast('CHALLENGE COMPLETE: '+c.n);note('Challenge complete: '+c.n+' (+'+c.rp+' RP)','g');sfx('good');
   if(Math.random()<.4)dropBlueprint();renderChalMini();
  }
 }
}
/* ---------- director ---------- */
const BEAR=['N','NE','E','SE','S','SW','W','NW'];
const bearName=a=>BEAR[((Math.round(wrapA(a)/(Math.PI/4))%8)+8)%8];
function dps(){let d=0;for(const s of G.S)if(ST[s.t].dmg>0&&s.st)d+=s.st.dmg*s.st.rate;return d}
/* ---------- supply convoy: a truck drives a road to the base dock; enemies hunt it; upgrades add armor, cargo and guns ---------- */
const CVU={a:{n:'ARMOR',d:'+55% convoy health per level',c:[90,160,250,370,520]},c:{n:'CARGO',d:'+50% credits per delivery',c:[100,180,280,400,550]},g:{n:'GUNS',d:'Convoy shoots enemies',c:[120,200,310,440,600]}};
let CV=null,CVS={lv:{a:0,c:0,g:0},t:25,done:0,lost:0},CVroad=null,CVgroup=null,CVroadMesh=null;
const cvHP=()=>Math.round(110*(1+.55*CVS.lv.a)),cvPay=()=>Math.round(65*(1+.5*CVS.lv.c)),cvDmg=()=>5+4*CVS.lv.g,cvRange=()=>13+.7*CVS.lv.g;
function cvClear(){
 if(CVgroup){scene.remove(CVgroup);CVgroup=null}
 if(CVroadMesh){scene.remove(CVroadMesh);CVroadMesh.geometry.dispose();CVroadMesh=null}
 CV=null;
}
function cvReset(){if(window.manReset)manReset();cvClear();CVS={lv:{a:0,c:0,g:0},t:25,done:0,lost:0};CVroad=null}
function cvBuildRoad(){
 if(CVroadMesh){scene.remove(CVroadMesh);CVroadMesh.geometry.dispose();CVroadMesh=null}
 const an=hash(TSEED*1.7+3)*TAU,N=60,R0=34,R1=5.6,pts=[];
 for(let i=0;i<=N;i++){const r=R0+(R1-R0)*i/N;pts.push([Math.sin(an)*r,Math.cos(an)*r,0])}
 const raw=pts.map(p=>gAt(p[0],p[1]));
 for(let i=0;i<=N;i++)pts[i][2]=raw[i];
 for(let k=0;k<4;k++)for(let i=1;i<N;i++)pts[i][2]=(pts[i-1][2]+pts[i][2]*2+pts[i+1][2])/4;
 for(let i=0;i<=N;i++)pts[i][2]=Math.max(pts[i][2],raw[i]);
 const cum=[0];for(let i=1;i<=N;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 CVroad={pts,cum,len:cum[N],an};
 const pos=[],col=[],idx=[],nx=Math.cos(an),nz=-Math.sin(an),hw=.62,ac=new THREE.Color(0x14161b),ec=new THREE.Color(0x3a3f47);
 for(let i=0;i<=N;i++){
  const p=pts[i],y=p[2]+.1;
  for(const s of[-1,-.82,.82,1]){pos.push(p[0]+nx*hw*s,y,p[1]+nz*hw*s);const c=Math.abs(s)>.9?ec:ac;col.push(c.r,c.g,c.b)}
  if(i<N){const b=i*4;idx.push(b,b+4,b+1,b+1,b+4,b+5,b+1,b+5,b+2,b+2,b+5,b+6,b+2,b+6,b+3,b+3,b+6,b+7)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const rm=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:THREE.DoubleSide}));
 /* outpost depot and glowing dock pad */
 const o=pts[0],d=pts[N],dp=[
  box(1.6,.5,1.6,0x3a4048,o[0],o[2]+.25,o[1]),box(.7,.9,.7,0x59616d,o[0],o[2]+.95,o[1]),cyl(.05,.05,2.4,6,0xaab2bf,o[0],o[2]+2.2,o[1]),box(.3,.12,.3,0xffb53d,o[0],o[2]+3.4,o[1],{glow:1}),
  cyl(1.1,1.1,.08,16,0xffb53d,d[0],d[2]+.12,d[1],{glow:1}),box(.18,.7,.18,0x59616d,d[0]+nx*1.3,d[2]+.4,d[1]+nz*1.3),box(.18,.7,.18,0x59616d,d[0]-nx*1.3,d[2]+.4,d[1]-nz*1.3)];
 const dm=mkMesh(merge(dp),true);const grp=new THREE.Group();grp.add(rm);grp.add(dm);
 CVroadMesh=grp;CVroadMesh.geometry={dispose(){}};scene.add(grp);
}
function cvModel(){
 const L=CVS.lv,p=[],h=[],st=0x2f343b,cb=0x56606c,gl=0x16222e,sv=0x8f98a6;
 const H=.55+.09*L.c,cy0=.78+H*.5-.05;
 p.push(box(1.05,.2,2.5,st,0,.32,0),box(.98,.62,.8,cb,0,.72,.9),box(.84,.3,.06,gl,0,.86,1.31),box(.06,.3,.6,gl,.5,.86,.92),box(.06,.3,.6,gl,-.5,.86,.92),
  box(.7,.05,.14,0xff9a2a,0,1.06,.95,{glow:1}),box(.9,.28,.06,0x1a1d22,0,.5,1.33),box(1.12,.1,.14,0x7d8794,0,.3,1.36),box(.2,.12,.08,0xfff0d0,.37,.53,1.35,{glow:1}),box(.2,.12,.08,0xfff0d0,-.37,.53,1.35,{glow:1}),
  box(.04,.15,.1,0x2a2e36,.56,.9,1.15),box(.04,.15,.1,0x2a2e36,-.56,.9,1.15),cyl(.04,.04,.75,6,sv,.5,1.02,.5),cyl(.04,.04,.75,6,sv,-.5,1.02,.5),
  cyl(.015,.015,.8,4,sv,-.38,1.3,.55),box(.04,.04,.04,0xff3030,-.38,1.72,.55,{glow:1}));
 for(const z of[.88,-.05,-.95]){for(const x of[-.57,.57]){p.push(cyl(.25,.25,.22,14,0x0d0e11,x,.25,z,{r:[0,0,Math.PI/2]}),cyl(.14,.14,.24,8,0x9aa4b2,x,.25,z,{r:[0,0,Math.PI/2]}),box(.14,.05,.72,0x3a4048,x*1.0,.5,z))}}
 /* container with ribs, posts, door and gold trim */
 p.push(box(1.0,H,1.4,0x48505b,0,cy0,-.55),box(1.04,.05,1.44,0x2f343b,0,cy0+H*.5,-.55),box(.9,H*.92,.04,0x59616d,0,cy0,-1.27),box(.94,.05,1.3,0xffb53d,0,cy0+H*.5+.04,-.55,{glow:1}));
 for(let k=-2;k<=2;k++)p.push(box(1.03,H*.96,.035,0x383e47,0,cy0,-.55+k*.3));
 for(const x of[-.5,.5])for(const z of[-1.24,.14])p.push(box(.06,H+.04,.06,0x2a2e36,x,cy0,z));
 if(L.c>=3)p.push(box(.86,.38,1.0,0x4f5764,0,cy0+H*.5+.24,-.5),box(.88,.04,1.02,0xffb53d,0,cy0+H*.5+.45,-.5,{glow:1}));
 p.push(box(.14,.08,.05,0xff2020,.38,.46,-1.28,{glow:1}),box(.14,.08,.05,0xff2020,-.38,.46,-1.28,{glow:1}),box(.9,.18,.04,0x1a1d22,0,.2,-1.3));
 if(L.a>=1)p.push(box(.07,.36,1.3,0x7d8794,.54,.5,-.4),box(.07,.36,1.3,0x7d8794,-.54,.5,-.4),box(.9,.06,.7,0x7d8794,0,.97,.95));
 if(L.a>=2)p.push(box(1.1,.44,.1,0x8f98a6,0,.5,1.4),box(1.1,.16,.12,0x8f98a6,0,.16,1.34));
 if(L.a>=3)p.push(box(.08,.5,.8,0x8f98a6,.51,.75,.9),box(.08,.5,.8,0x8f98a6,-.51,.75,.9),box(.84,.34,.05,0x2a3340,0,.86,1.36));
 if(L.a>=4)p.push(box(1.12,.07,1.5,0x9aa4b2,0,cy0+H*.5+.1+(L.c>=3?.42:0),-.55),box(.1,.5,.2,0x8f98a6,.56,.55,-1.2),box(.1,.5,.2,0x8f98a6,-.56,.55,-1.2));
 if(L.a>=5)p.push(box(.14,.55,.14,0xffb53d,.46,1.25,.9,{glow:1}),box(.14,.55,.14,0xffb53d,-.46,1.25,.9,{glow:1}),box(.7,.05,.9,0xc9d1db,0,1.1,.9));
 const g=new THREE.Group();g.add(mkMesh(merge(p),true));
 const sd=new THREE.Mesh(shadGeo,shadMat);sd.rotation.x=-Math.PI/2;sd.position.y=-.06;sd.scale.set(1.2,2.2,1);g.add(sd);
 if(L.g>0){
  h.push(cyl(.24,.28,.14,10,0xaab2bf,0,0,0),box(.34,.22,.46,0x8f98a6,0,.17,0),box(.28,.1,.2,0x6a737f,0,.3,-.05),box(.07,.07,.8,0x2a2e36,L.g>=3?.09:0,.17,.58),box(.1,.1,.1,0x1a1d22,L.g>=3?.09:0,.17,.98));
  if(L.g>=3)h.push(box(.07,.07,.8,0x2a2e36,-.09,.17,.58),box(.1,.1,.1,0x1a1d22,-.09,.17,.98));
  if(L.g>=5)h.push(box(.2,.2,.3,0x7d8794,.32,.14,.1),box(.2,.2,.3,0x7d8794,-.32,.14,.1),box(.08,.08,.2,0xff4d3a,.32,.14,.32,{glow:1}),box(.08,.08,.2,0xff4d3a,-.32,.14,.32,{glow:1}));
  const hm=mkMesh(merge(h),true);hm.position.set(0,1.1+.08*L.c,.7);g.add(hm);CV.head=hm;
 }else CV.head=null;
 return g;
}
function cvBuild(){
 if(CVgroup){scene.remove(CVgroup)}
 CVgroup=cvModel();scene.add(CVgroup);
}
/* true when a building footprint at (x,z) with half-size r would sit on the convoy road */
function roadHit(x,z,r){
 if(!CVroad)return false;const P=CVroad.pts,m=r+.95;
 for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2)),px=ax+dx*t-x,pz=az+dz*t-z;if(px*px+pz*pz<m*m)return true}
 return false;
}
function cvLamps(tm){
 if(!CV||!CV.alive)return;
 const sn=Math.sin(CV.yaw),cs=Math.cos(CV.yaw),y=CV.y+.45;
 for(const x of[-.35,.35])lampAdd(CV.x+x*cs+1.25*sn,y,CV.z-x*sn+1.25*cs,0xfff0d0,1.7,1);
 lampAdd(CV.x-1.25*sn,y,CV.z-1.25*cs,0xff3030,.9,1);
 lampAdd(CV.x,y+1.2+.1*CVS.lv.c,CV.z,0xffb53d,1.3,Math.sin(tm*6)>0?1:.15);
}
function cvSpawn(){
 cvBuildRoad();const p=CVroad.pts[0];
 CV={alive:1,t:'cvy',x:p[0],z:p[1],y:p[2],hp:cvHP(),maxhp:cvHP(),d:0,yaw:0,flash:0,gcd:0,sh:0,w:2,warn:0,head:null};
 cvBuild();
 for(const e of G.E)if(e.k!=='bos'&&Math.random()<.5)e.tgt=null;
 note('Supply convoy launched. Protect it!','g');radio('cv_go',null,2);
}
function dmgConvoy(c,d,x,y,z){
 if(!c.alive)return;
 c.hp-=d;c.flash=.12;if(x!==undefined)puff(x,y,z,3,4,AM,.4,.3,6);
 if(c.hp<c.maxhp*.4&&!c.warn){c.warn=1;radio('cv_hit',null,2)}
 if(c.hp<=0){
  c.alive=0;const x0=c.x,y0=c.y+.5,z0=c.z;fireball(x0,y0,z0,5,.6);fireball(x0+rnd(-.5,.5),y0+.5,z0+rnd(-.5,.5),3,.75);smokeBall(x0,y0,z0,3,2.8);
  if(CVgroup){scene.remove(CVgroup);CVgroup=null}
  debris(x0,y0,z0,14,6.5,.16,4);puff(x0,y0,z0,22,6,AM,.9,.8,3);puff(x0,y0,z0,10,4,0x555566,1.3,1.2,-1);
  ringFx(x0,y0,z0,4.5,0xffb070,.5);flashLight(x0,y0,z0,0xff9040,2.4);sfx('crash');addShake(x0,z0,.12);
  if(hasCell(Math.floor(x0/CELL),Math.floor(z0/CELL)))addScorch(x0,z0,1.6);addFire(x0,c.y,z0,4,1);
  CVS.lost++;CVS.t=40;note('Convoy destroyed','d');radio('cv_lost',null,2);
 }
}
function updConvoy(dt){
 if(G.demo||G.mode!=='play')return;
 if(!CV||!CV.alive){CVS.t-=dt;if(CVS.t<=0)cvSpawn();return}
 const r=CVroad,c=CV;
 c.d+=1.7*dt;c.flash-=dt;
 if(c.d>=r.len){
  const pay=cvPay();G.credits+=pay;G.earned+=pay;addScore(pay);CVS.done++;c.alive=0;
  const d=r.pts[r.pts.length-1];puff(d[0],d[2]+.5,d[1],12,3,0xffd9a0,.6,.7,-1);ringFx(d[0],d[2]+.3,d[1],3,0x5dff9a,.6,true);sfx('ui');
  note('Convoy delivered +'+pay,'g');radio('cv_ok',{k:pay},1);
  if(CVgroup){scene.remove(CVgroup);CVgroup=null}CVS.t=45;return;
 }
 let k=1;while(k<r.cum.length-1&&r.cum[k]<c.d)k++;
 const f=(c.d-r.cum[k-1])/((r.cum[k]-r.cum[k-1])||1),a=r.pts[k-1],b=r.pts[k];
 c.x=a[0]+(b[0]-a[0])*f;c.z=a[1]+(b[1]-a[1])*f;c.y=Math.max(a[2]+(b[2]-a[2])*f,gAt(c.x,c.z))+.12;
 c.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
 if(CVgroup){
  const tp=-Math.atan2(b[2]-a[2],(r.cum[k]-r.cum[k-1])||1);c.pitch=(c.pitch||0)+(tp-(c.pitch||0))*Math.min(1,dt*5);
  CVgroup.rotation.order='YXZ';CVgroup.position.set(c.x,c.y+Math.sin(c.d*6.5)*.018,c.z);CVgroup.rotation.set(c.pitch,c.yaw,Math.sin(c.d*3.1)*.012);
  c.dt2=(c.dt2||0)-dt;if(c.dt2<=0){c.dt2=.09;const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw);
   puff(c.x-sn*1.3+rnd(-.4,.4)*cs,c.y+.1,c.z-cs*1.3-rnd(-.4,.4)*sn,1,.9,0x7a7468,.9,.9,-.3);
   puff(c.x+cs*.5+sn*.5,c.y+1.1,c.z-sn*.5+cs*.5,1,.4,0x4a4a52,.45,.9,-.8)}
 }
 /* smoke when hurt */
 if(c.hp<c.maxhp*.5&&Math.random()<dt*9)puff(c.x,c.y+.9,c.z,1,.5,0x2a2a30,.8,1.1,-1);
 /* guns */
 if(CVS.lv.g>0){
  c.gcd-=dt;let best=null,bd=cvRange()**2;
  for(const e of G.E){const q=(e.x-c.x)**2+(e.y-c.y)**2+(e.z-c.z)**2;if(q<bd){bd=q;best=e}}
  if(best&&CV.head)CV.head.rotation.y=Math.atan2(best.x-c.x,best.z-c.z)-c.yaw;
  if(best&&c.gcd<=0){
   c.gcd=.45;const mx=c.x,my=c.y+1.2,mz=c.z,v=aimV(mx,my,mz,best,60);
   shoot({kind:'bul',x:mx,y:my,z:mz,vx:v[0],vy:v[1],vz:v[2],life:cvRange()/60+.3,dmg:cvDmg(),dt:'k',src:null,ab:null,col:0xffe38a});
   puff(mx,my,mz,1,2,0xffd06a,.5,.1);if(Math.random()<.4)sfx('gat');
  }
 }
}
function buyCv(k){
 const u=CVU[k],lv=CVS.lv[k];if(lv>=5){toast('Maximum level');return}
 const cost=u.c[lv];if(G.credits<cost){toast('Not enough credits');return}
 G.credits-=cost;CVS.lv[k]=lv+1;
 if(CV&&CV.alive){const o=CV.maxhp;CV.maxhp=cvHP();CV.hp+=CV.maxhp-o;cvBuild()}
 sfx('ui');toast('Convoy '+u.n+' level '+(lv+1));
}
/* daily sortie: the director uses a seeded generator, so everyone gets the same map and the same attack pattern that day */
let DAILY=false,DRNG=null;
const dayNum=d=>{d=d||new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const dr=()=>DRNG?DRNG():Math.random(),drr=(a,b)=>a+dr()*(b-a),dri=(a,b)=>Math.floor(drr(a,b+1)),dpick=a=>a[Math.floor(dr()*a.length)];
function spawnGroup(bmul,bear,force){
 const site=bear===undefined&&!force?pickSite():null;if(site)bmul=(bmul||1)*site.mul;
 const ratio=clamp(dps()/(12+G.t*.35),.85,1.35);
 let bud=(2.2+G.t/38)*ratio*(bmul||1);
 const av=[['hel',4,0],['fig',3,45],['drn',2.5,160],['bom',2,110],['ste',2,170],['dsr',1.6,210],['spc',1.5,240],['zep',1,330]].filter(a=>G.t>=a[2]);
 let list=force?force.slice():[];
 while(!force&&bud>=1&&list.length<10){
  const c=av.filter(a=>EN[a[0]].cost<=bud);if(!c.length)break;
  let r=dr()*c.reduce((s,a)=>s+a[1],0),k=c[0][0];for(const a of c){r-=a[1];if(r<=0){k=a[0];break}}
  list.push(k);bud-=EN[k].cost;if(k==='drn')list.push(k);
 }
 if(!list.length)list.push('hel');
 const grp={alive:list.length,size:list.length,loss:G.losses},b=site?site.ang+drr(-.22,.22):bear===undefined?drr(0,TAU):bear;
 list.forEach((k,i)=>{const a=b+(i-list.length/2)*.07+drr(-.03,.03),R=88+drr(0,10);spawnEnemy(k,Math.sin(a)*R+G.cc.x,Math.cos(a)*R+G.cc.z,grp)});
 announce(list,b);
}
function announce(list,b){
 const cnt={};list.forEach(k=>cnt[k]=(cnt[k]||0)+1);
 let msg,cls='';
 if(G.storm>0)msg='Signal interference... unreliable contact';
 else if(G.radAcc>=.2)msg=Object.keys(cnt).map(k=>cnt[k]+'x '+EN[k].n).join(', ')+' from '+bearName(Math.atan2(Math.sin(b),-Math.cos(b)));
 else if(cnt.bos)msg='Large unidentified vessel';
 else if(cnt.spc)msg='Unusual energy signature';
 else if(list.length>=6)msg='Multiple hostile formations detected';
 else if(list.length>=3)msg='Multiple incoming signals';
 else if(cnt.fig||cnt.ste)msg='Fast-moving object approaching';
 else msg='Unknown flying object detected';
 if(G.storm<=0&&G.radAcc>=.08&&G.radAcc<.2)msg+=' ('+bearName(Math.atan2(Math.sin(b),-Math.cos(b)))+')';
 if(cnt.bos||cnt.spc)cls='w';
 note(msg,cls);sfx('blip');radioSpawn(list,b);
}
function startEvent(){
 const t=G.t,pool=[['storm',3,60],['heavy',2.5,120],['meteor',3,90],['visitor',1.8,150],['stealth',2,180]].filter(e=>t>=e[2]&&e[0]!==G.evLast);
 if(!pool.length){G.evNext=20;return}
 let r=dr()*pool.reduce((s,e)=>s+e[1],0),id=pool[0][0];for(const e of pool){r-=e[1];if(r<=0){id=e[0];break}}
 G.evLast=id;G.evNext=clamp(80-t/12,45,80)*drr(.85,1.2);
 if(id==='storm'){G.storm=25;note('ELECTRONIC STORM: radar degraded','w');toast('ELECTRONIC STORM');radio('ev_storm',null,2);sfx('alarm')}
 else if(id==='heavy'){toast('HEAVY INVASION');radio('ev_heavy',null,2);note('HEAVY INVASION: multiple directions','d');const b=drr(0,TAU),n=dri(2,3);for(let i=0;i<n;i++)spawnGroup(.8,b+i*TAU/n);sfx('alarm')}
 else if(id==='meteor'){G.meteor=14;G.mT=0;toast('METEOR SHOWER');radio('ev_meteor',null,2);note('METEOR SHOWER: debris incoming','w');sfx('alarm')}
 else if(id==='visitor'){toast('UNKNOWN VISITOR');radio('ev_visitor',null,2);note('Unknown advanced vessel entering airspace','v');const a=drr(0,TAU);spawnEnemy('spc',Math.sin(a)*90+G.cc.x,Math.cos(a)*90+G.cc.z,null,{visitor:true,hpm:1.4});sfx('alarm')}
 else{toast('STEALTH INVASION');radio('ev_stealth',null,2);note('STEALTH INVASION: cloaked contacts','w');spawnGroup(1,undefined,Array(dri(3,5)).fill('ste'));sfx('alarm')}
}
function updMeteors(dt){
 if(G.meteor<=0)return;
 G.meteor-=dt;G.mT-=dt;
 if(G.mT<=0){
  G.mT=drr(.5,1.0);
  const keys=[...G.secs.keys()],k=dpick(keys).split(',').map(Number),x=k[0]*SW+drr(-SW/2,SW/2),z=k[1]*SW+drr(-SW/2,SW/2),T=1.3;
  shoot({kind:'bomb',team:1,x:x-14,y:T*28,z:z-8,vx:14/T,vy:-28,vz:8/T,grav:0,life:3,dmg:42,splash:1.7,col:0xff9a4d,mark:1,tx:x,tz:z});
 }
 if(G.meteor<=0){G.credits+=60;G.earned+=60;note('Meteor shower ended. Salvage +60','g')}
}
function director(dt){
 if(G.demo){G.next-=dt;if(G.next<=0&&G.E.length<6){G.next=3.5;const a=rnd(0,TAU),k=Math.random()<.6?'hel':'fig';spawnEnemy(k,Math.sin(a)*80,Math.cos(a)*80,null)}return}
 G.t+=dt;G.noRep+=dt;G.noLoss+=dt;G.bestStreak=Math.max(G.bestStreak,G.noLoss);
 if(Math.floor(G.t/60)>G.minute){G.minute++;addScore(100*G.minute);toast('Survived '+G.minute+' min +'+100*G.minute)}
 G.next-=dt;
 if(G.next<=0){G.next=clamp(14-G.t/50,7,14)*drr(.85,1.15);if(G.E.length<[16,22,28][QL])spawnGroup()}
 G.evNext-=dt;if(G.evNext<=0&&G.t>100)startEvent();
 if(G.storm>0){G.storm-=dt;if(G.storm<=0)note('Radar restored','g')}
 if(G.t>=G.bossNext&&!G.boss){G.boss=1;G.bossNext=1e9;note('WARNING: Colossal vessel detected!','d');toast('COLOSSAL VESSEL');sfx('alarm');const a=drr(0,TAU);spawnEnemy('bos',Math.sin(a)*100+G.cc.x,Math.cos(a)*100+G.cc.z,null)}
 updMeteors(dt);
 if(G.t>=G.adNext){
  G.adNext+=60;const d=G.dealt,tot=d.k+d.m+d.e,nm={k:'kinetic',m:'missile',e:'energy'};
  if(tot>400)for(const t of['k','m','e']){const sh=d[t]/tot;
   if(sh>.55&&G.adapt[t]<.3){G.adapt[t]=Math.round((G.adapt[t]+.1)*100)/100;note('ADAPTATION: '+nm[t]+'-resistant plating on marked enemies (-'+Math.round(G.adapt[t]*100)+'%)','w')}
   else if(sh<.4&&G.adapt[t]>0)G.adapt[t]=Math.max(0,Math.round((G.adapt[t]-.1)*100)/100)}
  d.k*=.5;d.m*=.5;d.e*=.5;
 }
}
/* ---------- real lights: nearest enemies and explosions light the silver defenses ---------- */
let fx=0,fy=5,fz=0,fcol=0xffa060,flashI=0;
function flashLight(x,y,z,col,i){if(i>=flashI*.7){fx=x;fy=y+1;fz=z;fcol=col}flashI=Math.max(flashI,i)}
function pickLightEnemies(){
 const c=G.cc;if(!c)return;const a=[];
 for(const e of G.E){if(e.cloak&&!e.vis)continue;const d=Math.hypot(e.x-c.x,e.z-c.z);if(d<75)a.push([d,e])}
 a.sort((p,q)=>p[0]-q[0]);G.le=a.slice(0,eLcount-1).map(x=>x[1]);
}
function lightPass(dt){
 const n=eLcount-1,le=G.le||[],c=G.cc;
 for(let i=0;i<n;i++){
  const L=ELIGHTS[i],e=le[i];
  if(e&&e.alive&&c){
   const lm=LAMPS[e.k][0],sn=Math.sin(e.yaw),cs=Math.cos(e.yaw),d=Math.hypot(e.x-c.x,e.z-c.z);
   L.position.set(e.x+lm[0]*cs+lm[2]*sn,e.y+lm[1],e.z-lm[0]*sn+lm[2]*cs);L.color.setHex(lm[3]);
   L.intensity=Math.min(3.5,.8+e.def.r*.4)*clamp(1.15-d/75,0,1)*(e.stun>0&&Math.random()<.5?.1:1);
  }else L.intensity*=Math.max(0,1-8*dt);
 }
 flashI*=Math.max(0,1-6*dt);if(flashI<.02)flashI=0;
 const F=ELIGHTS[n];F.position.set(fx,fy,fz);F.color.setHex(fcol);F.intensity=flashI;
}
/* ---------- lamps: headlights, nav lights, beacons (rewritten each frame into one buffer) ---------- */
function lampPass(){
 LA.n=0;const tm=performance.now()/1000;cvLamps(tm);
 for(const e of G.E){
  if(e.cloak&&!e.vis)continue;
  const L=LAMPS[e.k];if(!L)continue;
  const sn=Math.sin(e.yaw),cs=Math.cos(e.yaw),fl=e.stun>0?(Math.sin(tm*40)>0?1:.08):1;
  for(const l of L){
   let a=fl;if(l[5]===1)a*=Math.sin(tm*3+e.ang)>.1?1:.05;else if(l[5]===2)a*=((tm*2+e.ang)%1)<.12?1:0;
   if(a<.02)continue;
   lampAdd(e.x+l[0]*cs+l[2]*sn,e.y+l[1],e.z-l[0]*sn+l[2]*cs,l[3],l[4]*.8,a);
  }
  if(e.k==='spc')for(let i=0;i<8;i++){const a=e.yaw+e.spin+i*Math.PI/4;lampAdd(e.x+Math.sin(a)*2.3,e.y-.1,e.z+Math.cos(a)*2.3,i%2?0xffffff:0x40ffb0,1.1,fl)}
 }
 for(const s of G.S){
  if(s.t==='cc')lampAdd(s.x,s.y+3.3,s.z,0xff4d6a,1.8,Math.sin(tm*2.4)>0?1:.15);
  else if(s.t==='rad')lampAdd(s.x,s.y+1.35,s.z,0xe8eef6,1,Math.sin(tm*3+s.x)>0?1:.2);
  else if(s.t==='pow')lampAdd(s.x,s.y+1.25,s.z,0xffb53d,1,.8);
  else if(s.t==='rpt')lampAdd(s.x,s.y+1.95,s.z,0x5dff9a,1,s.rj?(Math.sin(tm*14)>0?1:.3):.7);
  else if(s.t==='tes')lampAdd(s.x,s.y+2.2,s.z,0xdce8f6,1.3,Math.sin(tm*11+s.x)>.2?1:.35);
 }
 lampGeo.setDrawRange(0,LA.n);lampGeo.attributes.position.needsUpdate=true;lampGeo.attributes.aC.needsUpdate=true;lampGeo.attributes.aS.needsUpdate=true;
}
/* ---------- per-frame world step ---------- */
let tickT=0;
function step(dt){
 const play=G.mode==='play'||G.mode==='home';
 if(play){
  for(const s of G.S){
   const M=getModel(s.t),b=ST[s.t];
   if(s.head&&M.spin&&(!b||!b.dmg||!s.tg))s.head.rotation.y+=dt*M.spin;
   if(s.flash>0)s.flash-=dt;
   if(s.pop>0){s.pop-=dt;const k=clamp(1-s.pop/.4,0,1);s.mesh.scale.setScalar(Math.max(.01,1+2.70158*Math.pow(k-1,3)+1.70158*Math.pow(k-1,2)));if(s.pop<=0){s.pop=0;s.mesh.scale.setScalar(1)}}
   if(s.rec>0&&s.head){s.rec=Math.max(0,s.rec-dt*7);const kk=-.14*s.rec*s.rec,yy=s.head.rotation.y;s.head.position.x=Math.sin(yy)*kk;s.head.position.z=Math.cos(yy)*kk}
   if(b&&b.dmg>0)updTurret(s,dt);
   if(s.t==='rpt'&&!G.demo&&G.mode==='play')updRepairTower(s,dt);
   if(s.emp>0&&Math.random()<dt*9)puff(s.x,1.1,s.z,1,1.6,0xff4dd2,.5,.3);
   if(s.t==='col'&&!G.demo){const V=s.v?VAR[s.v]:null,r=1.2*(1+.3*(s.lvl-1))*(V&&V.colm||1)*Math.min(1,G.pf+.2);G.credits+=r*dt;G.earned+=r*dt}
   if(s.t==='rep'||s.t==='cc'){
    const R=s.t==='cc'?5:stats(s).rng,h=s.t==='cc'?1.5:4+2*s.lvl;
    if(!G.demo)for(const o of G.S){if(o.hp<o.maxhp&&Math.hypot(o.x-s.x,o.z-s.z)<R){o.hp=Math.min(o.maxhp,o.hp+h*dt*(o.t==='cc'?.5:1))}}
   }
   if(s.t==='shd'){
    const sd=s.dome;
    if(s.reg>0)s.reg-=dt;else if(s.sh<s.shMax){s.sh=Math.min(s.shMax,s.sh+s.shMax*.12*dt);if(s.down&&s.sh>=s.shMax*.3){s.down=0}}
    if(s.v==='s_guard'){s.gCD-=dt;if(s.gT>0)s.gT-=dt;else if(s.gCD<=0&&G.E.length){s.gT=3;s.gCD=18;note('Guardian field active','v')}}
    sd.visible=!s.down;sd.material.opacity=.07+.16*(s.sh/s.shMax)+s.flash*.3+(s.gT>0?.25:0);s.flash=Math.max(0,s.flash-dt*2);sd.rotation.y+=dt*.1;
   }
   if(!G.demo&&s.hp<s.maxhp*.5&&Math.random()<dt*(s.hp<s.maxhp*.25?10:4))puff(s.x,s.y+1,s.z,1,1,s.hp<s.maxhp*.25?0xff6a3a:0x556070,.9,.9,-1.5,1.2);
  }
  for(let i=G.E.length-1;i>=0;i--)updEnemy(G.E[i],dt);
  director(dt);updConvoy(dt);updTroops(dt);updSites(dt);
  tickT-=dt;if(tickT<=0){tickT=.25;slowTick()}
  if(G.dome>0){G.dome-=dt;domeMesh.visible=G.dome>0;domeMesh.material.opacity=.1+.05*Math.sin(G.t*8)}
  for(const k in G.ab)if(G.ab[k]>0)G.ab[k]-=dt;
 }
 gridLines.visible=!!G.place&&G.mode==='play'&&CAM.mode==='base';
 updProj(dt);updWrecks(dt);updRings(dt);updRise(dt);lampPass();lightPass(dt);
 updParticles(dt);updBeams(dt);updFx(dt);
 if(G.mode==='play'||G.mode==='home'){
  const bl=G.cc;if(bl&&bl.mesh)bl.mesh.rotation.y=0;
 }
}
const domeMesh=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),mkDomeMat(0x8fd4ff));domeMesh.visible=false;scene.add(domeMesh);

/* ---------- troops: repairers, missile teams, gun crews and snipers ---------- */
ICON.trp='<path d="M4 15a8 8 0 0116 0v1H4z"/><rect x="3" y="17" width="18" height="3" rx="1"/>';
ICON.tms='<path d="M3 18l11-6 2 3-11 6z"/><path d="M14 12l6-4-2 7z"/><circle cx="6" cy="6" r="2.4"/>';
ICON.tmg='<path d="M2 13h11l2-2h7v3h-6l-2 3H9l-1 4H5l1-4H2z"/>';
ICON.tsn='<circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6" stroke="currentColor" stroke-width="2"/>';
const TR={rep:{n:'REPAIRER',ic:'trp',cost:35,sz:1,d:'Heals damaged buildings slowly. No credits needed.'},
 msl:{n:'MISSILE TEAM',ic:'tms',cost:160,sz:3,d:'Kneeling gunner and two loaders. Homing missiles.'},
 mg:{n:'GUN CREW',ic:'tmg',cost:120,sz:2,d:'Gunner and loader behind sandbags. Fast fire.'},
 snp:{n:'SNIPER',ic:'tsn',cost:140,sz:1,d:'Long range. Marks targets so every shot on them hits harder.'}};
const TCAP_COST=[150,260,400,580],TSC=1.65;
let TROOPS=[];const TG=new THREE.Group();scene.add(TG);
const tUsed=()=>TROOPS.reduce((a,t)=>a+TR[t.k].sz,0),tCap=()=>30+10*(G.tcl||0);
const tsRing=new THREE.Mesh(new THREE.TorusGeometry(1,.05,6,28),new THREE.MeshBasicMaterial({color:0x5dff9a,fog:false}));tsRing.rotation.x=Math.PI/2;tsRing.visible=false;scene.add(tsRing);
const tsPool=[];for(let i=0;i<12;i++){const m=new THREE.Mesh(tsRing.geometry,tsRing.material);m.rotation.x=Math.PI/2;m.visible=false;scene.add(m);tsPool.push(m)}
const tpost=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.22,.5,4),new THREE.MeshBasicMaterial({color:0x5dff9a,fog:false,transparent:true,opacity:.7}));m.rotation.x=Math.PI;m.visible=false;scene.add(m);tpost.push(m)}
const markPool=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.07,6,24),new THREE.MeshBasicMaterial({color:0xff4d6a,fog:false}));m.rotation.x=Math.PI/2;m.visible=false;scene.add(m);markPool.push(m)}
function troopsReset(){for(const t of TROOPS)TG.remove(t.g);TROOPS=[];G.tcl=0;G.tdep=null;G.tsel=[];tsRing.visible=false}
/* ---- soldier model: built from joints so the figure has realistic proportions ---- */
const TCL={uni:0x555e47,uni2:0x464e3b,cov:0x4d5864,vest:0x2b3027,tan:0x85775a,green:0x3b5232,green2:0x56693c,helm:0x474f3d,hard:0xdcab2b,hv:0xc4651b,face:0x23272a,glass:0x33444e,boot:0x1b1917,glove:0x252525,metal:0x2a2d30,wood:0x4b3b2b,tube:0x373d33,tool:0x9aa2ac,sand:0x6f6548,brass:0xb8923a,olive:0x4a5535,refl:0xd7d9d4};
const HW=.06,SHW=.13;
function tLimb(P,a,b,r1,r2,col){const dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2],L=Math.hypot(dx,dy,dz)||1e-3;P.push(cyl(r1,r2,L,7,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,{r:[Math.atan2(dz,dy),0,-Math.asin(clamp(dx/L,-1,1))]}))}
function tSeg(P,a,b,w,d,col){const dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dy,dz)||1e-3;P.push(box(w,L,d,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,{r:[Math.atan2(dz,dy),0,0]}))}
function tBar(P,a,b,w,h,col){const dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dy,dz)||1e-3;P.push(box(w,h,L,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,{r:[Math.atan2(-dy,dz),0,0]}))}
const aG=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
function swingArms(J,ph,mv){for(const sx of[-1,1]){const q=-Math.sin(ph+(sx>0?Math.PI:0))*.45*mv,sh=[sx*SHW,.79,0],el=[sx*(SHW+.025),sh[1]-.13*Math.cos(q*.5),.13*Math.sin(q*.5)],ha=[sx*(SHW+.025),el[1]-.13*Math.cos(q*1.2+.12),el[2]+.13*Math.sin(q*1.2+.12)];
 if(sx<0){J.shL=sh;J.elL=el;J.haL=ha}else{J.shR=sh;J.elR=el;J.haR=ha}}}
function poseJ(nm,ph,kit){
 const J={};
 if(nm==='stand'||nm==='walk'){
  const mv=nm==='walk'?1:0;
  J.pel=[0,.52-.014*Math.abs(Math.sin(ph*2))*mv,0];J.chest=[0,.7,.02*mv];J.head=[0,.905,.035*mv];
  for(const sx of[-1,1]){
   const p=ph+(sx>0?Math.PI:0),a=Math.sin(p)*.5*mv,c=a-.42*mv*Math.max(0,Math.cos(p)),hp=[sx*HW,.5,0],kn=[sx*HW,hp[1]-.235*Math.cos(a),.235*Math.sin(a)],an=[sx*HW,Math.max(.045,kn[1]-.225*Math.cos(c)),kn[2]+.225*Math.sin(c)];
   if(sx<0){J.hL=hp;J.kL=kn;J.aL=an}else{J.hR=hp;J.kR=kn;J.aR=an}
  }
  swingArms(J,ph,mv);const A=kit.arms||'swing';
  if(A==='rifle'){J.shR=[SHW,.79,0];J.elR=[.15,.66,.04];J.haR=[.07,.68,.2];J.elL=[-.14,.68,.14];J.haL=[-.03,.67,.34];J.shL=[-SHW,.79,0];const a=[.09,.72,.02],d=aG(a,J.haL,1),L=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);J.rf=[a,[a[0]+(d[0]-a[0])/L*(kit.rl||.72),a[1]+(d[1]-a[1])/L*(kit.rl||.72),a[2]+(d[2]-a[2])/L*(kit.rl||.72)]]}
  else if(A==='carry'){J.shR=[SHW,.79,0];J.shL=[-SHW,.79,0];J.elR=[.16,.66,.07];J.haR=[.06,.62,.21];J.elL=[-.16,.66,.07];J.haL=[-.06,.62,.21]}
  else if(A==='shoulder'){J.elR=[.2,.68,-.02];J.haR=[.12,.75,.04];J.tb=[[.12,.67,-.3],[.12,.75,.62]]}
 }else if(nm==='kneelAim'){
  Object.assign(J,{pel:[0,.33,-.02],chest:[0,.51,.03],head:[0,.72,.08],hL:[-.06,.33,0],kL:[-.07,.35,.2],aL:[-.07,.06,.24],hR:[.06,.33,-.04],kR:[.06,.04,-.02],aR:[.06,.045,-.25],
   shL:[-.13,.6,.04],shR:[.13,.6,.03],elL:[-.1,.58,.2],haL:[.04,.67,.34],elR:[.19,.5,.07],haR:[.12,.58,.14],tb:[[.12,.54,-.2],[.12,.93,.61]]});
 }else if(nm==='kneelTool'){
  Object.assign(J,{pel:[0,.33,0],chest:[0,.5,.1],head:[0,.7,.2],hL:[-.06,.33,0],kL:[-.07,.35,.2],aL:[-.07,.06,.24],hR:[.06,.33,-.04],kR:[.06,.04,-.02],aR:[.06,.045,-.25],
   shL:[-.13,.59,.11],shR:[.13,.59,.11],elL:[-.12,.48,.2],haL:[-.03,.4,.32],elR:[.15,.48,.2],haR:[.05,.38,.34]});
  if(kit.torch)J.tl=[[.04,.4,.3],[.04,.3,.52]];
 }else if(nm==='prone'){
  Object.assign(J,{pel:[0,.1,-.22],chest:[0,.135,.06],head:[0,.21,.2],hL:[-.07,.09,-.3],kL:[-.09,.07,-.58],aL:[-.11,.05,-.84],hR:[.07,.09,-.3],kR:[.09,.07,-.58],aR:[.11,.05,-.84],
   shL:[-.14,.15,.08],shR:[.14,.15,.08],elL:[-.21,.05,.17],haL:[-.03,.1,.34],elR:[.2,.05,.03],haR:[.03,.15,0],rf:[[.03,.16,-.06],[.03,.2,.95]]});
 }
 return J;
}
function dress(J,kit,th){
 const P=[],C=TCL,uni=C[kit.uni||'uni'],uni2=kit.uni?C[kit.uni]:C.uni2;
 for(const [h,k,a] of [[J.hL,J.kL,J.aL],[J.hR,J.kR,J.aR]]){
  tLimb(P,h,k,.064,.047,uni);tLimb(P,k,a,.046,.034,uni2);
  P.push(box(.082,.07,.19,C.boot,a[0],a[1]-.012,a[2]+.045),box(.07,.03,.06,C.glove,k[0],k[1]+.0,k[2]+.04));
 }
 const th2=Math.atan2(J.chest[2]-J.pel[2],J.chest[1]-J.pel[1]),T=(lx,ly,lz)=>{const s=Math.sin(th2),c=Math.cos(th2);return[J.chest[0]+lx,J.chest[1]+ly*c-lz*s,J.chest[2]+ly*s+lz*c]};
 P.push(box(.25,.13,.15,uni2,J.pel[0],J.pel[1],J.pel[2],{r:[th2,0,0]}));
 tSeg(P,J.pel,J.chest,.27,.15,uni);
 const up=T(0,.06,0);tSeg(P,[J.pel[0],J.pel[1]+.07,J.pel[2]+(J.chest[2]-J.pel[2])*.3],[up[0],up[1]+.04,up[2]],.32,.2,C[kit.vest||'vest']);
 const pb=(lx,ly,lz,w,h,d,col)=>{const q=T(lx,ly,lz);P.push(box(w,h,d,col,q[0],q[1],q[2],{r:[th2,0,0]}))};
 for(const x of[-.075,0,.075])pb(x,-.03,.105,.055,.08,.04,C.metal);
 pb(0,-.15,.07,.27,.045,.17,C.vest);pb(-.15,-.13,.02,.05,.1,.06,C.vest);
 if(kit.vest==='hv'){pb(-.065,.02,.098,.026,.22,.01,C.refl);pb(.065,.02,.098,.026,.22,.01,C.refl)}
 if(kit.pack==='ruck'){pb(0,.02,-.15,.24,.28,.14,C.olive);pb(0,.17,-.14,.2,.05,.12,C.olive);pb(-.09,-.02,-.23,.05,.12,.04,C.vest);pb(.09,-.02,-.23,.05,.12,.04,C.vest)}
 else if(kit.pack==='tool'){pb(0,-.02,-.14,.24,.17,.1,C.hv);pb(0,.1,-.16,.07,.12,.07,C.tool);pb(.0,-.02,-.2,.1,.04,.03,C.metal)}
 else if(kit.pack==='radio'){pb(.0,.0,-.12,.2,.2,.08,C.vest);pb(.07,.17,-.13,.012,.012,.3,C.metal)}
 for(const sh of[J.shL,J.shR])P.push(sph(.05,C[kit.vest||'vest'],sh[0],sh[1]+.012,sh[2]));
 const hd=J.head;P.push(cyl(.034,.04,.06,6,C.face,hd[0],hd[1]-.07,hd[2]-.005),sph(.058,C.face,hd[0],hd[1],hd[2]),box(.105,.03,.03,C.glass,hd[0],hd[1]+.006,hd[2]+.052));
 if(kit.hat==='hard')P.push(sph(.066,C.hard,hd[0],hd[1]+.016,hd[2],{s:[1,.74,1.1]}),cyl(.095,.095,.01,10,C.hard,hd[0],hd[1]+.0,hd[2]+.012));
 else if(kit.hat==='boonie')P.push(sph(.062,C.green,hd[0],hd[1]+.02,hd[2],{s:[1,.7,1]}),cyl(.11,.11,.01,12,C.green,hd[0],hd[1]+.012,hd[2]));
 else P.push(sph(.068,C.helm,hd[0],hd[1]+.017,hd[2]-.004,{s:[1,.82,1.13]}),cyl(.073,.076,.012,10,C.helm,hd[0],hd[1]-.002,hd[2]-.004),box(.04,.035,.035,C.metal,hd[0],hd[1]+.032,hd[2]+.065));
 for(const [s,e,h,sx] of[[J.shL,J.elL,J.haL,-1],[J.shR,J.elR,J.haR,1]]){tLimb(P,s,e,.04,.032,uni2);tLimb(P,e,h,.033,.027,uni2);P.push(sph(.034,C.glove,h[0],h[1],h[2]))}
 if(J.rf&&(kit.wp==='rifle'||kit.wp==='mg'||kit.wp==='sniper')){
  const [a,b]=J.rf,sn=kit.wp==='sniper',mg=kit.wp==='mg';
  tBar(P,a,b,sn?.036:mg?.05:.042,sn?.05:mg?.075:.06,C.metal);
  tBar(P,[a[0],a[1]-.015,a[2]-.14],[a[0],a[1]-.01,a[2]+.05],.04,.075,C.wood);
  const m=aG(a,b,.38);P.push(box(.03,.09,.05,C.metal,m[0],m[1]-.07,m[2]));
  if(sn){const q=aG(a,b,.3);P.push(cyl(.026,.026,.24,8,C.metal,q[0],q[1]+.05,q[2],{r:[Math.PI/2,0,0]}));const t=aG(a,b,1);P.push(cyl(.02,.02,.2,6,C.metal,t[0],t[1],t[2]+.06,{r:[Math.PI/2,0,0]}));
   const f=aG(a,b,.8);tLimb(P,[f[0],f[1]-.01,f[2]],[f[0]-.07,f[1]-.1,f[2]+.06],.01,.01,C.metal);tLimb(P,[f[0],f[1]-.01,f[2]],[f[0]+.07,f[1]-.1,f[2]+.06],.01,.01,C.metal)}
  if(mg){const f=aG(a,b,.75);tLimb(P,[f[0],f[1]-.02,f[2]],[f[0]-.09,f[1]-.14,f[2]+.05],.012,.012,C.metal);tLimb(P,[f[0],f[1]-.02,f[2]],[f[0]+.09,f[1]-.14,f[2]+.05],.012,.012,C.metal);
   const c=aG(a,b,.28);P.push(box(.1,.1,.15,C.olive,c[0]-.09,c[1]-.04,c[2]),box(.025,.025,.04,C.brass,c[0]-.05,c[1]+.005,c[2]),box(.025,.025,.04,C.brass,c[0]-.03,c[1]+.012,c[2]),box(.025,.025,.04,C.brass,c[0]-.012,c[1]+.016,c[2]))}
 }
 if(kit.wp==='sling'){tBar(P,[.05,.5,-.2],[.05,.98,-.22],.04,.05,C.metal)}
 if(J.tb){tLimb(P,J.tb[1],J.tb[0],.062,.062,C.tube);tLimb(P,aG(J.tb[0],J.tb[1],.04),J.tb[0],.078,.078,C.metal);P.push(box(.03,.06,.07,C.metal,J.tb[0][0]+.0,aG(J.tb[0],J.tb[1],.55)[1]+.075,aG(J.tb[0],J.tb[1],.55)[2]))}
 if(J.tl){tLimb(P,J.tl[0],J.tl[1],.016,.016,C.tool);P.push(cyl(.02,.02,.22,6,C.tool,.0,.62,-.2,{r:[0,0,0]}))}
 if(kit.gh){let sd=7;const rn=()=>(sd=(sd*9301+49297)%233280)/233280;for(let i=0;i<20;i++){const q=T((rn()-.5)*.3,(rn()-.35)*.26,-.1-rn()*.07);P.push(box(.1+rn()*.06,.02,.07+rn()*.04,rn()<.5?C.green:C.green2,q[0],q[1],q[2],{r:[th2+(rn()-.5),rn()-.5,rn()-.5]}))}
  for(let i=0;i<7;i++)P.push(box(.08,.018,.06,rn()<.5?C.green:C.green2,hd[0]+(rn()-.5)*.1,hd[1]+.04+rn()*.03,hd[2]-.02+(rn()-.5)*.08,{r:[rn()-.5,rn()*3,rn()-.5]}))}
 return merge(P,true).lit;
}
const KITS={rep:{uni:'cov',hat:'hard',vest:'hv',pack:'tool'},sht:{hat:'helm',vest:'tan',pack:'radio',arms:'shoulder'},ldr:{hat:'helm',vest:'vest',pack:'ruck',wp:'sling'},ldrc:{hat:'helm',vest:'vest',pack:'ruck',wp:'sling',arms:'carry'},
 mgg:{hat:'helm',vest:'tan',wp:'mg',arms:'rifle',rl:.62},mga:{hat:'helm',vest:'vest',pack:'ruck',wp:'sling'},mgac:{hat:'helm',vest:'vest',pack:'ruck',wp:'sling',arms:'carry'},
 snp:{uni:'green',hat:'boonie',vest:'green',gh:1,wp:'sniper',arms:'rifle',rl:.95}};
const TFC={};
function setP(m,kn,pose,i){const key=kn+pose+(i|0),kit=KITS[kn];let g=TFC[key];if(!g){const k2=Object.assign({},kit);if(pose==='kneelTool'&&kn==='rep')k2.torch=1;if(pose==='kneelTool'&&kn==='mga')k2.wp=null;g=TFC[key]=dress(poseJ(pose,(i|0)/6*TAU,k2),k2)}
 if(m.geometry!==g)m.geometry=g}
let _misG=null,_crG=null,_sbG=null,_stG=null;
const misGeo=()=>_misG||(_misG=merge([cyl(.042,.042,.5,8,0xc4cad2,0,0,0,{r:[Math.PI/2,0,0]}),cone(.045,.14,8,0xd9482a,0,0,.32,{r:[Math.PI/2,0,0]}),box(.14,.012,.1,0x8a929c,0,0,-.2),box(.012,.14,.1,0x8a929c,0,0,-.2)],true).lit);
const crateGeo=()=>_crG||(_crG=merge([box(.4,.2,.26,0x45522f,0,.1,0),box(.42,.03,.28,0x38432a,0,.215,0),box(.06,.205,.27,0x2a301f,-.13,.1,0),box(.06,.205,.27,0x2a301f,.13,.1,0),box(.1,.04,.06,0xd9482a,0,.24,0)],true).lit);
const sandGeo=()=>{if(_sbG)return _sbG;const P=[];for(let r=0;r<2;r++)for(let i=0;i<9;i++){const a=(i/8-.5)*2.5+(r?.14:0),x=Math.sin(a)*.72,z=Math.cos(a)*.72-.05;P.push(box(.27,.13,.16,TCL.sand,x,.065+r*.12,z,{r:[0,a+.02*i%.1,0]}))}return _sbG=merge(P,true).lit};
const ammoGeo=()=>_stG||(_stG=merge([box(.16,.11,.1,TCL.olive,0,.055,0),box(.17,.02,.11,0x383f28,0,.12,0),box(.05,.02,.02,TCL.brass,0,.13,0)],true).lit);
const mkMan=(kn,pose,i)=>{const m=new THREE.Mesh(frame0(),matLit);m.castShadow=QL===2;setP(m,kn,pose,i||0);return m};
let _f0=null;const frame0=()=>_f0||(_f0=new THREE.BufferGeometry());
function landOK(x,z){return hasCell(Math.floor(x/CELL),Math.floor(z/CELL))}
function freeSpot(x,z,self,extra){if(!landOK(x,z)||G.occ.get(Math.floor(x/CELL)+','+Math.floor(z/CELL)))return false;for(const t of TROOPS){if(t===self||t.k==='rep')continue;const q=t.dest||t;if((q.x-x)**2+(q.z-z)**2<4.4)return false}if(extra)for(const q of extra)if((q[0]-x)**2+(q[1]-z)**2<4.4)return false;return true}
function trainTroop(k,x,z){
 const u=TR[k];if(G.mode!=='play'||G.demo)return false;
 if(tUsed()+u.sz>tCap()){toast('Troop limit reached. Raise it in the TROOPS tab.');sfx('bad');return false}
 if(u.cost>G.credits){sfx('bad');return false}
 const c=G.cc,t={k,g:new THREE.Group(),yaw:0,ty:0,anim:Math.random()*6,state:'idle',cd:0,sc:0,dest:null,sp:3.2};
 t.g.scale.setScalar(TSC);
 if(k==='rep'){
  const a=Math.random()*TAU;t.x=c.x+Math.cos(a)*2.3;t.z=c.z+Math.sin(a)*2.3;if(!landOK(t.x,t.z)){t.x=c.x+1.8;t.z=c.z}
  t.hx=c.x+Math.cos(a)*2.6;t.hz=c.z+Math.sin(a)*2.6;t.m=mkMan('rep','stand');t.g.add(t.m);t.tgt=null;t.sp=3.4;t.post=false;
 }else{
  if(x===undefined||!freeSpot(x,z)){toast('Tap free land to deploy there.');return false}
  t.x=x;t.z=z;t.tg=null;t.scan=0;t.rec=0;t.men={};
  if(k==='msl'){t.loaded=false;t.rel=-1;t.rng=34;t.crate=new THREE.Mesh(crateGeo(),matLit);t.g.add(t.crate);
   t.men={s:mkMan('sht','kneelAim'),a:mkMan('ldr','stand'),b:mkMan('ldr','stand')};t.mis=new THREE.Mesh(misGeo(),matLit);t.mis.visible=false;t.g.add(t.mis)}
  else if(k==='mg'){t.rng=25;t.ammo=0;t.rel=0;t.fcd=0;t.sand=new THREE.Mesh(sandGeo(),matLit);t.g.add(t.sand);t.box=new THREE.Mesh(ammoGeo(),matLit);t.box2=new THREE.Mesh(ammoGeo(),matLit);t.g.add(t.box,t.box2);
   t.men={g:mkMan('mgg','prone'),a:mkMan('mga','kneelTool')};t.ammo=0;t.rel=0}
  else{t.rng=46;t.aim=0;t.men={s:mkMan('snp','prone')};t.mk=null}
  for(const n in t.men)t.g.add(t.men[n]);
 }
 G.credits-=u.cost;TROOPS.push(t);TG.add(t.g);t.g.position.set(t.x,gAt(t.x,t.z),t.z);
 puff(t.x,gAt(t.x,t.z)+.4,t.z,8,2,0xd8dee8,.5,.5);ringFx(t.x,gAt(t.x,t.z)+.2,t.z,1.6,0x5dff9a,.5,1);sfx('good');
 note(u.n+' deployed','g');return true;
}
function disband(t){const i=TROOPS.indexOf(t);if(i<0)return;TROOPS.splice(i,1);TG.remove(t.g);G.credits+=Math.round(TR[t.k].cost*.6);puff(t.x,gAt(t.x,t.z)+.4,t.z,8,2,0xd8dee8,.5,.5)}
function buyTcap(){const l=G.tcl||0;if(l>=TCAP_COST.length)return;const c=TCAP_COST[l];if(c>G.credits){sfx('bad');return}G.credits-=c;G.tcl=l+1;sfx('good');note('Troop limit '+tCap(),'g')}
function troopAt(x,z){let b=null,bd=1.7*1.7;for(const t of TROOPS){const d=(t.x-x)**2+(t.z-z)**2;if(d<bd){bd=d;b=t}}return b}
/* send troops to a spot: they spread out in a loose formation around it */
function orderMove(list,x,z){
 const slots=[[0,0]];for(let r=1;r<4;r++)for(let i=0;i<r*6;i++){const a=i/(r*6)*TAU;slots.push([Math.cos(a)*r*2.3,Math.sin(a)*r*2.3])}
 let n=0,si=0;const taken=[];
 for(const t of list){
  while(si<slots.length){const q=slots[si++],px=x+q[0],pz=z+q[1];
   if(t.k==='rep'?landOK(px,pz):freeSpot(px,pz,t,taken)){if(t.k==='rep'){t.hx=px;t.hz=pz;t.post=true}else{t.dest={x:px,z:pz};taken.push([px,pz])}n++;break}}
 }
 if(!n)toast('Needs free land.');else{sfx('blip')}
 return n;
}
function walkTo(t,gx,gz,dt){
 const dx=gx-t.x,dz=gz-t.z,d=Math.hypot(dx,dz);if(d<.12)return true;
 const st=Math.min(d,t.sp*dt),nx=t.x+dx/d*st,nz=t.z+dz/d*st;
 if(landOK(nx,nz)){t.x=nx;t.z=nz}else if(landOK(nx,t.z))t.x=nx;else if(landOK(t.x,nz))t.z=nz;
 t.ty=Math.atan2(dx,dz);return false;
}
function turnTo(t,dt,r){t.yaw+=clamp(wrapA(t.ty-t.yaw),-r*dt,r*dt)}
const wf=t=>Math.floor(t.anim*7)%6;
function crewMove(t,dt){if(!t.dest)return false;t.anim+=dt;if(walkTo(t,t.dest.x,t.dest.z,dt)){t.dest=null;return false}return true}
function updRepairer(t,dt){
 t.anim+=dt;t.cd-=dt;let working=false,moving=false;
 if(t.cd<=0){
  t.cd=.5;let best=null,bs=1e9;const px=t.post?t.hx:t.x,pz=t.post?t.hz:t.z;
  for(const s of G.S){if(s.hp>=s.maxhp-.5)continue;let n=0;for(const o of TROOPS)if(o!==t&&o.k==='rep'&&o.tgt===s)n++;
   const sc=s.hp/s.maxhp*10+Math.hypot(s.x-px,s.z-pz)*.12+n*6;if(sc<bs){bs=sc;best=s}}
  if(!t.tgt||!t.tgt.alive||t.tgt.hp>=t.tgt.maxhp-.5||(best&&best!==t.tgt&&t.state!=='work'))t.tgt=best;
 }
 const s=t.tgt;
 if(s&&s.alive&&s.hp<s.maxhp-.5){
  const dx=t.x-s.x,dz=t.z-s.z,d=Math.hypot(dx,dz)||1,r=s.w*CELL*.5+.55;
  if(d>r+.35){t.state='go';moving=!walkTo(t,s.x+dx/d*r,s.z+dz/d*r,dt)}
  else{
   t.state='work';working=true;t.ty=Math.atan2(-dx,-dz);
   s.hp=Math.min(s.maxhp,s.hp+Math.max(5,s.maxhp*.035)*dt);
   const tx=t.x+Math.sin(t.yaw)*.6,tz=t.z+Math.cos(t.yaw)*.6,ty=gAt(t.x,t.z)+.5;
   t.sc-=dt;if(t.sc<=0){t.sc=.1;puff(tx,ty,tz,2,1.8,0xffc060,.25,.3,2);if(Math.random()<.25)puff(s.x+rnd(-.5,.5),s.y+1.3,s.z+rnd(-.5,.5),1,.6,GN,.5,.9,0,1.4)}
   lampAdd(tx,ty,tz,0xbfe8ff,.9,.8);
  }
 }else{t.state='idle';t.tgt=null;moving=!walkTo(t,t.hx,t.hz,dt)}
 turnTo(t,dt,7);
 const gy=gAt(t.x,t.z);t.g.position.set(t.x,gy,t.z);t.g.rotation.y=t.yaw;
 if(working)setP(t.m,'rep','kneelTool',0);else if(moving){setP(t.m,'rep','walk',wf(t));t.g.position.y+=Math.abs(Math.sin(t.anim*7*Math.PI))*.02}else setP(t.m,'rep','stand',0);
}
const MSL_RT=2.7,MSL_DMG=62;
function updMissileTeam(t,dt){
 t.anim+=dt;t.scan-=dt;t.cd-=dt;t.rec=Math.max(0,t.rec-dt*3);
 const gy=gAt(t.x,t.z),M=t.men,s=M.s,A=M.a,B=M.b,w=wf(t);
 if(crewMove(t,dt)){
  turnTo(t,dt,4);t.g.rotation.y=t.yaw;t.g.position.set(t.x,gy,t.z);t.mis.visible=false;t.crate.visible=false;
  for(const [m,x,z,kn,pz] of[[s,0,0,'sht',0],[A,.55,-.6,'ldr',3],[B,-.55,-.6,'ldr',0]]){m.position.set(x,0,z);m.rotation.set(0,0,0);setP(m,kn,'walk',(w+pz)%6)}
  return;
 }
 t.crate.visible=true;t.g.position.set(t.x,gy,t.z);
 if(t.scan<=0){t.scan=.25;let b=null,bd=t.rng*t.rng;for(const e of G.E){const d=(e.x-t.x)**2+(e.z-t.z)**2;if(d<bd){bd=d;b=e}}t.tg=b}
 if(t.tg&&!t.tg.alive)t.tg=null;
 if(t.tg)t.ty=Math.atan2(t.tg.x-t.x,t.tg.z-t.z);
 turnTo(t,dt,2.6);t.g.rotation.y=t.yaw;
 if(!t.loaded&&t.rel<0)t.rel=0;
 if(t.rel>=0){t.rel+=dt/MSL_RT;if(t.rel>=1){t.rel=-1;t.loaded=true}}
 if(t.loaded&&t.tg&&t.cd<=0&&Math.abs(wrapA(t.ty-t.yaw))<.22){
  t.loaded=false;t.cd=MSL_RT;t.rec=1;t.rel=0;t.g.updateMatrixWorld(true);
  const mz=new THREE.Vector3(.12,.95,.66).applyMatrix4(t.g.matrixWorld),bk=new THREE.Vector3(.12,.55,-.3).applyMatrix4(t.g.matrixWorld);
  shoot({kind:'mis',x:mz.x,y:mz.y,z:mz.z,vx:0,vy:9,vz:0,sp:12,life:5,dmg:MSL_DMG,dt:'m',src:null,home:t.tg,splash:2.6,col:0xff8a5a});
  puff(mz.x,mz.y,mz.z,4,2,0xffaa77,.7,.3);puff(bk.x,bk.y,bk.z,8,3,0xd8d8d0,.9,.7,1);puff(bk.x,bk.y,bk.z,3,2,0xffd9a0,.5,.2);flashLight(mz.x,mz.y,mz.z,0xffb060,1.2);sfx('mis');
 }
 s.position.set(0,0,-.1*t.rec);setP(s,'sht','kneelAim',0);s.rotation.set(0,0,0);
 const Rx=.52,Rz=-.5,Cx=-.85,Cz=-.8,Hx=-.3,Hz=-.72,Lx=.2,Lz=-.45;
 t.crate.position.set(Cx-.2,0,Cz-.05);t.crate.rotation.y=.4;
 const lerp=(a,b,k)=>a+(b-a)*k,sm=k=>k*k*(3-2*k);
 const place=(m,x,z,fx,fz,kn,pose,i)=>{m.position.set(x,0,z);m.rotation.set(0,Math.atan2(fx,fz),0);setP(m,kn,pose,i)};
 const prop=t.mis;let pv=false;
 if(t.rel<0){place(A,Rx,Rz,0,1,'ldr','stand',0);place(B,Cx,Cz,.5,1,'ldr','stand',0);pv=t.loaded;prop.position.set(.12,.82,.38);prop.rotation.set(-.45,0,0)}
 else{
  const p=t.rel;
  if(p<.18){place(A,Rx,Rz,0,1,'ldr','stand',0);place(B,Cx,Cz,.6,1,'ldr','stand',0);B.rotation.x=.55*Math.sin(Math.PI*p/.18);if(p>.09){pv=true;prop.position.set(Cx+.1,.4,Cz+.14);prop.rotation.set(0,1.2,0)}}
  else if(p<.45){const k=sm((p-.18)/.27),x=lerp(Cx,Hx,k),z=lerp(Cz,Hz,k);place(A,Rx,Rz,0,1,'ldr','stand',0);place(B,x,z,Hx-Cx,Hz-Cz,'ldrc','walk',w);pv=true;prop.position.set(x+.02,.6,z+.16);prop.rotation.set(0,1.57,0)}
  else if(p<.62){const k=sm((p-.45)/.17),x=lerp(Rx,Lx,k),z=lerp(Rz,Lz,k);place(B,Hx,Hz,.6,.2,'ldrc','stand',0);place(A,x,z,Lx-Rx,Lz-Rz,'ldr','walk',w);pv=true;prop.position.set(Hx+.02,.6,Hz+.16);prop.rotation.set(0,1.57,0)}
  else if(p<.8){const k=sm((p-.62)/.18);place(B,Hx,Hz,.6,.2,'ldr','stand',0);place(A,Lx,Lz,0,1,'ldrc','stand',0);A.rotation.x=.3*Math.sin(Math.PI*k);pv=true;
   prop.position.set(lerp(Hx+.02,.12,k),lerp(.6,.82,k),lerp(Hz+.16,.38,k));prop.rotation.set(-.45*k,1.57*(1-k),0)}
  else{const k=sm((p-.8)/.2),x=lerp(Lx,Rx,k),z=lerp(Lz,Rz,k),bx=lerp(Hx,Cx,k),bz=lerp(Hz,Cz,k);place(A,x,z,Rx-Lx,Rz-Lz,'ldr','walk',w);place(B,bx,bz,Cx-Hx,Cz-Hz,'ldr','walk',(w+3)%6);pv=true;prop.position.set(.12,.82,.38);prop.rotation.set(-.45,0,0)}
 }
 prop.visible=pv;
}
/* gun crew: gunner lies behind sandbags, loader swaps the ammo box */
function updGunCrew(t,dt){
 t.anim+=dt;t.scan-=dt;t.fcd-=dt;t.rec=Math.max(0,t.rec-dt*8);
 const gy=gAt(t.x,t.z),G1=t.men.g,A=t.men.a,w=wf(t);
 if(crewMove(t,dt)){
  turnTo(t,dt,4);t.g.rotation.y=t.yaw;t.g.position.set(t.x,gy,t.z);t.sand.visible=t.box.visible=t.box2.visible=false;
  G1.position.set(0,0,0);G1.rotation.set(0,0,0);setP(G1,'mgg','walk',w);A.position.set(.55,0,-.55);A.rotation.set(0,0,0);setP(A,'mga','walk',(w+3)%6);return;
 }
 t.sand.visible=t.box.visible=true;t.g.position.set(t.x,gy,t.z);
 if(t.scan<=0){t.scan=.25;let b=null,bd=t.rng*t.rng;for(const e of G.E){const d=(e.x-t.x)**2+(e.z-t.z)**2;if(d<bd){bd=d;b=e}}t.tg=b}
 if(t.tg&&!t.tg.alive)t.tg=null;
 if(t.tg)t.ty=Math.atan2(t.tg.x-t.x,t.tg.z-t.z);
 turnTo(t,dt,2.8);t.g.rotation.y=t.yaw;
 if(t.ammo<=0&&t.rel<=0)t.rel=.001;
 if(t.rel>0){t.rel+=dt/2.2;if(t.rel>=1){t.rel=0;t.ammo=26}}
 if(t.ammo>0&&t.tg&&t.fcd<=0&&Math.abs(wrapA(t.ty-t.yaw))<.18){
  t.fcd=.11;t.ammo--;t.rec=1;t.g.updateMatrixWorld(true);
  const mz=new THREE.Vector3(0,.2,.85).applyMatrix4(t.g.matrixWorld),v=aimV(mz.x,mz.y,mz.z,t.tg,62),sp=1.6;
  shoot({kind:'bul',x:mz.x,y:mz.y,z:mz.z,vx:v[0]+rnd(-sp,sp),vy:v[1]+rnd(-sp,sp),vz:v[2]+rnd(-sp,sp),life:t.rng/62+.3,dmg:8,dt:'k',src:null,ab:null,col:0xffe38a});
  puff(mz.x,mz.y,mz.z,1,1,0xffd9a0,.3,.12);flashLight(mz.x,mz.y,mz.z,0xffc070,.5);sfx('gat');
 }
 G1.position.set(0,0,-.012*t.rec);G1.rotation.set(0,0,0);setP(G1,'mgg','prone',0);
 t.sand.position.set(0,0,0);t.box.position.set(.2,0,-.18);t.box.rotation.y=.3;
 const stk=[.95,0,-.55];
 t.box2.position.set(stk[0],0,stk[2]);t.box2.rotation.y=-.4;t.box2.visible=true;
 if(t.rel>0){
  const p=t.rel,mix=(a,b,k)=>a+(b-a)*k;let x=.55,z=-.15,fx=0,fz=-1,pose='kneelTool',kn='mga',ib=0;
  t.box.visible=p>.6;t.box2.visible=p<.3||p>=.6;
  if(p<.3){const k=p/.3;x=mix(.55,stk[0],k);z=mix(-.15,stk[2]+.12,k);fx=stk[0]-.55;fz=stk[2]+.12+.15;pose='walk';kn='mga';ib=w}
  else if(p<.6){x=stk[0];z=stk[2]+.12;fx=.3;fz=1;pose='stand';kn='mga'}
  else if(p<.9){const k=(p-.6)/.3;x=mix(stk[0],.55,k);z=mix(stk[2]+.12,-.15,k);fx=.55-stk[0];fz=-.15-stk[2]-.12;pose='walk';kn='mgac';ib=w}
  A.position.set(x,0,z);A.rotation.set(0,Math.atan2(fx,fz),0);setP(A,kn,pose,ib);
  if(p>=.3&&p<.6)A.rotation.x=.4*Math.sin((p-.3)/.3*Math.PI);
 }else{A.position.set(.55,0,-.15);A.rotation.set(0,-.3,0);setP(A,'mga','kneelTool',0);t.box.visible=true}
}
/* sniper: lies prone, aims, then fires one heavy shot and marks the target */
function updSniper(t,dt){
 t.anim+=dt;t.scan-=dt;t.cd-=dt;t.rec=Math.max(0,t.rec-dt*4);
 const gy=gAt(t.x,t.z),S1=t.men.s;t.g.position.set(t.x,gy,t.z);
 if(crewMove(t,dt)){turnTo(t,dt,4);t.g.rotation.y=t.yaw;S1.position.set(0,0,0);setP(S1,'snp','walk',wf(t));t.aim=0;return}
 if(t.scan<=0){t.scan=.3;let b=null,bs=-1;for(const e of G.E){const d=Math.hypot(e.x-t.x,e.z-t.z);if(d<t.rng){const sc=e.hp+(e.markT>G.t?-1e4:0)-d*.3;if(sc>bs){bs=sc;b=e}}}t.tg=b}
 if(t.tg&&!t.tg.alive)t.tg=null;
 if(t.tg)t.ty=Math.atan2(t.tg.x-t.x,t.tg.z-t.z);
 turnTo(t,dt,3);t.g.rotation.y=t.yaw;S1.rotation.set(0,0,0);S1.position.set(0,0,-.06*t.rec);setP(S1,'snp','prone',0);
 t.g.updateMatrixWorld(true);const mz=new THREE.Vector3(.03,.2,.98).applyMatrix4(t.g.matrixWorld);
 if(t.tg&&t.cd<=0&&Math.abs(wrapA(t.ty-t.yaw))<.1){
  t.aim+=dt;lampAdd(mz.x,mz.y,mz.z,0xff3030,.5,.6);
  if(t.aim>=.9){
   t.aim=0;t.cd=3.2;t.rec=1;const e=t.tg,v=aimV(mz.x,mz.y,mz.z,e,95);e.markT=G.t+5;
   shoot({kind:'bul',x:mz.x,y:mz.y,z:mz.z,vx:v[0],vy:v[1],vz:v[2],life:t.rng/95+.3,dmg:105,dt:'k',src:null,ab:null,col:0xfff2c0});
   puff(mz.x,mz.y,mz.z,3,2,0xd8d8d0,.5,.5);puff(mz.x,mz.y,mz.z,2,1.5,0xffd9a0,.4,.15);flashLight(mz.x,mz.y,mz.z,0xffc070,.9);sfx('can');
  }
 }else t.aim=0;
}
function updTroops(dt){
 if(!TROOPS.length){tsRing.visible=false;for(const m of tpost)m.visible=false;for(const m of markPool)m.visible=false;for(const m of tsPool)m.visible=false;return}
 for(const t of TROOPS){if(t.k==='rep')updRepairer(t,dt);else if(t.k==='msl')updMissileTeam(t,dt);else if(t.k==='mg')updGunCrew(t,dt);else updSniper(t,dt)}
 const sel=G.tsel||[],base=CAM.mode==='base';tsRing.visible=false;
 for(let i=0;i<tsPool.length;i++){const t=sel[i],m=tsPool[i];if(t&&base&&TROOPS.indexOf(t)>=0){m.visible=true;m.position.set(t.x,gAt(t.x,t.z)+.1,t.z);m.scale.setScalar(t.k==='msl'||t.k==='mg'?1.7:.9);m.rotation.z+=.03}else m.visible=false}
 let pi=0;for(const t of sel){if(!t||!base||pi>=tpost.length)break;const d=t.k==='rep'?(t.post?{x:t.hx,z:t.hz}:null):t.dest;if(d){const m=tpost[pi++];m.visible=true;m.position.set(d.x,gAt(d.x,d.z)+.6+Math.sin(G.t*4)*.08,d.z)}}
 for(let i=pi;i<tpost.length;i++)tpost[i].visible=false;
 let mi=0;for(const t of TROOPS){if(t.k==='snp'&&t.tg&&t.tg.alive&&t.tg.markT>G.t&&mi<markPool.length){const m=markPool[mi++],e=t.tg;m.visible=true;m.position.set(e.x,e.y,e.z);m.scale.setScalar(e.def.r*1.5+.4);m.rotation.z+=.06}}
 for(let i=mi;i<markPool.length;i++)markPool[i].visible=false;
}


/* ---------- enemy launch sites and the Strike Wing (fight back) ---------- */
const SITE_R=104,WING_COST=120,WING_CD=40,SITE_NAMES=['A','B','C'];
let SITES=[],WINGS=[],siteModel=null;
G.wingCD=0;
function sitesReset(){for(const s of SITES)scene.remove(s.g);for(const w of WINGS)for(const j of w.jets)scene.remove(j.g);SITES=[];WINGS=[];G.wingCD=0}
function mkSiteModel(){
 if(siteModel)return siteModel;
 const P=[cyl(3.4,4,.5,12,0x23272f,0,.25,0),cyl(2.4,2.9,.3,12,0x30353f,0,.65,0),cyl(1.05,1.45,4.4,10,0x3a3f4a,0,3,0),cone(1.05,1.9,10,0x5a616e,0,6.1,0),cyl(1.5,1.5,.2,10,0xff4d4d,0,3.9,0,{glow:1}),cone(.22,1.1,6,0xff4d4d,0,7.5,0,{glow:1})];
 for(const a of[0,1,2,3]){const x=Math.cos(a*1.5708+.78)*2.2,z=Math.sin(a*1.5708+.78)*2.2;P.push(box(.4,4,.4,0x2c3038,x,2.7,z),box(.9,.12,.12,0x454b57,x/2,4.3,z/2,{r:[0,-(a*1.5708+.78),0]}),box(.5,.5,.5,0x1c2026,x*1.25,.5,z*1.25))}
 return siteModel=merge(P);
}
function initSites(){
 if(!G.cc)return;
 const b0=drr(0,TAU);
 for(let i=0;i<3;i++){
  const ang=b0+i*TAU/3+drr(-.25,.25),s={i,ang,x:G.cc.x+Math.sin(ang)*SITE_R,z:G.cc.z+Math.cos(ang)*SITE_R,lvl:1,maxhp:650,hp:650,sup:0,dead:0,hit:99,up:90+i*15,g:null};
  const g=mkMesh(mkSiteModel(),true);g.scale.setScalar(2.1);g.position.set(s.x,GY+.4,s.z);g.rotation.y=ang;scene.add(g);s.g=g;SITES.push(s);
 }
}
function siteStat(s){s.maxhp=500+150*s.lvl}
function pickSite(){
 if(!SITES.length)return null;let tot=0;const w=SITES.map(s=>{const v=s.dead?0:s.sup>0?.25:1+.15*s.lvl;tot+=v;return v});if(tot<=0)return null;
 let r=dr()*tot;for(let i=0;i<SITES.length;i++){r-=w[i];if(r<=0){const s=SITES[i];s.mul=s.sup>0?.55:1+.1*(s.lvl-1);return s}}return null;
}
const wingGeo=()=>wingGeo._g||(wingGeo._g=merge([cone(.26,1.5,6,0x9aa4b2,0,0,.5,{r:[Math.PI/2,0,0]}),box(1.7,.06,.55,0x7b8594,0,0,-.05),box(.6,.05,.3,0x7b8594,0,.02,-.65),box(.06,.34,.3,0x7b8594,0,.15,-.62),box(.14,.14,.5,0xffb53d,0,0,-.85,{glow:1})]));
function launchWing(i){
 const s=SITES[i];if(!s||s.dead||G.wingCD>0||G.mode!=='play'||G.demo)return false;
 if(G.credits<WING_COST){sfx('bad');return false}
 G.credits-=WING_COST;G.wingCD=WING_CD;
 const cc=G.cc,dx=s.x-cc.x,dz=s.z-cc.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,jets=[];
 for(let k=0;k<3;k++){
  const g=mkMesh(wingGeo(),true);g.scale.setScalar(1.2);scene.add(g);
  const off=(k-1)*2.4,back=Math.abs(k-1)*2.2;
  jets.push({g,ox:-uz*off-ux*back,oz:ux*off-uz*back,fate:Math.random()<.14*s.lvl?'down':'ok',done:0});
 }
 WINGS.push({s,t:0,ux,uz,L,jets,sx:cc.x,sz:cc.z,hit:0});
 sfx('alarm');note('Strike Wing launched at site '+SITE_NAMES[i],'g');return true;
}
function updWings(dt){
 for(let wi=WINGS.length-1;wi>=0;wi--){
  const w=WINGS[wi];w.t+=dt;const sp=24,d=w.t*sp;let alive=0;
  for(const j of w.jets){
   if(j.done===2)continue;alive++;
   const x=w.sx+w.ux*d+j.ox,z=w.sz+w.uz*d+j.oz,y=9+Math.sin(w.t*2+j.ox)*.3;
   j.g.position.set(x,y,z);j.g.rotation.set(0,Math.atan2(w.ux,w.uz),Math.sin(w.t*3)*.12);
   if(j.fate==='down'&&!j.done&&d>w.L*.62){j.done=2;fireball(x,y,z,3.2,.7);smokeBall(x,y,z,3,1.4);puff(x,y,z,10,5,0xffb040,.6,.6);scene.remove(j.g);note('Wing aircraft shot down','w');continue}
   if(!j.done&&d>w.L-2){
    j.done=1;const S=w.s;
    for(let q=0;q<3;q++)fireball(S.x+rnd(-2.5,2.5),GY+rnd(1,4.5),S.z+rnd(-2.5,2.5),rnd(2.6,4.4),rnd(.6,1));
    smokeBall(S.x,GY+3,S.z,5,2.4);addShake(S.x,S.z,.6);sfx('boom');puff(S.x,GY+2,S.z,16,6,0xffb040,.7,.8);
    if(!S.dead)siteHit(S,150);
   }
   if(d>w.L+36){j.done=2;scene.remove(j.g)}
  }
  if(!alive){WINGS.splice(wi,1)}
 }
}
function siteHit(S,dmg){
 S.hp-=dmg;S.hit=0;S.sup=Math.max(S.sup,40);
 if(S.hp<=0&&!S.dead){
  S.dead=150;S.hp=0;S.g.visible=false;S.sup=0;
  for(let q=0;q<8;q++)fireball(S.x+rnd(-4,4),GY+rnd(.5,5),S.z+rnd(-4,4),rnd(3,6),rnd(.8,1.4));
  smokeBall(S.x,GY+3,S.z,8,4);addShake(S.x,S.z,1);
  G.credits+=150;addScore(300);toast('LAUNCH SITE '+SITE_NAMES[S.i]+' DESTROYED +150');note('Launch site '+SITE_NAMES[S.i]+' destroyed','g');
  if(SITES.every(s=>s.dead)){addScore(500);toast('AIR CORRIDOR CLEAR +500');note('All launch sites down','g')}
 }
}
function updSites(dt){
 if(G.demo||G.mode!=='play'){return}
 if(!SITES.length)initSites();
 G.wingCD=Math.max(0,G.wingCD-dt);
 for(const s of SITES){
  s.hit+=dt;if(s.sup>0)s.sup-=dt;
  if(s.dead){s.dead-=dt;if(s.dead<=0){s.dead=0;s.lvl=Math.max(1,s.lvl-1);siteStat(s);s.hp=s.maxhp*.6;s.g.visible=true;note('Launch site '+SITE_NAMES[s.i]+' rebuilt','w')}continue}
  s.up-=dt;if(s.up<=0){s.up=100;if(s.lvl<6){s.lvl++;const f=s.hp/s.maxhp;siteStat(s);s.hp=s.maxhp*f}}
  if(s.hit>20&&s.hp<s.maxhp)s.hp=Math.min(s.maxhp,s.hp+s.maxhp*.015*dt);
  const gl=s.sup>0?0x8a95a8:0xff4d4d;lampAdd(s.x,GY+6,s.z,gl,s.sup>0?.6:1.6,22);
  if(s.g.userData.glow)s.g.userData.glow.visible=s.sup<=0||Math.floor(G.t*3)%2===0;
 }
 updWings(dt);
}
