"""Check exporter, feature ids, perspective and quantized logits across Python/C++."""
import sys
import subprocess
import numpy as np
from pathlib import Path
from context_features import indices as context_indices, TOTAL as CONTEXT_SIZE
from features import features

weight,dataset,binary=sys.argv[1:4]
buf=Path(weight).read_bytes()
assert buf[:8] in (b'JQNN6402',b'JQNN6403')
offset=8
def read(shape,dtype):
    global offset
    a=np.frombuffer(buf,dtype,int(np.prod(shape)),offset).reshape(shape)
    offset+=a.nbytes
    return a.astype(np.int32)
rows=read((1490,64),'i1'); bias=read((64,),'<i2'); hidden=read((8,64),'i1')
hb=read((8,),'<i4'); head=read((8,),'<i2'); tempo=read((1,),'<i4')
wide=read((1490,),'<i2')
ctx=read((CONTEXT_SIZE,),'<i2') if buf[:8]==b'JQNN6403' else None
assert offset==len(buf)
rec=np.memmap(dataset,mode='r',dtype='u1').reshape(-1,48)
pick=np.linspace(0,len(rec)-1,1024,dtype=int)
a=rec[pick]
f=features(a)
padded=np.pad(rows,((0,1),(0,0)))
acc=(padded[f].sum(2)+bias).clip(0,127)
h=((acc@hidden.T+hb+32)//64).clip(0,127)
v=h@head
wide_sum=np.pad(wide,(0,1))[f].sum(2)
if ctx is not None:wide_sum+=ctx[context_indices(a)].sum(2)
v=v+16*wide_sum
score=np.trunc(((v[:,0]-v[:,1])*(1-2*a[:,38].astype(int))+tempo)/128).clip(-16000,16000)
out=subprocess.run([binary,'records',weight],input=a.tobytes(),capture_output=True,check=True)
actual=np.fromstring(out.stdout.decode(),sep=' ',dtype=int)
assert np.array_equal(score,actual),np.max(np.abs(score-actual))
print('records=1024 python_cpp_max_abs_error=0')

if len(sys.argv)>4:
    unquantized=np.load(sys.argv[4]);assert unquantized.shape==actual.shape and np.isfinite(unquantized).all()
    diff=np.abs(unquantized-actual)
    print('float_vs_cpp_cp mean_abs',float(diff.mean()),'p95',float(np.percentile(diff,95)),'max',float(diff.max()),
          'correlation',float(np.corrcoef(actual,unquantized)[0,1]))
