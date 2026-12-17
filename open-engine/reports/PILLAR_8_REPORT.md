# 明棋 P8 研究记录 · 对 P7 的直接挑战

2026 年 12 月 12 日。**没有达到 +500 Elo，两次正式挑战都被淘汰，默认仍为明棋 P7。** 双击[开始下明棋.command](开始下明棋.command)可继续使用原版。未改网页和当前发布指针。

本轮直接对 P7 打了 **15,170 盘**，包括 25 个候选的 12,800 盘快筛、3 场共 1,152 盘的独立复测和 1,218 盘正式赛。30 场对局均核对现场程序，原裁判复核零差异。含未启用的备用开局，共登记 8,768 对开局，彼此及与 2,939,202 个历史分组无重合。所有结果均归档，未发布 P8。

## 正式赛

| 候选 | 50 毫秒盘数 | 胜 / 和 / 负 | 得分率 | 停赛点 Elo | 结束时 LLR | 平均每步毫秒，候选 / P7 |
|---|---:|---:|---:|---:|---:|---:|
| [19effort](gen7/results/pillar8/19effort/formal/decision.json) | 278 | 110 / 44 / 124 | 47.48% | −17.5 | −3.0863 | 48.78 / 48.74 |
| [22hold](gen7/results/pillar8/22hold/formal/decision.json) | 940 | 358 / 228 / 354 | 50.21% | +1.5 | −2.9534 | 48.99 / 49.00 |

两场都触及 −2.944 下界，因此没有启动 200 毫秒确认赛。22hold 只多赢 4 盘。这样微弱的领先，在本次检验中更符合双方相当的假设。没有可靠证据表明它强于 P7。对 +20 Elo 的检验也不能当成对 +500 Elo 的检验。

- 19effort 的[现场加载记录](gen7/results/pillar8/19effort/formal/short/live.json)和[正式棋谱](gen7/results/pillar8/19effort/formal/short/match.moves)保留了全部 139 对开局。随机阵 55 胜 10 和 69 负，强阵 55 胜 34 和 55 负。
- 22hold 的[赛前登记](gen7/results/pillar8/22hold/formal/registered.json)、[现场加载记录](gen7/results/pillar8/22hold/formal/short/live.json)和[正式棋谱](gen7/results/pillar8/22hold/formal/short/match.moves)覆盖 470 对开局。随机阵 193 胜 67 和 204 负，强阵 165 胜 161 和 150 负。分组只作观察。
- [22hold 的改动](gen7/experiments/pillar8/22hold.patch)限制领先时为避免重复而愿意付出的分数，落后超过 100 分时适度偏好双方位置与行棋方都相同的历史局面。原裁判的和棋规则不变。它在[独立 10 毫秒场](gen7/results/pillar8/22hold/medium/fixed/match.json)得分 52.86%，约 +19.9 Elo，配对 95% 区间为 −6.3 至 +46.4。换到 50 毫秒后优势没有维持。

## 对手身份及计分

本轮全部对局直接挑战 [P7 07proof](PILLAR_7_REPORT.md)。[P7 发布凭证](gen7/results/pillar7/releases/c03b22983a9b65860093978c3124bcdfe59a62a79b87dca328e043dc9f85930d/admission.json)的 SHA-256 为 `c03b22983a9b65860093978c3124bcdfe59a62a79b87dca328e043dc9f85930d`。正式赛按该凭证核对冠军的单线程程序和网络。比赛时通过 `ps` 核对启动命令，通过 `lsof` 核对实际映射的两个动态库。模型由命令行路径和文件摘要确认。

| 正式场文件 | SHA-256 |
|---|---|
| P7 比赛程序 | `a133f62a9ee7e7287d26ab55789675962742a58a73ddb8df6c2257487d4307ff` |
| 19effort 比赛程序 | `50cc337ebc3902e59bae913314b8da1d26986c8cf6d1809ad8c988176b763488` |
| 22hold 比赛程序 | `f8780a6a0c08fbcfeb8682e4cc56eaabdf339bc2eb2d1bb5e8e80b4f6c17a9ed` |
| 双方共用的 P3D v2 第二阶段 NNUE | `aacc26ea511c2e6a79a0ca4bc7cd1536ead4d562dc6912999f5944a613cc537d` |
| 原网络的训练教师 | `fba58dadcc25d161473f6c2544fc32c36d15da59c5c644ef36e02a6a0e50ba61` |

双方各用一个搜索线程，8 桌并行。每对开局第二盘左右镜像并换色。胜计 1 分，和计半分，得分率为 s 时折算 Elo 为 `400 × log10(s / (1 − s))`。+500 Elo 要求得分率约 94.68%。每步时限和对手必须相同才能直接比较，不能累加过去对 P6、E008 或 Gen 24 的成绩。网页四核 500 毫秒未做整场 Elo 测试。

