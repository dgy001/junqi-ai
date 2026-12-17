"""Compare color/mirror-averaged root searches with complete Gen 4 games."""
import itertools
import math
import random
import numpy as np
from games4 import FAST,Games4,OUT,ROOT,read,write
from teacher_openings import pool
from formations import canonical,initial,mutate,name

def ranks(values):
    x=np.array(values);order=np.argsort(x,kind='stable');r=np.empty(len(x),float)
    _,starts,counts=np.unique(x[order],return_index=True,return_counts=True)
    r[order]=np.repeat(starts+(counts-1)/2,counts)
    return r

def rho(a,b):
    x,y=ranks(a),ranks(b)
    return float(np.corrcoef(x,y)[0,1]) if x.std() and y.std() else 0.

def boards(rng,count):
    known=pool();out=[]
    while len(out)<count:
        i=len(out)
        a=rng.choice(known) if i%3==0 else initial(rng,i) if i%3==1 else mutate(rng,rng.choice(known),rng.choice(known),rng.randrange(4))
        if a not in out:out.append(a)
    return out

def terminal_strength(g,players,anchors):
    # Same candidates and opponents at both depths, all eight mirror/color combinations.
    pairs=list(itertools.product(players,anchors))
    history=[]
    for lo,hi in ([(64000,128000)] if FAST else [(150000,300000),(300000,600000)]):
        for n in (lo,hi):g.ensure(pairs,n,'budget-stability')
        def ranked(n):
            return [float(np.mean([float(g.payoff(a,b,n)) for b in anchors])) for a in players]
        l,r=ranked(lo),ranked(hi)
        top=lambda s:set(sorted(range(len(s)),key=lambda i:(-s[i],players[i]))[:5])
        overlap=len(top(l)&top(r));corr=rho(l,r)
        # Paired score ties at the boundary are disclosed for interpretability.
        entry=dict(lower=lo,higher=hi,top5_common=overlap,spearman=corr,low_score=l,high_score=r,
                   low_top=sorted(name(players[i]) for i in top(l)),high_top=sorted(name(players[i]) for i in top(r)))
        history.append(entry);write(OUT/'stability.json',dict(players=players,opponents=anchors,trials=history))
        if overlap>=4 and corr>=.60:return lo,True
    return hi,False

def main(g):
    rng=random.Random(72985271)
    sample=boards(rng,30);players,anchors=sample[:20],sample[20:]
    n,stable=terminal_strength(g,players[:10],anchors[:4])
    items=list(itertools.product(players,anchors));assert len(items)==200
    g.ensure(items,n,'proxy-calibration')
    root_budget=150000 if FAST else 200000
    g.ensure(items,root_budget,'calibration-root',root=True)
    rows=[];root_sec=root_nodes=full_sec=full_depth=plies=0
    from games import orientations
    for a,b in items:
        score=g.root_score(a,b,root_budget);w,d,l=g.wdl(a,b,n);rows.append([a,b,score,(w+d/2)/8,w,d,l])
        for r,t,_ in orientations(a,b,True):
            if FAST:
                meta=g.root[r,t,root_budget]; full=g.games[r,t,n]
                root_sec+=meta.seconds;root_nodes+=meta.nodes;full_sec+=full.seconds;full_depth+=full.depth;plies+=full.plies
                continue
            rs,rn=g.db.execute('select seconds,nodes from roots where red=? and blue=? and budget=?',(r,t,root_budget)).fetchone()
            sec,depthsum,ply=g.db.execute('select seconds,depthsum,ply from games where red=? and blue=? and budget=?',(r,t,n)).fetchone()
            root_sec+=rs;root_nodes+=rn;full_sec+=sec;full_depth+=depthsum;plies+=ply
    x=np.array([r[2] for r in rows]);y=np.array([r[3] for r in rows])
    obs=rho(x,y);prng=np.random.default_rng(62817);boot=[]
    for _ in range(2000):
        # Crossed cluster bootstrap: both sets of layouts are reused across pairings.
        left=prng.integers(0,20,20);right=prng.integers(0,10,10)
        k=(10*left[:,None]+right).ravel();boot.append(rho(x[k],y[k]))
    ci=np.percentile(boot,[2.5,97.5]).tolist()
    # Fit a zero-intercept signed calibration. The final quarter of candidate layouts is held out.
    def prob(x,s):return 1/(1+np.exp(-np.clip(x/s,-35,35)))
    def entropy(x,y,s):
        p=np.clip(prob(x,s),1e-8,1-1e-8)
        return float(np.mean(-y*np.log(p)-(1-y)*np.log1p(-p)))
    split=150;scale=min(np.geomspace(40,16000,100),key=lambda s:entropy(x[:split],y[:split],s))
    use=obs>=.35 and ci[0]>0 and entropy(x[split:],y[split:],scale)<math.log(2)
    result=dict(seed=72985271,pairs=200,enumerations=1600,terminal_nodes=n,stable=stable,root_nodes=root_budget,
                root_scale=float(scale),spearman=obs,ci95=ci,speedup=full_sec/root_sec,mean_full_depth=full_depth/plies,
                root_cpu_lane_seconds=root_sec,full_cpu_lane_seconds=full_sec,holdout_bce=entropy(x[split:],y[split:],scale),
                use_root=bool(use),rows=rows)
    write(OUT/'calibration.json',result);return result
