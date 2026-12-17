#pragma once
#include "../src/search.hpp"
#include "../src/opening.hpp"
#include <atomic>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <mutex>
#include <thread>

namespace junqi {
using Sample=std::array<uint8_t,48>;
inline Sample packSample(const auto& p,int score,uint32_t game) {
    Sample r{};
    for (int sq=0;sq<Cells;++sq) {
        if (p.rank[sq]<0) continue;
        unsigned code=1+p.rank[sq]+12*bool(p.occupied[1]&bit(sq));
        int shift=(5*sq)%8, byte=5*sq/8;
        r[byte]|=code<<shift;
        if (shift>3) r[byte+1]|=code>>(8-shift);
    }
    r[38]=p.turn;
    uint16_t s=static_cast<int16_t>(score);
    r[40]=s; r[41]=s>>8;
    r[42]=p.ply; r[43]=p.ply>>8;
    for (int i=0;i<4;++i) r[44+i]=game>>(8*i);
    return r;
}
inline Action explore(const auto& p,std::mt19937_64& rng) {
    std::vector<Action> moves;
    Bits men=p.mobile[p.turn];
    while (men) {
        int f=pop(men); Bits dst=p.destinations(f,p.turn);
        while (dst) moves.push_back({uint8_t(f),uint8_t(pop(dst))});
    }
    return moves[std::uniform_int_distribution<size_t>(0,moves.size()-1)(rng)];
}
template<class MakePosition,class MakeSearch,class MakeLayout=decltype(&opening)>
void generateSamples(const char* filename,int target,int budget,uint32_t seed,MakePosition position,MakeSearch search,int maxPerGame=0,int milliseconds=0,MakeLayout layout=opening) {
    namespace fs=std::filesystem;
    require(target>=4 && target<=5000000 && ((budget>0 && milliseconds==0) || (budget==0 && milliseconds>0)) && maxPerGame>=0,"invalid sample budget");
    const fs::path final=filename, temp=final.string()+".part";
    require(!fs::exists(final) && !fs::exists(temp),"dataset already exists");
    uintmax_t used=0;
    for (auto& f:fs::recursive_directory_iterator(".")) if (f.is_regular_file()) used+=f.file_size();
    uintmax_t bytes=uintmax_t(target)*sizeof(Sample);
    require(used+bytes<=1536ULL*1024*1024 && fs::space(".").available>bytes+64*1024*1024,"dataset exceeds disk budget");
    {std::ofstream create(temp,std::ios::binary); require(bool(create),"cannot create dataset");}
    fs::resize_file(temp,bytes);
    std::atomic<int> done{},games{},failed{};
    std::atomic<uint64_t> teacherDepth{},teacherDecisions{},teacherNodes{};
    std::mutex output;
    std::vector<std::thread> workers;
    auto start=Clock::now();
    for (int w=0;w<4;++w) workers.emplace_back([&,w] {
        try {
            std::fstream file(temp,std::ios::binary|std::ios::in|std::ios::out);
            int first=int64_t(target)*w/4, end=int64_t(target)*(w+1)/4;
            file.seekp(int64_t(first)*sizeof(Sample));
            for (uint32_t game=seed+w;first<end && !failed;game+=4) {
                auto p=position(layout(game)); auto engine=search();
                Visits past(p); std::mt19937_64 rng(mix(game));
                int randomPlies=4+rng()%3;
                std::vector<Sample> batch;
                while (p.result()==Ongoing) {
                    Action m;
                    if (p.ply<randomPlies && rng()%100<50) m=explore(p,rng);
                    else {
                        auto d=engine.choose(p,{MaxDepth,uint64_t(budget),milliseconds},&past);
                        m=d.move;
                        if(milliseconds){teacherDepth+=d.depth;teacherDecisions++;teacherNodes+=d.nodes;}
                        if (p.ply>=randomPlies && d.depth && p.rank[m.to]<0 && !p.flagAttackers(0)
                                && !p.flagAttackers(1) && std::abs(d.score)<Mate-2048)
                            batch.push_back(packSample(p,d.score,game));
                    }
                    auto e=p.apply(m); past.record(p,e.hit);
                }
                for (auto& sample:batch) sample[39]=p.result()==Draw ? 1 : 2*(p.result()==sample[38]);
                // Stratify across the completed game so long shuffles cannot
                // dominate a generation. Each selected position keeps the real result.
                if (maxPerGame && int(batch.size())>maxPerGame) {
                    std::vector<Sample> selected;
                    for (int j=0;j<maxPerGame;++j) {
                        int lo=j*batch.size()/maxPerGame;
                        int hi=(j+1)*batch.size()/maxPerGame;
                        selected.push_back(batch[std::uniform_int_distribution<int>(lo,hi-1)(rng)]);
                    }
                    batch.swap(selected);
                }
                int n=std::min<int>(end-first,batch.size());
                file.write(reinterpret_cast<const char*>(batch.data()),int64_t(n)*sizeof(Sample));
                require(bool(file),"dataset write failed");
                first+=n; ++games;
                int before=done.fetch_add(n);
                const int logEvery=milliseconds?5000:50000;
                if (before/logEvery!=(before+n)/logEvery) {
                    std::lock_guard lock(output);
                    std::cout<<"records="<<before+n<<" games="<<games<<" elapsed_s="
                        <<std::chrono::duration<double>(Clock::now()-start).count()<<std::endl;
                }
            }
            file.flush(); require(bool(file),"dataset flush failed");
        } catch (const std::exception& e) { ++failed; std::lock_guard lock(output); std::cerr<<e.what()<<std::endl; }
    });
    for (auto& t:workers) t.join();
    require(!failed && done==target,"generation incomplete");
    fs::rename(temp,final);
    std::cout<<"records="<<done<<" games="<<games<<" workers=4 seed="<<seed<<" nodes="<<budget<<" max_per_game="<<maxPerGame<<" bytes="<<bytes;
    if (milliseconds) std::cout<<" ms_per_move="<<milliseconds<<" measured_moves="<<teacherDecisions<<" mean_depth="<<double(teacherDepth)/std::max<uint64_t>(teacherDecisions,1)<<" searched_nodes="<<teacherNodes;
    std::cout<<std::endl;
}
}
