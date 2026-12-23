"use strict";
/* ---------- Hands: which finger plays which key, and where the hands rest ---------- */
/* semitones between two fingers of a right hand: [least possible, least comfortable, easy from, easy to, most comfortable, most possible], after Parncutt and others */
const SPAN={12:[-5,-3,1,5,8,10],13:[-4,-2,3,7,10,12],14:[-3,-1,5,9,12,14],15:[-1,1,7,10,13,15],23:[1,1,1,2,3,5],24:[1,1,3,4,5,7],25:[2,2,5,6,8,10],34:[1,1,1,2,2,4],35:[1,1,3,4,5,7],45:[1,1,1,2,3,5]};
const BLACK=n=>[1,3,6,8,10].includes(((n%12)+12)%12),wpos=n=>dia(n)+(BLACK(n)?.5:0);
/* the cost of going from finger a to finger b over d semitones, to the right for a right hand */
function reach(a,b,d){
 if(a===b)return d?6+Math.min(6,Math.abs(d)*.4):0;if(a>b)return reach(b,a,-d);if(!d)return 4;
 const t=SPAN[a*10+b],out=(lo,hi)=>Math.max(0,lo-d,d-hi);return Math.min(16,out(t[2],t[3])+out(t[1],t[4])+3*out(t[0],t[5])+(a===1&&d<0?1.5:0))}
const COMBO=Array.from({length:6},(_,k)=>{const o=[],go_=(a,f)=>{if(a.length===k)return o.push(a);for(let i=f;i<=5;i++)go_([...a,i],i+1)};go_([],1);return o});
/* the easiest fingers for a line of notes and chords: g is a list of {s, ns} with ns from low to high. Staying in one place is worth most to a beginner */
function finger(g,hand){
 const s=hand==='l'?-1:1,G=g.map(x=>{const a=[...new Set(x.ns)].sort((p,q)=>s*(p-q)).slice(0,5);return{s:x.s,a,black:a.map(BLACK),w:a.map(n=>s*wpos(n))}});let rows=[],prev=null;
 G.forEach((x,i)=>{const row=COMBO[x.a.length].map(f=>{
   let own=0;f.forEach((k,j)=>{own+=[0,0,0,0,.3,.4][k];if(x.black[j]&&f.length===1)own+=k===1?2:k===5?.6:0;if(j)own+=reach(f[j-1],k,s*(x.a[j]-x.a[j-1]))});
   if(f.length>1){if(f[0]>1)own+=2.5;if(f.length>2&&f.at(-1)<5)own+=1.5}
   const at_=x.w.reduce((a,w,j)=>a+w-f[j],0)/f.length;let best=0,from=-1;
   if(prev){best=Infinity;prev.forEach((p,q)=>{const y=G[i-1];let t=Math.min(4,Math.abs(at_-p.at))*.8;
     if(y.a.length===1&&x.a.length===1)t+=reach(p.f[0],f[0],s*(x.a[0]-y.a[0]));else x.a.forEach((n,j)=>{const m=y.a.indexOf(n);if(m>=0&&p.f[m]!==f[j])t+=2.5});
     if(x.s-y.s>12)t*=.5;if(p.c+t<best){best=p.c+t;from=q}})}
   return{f,at:at_,c:best+own,from}});rows.push(row);prev=row});
 let k=prev?prev.reduce((b,r,i)=>r.c<prev[b].c?i:b,0):0;const out=[];for(let i=G.length;i--;){const r=rows[i][k];out[i]=new Map(G[i].a.map((n,j)=>[n,r.f[j]]));k=r.from}return out}
/* the notes of one hand as {s, ns:[{n,f}]}, in order. Notes that carry their own finger, as the drills do, keep it */
function line_(ev,hand){
 const m=new Map();ev.forEach(e=>{if(!m.has(e.s))m.set(e.s,[]);if(!m.get(e.s).some(x=>x.n===e.n))m.get(e.s).push(e)});const g=[...m].sort((a,b)=>a[0]-b[0]).map(([s,a])=>({s,ns:a.map(e=>e.n)}));
 const fs=ev.every(e=>e.f)?null:finger(g,hand);return g.map(({s},i)=>({s,ns:m.get(s).map(e=>({n:e.n,f:fs?fs[i].get(e.n):e.f}))}))}
const HS=new WeakMap();
/* both hands of a piece, worked out once. key is any object that stands for the piece */
function handsOf(key,ev,one){
 let h=HS.get(key);if(!h){h={l:line_(ev.filter(e=>!e.drum&&(e.hand||one)==='l'),'l'),r:line_(ev.filter(e=>!e.drum&&(e.hand||one)==='r'),'r')};HS.set(key,h)}return h}
