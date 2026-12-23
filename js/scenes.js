"use strict";
/* scene helpers */
const cv=$('#cv'),c=cv.getContext('2d');
const circ=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const ell=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);c.fill()};
const txt=(s,x,y,z,f,al='center',ff='Instrument Sans')=>{c.font=`600 ${z}px "${ff}",${ff===SERIF?'Didot,serif':'sans-serif'}`;c.fillStyle=f;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)};
const ease=(a,b,dt,k=8)=>b+(a-b)*Math.exp(-k*dt);
const sway=(f,p=0)=>rm?0:Math.sin(time*f+p);
/* soft light: a radial glow, cheap enough to redraw each frame */
const glow=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,col+Math.round(a*255).toString(16).padStart(2,'0'));g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,W,H)};
const fall=(...st)=>{const g=c.createLinearGradient(0,0,0,H);st.forEach(([p,k])=>g.addColorStop(p,k));c.fillStyle=g;c.fillRect(0,0,W,H)};
const ring=(x,y,r,col,w=1,a=1)=>{c.globalAlpha=clamp(a,0,1);c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.stroke();c.globalAlpha=1};
const seed=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5;return v-Math.floor(v)};
const grow=p=>1-Math.pow(1-clamp(p,0,1),3);

/* koi */
const LV=[{t:'Five notes',tr:[60,62,64,65,67],ba:[]},{t:'Treble clef',tr:[60,62,64,65,67,69,71,72,74,76,77],ba:[]},{t:'Bass clef',tr:[],ba:[43,45,47,48,50,52,53,55,57,59,60]},{t:'Both clefs',tr:[60,62,64,65,67,69,71,72,74,76,77],ba:[43,45,47,48,50,52,53,55,57,59]}];
/* later levels: signs beside the notes, then key signatures. A new level goes at the end, because the choice is saved by number */
LV.push({t:'Sharps',cl:'t',al:[1]},{t:'Flats',cl:'t',al:[-1]},{t:'Bass, sharps and flats',cl:'b',al:[1,-1]},{t:'Keys with one sharp or flat',cl:'tb',ks:[7,5]},{t:'Keys with up to three',cl:'tb',ks:[7,5,2,10,9,3]},{t:'Keys with surprises',cl:'tb',ks:[7,5,2,10,9,3],odd:true});
if(!LV[cfg.koi])cfg.koi=0;
const koi={q:[],gone:[],rip:[],streak:0,miss:0,names:false,sh:0,t:performance.now(),key:null,n:0,kl:1};
/* letters count upward, so C4 is 35: the staves here run from C4 to F5 and from G2 to B3 */
const KP={t:[35,45],b:[25,34]},SIGN={'-1':'♭',0:'♮',1:'♯'},NUM=['no','one','two','three'];
const letter=p=>'CDEFGAB'[p%7],kname=f=>letter(f.p)+(f.a?SIGN[f.a]:''),semi=(p,a)=>Math.floor(p/7)*12+NP[p%7]+a;
/* a black key is called what the note on the page would call it */
const kplayed=(n,f)=>{const d=f.a||koi.key?.n||0,q=NP.indexOf(pc(n));return q>=0?letter(q):d<0?letter(NP.indexOf(pc(n+1)))+'♭':letter(NP.indexOf(pc(n-1)))+'♯'};
const skey=f=>f.k+f.n+(f.a>0?'s':f.a<0?'f':'');
/* notes you miss or find slowly come up more often */
const need=k=>{const s=cfg.stat[k];return s?1+4*s.m/(s.r+s.m)+clamp(s.ms/2500,0,2):2};
function koiPool(){
 const l=LV[cfg.koi],o=[],add=(k,p,a,w=1)=>o.push({k,p,a,n:semi(p,a),w}),black=(p,a)=>!NP.includes(pc(semi(p,a)));
 if(l.tr){for(const k of['t','b'])l[k==='t'?'tr':'ba'].forEach(n=>add(k,dia(n),0));return o}
 for(const k of l.cl)for(let p=KP[k][0];p<=KP[k][1];p++){
  if(l.al){add(k,p,0);l.al.forEach(a=>black(p,a)&&add(k,p,a,1.6/l.al.length));continue}
  const a=koi.key.alt[p%7],d=Math.sign(koi.key.n);add(k,p,a,a?2:1);if(l.odd&&(a||black(p,d)))add(k,p,a?0:d,a?1.2:.5)}
 return o}
function addK(){
 const last=koi.q[koi.q.length-1],pool=koiPool().filter(f=>f.n!==last?.n),w=pool.map(f=>f.w*need(skey(f)));
 let x=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<w.length-1&&(x-=w[i])>0)i++;const{k,p,a,n}=pool[i];
 /* a sign is written when the key does not already say so, or when a note in view on the same line said something else */
 const sig=koi.key?koi.key.alt[p%7]:0,was=koi.q.filter(f=>f.p===p&&f.k===k).at(-1);
 koi.q.push({k,p,a,n,sign:a!==sig||!!was&&was.a!==a,x:null,ph:Math.random()*6,s:Math.floor(Math.random()*3)})}
