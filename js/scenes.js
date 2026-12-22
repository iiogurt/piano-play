"use strict";
/* scene helpers */
const cv=$('#cv'),c=cv.getContext('2d');
const circ=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const ell=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);c.fill()};
const txt=(s,x,y,z,f,al='center',ff='Figtree')=>{c.font=`700 ${z}px "${ff}",sans-serif`;c.fillStyle=f;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)};
const ease=(a,b,dt,k=8)=>b+(a-b)*Math.exp(-k*dt);
const sway=(f,p=0)=>rm?0:Math.sin(time*f+p);
const back=p=>{p=clamp(p,0,1)-1;return p*p*(2.7*p+1.7)+1};

/* koi */
const LV=[{t:'Five notes',tr:[60,62,64,65,67],ba:[]},{t:'Treble clef',tr:[60,62,64,65,67,69,71,72,74,76,77],ba:[]},{t:'Bass clef',tr:[],ba:[43,45,47,48,50,52,53,55,57,59,60]},{t:'Both clefs',tr:[60,62,64,65,67,69,71,72,74,76,77],ba:[43,45,47,48,50,52,53,55,57,59]}];
if(!LV[cfg.koi])cfg.koi=0;
const koi={q:[],gone:[],rip:[],streak:0,miss:0,names:false,sh:0,t:performance.now()};
/* notes you miss or find slowly come up more often */
const need=(n,k)=>{const s=cfg.stat[k+n];return s?1+4*s.m/(s.r+s.m)+clamp(s.ms/2500,0,2):2};
function addK(){
 const l=LV[cfg.koi],pool=[...l.tr.map(n=>[n,'t']),...l.ba.map(n=>[n,'b'])].filter(([n])=>n!==koi.q[koi.q.length-1]?.n),w=pool.map(([n,k])=>need(n,k));
 let x=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<w.length-1&&(x-=w[i])>0)i++;
 koi.q.push({n:pool[i][0],k:pool[i][1],x:null,p:Math.random()*6,s:Math.floor(Math.random()*3)})}
function koiFill(){koi.q=[];koi.miss=0;koi.streak=0;koi.t=performance.now();while(koi.q.length<6)addK()}
koiFill();
const dia=n=>Math.floor(n/12)*7+[0,0,1,1,2,3,3,4,4,5,5,6][n%12];
const weak=()=>Object.entries(cfg.stat).filter(([,s])=>s.m>1&&s.m/(s.r+s.m)>.25).sort((a,b)=>b[1].m-a[1].m).slice(0,3).map(([k])=>nm(+k.slice(1))+(Math.floor(k.slice(1)/12)-1));
const koiSay=()=>{const w=weak();say('Each koi swims on a line or in a space. Play its note and it leaps.'+(w.length?` Worth practising: ${w.join(', ')}.`:''))};
function koiHit(n){const f=koi.q[0],s=cfg.stat[f.k+f.n]??={r:0,m:0,ms:1500};
 if(n===f.n){if(!demo){s.r++;s.ms=s.ms*.7+Math.min(8000,performance.now()-koi.t)*.3;koi.streak++;cfg.best=Math.max(cfg.best,koi.streak);saveCfg()}
  koi.t=performance.now();koi.q.shift();koi.gone.push({...f,l:0});koi.rip.push({x:f.x,y:f.y,l:0});burst(f.x,f.y,'#dffaf4',16,330);addK();koi.miss=0;say(demo?`${nm(n)}.`:`${nm(n)}. ${koi.streak} in a row, best ${cfg.best}.`)}
 else{s.m++;saveCfg();koi.miss++;koi.streak=0;koi.sh=1;say(koi.miss>1?`This koi is ${nm(f.n)}${Math.floor(f.n/12)-1}. The key is lit for you.`:nm(n)===nm(f.n)?`Right letter, wrong octave. Try it ${n<f.n?'higher':'lower'}.`:`You played ${nm(n)}. Look at the koi's line and try again.`)}hint()}
