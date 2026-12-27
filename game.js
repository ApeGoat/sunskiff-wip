'use strict';
// The rules, with no drawing in here. World units: x across, z forward. Everyone rides at about REF.
const REF=34,LINE=24,HALF=35,TAU=6.2832;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mixn=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function ground(x,z){const roll=.55*Math.sin(z*.09)+.3*Math.sin(z*.17+x*.15)+.35*Math.sin(x*.21+z*.05),ln=smooth(42,70,Math.abs(x)),a=x*.055+z*.031+Math.sin(z*.019)*.9,r=1-Math.abs(Math.sin(a)),b=1-Math.abs(Math.sin(x*.021-z*.043+1.3));return roll+ln*(Math.pow(r,1.5)*9+b*b*5)}
function newGame(seed=1,phase=0,heat=1,kind=0){let s=seed;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
 return{R,t:0,mode:'play',slow:1,ev:[],shots:[],spears:[],rocks:[],worms:[],lasers:[],nextRock:90,sky:[1,.45,0][phase],heat,kick:0,graze:0,hits:0,scrapes:0,lowT:0,under:0,rams:0,mines:[],slams:[],fin:null,
 p:{x:0,z:0,vx:0,v:42,fuse:0,inv:0,charge:.35,boost:0,throwT:9,hurtT:9,reach:0,reachSide:1,dead:0,sx:0,sy:0},
 r:{x:0,z:36,vx:0,hop:0,vy:0,hp:4,phase,kind,bx:4,by:1,bz:32,ram:null,sweep:null,hurtT:9,pose:'idle',poseT:0,act:null,at:0,wait:1.6,k:0,dead:0,stun:0,arms:4}}}
const PHASES=[[['fan','ring','fan','wall'],['spiral','laser','wall','spiral','fan'],['flower','worm','laser','spiral','worm','ring']],
 [['mines','slam','ram','slam'],['sweep','mines','ram','slam'],['pound','ram','slam','sweep','mines','ram']]];
