"use strict";
/* ---------- Sheet Music: a layer of your record, engraved, lit as it plays, and playable from the page ---------- */
const NP=[0,2,4,5,7,9,11],TON=[0,1,1,2,2,3,3,4,5,5,6,6],SHP=[45,42,46,43,40,44,41],FLT=[41,44,40,43,39,42,38];
/* the seven letters of a major key, and how each is raised or lowered */
function keySig(k){const alt=Array(7).fill(0);for(let i=0;i<7;i++){const L=(TON[k]+i)%7;alt[L]=((k+MAJ[i]-NP[L]+18)%12)-6}return{k,alt,n:alt.reduce((a,b)=>a+b,0)}}
/* spell a note: p counts letters upward from C0, a is -1 flat, 0 natural, 1 sharp */
function spell(n,ks){
 const q=pc(n);let L=NP.findIndex((x,i)=>((x+ks.alt[i]+12)%12)===q),a;
 if(L>=0)a=ks.alt[L];else if(ks.blues&&!NP.includes(q)){L=NP.indexOf(q+1);a=-1}else if(q===(ks.k+8)%12){L=(TON[ks.k]+4)%7;a=((q-NP[L]+18)%12)-6}      // the raised seventh of the relative minor
 else if(q===(ks.k+3)%12){L=(TON[ks.k]+1)%7;a=((q-NP[L]+18)%12)-6}                          // and its raised fourth
 else if(NP.includes(q)){L=NP.indexOf(q);a=0}else if(ks.n<0){L=NP.indexOf(q+1);a=-1}else{L=NP.indexOf(q-1);a=1}
 return{p:Math.floor((n-a)/12)*7+L,a}}
const okNote=(v,s,B=16)=>v===16?s===0:v===12?s===0||s===4:v===8?s%4===0:v===6?(B===12?s%4===0:s%8===0)||s%8===2:v===4?s%2===0:v===3?s%4<2:v===2?s%4<3:true,okRest=(v,s)=>s%v===0;
/* cut a stretch into printable values, bar by bar */
function cut(s,d,rest,B=16){const o=[];while(d>0){const b=s%B,v=(rest?B===12?[12,4,2,1]:[16,8,4,2,1]:[16,12,8,6,4,3,2,1]).find(v=>v<=d&&b+v<=B&&(rest?okRest:okNote)(v,b,B));o.push([s,v]);s+=v;d-=v}return o}
/* notes marked with a hand go on that hand's staff, otherwise middle C divides them */
function engrave(ev,len,k,blues){
 ev=ev.filter(e=>!e.drum);const ks={...keySig(k),blues},B=barOf(len);const two=ev.some(e=>e.hand),shift=(ev,a,b)=>{let sh=0;const lo=Math.min(...ev.map(e=>e.n)),hi=Math.max(...ev.map(e=>e.n));while(hi+sh>b)sh-=12;while(lo+sh<a&&hi+sh+12<=b)sh+=12;return sh},all=shift(ev,36,84),SH=two?{t:shift(ev.filter(e=>e.hand==='r'),55,84),b:shift(ev.filter(e=>e.hand==='l'),36,64)}:{t:all,b:all};
 const min=Math.min(...ev.map(e=>e.n))+all,max=Math.max(...ev.map(e=>e.n))+all,cl=two?['t','b']:min>=55?['t']:max<=64?['b']:['t','b'],at=e=>two?e.hand==='r'?'t':'b':cl.length<2?cl[0]:e.n+all>=60?'t':'b';
 const staves=cl.map(cf=>{const sh=SH[cf];
  const m=new Map();ev.forEach(e=>{const n=e.n+sh;if(at(e)!==cf)return;const g=m.get(e.s)||{s:e.s,ns:new Set(),d:0};g.ns.add(n);g.d=Math.max(g.d,e.d);m.set(e.s,g)});
  const on=[...m.values()].sort((a,b)=>a.s-b.s),items=[];let pos=0,seen={};
  const rests=(a,b)=>cut(a,b-a,true,B).forEach(([s,v])=>items.push({s,v,rest:true}));
  on.forEach((g,i)=>{if(g.s>pos)rests(pos,g.s);const gap=(on[i+1]?.s??len)-g.s,d=g.d>=gap*.6||gap-g.d<1?gap:clamp(Math.round(g.d),1,gap),ps=cut(g.s,d,false,B);
   const ns=[...g.ns].sort((a,b)=>a-b).map(n=>({n:n-sh,...spell(n,ks)}));
   ps.forEach(([s,v],j)=>items.push({s,v,on:g.s,end:g.s+d,tie:j<ps.length-1,ns:ns.map(x=>({...x,first:j===0}))}));pos=g.s+d});
  if(pos<len)rests(pos,len);
  /* accidentals last for the bar */
  let bar=-1;items.forEach(it=>{const b=Math.floor(it.s/B);if(b!==bar){bar=b;seen={}}it.ns?.forEach(x=>{const cur=seen[x.p]??ks.alt[x.p%7];x.show=x.first&&x.a!==cur;if(x.first)seen[x.p]=x.a})});
  /* join short notes within a beat */
  const beams=[];let g=null;items.forEach(it=>{const bt=Math.floor(it.s/4);if(it.ns&&it.v<4){if(g&&g.bt===bt)g.it.push(it);else{g={bt,it:[it]};beams.push(g)}}else g=null});
  beams.filter(g=>g.it.length>1).forEach(g=>g.it.forEach(it=>{it.beam=g}));
  return{cf,items,sh}});
 /* room for each onset: long notes get more space, but short ones never collide */
 const at_=Array.from({length:len/B},(_,b)=>{const o=[...new Set([0,...staves.flatMap(t=>t.items.filter(i=>Math.floor(i.s/B)===b).map(i=>i.s%B))])].sort((a,b)=>a-b),w=o.map((s,i)=>1+.3*((o[i+1]??B)-s-1)),sum=w.reduce((a,b)=>a+b,0);let x=0;return o.map((s,i)=>{const r=[s,x/sum];x+=w[i];return r}).concat([[B,1]])});
 return{ks,sh:all,two,staves,len,at:at_,busy:Math.max(...at_.map(a=>a.length-1))>7}}
