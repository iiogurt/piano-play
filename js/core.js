"use strict";
const VERSION='0.14.0';
const $=s=>document.querySelector(s),TAU=Math.PI*2,rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],nm=n=>NN[n%12];
const DARK='#151214',IVORY='#f2ece1',SERIF='Bodoni Moda';
const M=[
{id:'tonight',s:'today',name:'Tonight',sub:'A short session',g:'#141a2b',acc:'#e6cf9a'},
{id:'drills',s:'practise',name:'Drills',sub:'One skill at a time',g:'#1b211d',acc:'#b9c79a'},
{id:'koi',s:'read',name:'Koi Pond',sub:'Read notes',g:'#0e2829',acc:'#dd7452'},
{id:'garden',s:'songs',name:'Song Garden',sub:'Learn songs',g:'#271a2b',acc:'#dba3aa'},
{id:'echo',s:'practise',name:'Echo',sub:'Play by ear',g:'#0f1f2b',acc:'#9cc3d9'},
{id:'pulse',s:'practise',name:'Pulse',sub:'Drum pads',g:'#1e1b1a',acc:'#dcb473'},
{id:'touch',s:'practise',name:'Touch',sub:'Soft and loud',g:'#1f2830',acc:'#e3b98f'},
{id:'build',s:'songs',name:'Build a Song',sub:'Part by part',g:'#2a1d18',acc:'#e0a884'},
{id:'vinyl',s:'create',name:'Loop Vinyl',sub:'Make loops',g:'#35141a',acc:'#dcb473'},
{id:'free',s:'create',name:'Free Play',sub:'Improvise',g:'#1c1730',acc:'#b9a9e8'},
{id:'score',s:'read',name:'Sheet Music',sub:'See what you played',g:'#2b211d',acc:'#dba98f'},
{id:'shelf',s:'create',name:'Record Shelf',sub:'Your music',g:'#21160f',acc:'#dcb473'},
{id:'sculpture',s:'sound',name:'Sound Sculpture',sub:'Know your KeyLab',g:'#151a2e',acc:'#aab6ea'},
{id:'match',s:'sound',name:'Sound Match',sub:'Shape a sound',g:'#22182c',acc:'#d3a6dc'},
{id:'ableton',s:'sound',name:'Ableton Studio',sub:'Learn Live Lite',g:'#20262a',acc:'#93bcc0'}];
const PADS=['Kick','Snare','Hat','Open hat','Clap','Rim','Low tom','High tom','Shaker','Cowbell','Crash','Zap'];
const LC=['#dcb473','#93bcc0','#d1919c','#aebf93','#aea2cf','#ece5d8'],PC=[...LC,...LC];
let mode='tonight',prev=null,wipe=1,W=0,H=0,T=0,time=0,demo=false,start=innerWidth<700?60:48,whites=15;

/* the nine knobs, left to right */
const PDEF={tone:.7,space:.3,echo:.1,wobble:.05,attack:0,decay:.5,release:.3,sub:0,drive:0},P={...PDEF};
/* faders 1 to 6 are loop layers, the last three mix what you play and everything together. .8 is normal */
const FV=[.8,.8,.8,.5,.5,.5,.8,.8,.8],FN=['Pads','Keys','Master'];
let full=false,oct=60;


/* saved settings and progress */
const cfg={bpm:96,len:32,build:{},echo:{},touch:{},match:0,nights:{},studio:false,out:'',input:'auto',fwd:true,clock:true,chKeys:1,chDrums:10,chL:[2,3,4,5,6,7],pads:{},cc:{},rel:'',backed:0,lag:0,lagS:0,flip:false,wide:0,hands:0,look:true,drill:{},koi:0,best:0,stat:{},songs:{},real:false,done:[]};
try{const o=JSON.parse(localStorage.getItem('piano-play'));if(o&&typeof o==='object')for(const k in cfg)if(typeof o[k]===typeof cfg[k]&&Array.isArray(o[k])===Array.isArray(cfg[k]))cfg[k]=o[k]}catch(e){}
/* your own record, set aside while a session plays its backing. Nothing may be saved over it meanwhile. */
/* a step is a sixteenth note. The length of a record also says how it counts: these three have three beats to a bar, the rest four */
const LENS=[24,32,48,64,96,128,192],barOf=n=>[24,48,96].includes(n)?12:16;
let held_=null;
/* set while a backup is being restored, so nothing saves over it before the page reloads */
let frozen=false;
const saveCfg=()=>{if(frozen)return;try{localStorage.setItem('piano-play',JSON.stringify(held_?{...cfg,bpm:held_.bpm,len:held_.len}:cfg))}catch(e){}};
/* checks for anything read from storage or a file */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),fin=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,pick_=(o,f)=>Object.fromEntries(Object.entries(isObj(o)?o:{}).filter(([k,v])=>f(k,v)));
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function opts(el,list,val){el.replaceChildren(...list.map(([v,t])=>{const o=new Option(t,v);o.selected=v===val;return o}))}
