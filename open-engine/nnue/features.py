"""Training-side sparse feature layout for 48-byte static positions."""
import numpy as np

FEATURES=1490
STOCK=[2,1,3,3,3,2,2,2,2,1,1,3]
START=np.cumsum([0]+STOCK[:-1])

def features(a):
    squares=np.arange(60)
    code=((a[:,squares*5//8].astype(np.uint16) | (a[:,squares*5//8+1].astype(np.uint16)<<8))
          >> (squares*5%8)) & 31
    assert (code<=24).all()
    side=(code>=13)
    rank=(code.astype(np.int16)-1)%12
    result=np.full((len(a),2,110),FEATURES,np.int16)
    for view in [0,1]:
        rel=side^bool(view)
        oppflag=(code==2+12*(1-view))
        assert (oppflag.sum(1)==1).all()
        sq=(59-squares if view else squares)
        opp=np.argmax(oppflag,axis=1)
        flip=((opp%5==3)^bool(view))[:,None]
        sq=sq+flip*(4-2*(sq%5))
        idx=(rel*12+rank)*60+sq
        result[:,view,:60]=np.where(code,idx,FEATURES)
        pos=60
        for c in range(2):
            for k,n in enumerate(STOCK):
                cnt=((code!=0)&(rel==bool(c))&(rank==k)).sum(1)
                slots=np.arange(n)
                result[:,view,pos:pos+n]=np.where(slots<cnt[:,None],1440+25*c+START[k]+slots,FEATURES)
                pos+=n
    return result
