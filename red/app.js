<script>(async()=>{
/* storage big enough for large networks; if the browser blocks it, everything still works until the page is closed */
const DB=await new Promise(ok=>{try{const q=indexedDB.open('learning-ia',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=q.onblocked=()=>ok(null);setTimeout(()=>ok(null),4000)}catch{ok(null)}});
const dbDo=(mode,f)=>new Promise((ok,no)=>{if(!DB)return no(Error('sin memoria'));const t=DB.transaction('s',mode),q=f(t.objectStore('s'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)}),get=k=>dbDo('readonly',s=>s.get(k)).catch(()=>null),put=(k,v)=>dbDo('readwrite',s=>v===null?s.delete(k):s.put(v,k));
self.EXTRA=await get('extra')||null;const GROW=await get('grow'),SAVED=await get('modelo');
const $=i=>document.getElementById(i),R=Math.random,TAU=Math.PI*2,rnd=(a,b)=>a+R()*(b-a),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,es=(v,d=0)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),pc=v=>(v>0&&v<.01?'<1':es(v*100))+' %';
const SC=[['Palabras','#4dff3a'],['Atención','#ffa93d'],['Red','#f72d9c'],['Aprender','#ffffff']],SOL=[0,.15,.05,1];
const N=makeNet(),{V,D,H,T,words,id}=N,VH=1536,VV=Math.min(V,4096),FULL=Math.round(5000*Math.max(1,Math.sqrt((TXT.length+N.chat.length)/8200)));let STEPS=FULL,TOP=.003;known=new Set(TXT);
$('np').textContent=es(N.n);$('nh').textContent=es(H);$('nf').textContent=es(TXT.length+N.chat.length);

/* ---------- state ---------- */
let scene=3,from=3,morph=1,auto=true,paused=false,sound=false,ac,T0=0,win=9,wamp=1,wp=[0,0];
let rest=0,training=true,loss=4.44,acc=0,know=0,shownK=0,saved=0,held=0,talkOK=0,talk=null,spoke=false,W0=0,fastOn=false,hist=[],sent=[id.la,id.luna],phase=0,pt=0,temp=.9,start=null,choice=1,probs=new Float32Array(V),att=new Float32Array(64),hid=new Float32Array(H),lay=[0,0,0,0,0],top=[],logs=[],total=0,ends=false,front=-1,sampleT=0;
const NN=1576,net=new Float32Array(NN),netT=new Float32Array(NN),attS=new Float32Array(64),pos=new Float32Array(V*3);
const LEN=()=>talk?(talk.n>7?[0,0,.03,.02,.03]:talk.n?[0,0,.22,.1,.14]:[.9,1,.9,.2,.2])[phase]:(auto?[1.9,2.3,2.4,1.5,1.5]:[1.1,1.4,1.7,1.1,1.4])[phase];

/* ---------- reading the network ---------- */
function run(){const L=sent.length;const i=L-1;W0=Math.max(0,L-8);N.forward(sent,L,talk?W0:0);
 probs=N.p.slice(i*V,i*V+V);hid=N.h.slice(i*H,i*H+H);att.fill(0);for(let j=W0;j<L;j++)for(let k=W0;k<=j;k++)att[(j-W0)*8+k-W0]=N.at[j*T+k];
 const pw=Array.from(probs,x=>Math.pow(x,1/(talk?temp*(talk.n>10?.2:.4):temp))),z=pw.reduce((a,b)=>a+b);let r=R()*z;choice=V-1;for(let k=0;k<V;k++)if((r-=pw[k])<=0){choice=k;break}
 top=[...probs.keys()].sort((a,b)=>probs[b]-probs[a]).slice(0,8);if(!top.includes(choice))top[7]=choice;
 const mean=(a,o,n)=>{let s=0;for(let k=0;k<n;k++)s+=Math.abs(a[o+k]);return s/n};lay=[mean(N.x0,i*D,D),mean(N.y,i*D,D),mean(N.h,i*H,H),mean(N.x2,i*D,D),probs[top[0]]];
 const nm=(a,o,n,to)=>{let m=1e-6;for(let k=0;k<n;k++)m=Math.max(m,Math.abs(a[o+k]));for(let k=0;k<n;k++)netT[to+k]=Math.abs(a[o+k])/m};
 for(let k=0;k<8;k++)netT[k]=k<L-W0?.25+.75*att[(i-W0)*8+k]:0;nm(N.x1,i*D,12,8);nm(N.h,i*H,VH,20);nm(N.x2,i*D,12,1556);for(let k=0;k<8;k++)netT[1568+k]=Math.sqrt(probs[top[k]])}
/* 3D map of the word vectors: principal components by power iteration, warm-started */
const pcs=[0,1,2].map(()=>Float32Array.from({length:D},()=>R()-.5));
function pca(it=2){const m=new Float32Array(D),E=N.w;for(let i=0;i<V;i++)for(let j=0;j<D;j++)m[j]+=E[i*D+j]/V;const pr=[];
 pcs.forEach((c,q)=>{for(let r=0;r<it;r++){const nx=new Float32Array(D);for(let i=0;i<V;i++){let s=0;for(let j=0;j<D;j++)s+=(E[i*D+j]-m[j])*c[j];for(let j=0;j<D;j++)nx[j]+=s*(E[i*D+j]-m[j])}
  for(let k=0;k<q;k++){let s=0;for(let j=0;j<D;j++)s+=nx[j]*pcs[k][j];for(let j=0;j<D;j++)nx[j]-=s*pcs[k][j]}const l=Math.hypot(...nx)||1;for(let j=0;j<D;j++)c[j]=nx[j]/l}pr.push(c)});
 const o=new Float32Array(V*3);let sd=[0,0,0];for(let i=0;i<V;i++)for(let q=0;q<3;q++){let s=0;for(let j=0;j<D;j++)s+=(E[i*D+j]-m[j])*pr[q][j];o[i*3+q]=s;sd[q]+=s*s/V}
 for(let i=0;i<V*3;i++){const v=o[i]/(Math.sqrt(sd[i%3])||1)*.52;pos[i]+=((Math.abs(v)>1.05?Math.sign(v)*1.05:v)-pos[i])*.35}}
function pickStart(){let s=start;if(!s){const t=TXT[R()*TXT.length|0].split(' ');s=t.slice(0,Math.max(2,t.length/2|0)).join(' ')};sent=s.split(' ').map(w=>id[w])}
const PROPER=new Set('learning william claude quijote don francia españa italia portugal alemania grecia japón perú cuba rusia china egipto argentina colombia noruega suecia austria polonia irlanda chile parís madrid roma lisboa berlín atenas tokio lima moscú pekín bogotá oslo estocolmo viena varsovia dublín santiago cervantes homero shakespeare lorca picasso velázquez goya leonardo romeo julieta'.split(' '));
/* words back into a written sentence */
function pretty(a){let s=a.map(i=>i===2?'¿?':words[i]).map(w=>N.CASE[w]||(PROPER.has(w)?w[0].toUpperCase()+w.slice(1):w)).join(' ').replace(/ ;/g,'.').replace(/ ([,:?!])/g,'$1').replace(/ es ([a-z])$/,(m,c)=>' es '+c.toUpperCase()).replace(/(\d), (\d)/g,'$1,$2').replace(/([¿¡]) /g,'$1').replace(/\bia\b/g,'IA').replace(/la habana/,'La Habana').replace(/el cairo/,'El Cairo').replace(/buenos aires/,'Buenos Aires').replace(/montju c\b/gi,'Montjuic').replace(/Berners lee/i,'Berners-Lee').replace(/\bal Ándalus/gi,'Al-Ándalus');s=s.replace(/(^|[.?!] )([¿¡]?)([a-zñáéíóú])/g,(m,p,q,c)=>p+q+c.toUpperCase());return s}
const text=()=>{const k=sent.indexOf(1);return k<0?(sent.some(i=>i===3||words[i]===',')?pretty(sent):sent.map(i=>words[i]).join(' ')):pretty(sent.slice(k+1))};
const view=()=>sent.slice(W0);

/* ---------- WebGL ---------- */
const cv=$('gl');let P0=null;let gl,U={},NP=0,GW=1,GH=1,dpr=1;const tex=new Float32Array(4096*3*4);
function initGL(){gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return;
 const sh=(ty,i)=>{const s=gl.createShader(ty);gl.shaderSource(s,$(i).textContent.trim());gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'vs'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'fs'));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));gl=null;return}gl.useProgram(p);
 for(const k of'tAMWGDBPabVFnLX')U[k]=gl.getUniformLocation(p,k);
 NP=innerWidth<700?80000:130000;const d=new Float32Array(NP*4);for(let i=0;i<d.length;i++)d[i]=R();gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'s');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4096,3,0,gl.RGBA,gl.FLOAT,null);
 P0=p;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.02,.02,.027,1)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});cv.addEventListener('webglcontextrestored',()=>{initGL();initWires();Big.init()});
const prog=()=>clamp(N.step/STEPS);
/* the wires: same positions as the particle shader, drawn as light that adds up where it crosses */
let HP=null,HU={},HV=null;function initWires(){HP=null;if(!gl)return;const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},v=$('vs').textContent.trim(),q=gl.createProgram();gl.attachShader(q,sh(gl.VERTEX_SHADER,v.slice(0,v.indexOf('void sc('))+$('hv').textContent));gl.attachShader(q,sh(gl.FRAGMENT_SHADER,$('qf').textContent.trim()));gl.linkProgram(q);if(!gl.getProgramParameter(q,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(q));return}for(const k of'tADBFnX')HU[k]=gl.getUniformLocation(q,k);HV=gl.createVertexArray();HP=q}
function wires(){if(!HP)return;const m=morph<1?clamp(morph*1.6-.3):1,old=gl.getParameter(gl.VERTEX_ARRAY_BINDING);let on=false;for(const[s,k]of morph<1?[[from,1-clamp(morph*2.2)],[scene,m]]:[[scene,1]]){if(s!==1&&s!==2||k<=.01)continue;if(!on){on=true;gl.useProgram(HP);gl.bindVertexArray(HV);gl.blendFunc(gl.ONE,gl.ONE)}const f=(q,v)=>gl.uniform1f(HU[q],v);f('t',T0);f('A',GW/GH);f('F',front);f('n',Math.min(8,sent.length));f('B',s);f('D',k*(GH*dpr>900?1.2:1));gl.uniform1i(HU.X,0);gl.drawArrays(gl.LINES,0,(s===1?3200:3840)*48)}if(on){gl.bindVertexArray(old);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P0)}}
function drawGL(){if(!gl)return;for(let i=0;i<NN;i++)tex[i*4]=net[i];for(let i=0;i<VV;i++){const o=16384+i*4;tex[o]=pos[i*3];tex[o+1]=pos[i*3+1];tex[o+2]=pos[i*3+2];tex[o+3]=!training&&sent.includes(i)?1:0}for(let i=0;i<64;i++)tex[32768+i*4]=attS[i];
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4096,3,gl.RGBA,gl.FLOAT,tex);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT);const f=(k,v)=>gl.uniform1f(U[k],v);
 f('t',T0);f('A',GW/GH);f('M',morph);f('W',9);f('D',dpr*clamp(GH/520,.85,1.35));f('B',wamp);f('a',morph<1?from:scene);f('b',scene);f('V',VV);f('F',front);f('n',Math.min(8,sent.length));f('L',prog());f('G',mix(SOL[from],SOL[scene],morph<1?morph:1));gl.uniform1i(U.X,0);gl.uniform2f(U.P,wp[0],wp[1]);gl.drawArrays(gl.POINTS,0,NP);wires()}

