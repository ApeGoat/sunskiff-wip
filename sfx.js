'use strict';
// Every noise the game makes, except the music. Nothing is a file: each one is a few layers of tone and filtered noise.
// makeSfx(ac,out) works on a live or an offline audio context, so the sounds can be measured as well as played.
function makeSfx(ac,out){
 const len=ac.sampleRate*2,nb=ac.createBuffer(1,len,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 const env=(g,t,v,atk,dur)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0004,t+Math.max(atk+.01,dur))};
 // a tone. f to `to`, over d seconds. lp keeps the buzz out of it
 const tone=(f,to,dur,v,o={})=>{const t=ac.currentTime+(o.at||0),a=ac.createOscillator(),g=ac.createGain(),q=ac.createBiquadFilter();a.type=o.type||'sine';a.frequency.setValueAtTime(f,t);if(to&&to!==f)a.frequency.exponentialRampToValueAtTime(to,t+dur*(o.bend||1));q.type='lowpass';q.frequency.value=o.lp||6000;q.Q.value=.4;env(g,t,v,o.atk||.004,dur);a.connect(q);q.connect(g);g.connect(out);a.start(t);a.stop(t+dur+.05)};
 // air, sand, metal scrape. A band of noise that moves from f to `to`
 const air=(f,to,dur,v,o={})=>{const t=ac.currentTime+(o.at||0),s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;s.loop=true;q.type=o.type||'bandpass';q.Q.value=o.q||.8;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(to||f,t+dur);env(g,t,v,o.atk||.004,dur);s.connect(q);q.connect(g);g.connect(out);s.start(t,Math.random()*1.5);s.stop(t+dur+.05)};
 // struck metal: partials that do not line up
 const clang=(f,dur,v,at=0)=>{[1,1.51,2.32,3.17,4.1].forEach((k,i)=>tone(f*k*(1+(Math.random()-.5)*.012),0,dur/(1+i*.55),v/(1+i*.7),{at}))};
 const thud=(f,dur,v,at=0)=>tone(f,f*.32,dur,v,{at,bend:.7});
 const boom=(k=1)=>{thud(110,1.2*k,.45);air(2600,140,1.5*k,.6,{type:'lowpass',atk:.002});air(620,240,1.6*k,.4,{at:.04});for(let i=0;i<7;i++)air(1400+Math.random()*1800,500,.05+Math.random()*.08,.1,{at:.12+Math.random()*.9*k,q:1.5})};
 const PENTA=[523,587,659,784,880,1047];
 const S={
  // you
  boost:()=>{air(380,1300,.3,.5,{atk:.05,q:.7});air(1300,480,.4,.26,{at:.24,atk:.05,q:.7});tone(300,150,.26,.12,{type:'triangle',lp:700,atk:.012});thud(110,.2,.2)},
  brake:()=>{tone(440,110,.6,.17,{type:'triangle',lp:900});tone(190,48,.7,.18);air(1300,260,.55,.3)},
  brakeoff:()=>{tone(150,360,.28,.12,{type:'triangle',lp:900,atk:.06});air(300,1300,.32,.34,{atk:.14})},
  graze:n=>{air(1700,2600,.1,.16,{atk:.02,q:1.4});tone(PENTA[(n||0)%6],0,.17,.13,{at:.02})},
  hit:()=>{thud(160,.3,.45);air(1300,420,.24,.75);clang(294,.34,.2)},
  throw:()=>{air(500,2200,.17,.26,{atk:.05,q:1});thud(170,.1,.22)},
  hitR:()=>{thud(120,.36,.6);clang(294,.55,.2);air(2400,300,.28,.3,{type:'lowpass'})},
  plate:()=>{clang(523,.4,.16);thud(180,.12,.3)},
  catch:()=>{tone(420,630,.09,.16);air(1800,2600,.06,.1)},
  scrape:()=>{air(1900,2700,.22,.16,{q:3,atk:.03});tone(440,620,.14,.07)},
  // him
  pew:()=>tone(430,210,.08,.075,{type:'triangle',lp:1500}),
  warn:()=>{tone(494,0,.09,.13,{type:'triangle',lp:2000});tone(494,0,.09,.13,{type:'triangle',lp:2000,at:.13})},
  laser:()=>{tone(820,110,.3,.16,{type:'sawtooth',lp:1300});air(2600,500,.3,.18);thud(130,.2,.3)},
  slam:()=>{thud(120,.55,.55);air(1500,180,.45,.6,{type:'lowpass'});air(620,240,.3,.3)},
  worm:()=>{tone(66,42,1.5,.3,{atk:.35});air(420,240,1.6,.85,{atk:.4,q:.6});for(let i=0;i<6;i++)air(800,380,.14,.26,{at:.2+i*.2,atk:.02})},
  ram:()=>{tone(92,208,1,.26,{type:'sawtooth',lp:560,atk:.2});air(300,1000,1,.5,{atk:.35})},
  foam:()=>air(1900,1100,.3,.12,{atk:.05,q:.7}),
  foamed:()=>{air(1500,420,.36,.24,{atk:.02});tone(170,85,.25,.16)},
  shuf:()=>{tone(660,330,.16,.07,{type:'triangle'});air(2200,900,.14,.07)},
  twin:()=>boom(.7),
  yank:()=>{tone(150,62,.32,.3,{type:'sawtooth',lp:600});clang(240,.25,.1)},
  smash:()=>{thud(130,.2,.3);for(let i=0;i<6;i++)air(900+Math.random()*900,300,.1,.42,{at:i*.035,q:1.2})},
  // the big ones
  phase:()=>{boom(.8);clang(147,1.2,.22,.03)},
  stagger:()=>{thud(100,1,.4);clang(147,1.6,.26);air(1800,180,1.1,.5,{type:'lowpass'})},
  killok:()=>{tone(523,0,.12,.18,{type:'triangle'});tone(784,0,.32,.2,{type:'triangle',at:.09})},
  killmiss:()=>{tone(466,262,.4,.26,{type:'triangle',lp:1500});thud(110,.2,.22)},
  stab:()=>{air(900,3400,.12,.3,{atk:.05});clang(392,.6,.22,.09);thud(130,.35,.6,.09)},
  boomR:()=>boom(1.2),boomP:()=>boom(1),
  // on the road at night
  hook:()=>{clang(440,.22,.16);tone(130,210,.2,.14,{lp:700})},
  snap:()=>{air(3000,700,.16,.28);tone(320,70,.3,.2,{type:'triangle'})},
  strap:()=>{air(1300,400,.2,.3);clang(262,.5,.2);tone(392,0,.2,.13,{at:.1,type:'triangle'});tone(523,0,.3,.13,{at:.2,type:'triangle'})},
  crate:()=>{S.strap();thud(80,.6,.6,.15);tone(784,0,.45,.14,{at:.32,type:'triangle'})},
  gate:()=>{tone(147,73,1.1,.22,{type:'sawtooth',lp:700});clang(147,.9,.2,.5)},
  spot:()=>{tone(1047,0,.07,.13,{type:'triangle'});tone(784,0,.12,.13,{type:'triangle',at:.09})},
  caught:()=>{tone(147,73,1.1,.32,{type:'sawtooth',lp:700});tone(155,77,1.1,.28,{type:'sawtooth',lp:700});air(1200,120,.7,.3,{type:'lowpass'})},
  door:()=>{thud(90,1.4,.4);air(520,190,1.7,.6,{atk:.2});clang(131,1.3,.18,.9)},
  // the small drone
  block:()=>{clang(620+Math.random()*120,.11,.13);air(1800,900,.06,.14)},
  shove:()=>{thud(130,.2,.3);air(900,300,.26,.6)},
  hush:()=>{tone(220,0,1.8,.1,{atk:.4});tone(330,0,1.8,.09,{atk:.6})},
  lift:()=>{tone(52,82,6,.24,{atk:1});air(260,900,6.5,.75,{atk:.9,q:.5});air(120,300,6.5,.5,{type:'lowpass',atk:.6})},
  cut:()=>air(1300,700,.3,.22,{q:.6}),
  // the bomb
  beep:()=>{tone(988,0,.075,.26,{type:'triangle',lp:3000});tone(494,0,.075,.12)},
  tick:()=>tone(740,0,.045,.08,{type:'triangle',lp:2600})};
 // a sound cannot stack on itself: ten bullets in one frame are one shot, not ten
 const last={},GAP={pew:.075,graze:.05,warn:.15,block:.05,hit:.1,slam:.06,foam:.12,boost:.4};
 const play=(k,...a)=>{if(!S[k])return;const t=ac.currentTime;if(last[k]!==undefined&&t-last[k]<(GAP[k]||.03))return;last[k]=t;S[k](...a)};
 // the engine: always there, low, and it leans on you when you push
 let E=null;const engine=()=>{const g=ac.createGain(),o=ac.createOscillator(),o2=ac.createOscillator(),lp=ac.createBiquadFilter(),s=ac.createBufferSource(),bp=ac.createBiquadFilter(),wg=ac.createGain(),og=ac.createGain();o.type='sawtooth';o2.type='triangle';lp.type='lowpass';lp.frequency.value=160;lp.Q.value=.6;og.gain.value=.085;o.connect(lp);o2.connect(lp);lp.connect(og);og.connect(g);s.buffer=nb;s.loop=true;bp.type='bandpass';bp.frequency.value=400;bp.Q.value=.5;wg.gain.value=0;s.connect(bp);bp.connect(wg);wg.connect(g);g.gain.value=0;g.connect(out);o.start();o2.start();s.start();return{g,o,o2,lp,bp,wg}};
 // on: 0 silent, 1 racing. v: speed. b: how hard the button is pushing. sl: how slow time is
 const drive=(on,v=0,b=0,sl=1,small=0)=>{if(!on&&!E)return;if(!E)E=engine();const t=ac.currentTime,k=(p,x,c)=>p.setTargetAtTime(x,t,c),n=Math.max(0,Math.min(1,(v-20)/30)),f=(66+n*46+b*18)*(.55+.45*sl)*(small?2.2:1);k(E.g.gain,on?1:0,on?.12:.05);k(E.o.frequency,f,.09);k(E.o2.frequency,f*1.504,.09);k(E.lp.frequency,330+n*220+b*420,.1);k(E.bp.frequency,(420+n*300+b*280)*(.4+.6*sl),.12);k(E.wg.gain,(.03+n*.05+b*.11)*(small?.6:1),.1)};
 return{play,drive,names:Object.keys(S),tone,air}}
