/* Training step of the network, compiled to WebAssembly SIMD. Same maths as model.js. */
#ifdef __wasm__
#include <wasm_simd128.h>
extern unsigned char __heap_base;
#else
#include <stdlib.h>
#endif
typedef float f;
static int V,D,H,T,n;static f *w,*g,*m1,*m2,*x0,*q,*k,*v,*at,*y,*x1,*h,*x2,*p,*dx,*dh,*d1,*d0,*dq,*dk,*dv,*da;static int *tk;static unsigned char*hp;
static int learn=1;static int oE,oP,oQ,oK,oA,oW1,ob1,oW2,oU,ob2;
static void*al(int c){void*r=hp;hp+=((c*4)+15)&~15;return r;}
#ifdef __wasm__
#define E(x) __attribute__((export_name(#x)))
#else
#define E(x)
#endif
E(init) int init(int v_,int d_,int h_,int t_){V=v_;D=d_;H=h_;T=t_;int o=0;oE=o;o+=V*D;oP=o;o+=T*D;oQ=o;o+=D*D;oK=o;o+=D*D;oA=o;o+=D*D;oW1=o;o+=D*H;ob1=o;o+=H;oW2=o;o+=H*D;oU=o;o+=D*V;ob2=o;o+=V;n=o;
#ifdef __wasm__
 hp=(unsigned char*)(((int)&__heap_base+15)&~15);int need=(n*4+T*(D*12+T+H+V)+2*(D+H+T)+200)*4+(int)hp+4096;int pg=(need>>16)+1-__builtin_wasm_memory_size(0);if(pg>0)__builtin_wasm_memory_grow(0,pg);
#else
 hp=aligned_alloc(64,((size_t)(n*4+T*(D*12+T+H+V)+2*(D+H+T)+200)*4+8192+63)&~63ul);
#endif
 w=al(n);g=al(n);m1=al(n);m2=al(n);x0=al(T*D);q=al(T*D);k=al(T*D);v=al(T*D);at=al(T*T);y=al(T*D);x1=al(T*D);h=al(T*H);x2=al(T*D);p=al(T*V);dx=al(D);dh=al(H);d1=al(T*D);d0=al(T*D);dq=al(T*D);dk=al(T*D);dv=al(T*D);da=al(T);tk=al(T+2);return(int)w;}