/* ---------- overlay: same projections as the shader ---------- */
const fx=$('fx'),g=fx.getContext('2d');let FW=1,FH=1,oy=0,LC={},CC={};
function size(){if(Mapa.on)Mapa.fit();dpr=Math.min(2,devicePixelRatio||1);GW=cv.clientWidth;GH=cv.clientHeight;cv.width=GW*dpr;cv.height=GH*dpr;FW=fx.clientWidth;FH=fx.clientHeight;fx.width=FW*dpr;fx.height=FH*dpr;g.setTransform(dpr,0,0,dpr,0,0);oy=$('stage').offsetTop;
 const c=$('los');c.width=c.clientWidth*dpr;c.height=c.clientHeight*dpr;LC={x:c.getContext('2d'),w:c.clientWidth,h:c.clientHeight};LC.x.setTransform(dpr,0,0,dpr,0,0);const e=$('cells');e.width=e.clientWidth*dpr;e.height=e.clientHeight*dpr;CC={x:e.getContext('2d'),w:e.clientWidth,h:e.clientHeight};CC.x.setTransform(dpr,0,0,dpr,0,0);drawLoss()}
const px=p=>[(p[0]/(GW/GH)*.5+.5)*GW,(.5-p[1]*.5)*GH];
function wpos(i){const A=GW/GH,a=T0*.16,x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],X=Math.cos(a)*x-Math.sin(a)*z,Z=Math.sin(a)*x+Math.cos(a)*z,d=1/(1+Z*.35);return[X*d*Math.min(A,1.5)*.8,y*d*Math.min(1,A)*.7-.02,d]}
function tok(i){const A=GW/GH,m=Math.min(1,A),n=Math.min(8,sent.length),sp=Math.min(.42*m,1.72*Math.min(A,1.5)/n);return[(i-(n-1)/2)*sp,-.20]}
function ball(){const u=prog(),A=GW/GH,a=mix(-2.3,2.6,u),r=mix(1.12,0,Math.pow(u,.7)),x=.12+r*Math.cos(a)*.95,z=.08+r*Math.sin(a)*.8,dx=x-.12,dz=z-.08,y=.62*(dx*dx+dz*dz)-.30+.075*Math.sin(x*6+.5)*Math.cos(z*7)+.05*Math.sin(x*13+z*4)+.055,c=Math.cos(.62),s=Math.sin(.62),Y=y*c-z*s,Z=y*s+z*c,d=1/(1+Z*.28);return[x*d*Math.min(A,1.7)*.82,Y*d*.86*Math.min(1,A*1.05)-.12]}
function anchor(){const A=GW/GH,m=Math.min(1,A);if(scene===0)return wpos(sent[sent.length-1]);if(scene===1)return tok(Math.min(8,sent.length)-1);if(scene===3)return ball();const f=clamp(front,0,4),l=Math.round(f),r=[.4,.56,.8,.56,.4][l]*m;return[(f*.5-1)*Math.min(A,1.75)*.74,r*.88+.02]}
let an=[0,0],cb=[0,0];
function label(s,x,y,hot,box){g.font=(hot?'700 14px':'500 13px')+' "JetBrains Mono",monospace';const w=g.measureText(s).width;x=clamp(x,w/2+4,GW-w/2-4);if(hot||box){g.fillStyle='#050507';g.globalAlpha*=.75;g.fillRect(x-w/2-4,y-14,w+8,20);g.globalAlpha=1}g.fillStyle=hot?'#fff':SC[scene][1];g.textAlign='center';g.fillText(s,x,y)}
function overlay(dt){g.clearRect(0,0,FW,FH);const col=SC[scene][1],tg=px(anchor()),e=1-Math.pow(.003,dt),busy=win<1.5;g.save();g.translate(0,oy);
 if(morph>.75&&scene===0){const all=[...Array(V).keys()].slice(1).map(i=>({i,p:wpos(i)})).sort((a,b)=>b.p[2]-a.p[2]);const used=[];const cur=training?[]:sent,put=(o,h)=>{const q=px(o.p);q[1]-=12;if(q[1]<74||q[1]>GH-74)return;if(!h&&used.some(u=>Math.abs(u[0]-q[0])<66&&Math.abs(u[1]-q[1])<20))return;used.push(q);g.globalAlpha=h?1:.85;label(nm(o.i),q[0],q[1],h)};all.filter(o=>cur.includes(o.i)).forEach(o=>put(o,1));all.slice(0,26).filter(o=>!cur.includes(o.i)).forEach(o=>put(o,0));g.globalAlpha=1}
 if(morph>.75&&scene===1)view().forEach((w,i)=>{const q=px(tok(i));label(nm(w),q[0],q[1]+26+(sent.length>4?i%3*19:0),1)});
 if(morph>.75&&scene===2&&!training){g.globalAlpha=1;const q=px([Math.min(GW/GH,1.75)*.74,0]);if(phase>=2){const tp=top.slice(0,3);tp.forEach((k,i)=>label(nm(k),GW-46,GH*.5-22+i*24,phase>2?k===choice:!i,1))}}
 an=an.map((v,i)=>mix(v,tg[i],e));const w=$('call').offsetWidth,right=an[0]+52+w<GW-10,bx=clamp(right?an[0]+50:an[0]-50-w,10,GW-w-10),hit=bx<an[0]+14&&bx+w>an[0]-14,by=clamp(hit?an[1]+30:an[1]-70,66,GH-120);cb=[mix(cb[0],bx,e),mix(cb[1],by,e)];
 $('call').style.transform=`translate(${cb[0]}px,${cb[1]}px)`;$('call').style.opacity=busy?0:1;g.globalAlpha=busy?0:1;g.strokeStyle='#d5d1db';g.lineWidth=1;g.strokeRect(an[0]-7,an[1]-7,14,14);const ex=cb[0]+w/2>an[0]?cb[0]:cb[0]+w;g.beginPath();g.moveTo(an[0]+(ex>an[0]?7:-7),an[1]);g.lineTo(ex,cb[1]+(cb[1]>an[1]?8:36));g.stroke();
 g.restore();
 g.globalAlpha=1}

/* ---------- sound ---------- */
function tone(f,t,d,v=.05,ty='square'){if(!sound||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime+t;o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)}

/* ---------- moments ---------- */
let bt1,bt2;
function flash(word,note,big){$('boom').className='big';const d=document.createElement('div'),p=document.createElement('p');d.textContent=word;p.textContent=note;$('boom').replaceChildren(d,p);clearTimeout(bt1);clearTimeout(bt2);const L=big?2100:1150;bt1=setTimeout(()=>$('boom').classList.add('out'),L);bt2=setTimeout(()=>$('boom').replaceChildren(),L+350);
 win=0;(big?[523,784]:[660]).forEach((f,i)=>tone(f,i*.09,.3,.03))}

/* ---------- scenes ---------- */
$('scenes').innerHTML=SC.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('')+'<button id="auto">Auto</button><button type="button" id="mpb" aria-pressed="false">Mapa</button>';
function marks(){document.querySelectorAll('#scenes [data-i]').forEach((b,i)=>b.setAttribute('aria-pressed',i===scene));$('auto').setAttribute('aria-pressed',auto);document.documentElement.style.setProperty('--ac',SC[scene][1])}
function go(i){if(i===scene)return;from=scene;scene=i;morph=calm?1:0;marks();drawLoss()}

/* ---------- phases ---------- */
const WHY=[()=>`Cada palabra se convierte en ${D} números. Las que se usan de forma parecida acaban <b>cerca unas de otras</b> en este mapa.`,()=>{const v=view(),i=v.length-1,b=[...Array(i+1).keys()].sort((a,c)=>att[i*8+c]-att[i*8+a])[0];return`«${nm(v[i])}» mira las palabras anteriores para entender el contexto. Ahora se fija sobre todo en <b>«${nm(v[b])}»</b> (${pc(att[i*8+b])}).`},()=>`Los números cruzan las capas. Se encienden <b>${hid.filter(x=>x>0).length} de las ${H} neuronas</b> ocultas; las demás se quedan a cero.`,()=>`La red da una probabilidad a cada una de sus ${V-1} palabras y al punto final. La favorita es <b>«${nm(top[0])}»</b> (${pc(probs[top[0]])}).`,()=>choice===0?'Ha elegido el punto: <b>la frase ha terminado</b>.':`Sortea según esas probabilidades y escribe <b>«${words[choice]}»</b>. Luego lo repite todo con la frase un poco más larga.`];
const nm=i=>i===0?'fin':i===2?'¿?':i===3?'punto':words[i];
function enter(){pt=0;if(phase===0){run();if(auto)go(0)}if(phase===1&&auto)go(1);if(phase===2&&auto)go(2);if(!talk||phase<2)$('why').innerHTML=WHY[phase]();else if(!talk.n&&phase===2)$('why').innerHTML='Ahora elige <b>la respuesta palabra a palabra</b>: calcula, escribe una y vuelve a empezar con lo que lleva escrito.';tone(420+phase*110,0,.05,.025);
 if(phase===4&&talk){const c=choice;if(c===0||sent.length>=T-1){if(c)sent.push(c);ends=true}else sent.push(c);talk.n++;const a=sent.slice(sent.indexOf(1)+1);talk.el.textContent=pretty(a)+(ends&&!/[?!]$/.test(pretty(a))?'.':'');$('talk').scrollTop=1e6}
 else if(phase===4){const c=choice,p=probs[c];if(c===0){const s=text(),k=known.has(s);logs.unshift({s,k});logs.length=Math.min(8,logs.length);total++;ends=true;drawLog();flash('fin',k?'Frase que ya había leído':'Frase inventada por la red',true)}else{sent.push(c);ends=sent.length>=14;flash(words[c],pc(p)+' de probabilidad');if(ends){const s=text();logs.unshift({s,k:known.has(s)});logs.length=Math.min(8,logs.length);total++;drawLog()}}}
 slowUI()}
function next(){if(phase===4){if(ends&&talk){ends=false;talk=null;spoke=true;rest=14;lock();return}if(talk){run();phase=2}else{phase=0;if(ends){ends=false;pickStart()}}}else phase++;enter()}
function fresh(){if(document.activeElement===$('ci')&&spoke){rest=4;return}spoke=false;ends=false;talk=null;lock();phase=0;pickStart();enter()}
/* training lives in a worker */
let bg=false,rep=null;/* background training: see below */
let t00=0,s00=0,send,runId=0,lastTry=0;const onTrain=m=>{if(m.id!==runId||!training)return;N.w.set(m.w);N.step=m.step;if(bg&&bgTrain(m))return;loss=hist.length?mix(loss,m.loss,.25):m.loss;hist.push([m.step,loss]);if(m.know!==undefined)know=Math.max(know,m.know);if(m.done){know=1;acc=m.acc;setTimeout(()=>Mas.hito(),1500)}pct();if(!m.done&&performance.now()-saved>30000){saved=performance.now();store(true)}pca(1);{const u=m.step-s00,q=(performance.now()-t00)/1000/Math.max(1,u)*(STEPS-m.step);$('cst').textContent=u<60?'aprendiendo a hablar':q>75?`faltan unos ${Math.round(q/60)} min`:`faltan unos ${Math.max(5,Math.round(q/5)*5)} s`}
 if(m.step-lastTry>=80&&!m.done){lastTry=m.step;const seeds=['hola »','la luna','quien eres »','la capital','cual es la capital de japon »','que es la ram »','como se dice perro en ingles »'];sent=seeds[(m.step/240|0)%7].split(' ').map(w=>id[w]);while(sent.length<15){N.forward(sent,sent.length);const o=(sent.length-1)*V;let b=0,r=R();for(let k=0;k<V;k++)if((r-=N.p[o+k])<=0){b=k;break}if(!b)break;sent.push(b)}run()}
 if(m.done){held=m.held;talkOK=m.talk;training=false;pct();rest=2.6;for(let i=0;i<8;i++)pca();const ok=store();sizeInfo();flash('100 %','Ya no puede aprender más con sus ejemplos',true);$('why').innerHTML=`Tras ${es(STEPS)} rondas de práctica ya no mejora más: los ${es(N.n)} parámetros guardan los patrones de ${es(TXT.length+N.chat.length)} ejemplos. <b>Ya puedes hablar con ella</b>.`;mst();lock();hello();say(ok?'Guardado en este dispositivo. La próxima vez se abre ya entrenada.':'Aquí no se puede guardar solo. Usa «Descargar copia».')}};