const fingerAt=(h,hand,s,n)=>h?.[hand]?.find(g=>g.s===s)?.ns.find(x=>x.n===n)?.f;

/* what each scene knows about the hands: {l:{seq,i,show}, r:{…}}. show is false where naming the finger would give the answer away */
const songKey=new Map(),gardenHands=()=>{const S=SONGS[gd.s];if(!songKey.has(S))songKey.set(S,S.n.map(([n],i)=>({s:i,n})));const ev=songKey.get(S);return handsOf(ev,ev,'r')};
const upTo=(seq,s)=>{const i=seq.findIndex(g=>g.s>=s);return i<0?seq.length-1:i};
const bothOf=(h,s,show=true)=>Object.fromEntries(['l','r'].filter(k=>h[k].length).map(k=>[k,{seq:h[k],i:upTo(h[k],s),show:show&&h[k][upTo(h[k],s)].s===s||show==='near'}]));
const buildHands=()=>{const p=part();return handsOf(p,p.ev,bs.p===1?'l':'r')};
/* a resting place that covers a note without saying which one it is: five white keys at a time from middle C */
const REST=new Map();
function rest(n,hand){const s=hand==='l'?-1:1,b=Math.max(0,Math.floor(s*(dia(n)-35)/5)),k=hand+b;if(!REST.has(k))REST.set(k,[0,1,2,3,4].map(i=>{const p=35+s*(b*5+i);return{s:i,ns:[{n:semi(p,0),f:i+1}]}}));const seq=REST.get(k);return{seq,i:2,show:false}}
function restWith(n,hand,known){const r=rest(n,hand);if(known){const i=r.seq.findIndex(g=>dia(g.ns[0].n)===dia(n));if(i>=0)return{seq:[{s:0,ns:[{n,f:i+1}]}],i:0,show:true}}return r}
function handsNow(){
 if(mode==='garden')return bothOf(gardenHands(),Math.min(gd.i,SONGS[gd.s].n.length-1),gd.i<SONGS[gd.s].n.length);
 if(mode==='drills'&&dr.d)return drHands();
 if(mode==='koi'&&koi.q[0]){const f=koi.q[0],h=f.k==='t'?'r':'l';return{[h]:restWith(f.n,h,koi.names||koi.miss>1)}}
 if(mode==='echo'){const n=ecHint();return{r:restWith(n??(ec.st==='you'?ec.q[ec.i]+ec.o:60),'r',!!n)}}
 if(mode==='build'&&part().ev.some(e=>!e.drum)&&['learn','play'].includes(bs.st)){const P_=part(),h=buildHands();if(bs.st==='learn')return bothOf(h,P_.g[bs.i]?.s??0);const pos=(heard()-tr.t0)/SD,p=pos<0?0:pos%P_.len;return bothOf(h,near(h,p),'near')}
 if(mode==='score'&&sc.seq?.length&&(sc.read||tr.on)){const two=sc.m?.two,ev=sc.hev?.of===sc.seq?sc.hev:(sc.hev=Object.assign(sc.seq.flatMap(g=>g.ns.map(e=>({s:g.s,n:e.n,hand:e.hand}))),{of:sc.seq})),m=ev.reduce((a,e)=>a+e.n,0)/ev.length,h=handsOf(sc.seq,ev,two?undefined:m<57?'l':'r');
  return sc.read?bothOf(h,sc.seq[sc.i]?.s??0,sc.here>1||sc.names):bothOf(h,near(h,phase()*LEN),'near')}
 return{}}
/* the note being played now, until shortly before the next one */
const near=(h,p)=>{const all=[...h.l,...h.r].map(g=>g.s).sort((a,b)=>a-b);return all.find(s=>s>=p-1)??all[0]??0};

