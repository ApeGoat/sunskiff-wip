'use strict';
// The rules, with no drawing in here. World units: x across, z forward. Everyone rides at about REF.
const BRKV=38,REF=34,LINE=24,HALF=35,TAU=6.2832;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mixn=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function ground(x,z){const roll=.55*Math.sin(z*.09)+.3*Math.sin(z*.17+x*.15)+.35*Math.sin(x*.21+z*.05),ln=smooth(42,70,Math.abs(x)),a=x*.055+z*.031+Math.sin(z*.019)*.9,r=1-Math.abs(Math.sin(a)),b=1-Math.abs(Math.sin(x*.021-z*.043+1.3));return roll+ln*(Math.pow(r,1.5)*9+b*b*5)}
function newGame(seed=1,phase=0,heat=1,kind=0){let s=seed;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
 return{R,t:0,mode:'play',slow:1,ev:[],shots:[],spears:[],rocks:[],worms:[],lasers:[],nextRock:90,sky:kind===3?0:[1,.45,0][phase],heat,kick:0,graze:0,pend:[],hits:0,scrapes:0,lowT:0,under:0,rams:0,slips:0,parts:{},throws:0,mines:[],slams:[],discs:[],deep:[],foam:[],nets:[],foamed:0,fin:null,
 p:{x:0,z:0,vx:0,v:42,fuse:0,inv:0,charge:.35,boost:0,throwT:9,hurtT:9,reach:0,reachSide:1,dead:0,sx:0,sy:0},
 r:{x:0,z:36,vx:0,hop:0,vy:0,hp:4,phase,kind,bx:4,by:1,bz:32,ram:null,sweep:null,line:null,tw:kind===2?(phase<2?[{x:-6,z:36,h:0,pt:9,s:0},{x:6,z:36,h:0,pt:9,s:1}]:[{x:0,z:36,h:0,pt:9,s:0}]):null,hitI:0,slot:1,shuf:1.7,hurtT:9,pose:'idle',poseT:0,act:null,at:0,wait:1.6,k:0,dead:0,stun:0,arms:4}}}
const PHASES=[[['fan','ring','fan','wall'],['fan','laser','ring','spiral','wall'],['flower','ring','worm','laser','wall','spiral','fan']],
 [['mines','slam','ram','slam'],['sweep','mines','ram','slam'],['pound','ram','slam','sweep','mines','ram']],
 [['fans','discs','scissor','line'],['line','discs','fans','scissor'],['ghost','dive','discs','ghost','dive']],
 [['bottles','caps','brake'],['brake','crates','caps','brake','bottles'],['flares','brake','crates','brake','caps']],
 [['charges','bubbles','torpedo'],['foam','bubbles','charges','torpedo','bubbles'],['charges','torpedo','foam','bubbles','charges','foam']],
 [['floats','net','floats','trawl'],['net','floats','trawl','floats','net'],['net','floats','trawl','floats','net','floats']]];