/* keys come round in a shuffled order, so none stays away for long */
function koiKey(){const l=LV[cfg.koi];if(l.ks){if(koi.bagOf!==l||!koi.bag.length){koi.bagOf=l;koi.bag=[...l.ks]}const o=koi.bag.filter(k=>k!==koi.key?.k),k=(o.length?o:koi.bag)[Math.floor(Math.random()*(o.length||koi.bag.length))];koi.bag=koi.bag.filter(x=>x!==k);koi.key=keySig(k)}else koi.key=null;koi.n=0;koi.kl=0;koi.q=[];while(koi.q.length<6)addK()}
function koiFill(){koi.miss=0;koi.streak=0;koi.t=performance.now();koiKey()}
const dia=n=>Math.floor(n/12)*7+[0,0,1,1,2,3,3,4,4,5,5,6][n%12];
const weak=()=>Object.entries(cfg.stat).filter(([,s])=>s.m>1&&s.m/(s.r+s.m)>.25).sort((a,b)=>b[1].m-a[1].m).slice(0,3).map(([k])=>{const n=parseInt(k.slice(1)),a=k.endsWith('s')?1:k.endsWith('f')?-1:0;return nm(n-a)+(a?SIGN[a]:'')+(Math.floor((n-a)/12)-1)});
const keyTalk=()=>{const K=koi.key,m=Math.abs(K.n),ls=(K.n>0?SHP:FLT).slice(0,m).map(letter),t=letter(TON[K.k])+(K.alt[TON[K.k]]?SIGN[K.alt[TON[K.k]]]:'');return`${t} major has ${NUM[m]} ${K.n>0?'sharp':'flat'}${m>1?'s':''}: every ${ls.length>1?ls.slice(0,-1).join(', ')+' and '+ls.at(-1):ls[0]} is ${K.n>0?'raised':'lowered'} to the next key${LV[cfg.koi].odd?', unless a sign beside the note says otherwise':''}.`};
const koiSay=()=>{const w=weak(),l=LV[cfg.koi];say((l.ks?keyTalk():l.al?({1:'A sharp, ♯, means the very next key to the right.','-1':'A flat, ♭, means the very next key to the left.'}[l.al.length>1?0:l.al[0]]||'A sharp, ♯, is the next key to the right, and a flat, ♭, the next to the left.')+' A natural, ♮, takes the sign away.':'Each koi swims on a line or in a space. Play its note and it swims on.')+(w.length?` Worth practising: ${w.join(', ')}.`:''))};
/* say why a wrong key was wrong, when a sharp or flat is the reason */
function koiWhy(n,f){
 const L=letter(f.p),me=kname(f),w={1:'sharp','-1':'flat',0:'natural'}[f.a];
 if(pc(n)===pc(f.n))return`Right letter, wrong octave. Try it ${n<f.n?'higher':'lower'}.`;
 if(f.a&&pc(n)===pc(f.n-f.a))return f.sign?`That was ${L}. The ${w} sign makes it ${me}, the next key to the ${f.a>0?'right':'left'}.`:`That was ${L}. In this key every ${L} is ${w}, so play ${me}.`;
 if(!f.a&&Math.abs(((n-f.n+18)%12)-6)===1&&!NP.includes(pc(n))&&(f.sign||koi.key||LV[cfg.koi].al))return f.sign?`That was ${kplayed(n,f)}. The natural sign, ♮, means plain ${L}.`:`That was ${kplayed(n,f)}. This ${L} has no sign, so it is the white key.`;
 return`You played ${kplayed(n,f)}. Look at the koi's line and try again.`}
function koiHit(n){const f=koi.q[0],s=cfg.stat[skey(f)]??={r:0,m:0,ms:1500};
 if(n===f.n){if(!demo){s.r++;s.ms=s.ms*.7+Math.min(8000,performance.now()-koi.t)*.3;koi.streak++;cfg.best=Math.max(cfg.best,koi.streak);saveCfg()}
  koi.t=performance.now();koi.q.shift();koi.gone.push({...f,l:0});koi.rip.push({x:f.x,y:f.y,l:0});burst(f.x,f.y,'#dffaf4',16,330);koi.miss=0;
  if(koi.key&&++koi.n===12){koiKey();say(`A new key. ${keyTalk()}`)}else{addK();say(demo?`${kname(f)}.`:`${kname(f)}. ${koi.streak} in a row, best ${cfg.best}.`)}}
 else{if(!demo){s.m++;saveCfg()}koi.miss++;koi.streak=0;koi.sh=1;say(koi.miss>1?`This koi is ${kname(f)}${Math.floor(f.p/7)-1}. The key is lit for you.`:koiWhy(n,f))}hint()}
/* a koi seen from above; (x,y) is where the note head would be */
function fish(x,y,s,f,wag){
 const [body,mark,fin]=[['#f2ece1','#d4573a','#f2ece1'],['#d4573a','#f2ece1','#e58a6b'],['#f2ece1','#2a2527','#f2ece1']][f.s],ph=rm?0:time*2.6+f.ph,N=18;
 const X=u=>-s*1.15+u*s*2.7,Y=u=>Math.sin(u*3.4-ph)*s*.24*u*u+wag*s*.08*u,half=u=>s*.47*Math.pow(Math.sin(Math.PI*(.13+.85*u)),.75)*(1-u*.62);
 c.save();c.translate(x,y);
 const tx=X(1),ty=Y(1),sw=Math.sin(3.6-ph)*s*.5;c.fillStyle=fin;
 c.globalAlpha*=.55;for(const q of[-1,1]){c.beginPath();c.moveTo(tx-s*.25,ty);c.bezierCurveTo(tx+s*.3,ty+q*s*.1,tx+s*.7,ty+q*s*.5+sw*.5,tx+s*1.25,ty+q*s*.42+sw);c.bezierCurveTo(tx+s*.8,ty+q*s*.12+sw*.7,tx+s*.4,ty+sw*.3,tx-s*.25,ty);c.fill();
  c.beginPath();c.moveTo(-s*.45,q*s*.36);c.bezierCurveTo(-s*.3,q*s*.95,s*.1,q*s*(1.02+wag*.08),s*.32,q*s*.86);c.bezierCurveTo(s*.1,q*s*.66,-s*.05,q*s*.5,-s*.12,q*s*.36);c.fill()}
 c.globalAlpha/=.55;
 c.beginPath();for(let i=0;i<=N;i++)c.lineTo(X(i/N),Y(i/N)-half(i/N));for(let i=N;i>=0;i--)c.lineTo(X(i/N),Y(i/N)+half(i/N));c.closePath();c.fillStyle=body;c.fill();
 c.save();c.clip();ell(-s*.62,-s*.05,s*.26,s*.24,mark,.4);ell(s*.02,s*.16,s*.44,s*.27,mark,-.25);ell(s*.72,Y(.7)-s*.1,s*.24,s*.17,mark,.3);c.restore();
 c.strokeStyle='#15121433';c.lineWidth=1;c.beginPath();for(let i=4;i<=N;i++)c.lineTo(X(i/N),Y(i/N));c.stroke();
 for(const q of[-1,1])circ(-s*.93,q*s*.2,s*.055,DARK);c.restore()}
