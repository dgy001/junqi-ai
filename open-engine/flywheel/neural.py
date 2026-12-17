"""Masked neural layout policy fitted to elite responses on an antisymmetric MPS scorer."""
import math
import random
import sys
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F
from games4 import FAST,ROOT,OUT
sys.path.insert(0,str(ROOT/'oracle/expansion'))
from predictor import PairNet,encode,DEVICE
from formations import CELLS,STOCK,canonical,valid
from calibration import boards

def fit(g,cal,seed):
    torch.manual_seed(seed);rng=np.random.default_rng(seed);n=cal['terminal_nodes']
    strong=g.all_pairs(n)
    weak=[]
    if cal['use_root']:
        true={(a,b) for a,b,_ in strong}
        weak=[(a,b,1/(1+math.exp(-max(-30,min(30,x/cal['root_scale']))))) for a,b,x in g.all_pairs(cal['root_nodes'],True) if (a,b) not in true]
    auxiliary=[]
    if FAST:
        import struct
        from binary_games import unpackhalf
        from formations import canonical
        for a,b,_,red,blue in struct.iter_unpack('<15s15sIbb',(OUT/'terminal-pairs.bin').read_bytes()):
            a,b=canonical(unpackhalf(a)),canonical(unpackhalf(b))
            y=((red==0)+(blue==1)+.5*((red==-1)+(blue==-1)))/2
            auxiliary.append((a,b,y))
    unique=sorted({s for a,b,_ in strong+weak+auxiliary for s in (a,b)});ix={a:i for i,a in enumerate(unique)}
    feat=encode(unique);model=PairNet().to(DEVICE)
    def tensor(rows):
        a,b,y=zip(*rows)
        return (torch.tensor([ix[s] for s in a],device=DEVICE),torch.tensor([ix[s] for s in b],device=DEVICE),
                torch.tensor(y,dtype=torch.float32,device=DEVICE))
    tr=tensor(strong);wr=tensor(weak) if weak else None
    aux=tensor(auxiliary) if auxiliary else None
    opt=torch.optim.AdamW(model.parameters(),lr=.0018,weight_decay=.03)
    def loss(t,ids):
        a,b,y=(v[ids] for v in t);return F.binary_cross_entropy_with_logits(model(feat[a],feat[b]),y)
    for epoch in range(40):
        for ids in np.array_split(rng.permutation(len(strong)),max(1,math.ceil(len(strong)/256))):
            idx=torch.tensor(ids,device=DEVICE);value=loss(tr,idx)
            if aux:
                ia=torch.tensor(rng.integers(0,len(auxiliary),len(ids)),device=DEVICE)
                value=.7*value+.3*loss(aux,ia)
            if wr:
                idxw=torch.tensor(rng.integers(0,len(weak),len(ids)),device=DEVICE)
                value=.8*value+.2*loss(wr,idxw)
            opt.zero_grad(set_to_none=True);value.backward();opt.step()
    model.eval()
    with torch.inference_mode():
        from formations import mirror
        a,b=unique[:2];s=model.scores([a,mirror(a),b],[b,a])
        assert abs(s[0,0]+s[2,1]-1)<1e-5 and abs(s[0,0]-s[1,0])<1e-6
    return model,len(strong),len(weak)

ORDER=[k for k in (1,11,0,10,9,8,7,6,5,4,3,2) for _ in range(STOCK[k])]
MASK=np.array([[k!=1 or s in (1,3) for s in CELLS] for k in range(12)])
MASK[11]=np.asarray(CELLS)<10;MASK[0]=np.asarray(CELLS)<25

class Generator(nn.Module):
    def __init__(self):
        super().__init__()
        self.policy=nn.Sequential(nn.Linear(25,64),nn.Tanh(),nn.Linear(64,12*25))
    def forward(self,z):return self.policy(z).reshape(-1,12,25)

def propose(model,gen,targets,weights,seed,avoid,evaluated=None):
    # The first two restricted ranks and bombs are placed first, so sampling never
    # gets stuck or repairs a board. Every legal placement has positive probability.
    rng=np.random.default_rng(seed);torch.manual_seed(seed)
    with torch.no_grad():
        embedded=model.encoder(encode(targets));ww=torch.tensor(weights,dtype=torch.float32,device=DEVICE)
        context=(embedded*ww[:,None]).sum(0).detach()
    optim=torch.optim.AdamW(gen.parameters(),lr=.003)
    best={};n=4096;total=0
    evaluated=set() if evaluated is None else evaluated
    previous=len(evaluated);wave=0
    while wave<32 or len(evaluated)-previous<100000:
        wave+=1
        noise=torch.randn((n,8),device=DEVICE)
        z=torch.cat((context.expand(n,-1),noise),1)
        with torch.no_grad():logits=gen(z).detach().cpu().numpy()
        # Keep a uniform legal tail. Count distinct mirror classes, including non-elites.
        logits[:n//5 if wave<=32 else n]=0
        available=np.ones((n,25),bool);taken=np.empty((n,25),np.uint8)
        layout=np.full((n,30),ord('.'),np.uint8);row=np.arange(n)
        for j,k in enumerate(ORDER):
            mask=available & MASK[k]
            noise=rng.gumbel(size=(n,25))
            score=np.where(mask,logits[:,k]+noise,-np.inf)
            act=score.argmax(1);taken[:,j]=act;available[row,act]=False
            layout[row,np.asarray(CELLS)[act]]=65+k
        strings=[canonical(b.decode('ascii')) for b in layout.view('S30').ravel().tolist()]
        evaluated.update(strings);pred=model.scores(strings,targets)@weights;total+=n
        elite=np.argpartition(-pred,n//32)[:n//32]
        for i in elite:
            key=strings[i]
            if key not in avoid:best[key]=float(pred[i])
        # Masked maximum likelihood of elite samples; noise and target embeddings are retained.
        ids=torch.as_tensor(elite.copy(),device=DEVICE)
        scores=gen(z[ids]);act=torch.as_tensor(taken[elite].astype(np.int64),device=DEVICE)
        mask=torch.ones((len(elite),25),dtype=torch.bool,device=DEVICE)
        legal=torch.as_tensor(MASK,device=DEVICE);term=0.
        for j,k in enumerate(ORDER):
            allowed=mask&legal[k];log=scores[:,k].masked_fill(~allowed,-1e8)
            term=term+F.cross_entropy(log,act[:,j]);mask=mask.scatter(1,act[:,j,None],False)
        optim.zero_grad(set_to_none=True);(term/25).backward();optim.step()
    ranked=sorted(best,key=lambda a:(-best[a],a));picks=[]
    for a in ranked:
        if all(sum(x!=y for x,y in zip(a,b))>=4 for b in picks):picks.append(a)
        if len(picks)==6:break
    if len(picks)!=6 or not all(map(valid,picks)):raise RuntimeError('proposal diversity collapsed')
    return picks,total
