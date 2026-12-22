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
const LEN=()=>talk?(talk.n?[0,0,.22,.1,.14]:[.9,1,.9,.2,.2])[phase]:(auto?[1.9,2.3,2.4,1.5,1.5]:[1.1,1.4,1.7,1.1,1.4])[phase];

/* ---------- reading the network ---------- */
function run(){const L=sent.length;N.forward(sent,L);const i=L-1;W0=Math.max(0,L-8);
 probs=N.p.slice(i*V,i*V+V);hid=N.h.slice(i*H,i*H+H);att.fill(0);for(let j=W0;j<L;j++)for(let k=W0;k<=j;k++)att[(j-W0)*8+k-W0]=N.at[j*T+k];
 const pw=Array.from(probs,x=>Math.pow(x,1/(talk?temp*.4:temp))),z=pw.reduce((a,b)=>a+b);let r=R()*z;choice=V-1;for(let k=0;k<V;k++)if((r-=pw[k])<=0){choice=k;break}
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
function pretty(a){let s=a.map(i=>i===2?'¿?':words[i]).map(w=>N.CASE[w]||(PROPER.has(w)?w[0].toUpperCase()+w.slice(1):w)).join(' ').replace(/ ;/g,'.').replace(/ ([,:?!])/g,'$1').replace(/ es ([a-z])$/,(m,c)=>' es '+c.toUpperCase()).replace(/(\d), (\d)/g,'$1,$2').replace(/([¿¡]) /g,'$1').replace(/\bia\b/g,'IA').replace(/la habana/,'La Habana').replace(/el cairo/,'El Cairo').replace(/buenos aires/,'Buenos Aires');s=s.replace(/(^|[.?!] )([¿¡]?)([a-zñáéíóú])/g,(m,p,q,c)=>p+q+c.toUpperCase());return s}
const text=()=>{const k=sent.indexOf(1);return k<0?(sent.some(i=>i===3||words[i]===',')?pretty(sent):sent.map(i=>words[i]).join(' ')):pretty(sent.slice(k+1))};
const view=()=>sent.slice(W0);

/* ---------- WebGL ---------- */
const cv=$('gl');let gl,U={},NP=0,GW=1,GH=1,dpr=1;const tex=new Float32Array(4096*3*4);
function initGL(){gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return;
 const sh=(ty,i)=>{const s=gl.createShader(ty);gl.shaderSource(s,$(i).textContent.trim());gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'vs'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'fs'));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));gl=null;return}gl.useProgram(p);
 for(const k of'tAMWGDBPabVFnLX')U[k]=gl.getUniformLocation(p,k);
 NP=innerWidth<700?80000:130000;const d=new Float32Array(NP*4);for(let i=0;i<d.length;i++)d[i]=R();gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'s');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4096,3,0,gl.RGBA,gl.FLOAT,null);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.02,.02,.027,1)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});cv.addEventListener('webglcontextrestored',initGL);
const prog=()=>clamp(N.step/STEPS);
function drawGL(){if(!gl)return;for(let i=0;i<NN;i++)tex[i*4]=net[i];for(let i=0;i<VV;i++){const o=16384+i*4;tex[o]=pos[i*3];tex[o+1]=pos[i*3+1];tex[o+2]=pos[i*3+2];tex[o+3]=!training&&sent.includes(i)?1:0}for(let i=0;i<64;i++)tex[32768+i*4]=attS[i];
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4096,3,gl.RGBA,gl.FLOAT,tex);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT);const f=(k,v)=>gl.uniform1f(U[k],v);
 f('t',T0);f('A',GW/GH);f('M',morph);f('W',9);f('D',dpr*clamp(GH/520,.85,1.35));f('B',wamp);f('a',morph<1?from:scene);f('b',scene);f('V',VV);f('F',front);f('n',Math.min(8,sent.length));f('L',prog());f('G',mix(SOL[from],SOL[scene],morph<1?morph:1));gl.uniform1i(U.X,0);gl.uniform2f(U.P,wp[0],wp[1]);gl.drawArrays(gl.POINTS,0,NP)}

