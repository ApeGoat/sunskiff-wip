'use strict';
// Full bodies: joints live in 3D, limbs are solved from hands and feet, everything moves through springs so poses overlap.
const V3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],len:a=>Math.hypot(a[0],a[1],a[2]),mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
function ik(a,b,l1,l2,pole){let d=V3.sub(b,a),L=V3.len(d)||.001;const m=(l1+l2)*.995;if(L>m){d=V3.mul(d,m/L);b=V3.add(a,d);L=m}const n=V3.mul(d,1/L),c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),q=pole[0]*n[0]+pole[1]*n[1]+pole[2]*n[2];let p=V3.sub(pole,V3.mul(n,q));const pl=V3.len(p)||1;p=V3.mul(p,1/pl);return[V3.add(a,V3.add(V3.mul(n,l1*c),V3.mul(p,l1*Math.sqrt(1-c*c)))),b]}
class Body{constructor(o){this.o=o;this.j={};this.v={};this.cloth=null}
 // spring a named joint towards a target in body space
 to(n,t,k,d,dt){let p=this.j[n],v=this.v[n];if(!p){this.j[n]=t.slice();this.v[n]=[0,0,0];return}for(let i=0;i<3;i++){v[i]+=((t[i]-p[i])*k-v[i]*d)*dt;p[i]+=v[i]*dt}}}
const you3=new Body(),riv3=new Body();
// ---- you. Body space: x right, y up, z forward; standing sideways, chest to the right.
// switched off and hung on a hook by the back
function poseWall(B,g,dt){const J={hip:[0,1.42,0],ch:[.02,2.42,0],hd:[.12,3.1,0],hf:[.2,1.62,1.0],hb:[.2,1.62,-1.0],ff:[.05,-.3,.42],fb:[.05,-.3,-.42],roll:[0,0,Math.PI/2]};for(const k in J){B.j[k]=J[k];B.v[k]=[0,0,0]}B.spin=0}
function poseHung(B,g,dt){if(g.wall)return poseWall(B,g,dt);const n=Math.max(1,Math.ceil(dt/.012)),t=g.t,w=Math.sin(t*.9)*.03,J={hip:[.02+w,1.25,0],ch:[.06,2.25,0],hd:[.4,2.72,.06],hf:[.2+w,.86,.46],hb:[.18+w,.8,-.48],ff:[.1+w*2,-.52,.22],fb:[.02+w*2,-.6,-.22],roll:[0,0,g.turn||1.2]};for(let i=0;i<n;i++)for(const k in J)B.to(k,J[k],k==='roll'?26:90,k==='roll'?3.4:9,dt/n);B.spin=0}
function poseYou(B,g,dt){if(g.hung){poseHung(B,g,dt);return}const p=g.p,t=g.t,n=Math.max(1,Math.ceil(dt/.012));const lean=clamp(p.vx/19,-1,1),brake=clamp(-p.sy,0,1)*(p.v>10?1:.3),tuck=clamp(p.boost,0,1),th=p.throwT,hu=Math.exp(-p.hurtT*3.2),R=p.reach,rs=p.reachSide;
 const wind=th<.17?1:0,whip=th>=.17&&th<.5?1-(th-.17)/.33:0,carve=Math.abs(lean),ca=smooth(.45,.95,carve),rdy=p.charge>=1&&th>.6?1:0,bob=Math.sin(t*7)*.05,dead=p.dead>0,cheer=g.mode==='won'&&!p.leap;
 const cr=.35+.4*ca+.75*tuck+.35*brake+.25*wind-.15*whip+hu*.4;
 const hip=[-.12+lean*.15,1.72-cr*.75+bob,-.1-brake*.55+tuck*.1-hu*.3],ch=[hip[0]+.16+lean*.5+(rs*R*.35)-hu*.2*Math.sign(lean||1),hip[1]+1.02-tuck*.38-ca*.12,hip[2]+.1+tuck*.62-brake*.35-hu*.75+whip*.7-wind*.35],hd=[ch[0]+.06+lean*.12,ch[1]+.72-tuck*.12-hu*.1,ch[2]+.2+tuck*.22-hu*.4];
 let hf=[.35+lean*.3,1.75+Math.sin(t*3)*.16,1.45],hb=[-.1+lean*.3,1.95+Math.sin(t*3+2)*.18,-1.35];
 const mix=(a,b,k)=>V3.mix(a,b,clamp(k,0,1));
 if(ca>0){const s=Math.sign(lean);const low=[s*1.75,.0,-.35],high=[-s*1.5,3.0,.55];if(s>0){hf=mix(hf,high,ca);hb=mix(hb,low,ca)}else{hf=mix(hf,low,ca);hb=mix(hb,high,ca)}}
 hf=mix(hf,[.4,1.35,1.5],tuck);hb=mix(hb,[.05,1.7,-1.65],tuck);hf=mix(hf,[.7,2.75,1.35],brake);hb=mix(hb,[-.8,2.75,-.6],brake);
 if(rdy)hb=mix(hb,[-.45,2.95+Math.sin(t*22)*.06,-1.0],.85);if(wind)hb=[-.6,3.0,-1.75];if(whip)hb=[.3,1.9,2.2];
 if(cheer){hb=[-.5,3.15+Math.sin(t*9)*.15,-.5];hf=[.5,3.1+Math.cos(t*8)*.15,.8]}if(p.leap&&!whip){hf=[.7,2.4,1.5]}if(R>0){const h=[rs*2.1,1.9,.1-1.3*(1-R)];if(rs>0)hf=mix(hf,h,R*1.6);else hb=mix(hb,h,R*1.6)}
 if(hu>.08){hf=mix(hf,[1.3*Math.sin(t*31),2.9,1.1],hu*1.3);hb=mix(hb,[-1.4*Math.cos(t*27),2.7,-.9],hu*1.3)}
 const ff=[.02,.16+(tuck?0:0),.78],fb=[-.02,.16,-.8-brake*.12];
 for(let i=0;i<n;i++){const h=dt/n;B.to('hip',hip,260,22,h);B.to('ch',ch,190,17,h);B.to('hd',hd,150,14,h);B.to('hf',hf,170,15,h);B.to('hb',hb,whip?620:170,whip?30:15,h);B.to('ff',ff,400,34,h);B.to('fb',fb,400,34,h);B.to('roll',[lean*.62+R*rs*.2,brake*.42-tuck*.08,lean*.75+brake*.95*(lean<0?-1:1)*.55],120,14,h)}
 B.spin=dead?p.dead:0}