[19effort 正式预登记](gen7/results/pillar8/19effort/formal/registered.json)包含教师、[源样本池](gen7/results/pillar6/p3d-provenance.json)、双方哈希、种子和开局表。每步 50 毫秒的五项式 GSPRT 按开局预定顺序累计，H0 为 0 Elo，H1 为 +20 Elo，边界 ±2.944，最多 1,536 盘。越过上界后打独立的 200 毫秒 128 盘。只有得分在 [46.5%, 50%) 之间时才追加 128 盘，合计至少 50% 且通过裁判复核才可晋级。这个规则检验是否值得换版，无法证明 +500。序贯场只给停赛点估计，固定场按开局对重采样 50,000 次给出 95% 区间。

## 试了哪些改动

**改变根节点的搜索顺序。** [19effort](gen7/experiments/pillar8/19effort.patch)保留上轮的首选走法，给其余走法记录本次思考中累计搜索的节点数。越难排除的着法，下一轮越早重算。对排在后面的部分吃子走法先浅搜，有机会提高下界时再按原深度重搜。两项改动一起测试，无法单独归因。

**重训估值并学习走法。** 用 P7 原模型热启动，复用第 5 至 8 轮已有的 3,488,157 个训练局面、187,370 个留出局面。把同局未来最多 24 手内的 6 个采样点按行棋方对齐，与当前搜索分和终局结果混合。[实训三轮](gen7/results/pillar8/td/result.json)后，按留出集多步目标损失选择首轮，终局胜和负交叉熵由 0.44575 降至 0.44092，原搜索分损失由 0.48180 升至 0.48276。只换权重的 01td 快筛得分 50.98%。[训练配方及数据哈希](gen7/results/pillar8/td/recipe.json)

另用 P7 搜索代码和权重为 [98,304 个旧训练局面](gen7/results/pillar8/policy/train.json)与 [8,192 个留出局面](gen7/results/pillar8/policy/val.json)标注走法，共搜索 1,703,348,054 个节点。训练时有 92,956 个局面的教师首选为非吃子走法，共 3,023,130 个合法选项。在对应的 7,723 个留出局面上，[走法排序模型](gen7/results/pillar8/policy/result.json)的首选命中率从均匀随机的 3.42% 提到 13.36%，平均排名从 16.76 改善到 11.36，但两个实战版本均低于 50%。另试过[按局面阶段拟合 30 个棋盘特征](gen7/results/pillar8/terms/result.json)，只取一方最多 4 枚可动子时的修正参赛。11 和 12 是未参赛的草案。

**延长交换计算。** 在 [32,761 个测试局面](gen7/results/pillar8/horizon.json)上，以 15 层静态搜索作为较深参考，P7 原先的 3 层有 1,677 个评分差异，63 个正负号反转。7 层只剩 5 个差异，没有正负号反转。参考分也可能算错。7 层版在快筛得分 54.49%，但[独立 10 毫秒复测](gen7/results/pillar8/09resolve/medium/fixed/match.json)只有 158 胜、52 和、174 负，得分 47.92%，约 −14.5 Elo，配对 95% 区间为 −40 至 +11。[进程记录](gen7/results/pillar8/09resolve/medium/fixed/live.json) · [复测棋谱](gen7/results/pillar8/09resolve/medium/fixed/match.moves)

**检查残局覆盖率。** [复盘 P7 对 P6 的 50 毫秒场](gen7/results/pillar8/ending.json)，240 盘败局中有 190 盘进入一方可动子不超过 5 枚的阶段，只有 6 盘进入双方合计不超过 2 枚的阶段。因此优先试验较早阶段的搜索。20sparse 在一方可动子很少时保留关键威胁，对靠后分支降深。

## 战术检查与实战的差距

[超时选着实验](gen7/results/pillar8/21rescue/probe/result.json)对 2,048 个留出局面分别按 16,000 和 120,000 个主搜索节点复测，每个局面两版完成深度、节点数和降深次数一致。后者改选 41 次。分别对两种走法用 300,000 个节点冷启动复查，有 21 次评分上升，19 次下降，1 次相同。更深的评分也可能误判。

其中[第 1459 号样本的独立裁判验证](gen7/results/pillar8/21rescue/probe/certificate.json)可以复现一个真问题。已走 88 手，轮到红方。同一批次上下文中，P7 选排长 B4→C4（977），蓝方只要从连长 D9→E9（2624）开始，就有策略在 9 手内强制取胜。7 手内做不到。21rescue 选择工兵 D5→E6（1409），可守过这 9 手。两版[冷启动](gen7/results/pillar8/21rescue/probe/comparison.json)都选了另一手 A2→A6（325），也能守过九手。这个例子受搜索历史影响，且后续参与了验证器设计，无法代表独立实战收益。

