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

/* ---------- destruction effects: flying debris chunks, collapsing buildings, scorch marks, fires, damage smoke ---------- */
const DMAX=150,DB={px:new Float32Array(DMAX),py:new Float32Array(DMAX),pz:new Float32Array(DMAX),vx:new Float32Array(DMAX),vy:new Float32Array(DMAX),vz:new Float32Array(DMAX),
 rx:new Float32Array(DMAX),ry:new Float32Array(DMAX),rz:new Float32Array(DMAX),sx:new Float32Array(DMAX),sy:new Float32Array(DMAX),sz:new Float32Array(DMAX),
 wx:new Float32Array(DMAX),wy:new Float32Array(DMAX),wz:new Float32Array(DMAX),l:new Float32Array(DMAX),hot:new Float32Array(DMAX),n:0};
const debMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshPhongMaterial({color:0xffffff,flatShading:true,specular:0x9aa4b4,shininess:50}),DMAX);
debMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);debMesh.frustumCulled=false;debMesh.castShadow=false;scene.add(debMesh);
{const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<DMAX;i++){debMesh.setMatrixAt(i,z);debMesh.setColorAt(i,_c.setHex(0x444a54))}debMesh.instanceColor.needsUpdate=true}
const gAt=(x,z)=>hasCell(Math.floor(x/CELL),Math.floor(z/CELL))?terrH(x,z):GY;
const _dm=new THREE.Matrix4(),_dq=new THREE.Quaternion(),_de=new THREE.Euler(),_dp=new THREE.Vector3(),_ds=new THREE.Vector3(),_dz=new THREE.Matrix4().makeScale(0,0,0);
const DCOL=[0x3a404a,0x4d545f,0x6a7380,0xb9c2cf,0x2a2e36];
function debris(x,y,z,n,spd,sz,up,hot){
 n=Math.max(1,Math.round(n*[.45,.75,1][QL]));
 for(let i=0;i<n;i++){
  const k=DB.n=(DB.n+1)%DMAX,a=Math.random()*TAU,sp=spd*(.35+Math.random()*.8);
  DB.px[k]=x+rnd(-.25,.25);DB.py[k]=y;DB.pz[k]=z+rnd(-.25,.25);
  DB.vx[k]=Math.cos(a)*sp;DB.vz[k]=Math.sin(a)*sp;DB.vy[k]=rnd(.4,1)*sp*.8+(up||3);
  DB.rx[k]=Math.random()*6;DB.ry[k]=Math.random()*6;DB.rz[k]=Math.random()*6;
  DB.wx[k]=rnd(-9,9);DB.wy[k]=rnd(-9,9);DB.wz[k]=rnd(-9,9);
  const s=sz*(.5+Math.random()*.9);DB.sx[k]=s*rnd(.6,1.8);DB.sy[k]=s*rnd(.25,.8);DB.sz[k]=s*rnd(.6,1.4);
  DB.l[k]=rnd(3.5,6);DB.hot[k]=hot===0?0:rnd(.8,1.8);
  debMesh.setColorAt(k,_c.setHex(DCOL[Math.floor(Math.random()*DCOL.length)]));debMesh.instanceColor.needsUpdate=true;
 }
}
/* scorch marks and fires left behind */
const SCORCH=[],FIRES=[],COLL=[];
const scorchGeo=new THREE.CircleGeometry(1,20);
function addScorch(x,z,size){
 let m=null;for(const q of SCORCH)if(q.l<=0){m=q;break}
 if(!m){if(SCORCH.length>=18)return;m={m:new THREE.Mesh(scorchGeo,new THREE.MeshBasicMaterial({map:shadTex||null,color:0x000000,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),l:0};m.m.rotation.x=-Math.PI/2;scene.add(m.m);SCORCH.push(m)}
 m.m.position.set(x,gAt(x,z)+.045,z);m.m.scale.setScalar(size);m.m.rotation.z=Math.random()*6;m.l=m.ml=45;m.m.visible=true;m.m.material.opacity=.8;
}
function addFire(x,y,z,t,big){FIRES.push({x,y,z,t,big:big||1})}
/* a destroyed building shakes, tilts, sinks and crumbles in a cloud of dust, then burns */
function startCollapse(s){
 const g=s.mesh,big=s.w===2?1.7:1;
 if(s.dome){g.remove(s.dome);s.dome.geometry.dispose();s.dome.material.dispose()}
 COLL.push({g,sb:0,x:s.x,y:s.y,z:s.z,t:0,T:.95+.25*big,tx:(Math.random()<.5?-1:1)*rnd(.12,.3),tz:(Math.random()<.5?-1:1)*rnd(.12,.3),pt:0,big});
 debris(s.x,s.y+.5,s.z,12*big,6.5,.17*big,4);debris(s.x,s.y+.8,s.z,4*big,3,.1,7,0);
 ringFx(s.x,s.y+.12,s.z,3.4*big,0xffb070,.5,true);ringFx(s.x,s.y+.2,s.z,5.2*big,0x8a8070,.8,true);
 flashLight(s.x,s.y+1,s.z,0xff9040,2.4*big);
 fireball(s.x,s.y+.8,s.z,4.2*big,.55);fireball(s.x+rnd(-.4,.4),s.y+1.4,s.z+rnd(-.4,.4),2.6*big,.7);smokeBall(s.x,s.y+1,s.z,3.2*big,3);
}
function updCollapse(dt){
 for(let i=COLL.length-1;i>=0;i--){
  const c=COLL[i];c.t+=dt;const k=Math.min(1,c.t/c.T),e=k*k,g=c.g;
  g.position.set(c.x+Math.sin(c.t*70)*.05*(1-k),c.y-e*.95*c.big,c.z+Math.cos(c.t*63)*.05*(1-k));
  g.rotation.x=c.tx*e;g.rotation.z=c.tz*e;g.scale.y=1-e*.62;
  c.sb-=dt;if(c.sb<=0&&QL>0){c.sb=rnd(.18,.34);const bx=c.x+rnd(-.7,.7)*c.big,bz=c.z+rnd(-.7,.7)*c.big;fireball(bx,c.y+rnd(.3,1.2),bz,rnd(1.4,2.4)*c.big,.4);if(Math.random()<.35)sfx('boom');debris(bx,c.y+.8,bz,2,4,.1,5)}
  c.pt-=dt;if(c.pt<=0){c.pt=.05;puff(c.x+rnd(-.6,.6)*c.big,c.y+.1,c.z+rnd(-.6,.6)*c.big,2,1.8,0x7a7468,1.2*c.big,1.1,-.5);if(Math.random()<.4)puff(c.x+rnd(-.4,.4),c.y+.6,c.z+rnd(-.4,.4),2,3,0xffd9a0,.2,.4,9)}
  if(k>=1){scene.remove(g);COLL.splice(i,1);addFire(c.x,c.y,c.z,5.5,c.big);for(let k=0;k<3;k++)smokeBall(c.x+rnd(-.5,.5),c.y+.6+k*.5,c.z+rnd(-.5,.5),2.6+k*.8,2.8+k*.6);addScorch(c.x,c.z,2.1*c.big);puff(c.x,c.y+.4,c.z,10,3,0x5a5550,1.8,1.5,-.8)}
 }
}
function updFx(dt){
 /* debris */
 const hasG=G.mode==='play'||G.mode==='home';
 for(let i=0;i<DMAX;i++){
  if(DB.l[i]<=0){if(DB.sx[i]!==0){DB.sx[i]=0;debMesh.setMatrixAt(i,_dz)}continue}
  DB.l[i]-=dt;DB.vy[i]-=16*dt;
  DB.px[i]+=DB.vx[i]*dt;DB.py[i]+=DB.vy[i]*dt;DB.pz[i]+=DB.vz[i]*dt;
  const gy=gAt(DB.px[i],DB.pz[i])+DB.sy[i]*.5;let rest=0;
  if(DB.py[i]<gy){DB.py[i]=gy;if(DB.vy[i]<-1.4){DB.vy[i]=-DB.vy[i]*.3;DB.vx[i]*=.55;DB.vz[i]*=.55;DB.wx[i]*=.5;DB.wy[i]*=.5;DB.wz[i]*=.5}else{DB.vy[i]=0;DB.vx[i]*=.85;DB.vz[i]*=.85;DB.wx[i]*=.8;DB.wy[i]*=.8;DB.wz[i]*=.8;rest=1}}
  DB.rx[i]+=DB.wx[i]*dt;DB.ry[i]+=DB.wy[i]*dt;DB.rz[i]+=DB.wz[i]*dt;
  if(DB.hot[i]>0){DB.hot[i]-=dt;if(Math.random()<dt*16)puff(DB.px[i],DB.py[i],DB.pz[i],1,.5,Math.random()<.45?0xff8a3a:0x4a4a52,.5,.55,-1.6)}
  const sc=Math.min(1,DB.l[i]/.7);
  _de.set(DB.rx[i],DB.ry[i],DB.rz[i]);_dq.setFromEuler(_de);_dp.set(DB.px[i],DB.py[i],DB.pz[i]);_ds.set(DB.sx[i]*sc,DB.sy[i]*sc,DB.sz[i]*sc);
  _dm.compose(_dp,_dq,_ds);debMesh.setMatrixAt(i,_dm);
 }
 debMesh.instanceMatrix.needsUpdate=true;
 updCollapse(dt);updFireballs(dt);
 for(const m of SCORCH){if(m.l<=0)continue;m.l-=dt;if(m.l<=0){m.m.visible=false;continue}m.m.material.opacity=.8*Math.min(1,m.l/12)}
 for(let i=FIRES.length-1;i>=0;i--){
  const f=FIRES[i];f.t-=dt;if(f.t<=0){FIRES.splice(i,1);continue}
  const k=Math.min(1,f.t/1.5);
  if(Math.random()<dt*16*k)puff(f.x+rnd(-.3,.3)*f.big,f.y+.15,f.z+rnd(-.3,.3)*f.big,1,.7,Math.random()<.5?0xff7a2a:0xffc46a,.8*f.big,.55,-4);
  if(Math.random()<dt*7)puff(f.x+rnd(-.3,.3),f.y+.5,f.z+rnd(-.3,.3),1,.5,0x2c2c32,1.3*f.big,1.7,-1.2);
 }
 if(!hasG||G.demo)return;
 /* damaged buildings smoke, then burn; badly hurt aircraft trail smoke */
 for(const s of G.S){
  if(s.hp>=s.maxhp*.5||s.t==='cc')continue;
  s.fxT=(s.fxT||0)-dt;if(s.fxT>0)continue;
  const low=s.hp<s.maxhp*.25;s.fxT=rnd(.18,.42)*(low?.6:1);
  puff(s.x+rnd(-.3,.3),s.y+.7+rnd(0,.4),s.z+rnd(-.3,.3),1,.7,0x2c2c32,.9,1.5,-1.4);
  if(low){puff(s.x+rnd(-.3,.3),s.y+.6,s.z+rnd(-.3,.3),1,.6,0xff7a2a,.55,.45,-3);if(Math.random()<.4)puff(s.x,s.y+.9,s.z,2,2.5,0xffd9a0,.18,.3,9)}
 }
 for(const e of G.E){if(e.hp<e.maxhp*.4&&Math.random()<dt*9){puff(e.x,e.y,e.z,1,.4,0x2a2a30,.9,1.1,-.5);if(e.hp<e.maxhp*.2&&Math.random()<.5)puff(e.x,e.y,e.z,1,.5,0xff7a2a,.6,.4,-2)}}
}

/* ---------- fireballs and billowing smoke (pooled sprites) ---------- */
const fbTex=(()=>{try{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(.22,'rgba(255,190,80,.95)');g.addColorStop(.5,'rgba(230,80,25,.55)');g.addColorStop(1,'rgba(120,20,5,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}catch(e){return null}})();
const smTex=(()=>{try{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 for(let i=0;i<7;i++){const px=64+(hash(i*3.1)-.5)*44,py=64+(hash(i*5.3)-.5)*44,r=26+hash(i*7.7)*20,g=x.createRadialGradient(px,py,2,px,py,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 return new THREE.CanvasTexture(c)}catch(e){return null}})();
const FBS=[],SMS=[];
function fxSprite(arr,max,add){
 for(const q of arr)if(q.l<=0)return q;
 if(arr.length>=max)return null;
 const m=new THREE.Sprite(new THREE.SpriteMaterial({map:add?fbTex:smTex,transparent:true,depthWrite:false,fog:!add,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
 m.visible=false;scene.add(m);const q={m,l:0};arr.push(q);return q;
}
function fireball(x,y,z,size,life){
 const q=fxSprite(FBS,14,true);if(!q)return;
 q.m.position.set(x,y,z);q.l=q.ml=life||.5;q.s=size;q.m.visible=true;
}
function smokeBall(x,y,z,size,life){
 if(QL===0&&Math.random()<.5)return;
 const q=fxSprite(SMS,22,false);if(!q)return;
 q.m.position.set(x,y,z);q.l=q.ml=life||2.6;q.s=size;q.vy=.9+Math.random()*.7;q.m.material.rotation=Math.random()*6;q.m.visible=true;
}
function updFireballs(dt){
 for(const q of FBS){if(q.l<=0)continue;q.l-=dt;if(q.l<=0){q.m.visible=false;continue}
  const f=1-q.l/q.ml;q.m.scale.setScalar(q.s*(.35+f*.95));q.m.material.opacity=Math.pow(1-f,1.4);q.m.material.color.setRGB(1,1-f*.35,1-f*.6)}
 for(const q of SMS){if(q.l<=0)continue;q.l-=dt;if(q.l<=0){q.m.visible=false;continue}
  const f=1-q.l/q.ml;q.m.position.y+=q.vy*dt*(1-f*.5);q.m.scale.setScalar(q.s*(.5+f*1.3));q.m.material.opacity=Math.min(1,f*6)*(1-f)*.55;const d=.1+.1*(1-f);q.m.material.color.setRGB(d,d,d*1.05)}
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
const hasCell=(i,j)=>cellPresent(i,j);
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
 const m=sectionMesh(sx,sz);land.add(m);G.secs.set(k,m);
 /* the neighbours' outlines change (bitten edge cells come back), so rebuild them */
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  if(!a&&!b)continue;const nk=secKey(sx+a,sz+b),old=G.secs.get(nk);if(!old)continue;
  const nm=sectionMesh(sx+a,sz+b);nm.position.y=old.position.y;land.remove(old);old.traverse(o=>{if(o.geometry)o.geometry.dispose()});land.add(nm);G.secs.set(nk,nm);
  for(const r of RISE)if(r.m===old)r.m=nm;
 }
 rebuildGrid();
 if(!silent){m.position.y=-7;RISE.push({m,t:0})}
 if(!silent){puff(sx*SW,terrH(sx*SW,sz*SW)+.5,sz*SW,30,6,0xb89c6a,.5,.9,0,3);sfx('exp')}
 G.stageMax=Math.max(G.stageMax,stageOf(G.secs.size));
}
function rebuildGrid(){
 const pts=[];
 for(const k of G.secs.keys()){
  const [sx,sz]=k.split(',').map(Number),x0=sx*SW-SW/2,z0=sz*SW-SW/2;
  const hh=CELL/2,seg=(xa,za,xb,zb)=>pts.push(xa,terrH(xa,za)+.07,za,xb,terrH(xb,zb)+.07,zb);
  for(let j=sz*SEC-3;j<sz*SEC+3;j++)for(let i=sx*SEC-3;i<sx*SEC+3;i++){
   if(!cellPresent(i,j))continue;const x=i*CELL,z=j*CELL;
   for(let k=0;k<2;k++){
    const a=k*hh;
    seg(x+CELL,z+a,x+CELL,z+a+hh);seg(x+a,z+CELL,x+a+hh,z+CELL);
    if(!cellPresent(i-1,j))seg(x,z+a,x,z+a+hh);
    if(!cellPresent(i,j-1))seg(x+a,z,x+a+hh,z);
   }
  }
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
 s.alive=0;if(boom)startCollapse(s);else{scene.remove(s.mesh);if(s.dome){s.dome.geometry.dispose();s.dome.material.dispose()}}
 for(let a=0;a<s.w;a++)for(let b=0;b<s.w;b++)G.occ.delete((s.i+a)+','+(s.j+b));
 const k=G.S.indexOf(s);if(k>=0)G.S.splice(k,1);
 if(G.sel===s)G.sel=null;
 if(boom){puff(s.x,s.y+1,s.z,28,7,AM,.8,.8,4,2);puff(s.x,s.y+1,s.z,18,4,0x555566,1.2,1.4,-1,3);sfx('crash');puff(s.x,s.y+1,s.z,16,9,0xffd9a0,.26,.9,14,3)}
}
