"""Local eight-worker self-play, MPS distillation and three predeclared paired matches."""
import csv
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'fast/results'
os.environ['JUNQI_UPGRADE_OUT']=str(OUT)
sys.path.insert(0,str(ROOT/'upgrade'))
from trials import GEN3,guarded,run,write
from teacher_openings import build
from fly_search import disk

DATA=ROOT/'build/data'
WEIGHTS=ROOT/'fast/weights'
BOOK=DATA/'fast-book.txt'
CHECK=ROOT/'build/gen4-check'
ARENA=ROOT/'build/fast-arena'
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def cmd(log,args):
    disk()
    t=time.monotonic()
    with (OUT/log).open('w') as fp:guarded(list(map(str,args)),cwd=ROOT,stdout=fp,stderr=subprocess.STDOUT,
        env={**os.environ,'VECLIB_MAXIMUM_THREADS':'1','OMP_NUM_THREADS':'4','OPENBLAS_NUM_THREADS':'1'})
    print(log,round(time.monotonic()-t,2),'seconds',flush=True)
    return time.monotonic()-t
def make(*names):subprocess.run(['make','-s',*names],cwd=ROOT,check=True)
def training(gen):
    weight=WEIGHTS/f'gen{gen}.nnue'
    parent=GEN3 if gen==4 else WEIGHTS/'gen4.nnue'
    info=OUT/f'gen{gen}-trained.json'
    if info.exists():
        spec=json.loads(info.read_text())
        assert sha(weight)==spec['sha256'] and sha(parent)==spec['parent']
        return weight
    raw=DATA/f'fast{gen}.bin'
    rows=3000000 if gen==4 else 4000000
    if not raw.exists():
        cmd(f'gen{gen}-factory.log',[ROOT/'build/fast-factory',parent,raw,rows,5000,10482001 if gen==4 else 20582001,8,BOOK])
    assert raw.stat().st_size==rows*48
    train=raw;pilot_rows=0
    if gen==4 and (DATA/'deep-pilot.bin').exists():
        pilot=DATA/'deep-pilot.bin';pilot_rows=pilot.stat().st_size//48;train=DATA/'fast-train.bin'
        with train.open('wb') as dst:
            for src in (raw,pilot):
                with src.open('rb') as f:shutil.copyfileobj(f,dst)
    predictions=OUT/f'gen{gen}-float.npy'
    elapsed=cmd(f'gen{gen}-train.log',[sys.executable,'-Bu','nnue/train.py',gen,train,weight,'--parent',parent,
              '--epochs',8,'--device','mps','--lr','.0002' if gen==4 else '.00013',
              '--search-mix','.65' if gen==4 else '.70','--float-check',predictions])
    cmd(f'gen{gen}-export.log',[sys.executable,'-B','nnue/check_export.py',weight,train,CHECK,predictions])
    cmd(f'gen{gen}-parity.log',[CHECK,'parity',weight,256,608912+gen])
    write(info,dict(sha256=sha(weight),parent=sha(parent),rows=rows,deep_rows=pilot_rows,raw_sha256=sha(raw),training_sha256=sha(train),training_seconds=elapsed))
    if train!=raw:train.unlink()
    # Keep the two teachers' raw 48-byte records for the Gen 6 replay mixture.
    from fast_report import main as report
    report()
    return weight
def profile(weight):
    with (OUT/'gen5-seconds.csv').open('w') as f:guarded([ROOT/'build/fly-smp-profile',weight,'17','1000','16'],stdout=f,cwd=ROOT)
    rows=list(csv.DictReader((OUT/'gen5-seconds.csv').open()))
    result={}
    for n in ('1','4'):
        rr=[r for r in rows if r['threads']==n]
        result[n]=dict(positions=len(rr),depth=sum(int(r['depth']) for r in rr)/len(rr),
                       nps=sum(int(r['nodes']) for r in rr)/sum(float(r['seconds']) for r in rr))
    write(OUT/'gen5-profile.json',result)
def main():
    OUT.mkdir(exist_ok=True,parents=True);WEIGHTS.mkdir(exist_ok=True,parents=True);DATA.mkdir(exist_ok=True,parents=True)
    disk()
    if not BOOK.exists():build(432301,BOOK)
    make('build/fast-factory','build/gen4-check','build/fast-arena','build/formation-audit','build/fly-smp-profile','build/open-web')
    w4=training(4)
    a=run(ARENA,'s17','gen3','gen4-v3',50,7215591,w4,GEN3)
    w5=training(5)
    b=run(ARENA,'s17','s17','gen5-v4',50,7216691,w5,w4)
    c=run(ARENA,'s17','gen3','gen5-v3',50,7217791,w5,GEN3)
    profile(w5)
    # Shorter independent real matches quantify interactive SMP, with an explicit sample size.
    left=OUT/'smp-play.tsv';right=OUT/'smp-play.moves'
    if not (OUT/'smp-play.json').exists():
        for p in (left,right):p.write_text('')
        guarded([ARENA,'arena',w5,w5,'smp17','s17','100','16','7218891','0',left,right],cwd=ROOT)
        records=right.read_bytes()
        replay=subprocess.check_output([ROOT/'build/formation-audit','audit'],input=records).decode().strip()
        assert 'games=32 ' in replay and 'differences=0' in replay
        rr=[list(map(int,l.split())) for l in left.read_text().splitlines()]
        wins=sum(r[1]==r[2] for r in rr);draws=sum(r[2]<0 for r in rr)
        write(OUT/'smp-play.json',dict(games=len(rr),ms=100,wins=wins,draws=draws,losses=32-wins-draws,audit=replay))
    write(OUT/'playing.json',dict(generation=5,sha256=sha(w5),method='smp17',
        gen4_v3=a['score'],gen5_v4=b['score'],gen5_v3=c['score']))
    from fast_report import main as report
    report()
    cmd('finals.log',[sys.executable,'-Bu','flywheel/finals.py','--fast'])
    cmd('web.log',[sys.executable,'-B','fast/web_check.py'])
    report()
if __name__=='__main__':
    import fcntl
    OUT.mkdir(exist_ok=True,parents=True)
    with (OUT/'run.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        main()
