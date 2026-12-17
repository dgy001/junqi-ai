固定种子的 256 盘随机明棋共走了 83,544 手，新引擎与原裁判逐手对拍，差异为零。  
Apple M4 单线程实测每秒搜索约 1,726 万个节点，默认每步 12,000 节点平均用时 0.695 毫秒。  
深度 4 对深度 2，交换红蓝共下 200 盘，深搜赢 187 盘、输 12 盘、平 1 盘，胜率 93.5%。  
第 1,023 手刚好困死对手仍算赢，这条容易漏判的规则已通过专项验证，可以进入第二棒 NNUE 自举。

## 工程范围与规则来源

本轮在本机 Apple M4、macOS 15.6.1 上完成，批量对局使用 4 个单线程工作者。开工前 `df -h .` 显示可用 7.5 GiB。新工作区的 Git 仓库为空，根目录没有磁盘版 `AGENTS.md`。已读取原规则项目根目录的工程约定，按本轮本机运行要求执行。所有项目文件都在当前目录，原项目的规则头按字节复制；训练、权重与寻阵均未动用。[原工程约定](</Users/yourname/Documents/Codex/2026-11-27/xian/work/junqi-atar/AGENTS.md>) · [原规则头](</Users/yourname/Documents/Codex/2026-11-27/xian/work/junqi-atar/rules/board.hpp>) · [环境与源码哈希](logs/environment.log)

规则头 SHA-256 为 `9ae8158eb44b65c9fb94a9268d165522093741b89c46413b68246e44bb07eaaf`，原件、上一轮验收包、项目内副本三者一致。原头实现了 `Referee::advance` 和 `canMove`，原项目的 `rules/batch.cpp` 在落子后补判无着，再处理手数上限。沿用的终局顺序是夺旗胜、无着负、手数已满未决。炸弹与旗同归于尽仍算夺旗。双方在开局分别用独立随机数流合法盲摆 25 子，之后搜索可见双方每一枚棋子的真值。[本地规则副本](rules/board.hpp) · [原裁判终局调用](</Users/yourname/Documents/Codex/2026-11-27/xian/work/junqi-atar/rules/batch.cpp>)

## 规则与搜索正确性

规则对拍用原裁判产生完整合法着集合，每手均匀抽一着。从开局到终局，逐格比较双方的走法集合、占用与身份，再比较轮次、胜方、手数、碰子结果、司令阵亡亮旗事件、能否立即夺旗。另按原裁判棋盘重算并核对增量估值与哈希。搜索使用自己维护的位棋盘和状态转移，裁判独立维护 `truth` 与两份 `Sight`。双方共享原始路网、布阵限制和碰子表。[状态实现](src/position.hpp) · [对拍程序](src/main.cpp)

| 随机完整对局 | 实测次数 |
|---|---:|
| 夺旗 / 无着 / 满手数未决 | 32 / 224 / 0 |
| 工兵走非直线铁路 | 1,405 |
| 炸弹参与碰子 | 932 |
| 工兵挖雷 | 63 |
| 司令阵亡 | 357 |

随机对局没有触发手数上限。专项局面分别覆盖最后一手炸弹夺旗、最后一手困死对手、双方仍有着时封盘。调试中，直接用布阵构造器加载含越界行军棋子的残局，触发了原裁判的敌子候选集断言。现由专项夹具为残局填入当时的敌子候选，再推进真值裁判；256 盘随机完整对局始终从正常合法布阵启动。搜索另在 10 个局面与深度组合上逐个核对全宽穷举的分数及所选着的分数，另测极小节点预算下的合法返回。ASan/UBSan 对完整规则批次与 4 盘搜索对局执行通过。[穷举对照源码](src/search_check.cpp) · [穷举结果](logs/search-check.log) · [消毒器运行记录](logs/sanitizers.log)

## 搜索与估值接口

- 迭代加深使用 PVS / Alpha-Beta，节点或时限中断后返回最后一层完整结果。第一层尚未完成时返回合法备选。Zobrist 键包含双方子种、格位和行棋方，置换表额外计入绝对手数，保存深度、上下界与相对杀棋步数。着序使用置换表着、碰子收益、双杀手和历史分。[搜索源码](src/search.hpp)
- 静态搜索最多展开 3 层战术着，包含所有碰子与走完即可威胁军旗的安静着。己旗受直接威胁时搜索所有合法应手。可立即夺旗、无着、手数边界都有显式判定；最后一手还检查能否困死对方。全阶段关闭空步裁剪。[搜索源码](src/search.hpp)
- 第 0 代按子力阶梯、朝敌旗推进和占营加分，大本营内的活动棋子折价。增量分在落子和移子时维护。下一棒可为 `Search` 传入 `int(const Position&)` 估值函数，并从 `Position::put/remove` 接入增量更新。搜索对象每个线程独立。[估值与局面](src/position.hpp) · [搜索入口](src/search.hpp)
- 实战根节点对无碰子阶段反复出现的全盘位置和己方阵形计入选步代价，碰子后重新计数。双方共用同一套逻辑。这个代价影响选步，裁判仍允许重复直到正常终局。在同一批开发开局上，深度 3 对 1 从 170 胜、19 负、11 平变为 184 胜、16 负、0 平。正式验收使用新开局与更高的两个深度。[调整前](logs/depth-v1.log) · [调整后](logs/depth-v2.log)

### 保守 LMR 的等时对照

候选实现对非主变化、剩余深度至少 4、排序第 7 着之后的安静着少搜 1 层。双方各有至少 8 枚可动子，避开旗受威胁、逼旗、进出营、进入大本营和杀手着；缩减搜索超过当前下界时恢复原深度。每对开局交换候选执色，只切换 LMR。双方各自按照相同逐步墙钟预算搜索，日志记录了每方实际累计耗时与减深次数。

| 每步时限 | 开局对数 | LMR 胜 / 负 / 平 | 实际减深次数 |
|---|---:|---:|---:|
| 6 ms | 32 | 29 / 35 / 0 | 32,154 |
| 20 ms | 100 | 107 / 91 / 2 | 1,655,649 |
| 20 ms，独立复测 | 100 | 99 / 97 / 4 | 1,703,481 |

6 ms 组落后，20 ms 的首次优势在独立复测中缩到两盘，证据不足以支持默认启用。**发布二进制在编译期排除 LMR**。保守 LMR 实现在 `JUNQI_LMR_TRIAL` 下可单独构建，供复现实验。另由原裁判重放了这三批共 464 盘，结果均相符。[6 ms 全谱](logs/lmr.log) · [20 ms 全谱](logs/lmr-confirmation.log) · [20 ms 复测全谱](logs/lmr-replication.log) · [裁判核对](logs/lmr-audit.log)

## 单核吞吐与深度闸门

吞吐测量使用单个搜索线程，预热一次，再在 1,024 个独立合法完整开局上各搜索 12,000 节点，每个样本使用冷置换表。计时覆盖一次 `Search::choose`，以全部实际访问节点除以总搜索秒数；不含构造搜索对象、生成开局、进程启动和日志 I/O。macOS 自行调度核心。共访问 12,288,000 节点，其中 11,095,013 为静态搜索节点，耗时 0.711817474 秒。**17,262,852 nodes/s，平均 0.695 ms/步**，中位数 0.692 ms，P95 为 0.810 ms。固定节点预算下，9 个开局完成深度 2，514 个完成深度 3，501 个完成深度 4。[逐样本计时](logs/bench-final.log)

正式深度验证抽取连续种子 990100 至 990199。每对保持红蓝棋子布局和红先规则一致，交换使用深搜的一方。双方使用同一发布引擎、相同静态搜索上限与历史逻辑，每方独立保留自己的搜索表。主搜索分别使用深度 4 与 2，均不限节点和时间。分母包含全部 200 盘，平局未折算成胜局。

| 深搜执色 | 胜 | 负 | 1,023 手未决 |
|---|---:|---:|---:|
| 红 | 95 | 4 | 1 |
| 蓝 | 92 | 8 | 0 |
| 合计 | **187** | **12** | **1** |

深搜胜率 **93.5%**，满手数平局率 **0.5%**。按开局对统计，87 对深搜双胜、12 对各胜一盘、1 对一胜一平。原裁判按种子重建全部布阵，再按原始棋谱检查每步合法性和终局，共有 195 盘夺旗、4 盘无着、1 盘未决，12,502 手全部吻合。[200 盘完整棋谱](logs/arena.log) · [裁判重放](logs/audit.log)

## 编译、运行与复现

以下命令在项目根目录运行。编译使用 Apple clang++ 17、C++20、`-O3 -mcpu=native`，包括发布构建在内均保留断言。

```sh
cd '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open'
make build/junqi build/search-check build/junqi-lmr
build/search-check
build/junqi parity 256 20261128
build/junqi bench 1024 12000 700100
build/junqi arena depth 100 4 2 4 990100 > build/arena-replay.log
build/junqi audit build/arena-replay.log 100 990100
build/junqi layout 990100 | build/junqi move
```

`move` 从标准输入读取开局 60 格，按从上到下、每行从左到右编号 0–59。空格编码 0，红子为 `rank+1`，蓝子取其负数，rank 采用原规则常量。开局之后可追加实际历史的 `from to` 整数对，程序逐步校验并恢复轮次、历史及手数。返回下一着、完成深度、分数和实际节点数；终局返回结果码（0 红胜、1 蓝胜、−1 未决）。下列命令从同一开局继续已验证的第一步。[实测 CLI 输入与返回](logs/cli.log)

```sh
(build/junqi layout 990100 && echo '25 21') | build/junqi move 12000
build/junqi-lmr arena lmr 32 6 6 4 620100
build/junqi-lmr arena lmr 100 20 20 4 732100
build/junqi-lmr arena lmr 100 20 20 4 846100
clang++ -std=c++20 -O1 -g -fsanitize=address,undefined -fno-omit-frame-pointer src/main.cpp -o build/junqi-sanitize
build/junqi-sanitize parity 256 20261128
build/junqi-sanitize arena depth 2 3 1 1 350001
```

固定深度和节点数的测试可在相同编译环境重放。墙钟实验受系统负载影响，复跑的着法与胜负可能变化。棋谱日志中的 `moves` 以 `from*60+to` 编码，`candidate_side` 为深搜方或 LMR 方的颜色。

## 完整实测日志

下方嵌入正式验收的原始输出。开发小样、消毒器和等时实验的每盘记录按上文链接保存；所有日志均随项目交付。[日志目录](logs/) · [构建输出](logs/build.log)

<details>
<summary>规则对拍 · 256 盘与终局夹具</summary>

```text
fixtures=bomb_flag_at_cap,immobile_at_cap,unresolved_at_cap,search_flag,search_terminal pass
game=0 seed=20261128 plies=344 result=1
game=1 seed=20261129 plies=452 result=1
game=2 seed=20261130 plies=358 result=1
game=3 seed=20261131 plies=236 result=1
game=4 seed=20261132 plies=291 result=0
game=5 seed=20261133 plies=276 result=1
game=6 seed=20261134 plies=355 result=0
game=7 seed=20261135 plies=401 result=0
game=8 seed=20261136 plies=360 result=1
game=9 seed=20261137 plies=210 result=1
game=10 seed=20261138 plies=306 result=1
game=11 seed=20261139 plies=327 result=0
game=12 seed=20261140 plies=432 result=1
game=13 seed=20261141 plies=303 result=0
game=14 seed=20261142 plies=390 result=1
game=15 seed=20261143 plies=229 result=0
game=16 seed=20261144 plies=205 result=0
game=17 seed=20261145 plies=361 result=0
game=18 seed=20261146 plies=204 result=1
game=19 seed=20261147 plies=249 result=0
game=20 seed=20261148 plies=257 result=0
game=21 seed=20261149 plies=271 result=0
game=22 seed=20261150 plies=405 result=0
game=23 seed=20261151 plies=343 result=0
game=24 seed=20261152 plies=253 result=0
game=25 seed=20261153 plies=293 result=0
game=26 seed=20261154 plies=367 result=0
game=27 seed=20261155 plies=413 result=0
game=28 seed=20261156 plies=268 result=1
game=29 seed=20261157 plies=293 result=0
game=30 seed=20261158 plies=216 result=1
game=31 seed=20261159 plies=370 result=1
game=32 seed=20261160 plies=321 result=0
game=33 seed=20261161 plies=322 result=1
game=34 seed=20261162 plies=257 result=0
game=35 seed=20261163 plies=265 result=0
game=36 seed=20261164 plies=267 result=0
game=37 seed=20261165 plies=447 result=0
game=38 seed=20261166 plies=460 result=1
game=39 seed=20261167 plies=373 result=0
game=40 seed=20261168 plies=306 result=1
game=41 seed=20261169 plies=438 result=1
game=42 seed=20261170 plies=415 result=0
game=43 seed=20261171 plies=331 result=0
game=44 seed=20261172 plies=283 result=0
game=45 seed=20261173 plies=333 result=0
game=46 seed=20261174 plies=301 result=0
game=47 seed=20261175 plies=301 result=0
game=48 seed=20261176 plies=378 result=1
game=49 seed=20261177 plies=366 result=1
game=50 seed=20261178 plies=332 result=1
game=51 seed=20261179 plies=318 result=1
game=52 seed=20261180 plies=373 result=0
game=53 seed=20261181 plies=312 result=1
game=54 seed=20261182 plies=287 result=0
game=55 seed=20261183 plies=251 result=0
game=56 seed=20261184 plies=261 result=0
game=57 seed=20261185 plies=472 result=1
game=58 seed=20261186 plies=258 result=1
game=59 seed=20261187 plies=352 result=1
game=60 seed=20261188 plies=351 result=0
game=61 seed=20261189 plies=299 result=0
game=62 seed=20261190 plies=421 result=0
game=63 seed=20261191 plies=231 result=0
game=64 seed=20261192 plies=332 result=1
game=65 seed=20261193 plies=196 result=1
game=66 seed=20261194 plies=410 result=1
game=67 seed=20261195 plies=376 result=1
game=68 seed=20261196 plies=337 result=0
game=69 seed=20261197 plies=385 result=0
game=70 seed=20261198 plies=369 result=0
game=71 seed=20261199 plies=318 result=1
game=72 seed=20261200 plies=241 result=0
game=73 seed=20261201 plies=331 result=0
game=74 seed=20261202 plies=250 result=1
game=75 seed=20261203 plies=288 result=1
game=76 seed=20261204 plies=325 result=0
game=77 seed=20261205 plies=319 result=0
game=78 seed=20261206 plies=253 result=0
game=79 seed=20261207 plies=400 result=1
game=80 seed=20261208 plies=411 result=0
game=81 seed=20261209 plies=251 result=0
game=82 seed=20261210 plies=231 result=0
game=83 seed=20261211 plies=384 result=1
game=84 seed=20261212 plies=396 result=1
game=85 seed=20261213 plies=327 result=0
game=86 seed=20261214 plies=259 result=0
game=87 seed=20261215 plies=277 result=0
game=88 seed=20261216 plies=382 result=1
game=89 seed=20261217 plies=294 result=1
game=90 seed=20261218 plies=376 result=1
game=91 seed=20261219 plies=320 result=1
game=92 seed=20261220 plies=503 result=0
game=93 seed=20261221 plies=324 result=1
game=94 seed=20261222 plies=334 result=1
game=95 seed=20261223 plies=283 result=0
game=96 seed=20261224 plies=346 result=1
game=97 seed=20261225 plies=328 result=1
game=98 seed=20261226 plies=302 result=1
game=99 seed=20261227 plies=442 result=1
game=100 seed=20261228 plies=471 result=0
game=101 seed=20261229 plies=530 result=1
game=102 seed=20261230 plies=558 result=1
game=103 seed=20261231 plies=303 result=0
game=104 seed=20261232 plies=288 result=1
game=105 seed=20261233 plies=464 result=1
game=106 seed=20261234 plies=183 result=0
game=107 seed=20261235 plies=311 result=0
game=108 seed=20261236 plies=258 result=1
game=109 seed=20261237 plies=253 result=0
game=110 seed=20261238 plies=286 result=1
game=111 seed=20261239 plies=423 result=0
game=112 seed=20261240 plies=331 result=0
game=113 seed=20261241 plies=302 result=1
game=114 seed=20261242 plies=252 result=1
game=115 seed=20261243 plies=391 result=0
game=116 seed=20261244 plies=269 result=0
game=117 seed=20261245 plies=358 result=1
game=118 seed=20261246 plies=378 result=1
game=119 seed=20261247 plies=266 result=1
game=120 seed=20261248 plies=263 result=0
game=121 seed=20261249 plies=390 result=1
game=122 seed=20261250 plies=271 result=0
game=123 seed=20261251 plies=325 result=0
game=124 seed=20261252 plies=171 result=0
game=125 seed=20261253 plies=403 result=0
game=126 seed=20261254 plies=363 result=0
game=127 seed=20261255 plies=326 result=1
game=128 seed=20261256 plies=255 result=0
game=129 seed=20261257 plies=263 result=0
game=130 seed=20261258 plies=263 result=0
game=131 seed=20261259 plies=401 result=0
game=132 seed=20261260 plies=327 result=0
game=133 seed=20261261 plies=382 result=1
game=134 seed=20261262 plies=537 result=0
game=135 seed=20261263 plies=278 result=1
game=136 seed=20261264 plies=339 result=0
game=137 seed=20261265 plies=214 result=1
game=138 seed=20261266 plies=394 result=1
game=139 seed=20261267 plies=308 result=1
game=140 seed=20261268 plies=357 result=0
game=141 seed=20261269 plies=305 result=0
game=142 seed=20261270 plies=287 result=0
game=143 seed=20261271 plies=347 result=0
game=144 seed=20261272 plies=368 result=1
game=145 seed=20261273 plies=331 result=0
game=146 seed=20261274 plies=288 result=1
game=147 seed=20261275 plies=285 result=0
game=148 seed=20261276 plies=341 result=0
game=149 seed=20261277 plies=367 result=0
game=150 seed=20261278 plies=383 result=0
game=151 seed=20261279 plies=508 result=1
game=152 seed=20261280 plies=340 result=1
game=153 seed=20261281 plies=191 result=0
game=154 seed=20261282 plies=338 result=1
game=155 seed=20261283 plies=304 result=1
game=156 seed=20261284 plies=464 result=1
game=157 seed=20261285 plies=293 result=0
game=158 seed=20261286 plies=381 result=0
game=159 seed=20261287 plies=347 result=0
game=160 seed=20261288 plies=211 result=0
game=161 seed=20261289 plies=334 result=1
game=162 seed=20261290 plies=301 result=0
game=163 seed=20261291 plies=220 result=1
game=164 seed=20261292 plies=283 result=0
game=165 seed=20261293 plies=261 result=0
game=166 seed=20261294 plies=307 result=0
game=167 seed=20261295 plies=314 result=1
game=168 seed=20261296 plies=343 result=0
game=169 seed=20261297 plies=270 result=1
game=170 seed=20261298 plies=214 result=1
game=171 seed=20261299 plies=230 result=1
game=172 seed=20261300 plies=313 result=0
game=173 seed=20261301 plies=497 result=0
game=174 seed=20261302 plies=273 result=0
game=175 seed=20261303 plies=278 result=1
game=176 seed=20261304 plies=477 result=0
game=177 seed=20261305 plies=209 result=0
game=178 seed=20261306 plies=288 result=1
game=179 seed=20261307 plies=386 result=1
game=180 seed=20261308 plies=315 result=0
game=181 seed=20261309 plies=218 result=1
game=182 seed=20261310 plies=399 result=0
game=183 seed=20261311 plies=179 result=0
game=184 seed=20261312 plies=291 result=0
game=185 seed=20261313 plies=415 result=0
game=186 seed=20261314 plies=469 result=0
game=187 seed=20261315 plies=332 result=1
game=188 seed=20261316 plies=279 result=0
game=189 seed=20261317 plies=402 result=1
game=190 seed=20261318 plies=339 result=0
game=191 seed=20261319 plies=202 result=1
game=192 seed=20261320 plies=440 result=1
game=193 seed=20261321 plies=393 result=0
game=194 seed=20261322 plies=265 result=0
game=195 seed=20261323 plies=290 result=1
game=196 seed=20261324 plies=356 result=1
game=197 seed=20261325 plies=357 result=0
game=198 seed=20261326 plies=307 result=0
game=199 seed=20261327 plies=146 result=1
game=200 seed=20261328 plies=424 result=1
game=201 seed=20261329 plies=425 result=0
game=202 seed=20261330 plies=371 result=0
game=203 seed=20261331 plies=325 result=0
game=204 seed=20261332 plies=236 result=1
game=205 seed=20261333 plies=276 result=1
game=206 seed=20261334 plies=339 result=0
game=207 seed=20261335 plies=291 result=0
game=208 seed=20261336 plies=499 result=0
game=209 seed=20261337 plies=326 result=1
game=210 seed=20261338 plies=438 result=1
game=211 seed=20261339 plies=322 result=1
game=212 seed=20261340 plies=271 result=0
game=213 seed=20261341 plies=326 result=1
game=214 seed=20261342 plies=285 result=0
game=215 seed=20261343 plies=335 result=0
game=216 seed=20261344 plies=381 result=0
game=217 seed=20261345 plies=339 result=0
game=218 seed=20261346 plies=386 result=1
game=219 seed=20261347 plies=340 result=1
game=220 seed=20261348 plies=298 result=1
game=221 seed=20261349 plies=197 result=0
game=222 seed=20261350 plies=277 result=0
game=223 seed=20261351 plies=187 result=0
game=224 seed=20261352 plies=373 result=0
game=225 seed=20261353 plies=277 result=0
game=226 seed=20261354 plies=366 result=1
game=227 seed=20261355 plies=263 result=0
game=228 seed=20261356 plies=420 result=1
game=229 seed=20261357 plies=388 result=1
game=230 seed=20261358 plies=314 result=1
game=231 seed=20261359 plies=338 result=1
game=232 seed=20261360 plies=388 result=1
game=233 seed=20261361 plies=222 result=1
game=234 seed=20261362 plies=316 result=1
game=235 seed=20261363 plies=377 result=0
game=236 seed=20261364 plies=292 result=1
game=237 seed=20261365 plies=283 result=0
game=238 seed=20261366 plies=445 result=0
game=239 seed=20261367 plies=318 result=1
game=240 seed=20261368 plies=373 result=0
game=241 seed=20261369 plies=274 result=1
game=242 seed=20261370 plies=273 result=0
game=243 seed=20261371 plies=249 result=0
game=244 seed=20261372 plies=360 result=1
game=245 seed=20261373 plies=281 result=0
game=246 seed=20261374 plies=310 result=1
game=247 seed=20261375 plies=365 result=0
game=248 seed=20261376 plies=255 result=0
game=249 seed=20261377 plies=325 result=0
game=250 seed=20261378 plies=314 result=1
game=251 seed=20261379 plies=608 result=1
game=252 seed=20261380 plies=263 result=0
game=253 seed=20261381 plies=170 result=1
game=254 seed=20261382 plies=378 result=1
game=255 seed=20261383 plies=276 result=1
games=256 plies=83544 differences=0 flag=32 immobile=224 cap=0 marshal_losses=357 engineer_curves=1405 bomb_contacts=932 engineer_mines=63
```

</details>

<details>
<summary>搜索穷举与预算边界</summary>

```text
fixture=0 depth=2 score=29997 nodes=185 pass
fixture=1 depth=2 score=-93 nodes=158 pass
fixture=2 depth=2 score=29997 nodes=185 pass
fixture=3 depth=2 score=-29996 nodes=124 pass
fixture=4 depth=2 score=29997 nodes=182 pass
fixture=5 depth=2 score=-99 nodes=335 pass
fixture=6 depth=1 score=733 nodes=19 pass
fixture=7 depth=2 score=733 nodes=46 pass
fixture=8 depth=1 score=0 nodes=19 pass
fixture=9 depth=2 score=0 nodes=36 pass
budget limits and fallback moves pass
```

</details>

<details>
<summary>单线程测速 · 1,024 个样本</summary>

