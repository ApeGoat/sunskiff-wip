'use strict';
// Profile pictures. Drawn small, then squashed to a few greys and one colour, like everything else on this machine.
const PFPS={};{const k='#0b0a0c',s='#4a463f',m='#9a917d',l='#f1e6cb';
 const B=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},O=(g,c,x,y,r,q=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,q,0,0,7);g.fill()},P=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()},L=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},T=(g,c,t,x,y,z)=>{g.fillStyle=c;g.font=`700 ${z}px Menlo,"DejaVu Sans Mono",monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
 const Y='#ffd800',U='#4c83ff',R='#ff4a4a',G='#7dffa8',N='#ff58b0';
 // each: [background, how to draw it on a 40 by 40 square]
 Object.assign(PFPS,{
 // never uploaded one. The default face, with a number where the name goes
 '213':[s,g=>{O(g,m,20,15,7);O(g,m,20,37,14,13);B(g,k,9,28,22,9);T(g,l,'213',20,33,9)}],
 'clerk_40':[l,g=>{B(g,k,15,5,10,9);O(g,k,20,8,7,6);B(g,s,17,13,6,8);B(g,k,8,21,24,7);B(g,R,7,31,26,3);T(g,k,'40',20,37,5)}],
 'dead_air':[k,g=>{B(g,l,5,9,30,22);B(g,k,8,12,24,16);for(const x of[14,26]){L(g,R,2.6,x-3,16,x+3,22);L(g,R,2.6,x+3,16,x-3,22)}L(g,l,1.6,14,25.5,17,24.5,20,25.5,23,24.5,26,25.5);L(g,l,2,14,3,20,9,27,2);B(g,l,10,31,4,4);B(g,l,26,31,4,4)}],
 'vig':[Y,g=>{for(const [a,b]of[[4,8],[4,20],[4,32],[36,8],[36,20],[36,32]])L(g,k,4,20,20,a,b);for(const [a,b]of[[4,8],[4,20],[4,32],[36,8],[36,20],[36,32]])O(g,l,a,b,3.4);O(g,k,20,20,9);B(g,Y,13,16,14,4);T(g,l,'$',20,25,8)}],
 'parts_guy':[G,g=>{B(g,k,3,12,22,15);P(g,k,26,16,33,16,37,22,37,27,26,27);B(g,l,28,18,5,4);O(g,k,10,29,4);O(g,k,30,29,4);O(g,l,10,29,1.7);O(g,l,30,29,1.7);L(g,l,2,7,16,20,16);L(g,l,2,7,20,16,20);B(g,s,1,33,38,2)}],
 // a wrench in sunglasses
 'wrench':[U,g=>{P(g,l,14,2,18,2,18,9,22,9,22,2,26,2,29,8,26,15,24,16,24,36,16,36,16,16,14,15,11,8);B(g,k,9,17,10,6);B(g,k,21,17,10,6);B(g,k,8,17,24,2);L(g,l,1.2,12,21,14,19);L(g,l,1.2,24,21,26,19);L(g,k,1.6,17,29,20,30.5,24,28)}],
 'show_legal':[k,g=>{g.save();g.translate(18,16);g.rotate(-.6);B(g,l,-10,-6,20,12);B(g,Y,-12,-7,4,14);B(g,Y,8,-7,4,14);B(g,m,-2,6,4,18);g.restore();B(g,l,6,32,28,4);T(g,m,'RACE',20,38,4)}],
 'show_casting':[R,g=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?7:16;p.push(20+Math.cos(a)*q,21+Math.sin(a)*q)}P(g,Y,...p);O(g,k,16,20,1.8);O(g,k,24,20,1.8);L(g,k,1.8,15,25,20,28,25,25)}],
 'show_salvage':[l,g=>{P(g,k,6,20,18,6,35,6,35,34,18,34);O(g,l,13,20,2.6);T(g,Y,'$',26,20,18)}],
 'odds_desk':[k,g=>{P(g,l,2,20,12,10,20,8,28,10,38,20,28,30,20,32,12,30);O(g,U,20,20,9);O(g,k,20,20,4.4);O(g,l,23,17,1.8)}],
 'brine_collections':[Y,g=>{bottle(g);L(g,l,1.8,15,28,20,31,25,28);O(g,l,16.5,23,1.6);O(g,l,23.5,23,1.6)}],
 'brine_cola':[k,g=>{bottle(g,Y,'#7a6800');B(g,k,11,23,18,7);T(g,Y,'BRN',20,27,7)}],
 'old_boat':[U,g=>{O(g,Y,30,9,5);P(g,l,19,5,19,23,7,23);P(g,m,21,9,31,23,21,23);P(g,k,4,24,36,24,31,31,10,31);P(g,Y,0,33,12,30,22,34,33,30,40,33,40,40,0,40)}],
 // a candle
 'no name':[k,g=>{B(g,l,15,18,10,18);B(g,m,22,18,3,18);B(g,s,8,35,24,3);L(g,s,1.5,20,18,20,14);P(g,Y,20,3,25,12,20,16,15,12);O(g,l,20,12,2,3)}],
 // helmet too big, thumbs up
 'dell_22':[U,g=>{O(g,m,18,20,8,10);O(g,l,18,14,14,11);B(g,k,9,16,18,6);L(g,l,1.6,12,20,15,18);L(g,k,1.6,14,26,18,28,22,26);O(g,k,18,38,14,9);B(g,m,29,22,8,8);B(g,m,30,14,3.4,10)}],
 // drawn in crayon, probably on a wall
 'lunchbox_kid':[l,g=>{L(g,k,2,20,14,20,26);O(g,k,20,8,8,4);for(const [a,b]of[[7,11],[6,19],[33,11],[34,19],[9,27],[31,27]])L(g,k,1.8,20,18,a,b);for(const [a,b]of[[7,11],[6,19],[33,11],[34,19],[9,27],[31,27]])O(g,Y,a,b,2.6);g.strokeStyle=R;g.lineWidth=2.4;g.beginPath();g.arc(20,31,5.5,0,7);g.stroke();T(g,U,'hi',33,35,8)}],
 'sweeper_3':[G,g=>{L(g,k,3,28,2,16,24);P(g,k,9,22,21,28,16,38,2,33);for(let i=0;i<4;i++)L(g,G,1,12+i*2.4,27+i*1.2,6+i*3,34+i);O(g,k,31,33,2);O(g,k,26,36,1.4);O(g,k,35,37,1.4)}],
 'prince_of_gorp':[N,g=>{P(g,Y,6,29,4,10,13,18,20,6,27,18,36,10,34,29);B(g,k,6,29,28,4);O(g,k,20,23,2.4);O(g,k,12,24,1.7);O(g,k,28,24,1.7);T(g,l,'100% real',20,37,5)}],
 'last_bar':[k,g=>{B(g,Y,8,14,18,21);g.strokeStyle=Y;g.lineWidth=3.4;g.beginPath();g.arc(27,24,6,-1.5,1.5);g.stroke();O(g,l,11,13,5);O(g,l,17,11,6);O(g,l,23,13,5);for(const x of[12,17,22])B(g,k,x,20,2,11)}],
 'bets_on_nines':[Y,g=>{T(g,k,'9',20,22,38)}]});
 function bottle(g,c=k,d=s){B(g,c,16,2,8,9);P(g,c,16,10,24,10,29,18,29,38,11,38,11,18);P(g,d,16,10,18,10,15,19,15,38,11,38,11,18)}}
const pfpC={};function pfp(n){if(pfpC[n])return pfpC[n];const [bg,f]=PFPS[n]||['#4a463f',g=>{g.fillStyle='#f1e6cb';g.font='700 26px monospace';g.textAlign='center';g.fillText('?',20,29)}],N=40,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=bg;g.fillRect(0,0,N,N);f(g);
 const pal=['#0b0a0c','#4a463f','#9a917d','#f1e6cb','#ffd800','#4c83ff','#ff4a4a','#7dffa8','#ff58b0','#7a6800'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),im=g.getImageData(0,0,N,N),d=im.data;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;let b=0,q=1e9;pal.forEach((p,j)=>{const e=(p[0]-d[i])**2+(p[1]-d[i+1])**2+(p[2]-d[i+2])**2;if(e<q)q=e,b=j});const dk=y%2?.86:1;for(let j=0;j<3;j++)d[i+j]=pal[b][j]*dk}g.putImageData(im,0,0);return pfpC[n]=c.toDataURL()}
