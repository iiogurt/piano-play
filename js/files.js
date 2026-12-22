"use strict";
/* ---------- Your own songs: a MIDI file becomes two hands and a band, practised four bars at a time ---------- */
const SEC=4,INST=['piano','bass','pluck','pad'],HANDS={3:'Right hand',1:'Left hand',4:'Both hands'};
/* kept as {id,name,bpm,at (your tempo),bar,n (bars),r,l,b (right, left, band: [step,note,length,sound]),k (drums: [step,pad]),ok (what you have played)} */
function cleanSong(o){
 if(!isObj(o)||!whole(o.id,1,1e14)||![12,16].includes(o.bar)||!whole(o.n,1,400)||!fin(o.bpm,20,400))return null;const N=o.n*o.bar;
 const notes=a=>(Array.isArray(a)?a:[]).slice(0,12000).filter(e=>Array.isArray(e)&&whole(e[0],0,N-1)&&whole(e[1],21,108)&&fin(e[2],.25,N)).map(e=>[e[0],e[1],e[2],whole(e[3],0,3)?e[3]:0]);
 const s={id:o.id,name:(typeof o.name==='string'&&o.name.trim().slice(0,40))||'My song',bpm:o.bpm,at:fin(o.at,50,180)?o.at:clamp(Math.round(o.bpm*.75),50,180),bar:o.bar,n:o.n,r:notes(o.r),l:notes(o.l),b:notes(o.b),
  k:(Array.isArray(o.k)?o.k:[]).slice(0,12000).filter(e=>Array.isArray(e)&&whole(e[0],0,N-1)&&whole(e[1],0,11)).map(e=>[e[0],e[1]]),ok:pick_(o.ok,(k,v)=>/^\d{1,2}:[134]$/.test(k)&&v===1)};
 return s.r.length+s.l.length?s:null}
let mine=[];try{const a=JSON.parse(localStorage.getItem('piano-play-songs'));if(Array.isArray(a))mine=a.map(cleanSong).filter(Boolean)}catch(e){}
const saveMine=()=>{if(frozen)return false;try{localStorage.setItem('piano-play-songs',JSON.stringify(mine));return true}catch(e){return false}};
const own=()=>mine[bs.s-BUILD.length],secs=S=>[...new Set([...S.r,...S.l].map(e=>Math.floor(e[0]/(S.bar*SEC))))].sort((a,b)=>a-b);
/* the four bars being practised, in the same shape as a built-in song */
let fsMade=null;
function fileSong(){
 const S=own(),x=bs.x;if(fsMade?.S===S&&fsMade.x===x)return fsMade;const len=S.bar*SEC,from=x*len;
 const cut=(a,hand)=>grouped({len,ev:a.filter(e=>e[0]>=from&&e[0]<from+len).map(([s,n,d,i])=>E(s-from,n,Math.min(d,len-s+from),{inst:INST[i],...(hand?{hand}:{})}))}),l=cut(S.l,'l'),r=cut(S.r,'r'),both=grouped({len,ev:[...l.ev,...r.ev]});
 return fsMade={file:true,S,x,t:S.name,bpm:S.bpm,len,parts:[grouped({len,ev:S.k.filter(e=>e[0]>=from&&e[0]<from+len).map(([s,p])=>D(s-from,p))}),l,cut(S.b),r],two:[both,both],hands:[3,1,4].filter(p=>p===4?l.g.length&&r.g.length:(p===3?r:l).g.length)}}
const barsOf=(S,x)=>`${x*SEC+1} to ${Math.min(S.n,(x+1)*SEC)}`,nextSec=()=>{const a=secs(own());return a[a.indexOf(bs.x)+1]};
function fsPick(from){const S=own(),a=secs(S);if(!a.includes(bs.x))bs.x=a[0];const h=song().hands;return h.includes(from)?from:h.includes(bs.hand)?bs.hand:h[0]}
const fsRing=k=>({name:['Beat','Left hand','Band','Right hand'][k],v:[.6,.8,.45,.9][k],ev:song().parts[k].ev.map(({hand,...e})=>e),...(k===bs.p||bs.p===4&&k%2?{mute:true}:{})});
function fsSay(){
 const S=own(),who=HANDS[bs.p].toLowerCase(),band=S.b.length||S.k.length||bs.p<4&&S.r.length&&S.l.length;
 say(bs.st==='learn'?`${S.name}, bars ${barsOf(S,bs.x)}, ${who}. ${bs.p===4?'Blue lights are for your left hand, warm ones for your right. Lights on one line go together. ':''}Each light waits for you${bs.p<4?', in any octave':''}.`
 :bs.st==='play'?`Now in time${band?', with everything else playing along':' with the click'}. Seven notes in ten, and these bars are yours.`
 :`You can play bars ${barsOf(S,bs.x)} with ${bs.p===4?'both hands':'your '+who}. ${nextSec()!=null?'Go on to the next bars, or play them again a little faster.':'That was the last of the song.'}`)}