从 8,192 个留出局面中选出 738 个满足我方最多 5 枚、对方最多 10 枚可动子的残局，逐一测试 18,696 个合法走法。[23rail](gen7/results/pillar8/23rail/rail-check.json)只让进攻方沿缩短抵达军旗所需步数的路线前进。[24counter](gen7/results/pillar8/24counter/rail-check.json)允许横移和应对反攻，能证实的败着由 1,669 增至 2,331，其中新增 682 个，另有 20 个旧版能证明的败着未能重现。每个证明都以原裁判复演所有防守分支。24counter 的证书共复演 14,125,942 个节点，419 份所给策略最长走到第九手。证明器可能漏掉其他败着，不能据此判断余下走法都安全。

单着法测试给每个候选独立的 40,000 个证明节点。完整搜索中，多个候选共享本步的时间和证明额度。复测取两组证书的并集，在至少有一个已证败着的 [331 个局面](gen7/results/pillar8/sparse/manifest.json)中比较最终选着，使用相同的 120,000 个主搜索节点。验证器额外消耗节点，所以只有实际比赛能衡量等时收益。这个面板筛选过且参与开发，不能换算成 Elo。

| 完整选着版本 | 选中已证败着的次数 | 验证时机 |
|---|---:|---|
| [P7 07proof](gen7/results/pillar8/sparse/result.json) | 7 | 原有近旗七手检查 |
| [24counter](gen7/experiments/pillar8/24counter.patch) | 6 | 第五层起验证负分候选 |
| [25reserve](gen7/experiments/pillar8/25reserve.patch) | 4 | 第六层起验证，优先检查已在其他分支证实的进攻先手 |
| [26confirm](gen7/results/pillar8/sparse/confirm.json) | 8 | 每层算完后只核验首选，失败则重搜该层 |
| [27verify](gen7/experiments/pillar8/27verify.patch) | 4 | 在 25reserve 基础上，只有证明一个败着后才追加验证预算 |

[最后的裁判复核](gen7/results/pillar8/27verify/tactics.json)确认 25reserve 和 27verify 都避开了 P7 在该面板第 1459、3793、5720 号局面选中的九手内强制败着，所选替代着法均能守过九手。两版都未增加命中已知败着的次数。面板按每批 32 个局面复用引擎，因此第 1459 号局面 P7 走的是 971，原来每 128 个局面一批时是 977。改用 27verify 后，冷启动和原始批次都选择 1399，均能守过九手。第 1459 号局面原有 1407 也是败着，24counter 在独立验证时可以识别，但在共享预算耗尽后仍会选中。

**没有观察到整局提升。** 25reserve 与 27verify 的等时快筛分别只得 48.54% 和 46.97%。26confirm 的快筛得分 51.27%，[独立 10 毫秒复测](gen7/results/pillar8/26confirm/medium/fixed/match.json)只有 154 胜、46 和、184 负，得分 46.09%。因此未将这些版本晋级。面板来自开发过程，额外证明计算也会压缩主搜索时间。减少已知战术失误与赢下更多完整对局仍有差距。

## 所有 3 毫秒快筛

每个候选 512 盘，每场独立开局。多次筛选会放大最高分。此表仅说明选型依据，不用于发布或估计最终涨分。

