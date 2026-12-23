"use strict";
/* ---------- Build a Song: learn four parts, press each onto the record, then play over them ---------- */
const PN=['Beat','Bass','Chords','Melody','Both hands'],half=(a,inst,d)=>a.map(([s,n,l])=>E(s,n,l||d,{inst})),bars=a=>a.flatMap((ch,i)=>ch.map(n=>E(i*16,n,14,{inst:'pad'})));
const CM=[60,64,67],GM_=[59,62,67],FM=[60,65,69],FLO=[57,60,65],CLO=[55,60,64],DLO=[57,62,66],AMI=[57,60,64],EMI=[55,59,64],EM_=[56,59,64],BM_=[54,59,63],DM_=[62,66,69],AM_=[61,64,69],BMI=[62,66,71],FSM=[61,66,69],GD=[62,67,71];
const BLUES=[...'CCCCFFCCGFCG'],chords=(a,st)=>a.flatMap((ch,i)=>ch.map(n=>E(i*st,n,st-(st>8?2:1),{inst:'pad'})));
/* notes one after another, as [note, steps]; note 0 is a rest. A tune that starts before the bar has its pickup at the end, where the loop comes round */
const run=(a,s=0)=>a.flatMap(([n,d])=>{const o=n?[E(s,n,d-(d>2?.5:.25))]:[];s+=d;return o});
const BUILD=[
{t:'Ode to Joy',bpm:76,len:64,parts:[
 {len:32,ev:two([D(0,0),D(4,1),D(8,0),D(12,1)])},
 {len:64,ev:half([[0,48],[8,48],[16,55],[24,55],[32,48],[40,52],[48,55],[56,55]],'bass',7)},
 {len:64,ev:bars([CM,GM_,CM,GM_])},
 {len:64,ev:half([[0,64],[4,64],[8,65],[12,67],[16,67],[20,65],[24,64],[28,62],[32,60],[36,60],[40,62],[44,64],[48,64,5.5],[54,62,1.75],[56,62,7]],'piano',3.5)}]},
{t:'When the Saints',bpm:88,len:128,parts:[
 {len:32,ev:two([D(0,0),D(4,1),D(8,0),D(10,0),D(12,1)])},
 {len:128,ev:half([0,1,2,3,4,5,6].flatMap(b=>[[b*16,48],[b*16+8,55]]).concat([[112,55],[120,50]]),'bass',7)},
 {len:128,ev:bars([CM,CM,CM,CM,CM,CM,CM,GM_])},
 {len:128,ev:half([[4,60],[8,64],[12,65],[16,67,14],[36,60],[40,64],[44,65],[48,67,14],[68,60],[72,64],[76,65],[80,67,7],[88,64,7],[96,60,7],[104,64,7],[112,62,14]],'piano',3.5)}]},
{t:'Canon in D',bpm:66,len:128,about:'Eight chords that go round and round, by Johann Pachelbel.',parts:[
 {len:32,ev:two([D(0,0),D(4,8),D(8,5),D(12,8)])},
 {len:128,ev:half([50,45,47,42,43,50,43,45].flatMap((n,i)=>[[i*8,n],[i*8+64,n]]).sort((a,b)=>a[0]-b[0]),'bass',7)},
 {len:128,ev:chords([DM_,AM_,BMI,FSM,GD,DM_,GD,AM_,DM_,AM_,BMI,FSM,GD,DM_,GD,AM_],8)},
 {len:128,ev:run([[78,8],[76,8],[74,8],[73,8],[71,8],[69,8],[71,8],[73,8],[74,4],[78,4],[81,4],[79,4],[78,4],[74,4],[78,4],[76,4],[74,4],[71,4],[74,4],[69,4],[67,4],[71,4],[69,4],[67,4]])}]},
{t:'Jingle Bells',bpm:100,len:128,about:'The beat needs both hands: two pads at once.',parts:[
 {len:32,ev:two([D(0,0),D(0,8),D(4,1),D(8,0),D(8,8),D(12,1)])},
 {len:128,ev:half([[48,55],[48,55],[48,55],[48,55],[41,48],[48,55],[50,43],[43,50]].flatMap(([a,b],i)=>[[i*16,a],[i*16+8,b]]),'bass',7)},
 {len:128,ev:chords([CM,CM,CM,CM,FM,CM,GM_,GM_],16)},
 {len:128,ev:run([[64,4],[64,4],[64,8],[64,4],[64,4],[64,8],[64,4],[67,4],[60,6],[62,2],[64,16],[65,4],[65,4],[65,6],[65,2],[65,4],[64,4],[64,4],[64,2],[64,2],[64,4],[62,4],[62,4],[64,4],[62,8],[67,8]])}]},
{t:'Clementine',bpm:92,len:96,about:'Your first song in three: count one, two, three.',parts:[
 {len:24,ev:[D(0,0),D(4,2),D(8,2),D(12,0),D(16,2),D(20,2)]},
 {len:96,ev:half([41,41,41,48,48,41,48,41].map((n,i)=>[i*12,n]),'bass',11)},
 {len:96,ev:chords([FM,FM,FM,CM,CM,FM,CM,FM],12)},
 {len:96,ev:run([[65,4],[60,4],[69,2],[69,2],[69,4],[65,4],[65,2],[69,2],[72,4],[72,4],[70,2],[69,2],[67,8],[67,2],[69,2],[70,4],[70,4],[69,2],[67,2],[69,4],[65,4],[65,2],[69,2],[67,4],[60,4],[64,2],[67,2],[65,8],[65,2],[65,2]])}]},
{t:'God Rest Ye Merry',bpm:104,len:128,about:'An old carol in E minor.',parts:[
 {len:32,ev:two([D(0,6),D(4,5),D(8,6),D(10,6),D(12,5)])},
 {len:128,ev:half([[40,47],[40,47],[48,45],[47,42],[45,52],[43,50],[40,47],[50,45]].flatMap(([a,b],i)=>[[i*16,a],[i*16+8,b]]),'bass',7)},
 {len:128,ev:chords([EMI,EMI,CLO,BM_,AMI,GM_,EMI,DLO],16)},
 {len:128,ev:run([[64,4],[71,4],[71,4],[69,4],[67,4],[66,4],[64,4],[62,4],[64,4],[66,4],[67,4],[69,4],[71,12],[71,4],[72,4],[69,4],[71,4],[72,4],[74,4],[76,4],[71,4],[69,4],[67,4],[64,4],[66,4],[67,4],[69,12],[64,4]])}]},
{t:'Greensleeves',bpm:96,len:96,about:'A slow dance in three, with a black key that gives it its colour.',parts:[
 {len:24,ev:[D(0,0),D(4,8),D(8,5),D(12,0),D(16,8),D(20,5)]},
 {len:96,ev:half([45,48,43,43,41,45,40,40].map((n,i)=>[i*12,n]),'bass',11)},
 {len:96,ev:chords([AMI,CM,GM_,GM_,FLO,AMI,EM_,EM_],12)},
 {len:96,ev:run([[72,8],[74,4],[76,6],[77,2],[76,4],[74,8],[71,4],[67,6],[69,2],[71,4],[72,8],[69,4],[69,6],[68,2],[69,4],[71,8],[68,4],[64,8],[69,4]])}]},
{t:'Midnight Blues',bpm:100,len:192,about:'Twelve bars, the pattern behind a century of songs. The tune was written for this app.',parts:[
 {len:32,ev:two([D(0,0),D(0,2),D(4,1),D(4,2),D(8,0),D(8,2),D(12,1),D(12,2)])},
 {len:192,ev:half(BLUES.flatMap((q,b)=>({C:[48,52,55,57],F:[41,45,48,50],G:[43,47,50,52]})[q].map((n,i)=>[b*16+i*4,n])),'bass',3.5)},
 {len:192,ev:chords(BLUES.map(q=>({C:[60,64,70],F:[60,63,69],G:[59,65,67]})[q]),16)},
 {len:192,ev:run([[60,2],[63,2],[64,4],[67,4],[70,4],[67,12],[0,4],[0,4],[67,2],[65,2],[63,2],[60,6],[0,16],
  [60,2],[63,2],[65,4],[67,4],[69,4],[65,12],[0,4],[0,4],[67,2],[65,2],[63,2],[60,6],[0,16],
  [67,4],[65,4],[62,4],[65,4],[65,4],[63,4],[60,8],[60,12],[0,4],[59,4],[62,4],[67,8]])}]}];
