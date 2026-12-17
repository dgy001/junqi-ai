// Full-information Gen 4 adjudication. Root-only output has no game outcome.
#include "../upgrade/player.hpp"
#include "../fast/static_cache.hpp"
#include "../src/opening.hpp"
#include <atomic>
#include <exception>
#include <iostream>
#include <mutex>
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
struct Job{int id;std::string red,blue;int budget;};
Layout setup(const Job& j){
    Layout l{};
    for(int c:{0,1}){
        const auto& half=c?j.blue:j.red;require(half.size()==30,"expected six board rows");
        for(int i=0;i<30;++i)if(half[i]!='.')l[c?59-i:i]={c,half[i]-'A'};
    }
    validate(l);return l;
}
std::string match(const Job& j,const PlayingWeights& w,const std::string& kernel,bool rootOnly){
    PlayingState p(setup(j),PlayingFeatures(w));Visits past(p);
    auto engine=[&]()->PlayingSearch{
        #if defined(JUNQI_GEN6) || defined(JUNQI_GEN7_NETWORK)
        return make(kernel);
#else
        if(kernel!="s17")return make(kernel);
        auto search=std::make_shared<TrialSearch<PlayingState,LateReduction>>(cachedBatchEvaluation,SafeContacts);
        return [search](const PlayingState& state,Limits l,const Visits* v){return search->choose(state,l,v);};
#endif
    };
    PlayingSearch engines[]={engine(),engine()};
    Decision root;uint64_t totalNodes=0,totalDepth=0;double rootSeconds=0,seconds=0;
    std::ostringstream moves;
    do{
        auto start=Clock::now();
        auto d=engines[p.turn](p,{MaxDepth,uint64_t(j.budget),0},&past);
        double dt=std::chrono::duration<double>(Clock::now()-start).count();
        if(!p.ply){root=d;rootSeconds=dt;}
        seconds+=dt;totalNodes+=d.nodes;totalDepth+=d.depth;
        bool budgetReached=false;
#ifdef JUNQI_GEN8_POSITION
        // An unrestricted capture search can exhaust the node limit before depth one.
        budgetReached=d.nodes==uint64_t(j.budget);
#endif
        require((d.depth || budgetReached) && d.move.from<60 && d.move.to<60
                && (p.destinations(d.move.from,p.turn)&bit(d.move.to)),"invalid engine decision");
        if(rootOnly)break;
        auto event=p.apply(d.move);past.record(p,event.hit);moves<<' '<<d.move.index();
    }while(p.result()==Ongoing);
    std::ostringstream out;
    out<<j.id<<' '<<root.score<<' '<<root.depth<<' '<<root.nodes<<' '<<rootSeconds<<' '<<seconds<<' '<<totalDepth;
    if(!rootOnly)out<<'\t'<<j.id<<' '<<j.red<<' '<<j.blue<<' '<<j.budget<<' '<<p.result()<<' '<<p.ply<<' '<<totalNodes<<moves.str();
    return out.str();
}
int main(int argc,char** argv){
    try{
        require(argc==4,"weight kernel root|full");auto w=PlayingWeights::load(argv[1]);std::string op=argv[3];
        require(op=="root" || op=="full","invalid mode");
        std::vector<Job> jobs;Job j;
        while(std::cin>>j.id>>j.red>>j.blue>>j.budget){require(j.budget>0,"invalid search budget");jobs.push_back(j);}
        require(std::cin.eof(),"invalid input");
        std::atomic<size_t> index{};std::atomic<bool> failed{};std::exception_ptr error;std::mutex mutex;
        auto work=[&]{
            try{
                for(size_t i;(i=index++)<jobs.size() && !failed;){
                    auto row=match(jobs[i],*w,argv[2],op=="root");
                    std::lock_guard guard(mutex);std::cout<<row<<std::endl;
                }
            }catch(...){std::lock_guard guard(mutex);failed=true;error=std::current_exception();}
        };
        std::vector<std::thread> workers;
        #ifdef JUNQI_GEN7_NETWORK
        const size_t concurrency=8;
        #else
        const size_t concurrency=std::string(argv[2])=="s17"?8:4;
        #endif
        for(size_t i=0;i<std::min(concurrency,jobs.size());++i)workers.emplace_back(work);
        for(auto& t:workers)t.join();
        if(error)std::rethrow_exception(error);
    }catch(const std::exception& e){std::cerr<<e.what()<<std::endl;return 1;}
}
