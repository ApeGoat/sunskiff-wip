'use strict';
// Mission two. First you watch a recording of somebody winning, then you follow the truck that was waiting for them.
// ---- the recording. EXTRA is how long their copy runs on after everybody else's goes to static.
const EXTRA=7,KEY9=[1.7,3.5,5.5];
function recordTape(){let g,fr;for(let go=0;go<12;go++){g=newGame(4242+go,2,1,0);castVol(g,TAPE.who,TAPE.look);g.va.lucky=true;g.va.doom=999;g.r.hp=3;fr=[];let won=0;
  for(let n=0;n<60*40;n++){g.p.fuse=0;if(g.mode==='play'&&g.t>7&&g.r.hp>.3)g.r.hp=.3;step(g,volInp(g),1/60);if(n%2===0)fr.push({...structuredClone({...g,R:0,ev:[]}),ev:g.ev.splice(0)});else if(g.ev.length>40)g.ev.length=40;if(g.mode==='won'&&g.p.v===0&&(won+=1/60)>2.2)break;if(g.mode==='lost')break}
  if(g.mode==='won'&&won>2)break}
 // keep the last few seconds of the fight and the whole win
 const w=fr.findIndex(f=>f.mode==='won');fr=fr.slice(Math.max(0,w-120));const last=fr[fr.length-1];
 for(let i=1;i<=EXTRA*30;i++){const f=structuredClone(last),u=i/30;f.t=last.t+u;f.va={...f.va,cheer:Math.max(0,1-Math.max(0,u-1.9)*2.2),empty:u>4.5};f.tu=u;f.ev=[];f.r.gone=1;f.shots=[];f.rocks=f.rocks.filter(o=>Math.abs(o.x-f.p.x)>14||Math.abs(o.z-f.p.z)>30);fr.push(f)}
 return{fr,cut:fr.length-EXTRA*30}}
// the same truck, from the front: two lights, and the bottle cap everybody on this planet knows
function buildFront(g){const o=[],u=g.tu,p=g.p,k=smooth(0,3.1,u),x=p.x+mixn(-46,2.5,k),z=p.z-mixn(80,15,k),y=ground(x,z)+Math.sin(u*19)*.07*(1-k),S=1.2,W=(a,b,c)=>[x+a*S,y+b*S,z+c*S],c=(a,b,r1,r2,f,q=0)=>o.push({t:'c',a:W(...a),b:W(...b),r1:r1*S,r2:r2*S,f,z:q}),d=(a,r,f,q=0)=>o.push({t:'d',a:W(...a),r:r*S,f,z:q}),bx=(P,f,e,q=0)=>o.push({t:'p',pts:P.map(a=>W(...a)),f,e,z:q});
 c([0,6.6,-9],[0,6.6,-2.4],3.9,3.9,'s',3);bx([[-3.1,1.2,.2],[3.1,1.2,.2],[2.9,6.4,0],[-2.9,6.4,0]],'m','l',.6);bx([[-2.5,4.1,.3],[2.5,4.1,.3],[2.3,6,.2],[-2.3,6,.2]],'k','l',.4);for(let i=0;i<4;i++)c([-1.5,1.9+i*.45,.4],[1.5,1.9+i*.45,.4],.1,.1,'k',.2);
 for(const s of[-1,1]){d([s*2.4,2.3,.5],.75,'k',.1);d([s*2.4,2.3,.6],.58,'w',0);c([s*2.7,.9,-.4],[s*2.7,.9,.1],.9,.9,'k',.8);c([s*3.3,3,-1],[s*3.4,10.4,-1],.25,.3,'s',1)}
 // the cap
 d([0,8.6,-1.2],2.15,'k',.3);d([0,8.6,-1.1],1.95,'r',.2);for(let i=0;i<12;i++){const a=i/12*TAU;d([Math.cos(a)*1.95,8.6+Math.sin(a)*1.95,-1.05],.34,'r',.15)}c([-.75,8.3,-1],[.75,8.3,-1],.16,.16,'k',0);c([-.75,8.95,-1],[.75,8.95,-1],.16,.16,'k',0);
 const men=[];if(u>3.2){const out=smooth(3.3,4.4,u),back=smooth(4.7,6.6,u),q=out-back*.93;for(const s of[0,1]){const bz=z+2+(p.z-1.6-z-2)*q+(back>0||out>.98?(s?1.5:-1.5):s*1.6),X=x+2.5+(p.x-1.3-x-2.5)*q+(s?.5:-.2),Y=ground(X,bz),st=Math.sin(u*11+s*3)*(out<1||back>0&&back<1?.5:0),A=(a,b,e)=>[X+a,Y+b,bz+e],cc9=(a,b,r1,r2,f,m=0)=>o.push({t:'c',a:A(...a),b:A(...b),r1,r2,f,z:m});
   cc9([-.25,.2,st],[-.18,1.9,0],.2,.28,'k');cc9([.25,.2,-st],[.18,1.9,0],.2,.28,'k');cc9([0,1.7,0],[0,3.5,0],.62,.5,'s',-.1);cc9([0,1.8,.45],[0,3.3,.4],.07,.07,'l',-.4);cc9([0,4.15,0],[0,4.3,0],.36,.36,'m',-.2);cc9([-.42,4.45,.05],[.42,4.45,.05],.16,.16,'k',-.3);cc9([0,4.6,0],[0,4.85,0],.34,.3,'k',-.3);
   const hy=u>4.5?2.45:1.7,hz=u>4.5?(s?-.9:.9):0;cc9([-.5,3.3,0],[-.35,hy,hz],.2,.14,'s',-.2);cc9([.5,3.3,0],[.35,hy,hz],.2,.14,'s',-.2);men.push(A(0,2.5,0))}
  // what they carry
  if(u>4.5){const[a,b]=men,m=t=>V3.mix(a,b,t),dn=q=>[q[0]+.75,q[1]+q[3],q[2]],P=(t,h)=>{const q=m(t);return[q[0]+.7,q[1]+h,q[2]]};o.push({t:'c',a:P(.12,-.1),b:P(.5,-.35),r1:.42,r2:.44,f:'a',z:-.6},{t:'c',a:P(.5,-.35),b:P(.95,-.2),r1:.3,r2:.2,f:'s',z:-.6},{t:'d',a:P(-.1,.02),r:.4,f:'m',z:-.7},{t:'c',a:P(.25,-.2),b:P(.36,-1.75),r1:.15,r2:.12,f:'a',z:-.7})}}
 o.S=S;return{list:o,lights:[W(-2.4,2.3,.7),W(2.4,2.3,.7)],u}}