function fish(x,y,s,f,wag){
 const b=['#ff6a3d','#fff6ea','#ffb12e'][f.s],p=['#fff6ea','#ff5a2b','#fff6ea'][f.s];
 c.save();c.translate(x,y);
 c.fillStyle=b;c.beginPath();c.moveTo(s*.7,0);c.quadraticCurveTo(s*1.3,wag*s*.3,s*2,-s*.55+wag*s*.6);c.quadraticCurveTo(s*1.65,wag*s*.45,s*2,s*.55+wag*s*.6);c.quadraticCurveTo(s*1.3,wag*s*.3,s*.7,0);c.fill();
 ell(-s*.1,-s*.5,s*.16,s*.38,b,-.8+wag*.3);ell(-s*.1,s*.5,s*.16,s*.38,b,.8+wag*.3);
 c.beginPath();c.ellipse(0,0,s,s*.5,0,0,TAU);c.fillStyle=b;c.fill();c.save();c.clip();
 ell(s*.25,-s*.2,s*.42,s*.35,p,.3);ell(-s*.55,s*.1,s*.22,s*.3,p);c.restore();
 circ(-s*.72,-s*.17,s*.09,DARK);circ(-s*.72,s*.17,s*.09,DARK);c.restore()}
function lily(x,y,r,a){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#074e56';c.beginPath();c.arc(8,14,r,.3,TAU-.3);c.lineTo(8,14);c.fill();c.fillStyle='#2f9c74';c.beginPath();c.arc(0,0,r,.3,TAU-.3);c.lineTo(0,0);c.fill();c.strokeStyle='#58b98d';c.lineWidth=2;for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(i*1.05)*r*.8,Math.sin(i*1.05)*r*.8);c.stroke()}c.restore()}
function dKoi(dt){
 c.fillStyle='#0b6871';c.fillRect(0,0,W,H);
 for(let i=0;i<7;i++)ell(W*(i*.19-.05)+sway(.2,i)*40,H*(.3+(i*37%60)/100),W*.17,H*.09,i%2?'#0d727b':'#0a6069',.2);
 const rh=H-T,l=LV[cfg.koi],both=l.tr.length&&l.ba.length,sp=clamp(rh*(both?.056:.095),9,34),mid=both?{t:T+rh*.27,b:T+rh*.7}:{t:T+rh*.5,b:T+rh*.5};
 const yOf=f=>mid[f.k]-(dia(f.n)-dia(f.k==='t'?71:50))*sp/2,x0=(W>500?28:10)+sp*4.9;
 lily(W*.93,H*.93,Math.min(120,rh*.26),.5+sway(.4)*.05);lily(W*.8,H*1.03,60,2);lily(W*.02,H*.98,Math.min(95,rh*.22),4+sway(.3)*.05);
 for(const k of['t','b']){if(!(k==='t'?l.tr:l.ba).length)continue;const bot=mid[k]+sp*2;
  c.strokeStyle='#c8f2e9';c.lineWidth=2.5;for(let i=0;i<5;i++){c.beginPath();for(let x=0;x<=W+20;x+=16){const y=bot-i*sp+sway(1.6,x*.012+i*.5)*1.8;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
  c.font=`${sp*4.4}px "Noto Music",serif`;c.fillStyle='#fff';c.textAlign='left';c.textBaseline='alphabetic';c.fillText(k==='t'?'𝄞':'𝄢',W>500?28:10,bot-sp*(k==='t'?.9:-.1))}
 koi.sh=Math.max(0,koi.sh-dt*3);
 circ(x0,yOf(koi.q[0]),sp*1.55+sway(3)*3,'#ffffff30');
 koi.q.forEach((f,i)=>{const tx=x0+i*Math.max(sp*4.2,W*.13);f.x=f.x==null?tx+(rm?0:W*.5):ease(f.x,tx,dt,3);f.y=yOf(f);
  const x=f.x+(i?0:Math.sin(koi.sh*22)*koi.sh*10),wag=sway(5,f.p),s=sp*.98;
  ell(x+sp*.4,f.y+sp*.75,s*1.1,s*.4,'#06464d66');
  if(f.n===60){c.lineWidth=2.5;c.strokeStyle='#c8f2e9';c.beginPath();c.moveTo(x-sp*1.5,f.y);c.lineTo(x+sp*1.5,f.y);c.stroke()}
  const up=dia(f.n)<dia(f.k==='t'?71:50),sx=x+(up?s*.86:-s*.86);c.strokeStyle='#fff';c.lineWidth=3.5;c.lineCap='round';c.beginPath();c.moveTo(sx,f.y);c.lineTo(sx,f.y+(up?-1:1)*sp*3.1);c.stroke();
  fish(x,f.y,s,f,wag);if(koi.names||(i===0&&koi.miss>1))txt(nm(f.n),x,f.y+(up?sp*1.35:-sp*1.35),18,'#fff')});
 koi.gone=koi.gone.filter(f=>(f.l+=dt*1.25)<1);koi.gone.forEach(f=>{const p=f.l;c.save();c.globalAlpha=1-Math.max(0,p-.75)*4;c.translate(f.x-p*sp*5,f.y-Math.sin(p*Math.PI)*rh*.4);c.rotate(.9-p*2.2);fish(0,0,sp*1.25,f,Math.sin(p*30));c.restore()});
 koi.rip=koi.rip.filter(r=>(r.l+=dt*.8)<1);koi.rip.forEach(r=>{for(let i=0;i<3;i++){const p=r.l-i*.13;if(p>0){c.strokeStyle=`rgba(223,250,244,${1-p})`;c.lineWidth=3;c.beginPath();c.ellipse(r.x,r.y,p*170,p*62,0,0,TAU);c.stroke()}}});
}

/* garden */
const sq=(a,d)=>a.map((n,i)=>[n,d[i]||1]);
const SONGS=[{t:'Ode to Joy',n:sq([64,64,65,67,67,65,64,62,60,60,62,64,64,62,62,64,64,65,67,67,65,64,62,60,60,62,64,62,60,60],{12:1.5,13:.5,14:2,27:1.5,28:.5,29:2})},{t:'Twinkle, Twinkle',n:sq([60,60,67,67,69,69,67,65,65,64,64,62,62,60],{6:2,13:2})},
{t:'Mary Had a Little Lamb',n:sq([64,62,60,62,64,64,64,62,62,62,64,67,67,64,62,60,62,64,64,64,64,62,62,64,62,60],{6:2,9:2,12:2,25:4})},
{t:'Jingle Bells',n:sq([64,64,64,64,64,64,64,67,60,62,64,65,65,65,65,65,64,64,64,64,67,67,65,62,60],{2:2,5:2,8:1.5,9:.5,10:4,13:1.5,14:.5,18:.5,19:.5,24:4})},
{t:'Frère Jacques',n:sq([60,62,64,60,60,62,64,60,64,65,67,64,65,67,67,69,67,65,64,60,67,69,67,65,64,60,60,55,60,60,55,60],{10:2,13:2,14:.5,15:.5,16:.5,17:.5,20:.5,21:.5,22:.5,23:.5,28:2,31:2})}];
SONGS.forEach(s=>{let b=0;s.at=s.n.map(([,d])=>{const x=b;b+=d;return x})});
const gd={s:0,i:0,b:0,fl:[]};const FC=['#e8315f','#ffffff','#ff8a1f','#8b3fc4','#ffd83d'];
const gSay=()=>say(`${SONGS[gd.s].t}${cfg.songs[SONGS[gd.s].t]?`, grown ${cfg.songs[SONGS[gd.s].t]} ${cfg.songs[SONGS[gd.s].t]===1?'time':'times'}`:''}. Seeds wait above their key. Play the right one and it blooms.`);
function gardenHit(n){const S=SONGS[gd.s];if(gd.i>=S.n.length){gd.i=0;gd.b=0;gd.fl=[]}
 if(n===S.n[gd.i][0]){gd.fl.push({n,i:gd.i,l:0,r:Math.random(),d:S.n[gd.i][1]});gd.i++;burst(keyX(n),H*.88,'#fff3b8',12);
  if(gd.i===S.n.length){if(!demo){cfg.songs[S.t]=(cfg.songs[S.t]||0)+1;saveCfg()}say('The whole song is in bloom. Play any key to grow it again, or catch your last two bars.');for(let i=0;i<9;i++)burst(W*i/8,H*.5,FC[i%5],8,380)}else if(gd.i===1)gSay()}
 else say(`That was ${nm(n)}. The next seed is above ${nm(S.n[gd.i][0])}.`);hint()}
function hill(y,a,f,p){c.fillStyle=f;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y+Math.sin(x/W*4+p)*a);c.lineTo(W+20,H);c.fill()}
function dGarden(dt){
 const rh=H-T,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffc9c4');g.addColorStop(1,'#ffe3b0');c.fillStyle=g;c.fillRect(0,0,W,H);
 const sr=Math.min(W,rh*1.6)*.27,sx=W*.76,sy=T+rh*.42;circ(sx,sy,sr*1.35+sway(.8)*6,'#ffd7a8');circ(sx,sy,sr,'#ff8f5c');
 for(let i=0;i<3;i++){const x=((i*.4+(rm?0:time*.008))%1.3-.15)*W,y=T+rh*(.12+i*.13);c.fillStyle='#fff4ec';c.beginPath();c.roundRect(x,y,W*.15,18,9);c.roundRect(x+W*.03,y-14,W*.08,22,11);c.fill()}
 hill(H-rh*.33,rh*.05,'#f39aa6',1);hill(H-rh*.2,rh*.04,'#cf5f86',3.4);
 const S=SONGS[gd.s],gy=H-rh*.12,ppb=rh*.2;gd.b=ease(gd.b,S.at[gd.i]??S.at[S.at.length-1]+3,dt,7);
 gd.fl.forEach(f=>{f.l+=dt*1.7;const x=keyX(f.n)+(f.r-.5)*Math.min(64,W*.07),h=rh*(.14+((f.i*7)%5)*.055)*back(f.l),sw=sway(1.2,f.i)*7,y=gy-h,r=Math.min(24,rh*.05)*(f.d>1?1.45:1)*back(f.l*1.4-.5);
  c.strokeStyle='#23694b';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,gy+10);c.quadraticCurveTo(x,y+h*.5,x+sw,y);c.stroke();ell(x+9,gy-h*.35,11*back(f.l),5,'#2f8a5e',-.6);
  if(r>0){const k=5+f.i%3;for(let j=0;j<k;j++){const a=j/k*TAU+f.r*6+sway(.5)*.1;ell(x+sw+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,r*.62,r*.4,FC[f.i%5],a)}circ(x+sw,y,r*.4,FC[f.i%5]==='#ffd83d'?'#e8315f':'#ffd83d')}});
 hill(gy+6,5,'#74214f',2);
 for(let i=Math.min(S.n.length-1,gd.i+9);i>=gd.i;i--){const n=S.n[i][0],y=gy-34-(S.at[i]-gd.b)*ppb,x=keyX(n);if(y<T-20)continue;const act=i===gd.i,r=act?19+sway(5)*2:15;
  c.globalAlpha=clamp((y-T+20)/60,0,1);
  if(act){c.setLineDash([3,8]);c.strokeStyle='#4a1030';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y+r);c.lineTo(x,H);c.stroke();c.setLineDash([])}
  c.strokeStyle='#4a1030';c.lineWidth=2;for(let k=-2;k<3;k++){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+k*7+sway(2,i)*3,y-r-15);c.stroke();circ(x+k*7+sway(2,i)*3,y-r-16,2.6,'#fff')}
  ell(x,y,r*.95,r*(S.n[i][1]>1?1.4:1.1),act?'#4a1030':'#8a3560');txt(nm(n),x,y+1,16,'#fff');c.globalAlpha=1}
}

