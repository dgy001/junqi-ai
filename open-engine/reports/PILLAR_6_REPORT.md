# 明棋 P6 棋力实测与发布记录

2026 年 12 月 12 日，`precision` 通过正式验收，已成为本机新对局的默认引擎。双击 [开始下明棋.command](开始下明棋.command) 启动。若旧服务仍在运行，保留当前对局，另用启动器打开新棋盘。页面顶部会显示“明棋 P6 · 四核 · 本机”。

## 提升有多少

**对上次实验冠军，同一模型下约提升 68 Elo。** [P5 记录](gen7/results/pillar5_autopilot/progress.json) 中的 E008 与 P6 都使用 P3D v2 第二阶段权重。双方平均每步分别用时 19.52 和 19.49 毫秒。256 对开局中，P6 换色后两盘都赢的有 54 对，E008 有 16 对。

**对原网页默认引擎，200 毫秒确认赛得分 93.75%。** 原界面“Gen 7”加载的是 [Gen 24 权重](gen7/results/overnight-gen22-25/gen24/published.json)。这场对局衡量了先前积累的模型、引擎改进与本轮搜索改进的总效果。64 对开局中，P6 双胜 55 对，一胜一和 2 对，各胜一盘 7 对。

| 对手与目的 | 每步预算 | 盘数 | P6 胜 / 和 / 负 | 得分率 | 相对 Elo | 配对 95% 区间 |
|---|---:|---:|---:|---:|---:|---:|
| [E008 同权重对照](gen7/results/pillar6/precision/control/fixed20/match.json) | 20 ms | 512 | 280 / 51 / 181 | 59.67% | +68 | +45 至 +92 |
| [Gen 24 正式筛选](gen7/results/pillar6/precision/formal/short/match.json) | 50 ms | 106 | 91 / 5 / 10 | 88.21% | +350 | 序贯早停 |
| [Gen 24 独立确认](gen7/results/pillar6/precision/formal/long/match.json) | 200 ms | 128 | 119 / 2 / 7 | 93.75% | +470 | +371 至 +620 |

胜计 1 分，和计半分。固定盘数的区间按开局对做 50,000 次自助重采样，再以 `400 × log10(得分率 / (1 − 得分率))` 换算。50 毫秒场达到门槛即停止，只作晋级判断。对手、时限不同，三行结果不能相加或相减。200 毫秒场只有 64 对开局，区间较宽。

对局双方各用一个搜索线程，8 张对局桌并行。每对开局第二盘左右镜像并换色。相对 Elo 仅适用于对应对手、开局分布和时限。网页使用四核，每步默认 500 毫秒，已做功能检查和局面测速，尚未在该配置下打整场 Elo 测试。

## 在什么开局上有效

同模型对照中，随机阵 256 盘得分 55.27%，强阵 256 盘得分 64.06%。按项目原有标准，用 Gen 24 初始局面评分绝对值不超过 300 分筛出 320 盘，P6 取得 181 胜、43 和、96 负，得分 63.28%。这个子集与前两组有重叠，仅用于观察均势开局，无关晋级。[分组、用时与排重记录](gen7/results/pillar6/review.json)

## 改了什么

- 每个搜索线程单独缓存神经网络估值与静态搜索结果。只有局面键、搜索余深和分数边界都适用时才复用结果。接近满手时也区分手数。
- 残局中，对靠后才考虑的普通非吃子走法先浅搜，有希望改善结果时再按完整深度核实。劣势方降低对重复走法的惩罚，减少为强行变招而损失棋子的情况。保留裁判原有的重复与和棋规则。
- 去掉静态搜索中仅按被吃棋子价值跳过分支的做法。小子也可能堵住要道、困毙对手或直接打开夺旗路线。距 1,023 手上限只剩一至三手时，在原时限内直接算到终局，先判夺旗和无棋可走，再判满手和棋。

首版 [tempo](gen7/results/pillar6/tempo/formal/decision.json) 通过对局测试，后续[窄窗口检查](gen7/results/pillar6/tempo/cache-test.json)发现 718 次判断冲突和 49 次缓存前后变化。关闭缓存仍能重现前一类问题。该版只归档。修正后的 `precision` 使用独立登记的开局表重新验收，上表只列最终版。

## 复查与发布

1. [训练来源](gen7/results/pillar6/p3d-provenance.json)记录了教师、两个阶段的权重、样本池哈希和每轮行数。复用已完成的权重，保留 P5 第 9 轮已有数据，未重启采样或训练。
2. [对照登记](gen7/results/pillar6/precision/control/registered.json)和[正式登记](gen7/results/pillar6/precision/formal/registered.json)固定双方程序、权重、种子、开局和裁判。两版共预留 2,304 对开局，含未启用的备用开局，彼此及与 2,934,338 个历史分组均无重合。后续 P5 排重也包含这些记录。
3. 按开局顺序计算五项式 GSPRT，H0 为 0 Elo，H1 为 +20 Elo，边界为 ±2.944，最多 1,536 盘。第 53 对结束时 LLR 为 +2.963，越过上界。独立 128 盘得分高于 50%，未触发加赛。最终版三场共 746 盘，裁判完整复核，零差异。[正式决定](gen7/results/pillar6/precision/formal/decision.json) · [对照棋谱](gen7/results/pillar6/precision/control/fixed20/match.moves) · [筛选棋谱](gen7/results/pillar6/precision/formal/short/match.moves) · [确认棋谱](gen7/results/pillar6/precision/formal/long/match.moves)
4. [缓存与残局回归](gen7/results/pillar6/precision/cache-test.json)覆盖 10,115 个局面、60,690 次窄窗口检查，修正后上述两类差异均为零。原裁判穷举 918 个临近满手的测试局面，评分和所选着法均符合最优结果，另做了 21 次四核检查。[引擎测试](gen7/results/pillar6/precision/safety.json)中 80,000 个局面的 C++ 与 NumPy 估值完全相同，25,000 次增量计算和 731,685 个合法着法检查通过。
5. [当前发布指针](gen7/results/pillar6/active.json)已原子切换。[网页接口检查](gen7/results/pillar6/releases/73e1bb430571cb40ae8dd40c1bc7ff453a1530c8a30af734a4de1c2eba5e52c4/web-qa.json)覆盖 P6 双方执色、分析流和两款旧引擎。浏览器实测默认选择、双方亮棋、[AI 首手](output/playwright/p6.png)、[刷新恢复](output/playwright/p6-reload.txt)、[继续对局](output/playwright/p6-reply.txt)及版本切换，控制台无错误。

布阵阶段可选“Gen 7 · 旧版”或“Gen 8 · 纯位置 NNUE”。P6 沿用 Gen 7 的阵库。原程序与权重均保留。[补丁、构建、复核与回退说明](gen7/experiments/pillar6/README.md)
