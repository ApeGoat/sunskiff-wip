'use strict';
// Three casts, each a pair [you, the Weaver]. Points are x forward, y up, z towards the camera,
// flattened with one fixed three-quarter projection so riders sit in the same space as the desert.
// Tones: k black, s dark cloth, m mid cloth, l lit edge, a neon, d dim neon. The TV turns s, m and d into characters.
const q3=(x,y,z=0)=>[x+z*.5,-y+z*.34];
function shp(g,pts,f){g.beginPath();pts.forEach((p,i)=>{const a=q3(...p);i?g.lineTo(...a):g.moveTo(...a)});g.closePath();g.fillStyle=f;g.fill()}
function lin(g,pts,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>{const a=q3(...p);i?g.lineTo(...a):g.moveTo(...a)});g.stroke()}
function dot(g,p,rx,ry,f,rot=0){const a=q3(...p);g.fillStyle=f;g.beginPath();g.ellipse(a[0],a[1],rx,ry,rot,0,7);g.fill()}
function crv(g,s,f){g.fillStyle=f;g.fill(new Path2D(s))}
function poly(g,a,f){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();if(f){g.fillStyle=f;g.fill()}}
function rib(g,x,y,len,w0,w1,t,amp,ph,col,lift,torn){const n=18,a=[],b=[];for(let i=0;i<=n;i++){const u=i/n,X=x-len*u,Y=y+lift*u+Math.sin(u*5-t*9+ph)*amp*u+Math.sin(u*10-t*14+ph)*amp*.3*u,w=(w0+(w1-w0)*u)/2;a.push([X,Y-w]);b.push([X+w*.25,Y+w])}
 g.beginPath();g.moveTo(...a[0]);for(const p of a)g.lineTo(...p);if(torn){const[e,f]=[a[n],b[n]];for(let k=1;k<6;k++)g.lineTo(e[0]+(k%2?16:-10),e[1]+(f[1]-e[1])*k/6)}for(const p of b.reverse())g.lineTo(...p);g.closePath();g.fillStyle=col;g.fill()}
function hoop(g,x,y,r,t,P,n=6,sq=.62){g.save();g.translate(x,y);g.scale(sq,1);g.lineWidth=12;g.strokeStyle=P.k;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.lineWidth=6;g.strokeStyle=P.m;g.stroke();g.lineWidth=3;g.strokeStyle=P.a;for(let i=0;i<n;i++){const a=i*6.283/n+t*8;g.beginPath();g.moveTo(Math.cos(a)*r*.25,Math.sin(a)*r*.25);g.lineTo(Math.cos(a+.5)*r*.9,Math.sin(a+.5)*r*.9);g.stroke()}g.fillStyle=P.l;g.beginPath();g.arc(0,0,r*.2,0,7);g.fill();g.restore()}
function jet(g,x,y,r,t,c,P){g.fillStyle=P.k;g.beginPath();g.ellipse(x,y,r*.55,r,0,0,7);g.fill();g.fillStyle=P.a;g.beginPath();g.ellipse(x-1,y,r*.36,r*.7,0,0,7);g.fill();g.fillStyle=P.l;g.beginPath();g.ellipse(x-2,y,r*.16+c*2,r*.32+c*4+Math.sin(t*40),0,0,7);g.fill()}
// back-mounted arms that open like a fan while charging
function arms(g,ox,oy,t,c,P,L,w,claw){const tips=[];for(let i=0;i<4;i++){const a=-2.8+i*.34+Math.sin(t*3+i*1.3)*.06+c*.36*(i-1),l=L+i*6+c*16,ex=ox+Math.cos(a-.45)*l*.52,ey=oy+Math.sin(a-.45)*l*.52,tx=ox+Math.cos(a)*l,ty=oy+Math.sin(a)*l;
  g.lineCap='round';g.lineJoin='round';for(const[W,C]of[[w+4,P.k],[w,i%2?P.m:P.l]]){g.lineWidth=W;g.strokeStyle=C;g.beginPath();g.moveTo(ox,oy);g.lineTo(ex,ey);g.lineTo(tx,ty);g.stroke()}
  g.fillStyle=P.k;g.beginPath();g.arc(ex,ey,w*.8,0,7);g.fill();if(claw){g.lineWidth=3;g.strokeStyle=P.l;for(const s of[-.6,.6]){g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+Math.cos(a+s)*13,ty+Math.sin(a+s)*13);g.stroke()}}
  g.fillStyle=P.a;g.beginPath();g.arc(tx,ty,3.5+c*5,0,7);g.fill();tips.push([tx,ty])}
 if(c>.15){g.lineWidth=2;g.strokeStyle=P.a;g.beginPath();tips.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}return tips}
