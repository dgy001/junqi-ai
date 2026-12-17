#pragma once
#include "position.hpp"
#include <chrono>
#include <stdexcept>
#include <unordered_map>

namespace junqi {
constexpr int Mate=30000, Infinity=32000, MaxDepth=32, QDepth=3;
using Clock=std::chrono::steady_clock;
struct Visits {
    std::unordered_map<Key,int> positions, armies[2];
    explicit Visits(const auto& p) {
        ++positions[p.key];
        for (int c=0;c<2;++c) ++armies[c][p.armyKey[c]];
    }
    void record(const auto& p,bool hit) {
        if (hit) {
            positions.clear();
            armies[0].clear();
            armies[1].clear();
        }
        ++positions[p.key];
        ++armies[1-p.turn][p.armyKey[1-p.turn]];
    }
    int repeatCost(const auto& child) const {
        auto pos=positions.find(child.key);
        int exact=pos==positions.end() ? 0 : pos->second;
        int mover=1-child.turn;
        auto army=armies[mover].find(child.armyKey[mover]);
        int own=army==armies[mover].end() ? 0 : army->second;
        return std::min(200,20*exact+12*own);
    }
};
struct Limits {
    int depth=MaxDepth;
    uint64_t nodes=12000;
    int milliseconds=0;
    bool lmr=false;
};
struct Decision {
    Action move;
    int depth=0, score=0;
    uint64_t nodes=0, qnodes=0, reductions=0;
};

template<class State>
class BoardSearch {
    enum Bound : uint8_t { Exact, Lower, Upper };
    struct Entry {
        Key key=0;
        Action move;
        int16_t value=0;
        uint8_t depth=0;
        Bound bound=Exact;
    };
    struct Candidate { Action move; int order; };
    struct Moves {
        // At most 25 pieces, each with at most 59 destinations.
        Candidate data[25*(Cells-1)];
        int size=0;
        Action take(int i) {
            int best=i;
            for (int j=i+1;j<size;++j) if (data[j].order>data[best].order) best=j;
            std::swap(data[i],data[best]);
            return data[i].move;
        }
    };
    std::vector<Entry> tt;
    std::vector<Moves> lists;
    Action killers[MaxDepth+QDepth+2][2]{};
    int history[2][Cells*Cells]{};
    int (*eval)(const State&);
    Limits limits;
    Clock::time_point deadline;
    const Visits* past=nullptr;
    Decision stats;
    Action iterationBest;
    bool stopped=false;
    static int pack(int s,int h) { return s>Mate-128 ? s+h : s<128-Mate ? s-h : s; }
    static int unpack(int s,int h) { return pack(s,-h); }
    bool enter(bool quiet) {
        if (limits.nodes && stats.nodes>=limits.nodes) stopped=true;
        if (limits.milliseconds && (stats.nodes%32==0) && Clock::now()>=deadline) stopped=true;
        if (stopped) return false;
        ++stats.nodes;
        stats.qnodes+=quiet;
        return true;
    }
    int terminal(const State& p,int h) const {
        if (p.winner>=0) return h-Mate;
        if (p.ply>=Cap) return p.canMove() ? 0 : h-Mate;
        return Infinity;
    }
    int priority(const State& p,Action m,Action ttMove,int h) const {
        if (m==ttMove) return 1000000;
        int a=p.rank[m.from], d=p.rank[m.to];
        if (d==Flag) return 900000;
        if (d>=0) {
            int out=battle(a,d);
            int sign=p.turn ? -1 : 1;
            int own=sign*tables.value[p.turn][p.targetFile[p.turn]][a][m.from];
            int enemy=-sign*tables.value[1-p.turn][p.targetFile[1-p.turn]][d][m.to];
            int gain=(out>=0 ? enemy : 0)-(out<=0 ? own : 0);
            return (gain>=0 ? 50000 : -50000)+gain;
        }
        if (m==killers[h][0]) return 40000;
        if (m==killers[h][1]) return 35000;
        int advance=distance(m.from,p.flag[1-p.turn])-distance(m.to,p.flag[1-p.turn]);
        return history[p.turn][m.index()]+advance*3;
    }
    // In tactical-only mode keep every contact plus quiet moves that attack the flag.
    // Under direct threat, try every reply. A surviving attacker wins on its next move.
    bool generate(const State& p,int h,Action best,bool tacticalOnly) {
        Moves& list=lists[h];
        list.size=0;
        Bits men=p.mobile[p.turn], targets=p.occupied[1-p.turn]|(map.road[p.flag[1-p.turn]]&~map.hq);
        bool any=false;
        while (men) {
            int from=pop(men);
            Bits dst=p.destinations(from,p.turn);
            any|=(dst!=0);
            if (tacticalOnly) dst&=targets;
            while (dst) {
                Action m{uint8_t(from),uint8_t(pop(dst))};
                list.data[list.size++]={m,priority(p,m,best,h)};
            }
        }
        return any;
    }
    int quiet(const State& p,int left,int alpha,int beta,int h) {
        if (!enter(true)) return 0;
        int end=terminal(p,h);
        if (end!=Infinity) return end;
        if (p.flagAttackers(p.turn)) return Mate-h-1;
        // One legal move remains before the platform cap. No move can retain a
        // material advantage as a win here unless it actually immobilizes the opponent.
        if (p.ply==Cap-1) {
            Bits men=p.mobile[p.turn];
            bool any=false;
            while (men) {
                int f=pop(men);
                Bits dst=p.destinations(f,p.turn);
                any|=(dst!=0);
                while (dst) {
                    State child=p;
                    child.apply({uint8_t(f),uint8_t(pop(dst))});
                    if (!child.canMove()) return Mate-h-1;
                }
            }
            return any ? 0 : h-Mate;
        }
        if (!left) return p.canMove() ? eval(p) : h-Mate;
        bool danger=p.flagAttackers(1-p.turn)!=0;
        int stand=danger ? -Infinity : eval(p);
        if (!danger && stand>=beta) return p.canMove() ? stand : h-Mate;
        if (!generate(p,h,{},!danger)) return h-Mate;
        int best=stand;
        alpha=std::max(alpha,best);
        Moves& moves=lists[h];
        for (int i=0;i<moves.size;++i) {
            Action m=moves.take(i);
#ifdef JUNQI_QFILTER_TRIAL
            if constexpr (requires { p.skipTactic(m,stand,alpha); })
                if (!danger && p.skipTactic(m,stand,alpha)) continue;
#endif
            State child=p;
            child.apply(m);
            int score=-quiet(child,left-1,-beta,-alpha,h+1);
            if (stopped) return 0;
            best=std::max(best,score);
            alpha=std::max(alpha,score);
            if (alpha>=beta) break;
        }
        return best;
    }
    int negamax(const State& p,int d,int alpha,int beta,int h) {
        if (!d) return quiet(p,QDepth,alpha,beta,h);
        if (!enter(false)) return 0;
        int end=terminal(p,h);
        if (end!=Infinity) return end;
        Bits attack=p.flagAttackers(p.turn);
        if (attack) {
            if (!h) iterationBest={uint8_t(pop(attack)),uint8_t(p.flag[1-p.turn])};
            return Mate-h-1;
        }
        Key key=p.key^tables.clock[p.ply];
        Entry& slot=tt[key&(tt.size()-1)];
        Action preferred;
        const int originalAlpha=alpha;
        if (slot.depth && slot.key==key) {
            preferred=slot.move;
            int v=unpack(slot.value,h);
            if (h && slot.depth>=d && (slot.bound==Exact || (slot.bound==Lower && v>=beta)
                    || (slot.bound==Upper && v<=alpha))) return v;
        }
        if (!h && rootBest.from!=NoSquare) preferred=rootBest;
        if (!generate(p,h,preferred,false)) return h-Mate;
#ifdef JUNQI_LMR_TRIAL
        bool narrow=beta-alpha==1;
#endif
        Moves& moves=lists[h];
        Action best;
        int value=-Infinity;
        for (int i=0;i<moves.size;++i) {
            Action m=moves.take(i);
            bool contact=p.rank[m.to]>=0;
            State child=p;
            child.apply(m);
            // Root preference among recurrent lines. Never adjudicate a repetition.
            int cost=(!h && past && !contact) ? past->repeatCost(child) : 0;
            int lo=alpha+cost, hi=beta+cost, s;
            if (!i) s=-negamax(child,d-1,-hi,-lo,h+1);
            else {
#ifdef JUNQI_LMR_TRIAL
                // Only reduce late quiet non-PV moves, away from flag danger and sparse endings.
                bool reduce=limits.lmr && narrow && d>=4 && i>=6 && !contact
                    && std::popcount(p.mobile[0])>=8 && std::popcount(p.mobile[1])>=8
                    && !p.flagAttackers(1-p.turn) && !child.flagAttackers(p.turn)
                    && !(map.hq&bit(m.to)) && !(map.camps&(bit(m.to)|bit(m.from)))
                    && !(m==killers[h][0] || m==killers[h][1]);
                stats.reductions+=reduce;
                s=-negamax(child,d-1-int(reduce),-lo-1,-lo,h+1);
                if (reduce && s>lo && !stopped) s=-negamax(child,d-1,-lo-1,-lo,h+1);
#else
                s=-negamax(child,d-1,-lo-1,-lo,h+1);
#endif
                if (s>lo && s<hi && !stopped) s=-negamax(child,d-1,-hi,-lo,h+1);
            }
            if (stopped) return 0;
            s-=cost;
            if (s>value) { value=s; best=m; }
            alpha=std::max(alpha,s);
            if (alpha>=beta) {
                if (!contact) {
                    if (!(m==killers[h][0])) {
                        killers[h][1]=killers[h][0];
                        killers[h][0]=m;
                    }
                    int& weight=history[p.turn][m.index()];
                    weight+=d*d-weight*d*d/16384;
                }
                break;
            }
        }
        if (!h) iterationBest=best;
        // Root values may include game-history preferences. Children never use them.
        if (!h) rootBest=best;
        else if (slot.key!=key || slot.depth<=d)
            slot={key,best,int16_t(pack(value,h)),uint8_t(d),
                  value<=originalAlpha ? Upper : value>=beta ? Lower : Exact};
        return value;
    }
    Action rootBest;
public:
    explicit BoardSearch(int (*e)(const State&)=evaluate):tt(1<<16),lists(MaxDepth+QDepth+2),eval(e){}
    Decision choose(const State& p,Limits requested,const Visits* visited=nullptr) {
#ifdef JUNQI_LMR_TRIAL
        if (limits.lmr!=requested.lmr) std::fill(tt.begin(),tt.end(),Entry{});
#else
        if (requested.lmr) throw std::invalid_argument("LMR is available in the trial build");
#endif
        limits=requested;
        stats={};
        stopped=false;
        past=visited;
        deadline=Clock::now()+std::chrono::milliseconds(limits.milliseconds);
        if (p.result()!=Ongoing) return stats;
        Bits men=p.mobile[p.turn];
        while (men) {
            int f=pop(men);
            Bits dst=p.destinations(f,p.turn);
            if (dst) { stats.move={uint8_t(f),uint8_t(pop(dst))}; break; }
        }
        rootBest={};
        for (int d=1;d<=std::min(limits.depth,MaxDepth);++d) {
            int val=negamax(p,d,-Infinity,Infinity,0);
            if (stopped) break;
            stats.score=val;
            stats.move=iterationBest;
            stats.depth=d;
            if (val>=Mate-d || val<=d-Mate) break;
        }
        return stats;
    }
};
using Search=BoardSearch<Position>;
}