E(tokens) int tokens(void){return(int)tk;}
E(zero) void zero(int all){for(int i=0;i<n;i++)g[i]=0;if(all)for(int i=0;i<n;i++)m1[i]=m2[i]=0;}
static inline void axpy(f a,const f*restrict x,f*restrict o,int c){for(int i=0;i<c;i++)o[i]+=a*x[i];}
static inline f dot(const f*restrict a,const f*restrict b,int c){f s=0;for(int i=0;i<c;i++)s+=a[i]*b[i];return s;}
static inline f fexp(f x){if(x<-80)return 0;x*=1.44269504f;f fl=__builtin_floorf(x);f r=x-fl;f e=1+r*(.69314718f+r*(.24022651f+r*(.05550411f+r*(.00961813f+r*.00133336f))));union{int i;f v;}u;u.i=((int)fl+127)<<23;return e*u.v;}
static f flog(f x){union{f v;int i;}u;u.v=x;int e=((u.i>>23)&255)-127;u.i=(u.i&0x7fffff)|0x3f800000;f m=u.v;f z=(m-1)/(m+1),z2=z*z;return .69314718f*e+2*z*(1+z2*(1.f/3+z2*(.2f+z2*(1.f/7+z2/9))));}
static void mul(const f*x,const f*W,int a,int b,f*o){for(int j=0;j<b;j++)o[j]=0;for(int i=0;i<a;i++)if(x[i]!=0)axpy(x[i],W+i*b,o,b);}
static void soft(f*a,int c){f mx=-1e9f,z=0;for(int i=0;i<c;i++)if(a[i]>mx)mx=a[i];for(int i=0;i<c;i++)z+=a[i]=fexp(a[i]-mx);z=1/z;for(int i=0;i<c;i++)a[i]*=z;}
E(seq) f seq(int L,int from){f sD=1/__builtin_sqrtf((f)D),loss=0;
 for(int i=0;i<L;i++){f*a=x0+i*D;for(int j=0;j<D;j++)a[j]=w[oE+tk[i]*D+j]+w[oP+i*D+j];mul(a,w+oQ,D,D,q+i*D);mul(a,w+oK,D,D,k+i*D);mul(a,w+oA,D,D,v+i*D);}
 for(int i=0;i<L*D;i++)d0[i]=dq[i]=dk[i]=dv[i]=0;
 for(int i=from;i<L;i++){f*A=at+i*T,*Yv=y+i*D,*X1=x1+i*D,*X2=x2+i*D,*h_=h+i*H,*e=p+i*V;
  for(int j=0;j<=i;j++)A[j]=dot(q+i*D,k+j*D,D)*sD;soft(A,i+1);for(int c=0;c<D;c++)Yv[c]=0;for(int j=0;j<=i;j++)axpy(A[j],v+j*D,Yv,D);for(int c=0;c<D;c++)X1[c]=x0[i*D+c]+Yv[c];
  mul(X1,w+oW1,D,H,h_);for(int c=0;c<H;c++){f s=h_[c]+w[ob1+c];h_[c]=s>0?s:0;}mul(h_,w+oW2,H,D,X2);for(int c=0;c<D;c++)X2[c]+=X1[c];
  mul(X2,w+oU,D,V,e);for(int c=0;c<V;c++)e[c]+=w[ob2+c];soft(e,V);if(!learn)continue;int Y=tk[i+1];loss-=flog(e[Y]+1e-9f);e[Y]-=1;
  for(int c=0;c<V;c++)g[ob2+c]+=e[c];for(int j=0;j<D;j++){axpy(X2[j],e,g+oU+j*V,V);dx[j]=dot(w+oU+j*V,e,V);}
  for(int c=0;c<H;c++){dh[c]=0;if(h_[c]>0){axpy(h_[c],dx,g+oW2+c*D,D);dh[c]=dot(w+oW2+c*D,dx,D);g[ob1+c]+=dh[c];}}
  for(int j=0;j<D;j++){axpy(X1[j],dh,g+oW1+j*H,H);d1[i*D+j]=dx[j]+dot(w+oW1+j*H,dh,H);d0[i*D+j]+=d1[i*D+j];}
  f av=0;for(int j=0;j<=i;j++){da[j]=dot(d1+i*D,v+j*D,D);axpy(A[j],d1+i*D,dv+j*D,D);av+=da[j]*A[j];}
  for(int j=0;j<=i;j++){f s=A[j]*(da[j]-av)*sD;axpy(s,k+j*D,dq+i*D,D);axpy(s,q+i*D,dk+j*D,D);}}
 if(!learn)return 0;
 for(int i=0;i<L;i++){int W[3]={oQ,oK,oA};f*dd[3]={dq,dk,dv};for(int z=0;z<3;z++)for(int a=0;a<D;a++){axpy(x0[i*D+a],dd[z]+i*D,g+W[z]+a*D,D);d0[i*D+a]+=dot(w+W[z]+a*D,dd[z]+i*D,D);}
  axpy(1,d0+i*D,g+oE+tk[i]*D,D);axpy(1,d0+i*D,g+oP+i*D,D);}
 return loss;}
E(adam) void adam(f lr,f c,f a,f e){f ic=1/c,ia=lr/a,ie=1/e;for(int i=0;i<n;i++){f d=g[i]*ic;m1[i]=.9f*m1[i]+.1f*d;m2[i]=.99f*m2[i]+.01f*d*d;w[i]-=ia*m1[i]/(__builtin_sqrtf(m2[i]*ie)+1e-8f);}}
E(look) int look(int L,int from){learn=0;seq(L,from);learn=1;return(int)p;}
E(gptr) int gptr(void){return(int)g;}