const EASE=[.74,.87,1],SINK=[5,6.2,7.5];
function shoot(g,x,z,vx,vz,r=.62){const e=EASE[g.r.phase]*g.heat;vx*=e;vz*=e;g.shots.push({x,z,vx,vz,r,t:0,g:0})}
function step(g,inp,dt0){
 const p=g.p,r=g.r,ev=g.ev;g.t+=dt0;g.kick*=Math.exp(-dt0*4);g.slow+=((g.slowTo||1)-g.slow)*Math.min(1,dt0*8);if(g.slowT>0&&(g.slowT-=dt0)<=0)g.slowTo=1;const dt=dt0*g.slow;
 g.sky+=((r.phase===0?1:r.phase===1?.45:0)-g.sky)*Math.min(1,dt*.25);
 if(g.mode==='finish'){finish(g,inp,dt0,dt);return}
 if(g.mode==='play'||g.mode==='won'){
 // you: pushing forward gives speed, pulling back brakes, and both change how fast bullets reach you
 const sx=clamp(inp.x,-1,1),sy=0;p.sx=sx;p.sy=p.v<LINE+2&&!inp.boost?-.7:0;
 // speed is a water level: always sinking, and the button pushes it back up. Fast means bullets rush at you and the board turns wide; slow means tight turns.
 if(p.hop>0){p.hop=Math.max(0,p.hop-dt*11);if(!p.hop)p.leap=0}const bo=!!inp.boost&&g.mode==='play';if(bo&&!p.on)ev.push('boost');p.on=bo;p.boost+=((bo?1:0)-p.boost)*Math.min(1,dt*9);p.v=clamp(p.v+(bo?21*(1.15-p.v/70):-SINK[r.phase])*dt,8,50);
 const wide=clamp((p.v-24)/26,0,1),top=22-wide*4;p.vx+=(sx*top-p.vx)*Math.min(1,dt*(9.5-wide*2));p.x+=p.vx*dt;if(Math.abs(p.x)>HALF){p.x=clamp(p.x,-HALF,HALF);p.vx*=-.2}
 p.z+=p.v*dt;p.inv-=dt;p.throwT+=dt;p.hurtT+=dt;p.reach=Math.max(0,p.reach-dt*2.6);
 const slowNow=p.v<LINE&&g.mode==='play';if(p.fuse<1)p.fuse=clamp(p.fuse+(slowNow?dt/1.8:-dt*.022),0,1);p.low=slowNow;if(slowNow)g.lowT+=dt;
 p.charge=Math.min(1,p.charge+dt*.1);
 if(p.fuse>=1&&g.mode==='play'){g.mode='lost';p.dead=.001;g.kick=1;g.slowTo=.35;g.slowT=1.5;ev.push('boomP')}
 if(p.charge>=1&&!r.dead&&!r.ram&&r.z-p.z>14&&r.stun<=0&&Math.abs(r.x-p.x)<5&&g.mode==='play'&&p.throwT>.6){p.charge=0;p.throwT=0;p.pend=1}
 if(p.pend&&p.throwT>.17){p.pend=0;g.spears.push({x:p.x,z:p.z+1.5,t:0});ev.push('throw')}}
 else p.dead+=dt,p.v*=Math.exp(-dt*1.2),p.z+=p.v*dt;
 // the rival rides backwards ahead of you, matching your pace
 if(!r.dead){const gap=(r.kind?31:35)-(p.v-REF)*.45+(r.stun>0?-5:0);const tz=p.z+gap;r.z+=(p.v)*dt;r.z+=(tz-r.z)*Math.min(1,dt*1.3);
  const drift=Math.sin(g.t*.55+r.phase)*17+Math.sin(g.t*1.3)*4;const tx=r.act==='laser'||r.act==='worm'?drift*.4:r.act==='sweep'&&r.n?r.sx:drift*.6+p.x*.3;r.vx+=((clamp(tx,-26,26)-r.x)*1.6-r.vx)*Math.min(1,dt*3);if(r.stun>0)r.vx*=Math.exp(-dt*5);r.x+=r.vx*dt;
  if(r.ram)ramMove(g,dt);if(r.kind){for(const o of g.rocks)if(!r.hop&&Math.abs(o.x-r.x)<o.r+3.6&&Math.abs(o.z-r.z)<4){o.gone=1;g.kick=Math.max(g.kick,.3);ev.push(['smash',o.x,o.z])}g.rocks=g.rocks.filter(o=>!o.gone)}
  else for(const o of g.rocks)if(r.hop<=0&&Math.abs(o.x-r.x)<o.r+2.5&&o.z<r.z+12&&o.z>r.z-2)r.vy=17,r.hop=.01;
  if(r.hop>0&&!r.ram){r.hop+=r.vy*dt;r.vy-=30*dt;if(r.hop<0)r.hop=0}
  r.hurtT+=dt;r.stun-=dt;r.at+=dt;
  if(g.mode==='play'&&r.stun<=0)attack(g,dt);else if(r.stun>0)r.pose='stun'}
 else{r.dead+=dt;r.z+=Math.max(0,20-r.dead*12)*dt}
 if(r.kind&&!r.dead)ballMove(g,dt);if(r.kind)hazards(g,dt);
 // shots
 for(const b of g.shots){b.t+=dt;b.x+=b.vx*dt;b.z+=(REF+b.vz)*dt;if(b.turn){const c=Math.cos(b.turn*dt),q=Math.sin(b.turn*dt),vx=b.vx;b.vx=vx*c-b.vz*q;b.vz=vx*q+b.vz*c}
  for(const o of g.rocks)if((b.x-o.x)**2+(b.z-o.z)**2<(o.r+.3)**2){b.dead=1;ev.push(['spark',b.x,b.z])}
  const d=Math.hypot(b.x-p.x,b.z-p.z);if(g.mode==='play'){if(d<.42+b.r*.42&&p.inv<=0){b.dead=1;hurt(g,.23,12)}else if(d<2.7&&!b.g&&p.inv<=0){b.g=1;g.graze++;p.charge=Math.min(1,p.charge+.055);ev.push(['graze',b.x,b.z])}}
  if(b.z<p.z-16||b.z>p.z+75||Math.abs(b.x)>60||b.t>9)b.dead=1}
 g.shots=g.shots.filter(b=>!b.dead);
 for(const a of g.spears){a.t+=dt;a.z+=(REF+62)*dt;a.x+=clamp((r.x-a.x)*2.4,-9,9)*dt;
  if(r.ram&&r.ram.go)a.dead=1;if(!a.dead&&!r.dead&&a.z>r.z-1){if(Math.abs(a.x-r.x)<2.8&&r.stun<=0&&g.mode==='play'){a.dead=1;hitR(g)}else if(a.z>r.z+50)a.dead=1}
  for(const o of g.rocks)if(Math.hypot(a.x-o.x,a.z-o.z)<o.r)a.dead=1,ev.push(['spark',a.x,a.z])}
 g.spears=g.spears.filter(a=>!a.dead&&a.t<3);
 // rocks: hit one and it hurts, brush past one and you gain speed
 if(p.z+135>g.nextRock){g.rocks.push({x:(g.R()*2-1)*31,z:g.nextRock,r:1.7+g.R()*1.5,h:8+g.R()*9});g.nextRock+=32+g.R()*28}
 g.rocks=g.rocks.filter(o=>o.z>p.z-22);
 if(g.mode==='play')for(const o of g.rocks){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz);if(d<o.r+.6){if(p.inv<=0)hurt(g,.2,15);p.x=o.x+(dx>0?1:-1)*(o.r+1);p.vx=(dx>0?1:-1)*13}
  else if(!o.used&&Math.abs(dz)<1.6&&d<o.r+3){o.used=1;g.scrapes++;p.reach=1;p.reachSide=dx>0?-1:1;p.charge=Math.min(1,p.charge+.25);p.v=Math.min(50,p.v+8);p.fuse=Math.max(0,p.fuse-.06);ev.push(['scrape',p.x,p.z])}}
 // worms: the sand boils, then an arch comes up; ride between the legs or around
 for(const w of g.worms){w.t+=dt;if(w.fin){w.up-=dt*45;continue}w.up=w.t<1.5?-30:-30+33*smooth(1.5,2.5,w.t)-36*smooth(5.2,6.6,w.t);if(!w.past&&w.z<p.z){w.past=1;if(Math.abs(p.x-w.x)<9.5&&w.t>1.9&&w.t<6)g.under++}if(w.z<p.z+1){w.sink=(w.sink||0)+dt*75;w.up-=w.sink}if(!w.said&&w.t>1.5){w.said=1;g.kick=Math.max(g.kick,.35);ev.push('worm')}
  if(g.mode==='play'&&w.t>1.8&&w.t<6)for(const f of[-1,1])if(Math.hypot(p.x-(w.x+f*13),(p.z-w.z))<3.6&&p.inv<=0)hurt(g,.24,15)}
 g.worms=g.worms.filter(w=>w.t<7&&w.z>p.z-40);
 for(const l of g.lasers){l.t+=dt;if(!l.hot&&l.t>l.warn){l.hot=1;g.kick=Math.max(g.kick,.25);ev.push('laser')}if(g.mode==='play'&&l.hot&&l.t<l.warn+.5&&Math.abs(p.x-l.x)<1.5&&p.inv<=0)hurt(g,.2,13)}
 g.lasers=g.lasers.filter(l=>l.t<l.warn+.65);
}
// The finish: the Weaver is staggered. Pick a kill, then hit the timing. The desert keeps moving underneath.
const AIM=1.7;
function chooseKill(g,k,win){const f=g.fin;if(!f||f.st!=='pick')return;f.k=k;f.win=win;f.st='aim';f.t=0;f.held=true;g.slowTo=.55;g.slowT=99;g.ev.push('pickkill')}
function finish(g,inp,dt0,dt){const p=g.p,r=g.r,f=g.fin;f.t+=dt0;p.throwT+=dt;p.hurtT+=dt;r.hurtT+=dt;r.poseT+=dt;p.reach=0;p.boost*=Math.exp(-dt*5);p.inv=0;
 if(f.st==='pick'||f.st==='aim'){p.v+=(REF-p.v)*Math.min(1,dt*2);p.vx+=((r.x-5-p.x)*1.5-p.vx)*Math.min(1,dt*4);p.x+=p.vx*dt;p.z+=p.v*dt;r.vx*=Math.exp(-dt*3);r.x+=(clamp(r.x,-14,14)-r.x)*Math.min(1,dt)+r.vx*dt;r.z+=p.v*dt+(p.z+19-r.z)*Math.min(1,dt*1.6);r.hop=0;p.charge=1;p.throwT=9}
 if(f.st==='aim'){if(!inp.boost)f.held=false;const late=f.t-AIM;if((inp.boost&&!f.held)||late>f.win){f.ok=Math.abs(late)<=f.win;f.st='act';f.a=0;f.t=0;f.x0=p.x;f.gap=r.z-p.z;g.slowTo=f.ok?.8:.6;g.ev.push(f.ok?'killok':'killmiss');if(f.ok&&f.k==='drag')r.hurtT=0}}
 else if(f.st==='act'){f.a+=dt;const a=f.a,z=REF*dt;p.v=REF;r.z+=z;p.z+=z;const boom=()=>{r.dead=.001;g.mode='won';g.wonT=g.t;g.slowTo=.25;g.slowT=1.6;g.kick=1;g.ev.push('boomR')};
  if(!f.ok){if(a>.9)boom()}
  else if(f.k==='spear'){const u=smooth(.1,.95,a);p.x=mixn(f.x0,r.x-.8,u);p.z=r.z-mixn(f.gap,3.2,u);p.hop=Math.sin(Math.min(1,a/1.25)*Math.PI*.72)*10.5;p.leap=1;if(a<.72)p.throwT=.05;else if(p.throwT<.17)p.throwT=.17;if(a>.95&&!f.hit){f.hit=1;r.hurtT=0;g.kick=1;g.slowTo=.15;g.ev.push(['stab',r.x,r.z])}if(a>1.18)boom()}
  else if(f.k==='ball'){f.rope=a<1.2?2:0;const u=smooth(.1,.4,a),w=smooth(.4,1.2,a),th=-1.3+w*4.3,R=9*(1-smooth(.72,1,w));r.bx=mixn(r.bx,r.x+Math.cos(th)*R,u);r.by=mixn(r.by,6.5+Math.sin(th)*R,u);r.bz=r.z-1.5*(1-w);p.vx=Math.sin(a*5)*14;if(a<.45)p.throwT=.05;else if(p.throwT<.17)p.throwT=.17;if(a>1.18&&!f.hit){f.hit=1;r.hurtT=0;g.kick=1;g.slowTo=.15;g.ev.push(['stab',r.x,r.z])}if(a>1.4)boom()}
  else if(f.k==='drag'){const u=smooth(.25,1.1,a);f.rope=1;r.fall=smooth(.15,.7,a);const gap=mixn(f.gap,-8.5,u);p.x+=(f.x0+4*Math.sin(a*3)*u-p.x)*Math.min(1,dt*5);p.vx=Math.cos(a*3)*12*u;r.x+=(p.x-Math.sin(a*3-.7)*5*u+(1-u)*3-r.x)*Math.min(1,dt*6);r.z=p.z+gap;p.boost=u;if(a>.3&&g.R()<.5)g.ev.push(['grind',r.x,r.z]);if(a>2.3){f.rope=0;boom()}}
  else{if(!f.w){f.w={x:r.x+13,z:r.z,t:0,up:-30,fin:1};g.worms=[f.w];g.ev.push('warn')}const w=f.w;w.t=Math.min(1.4,a*1.4);w.z=r.z+.5;w.x=r.x+13;w.up=-30+34*smooth(.95,1.35,a)-40*smooth(1.9,2.7,a);p.vx=-9*smooth(.5,1,a)*(1-smooth(1.4,2,a));p.x+=p.vx*dt;if(a>1.15&&!r.gone){r.gone=1;g.kick=1;g.ev.push('worm')}if(a>2.15){g.worms=[f.w];boom()}}}
}
// ---- the Hauler: a wrecking ball, mines, and a full-speed charge
function near(g,c){g.graze++;g.p.charge=Math.min(1,g.p.charge+c);g.ev.push(['graze',g.p.x,g.p.z+1])}
function ramMove(g,dt){const r=g.r,p=g.p,m=r.ram;m.t+=dt;if(m.t<m.lock)m.x+=(clamp(p.x+p.vx*.25,-31,31)-m.x)*Math.min(1,dt*7);const go=m.lock+[.8,.7,.62][r.phase];
 if(m.t<go){r.x+=(m.x-r.x)*Math.min(1,dt*5);r.z=p.z+mixn(33,37,smooth(0,go,m.t));r.vx=0;return}
 if(!m.go){m.go=1;g.ev.push('ram')}const a=m.t-go,D=.8/g.heat;if(a<D){r.x=m.x;const q=mixn(37,-26,Math.pow(a/D,1.25));r.z=p.z+q;if(Math.abs(q)<5&&g.mode==='play'){const dx=Math.abs(p.x-m.x);if(dx<4.2&&p.inv<=0){hurt(g,r.phase?.24:.19,14);p.vx=(p.x>=m.x?1:-1)*24;m.hit=1}}if(q<-5&&!m.past){m.past=1;g.kick=Math.max(g.kick,.5);if(!m.hit&&g.mode==='play'){g.rams++;if(Math.abs(p.x-m.x)<11)near(g,.4)}}}
 else{const b=(a-D)/1.15;if(b>=1){r.ram=null;r.hop=0;g.kick=Math.max(g.kick,.45);g.ev.push(['smash',r.x,r.z]);return}r.x+=(clamp(m.x*.4,-18,18)-r.x)*Math.min(1,dt*3);r.z=p.z+mixn(-26,33,smooth(0,1,b));r.hop=Math.max(.01,Math.sin(b*Math.PI)*21)}}