/* ---------- overlay: same projections as the shader ---------- */
const fx=$('fx'),g=fx.getContext('2d');let FW=1,FH=1,oy=0,LC={},CC={};
function size(){dpr=Math.min(2,devicePixelRatio||1);GW=cv.clientWidth;GH=cv.clientHeight;cv.width=GW*dpr;cv.height=GH*dpr;FW=fx.clientWidth;FH=fx.clientHeight;fx.width=FW*dpr;fx.height=FH*dpr;g.setTransform(dpr,0,0,dpr,0,0);oy=$('stage').offsetTop;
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
$('scenes').innerHTML=SC.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('')+'<button id="auto">Auto</button>';
function marks(){document.querySelectorAll('[data-i]').forEach((b,i)=>b.setAttribute('aria-pressed',i===scene));$('auto').setAttribute('aria-pressed',auto);document.documentElement.style.setProperty('--ac',SC[scene][1])}
function go(i){if(i===scene)return;from=scene;scene=i;morph=calm?1:0;marks();drawLoss()}

/* ---------- phases ---------- */
const WHY=[()=>`Cada palabra se convierte en ${D} números. Las que se usan de forma parecida acaban <b>cerca unas de otras</b> en este mapa.`,()=>{const v=view(),i=v.length-1,b=[...Array(i+1).keys()].sort((a,c)=>att[i*8+c]-att[i*8+a])[0];return`«${nm(v[i])}» mira las palabras anteriores para entender el contexto. Ahora se fija sobre todo en <b>«${nm(v[b])}»</b> (${pc(att[i*8+b])}).`},()=>`Los números cruzan las capas. Se encienden <b>${hid.filter(x=>x>0).length} de las ${H} neuronas</b> ocultas; las demás se quedan a cero.`,()=>`La red da una probabilidad a cada una de sus ${V-1} palabras y al punto final. La favorita es <b>«${nm(top[0])}»</b> (${pc(probs[top[0]])}).`,()=>choice===0?'Ha elegido el punto: <b>la frase ha terminado</b>.':`Sortea según esas probabilidades y escribe <b>«${words[choice]}»</b>. Luego lo repite todo con la frase un poco más larga.`];
const nm=i=>i===0?'fin':i===2?'¿?':i===3?'punto':words[i];
function enter(){pt=0;if(phase===0){run();if(auto)go(0)}if(phase===1&&auto)go(1);if(phase===2&&auto)go(2);if(!talk||phase<2)$('why').innerHTML=WHY[phase]();else if(!talk.n&&phase===2)$('why').innerHTML='Ahora elige <b>la respuesta palabra a palabra</b>: calcula, escribe una y vuelve a empezar con lo que lleva escrito.';tone(420+phase*110,0,.05,.025);
 if(phase===4&&talk){const c=choice;if(c===0||sent.length>=T-1){if(c)sent.push(c);ends=true}else sent.push(c);talk.n++;const a=sent.slice(sent.indexOf(1)+1);talk.el.textContent=pretty(a)+(ends&&!/[?!]$/.test(pretty(a))?'.':'');$('talk').scrollTop=1e6}
 else if(phase===4){const c=choice,p=probs[c];if(c===0){const s=text(),k=known.has(s);logs.unshift({s,k});logs.length=Math.min(8,logs.length);total++;ends=true;drawLog();flash('fin',k?'Frase que ya había leído':'Frase inventada por la red',true)}else{sent.push(c);ends=sent.length>=9;flash(words[c],pc(p)+' de probabilidad');if(ends){const s=text();logs.unshift({s,k:known.has(s)});logs.length=Math.min(8,logs.length);total++;drawLog()}}}
 slowUI()}
function next(){if(phase===4){if(ends&&talk){ends=false;talk=null;spoke=true;rest=14;lock();return}if(talk){run();phase=2}else{phase=0;if(ends){ends=false;pickStart()}}}else phase++;enter()}
function fresh(){if(document.activeElement===$('ci')&&spoke){rest=4;return}spoke=false;ends=false;talk=null;lock();phase=0;pickStart();enter()}
/* training lives in a worker */
let t00=0,s00=0,send,runId=0,lastTry=0;const onTrain=m=>{if(m.id!==runId||!training)return;N.w.set(m.w);N.step=m.step;loss=hist.length?mix(loss,m.loss,.25):m.loss;hist.push([m.step,loss]);if(m.know!==undefined)know=Math.max(know,m.know);if(m.done){know=1;acc=m.acc}pct();if(!m.done&&performance.now()-saved>30000){saved=performance.now();store(true)}pca(1);{const u=m.step-s00,q=(performance.now()-t00)/1000/Math.max(1,u)*(STEPS-m.step);$('cst').textContent=u<60?'aprendiendo a hablar':q>75?`faltan unos ${Math.round(q/60)} min`:`faltan unos ${Math.max(5,Math.round(q/5)*5)} s`}
 if(m.step-lastTry>=80&&!m.done){lastTry=m.step;const seeds=['hola »','la luna','quien eres »','la capital','cual es la capital de japon »','que es la ram »','como se dice perro en ingles »'];sent=seeds[(m.step/240|0)%7].split(' ').map(w=>id[w]);while(sent.length<15){N.forward(sent,sent.length);const o=(sent.length-1)*V;let b=0,r=R();for(let k=0;k<V;k++)if((r-=N.p[o+k])<=0){b=k;break}if(!b)break;sent.push(b)}run()}
 if(m.done){held=m.held;talkOK=m.talk;training=false;pct();rest=2.6;for(let i=0;i<8;i++)pca();const ok=store();sizeInfo();flash('100 %','Ya no puede aprender más con sus ejemplos',true);$('why').innerHTML=`Tras ${es(STEPS)} rondas de práctica ya no mejora más: los ${es(N.n)} parámetros guardan los patrones de ${es(TXT.length+N.chat.length)} ejemplos. <b>Ya puedes hablar con ella</b>.`;mst();lock();hello();say(ok?'Guardado en este dispositivo. La próxima vez se abre ya entrenada.':'Aquí no se puede guardar solo. Usa «Descargar copia».')}};
try{const src='self.EXTRA='+JSON.stringify(self.EXTRA)+';'+$('model').textContent+';const T=trainer(makeNet(),(m,t)=>postMessage(m,t),'+FULL+');onmessage=e=>T(e.data)',w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));w.onmessage=e=>onTrain(e.data);let bad=false;w.onerror=()=>{if(bad)return;bad=true;local();if(training)retrain()};send=m=>w.postMessage(m)}catch{local()}
function local(){const T=trainer(makeNet(),onTrain,FULL);send=T}
const LEARN='La red empieza con números al azar. Lee frases de ejemplo, falla, mide su error y <b>corrige cada conexión un poco</b>.';
/* the percentage: how many of its own questions it already answers right; 100 % only when practising more no longer helps */
function pct(){shownK=training?Math.min(.99,know):1;$('acc').textContent=es(Math.floor(shownK*100+1e-6))+' %';const tr=training?Math.min(.99,N.step/STEPS):1,p=es(Math.floor(tr*100+1e-6))+' %';$('trn').textContent=p;$('a4').textContent=training?`${es(N.step)} de ${es(STEPS)}`:p;$('a5').textContent=$('acc').textContent;$('bar').firstChild.style.width=tr*100+'%';$('bar').lastChild.style.width=shownK*100+'%';$('bar').setAttribute('aria-valuenow',Math.floor(shownK*100))}
function resume(){training=true;auto=true;t00=performance.now();s00=N.step;lastTry=N.step;sent=[id.la,id.luna];front=-1;go(3);marks();mst();lock();pct();$('why').innerHTML=LEARN;send({start:++runId,fast:fastOn,pause:false,w:N.w.slice(),step:N.step,know,S:STEPS,top:TOP})}
/* the version trained for longer, packed with the page */
async function ready(){$('usa').disabled=true;$('usa').textContent='Cargando...';try{const b=unpack(await(await fetch('modelo.json')).json());runId++;send({stop:1});if(b.V===V&&b.H===H){N.w.set(b.w);N.step=STEPS;acc=b.acc;held=b.held;talkOK=b.talkOK;know=1;hist=[];training=false;pct();$('lon').textContent='ya entrenada';for(let i=0;i<20;i++)pca();store();rest=0;marks();mst();lock();hello();say('Usas la versión ya entrenada. Con «Reentrenar» la ves aprender desde cero.');play();fresh();drawLoss()}else expand(b)}catch{say('No se ha podido cargar la versión ya entrenada. Puedes esperar a que aprenda.')}$('usa').disabled=false;$('usa').textContent='Usar la ya entrenada'}
/* carry on from a smaller network: it keeps what it knew and practises the new things */
function expand(b){N.grow(b);STEPS=Math.round(Math.min(9000,Math.max(900,600+N.more.length*4)));TOP=.0016;know=0;hist=[];for(let i=0;i<20;i++)pca();run();resume();$('why').innerHTML=`Ha crecido sin olvidar: conserva lo que sabía y ahora practica <b>lo que le has añadido</b>.`;say('Ampliada. Está practicando lo nuevo.')}
function retrain(){STEPS=FULL;TOP=.003;know=0;s00=0;saved=performance.now();hist=[];training=true;auto=true;loss=Math.log(V);acc=0;lastTry=0;N.step=0;sent=[id.la,id.luna];front=-1;talk=null;spoke=false;t00=performance.now();go(3);marks();mst();lock();pct();$('why').innerHTML=LEARN;send({start:++runId,fast:fastOn,pause:false,S:STEPS,top:TOP})}
/* what it learned stays on the device */
const raw=s=>{const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);return b.buffer},signOf=w=>w.length+'|'+w.join('').split('').reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7),sign=signOf(words);
try{for(const o of['sinapsis-2','sinapsis-3','sinapsis-4','learning-ia-1','learning-ia-2'])localStorage.removeItem(o)}catch{}
function store(part){if(!DB)return false;put('modelo',{v:sign,H,part:!!part,know,w:N.w.slice(),step:N.step,steps:STEPS,top:TOP,acc,held,talkOK,hist:hist.filter((_,i)=>i%3===0),at:Date.now()}).catch(()=>say('No queda sitio para guardar. Usa «Descargar copia».'));return true}
/* the packed model keeps its weights as 16-bit numbers with one scale per block of 256 */
function unpack(d){const q=new Int16Array(raw(d.q)),k=new Float32Array(raw(d.k)),w=new Float32Array(q.length);for(let i=0;i<w.length;i++)w[i]=q[i]*k[i>>8];return{...d,w}}
function restore(){const d=SAVED;if(!d||d.v!==sign||d.H!==H||d.w?.length!==N.n)return false;N.w.set(d.w);N.step=d.step;STEPS=d.steps;TOP=d.top;acc=d.acc;held=d.held;talkOK=d.talkOK;know=d.know;hist=d.hist||[];loss=hist.length?hist[hist.length-1][1]:0;training=!!d.part;say(d.part?'Sigue aprendiendo desde donde lo dejó.':'Cargado lo que aprendió el '+new Date(d.at).toLocaleString('es-ES',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+'.');return true}

/* what someone types, as the network reads it: no accents, small numbers in words */
const plain=s=>fold(s.replace(/(\d)\s*[x*×]\s*(?=\d)/gi,'$1 por ').replace(/(\d)\s*-\s*(?=\d)/g,'$1 menos ').replace(/\+/g,' más ').replace(/(?<![\p{L}\d])\d+(?![\p{L}\d])/gu,d=>' '+(+d<=100?NUMW(+d):d)+' '));
/* ---------- making it bigger ---------- */
const X={txt:[...(self.EXTRA?.txt||[])],chat:[...(self.EXTRA?.chat||[])]},toks=s=>(s.toLowerCase().match(/[a-z0-9ñáéíóúü]+|[¿?¡!,.:]/g)||[]).length;
let addQ=0,addT=0;
/* "question = answer" lines become conversation; anything else is read as plain sentences */
function readText(s){const had=new Set(X.chat.map(c=>c.u+'|'+c.r[0])),hadT=new Set(X.txt);let q=0,t=0,cutN=0,ask=null;
 const fit=a=>{a=a.trim();if(toks(a)<=30)return a;cutN++;let o='';for(const p of a.split(/(?<=[.!?])\s+/)){if(toks(o+' '+p)>30)break;o=(o+' '+p).trim()}return o||a.split(/\s+/).slice(0,24).join(' ')},
 qa=(u,a)=>{u=plain(u).split(' ').slice(0,12).join(' ');a=fit(a);if(!u||!a||had.has(u+'|'+a))return;had.add(u+'|'+a);X.chat.push({u,r:[a]});q++};
 for(const l0 of s.replace(/\r/g,'').split('\n')){const l=l0.trim();if(!l||l[0]==='#')continue;if(q+t>=6000)break;let m;
  if(m=l.match(/^(?:P|pregunta)\s*[:.]\s*(.+)$/i)){ask=m[1];continue}if(ask&&(m=l.match(/^(?:R|respuesta)\s*[:.]\s*(.+)$/i))){qa(ask,m[1]);ask=null;continue}
  if(m=l.match(/^(.{1,120}?)\s*(?:=>|=|\t|\|)\s*(.+)$/)){for(const u of m[1].split('/'))qa(u,m[2]);continue}
  for(let p of l.split(/(?<=[.!?])\s+/)){p=p.trim();if(toks(p)<3)continue;if(toks(p)>40)p=p.split(/\s+/).slice(0,34).join(' ');if(hadT.has(p))continue;hadT.add(p);X.txt.push(p);t++;const e=p.match(/^(.{2,40}?) (es|son|fue|fueron) .+$/i);if(e&&e[1].split(' ').length<6){const n=e[1].replace(/^(el|la|los|las|un|una) /i,'');for(const u of[(/^fue/.test(e[2])?'quién ':'qué ')+e[2]+' '+e[1],n,'háblame de '+n])qa(u,p)}}}
 return{q,t,cutN}}
function sizeInfo(){const h=+$('neu').value,nv=V+Math.round((addQ*4+addT*6)*.25),n=nv*(2*D+1)+T*D+3*D*D+2*D*h+h;$('sz').textContent=`${es(h)} neuronas, unos ${es(n/1e6,1)} millones de parámetros y ${es(n*4/1e6,0)} MB en el dispositivo.`+(h>3072?' En un móvil tardará bastante.':'');$('grow').disabled=!(addQ+addT)&&h===H}
async function applyGrow(){$('grow').disabled=true;$('grow').textContent='Preparando...';try{if(!training||know>.3)await put('grow',{w:N.w.slice(),V,H,T,know});else await put('grow',null);await put('extra',{txt:X.txt,chat:X.chat,H:+$('neu').value});await put('modelo',null);location.reload()}catch{$('grow').textContent='Ampliar';$('ax').textContent='No se ha podido guardar en este dispositivo, así que no se puede ampliar aquí.'}}

/* ---------- chat ---------- */
const UV=[...new Set(N.chat.flatMap(c=>c.t.slice(0,c.s)))].filter(i=>i>3).map(i=>words[i]),US=new Set(UV);
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}return x-i<=1&&y-i<=1||x-i===2&&y-i===2&&a[i]===b[i+1]&&a[i+1]===b[i]}
function hear(s){const lost=[],t=plain(s).split(' ').filter(Boolean).slice(0,12).map(w=>{if(US.has(w))return id[w];const c=w.length>3&&UV.find(u=>u.length>3&&near(u,w));if(c)return id[c];lost.push(w);return 2});return{t,lost}}
function bubble(t,c){const d=document.createElement(c==='note'?'small':'div');if(c==='me')d.className='me';d.textContent=t;$('talk').append(d);while($('talk').childElementCount>40)$('talk').firstChild.remove();$('talk').scrollTop=1e6;return d}
function lock(){const busy=training||!!talk;$('cs').disabled=busy;document.querySelectorAll('#sug button').forEach(b=>b.disabled=busy);$('pre').hidden=!training;$('cst').textContent=training?'aprendiendo a hablar':talk?'pensando':'lista'}
function hello(){$('talk').textContent='';bubble('¡Ya sé hablar un poco! Pregúntame algo sencillo.')}
function chat(s){s=s.trim();if(!s||training||talk)return;bubble(s,'me');$('ci').value='';play();
 if(/suicid|matarme|quitarme la vida|quiero morir|no quiero (seguir )?viv|hacerme daño|autolesion/i.test(fold(s))||/hacerme da[nñ]o/i.test(s)){bubble('Soy un programa muy pequeño y no puedo ayudarte con esto, pero hay personas que sí. En España, llama al 024, gratis y a cualquier hora. Si hay peligro ahora mismo, llama al 112.');return}
 const{t,lost}=hear(s);if(!t.length){bubble('Escríbeme con palabras, por favor.');return}if(lost.length)bubble('No conoce: '+lost.join(', '),'note');
 rest=0;ends=false;talk={n:0,el:bubble('...')};lock();sent=[...t,1];phase=0;enter()}

