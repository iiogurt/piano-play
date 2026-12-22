"use strict";
/* modes */
const DR={koi:dKoi,garden:dGarden,critters:dCrit,vinyl:dVinyl,creature:dCre,ableton:dLive};
const TT={koi:'Catch the koi by name',garden:'Grow a song, one seed at a time',critters:'Every pad has a mouth',vinyl:'Press your own record',creature:'Poke it and see what it does',ableton:'Learn Live by doing it'};
const ST={koi:koiSay,garden:gSay,critters:crSay,vinyl:()=>say('Each coloured ring is a loop. Notes sound as they pass under the needle. These three are samples to play over.'),creature:()=>ceSay(),ableton:lSay};
const DM={koi:'Watch it play',garden:'Watch it play',critters:'Watch it play',creature:'Watch it play',ableton:'Show me'};
function ctl(){
 const b=(i,t,k='')=>`<button id="${i}" class="${k}">${t}</button>`;const sel=(i,t,o,v)=>`<select id="${i}" aria-label="${t}">${o.map((x,k)=>`<option value="${k}"${k===v?' selected':''}>${x}</option>`).join('')}</select>`;let h='';
 if(mode==='koi')h=b('names',koi.names?'Hide names':'Show names')+sel('lvl','Notes to practise',LV.map(l=>l.t),cfg.koi);
 if(mode==='garden')h=sel('song','Song',SONGS.map(s=>s.t),gd.s)+b('again','Start over');
 if(mode==='critters')h=(demo?'':b('go',tr.on?'Stop':'Start',cr.k<3?'main':''))+(cr.k>2?b('keep','Keep this beat','main'):'')+b('cagain','Start over');
 if(mode==='vinyl')h=b('go',tr.on?'Stop':'Play','main')+b('rec',rec?(rec.on?'Recording':'Get ready'):'Record a layer')+b('undo','Undo layer')+b('slow','Slower')+`<span id="bpm">${cfg.bpm} BPM</span>`+b('fast','Faster')+b('exp','Export MIDI')+layers.map((l,i)=>`<button class="chip${l.mute?' off':''}" style="--c:${LC[i]}" data-l="${i}" aria-pressed="${!l.mute}">${l.name}</button>`).join('');
 if(mode==='creature')h=b('mis','Restart tour');
 if(mode==='ableton')h=(cfg.real?'':b('les','Restart lesson'))+b('real',cfg.real?'Back to practice':'Use the real Live');
 if(DM[mode]&&!(mode==='ableton'&&cfg.real))h=b('demo',demo?'Stop':DM[mode],'main')+h;
 $('#ctl').innerHTML=h+b('catch','Catch that loop');size()}
$('#ctl').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();if(b.dataset.l){const l=layers[b.dataset.l];l.mute=!l.mute;save();return ctl()}
 const F={names:()=>{koi.names=!koi.names},slow:()=>setBpm(cfg.bpm-4),fast:()=>setBpm(cfg.bpm+4),exp:exportMidi,real:()=>{cfg.real=!cfg.real;saveCfg();go(false);trk.forEach(k=>{k.play=-1;k.q=null});demo=false;lSay();live()},again:()=>{gd.i=gd.b=0;gd.fl=[];gSay()},go:()=>{go(!tr.on);if(mode==='critters')crSay()},
 keep:()=>{if(addLayer(beat(),'My beat'))toast('Your beat is on Loop Vinyl.')},cagain:()=>{cr.k=0;cr.hits=new Set();crSay()},
 rec:()=>{if(rec)return;if(layers.length>=6)return toast('The record is full. Undo a layer first.');go(true);rec={on:false};say('Get ready. Recording starts when the record comes round.')},undo:()=>{if(layers.length)toast(`Removed ${layers.pop().name}.`);save();faders()},
 mis:()=>{ce.k=0;ce.pads.clear();ce.soft=false;ceSay()},les:()=>{lv.k=lv.n=0;trk[2].clips=[];trk.forEach(k=>{k.play=-1;k.q=null;k.arm=false});lSay();live()},
 catch:catchIt,demo:()=>{demo=!demo;if(mode==='critters'){if(cr.k>2){cr.k=0;cr.hits=new Set()}go(demo);crSay()}}};F[b.id]?.();ctl();hint();$('#ctl #'+b.id)?.focus({preventScroll:true})};
