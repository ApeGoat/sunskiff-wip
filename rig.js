'use strict';
// The first rigged race. A volunteer races the Weaver. You fly something small that nobody is supposed to see, and you make sure the volunteer wins.
const RACT=[['fan','wall','flower','fan'],['ring','fan','wall','spiral'],['spiral','wall','fan']],RDUR=[25,28,13],RIGX=40,RIGMAX=500;
const MELEE=['pipe','chain'],melee9=g=>MELEE.includes(g.vol.wep);
function startRig(g,who,stake=0,look){castVol(g,who,look);Object.assign(g.va,{lucky:false,doom:1e9});g.r.hp=4;g.r.phase=0;g.nextRock=1e9;g.rocks=[];
 g.esc={st:'on',t:0,ph:0,pt:0,x:-9,z:g.p.z+6,dz:6,vx:0,on:0,saved:0,moved:0,ix:0,it:0,stake,k:0,line:0,say:null,out:0,hit:0,lamps:0,watch:1+Math.min(1,stake/RIGMAX)*.55,big:1+Math.min(1,stake/RIGMAX)*.16};g.lamps=[];g.seen=0;g.lampT=0;return g}
const escOn=g=>g.esc&&g.esc.st==='on',escGift=g=>g.esc&&(g.esc.st==='beat'||g.esc.st==='gift');
// before the race moves: your thumbs fly the small drone, and the volunteer flies the way people do on their first day
function escort(g,inp,dt){const E=g.esc,p=g.p,r=g.r;E.t+=dt;E.pt+=dt;if(E.caught){E.y9=(E.y9||0)+dt;E.out+=dt;return{x:0,boost:p.v<30}}
 if(p.dead){E.out+=dt;return{x:0,boost:false}}
 if(E.st==='on'||E.st==='gift'||E.st==='beat'){const sx=clamp(inp.x,-1,1),free=E.st!=='beat';E.vx+=((free?sx:0)*31-E.vx)*Math.min(1,dt*10);E.x=clamp(E.x+E.vx*dt,-HALF,HALF);E.on+=((inp.boost&&free?1:0)-E.on)*Math.min(1,dt*8);const rest=E.st==='on'?5:0;E.dz+=((inp.boost&&free?23:rest)-E.dz)*Math.min(1,dt*(inp.boost?3.2:2.4));E.z=p.z+E.dz;if(Math.abs(sx)>.2)E.moved+=dt}
 E.hit+=dt;
 if(E.st==='on'){
  // shots break on you, rocks get shoved out of the way
  for(const b of g.shots)if(!b.dead&&Math.abs(b.z-E.z)<2.2&&Math.abs(b.x-E.x)<2.7){b.dead=1;E.saved++;E.hit=0;g.ev.push(['block',b.x,b.z])}g.shots=g.shots.filter(b=>!b.dead);
  for(const o of g.rocks){if(!o.vx&&Math.hypot(o.x-E.x,o.z-E.z)<o.r+2.6){o.vx=(o.x>=E.x?1:-1)*30;E.saved++;E.hit=0;g.kick=Math.max(g.kick,.2);g.ev.push(['shove',o.x,o.z])}if(o.vx){o.x+=o.vx*dt;o.vx*=Math.exp(-dt*2.2)}}
  // they react late, and not always the right way
  if((E.it-=dt)<=0){E.it=.3+g.R()*.25;const u=g.R();E.ix=u<.28?bot(g).x:u<.72?0:(g.R()*2-1)*.8}
  if(r.phase!==E.ph){E.ph=r.phase;E.pt=0;if(E.ph===1){E.say='rocks';g.nextRock=p.z+170}if(E.ph===2){E.say='late';g.nextRock=1e9;E.f0=p.fuse}}
  if(E.ph<2&&E.pt>RDUR[E.ph]+5&&g.va.st!=='dash'){g.va.st='wait';chip(g,1,1)}
  if(!E.lamps&&E.pt>9&&E.ph===0){E.lamps=1;E.say='light'}
  if(E.ph===2){p.fuse=Math.max(p.fuse,mixn(Math.min(.8,E.f0),.86,clamp(E.pt/RDUR[2],0,1)));p.fuse=Math.min(p.fuse,.93);E.smoke=clamp(E.pt/5,0,1);
   if(E.pt>RDUR[2]&&(!r.act||E.pt>RDUR[2]+3)){E.st='beat';E.pt=0;E.lamps=0;g.lamps=[];r.act=null;g.bolts=[];g.va.st='wait';g.va.cd=9;g.sight=false;g.beam=null;g.slowTo=.3;g.slowT=1.6;g.ev.push('hush')}}
  return{x:E.ix,boost:bot(g).boost||p.v<27}}
 p.inv=2;p.fuse=Math.min(.95,Math.max(.8,p.fuse+dt*.024));g.va.cd=9;
 // whatever he already threw goes round them
 for(const b of g.shots)if(!b.off9){const d=b.x-p.x;b.vx+=(d>=0?1:-1)*dt*60*clamp(1-(b.z-p.z)/26,0,1)}
 if(E.st==='beat'){if(E.pt>1.5&&!E.said){E.said=1;E.say='213'}if(E.said&&!E.say&&E.pt>1.8){E.st='gift';E.pt=0;E.lamps=2;E.gx=clamp(p.x+(p.x>0?-17:17),-24,24);E.f=0}return{x:0,boost:p.v<29}}
 if(E.st==='gift'){const touch=Math.abs(E.x-p.x)<3.7&&Math.abs(E.dz)<6;E.touch=touch;
  const near=Math.abs(p.x-r.x)<2,dir=p.x>=E.x?1:-1;return{x:Math.abs(p.x)>27?-Math.sign(p.x)*.5:near&&(!touch||dir!==Math.sign(r.x-p.x))?0:touch?dir*.7:Math.sin(E.t*1.7)*.07,boost:p.v<29}}
 return{x:0,boost:false}}
