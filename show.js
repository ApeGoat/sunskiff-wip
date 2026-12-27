'use strict';
{
const $=i=>document.getElementById(i),cv=$('c'),tv=$('tv'),snap=/snap/.test(location.hash);
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:snap});
if(!gl){$('lead').textContent='This needs WebGL 2, which this browser does not offer. Try Safari or Chrome.';throw new Error('no webgl2')}
const BG='#0b0a0c',INK='#f1e6cb',BLU='#2b67ff',YEL='#ffd800';
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
// ---- GL plumbing
function prog(fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
const PW=prog(WORLD),PP=prog(PICK),PS=prog(SHOW);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
function tex(f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,f);return t}
const up=(t,c,flip=true)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)};
const tW=tex(gl.NEAREST),tP=tex(gl.NEAREST),tA=tex(gl.LINEAR),tV=tex(gl.NEAREST),tC=tex(gl.LINEAR),tU=tex(gl.LINEAR),tF=tex(gl.LINEAR),fW=gl.createFramebuffer(),fP=gl.createFramebuffer();
// ---- characters: ordinary ones, invented ones, and 2x3 blocks
const SETS={1:" .,-~_=:;'`\"^\\/",2:" .:|!iIlH#+[]{}TLFEB%=/\\-_",4:" .oO0@8&%()cCDQG<>~-",8:" .*+x%#@/\\|-<>^vXW=$",16:" .:+*oO@'`-~=%"};
const list=[...new Set(Object.values(SETS).join(''))],ALIEN=22,GW=20,GH=36,AC=16;
const N=list.length+ALIEN+64;const AR=Math.ceil(N/AC);
function rnd(s){let x=Math.sin(s*127.1+3.7)*43758.5453;return x-Math.floor(x)}
function alien(g,i,x,y,w,h,col){ // same stroke skeleton for the set pieces and the TV captions
 const px=[.18,.5,.82],py=[.16,.5,.84];g.save();g.translate(x,y);g.strokeStyle=g.fillStyle=col;g.lineWidth=w*.15;g.lineCap='butt';g.lineJoin='miter';let s=i*7+1;
 const a=Math.floor(rnd(s)*3);g.beginPath();g.moveTo(px[a]*w,py[0]*h);g.lineTo(px[a]*w,py[2]*h);g.stroke();
 const k=Math.floor(rnd(s+1)*3);g.beginPath();g.moveTo(px[0]*w,py[k]*h);g.lineTo(px[2]*w,py[k]*h);g.stroke();
 if(rnd(s+2)>.45){g.beginPath();g.arc(px[(a+1)%3]*w,py[(k+1)%3]*h,w*.15,0,7);g.fill()}
 if(rnd(s+3)>.5){g.beginPath();g.arc(w*.5,py[k]*h,w*.3,k===2?Math.PI:0,k===2?0:Math.PI);g.stroke()}
 g.restore()}
{const a=document.createElement('canvas');a.width=GW*AC;a.height=GH*AR;const g=a.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,a.width,a.height);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 31px Menlo,"DejaVu Sans Mono",Consolas,monospace';
 const mask=[];
 for(let i=0;i<N;i++){const x=i%AC*GW,y=Math.floor(i/AC)*GH;g.save();g.beginPath();g.rect(x,y,GW,GH);g.clip();let m=0;
  if(i<list.length){g.fillText(list[i],x+GW/2,y+GH/2+1);for(const k in SETS)if(SETS[k].includes(list[i]))m|=+k}
  else if(i<list.length+ALIEN){alien(g,i,x,y,GW,GH,'#fff');m=2|8;}
  else{const b=i-list.length-ALIEN;for(let k=0;k<6;k++)if(b>>k&1)g.fillRect(x+k%2*GW/2,y+Math.floor(k/2)*GH/3,GW/2,GH/3);m=32}
  g.restore();mask.push(m)}
 const v=new Uint8Array(N*2*4),d=g.getImageData(0,0,a.width,a.height).data,den=[];let mx=0;
 for(let i=0;i<N;i++){const x=i%AC*GW,y=Math.floor(i/AC)*GH,e=[];for(let k=0;k<6;k++){let s=0;for(let q=0;q<GH/3;q++)for(let p=0;p<GW/2;p++)s+=d[((y+Math.floor(k/2)*GH/3+q)*a.width+x+k%2*GW/2+p)*4];e.push(s/(255*GW*GH/6));}den.push(e);if(i<list.length)mx=Math.max(mx,...e)}
 for(let i=0;i<N;i++){const s=i<N-64?1/mx:1;for(let k=0;k<6;k++)v[((k<3?0:N)+i)*4+k%3]=Math.min(255,den[i][k]*s*255);v[i*4+3]=255;v[(N+i)*4+3]=mask[i]}
 up(tA,a,false);gl.bindTexture(gl.TEXTURE_2D,tV);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,2,0,gl.RGBA,gl.UNSIGNED_BYTE,v)}
// ---- size
let qual=1,slowF=0,W=0,HH=0,cols=0,rows=0,uiAt=-9;const mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]};
const[cc,cg]=mk(),[uc,ug]=mk(),[fc,fg]=mk();
function size(){const w=tv.clientWidth,h=tv.clientHeight;if(!w||!h)return;const k=Math.min(devicePixelRatio||1,3,1500/w);W=Math.round(w*k);HH=Math.round(h*k);cv.width=W;cv.height=HH;uc.width=W;uc.height=HH;cc.width=Math.round(W*.75);cc.height=Math.round(HH*.75);
 cols=Math.round(200*qual);rows=Math.max(20,Math.round(cols*HH/W/1.8));fc.width=cols*2;fc.height=rows*3;
 for(const[t,f,a,b]of[[tW,fW,cols*2,rows*3],[tP,fP,cols,rows]]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,a,b,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)}uiAt=-9}
