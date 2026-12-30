'use strict';
// Every word of the plot lives here. Change anything: ids are what the rest of the game uses, the text is free.

// ---- the wall. th: which secret it belongs to. x, y: where it is pinned (percent).
const CLUES=[
 {id:'page40',th:'debt',n:'Page 40',a:'[p.40]',x:2,y:24,b:'Every Brine Cola says "drinking is agreeing". Page 40 of what you agreed to: the debt does not end when you do.'},
 {id:'widow',th:'debt',n:'The widow',a:'(o o)',x:41,y:51,b:'Her husband died owing Brine $300. She saw his hands on TV. Somebody else was wearing them.'},
 {id:'paper',th:'debt',n:'It goes up',a:'$ ++',x:80,y:25,b:'Every time a rider is rebuilt, the rebuild goes on the bill. Winning barely covers it.'},
 {id:'reissue',th:'debt',n:'New product',a:'213>214',x:21,y:76,b:'Each morning the rider is filed as a new product. New number. Same balance.'},
 {id:'seabed',th:'debt',n:'Sea floor',a:'~~~~',x:61,y:77,b:'The desert was an ocean. Brine Cola bottled it.'},
 {id:'blank',th:'copy',n:'"Blank"',a:'[    ]',x:60,y:24,b:'The show says riders come back blank. No pain, no memory, nobody in there.'},
 {id:'remembers',th:'copy',n:'He remembers',a:'1 2 3 4',x:1,y:75,b:'The Weaver sent you a list of every way you have killed him. In order. With times.'},
 {id:'intake',th:'copy',n:'Intake form',a:'[x] __',x:80,y:52,b:'The form for a new rider has a box for "previous occupation". Products do not have those.'},
 {id:'cam4',th:'copy',n:'Cam 4',a:'[ o  ]',x:41,y:76,b:'The rebuild room. Tomorrow\'s Weaver is already on the table. Today\'s has not raced yet.'},
 {id:'early',th:'bets',n:'Early money',a:'_/^^',x:21,y:25,b:'Brine shares moved four minutes before the race ended.'},
 {id:'seats',th:'bets',n:'Nine seats',a:'n n n n',x:61,y:50,b:'Nine people own the show. The same nine own the companies.'},
 {id:'odds',th:'bets',n:'The drone line',a:'x ?.?',x:2,y:50,b:'The show can price every rider. It cannot price you.'},
 {id:'sold',th:'bets',n:'The open slot',a:'[____]',x:21,y:51,b:'Volunteers pay to fill the open slot. Win one race and the family debt is gone. A few have won. The feed cut every time.'},
 {id:'bank',th:'copy',n:'The tanks',a:'[oo][oo]',x:41,y:25,b:'The winners are asleep under the sea floor. Each one is labelled with the rider they will replace.'},
 {id:'arm',th:'copy',n:'The name tag',a:'--[ ]',x:80,y:78,b:'A left arm, off a Brine truck. The tag says T. Hollis, owed $300. A name, not a number.'}];
// q: the question. set: every card you need to answer it. Order does not matter, but all of them have to be there and nothing else.
const STRINGS=[
 {id:'dead',c:'#ff4a4a',q:'Who were the riders before this?',set:['widow','arm','intake','page40'],n:'Dead debtors',b:'Riders are customers who died owing money. The company took the body as payment.'},
 {id:'all',c:'#ffd800',q:'Why does everybody on this planet owe Brine?',set:['seabed','page40'],n:'Everyone signed',b:'There is nothing else to drink on this planet. So everyone on it has agreed to page 40.'},
 {id:'never',c:'#ff8a3d',q:'Can a rider ever finish paying?',set:['paper','reissue','page40'],n:'It cannot be paid',b:'The debt belongs to the number, and they change the number every morning. Paying it does nothing.'},
 {id:'awake',c:'#5fe3ff',q:'The show says they come back empty. Is it lying?',set:['blank','remembers','intake'],n:'They are awake',b:'They remember every death. The show knows. It just does not put it on the lunchboxes.'},
 {id:'market',c:'#7dffa8',q:'Who makes money from the races, and how?',set:['early','seats','odds'],n:'The real bets',b:'Races move share prices. The nine seats trade first. Everyone else is betting on the leftovers.'},
 {id:'fixed',c:'#ff58b0',q:'Who knows the loser before the race is over?',set:['cam4','early','seats'],n:'They know who loses',b:'You only build the next one early if you already know this one will not make it.'},
 {id:'winners',c:'#b18cff',q:'Where do new riders come from?',set:['sold','bank','intake'],n:'Where winners go',b:'Win, and the show keeps you. When the public gets bored of a rider, they wake one of the winners and call them something else.'},
 {id:'why',c:'#ffffff',q:'Why are you harder to bet on than a volunteer?',set:['odds','sold'],n:'Why you matter',b:'Volunteers almost always lose, so they are safe to trade on. You were never on the list. You are the one thing they did not plan.'}];
