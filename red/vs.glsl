<script id="vs" type="x-shader/x-vertex">#version 300 es
precision highp float;in vec4 s;uniform float t,A,M,W,D,B,V,F,n,L;uniform vec2 P;uniform float a,b;uniform highp sampler2D X;out vec4 c;out float sq;
#define T 6.28318
const int S[5]=int[5](8,12,1536,12,8);const int O[5]=int[5](0,8,20,1556,1568);const float RR[5]=float[5](.40,.56,.70,.56,.40);
float h(float q){return fract(sin(q*127.1)*43758.545);}
float X0(int i){return texelFetch(X,ivec2(i,0),0).r;}
vec3 nd(int l,int i){float o=T*(float(i)+.5)/float(S[l])+t*.05*(l==1||l==3?-1.:1.),r=RR[l]*min(1.,A);if(l==2){o=float(i)*2.39996+t*.05;r=.80*min(1.,A)*sqrt((float(i)+.5)/1536.);}return vec3((float(l)*.5-1.)*min(A,1.75)*.74+r*sin(o)*.20,r*cos(o)*.88+r*sin(o)*.16+.02,sin(o));}
float hh(vec2 q){return .62*dot(q-vec2(.12,.08),q-vec2(.12,.08))-.30+.075*sin(q.x*6.+.5)*cos(q.y*7.)+.05*sin(q.x*13.+q.y*4.);}
vec3 pj(vec3 v){float e=.62;v.y-=.02;v=vec3(v.x,v.y*cos(e)-v.z*sin(e),v.y*sin(e)+v.z*cos(e));float d=1./(1.+v.z*.28);return vec3(v.x*d*min(A,1.7)*.82,v.y*d*.86*min(1.,A*1.05)-.12,d);}
void sc(float k,out vec2 p,out vec4 q,out float z){float m=min(1.,A);
 if(k<.5){
  int i=int(s.x*V);vec4 w=texelFetch(X,ivec2(i,1),0);float r=pow(s.y,1.6)*(s.w>.72?.34:.032),o=T*s.z,f=acos(2.*h(s.w*91.+s.x)-1.);
  vec3 v=w.xyz+r*vec3(sin(f)*cos(o),cos(f),sin(f)*sin(o));if(w.w>.5&&s.w<.72)v=w.xyz+(v-w.xyz)*(1.6+.3*sin(t*5.));
  float g=t*.16;v.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*v.xz;float d=1./(1.+v.z*.35);
  p=v.xy*d*vec2(min(A,1.5),m)*vec2(.80,.70)+vec2(0.,-.02);
  vec3 col=mix(vec3(.10,.85,.55),vec3(.45,1.,.22),h(float(i)*3.));q=vec4(mix(col,vec3(1.,1.,.8),step(.5,w.w)*.85),(s.w>.72?.10:.50)*d*(1.+w.w*.8));z=(1.3+.8*d)*(1.+.35*w.w);
 }else if(k<1.5){
  float Y=-.20,sp=min(.42*m,1.72*min(A,1.5)/max(n,1.)),x0=-(n-1.)*.5*sp;
  if(s.w<.55){float j=s.w<.32?n-1.:floor(s.x*n),i=floor(s.y*(j+1.)),u=h(s.z*17.+s.x*3.);float w=texelFetch(X,ivec2(int(j*8.+i),2),0).r;
   float x1=x0+j*sp,x2=x0+i*sp,R=(x1-x2)*.5,l=(h(s.z*71.+s.y)-.5);float o=3.1416*u;
   float H=i==j?.16*m:min(.16*m+R*.95,.86);p=i==j?vec2(x1+sin(T*u)*.07*m,Y+(.5-.5*cos(T*u))*H):vec2(mix(x1,x2,.5-.5*cos(o)),Y+sin(o)*H);
   p+=l*(.008+.075*w)*vec2(cos(o),1.)*sin(o*(i==j?1.:1.))*m;float pu=smoothstep(.10,.0,abs(fract(u-t*.45)-.5));
   q=vec4(mix(vec3(1.,.36,.12),vec3(1.,.90,.55),max(pu,w*w*.5)),(.03+.62*w)*(j==n-1.?1.:.45));z=1.4+w*.9;
  }else{float j=floor(s.x*n),f=floor(s.y*34.),u=fract(s.z+t*.10),w=texelFetch(X,ivec2(int((n-1.)*8.+j),2),0).r;vec2 e=vec2(x0+j*sp+(h(f+j*7.)*2.-1.)*.45*m,Y-.13-.42*h(f*3.1+j));vec2 st=vec2(x0+j*sp,Y);
   if(s.w<.76){p=mix(st,e,vec2(u,pow(u,1.25)));q=vec4(1.,.55,.2,(.08+.45*w)*(1.-u*.6));z=1.3;}
   else if(s.w<.95){float o=T*h(s.z*33.),r=.015*sqrt(h(s.z*57.));p=e+r*vec2(cos(o),sin(o))*m;q=vec4(h(f+j)>.5?vec3(1.,.87,.32):vec3(.85,.16,.18),.30+.6*w);z=1.6;}
   else{float o=T*s.z,r=.032*sqrt(h(s.z*57.));p=st+r*vec2(cos(o),sin(o))*m*(1.+w);q=vec4(1.,.95,.8,.8);z=1.8;}}
 }else if(k<2.5){
  if(s.w<.40){int l=s.x<.62?2:s.x<.70?0:s.x<.81?1:s.x<.92?3:4,i=int(h(s.y*77.)*float(S[l]));vec3 g=nd(l,i);float v=X0(O[l]+i),o=T*s.z,f=acos(2.*h(s.y*31.)-1.),r=(l==2?.003+.010*v:.020+.030*v)*m*(s.y>.8?2.2:1.);
   p=g.xy+r*vec2(sin(f)*cos(o),cos(f));float fr=exp(-pow(float(l)-F,2.)*4.);vec3 col=mix(vec3(.45,.22,1.),vec3(1.,.18,.60),float(l)*.25);q=vec4(mix(col,vec3(1.,.85,.97),min(1.,v*.8+fr*.3)),(.10+.75*v+fr*.2)*(s.y>.8?.25:1.)*(.75-.25*g.z));z=1.5+v*.7;
  }else{int l=s.x<.14?0:s.x<.5?1:s.x<.86?2:3,i=int(h(s.y*77.)*float(S[l])),j=int(h(s.y*131.+3.)*float(S[l+1]));if(l==1)j=int(h(s.y*131.+3.)*512.)*3;if(l==2)i=int(h(s.y*77.)*512.)*3;if(l==1)i=int(12.*h(float(j)*1.7+floor(h(s.y*19.)*3.)));if(l==2)j=int(12.*h(float(i)*2.3+floor(h(s.y*19.)*3.)));vec3 g=nd(l,i),e=nd(l+1,j);float u=s.z,v=X0(O[l]+i)*X0(O[l+1]+j);p=mix(g.xy,e.xy,u);p.y+=(e.y-g.y)*(u*u*(3.-2.*u)-u)*.8;
   float fr=exp(-pow((float(l)+u-F)*2.6,2.)),pu=smoothstep(.93,1.,sin(T*(u-t*.7+h(s.y*77.)))) ;vec3 col=mix(vec3(.45,.22,1.),vec3(1.,.18,.60),(float(l)+u)*.25);
   q=vec4(mix(col,vec3(1.,.75,.95),min(1.,fr*.6+v*.4)),.045+.34*v+fr*(.05+.40*v)+pu*v*.4);z=1.2+fr*.6;}
 }else{
  if(s.w<.955){vec2 g=vec2(s.x*2.-1.,s.y*2.-1.)*vec2(1.25,1.);if(s.z<.62)g.y=floor((g.y*.5+.5)*62.)/31.-1.;float y=hh(g);vec3 v=pj(vec3(g.x,y,g.y));p=v.xy;float l=h(s.z*77.+s.x);
   float slope=clamp(.5+(hh(g+vec2(.03,.0))-y)*9.,0.,1.);q=vec4(vec3((.12+.88*slope)*(.35+.75*l)),s.z<.62?.80:.5);z=(1.4+1.8*l*l)*v.z;
  }else{float u=L,an=mix(-2.3,2.6,u),r=mix(1.12,0.,pow(u,.7));vec2 g=vec2(.12,.08)+r*vec2(cos(an),sin(an))*vec2(.95,.8);if(s.w<.966){float k2=u*s.x;an=mix(-2.3,2.6,k2);r=mix(1.12,0.,pow(k2,.7));g=vec2(.12,.08)+r*vec2(cos(an),sin(an))*vec2(.95,.8);vec3 v=pj(vec3(g.x,hh(g)+.03,g.y));p=v.xy+(vec2(s.y,s.z)-.5)*.010;q=vec4(1.,1.,1.,.9);z=2.;}
   else{vec3 v=pj(vec3(g.x,hh(g)+.075,g.y));float o=T*s.z,f=acos(2.*s.y-1.);vec2 e=vec2(sin(f)*cos(o),cos(f));p=v.xy+e*.052*m;q=vec4(vec3(.55+.45*clamp(e.y-e.x*.6+.6,0.,1.)),1.);z=2.4;}}
 }}
