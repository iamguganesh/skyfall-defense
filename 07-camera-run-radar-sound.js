'use strict';
/* ---------- sound: effects + procedural sci-fi music (no audio files needed) ---------- */
let AC=null,OUT=null,MUSB=null,nbuf=null;const sndT={};
function audioInit(){
 if(AC){if(AC.state==='suspended')AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null;return}
 const cp=AC.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;cp.connect(AC.destination);
 OUT=AC.createGain();OUT.gain.value=.9;OUT.connect(cp);
 MUSB=AC.createGain();MUSB.gain.value=0;MUSB.connect(cp);
 if(AC.state==='suspended')AC.resume();
 musicStart();
}
function tone(ty,f0,f1,d,v){const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d)}
function getNbuf(){if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}return nbuf}
/* noise burst; f0 (optional) is the starting filter pitch, so it can sweep down like a real explosion */
function noise(d,v,f,f0){
 const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();s.buffer=getNbuf();s.loop=true;fl.type='lowpass';
 fl.frequency.setValueAtTime(f0||f,t);if(f0)fl.frequency.exponentialRampToValueAtTime(Math.max(40,f),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(OUT);s.start(t);s.stop(t+d);
}
const later=(f,ms)=>setTimeout(()=>{if(AC&&AC.state==='running')try{f()}catch(e){}},ms);
const SND={gat:()=>tone('square',700,300,.05,.025),can:()=>{tone('sawtooth',150,40,.2,.07);noise(.15,.05,900)},mis:()=>noise(.25,.05,1800),laser:()=>tone('sawtooth',1200,300,.09,.035),zap:()=>{tone('square',900,100,.2,.06);noise(.1,.05,4000)},
 /* destruction: a sweeping blast, a low thump and a crackle of debris */
 boom:()=>{noise(.4,.13,180,2600);tone('sine',120,32,.35,.16);later(()=>noise(.18,.05,500,3200),90)},
 bigboom:()=>{noise(1.1,.28,90,1900);tone('sine',70,20,1,.3);tone('sawtooth',58,24,.8,.06);later(()=>noise(.5,.12,260,2600),170);later(()=>noise(.4,.08,200,2000),430);later(()=>tone('sine',48,20,.7,.18),260)},
 exp:()=>{noise(.6,.16,120,1500);tone('sine',90,26,.5,.14)},
 /* a building falling apart: crunch, deep thump and falling metal pieces */
 crash:()=>{noise(.8,.2,140,2400);tone('sine',85,22,.7,.2);for(let i=0;i<4;i++){const d=80+i*95+Math.random()*60,f=900+Math.random()*1500;later(()=>{tone('triangle',f,f*.35,.1,.035);noise(.1,.04,2500,5000)},d)}},
 eshot:()=>tone('triangle',500,200,.07,.02),bomb:()=>tone('sine',500,150,.5,.04),
 blip:()=>{tone('sine',880,880,.08,.05);later(()=>tone('sine',1320,1320,.08,.05),110)},alarm:()=>{tone('square',440,440,.15,.04);later(()=>tone('square',330,330,.2,.04),170)},
 good:()=>{tone('triangle',660,990,.18,.06)},ui:()=>tone('square',900,700,.04,.03),bad:()=>tone('sawtooth',200,100,.15,.04)};
function sfx(n){
 if(!SV.snd||!AC||AC.state!=='running')return;
 const now=AC.currentTime,gap=n==='gat'?.045:n==='boom'?.06:n==='crash'||n==='bigboom'?.12:.03;if(sndT[n]&&now-sndT[n]<gap)return;sndT[n]=now;
 try{SND[n]&&SND[n]()}catch(e){}
}
/* ---------- music: dark synth pads, pulsing bass, arpeggio and soft percussion; it builds up when enemies are near ---------- */
const CHORDS=[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],ARP=[0,1,2,1,0,2,1,2],PENT=[62,65,69,72,74,77];
const mf=m=>440*Math.pow(2,(m-69)/12);
let musOn=0,musT=0,musN=0,musI=0;
function mnote(ty,f,t,dur,v,fc,atk,det){
 const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
 o.type=ty;o.frequency.value=f;if(det)o.detune.value=det;fl.type='lowpass';fl.frequency.value=fc||1200;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(atk||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(fl);fl.connect(g);g.connect(MUSB);o.start(t);o.stop(t+dur+.05);
}
function mkick(t){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(MUSB);o.start(t);o.stop(t+.2)}
function mhat(t){const s=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();s.buffer=getNbuf();fl.type='highpass';fl.frequency.value=7000;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(fl);fl.connect(g);g.connect(MUSB);s.start(t);s.stop(t+.06)}
function musSched(n,t){
 const ch=CHORDS[Math.floor(n/16)%4],st=n%16,I=musI;
 if(st===0){
  for(const m of ch){mnote('sawtooth',mf(m),t,5.8,.045,600+I*600,1.6,-7);mnote('sawtooth',mf(m),t,5.8,.045,600+I*600,1.6,7)}
  mnote('sine',mf(ch[0]-12),t,5.8,.1,300,.8);
 }
 if(I>.12&&st%2===0)mnote('sawtooth',mf(ch[0]-12+(st%8===6?7:0)),t,.28,.09+.04*I,240+I*600,.01);
 if(I>.5&&st%2===1)mnote('sawtooth',mf(ch[0]-12),t,.18,.06,300+I*500,.01);
 if(I>.3&&QL>0){const k=ARP[st%8];mnote('square',mf(ch[k]+12+(st>=8?12:0)),t,.2,.022,1300+I*1500,.005)}
 if(I>.45&&st%4===0)mkick(t);
 if(I>.6&&QL>0&&st%2===1)mhat(t);
 if(I<.4&&st%4===2&&Math.random()<.4){const m=PENT[Math.floor(Math.random()*PENT.length)]+12;mnote('sine',mf(m),t,2.2,.035,3000,.005);mnote('sine',mf(m),t+.47,1.6,.014,3000,.005)}
 if(n%32===12){mnote('sine',1568,t,.5,.02,4000,.003);mnote('sine',1568,t+.31,.4,.009,4000,.003)}
}
function musTick(){
 if(!AC||AC.state!=='running'||!MUSB)return;
 const on=SV.snd&&SV.mus!==0;
 MUSB.gain.setTargetAtTime(on?(G.paused?.12:.5):0,AC.currentTime,.4);
 const want=G.mode==='play'?Math.min(1,G.E.length/7+(G.boss?.35:0)):0;musI+=(want-musI)*.12;
 if(musT<AC.currentTime)musT=AC.currentTime+.05;
 if(!on)return;
 while(musT<AC.currentTime+.45){musSched(musN,musT);musN++;musT+=.3125}
}
function musicStart(){if(musOn)return;musOn=1;musT=AC.currentTime+.1;setInterval(musTick,120)}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
/* ---------- commander radio: urgent voice lines + subtitles + radio squelch ---------- */
const BEARSAY={N:'north',NE:'north-east',E:'east',SE:'south-east',S:'south',SW:'south-west',W:'west',NW:'north-west'};
const RADIO={
 start:['Commander online. Hostiles inbound. Build now, build fast!','All stations, this is command. Contacts on the scope. Get those turrets up, move!','They are coming. No time to waste! Place your defenses!'],
 e_hel:['Rotors, {b}! {n} choppers, brace, brace!','Helicopters inbound from the {b}! Tighten up, move!','{n} gunships, {b}! Weapons hot, now!','Choppers on the scope, {b}. They are closing fast!'],
 e_fig:['Fast movers, {b}! Seconds out, eyes up!','Fighters from the {b}! They are on us, fire at will!','{n} jets inbound {b}, high speed! Get ready!'],
 e_bom:['Bombers, {b}! Protect the core, protect the generator!','Heavy bombers inbound from the {b}! Do not let them drop!','Bomb run from the {b}! Shoot them down, now!'],
 e_ste:['Stealth contacts, {b}! They are cloaked, get radar up!','Ghosts on the scope, {b}! I can barely see them!','Cloaked craft, {b}! Light them up before they hit us!'],
 e_spc:['Unknown craft, {b}! Not ours! Open fire, all turrets!','Alien contact from the {b}! This is not a drill!','Energy signature, {b}! It is not human, hit it hard!'],
 e_drn:['Drone swarm, {b}! Kamikazes, shoot them down!','Swarm inbound from the {b}! They are diving, flak, now!','{n} suicide drones, {b}! Do not let them reach the buildings!'],
 e_dsr:['Disruptor, {b}! EMP coming, kill it first!','Jammer craft from the {b}! It will shut your turrets down, take it out!'],
 e_zep:['Siege airship, {b}! Heavy shells incoming, break it apart!','Artillery airship from the {b}! It outranges you, hit it with everything!'],
 e_bos:['Colossus, {b}! All hands, all weapons! This is the big one!','Carrier on the scope, {b}! Everything you have, fire, fire, fire!','Massive vessel from the {b}! Hold the line, do not break!'],
 vague:['Contact! Something fast inbound, I cannot read it!','Signals on the scope, unclear! Stay sharp!','Unknown contact closing! Get ready!'],
 vague_b:['Contact, {b}! Cannot identify it, brace!','Something inbound from the {b}! Stand by!'],
 storm_scan:['Storm static! The scope is jammed, I am blind out here!','Interference! Radar is scrambled, trust your eyes!'],
 ev_storm:['Electronic storm rolling in! Radar is degraded, rely on your eyes!','Static everywhere! We are half blind, keep firing!'],
 ev_heavy:['Heavy invasion! They are coming from every direction, hold the line!','Multiple formations, multiple bearings! Full assault, move!'],
 ev_meteor:['Meteor shower! Take cover, debris inbound!','Rocks falling out of the sky! Keep the defenses tight!'],
 ev_visitor:['Unknown vessel in our airspace! Advanced tech, do not let it close!','Something big and quiet just entered the sector! Eyes on it!'],
 ev_stealth:['Stealth wave! They are cloaked, radar up, now!','Cloaked contacts everywhere! Find them before they hit!'],
 core_hit:['Core under fire! Protect it!','They are hitting the core! Push them back!','Core taking damage! Kill them, now!'],
 core_crit:['Core critical! Repair it or we are finished!','Core is failing! Repair, repair, repair!','We cannot take another hit on the core! Fix it, now!'],
 hurt:['{n} is damaged! Repair it before it drops!','Armor failing on the {n}! Patch it up, quick!','The {n} is hurting! Get a repair on it, now!','{n} will not last! Repair it!'],
 lost_struct:['We lost the {n}! Rebuild, fast!','{n} is gone! Fill that gap, now!','Defense down! They are breaking through, plug that hole!','{n} destroyed! Replace it, move!'],
 fixed:['{n} patched. Back in the fight!','Repairs done on the {n}. Keep firing!','{n} is holding. Do not let up!'],
 fix_all:['Emergency repairs! All stations patched, move on!'],
 shield_down:['Shield is down! Cover is gone!','Shield overloaded! They are through, hit them hard!'],
 emp:['EMP hit! Turrets offline for three seconds, hold on!','Disruptor pulse! Defenses are dark, hang tight!'],
 kill:['Target down! Next!','Splash one! Keep firing!','Got him! Do not stop!','That is a kill! Reload, reload!','Scratch one! Stay on them!'],
 streak:['{k} down! Keep the pressure on!','{k} confirmed kills! Do not slow down!','Good shooting, {k} down! More coming!'],
 big_kill:['Heavy target destroyed! Now the rest!','Big one is down! Keep firing!','That one is finished! Stay on guard!'],
 boss_down:['Colossus destroyed! Do not relax, more are coming!','The big one is down! Rebuild, they will be back harder!'],
 clear:['Sky is clear... for now. Rebuild, upgrade, they are coming back!','Scope is clear. Use the quiet, fix everything, fast!'],
 land:['{k} secured! Dig in, build it up, quick!','New ground, {k}! Fortify it, move!'],

 cv_go:['Supply convoy rolling! Keep the road clear, they will go for it!','Convoy on the road! Cover it, move, move!','Trucks are moving! Protect the convoy!'],
 cv_ok:['Convoy delivered, {k} credits! Spend it fast!','Supplies in! {k} credits, build now!','Convoy home safe, {k} credits! Good work!'],
 cv_hit:['Convoy is hit, it is burning! Cover it, now!','Convoy taking fire! Protect that truck!'],
 cv_lost:['Convoy lost! We lost the supplies!','Truck is down! Convoy destroyed, damn it!'],
 lost:['Core breached! Mayday, mayday! We are going down!','The core is gone! All stations, we have lost the base!','They broke through! It is over, base lost, base lost!','Core destroyed! No, no, no... we have lost everything!']
};
const RADCD={cv_hit:6000,cv_go:5000,cv_ok:3000,kill:7000,streak:3000,hurt:4500,core_hit:9000,core_crit:9000,clear:20000,big_kill:5000,fixed:3500};
let cmT=0,radPrio=0,radBox=null,radTxt=null,radHide=0,radVoice=null;const radLast={},radKT={};
function radUI(){
 if(radBox)return;
 const st=document.createElement('style');
 st.textContent='#cmdr{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 76px);transform:translateX(-50%);max-width:90vw;width:max-content;padding:7px 14px 7px 10px;background:rgba(22,6,8,.84);border-left:3px solid #ff5a4a;color:#ffd9c9;font:700 13px/1.25 "Courier New",monospace;letter-spacing:.03em;text-transform:uppercase;pointer-events:none;opacity:0;transition:opacity .15s;z-index:6;clip-path:polygon(0 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%)}#cmdr.on{opacity:1}#cmdr b{color:#ff9d4a;margin-right:8px;font-size:11px}#cmdr i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#ff3b3b;margin-right:6px;animation:cmb .5s infinite alternate}@keyframes cmb{to{opacity:.2}}';
 document.head.appendChild(st);
 radBox=document.createElement('div');radBox.id='cmdr';radBox.innerHTML='<i></i><b>CMDR</b><span></span>';radTxt=radBox.lastChild;document.body.appendChild(radBox);
}
function radPick(){
 try{
  const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));if(!vs.length)return null;
  const best=[/natural.*(guy|ryan|davis|christopher|eric|roger|steffan|brian|andrew)|(guy|ryan|davis|christopher|eric|roger|steffan|brian|andrew).*(natural|online)/i,/google uk english male/i,/daniel|aaron|arthur|oliver|alex|fred|tom\b/i,/david|mark|george|james|male|guy|ryan/i];
  for(const re of best){const v=vs.find(x=>re.test(x.name));if(v)return v}
  return vs.find(v=>/en-(US|GB)/i.test(v.lang))||vs[0];
 }catch(e){return null}
}
function radSquelch(on){
 if(!AC||AC.state!=='running'||!SV.snd)return;
 try{noise(on?.07:.05,.05,on?6000:4000,on?9000:7000);tone('square',on?1900:1300,on?1100:800,.04,.025)}catch(e){}
}
let radHiss=0;
function radSpeak(t,prio){
 if(!SV.snd||SV.cmd===0||!('speechSynthesis' in window))return;
 try{
  const ss=speechSynthesis;if(ss.speaking||ss.pending)ss.cancel();
  if(!radVoice)radVoice=radPick();
  /* real operators bark short clipped orders: each sentence is its own breath, the voice stays near normal pitch with small random changes so it never sounds looped */
  const parts=t.replace(/\.\.\./g,',').match(/[^.!?]+[.!?]*/g)||[t],n=parts.length;
  parts.forEach((p,i)=>{
   p=p.trim();if(!p)return;
   const u=new SpeechSynthesisUtterance(p),last=i===n-1,ord=/!$/.test(p);
   u.rate=(ord?1.22:1.12)+Math.random()*.1;u.pitch=(ord?.98:.9)+Math.random()*.08-(last?.04:0);u.volume=1;
   if(radVoice){u.voice=radVoice;u.lang=radVoice.lang}else u.lang='en-US';
   if(i===0)u.onstart=()=>{radSquelch(true);clearInterval(radHiss);radHiss=setInterval(()=>{try{if(AC&&AC.state==='running')noise(.2,.011,3400,2600)}catch(e){}},180)};
   if(last)u.onend=()=>{clearInterval(radHiss);radSquelch(false)};
   u.onerror=()=>{clearInterval(radHiss)};
   ss.speak(u);
  });
 }catch(e){}
}
function radSay(t,prio){
 radUI();radTxt.textContent=t;radBox.classList.add('on');
 const ms=Math.max(2300,t.length*72);cmT=performance.now()+ms*.8;radPrio=prio;
 clearTimeout(radHide);radHide=setTimeout(()=>radBox.classList.remove('on'),ms+400);
 radSpeak(t,prio);
}
function radio(key,v,prio){
 if(G.demo||G.mode!=='play')return;
 const pool=RADIO[key];if(!pool)return;prio=prio||1;
 const now=performance.now();
 if(now<cmT&&prio<=radPrio)return;
 if(radKT[key]&&now-radKT[key]<(RADCD[key]||0)&&prio<3)return;
 radKT[key]=now;
 let t;do{t=pool[Math.floor(Math.random()*pool.length)]}while(pool.length>1&&t===radLast[key]);radLast[key]=t;
 radSay(t.replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!==undefined?v[k]:''),prio);
}
function radioSpawn(list,b){
 const cnt={};for(const k of list)cnt[k]=(cnt[k]||0)+1;
 if(G.storm>0){radio('storm_scan',null,1);return}
 const bs=BEARSAY[bearName(Math.atan2(Math.sin(b),-Math.cos(b)))];
 if(G.radAcc>=.2){for(const k of['bos','zep','spc','dsr','bom','ste','drn','fig','hel'])if(cnt[k]){radio('e_'+k,{b:bs,n:cnt[k]},k==='bos'?3:1);return}}
 else if(G.radAcc>=.08)radio('vague_b',{b:bs},1);
 else radio('vague',null,1);
}
function radioHurt(s){
 if(s.t==='cc'){if(s.hp<s.maxhp*.3)radio('core_crit',null,3);else radio('core_hit',null,2);return}
 const r=s.hp/s.maxhp;
 if(r<.4&&!s.warnR){s.warnR=1;radio('hurt',{n:ST[s.t].n},2)}else if(r>.65)s.warnR=0;
}
function radioKill(e){
 if(e.k==='bos'){radio('boss_down',null,3);return}
 if(e.def.r>2.5)radio('big_kill',null,2);
 else if(G.kills%6===0)radio('streak',{k:G.kills},1);
 else if(Math.random()<.35)radio('kill',null,1);
 if(!G.E.some(x=>x!==e&&x.alive))radio('clear',null,1);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{speechSynthesis.cancel()}catch(e){}});