/* measured by the record's own length, since the page still shows while the next scene fades in with another */
const sc={l:-1,names:false,pg:0,read:false,i:0,miss:0,here:0,got:new Set(),used:new Set(),m:null,sig:'',seq:[]};
const pitched=()=>layers.map((l,i)=>i).filter(i=>layers[i].ev.some(e=>!e.drum));
/* the two layers that make a left and a right hand: by name, or else the lowest layer, and the highest one that is mostly single notes */
function scPair(){
 const p=pitched();if(p.length<2)return null;const by=re=>p.find(i=>re.test(layers[i].name)),N_=i=>layers[i].ev.filter(e=>!e.drum),mean=i=>N_(i).reduce((a,e)=>a+e.n,0)/N_(i).length,thick=i=>N_(i).length/new Set(N_(i).map(e=>e.s)).size>1.5;
 const L=by(/^(Bass|Left hand)$/)??[...p].sort((a,b)=>mean(a)-mean(b))[0],R=[by(/^(Melody|Right hand)$/)].find(i=>i!=null&&i!==L)??p.filter(i=>i!==L).sort((a,b)=>thick(a)-thick(b)||mean(b)-mean(a))[0];return[L,R]}
const BOTH=-2,scLay=()=>{const p=pitched();return sc.l===BOTH&&p.length>1?BOTH:p.includes(sc.l)?sc.l:p[p.length-1]??-1};
function scMusic(){const i=scLay();if(i===-1)return sc.m=null;const pr=i===BOTH?scPair():null,ev=pr?pr.flatMap((q,j)=>layers[q].ev.filter(e=>!e.drum).map(e=>({...e,hand:'lr'[j]}))):layers[i].ev,sig=[i,pr,cfg.len,ev.length,ev.reduce((a,e)=>(a*31+e.s*7+e.n+e.d*3)%1e9,7),keyOf(layers).k,keyOf(layers).blues].join();
 if(sig!==sc.sig){sc.sig=sig;const q=keyOf(layers);sc.m=engrave(ev,cfg.len,q.k,q.blues);const m=new Map();ev.forEach(e=>{if(e.drum)return;if(!m.has(e.s))m.set(e.s,[]);const a=m.get(e.s);if(!a.some(x=>x.n===e.n&&x.hand===e.hand))a.push({n:e.n,hand:e.hand})});sc.seq=[...m].sort((a,b)=>a[0]-b[0]).map(([s,ns])=>({s,ns}));sc.read=false;sc.pg=0}return sc.m}
