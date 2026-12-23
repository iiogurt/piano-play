"use strict";
koiFill();
/* modes */
const DR={drills:dDrills,tonight:dTonight,score:dScore,koi:dKoi,garden:dGarden,pulse:dCrit,vinyl:dVinyl,build:dBuild,free:dFree,shelf:dShelf,echo:dEcho,touch:dTouch,match:dMatch,sculpture:dCre,ableton:dLive};
const TT={drills:'Drills',tonight:'An evening at the piano',score:'See what you played',koi:'Read each note as it arrives',garden:'A song, note by note',pulse:'Find the pulse',vinyl:'Layer a loop',build:'Build your own band',free:'Improvise over your record',echo:'Play back what you hear',touch:'Follow the line with your fingers',match:'Find the hidden sound',shelf:'Your records',sculpture:'See what every control does',ableton:'First steps in Live'};
const ST={drills:drSay,tonight:sesSay,score:scSay,koi:koiSay,garden:gSay,pulse:crSay,vinyl:()=>say('Each coloured ring is a loop. Notes sound as they pass under the needle. Record your own on top.'),build:bsSay,free:fpSay,shelf:shSay,echo:ecSay,touch:tcSay,match:mtSay,sculpture:()=>ceSay(),ableton:lSay};
const DM={drills:'Watch it play',koi:'Watch it play',garden:'Watch it play',pulse:'Watch it play',build:'Watch it play',free:'Watch it play',echo:'Watch it play',touch:'Watch it play',match:'Watch it play',sculpture:'Watch it play',ableton:'Show me'};
function ctl(){
 const b=(i,t,k='')=>`<button id="${i}" class="${k}">${t}</button>`;const sel=(i,t,o,v)=>`<select id="${i}" aria-label="${t}">${o.map((x,k)=>`<option value="${k}"${k===v?' selected':''}>${x}</option>`).join('')}</select>`;let h='';
 if(mode==='koi')h=b('names',koi.names?'Hide names':'Show names')+sel('lvl','Notes to practise',LV.map(l=>l.t),cfg.koi);
 if(mode==='garden')h=sel('song','Song',SONGS.map(s=>s.t),gd.s)+b('again','Start over');
 if(mode==='pulse')h=(demo?'':b('go',tr.on?'Stop':'Start',cr.k<3?'main':''))+(cr.k>2?b('keep','Keep this beat','main'):'')+b('cagain','Start over');
 if(mode==='vinyl')h=b('go',tr.on?'Stop':'Play','main')+b('rec',rec?(rec.on?'Recording':'Get ready'):'Record a layer')+b('undo','Undo layer')+b('slow','Slower')+`<span id="bpm">${bpm} BPM</span>`+b('fast','Faster')+b('keepit','Put on the shelf')+sel('more','More for this record',['More','Export MIDI',...(canLong()?[`Make it longer (${cfg.len*2/barOf(cfg.len)} bars)`]:[`Already ${cfg.len/barOf(cfg.len)} bars, the longest`]),'New record',...(spare?['Bring back the last record']:[])],0)+layers.map((l,i)=>`<button class="chip${l.mute?' off':''}" style="--c:${LC[i]}" data-l="${i}" aria-pressed="${!l.mute}">${esc(l.name)}</button>`).join('');
 if(mode==='build')h=bsCtl(b,sel);
 if(mode==='free')h=(demo?'':b('go',tr.on?'Stop the record':'Play the record'))+sel('scale','Which keys glow',['Five safe notes','Whole scale'],fp.full?1:0)+(fp.g<.6?b('glow','Bring the glow back'):'');
 if(mode==='tonight')h=sesCtl(b,sel);
 if(mode==='score')h=scCtl(b,sel);
 if(mode==='shelf')h=shCtl(b);
 if(mode==='drills')h=drCtl(b,sel);
 if(mode==='echo')h=ecCtl(b,sel);
 if(mode==='touch')h=tcCtl(b,sel);
 if(mode==='match')h=mtCtl(b,sel);
 if(mode==='sculpture')h=b('mis','Restart tour');
 if(mode==='ableton')h=(cfg.real?'':b('les','Restart lesson'))+b('real',cfg.real?'Back to practice':'Use the real Live');
 if(DM[mode]&&!(mode==='ableton'&&cfg.real)&&!(mode==='drills'&&(!dr.d||dr.st!=='learn'&&!demo))){const d=b('demo',demo?'Stop':DM[mode],demo||!['echo','match'].includes(mode)?'main':'');h=['echo','match'].includes(mode)&&!demo?h+d:d+h}
 $('#ctl').innerHTML=h+(['tonight','drills','score','build','shelf','echo','touch','match'].includes(mode)?'':b('catch','Capture loop'));size()}
