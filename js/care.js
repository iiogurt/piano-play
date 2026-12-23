"use strict";
/* ---------- KeyLab check: touch a few things, see what works, set up what does not ---------- */
const chk=$('#chk'),CKS=['low','high','soft','loud','pads','knobs','faders','pedal'];
const ck={on:false,i:-1,r:{},cc:{},q:null,learn:null,tm:0,other:{}};
const USER='On the KeyLab, press Prog and choose a User program.';
$('#ck-map').innerHTML=`<div class="c"><div class="p">${'<i></i>'.repeat(12)}</div><div class="m"><div class="k">${'<i></i>'.repeat(9)}</div><div class="f">${'<i></i>'.repeat(9)}</div></div></div><div class="y">${(()=>{let w=0;return Array.from({length:88},(_,i)=>nm(i+21).length>1?`<i class="b" style="left:${(w-.32)/52*100}%"></i>`:(w++,'<i></i>')).join('')})()}</div>`;
const ckEl={p:[...$('#ck-map .p').children],k:[...$('#ck-map .k').children],f:[...$('#ck-map .f').children],y:[...$('#ck-map .y').children]},padCell=i=>ckEl.p[[8,9,10,11,4,5,6,7,0,1,2,3][i]];   // sound 1 is the lower left pad
const flash=el=>{if(!el)return;el.classList.add('hot');setTimeout(()=>el.classList.remove('hot'),180)};
const ckNote=(s='')=>{$('#ck-note').textContent=s},ckAsk=s=>{$('#ck-ask').textContent=s};
function ckStatus(s){if(ck.i<0){ckNote(inPorts.length?'':s);if(inPorts.length&&midi)ckStep(0)}else if(ck.i<CKS.length&&!inPorts.length)ckNote('The KeyLab was disconnected. Plug it back in to go on.')}
function ckBtn(main,skip){$('#ck-main').hidden=!main;$('#ck-main').textContent=main||'';$('#ck-skip').hidden=!skip;$('#ck-skip').textContent=skip||''}
function ckOpen(){audio();stopDemo();if(tr.on)go(false);dlg.close();Object.assign(ck,{on:true,i:-1,r:{},cc:{},learn:null,other:{},known:{}});Object.values(ckEl).flat().forEach(x=>x.classList.remove('ok','want'));$('#ck-rep').hidden=true;$('#ck-map').hidden=false;
 $('#ck-n').textContent='Before you start';ckAsk(`Plug the KeyLab in with its USB cable. ${USER}`);ckNote('That is where its pads, knobs and faders send what this app expects.');ckBtn('Start the check','');chk.showModal()}
/* listen to every port, so a message on the wrong one can be explained */
function ckListen(){if(!midi)return;for(const p of midi.inputs.values())if(!isLoop(p)&&p.state!=='disconnected')p.onmidimessage=e=>ckMsg(p,e.data)}
function ckWant(){Object.values(ckEl).flat().forEach(x=>x.classList.remove('want'));const s=CKS[ck.i],L=ck.learn;
 if(L){const id=L.items[L.i];(L.kind==='pads'?padCell(id):id[0]==='k'?ckEl.k[Object.keys(P).indexOf(id.slice(2))]:ckEl.f[+id.slice(2)])?.classList.add('want')}
 else if(s==='low')ckEl.y[0].classList.add('want');else if(s==='high')ckEl.y[87].classList.add('want');else if(s==='pads')ckEl.p.forEach(x=>x.classList.add('want'));else if(s==='knobs')ckEl.k[0].classList.add('want');else if(s==='faders')ckEl.f[0].classList.add('want')}
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth'];
function ckStep(i){
 clearTimeout(ck.tm);ck.i=i;ck.learn=null;ck.cc={};ck.pads=[];ck.ped=[];const s=CKS[i];if(!s)return ckEnd();
 $('#ck-n').textContent=`Step ${i+1} of ${CKS.length}`;ckNote('');ckBtn('','Skip this step');
 ckAsk({low:'Press the lowest key on the keyboard.',high:'Press the highest key.',soft:'Play one note as softly as you can.',loud:'Now play one note loudly.',pads:'Hit any three different pads.',knobs:'Turn the first knob on the left, slowly, about half a turn to the right.',faders:'Move the first fader on the left up and down.',pedal:'Press the sustain pedal, then let it go.'}[s]);
 if(s==='pedal')ckBtn('','I have no pedal');ckWant()}