// top row of the wall: who owns what. Only the desert is open.
const SEATS=[{id:'brine',n:'BRINE COLA',p:'the desert',open:1,c:'#ffd800',b:'Owns this planet, everything you can drink on it, and all three riders.'},{id:'gorp',n:'GORP',p:'no signal',c:'#ff58b0',b:'Heavy towing. They own a tow yard the size of a planet. You have no way to reach it yet.'},{id:'moth',n:'MOTH &amp; MOTH',p:'no signal',c:'#a8ff1a',b:'Insurance. They cover everything on a planet you have no way to reach yet.'},{id:'softsun',n:'SOFTSUN',p:'no signal',c:'#ffffff',b:'Sells light on a planet where the sky is always dark. They say it is pollution. You have no way to reach it yet.'},{id:'rest',n:'5 MORE',p:'? ? ?',c:'#eafff1',b:'Five more seats. No names.'}];

// ---- files the clerk will copy for you. w: what the file looks like open on the desk.
const FILES=[
 {id:'terms',n:'brine_terms_p40.txt',fee:800,clue:'page40',w:'<i>...and any balance left at the time of your ending will be collected from what is left of you.</i>'},
 {id:'form',n:'intake_form.pdf',fee:2500,clue:'intake',w:'<pre>number     [ 213 ]\nheight     [ cut ]\nprevious\noccupation [#####]</pre>'},
 {id:'plan',n:'seating_plan.pdf',fee:9000,clue:'seats',w:'<pre>[brine][gorp ][moth ]\n[#####][#####][#####]\n[#####][#####][#####]</pre><i>same names on the trophies</i>'},
 {id:'214',n:'product_214.pdf',fee:30000,clue:'reissue',w:'<i>Product 213 closed. Product 214 issued. Balance carried over.</i><i>Stamped 06:00. Every day.</i>'},
 {id:'cam',n:'rebuild_cam_4',fee:120000,clue:'cam4',w:'<pre> CAM 4   REC\n .--------.\n | _/oo\\_ |\n |  /||\\  |\n `--------`</pre><i>label: TOMORROW</i>'}];

