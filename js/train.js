"use strict";
/* ---------- Echo: hear a phrase, play it back by ear ---------- */
const EL=[{t:'Three notes',s:[60,62,64],max:4},{t:'Five notes',s:[60,62,64,65,67],max:5},{t:'Whole octave',s:[60,62,64,65,67,69,71,72],max:6},{t:'C minor',s:[60,62,63,65,67,68,70,72],max:6}];
cfg.echo={l:0,n:[2,2,2,2],best:[0,0,0,0],...cfg.echo};if(!EL[cfg.echo.l])cfg.echo.l=0;
const ec={st:'idle',q:[],i:0,o:0,miss:0,here:0,shown:false,rep:false,run:0,t0:0,next:0,v:[],got:[],bad:null},GAP=.56;
const eLv=()=>EL[cfg.echo.l],eLen=()=>clamp(cfg.echo.n[cfg.echo.l]||2,2,eLv().max);
function ecQuiet(){ec.v.forEach(x=>x.stop());ec.v=[]}
function ecReady(){Object.assign(ec,{st:'idle',q:[],i:0,run:0,got:[],bad:null,rep:false})}
function ecSay(){say(ec.st==='you'?`Your turn. It starts on ${nm(ec.q[0])}, and has ${ec.q.length} notes. Any octave is fine.`:`You hear a short phrase, then play it back. The first note is given, the rest you find by ear. Three clean ones in a row add a note.`)}
function phrase(){const s=eLv().s,n=eLen();let i=Math.floor(Math.random()*s.length),q;do{q=[s[i]];while(q.length<n){const r=Math.random(),d=(r<.12?0:r<.72?1:r<.92?2:3)*(Math.random()<.5?-1:1);i=clamp(i+d,0,s.length-1);q.push(s[i])}}while(new Set(q).size<2);return q}
function ecPlay(show){audio();ecQuiet();ec.st='listen';ec.i=0;ec.miss=0;ec.here=0;ec.got=[];ec.bad=null;ec.shown=!!show;ec.t0=now()+.35;const inst=$('#inst').value;
 ec.v=ec.q.map((n,k)=>voice(n,.7,ec.t0+k*GAP,inst,GAP*.92));
 if(show)ec.q.forEach((n,k)=>setTimeout(()=>{const b=kEl[onScreen(n)];if(mode!=='echo'||!b)return;b.classList.add('on');setTimeout(()=>b.classList.remove('on'),GAP*850)},(ec.t0+k*GAP-now())*1000));
 say(show?'Watch the keys, then play it yourself.':'Listen.');hint();ctl()}
function ecNew(){ec.q=phrase();ec.rep=false;ecPlay()}
/* the key to light: always the first note, and any note that was missed three times */
const ecHint=()=>{if(ec.st!=='you')return null;if(ec.i===0){reveal(ec.q[0]);return ec.q[0]}return ec.here>2?onScreen(ec.q[ec.i]+ec.o):null};
function ecHit(n){
 if(ec.st!=='you')return;const w=ec.q[ec.i];
 if(ec.i===0&&pc(n)===pc(w))ec.o=n-w;
 if(n-ec.o===w&&(ec.i>0||pc(n)===pc(w))){ec.got.push({n:w,t:now()});ec.i++;ec.here=0;ec.bad=null;if(ec.i===ec.q.length)return ecDone();if(!demo)say(`${ec.i} of ${ec.q.length}.`);return hint()}
 ec.miss++;ec.here++;
 if(ec.i===0)say(`That was ${nm(n)}. The phrase starts on ${nm(w)}, the lit key.`);
 else{const d=w+ec.o-n;ec.bad={n:n-ec.o,t:now()};say(ec.here>2?`It is ${nm(w)}, the lit key.`:pc(n)===pc(w)?`The right note, but ${d>0?'higher':'lower'} up the keyboard.`.replace('lower up','lower down'):`${Math.abs(d)>3?'Quite a bit':'Just a little'} ${d>0?'higher':'lower'} than that.`)}
 hint()}
