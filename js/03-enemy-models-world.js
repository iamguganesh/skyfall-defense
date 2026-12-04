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
  fragmentShader:'varying float h;void main(){vec3 lo=vec3(.06,.11,.2),mid=vec3(.02,.035,.09),hi=vec3(.006,.01,.03);float a=clamp(h,0.,1.);vec3 c=mix(lo,mid,smoothstep(0.,.22,a));c=mix(c,hi,smoothstep(.18,.85,a));if(h<0.)c=mix(lo,vec3(.012,.018,.04),clamp(-h*2.5,0.,1.));gl_FragColor=vec4(c,1.);}'});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(480,16,10),skyMat);sky.renderOrder=-10;scene.add(sky);
 const N=420,sp=new Float32Array(N*3);
 for(let i=0;i<N;i++){const u=Math.random(),v=Math.random()*TAU,y=.05+u*.95,r=Math.sqrt(1-y*y);sp[i*3]=Math.cos(v)*r*420;sp[i*3+1]=y*420;sp[i*3+2]=Math.sin(v)*r*420}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
 scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xb4cfff,size:1.7,sizeAttenuation:false,fog:false,transparent:true,opacity:.75,depthWrite:false})));
 const mo=new THREE.Mesh(new THREE.CircleGeometry(15,6),new THREE.MeshBasicMaterial({color:0xcfe0ff,fog:false}));mo.position.set(-170,190,-330);mo.lookAt(0,0,0);scene.add(mo);
 const mh=new THREE.Mesh(new THREE.CircleGeometry(30,6),new THREE.MeshBasicMaterial({color:0x4a6aa8,transparent:true,opacity:.18,fog:false,depthWrite:false}));mh.position.copy(mo.position).multiplyScalar(1.01);mh.lookAt(0,0,0);scene.add(mh);
}
/* ---------- land ---------- */
const CELL=1.4,SEC=6,SW=SEC*CELL;
const secKey=(x,z)=>x+','+z;
const land=new THREE.Group();scene.add(land);
const gridLines=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x4fc8ff,transparent:true,opacity:.28,depthWrite:false}));gridLines.position.y=.03;scene.add(gridLines);
const expandGroup=new THREE.Group();scene.add(expandGroup);expandGroup.visible=false;
const expMat=new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.22,depthWrite:false});
function sectionMesh(sx,sz){
 const hw=SW/2,gc=(COS.find(c=>c.id===SV.cos)||COS[0]).col;
 const rock=new THREE.ConeGeometry(SW*.68,5.5,4,2);
 const pa=rock.attributes.position;for(let i=0;i<pa.count;i++){const sc=1+(Math.sin(i*12.9898+sx*7+sz*3)*.5)*.18;pa.setX(i,pa.getX(i)*sc);pa.setZ(i,pa.getZ(i)*sc);pa.setY(i,pa.getY(i)+Math.sin(i*4.1)*.18)}
 const p=[box(SW-.06,.6,SW-.06,0x1d2640,0,-.3,0),box(SW-.5,.04,SW-.5,0x27335a,0,.0,0),part(rock,0x151b2c,0,-3.35,0,{r:[Math.PI,Math.PI/4,0]}),
  box(SW-.06,.05,.09,gc,0,.01,hw-.05,{glow:1}),box(SW-.06,.05,.09,gc,0,.01,-hw+.05,{glow:1}),box(.09,.05,SW-.06,gc,hw-.05,.01,0,{glow:1}),box(.09,.05,SW-.06,gc,-hw+.05,.01,0,{glow:1})];
 for(const a of[-1,1])for(const b of[-1,1])p.push(box(.34,.4,.34,PL,a*(hw-.2),.2,b*(hw-.2)),box(.14,.1,.14,gc,a*(hw-.2),.45,b*(hw-.2),{glow:1}));
 const g=mkMesh(merge(p));g.position.set(sx*SW,0,sz*SW);return g;
}
