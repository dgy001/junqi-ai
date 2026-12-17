#include "sample.hpp"
using namespace junqi;
int main(int argc,char** argv) {
    try {
        require(argc==5,"usage: gen0 file samples nodes seed");
        generateSamples(argv[1],std::stoi(argv[2]),std::stoi(argv[3]),std::stoul(argv[4]),
            [](const Layout& l){return Position(l);},[]{return Search();});
    } catch(const std::exception& e) {std::cerr<<e.what()<<'\n'; return 1;}
}