const ckNext=()=>ckStep(ck.i+1);
function ckMsg(port,data){
 const st=data[0];if(st>=0xF0||!ck.on)return;const c=(st&15)+1,k=st>>4,a=data[1],v=data[2]||0,s=CKS[ck.i],on=k===9&&v>0;if(!s)return;
 if(!inPorts.includes(port)){
  if(on&&(s==='low'||s==='high')){cfg.input=port.name;saveCfg();ck.r.moved=port.name;ports()}
  else{if(on||k===11){ck.other[port.name]=(ck.other[port.name]||0)+1;if(['pads','knobs','faders'].includes(s))ckNote(`That went to “${port.name}”, which is for controlling a music program. ${USER} Then try again.`)}return}}
 if(on){drumOrKey(c,a,v)}
 if(s==='low'||s==='high'){if(!on||c===10)return;ck.r.keyCh=c;ck.r[s]=a;
  const want=s==='low'?21:108,d=a-want,is88=/88/.test(port.name);
  if(d&&is88){ck.r.shift=d;ckNote(Math.abs(d)>24||Math.abs(d)>12&&d%12?`That was ${nm(a)}${Math.floor(a/12)-1}. Press the very ${s==='low'?'lowest':'highest'} key, at the end of the keyboard.`:d%12===0?`The keyboard is shifted ${Math.abs(d/12)===1?'one octave':Math.abs(d/12)+' octaves'} ${d>0?'up':'down'}. Press Oct− and Oct+ together to reset it, then press the key again.`:'The keyboard is transposed. Press Transp− and Transp+ together to reset it, then press the key again.');return}
  if(is88)delete ck.r.shift;return ckNext()}
 if(s==='soft'||s==='loud'){if(!on||c===10)return;ck.r[s]=v;return ckNext()}
 if(ck.learn)return ckLearn(k,c,a,v);
 if(s==='pads'){
  if(k===11&&a!==64){ck.r.pads='send controls, not notes';return ckNote(`That pad sends a control instead of a note. ${USER} Then try again.`)}
  if(!on)return;if(c===ck.r.keyCh&&c!==10){ck.r.pads=`share channel ${c} with the keys`;return ckNote('That arrived just like a piano key, so the app cannot tell it from one. If it was a pad: hold Settings, tap the pad, and set its MIDI channel to 10. Or choose another User program.')}
  if(!ck.pads.some(x=>x[1]===a))ck.pads.push([c,a]);if(ck.pads.length<3)return;
  if(ck.pads.every(x=>x[0]===10)){cfg.pads={};saveCfg();ck.r.pads='factory layout, channel 10';ckEl.p.forEach(x=>x.classList.add('ok'));return ckNext()}
  return ckTeach('pads')}
 if(s==='knobs'||s==='faders'){if(k!==11||a===64)return;const id=key(c,a);(ck.cc[id]??=[]).push(v);ckMove(s==='knobs'?ckEl.k[0]:ckEl.f[0],v,ck.cc[id],s==='knobs');
  clearTimeout(ck.tm);ck.tm=setTimeout(()=>{const[id,vs]=most();if(vs.length<(s==='knobs'?8:3))return ckNote('A little further.');
   const a=+id.split(':')[1],ch=+id.split(':')[0];if(s==='knobs'){ck.r.rel=ck.rel=coding(vs)}
   /* any control of the factory layout will do, in case another one was touched first */
   if(FACT[a]?.[0]===s[0]){ck.known[s]=Object.fromEntries(Object.entries(FACT).filter(([,t])=>t[0]===s[0]).map(([n,t])=>[key(ch,n),t]));ck.r[s]=`factory layout, channel ${ch}`;(s==='knobs'?ckEl.k:ckEl.f).forEach(x=>x.classList.add('ok'));ckKeep();ckNext()}
   else ckTeach(s)},450);return}
 if(s==='pedal'){if(k!==11||a!==64)return;ck.ped.push(v>=64);if(ck.ped.length===1)ckNote(ck.ped[0]?'Good. Now let it go.':'');if(ck.ped.length>1&&ck.ped.includes(true)&&ck.ped.includes(false)){cfg.flip=!ck.ped[0];saveCfg();ck.r.pedal=cfg.flip?'works, reversed by the KeyLab and corrected here':'works';ckNext()}}
}
/* show and sound what was touched, without disturbing the scene behind */
function drumOrKey(c,a,v){const p=cfg.pads[key(c,a)]??(c===10?((a-36)%12+12)%12:null);if(p!=null&&CKS[ck.i]==='pads'||c===10){kit(p??0,now(),v/127);flash(padCell(p??0))}else{synth(a,v/127,now(),'piano',.35);flash(ckEl.y[a-21])}}
function ckMove(el,v,vs,knob){if(!el)return;const rel=knob&&coding(vs);el.style.setProperty('--v',rel?clamp((+el.style.getPropertyValue('--v')||.5)+step(v,rel)/100,0,1):v/127)}
/* a position never arrives twice running, while a knob that sends steps repeats the same few values */
function coding(vs){if(vs.length<6)return'';const same=vs.filter((v,i)=>i&&v===vs[i-1]).length/(vs.length-1),all=f=>vs.every(f);if(same<.3)return'';return all(v=>Math.abs(v-64)<=8&&v!==0)?'main':all(v=>v<=8||v>=120)?'alt1':all(v=>Math.abs(v-16)<=8)?'alt2':''}
const most=()=>Object.entries(ck.cc).sort((a,b)=>b[1].length-a[1].length)[0]||['',[]];
/* anything but the factory layout is learned control by control */
function ckTeach(kind){
 ck.learn={kind,i:0,got:{},items:kind==='pads'?PADS.map((_,i)=>i):kind==='knobs'?Object.keys(P).map(k=>'k-'+k):FV.map((_,i)=>'f-'+i)};ck.cc={};
 if(kind!=='pads')ck.wait=now()+.3;ckLearnAsk('This is not the factory layout, so show me each one once.')}