// ---- mail. c: clue you get by reading it. r: answers, as [button, what it does].
const STORY_MAIL=[
 {id:'salvage',f:'show_salvage',s:'buy a piece',b:'Official wrecks, official prices. A clean kill leaves clean parts. A worm leaves crumbs. Taking things off the track yourself is theft, and we do count the pieces.'},
 {id:'w1',f:'213',s:'you again',c:'paper',b:n=>`You have broken me ${n} times. Each time they fix me and put it on my bill. I was nearly out before you came. They say I come back blank. I do not. Lose to me once, on purpose. Last thirty seconds first so it looks real. When I win, they leave me alone for an hour, and I can write.`,r:[['I will lose to you','job:throw'],['Not yet','no']]},
 {id:'w2',f:'213',s:'the list',c:'remembers',b:'Thank you. Here is the list. Speared, 14:02. Worm, 21:40. Speared again, 09:15. It goes on. I keep it so that somebody does. Do not feel bad. You are the only one of them who ever wrote back.'},
 {id:'w3',f:'213',s:'four minutes',b:'You paid it. I watched the number go to zero. I had about four minutes. Then they gave me a new number and the old bill. Money will never do it. We have to stop them from building the next one. I am finding out where they do it.'},
 {id:'i1',f:'clerk_40',s:'I stamp the forms',b:'I work at show_legal. I also owe money, so we have that in common. I can copy files for you. They cost a lot, because if I am caught I will be fired, and around here fired means hired. The list is on your wall.',r:[['Show me the wall','wall']]},
 {id:'c1',f:'dead_air',s:'we want it off',c:'odds',b:'We are going to take channel 9 off the air. The odds desk can price every rider in that race except you. So you scare them, and you can help us. We pay for small jobs during fights.',r:[['I am in','crew'],['I just want the money','crew']]},
 {id:'c2',f:'dead_air',s:'look at the clock',c:'early',b:'We used your signal to read the share desk. Brine moved four minutes before your race ended. Somebody sold before anybody lost.'},
 {id:'paid',f:'brine_collections',s:'thank you!',c:'reissue',b:n=>`We received $${n}. Account 213 is now closed. Product 214 was issued this morning, and owes $${n}. Have a fresh day.`},
 {id:'fine',f:'odds_desk',s:'a fine',b:n=>`Some of your bets came true a little too easily. We took $${n} from your wallet. We cannot find you, but we can find that. Next time we send someone to watch.`},
 {id:'insp',f:'odds_desk',s:'smile',b:'We are putting an inspector drone in your next race. If you win a funny bet while its light is on you, you lose the bet and pay it again. Everything else you do in the light is your own business.'},
 {id:'m1',f:'dead_air',s:'the 2 a.m. truck',b:'Every night at two, a Brine truck crosses the dunes to the track. It has never once delivered a drink. There is one crate on the back that is not on their list. We want to know what is in it. No cameras out there, so no bets either.',r:[['Show me the road','mission']]},
 {id:'m1b',f:'dead_air',s:'so that is it',b:'Parts. They move parts at night. We followed the tyre tracks back. They come up from the low ground, where the sea used to be deepest. There is a door down there somewhere. Give us a few days.'},
 {id:'m2',f:'dead_air',s:'a volunteer won once',b:'Our viewers keep asking the same thing. Where do the winners go? Somebody who used to work at channel 9 sent us a recording. It runs seven seconds longer than the one that aired. Look at the end.',r:[['Play the tape','tape']]},
 {id:'m3',f:'dead_air',s:'we need a winner',b:'We found the tanks. We do not know where they go from there, and nobody has ever come back to say. The only ones who get taken are winners. So we need somebody to win. A person called {v} bought the slot against the Weaver tonight. {v} is going to lose, unless something small flies next to them. Do not tell {v}. It would show on their face, and the show would see it.',r:[['I will fly it','mission']]},
 {id:'m2b',f:'dead_air',s:'about the tanks',b:'So that is the prize. When people get bored of a rider, they wake up a winner. And nothing makes a rider boring like watching him lose to the same drone every night. We are not blaming you. We just thought you should know.'},
 // strangers. One of them may write after a race.
 {id:'x_boat',x:1,f:'old_boat',s:'my boat',c:'seabed',b:'I watched your race from my boat. It has been on the same dune for forty years. That is sea floor you are riding on. Brine Cola bottled the rest.'},
 {id:'x_widow',x:1,f:'no name',s:'his hands',c:'widow',b:'My husband died last spring. He owed Brine Cola $300. Last night I saw his hands on TV. He had a scar from a tin. Somebody else was wearing them.'},
 {id:'x_dell',x:1,f:'dell_22',s:'any tips?',c:'sold',b:'I got the open slot!! I race tomorrow. If I win, my mom\'s tab is gone. You are the only one I have ever seen beat a rider. Any tips?',r:[['Stay fast','dell:go'],['Do not go','dell:warn'],['Pay $300 so he stays home','dell:pay']]},
 {id:'x_box',x:1,f:'lunchbox_kid',s:'u broke him',b:'you broke the weaver again. he is on my lunchbox. he always comes back tho so its ok. can u say hi to him',r:[['I will tell him','kid'],['He says hi','kid']]},
 {id:'x_sweep',x:1,f:'sweeper_3',s:'the pieces',b:'We clean the track after you. You are not supposed to know this, but some nights the pieces talk. Not much. Mostly they say "again?"'},
 {id:'x_prince',x:1,f:'prince_of_gorp',s:'URGENT money',b:'I am a prince of Gorp and my fortune is stuck in a towed car. Send $200 and I will send you $9,000,000.',r:[['Send $200','prince'],['No','no']]},
 {id:'x_bar',x:1,f:'last_bar',s:'on the house',b:'The whole bar watches you. They drink to you when you win and they drink to him when you do not. It is Brine Cola either way. It is all we have.'},
 {id:'x_nine',x:1,f:'bets_on_nines',s:'thanks',b:'I made $40 on your drone and quit gambling. I have bet a friend $200 that I stay quit.'},
 {id:'dell_ok',f:'dell_22',s:'stayed home',b:'I sold the slot back. Mom cried, the good kind. Somebody else took it before I even hung up.'},
 {id:'dell_no',f:'show_casting',s:'volunteer results',b:'Dell, 22. Lasted 41 seconds. The balance has been passed to his mother. Thank you for watching.'},
 {id:'kid2',f:'lunchbox_kid',s:'re: re: u broke him',b:'COOL. when i grow up im gonna sign too'},
 {id:'prince2',f:'prince_of_gorp',s:'thank you',b:'The car is free. I live in it now. There is no fortune.'}];