function ecDone(){
 const clean=!ec.miss&&!ec.shown,E_=cfg.echo,l=E_.l,n=ec.q.length,names=ec.q.map(nm).join(' ');let m=clean?`Exactly right: ${names}.`:`That is it: ${names}.`;ec.st='done';ec.next=now()+2.2;
 if(!demo){if(clean){ec.run++;E_.best[l]=Math.max(E_.best[l]||0,n);if(ec.run>=3){ec.run=0;if(n<eLv().max){E_.n[l]=n+1;m+=' Three in a row, so the next one is a note longer.'}else m+=EL[l+1]?` This level has nothing left to teach you. Try ${EL[l+1].t}.`:' You have a fine ear.'}saveCfg()}
  else{ec.run=0;if(!ec.rep){ec.again=true;m+=' Once more, without looking.'}}}
 say(m);hint();ctl()}
function ecCtl(b,sel){const idle=ec.st==='idle';return(demo?'':b('eplay',idle?'Start listening':'Hear it again',idle?'main':'')+(idle?'':b('eshow','Show me the keys')))+sel('elvl','Level',EL.map(x=>x.t),cfg.echo.l)}
function ecDemo(){if(ec.st==='you'&&ds%2)auto(onScreen(ec.q[ec.i]),420)}
function ripple(x,y,age,col,s=1){if(age<0||age>4)return;for(let k=0;k<4;k++){const r=(age-k*.22)*46*s;if(r<=0)continue;c.globalAlpha=clamp(1-age/4,0,1)*(.75-k*.15);c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();c.ellipse(x,y,r,r*.3,0,0,TAU);c.stroke()}c.globalAlpha=1}
function dEcho(dt){
 const n0=now();if(mode==='echo'){if(ec.st==='listen'&&n0>ec.t0+ec.q.length*GAP){ec.st='you';ecSay();hint();ctl()}else if(ec.st==='done'&&n0>ec.next){if(ec.again){ec.again=false;ec.rep=true;ecPlay()}else ecNew()}}
 const rh=H-T,hz=T+rh*.14,by=T+rh*.8,mx=W*.5;fall([0,'#0b1620'],[clamp(hz/H,.05,.9),'#1c3645'],[Math.min(.95,hz/H+.02),'#12242f'],[1,'#081018']);
 glow(mx,hz,W*.36,'#9cc3d9',.22);
 for(let i=0;i<26;i++){const y=hz+8+Math.pow(i/26,1.5)*(H-hz),w=(26+i*7)*(1+.3*sway(.7,i*1.7));c.globalAlpha=.2*(1-i/30);c.strokeStyle='#d5e6ee';c.lineWidth=1+i*.05;c.beginPath();c.moveTo(mx-w+sway(.5,i)*12,y);c.lineTo(mx+w+sway(.5,i)*12,y);c.stroke()}c.globalAlpha=1;
 const s=eLv().s,lo=s[0]-2,hi=s[s.length-1]+1,N=ec.q.length,X=k=>W/2+(k-(N-1)/2)*Math.min(150,W*.74/Math.max(1,N-1)),rs=Math.min(1,W/760+.12),Y=n=>by-34-clamp((n-lo)/(hi-lo),-.1,1.1)*rh*.44;
 ec.q.forEach((n,k)=>{const x=X(k),age=n0-(ec.t0+k*GAP);if(ec.st==='listen'&&age<0)return;if(ec.st==='listen')ripple(x,by,age,'#9cc3d9',rs);
  const g=ec.got[k];if(!g){circ(x,by,3.5,'#9cc3d9');if(ec.st==='you'&&k===ec.i)ring(x,by,13+sway(2)*2.5,IVORY,1.5,.9);return}
  const p=grow((n0-g.t)*2.2),y=by+(Y(n)-by)*p;ripple(x,by,n0-g.t,IVORY,1.1*rs);c.strokeStyle='#9cc3d9';c.globalAlpha=.4;c.lineWidth=1;c.beginPath();c.moveTo(x,by);c.lineTo(x,y);c.stroke();c.globalAlpha=1;
  const q=ec.got[k-1];if(q){const x0=X(k-1),y0=Y(ec.q[k-1]);c.strokeStyle=IVORY;c.globalAlpha=.6*p;c.lineWidth=1.3;c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo((x0+x)/2,y0,(x0+x)/2,y,x,y);c.stroke();c.globalAlpha=1}});
 ec.got.forEach((g,k)=>{const x=X(k),y=by+(Y(g.n)-by)*grow((n0-g.t)*2.2);glow(x,y,40,'#d5e6ee',.25);circ(x,y,15,IVORY);txt(nm(g.n),x,y+1,16,'#0f1f2b','center',SERIF)});
 if(ec.bad){const a=clamp(1-(n0-ec.bad.t)/1.6,0,1),x=X(ec.i);c.globalAlpha=a;ring(x,Y(ec.bad.n),13,'#d99a94',1.5,a);c.globalAlpha=1;ripple(x,by,n0-ec.bad.t,'#d99a94',.6)}
 if(ec.st!=='idle')for(let i=0;i<3;i++){const x=W/2+(i-1)*22;i<ec.run?circ(x,H-16,3.5,IVORY):ring(x,H-16,3.5,'#7f9aa9',1)}
}