let wk=null,noWk=false;const kill=()=>{if(wk){wk.terminate();wk=null}},boot=()=>{const src='self.EXTRA='+JSON.stringify(self.EXTRA)+';'+$('model').textContent+';const T=trainer(makeNet(),(m,t)=>postMessage(m,t),'+FULL+');onmessage=e=>T(e.data)',u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));wk=new Worker(u);wk.onmessage=e=>{const d=e.data;onTrain(d);if(d.done&&!training)kill()};wk.onerror=()=>{if(noWk)return;noWk=true;kill();local();if(training)retrain()}};
send=m=>{if(m.stop){kill();return}if(!wk){if(!m.start)return;try{boot()}catch{noWk=true;local();send(m);return}}wk.postMessage(m)};
function local(){const T=trainer(makeNet(),onTrain,FULL);send=T}
const LEARN='La red empieza con números al azar. Lee frases de ejemplo, falla, mide su error y <b>corrige cada conexión un poco</b>.';
/* the percentage: how many of its own questions it already answers right; 100 % only when practising more no longer helps */
function pct(){shownK=training?Math.min(.99,know):1;$('acc').textContent=es(Math.floor(shownK*100+1e-6))+' %';const tr=training?Math.min(.99,N.step/STEPS):1,p=es(Math.floor(tr*100+1e-6))+' %';$('trn').textContent=p;$('a4').textContent=training?`${es(N.step)} de ${es(STEPS)}`:p;$('a5').textContent=$('acc').textContent;$('bar').firstChild.style.width=tr*100+'%';$('bar').lastChild.style.width=shownK*100+'%';$('bar').setAttribute('aria-valuenow',Math.floor(shownK*100))}
function resume(){training=true;auto=true;t00=performance.now();s00=N.step;lastTry=N.step;sent=[id.la,id.luna];front=-1;go(3);marks();mst();lock();pct();$('why').innerHTML=LEARN;send({start:++runId,fast:fastOn,pause:false,w:N.w.slice(),step:N.step,know,S:STEPS,top:TOP})}
/* the version trained for longer, packed with the page */
/* pieces of a very long line that an earlier version cut in two */
const BAD=s=>s.includes(' = ')||s==='¿Qué es la inteligencia artificial generativa?';
async function ready(){$('usa').disabled=true;$('usa').textContent='Cargando...';try{const b=unpack(await(await fetch('modelo.json')).json()),E=b.extra,us=new Set(E.chat.map(c=>c.u)),ts=new Set(E.txt),mc=X.chat.filter(c=>c.p||!us.has(c.u)&&!BAD(c.r[0])),pu=new Set(mc.filter(c=>c.p).map(c=>c.u)),mt=X.txt.filter(t=>!ts.has(t)&&!BAD(t)),h=Math.max(H,b.H),mine=mc.length+mt.length;runId++;send({stop:1});
 await put('extra',{txt:[...E.txt,...mt],chat:[...E.chat.filter(c=>!pu.has(c.u)),...mc],H:h,pack:true,nt:mt.length,nc:mc.length});
 /* what the person added on top still has to be practised; without additions it opens ready to talk */
 if(mine||h!==b.H){await put('modelo',null);await put('grow',{w:b.w,V:b.V,H:b.H,T:b.T,know:1,words:b.words})}else{await put('grow',null);await put('modelo',{v:signOf(b.words),H:b.H,part:false,know:1,w:b.w,step:1,steps:1,top:.003,acc:b.acc,held:b.held,talkOK:b.talkOK,hist:[],at:Date.now()})}location.reload();return}catch(e){say(e?.message==='sin memoria'?'Este navegador no deja guardar la versión ya entrenada. Puedes esperar a que aprenda.':'No se ha podido cargar la versión ya entrenada. Puedes esperar a que aprenda.')}$('usa').disabled=false;$('usa').textContent='Usar la ya entrenada'}
/* carry on from a smaller network: it keeps what it knew and practises the new things */
function expand(b){N.grow(b);STEPS=Math.round(Math.min(9000,Math.max(900,600+N.fresh.length*4)));TOP=N.fresh.length<N.more.length?.0007:.0016;know=0;hist=[];for(let i=0;i<20;i++)pca();run();resume();$('why').innerHTML=`Ha crecido sin olvidar: conserva lo que sabía y ahora practica <b>lo que le has añadido</b>.`;say('Ampliada. Está practicando lo nuevo.');Mas.nota('Tu red ha crecido y practica lo nuevo.');store(true)}
function retrain(){STEPS=FULL;TOP=.003;know=0;s00=0;saved=performance.now();hist=[];training=true;auto=true;loss=Math.log(V);acc=0;lastTry=0;N.step=0;sent=[id.la,id.luna];front=-1;talk=null;spoke=false;t00=performance.now();go(3);marks();mst();lock();pct();$('why').innerHTML=LEARN;send({start:++runId,fast:fastOn,pause:false,S:STEPS,top:TOP})}
/* what it learned stays on the device */
const raw=s=>{const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);return b.buffer},signOf=w=>w.length+'|'+w.join('').split('').reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7),sign=signOf(words);
try{for(const o of['sinapsis-2','sinapsis-3','sinapsis-4','learning-ia-1','learning-ia-2'])localStorage.removeItem(o)}catch{}
function store(part){if(!DB)return false;put('modelo',{v:sign,H,part:!!part,know,w:N.w.slice(),step:N.step,steps:STEPS,top:TOP,acc,held,talkOK,hist:hist.filter((_,i)=>i%3===0),at:Date.now()}).catch(()=>say('No queda sitio para guardar. Usa «Descargar copia».'));return true}
/* the packed model keeps its weights as 16-bit numbers with one scale per block of 256 */
function unpack(d){const q=new Int16Array(raw(d.q)),k=new Float32Array(raw(d.k)),w=new Float32Array(q.length);for(let i=0;i<w.length;i++)w[i]=q[i]*k[i>>8];return{...d,w}}
function restore(){const d=SAVED;if(!d||d.v!==sign||d.H!==H||!d.w)return false;/* models saved when answers were shorter have fewer positions */const gap=N.n-d.w.length;if(gap&&gap===(T-48)*D){const w=new Float32Array(N.n),c=(V+48)*D;w.set(d.w.subarray(0,c));w.set(d.w.subarray(c),c+gap);d.w=w}else if(gap)return false;N.w.set(d.w);N.step=d.step;STEPS=d.steps;TOP=d.top;acc=d.acc;held=d.held;talkOK=d.talkOK;know=d.know;hist=d.hist||[];loss=hist.length?hist[hist.length-1][1]:0;training=!!d.part;say(d.part?'Sigue aprendiendo desde donde lo dejó.':'Cargado lo que aprendió el '+new Date(d.at).toLocaleString('es-ES',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+'.');return true}

/* what someone types, as the network reads it: no accents, small numbers in words */
const plain=s=>fold(s.replace(/(\d)\s*[x*×]\s*(?=\d)/gi,'$1 por ').replace(/(\d)\s*-\s*(?=\d)/g,'$1 menos ').replace(/\+/g,' más ').replace(/(?<![\p{L}\d])\d+(?![\p{L}\d])/gu,d=>' '+(+d<=100?NUMW(+d):d)+' '));
/* ---------- making it bigger ---------- */
const X={txt:[...(self.EXTRA?.txt||[])],chat:[...(self.EXTRA?.chat||[])]},toks=s=>(s.toLowerCase().match(/[a-z0-9ñáéíóúü]+|[¿?¡!,.:]/g)||[]).length;
let addQ=0,addT=0;
/* "question = answer" lines become conversation; anything else is read as plain sentences */
function readText(s){const old=new Set(X.chat.map(c=>c.u)),redo=new Set();const had=new Set(X.chat.map(c=>c.u+'|'+c.r[0])),hadT=new Set(X.txt);let q=0,t=0,cutN=0,ask=null;
 const fit=a=>{a=a.trim();if(toks(a)<=110)return a;cutN++;let o='';for(const p of a.split(/(?<=[.!?])\s+/)){if(toks(o+' '+p)>110)break;o=(o+' '+p).trim()}return o||a.split(/\s+/).slice(0,85).join(' ')},
 qa=(u,a)=>{u=plain(u).split(' ').slice(0,12).join(' ');a=fit(a);if(!u||!a||had.has(u+'|'+a))return;had.add(u+'|'+a);if(old.has(u)&&!redo.has(u)){redo.add(u);X.chat=X.chat.filter(c=>c.u!==u)}X.chat.push({u,r:[a]});q++};
 for(const l0 of s.replace(/\r/g,'').split('\n')){const l=l0.trim();if(!l||l[0]==='#')continue;if(q+t>=12000)break;let m;
  if(m=l.match(/^(?:P|pregunta)\s*[:.]\s*(.+)$/i)){ask=m[1];continue}if(ask&&(m=l.match(/^(?:R|respuesta)\s*[:.]\s*(.+)$/i))){qa(ask,m[1]);ask=null;continue}
  if(m=l.match(/^(.{1,600}?)\s*(?:=>|=|\t|\|)\s*(.+)$/)){for(const u of m[1].split('/'))qa(u,m[2]);continue}
  for(let p of l.split(/(?<=[.!?])\s+/)){p=p.trim();if(toks(p)<3)continue;if(toks(p)>110)p=p.split(/\s+/).slice(0,85).join(' ');if(hadT.has(p))continue;hadT.add(p);X.txt.push(p);t++;const e=p.match(/^(.{2,40}?) (es|son|fue|fueron) .+$/i);if(e&&e[1].split(' ').length<6){const n=e[1].replace(/^(el|la|los|las|un|una) /i,'');for(const u of[(/^fue/.test(e[2])?'quién ':'qué ')+e[2]+' '+e[1],n,'háblame de '+n])qa(u,p)}}}
 return{q,t,cutN}}
function sizeInfo(){const h=+$('neu').value,nv=V+Math.round((addQ*4+addT*6)*.25),n=nv*(2*D+1)+T*D+3*D*D+2*D*h+h;$('sz').textContent=`${es(h)} neuronas, unos ${es(n/1e6,1)} millones de parámetros y ${es(n*4/1e6,0)} MB en el dispositivo.`+(h>3072?' En un móvil tardará bastante.':'');$('grow').disabled=!(addQ+addT)&&h===H}
async function applyGrow(){$('grow').disabled=true;$('grow').textContent='Preparando...';try{if(!training||know>.3)await put('grow',{w:N.w.slice(),V,H,T,know,words});else await put('grow',null);await put('extra',{txt:X.txt,chat:X.chat,H:+$('neu').value,pack:self.EXTRA?.pack,nt:addT,nc:addQ});await put('modelo',null);location.reload()}catch{$('grow').textContent='Ampliar';$('ax').textContent='No se ha podido guardar en este dispositivo, así que no se puede ampliar aquí.'}}

/* ---------- chat ---------- */
const UV=[...new Set(N.chat.flatMap(c=>c.t.slice(0,c.s)))].filter(i=>i>3).map(i=>words[i]),US=new Set(UV);
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}return x-i<=1&&y-i<=1||x-i===2&&y-i===2&&a[i]===b[i+1]&&a[i+1]===b[i]}
function hear(s){const lost=[],t=plain(s).split(' ').filter(Boolean).slice(0,12).map(w=>{if(US.has(w))return id[w];const c=w.length>3&&UV.find(u=>u.length>3&&near(u,w));if(c)return id[c];lost.push(w);return 2});return{t,lost}}
function bubble(t,c){const d=document.createElement(c==='note'?'small':'div');if(c==='me')d.className='me';d.textContent=t;$('talk').append(d);while($('talk').childElementCount>40)$('talk').firstChild.remove();$('talk').scrollTop=1e6;return d}
function lock(){if(window.avanzado?.())return lock2();const busy=training||!!talk;$('cs').disabled=busy;document.querySelectorAll('#sug button').forEach(b=>b.disabled=busy);$('pre').hidden=!training&&!!self.EXTRA?.pack;$('pre').lastElementChild.hidden=!training;$('cst').textContent=training?'aprendiendo a hablar':talk?'pensando':'lista'}
function lock2(){const busy=training||!!talk;$('cs').disabled=busy;$('pre').hidden=!training&&!!self.EXTRA?.pack}
function hello(){$('talk').textContent='';bubble('¡Ya sé hablar un poco! Pregúntame algo sencillo.')}
const grave=s=>/suicid|matarme|quitarme la vida|quiero morir|no quiero (seguir )?viv|hacerme daño|autolesion/i.test(fold(s))||/hacerme da[nñ]o/i.test(s),APOYO='Soy un programa y no puedo ayudarte con esto como mereces, pero hay personas que sí. En España, llama al 024, gratis y a cualquier hora. Si hay peligro ahora mismo, llama al 112.';
function chat(s){s=s.trim();if(!s||training||talk)return;bubble(s,'me');$('ci').value='';play();
 if(grave(s)){bubble(APOYO);return}
 const{t,lost}=hear(s);if(!t.length){bubble('Escríbeme con palabras, por favor.');return}if(lost.length)bubble('No conoce: '+lost.join(', '),'note');
 rest=0;ends=false;talk={n:0,el:bubble('...')};lock();sent=[...t,1];phase=0;enter()}