// ---- jobs: something to get done inside a fight. at: how much of it is needed.
const JOBS={throw:{n:'Lose to the Weaver',t:'last 30 s, then lose',b:'He asked. Last thirty seconds, then let the drone go.',from:'213',at:30},
 quiet:{n:'Dead air',t:'40 s, land no hits',b:'Go 40 seconds without landing a hit. We need a long, boring signal.',from:'dead_air',at:40},
 edge:{n:'Antenna',t:'ride the left edge, 8 s',b:'Our antenna is buried past the left edge. Ride along it for 8 seconds in total.',from:'dead_air',at:8},
 worm:{n:'Feeding time',t:'end it with the worm',b:'End it with the worm. The cameras always cut away for that, and we need the gap.',from:'dead_air',at:1}};

// who fills the open slot when it is not you. Names are built from one piece of each list, and one is never used twice.
const NAME9=[['Z','V','Qu','Kr','Th','Y','Dr','Gl','Vr','Sk','Br','M','N','Ph','Tz','Xh','R','Zh','Kl','Sw','J','Ob','Ul','Ek','Ix'],['a','e','i','o','u','aa','oo','ei','ae'],['rn','x','lv','zz','m','nth','rk','l','sk','b','rv','ng','th','mm','ld','vv','rg','nn','z'],['','','','a','o','ix','us','ee','-4','-7','-9','-11','-0','-X',' II','-K',' Vo',' Oon',' Tak']];

// what the chat says about them, by outfit, ride and weapon
const VOLTALK={vcourier:['that one delivered my lunch once','are they on the clock','leave it at the door'],voffice:['a TIE','this meeting could have been an email','hr is watching'],vdock:['dock crew. strong at least','there isnt even any water. what do they dock','union break in 3 2 1'],vsuperfan:['the hat and everything','THAT ONE WAS IN CHAT LAST WEEK','dream come true honestly'],vkitchen:['who is cooking tonight then','kitchen is short staffed again','heard, chef'],vhomemade:['is that a bucket','homemade :)','the cape is not safe'],
 vbike:['nice bike. was','that bike is a rental'],vsled:['theres no snow bro','a sled. in a desert'],vtrike:['is there still food in the box','THE TRIKE','thats a tricycle'],vfan:['its a fan on a plank','that thing is a ceiling fan'],
 vpistol:['that gun is for ducks','pew'],vrifle:['like 5 shots in that thing','wait for it'],vlaser:['who sold them a laser','ooh shiny'],vpipe:['a PIPE','sir that is plumbing'],vchain:['a chain. respect','thats off a gate'],
 vpanic:['the engine is going','hitting it never works','oh no','someone turn it off','i dont like this part'],vdash:['GOING IN','no no no no','GET HIM','what are you DOING'],vboom:['oh','thats it?','F','next','was going ok too','i had 30 seconds','somebody call home','who got the under']};