const EASE=[.72,.88,1.04],SINK=[4.4,6,7.4];
// ---- what gets harder from one phase to the next. HEAL: how fast the drone cools down. DMG: how much a hit counts. BREAK9: the breather between attacks.
const LV=(g,id,a,b,none)=>{const v=g.parts[id];return v>1?b:v?a:none};
const HEAL=[.022,.013,.007],DMG=[.85,1.1,1.35],BREAK9=[1.2,.8,.5];
// never ask for a dodge into a rock. The way out moves to a clear lane, and an attack that fills the sand waits until the rocks are past.
const rocky=(g,x,w,far=95)=>g.rocks.some(o=>o.z>g.p.z-2&&o.z<g.p.z+far&&Math.abs(o.x-x)<w+o.r);
function wayOut(g,x,w,lim=28){x=clamp(x,-lim,lim);if(!rocky(g,x,w))return x;for(let i=1;i<=6;i++)for(const s of[1,-1]){const q=x+s*i*2.6;if(Math.abs(q)<=lim&&!rocky(g,q,w))return q}return x}
function shoot(g,x,z,vx,vz,r=.62){const e=EASE[g.r.phase]*g.heat*(g.r.kind===2?1.14:1);vx*=e;vz*=e;g.shots.push({x,z,vx,vz,r,t:0,g:0})}
function step(g,inp,dt0){
 const p=g.p,r=g.r,ev=g.ev;g.t+=dt0;g.kick*=Math.exp(-dt0*4);const bk9=!!inp.brake&&g.mode==='play'&&!g.esc&&p.v>(p.bk?LINE+.6:BRKV);if(bk9&&!p.bk)ev.push('brake');if(!bk9&&p.bk)ev.push('brakeoff');p.bk=bk9;p.br=(p.br||0)+((bk9?1:0)-(p.br||0))*Math.min(1,dt0*12);if(bk9){p.v=Math.max(LINE+.4,p.v-dt0*17);g.brT=(g.brT||0)+dt0}g.slow+=(Math.min(g.slowTo||1,bk9?.3:1)-g.slow)*Math.min(1,dt0*(bk9?16:8));if(g.slowT>0&&(g.slowT-=dt0)<=0)g.slowTo=1;const dt=dt0*g.slow;nearDone(g,dt);if(g.esc)inp=escort(g,inp,dt);
 g.sky+=((r.kind===3?0:r.phase===0?1:r.phase===1?.45:0)-g.sky)*Math.min(1,dt*.25);
 if(g.mode==='finish'){finish(g,inp,dt0,dt);return}
 if(g.mode==='play'||g.mode==='won'){
 // you: pushing forward gives speed, pulling back brakes, and both change how fast bullets reach you
 const sx=clamp(inp.x,-1,1),sy=0;p.sx=sx;p.sy=p.v<LINE+2&&!inp.boost?-.7:0;
 // speed is a water level: always sinking, and the button pushes it back up. Fast means bullets rush at you and the board turns wide; slow means tight turns.
 if(p.hop>0){p.hop=Math.max(0,p.hop-dt*11);if(!p.hop)p.leap=0}const bo=!!inp.boost&&g.mode==='play'&&!p.bk;if(bo&&!p.on)ev.push('boost');p.on=bo;p.boost+=((bo?1:0)-p.boost)*Math.min(1,dt*9);p.v=clamp(p.v+(bo?21*LV(g,'pump',1.25,1.4,1)*(1.15-p.v/70):-SINK[r.phase]*(g.parts.wheel?.6:1)*LV(g,'cell',.85,.75,1))*dt,g.vol&&g.mode==='won'?0:8,50);
 const wide=clamp((p.v-24)/26,0,1)*(g.parts.blade?0:1),top=(22-wide*4)*LV(g,'fin',1.15,1.25,1)*(1+.6*(p.br||0));p.vx+=(sx*top-p.vx)*Math.min(1,dt*(9.5-wide*2+LV(g,'fin',2,3.5,0)));p.x+=p.vx*dt;if(Math.abs(p.x)>HALF){p.x=clamp(p.x,-HALF,HALF);p.vx*=-.2}
 p.z+=p.v*dt;p.inv-=dt;p.throwT+=dt;p.hurtT+=dt;p.reach=Math.max(0,p.reach-dt*2.6);if(g.foamed>0){g.foamed-=dt;p.v=Math.max(13,p.v-19*dt)}
 const slowNow=p.v<LINE&&g.mode==='play';if(p.fuse<1)p.fuse=clamp(p.fuse+(slowNow?dt/1.8:-dt*(g.vol||r.kind===3?.022:HEAL[r.phase])),0,1);p.low=slowNow;if(slowNow)g.lowT+=dt;
 if(!g.hook)p.charge=Math.min(1,p.charge+dt*(r.kind===3?.24:g.parts.disc?.16:.1)*LV(g,'coil',1.25,1.5,1));
 if(p.fuse>=1&&g.mode==='play'){g.mode='lost';p.dead=.001;g.kick=1;g.slowTo=.35;g.slowT=1.5;ev.push('boomP')}
 if(p.charge>=1&&!g.vol&&!g.tail&&!g.hook&&!r.bk&&!r.dead&&!r.ram&&!r.trawl&&r.z-p.z>14&&r.stun<=0&&(g.parts.disc?Math.abs(foeAt(g).x-p.x)<9:Math.abs(foeAt(g).x-p.x)<LV(g,'tip',8,10,5))&&g.mode==='play'&&p.throwT>.6){p.charge=0;p.throwT=0;p.pend=1}
 if(p.pend&&p.throwT>.17){p.pend=0;const tg=foeAt(g).i,d=g.parts.disc&&r.kind!==3?1:0;g.spears.push({x:p.x,z:p.z+1.5,t:0,i:tg,d});g.throws++;if(g.parts.arm&&g.throws%2===0)g.spears.push({x:p.x+1.8,z:p.z-6,t:0,i:tg,d});ev.push('throw')}}
 else p.dead+=dt,p.v*=Math.exp(-dt*1.2),p.z+=p.v*dt;
 // the rival rides backwards ahead of you, matching your pace
 if(!r.dead){r.off=(r.off||0)+(r.kind===3&&g.mode!=='play'?dt*38:0);const gap=(r.trawl?mixn(35,24,smooth(0,1.1,r.trawl.t)):r.kind===3||r.kind===4?33:r.kind===1?31:35)-(p.v-REF)*.45+(r.stun>0?-5:0)+r.off,cl=g.va?g.va.close:0;const tz=p.z+mixn(gap,r.kind===1?4:1.5,cl);r.z+=(p.v)*dt;r.z+=(tz-r.z)*Math.min(1,dt*(1.3+cl*6));
  const drift=Math.sin(g.t*.55+r.phase)*17+Math.sin(g.t*1.3)*4;const tx=r.trawl?p.x:r.act==='foam'?Math.sin(r.at*1.9)*24:r.act==='laser'||r.act==='worm'?drift*.4:r.act==='sweep'&&r.n?r.sx:drift*.6+p.x*.3;{const w9=(clamp(tx,-26,26)-r.x)*1.6,m9=r.trawl?[7.5,9,10.5][r.phase]:99;r.vx+=(clamp(w9,-m9,m9)-r.vx)*Math.min(1,dt*3)}if(r.stun>0)r.vx*=Math.exp(-dt*5);r.x+=r.vx*dt;
  if(r.ram)ramMove(g,dt);if(r.kind===1){for(const o of g.rocks)if(!r.hop&&Math.abs(o.x-r.x)<o.r+3.6&&Math.abs(o.z-r.z)<4){o.gone=1;g.kick=Math.max(g.kick,.3);ev.push(['smash',o.x,o.z])}g.rocks=g.rocks.filter(o=>!o.gone)}
  else for(const o of g.rocks)if(r.hop<=0&&Math.abs(o.x-r.x)<o.r+2.5&&o.z<r.z+12&&o.z>r.z-2)r.vy=17,r.hop=.01;
  if(r.hop>0&&!r.ram){r.hop+=r.vy*dt;r.vy-=30*dt;if(r.hop<0)r.hop=0}
  r.hurtT+=dt;r.stun-=dt;r.at+=dt;
  if(g.mode==='play'&&r.stun<=0&&!g.tut)attack(g,dt);else if(r.stun>0)r.pose='stun'}
 else{r.dead+=dt;r.z+=Math.max(0,20-r.dead*12)*dt}
 if(r.kind===3)truckMove(g,dt,inp);if(r.kind===1&&!r.dead)ballMove(g,dt);if(r.kind)hazards(g,dt);if(r.kind>3)brineHaz(g,dt);if(r.kind===2&&!r.dead)twinMove(g,dt);if(g.vol)volAct(g,dt);
 // shots
 for(const b of g.shots){b.t+=dt;b.x+=b.vx*dt;b.z+=(REF+b.vz)*dt;if(b.turn){const c=Math.cos(b.turn*dt),q=Math.sin(b.turn*dt),vx=b.vx;b.vx=vx*c-b.vz*q;b.vz=vx*q+b.vz*c}
  for(const o of g.rocks)if((b.x-o.x)**2+(b.z-o.z)**2<(o.r+.3)**2){b.dead=1;ev.push(['spark',b.x,b.z])}
  const d=Math.hypot(b.x-p.x,b.z-p.z);if(g.mode==='play'){if(d<.42+b.r*.42&&p.inv<=0){b.dead=1;hurt(g,.23,12)}else if(d<2.7&&!b.g&&p.inv<=0){b.g=1;near(g,.055)}}
  if(b.z<p.z-16||b.z>p.z+75||Math.abs(b.x)>60||b.t>9)b.dead=1}
 g.shots=g.shots.filter(b=>!b.dead);
 for(const a of g.spears){a.t+=dt;const T=foeI(g,a.i);
  if(a.back){a.x+=clamp((p.x-a.x)*3,-13,13)*dt;a.z-=(30)*dt;a.z+=(p.v-REF)*dt*.6+REF*dt;if(!a.g&&a.z<p.z+1.5){a.g=1;if(Math.abs(a.x-p.x)<3.4&&g.mode==='play'){a.dead=1;p.charge=Math.min(1,p.charge+.6);g.caught=(g.caught||0)+1;ev.push(['catch',p.x,p.z])}}if(a.z<p.z-20)a.dead=1;continue}
  const H=a.d?[4.2,17]:g.parts.tip?LV(g,'tip',[4,15],[5,19]):[2.4,9];a.z+=(REF+(a.d?48:62))*dt;a.x+=clamp((T.x-a.x)*H[0],-H[1],H[1])*dt;
  if(r.ram&&r.ram.go)a.d?a.back=1:a.dead=1;if(!a.dead&&!a.back&&!r.dead&&a.z>T.z-1){if(Math.abs(a.x-T.x)<(a.d?3.6:2.8)&&r.stun<=0&&g.mode==='play'){r.hitI=a.i;hitR(g,a.d?.5:1);a.d?a.back=1:a.dead=1}else if(a.d&&a.z>T.z+5)a.back=1;else if(a.z>r.z+50)a.dead=1}
  if(!a.d)for(const o of g.rocks)if(Math.hypot(a.x-o.x,a.z-o.z)<o.r)a.dead=1,ev.push(['spark',a.x,a.z])}
 g.spears=g.spears.filter(a=>!a.dead&&a.t<(a.d?6:3));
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
  else if(f.k==='disc'){const u=a<.55?1-smooth(0,.55,a):smooth(.75,1.15,a);f.disc=[mixn(p.x+1,r.x,u)+Math.sin(u*Math.PI)*(a<.55?7:-3),mixn(5.5,9,u)+Math.sin(u*Math.PI)*2,mixn(p.z+1.5,r.z,u)];if(a<.75)p.throwT=.05;else if(p.throwT<.17)p.throwT=.17;if(a>1.13&&!f.hit){f.hit=1;f.disc=null;r.hurtT=0;g.kick=1;g.slowTo=.15;g.ev.push(['stab',r.x,r.z])}if(a>1.32)boom()}
  else if(f.k==='ball'){f.rope=a<1.2?2:0;const u=smooth(.1,.4,a),w=smooth(.4,1.2,a),th=-1.3+w*4.3,R=9*(1-smooth(.72,1,w));r.bx=mixn(r.bx,r.x+Math.cos(th)*R,u);r.by=mixn(r.by,6.5+Math.sin(th)*R,u);r.bz=r.z-1.5*(1-w);p.vx=Math.sin(a*5)*14;if(a<.45)p.throwT=.05;else if(p.throwT<.17)p.throwT=.17;if(a>1.18&&!f.hit){f.hit=1;r.hurtT=0;g.kick=1;g.slowTo=.15;g.ev.push(['stab',r.x,r.z])}if(a>1.4)boom()}
  else if(f.k==='drag'){const u=smooth(.25,1.1,a);f.rope=1;r.fall=smooth(.15,.7,a);const gap=mixn(f.gap,-8.5,u);p.x+=(f.x0+4*Math.sin(a*3)*u-p.x)*Math.min(1,dt*5);p.vx=Math.cos(a*3)*12*u;r.x+=(p.x-Math.sin(a*3-.7)*5*u+(1-u)*3-r.x)*Math.min(1,dt*6);r.z=p.z+gap;p.boost=u;if(a>.3&&g.R()<.5)g.ev.push(['grind',r.x,r.z]);if(a>2.3){f.rope=0;boom()}}
  else{if(!f.w){f.w={x:r.x+13,z:r.z,t:0,up:-30,fin:1};g.worms=[f.w];g.ev.push('warn')}const w=f.w;w.t=Math.min(1.4,a*1.4);w.z=r.z+.5;w.x=r.x+13;w.up=-30+34*smooth(.95,1.35,a)-40*smooth(1.9,2.7,a);p.vx=-9*smooth(.5,1,a)*(1-smooth(1.4,2,a));p.x+=p.vx*dt;if(a>1.15&&!r.gone){r.gone=1;g.kick=1;g.ev.push('worm')}if(a>2.15){g.worms=[f.w];boom()}}}
}
// ---- mission one, the Courier: hook the crate, then let go of boost so your weight tears the straps. The bomb still hates slow.
const GATE=110,CABLE=14;
function truckMove(g,dt,inp){if(g.tut)return;if(g.tail){tailMove(g,dt);return}const r=g.r,p=g.p;if(g.mode!=='play'){g.hook=null;return}
 if(g.t>GATE){g.mode='lost';g.gate=1;g.hook=null;g.shots=[];g.ev.push('gate');return}
 const b=r.bk;if(b){b.t+=dt;const go=b.lock+.5;if(b.t<b.lock)b.x+=(clamp(p.x+p.vx*.15,-24,24)-b.x)*Math.min(1,dt*6);if(b.t<go)r.x+=(b.x-r.x)*Math.min(1,dt*7);const u=(b.t-go)/1.5;if(u>=0){if(!b.go){b.go=1;g.kick=Math.max(g.kick,.4);g.ev.push('ram')}b.done=u>.45;const back=Math.sin(Math.min(1,u)*Math.PI);r.z=mixn(p.z+33-(p.v-REF)*.45,p.z+4.5,back);r.vx=0;if(back>.86){const dx=Math.abs(p.x-r.x);if(dx<6.6&&p.inv<=0){hurt(g,.26,14);b.hit=1}else if(!b.hit&&!b.past&&dx<11.5){b.past=1;g.rams++;near(g,.3)}}if(u>=1)r.bk=null}}
 const h=g.hook;if(h){h.t+=dt;h.pull=!inp.boost?Math.min(1,h.pull+dt*5):0;if(p.hurtT<dt*2||Math.abs(p.x-r.x)>CABLE){g.hook=null;p.charge=.35;g.ev.push('snap');return}
  if(h.pull>0){r.hp-=dt*1.25*h.pull;g.kick=Math.max(g.kick,.1);if(g.R()<dt*20)g.ev.push(['spark',r.x+(g.R()*5-2.5),r.z-2])}
  if(r.hp<=0){g.hook=null;p.charge=.2;p.fuse=Math.max(0,p.fuse-.35);r.phase++;g.shots=[];g.lasers=[];r.bk=null;r.act=null;r.wait=1.3;g.kick=1;g.slowTo=.3;g.slowT=.7;if(r.phase>2){r.phase=2;r.hp=0;g.mode='won';g.wonT=g.t;g.ev.push('crate')}else{r.hp=4;g.ev.push('strap')}}}}
