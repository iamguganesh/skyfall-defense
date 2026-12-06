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
const expMat=new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.22,depthWrite:false});
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* night land: about 80% darker, with a glossy sheen so enemy lights reflect on it */
const LD=.2,dk=c=>new THREE.Color(c).multiplyScalar(LD).getHex();
const landT=()=>COS.find(c=>c.id===SV.cos)||COS[0];
/* wide ground all around the base, so the base sits on real earth instead of floating */
const groundTex=(()=>{try{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#e6e6e6';x.fillRect(0,0,64,64);
 for(let i=0;i<260;i++){const v=150+Math.floor(hash(i*1.7)*105);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(Math.floor(hash(i*3.3+1)*64),Math.floor(hash(i*5.9+2)*64),2,2)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(90,90);return t}catch(e){return null}})();
const groundMat=new THREE.MeshPhongMaterial({color:0x2a3320,map:groundTex||null,specular:0x5a6470,shininess:45});
const ground=new THREE.Mesh(new THREE.CircleGeometry(340,32),groundMat);ground.receiveShadow=true;ground.rotation.x=-Math.PI/2;ground.position.y=-.2;scene.add(ground);
let propsMesh=null,propsFor='';
function buildProps(T){
 if(propsMesh){scene.remove(propsMesh);for(const k of['lit','glow'])if(propsMesh.userData[k])propsMesh.userData[k].geometry.dispose()}
 const p=[];
 for(let i=0;i<64;i++){
  const a=hash(i*3.1)*TAU,r=30+hash(i*5.7+1)*58,x=Math.sin(a)*r,z=Math.cos(a)*r,s=.6+hash(i*7.3+2)*1.3;
  if(T.tr&&i%3===0)p.push(cyl(.12*s,.16*s,1.2*s,5,0x0a0705,x,.4*s,z),cone(.95*s,2.3*s,6,dk(T.tr),x,2.0*s,z),cone(.66*s,1.8*s,6,dk(T.tr),x,3.1*s,z));
  else p.push(oct(.9*s,dk(T.rock),x,.25*s-.1,z,{s:[1.25,.6,1],r:[0,hash(i)*3,0]}));
 }
 propsMesh=mkMesh(merge(p,1),2);scene.add(propsMesh);propsFor=T.id;
}
function setLandTheme(){const T=landT();if(propsFor!==T.id){groundMat.color.setHex(dk(T.gr));buildProps(T)}}
function sectionMesh(sx,sz){
 setLandTheme();
 const T=landT(),hw=SW/2,sd=sx*31+sz*17+7;
 const top=new THREE.Color(T.top).multiplyScalar((1+(hash(sd)-.5)*.16)*LD).getHex(),tuft=new THREE.Color(T.top).multiplyScalar(1.4*LD).getHex();
 const p=[box(SW-.04,.5,SW-.04,dk(T.soil),0,-.25,0),box(SW-.04,.05,SW-.04,dk(T.rim),0,-.03,0),box(SW-.3,.07,SW-.3,top,0,0,0)];
 for(let i=0;i<9;i++){
  const x=(hash(sd+i*2.1)-.5)*(SW-.8),z=(hash(sd+i*3.7+9)-.5)*(SW-.8);
  if(i<4)p.push(box(.14+hash(sd+i)*.16,.09,.14+hash(sd+i+4)*.14,dk(T.rock),x,.05,z,{r:[0,hash(sd+i*5)*3,0]}));
  else p.push(cone(.06,.2+hash(sd+i)*.12,4,tuft,x,.12,z));
 }
 const g=mkMesh(merge(p,1),2);g.position.set(sx*SW,0,sz*SW);return g;
}