// ---- the recording in mission two. Who won, what they looked like, and the three things you can find after the cut.
const TAPE={who:'Ollo Tak, 29',look:{veh:'bike',wep:'chain',fit:'dock',c:'#5fe3ff',sw:0},
 start:'Channel 9 archive, never aired again. Play it.',cut:'That is where the feed always cuts. This copy keeps going. Drag through the static and hold still when you see something.',
 finds:['Headlights. Somebody was already waiting.','A bottle cap on the roof. Brine Cola.','They carry the winner to the truck.'],
 done:'The winner never went home. That truck still drives the same road at night.'};

// ---- missions. brief: what dead_air tells you. open: what is in the crate. know: added if the widow has written to you.
const MISSIONS={courier:{t:'The Courier',file:'the_courier.txt',go:'Open the crate',put:'Put the tag on the wall',map:'low ground                                        track\n  ~ ~ ~ . . ^ . . . . [==]> . . ^ . . . . . |gate|\n             you ->',
 brief:'Get behind the truck and your drone throws a hook. When it bites, let go of boost. Your weight does the pulling. Three straps, then the crate is yours. It is still a race drone, so the bomb still goes off under 240. Pull, boost, pull again. You have until the gate.',
 art:'   .------------------------------.\n   | . . : . salt . : . . . : . . |\n   |    _____________________     |\n   |   (_____________________]=-  |\n   |   . : .  |    . . : .   \'\'   |\n   | . . : [ T. HOLLIS ]  . : . . |\n   `------------------------------`',
 open:'No bottles. One left arm, packed in salt. It is still warm. There is a tag on the wrist, and it has a name on it, not a number. Under the name: owed $300.',
 know:' You have heard that number before. She said he had a scar from a tin. You check. He does.'},
 tape:{t:'The Tape',file:'follow_it.txt',go:'Look inside',put:'Put it on the wall',map:'track                                       low ground\n  |cut|  . . ^ . . . [==]> . . . ^ . . . . .  |door|\n              you ->',
 brief:'Same truck, same road, other direction. Follow it home. Stay on its tracks or you lose the trail. Stay out of its lights or they see you. Boosting makes you easier to spot, but the bomb still goes off under 240. No weapon tonight. You are not there.',
 art:'  .--.  .--.  .--.  .--.  .--.  .--.\n  |oo|  |oo|  |oo|  |oo|  |oo|  |  |\n  |/\\|  |/\\|  |/\\|  |/\\|  |/\\|  |  |\n  |  |  |  |  |  |  |  |  |  |  |  |\n  `--`  `--`  `--`  `--`  `--`  `--`\n  \'31   \'34   \'36   \'38   new   next',
 open:'A cold room under the old sea floor. Glass tanks in a row, with somebody asleep in all of them but one. They all won. There is a label on each tank. "Weaver, spare." "Diver, if ratings drop." The newest one says "Ollo Tak. Hold." The last tank is empty, and it is already on.',know:''},
 rig:{t:'The Fix',file:'fix_it.txt',map:'stands                                          finish\n  [cam]   . . \\ | / . . . . . . . . . .   |won?|\n     them ->    you ->              <- the Weaver',
 brief:'{v} is starting tonight. Fly in front of them and take the shots, they cannot hurt you. Shove the rocks out of the way. Stay out of the camera lights, because the show counts the drones. Nobody ever bets on a volunteer, so the odds are silly. But the odds desk checks big bets: the more you put on {v}, the bigger the camera lights get and the faster they catch you.'}},
