"use strict";
/* MIDI in from the controller, MIDI out to Ableton or an Arturia instrument */
const GM=[36,38,42,46,39,37,45,50,70,56,49,55];        // General MIDI drum notes, in pad order
const KCC={tone:74,space:91,echo:93,wobble:1,attack:73,decay:75,release:72,sub:12,drive:13};          // sent when an on-screen knob moves
let midi=null,inPorts=[],outPort=null,teach=null;
/* what a KeyLab mk3 sends from a User program, by the manual: nine knobs, then nine faders. Used until something else is taught. */
const FACT={74:'k-tone',71:'k-space',76:'k-echo',77:'k-wobble',93:'k-attack',18:'k-decay',19:'k-release',16:'k-sub',17:'k-drive',73:'f-0',75:'f-1',79:'f-2',72:'f-3',80:'f-4',81:'f-5',82:'f-6',83:'f-7',85:'f-8'};
/* an older check could store part of the factory layout as if it were taught, which would leave the other controls silent */
if(Object.entries(cfg.cc).every(([id,t])=>FACT[id.split(':')[1]]===t))cfg.cc={};
const target_=(c,a)=>cfg.cc[key(c,a)]||(Object.keys(cfg.cc).length?undefined:FACT[a]);
/* endless knobs can send steps instead of positions, in three codings */
const step=(v,m)=>m==='main'?v-64:m==='alt2'?v-16:v>63?v-128:v;
const isLoop=p=>/\bIAC\b/i.test(p.name||'');
/* Sound Match compares two built-in sounds, so it never plays through Studio sound */
const studio=()=>cfg.studio&&!!outPort&&mode!=='match';
const clocking=()=>studio()&&cfg.clock;
/* t is in the app's audio time; MIDI wants the page clock */
/* Where the audio clock sits on the MIDI clock. One reading can lag when the computer is busy, but never lead,
   so the smallest gap of the last two seconds is the true one. A gap that jumps means the audio was paused. */
const gap_={w:[],off:null};
function clockGap(){
 if(!ac)return performance.now()-now()*1000;
 const g=performance.now()-now()*1000;if(gap_.w.length&&g-Math.min(...gap_.w)>300){gap_.w=[];gap_.off=null}gap_.w.push(g);if(gap_.w.length>80)gap_.w.shift();
 const m=Math.min(...gap_.w);return gap_.off=gap_.off==null||Math.abs(m-gap_.off)>60?m:gap_.off+clamp(m-gap_.off,-1,1)}
function send(bytes,t){if(!outPort)return;try{outPort.send(bytes,t==null?0:Math.max(0,t*1000+(gap_.off??clockGap())))}catch(e){}}
function panic(){for(let c=0;c<16;c++){send([0xB0|c,64,0]);send([0xB0|c,123,0])}Object.keys(held).forEach(n=>noteOff(+n))}
async function connect(){
 if(!navigator.requestMIDIAccess){midiStatus('This browser has no MIDI support. Open the app in Chrome or Edge.');return}
 try{midi=await navigator.requestMIDIAccess()}catch(e){midiStatus('Chrome blocked MIDI access. Click the icon left of the address bar and allow MIDI, then try again.');return}
 midi.onstatechange=ports;ports();
}
function ports(){
 if(!midi)return;
 const ins=[...midi.inputs.values()].filter(p=>p.state!=='disconnected'),outs=[...midi.outputs.values()].filter(p=>p.state!=='disconnected');
 ins.forEach(p=>{p.onmidimessage=null});
 // The KeyLab shows up as several ports. The DAW ones carry remote-control messages, not notes. IAC would feed our own notes back.
 let pick=ins.filter(p=>p.name===cfg.input);
 if(!pick.length){const real=ins.filter(p=>!isLoop(p)),kl=real.filter(p=>/keylab|arturia/i.test(p.name)),main=kl.filter(p=>!/daw|mcu|hui|din|thru|alv/i.test(p.name));pick=(main.length?main:kl.length?kl:real).slice(0,1)}
 inPorts=pick;inPorts.forEach(p=>{p.onmidimessage=onMidi});
 const old=outPort;outPort=outs.find(p=>p.name===cfg.out)||outs.find(isLoop)||null;
 if(old&&old!==outPort)Object.keys(held).forEach(n=>noteOff(+n));
 midiStatus(inPorts.length?`Connected to ${inPorts[0].name}.`:'No controller found. Check the USB cable, then press Connect again.');
 setupLists(ins,outs);if(ck.on)ckListen();buildKeys();
}
const key=(c,n)=>c+':'+n;
function onMidi({data}){
 const s=data[0];if(s>=0xF0)return;
 const c=(s&15)+1,k=s>>4,a=data[1],v=k===11&&a===64&&cfg.flip?127-data[2]:data[2]||0;
 if(teach&&teachStep(k,c,a,v))return;
 if(k===9&&v>0){const p=cfg.pads[key(c,a)];if(p!=null)pad(p,v/127);else if(c===10&&!Object.keys(cfg.pads).length)pad(((a-36)%12+12)%12,v/127);else noteOn(a,v/127);return}
 if(k===8||k===9){noteOff(a);return}
 if(k===11&&a===64){sus=v>=64;if(!sus){pend.forEach(x=>x.stop());pend=[]}}
 if(k===11){const m=target_(c,a);if(m){audio();stopDemo();m[0]==='k'?setK(m.slice(2),cfg.rel?clamp(P[m.slice(2)]+step(v,cfg.rel)/100,0,1):v/127,true):setF(+m.slice(2),v/127)}
  else if(a!==64&&mode==='sculpture')say(`Your controller sent control ${a}, value ${v}. Use Set up to teach the app which knob or fader this is.`)}
 // pedal, wheels, pressure and knobs go on to the instrument untouched
 if(studio()&&cfg.fwd&&(k===10||k===11||k===13||k===14)&&!(k===10&&cfg.pads[key(c,a)]!=null))send([k<<4|cfg.chKeys-1,a,...(data.length>2?[v]:[])]);
}
/* teaching: hit or move each control in turn */
function startTeach(kind){
 if(!inPorts.length){teachSay('Connect the controller first.');return}
 teach=kind==='pads'?{kind,i:0,got:{},items:PADS.map((n,i)=>[i,`Hit pad ${i+1} (${n.toLowerCase()})`])}
  :{kind,i:0,got:{},items:[...Object.keys(P).map((k,i)=>['k-'+k,`Turn knob ${i+1} (${k})`]),...FV.map((_,i)=>['f-'+i,`Move fader ${i+1}`])]};
 teachAsk();
}
function teachAsk(){const t=teach;if(t.i<t.items.length)return teachSay(`${t.items[t.i][1]}. ${t.i+1} of ${t.items.length}.`,true);
 if(Object.keys(t.got).length){if(t.kind==='pads')cfg.pads=t.got;else cfg.cc=t.got;saveCfg()}teach=null;teachSay(t.kind==='pads'?'Pads learned.':'Knobs and faders learned.')}
function teachStep(k,c,a,v){
 const t=teach,id=key(c,a);
 if(t.kind==='pads'){if(k===9&&v>0&&!(id in t.got)){t.got[id]=t.items[t.i][0];t.i++;teachAsk()}return k===8||k===9}
 if(k===11&&a!==64&&!(id in t.got)){t.got[id]=t.items[t.i][0];t.i++;teachAsk()}
 return k===11;
}