const grouped=p=>{const m=new Map();p.ev.forEach(e=>{if(!m.has(e.s))m.set(e.s,[]);m.get(e.s).push(e)});p.g=[...m].sort((a,b)=>a[0]-b[0]).map(([s,ev])=>({s,ev}));return p};
/* both hands: the melody over the bass, which is first cut down to one note for each chord */
BUILD.forEach(b=>{b.parts.forEach(grouped);const[,ba,ch,me]=b.parts,on=ch.g.map(g=>g.s),easy=on.map((s,i)=>({...ba.ev.find(e=>e.s===s),d:(on[i+1]??b.len)-s-1}));
 b.two=[easy,ba.ev].map(l=>grouped({len:b.len,ev:[...l.map(e=>({...e,hand:'l'})),...me.ev.map(e=>({...e,hand:'r'}))]}))});
const bs={s:0,p:0,st:'learn',i:0,got:new Set(),hits:new Set(),rings:[],y:0,fb:'',fl:0,known:false,wait:0,used:new Set(),full:false,want:undefined,x:0,hand:3,sure:false};
/* songs after the built-in ones come from your own files */
const song=()=>BUILD[bs.s]||fileSong(),graded=()=>bs.p!==3||!!song().file,bsKeep=()=>bs.p===4||song().file?bs.p:undefined,
part=()=>bs.p===4?song().two[+bs.full]:song().parts[bs.p],pc=n=>n%12;
const ide=e=>e.drum?e.n:pc(e.n)+(e.hand||''),twin=(a,b)=>!!a.hand&&!!b.hand&&a!==b&&onScreen(a.n)===onScreen(b.n);
/* tick off the note a key stands for, in any octave. When both hands have the same letter, each wants its own key: the nearer one is taken. 0 is a wrong key, 1 one already played, 2 a new one */
function take(ev,got,used,n,drums=false){
 const m=ev.filter(e=>!!e.drum===drums&&(drums?e.n===n:pc(e.n)===pc(n)));if(!m.length)return 0;
 const o=m.filter(e=>!got.has(ide(e))).sort((a,b)=>Math.abs(a.n-n)-Math.abs(b.n-n));if(!o.length||used.has(n))return 1;
 used.add(n);got.add(ide(o[0]));if(o[1]&&twin(o[0],o[1]))got.add(ide(o[1]));return 2}
