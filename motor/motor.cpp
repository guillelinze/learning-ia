// Chat engine for the app: one process, talks over stdin/stdout, never opens a socket.
#include "llama.h"
#include "ggml-cpu.h"
#include "ggml-backend.h"
#include <cmath>
#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdio>
#include <cstring>
#include <deque>
#include <fstream>
#include <mutex>
#include <string>
#include <thread>
#include <sys/resource.h>
#include <unistd.h>
#include <vector>
using std::string;
static std::atomic<bool> parar{false},ver{true};
static std::mutex mx; static std::condition_variable cv; static std::deque<string> cola; static bool fin=false;
static string esc(const string&s){string o;for(char c:s){if(c=='\\')o+="\\\\";else if(c=='\n')o+="\\n";else if(c=='\r')continue;else o+=c;}return o;}
static string des(const string&s){string o;for(size_t i=0;i<s.size();i++){if(s[i]=='\\'&&i+1<s.size()){i++;o+=s[i]=='n'?'\n':s[i];}else o+=s[i];}return o;}
static void di(char k,const string&s){printf("%c %s\n",k,esc(s).c_str());fflush(stdout);}
static void leer(){char*b=nullptr;size_t n=0;ssize_t r;while((r=getline(&b,&n,stdin))>0){string s(b,r);while(!s.empty()&&(s.back()=='\n'||s.back()=='\r'))s.pop_back();if(s=="P"){parar=true;continue;}if(s.size()==3&&s[0]=='G'){ver=s[2]=='1';continue;}if(s.size()&&s[0]=='N')parar=true;{std::lock_guard<std::mutex>l(mx);cola.push_back(s);}cv.notify_one();}
 parar=true;{std::lock_guard<std::mutex>l(mx);fin=true;}cv.notify_one();}
// ---- what the model does inside, for the drawing: real activations of every layer, attention and next-word odds

static const int KN=64,WIN=8;
struct Dentro{int ff=0,base=0,capas=0;std::vector<std::vector<unsigned char>>a;std::vector<float>med;std::vector<int>act;float at[WIN][WIN]={{0}};int filas=0,nat=0;std::vector<float>buf;};
static Dentro D;
static const char*nombres[]={"ffn_gate_par-","ffn_swiglu-","ffn_geglu-","ffn_reglu-","ffn_gelu-","ffn_relu-"};
static int cual(const char*n,bool&ate){ate=false;if(!strncmp(n,"kq_soft_max-",12)){ate=true;return atoi(n+12);}for(auto*p:nombres){size_t l=strlen(p);if(!strncmp(n,p,l))return atoi(n+l);}return -1;}
static bool mira(ggml_tensor*t,bool pide,void*){if(!ver&&pide)return false;bool ate;int c=cual(t->name,ate);if(c<0||t->type!=GGML_TYPE_F32)return !pide;if(pide)return true;
 if(!ate){int n=t->ne[0],col=t->ne[1]-1;D.buf.resize(n);ggml_backend_tensor_get(t,D.buf.data(),(size_t)col*t->nb[1],n*4);if((int)D.a.size()<=c){D.a.resize(c+1);D.med.resize(c+1);D.act.resize(c+1);}
  D.ff=n;D.capas=std::max(D.capas,c+1);float mx=1e-9f;double su=0;for(float&v:D.buf){if(!std::isfinite(v))v=0;v=std::fabs(v);mx=std::max(mx,v);su+=v;}int k=0;for(float v:D.buf)k+=std::fabs(v)>.1f*mx;D.act[c]=k;D.med[c]=su/n;
  auto&o=D.a[c];o.assign(KN,0);for(int i=0;i<KN;i++){int a=(long)i*n/KN,b=std::max<long>(a+1,(long)(i+1)*n/KN);float m=0;for(int j=a;j<b&&j<n;j++)m=std::max(m,std::fabs(D.buf[j]));o[i]=(unsigned char)std::lround(std::pow(m/mx,.7f)*43);}
 }else{// average of all heads, last positions only
  int kv=t->ne[0],nt=t->ne[1],nh=t->ne[2];if(t->ne[3]!=1)return true;int f=std::min(nt,WIN);if(!D.nat){// first attention layer of this step: move the older rows up
    float q[WIN][WIN]={{0}};for(int r=0;r+f<WIN;r++)for(int k=0;k+f<WIN;k++)q[r][k]=D.at[r+f][k+f];memcpy(D.at,q,sizeof q);}
  D.nat++;std::vector<float>fila(kv);int fin=D.base+nt-1;for(int r=0;r<f;r++){int tt=nt-f+r,row=WIN-f+r;for(int h=0;h<nh;h++){ggml_backend_tensor_get(t,fila.data(),(size_t)h*t->nb[2]+(size_t)tt*t->nb[1],kv*4);for(int k=0;k<=row;k++){int cel=fin-(WIN-1)+k;if(cel>=0&&cel<kv)D.at[row][k]+=std::isfinite(fila[cel])?fila[cel]/nh:0;}}}}
 return true;}