| 候选及原始结果 | 主要变化 | 胜 / 和 / 负 | 得分率 |
|---|---|---:|---:|
| [01td](gen7/results/pillar8/01td/screen/fast/match.json) | 多步时序目标微调原网络 | 245 / 32 / 235 | 50.98% |
| [02cycle](gen7/results/pillar8/02cycle/screen/fast/match.json) | 搜索路径出现循环时估作和棋 | 210 / 47 / 255 | 45.61% |
| [03select](gen7/results/pillar8/03select/screen/fast/match.json) | 提高剪枝强度 | 242 / 31 / 239 | 50.29% |
| [04prior](gen7/results/pillar8/04prior/screen/fast/match.json) | 用 P7 走法先验排序 | 235 / 37 / 240 | 49.51% |
| [05deep](gen7/results/pillar8/05deep/screen/fast/match.json) | 减少浅层的先验计算 | 231 / 25 / 256 | 47.56% |
| [06exchange](gen7/results/pillar8/06exchange/screen/fast/match.json) | 合并等价送子局面并调整吃子降深 | 233 / 30 / 249 | 48.44% |
| [07principal](gen7/results/pillar8/07principal/screen/fast/match.json) | 06 加主变化重算和搜索下界复用 | 256 / 21 / 235 | 52.05% |
| [08adapt](gen7/results/pillar8/08adapt/screen/fast/match.json) | 按阵型校正剪枝评分 | 227 / 38 / 247 | 48.05% |
| [09resolve](gen7/results/pillar8/09resolve/screen/fast/match.json) | 静态搜索 7 层 | 261 / 36 / 215 | 54.49% |
| [10speed](gen7/results/pillar8/10speed/screen/fast/match.json) | 静态搜索 1 层 | 179 / 35 / 298 | 38.38% |
| [13late](gen7/results/pillar8/13late/screen/fast/match.json) | 残局分组修正 | 230 / 39 / 243 | 48.73% |
| [14long](gen7/results/pillar8/14long/screen/fast/match.json) | 静态搜索 11 层 | 237 / 32 / 243 | 49.41% |
| [15seven_td](gen7/results/pillar8/15seven_td/screen/fast/match.json) | 7 层配合新网络 | 229 / 25 / 258 | 47.17% |
| [16balance](gen7/results/pillar8/16balance/screen/fast/match.json) | 6 层配合主变化重算等改动 | 215 / 40 / 257 | 45.90% |
| [17five](gen7/results/pillar8/17five/screen/fast/match.json) | 静态搜索 5 层 | 227 / 51 / 234 | 49.32% |
| [18pressure](gen7/results/pillar8/18pressure/screen/fast/match.json) | 按威胁和解围机会排序 | 235 / 34 / 243 | 49.22% |
| [19effort](gen7/results/pillar8/19effort/screen/fast/match.json) | 逐层记录每个根着法消耗的节点 | 244 / 47 / 221 | 52.25% |
| [20sparse](gen7/results/pillar8/20sparse/screen/fast/match.json) | 优化一方可动子很少时的搜索 | 228 / 65 / 219 | 50.88% |
| [21rescue](gen7/results/pillar8/21rescue/screen/fast/match.json) | 层内超时后保留已重搜的改选 | 223 / 57 / 232 | 49.12% |
| [22hold](gen7/results/pillar8/22hold/screen/fast/match.json) | 按优劣势调整重复局面偏好 | 232 / 65 / 215 | 51.66% |
| [23rail](gen7/results/pillar8/23rail/screen/fast/match.json) | 检查九手内沿铁路逼近军旗的进攻 | 223 / 32 / 257 | 46.68% |
| [24counter](gen7/results/pillar8/24counter/screen/fast/match.json) | 加入横移和应对反攻 | 242 / 33 / 237 | 50.49% |
| [25reserve](gen7/results/pillar8/25reserve/screen/fast/match.json) | 延后启动验证并复用进攻排序 | 229 / 39 / 244 | 48.54% |
| [26confirm](gen7/results/pillar8/26confirm/screen/fast/match.json) | 只验证每层的最终首选 | 245 / 35 / 232 | 51.27% |
| [27verify](gen7/results/pillar8/27verify/screen/fast/match.json) | 找到败着后追加验证预算 | 218 / 45 / 249 | 46.97% |

## 实验与复核

- [19effort 预检](gen7/results/pillar8/19effort/safety.json)和 [22hold 预检](gen7/results/pillar8/22hold/safety.json)各对齐 80,000 个 C++ 与 NumPy 估值，最大误差 0。通过 731,685 个合法走法、25,000 次增量计算、四核投票、分析输出和 4 盘 ASan / UBSan 检查。另有 [198 个原有败着证明](gen7/results/pillar8/22hold/proofs.json)、[3,291 个守旗局面](gen7/results/pillar8/22hold/defense.json)、[缓存及临近满手测试](gen7/results/pillar8/22hold/cache-test.json)。通过这些测试说明相应约束没有发现异常，不保证涨分。
- [正式失败记录](gen7/results/post-gen25/failed-teachers/fba58dadcc25d161473f6c2544fc32c36d15da59c5c644ef36e02a6a0e50ba61.json)保留第一次失败的凭据，两次正式决定各自归档。原有训练池、验证池、采样元数据、排重记录和本轮所有对局均保留。没有更换种子重试。
- [复核入口](gen7/experiments/pillar8/README.md) · [只读复核程序](gen7/experiments/pillar8/replay.py) · [原 P7 复核记录](gen7/results/pillar8/p7-verification.log) · [本轮复核记录](gen7/results/pillar8/replay.log) · [开局与用时明细](gen7/results/pillar8/review.json) · [当前 P7 指针](gen7/results/pillar7/active.json)

[网页接口实测](gen7/results/pillar8/p7-smoke.json)确认新棋局的默认引擎仍为明棋 P7 四核。双方执色、亮棋、走棋、分析流和切回旧引擎均已通过。