function truckAct(g,t,ph,every,end){const r=g.r,p=g.p,aim=Math.atan2(p.x+p.vx*.1-r.x,p.z-r.z);
 // bottles roll out in threes, caps spin out of the tank, crates come in a row with a hole, flares light a lane
 if(r.act==='bottles'){every(.5,ph?.62:.8,3,n=>{for(let i=-1;i<2;i++)shoot(g,r.x+i*1.2,r.z-2,Math.sin(aim+i*.24)*14.5,Math.cos(aim+i*.24)*14.5,.75);g.ev.push('pew')});end(3.5,.9)}
 else if(r.act==='caps'){every(.4,.13,ph?3.6:3,n=>{for(let i=0;i<2;i++){const a=Math.PI+Math.sin(n*.33+i*Math.PI)*1.1;shoot(g,r.x,r.z-1,Math.sin(a)*13,Math.cos(a)*13,.5)}if(n%4===0)g.ev.push('pew')});end(4.2,1)}
 else if(r.act==='crates'){every(.6,1.35,.6+1.35*(ph>1?2.4:1.4),n=>{const gx=clamp(p.x+(g.R()*2-1)*11,-27,27);for(let x=-34;x<=34;x+=3.1)if(Math.abs(x-gx)>5.6)shoot(g,x,r.z-2,0,-12,1);g.ev.push('pew')});end(ph>1?4.6:3.4,1)}
 else if(r.act==='flares'){every(.1,1.4,3,n=>{const o=n%2?5:0;for(let i=-1;i<2;i++)g.lasers.push({x:clamp(p.x+i*10+o,-35,35),t:0,warn:1.05});g.ev.push('warn')});end(4.6,.8)}
 else if(r.act==='brake'){if(r.n===0){r.n=1;r.bk={t:0,x:r.x,lock:ph>1?.75:.95};g.ev.push('warn')}if(!r.bk&&t>.5){r.act=null;r.wait=1}}
}
// ---- the Twins: two skaters who are one rider on paper. Break one and the other fights on, next to its ghosts.
const foeI=(g,i)=>g.r.kind===2&&g.r.tw&&g.r.tw[i]&&!g.r.tw[i].f?g.r.tw[i]:g.r;
function foeAt(g){const r=g.r,p=g.p;if(r.kind!==2||!r.tw)return{x:r.x,z:r.z,i:0};let b=null;r.tw.forEach((q,i)=>{if(!q.f&&(!b||Math.abs(q.x-p.x)<Math.abs(b.x-p.x)))b={x:q.x,z:q.z,i}});return b||{x:r.x,z:r.z,i:0}}
function twinMove(g,dt){const r=g.r,p=g.p,t=g.t,k=Math.min(1,dt*5);if(!r.tw)r.tw=r.phase<2?[{x:r.x-6,z:r.z,h:0,pt:9,s:0},{x:r.x+6,z:r.z,h:0,pt:9,s:1}]:[{x:r.x,z:r.z,h:0,pt:9,s:0}];for(const q of r.tw){q.pt+=dt;q.z+=p.v*dt}
 if(r.phase===2){const me=r.tw[0],gh=r.act==='ghost'&&r.stun<=0;if(gh){r.shuf-=dt;if(r.shuf<=0){r.shuf=1.7;const o=[0,1,2].filter(i=>i!==r.slot);r.slot=o[Math.floor(g.R()*2)];g.ev.push('shuf')}while(r.tw.length<3)r.tw.push({x:me.x,z:me.z,h:0,pt:9,s:r.tw.length%2,f:1});const c=clamp(p.x*.5,-12,12),fr=[0,1,2].filter(i=>i!==r.slot);r.tw.forEach((q,i)=>{const sl=i?fr[i-1]:r.slot;q.x+=(c+(sl-1)*17-q.x)*Math.min(1,dt*7);q.z+=(p.z+33+Math.sin(t*2+sl*2)*2-q.z)*k;if(i)q.pt=me.pt});r.x=me.x;r.z=me.z}
  else{r.tw.length=1;me.x=r.x;me.z=r.z;me.h=r.hop||0}return}
 const L=r.line;if(L){L.t+=dt;const go=L.lock+.62,D=.95/g.heat;if(L.t<L.lock)L.x+=(clamp(p.x+p.vx*.2,-24,24)-L.x)*Math.min(1,dt*6);const a=L.t-go;
  r.tw.forEach((q,i)=>{const s=i?1:-1;if(a<D){const zz=a<0?34:mixn(34,-24,Math.pow(a/D,1.15));q.x+=(L.x+s*L.w-q.x)*Math.min(1,dt*(a<0?6:20));if(a<0)q.z+=(p.z+zz-q.z)*Math.min(1,dt*8);else q.z=p.z+zz;q.h=0}else{const b=Math.min(1,(a-D)/1);q.z=p.z+mixn(-24,33,smooth(0,1,b));q.h=Math.sin(b*Math.PI)*17;q.x+=(clamp(L.x*.5,-18,18)+s*(b<.5?L.w:8)-q.x)*k}});
  if(a>=0&&a<D){if(!L.go){L.go=1;g.ev.push('ram')}const z=r.tw[0].z-p.z,dx=Math.abs(p.x-L.x);if(Math.abs(z)<2.2&&g.mode==='play'&&dx<L.w+.6&&p.inv<=0){hurt(g,r.phase?.32:.24,14);L.hit=1}if(z<-4&&!L.past){L.past=1;if(!L.hit&&g.mode==='play'){g.rams++;if(dx<L.w+7)near(g,.4)}}}if(a>D+1){r.line=null;for(const q of r.tw)q.v=0}return}
 const w=r.act==='scissor'?15:r.act==='discs'?8.5:8.5+Math.sin(t*.7)*2.5,a=r.act==='scissor'||r.act==='discs'?0:t*1.35;
 r.tw.forEach((q,i)=>{const s=i?1:-1,o=a+(i?Math.PI:0);const tx=a?Math.sin(o)*w:s*w,tz=a?Math.cos(o)*4:0;q.x+=(clamp(r.x+tx,-34,34)-q.x)*k;q.z+=(r.z+tz-q.z)*k;for(const c of g.rocks)if(!q.h&&Math.abs(c.x-q.x)<c.r+2&&c.z<q.z+11&&c.z>q.z-2){q.v=17;q.h=.01}if(q.h>0){q.v=q.v||0;q.h+=q.v*dt;q.v-=32*dt;if(q.h<0)q.h=0}})}
