"use strict";
/* built-in sounds */
let ac,bus,drv,vol_,tone,rev,del,lfo,an,anD;
const now=()=>ac?ac.currentTime:performance.now()/1000;
function audio(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 ac=new (window.AudioContext||window.webkitAudioContext)();
 const out=ac.createDynamicsCompressor();vol_=ac.createGain();out.connect(vol_);vol_.connect(ac.destination);
 an=ac.createAnalyser();an.fftSize=256;anD=new Uint8Array(128);out.connect(an);
 bus=ac.createGain();bus.gain.value=.75;tone=ac.createBiquadFilter();drv=ac.createWaveShaper();bus.connect(drv);drv.connect(tone);tone.connect(out);
 const len=ac.sampleRate*2.2,ir=ac.createBuffer(2,len,ac.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
 const cv=ac.createConvolver();cv.buffer=ir;rev=ac.createGain();tone.connect(rev);rev.connect(cv);cv.connect(out);
 const dl=ac.createDelay(1),fb=ac.createGain();dl.delayTime.value=.47;fb.gain.value=.4;del=ac.createGain();tone.connect(del);del.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(out);
 const o=ac.createOscillator();o.frequency.value=5;lfo=ac.createGain();o.connect(lfo);o.start();params();
}
function params(p=P){if(!ac)return;tone.frequency.value=250*Math.pow(60,p.tone);rev.gain.value=p.space*1.1;del.gain.value=p.echo*.8;lfo.gain.value=p.wobble*90;vol_.gain.value=FV[8]/.8;
 if(drv.amt!==p.drive){drv.amt=p.drive;drv.curve=p.drive<.02?null:Float32Array.from({length:513},(_,i)=>{const k=1+p.drive*14;return Math.tanh(k*(i/256-1))/Math.tanh(k)*(1-p.drive*.45)})}}
const KIT={piano:[['triangle',1,.5],['sine',2,.16],['sine',3.01,.06]],bass:[['sawtooth',.5,.26],['sine',.5,.4]],pluck:[['square',1,.16],['triangle',2,.2]],pad:[['sawtooth',1,.09],['sawtooth',1.006,.09],['sine',.5,.2]]};
function synth(n,v,t,inst,dur,vol=1){
 if(!ac)return{stop(){}};
 const g=ac.createGain(),f=ac.createBiquadFilter(),fr=440*Math.pow(2,(n-69)/12);
 f.frequency.value=inst==='bass'?700:inst==='pad'?1500:900+v*5200;f.connect(g);g.connect(bus);
 const a=(inst==='pad'?.18:.005)+P.attack*P.attack*1.5,rel=.03+.667*P.release*P.release,pk=Math.max(.001,v*vol*.6),dc={piano:2.4,bass:1.2,pluck:.5,pad:9}[inst]*4**(P.decay*2-1);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(pk*.04,t+a+dc);
 const os=[...KIT[inst],...(P.sub>.02?[['sine',.5,P.sub*.5]]:[])].map(([ty,m,l])=>{const o=ac.createOscillator(),og=ac.createGain();o.type=ty;o.frequency.value=fr*m;og.gain.value=l;lfo.connect(o.detune);o.connect(og);og.connect(f);o.start(t);o.stop(t+12);return o});
 const stop=x=>{g.gain.cancelAndHoldAtTime?g.gain.cancelAndHoldAtTime(x):g.gain.cancelScheduledValues(x);g.gain.setTargetAtTime(.0001,x,rel);os.forEach(o=>o.stop(x+Math.max(.8,rel*8)))};
 if(dur)stop(t+dur);
 return{stop:()=>stop(now())};
}
let nb;
function kit(i,t,vol=1){
 if(!ac)return;
 if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1}
 const env=(v,d)=>{const g=ac.createGain();g.gain.setValueAtTime(Math.max(.001,v*vol),t);g.gain.exponentialRampToValueAtTime(.001,t+d);g.connect(bus);return g};
 const nz=(ty,f,v,d)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=nb;q.type=ty;q.frequency.value=f;s.connect(q);q.connect(env(v,d));s.start(t);s.stop(t+d)};
 const tn=(ty,a,b,v,d)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.6);o.connect(env(v,d));o.start(t);o.stop(t+d)};
 [()=>tn('sine',150,45,1,.35),()=>{nz('highpass',1500,.5,.18);tn('triangle',220,140,.4,.12)},()=>nz('highpass',8000,.3,.05),()=>nz('highpass',7000,.3,.35),()=>nz('bandpass',1400,.9,.16),()=>tn('square',820,780,.2,.04),()=>tn('sine',130,75,.8,.35),()=>tn('sine',230,140,.7,.28),()=>nz('highpass',5000,.2,.1),()=>{tn('square',560,555,.15,.22);tn('square',845,840,.12,.22)},()=>nz('highpass',4000,.45,1),()=>tn('sawtooth',1800,80,.25,.25)][i]();
}


/* every sound goes through these two: Studio sound sends MIDI, otherwise the built-in synth plays */
function voice(n,v,t,inst,dur,vol=1,ch=cfg.chKeys){
 if(!studio())return synth(n,v,t,inst,dur,vol);
 if(!dur&&!cfg.fwd)return{stop(){}};
 send([0x90|ch-1,n,clamp(Math.round(v*vol*127),1,127)],t);
 const off=x=>send([0x80|ch-1,n,0],x);
 if(dur)off(t+dur);
 return{stop:()=>off(now())};
}
function drum(i,t,vol=1,byHand=false){
 if(!studio())return kit(i,t,vol);
 if(byHand&&!cfg.fwd)return;
 send([0x90|cfg.chDrums-1,GM[i],clamp(Math.round(vol*110),1,127)],t);send([0x80|cfg.chDrums-1,GM[i],0],t+.1);
}