function fsDone(){const S=own();if(!demo){S.ok[bs.x+':'+bs.p]=1;saveMine()}}
function fsCtl(b,sel,tempo){
 const S=own(),h=song().hands,a=secs(S);
 return sel('bsec','Which bars',a.map(x=>`Bars ${barsOf(S,x)}${(S.ok[x+':4']||S.ok[x+':3']&&!S.l.some(e=>Math.floor(e[0]/(S.bar*SEC))===x))?', learned':''}`),a.indexOf(bs.x))+sel('bhand','Which hand',h.map(p=>HANDS[p]),h.indexOf(bs.p))+(demo?'':
  bs.st==='learn'?b('bplay','Play it in time',bs.known?'main':''):bs.st==='play'?b('blearn','Practise it slowly')+tempo:
  (nextSec()!=null?b('bsecn','Next bars','main'):'')+b('bplay','Play it again')+b('bshelf','Put on the shelf')+b('go',tr.on?'Stop':'Play'))+(demo||bs.st!=='learn'?'':b('bdel',bs.sure?'Press again to remove':'Remove this song'))}
Object.assign(BF,{bsecn:()=>{bs.x=nextSec();bsLoad()},bdel:()=>{
 if(!bs.sure){bs.sure=true;setTimeout(()=>{if(bs.sure){bs.sure=false;if(mode==='build')ctl()}},3500);return}
 bs.sure=false;const S=own();if(tr.on)go(false);mine=mine.filter(x=>x!==S);saveMine();bs.s=0;bsLoad();toast(`Removed ${S.name}.`)}});
const songList=()=>[...BUILD.map(x=>x.t),...mine.map(S=>esc(S.name)),'Open a MIDI file…'];
function songPick(v){demo=false;if(v===BUILD.length+mine.length)return $('#im-file').click();bs.s=v;bs.x=0;bs.sure=false;bsLoad()}