$('#ctl').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();if(b.dataset.l){const l=layers[b.dataset.l];l.mute=!l.mute;save();return ctl()}
 const F={names:()=>{koi.names=!koi.names},slow:()=>setBpm(bpm-4),fast:()=>setBpm(bpm+4),...BF,...SF,...EF,...TF,...DF,glow:()=>{fp.g=1;fpSay()},real:()=>{cfg.real=!cfg.real;saveCfg();go(false);trk.forEach(k=>{k.play=-1;k.q=null});demo=false;lSay();live()},again:()=>{gd.i=gd.b=0;gd.fl=[];gSay()},go:()=>{go(!tr.on);if(mode==='pulse')crSay()},
 keep:()=>{if(addLayer(beat(),'My beat',32))toast('Your beat is on Loop Vinyl.')},cagain:()=>{cr.k=0;cr.hits=new Set();crSay()},
 rec:()=>{if(rec)return;if(layers.length>=6)return toast('The record is full. Undo a layer first.');go(true);rec={on:false};say('Get ready. Recording starts when the record comes round.')},undo:()=>{if(layers.length)toast(`Removed ${layers.pop().name}.`);save();faders()},
 mis:()=>{ce.k=0;ce.pads.clear();ce.soft=false;ceSay()},les:()=>{lv.k=lv.n=0;trk[2].clips=[];trk.forEach(k=>{k.play=-1;k.q=null;k.arm=false});lSay();live()},
 catch:catchIt,demo:()=>{demo=!demo;if(mode==='build')bsLoad(bsKeep()??(demo?0:undefined));if(mode==='drills'){if(tr.on)go(false);drStage('learn');drSay()}if(mode==='free')go(demo);if(demo&&mode==='echo')ecNew();if(mode==='touch')tcStart(demo?Math.max(1,tc.e):tc.e);if(demo&&mode==='match')mtNew(true);if(mode==='pulse'){if(cr.k>2){cr.k=0;cr.hits=new Set()}go(demo);crSay()}}};F[b.id]?.();ctl();hint();$('#ctl #'+b.id)?.focus({preventScroll:true})};
