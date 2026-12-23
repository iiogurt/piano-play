"use strict";
const H3=(()=>{
/* ---------- A hand in three dimensions: skeleton, skin, and the way it is held at a piano ----------
   Everything is in centimetres. x runs along the keys to the right, y up from the top of the white keys, z towards the player, with 0 at the front edge.
   All sums are for a right hand; a left hand is its mirror image. */
const V={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k]};
V.unit=a=>V.mul(a,1/(V.len(a)||1));
const KEYW=2.35,smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* knuckles, seen from the wrist; bone lengths; thickness at each joint. An average adult hand, about 18.5 cm long */
const HAND={mcp:[null,[-2.1,-.95,-2.1],[-2.55,.25,-8.7],[-.35,.5,-9],[1.65,.3,-8.5],[3.4,-.2,-7.6]],
 len:[null,[4.5,3.3,2.35],[4.2,2.5,1.75],[4.7,2.9,1.85],[4.4,2.7,1.85],[3.4,2.05,1.65]],
 rad:[null,[1.15,.98,.92,.72],[.98,.84,.74,.58],[1,.86,.76,.6],[.95,.8,.71,.56],[.84,.69,.61,.49]],splay:[0,0,-.1,0,.1,.22]};
/* a frame is an origin and three axes: across, up from the back of the hand, and back along the bone */
const frame=(o,dir,up)=>{const z=V.unit(V.mul(dir,-1)),x=V.unit(V.cross(up,z));return{o,x,y:V.cross(z,x),z}};
const place=(f,p)=>V.add(V.add(V.add(f.o,f.x,p[0]),f.y,p[1]),f.z,p[2]);
/* bones: 0 forearm, 1 palm, then three for each finger from the thumb */
const boneOf=(f,j)=>2+(f-1)*3+j;
const BIND=(()=>{const b=[frame([0,0,0],[0,0,-1],[0,1,0]),frame([0,0,0],[0,0,-1],[0,1,0])];
 for(let f=1;f<=5;f++){let o=HAND.mcp[f];const d=f===1?V.unit([-.66,-.2,-.72]):[Math.sin(HAND.splay[f]),0,-Math.cos(HAND.splay[f])],up=f===1?[-.55,.8,.3]:[0,1,0];HAND.len[f].forEach(l=>{b.push(frame(o,d,up));o=V.add(o,d,l)})}return b})();

/* ---------- posture ---------- */
/* where the tips land when five fingers rest on white keys, how far in on black ones, and how far each reaches in front of its knuckle */
const TIPZ=[0,-1.7,-3.9,-4.5,-4.1,-2.9],TIPB=[0,-6,-6.9,-7.3,-7,-6.4],REACH=[0,0,5.2,5.8,5.4,4.5],OFFX=[0,-4.9,-2.35,-.15,2.05,4.25];
/* bend a finger so that its tip lands on the key: the last two joints curl together, as tendons make them do. Returns the angle of the first bend */
function curl(L,k,d){let a=.06,b=2.1;const at=t=>{const x=L[0]+L[1]*Math.cos(t)+L[2]*Math.cos(t*(1+k)),y=L[1]*Math.sin(t)+L[2]*Math.sin(t*(1+k));return Math.hypot(x,y)};if(d>=at(a))return a;for(let i=0;i<22;i++){const m=(a+b)/2;at(m)>d?a=m:b=m}return(a+b)/2}
function limb(A,T,L,k,pole){
 const v=V.sub(T,A),d=V.len(v),e=V.unit(v),n=V.unit(V.add(pole,e,-V.dot(pole,e))),t=curl(L,k,d),x=L[0]+L[1]*Math.cos(t)+L[2]*Math.cos(t*(1+k)),y=-(L[1]*Math.sin(t)+L[2]*Math.sin(t*(1+k))),h=-Math.atan2(y,x);
 const o=[A],dir=[];[h,h-t,h-t*(1+k)].forEach((a,i)=>{const q=V.add(V.mul(e,Math.cos(a)),n,Math.sin(a));dir.push(q);o.push(V.add(o[i],q,L[i]))});return{o,dir,n,bend:t,gap:Math.max(0,d-V.len(V.sub(o[3],A)))}}
const straight=f=>HAND.len[f].reduce((a,b)=>a+b,0)*.985;
/* the palm as a frame, from where its middle knuckle is and how it is turned */
function palmAt(m){const cy=Math.cos(m.yaw),sy=Math.sin(m.yaw),dir=V.unit([sy,Math.sin(m.pitch),-cy]),side=[cy,-m.roll,sy],up=V.unit(V.cross(V.mul(dir,-1),side)),f=frame([0,0,0],dir,up);f.o=V.sub([m.x,m.y,m.z],place(f,HAND.mcp[3]));return f}
/* where the palm wants to be for five fingertips: t[f]={x,y,z}. arm is where the elbow is; depth squeezes the keys when they are drawn short */
function palmFor(t,arm,tuck){
 let w=0,x=0,z=0,y=0;for(let f=1;f<=5;f++){const k=(f===1?tuck?0:.7:1)*(t[f].on?1.8:1);w+=k;x+=k*(t[f].x-OFFX[f])}x/=w;let q=0;for(let f=2;f<=5;f++){const k=t[f].on?1.6:1;q+=k;z+=k*(t[f].z+REACH[f]-(HAND.mcp[f][2]-HAND.mcp[3][2]));y+=t[f].y*.25}z/=q;
 const open=Math.max(0,t[5].x-(tuck?t[2].x-2.4:t[1].x)-9.9),low=Math.min(2,open*.3);
 /* the hand lines up with the forearm, as far as the wrist allows without strain */
 const yaw=clamp(Math.atan2(x-arm[0],arm[2]-z)*.62,-.3,.3)+(tuck?.1:0);
 return{x,y:5.95-low+clamp(y,-.5,3)*.55,z:z-open*.12,yaw,pitch:.15-low*.05,roll:.1+(tuck?.04:0)}}
/* the closest a tip can come to its knuckle with the joints still comfortable */
const FOLD=HAND.len.map(L=>L&&Math.hypot(L[0]+L[1]*Math.cos(1.6)+L[2]*Math.cos(1.6*1.62),L[1]*Math.sin(1.6)+L[2]*Math.sin(1.6*1.62)));
/* put the whole hand together. Whatever a finger cannot reach, the palm makes up for */
function hold(t,m,arm,d=1){
 m={...m};let P,fs;for(let i=0;i<5;i++){P=palmAt(m);let dx=0,dy=0,dz=0,n=0;for(let f=1;f<=5;f++){const A=place(P,HAND.mcp[f]),v=V.sub([t[f].x,t[f].y,t[f].z],A),d=V.len(v),over=d-straight(f)*(f===1?.985:.965);if(over>0){const e=V.mul(v,over/d*(t[f].on?1:.75));dx+=e[0];dy+=e[1];dz+=e[2];n++}}if(!n)break;m.x+=dx/Math.max(1,n*.7);m.y=Math.max(2.9,m.y+dy/Math.max(1,n*.7));m.z+=dz/Math.max(1,n*.7)}
 P=palmAt(m);const B=[null,P],tips=[null],mids=[null],out={bend:[0]};
 for(let f=1;f<=5;f++){const A=place(P,HAND.mcp[f]),T=[t[f].x,t[f].y,t[f].z];
  /* a finger with nothing to do keeps its natural curve instead of reaching for its place */
  if(f>1&&!t[f].on){T[2]+=(A[2]-REACH[f]*(m.y/5.95)-T[2])*.75*d;T[0]+=clamp(A[0]+Math.sin(HAND.splay[f]*.7+m.yaw*.6)*REACH[f]-T[0],-1.2,1.2)*.4;const v=V.sub(T,A),n=V.len(v);if(n<FOLD[f]){T[1]=Math.max(t[f].y,A[1]+v[1]*FOLD[f]/n);const r=Math.sqrt(Math.max(0,FOLD[f]**2-(T[1]-A[1])**2-v[0]**2));T[2]=Math.min(T[2],A[2]-r)}}
  const pole=f===1?V.add(V.mul(P.x,-.8),P.y,.55):V.add([0,1,0],P.z,-1.1),l=limb(A,T,HAND.len[f],f===1?.75:.62,pole);
  for(let j=0;j<3;j++){const up=f===1?V.add(V.add(V.mul(P.x,-.5),P.y,.85),P.z,.2):V.cross(V.cross(l.dir[j],l.n),l.dir[j]);B.push(frame(l.o[j],l.dir[j],up))}
  tips.push(l.o[3]);mids.push(V.mul(V.add(l.o[1],l.o[2]),.5));out.bend.push(l.bend);(out.gap??=[0]).push(l.gap)}
 const wr=P.o,el=V.unit(V.sub(arm,wr));B[0]=frame(wr,V.mul(el,-1),V.add([0,1,0],P.x,m.roll*.5));return{...out,bones:B,tips,mids,wrist:wr,palm:m,knuckles:HAND.mcp.map(k=>k&&place(P,k))}}

/* ---------- skin: a shape grown around the bones, then turned into triangles once ---------- */
const cone=(p,a,b,r0,r1)=>{const v=V.sub(b,a),w=V.sub(p,a),h=clamp(V.dot(w,v)/V.dot(v,v),0,1);return V.len(V.add(w,v,-h))-(r0+(r1-r0)*h)};
const melt=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const JO=[null];for(let f=1;f<=5;f++)JO.push([0,1,2].map(j=>BIND[boneOf(f,j)].o).concat([V.add(BIND[boneOf(f,2)].o,BIND[boneOf(f,2)].z,-HAND.len[f][2])]));
const SLEEVE=8.6;
function flesh(p){
 let d=1e3;const M=HAND.mcp;
 for(let f=2;f<=5;f++)d=melt(d,cone(p,[(f-3.4)*.95,-.05,.2],V.add(M[f],[0,-.32,.3]),1.22,f===5?.86:1),1.1);
 d=melt(d,cone(p,[2,-.75,-.8],[3.1,-.65,-6.2],1.05,.85),1.1);d=melt(d,cone(p,[-1.5,-.95,-1.4],V.add(JO[1][1],[.45,-.1,.3]),1.25,1.12),1.3);d=melt(d,cone(p,[-1.2,-.75,-5],[1.9,-.75,-6.4],.95,.9),1.2);
 /* wrist and forearm: wider than deep */
 d=melt(d,melt(cone(p,[-1.05,0,-.2],[-1.35,-.1,9],1.55,1.95),cone(p,[1.15,0,-.2],[1.4,-.1,9],1.5,1.9),1.6),1.6);d=melt(d,cone(p,[2.05,.75,1.5],[2,.7,1.9],.62,.62),.9);
 for(let f=2;f<=5;f++)d=melt(d,V.len(V.sub(p,V.add(M[f],[0,.12,.1])))-HAND.rad[f][0]*.86,.7);
 let e=1e3;for(let f=1;f<=5;f++){const J=JO[f],R_=HAND.rad[f];let g=1e3;for(let j=0;j<3;j++)g=melt(g,cone(p,J[j],J[j+1],R_[j]*(j?1:.94),R_[j+1]),.18);
  /* joints are a little thicker than the bone between them, and the pad of the tip is fuller underneath */
  const u=BIND[boneOf(f,0)].y;for(let j=1;j<3;j++)g=melt(g,V.len(V.sub(p,V.add(J[j],u,.07)))-R_[j]*1.03,.35);g=melt(g,V.len(V.sub(p,V.add(V.add(J[2],V.sub(J[3],J[2]),.55),u,-.13)))-R_[3]*1.1,.4);
  d=melt(d,g,f===1?1:.55);e=Math.min(e,g)}
 /* a dark sleeve with a narrow white cuff */
 if(p[2]>SLEEVE-2){const q=melt(cone(p,[-1.35,-.1,SLEEVE],[-1.7,-.2,30],2.12,3),cone(p,[1.4,-.1,SLEEVE],[1.7,-.2,30],2.1,3),1.8),c=p[2]<SLEEVE+.9?0:.32;d=Math.min(d,Math.max(q-c,SLEEVE-p[2]))}
 return d}
/* which bones carry a point of skin */
function skinOf(p){
 const w=new Float32Array(17),arm=smooth(p[2],-1.6,1.8);let best=1e3,F=0,U=0,Q=[0,0,0];const near_=[];
 for(let f=1;f<=5;f++){const b=BIND[boneOf(f,0)],v=V.sub(p,b.o),u=-V.dot(v,b.z),lx=V.dot(v,b.x),ly=V.dot(v,b.y),L=HAND.len[f],end=u-clamp(u,0,L[0]+L[1]+L[2]),r=Math.hypot(lx,ly,end);near_[f]={u,r};if(r<best){best=r;F=f;U=u;Q=[lx,ly]}}
 let sum=0;for(let f=1;f<=5;f++){const n=near_[f],L=HAND.len[f],k=Math.pow(best/Math.max(.05,n.r),f===1||F===1?7:5);if(k<.02)continue;sum+=k;const up=f===1?smooth(n.u,-.8,2.6)*smooth(-n.r,-2.6,-1.1):smooth(n.u,-1.15,.95),b1=smooth(n.u,L[0]-.72,L[0]+.72),b2=smooth(n.u,L[0]+L[1]-.6,L[0]+L[1]+.6);
  w[1]+=k*(1-up);w[boneOf(f,0)]+=k*up*(1-b1);w[boneOf(f,1)]+=k*up*b1*(1-b2);w[boneOf(f,2)]+=k*up*b1*b2}
 for(let i=0;i<17;i++)w[i]=w[i]/sum*(1-arm);w[0]+=arm;const o=[...w].map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=o.reduce((a,x)=>a+x[0],0);return{w:o.map(x=>x[0]/s),i:o.map(x=>x[1]),loc:[U,Q[0],Q[1],best<1.6?F:0]}}
/* surface nets: one vertex in every cell the surface passes through. Cells far from it are skipped in blocks */
function*growSkin(h=.24){
 const lo=[-10,-4.6,-20.2],n=[Math.ceil(17.6/h),Math.ceil(8.2/h),Math.ceil(40/h)],S=[n[0]+1,n[1]+1,n[2]+1],G=new Float32Array(S[0]*S[1]*S[2]).fill(9),id=(i,j,k)=>i+S[0]*(j+S[1]*k),P=(i,j,k)=>[lo[0]+i*h,lo[1]+j*h,lo[2]+k*h],B_=4;
 for(let k=0;k<S[2];k+=B_)for(let j=0;j<S[1];j+=B_)for(let i=0;i<S[0];i+=B_){const m=(B_-1)/2;if(Math.abs(flesh(P(i+m,j+m,k+m)))>h*B_*1.15)continue;for(let c_=k;c_<Math.min(S[2],k+B_);c_++)for(let b=j;b<Math.min(S[1],j+B_);b++)for(let a=i;a<Math.min(S[0],i+B_);a++)G[id(a,b,c_)]=flesh(P(a,b,c_));if(i+B_>=S[0])yield}
 const at=new Int32Array(G.length).fill(-1),pos=[],nor=[],wt=[],bi=[],loc=[],tri=[];
 for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){let m=0,x=0,y=0,z=0;const g=[];for(let q=0;q<8;q++){g[q]=G[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(g[q]<0)m++}if(!m||m===8||g.includes(9))continue;
  let c_=0;for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b||(g[a]<0)===(g[a|b]<0))continue;const t=g[a]/(g[a]-g[a|b]);x+=(a&1)+(b===1?t:0);y+=(a>>1&1)+(b===2?t:0);z+=(a>>2)+(b===4?t:0);c_++}
  const p=P(i+x/c_,j+y/c_,k+z/c_),e=.09,N=V.unit([0,1,2].map(q=>{const u=[0,0,0];u[q]=e;return flesh(V.add(p,u))-flesh(V.sub(p,u))})),s=skinOf(p);at[id(i,j,k)]=pos.length/3;pos.push(...p);nor.push(...N);wt.push(...s.w);bi.push(...s.i);loc.push(...s.loc);if(pos.length%300===0)yield}
 for(let k=1;k<n[2];k++)for(let j=1;j<n[1];j++)for(let i=1;i<n[0];i++){const s=G[id(i,j,k)]<0;[[1,0,0],[0,1,0],[0,0,1]].forEach(([a,b,c_])=>{if(G[id(i+a,j+b,k+c_)]<0===s)return;const u=a?[0,1,0]:[1,0,0],v=c_?[0,1,0]:[0,0,1],q=[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>at[id(i-u[0]*x-v[0]*y,j-u[1]*x-v[1]*y,k-u[2]*x-v[2]*y)]);if(q.includes(-1))return;tri.push(q[0],q[1],q[2],q[0],q[2],q[3])})}
 return{pos,nor,wt,bi,loc,tri}}

