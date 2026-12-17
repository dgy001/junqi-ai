#pragma once
#include "../nnue/network.hpp"
namespace junqi {
// The batch programs bind one immutable network per process. Verify the full
// piece arrangement on a hit, so Zobrist collisions cannot change a label.
inline int cachedBatchEvaluation(const NetPosition& p){
    struct Entry {
        Key key=0;
        Bits red=0;
        const WeightsNN* weights=nullptr;
        std::array<int8_t,Cells> ranks{};
        uint8_t turn=0,files=0;
        int16_t score=0;
    };
    thread_local std::array<Entry,8192> cache{};
    auto& e=cache[p.key&(cache.size()-1)];
    auto files=uint8_t(p.targetFile[0]+2*p.targetFile[1]);
    if(e.key==p.key && e.weights==p.net && e.red==p.occupied[0] && e.turn==p.turn && e.files==files && e.ranks==p.rank)
        return e.score;
    int score=netEval(p);
    e={p.key,p.occupied[0],p.net,p.rank,uint8_t(p.turn),files,int16_t(score)};
    return score;
}
}
