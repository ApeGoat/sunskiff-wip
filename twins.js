'use strict';
// The Twins: long, thin skaters, one half of a mask each. Body space: x right, y up, z back; they face you.
function poseTwin(B,g,q,i,dt){const r=g.r,t=g.t,n=Math.max(1,Math.ceil(dt/.012)),s=q.s?1:-1,st=r.stun>0,P=st?'stun':r.pose,hu=(r.hitI===i||r.phase===2)?Math.exp(-r.hurtT*2.2):0,w=t*4.6+(q.s?Math.PI:0),u=Math.sin(w),pt=q.pt,vx=clamp(((q.x-(q.lx??q.x))/Math.max(dt,.004))/22,-1,1);q.lx=q.x;q.vs=(q.vs||0)+(vx-(q.vs||0))*Math.min(1,dt*8);const sw=q.vs;
 let hip=[sw*.2+u*.2,1.62-Math.abs(u)*.1,.05],ch=[sw*.6+u*.3,2.6,-.12],hd=[sw*.75+u*.26,3.3,-.22],fl=[-.2-.8*Math.max(0,u),.12+.14*Math.max(0,u),.1+.75*Math.max(0,u)],fr=[.2+.8*Math.max(0,-u),.12+.14*Math.max(0,-u),.1+.75*Math.max(0,-u)],hl=[-1.15-.35*u,1.95+.55*u,-.2-.3*u],hr=[1.15-.35*u,1.95-.55*u,-.2+.3*u],yaw=0;
 const inn=(a,b)=>{if(s<0){hr=a;hl=b}else{hl=[-a[0],a[1],a[2]];hr=[-b[0],b[1],b[2]]}};
 if(pt<.42){inn([.45,2.35,-1.75],[-1.2,2.9,.9]);ch[2]-=.35;hd[2]-=.4;yaw=s*.35*(1-pt/.42)}
 else if(P==='wind'){inn([.2,2.5,.5],[-.4,2.2,.6]);hip[1]-=.35;ch[1]-=.35;hd[1]-=.35;yaw=-s*1.3}
 else if(P==='scissor'){inn([1.45,2.9,-.9],[-1.3,1.5,.3]);hip[1]-=.2;ch[0]+=-s*.25;hd[0]+=-s*.3}
 else if(P==='line'&&r.line){inn([1.55,1.9,-.1],[-1.3,3.2,.2]);hip=[s*.35,1.05,.1];ch=[s*.75,1.95,-.35];hd=[s*.75,2.62,-.55];if(s<0)fl=[-1.25,.12,.2];else fr=[1.25,.12,.2]}
 else if(P==='ghost'){const k=Math.sin(t*2.2+i)*.15;hl=[-1.6,2.7+k,-.25];hr=[1.6,2.7-k,-.25];hd[0]+=.18*Math.sin(t*1.7+i*2);hd[1]-=.05}
 else if(P==='dive'){hip=[0,1.15,.4];ch=[0,1.75,-.7];hd=[0,2.0,-1.35];hl=[-.9,2.4,1.1];hr=[.9,2.4,1.1];fl=[-.25,.12,-.5];fr=[.3,.3,1.15]}
 if(q.h>0){fl=[-.35,.75,.6];fr=[.3,.45,-.5];hl=[-1.3,3.5,.1];hr=[1.3,3.4,.1];yaw=t*0}
 if(st){hip=[0,.95,.1];ch=[Math.sin(t*5+i)*.25,1.8,-.35];hd=[Math.sin(t*5+i)*.4,2.4,-.6];hl=[-.8,.5,-.7];hr=[.8,.45,-.6];fl=[-.35,.12,-.5];fr=[.4,.15,.9]}
 if(hu>.1){const m=Math.min(1,hu*1.2);hl=V3.mix(hl,[-1.7,3.3+Math.sin(t*35)*.4,.8],m);hr=V3.mix(hr,[1.7,3.2+Math.cos(t*33)*.4,.8],m);ch[2]+=hu*.9;hd[2]+=hu*1.3}
 for(let k=0;k<n;k++){const h=dt/n;B.to('hip',hip,130,13,h);B.to('ch',ch,110,11,h);B.to('hd',hd,95,9,h);B.to('fl',fl,190,20,h);B.to('fr',fr,190,20,h);B.to('hl',hl,pt<.42?380:115,pt<.42?24:12,h);B.to('hr',hr,pt<.42?380:115,pt<.42?24:12,h);B.to('roll',[sw*.42+u*.07,yaw,0],80,11,h)}}
