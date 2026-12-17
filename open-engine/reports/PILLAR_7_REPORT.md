# 明棋 P7 棋力实测与发布记录

2026 年 12 月 12 日，`07proof` 通过对 P6 的正式挑战，已成为本机新棋盘的默认引擎。双击 [开始下明棋.command](开始下明棋.command)，页面顶部应显示“明棋 P7 · 四核 · 本机”。已有棋局可以继续下，布阵时可以切回明棋 P6、Gen 7 或 Gen 8。

## 提升有多少

**相对上一版 P6，50 毫秒场的得分率为 53.94%，折算约 +27 Elo。** 200 毫秒确认赛只多赢 2 盘，达到项目晋级标准，但样本仍容许双方强弱反转。网页默认四核 500 毫秒的实际 Elo 尚未测定。

**相对 P5 实验冠军 E008，每步 50 毫秒直接交手的得分率为 54.10%，折算约 +29 Elo。** 这是从 E008 到 P7 的累计变化，95% 区间仍包含 0。两场 50 毫秒比赛使用不同的预登记开局。上轮 P6 对 E008 的 +68 Elo 来自每步 20 毫秒的比赛，无法与本轮数据直接相加或相减。

| 对手及用途 | 每步预算 | 盘数 | P7 胜 / 和 / 负 | 得分率 | 相对 Elo | 配对 95% 区间 |
|---|---:|---:|---:|---:|---:|---:|
| [P6 正式筛选](gen7/results/pillar7/07proof/formal/short/match.json) | 50 ms | 622 | 289 / 93 / 240 | 53.94% | +27.4 | 序贯早停 |
| [P6 独立确认](gen7/results/pillar7/07proof/formal/long/match.json) | 200 ms | 128 | 56 / 18 / 54 | 50.78% | +5.4 | −35 至 +46 |
| [E008 独立对照](gen7/results/pillar7/07proof/reference/fixed50/match.json) | 50 ms | 256 | 124 / 29 / 103 | 54.10% | +28.6 | −1 至 +58 |

每方各用一个搜索线程，8 桌并行，同一开局第二盘左右镜像并换色。胜计 1 分，和计半分。固定盘数的区间按开局对做 50,000 次自助重采样，以 `400 × log10(得分率 / (1 − 得分率))` 换算。50 毫秒晋级赛达到门槛就停，表中为停赛时的点估计，不套用固定样本区间。

按阵型拆分，P7 在 50 毫秒场对 P6 的随机阵得分 52.50%，强阵得分 55.46%。对 E008 的两组得分分别为 53.91% 和 54.30%。对 P6 的 200 毫秒场中，随机阵得分回落到 48.44%，强阵为 53.13%，每组仅 64 盘。分组仅作观察。

## 打的是哪一版

三个引擎均使用同一份 P3D v2 第二阶段 NNUE，SHA-256 为 `aacc26ea511c2e6a79a0ca4bc7cd1536ead4d562dc6912999f5944a613cc537d`。本轮只改搜索，沿用[原有模型与训练池](gen7/results/pillar6/p3d-provenance.json)，没有重新采样或训练。下表列出实际参赛的单线程程序。

| 程序 | SHA-256 | 核对依据 |
|---|---|---|
| P7 07proof | `a133f62a9ee7e7287d26ab55789675962742a58a73ddb8df6c2257487d4307ff` | [补丁与构建记录](gen7/results/pillar7/07proof/variant.json) |
| P6 precision | `da79e3892eb7c2c4c471715f6683dd83491fab826287c60a7148090eecfd4549` | [P6 发布凭证](gen7/results/pillar6/releases/73e1bb430571cb40ae8dd40c1bc7ff453a1530c8a30af734a4de1c2eba5e52c4/admission.json) |
| P5 E008 | `018fdb3d6c8e74724ed51521dd23e3aa3af6e36bda4259f4176f3638a91c0d26` | [P5 冠军记录](gen7/results/pillar5_autopilot/progress.json) · [上轮对照登记](gen7/results/pillar6/precision/control/fixed20/protocol.json) |

E008 使用 `rfp_cut_mult=157`。程序与权重也逐项核对过 [E009](gen7/results/pillar5_autopilot/matches/e009-param-rfp_cut_mult-1.15-b1/protocol.json) 和 [E010](gen7/results/pillar5_autopilot/matches/e010-param-rfp_noimp_add-0.85-b1/protocol.json) 当时挑战的对手。比赛期间通过 `ps` 记录实际参数，通过 `lsof` 核实进程映射了双方的动态库。

| 现场记录 | P7 平均每步 | 对手平均每步 | 原始棋谱 |
|---|---:|---:|---|
| [P6 · 50 ms](gen7/results/pillar7/07proof/formal/short/live.json) | 48.10 ms | 48.34 ms | [622 盘](gen7/results/pillar7/07proof/formal/short/match.moves) |
| [P6 · 200 ms](gen7/results/pillar7/07proof/formal/long/live.json) | 193.55 ms | 194.39 ms | [128 盘](gen7/results/pillar7/07proof/formal/long/match.moves) |
| [E008 · 50 ms](gen7/results/pillar7/07proof/reference/fixed50/live.json) | 47.70 ms | 48.53 ms | [256 盘](gen7/results/pillar7/07proof/reference/fixed50/match.moves) |