/* how many different keys a part asks for; octaves in one hand count as one */
const asks=P=>P.n??=P.g.reduce((a,g)=>a+new Set(g.ev.map(ide)).size,0);
const bsRing=k=>song().file?fsRing(k):({name:PN[k],v:[.8,.8,.5,.9][k],ev:tile(song().parts[k].ev,song().parts[k].len,song().len)});
function bsStage(st){bs.st=st;bs.i=0;bs.y=part().g[0].s-10;bs.got.clear();bs.used.clear();bs.hits.clear();bs.known=false;bs.wait=0}
/* with both hands you are the bass and the melody, so those rings wait in the background */
const bandRings=()=>[0,1,2,3].map(k=>!song().file&&k%2?{...bsRing(k),mute:true}:bsRing(k));
function bsLoad(from){if(tr.on)go(false);from??=bs.want;bs.want=undefined;const F=song().file,n=F?fsPick(from):from===4?4:clamp(from??cfg.build[song().t]??0,0,3);bs.p=n;bs.rings=n===4||F?bandRings():Array.from({length:n},(_,k)=>bsRing(k));setTempo(F?own().at:n===4?Math.round(song().bpm*.75):song().bpm);if(n===4&&!full&&whites>=15&&start!==48){start=48;buildKeys(true)}setLen(song().len);bsStage('learn');faders();bsSay();ctl();hint()}
const low=()=>PN[bs.p].toLowerCase();
function bsSay(){
 if(song().file)return fsSay();
 const what=['Play the pads where the lights land.','Play the low notes with your left hand.','Play all three keys of each chord with your right hand.','Now the tune itself, with your right hand.','Blue lights are for your left hand, warm ones for your right. Lights on one line go together.'][bs.p];
 say(bs.st==='learn'?`${bs.p||!song().about?'':song().about+' '}${song().t}, ${bs.p===4?'with both hands':`part ${bs.p+1} of 4: the ${low()}`}. ${what} Each light waits for you${bs.p&&bs.p<4?', in any octave':''}.`
 :bs.st==='play'?(bs.p<3?`Now in time. Play each light as it reaches the line. Seven in ten presses the ${low()} onto your record.`:bs.p===4?'Both hands in time, with the drums and chords behind you. Seven notes in ten puts it on your record.':'Your band is playing. Play the melody over it, your own way. This take goes on the record.')
 :bs.st==='pressed'?`The ${low()} is on your record. Listen to it, then go on when you are ready.`
 :bs.p===4?'You played it with both hands, and this take is on the record. Balance it with the faders, or play it again a little faster.'
 :'That is your song, with your melody on top. Balance it with the faders, then put it on the shelf.')}
/* notes to light up now: keys, or pads when drums is true */
const bsOpen=(drums=false)=>bs.st!=='learn'||mode!=='build'?[]:(part().g[bs.i]?.ev||[]).filter(e=>!!e.drum===drums&&!bs.got.has(ide(e)));
const bsNow=drums=>bsOpen(drums).map(e=>e.n),named=ev=>ev.map(e=>nm(e.n)+(e.hand?e.hand==='l'?' on the left':' on the right':'')).join(' and ');
function bsHit(n,v,drums=false){
 const P_=part(),same=e=>!!e.drum===drums&&(drums?e.n===n:pc(e.n)===pc(n));
 if(bs.st==='learn'){const g=P_.g[bs.i];
  if(!take(g.ev,bs.got,bs.used,n,drums)){if(!!g.ev[0].drum===drums)say(drums?`That was ${PADS[n].toLowerCase()}. The light is on ${PADS[g.ev[0].n].toLowerCase()}.`:`That was ${nm(n)}. The light is on ${bs.p===4?named(bsOpen()):bsNow().map(nm).join(', ')}.`);return}
  if(g.ev.every(e=>bs.got.has(ide(e)))){bs.got.clear();bs.used.clear();bs.i++;if(bs.i===P_.g.length){bs.i=0;bs.y=P_.g[0].s-14;bs.known=true;say(song().file?'You know these bars. Now play them in time.':bs.p<3?`You know the ${low()}. Now play it in time.`:bs.p===4?'Your hands know the way. Now play it in time.':'You know the melody. Now play it with your band.');ctl()}}hint();return}
 if(bs.st!=='play'||!tr.on||!graded())return;
 const pos=(heard()-tr.t0)/SD,k0=Math.floor(pos/P_.len);let best=null;
 for(let k=k0-1;k<=k0+1;k++)for(const g of P_.g){const a=g.s+k*P_.len,off=(pos-a)*SD;if(a<0||Math.abs(off)>=.17)continue;for(const e of g.ev)if(same(e)&&!bs.hits.has(a+':'+ide(e))){const far=Math.abs(off)*100+Math.abs(e.n-n)*.001;if(!best||far<best.far)best={a,off,far,e,g}}}
 bs.fl=1;bs.fb=!best?'':Math.abs(best.off)<.06?'On time':best.off<0?'A touch early':'A touch late';if(best)steady(best.off);if(best)for(const e of best.g.ev)if(e===best.e||same(e)&&twin(e,best.e))bs.hits.add(best.a+':'+ide(e))}