/* ---------- drawing ---------- */
const GLSL_HAND=[`attribute vec3 p,n;attribute vec4 w,b,l;uniform vec4 B[51];uniform mat4 M;uniform float mir;uniform vec4 sh;varying vec3 vN,vP,vR;varying vec4 vL;
void main(){vec4 q=vec4(p,1.);vec3 P=vec3(0.),N=vec3(0.);for(int i=0;i<4;i++){float k=i==0?w.x:i==1?w.y:i==2?w.z:w.w;int j=int((i==0?b.x:i==1?b.y:i==2?b.z:b.w)+.5)*3;vec4 r0=B[j],r1=B[j+1],r2=B[j+2];P+=k*vec3(dot(r0,q),dot(r1,q),dot(r2,q));N+=k*vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));}
P.x*=mir;N.x*=mir;vN=N;vP=P;vR=p;vL=l;if(sh.w>0.){float h=max(0.,P.y);P=vec3(P.x+sh.x*h,.03,P.z+sh.y*h);}gl_Position=M*vec4(P,1.);if(sh.w>0.&&sh.z<1.)gl_Position.z=sh.z*gl_Position.w;}`,
`precision highp float;varying vec3 vN,vP,vR;varying vec4 vL;uniform vec4 eye,sh;uniform vec3 skin,cue;uniform float on[6];uniform vec3 len[6];uniform vec4 rad[6];
float hash(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
void main(){if(sh.w>0.){gl_FragColor=vec4(0.,0.,0.,sh.w);return;}
 vec3 N=normalize(vN),E=eye.w>0.?normalize(eye.xyz-vP):normalize(eye.xyz);float f=floor(vL.w+.5);vec3 L=vec3(0.),col=skin;vec4 R=vec4(1.);float lit=0.;
 for(int i=1;i<6;i++)if(float(i)==f){L=len[i];R=rad[i];lit=on[i];}
 float gloss=.1,u=vL.x,top=smoothstep(.1,.55,vL.z/max(.3,length(vL.yz))),nail=0.;
 if(f>.5){float d1=u-L.x,d2=u-L.x-L.y,e=L.x+L.y+L.z;
  /* folds over the joints, seen from the back of the hand */
  float fold=0.,wv=.07*sin(vL.y*5.+f*2.)+.04*sin(vL.y*13.),mid=1.-smoothstep(.25,.8,abs(vL.y)/R.y);for(int i=-1;i<2;i++){float o=float(i)*.19+wv*float(i);fold+=(i==0?1.:.6)*(exp(-pow((d1-o)/.05,2.))+.7*exp(-pow((d2-o*.6)/.04,2.)));}col*=1.-.1*fold*top*mid*step(-.5,vL.z);
  col=mix(col,col*vec3(1.02,.88,.85),.5*exp(-pow(d1/.6,2.))*top+.45*smoothstep(e-1.,e+.3,u));
  float nx=vL.y/(R.w*1.02),nz=(u-(e-.28))/.74;float q=max(pow(abs(nx),2.6)+pow(abs(nz),3.2),0.);nail=(1.-smoothstep(.82,1.,q))*step(0.,vL.z);
  float edge=smoothstep(.62,.86,q)*(1.-smoothstep(.98,1.16,q))*step(0.,vL.z);col*=1.-.2*edge;col=mix(col,vec3(.93,.76,.7)*(.72+.28*dot(skin,vec3(.4))/.28*.36+.1),nail*.62);col=mix(col,vec3(.96,.9,.84),nail*smoothstep(.62,.78,nz)*.55);gloss=mix(gloss,.75,nail);
  col=mix(col,cue,lit*.42*smoothstep(L.x+L.y*.2,e-.3,u)*(1.-nail*.4));}
 else{float r=0.;for(int i=0;i<4;i++){float x=vR.x-(float(i)-1.35)*(.55+.17*-vR.z);r+=exp(-x*x/.045);}col*=1.+.05*r*smoothstep(-2.,-6.,vR.z)*step(0.,N.y);}
 bool cloth=vR.z>${SLEEVE.toFixed(2)};if(cloth){col=vR.z<${(SLEEVE+.9).toFixed(2)}?vec3(.86,.84,.8):vec3(.075,.07,.08);gloss=.03;}
 vec3 K=normalize(vec3(-.45,.82,.36)),R2=normalize(vec3(.8,.35,-.45));float nk=dot(N,K),d=smoothstep(-.35,1.,nk);
 /* light goes a little way into skin, so its edge of shadow is warm */
 vec3 c_=col*(d*1.02*vec3(1.,.97,.92)+vec3(.2,.19,.21)*(.55+.45*N.y)+.13*max(0.,dot(N,R2))*vec3(.8,.9,1.));if(!cloth)c_+=col*vec3(.16,.045,.02)*smoothstep(-.4,.05,nk)*(1.-smoothstep(.05,.5,nk));
 c_*=mix(.62,1.,smoothstep(-.4,2.8,vP.y+N.y*.9));
 vec3 H=normalize(K+E);c_+=gloss*pow(max(0.,dot(N,H)),nail>.5?60.:16.)*vec3(1.,.96,.9);c_+=(cloth?.03:.1)*pow(1.-max(0.,dot(N,E)),3.)*vec3(.9,.9,1.);c_*=1.+(hash(vR*22.)-.5)*(cloth?.12:.035);
 gl_FragColor=vec4(pow(clamp(c_,0.,1.),vec3(.86)),1.);}`];