/* critters */
const LES=[{p:0,st:[0,4,8,12],t:'Kick on every beat'},{p:1,st:[4,12],t:'Snare on beats two and four'},{p:2,st:[2,6,10,14],t:'Hat in between the beats'}];
const cr={k:0,hits:new Set(),j:Array(12).fill(0),fb:'',fl:0};
const crSay=()=>say(cr.k>2?'That is a full beat, and you built it. Keep it for your record.':`${tr.on?'':'Press Start, then '}${tr.on?LES[cr.k].t:LES[cr.k].t.toLowerCase()}. Hit the outlined pad when the ball lands on a ring.`);
function critHit(i){const l=LES[cr.k];if(!l||l.p!==i||!tr.on)return;
 const pos=((heard()-tr.t0)/SD%16+16)%16;let b=null,bd=99;l.st.forEach(s=>{let d=pos-s;if(d>8)d-=16;if(d<-8)d+=16;if(Math.abs(d)<Math.abs(bd)){bd=d;b=s}});const ms=bd*SD*1000;
 cr.fl=1;cr.fb=Math.abs(ms)<50?'On time':ms<0?'A bit early':'A bit late';if(Math.abs(ms)>150)return;
 cr.hits.add(b);if(cr.hits.size===l.st.length){cr.k++;cr.hits=new Set();burst(W/2,H*.7,'#fff',30,460);crSay();hint();ctl()}}
