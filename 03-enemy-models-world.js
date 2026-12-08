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
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 vD;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}'
  +'void main(){vec3 d=normalize(vD);float h=d.y;vec3 lo=vec3(.026,.03,.046),mid=vec3(.004,.006,.012),hi=vec3(.0015,.002,.004);float a=clamp(h,0.,1.);vec3 c=mix(lo,mid,smoothstep(0.,.25,a));c=mix(c,hi,smoothstep(.2,.9,a));'
  +'c+=vec3(.05,.034,.026)*pow(1.-a,14.);'
  +'if(h>0.){vec2 uv=d.xz/(h+.14)*1.25+vec2(3.,7.);float n=fbm(uv),n2=fbm(uv*2.3+n*1.6);float cl=smoothstep(.46,.8,n*.7+n2*.45)*smoothstep(.02,.2,h);float mg=pow(max(dot(d,normalize(vec3(-.4,.8,.35))),0.),10.);vec3 cc=mix(vec3(.012,.016,.026),vec3(.075,.09,.125),smoothstep(.45,.9,n2))+vec3(.1,.12,.16)*mg*.9;c=mix(c,cc,cl*.8);c+=vec3(.05,.065,.1)*mg*.5*(1.-cl);}'
  +'if(h<0.)c=mix(lo,vec3(.002,.003,.006),clamp(-h*2.5,0.,1.));gl_FragColor=vec4(c,1.);}'});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(480,32,20),skyMat);sky.renderOrder=-10;scene.add(sky);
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
const LD=.62,dk=c=>new THREE.Color(c).multiplyScalar(LD).getHex();
const landT=()=>COS.find(c=>c.id===SV.cos)||COS[0];
/* wide ground all around the base, so the base sits on real earth instead of floating */
const groundTex=(()=>{try{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#bdbdbd';x.fillRect(0,0,256,256);
 for(let i=0;i<26;i++){const gx=hash(i*2.9)*256,gy=hash(i*6.1+3)*256,gr=x.createRadialGradient(gx,gy,2,gx,gy,16+hash(i)*34),v=hash(i*1.3)>.5?255:60;gr.addColorStop(0,'rgba('+v+','+v+','+v+',.28)');gr.addColorStop(1,'rgba('+v+','+v+','+v+',0)');x.fillStyle=gr;x.fillRect(0,0,256,256)}
 for(let i=0;i<2600;i++){const v=90+Math.floor(hash(i*1.7)*165);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(hash(i*3.3+1)*256,hash(i*5.9+2)*256,1+hash(i)*2,1+hash(i*2)*2)}
 for(let i=0;i<340;i++){const px=hash(i*7.7)*256,py=hash(i*4.1+5)*256,l=3+hash(i*9.1)*7,an=-1.57+(hash(i*2.2)-.5)*1.2;x.strokeStyle='rgba('+(hash(i)>.5?'255,255,255':'0,0,0')+','+(.12+hash(i*3)*.2)+')';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(an)*l,py+Math.sin(an)*l);x.stroke()}
 for(let i=0;i<40;i++){const px=hash(i*8.3)*256,py=hash(i*5.3+1)*256,rr=1.5+hash(i*3.9)*4;x.fillStyle='rgba(20,18,14,.4)';x.beginPath();x.ellipse(px,py,rr*1.3,rr,hash(i)*3,0,6.3);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.ellipse(px-.6,py-.6,rr*.8,rr*.6,hash(i)*3,0,6.3);x.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(60,60);try{t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}catch(e){}return t}catch(e){return null}})();