// ---- the drive. No shooting. Stay on its tracks, stay out of its lights.
const TAIL=54;
function lampsAt(g,t){const r=g.r,p=g.p,k=g.prog,L=[{x:r.x+Math.sin(t*.95)*15,z:p.z+3+Math.sin(t*.53)*7,r:5}];if(k>.3&&!g.scan)L.push({x:r.x+Math.sin(t*.71+2.4)*20,z:p.z+4+Math.cos(t*.6)*9,r:5.4});return L}
function startTail(g){Object.assign(g,{tail:1,prog:0,seen:0,scan:null,nextScan:14,lampT:0,far:0,lamps:[]});g.lamps=lampsAt(g,0).map(l=>({...l,z:g.p.z+22}));return g}
function tailMove(g,dt){const r=g.r,p=g.p;if(g.mode!=='play')return;g.lampT+=dt;r.x+=(clamp(Math.sin(g.t*.31)*19+Math.sin(g.t*.83+1)*7,-25,25)-r.x)*Math.min(1,dt*1.1);
 const on=Math.abs(p.x-r.x)<12;g.far=on?0:g.far+dt;if(on)g.prog=Math.min(1,g.prog+dt/TAIL);const f=g.prog*3,ph=Math.min(2,Math.floor(f));if(ph>r.phase)g.ev.push('warn');r.phase=ph;r.hp=Math.max(.05,4*(1-(f-ph)));
 // now and then they stop trusting the dark and sweep everything. There is always one gap.
 const s=g.scan;if(s){s.t+=dt;s.z=p.z+mixn(38,-9,clamp((s.t-1.2)/2.3,0,1));if(s.t>3.6)g.scan=null}else if(g.prog>.45&&g.t>g.nextScan){g.nextScan=g.t+8.5;g.scan={t:0,z:p.z+38,gx:clamp(p.x+(g.R()<.5?-1:1)*(4+g.R()*8),-24,24)};g.ev.push('warn')}
 const T=lampsAt(g,g.lampT);g.lamps=T.map((l,i)=>{const q=g.lamps[i];if(!q)return{...l,z:p.z+26};const e=1-Math.exp(-dt*3.2);return{r:l.r,x:q.x+(l.x-q.x)*e,z:q.z+p.v*dt+(l.z-q.z-p.v*dt)*e}});
 const lit=g.lamps.some(l=>Math.hypot(p.x-l.x,(p.z-l.z)*.85)<l.r)||!!(s&&s.t>1.2&&Math.abs(s.z-p.z)<1.7&&Math.abs(p.x-s.gx)>5.6);
 if(lit&&!g.lit)g.ev.push('spot');g.lit=lit;g.seen=clamp(g.seen+(lit?dt*(p.on?.88:.6)+(s&&s.t>1.2&&Math.abs(s.z-p.z)<1.7?dt*1.7:0):-dt*.12),0,1);
 if(g.seen>=1){g.mode='lost';g.caught9=1;p.dead=0;g.goneT=g.t;g.ev.push('caught')}else if(g.prog>=1){g.mode='won';g.wonT=g.t;g.ev.push('door')}}