const scBars=()=>Math.min(cfg.len/barOf(cfg.len),W>1000?sc.m?.busy?2:4:W>640&&!sc.m?.busy?2:1);
function scSay(){const m=scMusic();if(!m)return say('Nothing to write down yet. Record a melody, bass or chords on Loop Vinyl, and it appears here as sheet music.');
 const n=Math.abs(m.ks.n);say(sc.read?scLay()===BOTH?'Play what you see, the lower staff with your left hand. Notes above each other go together, and the page waits for them.':'Play what you see. The page waits for each note, and any octave is fine.':`${scLay()===BOTH?'Both hands':layers[scLay()].name}, written out in ${keyName(keyOf(layers))}. ${n?`${n===1?'One':['','','Two','Three','Four','Five','Six'][n]} ${m.ks.n>0?'sharp':'flat'}${n>1?'s':''} at the start of the line. `:'No sharps or flats at the start of the line. '}Follow the light while it plays, then try reading it yourself.`)}
function scPick(i){sc.l=i;sc.read=false;scMusic();scSay()}
function scCtl(b,sel){const p=pitched();if(!p.length)return b('svinyl','Go to Loop Vinyl','main');scMusic();const pages=Math.ceil(cfg.len/barOf(cfg.len)/scBars());
 return(sc.read?b('scstop','Stop reading','main'):b('go',tr.on?'Stop':'Play','main')+b('scread','Read it yourself'))+`<select id="slay" aria-label="Which layer">${p.length>1?`<option value="${BOTH}"${scLay()===BOTH?' selected':''}>Both hands</option>`:''}${p.map(i=>`<option value="${i}"${i===scLay()?' selected':''}>${esc(layers[i].name)}</option>`).join('')}</select>`+b('scnames',sc.names?'Hide names':'Show names')+(pages>1&&!tr.on&&!sc.read?b('scprev','Page back')+b('scnext','Page on'):'')}
const scHint=()=>sc.read&&sc.here>1?sc.seq[sc.i].ns.filter(e=>!sc.got.has(ide(e))):[];
function scHit(n){
 if(!sc.read)return;const g=sc.seq[sc.i];
 if(!take(g.ns,sc.got,sc.used,n)){sc.miss++;sc.here++;say(sc.here>1?`It is ${sc.m.two?named(scHint()):g.ns.map(e=>nm(e.n)).join(', ')}. The key is lit.`:`That was ${nm(n)}. Look at the glowing note again.`);return hint()}
 if(g.ns.every(e=>sc.got.has(ide(e)))){sc.got.clear();sc.used.clear();sc.here=0;sc.i++;
  if(sc.i===sc.seq.length){sc.read=false;say(sc.miss?`You read the whole page, with ${sc.miss} ${sc.miss===1?'slip':'slips'}. Try it once more.`:'You read your own music without a slip.');ctl()}else if(sc.i===1)say('Good. Keep going.')}
 hint()}
