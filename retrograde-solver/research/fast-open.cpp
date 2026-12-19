// Fully visible, finite-horizon reachability search. Only terminal wins score true.
// Move ordering changes cost, never removes a legal opponent reply. Cache hits
// compare all 60 squares as well as the side to move, not merely a hash.
#define JUNQI_NO_MAIN
#include "retrograde.cpp"
#include <cstring>
#include <csignal>
#include <cstdio>
#include <unordered_map>
#include <limits>
#include <zlib.h>
static volatile sig_atomic_t stopped=0;
struct Interrupted {};
struct OpenPosition { array<int8_t,60> cells{}; U occupied=0,side[2]={0,0},hash=0; int turn=0; };
struct OpenMove { uint16_t code; int score; };
struct OpenUndo { int8_t from,to; U hash,occupied,side[2]; };
struct OpenEntry { U hash=0; array<int8_t,60> cells{}; int16_t failed=-1,won=32767; uint16_t move=65535; uint8_t turn=0,valid=0; };
struct ProofNode { OpenPosition position; int depth; vector<pair<uint16_t,int>> edges; };
struct OpenSearch {
 Board geometry; OpenPosition initial; U random[60][25],turnHash; vector<OpenEntry> cache;
 U nodes=0,hits=0,expanded=0; int target=0,horizon=0,completed=-1,maximum=1023; double budget=numeric_limits<double>::infinity();
 chrono::steady_clock::time_point started=chrono::steady_clock::now(),lastStatus=started,lastSave=started;double priorSeconds=0;
 string statusFile,checkpoint; bool result=false,checkpointError=false; U checkpointNodes=0; vector<ProofNode> proof; unordered_map<string,int> proofIndex;
 OpenSearch(string boardFile,string input,int pow):geometry(boardFile),cache(U(1)<<pow) {
  U seed=20261031;auto rnd=[&](){seed+=0x9e3779b97f4a7c15ULL;U z=seed;z=(z^(z>>30))*0xbf58476d1ce4e5b9ULL;z=(z^(z>>27))*0x94d049bb133111ebULL;return z^(z>>31);};
  for(auto &row:random)for(auto &v:row)v=rnd();turnHash=rnd();
  ifstream in(input);in>>initial.turn;if(initial.turn<0||initial.turn>1)throw runtime_error("invalid turn");
  for(int p=0;p<60;p++){int v;in>>v;if(!in||v< -12||v>12)throw runtime_error("invalid board input");initial.cells[p]=v;if(v){initial.occupied|=1ULL<<p;initial.side[v<0]|=1ULL<<p;initial.hash^=random[p][v+12];}}
  if(initial.turn)initial.hash^=turnHash;
 }
 double runSeconds()const{return chrono::duration<double>(chrono::steady_clock::now()-started).count();}
 double seconds()const{return priorSeconds+runSeconds();}
 int terminal(const OpenPosition&s)const {bool flags[2]={false,false};for(auto v:s.cells){if(v==1)flags[0]=true;if(v==-1)flags[1]=true;}return !flags[0]?1:!flags[1]?0:-1;}
 bool hasMove(const OpenPosition&s)const {U pieces=s.side[s.turn];while(pieces){int from=__builtin_ctzll(pieces);pieces&=pieces-1;int kind=abs(s.cells[from])-1;if(kind==0||kind==11||(geometry.hq&(1ULL<<from)))continue;if(geometry.reach(from,kind,s.occupied)&~s.side[s.turn]&~(geometry.camps&s.side[1-s.turn]))return true;}return false;}
 U rulesKey()const {U h=0x7f9d3ba010230001ULL;auto add=[&](U x){h=(h^x)*0x100000001b3ULL;};add(geometry.camps);add(geometry.hq);for(auto v:geometry.road)add(v);for(auto v:geometry.rail)add(v);add(sizeof(OpenEntry));return h;}
 int generate(const OpenPosition&s,array<OpenMove,512>&moves,uint16_t preferred=65535)const {
  int count=0;U pieces=s.side[s.turn];
  while(pieces){int from=__builtin_ctzll(pieces);pieces&=pieces-1;int kind=abs(s.cells[from])-1;
   if(kind==0||kind==11||(geometry.hq&(1ULL<<from)))continue;
   U destinations=geometry.reach(from,kind,s.occupied)&~s.side[s.turn]&~(geometry.camps&s.side[1-s.turn]);
   while(destinations){int to=__builtin_ctzll(destinations);destinations&=destinations-1;
    int victim=abs(s.cells[to])-1,score=0;uint16_t code=from*60+to;
    if(victim>=0){if(victim==0)score=1000000;else {auto h=combat(kind,victim);score=h.d?1000+victim*40: -2000;if(h.a)score-=kind*35;}}
    else {int forward=(s.turn==0?from/5-to/5:to/5-from/5);score=forward*2;if(geometry.camps&(1ULL<<to))score+=3;if(geometry.hq&(1ULL<<to))score-=200;}
    if(code==preferred)score+=2000000;
    if(count>=512)throw runtime_error("move buffer overflow");moves[count++]={code,score};
   }
  }
  sort(moves.begin(),moves.begin()+count,[](auto&a,auto&b){return a.score!=b.score?a.score>b.score:a.code<b.code;});return count;
 }
 OpenUndo apply(OpenPosition&s,uint16_t m)const {
  int from=m/60,to=m%60;OpenUndo undo{s.cells[from],s.cells[to],s.hash,s.occupied,{s.side[0],s.side[1]}};
  int a=abs(undo.from)-1,d=abs(undo.to)-1;bool dead=false;
  if(undo.to){Hit h=d==0?Hit{a==10,true}:combat(a,d);dead=h.a;if(h.d){s.hash^=random[to][undo.to+12];s.side[undo.to<0]&=~(1ULL<<to);s.occupied&=~(1ULL<<to);s.cells[to]=0;}}
  s.hash^=random[from][undo.from+12];s.side[s.turn]&=~(1ULL<<from);s.occupied&=~(1ULL<<from);s.cells[from]=0;
  if(!dead){s.cells[to]=undo.from;s.side[s.turn]|=1ULL<<to;s.occupied|=1ULL<<to;s.hash^=random[to][undo.from+12];}
  s.turn^=1;s.hash^=turnHash;return undo;
 }
 void undo(OpenPosition&s,uint16_t m,const OpenUndo&u)const {s.cells[m/60]=u.from;s.cells[m%60]=u.to;s.hash=u.hash;s.occupied=u.occupied;s.side[0]=u.side[0];s.side[1]=u.side[1];s.turn^=1;}
 OpenEntry* lookup(const OpenPosition&s){auto&e=cache[s.hash&(cache.size()-1)];return e.valid&&e.hash==s.hash&&e.turn==s.turn&&e.cells==s.cells?&e:nullptr;}
 void store(const OpenPosition&s,int depth,bool win,uint16_t move){auto&e=cache[s.hash&(cache.size()-1)];
  if(!e.valid||e.hash!=s.hash||e.turn!=s.turn||e.cells!=s.cells){e={};e.valid=1;e.hash=s.hash;e.cells=s.cells;e.turn=s.turn;}
  if(win){e.won=min<int>(e.won,depth);e.move=move;}else e.failed=max<int>(e.failed,depth);
 }
 void status(string phase){
  ostringstream out;out<<"{\"algorithm\":\"native-exact-and-or\",\"status\":\""<<phase<<"\",\"target\":"<<target<<",\"nodes\":"<<nodes<<",\"expanded\":"<<expanded<<",\"cacheHits\":"<<hits<<",\"cacheEntries\":"<<cache.size()<<",\"horizon\":"<<horizon<<",\"completedHorizon\":"<<completed<<",\"seconds\":"<<seconds()<<",\"proven\":"<<(result?"true":"false")<<"}";
  string report=out.str();report.pop_back();report+=",\"checkpointNodes\":"+to_string(checkpointNodes)+",\"checkpointError\":"+(checkpointError?"true":"false")+"}";
  cout<<report<<endl;if(!statusFile.empty()){ofstream f(statusFile+".tmp");f<<report<<'\n';f.close();if(!f||rename((statusFile+".tmp").c_str(),statusFile.c_str())){remove((statusFile+".tmp").c_str());cerr<<"status write failed; search continues in memory"<<endl;}}
 }
 void save(){if(checkpoint.empty())return;string tmp=checkpoint+".tmp";gzFile f=gzopen(tmp.c_str(),"wb1");if(!f)throw runtime_error("checkpoint open failed");
  auto write=[&](const void*p,size_t n){auto b=(const char*)p;while(n){unsigned k=min<size_t>(n,1<<20);if(gzwrite(f,b,k)!=(int)k)throw runtime_error("checkpoint write failed");b+=k;n-=k;}};
  try{write("JQOPEN03",8);U rules=rulesKey();write(&rules,sizeof(rules));write(initial.cells.data(),60);write(&initial.turn,sizeof(initial.turn));write(&target,sizeof(target));write(&completed,sizeof(completed));
   U size=cache.size();double elapsed=seconds();write(&size,sizeof(size));write(&nodes,sizeof(nodes));write(&expanded,sizeof(expanded));write(&hits,sizeof(hits));write(&elapsed,sizeof(elapsed));write(cache.data(),cache.size()*sizeof(OpenEntry));
  }catch(...){gzclose(f);remove(tmp.c_str());throw;}
  if(gzclose(f)!=Z_OK){remove(tmp.c_str());throw runtime_error("checkpoint close failed");}if(rename(tmp.c_str(),checkpoint.c_str()))throw runtime_error("checkpoint rename failed");checkpointNodes=nodes;checkpointError=false;
 }
 void safeSave(){try{save();}catch(exception&e){checkpointError=true;remove((checkpoint+".tmp").c_str());cerr<<e.what()<<"; search continues in memory"<<endl;}}
 void restore(){if(checkpoint.empty())return;ifstream exists(checkpoint,ios::binary);if(!exists)return;exists.close();gzFile f=gzopen(checkpoint.c_str(),"rb");if(!f)throw runtime_error("checkpoint open failed");
  auto read=[&](void*p,size_t n){auto b=(char*)p;while(n){unsigned k=min<size_t>(n,1<<20);if(gzread(f,b,k)!=(int)k)throw runtime_error("truncated checkpoint");b+=k;n-=k;}};
  try{char magic[8];read(magic,8);bool old=!memcmp(magic,"JQOPEN02",8);if(!old&&memcmp(magic,"JQOPEN03",8))throw runtime_error("checkpoint version mismatch");U rules;read(&rules,sizeof(rules));if(rules!=rulesKey())throw runtime_error("checkpoint rules/geometry mismatch");
   array<int8_t,60>b;int turn,goal,done;U size;read(b.data(),60);read(&turn,sizeof(turn));read(&goal,sizeof(goal));read(&done,sizeof(done));read(&size,sizeof(size));
   if(b!=initial.cells||turn!=initial.turn||goal!=target||size!=cache.size()||done< -1||done>1023)throw runtime_error("checkpoint does not match position/target/cache");
   if(!old){read(&nodes,sizeof(nodes));read(&expanded,sizeof(expanded));read(&hits,sizeof(hits));read(&priorSeconds,sizeof(priorSeconds));}
   read(cache.data(),cache.size()*sizeof(OpenEntry));completed=done;checkpointNodes=nodes;
  }catch(...){gzclose(f);throw;}if(gzclose(f)!=Z_OK)throw runtime_error("checkpoint checksum failed");
 }
 void tick(){nodes++;if((nodes&16383)!=0)return;auto now=chrono::steady_clock::now();if(stopped||runSeconds()>=budget)throw Interrupted{};
  if(chrono::duration<double>(now-lastStatus).count()>=5){status("searching");lastStatus=now;}
  if(chrono::duration<double>(now-lastSave).count()>=30){safeSave();lastSave=chrono::steady_clock::now();}
 }
 bool win(OpenPosition&s,int depth){
  tick();auto memo=lookup(s);uint16_t preferred=memo?memo->move:65535;
  if(memo){if(memo->won<=depth){hits++;return true;}if(memo->failed>=depth){hits++;return false;}}
  int end=terminal(s);if(end>=0)return end==target;
  if(!depth){bool value=!hasMove(s)&&1-s.turn==target;store(s,depth,value,65535);return value;}
  array<OpenMove,512> moves;int n=generate(s,moves,preferred);if(!n)return 1-s.turn==target;
  expanded++;
  bool ours=s.turn==target;
  for(int i=0;i<n;i++){auto m=moves[i].code;auto u=apply(s,m);bool value;
   try{value=win(s,depth-1);}catch(...){undo(s,m,u);throw;}undo(s,m,u);
   if(value==ours){store(s,depth,value,m);return value;}
  }
  store(s,depth,!ours,moves[0].code);return !ours;
 }
 int certify(OpenPosition&s,int depth){
  string key((char*)s.cells.data(),60);key.push_back(s.turn);key.push_back(depth&255);key.push_back(depth>>8);
  auto it=proofIndex.find(key);if(it!=proofIndex.end())return it->second;
  int id=proof.size();proof.push_back({s,depth,{}});proofIndex[key]=id;
  array<OpenMove,512> moves;auto e=lookup(s);int n=generate(s,moves,e?e->move:65535);int end=terminal(s);
  if(end>=0||!n){if((end>=0?end:1-s.turn)!=target)throw runtime_error("nonwinning certificate leaf");return id;}
  if(depth<=0)throw runtime_error("unfinished certificate leaf");bool ours=s.turn==target;
  for(int i=0;i<n;i++){auto m=moves[i].code;auto u=apply(s,m);bool good=win(s,depth-1);int child=-1;
   if(good)child=certify(s,depth-1);undo(s,m,u);
   if(!good){if(!ours)throw runtime_error("uncovered opponent reply");continue;}
   proof[id].edges.push_back({m,child});if(ours)break;
  }
  if(proof[id].edges.empty())throw runtime_error("missing winning move");return id;
 }
 void writeProof(string file){if(file.empty())return;budget=numeric_limits<double>::infinity();stopped=0;OpenPosition p=initial;int root=certify(p,horizon);ofstream out(file);
  out<<"{\"format\":\"junqi-native-open-proof\",\"version\":1,\"target\":"<<target<<",\"root\":"<<root<<",\"nodes\":[";
  for(size_t i=0;i<proof.size();i++){if(i)out<<',';auto&n=proof[i];out<<"{\"id\":"<<i<<",\"turn\":"<<n.position.turn<<",\"depth\":"<<n.depth<<",\"board\":[";for(int j=0;j<60;j++){if(j)out<<',';out<<int(n.position.cells[j]);}out<<"],\"edges\":[";
   for(size_t j=0;j<n.edges.size();j++){if(j)out<<',';auto[m,to]=n.edges[j];out<<"{\"from\":"<<m/60<<",\"to\":"<<m%60<<",\"child\":"<<to<<'}';}out<<"]}";
  }out<<"]}\n";if(!out)throw runtime_error("proof write failed");
 }
 void dumpMoves(){auto p=initial;array<OpenMove,512> ms;int n=terminal(p)<0?generate(p,ms):0;cout<<'[';for(int i=0;i<n;i++){if(i)cout<<',';auto u=apply(p,ms[i].code);cout<<"{\"from\":"<<ms[i].code/60<<",\"to\":"<<ms[i].code%60<<",\"turn\":"<<p.turn<<",\"board\":[";for(int k=0;k<60;k++){if(k)cout<<',';cout<<int(p.cells[k]);}cout<<"]}";undo(p,ms[i].code,u);}cout<<"]\n";}
};
int main(int argc,char**argv){try{
 if(argc<3){cerr<<"fast-open board.dat position.txt [--seconds N --max-depth N --target 0|1 --proof file --status file --checkpoint file --moves]\n";return 2;}
 auto arg=[&](string name,string fallback){for(int i=3;i+1<argc;i++)if(argv[i]==name)return string(argv[i+1]);return fallback;};
 auto has=[&](string name){for(int i=3;i<argc;i++)if(argv[i]==name)return true;return false;};
 int power=stoi(arg("--cache-pow","20"));if(power<8||power>24)throw runtime_error("cache power must be 8..24");OpenSearch s(argv[1],argv[2],power);
 s.target=stoi(arg("--target","0"));s.maximum=stoi(arg("--max-depth","1023"));s.budget=stod(arg("--seconds","inf"));s.statusFile=arg("--status","");s.checkpoint=arg("--checkpoint","");
 if(s.target<0||s.target>1||s.maximum<0||s.maximum>1023||s.budget<=0)throw runtime_error("invalid options");if(has("--moves")){s.dumpMoves();return 0;}
 signal(SIGINT,[](int){stopped=1;});signal(SIGTERM,[](int){stopped=1;});s.restore();
 try {for(s.horizon=s.completed+1;s.horizon<=s.maximum;s.horizon++){auto p=s.initial;if(s.win(p,s.horizon)){s.result=true;break;}s.completed=s.horizon;s.status("searching");}}
 catch(Interrupted&){s.safeSave();s.status("unfinished");return 3;}
 s.safeSave();if(s.result){s.status("proven-native-pending-verification");s.writeProof(arg("--proof",""));return 0;}s.status("bounded-no-win");return 3;
}catch(exception&e){cerr<<e.what()<<endl;return 1;}}