function limbs3(out,a,b,c,r1,r2,r3,f1,f2){out.push({t:'c',a,b,r1,r2,f:f1},{t:'c',a:b,b:c,r1:r2,r2:r3,f:f2})}
function buildYou(B,g){const p=g.p,j=B.j,o=[],S=1.6,[roll,pitch,yaw]=j.roll;const cr=Math.cos(roll),sr=Math.sin(roll),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),y0=g.hung?2.55:ground(p.x,p.z)+.45+(p.hop||0),k=B.spin,fly=k>0?k*9-k*k*4.5:0;
 const W=(v,board)=>{let[x,y,z]=v;if(g.hung&&board)return[3.05+x*S*1.05,4.75+z*S,2.75-y*S];if(k>0&&!board){const q=k*7,c=Math.cos(q),s=Math.sin(q),yy=y-1.6;y=yy*c-z*s+1.6+fly;z=yy*s+z*c}
  const z1=z*cp-y*sp*.6,y1=y*cp+z*sp;const x2=x*cr+y1*sr,y2=y1*cr-x*sr;const x3=x2*cy+z1*sy,z3=z1*cy-x2*sy;if(g.wall)return[x3*S*.86,2.66+y2*S*.94,3.46+z3*S*.62];return[p.x+x3*S,y0+Math.max(-.35,y2)*S,p.z+z3*S]};
 B.W=W;const q={};for(const n of['hip','ch','hd','hf','hb','ff','fb'])q[n]=j[n];
 // board: long, thin, turned-up nose, blue engine at the tail
 const bd=[[0,.55,2.4],[.42,.14,1.5],[.52,.06,.2],[.46,.08,-1.35],[.24,.18,-1.8],[-.24,.18,-1.8],[-.46,.08,-1.35],[-.52,.06,.2],[-.42,.14,1.5]].map(v=>W(v,1));o.push({t:'p',pts:bd,f:'m',e:'l',z:.6});
 o.push({t:'c',a:W([0,-.06,1.1],1),b:W([0,-.06,-1.5],1),r1:.1,r2:.2,f:'s',z:.8});o.push({t:'d',a:W([0,.06,-1.85],1),r:.3+p.boost*.28,f:'a',core:.13+p.boost*.2,z:.3});
 const pol=[1,.25,.5];const shF=V3.add(q.ch,[.12,.12,.32]),shB=V3.add(q.ch,[-.14,.14,-.32]);
 const[kf,ff]=ik(V3.add(q.hip,[.05,0,.16]),V3.add(q.ff,[0,.08,0]),.92,.9,[1,.1,.75]),[kb,fb]=ik(V3.add(q.hip,[-.05,0,-.16]),V3.add(q.fb,[0,.08,0]),.92,.9,[1,.1,-.6]);
 limbs3(o,W(V3.add(q.hip,[-.05,0,-.16])),W(kb),W(fb),.27,.2,.13,'s','s');limbs3(o,W(V3.add(q.hip,[.05,0,.16])),W(kf),W(ff),.29,.21,.14,'m','m');
 o.push({t:'c',a:W(fb),b:W(V3.add(fb,[.3,-.05,-.04])),r1:.15,r2:.13,f:'l'},{t:'c',a:W(ff),b:W(V3.add(ff,[.3,-.05,.08])),r1:.16,r2:.14,f:'l'});
 o.push({t:'c',a:W(q.hip),b:W(q.ch),r1:.36,r2:.5,f:'m'},{t:'c',a:W(V3.add(q.hip,[.2,.05,0])),b:W(V3.add(q.hip,[-.2,.1,0])),r1:.3,r2:.3,f:'s'});
 const[eB,hB]=ik(shB,q.hb,.82,.84,[-.4,-.7,-.5]),[eF,hF]=ik(shF,q.hf,.82,.84,[.3,-.8,.1]);
 limbs3(o,W(shB),W(eB),W(hB),.2,.15,.11,'s','m');limbs3(o,W(shF),W(eF),W(hF),.21,.16,.11,'m','l');o.push({t:'d',a:W(hB),r:.15,f:'l'},{t:'d',a:W(hF),r:.16,f:'l'});
 // the spear charges in the back hand
 const c=p.charge;if(g.parts&&g.parts.disc){if(c>.2&&p.throwT>.6||p.throwT<.2){const q0=V3.add(hB,[-.1,.12,0]),R0=.28+c*.42;let P1=null;for(let i=0;i<=10;i++){const a=i/10*TAU+g.t*(6+c*16),v=W([q0[0]+Math.cos(a)*R0,q0[1]+.04*(i%2),q0[2]+Math.sin(a)*R0]);if(P1)o.push({t:'c',a:P1,b:v,r1:.05,r2:.07,f:c>=1?'l':'a'});P1=v}}}else if(c>.2&&p.throwT>.6||p.throwT<.2){const L=.5+c*1.6,h=hB;o.push({t:'c',a:W(V3.add(h,[0,.05,L])),b:W(V3.add(h,[0,-.05,-L*.7])),r1:.03,r2:.03+.07*c,f:'a'});if(c>=1)o.push({t:'d',a:W(V3.add(h,[0,.05,L])),r:.17+Math.sin(g.t*30)*.05,f:'l'})}
 // the bomb on the chest: this small box is also exactly what a bullet has to hit
 const bm=V3.add(q.ch,[.36,-.18,.02]);o.push({t:'c',a:W(V3.add(bm,[0,0,-.2])),b:W(V3.add(bm,[0,0,.22])),r1:.21,r2:.21,f:'k',z:-.3});const rate=p.low?14:3+p.fuse*9;o.push({t:'d',a:W(V3.add(bm,[.2,.02,.02])),r:.17,f:Math.sin(g.t*rate)>-.2?'w':'s',z:-.6});
 // parts copied from riders
 const G9=g.parts||{};let n9=o.length;const tag=id=>{for(;n9<o.length;n9++){const w=o[n9];w.part=id;if(G9[id]>1){if(w.f==='l')w.f='a';if(w.e==='l')w.e='a';if(w.t==='c'){w.r1*=1.25;w.r2*=1.25}}}};if(G9.arm){const a=V3.add(q.ch,[-.3,.22,-.1]),h=[q.ch[0]-1.15+Math.sin(g.t*3)*.1,q.ch[1]+1.25+(p.throwT<.3?.4:0),q.ch[2]-.35+(p.throwT<.3?1.3:0)],[e2,h2]=ik(a,h,.9,.95,[-.8,-.3,-.8]);limbs3(o,W(a),W(e2),W(h2),.13,.1,.07,'l','l');o.push({t:'d',a:W(e2),r:.13,f:'k'},{t:'d',a:W(h2),r:.13,f:'m'},{t:'c',a:W(V3.add(h2,[0,.05,1.15])),b:W(V3.add(h2,[0,-.05,-.8])),r1:.03,r2:.07,f:'a'})}
 tag('arm');if(G9.wheel){const c=[0,.42,-2.05],R0=.62;let P0=null;for(let i=0;i<=12;i++){const a=i/12*TAU,v=W([0,c[1]+Math.sin(a)*R0,c[2]+Math.cos(a)*R0],1);if(P0)o.push({t:'c',a:P0,b:v,r1:.085,r2:.085,f:'l',z:.1});P0=v}for(let i=0;i<4;i++){const a=i/4*TAU-g.t*11;o.push({t:'c',a:W(c,1),b:W([0,c[1]+Math.sin(a)*R0*.9,c[2]+Math.cos(a)*R0*.9],1),r1:.03,r2:.05,f:'a',z:.15})}}
 tag('wheel');if(G9.blade){for(const e of[-.42,.42]){o.push({t:'c',a:W([e,-.2,2.1],1),b:W([e,-.24,-1.9],1),r1:.03,r2:.07,f:'l',z:-.1},{t:'c',a:W([e,.08,.9],1),b:W([e,-.2,.9],1),r1:.05,r2:.05,f:'m'},{t:'c',a:W([e,.08,-1],1),b:W([e,-.2,-1],1),r1:.05,r2:.05,f:'m'})}}tag('blade');if(G9.plate&&!p.bare){const y=q.ch[1],x=q.ch[0],z=q.ch[2],pl=[[-.66,.5,-.42],[-.72,-.55,-.5],[-.62,-.95,-.1],[-.68,-.5,.42],[-.62,.52,.36],[-.5,.72,0]].map(v=>W([x+v[0],y+v[1],z+v[2]]));o.push({t:'p',pts:pl,f:'m',e:'l',z:-.5});for(const v of[[-.7,.32,-.26],[-.72,-.36,-.32],[-.7,.32,.2],[-.7,-.36,.24]])o.push({t:'d',a:W([x+v[0],y+v[1],z+v[2]]),r:.06,f:'k',z:-.7})}
 tag('plate');if(G9.chain){const a=q.hb,b=V3.add(q.hip,[.15,-.1,-.5]);for(let i=0;i<11;i++){const u=i/10,v=V3.mix(a,b,u);v[1]-=Math.sin(u*Math.PI)*.75;v[2]-=Math.sin(u*Math.PI)*.25+Math.sin(g.t*9+i*.6)*.04;o.push({t:'d',a:W(v),r:i%2?.095:.065,f:i%2?'l':'m'})}}
 tag('chain');const L3=(a,b,r1,r2,f,z=-.3)=>o.push({t:'c',a:W(a),b:W(b),r1,r2,f,z}),hoop=(c,R0,ax,r,f,z,n=9)=>{let P=null;for(let i=0;i<=n;i++){const a=i/n*TAU,u=Math.cos(a)*R0,v=Math.sin(a)*R0,q=V3.add(c,ax==='y'?[u,0,v]:[0,u,v]);if(P)L3(P,q,r,r,f,z);P=q}};
 // cheap parts off the truck: everything looks taped on
 if(G9.coil)for(let i=0;i<5;i++){const v=V3.mix(eB,hB,.02+i*.24);L3(V3.add(v,[-.24,0,0]),V3.add(v,[.24,0,0]),.085,.085,i%2?'a':'l')}
 tag('coil');if(G9.fin)for(const e of[-1,1]){o.push({t:'p',pts:[[e*.35,.1,-.7],[e*1.15,.4,-1.75],[e*1.2,.42,-2.2],[e*.3,.1,-1.75]].map(v=>W(v,1)),f:'m',e:'l',z:-.1})}
 tag('fin');if(G9.foam){for(const y of[-.12,-.5,-.86])hoop(V3.add(V3.mix(q.hip,q.ch,1+y*.75),[0,0,0]),.52+y*.08,'y',.16,'l',-.35);for(const e of[-.46,.46])o.push({t:'d',a:W(V3.add(q.ch,[0,.2,e])),r:.27,f:'l',z:-.3})}
 tag('foam');if(G9.pump){const b=V3.add(q.ch,[-.52,-.35,0]);L3(V3.add(b,[0,-.6,-.2]),V3.add(b,[0,.5,-.2]),.2,.2,'m');L3(V3.add(b,[0,-.6,.22]),V3.add(b,[0,.5,.22]),.2,.2,'l');L3(V3.add(b,[0,.62,-.2]),V3.add(b,[0,.62,.22]),.07,.07,'a');L3(V3.add(b,[0,-.7,.2]),V3.add(q.hip,[-.3,-.45,.3]),.07,.06,'a')}
 tag('pump');if(G9.cell){for(const e of[-.42,.42]){const b=V3.add(q.hip,[.12,0,e]);L3(V3.add(b,[0,-.3,0]),V3.add(b,[0,.22,0]),.19,.19,'l');o.push({t:'d',a:W(V3.add(b,[.05,.34,0])),r:.1,f:'a',z:-.6})}}
 tag('cell');if(G9.sniff){const b=V3.add(q.hd,[-.05,.42,.38]);L3(V3.add(q.hd,[-.05,.1,.25]),b,.05,.05,'m');hoop(V3.add(b,[0,.1,.1]),.34,'x',.06,'l',-.5);o.push({t:'d',a:W(V3.add(b,[.1,.1,.1])),r:.1,f:'a',z:-.8})}
 tag('sniff');if(G9.slip){const b=V3.mix(eF,hF,.5);o.push({t:'p',pts:[[.05,.34,-.3],[.05,.34,.3],[.05,-.3,.3],[.05,-.3,-.3]].map(v=>W(V3.add(b,v))),f:'k',e:'l',z:-.8});for(let i=0;i<3;i++)L3(V3.add(b,[.08,.2-i*.18,-.2]),V3.add(b,[.08,.2-i*.18,.02+i*.08]),.04,.04,'a',-1.1)}
 tag('slip');if(G9.mask){for(const e of[-.3,.3]){const c=V3.add(q.ch,[-.4,.25,e]),t0=V3.add(c,[-.25,1.05,e*.8]);L3(c,t0,.06,.04,'l',.1);o.push({t:'d',a:W(t0),r:.13,f:'a',z:-.2});L3(V3.add(c,[-.12,.55,e*.4-.22]),V3.add(c,[-.12,.55,e*.4+.22]),.04,.04,'m',.1)}}
 tag('mask');if(G9.tip&&!G9.disc&&!g.hung&&p.charge>.5&&p.throwT>.6)for(const e of[-1,1]){const t0=V3.add(hB,[0,.05,1.2+p.charge*.8]);L3(t0,V3.add(t0,[0,e*.26,.18]),.07,.07,'l');L3(V3.add(t0,[0,e*.26,.18]),V3.add(t0,[0,e*.26,.6]),.07,.06,'a')}
 tag('tip');
 // hood, dark face, visor
 const h=q.hd,look=clamp((g.r.x-p.x)*.05,-.5,.5);o.push({t:'c',a:W(V3.add(h,[0,.02,0])),b:W(V3.add(h,[-.08,.16,-.42])),r1:.4,r2:.12,f:'m'});o.push({t:'d',a:W(V3.add(h,[.2+look*.1,-.02,.17])),r:.27,f:'k',z:-.35});o.push({t:'c',a:W(V3.add(h,[.37,.04,.08])),b:W(V3.add(h,[.16+look*.2,.04,.42])),r1:.07,r2:.07,f:'a',z:-.6});
 o.push({t:'c',a:W(V3.add(h,[-.2,.2,-.2])),b:W(V3.add(h,[-.32,1.05,-.5])),r1:.03,r2:.025,f:'l'},{t:'d',a:W(V3.add(h,[-.32,1.08,-.5])),r:.085,f:Math.sin(g.t*8)>0?'a':'l'});
 if(g.wall){const S2=S,cap=[],keep=[];o.forEach((q,i)=>{if(i<3||q.part||q.f==='a'&&q.t==='c'||q.f==='w'||q.f==='s'&&q.t==='d')keep.push(q);else if(q.t==='c'&&cap.length<112&&q.r1>.05)cap.push(...q.a,q.r1*S2*1.12,...q.b,q.r2*S2*1.12)});o.length=0;o.push(...keep);o.caps=cap;const hd=W(V3.add(j.hd,[-.05,0,0]));cap.push(hd[0],hd[1]-.12,hd[2],.5,hd[0],hd[1]+.2,hd[2],.52)}
 if(g.hung){const on=g.pow>0&&Math.sin(g.t*60)>-.4,G=v=>[v[0],v[1],v[2]];for(const q of o){if(q.part&&q.part===g.show){q.f=q.f==='k'?'k':'r';if(q.e)q.e='l';q.core=0}else if(!on){if(q.f==='a'||q.f==='w'){q.f='s';q.core=0}}}
  if(G9.disc){let P1=null;const m0=o.length;for(let i=0;i<=24;i++){const a=i/24*TAU,v=G([-2.5+Math.cos(a)*1.15,5.4+Math.sin(a)*1.15,3.1]);if(P1)o.push({t:'c',a:P1,b:v,r1:.13,r2:.13,f:'l'});if(i%4===0)o.push({t:'c',a:v,b:G([-2.5+Math.cos(a-.22)*1.6,5.4+Math.sin(a-.22)*1.6,3.1]),r1:.15,r2:.03,f:'l'});P1=v}for(let i=0;i<3;i++){const a=i*2.094+.4;o.push({t:'c',a:G([-2.5,5.4,3.1]),b:G([-2.5+Math.cos(a),5.4+Math.sin(a),3.1]),r1:.07,r2:.07,f:'m'})}if(g.show==='disc')for(let i=m0;i<o.length;i++)o[i].f='r'}else{const m0=o.length;if(G9.tip)for(const e of[-1,1])o.push({t:'c',a:G([-2.5,7.9,3]),b:G([-2.5+e*.5,8.1,3]),r1:.13,r2:.13,f:'l'},{t:'c',a:G([-2.5+e*.5,8.1,3]),b:G([-2.5+e*.5,8.8,3]),r1:.13,r2:.13,f:'m'});for(let i=m0;i<o.length;i++){o[i].part='tip';if(g.show==='tip')o[i].f='r'}o.push({t:'c',a:G([-2.5,8.3,3.3]),b:G([-2.5,2.4,3.1]),r1:.04,r2:.1,f:'l'},{t:'c',a:G([-2.9,7.2,3.4]),b:G([-2.1,7.2,3.4]),r1:.06,r2:.06,f:'m'},{t:'c',a:G([-2.9,3.6,3.4]),b:G([-2.1,3.6,3.4]),r1:.06,r2:.06,f:'m'})}if(g.wall)return{list:o,neck:W(h),shA:W(shB),shC:W(shF),hand:W(hB),low:W(j.hb),low2:W(j.hf),W};const nk=W([-.12,2.5,0]);for(const s of[-.45,.45])o.push({t:'c',a:G([nk[0]+s,nk[1]-.2,nk[2]+.1]),b:G([0,8.15,3]),r1:.07,r2:.05,f:'l',z:.6});o.push({t:'d',a:G([0,8.15,2.95]),r:.17,f:'m'})}
 return{list:o,neck:W(V3.add(h,[-.1,-.36,-.12])),shA:W(shB),shC:W(V3.add(shF,[-.2,.05,-.1])),hand:W(hB),low:W(j.hb),low2:W(j.hf),W}}
