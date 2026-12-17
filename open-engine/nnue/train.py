"""Local MPS/CPU training. Binary samples, fixed-point export and held-out whole games."""
import hashlib
import math
import os
import time
from pathlib import Path

import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

from features import features, FEATURES
from context_features import indices as context_indices, TOTAL as CONTEXT_SIZE
import argparse

cli=argparse.ArgumentParser(description="Train a compact NNUE on local static self-play positions")
cli.add_argument("gen",type=int,choices=(1,2,3,4,5))
cli.add_argument("dataset",type=Path)
cli.add_argument("output",type=Path)
cli.add_argument("--parent",type=Path)
cli.add_argument("--float-check",type=Path,help="save float-model predictions at the selected export epoch")
cli.add_argument("--bootstrap",type=Path,help="Gen 1 geometry checkpoint before linear-head fine-tuning")
cli.add_argument("--epochs",type=int,default=18)
cli.add_argument("--lr",type=float,help="override initial learning rate")
cli.add_argument("--device",choices=("mps","cpu"),default="mps" if torch.backends.mps.is_available() else "cpu")
cli.add_argument("--folded-only",action="store_true",help="Gen 4 fallback without a runtime residual head")
cli.add_argument("--freeze-context",action="store_true",help="fine tune the NNUE while retaining the parent context table")
cli.add_argument("--context-only",action="store_true",help="freeze the parent NNUE and fit only the new context terms")
cli.add_argument("--search-mix",type=float,help="Gen 4 search-label fraction")
args=cli.parse_args()
GEN,EPOCHS,device=args.gen,args.epochs,args.device
geometry_only=GEN==1 and args.bootstrap is None
context_head=GEN>=4 and not args.folded_only
if args.freeze_context and (not context_head or args.context_only):cli.error("frozen context requires a separate base-weight experiment")
if args.context_only and not context_head:cli.error("context-only requires a context head")
if (args.folded_only or args.search_mix is not None) and GEN<4:cli.error("Gen 4 options require gen=4")
if args.search_mix is not None and not 0<=args.search_mix<=1:cli.error("search mix must be between zero and one")
if (GEN>1)!=(args.parent is not None):
    cli.error("Gen 2–4 require the preceding quantized checkpoint")
MIX = [0, .35, .55, .65, .75, .80][GEN] if args.search_mix is None else args.search_mix
W, H, SCALE = 64, 8, 400
torch.manual_seed(91570+GEN)
torch.set_num_threads(4)
torch.set_num_interop_threads(1)
print('device',device, 'torch',torch.__version__, 'mix',MIX, 'seed',91570+GEN,flush=True)
with args.dataset.open('rb') as inp:
    print('dataset_sha256',hashlib.file_digest(inp,'sha256').hexdigest(),flush=True)
rec=np.memmap(args.dataset,np.uint8,mode='r').reshape(-1,48)
assert (len(rec)>0 if GEN>=4 else len(rec)==2000000) and rec[:,38].max()<=1 and rec[:,39].max()<=2
score=rec[:,40:42].copy().view('<i2').reshape(-1).astype(np.float32)
assert np.max(np.abs(score))<27952
target=(1-MIX)*rec[:,39].astype(np.float32)*.5+MIX/(1+np.exp(-np.clip(score/SCALE,-35,35)))
game=rec[:,44:48].copy().view('<u4').reshape(-1)
valid=(game%(11 if GEN>=4 else 97)==0)
assert valid.any() and (~valid).any()
print('records',len(rec),'games',len(np.unique(game)),'heldout',int(valid.sum()),
      'mean_wdl',rec[:,39].mean()/2,'score_quantiles',np.percentile(score,[1,25,50,75,99]),flush=True)

# Cache sparse feature ids in GPU memory. One extra input column absorbs padding.
ids=torch.empty((len(rec),2,110),dtype=torch.int16,device=device)
if context_head: context_ids=torch.empty((len(rec),2,10),dtype=torch.int16,device=device)
for start in range(0,len(rec),8192):
    a=rec[start:start+8192]
    if context_head: context_ids[start:start+len(a)]=torch.from_numpy(context_indices(a))
    result=features(a)
    ids[start:start+len(a)]=torch.from_numpy(result)
labels=torch.tensor(target,device=device)
turn=torch.tensor(rec[:,38].copy(),device=device,dtype=torch.float32)
tr=torch.from_numpy(np.flatnonzero(~valid)).to(device)
va=torch.from_numpy(np.flatnonzero(valid)).to(device)

print('features ready',flush=True)

