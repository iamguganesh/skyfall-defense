'use strict';
/* ---------- renderer / scene ---------- */
const canvas=$('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:SV.q>=2,powerPreference:'high-performance'});
renderer.setClearColor(0x02030a);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x03050c,0.012);
const camera=new THREE.PerspectiveCamera(58,1,0.1,600);
camera.rotation.order='YXZ';
scene.add(camera);
scene.add(new THREE.HemisphereLight(0x5068b8,0x0c1020,.66));
const moon=new THREE.DirectionalLight(0x9db4f0,0.5);moon.position.set(-30,60,25);scene.add(moon);
const under=new THREE.DirectionalLight(0x3a5aa0,0.34);under.position.set(10,-40,15);scene.add(under);
let QL=SV.q;
function resize(){
 const w=innerWidth,h=innerHeight,dpr=window.devicePixelRatio||1;
 renderer.setPixelRatio(Math.min(dpr,[0.7,1,1.75][QL]));
 renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.fov=w/h<0.8?64:52;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);
/* ---------- geometry merge helpers: every model is 1-2 draw calls ---------- */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
const part=(g,c,x=0,y=0,z=0,o={})=>({g,c,p:[x,y,z],r:o.r||[0,0,0],s:o.s||[1,1,1],glow:o.glow});
const box=(w,h,d,c,x,y,z,o)=>part(new THREE.BoxGeometry(w,h,d),c,x,y,z,o);
const cyl=(rt,rb,h,sg,c,x,y,z,o)=>part(new THREE.CylinderGeometry(rt,rb,h,sg),c,x,y,z,o);
const cone=(r,h,sg,c,x,y,z,o)=>part(new THREE.ConeGeometry(r,h,sg),c,x,y,z,o);
const oct=(r,c,x,y,z,o)=>part(new THREE.OctahedronGeometry(r),c,x,y,z,o);
const sph=(r,c,x,y,z,o)=>part(new THREE.SphereGeometry(r,8,6),c,x,y,z,o);
const tor=(r,t,c,x,y,z,o)=>part(new THREE.TorusGeometry(r,t,4,10),c,x,y,z,Object.assign({r:[Math.PI/2,0,0]},o));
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
function merge(parts){
 const lit=[],glow=[];
 for(const p of parts){
  const g=p.g.index?p.g.toNonIndexed():p.g.clone();
  _e.set(p.r[0],p.r[1],p.r[2]);_q.setFromEuler(_e);_p.set(p.p[0],p.p[1],p.p[2]);_s.set(p.s[0],p.s[1],p.s[2]);
  _m.compose(_p,_q,_s);g.applyMatrix4(_m);
  const n=g.attributes.position.count,col=new Float32Array(n*3);_c.set(p.c);
  if(SOFT&&p.glow){_c.getHSL(_hsl);_c.setHSL(_hsl.h,_hsl.s*.4,Math.min(.6,_hsl.l*.75))}
  for(let i=0;i<n;i++){col[i*3]=_c.r;col[i*3+1]=_c.g;col[i*3+2]=_c.b}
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
const matLand=new THREE.MeshPhongMaterial({vertexColors:true,flatShading:true,specular:0x5a6470,shininess:38});
let envRT=null;
function buildEnv(){
 if(envRT){envRT.dispose();envRT=null}
 matMetal.envMap=null;
 if(QL>=1){
  const es=new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50,16,10),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
   vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float h;void main(){vec3 up=vec3(.02,.03,.06),hz=vec3(.3,.34,.42),dn=vec3(.05,.055,.065);vec3 c=h>0.?mix(hz,up,pow(clamp(h*1.4,0.,1.),.6)):mix(hz*.5,dn,clamp(-h*2.,0.,1.));gl_FragColor=vec4(c,1.);}'})));
  for(const q of[[-30,25,-30,10,0xffffff],[32,18,20,7,0xcfe0ff],[0,44,0,10,0xdfe8ff],[10,5,-45,6,0xffd9a0],[-28,10,30,5,0xffe6c0]]){
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(q[3],q[3]),new THREE.MeshBasicMaterial({color:q[4],side:THREE.DoubleSide}));pl.position.set(q[0],q[1],q[2]);pl.lookAt(0,0,0);es.add(pl);
  }
  envRT=new THREE.WebGLCubeRenderTarget(64);new THREE.CubeCamera(.1,200,envRT).update(renderer,es);matMetal.envMap=envRT.texture;
 }
 matMetal.needsUpdate=true;
}
/* enemy lights that really light (and glint off) the defenses: a few point lights follow the closest enemies, plus one flash light for explosions and muzzle flashes */
const ELIGHTS=[0,1,2,3].map(()=>new THREE.PointLight(0xffffff,0,48,1.6));let eLcount=3;
function applyLights(){
 for(const l of ELIGHTS)scene.remove(l);
 eLcount=[2,3,4][QL];for(let i=0;i<eLcount;i++)scene.add(ELIGHTS[i]);
 for(const m of[matMetal,matLand,matLit])m.needsUpdate=true;
}
const mkMesh=(m,metal)=>{
 const g=new THREE.Group();
 if(m.lit){const a=new THREE.Mesh(m.lit,metal===2?matLand:metal?matMetal:matLit);a.matrixAutoUpdate=true;g.add(a);g.userData.lit=a}
 if(m.glow){const b=new THREE.Mesh(m.glow,matGlow);g.add(b);g.userData.glow=b}
 return g;
};
/* palette: silver for defenses */
const SM=0x9ba4af,SL=0xc9d1db,SD=0x4a505a;
const MT=0x2b3652,PL=0x41537a,DK=0x141a2c,LT=0x8fa6d6,CY=0xd8dee8,AM=0xffb53d,RD=0xff4d6a,GN=0x5dff9a,VI=0xa67bff,WH=0xe8f2ff;
/* ---------- structure models: {base, head, muz[x,y,z], hy} ---------- */
const MODELS={};
function buildStruct(k){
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