function dScore(){
 fall([0,'#3a2d27'],[1,'#1a1311']);const m=scMusic(),BR=barOf(cfg.len),INK='#2b2024',HOT='#a8392f',rh=H-T,px=Math.max(10,W*.025),pw=W-px*2,py=T+4,ph=rh-18;
 glow(W*.5,T,W*.6,'#e0b48c',.2);c.fillStyle='#0005';c.fillRect(px+5,py+7,pw,ph);c.fillStyle='#f3ebdc';c.fillRect(px,py,pw,ph);
 const N=m?m.staves.length:1,sp=clamp(ph/(N>1?20.5:14),5,15),bpp=scBars(),top=py+ph/2-(N>1?6.75:2)*sp,bot=i=>top+4*sp+i*9.5*sp;
 const pos=tr.on?phase()*cfg.len:-1,cur=sc.read?sc.seq[sc.i]?.s??0:pos;if(cur>=0)sc.pg=Math.floor(cur/BR/bpp);sc.pg=clamp(sc.pg,0,Math.ceil(cfg.len/BR/bpp)-1);
 const x0=px+Math.max(10,sp*1.4),x1=px+pw-Math.max(10,sp*1.4),line=(a,b,d,e,w=1.1,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()},gly=(g,x,y,z,col=INK)=>{c.font=`${z}px "Noto Music",serif`;c.fillStyle=col;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(g,x,y)};
 for(let i=0;i<N;i++)for(let k=0;k<5;k++)line(x0,bot(i)-k*sp,x1,bot(i)-k*sp,.9,'#8d7f78');
 if(!m){txt('Your music will be written here',W/2,py+ph*.22,W>700?26:19,INK,'center',SERIF);return}
 const ks=m.ks,ns=Math.abs(ks.n),hx=x0+sp*3.6,first=sc.pg===0,mx=hx+ns*sp*1.05+(first?sp*2.4:0)+sp*.8,b0=sc.pg*bpp,bw=(x1-mx)/bpp,X=s=>{const b=Math.min(cfg.len/BR-1,Math.floor(s/BR)),r=s-b*BR,A=m.at[b],i=A.findIndex((q,i)=>r<A[i+1]?.[0]||i===A.length-2),u=A[i][1]+(r-A[i][0])/(A[i+1][0]-A[i][0])*(A[i+1][1]-A[i][1]);return mx+(b-b0)*bw+sp*2.3+u*(bw-sp*2.5)};
 if(N>1)line(x0,bot(0)-4*sp,x0,bot(1),1.6);
 m.staves.forEach((st,i)=>{const B=bot(i),low=st.cf==='t'?37:25,Y=p=>B-(p-low)*sp/2;
  gly(st.cf==='t'?'𝄞':'𝄢',x0+sp*.4,B-sp*(st.cf==='t'?.9:-.1),sp*4.4);
  for(let q=0;q<ns;q++)gly(ks.n>0?'♯':'♭',hx+q*sp*1.05,Y((ks.n>0?SHP:FLT)[q]-(st.cf==='t'?0:14)),sp*AZ);
  if(first){const tx=hx+ns*sp*1.05+sp*1.1;txt(String(BR/4),tx,B-2.9*sp,sp*2.55,INK);txt('4',tx,B-.9*sp,sp*2.55,INK)}
  const vis=st.items.filter(t=>t.s>=b0*BR&&t.s<(b0+bpp)*BR),hot=t=>sc.read?t.on===cur:pos>=t.on&&pos<t.end,rx=sp*.62;
  const up=t=>{const g=t.beam?t.beam.it:[t],a=g.flatMap(q=>q.ns.map(x=>x.p));return(Math.min(...a)+Math.max(...a))/2<low+4},tips=new Map();
  vis.forEach(t=>{const x=X(t.s);
   if(t.rest){const z=sp*4;t.v>=12?(c.fillStyle=INK,c.fillRect(X(t.s+BR*3/8),B-3*sp,sp*1.3,sp*.5)):t.v===8?(c.fillStyle=INK,c.fillRect(x,B-2.5*sp,sp*1.3,sp*.5)):restGlyph(t.v,x,B,sp,gly);return}
   const h=hot(t),col=h?HOT:INK,u=up(t),ys=t.ns.map(q=>Y(q.p)),yl=Math.max(...ys),yh=Math.min(...ys),open=t.v>=8;
   if(h)glow(x,(yl+yh)/2,sp*3.6,'#e88b5a',.3);
   for(let p=low-2;p>=t.ns[0].p;p-=2)line(x-sp*1.05,Y(p),x+sp*1.05,Y(p));for(let p=low+10;p<=t.ns[t.ns.length-1].p;p+=2)line(x-sp*1.05,Y(p),x+sp*1.05,Y(p));
   let sh_=false;t.ns.forEach((q,j)=>{sh_=j>0&&q.p-t.ns[j-1].p===1&&!sh_;const nx=x+(sh_?rx*1.9:0),y=Y(q.p);
    ell(nx,y,rx,sp*.45,col,-.35);if(open)ell(nx,y,rx*(t.v===16?.52:.7),sp*(t.v===16?.32:.2),'#f3ebdc',t.v===16?.6:-.55);
    if(q.show)gly(q.a>0?'♯':q.a<0?'♭':'♮',x-sp*(1.75+(j%2)*.8*(t.ns.filter(z=>z.show).length>1)),y,sp*AZ,col);
    if([3,6,12].includes(t.v))circ(nx+sp*1.15,y-((q.p-low)%2?0:sp*.45),sp*.17,col);
    if(t.tie){const e=Math.min(X(t.s+t.v)-sp*.8,x1),v=u?1:-1;c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.moveTo(nx+rx,y+v*sp*.55);c.quadraticCurveTo((nx+e)/2,y+v*sp*1.3,e,y+v*sp*.55);c.stroke()}});
   if(t.v<16){const sx=x+(u?rx*.93:-rx*.93),g=t.beam?.it,gy=g?.flatMap(q=>q.ns.map(z=>Y(z.p))),tip=g?(u?Math.min(...gy)-sp*3:Math.max(...gy)+sp*3):(u?yh-sp*3.4:yl+sp*3.4);line(sx,u?yl:yh,sx,tip,1.3,col);tips.set(t,[sx,tip,u]);
    if(!g&&t.v<4)for(let f=0;f<(t.v===1?2:1);f++){const d=u?1:-1,y=tip+f*d*sp*.85;c.strokeStyle=col;c.lineWidth=sp*.2;c.beginPath();c.moveTo(sx,y);c.bezierCurveTo(sx+sp*.1,y+d*sp*.8,sx+sp*1.1,y+d*sp*.9,sx+sp*.75,y+d*sp*2);c.stroke()}}
   if(sc.names||(sc.read&&h&&sc.here>1))txt(t.ns.map(q=>'CDEFGAB'[q.p%7]+(q.a>0?'♯':q.a<0?'♭':'')).join(' '),x,N>1?B+sp*2.9:B+sp*4.2,Math.max(13,sp*1.15),h?HOT:'#7a5a50','center')});
  new Set(vis.filter(t=>t.beam).map(t=>t.beam)).forEach(g=>{const a=tips.get(g.it[0]),z=tips.get(g.it[g.it.length-1]);if(!a||!z)return;const d=a[2]?1:-1;c.fillStyle=INK;c.fillRect(a[0]-.6,a[2]?a[1]:a[1]-sp*.5,z[0]-a[0]+1.2,sp*.5);
   g.it.forEach((t,j)=>{if(t.v>1)return;const p=tips.get(t),nx=g.it[j+1],pv=g.it[j-1],y=(a[2]?a[1]:a[1]-sp*.5)+d*sp*.8;c.fillStyle=INK;if(nx?.v===1)c.fillRect(p[0]-.6,y,tips.get(nx)[0]-p[0]+1.2,sp*.5);else if(pv?.v!==1)c.fillRect(nx?p[0]:p[0]-sp,y,sp,sp*.5)})})});
 for(let b=1;b<=bpp;b++){const x=mx+b*bw,end=b0+b===cfg.len/BR;for(let i=0;i<N;i++)line(b===bpp?x1:x,bot(0)-4*sp,b===bpp?x1:x,bot(N-1),end?2.6:1.1)}
 if(pos>=0&&!sc.read){const x=X(pos);line(x,bot(0)-6*sp,x,bot(N-1)+2*sp,1.5,'#a8392f88')}
 const oct=(sh,who)=>sh?`${who} ${Math.abs(sh)/12===1?'one octave':Math.abs(sh)/12+' octaves'} ${sh<0?'higher':'lower'}`:'',moved=m.two?[oct(m.staves[0].sh,'Right hand sounds'),oct(m.staves[1].sh,'Left hand sounds')].filter(Boolean).join('. '):oct(m.sh,'Sounds');if(moved)txt(moved,x0,py+16,14,'#7a5a50','left');
 const pages=Math.ceil(cfg.len/BR/bpp);if(pages>1)txt(`${sc.pg+1} of ${pages}`,x1,py+16,14,'#7a5a50','right');
}
const AZ=3.2;
function restGlyph(v,x,B,sp,gly){gly({4:'𝄽',2:'𝄾',1:'𝄿'}[v],x-sp*.4,B,sp*4)}

