"""Append-only binary Gen 5 labels and referee-audited transcripts."""
from typing import NamedTuple
from fractions import Fraction as Q
import os
import struct
import subprocess
import tempfile
import zlib
from games4 import ROOT,OUT,BINARY,WEIGHT,read,write,sha,disk,guarded,valid,canonical,orientations

class Root(NamedTuple):
    score:int
    depth:int
    nodes:int
    seconds:float
class Game(NamedTuple):
    result:int
    plies:int
    nodes:int
    depth:int
    seconds:float
# Each compact header embeds both layouts, budget, root stats and optional terminal stats.
HEADER=struct.Struct('<15s15sIhBIQbHIIQ')
FRAME=struct.Struct('<II')
def packhalf(board):
    nib=[15 if c=='.' else ord(c)-65 for c in board]
    return bytes(x|(y<<4) for x,y in zip(nib[::2],nib[1::2]))
def unpackhalf(buf):
    return ''.join('.' if n==15 else chr(65+n) for b in buf for n in (b&15,b>>4))

class Games:
    def __init__(self,out=OUT,binary=BINARY,weight=WEIGHT,manifest=None,kernel="s17"):
        disk()
        manifest=read(ROOT/'fast/results/playing.json') if manifest is None else manifest
        assert manifest['sha256']==sha(weight)
        self.out=out;self.binary=binary;self.weight=weight;self.kernel=kernel
        out.mkdir(parents=True,exist_ok=True)
        self.path=out/f"gen{manifest['generation']}-games.bin"
        spec=dict(weights=sha(weight),binary=sha(binary),search=kernel,workers=8,format=1)
        if (out/'engine.json').exists():assert read(out/'engine.json')==spec
        else:write(out/'engine.json',spec)
        self.root={};self.games={}
        if self.path.exists():
            with self.path.open('r+b') as src:
                while True:
                    offset=src.tell();frame=src.read(FRAME.size)
                    if not frame:break
                    if len(frame)<FRAME.size:src.truncate(offset);break
                    size,crc=FRAME.unpack(frame);assert HEADER.size<=size<=HEADER.size+2046
                    data=src.read(size)
                    if len(data)<size:src.truncate(offset);break
                    assert zlib.crc32(data)==crc;self.index(data)
    def index(self,data):
        a,b,n,score,rd,rn,rus,v,plies,nodes,ds,us=HEADER.unpack_from(data)
        key=(unpackhalf(a),unpackhalf(b),n)
        assert len(data)==HEADER.size+2*plies
        self.root[key]=Root(score,rd,rn,rus/1e6)
        if v!=-2:self.games[key]=Game(v,plies,nodes,ds,us/1e6)
    def ensure(self,pairs,budget,stage,root=False,full=True):
        wanted=dict.fromkeys((r,t,budget) for a,b in pairs for r,t,_ in orientations(a,b,full))
        known=self.root if root else self.games
        todo=[k for k in wanted if k not in known]
        if not todo:return
        # A deeper game may take far longer than its seven concurrent peers.
        # Queue twelve games per worker before draining the batch for replay.
        size=512 if root else 96
        for first in range(0,len(todo),size):
            disk();chunk=todo[first:first+size]
            assert all(valid(a) and valid(b) for a,b,_ in chunk)
            maximum_append=len(chunk)*(FRAME.size+HEADER.size+(0 if root else 2046))
            if self.path.exists() and self.path.stat().st_size+maximum_append>500*1024**2:raise RuntimeError('binary reaches 500 MiB cap')
            used=sum(p.stat().st_blocks*512 for p in ROOT.rglob('*') if p.is_file())
            if used+1024**2>=1536*1024**2:raise RuntimeError('project reaches 1.5 GiB cap')
            with tempfile.TemporaryFile('w+',dir=self.out) as inp,tempfile.TemporaryFile('w+',dir=self.out) as out:
                for i,(r,t,n) in enumerate(chunk):print(i,r,t,n,file=inp)
                inp.seek(0);guarded([self.binary,self.weight,self.kernel,'root' if root else 'full'],stdin=inp,stdout=out,cwd=ROOT)
                out.seek(0);rows=out.read().splitlines()
            binary=[];replays=[];seen=set()
            for row in rows:
                meta,*rest=row.split('\t');i,score,d,rn,rs,secs,ds=meta.split();i=int(i)
                assert i not in seen;seen.add(i)
                a,b,n=chunk[i];v=-2;plies=nodes=0;moves=b''
                if not root:
                    transcript,=rest;rid,r,t,ns,v,plies,nodes,*actions=transcript.split()
                    assert (int(rid),r,t,int(ns))==(i,a,b,n)
                    v,plies,nodes=map(int,(v,plies,nodes));assert len(actions)==plies and v in (-1,0,1)
                    moves=struct.pack(f'<{plies}H',*map(int,actions));replays.append(transcript)
                data=HEADER.pack(packhalf(a),packhalf(b),n,int(score),int(d),int(rn),round(float(rs)*1e6),
                                 v,plies,nodes,int(ds),round(float(secs)*1e6))+moves
                binary.append(data)
            assert len(seen)==len(chunk)
            if replays:
                audit=subprocess.check_output([ROOT/'build/formation-audit','audit'],input='\n'.join(replays)+'\n',text=True)
                assert f'games={len(chunk)} ' in audit and 'differences=0' in audit
                with (self.out/'referee.log').open('a') as log:print(stage,budget,audit.strip(),file=log)
            with self.path.open('ab') as f:
                for data in binary:f.write(FRAME.pack(len(data),zlib.crc32(data)));f.write(data)
                f.flush();os.fsync(f.fileno())
            for data in binary:self.index(data)
        print(stage,'root' if root else 'full',len(todo),flush=True)
    def wdl(self,a,b,n):
        v=[(self.games[r,t,n].result,c) for r,t,c in orientations(a,b,True)]
        return sum(x==c for x,c in v),sum(x==-1 for x,_ in v),sum(x==1-c for x,c in v)
    def payoff(self,a,b,n):
        w,d,l=self.wdl(a,b,n);return Q(2*w+d,2*(w+d+l))
    def root_score(self,a,b,n):
        return sum((1-2*c)*self.root[r,t,n].score for r,t,c in orientations(a,b,True))/8
    def all_pairs(self,n,root=False):
        k=self.root if root else self.games
        pairs={tuple(sorted((canonical(r),canonical(t)))) for r,t,b in k if b==n}
        return [(a,b,self.root_score(a,b,n) if root else float(self.payoff(a,b,n))) for a,b in sorted(pairs)
                if a!=b and all((r,t,n) in k for r,t,_ in orientations(a,b,True))]