function sled(g,L,W,P,nose){ // plank hull: deck, near wall, lit lip
 const e=[[L,nose,0],[L*.52,3,W*.7],[-L*.6,0,W],[-L*.82,5,W*.6]],f=[[-L*.82,5,-W*.6],[-L*.6,0,-W],[L*.52,3,-W*.7]];shp(g,[...e,...f],P.m);
 shp(g,[...e,[-L*.76,-13,W*.4],[-L*.45,-16,W*.7],[L*.45,-9,W*.4]],P.s);lin(g,e,3,P.l);for(let x=-.5;x<.5;x+=.16)lin(g,[[L*x,2,-W*.85],[L*x,2,W*.85]],2.5,P.k)}
const CAST=[
// 1. Nomads: tall, wrapped, faces hidden
{name:'Nomads',text:'Nomads. Tall, wind-torn cloaks and hidden faces. Your colour is only the visor, scarf and engine.',
 you(g,t,s,P){const c=s.charge,l=s.lean,b=Math.sin(t*5)*2;g.save();g.translate(0,b*.5);
  lin(g,[[-40,-2,-10],[-30,-15,-30]],4,P.s);lin(g,[[-70,-15,-30],[60,-13,-30],[80,-8,-30]],5,P.m);sled(g,126,14,P,17);
  lin(g,[[-40,-6,10],[-30,-17,32]],5,P.m);lin(g,[[38,-4,8],[40,-16,32]],5,P.m);lin(g,[[-78,-17,32],[62,-15,32],[86,-8,32]],7,P.k);lin(g,[[-78,-16,32],[62,-14,32],[86,-7,32]],4,P.l);
  jet(g,-106,-7,17,t,c,P);g.restore();
  g.save();g.translate(-14+l*3,-4+b*.4+c*7);g.rotate(l*.12+.03);
  rib(g,2,-52,86,50,34,t,12,.4,P.s,12,1);
  lin(g,[[-4,42],[-22,22],[-20,2]],11,P.k);lin(g,[[4,42],[26,24],[24,3]],11,P.s);lin(g,[[-26,1],[-12,1]],7,P.l);lin(g,[[18,2],[36,2]],7,P.l);
  crv(g,'M-14 -92C6 -98 20 -86 22 -66L26 -28C10 -16 -10 -14 -30 -20C-34 -46 -28 -78 -14 -92Z',P.m);crv(g,'M8 -90C18 -84 22 -74 22 -66L26 -28L14 -22C16 -48 14 -70 8 -90Z',P.s);
  lin(g,[[-24,34],[22,40]],4,P.k);lin(g,[[-27,27],[23,33]],2.5,P.a);
  rib(g,-4,-88,122,20,9,t,14,1.2,P.a,-2,1);
  lin(g,[[10,76],[34,60],[52,64-c*6]],8,P.k);lin(g,[[10,77],[34,61],[52,65-c*6]],5,P.l);lin(g,[[38,92],[54,62],[84,6]],3.5,P.l);dot(g,[37,94],4,4,P.a);
  g.translate(6,-100);g.rotate(.08+c*.12+Math.sin(t*2.3)*.03);
  crv(g,'M-34 -10C-30 -30 -8 -38 8 -32C22 -27 24 -12 20 2C14 14 -8 18 -18 12C-20 2 -26 -6 -34 -10Z',P.m);crv(g,'M-34 -10C-30 -30 -8 -38 8 -32C-4 -28 -12 -14 -10 14L-18 12C-20 2 -26 -6 -34 -10Z',P.s);
  crv(g,'M4 -22C16 -24 21 -14 19 0C14 9 4 10 0 6C-3 -4 -2 -16 4 -22Z',P.k);g.fillStyle=P.a;g.fillRect(4,-12,16,4.5);g.fillStyle=P.l;g.fillRect(14,-12,5,4.5);lin(g,[[12,-6],[20,-14],[10,-24]],3,P.l);g.restore()},
 rival(g,t,s,P){const c=s.charge,b=Math.sin(t*4.3+1)*3,hx=s.hurt;g.save();g.translate(Math.sin(t*60)*hx*5,b*.5);hoop(g,-86,-6,36,t,P);
  crv(g,'M-92 0C-30 -14 40 -10 92 -20C112 -26 124 -44 122 -60C138 -40 132 -10 100 4C50 20 -30 20 -92 10Z',P.m);crv(g,'M-92 6C-20 10 60 6 116 -14C100 10 40 22 -92 10Z',P.s);lin(g,[[-84,3],[20,9],[92,19]],2.5,P.l);
  const tips=arms(g,-16,-52,t,c,P,84,4.5);rib(g,-10,-26,70,34,20,t,8,0,P.s,8,1);
  crv(g,'M-34 -6C-40 -40 -22 -64 4 -64C22 -58 30 -30 40 -8Z',P.m);crv(g,'M4 -64C22 -58 30 -30 40 -8L20 -7C20 -34 14 -54 4 -64Z',P.s);lin(g,[[10,40],[36,30],[58,20]],5,P.l);lin(g,[[-30,18],[34,20]],2.5,P.a);
  g.translate(10,-70);g.rotate(.06-c*.16+Math.sin(t*2)*.04+hx*.4);
  crv(g,'M-12 -6L20 -6C22 10 16 22 6 24C-4 20 -12 8 -12 -6Z',P.k);for(const[x,y]of[[2,3],[10,2],[17,3]]){g.fillStyle=P.a;g.beginPath();g.arc(x,y,2.6+c*1.5,0,7);g.fill()}
  for(let i=0;i<8;i++){const x=-34+i*10,k=Math.sin(t*7-i*.8)*4;g.strokeStyle=i%2?P.m:P.l;g.lineWidth=2.5;g.beginPath();g.moveTo(x,-4);g.quadraticCurveTo(x-3,10,x-8+k,22+(i%3)*5);g.stroke()}
  crv(g,'M-46 -4C-30 -12 -14 -14 -6 -26C2 -32 12 -30 16 -22C22 -12 40 -12 54 -4C30 5 -20 5 -46 -4Z',P.m);crv(g,'M-46 -4C-20 0 30 0 54 -4C30 5 -20 5 -46 -4Z',P.l);g.restore();return tips},hy:[-8,-104],hr:[10,-70]},
// 2. Pilots: hard suits on low machines
{name:'Pilots',text:'Pilots. Dented armour, breathing gear and low, mean machines. The closest to a real racing series.',
 you(g,t,s,P){const c=s.charge,l=s.lean,b=Math.sin(t*5)*2;g.save();g.translate(0,b*.6);
  lin(g,[[10,2,-14],[60,2,-18],[132,-3,-16]],7,P.s);lin(g,[[132,-3,-16],[142,-12,-16]],4,P.m);
  crv(g,'M-98 -20C-60 -34 -20 -26 20 -20C48 -16 60 -8 56 4C20 16 -50 18 -98 8Z',P.m);crv(g,'M-98 -4C-40 2 20 0 58 -4C40 14 -50 18 -98 8Z',P.s);lin(g,[[-92,19],[-40,28],[20,20],[50,12]],3,P.l);
  for(let i=0;i<5;i++)lin(g,[[-84+i*11,14],[-86+i*11,-6]],3,P.k);shp(g,[[-60,20],[-104,56],[-88,56],[-34,24]],P.s);lin(g,[[-104,56],[-88,56]],4,P.a);
  lin(g,[[10,0,14],[62,0,18],[138,-4,16]],11,P.k);lin(g,[[10,1,14],[62,1,18],[138,-3,16]],7,P.m);lin(g,[[62,4,18],[138,-1,16]],2.5,P.l);lin(g,[[138,-3,16],[150,-13,16]],5,P.l);lin(g,[[84,-3,-16],[88,-3,16]],4,P.a);
  jet(g,-104,-14,15,t,c,P);jet(g,-92,4,13,t,c,P);g.restore();
  g.save();g.translate(-24+l*4,-22+b*.4+c*4);g.rotate(l*.1);rib(g,-16,-26,74,26,18,t,10,0,P.a,2,1);
  lin(g,[[-14,14],[22,8],[4,-12]],15,P.k);lin(g,[[-14,14],[22,9],[5,-10]],11,P.m);lin(g,[[0,-14],[20,-14]],8,P.l);dot(g,[21,10],6,6,P.l);
  crv(g,'M-30 -8C-34 -26 -14 -50 14 -58C28 -58 34 -48 30 -38C16 -26 0 -12 -10 -2Z',P.m);crv(g,'M-10 -2C0 -12 16 -26 30 -38L26 -46C8 -36 -10 -22 -22 -4Z',P.s);
  g.save();g.translate(-16,-42);g.rotate(-.75);g.fillStyle=P.k;g.fillRect(-20,-11,42,20);g.fillStyle=P.m;g.fillRect(-18,-9,38,7);g.fillStyle=P.s;g.fillRect(-18,0,38,7);g.fillStyle=P.a;g.fillRect(8,-9,5,16);g.restore();
  lin(g,[[18,50],[46,34],[66,28-c*3]],11,P.k);lin(g,[[18,50],[46,35],[66,29-c*3]],7,P.m);dot(g,[67,28-c*3],6,6,P.l);lin(g,[[58,36],[74,22],[78,6]],4,P.l);dot(g,[20,52],10,8,P.l,-.5);dot(g,[19,50],7,5,P.a,-.5);
  g.translate(34,-68);g.rotate(.12+c*.1+Math.sin(t*2.3)*.03);
  crv(g,'M-22 6C-28 -14 -14 -28 6 -26C20 -24 28 -14 28 -2L24 12L2 16C-10 16 -20 14 -22 6Z',P.m);crv(g,'M-22 6C-28 -14 -14 -28 6 -26L-2 -10L-6 15C-14 14 -20 12 -22 6Z',P.s);
  crv(g,'M4 -14L28 -10L28 0L2 -1Z',P.k);crv(g,'M7 -11L27 -8L27 -2L6 -4Z',P.a);g.fillStyle=P.l;g.fillRect(20,-8,6,3);lin(g,[[-16,20],[4,26],[16,23]],3,P.l);for(let i=0;i<3;i++)lin(g,[[10+i*5,-5],[9+i*5,-13]],2.5,P.k);
  g.strokeStyle=P.k;g.lineWidth=5;g.beginPath();g.moveTo(14,14);g.quadraticCurveTo(0,34,-34,28);g.stroke();g.strokeStyle=P.m;g.lineWidth=2.5;g.stroke();lin(g,[[-14,20],[-26,42]],2.5,P.l);g.restore()},
 rival(g,t,s,P){const c=s.charge,b=Math.sin(t*4.3+1)*3,hx=s.hurt;g.save();g.translate(Math.sin(t*60)*hx*5,b*.5);
  lin(g,[[20,-6,-16],[90,-10,-22],[120,4,-14]],8,P.s);hoop(g,-84,-8,38,t,P,4,.7);
  crv(g,'M-88 -20L-40 -36L30 -30L74 -12L62 10L-20 20L-90 10Z',P.m);crv(g,'M-88 -2L-20 4L74 -12L62 10L-20 20L-90 10Z',P.s);lin(g,[[-86,20],[-40,35],[30,29],[72,12]],3,P.l);for(let i=0;i<6;i++)poly(g,[-70+i*20,-2,-60+i*20,-4,-68+i*20,14,-78+i*20,14],i%2?P.a:P.k);
  lin(g,[[30,-6,16],[96,-12,22],[128,6,14]],13,P.k);lin(g,[[30,-5,16],[96,-11,22],[128,7,14]],8,P.m);lin(g,[[96,-8,22],[128,9,14]],3,P.l);
  const tips=arms(g,-26,-66,t,c,P,78,7,1);
  lin(g,[[-10,26],[26,30],[20,8]],15,P.k);lin(g,[[-10,27],[26,31],[20,9]],10,P.m);
  crv(g,'M-44 -22C-50 -54 -30 -78 0 -78C24 -76 34 -60 28 -40L6 -20Z',P.m);crv(g,'M6 -20L28 -40C32 -54 28 -66 18 -73C14 -50 0 -32 -24 -21Z',P.s);crv(g,'M-34 -70C-24 -84 6 -86 20 -74L10 -62C-6 -70 -20 -68 -30 -58Z',P.l);lin(g,[[-38,34],[10,30]],3,P.a);
  lin(g,[[14,58],[46,46],[62,28]],14,P.k);lin(g,[[14,59],[46,47],[62,29]],9,P.m);dot(g,[46,47],6,6,P.l);
  g.translate(26,-86);g.rotate(-c*.16+Math.sin(t*2)*.04+hx*.4);
  crv(g,'M-20 10L-22 -12L-8 -26L14 -26L30 -10L32 8L18 20L-8 20Z',P.m);crv(g,'M-20 10L-22 -12L-8 -26L-2 -26L-6 20L-8 20Z',P.s);crv(g,'M2 -16L20 -16L31 -4L30 4L2 4Z',P.k);for(const[x,y,r]of[[9,-9,4.6],[19,-8,3.6],[14,0,3]]){g.fillStyle=P.a;g.beginPath();g.arc(x,y,r+c*1.2,0,7);g.fill()}
  lin(g,[[-8,26],[-20,46]],4,P.l);lin(g,[[4,26],[0,50]],4,P.l);for(let i=0;i<4;i++)lin(g,[[4+i*6,-9],[4+i*6,-17]],2.5,P.k);g.restore();return tips},hy:[10,-88],hr:[28,-88]},
// 3. Creatures: not people at all
{name:'Creatures',text:'Creatures. Not human at all: a stilt-legged courier in a bone mask, and a Weaver that is its own vehicle.',
 you(g,t,s,P){const c=s.charge,l=s.lean,b=Math.sin(t*5)*2;g.save();g.translate(0,b*.5);
  g.save();g.translate(82,-4);g.scale(.5,1);g.lineWidth=14;g.strokeStyle=P.k;g.beginPath();g.arc(0,0,24,0,7);g.stroke();g.lineWidth=8;g.strokeStyle=P.m;g.stroke();g.lineWidth=3;g.strokeStyle=P.a;g.beginPath();g.arc(0,0,16,t*9,t*9+4.4);g.stroke();g.restore();
  crv(g,'M-96 -6C-40 -2 20 -8 70 -10L128 -14C100 2 20 14 -96 8Z',P.m);crv(g,'M-96 2C-20 6 60 0 128 -14C100 2 20 14 -96 8Z',P.s);lin(g,[[-94,7],[20,7],[126,14]],2.5,P.l);
  g.save();g.translate(-84,-2);g.scale(.5,1);g.lineWidth=16;g.strokeStyle=P.k;g.beginPath();g.arc(0,0,33,0,7);g.stroke();g.lineWidth=10;g.strokeStyle=P.m;g.stroke();g.lineWidth=4;g.strokeStyle=P.a;g.beginPath();g.arc(0,0,23,-t*9,-t*9+4.6);g.stroke();g.fillStyle=P.a;g.beginPath();g.arc(0,0,6+c*9,0,7);g.fill();g.restore();g.restore();
  g.save();g.translate(-8+l*3,-6+b*.4+c*8);g.rotate(l*.12);
  lin(g,[[-8,54],[-34,36],[-14,18],[-24,2]],7,P.k);lin(g,[[-8,54],[-34,36],[-14,18],[-24,2]],4,P.m);lin(g,[[2,54],[-10,32],[18,20],[14,2]],9,P.k);lin(g,[[2,54],[-10,32],[18,20],[14,2]],5.5,P.l);lin(g,[[14,3],[32,2]],4,P.l);
  rib(g,-6,-62,72,30,12,t,11,.3,P.s,6,1);rib(g,-4,-72,104,19,8,t,13,1.5,P.a,0,1);
  crv(g,'M-26 -52C-24 -72 -2 -84 16 -76C24 -66 18 -52 4 -46C-8 -42 -20 -44 -26 -52Z',P.m);crv(g,'M-26 -52C-10 -52 10 -60 18 -72C22 -62 16 -52 4 -46C-8 -42 -20 -44 -26 -52Z',P.s);for(let i=0;i<4;i++)lin(g,[[-14+i*7,74+i*1.5],[-12+i*7,52+i*3]],2,P.k);
  lin(g,[[8,70],[34,54],[56,58],[70,34]],7,P.k);lin(g,[[8,70],[34,54],[56,58],[70,34]],4,P.l);lin(g,[[70,34],[100,6]],2,P.a);
  g.strokeStyle=P.k;g.lineWidth=13;g.beginPath();g.moveTo(10,-74);g.quadraticCurveTo(34,-82,24,-104);g.stroke();g.strokeStyle=P.m;g.lineWidth=8;g.stroke();
  g.translate(22,-110);g.rotate(.1+c*.14+Math.sin(t*2.3)*.05);
  for(let i=0;i<4;i++){const w=Math.sin(t*8-i)*3;g.strokeStyle=i%2?P.a:P.l;g.lineWidth=3;g.beginPath();g.moveTo(-8,-6);g.quadraticCurveTo(-30,-22-i*5,-52+i*7,-16-i*11+w);g.stroke()}
  crv(g,'M-18 -4C-16 -20 4 -24 18 -14C32 -8 44 6 52 22C36 14 14 14 -2 14C-12 12 -18 6 -18 -4Z',P.l);crv(g,'M-18 0C-4 6 30 4 52 22C36 14 14 14 -2 14C-12 12 -18 8 -18 0Z',P.m);crv(g,'M2 -10C10 -13 19 -8 21 -1C13 3 4 1 2 -10Z',P.k);g.fillStyle=P.a;g.beginPath();g.arc(13,-5,3.4,0,7);g.fill();g.restore()},
 rival(g,t,s,P){const c=s.charge,b=Math.sin(t*4.3+1)*3,hx=s.hurt;g.save();g.translate(Math.sin(t*60)*hx*5,b*.5);
  const leg=(i,far)=>{const u=t*7+i*1.9+(far?1:0),x0=-22+i*26,sw=Math.sin(u)*13,li=Math.max(0,Math.cos(u))*9,z=far?-20:22,kx=x0+(i-1)*24+sw*.5,fx=x0+(i-1)*44+sw;lin(g,[[x0,24,z*.3],[kx,62+li*.5,z],[fx,-14+li,z*1.5]],far?7:10,P.k);lin(g,[[x0,24,z*.3],[kx,62+li*.5,z],[fx,-14+li,z*1.5]],far?3.5:5.5,far?P.s:P.m);if(!far)lin(g,[[kx,62+li*.5,z],[fx,-14+li,z*1.5]],2.5,P.l);dot(g,[fx,-16+li,z*1.5],9,3.2,P.a)};
  for(let i=0;i<3;i++)leg(i,1);
  crv(g,'M-20 -34C-44 -58 -96 -56 -112 -26C-114 0 -70 10 -20 -12Z',P.m);crv(g,'M-112 -26C-90 -14 -50 -14 -20 -26L-20 -12C-70 10 -114 0 -112 -26Z',P.s);for(let i=0;i<4;i++){g.strokeStyle=P.k;g.lineWidth=3;g.beginPath();g.moveTo(-94+i*19,-46+Math.abs(i-1.5)*3);g.quadraticCurveTo(-102+i*19,-22,-90+i*19,0);g.stroke();g.fillStyle=P.a;g.beginPath();g.ellipse(-84+i*18,-26,4.5,7+c*4+Math.sin(t*6+i)*1.5,0,0,7);g.fill()}
  const tips=arms(g,-6,-52,t,c,P,74,4);
  crv(g,'M-28 -14C-30 -44 -6 -62 20 -56C44 -46 50 -26 40 -12C18 -2 -10 -4 -28 -14Z',P.m);crv(g,'M-28 -14C0 -14 30 -20 46 -34C48 -24 46 -18 40 -12C18 -2 -10 -4 -28 -14Z',P.s);
  for(let i=0;i<3;i++)leg(i,0);
  g.translate(36,-54);g.rotate(-.05-c*.2+Math.sin(t*2)*.05+hx*.4);
  crv(g,'M-14 -10C-10 -32 16 -36 34 -20L86 10C60 14 26 20 4 14C-8 10 -16 2 -14 -10Z',P.l);crv(g,'M-14 -4C10 8 50 4 86 10C60 14 26 20 4 14C-8 10 -14 4 -14 -4Z',P.m);for(let i=0;i<5;i++)lin(g,[[30+i*9,-11+i*.6],[32+i*9,-19]],2.5,P.l);
  for(const[x,y,r]of[[10,-12,6.5],[26,-9,5],[39,-3,3.5]]){g.fillStyle=P.k;g.beginPath();g.arc(x,y,r+1,0,7);g.fill();g.fillStyle=P.a;g.beginPath();g.arc(x,y,r*.55+c*1.4,0,7);g.fill()}lin(g,[[-6,24],[-26,44]],3,P.l);lin(g,[[4,29],[-8,54]],3,P.l);g.restore();return tips},hy:[30,-112],hr:[58,-58]}];
