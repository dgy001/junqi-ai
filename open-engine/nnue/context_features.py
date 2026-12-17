"""Count and terrain interactions for the small Gen 4 residual table."""
import numpy as np
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SIZES=(16,12,16,13,8,25,6,5,7,16)
TOTAL=sum(SIZES)
def indices(records):
    raw=subprocess.run([ROOT/'build/gen4-check','routes',ROOT/'nnue/weights/gen3.nnue'],
                       input=records.tobytes(),capture_output=True,check=True).stdout
    routes=np.frombuffer(raw,dtype=np.uint8).reshape(len(records),2,2)
    sq=np.arange(60)
    code=((records[:,sq*5//8].astype(np.uint16)|(records[:,sq*5//8+1].astype(np.uint16)<<8))>>(sq*5%8))&31
    rank=(code.astype(np.int16)-1)%12
    all_sides=[(code>0)&(code<=12),code>12]
    movable=[side&(rank!=1)&(rank!=11)&~np.isin(sq,[1,3,56,58]) for side in all_sides]
    camps=np.isin(sq,[11,13,17,21,23,36,38,42,46,48])
    rail=np.isin(sq//5,[1,5,6,10])|((sq//5>=2)&(sq//5<=9)&np.isin(sq%5,[0,4]))
    cross=np.isin(sq,[25,27,29,30,32,34])
    count=lambda mask: mask.sum(1)
    flagged=[np.argmax(side&(rank==1),axis=1) for side in all_sides]
    top=[np.where((side&(rank==10)).any(1),3,np.where((side&(rank==9)).any(1),2,(side&(rank==8)).any(1))) for side in all_sides]
    arrays=[]
    for c in (0,1):
        own,opp=all_sides[c],all_sides[1-c];m=movable[c]
        dh=abs(sq//5-flagged[c][:,None]//5)+abs(sq%5-flagged[c][:,None]%5)
        slots=[4*count(own&(rank==2))+count(opp&(rank==11)),4*count(own&(rank==0))+top[1-c],
               4*top[c]+top[1-c],routes[:,c,0],np.minimum(7,count(m&rail)),
               5*np.minimum(4,count(m&camps))+np.minimum(4,count(movable[1-c]&camps)),
               routes[:,c,1],np.minimum(4,count(m&((sq<30) if c else (sq>=30)))),
               count(m&cross),4*count(own&(dh==1))+count(own&(rank==11)&(dh==1))]
        assert all(np.all((v>=0)&(v<n)) for v,n in zip(slots,SIZES))
        arrays.append(np.stack(slots,axis=1)+np.cumsum((0,*SIZES[:-1])))
    return np.stack(arrays,axis=1).astype(np.int16)