/* ---------- camera: instant-feeling SKY / BASE switch ---------- */
const CAM={mode:'home',yaw:0,pitch:.6,yv:0,drag:false,cell:null,t:1,fp:new THREE.Vector3(),fq:new THREE.Quaternion(),tp:new THREE.Vector3(),tq:new THREE.Quaternion(),ha:0};
const _lm=new THREE.Matrix4(),_eu=new THREE.Euler(0,0,0,'YXZ');
function lookQ(pos,tgt,q){_lm.lookAt(pos,tgt,_up);q.setFromRotationMatrix(_lm)}
/* SKY camera stands on the ground between the defenses (nearest free cell to the core) */
const walkOK=(x,z)=>{const i=Math.floor(x/CELL),j=Math.floor(z/CELL);return hasCell(i,j)&&!G.occ.has(i+','+j)};
function skyCell(){
 const c=CAM.cell;
 if(c){const i=Math.floor(c[0]/CELL),j=Math.floor(c[1]/CELL);if(walkOK(c[0],c[1])){c[2]=i;c[3]=j;return c}}
 const cc=G.cc||{x:0,z:0},tx=cc.x,tz=cc.z+2.6;let best=null,bd=1e9;
 for(let i=-15;i<=14;i++)for(let j=-15;j<=14;j++){
  if(!hasCell(i,j)||G.occ.has(i+','+j))continue;
  const w=cellW(i,j),d=(w[0]-tx)**2+(w[1]-tz)**2;if(d<bd){bd=d;best=[w[0],w[1],i,j]}
 }
 CAM.gy=null;return CAM.cell=best||[cc.x,cc.z+2.6,0,0];
}
/* free walking: stick or WASD moves you over open ground, buildings and cut-away edges block you */
function walk(dt){
 const fw=CAM.mz||0,rt=CAM.mx||0;if(!fw&&!rt)return;
 const c=skyCell(),sy=Math.sin(CAM.yaw),cy=Math.cos(CAM.yaw),sp=3.6*dt,l=Math.max(1,Math.hypot(fw,rt));
 const dx=(-sy*fw+cy*rt)/l*sp,dz=(-cy*fw-sy*rt)/l*sp;
 if(walkOK(c[0]+dx,c[1]))c[0]+=dx;
 if(walkOK(c[0],c[1]+dz))c[1]+=dz;
 CAM.bob=(CAM.bob||0)+dt*8;
}
function faceThreat(){
 const c=skyCell();let best=null,bd=1e9;
 for(const e of G.E){const d=(e.x-c[0])**2+(e.z-c[1])**2;if(d<bd){bd=d;best=e}}
 if(best){CAM.yaw=Math.atan2(-(best.x-c[0]),-(best.z-c[1]));CAM.pitch=clamp(Math.atan2(best.y-.85,Math.sqrt(bd))+.25,.05,1.2)}
}
function camTarget(){
 const cc=G.cc?G.cc:{x:0,z:0};
 if(CAM.mode==='man'){const s=G.man;if(s){CAM.tp.set(s.x,s.y+.3,s.z);_eu.set(CAM.pitch,CAM.yaw,0);CAM.tq.setFromEuler(_eu)}return}
 if(CAM.mode==='sky'){
  const c=skyCell(),gy=terrH(c[0],c[1])+.85;CAM.gy=CAM.gy==null?gy:CAM.gy+(gy-CAM.gy)*.25;CAM.tp.set(c[0],CAM.gy+((CAM.mx||CAM.mz)?Math.sin(CAM.bob||0)*.018:0),c[1]);_eu.set(CAM.pitch,CAM.yaw,0);CAM.tq.setFromEuler(_eu);return;
 }
 if(CAM.mode==='home'){
  const a=CAM.ha;CAM.tp.set(cc.x+Math.sin(a)*15,3.4,cc.z+Math.cos(a)*15);lookQ(CAM.tp,_v.set(cc.x,6.5,cc.z),CAM.tq);return;
 }
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const k of G.secs.keys()){const [a,b]=k.split(',').map(Number);x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)}
 const w=(x1-x0+1)*SW+(G.expand?SW*1.6:1.2),h=(z1-z0+1)*SW+(G.expand?SW*1.6:1.2),cx=(x0+x1)/2*SW,cz=(z0+z1)/2*SW;
 const vf=camera.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*camera.aspect),pit=.98;
 const zt=CAM.zoom==null?1:CAM.zoom;CAM.zs=CAM.zs==null?zt:CAM.zs+(zt-CAM.zs)*.2;
 const lim=Math.max(w,h)*.55;CAM.px=Math.max(-lim,Math.min(lim,CAM.px||0));CAM.pz=Math.max(-lim,Math.min(lim,CAM.pz||0));
 CAM.qx=CAM.qx==null?CAM.px:CAM.qx+(CAM.px-CAM.qx)*.25;CAM.qz=CAM.qz==null?CAM.pz:CAM.qz+(CAM.pz-CAM.qz)*.25;
 const dist=((Math.max(w/2/Math.tan(hf/2),h*.62/Math.tan(vf/2))+3)*1.5+4)*CAM.zs;CAM.dd=dist;
 CAM.tp.set(cx+CAM.qx,Math.sin(pit)*dist,cz+CAM.qz+Math.cos(pit)*dist+dist*.05);
 lookQ(CAM.tp,_v.set(cx+CAM.qx,0,cz+CAM.qz+dist*(innerHeight/innerWidth>1.5?.1:.04)),CAM.tq);
}
function setCam(m){
 if(CAM.mode===m)return;
 CAM.fp.copy(camera.position);CAM.fq.copy(camera.quaternion);CAM.mode=m;CAM.t=m==='home'?1:0;
 expandGroup.visible=m==='base'&&G.expand;gridLines.visible=false;
 if(m==='sky'){G.place=null;CAM.yv=0;faceThreat()}
 refreshPanels();
}
function updCam(dt){
 if(CAM.mode==='home')CAM.ha+=dt*.08;
 if(CAM.mode==='sky'&&G.mode==='play'&&!G.paused)walk(dt);
 if(window.joyVis)joyVis(CAM.mode==='sky'&&G.mode==='play');
 if(window.zoomVis)zoomVis(CAM.mode==='base'&&G.mode==='play');
 if(CAM.mode==='sky'&&!CAM.drag&&Math.abs(CAM.yv)>.002){CAM.yaw+=CAM.yv*dt;CAM.yv*=Math.max(0,1-3.5*dt)}
 const tf=CAM.mode==='man'?(camera.aspect<.8?70:56):CAM.mode==='sky'?(camera.aspect<.8?80:64):(camera.aspect<.8?64:52);
 if(Math.abs(camera.fov-tf)>.05){camera.fov+=(tf-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();setK()}
 if(window.manUpd)manUpd(dt);camTarget();
 if(CAM.t<1){CAM.t=Math.min(1,CAM.t+dt/.22);const k=1-Math.pow(1-CAM.t,3);camera.position.lerpVectors(CAM.fp,CAM.tp,k);camera.quaternion.slerpQuaternions(CAM.fq,CAM.tq,k)}
 else{camera.position.copy(CAM.tp);camera.quaternion.copy(CAM.tq)}
 if(G.shake>.002){const s=G.shake*.5;camera.position.x+=rnd(-s,s);camera.position.y+=rnd(-s,s);camera.position.z+=rnd(-s,s);G.shake*=Math.max(0,1-5*dt)}else G.shake=0;
 const cc=G.cc;if(cc){domeMesh.position.set(cc.x,0,cc.z);let r=8;for(const k of G.secs.keys()){const [a,b]=k.split(',').map(Number);r=Math.max(r,Math.hypot(a*SW,b*SW)+SW*.9)}const gg=1-Math.pow(1-clamp((6-G.dome)/.35,0,1),3);domeMesh.scale.set(r*gg,r*.7*gg,r*gg)}
}
/* ---------- run lifecycle ---------- */
function clearWorld(){
 for(const s of G.S.slice())removeStruct(s,false);
 for(const e of G.E.concat(G.W)){e.alive=0;e.g.visible=false;if(e.pool)e.pool.visible=false;(POOL[e.k]||(POOL[e.k]=[])).push(e)}G.E.length=0;G.W.length=0;G.shake=0;RISE.length=0;
 for(const p of PROJ)p.a=0;for(const b of BEAMS){b.life=0;b.m.visible=false}
 for(const m of G.secs.values())land.remove(m);G.secs.clear();G.occ.clear();parts.l.fill(0);
}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function newRun(demo){
 clearWorld();const dly=DAILY&&!demo;TSEED=dly?(dayNum()*7%997)+1:(Math.random()*997|0)+1;DRNG=dly?mulberry(dayNum()):null;cvReset();troopsReset();sitesReset();
 Object.assign(G,{t:0,score:0,kills:0,earned:0,losses:0,dome:0,boss:0,storm:0,meteor:0,mT:0,pf:1,gen:6,use:0,radR:38,radAcc:0,radLv:0,dealt:{k:0,m:0,e:0},adapt:{k:0,m:0,e:0},ab:{dome:0,emp:0,strike:0,fix:0},armed:false,
  evLast:'',evNext:70,next:demo?2:6,bossNext:330,minute:0,adNext:150,chP:{},chDone:{},noRep:0,noLoss:0,bestStreak:0,strong:{hp:0,n:'None'},newBP:[],stageMax:1,bossKills:0,rpGain:0,sel:null,place:null,tab:0,expand:false,paused:false,demo,daily:dly});
 const un=CH.filter(c=>!SV.chal[c.id]),dn=CH.filter(c=>SV.chal[c.id]);G.ch=shuffle(un).concat(shuffle(dn)).slice(0,3).map(c=>c.id);
 PROT.clear();for(const [t,i,j] of[['cc',-1,-1],['gat',1,-1],['las',-3,-1],['mis',-1,1],['flak',1,1],['can',-3,1]]){const w=t==='cc'?2:ST[t].w;for(let a=0;a<w;a++)for(let b=0;b<w;b++)PROT.add((i+a)+','+(j+b))}
 addSection(0,0,true);G.cc=addStruct('cc',null,-1,-1,1,true);addStruct('gat',null,1,-1,1,true);
 if(demo){addStruct('las',null,-3,-1,2,true);addStruct('mis',null,-1,1,2,true);addStruct('flak',null,1,1,1,true);addStruct('can',null,-3,1,1,true)}
 G.credits=demo?0:150+30*tech('start');
 rebuildExpand();expandGroup.visible=false;ghostOff();slowTick();
 domeMesh.visible=false;
}
function startRun(daily){
 audioInit();DAILY=!!daily;newRun(false);G.mode='play';CAM.mode='x';setCam('base');
 show('hud',1);show('home',0);show('result',0);show('pause',0);show('modal',0);refreshPanels();updHUD(true);
 if(SV.runs===0){toast('Pick a turret card, tap land to place it');setTimeout(()=>toast('Tap SKY MODE to watch the fight'),2400)}
 sfx('good');setTimeout(()=>radio('start',null,2),900);if(G.daily)setTimeout(()=>toast('DAILY SORTIE: same map for everyone'),700);
}
function goHome(){
 newRun(true);G.mode='home';CAM.mode='x';setCam('home');
 show('hud',0);show('result',0);show('pause',0);show('modal',0);show('home',1);homeStats();
}
function endRun(){
 if(G.demo||G.mode!=='play')return;
 G.mode='over';const c=G.cc;radSay(RADIO.lost[Math.floor(Math.random()*RADIO.lost.length)],4);
 for(let i=0;i<8;i++)puff(c.x+rnd(-1,1),rnd(.5,3),c.z+rnd(-1,1),20,8,AM,1.4,1.2,2);sfx('bigboom');
 const stage=stageOf(G.secs.size),rp=Math.floor(G.score/150)+Math.floor(G.kills*.15)+Math.floor(G.t/20)+stage*3+G.bossKills*10;
 const R=SV.rec,nw={},prev={time:R.time,score:R.score};
 if(G.t>R.time){nw.time=1;R.time=G.t}if(G.score>R.score){nw.score=1;R.score=G.score}
 const pk=R.kills;R.kills+=G.kills;if(stage>R.stage){nw.stage=1;R.stage=stage}
 if(G.strong.hp>R.strongHp){nw.strong=1;R.strongHp=G.strong.hp;R.strong=G.strong.n}
 if(G.bestStreak>R.streak){nw.streak=1;R.streak=G.bestStreak}
 let dl=null;
 if(G.daily){const D=SV.daily=SV.daily||{},td=dayNum(),yd=dayNum(new Date(Date.now()-864e5));
  if(D.last!==td){D.streak=D.last===yd?(D.streak||0)+1:1;D.last=td;D.best=0;D.plays=0}
  D.plays++;const nb=G.score>D.best;if(nb)D.best=G.score;dl={best:D.best,nb,streak:D.streak,day:td,plays:D.plays}}
 SV.rp+=rp;SV.runs++;save();G.res={rp,nw,stage,pk,prev,dl};
 show('hud',0);setTimeout(showResult,1200);
}
/* ---------- radar ---------- */
const rc=$('radar'),rx=rc.getContext('2d');let radT=0;
function blip(x,y,k,sz){
 rx.beginPath();
 if(k==='hel'){rx.rect(x-sz,y-sz,sz*2,sz*2)}
 else if(k==='fig'){rx.moveTo(x,y-sz*1.3);rx.lineTo(x+sz,y+sz);rx.lineTo(x-sz,y+sz);rx.closePath()}
 else if(k==='bom'){rx.moveTo(x,y-sz*1.3);rx.lineTo(x+sz*1.6,y);rx.lineTo(x,y+sz*1.3);rx.lineTo(x-sz*1.6,y);rx.closePath()}
 else if(k==='ste'){rx.moveTo(x,y-sz*1.3);rx.lineTo(x+sz*1.5,y+sz);rx.lineTo(x,y+sz*.2);rx.lineTo(x-sz*1.5,y+sz);rx.closePath()}
 else if(k==='drn'){rx.moveTo(x-sz,y-sz);rx.lineTo(x+sz,y+sz);rx.moveTo(x+sz,y-sz);rx.lineTo(x-sz,y+sz);rx.lineWidth=1.6;rx.strokeStyle=rx.fillStyle;rx.stroke();rx.lineWidth=1;return}
 else if(k==='dsr'){rx.arc(x,y,sz*1.1,0,TAU);rx.moveTo(x+sz*1.9,y);rx.arc(x,y,sz*1.9,0,TAU);rx.lineWidth=1.2;rx.strokeStyle=rx.fillStyle;rx.stroke();rx.lineWidth=1;return}
 else if(k==='zep'){rx.ellipse(x,y,sz*2,sz*1.1,0,0,TAU)}
 else if(k==='spc'||k==='bos'){const n=k==='bos'?8:6,r=k==='bos'?sz*1.6:sz*1.2;for(let i=0;i<n;i++){const a=i/n*TAU;rx[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}rx.closePath()}
 else rx.rect(x-sz,y-sz,sz*2,sz*2);
 rx.fill();
}
const BCOL={hel:'#7f9bff',fig:'#ff6a4d',bom:'#ffb53d',ste:'#b08aff',spc:'#40ffb0',drn:'#ffa23d',dsr:'#ff4dd2',zep:'#c9a36a',bos:'#ff3d6a'};
function drawRadar(ts){
 const W=208,C=104,R=G.radR||38,sc=92/R;
 rx.clearRect(0,0,W,W);
 rx.strokeStyle='rgba(61,226,255,.35)';rx.lineWidth=1.5;
 for(const f of[.33,.66,1]){rx.beginPath();rx.arc(C,C,92*f,0,TAU);rx.stroke()}
 rx.beginPath();rx.moveTo(C,12);rx.lineTo(C,196);rx.moveTo(12,C);rx.lineTo(196,C);rx.stroke();
 const sw=ts/700%TAU;rx.fillStyle='rgba(61,226,255,.16)';rx.beginPath();rx.moveTo(C,C);rx.arc(C,C,92,sw-.5,sw);rx.fill();
 const yaw=CAM.mode==='sky'||CAM.mode==='man'?CAM.yaw:0,cy=Math.cos(yaw),sy=Math.sin(yaw);
 if(CAM.mode==='sky'||CAM.mode==='man'){const hf=Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect);rx.fillStyle='rgba(255,181,61,.16)';rx.beginPath();rx.moveTo(C,C);rx.arc(C,C,92,-Math.PI/2-hf,-Math.PI/2+hf);rx.fill()}
 rx.fillStyle='#5dff9a';rx.fillRect(C-4,C-4,8,8);
 const cc=G.cc;if(!cc)return;
 for(const e of G.E){
  const dx=e.x-cc.x,dz=e.z-cc.z,d=Math.hypot(dx,dz);if(d>R)continue;
  if(e.cloak&&!e.vis&&d>R*.4)continue;
  let sx=dx*cy-dz*sy,sy2=-dx*sy-dz*cy,tier=3,r=d/R;
  if(G.storm>0){tier=1;sx+=rnd(-6,6);sy2+=rnd(-6,6)}
  else{if(r>.66+G.radAcc)tier=1;else if(r>.33+G.radAcc)tier=2}
  const px=C+sx*sc,py=C-sy2*sc;
  if(tier===1){rx.fillStyle='#9fb0c8';rx.fillRect(px-2.5,py-2.5,5,5)}
  else if(tier===2){rx.fillStyle=e.def.pf===1||e.def.pf===3?'#ff6a4d':e.def.r>2.4?'#ffb53d':'#7f9bff';rx.fillRect(px-3.5,py-3.5,7,7)}
  else{rx.fillStyle=BCOL[e.k];blip(px,py,e.k,5)}
 }
 for(const s of SITES){const dx=s.x-cc.x,dz=s.z-cc.z,d=Math.hypot(dx,dz)||1,ux=dx/d*R*.96,uz=dz/d*R*.96,sx=ux*cy-uz*sy,sy2=-ux*sy-uz*cy,px=C+sx*sc,py=C-sy2*sc;rx.fillStyle=s.dead?'#4a5566':s.sup>0?'#9fb0c8':'#ff4d4d';rx.beginPath();rx.arc(px,py,8,0,TAU);rx.fill();rx.fillStyle='#050810';rx.font='bold 10px sans-serif';rx.textAlign='center';rx.fillText(SITE_NAMES[s.i],px,py+3.5)}
 if(CV&&CV.alive){let dx=CV.x-cc.x,dz=CV.z-cc.z,d=Math.hypot(dx,dz)||1;if(d>R){dx*=R/d;dz*=R/d}const sx=dx*cy-dz*sy,sy2=-dx*sy-dz*cy,px=C+sx*sc,py=C-sy2*sc;rx.fillStyle='#ffb53d';rx.fillRect(px-5,py-5,10,10);rx.strokeStyle='#fff';rx.lineWidth=1.5;rx.strokeRect(px-5,py-5,10,10)}
}
/* ---------- main loop with adaptive quality ---------- */
let last=0,hudT=0,fa=0,fn=0;
function applyQ(){resize();PRMAX=[110,170,240][QL];initParticles();buildEnv();applyLights()}
function loop(ts){
 requestAnimationFrame(loop);
 if(document.hidden){last=ts;return}
 if(SV.fps&&ts-last<31)return;
 let dt=(ts-last)/1000;last=ts;if(!(dt>0))return;if(dt>.05)dt=.05;
 if(!G.paused||G.mode!=='play')step(G.paused?0:dt);
 updCam(dt);
 hudT-=dt;if(hudT<=0){hudT=.2;if(G.mode==='play')updHUD()}
 radT-=dt;if(radT<=0&&G.mode==='play'){radT=.08;drawRadar(ts)}
 for(const s of G.S){if(s.flash>0&&s.t!=='shd'&&s.mesh)s.mesh.position.y=Math.sin(ts*.08)*.03*(s.flash>0?1:0);else if(s.mesh)s.mesh.position.y=0}
 for(const e of G.E){if(e.flash>0&&e.body.userData.lit&&false)0}
 fa+=dt;fn++;if(fa>3){const avg=fa/fn;fa=0;fn=0;if(avg>1/24&&G.mode!=='over'){
  if(QL>0){QL--;SV.q=QL;applyQ();save();toast('Graphics lowered for smoother play')}
  else if(!SV.fps){SV.fps=1;save();toast('Battery saver on: 30 FPS')}
 }}
 {const hs=document.getElementById('home');if(!(hs&&hs.classList.contains('on')))renderer.render(scene,camera)}
}
