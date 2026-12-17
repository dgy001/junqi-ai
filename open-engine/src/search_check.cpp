// Small exhaustive trees check PVS windows, TT bounds and the bounded tactical frontier.
#include "search.hpp"
#include <iostream>
#include <stdexcept>
using namespace junqi;

namespace {
int exhaustive(const Position& p,int d,int q,int h) {
    int result=p.result();
    if (result!=Ongoing) return result==Draw ? 0 : h-Mate;
    bool danger=p.flagAttackers(1-p.turn);
    bool last=p.ply==Cap-1;
    if (!d && !q && !last)
        return p.flagAttackers(p.turn) ? Mate-h-1 : evaluate(p);
    int best=(!d && !danger && !last) ? evaluate(p) : -Infinity;
    for (int f=0;f<Cells;++f) {
        Bits dst=p.destinations(f,p.turn);
        while (dst) {
            int t=pop(dst);
            Position child=p;
            auto contact=child.apply({uint8_t(f),uint8_t(t)});
            if (!d && !danger && !last && !contact.hit && !child.flagAttackers(p.turn)) continue;
            int v=-exhaustive(child,std::max(0,d-1),d?q:std::max(0,q-1),h+1);
            best=std::max(best,v);
        }
    }
    return best;
}
void check(const Position& p,int depth,int id) {
    Search engine;
    auto s=engine.choose(p,{depth,0});
    int expected=exhaustive(p,depth,QDepth,0);
    if (s.move.from>=Cells || !(p.destinations(s.move.from,p.turn)&bit(s.move.to)))
        throw std::runtime_error("illegal search move");
    Position child=p;
    child.apply(s.move);
    int played=-exhaustive(child,depth-1,QDepth,1);
    if (s.score!=expected || played!=expected) {
        std::cerr<<"fixture="<<id<<" depth="<<depth<<" engine="<<s.score
                 <<" played="<<played<<" expected="<<expected<<"\n";
        throw std::runtime_error("exhaustive score mismatch");
    }
    std::cout<<"fixture="<<id<<" depth="<<depth<<" score="<<s.score<<" nodes="<<s.nodes<<" pass\n";
}
}
int main() {
    Layout l{};
    l[1]={0,Flag}; l[58]={1,Flag};
    l[6]={0,Engineer}; l[16]={0,4}; l[46]={1,5}; l[53]={1,Mine};
    Position p(l);
    for (int i=0;i<6;++i) {
        check(p,2,i);
        Bits men=p.mobile[p.turn];
        std::vector<Action> moves;
        while (men) {
            int f=pop(men); Bits dst=p.destinations(f,p.turn);
            while (dst) moves.push_back({uint8_t(f),uint8_t(pop(dst))});
        }
        p.apply(moves[mix(i)%moves.size()]);
    }
    // The bomb can remove the adjacent flag attacker even though the bomb also dies.
    l[6]={1,4}; l[0]={0,Marshal};
    l[2]={0,Engineer}; l[5]={0,Bomb};
    Position defense(l);
    check(defense,1,6);
    check(defense,2,7);
    defense.ply=Cap-2;
    check(defense,1,8);
    defense.ply=Cap-1;
    check(defense,2,9);
    Search engine;
    for (int budget:{1,7,63,500}) {
        auto choice=engine.choose(p,{MaxDepth,uint64_t(budget)});
        if (choice.nodes>uint64_t(budget) || choice.move.from>=Cells
            || !(p.destinations(choice.move.from,p.turn)&bit(choice.move.to)))
            throw std::runtime_error("bad budget fallback");
    }
    std::cout<<"budget limits and fallback moves pass\n";
}
