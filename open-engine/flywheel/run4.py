"""One resumable local pipeline after the only official Gen 4 vs Gen 3 match."""
import subprocess
import signal
from games4 import FAST,ROOT,OUT,Games4,read,write,sha,WEIGHT,BINARY
import calibration
import league
import red

def main():
    def stop(signum,frame):
        raise SystemExit(128+signum)
    signal.signal(signal.SIGTERM,stop)
    subprocess.run(['make','-s','build/fly-matches','build/formation-audit'],cwd=ROOT,check=True)
    if FAST:
        from binary_games import Games
        g=Games()
    else:g=Games4()
    try:
        cal=read(OUT/'calibration.json') if (OUT/'calibration.json').exists() else calibration.main(g)
        lock=read(OUT/'locked.json') if (OUT/'locked.json').exists() else league.league(g,cal)
        final=read(OUT/'red.json') if (OUT/'red.json').exists() else red.run(g,cal,lock)
        write(OUT/'deployment.json',dict(weights=sha(WEIGHT),search='smp17' if FAST else 'smp21',league_search='s17' if FAST else 's21',
              locked_sha256=sha(OUT/'locked.json'),red_sha256=sha(OUT/'red.json'),worst_mix=final['worst_mix']))
    finally:
        if not FAST:g.db.close()

if __name__=='__main__':main()
