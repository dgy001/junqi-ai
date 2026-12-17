"""Five root-only selection rounds, 36 real pairings, and an independent root-guided red team."""
import csv
import itertools
import random
import sys
import time
from fractions import Fraction as Q

from binary_games import Games
from games4 import BINARY, FAST, OUT, ROOT, WEIGHT, read, sha, write
from equilibrium import solve
from formations import STOCK, name
from red_team import sample
from neural import DEVICE, Generator, PairNet, propose, torch

FINAL=ROOT/'fast/finals'
ROOT_NODES=150000
MATCH_NODES=64000

def rank_roots(g, boards, opponents, weights, stage):
    g.ensure(itertools.product(boards,opponents),ROOT_NODES,stage,root=True)
    return {a:sum(float(w)*g.root_score(a,b,ROOT_NODES) for b,w in zip(opponents,weights)) for a in boards}

def select(g,old):
    legacy=read(OUT/'locked.json')
    support=sorted((r for r in legacy['formations'] if Q(r['p'])),key=lambda r:-Q(r['p']))
    anchors=list(dict.fromkeys([old]+[r['layout'] for r in support[:3]]))
    model=PairNet().to(DEVICE)
    model.load_state_dict(torch.load(OUT/'predictor.pt',map_location=DEVICE,weights_only=True));model.eval()
    gen=Generator().to(DEVICE)
    gen.load_state_dict(torch.load(OUT/'policy-6.pt',map_location=DEVICE,weights_only=True))
    used={r['layout'] for r in legacy['formations']}
    scores={};rounds=[];lead=old
    for turn in range(5):
        opponents=list(dict.fromkeys([lead,*anchors]))
        choices,count=propose(model,gen,opponents,[1/len(opponents)]*len(opponents),451381+turn,used)
        used.update(choices)
        values=rank_roots(g,choices,anchors,[1/len(anchors)]*len(anchors),f'sprint-round-{turn+1}')
        scores.update(values);lead=max(scores,key=scores.get)
        rounds.append(dict(round=turn+1,generated=count,root_scores=values))
        print('root-only round',turn+1,'samples',count,'leader',name(lead),flush=True)
    top=sorted(scores,key=lambda a:(-scores[a],a))[:8]
    assert len(set(top+[old]))==9
    result=dict(anchors=anchors,rounds=rounds,top=top,old=old,network=sha(OUT/'predictor.pt'),policy=sha(OUT/'policy-6.pt'))
    write(FINAL/'selection.json',result)
    return result

def final_matrix(g,sel):
    boards=sel['top']+[sel['old']]
    pairs=list(itertools.combinations(boards,2));assert len(pairs)==36
    g.ensure(pairs,MATCH_NODES,'sprint-final')
    m=[[Q(1,2) if a==b else g.payoff(a,b,MATCH_NODES) for b in boards] for a in boards]
    assert all(m[i][j]+m[j][i]==1 for i in range(9) for j in range(9))
    p,value=solve(m);assert value==Q(1,2)
    k=max(range(9),key=lambda i:(min(m[i]),sum(sorted(m[i])[:3]),sum(m[i]),boards[i]))
    with (FINAL/'matrix.csv').open('w') as f:
        w=csv.writer(f);w.writerow(['阵型',*map(name,boards)])
        for a,row in zip(boards,m):w.writerow([name(a),*map(str,row)])
    locked=dict(champ=boards[k],floor=str(min(m[k])),value=str(value),rounds=5,budget=MATCH_NODES,
                original=sel['old'],formations=[dict(layout=a,id=name(a),p=str(w),floor=str(min(row))) for a,w,row in zip(boards,p,m)])
    write(FINAL/'locked.json',locked);return locked

def nominate(g,champ,mix,exclusions):
    rng=random.Random(8197351);nom=[]
    for label,opps in [('single',{champ:Q(1)}),('mix',mix)]:
        table=[[1.]*30 for _ in STOCK];seen=set();pool=[]
        for epoch in range(3):
            batch=[]
            while len(batch)<24:
                a=sample(rng,table)
                if a in seen or a in exclusions:continue
                seen.add(a);batch.append(a)
            rivals=rng.choices(list(opps),weights=list(map(float,opps.values())),k=2) if len(opps)>1 else list(opps)
            score=rank_roots(g,batch,rivals,[1/len(rivals)]*len(rivals),'sprint-red-search')
            elite=sorted(batch,key=lambda a:-score[a])[:4]
            pool.extend(elite)
            table=[[.4*table[k][s]+.6*(.5+3*sum(ord(a[s])-65==k for a in elite)) for s in range(30)] for k in range(12)]
        score=rank_roots(g,pool,list(opps),list(opps.values()),'sprint-red-roots')
        ranked=sorted(pool,key=lambda a:(-score[a],a))
        nom.extend([a for a in ranked if a not in nom][:1 if label=='single' else 2])
    assert len(set(nom))==3
    write(FINAL/'red-nominations.json',dict(seed=8197351,boards=nom));return nom

def audit_red(g,locked,nom,mix):
    champ=locked['champ'];old=locked['original']
    rivals=set(mix)|{champ}
    g.ensure(itertools.product(sorted(rivals),nom),MATCH_NODES,'sprint-red-final')
    rows=[]
    for b in nom:
        wdl=[sum(w*Q(g.wdl(a,b,MATCH_NODES)[i],8) for a,w in mix.items()) for i in range(3)]
        rows.append(dict(id=name(b),enemy=b,pure_wdl=g.wdl(champ,b,MATCH_NODES),pure=str(g.payoff(champ,b,MATCH_NODES)),mix_wdl=list(map(str,wdl)),mix=str(wdl[0]+wdl[1]/2)))
    old_vs=lambda a:Q(1,2) if a==old else g.payoff(old,a,MATCH_NODES)
    worst=min(rows,key=lambda r:Q(r['pure']))
    result=dict(seed=8197351,budget=MATCH_NODES,rows=rows,worst_enemy=worst['enemy'],worst_single=worst['pure'],
        worst_mix=str(min(Q(r['mix']) for r in rows)),old_vs_new_single=g.wdl(old,champ,MATCH_NODES) if old!=champ else None,
        old_vs_new_mix=str(sum(w*old_vs(a) for a,w in mix.items())),games=8*3*len(rivals))
    write(FINAL/'red.json',result);return result

def main():
    assert FAST
    FINAL.mkdir(exist_ok=True)
    started=FINAL/'start.json'
    if not started.exists():write(started,dict(time=time.time()))
    g=Games()
    original=read(ROOT/'oracle/results/locked.json')['champ'];assert name(original)=='ef5ebf3c67'
    get=lambda f,run:read(FINAL/f) if (FINAL/f).exists() else run()
    sel=get('selection.json',lambda:select(g,original))
    locked=get('locked.json',lambda:final_matrix(g,sel))
    mix={r['layout']:Q(r['p']) for r in locked['formations'] if Q(r['p'])}
    ns=FINAL/'red-nominations.json'
    nom=read(ns)['boards'] if ns.exists() else nominate(g,locked['champ'],mix,{r['layout'] for r in locked['formations']})
    red=get('red.json',lambda:audit_red(g,locked,nom,mix))
    write(FINAL/'deployment.json',dict(weights=sha(WEIGHT),binary=sha(BINARY),search='smp17',league_search='s17',locked_sha256=sha(FINAL/'locked.json'),red_sha256=sha(FINAL/'red.json'),worst_mix=red['worst_mix']))
    print('final nine and three independent red opponents done',flush=True)
if __name__=='__main__':main()
