'use strict';
// Your betting software. It watches the feed and finds a line. You can have three tickets running at once.
// t: what it says. time: only on bets that really have a clock. p: how done it is, 0 to 1. fail: the one thing that loses it. end: running out of clock wins it.
// dead: it cannot happen any more and that is nobody's fault, so the money comes back. not: bets it must never share a ticket or a race with.
const foe=g=>(2-g.r.phase)*4+g.r.hp;
const ACTS={fan:'fan',ring:'circles',wall:'wall',spiral:'spiral',laser:'lasers',flower:'flower',charges:'bombs',bubbles:'bubbles',torpedo:'charge',floats:'floats',net:'net',trawl:'drag net'};
const nextAct=g=>{const L=PHASES[g.r.kind][g.r.phase];return L[g.r.k%L.length]};
const BETS=[
 {id:'clean',t:'No hits, 12 s',time:12,x:1.9,why:'Stay clean',ok:g=>1,p:(g,s,u)=>u,fail:(g,s)=>g.hits>s.hits,end:1,not:['hit']},
 {id:'graze',t:'3 near misses',x:1.9,why:'Lose it if you get hit',ok:g=>g.r.phase||g.t>8,p:(g,s)=>(g.graze-s.graze)/3,fail:(g,s)=>g.hits>s.hits,not:['hit']},
 {id:'first',t:'Hit him first',x:1.9,why:'Before he hits you',ok:g=>g.p.charge>.3&&g.r.stun<=0,p:(g,s)=>s.foe-foe(g),fail:(g,s)=>g.hits>s.hits,not:['hit','spear']},
 {id:'spear',t:'Next throw hits',x:1.7,why:'Lose it if you miss',ok:g=>g.p.charge>.3&&g.r.stun<=0&&!g.spears.length&&!g.p.pend,p:(g,s)=>s.foe-foe(g),fail:(g,s)=>g.throws>s.throws&&!g.p.pend&&!g.spears.some(a=>!a.back)&&g.p.throwT>.5,not:['first']},
 {id:'dodge',t:g=>'Dodge next '+ACTS[nextAct(g)],x:1.7,why:'It counts when it starts',ok:g=>g.r.act&&g.r.stun<=0&&ACTS[nextAct(g)],on:g=>({act:nextAct(g),k:g.r.k,ph:g.r.phase}),
  tick:(g,L,dt)=>{const s=L.s;if(!s.on&&g.r.act===s.act&&g.r.k>s.k){s.on=1;s.h0=g.hits;s.c=0}if(s.on&&g.r.act!==s.act)s.c+=dt},
  p:(g,s)=>!s.on?0:s.c>1.3?1:.5,fail:(g,s)=>s.on&&g.hits>s.h0,dead:(g,s)=>!s.on&&(g.r.phase!==s.ph||g.r.k>s.k+1),say:s=>s.on?'NOW':'wait',not:['hit']},
 {id:'phase',t:g=>'Clean till phase '+(g.r.phase+1)+' ends',x:3.4,why:'Not one hit',ok:g=>g.r.hp>=3&&g.r.stun<=0,p:(g,s)=>g.r.phase!==s.ph||g.mode!=='play'?1:(s.hp-g.r.hp)/(s.hp+.01),fail:(g,s)=>g.hits>s.hits,not:['hit','clean','under']},
 {id:'under',t:g=>'Max 2 hits, phase '+(g.r.phase+1),x:1.7,why:'Two is fine, three is not',ok:g=>g.r.hp>=3&&g.r.stun<=0,p:(g,s)=>g.r.phase!==s.ph||g.mode!=='play'?1:(s.hp-g.r.hp)/(s.hp+.01),fail:(g,s)=>g.hits>=s.hits+3,say:(s,g)=>g.hits-s.hits+'/2',not:['phase']},
 {id:'worm',t:'Ride under a worm',time:12,x:2.8,why:'Something is moving',ok:g=>g.worms.some(w=>w.t<1),p:(g,s)=>g.under-s.under,not:[]},
 {id:'edge',t:'Touch the edge',time:12,x:1.7,why:'Ride to a border',ok:g=>Math.abs(g.p.x)<20,p:(g,s)=>Math.abs(g.p.x)/34.8,not:[]},
 {id:'fast',t:'Hit top speed',time:9,x:1.6,why:'Hold boost',ok:g=>g.p.v<40,p:(g,s)=>(g.p.v-s.v)/(49.5-s.v),not:['low']},
 {id:'hit',t:'Drone takes a hit',time:12,x:1.5,why:'Easy to fix',ok:g=>g.p.fuse<.5&&g.shots.length>6,p:(g,s)=>g.hits-s.hits,rig:1,not:['clean','graze','first','dodge','phase']},
 {id:'rock',t:'Scrape a rock',time:14,x:1.9,why:'Rock ahead',ok:g=>g.rocks.some(o=>!o.used&&o.z-g.p.z>70&&o.z-g.p.z<190&&Math.abs(o.x-g.p.x)<26),p:(g,s)=>g.scrapes-s.scrapes,rig:1,not:[]},
 {id:'low',t:'1 second too slow',time:12,x:2,why:'Let go of boost',ok:g=>g.p.fuse<.3,p:(g,s)=>g.lowT-s.lowT,rig:1,not:['fast']}];