$('#ctl').onchange=e=>{const v=+e.target.value;if(e.target.id==='rname')return rename(e.target.value);if(e.target.id==='more'){[,exportMidi,longer,newRecord,bringBack][v]?.()}else if(e.target.id==='scale'){fp.full=!!v;fpSay()}else if(e.target.id==='slen'){ses.five=!!v;sesPlan();sesSay()}else if(e.target.id==='slay')scPick(v);else if(e.target.id==='elvl'){ecQuiet();cfg.echo.l=v;saveCfg();ecReady();ecSay()}else if(e.target.id==='tex')tcStart(v);else if(e.target.id==='mview'){mt.ear=!!v;mtSay()}else if(e.target.id==='bsong')songPick(v);else if(e.target.id==='bsec'){demo=false;bs.x=secs(own())[v];bsLoad()}else if(e.target.id==='bhand'){demo=false;bs.hand=song().hands[v];bsLoad()}else if(e.target.id==='lvl'){cfg.koi=v;saveCfg();koiFill();koiSay()}else if(e.target.id==='song'){gd.s=v;gd.i=gd.b=0;gd.fl=[];gSay()}ctl();hint()};
let ds=0;setInterval(()=>{if(!demo||document.hidden)return;ds++;
 if(mode==='koi'&&ds%2)auto(koi.q[0].n);
 if(mode==='garden'){const S=SONGS[gd.s];if(gd.i<S.n.length)auto(S.n[gd.i][0]);else if(ds%8===0){gd.i=gd.b=0;gd.fl=[]}}
 if(mode==='sculpture'){const s=ds%16;if(s%2===0)auto([57,60,64,67,69,72][Math.floor(Math.random()*6)],700);if(s===4)[60,64,67].forEach(n=>auto(n,800));setK('tone',.5+.5*Math.sin(ds*.4));setK('space',.5+.5*Math.sin(ds*.25));if(s%3===1)pad(ds%12,.8,true)}
 if(mode==='drills')drDemo();if(mode==='build')bsDemo();if(mode==='free')fpDemo();if(mode==='echo')ecDemo();if(mode==='touch')tcDemo();if(mode==='match')mtDemo();
 if(mode==='ableton'){const w=LS[lv.k][1];if(w==='notes')auto([69,72,76,74,72,69][ds%6]);else if(w&&ds%4===0)act(w);else if(!w)stopDemo()}
},480);
function setMode(id){
 if(id===mode&&wipe===1&&prev!==null)return;prev=mode;const own=['tonight','drills','pulse','ableton','build','shelf','echo','touch','match'],keepLoop=!own.includes(id)&&!own.includes(mode);
 if(tr.on&&!keepLoop)go(false);trk.forEach(k=>{k.play=-1;k.q=null});demo=false;rec=null;if(prev==='echo')ecQuiet();if(held_&&id!=='free')sesHold(false);sc.read=false;if(prev==='match'&&id!=='match')mtLeave();mode=id;if(id==='free'&&ses.on&&ses.steps[ses.k].m==='free')sesHold(true);if(id==='tonight'&&!ses.on)sesPlan();document.body.dataset.mode=id;if(id==='echo')ecReady();if(id==='touch')tcReady();if(id==='match')mtReady();if(id==='build')bsLoad();else if(id==='shelf')shReady();else if(id==='drills')drReady();else{setTempo(cfg.bpm);setLen(id==='pulse'||id==='ableton'?32:cfg.len)}faders();const m=M.find(m=>m.id===id);wipe=rm||prev===id?1:0;
 const r=document.documentElement.style;r.setProperty('--g',m.g);r.setProperty('--acc',m.acc);
 navUi();
 $('h1').textContent=TT[id];$('#live').hidden=id!=='ableton';$('#shelf').hidden=id!=='shelf';if(id==='shelf')shelfUi();drUi();if(id==='ableton')live();ST[id]();sesBar();ctl();hint();if(prev!==id)history.replaceState(null,'','#'+id)}
/* fade the edge of the scene list where there is more to scroll to */
const navEdge=()=>{const n=$('nav');n.classList.toggle('more',n.scrollLeft+n.clientWidth<n.scrollWidth-4);n.classList.toggle('back',n.scrollLeft>4)};$('nav').onscroll=navEdge;addEventListener('resize',navEdge);document.fonts?.ready.then(navEdge);
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;setMode(b.dataset.m)};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(DR[h]&&h!==mode)setMode(h)});
function size(){const r=$('main').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;T=$('#top').offsetHeight+14;$('#live').style.maxHeight=Math.max(120,H-T-12)+'px';$('#drl').style.top=T+'px';$('#shelf').style.setProperty('--s',clamp(H-T-96,84,250)+'px');if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}c.setTransform(d,0,0,d,0,0)}
let last=0;function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.05,(ms-last)/1000);last=ms;time=ms/1000;
 c.globalAlpha=1;
 // scenes fade through dark
 if(wipe<1)wipe=Math.min(1,wipe+dt*1.9);const old=wipe<.4;cv.style.opacity=old?1-wipe/.4:wipe<1?(wipe-.4)/.6:1;DR[old?prev:mode](old?0:dt);sesTick(dt);drawHands(dt);
 for(let i=parts.length;i--;){const p=parts[i];p.l-=dt*.75;if(p.l<=0){parts.splice(i,1);continue}p.vy*=1-dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=p.l*.8;circ(p.x,p.y,p.r,p.c)}c.globalAlpha=1;}
setMode(DR[location.hash.slice(1)]?location.hash.slice(1):'tonight');
const ro=new ResizeObserver(()=>{size();buildKeys()});ro.observe($('main'));ro.observe($('#keys'));
document.fonts?.load('40px "Noto Music"','𝄞');document.fonts?.load('600 18px "Bodoni Moda"');document.fonts?.load('600 14px "Instrument Sans"');
size();buildKeys();requestAnimationFrame(frame);