function ckLearnAsk(note=''){const L=ck.learn;if(L.i>=L.items.length)return ckLearned();const x=L.items[L.i];
 ckAsk(L.kind==='pads'?`Hit the pad you want for ${PADS[x].toLowerCase()}.`:L.kind==='knobs'?`Turn the ${ORD[L.i]} knob from the left, about half a turn.`:`Move the ${ORD[L.i]} fader from the left.`);$('#ck-n').textContent=`Step ${ck.i+1} of ${CKS.length}, ${L.i+1} of ${L.items.length}`;ckNote(note);ckBtn('Skip the rest','Skip this one');ckWant()}
function ckLearn(k,c,a,v){const L=ck.learn,id=key(c,a),x=L.items[L.i];
 if(L.kind==='pads'){if(k!==9||!v||id in L.got||c===ck.r.keyCh&&c!==10)return;L.got[id]=x;padCell(x).classList.add('ok');L.i++;return ckLearnAsk()}
 if(k!==11||a===64||id in L.got)return;(ck.cc[id]??=[]).push(v);const el=L.kind==='knobs'?ckEl.k[L.i]:ckEl.f[L.i];ckMove(el,v,ck.cc[id],L.kind==='knobs');
 clearTimeout(ck.tm);ck.tm=setTimeout(()=>{const[id,vs]=most();if(ck.learn!==L||vs.length<3)return;L.got[id]=x;el.classList.add('ok');ck.cc={};L.i++;ckLearnAsk()},450)}
