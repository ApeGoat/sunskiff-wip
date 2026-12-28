'use strict';
// Your betting software. It watches the feed, finds a line, and you have a few seconds to take it, then make it come true.
const BETS=[
 {id:'clean',t:'No hits',time:8,x:1.8,why:'Stay clean',ok:g=>1,fail:(g,s)=>g.hits>s.hits,end:true,p:(g,s,u)=>u},
 {id:'graze',t:'3 close calls',time:10,x:2.4,why:'Skim the bullets',ok:g=>g.r.act||g.shots.length>4,p:(g,s)=>(g.graze-s.graze)/3},
 {id:'hit',t:'Drone takes a hit',time:7,x:1.7,why:'Easy to fix',ok:g=>g.p.fuse<.5&&g.shots.length>6,p:(g,s)=>g.hits-s.hits},
 {id:'rock',t:'Scrape a rock',time:9,x:2.6,why:'Rock ahead',ok:g=>g.rocks.some(o=>!o.used&&o.z-g.p.z>70&&o.z-g.p.z<190&&Math.abs(o.x-g.p.x)<26),p:(g,s)=>g.scrapes-s.scrapes},
 {id:'low',t:'1 second too slow',time:8,x:2.3,why:'Let go of boost',ok:g=>g.p.fuse<.3,p:(g,s)=>g.lowT-s.lowT},
 {id:'fast',t:'Hit top speed',time:6,x:1.7,why:'Hold boost',ok:g=>g.p.v<40,p:(g,s)=>(g.p.v-s.v)/(49.5-s.v)},
 {id:'spear',t:'Spear lands',time:9,x:1.9,why:'Get in line',ok:g=>g.p.charge>.55&&g.r.stun<=0,p:(g,s)=>s.foe-foe(g)},
 {id:'edge',t:'Touch the edge',time:6,x:1.8,why:'Ride to a border',ok:g=>Math.abs(g.p.x)<20,p:(g,s)=>Math.abs(g.p.x)/34.8},
 {id:'ram',t:'Dodge the charge',time:5,x:1.6,why:'It is lining you up',ok:g=>g.r.ram&&!g.r.ram.go,p:(g,s)=>g.rams-s.rams},
 {id:'net',t:'Slip through the net',time:5,x:1.7,why:'One hole in it',ok:g=>g.nets.some(n=>n.t<.6),p:(g,s)=>g.slips-s.slips},
 {id:'worm',t:'Ride under a worm',time:9,x:2.8,why:'Something is moving',ok:g=>g.worms.some(w=>w.t<1),p:(g,s)=>g.under-s.under}];
const foe=g=>(2-g.r.phase)*4+g.r.hp;
const KILLS=[{id:'spear',t:'Run it through',x:1.5,win:.24,how:'Leap and spear it'},{id:'drag',t:'Drag it',x:2.4,win:.15,how:'Hook it off the wheel'},{id:'worm',t:'Feed the worm',x:4,win:.085,how:'Let the desert eat'}];
const HAULKILLS=[KILLS[0],{id:'ball',t:'Its own ball',x:2.4,win:.15,how:'Swing it at its head'},KILLS[2]],TWINKILLS=[KILLS[0],{id:'disc',t:'Its own disc',x:2.4,win:.15,how:'Catch it, throw it back'},KILLS[2]],DIVEKILLS=[KILLS[0],{id:'disc',t:'Its own charge',x:2.4,win:.15,how:'Catch it, throw it back'},KILLS[2]],SKIPKILLS=[KILLS[0],{id:'drag',t:'Its own net',x:2.4,win:.15,how:'Wrap it up and drag it'},KILLS[2]],killsFor=g=>[KILLS,HAULKILLS,TWINKILLS,KILLS,DIVEKILLS,SKIPKILLS][g.r.kind];
const newBook=bank=>({bank,offer:null,live:null,next:5.5,last:'',won:0,lost:0,net:0,ev:[]});
const stakeOf=b=>Math.min(b.bank,Math.max(20,Math.round(b.bank*.02)*10));
function tickBook(b,g,dt){
 if(g.mode!=='play'){b.offer=null;if(b.live)settleLive(b,b.live.p>=1,g.mode==='finish'||g.mode==='won');return}
 if(b.live){const L=b.live;L.t+=dt*g.slow;const u=L.t/L.d.time;L.p=clamp(L.d.p(g,L.s,u),0,1);
  if(L.d.fail&&L.d.fail(g,L.s))settleLive(b,false);else if(L.p>=1)settleLive(b,true);else if(u>=1)settleLive(b,!!L.d.end)}
 else if(b.offer){b.offer.t+=dt;if(b.offer.t>5.5){b.offer=null;b.next=2.5;b.ev.push('gone')}}
 else if((b.next-=dt*g.slow)<=0){if(b.bank<20||g.r.stun>0){b.next=1;return}const c=BETS.filter(d=>d.id!==b.last&&d.ok(g));const hot=c.filter(d=>d.id==='worm'||d.id==='rock'||d.id==='ram'||d.id==='net');const d=hot.length&&g.R()<(hot[0].id!=="rock"?.7:.25)?hot[Math.floor(g.R()*hot.length)]:c[Math.floor(g.R()*c.length)];if(!d){b.next=1;return}
  b.last=d.id;b.offer={d,t:0,x:Math.round((d.x+(g.R()-.4)*.4)*(g.parts.slip?1.2:1)*10)/10,stake:stakeOf(b)};b.ev.push('offer');if(!(g.slowT>0)){g.slowTo=.45;g.slowT=1}}}
function accept(b,g){const o=b.offer;if(!o||g.mode!=='play')return false;b.bank-=o.stake;b.live={d:o.d,x:o.x,stake:o.stake,t:0,p:0,s:{hits:g.hits,graze:g.graze,scrapes:g.scrapes,lowT:g.lowT,v:g.p.v,foe:foe(g),under:g.under,rams:g.rams,slips:g.slips}};b.offer=null;b.ev.push('accept');return true}
function settleLive(b,ok,push){const L=b.live;b.live=null;b.next=4;if(push&&!ok){b.bank+=L.stake;b.ev.push(['push',L]);return}if(ok){const v=Math.round(L.stake*L.x);b.bank+=v;b.won++;b.net+=v-L.stake;b.ev.push(['win',L,v])}else{b.lost++;b.net-=L.stake;b.ev.push(['lose',L])}}
if(typeof module!=='undefined')module.exports={BETS,newBook,tickBook,accept,KILLS};