```text
sample=0 seed=700100 nodes=12000 qnodes=10544 completed_depth=4 seconds=0.00106525
sample=1 seed=700101 nodes=12000 qnodes=11297 completed_depth=3 seconds=0.000979041
sample=2 seed=700102 nodes=12000 qnodes=10883 completed_depth=3 seconds=0.000979583
sample=3 seed=700103 nodes=12000 qnodes=11313 completed_depth=3 seconds=0.001018083
sample=4 seed=700104 nodes=12000 qnodes=10529 completed_depth=4 seconds=0.00107425
sample=5 seed=700105 nodes=12000 qnodes=11258 completed_depth=3 seconds=0.00093
sample=6 seed=700106 nodes=12000 qnodes=10302 completed_depth=4 seconds=0.001093833
sample=7 seed=700107 nodes=12000 qnodes=10362 completed_depth=4 seconds=0.001054333
sample=8 seed=700108 nodes=12000 qnodes=10957 completed_depth=3 seconds=0.001016041
sample=9 seed=700109 nodes=12000 qnodes=10521 completed_depth=4 seconds=0.000919334
sample=10 seed=700110 nodes=12000 qnodes=11413 completed_depth=3 seconds=0.00090175
sample=11 seed=700111 nodes=12000 qnodes=10478 completed_depth=4 seconds=0.000960667
sample=12 seed=700112 nodes=12000 qnodes=11443 completed_depth=3 seconds=0.0008145
sample=13 seed=700113 nodes=12000 qnodes=10814 completed_depth=3 seconds=0.000833709
sample=14 seed=700114 nodes=12000 qnodes=10447 completed_depth=4 seconds=0.000939375
sample=15 seed=700115 nodes=12000 qnodes=10582 completed_depth=4 seconds=0.000885958
sample=16 seed=700116 nodes=12000 qnodes=10186 completed_depth=4 seconds=0.001000333
sample=17 seed=700117 nodes=12000 qnodes=10590 completed_depth=4 seconds=0.000832833
sample=18 seed=700118 nodes=12000 qnodes=11441 completed_depth=3 seconds=0.000741708
sample=19 seed=700119 nodes=12000 qnodes=10526 completed_depth=4 seconds=0.000893334
sample=20 seed=700120 nodes=12000 qnodes=10545 completed_depth=4 seconds=0.000886709
sample=21 seed=700121 nodes=12000 qnodes=10673 completed_depth=3 seconds=0.000776167
sample=22 seed=700122 nodes=12000 qnodes=10470 completed_depth=4 seconds=0.000800792
sample=23 seed=700123 nodes=12000 qnodes=10214 completed_depth=4 seconds=0.000899625
sample=24 seed=700124 nodes=12000 qnodes=11361 completed_depth=3 seconds=0.000717125
sample=25 seed=700125 nodes=12000 qnodes=10428 completed_depth=4 seconds=0.000875042
sample=26 seed=700126 nodes=12000 qnodes=10551 completed_depth=4 seconds=0.000919958
sample=27 seed=700127 nodes=12000 qnodes=10197 completed_depth=4 seconds=0.000900667
sample=28 seed=700128 nodes=12000 qnodes=11154 completed_depth=3 seconds=0.000766666
sample=29 seed=700129 nodes=12000 qnodes=10536 completed_depth=4 seconds=0.000825417
sample=30 seed=700130 nodes=12000 qnodes=10703 completed_depth=3 seconds=0.000786958
sample=31 seed=700131 nodes=12000 qnodes=10600 completed_depth=4 seconds=0.000789875
sample=32 seed=700132 nodes=12000 qnodes=10245 completed_depth=4 seconds=0.000847541
sample=33 seed=700133 nodes=12000 qnodes=10060 completed_depth=4 seconds=0.000848917
sample=34 seed=700134 nodes=12000 qnodes=11318 completed_depth=3 seconds=0.000737875
sample=35 seed=700135 nodes=12000 qnodes=10465 completed_depth=4 seconds=0.000788875
sample=36 seed=700136 nodes=12000 qnodes=11552 completed_depth=3 seconds=0.00075875
sample=37 seed=700137 nodes=12000 qnodes=11544 completed_depth=3 seconds=0.000749958
sample=38 seed=700138 nodes=12000 qnodes=11564 completed_depth=3 seconds=0.000671041
sample=39 seed=700139 nodes=12000 qnodes=11601 completed_depth=3 seconds=0.000628042
sample=40 seed=700140 nodes=12000 qnodes=10838 completed_depth=3 seconds=0.000727917
sample=41 seed=700141 nodes=12000 qnodes=10949 completed_depth=3 seconds=0.0007105
sample=42 seed=700142 nodes=12000 qnodes=10396 completed_depth=4 seconds=0.000766459
sample=43 seed=700143 nodes=12000 qnodes=10564 completed_depth=4 seconds=0.000753542
sample=44 seed=700144 nodes=12000 qnodes=11425 completed_depth=3 seconds=0.000816834
sample=45 seed=700145 nodes=12000 qnodes=11475 completed_depth=3 seconds=0.000633292
sample=46 seed=700146 nodes=12000 qnodes=10863 completed_depth=3 seconds=0.000719584
sample=47 seed=700147 nodes=12000 qnodes=11051 completed_depth=3 seconds=0.000748708
sample=48 seed=700148 nodes=12000 qnodes=10608 completed_depth=4 seconds=0.000780792
sample=49 seed=700149 nodes=12000 qnodes=10472 completed_depth=4 seconds=0.000751167
sample=50 seed=700150 nodes=12000 qnodes=11183 completed_depth=3 seconds=0.00067375
sample=51 seed=700151 nodes=12000 qnodes=10937 completed_depth=3 seconds=0.000666875
sample=52 seed=700152 nodes=12000 qnodes=10449 completed_depth=4 seconds=0.000713208
sample=53 seed=700153 nodes=12000 qnodes=10570 completed_depth=4 seconds=0.000670125
sample=54 seed=700154 nodes=12000 qnodes=11100 completed_depth=3 seconds=0.000673709
sample=55 seed=700155 nodes=12000 qnodes=10525 completed_depth=4 seconds=0.000699875
sample=56 seed=700156 nodes=12000 qnodes=10147 completed_depth=4 seconds=0.000784625
sample=57 seed=700157 nodes=12000 qnodes=10540 completed_depth=4 seconds=0.000769
sample=58 seed=700158 nodes=12000 qnodes=10247 completed_depth=4 seconds=0.000758375
sample=59 seed=700159 nodes=12000 qnodes=10628 completed_depth=4 seconds=0.000731209
sample=60 seed=700160 nodes=12000 qnodes=11086 completed_depth=3 seconds=0.000670417
sample=61 seed=700161 nodes=12000 qnodes=11025 completed_depth=3 seconds=0.000693
sample=62 seed=700162 nodes=12000 qnodes=10719 completed_depth=4 seconds=0.000673167
sample=63 seed=700163 nodes=12000 qnodes=11063 completed_depth=3 seconds=0.000691834
sample=64 seed=700164 nodes=12000 qnodes=11573 completed_depth=3 seconds=0.000646667
sample=65 seed=700165 nodes=12000 qnodes=10375 completed_depth=4 seconds=0.00080725
sample=66 seed=700166 nodes=12000 qnodes=11604 completed_depth=3 seconds=0.0006655
sample=67 seed=700167 nodes=12000 qnodes=10481 completed_depth=4 seconds=0.000795375
sample=68 seed=700168 nodes=12000 qnodes=10615 completed_depth=4 seconds=0.000758667
sample=69 seed=700169 nodes=12000 qnodes=10707 completed_depth=4 seconds=0.000712875
sample=70 seed=700170 nodes=12000 qnodes=11228 completed_depth=3 seconds=0.000608125
sample=71 seed=700171 nodes=12000 qnodes=10468 completed_depth=4 seconds=0.0006695
sample=72 seed=700172 nodes=12000 qnodes=10692 completed_depth=4 seconds=0.000642708
sample=73 seed=700173 nodes=12000 qnodes=11402 completed_depth=3 seconds=0.000667708
sample=74 seed=700174 nodes=12000 qnodes=11434 completed_depth=3 seconds=0.000610667
sample=75 seed=700175 nodes=12000 qnodes=11504 completed_depth=3 seconds=0.000659041
sample=76 seed=700176 nodes=12000 qnodes=10586 completed_depth=4 seconds=0.000669417
sample=77 seed=700177 nodes=12000 qnodes=10600 completed_depth=4 seconds=0.000714458
sample=78 seed=700178 nodes=12000 qnodes=10058 completed_depth=4 seconds=0.000743958
sample=79 seed=700179 nodes=12000 qnodes=11095 completed_depth=3 seconds=0.000615583
sample=80 seed=700180 nodes=12000 qnodes=10525 completed_depth=4 seconds=0.000766542
sample=81 seed=700181 nodes=12000 qnodes=10426 completed_depth=4 seconds=0.000768375
sample=82 seed=700182 nodes=12000 qnodes=10448 completed_depth=4 seconds=0.000686458
sample=83 seed=700183 nodes=12000 qnodes=11443 completed_depth=3 seconds=0.000583917
sample=84 seed=700184 nodes=12000 qnodes=11071 completed_depth=3 seconds=0.000624959
sample=85 seed=700185 nodes=12000 qnodes=10875 completed_depth=3 seconds=0.000649291
sample=86 seed=700186 nodes=12000 qnodes=11672 completed_depth=3 seconds=0.000603041
sample=87 seed=700187 nodes=12000 qnodes=10458 completed_depth=4 seconds=0.000688792
sample=88 seed=700188 nodes=12000 qnodes=10570 completed_depth=4 seconds=0.0006875
sample=89 seed=700189 nodes=12000 qnodes=10369 completed_depth=4 seconds=0.000831334
sample=90 seed=700190 nodes=12000 qnodes=10532 completed_depth=4 seconds=0.000809792
sample=91 seed=700191 nodes=12000 qnodes=10580 completed_depth=4 seconds=0.000689167
sample=92 seed=700192 nodes=12000 qnodes=11741 completed_depth=3 seconds=0.000512042
sample=93 seed=700193 nodes=12000 qnodes=10593 completed_depth=4 seconds=0.000711541
sample=94 seed=700194 nodes=12000 qnodes=10407 completed_depth=4 seconds=0.000655333
sample=95 seed=700195 nodes=12000 qnodes=11471 completed_depth=3 seconds=0.000563125
sample=96 seed=700196 nodes=12000 qnodes=10385 completed_depth=4 seconds=0.00069225
sample=97 seed=700197 nodes=12000 qnodes=11765 completed_depth=3 seconds=0.00056825
sample=98 seed=700198 nodes=12000 qnodes=11573 completed_depth=3 seconds=0.000626959
sample=99 seed=700199 nodes=12000 qnodes=10189 completed_depth=4 seconds=0.000683083
sample=100 seed=700200 nodes=12000 qnodes=10286 completed_depth=4 seconds=0.000741083
sample=101 seed=700201 nodes=12000 qnodes=10469 completed_depth=4 seconds=0.0007375
sample=102 seed=700202 nodes=12000 qnodes=11069 completed_depth=3 seconds=0.000703583
sample=103 seed=700203 nodes=12000 qnodes=11497 completed_depth=3 seconds=0.000545833
sample=104 seed=700204 nodes=12000 qnodes=11428 completed_depth=3 seconds=0.000604333
sample=105 seed=700205 nodes=12000 qnodes=11312 completed_depth=3 seconds=0.000607208
sample=106 seed=700206 nodes=12000 qnodes=11352 completed_depth=3 seconds=0.000601208
sample=107 seed=700207 nodes=12000 qnodes=11451 completed_depth=3 seconds=0.000624833
sample=108 seed=700208 nodes=12000 qnodes=10785 completed_depth=3 seconds=0.000654
sample=109 seed=700209 nodes=12000 qnodes=10720 completed_depth=3 seconds=0.000695333
sample=110 seed=700210 nodes=12000 qnodes=11498 completed_depth=3 seconds=0.00063125
sample=111 seed=700211 nodes=12000 qnodes=11525 completed_depth=3 seconds=0.000586417
sample=112 seed=700212 nodes=12000 qnodes=11182 completed_depth=3 seconds=0.000686375
sample=113 seed=700213 nodes=12000 qnodes=10332 completed_depth=4 seconds=0.000708708
sample=114 seed=700214 nodes=12000 qnodes=11211 completed_depth=3 seconds=0.000624083
sample=115 seed=700215 nodes=12000 qnodes=10946 completed_depth=3 seconds=0.000662416
sample=116 seed=700216 nodes=12000 qnodes=11127 completed_depth=3 seconds=0.000761458
sample=117 seed=700217 nodes=12000 qnodes=10394 completed_depth=4 seconds=0.000725375
sample=118 seed=700218 nodes=12000 qnodes=11336 completed_depth=3 seconds=0.000663375
sample=119 seed=700219 nodes=12000 qnodes=11140 completed_depth=3 seconds=0.000642542
sample=120 seed=700220 nodes=12000 qnodes=11568 completed_depth=3 seconds=0.000620333
sample=121 seed=700221 nodes=12000 qnodes=10218 completed_depth=4 seconds=0.000792667
sample=122 seed=700222 nodes=12000 qnodes=11012 completed_depth=3 seconds=0.000638667
sample=123 seed=700223 nodes=12000 qnodes=10444 completed_depth=4 seconds=0.000740541
sample=124 seed=700224 nodes=12000 qnodes=10468 completed_depth=4 seconds=0.000713667
sample=125 seed=700225 nodes=12000 qnodes=10532 completed_depth=4 seconds=0.000685334
sample=126 seed=700226 nodes=12000 qnodes=10418 completed_depth=4 seconds=0.000724708
sample=127 seed=700227 nodes=12000 qnodes=10663 completed_depth=4 seconds=0.0007125
sample=128 seed=700228 nodes=12000 qnodes=10866 completed_depth=3 seconds=0.000654166
sample=129 seed=700229 nodes=12000 qnodes=10485 completed_depth=4 seconds=0.000699166
sample=130 seed=700230 nodes=12000 qnodes=10164 completed_depth=4 seconds=0.000727416
sample=131 seed=700231 nodes=12000 qnodes=10421 completed_depth=4 seconds=0.00066925
sample=132 seed=700232 nodes=12000 qnodes=10847 completed_depth=3 seconds=0.00067125
sample=133 seed=700233 nodes=12000 qnodes=10660 completed_depth=3 seconds=0.000671833
sample=134 seed=700234 nodes=12000 qnodes=10778 completed_depth=4 seconds=0.0006705
sample=135 seed=700235 nodes=12000 qnodes=11415 completed_depth=3 seconds=0.000841
sample=136 seed=700236 nodes=12000 qnodes=10605 completed_depth=4 seconds=0.000718625
sample=137 seed=700237 nodes=12000 qnodes=10357 completed_depth=4 seconds=0.000704375
sample=138 seed=700238 nodes=12000 qnodes=10518 completed_depth=4 seconds=0.000695292
sample=139 seed=700239 nodes=12000 qnodes=10734 completed_depth=4 seconds=0.000666125
sample=140 seed=700240 nodes=12000 qnodes=10385 completed_depth=4 seconds=0.000736125
sample=141 seed=700241 nodes=12000 qnodes=11491 completed_depth=3 seconds=0.000595333
sample=142 seed=700242 nodes=12000 qnodes=10300 completed_depth=4 seconds=0.00073025
sample=143 seed=700243 nodes=12000 qnodes=10455 completed_depth=4 seconds=0.000700959
sample=144 seed=700244 nodes=12000 qnodes=11018 completed_depth=3 seconds=0.000637916
sample=145 seed=700245 nodes=12000 qnodes=10534 completed_depth=4 seconds=0.000725458
sample=146 seed=700246 nodes=12000 qnodes=10526 completed_depth=4 seconds=0.000753584
sample=147 seed=700247 nodes=12000 qnodes=10550 completed_depth=4 seconds=0.000688458
sample=148 seed=700248 nodes=12000 qnodes=11252 completed_depth=3 seconds=0.000523959
sample=149 seed=700249 nodes=12000 qnodes=10305 completed_depth=4 seconds=0.000657916
sample=150 seed=700250 nodes=12000 qnodes=11242 completed_depth=3 seconds=0.000656125
sample=151 seed=700251 nodes=12000 qnodes=11152 completed_depth=3 seconds=0.000653209
sample=152 seed=700252 nodes=12000 qnodes=11342 completed_depth=3 seconds=0.000616084
sample=153 seed=700253 nodes=12000 qnodes=10828 completed_depth=3 seconds=0.000695541
sample=154 seed=700254 nodes=12000 qnodes=10371 completed_depth=4 seconds=0.000740375
sample=155 seed=700255 nodes=12000 qnodes=10547 completed_depth=4 seconds=0.000733417
sample=156 seed=700256 nodes=12000 qnodes=11254 completed_depth=3 seconds=0.000678708
sample=157 seed=700257 nodes=12000 qnodes=11626 completed_depth=3 seconds=0.000622209
sample=158 seed=700258 nodes=12000 qnodes=10740 completed_depth=3 seconds=0.000743833
sample=159 seed=700259 nodes=12000 qnodes=10747 completed_depth=3 seconds=0.000821625
sample=160 seed=700260 nodes=12000 qnodes=10664 completed_depth=4 seconds=0.000748083
sample=161 seed=700261 nodes=12000 qnodes=11550 completed_depth=3 seconds=0.000618125
sample=162 seed=700262 nodes=12000 qnodes=11097 completed_depth=3 seconds=0.000644
sample=163 seed=700263 nodes=12000 qnodes=11082 completed_depth=3 seconds=0.000665792
sample=164 seed=700264 nodes=12000 qnodes=10347 completed_depth=4 seconds=0.000737041
sample=165 seed=700265 nodes=12000 qnodes=11218 completed_depth=3 seconds=0.000621416
sample=166 seed=700266 nodes=12000 qnodes=11603 completed_depth=3 seconds=0.000598042
sample=167 seed=700267 nodes=12000 qnodes=10578 completed_depth=4 seconds=0.000745625
sample=168 seed=700268 nodes=12000 qnodes=11515 completed_depth=3 seconds=0.000714666
sample=169 seed=700269 nodes=12000 qnodes=10505 completed_depth=4 seconds=0.000841667
sample=170 seed=700270 nodes=12000 qnodes=11258 completed_depth=3 seconds=0.000645834
sample=171 seed=700271 nodes=12000 qnodes=10922 completed_depth=3 seconds=0.000679042
sample=172 seed=700272 nodes=12000 qnodes=11243 completed_depth=3 seconds=0.000721708
sample=173 seed=700273 nodes=12000 qnodes=11120 completed_depth=3 seconds=0.00066475
sample=174 seed=700274 nodes=12000 qnodes=11457 completed_depth=3 seconds=0.000642416
sample=175 seed=700275 nodes=12000 qnodes=10551 completed_depth=4 seconds=0.00074425
sample=176 seed=700276 nodes=12000 qnodes=10815 completed_depth=3 seconds=0.000670417
sample=177 seed=700277 nodes=12000 qnodes=11660 completed_depth=3 seconds=0.000565
sample=178 seed=700278 nodes=12000 qnodes=11296 completed_depth=3 seconds=0.000660542
sample=179 seed=700279 nodes=12000 qnodes=10478 completed_depth=4 seconds=0.000784666
sample=180 seed=700280 nodes=12000 qnodes=11000 completed_depth=3 seconds=0.000836875
sample=181 seed=700281 nodes=12000 qnodes=11274 completed_depth=3 seconds=0.000601042
sample=182 seed=700282 nodes=12000 qnodes=11604 completed_depth=3 seconds=0.00058425
sample=183 seed=700283 nodes=12000 qnodes=10558 completed_depth=4 seconds=0.000716209
sample=184 seed=700284 nodes=12000 qnodes=11666 completed_depth=3 seconds=0.000627333
sample=185 seed=700285 nodes=12000 qnodes=10594 completed_depth=4 seconds=0.000732
sample=186 seed=700286 nodes=12000 qnodes=11730 completed_depth=3 seconds=0.000576083
sample=187 seed=700287 nodes=12000 qnodes=10544 completed_depth=4 seconds=0.000676083
sample=188 seed=700288 nodes=12000 qnodes=10546 completed_depth=4 seconds=0.000654709
sample=189 seed=700289 nodes=12000 qnodes=11452 completed_depth=3 seconds=0.000574125
sample=190 seed=700290 nodes=12000 qnodes=11029 completed_depth=3 seconds=0.000736208
sample=191 seed=700291 nodes=12000 qnodes=10602 completed_depth=4 seconds=0.0007945
sample=192 seed=700292 nodes=12000 qnodes=11609 completed_depth=3 seconds=0.000599667
sample=193 seed=700293 nodes=12000 qnodes=11122 completed_depth=3 seconds=0.000618542
sample=194 seed=700294 nodes=12000 qnodes=11342 completed_depth=3 seconds=0.000544459
sample=195 seed=700295 nodes=12000 qnodes=11591 completed_depth=3 seconds=0.000633292
sample=196 seed=700296 nodes=12000 qnodes=10482 completed_depth=4 seconds=0.000639542
sample=197 seed=700297 nodes=12000 qnodes=10730 completed_depth=3 seconds=0.000658
sample=198 seed=700298 nodes=12000 qnodes=10466 completed_depth=4 seconds=0.000714084
sample=199 seed=700299 nodes=12000 qnodes=10506 completed_depth=4 seconds=0.000709167
sample=200 seed=700300 nodes=12000 qnodes=11532 completed_depth=3 seconds=0.000661916
sample=201 seed=700301 nodes=12000 qnodes=10384 completed_depth=4 seconds=0.000747667
sample=202 seed=700302 nodes=12000 qnodes=10562 completed_depth=3 seconds=0.000752917
sample=203 seed=700303 nodes=12000 qnodes=10386 completed_depth=4 seconds=0.000734875
sample=204 seed=700304 nodes=12000 qnodes=11114 completed_depth=3 seconds=0.000545208
sample=205 seed=700305 nodes=12000 qnodes=10782 completed_depth=3 seconds=0.000746416
sample=206 seed=700306 nodes=12000 qnodes=11568 completed_depth=3 seconds=0.000556833
sample=207 seed=700307 nodes=12000 qnodes=10650 completed_depth=3 seconds=0.000626
sample=208 seed=700308 nodes=12000 qnodes=10390 completed_depth=4 seconds=0.000704125
sample=209 seed=700309 nodes=12000 qnodes=11155 completed_depth=3 seconds=0.000633209
sample=210 seed=700310 nodes=12000 qnodes=10635 completed_depth=4 seconds=0.000658666
sample=211 seed=700311 nodes=12000 qnodes=10155 completed_depth=4 seconds=0.000762666
sample=212 seed=700312 nodes=12000 qnodes=11483 completed_depth=3 seconds=0.000659416
sample=213 seed=700313 nodes=12000 qnodes=10908 completed_depth=3 seconds=0.000698042
sample=214 seed=700314 nodes=12000 qnodes=10733 completed_depth=4 seconds=0.000751542
sample=215 seed=700315 nodes=12000 qnodes=10743 completed_depth=3 seconds=0.000643625
sample=216 seed=700316 nodes=12000 qnodes=10199 completed_depth=4 seconds=0.00073
sample=217 seed=700317 nodes=12000 qnodes=10436 completed_depth=4 seconds=0.000715167
sample=218 seed=700318 nodes=12000 qnodes=11116 completed_depth=3 seconds=0.000683542
sample=219 seed=700319 nodes=12000 qnodes=11116 completed_depth=3 seconds=0.000594375
sample=220 seed=700320 nodes=12000 qnodes=11501 completed_depth=3 seconds=0.000612791
sample=221 seed=700321 nodes=12000 qnodes=11123 completed_depth=3 seconds=0.000710042
sample=222 seed=700322 nodes=12000 qnodes=11492 completed_depth=3 seconds=0.000643583
sample=223 seed=700323 nodes=12000 qnodes=11257 completed_depth=3 seconds=0.00068025
sample=224 seed=700324 nodes=12000 qnodes=10580 completed_depth=4 seconds=0.00079325
sample=225 seed=700325 nodes=12000 qnodes=10546 completed_depth=4 seconds=0.000751292
sample=226 seed=700326 nodes=12000 qnodes=10935 completed_depth=3 seconds=0.000588542
sample=227 seed=700327 nodes=12000 qnodes=10565 completed_depth=4 seconds=0.000683333
sample=228 seed=700328 nodes=12000 qnodes=10716 completed_depth=3 seconds=0.00067975
sample=229 seed=700329 nodes=12000 qnodes=10630 completed_depth=4 seconds=0.000644375
sample=230 seed=700330 nodes=12000 qnodes=11017 completed_depth=3 seconds=0.000608334
sample=231 seed=700331 nodes=12000 qnodes=11409 completed_depth=3 seconds=0.00055625
sample=232 seed=700332 nodes=12000 qnodes=11173 completed_depth=3 seconds=0.000634334
sample=233 seed=700333 nodes=12000 qnodes=11670 completed_depth=3 seconds=0.000506917
sample=234 seed=700334 nodes=12000 qnodes=11193 completed_depth=3 seconds=0.000624875
sample=235 seed=700335 nodes=12000 qnodes=11517 completed_depth=3 seconds=0.00057125
sample=236 seed=700336 nodes=12000 qnodes=10475 completed_depth=4 seconds=0.0007865
sample=237 seed=700337 nodes=12000 qnodes=10769 completed_depth=3 seconds=0.000735083
sample=238 seed=700338 nodes=12000 qnodes=10501 completed_depth=4 seconds=0.000646708
sample=239 seed=700339 nodes=12000 qnodes=10604 completed_depth=4 seconds=0.000637958
sample=240 seed=700340 nodes=12000 qnodes=11145 completed_depth=3 seconds=0.000609625
sample=241 seed=700341 nodes=12000 qnodes=10653 completed_depth=4 seconds=0.000682209
sample=242 seed=700342 nodes=12000 qnodes=11194 completed_depth=3 seconds=0.000596209
sample=243 seed=700343 nodes=12000 qnodes=11200 completed_depth=3 seconds=0.000628959
sample=244 seed=700344 nodes=12000 qnodes=11359 completed_depth=3 seconds=0.000649208
sample=245 seed=700345 nodes=12000 qnodes=10655 completed_depth=4 seconds=0.000669958
sample=246 seed=700346 nodes=12000 qnodes=10583 completed_depth=4 seconds=0.000730125
sample=247 seed=700347 nodes=12000 qnodes=10339 completed_depth=4 seconds=0.000779209
sample=248 seed=700348 nodes=12000 qnodes=10646 completed_depth=4 seconds=0.000737708
sample=249 seed=700349 nodes=12000 qnodes=10678 completed_depth=3 seconds=0.000687667
sample=250 seed=700350 nodes=12000 qnodes=11518 completed_depth=3 seconds=0.000614167
sample=251 seed=700351 nodes=12000 qnodes=10546 completed_depth=4 seconds=0.000678167
sample=252 seed=700352 nodes=12000 qnodes=11249 completed_depth=3 seconds=0.000667708
sample=253 seed=700353 nodes=12000 qnodes=10618 completed_depth=3 seconds=0.000682041
sample=254 seed=700354 nodes=12000 qnodes=11134 completed_depth=3 seconds=0.000688584
sample=255 seed=700355 nodes=12000 qnodes=11520 completed_depth=3 seconds=0.000571333
sample=256 seed=700356 nodes=12000 qnodes=11010 completed_depth=3 seconds=0.000706125
sample=257 seed=700357 nodes=12000 qnodes=10926 completed_depth=3 seconds=0.000608708
sample=258 seed=700358 nodes=12000 qnodes=10437 completed_depth=4 seconds=0.000763667
sample=259 seed=700359 nodes=12000 qnodes=10560 completed_depth=4 seconds=0.000782375
sample=260 seed=700360 nodes=12000 qnodes=10316 completed_depth=4 seconds=0.000730417
sample=261 seed=700361 nodes=12000 qnodes=10786 completed_depth=3 seconds=0.000692042
sample=262 seed=700362 nodes=12000 qnodes=11550 completed_depth=3 seconds=0.000593875
sample=263 seed=700363 nodes=12000 qnodes=11279 completed_depth=3 seconds=0.00067775
sample=264 seed=700364 nodes=12000 qnodes=10163 completed_depth=4 seconds=0.000765292
sample=265 seed=700365 nodes=12000 qnodes=10756 completed_depth=4 seconds=0.000690209
sample=266 seed=700366 nodes=12000 qnodes=11589 completed_depth=3 seconds=0.000567833
sample=267 seed=700367 nodes=12000 qnodes=10338 completed_depth=4 seconds=0.000743083
sample=268 seed=700368 nodes=12000 qnodes=11256 completed_depth=3 seconds=0.000568666
sample=269 seed=700369 nodes=12000 qnodes=10557 completed_depth=4 seconds=0.000747875
sample=270 seed=700370 nodes=12000 qnodes=11266 completed_depth=3 seconds=0.000670875
sample=271 seed=700371 nodes=12000 qnodes=10457 completed_depth=4 seconds=0.0007705
sample=272 seed=700372 nodes=12000 qnodes=10634 completed_depth=4 seconds=0.000715125
sample=273 seed=700373 nodes=12000 qnodes=10583 completed_depth=4 seconds=0.0007345
sample=274 seed=700374 nodes=12000 qnodes=10576 completed_depth=4 seconds=0.00068275
sample=275 seed=700375 nodes=12000 qnodes=11743 completed_depth=3 seconds=0.000582083
sample=276 seed=700376 nodes=12000 qnodes=10674 completed_depth=4 seconds=0.000720958
sample=277 seed=700377 nodes=12000 qnodes=9809 completed_depth=4 seconds=0.000765875
sample=278 seed=700378 nodes=12000 qnodes=11526 completed_depth=3 seconds=0.000611333
sample=279 seed=700379 nodes=12000 qnodes=11142 completed_depth=3 seconds=0.000623542
sample=280 seed=700380 nodes=12000 qnodes=10307 completed_depth=4 seconds=0.0007495
sample=281 seed=700381 nodes=12000 qnodes=10466 completed_depth=4 seconds=0.000716542
sample=282 seed=700382 nodes=12000 qnodes=10632 completed_depth=4 seconds=0.00075025
sample=283 seed=700383 nodes=12000 qnodes=10858 completed_depth=3 seconds=0.000676458
sample=284 seed=700384 nodes=12000 qnodes=10468 completed_depth=4 seconds=0.00068725
sample=285 seed=700385 nodes=12000 qnodes=10227 completed_depth=4 seconds=0.000725125
sample=286 seed=700386 nodes=12000 qnodes=10604 completed_depth=4 seconds=0.000707333
sample=287 seed=700387 nodes=12000 qnodes=10703 completed_depth=3 seconds=0.000696125
sample=288 seed=700388 nodes=12000 qnodes=11132 completed_depth=3 seconds=0.000622
sample=289 seed=700389 nodes=12000 qnodes=10410 completed_depth=4 seconds=0.000716458
sample=290 seed=700390 nodes=12000 qnodes=11336 completed_depth=3 seconds=0.00067875
sample=291 seed=700391 nodes=12000 qnodes=10867 completed_depth=3 seconds=0.000617583
sample=292 seed=700392 nodes=12000 qnodes=10925 completed_depth=3 seconds=0.000698375
sample=293 seed=700393 nodes=12000 qnodes=11186 completed_depth=3 seconds=0.000661792
sample=294 seed=700394 nodes=12000 qnodes=11343 completed_depth=3 seconds=0.000732833
sample=295 seed=700395 nodes=12000 qnodes=10322 completed_depth=4 seconds=0.000749125
sample=296 seed=700396 nodes=12000 qnodes=10682 completed_depth=4 seconds=0.000651334
sample=297 seed=700397 nodes=12000 qnodes=10064 completed_depth=4 seconds=0.000777375
sample=298 seed=700398 nodes=12000 qnodes=11694 completed_depth=3 seconds=0.000681709
sample=299 seed=700399 nodes=12000 qnodes=10461 completed_depth=4 seconds=0.000753375
sample=300 seed=700400 nodes=12000 qnodes=10407 completed_depth=4 seconds=0.000732167
sample=301 seed=700401 nodes=12000 qnodes=10980 completed_depth=3 seconds=0.00061825
sample=302 seed=700402 nodes=12000 qnodes=10280 completed_depth=4 seconds=0.000721625
sample=303 seed=700403 nodes=12000 qnodes=11560 completed_depth=3 seconds=0.00070975
sample=304 seed=700404 nodes=12000 qnodes=10812 completed_depth=3 seconds=0.000684667
sample=305 seed=700405 nodes=12000 qnodes=10170 completed_depth=4 seconds=0.000729125
sample=306 seed=700406 nodes=12000 qnodes=11027 completed_depth=3 seconds=0.00068825
sample=307 seed=700407 nodes=12000 qnodes=10640 completed_depth=4 seconds=0.000683083
sample=308 seed=700408 nodes=12000 qnodes=10680 completed_depth=4 seconds=0.000694916
sample=309 seed=700409 nodes=12000 qnodes=10576 completed_depth=4 seconds=0.000693167
sample=310 seed=700410 nodes=12000 qnodes=11081 completed_depth=3 seconds=0.000779708
sample=311 seed=700411 nodes=12000 qnodes=10512 completed_depth=4 seconds=0.000817042
sample=312 seed=700412 nodes=12000 qnodes=10126 completed_depth=4 seconds=0.000789875
sample=313 seed=700413 nodes=12000 qnodes=11546 completed_depth=3 seconds=0.000670792
sample=314 seed=700414 nodes=12000 qnodes=10555 completed_depth=4 seconds=0.000688125
sample=315 seed=700415 nodes=12000 qnodes=10347 completed_depth=4 seconds=0.000810667
sample=316 seed=700416 nodes=12000 qnodes=10882 completed_depth=3 seconds=0.000680375
sample=317 seed=700417 nodes=12000 qnodes=10470 completed_depth=4 seconds=0.000685875
sample=318 seed=700418 nodes=12000 qnodes=11677 completed_depth=3 seconds=0.000483375
sample=319 seed=700419 nodes=12000 qnodes=10992 completed_depth=3 seconds=0.000658375
sample=320 seed=700420 nodes=12000 qnodes=10981 completed_depth=3 seconds=0.000693667
sample=321 seed=700421 nodes=12000 qnodes=10840 completed_depth=3 seconds=0.000634792
sample=322 seed=700422 nodes=12000 qnodes=10431 completed_depth=4 seconds=0.000711917
sample=323 seed=700423 nodes=12000 qnodes=10458 completed_depth=4 seconds=0.000710625
sample=324 seed=700424 nodes=12000 qnodes=10275 completed_depth=4 seconds=0.000757208
sample=325 seed=700425 nodes=12000 qnodes=10034 completed_depth=4 seconds=0.000747167
sample=326 seed=700426 nodes=12000 qnodes=10408 completed_depth=4 seconds=0.000839958
sample=327 seed=700427 nodes=12000 qnodes=11350 completed_depth=3 seconds=0.000625666
sample=328 seed=700428 nodes=12000 qnodes=10951 completed_depth=3 seconds=0.000617
sample=329 seed=700429 nodes=12000 qnodes=10442 completed_depth=4 seconds=0.000708458
sample=330 seed=700430 nodes=12000 qnodes=11198 completed_depth=3 seconds=0.000638209
sample=331 seed=700431 nodes=12000 qnodes=10535 completed_depth=4 seconds=0.000735166
sample=332 seed=700432 nodes=12000 qnodes=11045 completed_depth=3 seconds=0.000580541
sample=333 seed=700433 nodes=12000 qnodes=10946 completed_depth=3 seconds=0.000643458
sample=334 seed=700434 nodes=12000 qnodes=10397 completed_depth=4 seconds=0.000709375
sample=335 seed=700435 nodes=12000 qnodes=11166 completed_depth=3 seconds=0.000696959
sample=336 seed=700436 nodes=12000 qnodes=11659 completed_depth=3 seconds=0.000650416
sample=337 seed=700437 nodes=12000 qnodes=11042 completed_depth=3 seconds=0.000673083
sample=338 seed=700438 nodes=12000 qnodes=10179 completed_depth=4 seconds=0.000707959
sample=339 seed=700439 nodes=12000 qnodes=10560 completed_depth=4 seconds=0.000707291
sample=340 seed=700440 nodes=12000 qnodes=10933 completed_depth=3 seconds=0.000653334
sample=341 seed=700441 nodes=12000 qnodes=11560 completed_depth=3 seconds=0.000560042
sample=342 seed=700442 nodes=12000 qnodes=10435 completed_depth=4 seconds=0.000761042
sample=343 seed=700443 nodes=12000 qnodes=11414 completed_depth=3 seconds=0.000773
sample=344 seed=700444 nodes=12000 qnodes=10638 completed_depth=4 seconds=0.000793375
sample=345 seed=700445 nodes=12000 qnodes=10570 completed_depth=4 seconds=0.000758
sample=346 seed=700446 nodes=12000 qnodes=11604 completed_depth=3 seconds=0.00091125
sample=347 seed=700447 nodes=12000 qnodes=10581 completed_depth=4 seconds=0.000749166
sample=348 seed=700448 nodes=12000 qnodes=10546 completed_depth=3 seconds=0.000641
sample=349 seed=700449 nodes=12000 qnodes=10440 completed_depth=4 seconds=0.000705584
sample=350 seed=700450 nodes=12000 qnodes=11423 completed_depth=3 seconds=0.000614667
sample=351 seed=700451 nodes=12000 qnodes=11174 completed_depth=3 seconds=0.000665417
sample=352 seed=700452 nodes=12000 qnodes=10974 completed_depth=3 seconds=0.000670875
sample=353 seed=700453 nodes=12000 qnodes=10320 completed_depth=4 seconds=0.000742541
sample=354 seed=700454 nodes=12000 qnodes=10806 completed_depth=3 seconds=0.00070325
sample=355 seed=700455 nodes=12000 qnodes=11416 completed_depth=3 seconds=0.000630084
sample=356 seed=700456 nodes=12000 qnodes=10498 completed_depth=4 seconds=0.000722292
sample=357 seed=700457 nodes=12000 qnodes=10295 completed_depth=4 seconds=0.000710625
sample=358 seed=700458 nodes=12000 qnodes=10330 completed_depth=4 seconds=0.000779916
sample=359 seed=700459 nodes=12000 qnodes=10731 completed_depth=3 seconds=0.000894375
sample=360 seed=700460 nodes=12000 qnodes=11379 completed_depth=3 seconds=0.000623
sample=361 seed=700461 nodes=12000 qnodes=11573 completed_depth=3 seconds=0.000638041
sample=362 seed=700462 nodes=12000 qnodes=11304 completed_depth=3 seconds=0.000641333
sample=363 seed=700463 nodes=12000 qnodes=10310 completed_depth=4 seconds=0.000706417
sample=364 seed=700464 nodes=12000 qnodes=10497 completed_depth=4 seconds=0.000669875
sample=365 seed=700465 nodes=12000 qnodes=10400 completed_depth=3 seconds=0.000785333
sample=366 seed=700466 nodes=12000 qnodes=10332 completed_depth=4 seconds=0.000750084
sample=367 seed=700467 nodes=12000 qnodes=10792 completed_depth=3 seconds=0.000653083
sample=368 seed=700468 nodes=12000 qnodes=10651 completed_depth=3 seconds=0.000675625
sample=369 seed=700469 nodes=12000 qnodes=10518 completed_depth=4 seconds=0.000838333
sample=370 seed=700470 nodes=12000 qnodes=10240 completed_depth=4 seconds=0.000775708
sample=371 seed=700471 nodes=12000 qnodes=10653 completed_depth=4 seconds=0.00063875
sample=372 seed=700472 nodes=12000 qnodes=10245 completed_depth=4 seconds=0.000722292
sample=373 seed=700473 nodes=12000 qnodes=10829 completed_depth=3 seconds=0.00067875
sample=374 seed=700474 nodes=12000 qnodes=11263 completed_depth=3 seconds=0.000655875
sample=375 seed=700475 nodes=12000 qnodes=10212 completed_depth=4 seconds=0.000743625
sample=376 seed=700476 nodes=12000 qnodes=11383 completed_depth=3 seconds=0.000629666
sample=377 seed=700477 nodes=12000 qnodes=10629 completed_depth=4 seconds=0.000698083
sample=378 seed=700478 nodes=12000 qnodes=10854 completed_depth=3 seconds=0.000749375
sample=379 seed=700479 nodes=12000 qnodes=10902 completed_depth=3 seconds=0.000857083
sample=380 seed=700480 nodes=12000 qnodes=10264 completed_depth=4 seconds=0.00068175
sample=381 seed=700481 nodes=12000 qnodes=10991 completed_depth=3 seconds=0.000654375
sample=382 seed=700482 nodes=12000 qnodes=11120 completed_depth=3 seconds=0.000612542
sample=383 seed=700483 nodes=12000 qnodes=10668 completed_depth=3 seconds=0.0006475
sample=384 seed=700484 nodes=12000 qnodes=11139 completed_depth=3 seconds=0.0006065
sample=385 seed=700485 nodes=12000 qnodes=10479 completed_depth=4 seconds=0.000688709
sample=386 seed=700486 nodes=12000 qnodes=10608 completed_depth=4 seconds=0.000681416
sample=387 seed=700487 nodes=12000 qnodes=11589 completed_depth=3 seconds=0.000606084
sample=388 seed=700488 nodes=12000 qnodes=10424 completed_depth=4 seconds=0.000812167
sample=389 seed=700489 nodes=12000 qnodes=10737 completed_depth=4 seconds=0.000729
sample=390 seed=700490 nodes=12000 qnodes=11058 completed_depth=3 seconds=0.00078575
sample=391 seed=700491 nodes=12000 qnodes=11041 completed_depth=3 seconds=0.000602209
sample=392 seed=700492 nodes=12000 qnodes=10281 completed_depth=4 seconds=0.000751792
sample=393 seed=700493 nodes=12000 qnodes=10365 completed_depth=4 seconds=0.000687417
sample=394 seed=700494 nodes=12000 qnodes=11125 completed_depth=3 seconds=0.000668708
sample=395 seed=700495 nodes=12000 qnodes=10809 completed_depth=4 seconds=0.00062975
sample=396 seed=700496 nodes=12000 qnodes=10309 completed_depth=4 seconds=0.000700167
sample=397 seed=700497 nodes=12000 qnodes=11353 completed_depth=3 seconds=0.000622583
sample=398 seed=700498 nodes=12000 qnodes=11700 completed_depth=3 seconds=0.000563292
sample=399 seed=700499 nodes=12000 qnodes=10649 completed_depth=4 seconds=0.00075975
sample=400 seed=700500 nodes=12000 qnodes=11268 completed_depth=3 seconds=0.000648916
sample=401 seed=700501 nodes=12000 qnodes=10587 completed_depth=4 seconds=0.000742875
sample=402 seed=700502 nodes=12000 qnodes=10375 completed_depth=4 seconds=0.000798
sample=403 seed=700503 nodes=12000 qnodes=11294 completed_depth=3 seconds=0.000681875
sample=404 seed=700504 nodes=12000 qnodes=11400 completed_depth=3 seconds=0.000609917
sample=405 seed=700505 nodes=12000 qnodes=11198 completed_depth=3 seconds=0.000561792
sample=406 seed=700506 nodes=12000 qnodes=11276 completed_depth=3 seconds=0.000628959
sample=407 seed=700507 nodes=12000 qnodes=10519 completed_depth=4 seconds=0.000682958
sample=408 seed=700508 nodes=12000 qnodes=10604 completed_depth=4 seconds=0.0006395
sample=409 seed=700509 nodes=12000 qnodes=10825 completed_depth=3 seconds=0.000672625
sample=410 seed=700510 nodes=12000 qnodes=11436 completed_depth=2 seconds=0.000628042
sample=411 seed=700511 nodes=12000 qnodes=11188 completed_depth=3 seconds=0.000755125
sample=412 seed=700512 nodes=12000 qnodes=10246 completed_depth=4 seconds=0.000830958
sample=413 seed=700513 nodes=12000 qnodes=10571 completed_depth=4 seconds=0.000720625
sample=414 seed=700514 nodes=12000 qnodes=11522 completed_depth=3 seconds=0.000564584
sample=415 seed=700515 nodes=12000 qnodes=11409 completed_depth=3 seconds=0.000690708
sample=416 seed=700516 nodes=12000 qnodes=11361 completed_depth=3 seconds=0.000648875
sample=417 seed=700517 nodes=12000 qnodes=10310 completed_depth=4 seconds=0.000732
sample=418 seed=700518 nodes=12000 qnodes=11192 completed_depth=3 seconds=0.000681709
sample=419 seed=700519 nodes=12000 qnodes=10622 completed_depth=4 seconds=0.000706041
sample=420 seed=700520 nodes=12000 qnodes=11625 completed_depth=3 seconds=0.000586708
sample=421 seed=700521 nodes=12000 qnodes=10865 completed_depth=3 seconds=0.000692084
sample=422 seed=700522 nodes=12000 qnodes=11222 completed_depth=3 seconds=0.000601625
sample=423 seed=700523 nodes=12000 qnodes=11458 completed_depth=3 seconds=0.000676584
sample=424 seed=700524 nodes=12000 qnodes=10695 completed_depth=3 seconds=0.000657875
sample=425 seed=700525 nodes=12000 qnodes=11465 completed_depth=3 seconds=0.000644083
sample=426 seed=700526 nodes=12000 qnodes=11607 completed_depth=3 seconds=0.000622625
sample=427 seed=700527 nodes=12000 qnodes=11562 completed_depth=3 seconds=0.000603542
sample=428 seed=700528 nodes=12000 qnodes=10948 completed_depth=3 seconds=0.000669916
sample=429 seed=700529 nodes=12000 qnodes=10578 completed_depth=4 seconds=0.00072325
sample=430 seed=700530 nodes=12000 qnodes=10524 completed_depth=4 seconds=0.000704
sample=431 seed=700531 nodes=12000 qnodes=10650 completed_depth=3 seconds=0.000684875
sample=432 seed=700532 nodes=12000 qnodes=11159 completed_depth=3 seconds=0.000630791
sample=433 seed=700533 nodes=12000 qnodes=10584 completed_depth=4 seconds=0.000676791
sample=434 seed=700534 nodes=12000 qnodes=10619 completed_depth=4 seconds=0.000661917
sample=435 seed=700535 nodes=12000 qnodes=11665 completed_depth=3 seconds=0.000582792
sample=436 seed=700536 nodes=12000 qnodes=10602 completed_depth=4 seconds=0.000676959
sample=437 seed=700537 nodes=12000 qnodes=10529 completed_depth=4 seconds=0.000718625
sample=438 seed=700538 nodes=12000 qnodes=11090 completed_depth=3 seconds=0.000686792
sample=439 seed=700539 nodes=12000 qnodes=10823 completed_depth=3 seconds=0.000602416
sample=440 seed=700540 nodes=12000 qnodes=10712 completed_depth=4 seconds=0.000691292
sample=441 seed=700541 nodes=12000 qnodes=11010 completed_depth=3 seconds=0.000685416
sample=442 seed=700542 nodes=12000 qnodes=10482 completed_depth=4 seconds=0.000719459
sample=443 seed=700543 nodes=12000 qnodes=11459 completed_depth=3 seconds=0.000673375
sample=444 seed=700544 nodes=12000 qnodes=10446 completed_depth=4 seconds=0.000733959
sample=445 seed=700545 nodes=12000 qnodes=10477 completed_depth=4 seconds=0.000717292
sample=446 seed=700546 nodes=12000 qnodes=10607 completed_depth=3 seconds=0.000720167
sample=447 seed=700547 nodes=12000 qnodes=11581 completed_depth=3 seconds=0.00052975
sample=448 seed=700548 nodes=12000 qnodes=10311 completed_depth=4 seconds=0.0007795
sample=449 seed=700549 nodes=12000 qnodes=10836 completed_depth=3 seconds=0.000706875
sample=450 seed=700550 nodes=12000 qnodes=10183 completed_depth=4 seconds=0.00075425
sample=451 seed=700551 nodes=12000 qnodes=11636 completed_depth=3 seconds=0.000575
sample=452 seed=700552 nodes=12000 qnodes=11602 completed_depth=3 seconds=0.000599208
sample=453 seed=700553 nodes=12000 qnodes=11059 completed_depth=3 seconds=0.000579625
sample=454 seed=700554 nodes=12000 qnodes=11718 completed_depth=3 seconds=0.000552375
sample=455 seed=700555 nodes=12000 qnodes=10488 completed_depth=4 seconds=0.000729459
sample=456 seed=700556 nodes=12000 qnodes=10744 completed_depth=3 seconds=0.0007035
sample=457 seed=700557 nodes=12000 qnodes=10745 completed_depth=3 seconds=0.000680041
sample=458 seed=700558 nodes=12000 qnodes=10396 completed_depth=4 seconds=0.000739709
sample=459 seed=700559 nodes=12000 qnodes=10955 completed_depth=3 seconds=0.000686542
sample=460 seed=700560 nodes=12000 qnodes=11427 completed_depth=3 seconds=0.000604417
sample=461 seed=700561 nodes=12000 qnodes=10446 completed_depth=4 seconds=0.000712666
sample=462 seed=700562 nodes=12000 qnodes=10565 completed_depth=4 seconds=0.000642791
sample=463 seed=700563 nodes=12000 qnodes=10936 completed_depth=3 seconds=0.000701417
sample=464 seed=700564 nodes=12000 qnodes=10571 completed_depth=3 seconds=0.000690875
sample=465 seed=700565 nodes=12000 qnodes=10322 completed_depth=4 seconds=0.000727542
sample=466 seed=700566 nodes=12000 qnodes=10636 completed_depth=4 seconds=0.000675916
sample=467 seed=700567 nodes=12000 qnodes=9964 completed_depth=4 seconds=0.000812875
sample=468 seed=700568 nodes=12000 qnodes=10013 completed_depth=4 seconds=0.000764375
sample=469 seed=700569 nodes=12000 qnodes=11445 completed_depth=3 seconds=0.000655541
sample=470 seed=700570 nodes=12000 qnodes=11429 completed_depth=3 seconds=0.000630458
sample=471 seed=700571 nodes=12000 qnodes=11664 completed_depth=3 seconds=0.000567708
sample=472 seed=700572 nodes=12000 qnodes=10651 completed_depth=4 seconds=0.000708292
sample=473 seed=700573 nodes=12000 qnodes=11160 completed_depth=3 seconds=0.000634375
sample=474 seed=700574 nodes=12000 qnodes=10493 completed_depth=4 seconds=0.000696959
sample=475 seed=700575 nodes=12000 qnodes=11545 completed_depth=3 seconds=0.000590333
sample=476 seed=700576 nodes=12000 qnodes=10358 completed_depth=4 seconds=0.000713167
sample=477 seed=700577 nodes=12000 qnodes=10396 completed_depth=4 seconds=0.000704708
sample=478 seed=700578 nodes=12000 qnodes=10572 completed_depth=4 seconds=0.000740042
sample=479 seed=700579 nodes=12000 qnodes=11691 completed_depth=3 seconds=0.000543833
sample=480 seed=700580 nodes=12000 qnodes=10430 completed_depth=4 seconds=0.000719375
sample=481 seed=700581 nodes=12000 qnodes=10774 completed_depth=3 seconds=0.00067775
sample=482 seed=700582 nodes=12000 qnodes=10611 completed_depth=4 seconds=0.000644291
sample=483 seed=700583 nodes=12000 qnodes=10273 completed_depth=4 seconds=0.00074875
sample=484 seed=700584 nodes=12000 qnodes=11718 completed_depth=3 seconds=0.000630333
sample=485 seed=700585 nodes=12000 qnodes=10320 completed_depth=4 seconds=0.00075975
sample=486 seed=700586 nodes=12000 qnodes=10391 completed_depth=4 seconds=0.000718541
sample=487 seed=700587 nodes=12000 qnodes=11213 completed_depth=3 seconds=0.000685792
sample=488 seed=700588 nodes=12000 qnodes=11581 completed_depth=3 seconds=0.000651209
sample=489 seed=700589 nodes=12000 qnodes=10471 completed_depth=4 seconds=0.00070375
sample=490 seed=700590 nodes=12000 qnodes=11283 completed_depth=3 seconds=0.000627583
sample=491 seed=700591 nodes=12000 qnodes=11204 completed_depth=3 seconds=0.000660292
sample=492 seed=700592 nodes=12000 qnodes=11191 completed_depth=3 seconds=0.000668917
sample=493 seed=700593 nodes=12000 qnodes=10545 completed_depth=4 seconds=0.000679958
sample=494 seed=700594 nodes=12000 qnodes=11498 completed_depth=3 seconds=0.0006315
sample=495 seed=700595 nodes=12000 qnodes=11222 completed_depth=3 seconds=0.000625667
sample=496 seed=700596 nodes=12000 qnodes=10419 completed_depth=4 seconds=0.0007165
sample=497 seed=700597 nodes=12000 qnodes=10739 completed_depth=4 seconds=0.000684541
sample=498 seed=700598 nodes=12000 qnodes=11071 completed_depth=3 seconds=0.000618292
sample=499 seed=700599 nodes=12000 qnodes=10440 completed_depth=4 seconds=0.000722208
sample=500 seed=700600 nodes=12000 qnodes=10834 completed_depth=3 seconds=0.000711042
sample=501 seed=700601 nodes=12000 qnodes=10488 completed_depth=4 seconds=0.000752417
sample=502 seed=700602 nodes=12000 qnodes=10477 completed_depth=4 seconds=0.000747375
sample=503 seed=700603 nodes=12000 qnodes=11238 completed_depth=3 seconds=0.00067625
sample=504 seed=700604 nodes=12000 qnodes=10516 completed_depth=4 seconds=0.0006805
sample=505 seed=700605 nodes=12000 qnodes=10375 completed_depth=4 seconds=0.000728292
sample=506 seed=700606 nodes=12000 qnodes=10586 completed_depth=4 seconds=0.000663959
sample=507 seed=700607 nodes=12000 qnodes=10525 completed_depth=4 seconds=0.000716708
sample=508 seed=700608 nodes=12000 qnodes=10970 completed_depth=3 seconds=0.000642875
sample=509 seed=700609 nodes=12000 qnodes=11189 completed_depth=3 seconds=0.00068575
sample=510 seed=700610 nodes=12000 qnodes=11560 completed_depth=3 seconds=0.000624167
sample=511 seed=700611 nodes=12000 qnodes=10695 completed_depth=4 seconds=0.000686875
sample=512 seed=700612 nodes=12000 qnodes=10585 completed_depth=4 seconds=0.000694458
sample=513 seed=700613 nodes=12000 qnodes=10973 completed_depth=3 seconds=0.000725292
sample=514 seed=700614 nodes=12000 qnodes=10859 completed_depth=3 seconds=0.000678583
sample=515 seed=700615 nodes=12000 qnodes=10662 completed_depth=4 seconds=0.000727833
sample=516 seed=700616 nodes=12000 qnodes=11135 completed_depth=3 seconds=0.000666334
sample=517 seed=700617 nodes=12000 qnodes=11178 completed_depth=3 seconds=0.000573083
sample=518 seed=700618 nodes=12000 qnodes=10559 completed_depth=4 seconds=0.000705208
sample=519 seed=700619 nodes=12000 qnodes=10698 completed_depth=3 seconds=0.000735083
sample=520 seed=700620 nodes=12000 qnodes=11439 completed_depth=3 seconds=0.000613083
sample=521 seed=700621 nodes=12000 qnodes=10995 completed_depth=3 seconds=0.00066575
sample=522 seed=700622 nodes=12000 qnodes=10753 completed_depth=3 seconds=0.0007145
sample=523 seed=700623 nodes=12000 qnodes=11669 completed_depth=3 seconds=0.000592167
sample=524 seed=700624 nodes=12000 qnodes=10474 completed_depth=4 seconds=0.00070425
sample=525 seed=700625 nodes=12000 qnodes=10666 completed_depth=4 seconds=0.000674833
sample=526 seed=700626 nodes=12000 qnodes=10600 completed_depth=4 seconds=0.000686
sample=527 seed=700627 nodes=12000 qnodes=11208 completed_depth=3 seconds=0.000699458
sample=528 seed=700628 nodes=12000 qnodes=10615 completed_depth=4 seconds=0.000667584
sample=529 seed=700629 nodes=12000 qnodes=10943 completed_depth=3 seconds=0.000642792
sample=530 seed=700630 nodes=12000 qnodes=10852 completed_depth=3 seconds=0.00072225
sample=531 seed=700631 nodes=12000 qnodes=11164 completed_depth=3 seconds=0.000640334
sample=532 seed=700632 nodes=12000 qnodes=11115 completed_depth=3 seconds=0.0006515
sample=533 seed=700633 nodes=12000 qnodes=10017 completed_depth=4 seconds=0.000799875
sample=534 seed=700634 nodes=12000 qnodes=10507 completed_depth=4 seconds=0.000691042
sample=535 seed=700635 nodes=12000 qnodes=11659 completed_depth=3 seconds=0.0006545
sample=536 seed=700636 nodes=12000 qnodes=10279 completed_depth=4 seconds=0.0007455
sample=537 seed=700637 nodes=12000 qnodes=10963 completed_depth=3 seconds=0.000731292
sample=538 seed=700638 nodes=12000 qnodes=10562 completed_depth=4 seconds=0.000692375
sample=539 seed=700639 nodes=12000 qnodes=10952 completed_depth=3 seconds=0.000674542
sample=540 seed=700640 nodes=12000 qnodes=11572 completed_depth=3 seconds=0.000618292
sample=541 seed=700641 nodes=12000 qnodes=11671 completed_depth=2 seconds=0.000658375
sample=542 seed=700642 nodes=12000 qnodes=10595 completed_depth=4 seconds=0.000688458
sample=543 seed=700643 nodes=12000 qnodes=11435 completed_depth=3 seconds=0.000652125
sample=544 seed=700644 nodes=12000 qnodes=11404 completed_depth=3 seconds=0.000702167
sample=545 seed=700645 nodes=12000 qnodes=10214 completed_depth=4 seconds=0.000752333
sample=546 seed=700646 nodes=12000 qnodes=10546 completed_depth=4 seconds=0.000679333
sample=547 seed=700647 nodes=12000 qnodes=10401 completed_depth=4 seconds=0.000699417
sample=548 seed=700648 nodes=12000 qnodes=10768 completed_depth=4 seconds=0.000685834
sample=549 seed=700649 nodes=12000 qnodes=10584 completed_depth=4 seconds=0.000736
sample=550 seed=700650 nodes=12000 qnodes=10505 completed_depth=4 seconds=0.000715417
sample=551 seed=700651 nodes=12000 qnodes=11219 completed_depth=3 seconds=0.00067
sample=552 seed=700652 nodes=12000 qnodes=10814 completed_depth=3 seconds=0.000708
sample=553 seed=700653 nodes=12000 qnodes=10677 completed_depth=4 seconds=0.000671125
sample=554 seed=700654 nodes=12000 qnodes=10804 completed_depth=3 seconds=0.000691792
sample=555 seed=700655 nodes=12000 qnodes=11489 completed_depth=3 seconds=0.000579708
sample=556 seed=700656 nodes=12000 qnodes=10724 completed_depth=3 seconds=0.000662417
sample=557 seed=700657 nodes=12000 qnodes=10793 completed_depth=3 seconds=0.000700875
sample=558 seed=700658 nodes=12000 qnodes=10773 completed_depth=3 seconds=0.000685
sample=559 seed=700659 nodes=12000 qnodes=10538 completed_depth=4 seconds=0.000718917
sample=560 seed=700660 nodes=12000 qnodes=10990 completed_depth=3 seconds=0.000681917
sample=561 seed=700661 nodes=12000 qnodes=10327 completed_depth=4 seconds=0.000720458
sample=562 seed=700662 nodes=12000 qnodes=10591 completed_depth=4 seconds=0.000706
sample=563 seed=700663 nodes=12000 qnodes=10949 completed_depth=3 seconds=0.000681042
sample=564 seed=700664 nodes=12000 qnodes=11012 completed_depth=3 seconds=0.000695917
sample=565 seed=700665 nodes=12000 qnodes=10488 completed_depth=4 seconds=0.000690875
sample=566 seed=700666 nodes=12000 qnodes=10256 completed_depth=4 seconds=0.000743709
sample=567 seed=700667 nodes=12000 qnodes=11227 completed_depth=3 seconds=0.000718959
sample=568 seed=700668 nodes=12000 qnodes=10658 completed_depth=4 seconds=0.000666458
sample=569 seed=700669 nodes=12000 qnodes=10830 completed_depth=3 seconds=0.000705084
sample=570 seed=700670 nodes=12000 qnodes=11598 completed_depth=2 seconds=0.000668167
sample=571 seed=700671 nodes=12000 qnodes=10498 completed_depth=4 seconds=0.000718166
sample=572 seed=700672 nodes=12000 qnodes=10819 completed_depth=3 seconds=0.000689209
sample=573 seed=700673 nodes=12000 qnodes=11767 completed_depth=2 seconds=0.0005715
sample=574 seed=700674 nodes=12000 qnodes=11199 completed_depth=3 seconds=0.000615292
sample=575 seed=700675 nodes=12000 qnodes=10689 completed_depth=4 seconds=0.000717375
sample=576 seed=700676 nodes=12000 qnodes=10399 completed_depth=4 seconds=0.000734291
sample=577 seed=700677 nodes=12000 qnodes=11220 completed_depth=3 seconds=0.000650458
sample=578 seed=700678 nodes=12000 qnodes=11276 completed_depth=3 seconds=0.000707083
sample=579 seed=700679 nodes=12000 qnodes=10545 completed_depth=4 seconds=0.000710833
sample=580 seed=700680 nodes=12000 qnodes=10684 completed_depth=3 seconds=0.0007145
sample=581 seed=700681 nodes=12000 qnodes=10419 completed_depth=3 seconds=0.000700375
sample=582 seed=700682 nodes=12000 qnodes=10657 completed_depth=4 seconds=0.000729125
sample=583 seed=700683 nodes=12000 qnodes=10598 completed_depth=4 seconds=0.0007075
sample=584 seed=700684 nodes=12000 qnodes=10217 completed_depth=4 seconds=0.000774583
sample=585 seed=700685 nodes=12000 qnodes=10384 completed_depth=4 seconds=0.000768792
sample=586 seed=700686 nodes=12000 qnodes=11384 completed_depth=3 seconds=0.000625292
sample=587 seed=700687 nodes=12000 qnodes=11016 completed_depth=3 seconds=0.000652083
sample=588 seed=700688 nodes=12000 qnodes=11281 completed_depth=3 seconds=0.000711167
sample=589 seed=700689 nodes=12000 qnodes=10357 completed_depth=4 seconds=0.000748583
sample=590 seed=700690 nodes=12000 qnodes=10567 completed_depth=4 seconds=0.00075725
sample=591 seed=700691 nodes=12000 qnodes=11649 completed_depth=3 seconds=0.000575416
sample=592 seed=700692 nodes=12000 qnodes=10573 completed_depth=3 seconds=0.0007045
sample=593 seed=700693 nodes=12000 qnodes=11624 completed_depth=3 seconds=0.000623208
sample=594 seed=700694 nodes=12000 qnodes=10304 completed_depth=4 seconds=0.000794
sample=595 seed=700695 nodes=12000 qnodes=10697 completed_depth=4 seconds=0.000737167
sample=596 seed=700696 nodes=12000 qnodes=10962 completed_depth=3 seconds=0.00062675
sample=597 seed=700697 nodes=12000 qnodes=10365 completed_depth=4 seconds=0.000764375
sample=598 seed=700698 nodes=12000 qnodes=9982 completed_depth=4 seconds=0.000764916
sample=599 seed=700699 nodes=12000 qnodes=11516 completed_depth=3 seconds=0.000660041
sample=600 seed=700700 nodes=12000 qnodes=11483 completed_depth=3 seconds=0.000600417
sample=601 seed=700701 nodes=12000 qnodes=10381 completed_depth=4 seconds=0.000732459
sample=602 seed=700702 nodes=12000 qnodes=11186 completed_depth=3 seconds=0.000688625
sample=603 seed=700703 nodes=12000 qnodes=11316 completed_depth=3 seconds=0.000696084
sample=604 seed=700704 nodes=12000 qnodes=10610 completed_depth=4 seconds=0.000663875
sample=605 seed=700705 nodes=12000 qnodes=10062 completed_depth=4 seconds=0.000768958
sample=606 seed=700706 nodes=12000 qnodes=10511 completed_depth=3 seconds=0.000765541
sample=607 seed=700707 nodes=12000 qnodes=10628 completed_depth=3 seconds=0.000723459
sample=608 seed=700708 nodes=12000 qnodes=11339 completed_depth=3 seconds=0.000661834
sample=609 seed=700709 nodes=12000 qnodes=11391 completed_depth=3 seconds=0.000624125
sample=610 seed=700710 nodes=12000 qnodes=11281 completed_depth=3 seconds=0.000677625
sample=611 seed=700711 nodes=12000 qnodes=10535 completed_depth=4 seconds=0.000772583
sample=612 seed=700712 nodes=12000 qnodes=10397 completed_depth=4 seconds=0.000728417
sample=613 seed=700713 nodes=12000 qnodes=10221 completed_depth=4 seconds=0.0007565
sample=614 seed=700714 nodes=12000 qnodes=10138 completed_depth=4 seconds=0.000744875
sample=615 seed=700715 nodes=12000 qnodes=10520 completed_depth=4 seconds=0.000737417
sample=616 seed=700716 nodes=12000 qnodes=10600 completed_depth=4 seconds=0.00070925
sample=617 seed=700717 nodes=12000 qnodes=10261 completed_depth=4 seconds=0.000734542
sample=618 seed=700718 nodes=12000 qnodes=10609 completed_depth=4 seconds=0.000695125
sample=619 seed=700719 nodes=12000 qnodes=10580 completed_depth=4 seconds=0.000693958
sample=620 seed=700720 nodes=12000 qnodes=11518 completed_depth=3 seconds=0.000625833
sample=621 seed=700721 nodes=12000 qnodes=10467 completed_depth=4 seconds=0.000746333
sample=622 seed=700722 nodes=12000 qnodes=10454 completed_depth=4 seconds=0.000690791
sample=623 seed=700723 nodes=12000 qnodes=10566 completed_depth=4 seconds=0.00068775
sample=624 seed=700724 nodes=12000 qnodes=10289 completed_depth=4 seconds=0.000770833
sample=625 seed=700725 nodes=12000 qnodes=10945 completed_depth=3 seconds=0.000663917
sample=626 seed=700726 nodes=12000 qnodes=10288 completed_depth=4 seconds=0.000746542
sample=627 seed=700727 nodes=12000 qnodes=10618 completed_depth=4 seconds=0.000693417
sample=628 seed=700728 nodes=12000 qnodes=11146 completed_depth=3 seconds=0.0007
sample=629 seed=700729 nodes=12000 qnodes=10586 completed_depth=4 seconds=0.00064625
sample=630 seed=700730 nodes=12000 qnodes=10413 completed_depth=4 seconds=0.000765209
sample=631 seed=700731 nodes=12000 qnodes=10915 completed_depth=3 seconds=0.00065875
sample=632 seed=700732 nodes=12000 qnodes=10506 completed_depth=4 seconds=0.000717209
sample=633 seed=700733 nodes=12000 qnodes=10369 completed_depth=4 seconds=0.000732125
sample=634 seed=700734 nodes=12000 qnodes=10452 completed_depth=4 seconds=0.000737125
sample=635 seed=700735 nodes=12000 qnodes=10281 completed_depth=4 seconds=0.000754292
sample=636 seed=700736 nodes=12000 qnodes=11113 completed_depth=3 seconds=0.000761875
sample=637 seed=700737 nodes=12000 qnodes=10639 completed_depth=4 seconds=0.000719292
sample=638 seed=700738 nodes=12000 qnodes=10021 completed_depth=4 seconds=0.000786166
sample=639 seed=700739 nodes=12000 qnodes=10788 completed_depth=3 seconds=0.000676417
sample=640 seed=700740 nodes=12000 qnodes=11363 completed_depth=3 seconds=0.000640375
sample=641 seed=700741 nodes=12000 qnodes=10685 completed_depth=4 seconds=0.000734209
sample=642 seed=700742 nodes=12000 qnodes=10211 completed_depth=4 seconds=0.000808417
sample=643 seed=700743 nodes=12000 qnodes=11307 completed_depth=3 seconds=0.000703125
sample=644 seed=700744 nodes=12000 qnodes=11327 completed_depth=3 seconds=0.000665166
sample=645 seed=700745 nodes=12000 qnodes=11281 completed_depth=3 seconds=0.000647375
sample=646 seed=700746 nodes=12000 qnodes=11560 completed_depth=3 seconds=0.000618708
sample=647 seed=700747 nodes=12000 qnodes=10912 completed_depth=3 seconds=0.000678875
sample=648 seed=700748 nodes=12000 qnodes=10274 completed_depth=4 seconds=0.000742084
sample=649 seed=700749 nodes=12000 qnodes=11239 completed_depth=3 seconds=0.000680083
sample=650 seed=700750 nodes=12000 qnodes=10077 completed_depth=4 seconds=0.000812042
sample=651 seed=700751 nodes=12000 qnodes=10422 completed_depth=4 seconds=0.00071175
sample=652 seed=700752 nodes=12000 qnodes=11111 completed_depth=3 seconds=0.000702791
sample=653 seed=700753 nodes=12000 qnodes=10959 completed_depth=3 seconds=0.000739416
sample=654 seed=700754 nodes=12000 qnodes=10287 completed_depth=4 seconds=0.0007205
sample=655 seed=700755 nodes=12000 qnodes=10507 completed_depth=4 seconds=0.000708042
sample=656 seed=700756 nodes=12000 qnodes=11670 completed_depth=2 seconds=0.000615084
sample=657 seed=700757 nodes=12000 qnodes=11530 completed_depth=3 seconds=0.000634
sample=658 seed=700758 nodes=12000 qnodes=11097 completed_depth=3 seconds=0.000623292
sample=659 seed=700759 nodes=12000 qnodes=10963 completed_depth=3 seconds=0.000626458
sample=660 seed=700760 nodes=12000 qnodes=10573 completed_depth=4 seconds=0.0007005
sample=661 seed=700761 nodes=12000 qnodes=10287 completed_depth=4 seconds=0.000742292
sample=662 seed=700762 nodes=12000 qnodes=10599 completed_depth=4 seconds=0.000700916
sample=663 seed=700763 nodes=12000 qnodes=10719 completed_depth=4 seconds=0.000696708
sample=664 seed=700764 nodes=12000 qnodes=10724 completed_depth=3 seconds=0.000665542
sample=665 seed=700765 nodes=12000 qnodes=10643 completed_depth=3 seconds=0.000707667
sample=666 seed=700766 nodes=12000 qnodes=10480 completed_depth=4 seconds=0.000706
sample=667 seed=700767 nodes=12000 qnodes=11041 completed_depth=3 seconds=0.000637833
sample=668 seed=700768 nodes=12000 qnodes=11023 completed_depth=3 seconds=0.000702542
sample=669 seed=700769 nodes=12000 qnodes=11021 completed_depth=3 seconds=0.000654083
sample=670 seed=700770 nodes=12000 qnodes=10496 completed_depth=4 seconds=0.000701459
sample=671 seed=700771 nodes=12000 qnodes=10583 completed_depth=4 seconds=0.000687792
sample=672 seed=700772 nodes=12000 qnodes=10587 completed_depth=4 seconds=0.00069325
sample=673 seed=700773 nodes=12000 qnodes=10756 completed_depth=3 seconds=0.000690333
sample=674 seed=700774 nodes=12000 qnodes=10362 completed_depth=4 seconds=0.000715958
sample=675 seed=700775 nodes=12000 qnodes=11416 completed_depth=3 seconds=0.000617834
sample=676 seed=700776 nodes=12000 qnodes=10396 completed_depth=4 seconds=0.000748917
sample=677 seed=700777 nodes=12000 qnodes=11385 completed_depth=3 seconds=0.000695042
sample=678 seed=700778 nodes=12000 qnodes=10626 completed_depth=4 seconds=0.0006635
sample=679 seed=700779 nodes=12000 qnodes=10248 completed_depth=4 seconds=0.000752125
sample=680 seed=700780 nodes=12000 qnodes=11751 completed_depth=3 seconds=0.000603833
sample=681 seed=700781 nodes=12000 qnodes=10521 completed_depth=4 seconds=0.00068675
sample=682 seed=700782 nodes=12000 qnodes=11031 completed_depth=3 seconds=0.0006305
sample=683 seed=700783 nodes=12000 qnodes=11530 completed_depth=3 seconds=0.00061675
sample=684 seed=700784 nodes=12000 qnodes=10212 completed_depth=4 seconds=0.000756
sample=685 seed=700785 nodes=12000 qnodes=10688 completed_depth=3 seconds=0.000708125
sample=686 seed=700786 nodes=12000 qnodes=10020 completed_depth=4 seconds=0.000787667
sample=687 seed=700787 nodes=12000 qnodes=10735 completed_depth=3 seconds=0.000742833
sample=688 seed=700788 nodes=12000 qnodes=10286 completed_depth=4 seconds=0.000731
sample=689 seed=700789 nodes=12000 qnodes=10504 completed_depth=4 seconds=0.00065675
sample=690 seed=700790 nodes=12000 qnodes=10207 completed_depth=4 seconds=0.00076625
sample=691 seed=700791 nodes=12000 qnodes=10841 completed_depth=3 seconds=0.000712625
sample=692 seed=700792 nodes=12000 qnodes=11317 completed_depth=3 seconds=0.000654375
sample=693 seed=700793 nodes=12000 qnodes=10418 completed_depth=4 seconds=0.000735584
sample=694 seed=700794 nodes=12000 qnodes=10619 completed_depth=4 seconds=0.000744292
sample=695 seed=700795 nodes=12000 qnodes=11608 completed_depth=3 seconds=0.000666292
sample=696 seed=700796 nodes=12000 qnodes=10940 completed_depth=3 seconds=0.000713083
sample=697 seed=700797 nodes=12000 qnodes=10437 completed_depth=4 seconds=0.000720833
sample=698 seed=700798 nodes=12000 qnodes=10600 completed_depth=4 seconds=0.000664584
sample=699 seed=700799 nodes=12000 qnodes=11370 completed_depth=3 seconds=0.000637875
sample=700 seed=700800 nodes=12000 qnodes=10604 completed_depth=4 seconds=0.000696084
sample=701 seed=700801 nodes=12000 qnodes=10471 completed_depth=4 seconds=0.000738
sample=702 seed=700802 nodes=12000 qnodes=11321 completed_depth=3 seconds=0.000547041
sample=703 seed=700803 nodes=12000 qnodes=10641 completed_depth=4 seconds=0.000654709
sample=704 seed=700804 nodes=12000 qnodes=10401 completed_depth=4 seconds=0.0007355
sample=705 seed=700805 nodes=12000 qnodes=11498 completed_depth=3 seconds=0.000666583
sample=706 seed=700806 nodes=12000 qnodes=10432 completed_depth=4 seconds=0.000713125
sample=707 seed=700807 nodes=12000 qnodes=10446 completed_depth=4 seconds=0.000719916
sample=708 seed=700808 nodes=12000 qnodes=10337 completed_depth=4 seconds=0.000746916
sample=709 seed=700809 nodes=12000 qnodes=11106 completed_depth=3 seconds=0.000636917
sample=710 seed=700810 nodes=12000 qnodes=10516 completed_depth=4 seconds=0.000691167
sample=711 seed=700811 nodes=12000 qnodes=11346 completed_depth=3 seconds=0.000662375
sample=712 seed=700812 nodes=12000 qnodes=11308 completed_depth=3 seconds=0.00070325
sample=713 seed=700813 nodes=12000 qnodes=11882 completed_depth=2 seconds=0.000542
sample=714 seed=700814 nodes=12000 qnodes=11368 completed_depth=3 seconds=0.000564791
sample=715 seed=700815 nodes=12000 qnodes=11502 completed_depth=3 seconds=0.000644792
sample=716 seed=700816 nodes=12000 qnodes=9801 completed_depth=4 seconds=0.000807583
sample=717 seed=700817 nodes=12000 qnodes=10490 completed_depth=4 seconds=0.000710333
sample=718 seed=700818 nodes=12000 qnodes=10435 completed_depth=4 seconds=0.000730709
sample=719 seed=700819 nodes=12000 qnodes=11409 completed_depth=3 seconds=0.000627875
sample=720 seed=700820 nodes=12000 qnodes=10758 completed_depth=3 seconds=0.000665542
sample=721 seed=700821 nodes=12000 qnodes=11197 completed_depth=3 seconds=0.000676625
sample=722 seed=700822 nodes=12000 qnodes=11388 completed_depth=3 seconds=0.00063475
sample=723 seed=700823 nodes=12000 qnodes=11002 completed_depth=3 seconds=0.000664708
sample=724 seed=700824 nodes=12000 qnodes=10518 completed_depth=4 seconds=0.000708291
sample=725 seed=700825 nodes=12000 qnodes=10531 completed_depth=4 seconds=0.000691125
sample=726 seed=700826 nodes=12000 qnodes=11556 completed_depth=3 seconds=0.000573625
sample=727 seed=700827 nodes=12000 qnodes=10410 completed_depth=4 seconds=0.0007275
sample=728 seed=700828 nodes=12000 qnodes=10719 completed_depth=3 seconds=0.000743833
sample=729 seed=700829 nodes=12000 qnodes=11040 completed_depth=3 seconds=0.000667041
sample=730 seed=700830 nodes=12000 qnodes=10406 completed_depth=4 seconds=0.000737959
sample=731 seed=700831 nodes=12000 qnodes=10817 completed_depth=3 seconds=0.000707084
sample=732 seed=700832 nodes=12000 qnodes=10513 completed_depth=4 seconds=0.000705958
sample=733 seed=700833 nodes=12000 qnodes=11396 completed_depth=3 seconds=0.0006045
sample=734 seed=700834 nodes=12000 qnodes=11212 completed_depth=3 seconds=0.000664375
sample=735 seed=700835 nodes=12000 qnodes=11667 completed_depth=3 seconds=0.000598042
sample=736 seed=700836 nodes=12000 qnodes=10420 completed_depth=4 seconds=0.000764125
sample=737 seed=700837 nodes=12000 qnodes=10406 completed_depth=4 seconds=0.000743833
sample=738 seed=700838 nodes=12000 qnodes=10488 completed_depth=4 seconds=0.000687458
sample=739 seed=700839 nodes=12000 qnodes=11594 completed_depth=3 seconds=0.000608375
sample=740 seed=700840 nodes=12000 qnodes=10378 completed_depth=4 seconds=0.000710791
sample=741 seed=700841 nodes=12000 qnodes=10191 completed_depth=4 seconds=0.000759375
sample=742 seed=700842 nodes=12000 qnodes=11370 completed_depth=3 seconds=0.000557333
sample=743 seed=700843 nodes=12000 qnodes=10150 completed_depth=4 seconds=0.000756417
sample=744 seed=700844 nodes=12000 qnodes=10520 completed_depth=4 seconds=0.0007385
sample=745 seed=700845 nodes=12000 qnodes=11619 completed_depth=2 seconds=0.000624541
sample=746 seed=700846 nodes=12000 qnodes=10433 completed_depth=4 seconds=0.000707584
sample=747 seed=700847 nodes=12000 qnodes=10502 completed_depth=3 seconds=0.000702084
sample=748 seed=700848 nodes=12000 qnodes=11515 completed_depth=3 seconds=0.000602083
sample=749 seed=700849 nodes=12000 qnodes=10577 completed_depth=3 seconds=0.000653125
sample=750 seed=700850 nodes=12000 qnodes=11200 completed_depth=3 seconds=0.00069775
sample=751 seed=700851 nodes=12000 qnodes=10861 completed_depth=3 seconds=0.000635042
sample=752 seed=700852 nodes=12000 qnodes=10331 completed_depth=4 seconds=0.000734417
sample=753 seed=700853 nodes=12000 qnodes=11548 completed_depth=3 seconds=0.000641709
sample=754 seed=700854 nodes=12000 qnodes=10370 completed_depth=4 seconds=0.00074575
sample=755 seed=700855 nodes=12000 qnodes=11182 completed_depth=3 seconds=0.00068025
sample=756 seed=700856 nodes=12000 qnodes=10542 completed_depth=4 seconds=0.0007055
sample=757 seed=700857 nodes=12000 qnodes=10459 completed_depth=3 seconds=0.000675959
sample=758 seed=700858 nodes=12000 qnodes=10734 completed_depth=4 seconds=0.000669083
sample=759 seed=700859 nodes=12000 qnodes=10427 completed_depth=4 seconds=0.0007445
sample=760 seed=700860 nodes=12000 qnodes=10632 completed_depth=4 seconds=0.000697459
sample=761 seed=700861 nodes=12000 qnodes=11073 completed_depth=3 seconds=0.000706
sample=762 seed=700862 nodes=12000 qnodes=10613 completed_depth=3 seconds=0.000683792
sample=763 seed=700863 nodes=12000 qnodes=10533 completed_depth=4 seconds=0.000717959
sample=764 seed=700864 nodes=12000 qnodes=10524 completed_depth=4 seconds=0.000675125
sample=765 seed=700865 nodes=12000 qnodes=10634 completed_depth=4 seconds=0.000729125
sample=766 seed=700866 nodes=12000 qnodes=10606 completed_depth=4 seconds=0.000694375
sample=767 seed=700867 nodes=12000 qnodes=10555 completed_depth=4 seconds=0.00070575
sample=768 seed=700868 nodes=12000 qnodes=11104 completed_depth=3 seconds=0.000672208
sample=769 seed=700869 nodes=12000 qnodes=10337 completed_depth=4 seconds=0.0007305
sample=770 seed=700870 nodes=12000 qnodes=10347 completed_depth=4 seconds=0.000705625
sample=771 seed=700871 nodes=12000 qnodes=10538 completed_depth=4 seconds=0.000678667
sample=772 seed=700872 nodes=12000 qnodes=10693 completed_depth=4 seconds=0.000667
sample=773 seed=700873 nodes=12000 qnodes=10454 completed_depth=4 seconds=0.00075125
sample=774 seed=700874 nodes=12000 qnodes=11697 completed_depth=3 seconds=0.000576
sample=775 seed=700875 nodes=12000 qnodes=11766 completed_depth=3 seconds=0.000620167
sample=776 seed=700876 nodes=12000 qnodes=10599 completed_depth=4 seconds=0.000678375
sample=777 seed=700877 nodes=12000 qnodes=11340 completed_depth=3 seconds=0.000577334
sample=778 seed=700878 nodes=12000 qnodes=10467 completed_depth=4 seconds=0.000710416
sample=779 seed=700879 nodes=12000 qnodes=11353 completed_depth=3 seconds=0.000599459
sample=780 seed=700880 nodes=12000 qnodes=10187 completed_depth=4 seconds=0.000772958
sample=781 seed=700881 nodes=12000 qnodes=10627 completed_depth=4 seconds=0.000716875
sample=782 seed=700882 nodes=12000 qnodes=10680 completed_depth=4 seconds=0.00072075
sample=783 seed=700883 nodes=12000 qnodes=10514 completed_depth=4 seconds=0.000720667
sample=784 seed=700884 nodes=12000 qnodes=10429 completed_depth=4 seconds=0.000763041
sample=785 seed=700885 nodes=12000 qnodes=10554 completed_depth=4 seconds=0.000703708
sample=786 seed=700886 nodes=12000 qnodes=10288 completed_depth=4 seconds=0.000725292
sample=787 seed=700887 nodes=12000 qnodes=10877 completed_depth=3 seconds=0.000722459
sample=788 seed=700888 nodes=12000 qnodes=10550 completed_depth=4 seconds=0.00066775
sample=789 seed=700889 nodes=12000 qnodes=10258 completed_depth=4 seconds=0.000729166
sample=790 seed=700890 nodes=12000 qnodes=10642 completed_depth=4 seconds=0.00066375
sample=791 seed=700891 nodes=12000 qnodes=10462 completed_depth=4 seconds=0.000819833
sample=792 seed=700892 nodes=12000 qnodes=11433 completed_depth=3 seconds=0.000608208
sample=793 seed=700893 nodes=12000 qnodes=10966 completed_depth=3 seconds=0.000651916
sample=794 seed=700894 nodes=12000 qnodes=10434 completed_depth=4 seconds=0.00067325
sample=795 seed=700895 nodes=12000 qnodes=11054 completed_depth=3 seconds=0.000659708
sample=796 seed=700896 nodes=12000 qnodes=10427 completed_depth=4 seconds=0.000682958
sample=797 seed=700897 nodes=12000 qnodes=11348 completed_depth=3 seconds=0.000639833
sample=798 seed=700898 nodes=12000 qnodes=11008 completed_depth=3 seconds=0.000722708
sample=799 seed=700899 nodes=12000 qnodes=10011 completed_depth=4 seconds=0.000765542
sample=800 seed=700900 nodes=12000 qnodes=10843 completed_depth=3 seconds=0.0006805
sample=801 seed=700901 nodes=12000 qnodes=11489 completed_depth=3 seconds=0.000629625
sample=802 seed=700902 nodes=12000 qnodes=11420 completed_depth=3 seconds=0.000664084
sample=803 seed=700903 nodes=12000 qnodes=10491 completed_depth=3 seconds=0.000798666
sample=804 seed=700904 nodes=12000 qnodes=10760 completed_depth=3 seconds=0.0007245
sample=805 seed=700905 nodes=12000 qnodes=10575 completed_depth=4 seconds=0.000731666
sample=806 seed=700906 nodes=12000 qnodes=10610 completed_depth=4 seconds=0.000682333
sample=807 seed=700907 nodes=12000 qnodes=10435 completed_depth=4 seconds=0.000750083
sample=808 seed=700908 nodes=12000 qnodes=10972 completed_depth=3 seconds=0.000673625
sample=809 seed=700909 nodes=12000 qnodes=10986 completed_depth=3 seconds=0.000679667
sample=810 seed=700910 nodes=12000 qnodes=10645 completed_depth=4 seconds=0.000708792
sample=811 seed=700911 nodes=12000 qnodes=10069 completed_depth=4 seconds=0.000767208
sample=812 seed=700912 nodes=12000 qnodes=10760 completed_depth=4 seconds=0.000774542
sample=813 seed=700913 nodes=12000 qnodes=10636 completed_depth=4 seconds=0.000670708
sample=814 seed=700914 nodes=12000 qnodes=10577 completed_depth=3 seconds=0.000682542
sample=815 seed=700915 nodes=12000 qnodes=10397 completed_depth=4 seconds=0.000713917
sample=816 seed=700916 nodes=12000 qnodes=11442 completed_depth=3 seconds=0.000524791
sample=817 seed=700917 nodes=12000 qnodes=10453 completed_depth=4 seconds=0.0006965
sample=818 seed=700918 nodes=12000 qnodes=10515 completed_depth=4 seconds=0.000706417
sample=819 seed=700919 nodes=12000 qnodes=11728 completed_depth=2 seconds=0.000599583
sample=820 seed=700920 nodes=12000 qnodes=11264 completed_depth=3 seconds=0.000687333
sample=821 seed=700921 nodes=12000 qnodes=11454 completed_depth=3 seconds=0.000657833
sample=822 seed=700922 nodes=12000 qnodes=10407 completed_depth=4 seconds=0.000713208
sample=823 seed=700923 nodes=12000 qnodes=10499 completed_depth=4 seconds=0.000789084
sample=824 seed=700924 nodes=12000 qnodes=11023 completed_depth=3 seconds=0.000675083
sample=825 seed=700925 nodes=12000 qnodes=11505 completed_depth=3 seconds=0.000614583
sample=826 seed=700926 nodes=12000 qnodes=10753 completed_depth=3 seconds=0.000670208
sample=827 seed=700927 nodes=12000 qnodes=11023 completed_depth=3 seconds=0.000661875
sample=828 seed=700928 nodes=12000 qnodes=11174 completed_depth=3 seconds=0.000602541
sample=829 seed=700929 nodes=12000 qnodes=10430 completed_depth=4 seconds=0.0007145
sample=830 seed=700930 nodes=12000 qnodes=10964 completed_depth=3 seconds=0.000677833
sample=831 seed=700931 nodes=12000 qnodes=10717 completed_depth=3 seconds=0.000648166
sample=832 seed=700932 nodes=12000 qnodes=10435 completed_depth=4 seconds=0.000763542
sample=833 seed=700933 nodes=12000 qnodes=10444 completed_depth=4 seconds=0.000736041
sample=834 seed=700934 nodes=12000 qnodes=10570 completed_depth=4 seconds=0.00075775
sample=835 seed=700935 nodes=12000 qnodes=10377 completed_depth=4 seconds=0.000730917
sample=836 seed=700936 nodes=12000 qnodes=11616 completed_depth=3 seconds=0.00062275
sample=837 seed=700937 nodes=12000 qnodes=11269 completed_depth=3 seconds=0.000678083
sample=838 seed=700938 nodes=12000 qnodes=10466 completed_depth=4 seconds=0.000732709
sample=839 seed=700939 nodes=12000 qnodes=10914 completed_depth=3 seconds=0.000711333
sample=840 seed=700940 nodes=12000 qnodes=11206 completed_depth=3 seconds=0.000677875
sample=841 seed=700941 nodes=12000 qnodes=10623 completed_depth=4 seconds=0.000710459
sample=842 seed=700942 nodes=12000 qnodes=10341 completed_depth=4 seconds=0.000742375
sample=843 seed=700943 nodes=12000 qnodes=10441 completed_depth=4 seconds=0.0007445
sample=844 seed=700944 nodes=12000 qnodes=11277 completed_depth=3 seconds=0.000627084
sample=845 seed=700945 nodes=12000 qnodes=10608 completed_depth=4 seconds=0.000750041
sample=846 seed=700946 nodes=12000 qnodes=11448 completed_depth=3 seconds=0.000640167
sample=847 seed=700947 nodes=12000 qnodes=11099 completed_depth=3 seconds=0.0006215
sample=848 seed=700948 nodes=12000 qnodes=10395 completed_depth=4 seconds=0.000750541
sample=849 seed=700949 nodes=12000 qnodes=10595 completed_depth=4 seconds=0.000689334
sample=850 seed=700950 nodes=12000 qnodes=10949 completed_depth=3 seconds=0.000694083
sample=851 seed=700951 nodes=12000 qnodes=9956 completed_depth=4 seconds=0.000786959
sample=852 seed=700952 nodes=12000 qnodes=10178 completed_depth=4 seconds=0.000767959
sample=853 seed=700953 nodes=12000 qnodes=11123 completed_depth=3 seconds=0.000702542
sample=854 seed=700954 nodes=12000 qnodes=10575 completed_depth=4 seconds=0.000697208
sample=855 seed=700955 nodes=12000 qnodes=10655 completed_depth=3 seconds=0.000665917
sample=856 seed=700956 nodes=12000 qnodes=11164 completed_depth=3 seconds=0.000630292
sample=857 seed=700957 nodes=12000 qnodes=11501 completed_depth=3 seconds=0.000610083
sample=858 seed=700958 nodes=12000 qnodes=10595 completed_depth=4 seconds=0.00064775
sample=859 seed=700959 nodes=12000 qnodes=10665 completed_depth=4 seconds=0.000698875
sample=860 seed=700960 nodes=12000 qnodes=11533 completed_depth=3 seconds=0.000562166
sample=861 seed=700961 nodes=12000 qnodes=11565 completed_depth=3 seconds=0.000589292
sample=862 seed=700962 nodes=12000 qnodes=10427 completed_depth=4 seconds=0.000682833
sample=863 seed=700963 nodes=12000 qnodes=11749 completed_depth=3 seconds=0.0006455
sample=864 seed=700964 nodes=12000 qnodes=10670 completed_depth=3 seconds=0.000719458
sample=865 seed=700965 nodes=12000 qnodes=11449 completed_depth=3 seconds=0.000615458
sample=866 seed=700966 nodes=12000 qnodes=10601 completed_depth=3 seconds=0.000757291
sample=867 seed=700967 nodes=12000 qnodes=10570 completed_depth=4 seconds=0.0007015
sample=868 seed=700968 nodes=12000 qnodes=10576 completed_depth=4 seconds=0.000714875
sample=869 seed=700969 nodes=12000 qnodes=10989 completed_depth=3 seconds=0.000676333
sample=870 seed=700970 nodes=12000 qnodes=11459 completed_depth=3 seconds=0.000604417
sample=871 seed=700971 nodes=12000 qnodes=11474 completed_depth=3 seconds=0.000631666
sample=872 seed=700972 nodes=12000 qnodes=10569 completed_depth=4 seconds=0.000688667
sample=873 seed=700973 nodes=12000 qnodes=10535 completed_depth=4 seconds=0.000643
sample=874 seed=700974 nodes=12000 qnodes=10199 completed_depth=4 seconds=0.00072975
sample=875 seed=700975 nodes=12000 qnodes=10625 completed_depth=4 seconds=0.000670042
sample=876 seed=700976 nodes=12000 qnodes=11407 completed_depth=3 seconds=0.000619042
sample=877 seed=700977 nodes=12000 qnodes=10528 completed_depth=4 seconds=0.000701292
sample=878 seed=700978 nodes=12000 qnodes=10634 completed_depth=4 seconds=0.000743209
sample=879 seed=700979 nodes=12000 qnodes=10267 completed_depth=4 seconds=0.000758416
sample=880 seed=700980 nodes=12000 qnodes=10804 completed_depth=3 seconds=0.000704292
sample=881 seed=700981 nodes=12000 qnodes=10634 completed_depth=4 seconds=0.000696833
sample=882 seed=700982 nodes=12000 qnodes=10342 completed_depth=4 seconds=0.000765583
sample=883 seed=700983 nodes=12000 qnodes=10424 completed_depth=4 seconds=0.000739292
sample=884 seed=700984 nodes=12000 qnodes=11489 completed_depth=3 seconds=0.000669541
sample=885 seed=700985 nodes=12000 qnodes=10049 completed_depth=4 seconds=0.000815459
sample=886 seed=700986 nodes=12000 qnodes=10585 completed_depth=4 seconds=0.000775125
sample=887 seed=700987 nodes=12000 qnodes=11462 completed_depth=3 seconds=0.000689333
sample=888 seed=700988 nodes=12000 qnodes=11664 completed_depth=3 seconds=0.000596583
sample=889 seed=700989 nodes=12000 qnodes=10532 completed_depth=4 seconds=0.000624416
sample=890 seed=700990 nodes=12000 qnodes=10505 completed_depth=4 seconds=0.000678
sample=891 seed=700991 nodes=12000 qnodes=11058 completed_depth=3 seconds=0.000620292
sample=892 seed=700992 nodes=12000 qnodes=10280 completed_depth=4 seconds=0.00071125
sample=893 seed=700993 nodes=12000 qnodes=10808 completed_depth=3 seconds=0.000679542
sample=894 seed=700994 nodes=12000 qnodes=11228 completed_depth=3 seconds=0.00075975
sample=895 seed=700995 nodes=12000 qnodes=10331 completed_depth=4 seconds=0.000833625
sample=896 seed=700996 nodes=12000 qnodes=11526 completed_depth=3 seconds=0.000606542
sample=897 seed=700997 nodes=12000 qnodes=10841 completed_depth=3 seconds=0.000668667
sample=898 seed=700998 nodes=12000 qnodes=10503 completed_depth=4 seconds=0.000791208
sample=899 seed=700999 nodes=12000 qnodes=10965 completed_depth=3 seconds=0.000750333
sample=900 seed=701000 nodes=12000 qnodes=10307 completed_depth=4 seconds=0.000735833
sample=901 seed=701001 nodes=12000 qnodes=10582 completed_depth=4 seconds=0.000690834
sample=902 seed=701002 nodes=12000 qnodes=10926 completed_depth=3 seconds=0.0006895
sample=903 seed=701003 nodes=12000 qnodes=10491 completed_depth=4 seconds=0.000705875
sample=904 seed=701004 nodes=12000 qnodes=10925 completed_depth=3 seconds=0.000616833
sample=905 seed=701005 nodes=12000 qnodes=10347 completed_depth=4 seconds=0.000726959
sample=906 seed=701006 nodes=12000 qnodes=10065 completed_depth=4 seconds=0.000779125
sample=907 seed=701007 nodes=12000 qnodes=10654 completed_depth=4 seconds=0.000680125
sample=908 seed=701008 nodes=12000 qnodes=10512 completed_depth=4 seconds=0.000735208
sample=909 seed=701009 nodes=12000 qnodes=10802 completed_depth=3 seconds=0.000825
sample=910 seed=701010 nodes=12000 qnodes=10562 completed_depth=4 seconds=0.000702958
sample=911 seed=701011 nodes=12000 qnodes=10453 completed_depth=4 seconds=0.000713917
sample=912 seed=701012 nodes=12000 qnodes=10906 completed_depth=3 seconds=0.000664417
sample=913 seed=701013 nodes=12000 qnodes=10221 completed_depth=4 seconds=0.000760833
sample=914 seed=701014 nodes=12000 qnodes=11305 completed_depth=3 seconds=0.000639834
sample=915 seed=701015 nodes=12000 qnodes=10608 completed_depth=3 seconds=0.000671084
sample=916 seed=701016 nodes=12000 qnodes=11706 completed_depth=3 seconds=0.000590125
sample=917 seed=701017 nodes=12000 qnodes=10356 completed_depth=4 seconds=0.000739917
sample=918 seed=701018 nodes=12000 qnodes=10178 completed_depth=4 seconds=0.000739084
sample=919 seed=701019 nodes=12000 qnodes=11566 completed_depth=3 seconds=0.000636959
sample=920 seed=701020 nodes=12000 qnodes=10596 completed_depth=4 seconds=0.000752417
sample=921 seed=701021 nodes=12000 qnodes=10849 completed_depth=3 seconds=0.000687334
sample=922 seed=701022 nodes=12000 qnodes=10771 completed_depth=4 seconds=0.000687542
sample=923 seed=701023 nodes=12000 qnodes=11380 completed_depth=3 seconds=0.00059625
sample=924 seed=701024 nodes=12000 qnodes=10574 completed_depth=4 seconds=0.000687
sample=925 seed=701025 nodes=12000 qnodes=11148 completed_depth=3 seconds=0.000663625
sample=926 seed=701026 nodes=12000 qnodes=11219 completed_depth=3 seconds=0.000618583
sample=927 seed=701027 nodes=12000 qnodes=11623 completed_depth=3 seconds=0.000613834
sample=928 seed=701028 nodes=12000 qnodes=10486 completed_depth=4 seconds=0.000733208
sample=929 seed=701029 nodes=12000 qnodes=10452 completed_depth=4 seconds=0.000702333
sample=930 seed=701030 nodes=12000 qnodes=10583 completed_depth=4 seconds=0.000740334
sample=931 seed=701031 nodes=12000 qnodes=11078 completed_depth=3 seconds=0.00075825
sample=932 seed=701032 nodes=12000 qnodes=11119 completed_depth=3 seconds=0.000718917
sample=933 seed=701033 nodes=12000 qnodes=10756 completed_depth=4 seconds=0.000577583
sample=934 seed=701034 nodes=12000 qnodes=11174 completed_depth=3 seconds=0.000695625
sample=935 seed=701035 nodes=12000 qnodes=10520 completed_depth=4 seconds=0.000691167
sample=936 seed=701036 nodes=12000 qnodes=11315 completed_depth=3 seconds=0.000648667
sample=937 seed=701037 nodes=12000 qnodes=11247 completed_depth=3 seconds=0.000628083
sample=938 seed=701038 nodes=12000 qnodes=10509 completed_depth=4 seconds=0.000715792
sample=939 seed=701039 nodes=12000 qnodes=10747 completed_depth=3 seconds=0.0007515
sample=940 seed=701040 nodes=12000 qnodes=10550 completed_depth=4 seconds=0.00066275
sample=941 seed=701041 nodes=12000 qnodes=10608 completed_depth=4 seconds=0.000792459
sample=942 seed=701042 nodes=12000 qnodes=10418 completed_depth=4 seconds=0.00080475
sample=943 seed=701043 nodes=12000 qnodes=10598 completed_depth=4 seconds=0.000651625
sample=944 seed=701044 nodes=12000 qnodes=10523 completed_depth=4 seconds=0.000707917
sample=945 seed=701045 nodes=12000 qnodes=10613 completed_depth=3 seconds=0.0006965
sample=946 seed=701046 nodes=12000 qnodes=11708 completed_depth=3 seconds=0.00058675
sample=947 seed=701047 nodes=12000 qnodes=11225 completed_depth=3 seconds=0.000591167
sample=948 seed=701048 nodes=12000 qnodes=11072 completed_depth=3 seconds=0.000645166
sample=949 seed=701049 nodes=12000 qnodes=10574 completed_depth=4 seconds=0.000725292
sample=950 seed=701050 nodes=12000 qnodes=11585 completed_depth=3 seconds=0.000591833
sample=951 seed=701051 nodes=12000 qnodes=11205 completed_depth=3 seconds=0.000617541
sample=952 seed=701052 nodes=12000 qnodes=11318 completed_depth=3 seconds=0.00054775
sample=953 seed=701053 nodes=12000 qnodes=10582 completed_depth=4 seconds=0.000719708
sample=954 seed=701054 nodes=12000 qnodes=10133 completed_depth=4 seconds=0.00076925
sample=955 seed=701055 nodes=12000 qnodes=11563 completed_depth=3 seconds=0.000685791
sample=956 seed=701056 nodes=12000 qnodes=10272 completed_depth=4 seconds=0.0007955
sample=957 seed=701057 nodes=12000 qnodes=11355 completed_depth=3 seconds=0.000625125
sample=958 seed=701058 nodes=12000 qnodes=11318 completed_depth=3 seconds=0.000586333
sample=959 seed=701059 nodes=12000 qnodes=10462 completed_depth=4 seconds=0.00068775
sample=960 seed=701060 nodes=12000 qnodes=10399 completed_depth=4 seconds=0.000723083
sample=961 seed=701061 nodes=12000 qnodes=11518 completed_depth=3 seconds=0.000641709
sample=962 seed=701062 nodes=12000 qnodes=10641 completed_depth=4 seconds=0.000731042
sample=963 seed=701063 nodes=12000 qnodes=11299 completed_depth=3 seconds=0.000622209
sample=964 seed=701064 nodes=12000 qnodes=10243 completed_depth=4 seconds=0.000792167
sample=965 seed=701065 nodes=12000 qnodes=11102 completed_depth=3 seconds=0.000689834
sample=966 seed=701066 nodes=12000 qnodes=11172 completed_depth=3 seconds=0.000645959
sample=967 seed=701067 nodes=12000 qnodes=11263 completed_depth=3 seconds=0.000660583
sample=968 seed=701068 nodes=12000 qnodes=11378 completed_depth=3 seconds=0.000656916
sample=969 seed=701069 nodes=12000 qnodes=11277 completed_depth=3 seconds=0.000567666
sample=970 seed=701070 nodes=12000 qnodes=11485 completed_depth=3 seconds=0.000618209
sample=971 seed=701071 nodes=12000 qnodes=10520 completed_depth=4 seconds=0.000768
sample=972 seed=701072 nodes=12000 qnodes=11568 completed_depth=3 seconds=0.000627541
sample=973 seed=701073 nodes=12000 qnodes=11702 completed_depth=3 seconds=0.000495833
sample=974 seed=701074 nodes=12000 qnodes=11258 completed_depth=3 seconds=0.000646292
sample=975 seed=701075 nodes=12000 qnodes=11709 completed_depth=3 seconds=0.000629
sample=976 seed=701076 nodes=12000 qnodes=10575 completed_depth=4 seconds=0.000732
sample=977 seed=701077 nodes=12000 qnodes=10591 completed_depth=4 seconds=0.00069025
sample=978 seed=701078 nodes=12000 qnodes=10943 completed_depth=3 seconds=0.000635041
sample=979 seed=701079 nodes=12000 qnodes=10108 completed_depth=4 seconds=0.000842584
sample=980 seed=701080 nodes=12000 qnodes=11436 completed_depth=3 seconds=0.000612542
sample=981 seed=701081 nodes=12000 qnodes=10575 completed_depth=4 seconds=0.000701125
sample=982 seed=701082 nodes=12000 qnodes=11546 completed_depth=3 seconds=0.000666167
sample=983 seed=701083 nodes=12000 qnodes=11195 completed_depth=3 seconds=0.000649791
sample=984 seed=701084 nodes=12000 qnodes=10930 completed_depth=3 seconds=0.000622417
sample=985 seed=701085 nodes=12000 qnodes=10607 completed_depth=3 seconds=0.000739916
sample=986 seed=701086 nodes=12000 qnodes=11559 completed_depth=3 seconds=0.000707416
sample=987 seed=701087 nodes=12000 qnodes=10287 completed_depth=4 seconds=0.00080475
sample=988 seed=701088 nodes=12000 qnodes=11340 completed_depth=3 seconds=0.000697917
sample=989 seed=701089 nodes=12000 qnodes=11194 completed_depth=3 seconds=0.000659167
sample=990 seed=701090 nodes=12000 qnodes=11258 completed_depth=3 seconds=0.000659875
sample=991 seed=701091 nodes=12000 qnodes=10676 completed_depth=4 seconds=0.000698542
sample=992 seed=701092 nodes=12000 qnodes=11207 completed_depth=3 seconds=0.000559375
sample=993 seed=701093 nodes=12000 qnodes=11560 completed_depth=3 seconds=0.000632083
sample=994 seed=701094 nodes=12000 qnodes=10345 completed_depth=4 seconds=0.00073225
sample=995 seed=701095 nodes=12000 qnodes=11386 completed_depth=3 seconds=0.00065575
sample=996 seed=701096 nodes=12000 qnodes=10305 completed_depth=4 seconds=0.000772084
sample=997 seed=701097 nodes=12000 qnodes=11481 completed_depth=3 seconds=0.0006585
sample=998 seed=701098 nodes=12000 qnodes=10397 completed_depth=4 seconds=0.000785417
sample=999 seed=701099 nodes=12000 qnodes=10657 completed_depth=4 seconds=0.0007205
sample=1000 seed=701100 nodes=12000 qnodes=10492 completed_depth=4 seconds=0.00071525
sample=1001 seed=701101 nodes=12000 qnodes=10430 completed_depth=4 seconds=0.000821583
sample=1002 seed=701102 nodes=12000 qnodes=10491 completed_depth=4 seconds=0.000726959
sample=1003 seed=701103 nodes=12000 qnodes=11228 completed_depth=3 seconds=0.000609833
sample=1004 seed=701104 nodes=12000 qnodes=11357 completed_depth=2 seconds=0.000680458
sample=1005 seed=701105 nodes=12000 qnodes=10632 completed_depth=4 seconds=0.000725791
sample=1006 seed=701106 nodes=12000 qnodes=10398 completed_depth=4 seconds=0.000756167
sample=1007 seed=701107 nodes=12000 qnodes=10482 completed_depth=4 seconds=0.000721375
sample=1008 seed=701108 nodes=12000 qnodes=11190 completed_depth=3 seconds=0.000643208
sample=1009 seed=701109 nodes=12000 qnodes=10557 completed_depth=4 seconds=0.00070075
sample=1010 seed=701110 nodes=12000 qnodes=10496 completed_depth=4 seconds=0.00074
sample=1011 seed=701111 nodes=12000 qnodes=10236 completed_depth=4 seconds=0.000873625
sample=1012 seed=701112 nodes=12000 qnodes=10957 completed_depth=3 seconds=0.000643875
sample=1013 seed=701113 nodes=12000 qnodes=10067 completed_depth=4 seconds=0.000749458
sample=1014 seed=701114 nodes=12000 qnodes=10610 completed_depth=4 seconds=0.000647083
sample=1015 seed=701115 nodes=12000 qnodes=10579 completed_depth=4 seconds=0.000651958
sample=1016 seed=701116 nodes=12000 qnodes=11566 completed_depth=3 seconds=0.000586542
sample=1017 seed=701117 nodes=12000 qnodes=10520 completed_depth=4 seconds=0.000707292
sample=1018 seed=701118 nodes=12000 qnodes=10626 completed_depth=4 seconds=0.000682
sample=1019 seed=701119 nodes=12000 qnodes=11124 completed_depth=3 seconds=0.000672959
sample=1020 seed=701120 nodes=12000 qnodes=10402 completed_depth=4 seconds=0.000759542
sample=1021 seed=701121 nodes=12000 qnodes=11548 completed_depth=3 seconds=0.000580333
sample=1022 seed=701122 nodes=12000 qnodes=10216 completed_depth=4 seconds=0.000766042
sample=1023 seed=701123 nodes=12000 qnodes=10245 completed_depth=4 seconds=0.000727959
single_thread samples=1024 node_budget=12000 visited=12288000 qnodes=11095013 seconds=0.711817474 nodes_per_second=17262852 mean_ms=0.695134252
```

