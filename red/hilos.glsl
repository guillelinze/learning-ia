<script id="hv" type="x-shader/x-plain">
#define SG 24
/* glowing wires for the small network, over its particles: brightness comes from the real activations and attention */
vec2 bz(vec2 a,vec2 b,vec2 d,vec2 e,float u){float v=1.-u;return v*v*v*a+3.*v*v*u*b+3.*v*u*u*d+u*u*u*e;}
void net_(int f,float u,out vec2 p,out vec4 q){
 int l,i,j;float r=h(float(f)*.37+1.),r2=h(float(f)*.73+9.),j0=0.;
 if(f<384){l=0;int e=f/4;i=e%8;j=e/8;j0=float(f%4)-1.5;}
 else if(f<1920){l=1;j=f-384;i=int(12.*h(float(j)*1.7+2.));}
 else if(f<3456){l=2;i=f-1920;j=int(12.*h(float(i)*2.3+5.));}
 else{l=3;int e=(f-3456)/4;i=e%12;j=e/12;j0=float(f%4)-1.5;}
 vec3 g=nd(l,i),e=nd(l+1,j);float a0=X0(O[l]+i),b0=X0(O[l+1]+j),v=(l==0||l==3)?a0*b0:l==1?b0*(.45+.55*a0):a0*(.45+.55*b0),dx=e.x-g.x;
 float bend=(r-.5)*.16+j0*.035;p=bz(g.xy,vec2(g.x+dx*.45,g.y+bend),vec2(e.x-dx*.45,e.y+bend),e.xy,u);
 float at=float(l)+u,fr=exp(-pow((at-F)*2.1,2.)),pu=exp(-pow((fract(u-t*(.35+.25*r2)-r)-.5)*9.,2.)),b=pow(v,1.25);
 vec3 col=mix(vec3(.42,.26,1.),vec3(1.,.18,.60),at*.25);col=mix(col,vec3(1.,.90,1.),clamp(b*.55+fr*(.15+v*.6)+pu*(.18+b*.8),0.,1.));
 bool ou=l==0||l==3;q=vec4(col*1.35,(ou?.17:.060)+(ou?1.1:.75)*b+fr*(ou?.22:.09)+fr*v*1.1+pu*((ou?.22:.07)+1.1*b));
}
void att_(int f,float u,out vec2 p,out vec4 q){
 float m=min(1.,A),Y=-.20,sp=min(.42*m,1.72*min(A,1.5)/max(n,1.)),x0=-(n-1.)*.5*sp,r=h(float(f)*.37+1.),pu=0.;int nn=int(n);
 if(f<2880){int e=f/80,j=0;while((j+1)*(j+2)/2<=e)j++;int i=e-j*(j+1)/2;if(j>=nn){p=vec2(9.);q=vec4(0.);return;}
  float w=texelFetch(X,ivec2(j*8+i,2),0).r,o=float(f%80)/79.*2.-1.,x1=x0+float(j)*sp,x2=x0+float(i)*sp,R=(x1-x2)*.5,wd=(.008+.085*w)*o*m;
  if(i==j){float H=.17*m;p=vec2(x1+sin(T*u)*(.07+wd)*1.,Y+(.5-.5*cos(T*u))*(H+wd));}
  else{float H=min(.16*m+R*.95,.86),a=3.1416*u;p=vec2(mix(x1,x2,.5-.5*cos(a)),Y+sin(a)*(H+wd))+vec2(cos(a)*wd*.5,0.);}
  pu=exp(-pow((fract(u-t*.42-r*.12)-.5)*8.,2.));float last=j==nn-1?1.:.30;
  q=vec4(mix(mix(vec3(1.,.28,.08),vec3(1.,.66,.22),sqrt(w)),vec3(1.,.97,.86),clamp(pu*.75*w+w*w*.35,0.,1.)),(.014+.20*w+pu*(.03+.34*w))*last*(1.-.55*abs(o)));
 }else{int e=f-2880,j=e%8,k=e/8;if(j>=nn){p=vec2(9.);q=vec4(0.);return;}float w=texelFetch(X,ivec2((nn-1)*8+j,2),0).r;vec2 st=vec2(x0+float(j)*sp,Y),en=vec2(st.x+(h(float(e)*1.9)*2.-1.)*.46*m,Y-.10-.46*h(float(e)*3.1));
  p=bz(st,vec2(st.x,mix(st.y,en.y,.6)),vec2(en.x,mix(st.y,en.y,.35)),en,u);pu=exp(-pow((fract(u-t*.30-r)-.5)*8.,2.));
  q=vec4(mix(vec3(1.,.38,.10),vec3(1.,.93,.70),clamp(w*.5+pu*.5,0.,1.)),(.10+.40*w+pu*(.16+.55*w))*(1.-u*.6));}
}
void main(){int f=gl_VertexID/(2*SG),b0=gl_VertexID-f*2*SG;float u=float(b0/2+b0%2)/float(SG);vec2 p;vec4 q;if(B<1.5)att_(f,u,p,q);else net_(f,u,p,q);sq=0.;c=vec4(q.rgb*min(1.,q.a)*D,1.);gl_Position=vec4(p.x/A,p.y,0.,1.);}
</script>
