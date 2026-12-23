<script id="qv" type="x-shader/x-vertex">#version 300 es
precision highp float;uniform float t,A,L,n,m0,m1,mo,ph,G;uniform highp sampler2D X;out vec4 c;
#define T 6.28318
#define SG 32
float h(float q){return fract(sin(q*127.1+3.7)*43758.545);}
float act(int i){return texelFetch(X,ivec2(i,0),0).r;}
vec4 cand(int i){return texelFetch(X,ivec2(i,1),0);}
float att(int j,int i){return texelFetch(X,ivec2(j*8+i,2),0).r;}
vec2 bz(vec2 a,vec2 b,vec2 d,vec2 e,float u){float v=1.-u;return v*v*v*a+3.*v*v*u*b+3.*v*u*u*d+u*u*u*e;}
vec2 card(int i){int r=i/2;return i==7?vec2(0.,-.66):vec2((i%2==0?-.50:.50)*A*(i==6?0.:1.)+(i==6?0.:.0),.70-.36*float(r)-(i%2==0?0.:.13)-(i==6?-.02:0.));}
float sub(int k){return (float(k/8)-3.5)/8.;}
float sp(float r){return -1.26/r;}
mat2 ro(float a){float s=sin(a),k=cos(a);return mat2(k,s,-s,k);}
void sc(int m,int f,float u,out vec2 p,out vec4 q){
 int NL=int(L),H=NL*64,sd=f/H,g=f-sd*H,l=g/64,k=g-l*64;float v=act(g),fl=(float(l)+.5)/L,fk=(float(k)+.5)/64.,r1=h(float(f)),r2=h(float(f)+.5),pass=exp(-pow(fl-ph,2.)*70.);
 if(m==0){/* words -> five blocks of layers -> candidates */
  int P5=int(ceil(L/5.)),cl=min(4,l/P5),rw=l-cl*P5,nn=max(1,int(n));float pr=float(cl==4?NL-4*P5:P5),yl=.68-1.44*(float(rw)+.5)/pr,xl=(-.40+.20*float(cl))*A,x0,yw,w,j=(r1-.5);vec2 g0,g1;float src=0.;
  if(sd==0){if(cl==0){int i=k%nn;g0=vec2(-.62*A,.44-.88*(float(i)+.5)/float(nn)+j*.012);w=.30+1.5*sqrt(att(nn-1,i));}else{int o=(k*5+l)%P5,s0=(cl-1)*P5+o;g0=vec2(xl-.20*A,.68-1.44*(float(o)+.5)/float(P5)+sub(k)*sp(float(P5)));src=act(s0*64+k);w=.22+1.0*src;}g1=vec2(xl,yl+sub(k)*sp(pr));}
  else{if(cl==4){int i=k%12;g0=vec2(.62*A,.50-1.0*(float(i)+.5)/12.+j*.012);w=.16+1.7*sqrt(cand(i).z);g1=vec2(xl,yl+sub(k)*sp(pr));}else{int o=(k*7+l*3)%P5,s1=min(NL-1,(cl+1)*P5+o);float p2=float(cl==3?NL-4*P5:P5);g0=vec2(xl,yl+sub(k)*sp(pr));g1=vec2(xl+.20*A,.68-1.44*(float(s1-(cl+1)*P5)+.5)/p2+sub(k)*sp(p2));src=act(s1*64+k);w=.16+.8*src;}}
  float bend=(fract(float(k)/8.)-.44)*.09;p=bz(g0,mix(g0,g1,.42)*vec2(1.,0.)+vec2(0.,g0.y+bend),mix(g0,g1,.58)*vec2(1.,0.)+vec2(0.,g1.y+bend),g1,u);
  float lo=sd==0?float(cl)/5.:float(cl+1)/5.,at=lo+(sd==0?u:1.-u)*0.+(u-.5)*.2,b=pow(v,1.35)*w,fr=exp(-pow((at-ph*1.05)*5.,2.));
  vec3 col=mix(vec3(.62,.27,.16),vec3(1.,.72,.52),min(1.,v*1.3));col=mix(col,vec3(1.,.96,.90),clamp(b*.9+fr*v*.8,0.,1.));
  q=vec4(col,.026+.40*b+fr*(.08+.60*v)*w);
 }else if(m==1){/* attention between words; loose strokes are neuron groups */
  if(sd==0&&g<864&&g/24<36){int e=g/24,j=0;while((j+1)*(j+2)/2<=e)j++;int i=e-j*(j+1)/2;float o=float(k%24)/23.-.5,nn=n;int of=8-int(nn);float w=j<of||i<of?0.:att(j-of,i-of);vec2 a=card(j),b=card(i);
   float sp=.05+.16*w;if(i==j){float an=u*T;p=a+vec2(sin(an)*(.10+.05*o),.10*(1.-cos(an))*(1.+o)+.05);}else p=bz(a+vec2(o*.14,.06),a+vec2(o*sp*3.,.06+.22),b+vec2(o*sp*3.+.1*(r1-.5),-.30),b+vec2(o*.20,-.07),u);
   vec3 tint=j==7?(i%3==0?vec3(.85,1.,.45):i%3==1?vec3(.45,1.,.95):vec3(1.,.55,.70)):vec3(.25,.75,.75);float pu=smoothstep(.12,0.,abs(fract(u+t*.35+r1*.15)-.5));
   q=vec4(mix(tint,vec3(1.),pu*.7),w<.01?0.:(j==7?.10+.95*w:.03+.22*w)*(1.+pu));
  }else{vec2 o=vec2((h(float(f)*1.3)*2.-1.)*A*1.1,h(float(f)*2.1)*2.2-1.1);float an=r1*T+sin(t*.12+r2*T)*.25,le=(.03+.34*v)*(sd==0?1.:.6);o+=.03*vec2(sin(t*.2+r2*9.),cos(t*.17+r1*9.));p=o+vec2(cos(an),sin(an))*le*(u-.5)+vec2(-sin(an),cos(an))*.05*sin(u*3.14)*(r2-.5);
   q=vec4(mix(vec3(.10,.42,.44),vec3(.80,1.,1.),v),.020+.36*v*v+pass*v*.25);}
 }else if(m==2){/* sphere of layers, one bubble per candidate word */
  vec3 a=vec3(0.),ax=normalize(vec3(h(float(f)*3.1)-.5,h(float(f)*5.3)-.5,h(float(f)*7.7)-.5)+1e-4),e1=normalize(cross(ax,vec3(.31,.87,.41))),e2=cross(ax,e1);float R=.60*min(1.,A*1.08),an;vec3 col;float al;
  if(sd==0){float rr=R*(k%4==0?1.:.35+.65*fl);an=r2*T+t*.08*(r1-.5)+u*(k%4==0?3.4:.5+2.2*v);a=rr*(cos(an)*e1+sin(an)*e2);col=mix(vec3(.16,.42,.18),vec3(.93,1.,.86),v);al=.022+.34*v*v+pass*v*.3;}
  else{int j=g%12;vec4 C=cand(j);float rr=(.05+.40*sqrt(C.z))*min(1.,A*1.1);an=u*T;float ca=(r1*2.-1.),sa=sqrt(max(0.,1.-ca*ca));a=rr*(ca*ax+sa*(cos(an)*e1+sin(an)*e2));al=C.z<=0.?0.:(.035+.05*v);col=C.w>.5?vec3(1.,.50,.46):vec3(.40,.92,.42);
   p=a.xy+C.xy*vec2(min(A,1.3),1.);q=vec4(col,al*(1.+C.w*.8)*.9);return;}
  a.xz=ro(t*.10)*a.xz;a.yz=ro(.35)*a.yz;p=a.xy*(1./(1.+a.z*.3));q=vec4(col,al*(.75-.45*a.z/R));
 }else{/* star trails: ring = layer, arc = neuron group */
  float R=.10+1.42*(fl+(fk-.5)/L)*max(1.,A*.8),an=r1*T+t*.045+(sd==0?0.:3.1416+r2)+u*(.35+3.6*v)*(sd==0?1.:.7);p=R*vec2(cos(an),sin(an));
  q=vec4(mix(vec3(.55,.55,.60),vec3(1.,.97,.92),v),(.030+.34*v+pass*v*.55)*smoothstep(0.,.12,u));}
}
void main(){int f=gl_VertexID/(2*SG),b=gl_VertexID-f*2*SG;float u=float(b/2+b%2)/float(SG);vec2 p,p2;vec4 q,q2;sc(int(m0),f,u,p,q);if(m0<2.5)p.y=p.y*.82-.04;if(m0==2.)p.x*=.84;
 if(mo<1.){sc(int(m1),f,u,p2,q2);if(m1<2.5)p2.y=p2.y*.82-.04;if(m1==2.)p2.x*=.84;float e=smoothstep(0.,1.,clamp(mo*1.5-h(float(f)*.7)*.5,0.,1.));p=mix(p,p2,e);q=mix(q,q2,e);}else{}
 c=vec4(q.rgb*min(1.,q.a)*G,1.);gl_Position=vec4(p.x/A,p.y,0.,1.);}
</script>
<script id="qf" type="x-shader/x-fragment">#version 300 es
precision mediump float;in vec4 c;out vec4 o;void main(){o=c;}</script>