function ckLearned(){clearTimeout(ck.tm);const L=ck.learn,n=Object.keys(L.got).length;
 if(n){ck.r[L.kind]=`${n} learned: ${Object.entries(L.got).map(([id,x])=>`${L.kind==='pads'?PADS[x]:x.slice(2).replace(/^\d$/,d=>+d+1)} ${id}`).join(', ')}`;
  if(L.kind==='pads'){const old=Object.fromEntries(Object.entries(cfg.pads).filter(([,t])=>!Object.values(L.got).includes(t)));cfg.pads={...old,...L.got};saveCfg()}else{ck.known[L.kind]=L.got;ckKeep()}}
 ckNext()}
/* store knobs and faders together: nothing at all when both are factory, otherwise every one by name */
function ckKeep(){
 const kn=ck.known.knobs,fa=ck.known.faders,fact=m=>m&&Object.entries(m).every(([id,t])=>FACT[id.split(':')[1]]===t)&&Object.keys(m).length>3;if(kn)cfg.rel=ck.rel||'';
 const cur=Object.keys(cfg.cc).length?cfg.cc:Object.fromEntries(Object.entries(FACT).map(([n,t])=>[key(ck.r.keyCh||1,n),t])),keep=(f,m)=>m||Object.fromEntries(Object.entries(cur).filter(([,t])=>t[0]===f));
 cfg.cc=(fact(kn)||!kn&&!Object.keys(cfg.cc).length)&&(fact(fa)||!fa&&!Object.keys(cfg.cc).length)?{}:{...keep('k',kn),...keep('f',fa)};saveCfg()}
const nn=n=>n==null?'not tested':nm(n)+(Math.floor(n/12)-1);
function ckAdvice(){const r=ck.r,o=[];
 if(r.shift)o.push('The keyboard is still shifted. Press Oct− and Oct+ together, and Transp− and Transp+ together.');
 if(r.soft!=null&&r.loud!=null&&r.loud-r.soft<25)o.push('Soft and loud came out nearly the same. On the KeyLab, open Settings and check that the keyboard’s velocity curve is not Fixed.');
 if(/share|controls/.test(r.pads||'')||!r.pads&&Object.keys(ck.other).length)o.push(`The pads are not ready yet. ${USER} Then run this check again.`);
 return o}
function ckEnd(){
 ck.i=CKS.length;const r=ck.r,adv=ckAdvice(),miss=['low','high','soft','loud','pads','knobs','faders'].filter(k=>r[k]==null),ua=navigator.userAgent.match(/(Edg|Chrome)\/(\d+)/);ckWant();
 $('#ck-n').textContent='Finished';ckAsk(adv.length?'Nearly there.':miss.length?'What you tested works.':'Your KeyLab is ready.');ckNote(adv.join(' ')||(cfg.flip&&r.pedal?'Your pedal arrives reversed, so the app now turns it round. Other programs will still hear it backwards. To cure that, press Settings on the KeyLab, open Pedals, then Pedal Calibration, and run this check again.':'')||(miss.length?'You skipped some steps. You can run the check again at any time.':'Everything you touched reached the app, and the settings are saved.'));
 const rep=[`Piano Play ${VERSION}, ${ua?(ua[1]==='Edg'?'Edge ':'Chrome ')+ua[2]:'other browser'}, ${/Mac/.test(navigator.userAgent)?'Mac':'not a Mac'}`,`Listening to: ${inPorts[0]?.name||'nothing'}${r.moved?' (switched during the check)':''}`,`All ports: ${midi?[...midi.inputs.values()].filter(p=>!isLoop(p)).map(p=>p.name).join(', '):'none'}`,
  `Keys: ${nn(r.low)} to ${nn(r.high)}, channel ${r.keyCh||'?'}${r.shift?`, shifted by ${r.shift}`:''}`,`Strength: soft ${r.soft??'not tested'}, loud ${r.loud??'not tested'}`,`Pads: ${r.pads||'not tested'}`,`Knobs: ${r.knobs||'not tested'}${r.rel?`, sending steps (${r.rel})`:''}`,`Faders: ${r.faders||'not tested'}`,`Pedal: ${r.pedal||'not tested'}`,`Timing: ${Math.round(cfg.lag*1000)} ms, with Studio sound ${Math.round(cfg.lagS*1000)} ms`,...Object.entries(ck.other).map(([n,k])=>`Also received ${k} messages on: ${n}`)].join('\n');
 $('#ck-rep').value=rep;$('#ck-rep').hidden=false;$('#ck-map').hidden=true;ckBtn('Copy the report','Check again')}