// ---- camera: high, a little to the right, looking ahead across the open desert
let cam,ce=null,ca=null;function setCam(e,a,F){const n=v=>V3.mul(v,1/V3.len(v)),f=n(V3.sub(a,e)),r=n([f[2],0,-f[0]]),u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];cam={e,f,r,u,F}}
function pj(p,w,h){const d=V3.sub(p,cam.e),t=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2],z=t(cam.f);return[w/2+t(cam.r)*cam.F/z*h/2,h/2-t(cam.u)*cam.F/z*h/2,z]}
// ---- bodies to screen
const TONE={k:'#050505',s:'#4a4a4a',m:'#8c8c8c',l:'#ffffff',w:'#ffffff'};
function drawPrims(list,acc,flash){const w=cc.width,h=cc.height,col=f=>flash?'#fff':(f==='a'?acc:TONE[f]),items=[];
 for(const o of list){if(o.t==='c'){const a=pj(o.a,w,h),b=pj(o.b,w,h);if(a[2]<1||b[2]<1)continue;items.push({o,a,b,d:Math.min(a[2],b[2])*.5+Math.max(a[2],b[2])*.5+(o.z||0)})}else if(o.t==='d'){const a=pj(o.a,w,h);if(a[2]<1)continue;items.push({o,a,d:a[2]+(o.z||0)})}else{const p=o.pts.map(q=>pj(q,w,h));if(p.some(q=>q[2]<1))continue;items.push({o,p,d:p.reduce((s,q)=>s+q[2],0)/p.length+(o.z||0)})}}
 items.sort((x,y)=>y.d-x.d);const K=list.S*cam.F*h/2,ol=Math.max(1.5,h/330);
 const caps=(a,b,r1,r2,g)=>{const x=b[0]-a[0],y=b[1]-a[1],L=Math.hypot(x,y),g2=Math.atan2(y,x);cg.beginPath();if(L<.5)cg.arc(a[0],a[1],Math.max(r1,r2)+g,0,7);else{cg.arc(a[0],a[1],r1+g,g2+Math.PI/2,g2-Math.PI/2);cg.arc(b[0],b[1],r2+g,g2-Math.PI/2,g2+Math.PI/2)}cg.closePath();cg.fill()};
 const loop=(p,g)=>{cg.beginPath();p.forEach((q,i)=>i?cg.lineTo(q[0],q[1]):cg.moveTo(q[0],q[1]));cg.closePath();if(g){cg.lineWidth=g*2;cg.lineJoin='round';cg.stroke()}cg.fill()};
 for(const pass of[0,1])for(const it of items){const o=it.o;if(o.t==='c'){const r1=Math.max(o.r1*K/it.a[2],h/560),r2=Math.max(o.r2*K/it.b[2],h/560);cg.fillStyle=pass?col(o.f):'#050505';caps(it.a,it.b,r1,r2,pass?0:ol);
   if(pass&&(o.f==='m'||o.f==='s')&&r1>h/190){cg.fillStyle=flash?'#fff':o.f==='m'?'#fff':'#8c8c8c';caps([it.a[0]+r1*.62,it.a[1]-r1*.5],[it.b[0]+r2*.62,it.b[1]-r2*.5],r1*.2,r2*.2,0)}}
  else if(o.t==='d'){const r=Math.max(o.r*K/it.a[2],h/480);cg.fillStyle=pass?col(o.f):'#050505';cg.beginPath();cg.arc(it.a[0],it.a[1],r+(pass?0:ol),0,7);cg.fill();if(pass&&o.core){cg.fillStyle='#fff';cg.beginPath();cg.arc(it.a[0],it.a[1],o.core*K/it.a[2],0,7);cg.fill()}}
  else{cg.fillStyle=pass?col(o.f):'#050505';cg.strokeStyle='#050505';loop(it.p,pass?0:ol);if(pass&&o.e){cg.strokeStyle=col(o.e);cg.lineWidth=Math.max(1.4,h/330);cg.stroke()}}}}
// cloth: chains that trail behind, pushed by speed and by every turn
class Cloth{constructor(n,l){this.p=Array.from({length:n},(_,i)=>[0,0,-i*l]);this.v=this.p.map(q=>q.slice());this.l=l}
 step(root,mv,t,dt,ph,fall){const P=this.p,O=this.v;for(let i=0;i<P.length;i++){for(const A of[P,O]){A[i][0]+=mv[0];A[i][1]+=mv[1];A[i][2]+=mv[2]}}P[0]=root.slice();const n=Math.max(1,Math.round(dt/.016)),h=dt/n;for(let k=0;k<n;k++){for(let i=1;i<P.length;i++){const q=P[i],o=O[i],g=Math.sin(t*11-i*.9+ph);const nx=q[0]+(q[0]-o[0])*.86+g*22*h*h*(1+i*.35),ny=q[1]+(q[1]-o[1])*.86+(-fall+Math.sin(t*14-i*.8+ph)*17)*h*h,nz=q[2]+(q[2]-o[2])*.86-52*h*h;O[i]=q;P[i]=[nx,ny,nz]}
   for(let it=0;it<4;it++)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=V3.sub(b,a),L=V3.len(d)||1,m=(L-this.l)/L;P[i]=V3.sub(b,V3.mul(d,i===1?m:m*.6));if(i>1)P[i-1]=V3.add(a,V3.mul(d,m*.4))}P[0]=root.slice()}}}
const scarf=new Cloth(11,.62);let pz0=null;
function strip(A,B,f,taper){const w=cc.width,h=cc.height,a=[],b=[];for(let i=0;i<A.length;i++){const p=pj(A[i],w,h),q=pj(B[i],w,h);if(p[2]<1||q[2]<1)return;a.push(p);b.push(q)}const e=a.length-1,tip=[];for(let k=1;k<5;k++){const u=k/5,m=k%2?1:-.5,x=a[e][0]+(b[e][0]-a[e][0])*u,y=a[e][1]+(b[e][1]-a[e][1])*u;tip.push([x+(a[e][0]-a[e-1][0])*m,y+(a[e][1]-a[e-1][1])*m])}
 const all=[...a,...tip,...b.reverse()];cg.beginPath();all.forEach((q,i)=>i?cg.lineTo(q[0],q[1]):cg.moveTo(q[0],q[1]));cg.closePath();cg.lineJoin='round';cg.strokeStyle='#050505';cg.lineWidth=h/130;cg.stroke();cg.fillStyle=f;cg.fill()}
// ---- game state around the rules
let G=newGame(7),demo=true,running=false,T=0,bank=500,book=newBook(500),drone=1,seed=Date.now()%99991+1,finK=0,parts=[],rings=[],trailP=[],trailR=[],tips=[],closeUp=0,closeOn='r',storm=0,shownRes=false,played=0;
try{bank=+(localStorage.getItem('sunskiff-bank')||500)||500;drone=+(localStorage.getItem('sunskiff-drone')||1);played=+(localStorage.getItem('sunskiff-rides')||0)}catch(e){}
const save=()=>{try{localStorage.setItem('sunskiff-bank',bank);localStorage.setItem('sunskiff-drone',drone);localStorage.setItem('sunskiff-rides',played)}catch(e){}};
// ---- sound, made on the spot
let ac=null,mute=false,master;const snd=(f,d,v,type='square',to)=>{if(!ac||mute)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d)};
let nb;const noise=(d,v,f)=>{if(!ac||mute)return;const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type='lowpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(60,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(q);q.connect(g);g.connect(master);s.start(t);s.stop(t+d)};
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){ac=null}}
let beepAt=0,beatAt=0,beatN=0;function hum(){const p=G.p;if(G.mode!=='play'||demo)return;if(p.low&&T>beepAt){snd(1250,.07,.16);beepAt=T+Math.max(.07,.34*(1-p.fuse))}else if(!p.low&&p.fuse>.05&&T>beepAt){snd(880,.05,.05);beepAt=T+1.4-p.fuse}
 if(T>beatAt){beatAt=T+.17;const k=beatN++%16,ph=G.r.phase;if(k%4===0)snd(95,.14,.3,'sine',42);if(ph&&k%8===4)noise(.09,.13,3500);const n=[55,55,65.4,55,49,55,73.4,65.4][k>>1];if(k%2===0||ph>1)snd(n*(ph===2&&k%4===3?2:1),.13,.07,'sawtooth')}}