const KILLS=[{id:'spear',t:'Run it through',x:1.5,win:.24,how:'Leap and spear it'},{id:'drag',t:'Drag it',x:2.4,win:.15,how:'Hook it off the wheel'},{id:'worm',t:'Feed the worm',x:4,win:.085,how:'Let the desert eat'}];
const HAULKILLS=[KILLS[0],{id:'ball',t:'Its own ball',x:2.4,win:.15,how:'Swing it at its head'},KILLS[2]],TWINKILLS=[KILLS[0],{id:'disc',t:'Its own disc',x:2.4,win:.15,how:'Catch it, throw it back'},KILLS[2]],DIVEKILLS=[KILLS[0],{id:'disc',t:'Its own charge',x:2.4,win:.15,how:'Catch it, throw it back'},KILLS[2]],SKIPKILLS=[KILLS[0],{id:'drag',t:'Its own net',x:2.4,win:.15,how:'Wrap it up and drag it'},KILLS[2]],killsFor=g=>[KILLS,HAULKILLS,TWINKILLS,KILLS,DIVEKILLS,SKIPKILLS][g.r.kind];
// the harder the phase, the more lines there are, the better they pay and the more he will put down.
const PAY=[.9,1.2,1.6],PUT=[.06,.08,.12],GAP=[4.5,2.8,1.5],MANY=3,OPEN9=6.5,ph9=g=>g.r.phase;
const newBook=bank=>({bank,offer:null,live:[],next:5.5,last:'',won:0,lost:0,net:0,made:0,ev:[]});
const snap=(d,g)=>({hits:g.hits,graze:g.graze,scrapes:g.scrapes,lowT:g.lowT,v:g.p.v,foe:foe(g),under:g.under,throws:g.throws,hp:g.r.hp,ph:g.r.phase,...(d.on?d.on(g):{})});
const clash=(a,b)=>a.id===b.id||a.not.includes(b.id)||b.not.includes(a.id);
const legOf=(d,g)=>({d,t:typeof d.t==='function'?d.t(g):d.t,x:d.x});
const stakeOf=(b,g,k)=>Math.min(b.bank,Math.max(20,Math.round(b.bank*PUT[ph9(g)]*k/10)*10));
// one new offer. About a third of them are parlays: two or three things at once, one stake, one big number.
function findLine(b,g){const busy=b.live.flatMap(T=>T.legs.filter(L=>!L.st).map(L=>L.d)),c=BETS.filter(d=>d.id!==b.last&&d.ok(g)&&!busy.some(q=>clash(q,d))),R=g.R,ph=ph9(g);if(!c.length)return null;
 const mk=(L,par)=>{let x=1;for(const q of L)x*=1+(q.x-1)*PAY[ph];x*=(.92+R()*.18)*(g.parts.slip>1?1.3:g.parts.slip?1.2:1);return{legs:L,par,x:Math.max(1.2,Math.round(x*10)/10),stake:stakeOf(b,g,par?.6:1),t:0}};
 if(b.seen&&!b.live.some(T=>T.par)&&R()<[.22,.34,.42][ph]){const L=[],n=ph&&R()<.5?3:2,q=c.filter(d=>!d.rig&&d.id!=='worm');while(L.length<n&&q.length){const d=q.splice(Math.floor(R()*q.length),1)[0];if(!L.some(l=>clash(l.d,d)))L.push(legOf(d,g))}if(L.length>1)return mk(L,1)}
 const hot=c.filter(d=>d.id==='worm'||d.id==='dodge'||d.id==='rock'),d=hot.length&&R()<.45?hot[Math.floor(R()*hot.length)]:c[Math.floor(R()*c.length)];b.last=d.id;return mk([legOf(d,g)],0)}
