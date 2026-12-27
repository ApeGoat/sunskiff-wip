'use strict';
// The Hauler: a slab of shoulders on a torn-off ship door. Phase two, the door is gone and he runs. Phase three, he gallops.
// Body space: x right, y up, z back; he faces -z. Yaw turns him from facing you (0) to facing away (pi).
function poseHauler(B,g,dt){const r=g.r,t=g.t,n=Math.max(1,Math.ceil(dt/.012)),hu=Math.exp(-r.hurtT*2.2),st=r.stun>0,P=st?'stun':r.pose,ph=r.phase,rm=r.ram,go=rm&&rm.go,air=r.hop>0,sw=clamp(r.vx/14,-1,1);
 const w=t*(go?17:ph>1?11:12),u=Math.sin(w),v=Math.cos(w),door=ph===0,gal=ph>1&&!st&&(P==='idle'||P==='paw'||P==='sweep'||air||P==='ram');
 let hip=[sw*.15,1.5+(door?Math.sin(t*5)*.05:Math.abs(u)*.12),.25],ch=[sw*.55,2.75+(door?Math.sin(t*5+.6)*.08:Math.abs(v)*.1),-.2],hd=[sw*.7,3.45,-.75],yaw=door||rm||st||P!=='idle'?0:Math.PI*.8;
 let fl=door?[-.85,.3,.5]:[-.55,Math.max(0,v)*.6,u*1.05+.2],fr=door?[.85,.3,-.45]:[.55,Math.max(0,-v)*.6,-u*1.05+.2];
 let hl=[-1.75,1.55+Math.sin(t*3)*.2,-.55],hr=[1.85,1.35+Math.sin(t*3+2)*.2,-.6];
 if(gal){hip=[0,1.65+Math.abs(u)*.2,.95];ch=[sw*.4,2.05+Math.abs(v)*.25,-.55];hd=[sw*.6,2.35+Math.abs(v)*.2,-1.45];fl=[-.6,Math.max(0,v)*.7,.95+u*.9];fr=[.6,Math.max(0,v+.4)*.6,1.1+u*.8];hl=[-.95,Math.max(0,-v)*.9,-1.25-u*1.05];hr=[.95,Math.max(0,-v+.35)*.9,-1.15-u*.95]}
 const k=t*13;
 if(P==='twirlball'||P==='sweep'&&r.sweep&&r.sweep.wait>0){hr=[.8+Math.cos(k)*.45,4.7,Math.sin(k)*.45-.1];hl=[-1.6,2.2,-.7];ch[1]+=.15}
 else if(P==='sweep'&&r.sweep){const a=r.sweep.a;hr=[Math.sin(a)*2+.2,2.2,-Math.cos(a)*1.9];hl=[Math.sin(a)*1.8-.3,2.0,-Math.cos(a)*1.7];ch[0]+=Math.sin(a)*.5;ch[2]-=.3}
 else if(P==='slam'){hr=[.35,1.0,-2.1];hl=[-.45,.9,-2.0];ch[1]-=.55;ch[2]-=.75;hd[1]-=.8;hd[2]-=.8}
 else if(P==='raise'){hr=[.65,5,.1];hl=[-.65,5,.1];ch[2]+=.35;hd[2]+=.3;hd[1]+=.15}
 else if(P==='windup'){hl=[-1.5,3.9,.9];ch[0]-=.2;ch[2]+=.25}else if(P==='toss'){hl=[-.7,2.4,-2.1];ch[0]+=.25;ch[2]-=.3}
 else if(P==='paw'){ch=[sw*.3,1.95,-.75];hd=[sw*.3,2.2,-1.55];hl=[-1.5,.25,-1.2];hr=[1.5,.25+Math.max(0,Math.sin(t*16))*.7,-1.2+Math.sin(t*16)*.5];hip[1]=1.7;hip[2]=.7}
 else if(P==='ram'&&!air){ch=[.25,2.05,-.95];hd=[.1,2.0,-1.7];hl=[-1.7,1.5,.9];hr=[.95,2.4,-1.5]}
 else if(st){hip[1]=1.15;ch=[Math.sin(t*6)*.35,2.1,-.5];hd=[Math.sin(t*6+1)*.6,2.55,-1.05];hl=[-1.6,.35+Math.sin(t*15)*.12,-.7];hr=[1.6,.4+Math.cos(t*14)*.12,-.6]}
 if(air){fl=[-.7,1.0,.9];fr=[.7,.8,1.2];hl=[-1.7,3.8,-.6];hr=[1.7,3.6,-.4];hip[1]=2;yaw=0}
 if(hu>.1){const m=Math.min(1,hu*1.2);hl=V3.mix(hl,[-2.1,3.6+Math.sin(t*31)*.5,.7],m);hr=V3.mix(hr,[2.1,3.4+Math.cos(t*29)*.5,.7],m);ch[2]+=hu*.9;hd[2]+=hu*1.2}
 const f=P==='slam'||P==='toss'?1:0;for(let i=0;i<n;i++){const h=dt/n;B.to('hip',hip,140,15,h);B.to('ch',ch,f?240:105,f?20:12,h);B.to('hd',hd,95,9,h);B.to('fl',fl,420,36,h);B.to('fr',fr,420,36,h);B.to('hl',hl,f?330:130,f?22:14,h);B.to('hr',hr,f?330:150,f?22:15,h);B.to('roll',[sw*.24+(st?Math.sin(t*5)*.14:0),yaw,0],70,12,h)}}