function critter(i,x,y,s){
 const j=cr.j[i],on=cr.k<3?LES[cr.k].p===i:i<3,bob=tr.on&&!rm?Math.abs(Math.sin(phase()*TAU*4))*5:sway(1.5,i)*2,sx=1+j*.2,sy=1-j*.24+(j>.3?0:0),col=PC[i];
 ell(x,y+s*.03,s*.46,s*.08,'#e0a800');c.save();c.translate(x,y-bob-j*s*.12);c.scale(sx,sy);
 c.fillStyle=col;c.beginPath();const k=i%6;
 if(k===0)c.ellipse(0,-s*.38,s*.42,s*.38,0,0,TAU);
 else if(k===1)c.roundRect(-s*.36,-s*.76,s*.72,s*.76,s*.16);
 else if(k===2){c.moveTo(-s*.4,0);c.quadraticCurveTo(-s*.2,-s*.95,0,-s*.95);c.quadraticCurveTo(s*.2,-s*.95,s*.4,0)}
 else if(k===3){for(let a=0;a<=TAU+.01;a+=.1){const r=s*(.37+.05*Math.cos(a*8));c.lineTo(Math.cos(a)*r,-s*.4+Math.sin(a)*r)}}
 else if(k===4){c.moveTo(-s*.4,0);c.lineTo(-s*.4,-s*.4);c.arc(0,-s*.42,s*.4,Math.PI,0);c.lineTo(s*.4,0)}
 else{c.moveTo(-s*.42,0);c.lineTo(-s*.3,-s*.85);c.lineTo(0,-s*.62);c.lineTo(s*.3,-s*.85);c.lineTo(s*.42,0)}
 c.fill();if(i===0||i===7){c.strokeStyle=DARK;c.lineWidth=3;for(const q of[-1,1]){c.beginPath();c.moveTo(q*s*.14,-s*.72);c.lineTo(q*s*.22,-s*.92);c.stroke();circ(q*s*.22,-s*.94,s*.05,DARK)}}
 const one=k===3||k===2,ey=-s*.47;if(one){circ(0,ey,s*.16,'#fff');circ(sway(.7,i)*s*.05,ey,s*.08,DARK)}else for(const q of[-1,1]){circ(q*s*.15,ey,s*.105,'#fff');circ(q*s*.15+sway(.7,i)*s*.035,ey,s*.055,DARK)}
 c.fillStyle=DARK;c.beginPath();c.ellipse(0,-s*.2,s*(.13+j*.05),s*(.035+j*.15),0,0,TAU);c.fill();if(j>.3)ell(0,-s*.13,s*.08,s*.05,'#ff5a7a');c.restore();
 if(s>74)txt(PADS[i],x,y+s*.03+16,14,DARK);
 if(on&&cr.k<3){c.fillStyle=DARK;c.beginPath();const ay=y-s*1.12+sway(6)*4;c.moveTo(x-10,ay-12);c.lineTo(x+10,ay-12);c.lineTo(x,ay+2);c.fill()}}