function lily(x,y,r,a,lotus){
 c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#0a1f20';c.beginPath();c.arc(6,12,r,.22,TAU-.22);c.lineTo(6,12);c.fill();
 c.fillStyle='#1d4640';c.beginPath();c.arc(0,0,r,.22,TAU-.22);c.lineTo(0,0);c.fill();c.strokeStyle='#4d7a6c';c.lineWidth=1;c.stroke();
 for(let i=1;i<12;i++){const q=i*TAU/12;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(q)*r*.5,Math.sin(q+.1)*r*.5,Math.cos(q)*r*.93,Math.sin(q)*r*.93);c.stroke()}
 if(lotus){c.rotate(-a);c.translate(-r*.32,-r*.34);for(const[n,l,col]of[[11,.5,'#c98d92'],[9,.38,'#e3b7b6'],[6,.24,'#f4dfd8']])for(let i=0;i<n;i++){c.save();c.rotate(i/n*TAU+l*4);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*r*.34,-l*r*.55,0,-l*r);c.quadraticCurveTo(-l*r*.34,-l*r*.55,0,0);c.fill();c.restore()}circ(0,0,r*.06,'#dcb473')}
 c.restore()}
function dKoi(dt){
 fall([0,'#143638'],[.6,'#0e2829'],[1,'#0a1e20']);glow(W*.62,T*.4,W*.6,'#5f9a92',.28);
 c.strokeStyle='#8fc4b8';c.lineWidth=1;for(let i=0;i<9;i++){c.globalAlpha=.09;c.beginPath();const y=H*(.12+i*.105),w=W*(.18+i%3*.1),x=W*((i*.37)%1)-w/2+sway(.18,i)*50;c.moveTo(x,y);c.bezierCurveTo(x+w*.3,y-12-sway(.5,i)*8,x+w*.7,y+12,x+w,y-3);c.stroke()}c.globalAlpha=1;
 const rh=H-T,l=LV[cfg.koi],has=k=>l.cl?l.cl.includes(k):(k==='t'?l.tr:l.ba).length>0,both=has('t')&&has('b'),signs=!l.tr,K=koi.key,ns=K?Math.abs(K.n):0,sp=clamp(rh*(both?.056:.095),9,34),mid=both?{t:T+rh*.27,b:T+rh*.7}:{t:T+rh*.5,b:T+rh*.5};
 const yP=(k,p)=>mid[k]-(p-(k==='t'?41:29))*sp/2,yOf=f=>yP(f.k,f.p),left=W>500?28:10,x0=left+sp*(signs?6.6:4.9)+ns*sp*1.05;koi.kl=Math.min(1,koi.kl+dt*1.4);
 const sign=(a,x,y)=>{c.font=`${sp*AZ}px "Noto Music",serif`;c.fillStyle=IVORY;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(SIGN[a],x,y)};
 lily(W*.8,H*1.04,Math.min(70,rh*.17),2);lily(W*.94,H*.99,Math.min(120,rh*.25),3.6+sway(.3)*.04,true);lily(W*.015,H*1.03,Math.min(90,rh*.2),5+sway(.25)*.04);
 for(const k of['t','b']){if(!has(k))continue;const bot=mid[k]+sp*2;
  c.strokeStyle='#d9ddcf';c.lineWidth=1.4;for(let i=0;i<5;i++){c.beginPath();for(let x=0;x<=W+20;x+=16){const y=bot-i*sp+sway(.9,x*.007+i*.4)*1.3;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
  c.font=`${sp*4.4}px "Noto Music",serif`;c.fillStyle=IVORY;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(k==='t'?'𝄞':'𝄢',W>500?28:10,bot-sp*(k==='t'?.9:-.1));
  c.globalAlpha=grow(koi.kl);for(let q=0;q<ns;q++)sign(Math.sign(K.n),left+sp*(3.9+q*1.05),yP(k,(K.n>0?SHP:FLT)[q]-(k==='t'?0:14)));c.globalAlpha=1}
 koi.sh=Math.max(0,koi.sh-dt*3);
 glow(x0,yOf(koi.q[0]),sp*3.4,'#f2ece1',.2+sway(1.4)*.04);
 koi.q.forEach((f,i)=>{const tx=x0+i*Math.max(sp*(signs?5.9:4.2),W*.13);f.x=f.x==null?tx+(rm?0:W*.5):ease(f.x,tx,dt,3);f.y=yOf(f);
  const x=f.x+(i?0:Math.sin(koi.sh*14)*koi.sh*5),wag=sway(5,f.ph),s=sp*.98;
  ell(x+sp*.7,f.y+sp*.95,s*1.2,s*.34,'#06161766');
  if(f.p===35){c.lineWidth=1.4;c.strokeStyle='#d9ddcf';c.beginPath();c.moveTo(x-sp*1.5,f.y);c.lineTo(x+sp*1.5,f.y);c.stroke()}
  if(f.sign)sign(f.a,x-sp*2.45,f.y);const up=f.p<(f.k==='t'?41:29),sx=x+(up?s*.86:-s*.86);c.strokeStyle=IVORY;c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(sx,f.y);c.lineTo(sx,f.y+(up?-1:1)*sp*3.1);c.stroke();
  fish(x,f.y,s,f,wag);if(koi.names||(i===0&&koi.miss>1))txt(kname(f),x,f.y+(up?sp*1.5:-sp*1.5),18,IVORY,'center',SERIF)});
 koi.gone=koi.gone.filter(f=>(f.l+=dt*.75)<1);koi.gone.forEach(f=>{const p=f.l;c.save();c.globalAlpha=1-p*p;c.translate(f.x-p*p*sp*9,f.y-Math.sin(p*1.6)*rh*.16);c.rotate(.5*p);fish(0,0,sp*.98,f,Math.sin(p*18));c.restore()});
 koi.rip=koi.rip.filter(r=>(r.l+=dt*.5)<1);koi.rip.forEach(r=>{for(let i=0;i<4;i++){const p=r.l-i*.11;if(p>0){c.strokeStyle=`rgba(242,236,225,${(1-p)*.55})`;c.lineWidth=1.2;c.beginPath();c.ellipse(r.x,r.y,p*210,p*74,0,0,TAU);c.stroke()}}});
}

/* garden */
const sq=(a,d)=>a.map((n,i)=>[n,d[i]||1]);
const SONGS=[{t:'Ode to Joy',n:sq([64,64,65,67,67,65,64,62,60,60,62,64,64,62,62,64,64,65,67,67,65,64,62,60,60,62,64,62,60,60],{12:1.5,13:.5,14:2,27:1.5,28:.5,29:2})},{t:'Twinkle, Twinkle',n:sq([60,60,67,67,69,69,67,65,65,64,64,62,62,60],{6:2,13:2})},
{t:'Mary Had a Little Lamb',n:sq([64,62,60,62,64,64,64,62,62,62,64,67,67,64,62,60,62,64,64,64,64,62,62,64,62,60],{6:2,9:2,12:2,25:4})},
{t:'Jingle Bells',n:sq([64,64,64,64,64,64,64,67,60,62,64,65,65,65,65,65,64,64,64,64,67,67,65,62,60],{2:2,5:2,8:1.5,9:.5,10:4,13:1.5,14:.5,18:.5,19:.5,24:4})},
{t:'Frère Jacques',n:sq([60,62,64,60,60,62,64,60,64,65,67,64,65,67,67,69,67,65,64,60,67,69,67,65,64,60,60,55,60,60,55,60],{10:2,13:2,14:.5,15:.5,16:.5,17:.5,20:.5,21:.5,22:.5,23:.5,28:2,31:2})}];
SONGS.forEach(s=>{let b=0;s.at=s.n.map(([,d])=>{const x=b;b+=d;return x})});
const gd={s:0,i:0,b:0,fl:[]};const FC=['#e9c9c4','#f2ece1','#b9566a','#d8909a','#8d3f58'];
const gSay=()=>say(`${SONGS[gd.s].t}${cfg.songs[SONGS[gd.s].t]?`, grown ${cfg.songs[SONGS[gd.s].t]} ${cfg.songs[SONGS[gd.s].t]===1?'time':'times'}`:''}. Each light waits above its key. Play it and a flower opens.`);
function gardenHit(n){const S=SONGS[gd.s];if(gd.i>=S.n.length){gd.i=0;gd.b=0;gd.fl=[]}
 if(n===S.n[gd.i][0]){gd.fl.push({n,i:gd.i,l:0,r:Math.random(),d:S.n[gd.i][1]});gd.i++;burst(keyX(n),H*.88,IVORY,8);
  if(gd.i===S.n.length){if(!demo){cfg.songs[S.t]=(cfg.songs[S.t]||0)+1;saveCfg()}say('The whole song is in bloom. Play any key to grow it again, or catch your last two bars.');for(let i=0;i<9;i++)burst(W*i/8,H*.75,FC[i%2],7)}else if(gd.i===1)gSay()}
 else say(`That was ${nm(n)}. The next light is above ${nm(S.n[gd.i][0])}.`);hint()}
function hill(y,a,f,p){c.fillStyle=f;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y+Math.sin(x/W*4+p)*a);c.lineTo(W+20,H);c.fill()}
function poppy(x,y,r,f){
 const n=6+f.i%3*2,col=FC[f.i%5];
 for(const[k,a,o]of[[1,.5,0],[.78,.85,.5]])for(let j=0;j<n;j++){c.save();c.translate(x,y);c.rotate((j+o)/n*TAU+f.r*6+sway(.3,f.i)*.06);c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*.42*k,-r*.35*k,r*.34*k,-r*k,0,-r*k);c.bezierCurveTo(-r*.34*k,-r*k,-r*.42*k,-r*.35*k,0,0);c.fill();c.restore()}
 circ(x,y,r*.15,'#3a1f2c');for(let j=0;j<9;j++){const a=j/9*TAU;circ(x+Math.cos(a)*r*.24,y+Math.sin(a)*r*.24,1.3,'#dcb473')}}