/* ---------- Touch: how hard you play draws a landscape, and you follow a line ---------- */
const ramp=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));
const TX=[{t:'Find your range',v:[0,0,0,0,1,1,1,1],d:'Play four notes as softly as you can, then four as loudly as is comfortable. Any keys will do.'},
{t:'Even',v:ramp(8,()=>.5),d:'Eight notes, all the same strength. Use a different finger each time.'},
{t:'Quiet',v:ramp(8,()=>.12),d:'Eight soft notes. Lower the key slowly, and stay close to it.'},
{t:'Growing louder',v:ramp(8,u=>.08+u*.84),d:'Each note a little stronger than the last. Musicians call this a crescendo.'},
{t:'Fading away',v:ramp(8,u=>.92-u*.84),d:'Each note a little softer than the last. This is a diminuendo.'},
{t:'Swell',v:ramp(12,u=>.12+.78*Math.sin(u*Math.PI)),d:'Rise to the middle, then settle again, like one long breath.'},
{t:'Accents',v:ramp(12,()=>0).map((_,i)=>i%4?.28:.9),d:'One strong note, then three light ones. This is what makes a beat dance.'},
{t:'Call and answer',v:[.85,.85,.2,.2,.85,.85,.2,.2,.85,.85,.2,.2],d:'Two loud, two soft, like a question and its echo.'}];
cfg.touch={lo:.3,hi:.95,set:false,ok:{},...cfg.touch};if(!(cfg.touch.hi-cfg.touch.lo>=.15))Object.assign(cfg.touch,{lo:.3,hi:.95});
const tc={e:0,i:0,p:[],old:[],over:false,fb:'',fl:0,msg:''},TOL=.17;
function tcStart(k){tc.e=k;tc.i=0;tc.p=[];tc.over=false;tc.fl=0;tcSay();ctl()}
function tcReady(){const n=TX.findIndex((_,i)=>i&&!cfg.touch.ok[i]);tc.old=[];tc.e=cfg.touch.set?(n<0?5:n):0;tc.i=0;tc.p=[];tc.over=false;tc.fl=0}
function tcSay(){say(`${TX[tc.e].d}${tc.e===0?' Letter keys on a computer always play at one strength, so use your controller, or click a key near its lower edge for loud.':''}`)}
const mid=a=>{a=[...a].sort((x,y)=>x-y);return(a[1]+a[2])/2};
function tcHit(n,v){
 if(tc.over)tcStart(tc.e);const x=TX[tc.e],C=cfg.touch,cal=tc.e===0,u=cal?clamp((v-.05)/.95,0,1):clamp((v-C.lo)/(C.hi-C.lo),-.12,1.12),d=u-x.v[tc.i];
 tc.p.push({u,v,t:time,ok:cal||Math.abs(d)<=TOL});tc.i++;if(tc.i===1)ctl();tc.fl=cal?0:1;tc.fb=Math.abs(d)<=TOL?'On the line':`${Math.abs(d)>.4?'Much':'A little'} ${d>0?'softer':'louder'}`;
 if(cal&&tc.i===4)say('Now four loud ones, as strong as is comfortable.');
 if(tc.i<x.v.length)return;
 tc.over=true;tc.end=time;tc.old.unshift(tc.p.map(q=>q.u));tc.old.length=Math.min(4,tc.old.length);
 if(cal){const lo=mid(tc.p.slice(0,4).map(q=>q.v)),hi=mid(tc.p.slice(4).map(q=>q.v));
  if(hi-lo<.15)say('The soft and loud notes came out almost the same. Try again with a bigger difference, or check the velocity curve on your controller.');
  else{Object.assign(C,{lo,hi,set:true});saveCfg();tc.old=[];say('That is your range. Every line is now drawn to fit your hands and your keyboard.')}}
 else{const k=tc.p.filter(q=>q.ok).length,N=x.v.length,good=k>=N*.75;if(good&&!demo){C.ok[tc.e]=1;saveCfg()}say(`${k} of ${N} on the line. ${good?'That is real control.':'Play it again, a little slower, and listen to each note before the next.'}`)}
 ctl()}
