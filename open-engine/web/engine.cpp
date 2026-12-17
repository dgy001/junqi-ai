// Stateful line protocol. The original referee owns legal moves and the game result.
#include "../upgrade/player.hpp"
#include "../src/opening.hpp"
#include <iostream>
#include <sstream>
using namespace junqi;
#if defined(JUNQI_GEN8_POSITION)
#include "../gen8/pure/network.hpp"
using PlayingWeights=gen8p::Weights;
using PlayingState=gen8p::State;
using PlayingFeatures=gen8p::Features;
using PlayingSearch=gen8p::Player;
using gen8p::make;
#elif defined(JUNQI_GEN7_NETWORK)
#include "../gen7/network.hpp"
using PlayingWeights=gen7::Weights;
using PlayingState=gen7::State;
using PlayingFeatures=gen7::Features;
using PlayingSearch=gen7::Player;
using gen7::make;
#elif defined(JUNQI_GEN6)
#include "../gen6/playing.hpp"
using PlayingWeights=gen6::WideWeights;
using PlayingState=gen6::State;
using PlayingFeatures=gen6::Features;
using PlayingSearch=gen6::Player;
using gen6::make;
#else
using PlayingWeights=WeightsNN;
using PlayingState=NetPosition;
using PlayingFeatures=NetFeatures;
using PlayingSearch=ChooseMove;
inline auto make(const std::string& id,Progress cb={}){return makePlayer(id,std::move(cb));}
#endif
namespace {
void geometry(){
    std::cout<<"{\"edges\":[";
    bool comma=false;
    for(int s=0;s<60;++s){
        Bits dest=map.road[s];
        while(dest){int t=pop(dest);if(t<=s)continue;
            if(comma)std::cout<<',';
            std::cout<<'['<<s<<','<<t<<','<<bool(map.track[s]&bit(t))<<']';comma=true;}
    }
    std::cout<<"]}"<<std::endl;
}
int result(const Referee& r){return r.win>=0?r.win:!r.canMove()?1-r.turn:r.ply>=Cap?Draw:Ongoing;}
struct Game {
    PlayingState board;Referee judge;PlayingSearch ai;Visits history;int lastFrom=-1,lastTo=-1;
    bool streaming=false;
    Clock::time_point start;
    std::vector<Action> line;
    static void telemetry(const Decision& d,double seconds,const std::vector<Action>& pv){
        std::cout<<"{\"depth\":"<<d.depth<<",\"nodes\":"<<d.nodes<<",\"qnodes\":"<<d.qnodes
                 <<",\"score\":"<<d.score<<",\"nps\":"<<uint64_t(d.nodes/std::max(seconds,1e-9))
                 <<",\"ms\":"<<int(seconds*1000)<<",\"pv\":[";
        for(size_t i=0;i<pv.size();++i){if(i)std::cout<<',';std::cout<<pv[i].index();}
        std::cout<<"]}";
    }
    void progress(const Decision& d,const std::vector<Action>& pv){
        if(!streaming)return;
        Referee replay=judge;
        for(auto m:pv){
            require(result(replay)==Ongoing && (replay.views[replay.turn].destinations(m.from)&bit(m.to)),"invalid search variation");
            replay.advance({m.from,m.to});
        }
        line=pv;
        double elapsed=std::chrono::duration<double>(Clock::now()-start).count();
        std::cout<<"{\"update\":";telemetry(d,elapsed,line);std::cout<<'}'<<std::endl;
    }
    Game(const Layout& l,const PlayingWeights& w,const std::string& method):board(l,PlayingFeatures(w)),judge(l),ai(make(method,[this](const Decision& d,const std::vector<Action>& pv){progress(d,pv);} )),history(board){}
    void move(int from,int to){
        require(from>=0&&from<60&&to>=0&&to<60&&result(judge)==Ongoing,"invalid move");
        require(judge.views[judge.turn].destinations(from)&bit(to),"illegal destination");
        auto e=board.apply({uint8_t(from),uint8_t(to)});auto r=judge.advance({from,to});
        require(e.outcome==r.outcome && board.result()==result(judge),"referee mismatch");
        history.record(board,e.hit);lastFrom=from;lastTo=to;
    }
    void state(const Decision* d=nullptr,double seconds=0){
        std::cout<<"{\"turn\":"<<judge.turn<<",\"ply\":"<<judge.ply<<",\"result\":"<<result(judge)
            <<",\"last\":["<<lastFrom<<','<<lastTo<<"],\"board\":[";
        for(int s=0;s<60;++s){auto pc=judge.truth[s];if(s)std::cout<<',';
            std::cout<<(pc.side<0?0:(pc.side?-1:1)*(1+pc.rank));}
        std::cout<<"],\"legal\":[";bool comma=false;
        if(result(judge)==Ongoing)for(int s=0;s<60;++s){
            Bits targets=judge.views[judge.turn].destinations(s);
            while(targets){if(comma)std::cout<<',';std::cout<<s*60+pop(targets);comma=true;}
        }
        std::cout<<']';
        if(d){std::cout<<",\"analysis\":";telemetry(*d,seconds,line);}
        std::cout<<'}'<<std::endl;
    }
};
}
int main(int argc,char** argv){
    try{
        if(argc==2&&std::string(argv[1])=="geometry"){geometry();return 0;}
        require(argc==4 || argc==5,"weights plus two formations, optional method");auto w=PlayingWeights::load(argv[1]);Layout l{};
        for(int c:{0,1}){
            std::string a=argv[2+c];require(a.size()==30,"formation length");
            for(int i=0;i<30;++i)if(a[i]!='.')l[c?59-i:i]={c,a[i]-'A'};
        }
        validate(l);Game g(l,*w,argc==5?argv[4]:"gen3");g.state();std::string line;
        while(std::getline(std::cin,line)){
            try{
                std::istringstream in(line);std::string op;int f,t;
                in>>op;
                if(op=="move"&&in>>f>>t){g.move(f,t);g.state();}
                else if((op=="go" || op=="analyze")&&in>>t){
                    require((t==500||t==1500||t==3000)&&result(g.judge)==Ongoing,"invalid thinking time or game ended");
                    g.streaming=(op=="analyze");g.line.clear();g.start=Clock::now();auto d=g.ai(g.board,{MaxDepth,0,t},&g.history);
                    double sec=std::chrono::duration<double>(Clock::now()-g.start).count();
                    g.streaming=false;g.move(d.move.from,d.move.to);g.state(&d,sec);
                }else if(op=="state")g.state();
                else throw std::runtime_error("unknown action");
            }catch(std::exception const&){std::cout<<"{\"error\":\"着法无效，请重新选择。\"}"<<std::endl;}
        }
    }catch(std::exception const& e){std::cerr<<e.what()<<std::endl;return 1;}
}