$('#ctl').onchange=e=>{const v=+e.target.value;if(e.target.id==='lvl'){cfg.koi=v;saveCfg();koiFill();koiSay()}else if(e.target.id==='song'){gd.s=v;gd.i=gd.b=0;gd.fl=[];gSay()}ctl();hint()};
let ds=0;setInterval(()=>{if(!demo||document.hidden)return;ds++;
 if(mode==='koi'&&ds%2)auto(koi.q[0].n);
 if(mode==='garden'){const S=SONGS[gd.s];if(gd.i<S.n.length)auto(S.n[gd.i][0]);else if(ds%8===0){gd.i=gd.b=0;gd.fl=[]}}
 if(mode==='creature'){const s=ds%16;if(s%2===0)auto([57,60,64,67,69,72][Math.floor(Math.random()*6)],700);if(s===4)[60,64,67].forEach(n=>auto(n,800));setK('tone',.5+.5*Math.sin(ds*.4));setK('space',.5+.5*Math.sin(ds*.25));if(s%3===1)pad(ds%12,.8,true)}
 if(mode==='ableton'){const w=LS[lv.k][1];if(w==='notes')auto([69,72,76,74,72,69][ds%6]);else if(w&&ds%4===0)act(w);else if(!w)stopDemo()}
},480);
function setMode(id,x,y){
 if(id===mode&&wipe===1&&prev!==null)return;prev=mode;const keepLoop=!['critters','ableton'].includes(id)&&!['critters','ableton'].includes(mode);
 if(tr.on&&!keepLoop)go(false);trk.forEach(k=>{k.play=-1;k.q=null});demo=false;rec=null;mode=id;const m=M.find(m=>m.id===id);wipe=rm||prev===id?1:0;wx=x??W/2;wy=y??0;
 const r=document.documentElement.style;r.setProperty('--g',m.g);r.setProperty('--ink',m.ink);r.setProperty('--acc',m.acc);
 document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.m===id;b.setAttribute('aria-current',on);if(on)b.parentNode.scrollLeft=b.offsetLeft-60});
 $('h1').textContent=TT[id];$('#live').hidden=id!=='ableton';if(id==='ableton')live();ST[id]();ctl();hint();if(prev!==id)history.replaceState(null,'','#'+id)}
$('nav').innerHTML=M.map(m=>`<button data-m="${m.id}" style="--c:${m.g};--ci:${m.ink}">${m.name}<small>${m.sub}</small></button>`).join('');
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.getBoundingClientRect();setMode(b.dataset.m,r.left+r.width/2,0)};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(DR[h]&&h!==mode)setMode(h)});
function size(){const r=$('main').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;T=$('#top').offsetHeight+14;$('#live').style.maxHeight=Math.max(120,H-T-12)+'px';if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}c.setTransform(d,0,0,d,0,0)}
let last=0;function frame(ms){const dt=Math.min(.05,(ms-last)/1000);last=ms;time=ms/1000;
 c.globalAlpha=1;
 if(wipe<1){wipe=Math.min(1,wipe+dt*1.7);DR[prev](0);c.save();c.beginPath();const e=1-Math.pow(1-wipe,3);c.arc(wx,wy,Math.max(.1,e*Math.hypot(W,H)*1.1),0,TAU);c.clip();DR[mode](dt);c.restore();c.globalAlpha=1}else DR[mode](dt);
 for(let i=parts.length;i--;){const p=parts[i];p.l-=dt*1.4;if(p.l<=0){parts.splice(i,1);continue}p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.q)circ(p.x,p.y,p.r*p.l,p.c);else{c.fillStyle=p.c;c.save();c.translate(p.x,p.y);c.rotate(p.l*6);c.fillRect(-p.r*p.l,-p.r*p.l,p.r*2*p.l,p.r*2*p.l);c.restore()}}
 requestAnimationFrame(frame)}
faders();setMode(DR[location.hash.slice(1)]?location.hash.slice(1):'koi');
const ro=new ResizeObserver(()=>{size();buildKeys()});ro.observe($('main'));ro.observe($('#keys'));
document.fonts?.load('40px "Noto Music"','𝄞');
size();buildKeys();requestAnimationFrame(frame);