function dCrit(dt){
 c.fillStyle='#ffcb1f';c.fillRect(0,0,W,H);const rh=H-T,py=T+rh*.8;
 c.save();c.translate(W/2,T+rh*.4);c.rotate(rm?0:time*.04);c.fillStyle='#ffd84f';for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,W+H,i/14*TAU,(i+.5)/14*TAU);c.fill()}c.restore();
 for(let i=0;i<12;i++)cr.j[i]=Math.max(0,cr.j[i]-dt*4);
 const cw=Math.min(W/6.3,190),s=Math.min(cw*.92,rh*.25);for(let i=0;i<12;i++)critter(i,W/2+(i%6-2.5)*cw,T+rh*(i<6?.33:.67)-4,s);
 c.fillStyle=DARK;c.fillRect(0,py-2,W,H);const L=LES[Math.min(cr.k,2)],x0=Math.max(24,W*.05),gw=(W-x0*2)/16,cy=py+(H-py)*.6,sp=((heard()-tr.t0)/SD%16+16)%16,r=Math.min(gw*.36,(H-py)*.2);
 for(let i=0;i<16;i++){const x=x0+gw*(i+.5);LES.forEach((l,k)=>{if(k<cr.k&&l.st.includes(i))circ(x,cy,r*(1-k*.2),PC[l.p])});circ(x,cy,3,'#8b7f92');if(cr.k<3&&L.st.includes(i)){c.strokeStyle=PC[L.p];c.lineWidth=4;c.beginPath();c.arc(x,cy,r,0,TAU);c.stroke();if(cr.hits.has(i))circ(x,cy,r*.75,PC[L.p])}}
 if(tr.on){const f=sp%4/4,x=x0+gw*(sp+.5);circ(x>W-x0?x-(W-2*x0):x,cy-r-Math.sin(f*Math.PI)*(H-py)*.34,Math.max(6,r*.45),'#fff')}
 cr.fl=Math.max(0,cr.fl-dt*1.1);if(cr.fl>0&&cr.fb){c.globalAlpha=Math.min(1,cr.fl*2);c.font='700 20px Figtree';const w=c.measureText(cr.fb).width+36;c.fillStyle='#fff';c.beginPath();c.roundRect(W/2-w/2,py-46-(1-cr.fl)*20,w,38,19);c.fill();txt(cr.fb,W/2,py-26-(1-cr.fl)*20,20,DARK);c.globalAlpha=1}
}