function tickBook(b,g,dt){const over=g.mode!=='play',end=g.mode==='finish'||g.mode==='won',h=dt*g.slow;if(over)b.offer=null;
 for(const T of b.live){for(const L of T.legs){if(L.st)continue;const d=L.d;L.at+=h;if(d.tick&&!over)d.tick(g,L,h);const u=d.time?L.at/d.time:0;L.p=clamp(d.p(g,L.s,u),0,1);
   if(L.p>=1&&!d.end)L.st=1;else if(d.fail&&d.fail(g,L.s))L.st=-1;else if(L.p>=1)L.st=1;else if(d.dead&&d.dead(g,L.s))L.st=2;else if(d.time&&u>=1)L.st=d.end?1:-1;else if(over)L.st=end?2:-1;if(L.st===1&&T.par)b.ev.push(['leg',T,L])}
  if(T.legs.some(L=>L.st<0))settle(b,T,-1);else if(T.legs.every(L=>L.st))settle(b,T,T.legs.some(L=>L.st===1)?1:2)}
 b.live=b.live.filter(T=>!T.done);if(over)return;
 if(b.offer){b.offer.t+=dt;if(b.offer.t>OPEN9){b.offer=null;b.next=GAP[ph9(g)]*.6;b.ev.push('gone')}}
 else if((b.next-=h)<=0){if(b.bank<20||g.r.stun>0||b.live.length>=MANY){b.next=.8;return}const o=findLine(b,g);if(!o){b.next=1;return}b.offer=o;b.ev.push(o.par?'parlay':'offer');if(!b.live.length&&!(g.slowT>0)){g.slowTo=.45;g.slowT=1}}}
function accept(b,g){const o=b.offer;if(!o||g.mode!=='play')return false;b.bank-=o.stake;b.seen=1;b.live.push({legs:o.legs.map(L=>({...L,at:0,p:0,st:0,s:snap(L.d,g)})),x:o.x,stake:o.stake,par:o.par,n:++b.made});b.offer=null;b.next=GAP[ph9(g)];b.ev.push('accept');return true}
// a leg that was called off drops out, and the rest of the parlay still pays, for a bit less
function settle(b,T,r){T.done=r;T.t=T.par?'parlay of '+T.legs.length:T.legs[0].t;T.rig=T.legs.some(L=>L.d.rig);if(r===2){b.bank+=T.stake;b.ev.push(['push',T]);return}if(r<0){b.lost++;b.net-=T.stake;b.ev.push(['lose',T]);return}
 let x=T.x;for(const L of T.legs)if(L.st===2)x/=1+(L.x-1);const v=Math.round(T.stake*Math.max(1.2,x));b.bank+=v;b.won++;b.net+=v-T.stake;b.ev.push(['win',T,v])}
if(typeof module!=='undefined')module.exports={BETS,newBook,tickBook,accept,KILLS};