/* ---------- Tonight: a session chosen for you, ending with a new record ---------- */
const NIGHTS=[{t:'Blue hour',b:76,ch:[[45,[57,60,64]],[41,[57,60,65]],[48,[55,60,64]],[43,[55,59,62]]]},{t:'Slow tide',b:72,ch:[[50,[57,62,65]],[46,[58,62,65]],[41,[57,60,65]],[48,[55,60,64]]]},
{t:'Lamplight',b:84,ch:[[43,[55,59,62]],[40,[55,59,64]],[48,[55,60,64]],[50,[57,62,66]]]},{t:'First frost',b:70,ch:[[40,[55,59,64]],[48,[55,60,64]],[43,[55,59,62]],[50,[57,62,66]]]},
{t:'Harbour lights',b:80,ch:[[48,[60,64,67]],[45,[57,60,64]],[41,[57,60,65]],[43,[55,59,62]]]}];
const backing=q=>{const four=f=>[0,1,2,3].flatMap(f);return[
 {name:'Beat',v:.6,ev:tile([D(0,0),D(4,1),D(8,0),D(10,0),D(12,1),D(2,8),D(6,8),D(14,8)],16,64)},
 {name:'Bass',v:.7,ev:four(i=>[E(i*16,q.ch[i][0],6,{inst:'bass'}),E(i*16+8,q.ch[i][0],3,{inst:'bass'}),E(i*16+12,q.ch[i][0]+(i%2?0:7),3,{inst:'bass'})])},
 {name:'Chords',v:.45,ev:four(i=>q.ch[i][1].map(n=>E(i*16,n,15,{inst:'pad'})))}]};