// ---- effects
const spark=(x,y,z,n,c,sp=9)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,e=Math.random();parts.push({p:[x,y,z],v:[Math.cos(a)*sp*e,Math.random()*sp*.8,Math.sin(a)*sp*e+REF],t:0,l:.35+Math.random()*.5,c})}};
function events(){for(const e of G.ev){const k=Array.isArray(e)?e[0]:e,x=e[1],z=e[2],q=demo?()=>{}:(...a)=>snd(...a),nz=demo?()=>{}:(...a)=>noise(...a);
 if(k==='graze'){spark(x,ground(x,z)+2,z,4,'#fff',5);q(1500+G.graze%8*110,.05,.05,'triangle')}else if(k==='hit'){spark(G.p.x,ground(G.p.x,G.p.z)+3,G.p.z,40,'#fff',14);rings.push({x:G.p.x,z:G.p.z,t:0,c:'#00f',s:14});q(180,.35,.25,'sawtooth',40);nz(.3,.3,1800)}
 else if(k==='boost'){q(110,.7,.22,'sawtooth',520);nz(.6,.25,2400);spark(G.p.x,ground(G.p.x,G.p.z)+.6,G.p.z-3,26,'#00f',12)}else if(k==='throw'){q(500,.25,.14,'sawtooth',1500)}else if(k==='hitR'){spark(x,ground(x,z)+8,z,70,'#f00',20);rings.push({x,z,t:0,c:'#00f',s:26},{x,z,t:-.1,c:'#fff',s:20});q(320,.5,.22,'square',60);nz(.5,.4,2600)}
 else if(k==='stagger'){closeUp=0;spark(G.r.x,ground(G.r.x,G.r.z)+7,G.r.z,120,'#f00',24);for(let i=0;i<4;i++)rings.push({x:G.r.x,z:G.r.z,t:-i*.12,c:i%2?'#fff':'#00f',s:38});nz(1.4,.6,2600);q(120,1.2,.35,'sawtooth',30)}
 else if(k==='killok'){q(660,.1,.2);q(1320,.3,.2,'triangle')}else if(k==='killmiss')q(160,.4,.25,'sawtooth',60);else if(k==='stab'){spark(x,ground(x,z)+9,z,90,'#fff',26);nz(.5,.6,5000);q(1500,.4,.2,'sawtooth',80)}else if(k==='grind')spark(x,ground(x,z)+.5,z,5,Math.random()<.5?'#f00':'#fff',9)
 else if(k==='phase'){closeUp=1;closeOn='r';for(let i=0;i<4;i++)rings.push({x:G.r.x,z:G.r.z,t:-i*.12,c:i%2?'#fff':'#f00',s:42});nz(1.2,.6,3000);q(90,1,.4,'sine',30)}
 else if(k==='boomR'||k==='boomP'){const o=k==='boomR'?G.r:G.p;closeUp=1;closeOn=k==='boomR'?'r':'p';spark(o.x,ground(o.x,o.z)+4,o.z,160,k==='boomR'?'#f00':'#00f',30);for(let i=0;i<5;i++)rings.push({x:o.x,z:o.z,t:-i*.13,c:i%2?'#fff':k==='boomR'?'#f00':'#00f',s:55});nz(2,.8,4000);q(70,1.5,.5,'sine',24)}
 else if(k==='scrape'){spark(x,ground(x,z)+3,z,18,'#fff',10);q(700,.2,.12,'triangle',1400)}else if(k==='worm')nz(1.4,.45,500);else if(k==='laser')q(1800,.35,.16,'sawtooth',200);else if(k==='warn')q(620,.12,.08);else if(k==='pew')q(420,.09,.035,'square',210);else if(k==='spark')spark(x,ground(x,z)+1.5,z,3,'#f00',5)}
 G.ev.length=0}
function word(g,seed,n,x,y,h,col){for(let i=0;i<n;i++)alien(g,Math.floor(rnd(seed*13+i)*60)+90,x+i*h*.62,y,h*.55,h,col);return n*h*.62}
function face(g,who,x,y,s){const C=CAST[0],h=who?C.hr:C.hy,k=s/62;g.save();g.beginPath();g.rect(x,y,s,s);g.clip();g.fillStyle=who?YEL:BLU;g.fillRect(x,y,s,s);g.translate(x+s*.5-h[0]*k,y+s*.54-h[1]*k);g.scale(k,k);C[who?'rival':'you'](g,1.2,{lean:0,charge:0,hurt:0},{k:'#0b0a0c',s:'#2a2826',m:'#8d8675',l:INK,a:who?YEL:BLU});g.restore()}
const MONO='"Martian Mono",ui-monospace,Menlo,"DejaVu Sans Mono",monospace';
function drawUI(){const u=HH/100,g=ug,p=G.p,r=G.r,dk='#0b0b0a',lt=INK,t=T;let tip='';g.clearRect(0,0,W,HH);if(!demo||snap){
 const wB=Math.min(W*.3,u*58),fh=u*12,x0=Math.max(u*5,W*.03),y0=u*5;
 const side=(who,x)=>{const col=who?YEL:BLU;g.fillStyle=dk;g.fillRect(x-u,y0-u,wB+u*2,fh+u*2);const fx=who?x+wB-fh:x;face(g,who,fx,y0,fh);const bx=who?x+u*1.5:x+fh+u*1.5,bw=wB-fh-u*3;word(g,who?5:2,who?9:7,bx,y0+u*.5,u*4.6,lt);
  const n=12,sw=bw/n,left=who?(2-r.phase)*4+(r.dead?0:r.hp):Math.ceil((1-p.fuse)*12);for(let i=0;i<n;i++){const on=who?i>=n-left:i<left;g.fillStyle=on?(!who&&p.low&&t%.2<.1?'#fff':col):lt;g.globalAlpha=on?1:.18;g.fillRect(bx+i*sw,y0+u*6.6,sw-u*(who&&i%4===3?1.1:.5),u*5.6)}g.globalAlpha=1};
 side(0,x0);side(1,W-x0-wB);
 // speed, with the line you must not drop under
 const cw=W-2*(x0+wB)-u*8,cx=W/2-cw/2,vx=v=>cx+cw*clamp((v-10)/40,0,1),yb=y0+u*6.4;g.fillStyle=dk;g.fillRect(cx-u*2,y0-u,cw+u*4,fh+u*2);for(let i=0;i<30;i++){const v=10+40*i/30,bad=v<LINE-.5,on=v<p.v;g.fillStyle=bad?(p.low&&t%.24<.12?'#fff':YEL):BLU;g.globalAlpha=on?1:.22;g.fillRect(vx(v),yb,cw/30-u*.35,u*5)}g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(vx(LINE)-u*.4,yb-u*2,u*.8,u*8.4);g.font='700 '+u*4.4+'px '+MONO;g.textBaseline='top';g.textAlign='left';g.fillText(Math.round(p.v*10)+'',cx,y0+u*.6);{const sw=cw*.42,sx=cx+cw-sw,sy=y0+u*2.9,rd=p.charge>=1;g.fillStyle=lt;g.globalAlpha=.22;g.fillRect(sx,sy-u*.4,sw,u*.8);g.globalAlpha=1;g.fillStyle=rd&&t%.3<.15?'#fff':BLU;g.fillRect(sx,sy-u*.4,sw*p.charge,u*.8);const e=sx+sw*p.charge;poly(g,[e-u*2.6,sy-u*1.5,e,sy,e-u*2.6,sy+u*1.5])}
 g.textAlign='center';if(p.low&&G.mode==='play'){const f=t%.2<.1;g.fillStyle=f?YEL:dk;g.fillRect(0,HH-u*11,W,u*11);g.fillStyle=f?dk:YEL;g.font='700 '+u*8+'px '+MONO;g.fillText('TOO SLOW',W/2,HH-u*10);return}
 else if(!demo&&played<3&&G.mode==='play'){const touch=lastTouch,m=book.offer&&book.won+book.lost<2?(touch?'Your software found a bet. Tap the card, then make it happen':'Your software found a bet. Press E, then make it happen'):r.act==='ring'?'Get between the white lines. That is the gap in the circle':G.t<4.5?(touch?'Slide your left thumb to move':'Left and right to move'):G.t<9?touch?'Your speed is always sinking. Hold BOOST to push it back up':'Your speed is always sinking. Hold SPACE to push it back up':G.t<14?'Slower turns tighter. Stay just above the line, never under it':p.charge>=1?'Spear ready. Get in line with the Weaver to throw it':G.t<20?'Let bullets skim past you to charge your spear':'';if(m){g.font='700 '+u*3.9+'px '+MONO;tip=m}}}
 g.fillStyle=dk;g.fillRect(0,HH-u*(tip?8:5.6),W,u*8);if(tip){g.fillStyle=lt;g.textAlign='center';g.textBaseline='top';g.font='700 '+u*4.2+'px '+MONO;g.fillText(tip,W/2,HH-u*6.3);return}g.save();g.translate(-(t*u*7)%(u*150),0);for(let i=0;i<Math.ceil(W/(u*50))+4;i++){const x=i*u*50;word(g,(i%3)*4+40,11,x,HH-u*4.9,u*4.2,lt);poly(g,[x+u*35,HH-u*4.4,x+u*39,HH-u*2.8,x+u*35,HH-u*1.2],i%3===1?YEL:BLU)}g.restore()}