// ---- the Weaver: twice your size, balanced on a rolling hoop, facing you, conducting with six arms.
function poseRiv(B,g,dt){const r=g.r,t=g.t,n=Math.max(1,Math.ceil(dt/.012)),hu=Math.exp(-r.hurtT*2.4),P=r.stun>0?'stun':r.pose,run=t*9,sw=clamp(r.vx/14,-1,1),air=r.hop>0?1:0;
 const C={idle:[.2,0],windup:[.55,-.5],thrust:[.35,.75],gather:[.8,.1],spread:[-.1,-.2],raise:[-.15,-.35],slam:[.9,.6],twirl:[.15,0],aim:[.45,.35],stun:[1,.2]}[P]||[.2,0];
 const hip=[Math.sin(run)*.12+sw*.2,1.75-C[0]*.65,-C[1]*.25-.1],ch=[hip[0]*.4+sw*.7+(P==='twirl'?Math.sin(t*6)*.35:0),hip[1]+1.35-C[0]*.3,hip[2]-C[1]*.95+hu*1.1],hd=[ch[0]+sw*.2+(P==='stun'?Math.sin(t*13)*.4:0),ch[1]+.72,ch[2]-.3+hu*.5];
 const u=Math.sin(run)*.55,v=Math.cos(run);const fl=[-.34,.05+Math.max(0,v)*.42+air*.7,u-.1],fr=[.34,.05+Math.max(0,-v)*.42+air*.35,-u-.1];
 const A=[];for(let i=0;i<6;i++){const s=i%2?1:-1,k=i>>1;let q;const w=Math.sin(t*3+i*1.7)*.18;
  if(P==='windup')q=[s*(1.1+k*.4),2.9+k*.55+w,1.1];else if(P==='thrust')q=[s*(.35+k*.75),2.1+k*.35,-1.9+k*.3];else if(P==='gather')q=[s*(.28+k*.12),1.7+k*.35+w*.5,-.95];else if(P==='spread')q=[s*(2.1-k*.12),1.3+k*1.15+w,.1];
  else if(P==='raise')q=[s*(.4+k*.45),4.2-k*.25+w,.2];else if(P==='slam')q=[s*(.9+k*.5),.35+k*.35,-1.3];else if(P==='twirl'){const a=t*7+i*1.047;q=[Math.cos(a)*1.9,2.5+Math.sin(a)*1.5,-.3]}else if(P==='aim')q=k===0?[s*.2,2.5,-1.8]:[s*(1.2+k*.4),3+k*.5+w,.6];else if(P==='stun')q=[s*(.9+k*.4+w),1.2+Math.sin(t*20+i)*.35,-.4];
  else q=[s*(1.05+k*.45),1.45+k*.95+w*1.6,-.35+Math.sin(t*2.4+i)*.35];
  if(hu>.1)q=V3.mix(q,[s*(1.4+k*.3),2.8+Math.sin(t*33+i)*.7,-1.2],Math.min(1,hu*1.2));A.push(q)}
 for(let i=0;i<n;i++){const h=dt/n;B.to('hip',hip,170,16,h);B.to('ch',ch,130,12,h);B.to('hd',hd,110,10,h);B.to('fl',fl,500,40,h);B.to('fr',fr,500,40,h);B.to('roll',[sw*.32+(P==='stun'?Math.sin(t*7)*.25:0)],90,11,h.valueOf());A.forEach((q,i)=>B.to('a'+i,q,P==='thrust'||P==='slam'?330:120,P==='thrust'||P==='slam'?21:13,h))}}