function twinAct(g,t,ph,every,end){const r=g.r,p=g.p,tw=r.tw;if(!tw)return;const rel=p.v-REF,lead=s=>{const tt=Math.max(.2,(r.z-p.z)/Math.max(8,s*EASE[ph]*g.heat+rel));return[p.x+p.vx*.12,p.z+rel*tt]};
 if(r.act==='fans'){r.pose='idle';every(.5,ph?.55:.75,ph?3.4:3.1,n=>{const q=tw[n%2],[X,Z]=lead(16),a=Math.atan2(X-q.x,Z-q.z);q.pt=0;for(let i=-1;i<2;i++)shoot(g,q.x,q.z-1,Math.sin(a+i*.17)*16,Math.cos(a+i*.17)*16,.55);g.ev.push('pew')});end(3.6,.4)}
 else if(r.act==='scissor'){r.pose='scissor';if(r.n===0&&t<.1)r.gx=clamp(p.x+(g.R()<.5?-1:1)*(5+g.R()*4),-20,20);every(1,.085,ph?4.2:3.6,n=>{const u=(n%15)/14,[,Z]=lead(14);tw.forEach((q,i)=>{const s=i?1:-1,X=r.gx+s*mixn(27,4.7,u),a=Math.atan2(X-q.x,Z-q.z);shoot(g,q.x,q.z-1,Math.sin(a)*14,Math.cos(a)*14,.5)});if(n%3===0)g.ev.push('pew')});end(ph?5.1:4.5,.6)}
 else if(r.act==='discs'){r.pose=t<.6?'wind':'idle';every(.6,ph===2?1.5:2.1,ph?3.4:2.8,n=>{tw.forEach((q,i)=>{if(q.f)return;q.pt=0;const s=ph===2?(n%2?1:-1):i?1:-1;g.discs.push({x0:q.x,s,w:ph===2?15:11,t:0,T:2.7/g.heat})});g.ev.push('pew')});end(ph?5:4.6,.5)}
 else if(r.act==='line'){if(r.n===0){r.n=1;r.line={t:0,x:p.x,lock:.75,w:ph?10:8.5};g.ev.push('warn')}r.pose='line';if(!r.line&&t>1){if(ph===1&&r.n<2){r.n=2;r.line={t:0,x:p.x,lock:.65,w:10};g.ev.push('warn')}else{r.act=null;r.wait=1}}}
 else if(r.act==='ghost'){r.pose='ghost';every(1,1.05,5.6,n=>{tw.forEach((q,i)=>{q.pt=0;const[X,Z]=lead(14),a=Math.atan2(X-q.x,Z-q.z)+(i?0:0);for(let j=-1;j<2;j++)shoot(g,q.x,q.z-1,Math.sin(a+j*.26)*14,Math.cos(a+j*.26)*14,.5)});g.ev.push('pew')});end(6.2,.5)}
 else if(r.act==='dive'){if(r.n===0){r.n=1;r.ram={t:0,x:r.x,lock:.6,w:3};g.ev.push('warn')}r.pose='dive';if(!r.ram&&t>1){if(r.n<3){r.n++;r.ram={t:0,x:r.x,lock:.45,w:3};g.ev.push('warn')}else{r.act=null;r.wait=1}}}
}
function discAt(d,r,p,u=d.t/d.T){const q=(1-Math.cos(u*TAU))/2;return[d.x0+d.s*d.w*Math.sin(u*TAU),r.z-q*(r.z-p.z+8)]}
// ---- the Hauler: a wrecking ball, mines, and a full-speed charge
// a close call only counts once it has gone by. Get hit first and it is gone.
function near(g,c){if(g.p.inv<=0)g.pend.push({t:.3,c})}
function nearDone(g,dt){for(const q of g.pend)if((q.t-=dt)<=0){q.ok=1;if(g.mode==='play'){g.graze++;g.p.charge=Math.min(1,g.p.charge+q.c*LV(g,'sniff',1.5,2,1));g.ev.push(['graze',g.p.x,g.p.z+1])}}g.pend=g.pend.filter(q=>!q.ok)}
function ramMove(g,dt){const r=g.r,p=g.p,m=r.ram;m.t+=dt;if(m.t<m.lock)m.x+=(clamp(p.x+p.vx*.25,-31,31)-m.x)*Math.min(1,dt*7);const go=m.lock+(m.w?.5:[.8,.7,.62][r.phase]);
 if(m.t<go){r.x+=(m.x-r.x)*Math.min(1,dt*5);r.z=p.z+mixn(33,37,smooth(0,go,m.t));r.vx=0;return}
 if(!m.go){m.go=1;g.ev.push('ram')}const a=m.t-go,D=.8/g.heat;if(a<D){r.x=m.x;const q=mixn(37,-26,Math.pow(a/D,1.25));r.z=p.z+q;if(Math.abs(q)<5&&g.mode==='play'){const dx=Math.abs(p.x-m.x);if(dx<(m.w||4.2)&&p.inv<=0){hurt(g,r.phase?.24:.19,14);p.vx=(p.x>=m.x?1:-1)*24;m.hit=1}}if(q<-5&&!m.past){m.past=1;g.kick=Math.max(g.kick,.5);if(!m.hit&&g.mode==='play'){g.rams++;if(Math.abs(p.x-m.x)<11)near(g,.4)}}}
 else{const b=(a-D)/(m.w?.8:1.15);if(b>=1){r.ram=null;r.hop=0;g.kick=Math.max(g.kick,.45);g.ev.push(['smash',r.x,r.z]);return}r.x+=(clamp(m.x*.4,-18,18)-r.x)*Math.min(1,dt*3);r.z=p.z+mixn(-26,33,smooth(0,1,b));r.hop=Math.max(.01,Math.sin(b*Math.PI)*21)}}