class Net(nn.Module):
    def __init__(self):
        super().__init__()
        # Adjacent/analogous squares share parameters while fitting. All terms
        # fold into one integer row per feature at export; inference stays identical.
        self.square=nn.Parameter(torch.zeros(1440,W))
        self.inventory=nn.Parameter(torch.empty(50,W).normal_(0,.025))
        self.zones=nn.Embedding(24*4,W)
        self.ranges=nn.Embedding(24*15,W)
        self.ranks=nn.Embedding(24*12,W)
        camps={11,13,17,21,23,36,38,42,46,48}
        zone=[]; distances=[]; ranks=[]
        for k in range(24):
            for sq in range(60):
                row,col=divmod(sq,5)
                rail=row in (1,5,6,10) or (col in (0,4) and 2<=row<=9)
                terrain=3 if sq in (1,3,56,58) else 2 if sq in camps else int(rail)
                zone.append(4*k+terrain)
                distances.append(15*k+11-row+abs(1-col))
                ranks.append(12*k+row)
        for name,ids in [('zone',zone),('distance',distances),('rank',ranks)]:
            self.register_buffer(name,torch.tensor(ids))
        for table in [self.zones,self.ranges,self.ranks]:
            nn.init.normal_(table.weight,std=.012)
        self.bias=nn.Parameter(torch.full((W,),.26))
        self.hidden=nn.Linear(W,H)
        self.head=nn.Parameter(torch.linspace(-1.5,1.5,H))
        self.tempo=nn.Parameter(torch.zeros(()))
        # Trainable linear readout bypasses the clipped layers. Initialize it
        # only for the Gen 1 fine-tune; later generations inherit learned rows.
        self.linear=nn.Parameter(torch.zeros(FEATURES,1))
        if context_head:self.context=nn.Parameter(torch.zeros(CONTEXT_SIZE,1))
        if args.bootstrap:
            material=[615,0,225,160,195,235,285,355,445,570,740,180]
            for k,value in enumerate(material):
                for sq in range(60):
                    v=value
                    if k not in (1,11):
                        row,col=divmod(sq,5)
                        d=11-row+abs(1-col)
                        v+=6*(14-d)+8*max(0,4-d)+(18 if sq in camps else 0)
                        if sq in (1,3,56,58): v=value//5
                    self.linear.data[k*60+sq]=v/(2*SCALE)
        nn.init.uniform_(self.hidden.bias,.15,.5)

    def rows(self):
        board=(.045*self.square+.4*self.zones(self.zone)+.23*self.ranges(self.distance)
               +.18*self.ranks(self.rank))
        if hasattr(self,'parent_board'): board=board+self.parent_board
        return torch.cat((board,self.inventory))

    def forward(self,x,side,qat,ctx=None):
        def quant(a,scale,lo,hi):
            if not qat: return a
            clipped=a.clamp(lo/scale,hi/scale)
            return clipped+(clipped.mul(scale).round().div(scale)-clipped).detach()
        a=(x@quant(self.rows(),127,-127,127).half()).float()+quant(self.bias,127,-2048,2048)
        a=quant(a.clamp(0,1),127,0,127)
        h=F.linear(a.half(),quant(self.hidden.weight,64,-127,127).half()).float()+quant(self.hidden.bias,127*64,-1000000,1000000)
        h=quant(h.clamp(0,1),127,0,127)
        v=h@self.head
        if not geometry_only:
            wide=x@quant(self.linear,8*SCALE,-32767,32767).half()
            v=v+wide.flatten().float()
        if ctx is not None:
            v=v+F.embedding(ctx.long(),quant(self.context,8*SCALE,-32767,32767)).sum(-2).reshape(-1)
        v=v.reshape(-1,2)
        return (v[:,0]-v[:,1])*(1-2*side)+self.tempo

model=Net().to(device)
def encode(ix):
    ix2=ids[ix].reshape(-1,110).long()
    x=torch.zeros((len(ix2),FEATURES+1),dtype=torch.float16,device=device)
    x.scatter_(1,ix2,1)
    return x[:,:FEATURES].contiguous()

def export():
    def q(a,scale,typ,lo,hi):
        return (a.detach().cpu().numpy()*scale).round().clip(lo,hi).astype(typ).tobytes()
    return ((b'JQNN6401' if geometry_only else b'JQNN6403' if context_head else b'JQNN6402')+q(model.rows(),127,'i1',-127,127)+q(model.bias,127,'<i2',-2048,2048)
            +q(model.hidden.weight,64,'i1',-127,127)+q(model.hidden.bias,127*64,'<i4',-1000000,1000000)
            +q(model.head,SCALE*128/127,'<i2',-32767,32767)+q(model.tempo,SCALE*128,'<i4',-1000000,1000000)
            +(b'' if geometry_only else q(model.linear,SCALE*8,'<i2',-32767,32767))
            +(q(model.context,SCALE*8,'<i2',-32767,32767) if context_head else b''))

