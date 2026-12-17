#pragma once
#include "position.hpp"
#include <random>
#include <stdexcept>
#include <string>
namespace junqi {
inline void require(bool ok,const std::string& message) {
    if (!ok) throw std::runtime_error(message);
}
inline void validate(const Layout& l) {
    std::array<std::array<int,Kinds>,2> counts{};
    for (int p=0;p<Cells;++p) {
        Piece v=l[p];
        if (v.side<0) continue;
        require(v.side<2 && v.rank>=0 && v.rank<Kinds && allowedSetup(v.rank,p,v.side),"invalid setup square");
        ++counts[v.side][v.rank];
    }
    require(counts[0]==stock && counts[1]==stock,"incorrect setup inventory");
}
inline Layout opening(uint64_t seed) {
    Layout l{};
    for (int c=0;c<2;++c) {
        std::mt19937_64 rng(mix(seed*2+c));
        std::vector<int> cells;
        for (int p=c*30;p<(c+1)*30;++p) if (!(map.camps&bit(p))) cells.push_back(p);
        std::shuffle(cells.begin(),cells.end(),rng);
        for (int k:{Flag,Mine,Bomb,Engineer,3,4,5,6,7,8,9,Marshal})
            for (int j=0;j<stock[k];++j) {
                auto it=std::find_if(cells.begin(),cells.end(),[&](int p){return allowedSetup(k,p,c);});
                require(it!=cells.end(),"cannot place piece");
                l[*it]={c,k};
                cells.erase(it);
            }
    }
    validate(l);
    return l;
}
}