static string js(const string&s){string o="\"";for(size_t i=0;i<s.size();){unsigned char c=s[i];int w=c<0x80?1:c>=0xF0?4:c>=0xE0?3:c>=0xC2?2:0;bool ok=w&&i+w<=s.size();for(int k=1;ok&&k<w;k++)ok=((unsigned char)s[i+k]&0xC0)==0x80;if(!ok){o+="\u00b7";i++;continue;}if(w==1){if(c=='"'||c=='\\'){o+='\\';o+=c;}else if(c=='\n')o+="\\n";else if(c<32)o+=' ';else o+=c;}else o+=s.substr(i,w);i+=w;}return o+"\"";}
// fast cores only: the slow ones hold the others back
static int hilos(){int c=(int)std::thread::hardware_concurrency();std::vector<long>f;for(int i=0;i<c;i++){std::ifstream a("/sys/devices/system/cpu/cpu"+std::to_string(i)+"/cpufreq/cpuinfo_max_freq");long v=0;if(a>>v)f.push_back(v);}
 if((int)f.size()==c&&c>0){long mn=*std::min_element(f.begin(),f.end());int k=0;for(long v:f)k+=v>mn;if(k>=2)return std::min(k,6);}return c>=8?4:std::max(1,c>4?4:c);}
static size_t entero(const string&s){size_t i=s.size(),k=0;while(i>0&&k<4){unsigned char c=s[--i];k++;if((c&0xC0)==0x80)continue;size_t w=c<0x80?1:c>=0xF0?4:c>=0xE0?3:2;return w<=k?s.size():i;}return s.size();}
int main(int c,char**a){
 if(c<2){di('X',"falta el modelo");return 1;}
 // the screen goes first; if the phone runs out of memory, this process is the one to go, not the app
 setpriority(PRIO_PROCESS,0,5);{std::ofstream o("/proc/self/oom_score_adj");o<<900;}
 // lean: use the file as it is, without a rearranged copy in memory. A bit slower, but the system can always take that memory back
 bool justo=c>4&&a[4][0]=='1';
 int nctx=c>2?atoi(a[2]):4096,nmax=c>3?atoi(a[3]):900;
 llama_log_set([](ggml_log_level l,const char*t,void*){if(l>=GGML_LOG_LEVEL_WARN)fputs(t,stderr);},nullptr);
 llama_backend_init();
 auto mp=llama_model_default_params();mp.n_gpu_layers=0;if(justo)mp.use_extra_bufts=false;static int ult=-1;mp.progress_callback=[](float p,void*){int v=(int)(p*100);if(v/5!=ult/5||ult<0){ult=v;printf("C %d\n",v);fflush(stdout);}return true;};
 auto*m=llama_model_load_from_file(a[1],mp);if(!m){di('X',"no se puede abrir el modelo");return 2;}
 const auto*vo=llama_model_get_vocab(m);
 auto cp=llama_context_default_params();cp.n_ctx=nctx;cp.n_batch=256;cp.n_ubatch=256;cp.n_threads=cp.n_threads_batch=hilos();cp.no_perf=true;cp.cb_eval=mira;cp.flash_attn_type=LLAMA_FLASH_ATTN_TYPE_DISABLED;
 auto*x=llama_init_from_model(m,cp);if(!x){di('X',"no hay memoria suficiente");return 3;}
 // the graph is computed in pieces so it can be watched: keep the threads alive between them
 {auto p=ggml_threadpool_params_default(cp.n_threads);auto*tp=ggml_threadpool_new(&p);if(tp)llama_attach_threadpool(x,tp,tp);}
 const char*tp=llama_model_chat_template(m,nullptr);string tpl=tp?tp:"chatml";bool piensa=tpl.find("<think>")!=string::npos;
 {std::vector<char>t(64);llama_chat_message q{"user","x"};if(llama_chat_apply_template(tpl.c_str(),&q,1,true,nullptr,0)<0)tpl="chatml";}
 auto*sm=llama_sampler_chain_init(llama_sampler_chain_default_params());
 llama_sampler_chain_add(sm,llama_sampler_init_top_k(40));llama_sampler_chain_add(sm,llama_sampler_init_penalties(llama_vocab_n_tokens(vo),128,1.08f,0,0.2f));llama_sampler_chain_add(sm,llama_sampler_init_top_k(20));llama_sampler_chain_add(sm,llama_sampler_init_top_p(.85f,1));llama_sampler_chain_add(sm,llama_sampler_init_temp(.6f));llama_sampler_chain_add(sm,llama_sampler_init_dist(LLAMA_DEFAULT_SEED));
 struct M{string r,t;};std::vector<M>h;string sis;int usados=0;bool limpio=true;
 auto fmt=[&](size_t from,bool ass){std::vector<llama_chat_message>v;for(size_t i=from;i<h.size();i++)v.push_back({h[i].r.c_str(),h[i].t.c_str()});int n=llama_chat_apply_template(tpl.c_str(),v.data(),v.size(),ass,nullptr,0);string o(std::max(n,0),0);if(n>0)llama_chat_apply_template(tpl.c_str(),v.data(),v.size(),ass,&o[0],n);return o;};
 auto tok=[&](const string&s,bool ini){int n=-llama_tokenize(vo,s.data(),s.size(),nullptr,0,ini,true);std::vector<llama_token>v(std::max(n,0));if(n>0)llama_tokenize(vo,s.data(),s.size(),v.data(),n,ini,true);return v;};
 string normas;std::vector<uint8_t>estado;int base=0;std::deque<string>ven;int NV=llama_vocab_n_tokens(vo);
 auto trozo=[&](llama_token t){char q[128];int k=llama_token_to_piece(vo,t,q,128,0,false);return k>0?string(q,k):string("\u25e6");};
 auto antes=[&](const llama_token*v,int n){D.base=usados;D.nat=0;for(int i=std::max(0,n-WIN);i<n;i++){ven.push_back(trozo(v[i]));if((int)ven.size()>WIN)ven.pop_front();}};
 // one line per step: neurons (one character each), attention, last words and candidates
 auto cuenta=[&](llama_token id,bool elige){if(!ver||D.a.empty())return;string o="{\"ff\":"+std::to_string(D.ff)+",\"a\":\"";for(auto&c:D.a)for(int i=0;i<KN;i++)o+=(char)(48+(c.empty()?0:c[i]));o+="\",\"n\":[";for(size_t i=0;i<D.act.size();i++)o+=(i?",":"")+std::to_string(D.act[i]);
  o+="],\"w\":[";for(size_t i=0;i<ven.size();i++)o+=(i?",":"")+js(ven[i]);o+="]";
  if(D.nat){int n=ven.size();o+=",\"at\":\"";for(int r=WIN-n;r<WIN;r++){float z=1e-9f;for(int k=WIN-n;k<=r;k++)z+=D.at[r][k];for(int k=WIN-n;k<WIN;k++)o+=(char)(48+(k<=r?(int)std::lround(D.at[r][k]/z*43):0));}o+="\"";}
  if(elige){const float*l=llama_get_logits_ith(x,-1);if(l){float mx=l[0];for(int i=1;i<NV;i++)mx=std::max(mx,l[i]);double z=0;std::vector<std::pair<float,int>>b;for(int i=0;i<NV;i++){float d=l[i]-mx;if(d>-16){z+=std::exp(d);if(d>-9)b.push_back({d,i});}}if(!std::isfinite(z)||z<=0)b.clear();int k=std::min<size_t>(12,b.size());std::partial_sort(b.begin(),b.begin()+k,b.end(),[](auto&p,auto&q){return p.first>q.first;});
    o+=",\"c\":[";for(int i=0;i<k;i++){char q[32];snprintf(q,32,",%.4f]",std::exp(b[i].first)/z);o+=string(i?",[":"[")+(llama_vocab_is_eog(vo,b[i].second)?"\"fin\"":js(trozo(b[i].second)))+q;}double pe=std::exp(l[id]-mx)/z;char q[32];snprintf(q,32,",%.4f]",std::isfinite(pe)?pe:0);o+="],\"e\":["+(llama_vocab_is_eog(vo,id)?string("\"fin\""):js(trozo(id)))+q;}}
  printf("V %s}\n",o.c_str());fflush(stdout);};
 auto mete=[&](std::vector<llama_token>&v,bool ens=true){for(size_t i=0;i<v.size();i+=256){int n=std::min<size_t>(256,v.size()-i);antes(v.data()+i,n);if(llama_decode(x,llama_batch_get_one(v.data()+i,n)))return false;usados+=n;if(ens)cuenta(0,false);if(parar)return true;}return true;};
 auto borra=[&]{llama_memory_clear(llama_get_memory(x),true);usados=0;limpio=true;llama_sampler_reset(sm);ven.clear();memset(D.at,0,sizeof D.at);};
 std::thread(leer).detach();
 {char d[200]={0};llama_model_desc(m,d,199);printf("P %d\n",(int)getpid());printf("I {\"L\":%d,\"D\":%d,\"N\":%llu,\"V\":%d,\"nombre\":%s}\n",llama_model_n_layer(m),llama_model_n_embd(m),(unsigned long long)llama_model_n_params(m),NV,js(d).c_str());printf("L %d hilos | %s\n",cp.n_threads,d);fflush(stdout);}
 for(;;){string s;{std::unique_lock<std::mutex>l(mx);cv.wait(l,[]{return fin||!cola.empty();});if(cola.empty())break;s=cola.front();cola.pop_front();}
  if(s.empty())continue;string t=s.size()>2?des(s.substr(2)):"";
  if(s[0]=='S'){sis=t;continue;}
  // a turn from before, to pick the conversation up again: "H u text" or "H a text"
  if(s[0]=='H'){if(t.size()>2&&limpio){if(h.empty()&&!sis.empty())h.push_back({"system",sis});h.push_back({t[0]=='u'?"user":"assistant",t.substr(2)});}continue;}
  if(s[0]=='N'){estado.clear();normas.clear();h.clear();borra();parar=false;printf("N\n");fflush(stdout);continue;}
  // decide: "D rules \x1e question \x1e options \x1e middle \x1e options". One pass per answer, no writing: the odds of each option come straight from the model.
  // The rules are read once; every later question starts from a saved copy of that state.
  if(s[0]=='D'){auto t0=std::chrono::steady_clock::now();std::vector<string>q;size_t i=0;for(;;){size_t j=t.find('\x1e',i);q.push_back(t.substr(i,j==string::npos?j:j-i));if(j==string::npos)break;i=j+1;}
   bool v0=ver;ver=false;bool ok=q.size()>=3;string o="{";
   if(ok&&(q[0]!=normas||estado.empty())){borra();auto v=tok(q[0],true);ok=(int)v.size()+300<nctx&&mete(v,false);if(ok){normas=q[0];estado.resize(llama_state_seq_get_size(x,0));ok=llama_state_seq_get_data(x,estado.data(),estado.size(),0)==estado.size();base=usados;}else normas.clear();}
   for(size_t k=1;ok&&k+1<q.size();k+=2){if(k==1){llama_memory_clear(llama_get_memory(x),true);ok=llama_state_seq_set_data(x,estado.data(),estado.size(),0)>0;usados=base;}
    if(!ok)break;auto v=tok(q[k],false);parar=false;ok=!v.empty()&&mete(v,false);if(!ok)break;const float*l=llama_get_logits_ith(x,-1);std::vector<int>id;for(char c:q[k+1]){auto w=tok(string(1,c),false);id.push_back(w.empty()?0:w[0]);}
    float mx=-1e30f;for(int d:id)if(std::isfinite(l[d]))mx=std::max(mx,l[d]);double z=0;std::vector<double>p;for(int d:id){double e=std::isfinite(l[d])?std::exp(l[d]-mx):0;p.push_back(e);z+=e;}
    int b=0;for(size_t e=0;e<p.size();e++)if(p[e]>p[b])b=e;o+=string(k>1?",":"")+"\""+(k==1?"a":"b")+"\":[";for(size_t e=0;e<p.size();e++){char r[24];snprintf(r,24,"%s%.4f",e?",":"",z>0?p[e]/z:0);o+=r;}o+="]";
    if(k+3<q.size()){auto w=tok(string(1,q[k+1][b]),false);ok=mete(w,false);}}
   ver=v0;parar=false;limpio=false;int us=usados;borra();if(!ok){estado.clear();normas.clear();printf("D {\"error\":1}\n");}else{char r[80];snprintf(r,80,",\"ms\":%.0f,\"n\":%d}",std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count()*1000,us-base);printf("D %s%s\n",o.c_str(),r);}fflush(stdout);continue;}
  // one-off text, outside the conversation: "R 60 \x1e prompt"
  // the same with a small r: it is written piece by piece, with its drawing
  if(s[0]=='R'||s[0]=='r'){bool vivo=s[0]=='r';size_t j=t.find('\x1e');int lim=std::min(400,std::max(1,atoi(t.c_str())));string b,todo;bool v0=ver;if(!vivo)ver=false;parar=false;int n=0;auto t0=std::chrono::steady_clock::now(),t1=t0;
   if(j!=string::npos){borra();auto v=tok(t.substr(j+1),true);if((int)v.size()+lim<nctx&&mete(v,vivo)&&!parar){t1=std::chrono::steady_clock::now();for(;n<lim&&!parar;n++){llama_token id=llama_sampler_sample(sm,x,-1);if(vivo)cuenta(id,true);if(llama_vocab_is_eog(vo,id))break;char q[256];int k=llama_token_to_piece(vo,id,q,256,0,true);if(k>0)b.append(q,k);if(vivo){size_t w=entero(b);if(w){di('t',b.substr(0,w));todo+=b.substr(0,w);b.erase(0,w);}antes(&id,1);}llama_batch bt=llama_batch_get_one(&id,1);if(llama_decode(x,bt))break;usados++;}}}
   double g=std::chrono::duration<double>(std::chrono::steady_clock::now()-t1).count();ver=v0;parar=false;limpio=false;borra();b.resize(entero(b));if(vivo){char r[64];snprintf(r,64,"%d %.2f",n,g>0?n/g:0);di('f',r);}else di('R',b);continue;}
  if(s[0]!='U')continue;
  parar=false;auto t0=std::chrono::steady_clock::now();
  if(h.empty()&&!sis.empty())h.push_back({"system",sis});h.push_back({"user",t});
  string pre;
  auto arma=[&](bool todo){string z;if(todo)z=fmt(0,true);else{string A,B=fmt(0,true);auto u=h.back();h.pop_back();A=fmt(0,false);h.push_back(u);z=B.compare(0,A.size(),A)==0?B.substr(A.size()):fmt(h.size()-1,true);}if(piensa)z+="<think>\n\n</think>\n\n";return z;};
  auto v=tok(arma(limpio),limpio);
  // conversation too long: forget the oldest turns and read the rest again
  if(usados+(int)v.size()+nmax>nctx){size_t ini=h.size()&&h[0].r=="system"?1:0;for(;;){borra();v=tok(arma(true),true);if((int)v.size()+nmax<=nctx||h.size()<=ini+1)break;h.erase(h.begin()+ini,h.begin()+std::min(h.size()-1,ini+2));}
   if((int)v.size()+64>nctx){h.pop_back();borra();di('X',"mensaje demasiado largo");printf("F 0 0\n");fflush(stdout);continue;}}
  if(!mete(v)){di('X',"fallo al leer el mensaje");h.pop_back();borra();printf("F 0 0\n");fflush(stdout);continue;}
  limpio=false;auto t1=std::chrono::steady_clock::now();string r,b;int n=0;bool en=false;llama_token id=0;bool eog=false;
  double seg=1;while(!parar&&n<nmax&&usados+4<nctx){id=llama_sampler_sample(sm,x,-1);{const float*l=llama_get_logits_ith(x,-1);float mx=l[id];for(int i=0;i<NV;i++)if(l[i]>mx)mx=l[i];double z=0;for(int i=0;i<NV;i++){float d=l[i]-mx;if(d>-14)z+=std::exp(d);}double pe=z>0?std::exp(l[id]-mx)/z:0;seg=std::min(seg,std::isfinite(pe)?pe:0);}cuenta(id,true);if(llama_vocab_is_eog(vo,id)){eog=true;break;}
   char q[256];int k=llama_token_to_piece(vo,id,q,256,0,true);if(k>0)b.append(q,k);n++;
   if(b.find("<think>")!=string::npos){en=true;}if(en){size_t e=b.find("</think>");if(e!=string::npos){b=b.substr(e+8);en=false;}}
   else{size_t w=entero(b);size_t lt=b.rfind('<');if(lt!=string::npos&&string("<think>").compare(0,b.size()-lt,b,lt,string::npos)==0)w=std::min(w,lt);if(w){string g=b.substr(0,w);b.erase(0,w);if(r.empty()){size_t z=g.find_first_not_of(" \n");g=z==string::npos?"":g.substr(z);}if(!g.empty()){r+=g;printf("W %.3f\n",seg);seg=1;di('T',g);}}}
   antes(&id,1);llama_batch bt=llama_batch_get_one(&id,1);if(llama_decode(x,bt))break;usados++;}
  if(!eog)id=llama_vocab_eot(vo)!=LLAMA_TOKEN_NULL?llama_vocab_eot(vo):llama_vocab_eos(vo);
  parar=false;{std::vector<llama_token>e{id};auto nl=tok("\n",false);e.insert(e.end(),nl.begin(),nl.end());mete(e,false);}
  h.push_back({"assistant",r});auto t2=std::chrono::steady_clock::now();
  double s1=std::chrono::duration<double>(t1-t0).count(),s2=std::chrono::duration<double>(t2-t1).count();printf("F %d %.2f %.2f %d\n",n,s2>0?n/s2:0,s1,usados);fflush(stdout);}
 _exit(0);}