function dGarden(dt){
 const rh=H-T;fall([0,'#271a2b'],[.5,'#4c2c40'],[.86,'#a8685f'],[1,'#a8685f']);
 const sr=Math.min(W,rh*1.6)*.17,sx=W*.78,sy=T+rh*.4;glow(sx,sy,sr*3.4,'#f0cdb4',.3);circ(sx,sy,sr,'#f0dcc8');
 for(let i=0;i<26;i++){c.globalAlpha=.25+.25*sway(.7,i*2);circ(seed(i,1)*W,seed(i,2)*H*.5,i%3?.9:1.4,IVORY)}c.globalAlpha=1;
 hill(H-rh*.36,rh*.05,'#7d4a57',1);hill(H-rh*.26,rh*.045,'#5c344a',3.4);hill(H-rh*.17,rh*.03,'#40243a',.4);
 const S=SONGS[gd.s],gy=H-rh*.1,ppb=rh*.2;gd.b=ease(gd.b,S.at[gd.i]??S.at[S.at.length-1]+3,dt,4.5);
 c.lineCap='round';c.strokeStyle='#2c1829';c.lineWidth=1.3;for(let i=0;i<W/11;i++){const x=i*11+(i*7%9),h=rh*(.05+(i*13%10)*.009);c.beginPath();c.moveTo(x,gy+14);c.quadraticCurveTo(x,gy-h*.5,x+4+sway(.8,i*.3)*4,gy-h);c.stroke()}
 gd.fl.forEach(f=>{f.l+=dt*.8;const x=keyX(f.n)+(f.r-.5)*Math.min(70,W*.08),h=rh*(.17+((f.i*7)%5)*.062)*grow(f.l),sw=sway(.7,f.i)*6,y=gy-h,r=Math.min(27,rh*.062)*(f.d>1?1.35:1)*grow((f.l-.35)*1.3);
  c.strokeStyle='#7f9472';c.lineWidth=1.6;c.beginPath();c.moveTo(x,gy+10);c.bezierCurveTo(x+(f.r-.5)*20,y+h*.6,x-(f.r-.5)*14,y+h*.3,x+sw,y);c.stroke();
  const ly=gy-h*.4,q=f.i%2?1:-1,lw=17*grow(f.l);c.fillStyle='#5f7558';c.beginPath();c.moveTo(x,ly);c.quadraticCurveTo(x+q*lw*.7,ly-lw*.75,x+q*lw*1.5,ly-lw*.8);c.quadraticCurveTo(x+q*lw*.9,ly-lw*.1,x,ly);c.fill();
  if(r>.5)poppy(x+sw,y,r,f)});
 hill(gy+4,4,'#1f121f',2);
 for(let i=Math.min(S.n.length-1,gd.i+9);i>=gd.i;i--){const n=S.n[i][0],y=gy-30-(S.at[i]-gd.b)*ppb,x=keyX(n);if(y<T-20)continue;const act=i===gd.i,r=act?17:13,al=clamp((y-T+20)/60,0,1);
  if(act){glow(x,y,64+sway(1.6)*6,'#f2ece1',.4);c.strokeStyle='#f2ece1';c.globalAlpha=.55;c.lineWidth=1;c.beginPath();c.moveTo(x,y+r);c.lineTo(x,H);c.stroke()}
  c.globalAlpha=al*(act?1:.82);if(S.n[i][1]>1){c.strokeStyle=act?IVORY:'#dba3aa';c.lineWidth=1.2;c.beginPath();c.arc(x,y,r+5,0,TAU);c.stroke()}
  if(act)circ(x,y,r+4,'#271a2b');circ(x,y,r,act?IVORY:'#dba3aa');txt(nm(n),x,y+1,act?18:15,'#271a2b','center',SERIF);fnum(x,y,fingerAt(gardenHands(),'r',i,n),act);c.globalAlpha=1}
}

