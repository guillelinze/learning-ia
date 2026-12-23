/* ---------- cars that learn to drive: small networks, no examples. The ones that get furthest are copied with small changes ---------- */
const CarSim=(()=>{const W0=196,H0=212,BW=392,BH=424,clamp_=(v,a,b)=>Math.max(a,Math.min(b,v)),RW=21,RAY=[-1.571,-.873,-.436,0,.436,.873,1.571],NI=9,NH=8,NO=2,NW=(NI+1)*NH+(NH+1)*NO,FAR=72,VM=16,LAPS=2,OFF=RW/2+3.6;
 const TRACKS=[['Óvalo',[[28,106],[30,52],[62,24],[134,24],[168,54],[168,158],[134,188],[62,188],[30,160]]],
  ['Ocho curvas',[[26,96],[24,44],[52,20],[86,34],[104,68],[132,60],[140,26],[172,32],[174,84],[146,110],[166,142],[170,182],[130,194],[104,162],[72,156],[60,190],[28,184]]],
  ['Serpiente',[[20,120],[20,40],[40,20],[60,38],[62,96],[80,116],[98,96],[98,40],[118,20],[138,38],[140,88],[166,104],[176,136],[166,184],[134,194],[112,160],[84,152],[62,190],[34,190]]],
  ['El mío',null],
  /* the big ones: four times the area, with straights, chicanes, hairpins and a maze that is different every time */
  ['Gran Premio',[[30,250],[28,150],[30,60],[58,26],[104,26],[128,54],[122,92],[86,112],[78,146],[108,168],[146,150],[166,112],[164,62],[188,28],[236,24],[262,50],[250,84],[214,104],[208,140],[236,160],[272,142],[296,104],[296,54],[326,24],[362,40],[368,90],[346,126],[356,168],[368,214],[344,244],[302,236],[286,202],[250,196],[226,224],[246,256],[292,276],[344,284],[368,320],[362,376],[326,400],[284,388],[270,350],[240,320],[202,330],[192,366],[164,398],[122,396],[104,362],[126,326],[158,300],[170,262],[156,218],[120,206],[92,226],[94,268],[80,304],[62,336],[60,376],[36,386],[24,352]],1],
  ['Montaña',[[26,300],[26,120],[30,40],[60,24],[88,48],[88,120],[88,214],[112,236],[138,212],[136,130],[140,46],[166,24],[192,46],[190,112],[204,146],[238,142],[250,106],[242,60],[262,28],[330,26],[366,48],[360,86],[318,94],[298,120],[318,148],[356,150],[368,182],[340,206],[270,196],[216,194],[190,218],[212,246],[280,248],[346,250],[368,278],[344,304],[270,298],[206,296],[178,318],[200,348],[262,346],[330,346],[364,368],[344,398],[260,400],[180,396],[146,370],[136,320],[134,284],[108,270],[84,292],[84,350],[70,392],[38,392],[26,360]],1],
  ['Laberinto',null,1]];
 /* a closed loop through every node of a grid: walk around a random tree, always keeping it on the left */
 function maze(n=5,rnd=Math.random){const key=(x,y)=>y*n+x,link=new Set(),seen=new Set([0]),st=[[0,0]];while(st.length){const[x,y]=st[st.length-1],o=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>x+a>=0&&y+b>=0&&x+a<n&&y+b<n&&!seen.has(key(x+a,y+b)));if(!o.length){st.pop();continue}const[a,b]=o[rnd()*o.length|0],k=key(x+a,y+b);link.add(key(x,y)+'-'+k);link.add(k+'-'+key(x,y));seen.add(k);st.push([x+a,y+b])}
  const m=n*2,cell=(x,y)=>key(x>>1,y>>1),ok=(x,y,a,b)=>{const X=x+a,Y=y+b;if(X<0||Y<0||X>=m||Y>=m)return false;const c=cell(x,y),d=cell(X,Y);if(c===d){/* inside a cell: closed if the tree goes through that side */const cx=x>>1,cy=y>>1;if(a)return!link.has(c+'-'+(y&1?key(cx,cy+1):key(cx,cy-1)))||(y&1?cy+1>=n:cy<1);return!link.has(c+'-'+(x&1?key(cx+1,cy):key(cx-1,cy)))||(x&1?cx+1>=n:cx<1)}return link.has(c+'-'+d)};
  const P=[[0,0]];let px=-1,py=-1,x=0,y=0;for(let i=0;i<m*m;i++){let go=null;for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]])if(ok(x,y,a,b)&&!(x+a===px&&y+b===py)){go=[a,b];break}if(!go)break;px=x;py=y;x+=go[0];y+=go[1];if(!x&&!y)break;P.push([x,y])}
  const A=(BW-50)/(m-1),B=(BH-50)/(m-1);return P.map(([x,y])=>{const j=()=>(rnd()-.5)*7;return[Math.round(clamp_(25+x*A+j(),23,BW-23)),Math.round(clamp_(25+y*B+j(),23,BH-23))]})}
 /* closed smooth curve, sampled every unit, and for each pixel the distance to it */
 function build(pts,big){const W=big?BW:W0,H=big?BH:H0;const n=pts.length,raw=[];for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],d=pts[(i+2)%n];for(let k=0;k<24;k++){const u=k/24,q=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);raw.push([q(0),q(1)])}}
  let L=0;const s=[0];for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);s.push(L)}const N=Math.round(L),c=[];for(let i=0,j=0;i<N;i++){const t=i/N*L;while(s[j+1]<t)j++;const a=raw[j],b=raw[(j+1)%raw.length],u=(t-s[j])/(s[j+1]-s[j]||1);c.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}
  /* distance to the middle of the road, only worked out near it */
  const D=new Float32Array(W*H).fill(1e6),I=new Uint16Array(W*H),Z=44;for(let i=0;i<N;i++){const[a,b]=c[i],x0=Math.max(0,a-Z|0),x1=Math.min(W-1,a+Z|0),y0=Math.max(0,b-Z|0),y1=Math.min(H-1,b+Z|0);for(let y=y0;y<=y1;y++)for(let x=x0,q=y*W+x0;x<=x1;x++,q++){const dx=a-x-.5,dy=b-y-.5,d=dx*dx+dy*dy;if(d<D[q]){D[q]=d;I[q]=i}}}for(let q=0;q<W*H;q++)D[q]=Math.min(60,Math.sqrt(D[q]));
  return{c,N,D,I,pts,W,H,big:!!big,laps:big?1:LAPS,ang:Math.atan2(c[3][1]-c[0][1],c[3][0]-c[0][0])}}
 /* ---- the car, in metres, kilos and seconds. One track unit is half a metre: a kart circuit with a 10 m wide road.
    Each axle has its own load, slip angle and grip limit, so it can understeer, slide and lock its nose down under braking ---- */
 function b_(b){return b==='formula'?.44:.56}
 const M=.5,B_=9.5,C_=1.35,G0=9.81;
 /* m kg, kw power, wb wheelbase, wf weight on the front, fd share of the power that goes to the front wheels, mu tyre grip, h height of the weight, cl downforce, cd drag */
 const CARS=[['Básico',{m:1050,kw:165,wb:2.5,wf:.512,fd:0,mu:1.47,h:.44,cl:0,cd:.62,f:6.5,L:4.5,W:1.95,b:'coupe',c:'#d9d6cf'}],
  ['Porsche 911 GT3',{m:1435,kw:375,wb:2.457,wf:.39,fd:0,mu:1.3,h:.45,cl:.9,cd:.72,f:8.6,L:4.57,W:1.85,b:'gt',c:'#ffb81f'}],
  ['Nissan GT-R',{m:1752,kw:419,wb:2.78,wf:.54,fd:.4,mu:1.2,h:.49,cl:.35,cd:.66,f:10.5,L:4.71,W:1.9,b:'coupe',c:'#e0453a'}],
  ['Mazda MX-5',{m:1090,kw:135,wb:2.31,wf:.52,fd:0,mu:1.07,h:.44,cl:0,cd:.6,f:6,L:3.92,W:1.74,b:'roadster',c:'#5fd6cf'}],
  ['Golf GTI',{m:1463,kw:180,wb:2.63,wf:.62,fd:1,mu:1.03,h:.53,cl:0,cd:.66,f:6,L:4.29,W:1.79,b:'hatch',c:'#7fce5e'}],
  ['Tesla Model 3 Performance',{m:1851,kw:343,wb:2.875,wf:.48,fd:.42,mu:1.1,h:.46,cl:0,cd:.52,f:9.6,L:4.72,W:1.85,b:'sedan',c:'#8fb4ff'}],
  ['Ferrari 296 GTB',{m:1580,kw:610,wb:2.6,wf:0.405,fd:0,mu:1.25,h:0.43,cl:0.8,cd:0.68,f:9.6,L:4.57,W:1.96,b:'super',c:'#d8231f'}],
  ['Lamborghini Huracán',{m:1550,kw:470,wb:2.62,wf:0.43,fd:0.3,mu:1.25,h:0.43,cl:0.6,cd:0.7,f:10.4,L:4.52,W:1.93,b:'super',c:'#b6d334'}],
  ['Bugatti Chiron',{m:1996,kw:1103,wb:2.71,wf:0.43,fd:0.4,mu:1.22,h:0.47,cl:0.8,cd:0.78,f:12,L:4.54,W:2.04,b:'super',c:'#3f6fc4'}],
  ['Chevrolet Corvette',{m:1655,kw:369,wb:2.72,wf:0.4,fd:0,mu:1.18,h:0.44,cl:0.4,cd:0.66,f:9.4,L:4.63,W:1.93,b:'super',c:'#f2e14a'}],
  ['BMW M3',{m:1730,kw:375,wb:2.857,wf:0.52,fd:0,mu:1.13,h:0.49,cl:0.1,cd:0.7,f:8,L:4.79,W:1.9,b:'sedan',c:'#4fb06a'}],
  ['Audi RS6',{m:2075,kw:441,wb:2.93,wf:0.55,fd:0.4,mu:1.1,h:0.54,cl:0,cd:0.74,f:9.4,L:5,W:1.95,b:'wagon',c:'#8a8f98'}],
  ['Ford Mustang GT',{m:1800,kw:330,wb:2.72,wf:0.54,fd:0,mu:1.05,h:0.5,cl:0.1,cd:0.76,f:7.6,L:4.79,W:1.92,b:'coupe',c:'#e8832a'}],
  ['Alpine A110',{m:1120,kw:185,wb:2.42,wf:0.44,fd:0,mu:1.08,h:0.45,cl:0.1,cd:0.58,f:7.2,L:4.18,W:1.8,b:'super',c:'#2f7fd6'}],
  ['Toyota GR86',{m:1275,kw:172,wb:2.575,wf:0.53,fd:0,mu:1.04,h:0.46,cl:0,cd:0.6,f:6.4,L:4.27,W:1.78,b:'coupe',c:'#c4452f'}],
  ['Toyota GR Yaris',{m:1280,kw:192,wb:2.56,wf:0.6,fd:0.5,mu:1.09,h:0.51,cl:0,cd:0.68,f:7.8,L:4,W:1.81,b:'hatch',c:'#f3f1ec'}],
  ['Honda Civic Type R',{m:1429,kw:242,wb:2.735,wf:0.61,fd:1,mu:1.12,h:0.49,cl:0.3,cd:0.7,f:6.6,L:4.59,W:1.89,b:'hatch',c:'#e9e4d8'}],
  ['Cupra León',{m:1490,kw:221,wb:2.68,wf:0.6,fd:1,mu:1.05,h:0.52,cl:0,cd:0.66,f:6.3,L:4.4,W:1.8,b:'hatch',c:'#7a6a5c'}],
  ['Fiat 500',{m:980,kw:51,wb:2.3,wf:0.63,fd:1,mu:0.92,h:0.54,cl:0,cd:0.6,f:4,L:3.57,W:1.63,b:'mini',c:'#9ad7c6'}],
  ['Seat 600',{m:585,kw:18,wb:2,wf:0.43,fd:0,mu:0.78,h:0.53,cl:0,cd:0.62,f:3,L:3.3,W:1.38,b:'mini',c:'#dfd3a4'}],
  ['Land Rover Defender',{m:2300,kw:221,wb:3.02,wf:0.5,fd:0.5,mu:0.88,h:0.78,cl:0,cd:1.2,f:6.4,L:5,W:2,b:'suv',c:'#6f7f5a'}],
  ['Fórmula 1',{m:798,kw:735,wb:3.6,wf:.455,fd:0,mu:1.7,h:.3,cl:4.6,cd:1.3,f:13,L:5.6,W:2,b:'formula',c:'#c79bff'}]].map(([n,o])=>({n,...o,iz:o.m*o.wb*o.wb*o.wf*(1-o.wf)*.86,lf:o.wb*(1-o.wf),lr:o.wb*o.wf,mf:o.mu*.965,mr:o.mu*1.035,power:o.kw*1e3,drive:o.m*o.f,brake:o.m*15.5,roll:o.m*.14,lock:b_(o.b)}));
 /* when they choose for themselves, only road cars: the test car and the F1 have racing tyres and would always win */
 /* at night the sensors only reach as far as the headlights, in track units */
 const NL=[20,30,52,60,52,30,20];
 const MIX=CARS.map((_,i)=>i).filter(i=>i&&i<CARS.length-1);
 function drive(c,steer,ped,off,dt){const K=c.car,L=K.wb,mu=(off?.5:1)*(c.wet?.68:1);
  /* the driver's hands and foot are not instant */
  const top=K.lock/(1+c.u*c.u/330),want=steer*top,sm=dt*2.6;c.st+=Math.max(-sm,Math.min(sm,want-c.st));c.pd+=Math.max(-dt*9,Math.min(dt*6,ped-c.pd));
  const u=c.u,dn=.3*K.cl*u*u,Ff=(K.m*G0+2*dn)*K.lr/L-K.m*c.ax*K.h/L,Fr=(K.m*G0+2*dn)*K.lf/L+K.m*c.ax*K.h/L,Mf=Math.max(300,Ff)*K.mf*mu,Mr=Math.max(300,Fr)*K.mr*mu;
  let xf=0,xr=0;if(c.pd>0){const f=Math.min(K.drive,K.power*.88/Math.max(u,4))*c.pd;xf=f*K.fd;xr=f-xf}else if(u>.05){xf=K.brake*.62*c.pd;xr=K.brake*.38*c.pd}
  const lim=.94;xf=Math.max(-Mf*lim,Math.min(Mf*lim,xf));xr=Math.max(-Mr*lim,Math.min(Mr*lim,xr));
  const res=K.cd*u*u+(off?K.m*2.4:K.roll)*Math.min(1,u);let ay=0,rd=0,sf=0,sr=0;
  if(u>2.5){sf=Math.atan2(c.v+K.lf*c.w,u)-c.st;sr=Math.atan2(c.v-K.lr*c.w,u);
   const yf=-Mf*Math.sqrt(1-(xf/Mf)**2)*Math.sin(C_*Math.atan(B_*sf)),yr=-Mr*Math.sqrt(1-(xr/Mr)**2)*Math.sin(C_*Math.atan(B_*sr)),cs=Math.cos(c.st),sn=Math.sin(c.st);
   const fx=xr+xf*cs-yf*sn-res,fy=yr+yf*cs+xf*sn;c.ax+=(fx/K.m-c.ax)*Math.min(1,dt*14);ay=fy/K.m;rd=(K.lf*(yf*cs+xf*sn)-K.lr*yr)/K.iz;
   c.u+=(fx/K.m+c.v*c.w)*dt;c.v+=(ay-c.u*c.w)*dt;c.w+=rd*dt}
  else{/* almost stopped: the tyres roll without sliding */const fx=xr+xf-res;c.ax+=(fx/K.m-c.ax)*Math.min(1,dt*14);c.u+=fx/K.m*dt;const w=c.u*Math.tan(c.st)/L;c.w+=(w-c.w)*Math.min(1,dt*18);c.v+=(c.w*K.lr-c.v)*Math.min(1,dt*18)}
  if(c.u<0){c.u=0;c.v*=.8;c.w*=.8}c.w=Math.max(-5,Math.min(5,c.w));c.ay=ay;c.sf=Math.abs(sf);c.sr=Math.abs(sr);
  const ca=Math.cos(c.a),sa=Math.sin(c.a);c.x+=(ca*c.u-sa*c.v)*dt/M;c.y+=(sa*c.u+ca*c.v)*dt/M;c.a+=c.w*dt}
 /* a hand-drawn track is valid if it fits and the road never touches itself */
 function check(pts,big){const t=build(pts,big),{W,H}=t;if(t.N<240)return'Muy corto. Dibuja un circuito más grande.';for(const p of t.c)if(p[0]<RW/2+2||p[1]<RW/2+2||p[0]>W-RW/2-2||p[1]>H-RW/2-2)return'Se sale de la pantalla. Déjalo un poco más hacia dentro.';
  for(let i=0;i<t.N;i+=3)for(let j=i+3;j<t.N;j+=3){const s=Math.min(j-i,t.N-j+i);if(s>RW*1.9&&Math.hypot(t.c[i][0]-t.c[j][0],t.c[i][1]-t.c[j][1])<RW+3)return'La pista se toca a sí misma. Separa más las curvas.'}return''}
 const G=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283185*Math.random()),brain=()=>Float32Array.from({length:NW},()=>G()*.9);
 function think(w,inp,hid,out){let p=0;for(let h=0;h<NH;h++){let s=w[p++];for(let i=0;i<NI;i++)s+=w[p++]*inp[i];hid[h]=Math.tanh(s)}for(let o=0;o<NO;o++){let s=w[p++];for(let h=0;h<NH;h++)s+=w[p++]*hid[h];out[o]=Math.tanh(s)}}
 const at=(t,x,y)=>x<0||y<0||x>=t.W||y>=t.H?99:t.D[(y|0)*t.W+(x|0)];
 function ray(t,x,y,a){const cx=Math.cos(a),cy=Math.sin(a);let r=0;while(r<FAR){const g=RW/2-at(t,x+cx*r,y+cy*r);if(g<=.3)break;r+=Math.max(.8,g*.9)}return Math.min(r,FAR)}
 class Pop{constructor(n){this.n=n;this.gen=1;this.best=null;this.hist=[];this.tree=[];this.stuck=0;this.brains=Array.from({length:n},brain);this.from=Array(n).fill(-1);this.setCar(0)}
  /* -1: every car carries its own model, and copies inherit it */
  setCar(m){this.model=m;const o=Math.random()*MIX.length|0;this.mods=Array.from({length:this.n},(_,i)=>m<0?MIX[(i+o)%MIX.length]:m)}
  gene(m){return this.model>=0?this.model:Math.random()<.1?MIX[Math.random()*MIX.length|0]:m}
  start(t){this.t=t;this.step=0;const p=t.c[0];this.cars=this.brains.map((w,i)=>({i,net:w,wet:!!t.wet,path:[],n:0,mod:this.mods[i],car:CARS[this.mods[i]],x:p[0],y:p[1],a:t.ang,u:1,v:0,w:0,st:0,pd:0,ax:0,ay:0,sf:0,sr:0,out_:0,top:0,k:0,run:0,last:0,idle:0,live:true,done:0,lap:0,inp:new Float32Array(NI),ray:new Float32Array(7),hid:new Float32Array(NH),out:new Float32Array(NO),fit:0,line:this.from[i]}));this.alive=this.n}
  tick(){const t=this.t;this.step++;for(const c of this.cars){if(!c.live)continue;if(!c.lap&&this.step%3===1)c.path.push(c.x,c.y,c.a);c.n=this.step;for(let r=0;r<7;r++){c.ray[r]=ray(t,c.x,c.y,c.a+RAY[r]);if(t.night&&c.ray[r]>NL[r])c.ray[r]=NL[r];c.inp[r]=Math.sqrt(c.ray[r]/FAR)*2-1}c.inp[7]=c.u/VM;c.inp[8]=Math.max(-1,Math.min(1,Math.atan2(c.v,Math.max(c.u,2))*2.5));if(c.pilot)c.pilot(c);else think(c.net,c.inp,c.hid,c.out);
    const off=at(t,c.x,c.y)>RW/2+.6;c.off=off;drive(c,c.out[0],c.out[1],off,1/120);drive(c,c.out[0],c.out[1],off,1/120);if(c.u>c.top)c.top=c.u;
    const q=(c.y|0)*t.W+(c.x|0),d=at(t,c.x,c.y);if(d>OFF){c.hit=c.u;this.end(c);continue}let k=t.I[q],e=k-c.k;if(e>t.N/2)e-=t.N;if(e<-t.N/2)e+=t.N;if(Math.abs(e)<30){c.run+=e;c.k=k}
    if(c.run>c.last+3){c.last=c.run;c.idle=0}else if(++c.idle>130){this.end(c);continue}
    if(!c.lap&&c.run>=t.N)c.lap=this.step;if(c.run>=t.N*t.laps){c.done=this.step;this.end(c)}}
   if(this.step>60*Math.max(110,t.N*M/4))this.cars.forEach(c=>c.live&&this.end(c));return this.alive>0}
  end(c){c.live=false;this.alive--;c.fit=Math.max(0,c.last)/this.t.N;if(c.done)c.fit=LAPS+900/c.done*this.t.N/500}
  leader(){let b=null;for(const c of this.cars)if(c.live&&(!b||c.run>b.run))b=c;return b||[...this.cars].sort((a,b)=>b.fit-a.fit)[0]}
  /* selection: the best few stay, every other place goes to a copy with small changes */
  rank(){this.order=[...this.cars].sort((a,b)=>b.fit-a.fit);const b=this.order[0];const top=Math.max(0,...this.hist.slice(-12).map(h=>h[0]));this.stuck=b.fit>top+.02||b.fit>=1?0:this.stuck+1;this.hist.push([Math.min(LAPS,b.fit),b.lap?b.lap/60:0,this.cars.reduce((s,c)=>s+Math.min(LAPS,c.fit),0)/this.n]);if(!this.best||b.fit>this.best.fit||this.best.track!==this.t)this.best={w:b.net.slice(),mod:b.mod,fit:b.fit,track:this.t};return this.order}
  next(){const n=this.n,o=this.order,np=Math.max(2,Math.min(5,Math.round(n/8))),B=[],F=[],Mo=[],good=o[0].fit>=1;this.tree.push(this.cars.map(c=>[c.line,Math.min(LAPS,c.fit)]));if(this.tree.length>7)this.tree.shift();
   for(let i=0;i<n;i++){if(i<np){B.push(o[i].net.slice());F.push(o[i].i);Mo.push(o[i].mod);continue}if(i>=n-Math.max(1,n>>4)-(this.stuck>5?n>>3:0)&&!good){B.push(brain());F.push(-1);Mo.push(this.model<0?MIX[Math.random()*MIX.length|0]:this.model);continue}
    const r=Math.min(np-1,Math.random()*Math.random()*np|0),w=o[r].net.slice(),big=Math.random()<.25,hot=1+Math.min(1.5,this.stuck*.16),s=(good?.10:.22)*(big?2.2:1)*hot,p=(big?.35:.18)*Math.min(1.6,hot);if(Math.random()<.3){/* some copies mix two parents */const z=o[Math.random()*np|0].net;for(let k=0;k<NW;k++)if(Math.random()<.5)w[k]=z[k]}for(let k=0;k<NW;k++)if(Math.random()<p)w[k]+=G()*s;B.push(w);F.push(o[r].i);Mo.push(this.gene(o[r].mod))}
   this.par=o.slice(0,np).map(c=>c.i);this.brains=B;this.from=F;this.mods=Mo;this.gen++}}
 return{W0,H0,BW,BH,maze,RW,RAY,NI,NH,NO,NW,FAR,VM,LAPS,TRACKS,build,check,Pop,ray,M,OFF,CARS,MIX,NL,drive}})();
