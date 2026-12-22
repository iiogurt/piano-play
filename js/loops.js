"use strict";
/* transport: two bars, 32 steps */
let SD=60/cfg.bpm/4,LOOP=SD*32;const tr={on:false,t0:0,step:0};
function setBpm(b){b=clamp(b,50,180);const p=(now()-tr.t0)/SD;cfg.bpm=b;SD=60/b/4;LOOP=SD*32;if(tr.on)tr.t0=now()-p*SD;saveCfg()}
const E=(s,n,d=2.5,x={})=>({s,n,d,inst:'piano',...x}),D=(s,n)=>({s,n,drum:true,d:.3}),two=a=>a.concat(a.map(e=>({...e,s:e.s+16})));
const beat=()=>two([0,4,8,12].map(s=>D(s,0)).concat([4,12].map(s=>D(s,1)),[2,6,10,14].map(s=>D(s,2))));
const bassL=()=>[[0,45],[6,45],[8,45],[14,43],[16,41],[22,41],[24,43],[30,43]].map(([s,n])=>E(s,n,2.2,{inst:'bass'}));
const chordL=()=>[[0,[57,60,64]],[16,[53,57,60]],[24,[55,59,62]]].flatMap(([s,c])=>c.map(n=>E(s,n,s?7:14,{inst:'pad'})));
let layers=[{name:'Beat',v:.8,ev:beat()},{name:'Bass',v:.8,ev:bassL()},{name:'Chords',v:.8,ev:chordL()}];
try{const s=JSON.parse(localStorage.getItem('piano-play-loops'));if(Array.isArray(s)&&s.every(l=>Array.isArray(l.ev)))layers=s}catch(e){}
const save=()=>{try{localStorage.setItem('piano-play-loops',JSON.stringify(layers))}catch(e){}};
let hist=[],rec=null;
function go(on){audio();if(on===tr.on)return;tr.on=on;tr.t0=now()+.1;tr.step=0;if(!on)rec=null;if(clocking())send([on?0xFA:0xFC],on?tr.t0-.005:now());ctl()}
const phase=()=>tr.on?Math.max(0,(now()-tr.t0)/LOOP)%1:0;
const playEv=(e,t,v,ch)=>e.drum?drum(e.n,t,v):voice(e.n,.7,t,e.inst,e.d*SD,v,ch);
const heard=()=>now()-(ac?.outputLatency||0);
function collect(a,b,t0){return hist.filter(h=>h.t>=a&&h.t<b).map(h=>({s:((Math.round((h.t-t0)/SD)%32)+32)%32,n:h.n,drum:h.drum,inst:h.inst,d:clamp(Math.round((h.d||.4)/SD*4)/4,.25,32)}))}
function addLayer(ev,name){
 if(layers.length>=6){toast('The record is full. Undo a layer first.');return false}
 layers.push({name:name||(ev.every(e=>e.drum)?'Drums ':'Loop ')+(layers.length+1),v:.8,ev});save();faders();ctl();return true}
function fire(s,t){
 if(mode==='ableton'){
  if(s%16===0){let c=false;trk.forEach(k=>{if(k.q!=null){k.play=k.q;k.q=null;c=true}});if(c)setTimeout(()=>{if(mode==='ableton')live()},Math.max(0,(t-now())*1000))}
  trk.forEach((k,i)=>{const c=k.play>=0&&k.clips[k.play];if(c)c.ev.forEach(e=>e.s===s&&playEv(e,t,.8,cfg.chL[i]))});return}
 if(mode==='critters'){
  const b=s%16;if(b%4===0&&ac){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=b?900:1300;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.04);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.05)}
  LES.forEach((l,i)=>{if(!l.st.includes(b))return;const w=Math.max(0,(t-now())*1000);
   if(i<cr.k){drum(l.p,t,.7);setTimeout(()=>{cr.j[l.p]=1},w)}
   else if(i===cr.k&&demo)setTimeout(()=>pad(l.p,.8,true),w)});return}
 if(s===0&&rec){if(rec.on){const ev=collect(rec.t-.1,rec.t+LOOP-.1,rec.t);rec=null;if(ev.length)addLayer(ev)&&say('Pressed onto the record. Record another layer, or change its volume with a fader.');else say('That pass was silent. Press Record and play when the needle comes round.');ctl()}
  else{rec={on:true,t};say('Recording. Play until the record comes round.');ctl()}}
 layers.forEach((l,i)=>{if(!l.mute)l.ev.forEach(e=>e.s===s&&playEv(e,t,l.v,cfg.chL[i]))});
}
function pump(){
 if(!tr.on)return;if(now()-tr.t0-tr.step*SD>1)tr.step=Math.ceil((now()-tr.t0)/SD);
 while(tr.t0+tr.step*SD<now()+.12){const t=tr.t0+tr.step*SD;if(clocking())for(let i=0;i<6;i++)send([0xF8],t+i*SD/6);fire(tr.step%32,t);tr.step++}
}
/* A worker keeps time, because Chrome slows page timers down when you switch to Ableton. */
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)'],{type:'text/javascript'})));w.onmessage=pump;w.onerror=()=>setInterval(pump,25)}catch(e){setInterval(pump,25)}

/* standard MIDI file: one track per loop layer */
function midiFile(ls){
 const vl=n=>{const o=[n&127];while(n>>=7)o.unshift(n&127|128);return o},be=(n,k)=>Array.from({length:k},(_,i)=>n>>(8*(k-1-i))&255),str=x=>[...x].map(q=>q.charCodeAt(0)&127);
 const chunk=(id,b)=>[...str(id),...be(b.length,4),...b],us=Math.round(6e7/cfg.bpm),END=32*120;
 const tk=(l,i)=>{const m=[];l.ev.forEach(e=>{const ch=(e.drum?cfg.chDrums:cfg.chL[i])-1,n=e.drum?GM[e.n]:e.n,a=e.s*120,b=Math.min(END,a+Math.max(20,Math.round(e.d*120)));m.push([a,1,[0x90|ch,n,Math.max(1,Math.round(l.v*110))]],[b,0,[0x80|ch,n,0]])});
  m.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);let t=0;const nm=str(l.name),o=[0,255,3,nm.length,...nm];m.forEach(([a,,d])=>{o.push(...vl(a-t),...d);t=a});return chunk('MTrk',[...o,...vl(END-t),255,47,0])};
 return new Uint8Array([...chunk('MThd',[0,1,...be(ls.length+1,2),1,224]),...chunk('MTrk',[0,255,81,3,...be(us,3),0,255,88,4,4,2,24,8,0,255,47,0]),...ls.flatMap(tk)]);
}
function exportMidi(){if(!layers.length)return toast('Record a layer first.');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([midiFile(layers)],{type:'audio/midi'}));a.download='piano-play-loop.mid';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Saved piano-play-loop.mid. Drag it into Ableton.')}