void main(){vec2 p,p2;vec4 q,q2;float z,z2;sc(a,p,q,z);float m=0.;
 if(M<1.){sc(b,p2,q2,z2);m=smoothstep(0.,1.,clamp(M*1.6-s.w*.6,0.,1.));float k=sin(3.1416*m);p=mix(p,p2,m)+k*.30*vec2(sin(s.x*40.+t+p.y*4.),cos(s.y*40.+t+p.x*4.))*(.3+s.z*.7);q=mix(q,q2,m);z=mix(z,z2,m);}
 float w=0.;if(W<3.){vec2 d=p-P;float l=length(d)+.001,f=W*1.7;w=exp(-pow((l-f)/.13,2.))*exp(-W*1.1);p+=d/l*w*.24*B;
  float o=T*s.x+t*2.5,ph=acos(2.*s.y-1.);vec2 g=P+vec2(sin(ph)*cos(o),cos(ph))*(.16+.07*sin(o*3.+W*9.))*B*min(1.,A);
  float k=step(s.z,.26)*smoothstep(0.,.3,W-s.x*.12)*(1.-smoothstep(.55,1.2,W+s.y*.2));p=mix(p,g,k);w=max(w,k*.6);q.a=mix(q.a,.35,k);}
 q.rgb=mix(q.rgb,vec3(1.),min(1.,w));q.a=min(1.,q.a+w*.2);
 c=q;sq=step(2.5,mix(a,b,m));gl_Position=vec4(p.x/A,p.y,0.,1.);gl_PointSize=z*D*(1.+w*.5);}
</script>
<script id="fs" type="x-shader/x-fragment">#version 300 es
precision mediump float;in vec4 c;in float sq;uniform float G;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;if(sq<.5&&dot(d,d)>.25)discard;o=vec4(c.rgb*c.a,c.a*G);}</script>
