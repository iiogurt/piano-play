// Drives the app in Chromium with a simulated KeyLab and IAC port.  Run: node tests/app.test.js
/* a small MIDI file: times and lengths in sixteenth notes */
const midi=(trs,{bpm=120,sig=[4,4],sigs}={})=>{
 const v=n=>{const o=[n&127];while(n>>=7)o.unshift(n&127|128);return o},ch=(id,d)=>[...Buffer.from(id),d.length>>>24,d.length>>16&255,d.length>>8&255,d.length&255,...d],us=Math.round(6e7/bpm);
 const T=(ev)=>{ev.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);let t=0;const o=[];for(const[at,b]of ev){o.push(...v(Math.round((at-t)*120)),...b);t=t+Math.round((at-t)*120)/120}return[...o,0,255,47,0]};
 const head=T([[0,[255,81,3,us>>16&255,us>>8&255,us&255],0],...(sigs||[[0,...sig]]).map(([t,a,b])=>[t,[255,88,4,a,Math.log2(b),24,8],0])]);
 return Buffer.from([...ch('MThd',[0,1,0,trs.length+1,1,224]),...ch('MTrk',head),...trs.flatMap(x=>ch('MTrk',T([[0,[255,3,x.name.length,...Buffer.from(x.name)],0],[0,[192|x.c,x.prog||0],0],...x.ev.flatMap(([s,n,d])=>[[s,[144|x.c,n,90],2],[s+d,[128|x.c,n,0],1]])])))])};
