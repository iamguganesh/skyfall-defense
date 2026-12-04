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
 vertexShader:'attribute vec4 aC;attribute float aS;varying vec4 c;uniform float uK;void main(){c=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*uK/max(-mv.z,1.);gl_Position=projectionMatrix*mv;}',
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
/* ---------- game state ---------- */
const G={mode:'home',paused:false,demo:true,t:0,score:0,kills:0,credits:0,earned:0,losses:0,
 secs:new Map(),occ:new Map(),S:[],E:[],cc:null,sel:null,cam:'base',place:null,tab:0,expand:false,
 dome:0,guard:0,boss:0,storm:0,meteor:0,pf:1,radR:38,radAcc:0,dealt:{k:0,m:0,e:0},adapt:{k:0,m:0,e:0},
 ab:{dome:0,emp:0,strike:0,fix:0},armed:false,evLast:'',evNext:70,next:6,bossNext:330,wave:0,msgs:[],
 ch:[],chP:{},noRep:0,noLoss:0,bestStreak:0,strong:{hp:0,n:'None'},newBP:[],stageMax:1,tick:0,groups:[],bossKills:0,steK:0};
const cellW=(i,j)=>[(i+.5)*CELL,(j+.5)*CELL];
const secOfCell=(i,j)=>[Math.floor((i+3)/SEC),Math.floor((j+3)/SEC)];
const hasCell=(i,j)=>{const s=secOfCell(i,j);return G.secs.has(secKey(s[0],s[1]))};
/* effective structure stats */
function stats(s){
 const b=ST[s.t],v=s.v?VAR[s.v]:null,L=s.lvl-1;
 const o={dmg:b.dmg*(1+.28*L),rate:b.rate*(v&&v.rate||1),rng:b.rng*(1+.06*L)*(v&&v.rngm||1),hp:b.hp*(1+.2*L)*(1+.05*tech('armor')),dt:v&&v.dt||b.dt};
 o.rng*=1+.04*tech('targ');
 return o;
}
function structCost(t,v){return Math.round(ST[t].cost*(v?VAR[v].cm:1)/5)*5}
function upCost(s){return Math.round(structCost(s.t,s.v)*(.7+.4*s.lvl)/5)*5}
function repCost(s){const m=s.maxhp-s.hp;return m<=0.5?0:Math.max(5,Math.round(structCost(s.t,s.v)*.5*(m/s.maxhp)/5)*5)}
function addSection(sx,sz,silent){
 const k=secKey(sx,sz);if(G.secs.has(k))return;
 const m=sectionMesh(sx,sz);land.add(m);G.secs.set(k,m);rebuildGrid();
 if(!silent){puff(sx*SW,.5,sz*SW,30,6,CY,.5,.9,0,3);sfx('exp')}
 G.stageMax=Math.max(G.stageMax,stageOf(G.secs.size));
}
function rebuildGrid(){
 const pts=[];
 for(const k of G.secs.keys()){
  const [sx,sz]=k.split(',').map(Number),x0=sx*SW-SW/2,z0=sz*SW-SW/2;
  for(let i=0;i<=SEC;i++){pts.push(x0+i*CELL,0,z0,x0+i*CELL,0,z0+SW,x0,0,z0+i*CELL,x0+SW,0,z0+i*CELL)}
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
   const m=new THREE.Mesh(new THREE.BoxGeometry(SW-.2,.12,SW-.2),expMat);m.position.set(nx*SW,.06,nz*SW);m.userData.sec=[nx,nz];expandGroup.add(m);
  }
 }
}
const expandCost=()=>Math.round(110*Math.pow(1.5,G.secs.size-1)/10)*10;
function occFree(i,j,w){for(let a=0;a<w;a++)for(let b=0;b<w;b++){if(!hasCell(i+a,j+b)||G.occ.has((i+a)+','+(j+b)))return false}return true}
function addStruct(t,v,i,j,lvl,free){
 const b=ST[t],w=t==='cc'?2:b.w,s={t,v:v||null,i,j,w,lvl:lvl||1,alive:1,cd:rnd(0,.5),pri:0,ang:0,sh:0,shMax:0,flash:0,gT:0,gCD:rnd(4,10),smoke:0,bR:0,bF:0,dead:0};
 const c=cellW(i,j);s.x=c[0]+(w-1)*CELL/2;s.z=c[1]+(w-1)*CELL/2;s.y=0;
 s.scan=0;s.tgs=[];s.tg=null;s.reg=0;s.down=0;s.st=stats(s);s.maxhp=s.st.hp;s.hp=s.maxhp;
 const M=getModel(t);const g=new THREE.Group();g.position.set(s.x,0,s.z);
 const bm=mkMesh(M.base);g.add(bm);s.mesh=g;
 if(M.head){const h=mkMesh(M.head);h.position.y=M.hy;h.rotation.order='YXZ';g.add(h);s.head=h;s.hy=M.hy}
 if(t==='shd'){
  const R=stats(s).rng;s.R=R;s.shMax=s.sh=160+60*(s.lvl-1);
  const dm=new THREE.Mesh(new THREE.IcosahedronGeometry(R,2),new THREE.MeshBasicMaterial({color:s.v==='s_guard'?0xff4dd2:0x3de2ff,transparent:true,opacity:.12,wireframe:true,depthWrite:false,fog:false}));
  dm.position.y=0;s.dome=dm;g.add(dm);
 }
 scene.add(g);
 for(let a=0;a<w;a++)for(let b2=0;b2<w;b2++)G.occ.set((i+a)+','+(j+b2),s);
 G.S.push(s);if(t==='cc')G.cc=s;
 if(!free&&!G.demo)puff(s.x,.6,s.z,16,4,CY,.45,.6,0,2);
 return s;
}
function removeStruct(s,boom){
 s.alive=0;scene.remove(s.mesh);if(s.dome){s.dome.geometry.dispose();s.dome.material.dispose()}
 for(let a=0;a<s.w;a++)for(let b=0;b<s.w;b++)G.occ.delete((s.i+a)+','+(s.j+b));
 const k=G.S.indexOf(s);if(k>=0)G.S.splice(k,1);
 if(G.sel===s)G.sel=null;
 if(boom){puff(s.x,1,s.z,28,7,AM,.8,.8,4,2);puff(s.x,1,s.z,18,4,0x555566,1.2,1.4,-1,3);sfx('exp')}
}
