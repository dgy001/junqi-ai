#pragma once
#include "../rules/board.hpp"
#include <cstdint>

namespace junqi {
using Key = uint64_t;
constexpr int Ongoing = -2, Draw = -1;
constexpr int NoSquare = 60;
struct Action {
    uint8_t from = NoSquare, to = NoSquare;
    bool operator==(const Action&) const = default;
    unsigned index() const { return from * Cells + to; }
};

inline Key mix(Key n) {
    n += 0x9e3779b97f4a7c15ULL;
    n = (n ^ (n >> 30)) * 0xbf58476d1ce4e5b9ULL;
    n = (n ^ (n >> 27)) * 0x94d049bb133111ebULL;
    return n ^ (n >> 31);
}

// Flags start in HQ and never move. The two flag files determine the PST.
struct Tables {
    Bits rays[Cells][4]{};
    Key piece[2][Kinds][Cells]{}, side = mix(2000), clock[Cap+1]{};
    int value[2][2][Kinds][Cells]{};
    Tables() {
        constexpr int material[Kinds] = {615,0,225,160,195,235,285,355,445,570,740,180};
        for (int p=0; p<Cells; ++p) {
            for (int d=0; d<4; ++d)
                for (int q:map.lines[p][d]) rays[p][d] |= bit(q);
            for (int c=0; c<2; ++c) for (int k=0; k<Kinds; ++k) {
                piece[c][k][p] = mix((c*Kinds+k)*Cells+p);
                for (int file=0; file<2; ++file) {
                    int target=(c?0:55)+(file?3:1);
                    int v=material[k];
                    if (k!=Flag && k!=Mine) {
                        int remaining=distance(p,target);
                        v += 6*(14-remaining) + (remaining<=3 ? 8*(4-remaining) : 0);
                        if (map.camps & bit(p)) v += 18;
                        if (map.hq & bit(p)) v = material[k]/5;
                    }
                    value[c][file][k][p] = c ? -v : v;
                }
            }
        }
        for (int i=0; i<=Cap; ++i) clock[i]=mix(3000+i);
    }
};
inline const Tables tables{};

struct NoFeatures {
    void orient(const int*) {}
    void update(int,int,int,int,bool) {}
};
template<class Features>
struct BoardPosition : Features {
    std::array<int8_t, Cells> rank{};
    Bits occupied[2]{}, mobile[2]{};
    int flag[2]{NoSquare,NoSquare}, targetFile[2]{};
    int turn=0, ply=0, winner=Draw, balance=0;
    unsigned revealed=0; // Historical marshal-death announcement, independent of open visibility.
    Key key=0, armyKey[2]{};
    explicit BoardPosition(const Layout& layout, Features features={}): Features(features) {
        rank.fill(-1);
        for (int p=0;p<Cells;++p) if (layout[p].rank==Flag) flag[layout[p].side]=p;
        for (int c=0;c<2;++c) targetFile[c]=(flag[1-c]%5==3);
        this->orient(targetFile);
        for (int p=0;p<Cells;++p) if (layout[p].side>=0) put(layout[p].side,layout[p].rank,p);
    }
    void put(int c,int k,int p,bool count=true) {
        this->update(c,k,p,1,count);
        putSquare(c,k,p);
    }
    void putSquare(int c,int k,int p) {
        rank[p]=k;
        occupied[c]|=bit(p);
        if (k!=Mine && k!=Flag && !(map.hq&bit(p))) mobile[c]|=bit(p);
        key^=tables.piece[c][k][p];
        armyKey[c]^=tables.piece[c][k][p];
        if constexpr (!requires { Features::omitClassicalBalance; }) balance+=tables.value[c][targetFile[c]][k][p];
    }
    void remove(int c,int p,bool count=true) {
        int k=rank[p];
        this->update(c,k,p,-1,count);
        removeSquare(c,k,p);
    }
    void removeSquare(int c,int k,int p) {
        rank[p]=-1;
        occupied[c]&=~bit(p);
        mobile[c]&=~bit(p);
        key^=tables.piece[c][k][p];
        armyKey[c]^=tables.piece[c][k][p];
        if constexpr (!requires { Features::omitClassicalBalance; }) balance-=tables.value[c][targetFile[c]][k][p];
    }
    Bits destinations(int p,int c) const {
        if (!(mobile[c]&bit(p))) return 0;
        Bits all=occupied[0]|occupied[1], out=map.road[p];
        if (rank[p]==Engineer && (map.rail&bit(p))) {
            Bits front=bit(p), seen=front;
            while (front) {
                Bits neighbors=map.track[pop(front)];
                out|=neighbors;
                front|=neighbors&~(all|seen);
                seen|=neighbors;
            }
        } else {
            for (int d=0;d<4;++d) {
                Bits ray=tables.rays[p][d], blocks=all&ray;
                if (blocks) {
                    int first=(d==0 || d==2) ? std::countr_zero(blocks) : 63-std::countl_zero(blocks);
                    ray &= ~tables.rays[first][d];
                }
                out|=ray;
            }
        }
        return out&~(occupied[c]|(map.camps&occupied[1-c]));
    }
    bool canMove() const {
        Bits men=mobile[turn];
        while (men) if (destinations(pop(men),turn)) return true;
        return false;
    }
    int result() const {
        if (winner>=0) return winner;
        if (!canMove()) return 1-turn;
        return ply>=Cap ? Draw : Ongoing;
    }
    // The flag HQ is off rail. Its only attackers are mobile road neighbors.
    Bits flagAttackers(int attackingSide) const {
        int sq=flag[1-attackingSide];
        return sq==NoSquare ? 0 : mobile[attackingSide]&map.road[sq];
    }
    PublicResult apply(Action m) {
        int c=turn, other=1-c, a=rank[m.from], d=rank[m.to];
        int outcome=d<0 ? 1 : battle(a,d);
        constexpr bool fused=requires(Features f){f.relocate(c,a,m.from,m.to);};
        if constexpr(fused) {
            if(outcome>0) {
                this->relocate(c,a,m.from,m.to);
                removeSquare(c,a,m.from);
            }else remove(c,m.from);
        }else remove(c,m.from,outcome<=0);
        if (d>=0 && outcome>=0) {
            remove(other,m.to);
            if (d==Flag) { flag[other]=NoSquare; winner=c; }
        }
        if (outcome>0) {
            if constexpr(fused) putSquare(c,a,m.to);
            else put(c,a,m.to,false);
        }
        if (a==Marshal && outcome<=0 && flag[c]!=NoSquare) revealed|=1u<<c;
        if (d==Marshal && outcome>=0 && flag[other]!=NoSquare) revealed|=1u<<other;
        turn=other;
        ++ply;
        key^=tables.side;
        return {outcome,d>=0};
    }
};

using Position=BoardPosition<NoFeatures>;

// Replace this callable to change evaluation. Position is full-information.
using Evaluator = int (*)(const Position&);
inline int evaluate(const Position& p) { return p.turn ? -p.balance : p.balance; }
}