// after the race has moved: lights, and everything 213 does on purpose
function escPost(g,dt){const E=g.esc,p=g.p,r=g.r;
 if(E.st==='beat'||E.st==='gift'){r.act=null;r.wait=9;r.stun=0;r.hop=0;r.show9=Math.PI-.85;r.pose=E.st==='beat'?(E.pt>.5?'spread':'idle'):E.k>1||E.pt%2.6>.7?'spread':'thrust';
  const tx=E.st==='beat'?r.x:E.k>1&&E.pt>1.1?p.x:E.gx,m=E.k>1?13:19;r.vx=0;r.x+=clamp(tx-r.x,-m*dt,m*dt);r.z+=(p.z+(g.va.st==='dash'?4:27)-r.z)*Math.min(1,dt*(g.va.st==='dash'?6:3))}
 if(E.st==='gift'){
  // it has to look real from the stands. Everything he throws goes wide, and one is aimed right at them until he bends it away
  if((E.f-=dt)<=0&&E.k<3){E.n=(E.n||0)+1;const near=E.n%3===0;E.f=.75;for(const s of[-1,1]){if(near&&s<0)continue;shoot(g,r.x+(near?0:s*2),r.z-2,near?clamp((p.x-r.x)*.55,-12,12):s*(11+E.n%4*3),-13)}g.ev.push('pew')}
  const on=Math.abs(p.x-r.x)<3.1;E.line=clamp(E.line+(on?dt*1.7:-dt*2),0,1);g.va.aim+=(1-g.va.aim)*Math.min(1,dt*6);
  if(E.shot&&(E.sh+=dt)>3.6)E.shot=0;
  if(E.line>=1&&!E.shot&&E.pt>.8&&melee9(g)){E.shot=1;E.sh=0;E.line=0;g.va.side=p.x>r.x?-1:1;g.va.st='dash';g.va.t=0;g.va.n=0}
  else if(E.line>=1&&!E.shot&&E.pt>.8){E.shot=1;E.sh=0;E.line=0;g.va.rec=0;const x0=p.x+.6,d=r.z-p.z,sp=150;g.bolts.push({x:x0,z:p.z+3,v:p.v+sp,vx:(r.x-x0)/(d/sp),t:0,n:1,big:1});g.ev.push(['shot',1])}}
 // the show's own cameras
 g.lampT+=dt;const T=g.lampT,L=[];if(E.lamps&&g.mode==='play'&&!E.caught){const gift=E.st==='gift';
  if(gift)L.push({x:Math.sin(T*.85)*27,z:p.z+1+Math.sin(T*.5)*2,r:5.2});else{L.push({x:p.x*.5+Math.sin(T*.8)*21,z:p.z+12+Math.sin(T*.47)*9,r:5});if(E.ph>0)L.push({x:Math.sin(T*.6+2.2)*25,z:p.z+10+Math.cos(T*.7)*10,r:4.6})}}
 g.lamps=L.map((l,i)=>{l.r*=E.big;const q=g.lamps[i];if(!q)return{...l,z:p.z+40,x:l.x,eye:null};const e=1-Math.exp(-dt*2.6);return{r:l.r,x:q.x+(l.x-q.x)*e,z:q.z+p.v*dt+(l.z-q.z-p.v*dt)*e}});
 g.lamps.forEach((l,i)=>{const x=(i?17:-17)+l.x*.12,z=p.z+31;l.eye=[x,ground(x,z)+13.5+Math.sin(T*1.7+i)*.5,z]});
 const lit=g.lamps.some(l=>Math.hypot(E.x-l.x,(E.z-l.z)*.85)<l.r);if(lit&&!g.lit)g.ev.push('spot');g.lit=lit;g.seen=clamp(g.seen+(lit?dt*.55*E.watch:-dt*.16),0,1);
 if(g.seen>=1&&!E.caught&&g.mode==='play'){E.caught=1;g.caught9=1;g.ev.push('caught')}}