function ballMove(g,dt){const r=g.r,p=g.p,t=g.t;let q=null,k=10;const s=g.slams.find(s=>!s.done&&s.own);
 if(s){const u=clamp((s.t-(s.T-.55))/.55,0,1);if(u>0){r.bx=mixn(s.fx??(s.fx=r.bx),s.x,u);r.bz=mixn(r.z,s.z,u);r.by=mixn(s.fy??(s.fy=r.by),1,u*u)+Math.sin(u*Math.PI)*7;return}q=[Math.cos(t*13)*5.5,15+r.hop,Math.sin(t*13)*5.5];k=16}
 else if(r.sweep&&r.sweep.t>0){const w=r.sweep,a=w.a;r.bx=r.x+Math.sin(a)*w.R;r.bz=r.z-Math.cos(a)*w.R;r.by=1.6;return}
 else if(r.act==='sweep'){q=[Math.cos(t*10)*6,13,Math.sin(t*10)*6];k=14}
 else if(r.ram)q=[2.5,6+r.hop,-1];else if(g.mode==='finish')q=[4,1,-3];else q=[4.5+Math.sin(t*2.1)*2.5,1+Math.abs(Math.sin(t*6))*1.1+r.hop,-4.5];
 const f=Math.min(1,dt*k);r.bx+=(r.x+q[0]-r.bx)*f;r.by+=(q[1]-r.by)*f;r.bz+=(r.z+q[2]-r.bz)*Math.min(1,dt*k*2)+0}
