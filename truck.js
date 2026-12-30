'use strict';
// The Brine truck, seen from behind. A tank like a bottle on its side, and one crate that is not on any list.
function buildTruck(g){const r=g.r,o=[],t=g.t,bump=Math.sin(t*9)*.09+Math.sin(t*14.3)*.05,y0=ground(r.x,r.z)+bump,tl=clamp(-r.vx*.012,-.16,.16),bk=r.bk,hot=bk&&!bk.done&&bk.t>.05,pull=g.hook?Math.sin(t*38)*.07:0;
 const S=1.42,W=(x,y,z)=>[r.x+(x+tl*y)*S,y0+(y-tl*x*.6)*S,r.z+z*S],c=(a,b,r1,r2,f,z=0)=>o.push({t:'c',a:W(...a),b:W(...b),r1:r1*S,r2:r2*S,f,z}),d=(a,R,f,z=0)=>o.push({t:'d',a:W(...a),r:R*S,f,z}),p=(P,f,e,z=0)=>o.push({t:'p',pts:P.map(q=>W(...q)),f,e,z}),box=(x0,x1,y,y1,z,f,e,k)=>p([[x0,y,z],[x1,y,z],[x1,y1,z],[x0,y1,z]],f,e,k);
 // cab and stacks, far ahead
 c([-2.7,8.3,11],[2.7,8.3,11],1.1,1.1,'s',2);for(const s of[-1,1]){c([s*3.6,4,10],[s*3.8,11.2,10],.32,.38,'s',2);d([s*3.8,11.6,10],.42+Math.sin(t*17+s)*.1,Math.sin(t*23+s*2)>0?'a':'k',1.9)}
 // the tank
 c([0,6.4,10],[0,6.4,1.6],2.2,4.1,'s',1.5);d([0,6.4,1.2],4.1,'l',1.2);d([0,6.4,1.1],3.5,'k',1.1);d([0,6.4,1],3.25,'a',1);for(let i=0;i<8;i++){const a=i*.785+.39;d([Math.cos(a)*3.7,6.4+Math.sin(a)*3.7,1],.2,'l',.9)}
 // chassis, wheels, flaps
 box(-4.7,4.7,1.7,2.7,.2,'m','l',.6);for(const s of[-1,1]){for(const x of[2.7,3.8]){c([s*x,.95,.6],[s*x,1.6,.6],.62,.62,'k',.4);c([s*x-.3,1.25,-.1],[s*x+.3,1.25,-.1],.1,.1,'s',.2)}d([s*4.35,2.2,-.1],.42,hot?(t%.12<.07?'w':'a'):'a',-.3);box(s*2.1,s*4.5,.2,1,.9,'k','s',.5);d([s*4.6,9.6,1],.22,Math.sin(t*5+s)>0?'a':'s',0)}
 // the crate: three straps, one per phase
 // cut loose, it drops, slides a little and stops, while the truck drives on
 const w=g.wonT?g.t-g.wonT:0;if(w&&r.cz===undefined){r.cz=r.z;r.cx=r.x;r.cs=g.p.x>r.x?-1:1}
 const go=w?r.z-r.cz:0,sl=17*(1-Math.exp(-go/17)),cy=w?Math.max(-2.6,-go*go*.03)+Math.abs(Math.sin(go*.16))*Math.max(0,1-go/40)*1.5:0,sp=w?Math.min(1,go/36)*.5*r.cs:0,K=(x,y,z)=>w?[x*Math.cos(sp)-(y-4.9)*Math.sin(sp)+(r.cx-r.x)/S+r.cs*sl*.42,(y-4.9)*Math.cos(sp)+x*Math.sin(sp)+4.9+cy,z+(sl-go)/S]:[x+pull,y,z],q=(x,y)=>K(x,y,-1.6);
 if(!g.tail)p([q(-2.5,2.8),q(2.5,2.8),q(2.5,7),q(-2.5,7)],'m','l',-1);if(!g.tail)for(const y of[3.85,4.9,5.95])c(q(-2.4,y),q(2.4,y),.06,.06,'k',-1.2);if(!g.tail){c(q(-2.3,3),q(2.3,6.8),.17,.17,'l',-1.3);c(q(-2.3,6.8),q(2.3,3),.17,.17,'l',-1.35)}else{box(-2.3,2.3,2.8,7.2,-.2,'k','l',.2);c([0,2.9,-.4],[0,7.1,-.4],.08,.08,'l',.1);d([.5,4.9,-.5],.2,'a',0)}
 if(!w&&!g.tail)for(let i=0;i<3;i++){const y=3.4+i*1.5,on=i>=r.phase;if(on){const f=i===r.phase&&g.hook?Math.sin(t*46)*.1:0;c([-2.8,y+f,-1.9],[2.8,y-f,-1.9],.2,.2,i===r.phase&&g.hook&&t%.2<.1?'w':'a',-1.6)}else for(const s of[-1,1])c([s*2.8,y,-1.8],[s*(3.4+Math.sin(t*7+i+s)*.5),y-1.3,-2.6],.15,.1,'a',-1.6)}
 return{list:o,tips:[W(-4.3,2.2,0),W(4.3,2.2,0),W(0,9,1),W(0,4.9,-2)],W:v=>W(...v),hook:W(pull,4.9,-1.9)}}
// its file photo: a bottle that looks back
function bustTruck(g,P){crv(g,'M-9 -36L9 -36L9 -22C9 -14 21 -10 21 4L21 40L-21 40L-21 4C-21 -10 -9 -14 -9 -22Z',P.m);crv(g,'M-9 -36L-3 -36L-3 40L-21 40L-21 4C-21 -10 -9 -14 -9 -22Z',P.s);g.fillStyle=P.a;g.fillRect(-11,-39,22,7);g.fillRect(-21,8,42,19);g.fillStyle=P.k;g.fillRect(-21,6,42,3);g.fillRect(-21,27,42,3);g.beginPath();g.ellipse(0,17.5,11,6.5,0,0,7);g.fill();g.fillStyle=P.l;g.beginPath();g.arc(2,17.5,3.6,0,7);g.fill()}