function buildHauler(B,g){const r=g.r,j=B.j,o=[],S=3.8,t=g.t,y0=ground(r.x,r.z)+r.hop,ro=j.roll[0],cr=Math.cos(ro),sr=Math.sin(ro),dk=r.dead,fly=dk>0?dk*17-dk*dk*8:0,cy=Math.cos(j.roll[1]+.3),sy=Math.sin(j.roll[1]+.3),ph=r.phase;
 const W=(v,sled)=>{let[x,y,z]=v;if(dk>0&&!sled){const q=dk*4,c=Math.cos(q),s=Math.sin(q),yy=y-2.2;y=yy*c-x*s+2.2+fly/S;x=yy*s+x*c}const X=x*cr+y*sr,Y=y*cr-x*sr;return[r.x+(X*cy+z*sy)*S,y0+Y*S,r.z+(z*cy-X*sy)*S]};B.W=W;
 const q=j,A=V3.add;
 if(ph===0){const d=[[-1.15,.16,1.7],[-1.3,.1,-.9],[-.75,.32,-1.95],[.35,.42,-2.1],[1.2,.24,-1.5],[1.3,.1,.8],[.9,.16,1.75]].map(v=>W(v,1));o.push({t:'p',pts:d,f:'m',e:'l',z:1.4});o.push({t:'c',a:W([-1.05,.2,-.7],1),b:W([1.1,.2,-.85],1),r1:.05,r2:.05,f:'k',z:1.1},{t:'d',a:W([.1,.22,-1.35],1),r:.26,f:'a',z:1},{t:'d',a:W([.1,.22,-1.35],1),r:.13,f:'k',z:.9})}
 for(const[f,s]of[['fl',-1],['fr',1]]){const h=A(q.hip,[s*.42,-.05,0]),[k,ft]=ik(h,A(q[f],[0,.12,0]),.8,.8,[s*.5,.1,-1]);limbs3(o,W(h),W(k),W(ft),.42,.31,.24,s<0?'s':'m',s<0?'s':'m');o.push({t:'c',a:W(ft),b:W(A(ft,[s*.04,-.02,-.36])),r1:.25,r2:.19,f:'l'})}
 // a barrel of a body: gut, plated chest, shoulder slabs
 o.push({t:'c',a:W(q.hip),b:W(V3.mix(q.hip,q.ch,.6)),r1:.66,r2:.86,f:'s'},{t:'c',a:W(A(q.ch,[-.5,-.05,0])),b:W(A(q.ch,[.5,-.05,0])),r1:.88,r2:.88,f:'m'});
 for(let i=0;i<3;i++)o.push({t:'c',a:W(A(V3.mix(q.hip,q.ch,.3+i*.2),[-.5,0,-.66])),b:W(A(V3.mix(q.hip,q.ch,.3+i*.2),[.5,0,-.66])),r1:.045,r2:.045,f:'k',z:-.9});
 const shL=A(q.ch,[-1.22,.28,0]),shR=A(q.ch,[1.22,.28,0]);o.push({t:'d',a:W(A(shL,[0,.08,0])),r:.6,f:'m',z:-.2},{t:'d',a:W(A(shR,[0,.08,0])),r:.64,f:ph>1?'s':'m',z:-.2});
 o.push({t:'c',a:W(A(shR,[-.32,.52,-.2])),b:W(A(shR,[.42,.36,-.2])),r1:.06,r2:.06,f:'a',z:-.8});
 for(const[h,sh,s]of[['hl',shL,-1],['hr',shR,1]]){const[e,hh]=ik(sh,q[h],1.32,1.3,[s*.9,-.6,.5]);limbs3(o,W(sh),W(e),W(hh),.44,.37,.44,'s','m');o.push({t:'d',a:W(hh),r:.48,f:'l'},{t:'c',a:W(V3.mix(e,hh,.55)),b:W(V3.mix(e,hh,.8)),r1:.47,r2:.49,f:'k',z:-.1},{t:'c',a:W(V3.mix(e,hh,.6)),b:W(V3.mix(e,hh,.72)),r1:.5,r2:.51,f:'a',z:-.15});B[h==='hl'?'left':'right']=W(hh)}
 // smokestacks on his back
 if(ph<2)for(const s of[-.42,.42]){const a=A(q.ch,[s,.5,.62]),b=A(q.ch,[s*1.25,1.62,.98]);o.push({t:'c',a:W(a),b:W(b),r1:.17,r2:.2,f:'s',z:.5},{t:'d',a:W(b),r:.19,f:Math.sin(t*20+s*9)>-.3?'a':'k',z:.4})}
 // bomb on the chest
 const b=A(q.ch,[0,-.32,-.86]);o.push({t:'c',a:W(A(b,[-.26,0,0])),b:W(A(b,[.26,0,0])),r1:.25,r2:.25,f:'k',z:-1.1},{t:'d',a:W(A(b,[0,0,-.24])),r:.16,f:Math.sin(t*(4+(4-r.hp)*4))>0?'w':'s',z:-1.5});
 // welded tank for a head, one porthole
 const h=q.hd;o.push({t:'c',a:W(A(h,[0,-.12,.08])),b:W(A(h,[0,.3,.02])),r1:.47,r2:.36,f:'m',z:-.4},{t:'c',a:W(A(h,[-.44,-.18,-.12])),b:W(A(h,[.44,-.18,-.12])),r1:.09,r2:.09,f:'l',z:-.8},{t:'d',a:W(A(h,[.04,.07,-.38])),r:.27,f:'k',z:-1.2},{t:'d',a:W(A(h,[.04,.07,-.44])),r:.18+Math.max(0,Math.sin(t*3))*.02,f:'a',core:.07,z:-1.5});if(ph===0)o.push({t:'c',a:W(A(h,[.3,.42,.05])),b:W(A(h,[.36,.98,.12])),r1:.03,r2:.03,f:'l'});
 // chain and ball
 const ball=[r.bx,ground(r.bx,r.bz)+r.by,r.bz],from=B.right,N=13,sag=V3.len(V3.sub(ball,from))<14?1.6:.5;if(!dk||g.fin&&g.fin.k==='ball'&&dk<.05){for(let i=1;i<N;i++){const u=i/N,p=V3.mix(from,ball,u);p[1]-=Math.sin(u*Math.PI)*sag;o.push({t:'d',a:p,r:(i%2?.17:.12),f:i%2?'l':'m',abs:1})}}
 if(!dk){o.push({t:'d',a:ball,r:.62,f:'m'},{t:'d',a:A(ball,[-.4,.5,-.5]),r:.22,f:'l',z:-1.2});for(let i=0;i<6;i++){const a=i*1.047+t*(g.slams.length||r.sweep?9:3);o.push({t:'c',a:A(ball,[Math.cos(a)*1.7,Math.sin(a)*1.7,0]),b:A(ball,[Math.cos(a)*2.7,Math.sin(a)*2.7,0]),r1:.15,r2:.03,f:i%2?'a':'l',z:.2})}}
 return{list:o,tips:[B.right,B.left,B.right,B.left],W,ball}}
