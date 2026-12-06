'use strict';
/* ---------- particles (single draw call) ---------- */
let PMAX=[260,480,800][QL];
const PA={pos:null,col:null,siz:null};
const parts={px:null,py:null,pz:null,vx:null,vy:null,vz:null,l:null,ml:null,s:null,r:null,g:null,b:null,gr:null,n:0};
let pPoints,pGeo;
function initParticles(){
 PMAX=[260,480,800][QL];
 if(pPoints){scene.remove(pPoints);pGeo.dispose()}
 for(const k of['px','py','pz','vx','vy','vz','l','ml','s','r','g','b','gr'])parts[k]=new Float32Array(PMAX);
 pGeo=new THREE.BufferGeometry();
 PA.pos=new Float32Array(PMAX*3);PA.col=new Float32Array(PMAX*4);PA.siz=new Float32Array(PMAX);
 pGeo.setAttribute('position',new THREE.BufferAttribute(PA.pos,3));pGeo.setAttribute('aC',new THREE.BufferAttribute(PA.col,4));pGeo.setAttribute('aS',new THREE.BufferAttribute(PA.siz,1));
 pPoints=new THREE.Points(pGeo,pMat);pPoints.frustumCulled=false;scene.add(pPoints);parts.n=0;
}
const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uK:{value:600}},
 vertexShader:'attribute vec4 aC;attribute float aS;varying vec4 c;uniform float uK;void main(){c=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(aS*uK/max(-mv.z,1.),150.);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'varying vec4 c;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=p.x+p.y;if(d>1.)discard;gl_FragColor=vec4(c.rgb,c.a*(1.-d*.6));}'});
