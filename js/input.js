"use strict";
/* input */
let sus=false,pend=[];const held={},parts=[],kEl={};let kx={};
function burst(x,y,col,n=5){if(rm)return;for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*26,y,vx:(Math.random()-.5)*26,vy:-30-Math.random()*70,r:1+Math.random()*1.6,c:col,l:1})}
const keyX=n=>kx[n]??W/2;
/* the same note in an octave that is on screen */
const onScreen=n=>[n,n+12,n-12,n+24,n-24,n+36,n-36,n+48,n-48].find(x=>x in kEl)??n;
function noteOn(n,v=.75,auto){
 if(n<21||n>108)return;if(tm.on)return tmTap();audio();if(!auto)stopDemo();if(held[n])noteOff(n);
 const inst=$('#inst').value,h={t:now(),n,inst,auto:!!auto};hist.push(h);if(hist.length>400)hist.shift();
 held[n]={v:voice(n,v,now(),inst,0,FV[7]/.8),h};kEl[n]?.classList.add('on');
 burst(keyX(n),H-4,M.find(m=>m.id===mode).acc);
 ({koi:koiHit,garden:gardenHit,sculpture:creKey,build:bsHit,free:fpHit,echo:ecHit,touch:tcHit,match:mtKey,score:scHit,drills:drHit,ableton:liveKey})[mode]?.(n,v);
}
function noteOff(n){const h=held[n];if(!h)return;if(sus&&!studio())pend.push(h.v);else h.v.stop();h.h.d=now()-h.h.t;delete held[n];kEl[n]?.classList.remove('on')}
function pad(i,v=.8,auto){
 if(tm.on)return tmTap();audio();if(!auto)stopDemo();drum(i,now(),(.4+v*.6)*FV[6]/.8,true);hist.push({t:now(),n:i,drum:true,d:.05});
 const b=$('#pads').children[i];b.classList.add('on');setTimeout(()=>b.classList.remove('on'),110);
 cr.j[i]=1;if(mode==='pulse')critHit(i);if(mode==='sculpture')crePad(i);if(mode==='build')bsHit(i,v,true);if(mode==='drills')drHit(i,v,true);
}
const auto=(n,d=380)=>{noteOn(n,.75,true);setTimeout(()=>noteOff(n),d)};
function stopDemo(){if(demo){demo=false;if(mode==='build')bsLoad(bsKeep());ctl()}}

function buildKeys(quiet){
 const w=$('#keys').clientWidth,was=full,hand=!inPorts.length;
 /* all 88 keys when a keyboard with 88 is connected, or when asked for, if there is room */
 full=w>=1000&&(cfg.wide===1||!cfg.wide&&inPorts.some(p=>/88/.test(p.name)));if(full)start=21;else if(was)start=48;whites=full?52:clamp(Math.floor(w/46),10,22);
 $('#all').hidden=w<1000;$('#all').textContent=full?'Fewer keys':'All 88 keys';$('#keys').classList.toggle('full',full);let h='',i=0,n=start;const map='awsedftgyhujkolp;',mp={};[...map].forEach((c,j)=>mp[base()+j]=c.toUpperCase());
 for(let k in kEl)delete kEl[k];
 while(i<whites){const bl=nm(n).length>1;
  if(bl)h+=`<button tabindex="-1" class="b" data-n="${n}" aria-label="${nm(n)}${Math.floor(n/12)-1}" style="left:${(i-.3)/whites*100}%;width:${60/whites}%">${w>650&&(!full||hand)?mp[n]||'':''}</button>`;
  else{h+=`<button tabindex="-1" class="w" data-n="${n}" aria-label="${nm(n)}${Math.floor(n/12)-1}">${full?[hand&&mp[n],n%12?'':'C'+(n/12-1)].filter(Boolean).join('<br>'):(n%12?'':'C'+(n/12-1)+(mp[n]&&w>650?' · ':''))+(w>650?mp[n]||'':'')}</button>`;i++}n++}
 $('#keys').innerHTML=h;kx={};const c=$('#cv').getBoundingClientRect().left;
 $('#keys').querySelectorAll('button').forEach(b=>{kEl[b.dataset.n]=b;const r=b.getBoundingClientRect();kx[b.dataset.n]=r.left+r.width/2-c});handSize();if(!quiet)hint();
}
const base=()=>full?oct:start+(start===48?12:0);
function reveal(n){const ok=()=>n in kEl;if(!n||ok())return;for(const s of innerWidth<700?[60,48,36]:[48,60,36]){start=s;buildKeys(true);if(ok())return}}
const ptr={};
const at=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#keys button');if(!b)return null;const r=b.getBoundingClientRect();return[+b.dataset.n,clamp(.3+.7*(e.clientY-r.top)/r.height,.3,1)]};
$('#keys').onpointerdown=e=>{const a=at(e);if(!a)return;e.preventDefault();e.target.releasePointerCapture?.(e.pointerId);ptr[e.pointerId]=a[0];noteOn(...a)};
addEventListener('pointermove',e=>{if(!(e.pointerId in ptr))return;const a=at(e);if(a&&a[0]!==ptr[e.pointerId]){noteOff(ptr[e.pointerId]);ptr[e.pointerId]=a[0];noteOn(...a)}});
for(const x of['pointerup','pointercancel'])addEventListener(x,e=>{if(e.pointerId in ptr){noteOff(ptr[e.pointerId]);delete ptr[e.pointerId]}});
const KM='awsedftgyhujkolp;',PM='1234567890-=',down={};
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT'||['text','search'].includes(e.target.type)||mdl.open)return;const c=e.key.toLowerCase(),i=KM.indexOf(c);
 if(i>=0){down[e.code]=base()+i;noteOn(base()+i,e.shiftKey?1:.6)}
 const p=/^(Digit|Minus|Equal)/.test(e.code)?PM.indexOf(e.code==='Minus'?'-':e.code==='Equal'?'=':e.code.slice(5)):-1;if(p>=0)pad(p,e.shiftKey?1:.7)});
