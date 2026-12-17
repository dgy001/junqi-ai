#include "static_cache.hpp"
#include "../upgrade/search.hpp"
#include "../src/opening.hpp"
#include <iostream>
using namespace junqi;
int main(int argc,char** argv){
    require(argc==2,"weights required");auto w=WeightsNN::load(argv[1]);uint64_t count=0,nodes=0;double seconds[2]{};
    for(int i=0;i<6;++i){
        NetPosition p(opening(4488200+i),NetFeatures(*w));Visits visits(p);
        TrialSearch<NetPosition,LateReduction> raw(netEval,SafeContacts),cached(cachedBatchEvaluation,SafeContacts);
        for(int j=0;j<96 && p.result()==Ongoing;++j){
            Decision d[2];for(int k=0;k<2;++k){
                int b=(i+j+k)%2;auto start=Clock::now();d[b]=(b?cached:raw).choose(p,{MaxDepth,5000},&visits);
                seconds[b]+=std::chrono::duration<double>(Clock::now()-start).count();
            }
            require(d[0].nodes==d[1].nodes && d[0].qnodes==d[1].qnodes && d[0].score==d[1].score &&
                    d[0].move==d[1].move && d[0].depth==d[1].depth,"fixed-budget search differs");
            ++count;nodes+=d[0].nodes;auto e=p.apply(d[0].move);visits.record(p,e.hit);
        }
    }
    std::cout<<"positions="<<count<<" nodes_per_arm="<<nodes<<" raw_seconds="<<seconds[0]<<" cached_seconds="<<seconds[1]
             <<" speedup="<<seconds[0]/seconds[1]<<" differences=0"<<std::endl;
}