const groundMat=new THREE.MeshPhongMaterial({color:0x2a3320,map:groundTex||null,specular:0x14181d,shininess:14,bumpMap:groundTex||null,bumpScale:.12});
const GY=-1.7;
const ground=new THREE.Mesh(new THREE.CircleGeometry(340,32),groundMat);ground.receiveShadow=true;ground.rotation.x=-Math.PI/2;ground.position.y=GY;scene.add(ground);
let propsMesh=null,propsFor='';
const ico=(r,c,x,y,z,o)=>part(new THREE.IcosahedronGeometry(r,1),c,x,y,z,o);
/* tree species: each land theme grows its own mix (pine, fir, oak, birch, palm, cactus, dead trees, bushes) */
function mkTree(p,T,x,z,s,i){
 const r=hash(i*6.3+1.7),v=.7+hash(i*2.3)*.6,tk=0x2b1f16;
 const lcol=(m,mix)=>{const c=new THREE.Color(T.tr||T.top||0x2c4a30);if(mix)c.lerp(new THREE.Color(mix),.5);return c.multiplyScalar(LD*m*v).getHex()};
 const kind=T.id==='nat'?(r<.3?'pine':r<.45?'fir':r<.75?'oak':r<.93?'birch':'dead'):T.id==='jun'?(r<.38?'palm':r<.78?'oak':r<.9?'bush':'dead'):T.id==='arc'?(r<.55?'fir':r<.85?'pine':'dead'):T.id==='des'?(r<.5?'cactus':r<.8?'dead':'bush'):(r<.7?'dead':'bush');
 const lean=(hash(i*1.9)-.5)*.1;
 if(kind==='pine'){
  p.push(cyl(.1*s,.17*s,1.4*s,5,tk,x,GY+.7*s,z));
  for(let k=0;k<4;k++)p.push(cone((1.15-k*.24)*s,(1.6-k*.18)*s,7,lcol(1),x+lean*k*s,GY+(1.1+k*.95)*s,z,{r:[0,hash(i*3+k)*3,0]}));
 }else if(kind==='fir'){
  p.push(cyl(.08*s,.14*s,1.2*s,5,tk,x,GY+.6*s,z));
  for(let k=0;k<6;k++)p.push(cone((.95-k*.13)*s,1.15*s,7,lcol(.85+k*.05),x+lean*k*s,GY+(.95+k*.6)*s,z,{r:[0,hash(i*3+k)*3,0]}));
 }else if(kind==='oak'){
  p.push(cyl(.12*s,.2*s,1.6*s,6,tk,x,GY+.8*s,z));
  p.push(ico(.9*s,lcol(1),x,GY+2.05*s,z,{s:[1,.85,1]}));
  for(let k=0;k<4;k++){const an=hash(i*5+k)*TAU,d=.55*s;p.push(ico((.45+hash(i+k)*.2)*s,lcol(1.12+k*.04),x+Math.sin(an)*d,GY+(1.7+hash(i*3+k)*.7)*s,z+Math.cos(an)*d))}
 }else if(kind==='birch'){
  p.push(cyl(.06*s,.09*s,2.3*s,5,0xcfc9bb,x,GY+1.15*s,z));
  for(let k=0;k<3;k++){const an=hash(i*7+k)*TAU;p.push(ico((.42+hash(i+k)*.14)*s,lcol(1.5,0x8aa23a),x+Math.sin(an)*.25*s,GY+(1.9+k*.4)*s,z+Math.cos(an)*.25*s,{s:[1,1.2,1]}))}
 }else if(kind==='dead'){
  const dc=0x3a3028;p.push(cyl(.05*s,.16*s,2.1*s,5,dc,x,GY+1.05*s,z));
  for(let b=0;b<4;b++){const yw=hash(i*4+b)*TAU,t=(b%2?1:-1)*(.7+hash(i+b)*.4),dx=-Math.sin(t)*.45*s,dy=Math.cos(t)*.45*s,hy=GY+(1.1+b*.28)*s;
   p.push(cyl(.015*s,.05*s,.9*s,4,dc,x+dx*Math.cos(yw),hy+dy,z-dx*Math.sin(yw),{r:[0,yw,t]}))}
 }else if(kind==='palm'){
  const a=hash(i*2.9)*TAU,lx=Math.sin(a)*.09,lz=Math.cos(a)*.09;
  for(let k=0;k<5;k++)p.push(cyl(.09*s,.12*s,.58*s,6,0x4a3a2a,x+lx*k*s,GY+(.29+.55*k)*s,z+lz*k*s));
  const tx=x+lx*5*s,tz=z+lz*5*s,ty=GY+2.85*s;
  p.push(ico(.34*s,lcol(1.1),tx,ty,tz));
  for(let f=0;f<7;f++){const an=f*.897+hash(i)*2;p.push(ico(.55*s,lcol(1+(f%2)*.18),tx+Math.sin(an)*.75*s,ty-.1*s-(f%2)*.08*s,tz+Math.cos(an)*.75*s,{s:[1.7,.2,.6],r:[0,an,0]}))}
 }else if(kind==='cactus'){
  const cg=new THREE.Color(0x3f5f35).multiplyScalar(LD*(1+v*.4)).getHex();
  p.push(cyl(.14*s,.17*s,1.5*s,7,cg,x,GY+.75*s,z),ico(.15*s,cg,x,GY+1.5*s,z));
  p.push(box(.3*s,.09*s,.09*s,cg,x+.15*s,GY+.85*s,z),cyl(.075*s,.08*s,.55*s,6,cg,x+.3*s,GY+1.1*s,z),ico(.08*s,cg,x+.3*s,GY+1.38*s,z));
  p.push(box(.26*s,.09*s,.09*s,cg,x-.13*s,GY+.6*s,z),cyl(.07*s,.075*s,.42*s,6,cg,x-.26*s,GY+.8*s,z),ico(.075*s,cg,x-.26*s,GY+1.03*s,z));
 }else{
  p.push(ico(.42*s,lcol(.9),x,GY+.25*s,z,{s:[1.3,.8,1.3]}),ico(.3*s,lcol(1.05),x+.35*s,GY+.18*s,z+.1*s,{s:[1.2,.8,1.2]}),ico(.26*s,lcol(1.15),x-.3*s,GY+.15*s,z-.15*s,{s:[1.2,.8,1.2]}));
 }
}
function buildProps(T){
 if(propsMesh){scene.remove(propsMesh);for(const k of['lit','glow'])if(propsMesh.userData[k])propsMesh.userData[k].geometry.dispose()}
 const p=[],tree=(x,z,s,i)=>mkTree(p,T,x,z,s,i);
 for(let i=0;i<70;i++){
  const a=hash(i*3.1)*TAU,r=26+hash(i*5.7+1)*38,x=Math.sin(a)*r,z=Math.cos(a)*r,s=.7+hash(i*7.3+2)*1.2;
  if((T.tr&&i%3!==0)||(!T.tr&&i%3===0))tree(x,z,s,i);
  else{p.push(oct(.9*s,dk(T.rock),x,GY+.25*s-.1,z,{s:[1.25,.6,1],r:[0,hash(i)*3,0]}));
   for(let k=0;k<3;k++)p.push(oct((.25+hash(i*4+k)*.3)*s,dk(T.rock),x+(hash(i*5+k)-.5)*2.4*s,GY+.1,z+(hash(i*6+k)-.5)*2.4*s,{s:[1.2,.65,1],r:[0,hash(i+k)*6,0]}))}
 }
 if(T.tr)for(let i=0;i<150;i++){const a=hash(i*11.3+7)*TAU,r=66+hash(i*2.9+4)*70;tree(Math.sin(a)*r,Math.cos(a)*r,1.3+hash(i*8.1)*1.4,i+500)}
 propsMesh=mkMesh(merge(p,1),2);scene.add(propsMesh);propsFor=T.id;
}
/* distant mountain ranges and treeline: silhouettes against the horizon glow, so the world has an edge you can believe */
{
 const ring=(R,h0,amp,sd,top,bot,jag)=>{
  const N=220,pos=[],col=[],idx=[],tc=new THREE.Color(top),bc=new THREE.Color(bot);
  for(let i=0;i<=N;i++){
   const an=i/N*TAU,n=Math.sin(an*3+sd)*.5+Math.sin(an*7.3+sd*2)*.3+Math.sin(an*17+sd*3)*.14+Math.sin(an*41+sd)*.06,k=Math.max(0,n*.5+.55),y=GY+h0+amp*k*k+(jag?hash(i*3.7+sd)*jag:0);
   pos.push(Math.sin(an)*R,y,Math.cos(an)*R,Math.sin(an)*R,GY-3,Math.cos(an)*R);col.push(tc.r,tc.g,tc.b,bc.r,bc.g,bc.b);
   if(i<N){const a=i*2;idx.push(a,a+1,a+2,a+2,a+1,a+3)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=-5;scene.add(m);
 };
 ring(318,4,40,1.3,0x1a2236,0x080c16,0);
 ring(296,2,22,4.1,0x0c111c,0x05080f,1.4);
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
 if(h<-1.2)h=-1.2+(h+1.2)*.3;
 return h*sstep(5.2,9.5,Math.hypot(x,z));
}
/* a building sits on a flat pad: its highest ground point, with a foundation block down to the lowest */
function padInfo(i,j,w){
 const x0=i*CELL,z0=j*CELL,W=w*CELL;let hi=-99,lo=99;
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){const h=terrH(x0+W*a/2,z0+W*b/2);if(h>hi)hi=h;if(h<lo)lo=h}
 return{hi,lo};
}
/* ---------- organic land outline: edge cells of an exposed side are bitten away, so land is never a clean square ---------- */
const PROT=new Set();
const secPres=(sx,sz,ex)=>G.secs.has(secKey(sx,sz))||(ex&&ex[0]===sx&&ex[1]===sz);
function cutCell(i,j,ex){
 if(PROT.has(i+','+j))return false;
 const sx=Math.floor((i+3)/SEC),sz=Math.floor((j+3)/SEC),a=i+3-sx*SEC,b=j+3-sz*SEC;
 let e=9,dx=0,dz=0;
 if(!secPres(sx-1,sz,ex)&&a<e){e=a;dx=-1;dz=0}
 if(!secPres(sx+1,sz,ex)&&SEC-1-a<e){e=SEC-1-a;dx=1;dz=0}
 if(!secPres(sx,sz-1,ex)&&b<e){e=b;dx=0;dz=-1}
 if(!secPres(sx,sz+1,ex)&&SEC-1-b<e){e=SEC-1-b;dx=0;dz=1}
 if(e>1)return false;
 const n=hash(i*12.9+j*78.2+TSEED*3.3);
 if(e===0)return n<.34;
 return n<.16&&cutCell(i+dx,j+dz,ex);
}
function cellPresent(i,j,ex){return secPres(Math.floor((i+3)/SEC),Math.floor((j+3)/SEC),ex)&&!cutCell(i,j,ex)}
function sectionMesh(sx,sz){
 setLandTheme();
 const NS=3,ex=[sx,sz],T=landT(),h2=CELL/NS,sd=sx*31+sz*17+7,i0=sx*SEC-3,j0=sz*SEC-3,P=(i,j)=>cellPresent(i,j,ex);
 const grass=new THREE.Color(T.top),rock=new THREE.Color(T.rock),soil=new THREE.Color(T.soil),rim=new THREE.Color(T.rim),tc=new THREE.Color(),cm=new THREE.Color();
 const pos=[],nor=[],col=[],idx=[],vmap=new Map(),vtop=[],e=.12;
 function V(hx,hz){
  const key=(hx+3000)*6000+(hz+3000);let id=vmap.get(key);if(id!==undefined)return id;
  const x=hx*h2,z=hz*h2,h=terrH(x,z);
  const gx=(terrH(x+e,z)-terrH(x-e,z))/(2*e),gz=(terrH(x,z+e)-terrH(x,z-e))/(2*e),sl=Math.hypot(gx,gz),nl=Math.hypot(gx,1,gz);
  const ci=hx%NS?[Math.floor(hx/NS)]:[hx/NS-1,hx/NS],cj=hz%NS?[Math.floor(hz/NS)]:[hz/NS-1,hz/NS];
  let edge=false;for(const a of ci)for(const b of cj)if(!P(a,b))edge=true;
  const q=edge?[(hash(x*3.7+z*1.9+TSEED)-.5)*.5,(hash(x*2.3+z*4.1-TSEED)-.5)*.5]:[0,0];
  id=pos.length/3;vmap.set(key,id);vtop[id]=[x+q[0],h,z+q[1]];
  pos.push(x+q[0],h,z+q[1]);nor.push(-gx/nl,1/nl,-gz/nl);
  tc.copy(grass);const pt=Math.sin(x*.85+TSEED)*Math.sin(z*.7-TSEED*.5)+Math.sin(x*2.1+z*1.8)*.5;
  tc.lerp(soil,sstep(.5,1.4,pt)*.6).lerp(rock,Math.max(sstep(.3,.85,sl),sstep(2.3,3.5,h)));
  tc.multiplyScalar(1.4*LD*(.78+.22*sstep(-1.6,.2,h))*(1-.28*sstep(-1.2,-.4,-pt))*(1+(hash(hx*7.1+hz*13.3+sd)-.5)*.22)*(1+.14*Math.sin(x*3.3+TSEED)*Math.sin(z*2.9-TSEED)));
  col.push(tc.r,tc.g,tc.b);vcol[id]=[tc.r,tc.g,tc.b];return id;
 }
 const walls=[],vcol=[];
 for(let j=j0;j<j0+SEC;j++)for(let i=i0;i<i0+SEC;i++){
  if(!P(i,j))continue;
  for(let qb=0;qb<NS;qb++)for(let qa=0;qa<NS;qa++){
   const hx=NS*i+qa,hz=NS*j+qb,a=V(hx,hz),b=V(hx+1,hz),c=V(hx,hz+1),d=V(hx+1,hz+1);idx.push(a,c,b,b,c,d);
  }
  if(!P(i,j-1))for(let k=0;k<NS;k++)walls.push([V(NS*i+k,NS*j),V(NS*i+k+1,NS*j),0,-1]);
  if(!P(i,j+1))for(let k=0;k<NS;k++)walls.push([V(NS*i+k,NS*j+NS),V(NS*i+k+1,NS*j+NS),0,1]);
  if(!P(i-1,j))for(let k=0;k<NS;k++)walls.push([V(NS*i,NS*j+k),V(NS*i,NS*j+k+1),-1,0]);
  if(!P(i+1,j))for(let k=0;k<NS;k++)walls.push([V(NS*i+NS,NS*j+k),V(NS*i+NS,NS*j+k+1),1,0]);
 }
 /* natural edge: the land eases down into the surrounding earth in a rough embankment (no vertical cliff, no floating slab) */
 const gc=new THREE.Color(groundMat.color).multiplyScalar(.95),acc=new Map();
 for(const w of walls)for(const v of[w[0],w[1]]){const o=acc.get(v)||[0,0];o[0]+=w[2];o[1]+=w[3];acc.set(v,o)}
 const bot=new Map();
 for(const[v,o]of acc){
  const A=vtop[v],l=Math.hypot(o[0],o[1])||1,r=hash(A[0]*3.1+A[2]*1.3+TSEED);
  const run=Math.min(5.5,(A[1]-GY+.2)*(1.7+r*.9));
  bot.set(v,[A[0]+o[0]/l*run+(hash(A[2]*2.7+A[0])-.5)*.6,GY-.03,A[2]+o[1]/l*run+(hash(A[0]*2.1-A[2])-.5)*.6]);
 }
 const addTri=(a,b,c)=>{
  const A=pos.slice(a*3,a*3+3),B=pos.slice(b*3,b*3+3),C=pos.slice(c*3,c*3+3);
  const ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);
  if(ny<0)idx.push(a,c,b);else idx.push(a,b,c);
 };
 const skm=new Map();
 const SK=(v,lv)=>{
  const key=v*3+lv;let id=skm.get(key);if(id!==undefined)return id;
  const A=vtop[v],B=bot.get(v),o=acc.get(v),l=Math.hypot(o[0],o[1])||1,ox=o[0]/l,oz=o[1]/l;
  const m=lv===1,k=m?.5:1,r=hash(A[0]*5.3+A[2]*2.9+TSEED),y=m?A[1]+(B[1]-A[1])*(.38+r*.14):B[1];
  const px=A[0]+(B[0]-A[0])*k+(m?(r-.5)*.4:0),pz=A[2]+(B[2]-A[2])*k+(m?(hash(A[2]*3.7+A[0])-.5)*.4:0);
  const sl=m?.5:.3,nl=Math.hypot(ox*sl,1,oz*sl),vc=vcol[v];
  pos.push(px,y,pz);nor.push(ox*sl/nl,1/nl,oz*sl/nl);
  if(m)col.push(vc[0]*.62+gc.r*.38,vc[1]*.62+gc.g*.38,vc[2]*.62+gc.b*.38);else col.push(gc.r,gc.g,gc.b);
  id=pos.length/3-1;skm.set(key,id);return id;
 };
 const deco=[];
 
 for(const w of walls){
  const t0=w[0],t1=w[1],m0=SK(t0,1),m1=SK(t1,1),b0=SK(t0,2),b1=SK(t1,2);
  addTri(t0,t1,m0);addTri(t1,m1,m0);addTri(m0,m1,b0);addTri(m1,b1,b0);
  const A=vtop[w[0]],r=hash(A[0]*4.1+A[2]*2.3);
  if(r<.3)deco.push(oct(.18+r*.5,dk(T.rock),A[0]+w[2]*.5,A[1]-.4,A[2]+w[3]*.5,{s:[1.3,.8,1.1],r:[0,r*9,0]}));
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 geo.setIndex(idx);geo.computeBoundingSphere();
 const tm=new THREE.Mesh(geo,matTerrain);tm.receiveShadow=true;
 /* pebbles, rocks, bushes and grass clumps lying on the ground */
 const NT=QL===0?30:QL===1?60:90;
 for(let n=0;n<NT;n++){
  const x=(i0+hash(sd+n*2.1)*SEC)*CELL,z=(j0+hash(sd+n*3.7+9)*SEC)*CELL;
  if(!P(Math.floor(x/CELL),Math.floor(z/CELL)))continue;
  if(!sx&&!sz&&Math.hypot(x,z)<2.7)continue;
  const h=terrH(x,z),k=n%10,r1=hash(sd+n*1.3+4),r2=hash(sd+n*4.1+7);
  if(k<2)deco.push(oct(.1+r1*.12,dk(dk(dk(T.rock))),x,h+.03,z,{s:[1.4,.55,1.1],r:[0,r1*3,0]}));
  else if(k===2)deco.push(oct(.16+r1*.2,dk(dk(dk(T.rock))),x,h+.05,z,{s:[1.3,.7,1],r:[0,r2*6,0]}));
  else if(k===3&&T.tr)deco.push(oct(.18+r1*.14,new THREE.Color(T.top).multiplyScalar(LD*(.9+r2*.5)).getHex(),x,h+.14,z,{s:[1.3,.9,1.3],r:[0,r2*6,0]}),oct(.12+r1*.1,new THREE.Color(T.top).multiplyScalar(LD*(1.2+r1*.5)).getHex(),x+.12,h+.2,z-.06,{s:[1,.9,1]}));
  else{
   const gc=new THREE.Color(T.top).multiplyScalar(LD*(1.1+r1*.9)).getHex();
   for(let b=0;b<3+(n&1);b++){const ox=(hash(n*5+b)-.5)*.16,oz=(hash(n*7+b+2)-.5)*.16,hh=.16+hash(n*3+b)*.22;deco.push(cone(.035,hh,3,gc,x+ox,h+hh*.5,z+oz,{r:[(hash(n+b)-.5)*.5,0,(hash(n*2+b)-.5)*.5]}))}
  }
 }
 const g=new THREE.Group();g.add(tm);if(deco.length)g.add(mkMesh(merge(deco,1),2));
 g.userData.kind=landKind(sx,sz);
 return g;
}