/* ---------- advanced mode: an open language model runs on the phone, next to the person's own network ---------- */
{const M=window.Android?.motorEstado?window.Android:null,HF='https://huggingface.co/bartowski/',
 BIG=['Qwen_Qwen3.5-2B-GGUF/resolve/main/Qwen_Qwen3.5-2B-Q4_K_M.gguf','Descargar el completo','1,4 GB, contesta mejor'],SMALL=['Qwen_Qwen3.5-0.8B-GGUF/resolve/main/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf','Descargar el ligero','0,6 GB, más rápido y más torpe'];
 let heavy=false,turns=[],lastU='',away=0,slept=false,sure_=1,asked='',segs=[],tint=false,on=false,ready=false,opening=false,busy=false,el=null,txt='',was=false,first=0,queue=null;const T2=$('talk2'),st=()=>{try{return JSON.parse(M.motorEstado())}catch{return{}}};
 const html=s=>{const e=x=>x.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),line=x=>e(x).replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/^#{1,4} (.+)$/gm,'<b>$1</b>').replace(/^(\s*)[*-] /gm,'$1• ');return s.split(/```/).map((p,i)=>i%2?'<pre>'+e(p.replace(/^[\w+#-]*\n/,'').replace(/\n$/,''))+'</pre>':line(p)).join('')};
 const add=(t,c)=>{const d=document.createElement(c==='note'?'small':'div');if(c==='me')d.className='me';d.textContent=t;T2.append(d);T2.scrollTop=1e6;return d},low=()=>T2.scrollHeight-T2.scrollTop-T2.clientHeight<160;
 const label=()=>{$('as').textContent=busy?'Parar':'Enviar';$('as').disabled=!ready&&!busy;$('ai').disabled=!ready;$('av1').disabled=!ready||busy;if(on)$('cst').textContent=busy?(txt?'escribiendo':'pensando'):ready?'lista, sin internet':opening?'abriendo':'';$('anew').disabled=busy};
 const btn=(t,d,f)=>{const b=document.createElement('button');b.type='button';const s=document.createElement('b');s.textContent=t;b.append(s);if(d){b.append(document.createElement('br'),d)}b.onclick=f;$('avb').append(b)};
 const system=()=>'Eres Learning IA, un asistente que habla en español de España con claridad y simpatía. La app la ha creado William. Funcionas dentro del móvil, sin internet, con un modelo de lenguaje abierto (Qwen). Hoy es '+new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'. Contesta siempre en español, salvo que te pidan otro idioma. Explica las cosas con detalle, en varios párrafos y con ejemplos cuando ayuden; si te saludan o la pregunta es sencilla, contesta corto. No inventes datos, nombres ni fechas: si no estás seguro, dilo. No puedes consultar noticias ni páginas web.'+(Mas.mem.length?' Lo que sabes de la persona con la que hablas, porque te lo ha contado: '+Mas.mem.join('; ')+'. Úsalo solo cuando venga al caso.':'');
 const line=(k,s)=>M.motorEnviar(k+' '+s.replace(/\\/g,'\\\\').replace(/\r/g,'').replace(/\n/g,'\\n'));
 function setup(note){const e=st();$('avb').textContent='';$('af').hidden=$('ap').hidden=!e.modelo;$('avb').hidden=!!e.modelo;$('avi').textContent=note||'';
  if(!e.modelo&&!e.copiando){const big=!(e.ram<6);$('avt').innerHTML='Aquí puedes conversar de casi todo con un modelo de lenguaje abierto (Qwen, de Alibaba) que funciona <b>dentro de tu móvil y sin internet</b>. No lo has entrenado tú: es mucho más grande que tu red. Se instala una sola vez.';
   for(const[i,[u,t,d]]of(big?[BIG,SMALL]:[SMALL,BIG]).entries())btn(i?'O '+t[0].toLowerCase()+t.slice(1):'1. '+t+' (recomendado)',d,()=>M.motorDescargar(HF+u));btn('2. Cargar el archivo descargado','Búscalo en Descargas. Termina en .gguf',()=>M.motorElegir())}
  else if(e.copiando)$('avt').textContent='Instalando el modelo. No cierres la app.';else $('avt').textContent=''}
 function open(){const e=st();if(!e.modelo||ready||opening)return;
  if(!heavy&&e.libre!=null&&e.mb>e.libre-600){const g=v=>(Math.max(0,v)/1000).toFixed(1).replace('.',',')+' GB';$('avt').textContent='Este modelo ocupa '+g(e.mb)+' y ahora mismo el móvil tiene libres '+g(e.libre)+'. Puede ir muy lento o cerrarse. Cierra otras apps, o usa uno más pequeño.';$('avb').hidden=false;$('avb').textContent='';btn('Abrirlo de todas formas','',()=>{heavy=true;$('avb').hidden=true;open()});btn('Volver a mirar la memoria','Después de cerrar otras apps',()=>{$('avb').hidden=true;$('avt').textContent='';open()});btn('Cargar otro modelo','Sustituye al que tienes',()=>M.motorElegir());for(const d of doors.splice(0))d[1](Error('el modelo ocupa más memoria de la que hay libre: ábrelo primero en Lenguaje, Avanzado'));return}
  opening=true;$('avt').textContent='Abriendo el modelo...';label();M.motorAbrir()}
 function calm2(b){/* the drawing and the training rest while the big model thinks */if(b){if(!paused){was=true;paused=true;send({pause:true});$('pause').textContent='Seguir'}}else if(was){was=false;play()}}
 function mode(b){on=b;Mapa.show(false);$('mred').setAttribute('aria-pressed',!b);$('mav').setAttribute('aria-pressed',b);$('mio').hidden=b;$('av').hidden=!b;Big.show(b&&!!M);if(!b)marks();if(M)M.motorEnviar(b&&!document.body.classList.contains('gr')?'G 1':'G 0');if(!b){V.end();lock();calm2(false);return}
  if(!M){$('avt').textContent='El modo avanzado usa un modelo grande y solo funciona en la app de Android, desde la versión 3.0.';$('af').hidden=$('ap').hidden=$('avb').hidden=true;$('cst').textContent='solo en la app';return}
  setup();open();calm2(true);label();away=0}
 function ask(v){if(busy){M.motorEnviar('P');return}const s=(v||$('ai').value).trim();if(!s||!ready)return;if(!v){$('ai').value='';grow()}add(s,'me');asked=s;if(!grave(s)&&Mas.recall){const k=Mas.hearMe(s);if(k){asked='';add('Guardado en la memoria: '+k,'note')}}if(grave(s)){add(APOYO);if(v){V.say(APOYO);V.done=true}return}
  if(!line('U',v?s+'\n\n(Te hablo por voz. Contéstame como en una conversación: en pocas frases, sin listas, símbolos ni emojis.)':s)){lost('');return}lastU=s;busy=true;txt='';Big.say('');requestAnimationFrame(()=>$(V.on?'vz':'af').scrollIntoView({block:'end'}));first=performance.now();el=add('...');label()}
 function lost(d){V.end();fail('el modelo se ha cerrado');const a=busy,pr=$('avi').textContent.startsWith('Problema')?$('avi').textContent+' ':'';ready=opening=busy=false;if(el&&!txt)el.remove();el=null;label();$('avt').textContent='';$('avi').textContent=pr+'El modelo se ha cerrado'+(a?' mientras contestaba. Suele pasar si falta memoria: cierra otras apps o usa el modelo ligero.':'.')+(d?' Detalle: '+d:'');$('avb').hidden=false;$('avb').textContent='';btn('Volver a abrirlo','La conversación empieza de nuevo',()=>{$('avb').hidden=true;$('avi').textContent='';open()})}
 /* the driving section asks for quick decisions through here */
 const wait=[],doors=[],gens=[],fail=t=>{Duel_.fail();V.reader?.();for(const w of[...wait.splice(0),...gens.splice(0),...doors.splice(0)])w[1](Error(t))};
 window.Qwen={hay:()=>!!M?.vozEscuchar,modelo:()=>!!st().modelo,listo:()=>ready&&!busy,abrir:()=>new Promise((y,n)=>{if(busy){n(Error('está contestando en el chat'));return}if(ready){y();return}doors.push([y,n]);open()}),decide:p=>new Promise((y,n)=>{if(!ready){n(Error('el modelo se ha cerrado'));return}wait.push([y,n]);if(!line('D',p.join('\x1e')))fail('el modelo se ha cerrado')}),genera:(p,n)=>new Promise((y,z)=>{if(!ready){z(Error('el modelo se ha cerrado'));return}gens.push([y,z]);if(!line('R',n+' \x1e'+p))fail('el modelo se ha cerrado')}),
  lee:t=>new Promise(y=>{if(!M?.vozActivar){setTimeout(y,3000);return}V.reader=()=>{V.reader=null;clearTimeout(V.rt);y()};V.rt=setTimeout(()=>V.reader?.(),25000);M.vozActivar(true);M.vozDecir('lee',t)}),hablando:()=>!!V.reader||gens.length>0,calla:()=>{V.reader?.();if(M?.vozActivar){M.vozCallar(true)}if(gens.length)M.motorEnviar('P')}};
 /* ---- voice: the phone listens and reads aloud, Qwen thinks ---- */
 const V={on:false,st:'',say_:0,said:0,cut:0,done:false,lv:0,empty:0,part:'',ph:0,
  ui(s,t){this.st=s;$('vzt').innerHTML=t;const w={oye:'Te escucho',piensa:'Pensando...',habla:'Hablando',pausa:'Toca para hablar',espera:''}[s];if(w)M?.redEstado?.(w,s==='piensa')},
  start(){if(!M?.vozEscuchar||!ready||busy)return;this.on=true;this.empty=0;$('af').hidden=true;$('vz').hidden=false;$('ai').blur();this.listen();this.draw();$('vz').scrollIntoView({block:'nearest'})},
  end(t){if(!this.on)return;this.on=false;M.vozCallar(true);if(busy)M.motorEnviar('P');$('vz').hidden=true;$('af').hidden=false;if(t)add(t,'note')},
  listen(){this.part='';this.say_=this.said=this.cut=0;this.done=false;this.lv=0;this.ui('espera','Preparando el micrófono...');M.vozEscuchar()},
  clean:s=>s.replace(/```[\s\S]*?(```|$)/g,' Te dejo el código en la pantalla. ').replace(/[*_#`>|~]+/g,'').replace(/^\s*[-•]\s+/gm,'').replace(/https?:\S+/g,'un enlace').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').replace(/\s+/g,' ').trim(),
  say(t){t=this.clean(t);for(const p of t.match(/[\s\S]{1,900}(?:\s|$)/g)||[])if(/[\p{L}\d]/u.test(p)){this.say_++;M.vozDecir('v'+this.say_,p.trim())}},
  /* read each sentence as soon as it is finished, without waiting for the rest */
  feed(){const r=txt.slice(this.cut);if((r.match(/```/g)||[]).length%2)return;const re=/[.!?…:;](?=\s)|\n/g;let m,e=0;while(m=re.exec(r))if(m.index+1-e>24||m[0]==='\n')e=m.index+1;if(e){this.say(r.slice(0,e));this.cut+=e}},
  close(){if(this.stopped){this.stopped=false;this.listen();return}this.say(txt.slice(this.cut));this.cut=txt.length;this.done=true;this.next()},
  next(){if(this.on&&this.done&&this.said>=this.say_)this.listen()},
  heard(t){t=t.trim();if(!t){if(++this.empty>2){if(document.hidden&&this.empty<40){setTimeout(()=>this.on&&this.listen(),1200);return}this.ui('pausa','No te oigo. <b>Toca aquí</b> cuando quieras hablar.');return}this.listen();return}this.empty=0;if(/^(adi[oó]s|terminar|para ya|c[aá]llate|hasta luego)[.! ]*$/i.test(t)){add(t,'me');this.end('Conversación por voz terminada');return}this.ui('piensa','Pensando...');this.done=false;ask(t[0].toUpperCase()+t.slice(1));if(this.done)this.next()},
  tap(){if(this.st==='pausa'){this.empty=0;this.listen()}else if(this.st==='habla'||this.st==='piensa'){M.vozCallar(false);if(busy){this.stopped=true;this.ui('espera','Vale, dime...');M.motorEnviar('P')}else this.listen()}},
  draw(){if(!this.on)return;cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(()=>this.draw());const c=$('vzc'),w=c.clientWidth,h=54;if(!w)return;if(c.width!==Math.round(w*dpr)){c.width=Math.round(w*dpr);c.height=h*dpr}const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);this.ph+=.055;const s=this.st,t=s==='oye'?.12+this.lv:s==='habla'?.45+.3*Math.sin(this.ph*2.3)*Math.sin(this.ph*.9):s==='piensa'?.16:.04;this.amp=mix(this.amp||0,t,.14);x.fillStyle=s==='habla'?'#5fd6cf':s==='oye'?'#ffb81f':'#8a8691';const n=Math.floor(w/5);for(let i=0;i<n;i++){const u=i/(n-1)*2-1,e=Math.exp(-u*u*3.2),v=s==='piensa'?Math.max(0,1-Math.abs(((this.ph*.5+i/n)%1)-.5)*6):Math.abs(Math.sin(i*.55+this.ph*2)*Math.sin(i*.21-this.ph*1.3)),H=2+e*v*this.amp*h*1.5;x.fillRect(i*5,h/2-Math.min(H,h)/2,3,Math.min(H,h))}}};
 const ESC=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 window.vozAviso=(k,d)=>{if(k==='salida'){if(V.on)M.motorEnviar(M.hayWidget?.()?'G 1':'G 0');return}if(k==='vuelta'){M.motorEnviar(document.body.classList.contains('gr')||!on?'G 0':'G 1');if(V.on)V.draw();return}if(V.reader&&(k==='dicho'&&d==='lee'||k==='sinvoz'||k==='fuera')){V.reader();return}if(k==='fuera'){V.end('Conversación por voz terminada');return}if(!V.on)return;
  if(k==='permiso'){if(d==='1')V.listen();else V.end('Para hablar hace falta el permiso del micrófono. Puedes darlo en Ajustes, Aplicaciones, Learning IA.')}
  else if(k==='oye')V.ui('oye','<b>Te escucho.</b> Habla cuando quieras.');
  else if(k==='nivel'){if(V.st==='oye')V.lv=mix(V.lv,+d,.5)}
  else if(k==='parcial')V.ui('oye',ESC(d));
  else if(k==='texto')V.heard(d);
  else if(k==='error'){if(d==='6'||d==='7')V.heard('');else if(d==='1'||d==='2'||d==='4')V.ui('pausa','El reconocedor de voz del móvil no tiene conexión ni el español descargado. <b>Toca aquí</b> para probar otra vez.');else if(d==='9')V.end('El reconocedor de voz del móvil no tiene permiso para usar el micrófono.');else V.ui('pausa','No te he entendido. <b>Toca aquí</b> para repetir.')}
  else if(k==='sinoido')V.end('Este móvil no tiene reconocimiento de voz activado. Suele venir con la app de Google.');
  else if(k==='sinvoz'){V.said=V.say_;add('El móvil no tiene una voz en español instalada, así que contesto solo por escrito.','note');V.next()}
  else if(k==='dice'){if(V.st!=='pausa')V.ui('habla','<b>Hablando.</b> Toca aquí para interrumpir.')}
  else if(k==='dicho'){if(+d.slice(1)>V.said&&+d.slice(1)<=V.say_)V.said=+d.slice(1);V.next()}};
 $('av1').onclick=()=>V.start();$('vzx').onclick=e=>{e.stopPropagation();V.end()};$('vz').onclick=()=>V.tap();if(!M?.vozEscuchar)$('av1').hidden=true;
 /* every word in the colour of how sure the model was when it wrote it */
 const colour=S=>{let o='',w='',p=1;const out=()=>{if(!w)return;const e=ESC(w);o+=p>=.75?e:`<i class="${p>=.45?'s1':p>=.2?'s2':'s3'}" title="${pc(p)}">${e}</i>`;w='';p=1};for(const[t,q]of S)for(const ch of t){if(/\s/.test(ch)){out();o+=ch}else{w+=ch;p=Math.min(p,q)}}out();return o.trim()},body=(e,t)=>{e.innerHTML=tint&&e.segs?.length?colour(e.segs):html(t)};
 $('acol').onclick=()=>{tint=!tint;$('acol').setAttribute('aria-pressed',tint);$('aleg').hidden=!tint;for(const e of T2.children)if(e.segs)body(e,e.full)};
 /* after a while without needing it, the model is closed: it is by far what takes most memory */
 const rest_=()=>{if(!ready||busy||opening||V.on||wait.length||gens.length||V.reader||Duel_.on)return;const using=on&&!Tabs.on||Tabs.on===Car&&Car.needs;if(using){away=0;return}if(!away){away=Date.now();return}if(Date.now()-away<40000)return;away=0;slept=true;ready=false;M.motorParar();label()};
 if(M)setInterval(rest_,5000);window.wakeQwen=()=>{away=0;if(on&&!ready&&!opening&&slept)open()};
 window.motorAviso=(k,d)=>{
  if(k==='t'){Duel_.piece(0,d);return}if(k==='f'){Duel_.end(0,d);return}if(k==='V'&&Duel_.on){Duel_.feed(0,d);return}
  if(k==='W'){sure_=+d;return}
  if(k==='R'){const w=gens.shift();w?.[0](d.replace(/\\(n|\\)/g,(m,c)=>c==='n'?' ':'\\'));return}
  if(k==='copia'){$('avb').hidden=true;$('avt').textContent='Instalando el modelo: '+d+'. No cierres la app.'}
  else if(k==='copiado'){turns=[];slept=false;Mas.nota('Modelo de Qwen instalado.');ready=opening=false;T2.textContent='';setup();if(on)open()}
  else if(k==='fallo'){opening=ready=busy=false;fail(d);setup(d);label()}
  else if(k==='V'){try{const o=JSON.parse(d);Big.feed(o);Mas.sing(o,V.on)}catch{}}
  else if(k==='I'){try{const o=JSON.parse(d);Big.info(o);Duel_.name(o.nombre.split(' ').slice(0,2).join(' '))}catch{}}
  else if(k==='C'){if(opening)$('avt').textContent='Abriendo el modelo: '+d+' %'}
  else if(k==='L'){opening=false;ready=true;if(!on)M.motorEnviar('G 0');$('avt').textContent='';$('avi').textContent='Puede equivocarse o inventar datos. Comprueba lo importante.';line('S',system());if(slept){slept=false;for(const[r,t]of turns)line('H',r+' '+t)}else if(!T2.childElementCount)add('Hola, soy Learning IA en modo avanzado. Puedes preguntarme cosas, pedirme textos largos, resúmenes, ideas o ayuda para estudiar. Recuerdo lo que hablemos en esta conversación.');else add('Conversación nueva','note');label();doors.splice(0).forEach(f=>f[0]())}
  else if(k==='T'){if(!el)return;const s=low();{const t=d.replace(/\\(n|\\)/g,(m,c)=>c==='n'?'\n':'\\');txt+=t;(el.segs||=[]).push([t,sure_]);el.full=txt}Big.say(txt);body(el,txt);if(V.on){V.feed();$('vz').scrollIntoView({block:'nearest'})}if(s)T2.scrollTop=1e6;if(txt.length===d.length)label()}
  else if(k==='F'){const[n,v]=d.split(' ').map(Number);if(el){if(!txt)el.remove();else{body(el,txt.trim());if(asked&&n>5&&n<880)Mas.lesson(asked,txt);if(n>5)add('Velocidad: '+es(v,1)+' trozos de palabra por segundo','note')}}if(txt.trim()){turns.push(['u',lastU],['a',txt.trim()]);while(turns.length>16||turns.length>2&&turns.reduce((s,t)=>s+t[1].length,0)>7000)turns.splice(0,2)}el=null;busy=false;label();if(V.on)V.close()}
  else if(k==='D'){const w=wait.shift();if(w)try{const r=JSON.parse(d);r.error?w[1](Error('no ha podido decidir')):w[0](r)}catch(e){w[1](e)}}
  else if(k==='X'){if(ready)add('No he podido contestar: '+d+'.','note');else $('avi').textContent='Problema: '+d+'.'}
  else if(k==='N'){turns=[];line('S',system());Big.reset();T2.textContent='';add('Empezamos de nuevo. ¿De qué hablamos?')}
  else if(k==='muerto')lost(d)};
 const grow=()=>{const t=$('ai');t.style.height='auto';t.style.height=Math.min(140,t.scrollHeight+2)+'px'};$('ai').oninput=grow;$('af').onsubmit=e=>{e.preventDefault();ask()};
 $('mred').onclick=()=>mode(false);$('mav').onclick=()=>mode(true);$('mgr').onclick=()=>{const g=document.body.classList.toggle('gr');$('mgr').setAttribute('aria-pressed',g);$('mgr').textContent=g?'Ver las neuronas':'Chat a pantalla completa';if(M)M.motorEnviar(g?'G 0':'G 1');if(!g)Big.show(true);$(g?'chat':'top').scrollIntoView({block:'start'});T2.scrollTop=1e6};$('anew').onclick=()=>{if(ready)M.motorEnviar('N')};
 let sure2=false;$('adel').onclick=()=>{if(!sure2){sure2=true;$('adel').textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{sure2=false;$('adel').textContent='Quitar modelo'},4000);return}sure2=false;$('adel').textContent='Quitar modelo';M.motorBorrar();turns=[];slept=false;ready=opening=busy=false;el=null;T2.textContent='';setup('Modelo borrado del móvil.');label()};
 $('qp1').onclick=()=>{M?.motorEnviar(Big.pause()?'G 0':'G 1')};window.avanzado=()=>on;window.closeAdvanced=()=>{if(on)mode(false);if(M&&(ready||opening)){V.end();M.motorParar();fail('el modelo se ha cerrado');ready=opening=busy=false;el=null;$('avi').textContent=''}}}

/* ---------- background training: Android keeps the app alive with a notification and the worker rests most of the time ---------- */
const FB=window.Android?.fondo?window.Android:null;let bgT=0,bgS=0,bgSave=0;
const eta=s=>s>5400?'unas '+Math.round(s/3600)+' horas':s>90?'unos '+Math.round(s/60)+' minutos':'un momento',bgText=()=>{const p=Math.min(99,Math.floor(N.step/STEPS*100)),u=N.step-bgS;return[(rep?'Repasando ':'Entrenada al ')+p+' %'+(rep?'':', aprendido '+Math.floor(Math.min(.99,know)*100)+' %'),p,u>=40?'Faltan '+eta((Date.now()-bgT)/1000/u*(STEPS-N.step)):'Trabaja despacio para gastar poca batería']};
function bgTrain(m){/* true: nothing else to do for this message */loss=mix(loss,m.loss,.25);if(m.know!==undefined&&!rep)know=Math.max(know,m.know);
 if(!m.done){pct();if(Date.now()-bgSave>90000){bgSave=Date.now();store(!rep)}FB.fondoAviso(...bgText());return true}
 bg=false;const night_=Mas.cfg.antes;if(rep&&night_){endReview(m);const t=Mas.night(m.step);FB.fondoFin(t);Mas.nota(t);return true}FB.fondoFin(rep?'Repaso terminado. Ya puedes hablar con ella.':'Ya está entrenada. Entra y habla con ella.');if(rep){endReview(m);return true}send({lim:0});return false}
/* a trained network keeps practising gently: it can be stopped at any time without losing anything */
function endReview(m){const r=rep,n=N.step;rep=null;training=false;N.step=r.step;STEPS=r.steps;TOP=r.top;know=1;if(m){acc=m.acc;held=m.held;talkOK=m.talk}send({stop:1,lim:0});runId++;store();pct();mst();lock();auto=true;for(let i=0;i<8;i++)pca();rest=0;$('bgfx').textContent=m?'Repaso completo y guardado.':`Repaso guardado: ${es(n)} rondas más de práctica.`;$('cst').textContent='lista';fresh()}
function background(noche){if(!FB)return;window.Android.noche?.(!!noche);$('bgfx').textContent='';window.closeAdvanced?.();play();const lim=noche===true?.8:+$('bgfl').value;
 if(!training){talk=null;rep={step:N.step,steps:STEPS,top:TOP};N.step=0;STEPS=noche===true?16000:3000;TOP=.0005;training=true;know=1}
 bg=true;bgT=bgSave=Date.now();bgS=N.step;t00=performance.now();s00=N.step;store(!rep);send({start:++runId,lim,fast:false,pause:false,w:N.w.slice(),step:N.step,know,S:STEPS,top:TOP});lock();mst();FB.fondo(...bgText())}
/* Android calls these when the app comes back, when the battery is low and when the notification's button is pressed */
window.fondoVuelve=()=>{if(!bg)return;bg=false;FB.fondoQuitar();if(rep){const n=N.step,a=Mas.cfg.antes;endReview();if(a){const t=Mas.night(n);Mas.nota(t);Mas.tip(t)}return}t00=performance.now();s00=N.step;store(true);send({lim:0,fast:fastOn});$('bgfx').textContent='Has vuelto: sigue entrenando a velocidad normal.'};
window.fondoPausa=(b,t)=>{if(!bg)return;send({pause:b});if(b){store(!rep);const x=bgText();FB.fondoAviso(x[0],x[1],t)}else{bgT=Date.now();bgS=N.step;FB.fondoAviso(...bgText())}};
window.fondoPara=()=>{if(!bg)return;bg=false;FB.fondoQuitar();if(rep){endReview();return}send({lim:0,pause:true});paused=true;$('pause').textContent='Seguir';store(true);$('bgfx').textContent='Entrenamiento en pausa. Lo aprendido está guardado.'};
if(FB)$('bgfb').onclick=()=>background(false);else{$('bgfb').disabled=true;$('bgfx').textContent='Solo funciona en la app de Android, desde la versión 3.1.'}
function backUI(){$('bgft').textContent=training?'Sigue entrenando tu red mientras usas otras apps o con la pantalla apagada, gastando poca batería.':'Tu red ya está entrenada. En segundo plano hace un repaso suave de lo que sabe; puedes cortarlo cuando quieras.'}

/* ---------- the big model from inside: the engine sends real activations, attention and odds at every word ---------- */
const Big=(()=>{const K=64,Z=[['Red','#f0a884',[.045,.024,.020]],['Atención','#5fd6cf',[.012,.035,.045]],['Palabras','#86e07f',[.010,.022,.013]],['Escribir','#e2e0e6',[.030,.030,.034]]];
 let on=false,L=24,info={},ff=0,p=null,U={},vao,s0=0,s1=0,mo=1,T=0,ph=-1,last=0,gap=.3,seen=0,auto=true,hold=0,stop=false,skip=0,words=[],cands=[],pick=null,acts=[],n=0,typed='',cv2=null,shown=0,list=[];
 const X=new Float32Array(4096*3*4),net=new Float32Array(4096),want=new Float32Array(4096),at=new Float32Array(64),atW=new Float32Array(64),cp=new Float32Array(48),cw=new Float32Array(48),mean=new Float32Array(64);
 const vis=s=>s.replace(/\n/g,'⏎').trim()||'espacio',aspect=()=>GW/GH,XY=(x,y)=>[(x/aspect()*.5+.5)*GW,(.5-(y*.82-.04)*.5)*GH],tot=()=>L*ff,sumA=()=>acts.reduce((x,y)=>x+y,0);
 function init(){p=null;if(!gl)return;const sh=(ty,i)=>{const s=gl.createShader(ty);gl.shaderSource(s,$(i).textContent.trim());gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s},q=gl.createProgram();gl.attachShader(q,sh(gl.VERTEX_SHADER,'qv'));gl.attachShader(q,sh(gl.FRAGMENT_SHADER,'qf'));gl.linkProgram(q);if(!gl.getProgramParameter(q,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(q));return}
  for(const k of['t','A','L','n','m0','m1','mo','ph','G','X'])U[k]=gl.getUniformLocation(q,k);vao=gl.createVertexArray();p=q}
 /* candidate bubbles: the likeliest in front, the rest around */
 const spot=i=>i?[.62*Math.cos(i*2.4+.6)*(.8+.25*(i%3)/2),.60*Math.sin(i*2.4+.6)*(.85+.2*(i%2))]:[0,.02];
 function feed(d){const now=performance.now();if(seen)gap=mix(gap,clamp((now-last)/1000,.04,1.5),.3);last=now;seen++;ff=d.ff;L=Math.min(64,d.a.length/K|0);
  for(let l=0;l<L;l++){let s=0;for(let k=0;k<K;k++){const v=(d.a.charCodeAt(l*K+k)-48)/43;want[l*K+k]=v;s+=v}mean[l]=s/K}
  acts=d.n;words=d.w;n=words.length;if(d.at)for(let i=0;i<64;i++)atW[i]=i<n*n?(d.at.charCodeAt(i)-48)/43:0;
  if(d.c){cands=d.c;pick=d.e;let hot=cands.findIndex(c=>c[0]===pick[0]);if(hot<0&&cands.length>11){cands[11]=pick;hot=11}for(let i=0;i<12;i++){const s=spot(i);cw[i*4]=s[0];cw[i*4+1]=s[1];cw[i*4+2]=cands[i]?.[1]||0;cw[i*4+3]=i===hot?1:0}}else{pick=null;cands=[];cw.fill(0)}
  ph=0;if(now-shown>220){shown=now;list=cands.slice(0,8);panel()}}
 function panel(){if(!on)return;$('qn').textContent=tot()?es(sumA())+' de '+es(tot())+' muy activas':'';$('qc').innerHTML=list.length?list.map(c=>`<div class="${pick&&c[0]===pick[0]?'on':''}"><span>${esc(vis(c[0]))}</span><i style="width:${Math.max(1,c[1]*100)}%"></i><span>${pc(c[1])}</span></div>`).join(''):'<p class="dim">Pregúntale algo y verás aquí entre qué palabras duda.</p>';
  if(!cv2){const c=$('qm');if(!c.clientWidth)return;c.width=c.clientWidth*dpr;c.height=c.clientHeight*dpr;cv2=c.getContext('2d')}const w=cv2.canvas.width,h=cv2.canvas.height,m=34*dpr,ch=h/L,cl=(w-m)/K;cv2.clearRect(0,0,w,h);cv2.fillStyle='#8f8b97';cv2.font=11*dpr+'px "JetBrains Mono",monospace';cv2.textBaseline='middle';
  for(let l=0;l<L;l++){if(l%4===3||!l){cv2.globalAlpha=1;cv2.fillStyle='#96929d';cv2.fillText(l+1,0,(l+.5)*ch)}cv2.fillStyle=Z[s1][1];for(let k=0;k<K;k++){cv2.globalAlpha=.06+.94*Math.pow(want[l*K+k],1.4);cv2.fillRect(m+k*cl,l*ch,cl-dpr*.7,ch-dpr)}}cv2.globalAlpha=1}
 const WHY=[()=>`<b>Cada hilo es un grupo de neuronas de Qwen.</b> A la izquierda, las últimas palabras; en medio, sus ${L} capas repartidas en cinco bloques, cada una con sus neuronas; a la derecha, las palabras que podría escribir. Un hilo brilla cuando sus neuronas se activan.`,()=>'<b>A qué palabras mira.</b> Los haces salen de la última palabra y van hacia las anteriores: cuanto más brillan, más atención les presta. Los trazos sueltos del fondo son sus neuronas.',()=>'<b>Entre qué palabras duda.</b> Cada burbuja es una palabra posible y su tamaño es la probabilidad. La roja es la que elige. Los hilos de la esfera son las capas.',()=>`<b>Escribe trozo a trozo.</b> Cada anillo es una capa, de la primera en el centro a la última fuera. Los arcos largos y brillantes son las neuronas más activas.`];
 function marks(){[...$('qs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i<4?i===s1:auto));document.documentElement.style.setProperty('--ac',Z[s1][1]);$('qw').innerHTML=WHY[s1]();panel()}
 function go(i){if(i===s1)return;s0=mo<1&&mo<.5?s0:s1;s1=i;mo=calm?1:0;marks()}
 function draw(){if(!gl||!p)return;for(let i=0;i<L*K;i++)X[i*4]=net[i];X.set(cp,16384);for(let i=0;i<64;i++)X[32768+i*4]=at[i];gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4096,3,gl.RGBA,gl.FLOAT,X);
  const b=[0,1,2].map(i=>mix(Z[s0][2][i],Z[s1][2][i],mo));gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...b,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(p);gl.bindVertexArray(vao);gl.blendFunc(gl.ONE,gl.ONE);
  const f=(k,v)=>gl.uniform1f(U[k],v);f('t',T);f('A',aspect());f('L',L);f('n',n||8);f('m0',mo<1?s0:s1);f('m1',s1);f('mo',mo);f('ph',ph);f('G',(GH*dpr>900?1.25:1)*(L>24?24/L:1));gl.uniform1i(U.X,0);gl.drawArrays(gl.LINES,0,L*K*2*64);
  gl.bindVertexArray(null);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.02,.02,.027,1);gl.useProgram(P0)}
 const txt=(s,x,y,o={})=>{g.font=(o.b?'700 ':'500 ')+(o.z||12)+'px "JetBrains Mono",monospace';g.textAlign=o.a||'left';g.fillStyle=o.c||'#e9e6ec';g.fillText(s,x,y)},cut=(s,k)=>{s=vis(s);return s.length>k?s.slice(0,k-1)+'…':s};
 function box(x,y,w,hh,t,rows,c,hot){g.fillStyle='rgba(6,10,13,.86)';g.fillRect(x,y,w,hh);g.fillStyle=c;g.fillRect(x,y,w,17);g.strokeStyle=hot?'#fff':c;g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,hh-1);txt(t,x+6,y+12.5,{b:1,c:'#071013'});rows.forEach((r,i)=>{const yy=y+22+i*13;g.fillStyle=c;g.globalAlpha=.38;g.fillRect(x+5,yy,(w-10)*clamp(r[1]),10);g.globalAlpha=1;txt(r[0],x+8,yy+8.5,{z:10});txt(pc(r[1]),x+w-7,yy+8.5,{z:10,a:'right'})})}
 function over(){g.clearRect(0,0,FW,FH);if(mo<.7)return;g.save();g.translate(0,oy);g.globalAlpha=1;const A=aspect(),lay=ph>=0&&ph<=1?Math.min(L-1,ph*L|0):-1;
  if(s1===0){const m=n||0;for(let i=0;i<m;i++){const[x,y]=XY(-.62*A,.44-.88*(i+.5)/m);g.fillStyle='#ffe9dc';g.beginPath();g.arc(x,y,2.4,0,TAU);g.fill();txt(cut(words[i],8),x-8,y+4,{a:'right',b:i===m-1,c:i===m-1?'#fff':'#c9b2a6'})}
   for(let i=0;i<list.length+4&&i<12;i++){const c=cands[i],[x,y]=XY(.62*A,.50-(i+.5)/12);g.fillStyle=c?'#ffe9dc':'#5c4439';g.beginPath();g.arc(x,y,c?1.6+4*Math.sqrt(c[1]):1.4,0,TAU);g.fill();if(c&&(i<7||cw[i*4+3]))txt(cut(c[0],8),x+9,y+4,{b:cw[i*4+3],c:cw[i*4+3]?'#ffd76a':'#c9b2a6'})}
   const P5=Math.ceil(L/5);for(let c=0;c<5;c++){const e=c===4?L:Math.min(L,(c+1)*P5);txt(c*P5+1+'-'+e,XY((-.4+.2*c)*A,0)[0],XY(0,.76)[1],{z:11,a:'center',c:lay>=c*P5&&lay<e?'#ffd76a':'#a98f82'})}for(let l=0;l<L;l++){const c=Math.min(4,l/P5|0),[x,y]=XY((-.4+.2*c)*A,.68-1.44*(l-c*P5+.5)/(c===4?L-4*P5:P5)),hot=l===lay;const pr=c===4?L-4*P5:P5;for(let s=0;s<8;s++){let v=0;for(let e=0;e<8;e++)v=Math.max(v,net[l*K+s*8+e]);const Y=XY(0,.68-1.44*(l-c*P5+.5)/pr-(s-3.5)/8*1.26/pr)[1];g.globalAlpha=.35+.65*v;g.fillStyle=hot?'#ffd76a':'#fff3ea';g.beginPath();g.arc(x,Y,(hot?1.6:1)+1.7*v,0,TAU);g.fill()}g.globalAlpha=1}
   const xl=XY(-.60*A,0)[0],b=XY(0,.48)[1]-13;txt('últimas',8,b-14,{z:11,c:'#a98f82'});txt('palabras',8,b-1,{z:11,c:'#a98f82'});txt('siguiente',GW-8,b-14,{z:11,c:'#a98f82',a:'right'});txt('palabra',GW-8,b-1,{z:11,c:'#a98f82',a:'right'});tag(seen?(lay>=0?`capa ${lay+1} de ${L}: ${es(acts[lay]||0)} neuronas activas`:`${L} capas, ${es(tot())} neuronas`):'pregúntale algo para encenderla')}
  else if(s1===1){const C=['#7c6cf0','#2f9fb8','#c98a35','#8bbf3f','#d8587c','#2f9fb8','#c98a35','#f4f1f6'];const w=Math.min(118,GW*.32);for(let q=0;q<n;q++){const i=8-n+q,r=i>>1,A2=[i===7?0:i===6?0:(i%2?.5:-.5)*A,i===7?-.66:.70-.36*r-(i%2?.13:0)+(i===6?.02:0)],[x,y]=XY(...A2),v=at[(n-1)*n+q];if(i===7){const top=[...Array(n).keys()].sort((a,b)=>at[(n-1)*n+b]-at[(n-1)*n+a]).slice(0,3);box(x-w*.62,y-18,w*1.24,64,cut(words[q],14),top.map(k=>['mira «'+cut(words[k],7)+'»',at[(n-1)*n+k]]),'#cfe9ff',1)}else box(x-w/2,y-18,w,38,cut(words[q],12),[['atención',v]],C[i])}if(!n)tag('pregúntale algo para ver a qué mira')}
  else if(s1===2){for(let i=11;i>=0;i--){const c=cands[i];if(!c||(i>6&&!cw[i*4+3]))continue;const[x,y]=XY(cp[i*4]*Math.min(A,1.3)*.84,cp[i*4+1]),hot=cw[i*4+3],s=cut(c[0],12);g.font='700 '+(hot?16:12)+'px "JetBrains Mono",monospace';const w=g.measureText(s).width;g.fillStyle='rgba(4,10,6,.72)';g.fillRect(x-w/2-5,y-12,w+10,hot?33:29);txt(s,x,y+2,{b:1,z:hot?16:12,a:'center',c:hot?'#ffb3ab':'#e8ffe4'});txt(pc(c[1]),x,y+15,{z:11,a:'center',c:'#a8c9a4'})}if(!cands.length)tag(seen?'leyendo tu mensaje':'pregúntale algo para ver entre qué palabras duda')}
  else{const w=typed.replace(/[*#`]/g,'').trimEnd().split(/\s+/).pop()||'',z=Math.min(92,GW*1.55/Math.max(4,w.length));g.textAlign='center';g.fillStyle='#f4f1f6';g.font=z+'px "Noto Serif",Georgia,"Times New Roman",serif';g.fillText(w,GW/2,GH*.5+z*.3);if(pick)txt(pc(pick[1])+' de probabilidad',GW/2,GH*.5+z*.3+28,{a:'center',z:12,c:'#a9a6b2'});txt(gap&&seen>3?es(1/gap,1)+' trozos por segundo':'',12,GH-14,{z:12,c:'#8fa0c8'});if(!w)tag('aquí se verá cada palabra al escribirla')}
  g.restore()}
 function tag(s){g.font='700 12px "JetBrains Mono",monospace';const w=g.measureText(s).width+20,x=(GW-w)/2,y=GH-40;g.fillStyle='rgba(8,5,5,.86)';g.fillRect(x,y,w,26);g.strokeStyle=Z[s1][1];g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,25);txt(s,GW/2,y+17,{b:1,a:'center'})}
 function frame(dt){if(stop&&!dirty)return;acc2+=dt;const idle=mo===1&&performance.now()-last>3500;if(!dirty&&(idle?acc2<.16||document.body.classList.contains('hoja'):(skip^=1)))return;dirty=false;dt=acc2;acc2=0;T+=dt*(calm?.2:1);mo=Math.min(1,mo+dt/1.1);if(ph>=0)ph+=dt/Math.max(.28,Math.min(1.4,gap*1.05));if(ph>1.5)ph=-1;const e=1-Math.exp(-dt*(gap<.12?16:11));for(let i=0;i<L*K;i++)net[i]+=((seen?want[i]:.10+.08*Math.sin(T*.7+i*1.7))-net[i])*e;for(let i=0;i<64;i++)at[i]+=(atW[i]-at[i])*e;for(let i=0;i<48;i++)cp[i]=i%4<2?cw[i]:cp[i]+(cw[i]-cp[i])*e;
  if(auto&&seen){hold+=dt;if(hold>9){hold=0;go((s1+1)%4)}}
  draw();over()}
 const snap=()=>{draw();over()};let acc2=0;
 $('qs').innerHTML=Z.map(z=>`<button type="button">${z[0]}</button>`).join('')+'<button type="button">Auto</button>';
 $('qs').onclick=e=>{const i=[...$('qs').children].indexOf(e.target.closest('button'));if(i<0)return;if(i===4){auto=!auto;hold=0}else{auto=false;go(i)}marks()};
 return{init,feed,frame,snap,get on(){return on},get stop(){return stop},
  info(d){info=d;L=Math.min(64,d.L);$('qi').innerHTML=`<span>Modelo</span><b>${esc(d.nombre.split(' ').slice(0,2).join(' '))}</b><span>Capas</span><b>${es(d.L)}</b><span>Parámetros</span><b>${es(d.N/1e6)} millones</b><span>Trozos de palabra que conoce</span><b>${es(d.V)}</b>`},
  show(b){on=b;document.body.classList.toggle('av',b);cv2=null;if(b){stop=false;$('qp1').textContent='Pausar dibujo'}size();dirty=true;if(b){marks();window.scrollTo(0,0)}},
  say(t){typed=t},reset(){typed='';seen=0;words=[];cands=[];list=[];pick=null;n=0;acts=[];want.fill(0);atW.fill(0);cw.fill(0);panel()},
  pause(){stop=!stop;$('qp1').textContent=stop?'Seguir dibujando':'Pausar dibujo';if(stop)g.clearRect(0,0,FW,FH);return stop}}})();