function puff(x,y,z,n,spd,col,size,life,grav,up){
 _c.set(col);
 for(let i=0;i<n;i++){
  const k=parts.n=(parts.n+1)%PMAX;
  const a=Math.random()*TAU,b=Math.random()*2-1,r=Math.sqrt(1-b*b),sp=spd*(.3+Math.random()*.7);
  parts.px[k]=x;parts.py[k]=y;parts.pz[k]=z;parts.vx[k]=Math.cos(a)*r*sp;parts.vy[k]=b*sp+(up||0);parts.vz[k]=Math.sin(a)*r*sp;
  parts.l[k]=parts.ml[k]=life*(.6+Math.random()*.6);parts.s[k]=size*(.7+Math.random()*.6);parts.r[k]=_c.r;parts.g[k]=_c.g;parts.b[k]=_c.b;parts.gr[k]=grav||0;
 }
}
function updParticles(dt){
 for(let i=0;i<PMAX;i++){
  const l=parts.l[i];
  if(l<=0){PA.siz[i]=0;continue}
  parts.l[i]=l-dt;const f=l/parts.ml[i];
  parts.vy[i]-=parts.gr[i]*dt;const dr=1-1.5*dt;parts.vx[i]*=dr;parts.vz[i]*=dr;
  parts.px[i]+=parts.vx[i]*dt;parts.py[i]+=parts.vy[i]*dt;parts.pz[i]+=parts.vz[i]*dt;
  PA.pos[i*3]=parts.px[i];PA.pos[i*3+1]=parts.py[i];PA.pos[i*3+2]=parts.pz[i];
  PA.col[i*4]=parts.r[i];PA.col[i*4+1]=parts.g[i];PA.col[i*4+2]=parts.b[i];PA.col[i*4+3]=f;PA.siz[i]=parts.s[i]*(.4+.6*f);
 }
 pGeo.attributes.position.needsUpdate=true;pGeo.attributes.aC.needsUpdate=true;pGeo.attributes.aS.needsUpdate=true;
}
/* ---------- projectiles (instanced) + beams (pooled) ---------- */
const PROJ=[];let PRMAX=[110,170,240][QL];
const projMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,.09,.8),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),240);
projMesh.frustumCulled=false;projMesh.count=0;projMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
projMesh.setColorAt(0,new THREE.Color(1,1,1));scene.add(projMesh);
const PK={bul:{s:[1,1,1]},shell:{s:[2.6,2.6,.9]},mis:{s:[1.8,1.8,1.5]},bolt:{s:[1.5,1.5,1.2]},bomb:{s:[3.6,3.6,1.5]}};
const _o=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0),_d=new THREE.Vector3(),_col=new THREE.Color();
function shoot(o){
 let p=null;for(const q of PROJ)if(!q.a){p=q;break}
 if(!p){if(PROJ.length>=PRMAX)return null;p={};PROJ.push(p)}
 Object.assign(p,{a:1,kind:'bul',x:0,y:0,z:0,vx:0,vy:0,vz:0,life:2,dmg:1,dt:'k',team:0,home:null,sp:0,splash:0,ab:null,src:null,tgt:null,grav:0,col:0xffffff,tr:0},o);
 return p;
}
const BEAMS=[];
const beamGeo=new THREE.BoxGeometry(1,1,1);
function beam(x1,y1,z1,x2,y2,z2,col,w,life){
 let b=null;for(const q of BEAMS)if(q.life<=0){b=q;break}
 if(!b){if(BEAMS.length>=16)return;b={m:new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})),life:0};scene.add(b.m);BEAMS.push(b)}
 const dx=x2-x1,dy=y2-y1,dz=z2-z1,len=Math.hypot(dx,dy,dz)||.01;
 b.m.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);b.m.lookAt(x2,y2,z2);b.m.scale.set(w,w,len);b.m.material.color.set(col);
 b.life=b.ml=life;b.w=w;b.m.visible=true;
}
function updBeams(dt){for(const b of BEAMS){if(b.life<=0)continue;b.life-=dt;if(b.life<=0){b.m.visible=false;continue}const f=b.life/b.ml;b.m.scale.x=b.m.scale.y=b.w*f;b.m.material.opacity=f}}
/* ---------- glow lamps: headlights, nav lights, engines (ONE draw call) ---------- */
const LMAX=200,LA={pos:new Float32Array(LMAX*3),col:new Float32Array(LMAX*4),siz:new Float32Array(LMAX),n:0};
const lampGeo=new THREE.BufferGeometry();
lampGeo.setAttribute('position',new THREE.BufferAttribute(LA.pos,3));lampGeo.setAttribute('aC',new THREE.BufferAttribute(LA.col,4));lampGeo.setAttribute('aS',new THREE.BufferAttribute(LA.siz,1));
const lampMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uK:{value:600}},
 vertexShader:pMat.vertexShader,
 fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=1.-d;float g=a*a;gl_FragColor=vec4(c.rgb*(.5+g),c.a*(.15+.85*g));}'});