/* vinyl */
let spin=0;
function dVinyl(dt){
 c.fillStyle='#f4553a';c.fillRect(0,0,W,H);const rh=H-T,R=Math.min(W*.44,rh*.46),cx=W/2,cy=T+rh*.5,ph=phase();
 for(let i=5;i>0;i--)circ(cx,cy,R*(1.15+i*.32)+(tr.on&&!rm?Math.sin(ph*TAU*8)*5:0),i%2?'#f7674a':'#f4553a');
 circ(cx+14,cy+18,R,'#c93b24');circ(cx,cy,R,'#1c1420');c.strokeStyle='#372b3d';c.lineWidth=1;for(let r=.36;r<.98;r+=.03){c.beginPath();c.arc(cx,cy,R*r,0,TAU);c.stroke()}
 c.fillStyle='#ffffff12';for(const a of[-.7,Math.PI-.7]){c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a,a+.5);c.fill()}
 layers.forEach((l,i)=>{const r=R*(.91-i*.095);c.globalAlpha=l.mute?.2:.35+.65*l.v;c.strokeStyle=LC[i];c.lineCap='round';
  l.ev.forEach(e=>{const u=((e.s/32-ph)%1+1)%1,a=-u*TAU-Math.PI/2,hit=tr.on&&!l.mute&&u>.965;const len=clamp(e.d/32*TAU,.035,1.2);c.lineWidth=R*(hit?.085:.042);const rr=r+(e.drum?(e.n%3-1)*R*.018:((e.n%12)-6)*R*.0045);c.beginPath();c.arc(cx,cy,rr,a-len,a);c.stroke();
   if(tr.on&&!l.mute&&u<dt/LOOP*1.6)burst(cx,cy-rr,LC[i],3,190)})});c.globalAlpha=1;
 if(rec){c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.arc(cx,cy,R+12,-Math.PI/2,-Math.PI/2+(rec.on?ph:1)*TAU);c.stroke();if(!rec.on)txt('Get ready',cx,cy+R*.26+22,16,'#fff')}
 circ(cx,cy,R*.29,'#ffd23e');c.save();c.translate(cx,cy);c.rotate(ph*TAU);const q=R*.29;for(const e of[-1,1])ell(e*q*.33,-q*.3,q*.09,q*.15,DARK);c.strokeStyle=DARK;c.lineWidth=q*.09;c.lineCap='round';c.beginPath();c.arc(0,q*.08,q*.42,.35,Math.PI-.35);c.stroke();c.restore();circ(cx,cy,R*.025,'#f4553a');
 const px=cx+R*1.02,py=cy-R*.72,nx=cx+3,ny=cy-R*.66;c.strokeStyle='#fff';c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(px,py);c.lineTo(cx+R*.42,cy-R*.8);c.lineTo(nx,ny);c.stroke();circ(px,py,R*.085,'#fff');circ(px,py,R*.04,DARK);c.save();c.translate(nx,ny);c.rotate(.35);c.fillStyle='#fff';c.fillRect(-9,-13,18,28);c.restore()}