/* where the five fingertips are, in white keys: fingers that play now or soon sit on their keys, the others beside them */
function pose(q,hand){
 const s=hand==='l'?-1:1,cur=q.seq[clamp(q.i,0,q.seq.length-1)],sh=onScreen(cur.ns[0].n)-cur.ns[0].n,set={},at_=(n)=>wpos(n+sh);
 cur.ns.forEach(e=>{if(e.f)set[e.f]={w:at_(e.n),b:BLACK(e.n)}});const known=Object.keys(set).map(Number);if(!known.length)return null;
 const want=k=>{const a=known.reduce((b,x)=>Math.abs(x-k)<Math.abs(b-k)?x:b);return Math.round(set[a].w-.01*s)+s*(k-a)};
 const plan={};for(let j=q.i+1,moved=false;j<Math.min(q.seq.length,q.i+9)&&!moved;j++)for(const e of q.seq[j].ns){if(!e.f)continue;if(set[e.f]||plan[e.f]){if((set[e.f]||plan[e.f]).w!==at_(e.n))moved=true}else if(Math.abs(at_(e.n)-want(e.f))<=1.6)plan[e.f]={w:at_(e.n),b:BLACK(e.n)};else moved=true}
 const o=[];for(let k=1;k<=5;k++)o[k]=set[k]?{...set[k],on:q.show!==false}:plan[k]?{...plan[k]}:{w:want(k)};
 /* fingers never cross or share a key, so one that is only waiting makes room */
 for(let k=known[0]+1;k<5;k++){if(set[k])continue;const b=known.find(x=>x>k);if(!b)break;const lo=o[k-1].w,hi=set[b].w;if(s*(o[k].w-lo)<.45||s*(hi-o[k].w)<.45*(b-k))o[k]={w:lo+(hi-lo)/(b-k+1)}}
 const first=known[0];for(let k=known.at(-1)+1;k<=5;k++)if(!set[k]&&s*(o[k].w-o[k-1].w)<.5)o[k]={w:o[k-1].w+s*(BLACK_(o[k-1])?.5:1)};for(let k=first-1;k>=1;k--)if(!set[k]&&s*(o[k+1].w-o[k].w)<.5)o[k]={w:o[k+1].w-s*(BLACK_(o[k+1])?.5:1)};
 return o}
const BLACK_=o=>!!o.b;

const HANDY=['garden','drills','koi','echo','build','score'],hv=$('#hv'),hc=hv.getContext('2d'),hoff=document.createElement('canvas'),oc=hoff.getContext('2d');
const SKIN={r:{fill:'#e9b08c',line:'#7c3f24',on:'#b5522b',t:'Right hand'},l:{fill:'#8fbcc6',line:'#24525e',on:'#22697b',t:'Left hand'}};
const hs={l:{a:0,p:null},r:{a:0,p:null}};let hw=0,hh=0,hd=1;
function handSize(){document.body.classList.toggle('hands',cfg.hands===0&&HANDY.includes(mode)&&!(mode==='drills'&&!dr.d));const r=hv.getBoundingClientRect();hd=Math.min(2,devicePixelRatio||1);hw=r.width;hh=r.height;for(const x of[hv,hoff]){const w=Math.round(hw*hd),h=Math.round(hh*hd);if(x.width!==w||x.height!==h){x.width=w;x.height=h}}}
/* one hand, seen from above: palm and five fingers, first as an outline, then filled, so it reads as a single shape */
function drawHand(k,S,kh,kw){
 const C=SKIN[k],s=k==='l'?-1:1,u=clamp(kw,21,46),p=S.p,X=w=>(w-dia(start)+.5)*kw,mid=(X(p[2].w)+X(p[3].w)+X(p[4].w))/3,ky=kh*.64+u*2.5,L=[0,.95,1.02,1.06,1,.8];
 const kn=[null,[mid-s*u*1.75,ky+u*1.5],[mid-s*u*1.05,ky-u*.02],[mid-s*u*.12,ky-u*.12],[mid+s*u*.8,ky+u*.06],[mid+s*u*1.62,ky+u*.5]],tips=[];
 oc.setTransform(hd,0,0,hd,0,0);oc.clearRect(0,0,hw,hh);
 for(let f=1;f<=5;f++)tips[f]=[X(p[f].w),p[f].y];
 for(const pass of[2,0]){
  oc.fillStyle=pass?C.line:C.fill;const dot=(x,y,r)=>{oc.beginPath();oc.arc(x,y,r+pass*.8,0,TAU);oc.fill()};
  oc.beginPath();oc.lineJoin='round';oc.moveTo(kn[2][0]-s*u*.3,kn[2][1]);oc.lineTo(kn[4][0],kn[4][1]-u*.1);oc.lineTo(kn[5][0]+s*u*.4,kn[5][1]);oc.quadraticCurveTo(kn[5][0]+s*u*.35,ky+u*2.6,mid+s*u*.95,ky+u*4.6);oc.lineTo(mid-s*u*1,ky+u*4.6);oc.quadraticCurveTo(kn[1][0]-s*u*.25,ky+u*2.9,kn[1][0]-s*u*.38,kn[1][1]+u*.2);oc.closePath();oc.fill();if(pass){oc.strokeStyle=C.line;oc.lineWidth=pass*1.6;oc.stroke()}
  for(let f=1;f<=5;f++){const[a,b]=kn[f],[x,y]=tips[f],mx=a+(x-a)*.42+(f===1?-s*u*.32:0),my=b+(y-b)*.52,r0=u*(f===1?.42:.4),r1=u*(f===1?.36:f===5?.27:.31);
   for(let i=0;i<=22;i++){const t=i/22,v=1-t;dot(v*v*a+2*v*t*mx+t*t*x,v*v*b+2*v*t*my+t*t*y,r0+(r1-r0)*t)}}}
 hc.globalAlpha=S.a*.74;hc.drawImage(hoff,0,0,hw,hh);hc.globalAlpha=S.a;
 for(let f=1;f<=5;f++){const[x,y]=tips[f],on=p[f].on,z=Math.max(on?16:13,u*(on?.5:.36));if(on){hc.fillStyle=IVORY;hc.beginPath();hc.arc(x,y,z*.86+2,0,TAU);hc.fill();hc.fillStyle=C.on;hc.beginPath();hc.arc(x,y,z*.86,0,TAU);hc.fill()}
  hc.font=`600 ${z}px "Instrument Sans",sans-serif`;hc.textAlign='center';hc.textBaseline='middle';hc.fillStyle=on?'#fff':C.line;hc.fillText(f,x,y+1)}
 hc.globalAlpha=1;return[mid,u]}