// what a hit from the volunteer is worth. The race keeps to its own clock, so nobody waits for a lucky shot
function escChip(g){const E=g.esc,r=g.r;if(E.st==='gift'){if(!E.shot)return 0;E.k++;E.shot=0;E.pt=0;E.gx=clamp(p9(g),-24,24);r.hurtT=0;return E.k>2?9:1.33}const u=clamp(E.pt/RDUR[E.ph],0,1);return Math.max(.02,E.ph===2?Math.min(r.hp-1.33*3+.01>0?r.hp-3.99:0,.01):r.hp-4*(1-u)+(u>=1?1:0))}
const p9=g=>g.p.x+(g.p.x>g.r.x?-1:1)*(g.esc.k===1?-19:19);
// ---- the small drone, and the cameras it hides from
function buildMini(E,t,q={}){const o=[],S=q.S||1.95,x=E.x,z=E.z,y=(q.y??ground(x,z)+2.3)+Math.sin(t*6)*.12,ro=clamp((E.vx||0)*.02,-.5,.5),pi=(E.on||0)*.3,fall=E.y9?Math.min(1,E.y9*1.3):0,cr=Math.cos(ro+fall*2),sr=Math.sin(ro+fall*2),W=([a,b,c])=>{const X=a*cr+b*sr,Y=b*cr-a*sr-c*pi;return[x+X*S,y+Y*S-fall*2,z+c*S]},c=(a,b,r1,r2,f,m=0)=>o.push({t:'c',a:W(a),b:W(b),r1,r2,f,z:m}),d=(a,r,f,m=0)=>o.push({t:'d',a:W(a),r,f,z:m});
 c([0,0,-.65],[0,.05,.65],.38,.34,'w');c([-.2,.3,-.3],[.2,.3,-.3],.1,.1,'k',-.1);d([0,-.02,-.98],.2,'k',-.2);d([0,-.02,-1.05],E.hit<.12?.34:.12,'w',-.3);
 for(const s of[-1,1])for(const e of[-1,1]){c([s*.25,.05,e*.3],[s*1.05,.22,e*.75],.09,.07,'m');const a=fall?0:t*40+s+e*2;c([s*1.05-Math.cos(a)*.55,.36,e*.75-Math.sin(a)*.3],[s*1.05+Math.cos(a)*.55,.36,e*.75+Math.sin(a)*.3],.05,.05,'w',-.1);d([s*1.05,.3,e*.75],.12,'k')}
 o.S=S;return o}
