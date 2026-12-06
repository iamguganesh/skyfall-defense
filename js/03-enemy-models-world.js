'use strict';
/* ---------- enemy models (each class has its own silhouette) ---------- */
const EMOD={};
function buildEnemy(k){
 const R={};
 switch(k){
 case 'hel':
  R.body=merge([oct(.55,0x4d63b8,0,0,.05,{s:[.85,.75,1.35]}),cyl(.07,.13,1.6,5,0x3a4a8c,0,.05,-1.1,{r:FLAT}),box(.05,.5,.35,0x3a4a8c,0,.3,-1.8),box(.5,.22,.32,CY,0,.08,.62,{glow:1}),
   box(.06,.06,1.1,DK,.38,-.5,.1),box(.06,.06,1.1,DK,-.38,-.5,.1),box(.05,.35,.05,DK,.38,-.3,.4),box(.05,.35,.05,DK,-.38,-.3,.4),box(.05,.35,.05,DK,.38,-.3,-.2),box(.05,.35,.05,DK,-.38,-.3,-.2),cyl(.05,.05,.3,4,DK,0,.55,0)]);
  R.rot=merge([box(3.2,.03,.2,LT,0,0,0),box(.2,.03,3.2,LT,0,0,0)]);R.rotY=.7;break;
 case 'fig':
  R.body=merge([cone(.3,2.6,5,0x8a3a30,0,0,0,{r:FLAT}),box(.9,.06,.9,0xb04a3a,.62,0,-.25,{r:[0,.6,0]}),box(.9,.06,.9,0xb04a3a,-.62,0,-.25,{r:[0,-.6,0]}),
   box(.05,.5,.5,0x8a3a30,.2,.28,-1.0,{r:[0,0,.3]}),box(.05,.5,.5,0x8a3a30,-.2,.28,-1.0,{r:[0,0,-.3]}),box(.2,.16,.5,CY,0,.26,.35,{glow:1}),cyl(.13,.13,.14,6,AM,0,0,-1.3,{r:FLAT,glow:1}),box(.1,.1,.3,RD,1.2,0,-.5,{glow:1}),box(.1,.1,.3,RD,-1.2,0,-.5,{glow:1})]);break;
 case 'bom':
  R.body=merge([cyl(.5,.42,3.6,6,0x5d6a48,0,0,0,{r:FLAT}),cone(.5,.9,6,0x6d7a56,0,0,2.2,{r:FLAT}),box(6.2,.16,1.2,0x4a553a,0,.05,.1),box(2.2,.1,.65,0x4a553a,0,.1,-1.7),box(.1,.9,.8,0x4a553a,0,.5,-1.7),
   cyl(.2,.2,.8,6,DK,1.25,-.15,.5,{r:FLAT}),cyl(.2,.2,.8,6,DK,-1.25,-.15,.5,{r:FLAT}),cyl(.2,.2,.8,6,DK,2.4,-.15,.4,{r:FLAT}),cyl(.2,.2,.8,6,DK,-2.4,-.15,.4,{r:FLAT}),
   cyl(.14,.14,.1,6,AM,1.25,-.15,.0,{r:FLAT,glow:1}),cyl(.14,.14,.1,6,AM,-1.25,-.15,.0,{r:FLAT,glow:1}),cyl(.14,.14,.1,6,AM,2.4,-.15,0,{r:FLAT,glow:1}),cyl(.14,.14,.1,6,AM,-2.4,-.15,0,{r:FLAT,glow:1}),
   box(.6,.3,.2,CY,0,.28,1.25,{glow:1}),box(.7,.2,1.4,DK,0,-.42,.2)]);break;
 case 'ste':{
  const sh=new THREE.Shape();sh.moveTo(0,2.3);sh.lineTo(2.5,-1.0);sh.lineTo(1.0,-.7);sh.lineTo(0,-1.4);sh.lineTo(-1.0,-.7);sh.lineTo(-2.5,-1.0);sh.lineTo(0,2.3);
  const eg=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false});
  R.body=merge([part(eg,0x2a2450,0,0,0,{r:[Math.PI/2,0,0]}),box(.5,.1,.6,VI,0,.0,.3,{glow:1}),box(.14,.1,.14,VI,2.2,-.05,-.9,{glow:1}),box(.14,.1,.14,VI,-2.2,-.05,-.9,{glow:1}),box(.5,.1,.14,VI,0,-.05,-1.35,{glow:1})]);break;}
 case 'spc':{
  const pts=[[.01,.1],[1.0,.12],[2.3,0],[2.5,-.12],[1.8,-.34],[.8,-.55],[.01,-.5]].map(p=>new THREE.Vector2(p[0],p[1]));
  const g=[part(new THREE.LatheGeometry(pts,8),0x3a5a58,0,0,0),sph(.85,GN,0,.3,0,{s:[1,.8,1],glow:1}),tor(1.9,.07,GN,0,-.02,0,{glow:1}),cone(.45,.7,6,0x2a3a3a,0,-.9,0,{r:[Math.PI,0,0]})];
  for(let i=0;i<8;i++){const a=i*Math.PI/4;g.push(box(.2,.1,.2,WH,Math.sin(a)*2.3,-.1,Math.cos(a)*2.3,{glow:1}))}
  R.body=merge(g);R.spinBody=1;break;}
 case 'drn':
  R.body=merge([oct(.34,0x2d2a2a,0,0,-.05,{s:[.9,.75,1.3]}),cone(.2,.6,5,0xff5a2a,0,0,.72,{r:FLAT,glow:1}),box(.95,.04,.28,0x4a3a30,0,0,-.3),box(.04,.3,.24,0x4a3a30,0,.2,-.5),box(.12,.12,.12,RD,0,.3,-.2,{glow:1}),box(.08,.08,.08,AM,.45,0,-.3,{glow:1}),box(.08,.08,.08,AM,-.45,0,-.3,{glow:1})]);
  R.rot=merge([box(1.5,.02,.1,LT,0,0,0),box(.1,.02,1.5,LT,0,0,0)]);R.rotY=.34;break;
 case 'dsr':{
  const g=[oct(.7,0x3a1f48,0,0,0,{s:[1,.7,1]}),sph(.42,0xff4dd2,0,0,0,{glow:1}),tor(1.5,.1,0xff4dd2,0,0,0,{glow:1}),tor(1.05,.06,WH,0,.18,0,{glow:1}),cone(.4,.7,6,0x2a1636,0,-.8,0,{r:[Math.PI,0,0]})];
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;g.push(cyl(.04,.06,1.2,4,DK,Math.sin(a)*1.5,.55,Math.cos(a)*1.5),box(.14,.14,.14,0xff4dd2,Math.sin(a)*1.5,1.2,Math.cos(a)*1.5,{glow:1}))}
  R.body=merge(g);R.spinBody=1;break;}
 case 'zep':{
  const g=[sph(1,0x8a7a5a,0,0,0,{s:[2.3,2.2,5.4]}),box(.2,2.6,2.2,0x5a4a36,0,2.1,-4.3),box(.2,2.6,2.2,0x5a4a36,0,-2.1,-4.3),box(5.4,.2,2.2,0x5a4a36,0,0,-4.3),
   box(1.5,.9,3.6,DK,0,-2.55,.4),box(1.6,.2,3.7,AM,0,-2.1,.4,{glow:1}),box(.9,.4,.9,RD,0,-2.2,2.4,{glow:1})];
  for(const z of[-3,-1,1,3])g.push(tor(2.25-Math.abs(z)*.07,.12,0x4a3d2c,0,0,z,{r:[0,0,0]}));
  for(const x of[-1,1])g.push(cyl(.18,.22,1.6,6,DK,x*.7,-3.1,1.6,{r:[.55,0,0]}),cyl(.4,.4,.9,6,DK,x*2.6,-.6,-3,{r:FLAT}),cyl(.55,.55,.06,8,AM,x*2.6,-.6,-3.55,{r:FLAT,glow:1}),box(1.6,.12,.3,DK,x*1.8,-.5,-2.9));
  R.body=merge(g);break;}
 case 'bos':{
  const g=[box(4.2,1.4,13,0x4a1f33,0,0,0),cone(2.9,4,4,0x5a2640,0,0,8.4,{r:[Math.PI/2,Math.PI/4,0],s:[1,1,.5]}),box(9,.3,3.5,0x3a1626,5.5,-.2,-1.5,{r:[0,.35,0]}),box(9,.3,3.5,0x3a1626,-5.5,-.2,-1.5,{r:[0,-.35,0]}),
   box(1.6,1.6,3.2,0x6a2c4a,0,1.4,-1.5),sph(.7,PL,0,2.3,-1.5),box(2.2,.5,.6,RD,0,.76,5,{glow:1}),box(.3,.3,9,RD,2.15,0,0,{glow:1}),box(.3,.3,9,RD,-2.15,0,0,{glow:1})];
  for(const x of[-1.6,-.55,.55,1.6])g.push(cyl(.45,.5,.5,6,AM,x,0,-6.7,{r:FLAT,glow:1}));
  for(const z of[-3,2.5])for(const x of[-1.4,1.4]){g.push(cyl(.5,.6,.35,6,DK,x,.85,z),box(.14,.14,1.1,DK,x,1.0,z+.7),box(.2,.2,.2,RD,x,1.0,z+1.3,{glow:1}))}
  g.push(box(1.3,.2,1.3,CY,4.8,.0,-3,{glow:1}),box(1.3,.2,1.3,CY,-4.8,.0,-3,{glow:1}));
  R.body=merge(g);break;}
 }
 return R;
}
const getEMod=k=>EMOD[k]||(EMOD[k]=buildEnemy(k));
/* ---------- sky, stars, moon ---------- */
{
 const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float h;void main(){vec3 lo=vec3(.02,.025,.04),mid=vec3(.003,.004,.008),hi=vec3(.001,.0015,.003);float a=clamp(h,0.,1.);vec3 c=mix(lo,mid,smoothstep(0.,.22,a));c=mix(c,hi,smoothstep(.18,.85,a));if(h<0.)c=mix(lo,vec3(.002,.003,.006),clamp(-h*2.5,0.,1.));gl_FragColor=vec4(c,1.);}'});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(480,16,10),skyMat);sky.renderOrder=-10;scene.add(sky);
 /* no stars, no moon: the battle glare hides them */
}
/* ---------- land ---------- */
const CELL=1.4,SEC=6,SW=SEC*CELL;
const secKey=(x,z)=>x+','+z;
const land=new THREE.Group();scene.add(land);
const gridLines=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xe9ddc0,transparent:true,opacity:.4,depthWrite:false}));gridLines.position.y=.05;gridLines.visible=false;scene.add(gridLines);
const expandGroup=new THREE.Group();scene.add(expandGroup);expandGroup.visible=false;
const expMat=new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide});
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* night land: about 80% darker, with a glossy sheen so enemy lights reflect on it */
const LD=.2,dk=c=>new THREE.Color(c).multiplyScalar(LD).getHex();
const landT=()=>COS.find(c=>c.id===SV.cos)||COS[0];
/* wide ground all around the base, so the base sits on real earth instead of floating */
const groundTex=(()=>{try{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#e6e6e6';x.fillRect(0,0,64,64);
 for(let i=0;i<260;i++){const v=150+Math.floor(hash(i*1.7)*105);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(Math.floor(hash(i*3.3+1)*64),Math.floor(hash(i*5.9+2)*64),2,2)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(90,90);return t}catch(e){return null}})();
const groundMat=new THREE.MeshPhongMaterial({color:0x2a3320,map:groundTex||null,specular:0x5a6470,shininess:45});
const GY=-2.4;
const ground=new THREE.Mesh(new THREE.CircleGeometry(340,32),groundMat);ground.receiveShadow=true;ground.rotation.x=-Math.PI/2;ground.position.y=GY;scene.add(ground);
let propsMesh=null,propsFor='';
function buildProps(T){
 if(propsMesh){scene.remove(propsMesh);for(const k of['lit','glow'])if(propsMesh.userData[k])propsMesh.userData[k].geometry.dispose()}
 const p=[];
 for(let i=0;i<64;i++){
  const a=hash(i*3.1)*TAU,r=30+hash(i*5.7+1)*58,x=Math.sin(a)*r,z=Math.cos(a)*r,s=.6+hash(i*7.3+2)*1.3;
  if(T.tr&&i%3===0)p.push(cyl(.12*s,.16*s,1.2*s,5,0x0a0705,x,GY+.4*s,z),cone(.95*s,2.3*s,6,dk(T.tr),x,GY+2.0*s,z),cone(.66*s,1.8*s,6,dk(T.tr),x,GY+3.1*s,z));
  else p.push(oct(.9*s,dk(T.rock),x,GY+.25*s-.1,z,{s:[1.25,.6,1],r:[0,hash(i)*3,0]}));
 }
 propsMesh=mkMesh(merge(p,1),2);scene.add(propsMesh);propsFor=T.id;
}
function setLandTheme(){const T=landT();if(propsFor!==T.id){groundMat.color.setHex(dk(T.gr));buildProps(T)}}
/* ---------- terrain: one global height function, so neighbouring land patches always join smoothly ---------- */
let TSEED=7;
const KINDN={home:'Home Plateau',hill:'Hill',valley:'Valley',ramp:'Slope',ridge:'Ridge',mountain:'Mountain',plateau:'Plateau'};
function landKind(sx,sz){
 if(!sx&&!sz)return'home';
 const r=hash(sx*17.3+sz*31.7+TSEED*1.37),d=Math.max(Math.abs(sx),Math.abs(sz));
 const mild=['hill','valley','ramp','plateau','valley','hill'],wild=['mountain','ridge','valley','ramp','hill','mountain','plateau','valley'];
 const L=d===1&&(!sx||!sz)?mild:wild;
 return L[Math.floor(r*L.length)];
}
const sq=x=>x*x;
const sstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function bump(kind,x,z,cx,cz,rot){
 const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);
 switch(kind){
  case'hill':return 1.7*Math.exp(-sq(d/(SW*.72)));
  case'valley':return-1.5*Math.exp(-sq(d/(SW*.62)));
  case'mountain':return 3.6*Math.exp(-sq(d/(SW*.4)));
  case'plateau':return 1.25*(1-sstep(SW*.32,SW*.68,d));
  case'ridge':{const c=Math.cos(rot),s=Math.sin(rot),u=dx*c+dz*s,v=-dx*s+dz*c;return 2.1*Math.exp(-sq(u/(SW*.95))-sq(v/(SW*.3)))}
  case'ramp':{const c=Math.cos(rot),s=Math.sin(rot),u=(dx*c+dz*s)/SW;return 1.9*sstep(-.45,.45,u)*Math.exp(-sq(d/(SW*1.15)))}
 }
 return 0;
}
function terrH(x,z){
 let h=0;const sx0=Math.round(x/SW),sz0=Math.round(z/SW);
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
  const sx=sx0+a,sz=sz0+b;if(Math.abs(sx)>2||Math.abs(sz)>2)continue;
  const k=landKind(sx,sz);if(k==='home')continue;
  h+=bump(k,x,z,sx*SW,sz*SW,hash(sx*5.1+sz*9.7+TSEED)*TAU);
 }
 h+=(Math.sin(x*.9+TSEED)*Math.cos(z*.8-TSEED)*.5+Math.sin(x*2.3+z*1.7)*.25)*.1;
 if(h>3.6)h=3.6+(h-3.6)*.35;
 return h*sstep(5.2,9.5,Math.hypot(x,z));
}
/* a building sits on a flat pad: its highest ground point, with a foundation block down to the lowest */
function padInfo(i,j,w){
 const x0=i*CELL,z0=j*CELL,W=w*CELL;let hi=-99,lo=99;
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){const h=terrH(x0+W*a/2,z0+W*b/2);if(h>hi)hi=h;if(h<lo)lo=h}
 return{hi,lo};
}
function sectionMesh(sx,sz){
 setLandTheme();
 const T=landT(),N=12,sd=sx*31+sz*17+7,x0=sx*SW-SW/2,z0=sz*SW-SW/2,st=SW/N,e=.12;
 const grass=new THREE.Color(T.top),rock=new THREE.Color(T.rock),soil=new THREE.Color(T.soil),rim=new THREE.Color(T.rim),tc=new THREE.Color();
 const pos=[],nor=[],col=[],idx=[];
 const jit=(x,z)=>[(hash(x*3.7+z*1.9+TSEED)-.5)*.56,(hash(x*2.3+z*4.1-TSEED)-.5)*.56];
 const top=[];
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  let x=x0+i*st,z=z0+j*st;const h=terrH(x,z);
  const gx=(terrH(x+e,z)-terrH(x-e,z))/(2*e),gz=(terrH(x,z+e)-terrH(x,z-e))/(2*e),sl=Math.hypot(gx,gz),nl=Math.hypot(gx,1,gz);
  const edge=i===0||j===0||i===N||j===N,q=edge?jit(x,z):[0,0];
  top.push([x,z,h]);
  pos.push(x+q[0],h,z+q[1]);nor.push(-gx/nl,1/nl,-gz/nl);
  tc.copy(grass).lerp(rock,Math.max(sstep(.3,.85,sl),sstep(2.3,3.5,h)));
  tc.multiplyScalar(LD*(.78+.22*sstep(-1.6,.2,h))*(1+(hash(i*7.1+j*13.3+sd)-.5)*.22));
  col.push(tc.r,tc.g,tc.b);
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;idx.push(a,c,b,b,c,d)}
 /* cliff skirt around the edge, so the land looks like a real chunk of ground */
 const V=(x,y,z)=>[x,y,z];
 const ring=[];
 for(let i=0;i<=N;i++)ring.push([i,0,0,-1]);
 for(let j=1;j<=N;j++)ring.push([N,j,1,0]);
 for(let i=N-1;i>=0;i--)ring.push([i,N,0,1]);
 for(let j=N-1;j>=1;j--)ring.push([0,j,-1,0]);
 const rp=ring.map((r,k)=>{const t=r[1]*(N+1)+r[0],p=[pos[t*3],pos[t*3+1],pos[t*3+2]],f=.25+hash(k*3.1+sd)*.5;return{top:p,bot:[p[0]+r[2]*f,-2.75-hash(k*1.7+sd)*.3,p[2]+r[3]*f],k}});
 const base=pos.length/3;let vc=0;
 const cm=new THREE.Color();
 const tri=(A,B,C)=>{
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const mx=(A[0]+B[0]+C[0])/3-(sx*SW),mz=(A[2]+B[2]+C[2])/3-(sz*SW);
  if(nx*mx+nz*mz<0){const t=B;B=C;C=t;nx=-nx;ny=-ny;nz=-nz}
  for(const P of[A,B,C]){pos.push(P[0],P[1],P[2]);nor.push(nx,ny,nz);
   const d=Math.min(1,Math.max(0,(P[1]+2.7)/3.2));cm.copy(soil).lerp(rim,d*.6).lerp(rock,.25+hash(P[0]*5+P[2]*3)*.3).multiplyScalar(LD*(.5+.5*d)*(1+(hash(P[1]*9+P[0])-.5)*.3));col.push(cm.r,cm.g,cm.b);idx.push(base+vc++)}
 };
 for(let k=0;k<rp.length;k++){const a=rp[k],b=rp[(k+1)%rp.length];tri(a.top,a.bot,b.top);tri(b.top,a.bot,b.bot)}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 geo.setIndex(idx);geo.computeBoundingSphere();
 const tm=new THREE.Mesh(geo,matTerrain);tm.receiveShadow=true;
 /* pebbles and grass tufts lying on the ground */
 const tuft=new THREE.Color(T.top).multiplyScalar(1.4*LD).getHex(),p=[];
 for(let i=0;i<14;i++){
  const x=x0+.5+hash(sd+i*2.1)*(SW-1),z=z0+.5+hash(sd+i*3.7+9)*(SW-1),h=terrH(x,z);
  if(i<5)p.push(box(.14+hash(sd+i)*.16,.09,.14+hash(sd+i+4)*.14,dk(T.rock),x,h+.04,z,{r:[0,hash(sd+i*5)*3,0]}));
  else p.push(cone(.06,.2+hash(sd+i)*.12,4,tuft,x,h+.1,z));
 }
 const g=new THREE.Group();g.add(tm);g.add(mkMesh(merge(p,1),2));
 g.userData.kind=landKind(sx,sz);
 return g;
}
