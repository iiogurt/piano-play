"use strict";
const VERSION='0.2.0';
const $=s=>document.querySelector(s),TAU=Math.PI*2,rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],nm=n=>NN[n%12];
const DARK='#221a26';
const M=[
{id:'koi',name:'Koi Pond',sub:'Read notes',g:'#0b6871',ink:'#fff',acc:'#ff7a55'},
{id:'garden',name:'Song Garden',sub:'Learn songs',g:'#ffc9c4',ink:'#4a1030',acc:'#ff8fb0'},
{id:'critters',name:'Beat Critters',sub:'Drum pads',g:'#ffcb1f',ink:DARK,acc:'#ff6b4a'},
{id:'vinyl',name:'Loop Vinyl',sub:'Make loops',g:'#f4553a',ink:'#fff',acc:'#ffd23e'},
{id:'creature',name:'Sound Creature',sub:'Know your KeyLab',g:'#2a45e0',ink:'#fff',acc:'#ffa3cf'},
{id:'ableton',name:'Ableton Studio',sub:'Learn Live Lite',g:'#dcdcd6',ink:'#1d1d1d',acc:'#ff9f2e'}];
const PADS=['Kick','Snare','Hat','Open hat','Clap','Rim','Low tom','High tom','Shaker','Cowbell','Crash','Zap'];
const PC=['#ff6b4a','#5aa9ff','#ff9ed2','#7fd6b8','#c79bff','#ffa62b','#ff6b4a','#5aa9ff','#ff9ed2','#7fd6b8','#c79bff','#ffa62b'];
const LC=['#ffd23e','#7fd6ff','#ff9ed2','#9be8b4','#c9a6ff','#ffffff'];
let mode='koi',prev=null,wipe=1,wx=0,wy=0,W=0,H=0,T=0,time=0,demo=false,start=innerWidth<700?60:48,whites=15;

const P={tone:.7,space:.3,echo:.1,wobble:.05};


/* saved settings and progress */
const cfg={bpm:96,studio:false,out:'',input:'auto',fwd:true,clock:true,chKeys:1,chDrums:10,chL:[2,3,4,5,6,7],pads:{},cc:{},koi:0,best:0,stat:{},songs:{},real:false,done:[]};
try{const o=JSON.parse(localStorage.getItem('piano-play'));if(o&&typeof o==='object')for(const k in cfg)if(typeof o[k]===typeof cfg[k]&&Array.isArray(o[k])===Array.isArray(cfg[k]))cfg[k]=o[k]}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('piano-play',JSON.stringify(cfg))}catch(e){}};