const marks_=()=>marks();
/*CAR*/
/*LAB*/

/* ---------- panels ---------- */
$('sug').innerHTML=(self.EXTRA?.pack?['Háblame de la luna','Explícame internet','Cuéntame una historia de miedo','Háblame de Sevilla']:[]).concat(['Hola','¿Qué tal estás?','¿Quién eres?','Cuéntame un chiste','¿Cuánto es 7 x 8?','¿Qué es la RAM?','¿Cómo se dice perro en inglés?','¿Capital de Noruega?','¿Qué come el panda?','¿Quién fue Einstein?','Hazme una pregunta']).map(t=>`<button type="button">${t}</button>`).join('');
$('sug').onclick=e=>{const b=e.target.closest('button');if(b)chat(b.textContent)};$('cf').onsubmit=e=>{e.preventDefault();chat($('ci').value)};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
$('ini').innerHTML=['Al azar','la capital de francia es','dos más tres son','después del lunes viene','el gato','mi madre','una ia'].map((s,i)=>`<button data-s="${i?s:''}" aria-pressed="${!i}">${s}</button>`).join('');
$('pr').innerHTML='<div><span></span><i></i><span></span></div>'.repeat(8);
$('ag').innerHTML=['Vectores','Atención','Ocultas','Mezcla','Salida'].map(n=>`<div><span>${n}</span><i></i><span></span></div>`).join('');
const C=[['def siguiente(frase):'],['  x = vector[frase] + pos',()=>sent.length+' palabras'],['  a = softmax(q @ k.T)',()=>training?'':'atención'],['  x = x + a @ v'],['  h = relu(x @ W1 + b1)',()=>hid.filter(x=>x>0).length+' de '+H],['  x = x + h @ W2'],['  p = softmax(x @ U + b2)',()=>top.length?nm(top[0])+' '+pc(probs[top[0]]):''],['  return sortea(p, temp)',()=>phase>3&&!training?nm(choice):'...']];
$('code').innerHTML=C.map(()=>'<div><span></span><em></em></div>').join('');[...$('code').children].forEach((e,i)=>e.firstChild.textContent=C[i][0]);
function slowUI(){[...$('pr').children].forEach((e,i)=>{const k=top[i];if(k===undefined)return;e.className=!training&&phase>=3&&k===choice?'on':'';e.children[0].textContent=nm(k);e.children[1].style.transform=`scaleX(${probs[k]})`;e.children[2].textContent=pc(probs[k])});
 const vw=view(),n=(!training&&phase===4&&choice)?vw.length-1:vw.length;$('atm').style.gridTemplateColumns=`10ch repeat(${n},minmax(0,1fr))`;let s='';for(let j=0;j<n;j++){s+=`<span>${esc(nm(vw[j]))}</span>`;for(let i=0;i<n;i++)s+=i>j?'<i class="no"></i>':`<i style="--k:${att[j*8+i]*100}%" title="${esc(nm(vw[i]))}: ${pc(att[j*8+i])}"></i>`}$('atm').innerHTML=s;
 const mx=Math.max(...hid,.001);{const{x,w,h}=CC;if(x){x.clearRect(0,0,w,h);const cl=H>1536?128:64,cw=w/cl,ch=h/Math.ceil(H/cl);x.fillStyle=SC[scene][1];for(let i=0;i<H;i++){x.globalAlpha=hid[i]>0?.22+.78*hid[i]/mx:.07;x.fillRect(i%cl*cw,(i/cl|0)*ch,cw-Math.min(1,cw*.2),ch-Math.min(1,ch*.2))}x.globalAlpha=1}}$('act').textContent=hid.filter(x=>x>0).length+' encendidas';
 const ml=Math.max(...lay.slice(0,4),.01);[...$('ag').children].forEach((e,i)=>{e.className=!training&&i===[0,1,2,4,4][phase]?'on':'';e.children[1].style.width=clamp(i===4?lay[4]:lay[i]/ml)*100+'%';e.children[2].textContent=es(lay[i],2)});
 const li=training?6:[1,2,4,6,7][phase];[...$('code').children].forEach((e,k)=>{e.className=k===li?'on':'';const c=C[k][1]?.();e.children[1].textContent=c?'# '+c:''});$('ln').textContent=training?'entrenando':'línea '+(li+1)}