function ballMove(g,dt){const r=g.r,p=g.p,t=g.t;let q=null,k=10;const s=g.slams.find(s=>!s.done&&s.own);
 if(s){const u=clamp((s.t-(s.T-.55))/.55,0,1);if(u>0){r.bx=mixn(s.fx??(s.fx=r.bx),s.x,u);r.bz=mixn(r.z,s.z,u);r.by=mixn(s.fy??(s.fy=r.by),1,u*u)+Math.sin(u*Math.PI)*7;return}q=[Math.cos(t*13)*5.5,15+r.hop,Math.sin(t*13)*5.5];k=16}
 else if(r.sweep&&r.sweep.t>0){const w=r.sweep,a=w.a;r.bx=r.x+Math.sin(a)*w.R;r.bz=r.z-Math.cos(a)*w.R;r.by=1.6;return}
 else if(r.act==='sweep'){q=[Math.cos(t*10)*6,13,Math.sin(t*10)*6];k=14}
 else if(r.ram)q=[2.5,6+r.hop,-1];else if(g.mode==='finish')q=[4,1,-3];else q=[4.5+Math.sin(t*2.1)*2.5,1+Math.abs(Math.sin(t*6))*1.1+r.hop,-4.5];
 const f=Math.min(1,dt*k);r.bx+=(r.x+q[0]-r.bx)*f;r.by+=(q[1]-r.by)*f;r.bz+=(r.z+q[2]-r.bz)*Math.min(1,dt*k*2)+0}
function hazards(g,dt){const r=g.r,p=g.p,ev=g.ev,play=g.mode==='play';
 for(const d of g.discs){d.t+=dt;[d.x,d.z]=discAt(d,r,p);const q=Math.hypot(p.x-d.x,p.z-d.z);if(play&&q<2.3&&p.inv<=0){hurt(g,r.phase?.3:.22,12)}else if(play&&q<4.8&&!d.g){d.g=1;near(g,.15)}}g.discs=g.discs.filter(d=>d.t<d.T);
 for(const m of g.mines){m.t+=dt;if(m.t<m.T)continue;if(!m.land){m.land=1;ev.push(['spark',m.x,m.z])}const d=Math.hypot(p.x-m.x,p.z-m.z);if(play&&d<1.9&&p.inv<=0){m.dead=1;hurt(g,r.phase?.18:.15,11);ev.push(['smash',m.x,m.z])}else if(d<4.6&&!m.g&&p.z>m.z-.5){m.g=1;if(play&&p.inv<=0)near(g,.12)}if(m.z<p.z-3&&!m.dead){m.dead=1;ev.push(['smash',m.x,m.z])}}
 g.mines=g.mines.filter(m=>!m.dead);
 for(const s of g.slams){s.t+=dt;const left=s.T-s.t;if(!s.done){const LK=[.75,.66,.6][r.phase];if(left>LK){s.x=clamp(p.x+p.vx*s.lead,-33,33);s.z=p.z+p.v*left+1}else if(!s.lock){s.lock=1;s.z=p.z+p.v*left+1}
   if(left<=0){s.done=1;s.dt=0;s.z=s.z;g.kick=Math.max(g.kick,.6);ev.push(['slam',s.x,s.z,4.4]);const d=Math.hypot(p.x-s.x,p.z-s.z);if(play&&d<4&&p.inv<=0)hurt(g,r.phase?.21:.17,12);else if(play&&d<8)near(g,.2);const n=[7,9,11][r.phase],to=Math.atan2(p.x-s.x,p.z-s.z);for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;if(d<16&&Math.abs(Math.atan2(Math.sin(a-to),Math.cos(a-to)))<.75)continue;shoot(g,s.x+Math.sin(a)*4,s.z+Math.cos(a)*4,Math.sin(a)*10,Math.cos(a)*10,.5)}}}else s.dt+=dt}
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
// ---- the Diver: depth charges that show their ring first, foam that eats your speed, and the torpedo itself
function diverAct(g,t,ph,every,end){const r=g.r,p=g.p,aim=Math.atan2(p.x+p.vx*.1-r.x,p.z-r.z);
 if(r.act==='charges'){const gap=[1.25,1,.8][ph],N=[3,4,6][ph];r.pose=(t+.15)%gap<gap*.55?'wind':'toss';every(.6,gap,.6+gap*(N-.5),n=>{const T=1.75-ph*.12,o=[[0],[-9.5,9.5],[0,(g.R()<.5?-1:1)*17],[-13,3]][n%4];for(const d of o){const x=clamp(p.x+p.vx*.2+d,-32,32),z=p.z+p.v*T+(g.R()*5-1),R=[5.8,6.6,7][ph];if(g.rocks.some(o=>Math.hypot(o.x-x,o.z-z)<R+o.r+4))continue;g.deep.push({x,z,t:0,T,fly:.55,fx:r.x,fz:r.z,R})}g.ev.push('pew')});end(.6+gap*N+.6,.5)}
 else if(r.act==='bubbles'){r.pose='spread';every(.45,[.21,.17,.15][ph],ph?4:3.3,n=>{for(let i=0;i<(ph>1?3:2);i++){const a=Math.PI+(aim>0?aim-Math.PI:aim+Math.PI)*.65+Math.sin(n*.36+i*TAU/(ph>1?3:2))*.95;shoot(g,r.x,r.z-2,Math.sin(a)*11.5,Math.cos(a)*11.5,.85);g.shots[g.shots.length-1].turn=(n%2?1:-1)*.1}if(n%3===0)g.ev.push('pew')});end(ph?4.7:4,.7)}
 else if(r.act==='foam'){r.pose='haul';every(.25,.1,3.6,n=>{g.foam.push({x:r.x+(g.R()*3-1.5),z:r.z-3,r:0,R:3.1+g.R()*.9,t:0,s:g.R()*9});if(n%9===5)for(let i=-1;i<2;i++)shoot(g,r.x,r.z-2,Math.sin(aim+i*.3)*13,Math.cos(aim+i*.3)*13,.7);if(ph>1&&n%13===7){const T=1.6,x=clamp(p.x+p.vx*.2,-32,32),z=p.z+p.v*T;if(!g.rocks.some(o=>Math.hypot(o.x-x,o.z-z)<11))g.deep.push({x,z,t:0,T,fly:.55,fx:r.x,fz:r.z,R:6})}if(n%4===0)g.ev.push('foam')});end(4.4,.6)}
 else if(r.act==='torpedo'){r.pose='idle';if(r.n===0){r.n=1;r.ram={t:0,x:r.x,lock:.8,w:3.7};g.ev.push('warn')}if(!r.ram&&t>1){if(ph&&r.n<(ph>1?3:2)){r.n++;r.ram={t:0,x:r.x,lock:.6,w:3.7};g.ev.push('warn')}else{r.act=null;r.wait=1}}}}