FIXER={
 start:h=>[['This is {v}','{v} paid for the slot and thinks this is a fair race. {v} does not know you are here. Keep it that way.',h.vol],['This is you',`Small, and not on anybody's list. ${h.touch?'Slide to move. Hold boost to fly ahead, let go to drop back.':'Left and right to move. Hold boost to fly ahead, let go to drop back.'} His shots break on you and do not hurt.`,h.you],['{v}\'s bomb','If this runs out, {v} is gone. Get in front of the shots that would hit.',h.bar]],
 light:h=>[['The show is looking','That light is one of their cameras. If they get a good look at a second drone, it is over. Stay out of it.'+(h.bet>100?` You put $${h.bet} on this, so they are looking hard.`:''),h.light]],
 rocks:()=>[['Rocks','{v} is not good at rocks. Fly into one and it gets shoved aside. There are two cameras now.']],
 '213':(h,paid)=>[...(paid?[['You let me win','I asked you to throw a race, and you did. Nobody else ever has. This is me paying you back.',h.foe]]:[]),['I know what you are doing','And I am not going to stop you. You want to know where the winners go. So do I.',h.foe],['Why','If you find that place, maybe one day nobody builds me again. That is worth losing for.',h.foe],['I get to pick this one','They will build me again tomorrow. They always do. But the others just happened to me. This one is mine. Push {v} in front of me, and make it look real.',h.foe]],
 end:'You are stuck to the outside of a ship. {v} is asleep on the inside. Neither of you knows where it lands.',
 next:'That was one race, fixed by hand. When we land we set up a proper desk for it, and you choose who wins and how. - dead_air'};

// ---- breaking into a race. {who} is the volunteer who paid for the slot, {foe} the rider you get.
const HACK={lines:['ping casting.channel9 ... it answers','slot list, tonight',['cracking the lock','bar'],'race {race}, open slot. paid for by {who}',['swapping the name tag','steal'],'you are in. {n} drones in the rack','tonight you ride against'],
 free:['ping casting.channel9 ... it answers','slot list, tonight',['cracking the lock','bar'],'race {race}, open slot. nobody has bought it yet',['typing in a name that is not yours','steal'],'you are in. {n} drones in the rack','tonight you ride against'],
 hot:['odds desk is awake. be quiet'],
 again:['signal lost, race still running','nobody has closed the slot',['sending the next drone','bar'],'you are back with']};
// the wall is laid out in clumps. A question tells you how many cards to take from each.
const CLUMPS=[{id:'debt',n:'the debt',x:24,y:24,w:2,ids:['page40','seabed','paper','reissue']},{id:'body',n:'the bodies',x:552,y:24,w:3,ids:['widow','arm','intake','blank','remembers']},{id:'money',n:'the money',x:24,y:414,w:2,ids:['odds','sold','early','seats']},{id:'show',n:'behind the show',x:552,y:414,w:1,ids:['cam4','bank']}],OWNERS={n:'the owners',x:838,y:414};
const PRCL=[{id:'hall',n:'the hallway',x:24,y:24,w:2,ids:['boots','mud','clock']},{id:'night',n:'tonight',x:552,y:24,w:1,ids:['rain','cat']}];
// the practice wall: nothing to do with the story, and guessing is free
const PRC=[{id:'boots',th:'copy',n:'Wet boots',a:'_| _|',x:8,y:30,b:'By the door. Still dripping. They are not yours.'},{id:'rain',th:'debt',n:'Rain',a:"' ' '",x:42,y:22,b:'It only rained once tonight, from nine to ten.'},{id:'cat',th:'bets',n:'The cat',a:'=^.^=',x:72,y:34,b:'Asleep on the heater. Has been all day.'},{id:'mud',th:'copy',n:'Muddy stairs',a:'_-_-',x:24,y:62,b:'Fresh mud, going up. None coming back down.'},{id:'clock',th:'bets',n:'The clock',a:'( L )',x:58,y:64,b:'It has been broken since you moved in.'}],
PRS=[{id:'who',c:'#ff4a4a',q:'Is somebody in the house?',set:['boots','rain','mud'],n:'Somebody is upstairs',b:'The boots are wet, so they came in during the rain, after nine. The mud only goes up. They have not left.'}];
