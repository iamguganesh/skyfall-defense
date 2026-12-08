'use strict';
/* ---------- renderer / scene ---------- */
const canvas=$('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setClearColor(0x02030a);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x03050c,0.012);
const camera=new THREE.PerspectiveCamera(58,1,0.1,600);
camera.rotation.order='YXZ';
scene.add(camera);
scene.add(new THREE.HemisphereLight(0x6a7fae,0x2b2a22,.62));
const moon=new THREE.DirectionalLight(0xdbe3f2,0.72);moon.position.set(-30,60,25);scene.add(moon);
const dawn=new THREE.DirectionalLight(0xff9a58,0.42);dawn.position.set(40,14,-30);scene.add(dawn);
const under=new THREE.DirectionalLight(0x3a5aa0,0.34);under.position.set(10,-40,15);scene.add(under);
let QL=SV.q;
function resize(){
 const w=innerWidth,h=innerHeight,dpr=window.devicePixelRatio||1;
 renderer.setPixelRatio(Math.min(dpr,[.85,1.25,2][QL]));
 renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.fov=w/h<0.8?64:52;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);
/* ---------- geometry merge helpers: every model is 1-2 draw calls ---------- */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
const part=(g,c,x=0,y=0,z=0,o={})=>({g,c,p:[x,y,z],r:o.r||[0,0,0],s:o.s||[1,1,1],glow:o.glow,keep:o.keep});
const box=(w,h,d,c,x,y,z,o)=>part(new THREE.BoxGeometry(w,h,d),c,x,y,z,o);
const cyl=(rt,rb,h,sg,c,x,y,z,o)=>part(new THREE.CylinderGeometry(rt,rb,h,sg),c,x,y,z,o);
const cone=(r,h,sg,c,x,y,z,o)=>part(new THREE.ConeGeometry(r,h,sg),c,x,y,z,o);
const oct=(r,c,x,y,z,o)=>part(new THREE.OctahedronGeometry(r),c,x,y,z,o);
const sph=(r,c,x,y,z,o)=>part(new THREE.SphereGeometry(r,20,14),c,x,y,z,o);
const tor=(r,t,c,x,y,z,o)=>part(new THREE.TorusGeometry(r,t,8,28),c,x,y,z,Object.assign({r:[Math.PI/2,0,0]},o));
const FLAT=[Math.PI/2,0,0];
function join(list){
 if(!list.length)return null;
 let n=0;for(const g of list)n+=g.attributes.position.count;
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
 for(const g of list){pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);col.set(g.attributes.color.array,o*3);o+=g.attributes.position.count}
 const r=new THREE.BufferGeometry();
 r.setAttribute('position',new THREE.BufferAttribute(pos,3));r.setAttribute('normal',new THREE.BufferAttribute(nor,3));r.setAttribute('color',new THREE.BufferAttribute(col,3));
 r.computeBoundingSphere();return r;
}
let SOFT=false;const _hsl={h:0,s:0,l:0};
function merge(parts,flat){
 const lit=[],glow=[];
 for(const p of parts){
  const g=p.g.index?p.g.toNonIndexed():p.g.clone();
  _e.set(p.r[0],p.r[1],p.r[2]);_q.setFromEuler(_e);_p.set(p.p[0],p.p[1],p.p[2]);_s.set(p.s[0],p.s[1],p.s[2]);
  _m.compose(_p,_q,_s);g.applyMatrix4(_m);
  const n=g.attributes.position.count,col=new Float32Array(n*3);_c.set(p.c);
  if(SOFT&&p.glow){_c.getHSL(_hsl);_c.setHSL(_hsl.h,_hsl.s*.4,Math.min(.6,_hsl.l*.75))}
  /* realism: muted, military paint (less saturated) and baked ambient occlusion: darker near the ground and on undersides */
  else if(!p.glow&&!flat&&!p.keep){_c.getHSL(_hsl);_c.setHSL(_hsl.h,_hsl.s*.55,_hsl.l*.92)}
  const pa=g.attributes.position,na=g.attributes.normal;
  for(let i=0;i<n;i++){
   let f=1;if(!p.glow&&!flat){f=.5+.5*Math.min(1,Math.max(0,(pa.getY(i)+.05)/1.5));if(na.getY(i)<-.4)f*=.6}
   col[i*3]=_c.r*f;col[i*3+1]=_c.g*f;col[i*3+2]=_c.b*f;
  }
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.deleteAttribute('uv');
  (p.glow?glow:lit).push(g);
 }
 return{lit:join(lit),glow:join(glow)};
}
const matLit=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide});
const matGlow=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
const matCloakL=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,transparent:true,opacity:.16,depthWrite:false});
const matCloakG=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.16,depthWrite:false});
/* polished silver for defenses (Phong highlights + night-sky reflections), dull gunmetal for land */
const matMetal=new THREE.MeshPhongMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,specular:0xe6ecf5,shininess:85,reflectivity:.5,combine:THREE.MixOperation});
const matEnem=new THREE.MeshPhongMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,specular:0x9aa6b8,shininess:70,reflectivity:.38,combine:THREE.MixOperation});
const matLand=new THREE.MeshPhongMaterial({vertexColors:true,flatShading:true,specular:0x262c34,shininess:22});
/* procedural surface detail (panel seams, rivets, scratches, grime) projected on every model from 3 sides: no UVs or image files needed */
let _sd=12345;const rn=()=>(_sd=(_sd*16807)%2147483647)/2147483647;
function mkTex(kind){
 try{
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.scale(2,2);
  if(kind==='metal'){
   x.fillStyle='#c4c4c4';x.fillRect(0,0,128,128);
   for(let i=0;i<150;i++){const y=rn()*128,l=10+rn()*60,xx=rn()*128;x.fillStyle=rn()>.5?'rgba(255,255,255,'+(.04+rn()*.07)+')':'rgba(0,0,0,'+(.04+rn()*.07)+')';x.fillRect(xx,y,l,1)}
   for(let i=0;i<9;i++){const gx=rn()*120,gy=rn()*120,gr=x.createRadialGradient(gx,gy,1,gx,gy,10+rn()*22);gr.addColorStop(0,'rgba(20,18,14,.34)');gr.addColorStop(1,'rgba(20,18,14,0)');x.fillStyle=gr;x.fillRect(0,0,128,128)}
   x.fillStyle='#4a4a4a';x.fillRect(0,0,128,2);x.fillRect(0,0,2,128);x.fillRect(0,63,128,2);x.fillRect(63,0,2,128);
   x.fillStyle='rgba(255,255,255,.5)';x.fillRect(0,2,128,1);x.fillRect(2,0,1,128);x.fillRect(0,65,128,1);x.fillRect(65,0,1,128);
   for(const [px,py] of[[8,8],[56,8],[8,56],[56,56],[72,8],[120,8],[72,56],[120,56],[8,72],[56,72],[8,120],[56,120],[72,72],[120,72],[72,120],[120,120]]){x.fillStyle='#3a3a3a';x.beginPath();x.arc(px,py,2.2,0,6.3);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(px-1,py-1,1,1)}
   for(let i=0;i<22;i++){x.strokeStyle='rgba(255,255,255,'+(.15+rn()*.25)+')';x.lineWidth=.7;x.beginPath();const a=rn()*128,b=rn()*128,d=rn()*6.3,l=6+rn()*24;x.moveTo(a,b);x.lineTo(a+Math.cos(d)*l,b+Math.sin(d)*l);x.stroke()}
  }else if(kind==='land'){
   /* fine natural ground: soft layered noise, 1px grain and thin grass blades; tiles without seams */
   const N=512;c.width=c.height=N;x.setTransform(1,0,0,1,0,0);
   const img=x.createImageData(N,N),d=img.data,sm=t=>t*t*(3-2*t);
   const oc=[[4,.34],[8,.26],[16,.2],[32,.12],[64,.08]].map(([p,w])=>{const a=new Float32Array(p*p);for(let i=0;i<p*p;i++)a[i]=rn();return{p,w,a}});
   for(let py=0;py<N;py++)for(let px=0;px<N;px++){
    let v=0;for(const o of oc){const fx=px/N*o.p,fy=py/N*o.p,ix=Math.floor(fx),iy=Math.floor(fy),tx=sm(fx-ix),ty=sm(fy-iy),i0=ix%o.p,i1=(ix+1)%o.p,j0=iy%o.p,j1=(iy+1)%o.p,a=o.a;
     v+=o.w*(a[j0*o.p+i0]*(1-tx)*(1-ty)+a[j0*o.p+i1]*tx*(1-ty)+a[j1*o.p+i0]*(1-tx)*ty+a[j1*o.p+i1]*tx*ty)}
    v=.5+(v-.5)*1.5+(rn()-.5)*.1;const g=Math.max(70,Math.min(250,Math.round(120+v*120))),k=(py*N+px)*4;d[k]=d[k+1]=d[k+2]=g;d[k+3]=255}
   x.putImageData(img,0,0);
   for(let i=0;i<1300;i++){const bx=rn()*N,by=rn()*N,l=5+rn()*9,an=-1.57+(rn()-.5)*1.1,lt=rn();x.strokeStyle=lt>.45?'rgba(255,255,255,'+(.1+rn()*.2)+')':'rgba(0,0,0,'+(.12+rn()*.2)+')';x.lineWidth=1;
    for(const ox of[-N,0,N])for(const oy of[-N,0,N]){if((ox&&bx+ox>-12&&bx+ox<N+12)||(!ox)){if((oy&&by+oy>-12&&by+oy<N+12)||(!oy)){x.beginPath();x.moveTo(bx+ox,by+oy);x.lineTo(bx+ox+Math.cos(an)*l*.3,by+oy+Math.sin(an)*l);x.stroke()}}}}
  }else{
   x.fillStyle='#b4b4b4';x.fillRect(0,0,128,128);
   for(let i=0;i<700;i++){const v=70+Math.floor(rn()*170);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(rn()*128,rn()*128,1+rn()*3,1+rn()*3)}
   for(let i=0;i<14;i++){x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;x.beginPath();let a=rn()*128,b=rn()*128;x.moveTo(a,b);for(let k=0;k<4;k++){a+=rn()*18-9;b+=rn()*18-9;x.lineTo(a,b)}x.stroke()}
   for(let i=0;i<10;i++){const gx=rn()*128,gy=rn()*128,gr=x.createRadialGradient(gx,gy,1,gx,gy,12+rn()*20);gr.addColorStop(0,'rgba(0,0,0,.3)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,128,128)}
  }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;try{t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}catch(e){}return t;
 }catch(e){return null}
}
const texMetal=mkTex('metal'),texLand=mkTex('land');
function detailize(mat,tex,S,A,spec){
 if(!tex)return;
 mat.onBeforeCompile=sh=>{
  if(QL===0)return;
  sh.uniforms.dTex={value:tex};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;varying vec3 vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vON=normal;');
  let f=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D dTex;varying vec3 vOP;varying vec3 vON;')
   .replace('#include <color_fragment>','#include <color_fragment>\nvec3 bw=abs(normalize(vON))+.001;bw/=(bw.x+bw.y+bw.z);vec3 dt=texture2D(dTex,vOP.zy*'+S+').rgb*bw.x+texture2D(dTex,vOP.xz*'+S+').rgb*bw.y+texture2D(dTex,vOP.xy*'+S+').rgb*bw.z;diffuseColor.rgb*=mix(vec3(1.),dt*1.3,'+A+');');
  if(spec)f=f.replace('#include <specularmap_fragment>','float specularStrength=mix(1.,dt.g*1.5,'+A+');');
  sh.fragmentShader=f;
 };
 mat.customProgramCacheKey=()=>'dt'+S+A+(spec?1:0);
}
/* soft energy shell: glows at the rim, almost clear in the middle */
function mkDomeMat(col){
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
  uniforms:{o:{value:.1},c:{value:new THREE.Color(col)}},
  vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float o;uniform vec3 c;varying vec3 vN;void main(){float f=pow(1.-abs(normalize(vN).z),2.6);gl_FragColor=vec4(c,o*(.2+3.2*f));}'});
 Object.defineProperty(m,'opacity',{get(){return this.uniforms.o.value},set(v){this.uniforms.o.value=v}});
 return m;
}
let envRT=null;
function buildEnv(){
 if(envRT){envRT.dispose();envRT=null}
 matMetal.envMap=null;matEnem.envMap=null;
 if(QL>=1){
  const es=new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50,16,10),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
   vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float h;void main(){vec3 up=vec3(.02,.03,.06),hz=vec3(.3,.34,.42),dn=vec3(.05,.055,.065);vec3 c=h>0.?mix(hz,up,pow(clamp(h*1.4,0.,1.),.6)):mix(hz*.5,dn,clamp(-h*2.,0.,1.));gl_FragColor=vec4(c,1.);}'})));
  for(const q of[[-30,25,-30,10,0xffffff],[32,18,20,7,0xcfe0ff],[0,44,0,10,0xdfe8ff],[10,5,-45,6,0xffd9a0],[-28,10,30,5,0xffe6c0]]){
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(q[3],q[3]),new THREE.MeshBasicMaterial({color:q[4],side:THREE.DoubleSide}));pl.position.set(q[0],q[1],q[2]);pl.lookAt(0,0,0);es.add(pl);
  }
  envRT=new THREE.WebGLCubeRenderTarget(64);new THREE.CubeCamera(.1,200,envRT).update(renderer,es);matMetal.envMap=envRT.texture;matEnem.envMap=envRT.texture;
 }
 matMetal.needsUpdate=true;matEnem.needsUpdate=true;
}
/* enemy lights that really light (and glint off) the defenses: a few point lights follow the closest enemies, plus one flash light for explosions and muzzle flashes */
moon.shadow.mapSize.set(1024,1024);{const sc=moon.shadow.camera;sc.left=-30;sc.right=30;sc.top=30;sc.bottom=-30;sc.near=20;sc.far=150;moon.shadow.bias=-.0006;moon.shadow.normalBias=.03}
const matTerrain=new THREE.MeshPhongMaterial({vertexColors:true,flatShading:false,specular:0x0c0f12,shininess:10});
detailize(matTerrain,texLand,'.42','.8',true);
detailize(matMetal,texMetal,'1.15','.85',true);detailize(matEnem,texMetal,'1.7','.7',true);detailize(matLand,texLand,'.42','.8',true);detailize(matLit,texMetal,'1.9','.65',false);
const ELIGHTS=[0,1,2,3].map(()=>new THREE.PointLight(0xffffff,0,48,1.6));let eLcount=3;
function applyLights(){
 for(const l of ELIGHTS)scene.remove(l);
 renderer.shadowMap.enabled=QL>=2;renderer.shadowMap.type=THREE.PCFSoftShadowMap;moon.castShadow=QL>=2;
 eLcount=[2,3,4][QL];for(let i=0;i<eLcount;i++)scene.add(ELIGHTS[i]);
 for(const m of[matMetal,matLand,matLit,matTerrain])m.needsUpdate=true;
}
const mkMesh=(m,metal)=>{
 const g=new THREE.Group();
 if(m.lit){const a=new THREE.Mesh(m.lit,metal===2?matLand:metal===3?matEnem:metal?matMetal:matLit);a.matrixAutoUpdate=true;if(metal===true){a.castShadow=true;a.receiveShadow=true}else if(metal===2)a.receiveShadow=true;g.add(a);g.userData.lit=a}
 if(m.glow){const b=new THREE.Mesh(m.glow,matGlow);g.add(b);g.userData.glow=b}
 return g;
};
/* palette: silver for defenses */
let SM=0x9ba4af,SL=0xc9d1db,SD=0x4a505a;
const MT=0x2b3652,PL=0x41537a,DK=0x141a2c,LT=0x8fa6d6,CY=0xd8dee8,AM=0xffb53d,RD=0xff4d6a,GN=0x5dff9a,VI=0xa67bff,WH=0xe8f2ff;
/* ---------- structure models: {base, head, muz[x,y,z], hy} ---------- */
const MODELS={};
/* each defense gets its own paint so the base reads at a glance: [main, light, dark] */
const PALS={gat:[0x8a9878,0xb9c4a6,0x3d4534],can:[0x6c717d,0x9ba1ae,0x2d3038],mis:[0xa8996f,0xd2c7a2,0x4a4331],las:[0xb4bfd4,0xe6edf8,0x4b5469],flak:[0x7d8794,0xaeb7c2,0x353b44],
 pdl:[0x9c7f68,0xc9ab92,0x4a382c],tes:[0x6d6985,0x9c98b8,0x34314a],rail:[0x59636f,0x8995a3,0x252930],snt:[0x76896d,0xa6b99c,0x39463a],shd:[0x7b92aa,0xaec4da,0x34465a],
 rep:[0xd6dbd4,0xf2f5ef,0x6a736b],rpt:[0xd6dbd4,0xf2f5ef,0x6a736b],bar:[0x8c8f89,0xb4b7b0,0x4e504b],pow:[0xb89c3c,0xdcc36a,0x57481a]};
