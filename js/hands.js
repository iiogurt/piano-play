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
 /* the note just after this one may be a stretch away, as in octaves: open the hand for it, and share out the room between */
 let wide=null;const nxt=q.seq[q.i+1];if(known.length===1&&nxt?.ns.length===1&&nxt.ns[0].f){const a=known[0],f=nxt.ns[0].f,w=at_(nxt.ns[0].n),g=s*(w-set[a].w)*Math.sign(f-a);if(f!==a&&!plan[f]&&g>Math.abs(f-a)+1.6&&g<=(Math.min(a,f)===1?8.1:Math.abs(f-a)*1.7)){plan[f]={w,b:BLACK(nxt.ns[0].n)};wide=[a,f]}}
 const o=[];for(let k=1;k<=5;k++)o[k]=set[k]?{...set[k],on:q.show!==false}:plan[k]?{...plan[k]}:{w:want(k)};
 if(wide){const[a,f]=wide,step=(plan[f].w-set[a].w)/(f-a);for(let k=1;k<=5;k++)if(k!==a&&k!==f)o[k]={w:(k-a)*(k-f)<0?set[a].w+step*(k-a):(Math.abs(k-a)<Math.abs(k-f)?set[a].w+s*(k-a):plan[f].w+s*(k-f))}}
 /* fingers never cross or share a key, so one that is only waiting makes room */
 for(let k=known[0]+1;k<5;k++){if(set[k])continue;const b=known.find(x=>x>k);if(!b)break;const lo=o[k-1].w,hi=set[b].w;if(s*(o[k].w-lo)<.45||s*(hi-o[k].w)<.45*(b-k))o[k]={w:lo+(hi-lo)/(b-k+1)}}
 const first=known[0];for(let k=known.at(-1)+1;k<=5;k++)if(!set[k]&&s*(o[k].w-o[k-1].w)<.5)o[k]={w:o[k-1].w+s*(BLACK_(o[k-1])?.5:1)};for(let k=first-1;k>=1;k--)if(!set[k]&&s*(o[k+1].w-o[k].w)<.5)o[k]={w:o[k+1].w-s*(BLACK_(o[k+1])?.5:1)};
 /* scales: the thumb goes under while the finger before it still plays, and on the way back the hand swings over a thumb that stays */
 const nx=q.seq[q.i+1],c_=known[0];if(known.length===1&&nx?.ns.length===1&&nx.ns[0].f&&nx.s-cur.s<=8){const f=nx.ns[0].f,w=at_(nx.ns[0].n),b=BLACK(nx.ns[0].n),up=s*(w-set[c_].w);
  if(c_>1&&f===1&&up>0&&up<4)o[1]={w,b,tuck:true};else if(c_===1&&f>1&&up<0&&up>-4){for(let k=2;k<=5;k++)o[k]={w:Math.round(w-.01*s)+s*(k-f)};o[f]={w,b};o[1].tuck=true}}
 return o}
const BLACK_=o=>!!o.b;