const line=(a,b,w,c)=>{if(a[2]<.8||b[2]<.8)return;fg.strokeStyle=c;fg.lineWidth=w;fg.lineCap='round';fg.beginPath();fg.moveTo(a[0],a[1]);fg.lineTo(b[0],b[1]);fg.stroke()};
function trail(L,c,w0){const w=fc.width,h=fc.height;let P=null;for(let i=L.length-1;i>=0;i--){const q=L[i],age=(L.length-1-i),wd=w0+age*.03,y=ground(q[0],q[1])+.1,a=pj([q[0]-wd,y,q[1]],w,h),b=pj([q[0]+wd,y,q[1]],w,h);if(a[2]<1.2||b[2]<1.2)break;if(P){const j=(.6+.4*rnd(i+Math.floor(q[1])))*(1-age/90);fg.fillStyle=c==='b'?`rgb(0,0,${255*j})`:`rgb(${255*j},0,0)`;poly(fg,[P[0][0],P[0][1],P[1][0],P[1][1],b[0],b[1],a[0],a[1]]);fg.fill()}P=[a,b]}}
// ---- one frame
let aimAt=[.5,.4],Y,Rv;function bodies(dt){const p=G.p,r=G.r,sd=dt*G.slow;poseYou(you3,G,sd);poseRiv(riv3,G,sd);Y=buildYou(you3,G);Rv=buildRiv(riv3,G);Y.list.S=1.6;Rv.list.S=3.1;tips=Rv.tips;closeUp=Math.max(0,closeUp-dt/(G.mode==='play'?1.35:4.5));finK+=((G.fin?1:0)-finK)*Math.min(1,dt*4);
 const mv=pz0===null?[0,0,0]:[0,0,p.z-pz0];if(pz0!==null&&Math.abs(mv[2])>20)mv[2]=0;pz0=p.z;if(sd>0){scarf.step(Y.neck,mv,G.t,sd,0,9);}}
