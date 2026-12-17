"""Independent categorical cross-entropy best responses; no access to the trained proposal networks."""
import itertools
import random
from fractions import Fraction as Q
from games4 import FAST,OUT,ROOT,read,write
from formations import STOCK,name
from red_team import sample

def run(g,cal,locked):
    n=locked['budget'];deep=2*n
    targets={r['layout']:Q(r['p']) for r in locked['formations'] if Q(r['p'])}
    champ=locked['champ'];seed=381950321;rng=random.Random(seed)
    # The optimizer may see the two announced opponents, never league labels or generator weights.
    reserve=set(targets)|{champ};qual=OUT/'red-nominations.json'
    if not qual.exists():
        wings=[];epochs=[]
        for label,opps in [('single',{champ:Q(1)}),('mixed',targets)]:
            table=[[1.]*30 for _ in STOCK];archive={}
            for epoch in range(3):
                batch=[];size=96 if cal['use_root'] else 16
                while len(batch)<size:
                    a=sample(rng,table)
                    if a not in reserve and a not in archive and a not in batch:batch.append(a)
                # Fresh systematic opponent samples for guidance; final qualification uses all opponents.
                if label=='single':sampled=[champ]
                else:sampled=rng.choices(list(opps),weights=list(map(float,opps.values())),k=2)
                root=cal['use_root'];budget=cal['root_nodes'] if root else max(32000,n//2) if FAST else n
                g.ensure(itertools.product(batch,dict.fromkeys(sampled)),budget,f'red-{label}-{epoch}',root=root)
                def objective(a):
                    if root:return sum(g.root_score(a,b,budget) for b in sampled)/len(sampled)
                    return sum(float(g.payoff(a,b,budget)) for b in sampled)/len(sampled)
                values={a:objective(a) for a in batch};archive.update(values)
                elite=sorted(values,key=lambda a:(-values[a],a))[:max(4,size//8)]
                table=[[.4*table[k][s]+.6*(.5+12*sum(ord(a[s])-65==k for a in elite)/len(elite)) for s in range(30)] for k in range(12)]
                epochs.append(dict(target=label,epoch=epoch+1,count=size,best=max(values.values()),guidance='root' if root else 'terminal'))
            finalists=sorted(archive,key=lambda a:(-archive[a],a))[:8]
            g.ensure(itertools.product(finalists,opps),n,'red-qualification-'+label)
            q={a:sum(w*g.payoff(a,b,n) for b,w in opps.items()) for a in finalists}
            wings+=sorted(q,key=lambda a:(-q[a],a))[:3]
        write(qual,dict(seed=seed,budget=n,epochs=epochs,finalists=list(dict.fromkeys(wings))))
    finalists=read(qual)['finalists']
    old=read(ROOT/'oracle/results/locked.json')
    old_mix={r['layout']:Q(r['p']) for r in old['formations'] if Q(r['p'])}
    g.ensure(itertools.product(set(targets)|set(old_mix)|{champ,old['champ']},finalists),deep,'red-deep-final')
    g.ensure(((old['champ'],b) for b in set(targets)|{champ}),deep,'old-champ-deep')
    def mix_wdl(mix,b):
        return [sum(w*Q(g.wdl(a,b,deep)[i],8) for a,w in mix.items()) for i in range(3)]
    rows=[]
    for b in finalists:
        new=mix_wdl(targets,b);older=mix_wdl(old_mix,b);pure=g.wdl(champ,b,deep)
        rows.append(dict(enemy=b,id=name(b),pure_wdl=pure,pure=str(g.payoff(champ,b,deep)),
             mix_wdl=list(map(str,new)),mix=str(new[0]+new[1]/2),
             old_pure=str(g.payoff(old['champ'],b,deep)),old_mix=str(older[0]+older[1]/2)))
    worst=min(rows,key=lambda r:(Q(r['pure']),Q(r['mix'])))
    result=dict(seed=seed,budget=deep,rows=rows,worst_enemy=worst['enemy'],
        worst_single=str(min(Q(r['pure']) for r in rows)),worst_mix=str(min(Q(r['mix']) for r in rows)),
        old_single_same_test=str(min(Q(r['old_pure']) for r in rows)),old_mix_same_test=str(min(Q(r['old_mix']) for r in rows)),
        old_vs_new_single=g.wdl(old['champ'],champ,deep),
        old_vs_new_mix=str(sum(w*g.payoff(old['champ'],a,deep) for a,w in targets.items())))
    write(OUT/'red.json',result)
    return result