cfg.nights={n:0,count:{},...cfg.nights};if(typeof cfg.nights.count!=='object'||!cfg.nights.count)cfg.nights.count={};
const ses={on:false,five:false,k:0,left:0,steps:[],own:null,take:null,made:null,done:false,sec:-1,msg:''};
const least=a=>a.reduce((b,x)=>(cfg.nights.count[x]||0)<(cfg.nights.count[b]||0)?x:b);
/* what to practise: your weak notes, the ear or hand exercise you have done least, the next part of a song, then free play */
function sesPlan(){
 const m=ses.five?[1,1,1.5,1.5]:[3,3,4,5],w=weak(),ear=least(['drills','echo','touch','match']),dn=drNext(),o=[{m:'koi',t:'Notes',why:w.length?`${w.join(', ')} still ${w.length>1?'need':'needs'} a little time`:'a few notes to warm up'}];
 o.push({m:ear,d:dn.id,...{drills:{t:'Fingers',why:`a drill called ${dn.t}`},echo:{t:'Ear',why:'play back what you hear'},touch:{t:'Touch',why:'soft and loud on purpose'},match:{t:'Sound',why:'find a hidden sound with the knobs'}}[ear]});
 const b=BUILD.findIndex(x=>(cfg.build[x.t]||0)<3),two=BUILD.findIndex(x=>cfg.build[x.t]===3);
 if(!cfg.nights.count.pulse)o.push({m:'pulse',t:'Rhythm',why:'your first beat on the pads'});
 else if(two>=0&&(b<0||cfg.nights.n%2))o.push({m:'build',s:two,p:4,t:'Both hands',why:`${BUILD[two].t} with both hands`});
 else if(b>=0)o.push({m:'build',s:b,t:'Song',why:`the ${PN[cfg.build[BUILD[b].t]||0].toLowerCase()} of ${BUILD[b].t}`});
 else{const g=SONGS.reduce((a,x,i)=>(cfg.songs[x.t]||0)<(cfg.songs[SONGS[a].t]||0)?i:a,0);o.push({m:'garden',s:g,t:'Song',why:SONGS[g].t})}
 o.push({m:'free',t:'Your music',why:'play over a new backing, and it becomes a record'});ses.steps=o.map((x,i)=>({...x,min:m[i]}));ses.q=NIGHTS[cfg.nights.n%NIGHTS.length]}
const step_=()=>ses.steps[ses.k],scene=id=>M.find(m=>m.id===id);
function sesSay(){
 if(ses.on)return say(`Your session is waiting at part ${ses.k+1} of 4, in ${scene(step_().m).name}.`);
 if(ses.done)return say(ses.msg);
 const s=ses.steps;say(`Tonight: ${s[0].why}, ${s[1].why}, ${s[2].why}. Then you ${s[3].why}.`)}