// ---- the Skipper: glass floats, a net of light with one torn hole in it, and the same net dragged along the ground
function skipAct(g,t,ph,every,end){const r=g.r,p=g.p;
 if(r.act==='floats'){r.pose=t%1<.5?'wind':'toss';every(.5,[.85,.58,.42][ph],ph?3.3:3,n=>{const s=n%2?1:-1,X=r.x+s*6.5,a=Math.atan2(p.x+p.vx*.12-X,p.z-r.z),k=[4,5,7][ph];for(let i=0;i<k;i++)shoot(g,X,r.z-1,Math.sin(a+(i-(k-1)/2)*.2)*(13+(i%2)*2.2),Math.cos(a+(i-(k-1)/2)*.2)*(13+(i%2)*2.2),.8);g.ev.push('pew')});end(3.7,1.25)}
 else if(r.act==='net'){const N=[2,3,3][ph],gap=[2.4,2.1,1.85][ph];r.pose=(t%gap)<.75?'haul':'toss';every(.15,gap,.15+gap*(N-.5),n=>{const w=[6.2,5.6,5.1][ph],gx=wayOut(g,p.x+(g.R()<.5?-1:1)*(5+g.R()*8),w-1.5,27);g.nets.push({gx,x0:gx,w,t:0,warn:.95,z:0,mv:ph?(g.R()<.5?-1:1)*(ph>1?4.4:3.4):0});g.ev.push('warn')});end(.15+gap*N+.9,.95)}
 else if(r.act==='trawl'){r.pose='haul';if(r.n===0){r.n=1;r.trawl={t:0,T:[4,4.4,4.9][ph]};g.ev.push('warn')}if(!r.trawl){r.act=null;r.wait=1}}}
function brineHaz(g,dt){const r=g.r,p=g.p,ev=g.ev,play=g.mode==='play';
 for(const d of g.deep){d.t+=dt;if(!d.land&&d.t>d.fly){d.land=1;ev.push(['spark',d.x,d.z])}if(!d.done&&d.t>=d.T){d.done=1;d.dt=0;g.kick=Math.max(g.kick,.45);ev.push(['slam',d.x,d.z,d.R]);const q=Math.hypot(p.x-d.x,p.z-d.z);if(play&&q<d.R&&p.inv<=0)hurt(g,[.19,.22,.24][r.phase],12);else if(play&&q<d.R+3.6)near(g,.2);if(r.phase)for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;if(Math.hypot(d.x+Math.sin(a)*d.R-p.x,d.z+Math.cos(a)*d.R-p.z)>5)shoot(g,d.x+Math.sin(a)*d.R,d.z+Math.cos(a)*d.R,Math.sin(a)*8,Math.cos(a)*8,.55)}}else if(d.done)d.dt+=dt}
 g.deep=g.deep.filter(d=>!d.done||d.dt<.5);
 for(const f of g.foam){f.t+=dt;f.r=f.R*smooth(0,.5,f.t);if(play&&p.inv<=0&&Math.hypot(p.x-f.x,p.z-f.z)<f.r+.3){if(g.foamed<=0)ev.push('foamed');g.foamed=.22}}
 g.foam=g.foam.filter(f=>f.z>p.z-14);
 r.netOut=Math.max(0,(r.netOut||0)-dt);
 for(const n of g.nets){n.t+=dt;const a=n.t-n.warn;n.gx=n.x0+(n.mv?Math.sin(Math.max(0,a)*2.1)*n.mv:0);if(a<0){n.z=r.z-p.z-1;continue}if(!n.go){n.go=1;r.netOut=.9;ev.push('laser')}const D=1.55/g.heat,z0=33;n.z=mixn(z0,-14,a/D);const was=n.pz===undefined?z0:n.pz;n.pz=n.z;if(!n.hit&&was>0&&n.z<=0){n.hit=1;const dx=Math.abs(p.x-n.gx);if(play){if(dx>n.w&&p.inv<=0)hurt(g,[.2,.23,.25][r.phase],13);else if(dx<=n.w)g.slips++,near(g,dx>n.w-2?.35:.15)}}if(a>D)n.dead=1}g.nets=g.nets.filter(n=>!n.dead);
 const w=r.trawl;if(w){w.t+=dt;w.on=w.t>1.1&&w.t<w.T-.3;w.W=7;if(!r.dead&&w.on&&play){const dx=Math.abs(p.x-r.x);if(dx<w.W&&p.inv<=0){hurt(g,[.17,.2,.22][r.phase],11);p.vx=(p.x>=r.x?1:-1)*24}else if(dx<w.W+4&&!w.g){w.g=1;near(g,.2)}else if(dx>w.W+7)w.g=0}if(w.t>w.T||r.dead||r.stun>0)r.trawl=null}}
