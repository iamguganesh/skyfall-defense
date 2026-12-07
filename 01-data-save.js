'use strict';
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const fmt=n=>Math.floor(n).toLocaleString();
const tfmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const TAU=Math.PI*2;
/* ---------- icons (each building / enemy / ability has its own silhouette) ---------- */
const P=d=>`<path d="${d}"/>`;
const ICON={
gat:P('M9 2h2v7h2V2h2v8h1l2 4H5l2-4h2zM4 15h16l1 5H3z'),
can:P('M3 12l12-8 3 4-12 9zM4 19h16v3H4zM16 6l4-2 1 2-3 2z'),
mis:P('M6 3l2 3v9H4V6zM12 2l2 3v11h-4V5zM18 3l2 3v9h-4V6zM3 17h18v4H3z'),
las:P('M12 1l4 6-4 7-4-7zM9 15h6l3 7H6z'),
flak:P('M12 1l2.2 7.8L22 11l-7.8 2.2L12 21l-2.2-7.8L2 11l7.8-2.2z'),
shd:P('M2 18a10 10 0 0120 0zM7 20h10v2H7z'),
rep:P('M9 2h6v7h7v6h-7v7H9v-7H2V9h7z'),
bar:P('M1 21L7 5l5 10 5-10 6 16z'),
pow:P('M14 1L4 14h6l-2 9 11-14h-6z'),
rad:P('M3 11a10 10 0 0010 10L13 11zM13 2a9 9 0 019 9h-9zM11 21h4v2h-4z'),
col:P('M12 23L2 9l4-6h12l4 6z'),
boo:P('M12 1l5 21H7zM3 8h18v2H3z'),
hel:P('M2 5h20v2H2zM11 7h2v3h5l3 5h-6v3h-4v-3H5l2-5h4z'),
fig:P('M12 1l3 9 8 7v3l-8-3-1 5h-4l-1-5-8 3v-3l8-7z'),
bom:P('M10 2h4l1 7 8 4v3l-8-1-1 7h-4l-1-7-8 1v-3l8-4z'),
ste:P('M12 3l11 17-11-4L1 20z'),
spc:P('M12 3l4 4h5l3 6-4 3H4l-3-3 3-6h5zM7 18l-2 4h14l-2-4z'),
bos:P('M8 2h8l6 6v8l-6 6H8l-6-6V8zM9 9h6v6H9z'),
dome:P('M2 19a10 10 0 0120 0zM6 19a6 6 0 0112 0z'),
emp:P('M12 2l3 7h7l-6 5 2 8-6-5-6 5 2-8-6-5h7z'),
strike:P('M11 1h2v7h4l-5 14-5-14h4z'),
fix:P('M13 2L4 13h6l-1 9 10-12h-7z'),
atom:P('M12 9a3 3 0 100 6 3 3 0 000-6zM12 2l2 6h-4zM3 17l6-2-2 4zM21 17l-4 2-2-4z'),
chip:P('M7 7h10v10H7zM9 1h2v4H9zM13 1h2v4h-2zM9 19h2v4H9zM13 19h2v4h-2zM1 9h4v2H1zM1 13h4v2H1zM19 9h4v2h-4zM19 13h4v2h-4z'),
flag:P('M4 2h2v20H4zM8 3h13l-4 5 4 5H8z'),
trophy:P('M6 2h12v7a6 6 0 01-12 0zM2 3h3v4H2zM19 3h3v4h-3zM10 15h4v4h3v3H7v-3h3z'),
gear:P('M10 1h4l1 3 3 1 3-2 2 4-2 3v2l2 3-2 4-3-2-3 1-1 3h-4l-1-3-3-1-3 2-2-4 2-3v-2L1 7l2-4 3 2 3-1zM12 8a4 4 0 100 8 4 4 0 000-8z'),
rpt:P('M9 2h6v7h7v6h-7v7H9v-7H2V9h7z'),
pdl:P('M11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM12 6a6 6 0 100 12 6 6 0 000-12zm0 3a3 3 0 110 6 3 3 0 010-6z'),
tes:P('M13 1L4 14h6l-2 9 10-14h-6z'),
rail:P('M1 9h15l3-4h4v14h-4l-3-4H1z'),
snt:P('M12 2l3 7v7h-6V9zM4 13l3 3v5H2v-4zM20 13l2 4v4h-5v-5z'),
drn:P('M3 3h5l4 4 4-4h5v5l-4 4 4 4v5h-5l-4-4-4 4H3v-5l4-4-4-4z'),
zep:P('M2 12c0-4 5-7 10-7s10 3 10 7-5 7-10 7S2 16 2 12zm17 5l3 4h-4zM5 17l-3 4h4z'),
dsr:P('M12 9a3 3 0 100 6 3 3 0 000-6zM5 5a10 10 0 000 14l1.5-1.5a8 8 0 010-11zM19 5a10 10 0 010 14l-1.5-1.5a8 8 0 000-11z')
};
const ic=(k,cls)=>`<svg viewBox="0 0 24 24" fill="currentColor"${cls?` class="${cls}"`:''}>${ICON[k]||''}</svg>`;
document.querySelectorAll('[data-ic]').forEach(e=>{e.setAttribute('viewBox','0 0 24 24');e.setAttribute('fill','currentColor');e.innerHTML=ICON[e.dataset.ic]});
/* ---------- game data ---------- */
const RAR=['Standard','Grand','Mythical','Legendary','Artifact'],RCOL=['#9fb4d6','#5dff9a','#4da3ff','#ffb53d','#ff4dd2'];
const CATS=['ATTACK','DEFENSE','SUPPORT'];
/* cat, cost, hp, rng, dmg, rate, dt(k kinetic / m missile / e energy), pw(power use -, produce +), w(footprint) */
const ST={
gat:{n:'Rapid Turret',cat:0,cost:60,hp:120,rng:15,dmg:7,rate:5,dt:'k',pw:-1,w:1,d:'Fast kinetic fire. Cheap and reliable.'},
can:{n:'Heavy Cannon',cat:0,cost:140,hp:220,rng:21,dmg:62,rate:.7,dt:'k',pw:-2,w:2,d:'Slow, huge damage. Great vs armor.'},
mis:{n:'Missile Launcher',cat:0,cost:170,hp:140,rng:26,dmg:46,rate:.8,dt:'m',pw:-2,w:1,d:'Homing missiles with blast damage.'},
las:{n:'Laser Tower',cat:0,cost:220,hp:130,rng:19,dmg:30,rate:2.2,dt:'e',pw:-3,w:1,d:'Instant energy beam. Never misses.'},
flak:{n:'Flak Array',cat:0,cost:200,hp:150,rng:17,dmg:9,rate:2.2,dt:'k',pw:-2,w:1,d:'Hits 3 targets at once.'},
pdl:{n:'Point Defense',cat:0,cost:150,hp:120,rng:11,dmg:5,rate:6,dt:'k',pw:-1,w:1,d:'Short range. Shreds drone swarms (x3 vs drones).'},
tes:{n:'Tesla Coil',cat:0,cost:190,hp:130,rng:11,dmg:22,rate:1.3,dt:'e',pw:-3,w:1,d:'Lightning arcs between 4 enemies and stuns them.'},
rail:{n:'Railgun',cat:0,cost:260,hp:150,rng:30,dmg:140,rate:.35,dt:'k',pw:-3,w:2,d:'Huge slug pierces every enemy in a line.'},
snt:{n:'Sentinel Launcher',cat:0,cost:190,hp:150,rng:30,dmg:58,rate:1,dt:'m',pw:-2,w:1,d:'Heavy missiles. Fires by itself, or switch to MANUAL to aim and fire from ground level.'},
shd:{n:'Energy Shield',cat:1,cost:180,hp:140,rng:5.2,dmg:0,rate:0,dt:'k',pw:-2,w:2,d:'Dome absorbs hits for nearby structures.'},
rep:{n:'Repair Station',cat:1,cost:100,hp:110,rng:8,dmg:0,rate:0,dt:'k',pw:-1,w:1,d:'Heals nearby structures over time.'},
rpt:{n:'Auto-Repair Tower',cat:1,cost:160,hp:130,rng:9,dmg:0,rate:0,dt:'k',pw:-2,w:1,d:'Auto-repairs damaged buildings in range (3 s each) and spends credits. No tapping.'},
bar:{n:'Barrier',cat:1,cost:40,hp:420,rng:0,dmg:0,rate:0,dt:'k',pw:0,w:1,d:'Tough decoy. Enemies waste shots here.'},
pow:{n:'Power Generator',cat:2,cost:70,hp:100,rng:0,dmg:0,rate:0,dt:'k',pw:8,w:1,d:'+8 power. Weapons slow down without it.'},
rad:{n:'Radar Station',cat:2,cost:120,hp:100,rng:60,dmg:0,rate:0,dt:'k',pw:-1,w:1,d:'Detects threats earlier and clearer.'},
col:{n:'Resource Collector',cat:2,cost:90,hp:110,rng:0,dmg:0,rate:0,dt:'k',pw:-1,w:1,d:'Produces Defense Credits.'},
boo:{n:'Range Booster',cat:2,cost:130,hp:100,rng:7,dmg:0,rate:0,dt:'k',pw:-1,w:1,d:'+range and fire rate for weapons nearby.'},
cc:{n:'Command Core',cat:3,cost:0,hp:1000,rng:0,dmg:0,rate:0,dt:'k',pw:0,w:2,d:'Lose this and the run ends.'}
};
const VAR={
g_twin:{b:'gat',n:'Twin Gatling',r:1,cm:1.6,rate:1.5,d:'+50% fire rate.'},
g_frost:{b:'gat',n:'Frost Turret',r:2,cm:2.2,ab:'slow',d:'Slows enemies by 40%.'},
c_thun:{b:'can',n:'Thunder Cannon',r:3,cm:2.4,ab:'chain',dt:'e',d:'Lightning chains to 3 more enemies.'},
m_clus:{b:'mis',n:'Cluster Missiles',r:2,cm:2,ab:'splash',d:'Much larger blast radius.'},
l_pris:{b:'las',n:'Prism Laser',r:3,cm:2.3,ab:'pierce',d:'Beam pierces everything in line.'},
f_aegis:{b:'flak',n:'Aegis Flak',r:2,cm:2,ab:'multi',d:'Hits 5 targets at once.'},
s_guard:{b:'shd',n:'Artifact Guardian',r:4,cm:3,ab:'guard',d:'Pulses a short invulnerability field.'},
r_deep:{b:'rad',n:'Deep Scan Array',r:1,cm:1.6,rngm:1.6,d:'+60% detection range.'},
p_sol:{b:'pow',n:'Solar Array',r:1,cm:1.5,powm:1.6,d:'+60% power output.'},
k_vault:{b:'col',n:'Vault Collector',r:2,cm:2,colm:1.8,d:'+80% credit income.'}
};
const EN={
hel:{n:'Scout Copter',hp:32,spd:9,dmg:6,rate:1.2,rng:13,alt:[7,11],ai:'orbit',sc:10,cr:8,pf:0,cost:1,r:1.4,col:0x6c8cff},
fig:{n:'Fighter',hp:64,spd:21,dmg:14,rate:.8,rng:22,alt:[10,17],ai:'strafe',sc:25,cr:15,pf:1,cost:2,r:1.6,col:0xff6a4d},
bom:{n:'Heavy Bomber',hp:270,spd:6.5,dmg:30,rate:.5,rng:3,alt:[16,20],ai:'bomb',sc:80,cr:50,pf:2,cost:4,r:3,col:0x8a9a6a},
ste:{n:'Stealth Raider',hp:72,spd:17,dmg:16,rate:.7,rng:20,alt:[9,16],ai:'strafe',sc:45,cr:30,pf:3,cost:3,r:1.8,col:0x7a5cff},
spc:{n:'Saucer',hp:390,spd:7,dmg:22,rate:.55,rng:24,alt:[16,24],ai:'hover',sc:120,cr:80,pf:4,cost:6,r:2.6,col:0x40ffb0},
drn:{n:'Kamikaze Drone',hp:14,spd:25,dmg:20,rate:1,rng:2,alt:[4,9],ai:'kami',sc:6,cr:3,pf:0,cost:2,r:.8,col:0xffa23d},
dsr:{n:'Disruptor',hp:170,spd:11,dmg:10,rate:.6,rng:20,alt:[10,15],ai:'disrupt',sc:90,cr:60,pf:5,cost:4,r:2,col:0xff4dd2},
zep:{n:'Siege Airship',hp:950,spd:4,dmg:34,rate:.4,rng:32,alt:[20,25],ai:'siege',sc:260,cr:150,pf:2,cost:9,r:4.6,col:0xc9a36a},
bos:{n:'Colossal Carrier',hp:3300,spd:3.4,dmg:30,rate:.4,rng:34,alt:[27,33],ai:'boss',sc:1500,cr:700,pf:0,cost:30,r:9,col:0xff3d6a}
};
const ECLS={hel:'Scout',fig:'Fighter',bom:'Heavy',ste:'Stealth',spc:'Alien',drn:'Drone',dsr:'Disruptor',zep:'Airship',bos:'Colossus'};
const RES=[
{id:'can',t:'u',n:'Heavy Cannon',c:30},{id:'rad',t:'u',n:'Radar Station',c:25},{id:'shd',t:'u',n:'Energy Shield',c:60},{id:'mis',t:'u',n:'Missile Launcher',c:50},
{id:'boo',t:'u',n:'Range Booster',c:70},{id:'las',t:'u',n:'Laser Tower',c:90},{id:'flak',t:'u',n:'Flak Array',c:110},
{id:'rpt',t:'u',n:'Auto-Repair Tower',c:80},{id:'pdl',t:'u',n:'Point Defense',c:90},{id:'tes',t:'u',n:'Tesla Coil',c:120},{id:'rail',t:'u',n:'Railgun',c:150},{id:'snt',t:'u',n:'Sentinel Launcher',c:70}];
const TECH=[
{id:'armor',n:'Reinforced Plating',d:'+5% structure health per level',c:[40,80,140]},
{id:'logi',n:'Salvage Logistics',d:'+5% credits from kills per level',c:[40,80,140]},
{id:'targ',n:'Targeting Computer',d:'+4% weapon range per level',c:[50,100,160]},
{id:'fix',n:'Rapid Repair Kits',d:'Emergency repair cooldown -8% per level',c:[30,70,120]},
{id:'start',n:'Supply Cache',d:'+30 starting credits per level',c:[30,60,100]}];
/* land styles: top = grass/sand surface, rim = soil edge, col = swatch */
const COS=[{id:'nat',n:'Meadow',c:0,col:0x5f7a45,top:0x4a5e36,rim:0x6a5038,soil:0x3a2c1e,rock:0x6b6860,gr:0x2a3320,tr:0x2c4a30},
{id:'des',n:'Desert',c:20,col:0xc4a468,top:0x9c8352,rim:0x7a5f3a,soil:0x5a432a,rock:0x8a7a62,gr:0x4a3d28,tr:0},
{id:'arc',n:'Snowfield',c:20,col:0xcfd8e2,top:0x9aa6b3,rim:0x6e7a88,soil:0x4a5560,rock:0x8a94a0,gr:0x3a424c,tr:0x8a9aa8},
{id:'vol',n:'Volcanic',c:30,col:0x7a4a3a,top:0x3d3532,rim:0x5a3a2c,soil:0x241a17,rock:0x4a3f3a,gr:0x241b17,tr:0},
{id:'jun',n:'Jungle',c:30,col:0x2f8a4a,top:0x2c5a34,rim:0x4a3a26,soil:0x2a2016,rock:0x55604c,gr:0x1c2a1a,tr:0x1f5a30}];
const CH=[
{id:'c1',n:'Basic Training',d:'Destroy 20 enemies using Rapid Turrets',k:'gatK',g:20,rp:12},
{id:'c2',n:'No Repairs',d:'Survive 60 seconds without repairing',k:'norep',g:60,rp:10},
{id:'c3',n:'Heavy Hunter',d:'Defeat a Heavy Bomber or larger vessel',k:'heavy',g:1,rp:15},
{id:'c4',n:'Untouched',d:'Survive 90 seconds without losing a structure',k:'noloss',g:90,rp:14},
{id:'c5',n:'Energy Doctrine',d:'Destroy 15 enemies with energy weapons',k:'engK',g:15,rp:16},
{id:'c6',n:'Ghost Hunter',d:'Destroy 5 Stealth Raiders',k:'steK',g:5,rp:14},
{id:'c7',n:'Growing Fortress',d:'Reach land stage 3',k:'stage',g:3,rp:18},
{id:'c8',n:'Credit Flow',d:'Earn 1500 credits in one run',k:'earn',g:1500,rp:12}];
const STAGES=['Outpost','Defense Camp','Military Base','Fortress','Ultimate Network'];
const stageOf=n=>n>=12?5:n>=8?4:n>=5?3:n>=3?2:1;
/* ---------- save ---------- */
const KEY='skyfall_defense_v1';
const defSave=()=>({rp:0,unl:{gat:1,pow:1,col:1,rep:1,bar:1},tech:{},bp:{},cos:'nat',cosOwn:{nat:1},chal:{},snd:1,q:2,qSet:0,fps:0,help:0,
rec:{time:0,score:0,kills:0,stage:1,strong:'None',strongHp:0,streak:0},runs:0});
let SV=defSave();
try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&typeof j==='object'){SV=Object.assign(defSave(),j);SV.rec=Object.assign(defSave().rec,j.rec)}}catch(e){}
/* old grid colours became land styles: refund what was spent on them */
if(SV.cosOwn&&(SV.cosOwn.mag||SV.cosOwn.amb||SV.cosOwn.grn||SV.cosOwn.vio)){SV.rp+=(SV.cosOwn.mag?20:0)+(SV.cosOwn.amb?20:0)+(SV.cosOwn.grn?20:0)+(SV.cosOwn.vio?30:0)}
if(!COS.find(c=>c.id===SV.cos))SV.cos='nat';
if(!SV.cosOwn||!SV.cosOwn.nat||SV.cosOwn.cyan||SV.cosOwn.mag||SV.cosOwn.amb||SV.cosOwn.grn||SV.cosOwn.vio)SV.cosOwn={nat:1};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};
const tech=id=>SV.tech[id]||0;
/* first launch: pick graphics by device so low-end phones start smooth */
if(!SV.qSet){
 const nv=typeof navigator!=='undefined'?navigator:{},mem=nv.deviceMemory||4,cores=nv.hardwareConcurrency||4;
 let q=mem<=2?0:(mem<=4||cores<=4)?1:2;
 if(/Mobi|Android|iPhone/i.test(nv.userAgent||'')&&q>1)q=1;
 SV.q=q;SV.qSet=1;if(q===0)SV.fps=1;save();
}
/* saves from before the heavy visual update: phones move from HIGH to BALANCED once (they can switch back in Settings) */
if(SV.qv!==2){SV.qv=2;if(/Mobi|Android|iPhone/i.test((typeof navigator!=='undefined'?navigator.userAgent:'')||'')&&SV.q>1)SV.q=1;save()}
/* lights per enemy: [x,y,z, color, size, blink 0 steady/1 slow/2 strobe], local space, +z is forward */
const LAMPS={
 hel:[[.25,-.05,.85,0xfff2c8,1.5,0],[-.25,-.05,.85,0xfff2c8,1.5,0],[0,.55,-1.8,0xff3b3b,.9,1],[0,-.5,0,0xffffff,1,2]],
 fig:[[.3,0,1.3,0xfff2c8,1.5,0],[-.3,0,1.3,0xfff2c8,1.5,0],[1.6,0,-.7,0xff2a2a,.9,1],[-1.6,0,-.7,0x39ff7a,.9,1],[0,0,-1.4,0xff9a3a,1.9,0]],
 bom:[[.6,-.1,2.1,0xfff0c0,2,0],[-.6,-.1,2.1,0xfff0c0,2,0],[3,0,.1,0xff2a2a,1.2,1],[-3,0,.1,0x39ff7a,1.2,1],[1.25,-.15,-.4,0xffa040,1.6,0],[-1.25,-.15,-.4,0xffa040,1.6,0],[2.4,-.15,-.4,0xffa040,1.6,0],[-2.4,-.15,-.4,0xffa040,1.6,0],[0,.9,-1.7,0xffffff,1,2]],
 ste:[[0,-.1,1.6,0x7a5cff,1.2,0],[2.2,-.1,-.9,0x7a5cff,1,1],[-2.2,-.1,-.9,0x7a5cff,1,1]],
 spc:[[0,.6,0,0x9fffd8,2.6,0],[0,-.6,0,0x40ffb0,3,1]],
 drn:[[0,.1,.5,0xffd9a0,1,0],[0,.35,-.4,0xff3b3b,.8,2]],
 dsr:[[0,.9,0,0xff4dd2,2.2,1],[1.5,0,0,0xff2a2a,1,1],[-1.5,0,0,0x39ff7a,1,1],[0,-.7,.6,0xfff2c8,1.4,0]],
 zep:[[0,-1.3,5,0xfff0c0,2.6,0],[2.6,-1.9,0,0xff2a2a,1.4,1],[-2.6,-1.9,0,0x39ff7a,1.4,1],[0,1.9,-1,0xffffff,1.3,2],[0,-.2,-5.5,0xffa040,2,0]],
 bos:[[3.2,0,7.5,0xfff0c0,4,0],[-3.2,0,7.5,0xfff0c0,4,0],[1.6,0,-6.9,0xffa040,4.5,0],[.55,0,-6.9,0xffa040,4.5,0],[-.55,0,-6.9,0xffa040,4.5,0],[-1.6,0,-6.9,0xffa040,4.5,0],[8,0,-3,0xff2a2a,2.5,1],[-8,0,-3,0x39ff7a,2.5,1],[0,2.4,-1.5,0xff4d6a,2.5,2]]
};
