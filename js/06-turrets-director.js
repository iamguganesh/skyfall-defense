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
 const grp={alive:list.length,size:list.length,loss:G.losses},b=bear===undefined?drr(0,TAU):bear;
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
  director(dt);updConvoy(dt);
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
const domeMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial({color:0xaebbd0,transparent:true,opacity:.12,wireframe:true,depthWrite:false,fog:false}));domeMesh.visible=false;scene.add(domeMesh);