/* ---------- reading the file ---------- */
const FAM=['Piano','Bells','Organ','Guitar','Bass','Strings','Voices','Brass','Reeds','Flute','Synth lead','Synth pad','Effects','World','Percussion','Effects'];
/* General MIDI drum notes to the nearest of the twelve pads */
const GMP={35:0,36:0,37:5,38:1,39:4,40:1,41:6,42:2,43:6,44:2,45:6,46:3,47:7,48:7,49:10,50:7,51:8,52:10,53:9,54:8,55:10,56:9,57:10,59:8,69:8,70:8,75:5,76:9,77:9};
function readMidi(u){
 const at=i=>{if(i>=u.length)throw 0;return u[i]},n=(i,k)=>{let v=0;for(let j=0;j<k;j++)v=v*256+at(i+j);return v},id=i=>String.fromCharCode(...u.slice(i,i+4));
 let base=0;if(id(0)==='RIFF')base=20;if(id(base)!=='MThd')return null;const ppq=n(base+12,2),fmt=n(base+8,2);if(!ppq||ppq&0x8000||fmt>1)return null;
 const groups=new Map(),tempos=[],sigs=[];let i=base+8+n(base+4,4),track=0,end=0,count=0;
 while(i+8<=u.length&&track<128){
  const kind=id(i),stop=Math.min(u.length,i+8+n(i+4,4));i+=8;if(kind!=='MTrk'){i=stop;continue}
  let t=0,run=0,name='';const open=new Map(),prog=Array(16).fill(0);
  try{while(i<stop){
   const vl=()=>{let v=0,c,k=0;do{c=at(i++);v=v*128+(c&127)}while(c&128&&++k<4);return v};t+=vl();let s=at(i);if(s&128)i++;else s=run;if(!s)break;
   if(s===255){const ty=at(i++),l=vl(),d=u.slice(i,i+l);i+=l;if(ty===3&&!name)name=new TextDecoder().decode(d).replace(/[\u0000-\u001f\ufffd]/g,'').trim().slice(0,40);if(ty===81&&l===3)tempos.push([t,(d[0]<<16|d[1]<<8|d[2])||5e5]);if(ty===88&&l>=2&&d[0]&&d[1]<7)sigs.push([t,d[0],2**d[1]]);if(ty===47)break;continue}
   if(s===240||s===247){i+=vl();continue}if(s>240)break;run=s;
   const k=s>>4,c=s&15,a=at(i++),v=k===12||k===13?0:at(i++),key=c*128+a;
   if(k===12)prog[c]=a;
   if(k===8||k===9){const o=open.get(key);if(o?.length&&(k===8||!v)){const e=o.shift();e.d=t-e.t}
    if(k===9&&v&&count<40000){const g=track*16+c;if(!groups.has(g))groups.set(g,{track,c,prog:prog[c],notes:[]});const e={t,n:a,d:0};groups.get(g).notes.push(e);count++;if(!o)open.set(key,[e]);else o.push(e)}}
   end=Math.max(end,t)}}catch(e){if(e!==0)throw e}
  open.forEach(o=>o.forEach(e=>{e.d=Math.max(1,t-e.t)}));groups.forEach(g=>{if(g.track===track)g.name=name});i=stop;track++}
 if(!count)return null;
 /* the tempo and metre that last longest */
 const main=(a,dflt)=>{a.sort((x,y)=>x[0]-y[0]);if(!a.length)return dflt;const w=new Map();a.forEach((x,j)=>{const k=x.slice(1).join('/'),q=w.get(k)||{x,d:0};q.d+=(a[j+1]?.[0]??end+1)-x[0];w.set(k,q)});return[...w.values()].sort((x,y)=>y.d-x.d)[0].x};
 const tp=main(tempos,[0,5e5]),sg=main(sigs,[0,4,4]),steps=sg[1]*16/sg[2],bar={12:12,24:12,6:12,36:12}[steps]||16,odd=![16,12,8,32,24,6].includes(steps),S_=ppq/4,pad=(bar-Math.round(sg[0]/S_)%bar)%bar;
 let off=0,all=0;const gs=[...groups.values()].map(g=>({drum:g.c===9,name:g.name||FAM[g.prog>>3],named:!!g.name,prog:g.prog,ev:g.notes.map(e=>{const s=e.t/S_;if(g.c!==9){all++;if(Math.abs(s-Math.round(s))>.2)off++}return[Math.round(s)+pad,e.n,Math.max(.25,Math.round(e.d/S_*4)/4)]})}));
 const first=Math.floor(gs.reduce((m,g)=>g.ev.reduce((m,e)=>Math.min(m,e[0]),m),1e9)/bar)*bar;let last=0;gs.forEach(g=>g.ev.forEach(e=>{e[0]-=first;last=Math.max(last,e[0])}));
 const n_=Math.floor(last/bar)+1;return{bpm:Math.round(6e7/tp[1]),bar,odd,mixed:new Set(sigs.map(x=>x[1]/x[2])).size>1,n:Math.min(396,n_),long:n_>396,rough:all?off/all:0,gs:gs.filter(g=>!g.drum&&g.ev.length),drums:gs.filter(g=>g.drum)}}
/* which notes a menu choice means: a whole track, or its upper or lower half */
const side=(m,v)=>{if(v==='')return[];const g=m.gs[parseInt(v)].ev;return v.endsWith('u')?g.filter(e=>e[1]>=60):v.endsWith('d')?g.filter(e=>e[1]<60):g};
const wide=g=>{const lo=g.ev.filter(e=>e[1]<60).length/g.ev.length;return lo>.1&&lo<.9};
function guess(m){
 const G=m.gs,by=re=>G.findIndex(g=>g.named&&re.test(g.name)),mean=g=>g.ev.reduce((a,e)=>a+e[1],0)/g.ev.length;if(!G.length)return['',''];
 if(G.length===1)return wide(G[0])?['0u','0d']:mean(G[0])>=55?['0','']:['','0'];
 let r=by(/right|\brh\b|treble|upper/i),l=by(/left|\blh\b|lower/i);if(r<0)r=by(/melod|vocal|voice|lead|sing/i);if(l<0)l=by(/bass/i);
 const rest=()=>G.map((g,i)=>i).filter(i=>i!==r&&i!==l),thick=g=>g.ev.length/new Set(g.ev.map(e=>e[0])).size>1.5&&G.length>2;
 if(r<0)r=rest().sort((a,b)=>thick(G[a])-thick(G[b])||mean(G[b])-mean(G[a]))[0]??-1;if(l<0)l=rest().sort((a,b)=>mean(G[a])-mean(G[b]))[0]??-1;
 return[r<0?'':r+'',l<0?'':l+'']}
