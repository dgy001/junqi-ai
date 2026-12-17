"""Loopback-only game service. AI's blind arrangement stays server-side until the reveal."""
import argparse
import atexit
import json
import os
import hashlib
import random
import secrets
import subprocess
import sys
import time
import webbrowser
from fractions import Fraction
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'oracle'))
from formations import assemble, initial, valid, mirror
WEB=Path(__file__).parent
ENGINE=ROOT/'build/open-web'
WEIGHT=ROOT/'nnue/weights/gen3.nnue'
ORACLE=json.loads((ROOT/'oracle/results/locked.json').read_text())
RNG=random.SystemRandom()
GAMES={}
NAMES='炸弹 军旗 工兵 排长 连长 营长 团长 旅长 师长 军长 司令 地雷'.split()
def coord(s):return 'ABCDE'[s%5]+str(s//5+1)
GEN6=ROOT/'gen6/results'
GEN7=ROOT/'gen7/results'
GEN8=ROOT/'gen8/pure/results'
P6=GEN7/'pillar6'
P7=GEN7/'pillar7'
P9=GEN7/'pillar9'
PILLAR_BUNDLES=(P6/'releases',P7/'releases',P9/'releases')
def passed_challenge(result):
    """Both types of P9 admission require their own complete challenge."""
    if not result or result.get('passed') is not True:return False
    short=result['short']
    checks=result['confirmations']
    if (short['status']!='H1' or short['llr']<2.944 or not 0<short['n']<=1536
            or short['n']%2 or not checks):return False
    if len(checks)!=(2 if .465<=checks[0]['score']<.5 else 1):return False
    if any(r['status']!='fixed' or r['n']!=128 for r in checks):return False
    for game in [short,*checks]:
        ref=game['referee_audit']
        wins,draws,losses=game['wdl']
        if (ref['referee_errors'] or ref['games']!=game['n'] or ref['wdl']!=game['wdl']
                or wins+draws+losses!=game['n'] or game['score']!=(wins+draws/2)/game['n']):return False
    return sum(r['score'] for r in checks)>=.5*len(checks)

def p9_label(weight):
    rec=json.loads((weight.parent/'admission.json').read_text())
    return '明棋 P7 · P9 布阵' if rec['search']=='p7' else '明棋 P9'

def pillar_release(base):
    """Resolve a single immutable release. Existing games keep their own paths."""
    pointer=base/'active.json'
    if not pointer.exists() or os.environ.get('JUNQI_GEN7_PREVIEW')=='1':
        return None
    digest=json.loads(pointer.read_text())['admission_sha256']
    if len(digest)!=64 or any(c not in '0123456789abcdef' for c in digest):
        raise RuntimeError(f'{base.name} 发布编号无效。')
    folder=base/'releases'/digest
    gate=(folder/'admission.json').read_bytes()
    if hashlib.sha256(gate).hexdigest()!=digest:
        raise RuntimeError(f'{base.name} 验收文件校验失败。')
    record=json.loads(gate)
    files={'web':folder/'web','weights':folder/'candidate.nnue',
           'locked_sha256':GEN7/'locked.json','red_sha256':GEN7/'red.json'}
    if base==P9:
        previous=pillar_release(P7)
        if not previous or record.get('parent_admission')!=previous.parent.name:
            raise RuntimeError('P9 对照版本校验失败。')
        previous_gate=json.loads((previous.parent/'admission.json').read_text())
        if record.get('baseline')!='P7 07proof' or record.get('right_lib')!=previous_gate['engine']:
            raise RuntimeError('P9 挑战对手校验失败。')
        if record.get('search')=='p7':
            if not record.get('policy') or any(record[k]!=previous_gate[k] for k in ('engine','weights','web')):
                raise RuntimeError('P7 走棋程序与布阵版本不匹配。')
        elif not passed_challenge(record.get('search_gate')) or record['search_gate']['candidate']!=record['weights']:
            raise RuntimeError('P9 走棋验收失败。')
        if record.get('policy'):
            if (not passed_challenge(record.get('blind_gate')) or record['blind_gate']['candidate']!=record['weights']
                    or record['blind_gate']['policy']!=record['policy']):
                raise RuntimeError('P9 布阵验收失败。')
            files['policy']=folder/'formations.json'
    if (record.get('passed') is not True or record.get('kernel')!='smp17'
            or record.get('architecture')!='P3D_256_L16_L16'
            or any(hashlib.sha256(path.read_bytes()).hexdigest()!=record[key] for key,path in files.items())):
        raise RuntimeError(f'{base.name} 引擎、权重或阵库校验失败。')
    if base==P7 and (record.get('baseline')!='P6 precision' or record.get('short',{}).get('status')!='H1'):
        raise RuntimeError('P7 正式挑战验收失败。')
    return files['weights']

def p6_release():return pillar_release(P6)

def gen7_release():
    manifest=(GEN7/('ready-to-test.json' if os.environ.get('JUNQI_GEN7_PREVIEW')=='1' else 'deployment.json')).resolve()
    base=manifest.parent
    if not manifest.is_file():return None
    record=json.loads(manifest.read_text())
    files={'weights':base/'candidate.nnue','locked_sha256':GEN7/'locked.json','red_sha256':GEN7/'red.json'}
    gate=json.loads((base/'admission.json').read_text())
    if (not gate['passed'] or gate['sha256']!=record['weights'] or record['kernel']!='smp'+gate['kernel'][1:]
            or any(hashlib.sha256(p.read_bytes()).hexdigest()!=record[k] for k,p in files.items())):
        raise RuntimeError('Gen 7 验收文件校验失败。')
    return record
def gen8_release():
    name='ready-to-test.json' if os.environ.get('JUNQI_GEN8_PREVIEW')=='1' else 'deployment.json'
    manifest=GEN8/name
    if not manifest.exists():return None
    record=json.loads(manifest.read_text());gate=json.loads((GEN8/'admission.json').read_text())
    weight=GEN8/'candidate.nnue'
    files={'weights':weight,'locked_sha256':GEN8/'locked.json','red_sha256':GEN8/'red.json'}
    if (not gate['validated_for_play'] or gate['architecture']!='piece-square-screlu' or record['generation']!=8 or record['weights']!=gate['sha256']
            or record['architecture']!=gate['architecture'] or record['kernel']!='smp'+gate['kernel'][1:]
            or any(hashlib.sha256(p.read_bytes()).hexdigest()!=record[k] for k,p in files.items())):
        raise RuntimeError('Gen 8 验收文件校验失败。')
    return record,weight
def active_engine(version='latest'):
    if version=='latest':
        weight=pillar_release(P9)
        if weight:return p9_label(weight)+' · 四核','smp17',weight
    if version in ('latest','p7'):
        weight=pillar_release(P7)
        if weight:return '明棋 P7 · 四核','smp17',weight
        if version=='p7':raise ValueError('明棋 P7 暂不可用。')
    if version in ('latest','p6'):
        weight=p6_release()
        if weight:return '明棋 P6 · 四核','smp17',weight
        if version=='p6':raise ValueError('明棋 P6 暂不可用。')
    latest=gen8_release() if version=='gen8' else None
    if version=='gen8' and not latest:raise ValueError('Gen 8 暂不可用。')
    if latest:
        release,weight=latest
        return 'Gen 8 · 四核',release['kernel'],weight
    release=gen7_release()
    if release:return 'Gen 7 · 四核',release['kernel'],GEN7/'candidate.nnue'
    manifest=GEN6/('ready-to-test.json' if os.environ.get('JUNQI_GEN6_PREVIEW')=='1' else 'deployment.json')
    if manifest.is_file():
        record=json.loads(manifest.read_text())
        generation=record.get('generation',6)
        if generation not in (5,6):raise RuntimeError('未知引擎版本。')
        path=GEN6/'candidate.nnue' if generation==6 else ROOT/'fast/weights/gen5.nnue'
        if (hashlib.sha256(path.read_bytes()).hexdigest()!=record['weights']
                or hashlib.sha256((GEN6/'locked.json').read_bytes()).hexdigest()!=record['locked_sha256']
                or hashlib.sha256((GEN6/'red.json').read_bytes()).hexdigest()!=record['red_sha256']):
            raise RuntimeError('Gen 6 验收文件校验失败。')
        return f'Gen {generation} · 四核','smp17',path
    playing=ROOT/'fast/results/playing.json'
    if playing.exists():
        record=json.loads(playing.read_text())
        path=ROOT/'fast/weights/gen5.nnue'
        if record['generation']!=5 or hashlib.sha256(path.read_bytes()).hexdigest()!=record['sha256']:
            raise RuntimeError('Gen 5 权重校验失败。')
        return 'Gen 5 · 四核','smp17',path
    results=ROOT/'upgrade/results'
    latest=results/'fly-search-gate.json'
    if latest.exists():
        search=json.loads(latest.read_text())
        if search.get('locked') or search.get('passed'):
            flags=search['options']
            label='Gen 3 估值';weight=WEIGHT
            trained=results/'fly-nnue-gate.json'
            if trained.exists():
                net=json.loads(trained.read_text())
                if net.get('measured_advantage',net['passed']) and net['options']==flags:
                    path=ROOT/'upgrade/weights'/net['filename']
                    if hashlib.sha256(path.read_bytes()).hexdigest()!=net['sha256']:raise RuntimeError('验收权重校验失败。')
                    weight=path;label='Gen 4'
            smp=results/'fly-smp-gate.json'
            parallel=json.loads(smp.read_text()) if smp.exists() else {}
            multi=parallel.get('options')==flags and parallel.get('enabled_for_play')
            return label+(' · 四核' if multi else ' · 新搜索'),('smp' if multi else 's')+str(flags),weight
    gate=results/'search-gate.json'
    if gate.exists():
        accepted=json.loads(gate.read_text())
        if accepted['passed']:
            net=results/'nnue-gate.json'
            if net.exists():
                trained=json.loads(net.read_text())
                if trained['passed']:
                    return 'Gen 4', 's'+str(accepted['options']), ROOT/'upgrade/weights'/trained['filename']
            return 'Gen 3 估值 · 新搜索','s'+str(accepted['options']),WEIGHT
    return 'Gen 3 估值 · LMR','s1',WEIGHT

def active_formations(weight):
    if weight.parent.parent==P9/'releases' and json.loads((weight.parent/'admission.json').read_text()).get('policy'):
        return json.loads((weight.parent/'formations.json').read_text()),'P9'
    if weight.parent==GEN8:return json.loads((GEN8/'locked.json').read_text()),'Gen 8'
    if weight==GEN7/'candidate.nnue' or weight.parent.parent in PILLAR_BUNDLES:return json.loads((GEN7/'locked.json').read_text()),'Gen 7'
    manifest=GEN6/('ready-to-test.json' if os.environ.get('JUNQI_GEN6_PREVIEW')=='1' else 'deployment.json')
    if manifest.is_file() and json.loads(manifest.read_text())['weights']==hashlib.sha256(weight.read_bytes()).hexdigest():
        return json.loads((GEN6/'locked.json').read_text()),'跨流派'
    fast=weight==ROOT/'fast/weights/gen5.nnue'
    root=ROOT/('fast/finals' if fast else 'flywheel/results')
    if weight!=WEIGHT and (root/'deployment.json').exists():
        record=json.loads((root/'deployment.json').read_text())
        locked=root/'locked.json'
        if (hashlib.sha256(weight.read_bytes()).hexdigest()==record['weights']
            and hashlib.sha256(locked.read_bytes()).hexdigest()==record['locked_sha256']):
            return json.loads(locked.read_text()),('Gen 5' if fast else 'Gen 4')
    return ORACLE,'Gen 3'
def pick(style,oracle):
    if style=='champ':a=oracle['champ']
    else:
        rows=[r for r in oracle['formations'] if Fraction(r['p'])>0]
        a=RNG.choices([r['layout'] for r in rows],[float(Fraction(r['p'])) for r in rows])[0]
    return a if RNG.randrange(2) else mirror(a)
def close(g):
    p=g.get('proc')
    if p:
        p.stdin.close()
        try:p.wait(1)
        except subprocess.TimeoutExpired:p.kill();p.wait()
def prune():
    for key,g in list(GAMES.items()):
        if time.monotonic()-g['seen']>6*3600:close(GAMES.pop(key))
def receive(g,observe=None):
    line=g['proc'].stdout.readline()
    if not line:raise RuntimeError('本机走棋程序中断，请重新开局。')
    data=json.loads(line)
    while 'update' in data:
        if observe:observe(data)
        line=g['proc'].stdout.readline()
        if not line:raise RuntimeError('搜索程序中断。')
        data=json.loads(line)
    if 'error' in data:raise ValueError(data['error'])
    if 'state' in g and data['ply']==g['state']['ply']+1:
        f,t=data['last'];board=g['state']['board'];pc=board[f];other=board[t]
        g.setdefault('history',[]).append(f"{data['ply']}　{'红' if pc>0 else '蓝'}{NAMES[abs(pc)-1]}　{coord(f)} → {coord(t)}"+
                                          ('　碰'+NAMES[abs(other)-1] if other else ''))
    if 'analysis' in data:g['analysis']=data['analysis']
    g['state']=data
def snapshot(g):
    base=dict(id=g['id'],human=g['human'],phase=g['phase'],engine=g['label'],formation_generation=g['formation_generation'],revision=g['revision'])
    base['version']=g['version']
    if g['phase']=='setup':return dict(**base,own=g['own'])
    return dict(**base,**{**g['state'],'analysis':g.get('analysis'),'history':g.get('history',[])})
def action(data,observe=None):
    prune();op=data['op']
    if op=='new':
        side=data['human'];style=data['style'];own=data.get('own','custom')
        if type(side) is not int or side not in (0,1) or style not in ('champ','mix') or own not in ('champ','mix','custom'):
            raise ValueError('请选择执色和阵型。')
        old=data.get('previous')
        if old in GAMES:close(GAMES.pop(old))
        if len(GAMES)>=16:raise ValueError('本机已有 16 局，请关闭旧对局再开局。')
        token=secrets.token_urlsafe(20)
        version=data.get('version','latest')
        if version not in ('latest','p7','p6','gen7','gen8'):raise ValueError('未知引擎。')
        if version=='gen7' and gen7_release():
            label,kernel,weight='Gen 7 · 四核',gen7_release()['kernel'],GEN7/'candidate.nnue'
        else:label,kernel,weight=active_engine(version)
        pool,generation=active_formations(weight)
        g=dict(id=token,label=label,formation_generation=generation,kernel=kernel,weight=weight,human=side,phase='setup',own=(assemble(RNG,{}) if weight.parent==GEN8 else initial(RNG,RNG.randrange(12))) if own=='custom' else pick(own,pool),
               hidden=pick(style,pool),version=version,revision=0,seen=time.monotonic())
        GAMES[token]=g;return snapshot(g)
    g=GAMES.get(data.get('id'))
    if not g:raise ValueError('这局已结束，请重新开局。')
    g['seen']=time.monotonic()
    if op=='state':return snapshot(g)
    if data.get('revision')!=g['revision']:raise ValueError('棋盘已更新，请刷新后重试。')
    if op=='reveal' and g['phase']=='setup':
        own=data.get('layout','')
        if not isinstance(own,str) or not valid(own):raise ValueError('摆阵不合法，请检查军旗、地雷、炸弹和棋子数。')
        boards=[own,g['hidden']] if g['human']==0 else [g['hidden'],own]
        binary=ROOT/'build/gen6-web' if g['weight']==GEN6/'candidate.nnue' else ENGINE
        if g['weight'].parent.parent in PILLAR_BUNDLES:
            binary=g['weight'].parent/'web'
        if g['weight'].parent==GEN8:
            binary=ROOT/'build/gen8p-web'
        if g['weight']==GEN7/'candidate.nnue':
            variant=gen7_release().get('architecture','compact')
            web_bins={'initiative':'build/gen7i-web','initiative-p8':'build/gen11b1-web','initiative-p8-screlu':'build/gen13s-web','initiative-l2':'build/gen11b2-web'}
            for units in (16,32):
                web_bins[f'initiative-p8-h{units}']=f'build/golden-h{units}-web'
            binary=ROOT/web_bins.get(variant,'build/gen7-net-web')
        g['proc']=subprocess.Popen([binary,g['weight'],*boards,g['kernel']],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
        try:receive(g)
        except Exception:close(g);g.pop('proc',None);raise
        g['phase']='play'
    elif g['phase']=='play' and g['state']['result']==-2:
        if op=='move' and g['state']['turn']==g['human']:
            f,t=data.get('from'),data.get('to')
            if type(f) is not int or type(t) is not int or not (0<=f<60 and 0<=t<60 and f*60+t in g['state']['legal']):
                raise ValueError('这步走不到，请选高亮的落点。')
            cmd=f'move {f} {t}'
        elif op=='go' and g['state']['turn']!=g['human'] and data.get('ms') in (500,1500,3000):
            cmd=("analyze" if observe else "go")+f" {data['ms']}"
        else:raise ValueError('当前回合不能执行这项操作。')
        g['proc'].stdin.write(cmd+'\n');g['proc'].stdin.flush();receive(g,observe)
    else:raise ValueError('当前阶段不能执行这项操作。')
    g['revision']+=1
    return snapshot(g)

class Handler(BaseHTTPRequestHandler):
    def reply(self,code,body,kind='application/json; charset=utf-8'):
        self.send_response(code);self.send_header('Content-Type',kind);self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)));self.end_headers()
        try:self.wfile.write(body)
        except (BrokenPipeError,ConnectionResetError):pass
    def obj(self,value,code=200):self.reply(code,json.dumps(value,ensure_ascii=False).encode())
    def do_GET(self):
        path=urlsplit(self.path).path
        if path=='/api/geometry':self.obj(self.server.geometry);return
        files={'/':('index.html','text/html'),'/board.js':('board.js','text/javascript'),'/board.css':('board.css','text/css')}
        if path not in files:self.obj({},404);return
        name,kind=files[path];self.reply(200,(WEB/name).read_bytes(),kind+'; charset=utf-8')
    def do_POST(self):
        if self.path!='/api/game':self.obj({},404);return
        try:
            allowed=f'127.0.0.1:{self.server.server_port}'
            if self.headers.get('Host')!=allowed or self.headers.get('Origin') not in (None,'http://'+allowed):
                raise ValueError('请从本机棋盘打开。')
            n=int(self.headers.get('Content-Length',0))
            if not 0<n<4096:raise ValueError('请求无效。')
            data=json.loads(self.rfile.read(n))
            if data.get('op')=='go' and self.headers.get('Accept')=='application/x-ndjson':
                self.send_response(200)
                self.send_header('Content-Type','application/x-ndjson; charset=utf-8')
                self.send_header('Cache-Control','no-store')
                self.send_header('Connection','close')
                self.end_headers()
                def emit(event):
                    try:
                        self.wfile.write((json.dumps(event,ensure_ascii=False)+'\n').encode())
                        self.wfile.flush()
                    except (BrokenPipeError,ConnectionResetError):pass
                try:emit(dict(final=action(data,emit)))
                except (ValueError,KeyError,TypeError,RuntimeError) as e:emit(dict(error=str(e)))
            else:self.obj(action(data))
        except (ValueError,KeyError,TypeError,RuntimeError) as e:self.obj(dict(error=str(e)),400)
    def log_message(self,*args):pass

def main():
    cli=argparse.ArgumentParser();cli.add_argument('--open',action='store_true');cli.add_argument('--port',type=int,default=18763)
    args=cli.parse_args()
    try:srv=HTTPServer(('127.0.0.1',args.port),Handler)
    except OSError:srv=HTTPServer(('127.0.0.1',0),Handler)
    srv.geometry=json.loads(subprocess.check_output([ENGINE,'geometry'],text=True))
    newest=pillar_release(P9)
    srv.geometry['p9_available']=bool(newest)
    srv.geometry['p9_label']=p9_label(newest) if newest else None
    srv.geometry['p7_available']=bool(pillar_release(P7))
    srv.geometry['p6_available']=bool(p6_release())
    srv.geometry['gen8_available']=bool(gen8_release())
    url=f'http://127.0.0.1:{srv.server_port}/';print(url,flush=True)
    if args.open:webbrowser.open(url)
    atexit.register(lambda:[close(g) for g in GAMES.values()])
    try:srv.serve_forever()
    except KeyboardInterrupt:pass
    finally:srv.server_close()
if __name__=='__main__':main()