function bsPress(){bs.rings=bs.rings.slice(0,bs.p);bs.rings.push(bsRing(bs.p));if(!demo){cfg.build[song().t]=Math.max(cfg.build[song().t]||0,bs.p+1);saveCfg()}bsStage('pressed');faders();bsSay();ctl();hint()}
function bsPlay(){if(tr.on)go(false);if(!graded())bs.rings=bs.rings.slice(0,3);if(bs.p===4||song().file)bs.rings=bandRings();bsStage('play');faders();go(true,barOf(LEN));bsSay();hint()}
/* sort a two-handed take into its hands: by the written note it answers, or else by pitch */
function bsTwo(end){
 const ev=pass(end).filter(e=>!e.drum),W_=part().ev,l=W_.filter(e=>e.hand==='l').map(e=>e.n),r=W_.filter(e=>e.hand==='r').map(e=>e.n),mid=(Math.max(...l)+Math.min(...r))/2;
 const gap=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,LEN-d)},hand=e=>W_.filter(w=>pc(w.n)===pc(e.n)&&gap(w.s,e.s)<3).sort((a,b)=>gap(a.s,e.s)-gap(b.s,e.s)||Math.abs(a.n-e.n)-Math.abs(b.n-e.n))[0]?.hand||(e.n<mid?'l':'r');
 const h={l:[],r:[]};if(bs.p<4)bs.rings[bs.p]={...bsRing(bs.p),mute:false,ev};else{ev.forEach(e=>h[hand(e)].push(e));bs.rings=[bs.rings[0],{name:'Left hand',v:.8,ev:h.l},bs.rings[2],{name:'Right hand',v:.9,ev:h.r}]}
 if(song().file)fsDone();else if(!demo){cfg.build[song().t]=4;saveCfg()}bsStage('done');faders();bsSay();ctl();hint()}
function bsNext(){if(tr.on)go(false);bs.p++;bsStage('learn');bsSay();hint()}
function bsFire(s,t,step){
 bs.rings.forEach((l,i)=>!l.mute&&l.ev.forEach(e=>e.s===s&&playEv(e,t,l.v,cfg.chL[i])));
 if(bs.st!=='play')return;const P_=part();if((bs.p<3||song().file)&&s%4===0)click(t,s%barOf(LEN)===0);
 if(demo)P_.g.forEach(g=>{if(g.s===step%P_.len)setTimeout(()=>{if(demo&&mode==='build')g.ev.forEach(e=>e.drum?pad(e.n,.8,true):auto(e.n,e.d*SD*900))},Math.max(0,(t-now())*1000))});
 if(graded()){const g_=Math.max(4,Math.ceil((late()+.17)/SD));if(step>=P_.len&&step%P_.len===g_){const k=Math.floor(step/P_.len)-1,all=asks(P_),n=[...bs.hits].filter(h=>Math.floor(parseInt(h)/P_.len)===k).length;
   if(n>=all*.7)bs.p===4||song().file?bsTwo(t-g_*SD):bsPress();else say(n?`${n} of ${all} in time. Keep going, or choose Slower.`:bs.p===4&&!song().file?'Listen to the drums, and play each light as it reaches the line. Slower helps.':'Listen to the click, and play each light as it reaches the line.')}
 }else if(s===wait()&&step>=LEN){const ev=pass(t-s*SD).filter(e=>!e.drum);if(ev.length>=P_.g.length/2){bs.rings.push({name:'Melody',v:.9,ev});bsStage('done');faders();bsSay();ctl()}else say('Take your time. The band goes round again, and records you when you play.')}}
function bsCtl(b,sel){
 const F=song().file,two=F?'':bs.p===3&&bs.st!=='play'?b('bboth','Try both hands'):bs.p===4&&bs.st!=='play'?b('bfull',bs.full?'Simpler left hand':'Fuller left hand')+b('bmel','Back to the melody'):'',skip=!F&&bs.p<3&&bs.st!=='pressed'?b('bskip','Let the app play this part'):'',tempo=b('slow','Slower')+`<span id="bpm">${bpm} BPM</span>`+b('fast','Faster');
 if(F)return sel('bsong','Song',songList(),bs.s)+fsCtl(b,sel,tempo);
 return sel('bsong','Song',songList(),bs.s)+(demo?'':
  bs.st==='learn'?b('bplay',bs.p!==3?'Play it in time':'Play with the band',bs.known?'main':'')+skip:
  bs.st==='play'?b('blearn','Practise it slowly')+tempo+skip:
  bs.st==='pressed'?b('bnext',`Learn the ${PN[bs.p+1].toLowerCase()}`,'main'):
  b('bshelf','Put on the shelf','main')+b('bplay',bs.p===4?'Play it again':'Play the melody again')+b('go',tr.on?'Stop':'Play'))+(demo?'':two)+(bs.p<4&&(bs.p||bs.st!=='learn')?b('bagain','Start over'):'')}
const BF={bboth:()=>bsLoad(4),bfull:()=>{bs.full=!bs.full;bsLoad(4)},bmel:()=>bsLoad(3),bplay:bsPlay,bnext:bsNext,bskip:()=>{bsPress();if(!tr.on)go(true)},blearn:()=>{go(false);bsStage('learn');bsSay()},bagain:()=>{cfg.build[song().t]=0;saveCfg();bsLoad(0)},
 bshelf:()=>{if(addShelf({name:song().t,bpm,len:LEN,layers:bs.rings.filter(l=>l.ev.length)})){if(!song().file)cfg.build[song().t]=Math.max(3,cfg.build[song().t]||0);saveCfg();setMode('shelf')}}};