function tcCtl(b,sel){const good=tc.over&&(tc.e===0?cfg.touch.set:cfg.touch.ok[tc.e]);return(good&&!demo?b('tnext','Next line','main'):'')+(tc.p.length&&!demo?b('tagain','Start over'):'')+sel('tex','Exercise',TX.map((x,i)=>x.t+(i&&cfg.touch.ok[i]?' ✓':'')),tc.e)}
function tcDemo(){if(tc.over){if(time-tc.end>2.5)tcStart(tc.e%7+1);return}const C=cfg.touch,u=TX[tc.e].v[tc.i]+(Math.random()-.5)*.16,n=[60,64,67,72,67,64][tc.i%6];noteOn(n,clamp(C.lo+u*(C.hi-C.lo),.05,1),true);setTimeout(()=>noteOff(n),380)}
function curve(p){c.moveTo(...p[0]);for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[x,y]=p[i],m=(a+x)/2;c.bezierCurveTo(m,b,m,y,x,y)}}
function dTouch(dt){
 fall([0,'#1b2530'],[.55,'#4a4650'],[.8,'#8b6658'],[1,'#b98764']);const rh=H-T,x=TX[tc.e],N=x.v.length,base=H-34,h=rh*.66,X=(i,n=N)=>W*.07+W*.86*i/(n-1),Y=u=>base-h*(.08+u*.8);
 glow(W*.72,T+rh*.62,W*.34,'#f0c79c',.34);circ(W*.72,T+rh*.56,Math.min(rh*.09,34),'#f3dcbf');
 const land=(us,n,col,y0=0,a=1)=>{if(!us.length)return;const p=us.map((u,i)=>[X(i,n),Y(u)+y0]);p.unshift([-W*.05,base-h*.04+y0]);const l=p[p.length-1];p.push(us.length<n?[Math.min(W*1.05,l[0]+W*.1),base+30]:[W*1.05,base-h*.04+y0]);c.globalAlpha=a;c.fillStyle=col;c.beginPath();curve(p);c.lineTo(p[p.length-1][0],H+5);c.lineTo(p[0][0],H+5);c.fill();c.globalAlpha=1};
 const past=tc.over?tc.old.slice(1):tc.old;for(let i=past.length;i--;)land(past[i],past[i].length,['#4b4550','#5f525a','#76605f'][i]||'#76605f',-h*.05*(i+1),.75);
 land(tc.p.map((q,i)=>i===tc.p.length-1?q.u*grow((time-q.t)*5):q.u),N,'#20262c');
 if(!(tc.over&&tc.e===0)){const t=x.v.map((u,i)=>[X(i),Y(u)]);c.lineCap='round';c.strokeStyle=IVORY;
  if(tc.e){c.globalAlpha=.1;c.lineWidth=h*.8*TOL*2;c.beginPath();curve(t);c.stroke()}
  c.globalAlpha=.75;c.lineWidth=1.3;c.beginPath();curve(t);c.stroke();c.globalAlpha=1;c.lineCap='butt';
  t.forEach(([a,b],i)=>{if(i===tc.i&&!tc.over){glow(a,b,46+sway(1.8)*4,IVORY,.45);circ(a,b,7,IVORY)}else if(i>tc.i)circ(a,b,3,IVORY)})}
 tc.p.forEach((q,i)=>{const a=X(i),b=Y(q.u);circ(a,b,8,'#20262c');q.ok?circ(a,b,5,'#f0c79c'):ring(a,b,5,'#f0c79c',1.5)});
 tc.fl=Math.max(0,tc.fl-dt*.8);if(tc.fl>0&&tc.p.length){const q=tc.p[tc.p.length-1],z=W>700?24:19,a=clamp(X(tc.p.length-1),z*3.4,W-z*3.4);c.globalAlpha=Math.min(1,tc.fl*2.5);txt(tc.fb,a,Math.max(T+z,Math.min(Y(q.u),Y(x.v[tc.p.length-1]))-34),z,IVORY,'center',SERIF);c.globalAlpha=1}
 if(tc.e===0&&!tc.over){txt('Softest',X(1.5),Y(0)-34,20,IVORY,'center',SERIF);txt('Loudest',X(5.5),Y(1)+34,20,IVORY,'center',SERIF)}
}