const satB=c=>{const o=new THREE.Color(c),h={};o.getHSL(h);o.setHSL(h.h,Math.min(1,h.s*1.8),h.l);return o.getHex()};
function buildStruct(k){const pl=PALS[k];if(pl){SM=satB(pl[0]);SL=satB(pl[1]);SD=satB(pl[2])}else{SM=0x9ba4af;SL=0xc9d1db;SD=0x4a505a}try{return buildStruct0(k)}finally{SM=0x9ba4af;SL=0xc9d1db;SD=0x4a505a}}
function buildStruct0(k){
 const R={};
 switch(k){
 case 'gat':
  R.base=merge([cyl(.5,.62,.25,6,SM,0,.125,0),cyl(.3,.42,.22,6,SL,0,.36,0),cyl(.53,.53,.04,6,CY,0,.26,0,{glow:1})]);
  R.head=merge([sph(.27,SL,0,0,0),box(.08,.08,.7,SD,.11,.02,.45),box(.08,.08,.7,SD,-.11,.02,.45),box(.1,.1,.08,CY,.11,.02,.82,{glow:1}),box(.1,.1,.08,CY,-.11,.02,.82,{glow:1})]);
  R.hy=.58;R.muz=[0,.02,.85];break;
 case 'can':
  R.base=merge([cyl(1.0,1.18,.3,8,SM,0,.15,0),cyl(.8,.95,.2,8,SL,0,.4,0),cyl(1.02,1.02,.04,8,AM,0,.32,0,{glow:1})]);
  R.head=merge([box(.95,.5,.95,SL,0,.05,0),cyl(.15,.19,1.7,6,SD,0,.1,1.0,{r:FLAT}),cyl(.24,.24,.3,6,SM,0,.1,1.8,{r:FLAT}),box(.4,.06,.4,AM,0,.31,0,{glow:1})]);
  R.hy=.7;R.muz=[0,.1,1.95];break;
 case 'mis':
  R.base=merge([cyl(.55,.65,.3,4,SM,0,.15,0,{r:[0,Math.PI/4,0]}),cyl(.2,.3,.3,4,SL,0,.4,0),cyl(.52,.52,.04,4,RD,0,.26,0,{r:[0,Math.PI/4,0],glow:1})]);
  const t=[];for(const x of[-.2,.2])for(const y of[-.15,.15])t.push(cyl(.1,.1,.8,6,SD,x,y+.1,.3,{r:[Math.PI/2-.45,0,0]}),cone(.1,.2,6,RD,x,y+.38,.66,{r:[Math.PI/2-.45,0,0],glow:1}));
  R.head=merge([box(.7,.4,.6,SL,0,0,0),...t]);R.hy=.7;R.muz=[0,.5,.75];break;
 case 'las':
  R.base=merge([cyl(.5,.62,.25,8,SM,0,.125,0),cyl(.2,.4,1.1,5,SL,0,.8,0),cyl(.36,.36,.05,8,VI,0,.3,0,{glow:1})]);
  R.head=merge([oct(.3,VI,0,0,0,{glow:1}),tor(.45,.04,CY,0,0,0,{glow:1}),cone(.1,.35,4,WH,0,0,.38,{r:FLAT,glow:1})]);
  R.hy=1.65;R.muz=[0,0,.55];R.spin=1;break;
 case 'flak':
  R.base=merge([cyl(.55,.66,.28,5,SM,0,.14,0),cyl(.25,.35,.3,5,SL,0,.42,0),cyl(.57,.57,.04,5,GN,0,.28,0,{glow:1})]);
  const f=[];for(let i=0;i<4;i++){const a=i*Math.PI/2;f.push(cyl(.05,.07,.75,5,SD,Math.sin(a)*.26,.28,Math.cos(a)*.26,{r:[Math.cos(a)*.4,0,-Math.sin(a)*.4]}),box(.09,.09,.09,GN,Math.sin(a)*.42,.62,Math.cos(a)*.42,{glow:1}))}
  R.head=merge([cyl(.2,.26,.3,5,SL,0,0,0),...f]);R.hy=.62;R.muz=[0,.65,.4];break;
 case 'shd':
  R.base=merge([cyl(1.0,1.2,.25,6,SM,0,.125,0),tor(.78,.06,CY,0,.3,0,{glow:1}),cyl(.14,.26,1.0,6,SL,0,.7,0),cyl(1.02,1.02,.03,6,CY,0,.26,0,{glow:1})]);
  R.head=merge([oct(.3,CY,0,0,0,{glow:1}),tor(.45,.035,WH,0,0,0,{glow:1})]);R.hy=1.4;R.spin=2;break;
 case 'rep':
  R.base=merge([box(1.0,.26,.36,WH,0,.13,0),box(.36,.26,1.0,WH,0,.13,0),box(.7,.05,.14,GN,0,.27,0,{glow:1}),box(.14,.05,.7,GN,0,.27,0,{glow:1}),cyl(.12,.16,.5,6,SL,0,.5,0)]);
  R.head=merge([tor(.38,.04,GN,0,0,0,{glow:1}),oct(.14,GN,0,0,0,{glow:1})]);R.hy=.95;R.spin=1.5;break;
 case 'rpt':
  R.base=merge([cyl(.6,.72,.24,6,SM,0,.12,0),cyl(.14,.3,1.0,6,SL,0,.74,0),cyl(.62,.62,.04,6,GN,0,.25,0,{glow:1}),box(.7,.05,.05,GN,0,.5,0,{glow:1}),box(.05,.05,.7,GN,0,.5,0,{glow:1}),
   box(.08,.4,.08,SD,.4,.45,.4),box(.08,.4,.08,SD,-.4,.45,.4),box(.08,.4,.08,SD,.4,.45,-.4),box(.08,.4,.08,SD,-.4,.45,-.4)]);
  R.head=merge([box(.62,.16,.2,GN,0,0,0,{glow:1}),box(.2,.16,.62,GN,0,0,0,{glow:1}),tor(.5,.03,WH,0,0,0,{r:FLAT,glow:1}),cyl(.06,.06,.4,4,SL,0,-.25,0),cone(.1,.25,4,SL,.0,.3,0)]);
  R.hy=1.42;R.spin=1.6;break;
 case 'pdl':
  R.base=merge([cyl(.55,.66,.26,8,SM,0,.13,0),cyl(.32,.44,.3,8,SL,0,.4,0),cyl(.57,.57,.04,8,RD,0,.27,0,{glow:1})]);
  const pb=[sph(.3,SL,0,0,0,{s:[1,.8,1]}),box(.5,.08,.5,SD,0,.22,0)];
  for(const a of[-.14,.14])for(const b3 of[-.1,.1])pb.push(cyl(.04,.05,.7,5,SD,a,b3,.4,{r:FLAT}),box(.07,.07,.07,AM,a,b3,.78,{glow:1}));
  R.head=merge(pb);R.hy=.68;R.muz=[0,0,.82];break;
 case 'tes':{
  const tc=[cyl(.62,.72,.22,6,SM,0,.11,0),cyl(.6,.6,.04,6,VI,0,.24,0,{glow:1}),cyl(.3,.42,.5,8,SL,0,.5,0)];
  for(let i=0;i<5;i++)tc.push(tor(.36-i*.04,.04,i%2?CY:VI,0,.52+i*.17,0,{r:FLAT,glow:1}));
  tc.push(cyl(.1,.2,.5,6,SD,0,1.4,0));
  for(let i=0;i<3;i++){const a=i*TAU/3;tc.push(box(.07,.5,.07,SD,Math.sin(a)*.42,.5,Math.cos(a)*.42),box(.1,.1,.1,CY,Math.sin(a)*.42,.78,Math.cos(a)*.42,{glow:1}))}
  R.base=merge(tc);
  R.head=merge([sph(.26,WH,0,0,0,{glow:1}),tor(.38,.03,CY,0,0,0,{glow:1}),cone(.05,.4,4,CY,0,.38,0,{glow:1})]);R.hy=1.82;R.muz=[0,.1,0];R.spin=2.5;break;}
 case 'rail':
  R.base=merge([cyl(1.0,1.2,.28,8,SM,0,.14,0),cyl(.7,.88,.2,8,SL,0,.38,0),cyl(1.02,1.02,.04,8,CY,0,.3,0,{glow:1}),box(.3,.5,.3,SD,.8,.45,.8),box(.3,.5,.3,SD,-.8,.45,.8),box(.3,.5,.3,SD,.8,.45,-.8),box(.3,.5,.3,SD,-.8,.45,-.8)]);
  R.head=merge([box(1.0,.5,1.1,SL,0,.05,-.1),box(.14,.2,2.8,SD,.2,.12,1.6),box(.14,.2,2.8,SD,-.2,.12,1.6),box(.2,.08,2.8,CY,0,.2,1.6,{glow:1}),box(.7,.1,.3,CY,0,.34,-.3,{glow:1}),box(.5,.36,.4,SM,0,0,-.85)]);
  R.hy=.8;R.muz=[0,.12,3.0];break;
 case 'snt':{
  R.base=merge([cyl(.95,1.1,.3,8,SM,0,.15,0),cyl(.75,.9,.22,8,SL,0,.4,0),cyl(.97,.97,.04,8,AM,0,.3,0,{glow:1}),box(.26,.5,.26,SD,.72,.45,.72),box(.26,.5,.26,SD,-.72,.45,.72),box(.26,.5,.26,SD,.72,.45,-.72),box(.26,.5,.26,SD,-.72,.45,-.72)]);
  const tb=[];for(const x of[-.28,.28])tb.push(cyl(.15,.15,1.25,8,SD,x,.25,.45,{r:[Math.PI/2-.5,0,0]}),cyl(.11,.11,.06,8,AM,x,.55,.99,{r:[Math.PI/2-.5,0,0],glow:1}));
  R.head=merge([box(.95,.46,.8,SL,0,.04,0),box(.5,.3,.5,SM,0,.38,-.12),sph(.16,CY,0,.58,-.12,{glow:1}),box(.12,.12,.5,SD,0,.1,-.55),...tb]);R.hy=.8;R.muz=[0,.56,1.0];break;}
 case 'bar':
  R.base=merge([box(1.1,.22,.5,SM,0,.11,0),cone(.28,.95,4,SL,-.36,.6,0),cone(.28,1.15,4,SL,0,.7,0),cone(.28,.95,4,SL,.36,.6,0),box(1.12,.05,.52,AM,0,.24,0,{glow:1})]);break;
 case 'pow':
  R.base=merge([cyl(.55,.62,.2,6,SM,0,.1,0),cyl(.14,.14,1.0,6,AM,0,.65,0,{glow:1}),cyl(.2,.2,.65,6,SL,.36,.5,.0),cyl(.2,.2,.65,6,SL,-.18,.5,.32),cyl(.2,.2,.65,6,SL,-.18,.5,-.32),box(.7,.05,.05,AM,0,1.2,0,{glow:1})]);break;
 case 'rad':
  R.base=merge([box(.8,.25,.8,SM,0,.125,0),cyl(.08,.12,.6,5,SL,0,.55,0),box(.7,.04,.7,CY,0,.26,0,{glow:1})]);
  R.head=merge([part(new THREE.ConeGeometry(.55,.3,8,1,true),SL,0,0,.1,{r:[-Math.PI/2,0,0]}),cyl(.03,.03,.5,4,WH,0,0,.35,{r:FLAT}),sph(.06,CY,0,0,.6,{glow:1})]);R.hy=1.0;R.spin=.9;break;
 case 'col':
  R.base=merge([box(1.0,.16,1.0,SM,0,.08,0),cyl(.28,.4,.3,4,SL,0,.3,0,{r:[0,Math.PI/4,0]}),box(.16,.4,.16,SL,.42,.3,.42),box(.16,.4,.16,SL,-.42,.3,.42),box(.16,.4,.16,SL,.42,.3,-.42),box(.16,.4,.16,SL,-.42,.3,-.42)]);
  R.head=merge([oct(.3,AM,0,0,0,{s:[1,1.5,1],glow:1}),tor(.45,.03,AM,0,0,0,{glow:1})]);R.hy=.95;R.spin=1.2;break;
 case 'boo':
  R.base=merge([box(.8,.2,.8,SM,0,.1,0),cone(.3,1.7,4,SL,0,1.0,0,{r:[0,Math.PI/4,0]}),tor(.38,.03,AM,0,.45,0,{glow:1}),tor(.28,.03,AM,0,.85,0,{glow:1}),tor(.18,.03,AM,0,1.25,0,{glow:1}),oct(.12,AM,0,1.95,0,{glow:1})]);break;
 case 'cc':
  R.base=merge([cyl(1.5,1.7,.4,8,SM,0,.2,0),cyl(.85,1.1,.5,8,SL,0,.65,0),cyl(.5,.7,.9,8,SM,0,1.35,0),tor(1.0,.05,CY,0,.46,0,{glow:1}),tor(.58,.04,CY,0,1.0,0,{glow:1}),sph(.4,SL,0,1.95,0,{s:[1,.8,1]}),cone(.06,1.0,4,WH,0,2.7,0),box(.2,.2,.2,RD,0,3.2,0,{glow:1}),
   box(.3,.5,.3,SD,1.15,.65,1.15),box(.3,.5,.3,SD,-1.15,.65,1.15),box(.3,.5,.3,SD,1.15,.65,-1.15),box(.3,.5,.3,SD,-1.15,.65,-1.15),
   box(.1,.1,.1,CY,1.15,.95,1.15,{glow:1}),box(.1,.1,.1,CY,-1.15,.95,1.15,{glow:1}),box(.1,.1,.1,CY,1.15,.95,-1.15,{glow:1}),box(.1,.1,.1,CY,-1.15,.95,-1.15,{glow:1})]);
  R.head=merge([tor(.7,.04,GN,0,0,0,{glow:1}),oct(.15,GN,0,0,0,{glow:1})]);R.hy=2.3;R.spin=.8;break;
 }
 return R;
}
const getModel=k=>MODELS[k]||(SOFT=true,MODELS[k]=buildStruct(k),SOFT=false,MODELS[k]);