function frame(dt){
 bodies(dt);const p=G.p,r=G.r;const k=smooth(0,.25,closeUp)*.8,o=closeOn==='r'?r:p,oy=ground(o.x,o.z);
 let e=[p.x*.74+5.5,13.4,p.z-18.5],a=[p.x*.74-1,3.4,p.z+18];if(k>0){e=V3.mix(e,[o.x+10,oy+5,o.z-(closeOn==='r'?17:13)],k);a=V3.mix(a,[o.x,oy+(closeOn==='r'?6.5:3),o.z],k)}
 if(finK>.01&&G.fin){const f=G.fin,m=V3.mix([p.x,0,p.z],[r.x,0,r.z],f.k==='worm'&&f.st==='act'?.85:.5),gy=ground(m[0],m[2]),act=f.st==='act'&&f.ok,w=act?{worm:1.4,spear:1.12,drag:.8}[f.k]:1,ly=act?{worm:7,spear:9.5,drag:3.5}[f.k]:6.5;e=V3.mix(e,[m[0]+15*w,gy+7*w,m[2]-17*w],finK*.95);a=V3.mix(a,[m[0]-1,gy+ly,m[2]],finK*.95)}
 const ez=e[2]-p.z,az=a[2]-p.z;if(!ce||snap){ce=[e[0],e[1],ez];ca=[a[0],a[1],az]}else{const q=1-Math.exp(-dt*7);ce=V3.mix(ce,[e[0],e[1],ez],q);ca=V3.mix(ca,[a[0],a[1],az],q)}
 const sh=G.kick*.35,E=[ce[0]+Math.sin(T*71)*sh,Math.max(ce[1]+Math.sin(T*83)*sh,ground(ce[0],ce[2]+p.z)+1.5),ce[2]+p.z];setCam(E,[ca[0],ca[1],ca[2]+p.z],1.3-p.boost*.14);
 const cw=cc.width,ch=cc.height,fw=fc.width,fh=fc.height;cg.clearRect(0,0,cw,ch);fg.globalCompositeOperation='source-over';fg.fillStyle='#000';fg.fillRect(0,0,fw,fh);
 trail(trailR,'r',1.3);trail(trailP,'b',.7);
 for(const l of G.lasers){const y=q=>ground(l.x,q);let P=null;for(let i=0;i<14;i++){const z=p.z-4+i*5,b=pj([l.x,y(z)+(l.hot?1:.15),z],fw,fh);if(P){if(l.hot){line(P,b,Math.max(1.5,150/b[2]*fh/170),'#f00');line(P,b,Math.max(1,50/b[2]*fh/170),'#fff')}else if((T*8+i)%2<1.2)line(P,b,1.5,'#f00')}P=b}if(l.hot&&tips[0])line(pj(tips[0],fw,fh),pj([l.x,2,r.z],fw,fh),2,'#fff')}
 for(const w of G.worms)if(w.t<2.6)for(const f of[-1,1])for(let i=0;i<3;i++){const q=(w.t*1.4+i/3)%1,R0=1+q*5.5,x=w.x+f*13;fg.strokeStyle=i?'#f00':'#fff';fg.lineWidth=1.6;fg.beginPath();let on=false;for(let n=0;n<=20;n++){const g=n/20*TAU,xx=x+Math.cos(g)*R0,zz=w.z+Math.sin(g)*R0,s=pj([xx,ground(xx,zz)+.2,zz],fw,fh);if(s[2]<1){on=false;continue}on?fg.lineTo(s[0],s[1]):fg.moveTo(s[0],s[1]);on=true}fg.stroke()}
 if(r.act==='ring'&&r.gx!==undefined&&!r.dead)for(const e of[-3.2,3.2]){let P=null;for(let i=0;i<=16;i++){const u=i/16,x=r.x+(r.gx+e-r.x)*u,z=r.z-2+(p.z-3-r.z)*u,b=pj([x,ground(x,z)+.15,z],fw,fh);if(P&&(i+Math.floor(T*14))%3)line(P,b,1.4+u*2.2,'#fff');P=b}}
 for(const q of rings){if(q.t<0)continue;const R0=q.s*(1-Math.pow(1-q.t/.9,3));fg.strokeStyle=q.c;fg.lineWidth=Math.max(.6,(1-q.t/.9)*9);fg.beginPath();let on=false;for(let n=0;n<=30;n++){const g=n/30*TAU,xx=q.x+Math.cos(g)*R0,zz=q.z+Math.sin(g)*R0,s=pj([xx,ground(xx,zz)+.6,zz],fw,fh);if(s[2]<1){on=false;continue}on?fg.lineTo(s[0],s[1]):fg.moveTo(s[0],s[1]);on=true}fg.stroke()}
 for(const q of parts){const s=pj(q.p,fw,fh),b=pj(V3.sub(q.p,V3.mul([q.v[0],q.v[1],q.v[2]-REF],.05)),fw,fh);if(s[2]>1&&b[2]>1)line(s,b,Math.max(1.2,26/s[2]*fh/170),q.c)}
 if(r.act&&r.at<.7&&!r.dead&&r.stun<=0)for(let i=0;i<26;i++){const g=rnd(i)*TAU,u=1-(rnd(i+40)+T*2)%1,q=tips[i%Math.max(1,tips.length)];if(!q)break;const s=pj(V3.add(q,[Math.cos(g)*u*5,Math.sin(g)*u*5,0]),fw,fh);fg.fillStyle=u<.4?'#fff':'#f00';fg.fillRect(s[0],s[1],2,2)}
 // things in depth order: far bullets, the Weaver, near bullets, you
 const shot=b=>{const y=ground(b.x,b.z),s=pj([b.x,y+1.5,b.z],cw,ch);if(s[2]<2)return;const R0=Math.max(b.r*1.12*cam.F/s[2]*ch/2,ch/150);cg.fillStyle='#050505';cg.beginPath();cg.arc(s[0],s[1],R0*1.35,0,7);cg.fill();cg.fillStyle=YEL;cg.beginPath();cg.arc(s[0],s[1],R0,0,7);cg.fill();cg.fillStyle='#fff';cg.beginPath();cg.arc(s[0],s[1],R0*.5,0,7);cg.fill();const g=pj([b.x,y+.1,b.z],fw,fh);fg.fillStyle='#a00';fg.fillRect(g[0]-1.5,g[1]-.5,3,1.5)};
 const S=G.shots.slice().sort((x,y)=>y.z-x.z);for(const b of S)if(b.z>=r.z)shot(b);if(!(r.dead>2.2)&&!r.gone)drawPrims(Rv.list,YEL,r.hurtT<.09);for(const b of S)if(b.z<r.z&&b.z>=p.z)shot(b);
 for(const q of G.spears){const y=mixn(4,7,Math.min(1,q.t*1.5)),a1=pj([q.x,ground(q.x,q.z)+y,q.z],cw,ch),b1=pj([q.x,ground(q.x,q.z)+y,q.z-5],cw,ch);if(a1[2]>1&&b1[2]>1){for(const[w,c]of[[ch/42,'#050505'],[ch/60,BLU],[ch/170,'#fff']]){cg.strokeStyle=c;cg.lineWidth=w*Math.min(1.6,22/a1[2]);cg.lineCap='round';cg.beginPath();cg.moveTo(b1[0],b1[1]);cg.lineTo(a1[0],a1[1]);cg.stroke()}line(pj([q.x,ground(q.x,q.z)+y,q.z],fw,fh),pj([q.x,ground(q.x,q.z)+y,q.z-14],fw,fh),3,'#00f')}}
 const blink=p.inv>0&&G.mode==='play'&&T%.16<.06;if(!(p.dead>2.4)&&!blink){const off=scarf.p.map((q,i)=>V3.add(q,[.12,-.5-i*.02,0]));drawPrims(Y.list,BLU,p.hurtT<.07);strip(scarf.p,off,BLU)}
 for(const b of S)if(b.z<p.z)shot(b);
 if(G.fin&&G.fin.rope){const a1=pj(Y.hand,cw,ch),b1=pj(Rv.W([0,3.1,0]),cw,ch);if(a1[2]>1&&b1[2]>1)for(const[w,c]of[[ch/70,'#050505'],[ch/130,BLU]]){cg.strokeStyle=c;cg.lineWidth=w;cg.beginPath();cg.moveTo(a1[0],a1[1]);cg.quadraticCurveTo((a1[0]+b1[0])/2,(a1[1]+b1[1])/2+ch*.03,b1[0],b1[1]);cg.stroke()}}
 if(G.fin&&G.fin.st==='aim'&&!r.gone){const c=pj(Rv.W([0,3.2,0]),1,1);aimAt=[c[0]*(HH/W)+.5-(HH/W)*.5,c[1]]}
 // fuse ring round the rider when it is burning
 if(p.fuse>.04&&G.mode==='play'){const s=pj([p.x,ground(p.x,p.z)+3,p.z],cw,ch),R0=ch*.135;cg.lineWidth=ch/90;cg.lineCap='butt';cg.strokeStyle=p.low&&T%.16<.08?'#fff':YEL;cg.beginPath();cg.arc(s[0],s[1],R0,-Math.PI/2,-Math.PI/2+TAU*p.fuse);cg.stroke()}
 if(T-uiAt>.07||T<uiAt){uiAt=T;drawUI();up(tU,uc)}up(tC,cc);up(tF,fc);
 // passes
 const bind=(u,t,n)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,n)};const zb=Math.floor(p.z/248)*0;
 gl.useProgram(PW.p);gl.bindFramebuffer(gl.FRAMEBUFFER,fW);gl.viewport(0,0,cols*2,rows*3);let U=PW.u;gl.uniform3fv(U.cp,cam.e);gl.uniform3fv(U.cr,cam.r);gl.uniform3fv(U.cu,cam.u);gl.uniform3fv(U.cf,cam.f);gl.uniform1f(U.F,cam.F);gl.uniform1f(U.asp,W/HH);gl.uniform1f(U.T,T%600);gl.uniform1f(U.sk,G.sky);gl.uniform1i(U.ch,2);
 const rk=new Float32Array(32);G.rocks.slice(0,8).forEach((q,i)=>rk.set([q.x,q.z,q.r,q.h],i*4));gl.uniform4fv(U['rk[0]'],rk);const wm=new Float32Array([0,0,-40,0,0,0,-40,0]);G.worms.slice(0,2).forEach((q,i)=>wm.set([q.x,q.z,q.up,0],i*4));gl.uniform4fv(U['wm[0]'],wm);gl.uniform4fv(U['sh2[0]'],[p.x-1,p.z-.8,1.6,2.6,r.x-1.4,r.z-1,3.2,3.4]);bind(U.fx,tF,0);bind(U.crew,tC,1);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.useProgram(PP.p);gl.bindFramebuffer(gl.FRAMEBUFFER,fP);gl.viewport(0,0,cols,rows);U=PP.u;bind(U.w,tW,0);bind(U.gv,tV,1);gl.uniform1i(U.N,N);gl.uniform1i(U.ch,2);gl.uniform1f(U.storm,storm);gl.uniform1f(U.T,T);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.useProgram(PS.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,HH);U=PS.u;bind(U.pk,tP,0);bind(U.at,tA,1);bind(U.crew,tC,2);bind(U.ui,tU,3);bind(U.fx,tF,4);gl.uniform3fv(U.cr,cam.r);gl.uniform3fv(U.cu,cam.u);gl.uniform3fv(U.cf,cam.f);gl.uniform1f(U.F,cam.F);gl.uniform1f(U.sk,G.sky);gl.uniform1fv(U['tn[0]'],[...'#%HB/=:'].map(c=>list.indexOf(c)));gl.uniform2f(U.blk,512,Math.round(512*HH/W/1.2));gl.uniform2f(U.grid,cols,rows);gl.uniform2f(U.res,W,HH);gl.uniform2f(U.atl,AC,AR);gl.uniform1f(U.T,T);gl.uniform1f(U.kick,Math.max(0,G.kick-.12,G.p.boost*.1));gl.uniform1f(U.wipe,0);gl.uniform1i(U.ch,2);for(const[k,v]of[['bg',BG],['ink',INK],['cy',BLU],['cr2',YEL],['ground','#8b7f68']])gl.uniform3fv(U[k],rgb(v));gl.drawArrays(gl.TRIANGLES,0,3)}