function sesCtl(b,sel){return ses.on?b('sesback','Back to the session','main')+b('sesend','End it here'):ses.done?(ses.made?b('seshear','Hear tonight’s record','main'):'')+b('sesagain','Plan another'):b('sesgo','Begin','main')+sel('slen','Length',['Fifteen minutes','Five minutes'],ses.five?1:0)}
function sesStart(){if(!ses.steps.length)sesPlan();Object.assign(ses,{on:true,k:0,own:{layers:backing(ses.q),bpm:ses.q.b,len:64},take:null,made:null,done:false});sesGo()}
function sesGo(){const s=step_();ses.left=s.min*60;ses.sec=-1;if(s.m==='build'){bs.s=s.s;bs.want=s.p}if(s.m==='garden'){gd.s=s.s;gd.i=gd.b=0;gd.fl=[]}
 if(mode===s.m){if(s.m==='drills')drOpen(s.d);sesBar();return}setMode(s.m);if(s.m==='drills')drOpen(s.d);if(s.m==='free'){go(true);say('This is tonight’s backing. Play over it with the glowing keys, as little or as much as you like. The app listens, and keeps your best pass.')}}
function sesNext(){if(!ses.on)return;cfg.nights.count[step_().m]=(cfg.nights.count[step_().m]||0)+1;saveCfg();if(ses.k===3)return sesFinish();ses.k++;sesGo()}
/* swap the backing in and your own record out, or back again */
function sesHold(on){
 if(on===!!held_)return;if(tr.on)go(false);else if(!on)tr.end=null;
 if(on){ses.from=now();held_={layers,bpm:cfg.bpm,len:cfg.len};layers=ses.own.layers;cfg.bpm=ses.own.bpm;cfg.len=ses.own.len}
 else{sesTake();tr.end=null;ses.own.layers=layers;layers=held_.layers;cfg.bpm=held_.bpm;cfg.len=held_.len;held_=null}}
/* keep the pass that fits the backing best; later ones win a tie */
function sesTake(t){
 const me=hist.filter(h=>!h.auto&&!h.drum&&h.t>=(ses.from||0)),end=t??tr.end;if(end==null)return;const ev=t!=null?pass(end,me):collect(end-LOOP-.1,end+.1,tr.t0+late(),me);if(ev.length<3)return;
 const k=keyOf(ses.own.layers.slice(0,3)).k,ok=ev.filter(e=>MAJ.some(i=>(k+i)%12===pc(e.n))).length,v=Math.min(24,ok)-2*(ev.length-ok);if(!ses.take||v>=ses.take.v)ses.take={v,ev}}
function sesFinish(){
 setMode('tonight');const own=ses.own.layers,mine=own.length>3,all=mine?own:ses.take?[...own,{name:'You',v:.9,ev:ses.take.ev}]:null;let ok=false;
 if(all){const n=shelf.filter(r=>r.name.startsWith(ses.q.t)).length;ok=addShelf({name:ses.q.t+(n?` ${n+1}`:''),bpm:ses.own.bpm,len:64,layers:all})}
 cfg.nights.n++;saveCfg();ses.on=false;ses.done=true;ses.made=ok?sel_:null;
 ses.msg=ok?`That was your evening. “${picked().name}” is on your shelf, with your own playing on it.`:all?'That was your evening. The record could not be saved this time.':'That was your evening. You did not play over the backing, so there is no record tonight, and the practice still counts.';sesSay();ctl();sesBar()}
function sesEnd(){ses.on=false;ses.done=false;if(mode==='free')setMode('tonight');sesPlan();sesBar();if(mode==='tonight'){sesSay();ctl()}}
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function sesBar(){
 const el=$('#ses');const was=el.hidden;el.hidden=!ses.on||mode==='tonight';if(was!==el.hidden&&H)size();if(el.hidden)return;const s=step_(),here=mode===s.m,left=Math.ceil(Math.max(0,ses.left)),up=left===0;
 const id=[ses.k,here,up].join();if(el.dataset.v!==id||!el.firstChild){el.dataset.v=id;el.innerHTML=`<p><b>${ses.k+1} of 4</b> · ${here?s.t:'Paused'} · <span></span></p>${here?`<button data-s="next" class="${up?'main':''}">${ses.k===3?'Finish':'Next part'}</button>`:'<button data-s="back" class="main">Back to the session</button>'}<button data-s="home">Overview</button><i></i>`}
 el.querySelector('span').textContent=up?(ses.k===3?'finish when you like':'move on when you like'):clock(left);el.style.setProperty('--p',(1-ses.left/(s.min*60))*100+'%')}