/* ---------- panels ---------- */
$('sug').innerHTML=['Hola','¿Qué tal estás?','¿Quién eres?','Cuéntame un chiste','¿Cuánto es 7 x 8?','¿Qué es la RAM?','¿Cómo se dice perro en inglés?','¿Capital de Noruega?','¿Qué come el panda?','¿Quién fue Einstein?','Hazme una pregunta'].map(t=>`<button type="button">${t}</button>`).join('');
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
function fastUI(){{const t=text();$('eq').textContent=t;$('eq').style.fontSize=t.length>31?`min(${(4.5*31/t.length).toFixed(2)}vw,28px)`:''}$('eql').textContent=training||(rest>0&&!spoke)?'Prueba mientras aprende':talk||spoke?'La red te contesta':'La red está escribiendo sola';const c=$('call'),i=sent.length-1;let a,b;if(spoke&&rest>0&&!training){a='Contestado';b=text()}else if(training||rest>0){a=training?'Aprendiendo':'Aprendido';b='error '+es(loss,2)}else{a=['Leyendo','Atendiendo','Pensando','Decidiendo','Escrito'][phase];b=phase===0?`«${nm(sent[i])}» en ${D} números`:phase===1?`desde «${nm(sent[i])}»`:phase===2?'capa '+(Math.round(clamp(front,0,4))+1)+' de 5':phase===3?`${nm(top[0])}, ${pc(probs[top[0]])}`:nm(choice)}c.className=!training&&phase>0?'live':'';c.children[0].textContent=a;c.children[1].textContent=b}