const GLSL_KEY=[`attribute vec3 p,n;uniform mat4 M;uniform vec3 at,size;uniform float tilt;varying vec3 vN,vP,vQ;void main(){vec3 q=p;if(tilt>0.){q.x*=1.-.2*(p.y+.5);q.z-=(p.y+.5)*(p.z>0.?.06:0.);}vec3 P=q*size+at;vN=n;vP=P;vQ=p*size;gl_Position=M*vec4(P,1.);}`,
`precision highp float;varying vec3 vN,vP,vQ;uniform vec3 col,size;uniform vec4 eye;uniform float tilt;void main(){vec3 N=normalize(vN),E=normalize(eye.xyz-vP),K=normalize(vec3(-.45,.82,.36));vec3 a=size*.5-abs(vQ);float e=min(max(a.x,a.y),min(max(a.y,a.z),max(a.x,a.z)));float d=.35+.65*max(0.,dot(N,K));vec3 c=col*d+pow(max(0.,dot(N,normalize(K+E))),tilt>0.?26.:50.)*(tilt>0.?.3:.12);c+=(tilt>0.?.1:.03)*(1.-smoothstep(0.,.09,e));c*=smoothstep(-15.5,-9.,vP.z)*.55+.45;gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.88)),1.);}`];
/* the shape is worked out in short turns while the page is idle, so that nothing stops for it. now = finish it at once */
let grow=null,mesh=null;function skinReady(now){if(mesh)return true;grow??=growSkin();const t=performance.now();for(;;){const r=grow.next();if(r.done){mesh=r.value;return true}if(!now&&performance.now()-t>6)return false}}
const g3={gl:null,off:false,cv:null,ms:0,q:1};
function gl3(){
 if(g3.gl||g3.off)return g3.gl;
 /* without a graphics chip this would take time away from the music, so the simple drawing is used instead */
 if(!g3.ctx){g3.cv=document.createElement('canvas');g3.ctx=g3.cv.getContext('webgl',{alpha:true,antialias:true,stencil:true,premultipliedAlpha:true,preserveDrawingBuffer:true,failIfMajorPerformanceCaveat:!g3.force});const c_=g3.ctx,who=c_?.getExtension('WEBGL_debug_renderer_info');if(!c_||!g3.force&&/swiftshader|llvmpipe|softpipe|software|basic render/i.test(c_.getParameter(who?who.UNMASKED_RENDERER_WEBGL:c_.RENDERER))){g3.ctx=null;g3.off=true;return null}}
 if(!skinReady())return null;const t0=performance.now(),cv_=g3.cv,gl=g3.ctx;
 try{const prog=([v,f])=>{const P=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(P,x)});gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));const u={},a={};for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(P,i).name.replace('[0]','');u[n]=gl.getUniformLocation(P,n)}for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_ATTRIBUTES);i++){const n=gl.getActiveAttrib(P,i).name;a[n]=gl.getAttribLocation(P,n)}return{P,u,a}};
  const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b},m=mesh;
  g3.hand={...prog(GLSL_HAND),n:m.tri.length,verts:m.pos.length/3,at:[['p',3,m.pos],['n',3,m.nor],['w',4,m.wt],['b',4,m.bi],['l',4,m.loc]].map(([k,s,d])=>[k,s,buf(new Float32Array(d))]),idx:buf(new Uint16Array(m.tri),gl.ELEMENT_ARRAY_BUFFER)};if(g3.hand.verts>65535)throw Error('too many points');
  const p=[],n=[];for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const N=[0,0,0];N[ax]=s;const q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];q.forEach(([a,b])=>{const v=[0,0,0];v[ax]=s/2;v[(ax+1)%3]=a/2;v[(ax+2)%3]=b/2;p.push(...v);n.push(...N)})}
  g3.key={...prog(GLSL_KEY),at:[['p',3,buf(new Float32Array(p))],['n',3,buf(new Float32Array(n))]]};g3.gl=gl;cv_.addEventListener('webglcontextlost',()=>{g3.gl=g3.ctx=null;g3.off=true})}catch(e){console.warn('Hands fall back to a simple drawing:',e.message);g3.off=true}
 g3.ms=performance.now()-t0;return g3.gl}