</details>

<details>
<summary>深度 4 对 2 · 200 盘逐手棋谱</summary>

```text
mode=depth candidate=4 baseline=2 pairs=100 seed=990100 workers=4 qdepth=3
pair=3 seed=990103 candidate_side=0 result=0 plies=57 nodes_red=352593 nodes_blue=9611 seconds_red=0.027578706 seconds_blue=0.000742417 reductions=0 moves= 1652 1836 1951 2125 1585 2191 1240 1995 2441 2746 1774 2374 1343 2664 1404 2988 1463 3269 1153 1768 869 2256 1768 2618 594 2862 645 2312 737 1951 2730 2558 981 2922 371 1892 1832 3594 249 2312 3288 1951 1286 2558 1613 2322 574 2192 2072 1896 3232 2812 2932 2191 3177 2556 3476
pair=0 seed=990100 candidate_side=0 result=0 plies=65 nodes_red=455686 nodes_blue=23223 seconds_red=0.035249212 seconds_blue=0.001684708 reductions=0 moves= 1521 1820 1463 1225 925 2436 1774 2678 975 3168 935 2715 615 2502 930 3106 853 2064 1164 2014 737 2069 1831 1768 1479 1707 1399 3472 2384 2984 1194 2624 1343 2694 1031 3254 1097 1646 1892 1588 1954 1709 2072 1759 1957 1164 675 1469 940 1768 371 1707 675 1645 2252 1540 953 2933 1954 3228 2094 2410 3293 2192 3238
pair=1 seed=990101 candidate_side=0 result=0 plies=55 nodes_red=499140 nodes_blue=26057 seconds_red=0.039710537 seconds_blue=0.001851459 reductions=0 moves= 1652 1825 1953 2069 2011 1520 371 1763 1479 1225 2384 1526 935 1585 675 1521 940 2746 1153 1397 2683 3288 2622 2256 731 2200 889 2496 640 1275 675 1036 1097 971 584 665 2405 2197 345 2256 2678 2195 2735 2801 2561 3106 2322 3171 2567 2801 2866 2922 2811 2556 3116
pair=0 seed=990100 candidate_side=1 result=1 plies=70 nodes_red=13037 nodes_blue=350037 seconds_red=0.001029042 seconds_blue=0.028022245 reductions=0 moves= 1521 1820 1163 2078 911 2014 620 2069 1585 2136 1530 2430 975 1768 930 1707 1337 2746 1831 1649 1407 1764 1652 2192 864 2496 733 2374 1103 3168 1890 2070 1287 2862 1648 1825 1706 1526 1041 2654 677 2974 371 2800 794 2073 493 3245 5 2405 672 311 1280 1585 1221 672 792 2624 1033 2561 1277 2500 798 2409 249 2649 1042 544 1347 243
pair=3 seed=990103 candidate_side=1 result=0 plies=79 nodes_red=19362 nodes_blue=472763 seconds_red=0.001712627 seconds_blue=0.036773463 reductions=0 moves= 1652 1836 1951 2018 1774 2374 1343 2664 1221 2988 1404 3264 553 1459 859 2125 1585 2415 640 3106 2441 2710 731 630 1097 1831 1706 2862 249 2624 799 2674 1174 2800 594 2425 1285 2312 981 2258 3299 1928 1033 504 797 1449 1043 553 677 2566 371 1890 1585 1834 1545 2049 2740 544 2441 2922 2500 2561 2435 2500 1286 2435 1613 2110 3594 2322 3232 2811 3166 3472 3292 787 3171 425 3116
pair=1 seed=990101 candidate_side=1 result=1 plies=92 nodes_red=31997 nodes_blue=823806 seconds_red=0.002284961 seconds_blue=0.057485876 reductions=0 moves= 1652 2252 311 1825 921 1890 553 1526 1163 1820 620 1588 975 2136 737 2678 935 3166 432 3288 859 1709 1409 2010 1463 2071 1179 1835 2374 2622 249 2125 2071 1527 365 2954 340 2200 1896 2705 554 1642 727 315 894 3472 2201 2556 2502 925 426 2312 365 1928 308 1515 675 2800 2566 2410 1286 1341 1591 611 1905 1275 2749 2929 3289 2868 486 905 787 3167 1041 2862 1097 2929 1407 2558 1646 325 433 1526 1043 1585 797 1505 1407 306 1036 361
pair=2 seed=990102 candidate_side=0 result=0 plies=117 nodes_red=1348074 nodes_blue=39929 seconds_red=0.102996663 seconds_blue=0.003211836 reductions=0 moves= 1530 2078 1763 2369 1835 1768 1652 2012 1581 3166 2130 2664 1831 1956 1164 2988 1489 1705 874 1520 1890 1215 1815 2622 930 3232 2984 3293 611 3234 2072 2192 1832 2436 330 2800 1831 2430 1957 1831 975 2730 737 2866 925 3293 2694 3594 1093 2312 799 2558 1347 1953 1174 2922 3288 1892 1649 1831 1540 1947 1764 1649 2073 1893 2430 1774 5 2500 1840 2064 2430 1474 1831 2195 1890 2136 1832 2200 1950 2441 320 2319 1831 2500 1890 2436 1832 2195 1950 2136 1831 2195 1890 2136 1832 2200 1950 2441 1286 2078 1836 2349 1250 590 1610 2810 2201 3166 2933 2801 3232 2011 3177 2312 3476
pair=5 seed=990105 candidate_side=0 result=0 plies=59 nodes_red=588366 nodes_blue=23150 seconds_red=0.04109225 seconds_blue=0.00166821 reductions=0 moves= 1774 2618 2073 2364 1343 1459 1399 2313 1184 2988 2678 3269 1703 1767 1521 1826 2317 2120 311 2014 733 1646 2262 2054 794 1215 675 2415 611 1589 553 1759 1097 2705 2561 3010 2506 2862 365 1956 425 1149 310 3594 630 1894 1850 2054 3051 3259 1285 1158 1399 1103 1194 1402 3299 1341 3598
pair=4 seed=990104 candidate_side=0 result=0 plies=95 nodes_red=611796 nodes_blue=34769 seconds_red=0.043299584 seconds_blue=0.002159496 reductions=0 moves= 1530 2069 1463 1890 1230 2378 1832 2312 930 2252 1836 1947 2200 1642 630 2618 431 2496 1833 2313 1153 1768 879 2679 675 2190 311 2359 1097 2964 1581 3269 930 2110 1409 2715 5 916 310 3015 615 3166 1036 2010 737 1463 1286 2862 930 3228 975 2556 950 2932 1585 1154 1540 3173 365 3232 335 864 2441 1459 675 1158 921 3173 2502 1099 1286 1154 2568 3234 1581 859 1287 1158 1652 3292 1958 2802 3046 3110 2145 3045 2805 3166 2740 2800 2932 2405 3177 300 3476
pair=6 seed=990106 candidate_side=0 result=0 plies=23 nodes_red=192153 nodes_blue=9861 seconds_red=0.013713791 seconds_blue=0.000604041 reductions=0 moves= 1530 2078 1235 2369 930 1764 1831 1947 1347 2659 553 1163 1099 1407 1189 1648 799 3288 1194 1706 3299 1588 3598
pair=2 seed=990102 candidate_side=1 result=1 plies=22 nodes_red=17883 nodes_blue=188442 seconds_red=0.001199876 seconds_blue=0.014797168 reductions=0 moves= 1530 2078 1831 2369 1652 2012 1892 2252 1463 2120 921 1210 340 3166 2435 2800 2136 2405 2201 306 1169 361
pair=6 seed=990106 candidate_side=1 result=1 plies=40 nodes_red=11717 nodes_blue=348132 seconds_red=0.000806793 seconds_blue=0.025735373 reductions=0 moves= 553 2078 1530 2126 1240 2740 921 2369 1463 2410 311 1764 737 2669 249 1768 1645 625 365 1707 1287 3168 981 2969 320 3274 1408 1768 1103 1529 1230 1459 1831 1154 544 1749 1892 544 1953 243
pair=5 seed=990105 candidate_side=1 result=1 plies=58 nodes_red=26165 nodes_blue=493482 seconds_red=0.001774001 seconds_blue=0.031021209 reductions=0 moves= 1774 2618 2069 2314 1763 2069 433 1768 1474 2374 1404 1709 1463 1767 1404 1649 1347 1956 1652 1764 1953 1459 1521 1154 1230 849 2014 2130 371 548 2084 2446 2689 3289 308 1815 977 2725 1568 2949 1103 548 727 916 675 975 611 905 426 306 798 1505 666 306 1287 486 1673 361
pair=4 seed=990104 candidate_side=1 result=1 plies=44 nodes_red=16755 nodes_blue=445206 seconds_red=0.001132209 seconds_blue=0.032341919 reductions=0 moves= 1530 2069 1835 2436 1163 2378 1409 2669 1230 2190 2136 1768 2192 2004 1956 1707 2202 2715 431 916 676 1646 975 1585 853 3288 311 3046 1099 2969 1163 2256 737 1754 925 2500 1409 2410 1754 605 2567 300 2872 1
pair=9 seed=990109 candidate_side=0 result=0 plies=35 nodes_red=280876 nodes_blue=18376 seconds_red=0.018321791 seconds_blue=0.001181 reductions=0 moves= 1530 2069 1595 3106 1343 2378 1652 1892 1407 1764 1652 1459 1957 2654 2256 2959 1103 3269 2200 1768 2445 1706 2750 1581 3051 2811 1250 2506 3051 2811 950 1276 3051 1153 3116
pair=7 seed=990107 candidate_side=0 result=0 plies=75 nodes_red=657232 nodes_blue=16401 seconds_red=0.048563247 seconds_blue=0.001146498 reductions=0 moves= 921 2078 1343 2369 1409 2688 1463 2014 1174 1947 2084 1646 1706 2622 879 2436 574 1893 1530 2010 2070 2312 1589 3166 2689 2125 2378 2730 1225 1946 1766 1831 2317 3232 1540 2558 2262 2312 2441 1947 1587 1890 630 3173 2567 3112 2862 3167 733 3231 977 3472 249 3173 584 3232 371 3173 1833 2872 2018 3177 2683 3232 675 2805 2566 2708 788 2922 2628 2191 2933 2556 3238
pair=9 seed=990109 candidate_side=1 result=1 plies=14 nodes_red=11288 nodes_blue=217861 seconds_red=0.000701667 seconds_blue=0.014429959 reductions=0 moves= 1530 2069 1595 1764 1240 1463 1652 1397 1163 1031 2445 666 1957 361
pair=7 seed=990107 candidate_side=1 result=1 plies=28 nodes_red=7070 nodes_blue=160993 seconds_red=0.000426166 seconds_blue=0.010799165 reductions=0 moves= 921 2078 1530 1890 1343 1820 611 1225 553 1526 675 1950 930 1587 1774 2374 1409 1648 1774 1709 1163 2115 977 911 1287 666 249 361
pair=11 seed=990111 candidate_side=0 result=0 plies=19 nodes_red=162684 nodes_blue=10554 seconds_red=0.009976082 seconds_blue=0.000611668 reductions=0 moves= 1763 1825 1474 1526 2073 2120 1179 1587 2378 2688 884 2984 2322 1215 2566 1642 2811 910 3116
pair=10 seed=990110 candidate_side=0 result=0 plies=47 nodes_red=780759 nodes_blue=19531 seconds_red=0.050406955 seconds_blue=0.001534292 reductions=0 moves= 1103 2258 1530 2436 1774 2314 1709 2078 1779 3288 1409 3046 1221 2502 1774 2130 2073 2730 911 1957 2011 1810 1892 605 1957 306 1153 365 2252 300 1954 2195 737 5 2384 307 787 2924 2084 2124 2688 2314 2932 2059 3177 2964 3478
pair=11 seed=990111 candidate_side=1 result=1 plies=26 nodes_red=15735 nodes_blue=262140 seconds_red=0.000881502 seconds_blue=0.014902914 reductions=0 moves= 1763 1825 1474 1526 2073 1587 1221 2115 1179 911 2378 2688 884 2984 584 2410 2683 672 2317 733 2256 789 2201 544 2012 243
pair=12 seed=990112 candidate_side=0 result=0 plies=69 nodes_red=366594 nodes_blue=19870 seconds_red=0.025507087 seconds_blue=0.001268711 reductions=0 moves= 1530 1947 1831 2069 1709 1646 1235 1581 940 2018 975 1275 611 921 1779 1282 1890 2746 1832 1337 733 3168 1957 2862 2256 1043 677 2805 371 2506 1475 3472 1174 3167 869 2735 564 1404 1763 1449 2049 2872 2374 3167 2073 2654 554 2924 799 2688 1153 2924 879 2868 249 2679 1099 2924 1179 3288 2384 2954 554 3232 894 2557 3293 2802 3238
pair=10 seed=990110 candidate_side=1 result=1 plies=48 nodes_red=20377 nodes_blue=354621 seconds_red=0.001271 seconds_blue=0.024494166 reductions=0 moves= 1103 1836 1535 2446 1774 2735 1221 2115 2079 911 1153 3010 1600 640 330 2430 1285 667 787 2258 2384 2324 1530 2678 1831 1947 1407 2964 853 3254 1893 3168 371 3110 1645 2500 1521 2441 737 3005 1343 308 788 853 1287 788 5 483
pair=13 seed=990113 candidate_side=0 result=0 plies=41 nodes_red=382113 nodes_blue=12927 seconds_red=0.027002373 seconds_blue=0.000928957 reductions=0 moves= 1774 2258 2073 2313 1479 2014 1163 2054 433 1825 921 1526 1230 1587 1287 2130 611 1930 310 1875 615 2659 930 1158 1840 2866 2441 2801 5 2710 310 3046 650 2959 3051 3168 3112 2802 3177 2558 3478
pair=13 seed=990113 candidate_side=1 result=1 plies=14 nodes_red=5527 nodes_blue=89509 seconds_red=0.000351625 seconds_blue=0.005818749 reductions=0 moves= 1774 2258 2073 2313 1479 2014 1163 2054 1221 853 1652 788 311 483
pair=15 seed=990115 candidate_side=0 result=0 plies=23 nodes_red=115464 nodes_blue=9649 seconds_red=0.007690543 seconds_blue=0.000572458 reductions=0 moves= 1530 2496 1831 1958 1221 2011 935 2252 611 1947 1587 2195 330 2130 1645 2073 1540 2369 2446 1768 2811 2664 3116
pair=8 seed=990108 candidate_side=0 result=0 plies=167 nodes_red=1756879 nodes_blue=52419 seconds_red=0.104731498 seconds_blue=0.003782995 reductions=0 moves= 1521 2436 1230 2069 1831 2364 1892 2258 1950 2012 1643 1947 1347 2319 1709 2678 911 3166 1835 2988 2120 2720 1610 2369 640 2502 553 3350 2450 2624 977 2669 3055 3274 1642 3232 1287 1764 1341 2069 1652 3594 849 1459 799 1774 1947 2069 1652 2557 1950 2252 1840 1950 2450 1759 1099 3254 553 2313 1407 2191 489 1850 3350 1865 365 1990 310 2862 554 2556 894 2934 1669 2802 2988 2558 645 2312 429 1954 574 3173 2746 3232 1043 2191 737 1896 799 2202 1189 2558 2922 2312 2988 1951 127 3173 429 1896 589 3234 675 3292 3055 2190 930 3173 1285 3232 1540 3174 2807 3292 2446 3173 2558 3232 2862 3174 1033 3293 799 3232 1184 3174 2323 3293 2679 3232 2374 3174 2073 3293 2012 3232 1957 3174 2558 3293 2256 3232 2201 3174 2802 3293 2500 3232 2450 3174 3045 3293 2746 3232 2567 3174 2322 3293 2624 3232 2691 3171 3350 3110 2994
pair=12 seed=990112 candidate_side=1 result=0 plies=77 nodes_red=28956 nodes_blue=646544 seconds_red=0.001818209 seconds_blue=0.041713337 reductions=0 moves= 1530 1947 1831 2069 1235 1763 611 2436 1707 2500 1468 2415 1179 1397 2384 1032 2688 921 2927 1286 2868 1588 2934 3228 975 2727 925 2018 1527 1707 1892 1642 889 3174 553 2929 249 2988 584 2622 1103 1337 1957 3472 2683 3174 1409 1032 677 731 1789 666 1043 2566 2262 2800 797 2405 5 365 493 311 2994 2190 1041 1805 797 672 1033 737 2566 311 2812 672 3173 1038 3238
pair=14 seed=990114 candidate_side=0 result=0 plies=87 nodes_red=739429 nodes_blue=18596 seconds_red=0.057032296 seconds_blue=0.001596542 reductions=0 moves= 1652 1825 1221 2436 1953 1526 1703 2192 2018 3046 1766 2622 935 2073 1587 1956 2313 2730 2011 2191 1652 1896 1950 2364 1850 1459 1099 2678 1189 3288 3051 2190 3110 1810 3010 2496 650 2252 853 1934 554 2192 1337 1953 2974 2010 2070 2556 311 2862 879 2924 3055 2679 249 2568 594 2802 489 2197 1836 2252 574 1957 2072 2924 3288 2674 1954 2252 2192 2556 429 2202 594 2313 727 2558 3274 2010 2070 2319 1833 2378 473 2312 3238
pair=8 seed=990108 candidate_side=1 result=1 plies=52 nodes_red=16391 nodes_blue=390287 seconds_red=0.00127175 seconds_blue=0.031180125 reductions=0 moves= 1521 1836 1235 2446 911 2069 1709 2678 630 1947 1831 2252 2140 2740 1610 3350 553 1951 1779 2988 975 3030 930 1890 1163 1810 737 2622 859 2011 432 3284 127 3234 1474 1894 1191 3171 1099 2679 1179 2313 489 635 589 1985 665 2105 1287 306 428 361
pair=17 seed=990117 candidate_side=0 result=0 plies=17 nodes_red=104100 nodes_blue=5893 seconds_red=0.007356627 seconds_blue=0.000358708 reductions=0 moves= 1530 2069 1709 1947 1347 2252 1641 2014 1235 2069 2140 1766 2446 2364 2811 2667 3116
pair=15 seed=990115 candidate_side=1 result=1 plies=52 nodes_red=22206 nodes_blue=670034 seconds_red=0.001684499 seconds_blue=0.047275587 reductions=0 moves= 1530 2496 1825 2190 1521 1825 431 1526 1163 2078 737 1947 1287 2136 921 2420 620 2369 320 1768 1245 3106 2730 2012 1831 1947 1892 1642 1957 2862 1093 1585 859 1515 1409 1709 1163 1768 799 916 127 1705 433 1505 1469 306 1766 367 1190 422 1407 123
pair=16 seed=990116 candidate_side=0 result=0 plies=67 nodes_red=778690 nodes_blue=34195 seconds_red=0.055098041 seconds_blue=0.002311627 reductions=0 moves= 921 1836 1463 1890 1774 2378 1709 1825 1784 1526 2683 2988 2622 2120 1280 1587 2567 1642 611 1337 981 1032 1240 733 1287 789 1652 548 1953 2502 2014 489 2072 554 1153 3259 2446 2710 310 849 5 3015 615 548 921 1149 350 2195 1285 2256 1535 3594 3055 3254 1399 2923 1954 2628 2094 2934 2868 2312 2934 1947 3299 1641 3598
pair=16 seed=990116 candidate_side=1 result=1 plies=50 nodes_red=17247 nodes_blue=382660 seconds_red=0.001099458 seconds_blue=0.024480581 reductions=0 moves= 1530 1890 1585 1825 553 1527 1221 1648 1763 1705 1347 1515 977 911 1652 2110 1953 2073 1287 2378 1409 2014 1163 2069 335 2988 1409 2669 1463 672 2136 1767 2197 3254 5 2862 340 2557 2445 731 2750 665 3005 3350 794 3005 894 300 493 1
pair=14 seed=990114 candidate_side=1 result=1 plies=134 nodes_red=37398 nodes_blue=728907 seconds_red=0.002760544 seconds_blue=0.052631752 reductions=0 moves= 1652 1825 1221 1526 1703 2136 1766 2415 1951 910 1585 611 1545 2866 2750 2810 737 2078 1892 2364 1957 665 2262 2628 853 311 432 676 731 3350 1164 3020 1099 2669 1169 2924 1765 2688 1520 3110 1240 3040 127 2954 432 3259 1347 975 1652 930 1957 1832 2566 2502 2811 1957 3106 1158 2811 2566 3116 2802 1287 2252 1648 869 559 1947 249 1641 554 2192 1158 1768 874 1947 2073 1649 489 1287 564 2556 1041 2922 737 1646 2014 1768 2069 1585 1768 1530 1494 2568 1287 1820 1669 2314 1705 1221 1529 2089 1789 2202 672 1276 731 975 675 2563 1041 2622 797 2557 1287 2252 1648 1947 1709 1642 1784 1341 2678 1276 1041 977 2322 2924 2988 1033 3284 788 1287 483
pair=18 seed=990118 candidate_side=0 result=0 plies=67 nodes_red=557114 nodes_blue=19199 seconds_red=0.050253543 seconds_blue=0.001674581 reductions=0 moves= 1521 2436 553 2678 1163 1820 920 1890 1585 3288 1646 1831 611 1890 1530 1947 1835 1646 1347 2715 315 2069 1646 2014 1459 2069 1585 2371 1530 1759 1099 1879 859 2924 1184 2324 1833 2618 365 2862 737 2988 1730 3350 350 3106 3040 2252 1407 1953 1043 3594 1649 3269 977 2500 5 2312 330 1957 1834 2558 2094 2312 3299 2922 3598
pair=19 seed=990119 candidate_side=0 result=0 plies=45 nodes_red=288076 nodes_blue=13916 seconds_red=0.018279042 seconds_blue=0.000889372 reductions=0 moves= 1530 1947 1831 1646 1893 2069 2014 1763 2079 1588 1235 1402 2140 1703 2384 3288 2678 2964 1153 2624 921 1398 864 2866 2441 2800 2317 2410 1484 605 975 315 797 1093 1275 2710 731 2922 2688 2557 2932 789 3177 544 3478
pair=17 seed=990117 candidate_side=1 result=1 plies=94 nodes_red=22502 nodes_blue=1235026 seconds_red=0.001960831 seconds_blue=0.088095495 reductions=0 moves= 1521 1947 1230 1896 1835 2010 2140 1840 1595 2435 1285 1643 431 2125 553 1515 737 910 981 625 1706 1526 675 1585 911 2069 127 1527 675 3106 945 2805 431 1642 487 2710 432 2678 849 3046 547 3288 1154 2622 849 2252 1459 1947 554 2374 428 2071 1164 1764 489 2959 1099 2500 727 2430 432 1646 1286 1341 727 1826 432 615 727 916 422 3594 792 1153 869 1287 1768 1648 727 1709 1041 1570 1280 975 1221 1749 432 2312 127 787 676 422 731 121
pair=19 seed=990119 candidate_side=1 result=1 plies=50 nodes_red=15563 nodes_blue=418307 seconds_red=0.000991373 seconds_blue=0.028680001 reductions=0 moves= 1530 1947 1831 2069 1893 1768 2014 2678 2079 2988 1235 1642 1581 1705 2140 1540 1463 1337 553 1036 431 975 675 2746 311 2496 737 2862 249 3167 5 2252 930 2190 635 2435 300 2105 1174 1954 874 3279 590 3350 2070 2349 1805 548 350 483
pair=18 seed=990118 candidate_side=1 result=1 plies=80 nodes_red=23977 nodes_blue=574702 seconds_red=0.001673877 seconds_blue=0.036042665 reductions=0 moves= 311 1825 921 1890 553 1526 1163 2436 675 2678 371 3288 737 2622 5 2746 306 1585 859 1520 1646 2069 1469 2014 1407 1951 1103 2072 1773 1947 1287 1893 1179 2319 921 1225 675 1526 925 1588 1528 2949 1705 548 1530 2130 635 3594 371 3269 975 1767 1407 2010 1343 1835 916 2258 675 2191 925 2136 971 2557 1540 1867 667 487 1031 2502 667 2314 2441 2049 788 548 1287 486 1408 361
pair=23 seed=990123 candidate_side=0 result=0 plies=23 nodes_red=125069 nodes_blue=9313 seconds_red=0.008228332 seconds_blue=0.00054221 reductions=0 moves= 1774 1947 1347 1825 981 1530 1285 1836 1535 2378 2140 2740 1240 2674 2441 2064 2502 1459 2568 1158 2933 2954 3238
pair=22 seed=990122 candidate_side=0 result=0 plies=41 nodes_red=351712 nodes_blue=23995 seconds_red=0.023121461 seconds_blue=0.001427377 reductions=0 moves= 1530 2069 1831 2136 1890 2190 1463 2378 611 1768 1221 1950 1280 2252 1341 2688 493 1836 1285 2425 981 1947 1407 2969 916 1766 1240 2506 2441 2862 345 3264 2750 1463 1194 2934 894 1398 3299 2201 3598
pair=21 seed=990121 candidate_side=0 result=0 plies=63 nodes_red=568265 nodes_blue=24133 seconds_red=0.044363291 seconds_blue=0.001470875 reductions=0 moves= 921 2069 1530 1768 1835 2436 1643 2364 1287 1459 1652 1154 553 2252 1221 859 2145 3015 615 1158 930 1707 977 3288 1831 2018 1894 3110 325 2622 2084 2866 371 3030 2674 1835 2070 1642 1042 2190 799 3234 1184 2136 433 2324 1589 2974 737 2071 1767 3269 1652 1765 1285 1890 1954 1820 2094 1205 3293 306 3238
pair=21 seed=990121 candidate_side=1 result=1 plies=20 nodes_red=11628 nodes_blue=204481 seconds_red=0.000664499 seconds_blue=0.013325041 reductions=0 moves= 1530 1947 921 1648 1287 1703 1835 1399 2140 1154 1245 853 650 792 3051 731 350 666 433 361
pair=22 seed=990122 candidate_side=1 result=1 plies=48 nodes_red=20981 nodes_blue=424603 seconds_red=0.00155529 seconds_blue=0.034212455 reductions=0 moves= 1530 2130 1163 2425 311 1526 921 1587 1240 2740 1347 1947 975 2425 925 1645 675 1528 950 1709 3051 1765 3110 2064 879 1529 3046 1765 2800 1510 2410 3288 640 2496 2446 2862 493 2258 371 2314 737 2059 794 1153 884 788 2683 483
pair=23 seed=990123 candidate_side=1 result=1 plies=72 nodes_red=24297 nodes_blue=881840 seconds_red=0.001859211 seconds_blue=0.060470294 reductions=0 moves= 1774 2378 2073 2664 1163 1454 553 869 311 1768 489 1709 548 1767 489 1649 548 1766 1521 1585 489 1529 548 2974 2012 2436 737 3166 1230 3288 5 2622 672 1749 1409 569 311 1749 1103 548 1347 2115 975 2715 1652 2800 1951 2410 1894 2500 2089 2405 665 489 1409 569 371 1789 1043 2949 737 3594 1287 2866 1653 2800 1041 2405 2030 300 3055 1
pair=24 seed=990124 candidate_side=0 result=0 plies=15 nodes_red=223744 nodes_blue=13420 seconds_red=0.016445916 seconds_blue=0.000920417 reductions=0 moves= 1530 2069 1709 1947 1235 1649 2140 1766 2446 2364 2812 2720 3177 3025 3478
pair=26 seed=990126 candidate_side=0 result=0 plies=17 nodes_red=162740 nodes_blue=8325 seconds_red=0.011485667 seconds_blue=0.000487874 reductions=0 moves= 1530 2069 1836 1768 1652 2120 1953 2446 1479 2678 1184 2313 2688 1706 2933 1215 3238
pair=24 seed=990124 candidate_side=1 result=1 plies=22 nodes_red=8136 nodes_blue=181211 seconds_red=0.000564958 seconds_blue=0.013799248 reductions=0 moves= 1530 1947 1235 1648 2140 2506 2436 1706 2191 2069 1893 1585 921 1510 1463 611 433 667 1169 428 879 483
pair=20 seed=990120 candidate_side=0 result=-1 plies=1023 nodes_red=2102686 nodes_blue=234982 seconds_red=0.124032631 seconds_blue=0.013207534 reductions=0 moves= 921 2436 1763 2678 311 3046 1337 3288 1642 2502 1287 2740 853 2441 981 2984 615 3350 916 3040 5 2445 315 2740 1469 2689 1164 2384 910 2679 675 2445 431 2984 127 2140 1099 2689 1158 2435 1459 2384 1764 2740 1154 2994 1469 2679 1759 2445 605 2740 1169 2624 864 3289 910 2445 675 2740 311 3234 1099 2683 1158 2984 1459 3289 1764 2445 1154 2740 1469 2450 1759 3045 1169 2140 859 2750 605 2435 1164 2500 910 3045 675 2994 311 2441 1099 2740 798 2450 1153 3045 1099 2689 1158 2740 1459 2384 1764 2445 1154 2679 1469 2500 1759 3293 605 2984 1169 2750 864 2441 910 2140 615 3045 1099 3234 310 3289 1154 2435 798 2740 433 2805 859 2446 727 2740 432 2994 605 3293 727 2445 310 2740 1154 2689 792 2384 853 2679 1099 2445 1158 2984 1459 2140 1764 2689 1154 2435 1469 2384 1759 2740 605 2994 1169 2679 864 2445 910 2740 675 2624 311 3289 1099 2445 1158 2500 1459 2683 1764 2984 1154 2750 1469 2441 1759 2140 605 2435 1169 2689 864 2384 910 2679 675 2500 311 2984 1099 3045 1158 3234 1459 2441 1764 2740 1154 3289 1469 2450 1759 3045 1169 2140 859 2750 605 2435 1164 2500 910 3045 675 2801 431 2746 1099 2445 798 2740 1153 2994 1099 3293 1158 2445 1459 2740 1764 2689 300 2384 1469 2679 1164 2445 727 2984 5 2140 1099 2689 1158 2435 1459 2384 1764 2740 432 2994 1154 2679 1469 2445 1759 2740 300 2624 1169 3289 864 2445 1099 2740 5 3234 1154 2683 798 2984 859 2445 733 3289 1154 2140 859 2750 300 2435 1154 2500 859 3045 605 2994 910 3293 675 2689 311 2984 5 2750 1154 2441 792 2140 853 2435 1099 2689 1158 2384 1459 2679 1764 2500 300 2984 1469 2445 1164 2140 727 2441 5 2735 1099 3040 1158 2445 1459 2740 1764 2689 432 2384 1154 2679 1469 2445 1759 2984 1169 2140 859 2689 1404 2435 1163 2384 1099 2740 1158 2994 1459 2679 1764 2445 300 2740 1469 2624 1164 3289 727 2445 5 2740 1099 3234 1158 2683 1459 2984 792 3289 1153 2445 1099 2740 1164 2450 422 3045 798 2140 733 2750 127 2435 432 2500 1099 3045 1158 2994 1459 2441 1764 2740 1409 2450 1763 3045 300 2689 1469 2740 1164 2384 1099 2445 1158 2679 605 2500 1099 3293 1158 2984 910 2750 1099 2441 675 2140 311 3045 1158 3234 5 3289 1099 2435 798 2740 1153 2805 1099 2506 1158 2441 1459 2740 1764 2994 1409 3293 1103 2445 1398 2140 1763 2435 300 2740 1469 2689 1164 2384 1099 2679 5 2445 1154 2384 798 2679 853 2500 1459 2984 1764 2750 300 2441 1469 2140 1164 2435 605 2689 1099 2384 1158 3040 910 2994 1099 2679 675 2445 311 2740 1158 2624 5 3289 1099 2445 1158 2500 1459 2441 1764 2740 300 3234 1469 2683 1164 2984 605 3289 1099 2450 1158 3045 910 2140 675 2750 611 2435 310 2500 5 3045 1099 2994 1158 2441 1459 2689 1764 2740 300 2384 1469 2445 1164 2679 1099 2984 5 2750 1154 2500 1459 2441 1158 2689 864 3293 1099 2500 1158 2984 1459 3045 1764 2801 1409 2866 1763 2689 300 2984 1469 2750 1164 2445 1099 2740 798 2689 1153 3045 5 2384 1099 2750 1158 2679 1459 2445 1764 2984 300 2140 1469 2689 1164 2435 1099 2384 5 2140 1154 2435 798 2740 733 3045 859 2994 300 2679 792 2624 1153 3289 605 2750 1099 3045 310 3234 5 2683 1154 2984 798 3289 733 2750 859 3045 300 2750 1154 2445 792 2140 1093 2435 5 2500 1459 2994 1158 2441 1764 2740 1459 3045 1169 2807 859 2746 1404 3293 1103 2929 1158 2868 1459 2445 1154 2740 864 2994 727 2445 1099 2740 798 2689 1153 2384 432 2679 1099 2445 1158 2984 1459 3289 1154 2140 1764 2750 859 2435 300 2500 1469 3045 1164 2994 1099 3289 5 3234 1154 2441 798 2740 859 2807 733 2446 672 3293 311 2140 727 2435 1154 2500 432 2445 1099 2740 798 2994 853 2441 727 2140 432 3289 1154 2445 1099 2500 1158 2435 727 2740 792 2441 853 2140 1099 2435 1154 2994 798 2140 853 2435 1099 2500 1158 3289 1459 3234 1764 2441 1154 2140 1469 2435 799 2145 853 3293 1164 2740 1099 2450 798 3035 433 2800 727 2506 792 2441 1153 2140 1099 2435 1154 2994 798 2140 433 2435 859 2500 727 3289 672 2445 431 2140 727 2441 792 2735 1153 2140 1099 2435 1154 2500 798 2445 433 2740 859 2994 727 2441 792 2140 1153 2435 1099 2689 1158 2140 1459 2435 1764 2384 1469 2140 1154 2435 1099 2500 1164 2679 859 2984 1158 2445 1459 3289 1764 2140 1154 2441 1469 2740 422 3234 864 2435 1099 2500 1158 2445 127 2740 605 2441 670 2145 311 2740 1099 2450 1158 3293 1459 3035 1764 2800 1154 2866 1469 2445 605 2740 864 2994 1099 2445 1158 3289 910 2140 675 2750 311 2435 1099 2500 1158 3045 1459 2994 1764 2441 1154 2740 1469 2689 1759 2384 1169 2445 1099 2679 1164 2740 859 2624 1158 2445 1459 2683 1764 2500 1154 2984 1469 3289 864 3234 605 2441 1099 2740 798 2807 433 2506 310 2445 727 3293 432 2750 1154 2140 1099 2441 798 3035 853 2800 727 2506 792 2441 1153 2140 1099 2435 1154 2994 798 2140 853 2435 1099 2500 1158 3289 1459 2445 1764 2140 1154 2441 1469 2735 1759 2140 1169 2994 1099 2435 1164 3289 859 2500 1158 2445 1459 2740 1154 2994 864 2441 605 2689 1099 2140 1158 2984 910 3289 675 3234 311 2435 1099 2500 1158 2445 1459 2740 1764 2441 1154 2145 1469 2740 1759 2450 605 3293 1169 3035 864 2800 1099 2866 1774 2014 1652 1892 1530
pair=25 seed=990125 candidate_side=0 result=1 plies=94 nodes_red=459611 nodes_blue=24594 seconds_red=0.029452624 seconds_blue=0.001660457 reductions=0 moves= 1643 2069 1409 1836 1779 2125 1341 2014 2374 1954 1285 2425 1463 2720 1174 1221 879 1286 2378 2628 584 1588 2689 1709 1409 3015 615 3350 921 3015 971 2190 733 1808 788 1894 2994 2049 3249 2496 249 2862 594 3166 493 910 1099 2252 1189 1954 799 2089 1189 3472 1277 3167 1043 2192 1407 1953 1652 630 1956 1815 2191 930 1896 1810 2974 2010 2084 1815 2683 921 2192 1277 1954 1033 2049 2556 2622 2192 3284 1954 677 2084 2319 2679 371 2349 2567 788 1043 483
pair=26 seed=990126 candidate_side=1 result=1 plies=40 nodes_red=24870 nodes_blue=296369 seconds_red=0.001451791 seconds_blue=0.021179459 reductions=0 moves= 1530 2069 1652 2130 1163 1768 1408 2678 1956 1820 1463 2014 1585 2446 853 1215 311 1892 1530 2262 737 3288 981 2735 625 2054 1709 2369 1099 1953 1154 2312 1835 3035 1528 2105 889 300 1287 1
pair=25 seed=990125 candidate_side=1 result=1 plies=50 nodes_red=11411 nodes_blue=439856 seconds_red=0.000837918 seconds_blue=0.031486794 reductions=0 moves= 1643 1836 1341 1947 553 1648 611 1706 737 1585 1287 1520 921 1215 1652 916 1951 2618 1893 2313 249 2378 1287 2073 1648 2669 1409 2969 1709 3269 1163 3046 859 3168 554 2924 1041 977 1287 1764 1652 2659 799 1033 1953 789 894 544 677 243
pair=20 seed=990120 candidate_side=1 result=1 plies=92 nodes_red=18632 nodes_blue=609360 seconds_red=0.001282793 seconds_blue=0.042917374 reductions=0 moves= 921 2078 1763 2014 1530 1890 1585 1825 1215 2064 911 1510 737 1459 853 605 1645 325 975 1528 1280 1705 1221 1527 1280 1645 1221 1529 1280 1765 1221 1526 1280 2125 799 1581 1225 1285 925 2256 675 2190 1408 1815 431 2405 1099 1954 1163 2069 1711 2496 1893 2192 1341 1953 127 2720 433 3046 676 311 5 676 311 3288 670 971 620 3350 792 667 727 2312 1031 2678 1397 1926 666 3005 1031 1763 665 2354 1286 853 1581 787 1285 422 1550 123
pair=27 seed=990127 candidate_side=0 result=0 plies=93 nodes_red=788830 nodes_blue=28226 seconds_red=0.054604169 seconds_blue=0.002100837 reductions=0 moves= 1774 1825 2073 1520 2018 2115 1600 916 611 2746 1341 3010 1276 2256 310 2622 640 1865 2441 3350 2500 3055 5 2988 330 1951 1463 2192 2450 3110 1179 1947 853 1896 981 2654 1097 3171 1709 3350 2313 1652 2018 869 676 1766 1845 1947 2313 3045 2010 2195 1835 1585 2145 1505 2705 2556 365 2862 330 1645 975 1530 731 1815 799 3232 1189 3167 493 2558 799 2862 1174 3110 2070 3052 1825 3167 1520 2800 1286 2425 1225 2866 1585 2312 1550 1947 3051 1641 3116
pair=29 seed=990129 candidate_side=0 result=0 plies=59 nodes_red=420253 nodes_blue=20335 seconds_red=0.031147876 seconds_blue=0.001294916 reductions=0 moves= 1763 2618 1530 2136 1240 1947 1587 2715 1652 1892 433 3166 371 3288 737 2862 675 2011 940 1890 975 1825 1709 2069 1041 2366 1469 2314 1766 2059 1585 1169 1287 1759 1097 2678 2441 1154 1652 2312 921 2964 311 2258 620 3594 1529 2924 1767 2669 1652 1767 1954 3288 2094 1642 3299 1454 3598
pair=30 seed=990130 candidate_side=0 result=0 plies=47 nodes_red=367175 nodes_blue=13013 seconds_red=0.027025374 seconds_blue=0.000876253 reductions=0 moves= 1763 2069 1652 1892 1469 1999 853 1947 981 1646 1286 2378 1521 2654 554 2971 1230 2436 1585 3259 1097 3046 1831 2622 1535 2195 859 3594 1404 3264 1163 1449 1896 544 371 2720 916 2868 675 2252 920 1953 1250 243 3051 2011 3116
pair=28 seed=990128 candidate_side=0 result=0 plies=177 nodes_red=783864 nodes_blue=44852 seconds_red=0.054836295 seconds_blue=0.002816002 reductions=0 moves= 1763 2436 553 2678 921 3168 611 2502 797 2746 249 2984 553 3289 1469 3472 1164 3594 799 2140 853 2441 489 3177 554 3472 975 3299 849 2500 548 2435 1036 3594 797 3177 489 2140 553 2435 910 2872 675 2140 611 2441 910 3167 975 3299 916 3472 1154 2994 615 2500 1099 2435 798 2689 1153 2984 849 2801 799 3166 548 3289 493 3594 910 2500 675 2441 1031 2140 1397 1825 1585 1890 1643 2069 1530 1950 1240 2800 1705 2446 1528 1774 926 2800 975 2866 925 2252 1520 1951 615 1892 1469 3299 1707 1957 1408 2012 1643 1947 1347 2070 916 2252 1407 1953 1652 1825 1225 2190 1950 2374 1530 2312 1832 2425 1953 2078 2014 1526 2084 1588 1768 2496 2689 2192 2994 1953 3299 2624 3594 2683 3284 2556 2683 2802 1103 2314 2618 2089 2324 2014 1174 2558 1706 2202 2689 2556 2994 2202 975 2566 935 2802 2136 2313 1585 2558 1545 2922 2746 2012 2812 1928 788 2313 3177 2558 3476
pair=29 seed=990129 candidate_side=1 result=1 plies=38 nodes_red=8446 nodes_blue=192904 seconds_red=0.000623289 seconds_blue=0.014038292 reductions=0 moves= 433 1947 1587 3166 921 2436 1163 2678 311 3288 737 2622 367 2740 432 2984 615 2683 859 3594 1530 1890 1645 2191 1530 2136 1235 2435 945 2500 1705 2425 1771 1505 1474 300 2079 1
pair=27 seed=990127 candidate_side=1 result=1 plies=28 nodes_red=20580 nodes_blue=741516 seconds_red=0.00138471 seconds_blue=0.049656666 reductions=0 moves= 1774 1825 2073 1520 1479 2258 1652 2496 1951 2313 921 2011 611 2125 325 2425 1163 2705 665 2654 371 1890 737 1805 1605 300 1407 1
pair=31 seed=990131 candidate_side=0 result=0 plies=57 nodes_red=392912 nodes_blue=12999 seconds_red=0.027818333 seconds_blue=0.000950083 reductions=0 moves= 1530 1896 1832 2262 1774 2374 1235 2866 1103 2664 1404 2988 1958 2010 2130 3167 2323 3232 1463 2558 2622 2319 2567 3173 2872 2812 1840 2359 2441 1154 553 2720 921 869 311 1768 2506 1707 1337 2922 620 2190 5 1836 345 3228 400 1642 2812 2932 2746 2200 2812 2405 3177 2556 3476
pair=30 seed=990130 candidate_side=1 result=1 plies=52 nodes_red=21439 nodes_blue=579942 seconds_red=0.001678164 seconds_blue=0.039512878 reductions=0 moves= 1652 2069 1953 1768 1530 1890 2018 1820 981 1230 2323 2378 1285 2664 1163 1706 1530 2971 1835 1581 2136 2446 940 1282 2201 1337 630 1896 553 2801 889 2740 1831 2430 311 1831 2988 3264 249 3594 365 2195 330 3046 1831 2106 666 1031 564 666 1489 361
pair=32 seed=990132 candidate_side=0 result=0 plies=43 nodes_red=233956 nodes_blue=9904 seconds_red=0.016892871 seconds_blue=0.000672125 reductions=0 moves= 1774 2258 2073 2313 1479 2678 1521 2979 1230 2359 1093 1154 1835 1875 640 2500 311 869 5 2746 1643 1768 345 3168 797 1950 1585 1845 493 2862 1510 1707 1347 3472 975 3167 950 3350 650 2313 3055 2558 3356
pair=28 seed=990128 candidate_side=1 result=1 plies=58 nodes_red=22253 nodes_blue=679834 seconds_red=0.00154229 seconds_blue=0.052623164 reductions=0 moves= 921 2078 1763 2014 553 2069 611 1768 737 1947 1474 2374 1174 1642 884 1706 2688 1825 799 1520 1189 1215 2994 916 2927 2105 665 1585 311 3168 3299 2506 2862 2436 2563 1505 1285 2800 1530 2430 493 2746 2622 300 1041 977 249 1893 594 1986 666 1834 371 2049 3598 544 1407 243
pair=34 seed=990134 candidate_side=0 result=0 plies=25 nodes_red=238568 nodes_blue=10361 seconds_red=0.014763583 seconds_blue=0.000745666 reductions=0 moves= 1530 1890 1221 2069 1469 2369 1169 1836 1784 2624 935 2954 630 3269 1832 853 2140 798 2446 1768 2812 1707 3177 1646 3476
pair=31 seed=990131 candidate_side=1 result=0 plies=53 nodes_red=21173 nodes_blue=570721 seconds_red=0.001280706 seconds_blue=0.036340795 reductions=0 moves= 1530 1896 1835 2446 1774 2374 1230 2664 1832 2258 1953 1463 2140 2740 1341 2868 1153 2924 879 2679 574 2374 249 2073 589 3228 2969 2014 311 2069 945 2805 645 1768 2746 1407 2812 1643 410 3472 3051 3171 737 2622 5 2500 340 1706 2450 2932 3055 2312 3356
pair=34 seed=990134 candidate_side=1 result=0 plies=33 nodes_red=12717 nodes_blue=237272 seconds_red=0.000750249 seconds_blue=0.015731501 reductions=0 moves= 1521 2069 1230 1768 1835 2364 1184 1707 2140 2624 2445 2959 950 1158 3030 1896 868 1642 1832 1343 1953 1408 640 1706 2014 1585 2446 3168 2812 3472 3177 1515 3476
pair=32 seed=990132 candidate_side=1 result=1 plies=112 nodes_red=25766 nodes_blue=663208 seconds_red=0.001775501 seconds_blue=0.043486541 reductions=0 moves= 1774 1896 2073 1958 921 2688 1530 2190 1163 2746 311 2502 737 2136 853 1831 1585 2441 1540 2200 1652 2312 2012 2252 1245 2378 2730 1896 1709 2969 1845 1764 640 1459 2441 1158 2500 2624 1347 2669 1642 1767 2441 1642 2500 2561 2435 2500 5 2445 330 2862 1831 1099 2140 1174 2441 2705 1890 2070 1407 1840 1646 306 1043 3167 797 3472 493 365 1407 2441 1652 330 1957 1832 1043 2500 797 2425 1285 1947 1581 1652 975 1957 931 2800 1285 2252 1041 1951 1535 1890 2140 1805 677 311 1407 2191 1645 2866 1033 2800 1526 1867 787 667 1285 428 1535 483
pair=35 seed=990135 candidate_side=0 result=0 plies=29 nodes_red=346325 nodes_blue=8886 seconds_red=0.023485961 seconds_blue=0.000556377 reductions=0 moves= 1530 2136 1652 2378 1951 2312 1774 1951 2073 2252 2012 2988 1951 2664 1163 2624 884 2929 2688 2502 1609 3254 1894 853 2094 798 3293 2192 3238
pair=36 seed=990136 candidate_side=0 result=0 plies=19 nodes_red=158301 nodes_blue=15668 seconds_red=0.010783541 seconds_blue=0.000996956 reductions=0 moves= 1463 2069 1153 1825 1225 1947 1407 1768 1652 1706 879 1581 2384 1276 2688 1869 2933 975 3238
pair=33 seed=990133 candidate_side=0 result=0 plies=89 nodes_red=1006859 nodes_blue=33408 seconds_red=0.067101045 seconds_blue=0.002104921 reductions=0 moves= 1774 1836 2073 2125 2012 1526 1240 1587 2441 1648 945 2364 1951 2866 2502 3015 981 911 1163 2678 737 2800 630 1705 1285 3168 864 2624 1474 2674 1894 2314 2557 2430 589 1805 433 3106 2994 310 2258 2802 1341 3350 489 3015 365 916 589 605 1408 2190 2324 667 2649 432 545 1828 311 2558 672 971 727 2922 2988 2556 429 672 1103 2202 1282 731 1341 2313 1286 2558 3274 2010 2070 672 1041 731 1287 2314 1834 672 1673 727 3238
pair=33 seed=990133 candidate_side=1 result=1 plies=20 nodes_red=9445 nodes_blue=145179 seconds_red=0.000577416 seconds_blue=0.009511917 reductions=0 moves= 1774 1836 2073 2125 2012 1526 1951 1585 1709 1520 1779 1221 1894 1277 2384 1033 2089 788 2994 483
pair=35 seed=990135 candidate_side=1 result=1 plies=42 nodes_red=18060 nodes_blue=315100 seconds_red=0.001124291 seconds_blue=0.020743502 reductions=0 moves= 1652 2378 1951 2496 1530 2190 1774 2688 2073 1831 1592 1892 921 2136 1463 2624 1184 1953 1729 2014 1409 2070 1765 1833 1528 2425 1225 2014 1709 2070 1763 2314 493 1810 799 611 1174 667 2094 428 3293 483
pair=38 seed=990138 candidate_side=0 result=0 plies=25 nodes_red=187118 nodes_blue=10452 seconds_red=0.011504709 seconds_blue=0.000622876 reductions=0 moves= 1703 2069 1649 1947 1407 1892 1530 1947 1779 2018 1836 1649 2384 1766 1235 1589 2201 3106 2502 2436 2568 1764 2933 1459 3238
pair=39 seed=990139 candidate_side=0 result=0 plies=47 nodes_red=442333 nodes_blue=23322 seconds_red=0.027765293 seconds_blue=0.001341917 reductions=0 moves= 1530 2130 1774 1825 1652 1526 2073 2364 1709 1589 2018 1463 853 2659 589 2256 2988 1398 2932 3112 489 1097 594 2628 311 1041 2322 1275 1958 916 3274 977 2566 1032 2071 2502 2805 2420 1890 1210 1850 2866 3052 2192 3177 605 3478
pair=38 seed=990138 candidate_side=1 result=1 plies=36 nodes_red=14520 nodes_blue=304597 seconds_red=0.000943585 seconds_blue=0.020800707 reductions=0 moves= 1530 2069 1836 1890 2201 3106 2502 2628 1221 1836 1595 2441 2557 2800 911 2410 2252 1764 1953 1463 2018 2192 2324 1947 1179 615 2689 916 1285 977 1545 1033 874 788 569 483
pair=37 seed=990137 candidate_side=0 result=0 plies=85 nodes_red=940623 nodes_blue=24980 seconds_red=0.066463663 seconds_blue=0.001705668 reductions=0 moves= 1774 2678 2073 2313 1479 2988 2378 2436 2313 1958 1184 2622 1221 3046 2683 1892 1343 1947 1530 2190 2010 2312 2618 1951 2317 1648 2252 1709 733 1754 794 1896 1835 2500 2140 2558 589 2862 311 3167 977 3232 2445 3173 916 3232 640 3173 5 3472 335 2563 249 2862 2984 2319 2679 2618 2750 2561 2445 2500 2140 2800 2746 2441 553 2922 3040 3228 2441 2924 2500 2679 2450 3168 2811 2932 3106 3171 3051 2191 3113 1865 3238
pair=39 seed=990139 candidate_side=1 result=1 plies=28 nodes_red=16528 nodes_blue=220106 seconds_red=0.00120821 seconds_blue=0.019808001 reductions=0 moves= 1652 1836 1957 2125 1581 1520 1774 1215 1709 2018 2072 910 1779 605 2384 2988 1954 306 2694 371 1280 672 1240 733 2445 788 1473 483
pair=36 seed=990136 candidate_side=1 result=1 plies=82 nodes_red=23334 nodes_blue=1040289 seconds_red=0.001750794 seconds_blue=0.073837914 reductions=0 moves= 311 1825 433 2069 921 1764 1163 1526 975 1587 1407 1947 1703 1642 1285 1341 1535 2435 737 2678 127 2988 916 3106 615 2496 432 2862 864 2720 945 2190 1099 2014 1174 1845 975 1893 925 2725 1408 2364 1043 1277 1729 2624 799 2689 1164 1033 727 2314 677 1985 1031 328 1469 2069 677 1685 1041 1765 1282 1521 1337 2954 1038 874 1099 2078 1189 300 1408 1287 1703 1649 1409 2929 432 788 733 483
pair=37 seed=990137 candidate_side=1 result=1 plies=42 nodes_red=22192 nodes_blue=244015 seconds_red=0.001801249 seconds_blue=0.018195002 reductions=0 moves= 1774 2678 2079 2988 1474 2319 1652 2012 2079 1947 1103 1641 2378 1276 921 971 2317 1894 1530 2070 1184 665 365 1834 2683 2054 2622 849 2256 2120 611 544 2567 2924 1709 1205 5 2405 665 2646 2201 361
pair=41 seed=990141 candidate_side=0 result=0 plies=35 nodes_red=277424 nodes_blue=8319 seconds_red=0.019080498 seconds_blue=0.000543663 reductions=0 moves= 1652 2496 1958 2622 2319 2678 2374 3046 2089 3228 2974 2252 1703 1957 2073 2319 2014 2378 2071 2319 1894 2378 2070 2319 1835 2369 2140 1767 2445 1642 2750 1337 3051 1038 3116
pair=42 seed=990142 candidate_side=0 result=0 plies=59 nodes_red=471426 nodes_blue=18753 seconds_red=0.033914753 seconds_blue=0.001437504 reductions=0 moves= 1763 2678 1709 2436 921 3046 433 3288 311 2622 737 2740 1408 2984 1463 2683 1774 3594 2073 2314 2018 2389 1169 2624 799 2073 1784 2014 1174 2683 2084 2984 1099 1954 1398 3279 1643 1892 553 1947 1530 1648 1174 1706 2072 1585 1835 2435 1957 1520 1409 1215 1779 916 2394 2110 3299 605 3598
pair=40 seed=990140 candidate_side=0 result=0 plies=79 nodes_red=730938 nodes_blue=32031 seconds_red=0.058829001 seconds_blue=0.002306542 reductions=0 moves= 1641 2069 1703 1947 1587 2014 431 2436 737 1764 1164 2069 1408 1768 1463 1707 1347 2678 1099 3046 1179 2988 1528 2622 493 2252 874 1957 2069 2740 2389 2252 1774 1957 2064 2312 1474 1958 2059 2252 127 1953 1174 1825 2073 1530 1706 2192 1230 2436 432 3110 1285 1953 1407 2130 981 3025 1285 2800 916 3166 630 2430 2984 1825 1581 1515 670 916 731 2014 675 971 950 2084 3051 670 3116
pair=42 seed=990142 candidate_side=1 result=1 plies=34 nodes_red=10889 nodes_blue=236618 seconds_red=0.001041792 seconds_blue=0.018980417 reductions=0 moves= 433 1836 1535 2446 311 2735 1585 2125 921 3288 1163 2678 737 2622 367 3030 432 1520 5 1215 615 916 315 2195 859 1956 1646 1892 916 1805 665 2106 1287 361
pair=43 seed=990143 candidate_side=0 result=0 plies=53 nodes_red=459844 nodes_blue=16220 seconds_red=0.046364291 seconds_blue=0.001863292 reductions=0 moves= 1774 1947 2079 1646 2384 1825 2688 1520 2932 1221 3173 1276 3234 1890 921 2436 1489 3046 611 1832 325 1588 1528 2106 426 2014 1709 2089 1789 2710 670 1947 1343 2258 553 2502 1097 2868 731 1648 2969 2812 3299 3174 1768 3299 1286 3594 1610 3259 3051 1154 3116
pair=41 seed=990141 candidate_side=1 result=1 plies=76 nodes_red=24454 nodes_blue=485091 seconds_red=0.002001501 seconds_blue=0.045644082 reductions=0 moves= 1652 2078 1530 2496 1831 2252 1221 2191 935 2436 1163 2735 975 2125 311 1526 1347 1587 1407 3015 645 3106 2735 2369 1709 2800 1774 2674 1466 2988 874 2312 2073 2618 574 1890 5 1929 2049 1835 2011 2312 335 2862 574 1947 1585 2558 2089 2319 737 3350 1103 2435 1408 2389 1734 3594 1515 3274 945 3045 675 1645 431 2071 920 3234 1225 1890 1043 1805 1407 306 676 361
pair=40 seed=990140 candidate_side=1 result=1 plies=42 nodes_red=10483 nodes_blue=340328 seconds_red=0.000832957 seconds_blue=0.027635373 reductions=0 moves= 1530 2136 1831 1947 1707 2420 1652 2012 1581 2069 1286 1951 1589 1894 1766 2064 921 1210 431 625 675 2746 1163 1526 911 1454 493 2252 737 859 1407 1587 1103 1646 127 1925 5 3005 1407 300 432 1
pair=44 seed=990144 candidate_side=0 result=0 plies=63 nodes_red=475559 nodes_blue=16491 seconds_red=0.034243916 seconds_blue=0.001151873 reductions=0 moves= 1530 1947 1587 1896 1652 2018 1957 2622 2252 3046 921 3288 1463 2683 1774 2624 493 2557 1953 2252 1832 2862 1235 3350 1179 2664 799 1479 2125 2984 2010 2195 1835 2314 1153 2054 2140 2496 2445 3055 311 869 1520 1768 2725 2359 799 3110 1528 3020 975 2678 1194 3167 920 3350 1705 3051 1550 2312 3051 1947 3116
pair=46 seed=990146 candidate_side=0 result=0 plies=21 nodes_red=304396 nodes_blue=9496 seconds_red=0.024285001 seconds_blue=0.000647583 reductions=0 moves= 1103 2078 1521 1820 935 1947 1407 2436 1643 2746 630 2190 2136 3015 315 2262 950 2369 3055 1768 3356
pair=43 seed=990143 candidate_side=1 result=1 plies=40 nodes_red=25070 nodes_blue=425211 seconds_red=0.001850755 seconds_blue=0.035291082 reductions=0 moves= 1774 1947 2079 1646 2384 1585 2689 3288 2994 1520 311 2014 1103 1825 3299 1521 3594 1276 3293 3046 553 1221 926 1286 635 1896 2120 1588 737 1709 1341 1764 1158 1454 1225 849 3232 548 1540 483
pair=46 seed=990146 candidate_side=1 result=1 plies=24 nodes_red=14034 nodes_blue=315231 seconds_red=0.001362169 seconds_blue=0.023265833 reductions=0 moves= 1774 1947 1707 2374 1103 1825 1585 2078 1409 2312 1784 1947 1535 1642 1221 1337 2140 1031 945 667 2683 422 2750 123
pair=44 seed=990144 candidate_side=1 result=1 plies=44 nodes_red=13569 nodes_blue=438608 seconds_red=0.000939377 seconds_blue=0.031996291 reductions=0 moves= 1530 1947 1831 1643 1097 2011 1235 2436 921 2500 1585 1892 1530 1947 1834 2374 311 2435 975 1642 853 2988 925 2678 1789 3289 1466 2190 1184 2984 620 1825 1590 2130 1705 1825 1215 1515 798 905 493 306 676 361
pair=45 seed=990145 candidate_side=0 result=0 plies=217 nodes_red=845474 nodes_blue=44430 seconds_red=0.071151498 seconds_blue=0.00386379 reductions=0 moves= 1763 2078 1409 2369 1343 1768 1408 2688 1489 2314 1521 2059 1585 1158 1530 1103 1831 1408 1892 2252 1655 1958 1285 2746 889 2425 569 1521 1768 1275 1705 910 1221 611 1530 2314 249 2078 1850 3110 574 2008 325 1703 2084 2622 733 3350 1528 3025 977 1528 2669 2800 1768 2406 1705 367 1550 2314 799 433 3005 2089 1184 2984 489 2654 308 2496 1285 2866 127 665 544 325 489 788 548 853 249 2558 431 2802 584 2192 2669 1953 1774 2010 2070 2556 1834 2202 2084 2557 2683 2252 675 1947 950 1641 3046 2313 2618 2011 2810 1896 2324 2202 3046 2558 2802 1276 1036 1397 2566 1031 2649 2922 589 2568 489 672 2802 737 2563 1043 548 1398 2622 1103 2949 794 493 864 799 1397 1164 1033 1474 2924 2568 2679 2929 2374 548 2313 2984 2018 489 2322 2688 2556 547 2192 426 1947 365 1643 308 1397 2923 1031 2622 672 2567 731 489 677 2862 1038 2563 1103 547 1398 2622 1099 2567 1154 2868 864 2929 1463 429 1397 2988 1041 546 1276 2929 971 368 672 2984 797 493 731 2683 1043 2622 677 2567 1031 2868 666 2929 1397 2984 1031 787 665 426 300 2688 5 365
pair=47 seed=990147 candidate_side=0 result=0 plies=99 nodes_red=809553 nodes_blue=22107 seconds_red=0.061419793 seconds_blue=0.001815583 reductions=0 moves= 1530 2436 1774 2378 1831 2688 2073 2319 2014 2378 2072 2262 1489 3259 894 2624 3293 2649 249 2866 611 2800 594 2746 981 2125 737 2430 1103 1831 1951 2800 916 3106 1225 2410 1890 605 5 2800 325 2506 1709 2430 1789 2312 2969 1950 1520 1825 1774 1526 2072 1585 1646 2558 1950 1520 1347 2922 3288 1205 1805 2314 975 2069 1674 1766 3299 2558 2922 2312 2561 1950 2500 1831 2425 1890 1530 2802 1825 1589 1529 2566 1794 2191 3288 1896 2922 2190 2556 1815 1275 2802 945 2566 2202 2811 2746
pair=48 seed=990148 candidate_side=0 result=0 plies=77 nodes_red=435914 nodes_blue=22827 seconds_red=0.038679876 seconds_blue=0.002355582 reductions=0 moves= 1652 2078 1957 2369 1530 1764 1831 1459 859 2654 1235 2436 2145 3015 2262 2959 1093 910 2563 611 2622 672 2567 1163 794 733 2872 794 3166 2502 493 874 799 1404 2810 2069 1163 1768 1408 1463 1337 3228 3055 1407 1707 2014 1894 2924 2072 2654 433 2568 1043 2202 1956 2313 1585 2558 1550 2922 981 2566 2202 1999 2568 2812 1399 859 3046 1163 2933 3173 2812 1398 3173 2313 3238
pair=45 seed=990145 candidate_side=1 result=1 plies=60 nodes_red=14747 nodes_blue=366888 seconds_red=0.000962919 seconds_blue=0.028173962 reductions=0 moves= 1763 2078 1409 2369 1103 2314 1409 2069 1463 2678 553 1768 1408 2969 311 1767 1174 1646 2073 1585 2012 2252 884 1521 2683 1282 921 2136 797 1343 1285 1825 1221 1528 1280 3106 2628 2862 975 2420 945 2805 675 2715 611 905 493 3010 249 2314 569 2069 1041 1399 737 1149 670 548 650 483
pair=47 seed=990147 candidate_side=1 result=1 plies=38 nodes_red=19640 nodes_blue=199829 seconds_red=0.001338834 seconds_blue=0.01617329 reductions=0 moves= 1530 3288 1831 2378 1774 2136 1890 2866 921 2622 1163 1947 311 2312 2073 1950 2010 2190 1484 2436 1585 2800 889 2425 573 1520 1705 3106 1097 1215 615 2800 1526 2405 2020 300 1407 1
pair=51 seed=990151 candidate_side=0 result=0 plies=25 nodes_red=146095 nodes_blue=12323 seconds_red=0.011171749 seconds_blue=0.000681248 reductions=0 moves= 311 1836 1341 2078 1463 2369 1153 1768 874 2688 2073 2969 2012 2502 1951 2125 1285 1767 1894 1646 2094 2312 3299 1929 3598
pair=50 seed=990150 candidate_side=0 result=0 plies=43 nodes_red=290666 nodes_blue=13148 seconds_red=0.031560458 seconds_blue=0.001062873 reductions=0 moves= 1530 1947 1831 1648 1463 2136 1893 2420 921 2078 1774 1210 1169 2374 1768 2715 975 3020 910 3288 874 2502 620 3106 1230 3350 1832 3010 1957 630 2252 1810 431 620 675 2679 920 2984 1250 2191 3051 2557 3116
pair=48 seed=990148 candidate_side=1 result=1 plies=70 nodes_red=21288 nodes_blue=530709 seconds_red=0.007915165 seconds_blue=0.060959292 reductions=0 moves= 1652 2078 1957 2369 1530 1764 2262 1459 859 2628 2561 2669 1831 1768 1235 2746 1103 1706 2496 1581 977 2441 930 1285 2200 2500 1893 2974 433 3035 1836 1510 2202 611 1341 2073 127 2110 1287 3350 1648 3025 1706 1526 1041 2014 737 2054 432 1589 487 1759 1287 2800 428 2436 1648 2312 799 853 1041 792 493 727 787 667 1287 422 1671 123
pair=52 seed=990152 candidate_side=0 result=0 plies=17 nodes_red=160663 nodes_blue=9033 seconds_red=0.017321334 seconds_blue=0.000674706 reductions=0 moves= 1641 1836 1347 2125 1652 1520 1957 1215 2262 2866 2568 3167 2932 910 3171 2069 3116
pair=50 seed=990150 candidate_side=1 result=1 plies=64 nodes_red=23959 nodes_blue=352534 seconds_red=0.002496749 seconds_blue=0.049804 reductions=0 moves= 1530 1947 1831 1648 1893 2078 2014 1709 1469 2688 2071 2624 1896 3106 921 2252 1174 1947 2200 2800 869 1642 737 2136 2070 2190 1042 2420 611 2725 553 2683 1347 2502 1779 3046 1097 3350 249 3030 574 1832 432 1947 2389 3279 2079 2556 2384 2622 2694 1526 1043 1210 737 2192 1407 1954 1646 2049 792 544 1042 243
pair=52 seed=990152 candidate_side=1 result=1 plies=14 nodes_red=5834 nodes_blue=124041 seconds_red=0.000422584 seconds_blue=0.007876374 reductions=0 moves= 1530 2130 1585 1825 431 1520 921 1210 1103 605 1652 300 553 1
pair=53 seed=990153 candidate_side=0 result=0 plies=21 nodes_red=178460 nodes_blue=14220 seconds_red=0.010662667 seconds_blue=0.000767665 reductions=0 moves= 1774 1825 2073 2136 1221 2678 1463 2313 1179 2014 925 2069 1409 2425 889 1947 2994 1526 3299 2710 3598
pair=51 seed=990151 candidate_side=1 result=1 plies=40 nodes_red=21707 nodes_blue=521318 seconds_red=0.001984459 seconds_blue=0.077542166 reductions=0 moves= 921 1836 1652 2252 1347 1958 1652 2125 1953 2069 2014 1526 2079 3168 2384 2924 1463 1588 1230 2430 644 1705 2688 1510 1153 611 2933 3293 975 2959 1097 1815 859 666 306 911 1287 1866 5 361
pair=54 seed=990154 candidate_side=0 result=0 plies=41 nodes_red=342121 nodes_blue=16723 seconds_red=0.023365625 seconds_blue=0.001076791 reductions=0 moves= 1774 2378 1521 1836 1235 2688 2073 2624 1709 2683 1763 2924 1649 2688 1768 2624 1709 2683 1784 1947 1407 2984 1652 2674 1474 2624 1163 2252 884 1893 2683 2314 1589 3284 1774 2683 594 2120 3293 2425 3238
pair=54 seed=990154 candidate_side=1 result=1 plies=34 nodes_red=14669 nodes_blue=276062 seconds_red=0.001043041 seconds_blue=0.019634627 reductions=0 moves= 1521 1836 1774 2125 2073 1958 1652 1892 1225 2364 1163 2688 853 1526 574 2974 930 1953 1833 2410 731 3249 670 548 611 2500 1706 2425 675 487 925 422 1287 121
pair=55 seed=990155 candidate_side=0 result=0 plies=93 nodes_red=573074 nodes_blue=17475 seconds_red=0.039706083 seconds_blue=0.001276126 reductions=0 moves= 1652 1825 1951 2120 1893 1215 311 921 1720 1286 2014 1589 2069 2378 975 2746 940 2256 2441 2201 645 3288 2735 2496 2125 2622 1463 2683 1189 2929 853 2954 1341 2628 1097 3594 1036 3259 1529 2314 737 1158 1398 2069 1043 1766 1397 2558 1103 2862 1407 869 1652 1763 1950 2190 794 2556 894 2922 493 2312 3274 1958 2070 1587 1845 1642 365 2312 675 1957 953 2568 3213 2922 2018 2252 2312 2558 971 2322 335 1347 2140 1646 2441 2801 2746 1398 2811 2191 3116
pair=55 seed=990155 candidate_side=1 result=1 plies=14 nodes_red=6510 nodes_blue=57736 seconds_red=0.000364458 seconds_blue=0.004212666 reductions=0 moves= 1652 1836 1581 2125 1951 1520 1720 1215 1774 911 1893 666 645 361
pair=53 seed=990153 candidate_side=1 result=1 plies=102 nodes_red=27911 nodes_blue=759672 seconds_red=0.002072879 seconds_blue=0.055801543 reductions=0 moves= 1774 2678 2079 1825 1221 2136 925 1890 611 1825 1643 3288 1709 3594 1153 2969 977 1526 1408 3269 1347 1587 1103 1768 859 2014 1409 1703 1158 1404 1103 2410 564 3046 1768 2622 249 2730 559 3350 1158 3035 1469 1831 1407 2069 1103 1768 489 1954 569 2115 1645 3110 1528 3025 1287 921 670 1287 611 1528 1764 1709 429 2072 559 1890 1041 1810 737 1951 1154 2252 849 1764 564 2314 1407 1958 1652 1890 1043 2049 677 1815 1954 911 2049 2924 799 2671 1169 635 1033 1865 5 2105 1794 300 1287 1
pair=56 seed=990156 candidate_side=0 result=0 plies=65 nodes_red=418759 nodes_blue=15359 seconds_red=0.031324831 seconds_blue=0.001124083 reductions=0 moves= 1521 1958 1652 1892 553 1825 1707 1526 1652 2069 1103 1764 1404 1585 1479 1999 2384 2622 2689 1520 911 2556 1957 2197 2988 3166 2922 1215 615 2256 335 2868 2561 2195 675 2420 920 2313 5 2922 1245 2561 889 2802 2988 3106 311 2558 737 2802 975 3472 489 2014 574 2314 799 2078 954 3594 1194 2313 3299 2558 3598
pair=58 seed=990158 candidate_side=0 result=0 plies=27 nodes_red=178332 nodes_blue=8542 seconds_red=0.011535584 seconds_blue=0.000515333 reductions=0 moves= 1652 2069 1951 1768 1581 1705 1892 2364 1958 1459 433 1158 884 1520 311 1215 675 2622 2689 3264 799 1463 1194 1402 3299 1815 3598
pair=57 seed=990157 candidate_side=0 result=0 plies=57 nodes_red=496930 nodes_blue=16199 seconds_red=0.032996707 seconds_blue=0.00102196 reductions=0 moves= 1652 2069 1953 1764 1343 1459 1399 2436 1179 2678 2389 3288 884 2192 1521 1953 1230 1890 553 3046 737 2256 1103 2622 2994 2010 911 1831 432 2190 1285 2136 1530 2730 975 2312 1041 1947 1287 2558 2664 2862 930 1890 630 2312 737 1947 1587 2558 675 2922 950 2312 3051 1947 3116
pair=58 seed=990158 candidate_side=1 result=1 plies=42 nodes_red=13556 nodes_blue=365839 seconds_red=0.000771208 seconds_blue=0.022137877 reductions=0 moves= 1763 1956 1652 2069 1951 1768 1347 1707 1581 2364 433 1645 311 1520 737 2678 5 3046 1892 2012 1287 2262 981 2988 1648 3269 1287 1768 1652 1474 1957 1709 1041 2072 677 1215 611 905 1287 300 672 1
pair=56 seed=990156 candidate_side=1 result=1 plies=60 nodes_red=15593 nodes_blue=391243 seconds_red=0.001088877 seconds_blue=0.03052675 reductions=0 moves= 1652 1825 1953 2073 1347 1526 1235 1587 2140 2500 1703 2415 611 916 1097 1645 670 975 611 921 320 2369 553 1764 1179 2679 799 2969 493 2746 1164 3168 859 2258 1158 2862 1459 1896 1154 3112 849 3167 1215 1515 569 2312 1774 1927 127 2018 2084 925 2683 1529 5 1749 345 548 676 483
pair=49 seed=990149 candidate_side=0 result=0 plies=141 nodes_red=2518494 nodes_blue=62808 seconds_red=0.241454748 seconds_blue=0.004931161 reductions=0 moves= 1652 1892 1774 2378 1521 1836 1703 2120 1474 2688 1589 2974 433 3046 311 2622 920 2415 737 2720 1347 3279 1652 3350 1957 3025 2252 1526 1947 2011 1774 2314 1646 2364 1589 1459 1759 2558 1174 2862 2071 3167 1408 3472 894 1225 1713 1529 975 1765 916 1510 1043 605 977 2500 1890 310 1099 615 1179 916 1815 2441 916 2500 365 2410 310 3177 485 3472 335 2800 127 3166 798 2435 425 2872 350 3167 3055 2191 1099 1868 2347 493 448 2556 1189 2862 1719 2191 2015 1894 2136 2801 2384 2506 1287 2800 665 2446 350 2069 1655 1779 2683 2354 2954 787 2107 2563 3269 2624 2192 2929 1779 2679 853 2354 1953 2973 3040 2322 2436 859 3350 1158 2197 2556 2262 1099 2568 1154 2932 2191 3177 2801 3478
pair=60 seed=990160 candidate_side=0 result=0 plies=49 nodes_red=392008 nodes_blue=18118 seconds_red=0.024175627 seconds_blue=0.001041082 reductions=0 moves= 1763 1825 921 1526 1286 2120 1585 1210 1530 605 1831 311 975 1947 940 1642 1893 2064 2445 672 853 737 1179 1038 2018 2622 2324 2988 2746 3005 2812 1099 799 1337 579 1031 2678 2256 3173 2866 2312 2558 1950 2922 1850 2319 3055 2349 3356
pair=59 seed=990159 candidate_side=0 result=0 plies=45 nodes_red=571464 nodes_blue=14606 seconds_red=0.034005456 seconds_blue=0.000860288 reductions=0 moves= 1763 2078 1709 2436 1774 3046 431 3168 921 2502 737 2740 853 2441 1468 3350 1154 3040 1099 3472 2073 2364 1164 1953 1474 1892 2073 1947 1587 1828 2010 2659 1835 2964 1038 1154 797 3279 1099 2435 1550 2192 3055 2369 3356
pair=57 seed=990157 candidate_side=1 result=1 plies=86 nodes_red=25822 nodes_blue=640027 seconds_red=0.00184012 seconds_blue=0.045358507 reductions=0 moves= 1652 2069 1951 1764 1530 2136 1893 2430 2018 1820 921 1459 2323 2683 1709 1158 1779 2988 1337 1093 2378 3254 2322 792 1033 869 2567 2500 431 3046 559 1763 977 2431 620 2740 1174 2262 2071 2430 1894 1834 127 2071 249 3594 799 3110 1585 3040 1540 2190 2450 1850 1194 1896 589 1409 433 1765 3299 1510 2994 2558 1043 2314 797 2049 3249 2924 1409 2671 1043 625 1764 2802 1397 1535 1469 1865 5 2105 3598 300 1794 1
pair=49 seed=990149 candidate_side=1 result=1 plies=72 nodes_red=36063 nodes_blue=948581 seconds_red=0.002104082 seconds_blue=0.060309917 reductions=0 moves= 1652 1892 433 1836 1774 2378 1484 2984 921 2659 1103 1154 1527 869 1645 1759 1527 1169 1285 2010 1521 1832 1285 2446 1641 2190 1347 2136 1652 2192 1709 1947 311 1825 1585 1645 1240 2740 635 1765 2136 1505 727 2415 977 2262 365 3020 426 3168 127 3269 799 1765 433 2924 1158 2669 367 916 672 971 425 1759 799 1205 486 306 1287 666 1671 361
pair=61 seed=990161 candidate_side=0 result=0 plies=103 nodes_red=663451 nodes_blue=31371 seconds_red=0.046424504 seconds_blue=0.002163332 reductions=0 moves= 1521 2378 1230 2069 1709 2669 1831 1767 1892 1646 1953 2115 2014 911 2089 3288 737 2410 2969 2624 1463 615 493 1585 1765 916 1529 2683 1794 2710 3293 3166 3234 3015 1036 2496 1097 2862 3299 2924 3594 2688 3284 2252 1036 920 975 1947 920 1642 1210 1337 1179 3350 874 3010 2071 2191 432 1038 737 1099 127 2313 2378 2004 2664 1158 1038 677 431 620 1469 2556 1765 2190 1526 2802 675 1836 920 2566 1230 2622 1099 2800 1174 2435 1585 1031 1831 667 787 2130 1530 2190 1890 2556 1850 2192 3055 1947 3356
pair=59 seed=990159 candidate_side=1 result=0 plies=61 nodes_red=30191 nodes_blue=781272 seconds_red=0.001910333 seconds_blue=0.050316999 reductions=0 moves= 921 2078 1163 2369 1709 1956 1530 1890 431 2669 1099 1832 1585 1947 1535 3166 1337 1645 2140 2800 1469 2446 1169 1529 880 2740 1285 2425 1221 1510 493 2868 799 3020 1409 3350 733 2502 1164 2312 1774 2558 127 3035 432 2802 1469 2140 1765 2195 1535 2314 2140 1929 369 2078 2450 1250 3055 2252 3356
pair=63 seed=990163 candidate_side=0 result=0 plies=43 nodes_red=495506 nodes_blue=20379 seconds_red=0.031797875 seconds_blue=0.001163207 reductions=0 moves= 1763 2436 1474 2378 1530 3046 2084 2622 2689 3288 2974 2924 2084 3228 2674 2190 1585 2125 1245 2800 921 2425 1652 2012 611 1528 325 1886 1526 3166 5 2256 350 2872 2094 2933 3293 1709 3051 3171 3231 1759 3116
pair=61 seed=990161 candidate_side=1 result=1 plies=72 nodes_red=16219 nodes_blue=555769 seconds_red=0.001134207 seconds_blue=0.041887541 reductions=0 moves= 1530 2378 1836 2069 2202 1764 2567 2659 1093 1163 874 2974 1235 1408 2136 1707 2192 1646 1953 2089 2014 2415 2089 3288 2969 1581 1794 916 3293 3166 645 971 1343 667 727 2312 3234 2258 3299 2496 797 1925 5 3005 493 311 127 3350 432 3005 798 300 733 2802 1099 1892 1194 2624 3284 1950 792 1810 733 667 787 611 1408 667 1706 422 1036 123
pair=60 seed=990160 candidate_side=1 result=1 plies=122 nodes_red=37928 nodes_blue=1498909 seconds_red=0.002526413 seconds_blue=0.096952956 reductions=0 moves= 1221 2069 1703 1947 1407 1767 1479 1642 1184 1874 2689 1836 2988 2125 2933 3166 589 2010 311 1347 3232 2862 493 2628 737 2929 249 2988 569 1643 1789 2258 920 2932 2988 1407 1103 2435 615 2740 2932 1646 1225 1585 3168 1515 2932 1820 975 2131 675 2433 1031 1215 797 1866 666 1988 1031 3025 1397 1527 1033 511 365 1643 345 2195 797 2145 3168 2496 2932 2730 1033 1397 3168 3350 2932 1820 792 3025 733 1529 798 1749 1103 1874 1407 853 1645 1225 3168 788 2932 544 1286 2314 1581 2049 3167 553 2868 2195 1285 2136 1535 2800 2932 2566 2130 2430 3168 2195 2932 2105 666 306 3167 486 2872 361
pair=62 seed=990162 candidate_side=0 result=0 plies=81 nodes_red=909962 nodes_blue=31822 seconds_red=0.062366877 seconds_blue=0.00210804 reductions=0 moves= 1521 2069 1463 1947 1347 1836 1235 1890 1585 1825 1645 2378 2140 3166 2441 2801 1545 2500 2750 2415 615 1764 553 2622 311 2566 1709 2314 1766 2078 1589 2319 1765 2378 1097 2862 1529 2314 1766 2078 3030 2674 1589 2006 1774 2969 1286 3228 981 3472 1164 1766 1832 3167 1957 2872 1489 3167 884 2801 249 2866 2683 2500 1285 2425 584 2800 1041 2431 5 2190 325 2924 2628 2683 2932 1825 3177 1868 3476
pair=65 seed=990165 candidate_side=0 result=0 plies=31 nodes_red=280703 nodes_blue=14147 seconds_red=0.020023627 seconds_blue=0.001010667 reductions=0 moves= 1530 2436 1774 2258 2073 2313 1343 1958 1409 2130 1831 2720 921 1225 625 2010 1779 3168 1280 1832 1641 1947 1610 2506 3051 2811 1250 1648 3055 2192 3356
pair=64 seed=990164 candidate_side=0 result=0 plies=41 nodes_red=436738 nodes_blue=23637 seconds_red=0.029561543 seconds_blue=0.00142696 reductions=0 moves= 1521 2078 1230 2369 1709 2314 611 2069 1831 1767 1484 2436 2689 3046 2988 2618 1194 1646 1892 2502 1957 1587 874 3594 2094 1652 3293 2120 920 1957 320 2190 1230 2800 1840 2746 2450 2252 3055 1947 3356
pair=63 seed=990163 candidate_side=1 result=1 plies=66 nodes_red=25960 nodes_blue=654277 seconds_red=0.001715665 seconds_blue=0.048447581 reductions=0 moves= 1652 2436 1763 2078 1479 2688 1951 2012 1530 2130 1840 2740 2389 2430 1892 1834 2994 2094 1153 2624 799 2659 853 1158 921 3269 1277 1099 1038 1154 1711 3030 311 1831 1581 3110 1285 1767 1545 3045 1221 1642 797 853 640 2740 5 1890 315 3166 1042 797 1093 3234 1407 3269 1643 2862 365 1815 675 1031 950 666 345 361
pair=62 seed=990162 candidate_side=1 result=1 plies=54 nodes_red=15111 nodes_blue=456277 seconds_red=0.001399463 seconds_blue=0.039733331 reductions=0 moves= 1521 2622 1230 1890 731 1950 1285 1825 1341 1526 1286 2069 1709 2369 1585 2664 1163 1454 1535 849 2140 3166 2445 2805 1665 3045 981 2715 1097 544 1407 1988 1652 2256 1954 249 2089 589 1033 506 797 2949 1043 2866 1407 1574 1646 553 677 911 650 666 345 361
pair=64 seed=990164 candidate_side=1 result=0 plies=39 nodes_red=15071 nodes_blue=593125 seconds_red=0.001007335 seconds_blue=0.03804054 reductions=0 moves= 1521 1836 431 2125 1643 2446 1347 1958 1652 2192 1587 1526 1652 2720 1706 1215 1585 3035 1515 2069 925 1768 1528 2364 1705 2496 1535 2800 975 1459 1099 2688 2140 2624 2450 2654 3055 1869 3356
pair=67 seed=990167 candidate_side=0 result=0 plies=31 nodes_red=313641 nodes_blue=11564 seconds_red=0.018823084 seconds_blue=0.00078246 reductions=0 moves= 1774 1825 1479 1526 1184 1880 921 2110 431 615 977 2014 2683 2054 733 2964 1103 2436 1404 2720 1454 3025 884 3166 2688 2862 2932 910 3177 1215 3476
pair=68 seed=990168 candidate_side=0 result=0 plies=31 nodes_red=303234 nodes_blue=16776 seconds_red=0.020454999 seconds_blue=0.000918833 reductions=0 moves= 1763 2078 1709 2314 1641 1836 1774 1947 2079 1642 2384 2988 2678 1337 731 1036 2313 2125 2011 1530 1494 2446 1894 1834 1245 975 2750 2071 3051 2922 3116
pair=68 seed=990168 candidate_side=1 result=1 plies=18 nodes_red=9104 nodes_blue=133402 seconds_red=0.000532251 seconds_blue=0.008984916 reductions=0 moves= 1763 1836 921 2078 1709 3046 1779 1947 2384 1642 2689 1337 2974 1031 2073 666 2011 361
pair=65 seed=990165 candidate_side=1 result=1 plies=126 nodes_red=36924 nodes_blue=1044605 seconds_red=0.002878333 seconds_blue=0.079774002 reductions=0 moves= 1530 2136 1652 2446 1774 2730 921 2258 2079 2319 1958 2622 431 1820 1343 3168 1409 2683 1779 2924 1610 2810 1705 1225 625 2679 1285 3035 1530 2364 853 1463 1166 2959 1097 3268 1831 1407 1581 1652 330 2868 5 1703 325 1951 1529 2624 1759 2190 1158 2659 1286 3594 981 3269 1287 1767 1581 2136 127 3350 676 3046 431 1158 727 3472 432 1832 975 1649 935 1754 727 1947 2130 1652 432 2800 1831 2430 1892 1832 2324 1958 2654 2014 727 2054 432 2566 676 2202 731 2496 1286 2190 981 869 1285 1766 1041 1097 1526 1834 1589 2070 1765 1832 1535 1956 2130 2800 1831 2430 1892 1832 676 1031 797 667 1042 422 1286 123
pair=66 seed=990166 candidate_side=0 result=0 plies=89 nodes_red=826746 nodes_blue=38185 seconds_red=0.060588374 seconds_blue=0.002673207 reductions=0 moves= 1774 1825 2078 1520 2317 2378 1474 2674 1709 1221 1789 3288 1174 2115 611 3594 1649 2425 2073 1526 1794 1589 2012 1794 1954 1874 2094 2720 3293 3166 594 2872 489 3173 584 2622 1103 2496 737 910 459 2192 2368 1953 3299 2556 975 1286 1347 1581 1652 1225 925 2800 1526 2430 1957 1825 1687 1526 2252 1589 433 1749 667 548 428 611 2649 667 547 2014 1954 2202 431 2556 2094 2922 799 2566 675 2202 1190 2810 950 1276 3055 971 3356
pair=67 seed=990167 candidate_side=1 result=1 plies=54 nodes_red=18999 nodes_blue=445850 seconds_red=0.001349625 seconds_blue=0.032425669 reductions=0 moves= 1774 1825 1479 1526 1184 1880 921 2110 431 2014 1099 2084 1184 2624 869 2436 737 3046 1703 1958 1646 625 675 1527 371 2500 1285 1642 921 2425 1764 1515 1409 2988 1765 925 1463 1515 670 2714 1033 916 794 971 127 670 431 1337 670 1031 889 666 1407 361
pair=69 seed=990169 candidate_side=0 result=0 plies=23 nodes_red=242676 nodes_blue=12797 seconds_red=0.016263874 seconds_blue=0.000776083 reductions=0 moves= 1774 1825 1221 1526 371 2115 675 2378 2073 2988 940 2500 1652 2710 1957 1896 2010 3046 1850 2197 3051 2669 3116
pair=66 seed=990166 candidate_side=1 result=1 plies=28 nodes_red=13786 nodes_blue=245823 seconds_red=0.000826292 seconds_blue=0.016991874 reductions=0 moves= 1774 1825 2078 2256 1479 1520 2323 2683 2389 1215 975 1947 1347 3288 1652 2125 1953 1526 1184 2415 2683 911 1706 667 2011 428 894 483
pair=69 seed=990169 candidate_side=1 result=1 plies=24 nodes_red=13176 nodes_blue=208533 seconds_red=0.000858125 seconds_blue=0.014297877 reductions=0 moves= 1774 1825 1221 1526 2079 2115 2378 2688 2312 2496 1953 2964 977 2192 2018 1463 371 3259 675 1153 2323 788 940 483
pair=70 seed=990170 candidate_side=0 result=0 plies=59 nodes_red=471946 nodes_blue=15545 seconds_red=0.03401471 seconds_blue=0.000975543 reductions=0 moves= 1530 2069 1652 1768 1585 1705 1825 2256 1951 2378 1469 2688 1893 2969 1529 2120 1765 2195 2010 2136 1840 2506 1189 2622 884 2561 2435 2500 579 2435 1535 2800 921 3046 371 2862 675 2195 611 2430 306 2556 1285 1831 1530 2190 2374 1820 920 1890 2070 2800 1240 2746 2450 2312 3055 2922 3356
pair=73 seed=990173 candidate_side=0 result=0 plies=25 nodes_red=267175 nodes_blue=9751 seconds_red=0.019941252 seconds_blue=0.00057779 reductions=0 moves= 921 2436 1163 2678 1774 2014 1709 2073 1530 2746 1235 2800 1779 3166 2389 3288 2994 2622 3293 2872 3232 1947 3171 2415 3116
pair=71 seed=990171 candidate_side=0 result=0 plies=97 nodes_red=885860 nodes_blue=44901 seconds_red=0.057412664 seconds_blue=0.002539461 reductions=0 moves= 1652 2012 1763 1825 1221 2064 433 1526 935 2436 640 2740 311 1588 365 1890 325 1954 1530 2070 737 2678 1347 2425 485 3046 1285 1469 350 2191 3051 2628 675 2256 930 2195 975 1759 799 2136 1831 2862 1648 2800 930 2430 1890 3166 3110 2932 3040 3170 2441 3030 853 1825 1179 1528 2384 2988 2674 2195 2070 2136 1850 2932 1099 2191 3025 1705 1031 1868 1189 3228 667 489 2949 2556 1407 3167 1674 2934 594 2868 431 2322 249 2932 3288 3171 594 3113 3293 2191 2933 2556 3238
pair=70 seed=990170 candidate_side=1 result=1 plies=60 nodes_red=18360 nodes_blue=390047 seconds_red=0.001420207 seconds_blue=0.030655753 reductions=0 moves= 1530 2069 1652 1768 1957 1706 1221 1887 1343 2364 1835 2678 2140 2500 1409 1649 1163 2954 553 2715 371 935 675 2010 925 3046 431 2136 737 859 620 2622 315 3228 1526 1158 1225 3350 920 3035 5 2801 315 3166 910 1831 615 2312 1407 1939 1652 1148 788 1093 486 787 1535 426 1951 361
pair=72 seed=990172 candidate_side=0 result=0 plies=65 nodes_red=846977 nodes_blue=26223 seconds_red=0.058709292 seconds_blue=0.001868585 reductions=0 moves= 1652 2252 1707 2436 1652 2192 1521 1836 1163 2078 311 3168 733 2502 977 2746 859 1892 1225 2374 1588 2130 1527 1957 925 1832 620 2679 1540 2069 1709 1947 1767 2010 1649 2252 2441 1940 5 1840 340 2801 1779 2624 2384 2314 2674 2979 2079 2558 2384 2862 1468 3472 2664 2192 1734 3166 3290 3350 1494 3005 3293 306 3238
pair=73 seed=990173 candidate_side=1 result=1 plies=52 nodes_red=14286 nodes_blue=412032 seconds_red=0.001012378 seconds_blue=0.030251374 reductions=0 moves= 921 2678 1163 3046 431 3288 737 2622 853 2436 1530 2190 615 1825 1774 1526 2069 2136 1285 1581 1652 2369 1409 2314 1347 2558 1103 2312 1646 1947 1540 2740 1225 1648 1407 1707 1463 1646 1526 2069 940 2500 799 1275 310 910 1169 605 1789 306 1041 361
pair=75 seed=990175 candidate_side=0 result=0 plies=15 nodes_red=160656 nodes_blue=5564 seconds_red=0.009430627 seconds_blue=0.000317877 reductions=0 moves= 1221 1825 925 1890 630 1947 1836 1646 2202 2258 2566 2110 2811 2415 3116
pair=72 seed=990172 candidate_side=1 result=1 plies=28 nodes_red=11508 nodes_blue=167321 seconds_red=0.000788458 seconds_blue=0.011594209 reductions=0 moves= 1521 1956 1652 2252 1163 2078 1230 2130 930 2190 1585 1836 1530 2430 635 2369 330 2735 1831 1764 1709 1454 1784 853 2689 788 1287 483
pair=74 seed=990174 candidate_side=0 result=0 plies=41 nodes_red=390389 nodes_blue=16809 seconds_red=0.026454459 seconds_blue=0.001028999 reductions=0 moves= 1774 1825 1221 2436 925 2190 2073 2364 1530 2136 2018 1890 611 1463 2323 2710 853 1398 1184 2988 574 3166 2072 1097 1957 2862 310 3232 640 3167 249 2558 2262 2192 2567 1947 2872 1646 3171 1588 3116
pair=71 seed=990171 candidate_side=1 result=1 plies=68 nodes_red=18740 nodes_blue=631780 seconds_red=0.001303918 seconds_blue=0.042343292 reductions=0 moves= 1652 2012 311 2069 433 1825 1221 1768 1463 1706 737 1587 1287 1954 921 2069 615 1767 1174 2374 1099 2078 1184 2624 879 2319 367 1642 432 2654 727 2136 799 853 1174 1347 2071 1652 1409 2988 1789 1951 1043 797 1408 2446 1705 2725 433 1515 485 1890 315 1805 788 315 485 1036 310 3025 615 975 1277 905 1043 306 677 361
pair=75 seed=990175 candidate_side=1 result=1 plies=30 nodes_red=19490 nodes_blue=372200 seconds_red=0.001184958 seconds_blue=0.025450583 reductions=0 moves= 1774 1825 1221 1526 935 1587 640 3046 2436 2258 1703 1642 330 1337 853 1036 797 971 553 2314 1469 2069 1164 1764 2191 1449 1892 548 1407 483
pair=74 seed=990174 candidate_side=1 result=1 plies=42 nodes_red=18258 nodes_blue=395032 seconds_red=0.001254377 seconds_blue=0.031073918 reductions=0 moves= 1774 1825 1221 1956 925 1892 1535 1947 2073 1642 2018 1343 2323 1399 553 1163 1709 1409 1287 1767 2140 3106 2441 2710 1490 2801 325 2500 1581 1643 1529 3350 1779 2191 1099 1399 799 1865 2384 300 1189 1
pair=76 seed=990176 candidate_side=0 result=0 plies=61 nodes_red=518373 nodes_blue=21466 seconds_red=0.038266791 seconds_blue=0.001661043 reductions=0 moves= 1652 2678 1951 2312 1896 1947 1581 1648 2197 1709 2262 1765 2567 1520 311 2436 1463 3168 1166 1825 874 1526 1286 2018 1581 2502 2070 2354 433 2959 1097 1215 675 3264 1835 2746 611 1158 930 1459 1834 3594 2059 859 1347 3254 365 3472 2145 869 1409 3167 330 1103 1834 2872 2094 2192 3293 1398 3238
pair=77 seed=990177 candidate_side=0 result=0 plies=79 nodes_red=470001 nodes_blue=44022 seconds_red=0.039053205 seconds_blue=0.002831919 reductions=0 moves= 1774 1947 2073 1646 2011 1585 1890 1521 1835 2436 2145 2500 2740 3046 1163 2678 1709 2314 1774 2258 2070 2314 1850 2064 3055 1277 731 1033 1250 2378 977 3168 925 2973 1529 1469 1409 1990 1794 3594 1343 2314 869 2190 3040 1840 432 2425 1041 2618 677 2862 1764 1510 371 2064 1042 1454 1347 650 1097 3055 1038 2313 1642 797 493 874 799 1033 727 2078 1194 788 428 1985 3293 309 3238
pair=78 seed=990178 candidate_side=0 result=0 plies=57 nodes_red=440360 nodes_blue=15103 seconds_red=0.035918874 seconds_blue=0.001182168 reductions=0 moves= 1652 2069 1709 2436 1530 2746 1951 2018 1779 3288 2369 2502 1894 2319 2079 2678 2384 2313 1774 2010 2070 2130 2683 3020 921 1225 625 2258 2624 3594 1163 2924 1489 3168 2994 3112 431 2192 493 2556 868 2862 737 1953 799 3167 1174 2192 2073 1956 2010 2872 1850 2192 3051 1947 3116
pair=77 seed=990177 candidate_side=1 result=1 plies=30 nodes_red=11769 nodes_blue=200111 seconds_red=0.000773666 seconds_blue=0.014752834 reductions=0 moves= 1774 1947 2073 1646 2011 1836 1892 2258 1706 2125 1221 3168 1163 2446 925 2500 1950 2802 1840 2314 1545 2064 2750 1454 3055 853 650 788 433 483
pair=78 seed=990178 candidate_side=1 result=1 plies=28 nodes_red=13712 nodes_blue=237506 seconds_red=0.00084379 seconds_blue=0.015937166 reductions=0 moves= 1652 2069 1709 2136 1953 2192 1779 2678 1530 2988 1831 1953 1585 3279 1540 2496 2446 2720 920 2364 2807 1459 1097 1153 893 788 1245 483
pair=79 seed=990179 candidate_side=0 result=0 plies=105 nodes_red=634569 nodes_blue=29099 seconds_red=0.046812622 seconds_blue=0.002022632 reductions=0 moves= 1652 1825 1953 2078 2014 1526 2079 2120 2384 2624 1763 2973 921 1210 977 1588 431 1707 1033 1642 737 1347 1042 1649 1407 2436 1163 1764 799 3288 1153 3046 797 1459 853 1158 574 2725 2073 1527 1347 1890 1645 2502 1530 615 2012 910 1957 615 127 910 1850 650 489 3234 574 3274 429 3174 574 3274 249 1099 667 1149 429 2313 1408 1985 1685 2558 2262 3472 1287 3173 1043 2872 1652 3167 1954 3234 797 3274 1409 2314 2567 2069 2862 2192 2558 1947 1043 2802 1404 1643 1494 2934 2324 2568 2694 1398 3293 1093 3238
pair=80 seed=990180 candidate_side=0 result=0 plies=31 nodes_red=339903 nodes_blue=19690 seconds_red=0.022764291 seconds_blue=0.001270333 reductions=0 moves= 1530 2436 1831 2191 1235 1950 921 1810 2136 611 433 2502 1285 3166 1530 2069 1709 672 1779 727 2384 428 2688 2812 1489 3259 2934 489 3299 1158 3598
pair=79 seed=990179 candidate_side=1 result=1 plies=24 nodes_red=10022 nodes_blue=223759 seconds_red=0.000553792 seconds_blue=0.013875334 reductions=0 moves= 1652 2078 1763 2364 1153 1825 921 1526 1951 2120 1893 2430 864 2988 2012 1832 584 3284 611 2649 677 544 1287 243
pair=82 seed=990182 candidate_side=0 result=0 plies=35 nodes_red=410493 nodes_blue=18840 seconds_red=0.023060122 seconds_blue=0.001064417 reductions=0 moves= 1521 2436 1774 2678 1163 3046 2073 2369 1652 2192 1230 1768 1484 2984 884 2324 1099 3259 733 1149 789 1896 1820 1950 489 1820 594 1215 3293 910 3232 1706 3171 2115 3116
pair=76 seed=990176 candidate_side=1 result=1 plies=128 nodes_red=28269 nodes_blue=1348578 seconds_red=0.00195825 seconds_blue=0.092079456 reductions=0 moves= 1652 2069 1951 2378 1890 1764 1163 2496 1833 2190 2012 1832 1535 1947 1581 1642 879 1347 311 2436 433 1648 737 1705 367 2735 432 2679 127 2959 426 1158 367 3254 422 3168 127 3594 605 3259 306 2862 422 1158 367 1520 1408 2125 1703 3234 1287 1521 1652 1230 1957 1832 945 3259 1408 3472 1734 2934 2746 1163 2807 3167 426 1276 367 981 426 3259 127 2868 365 1950 315 1164 916 1832 426 1957 367 2252 426 1947 367 1459 975 1645 422 2624 916 2664 487 1527 428 1468 727 1184 426 1642 127 879 432 2313 367 2678 975 2190 930 2354 422 879 667 1275 431 1689 789 1093 667 2349 731 788 428 548 675 483
pair=81 seed=990181 candidate_side=0 result=0 plies=79 nodes_red=776854 nodes_blue=25544 seconds_red=0.053458206 seconds_blue=0.00154129 reductions=0 moves= 1774 1947 1587 2012 2072 2364 853 1459 559 2678 1530 2262 1189 2436 2988 3166 2927 2628 1831 2140 1343 3112 311 3051 921 3350 249 3167 589 3112 737 3051 1235 3167 1957 3112 1642 2750 2969 3051 432 2445 654 2800 3293 2746 1794 2435 975 2125 925 2319 1099 2378 1706 2500 5 2441 340 2933 2441 3168 1285 3110 1550 2872 1189 2314 1894 2558 2262 3171 2567 2802 2872 2192 3171 1947 3116
pair=82 seed=990182 candidate_side=1 result=1 plies=44 nodes_red=21393 nodes_blue=433032 seconds_red=0.001175502 seconds_blue=0.028131665 reductions=0 moves= 1521 1836 1774 2125 2073 1526 1652 1588 1957 2420 1163 1215 1474 911 433 2715 2071 2378 799 2314 615 3030 1169 676 553 3168 731 977 1768 2071 1099 2678 1158 2624 884 2324 487 2949 789 3249 1407 544 432 243
pair=80 seed=990180 candidate_side=1 result=0 plies=111 nodes_red=28076 nodes_blue=951286 seconds_red=0.001815663 seconds_blue=0.059184954 reductions=0 moves= 1530 2436 1831 2191 1235 1950 921 1810 2136 611 433 667 1280 428 1245 489 2730 554 1833 859 2201 2078 2502 1164 2568 1463 1341 1397 731 1038 977 3166 1643 2800 2929 2430 1592 1832 249 1953 564 2014 1287 3288 1041 2256 677 2622 1459 2866 1158 2069 1652 1759 1709 1158 1953 2683 1779 1099 2394 1194 1287 2624 1648 2674 1041 3594 797 2073 1033 3269 797 2011 1707 1767 1033 3234 1277 3279 1038 2374 1097 2800 798 2410 1033 611 1097 3106 1041 1890 797 2049 1287 1825 1652 1521 1953 553 2014 2319 2079 2924 2384 787 2688 1276 2933 2191 3238
pair=83 seed=990183 candidate_side=0 result=0 plies=63 nodes_red=439807 nodes_blue=20151 seconds_red=0.02826525 seconds_blue=0.001343206 reductions=0 moves= 433 2069 1709 2378 1643 2669 1347 1764 1652 1825 1585 2959 1097 2496 1953 2192 1535 1953 1221 1154 2136 3046 940 2800 975 3166 2197 2622 611 3228 935 2556 2125 2862 367 2012 1287 1957 1520 2312 1642 2800 1221 879 676 2420 731 1929 675 548 920 2349 1245 544 428 2258 2746 2312 2812 243 3173 1947 3238
pair=81 seed=990181 candidate_side=1 result=1 plies=62 nodes_red=29144 nodes_blue=552060 seconds_red=0.001743333 seconds_blue=0.036239374 reductions=0 moves= 1774 1947 1587 2012 2072 2364 1957 1459 1530 1153 1835 2436 2262 2654 584 2735 2688 3166 2567 2125 1225 2800 2866 2415 1652 910 2923 605 249 2988 589 787 1951 432 981 330 2810 3110 1285 1831 1550 737 1347 3350 5 1890 2969 1805 1103 325 1674 1528 3293 2933 1774 3006 2049 367 594 422 3293 123
pair=83 seed=990183 candidate_side=1 result=1 plies=72 nodes_red=17641 nodes_blue=538163 seconds_red=0.001383625 seconds_blue=0.038347625 reductions=0 moves= 433 2069 1463 2378 1409 2669 1163 2969 921 1768 889 2628 371 1707 1337 1646 615 1836 127 1589 1530 1890 1225 1825 1280 1765 1221 3046 920 1529 1235 2862 675 1951 431 1759 935 1158 2125 1099 1529 1169 675 1789 930 2954 1831 2252 731 1951 975 2420 920 2500 1235 2435 1287 2130 1648 869 1041 1768 677 2312 1404 1925 5 1805 1494 306 1043 361
pair=84 seed=990184 candidate_side=0 result=0 plies=53 nodes_red=702149 nodes_blue=27300 seconds_red=0.051739459 seconds_blue=0.001853499 reductions=0 moves= 1641 1947 431 1646 1530 1890 1774 1820 1463 2374 1153 1588 879 2678 977 1215 1347 2979 615 2436 335 1707 2145 2359 2746 1158 2801 3166 2502 1989 249 3288 559 1642 2563 2862 365 2252 330 1947 727 3232 447 3167 1194 3113 3293 2872 3232 2312 3171 1947 3116
pair=86 seed=990186 candidate_side=0 result=0 plies=87 nodes_red=534503 nodes_blue=34155 seconds_red=0.040401122 seconds_blue=0.002468585 reductions=0 moves= 1530 2078 1835 2369 1240 2740 940 2500 1703 1764 1404 2664 1652 3010 1953 1463 2014 2988 311 605 2084 1398 853 2622 798 306 1163 3106 1341 1893 737 2256 569 2014 1767 2072 1642 1947 1407 3284 493 3594 1343 3254 1409 849 1749 2313 1587 2558 574 2000 675 1251 971 2862 666 2557 2072 2262 930 2563 1957 2922 249 2800 1831 2430 594 3106 3288 1831 1645 1890 1286 1825 1613 2800 3232 3472 2932 2408 788 2557 3177 1505 3476
pair=85 seed=990185 candidate_side=0 result=1 plies=90 nodes_red=942275 nodes_blue=35201 seconds_red=0.06660292 seconds_blue=0.002693036 reductions=0 moves= 1103 2436 433 2678 1774 2014 1641 3046 1409 2073 1774 1825 2073 1520 2012 1215 971 2262 1479 3168 1585 2924 1515 2679 1954 2868 935 1893 2145 2984 2079 3112 1174 3167 2740 3230 2441 3040 2384 2441 630 2011 1343 2624 1831 2500 2089 2425 1407 1530 1286 2872 884 1831 579 1894 1709 2079 2683 2389 737 2984 1643 3170 1754 3030 1588 2192 879 1947 1711 1641 1896 1840 249 2683 574 2410 2070 2624 1810 2679 650 2349 3053 2933 1409 544 1774 243
pair=87 seed=990187 candidate_side=0 result=0 plies=41 nodes_red=265141 nodes_blue=12470 seconds_red=0.02085308 seconds_blue=0.00096225 reductions=0 moves= 553 1825 921 1520 611 2069 1103 1768 1408 2364 1163 1225 874 1526 2073 1587 1407 1865 665 2136 249 2678 589 3046 1705 1950 2010 2195 1836 2502 1535 3168 2200 2256 2445 3112 2150 2192 3055 1947 3356
pair=86 seed=990186 candidate_side=1 result=1 plies=46 nodes_red=17498 nodes_blue=296373 seconds_red=0.001155169 seconds_blue=0.02168083 reductions=0 moves= 1530 2078 1835 2369 1240 2506 930 1764 1831 2740 1652 1459 1890 2014 853 2073 799 2314 1840 2800 1163 2078 1409 3010 1953 2688 2014 605 371 3110 553 3025 1347 2252 2072 1526 1956 1587 1703 2969 737 3249 1041 544 797 243
pair=84 seed=990184 candidate_side=1 result=1 plies=44 nodes_red=17504 nodes_blue=411416 seconds_red=0.001277833 seconds_blue=0.031863418 reductions=0 moves= 1530 1890 921 1947 431 2078 1163 1646 1774 1588 493 2006 1225 1834 737 2073 1526 1706 675 2010 911 1836 859 2124 975 2359 920 1158 675 1585 311 1520 916 2654 5 2959 620 2190 300 1805 794 306 1407 361
pair=87 seed=990187 candidate_side=1 result=1 plies=48 nodes_red=10680 nodes_blue=282821 seconds_red=0.000913624 seconds_blue=0.023088332 reductions=0 moves= 1641 1825 553 1526 1163 2069 1469 2378 799 1588 1184 1705 889 3168 2974 1520 2073 1215 2012 1896 611 916 1397 975 493 3046 1103 2502 1951 930 675 1815 731 930 675 1815 1031 930 797 1831 1347 1894 1646 2049 1407 544 676 243
pair=88 seed=990188 candidate_side=0 result=0 plies=63 nodes_red=512791 nodes_blue=24713 seconds_red=0.034697961 seconds_blue=0.001511124 reductions=0 moves= 1163 2436 921 2078 311 3046 733 3168 977 2502 615 2369 1409 2674 1463 2924 1764 3288 1709 2679 1774 2009 1469 1954 1774 2252 1649 1947 1407 1893 2079 3594 1763 2979 799 1832 1588 3269 1169 2190 874 1825 2073 1520 916 1215 2012 916 1950 975 1836 2125 1711 1527 493 905 799 1642 1194 300 3293 1 3238
pair=88 seed=990188 candidate_side=1 result=1 plies=28 nodes_red=12246 nodes_blue=316789 seconds_red=0.000885792 seconds_blue=0.024648917 reductions=0 moves= 1530 2069 1831 1768 1892 2252 1463 1947 1179 1642 2384 2988 1235 2435 493 2115 799 2924 1169 2669 611 3254 677 853 1042 788 1593 483
pair=90 seed=990190 candidate_side=0 result=0 plies=85 nodes_red=819186 nodes_blue=14808 seconds_red=0.055698919 seconds_blue=0.001139544 reductions=0 moves= 981 2436 311 2678 1763 2064 1153 1947 1287 1825 864 2014 1581 1520 916 3288 1652 2192 635 2746 975 2496 930 2862 1831 2069 1892 2374 1957 2979 1469 2073 1779 2191 799 2314 2374 2018 2094 1894 3274 2556 2262 2197 2557 2802 2094 2556 2262 2624 3284 2197 1172 2256 2694 2323 1958 2624 2324 2192 3293 1958 1709 2313 1794 2018 2145 3594 2746 2313 5 2018 345 2312 1097 1956 493 2191 1287 1896 1652 2201 2801 2923 2563
pair=89 seed=990189 candidate_side=0 result=0 plies=127 nodes_red=1077555 nodes_blue=43973 seconds_red=0.075028496 seconds_blue=0.003325047 reductions=0 moves= 1521 1947 1707 1892 1643 1947 1768 1648 1474 2378 2073 2659 1093 1836 1235 2974 2140 2073 911 3046 645 1154 2750 1707 1337 2502 1585 2868 1515 1642 3055 2800 3350 2446 935 2252 975 1947 930 2014 3055 2059 2150 1164 1832 1646 676 1347 1954 1649 2070 1588 371 1459 1832 1707 675 1768 925 1642 1530 1707 1954 1652 2059 1950 1158 859 1402 1163 431 1810 670 2192 971 1402 1042 2800 3046 1925 3350 2410 3010 300 650 2556 485 2622 1103 2192 737 1947 1407 2556 1643 2202 3055 2313 300 2558 1287 2922 1671 3228 5 2556 3093 2190 3350 1833 3030 2312 1832 2018 350 2922 1956 2313 3055 2558 2802 2014 2568 2054 2933 2313 3238
pair=85 seed=990185 candidate_side=1 result=1 plies=268 nodes_red=57864 nodes_blue=1750277 seconds_red=0.003344792 seconds_blue=0.100021293 reductions=0 moves= 1103 2436 433 3046 921 3168 371 2502 737 2740 1774 2378 1158 2441 859 3112 615 2679 1469 2014 127 1953 432 1892 554 2984 249 2191 1164 1836 859 2140 554 2190 727 2496 432 2801 910 3166 727 2445 432 2735 849 2800 615 2506 544 2201 727 2136 249 2445 554 2750 422 2800 849 2435 127 3040 426 2445 554 2500 910 2746 367 2801 422 2445 615 2750 672 3052 911 2866 127 3167 426 2500 367 2689 849 2441 544 2924 249 2868 422 2500 554 2445 727 2801 426 2740 127 2446 432 2500 367 2445 422 2750 127 3052 849 3167 544 2800 249 2441 422 2140 554 2506 727 2445 426 2750 127 3051 432 3112 849 2801 544 2866 249 3170 727 3040 554 2445 975 3232 432 2735 367 3167 422 2500 127 2445 849 2750 422 3052 127 3171 426 2140 554 2441 910 3112 367 3170 422 3040 127 2445 849 2500 426 2750 367 3053 422 2445 554 2750 615 3035 727 2801 916 2500 849 2866 432 2801 544 2445 127 2746 975 2500 422 2801 127 2446 910 2140 422 2445 127 2800 426 1825 367 1520 675 2425 920 1526 611 1947 1707 2710 249 2506 554 2252 426 1585 367 615 422 916 849 1526 554 2561 727 2500 849 2410 670 971 554 2802 1408 1585 1643 1528 849 2069 432 1947 127 1642 554 2014 1287 1767 1409 1643 1768 1893 1469 2069 1164 1768 859 2312 1474 2378 1169 2674 1768 2049 1042 544 737 243
pair=90 seed=990190 candidate_side=1 result=0 plies=83 nodes_red=25576 nodes_blue=375254 seconds_red=0.001641375 seconds_blue=0.022531122 reductions=0 moves= 981 2436 311 3288 1163 2678 493 2502 737 2746 5 2984 859 3594 916 2929 615 3228 310 3293 1154 2140 859 2195 792 1836 1153 2441 1099 2140 1158 2430 605 2195 300 2496 5 2140 1099 1835 310 2445 1154 2140 1535 2435 1235 2200 935 2436 2120 2994 1285 2800 1521 1890 615 2746 859 2435 1158 3289 910 2140 615 2441 1459 1820 1280 1947 1347 2252 1610 1947 1230 1641 3051 2811 1850 1275 3051 2069 3116
pair=92 seed=990192 candidate_side=0 result=0 plies=35 nodes_red=465154 nodes_blue=16041 seconds_red=0.02904721 seconds_blue=0.001005708 reductions=0 moves= 1774 1825 1652 1520 371 1221 1343 2436 1953 2678 2011 3046 1892 2802 935 2735 1950 1280 675 1230 930 2314 1709 2378 1835 3168 2150 2500 3046 2410 2812 2969 3173 2192 3238
pair=93 seed=990193 candidate_side=0 result=0 plies=43 nodes_red=478935 nodes_blue=20560 seconds_red=0.029295585 seconds_blue=0.001227083 reductions=0 moves= 1530 1890 1230 2069 935 2436 2145 1764 2746 1463 2801 1408 1163 2258 1641 2314 853 2059 1399 1707 799 1642 1179 3168 2384 1337 2689 2618 650 1033 1103 2862 3046 3112 350 787 727 1947 3052 2192 3173 1642 3238
pair=92 seed=990192 candidate_side=1 result=1 plies=14 nodes_red=6778 nodes_blue=129502 seconds_red=0.00035425 seconds_blue=0.007702791 reductions=0 moves= 1774 1825 1652 1520 2073 2364 1184 2954 553 849 1957 548 2011 483
pair=89 seed=990189 candidate_side=1 result=1 plies=110 nodes_red=22572 nodes_blue=699589 seconds_red=0.001653913 seconds_blue=0.047109623 reductions=0 moves= 1763 2378 1474 2674 1521 2059 1093 1169 1230 1768 1831 1947 911 1642 1893 1706 635 1589 2136 1774 975 2446 2202 2868 799 2059 853 1174 945 2073 2557 2317 737 2954 432 3045 1287 3350 1648 869 1711 2496 127 2725 1041 3030 737 2618 432 1831 367 1754 426 1528 367 2922 422 3228 487 1890 428 1835 1280 1707 1041 1645 737 1520 127 2125 432 1528 1287 1221 1648 2192 487 1947 428 2556 727 1649 422 1768 127 2014 426 2059 487 1158 432 2801 368 2502 727 1276 432 1707 1041 977 727 1032 426 1649 677 727 1038 428 1287 483
pair=91 seed=990191 candidate_side=0 result=0 plies=117 nodes_red=1302732 nodes_blue=66731 seconds_red=0.083079672 seconds_blue=0.004190709 reductions=0 moves= 1774 2374 921 2078 1463 1836 1535 2420 611 2669 1397 1768 1103 1707 1407 2959 1649 2314 1767 2018 433 1163 869 2073 1754 1225 799 3274 553 3046 249 2622 127 2730 1169 3168 864 3472 559 1526 798 1587 675 1402 1163 1820 1402 1890 1347 1951 1645 2012 1530 2073 1794 2800 431 3166 920 2435 1489 1947 1043 1645 1831 1530 1225 1831 1529 2110 1097 615 733 2012 1784 916 676 2190 975 1828 2669 2800 1768 2415 371 2256 1705 1890 1527 2866 799 910 1169 1831 1280 615 1250 950 1641 2313 2984 1958 1764 2008 1285 1712 1550 2932 3288 1925 665 2324 2932 2664 3177 1449 3476
pair=93 seed=990193 candidate_side=1 result=1 plies=78 nodes_red=38020 nodes_blue=625470 seconds_red=0.002266209 seconds_blue=0.042857869 reductions=0 moves= 1530 1890 1230 2256 935 2195 433 2069 1463 1768 311 2110 1404 1709 1463 1767 1404 1649 1463 1766 1404 1589 1463 2436 1169 2678 737 625 879 1529 5 1779 345 2359 2746 2502 1407 1158 1652 1099 1953 1174 981 2073 1343 3168 127 2964 432 2014 799 3112 733 2313 1158 1454 1408 2618 1103 2069 1725 2923 2800 3166 2430 1986 2735 368 788 1765 493 1505 787 307 2150 428 1833 483
pair=95 seed=990195 candidate_side=0 result=0 plies=47 nodes_red=568477 nodes_blue=13765 seconds_red=0.041007791 seconds_blue=0.000989623 reductions=0 moves= 1774 1947 1707 2678 2073 1893 1652 1836 1521 2120 1950 2195 1835 2436 2145 3046 1463 2988 1174 2500 2740 2862 2073 3350 879 3040 928 3167 553 3284 611 3472 514 3594 2012 2679 1957 3274 1731 2072 1589 1957 1794 2811 3299 2192 3598
pair=94 seed=990194 candidate_side=0 result=1 plies=68 nodes_red=805265 nodes_blue=28385 seconds_red=0.047251667 seconds_blue=0.001677797 reductions=0 moves= 737 2069 1530 1768 1043 1707 1407 2364 1643 1474 1409 2078 1836 2688 1789 3046 2994 1890 1341 1820 1280 2622 1235 2435 3299 2800 1194 2415 615 1930 431 2720 670 1221 3293 2866 611 2010 1585 1834 1528 2071 894 2252 1097 1890 1705 1831 1527 2500 675 2420 311 1230 127 1835 1645 2145 1530 2800 1831 2415 433 905 367 306 1892 361
pair=91 seed=990191 candidate_side=1 result=1 plies=44 nodes_red=13209 nodes_blue=482071 seconds_red=0.000814748 seconds_blue=0.030391252 reductions=0 moves= 1774 2374 921 2078 1463 2669 1530 1890 1585 1825 431 1768 1184 2324 879 2679 574 2374 737 1707 1093 1520 675 2049 799 559 920 1149 625 1642 1527 2436 1652 2192 1285 1950 371 553 1527 787 1642 422 1041 121
pair=97 seed=990197 candidate_side=0 result=1 plies=30 nodes_red=223113 nodes_blue=9067 seconds_red=0.015154294 seconds_blue=0.000611751 reductions=0 moves= 1530 1947 1831 1648 1763 1706 1474 2007 1890 1642 1835 1589 2079 1779 2140 2359 859 2678 584 3288 2689 2929 2446 2949 2811 3051 1240 544 935 243
pair=96 seed=990196 candidate_side=0 result=0 plies=73 nodes_red=477404 nodes_blue=16895 seconds_red=0.034089046 seconds_blue=0.001238043 reductions=0 moves= 1652 1825 1957 2069 2256 1764 2191 2018 1163 1526 864 1588 579 2688 2369 2969 1894 2624 2084 2929 2689 3288 2969 2436 1768 3046 921 2502 1705 2190 1529 1836 1794 2120 3299 2720 611 1215 977 910 493 2192 1099 2924 1179 2679 3594 2349 3249 3168 594 1953 429 3112 574 2556 3299 2862 2073 3167 369 2192 574 1957 2070 2556 1810 2862 650 2192 3051 1947 3116
pair=95 seed=990195 candidate_side=1 result=1 plies=24 nodes_red=17943 nodes_blue=418185 seconds_red=0.001512332 seconds_blue=0.032475583 reductions=0 moves= 1774 1947 1587 2018 1463 1836 1521 2125 2079 2679 1179 2988 1652 1528 1240 1709 2445 1754 2750 849 3055 544 1957 243
pair=97 seed=990197 candidate_side=1 result=1 plies=32 nodes_red=11760 nodes_blue=266020 seconds_red=0.000861419 seconds_blue=0.016681459 reductions=0 moves= 1530 1947 1831 1648 1893 1709 2010 2436 1463 1759 859 2192 1832 2120 574 2678 2079 2252 981 1215 1275 2988 945 3045 431 3279 645 2349 1407 544 127 243
pair=94 seed=990194 candidate_side=1 result=1 plies=60 nodes_red=18492 nodes_blue=554867 seconds_red=0.001166707 seconds_blue=0.037540086 reductions=0 moves= 1530 2069 1836 1768 1235 2364 2192 1707 1163 2435 737 2115 371 921 975 2746 945 1892 1407 1463 635 2654 1033 869 799 1766 1189 2256 2125 1402 2994 2500 3299 2425 340 2200 3594 3045 3293 2436 1097 2868 433 2618 127 2933 426 2720 675 1947 371 1643 920 1585 792 1505 676 306 731 361
pair=99 seed=990199 candidate_side=0 result=0 plies=25 nodes_red=194226 nodes_blue=12176 seconds_red=0.010867582 seconds_blue=0.000649915 reductions=0 moves= 1641 2078 1703 1956 493 3046 431 3288 1774 1825 1589 2622 1285 2374 1535 2420 920 2725 1225 2006 1550 2072 3051 2674 3116
pair=98 seed=990198 candidate_side=0 result=0 plies=67 nodes_red=522389 nodes_blue=14843 seconds_red=0.035292709 seconds_blue=0.001082961 reductions=0 moves= 1530 2136 1831 2446 1892 2720 921 1230 1957 1815 971 910 2258 625 325 2011 2314 2192 2072 1896 1958 2988 2323 2678 2622 2192 1643 1947 1287 2369 2561 3264 1153 1469 869 2312 594 1947 1707 2862 3299 2924 737 2660 2496 2558 1641 1234 799 2046 1347 2322 675 2568 2202 2923 2563 2802 2628 3106 1670 3350 950 2556 3051 2191 3116
pair=99 seed=990199 candidate_side=1 result=1 plies=32 nodes_red=11905 nodes_blue=288057 seconds_red=0.000681668 seconds_blue=0.017933084 reductions=0 moves= 1774 2374 1709 2069 1463 1759 1649 2678 1587 1956 1789 3289 1652 2312 1521 1154 431 853 737 788 127 1989 428 553 1230 2949 367 547 930 422 1831 121
pair=98 seed=990198 candidate_side=1 result=1 plies=52 nodes_red=20759 nodes_blue=461698 seconds_red=0.001113086 seconds_blue=0.027328919 reductions=0 moves= 1530 2069 1709 2014 1831 2069 1652 1764 1163 2136 553 2446 1957 2720 921 1230 2258 3288 2324 2924 311 1831 635 1890 737 1825 2145 1526 975 1585 916 2678 859 2622 5 1505 665 1469 975 1767 1404 2314 1463 2070 1404 1815 1343 911 1479 666 2389 361
pair=96 seed=990196 candidate_side=1 result=1 plies=84 nodes_red=31440 nodes_blue=1234492 seconds_red=0.001977082 seconds_blue=0.081105875 reductions=0 moves= 1652 1825 553 2256 1951 2018 1592 2072 1763 1951 1221 1894 1709 2069 431 1764 737 1527 935 2195 631 2436 487 2130 432 1831 369 2715 546 916 369 1642 546 3046 849 3168 1154 2502 727 1459 432 1893 367 2312 428 3110 487 1154 426 2378 367 2014 426 2059 1409 1158 1784 2984 367 1099 426 1343 368 2664 486 3269 367 3010 554 630 429 1925 559 328 727 1805 799 307 1033 428 788 1688 1164 483
wins=187 losses=12 draws=1 win_rate=0.935 cap_rate=0.005 plies=12502 reductions=0
```

</details>

<details>
<summary>原裁判独立重放</summary>

```text
audit games=200 plies=12502 wins=187 losses=12 draws=1 flag=195 immobile=4 differences=0
```

</details>