if GEN>1 or args.bootstrap:
    data=(args.parent or args.bootstrap).read_bytes()
    print('parent_sha256',hashlib.sha256(data).hexdigest(),flush=True)
    assert data[:8] in ((b'JQNN6402',b'JQNN6403') if GEN>=4 else ((b'JQNN6401' if args.bootstrap else b'JQNN6402'),))
    pos=8
    with torch.no_grad():
        for param,typ,scale in [(None,'i1',127),(model.bias,'<i2',127),(model.hidden.weight,'i1',64),
                      (model.hidden.bias,'<i4',127*64),(model.head,'<i2',SCALE*128/127),(model.tempo,'<i4',SCALE*128)]:
            a=np.frombuffer(data,typ,FEATURES*W if param is None else param.numel(),pos)
            pos+=a.nbytes
            if param is None:
                actual=torch.from_numpy(a.astype(np.float32)/scale).reshape(FEATURES,W).to(device)
                # Keep the parent exactly while retaining the same fine-tuning geometry.
                model.register_buffer('parent_board',actual[:1440].clone())
                for table in (model.zones,model.ranges,model.ranks): table.weight.zero_()
                model.inventory.copy_(actual[1440:])
                continue
            param.copy_(torch.from_numpy(a.astype(np.float32)/scale).reshape(param.shape))
        if args.bootstrap:
            model.head.mul_(.5)
            model.tempo.mul_(.5)
        else:
            a=np.frombuffer(data,'<i2',FEATURES,pos)
            pos+=a.nbytes
            model.linear.copy_(torch.from_numpy(a.astype(np.float32)/(8*SCALE)).reshape(-1,1))
        if data[:8]==b'JQNN6403':
            if not context_head:raise ValueError('folded fallback requires a legacy-format parent')
            a=np.frombuffer(data,'<i2',CONTEXT_SIZE,pos);pos+=a.nbytes
            model.context.copy_(torch.from_numpy(a.astype(np.float32)/(8*SCALE)).reshape(-1,1))
        assert pos==len(data)

lr=args.lr or (.00009 if args.bootstrap else .0004 if GEN>1 else .0015)
params=([{'params':[v for k,v in model.named_parameters() if k!='context']},{'params':[model.context]}]
        if context_head else model.parameters())
if args.freeze_context:model.context.requires_grad_(False)
if args.context_only:
    for k,v in model.named_parameters():v.requires_grad_(k=='context')
opt=torch.optim.AdamW(params,lr=lr,weight_decay=.0005,foreach=False)
best=math.inf
batch=4096
if GEN>=4:
    with torch.no_grad():
        total=0.
        for valid_ix in va.split(batch):
            logits=model(encode(valid_ix),turn[valid_ix],True,context_ids[valid_ix] if context_head else None)
            total+=F.binary_cross_entropy_with_logits(logits,labels[valid_ix],reduction='sum').item()
        print('parent_heldout_bce',total/len(va),flush=True)
for epoch in range(EPOCHS):
    opt.param_groups[0]['lr']=lr*(.14+.86*(1+math.cos(math.pi*epoch/EPOCHS))/2)
    if context_head:opt.param_groups[1]['lr']=4*opt.param_groups[0]['lr']
    perm=tr[torch.randperm(len(tr),device=device)]
    start=time.monotonic()
    for step,ix in enumerate(perm.split(batch),1):
        pred=model(encode(ix),turn[ix],GEN==5 or epoch>=EPOCHS//2,context_ids[ix] if context_head else None)
        loss=F.binary_cross_entropy_with_logits(pred,labels[ix])
        opt.zero_grad(set_to_none=True)
        loss.backward()
        opt.step()
        # Whole-game validation detects memorization of a long game's result.
        # Check the first epoch early when warm-starting from a playing network.
        last=step==math.ceil(len(perm)/batch)
        if not last and not (GEN>1 and epoch==0 and step in (100,250)):
            continue
        with torch.no_grad():
            total=0
            for valid_ix in va.split(batch):
                logits=model(encode(valid_ix),turn[valid_ix],True,context_ids[valid_ix] if context_head else None)
                total+=F.binary_cross_entropy_with_logits(logits,labels[valid_ix],reduction='sum').item()
            loss=total/len(va)
            print(f'epoch={epoch+1} step={step} valid_bce={loss:.7f} seconds={time.monotonic()-start:.2f}',flush=True)
            if loss<best:
                best=loss
                payload=export()
                if args.float_check:
                    picks=torch.tensor(np.linspace(0,len(rec)-1,1024,dtype=int),device=device)
                    float_scores=(SCALE*model(encode(picks),turn[picks],False,context_ids[picks] if context_head else None)).cpu().numpy()
tmp=args.output.with_suffix('.tmp')
tmp.write_bytes(payload)
if args.float_check:np.save(args.float_check,float_scores)
os.replace(tmp,args.output)
print('WEIGHTS_READY',hashlib.sha256(payload).hexdigest(),len(payload),'valid_bce',best,flush=True)
