"use strict";
/* the Set up window */
const dlg=$('#set');
addEventListener('DOMContentLoaded',()=>careUi());
function midiStatus(s){$('#mstat').textContent=s;if(ck.on)ckStatus(s)}
function teachSay(s,on){$('#teach').textContent=s;$('#t-skip').hidden=!on}
function setupLists(ins=[],outs=[]){
 opts($('#min'),[['auto','Find it for me'],...ins.map(p=>[p.name,p.name])],ins.some(p=>p.name===cfg.input)?cfg.input:'auto');
 opts($('#mout'),outs.length?[...(outPort?[]:[['','Choose a destination']]),...outs.map(p=>[p.name,p.name+(isLoop(p)?' (recommended)':'')])]:[['','Nothing found yet']],outPort?.name||'');
 soundUi();
}
function soundUi(){
 $('#s-in').checked=!cfg.studio;$('#s-st').checked=cfg.studio;$('#stu').hidden=!cfg.studio;$('#fwd').checked=cfg.fwd;$('#clk').checked=cfg.clock;
 $('#setb').classList.toggle('live',studio());$('#setb').textContent=studio()?'Studio sound on':cfg.studio?'Studio sound waiting':'Set up';
}
const CH=[['chKeys','Your playing'],['chDrums','Drums'],...[0,1,2,3,4,5].map(i=>[i,'Loop layer '+(i+1)])];
$('#chs').innerHTML=CH.map(([k,t])=>`<label>${t}<select id="ch-${k}">${Array.from({length:16},(_,i)=>`<option${(typeof k==='number'?cfg.chL[k]:cfg[k])===i+1?' selected':''}>${i+1}</option>`).join('')}</select></label>`).join('');
$('#chs').onchange=e=>{const k=e.target.id.slice(3),v=+e.target.value;panic();if(k in cfg)cfg[k]=v;else cfg.chL[+k]=v;saveCfg()};
$('#setb').onclick=()=>{stopDemo();soundUi();careUi();tmSum();dlg.showModal()};
$('#set-x').onclick=()=>dlg.close();
dlg.onclose=()=>{teach=null;teachSay('')};
$('#conn').onclick=()=>{audio();connect()};
$('#min').onchange=e=>{cfg.input=e.target.value;saveCfg();ports()};
$('#mout').onchange=e=>{panic();cfg.out=e.target.value;saveCfg();ports()};
dlg.addEventListener('change',async e=>{
 if(e.target.name==='snd'){audio();panic();cfg.studio=e.target.value==='st';saveCfg();if(cfg.studio&&!midi)await connect();soundUi();tmSum()}
 if(e.target.id==='fwd'){panic();cfg.fwd=e.target.checked;saveCfg()}
 if(e.target.id==='clk'){if(tr.on&&studio())send([e.target.checked?0xFA:0xFC]);cfg.clock=e.target.checked;saveCfg()}
});
$('#test').onclick=()=>{audio();if(!studio())return midiStatus('No destination yet. Follow One-time setup on your Mac, below.');[60,64,67].forEach((n,i)=>voice(n,.8,now()+i*.18,'piano',.5));midiStatus(`Sent three notes to ${outPort.name}. If you hear nothing, check that your instrument listens to it.`)};
$('#panic').onclick=panic;
$('#t-pads').onclick=()=>startTeach('pads');$('#t-ctl').onclick=()=>startTeach('ctl');
$('#t-skip').onclick=()=>{if(teach){teach.i++;teachAsk()}};
$('#t-reset').onclick=()=>{cfg.pads={};cfg.cc={};cfg.rel='';cfg.flip=false;teach=null;saveCfg();teachSay('Forgotten. Pads, knobs and faders are back to the factory layout.')};
addEventListener('pagehide',()=>{if(tr.on&&clocking())send([0xFC]);panic()});
/* a jump list, made from the headings, so new sections appear in it by themselves */
$('#set-j').innerHTML=[...dlg.querySelectorAll('h3')].map((h,i)=>{h.id='sh-'+i;return`<button class="soft" data-h="${i}">${h.textContent}</button>`}).join('');
$('#set-j').onclick=e=>{const b=e.target.closest('button');if(b)$('#sh-'+b.dataset.h).scrollIntoView({behavior:rm?'auto':'smooth'})};
$('#hset').value=cfg.hands;$('#hset').onchange=e=>setHands(+e.target.value);
$('#ver').textContent='Version '+VERSION;
setupLists();
// reconnect by itself if you already allowed MIDI
navigator.permissions?.query({name:'midi'}).then(p=>{if(p.state==='granted')connect()}).catch(()=>{});