const im={m:null};
function imSplit(){const m=im.m,r=side(m,$('#im-r').value),R=new Set(r),l=side(m,$('#im-l').value).filter(e=>!R.has(e)),L=new Set(l);return{r,l,b:m.gs.flatMap(g=>{const i=g.prog>=32&&g.prog<40?1:g.prog>=40&&g.prog<56||g.prog>=88&&g.prog<96?3:g.prog>=24&&g.prog<32?2:0;return g.ev.filter(e=>!R.has(e)&&!L.has(e)).map(e=>[...e,i])})}}
function imDraw(){
 const q=imSplit(),m=im.m,k=$('#im-cv'),d=Math.min(2,devicePixelRatio||1),w=k.clientWidth,h=k.clientHeight,x=k.getContext('2d');k.width=w*d;k.height=h*d;x.scale(d,d);const all=[...q.b,...q.l,...q.r],lo=Math.min(...all.map(e=>e[1])),hi=Math.max(...all.map(e=>e[1])),N=m.n*m.bar;
 for(const[a,col]of[[q.b,'#6b5f58'],[q.l,'#93bcc0'],[q.r,'#e0a884']]){x.fillStyle=col;a.forEach(([s,n,l])=>x.fillRect(8+s/N*(w-16),h-12-(n-lo)/Math.max(1,hi-lo)*(h-24),Math.max(1.5,l/N*(w-16)-.5),3))}
 const none=!q.r.length&&!q.l.length;$('#im-add').disabled=none;
 $('#im-note').textContent=none?'Choose at least one hand.':`${plural(m.n,'bar')}, ${m.bar/4===3?'three':'four'} beats to a bar, ${m.bpm} beats a minute.`+(m.rough>.15?' Many notes fall between the steps this app can show, as in triplets or a live performance, so its rhythm will be simplified.':'')+(m.odd?' Its metre is unusual, so it is counted in four and the bar lines will not match.':m.mixed?' Its metre changes along the way, so some bar lines may not match.':'')+(m.long?' Only the first 396 bars are used.':'')}
function imOpen(u,file){
 let m=null;try{m=readMidi(u)}catch(e){}if(!m||!m.gs.length)return toast(m?'That file has only drums, and no notes for the keys.':'That file could not be read as MIDI. Nothing was added.',4500);
 im.m=m;stopDemo();if(tr.on)go(false);$('#im-name').value=file.replace(/\.midi?$/i,'').replace(/[_]+/g,' ').trim().slice(0,40)||'My song';
 const o=m.gs.flatMap((g,i)=>{const t=`${m.gs.length>1?i+1+'. ':''}${g.name}`;return[[i+'',`${t}, ${plural(g.ev.length,'note')}`],...(wide(g)?[[i+'u',`${t}, middle C and up`],[i+'d',`${t}, below middle C`]]:[])]}),[r,l]=guess(m);
 opts($('#im-r'),[...o,['','Nothing']],r);opts($('#im-l'),[...o,['','Nothing']],l);$('#imp').showModal();imDraw()}
const uniq=a=>{const s=new Set();return a.filter(e=>{const k=e[0]*128+e[1];return!s.has(k)&&s.add(k)})};
function imAdd(){
 const q=imSplit(),m=im.m,end=m.n*m.bar,fit=a=>uniq(a.filter(e=>e[0]<end&&e[1]>=21&&e[1]<=108)).sort((a,b)=>a[0]-b[0]);
 const S=cleanSong({id:Date.now(),name:$('#im-name').value,bpm:clamp(m.bpm,20,400),bar:m.bar,n:m.n,r:fit(q.r),l:fit(q.l),b:fit(q.b),k:uniq(m.drums.flatMap(g=>g.ev).filter(e=>e[0]<end&&e[1]in GMP).map(e=>[e[0],GMP[e[1]]])),ok:{}});
 $('#imp').close();if(!S)return toast('There are no notes a piano can play in that choice.');mine.push(S);if(!saveMine()){mine.pop();return toast('This browser has no room left. Remove a song or a record first.',4500)}
 bs.s=BUILD.length+mine.length-1;bs.x=0;bs.hand=3;if(mode==='build')bsLoad();else setMode('build')}
async function imFile(f){if(!f)return;if(f.size>5e6)return toast('That file is too large to be a song in MIDI.',4500);imOpen(new Uint8Array(await f.arrayBuffer()),f.name)}
$('#im-file').onchange=e=>{const f=e.target.files[0];e.target.value='';imFile(f)};
$('#im-add').onclick=imAdd;$('#im-x').onclick=()=>$('#imp').close();$('#im-r').onchange=$('#im-l').onchange=imDraw;
addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});
addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(!f)return;e.preventDefault();if(document.querySelector('dialog[open]'))return;if(/\.midi?$/i.test(f.name))imFile(f);else toast('Drop a MIDI file here, one that ends in .mid.')});
