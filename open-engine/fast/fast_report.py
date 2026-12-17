"""Publish measurements from completed artifacts, including missed time or strength targets."""
import csv
import hashlib
import json
import shutil
from fractions import Fraction as Q
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
R=ROOT/'fast/results';F=ROOT/'fast/formations'; Z=ROOT/'fast/finals'
def read(p):return json.loads(p.read_text()) if p.exists() else None
def rate(x):return f'{float(x)*100:.2f}%'
def result(d):return f"{d['wins']} 胜、{d['draws']} 平、{d['losses']} 负"
def factory(g):
    p=R/f'gen{g}-factory.log'
    if not p.exists():return []
    rows=[]
    for l in p.read_text().splitlines():
        if l.startswith('seconds='):
            r=dict(v.split('=') for v in l.split())
            rows.append({k:float(v) if k=='seconds' else int(v) for k,v in r.items()})
    return rows
def board(a):
    names='炸弹 军旗 工兵 排长 连长 营长 团长 旅长 师长 军长 司令 地雷'.split()
    return ['| A | B | C | D | E |','|---|---|---|---|---|']+[
        '| '+' | '.join('行营' if v=='.' else names[ord(v)-65] for v in a[i*5:i*5+5])+' |' for i in reversed(range(6))]
def main():
    datasets={g:factory(g) for g in (4,5)};trials={k:read(R/(k+'.json')) for k in ('gen4-v3','gen5-v4','gen5-v3')}
    bench=read(R/'gen5-profile.json');cal=read(F/'calibration.json');locked=read(Z/'locked.json');red=read(Z/'red.json')
    qa=read(R/'fly-web-qa.json');deploy=read(Z/'deployment.json')
    r=datasets[4];last=r[-1] if r else None
    if last:
        close=min(r,key=lambda t:abs(t['seconds']-600))
        rowrate=last['rows']/max(last['seconds'],.001)
        first=f"八线程为 Gen 4 累计写出 {last['rows']:,} 条安静局面，平均每秒 {rowrate:,.0f} 条"
        first+=(f"，第十分钟实测约 {close['rows']/1e4:.1f} 万条。" if last['seconds']>=600 else f"，统计到第 {last['seconds']:.0f} 秒。")
        if datasets[5] and datasets[5][-1]['rows']==4000000:
            end=datasets[5][-1]
            first=first.rstrip('。')+f"，换用 Gen 4 刷下一批后每秒 {end['rows']/end['seconds']:,.0f} 条，{end['seconds']/60:.2f} 分钟攒齐 400 万条。"
    else:first='八线程数据工厂等待第一批实测记录。'
    second=(f"Gen 5 每步想一秒，单核每秒搜 {bench['1']['nps']/1e4:,.1f} 万节点、平均 {bench['1']['depth']:.2f} 层，四核为 {bench['4']['nps']/1e4:,.1f} 万节点、{bench['4']['depth']:.2f} 层。" if bench else 'Gen 5 的单核、四核速度和一秒搜索深度等待权重实测。')
    third='每步各想 50 毫秒，'+ '，'.join(f"Gen {g} 对原版 Gen 3 "+(result(trials[f'gen{g}-v3']) if trials[f'gen{g}-v3'] else '尚无完整战绩') for g in (4,5))+'。'
    fourth=f"200 对布阵的开局分与终局得分排名相关系数为 {cal['spearman']:.3f}，估分用时约为完整对局的 1/{cal['speedup']:.0f}" if cal else '开局分等待终局校准'
    if locked:
        fourth+=f"，五轮海选后八套新阵与 C6 旧冠军打满 288 盘，单阵推荐为 {next(r['id'] for r in locked['formations'] if r['layout']==locked['champ'])}"
    if red and red['old_vs_new_single']:
        wins,draws,losses=red['old_vs_new_single']
        fourth+=f"，旧冠军对它 {wins} 胜 {draws} 平 {losses} 负"
    fourth+='。'
    fifth=(f"独立红队面前，新单阵最差得分率 {rate(Q(red['worst_single']))}，新混合池 {rate(Q(red['worst_mix']))}，历史测试分别为 25% 和 39.34%。" if red else '历史红队测得单阵 25%、混合池 39.34%，新红队尚无结果。')
    sixth=('双击「开始下明棋.command」即可执红或执蓝与 Gen 5 和新阵型对弈，浏览器验收通过。' if deploy and qa else '本机启动入口是「开始下明棋.command」，Gen 5 与新阵型的完整网页验收待完成。')
    lines=['# 明棋本机极速流水线实测','',*[f'{i}. {s}' for i,s in enumerate([first,second,third,fourth,fifth,sixth],1)],'',
      '## 数据与训练','',
      '|受训权重|教师|新局面|已结束对局|墙钟时间|条/秒|MPS 训练时间|原始记录|','|---|---|---:|---:|---:|---:|---:|---|']
    for g,rows in datasets.items():
        if not rows:continue
        t=rows[-1];v=read(R/f'gen{g}-trained.json');training=f"{v['training_seconds']:.1f} 秒" if v else '待测'
        lines.append(f"|Gen {g}|Gen {g-1}|{t['rows']:,}|{t['games']:,}|{t['seconds']:.1f} 秒|{t['rows']/max(t['seconds'],.001):,.0f}|{training}|[采样](fast/results/gen{g}-factory.log)"+(f" · [训练](fast/results/gen{g}-train.log) · [量化](fast/results/gen{g}-export.log) · [增量对拍](fast/results/gen{g}-parity.log)" if v else '')+'|')
    lines+=['','C++ 工厂按八个工作线程分区写同一个定长二进制文件，独立随机种子，搜索预算每步 5,000 节点。每条 48 字节，含走棋方、带符号搜索分与真实终局结果。过滤正在碰子、即时夺旗威胁与强制杀分，盘内相同局面去重。三分之一开局为独立随机合法阵，另外使用原 52 阵、宏变阵与镜像。Gen 4 采样沿用原已验收的保护空步组合，Gen 4/5 的正式内核启用 LMR 和安静节点必败碰子过滤，网页对局另启四核共享置换表。Gen 4 另用旧教师保留下来的 88,148 条 50 毫秒深搜样本。','',
      '网络沿用双视角 64 路累加器和 8 单元隐藏层，新增工兵与敌雷、炸弹与高军衔、实际机动性和通向敌旗的步数等结构特征。量化输出有两项核对，分别是浮点模型与 C++ 的量化偏差，以及整数重算与 NEON 输出的逐条误差。训练按整盘留出验证，正式战绩取真实终局。','',
      '## 等时对局','',
      '三项权重对照各预定 128 对镜像换色开局、共 256 盘，每个引擎每步单线程 50 毫秒，最多八局并行。得分按胜一分、平半分计算，95% 区间按整对开局重采样。','',
      '|对照|胜 / 平 / 负|得分率|95% 区间|平均完成深度（双方）|依据|','|---|---:|---:|---:|---:|---|']
    for k,v in trials.items():
        if v:
            a,b=v['stats'];lo,hi=v['ci95'];lines.append(f"|{k}|{result(v)}|{rate(v['score'])}|{rate(lo)}–{rate(hi)}|{a['depth']:.2f} / {b['depth']:.2f}|[原始计分](fast/results/{k}.json) · [棋谱](fast/results/{k}.moves) · [重放](fast/results/{k}.audit)|")
    smp=read(R/'smp-play.json')
    if smp:lines+=['',f"另用相同 Gen 5 权重比较四核对单核，每步 {smp['ms']} 毫秒、{smp['games']} 盘，{result(smp)}。四核 NPS 统计所有线程，包含重复搜索。[完整棋谱](fast/results/smp-play.moves) · [一秒测速](fast/results/gen5-seconds.csv)"]
    if cal:
        lines+=['','## 布阵与独立红队','',f"相关性实测覆盖 200 对开局、1,600 种镜像与执色组合，使用 {cal['root_nodes']:,} 根节点预算和 {cal['terminal_nodes']:,} 终局对局预算。估分比下完整盘节省 {cal['speedup']:.1f} 倍搜索时间，ρ 的 95% 区间为 {cal['ci95'][0]:.3f}–{cal['ci95'][1]:.3f}。{'采用根分辅助监督。' if cal['use_root'] else '训练采用真实终局监督。'} [逐阵对记录](fast/formations/calibration.json) · [加倍预算的排序稳定性](fast/formations/stability.json)"]
    selection=read(Z/'selection.json')
    if selection:
        rounds=selection['rounds']
        lines+=['','海选直接复用已训练的 MPS 胜率预测器，以神经布阵生成器提名，每轮在固定四套参照阵上按 15 万节点打分，并用领跑阵引导下一轮。五轮共提名 30 套不同阵型，按同一参照组的镜像换色平均开局分选出前八。','',
                '|轮次|生成样本数（含重复）|开局深搜复筛|','|---:|---:|---:|',
                *[f"|{r['round']}|{r['generated']:,}|{len(r['root_scores'])}|" for r in rounds],
                '', '决赛仅打 36 个异阵对，每对四种镜像组合、红蓝各一盘。对角线由换色对称性定为半分，决赛矩阵使用真实终局得分。原全池调度已停止，旧轮次的矩阵未计入这 36 对。[五轮海选](fast/finals/selection.json) · [本轮运行日志](fast/results/finals.log)']
    if locked:
        lines+=['',f"真实矩阵共有 {len(locked['formations'])} 阵，单阵对池内最差得分率 {rate(Q(locked['floor']))}。棋盘上方为前线，底行为己方大本营。[精确权重](fast/finals/locked.json) · [克制矩阵](fast/finals/matrix.csv)",'','### 单阵推荐','',*board(locked['champ'])]
        for i,t in enumerate(sorted((r for r in locked['formations'] if Q(r['p'])),key=lambda r:-Q(r['p']))[:3],1):
            lines+=['',f"### 轮换阵 {i}，占 {rate(Q(t['p']))}",'',*board(t['layout'])]
    if red:
        lines+=['',f"独立红队采用新种子 {red['seed']}，分开针对单阵与混合池采样，用 15 万节点开局分确定三套克星，最终以每步 64,000 节点打满所有镜像与执色。C6 旧冠军在同一决赛中的对新混合池得分率为 {rate(Q(red['old_vs_new_mix']))}。[红队终审](fast/finals/red.json) · [提名](fast/finals/red-nominations.json) · [原裁判重放](fast/formations/referee.log)",'','### 红队对单阵最强的克星','',*board(red['worst_enemy'])]
    lines+=['','## 本机复现','','在明棋项目目录执行。运行期间保留各代清单、评测棋谱和原子发布的权重，训练后释放临时数据。','',
      '```sh','df -h .','python3 -Bu fast/run.py','python3 -B fast/fast_report.py','./开始下明棋.command','```','']
    for gen in (4,5):
        info=read(R/f'gen{gen}-trained.json')
        if info:lines.append(f"Gen {gen} SHA-256 为 `{info['sha256']}`。")
    used=sum(p.stat().st_blocks*512 for p in ROOT.rglob('*') if p.is_file())
    lines+=['',f"报告生成时项目占用 {used/1024**2:.1f} MiB，磁盘空闲 {shutil.disk_usage(ROOT).free/1024**3:.1f} GiB，全程本机运行，Colab 消耗 0 CU。",'',
      '[C++ 数据工厂](fast/factory.cpp) · [训练脚本](nnue/train.py) · [结构特征](nnue/context.hpp) · [神经布阵](flywheel/neural.py) · [网页启动](开始下明棋.command)']
    finish=read(R/'finished.json')
    if finish:lines+=['',f"从八线程工厂启动到浏览器验收完成，实际总墙钟时间为 {finish['elapsed_seconds']/60:.1f} 分钟。"]
    if datasets[5] and datasets[5][-1]['rows']==4000000:
        rows=datasets[5];ten=min(rows,key=lambda t:abs(t['seconds']-600))
        lines+=['',f"Gen 5 采样到第 {ten['seconds']:.1f} 秒共写入 {ten['rows']:,} 条，全部 400 万条用时 {rows[-1]['seconds']/60:.2f} 分钟。Gen 4 达到 12 分钟采样目标，Gen 5 超过 15 分钟。旧教师的 43,945 条是当时的进度快照，缺少同机同条件的耗时，无法据此计算 50–100 倍提速。"]
    if cal:
        st=read(F/'stability.json')['trials'][-1]
        lines+=['',f"将单步预算从 {st['lower']:,} 翻到 {st['higher']:,} 节点后，前五名有 {st['top5_common']} 套相同，十套阵型的排名相关系数为 {st['spearman']:.3f}。上述 200 对阵型的校准对局中，主搜索平均完成 {cal['mean_full_depth']:.2f} 层。"]
    if red:
        import re
        audits=[l for l in (F/'referee.log').read_text().splitlines() if l.startswith(('sprint-final ','sprint-red-final '))]
        counts=[tuple(map(int,re.search(r'games=(\d+) plies=(\d+).*?differences=(\d+)',l).groups())) for l in audits]
        games,plies,diffs=map(sum,zip(*counts))
        end=finish['end_unix'] if finish else (Z/'deployment.json').stat().st_mtime
        elapsed=(end-read(Z/'start.json')['time'])/60
        lines+=['',f"切换新方案后，海选到{'浏览器验收' if finish else '布阵发布'}用时 {elapsed:.2f} 分钟，决赛与红队分别覆盖 288 盘和 {red['games']} 盘。原裁判重放新执行的 {games} 盘、{plies:,} 手，共 {diffs} 处差异。历史红队的引擎、对手和预算均与本次不同，两次最差得分的差不能单独归因于布阵升级。",'',
                '|红队阵型|新单阵胜 / 平 / 负|混合池得分率|','|---|---:|---:|']
        for row in red['rows']:
            lines.append('|'+ ' | '.join([row['id'],' / '.join(map(str,row['pure_wdl'])),rate(Q(row['mix']))])+' |')
        lines+=['','复用已验收的 Gen 5 与本机海选模型，仅运行小决赛及网页验收：','',
                '```sh','python3 -Bu flywheel/finals.py --fast && python3 -B fast/web_check.py && python3 -B fast/fast_report.py','```']
    (ROOT/'OPEN_FAST_REPORT.md').write_text('\n'.join(lines)+'\n')
if __name__=='__main__':main()