function bsDemo(){
 if(bs.st==='learn'){if(bs.known)return bsPlay(),ctl();part().g[bs.i].ev.forEach(e=>e.drum?pad(e.n,.8,true):auto(e.n))}
 else if(bs.st==='pressed'&&++bs.wait>10){bsNext();ctl()}
 else if(bs.st==='done'&&++bs.wait>LOOP/.48)stopDemo()}
/* three pads share a column, so each row gets its own lane */
let padXs=[];const padX=i=>{const r=$('#pads').children[i].getBoundingClientRect();return r.left+r.width/2+(Math.floor(i/4)-1)*22-cv.getBoundingClientRect().left};
function dBuild(dt){
 fall([0,'#34231c'],[1,'#1a110e']);const rh=H-T,P_=part(),play=bs.st==='play',R=Math.min(W*.18,rh*.45),cx=W>700?W*.8:W-R-22,cy=T+rh*.5,ph=phase();glow(cx,cy,R*2.6,'#b87650',.24);
 record(cx,cy,R,bs.rings,ph,LEN,song().t.length>18?song().t.slice(0,17)+'…':song().t);
 for(let k=bs.rings.length;k<4;k++)ring(cx,cy,R*(.91-k*.095),LC[k],1,k===bs.p?.7:.28);
 if(play&&graded()){const pos=(heard()-tr.t0)/SD,k=Math.max(0,Math.floor(pos/P_.len)),n=[...bs.hits].filter(h=>Math.floor(parseInt(h)/P_.len)===k).length/asks(P_);c.strokeStyle=LC[bs.p];c.lineWidth=3;c.beginPath();c.arc(cx,cy,R*(.91-bs.p*.095),-Math.PI/2,-Math.PI/2+n*TAU);c.stroke()}
 if(bs.st==='pressed'||bs.st==='done')return;
 if(bs.p===4||song().file){c.globalAlpha=.68;circ(cx,cy,R*1.03,'#1d130f');c.globalAlpha=1}   // the right hand's lights fall in front of the record
 const y0=H-24,pps=rh*.046,tgt=P_.g[bs.i]?.s??0;bs.y=ease(bs.y,tgt,dt,6);const pos=play?(heard()-tr.t0)/SD:bs.y;
 for(let q=Math.ceil(pos/4)*4;q<pos+rh/pps;q+=4){c.strokeStyle=IVORY;c.globalAlpha=q%barOf(LEN)?.05:.14;c.lineWidth=1;const y=y0-(q-pos)*pps;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.globalAlpha=1;
 if(play){c.strokeStyle='#e0a884';c.lineWidth=1.5;c.beginPath();c.moveTo(0,y0);c.lineTo(W,y0);c.stroke()}
 padXs=PADS.map((_,i)=>padX(i));const seen=play?[0,1,2].flatMap(k=>{const o=(Math.max(0,Math.floor(pos/P_.len)-(pos%P_.len<3?1:0))+k)*P_.len;return P_.g.map(g=>[g.s+o,g])}):P_.g.slice(bs.i).map(g=>[g.s,g]);
 for(const[s,g]of seen){const y=y0-(s-pos)*pps;if(y<T||s<pos-2.5)continue;const on=!play&&g===P_.g[bs.i],fade=clamp((y-T)/50,0,1)*(s<pos?clamp(1-(pos-s)/2.5,0,1):1);
  const lr=g.ev.filter(e=>e.hand);if(lr.length>1&&!(play&&s<pos)){const xs=lr.map(e=>keyX(onScreen(e.n)));c.globalAlpha=fade*(on?.6:.3);c.strokeStyle=IVORY;c.lineWidth=1;c.beginPath();c.moveTo(Math.min(...xs),y);c.lineTo(Math.max(...xs),y);c.stroke();c.globalAlpha=1}
  for(const e of g.ev){const id=ide(e);if(play?bs.hits.has(s+':'+id):on&&bs.got.has(id))continue;
   const x=e.drum?padXs[e.n]:keyX(onScreen(e.n)),r=on||play?14:12,col=e.drum?PC[e.n]:e.hand==='l'?'#93bcc0':'#e0a884';
   if(on)glow(x,y,56+sway(1.6)*5,IVORY,.34);c.globalAlpha=fade*(on||play?1:.7);
   if(e.d>4){c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(x,y-r);c.lineTo(x,Math.max(T,y-(e.d-1)*pps));c.stroke()}
   circ(x,y,r,on?IVORY:col);if(on&&e.drum)txt(PADS[e.n],x,y-r-15,15,IVORY);if(on&&e.hand)ring(x,y,r+4,col,3);if(!e.drum){txt(nm(e.n),x,y+1,16,'#2a1d18','center',SERIF);const k=e.hand||(bs.p===1?'l':'r');fnum(x,y,fingerAt(buildHands(),k,g.s,e.n),on)}c.globalAlpha=1}}
 bs.fl=Math.max(0,bs.fl-dt*1.1);const mx=W>700?W*.6:W*.36;
 if(play&&pos<0)txt(String(Math.min(barOf(LEN)/4,Math.ceil(-pos/4))),mx,T+rh*.42,64,IVORY,'center',SERIF);
 else if(bs.fl>0&&bs.fb){c.globalAlpha=Math.min(1,bs.fl*2);txt(bs.fb,W>700?mx:cx,W>700?T+rh*.3:cy-R-20,W>700?26:20,IVORY,'center',SERIF);c.globalAlpha=1}
}

/* ---------- Free Play: the keys that fit your record glow, and the glow fades as you find them ---------- */
const fp={g:1,full:false,k:null,sig:'',pts:[],ch:'',w:4};
const MAJ=[0,2,4,5,7,9,11],PEN=[0,2,4,7,9];
function keyOf(ls){
 const w=Array(12).fill(0),bass=Array(12).fill(0),ev=ls.filter(l=>!l.mute).flatMap(l=>l.ev.filter(e=>!e.drum));if(!ev.length)return{k:0,minor:false,none:true};
 const lo=Math.min(...ev.map(e=>e.n));ev.forEach(e=>{w[pc(e.n)]+=e.d;if(e.n<lo+12)bass[pc(e.n)]+=e.d*(e.s===0?3:1)});
 /* the lowest note at the start is usually home, which decides close calls when notes are played short */
 const h=ev.filter(e=>e.s===0).sort((a,b)=>a.n-b.n)[0],r=h?pc(h.n):-1,sum=w.reduce((a,b)=>a+b,0);
 let best=0,top=-1;for(let k=0;k<12;k++){const v=(r===k||r===(k+9)%12?sum*.05:0)+MAJ.reduce((a,i)=>a+w[(k+i)%12],0)+.12*(w[k]+w[(k+7)%12]+w[(k+9)%12])+.1*(bass[k]+bass[(k+9)%12]);if(v>top+1e-6){top=v;best=k}}
 /* a blues mixes the major and minor third over a home chord with a flat seventh, which looks like the key a fourth up */
 if((r===best||r===(best+7)%12)&&[3,4,10].every(i=>w[(r+i)%12]>0))return{k:r,minor:false,blues:true};
 const mi=(best+9)%12;return{k:best,minor:bass[mi]+w[mi]*.5>bass[best]+w[best]*.5}}
const keyName=q=>q.blues?NN[q.k]+' blues':q.minor?NN[(q.k+9)%12]+' minor':NN[q.k]+' major';
const fits=()=>(fp.k.blues?fp.full?[0,3,4,5,7,9,10]:[0,3,5,7,10]:fp.full?MAJ:PEN).map(i=>(fp.k.k+i)%12);
function fpSay(){fp.k=keyOf(layers);fp.sig='';say(fp.k.none?'Your record has no notes yet, so these are the keys of C major. Record a bass line or chords on Loop Vinyl to change them.':`Your record is in ${keyName(fp.k)}. Every glowing key fits it, and the brightest belong to the chord playing now. The glow fades as you find your way.`)}
function chordNow(){if(!tr.on)return[];const p=phase()*LEN,o=new Set();layers.forEach(l=>{if(!l.mute)l.ev.forEach(e=>{if(!e.drum&&((p-e.s+LEN)%LEN)<e.d)o.add(pc(e.n))})});return[...o]}
function chordName(s){for(let r=0;r<12;r++)for(const[th,nm_]of[[4,''],[3,' minor']]){const t=[r,(r+th)%12,(r+7)%12];if(t.every(x=>s.includes(x))&&s.every(x=>t.includes(x)))return NN[r]+(nm_||' major')}return''}
function fpHit(n){
 const ok=fits().includes(pc(n)),tone=chordNow().includes(pc(n));fp.pts.push({n,t:time,ok:ok||tone,tone});if(fp.pts.length>90)fp.pts.shift();
 if(demo)return;const was=fp.g;fp.g=clamp(fp.g+(ok||tone?-.014:.08),0,1);if(was>0&&fp.g===0)say('The glow is gone, and you are finding the notes by ear.');if((was<.6)!==(fp.g<.6))ctl()}
function fpDemo(){if(ds%7===6)return;const f=fits(),ch=chordNow(),near=[];for(let n=60;n<=81;n++)if((ds%2&&ch.length?ch.filter(x=>f.includes(x)||fp.full):f).includes(pc(n)))near.push(n);if(!near.length)return;
 const at_=near.reduce((a,n,i)=>Math.abs(n-(fp.last||69))<Math.abs(near[a]-(fp.last||69))?i:a,0);fp.last=near[clamp(at_+Math.floor(Math.random()*5)-2,0,near.length-1)];auto(fp.last,420)}
function dFree(dt){
 const rh=H-T;fall([0,'#151128'],[.7,'#2a2145'],[1,'#473258']);if(!fp.k)fpSay();
 const ch=chordNow(),sig=ch.join()+fp.k.k+fp.full+start+whites;if(sig!==fp.sig){fp.sig=sig;const f=fits();for(const n in kEl){const q=pc(+n);kEl[n].classList.toggle('fit',f.includes(q));kEl[n].classList.toggle('tone',ch.includes(q))}}
 const G=fp.g.toFixed(2);if(fp.lg!==G){fp.lg=G;$('#keys').style.setProperty('--fit',G)}
 const bt=tr.on&&!rm?Math.pow(1-(phase()*LEN/4)%1,2):0;glow(W*.5,H*1.05,W*.6,'#b9a9e8',.2+bt*.07);
 for(let i=0;i<60;i++){c.globalAlpha=.3+.25*sway(.6,i*2);circ(seed(i,3)*W,seed(i,4)*H*.9,i%4?.8:1.5,IVORY)}c.globalAlpha=1;
 const sp=rh/6.5,xy=p=>[keyX(p.n)+sway(.5,p.t)*8,H-16-(time-p.t)*sp];fp.pts=fp.pts.filter(p=>time-p.t<8);
 fp.pts.forEach((p,i)=>{const[x,y]=xy(p),a=clamp((y-T)/90,0,1),q=fp.pts[i-1],col=p.tone?IVORY:p.ok?'#b9a9e8':'#a86a78';
  if(q&&p.t-q.t<1.6&&p.t!==q.t){const[u,v]=xy(q);c.globalAlpha=a*.55;c.strokeStyle='#b9a9e8';c.lineWidth=1.2;c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u,(v+y)/2,x,(v+y)/2,x,y);c.stroke()}
  c.globalAlpha=a;if(p.tone&&y>T)glow(x,y,30,IVORY,.3*a);circ(x,y,p.tone?5.5:4,col);c.globalAlpha=1});
 fp.ch=chordName(ch)||(ch.length?fp.ch:'');if(tr.on&&fp.ch)txt(fp.ch,W-Math.max(16,W*.025),T+34,W>700?34:24,IVORY,'right',SERIF)}