// ---- advance
const keys={},stick={id:null,x:0,y:0,sx:0,sy:0};let hold=null,lastTouch=matchMedia('(pointer:coarse)').matches;
function input(){let x=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),y=0;if(stick.id!==null){x=stick.sx}return{x,y,boost:hold!==null||!!keys.Space||!!keys.ShiftLeft||!!keys.ShiftRight||!!keys.ArrowUp||!!keys.KeyW}}
let trAt=0;function advance(dt,inp){step(G,inp,dt);events();const s=dt*G.slow;for(const q of parts){q.t+=s;q.v[1]-=20*s;q.p=V3.add(q.p,V3.mul(q.v,s))}parts=parts.filter(q=>q.t<q.l);if(parts.length>420)parts.splice(0,parts.length-420);for(const q of rings)q.t+=s;rings=rings.filter(q=>q.t<.9);
 trAt+=s;if(trAt>.028){trAt=0;trailP.push([G.p.x,G.p.z-2]);trailR.push([G.r.x,G.r.z]);if(trailP.length>62)trailP.shift();if(trailR.length>80)trailR.shift()}
 const p=G.p,c=Math.abs(p.vx)/19+Math.max(0,-p.sy)*1.6;if(!p.dead&&Math.random()<c*.95*s*60*.5+.12){const side=-Math.sign(p.vx||1),y=ground(p.x,p.z);for(let i=0;i<1+c*2;i++)parts.push({p:[p.x+side*.4,y+.2,p.z-2],v:[side*(2+Math.random()*7*c)+p.vx*.3,2+Math.random()*7*c,REF-4-Math.random()*8+(p.sy<0?16:0)],t:0,l:.35+Math.random()*.35,c:Math.random()<.35?'#fff':'#00f'})}}
// ---- your betting software: a clean layer over the bad signal
// a run: three drones against a line of riders. A new drone picks up the fight at the phase the last one reached.
const CREW=3,prize=()=>100+run.fight*50,heat=()=>1+(run.fight-1)*.06;
const RIDERS=[{n:'THE WEAVER',rides:'a rolling wheel',does:'fans, circles, lasers, worms',planet:'desert'}],PLANETS=1;
let run=null,best=0;try{run=JSON.parse(localStorage.getItem('sunskiff-run')||'null');best=+(localStorage.getItem('sunskiff-best')||0);if(run&&run.live){run.live=false;run.drones--;run.lost++;if(run.drones<1)run=null}}catch(e){run=null}
const saveRun=()=>{try{run?localStorage.setItem('sunskiff-run',JSON.stringify(run)):localStorage.removeItem('sunskiff-run');localStorage.setItem('sunskiff-best',best)}catch(e){}};
const crew=()=>'[x]'.repeat(CREW-run.drones)+'[o]'.repeat(run.drones);
// the rider's file photo, turned into text
function portrait(){const w=46,h=21,c=document.createElement('canvas');c.width=w*6;c.height=h*11;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.translate(c.width*.46,c.height*1.12);g.scale(2.15,2.15);CAST[0].rival(g,1.2,{lean:0,charge:.55,hurt:0},{k:'#000',s:'#555',m:'#999',l:'#fff',a:'#ddd'});const d=g.getImageData(0,0,c.width,c.height).data;let o='';for(let y=0;y<h;y++){let l='';for(let x=0;x<w;x++){let t=0;for(let j=1;j<11;j+=3)for(let i=1;i<6;i+=2)t+=d[((y*11+j)*c.width+x*6+i)*4];l+=' .:-=+*#%@'[Math.min(9,Math.floor(t/12/256*13))]}o+=l.trimEnd()+'\n'}return o}
function den(){$('tb').textContent=bank;$('goRun').textContent=run?'Resume run':'Start a run';$('best').textContent=best?best+(best>1?' riders scrapped':' rider scrapped'):'none yet';show('title')}
function match(){audio();if(!run){if(bank<50){bank=200;save();$('loan').hidden=false}else $('loan').hidden=true;run={drones:CREW,fight:1,phase:0,lost:0,from:bank,live:false};saveRun()}const R=RIDERS[(run.fight-1)%RIDERS.length];$('pic').textContent=portrait();
 $('mh').textContent=R.n;$('mi').innerHTML=[['rides',R.rides],['attacks',R.does],['planet',R.planet],['fight',run.fight+(run.phase?', phase '+(run.phase+1)+' of 3':'')],['prize','$'+prize()],['drones',crew()]].map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('');$('go').textContent='Send drone '+drone;show('match')}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let slip=[],killBet=null,lastCard='',toastT=0;