$('#ck-go').onclick=ckOpen;
$('#ck-main').onclick=async()=>{
 if(ck.i<0){ckNote('Looking for the KeyLab. If Chrome asks, allow MIDI.');await connect();if(midi)ckListen();return}
 if(ck.learn)return ckLearned();const t=$('#ck-rep');try{await navigator.clipboard.writeText(t.value);ckNote('Copied. Paste it wherever you want to share it.')}catch(e){t.focus();t.select();ckNote('Press Command and C to copy the selected text.')}};
$('#ck-skip').onclick=()=>{if(ck.i>=CKS.length)return ckOpen();if(ck.learn){clearTimeout(ck.tm);ck.cc={};ck.learn.i++;return ckLearnAsk()}ckNext()};
/* the browser reports the closing a moment later, so hand the controller back first */
function ckStop(){if(!ck.on)return;ck.on=false;clearTimeout(ck.tm);if(midi)ports()}
$('#ck-x').onclick=()=>{ckStop();chk.close()};
chk.onclose=ckStop;

/* ---------- Backup: everything you made and learned, in one file ---------- */
const unsaved=()=>shelf.filter(r=>r.id>cfg.backed).length;
const snapshot=()=>({app:'piano-play',format:1,version:VERSION,saved:new Date().toISOString(),settings:held_?{...cfg,bpm:held_.bpm,len:held_.len}:cfg,loops:held_?held_.layers:layers,shelf,songs:mine});
const contents=b=>`${plural(b.shelf.length,'record')}, ${b.songs?.length?plural(b.songs.length,'imported song')+', ':''}${plural(b.loops.length,'loop layer')} and ${plural(b.settings.nights?.n||0,'finished evening')}`;
function careUi(){$('#bk-sum').textContent=`You have ${contents(snapshot())}. They are kept only in this browser, and clearing its data deletes them.${unsaved()?` ${plural(unsaved(),'record')} not in a backup yet.`:''}`;let u=null;try{u=localStorage.getItem('piano-play-undo')}catch(e){}$('#bk-undo').hidden=!u;$('#bk-ask').hidden=true;$('#bk-msg').textContent=''}
function saveBackup(){
 cfg.backed=Math.max(0,...shelf.map(r=>r.id));saveCfg();const a=document.createElement('a'),d=new Date();a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));
 a.download=`piano-play-backup-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast(`Saved ${a.download}.`);return a.download}
/* a file can come from anywhere, so only known things in known ranges get through */
function cleanEv(e){if(!isObj(e)||!whole(e.s,0,191)||!fin(e.d,0,192))return null;if(e.drum)return whole(e.n,0,11)?{s:e.s,n:e.n,drum:true,d:e.d}:null;return whole(e.n,21,108)?{s:e.s,n:e.n,d:Math.max(.25,e.d),inst:Object.hasOwn(KIT,e.inst)?e.inst:'piano'}:null}
const cleanLayers=(a,len)=>(Array.isArray(a)?a:[]).slice(0,6).filter(l=>isObj(l)&&Array.isArray(l.ev)).map((l,i)=>({name:typeof l.name==='string'?l.name.slice(0,40):'Loop '+(i+1),v:fin(l.v,0,1)?l.v:.8,...(l.mute===true?{mute:true}:{}),ev:l.ev.slice(0,3000).map(cleanEv).filter(e=>e&&e.s<len)}));
function cleanSettings(o){
 const r={},put=(k,ok)=>{if(ok(o[k]))r[k]=o[k]},titles=[...SONGS,...BUILD].map(s=>s.t);
 put('bpm',v=>fin(v,50,180));put('len',v=>LENS.includes(v));for(const k of['studio','fwd','clock','real','flip','look'])put(k,v=>typeof v==='boolean');for(const k of['out','input'])put(k,v=>typeof v==='string'&&v.length<120);
 for(const k of['chKeys','chDrums'])put(k,v=>whole(v,1,16));put('chL',v=>Array.isArray(v)&&v.length===6&&v.every(x=>whole(x,1,16)));put('rel',v=>['','main','alt1','alt2'].includes(v));put('backed',v=>fin(v,0,1e14));for(const k of['lag','lagS'])put(k,v=>fin(v,-.1,.5));put('wide',v=>whole(v,0,2));put('hands',v=>whole(v,0,2));r.drill=pick_(o.drill,(k,v)=>DRILLS.some(d=>d.id===k)&&whole(v,1,3));put('koi',v=>whole(v,0,LV.length-1));put('best',v=>whole(v,0,1e6));put('match',v=>whole(v,0,MR.length-1));put('done',v=>Array.isArray(v)&&v.length<30&&v.every(x=>x==null||typeof x==='boolean'));
 r.pads=pick_(o.pads,(k,v)=>/^\d{1,2}:\d{1,3}$/.test(k)&&whole(v,0,11));r.cc=pick_(o.cc,(k,v)=>/^\d{1,2}:\d{1,3}$/.test(k)&&Object.values(FACT).includes(v));
 r.stat=Object.fromEntries(Object.entries(pick_(o.stat,(k,v)=>/^[tb]\d{2,3}[sf]?$/.test(k)&&isObj(v)&&whole(v.r,0,1e6)&&whole(v.m,0,1e6)&&fin(v.ms,0,1e5))).map(([k,v])=>[k,{r:v.r,m:v.m,ms:v.ms}]));
 r.songs=pick_(o.songs,(k,v)=>titles.includes(k)&&whole(v,0,1e6));r.build=pick_(o.build,(k,v)=>titles.includes(k)&&whole(v,0,4));
 const four=a=>Array.isArray(a)&&a.length===EL.length&&a.every(x=>whole(x,0,12));if(isObj(o.echo)&&whole(o.echo.l,0,EL.length-1)&&four(o.echo.n)&&four(o.echo.best))r.echo={l:o.echo.l,n:o.echo.n,best:o.echo.best};
 if(isObj(o.touch)&&fin(o.touch.lo,0,1)&&fin(o.touch.hi,0,1))r.touch={lo:o.touch.lo,hi:o.touch.hi,set:o.touch.set===true,ok:pick_(o.touch.ok,(k,v)=>/^[1-9]$/.test(k)&&v===1)};
 if(isObj(o.nights)&&whole(o.nights.n,0,1e5))r.nights={n:o.nights.n,count:pick_(o.nights.count,(k,v)=>M.some(m=>m.id===k)&&whole(v,0,1e6))};return r}
function readBackup(text){
 let o;try{o=JSON.parse(text)}catch(e){return null}if(!isObj(o)||o.app!=='piano-play'||!isObj(o.settings)||!Array.isArray(o.shelf)||!Array.isArray(o.loops))return null;if(o.format!==1)return'newer';
 const settings=cleanSettings(o.settings),ids=new Set();return{saved:new Date(o.saved),settings,loops:cleanLayers(o.loops,settings.len||32),songs:Array.isArray(o.songs)?o.songs.slice(0,500).map(cleanSong).filter(Boolean):null,
  shelf:o.shelf.slice(0,2000).filter(r=>isObj(r)&&whole(r.id,1,1e14)&&!ids.has(r.id)&&ids.add(r.id)&&LENS.includes(r.len)&&fin(r.bpm,30,240)).map(r=>({id:r.id,made:/^\d{4}-\d\d-\d\d$/.test(r.made)?r.made:'2026-01-01',name:(typeof r.name==='string'&&r.name.trim().slice(0,40))||'Record',bpm:r.bpm,len:r.len,layers:cleanLayers(r.layers,r.len)})).filter(r=>r.layers.length)}}
/* write all of it or none of it, and keep what was here so it can come back */
function putBackup(b,undo){
 const KS=['piano-play','piano-play-loops','piano-play-shelf','piano-play-songs','piano-play-undo'],old=KS.map(k=>localStorage.getItem(k)),neu=[b.settings,b.loops,b.shelf,b.songs||mine].map(x=>JSON.stringify(x)),before=JSON.stringify(snapshot());
 try{neu.forEach((v,i)=>localStorage.setItem(KS[i],v));undo?localStorage.removeItem(KS[4]):localStorage.setItem(KS[4],before)}
 catch(e){old.forEach((v,i)=>{try{v==null?localStorage.removeItem(KS[i]):localStorage.setItem(KS[i],v)}catch(e){}});$('#bk-msg').textContent='This browser has no room for that backup. Nothing was changed.';return}
 frozen=true;try{sessionStorage.setItem('restored',undo?'Your music and progress are back as they were.':'Your backup is restored.')}catch(e){}location.reload()}
let bk=null;
$('#bk-save').onclick=()=>{const n=saveBackup();careUi();$('#bk-msg').textContent=`Saved ${n} to your downloads. Keep a copy somewhere other than this Mac.`};
$('#bk-open').onclick=()=>$('#bk-file').click();
$('#bk-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('#bk-ask').hidden=true;bk=f.size>3e7?null:readBackup(await f.text());
 if(!bk||bk==='newer'){$('#bk-msg').textContent=bk?'That backup comes from a newer version of Piano Play. Reload the page to update, then try again.':'That is not a Piano Play backup. Nothing was changed.';return}
 const d=isNaN(bk.saved)?'':` from ${bk.saved.toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}`;$('#bk-msg').textContent=`This backup${d} holds ${contents(bk)}. You can add the records and songs you do not have, or replace everything here with it.`;$('#bk-ask').hidden=false};
$('#bk-add').onclick=()=>{const ids=new Set(shelf.map(r=>r.id)),more=bk.shelf.filter(r=>!ids.has(r.id)),has=new Set(mine.map(x=>x.id)),songs=(bk.songs||[]).filter(x=>!has.has(x.id));if(!more.length&&!songs.length){$('#bk-ask').hidden=true;$('#bk-msg').textContent='You already have all of its records and songs.';return}const s=snapshot();putBackup({settings:s.settings,loops:s.loops,shelf:[...shelf,...more].sort((a,b)=>b.id-a.id),songs:[...mine,...songs]})};
$('#bk-all').onclick=()=>putBackup(bk);
$('#bk-no').onclick=()=>{bk=null;careUi()};
$('#bk-undo').onclick=()=>{let b=null;try{b=readBackup(localStorage.getItem('piano-play-undo'))}catch(e){}if(b&&b!=='newer')putBackup(b,true);else $('#bk-msg').textContent='There is nothing to undo.'};
try{const m=sessionStorage.getItem('restored');if(m){sessionStorage.removeItem('restored');setTimeout(()=>toast(m),600)}}catch(e){}