const use=(gl,o)=>{gl.useProgram(o.P);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);for(const[k,s,b]of o.at){if(!(o.a[k]>=0))continue;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(o.a[k]);gl.vertexAttribPointer(o.a[k],s,gl.FLOAT,false,0,0)}};
/* carry each bone from its place in the bind pose to where it is held now */
function boneRows(B){const o=new Float32Array(51*4);B.forEach((q,i)=>{const b=BIND[i],r=[0,1,2].map(a=>[0,1,2].map(k=>q.x[a]*b.x[k]+q.y[a]*b.y[k]+q.z[a]*b.z[k]));r.forEach((v,a)=>o.set([...v,q.o[a]-V.dot(v,b.o)],(i*3+a)*4))});return o}
const TONE={r:{skin:[.74,.555,.455],cue:[.8,.3,.12]},l:{skin:[.74,.555,.455],cue:[.1,.42,.54]}};
/* start a picture of w by h pixels. M takes centimetres to the screen; eye is a point, or a direction when its last number is 0 */
function shoot(w,h,M,eye,hands,scene){
 const gl=gl3();if(!gl)return null;const cv_=g3.cv;if(cv_.width<w||cv_.height<h){cv_.width=Math.max(cv_.width,w);cv_.height=Math.max(cv_.height,h)}
 gl.viewport(0,cv_.height-h,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,cv_.height-h,w,h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);
 if(scene){use(gl,g3.key);const u=g3.key.u;gl.uniformMatrix4fv(u.M,false,M);gl.uniform4fv(u.eye,eye);scene((at,size,col,tilt=0)=>{gl.uniform3fv(u.at,at);gl.uniform3fv(u.size,size);gl.uniform3fv(u.col,col);gl.uniform1f(u.tilt,tilt);gl.drawArrays(gl.TRIANGLES,0,36)})}
 const o=g3.hand,u=o.u;use(gl,o);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.idx);gl.uniformMatrix4fv(u.M,false,M);gl.uniform4fv(u.eye,eye);gl.uniform3fv(u.len,HAND.len.flatMap(x=>x||[0,0,0]));gl.uniform4fv(u.rad,HAND.rad.flatMap(x=>x||[0,0,0,0]));
 const put=x=>{gl.uniform4fv(u.B,x.rows);gl.uniform1f(u.mir,x.k==='l'?-1:1);gl.uniform3fv(u.skin,TONE[x.k].skin);gl.uniform3fv(u.cue,TONE[x.k].cue);gl.uniform1fv(u.on,x.on)};
 /* soft shadows on the keys: the hand flattened along several light directions, each pixel darkened once per direction */
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);const N=g3.q>.6?16:5;for(let i=0;i<N;i++){const a=i*2.4,r=.2*Math.sqrt((i+.5)/N),z=scene?2:.98;gl.clear(gl.STENCIL_BUFFER_BIT);for(const x of hands){put(x);gl.uniform4f(u.sh,.27+Math.cos(a)*r,-.2+Math.sin(a)*r,z,.7/N);gl.drawElements(gl.TRIANGLES,o.n,gl.UNSIGNED_SHORT,0)}}
 gl.disable(gl.STENCIL_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform4f(u.sh,0,0,0,0);for(const x of hands){put(x);gl.drawElements(gl.TRIANGLES,o.n,gl.UNSIGNED_SHORT,0)}return cv_}