const bar=(u,n=22)=>{const k=clamp(Math.round(u*n),0,n);return'['+'#'.repeat(k)+'.'.repeat(n-k)+']'},put=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t};
const chart=seedN=>{let v=1,o='';for(let i=0;i<26;i++){v=clamp(v+(rnd(seedN+i*3.1)-.4)*2,0,5);o+="_.-~'^"[Math.round(v)]}return o};
const win=(name,body)=>`<span class="tb"><span>${name}</span><span>_ o x</span></span>${body}`;let logL=[];const log=t=>{logL.push(t);logL=logL.slice(-2);$('log').textContent=logL.map(q=>'> '+q).join('\n')};
// text arrives the way an old machine prints it
function type(e,t){clearInterval(e._t);if(calm){e.textContent=t;return}let n=0;e.textContent='';e._t=setInterval(()=>{n+=3;e.textContent=t.slice(0,n);if(n>=t.length)clearInterval(e._t)},16)}
const show=id=>{for(const s of['title','shop','match','result'])$(s).hidden=s!==id;stick.id=hold=null;$('nub').hidden=true;$('thr').hidden=!!id;$('sw').hidden=!!id};
function toast(t,c){const e=$('toast');e.textContent=t;e.className=c;e.hidden=false;toastT=1.7;e.style.animation='none';void e.offsetWidth;e.style.animation=''}
function launch(){audio();run.live=true;saveRun();save();book=newBook(bank);G=newGame(seed=(seed*7919+Date.now())%2147483646+1,run.phase,heat());demo=false;shownRes=false;slip=[];killBet=null;lastCard='';finK=0;parts=[];rings=[];trailP=[];trailR=[];ce=null;pz0=null;closeUp=0;storm=1;show(null);uiAt=-9;for(const k in keys)keys[k]=false;$('wt').textContent='wallet - drone_'+String(drone).padStart(2,'0');logL=[];log('link up. '+(run.drones-1)+' drones spare.')}
function take(){if(accept(book,G)){snd(1100,.07,.12,'sine');snd(1650,.12,.1,'sine')}}
function kill(i){const f=G.fin;if(!f||f.st!=='pick'||f.t<.5)return;const K=KILLS[i],st=killStake();book.bank-=st;killBet={K,st};chooseKill(G,K.id,K.win);$('kills').hidden=true;snd(900,.1,.14,'sine')}
const killStake=()=>Math.min(book.bank,Math.max(50,Math.round(book.bank*.04)*10));
function software(dt){for(const e of book.ev.splice(0)){const k=Array.isArray(e)?e[0]:e;if(k==='offer'){snd(1320,.09,.1,'sine');snd(1760,.16,.1,'sine')}else if(k==='win'){slip.push([e[1].d.t,e[2]-e[1].stake,1]);toast('PAID +'+e[2],'good');log('paid +'+e[2]);[880,1100,1320,1760].forEach((f,i)=>setTimeout(()=>snd(f,.12,.12,'sine'),i*60))}else if(k==='lose'){slip.push([e[1].d.t,-e[1].stake,0]);toast('BET LOST','bad');log('lost -'+e[1].stake);snd(300,.25,.12,'sine',150)}}
 if(toastT>0&&(toastT-=dt)<=0)$('toast').hidden=true;bank=book.bank;$('bal').textContent=book.bank;
 const o=book.offer,L=book.live,c=$('card'),id=o?'o'+o.d.id+book.won+book.lost+o.stake:L?'l'+L.d.id+book.won+book.lost:'';
 if(id!==lastCard){lastCard=id;c.hidden=!id;c.className=o?'w offer':'w live';if(o)c.innerHTML=win('line_finder.sh',`<span class="bd"><span class="r"><i>${o.d.why}</i><b>x${o.x.toFixed(1)}</b></span><strong>${o.d.t}</strong><span class="ch">${chart(T)}</span><span class="cta">${lastTouch?'TAP':'[E]'} ${o.stake} -&gt; ${Math.round(o.stake*o.x)}</span><span class="tm"></span></span>`);else if(L)c.innerHTML=win('bet.running',`<span class="bd"><span class="r"><i>${L.d.why}</i><b>+${Math.round(L.stake*L.x)}</b></span><strong>${L.d.t}</strong><span class="pg"></span><span class="tm"></span></span>`)}
 if(o)put(c.querySelector('.tm'),'expires '+bar(1-o.t/5.5,17));else if(L){put(c.querySelector('.pg'),'done '+bar(L.p,20));put(c.querySelector('.tm'),'time '+bar(1-L.t/L.d.time,20))}
 const f=G.fin,ks=$('kills');if(f&&f.st==='pick'){if(ks.hidden&&f.t>.5){const st=killStake();ks.innerHTML=`<p>$ finish --bet ${st}</p>`+KILLS.map((K,i)=>`<button data-i="${i}">`+win('kill_'+(i+1),`<span class="bd"><span class="r"><strong>${K.t}</strong><b>x${K.x}</b></span><i>${K.how}</i><span class="cta">${st} -&gt; ${Math.round(st*K.x)}</span></span>`)+`</button>`).join('');ks.hidden=false;ks.querySelectorAll('button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();kill(+b.dataset.i)})}if(f.t>12){ks.hidden=true;chooseKill(G,'spear',.24)}}else if(!ks.hidden)ks.hidden=true;
 const am=$('aim');if(f&&f.st==='aim'){am.hidden=false;am.style.left=aimAt[0]*100+'%';am.style.top=aimAt[1]*100+'%';const q=Math.max(.35,1+4*(AIM-f.t)/AIM);am.firstElementChild.style.transform=`scale(${q})`;am.classList.toggle('hot',Math.abs(f.t-AIM)<=f.win);am.style.setProperty('--w',6+f.win*52+'px')}else am.hidden=true;
 if(f&&f.st==='act'&&!f.told){f.told=1;if(killBet){const v=f.ok?Math.round(killBet.st*killBet.K.x):0;book.bank+=v;slip.push([killBet.K.t,v-killBet.st,f.ok?1:0]);toast(f.ok?'CLEAN KILL +'+v:'BAD TIMING',f.ok?'good':'bad');log(f.ok?'paid +'+v:'lost -'+killBet.st)}}
 $('thr').hidden=!!f&&f.st!=='aim';$('thr').firstChild.data=f?'HIT':'BOOST'}
function endFight(){shownRes=true;played++;const won=G.mode==='won',pz=prize(),old=drone,foeN=run.fight;run.live=false;if(won){book.bank+=pz;run.fight++;run.phase=0;best=Math.max(best,run.fight-1)}else{drone++;run.drones--;run.lost++;run.phase=G.r.phase}
 bank=book.bank;save();const over=run.drones<1,net=slip.reduce((a,b)=>a+b[1],0)+(won?pz:0),total=bank-run.from;
 $('rt').textContent=won?'payout.log':over?'run_over':'no_carrier';$('rh').textContent=won?'WEAVER SCRAPPED':over?'RUN OVER':'SIGNAL LOST';
 type($('rp'),won?`Drone ${old} is still flying. $${pz} prize. The next one is faster.`:over?`That was your last drone. You scrapped ${foeN-1} rider${foeN===2?'':'s'} this run.`:`Drone ${old} blew up in phase ${G.r.phase+1} of 3. ${run.drones} left. The Weaver stays damaged.`);
 $('rl').innerHTML=slip.slice(-4).map(([t,v,ok])=>`<div><span>${t}</span><b class="${ok?'y':'n'}">${v>0?'+':''}${v}</b></div>`).join('')+`<div class="tot"><span>${over?'whole run':'this drone'}</span><b class="${(over?total:net)>=0?'y':'n'}">${(over?total:net)>0?'+':''}${over?total:net}</b></div>`;
 $('rb').textContent=bank;$('again').textContent=over?'Back to the den':won?'Find next match':'Next drone';if(over)run=null;saveRun();show('result')}
$('goRun').onclick=match;$('goShop').onclick=()=>{audio();$('sb').textContent=bank;show('shop')};$('shopBack').onclick=$('matchBack').onclick=den;$('go').onclick=launch;$('again').onclick=()=>run?match():den();$('snd').onclick=()=>{mute=!mute;$('snd').textContent=mute?'[snd off]':'[snd on]'};
$('card').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();lastTouch=e.pointerType!=='mouse';take()});
den();type($('lead'),$('lead').textContent);
// the odds scraper in the corner of his desk
setInterval(()=>{const e=$('scr');if($('title').hidden||calm&&e.textContent)return;const n=['weaver','hauler','ray','drone_'+drone,'worm','rock','close','boom'];const l=(e.textContent?e.textContent.split('\n'):[]).concat(n[Math.floor(Math.random()*n.length)].padEnd(10)+(1+Math.random()*8).toFixed(2).padStart(5)+(Math.random()<.5?'  +':'  -')+Math.floor(Math.random()*90)).slice(-6);e.textContent=l.join('\n')},260);

// ---- controls. The picture may be turned on its side, so drags are turned with it.
const turned=()=>document.body.classList.contains('turn'),loc=e=>turned()?[e.clientY,-e.clientX]:[e.clientX,e.clientY];
// left half slides, right half boosts
tv.addEventListener('pointerdown',e=>{if(e.target.closest('#snd,#card,#kills button,.scr')||demo||shownRes)return;e.preventDefault();lastTouch=e.pointerType!=='mouse';const[x,y]=loc(e),wide=turned()?innerHeight:innerWidth;if(!lastTouch||x>wide*.55){hold=e.pointerId}else if(stick.id===null){stick.id=e.pointerId;stick.x=x;stick.y=y;stick.sx=stick.sy=0;nub()}try{tv.setPointerCapture(e.pointerId)}catch(_){}});
const nub=()=>{const n=$('nub');n.hidden=stick.id===null;const w=turned()?innerWidth:0;n.style.transform=`translate(${stick.x}px,${stick.y+w}px)`;n.firstChild.style.transform=`translate(${stick.sx*30}px,${-stick.sy*30}px)`};
tv.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;const[x,y]=loc(e),R=46;let dx=x-stick.x,dy=y-stick.y;stick.sx=clamp(dx/R,-1,1);const v=clamp(-dy/R,-1,1);stick.sy=0;if(Math.abs(dx)>R)stick.x=x-Math.sign(dx)*R;if(Math.abs(dy)>R)stick.y=y-Math.sign(dy)*R;nub()});
const drop=e=>{if(e.pointerId===hold)hold=null;if(e.pointerId===stick.id){stick.id=null;nub()}};tv.addEventListener('pointerup',drop);tv.addEventListener('pointercancel',drop);
addEventListener('keydown',e=>{if(demo||shownRes)return;if(e.code==='KeyE'||e.code==='Enter'){take();return}if(/^Digit[123]$/.test(e.code)){kill(+e.code[5]-1);return}if(/^(Arrow|Space|Shift|Key[WASD])/.test(e.code)){keys[e.code]=true;e.preventDefault()}});addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;stick.id=hold=null;nub()});
const fit=()=>{document.body.classList.toggle('turn',innerHeight>innerWidth);size()};addEventListener('resize',fit);new ResizeObserver(size).observe(tv);fit();
for(let i=0;i<200;i++)advance(1/60,bot(G));
window.__g={get G(){return G},set demo(v){demo=v},get book(){return book},kill,take,run(n,b,at){for(let i=0;i<n;i++){advance(1/60,b?bot(G):G.mode==='finish'?{x:0,boost:G.fin.st==='aim'&&G.fin.t>AIM-.02}:{x:0,y:0,boost:G.p.v<34});T+=1/60;if(!demo)tickBook(book,G,1/60);bodies(1/60)}},shot(){storm=0;uiAt=-9;frame(1e-4);if(!demo)software(0);gl.finish()},stop(){running=false;stopAll=true}};let stopAll=false;
let last=0;
function tick(n){requestAnimationFrame(tick);if(stopAll||!W||document.hidden)return;const raw=(n-last)/1000;last=n;const dt=Math.min(.05,Math.max(.001,raw));T+=dt;storm=Math.max(0,storm-dt*2.2);if(!demo&&G.p.dead>1)storm=Math.max(storm,Math.min(1,(G.p.dead-1)*1.4));else if(!demo&&G.kick>.5)storm=Math.max(storm,(G.kick-.5)*.35);
 slowF=slowF*.96+Math.min(.1,raw)*.04;if(slowF>.03&&qual>.62&&T>3){qual-=.13;slowF=.016;size()}
 let left=dt;const inp=demo?(G.mode==='finish'?{x:0,boost:G.fin.st==='aim'&&G.fin.t>AIM-.03}:bot(G)):input();if(demo&&G.fin&&G.fin.st==='pick'&&G.fin.t>1.4)chooseKill(G,KILLS[seed%3].id,.2);while(left>0){const h=Math.min(left,1/60);if(!demo)tickBook(book,G,h);advance(h,inp);left-=h}
 if(demo){if(G.mode!=='play'&&(G.p.dead>4||G.r.dead>4)){G=newGame(++seed);ce=null;pz0=null;trailP=[];trailR=[]}}else{hum();if(!shownRes)software(dt);$('thr').style.setProperty('--c',clamp((G.p.v-10)/40,0,1));$('thr').classList.toggle('on',!!G.p.on);$('thr').classList.toggle('dry',!!G.p.low);if(!shownRes&&(G.p.dead>2.4||G.r.dead>3.2))endFight()}
 if(calm)G.kick=0;frame(dt)}
requestAnimationFrame(tick);
}