// his file photo, centred on 0,0
function bustHauler(g,P){crv(g,'M-34 40C-36 14 -22 4 0 4C22 4 36 14 34 40Z',P.m);crv(g,'M-34 40C-36 14 -26 7 -12 5L-14 40Z',P.s);g.fillStyle=P.m;for(const s of[-1,1]){g.beginPath();g.arc(s*27,16,13,0,7);g.fill()}g.fillStyle=P.a;g.fillRect(18,6,18,4);
 g.fillStyle=P.s;g.fillRect(-28,-30,7,34);g.fillRect(21,-30,7,34);g.fillStyle=P.a;g.fillRect(-29,-34,9,5);g.fillRect(20,-34,9,5);
 crv(g,'M-17 8L-18 -14C-16 -28 16 -28 18 -14L17 8Z',P.m);crv(g,'M-17 8L-18 -14C-16 -22 -10 -25 -5 -25L-6 8Z',P.s);g.fillStyle=P.l;g.fillRect(-20,3,40,5);g.fillStyle=P.k;g.beginPath();g.arc(3,-8,11,0,7);g.fill();g.fillStyle=P.a;g.beginPath();g.arc(3,-8,7,0,7);g.fill();g.fillStyle=P.l;g.beginPath();g.arc(5,-10,2.4,0,7);g.fill();for(let i=0;i<4;i++){g.fillStyle=P.k;g.fillRect(-12+i*7,20,3,14)}}