function buildEye(q,t){const o=[],[x,y,z]=q,c=(a,b,r1,r2,f,m=0)=>o.push({t:'c',a:[x+a[0],y+a[1],z+a[2]],b:[x+b[0],y+b[1],z+b[2]],r1,r2,f,z:m});c([-1.5,.6,0],[1.5,.6,0],.75,.75,'s');c([0,.2,-.2],[0,-.7,-1],.6,.75,'k',-.3);c([0,-.7,-1],[0,-.8,-1.1],.5,.5,'w',-.5);const w=Math.cos(t*35)*1.3;c([-2-w,1.7,0],[-2+w,1.7,0],.09,.09,'l');c([2-w,1.7,0],[2+w,1.7,0],.09,.09,'l');c([-2,.8,0],[-2,1.7,0],.12,.12,'m');c([2,.8,0],[2,1.7,0],.12,.12,'m');o.S=1.5;return o}
// ---- the ship. Gorp owns the next planet over, and hauls for everybody
const GLYPH={G:[[1,.8],[.75,1],[.25,1],[0,.8],[0,.2],[.25,0],[.75,0],[1,.2],[1,.5],[.6,.5]],O:[[.25,0],[0,.2],[0,.8],[.25,1],[.75,1],[1,.8],[1,.2],[.75,0],[.25,0]],R:[[0,0],[0,1],[.75,1],[1,.8],[1,.62],[.75,.48],[0,.48],[.55,.48],[1,0]],P:[[0,0],[0,1],[.75,1],[1,.8],[1,.62],[.75,.48],[0,.48]]};
function buildShip(X,Y,Z,t,go,ramp){const o=[],W=(a,b,c)=>[X+a,Y+b,Z+c],c=(a,b,r1,r2,f,z=0)=>o.push({t:'c',a:W(...a),b:W(...b),r1,r2,f,z}),d=(a,r,f,z=0)=>o.push({t:'d',a:W(...a),r,f,z}),p=(P,f,e,z=0)=>o.push({t:'p',pts:P.map(a=>W(...a)),f,e,z});
 // legs, engines
 for(const s of[-1,1]){c([s*11,0,-3],[s*8.5,9,0],1,1.3,'m',-3);c([s*13,0,-3],[s*9,0,-3],.7,.7,'k',-3.2);c([s*11,0,9],[s*8,9,5],1,1.2,'s',6)}
 for(const x of[-6.4,0,6.4]){c([x,7.5,2],[x,4.6,2],1.6,2.5,'s',2);if(go>0){const f=(5+Math.sin(t*41+x)*1.3)*Math.min(1,go*2.5);c([x,4,2],[x,4-f*1.7,2],2.2,.5,'r',1.5);c([x,4,1.9],[x,4-f,1.9],1.2,.3,'w',1)}}
 // a fat box of a hull with rounded shoulders
 for(const x of[-6,6])c([x,11,0],[x,37,0],4.4,4.2,'s',2);p([[-9.8,8.5,-4.4],[9.8,8.5,-4.4],[9.8,38,-4.4],[-9.8,38,-4.4]],'s','m',.8);c([-6.5,41,0],[6.5,41,0],3.6,3.6,'s',2);p([[-7.4,37.6,-4.5],[7.4,37.6,-4.5],[5.6,44.5,-3.6],[-5.6,44.5,-3.6]],'m','l',.5);p([[-4.8,39.2,-4.6],[4.8,39.2,-4.6],[4.1,42.4,-4.4],[-4.1,42.4,-4.4]],'k','l',.3);for(const s of[-1,1]){c([s*9.8,9,-4.5],[s*9.8,37.4,-4.5],.4,.4,'l',.4);d([s*8,41,-4.6],.5,Math.sin(t*6+s)>0?'r':'k',0)}
 for(const y of[21.5,35])c([-9.6,y,-4.5],[9.6,y,-4.5],.28,.28,'k',.3);
 // the name, big enough to read from the road
 [...'GORP'].forEach((L,i)=>{const G=GLYPH[L],w=3.2,h=7.4,x0=-8.3+i*4.5,P=G.map(q=>[x0+q[0]*w,24.4+q[1]*h,-4.8]);for(let k=1;k<P.length;k++)c(P[k-1],P[k],.52,.52,'w',-9)});
 // the door
 p([[-5,8.8,-4.7],[5,8.8,-4.7],[5,19.6,-4.7],[-5,19.6,-4.7]],'k','l',-.4);if(ramp>0){p([[-4.6,9,-4.8],[4.6,9,-4.8],[4.6,18.9,-4.8],[-4.6,18.9,-4.8]],'l',null,-.5);p([[-5,9,-4.8],[5,9,-4.8],[5.6,9-8.6*ramp,-4.8-19*ramp],[-5.6,9-8.6*ramp,-4.8-19*ramp]],'m','l',-1.5)}else for(let i=0;i<4;i++)c([-4.6,10.4+i*2.6,-4.9],[4.6,10.4+i*2.6,-4.9],.2,.2,'m',-.7);
 o.S=1;return o}