const HANDY=['garden','drills','koi','echo','build','score'],hv=$('#hv'),hc=hv.getContext('2d'),lk=$('#lk'),lc=lk.getContext('2d'),hoff=document.createElement('canvas'),oc=hoff.getContext('2d');
const SKIN={r:{fill:'#e9b08c',line:'#7c3f24',on:'#b5522b',t:'Right hand'},l:{fill:'#8fbcc6',line:'#24525e',on:'#22697b',t:'Left hand'}};
const hs={l:{a:0,p:null},r:{a:0,p:null}};let hw=0,hh=0,hd=1;const keyAt=(w,kw)=>(w-dia(start)+.5)*kw;
/* the ledge in front of the keys, where the wrists are, takes the place of the pads and knobs while hands are shown */
function handSize(){document.body.classList.toggle('hands',[0].includes(cfg.hands)&&HANDY.includes(mode)&&!(mode==='drills'&&(!dr.d||dr.d.ev[0].drum))&&!(mode==='build'&&(bs.st==='done'||part().ev.every(e=>e.drum))));const r=hv.getBoundingClientRect();hd=Math.min(2,devicePixelRatio||1);hw=r.width;hh=r.height;for(const x of[hv,hoff]){const w=Math.round(hw*hd),h=Math.round(hh*hd);if(x.width!==w||x.height!==h){x.width=w;x.height=h}}}
/* one hand, seen from above: palm and five fingers, first as an outline, then filled, so it reads as a single shape */
function drawHand(k,S,kh,kw){
 const C=SKIN[k],s=k==='l'?-1:1,u=clamp(kw,21,46),p=S.p,X=w=>keyAt(w,kw),mid=(X(p[2].w)+X(p[3].w)+X(p[4].w))/3,ky=kh*.64+u*2.5,L=[0,.95,1.02,1.06,1,.8];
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
/* ---------- the living hand: fingertips lead, the palm follows a moment later, and the arm carries both ---------- */
const {V:V3,KEYW:KW}=H3,BODY=37*KW;
/* fingers set off gently and settle gently, like a weight on a spring that does not swing */
function glide(F,to,dt){if(!dt||F.w==null){F.v=0;return to}const h=Math.min(dt,.05)/3,K=21;for(let i=0;i<3;i++){F.v=(F.v??0)+(K*K*(to-F.w)-2*K*(F.v??0))*h;F.w+=F.v*h}return F.w}
function moveHand(k,S,o,dt){
 const s=k==='l'?-1:1,fresh=!S.f||S.a<.05||rm,e=(a,b,r)=>fresh?b:ease(a,b,dt,r);S.f??=[];let press=0;S.tuck=false;
 const was=S.f[3]?.w;for(let f=1;f<=5;f++){const q=o[f],F=S.f[f]??={},near_=Object.keys(held).some(n=>Math.abs(wpos(+n)-q.w)<.1);F.w=glide(F,q.w,fresh?0:dt);F.b=e(F.b,+!!q.b,15);F.p=e(F.p,+near_,near_?42:16);F.o=e(F.o,+!!q.on,14);F.on=!!q.on;press+=F.p;if(q.tuck)S.tuck=true}
 const v=was==null||fresh||!dt?0:Math.abs(S.f[3].w-was)/dt;S.v=e(S.v??0,Math.min(16,v),7);S.press=e(S.press??0,Math.min(2,press),14);S.fresh=fresh;S.s=s}
/* the state as fingertips in centimetres, for keys drawn d times their real depth */
function tipsOf(S,d){
 const t=[null],air=Math.min(1.6,S.v*.16),deep=S.f.reduce((a,F)=>a+F.b,0)/5;
 for(let f=1;f<=5;f++){const F=S.f[f],r=H3.HAND.rad[f][3],tap=F.on&&!rm?.16*Math.sin(time*3.1):0,up=(F.on?.34+tap:.62+(f===4||f===5?.12:0))+air;
  t[f]={x:S.s*F.w*KW,y:r+1.2*F.b+up*(1-F.p)-.8*F.p,z:Math.min(-.75,(H3.TIPZ[f]-1.5*deep)*(1-F.b)+H3.TIPB[f]*F.b+(1-d)*(4.5+1.6*F.b)),on:F.on||F.p>.3}}return t}
function holdOf(S,d,key,dt){
 const t=tipsOf(S,d),x=S.s*S.f[3].w*KW,c=S.s*BODY,arm=[c+21+.5*(x-(c+15)),3.2,37],w=H3.palmFor(t,arm,S.tuck);w.y+=Math.min(1.6,S.v*.16)*.7-S.press*.28;
 const m=S[key]??={...w};for(const i in w)m[i]=S.fresh?w[i]:ease(m[i],w[i],dt,i==='y'?13:i==='x'||i==='z'?11:7);return H3.hold(t,m,arm,d)}
const drawn=(k,S,h)=>({k,rows:H3.boneRows(h.bones),on:[0,...S.f.slice(1).map(F=>F.o)]});
/* keep it smooth on a slow machine: fewer pixels first, then fewer frames for the side view, and at last the simple drawing */
let hms=16,hn=0;const pace=dt=>{if(!dt||document.hidden)return;hms+=(Math.min(.05,dt)*1000-hms)*.03;if(++hn%90===0){const g=H3.gpu;if(hms>27&&g.q>.35)g.q*=.75;else if(hms>42&&g.gl&&!g.force){g.off=true;g.gl=null}else if(hms<18.5&&g.q<1)g.q=Math.min(1,g.q*1.15)}};
const box_=[2.28,2,15],WHITE=[.93,.9,.84],DARK_=[.03,.028,.032];
/* a strip of keyboard for the side view. Keys that are held go down */
function keysNear(box,x,lit_){
 const m=Math.round(x/KW),on=new Set(Object.keys(held).map(n=>wpos(+n))),tint=(c_,w)=>{const l=lit_.get(w);return l?c_.map((v,i)=>v*.35+(l==='l'?[.3,.62,.7]:[.93,.6,.42])[i]*.65):c_};
 for(let w=Math.max(12,m-17);w<=Math.min(63,m+17);w++){box([w*KW,-1-(on.has(w)?.85:0),-7.5],box_,tint(WHITE,w));if([0,1,3,4,5].includes(w%7)&&w<63)box([(w+.5)*KW,.2-(on.has(w+.5)?.75:0),-10],[1.25,2.2,9.6],tint(DARK_,w+.5),1)}
 box([x,-2,2],[92,2.4,3.6],[.05,.045,.05]);box([x,3,-17],[92,10,3],[.05,.045,.05])}
const look={az:null,el:.4,side:'',x:0,w:0,h:0,to:null};
/* the side view goes where no light falls: left or right of the notes, or nowhere */
function lookPlace(q){
 let on=cfg.look&&cfg.hands===0&&document.body.classList.contains('hands')&&W>900&&['drills','garden','build','score'].includes(mode)&&!H3.gpu.off&&Object.keys(q).length>0,h=Math.round(clamp(H-T-(mode==='drills'?104:24),0,300)),w=Math.round(h*1.42);
 if(h<150||mode==='score')on=false;if(on){let a=1e9,b=-1e9;for(const k in q)for(const g of q[k].seq)for(const e of g.ns){const x=keyX(onScreen(e.n));a=Math.min(a,x);b=Math.max(b,x)}const L=a-56,R_=W-b-56,right=mode==='build'?0:R_;if(right>=w+20&&right>=L)look.side='r';else if(L>=w+20)look.side='l';else on=false}
 const vis=on;if(lk.parentNode.hidden===vis)lk.parentNode.hidden=!vis;if(!on)return false;
 if(look.w!==w||look.h!==h||look.s!==look.side){Object.assign(look,{w,h,s:look.side});lk.parentNode.style.cssText=`width:${w}px;height:${h}px;${look.side==='r'?'right':'left'}:max(16px,2.5vw)`;lk.width=Math.round(w*hd);lk.height=Math.round(h*hd)}return true}
function drawLook(hands,q,dt){
 const xs=hands.map(o=>o.k==='l'?-o.H.palm.x:o.H.palm.x),x=xs.reduce((a,b)=>a+b,0)/xs.length,two=hands.length>1,sep=two?Math.abs(xs[0]-xs[1]):0,to=[x,1.6,1.4],base=two?1.02:hands[0].k==='l'?1.3:-1.3,az=(look.az??0)+base;
 look.to=look.to&&Math.abs(look.to[0]-x)<40?look.to.map((v,i)=>ease(v,to[i],dt,5)):to;look.b=look.b==null||rm?az:ease(look.b,az,dt,6);look.d=ease(look.d??46,46+sep*.85,dt,5);const d=look.d,c_=look.to,eye=[c_[0]+d*Math.sin(look.b)*Math.cos(look.el),c_[1]+d*Math.sin(look.el),c_[2]+d*Math.cos(look.b)*Math.cos(look.el)];
 const lit_=new Map();for(const o of hands)o.S.p&&[1,2,3,4,5].forEach(f=>{const p=o.S.o[f];if(p?.on)lit_.set(p.w,o.k)});
 const z=Math.max(.4,H3.gpu.q),w=Math.round(lk.width*z),h=Math.round(lk.height*z),M=H3.lens(eye,c_,.42,w/h),pic=H3.shoot(w,h,M,[...eye,1],hands,box=>keysNear(box,x,lit_));if(!pic)return;
 lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,lk.width,lk.height);lc.drawImage(pic,0,0,w,h,0,0,lk.width,lk.height);lc.setTransform(hd,0,0,hd,0,0);
 for(const o of hands)for(let f=1;f<=5;f++)if(o.S.f[f].on){const p=o.H.tips[f];if(H3.behind([eye[0]*o.S.s,eye[1],eye[2]],p,o.H,f))continue;const[a,b]=H3.project(M,[p[0]*o.S.s,p[1]-1.7,p[2]-.6],look.w,look.h);badge(lc,a,b+8,f,o.k,11,15)}}
