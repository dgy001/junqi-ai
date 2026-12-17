#pragma once
#include "../src/position.hpp"
namespace junqi {
inline constexpr int ContextSize=124; // disjoint slots: 16+12+16+13+8+25+6+5+7+16
// Frozen-board route: use empty squares, then take the enemy flag. No other
// pieces move. An occupied transit square or entry into a different HQ ends the route.
struct RouteGeometry {
    Bits roads[8]{},tracks[4]{};
    RouteGeometry(){
        constexpr int offsets[]{1,-1,5,-5,4,-4,6,-6};
        for(int f=0;f<Cells;++f)for(int d=0;d<8;++d){
            int t=f+offsets[d];
            if(t<0 || t>=Cells)continue;
            if(map.road[f]&bit(t))roads[d]|=bit(f);
            if(d<4 && (map.track[f]&bit(t)))tracks[d]|=bit(f);
        }
    }
};
inline const RouteGeometry routes{};
inline Bits roadFront(Bits f){
    const auto& r=routes.roads;
    return ((f&r[0])<<1)|((f&r[1])>>1)|((f&r[2])<<5)|((f&r[3])>>5)
          |((f&r[4])<<4)|((f&r[5])>>4)|((f&r[6])<<6)|((f&r[7])>>6);
}
template<int Shift> inline Bits routeShift(Bits f,int multiple=1){
    if constexpr(Shift>0)return f<<(Shift*multiple);
    else return f>>(-Shift*multiple);
}
// Parallel prefix fill of an entire straight rail. Final endpoints may be occupied.
template<int Shift> inline Bits railDirection(Bits front,Bits origins,Bits empty){
    Bits pass=routeShift<Shift>(origins)&empty;
    for(int span=1;span<=8;span*=2){
        front|=pass&routeShift<Shift>(front,span);
        if(span!=8)pass&=routeShift<Shift>(pass,span);
    }
    return routeShift<Shift>(front&origins);
}
inline Bits straightRails(Bits f,Bits empty){
    const auto& t=routes.tracks;
    return railDirection<1>(f,t[0],empty)|railDirection<-1>(f,t[1],empty)
          |railDirection<5>(f,t[2],empty)|railDirection<-5>(f,t[3],empty);
}
inline Bits routeFront(Bits front,Bits occupied,bool engineer){
    Bits road=roadFront(front),rail=straightRails(front,~occupied);
    if(engineer){
        Bits seen=front;
        for(Bits fresh=rail&~(occupied|seen);fresh;fresh=rail&~(occupied|seen)){
            seen|=fresh;rail|=straightRails(fresh,~occupied);
        }
    }
    return road|rail;
}
template<class State> int routeSlot(const State& p,int side){
    const int target=p.flag[1-side];
    if(target==NoSquare || !p.mobile[side])return 5;
    const Bits occupied=p.occupied[0]|p.occupied[1];
    const Bits adjacent=map.road[target];
    if(adjacent&p.mobile[side])return 0;
    const Bits exits=adjacent&~(occupied|map.hq);
    if(!exits)return 5;
    Bits men=p.mobile[side],engineers=0;
    while(men){int sq=pop(men);if(p.rank[sq]==Engineer)engineers|=bit(sq);}
    int best=5;
    for(bool eng:{false,true}){
        const Bits goals=eng?engineers:p.mobile[side];
        if(!goals)continue;
        Bits frontier=exits,seen=frontier|bit(target);
        for(int step=1;frontier && step<best;++step){
            Bits next=routeFront(frontier,occupied,eng);
            if(next&goals){best=step;break;}
            frontier=next&~(seen|occupied|map.hq);
            seen|=frontier;
        }
    }
    return best; // slots: one to five legal moves, or six-plus/no open route.
}
template<class State> int mobileOrigins(const State& p,int side){
    Bits men=p.mobile[side],available=~(p.occupied[side]|(p.occupied[1-side]&map.camps));
    return std::min(12,std::popcount(men&roadFront(available)));
}
inline int highest(const uint8_t* count){return count[10]?3:count[9]?2:int(count[8]!=0);}
template<bool UseRoute=true,class State> int contextValue(const State& p,int c){
    const int enemy=1-c,home=(c?55:0)+(p.targetFile[enemy]?3:1);
    const Bits moving=p.mobile[c],guard=map.road[home]&p.occupied[c];
    const auto mineAt=[&](int sq){return int(p.rank[sq]==Mine && (p.occupied[c]&bit(sq)));};
    const int mines=mineAt(home-1)+mineAt(home+1)+mineAt(home+(c?-5:5));
    const auto& w=p.net->context;const auto& own=p.counts[c];const auto& opp=p.counts[enemy];
    constexpr Bits half=(Bits(1)<<30)-1;
    constexpr Bits cross=(Bits(1)<<25)|(Bits(1)<<27)|(Bits(1)<<29)|(Bits(1)<<30)|(Bits(1)<<32)|(Bits(1)<<34);
    return w[4*own[Engineer]+opp[Mine]]+w[16+4*own[Bomb]+highest(opp)]+w[28+4*highest(own)+highest(opp)]
        +w[44+mobileOrigins(p,c)]+w[57+std::min(7,std::popcount(moving&map.rail))]
        +w[65+5*std::min(4,std::popcount(moving&map.camps))+std::min(4,std::popcount(p.mobile[enemy]&map.camps))]
        +(UseRoute?w[90+routeSlot(p,c)]:0)+w[96+std::min(4,std::popcount(moving&(c?half:~half)))]+w[101+std::popcount(moving&cross)]
        +w[108+4*std::popcount(guard)+mines];
}
}