/* ---------- loop ---------- */
const st=[...$('steps').children];let fast=0,slow=0;
function update(dt){T0+=dt*(calm?.15:1);morph=Math.min(1,morph+dt/1.15);win+=dt;
 if(training);else if(rest>0){rest-=dt;if(rest<=0)fresh()}else{pt+=dt*(fastOn?3:1);if(pt>LEN())next()}
 front=training?(T0*2.2)%6-.5:phase===2?mix(-.6,4.4,clamp(pt/LEN()/.85)):phase>2?4:-1;
 const k=1-Math.pow(.02,dt);for(let i=0;i<NN;i++){const l=i<8?0:i<20?1:i<1556?2:i<1568?3:4,on=training||phase>2||phase===2&&front>=l-.35;net[i]+=((on?netT[i]:.06)-net[i])*k}for(let i=0;i<64;i++)attS[i]+=((training||phase>0?att[i]:.12)-attS[i])*k}
function ui(dt){const wait=training||rest>0;$('steps').style.setProperty('--p',(training?prog()*100:rest>0?100:(phase+clamp(pt/LEN()))*20)+'%');st.forEach((e,i)=>e.className=wait?'':i===phase?'on cur':i<phase?'on':'');fast+=dt;slow+=dt;if(fast>.07){fast=0;fastUI();if(training||rest>0)drawLoss()}if(slow>.35){slow=0;if(training)slowUI()}}
let fr=0,pv=performance.now(),dirty=true;
function loop(n){const dt=Math.min(.05,(n-pv)/1000);pv=n;if(!paused||dirty){const d=paused?0:dt;if(!paused)update(d);ui(d);fr++;if(cv.getBoundingClientRect().bottom>0&&!(fastOn&&training&&fr%3)){drawGL();overlay(d)}dirty=false}requestAnimationFrame(loop)}

