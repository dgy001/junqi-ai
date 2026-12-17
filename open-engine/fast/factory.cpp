// Workers own disjoint mmap regions. Positions enter the dataset only after a real terminal result.
#include "../upgrade/player.hpp"
#include "../nnue/sample.hpp"
#include <fcntl.h>
#include <sys/file.h>
#include <sys/mman.h>
#include <unistd.h>
#include <unordered_set>
using namespace junqi;
namespace fs=std::filesystem;
struct alignas(128) Counter {std::atomic<int> rows{},games{};std::atomic<uint64_t> nodes{},plies{};};
int main(int argc,char** argv){try{
    require(argc==8 || argc==9,"weights out rows nodes seed workers formation_book [paired_book_seconds]");
    const int timeLimit=argc==9?std::stoi(argv[8]):0;
    require(argc==8 || timeLimit>0,"paired-book time limit must be positive");
    auto weights=WeightsNN::load(argv[1]);fs::path out=argv[2],part=out.string()+".part";
    int target=std::stoi(argv[3]),budget=std::stoi(argv[4]),workers=std::stoi(argv[6]);uint32_t seed=std::stoul(argv[5]);
    require(seed>0 && workers>=1 && workers<=8 && target>=workers && target<=6000000 && budget>=5000 && budget<=8000,"invalid factory configuration");
    std::ifstream input(argv[7]);std::vector<Layout> book;std::string red,blue;
    while(input>>red>>blue){require(red.size()==30 && blue.size()==30,"invalid opening");Layout l{};
        for(int i=0;i<30;++i){if(red[i]!='.')l[i]={0,red[i]-'A'};if(blue[i]!='.')l[59-i]={1,blue[i]-'A'};}
        validate(l);book.push_back(l);}
    require(input.eof() && !book.empty() && !fs::exists(out),"missing book or dataset already complete");
    const size_t bytes=size_t(target)*sizeof(Sample);
    uint64_t used=0;for(auto& f:fs::recursive_directory_iterator("."))if(f.is_regular_file())used+=f.file_size();
    require(used+(fs::exists(part)?0:bytes)<1536ULL*1024*1024 && fs::space(".").available>5000000000ULL+(fs::exists(part)?0:bytes),"disk limit");
    bool resume=fs::exists(part);if(resume)require(fs::file_size(part)==bytes,"partial file size");
    int fd=open(part.c_str(),O_RDWR|O_CREAT,0600);require(fd>=0 && flock(fd,LOCK_EX|LOCK_NB)==0 && ftruncate(fd,bytes)==0,"cannot size output");
    auto data=static_cast<Sample*>(mmap(nullptr,bytes,PROT_READ|PROT_WRITE,MAP_SHARED,fd,0));require(data!=MAP_FAILED,"mmap failed");
    std::array<Counter,8> counts;std::atomic<bool> stop{};std::atomic<int> finished{};std::exception_ptr errors[8]{};
    require(!timeLimit || (!resume && book.size()%2==0),"timed paired run needs a fresh file and paired book");
    auto start=Clock::now();std::vector<std::thread> pool;
    for(int w=0;w<workers;++w)pool.emplace_back([&,w]{try{
        int begin=int64_t(target)*w/workers,end=int64_t(target)*(w+1)/workers,idx=begin;
        uint32_t game=seed+w;
        auto cursor=fs::path(part.string()+"."+std::to_string(w));
        if(resume && fs::exists(cursor)){std::ifstream in(cursor);require(bool(in>>idx>>game) && idx>=begin && idx<=end && game>=seed+w && (game-seed-w)%workers==0,"bad cursor");}
        counts[w].rows=idx-begin;int saved=idx;
        while(idx<end && !stop){
            auto ordinal=game-seed;
            auto pairedIndex=2*((ordinal/(2*workers))*workers+w)+(ordinal/workers)%2;
            Layout layout=timeLimit?book[pairedIndex%book.size()]:(ordinal%3==2)?opening(game):book[(ordinal-ordinal/3)%book.size()];
            NetPosition p(layout,NetFeatures(*weights));auto search=makePlayer(weights->hasContext?"s17":"s21");
            Visits past(p);std::mt19937_64 rng(mix(game));int openingPlies=4+rng()%3;
            std::vector<Sample> batch;std::unordered_set<Key> seen;uint64_t nodes=0;
            while(p.result()==Ongoing && !stop){
                Action m;
                if(p.ply<openingPlies && rng()%2==0)m=explore(p,rng);
                else{
                    auto d=search(p,{MaxDepth,uint64_t(budget)},&past);m=d.move;nodes+=d.nodes;
                    if(p.ply>=openingPlies && d.depth && p.rank[m.to]<0 && !p.flagAttackers(0) && !p.flagAttackers(1)
                      && std::abs(d.score)<Mate-2048 && seen.insert(p.key).second)batch.push_back(packSample(p,d.score,game));
                }
                auto event=p.apply(m);past.record(p,event.hit);
            }
            if(stop)break;
            auto result=p.result();for(auto& row:batch){if(idx==end)break;row[39]=result==Draw?1:2*(result==row[38]);data[idx++]=row;}
            counts[w].rows=idx-begin;++counts[w].games;counts[w].nodes+=nodes;counts[w].plies+=p.ply;game+=workers;
            if(idx-saved>=8192 || idx==end){
                auto tmp=cursor.string()+".tmp";{std::ofstream f(tmp);f<<idx<<' '<<game;f.close();require(bool(f),"cursor write");}
                fs::rename(tmp,cursor);saved=idx;
            }
        }
    }catch(...){errors[w]=std::current_exception();stop=true;}++finished;});
    bool timedOut=false;int next=0;
    while(true){
        int rows=0,games=0;uint64_t nodes=0,plies=0;
        for(int i=0;i<workers;++i){rows+=counts[i].rows;games+=counts[i].games;nodes+=counts[i].nodes;plies+=counts[i].plies;}
        double elapsed=std::chrono::duration<double>(Clock::now()-start).count();
        if(timeLimit && elapsed>=timeLimit){timedOut=true;stop=true;}
        if(elapsed>=next || finished==workers){
            std::cout<<"seconds="<<elapsed<<" rows="<<rows<<" games="<<games<<" nodes="<<nodes<<" plies="<<plies<<" workers="<<workers<<" budget="<<budget<<std::endl;next+=10;
            if(fs::space(".").available<5000000000ULL)stop=true;
        }
        if(finished==workers)break;
        std::this_thread::sleep_for(std::chrono::milliseconds(200));
    }
    for(auto& t:pool)t.join();for(auto& e:errors)if(e)std::rethrow_exception(e);
    require((!stop || timedOut) && fs::space(".").available>=5000000000ULL,"factory stopped at disk limit");
    size_t retained=0;
    for(int w=0;w<workers;++w){
        const size_t begin=int64_t(target)*w/workers,n=counts[w].rows;
        if(begin!=retained)std::memmove(data+retained,data+begin,n*sizeof(Sample));
        retained+=n;
    }
    require(retained>0,"no completed positions");require(msync(data,bytes,MS_SYNC)==0,"sync failed");munmap(data,bytes);require(ftruncate(fd,retained*sizeof(Sample))==0,"truncate failed");fs::rename(part,out);close(fd);
    for(int i=0;i<workers;++i)fs::remove(part.string()+"."+std::to_string(i));
}catch(const std::exception& e){std::cerr<<e.what()<<std::endl;return 1;}}