function drawLoss(){const{x,w,h}=LC;if(!x)return;const c=SC[scene][1],Z=Math.log(V),X=i=>i/STEPS*(w-8),Y=v=>10+(1-v/Z)*(h-14);x.clearRect(0,0,w,h);x.fillStyle='#96929d';x.font='13px "JetBrains Mono",monospace';x.textAlign='right';x.fillText('al azar',w,Y(Z)+5);x.strokeStyle='#4b4752';x.setLineDash([3,4]);x.beginPath();x.moveTo(0,Y(Z));x.lineTo(w-64,Y(Z));x.stroke();x.setLineDash([]);if(!hist.length)return;
 x.beginPath();hist.forEach(v=>x.lineTo(X(v[0]),Y(v[1])));x.strokeStyle='#f4f1f6';x.lineWidth=1.6;x.stroke();const n=hist[hist.length-1];x.lineTo(X(n[0]),h);x.lineTo(X(hist[0][0]),h);const f=x.createLinearGradient(0,0,0,h);f.addColorStop(0,c+'55');f.addColorStop(1,c+'08');x.fillStyle=f;x.fill();x.fillStyle=c;x.beginPath();x.arc(X(n[0]),Y(n[1]),4,0,TAU);x.fill();$('lon').textContent=es(loss,2)+' en el paso '+N.step}
