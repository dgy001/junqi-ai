"""Check a separate ephemeral loopback session without closing an existing game."""
import os
import json
import time
import subprocess
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
    out=ROOT/'fast/results'
    env=dict(os.environ,FLY_VERIFY='1',JUNQI_WEB_QA_OUT=str(out),JUNQI_EXPECT_GENERATION='Gen 5')
    if not env.get('NODE_PATH'):
        installed=sorted((Path.home()/'.npm/_npx').glob('*/node_modules/playwright/package.json'))
        if installed:env['NODE_PATH']=str(installed[-1].parent.parent)
    with subprocess.Popen([sys.executable,'-B','web/server.py','--port','0'],cwd=ROOT,stdout=subprocess.PIPE,text=True) as server:
        try:
            url=server.stdout.readline().strip();assert url.startswith('http://127.0.0.1:')
            subprocess.run(['node','upgrade/web_qa.cjs',url],cwd=ROOT,env=env,check=True)
        finally:server.terminate()
    start=(out/'gen4-factory.log').stat().st_birthtime
    elapsed=time.time()-start
    (out/'finished.json').write_text(json.dumps(dict(start_unix=start,end_unix=time.time(),elapsed_seconds=elapsed),indent=2))
if __name__=='__main__':main()
