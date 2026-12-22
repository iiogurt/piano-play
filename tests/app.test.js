// Drives the app in Chromium with a simulated KeyLab and IAC port.  Run: node tests/app.test.js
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
 async 'keeps looping when another window is in front'(p){
  await p.evaluate(async()=>{await connect();cfg.studio=true;setMode('vinyl');go(true);window.requestAnimationFrame=()=>0;const s=setInterval(()=>{},1e9);for(let i=0;i<=s;i++)clearInterval(i);fk.iac.log.length=0});
  await p.waitForTimeout(1500);assert(await p.evaluate(()=>fk.iac.log.length)>40)},
 async 'teaches pads, knobs and faders and remembers them'(p){
  await p.evaluate(()=>connect());
  const r=await p.evaluate(()=>{startTeach('pads');for(let i=0;i<12;i++){fk.tx(0x91,40+i,99);fk.tx(0x81,40+i,0)}startTeach('ctl');for(let i=0;i<10;i++){fk.tx(0xB0,80+i,50);fk.tx(0xB0,80+i,60)}
   fk.tx(0x91,43,99);const pd=hist.at(-1);fk.tx(0xB0,80,127);fk.tx(0xB0,84,0);fk.tx(0x90,43,99);const key=hist.at(-1);fk.tx(0x80,43,0);return{pd,key,tone:P.tone,v:layers[0].v,teach}});
  assert.equal(r.pd.n,3);assert(r.pd.drum);assert(!r.key.drum);assert.equal(r.tone,1);assert.equal(r.v,0);assert.equal(r.teach,null);
  await p.reload();assert.equal(await p.evaluate(()=>cfg.pads['2:43']),3)},
 async 'exports a valid MIDI file'(p){
  await p.evaluate(()=>setMode('vinyl'));const[d]=await Promise.all([p.waitForEvent('download'),p.click('#exp')]);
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
  for(const lv of[0,1,2,3]){await p.selectOption('#lvl',''+lv);const ok=await p.evaluate(()=>{for(let i=0;i<30;i++){const f=koi.q[0];if(!(f.n in kEl))return false;noteOn(f.n);noteOff(f.n)}return true});assert(ok);await p.waitForTimeout(700);if(shots)await p.screenshot({path:`${shots}/koi${lv}.png`})}
  assert.equal(await p.evaluate(()=>cfg.best),30);
  await p.evaluate(()=>{const f=koi.q[0];noteOn(f.n+12);noteOff(f.n+12)});assert.match(await p.textContent('#line'),/wrong octave/);
  await p.evaluate(()=>setMode('garden'));for(let i=0;i<5;i++){await p.selectOption('#song',''+i);await p.evaluate(()=>{const S=SONGS[gd.s];while(gd.i<S.n.length){const n=S.n[gd.i][0];noteOn(n);noteOff(n)}})}
  assert.equal(await p.evaluate(()=>Object.keys(cfg.songs).length),5)},
 async 'real Live checklist'(p){
  await p.evaluate(()=>setMode('ableton'));await p.click('#real');for(const i of[0,1,2])await p.click('#rl-'+i);
  for(const k of'asdfg')await p.keyboard.press(k);assert(await p.isChecked('#rl-3'));await p.waitForTimeout(900);if(shots)await p.screenshot({path:shots+'/real.png'});
  await p.click('#setb');await p.click('#s-st');if(shots)await p.screenshot({path:shots+'/set.png'})},
 async 'demos run'(p){for(const m of['garden','critters','creature','ableton']){await p.evaluate(m=>setMode(m),m);await p.waitForTimeout(100);await p.click('#demo');await p.waitForTimeout(2500)}},
};
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let bad=0;const all=Object.entries(T);
 const run=async([n,f])=>{const x=await b.newContext({viewport:{width:1280,height:860}}),p=await x.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
  try{await p.addInitScript(fake);await p.goto(URL_);await f(p);assert.deepEqual(errs,[]);console.log('ok   '+n)}catch(e){bad++;console.log('FAIL '+n+'\n     '+String(e.message).slice(0,500),errs)}await x.close()};
 while(all.length)await Promise.all(all.splice(0,3).map(run));
 await b.close();process.exit(bad?1:0)})();
