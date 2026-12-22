"use strict";
/* ---------- Timing: tap along with a click, and the app learns how late you hear it ---------- */
const tim=$('#tim'),TM_WARM=4,TM_NEED=12,tm={on:false,st:'',per:.75,t0:0,k:0,n:0,raw:[],try:[],id:0,told:false,off:[]};
const med=a=>{const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2},tmMs=()=>Math.round(extra()*1000);
const tmAsk=s=>{$('#tm-ask').textContent=s},tmNote=(s='')=>{$('#tm-note').textContent=s};
function tmSum(){const v=tmMs();$('#tm-sum').textContent=v?`The app allows for ${Math.abs(v)} ms ${v>0?'of delay':'of playing ahead'}${studio()?' with Studio sound':''}. Check again when you change speakers or headphones.`:'If “early” and “late” feel unfair, your speakers or headphones may add a delay, above all with Bluetooth. Tap along with a click for a few seconds, and the app allows for it.'}
function tmSet(v){v=Math.round(clamp(v,-.1,.5)*1000)/1000;cfg[studio()?'lagS':'lag']=v;saveCfg();tm.told=false;tm.off=[]}
function tmShow(){
 const r=tm.st==='done';$('#tm-dots').hidden=r;$('#tm-strip').hidden=!r;$('#tm-fine').hidden=!r;$('#tm-zero').hidden=!r;$('#tm-tap').hidden=!['tap','done'].includes(tm.st);$('#tm-main').hidden=tm.st==='tap';$('#tm-main').textContent=r||tm.st==='odd'?'Measure again':'Start the click';$('#tm-x').textContent=r?'Done':'Close';
 $('#tm-ms').value=tmMs();$('#tm-out').textContent=tmMs()+' ms'}
function tmDraw(by=extra()){
 const all=[...tm.raw.map(x=>[x,'']),...tm.try.map(x=>[x,'now'])],box=$('#tm-strip span');while(box.children.length>all.length)box.lastChild.remove();while(box.children.length<all.length)box.append(document.createElement('i'));
 all.forEach(([x,c],i)=>{const el=box.children[i];el.className=c;el.style.left=clamp(50+(x-by)/.6*50,1,99)+'%'})}
function tmOpen(){
 audio();stopDemo();if(tr.on)go(false);dlg.close();Object.assign(tm,{on:true,st:'',raw:[],try:[],n:0});
 tmAsk('Use the speakers or headphones you practise with. When the click starts, tap along with it: any key, any pad, or the space bar.');tmNote(`Don’t look, just listen. It takes sixteen taps.${studio()?' The click plays through your studio instrument, so choose a sound that starts sharply, like a piano.':''}`);
 $('#tm-dots').innerHTML='<i></i>'.repeat(TM_WARM+TM_NEED);tmShow();tim.showModal()}
function tmStart(){
 audio();clearInterval(tm.id);Object.assign(tm,{st:'tap',t0:now()+.6,k:0,n:0,raw:[],try:[]});$('#tm-dots').querySelectorAll('i').forEach(x=>x.classList.remove('on'));tmAsk('Tap along with the click.');tmNote('');tmShow();$('#tm-tap').focus();
 tm.id=setInterval(()=>{while(tm.t0+tm.k*tm.per<now()+.15){const t=tm.t0+tm.k++*tm.per;if(studio())voice(84,.8,t,'pluck',.08);else{click(t,true);click(t,true)}}},25)}
/* how far after the click a tap came, before any correction: from 200 ms ahead to 550 ms behind */
function tmRaw(t){const d=(((t-tm.t0-(ac?.outputLatency||0))%tm.per)+tm.per)%tm.per;return d>tm.per-.2?d-tm.per:d}
function tmTap(){
 if(tm.st!=='tap'&&tm.st!=='done')return;const d=tmRaw(now());
 if(tm.st==='done'){tm.try.push(d);if(tm.try.length>8)tm.try.shift();const x=d-extra();tmNote(Math.abs(x)<.06?'On time.':x<0?'A touch early.':'A touch late.');return tmDraw()}
 if(now()<tm.t0-.2)return;$('#tm-dots').children[tm.n]?.classList.add('on');if(tm.n++>=TM_WARM)tm.raw.push(d);if(tm.raw.length>=TM_NEED)tmDone()}
function tmDone(){
 const m=med(tm.raw),spread=med(tm.raw.map(x=>Math.abs(x-m))),ms=Math.round(m*1000);
 if(spread>.045){clearInterval(tm.id);tm.st='odd';tmAsk('Those taps were too far apart to measure.');tmNote('Nothing was changed. Listen to a few clicks first, then join in when you feel the beat.');return tmShow()}
 tmSet(m);tm.st='done';tmAsk(Math.abs(ms)<25?'Your timing was already right.':ms>0?`You hear the click about ${ms} ms late. The app now allows for it.`:`You tap about ${-ms} ms ahead of the click. The app now allows for it.`);
 tmNote('Keep tapping to try it. The blue lines should land on the click.');tmShow();tmDraw(0);requestAnimationFrame(()=>requestAnimationFrame(()=>tmDraw()))}
function tmStop(){tm.on=false;tm.st='';clearInterval(tm.id)}
/* a steady lean in one direction is more likely the equipment than the player, so say so once */
function steady(off){
 if(demo||tm.told)return;tm.off.push(off);if(tm.off.length>16)tm.off.shift();if(tm.off.length<16)return;const m=med(tm.off);
 if(Math.abs(m)>.055&&med(tm.off.map(x=>Math.abs(x-m)))<.03){tm.told=true;toast(`You are always about ${Math.round(Math.abs(m)*1000)} ms ${m>0?'late':'early'}. That may be your speakers. Try Check my timing in Set up.`,7000)}}
$('#tm-go').onclick=tmOpen;$('#tm-main').onclick=tmStart;$('#tm-x').onclick=()=>{tmStop();tim.close()};tim.onclose=tmStop;
$('#tm-tap').onpointerdown=e=>{e.preventDefault();tmTap()};
$('#tm-zero').onclick=()=>{tmSet(0);tmShow();tmDraw();tmNote('Back to zero.')};
$('#tm-ms').oninput=e=>{tmSet(e.target.value/1000);$('#tm-out').textContent=tmMs()+' ms';tmDraw()};
for(const k of['keydown','keyup'])tim.addEventListener(k,e=>{if(e.code!=='Space'||!['tap','done'].includes(tm.st))return;e.preventDefault();if(k==='keydown'&&!e.repeat)tmTap()});