/* ---------- controls ---------- */
const play=()=>{paused=false;send({pause:false});$('pause').textContent='Pausa'};
$('scenes').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='auto'){auto=!auto;if(auto)go(training?3:[0,1,2,2,2][phase])}else{auto=false;go(+b.dataset.i)}play();marks()};
$('ini').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('txt').value='';$('unk').textContent='';start=b.dataset.s||null;document.querySelectorAll('#ini button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(!training){rest=0;play();fresh()}};
$('tmp').oninput=e=>{temp=+e.target.value;$('tmo').textContent=es(temp,1)};
$('new').onclick=()=>{if(training)return play();rest=0;play();fresh()};$('re').onclick=()=>{rest=0;paused=false;$('pause').textContent='Pausa';retrain()};
$('snd').onclick=()=>{sound=!sound;$('snd').setAttribute('aria-pressed',sound);if(sound){ac=ac||new AudioContext();ac.resume();tone(660,0,.12)}};
$('pause').onclick=()=>{paused=!paused;send({pause:paused});$('pause').textContent=paused?'Seguir':'Pausa'};

function say(t){$('msg').textContent=t}
let dl=null;
function mst(){$('save').disabled=training||!(dl||window.Android||!window.claude);$('re').disabled=training;$('mst').textContent=training?'aprendiendo':'listo';$('a1').textContent=training?'...':pc(acc);$('a2').textContent=training?'...':pc(held);$('a3').textContent=training?'...':pc(talkOK)}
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
initGL();for(let i=0;i<20;i++)pca();size();const ro=new ResizeObserver(()=>{size();dirty=true});ro.observe($('top'));ro.observe($('panels'));
marks();run();slowUI();fastUI();an=px(ball());cb=[an[0]-60,an[1]+40];$('usa').onclick=ready;if(GROW){await put('grow',null).catch(()=>{});expand(GROW)}else if(restore()){if(!training&&!acc){acc=N.accuracy();held=N.accuracy(N.held);talkOK=N.replies();store()}for(let i=0;i<20;i++)pca();if(training)resume();else{lock();hello();mst();pct();slowUI();go(0);fresh()}drawLoss()}else retrain();requestAnimationFrame(loop);
})()</script>
</body></html>