function hazards(g,dt){const r=g.r,p=g.p,ev=g.ev,play=g.mode==='play';
 for(const m of g.mines){m.t+=dt;if(m.t<m.T)continue;if(!m.land){m.land=1;ev.push(['spark',m.x,m.z])}const d=Math.hypot(p.x-m.x,p.z-m.z);if(play&&d<1.9&&p.inv<=0){m.dead=1;hurt(g,r.phase?.18:.15,11);ev.push(['smash',m.x,m.z])}else if(d<4.6&&!m.g&&p.z>m.z-.5){m.g=1;if(play&&p.inv<=0)near(g,.12)}if(m.z<p.z-3&&!m.dead){m.dead=1;ev.push(['smash',m.x,m.z])}}
 g.mines=g.mines.filter(m=>!m.dead);
 for(const s of g.slams){s.t+=dt;const left=s.T-s.t;if(!s.done){const LK=[.75,.66,.6][r.phase];if(left>LK){s.x=clamp(p.x+p.vx*s.lead,-33,33);s.z=p.z+p.v*left+1}else if(!s.lock){s.lock=1;s.z=p.z+p.v*left+1}
   if(left<=0){s.done=1;s.dt=0;s.z=s.z;g.kick=Math.max(g.kick,.6);ev.push(['slam',s.x,s.z]);const d=Math.hypot(p.x-s.x,p.z-s.z);if(play&&d<4&&p.inv<=0)hurt(g,r.phase?.21:.17,12);else if(play&&d<8)near(g,.2);const n=[7,9,11][r.phase],to=Math.atan2(p.x-s.x,p.z-s.z);for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;if(d<16&&Math.abs(Math.atan2(Math.sin(a-to),Math.cos(a-to)))<.75)continue;shoot(g,s.x+Math.sin(a)*4,s.z+Math.cos(a)*4,Math.sin(a)*10,Math.cos(a)*10,.5)}}}else s.dt+=dt}
 g.slams=g.slams.filter(s=>!s.done||s.dt<.4);
 const w=r.sweep;if(w){w.wait-=dt;if(w.wait<0){w.t+=dt;const T=.95/g.heat;w.a=w.dir*mixn(-1.75,1.75,w.t/T);const bx=r.x+Math.sin(w.a)*w.R,bz=r.z-Math.cos(w.a)*w.R,d=Math.hypot(p.x-bx,p.z-bz);if(play&&d<2.7&&p.inv<=0){hurt(g,.2,14);p.vx=w.dir*22}else if(play&&d<6.5&&!w.g){w.g=1;near(g,.25)}if(w.t>T){if(--w.n>0){w.t=0;w.wait=.75;w.dir*=-1;w.g=0;w.a=w.dir*-1.75}else r.sweep=null}}else w.R=r.z-p.z+.8}
}
function haulerAct(g,t,ph,every,end){const r=g.r,p=g.p;
 if(r.act==='mines'){r.pose=(t*2.6)%1<.5?'windup':'toss';const N=[4,6,6][ph];every(.35,.5,.35+.5*(N-1.5),n=>{const row=ph?2:1;for(let i=0;i<row;i++){const x=clamp(r.x+(g.R()*2-1)*7+(i?(g.R()<.5?-1:1)*13:0),-33,33);g.mines.push({x,z:r.z+4+g.R()*7+REF*.45,t:0,T:.45,fx:r.x,fz:r.z})}g.ev.push('pew')});end(.35+.5*N+.7,.7)}
 else if(r.act==='slam'){const s=g.slams.find(s=>!s.done);r.pose=s&&s.T-s.t<.5?'slam':'twirlball';every(.15,1.5-ph*.15,.15+1.5*(ph?2.4:1.4),n=>{g.slams.push({x:p.x,z:p.z+30,t:0,T:1.45,lead:.18+g.R()*.2,own:1});g.ev.push('warn')});end([3.6,4.9,4.6][ph],.9)}
 else if(r.act==='ram'){if(r.n===0&&!r.ram){r.n=1;r.ram={t:0,x:r.x,lock:.8};g.ev.push('warn')}r.pose=r.ram?(r.ram.go?'ram':'paw'):'idle';if(!r.ram&&t>1){if(ph===2&&r.n<2){r.n=2;r.ram={t:0,x:r.x,lock:.7};g.ev.push('warn')}else{r.act=null;r.wait=.9}}}
 else if(r.act==='sweep'){if(r.n===0){r.n=1;r.sx=clamp(p.x,-22,22);r.sweep={t:0,wait:2.1,dir:g.R()<.5?1:-1,n:ph>1?3:2,R:32,a:-1.75};g.ev.push('warn')}r.pose='sweep';if(!r.sweep){r.act=null;r.wait=1}}
 else if(r.act==='pound'){r.pose=(t+.35)%1.15<.7?'raise':'slam';every(.8,1.15,.8+1.15*2.4,n=>{const gx=clamp(p.x+(g.R()*2-1)*13,-28,28);for(let x=-35;x<=35;x+=2.3)if(Math.abs(x-gx)>4.4)shoot(g,x,r.z-2,0,-12.5,.66);g.kick=Math.max(g.kick,.3);g.ev.push(['slam',r.x,r.z])});end(4.5,1)}
}
function hurt(g,f,sp){const p=g.p;g.hits++;p.inv=1.25;p.hurtT=0;p.fuse=Math.min(1,p.fuse+f*(.5+clamp((p.v-26)/22,0,1)*.45));p.v=Math.max(12,p.v-sp);g.kick=1;g.slowTo=.45;g.slowT=.16;g.ev.push('hit')}
function hitR(g){const r=g.r;r.hp--;r.hurtT=0;g.kick=.8;g.slowTo=.25;g.slowT=.22;g.ev.push(['hitR',r.x,r.z]);
 if(r.hp<=0){g.shots.forEach(b=>g.ev.push(['spark',b.x,b.z]));g.shots=[];g.lasers=[];g.mines=[];g.slams=[];r.sweep=null;if(r.ram){r.ram=null;r.hop=0}r.phase++;
  if(r.phase>2){r.phase=2;g.mode='finish';g.fin={st:'pick',t:0,k:null,a:0};g.worms=[];r.act=null;r.stun=99;r.pose='stun';g.p.fuse=Math.min(g.p.fuse,.6);g.p.low=false;g.p.on=false;g.slowTo=.3;g.slowT=99;g.kick=1;g.ev.push('stagger');return}
  r.hp=4;r.stun=2.6;r.act=null;r.wait=.5;g.slowTo=.25;g.slowT=.9;g.kick=1;g.ev.push('phase')}}