function drawLog(){$('log').innerHTML=logs.map((l,i)=>`<div class="${i?'':'new'}"><span>${esc(l.s)}</span>${l.k?'<span class="dim">leída</span>':'<b>inventada</b>'}</div>`).join('');$('cnt').textContent=total+(total===1?' frase':' frases')}
function fastUI(){{let t=text();if(t.length>70)t=talk&&!ends?'… '+t.slice(t.indexOf(' ',t.length-58)+1):t.slice(0,t.lastIndexOf(' ',64)).replace(/[,.:]$/,'')+'…';$('eq').textContent=t;$('eq').style.fontSize=t.length>31?`min(${(4.5*31/t.length).toFixed(2)}vw,28px)`:''}$('eql').textContent=training||(rest>0&&!spoke)?'Prueba mientras aprende':talk||spoke?'La red te contesta':'La red está escribiendo sola';const c=$('call'),i=sent.length-1;let a,b;if(spoke&&rest>0&&!training){a='Contestado';b=text();if(b.length>28)b=b.slice(0,b.lastIndexOf(' ',26)).replace(/[,.:]$/,'')+'…'}else if(training||rest>0){a=training?'Aprendiendo':'Aprendido';b='error '+es(loss,2)}else{a=['Leyendo','Atendiendo','Pensando','Decidiendo','Escrito'][phase];b=phase===0?`«${nm(sent[i])}» en ${D} números`:phase===1?`desde «${nm(sent[i])}»`:phase===2?'capa '+(Math.round(clamp(front,0,4))+1)+' de 5':phase===3?`${nm(top[0])}, ${pc(probs[top[0]])}`:nm(choice)}c.className=!training&&phase>0?'live':'';c.children[0].textContent=a;c.children[1].textContent=b}