/* from above: px pixels to a centimetre, the front edge of the keys at y0, x0 the position of x=0. Height leans a little up the screen, as seen by the player */
const LEAN=.12,above=(w,h,px,x0,y0)=>{const a=2*px/w,b=-2*px/h;return new Float32Array([a,0,0,0, 0,-LEAN*b,-.03,0, 0,b,0,0, 2*x0/w-1,1-2*y0/h,.3,1])};
function lens(eye,to,fov,asp){const z=V.unit(V.sub(eye,to)),x=V.unit(V.cross([0,1,0],z)),y=V.cross(z,x),f=1/Math.tan(fov/2),n=4,r=260,A=(r+n)/(n-r),B=2*r*n/(n-r),t=[-V.dot(x,eye),-V.dot(y,eye),-V.dot(z,eye)],sx=f/asp;return new Float32Array([x[0]*sx,y[0]*f,z[0]*A,-z[0],x[1]*sx,y[1]*f,z[1]*A,-z[1],x[2]*sx,y[2]*f,z[2]*A,-z[2],t[0]*sx,t[1]*f,t[2]*A+B,-t[2]])}
/* is p hidden from the eye behind some other part of this hand? */
const behind=(eye,p,H,f)=>{const near2=(a,b,r)=>{const u=V.unit(V.sub(p,eye)),D=V.len(V.sub(p,eye));for(let i=0;i<=8;i++){const q=V.add(a,V.sub(b,a),i/8),w=V.sub(q,eye),t=V.dot(w,u);if(t<D-.9&&V.len(V.add(w,u,-t))<r)return true}return false};for(let g=1;g<=5;g++){if(near2(H.wrist,H.knuckles[g],1.1))return true;if(g===f)continue;const J=[0,1,2].map(j=>H.bones[boneOf(g,j)].o).concat([H.tips[g]]);for(let j=0;j<3;j++)if(near2(J[j],J[j+1],HAND.rad[g][j+1]))return true}return false};
const project=(M,p,w,h)=>{const q=[0,1,2,3].map(i=>M[i]*p[0]+M[4+i]*p[1]+M[8+i]*p[2]+M[12+i]);return[(q[0]/q[3]+1)*w/2,(1-q[1]/q[3])*h/2]};
return{V,KEYW,HAND,TIPZ,TIPB,palmFor,hold,palmAt,boneRows,shoot,above,lens,project,behind,LEAN,gpu:g3,start:gl3,force(){g3.off=false;g3.force=true},skinReady,straight,flesh}})();