/* creature */
const MIS=[['Play three keys at the same time to make it sing.','chord'],['Turn the Tone knob right down. The sound goes dull and it goes smooth.','tone'],['Turn Space up. It grows halos, and the sound gets a bigger room.','space'],['Hit four different pads to change its colour.','pads'],['Push any fader to the top to stretch an antenna.','fader'],['Play one soft key, then one hard. Press low on a key, or hold Shift, for hard.','vel']];
const ce={k:0,lv:0,lk:.5,pads:new Set(),soft:false,col:'#ffa3cf',sz:1,msg:''};
const ceSay=x=>say((x?x+' ':'')+(MIS[ce.k]?'Next: '+MIS[ce.k][0]:'You have met every main control. Now play with it freely.'));
const done=k=>{if(MIS[ce.k]?.[1]===k){ce.k++;burst(W/2,H*.6,'#fff',30,480);ceSay('Got it.');ctl()}};
function creKey(n,v){ce.lk=(n-36)/60;ce.sz=.9+v*.25;if(Object.keys(held).length>=3)done('chord');if(v<.65)ce.soft=true;else if(ce.soft&&v>.85)done('vel')}
function creKnob(k,v){const D={tone:'Tone filters the sound from dull to bright.',space:'Space adds reverb, like a bigger room.',echo:'Echo repeats what you play.',wobble:'Wobble bends the pitch back and forth.'};ceSay(D[k]);if(k==='tone'&&v<.12)done('tone');if(k==='space'&&v>.8)done('space')}
function crePad(i){ce.col=PC[i];ce.sz=1.25;ce.pads.add(i);if(ce.pads.size>=4)done('pads')}
function creFader(i,v){ceSay(`Fader ${i+1} sets the volume of ${layers[i]?layers[i].name.toLowerCase():'loop layer '+(i+1)}.`);if(v>.95)done('fader')}
function dCre(dt){
 c.fillStyle='#2a45e0';c.fillRect(0,0,W,H);const rh=H-T,cx=W/2,cy=T+rh*.6;let lv=0;if(an){an.getByteTimeDomainData(anD);for(const v of anD)lv=Math.max(lv,Math.abs(v-128)/128)}ce.lv=ease(ce.lv,lv,dt,14);ce.sz=ease(ce.sz,1,dt,5);
 for(let i=0;i<9;i++)circ(W*((i*.37+.1)%1),T+rh*((i*.29+.1)%1)+sway(.5,i)*12,18+i%4*22,i%2?'#3852ea':'#223bcb');
 ell(cx,H-rh*.03,rh*.5,rh*.05,'#1a30ab');
 const R=Math.min(rh*.25,W*.21)*ce.sz*(1+ce.lv*.25),N=120,sp=P.tone*P.tone*.42;
 const path=(k,ox=0,ph=0)=>{c.beginPath();for(let i=0;i<=N;i++){const a=i/N*TAU,sk=Math.pow(Math.abs(Math.sin(a*7+sway(.4)*.2)),2.2)*sp*(1+ce.lv),r=R*k*(1+sk+Math.sin(a*3+(rm?0:time*2)+ph)*(.03+P.wobble*.2)+Math.sin(a*5-(rm?0:time*3))*ce.lv*.12);c.lineTo(cx+ox+Math.cos(a)*r,cy+Math.sin(a)*r*.92)}c.closePath()};
 const hn=Math.round(P.space*6);for(let i=hn;i>0;i--){path(1+i*.17+sway(1.5,i)*.02);c.strokeStyle=ce.col;c.globalAlpha=.65-i*.08;c.lineWidth=3;c.stroke()}
 for(let i=Math.round(P.echo*4);i>0;i--)for(const q of[-1,1]){c.globalAlpha=.4-i*.07;path(1-i*.1,q*i*R*.5,i);c.fillStyle=ce.col;c.fill()}c.globalAlpha=1;
 for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.27,l=R*(1+(layers[i]?.v??FV[i])*.75),x=cx+Math.cos(a)*l+sway(2,i)*6,y=cy+Math.sin(a)*l;c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(cx+Math.cos(a)*R*.7,cy+Math.sin(a)*R*.7);c.quadraticCurveTo(cx+Math.cos(a)*l*.9,cy+Math.sin(a)*l*.7,x,y);c.stroke();circ(x,y,9,LC[i])}
 path(1);c.fillStyle=ce.col;c.fill();
 const lx=clamp(ce.lk-.5,-.6,.6)*R*.18;for(const q of[-1,1]){circ(cx+q*R*.32,cy-R*.14,R*.21,'#fff');circ(cx+q*R*.32+lx,cy-R*.1,R*.11,DARK);circ(cx+q*R*.32+lx+R*.03,cy-R*.14,R*.035,'#fff');ell(cx+q*R*.58,cy+R*.2,R*.11,R*.07,'#ff5f8f')}
 ell(cx,cy+R*.34,R*(.2+ce.lv*.12),R*(.04+Math.min(.28,ce.lv*.7)),DARK);if(ce.lv>.15)ell(cx,cy+R*(.38+ce.lv*.2),R*.12,R*.06,'#ff5f8f');
 MIS.forEach((m,i)=>circ(W/2+(i-2.5)*22,H-14,6,i<ce.k?'#fff':'#6f83f5'))}