/* pulse */
const LES=[{p:0,st:[0,4,8,12],t:'Kick on every beat'},{p:1,st:[4,12],t:'Snare on beats two and four'},{p:2,st:[2,6,10,14],t:'Hat in between the beats'}];
const cr={k:0,hits:new Set(),j:Array(12).fill(0),fb:'',fl:0};
const crSay=()=>say(cr.k>2?'That is a complete beat. Keep it for your record.':`${tr.on?'':'Press Start, then '}${tr.on?LES[cr.k].t:LES[cr.k].t.toLowerCase()}. Play the outlined pad as the line meets a ring.`);
function critHit(i){const l=LES[cr.k];if(!l||l.p!==i||!tr.on)return;
 const pos=((heard()-tr.t0)/SD%16+16)%16;let b=null,bd=99;l.st.forEach(s=>{let d=pos-s;if(d>8)d-=16;if(d<-8)d+=16;if(Math.abs(d)<Math.abs(bd)){bd=d;b=s}});const ms=bd*SD*1000;if(Math.abs(ms)<170)steady(ms/1000);
 cr.fl=1;cr.fb=Math.abs(ms)<50?'On time':ms<0?'A bit early':'A bit late';if(Math.abs(ms)>150)return;
 cr.hits.add(b);if(cr.hits.size===l.st.length){cr.k++;cr.hits=new Set();crSay();hint();ctl()}}
/* one drum head from above: fine rings that travel outward when it is played */
function head(i,x,y,r){
 const j=cr.j[i],k=1-j,on=cr.k<3?LES[cr.k].p===i:i<3,col=PC[i],n=3+i%6;
 if(j>0)glow(x,y,r*1.9,col,j*.4);
 circ(x,y,r,'#262221');ring(x,y,r,on?col:'#6d6460',on?2:1);
 for(let q=1;q<=n;q++)ring(x,y,r*(q/(n+1))+sway(.6,i+q)*.8,col,1,.28+j*.5);
 if(j>0)for(let q=0;q<3;q++)ring(x,y,r*(.25+k*1.25-q*.16),col,1.6,j*(1-q*.25));
 circ(x,y,r*(.07+j*.12),col);
 if(on&&cr.k<3)ring(x,y,r+7+sway(2)*1.5,col,1,.6);
 W>700?txt(PADS[i],x+r+12,y,14,'#cfc6ba','left'):txt(PADS[i],x,y+r+13,13,'#cfc6ba')}
