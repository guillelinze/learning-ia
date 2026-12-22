#include "motor.c"
#include <stdio.h>
#include <math.h>
#include <string.h>
#include <time.h>
static unsigned long long S=88172645463325252ull;static double U(){S^=S<<13;S^=S>>7;S^=S<<17;return(S>>11)*(1.0/9007199254740992.0);}
static double G(){return sqrt(-2*log(1-U()))*cos(6.28318530718*U());}
int main(int c,char**a){int hd[8];FILE*F=fopen("datos.bin","rb");fread(hd,4,8,F);int N=hd[4],W=T;init(hd[0],hd[1],hd[2],hd[3]);int R=T+3,*d=malloc(4l*N*R);fread(d,4,(size_t)N*R,F);fclose(F);
 int steps=atoi(a[1]),B=atoi(a[2]);double lr0=atof(a[3]);int*ix[3],nx[3]={0};for(int k=0;k<3;k++)ix[k]=malloc(4*N);for(int i=0;i<N;i++){int k=d[i*R];ix[k][nx[k]++]=i;}fprintf(stderr,"%d %d %d n=%d\n",nx[0],nx[1],nx[2],n);
 for(int i=0;i<n;i++)w[i]=G()*.07;for(int i=0;i<H;i++)w[ob1+i]=0;for(int i=0;i<V;i++)w[ob2+i]=0;zero(1);float*wa=calloc(n,4);double run=0;time_t t0=time(0);
 for(int s=1;s<=steps;s++){zero(0);double l=0;int cnt=0;for(int b=0;b<B;b++){double r=U();int k=r<.15?0:r<.48?1:2;int*q=d+R*ix[k][(int)(U()*nx[k])];int L=q[1],st=q[2];memcpy(tk,q+3,4*(L+1));if(k==1&&st>=3&&U()<.25)tk[(int)(U()*st)]=2;l+=seq(L,st);cnt+=L-st;}
  double u=(double)s/steps,lr=lr0*(u<.02?u/.02:.5*(1+cos(3.14159265*u))+.004);adam(lr,cnt,1-pow(.9,s),1-pow(.99,s));run=run?run*.99+.01*l/cnt:l/cnt;
  if(s>steps*.97)for(int i=0;i<n;i++)wa[i]+=w[i];
  if(s%(steps/10)==0){fprintf(stderr,"%d loss %.4f %lds\n",s,run,(long)(time(0)-t0));}}
 int m=steps-(int)(steps*.97);for(int i=0;i<n;i++)wa[i]/=m;F=fopen(a[4],"wb");fwrite(wa,4,n,F);fclose(F);}