function hurt(g,f,sp){const p=g.p;g.pend=[];if(g.r.kind===2)f*=1.18;f*=LV(g,'foam',.9,.84,1);if(!g.vol&&g.r.kind!==3)f*=DMG[g.r.phase];if(g.esc)f*=(g.esc.ph?2.9:2.3)*(melee9(g)?1.5:1);g.hits++;if(g.parts.plate&&!p.bare){p.bare=1;f=0;sp*=.5;g.ev.push(['plate',p.x,p.z])}p.inv=1.25;p.hurtT=0;p.fuse=Math.min(1,p.fuse+f*(.5+clamp((p.v-26)/22,0,1)*.45));p.v=Math.max(12,p.v-sp);g.kick=1;g.slowTo=.45;g.slowT=.16;g.ev.push('hit')}
function hitR(g,n=1){const r=g.r;if(g.tut){g.tuth=(g.tuth||0)+1;r.hurtT=0;g.kick=.6;g.ev.push(['hitR',r.x,r.z]);return}if(r.kind===3){if(!g.hook){g.hook={t:0,pull:0};g.kick=.4;g.hooks=(g.hooks||0)+1;g.ev.push('hook')}return}r.hp-=n;r.hurtT=0;g.kick=.8;g.slowTo=.25;g.slowT=.22;{const q=foeI(g,r.hitI);g.ev.push(['hitR',q.x,q.z])}if(g.parts.disc&&g.mode==='play'){g.slowTo=.5;g.slowT=.12}
 if(g.parts.chain&&r.hp>0){r.stun=n<1?.7:1.5;r.act=null;r.wait=.4;r.line=null;g.discs=[];r.sweep=null;g.slams=[];g.lasers=[];g.deep=[];g.nets=[];r.trawl=null;r.netOut=0;g.ev.push(['yank',r.x,r.z])}
 if(r.hp<=0){g.p.bare=0;g.shots.forEach(b=>g.ev.push(['spark',b.x,b.z]));g.shots=[];g.lasers=[];g.mines=[];g.slams=[];g.discs=[];g.deep=[];g.nets=[];g.foam=[];r.trawl=null;r.netOut=0;r.line=null;r.sweep=null;if(r.ram){r.ram=null;r.hop=0}r.phase++;
  if(r.phase>2&&g.vol){r.phase=2;r.dead=.001;g.mode='won';g.wonT=g.t;g.worms=[];r.act=null;g.slowTo=.3;g.slowT=1;g.kick=1;g.ev.push('boomR');return}
  if(r.phase>2){r.phase=2;g.mode='finish';g.fin={st:'pick',t:0,k:null,a:0};g.worms=[];r.act=null;r.stun=99;r.pose='stun';g.p.fuse=Math.min(g.p.fuse,.6);g.p.low=false;g.p.on=false;g.slowTo=.3;g.slowT=99;g.kick=1;g.ev.push('stagger');return}
  if(r.kind===2&&r.phase===2){const q=r.tw[1-r.hitI]||r;g.ev.push(['twin',r.tw[r.hitI].x,r.tw[r.hitI].z]);r.x=q.x;r.slot=1;r.shuf=1;r.tw=[{x:r.x,z:r.z,h:0,pt:9,s:r.hitI?0:1}];r.hitI=0}r.hp=4;r.stun=2.6;r.act=null;r.wait=.5;g.slowTo=.25;g.slowT=.9;g.kick=1;g.ev.push('phase')}}