function dCrit(dt){
 fall([0,'#262120'],[1,'#171413']);const rh=H-T,py=T+rh*.82;glow(W/2,T+rh*.35,W*.55,'#8a6d4a',.2);
 for(let i=0;i<12;i++)cr.j[i]=Math.max(0,cr.j[i]-dt*1.9);
 const cw=Math.min(W/4.2,230),r=Math.min(cw*.36,rh*(W>700?.105:.08));for(let i=0;i<12;i++)head(i,W/2+(i%4-1.5)*cw-(W>700?r*.8:0),T+rh*(.68-Math.floor(i/4)*.265),r);
 const L=LES[Math.min(cr.k,2)],x0=Math.max(24,W*.05),gw=(W-x0*2)/16,cy=py+(H-py)*.5,sp=((heard()-tr.t0)/SD%16+16)%16,q=Math.min(gw*.3,(H-py)*.2);
 c.strokeStyle='#6d6460';c.lineWidth=1;c.beginPath();c.moveTo(x0,cy);c.lineTo(W-x0,cy);c.stroke();
 for(let i=0;i<16;i++){const x=x0+gw*(i+.5),t=i%4?4:10;c.strokeStyle='#8b817a';c.beginPath();c.moveTo(x,cy-t);c.lineTo(x,cy+t);c.stroke();
  LES.forEach((l,k)=>{if(k<cr.k&&l.st.includes(i))circ(x,cy,q*(.85-k*.25),PC[l.p])});if(cr.k<3&&L.st.includes(i)){circ(x,cy,q,cr.hits.has(i)?PC[L.p]:'#1a1716');ring(x,cy,q,PC[L.p],1.8)}}
 if(tr.on){let x=x0+gw*(sp+.5);if(x>W-x0)x-=W-2*x0;c.strokeStyle=IVORY;c.lineWidth=1.5;c.beginPath();c.moveTo(x,py);c.lineTo(x,H);c.stroke()}
 cr.fl=Math.max(0,cr.fl-dt*.9);if(cr.fl>0&&cr.fb){c.globalAlpha=Math.min(1,cr.fl*2);txt(cr.fb,W/2,T+rh*.4,W>700?24:30,IVORY,'center',SERIF);c.globalAlpha=1}
}

