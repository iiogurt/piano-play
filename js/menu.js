"use strict";
/* ---------- The menu: scenes in sections, and a search over everything in the app ---------- */
/* a new scene goes into core.js with its section, and appears here and in the header by itself */
const SECT=[['today','Today'],['practise','Practise'],['read','Read'],['songs','Songs'],['create','Create'],['sound','Sound']];
const inSect=s=>M.filter(m=>m.s===s),sectOf=id=>M.find(m=>m.id===id).s,mdl=$('#menu');
function navUi(){
 const s=sectOf(mode),n=$('nav');if(n.dataset.s!==s){n.dataset.s=s;n.setAttribute('aria-label',SECT.find(([k])=>k===s)[1]);n.innerHTML=inSect(s).map(m=>`<button data-m="${m.id}">${m.name}<small>${m.sub}</small></button>`).join('')}
 $('#mb-s').textContent=SECT.find(([k])=>k===s)[1];
 document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.m===mode;b.setAttribute('aria-current',on);if(on)n.scrollLeft=b.offsetLeft-n.offsetLeft-(b.previousElementSibling?60:0)});navEdge()}
/* one line on how far you are, where that means something */
function progress(id){
 const n=o=>Object.values(o).filter(Boolean).length;
 return id==='drills'?`${DRILLS.filter(d=>drAt(d)>1).length} of ${DRILLS.length} in time`:id==='build'?`${BUILD.filter(b=>(cfg.build[b.t]||0)>2).length} of ${BUILD.length} songs learned${mine.length?`, ${mine.length} of your own`:''}`:id==='garden'?`${n(cfg.songs)} of ${SONGS.length} played`:id==='shelf'?plural(shelf.length,'record'):id==='koi'&&cfg.best?`Best run ${cfg.best}`:id==='tonight'&&cfg.nights.n?plural(cfg.nights.n,'evening'):''}
const inSet=id=>()=>{$('#setb').onclick();const e=$('#'+id);(e.closest('details')||{}).open=true;e.scrollIntoView({block:'center'});e.focus()};
/* everything that can be found: [name, where, go, more words to match] */
function index(){
 const o=M.map(m=>[m.name,SECT.find(([k])=>k===m.s)[1]+' · '+m.sub,()=>setMode(m.id),TT[m.id]]),S=SKILLS.reduce((a,[k,t])=>(a[k]=t,a),{});
 SKILLS.forEach(([k,t])=>o.push([t,'Drills · '+plural(DRILLS.filter(d=>d.k===k).length,'drill'),()=>{dr.k=k;dr.l=0;dr.top=0;setMode('drills');DF.dall();ctl()},'skill exercise']));
 DRILLS.forEach(d=>o.push([d.t,`Drill · ${S[d.k]}, ${LVL[d.l].toLowerCase()}`,()=>{setMode('drills');drOpen(d.id)},drUse(d)+' exercise '+d.tip]));
 BUILD.forEach((b,i)=>o.push([b.t,'Song · Build a Song',()=>{setMode('build');songPick(i);ctl()},'part by part both hands '+(b.about||'')]));
 mine.forEach((b,i)=>o.push([b.t,'Your song · Build a Song',()=>{setMode('build');songPick(BUILD.length+i);ctl()},'midi import']));
 SONGS.forEach((s,i)=>o.push([s.t,'Song · Song Garden',()=>{setMode('garden');gd.s=i;gd.i=gd.b=0;gd.fl=[];gSay();ctl();hint()},'melody one note at a time']));
 LV.forEach((l,i)=>o.push([l.t,'Reading · Koi Pond',()=>{cfg.koi=i;saveCfg();setMode('koi');koiFill();koiSay();ctl();hint()},'notes clef key signature read']));
 shelf.forEach(r=>o.push([r.name,'Your record · Record Shelf',()=>{sel_=r.id;setMode('shelf');shelfUi();ctl()},'']));
 [['Connect KeyLab','conn','midi controller usb'],['Check my KeyLab','ck-go','test keys pads knobs faders pedal'],['Check my timing','tm-go','delay latency early late bluetooth'],['Hands and finger numbers','hset','fingering show hide'],['Studio sound','s-st','ableton arturia analog lab pigments output'],['Save a backup','bk-save','export progress'],['Restore from a backup','bk-open','import progress']].forEach(([t,id,w])=>o.push([t,'Setting · Set up',inSet(id),w]));
 o.push(['Open a MIDI file','Your own songs · Build a Song',()=>{setMode('build');$('#im-file').click()},'import']);return o}
let found=[];
function menuFind(q){
 const w=q.toLowerCase().split(/\s+/).filter(Boolean),box=$('#mn-r');$('#mn-g').hidden=!!w.length;box.hidden=!w.length;if(!w.length){found=[];$('#mn-n').textContent='';return}
 found=index().map(e=>{const t=e[0].toLowerCase(),all=(t+' '+e[1]+' '+(e[3]||'')).toLowerCase();if(!w.every(x=>all.includes(x)))return null;return[e,w.reduce((a,x)=>a+(t.startsWith(x)?3:t.includes(x)?2:0),0)]}).filter(Boolean).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([e])=>e);
 box.innerHTML=found.map((e,i)=>`<button data-f="${i}"><strong>${esc(e[0])}</strong><small>${esc(e[1])}</small></button>`).join('')||'<p>Nothing found. Try a skill, such as scales, or the name of a song.</p>';$('#mn-n').textContent=plural(found.length,'result')}
function menuOpen(){
 stopDemo();Object.keys(held).forEach(n=>noteOff(+n));const d=drNext(),b=BUILD.find(x=>(cfg.build[x.t]||0)<3);
 $('#mn-g').innerHTML=`<section class="go"><h3>Carry on</h3><div><button data-m="tonight"><strong>${ses.on?'Back to your session':'Tonight'}</strong><small>${ses.on?`Part ${ses.k+1} of 4`:'A short session, chosen for you'}</small></button><button data-d="${d.id}"><strong>${d.t}</strong><small>Your next drill</small></button>${b?`<button data-b="${BUILD.indexOf(b)}"><strong>${b.t}</strong><small>Next: the ${PN[cfg.build[b.t]||0].toLowerCase()}</small></button>`:''}</div></section>`+
 SECT.slice(1).map(([k,t])=>`<section><h3>${t}</h3>${inSect(k).map(m=>{const p=progress(m.id);return`<button data-m="${m.id}" aria-current="${m.id===mode}" style="--c:${m.acc}"><strong>${m.name}</strong><small>${m.sub}${p?`<br>${p}`:''}</small></button>`}).join('')}</section>`).join('');
 $('#mn-q').value='';menuFind('');mdl.showModal();mdl.scrollTop=0;if(matchMedia('(hover:hover)').matches)$('#mn-q').focus()}
$('#mb').onclick=menuOpen;$('#mn-x').onclick=()=>mdl.close();$('#mn-q').oninput=e=>menuFind(e.target.value);
$('#mn-q').onkeydown=e=>{if(e.key==='Enter'&&found.length){e.preventDefault();mdl.close();found[0][2]()}};
mdl.onclick=e=>{if(e.target===mdl)return mdl.close();const b=e.target.closest('button');if(!b||b.id==='mn-x')return;const d=b.dataset;if(!(d.m||d.d||d.b||d.f))return;audio();mdl.close();if(d.m)setMode(d.m);else if(d.d){setMode('drills');drOpen(d.d)}else if(d.b){setMode('build');songPick(+d.b);ctl()}else found[+d.f][2]()};
addEventListener('keydown',e=>{if(e.key==='/'&&!document.querySelector('dialog[open]')&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();menuOpen()}});