function attack(g,dt){if(g.tail||g.esc&&!escOn(g))return;const r=g.r,p=g.p;
 if(!r.act){r.pose='idle';r.wait-=dt;if(r.wait<=0){const L=g.esc?RACT[r.phase]:PHASES[r.kind][r.phase];r.act=L[r.k++%L.length];if((r.act==='trawl'||r.act==='torpedo')&&rocky(g,p.x,13,100)&&r.held!==r.k){L.length>1&&(r.act=L[r.k%L.length]);r.held=r.k+1}r.at=0;r.n=0}return}
 const t=r.at,ph=r.phase,every=(from,gap,to,fn)=>{while(r.n<Math.floor((Math.min(t,to)-from)/gap)+1&&t>=from){fn(r.n);r.n++}},end=(T,w)=>{if(t>T){r.act=null;r.wait=w*(g.vol||r.kind===3?1:BREAK9[ph])}};
 const rel=p.v-REF,tt=Math.max(.2,(r.z-p.z)/Math.max(8,15*EASE[ph]*g.heat+rel)),aim=Math.atan2(p.x+p.vx*.12-r.x,p.z+rel*tt-r.z);
 if(r.kind===1){haulerAct(g,t,ph,every,end);return}if(r.kind===2){twinAct(g,t,ph,every,end);return}if(r.kind===3){truckAct(g,t,ph,every,end);return}if(r.kind===4){diverAct(g,t,ph,every,end);return}if(r.kind===5){skipAct(g,t,ph,every,end);return}
 if(r.act==='fan'){r.pose=t<.55?'windup':'thrust';every(.55,[.85,.62,.5][ph],ph?2.72:2.3,n=>{const k=ph>1?8+n%2:ph?5+n%2:4+n%2,v=ph>1&&n%2?18.5:15;for(let i=0;i<k;i++){const a=aim+(i-(k-1)/2)*[.26,.2,.19][ph];shoot(g,r.x,r.z-2,Math.sin(a)*v,Math.cos(a)*v)}g.ev.push('pew')});end(3.1,.7)}
 else if(r.act==='ring'){r.pose=t<.9?'gather':'spread';if(r.n===0&&t<.1)r.gx=wayOut(g,p.x+(g.R()<.5?-1:1)*(4+g.R()*4),3,27);
  // every circle leaves one wide opening, and the lane to it is lit on the sand before it fires
  every(.9,[1.25,1.1,.95][ph],.9+[3.1,3.4,3.9][ph],n=>{const k=[20,24,28][ph],s=11.5*EASE[ph]*g.heat,tr=(r.z-p.z)/Math.max(6,s+rel),ga=Math.atan2(r.gx-r.x,p.z+rel*tr-r.z);for(let i=0;i<k;i++){const a=(i+n*.5)/k*TAU;if(Math.abs(Math.atan2(Math.sin(a-ga),Math.cos(a-ga)))<[.32,.27,.23][ph])continue;shoot(g,r.x,r.z,Math.sin(a)*11.5,Math.cos(a)*11.5)}g.ev.push('pew');r.gx=wayOut(g,r.gx+(ph?(g.R()<.5?-1:1)*(ph*3+g.R()*3):(g.R()*2-1)*5),3,27)});end([4.4,4.7,5.2][ph],1)}
 else if(r.act==='wall'){r.pose=t<.7?'raise':'slam';every(.7,[1.3,1.2,.95][ph],.7+[1.95,3,3.6][ph],n=>{const w=[5.5,4.2,3.9][ph],gapx=wayOut(g,p.x+(g.R()<.5?-1:1)*(3+g.R()*[8,9,7][ph]),w);for(let x=-35;x<=35;x+=2.2)if(Math.abs(x-gapx)>w)shoot(g,x,r.z-2,0,-12.5,.7);g.ev.push('pew')});end([3.3,4.4,4.8][ph],1)}
 else if(r.act==='spiral'){r.pose='twirl';every(.6,.1,4.2,n=>{for(let i=0;i<(ph>1?3:2);i++){const a=(ph>1&&n>21?42-n:n)*.27+i*TAU/(ph>1?3:2);shoot(g,r.x,r.z,Math.sin(a)*12,Math.cos(a)*12,.55)}if(n%4==0)g.ev.push('pew')});end(4.7,1)}
 else if(r.act==='flower'){r.pose=t<.6?'gather':'spread';every(.6,.5,.6+.5*5.5,n=>{const k=12;for(let i=0;i<k;i++){const a=(i+(n%2)*.5)/k*TAU;shoot(g,r.x,r.z,Math.sin(a)*13,Math.cos(a)*13,.55);g.shots[g.shots.length-1].turn=n%2?.22:-.22}g.ev.push('pew')});end(4.2,1)}
 else if(r.act==='laser'){r.pose=t%1.5<.95?'aim':'thrust';every(.1,[1.5,1.4,.95][ph],3.2,n=>{const o=n%2?4.4:0,K=ph>1?2:1;for(let i=-K;i<=K;i++)g.lasers.push({x:clamp(p.x+i*9.6+o,-35,35),t:0,warn:ph>1?.9:1});g.ev.push('warn')});end(4.6,.7)}
 else if(r.act==='worm'){r.pose=t<1.2?'raise':'slam';every(.2,1.7,ph>1?2:.3,n=>{g.worms.push({x:clamp(p.x+(g.R()*2-1)*9+13*(g.R()<.5?1:-1),-30,30),z:p.z+REF*3.1,t:0,up:-30});g.ev.push('warn')});end(3.6,.6)}
}
// a cautious autopilot, used for the title screen and for testing the difficulty
function bot(g){if(g.tail)return tailBot(g);const p=g.p,out={x:0,y:0,boost:false};let best=1e9;
 for(const bo of[0,1])for(let i=-4;i<=4;i++){const sx=i/4;let c=Math.abs(sx-p.sx)*.25+Math.max(0,Math.abs(p.x+sx*9)-31)*2+Math.abs(p.x+sx*8-foeAt(g).x)*(g.r.kind===3?(g.hook?.5:.2):p.charge>.8?.09:.025);const v1=p.v+(bo?14:-SINK[g.r.phase])*.5;c+=Math.max(0,28.5-v1)*2.2+Math.max(0,v1-33)*.22;
  for(const T of[.12,.25,.4,.58,.8]){const x=p.x+p.vx*.1+sx*17*Math.max(0,T-.08),z=p.z+(p.v+(bo?14:-SINK[g.r.phase])*T*.5)*T;
   for(const b of g.shots){const d=Math.hypot(b.x+b.vx*T-x,b.z+(REF+b.vz)*T-z);if(d<2.1)c+=(2.1-d)*(7/(.4+T))}
   for(const o of g.rocks){const d=Math.hypot(o.x-x,o.z-z)-o.r;if(d<2)c+=(2-d)*12}
   for(const l of g.lasers)if(l.t+T>l.warn-.1&&l.t+T<l.warn+.55&&Math.abs(x-l.x)<2.1)c+=9;
   for(const w of g.worms)if(w.t+T>1.6)for(const f of[-1,1]){const d=Math.hypot(w.x+f*13-x,w.z-z);if(d<6)c+=(6-d)*6}
   for(const m of g.mines){const d=Math.hypot(m.x-x,m.z-z);if(d<3.4)c+=(3.4-d)*9}
   for(const s of g.slams)if(!s.done&&s.T-s.t<.75){const d=Math.hypot(s.x-x,s.z-z);if(Math.abs(s.T-s.t-T)<.22&&d<5.5)c+=(5.5-d)*6}
   for(const d of g.discs){const u=(d.t+T)/d.T;if(u<1){const[X,Z]=discAt(d,g.r,p,u),e=Math.hypot(X-x,Z-z);if(e<3.6)c+=(3.6-e)*7}}const ln=g.r.line;if(ln&&ln.t>ln.lock-.05&&ln.t<ln.lock+1.5&&Math.abs(x-ln.x)<ln.w+2)c+=(ln.w+2-Math.abs(x-ln.x))*3;
   const bk=g.r.bk;if(bk&&!bk.done&&Math.abs(x-bk.x)<9)c+=(9-Math.abs(x-bk.x))*3;const rm=g.r.ram;if(rm&&rm.t>rm.lock-.05&&rm.t<rm.lock+1.1&&Math.abs(x-rm.x)<6.5)c+=(6.5-Math.abs(x-rm.x))*4;
   for(const d of g.deep)if(!d.done&&d.t+T>d.T-.16&&d.t+T<d.T+.16){const q=Math.hypot(d.x-x,d.z-z);if(q<d.R+1.6)c+=(d.R+1.6-q)*5}
   for(const f of g.foam){const q=Math.hypot(f.x-x,f.z-z);if(q<f.R+.8)c+=(f.R+.8-q)*1.6}
   for(const n of g.nets){const a=n.t-n.warn+T,D=1.55/g.heat;if(a<D*.72+.1){const gx=n.x0+(n.mv?Math.sin(Math.max(0,Math.min(a,D*.7))*2.1)*n.mv:0),e=Math.abs(x-gx)-n.w+1.8;if(e>0)c+=e*(a>D*.4?3:1.1)}}
   if(g.r.trawl&&g.r.trawl.t<g.r.trawl.T-.3){const e=9.6-Math.abs(x-g.r.x);if(e>0)c+=e*3.4+(Math.abs(x)>31?4:0)}
   if(g.r.sweep&&Math.abs(x-g.r.x)<19)c+=(19-Math.abs(x-g.r.x))*1.2}
  if(c<best){best=c;out.x=sx;out.boost=!!bo}}
 return out}
// follows the truck and keeps out of the lights, for testing how hard the drive is
function tailBot(g){const p=g.p;let best=1e9,o={x:0,y:0,boost:p.v<29};for(let i=-4;i<=4;i++){let c=Math.max(0,Math.abs(p.x+i*2.2-g.r.x)-8)*.6+Math.abs(i/4-p.sx)*.2;for(const T of[.15,.35,.6,.9]){const x=p.x+i/4*18*T;for(const l of g.lamps){const n=lampsAt(g,g.lampT+T)[g.lamps.indexOf(l)]||l,k=1-Math.exp(-T*3.2),lx=l.x+(n.x-l.x)*k,d=Math.hypot(x-lx,(p.z-l.z)*.85);if(d<l.r+2)c+=(l.r+2-d)*3}for(const q of g.rocks){const d=Math.hypot(q.x-x,q.z-p.z-p.v*T)-q.r;if(d<2)c+=(2-d)*9}if(g.scan)c+=Math.max(0,Math.abs(x-g.scan.gx)-3)*1.2}if(c<best){best=c;o.x=i/4}}return o}
if(typeof module!=='undefined')module.exports={PHASES,foeAt,clamp,hitR,chooseKill,newGame,step,bot,LINE,REF};
