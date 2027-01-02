'use strict';
// ---- the rig. Whatever still works, bolted together. Every program lives on its own monitor, each on its own arm.
// Changing screens shoves one monitor away and swings the next one in. A race fills the whole view.
const ARM=(()=>{
const WHO={title:'crt',intro:'crt',bench:'lab',wall:'atm',salv:'yard',post:'pager',hack:'flat',match:'flat',result:'flat',recover:'flat',fin:'flat',brief:'tall',crate:'tall',tape:'tall'};
// first time a monitor is used it boots. After that it just switches on
const BOOT={lab:'garage_cam_2\n> borrowing somebody\'s camera... ok',yard:'SALVAGE.CHANNEL9\n> insert card. no? fine',atm:'wall.cam\n> do not show anyone',pager:'~/den/inbox'};
const $=i=>document.getElementById(i),tv=$('tv'),rig=$('rig'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const over=x=>{x=cl(x);return 1+2.35*Math.pow(x-1,3)+1.35*Math.pow(x-1,2)},rnd=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
let zoom=()=>{},snd=()=>{},W=0,H=0,base=1,ready=false,cur=null,id9=null,A=null,B=null,mode='',t0=0,now=0,last=0,drawn=-1,heat=0,turnA=0,seen={},tid=[];
const mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d',{willReadFrequently:true})]},[src,sx]=mk(),[bak,bx]=mk(),[cas,kx]=mk(),gl=rig.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
let x=sx,leds=[],baked='';
const glass=document.createElement('div');glass.id='glass';glass.hidden=true;tv.appendChild(glass);
const M=()=>H<480?.875:.85,Y0=()=>-H*(H<480?.012:.022);
let U={},pr,cols=0,rows=0;const RAMP=' .`:-~=+ox%#&@';
if(gl){const sh=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);return o};pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D s,a;uniform vec2 r,g;uniform float n;void main(){vec2 q=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y),c=q/r*g,i=floor(c),f=fract(c);vec3 k=texture2D(s,(i+.5)/g).rgb;float L=max(k.r,max(k.g,k.b));vec3 h=k/max(L,.02);float id=floor(clamp(pow(L,.8),0.,.999)*n);float v=texture2D(a,vec2((id+f.x)/n,f.y)).r;float e=L>.7?.34:0.;gl_FragColor=vec4(h*(L*.6+v*(.1+L*.62)*step(.05,L)+e*L),1.);}`));gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const k of['s','a','r','g','n'])U[k]=gl.getUniformLocation(pr,k);
 for(const u of[0,1]){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
 rig.addEventListener('webglcontextlost',e=>e.preventDefault())}
function layout(b){base=b;W=tv.clientWidth;H=tv.clientHeight;if(!W||!H)return;const d=Math.min(1.25,(devicePixelRatio||1)*b,1300/W),u=H/600;baked='';rig.width=Math.round(W*d);rig.height=Math.round(H*d);cols=Math.round(W/(3.7*u));rows=Math.round(H/(5.8*u));for(const c of[src,bak,cas]){c.width=cols*2;c.height=rows*2}
 if(gl){gl.viewport(0,0,rig.width,rig.height);const c=document.createElement('canvas');c.width=30*RAMP.length;c.height=48;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,48);g.fillStyle='#fff';g.font='bold 44px ui-monospace,Menlo,monospace';g.textAlign='center';g.textBaseline='middle';[...RAMP].forEach((q,i)=>g.fillText(q,30*(i+.5),25));gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c);gl.uniform1i(U.s,0);gl.uniform1i(U.a,1);gl.uniform2f(U.r,rig.width,rig.height);gl.uniform2f(U.g,cols,rows);gl.uniform1f(U.n,RAMP.length)}
 if(!ready){ready=true;if(id9&&A){A.X=0;A.r=0;power(.15)}}if(id9&&!mode)A={k:cur,...rest()};drawn=-1;place()}
// where a monitor hangs: X, Y from the middle, r lean, s size
const css=(X,Y,r,s)=>{const t=document.body.classList.contains('turn');return t?`translate(-50%,-50%) rotate(90deg) translate(${X}px,${Y}px) rotate(${r}rad) scale(${s})`:`translate(${(W/2+X)*base}px,${(H/2+Y)*base}px) rotate(${r}rad) scale(${base*s}) translate(-50%,-50%)`};
const put=(e,q)=>{const t=document.body.classList.contains('turn');if(!t){e.style.inset='auto';e.style.left=e.style.top='0';e.style.width=W+'px';e.style.height=H+'px';e.style.transformOrigin='0 0'}e.style.transform=q?css(q.X,q.Y,q.r,q.s):css(0,0,0,1)};
const rest=()=>({X:0,Y:Y0(),r:0,s:M()});
function place(){if(!ready)return;const q=mode?A:id9?rest():null;put(tv,q);if(!q&&base===1&&!document.body.classList.contains('turn'))tv.style.transform='';tv.classList.toggle('mt',!!q);}
// sizes read in the middle of a swing would come out crooked, so measure where the monitor is going to end up
function measure(f){if(!mode||!ready)return f();const t=tv.style.transform;put(tv,id9?rest():null);const v=f();tv.style.transform=t;return v}
const later=(f,ms)=>tid.push(setTimeout(f,ms));
function power(wait){glass.hidden=false;glass.getAnimations().forEach(a=>a.cancel());glass.textContent='';const k=cur,txt=!seen[k]&&BOOT[k];seen[k]=1;const on=()=>{const a=glass.animate([{background:'#050a07',clipPath:'inset(0 0 0 0)'},{background:'#c9ffdb',clipPath:'inset(0 0 0 0)',offset:.12},{background:'#050a07',clipPath:'inset(0 0 0 0)',offset:.3},{background:'#050a07',clipPath:'inset(100% 0 0 0)'}],{duration:300,easing:'steps(16)'});a.onfinish=()=>glass.hidden=true;try{snd(1700,.05,.05,'square')}catch(e){}};
 if(calm){glass.hidden=true;return}later(()=>{if(!txt){on();return}let i=0;const f=()=>{i+=4;glass.textContent=txt.slice(0,i);if(i<txt.length+20)later(f,20);else on()};f()},wait*1000)}
function drop(){tid.forEach(clearTimeout);tid=[];B=null;tv.classList.remove('off','mv')}
// called right before the page changes, while the old one can still be copied
function go(id){const was=id9,wasK=cur;if(!ready){id9=id;cur=WHO[id]||cur;skin();if(id)A={k:cur,...{X:0,Y:0,r:0,s:1}};return}
 if(id===was)return;drop();const k=id?WHO[id]||'flat':cur;id9=id;cur=k;skin();heat=1;t0=now;
 if(!id){glass.hidden=true;zoom(base);if(calm||!was){mode='';place();rig.hidden=true;return}A={k,...rest()};mode='in';tv.classList.add('mv');place();return}
 zoom(base*(document.body.classList.contains('turn')?1:M()));rig.hidden=false;
 if(calm){mode='';A={k,...rest()};glass.hidden=true;place();return}
 if(!was){A={k,X:0,Y:0,r:0,s:1};mode='out';glass.hidden=true;tv.classList.add('mv');place();return}
 if(k===wasK){mode='';A={k,...rest()};glass.hidden=false;power(0);place();return}
 // the page never moves. The old screen clicks off, only empty monitors swing, and the page appears once the new one hangs still
 B={k:wasK,...rest()};A={k,X:W*1.15,Y:Y0(),r:.4,s:M()};mode='swing';tv.classList.add('off','mt');put(tv,rest());power(.48);later(()=>{try{snd(95,.13,.24,'square',50)}catch(e){}},400);try{snd(2100,.07,.05,'square',120);snd(210,.3,.09,'sawtooth',70)}catch(e){}}
const skin=()=>{tv.className=tv.className.replace(/\bk-\w+/g,'').trim();if(id9)tv.classList.add('k-'+cur)};
// ---- parts bin. All of it is drawn as greys, then printed in characters like the desert is
const G=(v,t=[241,230,203])=>`rgb(${t.map(q=>Math.round(Math.min(1,q/255*v)*255)).join()})`,YE=[255,216,0],GR=[125,255,168],BL=[95,227,255],RD=[255,90,74];
const box=(a,b,w,h,r,f)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,Math.max(0,r)):x.rect(a,b,w,h);x.fillStyle=f;x.fill()},disc=(a,b,r,f)=>{x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=f;x.fill()};
const grad=(y0,y1,a,b,t)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,G(a,t));g.addColorStop(1,G(b,t));return g};
const tube=(P,w,v,t)=>{for(const[k,q]of[[1.5,0],[1,v*.45],[.55,v],[.18,Math.min(1,v*1.7)]]){x.beginPath();x.moveTo(P[0],P[1]);P.length===8?x.bezierCurveTo(...P.slice(2)):x.lineTo(P[2],P[3]);x.lineWidth=w*k;x.lineCap='round';x.strokeStyle=G(q,t);x.stroke()}};
const fan=(a,b,r,s,v=.42)=>{box(a-r*1.12,b-r*1.12,r*2.24,r*2.24,r*.2,G(v*.55));disc(a,b,r,G(.03));for(let i=0;i<7;i++){const q=s+i*.898;x.beginPath();x.moveTo(a,b);x.arc(a,b,r*.93,q,q+.5);x.fillStyle=G(v*(.5+.5*Math.sin(q+.6)**2));x.fill()}disc(a,b,r*.27,G(v*1.3))};
const led=(a,b,t,on)=>{if(on){x.globalAlpha=.35;disc(a,b,8,G(.6,t));x.globalAlpha=1}disc(a,b,3.4,G(on?1:.2,t))},spin=()=>now*1.6+turnA;
function rack(a,b,w,h,seed,v=.2){box(a,b,w,h,3,G(v*.35));let y=b+6,i=0;while(y<b+h-14){const u=18+Math.floor(rnd(seed+i)*3)*17,k=Math.min(u,b+h-6-y),t=rnd(seed*3+i);box(a+6,y,w-12,k-5,2,grad(y,y+k,v*1.15,v*.5));if(t<.34)for(let q=a+14;q<a+w*.62;q+=8)box(q,y+4,4,k-13,1,G(.03));else if(t<.6&&k>30){for(let q=a+22;q<a+w-26;q+=k)fan(q+4,y+k/2-3,k*.36,spin()*(1+t)+q,v*1.2)}else for(let q=0;q<3;q++)box(a+12+q*(w-24)/3,y+4,(w-24)/3-5,k-13,1,G(v*.28));for(let q=0;q<3;q++)leds.push([a+w-16-q*9,y+k/2-3,[GR,YE,GR][q],2+q*1.7,seed*7+i*3+q]);y+=u;i++}}
const SK={crt:{v:.78,b:[30,26,30,46],r:16,t:[238,222,184]},flat:{v:.3,b:[13,13,13,24],r:5,t:[200,214,224]},tall:{v:.95,b:[18,24,18,28],r:12,t:[240,240,236]},yard:{v:.85,b:[26,24,26,36],r:4,t:YE},lab:{v:.55,b:[24,18,56,20],r:6,t:[150,190,170]},atm:{v:.55,b:[20,36,20,30],r:8,t:[214,120,92]},pager:{v:.42,b:[20,16,46,28],r:18,t:[150,160,214]}};
// one monitor. No two came from the same place
function shell(k,X,Y,w,h,ang,z){const q=SK[k],[l,t,r,b]=q.b.map(n=>n*z);x.save();x.translate(X,Y);x.rotate(ang);const a=-w/2-l,c=-h/2-t,ww=w+l+r,hh=h+t+b,rr=q.r*z,by=h/2+b*.55;box(a-6*z,c-5*z,ww+12*z,hh+12*z,rr+5*z,G(0));if(k==='crt'||k==='lab')box(a+ww*.08,c-14*z,ww*.84,20*z,6*z,G(q.v*.4));box(a,c,ww,hh,rr,grad(c,c+hh,q.v,q.v*.45,q.t));box(a+3*z,c+2*z,ww-6*z,4*z,rr,G(Math.min(1,q.v*1.5),q.t));box(-w/2-6*z,-h/2-6*z,w+12*z,h+12*z,k==='crt'?24*z:5*z,G(.05));
 if(k==='crt'){for(let i=0;i<9;i++)box(a+18*z+i*9*z,by-8*z,4*z,18*z,1,G(.1));disc(a+ww-70*z,by,11*z,G(.18));disc(a+ww-70*z,by-2*z,7*z,G(.75));led(a+ww-34*z,by,GR,1);box(a+ww*.42,by-10*z,74*z,18*z,1,G(.95));box(a+ww*.42+6*z,by-3*z,52*z,3*z,1,G(.2));x.save();x.translate(a+ww*.86,c+4*z);x.rotate(.5);box(-34*z,-8*z,68*z,18*z,1,G(.98));x.restore()}
 if(k==='yard'){for(const i of[0,1])for(const j of[0,1])disc(a+12*z+i*(ww-24*z),c+12*z+j*(hh-24*z),5*z,G(.1));for(let i=0;i<ww/(22*z)-3;i++){x.fillStyle=G(.06);x.beginPath();const u=a+30*z+i*22*z;x.moveTo(u,c+hh-6*z);x.lineTo(u+10*z,c+hh-6*z);x.lineTo(u+20*z,c+hh-24*z);x.lineTo(u+10*z,c+hh-24*z);x.fill()}}
 if(k==='lab')for(let i=0;i<Math.max(3,h/(44*z)-.5);i++){const u=w/2+r*.55,v=-h/2+22*z+i*44*z;disc(u,v,12*z,G(.12));x.save();x.translate(u,v);x.rotate(rnd(i+3)*5+(i===2?heat*2:0));box(-2*z,-11*z,4*z,11*z,1,G(.9));x.restore()}
 if(k==='atm'){box(a+14*z,c+8*z,ww*.4,19*z,2,G(.55,YE));for(let i=0;i<6;i++)box(a+ww-78*z+i%3*21*z,by-10*z+(i/3|0)*12*z,16*z,9*z,1,G(.6));box(a+20*z,by-3*z,90*z,6*z,2,G(0))}
 if(k==='tall'){box(-24*z,c+8*z,48*z,5*z,3,G(.2));disc(0,by,7*z,G(.25));led(a+ww-22*z,by,RD,1)}
 if(k==='pager'){for(let i=0;i<3;i++)disc(w/2+r*.5,-h*.2+i*h*.2,11*z,G(.75));led(a+20*z,by,RD,Math.sin(now*5)>0)}
 if(k==='flat'){led(a+ww-20*z,by,BL,1);x.strokeStyle=G(.9);x.lineWidth=2.4*z;x.beginPath();x.moveTo(-w/2-3*z,-h/2+30*z);x.lineTo(-w/2-14*z,-h/2-10*z);x.stroke()}x.restore()}
// the racks never move, and neither does a monitor once it hangs still, so each is drawn once and kept
function draw(){const u=H/600,w0=W/u,fit=c=>c.setTransform(src.width/w0,0,0,src.height/600,0,0),still=!mode&&cur;
 if(!baked){x=bx;fit(x);x.fillStyle='#000';x.fillRect(0,0,w0,600);leds=[];const n=Math.ceil(w0/160);for(let i=0;i<n;i++)rack(i*w0/n+4,-10,w0/n-8,620,i+40,.2);
  // only the lights you can see past the monitor are worth blinking
  const m=w0*(1-M())/2-8;leds=leds.filter(l=>l[0]<m||l[0]>w0-m||l[1]<16||l[1]>560);baked='-'}
 if(still&&baked!==cur){x=kx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cas.width,cas.height);fit(x);arms(u,w0);baked=cur}
 x=sx;x.setTransform(1,0,0,1,0,0);x.drawImage(bak,0,0);fit(x);for(const[a,b,t,r,s]of leds)led(a,b,t,rnd(Math.floor(now*(r+heat*14))+s)>.45);fan(42,530,42,spin(),.42);fan(w0-44,86,42,-spin(),.42);fan(w0-40,510,34,spin()*1.3,.4);
 if(still){x.setTransform(1,0,0,1,0,0);x.drawImage(cas,0,0)}else arms(u,w0);
 if(!gl)return;gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);gl.drawArrays(gl.TRIANGLES,0,3)}
function arms(u,w0){for(const m of[B,A]){if(!m)continue;const X=m.X/u,Y=m.Y/u,w=w0*m.s,h=600*m.s,tx=w0/2+X,ty=300+Y-h/2,e=w0/2+X*.74+(X<0?-1:1)*70,ey=30+Math.abs(m.r)*30;tube([w0/2+X*.42-60,-20,e,ey],26,.5);tube([e,ey,tx,ty+30],22,.6);disc(e,ey,19,G(.75));disc(e,ey,8,G(.1));shell(m.k,tx,300+Y,w,h,m.r,(H<480?.8:1)*m.s/M());if(m.off!==undefined&&m.off<1){x.save();x.translate(tx,300+Y);x.rotate(m.r);const q=m.off,a=w*(q<.5?.96:.96*(1-(q-.5)*2)),c=q<.5?Math.max(4,h*.9*(1-q*2)):4;box(-a/2,-c/2,a,c,2,G(.85,[220,255,235]));x.restore()}tube([tx-w*.3,ty+h+18,tx-w*.35-X*.2,630,w0*.3,590,w0*.18,620],9,.55,YE);tube([tx+w*.2,ty+h+18,tx+w*.3-X*.3,640,w0*.8,590,w0*.86,620],11,.5)}}
let raf=0;
function tick(t){raf=requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000);last=t;now+=dt;if(!ready||document.hidden||rig.hidden)return;heat*=Math.exp(-dt*1.1);turnA+=dt*heat*14;
 if(mode){const u=now-t0,R=rest();if(mode==='swing'){const k=over((u-.08)/.34);A.X=mix(W*1.15,0,k);A.r=mix(.4,0,k);A.Y=R.Y+Math.abs(A.r)*90*H/600;if(B){const q=cl((u-.07)/.27);B.X=-W*1.2*q*q;B.r=-.4*q*q;B.Y=R.Y+Math.abs(B.r)*90*H/600;B.off=cl(u/.13);if(q>=1)B=null}if(u>.44){mode='';B=null;A={k:cur,...R};tv.classList.remove('off');place()}}
  else{const k=cl(u/(mode==='in'?.26:.36)),e=mode==='in'?k*k*k:1-Math.pow(1-k,3),p=mode==='in'?1-e:e;A.s=mix(1,R.s,p);A.Y=R.Y*p;if(k>=1){if(mode==='in')rig.hidden=true;mode='';if(id9)A={k:cur,...R};tv.classList.remove('mv')}place()}}
 if(mode||now-drawn>(heat>.5?.05:.2)){drawn=now;if(!rig.hidden)draw()}}
raf=requestAnimationFrame(tick);
return{sleep(z){cancelAnimationFrame(raf);if(!z){last=performance.now();raf=requestAnimationFrame(tick)}},hook(z,s){zoom=z;snd=s},go,layout,measure,get scale(){return id9?M():1},get dark(){return mode==='swing'},get ready(){return ready},get busy(){return!!mode||!glass.hidden},get on(){return id9}}})();