/* vinyl */
/* a record: each layer is a ring, and a note sounds as it reaches the needle at the top */
function record(cx,cy,R,ls,ph,steps,label){
 for(let i=6;i>0;i--){c.fillStyle='#0a030526';c.beginPath();c.arc(cx+R*.05,cy+R*.07,R*(1+i*.018),0,TAU);c.fill()}
 circ(cx,cy,R,'#0f0c0d');for(let r=.36;r<.985;r+=.016)ring(cx,cy,R*r,'#3a3334',.7,.75);
 if(c.createConicGradient){const g=c.createConicGradient(-.9,cx,cy),L='#ffffff';[[0,'00'],[.06,'24'],[.13,'00'],[.5,'00'],[.56,'1c'],[.63,'00'],[1,'00']].forEach(([p,a])=>g.addColorStop(p,L+a));circ(cx,cy,R,g)}
 ring(cx,cy,R,'#6a5557',1);
 ls.forEach((l,i)=>{const r=R*(.91-i*.095);c.globalAlpha=l.mute?.16:.35+.65*l.v;c.strokeStyle=LC[i];c.lineCap='round';
  l.ev.forEach(e=>{const u=((e.s/steps-ph)%1+1)%1,a=-u*TAU-Math.PI/2,near=tr.on&&!l.mute?Math.max(0,(u-.95)/.05):0,len=clamp((e.d||.1)/steps*TAU,.02,1.2),rr=r+(e.drum?(e.n%3-1)*R*.018:((e.n%12)-6)*R*.0045);
   c.lineWidth=R*(.017+near*.02);c.beginPath();c.arc(cx,cy,rr,a-len,a);c.stroke();if(tr.on&&!l.mute&&u<.027/LOOP)burst(cx,cy-rr,LC[i],1)})});c.globalAlpha=1;
 const q=R*.3;circ(cx,cy,q,'#e9dfcf');ring(cx,cy,q*.93,'#8d3f48',1);ring(cx,cy,q*.34,'#c9b9a6',1);
 c.save();c.translate(cx,cy);c.rotate(ph*TAU);c.font=`600 20px "${SERIF}",Didot,serif`;txt(label,0,-q*.56,Math.min(q*.235,q*1.35/c.measureText(label).width*20),'#35141a','center',SERIF);txt(`${bpm} BPM`,0,q*.6,Math.max(9,q*.15),'#35141a');c.restore();circ(cx,cy,R*.018,'#25090f');
 const px=cx+R*1.12,py=cy-R*.74,nx=cx+2,ny=cy-R*.93;c.lineJoin='round';
 for(const[o,col,w]of[[5,'#12050899',5],[0,'#cfc6bb',4],[-1,'#fffaf0',1.2]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(px+o,py+o);c.bezierCurveTo(cx+R*.8,cy-R*1.02+o,cx+R*.4,cy-R*1.03+o,nx+14+o,ny-3+o);c.stroke()}
 c.save();c.translate(nx+4,ny);c.rotate(-.2);c.fillStyle='#e9e2d6';c.beginPath();c.roundRect(-6,-7,24,12,2);c.fill();c.fillStyle='#dcb473';c.fillRect(-6,3,3,7);c.restore();
 circ(px,py,R*.085,'#1a0b0e');ring(px,py,R*.085,'#cfc6bb',1.2);circ(px,py,R*.04,'#cfc6bb')}
function dVinyl(dt){
 fall([0,'#431a21'],[1,'#25090f']);const rh=H-T,R=Math.min(W*.4,rh*.7),cx=W/2,cy=T+rh*.09+R,ph=phase();glow(cx-R*.6,cy-R*.8,W*.5,'#b0565a',.32);
 record(cx,cy,R,layers,ph,LEN,'Piano Play');
 if(rec){c.strokeStyle=IVORY;c.lineWidth=2;c.beginPath();c.arc(cx,cy,R+12,-Math.PI/2,-Math.PI/2+(rec.on?ph:1)*TAU);c.stroke()}
}

/* sculpture */
const MIS=[['Play three keys at the same time to hear a chord.','chord'],['Turn the Tone knob right down. The sound softens and the lines grow smooth.','tone'],['Turn Space up. The form opens out, and the sound gets a bigger room.','space'],['Hit four different pads to change its colour.','pads'],['Push any fader to the top and watch its bead travel outward.','fader'],['Play one soft key, then one hard. Press low on a key, or hold Shift, for hard.','vel']];
const ce={k:0,lv:0,lk:.5,pads:new Set(),soft:false,col:'#aab6ea',sz:1,msg:''};
const ceSay=x=>say((x?x+' ':'')+(MIS[ce.k]?'Next: '+MIS[ce.k][0]:'You know every main control now. Play freely.'));
const done=k=>{if(MIS[ce.k]?.[1]===k){ce.k++;ceSay('Well done.');ctl()}};
function creKey(n,v){ce.lk=(n-36)/60;ce.sz=.9+v*.25;if(Object.keys(held).length>=3)done('chord');if(v<.65)ce.soft=true;else if(ce.soft&&v>.85)done('vel')}
function creKnob(k,v){const D={tone:'Tone filters the sound from dull to bright.',space:'Space adds reverb, like a bigger room.',echo:'Echo repeats what you play.',wobble:'Wobble bends the pitch back and forth.',attack:'Attack is how slowly a note fades in.',decay:'Decay is how long a held note rings.',release:'Release is how long a note lasts after you let go.',sub:'Sub adds a deep tone one octave below.',drive:'Drive pushes the sound until it growls.'};ceSay(D[k]);if(k==='tone'&&v<.12)done('tone');if(k==='space'&&v>.8)done('space')}
function crePad(i){ce.col=PC[i];ce.sz=1.25;ce.pads.add(i);if(ce.pads.size>=4)done('pads')}
function creFader(i,v){ceSay(i>5?`Fader ${i+1} sets the volume of ${['your pads','your keys','everything'][i-6]}.`:`Fader ${i+1} sets the volume of ${layers[i]?layers[i].name.toLowerCase():'loop layer '+(i+1)}.`);if(v>.95)done('fader')}
/* the sound as a form: Tone sets the folds, Space the opening, Echo the twist between lines, Wobble the drift */
function form(cx,cy,R,p,col,hit=0,tw=0,n=34,al=1,lw=1.1){
 const t=rm?0:time,fold=.05+p.tone*p.tone*.3,open=.72-p.space*.5,twist=(.02+p.echo*.09)*33/(n-1);c.lineWidth=lw*(1+(p.sub||0)*1.4);c.strokeStyle=col;
 for(let i=0;i<n;i++){const u=i/(n-1),j=u*33,r0=R*(open+(1-open)*u)*(1+hit*.2);c.globalAlpha=(.22+.68*u*u)*al;c.beginPath();
  for(let k=0;k<=110;k++){const a=k/110*TAU,b=a+i*twist+tw,r=r0*(1+fold*Math.sin(b*5+t*.25)*u+fold*.5*Math.sin(b*3-t*.35+j*.05)+(p.drive||0)*.035*Math.sin(a*37)+(.015+p.wobble*.12)*Math.sin(a*8+t*2.4+j*.35)+hit*.09*Math.sin(a*12-t*5+j*.2));c.lineTo(cx+Math.cos(a)*r*1.12,cy+Math.sin(a)*r*.86)}c.stroke()}
 c.globalAlpha=1}
function dCre(dt){
 fall([0,'#1c2340'],[1,'#0f1222']);const rh=H-T,cx=W/2,cy=T+rh*.49;let lvl=0;if(an){an.getByteTimeDomainData(anD);for(const v of anD)lvl=Math.max(lvl,Math.abs(v-128)/128)}ce.lv=ease(ce.lv,lvl,dt,7);ce.sz=ease(ce.sz,1,dt,2.5);
 const hit=ce.lv*.6+(ce.sz-1),R=Math.min(rh*.36,W*.27);ce.tw=ease(ce.tw||0,(ce.lk-.5)*2.4,dt,2);glow(cx,cy,R*2.4,ce.col,.2+hit*.35);
 form(cx,cy,R,P,ce.col,hit,ce.tw);
 for(let i=0;i<9;i++){const v=layers[i]?.v??FV[i],a=(i<5?Math.PI+(i-2)*.26:(6.5-i)*.26),x1=cx+Math.cos(a)*R*1.65,y1=cy+Math.sin(a)*R*1.25,L=Math.min(R*.9,W/2-Math.abs(x1-cx)-16),dx=Math.sign(Math.cos(a))*Math.max(20,L);c.strokeStyle='#5b6594';c.lineWidth=1;c.beginPath();c.moveTo(x1,y1);c.lineTo(x1+dx,y1);c.stroke();circ(x1+dx*v,y1,5,LC[i]||'#c9b9a6')}
 MIS.forEach((m,i)=>{const x=W/2+(i-2.5)*22;i<ce.k?circ(x,H-16,3.5,IVORY):ring(x,H-16,3.5,'#8c97c8',1)})}

/* ableton */
const trk=[{n:'Drums',c:'#dcb473',clips:[{n:'Basic beat',ev:beat()},{n:'Half time',ev:two([D(0,0),D(8,1),D(4,2),D(12,2)])}]},{n:'Bass',c:'#93bcc0',clips:[{n:'Low line',ev:bassL()}]},{n:'Keys',c:'#d1919c',clips:[]},{n:'Chords',c:'#aebf93',clips:[{n:'Warm pad',ev:chordL()}]}];
trk.forEach(k=>{k.play=-1;k.q=null;k.arm=false});
const LS=[['Arm the Keys track so Live listens to your keyboard.','arm2'],['Now play at least five notes. Nothing is being recorded yet, and that is fine.','notes'],['Press Capture. Live turns what you just played into a clip.','cap'],['Launch your new clip. It waits for the next bar, so it always lands in time.','c2-0'],['Launch scene 1, the whole row, and play your melody over it.','s0'],['That is a loop you built the Ableton way. Launch other clips and mix them up.','']];
const lv={k:0,n:0};const lSay=()=>say(cfg.real?'Follow these steps in Ableton Live, next to this window. Tick each one as you go.':LS[lv.k][0]);
const adv=id=>{if(LS[lv.k][1]===id){lv.k++;lSay();live()}};
/* checklist for working in the real program */
const RL=[['Turn on Studio sound here','Open Set up and follow the one-time steps, then press Send a test note.'],['Let Live hear the app','In Live, open Settings, then Link, Tempo & MIDI. Turn on Track for the IAC Driver input. Turn on Sync too if Live should follow this app\'s tempo.'],['Load an instrument','Drag Analog Lab from Plug-Ins in the browser onto a MIDI track.'],['Arm the track and play five notes','Set MIDI From to the IAC Driver, then press the arm button on the track. This step ticks itself.'],['Capture what you played','Press Capture MIDI, next to the record button. A clip appears in the track.'],['Launch the clip','Press the triangle on the clip. It starts on the next bar.'],['Bring in your record','On Loop Vinyl press Export MIDI, then drag the file into Live.']];
let rn=0;
function realLive(){const n=RL.findIndex((_,i)=>!cfg.done[i]);$('#live').innerHTML='<div class="list">'+RL.map(([t,d],i)=>`<label class="${i===n?'cur':''}"><input type="checkbox" id="rl-${i}" ${cfg.done[i]?'checked':''}><span><b>${t}</b>${i===n?`<br>${d}`:''}</span></label>`).join('')+'</div>'}
$('#live').onchange=e=>{const m=/^rl-(\d)$/.exec(e.target.id);if(m){cfg.done[m[1]]=e.target.checked;saveCfg();realLive();$('#'+e.target.id).focus({preventScroll:true})}};
function live(){
 if(cfg.real)return realLive();
 const w=LS[lv.k][1],want=i=>i===w?' want':'';let h=`<div class="bar"><button id="l-play" aria-pressed="${tr.on}">${tr.on?'Stop':'Play'}</button><button data-a="cap" class="${want('cap')}">Capture</button><span>${bpm} BPM</span></div><div class="grid">`;
 h+=trk.map(k=>`<div class="hd" style="--c:${k.c}">${k.n}</div>`).join('')+'<div class="hd" style="--c:#b9b4aa">Scene</div>';
 for(let r=0;r<3;r++){h+=trk.map((k,i)=>k.clips[r]?`<button class="clip${k.play===r?' play':''}${k.q===r?' queue':''}${want(`c${i}-${r}`)}" style="--c:${k.c}" data-a="c${i}-${r}">${k.play===r?'■':'▶'} ${k.clips[r].n}</button>`:'<div class="empty"></div>').join('')+`<button class="sc${want('s'+r)}" data-a="s${r}" aria-label="Launch scene ${r+1}">▶ ${r+1}</button>`}
 h+=trk.map((k,i)=>`<button class="arm${k.arm?' on':''}${want('arm'+i)}" data-a="arm${i}" aria-pressed="${k.arm}">${k.arm?'Armed':'Arm'}</button>`).join('')+'<div class="empty"></div></div>';
 const f=document.activeElement?.dataset?.a;$('#live').innerHTML=h;if(f)$(`#live [data-a="${f}"]`)?.focus({preventScroll:true})}
function act(a){audio();
 if(a==='cap'){const k=trk[2],L=hist[hist.length-1];if(!k.arm)return toast('Arm the Keys track first.');if(!L||lv.n<1)return toast('Play some notes first.');const A=L.t-LOOP+SD/2,f=hist.find(h=>h.t>=A),ev=collect(A,L.t+.01,tr.on?tr.t0:f.t).filter(e=>!e.drum);if(!ev.length)return toast('Play some keys first.');k.clips[Math.min(2,k.clips.length)]={n:'My loop '+Math.min(3,k.clips.length+1),ev};lv.n=0}
 else if(a.startsWith('arm')){const i=+a[3],s=!trk[i].arm;trk.forEach(k=>k.arm=false);trk[i].arm=s}
 else if(a[0]==='c'){const[i,r]=a.slice(1).split('-').map(Number),k=trk[i];k.q=k.play===r?-1:r;go(true)}
 else if(a[0]==='s'){const r=+a[1];trk.forEach(k=>k.q=k.clips[r]?r:-1);go(true)}
 live();adv(a)}
function liveKey(){if(cfg.real){if(!cfg.done[3]&&cfg.done[2]&&++rn>=5){cfg.done[3]=true;saveCfg();realLive()}return}lv.n++;if(lv.n>=5)adv('notes')}
$('#live').onclick=e=>{const b=e.target.closest('button');if(!b)return;stopDemo();if(b.id==='l-play'){const on=!tr.on;go(on);if(!on)trk.forEach(k=>{k.play=-1;k.q=null});live()}else act(b.dataset.a)};
function dLive(dt){
 fall([0,'#283035'],[1,'#171b1e']);const rh=H-T;trk.forEach((k,i)=>{const cl=k.play>=0&&k.clips[k.play];k.a=ease(k.a||0,cl?1:.15,dt,3);const ph=phase()*32,near=cl?Math.max(0,...cl.ev.map(e=>1-((ph-e.s+32)%32)/4)):0;k.h=Math.max(near,(k.h||0)*.95);
  c.strokeStyle=k.c;c.lineWidth=1.1;for(let j=0;j<7;j++){c.globalAlpha=(.75-j*.09)*(.3+.7*k.a);c.beginPath();for(let x=0;x<=W+14;x+=14)c.lineTo(x,H-rh*(.045+i*.055)-j*3+Math.sin(x*.006*(1+i*.25)+(rm?0:time*(.5+i*.15))+j*.12)*(8+k.h*26)*k.a);c.stroke()}});c.globalAlpha=1}
