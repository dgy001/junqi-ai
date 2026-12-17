"""Exact restricted games, active-learning updates and independent final attacks."""
import itertools
import json
import random
from fractions import Fraction as Q
import numpy as np
from games4 import FAST,Games4,ROOT,OUT,write,read,sha
from formations import initial,mutate,valid,name
from equilibrium import solve
from teacher_openings import pool
import calibration

def solution(g,layouts,n):
    matrix=[[g.payoff(a,b,n) for b in layouts] for a in layouts]
    assert all(matrix[i][j]+matrix[j][i]==1 for i in range(len(layouts)) for j in range(len(layouts)))
    p,val=solve(matrix);assert val==Q(1,2)
    i=max(range(len(layouts)),key=lambda k:(min(matrix[k]),sum(sorted(matrix[k])[:3]),sum(matrix[k]),layouts[k]))
    return layouts[i],min(matrix[i]),{a:w for a,w in zip(layouts,p) if w},matrix

def complete(g,layouts,n,stage):
    g.ensure(itertools.combinations_with_replacement(layouts,2),n,stage)

def league(g,cal):
    from neural import Generator,fit,propose,DEVICE,torch
    n=cal['terminal_nodes'];rng=random.Random(9171253)
    old=read(ROOT/'oracle/results/locked.json');champ0=old['champ']
    seeds=sorted(old['formations'],key=lambda r:-Q(r['p']))
    layouts=list(dict.fromkeys([champ0]+[r['layout'] for r in seeds[:3]]))
    # Include distinct tactical structures without spending games on near-identical parents.
    legacy=pool()
    while len(layouts)<10:
        pick=max((a for a in legacy if a not in layouts),key=lambda a:(min(sum(x!=y for x,y in zip(a,b)) for b in layouts),a))
        layouts.append(pick)
    initial_pool=layouts[:]
    if FAST:
        # One mirrored orientation and both colors per extra training pair.
        # The official matrix, correlation study and final red tests always enumerate all eight.
        import struct
        from binary_games import packhalf
        from formations import mirror
        wide=calibration.boards(rng,128);combos=list(itertools.combinations(wide,2));rng.shuffle(combos)
        sample=[(mirror(a) if rng.randrange(2) else a,mirror(b) if rng.randrange(2) else b) for a,b in combos[:2048]]
        auxiliary=max(32000,n//2)
        g.ensure(sample,auxiliary,'terminal-training-pairs',full=False)
        pairs_file=OUT/'terminal-pairs.bin'
        with pairs_file.with_suffix('.part').open('wb') as f:
            for a,b in sample:
                x=g.games[a,b,auxiliary].result;y=g.games[b,a,auxiliary].result
                f.write(struct.pack('<15s15sIbb',packhalf(a),packhalf(b),auxiliary,x,y))
        pairs_file.with_suffix('.part').replace(pairs_file)
    if cal['use_root']:
        # Broad root labels stay distinct from the terminal-only payoff matrix.
        wide=calibration.boards(rng,128)
        pairs=set()
        while len(pairs)<2048:
            a,b=rng.sample(wide,2);pairs.add(tuple(sorted((a,b))))
        g.ensure(sorted(pairs),cal['root_nodes'],'root-supervision',True)
    complete(g,layouts,n,'initial-matrix')
    rounds=[];avoid=set(layouts)
    for turn in range(1,7):
        checkpoint=OUT/f'round-{turn}.json'
        if checkpoint.exists():
            r=read(checkpoint);assert r['before']==layouts
            layouts+=r['accepted'];rounds.append(r);avoid.update(r['candidates']);continue
        champ,floor,mix,_=solution(g,layouts,n)
        torch.manual_seed(81466+turn)
        model,labels,weak=fit(g,cal,788201+turn)
        gen=Generator().to(DEVICE)
        if turn>1:gen.load_state_dict(torch.load(OUT/f'policy-{turn-1}.pt',map_location=DEVICE,weights_only=True))
        proposal=OUT/f'proposals-{turn}.json'
        if proposal.exists():
            # No re-selection on partially acquired true outcomes.
            data=read(proposal);pure,blend=data['pure'],data['mix'];count=data['considered'];unique=data.get('unique_evaluated')
        else:
            evaluated=set()
            pure,c1=propose(model,gen,[champ],[1.],99127+2*turn,avoid,evaluated)
            blend,c2=propose(model,gen,list(mix),list(map(float,mix.values())),99128+2*turn,avoid|set(pure),evaluated)
            count=c1+c2;unique=len(evaluated)
            torch.save(gen.state_dict(),OUT/f'policy-{turn}.pt')
            write(proposal,dict(pure=pure,mix=blend,considered=count,unique_evaluated=unique,before=layouts,terminal_labels=labels,weak_labels=weak))
        candidates=pure+blend
        g.ensure(((a,champ) for a in pure),n,f'round-{turn}-champ')
        if FAST:
            # Six independent, weighted opponents: eight real games per nomination.
            # The best two then face the whole support before an admission decision.
            sample_rng=random.Random(712980+turn)
            roll=sample_rng.random();targets=list(mix);cum=np.cumsum([float(mix[b]) for b in targets])
            opponents=[targets[min(len(targets)-1,np.searchsorted(cum,(roll+i)/len(blend)))] for i in range(len(blend))]
            sample_rng.shuffle(opponents)
            g.ensure(zip(blend,opponents),n,f'round-{turn}-mix-screen')
            preliminary={a:g.payoff(a,b,n) for a,b in zip(blend,opponents)}
            qualify=sorted(blend,key=lambda a:(-preliminary[a],a))[:2]
        else:
            opponents=[];preliminary={};qualify=blend
        g.ensure(itertools.product(qualify,mix),n,f'round-{turn}-mix')
        pure_score={a:g.payoff(champ,a,n) for a in pure}
        mix_score={a:sum(w*g.payoff(a,b,n) for b,w in mix.items()) for a in qualify}
        # One best response per objective controls matrix cost; every tested label goes back into the model.
        counter=min(pure,key=lambda a:(pure_score[a],a));response=max(qualify,key=lambda a:(mix_score[a],a))
        additions=([counter] if pure_score[counter]<floor else [])+([response] if mix_score[response]>Q(1,2) else [])
        before=layouts[:];layouts.extend(additions);avoid.update(candidates)
        complete(g,layouts,n,f'round-{turn}-matrix')
        r=dict(round=turn,before=before,candidates=candidates,accepted=additions,considered=count,unique_evaluated=unique,terminal_labels=labels,
               weak_labels=weak,champ=champ,floor=str(floor),sample_opponents=opponents,sample_scores={a:str(v) for a,v in preliminary.items()},mix={a:str(w) for a,w in mix.items()},
               pure_scores={a:str(v) for a,v in pure_score.items()},mix_scores={a:str(v) for a,v in mix_score.items()})
        write(checkpoint,r);rounds.append(r)
        print('round',turn,'generated',count,'real candidates',len(candidates),'admitted',len(additions),flush=True)
    # Last round also contributes to the exported predictor.
    model,labels,weak=fit(g,cal,788209);torch.save(model.state_dict(),OUT/'predictor.pt')
    champ,floor,mix,matrix=solution(g,layouts,n)
    import csv
    with (OUT/'matrix.csv').open('w') as stream:
        w=csv.writer(stream);w.writerow(['阵型',*map(name,layouts)])
        for a,row in zip(layouts,matrix):w.writerow([name(a),*map(str,row)])
    lock=dict(champ=champ,floor=str(floor),value='1/2',initial=initial_pool,budget=n,original=champ0,
              rounds=6,labels=labels,weak_labels=weak,formations=[dict(layout=a,id=name(a),p=str(mix.get(a,Q(0))),
              floor=str(min(row))) for a,row in zip(layouts,matrix)])
    write(OUT/'locked.json',lock);return lock