/* ableton */
const trk=[{n:'Drums',c:'#ff9f2e',clips:[{n:'Basic beat',ev:beat()},{n:'Half time',ev:two([D(0,0),D(8,1),D(4,2),D(12,2)])}]},{n:'Bass',c:'#5fc4ff',clips:[{n:'Low line',ev:bassL()}]},{n:'Keys',c:'#ff8fc0',clips:[]},{n:'Chords',c:'#8fdc8a',clips:[{n:'Warm pad',ev:chordL()}]}];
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
 const w=LS[lv.k][1],want=i=>i===w?' want':'';let h=`<div class="bar"><button id="l-play" aria-pressed="${tr.on}">${tr.on?'Stop':'Play'}</button><button data-a="cap" class="${want('cap')}">Capture</button><span>${cfg.bpm} BPM</span></div><div class="grid">`;
 h+=trk.map(k=>`<div class="hd" style="--c:${k.c}">${k.n}</div>`).join('')+'<div class="hd" style="--c:#d4d4cf">Scene</div>';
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
function dLive(){
 c.fillStyle='#dcdcd6';c.fillRect(0,0,W,H);const rh=H-T;trk.forEach((k,i)=>{const cl=k.play>=0&&k.clips[k.play];k.a=ease(k.a||0,cl?1:.12,.016,5);const ph=phase()*32,near=cl?Math.max(0,...cl.ev.map(e=>1-((ph-e.s+32)%32)/3)):0;k.h=Math.max(near,(k.h||0)*.93);
  c.fillStyle=k.c;c.beginPath();c.moveTo(0,H);const y=H-rh*(.34-i*.075)*k.a-k.h*rh*.05;for(let x=0;x<=W+16;x+=16)c.lineTo(x,y+Math.sin(x*.011*(1+i*.3)+(rm?0:time*(1.5+i*.4)))*(6+k.h*20)*k.a);c.lineTo(W+16,H);c.fill()})}