/* ---------- Record Shelf: finished music, each with a cover drawn from its notes ---------- */
let shelf=[],sel_=null,spare=null,sure=0;
try{const s=JSON.parse(localStorage.getItem('piano-play-shelf'));if(Array.isArray(s))shelf=s.filter(r=>r&&typeof r.name==='string'&&LENS.includes(r.len)&&r.bpm>0&&Array.isArray(r.layers)&&r.layers.every(l=>Array.isArray(l.ev)))}catch(e){}
const saveShelf=()=>{if(frozen)return false;try{localStorage.setItem('piano-play-shelf',JSON.stringify(shelf));return true}catch(e){return false}};
const picked=()=>shelf.find(r=>r.id===sel_)||null,copy=x=>JSON.parse(JSON.stringify(x));
function addShelf(r){
 if(!r.layers.length){toast('There is nothing on this record yet.');return false}
 const d=new Date(),rec_={id:Date.now(),made:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,name:r.name,bpm:r.bpm,len:r.len,layers:copy(r.layers.filter(l=>!l.mute))};
 if(!rec_.layers.length){toast('Every layer is muted. Turn one on first.');return false}
 shelf.unshift(rec_);if(!saveShelf()){shelf.shift();toast('This browser has no room left. Remove a record first.');return false}
 sel_=rec_.id;navigator.storage?.persist?.().catch(()=>{});return true}