function attack(g,dt){const r=g.r,p=g.p;
 if(!r.act){r.pose='idle';r.wait-=dt;if(r.wait<=0){const L=PHASES[r.kind][r.phase];r.act=L[r.k++%L.length];r.at=0;r.n=0}return}
 const t=r.at,ph=r.phase,every=(from,gap,to,fn)=>{while(r.n<Math.floor((Math.min(t,to)-from)/gap)+1&&t>=from){fn(r.n);r.n++}},end=(T,w)=>{if(t>T){r.act=null;r.wait=w}};
 const rel=p.v-REF,tt=Math.max(.2,(r.z-p.z)/Math.max(8,15*EASE[ph]*g.heat+rel)),aim=Math.atan2(p.x+p.vx*.12-r.x,p.z+rel*tt-r.z);
 if(r.kind){haulerAct(g,t,ph,every,end);return}
 if(r.act==='fan'){r.pose=t<.55?'windup':'thrust';every(.55,ph?.62:.85,ph?2.72:2.3,n=>{const k=ph>1?7:ph?5+n%2:4+n%2;for(let i=0;i<k;i++){const a=aim+(i-(k-1)/2)*(ph?.2:.26);shoot(g,r.x,r.z-2,Math.sin(a)*15,Math.cos(a)*15)}g.ev.push('pew')});end(3.1,.7)}
 else if(r.act==='ring'){r.pose=t<.9?'gather':'spread';if(r.n===0&&t<.1)r.gx=clamp(p.x+(g.R()<.5?-1:1)*(4+g.R()*4),-27,27);
  // every circle leaves one wide opening, and the lane to it is lit on the sand before it fires
  every(.9,1.25,.9+1.25*2.5,n=>{const k=20,s=11.5*EASE[ph]*g.heat,tr=(r.z-p.z)/Math.max(6,s+rel),ga=Math.atan2(r.gx-r.x,p.z+rel*tr-r.z);for(let i=0;i<k;i++){const a=(i+n*.5)/k*TAU;if(Math.abs(Math.atan2(Math.sin(a-ga),Math.cos(a-ga)))<.3)continue;shoot(g,r.x,r.z,Math.sin(a)*11.5,Math.cos(a)*11.5)}g.ev.push('pew');r.gx=clamp(r.gx+(g.R()*2-1)*5,-27,27)});end(4.4,1)}
 else if(r.act==='wall'){r.pose=t<.7?'raise':'slam';every(.7,1.25,.7+1.25*(ph?2.5:1.5),n=>{const gapx=clamp(p.x+(g.R()*2-1)*13,-28,28),w=ph?4:5.5;for(let x=-35;x<=35;x+=2.2)if(Math.abs(x-gapx)>w)shoot(g,x,r.z-2,0,-12.5,.7);g.ev.push('pew')});end(ph?4.4:3.2,1)}
 else if(r.act==='spiral'){r.pose='twirl';every(.6,.1,4.2,n=>{for(let i=0;i<(ph>1?3:2);i++){const a=n*.27+i*TAU/(ph>1?3:2);shoot(g,r.x,r.z,Math.sin(a)*12,Math.cos(a)*12,.55)}if(n%4==0)g.ev.push('pew')});end(4.7,1)}
 else if(r.act==='flower'){r.pose=t<.6?'gather':'spread';every(.6,.5,.6+.5*5.5,n=>{const k=12;for(let i=0;i<k;i++){const a=(i+(n%2)*.5)/k*TAU;shoot(g,r.x,r.z,Math.sin(a)*13,Math.cos(a)*13,.55);g.shots[g.shots.length-1].turn=n%2?.22:-.22}g.ev.push('pew')});end(4.2,1)}
 else if(r.act==='laser'){r.pose=t%1.5<.95?'aim':'thrust';every(.1,1.5,3.2,n=>{const o=n%2?4.4:0;for(let i=-1;i<2;i++)g.lasers.push({x:clamp(p.x+i*9.6+o,-35,35),t:0,warn:1});g.ev.push('warn')});end(4.9,.7)}
 else if(r.act==='worm'){r.pose=t<1.2?'raise':'slam';every(.2,1.7,ph>1?2:.3,n=>{g.worms.push({x:clamp(p.x+(g.R()*2-1)*9+13*(g.R()<.5?1:-1),-30,30),z:p.z+REF*3.1,t:0,up:-30});g.ev.push('warn')});end(3.6,.6)}
}
// a cautious autopilot, used for the title screen and for testing the difficulty
function bot(g){const p=g.p,out={x:0,y:0,boost:false};let best=1e9;
 for(const bo of[0,1])for(let i=-4;i<=4;i++){const sx=i/4;let c=Math.abs(sx-p.sx)*.25+Math.max(0,Math.abs(p.x+sx*9)-31)*2+Math.abs(p.x+sx*8-g.r.x)*(p.charge>.8?.09:.025);const v1=p.v+(bo?14:-SINK[g.r.phase])*.5;c+=Math.max(0,28.5-v1)*2.2+Math.max(0,v1-33)*.22;
  for(const T of[.12,.25,.4,.58,.8]){const x=p.x+p.vx*.1+sx*17*Math.max(0,T-.08),z=p.z+(p.v+(bo?14:-SINK[g.r.phase])*T*.5)*T;
   for(const b of g.shots){const d=Math.hypot(b.x+b.vx*T-x,b.z+(REF+b.vz)*T-z);if(d<2.1)c+=(2.1-d)*(7/(.4+T))}
   for(const o of g.rocks){const d=Math.hypot(o.x-x,o.z-z)-o.r;if(d<2)c+=(2-d)*12}
   for(const l of g.lasers)if(l.t+T>l.warn-.1&&l.t+T<l.warn+.55&&Math.abs(x-l.x)<2.1)c+=9;
   for(const w of g.worms)if(w.t+T>1.6)for(const f of[-1,1]){const d=Math.hypot(w.x+f*13-x,w.z-z);if(d<6)c+=(6-d)*6}
   for(const m of g.mines){const d=Math.hypot(m.x-x,m.z-z);if(d<3.4)c+=(3.4-d)*9}
   for(const s of g.slams)if(!s.done&&s.T-s.t<.75){const d=Math.hypot(s.x-x,s.z-z);if(Math.abs(s.T-s.t-T)<.22&&d<5.5)c+=(5.5-d)*6}
   const rm=g.r.ram;if(rm&&rm.t>rm.lock-.05&&rm.t<rm.lock+1.1&&Math.abs(x-rm.x)<6.5)c+=(6.5-Math.abs(x-rm.x))*4;
   if(g.r.sweep&&Math.abs(x-g.r.x)<19)c+=(19-Math.abs(x-g.r.x))*1.2}
  if(c<best){best=c;out.x=sx;out.boost=!!bo}}
 return out}
if(typeof module!=='undefined')module.exports={clamp,hitR,chooseKill,newGame,step,bot,LINE,REF};