// ---- everything after the finish line. No thumbs, except once
function escAfter(g,dt,boost){const E=g.esc,p=g.p,a=g.va;E.a=(E.a||0)+dt;
 if(E.st==='gift'){E.st='won';E.a=0;g.lamps=[];g.shots=[]}
 if(E.st==='won'){E.dz+=(-3-E.dz)*Math.min(1,dt*2);E.x+=(p.x-11-E.x)*Math.min(1,dt*1.5);E.z=p.z+E.dz;if(p.v<.05&&a.won>4.4){E.st='dark';E.a=0;g.tu=0;g.r.gone=1;g.rocks=g.rocks.filter(o=>Math.abs(o.x-p.x)>16||Math.abs(o.z-p.z)>34);return'cut'}}
 else if(E.st==='dark'){g.tu=Math.min(6.7,g.tu+dt*.92);a.cheer=Math.max(0,1-Math.max(0,g.tu-1.9)*2.2);a.empty=g.tu>4.5;E.x=p.x+11.5;E.z=p.z+2.5;E.vx=0;E.on=0;if(g.tu>=6.7){E.st='grab';E.a=0}}
 else if(E.st==='grab'){if(boost&&E.a>.3){E.st='jump';E.a=0;return'grab'}if(E.a>9){E.st='jump';E.a=0;return'grab'}}
 else if(E.st==='jump'){const k=smooth(0,.75,E.a);E.x=mixn(p.x+11.5,p.x+4.6,k);E.z=mixn(p.z+2.5,p.z-10,k);E.on=1;if(E.a>1){E.st='port';E.a=0;g.hide9=1;return'cut'}}
 else if(E.st==='port'){if(E.a>6.6){E.st='lift';E.a=0;return'cut'}}
 else if(E.st==='lift'){if(E.a>10.5){E.st='end';E.done=1}}
 return null}
// where the camera stands for each of those, and what is in front of it
const liftY=t=>t<1.4?0:Math.pow(t-1.4,2.15)*1.35;
function escScene(g){const E=g.esc,p=g.p,t=g.t,x=p.x,z=p.z+64,y=ground(x,z)-.4,L=[];if(E.st==='port'){const k=smooth(0,5.4,E.a),r={x:x+mixn(-3,0,k),z:mixn(p.z+4,z-10,k),vx:0,phase:0,bk:null},T=buildTruck({r,t,p,hook:null,tail:1});L.push(buildShip(x,y,z,t,0,1));T.list.S=1;L.push(T.list);L.push(buildMini({x:r.x+3.4,z:r.z-1.2,vx:0,on:0,hit:9},t,{S:1.5,y:ground(r.x,r.z)+3.4}))}
 else{const h=liftY(E.a),sh=Math.sin(t*60)*.12*Math.min(1,E.a);L.push(buildShip(x+sh,y+h,z,t,E.a>.5?E.a-.5:0,0));L.push(buildMini({x:x+9.3+sh,z:z-5.2,vx:0,on:0,hit:9},t,{S:1.5,y:y+h+7.2}))}return L}
function escCam(g){const E=g.esc,p=g.p,y=ground(p.x,p.z),z=p.z+64,ys=ground(p.x,z);if(E.st==='dark'||E.st==='grab'||E.st==='jump'){const u=g.tu,m=smooth(2.6,4.4,u);return[[p.x+13+m*4,y+5,p.z+15+m*2],[p.x-1-m*2,y+1.4,p.z-3],1.35]}
 if(E.st==='port'){const k=smooth(0,6,E.a);return[[p.x+17,y+5+k*2,p.z-12+k*8],[p.x,ys+12+k*8,z],1.3]}
 if(E.st==='lift'){const h=liftY(E.a);if(E.a<4.6)return[[p.x+24,ys+4,z-46],[p.x,ys+18+Math.min(h,34),z],1.3];const u=E.a-4.6;return[[p.x+22-u*.8,ys+h+15+u*.6,z-17],[p.x+7,ys+h+5,z-4],1.35]}
 return null}