function buildTwin(B,g,q,i,o){const r=g.r,j=B.j,S=4.1,t=g.t,s=q.s?1:-1,y0=ground(q.x,q.z)+q.h,ro=j.roll[0],cr=Math.cos(ro),sr=Math.sin(ro),dk=r.dead,fly=dk>0?dk*17-dk*dk*8:0,cy=Math.cos(j.roll[1]+.22),sy=Math.sin(j.roll[1]+.22),n0=o.length,A=V3.add;
 const W=v=>{let[x,y,z]=v;if(dk>0){const k=dk*6,c=Math.cos(k),e=Math.sin(k),yy=y-2;y=yy*c-x*e+2+fly/S;x=yy*e+x*c}const X=x*cr+y*sr,Y=y*cr-x*sr;return[q.x+(X*cy+z*sy)*S,y0+Y*S,q.z+(z*cy-X*sy)*S]};
 for(const[f,e]of[['fl',-1],['fr',1]]){const h=A(j.hip,[e*.15,0,0]),[k,ft]=ik(h,A(j[f],[0,.18,0]),.86,.86,[e*.35,.1,-1]);limbs3(o,W(h),W(k),W(ft),.23,.17,.11,e<0?'m':'l','l');o.push({t:'c',a:W(A(ft,[0,-.13,-.72])),b:W(A(ft,[0,-.13,.5])),r1:.02,r2:.045,f:'l'},{t:'c',a:W(A(ft,[0,-.02,-.2])),b:W(A(ft,[0,-.04,.16])),r1:.09,r2:.09,f:'k'})}
 o.push({t:'c',a:W(j.hip),b:W(V3.mix(j.hip,j.ch,.5)),r1:.27,r2:.21,f:'s'},{t:'c',a:W(V3.mix(j.hip,j.ch,.45)),b:W(j.ch),r1:.21,r2:.42,f:'m'},{t:'c',a:W(A(j.ch,[-.36,.13,0])),b:W(A(j.ch,[.36,.13,0])),r1:.13,r2:.13,f:'l'});
 // split coat tails and one very long braid, both dragging in the wind
 for(const e of[-1,1]){let p=A(j.hip,[e*.2,.12,.12]);for(let k=1;k<6;k++){const v=A(p,[Math.sin(t*8-k*.8+e)*.06*k,-.2+k*.012,.24]);o.push({t:'c',a:W(p),b:W(v),r1:.17-k*.012,r2:.16-k*.02,f:e<0?'s':'m',z:.3});p=v}}
 {let p=A(j.hd,[0,.2,.2]);for(let k=1;k<11;k++){const v=A(p,[Math.sin(t*9-k*.65+i)*.045*k,-.05+Math.sin(t*7-k*.7)*.03*k,.3]);o.push({t:'c',a:W(p),b:W(v),r1:.17-k*.009,r2:.165-k*.01,f:'a',z:.2});p=v}}
 for(const[h,e]of[['hl',-1],['hr',1]]){const sh=A(j.ch,[e*.4,.13,0]),[k,hh]=ik(sh,j[h],.98,.98,[e*.6,-.5,.7]);limbs3(o,W(sh),W(k),W(hh),.18,.13,.095,e===s?'l':'m','l');o.push({t:'d',a:W(hh),r:.1,f:'l'});if(e===-s)q.hand=W(hh)}
 const b=A(j.ch,[0,-.32,-.3]);o.push({t:'c',a:W(A(b,[-.15,0,0])),b:W(A(b,[.15,0,0])),r1:.14,r2:.14,f:'k',z:-.6},{t:'d',a:W(A(b,[0,0,-.14])),r:.1,f:Math.sin(t*(4+(4-r.hp)*4))>0?'w':'s',z:-.9});
 // half a face each: one side smooth and white, the other just dark
 const h=j.hd;o.push({t:'c',a:W(j.ch),b:W(h),r1:.09,r2:.08,f:'s'},{t:'c',a:W(A(h,[0,-.1,0])),b:W(A(h,[0,.17,.04])),r1:.31,r2:.33,f:'k',z:-.1});o.push({t:'p',pts:[[0,.46,-.12],[s*.2,.38,-.18],[s*.3,.12,-.2],[s*.24,-.18,-.24],[s*.06,-.44,-.27],[0,-.46,-.28]].map(v=>W(A(h,[v[0]*1.25,v[1]*1.15,v[2]*1.2]))),f:'l',e:'l',z:-.7},{t:'d',a:W(A(h,[s*.14,.05,-.3])),r:.075,f:'k',z:-1.1},{t:'d',a:W(A(h,[-s*.12,.05,-.28])),r:.055,f:'a',z:-1.1});
 if(q.f)for(let k=n0;k<o.length;k++){const v=o[k];if((k+Math.floor(t*24))%3===0){v.r=v.r1=v.r2=.001}else if(v.f!=='k'){v.f='a';if(v.e)v.e='a';v.core=0}}
 return W}
function buildTwins(Bs,g){const r=g.r,o=[];if(!r.tw||g.mode==='finish'||r.dead){const k=r.tw&&r.tw[0]?r.tw[0].s:0;r.tw=[Object.assign(r.tw&&r.tw[0]||{pt:9,s:k},{x:r.x,z:r.z,h:r.hop||0,f:0})]}
 let W0=null;r.tw.forEach((q,i)=>{const W=buildTwin(Bs[q.s?1:0].j.hip?Bs[i%3]:Bs[0],g,q,i,o);if(!i)W0=W});return{list:o,tips:r.tw.map(q=>q.hand),W:W0}}
// file photo: two halves that do not quite meet
function bustTwins(g,P){for(const s of[-1,1]){g.save();g.translate(s*4,s*2.5);g.scale(s,1);crv(g,'M0 38L22 38C22 24 12 18 5 16L5 8L0 8Z',P.m);crv(g,'M0 -27C13 -27 20 -17 20 -5C20 7 12 17 0 21Z',s<0?P.l:P.s);g.fillStyle=s<0?P.k:P.a;g.beginPath();g.ellipse(9,-4,4.6,s<0?6:3,0,0,7);g.fill();g.strokeStyle=P.a;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(15,-20);g.bezierCurveTo(30,-26,27,0,33,34);g.stroke();g.restore()}g.strokeStyle=P.k;g.lineWidth=2;g.beginPath();g.moveTo(0,-34);g.lineTo(0,40);g.stroke()}