addEventListener('keyup',e=>{if(e.code in down){noteOff(down[e.code]);delete down[e.code]}});
addEventListener('blur',()=>Object.keys(held).forEach(n=>noteOff(+n)));
$('#pads').innerHTML=PADS.map((p,i)=>`<button style="--c:${PC[i]};order:${(2-Math.floor(i/4))*4+i%4}" data-i="${i}">${p}</button>`).join('');
$('#pads').onpointerdown=e=>{const b=e.target.closest('button');if(b)pad(+b.dataset.i,.8)};
$('#pads').onclick=e=>{const b=e.target.closest('button');if(b&&e.detail===0)pad(+b.dataset.i,.8)};
$('#knobs').innerHTML=Object.keys(P).map(k=>`<label><i style="--v:${P[k]}"></i>${k[0].toUpperCase()+k.slice(1)}<input id="k-${k}" type="range" min="0" max="100" value="${P[k]*100}"></label>`).join('');
$('#knobs').oninput=e=>{audio();stopDemo();setK(e.target.id.slice(2),e.target.value/100)};
function setK(k,v,hw){P[k]=v;if(!hw&&studio()&&cfg.fwd)send([0xB0|cfg.chKeys-1,KCC[k],Math.round(v*127)]);const i=$('#k-'+k);i.value=v*100;i.parentNode.querySelector('i').style.setProperty('--v',v);params();if(mode==='sculpture')creKnob(k,v);if(mode==='match')mtKnob()}
function faders(){$('#faders').innerHTML=FV.map((_,i)=>{const l=deck()[i];return`<label style="--c:${DARK}"><input id="f-${i}" type="range" min="0" max="100" value="${(l?l.v:FV[i])*100}"><span>${l?esc(l.name):FN[i-6]||i+1}</span></label>`}).join('')}
$('#faders').oninput=e=>{audio();setF(+e.target.id.slice(2),e.target.value/100)};
function setF(i,v){FV[i]=v;if(i===8)params();const el=$('#f-'+i);if(+el.value!==Math.round(v*100))el.value=v*100;const l=deck()[i];if(l){l.v=v;if(mode==='shelf')saveShelf();else if(mode!=='build')save()}if(mode==='sculpture')creFader(i,v)}
$('#od').onclick=()=>{if(full)oct=Math.max(24,oct-12);else start=Math.max(36,start-12);buildKeys()};$('#ou').onclick=()=>{if(full)oct=Math.min(84,oct+12);else start=Math.min(60,start+12);buildKeys()};
$('#all').onclick=()=>{cfg.wide=full?2:1;saveCfg();buildKeys()};
const catchIt=()=>{
 const L=hist[hist.length-1];if(!L)return toast('Play a few notes first, then capture them.');
 const a=L.t-LOOP+SD/2,first=hist.find(h=>h.t>=a),ev=collect(a,L.t+.01,tr.on?tr.t0:first.t);
 if(addLayer(ev)){hist=[];toast(`Captured ${ev.length} ${ev.length===1?'note':'notes'}. ${held_?'They will be on tonight’s record.':'Find them on Loop Vinyl.'}`)}};
let tt;function toast(s,ms=2600){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
const say=s=>{$('#line').textContent=s};
const lit=e=>{const k=kEl[onScreen(e.n)];k?.classList.add('hint');k?.classList.toggle('left',e.hand==='l')};
function hint(){for(const k in kEl)kEl[k].classList.remove('hint','fit','tone','left');fp.sig='';let n=null;if(mode==='koi'&&(koi.miss>1||koi.names))n=koi.q[0]?.n;if(mode==='koi')reveal(koi.q[0]?.n);if(mode==='garden'){n=SONGS[gd.s].n[gd.i]?.[0];reveal(n)}if(mode==='echo')n=ecHint();document.querySelectorAll('#knobs label').forEach((l,i)=>l.classList.toggle('want',mode==='match'&&mt.k.includes(Object.keys(P)[i])));if(mode==='score')scHint().forEach(e=>{if(!e.hand)reveal(e.n);lit(e)});if(mode==='build')bsOpen().forEach(lit);const od=drOpenNotes();handSize();od.forEach(e=>e.drum||lit({...e,n:drNote(e)}));if(n&&kEl[n])kEl[n].classList.add('hint');
 [...$('#pads').children].forEach((b,i)=>b.classList.toggle('want',mode==='pulse'&&LES[cr.k]?.p===i||mode==='build'&&bsNow(true).includes(i)||od.some(e=>e.drum&&e.n===i)))}

/* give the keyboard back to the piano once a menu choice is made */
addEventListener('change',e=>{if(e.target.tagName==='SELECT')e.target.blur()});
