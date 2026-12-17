#pragma once
#include "../src/search.hpp"
#include "context.hpp"
#include <arm_neon.h>
#include <cstring>
#include <fstream>
#include <memory>

namespace junqi {
constexpr int Width=64, Hidden=8, FeaturesN=1490;
constexpr auto slotStart=[]{
    std::array<int,Kinds> offsets{};
    for (int k=1;k<Kinds;++k) offsets[k]=offsets[k-1]+stock[k-1];
    return offsets;
}();
struct alignas(16) WeightsNN {
    int8_t rows[FeaturesN][Width];
    int16_t bias[Width];
    int8_t hidden[Hidden][Width];
    int32_t hb[Hidden];
    int16_t head[Hidden];
    int32_t tempo;
    int16_t linear[FeaturesN];
    bool hasContext=false;
    int16_t context[ContextSize]{};
    static std::unique_ptr<WeightsNN> load(const char* file) {
        auto w=std::make_unique<WeightsNN>();
        std::ifstream in(file,std::ios::binary);
        char magic[8]{};
        in.read(magic,8);
        w->hasContext=std::memcmp(magic,"JQNN6403",8)==0;
        if (!w->hasContext && std::memcmp(magic,"JQNN6402",8)) throw std::runtime_error("invalid NNUE version or missing weights");
        auto read=[&](auto& a){in.read(reinterpret_cast<char*>(&a),sizeof(a));};
        read(w->rows);read(w->bias);read(w->hidden);read(w->hb);read(w->head);read(w->tempo);read(w->linear);
        if (w->hasContext) read(w->context);
        if (!in || in.peek()!=EOF) throw std::runtime_error("invalid NNUE payload length");
        for (auto b:w->bias) if (std::abs(int(b))>2048) throw std::runtime_error("invalid NNUE bias");
        for (auto b:w->hb) if (std::abs(int64_t(b))>1000000) throw std::runtime_error("invalid hidden bias");
        if (std::abs(int64_t(w->tempo))>1000000) throw std::runtime_error("invalid NNUE tempo");
        return w;
    }
};

template<int Channels,class Weights> struct alignas(16) IncrementalFeatures {
    const Weights* net;
    alignas(16) int16_t acc[2][Channels];
    uint8_t counts[2][Kinds]{};
    bool mirror[2]{};
    int linearSum[2]{};
    explicit IncrementalFeatures(const Weights& w):net(&w) {
        for (auto& a:acc) std::memcpy(a,w.bias,sizeof(a));
    }
    void orient(const int* file) {
        for (int v=0;v<2;++v) mirror[v]=bool(file[v])^bool(v);
    }
    void update(int side,int kind,int sq,int delta,bool count) {
        const int n=counts[side][kind];
        if (count) counts[side][kind]+=delta;
        for (int v=0;v<2;++v) {
            int rel=side^v, s=v?59-sq:sq;
            if (mirror[v]) s+=4-2*(s%5);
            int sqRow=(rel*Kinds+kind)*Cells+s;
            int slotRow=1440+25*rel+slotStart[kind]+n-(delta<0);
            auto square=net->rows[sqRow];
            auto slot=count ? net->rows[slotRow] : nullptr;
            linearSum[v]+=delta*(net->linear[sqRow]+(count?net->linear[slotRow]:0));
            for (int i=0;i<Channels;i+=8) {
                int16x8_t a=vld1q_s16(acc[v]+i);
                int16x8_t weight=vmovl_s8(vld1_s8(square+i));
                if (slot) weight=vaddw_s8(weight,vld1_s8(slot+i));
                vst1q_s16(acc[v]+i,delta>0?vaddq_s16(a,weight):vsubq_s16(a,weight));
            }
        }
    }
};
using NetFeatures=IncrementalFeatures<Width,WeightsNN>;
using NetPosition=BoardPosition<NetFeatures>;
using NetSearch=BoardSearch<NetPosition>;
inline int headValue(const NetFeatures& p,int v) {
    int8x16_t x[Width/16];
    for (int i=0;i<Width;i+=16) {
        auto a=vqmovn_s16(vld1q_s16(p.acc[v]+i));
        auto b=vqmovn_s16(vld1q_s16(p.acc[v]+i+8));
        x[i/16]=vmaxq_s8(vcombine_s8(a,b),vdupq_n_s8(0));
    }
    int sum=0;
    for (int j=0;j<Hidden;++j) {
        int32x4_t r=vdupq_n_s32(0);
        for (int i=0;i<Width;i+=16) r=vdotq_s32(r,x[i/16],vld1q_s8(p.net->hidden[j]+i));
        int h=std::clamp((vaddvq_s32(r)+p.net->hb[j]+32)>>6,0,127);
        sum+=h*p.net->head[j];
    }
    return sum;
}
inline int netEval(const NetPosition& p) {
    int output=headValue(p,p.turn)-headValue(p,1-p.turn)+p.net->tempo;
    int wide=p.linearSum[p.turn]-p.linearSum[1-p.turn];
    if (p.net->hasContext) wide+=contextValue(p,p.turn)-contextValue(p,1-p.turn);
    return std::clamp((output+16*wide)/128,-16000,16000);
}
}
