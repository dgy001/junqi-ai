#include "opening.hpp"
#include "search.hpp"
#include <atomic>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <mutex>
#include <random>
#include <sstream>
#include <thread>

using namespace junqi;
namespace {
int oracleResult(const Referee& r) {
    if (r.win>=0) return r.win;
    if (!r.canMove()) return 1-r.turn;
    return r.ply>=Cap ? Draw : Ongoing;
}
void verify(const Position& p,const Referee& r,unsigned reveals) {
    require(p.turn==r.turn && p.ply==r.ply && p.winner==r.win && p.revealed==reveals,"metadata");
    require(p.result()==oracleResult(r),"terminal");
    Key armies[2]{};
    int sum=0;
    Key key=p.turn?tables.side:0;
    for (int i=0;i<Cells;++i) {
        auto v=r.truth[i];
        require(p.rank[i]==v.rank,"truth rank");
        if (v.side>=0) {
            sum+=tables.value[v.side][p.targetFile[v.side]][v.rank][i];
            key^=tables.piece[v.side][v.rank][i];
            armies[v.side]^=tables.piece[v.side][v.rank][i];
        }
        for (int c=0;c<2;++c) {
            require(bool(p.occupied[c]&bit(i))==(v.side==c),"truth side");
            require(p.destinations(i,c)==r.views[c].destinations(i),"legal destinations");
            if (v.rank==Flag && v.side==c) {
                require(p.flag[c]==i,"flag square");
                Bits attackers=0, men=r.views[1-c].own;
                while (men) {
                    int f=pop(men);
                    if (r.views[1-c].destinations(f)&bit(i)) attackers|=bit(f);
                }
                require(p.flagAttackers(1-c)==attackers,"flag threat");
                if (reveals&(1u<<c)) require(r.views[1-c].possible[i]==1<<Flag,"flag announcement");
            }
        }
    }
    require(key==p.key && sum==p.balance && armies[0]==p.armyKey[0] && armies[1]==p.armyKey[1],"incremental hash or evaluation");
}
// These are midgame snapshots. Supply the exact public candidate at each occupied
// enemy square so the setup-only Sight constructor can observe the next move.
Referee midgameOracle(const Layout& l) {
    Referee r(l);
    for (int i=0;i<Cells;++i) if (l[i].side>=0)
        r.views[1-l[i].side].possible[i]=1<<l[i].rank;
    return r;
}
void fixtures() {
    Layout l{};
    l[1]={0,Flag}; l[58]={1,Flag}; l[53]={0,Bomb}; l[59]={1,3};
    Position p(l); auto r=midgameOracle(l);
    p.ply=r.ply=Cap-1;
    auto a=p.apply({53,58}); auto b=r.advance({53,58});
    require(a.outcome==b.outcome && p.result()==0,"bomb takes flag on last ply");
    verify(p,r,0);
    l[53]={0,4}; l[54]={1,3}; l[59]={}; l[56]={1,Engineer};
    Position stuck(l); auto rs=midgameOracle(l);
    require(rs.views[1].destinations(54)!=0,"opponent must still have a mobile defender");
    stuck.ply=rs.ply=Cap-1;
    stuck.apply({53,54}); rs.advance({53,54});
    verify(stuck,rs,0);
    require(stuck.result()==0,"immobility before cap");
    l[50]={1,3};
    Position cap(l); auto rc=midgameOracle(l); cap.ply=rc.ply=Cap-1;
    cap.apply({53,54}); rc.advance({53,54}); verify(cap,rc,0);
    require(cap.result()==Draw,"unresolved cap");
    Search search;
    Position tact(l);
    require(search.choose(tact,{1,0}).move==Action{53,58},"search missed flag");
    require(search.choose(cap,{1,0}).move.from==NoSquare,"search continued after cap");
    std::cout<<"fixtures=bomb_flag_at_cap,immobile_at_cap,unresolved_at_cap,search_flag,search_terminal pass\n";
}
void parity(int games,uint64_t seed) {
    fixtures();
    int plies=0,flag=0,immobile=0,cap=0,marshal=0,curves=0,bombs=0,mines=0;
    for (int i=0;i<games;++i) {
        Layout l=opening(seed+i);
        Referee r(l); Position p(l);
        std::mt19937_64 rng(mix(seed+i));
        unsigned reveals=0;
        try {
            while (true) {
                verify(p,r,reveals);
                if (oracleResult(r)!=Ongoing) break;
                std::vector<Action> moves;
                auto& view=r.views[r.turn]; Bits men=view.own;
                while (men) {
                    int f=pop(men); Bits dest=view.destinations(f);
                    while (dest) moves.push_back({uint8_t(f),uint8_t(pop(dest))});
                }
                std::uniform_int_distribution<size_t> pick(0,moves.size()-1);
                Action m=moves[pick(rng)];
                auto att=r.truth[m.from],def=r.truth[m.to];
                auto b=r.advance({m.from,m.to}); auto a=p.apply(m);
                require(a.hit==b.hit && a.outcome==b.outcome,"contact outcome");
                if (att.rank==Engineer && m.from%5!=m.to%5 && m.from/5!=m.to/5
                    && !(map.road[m.from]&bit(m.to))) ++curves;
                bombs+=b.hit && (att.rank==Bomb || def.rank==Bomb);
                mines+=att.rank==Engineer && def.rank==Mine;
                for (auto lost:{b.outcome<=0?att:Piece{},b.outcome>=0?def:Piece{}}) {
                    if (lost.rank==Marshal) { reveals|=1u<<lost.side; ++marshal; }
                }
            }
        } catch (const std::exception& e) {
            throw std::runtime_error("seed="+std::to_string(seed+i)+" ply="+std::to_string(r.ply)+" "+e.what());
        }
        plies+=r.ply;
        flag+=r.win>=0; immobile+=r.win<0&&!r.canMove(); cap+=oracleResult(r)==Draw;
        std::cout<<"game="<<i<<" seed="<<seed+i<<" plies="<<p.ply<<" result="<<p.result()<<"\n";
    }
    std::cout<<"games="<<games<<" plies="<<plies<<" differences=0 flag="<<flag<<" immobile="<<immobile
             <<" cap="<<cap<<" marshal_losses="<<marshal<<" engineer_curves="<<curves
             <<" bomb_contacts="<<bombs<<" engineer_mines="<<mines<<"\n";
}
struct Record {
    int result,plies,deepSide;
    uint64_t nodes[2]{},reductions[2]{};
    double elapsed[2]{};
    std::string moves;
};
Record game(const Layout& l,int deep,Limits strong,Limits base) {
    Position p(l);
    Search engines[2];
    Visits past(p);
    Record rec{}; rec.deepSide=deep;
    std::ostringstream moves;
    while (p.result()==Ongoing) {
        int c=p.turn;
        auto start=Clock::now();
        auto choice=engines[c].choose(p,c==deep?strong:base,&past);
        rec.elapsed[c]+=std::chrono::duration<double>(Clock::now()-start).count();
        rec.nodes[c]+=choice.nodes;
        rec.reductions[c]+=choice.reductions;
        Action m=choice.move;
        require(m.from<Cells && m.to<Cells && (p.destinations(m.from,c)&bit(m.to)),"search returned illegal move");
        moves<<' '<<m.index();
        auto event=p.apply(m);
        past.record(p,event.hit);
    }
    rec.result=p.result(); rec.plies=p.ply; rec.moves=moves.str();
    return rec;
}
void arena(std::string mode,int pairs,int a,int b,int workers,uint64_t seed) {
    require(workers>=1 && workers<=6 && pairs>0 && a>0 && b>0,"invalid arena limits");
    Limits strong,base;
    if (mode=="depth") {
        require(std::max(a,b)<=MaxDepth,"depth out of range");
        strong={a,0}; base={b,0};
    } else if (mode=="nodes") { strong.nodes=a; base.nodes=b; }
    else if (mode=="lmr") {
#ifndef JUNQI_LMR_TRIAL
        throw std::runtime_error("build the equal-time LMR experiment with make build/junqi-lmr");
#endif
        require(a==b,"LMR comparison needs equal move time");
        strong={MaxDepth,0,a,true}; base={MaxDepth,0,b,false};
    } else throw std::runtime_error("unknown arena mode");
    std::cout<<"mode="<<mode<<" candidate="<<a<<" baseline="<<b<<" pairs="<<pairs
             <<" seed="<<seed<<" workers="<<workers<<" qdepth="<<QDepth<<"\n"<<std::flush;
    std::atomic<int> next{0};
    std::vector<std::thread> pool;
    std::mutex lock;
    int wins=0,losses=0,draws=0,totalPlies=0;
    uint64_t reductions=0;
    for (int t=0;t<workers;++t) pool.emplace_back([&]{
        for (int i;(i=next++)<pairs;) {
            Layout l=opening(seed+i);
            for (int deep:{0,1}) {
                Record g=game(l,deep,strong,base);
                std::lock_guard guard(lock);
                wins+=g.result==deep; losses+=g.result==1-deep; draws+=g.result==Draw;
                totalPlies+=g.plies; reductions+=g.reductions[deep];
                std::cout<<"pair="<<i<<" seed="<<seed+i<<" candidate_side="<<deep<<" result="<<g.result
                         <<" plies="<<g.plies<<" nodes_red="<<g.nodes[0]<<" nodes_blue="<<g.nodes[1]
                         <<" seconds_red="<<g.elapsed[0]<<" seconds_blue="<<g.elapsed[1]
                         <<" reductions="<<g.reductions[deep]<<" moves="<<g.moves<<"\n"<<std::flush;
            }
        }
    });
    for (auto& t:pool) t.join();
    std::cout<<"wins="<<wins<<" losses="<<losses<<" draws="<<draws<<" win_rate="<<wins/(2.*pairs)
             <<" cap_rate="<<draws/(2.*pairs)<<" plies="<<totalPlies<<" reductions="<<reductions<<"\n";
}
// Replay the entire arena transcript on the unmodified referee, including the cap.
void audit(const char* filename,int pairs,uint64_t seed) {
    std::ifstream in(filename);
    require(bool(in) && pairs>0,"missing log or invalid pair count");
    std::vector<std::array<bool,2>> seen(pairs);
    int wins=0,losses=0,draws=0,flags=0,stuck=0,plies=0;
    std::string line;
    while (std::getline(in,line)) {
        if (!line.starts_with("pair=")) continue;
        auto field=[&](const std::string& key) {
            size_t at=line.find(key+"=");
            require(at!=std::string::npos,"missing log field "+key);
            return std::stoll(line.substr(at+key.size()+1));
        };
        const int i=field("pair"), c=field("candidate_side");
        require(i>=0 && i<pairs && c>=0 && c<=1 && !seen[i][c],"invalid or duplicate game");
        seen[i][c]=true;
        require(uint64_t(field("seed"))==seed+i,"opening seed mismatch");
        Referee r(opening(seed+i));
        size_t at=line.find(" moves=");
        require(at!=std::string::npos,"missing moves");
        std::istringstream moves(line.substr(at+7));
        int code;
        while (moves>>code) {
            require(code>=0 && code<Cells*Cells && oracleResult(r)==Ongoing,"move after terminal or corrupt code");
            Move m{code/Cells,code%Cells};
            require(r.views[r.turn].destinations(m.from)&bit(m.to),"illegal move on referee");
            r.advance(m);
        }
        int result=oracleResult(r);
        require(moves.eof() && result!=Ongoing && result==field("result") && r.ply==field("plies"),"incorrect game ending");
        wins+=result==c; losses+=result==1-c; draws+=result==Draw;
        flags+=r.win>=0; stuck+=r.win<0&&!r.canMove(); plies+=r.ply;
    }
    for (auto pair:seen) require(pair[0] && pair[1],"missing game");
    std::cout<<"audit games="<<2*pairs<<" plies="<<plies<<" wins="<<wins<<" losses="<<losses
             <<" draws="<<draws<<" flag="<<flags<<" immobile="<<stuck<<" differences=0\n";
}
void bench(int samples,int nodes,uint64_t seed) {
    require(samples>0 && nodes>0,"invalid benchmark");
    uint64_t visited=0,qs=0; double elapsed=0;
    for (int i=-1;i<samples;++i) {
        Layout l=opening(seed+std::max(0,i)); Position p(l);
        Search engine;
        auto start=Clock::now();
        auto s=engine.choose(p,{MaxDepth,uint64_t(nodes)});
        double secs=std::chrono::duration<double>(Clock::now()-start).count();
        if (i<0) continue;
        visited+=s.nodes; qs+=s.qnodes; elapsed+=secs;
        std::cout<<"sample="<<i<<" seed="<<seed+i<<" nodes="<<s.nodes<<" qnodes="<<s.qnodes
                 <<" completed_depth="<<s.depth<<" seconds="<<secs<<"\n";
    }
    std::cout<<"single_thread samples="<<samples<<" node_budget="<<nodes<<" visited="<<visited<<" qnodes="<<qs
             <<" seconds="<<elapsed<<" nodes_per_second="<<int(visited/elapsed)
             <<" mean_ms="<<1000*elapsed/samples<<"\n";
}
void bestMove(int nodes) {
    require(nodes>0,"positive node budget required");
    Layout l{};
    for (auto& v:l) {
        int x;
        require(bool(std::cin>>x) && x>=-Kinds && x<=Kinds,"expected 60 signed piece codes");
        if (x) v={x<0,std::abs(x)-1};
    }
    validate(l); Position p(l); Visits past(p);
    int f,t;
    while (std::cin>>f) {
        require(bool(std::cin>>t) && f>=0 && f<Cells && t>=0 && t<Cells && p.result()==Ongoing
                && (p.destinations(f,p.turn)&bit(t)),"invalid move history");
        auto event=p.apply({uint8_t(f),uint8_t(t)}); past.record(p,event.hit);
    }
    require(std::cin.eof(),"invalid history token");
    if (p.result()!=Ongoing) { std::cout<<"result="<<p.result()<<"\n"; return; }
    auto s=Search{}.choose(p,{MaxDepth,uint64_t(nodes)},&past);
    std::cout<<"from="<<int(s.move.from)<<" to="<<int(s.move.to)<<" depth="<<s.depth<<" score="<<s.score
             <<" nodes="<<s.nodes<<" qnodes="<<s.qnodes<<"\n";
}
}
int main(int argc,char** argv) {
    try {
        std::cout<<std::setprecision(9);
        std::string cmd=argc>1?argv[1]:"";
        if (cmd=="parity" && argc==4) parity(std::stoi(argv[2]),std::stoull(argv[3]));
        else if (cmd=="audit" && argc==5) audit(argv[2],std::stoi(argv[3]),std::stoull(argv[4]));
        else if (cmd=="bench" && argc==5) bench(std::stoi(argv[2]),std::stoi(argv[3]),std::stoull(argv[4]));
        else if (cmd=="arena" && argc==8) arena(argv[2],std::stoi(argv[3]),std::stoi(argv[4]),std::stoi(argv[5]),std::stoi(argv[6]),std::stoull(argv[7]));
        else if (cmd=="move" && argc<=3) bestMove(argc==3?std::stoi(argv[2]):12000);
        else if (cmd=="layout" && argc==3) {
            for (auto v:opening(std::stoull(argv[2]))) std::cout<<(v.side<0?0:(v.side?-1:1)*(v.rank+1))<<' ';
            std::cout<<"\n";
        } else throw std::runtime_error("usage: junqi parity games seed | audit arena_log pairs seed | bench samples nodes seed | arena depth|nodes|lmr pairs candidate baseline threads seed | move [nodes] < layout_and_history | layout seed");
    } catch (const std::exception& e) {std::cerr<<"ERROR "<<e.what()<<"\n"; return 1;}
}