$('#ses').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();({next:sesNext,back:sesBack,home:()=>setMode('tonight')})[b.dataset.s]()};
function sesBack(){const m=step_().m;setMode(m);if(m==='free')go(true)}
function sesTick(dt){if(!ses.on||mode!==step_().m)return;ses.left=Math.max(0,ses.left-dt);const s=Math.ceil(ses.left);if(s!==ses.sec){ses.sec=s;sesBar()}}
function dTonight(dt){
 const rh=H-T;fall([0,'#0d1220'],[.6,'#1d2540'],[1,'#3a3450']);
 for(let i=0;i<90;i++){c.globalAlpha=.15+.2*seed(i,7)+.08*sway(.5,i);circ(seed(i,5)*W,seed(i,6)*H*.8,.8,IVORY)}
 const X=i=>W*(.13+.74*i/3),Y=x=>{const u=(x-W/2)/(W*.5);return T+rh*(.24+.3*u*u)};c.globalAlpha=1;
 /* one brighter star for every evening finished */
 for(let i=0;i<Math.min(cfg.nights.n,120);i++){const x=seed(i,8)*W,y=seed(i,9)*rh*.5+T*.6;glow(x,y,12,'#e6cf9a',.35);circ(x,y,1.8,'#f5e6c2')}
 c.strokeStyle='#e6cf9a';c.globalAlpha=.35;c.lineWidth=1;c.beginPath();for(let x=0;x<=W+10;x+=10)x?c.lineTo(x,Y(x)):c.moveTo(x,Y(x));c.stroke();c.globalAlpha=1;
 const u=ses.done?3.45:ses.on?ses.k+Math.min(.8,1-ses.left/(step_().min*60)):-.42;ses.u=ease(ses.u??u,u,dt,2.2);
 const big=W>700;ses.steps.forEach((s,i)=>{const x=X(i),y=Y(x),past=ses.done||ses.on&&i<ses.k,now_=ses.on&&i===ses.k;past?circ(x,y,5,'#e6cf9a'):(circ(x,y,5,'#1d2540'),ring(x,y,5,'#e6cf9a',1.4));
  c.globalAlpha=ses.on&&!now_&&!past?.75:1;txt(s.t,x,y+(big?46:42),big?24:15,IVORY,'center',SERIF);txt(big?`${scene(s.m).name}, ${s.min} min`:`${s.min} min`,x,y+(big?74:64),big?15:13,'#c9c2d3');c.globalAlpha=1});
 const mx=X(ses.u),my=Y(mx),r=big?24:17;glow(mx,my,r*5,'#f1e3bd',.32);circ(mx,my,r,'#f3e8cb');c.globalAlpha=.12;circ(mx-r*.3,my-r*.2,r*.26,'#8c7a55');circ(mx+r*.28,my+r*.24,r*.18,'#8c7a55');c.globalAlpha=1;
 c.fillStyle='#0b0e19';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,H-rh*.1-Math.sin(x*.006+1)*rh*.035-Math.sin(x*.017)*rh*.012);c.lineTo(W+20,H);c.fill();
 if(cfg.nights.n)txt(`${cfg.nights.n} ${cfg.nights.n===1?'evening':'evenings'} so far`,W/2,H-18,15,'#c9c2d3')
}
const TF={sesgo:sesStart,sesback:sesBack,sesend:sesEnd,sesagain:()=>{ses.done=false;sesPlan();sesSay()},seshear:()=>{sel_=ses.made;setMode('shelf');go(true)},
 scnames:()=>{sc.names=!sc.names},scread:()=>{if(tr.on)go(false);Object.assign(sc,{read:true,i:0,miss:0,here:0});sc.got.clear();sc.used.clear();scSay()},scstop:()=>{sc.read=false;scSay()},scprev:()=>{sc.pg--},scnext:()=>{sc.pg++}};