function buildRiv(B,g){const r=g.r,j=B.j,o=[],S=3.1,HR=1.05,y0=ground(r.x,r.z)+r.hop,t=g.t,ro=j.roll[0],cr=Math.cos(ro),sr=Math.sin(ro),dk=r.dead,fly=dk>0?dk*15-dk*dk*8:0,cy=Math.cos(.35),sy=Math.sin(.35);
 const W=(v,hoop)=>{let[x,y,z]=v;if(!hoop){y+=HR*2*(1-(r.fall||0)*.92);if(r.fall){const q=r.fall*1.5,c=Math.cos(q),s=Math.sin(q),yy=y;y=yy*c+z*s*.3+.25*r.fall;z=z*c-yy*s+2.2*r.fall}}else if(r.fall){z+=r.fall*r.fall*14;x+=r.fall*r.fall*3}if(dk>0&&!hoop){const q=dk*5,c=Math.cos(q),s=Math.sin(q),yy=y-4;y=yy*c-x*s+4+fly/S;x=yy*s+x*c}const X=x*cr+y*sr,Y=y*cr-x*sr;return[r.x+(X*cy+z*sy)*S,y0+Y*S,r.z+(z*cy-X*sy)*S]};B.W=W;
 const N=16,hp=[];for(let i=0;i<=N;i++){const a=i/N*TAU;hp.push(W([0,HR+Math.sin(a)*HR,Math.cos(a)*HR],1))}
 for(let i=0;i<N;i++)o.push({t:'c',a:hp[i],b:hp[i+1],r1:.12,r2:.12,f:'m',z:.4});for(let i=0;i<5;i++){const a=i/5*TAU-t*7;o.push({t:'c',a:W([0,HR,0],1),b:W([0,HR+Math.sin(a)*HR*.9,Math.cos(a)*HR*.9],1),r1:.04,r2:.07,f:i%2?'a':'l',z:.5})}
 const q=j,HP=.8;for(const[f,s]of[['fl',-1],['fr',1]]){const h=V3.add(q.hip,[s*.2,0,0]),[k,ft]=ik(h,q[f],1.02,1.02,[s*.4,.1,-1]);limbs3(o,W(h),W(k),W(ft),.2,.13,.08,s<0?'s':'m','l');o.push({t:'c',a:W(ft),b:W(V3.add(ft,[0,.02,-.32])),r1:.08,r2:.05,f:'l'})}
 o.push({t:'c',a:W(q.hip),b:W(q.ch),r1:.27,r2:.46,f:'m'},{t:'c',a:W(V3.add(q.ch,[-.42,.12,0])),b:W(V3.add(q.ch,[.42,.12,0])),r1:.22,r2:.22,f:'s'});
 const tips=[];const live=r.phase===0?6:r.phase===1?4:2,lost=6-live;
 for(let i=0;i<6;i++){const s=i%2?1:-1,k=i>>1,sh=V3.add(q.ch,[s*(.4-k*.08),.16+k*.12-.1,.05+k*.12]);const gone=i>=live;const[e,h]=ik(sh,q['a'+i],1.2,1.25,[s*.6,-.5,.7]);
  if(gone){const m=V3.mix(sh,e,.45);o.push({t:'c',a:W(sh),b:W(m),r1:.12,r2:.09,f:'s'},{t:'d',a:W(m),r:.12,f:Math.sin(t*20+i)>0?'a':'k'});continue}
  limbs3(o,W(sh),W(e),W(h),k?.1:.15,k?.08:.11,k?.06:.08,k?'m':'l','l');o.push({t:'d',a:W(h),r:.17+(r.pose!=='idle'?.08:0),f:'a',core:.07});tips.push(W(h))}
 const b=V3.add(q.ch,[0,-.25,-.42]);o.push({t:'c',a:W(V3.add(b,[-.2,0,0])),b:W(V3.add(b,[.2,0,0])),r1:.18,r2:.18,f:'k',z:-.6},{t:'d',a:W(V3.add(b,[0,0,-.18])),r:.13,f:Math.sin(t*(4+(4-r.hp)*4))>0?'w':'s',z:-.9});
 // wide veiled hat over three eyes
 const h=q.hd,rim=[],top=[];for(let i=0;i<14;i++){const a=i/14*TAU;rim.push(W(V3.add(h,[Math.cos(a)*1.02,.2+Math.sin(t*4+a*2)*.03,Math.sin(a)*1.02])))}
 o.push({t:'c',a:W(q.ch),b:W(h),r1:.12,r2:.1,f:'s'},{t:'d',a:W(h),r:.34,f:'k',z:-.1});for(const x of[-.15,0,.15])o.push({t:'d',a:W(V3.add(h,[x,x?0:.06,-.34])),r:.065,f:'a',z:-.8});
 for(let i=0;i<9;i++){const a=Math.PI+.25+i/8*(Math.PI-.5),c=[Math.cos(a)*.9,.16,Math.sin(a)*.9],sw=Math.sin(t*7+i)*.12;o.push({t:'c',a:W(V3.add(h,c)),b:W(V3.add(h,[c[0]*1.05+sw,-.42-(i%3)*.14,c[2]+.12])),r1:.022,r2:.03,f:i%2?'m':'l',z:-1})}
 o.push({t:'p',pts:rim,f:'m',e:'l',z:-1.1});o.push({t:'c',a:W(V3.add(h,[0,.25,0])),b:W(V3.add(h,[0,.72,.12])),r1:.4,r2:.08,f:'s',z:-1.2});
 return{list:o,tips,W}}
