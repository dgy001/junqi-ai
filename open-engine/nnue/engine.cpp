#include "network.hpp"
#include "sample.hpp"
#include <iomanip>
using namespace junqi;
namespace {
struct Hand {
    Position pos;
    Search search;
    explicit Hand(const Layout& l,const WeightsNN*):pos(l) {}
};
struct Neural {
    NetPosition pos;
    NetSearch search{netEval};
    Neural(const Layout& l,const WeightsNN* w):pos(l,NetFeatures(*w)) {}
};
template<class Opponent>
void duel(const WeightsNN& a,const WeightsNN* b,int pairs,uint32_t seed,Limits limits) {
    require(pairs>0,"invalid number of pairs");
    std::mutex lock; std::atomic<int> next{};
    int wins=0,draws=0,losses=0;
    std::vector<std::thread> pool;
    std::cout<<"pairs="<<pairs<<" seed="<<seed<<" nodes="<<limits.nodes<<" milliseconds="<<limits.milliseconds<<std::endl;
    for (int t=0;t<4;++t) pool.emplace_back([&]{
        for (int i;(i=next++)<pairs;) for (int c:{0,1}) {
            Layout l=opening(seed+i);
            Neural player(l,&a); Opponent other(l,b);
            Visits visits(player.pos);
            std::ostringstream moves;
            uint64_t nodes[2]{}, depths[2]{};
            double seconds[2]{};
            while (player.pos.result()==Ongoing) {
                int turn=player.pos.turn;
                auto start=Clock::now();
                auto d=(turn==c)?player.search.choose(player.pos,limits,&visits):other.search.choose(other.pos,limits,&visits);
                seconds[turn]+=std::chrono::duration<double>(Clock::now()-start).count();
                nodes[turn]+=d.nodes; depths[turn]+=d.depth;
                auto m=d.move;
                require(m.from<60 && m.to<60 && (player.pos.destinations(m.from,turn)&bit(m.to)),"illegal search move");
                moves<<' '<<m.index();
                auto result=player.pos.apply(m);
                other.pos.apply(m); visits.record(player.pos,result.hit);
            }
            int r=player.pos.result();
            std::lock_guard guard(lock);
            wins+=r==c; draws+=r==Draw; losses+=r==1-c;
            std::cout<<"pair="<<i<<" seed="<<seed+i<<" candidate_side="<<c<<" result="<<r
                <<" plies="<<player.pos.ply<<" nodes_red="<<nodes[0]<<" nodes_blue="<<nodes[1]
                <<" sum_depth_red="<<depths[0]<<" sum_depth_blue="<<depths[1]
                <<" seconds_red="<<seconds[0]<<" seconds_blue="<<seconds[1]<<" moves="<<moves.str()<<std::endl;
        }
    });
    for (auto& t:pool) t.join();
    std::cout<<"wins="<<wins<<" losses="<<losses<<" draws="<<draws<<" win_rate="<<wins/(2.*pairs)<<std::endl;
}

// Independent forward traversal using the original referee's movement generator.
int referenceRoute(const Layout& truth,int side,int target){
    if(target==NoSquare)return 5;
    int best=5;
    auto sight=Sight(side,truth);
    Bits starts=sight.own;
    for(bool eng:{false,true}){
        Bits frontier=0,men=starts,seen=0;
        while(men){
            int sq=pop(men);int k=truth[sq].rank;
            if(k!=Mine && k!=Flag && !(map.hq&bit(sq)) && (k==Engineer)==eng)frontier|=bit(sq);
        }
        seen=frontier;
        for(int step=0;frontier && step<best;++step){
            Bits next=0;
            while(frontier){
                int sq=pop(frontier),old=sight.rank[sq];
                sight.rank[sq]=eng?Engineer:Marshal;
                next|=sight.destinations(sq);
                sight.rank[sq]=old;
            }
            if(next&bit(target)){best=step;break;}
            frontier=next&~(sight.own|sight.enemy|map.hq|seen);
            seen|=frontier;
        }
    }
    return best;
}
// Independent scalar reconstruction of all Gen 4 context slots from the 60 referee squares.
int refContext(const Layout& truth,const NetPosition& p,int c) {
    int cnt[2][Kinds]{},active=0,rail=0,camps[2]{},advanced=0,crossings=0,guard=0,mines=0;
    int home=(c?55:0)+(p.targetFile[1-c]?3:1);
    Sight view(c,truth);
    for (int sq=0;sq<60;++sq) {
        auto pc=truth[sq];if (pc.side<0)continue;
        ++cnt[pc.side][pc.rank];
        if (pc.side==c && distance(sq,home)==1) {++guard;mines+=pc.rank==Mine;}
        if (pc.rank==Mine || pc.rank==Flag || sq==1 || sq==3 || sq==56 || sq==58)continue;
        camps[pc.side]+=bool(map.camps&bit(sq));
        if (pc.side!=c)continue;
        active+=bool(view.destinations(sq));rail+=bool(map.rail&bit(sq));advanced+=(c?sq<30:sq>=30);
        crossings+=sq==25 || sq==27 || sq==29 || sq==30 || sq==32 || sq==34;
    }
    auto top=[&](int s){return cnt[s][10]?3:cnt[s][9]?2:int(cnt[s][8]>0);};
    int ids[]={4*cnt[c][Engineer]+cnt[1-c][Mine],4*cnt[c][Bomb]+top(1-c),4*top(c)+top(1-c),std::min(12,active),
               std::min(7,rail),5*std::min(4,camps[c])+std::min(4,camps[1-c]),
               referenceRoute(truth,c,p.flag[1-c]),std::min(4,advanced),crossings,4*guard+mines};
    constexpr int sizes[]={16,12,16,13,8,25,6,5,7,16};int value=0,offset=0;
    for (int j=0;j<10;++j){require(ids[j]>=0&&ids[j]<sizes[j],"invalid reference context slot");
        value+=p.net->context[offset+ids[j]];offset+=sizes[j];}
    return value;
}
// Rebuild independently from the referee's 60 squares, using wide scalar arithmetic.
int check(const NetPosition& p,const Layout& truth) {
    int heads[2]{},wide[2]{};
    for (int v=0;v<2;++v) {
        int sum[Width],counts[2][Kinds]{};
        for (int i=0;i<Width;++i) sum[i]=p.net->bias[i];
        auto add=[&](int id) {wide[v]+=p.net->linear[id];for (int i=0;i<Width;++i) sum[i]+=p.net->rows[id][i];};
        for (int sq=0;sq<60;++sq) {
            auto piece=truth[sq]; if (piece.side<0) continue;
            ++counts[piece.side][piece.rank];
            int s=v?59-sq:sq;
            if (p.targetFile[v]!=v) s=s/5*5+4-s%5;
            add(60*((piece.side^v)*12+piece.rank)+s);
        }
        for (int c=0;c<2;++c) {
            int id=1440+25*(c^v);
            for (int k=0;k<Kinds;++k) {
                require(counts[c][k]==p.counts[c][k],"stock count mismatch");
                for (int n=0;n<counts[c][k];++n) add(id+n);
                id+=stock[k];
            }
        }
        require(wide[v]==p.linearSum[v],"linear accumulator mismatch");
        for (int i=0;i<Width;++i) require(sum[i]==p.acc[v][i],"incremental accumulator mismatch");
        for (int j=0;j<Hidden;++j) {
            int dot=p.net->hb[j];
            for (int i=0;i<Width;++i) dot+=std::clamp(sum[i],0,127)*p.net->hidden[j][i];
            heads[v]+=std::clamp((dot+32)/64,0,127)*p.net->head[j];
        }
    }
    if (p.net->hasContext) for (int c:{0,1}) {
        int v=refContext(truth,p,c);require(v==contextValue(p,c),"context feature mismatch");wide[c]+=v;
    }
    int ref=std::clamp((heads[p.turn]-heads[1-p.turn]+p.net->tempo+16*(wide[p.turn]-wide[1-p.turn]))/128,-16000,16000);
    require(ref==netEval(p),"NEON output mismatch");
    return ref;
}
void parity(const WeightsNN& w,int games,uint32_t seed) {
    require(games>0,"positive game count required");
    uint64_t states=0;
    for (int i=0;i<games;++i) {
        Layout l=opening(seed+i); Referee r(l); NetPosition p(l,NetFeatures(w));
        std::mt19937_64 rng(mix(seed+i));
        while (true) {
            check(p,r.truth); ++states;
            int result=r.win>=0?r.win:!r.canMove()?1-r.turn:r.ply>=Cap?Draw:Ongoing;
            require(p.result()==result,"terminal mismatch");
            if (result!=Ongoing) break;
            Action m=explore(p,rng);
            require(r.views[r.turn].destinations(m.from)&bit(m.to),"referee rejected move");
            p.apply(m); r.advance({m.from,m.to});
        }
    }
    std::cout<<"games="<<games<<" states="<<states<<" plies="<<(states-games)<<" accumulator_differences=0 eval_differences=0\n";
}
void bench(const WeightsNN& w,int samples,uint32_t seed) {
    require(samples>0,"positive benchmark size required");
    double elapsed=0; uint64_t visited=0,qn=0;
    for (int i=-1;i<samples;++i) {
        Neural n(opening(seed+std::max(0,i)),&w);
        auto start=Clock::now(); auto d=n.search.choose(n.pos,{MaxDepth,12000});
        double sec=std::chrono::duration<double>(Clock::now()-start).count();
        if (i<0) continue;
        elapsed+=sec; visited+=d.nodes; qn+=d.qnodes;
    }
    std::cout<<"single_thread samples="<<samples<<" nodes="<<visited<<" qnodes="<<qn
             <<" seconds="<<elapsed<<" nodes_per_second="<<uint64_t(visited/elapsed)<<" mean_ms="<<elapsed*1000/samples<<"\n";
}
void readRecords(const WeightsNN& w,bool geometry=false) {
    Sample r;
    while (std::cin.read(reinterpret_cast<char*>(r.data()),r.size())) {
        Layout l{}; int inventory[2][Kinds]{};
        for (int sq=0;sq<60;++sq) {
            int b=5*sq/8;
            int code=((r[b] | (r[b+1]<<8))>>(5*sq%8))&31;
            require(code<=24,"invalid packed piece");
            if (code) {
                int c=(code-1)/12,k=(code-1)%12;
                require(++inventory[c][k]<=stock[k],"invalid packed inventory");
                if (k==Flag) require(allowedSetup(Flag,sq,c),"invalid packed flag location");
                l[sq]={c,k};
            }
        }
        require(inventory[0][Flag] && inventory[1][Flag],"missing flag");
        NetPosition p(l,NetFeatures(w)); p.turn=r[38];
        require(p.turn<2,"invalid turn");
        if(geometry){
            uint8_t fields[4];
            for(int c:{0,1}){fields[2*c]=mobileOrigins(p,c);fields[2*c+1]=routeSlot(p,c);}
            std::cout.write(reinterpret_cast<const char*>(fields),sizeof(fields));
        }else std::cout<<netEval(p)<<"\n";
    }
    require(std::cin.eof() && std::cin.gcount()==0,"truncated sample");
}
void move(const WeightsNN& w,int nodes) {
    Layout l{};
    for (auto& pc:l) {int x;require(bool(std::cin>>x)&&x>=-12&&x<=12,"invalid square");if(x) pc={x<0,std::abs(x)-1};}
    validate(l); Neural n(l,&w); Visits visits(n.pos); int f,t;
    while(std::cin>>f) {
        require(bool(std::cin>>t)&&f>=0&&f<60&&t>=0&&t<60&&n.pos.result()==Ongoing
                &&(n.pos.destinations(f,n.pos.turn)&bit(t)),"invalid history");
        auto event=n.pos.apply({uint8_t(f),uint8_t(t)}); visits.record(n.pos,event.hit);
    }
    require(std::cin.eof()&&nodes>0,"invalid move input");
    if(n.pos.result()!=Ongoing) {std::cout<<"result="<<n.pos.result()<<"\n";return;}
    auto d=n.search.choose(n.pos,{MaxDepth,uint64_t(nodes)},&visits);
    std::cout<<"from="<<int(d.move.from)<<" to="<<int(d.move.to)<<" depth="<<d.depth<<" score="<<d.score<<" nodes="<<d.nodes<<"\n";
}
}
int main(int argc,char** argv) {
    try {
        require(argc>=3,"usage: junqi-nnue command weights ...");
        std::string cmd=argv[1]; auto w=WeightsNN::load(argv[2]);
        if(cmd=="data" && (argc==7 || argc==8)) generateSamples(argv[3],std::stoi(argv[4]),std::stoi(argv[5]),std::stoul(argv[6]),
            [&](const Layout& l){return NetPosition(l,NetFeatures(*w));},[]{return NetSearch(netEval);},argc==8?std::stoi(argv[7]):0);
        else if(cmd=="parity" && argc==5) parity(*w,std::stoi(argv[3]),std::stoul(argv[4]));
        else if(cmd=="bench" && argc==5) bench(*w,std::stoi(argv[3]),std::stoul(argv[4]));
        else if(cmd=="routes" && argc==3) readRecords(*w,true);
        else if(cmd=="records" && argc==3) readRecords(*w);
        else if(cmd=="move" && argc<=4) move(*w,argc==4?std::stoi(argv[3]):12000);
        else if(cmd=="arena" && argc==8) {
            std::string mode=argv[4]; int amount=std::stoi(argv[5]), pairs=std::stoi(argv[6]); auto seed=std::stoul(argv[7]);
            require(amount>0 && (mode=="nodes"||mode=="ms"),"invalid arena limits");
            Limits limits{MaxDepth,mode=="nodes"?uint64_t(amount):0,mode=="ms"?amount:0};
            if(std::string(argv[3])=="gen0") duel<Hand>(*w,nullptr,pairs,seed,limits);
            else {auto other=WeightsNN::load(argv[3]);duel<Neural>(*w,other.get(),pairs,seed,limits);}
        } else throw std::runtime_error("invalid arguments for "+cmd);
    } catch(const std::exception& e) {std::cerr<<"ERROR "<<e.what()<<"\n";return 1;}
}