const {chromium}=require('playwright'),assert=require('assert'),path=require('path');
const URL_='file://'+path.resolve(__dirname,'../index.html'),shots=process.env.SHOTS;
const fake=()=>{
 const inp=n=>({id:n,name:n,state:'connected',onmidimessage:null}),out=n=>({id:n,name:n,state:'connected',log:[],send(d,t){this.log.push({d:[...d],t:t||performance.now()})}});
 const a={inputs:new Map(),outputs:new Map(),onstatechange:null};
 for(const n of['IAC Driver Bus 1','KeyLab 88 mk3 DAW','KeyLab 88 mk3 MIDI'])a.inputs.set(n,inp(n));
 for(const n of['KeyLab 88 mk3 MIDI','IAC Driver Bus 1'])a.outputs.set(n,out(n));
 window.fk={a,kl:a.inputs.get('KeyLab 88 mk3 MIDI'),iac:a.outputs.get('IAC Driver Bus 1'),tx(...d){this.kl.onmidimessage({data:new Uint8Array(d)})}};
 navigator.requestMIDIAccess=async()=>a;
};
const T={
 async 'uses the right ports and plays built-in sound'(p){
  await p.evaluate(()=>connect());
  const r=await p.evaluate(()=>({i:inPorts.map(x=>x.name),o:outPort.name,daw:!!fk.a.inputs.get('KeyLab 88 mk3 DAW').onmidimessage}));
  assert.deepEqual(r,{i:['KeyLab 88 mk3 MIDI'],o:'IAC Driver Bus 1',daw:false});
  const h=await p.evaluate(()=>{fk.tx(0x90,60,100);const on=60 in held;fk.tx(0x90,60,0);fk.tx(0x99,38,90);return{on,off:!(60 in held),pad:hist.at(-1),sent:fk.iac.log.length}});
  assert(h.on&&h.off&&h.pad.drum&&h.pad.n===2);assert.equal(h.sent,0)},
 async 'studio sound forwards playing, pedal and wheels'(p){
  await p.click('#setb');await p.click('#conn');await p.click('#s-st');await p.click('#test');
  assert.equal(await p.textContent('#setb'),'Studio sound on');
  const l=await p.evaluate(()=>{fk.iac.log.length=0;fk.tx(0x90,64,127);fk.tx(0x80,64,0);fk.tx(0xB0,64,127);fk.tx(0xE0,0,80);fk.tx(0x99,36,127);return fk.iac.log.map(x=>x.d)});
  assert.deepEqual(l[0],[0x90,64,127]);assert.deepEqual(l[1],[0x80,64,0]);assert.deepEqual(l[2],[0xB0,64,127]);assert.deepEqual(l[3],[0xE0,0,80]);assert.equal(l[4][0],0x99);assert.equal(l[4][1],36);
  const n=await p.evaluate(()=>{cfg.fwd=false;fk.iac.log.length=0;fk.tx(0x90,64,127);fk.tx(0x80,64,0);fk.tx(0x99,36,127);return fk.iac.log.length});assert.equal(n,0)},
 async 'loops go out per channel, in time, with clock'(p){
  await p.evaluate(async()=>{await connect();cfg.studio=true;setMode('vinyl');fk.iac.log.length=0;go(true)});await p.waitForTimeout(5600);
  const r=await p.evaluate(()=>{go(false);const l=fk.iac.log,on=c=>l.filter(x=>x.d[0]===(0x90|c-1)),ck=l.filter(x=>x.d[0]===0xF8).map(x=>x.t);
   return{first:l[0].d[0],last:l.at(-1).d[0],bass:on(3).length,chords:on(4).length,k:on(10).filter(x=>x.d[1]===36).map(x=>x.t),ck:(ck.at(-1)-ck[0])/(ck.length-1),ons:l.filter(x=>x.d[0]>>4===9).length,offs:l.filter(x=>x.d[0]>>4===8).length}});
  assert.equal(r.first,0xFA);assert.equal(r.last,0xFC);assert(r.bass>=8&&r.chords>=9);assert.equal(r.ons,r.offs);
  for(let i=1;i<8;i++)assert(Math.abs(r.k[i]-r.k[i-1]-625)<12,'kick gap '+(r.k[i]-r.k[i-1]));assert(Math.abs(r.ck-60000/96/24)<.3,'clock '+r.ck)},
 async 'studio notes stay even when the audio clock stutters'(p){
  await p.evaluate(async()=>{await connect();audio();const d=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'currentTime').get;Object.defineProperty(ac,'currentTime',{get(){return Math.floor(d.call(ac)/.045)*.045}});cfg.studio=true;setMode('vinyl')});await p.waitForTimeout(2200);
  await p.evaluate(()=>{fk.iac.log.length=0;go(true)});await p.waitForTimeout(3600);
  const g=await p.evaluate(()=>{go(false);const k=fk.iac.log.filter(x=>x.d[0]===0x99&&x.d[1]===36).map(x=>x.t);return k.slice(1).map((t,i)=>t-k[i]-625)});assert(g.length>=4&&g.every(x=>Math.abs(x)<8),'off by '+g.map(Math.round))},
 async 'keeps looping when another window is in front'(p){
  await p.evaluate(async()=>{await connect();cfg.studio=true;setMode('vinyl');go(true);window.requestAnimationFrame=()=>0;const s=setInterval(()=>{},1e9);for(let i=0;i<=s;i++)clearInterval(i);fk.iac.log.length=0});
  await p.waitForTimeout(1500);assert(await p.evaluate(()=>fk.iac.log.length)>40)},
 async 'teaches pads, knobs and faders and remembers them'(p){
  await p.evaluate(()=>connect());
  const r=await p.evaluate(()=>{startTeach('pads');for(let i=0;i<12;i++){fk.tx(0x91,40+i,99);fk.tx(0x81,40+i,0)}startTeach('ctl');for(let i=0;i<18;i++){fk.tx(0xB0,80+i,50);fk.tx(0xB0,80+i,60)}
   fk.tx(0x91,43,99);const pd=hist.at(-1);fk.tx(0xB0,80,127);fk.tx(0xB0,89,0);fk.tx(0x90,43,99);const key=hist.at(-1);fk.tx(0x80,43,0);return{pd,key,tone:P.tone,v:layers[0].v,teach}});
  assert.equal(r.pd.n,3);assert(r.pd.drum);assert(!r.key.drum);assert.equal(r.tone,1);assert.equal(r.v,0);assert.equal(r.teach,null);
  await p.reload();assert.equal(await p.evaluate(()=>cfg.pads['2:43']),3)},
 async 'exports a valid MIDI file'(p){
  await p.evaluate(()=>setMode('vinyl'));const[d]=await Promise.all([p.waitForEvent('download'),p.selectOption('#more','1')]);
  const b=require('fs').readFileSync(await d.path());assert.equal(b.toString('latin1',0,4),'MThd');assert.equal(b.readUInt16BE(10),4);
  let o=14,n=0;while(o<b.length){assert.equal(b.toString('latin1',o,o+4),'MTrk');const len=b.readUInt32BE(o+4),e=o+8+len;
   let q=o+8,t=0,on=0;while(q<e){let v=0,x;do{x=b[q++];v=v<<7|x&127}while(x&128);t+=v;const s=b[q++];if(s===255){const ty=b[q++],l=b[q++];q+=l;if(ty===47)assert.equal(q,e)}else{on+=s>>4===9?1:-1;q+=2}}
   assert.equal(on,0);if(n)assert.equal(t,3840);n++;o=e}assert.equal(n,4)},
 async 'records and catches loops, tempo change keeps place'(p){
  await p.evaluate(()=>setMode('vinyl'));await p.click('#fast');assert.equal(await p.textContent('#bpm'),'100 BPM');
  await p.evaluate(()=>setBpm(180));await p.click('#rec');for(let i=0;i<30;i++){await p.keyboard.press('g');await p.waitForTimeout(200)}
  assert.equal(await p.evaluate(()=>layers.length),4);
  assert(await p.evaluate(()=>{const a=(now()-tr.t0)/SD;setBpm(90);return Math.abs((now()-tr.t0)/SD-a)<.2}));
  await p.keyboard.press('a');await p.click('#catch');assert.equal(await p.evaluate(()=>layers.length),5);await p.reload();assert.equal(await p.evaluate(()=>layers.length),5)},
 async 'note reading: progress, both clefs, all songs reachable'(p){
  await p.evaluate(()=>setMode('koi'));
  for(const lv of[0,1,2,3]){await p.selectOption('#lvl',''+lv);const ok=await p.evaluate(()=>{for(let i=0;i<30;i++){const f=koi.q[0];if(!(f.n in kEl))return false;noteOn(f.n);noteOff(f.n)}return true});assert(ok);await p.waitForTimeout(700);if(shots)await p.screenshot({path:`${shots}/koi${lv}.png`})}
  assert.equal(await p.evaluate(()=>cfg.best),30);
  await p.evaluate(()=>{const f=koi.q[0];noteOn(f.n+12);noteOff(f.n+12)});assert.match(await p.textContent('#line'),/wrong octave/);
  await p.evaluate(()=>setMode('garden'));for(let i=0;i<5;i++){await p.selectOption('#song',''+i);await p.evaluate(()=>{const S=SONGS[gd.s];while(gd.i<S.n.length){const n=S.n[gd.i][0];noteOn(n);noteOff(n)}})}
  assert.equal(await p.evaluate(()=>Object.keys(cfg.songs).length),5)},
 async 'sharps, flats and keys: right notes, right signs, helpful words'(p){
  await p.evaluate(()=>setMode('koi'));const line=()=>p.textContent('#line');
  for(const lv of[4,5,6,7,8,9]){await p.selectOption('#lvl',''+lv);const r=await p.evaluate(()=>{const L=LV[cfg.koi],seen=new Set(),keys=new Set(),bad=[];
   for(let i=0;i<150;i++){const f=koi.q[0],sig=koi.key?koi.key.alt[f.p%7]:0;if(koi.key)keys.add(koi.key.k);seen.add(f.a+(f.sign?'!':''));
    if([0,2,4,5,7,9,11][f.p%7]+f.a+12*Math.floor(f.p/7)!==f.n||!(f.n in kEl)||f.a!==sig&&!f.sign)bad.push(f);
    // two notes in view on one line with different signs: the second must say so
    koi.q.forEach((g,j)=>{const w=koi.q.slice(0,j).filter(h=>h.p===g.p&&h.k===g.k).at(-1);if(w&&w.a!==g.a&&!g.sign)bad.push(g)});
    noteOn(f.n);noteOff(f.n)}return{bad,seen:[...seen].sort(),keys:keys.size,best:cfg.best}});
   assert.deepEqual(r.bad,[]);assert(r.best>=150);const has=x=>r.seen.includes(x);assert(lv===4?has('1!')&&!has('-1!'):lv===5?has('-1!')&&!has('1!'):lv===6?has('1!')&&has('-1!'):has('1')&&has('-1'),lv+': '+r.seen);assert(lv<7||r.keys===(lv===7?2:6),'keys '+r.keys);if(lv===9)assert(has('0!'));
   await p.waitForTimeout(900);if(shots)await p.screenshot({path:`${shots}/koi${lv}.png`})}
  const put=(k,f)=>p.evaluate(([k,f])=>{koi.key=k==null?null:keySig(k);koi.miss=0;koi.q[0]={...koi.q[0],...f,n:semi(f.p,f.a)}},[k,f]),play=n=>p.evaluate(n=>{noteOn(n);noteOff(n)},n);
  await put(7,{k:'t',p:38,a:1,sign:false});await play(65);assert.match(await line(),/In this key every F is sharp, so play F♯/);await play(65);assert.match(await line(),/This koi is F♯4/);await play(66);assert.match(await line(),/^F♯\. 1 in a row/);
  await put(5,{k:'t',p:41,a:0,sign:true});await play(70);assert.match(await line(),/That was B♭\. The natural sign, ♮, means plain B/);
  await p.selectOption('#lvl','5');assert.match(await line(),/A flat, ♭, means the very next key to the left/);await put(null,{k:'t',p:37,a:-1,sign:true});await play(64);assert.match(await line(),/The flat sign makes it E♭, the next key to the left/);
  // misses on a flat are remembered as that flat, and survive a backup and a reload on a level with keys
  assert.deepEqual(await p.evaluate(()=>{cfg.stat={t63f:{r:1,m:3,ms:900}};return[weak(),cleanSettings(cfg).stat]}),[['E♭4'],{t63f:{r:1,m:3,ms:900}}]);
  await p.selectOption('#lvl','8');await p.reload();await p.evaluate(()=>setMode('koi'));assert.match(await line(),/major has/);assert.equal(await p.evaluate(()=>koi.q.length),6)},
 async 'real Live checklist'(p){
  await p.evaluate(()=>setMode('ableton'));await p.click('#real');for(const i of[0,1,2])await p.click('#rl-'+i);
  for(const k of'asdfg')await p.keyboard.press(k);assert(await p.isChecked('#rl-3'));await p.waitForTimeout(900);if(shots)await p.screenshot({path:shots+'/real.png'});
  await p.click('#setb');await p.click('#s-st');if(shots)await p.screenshot({path:shots+'/set.png'})},
 async 'build a song: learn, press, perform, shelve'(p){
  // play along with the audio clock, as a person does; page timers drift away from it on a busy machine
  await p.evaluate(()=>{setMode('build');window.onBeat=(gs,hit)=>{const q=[...gs],f=()=>{while(q.length&&heard()>=tr.t0+q[0].s*SD)hit(q.shift());if(q.length)setTimeout(f,4)};f()}});
  const learn=()=>p.evaluate(()=>{for(let i=0;i<200&&!bs.known;i++){const g=part().g[bs.i];g.ev.forEach(e=>{if(e.drum)pad(e.n);else{noteOn(e.n+12);noteOff(e.n+12)}})}return bs.known});
  assert(await learn());assert.equal(await p.evaluate(()=>LEN),64);
  // in time: play the beat with a timer, dropping one note
  await p.evaluate(()=>setBpm(180));await p.click('#bplay');
  await p.evaluate(()=>{onBeat(part().g.slice(1),g=>pad(g.ev[0].n))});
  await p.waitForFunction(()=>bs.st==='pressed',null,{timeout:25000});assert.match(await p.textContent('#line'),/beat is on your record/);assert.equal(await p.evaluate(()=>cfg.bpm),96);
  await p.click('#bnext');assert(await learn());await p.click('#bskip');await p.click('#bnext');assert(await learn());await p.click('#bskip');await p.click('#bnext');assert(await learn());
  await p.evaluate(()=>setBpm(180));await p.click('#bplay');
  await p.evaluate(()=>{window.real=[];onBeat(part().g,g=>{real.push(Math.round((heard()-tr.t0)/SD));noteOn(g.ev[0].n);setTimeout(()=>noteOff(g.ev[0].n),120)})});
  await p.waitForFunction(()=>bs.st==='done',null,{timeout:25000});
  const m=await p.evaluate(()=>({n:bs.rings.map(r=>r.name),s:bs.rings[3].ev.map(e=>e.s),real,want:part().g.map(g=>g.s)}));assert.deepEqual(m.n,['Beat','Bass','Chords','Melody']);
  // each note is kept where it was really played, which a stalling machine can put a step behind the page
  assert.deepEqual(m.s,m.real);assert(m.want.length===m.real.length&&m.want.every((w,i)=>Math.abs(w-m.real[i])<=1),'played '+m.real);
  await p.click('#bshelf');assert.equal(await p.evaluate(()=>mode+shelf.length+picked().name),'shelf1Ode to Joy')},
 async 'shelf: play, rename, open, remove, survives reload'(p){
  await p.click('#mb');await p.click('#mn-g [data-m=vinyl]');await p.click('#keepit');await p.evaluate(()=>{const r=copy(shelf[0]);r.id-=5000;r.bpm=120;r.name='Second';shelf.push(r);saveShelf()});
  await p.reload();await p.click('#mb');await p.click('#mn-g [data-m=shelf]');assert.equal(await p.locator('#shelf .rec').count(),2);
  await p.locator('#shelf .rec').nth(1).click();assert(await p.evaluate(()=>tr.on&&bpm===120&&cfg.bpm===96));
  await p.fill('#rname','<b>Evening</b> asdf');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>shelf[1].name),'<b>Evening</b> asdf');assert.equal(await p.locator('#shelf b').count(),0);
  await p.click('#sopen');assert.equal(await p.textContent('#bpm'),'120 BPM');assert.equal(await p.evaluate(()=>mode),'vinyl');
  await p.selectOption('#more','4');assert.equal(await p.textContent('#bpm'),'96 BPM');
  await p.click('#mb');await p.click('#mn-g [data-m=shelf]');await p.click('#sdel');assert.equal(await p.evaluate(()=>shelf.length),2);await p.click('#sdel');assert.equal(await p.evaluate(()=>shelf.length),1);
  await p.click('#sdel');await p.click('#sdel');assert(await p.isVisible('#sbuild'))},
 async 'free play finds the key and fades the glow'(p){
  await p.evaluate(()=>setMode('free'));assert.match(await p.textContent('#line'),/A minor/);await p.click('#go');await p.waitForTimeout(500);
  assert.equal(await p.evaluate(()=>fp.ch),'A minor');assert(await p.evaluate(()=>kEl[60].classList.contains('tone')&&kEl[62].classList.contains('fit')&&!kEl[61].classList.contains('fit')));
  const k=await p.evaluate(()=>[[60,64,67,60],[62,66,69,62],[57,60,64,57],[52,55,59,52]].map(c=>keyName(keyOf([{ev:c.map((n,i)=>E(i*4,i?n:n-12,4))}]))));assert.deepEqual(k,['C major','D major','A minor','E minor']);
  await p.evaluate(()=>{for(let i=0;i<80;i++){noteOn(69);noteOff(69)}});assert.equal(await p.evaluate(()=>fp.g),0);await p.click('#glow');assert.equal(await p.evaluate(()=>fp.g),1);
  await p.click('#catch');assert.equal(await p.evaluate(()=>layers.length),4)},
 async 'longer records and old saves'(p){
  await p.evaluate(()=>{localStorage.setItem('piano-play-loops',JSON.stringify([{name:'Old',v:.7,ev:[{s:0,n:60,d:2,inst:'piano'}]}]));localStorage.setItem('piano-play',JSON.stringify({bpm:100,best:7}))});await p.reload();
  assert.deepEqual(await p.evaluate(()=>[layers[0].name,cfg.len,cfg.best,bpm]),['Old',32,7,100]);await p.evaluate(()=>setMode('vinyl'));await p.selectOption('#more','2');
  assert.deepEqual(await p.evaluate(()=>layers[0].ev.map(e=>e.s)),[0,32]);await p.evaluate(()=>{setMode('pulse');addLayer(beat(),'B',32)});assert.equal(await p.evaluate(()=>layers[1].ev.length),40);assert.equal(await p.evaluate(()=>LEN),32)},
 async 'echo: answers by ear, any octave, grows with practice'(p){
  await p.evaluate(()=>setMode('echo'));await p.click('#eplay');
  const you=()=>p.waitForFunction(()=>ec.st==='you',null,{timeout:20000}),play=o=>p.evaluate(o=>ec.q.slice(ec.i).forEach(n=>{noteOn(n+o);noteOff(n+o)}),o);
  assert.match(await p.textContent('#line'),/Listen/);await p.evaluate(()=>noteOn(60));assert.equal(await p.evaluate(()=>ec.miss),0);
  await you();assert(await p.evaluate(()=>kEl[ec.q[0]].classList.contains('hint')));await play(12);assert.match(await p.textContent('#line'),/Exactly right/);
  await p.evaluate(()=>{ec.run=2;ec.next=0});await p.waitForFunction(()=>ec.st==='listen');await you();await play(0);assert.equal(await p.evaluate(()=>cfg.echo.n[0]),3);
  await p.evaluate(()=>{ec.q=[60,64,62];ecPlay()});await you();await p.evaluate(()=>{noteOn(60);noteOn(62)});assert.match(await p.textContent('#line'),/Just a little higher/);
  await p.evaluate(()=>{noteOn(48);noteOn(50)});assert(await p.evaluate(()=>kEl[64].classList.contains('hint')));await play(0);assert.match(await p.textContent('#line'),/Once more/);
  await p.reload();assert.equal(await p.evaluate(()=>cfg.echo.n[0]),3)},
 async 'touch: learns your range and judges against it'(p){
  await p.evaluate(()=>setMode('touch'));
  const hit=v=>p.evaluate(v=>v.forEach(x=>{noteOn(60,x);noteOff(60)}),v);
  await hit([.4,.4,.4,.4,.45,.45,.45,.45]);assert.match(await p.textContent('#line'),/almost the same/);assert.equal(await p.evaluate(()=>cfg.touch.set),false);
  await hit([.2,.2,.2,.3,.7,.7,.7,.7]);assert.deepEqual(await p.evaluate(()=>[cfg.touch.lo,cfg.touch.hi]),[.2,.7]);
  await p.click('#tnext');await hit(Array(8).fill(.45));assert.match(await p.textContent('#line'),/8 of 8/);await p.click('#tnext');await hit(Array(8).fill(.7));assert.match(await p.textContent('#line'),/0 of 8/);assert.equal(await p.evaluate(()=>tc.fb),'Much softer');
  await p.reload();await p.evaluate(()=>setMode('touch'));assert.equal(await p.evaluate(()=>tc.e),2)},
 async 'sound match: finds, hints, ears only, restores knobs'(p){
  await p.evaluate(()=>{setK('tone',.42);setMode('match')});assert(await p.locator('#knobs label.want').count()===1);
  await p.click('#mhear');const f=await p.evaluate(()=>[tone.frequency.value,250*60**mt.T.tone,250*60**P.tone]);assert(Math.abs(f[0]-f[1])<2&&Math.abs(f[1]-f[2])>50);
  await p.click('#mtip');assert.match(await p.textContent('#line'),/Tone: it needs/);await p.evaluate(()=>setK('tone',mt.T.tone+.03));await p.waitForFunction(()=>mt.st==='won');assert.match(await p.textContent('#line'),/filter cutoff/);assert.equal(await p.evaluate(()=>cfg.match),1);
  await p.click('#mskip');await p.selectOption('#mview','1');await p.click('#mcheck');assert.match(await p.textContent('#line'),/Not yet/);await p.evaluate(()=>setK('space',mt.T.space));await p.waitForTimeout(900);assert.equal(await p.evaluate(()=>mt.st),'play');await p.click('#mcheck');assert.equal(await p.evaluate(()=>mt.st),'won');
  await p.evaluate(()=>setMode('koi'));assert.equal(await p.evaluate(()=>P.tone),.42)},
 async 'sheet music: bars add up, keys and accidentals are right'(p){
  const r=await p.evaluate(()=>{
   const bad=[];for(let k=0;k<400;k++){const len=[32,64,24,96,192][k%5],B=barOf(len),ev=[];for(let i=0;i<12;i++)ev.push(E(Math.floor(Math.random()*len),36+Math.floor(Math.random()*49),.25+Math.random()*20));const m=engrave(ev,len,k%12);
    for(const t of m.staves){let pos=0;for(const i of t.items){if(i.s!==pos||(i.s%B)+i.v>B||![1,2,3,4,6,8,12,16].includes(i.v))bad.push([k,i.s,i.v]);pos+=i.v}if(pos!==len)bad.push([k,'end',pos])}
    const shown=new Set(m.staves.flatMap(t=>t.items.filter(i=>i.ns).flatMap(i=>i.ns.filter(n=>n.first).map(n=>i.s+':'+n.n))));for(const e of ev)if(!shown.has(e.s+':'+e.n))bad.push([k,'lost',e.n]);
    for(const t of m.staves)for(const i of t.items)for(const n of i.ns||[])if(NP[n.p%7]+n.a+12*Math.floor(n.p/7)!==n.n+m.sh)bad.push([k,'spelled',n.n,n.p,n.a])}
   const nmOf=(n,k)=>{const x=spell(n,keySig(k));return'CDEFGAB'[x.p%7]+['b','','#'][x.a+1]};
   return{bad:bad.slice(0,5),sig:[0,7,2,5,10,3,6].map(k=>keySig(k).n),n:[nmOf(66,3),nmOf(71,3),nmOf(61,5),nmOf(66,7),nmOf(68,0),nmOf(70,5)]}});
  assert.deepEqual(r.bad,[]);assert.deepEqual(r.sig,[0,1,2,-1,-2,-3,6]);assert.deepEqual(r.n,['F#','B','C#','F#','G#','Bb'])},
 async 'every song is well formed, in the right metre and key'(p){
  const r=await p.evaluate(()=>{setMode('build');const bad=[],keys={},bars={};BUILD.forEach((b,i)=>{bs.s=i;bsLoad(0);if(!LENS.includes(b.len))bad.push(b.t+' length');
   b.parts.forEach((q,k)=>{if(b.len%q.len||barOf(q.len)!==barOf(b.len))bad.push(b.t+k+' tiles');for(const e of q.ev)if(e.s<0||e.s+(e.d||0)>q.len||e.s%1||(e.drum?!PADS[e.n]:e.n<36||e.n>84))bad.push([b.t,k,e.s,e.n]);
    if(k===3){let end=0;for(const g of q.g){if(g.s<end)bad.push([b.t,'overlap',g.s]);end=g.s+g.ev[0].d}}
    if(k===2&&q.g.some(g=>g.ev.length!==3))bad.push(b.t+' chords')});
   const l=[0,1,2,3].map(bsRing);keys[b.t]=keyName(keyOf(l));const f=midiFile(l,b.bpm,b.len),at=[...f].findIndex((x,j)=>x===255&&f[j+1]===88);bars[b.t]=f[at+3];if(!addShelf({name:b.t,bpm:b.bpm,len:b.len,layers:l}))bad.push('shelf')});return{bad,keys,bars}});
  assert.deepEqual(r.bad,[]);assert.deepEqual(r.keys,{'Ode to Joy':'C major','When the Saints':'C major','Canon in D':'D major','Jingle Bells':'C major',Clementine:'F major','God Rest Ye Merry':'E minor',Greensleeves:'A minor','Midnight Blues':'C blues'});
  assert.deepEqual(Object.values(r.bars),[4,4,4,4,3,4,3,4]);await p.reload();assert.equal(await p.evaluate(()=>shelf.length),8);
  // a record in three opens, prints, refuses a beat in four, and survives a backup
  const q=await p.evaluate(()=>{sel_=shelf.find(r=>r.name==='Clementine').id;setMode('shelf');SF.sopen();ctl();const o=[LEN,document.querySelector('#more').options[2].text];o.push(addLayer(beat(),'B',32),layers.length);layers.pop();o.push(addLayer([E(0,60,2)],'C',24),layers.at(-1).ev.length);const b=readBackup(JSON.stringify(snapshot()));o.push(b.loops.length,b.settings.len,b.shelf.every((r,i)=>r.layers.every((l,j)=>l.ev.length===shelf[i].layers[j].ev.length)));
   newRecord();layers=[{name:'x',v:.8,ev:[E(0,60,2)]}];cfg.len=24;longer();o.push(cfg.len);longer();longer();o.push(cfg.len);return o});
  assert.deepEqual(q,[96,'Already 8 bars, the longest',false,4,true,4,4,96,true,48,96])},
 async 'both hands: every song has a playable arrangement'(p){
  assert.deepEqual(await p.evaluate(()=>{setMode('build');const bad=[];BUILD.forEach((b,i)=>{bs.s=i;for(const full of[false,true]){bs.full=full;bsLoad(4);const q=part(),l=q.ev.filter(e=>e.hand==='l'),r=q.ev.filter(e=>e.hand==='r');
    if(r.length!==b.parts[3].ev.length||full&&l.length!==b.parts[1].ev.length||l.some(e=>!(e.s>=0&&e.d>0)))bad.push([b.t,full,'notes']);
    if(b.parts[2].g.some(g=>!l.some(e=>e.s===g.s)))bad.push([b.t,full,'a chord without its bass']);
    if(l.some(x=>r.some(y=>x.s<y.s+y.d&&y.s<x.s+x.d&&(x.n>=y.n||onScreen(x.n)>=onScreen(y.n)))))bad.push([b.t,full,'hands cross']);
    if(l.some((e,j)=>l[j+1]&&e.s+e.d>l[j+1].s))bad.push([b.t,full,'left overlaps'])}});return bad}),[])},
 async 'both hands: learn, play in time, shelve, read'(p){
  await p.evaluate(()=>{setMode('build');cfg.build['Ode to Joy']=3;bsLoad();window.onBeat=(gs,hit)=>{const q=[...gs],f=()=>{while(q.length&&heard()>=tr.t0+q[0].s*SD)hit(q.shift());if(q.length)setTimeout(f,4)};f()}});await p.click('#bboth');assert.match(await p.textContent('#line'),/with both hands\. Blue lights/);assert.equal(await p.evaluate(()=>bpm),57);
  // C under E: one key is not enough, and a wrong one names both hands
  assert.deepEqual(await p.evaluate(()=>{const o=[bsNow().length];noteOn(61);o.push(document.querySelector('#line').textContent);noteOn(64);o.push(bs.i,bsNow().length);noteOn(48);o.push(bs.i);return o}),[2,'That was C#. The light is on C on the left and E on the right.',0,1,1]);
  // the same letter in both hands needs two keys
  assert.deepEqual(await p.evaluate(()=>{const a=[{n:48,hand:'l'},{n:72,hand:'r'}],g=new Set(),u=new Set(),o=[];for(const n of[74,72,72,48])o.push(take(a,g,u,n),[...g].join());return o}),[0,'',2,'0r',1,'0r',2,'0r,0l']);
  assert(await p.evaluate(()=>{for(let i=0;i<200&&!bs.known;i++)part().g[bs.i].ev.forEach(e=>{noteOn(e.n);noteOff(e.n)});return bs.known}));
  await p.evaluate(()=>{setBpm(180)});await p.click('#bplay');assert.deepEqual(await p.evaluate(()=>bs.rings.map(l=>!!l.mute)),[false,true,false,true]);
  await p.evaluate(()=>onBeat(part().g,g=>g.ev.forEach(e=>{noteOn(e.n);setTimeout(()=>noteOff(e.n),120)})));await p.waitForFunction(()=>bs.st==='done',null,{timeout:15000});
  const r=await p.evaluate(()=>[bs.rings.map(l=>l.name),bs.rings[1].ev.map(e=>e.n),bs.rings[3].ev.length,cfg.build['Ode to Joy']]);assert.deepEqual(r[0],['Beat','Left hand','Chords','Right hand']);assert.deepEqual(r[1],[48,55,48,55]);assert.equal(r[2],15);assert.equal(r[3],4);
  await p.click('#bshelf');await p.evaluate(()=>{SF.sopen();setMode('score')});await p.selectOption('#slay','-2');assert.match(await p.textContent('#line'),/^Both hands, written out in C major/);
  assert.deepEqual(await p.evaluate(()=>[cfg.build['Ode to Joy'],scPair(),scMusic().staves.map(s=>s.cf+s.items.filter(i=>i.ns&&i.ns[0].first).length)]),[4,[1,3],['t15','b4']]);
  await p.click('#scread');assert.deepEqual(await p.evaluate(()=>{const o=[];noteOn(64);o.push(sc.i);noteOn(48);o.push(sc.i);sc.seq.slice(1).forEach(g=>g.ns.forEach(e=>{noteOn(e.n);noteOff(e.n)}));o.push(sc.read);return o}),[0,1,false]);assert.match(await p.textContent('#line'),/without a slip/)},
 async 'both hands: pairs found by pitch, and tonight offers them'(p){
  assert.deepEqual(await p.evaluate(()=>{layers=[{name:'Loop 1',v:1,ev:[60,64,67].map(n=>E(0,n,8))},{name:'Loop 2',v:1,ev:[E(0,74,4),E(4,72,4)]},{name:'Loop 3',v:1,ev:[E(0,40,8)]},{name:'D',v:1,ev:beat()}];const a=scPair();layers=layers.slice(1,2);const b=scPair();cfg.build={'Ode to Joy':3};cfg.nights={n:1,count:{pulse:1}};sesPlan();return[a,b,ses.steps[2].why,ses.steps[2].p]}),[[2,1],null,'Ode to Joy with both hands',4]);
  await p.evaluate(()=>{sesStart();ses.k=2;sesGo()});assert.equal(await p.evaluate(()=>bs.p),4);await p.evaluate(()=>sesNext());await p.evaluate(()=>setMode('build'));assert.equal(await p.evaluate(()=>bs.p),3);
  await p.click('#bboth');await p.click('#demo');await p.waitForTimeout(1300);assert(await p.evaluate(()=>bs.p===4&&bs.i>0));await p.click('#demo');assert(await p.evaluate(()=>bs.p===4&&bs.i===0))},
 async 'timing: measures a delay, refuses uneven taps, keeps studio apart'(p){
  await p.evaluate(()=>{window.tapAt=f=>new Promise(r=>{let i=0;const g=()=>{while(heard()+extra()>=tm.t0+i*tm.per+f(i)){fk.tx(i%2?0x90:0x99,i%2?60:36,90);i++}if(tm.st==='tap')setTimeout(g,3);else r()};g()});connect()});
  await p.click('#setb');assert.match(await p.textContent('#tm-sum'),/Bluetooth/);await p.click('#tm-go');await p.click('#tm-main');await p.evaluate(()=>tapAt(()=>.24));
  assert.match(await p.textContent('#tm-ask'),/about 2[345]\d ms late/);assert(Math.abs(await p.evaluate(()=>cfg.lag)-.245)<.02);assert.equal(await p.evaluate(()=>hist.length),0);
  await p.evaluate(()=>{tm.t0=now()-.24-(ac.outputLatency||0)});await p.keyboard.press('Space');assert.equal(await p.textContent('#tm-note'),'On time.');assert.equal(await p.evaluate(()=>tm.st),'done');
  await p.click('#tm-main');await p.evaluate(()=>tapAt(i=>[0,.3,.1,.42][i%4]));assert.match(await p.textContent('#tm-ask'),/too far apart/);assert(await p.evaluate(()=>cfg.lag>.2));
  await p.click('#tm-x');await p.evaluate(()=>{cfg.studio=true;ports()});assert.equal(await p.evaluate(()=>extra()),0);await p.evaluate(()=>tmOpen());await p.evaluate(()=>{tm.st='done';tmShow()});await p.fill('#tm-ms','80');assert.deepEqual(await p.evaluate(()=>[cfg.lagS,extra(),cfg.lag>.2]),[.08,.08,true]);
  await p.click('#tm-zero');assert.equal(await p.evaluate(()=>extra()),0);await p.click('#tm-x');await p.evaluate(()=>noteOn(60));assert.equal(await p.evaluate(()=>hist.length),1)},
 async 'timing: a delay is allowed for in lessons and recordings'(p){
  await p.evaluate(()=>{cfg.lag=.25;setMode('vinyl');setBpm(150);layers=[];window.at_=(ss,hit)=>{const q=[...ss],f=()=>{while(q.length&&heard()>=tr.t0+q[0]*SD)hit(q.shift());if(q.length)setTimeout(f,3)};f()}});await p.click('#rec');
  // the last note is still to come when the next round starts
  await p.evaluate(()=>at_([0,8,20,28,31],s=>{const n=60+s%12;noteOn(n);setTimeout(()=>noteOff(n),60)}));await p.waitForFunction(()=>layers.length===1);assert.deepEqual(await p.evaluate(()=>layers[0].ev.map(e=>e.s)),[0,8,20,28,31]);
  await p.evaluate(()=>{setMode('build');bs.s=0;bsLoad(0);setBpm(120);bsPlay();at_(part().g.map(g=>g.s),s=>pad(part().g.find(g=>g.s===s).ev[0].n))});await p.waitForFunction(()=>bs.fb);assert.equal(await p.evaluate(()=>bs.fb),'On time');await p.waitForFunction(()=>bs.st==='pressed');
  // someone always late by the same amount is pointed to the check, once
  assert.match(await p.evaluate(()=>{tm.off=[];tm.told=false;for(let i=0;i<16;i++)steady(.09);return document.querySelector('#toast').textContent}),/always about 90 ms late/);assert(await p.evaluate(()=>tm.told));
  const b=await p.evaluate(()=>[cleanSettings({lag:.2,lagS:9}).lag,cleanSettings({lag:.2,lagS:9}).lagS]);assert.deepEqual(b,[.2,undefined])},
 async 'your own songs: import, learn, record, keep, remove'(p){
  const file=(name,b)=>p.setInputFiles('#im-file',{name,mimeType:'audio/midi',buffer:b});
  const RH=[[0,76],[4,74],[8,72],[12,74],[16,76],[20,76],[24,76],[64,79],[72,77]].map(([s,n])=>[s,n,4]),LH=[[0,48,8],[8,55,8],[16,48,16],[64,43,16]],DR=[[0,36,1],[4,38,1],[8,36,1],[12,38,1]];
  await p.evaluate(()=>setMode('build'));await file('My_tune.mid',midi([{name:'Piano right',c:0,ev:RH},{name:'Piano left',c:1,ev:LH},{name:'Strings',c:2,prog:48,ev:[[0,60,16],[0,64,16]]},{name:'Drums',c:9,ev:DR}],{bpm:120}));
  await p.waitForSelector('#imp[open]');assert.deepEqual(await p.evaluate(()=>[$('#im-name').value,$('#im-r').value,$('#im-l').value]),['My tune','0','1']);assert.match(await p.textContent('#im-note'),/^5 bars, four beats to a bar, 120 beats a minute\.$/);
  await p.click('#im-name');await p.fill('#im-name','');await p.type('#im-name','Sad <b>as');assert.equal(await p.evaluate(()=>hist.length),0);await p.click('#im-add');
  assert.deepEqual(await p.evaluate(()=>[song().t,bpm,LEN,bs.p,part().g.length,bs.rings.map(l=>l.ev.length),secs(own())]),['Sad <b>as',90,64,3,7,[4,3,2,7],[0,1]]);
  // an octave away counts, a wrong key does not
  await p.evaluate(()=>noteOn(61));assert.equal(await p.evaluate(()=>bs.i),0);await p.evaluate(()=>part().g.forEach(g=>noteOn(g.ev[0].n-12)));assert(await p.evaluate(()=>bs.known));
  await p.evaluate(()=>{setBpm(180);bsPlay();const q=part().g.map(g=>[g.s,g.ev[0].n]),f=()=>{while(q.length&&heard()>=tr.t0+q[0][0]*SD){const n=q.shift()[1];noteOn(n);setTimeout(()=>noteOff(n),50)}if(q.length)setTimeout(f,3)};f()});
  await p.waitForFunction(()=>bs.st==='done');assert.deepEqual(await p.evaluate(()=>[own().at,own().ok,bs.rings[3].ev.length,bs.rings[1].ev.length]),[180,{'0:3':1},7,3]);
  assert.equal(await p.locator('#bdel').count(),0);await p.click('#bsecn');assert.deepEqual(await p.evaluate(()=>[bs.x,part().g.length,part().g[0].s]),[1,2,0]);
  await p.selectOption('#bhand',{label:'Both hands'});assert.deepEqual(await p.evaluate(()=>[bs.p,part().g[0].ev.map(e=>e.hand)]),[4,['l','r']]);
  await p.reload();await p.waitForFunction(()=>typeof mine==='object'&&mine.length===1);assert.deepEqual(await p.evaluate(()=>[mine[0].ok,mine[0].at]),[{'0:3':1},180]);
  // a backup carries the song, and an older backup without songs leaves it alone
  assert.deepEqual(await p.evaluate(()=>{const s=snapshot(),{songs,...old}=s;return[readBackup(JSON.stringify(s)).songs[0].r.length,readBackup(JSON.stringify(old)).songs]}),[9,null]);
  await p.evaluate(()=>{setMode('build');bs.s=BUILD.length;bsLoad()});await p.click('#bdel');assert.equal(await p.evaluate(()=>mine.length),1);await p.click('#bdel');assert.deepEqual(await p.evaluate(()=>[mine.length,bs.s,localStorage.getItem('piano-play-songs')]),[0,0,'[]'])},
 async 'your own songs: one track, three beats, pickups, rough and broken files'(p){
  await p.evaluate(()=>setMode('build'));const read=(...a)=>p.evaluate(b=>{const m=readMidi(new Uint8Array(b));return m&&{bar:m.bar,n:m.n,odd:m.odd,rough:m.rough,g:guess(m),gs:m.gs.map(g=>g.ev),d:m.drums.length}},[...midi(...a)]);
  const one=await read([{name:'',c:0,ev:[[0,72,4],[0,48,4],[4,74,4],[4,50,4]]}],{sig:[3,4],bpm:100});assert.deepEqual([one.bar,one.n,one.g],[12,1,['0u','0d']]);
  // a file that starts with a one-beat bar: the first full bar still starts on a bar line
  const up=await read([{name:'Melody',c:0,ev:[[0,67,4],[4,72,4],[20,74,4]]}],{sigs:[[0,1,4],[4,4,4]]});assert.deepEqual(up.gs[0].map(e=>e[0]),[12,16,32]);
  assert((await read([{name:'a',c:0,ev:[[0,60,1],[1.33,62,1],[2.67,64,1],[4,65,1]]}])).rough>.4);assert.equal((await read([{name:'a',c:0,ev:[[0,60,1]]}],{sig:[7,8]})).odd,true);
  const good=midi([{name:'a',c:0,ev:[[0,60,4],[8,64,4]]}]);
  const res=await p.evaluate(b=>{const u=new Uint8Array(b),out=[];for(let i=0;i<u.length;i++){try{readMidi(u.slice(0,i))}catch(e){if(e!==0)out.push(i+String(e))}}let x=7;for(let k=0;k<3000;k++){const v=u.slice();for(let j=0;j<4;j++){x=(x*48271)%2147483647;v[x%v.length]=x>>8}try{const m=readMidi(v);if(m)cleanSong({id:1,name:'a',bpm:clamp(m.bpm,20,400),bar:m.bar,n:m.n,r:m.gs[0]?.ev})}catch(e){if(e!==0)out.push(String(e.stack))}}return out.slice(0,3)},[...good]);assert.deepEqual(res,[]);
  await p.setInputFiles('#im-file',{name:'x.mid',mimeType:'audio/midi',buffer:Buffer.from('not music')});await p.waitForFunction(()=>/could not be read/.test($('#toast').textContent));assert.equal(await p.evaluate(()=>$('#imp').open||mine.length),0)},
 async 'moving between songs of different lengths, with a light for every pad'(p){
  for(const i of[7,4,2]){await p.evaluate(i=>{bs.s=i;bsLoad(0);swap({layers:[0,1,2,3].map(bsRing),bpm:80,len:song().len});setMode('score')},i);await p.waitForTimeout(650);await p.evaluate(i=>{bs.s=i===4?7:4;setMode('build')},i);await p.waitForTimeout(500)}
  // every pad a song uses has a place for its light
  assert.deepEqual(await p.evaluate(()=>BUILD.flatMap(b=>b.parts[0].ev.filter(e=>!Number.isFinite(padXs[e.n])))),[])},
 async 'build a song in three counts three'(p){
  await p.evaluate(()=>{setMode('build');bs.s=4;bsLoad(0);window.ck_=[];const o=click;click=(t,h)=>{ck_.push([Math.round((t-now())*0),h]);o(t,h)};setBpm(180);bsPlay()});await p.waitForFunction(()=>ck_.length>=9);
  assert.deepEqual(await p.evaluate(()=>ck_.slice(0,9).map(x=>x[1])),[true,false,false,true,false,false,true,false,false])},
 async 'sheet music: follows your loop, and reads with you'(p){
  await p.evaluate(()=>{addLayer([[0,60,4],[4,64,4],[8,67,8],[16,72,16]].map(([s,n,d])=>E(s,n,d)),'Tune');setMode('score')});assert.match(await p.textContent('#line'),/Tune, written out/);
  assert.deepEqual(await p.evaluate(()=>scMusic().staves.map(t=>t.items.map(i=>i.v)).flat()),[4,4,8,16]);
  await p.click('#scread');await p.evaluate(()=>{noteOn(62);noteOn(62)});assert(await p.evaluate(()=>kEl[60].classList.contains('hint')));await p.evaluate(()=>[48,64,67,72].forEach(n=>noteOn(n)));assert.match(await p.textContent('#line'),/2 slips/);
  await p.selectOption('#slay','1');assert.match(await p.textContent('#line'),/^Bass/);await p.evaluate(()=>{layers=[];scSay();ctl()});assert(await p.isVisible('#svinyl'))},
 async 'a session makes a record and never touches your own'(p){
  await p.evaluate(()=>{layers=[{name:'Mine',v:.5,ev:[E(3,61,2)]}];cfg.bpm=111;save();saveCfg();setMode('tonight')});const kept=()=>p.evaluate(()=>[localStorage.getItem('piano-play-loops'),JSON.parse(localStorage.getItem('piano-play')).bpm,JSON.parse(localStorage.getItem('piano-play')).len]);const a=await kept();
  await p.selectOption('#slen','1');await p.click('#sesgo');assert.equal(await p.evaluate(()=>mode),'koi');assert.match(await p.textContent('#ses'),/1 of 4.*Notes.*1:00/);
  await p.evaluate(()=>sesTick(61));assert.match(await p.textContent('#ses'),/move on when you like/);
  await p.click('#ses [data-s=next]');assert.deepEqual(await p.evaluate(()=>[mode,dr.d.id]),['drills','home-r']);await p.click('#ses [data-s=next]');assert.equal(await p.evaluate(()=>mode),'pulse');await p.click('#ses [data-s=next]');
  assert.deepEqual(await p.evaluate(()=>[mode,tr.on,layers.length,LEN,bpm]),['free',true,3,64,76]);await p.evaluate(()=>{setF(0,.33);saveCfg()});assert.deepEqual(await kept(),a);
  for(const n of[69,72,76,74]){await p.evaluate(n=>{noteOn(n);setTimeout(()=>noteOff(n),150)},n);await p.waitForTimeout(220)}
  await p.click('#mb');await p.click('#mn-g [data-m=vinyl]');assert.deepEqual(await p.evaluate(()=>[layers[0].name,bpm,LEN]),['Mine',111,32]);await p.click('#ses [data-s=back]');assert.equal(await p.evaluate(()=>layers.length),3);
  await p.click('#ses [data-s=next]');assert.match(await p.textContent('#line'),/Blue hour.*on your shelf/);
  assert.deepEqual(await p.evaluate(()=>[shelf[0].layers.map(l=>l.name),shelf[0].layers[3].ev.map(e=>e.n).sort(),layers[0].name,cfg.bpm]),[['Beat','Bass','Chords','You'],[69,72,74,76],'Mine',111]);assert.deepEqual(await kept(),a);
  await p.click('#seshear');assert(await p.evaluate(()=>mode==='shelf'&&tr.on));
  // leaving halfway, by reload, loses nothing either; and a session without playing makes no empty record
  await p.evaluate(()=>{setMode('tonight');sesPlan();ses.done=false;sesStart();ses.k=3;sesGo()});await p.reload();assert.deepEqual(await p.evaluate(()=>[layers[0].name,cfg.bpm,cfg.len,cfg.nights.n]),['Mine',111,32,1]);
  await p.evaluate(()=>{sesStart();ses.k=3;sesGo();sesNext()});assert.match(await p.textContent('#line'),/no record tonight/);assert.equal(await p.evaluate(()=>shelf.length),1)},
 async 'factory knobs and faders work untaught, and knobs that send steps'(p){
  const r=await p.evaluate(async()=>{await connect();fk.tx(0xB0,74,127);fk.tx(0xB0,73,0);fk.tx(0xB0,77,64);const a=[P.tone,layers[0].v,Math.round(P.wobble*127)];cfg.rel='main';fk.tx(0xB0,74,54);const b=P.tone;cfg.rel='alt1';fk.tx(0xB0,74,126);const c=P.tone;cfg.rel='alt2';fk.tx(0xB0,74,21);return[a,b,c,P.tone].flat().map(x=>+x.toFixed(2))});
  assert.deepEqual(r,[1,0,64,.9,.88,.93])},
 async 'keylab check: factory layout'(p){
  await p.evaluate(()=>{cfg.pads={'3:3':1};cfg.cc={'9:9':'k-tone'};setMode('koi');window.miss=JSON.stringify(cfg.stat)});await p.click('#setb');await p.click('#ck-go');await p.click('#ck-main');const ask=()=>p.textContent('#ck-ask'),tx=(...m)=>p.evaluate(m=>m.forEach(x=>fk.tx(...x)),m);
  assert.match(await ask(),/lowest/);await tx([0x90,33,80],[0x80,33,0]);assert.match(await p.textContent('#ck-note'),/one octave up.*Oct− and Oct\+/);await tx([0x90,21,80],[0x80,21,0]);assert.match(await ask(),/highest/);await tx([0x90,108,80]);await tx([0x90,60,20]);await tx([0x90,60,110]);
  await p.evaluate(()=>fk.a.inputs.get('KeyLab 88 mk3 DAW').onmidimessage({data:new Uint8Array([0x99,40,90])}));assert.match(await p.textContent('#ck-note'),/controlling a music program.*User program/);
  await tx([0x99,44,90],[0x99,36,90],[0x99,41,90]);assert.match(await ask(),/first knob/);await tx(...[...Array(12).keys()].map(i=>[0xB0,74,i*4]));await p.waitForFunction(()=>/first fader/.test(document.querySelector('#ck-ask').textContent));
  await tx([0xB0,73,10],[0xB0,73,40],[0xB0,73,70]);await p.waitForFunction(()=>/pedal/.test(document.querySelector('#ck-ask').textContent));await tx([0xB0,64,127],[0xB0,64,0]);
  assert.match(await ask(),/ready/);const rep=await p.inputValue('#ck-rep');assert.match(rep,/Keys: A0 to C8, channel 1\nStrength: soft 20, loud 110\nPads: factory.*\nKnobs: factory layout, channel 1\nFaders: factory/);
  assert.deepEqual(await p.evaluate(()=>[cfg.pads,cfg.cc,cfg.rel,JSON.stringify(cfg.stat)===miss]),[{},{},'',true]);await p.click('#ck-x');await p.evaluate(()=>{fk.tx(0x90,60,99)});assert(await p.evaluate(()=>60 in held&&!fk.a.inputs.get('KeyLab 88 mk3 DAW').onmidimessage))},
 async 'every drill is well formed, with fingers a hand can play'(p){
  const r=await p.evaluate(()=>{const bad=[],ids=new Set();DRILLS.forEach(d=>{const no=m=>bad.push(d.id+': '+m);if(ids.has(d.id))no('id twice');ids.add(d.id);if(!SKILLS.some(([k])=>k===d.k)||!LVL[d.l]||!d.t||!d.tip)no('incomplete');if(!LENS.includes(d.len)||d.ev.some(e=>e.s+e.d>d.len))no('length');
    if(d.ev[0].drum)return;const h=handsOf(d,d.ev);for(const k of['l','r']){const q=h[k],s=k==='l'?-1:1;q.forEach((g,i)=>{const a=g.ns.map(x=>[s*x.n,x.f]).sort((x,y)=>x[0]-y[0]);if(a.some(([n,f],j)=>!(f>=1&&f<=5)||j&&f<=a[j-1][1]))no('chord '+k+' '+i);if(a.length>1&&a.at(-1)[0]-a[0][0]>12)no('too wide');
      const b=q[i+1];if(!b||a.length>1||b.ns.length>1)return;const[x,y]=[g.ns[0],b.ns[0]],up=s*(y.n-x.n);if(b.s-g.s>4||!up)return;if(x.f===y.f)no(`same finger twice ${k} ${i}`);
      // fingers cross only by way of the thumb, and only by a step or two
      if(Math.sign(up)!==Math.sign(y.f-x.f)&&(x.f!==1&&y.f!==1||Math.abs(up)>5))no(`crossing ${k} ${i}`);if(d.k!=='jumps'&&d.id!=='wide-l'&&Math.sign(up)===Math.sign(y.f-x.f)&&reach(x.f,y.f,up)>7)no(`stretch ${k} ${i}: ${reach(x.f,y.f,up)}`)})}});
   return{bad,n:DRILLS.length,lv:[1,2,3,4,5].map(l=>DRILLS.filter(d=>d.l===l).length),sk:SKILLS.map(([k])=>DRILLS.filter(d=>d.k===k).length)}});
  assert.deepEqual(r.bad,[]);assert(r.n>60&&r.lv.every(x=>x>5)&&r.sk.every(x=>x>4),JSON.stringify(r))},
 async 'fingers for songs: known scales, home positions, whole chords'(p){
  const f=(ns,h)=>p.evaluate(([ns,h])=>finger(ns.map((n,i)=>({s:i*4,ns:[].concat(n)})),h).map(m=>[...m.values()].join('')).join(' '),[ns,h]);
  assert.equal(await f([60,62,64,65,67,69,71,72],'r'),'1 2 3 1 2 3 4 5');assert.equal(await f([48,50,52,53,55,57,59,60],'l'),'5 4 3 2 1 3 2 1');assert.equal(await f([64,64,65,67,67,65,64,62,60],'r'),'3 3 4 5 5 4 3 2 1');
  assert.equal(await f([[60,64,67],[59,62,67],[60,65,69]],'r'),'135 125 135');assert.equal(await f([[48,52,55]],'l'),'135');
  // every note of every song gets a finger, and the hand sits on the key to play
  const r=await p.evaluate(()=>{const bad=[];BUILD.forEach(b=>[...b.parts.slice(1),...b.two].forEach((P_,i)=>{const h=handsOf(P_,P_.ev,i===0?'l':'r');for(const k of['l','r'])h[k].forEach((g,j)=>{if(g.ns.some(x=>!(x.f>=1&&x.f<=5)))bad.push([b.t,i,j]);const o=pose({seq:h[k],i:j,show:true},k),s=k==='l'?-1:1;for(let q=o[1].tuck?3:2;q<=5;q++)if(!(s*(o[q].w-o[q-1].w)>=.45))bad.push([b.t,i,j,'fingers cross',q]);g.ns.forEach(x=>{if(!o[x.f].on)bad.push('off')})})}));return bad.slice(0,6)});assert.deepEqual(r,[])},
 async 'hands show in lessons, stay quiet where they would give the answer away, and can be turned off'(p){
  const on=()=>p.evaluate(()=>{const q=handsNow(),o={};for(const k in q)o[k]=[1,2,3,4,5].filter(f=>pose(q[k],k)[f].on);return o});
  await p.evaluate(()=>setMode('garden'));assert.deepEqual(await on(),{r:[3]});await p.waitForFunction(()=>hs.r.a>.5&&hc.getImageData(0,0,hv.width,hv.height).data.some(v=>v));
  await p.evaluate(()=>{setMode('koi');koiFill()});assert.deepEqual(await on(),{r:[]});await p.evaluate(()=>{koi.miss=2});assert.equal((await on()).r.length,1);await p.evaluate(()=>setMode('echo'));assert.deepEqual(await on(),{r:[]});
  await p.evaluate(()=>{setMode('build');bsLoad(1)});assert.deepEqual(Object.keys(await on()),['l']);await p.evaluate(()=>bsLoad(0));assert.deepEqual(await on(),{});await p.evaluate(()=>bsLoad(4));assert.deepEqual(await on(),{l:[5],r:[3]});
  const h0=await p.evaluate(()=>$('#kb').offsetHeight);await p.selectOption('#hsel','2');await p.waitForFunction(()=>!hc.getImageData(0,0,hv.width,hv.height).data.some(v=>v));assert(await p.evaluate(h=>$('#kb').offsetHeight<h,h0));await p.reload();assert.equal(await p.evaluate(()=>cfg.hands+$('#hset').value),'22');await p.evaluate(()=>{setHands(1);setMode('garden')});await p.waitForFunction(()=>hc.getImageData(0,0,hv.width,hv.height).data.some(v=>v))},
 async 'the hand is held like a hand: every playing finger reaches its key, joints stay within limits, nothing crosses'(p){
  const r=await p.evaluate(()=>{const o={n:0,miss:[],bend:[],cross:[],wrist:[]},all=[];for(const d of DRILLS)if(!d.ev[0].drum){const x=handsOf(d,d.ev);for(const h in x)if(x[h])all.push([d.id,h,x[h]])}o.d=all.length;BUILD.forEach((g,b)=>{bs.s=b;for(const n of[1,2,3,4]){bsLoad(n);const q=part(),x=buildHands();for(const h in x)if(x[h])all.push([g.t+n,h,x[h].seq??x[h]])}});o.s=all.length-o.d;
   for(const d of[1,.4])for(const[id,k,seq]of all)for(let i=0;i<seq.length;i++){const q=pose({seq,i,show:true},k);if(!q)continue;const S={a:0};moveHand(k,S,q,0);S.f.forEach(F=>{if(F)F.p=+F.on});const t=tipsOf(S,d),H=holdOf(S,d,'m',0);o.n++;if(H.wrist[1]<2||H.wrist[1]>6)o.wrist.push([id,i]);
    for(let f=1;f<=5;f++){const T=H.tips[f];if(t[f].on&&Math.hypot(T[0]-t[f].x,T[1]-t[f].y,T[2]-t[f].z)>.12)o.miss.push([id,i,f]);if(f>1&&(H.bend[f]<.2||H.bend[f]>1.95))o.bend.push([id,i,f,H.bend[f]]);if(f>2&&T[0]-H.tips[f-1][0]<.4)o.cross.push([id,i,f])}}return o});
  assert(r.d>80&&r.s>=32&&r.n>3500,JSON.stringify([r.d,r.s,r.n]));for(const k of['miss','bend','cross','wrist'])assert.equal(JSON.stringify(r[k].slice(0,12)),'[]',k+' '+JSON.stringify(r[k].slice(0,4)));
  /* an octave opens the hand, and a scale puts the thumb under before it is needed */
  assert.deepEqual(await p.evaluate(()=>{const g=(id,i)=>{const d=DRILLS.find(x=>x.id===id);return pose({seq:handsOf(d,d.ev).r,i,show:true},'r')},a=g('octave-r',0),b=g('c-r',2);return[a[5].w-a[1].w,!!b[1].tuck]}),[7,true])},
 async 'the hand moves without jumps, and the side view opens, turns and closes'(p){
  await p.evaluate(()=>{H3.force();H3.gpu.q=.34;H3.skinReady(true)});assert.equal(await p.evaluate(()=>{const F={w:20};let top=0,last=20,over=0;for(let i=0;i<90;i++){glide(F,27,1/60);top=Math.max(top,Math.abs(F.w-last));over=Math.max(over,F.w);last=F.w}return top<1&&over<27.01&&Math.abs(F.w-27)<.01}),true);
  await p.evaluate(()=>setMode('garden'));await p.waitForFunction(()=>!$('#look').hidden&&H3.gpu.gl&&lc.getImageData(0,0,lk.width,lk.height).data.some(v=>v>60));
  const b=await p.locator('#lk').boundingBox();await p.mouse.move(b.x+80,b.y+80);await p.mouse.down();await p.mouse.move(b.x+140,b.y+90);await p.mouse.up();assert(await p.evaluate(()=>look.az<-.3));
  await p.click('#lk-x');await p.waitForFunction(()=>$('#look').hidden);await p.reload();assert.equal(await p.evaluate(()=>cfg.look),false)},
 async 'without a graphics chip the hands are still drawn'(p){
  await p.evaluate(()=>{setMode('garden')});await p.waitForFunction(()=>H3.gpu.off&&hs.r.a>.5&&hc.getImageData(0,0,hv.width,hv.height).data.some(v=>v));assert.equal(await p.evaluate(()=>$('#look').hidden),true)},
 async 'a computer that cannot keep up gets the simple hands'(p){
  assert.deepEqual(await p.evaluate(()=>{const g=H3.gpu;g.off=false;g.force=false;g.gl={};const q=[];for(let i=0;i<900;i++){pace(.05);if(i%90===0)q.push(g.q)}return[g.off,q.at(-1)<.36]}),[true,true])},
 async 'drills: choose, learn, play in time, move on'(p){
  await p.evaluate(()=>{window.onBeat=(gs,hit)=>{const q=[...gs],f=()=>{while(q.length&&heard()>=tr.t0+q[0].s*SD)hit(q.shift());if(q.length)setTimeout(f,4)};f()};setMode('drills')});
  await p.selectOption('#dsk','two');await p.selectOption('#dlv','2');assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#drl .dc')].map(b=>b.dataset.d)),['mirror','hold']);await p.click('#drl .next');assert.equal(await p.textContent('h1'),'Right hand at home');assert.equal(await p.evaluate(()=>bpm),50);
  await p.evaluate(()=>noteOn(65));assert.match(await p.textContent('#line'),/That was F\. Play C with finger 1/);await p.evaluate(()=>noteOn(72));assert.match(await p.textContent('#line'),/wrong place.*lower/);
  const learn=()=>p.evaluate(()=>{for(const g of dr.d.g)g.ev.forEach(e=>{if(e.drum)pad(e.n);else{noteOn(e.n);noteOff(e.n)}})});await learn();assert.match(await p.textContent('#line'),/2 slips/);assert.equal(await p.evaluate(()=>cfg.drill['home-r']),1);
  // slower than full speed counts as in time; the best result is kept
  await p.evaluate(()=>{dr.d.bpm=170;setTempo(160)});await p.click('#dplay');await p.evaluate(()=>onBeat(dr.d.g,g=>{noteOn(g.ev[0].n);noteOff(g.ev[0].n)}));await p.waitForFunction(()=>dr.st==='done',null,{timeout:15000});assert.equal(await p.evaluate(()=>cfg.drill['home-r']),2);
  await p.click('#dfast');assert.equal(await p.evaluate(()=>bpm),170);await p.evaluate(()=>onBeat(dr.d.g,g=>{noteOn(g.ev[0].n);noteOff(g.ev[0].n)}));await p.waitForFunction(()=>dr.st==='done',null,{timeout:15000});assert.equal(await p.evaluate(()=>cfg.drill['home-r']),3);
  await p.click('#dnext');assert(await p.evaluate(()=>dr.d.id!=='home-r'&&dr.d.l===1&&dr.st==='learn'));
  // pads, and two hands on a narrow screen; your own tempo is untouched
  await p.evaluate(()=>drOpen('kick-snare'));await learn();assert.equal(await p.evaluate(()=>cfg.drill['kick-snare']),1);assert.equal(await p.evaluate(()=>cfg.bpm),96);
  await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>whites===10);await p.evaluate(()=>drOpen('mirror'));await p.evaluate(()=>{for(const g of dr.d.g)g.ev.forEach(e=>noteOn(drNote(e)))});assert.equal(await p.evaluate(()=>cfg.drill.mirror),1);
  await p.click('#demo');assert(await p.evaluate(()=>demo));await p.click('#dall');assert(await p.evaluate(()=>!dr.d&&!$('#drl').hidden&&!demo));await p.reload();assert.equal(await p.evaluate(()=>cfg.drill['home-r']),3)},
 async 'menu: every scene has a place, and search finds everything'(p){
  assert(await p.evaluate(()=>M.every(m=>SECT.some(([k])=>k===m.s))&&M.every(m=>DR[m.id]&&TT[m.id])));
  await p.click('#mb');assert.equal(await p.locator('#mn-g section:not(.go) button').count(),14);await p.click('#mn-g [data-m=touch]');assert.deepEqual(await p.evaluate(()=>[mode,mdl.open,[...document.querySelectorAll('nav button')].map(b=>b.dataset.m)]),['touch',false,['drills','echo','pulse','touch']]);
  // typing searches and never plays the piano
  const n=await p.evaluate(()=>hist.length);await p.keyboard.press('/');await p.keyboard.type('greensl');assert.equal(await p.evaluate(()=>hist.length),n);await p.keyboard.press('Enter');assert.deepEqual(await p.evaluate(()=>[mode,song().t]),['build','Greensleeves']);
  const go_=async(q,t)=>{await p.click('#mb');await p.fill('#mn-q',q);await p.click(`#mn-r button:has(strong:text-is("${t}"))`)};
  await go_('hanon left','Hanon no. 1, left hand');assert.equal(await p.evaluate(()=>mode+dr.d.id),'drillshanon1-l');await go_('scales','Scales');assert.deepEqual(await p.evaluate(()=>[dr.d,dr.k,$('#drl').hidden]),[null,'scales',false]);
  await go_('bass clef','Bass clef');assert.deepEqual(await p.evaluate(()=>[mode,cfg.koi]),['koi',2]);await go_('delay','Check my timing');assert(await p.evaluate(()=>dlg.open&&document.activeElement.id==='tm-go'));await p.click('#set-x');
  await p.click('#mb');await p.fill('#mn-q','zzz');assert.match(await p.textContent('#mn-r'),/Nothing found/);await p.click('#mn-x');
  await p.setViewportSize({width:390,height:844});await p.click('#mb');assert(await p.evaluate(()=>mdl.scrollWidth<=mdl.clientWidth))},
 async 'the panel matches a KeyLab 88: keys, pads, knobs, faders'(p){
  const n=()=>p.evaluate(()=>[$('#keys').children.length,$('#pads').children.length,$('#knobs').children.length,$('#faders').children.length]);
  assert((await n())[0]<88);await p.evaluate(()=>{cfg.cc=Object.fromEntries([73,75,79,72,80,81].map((c,i)=>['1:'+c,'f-'+i]).concat([74,71,76,77].map((c,i)=>['1:'+c,'k-'+Object.keys(P)[i]])));saveCfg()});await p.reload();await p.evaluate(()=>connect());
  assert.deepEqual(await n(),[88,12,9,9]);assert.deepEqual(await p.evaluate(()=>[cfg.cc,21 in kEl,108 in kEl]),[{},true,true]);
  // all eighteen factory controls move the one in the same place
  const r=await p.evaluate(()=>{const K=[74,71,76,77,93,18,19,16,17],F=[73,75,79,72,80,81,82,83,85];K.forEach((c,i)=>fk.tx(0xB0,c,20+i*10));F.forEach((c,i)=>fk.tx(0xB0,c,100-i*10));return[Object.values(P).map(v=>Math.round(v*127)),FV.map(v=>Math.round(v*127))]});
  assert.deepEqual(r,[[20,30,40,50,60,70,80,90,100],[100,90,80,70,60,50,40,30,20]]);
  // pads stand as on the KeyLab: the first at the lower left, four to a row
  const b=await p.evaluate(()=>[0,3,4,11].map(i=>{const r=$('#pads').children[i].getBoundingClientRect();return[r.left,r.top]}));assert(b[0][1]>b[2][1]&&b[2][1]>b[3][1]&&b[0][0]===b[2][0]&&b[1][0]===b[3][0]&&b[1][0]>b[0][0]);
  await p.click('#all');assert((await n())[0]<60);await p.click('#all');assert.equal((await n())[0],88);await p.keyboard.press('a');assert.equal(await p.evaluate(()=>hist.at(-1).n),60);
  await p.setViewportSize({width:800,height:800});await p.waitForFunction(()=>$('#keys').children.length<60);assert(await p.evaluate(()=>60 in kEl&&$('#all').hidden));
  // a pedal that arrives reversed is turned round, for the app and for the studio
  await p.evaluate(()=>{cfg.flip=true;cfg.studio=true;ports();fk.iac.log.length=0;fk.tx(0xB0,64,0)});assert.deepEqual(await p.evaluate(()=>[sus,fk.iac.log[0].d]),[true,[0xB0,64,127]]);await p.evaluate(()=>fk.tx(0xB0,64,127));assert.equal(await p.evaluate(()=>sus),false)},
 async 'every knob shapes the sound, and letting go never makes it louder'(p){
  const r=await p.evaluate(async()=>{const S=44100,out={},keep=[ac,bus,lfo,vol_,drv];
   const run=async(o,off)=>{Object.assign(P,PDEF,o);ac=new OfflineAudioContext(1,S*2,S);bus=ac.createGain();lfo=ac.createGain();drv=ac.createWaveShaper();vol_=ac.createGain();tone=ac.createBiquadFilter();rev=ac.createGain();del=ac.createGain();bus.connect(drv);drv.connect(vol_);vol_.connect(ac.destination);params();const v=synth(48,.8,0,'piano');ac.suspend(off).then(()=>{v.stop();ac.resume()});   // let go in the moment, as a hand does
    const d=(await ac.startRendering()).getChannelData(0);return(a,b)=>{let m=0;for(let i=a*S|0;i<b*S;i++)m+=d[i]*d[i];return Math.sqrt(m/(b-a)/S)}};
   const base=await run({},1);out.release=[base(.9,.99),base(1.01,1.06),base(1.6,1.9)];out.long=(await run({release:.9},1))(1.6,1.9);out.attack=[(await run({attack:.8},1.5))(0,.1),base(0,.1)];out.decay=[(await run({decay:1},1.5))(1,1.4),(await run({decay:0},1.5))(1,1.4)];
   out.sub=[(await run({sub:1},1))(.1,.5),base(.1,.5)];out.drive=[(await run({drive:1},1))(.1,.5),base(.1,.5)];FV[8]=0;out.mute=(await run({},1))(0,1);return out});
  assert(r.release[1]<=r.release[0]*1.05,'bump '+r.release);assert(r.long>r.release[2]*20);assert(r.attack[0]<r.attack[1]*.5);assert(r.decay[0]>r.decay[1]*3);assert(r.sub[0]>r.sub[1]*1.1);assert(Math.abs(r.drive[0]/r.drive[1]-1)>.1,'drive '+r.drive);assert.equal(r.mute,0)},
 async 'keylab check: other layouts, wrong port, clashes'(p){
  await p.evaluate(()=>{const d=fk.a.inputs.get('KeyLab 88 mk3 DAW');window.dx=(...m)=>d.onmidimessage({data:new Uint8Array(m)})});await p.click('#setb');await p.click('#ck-go');await p.click('#ck-main');
  await p.evaluate(()=>{dx(0x90,21,70);dx(0x90,108,70);dx(0x90,60,70);dx(0x90,60,75);dx(0x90,50,70)});assert.match(await p.textContent('#ck-note'),/just like a piano key/);
  await p.evaluate(()=>{for(const n of[60,61,62])dx(0x91,n,90);for(let i=0;i<12;i++)dx(0x91,60+i,90)});assert.match(await p.textContent('#ck-ask'),/first knob/);
  for(let i=0;i<10;i++){await p.evaluate(i=>{for(let k=0;k<10;k++)dx(0xB0,20+Math.max(0,i-1),k%4?65:66)},i);await p.waitForTimeout(560)}assert.match(await p.textContent('#ck-ask'),/first fader/);
  await p.click('#ck-skip');await p.click('#ck-skip');const rep=await p.inputValue('#ck-rep');assert.match(rep,/DAW \(switched/);assert.match(rep,/sending steps \(main\)/);assert.match(await p.textContent('#ck-note'),/nearly the same/);
  assert.deepEqual(await p.evaluate(()=>[cfg.input,Object.keys(cfg.pads).length,cfg.pads['2:60'],cfg.rel,cfg.cc['1:20'],cfg.cc['1:23'],cfg.cc['1:73']]),['KeyLab 88 mk3 DAW',12,0,'main','k-tone','k-wobble','f-0'])},
 async 'backup: round trip, undo, add records, refuses bad files'(p){
  const put=(n,s)=>p.setInputFiles('#bk-file',{name:n,mimeType:'application/json',buffer:Buffer.from(s)}),all=()=>p.evaluate(()=>[layers.map(l=>l.name),shelf.map(r=>r.name),cfg.best,cfg.bpm]);
  await p.evaluate(()=>{setMode('vinyl');setBpm(120);cfg.best=9;saveCfg();addLayer([E(0,60,4)],'Mine');addShelf({name:'First',bpm:90,len:32,layers})});await p.click('#setb');
  const[d]=await Promise.all([p.waitForEvent('download'),p.click('#bk-save')]);assert.match(d.suggestedFilename(),/^piano-play-backup-\d{4}-\d\d-\d\d\.json$/);const file=require('fs').readFileSync(await d.path(),'utf8'),a=await all();assert.equal(await p.evaluate(()=>unsaved()),0);
  await p.evaluate(()=>{layers=[];save();shelf=[];addShelf({name:'Later',bpm:80,len:32,layers:[{name:'x',v:.5,ev:[E(0,62,2)]}]});cfg.best=1;setBpm(70);saveCfg()});const b=await all();
  await put('b.json',file);await p.waitForSelector('#bk-all');assert.match(await p.textContent('#bk-msg'),/1 record, 4 loop layers/);await Promise.all([p.waitForNavigation(),p.click('#bk-all')]);assert.deepEqual(await all(),a);
  await p.click('#setb');await Promise.all([p.waitForNavigation(),p.click('#bk-undo')]);assert.deepEqual(await all(),b);
  await p.click('#setb');assert(!await p.isVisible('#bk-undo'));await put('b.json',file);await p.waitForSelector('#bk-add');await Promise.all([p.waitForNavigation(),p.click('#bk-add')]);assert.deepEqual((await all())[1],['Later','First']);assert.equal((await all())[2],1);
  await p.click('#setb');await put('x.json','{"hello":1}');await p.waitForFunction(()=>/not a Piano Play backup/.test(document.querySelector('#bk-msg').textContent));
  const o=JSON.parse(file);o.settings.koi=99;o.settings.echo={l:7};o.settings.touch='x';o.settings.nights={n:-4};o.settings.pads={'1:60':'boom'};o.loops=[{name:'<img src=x onerror="window.pwned=1">',v:1,ev:[{s:0,n:60,d:2,inst:'nope'},{s:'a',n:60,d:1},{s:2,n:60,d:1e9}]}];o.shelf=[{id:5,name:'<b>x</b>',made:'"><script>',bpm:90,len:32,layers:o.loops},{id:'evil',len:32}];
  await put('evil.json',JSON.stringify(o));await p.waitForSelector('#bk-all');await Promise.all([p.waitForNavigation(),p.click('#bk-all')]);
  for(const m of await p.evaluate(()=>M.map(m=>m.id))){await p.evaluate(m=>setMode(m),m);await p.waitForTimeout(90)}await p.evaluate(()=>{setMode('shelf');go(true)});await p.waitForTimeout(400);
  assert.deepEqual(await p.evaluate(()=>[window.pwned,layers[0].ev.length,layers[0].ev[0].inst,shelf.length,cfg.koi,Object.keys(cfg.pads).length]),[undefined,1,'piano',1,0,0])},
 async 'every scene draws without errors'(p){for(const m of await p.evaluate(()=>M.map(m=>m.id))){await p.evaluate(m=>setMode(m),m);await p.waitForTimeout(250)}},
 async 'demos run'(p){for(const m of['garden','pulse','build','free','echo','touch','match','sculpture','ableton']){await p.evaluate(m=>setMode(m),m);await p.waitForTimeout(100);await p.click('#demo');await p.waitForTimeout(1300)}},
};
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let bad=0;const all=Object.entries(T).filter(([n])=>!process.argv[2]||n.includes(process.argv[2]));
 const run=async([n,f])=>{const x=await b.newContext({viewport:{width:1280,height:860}}),p=await x.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
  try{await p.addInitScript(fake);await p.goto(URL_);await f(p);assert.deepEqual(errs,[]);console.log('ok   '+n)}catch(e){bad++;console.log('FAIL '+n+'\n     '+String(e.message).slice(0,500),errs)}await x.close()};
 /* four at a time, and the next one starts as soon as one is done. Tests that play or measure in real time follow with fewer neighbours, so they measure the app and not a busy machine */
 const exact=([n])=>/in time|clock stutters|^timing:|^build a song|^records and|^a session|songs: import|moves without jumps/.test(n),lanes=(k,q)=>Promise.all(Array.from({length:k},async()=>{while(q.length)await run(q.shift())}));
 await lanes(4,all.filter(x=>!exact(x)));await lanes(2,all.filter(exact));
 await b.close();process.exit(bad?1:0)})();