/* ---------- Sound Match: turn the knobs until your sound is the hidden one ---------- */
const MR=[['tone'],['space'],['wobble'],['echo'],['tone','space'],['tone','wobble'],['space','echo'],['tone','space','wobble'],['tone','space','echo','wobble']];
const MW={tone:['brighter','darker','Tone. On a synth like Pigments, this is the filter cutoff.'],space:['more room','less room','Space, better known as reverb.'],echo:['more echo','less echo','Echo. Studios call it delay.'],wobble:['more wobble','steadier','Wobble: an LFO bending the pitch, also called vibrato.']};
const mt={r:0,k:[],T:{},st:'play',ear:false,near:0,next:0,old:null,play:'',till:0,v:[],amt:0},cap=s=>s[0].toUpperCase()+s.slice(1),both=a=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const target=()=>({...P,...mt.T}),off=k=>mt.T[k]-P[k];
function mtReady(){mt.old={...P};Object.assign(P,{tone:.7,space:.3,echo:.1,wobble:.05});for(const k in P)knobUi(k);params();mt.r=clamp(cfg.match,0,MR.length-1);mtNew()}
function mtLeave(){mtHush();mt.st='play';if(mt.old){Object.assign(P,mt.old);mt.old=null}for(const k in P)knobUi(k);params()}
function knobUi(k){const i=$('#k-'+k);i.value=P[k]*100;i.parentNode.querySelector('i').style.setProperty('--v',P[k])}
function mtNew(play){mt.k=MR[mt.r];mt.T={};mt.k.forEach(k=>{let v;do v=.08+Math.random()*.87;while(Math.abs(v-P[k])<.3);mt.T[k]=v});mt.st='play';mt.near=0;mtSay();ctl();hint();if(play)mtHear(true)}
function mtSay(){say(`${mt.ear?'Listen to the hidden sound, turn':'The pale lines are the hidden sound, the coloured ones are yours. Turn'} ${both(mt.k.map(cap))} until they ${mt.ear?'sound the same, then check':'meet'}. ${mt.k.length<2?'The other knobs are already right.':''}`)}
function mtHush(){mt.v.forEach(x=>x.stop());mt.v=[];mt.play='';params()}
function mtHear(hidden){audio();mtHush();params(hidden?target():P);const t=now()+.06;mt.v=[57,64,69,72].map((n,i)=>voice(n,.75,t+i*.24,'pad'===$('#inst').value?'pad':'pluck',.3)).concat([57,64,69].map(n=>voice(n,.55,t+1.05,'pad',1.1)));mt.play=hidden?'target':'mine';mt.till=t+2.9}
function mtKey(){if(mt.play)mtHush()}
function mtKnob(){if(mt.play==='target')mtHush()}
const mtTip=()=>{const w=mt.k.filter(k=>Math.abs(off(k))>(mt.ear?.12:.06)).sort((a,b)=>Math.abs(off(b))-Math.abs(off(a)));return w.length?`${cap(w[0])}: it needs ${Math.abs(off(w[0]))>.3?'a lot ':Math.abs(off(w[0]))<.15?'slightly ':''}${MW[w[0]][off(w[0])>0?0:1]}.`:''};
function mtWin(){mt.st='won';mt.next=now()+(rm?4:4.6);mtHear(false);const last=mt.r===MR.length-1;say(`You found it. ${mt.k.length===1?`That was ${MW[mt.k[0]][2]}`:last?'All four at once: that is how sound designers listen.':`${both(mt.k.map(cap))}, by ear and eye.`}`);if(!last)mt.r++;if(!demo){cfg.match=Math.max(cfg.match,mt.r);saveCfg()}ctl();hint()}
function mtCtl(b,sel){const won=mt.st==='won';return(demo||won?'':b('mhear','Hear the hidden sound','main')+b('mmine','Hear mine')+(mt.ear?b('mcheck','Check'):'')+b('mtip','Give me a hint'))+(demo?'':b('mskip',won?'Next sound':'Another sound'))+sel('mview','How to match',['Look and listen','Ears only'],mt.ear?1:0)}
function mtDemo(){if(mt.st!=='play')return;const k=mt.k.find(k=>Math.abs(off(k))>.03);if(k&&!mt.play)setK(k,P[k]+clamp(off(k),-.07,.07))}
function dMatch(dt){
 const n0=now();if(mode==='match'){if(mt.play&&n0>mt.till)mtHush();
  if(mt.st==='won'&&n0>mt.next)mtNew(true);
  if(mt.st==='play'&&(!mt.ear||demo)){mt.near=mt.k.every(k=>Math.abs(off(k))<.06)?mt.near+dt:0;if(mt.near>.55)mtWin()}}
 fall([0,'#2d2039'],[1,'#150f1c']);const rh=H-T,cx=W/2,cy=T+rh*.45,R=Math.min(rh*.37,W*.33);let lvl=0;if(an){an.getByteTimeDomainData(anD);for(const v of anD)lvl=Math.max(lvl,Math.abs(v-128)/128)}ce.lv=ease(ce.lv,lvl,dt,7);
 const won=mt.st==='won';mt.amt=ease(mt.amt,won?1:0,dt,3);glow(cx,cy,R*2.3,'#d3a6dc',.16+mt.amt*.2+ce.lv*.15);const on=mt.play==='target';
 form(cx,cy,R,P,won?'#d3a6dc':'#a765c0',mt.play==='target'?0:ce.lv*.3,0,34,on&&!won?.3:.85);
 if(!mt.ear||won||demo)form(cx,cy,R,target(),IVORY,0,0,7,on?1:.8,1.8);
 else if(on)for(let i=0;i<4;i++)ring(cx,cy,R*(.2+i*.2)*(1+ce.lv*.4),IVORY,1.2,.8-i*.15);
 if(mt.play&&!won)txt(on?'The hidden sound':'Your sound',cx,H-18,20,IVORY,'center',SERIF);
}
const EF={eplay:()=>{if(ec.st==='idle')ecNew();else{ec.again=false;ecPlay()}},eshow:()=>{ec.again=false;ecPlay(true)},tnext:()=>tcStart(tc.e%7+1),tagain:()=>tcStart(tc.e),
 mhear:()=>mtHear(true),mmine:()=>mtHear(false),mskip:()=>mtNew(true),mtip:()=>say(mtTip()||'You are there. Hold it still.'),mcheck:()=>{const m=mtTip();m?say(`Not yet. ${m}`):mtWin()}};