const PAL=[['#7a2e35','#f2ece1','#dcb473','#d99a94'],['#1d4644','#f2ece1','#dd8a68','#93bcc0'],['#cfa862','#2a1a16','#7a2e35','#f7efe0'],['#2b3157','#f2ece1','#aab6ea','#dcb473'],['#e8dfd0','#2a1f22','#a3443f','#4c6b69'],['#4d2c45','#f2ece1','#dba3aa','#aebf93']];
function cover(r){
 const h=Math.floor(r.id/7)%997,p=PAL[h%6],kind=h%3,all=r.layers.flatMap((l,i)=>l.ev.map(e=>({...e,i}))),N=r.layers.length,f=x=>x.toFixed(1),pit=e=>e.drum?e.n/12:clamp((e.n-40)/44,0,1);
 const xy=(rad,a)=>f(50+rad*Math.sin(a*TAU))+' '+f(50-rad*Math.cos(a*TAU));
 const art=all.map(e=>{const col=p[1+e.i%3],a=e.s/r.len,b=Math.min(.24,Math.max(.012,e.d/r.len));
  if(kind===0){const rad=42-e.i*32/N-pit(e)*4;return`<path d="M${xy(rad,a)}A${f(rad)} ${f(rad)} 0 0 1 ${xy(rad,a+b*.92)}" stroke="${col}" stroke-width="${e.drum?2.4:1.5}"/>`}
  if(kind===1){const y=88-(e.i+pit(e))*76/N;return`<path d="M${f(9+a*82)} ${f(y)}h${f(Math.max(.8,b*78))}" stroke="${col}" stroke-width="${e.drum?2.6:1.5}"/>`}
  const r0=9+e.i*5,r1=r0+8+pit(e)*22;return`<path d="M${xy(r0,a)}L${xy(r1,a)}" stroke="${col}" stroke-width=".8"/><circle cx="${xy(r1,a).split(' ')[0]}" cy="${xy(r1,a).split(' ')[1]}" r="${e.drum?1:1.7}" fill="${col}"/>`}).join('');
 return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${p[0]}"/><g fill="none" stroke-linecap="round">${art}</g></svg>`}
const DISC=`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49.5" fill="#0f0c0d"/><g fill="none" stroke="#3a3334" stroke-width=".4">${Array.from({length:14},(_,i)=>`<circle cx="50" cy="50" r="${19+i*2.2}"/>`).join('')}</g><path d="M50 50L22 9A49.5 49.5 0 0 1 36 2.5ZM50 50L78 91A49.5 49.5 0 0 1 64 97.5Z" fill="#fff" opacity=".1"/><circle cx="50" cy="50" r="15" fill="#e9dfcf"/><path d="M50 38v5" stroke="#8d3f48" stroke-width="1.5"/><circle cx="50" cy="50" r="1.3" fill="#21160f"/></svg>`;
function shelfUi(){
 const el=$('#shelf'),x=el.scrollLeft,had=el.contains(document.activeElement);el.innerHTML=shelf.map(r=>`<button class="rec${r.id===sel_?' sel':''}${r.id===sel_&&tr.on?' play':''}" data-id="${r.id}" aria-pressed="${r.id===sel_&&tr.on}"><span class="disc" style="--t:${(60/r.bpm/4*r.len).toFixed(2)}s">${DISC}</span><span class="sleeve">${cover(r)}</span><span class="nm"></span></button>`).join('')||'<div class="none"></div><div class="none"></div><div class="none"></div>';
 el.querySelectorAll('.nm').forEach((n,i)=>{n.textContent=shelf[i].name});el.scrollLeft=x;if(had)el.querySelector('.sel')?.focus({preventScroll:true})}
function shMark(){document.querySelectorAll('#shelf .rec').forEach(b=>{const on=+b.dataset.id===sel_;b.classList.toggle('sel',on);b.classList.toggle('play',on&&tr.on);b.setAttribute('aria-pressed',on&&tr.on)})}
function shReady(){if(!picked())sel_=shelf[0]?.id??null;const r=picked();if(r){setTempo(r.bpm);setLen(r.len)}sure=0}
function shSay(){const r=picked();if(!r)return say('Your shelf is waiting for its first record. Finish a song in Build a Song, or make a loop on Loop Vinyl and put it here.');const n=r.layers.reduce((a,l)=>a+l.ev.length,0),[y,m,d]=r.made.split('-').map(Number);say(`${r.name}, made on ${new Date(y,m-1,d).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}. ${r.layers.length} ${r.layers.length===1?'layer':'layers'}, ${n} notes. Its cover is drawn from them.${unsaved()>2?` ${unsaved()} records are not in a backup yet.`:''}`)}
$('#shelf').onclick=e=>{const b=e.target.closest('.rec');if(!b)return;audio();const id=+b.dataset.id,same=id===sel_,was=tr.on;if(was)go(false);sel_=id;shReady();if(!same||!was)go(true);faders();shSay();ctl();shMark()};
const esc=s=>s.replace(/[&<>"']/g,x=>`&#${x.charCodeAt(0)};`);
function shCtl(b){const r=picked();return r?b('go',tr.on?'Stop':'Play','main')+`<input id="rname" type="text" maxlength="40" aria-label="Name of this record" value="${esc(r.name)}">`+b('sopen','Open on Loop Vinyl')+b('sexp','Export MIDI')+b('sdel',sure?'Press again to remove':'Remove')+(unsaved()>2?b('sback','Save a backup'):''):b('sbuild','Build a song','main')+b('svinyl','Go to Loop Vinyl')}
function rename(v){const r=picked();v=v.trim();if(r&&v){r.name=v;saveShelf()}shelfUi();shSay();ctl()}
/* swap the record on Loop Vinyl, keeping the old one so it can come back */
function swap(r){spare=layers.length?{layers,bpm:cfg.bpm,len:cfg.len}:null;layers=r.layers;cfg.bpm=r.bpm;cfg.len=r.len;save();saveCfg();if(mode==='vinyl'){if(tr.on)go(false);setTempo(cfg.bpm);setLen(cfg.len)}faders()}
function newRecord(){swap({layers:[],bpm:cfg.bpm,len:32});say('A blank record. Press Record a layer to begin. The last one is under More if you want it back.')}
function bringBack(){if(spare){swap(spare);toast('Your last record is back.')}}
const canLong=()=>LENS.includes(cfg.len*2)&&barOf(cfg.len*2)===barOf(cfg.len);
function longer(){if(!canLong())return;if(tr.on)go(false);layers.forEach(l=>{l.ev=tile(l.ev,cfg.len,cfg.len*2)});cfg.len*=2;setLen(cfg.len);save();saveCfg();toast(`Your record is now ${cfg.len/barOf(cfg.len)} bars long.`)}
const SF={sback:()=>{saveBackup();shSay()},keepit:()=>{if(addShelf({name:`Record ${shelf.length+1}`,bpm:cfg.bpm,len:cfg.len,layers}))toast('On the shelf. You can rename it there.')},
 sbuild:()=>setMode('build'),svinyl:()=>setMode('vinyl'),sexp:()=>{const r=picked();exportMidi(r.layers,r.bpm,r.len,r.name.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'record')},
 sopen:()=>{const r=copy(picked());setMode('vinyl');swap(r);say(`${r.name} is on the turntable. Changes here leave the one on the shelf as it was.`)},
 sdel:()=>{if(!sure){sure=1;setTimeout(()=>{if(sure){sure=0;if(mode==='shelf')ctl()}},3500);return}if(tr.on)go(false);shelf=shelf.filter(r=>r.id!==sel_);sel_=null;saveShelf();shReady();shelfUi();shSay();faders()}};
function dShelf(){fall([0,'#2c1d14'],[1,'#170e09']);glow(W*.3,T*.6,W*.6,'#dca86a',.2)}