const lampPts=new THREE.Points(lampGeo,lampMat);lampPts.frustumCulled=false;scene.add(lampPts);
const _lc=new THREE.Color();
function lampAdd(x,y,z,col,size,a){
 if(LA.n>=LMAX)return;const k=LA.n++;_lc.setHex(col);
 LA.pos[k*3]=x;LA.pos[k*3+1]=y;LA.pos[k*3+2]=z;LA.col[k*4]=_lc.r;LA.col[k*4+1]=_lc.g;LA.col[k*4+2]=_lc.b;LA.col[k*4+3]=a;LA.siz[k]=size;
}
/* ---------- shockwave rings (billboards, pooled) ---------- */
const RINGS=[],ringFxGeo=new THREE.RingGeometry(.82,1,6);
function ringFx(x,y,z,size,col,life,flat){
 let r=null;for(const q of RINGS)if(q.l<=0){r=q;break}
 if(!r){if(RINGS.length>=12)return;r={m:new THREE.Mesh(ringFxGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide})),l:0};r.m.visible=false;scene.add(r.m);RINGS.push(r)}
 r.m.position.set(x,y,z);r.m.material.color.set(col);r.l=r.ml=life||.45;r.s=size;r.flat=!!flat;r.m.visible=true;
 if(r.flat){r.m.rotation.set(-Math.PI/2,0,0)}
}
function updRings(dt){
 for(const r of RINGS){
  if(r.l<=0)continue;r.l-=dt;if(r.l<=0){r.m.visible=false;continue}
  const f=1-r.l/r.ml;r.m.scale.setScalar(r.s*(.15+f*.85));r.m.material.opacity=(1-f)*.9;if(!r.flat)r.m.quaternion.copy(camera.quaternion);
 }
}
/* land sections rise from below when bought */
const RISE=[];
function updRise(dt){
 for(let i=RISE.length-1;i>=0;i--){const r=RISE[i];r.t+=dt/.7;const k=Math.min(1,r.t),e=1-Math.pow(1-k,3);r.m.position.y=-7*(1-e);if(k>=1){r.m.position.y=0;RISE.splice(i,1)}}
}
/* camera shake, fades with distance from the core */
function addShake(x,z,amt){const c=G.cc,d=c?Math.hypot(x-c.x,z-c.z):0;G.shake=Math.max(G.shake,amt*clamp(1.2-d/70,0,1))}
/* ---------- game state ---------- */
const G={mode:'home',paused:false,demo:true,t:0,score:0,kills:0,credits:0,earned:0,losses:0,
 secs:new Map(),occ:new Map(),S:[],E:[],cc:null,sel:null,cam:'base',place:null,tab:0,expand:false,
 dome:0,guard:0,boss:0,storm:0,meteor:0,pf:1,radR:38,radAcc:0,dealt:{k:0,m:0,e:0},adapt:{k:0,m:0,e:0},
 ab:{dome:0,emp:0,strike:0,fix:0},armed:false,evLast:'',evNext:70,next:6,bossNext:330,wave:0,msgs:[],W:[],shake:0,
 ch:[],chP:{},noRep:0,noLoss:0,bestStreak:0,strong:{hp:0,n:'None'},newBP:[],stageMax:1,tick:0,groups:[],bossKills:0,steK:0};