let hsig='';
function drawHands(dt){
 const on=cfg.hands<2&&wipe>=.4,q=on?handsNow():{},kh=$('#keys').clientHeight,kw=hw/whites;if(!hw)return;hc.setTransform(hd,0,0,hd,0,0);hc.clearRect(0,0,hw,hh);
 for(const k of['l','r']){const S=hs[k],o=q[k]?pose(q[k],k):null;S.a=rm?+!!o:ease(S.a,o?1:0,dt,9);
  if(o){for(let f=1;f<=5;f++){const y=kh*(o[f].b?.4:f===1?.76:f===5?.68:.64)+(o[f].on?-kh*.02:0),was=S.p?.[f];o[f].y=was&&!rm&&S.a>.2?ease(was.y,y,dt,15):y;if(was&&!rm&&S.a>.2)o[f].w=ease(was.w,o[f].w,dt,15)}S.p=o}
  if(!S.p||S.a<.02)continue;
  if(cfg.hands===1){for(let f=1;f<=5;f++)if(S.p[f].on){const x=(S.p[f].w-dia(start)+.5)*kw,y=S.p[f].y;hc.globalAlpha=S.a;hc.fillStyle=SKIN[k].on;hc.beginPath();hc.arc(x,y,13,0,TAU);hc.fill();hc.fillStyle='#fff';hc.font='600 16px "Instrument Sans",sans-serif';hc.textAlign='center';hc.textBaseline='middle';hc.fillText(f,x,y+1)}hc.globalAlpha=1;continue}
  const[mid,u]=drawHand(k,S,kh,kw),th=q[k]&&thumbNote(q[k],k);
  /* a caption beside the hand says where the thumb goes */
  if(th&&hh>kh+30){hc.font='500 14px "Instrument Sans",sans-serif';hc.fillStyle='#e5dccf';hc.textBaseline='middle';const t=`${SKIN[k].t}, thumb on ${th}`,w=hc.measureText(t).width,out=k==='l'?mid-u*2.6-w:mid+u*2.6,x=out<8||out+w>hw-8?null:out;if(x!=null){hc.globalAlpha=S.a;hc.textAlign='left';hc.fillText(t,x,kh+(hh-kh)/2+2);hc.globalAlpha=1}}}}
const thumbNote=(q,k)=>{const o=pose(q,k);if(!o)return'';const w=o[1].w,n=o[1].b?null:Math.round(w);if(n==null){const p=Math.floor(w);return letter(p)+'♯'+(Math.floor(p/7)-1)}return letter(n)+(Math.floor(n/7)-1)};
/* a small finger number beside a light */
const fnum=(x,y,f,on)=>{if(f&&cfg.hands<2)txt(String(f),x+(on?31:22),y-(on?12:9),on?18:15,IVORY)};
$('#hsel').value=cfg.hands;$('#hsel').onchange=e=>setHands(+e.target.value);
function setHands(v){cfg.hands=v;saveCfg();$('#hsel').value=v;$('#hset').value=v;handSize();size()}