/* ---------- loop ---------- */
const st=[...$('steps').children];let fast=0,slow=0;
function update(dt){T0+=dt*(calm?.15:1);morph=Math.min(1,morph+dt/1.15);win+=dt;
 if(training);else if(rest>0){rest-=dt;if(rest<=0)fresh()}else{pt+=dt*(fastOn?3:1);if(pt>LEN())next()}
 front=training?(T0*2.2)%6-.5:phase===2?mix(-.6,4.4,clamp(pt/LEN()/.85)):phase>2?4:-1;
 const k=1-Math.pow(.02,dt);for(let i=0;i<NN;i++){const l=i<8?0:i<20?1:i<1556?2:i<1568?3:4,on=training||phase>2||phase===2&&front>=l-.35;net[i]+=((on?netT[i]:.06)-net[i])*k}for(let i=0;i<64;i++)attS[i]+=((training||phase>0?att[i]:.12)-attS[i])*k}
function ui(dt){const wait=training||rest>0;$('steps').style.setProperty('--p',(training?prog()*100:rest>0?100:(phase+clamp(pt/LEN()))*20)+'%');st.forEach((e,i)=>e.className=wait?'':i===phase?'on cur':i<phase?'on':'');fast+=dt;slow+=dt;if(fast>.07){fast=0;fastUI();if(training||rest>0)drawLoss()}if(slow>.35){slow=0;if(training)slowUI()}}
let fr=0,pv=performance.now(),dirty=true;
const render_=()=>{drawGL();overlay(0)};
function loop(n){if(bg&&document.hidden){pv=n;requestAnimationFrame(loop);return}const dt=Math.min(.05,(n-pv)/1000);pv=n;if(Tabs.on){Tabs.on.frame(dt);requestAnimationFrame(loop);return}if(Mapa.on){Mapa.frame(dt);requestAnimationFrame(loop);return}if(Big.on){if(!document.body.classList.contains('gr'))Big.frame(dt);requestAnimationFrame(loop);return}if(!paused||dirty){const d=paused?0:dt;if(!paused)update(d);ui(d);fr++;if(cv.getBoundingClientRect().bottom>0&&!(fastOn&&training&&fr%3)){drawGL();overlay(d)}dirty=false}requestAnimationFrame(loop)}

/* ---------- controls ---------- */
const play=()=>{paused=false;send({pause:false});$('pause').textContent='Pausa'};
$('scenes').onclick=e=>{const b=e.target.closest('button');if(!b||b.id==='mpb')return;Mapa.show(false);if(b.id==='auto'){auto=!auto;if(auto)go(training?3:[0,1,2,2,2][phase])}else{auto=false;go(+b.dataset.i)}play();marks()};
$('ini').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('txt').value='';$('unk').textContent='';start=b.dataset.s||null;document.querySelectorAll('#ini button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(!training){rest=0;play();fresh()}};
$('tmp').oninput=e=>{temp=+e.target.value;$('tmo').textContent=es(temp,1)};
$('new').onclick=()=>{if(training)return play();rest=0;play();fresh()};$('re').onclick=()=>{rest=0;paused=false;$('pause').textContent='Pausa';retrain()};
$('snd').onclick=()=>{sound=!sound;$('snd').setAttribute('aria-pressed',sound);if(sound){ac=ac||new AudioContext();ac.resume();tone(660,0,.12)}};
$('pause').onclick=()=>{paused=!paused;send({pause:paused});$('pause').textContent=paused?'Seguir':'Pausa'};

function say(t){$('msg').textContent=t}
let dl=null;
function mst(){backUI();$('save').disabled=training||!(dl||window.Android||!window.claude);$('re').disabled=training;$('mst').textContent=training?'aprendiendo':'listo';$('a1').textContent=training?'...':pc(acc);$('a2').textContent=training?'...':pc(held);$('a3').textContent=training?'...':pc(talkOK)}
(async()=>{try{dl=await window.claude?.use?.('downloads')||null}catch{}mst()})();
$('save').onclick=async()=>{const filename='learning_ia_modelo.json',data=JSON.stringify({...N.save(),acierto:+acc.toFixed(4)});if(window.Android){window.Android.guardar(filename,data);return}if(!dl){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);say('Copia descargada como learning_ia_modelo.json.');return}try{await dl.save({filename,data});say('Copia descargada como learning_ia_modelo.json.')}catch(e){say(e?.code==='declined'||e?.code==='rate_limited'?'No se ha descargado. Pulsa otra vez y acepta la descarga.':'Esta app no puede descargar el archivo. Abre la página en un navegador o en el ordenador.')}};
addEventListener('guardado',e=>say(e.detail?'Copia guardada como learning_ia_modelo.json.':'No se ha guardado la copia.'));
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const m=N.open(JSON.parse(await f.text())),v=signOf(m.words);say('Cargando la copia...');runId++;send({stop:1});await put('extra',m.extra);await put('grow',null);await put('modelo',{v,H:m.extra.H,part:false,know:1,w:m.w,step:1,steps:1,top:.003,acc:0,held:0,talkOK:0,hist:[],at:Date.now()});location.reload()}catch(x){say(x.message==='version'?'Esa copia es de una versión anterior y no se puede cargar aquí.':x.message==='sin memoria'?'Este navegador no deja guardar la copia.':'Ese archivo no es un modelo de Learning IA. Elige uno descargado desde aquí.')}};
$('neu').innerHTML=[1536,2048,3072,4096,6144,8192].filter(h=>h>=H).map(h=>`<option value="${h}">${es(h)}</option>`).join('');$('neu').onchange=sizeInfo;sizeInfo();
$('ah').textContent=X.chat.length+X.txt.length?`${es(X.chat.length)} respuestas y ${es(X.txt.length)} frases añadidas`:'nada añadido';$('undo').hidden=!self.EXTRA;
$('addb').onclick=()=>$('adds').click();$('adds').onchange=async e=>{const fs=[...e.target.files];e.target.value='';let c=0,bad=[];for(const f of fs){if(f.size>3e6){bad.push(f.name+' (más de 3 MB)');continue}const r=readText(await f.text());addQ+=r.q;addT+=r.t;c+=r.cutN;if(!(r.q+r.t))bad.push(f.name+' (sin texto nuevo)')}$('ax').textContent=`Listo para añadir: ${es(addQ)} respuestas y ${es(addT)} frases.`+(c?` ${es(c)} eran largas y se han acortado.`:'')+(bad.length?' No se ha usado: '+bad.join(', ')+'.':'')+(addQ+addT?' Pulsa «Ampliar».':'');sizeInfo()};
$('grow').onclick=applyGrow;let sure=false;$('undo').onclick=async()=>{if(!sure){sure=true;$('undo').textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{sure=false;$('undo').textContent='Quitar lo añadido'},4000);return}for(const k of['extra','grow','modelo'])await put(k,null).catch(()=>{});location.reload()};
$('frm').onsubmit=e=>{e.preventDefault();const w=$('txt').value.toLowerCase().replace(/[.,;:¿?¡!"]/g,' ').split(/\s+/).filter(Boolean),u=w.filter(x=>id[x]===undefined);if(!w.length)return;if(u.length){$('unk').textContent='No conozco: '+u.join(', ')+'. Prueba con otras palabras.';return}if(w.length>6){$('unk').textContent='Como mucho seis palabras.';return}if(training){$('unk').textContent='Espera a que termine de aprender.';return}
 $('unk').textContent='';$('txt').blur();start=w.join(' ');document.querySelectorAll('#ini button').forEach(x=>x.setAttribute('aria-pressed',false));rest=0;play();fresh();$('top').scrollIntoView({behavior:calm?'auto':'smooth'})};
$('fast').onclick=()=>{fastOn=!fastOn;$('fast').setAttribute('aria-pressed',fastOn);send({fast:fastOn});play()};
addEventListener('scroll',()=>{if(paused)dirty=true},{passive:true});
initGL();initWires();Big.init();for(let i=0;i<20;i++)pca();size();const ro=new ResizeObserver(()=>{size();dirty=true});ro.observe($('top'));ro.observe($('panels'));
marks();run();slowUI();fastUI();an=px(ball());cb=[an[0]-60,an[1]+40];$('usa').onclick=ready;if(GROW){await put('grow',null).catch(()=>{});expand(GROW)}else if(restore()){if(!training&&!acc){acc=N.accuracy();held=N.accuracy(N.held);talkOK=N.replies();store()}for(let i=0;i<20;i++)pca();if(training)resume();else{lock();hello();mst();pct();slowUI();go(0);fresh()}drawLoss()}else retrain();requestAnimationFrame(loop);
})()</script>
</body></html>
