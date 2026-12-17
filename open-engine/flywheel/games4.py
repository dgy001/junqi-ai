"""Audited Gen 4 outcomes and root labels have separate types and a pinned engine identity."""
import hashlib
import itertools
import json
import sqlite3
import subprocess
import sys
import tempfile
import zlib
from fractions import Fraction
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'upgrade'),str(ROOT/'oracle')]
from trials import guarded, write
from fly_search import disk
from formations import canonical,valid
from games import orientations

FAST='--fast' in sys.argv
OUT=ROOT/('fast/formations' if FAST else 'flywheel/results')
BINARY=ROOT/'build/fly-matches'
WEIGHT=ROOT/('fast/weights/gen5.nnue' if FAST else 'upgrade/weights/gen4.nnue')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def read(p):return json.loads(p.read_text())

class Games4:
    def __init__(self):
        disk();gate=read(ROOT/'upgrade/results/fly-nnue-gate.json')
        if not gate['measured_advantage']:raise ValueError('candidate did not beat the original engine in the official match')
        assert sha(WEIGHT)==gate['sha256'] and gate['options']==21
        OUT.mkdir(parents=True,exist_ok=True)
        manifest=OUT/'engine.json'
        spec=dict(binary=sha(BINARY),weights=sha(WEIGHT),search='s21',workers=4)
        if manifest.exists():assert read(manifest)==spec
        else:write(manifest,spec)
        self.db=sqlite3.connect(OUT/'games.sqlite3')
        self.db.execute('create table if not exists games(red text,blue text,budget int,result int,ply int,nodes int,root int,rd int,rn int,rs real,seconds real,depthsum int,stage text,moves blob,primary key(red,blue,budget)) without rowid')
        self.db.execute('create table if not exists roots(red text,blue text,budget int,score int,depth int,nodes int,seconds real,stage text,primary key(red,blue,budget)) without rowid')

    def ensure(self,pairs,budget,stage,root=False):
        wanted=dict.fromkeys((a,b) for x,y in pairs for a,b,_ in orientations(x,y,True))
        table='roots' if root else 'games'
        todo=[]
        for a,b in wanted:
            assert valid(a) and valid(b)
            if self.db.execute(f'select 1 from {table} where red=? and blue=? and budget=?',(a,b,budget)).fetchone() is None:
                todo.append((a,b))
        # Commit after every few matches. Root-only batches are cheap and can be larger.
        size=256 if root else 16
        for start in range(0,len(todo),size):
            disk();chunk=todo[start:start+size]
            used=sum(p.stat().st_blocks*512 for p in ROOT.rglob('*') if p.is_file())
            if used+1024**2>=1536*1024**2:raise RuntimeError('open-game directory near 1.5 GiB')
            with tempfile.TemporaryFile('w+') as stdin,tempfile.TemporaryFile('w+') as stdout:
                for i,(r,b) in enumerate(chunk):print(i,r,b,budget,file=stdin)
                stdin.seek(0)
                guarded([BINARY,WEIGHT,'s21','root' if root else 'full'],stdin=stdin,stdout=stdout,cwd=ROOT)
                stdout.seek(0);rows=stdout.read().splitlines()
            records=[];rootrows=[];games=[];seen=set()
            for line in rows:
                meta,*tail=line.split('\t')
                i,score,depth,nodes,rs,secs,ds=meta.split()
                k=int(i);a,b=chunk[k];assert k not in seen;seen.add(k)
                rootrows.append((a,b,budget,int(score),int(depth),int(nodes),float(rs),stage))
                if not root:
                    text,=tail;rid,r,t,n,v,ply,total,_=text.split(' ',7)
                    assert int(rid)==k and (r,t,int(n))==(a,b,budget)
                    records.append(text)
                    games.append((a,b,budget,int(v),int(ply),int(total),int(score),int(depth),int(nodes),
                                  float(rs),float(secs),int(ds),stage,zlib.compress(text.encode())))
            assert len(seen)==len(chunk)
            if records:
                audit=subprocess.check_output([ROOT/'build/formation-audit','audit'],text=True,input='\n'.join(records)+'\n').strip()
                assert f'games={len(records)} ' in audit and 'differences=0' in audit
                with (OUT/'referee.log').open('a') as stream:print(stage,budget,audit,file=stream)
            with self.db:
                self.db.executemany('insert or ignore into roots values(?,?,?,?,?,?,?,?)',rootrows)
                self.db.executemany('insert into games values(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',games)
        if todo:print(stage,table,len(todo),flush=True)
    def wdl(self,a,b,n):
        w=d=l=0
        for r,t,c in orientations(a,b,True):
            x=self.db.execute('select result from games where red=? and blue=? and budget=?',(r,t,n)).fetchone()
            if x is None:raise ValueError('incomplete color/mirror enumeration')
            w+=x[0]==c;d+=x[0]==-1;l+=x[0]==1-c
        return w,d,l
    def payoff(self,a,b,n):
        w,d,l=self.wdl(a,b,n);return Fraction(2*w+d,2*(w+d+l))
    def root_score(self,a,b,n):
        scores=[]
        for r,t,c in orientations(a,b,True):
            x=self.db.execute('select score from roots where red=? and blue=? and budget=?',(r,t,n)).fetchone()
            if x is None:raise ValueError('missing root label')
            scores.append((1-2*c)*x[0])
        return sum(scores)/len(scores)
    def all_pairs(self,n,root=False):
        table='roots' if root else 'games'
        pairs={tuple(sorted(map(canonical,(r,b)))) for r,b in self.db.execute(f'select red,blue from {table} where budget=?',(n,))}
        known=set(self.db.execute(f'select red,blue from {table} where budget=?',(n,)))
        complete=[(a,b) for a,b in sorted(pairs) if a!=b and all((r,t) in known for r,t,_ in orientations(a,b,True))]
        return [(a,b,self.root_score(a,b,n) if root else float(self.payoff(a,b,n))) for a,b in complete]