## 棋力改动

[上轮复盘](gen7/results/pillar7/diagnosis.json)中，P6 对 E008 输的 181 盘里，136 盘曾有一方只剩不超过 5 枚可动子，175 盘因军旗被夺而结束。由此选取残局搜索和守旗作为改进方向。以下改动在正式赛中共同接受测试，无法单独归因。

- **守旗时多算一步。** 搜索到达静态估值边界时，若对方下一手能夺旗，先走完必要的解围，再评估局面。[3,291 个合成局面](gen7/results/pillar7/07proof/defense.json)中，边界评分与原裁判枚举结果的差异从 1,473 个降到 0。差异数量不能换算成实战错着数。
- **核实七手内的强制败着。** 己方旗区受威胁时，对可能成为首选的走法做额外验证。允许对方至多一手非直接攻旗的准备着。只有证明所有合法应手都失败，才以必败处理。每次最多 8,192 个节点，每步分配 5.5% 时间，上限 6 毫秒。没有证明就保留主搜索结论，仍可能漏掉杀法。
- **把搜索时间留给关键走法。** 根据上两手调整应手次序，逐步降低旧历史分数的影响。子少时更积极地剪枝，对靠后走法先浅搜，发现可能提高评分时再用完整深度核实。劣势时减轻重复惩罚，裁判规则保持不变。[完整补丁](gen7/experiments/pillar7/07proof.patch)

### 一盘能复现的失误

[存档局面](gen7/results/open-strength-gen24/flag-cases.txt) `peer_p17_c1` 已走 117 手，轮到蓝方。[06guard](gen7/results/pillar7/06-vote.log)在四核回归中选了工兵 B8 → C7（2192）。红方接着走师长 E11 → D11 威胁军旗，遍历蓝方合法应手后可证红方七手内必胜。[P7](gen7/results/pillar7/07-preflight.log)在 10、25、50、200、500 毫秒测试里都改走军长 D5 → E6（1409），避开这步败着。新着法能否最终获胜仍未知。[原裁判验证](gen7/results/pillar7/07proof/proofs.json)覆盖 27 个历史局面、[198 个已证败着](gen7/results/pillar7/07proof/verified.csv)，回放 119,170 个节点。

## 如何验收

1. 本轮 7 个方案中，6 个各做 512 盘 3 毫秒快筛。04spring 快筛得分 57.03%，随后[未通过回归](gen7/results/pillar7/04-safety.log)。06guard 复现败着，未进入对局。07proof 快筛 279 胜 32 和 201 负，得分 57.62%。快筛只用于选型。
2. [正式登记](gen7/results/pillar7/07proof/formal/registered.json)和[E008 对照登记](gen7/results/pillar7/07proof/reference/registered.json)固定程序、权重、种子、时限和开局。含备用场共预留 2,560 对开局，彼此及与 2,936,642 个历史分组无重合。[分组和用时复核](gen7/results/pillar7/review.json)
3. 正式赛按开局顺序使用五项式 GSPRT，H0 为 0 Elo，H1 为 +20 Elo，边界 ±2.944，上限 1,536 盘。第 311 对后 LLR 达 +2.9573，越过上界。200 毫秒确认得分 ≥ 50%，按规则未加赛。[正式决定](gen7/results/pillar7/07proof/formal/decision.json)只使用对 P6 的成绩。E008 场固定 128 对开局，晋级后进行。三场共 1,006 盘，裁判全量复核零差异。计入快筛共 4,078 盘。
4. [缓存与残局检查](gen7/results/pillar7/07proof/cache-test.json)覆盖 10,115 个局面、60,690 次窄窗口检查及 918 个临近满手的残局，未发现冲突。[引擎测试](gen7/results/pillar7/07proof/safety.json)核对 80,000 个局面的 C++ 与 NumPy 估值，最大误差为 0。另通过 25,000 次增量计算、731,685 个合法着法、四核投票和 4 盘 ASan / UBSan 检查。
5. 四核 500 毫秒小样本交错测速中，平均完成深度由 12.125 层升至 15.125 层，每秒搜索节点数下降约 7%。搜索深度受剪枝策略影响，不能用来推算网页 Elo。[当前发布指针](gen7/results/pillar7/active.json)已切换。[网页接口检查](gen7/results/pillar7/releases/c03b22983a9b65860093978c3124bcdfe59a62a79b87dca328e043dc9f85930d/web-qa.json)覆盖双方执色、分析流及旧版。浏览器实测[默认开局](output/playwright/p7-default.txt)、[AI 首手](output/playwright/p7.png)、[刷新恢复](output/playwright/p7-reload.txt)、[继续对局](output/playwright/p7-reply.txt)和[切回 P6](output/playwright/p7-fallback.txt)。

[工程复核说明](gen7/experiments/pillar7/README.md) · [只读复核脚本](gen7/experiments/pillar7/replay.py) · [上一版 P6 报告](PILLAR_6_REPORT.md)