function badge(x,a,b,f,k,r,z){x.beginPath();x.arc(a,b,r+1.6,0,TAU);x.fillStyle=IVORY;x.fill();x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=SKIN[k].on;x.fill();x.font=`600 ${z}px "Instrument Sans",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(f,a,b+1)}
let lookN=0;
function drawHands(dt){
 const on=cfg.hands<2&&wipe>=.4,q=on?handsNow():{},kh=$('#keys').clientHeight,kw=hw/whites;if(!hw)return;pace(dt);hc.setTransform(hd,0,0,hd,0,0);hc.clearRect(0,0,hw,hh);
 const solid=cfg.hands===0&&hh>kh+20&&!!H3.start(),wait_=cfg.hands===0&&!solid&&!H3.gpu.off,px=kw/KW,front=.38*kh/px,d=Math.min(1,front/5.4),hands=[];
 for(const k of['l','r']){const S=hs[k],o=q[k]?pose(q[k],k):null;S.a=rm?+!!o:ease(S.a,o?1:0,dt,9);if(o){moveHand(k,S,o,dt);S.o=o;
   for(let f=1;f<=5;f++){const y=kh*(o[f].b?.4:f===1?.76:f===5?.68:.64);o[f].y=y}S.p=o.map((x,f)=>x&&{...x,w:S.f[f].w})}
  if(!S.p||S.a<.02)continue;
  if(cfg.hands===1){for(let f=1;f<=5;f++)if(S.p[f].on)badge(hc,keyAt(S.p[f].w,kw),S.p[f].y,f,k,13,16);continue}
  if(solid){const h=holdOf(S,d,'m',dt);hands.push({...drawn(k,S,h),S,h});continue}
  if(!wait_)drawHand(k,S,kh,kw)}
 if(solid&&hands.length){
  const z=Math.max(.4,H3.gpu.q),w=Math.round(hw*hd*z),h=Math.round(hh*hd*z),x0=keyAt(0,kw),pic=H3.shoot(w,h,H3.above(w,h,px*hd*z,x0*hd*z,kh*hd*z),[0,1,H3.LEAN,0],hands);
  if(pic){hc.globalAlpha=Math.max(...hands.map(o=>o.S.a));hc.drawImage(pic,0,0,w,h,0,0,hw,hh);hc.globalAlpha=1}
  const at_=(p,s)=>[x0+p[0]*s*px,kh+(p[2]-p[1]*H3.LEAN)*px];
  for(const{k,S,h:H_}of hands){hc.globalAlpha=S.a;const u=clamp(px*1.1,13,20);for(let f=1;f<=5;f++){const o=S.f[f];if(o.on){const[x,y]=at_(H_.tips[f],S.s);badge(hc,x,y-u*1.35,f,k,u*.72,Math.max(14,u*.95));}else if(!(f===1&&S.tuck)){const[x,y]=at_(H_.mids[f],S.s);hc.font=`600 ${Math.max(13,u*.8)}px "Instrument Sans",sans-serif`;hc.textAlign='center';hc.textBaseline='middle';hc.fillStyle='#4a2a1ccc';hc.fillText(f,x,y+1)}}
   /* a caption beside the wrist says where the thumb goes */
   const th=q[k]&&thumbNote(S.o),wr=at_(H_.wrist,S.s)[0],pad_=px*4.6+12;if(th&&hh>kh+60){hc.font='500 15px "Instrument Sans",sans-serif';hc.fillStyle='#e5dccf';hc.textAlign='left';const w1=Math.max(hc.measureText(SKIN[k].t).width,hc.measureText(th).width),x=k==='l'?wr-pad_-w1:wr+pad_,other=hands.find(o=>o.k!==k),ox=other&&at_(other.h.wrist,other.S.s)[0];if(x>10&&x+w1<hw-10&&!(ox!=null&&Math.abs(x+w1/2-ox)<px*4.5+w1/2)){hc.fillText(SKIN[k].t,x,kh+(hh-kh)*.5-10);hc.fillStyle='#b9aea4';hc.fillText(th,x,kh+(hh-kh)*.5+11)}}hc.globalAlpha=1}}
 const show=lookPlace(solid?q:{});if(show&&hands.length&&(H3.gpu.q>.7||lookN++%2===0)){const g=hands.filter(o=>q[o.k]).map(o=>{const H=holdOf(o.S,1,'n',H3.gpu.q>.7?dt:dt*2);return{...drawn(o.k,o.S,H),S:o.S,H}});if(g.length)drawLook(g,q,dt)}}
const thumbNote=o=>{if(!o)return'';const w=o[1].w,b=!!o[1].b,p=Math.floor(w+.01),n=b?letter(p)+'♯'+(Math.floor(p/7)-1):letter(Math.round(w))+(Math.floor(Math.round(w)/7)-1);return o[1].tuck?o[1].on?`over the thumb on ${n}`:`thumb under, to ${n}`:`thumb on ${n}`};
/* a small finger number beside a light */
const fnum=(x,y,f,on)=>{if(f&&cfg.hands<2)txt(String(f),x+(on?31:22),y-(on?12:9),on?18:15,IVORY)};
/* turn the side view by dragging it */
lk.onpointerdown=e=>{lk.setPointerCapture(e.pointerId);look.drag=[e.clientX,e.clientY,look.az??0,look.el]};lk.onpointermove=e=>{if(!look.drag)return;const[x,y,a,b]=look.drag;look.az=a-(e.clientX-x)*.008;look.el=clamp(b+(e.clientY-y)*.006,.08,1.35)};lk.onpointerup=lk.onpointercancel=()=>{look.drag=null};lk.ondblclick=()=>{look.az=null;look.el=.4};
function setLook(v){cfg.look=v;saveCfg();$('#lset').checked=v}
$('#lk-x').onclick=()=>{setLook(false);toast('Side view closed. It is under Hands in Set up.')};$('#lset').checked=cfg.look;$('#lset').onchange=e=>setLook(e.target.checked);
$('#hsel').value=cfg.hands;$('#hsel').onchange=e=>setHands(+e.target.value);
function setHands(v){cfg.hands=v;saveCfg();$('#hsel').value=v;$('#hset').value=v;handSize();size()}

/* get the hand ready before it is first needed */
setTimeout(function turn(){if(!H3.start()&&!H3.gpu.off)setTimeout(turn,24)},900);