const cellW=(i,j)=>[(i+.5)*CELL,(j+.5)*CELL];
const secOfCell=(i,j)=>[Math.floor((i+3)/SEC),Math.floor((j+3)/SEC)];
const hasCell=(i,j)=>{const s=secOfCell(i,j);return G.secs.has(secKey(s[0],s[1]))};
/* effective structure stats */
function stats(s){
 const b=ST[s.t],v=s.v?VAR[s.v]:null,L=s.lvl-1;
 const o={dmg:b.dmg*(1+.28*L),rate:b.rate*(v&&v.rate||1),rng:b.rng*(1+.06*L)*(v&&v.rngm||1),hp:b.hp*(1+.2*L)*(1+.05*tech('armor')),dt:v&&v.dt||b.dt};
 o.rng*=1+.04*tech('targ');
 if(s.y>0)o.rng*=1+Math.min(.18,s.y*.05); /* high ground sees further */
 return o;
}
function structCost(t,v){return Math.round(ST[t].cost*(v?VAR[v].cm:1)/5)*5}
function upCost(s){return Math.round(structCost(s.t,s.v)*(.7+.4*s.lvl)/5)*5}
const repTime=s=>Math.max(1.2,3-.4*(s.lvl-1));
function repCost(s){const m=s.maxhp-s.hp;return m<=0.5?0:Math.max(5,Math.round(structCost(s.t,s.v)*.5*(m/s.maxhp)/5)*5)}
function addSection(sx,sz,silent){
 const k=secKey(sx,sz);if(G.secs.has(k))return;
 const m=sectionMesh(sx,sz);land.add(m);G.secs.set(k,m);rebuildGrid();
 if(!silent){m.position.y=-7;RISE.push({m,t:0})}
 if(!silent){puff(sx*SW,terrH(sx*SW,sz*SW)+.5,sz*SW,30,6,0xb89c6a,.5,.9,0,3);sfx('exp')}
 G.stageMax=Math.max(G.stageMax,stageOf(G.secs.size));
}
function rebuildGrid(){
 const pts=[];
 for(const k of G.secs.keys()){
  const [sx,sz]=k.split(',').map(Number),x0=sx*SW-SW/2,z0=sz*SW-SW/2;
  const M=SEC*2,hh=CELL/2;
  for(let i=0;i<=SEC;i++){const x=x0+i*CELL,z=z0+i*CELL;
   for(let m=0;m<M;m++){const a=z0+m*hh,b=a+hh,c=x0+m*hh,d=c+hh;
    pts.push(x,terrH(x,a)+.07,a,x,terrH(x,b)+.07,b,c,terrH(c,z)+.07,z,d,terrH(d,z)+.07,z)}}
 }
 gridLines.geometry.dispose();gridLines.geometry=new THREE.BufferGeometry();gridLines.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
}
function rebuildExpand(){
 while(expandGroup.children.length)expandGroup.remove(expandGroup.children[0]);
 if(G.secs.size>=16)return;
 const seen=new Set();
 for(const k of G.secs.keys()){
  const [sx,sz]=k.split(',').map(Number);
  for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=sx+dx,nz=sz+dz,nk=secKey(nx,nz);
   if(G.secs.has(nk)||seen.has(nk)||Math.abs(nx)>2||Math.abs(nz)>2)continue;seen.add(nk);
   const pg=new THREE.PlaneGeometry(SW-.2,SW-.2,8,8);pg.rotateX(-Math.PI/2);const pa=pg.attributes.position;for(let q=0;q<pa.count;q++)pa.setY(q,terrH(pa.getX(q)+nx*SW,pa.getZ(q)+nz*SW)+.14);pg.computeBoundingSphere();
   const m=new THREE.Mesh(pg,expMat);m.position.set(nx*SW,0,nz*SW);m.userData.sec=[nx,nz];expandGroup.add(m);
  }
 }
}
const expandCost=()=>Math.round(110*Math.pow(1.5,G.secs.size-1)/10)*10;
function occFree(i,j,w){for(let a=0;a<w;a++)for(let b=0;b<w;b++){if(!hasCell(i+a,j+b)||G.occ.has((i+a)+','+(j+b)))return false}return true}
/* soft contact shadow under every building */
const shadTex=(()=>{try{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}catch(e){return null}})();
const shadMat=new THREE.MeshBasicMaterial({map:shadTex||null,transparent:true,depthWrite:false});
const shadGeo=new THREE.PlaneGeometry(2.3,2.3);
/* upgrades change the look: armor plates, brass trim, pylons, then a gold elite crown */
const UPGC={},TIERN=['','STANDARD','REINFORCED','ARMORED','ADVANCED','ELITE'],BR=0xc9a24a,GD=0xe6c15a;
function upgGeo(w,L){
 const k=w+'_'+L;if(UPGC[k])return UPGC[k];
 const R=w===2?1.3:.62,n=w===2?10:6,p=[];
 for(let i=0;i<n;i++){const a=i*TAU/n;p.push(box(w===2?.5:.3,.26,.08,i%2?SL:SM,Math.sin(a)*R,.2,Math.cos(a)*R,{r:[0,a,0]}))}
 if(L>=3){
  p.push(tor(R*1.02,.035,BR,0,.07,0,{keep:1}));
  for(const sx of[-1,1])p.push(box(.16,.16,.34,SD,sx*(R+.06),.3,0),box(.18,.04,.36,BR,sx*(R+.06),.4,0,{keep:1}));
 }
 if(L>=4){
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*R*.78,z=sz*R*.78;p.push(cyl(.035,.06,w===2?1.0:.7,5,SL,x,w===2?.5:.35,z),box(.09,.09,.09,0xfff1d0,x,w===2?1.04:.74,z,{glow:1}))}
 }
 if(L>=5){
  p.push(tor(R*1.1,.05,0xffd98a,0,.06,0,{glow:1}),tor(R*.9,.03,GD,0,.14,0,{keep:1}));
  for(const sx of[-1,1])for(const sz of[-1,1])p.push(cone(.1,.34,4,GD,sx*R*1.05,.2,sz*R*1.05,{keep:1}));
 }
 return UPGC[k]=merge(p);
}
function applyUpg(s){
 if(s.upg){s.mesh.remove(s.upg);s.upg=null}
 if(s.t==='cc')return;
 if(s.lvl>=2){s.upg=mkMesh(upgGeo(s.w,s.lvl),true);s.mesh.add(s.upg)}
 if(s.head)s.head.scale.setScalar(1+.045*(s.lvl-1));
}
/* foundation block: lets a building stand firmly on a slope, a valley floor or a mountain side */
const FOUN={};
function foundGeo(w,h){const k=w+'_'+Math.round(h*10);if(FOUN[k])return FOUN[k];const W=w*CELL;return FOUN[k]=merge([box(W*.94,h,W*.94,0x34373c,0,-h/2-.02,0),box(W*.99,.1,W*.99,0x5c6168,0,-.07,0)],1)}
function addStruct(t,v,i,j,lvl,free){
 const b=ST[t],w=t==='cc'?2:b.w,s={t,v:v||null,i,j,w,lvl:lvl||1,alive:1,cd:rnd(0,.5),pri:0,ang:0,sh:0,shMax:0,flash:0,gT:0,gCD:rnd(4,10),smoke:0,bR:0,bF:0,dead:0};
 const c=cellW(i,j);s.x=c[0]+(w-1)*CELL/2;s.z=c[1]+(w-1)*CELL/2;const pad=padInfo(i,j,w);s.y=pad.hi;
 s.scan=0;s.tgs=[];s.tg=null;s.reg=0;s.down=0;s.st=stats(s);s.maxhp=s.st.hp;s.hp=s.maxhp;
 const M=getModel(t);const g=new THREE.Group();g.position.set(s.x,s.y,s.z);
 const bm=mkMesh(M.base,true);g.add(bm);s.mesh=g;
 if(pad.hi-pad.lo>.06||Math.abs(pad.hi)>.08)g.add(mkMesh(foundGeo(w,pad.hi-pad.lo+.7),2));
 if(M.head){const h=mkMesh(M.head,true);h.position.y=M.hy;h.rotation.order='YXZ';g.add(h);s.head=h;s.hy=M.hy}
 if(t==='shd'){
  const R=stats(s).rng;s.R=R;s.shMax=s.sh=160+60*(s.lvl-1);
  const dm=new THREE.Mesh(new THREE.IcosahedronGeometry(R,2),new THREE.MeshBasicMaterial({color:s.v==='s_guard'?0xff4dd2:0xaebbd0,transparent:true,opacity:.12,wireframe:true,depthWrite:false,fog:false}));
  dm.position.y=0;s.dome=dm;g.add(dm);
 }
 const sdw=new THREE.Mesh(shadGeo,shadMat);sdw.rotation.x=-Math.PI/2;sdw.position.y=.06;sdw.scale.setScalar(w===2?1.75:1);g.add(sdw);
 applyUpg(s);
 scene.add(g);
 if(!free&&!G.demo){s.pop=.4;g.scale.setScalar(.01)}
 for(let a=0;a<w;a++)for(let b2=0;b2<w;b2++)G.occ.set((i+a)+','+(j+b2),s);
 G.S.push(s);if(t==='cc')G.cc=s;
 if(!free&&!G.demo){puff(s.x,s.y+.6,s.z,16,4,CY,.45,.6,0,2);ringFx(s.x,s.y+.25,s.z,w*2.2,CY,.5,1)}
 return s;
}
function removeStruct(s,boom){
 s.alive=0;scene.remove(s.mesh);if(s.dome){s.dome.geometry.dispose();s.dome.material.dispose()}
 for(let a=0;a<s.w;a++)for(let b=0;b<s.w;b++)G.occ.delete((s.i+a)+','+(s.j+b));
 const k=G.S.indexOf(s);if(k>=0)G.S.splice(k,1);
 if(G.sel===s)G.sel=null;
 if(boom){puff(s.x,s.y+1,s.z,28,7,AM,.8,.8,4,2);puff(s.x,s.y+1,s.z,18,4,0x555566,1.2,1.4,-1,3);sfx('crash');puff(s.x,s.y+1,s.z,16,9,0xffd9a0,.26,.9,14,3)}
}
