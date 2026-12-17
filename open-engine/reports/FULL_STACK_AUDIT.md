# 明棋全栈只读审计

现场快照 2026-12-05T11:05:12.717791+08:00。仓库根目录 `/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open`。文中的相对路径从此目录起算；清单使用绝对路径。

## 1　现场进程、磁盘、文件与冻结哈希

现场 ps aux 全部输出见同文件附录 A；以下为总控和当时等待队列的定点读数。

```text
  PID  PPID  PGID STAT  %CPU  ELAPSED COMMAND
13708     1 13708 Ss     0.0    07:48 /opt/homebrew/Cellar/python@3.14/3.14.2/Frameworks/Python.framework/Versions/3.14/Resources/Python.app/Contents/MacOS/Python -Bu /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen24_25_pooled.py
44375     1 44375 Ss     0.0 12:33:48 /opt/homebrew/Cellar/python@3.14/3.14.2/Frameworks/Python.framework/Versions/3.14/Resources/Python.app/Contents/MacOS/Python -Bu /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen22_25_overnight.py

Filesystem   1024-blocks      Used Available Capacity iused    ifree %iused  Mounted on
/dev/disk3s5   239362496 207649832   4311936    98% 2034671 43119360    5%   /System/Volumes/Data

free_bytes=4415422464
```

随后按用户指令撤下等待进程 13708；未进入合池训练。
| 冻结头 | 配置行 | 实读 SHA-256 | 匹配 |
|---|---|---|---|
| src/search.hpp | gen7/run_overnight.py:62 | 7e3b4f9f34c7f44c737db6740cc4ec6a353339613ff9ae661d31fc50f1442645 | True |
| upgrade/search.hpp | gen7/run_overnight.py:63 | e397d2f0358d437b476311ddd1cc6056f4b34911b821014de4901d8bc9045af5 | True |
| upgrade/player.hpp | gen7/run_overnight.py:64 | 68a65c4e37d9001ed24c878cb899f7acf3c2ec378b14554fb9cdc8b6f5a7f818 | True |
| src/position.hpp | gen7/run_overnight.py:65 | 0c85b263755952960676f7dbdbda5ffb908b22cae0a6d8c8a864958275e85434 | True |
| rules/board.hpp | gen7/run_overnight.py:66 | 9ae8158eb44b65c9fb94a9268d165522093741b89c46413b68246e44bb07eaaf | True |

.rows 58 个，逐文件字节数、mtime 和 birthtime 见附录 B。项目目录逐项枚举并与全卷 Spotlight 返回的现存路径取并集；Spotlight 退出码 0。索引以外、项目以外未逐目录遍历。
最近 7 天从 2026-11-28T11:05:12.717791+08:00 起，六个指定目录下源码、脚本、可执行文件与编译产物 674 项见附录 C；另列数据二进制。时间取文件系统创建时间或修改时间，无法从 mtime 还原每一次历史改写或已删除文件。

## 2　网页入口与编译产物

以下哈希为现场文件原始字节的 SHA-256。收官时的现役另列在第 5 层。
| 路径 | 字节 | mtime | SHA-256 |
|---|---|---|---|
| build/golden-h8-sampler | 135720 | 2026-12-04T17:35:23.333956+08:00 | 3291944e2936ab25def9fad1bd3107e1ca4b88191533f98969f5385c7c3dfe4e |
| build/gen11b1-check | 73280 | 2026-12-02T13:02:14.462983+08:00 | a6b15466b6b9a75852b8ed8085cff73fac363f422ed0c5f91dcd08527e9a5f5c |
| build/gen11b1.dylib | 95440 | 2026-12-02T13:02:16.010125+08:00 | 1a626c84d62d34e6b78a5a3fe30c823ba340aaa1cc08174daec58b0004a79089 |
| build/gen11b1-web | 120136 | 2026-12-02T13:02:20.934212+08:00 | e0c09bbe8d496f127623ede9afeaf09ace2af93b7b041a872d26cf69a2309f8f |
| build/gv2-gen21-50-arena | 80096 | 2026-12-04T20:19:59.473701+08:00 | 191c431226ad190fbf5d0533f3703d1786da6292d92085701371e7bc342bda95 |
| build/clean-formal-arena | 130848 | 2026-11-29T13:48:04.240855+08:00 | d87897163a7952afc60ea81b5a1f2245bd6fa73426610bf39b69ab7ae9e60c81 |
| gen7/results/candidate.nnue | 107660 | 2026-12-05T08:18:38.907714+08:00 | e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91 |
| gen7/results/locked.json | 2528 | 2026-11-29T02:15:20.954143+08:00 | 62f87aeb3dc9729d6b04c1760ce0a7dec822f3c1ccf92613f28244131f041e36 |
| gen7/results/red.json | 489 | 2026-11-29T02:17:32.852611+08:00 | c32ca691d4be667f8f283b691282f0e733e908b3bc8e536c2cb0be8129da0423 |
| build/gen11b1.json | 522 | 2026-12-02T13:02:12.110600+08:00 | c0b621a1e0feb62538dd693ef198625894fc9f9411d7c2a54c4ffe910670b614 |
| build/gen11b1-gen7-initiative-network.hpp | 5455 | 2026-12-02T13:02:12.110522+08:00 | 47b4293bb8b12454cc8b3266ba2af1ec2d218fdb651a247982f1ce7e00e722f6 |
| build/target-openings.txt | 6600 | 2026-11-29T13:13:04.490092+08:00 | 284e1a7e50a92279b3a3e884b9e26dab186a69b9a876b1b403240014cdf95478 |

### gen7/results/deployment.json · 现场原文


```json
{
  "generation": 7,
  "architecture": "initiative-p8",
  "kernel": "smp17",
  "weights": "e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91",
  "locked_sha256": "62f87aeb3dc9729d6b04c1760ce0a7dec822f3c1ccf92613f28244131f041e36",
  "red_sha256": "c32ca691d4be667f8f283b691282f0e733e908b3bc8e536c2cb0be8129da0423"
}
```


### gen7/results/admission.json · 现场原文


```json
{
  "passed": true,
  "kernel": "s17",
  "test_improvement": -0.0008477663044454267,
  "sha256": "e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91",
  "promoted_from": "student.nnue",
  "baseline_sha256": "93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f",
  "formal_50ms_score": 0.5419921875,
  "formal_50ms_elo_vs_prev": 29.248056163037184,
  "formal_200ms_elo_vs_prev": 29.931575403173355,
  "architecture": "initiative-p8",
  "formal_50ms_games": 512,
  "formal_200ms_games": 128,
  "formal_200ms_score": 0.54296875
}
```

web/server.py:31–41 默认 deployment.json，JUNQI_GEN7_PREVIEW=1 改读 ready-to-test.json，校验 candidate、locked、red 哈希及 admission。54–62 latest 优先有效 Gen 7；170–197 选 initiative-p8 → build/gen11b1-web，子进程参数为权重、红蓝阵、smp17。当前对局子进程的实际启动情况见 ps 快照；未创建网页对局取样。
web/index.html:9 控件 500 / 1500 / 3000 ms；web/server.py:207–210 只接受这三档。web/engine.cpp 的 go/analyze 传 {MaxDepth,0,t}。每步节点上限字段 0，深度上限 32；upgrade/player.hpp:15–45 四线程共享一张 TT 和墙钟截止时间，三辅助线程加调用线程。upgrade/shared_table.hpp:9–17 每项 16 B，65,536 项，有效载荷 1,048,576 B。
web/server.py:110–130 读取 gen7/results/locked.json；champ 直接取 champ；mix 按大于 0 的 Fraction(p) 抽签，随后 1/2 镜像。red.json 参与发行哈希校验。
| 阵型 ID | layout | p | champ |
|---|---|---|---|
| 2ba4255d18 | DDLBLGDHLEE.F.CEF.HGJ.A.ACICIK | 0 | False |
| 9d7fe75d75 | DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF | 1 | True |
| 4bb4c458c8 | ADLBLCCHLIA.D.HCF.GEE.J.KEGIDF | 0 | False |
| 9978cb2951 | DLCBLELFHGK.C.DEA.HJE.C.AGIDFI | 0 | False |
| 56fbccadec | FBDLLILDFDA.G.CEH.AEE.C.JCKIGH | 0 | False |
| 059044c029 | DBLCFILHLAG.C.HGC.DFD.A.IEEKJE | 0 | False |
| 707ea55b29 | DBLDELLDHIC.H.CAI.FEF.E.ACGKJG | 0 | False |
| 4f5466098f | LBFDLGECJLI.H.GAH.CEF.A.DDCKIE | 0 | False |
| 1ac0623f48 | GELBLCLAHFG.D.DCJ.DIE.A.IHKFEC | 0 | False |
| 0b7033649d | CELBLDDLDHK.G.CAC.IIE.A.HJFGEF | 0 | False |
| f2532d3b1a | DLLBLIDACEC.F.CAH.JHE.K.EDGGFI | 0 | False |
| edf33f8765 | DDDBLEECLLC.J.IEF.CGA.K.AGFHHI | 0 | False |
构建记录口径：下列命令来自仓库构建调用，Mach-O 文件类型、哈希、VFS 和编译产物各自独立记录。产物内没有可用的完整历史编译 argv 凭证；源码配方匹配不能独立证明当时的每一个开关。
| 二进制 | 源文件 | 构建选项／证据 |
|---|---|---|
| build/golden-h8-sampler | gen7/gen21_sample.cpp | clang++ -O3 -std=c++20 -mcpu=native -flto -DNDEBUG -ivfsoverlay /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1.json -DJUNQI_INITIATIVE，gen7/golden_build.py:7–27，先输出 .building 再 rename |
| build/gen11b1-check | gen7/check.cpp | clang++ -O3 -std=c++20 -mcpu=native -flto -DNDEBUG -ivfsoverlay /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1.json -DJUNQI_INITIATIVE，gen7/gen11_b1_build.py:235–250 |
| build/gen11b1.dylib | upgrade/sprt_engine.cpp | clang++ -O3 -std=c++20 -mcpu=native -flto -DNDEBUG -ivfsoverlay /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1.json -DSPRT_GEN7 -fvisibility=hidden -fvisibility-inlines-hidden -dynamiclib，gen7/gen11_b1_build.py:239–250 |
| build/gen11b1-web | web/engine.cpp | clang++ -O3 -std=c++20 -mcpu=native -flto -DNDEBUG -ivfsoverlay /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1.json -DJUNQI_GEN7 -DJUNQI_GEN7_NETWORK -DJUNQI_INITIATIVE，gen7/gen11_b1_build.py:247–250 |
| build/gv2-gen21-50-arena | build/gv2-gen21-50-arena.cpp | clang++ -O3 -std=c++20 -mcpu=native -flto -DNDEBUG -ldl SRC -o OUT；gen7/run_overnight.py:342–352；Gen 22–25 两时制均选同文件，run_gen22_25_overnight.py:28,242–244 |
| build/clean-formal-arena | build/clean-formal-arena.cpp | 旧通用赛场。原始单次构建 argv 未见签收记录；作为上述 gv2 源模板，开局文件名不同。 |

```text
build/golden-h8-sampler:  Mach-O 64-bit executable arm64
build/gen11b1-check:      Mach-O 64-bit executable arm64
build/gen11b1.dylib:      Mach-O 64-bit dynamically linked shared library arm64
build/gen11b1-web:        Mach-O 64-bit executable arm64
build/gv2-gen21-50-arena: Mach-O 64-bit executable arm64
build/clean-formal-arena: Mach-O 64-bit executable arm64
```

| Mach-O | cputype | filetype | header flags | LC_UUID | platform | minOS | SDK | 工具 ID / version |
|---|---|---|---|---|---|---|---|---|
| golden-h8-sampler | 0x100000c | 2 | 0x210085 | 25989a3c-7c9a-305f-9bba-4d955a36be32 | 1 | 15.0.0 | 15.5.0 | [(3, '1167.5.0')] |
| gen11b1-check | 0x100000c | 2 | 0x210085 | 4c267578-77fa-3900-afc8-483d2383b294 | 1 | 15.0.0 | 15.5.0 | [(3, '1167.5.0')] |
| gen11b1.dylib | 0x100000c | 6 | 0x110085 | 96a030bf-d7f6-3990-a39c-c7144391dbdb | 1 | 15.0.0 | 15.5.0 | [(3, '1167.5.0')] |
| gen11b1-web | 0x100000c | 2 | 0x210085 | ca44db3b-59e1-3429-955d-c1f9770c1308 | 1 | 15.0.0 | 15.5.0 | [(3, '1167.5.0')] |
| gv2-gen21-50-arena | 0x100000c | 2 | 0x210085 | 13a93730-6839-35ba-83a4-705a2ddcf0d8 | 1 | 15.0.0 | 15.5.0 | [(3, '1167.5.0')] |
| clean-formal-arena | 0x100000c | 2 | 0x218085 | 9c93479d-233e-327b-84b1-1db207de3c96 | 1 | 15.0.0 | 15.5.0 | [(3, '1167.5.0')] |

```json
{"version": 0, "use-external-names": false, "roots": [{"type": "file", "name": "/Users/yourname/Documents/ChatGPT/\u519b\u68cb/work/junqi-open/nnue/network.hpp", "external-contents": "/Users/yourname/Documents/ChatGPT/\u519b\u68cb/work/junqi-open/build/gen11b1-nnue-network.hpp"}, {"type": "file", "name": "/Users/yourname/Documents/ChatGPT/\u519b\u68cb/work/junqi-open/gen7/initiative/network.hpp", "external-contents": "/Users/yourname/Documents/ChatGPT/\u519b\u68cb/work/junqi-open/build/gen11b1-gen7-initiative-network.hpp"}]}
```

build/gen11b1-nnue-network.hpp:4,10,65–67,83–86 含 arm_neon.h、64×8、vaddw_s8、vdotq_s32；构建选项写 -mcpu=native。build/gen11b1-gen7-initiative-network.hpp:101–105 对 s17 使用模板 LateReduction=1 和运行参数 SafeContacts=16，smp17 使用相同标志的 multiPlayer。upgrade/search.hpp:10 的 Aspiration=64 未开启；行 401–405 的 ±65 愿望窗分支不会由此配置触发。
build/target-openings.txt 共有 200 行，“- -”占 100 行；强阵行按重复项加权，唯一红蓝布局对 18。正式赛与采样读取同一基础文件。
| target-openings 实际行值 | 出现次数 |
|---|---|
| - - | 100 |
| DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF | 9 |
| DDLBLGDHLEE.F.CEF.HGJ.A.ACICIK DDLBLGDHLEE.F.CEF.HGJ.A.ACICIK | 9 |
| DBLCFILHLAG.C.HGC.DFD.A.IEEKJE DBLCFILHLAG.C.HGC.DFD.A.IEEKJE | 8 |
| DBLDELLDHIC.H.CAI.FEF.E.ACGKJG DBLDELLDHIC.H.CAI.FEF.E.ACGKJG | 8 |
| DLCBLELFHGK.C.DEA.HJE.C.AGIDFI DLCBLELFHGK.C.DEA.HJE.C.AGIDFI | 8 |
| LBFDLGECJLI.H.GAH.CEF.A.DDCKIE LBFDLGECJLI.H.GAH.CEF.A.DDCKIE | 8 |
| DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF LBFDLGECJLI.H.GAH.CEF.A.DDCKIE | 6 |
| DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF DLCBLELFHGK.C.DEA.HJE.C.AGIDFI | 5 |
| DDLBLGDHLEE.F.CEF.HGJ.A.ACICIK DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF | 5 |
| DLCBLELFHGK.C.DEA.HJE.C.AGIDFI DBLCFILHLAG.C.HGC.DFD.A.IEEKJE | 5 |
| DLCBLELFHGK.C.DEA.HJE.C.AGIDFI LBFDLGECJLI.H.GAH.CEF.A.DDCKIE | 5 |
| DBLCFILHLAG.C.HGC.DFD.A.IEEKJE LBFDLGECJLI.H.GAH.CEF.A.DDCKIE | 4 |
| DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF DDLBLGDHLEE.F.CEF.HGJ.A.ACICIK | 4 |
| LBFDLGECJLI.H.GAH.CEF.A.DDCKIE DBLCFILHLAG.C.HGC.DFD.A.IEEKJE | 4 |
| DBLCFILHLAG.C.HGC.DFD.A.IEEKJE DLCBLELFHGK.C.DEA.HJE.C.AGIDFI | 3 |
| DLCBLELFHGK.C.DEA.HJE.C.AGIDFI DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF | 3 |
| LBFDLGECJLI.H.GAH.CEF.A.DDCKIE DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF | 3 |
| LBFDLGECJLI.H.GAH.CEF.A.DDCKIE DLCBLELFHGK.C.DEA.HJE.C.AGIDFI | 3 |
两份 arena 源文件仅替换开局路径后字节相同：True。
web/index.html:6–9 首项为 Gen 7、人方红、自摆阵、AI 混合池、500 ms。active_formations/pick 解析后实际唯一正权重布局为 DDLBLEEFLJC.G.IIC.HEA.A.CHDKGF；镜像独立抽取。

## 3　采样和过滤

gen7/golden_sample.py:65 取 build/golden-h8-sampler；gen7/gen21_sample.cpp:44–78 每线程两套独立 s17；推进 MaxDepth=32、4,000 节点、0 毫秒；通过过滤才对根打一次 24,000 节点、0 毫秒。四个配额共用该标签调用。节点数是上限，终局或提前结束的迭代可少于上限。
| 净配额 | 全代目标 | 每次掷签 % | 同档最小间距/手 | 单盘本档最多 |
|---|---|---|---|---|
| ≥37 | 1,491,000 | 52（5 手内有吃子或 contact），否则 27 | 2 | 12 |
| 23–36 | 1,349,000 | 52／27 | 2 | 12 |
| 17–22 | 355,000 | 40 | 4 | 6 |
| 12–16 | 与 ≤11 合计 355,000 | 80 | 2 | 12 |
| ≤11 | 共享余量 | 100 | 1 | 14 |
gen7/gen21_sample.cpp:49–52 未填满前三档时 strong=(id%16<8)，填满后三档判断 lateOnly 使后续全部走强阵。50% 是前段按盘 ID 的分配，写入样本的实际占比见第 7 层。gen7/sample_layout.hpp:6–41 跳过“- -”，其余每行按行等概率选择；每方做 2+rng()%4 次合法交换，可重复交换同一棋子。采样未另掷左右镜像币；军旗只可换到合法旗位（rules/board.hpp:53 起）。左右对称归并见 gen7/sample_group.hpp。
gen7/gen21_sample.cpp:57–76 各细档 last 初始 -100；hit 初始 -10；ply≥4、双方旗无直接攻击、局面尚未接受；label.depth 非零、首选目的格无子、abs(score)<27952（Mate=30000）。100% 只作用于概率条件。93–106 按 ≤11、12–16、17–22、中、开次序提交完整对局。99 行胜方与行棋方一致写 2，负写 0，和写 1；训练除以 2。1023 手仍可走且未胜是和。搜索分为当前行棋方视角，有符号 int16 小端；nnue/sample.hpp:12–27 保存 ply 和 game ID。
gen7/gen21_sample.cpp:44 位于逐盘循环 45 之前，mover/labeler 的私有 TT、history 和 killer 跨步、同工作线程跨局保留；Visits 在 55 行每局重建。upgrade/search.hpp:383–399 只重置本次统计、停止标志、根搜索状态并递增 generation。采样阶段的 8 个线程至多持有 16 张私有 TT；s17 每张 65,536 项，qtt 0。
gen7/gen10_prepare.cpp:51–82,103–116 用 64 位局面 key 加独立开局排除集合；gen8/prepare.cpp:16–29 取四种对称棋盘+行棋方的最小散列，不含 cp/WDL/手数。采样单盘 seen 使用原始 p.key，只在成功收样后插入。prepare 先 keys.erase 再验开局组；同 key 首条若被排除，后续重复条也不会补回。样本与开局组是两套排重。
gen7/golden_sample.py:96–121 每片 max_games=1,000,000，墙钟取 min(slot+2250, start+9000) 留 1 秒余量，计入前片整理开销；按剩余片数向上分配，原始目标额外 max(240,q//60)。gen7/gen21_sample.cpp:62,108–129 超时放弃未完盘，已完盘刷盘并重命名；每 500 盘刷盘检空间，diskStop 返回 75；常规超时可不足额退出 0。golden_sample.py:124–158 为 ≤11 留位，限制 12–16，最终要求有样本且不超配额。

### 分片实收：采样器回执、整理后配额与用时

| 采样器 JSON | seed | 完赛局数 | seconds | raw 五档 | 落盘四档 | prepare.kept（限额前） | disk_stop | referee_errors |
|---|---|---|---|---|---|---|---|---|
| gen7/results/golden-v2/gen21/sample-00.sampler.json | 4120000000 | 88690 | 2248.008 | [378962, 342870, 90229, 42925, 1702] | [372750, 337250, 88750, 44609] | 856670 | False | 0 |
| gen7/results/golden-v2/gen21/sample-01.sampler.json | 4122000000 | 102313 | 2248.009 | [378962, 342870, 90229, 53044, 2235] | [372750, 337250, 88750, 55248] | 867286 | False | 0 |
| gen7/results/golden-v2/gen21/sample-02.sampler.json | 4124000000 | 83466 | 2248.009 | [378962, 342870, 90229, 39116, 1664] | [372750, 337250, 88750, 40733] | 852794 | False | 0 |
| gen7/results/golden-v2/gen21/sample-03.sampler.json | 4126000000 | 51610 | 2230.01 | [378962, 342870, 62225, 23508, 1030] | [372750, 337250, 62225, 24515] | 808572 | False | 0 |
| gen7/results/overnight-gen22-25/gen22/sample-00.sampler.json | 510000000 | 81561 | 2248.015 | [378962, 342870, 90229, 41075, 1597] | [372750, 337250, 88750, 42617] | 854678 | False | 0 |
| gen7/results/overnight-gen22-25/gen22/sample-01.sampler.json | 512000000 | 79474 | 2248.016 | [378962, 342870, 90229, 40364, 1535] | [372750, 337250, 88750, 41856] | 853917 | False | 0 |
| gen7/results/overnight-gen22-25/gen22/sample-02.sampler.json | 514000000 | 77736 | 2248.01 | [378962, 342870, 90229, 37785, 1671] | [372750, 337250, 88750, 39386] | 851447 | False | 0 |
| gen7/results/overnight-gen22-25/gen22/sample-03.sampler.json | 516000000 | 73035 | 2222.009 | [378962, 342870, 90229, 35620, 1443] | [372750, 337250, 88750, 36972] | 849005 | False | 0 |
| gen7/results/overnight-gen22-25/gen23/sample-00.sampler.json | 530000000 | 74212 | 2248.013 | [378962, 342870, 90229, 35986, 1270] | [372750, 337250, 88750, 37169] | 849207 | False | 0 |
| gen7/results/overnight-gen22-25/gen23/sample-01.sampler.json | 532000000 | 73977 | 2248.018 | [378962, 342870, 90229, 34777, 1078] | [372750, 337250, 88750, 35797] | 847858 | False | 0 |
| gen7/results/overnight-gen22-25/gen23/sample-02.sampler.json | 534000000 | 74248 | 2248.011 | [378962, 342870, 90229, 36368, 1359] | [372750, 337250, 88750, 37653] | 849714 | False | 0 |
| gen7/results/overnight-gen22-25/gen23/sample-03.sampler.json | 536000000 | 70588 | 2216.012 | [378962, 342870, 89536, 32645, 1170] | [372750, 337250, 88750, 33723] | 845091 | False | 0 |
| gen7/results/overnight-gen22-25/gen24/sample-00.sampler.json | 550000000 | 69083 | 2248.014 | [378962, 342870, 90229, 34120, 1227] | [372750, 337250, 88750, 35267] | 847328 | False | 0 |
| gen7/results/overnight-gen22-25/gen24/sample-01.sampler.json | 552000000 | 70125 | 2248.011 | [378962, 342870, 90229, 34295, 1441] | [372750, 337250, 88750, 35679] | 847740 | False | 0 |
| gen7/results/overnight-gen22-25/gen24/sample-02.sampler.json | 554000000 | 69852 | 2248.01 | [378962, 342870, 90229, 35614, 1306] | [372750, 337250, 88750, 36837] | 848898 | False | 0 |
| gen7/results/overnight-gen22-25/gen24/sample-03.sampler.json | 556000000 | 68025 | 2213.018 | [378962, 342870, 90229, 33987, 1074] | [372750, 337250, 88750, 34983] | 847044 | False | 0 |
| gen7/results/overnight-gen22-25/gen25/sample-00.sampler.json | 570000000 | 68059 | 2248.01 | [378962, 342870, 90229, 33776, 1336] | [372750, 337250, 88750, 35011] | 847072 | False | 0 |
| gen7/results/overnight-gen22-25/gen25/sample-01.sampler.json | 572000000 | 68782 | 2248.017 | [378962, 342870, 90229, 34386, 1356] | [372750, 337250, 88750, 35639] | 847700 | False | 0 |
| gen7/results/overnight-gen22-25/gen25/sample-02.sampler.json | 574000000 | 75958 | 2248.011 | [378962, 342870, 90229, 40012, 1623] | [372750, 337250, 88750, 41494] | 853555 | False | 0 |
| gen7/results/overnight-gen22-25/gen25/sample-03.sampler.json | 576000000 | 77927 | 2207.01 | [378962, 342870, 90229, 41369, 1609] | [372750, 337250, 88750, 42895] | 854956 | False | 0 |

## 4　训练输入、优化器、量化和逐代回执

gen7/gen13_train_b1.py:172–180,198–210,451–459：p_search=1/(1+exp(-cp/400))，p_wdl=row[39]/2；训练目标 0.85*p_search+0.15*p_wdl，单个 BCEWithLogits。验证 z=pred_cp/400，分别算 Search/WDL BCE；无额外 label smoothing，decouple_wdl_temp=false。训练 forward 已输出 logit（114–143），无二次除 400。
gen7/gen13_train_b1.py:368–418,440–481：torch.manual_seed；每轮 randperm(n_train) 取 epoch_rows 后按 2048 拆；AdamW，weight_decay=0.0005，foreach=False，grad_clip_norm=1.0；trunk peak=8e-5、phase peak=1.2e-4，两组同乘预热余弦因子。预热 200 更新，start_frac=0.20，首次更新为 0.204 倍。min_lr=4e-6 针对第一组；第二组末端约 6e-6。trunk 锚 [rows,bias,linear]，coef=0.0005；[hidden,hb,head,tempo8,value,initiative,tb] 与 [scale] 的锚系数 0。EMA 每 16 次 lerp_(p,0.05)，验证与发布用 EMA 导出；每轮 train_bce 是各 batch 的 BCE 均值，未按最后小 batch 长度再加权。

### /opt/homebrew/lib/python3.14/site-packages/torch/optim/adamw.py · L20–L36


```text
  20  class AdamW(Adam):
  21      def __init__(
  22          self,
  23          params: ParamsT,
  24          lr: float | Tensor = 1e-3,
  25          betas: tuple[float | Tensor, float | Tensor] = (0.9, 0.999),
  26          eps: float = 1e-8,
  27          weight_decay: float = 1e-2,
  28          amsgrad: bool = False,
  29          *,
  30          maximize: bool = False,
  31          foreach: bool | None = None,
  32          capturable: bool = False,
  33          differentiable: bool = False,
  34          fused: bool | None = None,
  35      ) -> None:
  36          super().__init__(
```

gen7/gen13_train_b1.py:26–30,53–70,80–82,114–156：QAT 使用截断后 torch.round 的直通估计；rows/hidden 对称 ±127，其余训练张量对称 ±32767（含落盘 int32 的 hb/tempo8）。最终导出 np.rint 后按目标 dtype 的完整范围剪裁。context 直接透传。
| 张量 | 量化尺度 | 存储 | QAT 整数域 | 导出整数域 |
|---|---|---|---|---|
| rows | 128 | int8 | [-127,127] | [-128,127] |
| bias | 128 | int16 | [-32767,32767] | [-32768,32767] |
| hidden | 64 | int8 | [-127,127] | [-128,127] |
| hb | 8192 | int32 | [-32767,32767] | [-2147483648,2147483647] |
| head | 400 | int16 | [-32767,32767] | [-32768,32767] |
| tempo8 | 51200 | int32 | [-32767,32767] | [-2147483648,2147483647] |
| linear | 3200 | int16 | [-32767,32767] | [-32768,32767] |
| value | 3200 | int16 | [-32767,32767] | [-32768,32767] |
| initiative | 3200 | int16 | [-32767,32767] | [-32768,32767] |
| scale | 1024 | int16 | [-32767,32767] | [-32768,32767] |
| tb | 3200 | int16 | [-32767,32767] | [-32768,32767] |
gen7/gen13_train_b1.py:253–298 报告 test64 按开局组重采 40×250，rng=1081372、0.025/0.975 分位；离线 composite_gain=0.75*Search+0.25*WDL。实际训练损失 0.85/0.15，末轮选轮；三者分别记录。gen7/gen16_wall_sample.py:15–16,73–80,126 给 hold64 使用 Gen 15、full/end 都是 64000 节点；test64 是这次留出的一部分，现存 27,392 行，文件名不表示有 64,000 行。

### gen7/golden_v2.py · L91–L117


```text
  91  def train(d,tr,va,init,teacher,width,epochs):
  92      d.mkdir(exist_ok=True)
  93      model,fit,test=[d/n for n in ('student.nnue','fit.json','test.json')]
  94      name=d.name
  95      mode='last_epoch' if epochs==3 else 'tail_wdl'
  96      seed=2100321 if name=='gen21' else 2000321
  97      if not all(f.exists() for f in (model,fit,test)):
  98          args=['--arch',arch(width),'--base-arch',arch(dimensions(teacher)),
  99                '--init',init,'--base',teacher,'--train',tr,'--val',va,'--holdout',D/'test64.rows',
 100                '--holdout-tsv',D/'hold64.tsv','--tag',f'golden-{name}','--out',model,'--fit-json',fit,'--test-json',test,
 101                '--seed',str(seed),'--wdl-weight','0.15','--epochs',str(epochs),'--min-epochs',str(epochs),
 102                '--min-lr','0.000004','--selection-mode',mode]
 103          if epochs==3:args+=['--epoch-one-out',d/'epoch1.nnue']
 104          with (d/'train.log').open('w') as log, subprocess.Popen([sys.executable,'-Bu',ROOT/'gen7/gen13_train_b1.py',*args],
 105                      cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True) as proc:
 106              for line in proc.stdout:
 107                  log.write(line); log.flush()
 108                  if line.startswith(f'golden-{name} '+ '{'):
 109                      rec=ast.literal_eval(line.split(' ',1)[1].partition('} best ')[0]+'}')
 110                      note(f"{name} Ep {rec['epoch']}/{epochs}，验证 Search/WDL {rec['val_search']:.6f}/{rec['val_wdl']:.6f}。")
 111              if proc.wait():raise RuntimeError(f'training failed, see {log.name}')
 112      f,t=rel.read(fit),rel.read(test)
 113      assert len(f['epochs'])==epochs and abs(f['epochs'][-1]['lr_end']-4e-6)<1.e-9
 114      assert f['validation']==va.stat().st_size//48 and f['train']==tr.stat().st_size//48
 115      assert f['best_epoch']==(epochs if epochs==3 else min(f['epochs'][epochs//2:],key=lambda r:r['val_wdl'])['epoch'])
 116      st.parity(t,model)
 117      e=exams(model,width);rel.dump(d/'exams.json',e)
```


### Gen 21 · gen7/results/golden-v2/gen21/fit.json · gen7/results/golden-v2/gen21/student.nnue

训练 3168380，验证 165200，每轮 1548 批（末批 124），4644 次更新；预热占首轮 12.9198966%，占整程 4.3066322%；seed=2100321。
权重 SHA-256 e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16；反量化张量 Frobenius 范数（rows /128，hidden /64，head /400，value /3200）及 scale {"rows_L2": 15.309613886174596, "hidden_L2": 3.5075601941556185, "head_L2": 5.771776156435729, "value_L2": 3.3351651916312557, "scale[1..3]": [1.1376953125, 1.0556640625, 1.0361328125]}

```text
   1  {
   2    "tag": "golden-gen21",
   3    "arch": "crelu",
   4    "base_arch": "crelu",
   5    "scratch": false,
   6    "width": 64,
   7    "phases": 8,
   8    "weight_bytes": 107660,
   9    "initial": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/teacher.nnue",
  10    "initial_sha256": "b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db",
  11    "baseline": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/teacher.nnue",
  12    "wdl_weight": 0.15,
  13    "decouple_wdl_temp": false,
  14    "best_temp_wdl": 1.0,
  15    "target_blend": "0.85*search+0.15*wdl",
  16    "selection_mode": "last_epoch",
  17    "selection_rule": "final epoch",
  18    "val_path": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/split-val.rows",
  19    "max_epochs": 3,
  20    "min_epochs": 3,
  21    "patience": 3,
  22    "peak_lrs": [
  23      8e-05,
  24      0.00012
  25    ],
  26    "min_lr": 4e-06,
  27    "anchor_coef": 0.0005,
  28    "head_anchor_coef": 0.0,
  29    "scale_anchor_coef": 0.0,
  30    "train": 3168380,
  31    "epoch_rows": 3168380,
  32    "optimizer_updates": 4644,
  33    "validation": 165200,
  34    "validation_base": [
  35      0.4950188389240965,
  36      0.49577042677014627
  37    ],
  38    "best_epoch": 3,
  39    "epochs": [
  40      {
  41        "epoch": 1,
  42        "lr_end": 6.403486788478558e-05,
  43        "temp_wdl": 1.0,
  44        "train_bce": 0.4951067950181875,
  45        "val_search": 0.4952252061027617,
  46        "val_wdl": 0.49311599826231844,
  47        "val_wdl_cal": 0.49311599826231844,
  48        "gain_search": -0.00020636717866523435,
  49        "gain_wdl": 0.002654428507827822,
  50        "validation_penalty": 3.183589332617171e-05,
  51        "merit": 0.00047699584963185795
  52      },
  53      {
  54        "epoch": 2,
  55        "lr_end": 2.459535167653693e-05,
  56        "temp_wdl": 1.0,
  57        "train_bce": 0.49464572486720343,
  58        "val_search": 0.49535389407457464,
  59        "val_wdl": 0.49280035350505175,
  60        "val_wdl_cal": 0.49280035350505175,
  61        "gain_search": -0.0003350551504781585,
  62        "gain_wdl": 0.0029700732650945194,
  63        "validation_penalty": 0.0006752757523907924,
  64        "merit": -0.0001840487989757814
  65      },
  66      {
  67        "epoch": 3,
  68        "lr_end": 4.000009495224287e-06,
  69        "temp_wdl": 1.0,
  70        "train_bce": 0.4944327620534318,
  71        "val_search": 0.49534349544982714,
  72        "val_wdl": 0.49261542160536304,
  73        "val_wdl_cal": 0.49261542160536304,
  74        "gain_search": -0.00032465652573065995,
  75        "gain_wdl": 0.003155005164783231,
  76        "validation_penalty": 0.0006232826286532997,
  77        "merit": -7.802373175548692e-05
  78      }
  79    ],
  80    "seconds": 47.4663556659998
  81  }
```

test.json 选中权重 SHA 与落盘一致=True，整数回执 {"positions": 80000, "max_abs_error": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633], "cpp_log": {"positions": 80000, "games": 238, "incremental_differences": 0, "referee_differences": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633]}}。
exams.json {"test64": {"n": 27392, "bce": [0.4907424852362908, 0.491756363623556]}, "test-end16": {"n": 4789, "bce": [0.49437927136354404, 0.5309508956927058], "le11": {"n": 1589, "bce": [0.6455391293835275, 0.6472488836482686]}, "12-16": {"n": 3200, "bce": [0.41931895436549577, 0.4732016760485228]}}}。

### Gen 22 · gen7/results/overnight-gen22-25/gen22/fit.json · gen7/results/overnight-gen22-25/gen22/student.nnue

训练 3185827，验证 170004，每轮 1556 批（末批 1187），4668 次更新；预热占首轮 12.8534704%，占整程 4.2844901%；seed=2200321。
权重 SHA-256 767fcbeec7303953fabbdbbc350e7727853ea1fb73fda53f863fe1fb995f7eed；反量化张量 Frobenius 范数（rows /128，hidden /64，head /400，value /3200）及 scale {"rows_L2": 15.418209734150395, "hidden_L2": 3.5793529552315735, "head_L2": 5.902332166186516, "value_L2": 3.3553269796884178, "scale[1..3]": [1.1484375, 1.0693359375, 1.048828125]}

```text
   1  {
   2    "tag": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/overnight-gen22",
   3    "arch": "crelu",
   4    "base_arch": "crelu",
   5    "scratch": false,
   6    "width": 64,
   7    "phases": 8,
   8    "weight_bytes": 107660,
   9    "initial": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/teacher.nnue",
  10    "initial_sha256": "e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16",
  11    "baseline": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/teacher.nnue",
  12    "wdl_weight": 0.15,
  13    "decouple_wdl_temp": false,
  14    "best_temp_wdl": 1.0,
  15    "target_blend": "0.85*search+0.15*wdl",
  16    "selection_mode": "last_epoch",
  17    "selection_rule": "final epoch",
  18    "val_path": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/split-val.rows",
  19    "max_epochs": 3,
  20    "min_epochs": 3,
  21    "patience": 3,
  22    "peak_lrs": [
  23      8e-05,
  24      0.00012
  25    ],
  26    "min_lr": 4e-06,
  27    "anchor_coef": 0.0005,
  28    "head_anchor_coef": 0.0,
  29    "scale_anchor_coef": 0.0,
  30    "train": 3185827,
  31    "epoch_rows": 3185827,
  32    "optimizer_updates": 4668,
  33    "validation": 170004,
  34    "validation_base": [
  35      0.49489445680544397,
  36      0.4933309033996476
  37    ],
  38    "best_epoch": 3,
  39    "epochs": [
  40      {
  41        "epoch": 1,
  42        "lr_end": 6.401907270618627e-05,
  43        "temp_wdl": 1.0,
  44        "train_bce": 0.4921841557235828,
  45        "val_search": 0.4950567507038294,
  46        "val_wdl": 0.49198467158268844,
  47        "val_wdl_cal": 0.49198467158268844,
  48        "gain_search": -0.00016229389838540165,
  49        "gain_wdl": 0.0013462318169591425,
  50        "validation_penalty": 0.0,
  51        "merit": 0.0002148375304507344
  52      },
  53      {
  54        "epoch": 2,
  55        "lr_end": 2.4586672517702265e-05,
  56        "temp_wdl": 1.0,
  57        "train_bce": 0.49178228791621165,
  58        "val_search": 0.49519909433842385,
  59        "val_wdl": 0.49131009393469455,
  60        "val_wdl_cal": 0.49131009393469455,
  61        "gain_search": -0.00030463753297987894,
  62        "gain_wdl": 0.002020809464953033,
  63        "validation_penalty": 0.0005231876648993947,
  64        "merit": -0.0002464634483960457
  65      },
  66      {
  67        "epoch": 3,
  68        "lr_end": 4.00000939349048e-06,
  69        "temp_wdl": 1.0,
  70        "train_bce": 0.4915687795584796,
  71        "val_search": 0.4951968190050623,
  72        "val_wdl": 0.4911776713475277,
  73        "val_wdl_cal": 0.4911776713475277,
  74        "gain_search": -0.00030236219961832234,
  75        "gain_wdl": 0.002153232052119869,
  76        "validation_penalty": 0.0005118109980916117,
  77        "merit": -0.00020027463477538619
  78      }
  79    ],
  80    "seconds": 45.29474679099803
  81  }
```

test.json 选中权重 SHA 与落盘一致=True，整数回执 {"positions": 80000, "max_abs_error": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633], "cpp_log": {"positions": 80000, "games": 238, "incremental_differences": 0, "referee_differences": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633]}}。
exams.json {"scale": [1.1484375, 1.0693359375, 1.048828125], "test64": {"全部": {"n": 27392, "bce": [0.49222362716838586, 0.4907966936881149], "bias": -0.8206410630841121, "mae": 106.60882739485982, "cp_std": 841.7869714262833}, "≥37": {"n": 9160, "bce": [0.5624518703443515, 0.5192033865419359], "bias": 0.0037117903930131003, "mae": 84.66375545851528, "cp_std": 611.6738078787515}, "23–36": {"n": 9194, "bce": [0.4803899597588178, 0.47918822896836133], "bias": 0.0442680008701327, "mae": 105.76691320426364, "cp_std": 873.8816074234334}, "17–22": {"n": 8593, "bce": [0.43109463484847627, 0.47093857974243264], "bias": -2.2758058885139065, "mae": 129.47724892354242, "cp_std": 1003.5361179394401}, "12–16": {"n": 445, "bce": [0.4715257882396315, 0.5293667863346048], "bias": -7.559550561797753, "mae": 134.13483146067415, "cp_std": 830.1619323694075}}, "test-end16": {"全部": {"n": 4789, "bce": [0.49655290606278324, 0.5235632557613418], "bias": 2.2342869074963456, "mae": 100.90248486114011, "cp_std": 756.8661580937031}, "12–16": {"n": 3200, "bce": [0.421269431819573, 0.46789831571656393], "bias": 0.7525, "mae": 111.69375, "cp_std": 905.2372688742904}, "≤11": {"n": 1589, "bce": [0.6481621682265786, 0.6356638272800927], "bias": 5.218376337319069, "mae": 79.17054751415985, "cp_std": 267.2972541157111}}}。

### Gen 23 · gen7/results/overnight-gen22-25/gen23/fit.json · gen7/results/overnight-gen22-25/gen23/student.nnue

训练 3171972，验证 167370，每轮 1549 批（末批 1668），4647 次更新；预热占首轮 12.9115558%，占整程 4.3038519%；seed=2300321。
权重 SHA-256 93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f；反量化张量 Frobenius 范数（rows /128，hidden /64，head /400，value /3200）及 scale {"rows_L2": 15.414719797186754, "hidden_L2": 3.5638360981356874, "head_L2": 5.897468736669996, "value_L2": 3.349325287697882, "scale[1..3]": [1.1474609375, 1.068359375, 1.048828125]}

```text
   1  {
   2    "tag": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/overnight-gen23",
   3    "arch": "crelu",
   4    "base_arch": "crelu",
   5    "scratch": false,
   6    "width": 64,
   7    "phases": 8,
   8    "weight_bytes": 107660,
   9    "initial": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/teacher.nnue",
  10    "initial_sha256": "e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16",
  11    "baseline": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/teacher.nnue",
  12    "wdl_weight": 0.15,
  13    "decouple_wdl_temp": false,
  14    "best_temp_wdl": 1.0,
  15    "target_blend": "0.85*search+0.15*wdl",
  16    "selection_mode": "last_epoch",
  17    "selection_rule": "final epoch",
  18    "val_path": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/split-val.rows",
  19    "max_epochs": 3,
  20    "min_epochs": 3,
  21    "patience": 3,
  22    "peak_lrs": [
  23      8e-05,
  24      0.00012
  25    ],
  26    "min_lr": 4e-06,
  27    "anchor_coef": 0.0005,
  28    "head_anchor_coef": 0.0,
  29    "scale_anchor_coef": 0.0,
  30    "train": 3171972,
  31    "epoch_rows": 3171972,
  32    "optimizer_updates": 4647,
  33    "validation": 167370,
  34    "validation_base": [
  35      0.49400899859401415,
  36      0.4938294569553954
  37    ],
  38    "best_epoch": 3,
  39    "epochs": [
  40      {
  41        "epoch": 1,
  42        "lr_end": 6.403288447853303e-05,
  43        "temp_wdl": 1.0,
  44        "train_bce": 0.4924699478452632,
  45        "val_search": 0.49420710092379116,
  46        "val_wdl": 0.4924479378321457,
  47        "val_wdl_cal": 0.4924479378321457,
  48        "gain_search": -0.0001981023297770168,
  49        "gain_wdl": 0.001381519123249686,
  50        "validation_penalty": 0.0,
  51        "merit": 0.00019680303347965888
  52      },
  53      {
  54        "epoch": 2,
  55        "lr_end": 2.459426159539216e-05,
  56        "temp_wdl": 1.0,
  57        "train_bce": 0.4920533776975894,
  58        "val_search": 0.49429251466917185,
  59        "val_wdl": 0.49235916795200907,
  60        "val_wdl_cal": 0.49235916795200907,
  61        "gain_search": -0.00028351607515769706,
  62        "gain_wdl": 0.0014702890033863047,
  63        "validation_penalty": 0.00041758037578848526,
  64        "merit": -0.00026264518131018186
  65      },
  66      {
  67        "epoch": 3,
  68        "lr_end": 4.000009482417423e-06,
  69        "temp_wdl": 1.0,
  70        "train_bce": 0.4918474594649382,
  71        "val_search": 0.49433996365543775,
  72        "val_wdl": 0.4921557680978125,
  73        "val_wdl_cal": 0.4921557680978125,
  74        "gain_search": -0.0003309650614236048,
  75        "gain_wdl": 0.0016736888575829,
  76        "validation_penalty": 0.0006548253071180241,
  77        "merit": -0.0004846268887900027
  78      }
  79    ],
  80    "seconds": 47.0691226669951
  81  }
```

test.json 选中权重 SHA 与落盘一致=True，整数回执 {"positions": 80000, "max_abs_error": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633], "cpp_log": {"positions": 80000, "games": 238, "incremental_differences": 0, "referee_differences": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633]}}。
exams.json {"scale": [1.1474609375, 1.068359375, 1.048828125], "test64": {"全部": {"n": 27392, "bce": [0.492185081079904, 0.49027594530211965], "bias": -0.5734521028037384, "mae": 106.17056074766356, "cp_std": 837.5450828196883}, "≥37": {"n": 9160, "bce": [0.5624668304765774, 0.5198196143017911], "bias": -0.19366812227074237, "mae": 84.23165938864629, "cp_std": 609.6374112196407}, "23–36": {"n": 9194, "bce": [0.48020860022848216, 0.47825940644013953], "bias": 0.630846204046117, "mae": 104.60996301936045, "cp_std": 870.8486691358983}, "17–22": {"n": 8593, "bce": [0.43111029461867034, 0.4692633956270502], "bias": -2.0300244384964508, "mae": 129.540789014314, "cp_std": 996.2943715025617}, "12–16": {"n": 445, "bce": [0.4722897564416263, 0.5361655848926747], "bias": -5.146067415730337, "mae": 138.72808988764044, "cp_std": 831.2580110921781}}, "test-end16": {"全部": {"n": 4789, "bce": [0.49645072573237786, 0.523094290002159], "bias": 2.8074754646063895, "mae": 101.51534767174776, "cp_std": 753.0000890309569}, "12–16": {"n": 3200, "bce": [0.42100915520259036, 0.4674580659973941], "bias": 1.316875, "mae": 111.761875, "cp_std": 901.0845175086241}, "≤11": {"n": 1589, "bce": [0.6483783693417607, 0.6351370318619765], "bias": 5.809314033983638, "mae": 80.88042794210195, "cp_std": 262.5995615900136}}}。

### Gen 24 · gen7/results/overnight-gen22-25/gen24/fit.json · gen7/results/overnight-gen22-25/gen24/student.nnue

训练 3173508，验证 164258，每轮 1550 批（末批 1156），4650 次更新；预热占首轮 12.9032258%，占整程 4.3010753%；seed=2400321。
权重 SHA-256 e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91；反量化张量 Frobenius 范数（rows /128，hidden /64，head /400，value /3200）及 scale {"rows_L2": 15.521544219598045, "hidden_L2": 3.6145120370009836, "head_L2": 6.012704258484696, "value_L2": 3.3921846643240103, "scale[1..3]": [1.1513671875, 1.0791015625, 1.0634765625]}

```text
   1  {
   2    "tag": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/overnight-gen24",
   3    "arch": "crelu",
   4    "base_arch": "crelu",
   5    "scratch": false,
   6    "width": 64,
   7    "phases": 8,
   8    "weight_bytes": 107660,
   9    "initial": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/teacher.nnue",
  10    "initial_sha256": "93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f",
  11    "baseline": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/teacher.nnue",
  12    "wdl_weight": 0.15,
  13    "decouple_wdl_temp": false,
  14    "best_temp_wdl": 1.0,
  15    "target_blend": "0.85*search+0.15*wdl",
  16    "selection_mode": "last_epoch",
  17    "selection_rule": "final epoch",
  18    "val_path": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/split-val.rows",
  19    "max_epochs": 3,
  20    "min_epochs": 3,
  21    "patience": 3,
  22    "peak_lrs": [
  23      8e-05,
  24      0.00012
  25    ],
  26    "min_lr": 4e-06,
  27    "anchor_coef": 0.0005,
  28    "head_anchor_coef": 0.0,
  29    "scale_anchor_coef": 0.0,
  30    "train": 3173508,
  31    "epoch_rows": 3173508,
  32    "optimizer_updates": 4650,
  33    "validation": 164258,
  34    "validation_base": [
  35      0.4840448013359071,
  36      0.477811938239641
  37    ],
  38    "best_epoch": 3,
  39    "epochs": [
  40      {
  41        "epoch": 1,
  42        "lr_end": 6.403090365629179e-05,
  43        "temp_wdl": 1.0,
  44        "train_bce": 0.4860302976254494,
  45        "val_search": 0.4841887108806464,
  46        "val_wdl": 0.47636634591146587,
  47        "val_wdl_cal": 0.47636634591146587,
  48        "gain_search": -0.00014390954473930684,
  49        "gain_wdl": 0.0014455923281751493,
  50        "validation_penalty": 0.0,
  51        "merit": 0.0002534659234893072
  52      },
  53      {
  54        "epoch": 2,
  55        "lr_end": 2.4593173002109088e-05,
  56        "temp_wdl": 1.0,
  57        "train_bce": 0.4856372188368151,
  58        "val_search": 0.48434045542025234,
  59        "val_wdl": 0.47580971899743735,
  60        "val_wdl_cal": 0.47580971899743735,
  61        "gain_search": -0.00029565408434523155,
  62        "gain_wdl": 0.0020022192422036733,
  63        "validation_penalty": 0.0004782704217261577,
  64        "merit": -0.00019945617443416306
  65      },
  66      {
  67        "epoch": 3,
  68        "lr_end": 4.00000946963645e-06,
  69        "temp_wdl": 1.0,
  70        "train_bce": 0.4854222891407628,
  71        "val_search": 0.48432463868847986,
  72        "val_wdl": 0.4757739123087731,
  73        "val_wdl_cal": 0.4757739123087731,
  74        "gain_search": -0.00027983735257275377,
  75        "gain_wdl": 0.002038025930867937,
  76        "validation_penalty": 0.00039918676286376884,
  77        "merit": -9.955829457634988e-05
  78      }
  79    ],
  80    "seconds": 46.738815458003955
  81  }
```

test.json 选中权重 SHA 与落盘一致=True，整数回执 {"positions": 80000, "max_abs_error": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633], "cpp_log": {"positions": 80000, "games": 238, "incremental_differences": 0, "referee_differences": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633]}}。
exams.json {"scale": [1.1513671875, 1.0791015625, 1.0634765625], "test64": {"全部": {"n": 27392, "bce": [0.49366057480932185, 0.48924052933165646], "bias": -1.2012631425233644, "mae": 117.75843311915888, "cp_std": 854.2664445762819}, "≥37": {"n": 9160, "bce": [0.5637062603079429, 0.5185529619528272], "bias": -0.33329694323144105, "mae": 95.08198689956332, "cp_std": 624.6804458308844}, "23–36": {"n": 9194, "bce": [0.4818202762948856, 0.47777547560269223], "bias": -0.9989123341309549, "mae": 118.11376984990211, "cp_std": 891.4454046477806}, "17–22": {"n": 8593, "bce": [0.43274335163096056, 0.46803657814100286], "bias": -2.0752938438263704, "mae": 140.29733504014897, "cp_std": 1012.2346055556397}, "12–16": {"n": 445, "bce": [0.47276826951951645, 0.5321919310293303], "bias": -6.370786516853933, "mae": 141.96629213483146, "cp_std": 825.6454585103052}}, "test-end16": {"全部": {"n": 4789, "bce": [0.4985454714476801, 0.5177780141015693], "bias": 1.309876801002297, "mae": 115.52077678012111, "cp_std": 753.4645979522559}, "12–16": {"n": 3200, "bce": [0.4228167684596096, 0.4632335788971059], "bias": -1.3709375, "mae": 125.4296875, "cp_std": 901.4457550807077}, "≤11": {"n": 1589, "bce": [0.6510513553758258, 0.6276220623421498], "bias": 6.7086217747010695, "mae": 95.56576463184393, "cp_std": 263.3297349579572}}}。

### Gen 25 · gen7/results/overnight-gen22-25/gen25/fit.json · gen7/results/overnight-gen22-25/gen25/student.nnue

训练 3182066，验证 167973，每轮 1554 批（末批 1522），4662 次更新；预热占首轮 12.8700129%，占整程 4.2900043%；seed=2500321。
权重 SHA-256 23cb6f26ba7e63d31017cfc662fae115f6a44a924591efb1445e5cd90edbc25f；反量化张量 Frobenius 范数（rows /128，hidden /64，head /400，value /3200）及 scale {"rows_L2": 15.620247324061285, "hidden_L2": 3.663287831221429, "head_L2": 6.131183613300127, "value_L2": 3.4239111949777183, "scale[1..3]": [1.1669921875, 1.09375, 1.076171875]}

```text
   1  {
   2    "tag": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/overnight-gen25",
   3    "arch": "crelu",
   4    "base_arch": "crelu",
   5    "scratch": false,
   6    "width": 64,
   7    "phases": 8,
   8    "weight_bytes": 107660,
   9    "initial": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/teacher.nnue",
  10    "initial_sha256": "e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91",
  11    "baseline": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/teacher.nnue",
  12    "wdl_weight": 0.15,
  13    "decouple_wdl_temp": false,
  14    "best_temp_wdl": 1.0,
  15    "target_blend": "0.85*search+0.15*wdl",
  16    "selection_mode": "last_epoch",
  17    "selection_rule": "final epoch",
  18    "val_path": "/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/split-val.rows",
  19    "max_epochs": 3,
  20    "min_epochs": 3,
  21    "patience": 3,
  22    "peak_lrs": [
  23      8e-05,
  24      0.00012
  25    ],
  26    "min_lr": 4e-06,
  27    "anchor_coef": 0.0005,
  28    "head_anchor_coef": 0.0,
  29    "scale_anchor_coef": 0.0,
  30    "train": 3182066,
  31    "epoch_rows": 3182066,
  32    "optimizer_updates": 4662,
  33    "validation": 167973,
  34    "validation_base": [
  35      0.48199036695147074,
  36      0.47734583824690724
  37    ],
  38    "best_epoch": 3,
  39    "epochs": [
  40      {
  41        "epoch": 1,
  42        "lr_end": 6.402300610699034e-05,
  43        "temp_wdl": 1.0,
  44        "train_bce": 0.48245674304597014,
  45        "val_search": 0.4821618666007547,
  46        "val_wdl": 0.4764817276797664,
  47        "val_wdl_cal": 0.4764817276797664,
  48        "gain_search": -0.00017149964928397932,
  49        "gain_wdl": 0.0008641105671408633,
  50        "validation_penalty": 0.0,
  51        "merit": 8.740290482223134e-05
  52      },
  53      {
  54        "epoch": 2,
  55        "lr_end": 2.4588833446866967e-05,
  56        "temp_wdl": 1.0,
  57        "train_bce": 0.48206604656642316,
  58        "val_search": 0.48226866856523104,
  59        "val_wdl": 0.47634934330186257,
  60        "val_wdl_cal": 0.47634934330186257,
  61        "gain_search": -0.00027830161376030116,
  62        "gain_wdl": 0.000996494945044668,
  63        "validation_penalty": 0.00039150806880150577,
  64        "merit": -0.0003511105428605646
  65      },
  66      {
  67        "epoch": 3,
  68        "lr_end": 4.0000094187701e-06,
  69        "temp_wdl": 1.0,
  70        "train_bce": 0.4818488211973907,
  71        "val_search": 0.48230464443356574,
  72        "val_wdl": 0.4762036238701299,
  73        "val_wdl_cal": 0.4762036238701299,
  74        "gain_search": -0.0003142774820950045,
  75        "gain_wdl": 0.0011422143767773618,
  76        "validation_penalty": 0.0005713874104750225,
  77        "merit": -0.0005215419278519354
  78      }
  79    ],
  80    "seconds": 55.59123720800562
  81  }
```

test.json 选中权重 SHA 与落盘一致=True，整数回执 {"positions": 80000, "max_abs_error": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633], "cpp_log": {"positions": 80000, "games": 238, "incremental_differences": 0, "referee_differences": 0, "phases8": [430, 9652, 14841, 12219, 11178, 9671, 8376, 13633]}}。
exams.json {"scale": [1.1669921875, 1.09375, 1.076171875], "test64": {"全部": {"n": 27392, "bce": [0.49542068968658637, 0.48774893932245633], "bias": -2.4968603971962615, "mae": 131.59155957943926, "cp_std": 875.3869440980756}, "≥37": {"n": 9160, "bce": [0.5652388550343508, 0.5164804680961959], "bias": -1.1186681222707424, "mae": 107.00731441048035, "cp_std": 641.2099475355321}, "23–36": {"n": 9194, "bce": [0.48370878027092623, 0.47792608458653496], "bias": -2.5007613661083314, "mae": 133.9732434196215, "cp_std": 915.3061410346052}, "17–22": {"n": 8593, "bce": [0.4345241516806213, 0.46531289991177216], "bias": -3.8766437798207845, "mae": 153.79052717328057, "cp_std": 1035.2149596925995}, "12–16": {"n": 445, "bce": [0.47615968219750376, 0.5325206461328423], "bias": -4.141573033707865, "mae": 159.7685393258427, "cp_std": 836.6177588570816}}, "test-end16": {"全部": {"n": 4789, "bce": [0.5005887434764607, 0.5147688069765911], "bias": 0.5865525161829191, "mae": 125.81937774065567, "cp_std": 767.2676229044745}, "12–16": {"n": 3200, "bce": [0.4244121057616337, 0.4617652546303795], "bias": -1.6271875, "mae": 133.4078125, "cp_std": 917.9783084808206}, "≤11": {"n": 1589, "bce": [0.6539966985975709, 0.6215097556914336], "bias": 5.04468219005664, "mae": 110.53744493392071, "cp_std": 268.6889638084682}}}。

## 5　正式赛、排重、原始战绩

build/gv2-gen21-50-arena.cpp:81–103,163–187 每个 worker 串行走一对换色镜像，8 个 worker 同时开桌；同一盘双方各新建一个 s17，不共享 TT/历史。upgrade/sprt_engine.cpp:13–38 每步 {32,0,ms}，50/200 ms 是墙钟目标，每 32 个节点检查；固定每步赛不按超时直接判负。主进程按预登记 pair ID 归并，非按完成先后。采样和网页的跨局状态见第 2、3 层。温度/频率没有随棋谱记入，不能从 ms 反推恒定节点数。
Gen 22–25 实际 fixed 参数为 0 10 SEED N 3600 1 TRANSCRIPT fixed（gen7/run_overnight.py:365–389）；3600 是每次比赛的外部墙钟秒数，1 为每盘裁判复核，日志中针对 0/+10 打印的 LLR 不用于各代晋级。
Gen 22–25 固定赛：run_gen22_25_overnight.py:186–255 按对数一半“- -”随机、一半从 target-openings.txt 有放回选择强阵后整体打乱；强阵每方从所有合法不同子力交换中取一次，随机阵 opening(seed+id)。book 内互异，并与历史组取交集；命中时开赛前 seed+=1000。历史文件逐项列于下方。强阵抽样时每方交换 2–5 次，正式赛每方交换 1 次。

### 正式赛排重输入（Gen 22–25，实际文件路径）


```text
gen7/results/afk-gen16-20/history.tsv
gen7/results/afk-gen16-20/gen17/sample-00.tsv
gen7/results/afk-gen16-20/gen17/sample-01.tsv
gen7/results/afk-gen16-20/gen17/sample-02.tsv
gen7/results/afk-gen16-20/gen17/sample-03.tsv
gen7/results/afk-gen16-20/gen18/sample-00.tsv
gen7/results/afk-gen16-20/gen18/sample-01.tsv
gen7/results/afk-gen16-20/gen18/sample-02.tsv
gen7/results/afk-gen16-20/gen18/sample-03.tsv
gen7/results/afk-gen16-20/gen19/sample-00.tsv
gen7/results/afk-gen16-20/gen19/sample-01.tsv
gen7/results/afk-gen16-20/gen19/sample-02.tsv
gen7/results/afk-gen16-20/gen19/sample-03.tsv
gen7/results/afk-gen16-20/gen20/sample-00.tsv
gen7/results/afk-gen16-20/gen20/sample-01.tsv
gen7/results/afk-gen16-20/gen20/sample-02.tsv
gen7/results/afk-gen16-20/gen20/sample-03.tsv
gen7/results/gen16-pure-control/sample.tsv
gen7/results/gen21-push/end16.tsv
gen7/results/golden-v2/gen21/pilot.tsv
gen7/results/golden-v2/gen21/sample-00.tsv
gen7/results/golden-v2/gen21/sample-01.tsv
gen7/results/golden-v2/gen21/sample-02.tsv
gen7/results/golden-v2/gen21/sample-03.tsv
gen7/results/overnight-gen22-25/gen22/sample-00.tsv
gen7/results/overnight-gen22-25/gen22/sample-01.tsv
gen7/results/overnight-gen22-25/gen22/sample-02.tsv
gen7/results/overnight-gen22-25/gen22/sample-03.tsv
gen7/results/overnight-gen22-25/gen23/sample-00.tsv
gen7/results/overnight-gen22-25/gen23/sample-01.tsv
gen7/results/overnight-gen22-25/gen23/sample-02.tsv
gen7/results/overnight-gen22-25/gen23/sample-03.tsv
gen7/results/overnight-gen22-25/gen24/sample-00.tsv
gen7/results/overnight-gen22-25/gen24/sample-01.tsv
gen7/results/overnight-gen22-25/gen24/sample-02.tsv
gen7/results/overnight-gen22-25/gen24/sample-03.tsv
gen7/results/overnight-gen22-25/gen25/sample-00.tsv
gen7/results/overnight-gen22-25/gen25/sample-01.tsv
gen7/results/overnight-gen22-25/gen25/sample-02.tsv
gen7/results/overnight-gen22-25/gen25/sample-03.tsv
gen7/results/afk-gen16-20/books/afk-gen17-200ms.json
gen7/results/afk-gen16-20/books/afk-gen17-50ms.json
gen7/results/afk-gen16-20/books/afk-gen17-anchor-gen15.json
gen7/results/afk-gen16-20/books/afk-gen17-late-vs-merit.json
gen7/results/afk-gen16-20/books/afk-gen18-200ms.json
gen7/results/afk-gen16-20/books/afk-gen18-50ms.json
gen7/results/afk-gen16-20/books/afk-gen18-anchor-gen15.json
gen7/results/afk-gen16-20/books/afk-gen18-late-vs-merit.json
gen7/results/afk-gen16-20/books/afk-wdl15-b20.json
gen7/results/afk-gen16-20/books/afk-wdl15-formal-50ms.json
gen7/results/afk-gen16-20/books/agy-ab-ep-exclusions.json
gen7/results/afk-gen16-20/books/agy-gen18-s090-vs-ep1.json
gen7/results/afk-gen16-20/books/agy-gen19-armB-vs-armA.json
gen7/results/afk-gen16-20/books/agy-gen19-formal-50ms.json
gen7/results/afk-gen16-20/books/agy-gen20-formal-200ms.json
gen7/results/afk-gen16-20/books/agy-gen20-formal-50ms.json
gen7/results/afk-gen16-20/books/g21p-g18-vs-g15-200ms.json
gen7/results/afk-gen16-20/books/g21p-g20-wdl05-vs-g18-200ms.json
gen7/results/afk-gen16-20/books/g21p-g20-wdl05-vs-g18-50ms.json
gen7/results/afk-gen16-20/books/g21p-g20-wdl05-vs-wdl15-200ms.json
gen7/results/afk-gen16-20/books/g21p-g20-wdl05-vs-wdl15-50ms.json
gen7/results/afk-gen16-20/books/gen21-cosine-ep10-screen-50ms.json
gen7/results/afk-gen16-20/books/gen21-cosine-ep15-screen-50ms.json
gen7/results/afk-gen16-20/books/gen21-cosine-ep6-formal-200ms.json
gen7/results/afk-gen16-20/books/gen21-cosine-ep6-formal-50ms.json
gen7/results/afk-gen16-20/books/gen21-cosine-ep6-screen-50ms.json
gen7/results/afk-gen16-20/books/gv2-gen21-200.json
gen7/results/afk-gen16-20/books/gv2-gen21-50.json
gen7/results/afk-gen16-20/books/gv2-gen21-anchor15.json
gen7/results/afk-gen16-20/books/gv2-gen21-ep3-vs-ep1.json
gen7/results/afk-gen16-20/books/gv2-wide-h16-200.json
gen7/results/afk-gen16-20/books/gv2-wide-h16-50.json
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-200ms-book.json
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-50ms-book.json
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-200ms-book.json
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-50ms-book.json
gen7/results/overnight-gen22-25/final/anchor15-200/book.json
gen7/results/overnight-gen22-25/gen22/formal50/book.json
gen7/results/overnight-gen22-25/gen23/anchor15-50/book.json
gen7/results/overnight-gen22-25/gen23/formal200/book.json
gen7/results/overnight-gen22-25/gen23/formal50/book.json
gen7/results/overnight-gen22-25/gen24/anchor15-50/book.json
gen7/results/overnight-gen22-25/gen24/formal200/book.json
gen7/results/overnight-gen22-25/gen24/formal50/book.json
gen7/results/overnight-gen22-25/gen25/formal50/book.json
```

训练 TSV 仅取 count!=0 项；历史书取 groups 并集；当场尚未创建及自身回执不排除自身。历史旧回执的 seed 以各自保存值为准。正式固定赛计算 CI 的 multinomial/quantile 实现见 gen7/run_overnight.py 与 gen7/gen11_arena.py 原文节选。

### gen7/run_overnight.py · L394–L424


```text
 394      points = []
 395      bins = np.zeros(5, int)
 396      wdl = [0, 0, 0]
 397      layout_scores = {}
 398      kinds = [s.startswith('-') for s in openings_path.read_text().splitlines()]
 399      for i, row in enumerate(rows):
 400          pair, col, p = map(int, row.split(None, 3)[:3])
 401          assert (pair, col) == divmod(i, 2)
 402          wdl[2 - p] += 1
 403          if not col:
 404              points.append(0)
 405          points[-1] += p
 406          if col:
 407              bins[points[-1]] += 1
 408          layout_scores.setdefault('random' if kinds[pair] else 'strong', [0, 0, 0])[2 - p] += 1
 409  
 410      n = len(rows)
 411      assert n == games and f'audited={n} ' in last and f'wdl={wdl[0]}/{wdl[1]}/{wdl[2]} ' in last
 412      llr = float(fit(bins, 10) - fit(bins, 0))
 413      assert abs(llr - float(re.search(r' LLR=(\S+)', last)[1])) < 0.0006
 414  
 415      ref_audit = json.loads(
 416          subprocess.check_output([str(REFEREE_AUDIT), str(trace), str(openings_path)], cwd=ROOT, text=True)
 417      )
 418      assert ref_audit['games'] == n and ref_audit['wdl'] == wdl and ref_audit['referee_errors'] == 0, ref_audit
 419  
 420      boot = np.random.default_rng(632551).multinomial(len(points), bins / len(points), 50000) @ (np.arange(5) / 4) / len(points)
 421      ci = np.quantile(boot, [0.025, 0.975]).tolist()
 422      sc = sum(points) / (4 * len(points))
 423      trace_sha = sha(trace)
 424  
```


### gen7/afk_stages.py · L70–L125


```text
  70      if BASE_GROUPS.exists(): return
  71      mark('建立历史开局排除表')
  72      groups=b20.exclusions()
  73      extra=[('clean-formal',read(R/'clean-protocol.json')['formal']['seed'],128),('gen9-formal',581931000,128)]
  74      for i in (1,2,3):
  75          name=f'h12-step{i}'
  76          rec=read(R/(name+'-openings-audit.json'))
  77          extra.append((name,rec['seed'],rec['pairs']))
  78      for item in sorted(D.glob('gen16-b20-hinge-*-book.json')):
  79          rec=read(item)
  80          name=item.name.removesuffix('-book.json')
  81          assert rec['overlap']==0 and rec['openings_sha256']==ro.sha(R/(name+'-openings.txt'))
  82          extra.append((name,rec['seed'],rec['pairs']))
  83      for name,seed,pairs in extra:
  84          book=R/(name+'-openings.txt')
  85          groups.update(ro.hash_book_groups('afk-history',str(book.relative_to(ROOT)),seed,pairs))
  86      tmp=BASE_GROUPS.with_suffix('.part')
  87      with tmp.open('w') as out:
  88          for key in sorted(groups): out.write(f'0 {key} 0 1\n')
  89      tmp.replace(BASE_GROUPS)
  90  
  91  
  92  def history_ts(except_tsv=None):
  93      return [BASE_GROUPS,*[p for p in sorted(OUT.glob('gen*/sample-*.tsv')) if p!=except_tsv]]
  94  
  95  
  96  def match(name,left,right,ms,games,start_seed,*,left_lib=None,right_lib=None,exclude_tsv=()):
  97      GROUP_DIR.mkdir(exist_ok=True)
  98      receipt=GROUP_DIR/(name+'.json')
  99      mark('赛簿去重 · '+name)
 100      groups=set()
 101      for meta in [*history_ts(), *exclude_tsv]:
 102          with meta.open() as f:
 103              groups.update(t[1] for l in f if (t:=l.split())[3]!='0')
 104      for path in sorted(GROUP_DIR.glob('*.json')):
 105          if path!=receipt: groups.update(read(path)['groups'])
 106      approved=read(receipt) if receipt.is_file() else None
 107      seed=approved['seed'] if approved else start_seed
 108      while True:
 109          try:
 110              arena,book,used=ro.build_book_and_arena(name,seed,games//2,groups)
 111          except ro.OpeningBookOverlap as error:
 112              if approved: raise
 113              print(f'{name} · 跳过种子 {seed} · {error}',flush=True)
 114              seed+=1000
 115              if seed>=2**32: raise ValueError('opening seed space exhausted') from error
 116              continue
 117          break
 118      assert len(used)==games//2 and groups.isdisjoint(used)
 119      rec=dict(seed=seed,groups=sorted(used),pairs=games//2,overlap=0,sha256=ro.sha(book))
 120      if approved: assert rec==approved
 121      else: dump(receipt,rec)
 122      mark('正式对局 · '+name,R/(name+'.log'),seed=seed,games=games)
 123      m=ro.play_match(name,left_lib or b20.DLL,left,'s17',right_lib or b20.DLL,right,'s17',ms,games,seed,arena,book)
 124      assert m['seed']==seed and m['openings_sha256']==rec['sha256']
 125      return match_schema(m,left,right,ms,games)
```


### gen7/golden_v2.py · L126–L160


```text
 126  def match(name,left,right,ms,n,seed):
 127      exc=[gs.PUSH/'end16.tsv',*sorted(gs.DIR.glob('sample-*.tsv'))]
 128      pilot=gs.DIR/'pilot.tsv'
 129      if pilot.exists():exc.append(pilot)
 130      m=st.match('gv2-'+name,left,right,ms,n,seed,left_lib=dll(dimensions(left)),
 131                 right_lib=dll(dimensions(right)),exclude_tsv=exc)
 132      note(f"{name} {ms}ms × {n}，胜/平/负 {m['wdl']}，得分 {m['score']:.2%}，{m['elo']:+.2f} Elo，"
 133           f"配对 95% CI [{m['paired_ci'][0]:.2%}, {m['paired_ci'][1]:.2%}]，开局重合 0，裁判差异 0。")
 134      return m
 135  
 136  def formal(d,model,teacher,test,seed):
 137      a=match(d.name+'-50',model,teacher,50,512,seed)
 138      b=match(d.name+'-200',model,teacher,200,128,seed+1000000)
 139      passed=a['paired_ci'][0]>.5 and b['score']>=.5
 140      if passed:
 141          w=dimensions(model)
 142          tech='initiative-p8' if w==8 else f'initiative-p8-h{w}'
 143          rec=rel.publish(d,model,teacher,a,b,test,formal_games=512,architecture=tech)
 144          assert st.ro.sha(st.ACTIVE)==st.ro.sha(model)
 145          note(f"{d.name} 晋级，网页 QA {rec['qa']}，SHA {rec['weights']}。")
 146      else:
 147          assert st.ro.sha(st.ACTIVE)==st.ro.sha(teacher)
 148          note(f'{d.name} 未晋级。')
 149      return passed
 150  
 151  def duel_three(d,last,test,teacher):
 152      first=d/'epoch1.nnue'
 153      tfile=d/'epoch1-test.json'
 154      if not tfile.exists():
 155          tb.eval_holdout(first,teacher,D/'test64.rows',D/'hold64.tsv','gv2-ep1',tfile,'crelu','crelu')
 156      tf=rel.read(tfile)
 157      st.parity(tf,first)
 158      e=exams(first,8);rel.dump(d/'epoch1-exams.json',e)
 159      note(f"Gen 21 Ep 1，80k 零差异，双考 {e['test64']['bce']}、{e['test-end16']['bce']}。")
 160      duel=match('gen21-ep3-vs-ep1',last,first,50,512,4010000000)
```


### gen7/run_gen21_cosine.py · L145–L171


```text
 145  
 146  
 147  def exclusions():
 148      groups = OUT / 'pure-books.tsv'
 149      with groups.open('w') as out:
 150          for path in sorted((PURE / 'arena/gen7/results').glob('*-book.json')):
 151              for key in read(path)['groups']:
 152                  out.write(f'0 {key} 0 1\n')
 153      return [groups, PURE / 'sample.tsv', R / 'gen21-push/end16.tsv', G / 'pilot.tsv',
 154              *sorted(G.glob('sample-*.tsv')), *sorted(R.glob('gen21-push/gen21/sample-*.tsv'))]
 155  
 156  
 157  def duel(n, model, phase, ms, games, seed, exclude):
 158      import afk_stages as st
 159  
 160      tag = f'gen21-cosine-ep{n}-{phase}-{ms}ms'
 161      record = st.match(tag, model, BASE, ms, games, seed, exclude_tsv=exclude)
 162      save(model.parent / f'{phase}-{ms}ms.json', record)
 163      wins, draws, losses = record['wdl']
 164      lo, hi = record['paired_ci']
 165      append(f"Ep {n} 对 Ep 3，{phase}，{ms}ms × {games}，{wins} 胜 {draws} 平 {losses} 负，"
 166             f"{record['score']:.2%}，{record['elo']:+.2f} Elo，配对 95% CI [{lo:.2%}, {hi:.2%}]，开局重合 0，裁判差异 0。")
 167      return record
 168  
 169  
 170  def run():
 171      await_predecessor()
```

Gen 25 之后已登记的新口径：50ms H0=0/H1=+20，逐对五项式，±2.944，硬上限 1536；上界才进入 200ms×128，[46.5%,50%) 追加独立 128。当前合池实验由用户暂停，暂无合池实战数字。

### 原始对局回执；胜/平/负与 Elo 均为左方视角

| 原始 JSON | 时制 | 盘 | 胜/平/负 | 得分 | Elo | 95% 配对得分 CI | Elo CI | 裁判差错 |
|---|---|---|---|---|---|---|---|---|
| gen7/results/afk-gen17-200ms.json | 200 | 128 | 67/6/55 | 0.546875 | 32.66801858052783 | [0.48046875, 0.61328125] | [-13.57861181107518, 80.10578312467351] | 0 |
| gen7/results/afk-gen17-50ms.json | 50 | 512 | 280/18/214 | 0.564453125 | 45.03719188335486 | [0.5302734375, 0.59765625] | [21.06190128600606, 68.74168244497064] | 0 |
| gen7/results/afk-gen17-anchor-gen15.json | 50 | 256 | 137/7/112 | 0.548828125 | 34.03773600517425 | [0.50390625, 0.59375] | [2.7143957373168446, 65.9240994583969] | 0 |
| gen7/results/afk-gen17-late-vs-merit.json | 50 | 512 | 246/20/246 | 0.5 | -0.0 | [0.462890625, 0.537109375] | [-25.83373912806349, 25.833739128063517] | 0 |
| gen7/results/afk-gen18-200ms.json | 200 | 128 | 67/8/53 | 0.5546875 | 38.15339721863354 | [0.48046875, 0.62890625] | [-13.57861181107518, 91.64090829720081] | 0 |
| gen7/results/afk-gen18-50ms.json | 50 | 512 | 269/14/229 | 0.5390625 | 27.198831638044446 | [0.505859375, 0.572265625] | [4.071697162173555, 50.56940220559645] | 0 |
| gen7/results/afk-gen18-anchor-gen15.json | 50 | 256 | 149/7/100 | 0.595703125 | 67.33179755594723 | [0.544921875, 0.646484375] | [31.299312899031435, 104.85976756261368] | 0 |
| gen7/results/afk-gen18-late-vs-merit.json | 50 | 512 | 245/17/250 | 0.4951171875 | -3.393033504242629 | [0.4580078125, 0.5322265625] | [-29.248056163037184, 22.42439554483167] | 0 |
| gen7/results/afk-wdl15-b20.json | 50 | 512 | 275/19/218 | 0.5556640625 | 38.84034789518353 | [0.5185546875, 0.591796875] | [12.899040721695634, 64.5185369565004] | 0 |
| gen7/results/afk-wdl15-formal-50ms.json | 50 | 256 | 133/10/113 | 0.5390625 | 27.198831638044446 | [0.490234375, 0.587890625] | [-6.786714342897122, 61.713616118460266] | 0 |
| gen7/results/agy-gen18-s090-vs-ep1.json | 50 | 256 | 119/7/130 | 0.478515625 | -14.938070800017133 | [0.431640625, 0.525390625] | [-47.80028612031867, 17.658402561638333] | 0 |
| gen7/results/agy-gen19-armB-vs-armA.json | 50 | 512 | 240/22/250 | 0.490234375 | -6.786714342897122 | [0.4560546875, 0.5244140625] | [-30.615325843046715, 16.978129793968513] | 0 |
| gen7/results/agy-gen19-formal-50ms.json | 50 | 512 | 257/28/227 | 0.529296875 | 20.38089931981495 | [0.4931640625, 0.5654296875] | [-4.750391891918594, 45.72742109860186] | 0 |
| gen7/results/agy-gen20-formal-200ms.json | 200 | 128 | 57/4/67 | 0.4609375 | -27.198831638044453 | [0.390625, 0.53125] | [-77.24983934178465, 21.74306492903708] | 0 |
| gen7/results/agy-gen20-formal-50ms.json | 50 | 512 | 264/31/217 | 0.5458984375 | 31.98354199858775 | [0.5146484375, 0.5771484375] | [10.18169059168579, 54.03983381115598] | 0 |
| gen7/results/g21p-g18-vs-g15-200ms.json | 200 | 128 | 76/6/46 | 0.6171875 | 82.97240450477112 | [0.546875, 0.68359375] | [32.66801858052783, 133.82121192305786] | 0 |
| gen7/results/g21p-g20-wdl05-vs-g18-200ms.json | 200 | 128 | 61/9/58 | 0.51171875 | 8.144513059083152 | [0.453125, 0.5703125] | [-32.668018580527814, 49.18406825048485] | 0 |
| gen7/results/g21p-g20-wdl05-vs-g18-50ms.json | 50 | 512 | 243/32/237 | 0.505859375 | 4.071697162173555 | [0.470703125, 0.541015625] | [-20.380899319814937, 28.564762717084903] | 0 |
| gen7/results/g21p-g20-wdl05-vs-wdl15-200ms.json | 200 | 128 | 59/6/63 | 0.484375 | -10.860898417445911 | [0.40234375, 0.56640625] | [-68.7416824449706, 46.41800937932699] | 0 |
| gen7/results/g21p-g20-wdl05-vs-wdl15-50ms.json | 50 | 512 | 232/16/264 | 0.46875 | -21.74306492903707 | [0.4345703125, 0.5029296875] | [-45.72742109860187, 2.03577868177292] | 0 |
| gen7/results/gen15-200ms-b1-vs-base.json | 200ms | 128 | 80/3/45 | 0.63671875 | 97.48186234000906 | [0.578125, 0.69921875] | [54.73518396320305, 146.5449223229645] | 0 |
| gen7/results/gen15-50ms-b1-vs-base.json | 50ms | 256 | 140/11/105 | 0.568359375 | 47.800286120318646 | [0.5234375, 0.61328125] | [16.297987076023766, 80.10578312467351] | 0 |
| gen7/results/gen15-50ms-b1-vs-gen3.json | 50ms | 256 | 232/3/21 | 0.912109375 | 406.44174671630725 | [0.87890625, 0.943359375] | [344.32832971083593, 488.6196531410222] | 0 |
| gen7/results/gen16-b20-hinge-B6-50ms.json | 50 | 512 | 257/23/232 | 0.5244140625 | 16.978129793968513 | [0.4912109375, 0.55859375] | [-6.1078952974387954, 40.90303759265684] | 0 |
| gen7/results/gen16-b20-hinge-gen15-200ms.json | 200 | 128 | 62/4/62 | 0.5 | -0.0 | [0.421875, 0.578125] | [-54.73518396320306, 54.73518396320305] | 0 |
| gen7/results/gen16-b20-hinge-gen15-50ms.json | 50 | 256 | 135/6/115 | 0.5390625 | 27.198831638044446 | [0.490234375, 0.587890625] | [-6.786714342897122, 61.713616118460266] | 0 |
| gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-200ms.json | 200 | 128 | 66/9/53 | 0.55078125 | 35.4085089207073 | [0.49609375, 0.60546875] | [-2.714395737316835, 74.40412975505957] | 0 |
| gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-50ms.json | 50 | 512 | 284/20/208 | 0.57421875 | 51.956334723021 | [0.541015625, 0.607421875] | [28.564762717084903, 75.82573264253945] | 0 |
| gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-200ms.json | 200 | 128 | 61/8/59 | 0.5078125 | 5.429122875709528 | [0.4453125, 0.5703125] | [-38.153397218633536, 49.18406825048485] | 0 |
| gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-50ms.json | 50 | 512 | 217/29/266 | 0.4521484375 | -33.35274809528333 | [0.41796875, 0.486328125] | [-57.520996290825735, -9.50256055760858] | 0 |
| gen7/results/gen16-wall-B-vs-A-200ms.json | 200 | 128 | 63/5/60 | 0.51171875 | 8.144513059083152 | [0.45703125, 0.56640625] | [-29.931575403173404, 46.41800937932699] | 0 |
| gen7/results/gen16-wall-B-vs-A-50ms.json | 50 | 512 | 257/23/232 | 0.5244140625 | 16.978129793968513 | [0.48828125, 0.560546875] | [-8.144513059083145, 42.279751449051936] | 0 |
| gen7/results/gen21-cosine-ep10-screen-50ms.json | 50 | 256 | 126/16/114 | 0.5234375 | 16.297987076023766 | [0.470703125, 0.576171875] | [-20.380899319814937, 53.34491285185341] | 0 |
| gen7/results/gen21-cosine-ep15-screen-50ms.json | 50 | 256 | 118/11/127 | 0.482421875 | -12.21956827085685 | [0.4296875, 0.53515625] | [-49.184068250484806, 24.469442305550416] | 0 |
| gen7/results/gen21-cosine-ep6-formal-200ms.json | 200 | 128 | 63/4/61 | 0.5078125 | 5.429122875709528 | [0.44921875, 0.56640625] | [-35.40850892070729, 46.41800937932699] | 0 |
| gen7/results/gen21-cosine-ep6-formal-50ms.json | 50 | 512 | 255/19/238 | 0.5166015625 | 11.540189240646805 | [0.4814453125, 0.5517578125] | [-12.899040721695615, 36.094304912870925] | 0 |
| gen7/results/gen21-cosine-ep6-screen-50ms.json | 50 | 256 | 138/7/111 | 0.552734375 | 36.7803812737609 | [0.501953125, 0.603515625] | [1.3571771589357418, 72.98497660464866] | 0 |
| gen7/results/gv2-gen21-200.json | 200 | 128 | 69/7/52 | 0.56640625 | 46.41800937932699 | [0.50390625, 0.62890625] | [2.7143957373168446, 91.64090829720081] | 0 |
| gen7/results/gv2-gen21-50.json | 50 | 512 | 270/12/230 | 0.5390625 | 27.198831638044446 | [0.501953125, 0.576171875] | [1.3571771589357418, 53.34491285185341] | 0 |
| gen7/results/gv2-gen21-anchor15.json | 50 | 256 | 167/4/85 | 0.66015625 | 115.34698079802202 | [0.615234375, 0.705078125] | [81.53773105120304, 151.4121018449954] | 0 |
| gen7/results/gv2-gen21-ep3-vs-ep1.json | 50 | 512 | 273/21/218 | 0.5537109375 | 37.46674352922256 | [0.5224609375, 0.5849609375] | [15.617969159043266, 59.61515693559992] | 0 |
| gen7/results/gv2-wide-h16-200.json | 200 | 128 | 58/11/59 | 0.49609375 | -2.714395737316835 | [0.4375, 0.5546875] | [-43.6577877700272, 38.15339721863354] | 0 |
| gen7/results/gv2-wide-h16-50.json | 50 | 512 | 230/16/266 | 0.46484375 | -24.46944230555039 | [0.4267578125, 0.5029296875] | [-51.26266571087705, 2.03577868177292] | 0 |
| gen7/results/overnight-gen22-25/final/anchor15-200/match.json | 200 | 128 | 84/7/37 | 0.68359375 | 133.82121192305786 | [0.62109375, 0.74609375] | [85.85015602168264, 187.24800424194873] | 0 |
| gen7/results/overnight-gen22-25/gen22/formal50/match.json | 50 | 512 | 255/20/237 | 0.517578125 | 12.219568270856845 | [0.4833984375, 0.5517578125] | [-11.540189240646814, 36.094304912870925] | 0 |
| gen7/results/overnight-gen22-25/gen23/anchor15-50/match.json | 50 | 256 | 169/3/84 | 0.666015625 | 119.90330744013755 | [0.6171875, 0.71484375] | [82.97240450477112, 159.65129184398944] | 0 |
| gen7/results/overnight-gen22-25/gen23/formal200/match.json | 200 | 128 | 74/4/50 | 0.59375 | 65.9240994583969 | [0.52734375, 0.66015625] | [19.019359271422402, 115.34698079802202] | 0 |
| gen7/results/overnight-gen22-25/gen23/formal50/match.json | 50 | 512 | 271/20/221 | 0.548828125 | 34.03773600517425 | [0.513671875, 0.583984375] | [9.502560557608614, 58.916633954276776] | 0 |
| gen7/results/overnight-gen22-25/gen24/anchor15-50/match.json | 50 | 256 | 167/9/80 | 0.669921875 | 122.9629661716388 | [0.623046875, 0.716796875] | [87.29334961976296, 161.3192248068458] | 0 |
| gen7/results/overnight-gen22-25/gen24/formal200/match.json | 200 | 128 | 65/9/54 | 0.54296875 | 29.931575403173355 | [0.484375, 0.60546875] | [-10.860898417445911, 74.40412975505957] | 0 |
| gen7/results/overnight-gen22-25/gen24/formal50/match.json | 50 | 512 | 264/27/221 | 0.5419921875 | 29.248056163037184 | [0.509765625, 0.57421875] | [6.786714342897147, 51.956334723021] | 0 |
| gen7/results/overnight-gen22-25/gen25/formal50/match.json | 50 | 512 | 243/31/238 | 0.5048828125 | 3.3930335042426094 | [0.4716796875, 0.5380859375] | [-19.70005374202294, 26.51618324558941] | 0 |

### 逐场棋谱头、双方 SHA 与强/随机拆分

gen7/results/afk-gen17-200ms.json · # time 200ms seed 3501000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [36, 5, 23], 'random': [31, 1, 32]} · 7d0a1f7d065b8d8e9eef5e2ef81f8566b955a6a1a6b86524a589b0c503a3e882  
gen7/results/afk-gen17-50ms.json · # time 50ms seed 3500000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [139, 15, 102], 'random': [141, 3, 112]} · 559db10539acfb280206c165ab04b0674813aece4f82d452323fa20937f4deaa  
gen7/results/afk-gen17-anchor-gen15.json · # time 50ms seed 3502001000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [68, 6, 54], 'random': [69, 1, 58]} · 1285ff18fab87c2fd70c5464d0e0777c29defd116239c374aedd5640a78944d8  
gen7/results/afk-gen17-late-vs-merit.json · # time 50ms seed 3503000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 610e19a2fda466ca7ceb3dd9f6ee0869ff8e787372fb5c6eb435d16a1353d9ad · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · {'strong': [116, 18, 122], 'random': [130, 2, 124]} · f6269558477f0b5ee81a16fad7b227707569106b8f4641f696a6562e4695e239  
gen7/results/afk-gen18-200ms.json · # time 200ms seed 3551000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · {'strong': [32, 8, 24], 'random': [35, 0, 29]} · ff3113659dca65fea2d6b5943f2e41a9e724b235801057e5fe3947b0550e112c  
gen7/results/afk-gen18-50ms.json · # time 50ms seed 3550005000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · {'random': [134, 4, 118], 'strong': [135, 10, 111]} · f2aac92342f608b78325f3f56b7e5b503d707ecf8e6ff434019a0eb8cdfc0d8f  
gen7/results/afk-gen18-anchor-gen15.json · # time 50ms seed 3552000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'random': [69, 3, 56], 'strong': [80, 4, 44]} · 2304f94d3a732483b243d18c2cb67f13c7e12cc892d2c8a446eb6f63b3f1a97e  
gen7/results/afk-gen18-late-vs-merit.json · # time 50ms seed 3553000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 195a7826ff0269826257777f867f70ac2b5860d708af16e4f6dc12542dd01d29 · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'random': [124, 1, 131], 'strong': [121, 16, 119]} · a094b2c1c394f46be7432fdb21a93a5912bb9aa3169564135b0e19a4f4af9964  
gen7/results/afk-wdl15-b20.json · # time 50ms seed 2700000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 08ce96917cb7be0b9401548018d40113c20846b76eee9f185c4b770091ca47d5 · 821e07c4ae62394263b59f028369f0f006aafabe064c79b4c7b17e35cd650e6e · {'random': [138, 5, 113], 'strong': [137, 14, 105]} · 63189291736f2a1bfd45967fba772027ee45fa96c105b904ee7d98e2d65a7d02  
gen7/results/afk-wdl15-formal-50ms.json · # time 50ms seed 2710000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 08ce96917cb7be0b9401548018d40113c20846b76eee9f185c4b770091ca47d5 · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'random': [65, 1, 62], 'strong': [68, 9, 51]} · 87a4b2c3dc4c88e0fa63e92745899cab19dd0f1c47d29222d40d3c95bc5be808  
gen7/results/agy-gen18-s090-vs-ep1.json · # time 50ms seed 3590001000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · f5d8a5a5ac3ebcd31c26016ee9ebb68425128470276d9af4ebe9276af9f7a243 · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'random': [62, 0, 66], 'strong': [57, 7, 64]} · 441b4a4fc7b5e1dbaef4a177133d64d6cf6a1d1f8abe3443af3658fa8e405eb8  
gen7/results/agy-gen19-armB-vs-armA.json · # time 50ms seed 3603001000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 79d02d9de4cc2085dd0f338120aa6929ad472be238deddebecd4c5501bfaba10 · 8b96f4518fc0e0f32ef209c53f094ac612bef8d6831f204ac8b1eb594da7e032 · {'strong': [114, 22, 120], 'random': [126, 0, 130]} · da9e35804a6c0e28cca684b2fa190c17b12157b87187fd521d2c9096196af5b3  
gen7/results/agy-gen19-formal-50ms.json · # time 50ms seed 3600003000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 8b96f4518fc0e0f32ef209c53f094ac612bef8d6831f204ac8b1eb594da7e032 · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'strong': [125, 27, 104], 'random': [132, 1, 123]} · f91df7505cb15a4b64d44cd447ee3cf0b0e6f07de039d7ae2a4c8974318c89a6  
gen7/results/agy-gen20-formal-200ms.json · # time 200ms seed 3651000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 7e310849d6c32a09a6093409bb89d4ca3456581e3cc63ebffd0a4ff22e744b1b · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'random': [31, 0, 33], 'strong': [26, 4, 34]} · 782026c8dbb98471b2ab7ed4f2644a2ddca1c0f8f11f24fdfda9478b46729652  
gen7/results/agy-gen20-formal-50ms.json · # time 50ms seed 3650001000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 7e310849d6c32a09a6093409bb89d4ca3456581e3cc63ebffd0a4ff22e744b1b · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'strong': [129, 27, 100], 'random': [135, 4, 117]} · 3e2e5452d1e55dc1a144a724e6bec96c71e5ea7229eafdeb5e6d0e7f1eea25e0  
gen7/results/g21p-g18-vs-g15-200ms.json · # time 200ms seed 3710001000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [44, 4, 16], 'random': [32, 2, 30]} · b4dacd3ec5bb692e61ad39713d6b87d3b6242d4cb18bbadaecde7e5aabe49b90  
gen7/results/g21p-g20-wdl05-vs-g18-200ms.json · # time 200ms seed 3710005000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 4080e68cc048d9879ccd05669f8efff47712c35339b47fb8ceffa9bca52737c7 · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'strong': [34, 8, 22], 'random': [27, 1, 36]} · 0ea900d7be3cdb8eaf4ed5dbe52fa7fa378136f8145832adaf4ef9a22aec075c  
gen7/results/g21p-g20-wdl05-vs-g18-50ms.json · # time 50ms seed 3710007000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 4080e68cc048d9879ccd05669f8efff47712c35339b47fb8ceffa9bca52737c7 · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'strong': [120, 23, 113], 'random': [123, 9, 124]} · 82e7a3627194cbcb1b2791d5eead8c08dd9f255712a9b86116b1f5f9054b0036  
gen7/results/g21p-g20-wdl05-vs-wdl15-200ms.json · # time 200ms seed 3710003000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 4080e68cc048d9879ccd05669f8efff47712c35339b47fb8ceffa9bca52737c7 · 7e310849d6c32a09a6093409bb89d4ca3456581e3cc63ebffd0a4ff22e744b1b · {'strong': [26, 5, 33], 'random': [33, 1, 30]} · cb6f3e1777314dcd256e7568b292dfcdc0d576d7aa4ab0c3989ac47d37fcfb9e  
gen7/results/g21p-g20-wdl05-vs-wdl15-50ms.json · # time 50ms seed 3710002000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 4080e68cc048d9879ccd05669f8efff47712c35339b47fb8ceffa9bca52737c7 · 7e310849d6c32a09a6093409bb89d4ca3456581e3cc63ebffd0a4ff22e744b1b · {'strong': [110, 13, 133], 'random': [122, 3, 131]} · d90d3983f3f9455861ca345f4e29ef1b33edcdcb79361ba0d3f557e07858e2bd  
gen7/results/gen15-200ms-b1-vs-base.json · # time 200ms seed 1371000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · 58ce183a490b2c4fd52757bebf8550799fa93cfea11bac92fadfd432524f2ce0 · {'strong': [43, 2, 19], 'random': [37, 1, 26]} · 353d8ffc8f9fbc9aaafe39b164163371e1720cdaf3234e48c5927f3114706048  
gen7/results/gen15-50ms-b1-vs-base.json · # time 50ms seed 1351000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · 58ce183a490b2c4fd52757bebf8550799fa93cfea11bac92fadfd432524f2ce0 · {'strong': [68, 9, 51], 'random': [72, 2, 54]} · 47a3e6ff1a9fabac5441a08ba0f09fcde005c715d4beeddcc6c7eeac82202732  
gen7/results/gen15-50ms-b1-vs-gen3.json · # time 50ms seed 1351000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · 776e8d0718457b18d2e6b15190498a45f3a89c4ef223098e4bcf9cb36da5d7fb · {'strong': [119, 2, 7], 'random': [113, 1, 14]} · 3a27e0c5854e6a5805c266e619e8f22efaedba73f387830047374876d195a6ca  
gen7/results/gen16-b20-hinge-B6-50ms.json · # time 50ms seed 2581002000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 821e07c4ae62394263b59f028369f0f006aafabe064c79b4c7b17e35cd650e6e · 896d19a9dd9f5b762a8b4e629b37a7c2f7ab91a1eab7966b4939c1c8ab0abb33 · {'strong': [127, 16, 113], 'random': [130, 7, 119]} · fcbd38eef2caaadfb0c5d1311ef3167d81cbd6347eb6e2634cc8e9eabc7a5ebd  
gen7/results/gen16-b20-hinge-gen15-200ms.json · # time 200ms seed 2585000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 821e07c4ae62394263b59f028369f0f006aafabe064c79b4c7b17e35cd650e6e · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [28, 4, 32], 'random': [34, 0, 30]} · b89e7936b88eb32d35c04051b53cd5e93dbf85c39de394b50f4d5af34983ba11  
gen7/results/gen16-b20-hinge-gen15-50ms.json · # time 50ms seed 2583000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 821e07c4ae62394263b59f028369f0f006aafabe064c79b4c7b17e35cd650e6e · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [66, 5, 57], 'random': [69, 1, 58]} · ce351e04607b51aa2079ab361b199c48fc2e0093b0eab17699b10d370a201765  
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-200ms.json · # time 200ms seed 3715200000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · abc2f90d5c005b4c88fc9bb90888415033a7cad630be2fb2bb8b4cb7629c0cae · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [33, 6, 25], 'random': [33, 3, 28]} · 1ef49ad476fdbc40293aabac4cdcaffda4eec981cda02d452d20fad603954396  
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-50ms.json · # time 50ms seed 3715053000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · abc2f90d5c005b4c88fc9bb90888415033a7cad630be2fb2bb8b4cb7629c0cae · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [151, 18, 87], 'random': [133, 2, 121]} · f7b7e83dce5ba39b746d4e8bf18bae50cb89a034e30319e8bef408d30df1c611  
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-200ms.json · # time 200ms seed 3717202000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · abc2f90d5c005b4c88fc9bb90888415033a7cad630be2fb2bb8b4cb7629c0cae · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · {'random': [30, 1, 33], 'strong': [31, 7, 26]} · 17415ac51e9520514daf1f74ce976b009850465a7cc756c7b3ab8d9fb0dee8d4  
gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-50ms.json · # time 50ms seed 3717057000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · abc2f90d5c005b4c88fc9bb90888415033a7cad630be2fb2bb8b4cb7629c0cae · 3c07aaec1cff1cafa9732898ae25293e8d9b0dad1577743e57e02a8ccf5097bd · {'random': [121, 1, 134], 'strong': [96, 28, 132]} · 5465885a19c5933bd0454e40a5eebdb2c7d48d9bb22db3e400076d699155e1d2  
gen7/results/gen16-wall-B-vs-A-200ms.json · # time 200ms seed 2534000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 896d19a9dd9f5b762a8b4e629b37a7c2f7ab91a1eab7966b4939c1c8ab0abb33 · cbaec067c6f14430af72bb3db4474159f44e0b4491ec1c8f65fff9ca9c5fa367 · {'random': [32, 1, 31], 'strong': [31, 4, 29]} · 594cf39d9a5222fa569cc56216f6128d630ed920524c1ede205a07b80267c65a  
gen7/results/gen16-wall-B-vs-A-50ms.json · # time 50ms seed 2531000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 896d19a9dd9f5b762a8b4e629b37a7c2f7ab91a1eab7966b4939c1c8ab0abb33 · cbaec067c6f14430af72bb3db4474159f44e0b4491ec1c8f65fff9ca9c5fa367 · {'strong': [125, 20, 111], 'random': [132, 3, 121]} · 8cd815598e87fad58eedc06692739c8b21307d8d550ac8c4a2a451799157d625  
gen7/results/gen21-cosine-ep10-screen-50ms.json · # time 50ms seed 3842009000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 0e5d49ee18e4a1684583dea8e1e50ca0dbffd8f27d5ffdb078515ac9e7090868 · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'random': [64, 5, 59], 'strong': [62, 11, 55]} · d5bbf1135b7fd20eab8a0b18cc5ad48a8f7068e7676d8d313a2b1cdc1cb153e2  
gen7/results/gen21-cosine-ep15-screen-50ms.json · # time 50ms seed 3843007000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 39c8dc58a19ff228fcfe0fdea5530fe8ae805a9537f1068b9a7f1500dfdeb9f3 · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'random': [58, 4, 66], 'strong': [60, 7, 61]} · b993afbda0c4bd7ada0e6811046aa62014cfca8334487078cb940f27a658f2ca  
gen7/results/gen21-cosine-ep6-formal-200ms.json · # time 200ms seed 3848000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 67e4556ffa02220acefcec99f202b39c4784c5487e297961e099292e8926066e · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'strong': [29, 2, 33], 'random': [34, 2, 28]} · 7cdb726089d95a37564645a64aa49ac4be1ac09427c7c839e7deb8e81136dcca  
gen7/results/gen21-cosine-ep6-formal-50ms.json · # time 50ms seed 3847003000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 67e4556ffa02220acefcec99f202b39c4784c5487e297961e099292e8926066e · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'random': [132, 7, 117], 'strong': [123, 12, 121]} · be2f69dea07d17df35d49e11e43992894531fc60e02cab3dc81f11895d1348dc  
gen7/results/gen21-cosine-ep6-screen-50ms.json · # time 50ms seed 3841000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 67e4556ffa02220acefcec99f202b39c4784c5487e297961e099292e8926066e · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'random': [73, 1, 54], 'strong': [65, 6, 57]} · 061df83143a355eb3d44b6ab85e675adcf9e5f2160983d143325e2df8ce878fc  
gen7/results/gv2-gen21-200.json · # time 200ms seed 4041000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'strong': [33, 6, 25], 'random': [36, 1, 27]} · ea9a91d1002d7290fbb31e522f93b0f4f309aa9f042b9298ac1f4e09fcd8b02f  
gen7/results/gv2-gen21-50.json · # time 50ms seed 4040006000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'strong': [131, 10, 115], 'random': [139, 2, 115]} · 96758b9bb652e3bca7c77d76ef5dba5e43406e69daa0ef46163017472c176d46  
gen7/results/gv2-gen21-anchor15.json · # time 50ms seed 4070003000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'random': [86, 1, 41], 'strong': [81, 3, 44]} · 6811af4775b7ca11e4b7beacedfd08ab6b44eda35dca82ba6ed8f769778a05de  
gen7/results/gv2-gen21-ep3-vs-ep1.json · # time 50ms seed 4010000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · cf3d33c40d7c25115384d2d80158fe395933beb7c98d8f2d68545e8f343417a5 · {'random': [134, 5, 117], 'strong': [139, 16, 101]} · 8b228b08ffb23c082ea334bbb3772cda90e08a7019cf1617a2e403de6d1f533a  
gen7/results/gv2-wide-h16-200.json · # time 200ms seed 3981000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 7a7faba03291e03b1000fe06705e516c1cf17aec3f30ae87ca8f1f30ccb7076a · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'random': [34, 2, 28], 'strong': [24, 9, 31]} · c2df37a4c4435d5328be4e76ce0b373e63db2ccee942d7d2b081ce6e4c6d69a5  
gen7/results/gv2-wide-h16-50.json · # time 50ms seed 3980000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 7a7faba03291e03b1000fe06705e516c1cf17aec3f30ae87ca8f1f30ccb7076a · b260a0095bb4c37ee05c472cb09642a09bea07c6cf943db5445684cc906f20db · {'strong': [116, 14, 126], 'random': [114, 2, 140]} · e0867152d10fe314ced364145f1772a897eabe9cd49d921aa5ad5c8faa50ef53  
gen7/results/overnight-gen22-25/final/anchor15-200/match.json · # time 200ms seed 815000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91 · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'strong': [46, 5, 13], 'random': [38, 2, 24]} · d54ea14d1922b5dfe966781688650f94329884daca5fc2ef72eda19d995839ea  
gen7/results/overnight-gen22-25/gen22/formal50/match.json · # time 50ms seed 710002000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 767fcbeec7303953fabbdbbc350e7727853ea1fb73fda53f863fe1fb995f7eed · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'strong': [135, 16, 105], 'random': [120, 4, 132]} · 5d4a0b5448bd38d87af333edb3290ee5c69b10d3ec204e833161712029e07046  
gen7/results/overnight-gen22-25/gen23/anchor15-50/match.json · # time 50ms seed 733002000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'random': [74, 0, 54], 'strong': [95, 3, 30]} · 5a8f122928641c292f39fc4e4929aab21b2e2467ce0ccfe8f8b94979a86990da  
gen7/results/overnight-gen22-25/gen23/formal200/match.json · # time 200ms seed 731000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'random': [36, 0, 28], 'strong': [38, 4, 22]} · 64f217c011dddc571879f057e33fdeb9d10572d37cd27dc0ca1fb1b6c89cd31c  
gen7/results/overnight-gen22-25/gen23/formal50/match.json · # time 50ms seed 730003000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f · e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16 · {'strong': [136, 19, 101], 'random': [135, 1, 120]} · effeb401ffdd72473646e74f22cc980260b19a65f022d02998af99c88f728fb3  
gen7/results/overnight-gen22-25/gen24/anchor15-50/match.json · # time 50ms seed 753000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91 · 9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7 · {'random': [76, 3, 49], 'strong': [91, 6, 31]} · 1d4d83e8fe7fe4c94672d704c890e63fd926fb7ae7f24214cd4bb94a51356e33  
gen7/results/overnight-gen22-25/gen24/formal200/match.json · # time 200ms seed 751001000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91 · 93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f · {'strong': [29, 7, 28], 'random': [36, 2, 26]} · 5a06dc7be5d8d68412cc9d1f55f47525379727a0057c85e9235fd3a23c80bc08  
gen7/results/overnight-gen22-25/gen24/formal50/match.json · # time 50ms seed 750005000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91 · 93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f · {'strong': [132, 18, 106], 'random': [132, 9, 115]} · db549d57178511833e783041b4fe324a560a333aab3d910a8de9c25928f05938  
gen7/results/overnight-gen22-25/gen25/formal50/match.json · # time 50ms seed 770000000 elo 0 10 mode fixed audit-every 1 (pair color points flagged flag-us moves:index/us) · 23cb6f26ba7e63d31017cfc662fae115f6a44a924591efb1445e5cd90edbc25f · e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91 · {'strong': [115, 24, 117], 'random': [128, 7, 121]} · 5d313fc521abf84aec202447bace2b602a83998c91903a2282fa96ac71922b52  
落盘原始赛果回执 52 份。重复引用的 summary/result/state 未重复计数。合并长考灰区的派生回执如下。
gen7/results/overnight-gen22-25/gen22/result.json，promoted=False，teacher=e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16，model=767fcbeec7303953fabbdbbc350e7727853ea1fb73fda53f863fe1fb995f7eed，combined200=null。
gen7/results/overnight-gen22-25/gen23/result.json，promoted=True，teacher=e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16，model=93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f，combined200={"n": 128, "wdl": [74, 4, 50], "score": 0.59375, "by_layout": {"random": [36, 0, 28], "strong": [38, 4, 22]}, "promote": true}。
gen7/results/overnight-gen22-25/gen24/result.json，promoted=True，teacher=93d14a7db5682a53f066ac7958df4d5d5b15b5f3cfe3f8b939fc5238111dcb7f，model=e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91，combined200={"n": 128, "wdl": [65, 9, 54], "score": 0.54296875, "by_layout": {"random": [36, 2, 26], "strong": [29, 7, 28]}, "promote": true}。
gen7/results/overnight-gen22-25/gen25/result.json，promoted=False，teacher=e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91，model=23cb6f26ba7e63d31017cfc662fae115f6a44a924591efb1445e5cd90edbc25f，combined200=null。
Gen 25 总控收官回执 gen7/results/overnight-gen22-25/complete.json，冠军 e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91；此时本地 candidate 实读 e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91。

## 6　硬编码、条件分支与默认值

下列四份源文件逐行、原样列全。包括实际走到的分支、未启用分支、回退和自检模拟；配置范围以各代 fit、recipe、比赛回执区分。
golden_sample.py:30–58 只有复用回执且 .raw/.tsv 同存才提前返回；恢复分支验字节/磁盘标志；普通分支可 unlink 旧 raw/tsv；61–84 pilot 默认为真，Gen 22–25 调用显式 pilot=False、retain_prepared=True。114–120 旧池 rows 只追加存在的路径，TSV 另走强校验。
run_gen22_25_overnight.py:64–79 缺失、异常或未晋级余弦回执兜底 3 轮；104–122 可用低于 5 GiB 时依序删 Gen 18–20 白名单，低于 3 GiB 抛错；258–274 灰区追加；326–346 只在 50ms 配对下界>0.5 后打 200ms，长考过线才发版；445 起连续两代未过线才停，旧版第一代失败后仍可用同教师再采。以上是历史运行规则。
gen13_train_b1.py:310–340 的 CLI 默认值逐个见下；训练实际使用 last_epoch，494–495 的搜索扣分与 merit 仍计算和记录，506 前后的分支决定它们不参与选轮。warm start 的 effective_min_epochs=max(min_epochs,epochs)；选轮、WDL 温度、epoch_rows、scratch、选尾轮与额外导出分支均见原文。
gen21_sample.cpp:12 校验 argc==11；参数依次为时间、局数、种子、教师、四配额、raw、tsv。推进/标签节点、工作线程、chance/gap/limit、强阵尾段、磁盘下限均不从 CLI 读取。
gen13_train_b1.py:26–30 与 80–82 直接执行 STE，前向限幅与导出整数允许负端不完全相同；训练结束用 C++ 80,000 局面复算离散推理结果。其余静默行为：已有合格文件/回执可跳过采样、分片、训练或整代；gen13_train_b1.py:598–604 只有请求 late_wdl_out 时 fit 才另存 seed 和 best_sha256，所以常规报告种子交叉取自生成命令，权重另取 test.json 核对。Gen 22–25 的 pilot=False；不会每代重跑 1,000 局 pilot。旧赛场 fixed 有 LLR 输出但用固定盘数/配对 CI 决策。Chrome 超时路径见 afk_release.py:50–90，pending 和有断言失败的错误分别处理。
运行参数回执：{"epochs": 3, "initial_champion": "e954614a9c06571674f0cad88680bd57930e5964fe38b14b92b2e14ac5dc8a16"}

### Gen 22–25 报告中实际训练命令原文


```text
2026-12-05 02:08:24 训练命令 /opt/homebrew/opt/python@3.14/bin/python3.14 -Bu '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen13_train_b1.py' --arch crelu --base-arch crelu --init '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/teacher.nnue' --base '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/teacher.nnue' --train '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/split-train.rows' --val '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/split-val.rows' --holdout '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/test64.rows' --holdout-tsv '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/hold64.tsv' --tag '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/overnight-gen22' --out '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/student.nnue' --fit-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/fit.json' --test-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/test.json' --seed 2200321 --wdl-weight 0.15 --epochs 3 --min-epochs 3 --min-lr 0.000004 --selection-mode last_epoch
2026-12-05 04:50:54 训练命令 /opt/homebrew/opt/python@3.14/bin/python3.14 -Bu '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen13_train_b1.py' --arch crelu --base-arch crelu --init '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/teacher.nnue' --base '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/teacher.nnue' --train '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/split-train.rows' --val '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/split-val.rows' --holdout '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/test64.rows' --holdout-tsv '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/hold64.tsv' --tag '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/overnight-gen23' --out '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/student.nnue' --fit-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/fit.json' --test-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/test.json' --seed 2300321 --wdl-weight 0.15 --epochs 3 --min-epochs 3 --min-lr 0.000004 --selection-mode last_epoch
2026-12-05 07:51:18 训练命令 /opt/homebrew/opt/python@3.14/bin/python3.14 -Bu '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen13_train_b1.py' --arch crelu --base-arch crelu --init '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/teacher.nnue' --base '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/teacher.nnue' --train '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/split-train.rows' --val '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/split-val.rows' --holdout '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/test64.rows' --holdout-tsv '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/hold64.tsv' --tag '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/overnight-gen24' --out '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/student.nnue' --fit-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/fit.json' --test-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/test.json' --seed 2400321 --wdl-weight 0.15 --epochs 3 --min-epochs 3 --min-lr 0.000004 --selection-mode last_epoch
2026-12-05 10:54:48 训练命令 /opt/homebrew/opt/python@3.14/bin/python3.14 -Bu '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen13_train_b1.py' --arch crelu --base-arch crelu --init '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/teacher.nnue' --base '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/teacher.nnue' --train '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/split-train.rows' --val '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/split-val.rows' --holdout '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/test64.rows' --holdout-tsv '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/hold64.tsv' --tag '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/overnight-gen25' --out '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/student.nnue' --fit-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/fit.json' --test-json '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/test.json' --seed 2500321 --wdl-weight 0.15 --epochs 3 --min-epochs 3 --min-lr 0.000004 --selection-mode last_epoch
```


### gen7/golden_sample.py · L1–L170


```text
   1  """Four bounded production shards. Keep completed rows even when the harvest is short."""
   2  import json
   3  import math
   4  import os
   5  from pathlib import Path
   6  import shutil
   7  import subprocess
   8  import time
   9  
  10  import numpy as np
  11  import afk_release as rel
  12  import afk_stages as st
  13  from gen13_train_b1 import read_rows
  14  from run_gen21_pipeline import count_alive, bucket5
  15  
  16  ROOT, B, R = st.ROOT, st.B, st.R
  17  OUT = R/'golden-v2'
  18  PUSH = R/'gen21-push'
  19  DIR = OUT/'gen21'
  20  GOAL = np.array([1491000,1349000,355000,355000])
  21  FLOOR = int(3.2*2**30)
  22  
  23  
  24  def space(required=0):
  25      free=shutil.disk_usage(ROOT).free
  26      if free <= FLOOR+required:
  27          raise RuntimeError(f'insufficient disk: {free} bytes; reserve {FLOOR}, operation {required}')
  28  
  29  
  30  def sample(bin_path,base,seconds,max_games,seed,teacher,targets,*,preserve_existing=False):
  31      from post25_sampling import require_eligible_teacher
  32      raw,tsv,info,log=[base.with_suffix(s) for s in ('.raw','.tsv','.sampler.json','.log')]
  33      if info.exists() and raw.exists() and tsv.exists():
  34          return rel.read(info)
  35      # Interrupted after rename but before recording stats: recover the committed output.
  36      if raw.exists() and tsv.exists() and log.exists():
  37          last=log.read_text().splitlines()[-1:]
  38          if last and last[0].startswith('{'):
  39              rec=json.loads(last[0])
  40              assert raw.stat().st_size==48*sum(rec['buckets5']) and not rec['disk_stop']
  41              rel.dump(info,rec)
  42              return rec
  43      require_eligible_teacher(R,teacher)
  44      if preserve_existing:
  45          if raw.exists() or tsv.exists():
  46              raise RuntimeError(f'分片提交不完整，已保留原文件 {base}')
  47      else:
  48          for f in (raw,tsv): f.unlink(missing_ok=True)
  49      space(sum(targets)*48+32*2**20 if max_games!=1000 else 20*2**20)
  50      start=time.monotonic()
  51      with log.open('w') as out:
  52          subprocess.run([bin_path,str(seconds),str(max_games),str(seed),teacher,*map(str,targets),raw,tsv],
  53                         cwd=ROOT,stdout=out,stderr=subprocess.STDOUT,check=True)
  54      rec=json.loads(log.read_text().splitlines()[-1])
  55      rec.update(seconds=round(time.monotonic()-start,3), seed=seed)
  56      assert raw.stat().st_size==48*sum(rec['buckets5']) and rec['referee_errors']==0
  57      rel.dump(info,rec)
  58      return rec
  59  
  60  
  61  def produce(teacher,width,note,*,directory=None,seed_base=4120000000,history_tsv=(),
  62              history_rows=(),book_receipts=(),pilot=True,retain_prepared=False):
  63      directory = DIR if directory is None else directory
  64      directory.mkdir(exist_ok=True)
  65      bin_path=B/f'golden-h{width}-sampler'
  66      bench=directory/'pilot'
  67      pilot_tsv=[]
  68      if pilot:
  69          pilot_tsv=[bench.with_suffix('.tsv')]
  70          pilot_file=directory/'pilot-summary.json'
  71          if not pilot_file.exists():
  72              pilot_data=sample(bin_path,bench,600,1000,4100000000,teacher,[20000]*4)
  73              assert pilot_data['games']==1000
  74              counts=np.array(pilot_data['buckets5'])
  75              # If interrupted after the pilot rename, retrieve actual runtime from the saved receipt.
  76              elapsed=pilot_data['seconds']
  77              rates=counts/elapsed
  78              pooled=np.array([*rates[:3],sum(rates[3:])])
  79              estimate=round(float(max(GOAL/pooled))/60,1) if np.all(pooled>0) else None
  80              rel.dump(pilot_file,dict(**pilot_data,rows_per_second=rates.tolist(),estimate_minutes=estimate))
  81          pilot_data=rel.read(pilot_file)
  82          note(f"1,000 盘试采用时 {pilot_data['seconds']} 秒；五细档 {pilot_data['buckets5']}，条/秒 "
  83               f"{[round(x,2) for x in pilot_data['rows_per_second']]}；按自然产率推算满额 {pilot_data['estimate_minutes']} 分钟（未计去重）。")
  84          bench.with_suffix('.raw').unlink(missing_ok=True)
  85      prev=[]
  86      total=np.zeros(4,dtype='i8')
  87      schedule=directory/'sampling-clock.json'
  88      if not schedule.exists():
  89          rel.dump(schedule,dict(start=time.time(),teacher=st.ro.sha(teacher),shards={}))
  90      clock=rel.read(schedule)
  91      assert clock['teacher']==st.ro.sha(teacher)
  92      groupfile=directory/'formal-history.tsv'
  93      with groupfile.open('w') as f:
  94          for meta in [*sorted(st.GROUP_DIR.glob('*.json')), *book_receipts]:
  95              for g in rel.read(meta)['groups']: f.write(f'0 {g} 0 1\n')
  96      for i in range(4):
  97          base=directory/f'sample-{i:02}'
  98          raw,tsv,rows,info=[base.with_suffix(s) for s in ('.raw','.tsv','.rows','.json')]
  99          if not (rows.exists() and info.exists()):
 100              slot=clock['shards'].setdefault(str(i),time.time())
 101              rel.dump(schedule,clock)
 102              # Budget includes time spent preparing earlier shards; leave time to close files.
 103              seconds=min(2250,math.floor(min(slot+2250,clock['start']+9000)-time.time())-1)
 104              need=np.maximum(0,GOAL-total)
 105              quotas=(need+3-i)//(4-i)
 106              if seconds<=0 and not raw.exists():
 107                  note(f'分片 {i+1} 已到时间上限，使用前面已落盘的样本。')
 108                  continue
 109              targets=[int(q+max(240,q//60)) if q else 0 for q in quotas]
 110              note(f'分片 {i+1}/4，采样上限 {max(0,seconds)} 秒，净目标 {quotas.tolist()}。')
 111              rec=sample(bin_path,base,max(1,seconds),1000000,seed_base+i*2000000,teacher,targets,
 112                         preserve_existing=retain_prepared)
 113              assert not rec['disk_stop'] and rec['referee_errors']==0 and sum(rec['buckets5'])*48==raw.stat().st_size
 114              prior_shards=[s.with_suffix('.tsv') for s in prev]
 115              old_rows=[s for s in (st.OUT/'gen18/train.rows',st.OUT/'gen19/train.rows',st.OUT/'gen20/train.rows') if s.exists()]
 116              space(raw.stat().st_size*2+16*2**20)
 117              prefix=directory/f'prepared-{i}'
 118              args=[B/'gen10-prepare',raw,tsv,prefix,'single',st.D/'val64.rows',st.D/'test64.rows',
 119                    PUSH/'test-end16.rows',*old_rows,*history_rows,*prev,'--exclude-tsv',*st.history_ts(),PUSH/'end16.tsv',
 120                    *pilot_tsv,groupfile,*history_tsv,*prior_shards]
 121              prepared=json.loads(subprocess.check_output(args,cwd=ROOT,text=True))
 122              source=prefix.with_suffix('.rows')
 123              kept=np.zeros(4,dtype='i8')
 124              # Reserve room for every available <=11 sample before selecting 12-16.
 125              thin=0
 126              with source.open('rb') as f:
 127                  while blk:=f.read(48*16384):
 128                      thin+=int(np.count_nonzero(count_alive(np.frombuffer(blk,'u1').reshape(-1,48))<=11))
 129              medium_room=max(0,int(quotas[3])-thin)
 130              remaining_medium=medium_room
 131              with source.open('rb') as f,rows.with_suffix('.rows.part').open('wb') as out:
 132                  while blk:=f.read(48*16384):
 133                      a=np.frombuffer(blk,'u1').reshape(-1,48)
 134                      b=bucket5(count_alive(a))
 135                      keep=np.zeros(len(a),bool)
 136                      for sub in (4,3,2,1,0):
 137                          k=min(3,sub)
 138                          n=int(quotas[k]-kept[k])
 139                          if sub==3: n=min(n,remaining_medium)
 140                          ix=np.flatnonzero(b==sub)[:n]
 141                          keep[ix]=True
 142                          kept[k]+=len(ix)
 143                          if sub==3: remaining_medium-=len(ix)
 144                      out.write(a[keep].tobytes())
 145                  out.flush();os.fsync(out.fileno())
 146              rows.with_suffix('.rows.part').replace(rows)
 147              rel.dump(info,dict(rows=kept.tolist(),games=rec['games'],seconds=rec.get('seconds'),
 148                                 prepared=prepared,bytes=rows.stat().st_size))
 149              raw.unlink()
 150              if not retain_prepared:
 151                  source.unlink()
 152          item=rel.read(info)
 153          assert rows.stat().st_size==sum(item['rows'])*48
 154          if raw.exists():
 155              raw.unlink()  # A previous run may have stopped just after the packed receipt.
 156          total+=item['rows'];prev.append(rows)
 157          note(f"分片 {i+1} 已转 rows，{item['games']:,} 盘，净留 {item['rows']}，累计 {total.tolist()}。")
 158      assert len(prev)>0 and sum(total)>0 and np.all(total<=GOAL)
 159      train=directory/'train.rows'
 160      if not train.exists():
 161          space(int(total.sum())*48+8*2**20)
 162          part=train.with_suffix('.rows.part')
 163          with part.open('wb') as out:
 164              for path in prev:
 165                  with path.open('rb') as f:shutil.copyfileobj(f,out,2**20)
 166              out.flush();os.fsync(out.fileno())
 167          part.replace(train)
 168      assert train.stat().st_size==int(total.sum())*48
 169      note(f'正式池 {total.sum():,} 条，四档 {total.tolist()}；距目标 {(GOAL-total).tolist()}。')
 170      return int(total.sum())
```


### gen7/run_gen22_25_overnight.py · L1–L508


```text
   1  """Offline Gen 22–25 continuation of Golden V2, serialized behind the Gen 21 sweep."""
   2  import argparse
   3  import fcntl
   4  import hashlib
   5  import io
   6  import json
   7  import os
   8  from pathlib import Path
   9  import random
  10  import shlex
  11  import shutil
  12  import subprocess
  13  import sys
  14  import time
  15  import traceback
  16  from unittest.mock import patch
  17  
  18  ROOT = Path(__file__).resolve().parents[1]
  19  R, B = ROOT / 'gen7/results', ROOT / 'build'
  20  OUT = R / 'overnight-gen22-25'
  21  REPORT = OUT / 'OVERNIGHT_GEN22_25_REPORT.md'
  22  G21, PURE = R / 'golden-v2/gen21', R / 'gen16-pure-control'
  23  COSINE = R / 'gen21-cosine'
  24  HOLD = R / 'gen16-wall'
  25  END = R / 'gen21-push'
  26  GEN15 = R / 'gen15-b1-64.nnue'
  27  ACTIVE = R / 'candidate.nnue'
  28  ARENA = B / 'gv2-gen21-50-arena'
  29  BOOK_NAME = 'gv2-gen21-50-openings.txt'  # Hard-coded relative name in this compiled arena.
  30  MASK = (1 << 64) - 1
  31  PIDS = (14961, 35568)
  32  GENERATIONS = range(22, 26)
  33  
  34  
  35  def read(path):
  36      return json.loads(path.read_text())
  37  
  38  
  39  def save(path, obj):
  40      temp = path.with_suffix(path.suffix + '.part')
  41      temp.write_text(json.dumps(obj, ensure_ascii=False, indent=2, allow_nan=False) + '\n')
  42      temp.replace(path)
  43  
  44  
  45  def digest(path):
  46      return hashlib.sha256(path.read_bytes()).hexdigest()
  47  
  48  
  49  def note(message):
  50      line = time.strftime('%F %T') + ' ' + message
  51      print(line, flush=True)
  52      with REPORT.open('a') as stream:
  53          stream.write('\n' + line + '\n')
  54          stream.flush()
  55  
  56  
  57  def popup(message):
  58      subprocess.run(['/usr/bin/osascript', '-e', 'on run argv', '-e',
  59                      'display dialog (item 1 of argv) with title "明棋 Gen 22–25" buttons {"好"} default button 1 giving up after 180',
  60                      '-e', 'end run', message], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
  61                     timeout=195, check=False)
  62  
  63  
  64  def recipe(path, live, warn, reader=read):
  65      try:
  66          r = reader(path)
  67          if not isinstance(r, dict) or type(r.get('promoted')) is not bool:
  68              raise ValueError('缺失有效 promoted 字段')
  69          if not r['promoted']:
  70              return 3
  71          n = r.get('finalist')
  72          pub = r.get('publication')
  73          if (type(n) is not int or n not in (6, 10, 15) or not isinstance(pub, dict)
  74                  or pub.get('weights') != live or pub.get('qa') != 'passed'):
  75              raise ValueError('晋级轮次或权重 SHA 与现役不一致')
  76          return n
  77      except (OSError, ValueError, TypeError) as err:
  78          warn(f'余弦回执不可用，采用 3 轮及当前现役权重。{err}')
  79          return 3
  80  
  81  
  82  def train_command(d, n, epochs):
  83      return list(map(str, [sys.executable, '-Bu', ROOT/'gen7/gen13_train_b1.py',
  84          '--arch','crelu','--base-arch','crelu','--init',d/'teacher.nnue','--base',d/'teacher.nnue',
  85          '--train',d/'split-train.rows','--val',d/'split-val.rows','--holdout',HOLD/'test64.rows',
  86          '--holdout-tsv',HOLD/'hold64.tsv','--tag',d/f'overnight-gen{n}',
  87          '--out',d/'student.nnue','--fit-json',d/'fit.json','--test-json',d/'test.json',
  88          '--seed',n*100000+321,'--wdl-weight','0.15','--epochs',epochs,'--min-epochs',epochs,
  89          '--min-lr','0.000004','--selection-mode','last_epoch']))
  90  
  91  
  92  def wait_for_jobs():
  93      for pid in PIDS:
  94          while True:
  95              try:
  96                  os.kill(pid, 0)
  97                  if os.getpgid(pid) != pid:
  98                      break
  99              except ProcessLookupError:
 100                  break
 101              time.sleep(15)
 102  
 103  
 104  def disk_check(n):
 105      def free():
 106          return shutil.disk_usage(ROOT).free / 2**30
 107  
 108      if free() < 5:
 109          for old in (18, 19, 20):
 110              if old >= n-2:
 111                  continue
 112              path = R / f'afk-gen16-20/gen{old}'
 113              for name in ('train.rows','split-train.rows','split-val.rows'):
 114                  target = path / name
 115                  if target.is_file() and not target.is_symlink():
 116                      target.unlink()
 117                      note(f'低磁盘清理 {target.relative_to(ROOT)}，余量 {free():.2f} GiB。')
 118                      if free() >= 5:
 119                          return
 120      if free() < 3:
 121          raise RuntimeError(f'磁盘余量 {free():.2f} GiB，安全停止')
 122  
 123  
 124  def mix(v):
 125      v = (v + 0x9e3779b97f4a7c15) & MASK
 126      v = ((v ^ (v >> 30)) * 0xbf58476d1ce4e5b9) & MASK
 127      v = ((v ^ (v >> 27)) * 0x94d049bb133111eb) & MASK
 128      return v ^ (v >> 31)
 129  
 130  
 131  def swap_indices(seed):
 132      # First two draws of std::mt19937_64. One legal swap per side in the Golden arena.
 133      state = [mix(seed)]
 134      for i in range(1, 158):
 135          x = state[-1]
 136          state.append((6364136223846793005 * (x ^ (x >> 62)) + i) & MASK)
 137      for i in (0, 1):
 138          x = (state[i] & (MASK ^ 0x7fffffff)) | (state[i+1] & 0x7fffffff)
 139          x = state[156+i] ^ (x >> 1) ^ (0xb5026f5aa96619e9 if x & 1 else 0)
 140          x ^= (x >> 29) & 0x5555555555555555
 141          x ^= (x << 17) & 0x71d67fffeda60000
 142          x ^= (x << 37) & 0xfff7eee000000000
 143          yield x ^ (x >> 43)
 144  
 145  
 146  def opening_group(line, seed):
 147      if line == '- -':
 148          signed = map(int, subprocess.check_output([B/'junqi','layout',str(seed)],text=True).split())
 149          board = [v if v >= 0 else 12-v for v in signed]
 150      else:
 151          sides = line.split()
 152          board = [0]*60
 153          def legal(rank, pos):
 154              return ((rank != 1 or pos in (1,3)) and (rank != 11 or pos < 10)
 155                      and (rank != 0 or pos < 25))
 156          for side, roll in enumerate(swap_indices(seed)):
 157              for pos, c in enumerate(sides[side]):
 158                  if c != '.':
 159                      board[59-pos if side else pos] = ord(c)-64+12*side
 160              choices = []
 161              for i in range(30*side,30*side+30):
 162                  for j in range(i+1,30*side+30):
 163                      a,b = board[i],board[j]
 164                      if (a and b and a!=b and legal((a-1)%12,59-j if side else j)
 165                              and legal((b-1)%12,59-i if side else i)):
 166                          choices.append((i,j))
 167              i,j = choices[roll % len(choices)]
 168              board[i],board[j] = board[j],board[i]
 169      if len(board)!=60 or board.count(0)!=10:
 170          raise ValueError('Invalid arena opening')
 171      variants = []
 172      for v in range(4):
 173          key = bytearray(61)
 174          for i,x in enumerate(board):
 175              j = 59-i if v&2 else i
 176              if v&1:
 177                  j += 4-2*(j%5)
 178              key[j] = (1+(x-1)%12+12*(((x-1)//12)^(v>>1))) if x else 0
 179          variants.append(key)
 180      h = 0
 181      for x in min(variants):
 182          h = mix(h^x)
 183      return str(h)
 184  
 185  
 186  def schedule(seed, pairs):
 187      strong = [s for s in (B/'target-openings.txt').read_text().splitlines() if s and s!='- -']
 188      rng = random.Random(seed)
 189      lines = ['- -']*(pairs//2) + [rng.choice(strong) for _ in range(pairs//2)]
 190      rng.shuffle(lines)
 191      return lines, [opening_group(line, seed+i) for i,line in enumerate(lines)]
 192  
 193  
 194  def fresh_book(seed, pairs, excluded, make=schedule):
 195      while seed + pairs < 2**32:
 196          lines, groups = make(seed, pairs)
 197          if len(set(groups)) == pairs and excluded.isdisjoint(groups):
 198              return seed, lines, sorted(groups)
 199          seed += 1000
 200      raise ValueError('No fresh opening seed available')
 201  
 202  
 203  def historical_files():
 204      return [PURE/'sample.tsv', END/'end16.tsv', G21/'pilot.tsv', *sorted(G21.glob('sample-*.tsv')),
 205              *sorted(END.glob('gen21/sample-*.tsv'))]
 206  
 207  
 208  def books():
 209      return [*sorted((R/'afk-gen16-20/books').glob('*.json')),
 210              *sorted((PURE/'arena/gen7/results').glob('*-book.json')),
 211              *sorted(OUT.glob('**/book.json'))]
 212  
 213  
 214  def play(d, phase, model, teacher, ms, games, start_seed):
 215      import afk_stages as st
 216      import run_overnight as ro
 217  
 218      where = d / phase
 219      where.mkdir(exist_ok=True)
 220      path = where/'match.json'
 221      arena_root = where/'arena'
 222      arena_book = arena_root/'gen7/results'/BOOK_NAME
 223      arena_book.parent.mkdir(parents=True,exist_ok=True)
 224      receipt = where/'book.json'
 225      used = set()
 226      for p in books():
 227          if p != receipt:
 228              used.update(read(p)['groups'])
 229      for p in [*st.history_ts(),*historical_files(),*OUT.glob('gen*/sample-*.tsv')]:
 230          with p.open() as f:
 231              used.update(t[1] for line in f if (t:=line.split())[3]!='0')
 232      prior = read(receipt) if receipt.exists() else None
 233      seed, lines, groups = fresh_book(prior['seed'] if prior else start_seed,games//2,used)
 234      contents = ('\n'.join(lines)+'\n').encode()
 235      rec = dict(seed=seed,groups=groups,pairs=games//2,overlap=0,sha256=hashlib.sha256(contents).hexdigest())
 236      if prior and rec != prior:
 237          raise RuntimeError(f'开局回执与当前排重记录不一致 {where}')
 238      arena_book.write_bytes(contents)
 239      save(receipt,rec)
 240      note(f'{d.name} {phase}，{ms}ms × {games}，种子 {seed}，开局重合 0。')
 241      with patch.object(ro,'ROOT',arena_root), patch.object(ro,'R',where):
 242          m = ro.play_match('match', B/'gen11b1.dylib', model, 's17', B/'gen11b1.dylib', teacher,
 243                            's17', ms, games, seed, ARENA, arena_book)
 244      st.match_schema(m,model,teacher,ms,games)
 245      assert path.is_file() and m['seed']==seed and m['openings_sha256']==rec['sha256']
 246      note(f"{d.name} {phase}，胜/平/负 {m['wdl']}，{m['score']:.2%}，{m['elo']:+.2f} Elo，"
 247           f"配对区间 [{m['paired_ci'][0]:.2%}, {m['paired_ci'][1]:.2%}]，"
 248           f"裁判差异 0。")
 249      lines = ['| 阵型 | 胜 | 平 | 负 | 得分率 |','|---|---:|---:|---:|---:|']
 250      for key, label in [('random','随机阵'),('strong','强阵')]:
 251          w,dr,l = m['by_layout'][key]
 252          lines.append(f'| {label} | {w} | {dr} | {l} | {(w+dr/2)/(w+dr+l):.2%} |')
 253      with REPORT.open('a') as stream:
 254          stream.write('\n'+'\n'.join(lines)+'\n')
 255      return m
 256  
 257  
 258  def long_gate(play128, seed):
 259      first = play128('formal200',seed)
 260      extra = None
 261      stages = [first]
 262      if .465 <= first['score'] < .5:
 263          extra = play128('formal200-extra',seed+1000000)
 264          assert first['seed'] != extra['seed'] and first['openings_sha256'] != extra['openings_sha256']
 265          stages.append(extra)
 266      for m in stages:
 267          assert (m['move_ms'],m['n']) == (200,128) and m['referee_audit']==dict(games=128,wdl=m['wdl'],referee_errors=0)
 268          assert (m['sha_left'],m['sha_right']) == (first['sha_left'],first['sha_right'])
 269          assert sum(m['wdl'])==128 and m['score']==(m['wdl'][0]+m['wdl'][1]/2)/128
 270      w,d,l = (sum(m['wdl'][j] for m in stages) for j in range(3))
 271      score = (w+d/2)/(w+d+l)
 272      layouts = {k:[sum(m['by_layout'][k][j] for m in stages) for j in range(3)] for k in ('random','strong')}
 273      return first,extra,dict(n=w+d+l,wdl=[w,d,l],score=score,by_layout=layouts,promote=score>=.5)
 274  
 275  
 276  def generate(n, epochs):
 277      import afk_stages as st
 278      import afk_release as rel
 279      import agy_supervisor as agy
 280      import golden_sample as gs
 281      from run_gen21_cosine import evaluate
 282  
 283      d = OUT/f'gen{n}'
 284      d.mkdir(exist_ok=True)
 285      if (d/'result.json').is_file():
 286          return read(d/'result.json')
 287      disk_check(n)
 288      ref = st.verify_active()
 289      teacher = d/'teacher.nnue'
 290      if not teacher.exists():
 291          rel.put(teacher, ACTIVE.read_bytes())
 292      if not (d/'published.json').exists():
 293          assert digest(teacher) == ref
 294      note(f'Gen {n} 采样与暖启动教师 {digest(teacher)}。')
 295      prior_rows = [G21/'train.rows', *sorted(x for x in OUT.glob('gen*/train.rows') if x.parent != d)]
 296      prior_tsv = [*historical_files(), *sorted(x for x in OUT.glob('gen*/sample-*.tsv') if x.parent != d)]
 297      extra_books = [x for x in books() if x.parent != st.GROUP_DIR and d not in x.parents]
 298      count = gs.produce(teacher,8,note,directory=d,seed_base=510000000+(n-22)*20000000,
 299                         history_tsv=prior_tsv,history_rows=prior_rows,book_receipts=extra_books,
 300                         pilot=False,retain_prepared=True)
 301      disk_check(n)
 302      tr,va,s = agy.split_fresh_val(d,expected_rows=count)
 303      assert s['overlap']==0 and s['train_rows']+s['val_rows']==count and s['val_rows']>0
 304      note(f"Gen {n} 新鲜切分 {s['train_rows']:,} / {s['val_rows']:,}，开局组重合 0。")
 305      cmd = train_command(d,n,epochs)
 306      model = d/'student.nnue'
 307      if not all((d/k).is_file() for k in ('fit.json','test.json','student.nnue')):
 308          note('训练命令 '+shlex.join(cmd))
 309          with (d/'train.log').open('w') as f:
 310              subprocess.run(cmd,cwd=ROOT,stdout=f,stderr=subprocess.STDOUT,check=True)
 311      fit,test = read(d/'fit.json'),read(d/'test.json')
 312      assert fit['best_epoch']==fit['min_epochs']==fit['max_epochs']==len(fit['epochs'])==epochs
 313      assert fit['selection_mode']=='last_epoch' and fit['wdl_weight']==.15 and abs(fit['epochs'][-1]['lr_end']-4e-6)<1e-9
 314      assert fit['initial_sha256']==test['baseline_sha256']==digest(teacher)
 315      assert Path(fit['val_path'])==va and fit['epoch_rows']==fit['train'] and not fit['decouple_wdl_temp']
 316      assert (fit['train'],fit['validation'])==(tr.stat().st_size//48,va.stat().st_size//48)
 317      st.parity(test,model)
 318      diag=evaluate(model)
 319      save(d/'exams.json',diag)
 320      note(f"Gen {n} Ep {epochs} 80k 三项零差异。scale[1..3] {diag['scale']}。")
 321      for name in ('test64','test-end16'):
 322          for k,row in diag[name].items():
 323              note(f"{name} {k}，{row['n']} 条，Search/WDL BCE {row['bce'][0]:.6f}/{row['bce'][1]:.6f}，cp_std {row['cp_std']:.2f}。")
 324      disk_check(n)
 325      seed = 710000000+(n-22)*20000000
 326      first = play(d,'formal50',model,teacher,50,512,seed)
 327      result = dict(generation=n,epochs=epochs,model=digest(model),teacher=digest(teacher),promoted=False,
 328                    formal50=first,rows=count)
 329      if first['paired_ci'][0]>.5:
 330          def long_match(phase,start):
 331              return play(d,phase,model,teacher,200,128,start)
 332          m, extra, combined = long_gate(long_match,seed+1000000)
 333          result.update(formal200=m,extra200=extra,combined200=combined)
 334          note(f"Gen {n} 200ms 最终 {combined['n']} 盘，胜/平/负 {combined['wdl']}，{combined['score']:.2%}。")
 335          if combined['promote']:
 336              receipt = rel.publish(d,model,teacher,first,m,test,formal_games=512,
 337                                    architecture='initiative-p8',extra_200=extra)
 338              assert st.verify_active()==digest(model)==receipt['weights']
 339              result.update(promoted=True,publication=receipt)
 340              note(f"Gen {n} 原子晋级，网页 QA {receipt['qa']}。")
 341              result['anchor15_50']=play(d,'anchor15-50',model,GEN15,50,256,seed+3000000)
 342      if not result['promoted']:
 343          assert st.verify_active()==digest(teacher)
 344          note(f'Gen {n} 未晋级。')
 345      save(d/'result.json',result)
 346      return result
 347  
 348  
 349  def self_test():
 350      import afk_release as rel
 351      import run_overnight as ro
 352  
 353      def passed(s):
 354          print('PASS '+s,flush=True)
 355  
 356      binaries = [B/k for k in ('golden-h8-sampler','gen11b1-check','gen11b1-parity','gen11b1.dylib',
 357                                  'gen10-prepare','gen11b1-web','junqi')]
 358      binaries += [ARENA, ro.REFEREE_AUDIT,Path('/usr/bin/caffeinate'),Path('/usr/bin/osascript'),
 359                   Path(shutil.which('node') or '/missing-node')]
 360      data = [GEN15,ACTIVE,R/'deployment.json',R/'admission.json',G21/'student.nnue',G21/'train.rows',
 361              B/'target-openings.txt',HOLD/'test64.rows',HOLD/'val64.rows',HOLD/'hold64.tsv',END/'test-end16.rows',
 362              R/'locked.json',R/'red.json',R/'afk-gen16-20/history.tsv',ROOT/'web/server.py',ROOT/'upgrade/web_qa.cjs',
 363              ROOT/'gen7/gen13_train_b1.py',ROOT/'gen7/run_gen21_cosine.py',*historical_files()]
 364      assert all(p.is_file() and os.access(p,os.X_OK) for p in binaries)
 365      assert all(p.is_file() and p.stat().st_size>0 for p in data)
 366      assert b'seconds max_games seed teacher opening middle end17 end16 raw tsv' in binaries[0].read_bytes()
 367      assert b'gen7/results/gv2-gen21-50-openings.txt' in ARENA.read_bytes()
 368      assert list((Path.home()/'.npm/_npx').glob('*/node_modules/playwright/package.json'))
 369      assert (END/'test-end16.rows').stat().st_size==4789*48 and (HOLD/'test64.rows').stat().st_size==27392*48
 370      live=digest(ACTIVE)
 371      dep=read(R/'deployment.json')
 372      assert live==dep['weights']==read(R/'admission.json')['sha256']
 373      assert dep['locked_sha256']==digest(R/'locked.json') and dep['red_sha256']==digest(R/'red.json')
 374      assert ACTIVE.read_bytes()[:16]==b'JQG11B11JQNN64P8'
 375      assert digest(GEN15)=='9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7'
 376      ro.verify_frozen()
 377      passed(f'{len(binaries)} 个执行文件、输入路径、赛簿与双考卷，冻结 SHA 5/5')
 378      emitted = []
 379      assert recipe(OUT/'__missing_fixture__.json',live,emitted.append)==3 and emitted
 380      for obj, expected in [({},3),([],3),({'promoted':False,'finalist':10},3),
 381                            ({'promoted':True,'finalist':15,'publication':{'weights':'wrong'}},3),
 382                            *[({'promoted':True,'finalist':e,'publication':{'weights':live,'qa':'passed'}},e) for e in (6,10,15)]]:
 383          assert recipe(None,live,emitted.append,lambda _: obj)==expected
 384      def invalid(_):
 385          return json.loads('{')
 386      assert recipe(None,live,emitted.append,invalid)==3
 387      passed('余弦 complete.json 缺失、损坏、落选、SHA 不符均回退 3；晋级 6/10/15 分别继承')
 388  
 389      for ep in (3,6,10,15):
 390          d=OUT/'gen22'
 391          cmd=train_command(d,22,ep)
 392          opts=dict(zip(cmd[3::2],cmd[4::2]))
 393          assert opts['--epochs']==opts['--min-epochs']==str(ep)
 394          assert opts['--selection-mode']=='last_epoch' and opts['--wdl-weight']=='0.15'
 395          assert opts['--val']==str(d/'split-val.rows') and opts['--holdout']==str(HOLD/'test64.rows')
 396          assert opts['--init']==opts['--base']==str(d/'teacher.nnue') and float(opts['--min-lr'])==4e-6
 397      assert tuple(GENERATIONS)==(22,23,24,25)
 398      passed('Gen 22–25 四代，四种轮数均使用本代 split-val、15% WDL、末轮与 4e-6')
 399  
 400      # Simulate the real 200ms decision with two independent, audited sets of pairs.
 401      def exercise(points):
 402          calls=[]
 403          def run(phase,seed):
 404              wins=points[len(calls)]
 405              calls.append((phase,seed))
 406              wdl=[wins,0,128-wins]
 407              return dict(n=128,move_ms=200,score=wins/128,wdl=wdl,seed=seed,
 408                          sha_left='left',sha_right='right',openings_sha256=str(seed),
 409                          by_layout={'random':[wins//2,0,64-wins//2],'strong':[wins-wins//2,0,64-(wins-wins//2)]},
 410                          referee_audit=dict(games=128,wdl=wdl,referee_errors=0))
 411          _,_,record=long_gate(run,1000000)
 412          return calls,record
 413      calls,c=exercise([62,68])
 414      assert calls==[('formal200',1000000),('formal200-extra',2000000)]
 415      assert c==dict(n=256,wdl=[130,0,126],score=130/256,by_layout={'random':[65,0,63],'strong':[65,0,63]},promote=True)
 416      assert not exercise([62,65])[1]['promote']
 417      assert exercise([62,66])[1]['promote'] and exercise([64])[1]['promote']
 418      assert not exercise([59])[1]['promote']
 419      seed,_,_=fresh_book(7000,2,{'old'},lambda s,n: ([],['old','x'] if s==7000 else ['y','z']))
 420      assert seed==8000
 421      passed('200ms 48.4375% 触发独立 +128，130/256 晋级、127/256 淘汰、128/256 晋级；撞种子 +1000')
 422  
 423      def timeout(*args,**kwargs):
 424          assert kwargs['timeout']==240
 425          raise subprocess.TimeoutExpired('node',240)
 426      qa=rel.chrome_run([],env={},directory=ROOT,log=io.StringIO(),log_path=OUT/'fixture.log',runner=timeout)
 427      assert qa['qa']=='pending'
 428      assert rel.chrome_timeout('TimeoutError: Timeout 30000ms exceeded')
 429      assert not rel.chrome_timeout('AssertionError: invalid weights')
 430      passed('Chrome QA 240 秒超时走生产分支返回 pending，真实断言失败保留为错误')
 431  
 432      tag='gv2-gen21-50'
 433      path=R/(tag+'-openings.txt')
 434      rec=read(R/'afk-gen16-20/books'/(tag+'.json'))
 435      assert digest(path)==rec['sha256'] and len(rec['groups'])==rec['pairs']==256
 436      lines=path.read_text().splitlines()
 437      verified=set(rec['groups'])
 438      for strong in (False,True):
 439          ix=[i for i,l in enumerate(lines) if (l!='- -')==strong][:3]
 440          assert len(ix)==3 and all(opening_group(lines[i],rec['seed']+i) in verified for i in ix)
 441      passed('复用历史 Golden 赛簿，随机与强阵各 3 个实际开局哈希 6/6')
 442      print('--self-test PASS',flush=True)
 443  
 444  
 445  def worker():
 446      OUT.mkdir(exist_ok=True)
 447      with (OUT/'worker.lock').open('a') as lock:
 448          fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
 449          if (OUT/'complete.json').exists():
 450              print('已完成，见 '+str(REPORT),flush=True)
 451              return
 452          if not REPORT.exists():
 453              REPORT.write_text('# 明棋 Gen 22–25 通宵战报\n')
 454          try:
 455              note(f'Gen 22–25 独立队列 PID {os.getpid()}。')
 456              note('等待 PID 14961 与 35568 自然退出，每 15 秒检查。')
 457              note('四片各 ≤2250 秒，4k/24k，≤16 子合并配额。')
 458              note('15% WDL，本代 5% 验证集，完整余弦末轮，80k 零误差。')
 459              note('50ms × 512，200ms 灰区独立追加 128；连续两代未晋级提前停止。')
 460              wait_for_jobs()
 461              import afk_release as rel
 462              import afk_stages as st
 463              rel.recover()
 464              choice=OUT/'recipe.json'
 465              if not choice.exists():
 466                  live=st.verify_active()
 467                  epochs=recipe(COSINE/'complete.json',live,note)
 468                  save(choice,dict(epochs=epochs,initial_champion=live))
 469                  note(f'前序已退出。Gen 22 初始冠军 {live}，四代均采用 {epochs} 轮。')
 470              epochs=read(choice)['epochs']
 471              misses=0
 472              results=[]
 473              for n in GENERATIONS:
 474                  res=generate(n,epochs)
 475                  results.append(res)
 476                  misses=0 if res['promoted'] else misses+1
 477                  if misses==2:
 478                      note('连续两代未晋级，结束滚代，进入收官长考锚点。')
 479                      break
 480              final=OUT/'final'
 481              final.mkdir(exist_ok=True)
 482              champ=final/'champion.nnue'
 483              sha=st.verify_active()
 484              if not champ.exists():
 485                  rel.put(champ,ACTIVE.read_bytes())
 486              assert digest(champ)==sha
 487              anchor=play(final,'anchor15-200',champ,GEN15,200,128,815000000)
 488              st.ro.verify_frozen()
 489              save(OUT/'complete.json',dict(generations=[x['generation'] for x in results],champion=sha,
 490                                            early_stop=misses==2,final_anchor=anchor))
 491              note(f'全部收官，现役 SHA-256 {sha}，冻结校验 5/5。')
 492          except Exception:
 493              error=traceback.format_exc()
 494              (OUT/'error.log').write_text(error)
 495              note('安全停止并保留现场。'+error.strip().splitlines()[-1])
 496              popup('Gen 22–25 异常停止，请查看 '+str(REPORT))
 497              raise
 498          popup('Gen 22–25 与最终 Gen 15 长考锚点已结束。')
 499  
 500  
 501  if __name__=='__main__':
 502      ap=argparse.ArgumentParser()
 503      ap.add_argument('--self-test',action='store_true')
 504      args=ap.parse_args()
 505      if args.self_test:
 506          self_test()
 507      else:
 508          worker()
```


### gen7/gen13_train_b1.py · L1–L611


```text
   1  """Train Gen 13+ Candidate B1 (8-phase 64-wide CReLU or SCReLU, 107,660 B) on 3.5M 12k dataset."""
   2  import argparse
   3  import hashlib
   4  import json
   5  import math
   6  import os
   7  from pathlib import Path
   8  import subprocess
   9  import sys
  10  import time
  11  import numpy as np
  12  import torch
  13  from torch import nn
  14  from torch.nn import functional as F
  15  from afk_release import dump, put
  16  
  17  ROOT = Path(__file__).resolve().parents[1]
  18  R = ROOT / 'gen7/results'
  19  POOL = ROOT / 'gen7/pool'
  20  BUILD = ROOT / 'build'
  21  sys.path.insert(0, str(ROOT / 'nnue'))
  22  from features import features
  23  sys.path.insert(0, str(ROOT / 'gen7/initiative'))
  24  from verify import decode
  25  
  26  SCALES = {
  27      'rows': 128, 'bias': 128, 'hidden': 64, 'hb': 8192,
  28      'head': 400, 'tempo8': 51200, 'linear': 3200,
  29      'value': 3200, 'initiative': 3200, 'scale': 1024, 'tb': 3200,
  30  }
  31  
  32  MAGIC = {
  33      'crelu': b'JQG11B11JQNN64P8',
  34      'screlu': b'JQG13S01JQNN64S8',
  35  }
  36  CHECK_BIN = {
  37      'crelu': 'gen11b1-check',
  38      'screlu': 'gen13s-check',
  39  }
  40  PARITY_BIN = {
  41      'crelu': 'gen11b1-parity',
  42      'screlu': 'gen13s-parity',
  43  }
  44  
  45  
  46  for width in (16, 32):
  47      key = f'h{width}'
  48      MAGIC[key] = f'JQG21H{width}JQN64H{width}'.encode()
  49      CHECK_BIN[key] = f'golden-h{width}-check'
  50      PARITY_BIN[key] = f'golden-h{width}-parity'
  51  
  52  
  53  def load_b1_arrays(path: Path):
  54      raw = path.read_bytes()
  55      assert raw[:16] in MAGIC.values(), f'Unknown magic {raw[:16]!r}'
  56      hidden = {MAGIC['h16']: 16, MAGIC['h32']: 32}.get(raw[:16], 8)
  57      specs = [
  58          ('rows', 'i1', (1490, 64)), ('bias', '<i2', (64,)), ('hidden', 'i1', (hidden, 64)),
  59          ('hb', '<i4', (hidden,)), ('head', '<i2', (8, hidden)), ('tempo8', '<i4', (8,)), ('linear', '<i2', (1490,)),
  60          ('context', '<i2', (124,)), ('value', '<i2', (8, 256)), ('initiative', '<i2', (8, 256)),
  61          ('scale', '<i2', (8,)), ('tb', '<i2', (8,)),
  62      ]
  63      out = {}
  64      off = 16
  65      for name, fmt, shape in specs:
  66          z = np.frombuffer(raw, fmt, int(np.prod(shape)), off).reshape(shape)
  67          off += z.nbytes
  68          out[name] = z.copy()
  69      assert off == len(raw)
  70      return out
  71  
  72  
  73  def compute_phase8(a: np.ndarray) -> np.ndarray:
  74      squares = np.arange(60)
  75      code = ((a[:, squares * 5 // 8].astype(np.uint16) | (a[:, squares * 5 // 8 + 1].astype(np.uint16) << 8)) >> (squares * 5 % 8)) & 31
  76      alive = (code > 0).sum(axis=1).astype(np.int64)
  77      return np.clip(np.maximum(0, alive - 7) // 5, 0, 7).astype(np.uint8)
  78  
  79  
  80  def quantized(x, step, lo, hi):
  81      clipped = x.clamp(lo / step, hi / step)
  82      return clipped + (torch.round(clipped * step) / step - clipped).detach()
  83  
  84  
  85  class ModelB1(nn.Module):
  86      def __init__(self, from_path: Path, arch: str = 'crelu', scratch: bool = False, seed: int = 0):
  87          super().__init__()
  88          assert arch in MAGIC
  89          self.arch = arch
  90          self.screlu = (arch == 'screlu')
  91          s = load_b1_arrays(from_path)
  92          self.context = s['context']
  93          self.dtypes = {k: v.dtype for k, v in s.items()}
  94          if not scratch:
  95              assert from_path.read_bytes()[:16] == MAGIC[arch], f'Cannot warm-start {arch} from {from_path}'
  96              for name, scale in SCALES.items():
  97                  setattr(self, name, nn.Parameter(torch.from_numpy(s[name].astype('float32') / scale)))
  98          else:
  99              g = torch.Generator().manual_seed(seed)
 100              shapes = {k: s[k].shape for k in SCALES}
 101              row_std = 0.12 if self.screlu else 0.08
 102              self.rows = nn.Parameter(torch.randn(shapes['rows'], generator=g) * row_std)
 103              self.bias = nn.Parameter(torch.zeros(shapes['bias']))
 104              self.hidden = nn.Parameter(torch.randn(shapes['hidden'], generator=g) * 0.15)
 105              self.hb = nn.Parameter(torch.zeros(shapes['hb']))
 106              self.head = nn.Parameter(torch.randn(shapes['head'], generator=g) * 0.15)
 107              self.tempo8 = nn.Parameter(torch.zeros(shapes['tempo8']))
 108              self.linear = nn.Parameter(torch.zeros(shapes['linear']))
 109              self.value = nn.Parameter(torch.zeros(shapes['value']))
 110              self.initiative = nn.Parameter(torch.zeros(shapes['initiative']))
 111              self.scale = nn.Parameter(torch.ones(shapes['scale']))
 112              self.tb = nn.Parameter(torch.zeros(shapes['tb']))
 113  
 114      def forward(self, board, ids, ph8):
 115          def q(name):
 116              z = getattr(self, name)
 117              bound = 127 if name in ('rows', 'hidden') else 32767
 118              return quantized(z, SCALES[name], -bound, bound)
 119  
 120          full = torch.zeros((board.shape[0] * 2, 1491), device=board.device, dtype=torch.float16)
 121          full.scatter_(1, board.reshape(-1, 110).long(), 1)
 122          dense = full[:, :1490]
 123          a = (dense @ q('rows').half()).float() + q('bias')
 124          a = a.clamp(0, 127 / 128)
 125          if self.screlu:
 126              a_sq = a * a
 127              a = a_sq + (torch.floor(a_sq * 128) / 128 - a_sq).detach()
 128  
 129          h = (a @ q('hidden').T + q('hb')).clamp(0, 127 / 128)
 130          h = h + (torch.floor(h * 128 + 0.5) / 128 - h).detach()
 131  
 132          ph_l = ph8.long()
 133          h_pair = h.reshape(-1, 2, self.hidden.shape[0])
 134          hw = q('head')[ph_l]
 135          head_diff = ((h_pair[:, 0] - h_pair[:, 1]) * hw).sum(1)
 136          lin = (dense @ q('linear').half()).float().reshape(-1, 2)
 137          base = (head_diff + q('tempo8')[ph_l] + (lin[:, 0] - lin[:, 1])).clamp(-40, 40)
 138  
 139          k = ph_l[:, None]
 140          v = q('value')
 141          t = q('initiative')
 142          delta = (v[k, ids[:, 0]] - v[k, ids[:, 1]] + t[k, ids[:, 0]]).sum(1) + q('tb')[ph_l]
 143          return base * q('scale')[ph_l] + delta
 144  
 145      @torch.no_grad()
 146      def export(self, path: Path):
 147          order = ['rows', 'bias', 'hidden', 'hb', 'head', 'tempo8', 'linear', 'context', 'value', 'initiative', 'scale', 'tb']
 148          payload = bytearray(MAGIC[self.arch])
 149          for name in order:
 150              if name == 'context':
 151                  value = self.context
 152              else:
 153                  x = getattr(self, name).detach().cpu().numpy()
 154                  dt = self.dtypes[name]
 155                  info = np.iinfo(dt)
 156                  value = np.rint(x * SCALES[name]).clip(info.min, info.max).astype(dt)
 157              payload += value.tobytes()
 158          tmp = path.with_suffix('.part')
 159          tmp.write_bytes(payload)
 160          os.replace(tmp, path)
 161  
 162  
 163  def read_rows(path: Path):
 164      return np.memmap(path, dtype='u1', mode='r').reshape(-1, 48)
 165  
 166  
 167  def cpp(a, path: Path, binary_name: str):
 168      out = subprocess.check_output([BUILD / binary_name, 'records', path], input=a.tobytes())
 169      return np.fromstring(out, sep=' ', dtype='i4')
 170  
 171  
 172  def labels(a):
 173      cp = a[:, 40:42].copy().view('<i2').ravel().astype('float64')
 174      return 1 / (1 + np.exp(-cp / 400)), a[:, 39].astype('float64') / 2
 175  
 176  
 177  def losses(pred, truth):
 178      z = pred.astype('float64') / 400
 179      return np.stack([np.logaddexp(0, z) - z * y for y in truth])
 180  
 181  
 182  def tensors_cpu(a, ref_path: Path, ref_check_bin: str, wdl_weight: float = 0.05, decouple: bool = False):
 183      board = np.empty((len(a), 2, 110), dtype=np.int16)
 184      ids = np.empty((len(a), 2, 12), dtype=np.uint8)
 185      ph8 = np.empty(len(a), dtype=np.uint8)
 186      for i in range(0, len(a), 65536):
 187          chunk = a[i:i + 65536]
 188          f = features(chunk)
 189          ix = np.arange(len(chunk))
 190          turn = chunk[:, 38].astype(int)
 191          board[i:i + len(f)] = np.stack((f[ix, turn], f[ix, 1 - turn]), axis=1)
 192          ph8[i:i + len(f)] = compute_phase8(chunk)
 193          raw = subprocess.check_output([BUILD / ref_check_bin, 'inputs', ref_path], input=chunk.tobytes())
 194          aux = np.frombuffer(raw, dtype='u1').reshape(-1, 27)
 195          ids[i:i + len(f)] = aux[:, 3:].reshape(-1, 2, 12)
 196      y, w = labels(a)
 197      if decouple:
 198          return (
 199              torch.from_numpy(board),
 200              torch.from_numpy(ids),
 201              torch.from_numpy(ph8),
 202              torch.from_numpy(y.astype('float32')),
 203              torch.from_numpy(w.astype('float32')),
 204          )
 205      target = ((1.0 - wdl_weight) * y + wdl_weight * w).astype('float32')
 206      return (
 207          torch.from_numpy(board),
 208          torch.from_numpy(ids),
 209          torch.from_numpy(ph8),
 210          torch.from_numpy(target),
 211      )
 212  
 213  
 214  def parity_check(weight_path: Path, tag: str = 'gen13-b1', arch: str = 'crelu'):
 215      samples = BUILD / f'{tag}-parity-64.rows'
 216      parity_bin = PARITY_BIN[arch]
 217      log = subprocess.check_output([BUILD / parity_bin, weight_path, samples], cwd=ROOT, text=True).strip()
 218      cpp_meta = json.loads(log)
 219      w = {k: v.astype('i4') for k, v in load_b1_arrays(weight_path).items()}
 220      rw = np.pad(w['rows'], ((0, 1), (0, 0)))
 221      lin = np.pad(w['linear'], (0, 1))
 222      seq = np.memmap(samples, 'u1', 'r').reshape(-1, 48)
 223      assert len(seq) == 80000
 224  
 225      sectors8 = [0] * 8
 226      maximum = 0
 227      for i in range(0, len(seq), 256):
 228          r = seq[i:i + 256]
 229          ix = features(r)
 230          acc = (rw[ix].sum(2, dtype='i4') + w['bias']).clip(0, 127)
 231          if arch == 'screlu':
 232              acc = (acc * acc) >> 7
 233          h = ((acc @ w['hidden'].T + w['hb'] + 32) // 64).clip(0, 127)
 234          ph8 = compute_phase8(r).astype('i4')
 235          hw = w['head'][ph8]
 236          head_side = (h * hw[:, None, :]).sum(2)
 237          val = head_side + 16 * lin[ix].sum(2, dtype='i4')
 238          b = np.trunc(((val[:, 0] - val[:, 1]) * (1 - 2 * r[:, 38].astype('i4')) + w['tempo8'][ph8]) / 128).clip(-16000, 16000).astype('i4')
 239          _, ids = decode(r)
 240          k = ph8[:, None]
 241          noise = w['value'][k, ids[:, 0]] - w['value'][k, ids[:, 1]] + w['initiative'][k, ids[:, 0]]
 242          v = np.trunc((b * w['scale'][ph8] + 128 * (w['tb'][ph8] + noise.sum(1))) / 1024).clip(-16000, 16000)
 243          expected = r[:, 40:42].copy().view('<i2').ravel().astype('i4')
 244          maximum = max(maximum, int(np.max(np.abs(v - expected))))
 245          sectors8 = np.add(sectors8, np.bincount(ph8, minlength=8)).tolist()
 246  
 247      assert maximum == 0 and sectors8 == cpp_meta['phases8'], (maximum, sectors8, cpp_meta['phases8'])
 248      assert cpp_meta['incremental_differences'] == 0 and cpp_meta['referee_differences'] == 0, cpp_meta
 249      samples.unlink(missing_ok=True)
 250      return dict(positions=len(seq), max_abs_error=maximum, phases8=sectors8, cpp_log=cpp_meta)
 251  
 252  
 253  def eval_holdout(weight_path: Path, base_path: Path, holdout_path: Path, holdout_tsv: Path,
 254                   tag: str, test_json: Path, arch: str, base_arch: str):
 255      a = read_rows(holdout_path)
 256      truth = labels(a)
 257      base = losses(cpp(a, base_path, CHECK_BIN[base_arch]), truth)
 258      pred = losses(cpp(a, weight_path, CHECK_BIN[arch]), truth)
 259      diff = base - pred
 260      mapping = {
 261          int(i): int(k)
 262          for i, k, _, _ in (l.split() for l in holdout_tsv.read_text().splitlines())
 263      }
 264      games = a[:, 44:48].copy().view('<u4').ravel()
 265      _, inv = np.unique(np.array([mapping[int(i)] for i in games], dtype='u8'), return_inverse=True)
 266      ng = np.bincount(inv)
 267      sums = np.array([np.bincount(inv, weights=d) for d in diff])
 268      rng = np.random.default_rng(1081372)
 269      boots = []
 270      for _ in range(40):
 271          pick = rng.integers(len(ng), size=(250, len(ng)))
 272          boots.extend((sums[:, pick].sum(2) / ng[pick].sum(1)).T)
 273      ci = np.quantile(boots, [0.025, 0.975], axis=0).T
 274      mean = diff.mean(1)
 275      comp_gain = float(0.75 * mean[0] + 0.25 * mean[1])
 276      parity = parity_check(weight_path, tag, arch)
 277      rec = dict(
 278          tag=tag,
 279          arch=arch,
 280          base_arch=base_arch,
 281          weight_bytes=weight_path.stat().st_size,
 282          weight_sha256=hashlib.sha256(weight_path.read_bytes()).hexdigest(),
 283          baseline=str(base_path),
 284          baseline_sha256=hashlib.sha256(base_path.read_bytes()).hexdigest(),
 285          n=len(a),
 286          games=len(np.unique(games)),
 287          opening_groups=len(ng),
 288          base=base.mean(1).tolist(),
 289          losses=pred.mean(1).tolist(),
 290          gains=mean.tolist(),
 291          composite_gain=comp_gain,
 292          ci=ci.tolist(),
 293          passes_loss_gate=bool(np.all(mean > 0) and np.all(ci[:, 0] > 0)),
 294          parity=parity,
 295      )
 296      dump(test_json, rec)
 297      print(json.dumps(rec, indent=2), flush=True)
 298      return rec
 299  
 300  
 301  def lr_factor(step: int, total_steps: int, warmup_steps: int, start_frac: float, min_frac: float) -> float:
 302      if step < warmup_steps:
 303          return start_frac + (1.0 - start_frac) * (step + 1) / max(1, warmup_steps)
 304      prog = min(1.0, (step - warmup_steps) / max(1, total_steps - warmup_steps))
 305      return min_frac + (1.0 - min_frac) * 0.5 * (1.0 + math.cos(math.pi * prog))
 306  
 307  
 308  def main():
 309      ap = argparse.ArgumentParser()
 310      ap.add_argument('--init', default=str(R / 'gen12full-b1-64.nnue'))
 311      ap.add_argument('--base', default=None)
 312      ap.add_argument('--arch', choices=tuple(MAGIC), default='crelu')
 313      ap.add_argument('--base-arch', choices=tuple(MAGIC), default=None)
 314      ap.add_argument('--scratch', action='store_true')
 315      ap.add_argument('--train', default=str(POOL / 'gen13-35m-train.rows'))
 316      ap.add_argument('--val', default=str(POOL / 'gen13-35m-val.rows'))
 317      ap.add_argument('--holdout', default=str(POOL / 'gen13-holdout20k.rows'))
 318      ap.add_argument('--holdout-tsv', default=str(BUILD / 'gen13-holdout20k.tsv'))
 319      ap.add_argument('--tag', default='gen13-b1')
 320      ap.add_argument('--out', default=str(R / 'gen13-b1-64.nnue'))
 321      ap.add_argument('--epoch-one-out', type=Path)
 322      ap.add_argument('--late-wdl-out', type=Path, help='also export the minimum quantized validation WDL BCE of the second half')
 323      ap.add_argument('--fit-json', default=str(R / 'gen13-b1-fit.json'))
 324      ap.add_argument('--test-json', default=str(R / 'gen13-b1-test.json'))
 325      ap.add_argument('--wdl-weight', type=float, default=0.05)
 326      ap.add_argument('--epoch-rows', type=int, help='random rows per epoch for matched-update pool comparisons')
 327      ap.add_argument('--epochs', type=int, default=14)
 328      ap.add_argument('--min-epochs', type=int, default=14)
 329      ap.add_argument('--patience', type=int, default=3)
 330      ap.add_argument('--seed', type=int, default=1139100)
 331      ap.add_argument('--peak-lrs', default=None, help='comma-separated peak LRs for trunk,phase (e.g. 5e-5,7.5e-5)')
 332      ap.add_argument('--min-lr', type=float, default=None, help='ending trunk LR for cosine schedule')
 333      ap.add_argument('--anchor-coef', type=float, default=None, help='L2 anchor coefficient for rows,bias,linear')
 334      ap.add_argument('--head-anchor-coef', type=float, default=0.0, help='L2 anchor coefficient for hidden,hb,head,tempo8,value,initiative,tb')
 335      ap.add_argument('--scale-anchor-coef', type=float, default=0.0, help='L2 anchor coefficient for scale')
 336      ap.add_argument('--selection-mode', choices=('legacy_merit', 'fresh_wdl_tail', 'tail_wdl', 'last_epoch'), default='legacy_merit')
 337      ap.add_argument('--decouple-wdl-temp', action='store_true', help='learn a training-only scalar temperature for the WDL BCE term to prevent centipawn inflation')
 338      args = ap.parse_args()
 339  
 340      if args.late_wdl_out and (args.epochs < 2 or args.min_epochs != args.epochs
 341                                or args.late_wdl_out.resolve() == Path(args.out).resolve()):
 342          ap.error('dual export needs two distinct paths and the full epoch schedule')
 343  
 344      if not 0.0 <= args.wdl_weight <= 1.0:
 345          ap.error('--wdl-weight must be in [0, 1]')
 346  
 347      base_path = Path(args.base) if args.base else Path(args.init)
 348      base_arch = args.base_arch if args.base_arch else args.arch
 349      init_path = Path(args.init)
 350  
 351      assert torch.backends.mps.is_available()
 352      torch.set_num_threads(2)
 353  
 354      tr = read_rows(Path(args.train))
 355      va = read_rows(Path(args.val))
 356      yp = labels(va)
 357      base = losses(cpp(va, base_path, CHECK_BIN[base_arch]), yp).mean(1)
 358      print(f'preparing {args.tag} ({args.arch}, scratch={args.scratch}): train={len(tr)} val={len(va)} val_base={base.tolist()}', flush=True)
 359  
 360      t0 = time.monotonic()
 361      if args.decouple_wdl_temp:
 362          board, ids, ph8, y_search, y_wdl = tensors_cpu(tr, base_path, CHECK_BIN[base_arch], args.wdl_weight, decouple=True)
 363          y = None
 364      else:
 365          board, ids, ph8, y = tensors_cpu(tr, base_path, CHECK_BIN[base_arch], args.wdl_weight, decouple=False)
 366          y_search = y_wdl = None
 367      n_train = len(board)
 368      print(f'tensors_cpu ready in {time.monotonic() - t0:.1f}s', flush=True)
 369  
 370      torch.manual_seed(args.seed)
 371      model = ModelB1(init_path, arch=args.arch, scratch=args.scratch, seed=args.seed).to('mps')
 372      log_temp_wdl = nn.Parameter(torch.zeros((), device='mps')) if args.decouple_wdl_temp else None
 373  
 374      trunk_names = ['rows', 'bias', 'hidden', 'hb', 'linear']
 375      phase_names = ['head', 'tempo8', 'value', 'initiative', 'scale', 'tb']
 376      trunk_anchor_names = ['rows', 'bias', 'linear']
 377      head_anchor_names = ['hidden', 'hb', 'head', 'tempo8', 'value', 'initiative', 'tb']
 378      scale_anchor_names = ['scale']
 379      all_anchor_names = trunk_anchor_names + head_anchor_names + scale_anchor_names
 380      source = {k: getattr(model, k).detach().clone() for k in all_anchor_names} if not args.scratch else {}
 381  
 382      if not args.scratch:
 383          peak_lrs = [float(x) for x in args.peak_lrs.split(',')] if args.peak_lrs else [8.0e-5, 1.2e-4]
 384          assert len(peak_lrs) == 2 and peak_lrs[0] > 0 and peak_lrs[1] > 0, f'Invalid --peak-lrs: {args.peak_lrs}'
 385          warmup_steps = 200
 386          start_frac = 0.20
 387          min_frac = (args.min_lr / peak_lrs[0]) if args.min_lr is not None else 0.05
 388          anchor_coef = 0.0005 if args.anchor_coef is None else args.anchor_coef
 389          head_anchor_coef = args.head_anchor_coef
 390          scale_anchor_coef = args.scale_anchor_coef
 391      else:
 392          peak_lrs = [float(x) for x in args.peak_lrs.split(',')] if args.peak_lrs else [1.2e-3, 1.2e-3]
 393          warmup_steps = 300
 394          start_frac = 0.10
 395          min_frac = (args.min_lr / peak_lrs[0]) if args.min_lr is not None else (2.5e-5 / 1.2e-3)
 396          anchor_coef = 0.0 if args.anchor_coef is None else args.anchor_coef
 397          head_anchor_coef = args.head_anchor_coef
 398          scale_anchor_coef = args.scale_anchor_coef
 399  
 400      opt_groups = [
 401          {'params': [getattr(model, k) for k in trunk_names], 'lr': peak_lrs[0]},
 402          {'params': [getattr(model, k) for k in phase_names], 'lr': peak_lrs[1]},
 403      ]
 404      if log_temp_wdl is not None:
 405          opt_groups.append({'params': [log_temp_wdl], 'lr': 1.0e-3, 'weight_decay': 0.0})
 406      opt = torch.optim.AdamW(
 407          opt_groups,
 408          weight_decay=0.0005,
 409          foreach=False,
 410      )
 411      ema = {k: v.detach().clone() for k, v in model.named_parameters()}
 412      batch_size = 2048
 413      epoch_rows = n_train if args.epoch_rows is None else args.epoch_rows
 414      if not 0 < epoch_rows <= n_train:
 415          raise ValueError('epoch-rows must be positive and within the training pool')
 416      steps_per_epoch = (epoch_rows + batch_size - 1) // batch_size
 417      total_steps = args.epochs * steps_per_epoch
 418  
 419      updates = 0
 420      log = []
 421      best = -float('inf')
 422      best_epoch = 0
 423      best_temp_wdl = 1.0
 424      fallback_wdl = float('inf')
 425      fallback_epoch = 0
 426      fallback_temp_wdl = 1.0
 427      fallback_bytes = None
 428      late_best = float('inf')
 429      late_epoch = None
 430      out_path = Path(args.out)
 431      tmp = BUILD / f'{args.tag}-e.nnue'
 432      start = time.monotonic()
 433  
 434      effective_min_epochs = args.min_epochs if args.scratch else max(args.min_epochs, args.epochs)
 435      tmp.unlink(missing_ok=True)
 436      for epoch in range(args.epochs):
 437          model.train()
 438          batch_losses = []
 439          lr_end = peak_lrs[0]
 440          for ix in torch.randperm(n_train)[:epoch_rows].split(batch_size):
 441              mult = lr_factor(updates, total_steps, warmup_steps, start_frac, min_frac)
 442              opt.param_groups[0]['lr'] = peak_lrs[0] * mult
 443              opt.param_groups[1]['lr'] = peak_lrs[1] * mult
 444              if log_temp_wdl is not None:
 445                  opt.param_groups[2]['lr'] = 1.0e-3 * mult
 446              lr_end = opt.param_groups[0]['lr']
 447  
 448              z = model(
 449                  board[ix].to('mps'),
 450                  ids[ix].long().to('mps'),
 451                  ph8[ix].to('mps'),
 452              )
 453              if log_temp_wdl is not None:
 454                  temp_wdl = torch.exp(log_temp_wdl).clamp(0.5, 2.5)
 455                  loss_search = F.binary_cross_entropy_with_logits(z, y_search[ix].to('mps'))
 456                  loss_wdl = F.binary_cross_entropy_with_logits(z * temp_wdl, y_wdl[ix].to('mps'))
 457                  bce = (1.0 - args.wdl_weight) * loss_search + args.wdl_weight * loss_wdl
 458              else:
 459                  bce = F.binary_cross_entropy_with_logits(z, y[ix].to('mps'))
 460              total_loss = bce
 461              if source:
 462                  if anchor_coef > 0.0:
 463                      total_loss = total_loss + anchor_coef * sum((getattr(model, k) - source[k]).square().mean() for k in trunk_anchor_names)
 464                  if head_anchor_coef > 0.0:
 465                      total_loss = total_loss + head_anchor_coef * sum((getattr(model, k) - source[k]).square().mean() for k in head_anchor_names)
 466                  if scale_anchor_coef > 0.0:
 467                      total_loss = total_loss + scale_anchor_coef * sum((getattr(model, k) - source[k]).square().mean() for k in scale_anchor_names)
 468  
 469              opt.zero_grad(set_to_none=True)
 470              total_loss.backward()
 471              torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
 472              opt.step()
 473  
 474              batch_losses.append(bce.detach())
 475              updates += 1
 476              if updates % 16 == 0:
 477                  with torch.no_grad():
 478                      for k, p in model.named_parameters():
 479                          ema[k].lerp_(p, 0.05)
 480  
 481          with torch.no_grad():
 482              live = {k: p.detach().clone() for k, p in model.named_parameters()}
 483              for k, p in model.named_parameters():
 484                  p.copy_(ema[k])
 485              model.export(tmp)
 486              for k, p in model.named_parameters():
 487                  p.copy_(live[k])
 488  
 489          pred_va = cpp(va, tmp, CHECK_BIN[args.arch])
 490          new = losses(pred_va, yp).mean(1)
 491          temp_val = float(torch.exp(log_temp_wdl).clamp(0.5, 2.5).item()) if log_temp_wdl is not None else 1.0
 492          val_wdl_cal = float(losses(pred_va * temp_val, yp)[1].mean()) if log_temp_wdl is not None else float(new[1])
 493          gain = base - new
 494          validation_penalty = 5.0 * max(0.0, -0.0002 - float(gain[0]))
 495          merit = float(0.75 * gain[0] + 0.25 * gain[1]) - validation_penalty
 496          raw_bytes = tmp.read_bytes()
 497          if val_wdl_cal < fallback_wdl:
 498              fallback_wdl = val_wdl_cal
 499              fallback_epoch = epoch + 1
 500              fallback_temp_wdl = temp_val
 501              fallback_bytes = raw_bytes
 502          if args.epoch_one_out and epoch == 0:
 503              put(args.epoch_one_out, raw_bytes)
 504          if args.selection_mode == 'last_epoch':
 505              if epoch + 1 == args.epochs:
 506                  best_epoch = epoch + 1
 507                  put(out_path, raw_bytes)
 508          elif args.selection_mode == 'tail_wdl':
 509              if epoch + 1 > args.epochs // 2 and -float(new[1]) > best:
 510                  best, best_epoch, best_temp_wdl = -float(new[1]), epoch + 1, temp_val
 511                  put(out_path, raw_bytes)
 512          elif args.selection_mode == 'fresh_wdl_tail':
 513              in_tail = (epoch + 1) > (args.epochs // 2)
 514              if in_tail and float(gain[0]) > -0.0030 and -val_wdl_cal > best + 1e-7:
 515                  best = -val_wdl_cal
 516                  best_epoch = epoch + 1
 517                  best_temp_wdl = temp_val
 518                  put(out_path, raw_bytes)
 519          else:
 520              if merit > best + 1e-7:
 521                  best = merit
 522                  best_epoch = epoch + 1
 523                  best_temp_wdl = temp_val
 524                  put(out_path, raw_bytes)
 525          if args.late_wdl_out and epoch + 1 > args.epochs // 2 and new[1] < late_best:
 526              late_best = float(new[1])
 527              late_epoch = epoch + 1
 528              put(args.late_wdl_out, raw_bytes)
 529  
 530          rec = dict(
 531              epoch=epoch + 1,
 532              lr_end=float(lr_end),
 533              temp_wdl=temp_val,
 534              train_bce=torch.stack(batch_losses).cpu().double().mean().item(),
 535              val_search=float(new[0]),
 536              val_wdl=float(new[1]),
 537              val_wdl_cal=val_wdl_cal,
 538              gain_search=float(gain[0]),
 539              gain_wdl=float(gain[1]),
 540              validation_penalty=validation_penalty,
 541              merit=float(merit),
 542          )
 543          log.append(rec)
 544          print(args.tag, rec, 'best', best_epoch, 'seconds', round(time.monotonic() - start, 1), flush=True)
 545          if epoch + 1 >= effective_min_epochs and epoch + 1 - best_epoch >= args.patience:
 546              break
 547  
 548      if args.selection_mode == 'fresh_wdl_tail' and best_epoch == 0:
 549          assert fallback_bytes is not None
 550          best_epoch = fallback_epoch
 551          best_temp_wdl = fallback_temp_wdl
 552          put(out_path, fallback_bytes)
 553          print(args.tag, f'fresh_wdl_tail fallback to epoch {best_epoch} (val_wdl_cal={fallback_wdl:.6f})', flush=True)
 554  
 555      tmp.unlink(missing_ok=True)
 556      assert out_path.stat().st_size == 107660 + 84 * (model.hidden.shape[0] - 8) and out_path.stat().st_size < 118 * 1024
 557      sel_rule = (
 558          "final epoch" if args.selection_mode == "last_epoch" else
 559          "epochs second_half, min(val_wdl)" if args.selection_mode == "tail_wdl" else
 560          "epochs second_half, min(val_wdl_cal) with gain_search>-0.0030"
 561          if args.selection_mode == 'fresh_wdl_tail'
 562          else "0.75*gain_search + 0.25*gain_wdl - 5*max(0, -0.0002-gain_search)"
 563      )
 564      fit_summary = dict(
 565          tag=args.tag,
 566          arch=args.arch,
 567          base_arch=base_arch,
 568          scratch=args.scratch,
 569          width=64,
 570          phases=8,
 571          weight_bytes=out_path.stat().st_size,
 572          initial='random' if args.scratch else str(init_path),
 573          initial_sha256='random' if args.scratch else hashlib.sha256(init_path.read_bytes()).hexdigest(),
 574          baseline=str(base_path),
 575          wdl_weight=args.wdl_weight,
 576          decouple_wdl_temp=args.decouple_wdl_temp,
 577          best_temp_wdl=best_temp_wdl,
 578          target_blend=f'{1-args.wdl_weight:g}*search+{args.wdl_weight:g}*wdl',
 579          selection_mode=args.selection_mode,
 580          selection_rule=sel_rule,
 581          val_path=str(args.val),
 582          max_epochs=args.epochs,
 583          min_epochs=effective_min_epochs,
 584          patience=args.patience,
 585          peak_lrs=peak_lrs,
 586          min_lr=args.min_lr,
 587          anchor_coef=anchor_coef,
 588          head_anchor_coef=head_anchor_coef,
 589          scale_anchor_coef=scale_anchor_coef,
 590          train=n_train,
 591          epoch_rows=epoch_rows,
 592          optimizer_updates=updates,
 593          validation=len(va),
 594          validation_base=base.tolist(),
 595          best_epoch=best_epoch,
 596          epochs=log,
 597          seconds=time.monotonic() - start,
 598      )
 599      if args.late_wdl_out:
 600          assert late_epoch is not None
 601          fit_summary.update(seed=args.seed, best_sha256=hashlib.sha256(out_path.read_bytes()).hexdigest(),
 602                             late_wdl=dict(epoch=late_epoch, first_epoch=args.epochs//2+1,
 603                                           val_wdl=late_best, sha256=hashlib.sha256(args.late_wdl_out.read_bytes()).hexdigest()))
 604      dump(Path(args.fit_json), fit_summary)
 605      torch.mps.empty_cache()
 606  
 607      eval_holdout(out_path, base_path, Path(args.holdout), Path(args.holdout_tsv), args.tag, Path(args.test_json), args.arch, base_arch)
 608  
 609  
 610  if __name__ == '__main__':
 611      main()
```


### gen7/gen21_sample.cpp · L1–L131


```text
   1  #include "initiative/network.hpp"
   2  #include "../nnue/sample.hpp"
   3  #include "sample_layout.hpp"
   4  using Group = std::array<unsigned char, 61>;
   5  #include "sample_group.hpp"
   6  #include <unordered_set>
   7  #include <cstdlib>
   8  using namespace junqi;
   9  
  10  int main(int argc, char** argv) {
  11      try {
  12          require(argc == 11, "seconds max_games seed teacher opening middle end17 end16 raw tsv");
  13          const int seconds = std::stoi(argv[1]), maxGames = std::stoi(argv[2]);
  14          const uint64_t seed = std::stoull(argv[3]);
  15          require(seconds > 0 && seconds <= 2250 && maxGames > 0 && seed + maxGames <= UINT32_MAX, "invalid bounds");
  16          const auto start = Clock::now();
  17          const auto deadline = start + std::chrono::seconds(seconds);
  18          const auto w = gen7::Weights::load(argv[4]);
  19          const auto bases = sampleBases();
  20          std::array<int,4> target{};
  21          for (int b=0; b<4; ++b) {
  22              target[b] = std::stoi(argv[5+b]);
  23              require(target[b] >= 0, "negative quota");
  24          }
  25          const std::filesystem::path raw(argv[9]), meta(argv[10]);
  26          require(!std::filesystem::exists(raw) && !std::filesystem::exists(meta), "existing shard");
  27          const auto rawPart=raw.string()+".part", metaPart=meta.string()+".part";
  28          std::ofstream out(rawPart,std::ios::binary), tsv(metaPart);
  29          require(out && tsv, "open output");
  30          constexpr uint64_t floor=3435973837ULL;
  31          auto diskOK=[&] { return std::filesystem::space(raw.parent_path()).available > floor+32*1024*1024; };
  32          require(diskOK(), "disk floor before sampling");
  33          std::array<std::atomic<int>,4> saved{};
  34          std::array<int,5> actual{};
  35          std::atomic<int> tickets{0};
  36          std::atomic<bool> stop{false};
  37          std::mutex publish;
  38          int games=0;
  39          bool diskStop=false;
  40          std::exception_ptr error;
  41          std::array<std::thread,8> workers;
  42          for (auto& thread:workers) thread=std::thread([&] {
  43              try {
  44                  auto mover=gen7::make("s17"), labeler=gen7::make("s17");
  45                  while (!stop && Clock::now()<deadline) {
  46                      int ticket=tickets.fetch_add(1);
  47                      if (ticket>=maxGames) break;
  48                      uint32_t id=uint32_t(seed+ticket);
  49                      bool lateOnly=saved[0]>=target[0] && saved[1]>=target[1] && saved[2]>=target[2];
  50                      bool strong=lateOnly || id%16<8;
  51                      std::mt19937_64 rng(mix(id));
  52                      auto layout=sampleLayout(id,bases,strong,rng);
  53                      gen7::State p(layout,gen7::Features(*w));
  54                      Referee referee(layout);
  55                      Visits visits(p);
  56                      std::array<std::vector<Sample>,5> picks;
  57                      std::array<int,5> last{-100,-100,-100,-100,-100};
  58                      constexpr int limit[]{12,12,6,12,14}, gap[]{2,2,4,2,1};
  59                      std::unordered_set<Key> seen;
  60                      int hit=-10;
  61                      while (p.result()==Ongoing) {
  62                          if (stop || Clock::now()>=deadline) return;
  63                          int n=std::popcount(p.occupied[0]|p.occupied[1]);
  64                          int b=n>36?0:n>22?1:n>16?2:n>11?3:4;
  65                          int bucket=std::min(b,3);
  66                          bool contact=bool(roadFront(p.mobile[p.turn])&p.occupied[1-p.turn]&~map.camps);
  67                          int chance=b<2?(p.ply-hit<=5 || contact?52:27):b==2?40:b==3?80:100;
  68                          if (saved[bucket]<target[bucket] && int(picks[b].size())<limit[b] &&
  69                              p.ply-last[b]>=gap[b] && p.ply>=4 && !p.flagAttackers(0) &&
  70                              !p.flagAttackers(1) && !seen.contains(p.key) && int(rng()%100)<chance) {
  71                              auto label=labeler(p,{MaxDepth,24000},&visits);
  72                              if (label.depth && p.rank[label.move.to]<0 && std::abs(label.score)<Mate-2048) {
  73                                  picks[b].push_back(packSample(p,label.score,id));
  74                                  last[b]=p.ply;
  75                                  seen.insert(p.key);
  76                              }
  77                          }
  78                          auto move=mover(p,{MaxDepth,4000},&visits).move;
  79                          require(referee.views[referee.turn].destinations(move.from)&bit(move.to),"referee illegal move");
  80                          auto x=p.apply(move);
  81                          auto y=referee.advance({move.from,move.to});
  82                          require(x.hit==y.hit && x.outcome==y.outcome,"referee battle");
  83                          if (x.hit) hit=p.ply;
  84                          visits.record(p,x.hit);
  85                      }
  86                      int result=referee.win>=0?referee.win:!referee.canMove()?1-referee.turn:referee.ply>=Cap?Draw:Ongoing;
  87                      require(result==p.result(),"referee ending");
  88                      uint64_t group=0;
  89                      for (auto c:setupGroup(layout)) group=mix(group^c);
  90                      std::lock_guard lock(publish);
  91                      if (stop) return;
  92                      int count=0;
  93                      // Both late bins share one quota. Commit the rare positions first.
  94                      for (int b:{4,3,2,1,0}) {
  95                          const int k=std::min(b,3);
  96                          int take=std::min<int>(picks[b].size(),target[k]-saved[k]);
  97                          for (int j=0;j<take;++j) {
  98                              auto& row=picks[b][j];
  99                              row[39]=result==Draw?1:2*(result==row[38]);
 100                              out.write(reinterpret_cast<char*>(row.data()),row.size());
 101                          }
 102                          saved[k]+=take;
 103                          actual[b]+=take;
 104                          count+=take;
 105                      }
 106                      tsv<<id<<' '<<group<<' '<<strong<<' '<<count<<'\n';
 107                      ++games;
 108                      if (games%500==0) {
 109                          out.flush();tsv.flush();
 110                          require(out && tsv,"shard write");
 111                          if (!diskOK()) {diskStop=true;stop=true;}
 112                          if (games%5000==0) std::cout<<"games "<<games<<" end16 "<<saved[3]<<std::endl;
 113                      }
 114                      if (saved[0]>=target[0] && saved[1]>=target[1] && saved[2]>=target[2] && saved[3]>=target[3]) stop=true;
 115                  }
 116              } catch (...) {
 117                  std::lock_guard lock(publish);
 118                  stop=true;
 119                  if (!error) error=std::current_exception();
 120              }
 121          });
 122          for(auto& thread:workers) thread.join();
 123          if(error) std::rethrow_exception(error);
 124          out.close();tsv.close();require(out && tsv,"close outputs");
 125          std::filesystem::rename(rawPart,raw);
 126          std::filesystem::rename(metaPart,meta);
 127          std::cout<<"{\"games\":"<<games<<",\"buckets5\":["<<actual[0]<<','<<actual[1]<<','<<actual[2]<<','<<actual[3]<<','<<actual[4]
 128                   <<"],\"seconds\":"<<std::chrono::duration<double>(Clock::now()-start).count()<<",\"disk_stop\":"<<(diskStop?"true":"false")<<",\"referee_errors\":0}"<<std::endl;
 129          return diskStop?75:0;
 130      } catch(const std::exception& e) { std::cerr<<e.what()<<std::endl;return 1; }
 131  }
```


## 7　48 字节样本实测

扫描起止 2026-12-05T11:21:50+08:00 至 2026-12-05T11:22:23+08:00。所有 48 字节记录逐行读取；下表是各文件自己的分布。train.rows、sample 分片和 split 分区内容有包含关系。WDL 按行棋方，顺序 0／0.5／1。随机／强阵用该行 game_id 联到对应生成 TSV 的 strong 字段；组数按实际保留行对应的 uint64 开局组去重，TSV 的 count 不当作样本数。

| 文件 | 行数 | ≥37 | 23–36 | 17–22 | 12–16 | ≤11 | WDL=0 | WDL=0.5 | WDL=1 | 随机阵 | 强阵 | 独立开局组 | 对局数 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gen7/pool/afk-gen20-train.rows | 3550000 | 1491000 | 1349000 | 681377 | 28320 | 303 | 1803050 (50.790141%) | 62977 (1.774000%) | 1683973 (47.435859%) | 1676767 (47.232873%) | 1873233 (52.767127%) | 144731 | 144731 |
| gen7/pool/gen13-holdout20k.rows | 25125 | 10050 | 10050 | 4771 | 254 | 0 | 12961 (51.586070%) | 300 (1.194030%) | 11864 (47.219900%) | 11332 (45.102488%) | 13793 (54.897512%) | 1145 | 1145 |
| gen7/results/gen16-pure-control/sample-train.rows | 3373199 | 1416197 | 1281733 | 647443 | 27570 | 256 | 1715689 (50.862371%) | 57809 (1.713774%) | 1599701 (47.423855%) | 1581469 (46.883359%) | 1791730 (53.116641%) | 143258 | 143258 |
| gen7/results/gen16-pure-control/sample-val.rows | 174792 | 73803 | 66267 | 33244 | 1461 | 17 | 89134 (50.994325%) | 2498 (1.429127%) | 83160 (47.576548%) | 81304 (46.514715%) | 93488 (53.485285%) | 7415 | 7415 |
| gen7/results/gen16-wall/test64.rows | 27392 | 9160 | 9194 | 8593 | 445 | 0 | 13666 (49.890479%) | 880 (3.212617%) | 12846 (46.896904%) | 12006 (43.830315%) | 15386 (56.169685%) | 1302 | 1302 |
| gen7/results/gen16-wall/val64.rows | 26608 | 8840 | 8806 | 8586 | 376 | 0 | 13301 (49.988725%) | 701 (2.634546%) | 12606 (47.376729%) | 12285 (46.170325%) | 14323 (53.829675%) | 1287 | 1287 |
| gen7/results/gen21-push/test-end16.rows | 4789 | 0 | 0 | 0 | 3200 | 1589 | 1692 (35.330967%) | 1559 (32.553769%) | 1538 (32.115264%) | 0 (0.000000%) | 4789 (100.000000%) | 767 | 767 |
| gen7/results/golden-v2/gen21/sample-00.rows | 843359 | 372750 | 337250 | 88750 | 42916 | 1693 | 432531 (51.286700%) | 21062 (2.497394%) | 389766 (46.215906%) | 392661 (46.559176%) | 450698 (53.440824%) | 51336 | 51336 |
| gen7/results/golden-v2/gen21/sample-01.rows | 853998 | 372750 | 337250 | 88750 | 53022 | 2226 | 438744 (51.375296%) | 22297 (2.610896%) | 392957 (46.013808%) | 390758 (45.756313%) | 463240 (54.243687%) | 52828 | 52828 |
| gen7/results/golden-v2/gen21/sample-02.rows | 839483 | 372750 | 337250 | 88750 | 39097 | 1636 | 432103 (51.472513%) | 20597 (2.453534%) | 386783 (46.073953%) | 391899 (46.683375%) | 447584 (53.316625%) | 50880 | 50880 |
| gen7/results/golden-v2/gen21/sample-03.rows | 796740 | 372750 | 337250 | 62225 | 23496 | 1019 | 411459 (51.642819%) | 14196 (1.781761%) | 371085 (46.575420%) | 381215 (47.846851%) | 415525 (52.153149%) | 42847 | 42847 |
| gen7/results/golden-v2/gen21/split-train.rows | 3168380 | 1417056 | 1282253 | 312113 | 150673 | 6285 | 1630353 (51.456991%) | 74117 (2.339271%) | 1463910 (46.203738%) | 1479667 (46.701059%) | 1688713 (53.298941%) | 188117 | 188117 |
| gen7/results/golden-v2/gen21/split-val.rows | 165200 | 73944 | 66747 | 16362 | 7858 | 289 | 84484 (51.140436%) | 4035 (2.442494%) | 76681 (46.417070%) | 76866 (46.529056%) | 88334 (53.470944%) | 9774 | 9774 |
| gen7/results/golden-v2/gen21/train.rows | 3333580 | 1491000 | 1349000 | 328475 | 158531 | 6574 | 1714837 (51.441303%) | 78152 (2.344387%) | 1540591 (46.214310%) | 1556533 (46.692535%) | 1777047 (53.307465%) | 197891 | 197891 |
| gen7/results/overnight-gen22-25/gen22/prepared-0.rows | 854678 | 378962 | 342870 | 90229 | 41056 | 1561 | 439452 (51.417259%) | 18958 (2.218145%) | 396268 (46.364596%) | 398637 (46.641776%) | 456041 (53.358224%) | 50916 | 50916 |
| gen7/results/overnight-gen22-25/gen22/prepared-1.rows | 853917 | 378962 | 342870 | 90229 | 40353 | 1503 | 437823 (51.272313%) | 18732 (2.193656%) | 397362 (46.534031%) | 398826 (46.705476%) | 455091 (53.294524%) | 50552 | 50552 |
| gen7/results/overnight-gen22-25/gen22/prepared-2.rows | 851447 | 378962 | 342870 | 90229 | 37765 | 1621 | 438843 (51.540848%) | 17197 (2.019738%) | 395407 (46.439414%) | 400305 (47.014670%) | 451142 (52.985330%) | 50259 | 50259 |
| gen7/results/overnight-gen22-25/gen22/prepared-3.rows | 849005 | 378950 | 342858 | 90225 | 35616 | 1356 | 436454 (51.407707%) | 17632 (2.076784%) | 394919 (46.515509%) | 399690 (47.077461%) | 449315 (52.922539%) | 49849 | 49849 |
| gen7/results/overnight-gen22-25/gen22/sample-00.rows | 841367 | 372750 | 337250 | 88750 | 41056 | 1561 | 432475 (51.401469%) | 18842 (2.239451%) | 390050 (46.359080%) | 392268 (46.622699%) | 449099 (53.377301%) | 50184 | 50184 |
| gen7/results/overnight-gen22-25/gen22/sample-01.rows | 840606 | 372750 | 337250 | 88750 | 40353 | 1503 | 430814 (51.250407%) | 18599 (2.212570%) | 391193 (46.537022%) | 392335 (46.672876%) | 448271 (53.327124%) | 49839 | 49839 |
| gen7/results/overnight-gen22-25/gen22/sample-02.rows | 838136 | 372750 | 337250 | 88750 | 37765 | 1621 | 431976 (51.540084%) | 17004 (2.028788%) | 389156 (46.431128%) | 393877 (46.994402%) | 444259 (53.005598%) | 49517 | 49517 |
| gen7/results/overnight-gen22-25/gen22/sample-03.rows | 835722 | 372750 | 337250 | 88750 | 35616 | 1356 | 429628 (51.408004%) | 17454 (2.088494%) | 388640 (46.503502%) | 393319 (47.063378%) | 442403 (52.936622%) | 49167 | 49167 |
| gen7/results/overnight-gen22-25/gen22/split-train.rows | 3185827 | 1415741 | 1280499 | 336890 | 147002 | 5695 | 1637392 (51.396137%) | 68665 (2.155327%) | 1479770 (46.448536%) | 1493251 (46.871691%) | 1692576 (53.128309%) | 188703 | 188703 |
| gen7/results/overnight-gen22-25/gen22/split-val.rows | 170004 | 75259 | 68501 | 18110 | 7788 | 346 | 87501 (51.469965%) | 3234 (1.902308%) | 79269 (46.627726%) | 78548 (46.203619%) | 91456 (53.796381%) | 10004 | 10004 |
| gen7/results/overnight-gen22-25/gen22/train.rows | 3355831 | 1491000 | 1349000 | 355000 | 154790 | 6041 | 1724893 (51.399877%) | 71899 (2.142510%) | 1559039 (46.457614%) | 1571799 (46.837847%) | 1784032 (53.162153%) | 198707 | 198707 |
| gen7/results/overnight-gen22-25/gen23/prepared-0.rows | 849207 | 378950 | 342859 | 90229 | 35966 | 1203 | 438123 (51.592015%) | 17125 (2.016587%) | 393959 (46.391398%) | 400617 (47.175424%) | 448590 (52.824576%) | 49975 | 49975 |
| gen7/results/overnight-gen22-25/gen23/prepared-1.rows | 847858 | 378962 | 342870 | 90229 | 34756 | 1041 | 436414 (51.472534%) | 16998 (2.004817%) | 394446 (46.522649%) | 399938 (47.170399%) | 447920 (52.829601%) | 49970 | 49970 |
| gen7/results/overnight-gen22-25/gen23/prepared-2.rows | 849714 | 378962 | 342870 | 90229 | 36355 | 1298 | 436565 (51.377875%) | 17171 (2.020798%) | 395978 (46.601327%) | 398287 (46.873066%) | 451427 (53.126934%) | 49911 | 49911 |
| gen7/results/overnight-gen22-25/gen23/prepared-3.rows | 845091 | 378962 | 342870 | 89536 | 32626 | 1097 | 435995 (51.591485%) | 16492 (1.951506%) | 392604 (46.457009%) | 399898 (47.320111%) | 445193 (52.679889%) | 49565 | 49565 |
| gen7/results/overnight-gen22-25/gen23/sample-00.rows | 835919 | 372750 | 337250 | 88750 | 35966 | 1203 | 431177 (51.581194%) | 16990 (2.032494%) | 387752 (46.386313%) | 394185 (47.155885%) | 441734 (52.844115%) | 49272 | 49272 |
| gen7/results/overnight-gen22-25/gen23/sample-01.rows | 834547 | 372750 | 337250 | 88750 | 34756 | 1041 | 429639 (51.481702%) | 16782 (2.010911%) | 388126 (46.507387%) | 393537 (47.155762%) | 441010 (52.844238%) | 49244 | 49244 |
| gen7/results/overnight-gen22-25/gen23/sample-02.rows | 836403 | 372750 | 337250 | 88750 | 36355 | 1298 | 429667 (51.370810%) | 16982 (2.030361%) | 389754 (46.598829%) | 391841 (46.848349%) | 444562 (53.151651%) | 49193 | 49193 |
| gen7/results/overnight-gen22-25/gen23/sample-03.rows | 832473 | 372750 | 337250 | 88750 | 32626 | 1097 | 429267 (51.565276%) | 16382 (1.967872%) | 386824 (46.466852%) | 393803 (47.305198%) | 438670 (52.694802%) | 49006 | 49006 |
| gen7/results/overnight-gen22-25/gen23/split-train.rows | 3171972 | 1416342 | 1281349 | 337080 | 132686 | 4515 | 1633581 (51.500486%) | 63508 (2.002161%) | 1474883 (46.497352%) | 1494493 (47.115580%) | 1677479 (52.884420%) | 186824 | 186824 |
| gen7/results/overnight-gen22-25/gen23/split-val.rows | 167370 | 74658 | 67651 | 17920 | 7017 | 124 | 86169 (51.484137%) | 3628 (2.167653%) | 77573 (46.348211%) | 78873 (47.124933%) | 88497 (52.875067%) | 9891 | 9891 |
| gen7/results/overnight-gen22-25/gen23/train.rows | 3339342 | 1491000 | 1349000 | 355000 | 139703 | 4639 | 1719750 (51.499667%) | 67136 (2.010456%) | 1552456 (46.489877%) | 1573366 (47.116049%) | 1765976 (52.883951%) | 196715 | 196715 |
| gen7/results/overnight-gen22-25/gen24/prepared-0.rows | 847328 | 378962 | 342870 | 90229 | 34102 | 1165 | 436826 (51.553354%) | 16246 (1.917321%) | 394256 (46.529325%) | 400688 (47.288417%) | 446640 (52.711583%) | 48707 | 48707 |
| gen7/results/overnight-gen22-25/gen24/prepared-1.rows | 847740 | 378962 | 342870 | 90229 | 34285 | 1394 | 436630 (51.505178%) | 16872 (1.990233%) | 394238 (46.504589%) | 400080 (47.193715%) | 447660 (52.806285%) | 49008 | 49008 |
| gen7/results/overnight-gen22-25/gen24/prepared-2.rows | 848898 | 378962 | 342870 | 90229 | 35590 | 1247 | 437189 (51.500769%) | 16352 (1.926262%) | 395357 (46.572969%) | 400430 (47.170567%) | 448468 (52.829433%) | 48877 | 48877 |
| gen7/results/overnight-gen22-25/gen24/prepared-3.rows | 847044 | 378962 | 342870 | 90229 | 33970 | 1013 | 437648 (51.667682%) | 16521 (1.950430%) | 392875 (46.381888%) | 400321 (47.260945%) | 446723 (52.739055%) | 48719 | 48719 |
| gen7/results/overnight-gen22-25/gen24/sample-00.rows | 834017 | 372750 | 337250 | 88750 | 34102 | 1165 | 430053 (51.564057%) | 16016 (1.920345%) | 387948 (46.515599%) | 394225 (47.268221%) | 439792 (52.731779%) | 48017 | 48017 |
| gen7/results/overnight-gen22-25/gen24/sample-01.rows | 834429 | 372750 | 337250 | 88750 | 34285 | 1394 | 429685 (51.494495%) | 16747 (2.007001%) | 387997 (46.498504%) | 393633 (47.173936%) | 440796 (52.826064%) | 48254 | 48254 |
| gen7/results/overnight-gen22-25/gen24/sample-02.rows | 835587 | 372750 | 337250 | 88750 | 35590 | 1247 | 430273 (51.493501%) | 16172 (1.935406%) | 389142 (46.571093%) | 394006 (47.153199%) | 441581 (52.846801%) | 48131 | 48131 |
| gen7/results/overnight-gen22-25/gen24/sample-03.rows | 833733 | 372750 | 337250 | 88750 | 33970 | 1013 | 430774 (51.668100%) | 16355 (1.961659%) | 386604 (46.370241%) | 393919 (47.247620%) | 439814 (52.752380%) | 47970 | 47970 |
| gen7/results/overnight-gen22-25/gen24/split-train.rows | 3173508 | 1417201 | 1283159 | 337522 | 131127 | 4499 | 1635414 (51.533319%) | 62289 (1.962781%) | 1475805 (46.503900%) | 1498828 (47.229375%) | 1674680 (52.770625%) | 182863 | 182863 |
| gen7/results/overnight-gen22-25/gen24/split-val.rows | 164258 | 73799 | 65841 | 17478 | 6820 | 320 | 85371 (51.973724%) | 3001 (1.827004%) | 75886 (46.199272%) | 76955 (46.850077%) | 87303 (53.149923%) | 9509 | 9509 |
| gen7/results/overnight-gen22-25/gen24/train.rows | 3337766 | 1491000 | 1349000 | 355000 | 137947 | 4819 | 1720785 (51.554992%) | 65290 (1.956099%) | 1551691 (46.488909%) | 1575783 (47.210709%) | 1761983 (52.789291%) | 192372 | 192372 |
| gen7/results/overnight-gen22-25/gen25/prepared-0.rows | 847072 | 378962 | 342870 | 90229 | 33748 | 1263 | 435979 (51.468942%) | 16001 (1.888978%) | 395092 (46.642080%) | 400512 (47.281931%) | 446560 (52.718069%) | 48442 | 48442 |
| gen7/results/overnight-gen22-25/gen25/prepared-1.rows | 847700 | 378962 | 342870 | 90229 | 34361 | 1278 | 438447 (51.721954%) | 15005 (1.770084%) | 394248 (46.507963%) | 399111 (47.081633%) | 448589 (52.918367%) | 48783 | 48783 |
| gen7/results/overnight-gen22-25/gen25/prepared-2.rows | 853555 | 378962 | 342870 | 90229 | 39983 | 1511 | 440715 (51.632877%) | 16287 (1.908137%) | 396553 (46.458986%) | 401247 (47.008922%) | 452308 (52.991078%) | 49476 | 49476 |
| gen7/results/overnight-gen22-25/gen25/prepared-3.rows | 854956 | 378962 | 342870 | 90229 | 41359 | 1536 | 441746 (51.668858%) | 16918 (1.978815%) | 396292 (46.352327%) | 399835 (46.766734%) | 455121 (53.233266%) | 49639 | 49639 |
| gen7/results/overnight-gen22-25/gen25/sample-00.rows | 833761 | 372750 | 337250 | 88750 | 33748 | 1263 | 428995 (51.452994%) | 15867 (1.903063%) | 388899 (46.643942%) | 393968 (47.251910%) | 439793 (52.748090%) | 47739 | 47739 |
| gen7/results/overnight-gen22-25/gen25/sample-01.rows | 834389 | 372750 | 337250 | 88750 | 34361 | 1278 | 431579 (51.723956%) | 14862 (1.781184%) | 387948 (46.494860%) | 392680 (47.061982%) | 441709 (52.938018%) | 48063 | 48063 |
| gen7/results/overnight-gen22-25/gen25/sample-02.rows | 840244 | 372750 | 337250 | 88750 | 39983 | 1511 | 433797 (51.627503%) | 16131 (1.919799%) | 390316 (46.452697%) | 394874 (46.995159%) | 445370 (53.004841%) | 48762 | 48762 |
| gen7/results/overnight-gen22-25/gen25/sample-03.rows | 841645 | 372750 | 337250 | 88750 | 41359 | 1536 | 434694 (51.648141%) | 16778 (1.993477%) | 390173 (46.358382%) | 393374 (46.738708%) | 448271 (53.261292%) | 48900 | 48900 |
| gen7/results/overnight-gen22-25/gen25/split-train.rows | 3182066 | 1415958 | 1280922 | 337383 | 142409 | 5394 | 1642370 (51.613323%) | 60619 (1.905020%) | 1479077 (46.481657%) | 1494501 (46.966373%) | 1687565 (53.033627%) | 183849 | 183849 |
| gen7/results/overnight-gen22-25/gen25/split-val.rows | 167973 | 75042 | 68078 | 17617 | 7042 | 194 | 86695 (51.612462%) | 3019 (1.797313%) | 78259 (46.590226%) | 80395 (47.861859%) | 87578 (52.138141%) | 9615 | 9615 |
| gen7/results/overnight-gen22-25/gen25/train.rows | 3350039 | 1491000 | 1349000 | 355000 | 149451 | 5588 | 1729065 (51.613280%) | 63638 (1.899620%) | 1557336 (46.487101%) | 1574896 (47.011274%) | 1775143 (52.988726%) | 193464 | 193464 |

### 同盘相邻采样手数差 · 每一非空取值的精确频次

根据 nnue/sample.hpp:22–26 解码小端 ply 和 game_id。先在同一个文件内按 (game_id, ply) 排序，对每一盘相邻记录相减，再按间隔汇总。每个文件验证 Σ频次 = 行数 − 对局数。0 也照计；缺席的间隔频次为 0。

**gen7/pool/afk-gen20-train.rows**　间隔数 3405269。

TSV gen7/results/afk-gen16-20/gen20/sample-00.tsv，gen7/results/afk-gen16-20/gen20/sample-01.tsv，gen7/results/afk-gen16-20/gen20/sample-02.tsv，gen7/results/afk-gen16-20/gen20/sample-03.tsv

```text
1:1572775 2:747259 3:389640 4:227128 5:134566 6:83525 7:50834 8:32124 9:20140 10:13348 11:9053 12:6715 13:5135 14:4323 15:3647 16:3391 17:3197 18:2951 19:2934 20:2867 21:2789 22:2697 23:2600 24:2564 25:2489 26:2500 27:2344 28:2313 29:2349 30:2213 31:2113 32:2136 33:2079 34:1991 35:1905 36:1790 37:1869 38:1700 39:1762 40:1632 41:1568 42:1515 43:1489 44:1474 45:1404 46:1338 47:1262 48:1272 49:1194 50:1213 51:1162 52:1088 53:986 54:988 55:949 56:964 57:881 58:844 59:833 60:816 61:786 62:749 63:758 64:654 65:645 66:664 67:613 68:601 69:566 70:506 71:531 72:507 73:499 74:457 75:462 76:408 77:386 78:402 79:414 80:379 81:364 82:369 83:369 84:344 85:308 86:276 87:278 88:295 89:271 90:241 91:252 92:245 93:246 94:233 95:248 96:214 97:222 98:233 99:170 100:187 101:182 102:191 103:164 104:165 105:171 106:164 107:152 108:126 109:153 110:116 111:132 112:119 113:152 114:126 115:99 116:101 117:111 118:104 119:103 120:93 121:109 122:80 123:87 124:76 125:95 126:76 127:74 128:74 129:72 130:98 131:62 132:72 133:70 134:42 135:50 136:61 137:58 138:64 139:51 140:50 141:51 142:42 143:44 144:53 145:45 146:54 147:33 148:45 149:25 150:44 151:28 152:43 153:39 154:38 155:31 156:28 157:36 158:22 159:34 160:32 161:33 162:28 163:33 164:22 165:23 166:28 167:37 168:24 169:36 170:27 171:22 172:24 173:32 174:28 175:22 176:17 177:17 178:21 179:22 180:22 181:11 182:14 183:12 184:13 185:16 186:12 187:11 188:14 189:11 190:12 191:19 192:9 193:16 194:13 195:16 196:7 197:10 198:11 199:15 200:14 201:6 202:5 203:8 204:7 205:7 206:7 207:9 208:7 209:10 210:18 211:7 212:9 213:4 214:15 215:16 216:7 217:7 218:3 219:10 220:7 221:4 222:4 223:7 224:6 225:8 226:7 227:9 228:4 229:5 230:10 231:3 232:3 233:5 234:6 235:10 236:7 237:5 238:2 239:2 240:6 241:6 242:4 243:9 244:4 245:5 246:6 247:1 248:3 249:6 250:2 251:3 252:1 253:3 254:3 255:2 256:4 257:5 258:1 259:5 260:4 261:2 262:5 263:1 264:4 265:6 266:1 267:4 268:4 269:4 270:3 271:2 272:2 273:1 274:6 275:3 277:3 278:3 279:4 280:4 281:1 282:5 284:1 285:3 287:1 288:3 289:1 290:2 291:3 292:2 293:2 294:3 295:1 296:2 297:1 298:2 299:2 301:3 302:2 303:3 304:1 305:2 306:1 307:3 308:3 309:4 310:1 311:1 312:1 313:5 314:1 315:2 316:4 317:3 319:1 323:2 325:2 326:1 328:1 329:2 331:1 332:2 334:2 335:2 336:3 337:1 339:3 340:1 341:3 342:2 344:2 345:1 346:2 348:1 349:3 350:1 352:1 354:1 356:2 357:1 358:1 363:1 365:1 366:2 368:3 370:1 371:1 372:1 374:2 377:1 383:2 390:1 392:1 398:1 408:2 409:1 413:1 417:1 418:3 423:1 432:1 433:1 437:1 441:1 446:1 450:1 459:1 461:1 462:1 469:1 483:1 488:1 499:1 504:1 510:1 515:1 534:1 538:2 542:2 543:1 545:1 564:1 607:1 617:1 620:1 630:1 646:1 652:1 732:1 780:1 786:1 799:1 952:1 954:1
```

**gen7/pool/gen13-holdout20k.rows**　间隔数 23980。

TSV build/gen13-holdout20k.tsv

```text
1:11128 2:5316 3:2707 4:1573 5:941 6:604 7:378 8:220 9:127 10:96 11:75 12:40 13:32 14:23 15:25 16:28 17:28 18:20 19:23 20:20 21:18 22:25 23:16 24:14 25:19 26:23 27:20 28:16 29:11 30:16 31:11 32:9 33:11 34:17 35:12 36:8 37:11 38:12 39:9 40:19 41:16 42:15 43:4 44:11 45:3 46:9 47:11 48:10 49:11 50:8 51:6 52:8 53:6 54:4 55:6 56:7 57:5 58:6 59:3 60:5 61:2 62:5 63:5 64:3 66:4 67:2 68:2 69:3 71:4 72:3 73:4 74:2 75:6 76:2 77:1 78:5 79:1 80:1 81:2 83:3 85:3 86:2 87:3 88:4 89:1 90:2 91:3 92:2 93:3 94:1 95:3 96:2 97:1 98:2 102:1 103:1 104:1 105:3 106:1 107:2 111:1 112:1 113:1 124:2 126:1 127:1 128:1 130:2 134:1 140:1 141:1 143:1 150:1 155:1 159:1 162:1 169:1 170:1 225:1 231:1 236:1 303:1
```

**gen7/results/gen16-pure-control/sample-train.rows**　间隔数 3229941。

TSV gen7/results/gen16-pure-control/sample.tsv

```text
1:1497459 2:708192 3:369692 4:215670 5:126941 6:79224 7:47776 8:30313 9:18946 10:12559 11:8655 12:6310 13:4850 14:3961 15:3505 16:3189 17:2867 18:2827 19:2748 20:2629 21:2522 22:2622 23:2462 24:2459 25:2376 26:2339 27:2328 28:2203 29:2141 30:2091 31:2022 32:1941 33:1940 34:1854 35:1836 36:1787 37:1661 38:1646 39:1572 40:1464 41:1474 42:1404 43:1377 44:1341 45:1265 46:1229 47:1175 48:1143 49:1082 50:1061 51:1084 52:1034 53:958 54:959 55:874 56:844 57:787 58:802 59:794 60:757 61:713 62:646 63:618 64:628 65:583 66:562 67:546 68:517 69:500 70:503 71:463 72:452 73:434 74:399 75:410 76:396 77:369 78:352 79:359 80:330 81:340 82:283 83:303 84:286 85:242 86:254 87:252 88:266 89:248 90:238 91:230 92:181 93:209 94:190 95:183 96:175 97:175 98:158 99:151 100:141 101:139 102:139 103:142 104:141 105:127 106:113 107:105 108:120 109:120 110:107 111:99 112:104 113:92 114:82 115:80 116:78 117:81 118:75 119:86 120:67 121:74 122:61 123:71 124:57 125:60 126:56 127:50 128:46 129:62 130:50 131:50 132:57 133:46 134:50 135:37 136:58 137:51 138:43 139:39 140:47 141:28 142:40 143:41 144:38 145:39 146:25 147:27 148:26 149:41 150:38 151:26 152:24 153:26 154:29 155:31 156:16 157:22 158:23 159:18 160:19 161:20 162:12 163:19 164:22 165:17 166:19 167:18 168:21 169:17 170:17 171:17 172:15 173:17 174:16 175:15 176:17 177:12 178:14 179:10 180:10 181:9 182:9 183:12 184:15 185:13 186:10 187:11 188:13 189:16 190:10 191:4 192:8 193:8 194:11 195:6 196:10 197:5 198:3 199:9 200:12 201:8 202:7 203:10 204:9 205:6 206:6 207:5 208:7 209:4 210:9 211:15 212:6 213:4 214:5 215:7 216:10 217:7 218:3 219:1 220:4 221:10 222:3 223:7 224:4 225:5 226:6 227:4 228:3 229:2 230:2 231:7 232:5 233:4 234:4 235:3 236:1 237:1 238:3 239:3 240:4 241:4 242:2 243:5 244:3 245:3 246:4 247:2 248:2 249:4 250:2 252:1 253:5 255:4 256:1 257:2 258:1 259:1 260:1 261:1 262:3 263:1 264:3 265:2 266:2 267:1 269:1 270:1 272:1 274:1 275:1 276:1 277:1 278:1 279:2 280:2 281:2 282:2 283:1 284:4 285:1 286:2 288:2 289:2 291:1 293:2 295:3 297:1 300:1 302:1 304:2 305:1 306:2 309:2 310:1 311:1 313:1 314:2 316:1 317:2 318:1 319:1 321:2 322:3 323:1 326:1 331:2 337:1 338:1 340:1 342:1 344:1 347:2 352:1 354:1 357:1 358:1 360:1 363:1 377:1 382:1 385:1 389:1 390:2 393:1 396:2 401:1 404:1 406:1 408:1 423:1 429:1 448:1 450:1 452:1 455:1 458:1 526:1 752:1 846:1 947:1 951:1
```

**gen7/results/gen16-pure-control/sample-val.rows**　间隔数 167377。

TSV gen7/results/gen16-pure-control/sample.tsv

```text
1:77666 2:36783 3:19047 4:11259 5:6537 6:4016 7:2466 8:1646 9:959 10:647 11:483 12:323 13:224 14:227 15:154 16:158 17:157 18:154 19:129 20:145 21:133 22:122 23:156 24:126 25:139 26:111 27:117 28:115 29:94 30:121 31:102 32:95 33:118 34:93 35:99 36:84 37:85 38:88 39:65 40:78 41:81 42:59 43:69 44:74 45:71 46:56 47:66 48:50 49:67 50:54 51:58 52:59 53:47 54:47 55:43 56:51 57:43 58:38 59:41 60:40 61:28 62:33 63:22 64:31 65:28 66:22 67:28 68:19 69:23 70:26 71:20 72:23 73:15 74:26 75:26 76:18 77:23 78:22 79:14 80:14 81:16 82:12 83:14 84:19 85:21 86:14 87:10 88:11 89:12 90:11 91:12 92:17 93:12 94:9 95:13 96:11 97:7 98:9 99:11 100:6 101:5 102:6 103:3 104:7 105:7 106:3 107:6 108:11 109:9 110:6 111:8 112:5 113:2 114:6 116:1 117:3 119:1 120:5 121:4 122:2 123:5 124:1 125:2 126:2 127:1 128:4 129:1 130:3 131:4 132:3 133:4 134:3 136:2 137:7 138:1 139:2 141:4 142:1 143:2 144:5 145:3 146:1 148:1 149:2 150:1 151:2 152:2 153:1 154:2 155:1 156:4 157:1 159:1 160:1 163:2 165:1 166:3 168:1 169:2 170:2 172:3 173:2 174:1 175:2 179:2 181:1 182:1 183:1 185:2 186:2 195:1 196:1 198:2 202:1 203:1 204:1 206:1 212:2 215:1 220:1 238:1 263:1 267:1 268:1 289:1 296:1 308:1 314:1 317:1 323:1 326:1 345:1 374:1 472:1
```

**gen7/results/gen16-wall/test64.rows**　间隔数 26090。

TSV gen7/results/gen16-wall/hold64.tsv

```text
1:13559 2:5578 3:2631 4:1472 5:835 6:532 7:285 8:183 9:100 10:70 11:55 12:41 13:36 14:26 15:22 16:18 17:14 18:23 19:22 20:23 21:12 22:18 23:23 24:13 25:20 26:11 27:12 28:15 29:13 30:17 31:16 32:18 33:12 34:15 35:13 36:11 37:15 38:5 39:12 40:8 41:10 42:7 43:10 44:8 45:6 46:13 47:6 48:8 49:7 50:7 51:8 52:5 53:5 54:10 55:9 56:3 57:7 58:3 59:3 60:8 61:5 62:4 63:3 64:4 65:4 66:6 67:4 68:8 69:1 70:5 71:3 72:4 73:3 74:8 75:1 76:7 78:3 79:1 80:1 81:2 82:2 83:2 84:3 85:1 86:1 87:1 88:3 89:1 90:1 91:2 92:2 95:3 96:1 99:1 101:2 102:2 104:2 105:2 106:1 108:3 111:1 116:2 117:1 118:1 119:2 120:1 121:1 123:1 125:2 129:1 133:2 138:1 143:1 150:1 152:1 158:1 161:1 162:1 163:1 164:1 180:1 234:1 254:1 255:1 288:1 301:1
```

**gen7/results/gen16-wall/val64.rows**　间隔数 25321。

TSV gen7/results/gen16-wall/hold64.tsv

```text
1:12951 2:5458 3:2665 4:1461 5:835 6:502 7:268 8:184 9:119 10:73 11:50 12:44 13:38 14:28 15:22 16:24 17:11 18:18 19:13 20:17 21:15 22:13 23:22 24:12 25:14 26:11 27:8 28:21 29:12 30:14 31:10 32:17 33:11 34:15 35:9 36:9 37:12 38:5 39:10 40:10 41:10 42:13 43:10 44:7 45:15 46:9 47:8 48:5 49:8 50:7 51:10 52:8 53:6 54:7 55:7 56:7 57:8 58:3 59:5 60:3 61:7 62:2 63:11 64:4 65:2 66:3 67:3 68:7 69:1 70:4 71:3 72:2 73:5 74:4 75:3 76:4 77:2 78:1 79:3 81:1 82:4 83:4 84:1 85:1 86:2 87:1 88:1 90:2 91:3 92:3 93:1 95:4 97:1 98:3 100:1 102:1 103:1 104:3 105:1 106:1 108:1 109:1 112:1 113:1 117:1 119:1 124:1 125:1 126:1 128:1 133:1 138:1 145:1 147:1 149:1 153:1 159:1 167:1 172:1 192:1 194:1 261:1 355:1
```

**gen7/results/gen21-push/test-end16.rows**　间隔数 4022。

TSV gen7/results/gen21-push/end16.tsv

```text
2:1 3:1252 4:2165 5:467 6:100 7:24 8:3 15:1 16:1 26:1 129:1 154:1 186:1 256:1 792:1 796:1 855:1
```

**gen7/results/golden-v2/gen21/sample-00.rows**　间隔数 792023。

TSV gen7/results/golden-v2/gen21/sample-00.tsv

```text
1:1969 2:303265 3:159017 4:119213 5:70704 6:43428 7:26214 8:16273 9:10023 10:6378 11:4044 12:2876 13:1995 14:1495 15:1193 16:1003 17:830 18:717 19:741 20:645 21:608 22:549 23:568 24:535 25:532 26:553 27:460 28:461 29:500 30:434 31:430 32:419 33:416 34:388 35:385 36:357 37:371 38:352 39:360 40:354 41:333 42:318 43:318 44:273 45:274 46:276 47:250 48:256 49:239 50:265 51:228 52:231 53:214 54:213 55:216 56:177 57:195 58:194 59:182 60:190 61:165 62:171 63:169 64:125 65:156 66:126 67:146 68:132 69:125 70:123 71:113 72:102 73:115 74:112 75:109 76:98 77:120 78:95 79:98 80:103 81:57 82:75 83:72 84:75 85:75 86:75 87:61 88:70 89:65 90:74 91:64 92:70 93:60 94:70 95:60 96:66 97:54 98:56 99:39 100:40 101:43 102:46 103:45 104:42 105:45 106:36 107:47 108:43 109:29 110:38 111:37 112:42 113:31 114:35 115:28 116:28 117:34 118:25 119:23 120:15 121:18 122:31 123:22 124:26 125:24 126:20 127:27 128:21 129:25 130:27 131:23 132:19 133:22 134:12 135:26 136:17 137:14 138:22 139:22 140:23 141:12 142:21 143:17 144:17 145:14 146:12 147:16 148:12 149:17 150:17 151:10 152:15 153:14 154:12 155:9 156:10 157:9 158:15 159:13 160:12 161:8 162:14 163:8 164:11 165:10 166:8 167:10 168:12 169:6 170:5 171:2 172:10 173:10 174:17 175:10 176:6 177:10 178:10 179:11 180:9 181:10 182:9 183:13 184:7 185:5 186:6 187:8 188:4 189:7 190:7 191:6 192:9 193:4 194:7 195:6 196:6 197:3 198:5 199:7 200:6 201:8 202:9 203:4 204:8 205:5 206:7 207:5 208:7 209:3 210:4 211:5 212:3 213:3 214:8 215:5 216:5 217:4 218:4 219:6 220:8 221:6 222:4 223:2 224:4 225:8 226:3 227:8 228:4 229:3 231:2 232:4 233:2 234:3 235:2 236:5 237:4 238:3 239:4 240:5 241:3 242:4 243:6 244:4 245:3 246:3 247:3 249:5 250:5 251:6 253:4 254:4 255:5 256:2 257:3 258:3 259:1 260:5 261:1 262:2 263:2 264:3 265:4 266:2 267:3 270:2 271:4 272:3 273:5 274:1 275:4 276:2 277:1 279:1 280:4 281:2 283:1 284:3 285:1 286:1 287:1 288:1 289:3 290:1 291:3 292:1 293:2 294:1 296:1 297:2 298:2 299:2 300:1 301:1 302:2 303:3 304:2 306:1 307:2 309:3 310:2 311:3 313:3 314:4 315:1 316:2 317:1 319:1 320:1 321:2 323:1 324:2 325:3 328:2 330:3 333:1 334:2 337:2 339:1 341:2 343:1 344:2 346:2 347:1 349:1 352:1 354:2 356:2 358:3 359:1 360:1 362:2 364:3 365:3 366:4 367:3 370:2 373:1 374:1 376:1 378:1 379:3 381:2 382:2 383:1 388:2 393:1 394:3 395:1 397:1 398:1 399:1 401:1 402:1 405:1 407:2 409:1 411:1 413:2 416:2 418:1 419:1 421:1 423:1 424:1 426:1 427:1 428:1 431:1 432:1 435:1 437:1 438:1 441:2 443:2 444:1 450:1 454:2 455:1 456:1 462:1 464:1 467:1 469:1 474:1 475:1 477:1 480:1 481:1 484:1 492:1 493:1 495:1 497:1 499:2 501:1 503:1 505:2 509:1 512:1 520:1 522:1 524:1 525:1 531:2 538:1 539:1 541:1 547:1 549:1 550:2 555:1 559:1 560:1 565:1 571:1 572:1 574:1 577:1 581:1 593:1 594:1 604:1 608:2 614:1 625:1 628:1 629:1 634:1 639:3 656:1 658:1 660:1 664:1 671:1 676:1 679:1 681:1 688:1 689:1 691:1 694:1 702:1 703:1 707:1 710:2 714:1 717:1 732:1 735:1 737:1 766:1 770:1 776:1 777:1 780:1 786:2 787:1 803:1 806:1 808:1 822:1 827:1 828:1 829:1 831:2 838:2 842:1 844:2 846:1 849:1 855:2 858:1 860:1 862:1 863:1 867:2 868:1 870:1 873:1 876:1 878:1 880:1 882:1 888:1 892:1 896:1 904:1 916:1 925:1
```

**gen7/results/golden-v2/gen21/sample-01.rows**　间隔数 801170。

TSV gen7/results/golden-v2/gen21/sample-01.tsv

```text
1:2468 2:310434 3:160057 4:120507 5:70006 6:43264 7:26012 8:16426 9:10006 10:6425 11:4079 12:2795 13:1973 14:1426 15:1147 16:930 17:840 18:763 19:645 20:676 21:657 22:607 23:599 24:576 25:538 26:545 27:475 28:509 29:462 30:423 31:448 32:402 33:393 34:408 35:392 36:389 37:336 38:368 39:352 40:355 41:308 42:354 43:352 44:292 45:273 46:246 47:254 48:260 49:240 50:206 51:241 52:219 53:206 54:202 55:204 56:179 57:179 58:193 59:174 60:173 61:154 62:166 63:146 64:141 65:149 66:154 67:139 68:153 69:141 70:120 71:120 72:136 73:101 74:86 75:91 76:96 77:97 78:103 79:95 80:97 81:96 82:92 83:88 84:82 85:62 86:89 87:71 88:69 89:56 90:65 91:61 92:48 93:67 94:71 95:58 96:57 97:67 98:56 99:58 100:44 101:39 102:43 103:44 104:35 105:33 106:35 107:46 108:47 109:44 110:36 111:47 112:37 113:34 114:31 115:40 116:30 117:36 118:25 119:25 120:38 121:38 122:24 123:26 124:24 125:24 126:30 127:25 128:29 129:28 130:20 131:16 132:14 133:27 134:22 135:13 136:18 137:20 138:27 139:20 140:21 141:20 142:26 143:15 144:22 145:12 146:19 147:19 148:18 149:11 150:16 151:18 152:7 153:15 154:12 155:8 156:7 157:16 158:18 159:12 160:9 161:10 162:10 163:15 164:11 165:11 166:8 167:13 168:17 169:11 170:5 171:7 172:12 173:8 174:5 175:8 176:10 177:11 178:13 179:7 180:8 181:12 182:7 183:5 184:6 185:6 186:4 187:13 188:7 189:12 190:3 191:4 192:4 193:11 194:4 195:9 196:5 197:2 198:6 199:7 200:8 201:9 202:4 203:5 204:8 205:6 206:4 207:3 208:5 209:4 210:8 211:7 212:5 213:7 214:2 215:4 216:4 217:2 218:2 219:4 220:3 221:4 222:2 223:2 224:7 225:3 226:1 227:4 228:1 229:4 230:4 231:2 232:1 233:2 234:4 235:1 236:1 237:2 238:2 239:4 240:4 241:4 242:3 243:8 244:2 245:3 246:5 247:3 248:2 249:5 250:3 251:1 252:5 253:3 254:1 255:4 257:4 258:5 259:2 260:1 261:3 263:2 264:2 265:3 266:1 267:2 268:6 269:4 270:3 271:2 272:1 273:3 274:3 275:1 276:1 277:1 279:4 280:7 281:5 282:2 283:1 284:1 285:2 286:2 287:4 288:5 289:1 290:3 291:3 292:2 293:1 294:1 295:3 296:3 297:1 299:2 300:3 301:2 302:3 303:3 304:1 306:1 308:2 310:1 311:3 312:1 314:1 316:2 317:6 318:2 319:2 321:1 322:2 323:3 325:3 326:1 328:1 330:1 331:2 337:1 338:2 339:2 340:1 341:1 344:2 345:3 346:2 347:1 351:1 352:1 353:2 354:2 355:2 357:2 359:1 360:1 361:1 362:1 363:1 365:2 366:1 368:2 369:1 372:3 376:3 377:2 380:1 381:1 382:1 383:1 384:1 385:3 386:1 387:4 388:1 390:1 391:3 392:1 393:1 395:2 398:2 399:1 401:2 402:1 405:1 407:1 413:2 415:2 416:1 417:1 419:1 420:2 421:1 425:1 426:1 430:1 431:2 432:2 433:1 435:1 437:1 438:2 440:1 441:1 442:1 445:1 446:2 452:1 454:1 455:1 456:1 458:1 467:1 469:2 471:2 475:2 476:1 482:1 483:1 485:1 493:2 499:1 501:1 505:1 508:2 512:1 516:1 519:1 524:1 528:1 532:1 534:1 537:2 543:1 545:1 557:1 558:1 563:2 565:1 579:1 581:1 589:1 594:1 602:1 607:1 610:1 619:1 620:1 622:1 623:1 627:1 639:2 647:1 651:1 654:1 655:1 660:1 661:1 667:1 673:1 674:1 675:1 676:1 679:2 682:1 683:1 684:1 685:2 686:1 688:2 690:1 691:1 698:1 705:1 707:1 712:1 713:1 717:1 719:1 726:1 727:1 731:1 736:1 737:1 738:1 745:1 750:1 751:2 758:1 764:1 769:1 770:1 771:1 772:1 773:1 776:1 781:1 783:2 790:1 791:1 792:2 795:1 796:1 799:1 802:1 805:1 806:2 807:1 810:1 820:1 824:1 825:1 827:1 828:2 829:1 830:2 832:2 834:3 835:2 836:1 842:1 843:1 847:1 850:1 852:1 853:1 855:1 857:3 862:3 863:1 865:1 868:1 869:2 875:1 879:2 880:1 881:1 892:1 931:1
```

**gen7/results/golden-v2/gen21/sample-02.rows**　间隔数 788603。

TSV gen7/results/golden-v2/gen21/sample-02.tsv

```text
1:1876 2:300717 3:158616 4:119904 5:70184 6:43315 7:26114 8:16043 9:9824 10:6400 11:4262 12:2859 13:1969 14:1482 15:1182 16:973 17:763 18:718 19:668 20:648 21:604 22:621 23:578 24:507 25:516 26:559 27:493 28:482 29:502 30:427 31:408 32:427 33:402 34:423 35:384 36:347 37:334 38:342 39:343 40:326 41:318 42:311 43:321 44:302 45:283 46:300 47:267 48:260 49:246 50:231 51:201 52:216 53:185 54:200 55:239 56:202 57:175 58:147 59:194 60:189 61:171 62:171 63:135 64:145 65:128 66:156 67:158 68:150 69:129 70:118 71:129 72:126 73:114 74:93 75:104 76:115 77:113 78:90 79:93 80:85 81:84 82:66 83:81 84:96 85:71 86:85 87:79 88:87 89:68 90:76 91:59 92:63 93:58 94:63 95:65 96:41 97:39 98:53 99:56 100:53 101:50 102:54 103:48 104:57 105:49 106:44 107:41 108:42 109:38 110:41 111:37 112:31 113:39 114:37 115:28 116:34 117:24 118:30 119:23 120:32 121:22 122:33 123:32 124:26 125:14 126:17 127:23 128:18 129:24 130:25 131:18 132:18 133:17 134:22 135:21 136:25 137:19 138:18 139:12 140:17 141:19 142:32 143:17 144:16 145:13 146:14 147:15 148:18 149:17 150:22 151:14 152:13 153:12 154:11 155:10 156:18 157:11 158:11 159:14 160:10 161:17 162:12 163:9 164:17 165:12 166:8 167:14 168:9 169:4 170:8 171:9 172:14 173:9 174:8 175:5 176:8 177:5 178:5 179:6 180:8 181:8 182:12 183:8 184:14 185:4 186:7 187:7 188:6 189:5 190:5 191:9 192:3 193:3 194:7 195:7 197:4 198:2 199:5 200:6 201:6 202:5 203:4 204:5 205:7 206:6 207:1 208:7 209:8 210:7 211:3 212:9 213:5 214:5 215:2 216:3 217:3 218:6 219:10 220:4 221:4 222:2 223:3 224:5 225:4 226:6 227:4 228:1 229:3 230:3 231:1 232:3 233:1 234:6 235:1 236:3 237:2 238:1 239:2 240:3 241:4 242:4 243:3 246:2 248:5 249:6 250:2 251:6 252:2 253:4 254:6 255:3 256:2 257:5 258:2 260:2 261:3 262:5 263:5 264:3 265:2 266:3 267:4 268:3 269:6 270:2 271:3 272:1 273:3 275:1 276:3 278:5 279:1 280:3 282:3 283:4 284:1 285:4 286:1 287:3 288:1 290:3 292:2 294:2 296:2 297:2 299:1 300:1 301:1 302:1 303:1 305:2 306:1 307:2 308:1 309:3 310:1 311:1 312:2 313:1 315:1 316:2 319:1 320:3 321:1 322:3 324:1 326:1 327:2 328:1 332:2 334:2 335:2 336:1 337:1 338:1 339:3 340:1 341:2 342:1 344:1 345:2 347:1 348:1 350:2 351:1 354:1 355:1 356:1 357:1 359:2 360:1 364:1 368:2 369:1 372:2 373:1 374:2 375:1 377:2 378:1 379:2 380:1 381:1 382:1 383:2 385:1 386:1 392:1 395:1 396:2 397:1 398:1 400:2 402:4 403:1 405:1 407:1 408:1 409:2 413:1 415:1 420:2 421:1 425:1 428:1 430:1 432:1 435:1 437:1 438:1 439:3 442:1 443:3 445:1 446:1 447:1 448:1 450:2 451:1 453:1 455:2 458:2 461:3 466:1 468:1 469:1 472:1 473:1 477:2 480:1 482:1 483:1 485:1 486:1 490:3 495:1 497:1 503:1 504:1 505:1 506:2 510:1 511:2 512:1 514:1 515:1 519:2 521:1 526:1 529:1 530:1 534:1 535:1 547:2 548:1 551:1 559:1 562:1 564:1 565:2 567:2 572:1 573:2 575:1 576:2 578:1 584:2 586:1 587:1 593:1 594:1 616:1 618:1 622:1 626:1 635:2 636:1 645:1 648:1 655:1 656:1 657:1 662:1 664:1 668:1 685:1 687:1 689:1 693:1 703:1 706:2 710:1 711:1 719:2 726:1 736:1 739:2 751:1 752:1 756:1 759:1 760:2 762:1 768:1 781:1 782:3 788:1 797:1 803:1 810:1 811:1 812:1 814:1 819:2 826:1 827:2 829:1 838:1 840:3 842:1 846:1 847:1 850:1 853:1 855:2 856:1 860:1 864:2 868:1 870:2 872:1 874:1 880:2 882:1 886:1 889:1 903:1 907:1 911:1 918:1 919:1 920:1
```

**gen7/results/golden-v2/gen21/sample-03.rows**　间隔数 753893。

TSV gen7/results/golden-v2/gen21/sample-03.tsv

```text
1:1361 2:290653 3:156092 4:111198 5:65428 6:40315 7:24137 8:15076 9:9269 10:6113 11:3929 12:2728 13:1908 14:1463 15:1079 16:904 17:815 18:755 19:676 20:635 21:594 22:543 23:613 24:500 25:501 26:484 27:474 28:476 29:456 30:414 31:446 32:421 33:423 34:374 35:370 36:343 37:365 38:327 39:345 40:325 41:333 42:280 43:299 44:282 45:268 46:267 47:236 48:265 49:237 50:219 51:237 52:235 53:190 54:199 55:178 56:201 57:185 58:171 59:187 60:157 61:156 62:139 63:133 64:163 65:143 66:138 67:140 68:132 69:134 70:117 71:121 72:107 73:99 74:109 75:112 76:107 77:102 78:78 79:95 80:83 81:83 82:77 83:73 84:85 85:76 86:81 87:73 88:67 89:73 90:70 91:75 92:55 93:52 94:51 95:55 96:55 97:68 98:50 99:44 100:47 101:62 102:46 103:43 104:42 105:32 106:50 107:55 108:36 109:37 110:32 111:27 112:38 113:28 114:40 115:32 116:45 117:39 118:29 119:26 120:24 121:31 122:28 123:33 124:29 125:22 126:23 127:19 128:22 129:28 130:23 131:18 132:20 133:21 134:13 135:14 136:23 137:11 138:15 139:18 140:11 141:19 142:14 143:23 144:15 145:24 146:16 147:15 148:10 149:19 150:18 151:10 152:10 153:12 154:8 155:9 156:10 157:9 158:12 159:9 160:10 161:9 162:11 163:8 164:8 165:6 166:9 167:13 168:12 169:10 170:9 171:7 172:12 173:11 174:9 175:16 176:8 177:4 178:7 179:6 180:4 181:5 182:3 183:4 184:4 185:7 186:9 187:7 188:5 189:4 190:5 191:8 192:6 193:6 194:7 195:7 196:4 197:10 198:2 199:7 200:5 201:11 202:7 203:5 204:3 205:4 207:1 208:3 209:3 210:3 211:3 212:3 213:4 214:3 215:2 216:2 217:1 218:5 219:1 220:6 221:1 222:2 223:2 225:5 226:4 227:2 228:7 229:3 230:3 231:6 232:2 233:6 234:5 235:3 236:4 237:2 238:5 239:5 240:2 242:2 243:2 244:2 245:1 246:5 247:2 248:1 249:1 251:4 252:5 253:3 254:3 255:1 256:1 257:2 259:1 260:2 261:2 262:2 263:1 264:1 265:1 266:1 267:4 268:1 269:4 270:1 272:3 274:4 275:1 276:2 277:1 278:4 279:2 280:4 281:1 282:3 283:4 284:3 285:1 286:1 287:1 288:1 289:1 290:2 291:1 292:2 294:1 295:1 297:2 298:3 299:2 300:2 301:1 303:1 304:1 305:2 306:1 307:2 308:3 311:2 312:2 313:3 314:1 315:1 316:2 317:1 318:5 320:1 322:1 323:2 324:2 325:1 327:2 328:1 329:2 333:1 334:3 336:1 337:1 339:1 341:1 342:1 344:1 345:2 346:1 347:1 350:2 352:1 353:2 354:1 355:1 356:2 357:2 360:1 361:1 362:3 365:1 367:2 368:1 369:2 372:1 373:2 374:1 375:2 378:2 382:1 384:1 387:2 388:3 393:1 399:1 403:1 404:1 407:1 409:2 413:1 414:1 415:1 421:1 423:1 424:1 425:1 427:2 432:1 436:1 437:1 438:1 443:1 444:1 449:1 453:2 457:1 460:1 464:1 468:1 472:1 473:2 476:2 478:1 481:1 482:1 488:1 490:1 491:1 493:1 494:1 495:1 499:1 509:1 518:1 520:1 521:1 523:1 528:1 537:1 538:1 546:1 547:1 551:1 566:1 577:1 579:1 583:1 595:1 610:1 614:1 615:1 620:1 622:1 623:2 625:1 626:1 627:1 629:1 630:1 636:1 639:1 643:1 650:1 652:1 654:1 659:1 663:1 669:1 670:1 676:1 693:1 694:1 701:1 708:1 710:1 712:1 737:1 741:1 745:2 751:1 757:1 760:1 768:1 772:1 773:1 776:1 790:1 792:2 794:1 801:1 805:1 807:1 813:1 814:1 816:1 820:1 823:1 831:1 832:1 838:1 841:1 847:1 848:1 850:1 852:1 855:1 859:1 865:1 880:1 888:1 891:1 893:1 894:1 914:1 916:1 918:1
```

**gen7/results/golden-v2/gen21/split-train.rows**　间隔数 2980263。

TSV gen7/results/golden-v2/gen21/sample-00.tsv，gen7/results/golden-v2/gen21/sample-01.tsv，gen7/results/golden-v2/gen21/sample-02.tsv，gen7/results/golden-v2/gen21/sample-03.tsv

```text
1:7325 2:1145361 3:602145 4:447697 5:262672 6:161943 7:97346 8:60694 9:37149 10:24075 11:15475 12:10672 13:7459 14:5566 15:4367 16:3630 17:3115 18:2794 19:2600 20:2487 21:2316 22:2216 23:2219 24:1998 25:1998 26:2014 27:1803 28:1831 29:1826 30:1595 31:1637 32:1586 33:1557 34:1514 35:1443 36:1373 37:1341 38:1334 39:1333 40:1299 41:1232 42:1208 43:1236 44:1092 45:1040 46:1052 47:951 48:989 49:914 50:869 51:866 52:862 53:748 54:770 55:804 56:725 57:695 58:674 59:698 60:670 61:612 62:615 63:552 64:538 65:550 66:532 67:542 68:539 69:495 70:447 71:464 72:448 73:404 74:383 75:400 76:401 77:414 78:349 79:355 80:347 81:309 82:295 83:301 84:318 85:272 86:306 87:272 88:280 89:251 90:267 91:253 92:224 93:225 94:243 95:228 96:210 97:211 98:203 99:188 100:179 101:186 102:181 103:174 104:165 105:154 106:155 107:177 108:158 109:143 110:140 111:145 112:143 113:127 114:137 115:126 116:130 117:128 118:101 119:91 120:105 121:95 122:112 123:103 124:100 125:81 126:83 127:90 128:88 129:99 130:91 131:69 132:67 133:77 134:65 135:71 136:80 137:61 138:79 139:68 140:70 141:68 142:85 143:68 144:68 145:62 146:59 147:62 148:55 149:61 150:68 151:50 152:42 153:51 154:37 155:34 156:45 157:42 158:53 159:47 160:39 161:44 162:45 163:38 164:44 165:37 166:30 167:47 168:48 169:30 170:24 171:21 172:46 173:36 174:35 175:39 176:31 177:30 178:32 179:30 180:28 181:34 182:29 183:29 184:28 185:21 186:25 187:34 188:20 189:25 190:20 191:25 192:22 193:23 194:24 195:26 196:15 197:18 198:14 199:24 200:25 201:32 202:24 203:17 204:24 205:22 206:16 207:10 208:22 209:17 210:19 211:17 212:19 213:17 214:18 215:12 216:13 217:8 218:17 219:18 220:19 221:15 222:10 223:9 224:14 225:18 226:13 227:16 228:12 229:13 230:9 231:8 232:10 233:11 234:18 235:6 236:13 237:9 238:10 239:15 240:13 241:10 242:13 243:19 244:7 245:6 246:14 247:8 248:8 249:16 250:8 251:17 252:11 253:13 254:14 255:10 256:4 257:13 258:9 259:4 260:8 261:8 262:9 263:9 264:9 265:10 266:7 267:13 268:10 269:14 270:8 271:8 272:7 273:11 274:8 275:6 276:8 277:3 278:9 279:8 280:18 281:8 282:8 283:10 284:8 285:6 286:5 287:7 288:8 289:5 290:8 291:7 292:7 293:3 294:5 295:3 296:6 297:7 298:5 299:7 300:6 301:5 302:6 303:8 304:4 305:4 306:4 307:6 308:6 309:5 310:4 311:9 312:5 313:7 314:6 315:2 316:8 317:6 318:6 319:3 320:5 321:4 322:6 323:5 324:5 325:5 326:2 327:4 328:5 329:2 330:4 331:1 332:2 333:2 334:6 335:2 336:2 337:5 338:3 339:7 340:1 341:6 342:2 343:1 344:6 345:7 346:4 347:3 348:1 349:1 350:4 351:2 352:3 353:4 354:6 355:4 356:4 357:5 358:3 359:4 360:4 361:2 362:6 363:1 364:4 365:5 366:5 367:5 368:5 369:4 370:2 372:6 373:4 374:4 375:3 376:4 377:4 378:4 379:5 380:1 381:3 382:4 383:4 384:2 385:4 386:1 387:5 388:5 390:1 391:3 392:1 393:3 394:3 395:4 396:2 397:2 398:4 399:3 400:1 401:3 402:5 403:2 404:1 405:2 407:5 408:1 409:5 411:1 413:6 414:1 415:4 416:3 417:1 418:1 419:2 420:4 421:4 423:2 424:2 425:3 426:1 427:2 428:2 430:1 431:3 432:5 433:1 435:3 437:4 438:5 439:3 440:1 441:3 442:2 443:6 444:2 445:1 446:3 447:1 448:1 449:1 450:3 452:1 453:3 454:3 455:4 456:2 457:1 458:1 460:1 461:3 464:2 466:1 467:2 468:1 469:4 471:1 472:2 473:2 474:1 475:3 476:3 477:3 478:1 480:2 481:2 482:3 483:1 484:1 485:2 486:1 488:1 490:4 491:1 492:1 493:4 494:1 495:3 497:2 499:4 501:2 503:2 504:1 505:3 506:2 508:2 509:2 510:1 511:2 512:3 514:1 515:1 516:1 518:1 519:2 520:2 521:2 522:1 523:1 524:1 525:1 526:1 528:2 529:1 530:1 531:2 532:1 534:2 535:1 537:3 538:2 539:1 541:1 545:1 546:1 547:4 548:1 549:1 551:1 557:1 558:1 559:2 560:1 562:1 563:2 564:1 565:4 566:1 567:1 571:1 572:2 573:2 574:1 575:1 576:2 577:2 578:1 579:2 581:2 583:1 584:2 586:1 587:1 589:1 593:2 594:3 595:1 604:1 607:1 608:2 610:2 614:2 615:1 616:1 618:1 619:1 620:2 622:3 623:3 625:2 626:1 627:2 628:1 629:2 630:1 634:1 635:2 636:2 639:6 643:1 645:1 647:1 648:1 650:1 651:1 652:1 654:2 655:2 656:2 657:1 658:1 659:1 660:2 661:1 662:1 663:1 664:2 667:1 668:1 669:1 670:1 671:1 673:1 674:1 676:3 679:3 681:1 682:1 683:1 684:1 685:3 686:1 687:1 688:2 689:1 690:1 691:1 693:1 694:2 701:1 702:1 703:2 705:1 706:2 707:2 708:1 710:4 712:2 713:1 714:1 717:2 719:3 726:2 727:1 731:1 732:1 735:1 736:2 737:3 738:1 739:2 741:1 745:3 750:1 751:4 752:1 756:1 757:1 758:1 759:1 760:2 762:1 764:1 766:1 768:2 769:1 770:2 771:1 772:2 773:1 776:3 777:1 780:1 781:2 782:3 783:2 786:2 787:1 788:1 790:2 791:1 792:4 794:1 795:1 796:1 797:1 799:1 801:1 802:1 803:2 805:2 806:2 807:2 808:1 810:2 811:1 813:1 814:2 816:1 819:2 820:2 822:1 824:1 825:1 826:1 827:3 828:3 829:3 830:1 831:3 832:3 834:3 835:1 838:3 840:3 841:1 842:3 843:1 844:2 846:2 847:2 848:1 849:1 850:3 852:2 853:2 855:5 856:1 857:3 858:1 859:1 860:2 862:3 863:2 864:2 865:2 867:2 868:3 869:2 870:3 872:1 873:1 874:1 875:1 876:1 878:1 879:1 880:5 881:1 882:2 886:1 888:2 889:1 891:1 892:2 893:1 894:1 896:1 903:1 904:1 907:1 911:1 914:1 916:2 918:2 919:1 920:1 925:1 931:1
```

**gen7/results/golden-v2/gen21/split-val.rows**　间隔数 155426。

TSV gen7/results/golden-v2/gen21/sample-00.tsv，gen7/results/golden-v2/gen21/sample-01.tsv，gen7/results/golden-v2/gen21/sample-02.tsv，gen7/results/golden-v2/gen21/sample-03.tsv

```text
1:349 2:59708 3:31637 4:23125 5:13650 6:8379 7:5131 8:3124 9:1973 10:1241 11:839 12:586 13:386 14:300 15:234 16:180 17:133 18:159 19:130 20:117 21:147 22:104 23:139 24:120 25:89 26:127 27:99 28:97 29:94 30:103 31:95 32:83 33:77 34:79 35:88 36:63 37:65 38:55 39:67 40:61 41:60 42:55 43:54 44:57 45:58 46:37 47:56 48:52 49:48 50:52 51:41 52:39 53:47 54:44 55:33 56:34 57:39 58:31 59:39 60:39 61:34 62:32 63:31 64:36 65:26 66:42 67:41 68:28 69:34 70:31 71:19 72:23 73:25 74:17 75:16 76:15 77:18 78:17 79:26 80:21 81:11 82:15 83:13 84:20 85:12 86:24 87:12 88:13 89:11 90:18 91:6 92:12 93:12 94:12 95:10 96:9 97:17 98:12 99:9 100:5 101:8 102:8 103:6 104:11 105:5 106:10 107:12 108:10 109:5 110:7 111:3 112:5 113:5 114:6 115:2 116:7 117:5 118:8 119:6 120:4 121:14 122:4 123:10 124:5 125:3 126:7 127:4 128:2 129:6 130:4 131:6 132:4 133:10 134:4 135:3 136:3 137:3 138:3 139:4 140:2 141:2 142:8 143:4 144:2 145:1 146:2 147:3 148:3 149:3 150:5 151:2 152:3 153:2 154:6 155:2 157:3 158:3 159:1 160:2 162:2 163:2 164:3 165:2 166:3 167:3 168:2 169:1 170:3 171:4 172:2 173:2 174:4 176:1 178:3 180:1 181:1 182:2 183:1 184:3 185:1 186:1 187:1 188:2 189:3 191:2 193:1 194:1 195:3 197:1 198:1 199:2 201:2 202:1 203:1 206:1 209:1 210:3 211:1 212:1 213:2 215:1 216:1 217:2 219:3 220:2 224:2 225:2 226:1 227:2 228:1 230:1 231:3 235:1 237:1 238:1 240:1 241:1 244:1 245:1 246:1 249:1 250:2 252:1 253:1 255:3 256:1 257:1 258:1 260:2 261:1 263:1 271:1 272:1 275:1 285:2 287:2 290:1 295:1 300:1 309:1 315:1 317:2 318:1 319:1 323:1 325:2 331:1 334:1 340:1 346:1 347:1 356:1 365:1 380:1 381:1 382:1 386:1 387:1 388:1 392:1 400:1 402:1 405:1 426:1 427:1 430:1 436:1 445:1 451:1 458:2 462:1 468:1 471:1 473:1 483:1 505:1 519:1 524:1 543:1 550:2 551:1 555:1 567:1 602:1 626:1 675:1 688:1 689:1 691:1 693:1 698:1 711:1 760:1 773:1 806:1 812:1 823:1 827:1 830:1 835:1 836:1 838:1 847:1 855:1 862:1 879:1
```

**gen7/results/golden-v2/gen21/train.rows**　间隔数 3135689。

TSV gen7/results/golden-v2/gen21/sample-00.tsv，gen7/results/golden-v2/gen21/sample-01.tsv，gen7/results/golden-v2/gen21/sample-02.tsv，gen7/results/golden-v2/gen21/sample-03.tsv

```text
1:7674 2:1205069 3:633782 4:470822 5:276322 6:170322 7:102477 8:63818 9:39122 10:25316 11:16314 12:11258 13:7845 14:5866 15:4601 16:3810 17:3248 18:2953 19:2730 20:2604 21:2463 22:2320 23:2358 24:2118 25:2087 26:2141 27:1902 28:1928 29:1920 30:1698 31:1732 32:1669 33:1634 34:1593 35:1531 36:1436 37:1406 38:1389 39:1400 40:1360 41:1292 42:1263 43:1290 44:1149 45:1098 46:1089 47:1007 48:1041 49:962 50:921 51:907 52:901 53:795 54:814 55:837 56:759 57:734 58:705 59:737 60:709 61:646 62:647 63:583 64:574 65:576 66:574 67:583 68:567 69:529 70:478 71:483 72:471 73:429 74:400 75:416 76:416 77:432 78:366 79:381 80:368 81:320 82:310 83:314 84:338 85:284 86:330 87:284 88:293 89:262 90:285 91:259 92:236 93:237 94:255 95:238 96:219 97:228 98:215 99:197 100:184 101:194 102:189 103:180 104:176 105:159 106:165 107:189 108:168 109:148 110:147 111:148 112:148 113:132 114:143 115:128 116:137 117:133 118:109 119:97 120:109 121:109 122:116 123:113 124:105 125:84 126:90 127:94 128:90 129:105 130:95 131:75 132:71 133:87 134:69 135:74 136:83 137:64 138:82 139:72 140:72 141:70 142:93 143:72 144:70 145:63 146:61 147:65 148:58 149:64 150:73 151:52 152:45 153:53 154:43 155:36 156:45 157:45 158:56 159:48 160:41 161:44 162:47 163:40 164:47 165:39 166:33 167:50 168:50 169:31 170:27 171:25 172:48 173:38 174:39 175:39 176:32 177:30 178:35 179:30 180:29 181:35 182:31 183:30 184:31 185:22 186:26 187:35 188:22 189:28 190:20 191:27 192:22 193:24 194:25 195:29 196:15 197:19 198:15 199:26 200:25 201:34 202:25 203:18 204:24 205:22 206:17 207:10 208:22 209:18 210:22 211:18 212:20 213:19 214:18 215:13 216:14 217:10 218:17 219:21 220:21 221:15 222:10 223:9 224:16 225:20 226:14 227:18 228:13 229:13 230:10 231:11 232:10 233:11 234:18 235:7 236:13 237:10 238:11 239:15 240:14 241:11 242:13 243:19 244:8 245:7 246:15 247:8 248:8 249:17 250:10 251:17 252:12 253:14 254:14 255:13 256:5 257:14 258:10 259:4 260:10 261:9 262:9 263:10 264:9 265:10 266:7 267:13 268:10 269:14 270:8 271:9 272:8 273:11 274:8 275:7 276:8 277:3 278:9 279:8 280:18 281:8 282:8 283:10 284:8 285:8 286:5 287:9 288:8 289:5 290:9 291:7 292:7 293:3 294:5 295:4 296:6 297:7 298:5 299:7 300:7 301:5 302:6 303:8 304:4 305:4 306:4 307:6 308:6 309:6 310:4 311:9 312:5 313:7 314:6 315:3 316:8 317:8 318:7 319:4 320:5 321:4 322:6 323:6 324:5 325:7 326:2 327:4 328:5 329:2 330:4 331:2 332:2 333:2 334:7 335:2 336:2 337:5 338:3 339:7 340:2 341:6 342:2 343:1 344:6 345:7 346:5 347:4 348:1 349:1 350:4 351:2 352:3 353:4 354:6 355:4 356:5 357:5 358:3 359:4 360:4 361:2 362:6 363:1 364:4 365:6 366:5 367:5 368:5 369:4 370:2 372:6 373:4 374:4 375:3 376:4 377:4 378:4 379:5 380:2 381:4 382:5 383:4 384:2 385:4 386:2 387:6 388:6 390:1 391:3 392:2 393:3 394:3 395:4 396:2 397:2 398:4 399:3 400:2 401:3 402:6 403:2 404:1 405:3 407:5 408:1 409:5 411:1 413:6 414:1 415:4 416:3 417:1 418:1 419:2 420:4 421:4 423:2 424:2 425:3 426:2 427:3 428:2 430:2 431:3 432:5 433:1 435:3 436:1 437:4 438:5 439:3 440:1 441:3 442:2 443:6 444:2 445:2 446:3 447:1 448:1 449:1 450:3 451:1 452:1 453:3 454:3 455:4 456:2 457:1 458:3 460:1 461:3 462:1 464:2 466:1 467:2 468:2 469:4 471:2 472:2 473:3 474:1 475:3 476:3 477:3 478:1 480:2 481:2 482:3 483:2 484:1 485:2 486:1 488:1 490:4 491:1 492:1 493:4 494:1 495:3 497:2 499:4 501:2 503:2 504:1 505:4 506:2 508:2 509:2 510:1 511:2 512:3 514:1 515:1 516:1 518:1 519:3 520:2 521:2 522:1 523:1 524:2 525:1 526:1 528:2 529:1 530:1 531:2 532:1 534:2 535:1 537:3 538:2 539:1 541:1 543:1 545:1 546:1 547:4 548:1 549:1 550:2 551:2 555:1 557:1 558:1 559:2 560:1 562:1 563:2 564:1 565:4 566:1 567:2 571:1 572:2 573:2 574:1 575:1 576:2 577:2 578:1 579:2 581:2 583:1 584:2 586:1 587:1 589:1 593:2 594:3 595:1 602:1 604:1 607:1 608:2 610:2 614:2 615:1 616:1 618:1 619:1 620:2 622:3 623:3 625:2 626:2 627:2 628:1 629:2 630:1 634:1 635:2 636:2 639:6 643:1 645:1 647:1 648:1 650:1 651:1 652:1 654:2 655:2 656:2 657:1 658:1 659:1 660:2 661:1 662:1 663:1 664:2 667:1 668:1 669:1 670:1 671:1 673:1 674:1 675:1 676:3 679:3 681:1 682:1 683:1 684:1 685:3 686:1 687:1 688:3 689:2 690:1 691:2 693:2 694:2 698:1 701:1 702:1 703:2 705:1 706:2 707:2 708:1 710:4 711:1 712:2 713:1 714:1 717:2 719:3 726:2 727:1 731:1 732:1 735:1 736:2 737:3 738:1 739:2 741:1 745:3 750:1 751:4 752:1 756:1 757:1 758:1 759:1 760:3 762:1 764:1 766:1 768:2 769:1 770:2 771:1 772:2 773:2 776:3 777:1 780:1 781:2 782:3 783:2 786:2 787:1 788:1 790:2 791:1 792:4 794:1 795:1 796:1 797:1 799:1 801:1 802:1 803:2 805:2 806:3 807:2 808:1 810:2 811:1 812:1 813:1 814:2 816:1 819:2 820:2 822:1 823:1 824:1 825:1 826:1 827:4 828:3 829:3 830:2 831:3 832:3 834:3 835:2 836:1 838:4 840:3 841:1 842:3 843:1 844:2 846:2 847:3 848:1 849:1 850:3 852:2 853:2 855:6 856:1 857:3 858:1 859:1 860:2 862:4 863:2 864:2 865:2 867:2 868:3 869:2 870:3 872:1 873:1 874:1 875:1 876:1 878:1 879:2 880:5 881:1 882:2 886:1 888:2 889:1 891:1 892:2 893:1 894:1 896:1 903:1 904:1 907:1 911:1 914:1 916:2 918:2 919:1 920:1 925:1 931:1
```

**gen7/results/overnight-gen22-25/gen22/prepared-0.rows**　间隔数 803762。

TSV gen7/results/overnight-gen22-25/gen22/sample-00.tsv

```text
1:1874 2:306706 3:161501 4:121465 5:71336 6:44037 7:26424 8:16688 9:10311 10:6555 11:4232 12:2828 13:2064 14:1480 15:1177 16:939 17:810 18:750 19:689 20:700 21:673 22:597 23:591 24:529 25:585 26:549 27:484 28:521 29:503 30:516 31:471 32:469 33:447 34:405 35:396 36:392 37:390 38:368 39:384 40:343 41:338 42:328 43:289 44:326 45:294 46:282 47:246 48:282 49:274 50:260 51:219 52:224 53:218 54:214 55:184 56:223 57:197 58:200 59:198 60:197 61:197 62:141 63:180 64:168 65:155 66:141 67:157 68:162 69:146 70:126 71:131 72:133 73:122 74:111 75:109 76:105 77:93 78:105 79:83 80:109 81:93 82:78 83:76 84:87 85:80 86:88 87:67 88:69 89:84 90:78 91:84 92:57 93:69 94:72 95:51 96:69 97:57 98:60 99:58 100:55 101:37 102:49 103:39 104:45 105:45 106:49 107:37 108:35 109:52 110:46 111:45 112:45 113:28 114:28 115:36 116:37 117:36 118:30 119:29 120:39 121:32 122:28 123:30 124:23 125:33 126:32 127:24 128:28 129:20 130:23 131:27 132:26 133:20 134:17 135:25 136:20 137:24 138:25 139:18 140:26 141:20 142:17 143:16 144:21 145:20 146:20 147:13 148:16 149:15 150:16 151:8 152:18 153:16 154:9 155:14 156:9 157:14 158:13 159:7 160:11 161:11 162:12 163:12 164:15 165:10 166:10 167:9 168:10 169:9 170:16 171:11 172:4 173:10 174:8 175:9 176:10 177:9 178:7 179:10 180:6 181:4 182:8 183:11 184:10 185:6 186:11 187:6 188:8 189:5 190:5 191:3 192:11 193:7 194:5 195:4 196:5 197:5 198:8 199:9 200:8 201:11 202:6 203:4 204:6 205:5 206:4 207:3 208:4 209:5 210:6 211:7 212:5 213:8 214:6 215:2 216:4 217:3 218:4 219:3 220:6 221:5 222:4 223:4 224:7 225:7 226:1 227:4 228:4 229:2 230:4 231:3 232:3 233:4 234:2 235:3 236:3 237:3 238:2 239:4 241:4 242:2 243:6 244:2 245:1 246:4 247:2 248:1 249:2 250:4 251:3 252:2 254:2 255:4 256:3 257:1 258:3 259:1 260:5 261:3 262:5 263:1 264:1 265:3 266:5 267:1 269:2 270:3 271:5 272:1 274:1 275:1 276:2 277:3 278:9 281:1 282:2 283:1 284:1 285:4 287:4 288:3 290:3 291:3 292:4 293:2 294:3 295:1 296:4 297:3 298:3 299:1 300:2 301:1 302:2 304:3 305:3 308:2 310:1 311:1 312:1 314:1 315:2 316:2 318:2 319:1 320:1 321:1 324:1 325:2 326:1 328:4 329:1 330:1 331:1 336:1 337:1 339:1 340:1 341:1 342:3 343:1 344:2 347:3 348:1 349:1 350:4 354:1 355:2 356:1 358:2 360:1 361:1 362:2 365:1 366:2 367:1 368:1 369:1 370:2 371:1 373:2 374:1 375:1 376:1 377:3 380:2 381:2 382:2 384:2 385:1 389:1 392:1 394:1 396:4 397:2 400:2 401:1 404:1 406:1 407:2 414:1 418:1 419:1 422:2 423:1 424:1 425:1 426:2 428:1 429:1 430:1 431:1 433:2 434:1 440:1 447:1 454:1 455:2 458:2 461:1 462:1 466:2 467:1 470:1 472:1 474:1 478:1 482:2 483:1 493:1 494:1 496:1 499:1 501:2 502:1 504:1 506:1 513:1 515:1 516:1 520:1 523:1 524:1 526:1 548:1 569:1 577:2 599:2 605:1 609:1 613:1 623:1 627:1 635:1 638:1 646:1 649:1 650:1 671:1 674:1 676:1 688:1 697:1 703:1 705:1 706:1 708:1 709:1 710:1 711:2 713:1 734:1 737:1 738:1 741:1 742:1 745:1 755:1 758:2 762:1 766:1 768:1 776:1 781:1 786:1 787:1 790:1 791:1 792:1 795:1 798:1 801:1 807:1 810:1 813:2 816:2 817:1 818:2 820:1 823:1 824:1 827:1 828:1 831:1 833:3 834:1 838:1 841:2 851:1 856:1 857:1 858:1 859:2 863:1 866:1 870:1 873:1 875:1 877:1 882:1 886:1 890:1 898:1 899:1 903:1 905:1
```

**gen7/results/overnight-gen22-25/gen22/prepared-1.rows**　间隔数 803365。

TSV gen7/results/overnight-gen22-25/gen22/sample-01.tsv

```text
1:1742 2:305655 3:161829 4:121388 5:71723 6:43932 7:26536 8:16687 9:10268 10:6574 11:4304 12:2927 13:1921 14:1532 15:1196 16:948 17:856 18:723 19:708 20:620 21:608 22:622 23:619 24:574 25:552 26:558 27:505 28:488 29:517 30:454 31:427 32:493 33:403 34:415 35:435 36:374 37:370 38:361 39:358 40:336 41:318 42:368 43:298 44:316 45:278 46:292 47:269 48:266 49:249 50:272 51:247 52:240 53:235 54:236 55:211 56:219 57:209 58:211 59:186 60:190 61:177 62:176 63:179 64:152 65:164 66:170 67:168 68:133 69:144 70:148 71:127 72:132 73:129 74:111 75:123 76:107 77:138 78:118 79:88 80:108 81:96 82:79 83:92 84:91 85:80 86:84 87:78 88:80 89:70 90:89 91:68 92:64 93:71 94:61 95:56 96:68 97:54 98:70 99:50 100:66 101:59 102:44 103:55 104:45 105:49 106:36 107:45 108:36 109:43 110:43 111:33 112:33 113:51 114:43 115:29 116:37 117:33 118:31 119:34 120:22 121:20 122:30 123:34 124:29 125:27 126:31 127:29 128:29 129:28 130:27 131:20 132:20 133:22 134:28 135:14 136:15 137:14 138:20 139:25 140:11 141:19 142:21 143:15 144:19 145:24 146:15 147:12 148:15 149:15 150:16 151:20 152:10 153:14 154:22 155:6 156:20 157:10 158:10 159:14 160:12 161:12 162:11 163:10 164:11 165:9 166:12 167:5 168:10 169:9 170:16 171:12 172:7 173:7 174:6 175:6 176:3 177:11 178:5 179:11 180:6 181:11 182:7 183:9 184:6 185:10 186:6 187:2 188:6 189:11 190:8 191:10 192:9 193:8 194:6 195:6 196:4 197:6 198:4 199:4 200:9 201:8 202:7 203:4 204:4 205:7 206:6 207:7 208:3 209:8 210:3 211:2 212:10 213:2 214:6 215:5 216:4 217:1 218:3 219:3 220:2 221:5 222:3 223:5 224:3 225:2 226:7 227:4 228:2 229:5 230:4 231:7 232:10 233:3 234:2 235:6 236:9 237:5 239:4 240:5 241:5 242:4 243:2 244:7 245:2 246:3 247:2 248:4 249:3 250:6 251:3 252:6 253:6 254:4 255:1 256:1 257:1 258:2 259:1 260:4 261:3 262:3 263:1 264:2 265:2 266:1 267:3 268:2 269:1 270:2 271:2 272:3 273:3 274:1 275:1 276:3 278:3 279:2 280:2 281:5 282:2 283:3 284:1 285:2 286:3 287:1 289:2 290:1 291:2 292:2 293:2 294:4 295:1 296:3 298:1 299:3 300:3 301:4 303:2 304:1 307:1 310:1 313:1 315:1 316:3 317:1 318:2 319:2 320:3 322:1 324:1 328:1 330:4 331:1 332:1 333:1 338:1 339:1 340:3 341:2 343:1 344:1 346:1 347:2 348:2 349:1 350:1 351:1 354:1 355:1 356:4 358:1 361:1 364:1 365:2 366:1 372:1 373:3 377:3 378:1 379:1 382:1 383:2 384:1 385:1 388:1 389:1 390:1 394:2 400:1 401:2 402:2 404:1 409:1 416:2 417:1 418:1 422:2 423:1 428:1 431:1 433:1 434:1 437:1 440:2 442:1 445:2 448:1 450:2 453:2 460:1 462:1 467:3 469:1 470:1 472:1 473:1 474:2 475:1 477:1 486:1 489:1 491:1 495:1 496:1 503:1 505:2 506:1 507:1 515:1 516:2 525:1 526:1 527:1 529:1 530:1 532:1 534:1 539:1 540:1 546:1 549:1 554:1 557:1 560:1 562:2 563:1 570:1 571:1 572:1 574:1 586:1 598:1 606:1 611:1 613:1 619:1 624:1 626:1 633:1 642:2 653:1 661:1 663:1 670:1 674:1 697:1 712:1 720:1 722:1 725:1 754:1 764:1 773:2 780:1 782:1 783:1 784:1 793:1 799:1 800:1 803:2 807:2 810:1 814:1 815:1 818:1 819:2 821:1 823:1 825:1 831:1 834:1 836:1 841:1 843:2 847:1 849:1 868:1 869:1 872:1 874:1 885:1 890:1 901:1 906:1 923:1 925:1 927:1
```

**gen7/results/overnight-gen22-25/gen22/prepared-2.rows**　间隔数 801188。

TSV gen7/results/overnight-gen22-25/gen22/sample-02.tsv

```text
1:1879 2:304798 3:161112 4:120523 5:71785 6:43948 7:26406 8:16776 9:10257 10:6575 11:4296 12:2978 13:1927 14:1531 15:1140 16:982 17:826 18:768 19:699 20:679 21:641 22:600 23:574 24:567 25:585 26:516 27:501 28:533 29:501 30:476 31:484 32:473 33:444 34:410 35:415 36:388 37:409 38:340 39:360 40:381 41:329 42:348 43:319 44:323 45:292 46:301 47:290 48:278 49:258 50:238 51:239 52:255 53:222 54:229 55:230 56:234 57:196 58:185 59:191 60:192 61:182 62:160 63:174 64:182 65:149 66:169 67:151 68:140 69:108 70:130 71:136 72:122 73:120 74:99 75:113 76:127 77:93 78:100 79:91 80:105 81:114 82:77 83:95 84:99 85:80 86:82 87:75 88:84 89:74 90:75 91:57 92:62 93:69 94:60 95:56 96:60 97:59 98:46 99:55 100:54 101:53 102:50 103:55 104:52 105:32 106:49 107:41 108:51 109:49 110:40 111:33 112:37 113:29 114:43 115:39 116:32 117:43 118:40 119:32 120:40 121:40 122:28 123:32 124:22 125:24 126:24 127:22 128:19 129:30 130:26 131:18 132:14 133:22 134:18 135:19 136:16 137:20 138:24 139:23 140:16 141:21 142:24 143:25 144:18 145:16 146:23 147:21 148:15 149:17 150:17 151:14 152:13 153:8 154:14 155:13 156:12 157:16 158:11 159:13 160:13 161:12 162:13 163:14 164:9 165:13 166:10 167:5 168:8 169:10 170:9 171:8 172:11 173:1 174:13 175:13 176:8 177:12 178:9 179:6 180:4 181:5 182:9 183:4 184:10 185:7 186:6 187:9 188:9 189:10 190:11 191:2 192:7 193:2 194:7 195:5 196:6 197:1 198:7 199:6 200:7 201:9 202:3 203:3 204:4 205:5 206:1 207:4 208:5 209:4 210:4 211:7 212:5 213:2 214:8 215:5 216:2 217:5 218:4 219:4 220:2 221:8 222:5 223:7 224:3 225:2 226:3 227:7 228:5 229:5 230:2 231:4 232:5 234:3 235:4 236:4 237:5 238:4 239:4 240:5 241:7 242:3 243:3 244:2 245:3 246:1 247:2 248:2 249:3 251:2 252:2 253:6 254:4 255:2 256:3 257:2 258:2 259:1 261:2 262:2 263:1 264:3 265:1 266:3 267:3 268:6 269:5 270:3 271:3 272:1 273:1 274:1 275:3 276:5 278:2 279:2 280:3 281:5 282:2 283:1 284:1 285:1 287:3 288:1 289:2 290:1 291:2 292:6 293:1 294:2 295:2 296:1 297:3 298:2 299:1 300:1 301:1 302:1 303:2 304:1 305:2 306:2 307:1 308:3 309:2 313:1 314:2 315:2 316:1 317:1 318:3 319:1 320:2 322:1 323:2 324:1 326:1 327:2 328:1 329:2 330:4 331:1 337:1 339:2 340:1 341:1 342:1 343:1 344:1 346:1 347:1 351:1 352:1 354:2 357:2 358:1 359:1 360:1 363:1 365:3 369:1 370:1 371:1 377:1 381:1 382:1 384:1 386:1 387:1 388:2 389:1 390:2 393:1 398:2 399:2 401:1 403:2 408:2 413:1 414:1 416:1 419:3 423:1 425:1 426:1 427:1 428:3 433:1 434:2 437:1 439:1 440:1 445:1 451:1 452:1 453:1 461:1 465:2 466:1 469:2 481:2 487:1 490:1 491:2 508:1 511:1 520:1 522:1 523:1 530:1 532:1 534:1 540:1 541:2 544:1 545:1 548:1 550:1 555:1 560:1 564:1 568:1 574:1 577:2 580:1 581:1 584:1 590:1 599:1 600:1 625:1 629:1 632:1 633:1 641:1 642:2 659:1 669:2 679:1 685:1 687:1 688:1 701:1 707:1 708:1 727:1 732:1 736:1 738:1 739:2 749:1 756:1 771:1 782:1 787:2 788:1 792:1 796:1 798:1 799:1 802:1 804:1 811:1 814:1 817:1 819:1 823:1 830:1 831:1 834:2 836:1 837:1 841:1 842:1 845:1 849:1 851:1 854:1 858:1 860:1 869:1 872:1 873:1 875:2 886:2 888:1 889:1 891:1 897:2 904:1 909:1 910:1 918:1
```

**gen7/results/overnight-gen22-25/gen22/prepared-3.rows**　间隔数 799156。

TSV gen7/results/overnight-gen22-25/gen22/sample-03.tsv

```text
1:1690 2:302983 3:160728 4:121463 5:71024 6:44126 7:26334 8:16697 9:10228 10:6689 11:4291 12:2882 13:1999 14:1594 15:1190 16:1021 17:854 18:757 19:707 20:715 21:664 22:626 23:596 24:590 25:520 26:525 27:502 28:531 29:456 30:505 31:470 32:442 33:410 34:418 35:376 36:401 37:389 38:381 39:353 40:366 41:339 42:319 43:290 44:313 45:323 46:279 47:270 48:291 49:253 50:253 51:236 52:240 53:255 54:241 55:203 56:218 57:190 58:217 59:203 60:172 61:158 62:166 63:162 64:148 65:159 66:163 67:136 68:163 69:145 70:127 71:133 72:150 73:129 74:135 75:86 76:111 77:99 78:103 79:90 80:91 81:82 82:100 83:105 84:80 85:90 86:71 87:74 88:89 89:66 90:74 91:76 92:56 93:64 94:68 95:50 96:59 97:59 98:45 99:62 100:41 101:56 102:50 103:45 104:45 105:59 106:44 107:47 108:36 109:55 110:29 111:45 112:32 113:39 114:34 115:38 116:32 117:26 118:30 119:28 120:31 121:29 122:35 123:29 124:21 125:24 126:19 127:26 128:34 129:22 130:19 131:23 132:25 133:25 134:24 135:23 136:27 137:24 138:21 139:18 140:26 141:16 142:9 143:11 144:19 145:16 146:20 147:17 148:15 149:10 150:27 151:13 152:12 153:12 154:12 155:10 156:15 157:9 158:13 159:13 160:11 161:14 162:9 163:17 164:11 165:14 166:14 167:9 168:9 169:11 170:7 171:8 172:12 173:11 174:8 175:8 176:13 177:7 178:7 179:3 180:12 181:7 182:7 183:9 184:17 185:6 186:6 187:15 188:8 189:9 190:7 191:4 192:2 193:8 194:8 195:4 196:11 197:9 198:5 199:4 200:6 201:9 202:7 203:6 204:3 205:5 206:10 207:2 208:8 209:3 210:5 211:3 212:5 213:7 214:5 215:7 216:7 217:5 218:3 219:1 220:6 221:3 222:3 223:5 224:2 225:1 226:5 227:2 228:6 229:5 230:5 231:1 232:4 233:6 234:6 235:3 236:2 237:3 238:6 239:4 240:5 241:2 242:3 243:2 244:4 245:3 246:5 247:2 248:3 249:2 250:2 251:4 252:2 253:2 255:1 256:8 257:4 258:4 259:2 260:2 261:1 262:1 263:4 264:3 267:3 268:4 270:1 271:5 273:3 275:3 276:2 277:4 278:2 279:2 280:2 281:2 283:1 284:4 285:2 286:1 287:1 288:3 289:2 290:2 291:4 293:3 295:1 296:4 297:1 298:4 299:2 300:4 301:2 304:2 306:3 307:1 308:1 309:1 310:2 311:2 312:3 313:1 315:4 316:3 317:1 320:1 321:1 322:1 323:2 324:2 325:1 326:1 327:3 328:2 330:1 331:1 332:1 333:1 334:2 335:2 336:1 337:1 338:1 339:3 340:1 341:1 342:2 343:1 345:1 347:1 348:2 349:2 352:1 353:1 354:2 355:1 357:2 358:1 359:2 360:1 362:1 363:2 366:1 368:1 370:1 371:2 372:2 373:2 374:1 375:1 377:1 378:1 384:1 391:1 392:2 393:2 395:1 397:1 398:1 401:3 404:1 407:1 409:1 410:1 414:1 416:1 421:1 422:1 427:2 430:1 431:1 432:2 434:1 437:1 438:1 441:1 443:1 445:2 447:1 453:1 460:1 469:1 473:1 478:1 483:1 484:1 487:1 494:1 496:1 498:1 502:1 516:1 520:1 522:1 527:1 535:1 543:1 544:1 546:1 547:1 548:1 552:1 557:1 564:1 577:1 578:1 580:1 584:1 597:1 598:1 602:1 612:1 615:1 617:1 618:1 624:2 634:1 636:1 637:2 641:1 647:1 666:1 667:1 681:1 690:1 691:1 693:2 701:1 709:1 711:1 713:1 714:2 728:2 735:1 738:1 749:1 751:1 753:1 760:1 772:1 776:2 778:1 792:1 795:1 796:1 798:1 804:1 805:1 808:1 811:1 815:1 817:1 820:1 824:1 825:2 832:1 836:1 840:1 842:1 848:1 854:2 855:1 856:2 857:2 859:1 861:1 862:2 863:1 864:1 869:1 870:1 871:1 877:1 879:1 882:1 886:1 888:1 890:1 894:1 897:1 898:1 912:1
```

**gen7/results/overnight-gen22-25/gen22/sample-00.rows**　间隔数 791183。

TSV gen7/results/overnight-gen22-25/gen22/sample-00.tsv

```text
1:1863 2:302100 3:158996 4:119489 5:70153 6:43324 7:25992 8:16431 9:10130 10:6444 11:4161 12:2786 13:2033 14:1452 15:1160 16:923 17:791 18:736 19:680 20:691 21:663 22:590 23:582 24:520 25:571 26:541 27:477 28:517 29:495 30:505 31:462 32:458 33:444 34:396 35:383 36:381 37:380 38:355 39:379 40:335 41:333 42:325 43:287 44:319 45:290 46:279 47:243 48:275 49:270 50:251 51:217 52:224 53:216 54:212 55:182 56:216 57:193 58:196 59:195 60:196 61:193 62:139 63:180 64:167 65:152 66:139 67:156 68:161 69:142 70:125 71:129 72:128 73:121 74:111 75:108 76:102 77:92 78:104 79:83 80:105 81:93 82:78 83:75 84:85 85:80 86:85 87:67 88:69 89:82 90:78 91:84 92:57 93:69 94:71 95:50 96:69 97:57 98:58 99:56 100:54 101:35 102:48 103:38 104:44 105:45 106:48 107:36 108:35 109:51 110:44 111:45 112:43 113:28 114:28 115:35 116:35 117:36 118:29 119:28 120:39 121:32 122:28 123:30 124:23 125:33 126:32 127:23 128:28 129:19 130:23 131:27 132:26 133:19 134:16 135:24 136:19 137:23 138:25 139:18 140:26 141:19 142:17 143:16 144:21 145:19 146:20 147:13 148:15 149:15 150:16 151:8 152:17 153:16 154:9 155:14 156:9 157:14 158:13 159:7 160:10 161:10 162:12 163:12 164:15 165:10 166:10 167:9 168:10 169:9 170:15 171:11 172:4 173:10 174:8 175:9 176:9 177:9 178:8 179:10 180:6 181:4 182:8 183:11 184:10 185:6 186:10 187:6 188:7 189:4 190:5 191:3 192:11 193:7 194:4 195:3 196:5 197:5 198:8 199:9 200:8 201:11 202:6 203:4 204:6 205:5 206:4 207:3 208:4 209:5 210:6 211:7 212:5 213:8 214:5 215:2 216:4 217:3 218:4 219:3 220:6 221:5 222:3 223:4 224:7 225:6 226:1 227:4 228:4 229:2 230:4 231:3 232:3 233:4 234:2 235:3 236:3 237:3 238:2 239:4 241:4 242:2 243:5 244:2 245:1 246:4 247:2 248:1 249:2 250:4 251:3 252:2 254:2 255:4 256:3 257:1 258:3 259:1 260:5 261:3 262:5 263:1 264:1 265:3 266:5 267:1 269:2 270:3 271:5 272:1 274:1 275:1 276:2 277:3 278:9 281:1 282:2 283:1 284:1 285:4 287:4 288:3 290:3 291:3 292:4 293:2 294:3 295:1 296:4 297:3 298:3 299:1 300:2 301:1 302:2 304:3 305:3 308:2 310:1 311:1 312:1 314:1 315:2 316:2 318:2 319:1 320:1 321:1 324:1 325:2 326:1 328:4 329:1 330:1 331:1 336:1 337:1 339:1 340:1 341:1 342:3 343:1 344:2 347:3 348:1 349:1 350:4 354:1 355:2 358:2 360:1 361:1 362:2 365:1 366:2 367:1 368:1 369:1 370:1 371:1 373:2 374:1 375:1 376:1 377:3 380:2 381:2 382:2 384:2 385:1 389:1 392:1 394:1 396:4 397:2 400:2 401:1 404:1 406:1 407:2 414:1 418:1 419:1 422:2 423:1 424:1 425:1 426:2 428:1 429:1 430:1 431:1 433:2 434:1 440:1 447:1 454:1 455:2 458:2 461:1 462:1 466:2 467:1 470:1 472:1 474:1 478:1 482:2 483:1 493:1 494:1 496:1 499:1 501:2 502:1 504:1 506:1 513:1 515:1 516:1 520:1 523:1 524:1 526:1 548:1 569:1 577:2 599:2 605:1 609:1 613:1 623:1 627:1 635:1 638:1 646:1 649:1 650:1 671:1 674:1 676:1 688:1 697:1 703:1 705:1 706:1 708:1 709:1 710:1 711:2 734:1 737:1 738:1 741:1 742:1 745:1 755:1 758:2 762:1 766:1 768:1 776:1 781:1 786:1 787:1 790:1 791:1 792:1 795:1 798:1 801:1 807:1 810:1 813:2 816:2 817:1 818:2 820:1 823:1 824:1 827:1 828:1 831:1 833:3 834:1 838:1 841:2 851:1 856:1 857:1 858:1 859:2 863:1 866:1 870:1 873:1 875:1 877:1 882:1 886:1 890:1 898:1 899:1 903:1 905:1
```

**gen7/results/overnight-gen22-25/gen22/sample-01.rows**　间隔数 790767。

TSV gen7/results/overnight-gen22-25/gen22/sample-01.tsv

```text
1:1726 2:301110 3:159202 4:119501 5:70530 6:43207 7:26123 8:16399 9:10095 10:6452 11:4243 12:2879 13:1888 14:1504 15:1173 16:930 17:835 18:714 19:701 20:602 21:603 22:613 23:611 24:569 25:543 26:542 27:495 28:478 29:512 30:449 31:421 32:487 33:398 34:410 35:428 36:369 37:363 38:352 39:351 40:332 41:316 42:364 43:295 44:311 45:272 46:286 47:261 48:261 49:240 50:267 51:244 52:237 53:233 54:228 55:211 56:211 57:205 58:209 59:180 60:185 61:173 62:173 63:177 64:149 65:163 66:168 67:162 68:130 69:143 70:147 71:126 72:130 73:125 74:110 75:121 76:106 77:137 78:118 79:87 80:105 81:95 82:78 83:89 84:88 85:79 86:83 87:77 88:80 89:69 90:88 91:67 92:63 93:68 94:60 95:53 96:67 97:54 98:69 99:50 100:64 101:59 102:42 103:54 104:43 105:49 106:36 107:45 108:34 109:43 110:42 111:33 112:32 113:49 114:43 115:29 116:37 117:31 118:30 119:33 120:22 121:20 122:30 123:34 124:29 125:27 126:31 127:28 128:29 129:27 130:25 131:20 132:20 133:22 134:28 135:14 136:15 137:14 138:20 139:25 140:11 141:19 142:19 143:15 144:19 145:24 146:15 147:12 148:15 149:15 150:15 151:19 152:10 153:13 154:22 155:6 156:20 157:10 158:10 159:14 160:10 161:12 162:11 163:10 164:11 165:8 166:12 167:5 168:10 169:9 170:16 171:12 172:7 173:7 174:6 175:6 176:3 177:11 178:4 179:11 180:6 181:10 182:6 183:9 184:6 185:10 186:6 187:2 188:6 189:11 190:8 191:9 192:9 193:8 194:6 195:6 196:4 197:6 198:4 199:4 200:9 201:8 202:7 203:4 204:4 205:7 206:6 207:6 208:3 209:8 210:3 211:2 212:10 213:2 214:6 215:5 216:4 217:1 218:3 219:3 220:2 221:5 222:3 223:5 224:3 225:2 226:7 227:4 228:2 229:5 230:4 231:6 232:10 233:3 234:2 235:6 236:9 237:5 239:4 240:5 241:5 242:4 243:2 244:7 245:2 246:2 247:2 248:4 249:3 250:6 251:3 252:6 253:6 254:4 255:1 256:1 257:1 258:2 259:1 260:4 261:3 262:3 263:1 264:2 265:2 266:1 267:3 268:2 269:1 270:2 271:2 272:3 273:3 274:1 275:1 276:3 278:3 279:2 280:2 281:5 282:2 283:3 284:1 285:2 286:3 287:1 289:1 290:1 291:2 292:2 293:2 294:4 295:1 296:3 298:1 299:3 300:3 301:4 303:2 304:1 307:1 310:1 313:1 315:1 316:3 317:1 318:1 319:2 320:3 322:1 324:1 328:1 330:4 331:1 332:1 333:1 338:1 339:1 340:3 341:2 343:1 344:1 346:1 347:2 348:2 349:1 350:1 351:1 354:1 355:1 356:4 358:1 361:1 364:1 365:2 366:1 372:1 373:2 377:3 378:1 379:1 382:1 383:2 384:1 385:1 388:1 389:1 390:1 394:2 400:1 401:2 402:2 404:1 409:1 416:2 417:1 418:1 422:2 423:1 428:1 431:1 433:1 434:1 437:1 440:2 442:1 445:2 448:1 450:2 453:2 460:1 462:1 467:3 469:1 470:1 472:1 473:1 474:2 475:1 477:1 486:1 489:1 491:1 495:1 503:1 505:2 506:1 507:1 515:1 516:2 525:1 526:1 527:1 529:1 530:1 532:1 534:1 539:1 540:1 546:1 549:1 554:1 557:1 560:1 562:2 563:1 570:1 571:1 572:1 574:1 586:1 598:1 606:1 611:1 613:1 619:1 624:1 626:1 633:1 642:2 653:1 661:1 663:1 670:1 674:1 697:1 712:1 720:1 722:1 725:1 754:1 764:1 773:2 780:1 782:1 783:1 784:1 793:1 799:1 800:1 803:2 807:2 810:1 814:1 815:1 818:1 819:2 821:1 823:1 825:1 831:1 834:1 836:1 841:1 843:2 847:1 849:1 868:1 869:1 872:1 874:1 885:1 890:1 901:1 906:1 923:1 925:1 927:1
```

**gen7/results/overnight-gen22-25/gen22/sample-02.rows**　间隔数 788619。

TSV gen7/results/overnight-gen22-25/gen22/sample-02.tsv

```text
1:1867 2:300188 3:158595 4:118579 5:70646 6:43211 7:25937 8:16498 9:10089 10:6481 11:4216 12:2930 13:1894 14:1506 15:1124 16:970 17:811 18:758 19:691 20:675 21:632 22:589 23:562 24:561 25:574 26:506 27:487 28:520 29:493 30:468 31:477 32:468 33:433 34:403 35:412 36:383 37:405 38:333 39:353 40:377 41:320 42:341 43:312 44:319 45:290 46:297 47:286 48:273 49:254 50:234 51:235 52:251 53:217 54:227 55:227 56:230 57:190 58:181 59:188 60:188 61:181 62:159 63:172 64:180 65:148 66:163 67:149 68:137 69:107 70:129 71:135 72:121 73:117 74:97 75:110 76:126 77:90 78:99 79:90 80:104 81:112 82:75 83:92 84:99 85:80 86:81 87:75 88:83 89:73 90:75 91:54 92:62 93:68 94:60 95:55 96:60 97:58 98:45 99:54 100:52 101:53 102:49 103:55 104:50 105:32 106:46 107:41 108:51 109:48 110:40 111:32 112:36 113:29 114:40 115:39 116:32 117:42 118:40 119:32 120:40 121:39 122:28 123:32 124:20 125:22 126:23 127:21 128:18 129:29 130:25 131:18 132:14 133:22 134:18 135:19 136:16 137:20 138:24 139:23 140:16 141:20 142:24 143:25 144:18 145:16 146:23 147:21 148:14 149:17 150:17 151:14 152:13 153:8 154:13 155:13 156:12 157:15 158:11 159:13 160:13 161:11 162:13 163:14 164:9 165:13 166:10 167:5 168:7 169:10 170:9 171:7 172:11 173:1 174:13 175:13 176:8 177:12 178:9 179:6 180:4 181:5 182:8 183:4 184:10 185:7 186:6 187:9 188:9 189:10 190:11 191:2 192:7 193:2 194:7 195:5 196:6 197:1 198:7 199:5 200:7 201:8 202:3 203:3 204:4 205:5 206:1 207:4 208:4 209:4 210:4 211:7 212:5 213:2 214:8 215:5 216:2 217:5 218:4 219:4 220:2 221:8 222:5 223:7 224:3 225:1 226:3 227:6 228:5 229:5 230:2 231:4 232:5 234:3 235:4 236:4 237:5 238:4 239:4 240:5 241:7 242:3 243:3 244:2 245:3 246:1 247:2 248:2 249:3 251:2 252:2 253:5 254:4 255:2 256:3 257:2 258:2 259:1 261:2 262:2 263:1 264:3 265:1 266:3 267:3 268:6 269:5 270:3 271:3 272:1 273:1 274:1 275:3 276:5 278:2 279:2 280:3 281:5 282:2 283:1 284:1 285:1 287:3 288:1 289:2 290:1 291:2 292:6 293:1 294:2 295:2 296:1 297:3 298:2 299:1 300:1 301:1 302:1 303:2 304:1 305:2 306:2 307:1 308:3 309:2 313:1 314:2 315:2 316:1 317:1 318:3 319:1 320:2 322:1 323:2 324:1 326:1 327:2 328:1 329:2 330:4 331:1 337:1 339:2 340:1 341:1 342:1 344:1 346:1 347:1 351:1 352:1 354:2 357:2 358:1 359:1 360:1 363:1 365:3 369:1 370:1 371:1 377:1 381:1 382:1 384:1 386:1 387:1 388:1 389:1 390:2 393:1 398:2 399:2 401:1 403:2 408:2 413:1 414:1 416:1 419:3 423:1 425:1 426:1 427:1 428:3 433:1 434:2 437:1 439:1 440:1 445:1 451:1 452:1 453:1 461:1 465:2 466:1 469:2 481:2 487:1 490:1 491:2 508:1 511:1 520:1 522:1 523:1 530:1 532:1 534:1 540:1 541:2 544:1 545:1 548:1 550:1 555:1 560:1 564:1 568:1 574:1 577:2 580:1 581:1 584:1 590:1 599:1 600:1 625:1 629:1 632:1 633:1 641:1 642:2 659:1 669:2 679:1 685:1 687:1 688:1 701:1 707:1 708:1 727:1 732:1 736:1 738:1 739:2 749:1 756:1 771:1 782:1 787:2 788:1 796:1 798:1 799:1 802:1 804:1 811:1 814:1 817:1 819:1 823:1 830:1 831:1 834:2 836:1 837:1 841:1 842:1 849:1 851:1 854:1 858:1 860:1 869:1 872:1 873:1 875:2 886:2 889:1 891:1 897:2 904:1 909:1 910:1 918:1
```

**gen7/results/overnight-gen22-25/gen22/sample-03.rows**　间隔数 786555。

TSV gen7/results/overnight-gen22-25/gen22/sample-03.tsv

```text
1:1680 2:298338 3:158224 4:119545 5:69850 6:43391 7:25910 8:16399 9:10042 10:6594 11:4226 12:2822 13:1966 14:1567 15:1169 16:1001 17:839 18:744 19:697 20:707 21:659 22:620 23:585 24:582 25:507 26:520 27:492 28:527 29:445 30:496 31:462 32:438 33:400 34:413 35:372 36:394 37:379 38:370 39:346 40:363 41:333 42:317 43:285 44:306 45:317 46:274 47:265 48:285 49:248 50:251 51:232 52:235 53:255 54:235 55:201 56:212 57:187 58:214 59:196 60:169 61:153 62:163 63:160 64:147 65:156 66:162 67:132 68:162 69:141 70:125 71:127 72:147 73:127 74:134 75:85 76:110 77:97 78:101 79:90 80:90 81:82 82:98 83:104 84:78 85:89 86:71 87:71 88:89 89:66 90:72 91:75 92:54 93:61 94:66 95:50 96:58 97:58 98:45 99:62 100:41 101:55 102:50 103:45 104:44 105:59 106:43 107:46 108:36 109:53 110:29 111:43 112:32 113:39 114:34 115:37 116:32 117:25 118:30 119:28 120:30 121:29 122:35 123:29 124:21 125:22 126:18 127:26 128:34 129:22 130:19 131:22 132:24 133:24 134:24 135:23 136:26 137:24 138:21 139:17 140:26 141:16 142:9 143:11 144:19 145:16 146:20 147:15 148:15 149:10 150:27 151:13 152:12 153:12 154:12 155:10 156:15 157:9 158:13 159:13 160:11 161:13 162:9 163:17 164:11 165:14 166:14 167:9 168:9 169:10 170:7 171:8 172:12 173:11 174:8 175:8 176:12 177:7 178:7 179:3 180:12 181:7 182:7 183:9 184:16 185:6 186:6 187:15 188:8 189:9 190:7 191:4 192:2 193:7 194:8 195:4 196:11 197:9 198:5 199:4 200:6 201:9 202:6 203:6 204:3 205:5 206:10 207:2 208:7 209:3 210:5 211:3 212:5 213:7 214:5 215:7 216:7 217:5 218:2 219:1 220:6 221:3 222:3 223:5 224:2 225:1 226:5 227:2 228:6 229:5 230:5 231:1 232:4 233:6 234:6 235:3 236:2 237:3 238:6 239:4 240:5 241:2 242:3 243:2 244:4 245:3 246:5 247:2 248:3 249:2 250:2 251:4 252:2 253:2 255:1 256:8 257:4 258:4 259:2 260:2 261:1 262:1 263:4 264:3 267:3 268:4 270:1 271:5 273:3 275:3 276:2 277:4 278:2 279:2 280:2 281:2 283:1 284:4 285:2 286:1 287:1 288:3 289:2 290:2 291:4 293:3 295:1 296:3 297:1 298:4 299:2 300:4 301:2 304:2 306:2 307:1 308:1 309:1 310:2 311:2 312:3 313:1 315:4 316:3 317:1 320:1 321:1 322:1 323:2 324:1 325:1 326:1 327:3 328:2 330:1 331:1 332:1 333:1 334:2 335:2 336:1 337:1 338:1 339:3 340:1 341:1 342:2 343:1 345:1 347:1 348:2 349:2 352:1 353:1 354:2 355:1 357:2 358:1 359:2 360:1 362:1 363:2 366:1 368:1 370:1 371:2 372:2 373:2 374:1 375:1 377:1 378:1 384:1 391:1 392:2 393:2 395:1 397:1 398:1 401:3 407:1 409:1 410:1 414:1 416:1 421:1 422:1 427:2 430:1 431:1 432:2 434:1 437:1 438:1 441:1 443:1 445:2 447:1 453:1 460:1 469:1 473:1 483:1 484:1 487:1 494:1 496:1 498:1 502:1 516:1 520:1 522:1 527:1 535:1 543:1 544:1 546:1 547:1 548:1 552:1 557:1 564:1 577:1 578:1 580:1 584:1 597:1 598:1 602:1 612:1 615:1 617:1 618:1 624:2 634:1 636:1 637:2 641:1 647:1 666:1 667:1 681:1 690:1 691:1 693:2 701:1 711:1 713:1 714:2 728:2 735:1 738:1 749:1 751:1 753:1 760:1 772:1 776:2 778:1 792:1 795:1 796:1 798:1 804:1 805:1 808:1 811:1 815:1 817:1 820:1 824:1 825:2 832:1 836:1 840:1 842:1 848:1 854:2 855:1 856:2 857:2 859:1 861:1 862:2 863:1 864:1 869:1 870:1 871:1 877:1 879:1 882:1 886:1 888:1 890:1 894:1 897:1 898:1 912:1
```

**gen7/results/overnight-gen22-25/gen22/split-train.rows**　间隔数 2997124。

TSV gen7/results/overnight-gen22-25/gen22/sample-00.tsv，gen7/results/overnight-gen22-25/gen22/sample-01.tsv，gen7/results/overnight-gen22-25/gen22/sample-02.tsv，gen7/results/overnight-gen22-25/gen22/sample-03.tsv

```text
1:6758 2:1140897 3:602934 4:453024 5:266859 6:164225 7:98675 8:62427 9:38313 10:24614 11:16015 12:10849 13:7401 14:5732 15:4399 16:3638 17:3102 18:2790 19:2634 20:2557 21:2433 22:2273 23:2241 24:2110 25:2076 26:1996 27:1848 28:1923 29:1853 30:1843 31:1728 32:1760 33:1589 34:1543 35:1510 36:1451 37:1438 38:1345 39:1358 40:1330 41:1240 42:1270 43:1111 44:1186 45:1105 46:1076 47:1003 48:1034 49:960 50:946 51:891 52:899 53:882 54:851 55:774 56:825 57:732 58:759 59:716 60:698 61:655 62:601 63:647 64:610 65:583 66:599 67:571 68:564 69:502 70:492 71:490 72:496 73:458 74:423 75:403 76:427 77:401 78:400 79:342 80:386 81:363 82:318 83:342 84:331 85:320 86:302 87:276 88:312 89:271 90:303 91:265 92:224 93:248 94:241 95:199 96:247 97:216 98:203 99:216 100:206 101:188 102:180 103:183 104:170 105:174 106:165 107:161 108:148 109:190 110:148 111:142 112:137 113:137 114:139 115:130 116:131 117:128 118:121 119:119 120:127 121:111 122:113 123:118 124:89 125:93 126:100 127:90 128:106 129:93 130:85 131:84 132:79 133:81 134:81 135:76 136:71 137:75 138:87 139:74 140:78 141:70 142:68 143:62 144:74 145:72 146:75 147:56 148:54 149:56 150:71 151:51 152:46 153:45 154:52 155:41 156:54 157:47 158:45 159:46 160:41 161:42 162:43 163:51 164:46 165:44 166:42 167:27 168:35 169:35 170:43 171:36 172:30 173:27 174:30 175:35 176:29 177:38 178:26 179:30 180:27 181:24 182:24 183:31 184:38 185:27 186:26 187:31 188:29 189:33 190:27 191:18 192:29 193:24 194:23 195:18 196:24 197:20 198:22 199:21 200:30 201:33 202:20 203:17 204:16 205:21 206:21 207:15 208:15 209:19 210:17 211:19 212:23 213:18 214:24 215:18 216:16 217:14 218:13 219:11 220:14 221:21 222:13 223:20 224:15 225:10 226:13 227:13 228:17 229:16 230:15 231:14 232:20 233:11 234:12 235:12 236:18 237:16 238:12 239:15 240:15 241:18 242:12 243:11 244:14 245:9 246:11 247:8 248:10 249:9 250:12 251:11 252:11 253:11 254:10 255:6 256:14 257:8 258:11 259:5 260:11 261:8 262:11 263:6 264:8 265:6 266:8 267:10 268:12 269:7 270:9 271:15 272:4 273:7 274:3 275:8 276:11 277:6 278:15 279:5 280:6 281:12 282:6 283:6 284:7 285:8 286:4 287:8 288:7 289:5 290:7 291:9 292:12 293:8 294:8 295:5 296:11 297:6 298:9 299:7 300:10 301:8 302:3 303:4 304:7 305:4 306:4 307:3 308:6 309:3 310:3 311:3 312:4 313:3 314:3 315:8 316:8 317:3 318:4 319:3 320:6 321:2 322:2 323:4 324:4 325:3 326:3 327:5 328:8 329:2 330:10 331:4 332:2 333:2 334:2 335:2 336:2 337:3 338:2 339:5 340:6 341:5 342:6 343:3 344:4 345:1 346:2 347:7 348:5 349:3 350:5 351:2 352:2 353:1 354:6 355:3 356:4 357:4 358:5 359:3 360:3 361:2 362:3 363:3 364:1 365:5 366:4 367:1 368:2 369:2 370:3 371:4 372:3 373:6 374:2 375:2 376:1 377:8 378:2 379:1 380:2 381:3 382:4 383:2 384:5 385:2 386:1 387:1 388:2 389:3 390:3 391:1 392:3 393:3 394:3 395:1 396:4 397:2 398:3 399:1 400:3 401:7 402:2 404:1 406:1 407:3 408:2 409:2 410:1 413:1 414:3 416:4 417:1 418:2 419:4 421:1 422:5 423:3 424:1 425:2 426:3 427:2 428:5 430:2 431:3 432:2 433:4 434:3 437:2 438:1 439:1 440:4 441:1 442:1 443:1 445:5 447:2 448:1 450:2 451:1 452:1 453:3 455:2 458:1 460:2 461:2 462:2 465:2 466:2 467:4 469:4 470:1 472:2 473:2 474:2 475:1 477:1 478:1 481:2 482:2 483:2 484:1 486:1 487:2 490:1 491:2 493:1 494:2 496:2 498:1 499:1 501:2 502:2 503:1 505:2 506:2 507:1 511:1 513:1 515:2 516:4 520:2 522:1 523:2 524:1 525:1 526:2 527:1 529:1 530:2 532:2 534:1 535:1 539:1 540:2 541:2 543:1 544:2 545:1 546:2 547:1 548:3 549:1 550:1 552:1 554:1 557:2 560:2 562:2 563:1 564:2 568:1 569:1 570:1 571:1 572:1 574:2 577:4 578:1 580:2 581:1 584:2 586:1 590:1 597:1 598:2 599:3 600:1 602:1 605:1 606:1 611:1 612:1 613:2 615:1 617:1 618:1 619:1 623:1 624:2 625:1 626:1 627:1 629:1 632:1 633:2 634:1 635:1 636:1 637:2 641:2 642:4 646:1 647:1 649:1 650:1 653:1 659:1 661:1 663:1 666:1 667:1 669:2 670:1 671:1 674:2 676:1 679:1 681:1 685:1 687:1 688:1 690:1 691:1 693:2 697:2 701:2 703:1 705:1 706:1 707:1 708:2 709:1 710:1 711:3 712:1 713:1 714:2 720:1 722:1 725:1 727:1 728:2 732:1 734:1 735:1 736:1 737:1 738:3 739:2 741:1 742:1 745:1 749:2 751:1 753:1 754:1 755:1 756:1 758:2 760:1 762:1 764:1 766:1 768:1 771:1 772:1 773:2 776:3 780:1 781:1 782:2 783:1 784:1 786:1 787:3 788:1 790:1 791:1 792:2 793:1 795:1 796:2 798:3 799:2 801:1 802:1 803:1 804:1 805:1 807:3 808:1 810:2 811:2 813:2 814:2 815:2 816:2 817:3 818:3 819:3 820:2 821:1 823:3 824:2 825:2 827:1 828:1 830:1 831:3 832:1 833:3 834:4 836:3 837:1 838:1 840:1 841:4 842:2 843:2 847:1 848:1 849:2 851:2 854:3 855:1 856:3 857:3 858:2 859:3 861:1 862:2 863:2 864:1 866:1 868:1 869:3 870:2 871:1 872:2 873:2 874:1 875:3 877:2 879:1 882:1 885:1 886:4 888:1 889:1 890:3 891:1 894:1 897:2 898:2 899:1 901:1 903:1 904:1 905:1 906:1 909:1 910:1 912:1 918:1 923:1 925:1 927:1
```

**gen7/results/overnight-gen22-25/gen22/split-val.rows**　间隔数 160000。

TSV gen7/results/overnight-gen22-25/gen22/sample-00.tsv，gen7/results/overnight-gen22-25/gen22/sample-01.tsv，gen7/results/overnight-gen22-25/gen22/sample-02.tsv，gen7/results/overnight-gen22-25/gen22/sample-03.tsv

```text
1:378 2:60839 3:32083 4:24090 5:14320 6:8908 7:5287 8:3300 9:2043 10:1357 11:831 12:568 13:380 14:297 15:227 16:186 17:174 18:162 19:135 20:118 21:124 22:139 23:99 24:122 25:119 26:113 27:103 28:119 29:92 30:75 31:94 32:91 33:86 34:79 35:85 36:76 37:89 38:65 39:71 40:77 41:62 42:77 43:68 44:69 45:64 46:60 47:52 48:60 49:52 50:57 51:37 52:48 53:39 54:51 55:47 56:44 57:43 58:41 59:43 60:40 61:45 62:33 63:42 64:33 65:36 66:33 67:28 68:26 69:31 70:34 71:27 72:30 73:32 74:29 75:21 76:17 77:15 78:22 79:8 80:18 81:19 82:11 83:18 84:19 85:8 86:18 87:14 88:9 89:19 90:10 91:15 92:12 93:18 94:16 95:9 96:7 97:11 98:14 99:6 100:5 101:14 102:9 103:9 104:11 105:11 106:8 107:7 108:8 109:5 110:7 111:11 112:6 113:8 114:6 115:10 116:5 117:6 118:8 119:2 120:4 121:9 122:8 123:7 124:4 125:11 126:4 127:8 128:3 129:4 130:7 131:3 132:5 133:6 134:5 135:4 136:5 137:6 138:3 139:9 140:1 141:4 142:1 143:5 144:3 145:3 146:3 147:5 148:5 149:1 150:4 151:3 152:6 153:4 154:4 155:2 156:2 157:1 158:2 159:1 160:3 161:4 162:2 163:2 165:1 166:4 167:1 168:1 169:3 170:4 171:2 172:4 173:2 174:5 175:1 176:3 177:1 178:2 180:1 181:2 182:5 183:2 184:4 185:2 186:2 187:1 188:1 189:1 190:4 194:2 196:2 197:1 198:2 199:1 201:3 202:2 204:1 205:1 208:3 209:1 210:1 212:2 213:1 215:1 216:1 220:2 222:1 223:1 226:3 227:3 229:1 232:2 233:2 234:1 235:4 239:1 243:1 244:1 246:1 249:1 251:1 252:1 253:2 255:2 256:1 261:1 263:1 264:1 266:1 269:1 272:1 276:1 277:1 278:1 279:1 280:1 281:1 285:1 287:1 291:2 294:1 297:1 298:1 305:1 310:1 315:1 316:1 318:2 319:1 320:1 322:1 329:1 339:2 349:1 355:1 365:1 397:1 399:1 403:2 404:1 427:1 429:1 434:2 437:1 453:1 454:1 458:1 466:1 470:1 474:1 489:1 491:1 495:1 504:1 508:1 520:1 522:1 527:1 534:1 555:1 577:1 609:1 624:1 638:1 688:1 778:1 795:1 800:1 803:1 804:1 825:1 860:1 882:1 897:1
```

**gen7/results/overnight-gen22-25/gen22/train.rows**　间隔数 3157124。

TSV gen7/results/overnight-gen22-25/gen22/sample-00.tsv，gen7/results/overnight-gen22-25/gen22/sample-01.tsv，gen7/results/overnight-gen22-25/gen22/sample-02.tsv，gen7/results/overnight-gen22-25/gen22/sample-03.tsv

```text
1:7136 2:1201736 3:635017 4:477114 5:281179 6:173133 7:103962 8:65727 9:40356 10:25971 11:16846 12:11417 13:7781 14:6029 15:4626 16:3824 17:3276 18:2952 19:2769 20:2675 21:2557 22:2412 23:2340 24:2232 25:2195 26:2109 27:1951 28:2042 29:1945 30:1918 31:1822 32:1851 33:1675 34:1622 35:1595 36:1527 37:1527 38:1410 39:1429 40:1407 41:1302 42:1347 43:1179 44:1255 45:1169 46:1136 47:1055 48:1094 49:1012 50:1003 51:928 52:947 53:921 54:902 55:821 56:869 57:775 58:800 59:759 60:738 61:700 62:634 63:689 64:643 65:619 66:632 67:599 68:590 69:533 70:526 71:517 72:526 73:490 74:452 75:424 76:444 77:416 78:422 79:350 80:404 81:382 82:329 83:360 84:350 85:328 86:320 87:290 88:321 89:290 90:313 91:280 92:236 93:266 94:257 95:208 96:254 97:227 98:217 99:222 100:211 101:202 102:189 103:192 104:181 105:185 106:173 107:168 108:156 109:195 110:155 111:153 112:143 113:145 114:145 115:140 116:136 117:134 118:129 119:121 120:131 121:120 122:121 123:125 124:93 125:104 126:104 127:98 128:109 129:97 130:92 131:87 132:84 133:87 134:86 135:80 136:76 137:81 138:90 139:83 140:79 141:74 142:69 143:67 144:77 145:75 146:78 147:61 148:59 149:57 150:75 151:54 152:52 153:49 154:56 155:43 156:56 157:48 158:47 159:47 160:44 161:46 162:45 163:53 164:46 165:45 166:46 167:28 168:36 169:38 170:47 171:38 172:34 173:29 174:35 175:36 176:32 177:39 178:28 179:30 180:28 181:26 182:29 183:33 184:42 185:29 186:28 187:32 188:30 189:34 190:31 191:18 192:29 193:24 194:25 195:18 196:26 197:21 198:24 199:22 200:30 201:36 202:22 203:17 204:17 205:22 206:21 207:15 208:18 209:20 210:18 211:19 212:25 213:19 214:24 215:19 216:17 217:14 218:13 219:11 220:16 221:21 222:14 223:21 224:15 225:10 226:16 227:16 228:17 229:17 230:15 231:14 232:22 233:13 234:13 235:16 236:18 237:16 238:12 239:16 240:15 241:18 242:12 243:12 244:15 245:9 246:12 247:8 248:10 249:10 250:12 251:12 252:12 253:13 254:10 255:8 256:15 257:8 258:11 259:5 260:11 261:9 262:11 263:7 264:9 265:6 266:9 267:10 268:12 269:8 270:9 271:15 272:5 273:7 274:3 275:8 276:12 277:7 278:16 279:6 280:7 281:13 282:6 283:6 284:7 285:9 286:4 287:9 288:7 289:5 290:7 291:11 292:12 293:8 294:9 295:5 296:11 297:7 298:10 299:7 300:10 301:8 302:3 303:4 304:7 305:5 306:4 307:3 308:6 309:3 310:4 311:3 312:4 313:3 314:3 315:9 316:9 317:3 318:6 319:4 320:7 321:2 322:3 323:4 324:4 325:3 326:3 327:5 328:8 329:3 330:10 331:4 332:2 333:2 334:2 335:2 336:2 337:3 338:2 339:7 340:6 341:5 342:6 343:3 344:4 345:1 346:2 347:7 348:5 349:4 350:5 351:2 352:2 353:1 354:6 355:4 356:4 357:4 358:5 359:3 360:3 361:2 362:3 363:3 364:1 365:6 366:4 367:1 368:2 369:2 370:3 371:4 372:3 373:6 374:2 375:2 376:1 377:8 378:2 379:1 380:2 381:3 382:4 383:2 384:5 385:2 386:1 387:1 388:2 389:3 390:3 391:1 392:3 393:3 394:3 395:1 396:4 397:3 398:3 399:2 400:3 401:7 402:2 403:2 404:2 406:1 407:3 408:2 409:2 410:1 413:1 414:3 416:4 417:1 418:2 419:4 421:1 422:5 423:3 424:1 425:2 426:3 427:3 428:5 429:1 430:2 431:3 432:2 433:4 434:5 437:3 438:1 439:1 440:4 441:1 442:1 443:1 445:5 447:2 448:1 450:2 451:1 452:1 453:4 454:1 455:2 458:2 460:2 461:2 462:2 465:2 466:3 467:4 469:4 470:2 472:2 473:2 474:3 475:1 477:1 478:1 481:2 482:2 483:2 484:1 486:1 487:2 489:1 490:1 491:3 493:1 494:2 495:1 496:2 498:1 499:1 501:2 502:2 503:1 504:1 505:2 506:2 507:1 508:1 511:1 513:1 515:2 516:4 520:3 522:2 523:2 524:1 525:1 526:2 527:2 529:1 530:2 532:2 534:2 535:1 539:1 540:2 541:2 543:1 544:2 545:1 546:2 547:1 548:3 549:1 550:1 552:1 554:1 555:1 557:2 560:2 562:2 563:1 564:2 568:1 569:1 570:1 571:1 572:1 574:2 577:5 578:1 580:2 581:1 584:2 586:1 590:1 597:1 598:2 599:3 600:1 602:1 605:1 606:1 609:1 611:1 612:1 613:2 615:1 617:1 618:1 619:1 623:1 624:3 625:1 626:1 627:1 629:1 632:1 633:2 634:1 635:1 636:1 637:2 638:1 641:2 642:4 646:1 647:1 649:1 650:1 653:1 659:1 661:1 663:1 666:1 667:1 669:2 670:1 671:1 674:2 676:1 679:1 681:1 685:1 687:1 688:2 690:1 691:1 693:2 697:2 701:2 703:1 705:1 706:1 707:1 708:2 709:1 710:1 711:3 712:1 713:1 714:2 720:1 722:1 725:1 727:1 728:2 732:1 734:1 735:1 736:1 737:1 738:3 739:2 741:1 742:1 745:1 749:2 751:1 753:1 754:1 755:1 756:1 758:2 760:1 762:1 764:1 766:1 768:1 771:1 772:1 773:2 776:3 778:1 780:1 781:1 782:2 783:1 784:1 786:1 787:3 788:1 790:1 791:1 792:2 793:1 795:2 796:2 798:3 799:2 800:1 801:1 802:1 803:2 804:2 805:1 807:3 808:1 810:2 811:2 813:2 814:2 815:2 816:2 817:3 818:3 819:3 820:2 821:1 823:3 824:2 825:3 827:1 828:1 830:1 831:3 832:1 833:3 834:4 836:3 837:1 838:1 840:1 841:4 842:2 843:2 847:1 848:1 849:2 851:2 854:3 855:1 856:3 857:3 858:2 859:3 860:1 861:1 862:2 863:2 864:1 866:1 868:1 869:3 870:2 871:1 872:2 873:2 874:1 875:3 877:2 879:1 882:2 885:1 886:4 888:1 889:1 890:3 891:1 894:1 897:3 898:2 899:1 901:1 903:1 904:1 905:1 906:1 909:1 910:1 912:1 918:1 923:1 925:1 927:1
```

**gen7/results/overnight-gen22-25/gen23/prepared-0.rows**　间隔数 799232。

TSV gen7/results/overnight-gen22-25/gen23/sample-00.tsv

```text
1:1521 2:303917 3:160891 4:120892 5:71020 6:44267 7:26306 8:16536 9:10246 10:6591 11:4242 12:2921 13:2052 14:1503 15:1189 16:967 17:863 18:771 19:724 20:665 21:667 22:568 23:590 24:619 25:543 26:538 27:514 28:503 29:484 30:463 31:462 32:440 33:425 34:418 35:431 36:411 37:405 38:375 39:357 40:329 41:297 42:365 43:305 44:290 45:287 46:327 47:281 48:272 49:231 50:237 51:224 52:250 53:198 54:222 55:201 56:238 57:210 58:168 59:222 60:173 61:177 62:173 63:159 64:182 65:166 66:130 67:153 68:138 69:131 70:144 71:132 72:122 73:122 74:115 75:101 76:109 77:113 78:113 79:114 80:97 81:94 82:92 83:92 84:91 85:67 86:75 87:82 88:84 89:77 90:93 91:70 92:78 93:65 94:65 95:60 96:50 97:53 98:71 99:50 100:47 101:60 102:60 103:39 104:41 105:41 106:41 107:34 108:46 109:34 110:37 111:31 112:40 113:38 114:31 115:51 116:33 117:39 118:38 119:32 120:33 121:30 122:37 123:25 124:29 125:29 126:15 127:26 128:30 129:27 130:28 131:22 132:17 133:17 134:22 135:19 136:21 137:18 138:23 139:21 140:16 141:21 142:26 143:18 144:21 145:16 146:22 147:17 148:20 149:17 150:14 151:16 152:12 153:18 154:14 155:13 156:17 157:18 158:6 159:8 160:9 161:10 162:10 163:11 164:13 165:9 166:8 167:10 168:12 169:12 170:9 171:11 172:12 173:9 174:10 175:9 176:9 177:8 178:7 179:14 180:10 181:10 182:5 183:13 184:5 185:8 186:5 187:5 188:11 189:5 190:7 191:8 192:13 193:8 194:7 195:12 196:6 197:3 198:5 199:9 200:5 201:5 202:6 203:6 204:8 205:6 206:5 207:3 208:4 209:6 210:7 211:3 212:5 213:4 214:3 215:2 216:5 217:2 218:4 219:3 220:5 221:3 222:1 223:7 224:2 225:3 226:7 227:1 228:3 229:3 230:4 231:3 232:2 233:7 234:3 235:7 236:3 237:1 238:2 239:7 240:3 241:3 242:2 244:1 245:4 246:2 247:5 249:2 250:2 251:2 252:3 253:3 254:5 256:1 257:3 258:2 259:1 260:3 261:1 262:7 264:2 265:3 266:3 267:1 269:3 270:1 271:5 272:2 274:1 275:2 276:2 277:2 278:2 280:1 281:2 282:2 284:2 285:3 286:4 287:2 288:3 289:2 290:3 291:1 292:1 296:2 297:1 298:2 299:1 301:2 302:3 303:1 304:2 305:4 310:1 311:2 312:3 315:3 316:2 317:1 319:5 320:1 321:3 322:1 323:1 327:1 328:1 329:2 330:1 331:1 332:2 334:1 335:3 338:2 340:3 341:1 342:2 345:3 346:1 348:1 350:1 351:2 353:2 356:1 357:1 358:2 359:2 361:1 362:1 363:2 364:1 365:1 366:1 367:3 370:1 372:1 374:1 376:1 377:1 378:1 379:2 380:1 381:1 382:1 384:1 387:1 389:1 391:1 393:1 394:3 395:1 396:1 399:3 401:1 402:1 404:1 405:1 406:1 407:1 408:1 409:3 412:1 415:1 417:1 420:1 424:1 428:1 436:1 439:1 446:1 448:1 451:1 454:2 457:1 462:1 463:1 464:1 465:1 466:2 468:1 472:1 473:1 474:1 475:1 477:1 483:3 486:2 488:1 491:1 492:1 495:1 496:1 502:1 504:1 506:1 508:2 514:1 515:1 516:1 525:1 532:1 537:1 540:1 541:1 544:1 572:1 573:1 586:1 590:1 611:1 624:1 629:1 635:1 637:2 642:1 652:1 660:1 661:1 677:1 694:1 697:1 701:1 704:2 705:1 736:1 744:1 746:1 748:2 751:1 754:1 756:1 762:1 763:1 767:1 769:1 770:1 772:1 779:1 782:1 787:1 788:1 795:1 798:1 803:1 805:1 809:1 812:1 827:1 834:1 835:1 838:1 840:1 841:2 844:1 847:1 849:1 851:1 857:1 858:1 863:1 865:1 867:1 871:1 873:1 876:1 877:1 880:1 885:1 886:1 898:1 904:1 910:1 950:1
```

**gen7/results/overnight-gen22-25/gen23/prepared-1.rows**　间隔数 797888。

TSV gen7/results/overnight-gen22-25/gen23/sample-01.tsv

```text
1:1344 2:303366 3:160070 4:121469 5:71343 6:43925 7:26166 8:16478 9:10206 10:6540 11:4214 12:2921 13:1990 14:1543 15:1230 16:960 17:869 18:758 19:661 20:652 21:656 22:594 23:575 24:571 25:591 26:523 27:510 28:500 29:476 30:456 31:475 32:413 33:414 34:401 35:404 36:392 37:403 38:414 39:344 40:333 41:400 42:324 43:322 44:275 45:307 46:286 47:307 48:278 49:250 50:274 51:256 52:264 53:214 54:228 55:195 56:186 57:182 58:199 59:205 60:195 61:169 62:187 63:164 64:156 65:148 66:139 67:136 68:136 69:134 70:146 71:143 72:120 73:138 74:102 75:118 76:109 77:103 78:91 79:108 80:98 81:88 82:105 83:92 84:78 85:79 86:75 87:90 88:78 89:73 90:77 91:60 92:69 93:53 94:62 95:75 96:69 97:52 98:59 99:51 100:49 101:45 102:59 103:46 104:55 105:42 106:44 107:31 108:56 109:43 110:40 111:41 112:36 113:29 114:29 115:39 116:41 117:34 118:36 119:46 120:23 121:32 122:30 123:31 124:26 125:41 126:28 127:29 128:28 129:26 130:35 131:24 132:16 133:26 134:22 135:19 136:16 137:30 138:16 139:17 140:27 141:11 142:24 143:24 144:16 145:18 146:9 147:20 148:13 149:10 150:19 151:22 152:17 153:16 154:9 155:5 156:6 157:9 158:19 159:8 160:16 161:12 162:14 163:8 164:7 165:18 166:4 167:10 168:8 169:9 170:15 171:12 172:10 173:12 174:5 175:9 176:8 177:10 178:11 179:3 180:7 181:5 182:12 183:6 184:11 185:4 186:5 187:8 188:7 189:7 190:6 191:9 192:7 193:5 194:6 195:4 196:12 197:5 198:4 199:4 200:7 201:5 202:8 203:5 204:7 205:6 206:4 207:3 208:4 209:7 210:4 211:8 212:6 213:4 214:2 215:3 216:6 217:4 218:7 219:2 220:6 221:1 222:3 223:2 224:5 225:1 226:2 227:2 228:2 229:4 230:7 231:2 232:5 233:5 234:2 235:4 236:7 237:3 238:5 239:2 240:4 241:6 242:2 243:1 244:6 245:5 246:5 247:6 248:1 249:6 250:3 251:3 252:3 253:3 254:3 255:5 256:3 258:2 259:2 260:3 261:1 262:2 263:4 264:1 265:2 266:4 267:1 268:1 269:3 270:2 271:2 272:3 273:2 274:2 275:1 276:2 277:1 278:1 279:2 280:1 281:2 282:1 283:3 284:1 285:5 286:2 287:5 288:1 289:4 290:1 291:1 292:1 293:4 294:2 295:1 296:1 297:1 298:2 300:1 301:2 302:2 303:1 304:1 305:3 306:1 308:2 310:3 311:1 312:1 313:1 314:3 317:1 319:2 320:3 321:1 322:1 324:2 325:2 327:3 328:1 329:3 330:1 331:4 332:1 333:1 334:1 336:2 338:2 339:1 340:3 341:1 342:3 343:1 348:2 349:1 351:1 352:1 353:2 354:1 355:3 357:2 358:1 359:1 361:1 363:3 365:1 366:3 367:1 369:1 370:1 373:2 375:1 377:1 380:1 383:1 384:1 388:2 391:3 395:2 396:1 397:1 398:2 400:1 401:1 405:1 409:1 410:1 411:1 413:2 415:2 416:1 419:3 430:1 432:1 434:1 438:1 446:1 449:1 454:1 456:1 457:1 460:1 465:1 473:1 474:1 475:1 477:2 480:1 481:1 482:1 483:1 487:1 490:1 492:1 494:1 497:1 501:1 504:1 506:1 509:1 512:1 518:1 539:1 542:1 543:2 545:1 547:1 549:1 554:1 558:1 564:2 567:1 569:3 571:1 573:1 576:1 577:1 583:1 595:1 596:1 598:1 604:1 607:1 612:1 617:1 620:1 623:1 630:1 631:1 636:1 644:1 649:1 666:2 672:1 673:1 684:1 691:1 693:1 695:1 714:1 729:1 741:1 742:1 755:2 760:1 763:1 770:1 772:1 773:1 775:2 777:1 778:1 782:1 785:2 800:2 802:1 816:1 819:1 820:1 826:1 833:1 834:1 837:2 848:2 853:1 855:1 856:1 857:1 858:1 859:1 860:1 861:1 862:1 864:2 867:1 870:1 872:1 875:2 876:1 878:2 890:1 892:1 896:1 900:1 914:1
```

**gen7/results/overnight-gen22-25/gen23/prepared-2.rows**　间隔数 799803。

TSV gen7/results/overnight-gen22-25/gen23/sample-02.tsv

```text
1:1595 2:303786 3:161158 4:120657 5:71255 6:44229 7:26552 8:16593 9:10171 10:6650 11:4169 12:2919 13:2097 14:1545 15:1179 16:960 17:857 18:772 19:671 20:685 21:625 22:611 23:550 24:550 25:516 26:551 27:537 28:498 29:463 30:507 31:460 32:478 33:437 34:438 35:417 36:406 37:393 38:353 39:359 40:362 41:393 42:360 43:310 44:335 45:306 46:294 47:275 48:271 49:282 50:260 51:254 52:242 53:242 54:202 55:204 56:180 57:182 58:183 59:190 60:204 61:184 62:172 63:167 64:162 65:164 66:152 67:132 68:133 69:146 70:132 71:126 72:127 73:116 74:130 75:116 76:116 77:95 78:121 79:91 80:112 81:70 82:69 83:105 84:95 85:84 86:86 87:90 88:74 89:75 90:81 91:63 92:95 93:50 94:71 95:82 96:59 97:56 98:62 99:48 100:47 101:53 102:59 103:41 104:56 105:37 106:41 107:53 108:44 109:44 110:45 111:45 112:50 113:41 114:33 115:32 116:38 117:32 118:34 119:35 120:36 121:34 122:30 123:36 124:30 125:32 126:31 127:33 128:24 129:15 130:30 131:20 132:20 133:18 134:28 135:23 136:18 137:14 138:26 139:19 140:17 141:18 142:15 143:17 144:23 145:17 146:14 147:15 148:10 149:18 150:10 151:10 152:13 153:18 154:15 155:8 156:15 157:10 158:20 159:15 160:12 161:9 162:18 163:8 164:15 165:9 166:8 167:9 168:8 169:7 170:11 171:13 172:9 173:13 174:4 175:4 176:12 177:10 178:5 179:7 180:9 181:13 182:3 183:12 184:5 185:5 186:5 187:7 188:4 189:7 190:12 191:4 192:7 193:7 194:5 195:6 196:7 197:4 198:7 199:6 200:6 201:9 202:3 203:3 204:8 205:4 206:3 207:2 208:6 209:6 210:3 211:6 212:3 213:3 214:5 215:8 216:5 217:6 218:6 219:5 220:3 221:1 222:4 223:2 224:5 225:7 226:3 227:2 229:4 230:4 231:3 232:3 233:2 234:2 235:4 236:4 237:4 238:3 239:5 240:2 241:2 242:4 243:7 244:4 245:1 246:3 247:2 249:2 250:3 251:1 252:2 253:1 254:2 255:3 257:2 258:3 259:1 260:1 261:3 262:2 263:2 264:4 265:2 266:1 267:3 268:3 269:5 270:2 271:3 272:2 273:2 274:2 275:7 276:1 277:2 278:4 279:1 280:5 281:1 282:1 286:2 287:6 288:1 289:2 290:3 291:1 292:1 293:2 294:1 295:2 296:1 297:1 298:1 299:2 301:1 302:3 303:1 304:1 305:4 306:1 308:1 309:1 310:2 311:1 312:3 315:1 318:5 321:1 326:1 327:3 329:1 330:1 331:2 332:2 336:2 337:4 338:1 339:3 340:1 341:1 342:1 344:1 345:1 346:2 348:1 349:1 356:1 358:1 359:2 360:1 362:1 363:2 364:3 365:1 366:1 368:1 370:1 371:4 373:1 377:3 380:1 384:3 385:1 386:1 387:1 388:2 391:1 392:1 393:2 400:1 404:1 408:1 409:1 411:2 417:1 420:1 423:1 424:2 426:1 427:1 428:1 429:1 435:1 449:1 452:1 454:1 461:1 467:1 469:1 470:1 473:1 478:1 482:1 489:1 491:1 494:1 495:1 497:2 500:1 505:1 508:1 511:1 512:3 521:2 525:1 528:1 532:1 533:1 554:1 562:1 564:1 567:1 568:1 573:2 579:1 581:1 590:1 597:1 600:2 610:1 613:1 620:1 636:1 652:1 662:1 668:1 670:1 671:1 696:2 701:1 726:1 728:1 730:1 737:1 756:1 759:1 769:1 771:1 778:1 783:1 785:2 786:1 792:1 793:1 800:1 803:1 809:1 815:1 819:2 823:1 827:1 829:1 833:1 838:1 839:2 840:1 841:1 844:1 845:1 847:1 849:1 850:2 851:1 855:1 856:1 858:1 865:2 867:1 868:2 877:2 885:1 886:1 889:1 890:1 891:1 892:1 893:1 895:1 910:1 913:1
```

**gen7/results/overnight-gen22-25/gen23/prepared-3.rows**　间隔数 795526。

TSV gen7/results/overnight-gen22-25/gen23/sample-03.tsv

```text
1:1458 2:301097 3:160762 4:120692 5:70936 6:44128 7:26316 8:16737 9:10056 10:6614 11:4272 12:2911 13:2013 14:1567 15:1148 16:1021 17:816 18:748 19:713 20:641 21:587 22:574 23:605 24:574 25:543 26:569 27:505 28:500 29:482 30:459 31:452 32:462 33:414 34:401 35:407 36:382 37:365 38:381 39:353 40:328 41:318 42:316 43:316 44:277 45:300 46:307 47:271 48:262 49:248 50:266 51:233 52:241 53:238 54:209 55:224 56:204 57:190 58:219 59:199 60:196 61:177 62:161 63:156 64:153 65:159 66:174 67:147 68:161 69:128 70:130 71:139 72:99 73:109 74:123 75:105 76:91 77:102 78:98 79:92 80:87 81:74 82:96 83:95 84:85 85:97 86:85 87:75 88:73 89:77 90:72 91:72 92:67 93:54 94:68 95:65 96:47 97:73 98:66 99:51 100:64 101:48 102:61 103:49 104:56 105:41 106:41 107:38 108:42 109:39 110:43 111:38 112:31 113:39 114:42 115:33 116:40 117:45 118:37 119:33 120:25 121:40 122:22 123:30 124:26 125:32 126:26 127:31 128:23 129:20 130:22 131:16 132:24 133:23 134:15 135:24 136:16 137:17 138:23 139:15 140:19 141:18 142:22 143:22 144:17 145:16 146:18 147:12 148:19 149:16 150:7 151:12 152:18 153:9 154:15 155:11 156:18 157:16 158:13 159:14 160:11 161:13 162:16 163:6 164:8 165:12 166:6 167:7 168:8 169:20 170:6 171:13 172:13 173:9 174:9 175:5 176:13 177:7 178:10 179:8 180:8 181:8 182:7 183:10 184:5 185:9 186:5 187:7 188:7 189:5 190:7 191:5 192:6 193:9 194:5 195:3 196:4 197:6 198:3 199:6 200:4 201:8 202:4 203:11 204:3 205:4 206:7 207:4 208:5 209:4 210:6 211:3 212:5 213:7 214:5 215:9 216:4 217:4 218:6 219:3 220:4 221:6 222:1 223:5 224:1 225:4 226:7 227:7 228:2 229:8 230:6 231:5 232:3 233:3 234:11 235:7 236:4 237:4 238:1 239:5 240:2 241:2 242:5 243:4 244:5 246:4 247:5 248:2 249:4 250:3 251:3 252:2 253:1 254:5 255:2 256:2 257:3 258:4 259:3 260:7 261:3 262:1 264:1 265:1 266:1 267:4 268:2 269:2 270:4 271:5 272:2 273:3 274:3 275:1 276:2 277:4 278:1 279:2 280:2 281:2 282:2 283:1 284:3 285:1 286:2 288:1 289:3 290:3 291:2 292:2 293:1 294:2 295:2 297:2 298:1 299:2 301:2 302:4 303:1 304:2 305:1 306:1 307:1 309:1 310:1 311:1 312:1 313:1 315:3 317:2 319:3 320:1 321:2 322:1 323:1 324:2 325:1 326:1 328:1 329:1 330:1 331:2 332:2 333:1 334:2 335:1 336:1 337:1 339:1 341:1 342:1 345:1 347:1 348:1 349:1 353:1 354:1 355:1 359:2 363:1 364:1 365:2 367:1 368:1 369:1 370:2 376:1 377:2 379:1 380:2 382:1 383:1 384:1 387:2 388:1 390:2 394:1 395:2 396:1 398:1 399:2 403:1 405:1 410:1 412:1 413:1 415:3 418:1 420:1 421:1 424:1 425:2 430:1 431:1 432:1 433:1 437:1 438:2 439:1 441:1 442:1 450:2 458:1 467:1 469:1 470:1 473:1 474:1 475:1 479:1 480:1 481:1 487:1 493:2 494:1 498:1 499:1 503:1 508:2 512:1 518:1 525:1 526:1 533:1 543:1 549:1 562:1 572:1 578:1 580:1 581:1 589:1 595:2 606:1 616:1 618:1 628:1 630:1 635:1 642:1 646:1 657:1 660:1 667:1 670:1 686:1 692:1 712:1 713:1 734:1 755:1 756:1 757:1 758:1 761:1 765:1 768:1 776:1 780:1 783:1 784:1 786:1 793:1 795:1 796:1 799:1 806:1 807:2 810:1 814:1 821:1 824:2 830:1 831:1 834:1 839:1 841:1 842:2 850:2 856:1 863:2 869:2 871:1 875:1 881:1 886:1 888:1
```

**gen7/results/overnight-gen22-25/gen23/sample-00.rows**　间隔数 786647。

TSV gen7/results/overnight-gen22-25/gen23/sample-00.tsv

```text
1:1513 2:299283 3:158443 4:118899 5:69834 6:43522 7:25877 8:16250 9:10084 10:6484 11:4174 12:2870 13:2020 14:1480 15:1173 16:946 17:849 18:755 19:715 20:657 21:660 22:556 23:577 24:610 25:533 26:529 27:502 28:494 29:480 30:457 31:453 32:435 33:418 34:408 35:426 36:405 37:401 38:369 39:351 40:327 41:294 42:360 43:301 44:287 45:278 46:320 47:280 48:268 49:229 50:233 51:223 52:240 53:196 54:219 55:198 56:236 57:204 58:166 59:218 60:168 61:172 62:170 63:156 64:172 65:163 66:130 67:153 68:135 69:129 70:144 71:129 72:120 73:122 74:115 75:100 76:107 77:111 78:112 79:111 80:94 81:94 82:92 83:88 84:91 85:65 86:73 87:81 88:83 89:76 90:92 91:69 92:77 93:63 94:63 95:58 96:50 97:52 98:71 99:50 100:46 101:60 102:60 103:39 104:41 105:39 106:40 107:34 108:45 109:34 110:37 111:31 112:40 113:36 114:30 115:50 116:33 117:39 118:38 119:32 120:33 121:30 122:37 123:25 124:28 125:29 126:13 127:26 128:29 129:27 130:28 131:22 132:17 133:17 134:21 135:19 136:20 137:18 138:22 139:20 140:15 141:20 142:25 143:17 144:21 145:16 146:21 147:17 148:20 149:17 150:14 151:16 152:12 153:18 154:14 155:13 156:17 157:18 158:6 159:8 160:9 161:10 162:10 163:11 164:13 165:9 166:7 167:10 168:12 169:12 170:9 171:10 172:12 173:9 174:10 175:9 176:9 177:8 178:7 179:13 180:10 181:10 182:5 183:13 184:5 185:8 186:5 187:5 188:11 189:5 190:7 191:8 192:13 193:8 194:7 195:12 196:6 197:3 198:5 199:9 200:4 201:5 202:6 203:6 204:8 205:6 206:4 207:3 208:4 209:6 210:7 211:3 212:5 213:4 214:3 215:2 216:5 217:2 218:4 219:3 220:5 221:3 222:1 223:7 224:2 225:3 226:7 227:1 228:3 229:3 230:4 231:3 232:2 233:7 234:3 235:7 236:3 237:1 238:2 239:7 240:3 241:3 242:2 244:1 245:4 246:2 247:5 249:2 250:2 251:2 252:3 253:3 254:5 256:1 257:2 258:2 259:1 260:3 261:1 262:7 264:2 265:3 266:3 267:1 269:3 270:1 271:5 272:2 275:2 276:2 277:2 278:2 280:1 281:2 282:2 284:2 285:3 286:4 287:2 288:3 289:2 290:3 291:1 292:1 296:2 297:1 298:2 299:1 301:2 302:3 303:1 304:2 305:3 310:1 311:2 312:3 315:3 316:2 317:1 319:5 320:1 321:3 322:1 323:1 327:1 328:1 329:2 330:1 331:1 332:2 334:1 335:3 338:2 340:3 341:1 342:1 345:3 346:1 348:1 350:1 351:2 353:2 356:1 357:1 358:2 359:2 361:1 362:1 363:2 364:1 365:1 366:1 367:3 370:1 372:1 374:1 376:1 377:1 378:1 379:2 380:1 381:1 382:1 384:1 387:1 389:1 391:1 393:1 394:3 395:1 396:1 399:3 401:1 402:1 404:1 405:1 406:1 407:1 408:1 409:3 412:1 415:1 417:1 420:1 424:1 428:1 436:1 439:1 446:1 448:1 451:1 454:2 457:1 462:1 463:1 464:1 465:1 466:2 468:1 472:1 473:1 474:1 475:1 477:1 483:3 486:2 488:1 491:1 492:1 495:1 496:1 502:1 504:1 506:1 508:2 514:1 515:1 516:1 525:1 532:1 537:1 540:1 541:1 544:1 572:1 573:1 586:1 590:1 611:1 624:1 629:1 635:1 637:2 642:1 652:1 660:1 661:1 677:1 694:1 697:1 701:1 704:2 705:1 736:1 744:1 746:1 748:2 751:1 754:1 756:1 762:1 763:1 767:1 769:1 770:1 772:1 779:1 782:1 787:1 788:1 795:1 798:1 803:1 805:1 809:1 812:1 827:1 834:1 835:1 838:1 840:1 841:2 844:1 847:1 849:1 851:1 857:1 858:1 863:1 865:1 867:1 871:1 873:1 876:1 877:1 880:1 885:1 886:1 898:1 904:1 910:1 950:1
```

**gen7/results/overnight-gen22-25/gen23/sample-01.rows**　间隔数 785303。

TSV gen7/results/overnight-gen22-25/gen23/sample-01.tsv

```text
1:1332 2:298848 3:157523 4:119405 5:70184 6:43205 7:25747 8:16227 9:10047 10:6421 11:4131 12:2871 13:1953 14:1523 15:1212 16:942 17:848 18:753 19:651 20:639 21:644 22:580 23:572 24:559 25:585 26:515 27:504 28:496 29:468 30:450 31:463 32:410 33:410 34:394 35:397 36:385 37:395 38:404 39:341 40:330 41:391 42:321 43:314 44:272 45:302 46:280 47:299 48:276 49:246 50:271 51:255 52:261 53:212 54:223 55:190 56:183 57:180 58:195 59:200 60:193 61:163 62:185 63:162 64:156 65:145 66:137 67:136 68:133 69:131 70:142 71:143 72:119 73:138 74:100 75:116 76:106 77:100 78:88 79:105 80:97 81:87 82:104 83:89 84:78 85:79 86:75 87:89 88:75 89:72 90:74 91:60 92:68 93:53 94:60 95:75 96:68 97:52 98:58 99:50 100:47 101:44 102:59 103:45 104:53 105:41 106:43 107:31 108:55 109:42 110:40 111:41 112:36 113:28 114:29 115:39 116:40 117:33 118:34 119:45 120:22 121:32 122:30 123:29 124:26 125:41 126:28 127:29 128:28 129:24 130:35 131:24 132:16 133:25 134:22 135:18 136:15 137:30 138:16 139:16 140:26 141:11 142:24 143:24 144:16 145:18 146:8 147:20 148:13 149:10 150:19 151:21 152:16 153:16 154:8 155:5 156:6 157:9 158:18 159:8 160:16 161:12 162:13 163:8 164:7 165:18 166:3 167:10 168:7 169:9 170:15 171:12 172:10 173:12 174:4 175:9 176:7 177:9 178:11 179:3 180:7 181:5 182:11 183:6 184:11 185:4 186:5 187:8 188:7 189:7 190:6 191:9 192:7 193:5 194:5 195:4 196:12 197:5 198:4 199:4 200:7 201:5 202:8 203:5 204:7 205:6 206:4 207:3 208:4 209:7 210:4 211:8 212:6 213:4 214:2 215:3 216:6 217:4 218:7 219:2 220:6 221:1 222:3 223:2 224:5 225:1 226:2 227:2 228:2 229:4 230:7 231:2 232:5 233:5 234:2 235:4 236:7 237:3 238:4 239:2 240:4 241:6 242:2 243:1 244:6 245:5 246:5 247:6 248:1 249:6 250:3 251:3 252:2 253:2 254:3 255:5 256:3 258:2 259:2 260:3 261:1 262:2 263:4 264:1 265:1 266:4 267:1 268:1 269:3 270:2 271:2 272:2 273:2 274:2 275:1 276:2 277:1 278:1 279:2 280:1 281:2 282:1 283:3 284:1 285:5 286:2 287:5 288:1 289:3 290:1 291:1 292:1 293:4 294:2 295:1 296:1 297:1 298:2 300:1 301:2 302:2 303:1 304:1 305:3 306:1 308:2 310:3 311:1 312:1 313:1 314:3 317:1 319:2 320:3 321:1 322:1 324:2 325:2 327:3 328:1 329:3 331:4 332:1 333:1 334:1 336:2 338:2 339:1 340:3 341:1 342:3 343:1 348:2 349:1 351:1 352:1 353:2 354:1 355:3 357:2 358:1 359:1 361:1 363:3 365:1 366:3 367:1 369:1 370:1 373:2 375:1 377:1 380:1 383:1 384:1 388:2 391:2 395:2 396:1 397:1 398:1 400:1 401:1 405:1 409:1 410:1 411:1 413:2 415:2 416:1 419:3 430:1 432:1 434:1 446:1 449:1 454:1 456:1 457:1 460:1 465:1 473:1 474:1 475:1 477:2 480:1 481:1 482:1 483:1 487:1 490:1 492:1 494:1 497:1 501:1 504:1 506:1 512:1 518:1 539:1 542:1 543:2 545:1 549:1 554:1 558:1 564:2 567:1 569:3 571:1 576:1 577:1 583:1 595:1 596:1 598:1 604:1 612:1 617:1 620:1 623:1 630:1 631:1 636:1 644:1 649:1 666:2 672:1 673:1 684:1 691:1 693:1 695:1 714:1 729:1 741:1 742:1 755:2 760:1 763:1 770:1 772:1 773:1 775:2 777:1 778:1 782:1 785:2 800:2 802:1 816:1 819:1 820:1 826:1 833:1 834:1 837:2 848:2 853:1 855:1 856:1 857:1 858:1 859:1 860:1 861:1 862:1 864:2 867:1 870:1 872:1 875:2 876:1 878:2 890:1 896:1 900:1 914:1
```

**gen7/results/overnight-gen22-25/gen23/sample-02.rows**　间隔数 787210。

TSV gen7/results/overnight-gen22-25/gen23/sample-02.tsv

```text
1:1591 2:299144 3:158638 4:118708 5:70124 6:43516 7:26103 8:16304 9:10000 10:6558 11:4087 12:2877 13:2069 14:1521 15:1160 16:945 17:835 18:757 19:659 20:672 21:612 22:597 23:541 24:542 25:507 26:541 27:531 28:493 29:451 30:494 31:447 32:471 33:429 34:432 35:412 36:398 37:389 38:348 39:352 40:358 41:386 42:356 43:306 44:330 45:303 46:289 47:270 48:267 49:279 50:256 51:248 52:241 53:238 54:196 55:197 56:175 57:178 58:181 59:188 60:202 61:183 62:170 63:161 64:157 65:163 66:151 67:132 68:131 69:144 70:131 71:125 72:125 73:112 74:129 75:113 76:113 77:94 78:117 79:88 80:112 81:69 82:69 83:103 84:91 85:81 86:80 87:87 88:73 89:75 90:81 91:61 92:92 93:46 94:71 95:81 96:59 97:54 98:62 99:48 100:47 101:52 102:59 103:40 104:54 105:37 106:41 107:52 108:44 109:43 110:45 111:44 112:49 113:41 114:33 115:32 116:37 117:32 118:34 119:35 120:36 121:32 122:30 123:35 124:30 125:32 126:31 127:32 128:24 129:15 130:30 131:19 132:20 133:18 134:28 135:22 136:18 137:14 138:26 139:19 140:17 141:18 142:15 143:17 144:22 145:16 146:13 147:14 148:10 149:18 150:10 151:10 152:12 153:17 154:15 155:8 156:15 157:10 158:20 159:15 160:12 161:8 162:17 163:8 164:14 165:9 166:7 167:8 168:8 169:7 170:11 171:13 172:9 173:13 174:4 175:4 176:11 177:10 178:5 179:7 180:9 181:13 182:3 183:12 184:5 185:5 186:3 187:7 188:4 189:6 190:12 191:4 192:7 193:7 194:5 195:6 196:7 197:4 198:7 199:6 200:6 201:9 202:3 203:3 204:8 205:4 206:3 207:2 208:6 209:6 210:3 211:6 212:3 213:3 214:5 215:8 216:5 217:6 218:6 219:5 220:3 221:1 222:4 223:2 224:4 225:7 226:3 227:2 229:4 230:4 231:3 232:3 233:2 234:2 235:4 236:4 237:4 238:3 239:5 240:2 241:2 242:4 243:7 244:4 245:1 246:3 247:2 249:2 250:3 251:1 252:2 253:1 254:2 255:3 257:2 258:3 259:1 260:1 261:3 262:2 263:2 264:4 265:2 266:1 267:2 268:3 269:5 270:2 271:3 272:2 273:2 274:2 275:6 276:1 277:2 278:4 279:1 280:5 281:1 282:1 286:2 287:6 288:1 289:2 290:3 291:1 292:1 293:2 294:1 295:2 296:1 297:1 298:1 299:2 301:1 302:3 303:1 304:1 305:4 306:1 308:1 309:1 310:2 311:1 312:3 315:1 318:5 321:1 326:1 327:3 329:1 330:1 331:2 332:2 336:2 337:4 338:1 339:3 340:1 341:1 342:1 344:1 345:1 346:2 348:1 349:1 356:1 358:1 359:2 360:1 362:1 363:2 364:3 365:1 366:1 368:1 370:1 371:4 373:1 377:3 380:1 384:3 385:1 386:1 387:1 388:2 391:1 392:1 393:2 400:1 404:1 408:1 409:1 411:2 417:1 420:1 424:2 426:1 427:1 428:1 429:1 449:1 452:1 454:1 461:1 467:1 469:1 470:1 473:1 478:1 482:1 489:1 491:1 494:1 495:1 497:2 505:1 508:1 511:1 512:3 521:2 525:1 528:1 532:1 533:1 554:1 562:1 564:1 567:1 568:1 573:2 579:1 581:1 590:1 597:1 600:2 610:1 613:1 620:1 636:1 652:1 662:1 668:1 670:1 671:1 696:2 701:1 726:1 728:1 730:1 737:1 756:1 759:1 769:1 771:1 778:1 783:1 785:2 786:1 792:1 793:1 800:1 803:1 809:1 815:1 819:2 823:1 827:1 829:1 833:1 838:1 839:2 840:1 841:1 844:1 845:1 847:1 849:1 850:2 851:1 855:1 856:1 858:1 865:2 867:1 868:2 877:2 885:1 886:1 889:1 890:1 891:1 892:1 893:1 895:1 910:1
```

**gen7/results/overnight-gen22-25/gen23/sample-03.rows**　间隔数 783467。

TSV gen7/results/overnight-gen22-25/gen23/sample-03.tsv

```text
1:1447 2:296459 3:158287 4:118937 5:69902 6:43466 7:25897 8:16484 9:9900 10:6512 11:4207 12:2871 13:1991 14:1536 15:1130 16:1006 17:804 18:741 19:699 20:631 21:574 22:571 23:593 24:563 25:534 26:560 27:494 28:493 29:477 30:454 31:442 32:458 33:409 34:397 35:400 36:380 37:360 38:372 39:348 40:324 41:312 42:314 43:313 44:269 45:292 46:304 47:262 48:260 49:246 50:260 51:231 52:240 53:234 54:205 55:216 56:203 57:189 58:214 59:195 60:190 61:174 62:155 63:155 64:148 65:157 66:173 67:144 68:161 69:125 70:127 71:138 72:98 73:105 74:120 75:104 76:90 77:100 78:96 79:92 80:86 81:74 82:95 83:94 84:85 85:97 86:83 87:74 88:72 89:77 90:71 91:72 92:67 93:54 94:67 95:65 96:44 97:71 98:66 99:51 100:64 101:47 102:59 103:47 104:56 105:41 106:41 107:38 108:41 109:39 110:42 111:37 112:30 113:38 114:40 115:33 116:39 117:44 118:36 119:33 120:25 121:40 122:22 123:30 124:26 125:31 126:26 127:30 128:21 129:20 130:22 131:16 132:23 133:23 134:15 135:24 136:16 137:17 138:23 139:15 140:18 141:17 142:22 143:21 144:17 145:15 146:18 147:12 148:19 149:15 150:7 151:12 152:18 153:9 154:14 155:11 156:18 157:16 158:12 159:14 160:11 161:12 162:16 163:6 164:8 165:12 166:7 167:7 168:7 169:20 170:6 171:13 172:13 173:9 174:9 175:5 176:13 177:7 178:10 179:8 180:8 181:7 182:7 183:10 184:5 185:8 186:5 187:7 188:7 189:5 190:7 191:5 192:6 193:9 194:4 195:3 196:3 197:6 198:3 199:6 200:4 201:8 202:4 203:11 204:3 205:4 206:7 207:4 208:5 209:4 210:6 211:3 212:5 213:7 214:5 215:9 216:4 217:4 218:6 219:3 220:4 221:5 222:1 223:5 224:1 225:4 226:7 227:7 228:2 229:8 230:6 231:5 232:3 233:3 234:11 235:7 236:4 237:4 238:1 239:5 240:2 241:2 242:5 243:4 244:4 246:4 247:5 248:2 249:4 250:3 251:3 252:2 253:1 254:5 255:2 256:2 257:3 258:4 259:3 260:7 261:3 262:1 264:1 265:1 266:1 267:3 268:2 269:2 270:4 271:5 272:2 273:3 274:3 275:1 276:2 277:4 278:1 279:2 280:2 281:2 282:2 283:1 284:3 285:1 286:2 288:1 289:3 290:3 291:2 292:2 293:1 294:2 295:2 297:2 298:1 299:2 301:2 302:4 303:1 304:2 305:1 306:1 307:1 309:1 310:1 311:1 312:1 313:1 315:3 317:2 319:3 320:1 321:2 322:1 323:1 324:2 325:1 326:1 328:1 329:1 330:1 331:1 332:2 333:1 334:2 335:1 336:1 337:1 339:1 341:1 342:1 345:1 347:1 348:1 349:1 353:1 354:1 355:1 359:2 363:1 364:1 365:2 367:1 368:1 369:1 370:2 376:1 377:1 379:1 380:2 382:1 383:1 384:1 387:2 388:1 390:2 394:1 395:2 396:1 398:1 399:2 403:1 405:1 410:1 412:1 413:1 415:3 418:1 420:1 421:1 424:1 425:2 430:1 431:1 432:1 433:1 437:1 438:2 439:1 441:1 442:1 450:2 458:1 467:1 469:1 470:1 473:1 474:1 475:1 479:1 480:1 481:1 487:1 493:2 494:1 498:1 499:1 503:1 508:2 512:1 518:1 525:1 526:1 533:1 543:1 549:1 562:1 572:1 578:1 580:1 581:1 589:1 595:2 606:1 616:1 618:1 628:1 630:1 635:1 642:1 646:1 657:1 660:1 670:1 686:1 692:1 712:1 713:1 734:1 755:1 756:1 757:1 758:1 761:1 765:1 768:1 776:1 780:1 783:1 784:1 786:1 793:1 795:1 796:1 799:1 806:1 807:2 810:1 814:1 824:2 830:1 831:1 834:1 839:1 841:1 842:2 850:2 856:1 863:2 869:2 871:1 875:1 881:1 886:1 888:1
```

**gen7/results/overnight-gen22-25/gen23/split-train.rows**　间隔数 2985148。

TSV gen7/results/overnight-gen22-25/gen23/sample-00.tsv，gen7/results/overnight-gen22-25/gen23/sample-01.tsv，gen7/results/overnight-gen22-25/gen23/sample-02.tsv，gen7/results/overnight-gen22-25/gen23/sample-03.tsv

```text
1:5684 2:1134043 3:601181 4:452042 5:265908 6:164923 7:98417 8:61958 9:38108 10:24593 11:15735 12:10901 13:7649 14:5765 15:4432 16:3619 17:3171 18:2842 19:2569 20:2482 21:2373 22:2184 23:2187 24:2154 25:2067 26:2042 27:1938 28:1879 29:1771 30:1783 31:1705 32:1686 33:1587 34:1561 35:1543 36:1480 37:1479 38:1418 39:1329 40:1263 41:1307 42:1292 43:1174 44:1099 45:1126 46:1137 47:1067 48:1018 49:957 50:981 51:920 52:938 53:837 54:795 55:757 56:768 57:706 58:726 59:765 60:715 61:668 62:652 63:593 64:603 65:601 66:559 67:544 68:538 69:495 70:503 71:514 72:429 73:460 74:443 75:409 76:392 77:385 78:391 79:377 80:371 81:305 82:342 83:356 84:329 85:303 86:297 87:314 88:285 89:280 90:307 91:249 92:294 93:207 94:251 95:264 96:209 97:219 98:241 99:193 100:193 101:188 102:229 103:164 104:195 105:150 106:152 107:145 108:176 109:153 110:156 111:142 112:147 113:136 114:128 115:144 116:143 117:144 118:138 119:141 120:110 121:130 122:114 123:114 124:104 125:127 126:94 127:105 128:96 129:82 130:110 131:80 132:71 133:82 134:80 135:82 136:65 137:78 138:84 139:66 140:71 141:63 142:81 143:71 144:72 145:56 146:58 147:59 148:60 149:55 150:49 151:54 152:55 153:58 154:50 155:35 156:53 157:49 158:54 159:42 160:45 161:39 162:52 163:32 164:38 165:47 166:24 167:33 168:29 169:42 170:39 171:46 172:43 173:41 174:27 175:26 176:38 177:32 178:33 179:29 180:33 181:33 182:24 183:41 184:22 185:24 186:18 187:26 188:28 189:23 190:31 191:24 192:31 193:28 194:20 195:23 196:26 197:18 198:15 199:22 200:18 201:26 202:19 203:25 204:25 205:18 206:17 207:10 208:19 209:20 210:19 211:20 212:19 213:17 214:14 215:20 216:19 217:14 218:23 219:12 220:17 221:9 222:8 223:16 224:11 225:15 226:17 227:11 228:7 229:19 230:21 231:13 232:13 233:15 234:18 235:21 236:17 237:12 238:9 239:18 240:11 241:13 242:12 243:12 244:14 245:10 246:13 247:18 248:3 249:13 250:11 251:8 252:9 253:6 254:14 255:9 256:6 257:6 258:11 259:7 260:12 261:7 262:10 263:6 264:8 265:7 266:8 267:7 268:6 269:12 270:9 271:15 272:8 273:6 274:7 275:10 276:7 277:9 278:8 279:5 280:9 281:7 282:6 283:4 284:6 285:9 286:10 287:13 288:5 289:10 290:8 291:4 292:5 293:7 294:5 295:4 296:3 297:4 298:6 299:5 301:7 302:12 303:3 304:5 305:10 306:3 307:1 308:3 309:2 310:7 311:4 312:8 313:2 314:2 315:7 316:2 317:4 318:5 319:9 320:5 321:7 322:3 323:1 324:2 325:3 326:2 327:7 328:3 329:7 330:3 331:8 332:6 333:2 334:4 335:4 336:5 337:5 338:5 339:5 340:7 341:3 342:6 343:1 344:1 345:5 346:3 348:4 349:3 350:1 351:2 352:1 353:5 354:2 355:4 356:2 357:3 358:4 359:7 360:1 361:2 362:2 363:7 364:5 365:5 366:4 367:5 368:2 369:2 370:5 371:4 372:1 373:3 374:1 375:1 376:2 377:6 378:1 379:3 380:5 381:1 382:2 383:2 384:6 385:1 386:1 387:4 388:5 389:1 390:2 391:4 392:1 393:3 394:4 395:4 396:3 397:1 398:2 399:5 400:2 401:1 402:1 403:1 404:2 405:3 406:1 407:1 408:2 409:4 410:2 411:3 412:2 413:3 415:5 416:1 417:2 418:1 419:3 420:3 421:1 424:4 425:2 426:1 427:1 428:2 429:1 430:2 431:1 432:2 433:1 434:1 436:1 437:1 438:2 439:2 441:1 442:1 446:2 449:2 450:2 451:1 452:1 454:4 456:1 457:2 458:1 460:1 461:1 462:1 463:1 464:1 465:2 466:2 467:2 468:1 469:2 470:2 472:1 473:4 474:3 475:3 477:3 478:1 479:1 480:2 481:2 482:2 483:4 486:2 487:2 488:1 489:1 490:1 491:2 492:1 493:2 494:3 495:2 496:1 497:3 498:1 499:1 501:1 502:1 503:1 504:2 505:1 506:2 508:4 511:1 512:5 514:1 515:1 516:1 518:2 521:2 525:3 528:1 532:2 533:2 539:1 540:1 541:1 542:1 543:3 544:1 545:1 549:2 554:2 558:1 562:2 564:3 567:2 568:1 569:3 571:1 572:2 573:3 576:1 577:1 578:1 579:1 580:1 581:2 583:1 586:1 589:1 590:2 595:3 596:1 597:1 598:1 600:2 604:1 606:1 610:1 611:1 613:1 616:1 617:1 618:1 620:2 628:1 629:1 630:1 631:1 635:2 636:2 637:2 642:2 644:1 646:1 649:1 652:2 657:1 660:2 661:1 662:1 666:2 668:1 670:2 671:1 672:1 673:1 677:1 684:1 686:1 691:1 692:1 693:1 694:1 695:1 696:2 697:1 701:2 704:2 705:1 712:1 713:1 714:1 726:1 728:1 729:1 730:1 734:1 736:1 737:1 741:1 742:1 744:1 746:1 748:2 751:1 754:1 755:3 756:3 757:1 758:1 759:1 760:1 761:1 762:1 763:2 765:1 767:1 768:1 769:2 770:2 771:1 772:2 773:1 775:2 776:1 778:2 779:1 780:1 782:2 783:2 784:1 785:3 786:2 787:1 788:1 792:1 793:1 795:1 798:1 799:1 800:3 802:1 803:2 805:1 806:1 807:2 809:2 810:1 812:1 814:1 815:1 816:1 819:3 820:1 823:1 824:2 826:1 827:2 829:1 830:1 831:1 833:2 834:2 835:1 837:2 838:1 839:3 840:2 841:4 842:1 844:2 845:1 847:2 848:2 849:1 850:4 851:2 853:1 855:2 856:3 857:2 858:3 860:1 861:1 862:1 863:3 864:2 865:1 867:3 868:2 869:2 870:1 871:2 872:1 873:1 875:3 876:1 877:3 878:2 880:1 881:1 885:2 886:3 888:1 889:1 890:2 892:1 893:1 895:1 896:1 898:1 904:1 910:2 914:1 950:1
```

**gen7/results/overnight-gen22-25/gen23/split-val.rows**　间隔数 157479。

TSV gen7/results/overnight-gen22-25/gen23/sample-00.tsv，gen7/results/overnight-gen22-25/gen23/sample-01.tsv，gen7/results/overnight-gen22-25/gen23/sample-02.tsv，gen7/results/overnight-gen22-25/gen23/sample-03.tsv

```text
1:199 2:59691 3:31710 4:23907 5:14136 6:8786 7:5207 8:3307 9:1923 10:1382 11:864 12:588 13:384 14:295 15:243 16:220 17:165 18:164 19:155 20:117 21:117 22:120 23:96 24:120 25:92 26:103 27:93 28:97 29:105 30:72 31:100 32:88 33:79 34:70 35:92 36:88 37:66 38:75 39:63 40:76 41:76 42:59 43:60 44:59 45:49 46:56 47:44 48:53 49:43 50:39 51:37 52:44 53:43 54:48 55:44 56:29 57:45 58:30 59:36 60:38 61:24 62:28 63:41 64:30 65:27 66:32 67:21 68:22 69:34 70:41 71:21 72:33 73:17 74:21 75:24 76:24 77:20 78:22 79:19 80:18 81:19 82:18 83:18 84:16 85:19 86:14 87:17 88:18 89:20 90:11 91:13 92:10 93:9 94:10 95:15 96:12 97:10 98:16 99:6 100:11 101:15 102:8 103:7 104:9 105:8 106:13 107:10 108:9 109:5 110:8 111:11 112:8 113:7 114:4 115:10 116:6 117:4 118:4 119:4 120:6 121:4 122:5 123:5 124:6 125:6 126:4 127:12 128:6 129:4 130:5 131:1 132:5 133:1 134:6 135:1 136:4 137:1 138:3 139:4 140:5 141:3 142:5 143:8 144:4 145:9 146:2 147:4 148:2 149:5 150:1 151:5 152:3 153:2 154:1 155:2 156:3 157:4 158:2 159:3 160:3 161:3 162:4 163:1 164:4 165:1 167:2 168:5 169:6 170:2 171:2 172:1 173:2 175:1 176:2 177:2 179:2 180:1 181:2 182:2 184:4 185:1 187:1 188:1 190:1 191:2 192:2 193:1 194:1 195:2 196:2 198:4 199:3 200:3 201:1 202:2 204:1 205:2 206:1 207:2 209:3 210:1 213:1 214:1 215:2 216:1 217:2 219:1 220:1 221:1 222:1 224:1 226:2 227:1 233:2 235:1 236:1 238:1 239:1 242:1 244:1 246:1 249:1 251:1 253:1 254:1 255:1 257:1 260:2 261:1 262:2 266:1 269:1 273:1 288:1 290:2 291:1 295:1 296:1 297:1 300:1 303:1 304:1 305:1 311:1 314:1 319:1 323:1 324:2 332:1 341:1 347:1 348:1 351:1 363:1 366:1 395:1 401:1 409:1 415:1 448:1 492:1 508:1 526:1 537:1 612:1 623:1 624:1 630:1 777:1 785:1 793:1 795:1 796:1 834:1 838:1 842:1 849:1 859:1 865:2 876:1 891:1 900:1
```

**gen7/results/overnight-gen22-25/gen23/train.rows**　间隔数 3142627。

TSV gen7/results/overnight-gen22-25/gen23/sample-00.tsv，gen7/results/overnight-gen22-25/gen23/sample-01.tsv，gen7/results/overnight-gen22-25/gen23/sample-02.tsv，gen7/results/overnight-gen22-25/gen23/sample-03.tsv

```text
1:5883 2:1193734 3:632891 4:475949 5:280044 6:173709 7:103624 8:65265 9:40031 10:25975 11:16599 12:11489 13:8033 14:6060 15:4675 16:3839 17:3336 18:3006 19:2724 20:2599 21:2490 22:2304 23:2283 24:2274 25:2159 26:2145 27:2031 28:1976 29:1876 30:1855 31:1805 32:1774 33:1666 34:1631 35:1635 36:1568 37:1545 38:1493 39:1392 40:1339 41:1383 42:1351 43:1234 44:1158 45:1175 46:1193 47:1111 48:1071 49:1000 50:1020 51:957 52:982 53:880 54:843 55:801 56:797 57:751 58:756 59:801 60:753 61:692 62:680 63:634 64:633 65:628 66:591 67:565 68:560 69:529 70:544 71:535 72:462 73:477 74:464 75:433 76:416 77:405 78:413 79:396 80:389 81:324 82:360 83:374 84:345 85:322 86:311 87:331 88:303 89:300 90:318 91:262 92:304 93:216 94:261 95:279 96:221 97:229 98:257 99:199 100:204 101:203 102:237 103:171 104:204 105:158 106:165 107:155 108:185 109:158 110:164 111:153 112:155 113:143 114:132 115:154 116:149 117:148 118:142 119:145 120:116 121:134 122:119 123:119 124:110 125:133 126:98 127:117 128:102 129:86 130:115 131:81 132:76 133:83 134:86 135:83 136:69 137:79 138:87 139:70 140:76 141:66 142:86 143:79 144:76 145:65 146:60 147:63 148:62 149:60 150:50 151:59 152:58 153:60 154:51 155:37 156:56 157:53 158:56 159:45 160:48 161:42 162:56 163:33 164:42 165:48 166:24 167:35 168:34 169:48 170:41 171:48 172:44 173:43 174:27 175:27 176:40 177:34 178:33 179:31 180:34 181:35 182:26 183:41 184:26 185:25 186:18 187:27 188:29 189:23 190:32 191:26 192:33 193:29 194:21 195:25 196:28 197:18 198:19 199:25 200:21 201:27 202:21 203:25 204:26 205:20 206:18 207:12 208:19 209:23 210:20 211:20 212:19 213:18 214:15 215:22 216:20 217:16 218:23 219:13 220:18 221:10 222:9 223:16 224:12 225:15 226:19 227:12 228:7 229:19 230:21 231:13 232:13 233:17 234:18 235:22 236:18 237:12 238:10 239:19 240:11 241:13 242:13 243:12 244:15 245:10 246:14 247:18 248:3 249:14 250:11 251:9 252:9 253:7 254:15 255:10 256:6 257:7 258:11 259:7 260:14 261:8 262:12 263:6 264:8 265:7 266:9 267:7 268:6 269:13 270:9 271:15 272:8 273:7 274:7 275:10 276:7 277:9 278:8 279:5 280:9 281:7 282:6 283:4 284:6 285:9 286:10 287:13 288:6 289:10 290:10 291:5 292:5 293:7 294:5 295:5 296:4 297:5 298:6 299:5 300:1 301:7 302:12 303:4 304:6 305:11 306:3 307:1 308:3 309:2 310:7 311:5 312:8 313:2 314:3 315:7 316:2 317:4 318:5 319:10 320:5 321:7 322:3 323:2 324:4 325:3 326:2 327:7 328:3 329:7 330:3 331:8 332:7 333:2 334:4 335:4 336:5 337:5 338:5 339:5 340:7 341:4 342:6 343:1 344:1 345:5 346:3 347:1 348:5 349:3 350:1 351:3 352:1 353:5 354:2 355:4 356:2 357:3 358:4 359:7 360:1 361:2 362:2 363:8 364:5 365:5 366:5 367:5 368:2 369:2 370:5 371:4 372:1 373:3 374:1 375:1 376:2 377:6 378:1 379:3 380:5 381:1 382:2 383:2 384:6 385:1 386:1 387:4 388:5 389:1 390:2 391:4 392:1 393:3 394:4 395:5 396:3 397:1 398:2 399:5 400:2 401:2 402:1 403:1 404:2 405:3 406:1 407:1 408:2 409:5 410:2 411:3 412:2 413:3 415:6 416:1 417:2 418:1 419:3 420:3 421:1 424:4 425:2 426:1 427:1 428:2 429:1 430:2 431:1 432:2 433:1 434:1 436:1 437:1 438:2 439:2 441:1 442:1 446:2 448:1 449:2 450:2 451:1 452:1 454:4 456:1 457:2 458:1 460:1 461:1 462:1 463:1 464:1 465:2 466:2 467:2 468:1 469:2 470:2 472:1 473:4 474:3 475:3 477:3 478:1 479:1 480:2 481:2 482:2 483:4 486:2 487:2 488:1 489:1 490:1 491:2 492:2 493:2 494:3 495:2 496:1 497:3 498:1 499:1 501:1 502:1 503:1 504:2 505:1 506:2 508:5 511:1 512:5 514:1 515:1 516:1 518:2 521:2 525:3 526:1 528:1 532:2 533:2 537:1 539:1 540:1 541:1 542:1 543:3 544:1 545:1 549:2 554:2 558:1 562:2 564:3 567:2 568:1 569:3 571:1 572:2 573:3 576:1 577:1 578:1 579:1 580:1 581:2 583:1 586:1 589:1 590:2 595:3 596:1 597:1 598:1 600:2 604:1 606:1 610:1 611:1 612:1 613:1 616:1 617:1 618:1 620:2 623:1 624:1 628:1 629:1 630:2 631:1 635:2 636:2 637:2 642:2 644:1 646:1 649:1 652:2 657:1 660:2 661:1 662:1 666:2 668:1 670:2 671:1 672:1 673:1 677:1 684:1 686:1 691:1 692:1 693:1 694:1 695:1 696:2 697:1 701:2 704:2 705:1 712:1 713:1 714:1 726:1 728:1 729:1 730:1 734:1 736:1 737:1 741:1 742:1 744:1 746:1 748:2 751:1 754:1 755:3 756:3 757:1 758:1 759:1 760:1 761:1 762:1 763:2 765:1 767:1 768:1 769:2 770:2 771:1 772:2 773:1 775:2 776:1 777:1 778:2 779:1 780:1 782:2 783:2 784:1 785:4 786:2 787:1 788:1 792:1 793:2 795:2 796:1 798:1 799:1 800:3 802:1 803:2 805:1 806:1 807:2 809:2 810:1 812:1 814:1 815:1 816:1 819:3 820:1 823:1 824:2 826:1 827:2 829:1 830:1 831:1 833:2 834:3 835:1 837:2 838:2 839:3 840:2 841:4 842:2 844:2 845:1 847:2 848:2 849:2 850:4 851:2 853:1 855:2 856:3 857:2 858:3 859:1 860:1 861:1 862:1 863:3 864:2 865:3 867:3 868:2 869:2 870:1 871:2 872:1 873:1 875:3 876:2 877:3 878:2 880:1 881:1 885:2 886:3 888:1 889:1 890:2 891:1 892:1 893:1 895:1 896:1 898:1 900:1 904:1 910:2 914:1 950:1
```

**gen7/results/overnight-gen22-25/gen24/prepared-0.rows**　间隔数 798621。

TSV gen7/results/overnight-gen22-25/gen24/sample-00.tsv

```text
1:1547 2:302856 3:160714 4:121038 5:71549 6:43659 7:26448 8:16531 9:10290 10:6476 11:4117 12:2951 13:2053 14:1433 15:1174 16:965 17:801 18:765 19:683 20:629 21:609 22:642 23:605 24:560 25:566 26:537 27:518 28:476 29:496 30:503 31:495 32:446 33:424 34:432 35:435 36:416 37:421 38:402 39:367 40:368 41:344 42:354 43:332 44:372 45:290 46:297 47:280 48:287 49:244 50:279 51:263 52:274 53:256 54:224 55:226 56:215 57:209 58:213 59:214 60:205 61:190 62:177 63:169 64:163 65:175 66:179 67:157 68:148 69:150 70:136 71:142 72:149 73:119 74:140 75:126 76:121 77:108 78:114 79:91 80:101 81:97 82:86 83:94 84:62 85:97 86:82 87:76 88:76 89:100 90:75 91:71 92:65 93:59 94:72 95:62 96:48 97:62 98:52 99:55 100:71 101:61 102:44 103:62 104:57 105:41 106:51 107:49 108:37 109:31 110:52 111:33 112:43 113:42 114:45 115:39 116:39 117:32 118:36 119:31 120:25 121:30 122:35 123:31 124:28 125:27 126:38 127:20 128:24 129:22 130:16 131:22 132:21 133:28 134:15 135:21 136:23 137:21 138:19 139:26 140:24 141:17 142:22 143:21 144:17 145:12 146:12 147:18 148:21 149:22 150:8 151:21 152:16 153:14 154:16 155:15 156:18 157:8 158:16 159:12 160:14 161:25 162:13 163:16 164:12 165:10 166:7 167:11 168:8 169:16 170:17 171:7 172:4 173:9 174:7 175:5 176:8 177:8 178:10 179:6 180:5 181:12 182:5 183:8 184:8 185:10 186:2 187:5 188:6 189:7 190:6 191:4 192:6 193:7 194:3 195:2 196:7 197:4 198:8 199:9 200:4 201:7 202:9 203:4 204:5 205:5 206:6 207:4 208:4 209:3 210:4 211:4 212:3 213:9 214:7 215:4 216:7 217:4 218:7 219:3 220:4 221:2 222:4 223:1 224:2 225:5 226:3 227:4 228:3 229:7 230:2 231:6 232:4 233:2 234:5 235:4 236:3 237:5 238:3 239:3 240:2 241:5 242:3 243:5 244:3 245:3 246:2 247:1 248:2 249:1 250:3 251:2 252:3 253:2 254:3 255:3 256:1 257:2 258:6 259:4 260:2 261:3 262:1 263:4 264:2 265:3 266:4 267:3 269:2 270:4 271:3 272:2 273:3 274:2 275:1 276:6 277:4 278:5 279:2 280:4 281:2 282:1 283:4 284:1 285:2 286:2 287:1 288:1 290:1 291:1 292:2 293:2 294:1 295:1 296:3 297:3 300:4 301:1 303:1 305:2 306:3 307:2 309:1 310:1 311:2 312:1 313:2 315:1 316:1 317:1 319:2 320:2 322:1 323:3 325:1 328:1 329:1 331:3 332:2 333:1 334:1 335:2 337:1 338:1 339:2 340:2 343:1 344:2 345:1 346:3 347:1 348:1 350:1 351:3 352:2 354:1 355:1 356:1 361:2 363:1 364:2 366:2 367:1 369:2 373:2 376:1 377:1 378:2 379:1 380:1 382:1 383:1 386:1 394:1 396:2 397:1 403:1 405:1 406:1 407:1 411:1 415:1 418:1 419:1 422:3 424:2 431:1 435:1 437:1 439:2 443:1 444:1 449:1 451:1 452:1 455:1 461:1 465:1 466:1 470:1 481:1 482:1 494:1 495:1 500:1 501:1 503:1 504:1 505:1 506:1 524:3 528:1 531:1 540:2 560:2 566:1 569:1 571:1 573:1 576:1 582:1 583:1 591:1 601:2 606:1 607:1 612:1 617:1 620:1 625:1 630:1 636:1 642:1 652:1 653:1 657:1 661:2 663:1 669:1 676:2 678:1 694:1 698:1 712:1 716:1 723:1 724:2 742:1 749:1 753:1 768:1 774:1 776:1 779:1 780:1 785:2 786:1 791:1 792:1 793:1 797:1 799:1 804:1 805:1 807:1 811:1 824:1 825:1 827:1 831:1 835:1 838:1 846:1 847:1 850:1 856:1 857:1 860:1 869:1 871:1 873:1 874:2 876:1 877:1 883:1 887:1 888:1 889:1 890:2 891:1 895:1 899:1 918:1 922:1 947:1
```

**gen7/results/overnight-gen22-25/gen24/prepared-1.rows**　间隔数 798732。

TSV gen7/results/overnight-gen22-25/gen24/sample-01.tsv

```text
1:1711 2:302861 3:160216 4:121584 5:71101 6:43777 7:26431 8:16429 9:10195 10:6675 11:4321 12:2960 13:2062 14:1513 15:1146 16:995 17:849 18:772 19:717 20:735 21:596 22:624 23:595 24:608 25:560 26:483 27:509 28:526 29:500 30:434 31:516 32:475 33:438 34:450 35:396 36:367 37:388 38:403 39:337 40:352 41:344 42:332 43:338 44:313 45:263 46:290 47:265 48:290 49:294 50:256 51:257 52:249 53:248 54:242 55:241 56:229 57:232 58:209 59:196 60:176 61:165 62:175 63:173 64:148 65:179 66:152 67:129 68:158 69:137 70:152 71:118 72:157 73:147 74:110 75:104 76:113 77:111 78:103 79:89 80:109 81:112 82:93 83:78 84:76 85:93 86:81 87:81 88:79 89:85 90:72 91:77 92:69 93:66 94:68 95:76 96:64 97:74 98:70 99:66 100:57 101:53 102:46 103:62 104:61 105:42 106:55 107:54 108:44 109:37 110:47 111:41 112:41 113:33 114:39 115:41 116:38 117:30 118:36 119:28 120:39 121:29 122:35 123:30 124:42 125:36 126:34 127:25 128:28 129:26 130:25 131:30 132:29 133:26 134:21 135:23 136:22 137:19 138:17 139:15 140:22 141:14 142:13 143:13 144:15 145:20 146:16 147:17 148:19 149:8 150:21 151:20 152:15 153:24 154:18 155:16 156:14 157:11 158:9 159:14 160:9 161:14 162:9 163:16 164:13 165:8 166:6 167:9 168:12 169:15 170:11 171:9 172:8 173:7 174:14 175:7 176:10 177:7 178:9 179:7 180:10 181:11 182:9 183:5 184:4 185:9 186:10 187:16 188:6 189:8 190:11 191:9 192:14 193:10 194:4 195:4 196:2 197:6 198:10 199:5 200:8 201:10 202:8 203:5 204:4 205:2 206:11 207:3 208:8 209:1 210:8 211:6 212:7 213:5 214:3 215:7 216:4 217:3 218:5 219:5 220:9 221:3 222:9 223:6 224:3 225:5 226:7 227:5 228:2 229:1 230:1 231:2 232:3 233:2 234:5 235:2 236:1 237:3 238:3 239:3 240:5 241:2 242:1 244:2 245:2 246:6 247:2 248:4 249:3 250:5 251:7 252:1 253:1 256:1 258:3 259:2 260:3 261:2 262:4 263:3 264:1 265:2 266:2 267:2 268:6 269:1 270:1 271:2 272:4 273:3 274:2 276:1 277:2 278:1 280:2 282:2 284:1 285:2 286:3 288:1 289:3 290:3 291:5 292:1 293:1 294:2 295:1 296:1 297:2 298:2 300:4 301:1 302:2 304:3 305:2 307:3 308:1 309:1 311:3 313:1 314:1 315:1 316:1 318:3 321:1 322:1 323:1 324:3 326:1 327:1 328:2 329:1 331:1 332:4 333:1 335:1 336:2 337:2 342:1 343:1 344:1 345:2 347:1 348:1 349:2 350:4 351:1 352:1 353:1 354:1 355:2 356:1 360:2 362:2 365:1 368:1 369:1 370:1 371:2 372:1 373:2 375:2 377:1 379:1 381:1 384:1 390:1 398:1 402:1 403:1 405:1 408:1 410:2 411:2 413:1 414:1 418:1 421:1 427:1 428:1 431:1 436:1 437:3 441:1 444:1 447:1 449:1 453:1 454:2 456:2 464:1 467:1 468:1 469:2 480:1 485:1 486:1 494:1 501:1 502:1 505:1 510:1 511:2 513:1 523:1 524:1 535:2 536:1 543:1 546:2 550:1 553:1 561:1 566:1 571:1 573:1 586:2 589:1 591:1 598:1 600:1 608:1 622:1 624:1 626:1 633:1 649:1 663:1 685:1 698:1 700:1 703:1 704:1 706:1 726:1 739:1 743:1 747:1 761:1 764:2 769:1 780:2 781:2 782:1 783:1 786:2 787:2 791:1 793:1 795:2 801:1 802:1 803:1 820:1 824:1 828:1 831:1 832:1 836:1 842:1 843:1 845:1 847:1 850:2 851:1 853:1 861:1 865:1 869:1 874:1 875:1 878:1 881:1 884:1 888:1 891:1 893:2 896:1 898:1 902:2 908:1 912:1 917:1
```

**gen7/results/overnight-gen22-25/gen24/prepared-2.rows**　间隔数 800021。

TSV gen7/results/overnight-gen22-25/gen24/sample-02.tsv

```text
1:1548 2:303366 3:161187 4:121105 5:71287 6:44316 7:26293 8:16618 9:10204 10:6644 11:4215 12:2822 13:1965 14:1537 15:1124 16:1016 17:826 18:777 19:667 20:671 21:619 22:631 23:570 24:535 25:561 26:519 27:534 28:522 29:473 30:510 31:475 32:471 33:421 34:405 35:420 36:403 37:368 38:418 39:315 40:389 41:390 42:333 43:321 44:322 45:325 46:297 47:321 48:279 49:258 50:277 51:246 52:257 53:243 54:209 55:203 56:228 57:203 58:205 59:182 60:180 61:209 62:163 63:188 64:197 65:166 66:166 67:142 68:166 69:135 70:133 71:137 72:134 73:113 74:125 75:94 76:106 77:134 78:89 79:105 80:92 81:85 82:105 83:93 84:92 85:90 86:91 87:92 88:62 89:65 90:83 91:102 92:81 93:80 94:79 95:69 96:65 97:58 98:50 99:58 100:75 101:65 102:59 103:62 104:55 105:70 106:50 107:42 108:53 109:44 110:40 111:51 112:34 113:52 114:43 115:31 116:34 117:45 118:40 119:35 120:43 121:38 122:26 123:20 124:32 125:29 126:22 127:25 128:24 129:30 130:34 131:22 132:26 133:21 134:16 135:25 136:26 137:27 138:19 139:15 140:22 141:22 142:17 143:15 144:22 145:22 146:18 147:19 148:16 149:21 150:20 151:9 152:13 153:12 154:10 155:14 156:15 157:20 158:17 159:14 160:8 161:10 162:8 163:12 164:9 165:14 166:18 167:10 168:10 169:13 170:9 171:11 172:13 173:6 174:5 175:9 176:11 177:12 178:7 179:12 180:10 181:10 182:3 183:5 184:8 185:5 186:6 187:6 188:8 189:5 190:5 191:7 192:9 193:4 194:9 195:3 196:8 197:10 198:8 199:1 200:8 201:15 202:9 203:8 204:9 205:4 206:2 207:2 208:7 209:5 210:2 211:3 212:4 213:3 214:1 215:2 216:5 217:6 218:5 219:3 220:4 221:3 222:4 223:3 224:6 225:2 226:3 227:5 228:4 229:5 230:2 231:1 232:1 233:7 234:7 235:4 236:4 237:2 238:4 239:3 240:4 241:4 242:5 243:3 244:1 245:3 246:4 247:2 248:1 249:5 250:3 251:3 252:2 253:6 254:4 255:2 256:3 258:1 259:2 260:6 262:2 263:2 264:1 265:3 268:3 269:3 270:1 271:5 273:1 274:5 275:2 276:4 277:1 278:2 280:1 281:3 282:2 286:2 287:5 288:2 289:4 290:1 291:2 292:1 294:1 296:2 297:3 298:2 299:1 300:1 301:1 302:1 304:1 305:1 306:1 307:1 308:4 309:2 311:3 312:3 313:2 314:1 316:2 318:3 319:1 320:4 321:1 322:2 324:1 325:2 326:1 327:2 328:1 329:2 330:1 333:1 334:2 336:1 337:1 338:1 341:4 342:1 344:1 345:1 346:2 348:2 351:1 352:2 354:1 355:2 357:1 358:3 359:3 365:2 367:1 368:2 371:1 378:1 379:1 381:1 385:2 386:1 387:1 389:2 391:2 392:1 399:1 407:2 408:1 409:1 410:2 411:2 418:1 419:1 423:1 425:1 428:1 430:1 437:2 438:1 440:1 445:1 450:2 451:1 456:1 460:1 462:1 467:1 469:1 471:1 474:1 485:1 489:2 491:1 492:2 493:1 497:1 500:1 506:2 508:1 509:1 512:1 515:1 517:1 519:1 520:2 525:1 536:1 547:1 548:1 554:1 555:1 556:1 558:1 560:2 563:1 575:1 582:1 590:2 592:1 599:1 601:1 611:1 613:1 628:1 632:1 635:1 648:1 651:1 659:1 668:1 681:1 682:1 701:1 719:1 720:2 726:1 727:1 731:1 745:1 761:1 765:1 773:1 779:1 783:1 788:1 790:1 793:1 796:1 802:1 806:1 810:1 811:1 812:1 820:1 821:1 823:1 827:1 837:1 838:1 839:1 842:1 848:1 854:1 857:2 858:2 861:1 865:1 873:1 874:1 883:1 887:1 894:1 897:1 898:1 903:1 937:1
```

**gen7/results/overnight-gen22-25/gen24/prepared-3.rows**　间隔数 798325。

TSV gen7/results/overnight-gen22-25/gen24/sample-03.tsv

```text
1:1330 2:302197 3:160262 4:121483 5:71562 6:44274 7:26469 8:16497 9:10000 10:6609 11:4234 12:2946 13:2026 14:1517 15:1180 16:963 17:847 18:739 19:700 20:713 21:628 22:587 23:605 24:567 25:522 26:561 27:537 28:537 29:484 30:500 31:474 32:485 33:432 34:458 35:410 36:402 37:400 38:375 39:371 40:353 41:319 42:344 43:310 44:297 45:317 46:274 47:283 48:277 49:256 50:260 51:248 52:244 53:256 54:246 55:194 56:247 57:228 58:207 59:188 60:199 61:175 62:179 63:184 64:178 65:167 66:185 67:153 68:141 69:146 70:117 71:128 72:136 73:108 74:109 75:131 76:105 77:110 78:111 79:99 80:111 81:82 82:103 83:93 84:79 85:86 86:95 87:71 88:81 89:83 90:73 91:74 92:80 93:66 94:59 95:74 96:66 97:71 98:51 99:58 100:52 101:48 102:50 103:52 104:38 105:59 106:47 107:45 108:57 109:55 110:41 111:47 112:32 113:35 114:44 115:39 116:35 117:43 118:31 119:35 120:27 121:25 122:32 123:23 124:33 125:40 126:34 127:19 128:25 129:24 130:31 131:29 132:25 133:21 134:23 135:23 136:21 137:24 138:26 139:26 140:18 141:15 142:15 143:17 144:23 145:15 146:16 147:14 148:22 149:17 150:20 151:9 152:19 153:13 154:19 155:14 156:13 157:15 158:22 159:17 160:11 161:17 162:16 163:8 164:11 165:11 166:6 167:8 168:12 169:9 170:10 171:11 172:14 173:14 174:9 175:17 176:19 177:3 178:14 179:7 180:12 181:4 182:13 183:9 184:6 185:7 186:11 187:3 188:11 189:9 190:5 191:10 192:4 193:6 194:5 195:8 196:5 197:5 198:8 199:6 200:7 201:6 202:5 203:5 204:6 205:7 206:6 207:5 208:6 209:4 210:6 211:5 212:2 213:5 214:6 215:1 216:5 217:11 218:3 219:7 220:2 221:7 222:4 223:1 224:5 225:6 226:7 227:7 228:4 229:7 230:2 231:3 232:3 233:2 234:5 235:2 236:7 237:6 238:4 239:3 240:2 241:2 242:2 244:3 245:1 246:2 247:3 248:4 249:2 250:2 251:2 252:1 253:3 254:2 255:3 256:3 257:5 258:1 259:5 260:1 261:3 262:3 263:5 264:3 265:2 266:3 267:3 268:1 269:1 270:2 271:6 272:2 273:3 274:2 275:4 276:2 277:2 278:2 279:5 280:1 281:4 282:1 283:3 284:5 285:1 287:1 288:1 289:1 290:1 291:2 292:1 293:1 294:3 295:1 297:1 298:2 299:4 300:2 301:1 302:4 303:1 304:2 305:1 307:3 308:2 309:1 310:1 311:2 312:1 313:3 314:2 315:2 316:1 317:2 318:3 319:1 320:2 321:1 322:1 323:3 324:1 326:1 327:1 328:1 329:1 330:1 331:3 332:1 334:1 336:1 337:1 338:2 340:2 342:1 344:2 345:1 346:1 347:2 349:1 351:1 352:1 353:2 354:1 355:2 357:1 358:1 359:1 363:3 365:1 366:1 370:1 374:1 375:1 378:1 379:2 381:2 382:1 384:1 385:1 390:1 391:2 392:1 393:1 394:1 395:1 403:2 404:1 405:3 406:2 407:1 410:1 414:1 415:1 418:3 420:1 430:1 432:1 433:1 435:1 438:2 439:1 440:1 446:1 448:1 449:1 451:2 472:1 477:1 484:1 488:2 489:1 490:1 501:1 502:1 505:1 506:1 513:1 521:1 523:1 536:1 537:3 538:1 542:1 548:1 550:1 552:1 558:1 571:2 573:1 574:1 584:1 599:1 604:1 613:1 621:1 625:1 631:1 650:1 652:1 662:2 664:1 667:1 679:1 681:1 685:1 710:1 722:1 723:1 725:2 745:1 748:1 754:1 758:1 760:1 764:1 765:1 767:1 770:1 773:1 776:2 791:1 803:1 806:1 807:1 813:1 815:1 816:1 823:1 826:1 833:1 837:2 838:1 843:1 844:1 845:2 847:1 849:2 852:1 853:1 855:1 868:1 875:1 878:1 884:1 890:1 898:1 901:1 904:1 918:1
```

**gen7/results/overnight-gen22-25/gen24/sample-00.rows**　间隔数 786000。

TSV gen7/results/overnight-gen22-25/gen24/sample-00.tsv

```text
1:1537 2:298330 3:158098 4:119071 5:70414 6:42907 7:26021 8:16235 9:10134 10:6378 11:4054 12:2901 13:2015 14:1407 15:1154 16:951 17:785 18:751 19:668 20:619 21:598 22:626 23:591 24:550 25:554 26:531 27:512 28:470 29:485 30:491 31:488 32:438 33:424 34:425 35:433 36:413 37:418 38:393 39:358 40:361 41:337 42:349 43:326 44:369 45:289 46:292 47:279 48:281 49:238 50:273 51:258 52:270 53:250 54:221 55:221 56:210 57:206 58:207 59:211 60:200 61:187 62:176 63:166 64:157 65:174 66:176 67:153 68:144 69:146 70:134 71:139 72:148 73:118 74:139 75:126 76:116 77:103 78:113 79:89 80:97 81:96 82:84 83:94 84:61 85:93 86:80 87:76 88:76 89:98 90:72 91:70 92:64 93:59 94:70 95:62 96:47 97:60 98:52 99:54 100:70 101:61 102:42 103:61 104:56 105:39 106:49 107:49 108:37 109:31 110:51 111:33 112:42 113:41 114:43 115:38 116:39 117:32 118:36 119:30 120:25 121:30 122:34 123:30 124:27 125:24 126:37 127:20 128:23 129:21 130:16 131:22 132:20 133:26 134:15 135:21 136:23 137:21 138:19 139:26 140:24 141:16 142:22 143:21 144:17 145:11 146:12 147:18 148:21 149:22 150:8 151:21 152:16 153:14 154:16 155:14 156:17 157:8 158:16 159:12 160:14 161:24 162:13 163:16 164:12 165:9 166:7 167:11 168:8 169:15 170:16 171:7 172:4 173:9 174:7 175:5 176:8 177:8 178:10 179:5 180:4 181:12 182:5 183:8 184:8 185:10 186:2 187:5 188:6 189:7 190:6 191:4 192:6 193:6 194:3 195:2 196:7 197:4 198:8 199:9 200:4 201:7 202:9 203:4 204:5 205:5 206:6 207:4 208:4 209:3 210:4 211:4 212:3 213:9 214:6 215:4 216:7 217:4 218:7 219:3 220:4 221:2 222:4 223:1 224:2 225:5 226:3 227:4 228:3 229:7 230:2 231:6 232:4 233:2 234:5 235:4 236:3 237:5 238:3 239:3 240:2 241:5 242:3 243:5 244:3 245:3 246:2 247:1 248:2 249:1 250:3 251:2 252:3 253:2 254:3 255:3 256:1 257:2 258:6 259:4 260:2 261:3 262:1 263:4 264:2 265:2 266:4 267:3 269:2 270:4 271:3 272:2 273:3 274:2 275:1 276:6 277:4 278:5 279:2 280:3 281:2 282:1 283:4 284:1 285:2 286:2 287:1 288:1 290:1 291:1 292:2 293:2 294:1 295:1 296:3 297:3 300:4 301:1 303:1 305:2 306:3 307:2 309:1 310:1 311:2 312:1 313:2 315:1 316:1 317:1 319:2 320:2 322:1 323:3 325:1 328:1 329:1 331:3 332:2 334:1 335:2 337:1 338:1 339:2 340:2 343:1 344:2 345:1 346:3 347:1 348:1 350:1 351:3 352:2 354:1 355:1 356:1 361:2 363:1 364:2 366:2 367:1 369:2 373:2 376:1 377:1 378:2 379:1 380:1 382:1 383:1 386:1 394:1 396:2 397:1 403:1 405:1 406:1 407:1 411:1 415:1 418:1 419:1 422:3 424:2 431:1 435:1 437:1 439:2 443:1 444:1 449:1 451:1 452:1 455:1 461:1 465:1 466:1 470:1 481:1 482:1 494:1 495:1 500:1 501:1 503:1 504:1 505:1 506:1 524:3 528:1 531:1 540:2 560:2 566:1 569:1 571:1 573:1 576:1 582:1 583:1 591:1 601:2 606:1 607:1 612:1 617:1 620:1 625:1 630:1 636:1 642:1 652:1 653:1 657:1 661:2 663:1 669:1 676:2 678:1 694:1 698:1 712:1 716:1 723:1 724:2 742:1 753:1 768:1 774:1 776:1 779:1 780:1 785:2 786:1 791:1 792:1 793:1 797:1 799:1 804:1 805:1 807:1 811:1 824:1 825:1 827:1 831:1 835:1 838:1 846:1 847:1 850:1 856:1 857:1 860:1 869:1 871:1 873:1 874:2 876:1 877:1 883:1 887:1 888:1 889:1 890:1 891:1 895:1 899:1 918:1 922:1 947:1
```

**gen7/results/overnight-gen22-25/gen24/sample-01.rows**　间隔数 786175。

TSV gen7/results/overnight-gen22-25/gen24/sample-01.tsv

```text
1:1702 2:298166 3:157705 4:119705 5:69919 6:43034 7:25994 8:16167 9:10035 10:6577 11:4256 12:2912 13:2035 14:1481 15:1135 16:982 17:842 18:756 19:704 20:723 21:589 22:617 23:586 24:598 25:546 26:479 27:499 28:513 29:494 30:426 31:506 32:468 33:432 34:441 35:392 36:362 37:380 38:400 39:335 40:346 41:337 42:327 43:334 44:306 45:259 46:286 47:261 48:281 49:292 50:252 51:255 52:243 53:243 54:236 55:238 56:229 57:229 58:209 59:192 60:172 61:163 62:173 63:170 64:147 65:176 66:150 67:126 68:153 69:134 70:149 71:116 72:157 73:142 74:108 75:104 76:112 77:110 78:103 79:85 80:108 81:112 82:90 83:76 84:76 85:92 86:79 87:79 88:77 89:83 90:72 91:76 92:67 93:66 94:66 95:76 96:64 97:73 98:68 99:65 100:57 101:50 102:46 103:60 104:61 105:42 106:55 107:53 108:44 109:36 110:46 111:39 112:40 113:33 114:39 115:41 116:38 117:29 118:35 119:27 120:39 121:29 122:34 123:30 124:40 125:36 126:32 127:24 128:27 129:26 130:24 131:29 132:29 133:26 134:21 135:23 136:22 137:18 138:17 139:15 140:22 141:13 142:13 143:13 144:14 145:20 146:16 147:16 148:19 149:8 150:21 151:20 152:15 153:24 154:18 155:16 156:14 157:11 158:9 159:14 160:9 161:14 162:9 163:16 164:13 165:8 166:5 167:9 168:12 169:15 170:10 171:9 172:8 173:7 174:14 175:6 176:10 177:7 178:9 179:7 180:10 181:11 182:9 183:5 184:4 185:9 186:10 187:16 188:6 189:8 190:11 191:9 192:14 193:10 194:4 195:4 196:2 197:6 198:9 199:5 200:8 201:10 202:8 203:5 204:4 205:2 206:10 207:2 208:8 209:1 210:8 211:6 212:6 213:5 214:2 215:7 216:4 217:3 218:5 219:5 220:9 221:3 222:9 223:6 224:3 225:5 226:7 227:5 228:2 229:1 230:1 231:2 232:3 233:2 234:4 235:2 236:1 237:3 238:3 239:3 240:5 241:2 242:1 244:2 245:2 246:6 247:2 248:4 249:3 250:5 251:7 253:1 256:1 258:2 259:2 260:3 261:2 262:4 263:3 264:1 265:2 266:2 267:2 268:6 269:1 270:1 271:2 272:4 273:3 274:2 276:1 277:2 278:1 280:2 282:2 284:1 285:2 286:3 288:1 289:3 290:3 291:4 292:1 293:1 294:2 295:1 296:1 297:2 298:2 300:4 301:1 302:2 304:3 305:2 307:3 308:1 309:1 311:2 313:1 314:1 315:1 316:1 318:3 321:1 322:1 323:1 324:3 326:1 327:1 328:2 329:1 331:1 332:4 333:1 335:1 336:2 337:2 342:1 343:1 344:1 345:2 347:1 348:1 349:2 350:4 351:1 352:1 353:1 354:1 355:2 356:1 360:2 362:2 365:1 368:1 369:1 370:1 371:2 372:1 373:2 375:2 377:1 379:1 381:1 384:1 390:1 398:1 402:1 403:1 405:1 408:1 410:2 411:2 413:1 414:1 418:1 421:1 427:1 428:1 431:1 436:1 437:3 441:1 444:1 447:1 449:1 453:1 454:2 456:2 464:1 467:1 468:1 469:2 480:1 485:1 486:1 494:1 501:1 502:1 505:1 510:1 511:2 513:1 523:1 524:1 535:2 536:1 543:1 546:2 550:1 553:1 561:1 566:1 571:1 573:1 586:2 589:1 591:1 598:1 600:1 608:1 622:1 624:1 626:1 633:1 649:1 663:1 685:1 698:1 700:1 703:1 704:1 706:1 726:1 739:1 743:1 747:1 761:1 764:2 769:1 780:2 781:2 782:1 783:1 786:2 787:2 791:1 793:1 795:2 801:1 802:1 803:1 820:1 824:1 828:1 831:1 832:1 836:1 842:1 843:1 845:1 847:1 850:2 851:1 853:1 861:1 865:1 869:1 874:1 875:1 878:1 881:1 884:1 888:1 891:1 893:2 896:1 898:1 902:2 908:1 912:1 917:1
```

**gen7/results/overnight-gen22-25/gen24/sample-02.rows**　间隔数 787456。

TSV gen7/results/overnight-gen22-25/gen24/sample-02.tsv

```text
1:1539 2:298726 3:158641 4:119197 5:70151 6:43599 7:25885 8:16324 9:10026 10:6548 11:4148 12:2773 13:1938 14:1510 15:1112 16:995 17:812 18:766 19:656 20:657 21:615 22:626 23:561 24:525 25:551 26:511 27:526 28:516 29:464 30:497 31:467 32:461 33:414 34:398 35:413 36:397 37:360 38:406 39:309 40:377 41:385 42:322 43:314 44:314 45:323 46:294 47:310 48:273 49:255 50:271 51:243 52:251 53:238 54:204 55:202 56:223 57:199 58:200 59:179 60:177 61:204 62:161 63:183 64:194 65:163 66:164 67:140 68:164 69:133 70:131 71:134 72:131 73:110 74:122 75:94 76:104 77:133 78:89 79:104 80:91 81:83 82:104 83:90 84:89 85:89 86:91 87:91 88:61 89:64 90:82 91:99 92:79 93:80 94:79 95:67 96:65 97:58 98:50 99:55 100:73 101:64 102:59 103:62 104:54 105:68 106:50 107:42 108:50 109:44 110:39 111:49 112:34 113:52 114:43 115:31 116:33 117:44 118:39 119:32 120:43 121:38 122:26 123:20 124:31 125:28 126:22 127:25 128:24 129:30 130:33 131:21 132:26 133:20 134:16 135:25 136:26 137:27 138:19 139:15 140:21 141:22 142:17 143:15 144:22 145:22 146:18 147:18 148:15 149:21 150:19 151:9 152:13 153:12 154:10 155:12 156:15 157:20 158:17 159:14 160:7 161:9 162:8 163:12 164:9 165:12 166:17 167:10 168:10 169:13 170:9 171:11 172:13 173:6 174:4 175:9 176:11 177:12 178:7 179:12 180:10 181:10 182:3 183:5 184:8 185:5 186:6 187:6 188:8 189:5 190:5 191:7 192:9 193:3 194:9 195:3 196:8 197:10 198:8 199:1 200:8 201:15 202:9 203:6 204:9 205:4 206:2 207:2 208:7 209:5 210:2 211:3 212:4 213:3 214:1 215:2 216:5 217:6 218:5 219:3 220:4 221:3 222:4 223:3 224:6 225:2 226:3 227:5 228:4 229:5 230:2 231:1 232:1 233:7 234:7 235:4 236:4 237:2 238:4 239:3 240:4 241:4 242:5 243:3 244:1 245:3 246:4 247:2 248:1 249:5 250:3 251:3 252:2 253:6 254:4 255:2 256:3 258:1 259:2 260:6 262:2 263:2 264:1 265:2 268:3 269:3 270:1 271:5 273:1 274:5 275:2 276:4 277:1 278:2 280:1 281:3 282:2 286:2 287:5 288:2 289:4 290:1 291:2 292:1 294:1 296:2 297:3 298:2 299:1 300:1 301:1 302:1 304:1 305:1 306:1 307:1 308:4 309:2 311:3 312:3 313:2 314:1 316:2 318:3 319:1 320:4 321:1 322:2 324:1 325:2 326:1 327:2 328:1 329:2 330:1 333:1 334:2 336:1 337:1 338:1 341:4 342:1 344:1 345:1 346:2 348:2 351:1 352:2 354:1 355:1 357:1 358:3 359:3 365:2 367:1 368:1 371:1 378:1 379:1 381:1 385:2 386:1 387:1 389:2 391:2 392:1 399:1 407:2 408:1 409:1 410:2 411:2 418:1 419:1 423:1 425:1 428:1 430:1 437:2 438:1 440:1 445:1 450:2 451:1 456:1 460:1 462:1 467:1 469:1 471:1 474:1 485:1 489:2 491:1 492:2 497:1 500:1 506:2 508:1 509:1 512:1 515:1 517:1 519:1 520:2 525:1 536:1 547:1 548:1 554:1 555:1 556:1 558:1 560:2 563:1 575:1 582:1 590:2 592:1 599:1 601:1 611:1 613:1 628:1 632:1 635:1 648:1 651:1 659:1 668:1 681:1 682:1 701:1 719:1 720:2 726:1 731:1 745:1 761:1 765:1 773:1 779:1 783:1 788:1 790:1 796:1 802:1 806:1 810:1 811:1 812:1 820:1 821:1 823:1 827:1 837:1 838:1 839:1 842:1 848:1 854:1 857:2 858:2 861:1 865:1 873:1 874:1 883:1 887:1 894:1 897:1 898:1 903:1 937:1
```

**gen7/results/overnight-gen22-25/gen24/sample-03.rows**　间隔数 785763。

TSV gen7/results/overnight-gen22-25/gen24/sample-03.tsv

```text
1:1320 2:297557 3:157723 4:119543 5:70403 6:43572 7:26050 8:16223 9:9816 10:6504 11:4167 12:2900 13:1995 14:1495 15:1162 16:951 17:836 18:727 19:687 20:706 21:620 22:582 23:593 24:557 25:512 26:552 27:530 28:528 29:470 30:489 31:470 32:474 33:426 34:450 35:399 36:398 37:387 38:370 39:368 40:348 41:309 42:339 43:306 44:291 45:311 46:268 47:277 48:275 49:254 50:257 51:243 52:241 53:250 54:245 55:192 56:241 57:226 58:207 59:184 60:192 61:174 62:175 63:181 64:173 65:165 66:183 67:152 68:140 69:143 70:116 71:127 72:135 73:108 74:105 75:129 76:104 77:108 78:109 79:98 80:109 81:82 82:101 83:92 84:79 85:84 86:92 87:69 88:81 89:83 90:72 91:72 92:78 93:66 94:57 95:74 96:64 97:70 98:50 99:58 100:51 101:48 102:49 103:52 104:38 105:59 106:47 107:44 108:56 109:51 110:40 111:47 112:31 113:35 114:44 115:39 116:35 117:42 118:30 119:34 120:27 121:25 122:31 123:22 124:33 125:40 126:34 127:19 128:24 129:23 130:31 131:29 132:25 133:20 134:23 135:23 136:21 137:24 138:25 139:26 140:17 141:15 142:15 143:16 144:23 145:15 146:16 147:14 148:22 149:17 150:19 151:9 152:19 153:13 154:19 155:14 156:13 157:14 158:22 159:17 160:11 161:17 162:16 163:8 164:11 165:11 166:6 167:8 168:11 169:9 170:10 171:11 172:12 173:14 174:9 175:16 176:19 177:3 178:14 179:7 180:12 181:4 182:13 183:9 184:5 185:7 186:11 187:3 188:11 189:9 190:5 191:8 192:4 193:6 194:5 195:8 196:5 197:5 198:8 199:6 200:7 201:6 202:5 203:5 204:6 205:7 206:6 207:5 208:6 209:4 210:6 211:5 212:2 213:5 214:6 215:1 216:4 217:11 218:3 219:7 220:2 221:7 222:4 223:1 224:5 225:6 226:7 227:7 228:4 229:7 230:2 231:3 232:3 233:2 234:5 235:2 236:7 237:6 238:4 239:3 240:2 241:1 242:2 244:3 245:1 246:2 247:3 248:4 249:2 250:2 251:2 252:1 253:3 254:2 255:3 256:3 257:4 258:1 259:5 260:1 261:3 262:3 263:5 264:3 265:2 266:3 267:3 268:1 269:1 270:2 271:6 272:2 273:3 274:2 275:3 276:2 277:2 278:2 279:5 280:1 281:4 282:1 283:3 284:5 285:1 287:1 288:1 289:1 290:1 291:2 292:1 293:1 294:3 295:1 297:1 298:2 299:4 300:2 301:1 302:4 303:1 304:2 305:1 307:3 308:2 309:1 310:1 311:2 312:1 313:3 314:2 315:2 316:1 317:2 318:3 319:1 320:2 321:1 322:1 323:3 324:1 326:1 327:1 328:1 329:1 330:1 331:3 332:1 334:1 336:1 337:1 338:2 340:2 342:1 344:2 345:1 346:1 347:2 349:1 351:1 352:1 353:1 354:1 355:2 357:1 358:1 359:1 363:2 365:1 366:1 370:1 374:1 375:1 378:1 379:2 381:2 382:1 384:1 385:1 390:1 391:2 392:1 393:1 394:1 395:1 403:2 404:1 405:3 406:2 407:1 410:1 414:1 415:1 418:3 420:1 430:1 432:1 433:1 435:1 438:2 439:1 440:1 446:1 448:1 449:1 451:2 477:1 484:1 488:2 489:1 490:1 501:1 502:1 505:1 506:1 513:1 521:1 523:1 536:1 537:3 538:1 542:1 548:1 550:1 552:1 558:1 571:2 573:1 574:1 584:1 599:1 604:1 613:1 621:1 625:1 631:1 650:1 652:1 662:2 664:1 667:1 679:1 681:1 685:1 710:1 722:1 723:1 725:2 745:1 748:1 754:1 758:1 760:1 765:1 767:1 770:1 773:1 776:2 791:1 803:1 807:1 813:1 815:1 816:1 823:1 826:1 833:1 837:2 838:1 844:1 845:2 847:1 849:2 852:1 853:1 855:1 868:1 875:1 878:1 884:1 890:1 898:1 901:1 904:1 918:1
```

**gen7/results/overnight-gen22-25/gen24/split-train.rows**　间隔数 2990645。

TSV gen7/results/overnight-gen22-25/gen24/sample-00.tsv，gen7/results/overnight-gen22-25/gen24/sample-01.tsv，gen7/results/overnight-gen22-25/gen24/sample-02.tsv，gen7/results/overnight-gen22-25/gen24/sample-03.tsv

```text
1:5743 2:1133955 3:601197 4:453955 5:267056 6:164599 7:98834 8:61837 9:38084 10:24758 11:15815 12:10945 13:7595 14:5594 15:4332 16:3685 17:3100 18:2866 19:2580 20:2569 21:2314 22:2351 23:2208 24:2116 25:2054 26:1966 27:1969 28:1925 29:1835 30:1806 31:1828 32:1753 33:1607 34:1629 35:1566 36:1498 37:1459 38:1492 39:1310 40:1343 41:1309 42:1265 43:1209 44:1218 45:1131 46:1087 47:1062 48:1057 49:988 50:1007 51:946 52:946 53:939 54:860 55:805 56:860 57:816 58:778 59:719 60:696 61:680 62:651 63:659 64:649 65:641 66:634 67:539 68:564 69:529 70:499 71:504 72:541 73:456 74:447 75:437 76:416 77:423 78:393 79:365 80:385 81:355 82:359 83:341 84:292 85:341 86:330 87:303 88:283 89:314 90:283 91:301 92:276 93:258 94:260 95:263 96:228 97:247 98:211 99:218 100:240 101:216 102:189 103:227 104:198 105:201 106:192 107:180 108:180 109:155 110:165 111:161 112:142 113:153 114:157 115:138 116:140 117:137 118:136 119:116 120:129 121:117 122:117 123:98 124:127 125:116 126:117 127:80 128:90 129:93 130:99 131:93 132:98 133:86 134:74 135:86 136:85 137:87 138:76 139:77 140:79 141:63 142:64 143:63 144:71 145:67 146:59 147:63 148:73 149:60 150:63 151:54 152:60 153:61 154:59 155:54 156:56 157:50 158:58 159:53 160:41 161:64 162:43 163:50 164:44 165:36 166:33 167:37 168:37 169:50 170:42 171:37 172:34 173:33 174:33 175:34 176:46 177:29 178:40 179:28 180:35 181:35 182:28 183:25 184:25 185:28 186:28 187:30 188:28 189:27 190:25 191:24 192:31 193:24 194:21 195:17 196:20 197:23 198:33 199:19 200:26 201:37 202:31 203:19 204:23 205:18 206:24 207:11 208:22 209:12 210:19 211:15 212:14 213:20 214:14 215:14 216:19 217:22 218:20 219:18 220:17 221:15 222:21 223:11 224:16 225:17 226:18 227:18 228:13 229:20 230:5 231:12 232:11 233:12 234:19 235:11 236:15 237:15 238:14 239:12 240:13 241:12 242:11 243:8 244:9 245:9 246:12 247:6 248:9 249:11 250:13 251:13 252:6 253:11 254:9 255:8 256:8 257:6 258:9 259:13 260:12 261:8 262:10 263:14 264:7 265:8 266:9 267:7 268:10 269:7 270:8 271:16 272:8 273:10 274:11 275:6 276:13 277:7 278:10 279:7 280:7 281:9 282:4 283:6 284:7 285:4 286:7 287:6 288:5 289:8 290:6 291:9 292:4 293:4 294:7 295:3 296:6 297:9 298:6 299:2 300:11 301:4 302:7 303:2 304:5 305:6 306:4 307:8 308:7 309:5 310:2 311:9 312:4 313:8 314:4 315:4 316:4 317:3 318:8 319:4 320:8 321:3 322:5 323:6 324:4 325:3 326:3 327:3 328:5 329:4 330:2 331:7 332:7 333:2 334:4 335:3 336:4 337:5 338:3 339:2 340:4 341:3 342:3 343:2 344:5 345:5 346:6 347:4 348:4 349:3 350:5 351:4 352:5 353:2 354:4 355:6 356:2 357:2 358:4 359:4 360:2 361:2 362:2 363:3 364:1 365:4 366:3 367:2 368:2 369:2 370:2 371:3 372:1 373:4 374:1 375:3 376:1 377:2 378:4 379:5 380:1 381:4 382:1 383:1 384:2 385:3 386:2 387:1 389:2 390:2 391:4 392:1 393:1 394:1 395:1 396:1 397:1 398:1 399:1 402:1 403:4 404:1 405:5 406:3 407:4 408:2 409:1 410:5 411:5 413:1 414:2 415:2 418:6 419:2 420:1 421:1 422:3 423:1 424:1 425:1 428:2 430:2 431:2 433:1 435:2 436:1 437:6 438:3 439:3 440:2 441:1 443:1 444:2 445:1 446:1 447:1 448:1 449:3 450:2 451:4 452:1 454:2 455:1 456:3 460:1 461:1 462:1 464:1 465:1 467:2 468:1 469:3 470:1 471:1 474:1 477:1 480:1 482:1 484:1 485:2 488:2 489:2 491:1 492:2 494:2 495:1 497:1 500:2 501:3 502:2 503:1 504:1 505:3 506:4 508:1 509:1 510:1 511:2 512:1 513:2 515:1 517:1 519:1 520:2 521:1 523:2 524:3 525:1 528:1 531:1 535:2 536:3 537:3 538:1 540:2 542:1 543:1 546:2 547:1 548:2 550:2 552:1 553:1 554:1 555:1 556:1 558:2 560:4 561:1 563:1 566:2 569:1 571:4 573:3 574:1 575:1 576:1 582:2 583:1 584:1 586:2 589:1 590:2 591:2 598:1 599:2 600:1 601:3 604:1 606:1 607:1 608:1 611:1 612:1 613:2 617:1 620:1 621:1 622:1 624:1 625:2 626:1 628:1 630:1 631:1 632:1 633:1 635:1 636:1 642:1 648:1 649:1 650:1 651:1 652:2 653:1 657:1 659:1 661:2 662:2 663:1 664:1 667:1 668:1 669:1 676:2 678:1 679:1 681:2 682:1 685:2 694:1 698:2 700:1 701:1 703:1 704:1 706:1 710:1 712:1 716:1 719:1 720:2 723:2 724:2 725:2 726:2 731:1 739:1 742:1 743:1 745:2 747:1 748:1 753:1 754:1 758:1 760:1 761:2 764:2 765:2 767:1 768:1 769:1 770:1 773:2 774:1 776:3 779:2 780:2 781:2 782:1 783:2 785:2 786:3 787:2 788:1 790:1 791:3 792:1 793:2 795:2 796:1 797:1 799:1 801:1 802:2 803:2 804:1 805:1 806:1 807:2 810:1 811:2 812:1 813:1 815:1 816:1 820:2 821:1 823:1 824:2 825:1 826:1 827:2 828:1 831:2 833:1 835:1 836:1 837:3 838:2 839:1 842:2 843:1 844:1 845:3 846:1 847:3 848:1 849:2 850:3 851:1 852:1 853:2 854:1 855:1 856:1 857:3 858:2 860:1 861:2 865:2 868:1 869:2 871:1 873:2 874:4 875:2 876:1 877:1 878:2 881:1 883:2 884:2 887:2 888:2 889:1 890:1 891:2 893:2 894:1 895:1 896:1 897:1 898:3 899:1 901:1 902:2 903:1 904:1 908:1 912:1 917:1 918:2 937:1 947:1
```

**gen7/results/overnight-gen22-25/gen24/split-val.rows**　间隔数 154749。

TSV gen7/results/overnight-gen22-25/gen24/sample-00.tsv，gen7/results/overnight-gen22-25/gen24/sample-01.tsv，gen7/results/overnight-gen22-25/gen24/sample-02.tsv，gen7/results/overnight-gen22-25/gen24/sample-03.tsv

```text
1:355 2:58824 3:30970 4:23561 5:13831 6:8513 7:5116 8:3112 9:1927 10:1249 11:810 12:541 13:388 14:299 15:231 16:194 17:175 18:134 19:135 20:136 21:108 22:100 23:123 24:114 25:109 26:107 27:98 28:102 29:78 30:97 31:103 32:88 33:89 34:85 35:71 36:72 37:86 38:77 39:60 40:89 41:59 42:72 43:71 44:62 45:51 46:53 47:65 48:53 49:51 50:46 51:53 52:59 53:42 54:46 55:48 56:43 57:44 58:45 59:47 60:45 61:48 62:34 63:41 64:22 65:37 66:39 67:32 68:37 69:27 70:31 71:12 72:30 73:22 74:27 75:16 76:20 77:31 78:21 79:11 80:20 81:18 82:20 83:11 84:13 85:17 86:12 87:12 88:12 89:14 90:15 91:16 92:12 93:13 94:12 95:16 96:12 97:14 98:9 99:14 100:11 101:7 102:7 103:8 104:11 105:7 106:9 107:8 108:7 109:7 110:11 111:7 112:5 113:8 114:12 115:11 116:5 117:10 118:4 119:7 120:5 121:5 122:8 123:4 124:4 125:12 126:8 127:8 128:8 129:7 130:5 131:8 132:2 133:6 134:1 135:6 136:7 137:3 138:4 139:5 140:5 141:3 142:3 143:2 144:5 145:1 146:3 147:3 148:4 149:8 150:4 151:5 152:3 153:2 154:4 155:2 156:3 157:3 158:6 159:4 162:3 163:2 164:1 165:4 166:2 167:1 168:4 169:2 170:3 171:1 172:3 173:3 174:1 175:2 176:2 177:1 179:3 180:1 181:2 182:2 183:2 185:3 186:1 188:3 189:2 190:2 191:4 192:2 193:1 196:2 197:2 199:2 200:1 201:1 203:1 204:1 207:2 208:3 209:1 210:1 211:3 212:1 213:2 214:1 216:1 217:2 220:2 225:1 226:2 227:3 230:2 233:1 234:2 235:1 237:1 246:2 247:2 248:2 251:1 253:1 258:1 267:1 277:2 282:2 283:1 285:1 287:1 292:1 299:3 304:1 307:1 312:1 316:1 318:1 323:1 324:1 327:1 329:1 338:1 341:1 344:1 351:2 352:1 364:1 369:1 382:1 392:1 394:1 396:1 424:1 427:1 432:1 453:1 466:1 481:1 486:1 489:1 490:1 524:1 592:1 663:1 722:1 780:1 823:1 832:1 838:1 890:1 922:1
```

**gen7/results/overnight-gen22-25/gen24/train.rows**　间隔数 3145394。

TSV gen7/results/overnight-gen22-25/gen24/sample-00.tsv，gen7/results/overnight-gen22-25/gen24/sample-01.tsv，gen7/results/overnight-gen22-25/gen24/sample-02.tsv，gen7/results/overnight-gen22-25/gen24/sample-03.tsv

```text
1:6098 2:1192779 3:632167 4:477516 5:280887 6:173112 7:103950 8:64949 9:40011 10:26007 11:16625 12:11486 13:7983 14:5893 15:4563 16:3879 17:3275 18:3000 19:2715 20:2705 21:2422 22:2451 23:2331 24:2230 25:2163 26:2073 27:2067 28:2027 29:1913 30:1903 31:1931 32:1841 33:1696 34:1714 35:1637 36:1570 37:1545 38:1569 39:1370 40:1432 41:1368 42:1337 43:1280 44:1280 45:1182 46:1140 47:1127 48:1110 49:1039 50:1053 51:999 52:1005 53:981 54:906 55:853 56:903 57:860 58:823 59:766 60:741 61:728 62:685 63:700 64:671 65:678 66:673 67:571 68:601 69:556 70:530 71:516 72:571 73:478 74:474 75:453 76:436 77:454 78:414 79:376 80:405 81:373 82:379 83:352 84:305 85:358 86:342 87:315 88:295 89:328 90:298 91:317 92:288 93:271 94:272 95:279 96:240 97:261 98:220 99:232 100:251 101:223 102:196 103:235 104:209 105:208 106:201 107:188 108:187 109:162 110:176 111:168 112:147 113:161 114:169 115:149 116:145 117:147 118:140 119:123 120:134 121:122 122:125 123:102 124:131 125:128 126:125 127:88 128:98 129:100 130:104 131:101 132:100 133:92 134:75 135:92 136:92 137:90 138:80 139:82 140:84 141:66 142:67 143:65 144:76 145:68 146:62 147:66 148:77 149:68 150:67 151:59 152:63 153:63 154:63 155:56 156:59 157:53 158:64 159:57 160:41 161:64 162:46 163:52 164:45 165:40 166:35 167:38 168:41 169:52 170:45 171:38 172:37 173:36 174:34 175:36 176:48 177:30 178:40 179:31 180:36 181:37 182:30 183:27 184:25 185:31 186:29 187:30 188:31 189:29 190:27 191:28 192:33 193:25 194:21 195:17 196:22 197:25 198:33 199:21 200:27 201:38 202:31 203:20 204:24 205:18 206:24 207:13 208:25 209:13 210:20 211:18 212:15 213:22 214:15 215:14 216:20 217:24 218:20 219:18 220:19 221:15 222:21 223:11 224:16 225:18 226:20 227:21 228:13 229:20 230:7 231:12 232:11 233:13 234:21 235:12 236:15 237:16 238:14 239:12 240:13 241:12 242:11 243:8 244:9 245:9 246:14 247:8 248:11 249:11 250:13 251:14 252:6 253:12 254:9 255:8 256:8 257:6 258:10 259:13 260:12 261:8 262:10 263:14 264:7 265:8 266:9 267:8 268:10 269:7 270:8 271:16 272:8 273:10 274:11 275:6 276:13 277:9 278:10 279:7 280:7 281:9 282:6 283:7 284:7 285:5 286:7 287:7 288:5 289:8 290:6 291:9 292:5 293:4 294:7 295:3 296:6 297:9 298:6 299:5 300:11 301:4 302:7 303:2 304:6 305:6 306:4 307:9 308:7 309:5 310:2 311:9 312:5 313:8 314:4 315:4 316:5 317:3 318:9 319:4 320:8 321:3 322:5 323:7 324:5 325:3 326:3 327:4 328:5 329:5 330:2 331:7 332:7 333:2 334:4 335:3 336:4 337:5 338:4 339:2 340:4 341:4 342:3 343:2 344:6 345:5 346:6 347:4 348:4 349:3 350:5 351:6 352:6 353:2 354:4 355:6 356:2 357:2 358:4 359:4 360:2 361:2 362:2 363:3 364:2 365:4 366:3 367:2 368:2 369:3 370:2 371:3 372:1 373:4 374:1 375:3 376:1 377:2 378:4 379:5 380:1 381:4 382:2 383:1 384:2 385:3 386:2 387:1 389:2 390:2 391:4 392:2 393:1 394:2 395:1 396:2 397:1 398:1 399:1 402:1 403:4 404:1 405:5 406:3 407:4 408:2 409:1 410:5 411:5 413:1 414:2 415:2 418:6 419:2 420:1 421:1 422:3 423:1 424:2 425:1 427:1 428:2 430:2 431:2 432:1 433:1 435:2 436:1 437:6 438:3 439:3 440:2 441:1 443:1 444:2 445:1 446:1 447:1 448:1 449:3 450:2 451:4 452:1 453:1 454:2 455:1 456:3 460:1 461:1 462:1 464:1 465:1 466:1 467:2 468:1 469:3 470:1 471:1 474:1 477:1 480:1 481:1 482:1 484:1 485:2 486:1 488:2 489:3 490:1 491:1 492:2 494:2 495:1 497:1 500:2 501:3 502:2 503:1 504:1 505:3 506:4 508:1 509:1 510:1 511:2 512:1 513:2 515:1 517:1 519:1 520:2 521:1 523:2 524:4 525:1 528:1 531:1 535:2 536:3 537:3 538:1 540:2 542:1 543:1 546:2 547:1 548:2 550:2 552:1 553:1 554:1 555:1 556:1 558:2 560:4 561:1 563:1 566:2 569:1 571:4 573:3 574:1 575:1 576:1 582:2 583:1 584:1 586:2 589:1 590:2 591:2 592:1 598:1 599:2 600:1 601:3 604:1 606:1 607:1 608:1 611:1 612:1 613:2 617:1 620:1 621:1 622:1 624:1 625:2 626:1 628:1 630:1 631:1 632:1 633:1 635:1 636:1 642:1 648:1 649:1 650:1 651:1 652:2 653:1 657:1 659:1 661:2 662:2 663:2 664:1 667:1 668:1 669:1 676:2 678:1 679:1 681:2 682:1 685:2 694:1 698:2 700:1 701:1 703:1 704:1 706:1 710:1 712:1 716:1 719:1 720:2 722:1 723:2 724:2 725:2 726:2 731:1 739:1 742:1 743:1 745:2 747:1 748:1 753:1 754:1 758:1 760:1 761:2 764:2 765:2 767:1 768:1 769:1 770:1 773:2 774:1 776:3 779:2 780:3 781:2 782:1 783:2 785:2 786:3 787:2 788:1 790:1 791:3 792:1 793:2 795:2 796:1 797:1 799:1 801:1 802:2 803:2 804:1 805:1 806:1 807:2 810:1 811:2 812:1 813:1 815:1 816:1 820:2 821:1 823:2 824:2 825:1 826:1 827:2 828:1 831:2 832:1 833:1 835:1 836:1 837:3 838:3 839:1 842:2 843:1 844:1 845:3 846:1 847:3 848:1 849:2 850:3 851:1 852:1 853:2 854:1 855:1 856:1 857:3 858:2 860:1 861:2 865:2 868:1 869:2 871:1 873:2 874:4 875:2 876:1 877:1 878:2 881:1 883:2 884:2 887:2 888:2 889:1 890:2 891:2 893:2 894:1 895:1 896:1 897:1 898:3 899:1 901:1 902:2 903:1 904:1 908:1 912:1 917:1 918:2 922:1 937:1 947:1
```

**gen7/results/overnight-gen22-25/gen25/prepared-0.rows**　间隔数 798630。

TSV gen7/results/overnight-gen22-25/gen25/sample-00.tsv

```text
1:1553 2:302353 3:160369 4:121132 5:71332 6:43850 7:26675 8:16746 9:10168 10:6478 11:4111 12:2865 13:2053 14:1525 15:1220 16:967 17:832 18:748 19:739 20:678 21:639 22:623 23:577 24:585 25:544 26:534 27:541 28:553 29:471 30:488 31:476 32:493 33:503 34:407 35:444 36:425 37:417 38:394 39:377 40:362 41:335 42:339 43:333 44:346 45:291 46:298 47:303 48:295 49:309 50:289 51:232 52:263 53:235 54:229 55:219 56:212 57:204 58:208 59:202 60:196 61:209 62:207 63:158 64:141 65:177 66:158 67:158 68:158 69:155 70:153 71:153 72:149 73:102 74:148 75:125 76:118 77:104 78:106 79:129 80:97 81:93 82:91 83:106 84:96 85:91 86:90 87:84 88:83 89:88 90:88 91:79 92:76 93:70 94:77 95:70 96:64 97:68 98:76 99:63 100:62 101:57 102:57 103:44 104:67 105:46 106:48 107:46 108:52 109:49 110:40 111:48 112:50 113:44 114:42 115:34 116:37 117:31 118:24 119:33 120:16 121:29 122:21 123:34 124:36 125:25 126:30 127:22 128:28 129:36 130:30 131:23 132:20 133:22 134:27 135:22 136:25 137:22 138:21 139:17 140:21 141:26 142:12 143:19 144:19 145:9 146:12 147:14 148:12 149:11 150:15 151:14 152:12 153:19 154:16 155:12 156:11 157:12 158:14 159:12 160:16 161:11 162:14 163:13 164:21 165:17 166:10 167:16 168:11 169:9 170:10 171:7 172:6 173:11 174:9 175:12 176:11 177:4 178:6 179:5 180:10 181:6 182:8 183:12 184:6 185:3 186:5 187:8 188:5 189:9 190:5 191:11 192:7 193:9 194:5 195:8 196:6 197:6 198:8 199:5 200:4 201:4 202:6 203:6 204:2 205:7 206:6 207:8 208:2 209:4 210:5 211:3 212:4 213:2 214:2 215:8 216:6 217:4 218:5 219:7 220:1 221:5 222:4 223:4 224:5 225:2 226:5 227:5 228:4 229:6 230:5 231:1 232:5 233:1 234:4 235:2 236:5 237:2 238:6 240:3 241:4 242:3 243:4 244:3 245:6 246:4 247:4 248:3 250:1 251:8 252:4 253:1 254:3 255:2 256:3 257:5 258:1 259:3 260:3 261:3 262:1 264:1 265:3 266:2 267:1 268:2 269:2 270:2 271:2 272:2 273:2 274:2 275:2 276:4 277:3 278:1 279:4 280:2 281:1 282:2 283:1 284:4 285:4 286:3 287:6 288:2 289:1 290:3 291:4 292:2 295:1 297:3 298:2 300:2 301:2 302:2 303:2 304:1 305:1 306:1 307:1 309:1 310:2 311:2 312:2 314:1 315:1 316:1 318:1 320:1 321:3 322:1 323:2 324:2 329:3 331:1 332:1 334:1 338:1 339:1 340:1 341:1 343:2 344:2 345:1 347:2 349:1 350:1 351:1 354:2 356:1 357:1 358:1 359:1 360:3 361:2 363:1 364:1 368:1 375:2 376:1 377:1 381:1 383:1 386:1 388:1 392:2 396:1 397:1 398:1 400:1 401:1 405:1 406:1 409:1 410:2 411:1 413:2 414:1 420:2 421:1 422:1 423:2 425:1 431:1 432:1 434:1 437:1 439:1 448:1 449:1 454:1 455:1 456:1 458:1 461:1 462:1 474:1 476:1 477:1 478:1 479:1 487:1 488:1 489:1 493:1 496:1 503:1 509:1 514:1 515:1 520:1 525:1 527:1 540:1 541:1 552:1 558:1 563:1 565:1 568:2 574:1 576:1 589:1 608:1 617:1 625:1 636:1 641:1 649:1 668:1 679:1 680:1 683:1 697:1 704:2 717:1 718:1 719:1 727:1 729:1 734:1 735:1 737:1 754:1 758:1 759:1 777:2 786:1 788:1 791:1 793:1 794:1 798:2 800:1 813:1 819:1 822:1 824:1 826:3 827:2 828:2 832:1 833:1 834:1 840:1 842:1 845:2 855:1 858:1 859:1 862:1 865:2 876:1 881:1 893:1 900:1 902:1 903:1
```

**gen7/results/overnight-gen22-25/gen25/prepared-1.rows**　间隔数 798917。

TSV gen7/results/overnight-gen22-25/gen25/sample-01.tsv

```text
1:1608 2:302011 3:160317 4:121557 5:71195 6:44274 7:26272 8:16560 9:10249 10:6737 11:4306 12:2883 13:1979 14:1493 15:1188 16:996 17:820 18:701 19:713 20:671 21:612 22:646 23:589 24:599 25:532 26:553 27:563 28:536 29:526 30:518 31:467 32:483 33:413 34:448 35:439 36:429 37:428 38:373 39:372 40:375 41:352 42:308 43:347 44:339 45:351 46:334 47:299 48:277 49:264 50:291 51:268 52:277 53:237 54:200 55:232 56:212 57:223 58:209 59:225 60:197 61:197 62:219 63:208 64:181 65:185 66:166 67:145 68:116 69:153 70:125 71:138 72:130 73:123 74:117 75:112 76:124 77:122 78:98 79:113 80:108 81:104 82:104 83:105 84:96 85:83 86:87 87:80 88:85 89:79 90:74 91:86 92:84 93:55 94:69 95:59 96:78 97:83 98:58 99:50 100:67 101:69 102:44 103:54 104:54 105:48 106:51 107:50 108:54 109:56 110:31 111:45 112:43 113:31 114:31 115:36 116:32 117:37 118:44 119:29 120:31 121:39 122:37 123:29 124:26 125:26 126:28 127:27 128:22 129:25 130:20 131:25 132:31 133:25 134:24 135:25 136:31 137:38 138:26 139:19 140:29 141:17 142:19 143:18 144:15 145:13 146:18 147:26 148:19 149:24 150:10 151:11 152:11 153:9 154:6 155:17 156:13 157:14 158:13 159:15 160:11 161:5 162:15 163:18 164:10 165:9 166:21 167:12 168:12 169:11 170:8 171:8 172:14 173:5 174:11 175:10 176:6 177:9 178:12 179:15 180:11 181:9 182:7 183:8 184:8 185:11 186:10 187:6 188:16 189:9 190:5 191:4 192:7 193:6 194:9 195:4 196:6 197:3 198:4 199:4 200:6 201:9 202:8 203:5 204:5 205:5 206:5 207:7 208:2 209:5 210:4 211:7 212:6 213:3 214:1 215:3 216:4 217:5 218:2 219:5 220:5 221:4 222:2 223:3 224:6 225:3 226:6 227:4 228:3 229:4 230:1 231:1 232:5 233:3 234:3 235:2 236:1 237:2 238:6 239:2 240:2 242:1 243:1 244:5 245:1 246:5 247:4 250:5 251:3 252:2 253:1 254:6 255:4 256:1 257:2 258:3 260:3 261:1 262:5 263:2 264:3 266:4 267:4 268:3 269:3 271:3 273:3 274:4 275:1 277:4 278:1 279:3 280:3 282:1 283:3 284:1 285:1 286:3 288:1 289:2 290:1 292:2 293:1 294:2 295:1 296:4 297:1 298:2 300:1 302:2 304:1 305:3 306:1 307:1 308:1 310:1 311:2 312:1 314:2 315:3 317:1 318:2 319:1 321:2 323:1 324:3 325:1 326:2 327:3 328:1 330:2 332:1 333:1 335:1 336:1 337:3 338:2 339:4 340:1 342:4 343:1 344:1 346:3 348:1 351:2 352:1 354:1 355:1 356:1 357:2 359:1 361:1 363:1 364:1 365:3 366:2 372:1 375:1 376:1 377:1 379:1 382:1 384:1 385:2 390:1 392:4 401:1 405:1 407:1 408:2 412:3 415:1 417:1 418:1 419:2 421:1 425:1 427:1 431:1 433:1 434:1 436:1 441:1 445:1 454:2 458:2 463:1 464:1 468:1 475:1 483:2 489:1 492:1 493:1 496:1 497:1 499:1 500:1 504:1 508:1 527:1 538:1 544:1 547:1 551:1 553:1 560:1 568:1 572:1 582:1 589:1 594:1 601:1 602:1 609:1 622:2 623:1 626:1 632:1 638:1 639:1 643:1 648:1 650:1 654:1 657:1 658:2 662:1 664:1 673:1 683:1 690:1 692:1 693:1 709:1 733:1 749:1 754:1 759:1 765:1 767:1 768:1 769:1 771:1 775:1 779:1 783:1 795:2 798:1 803:1 807:1 808:1 811:2 812:1 816:1 826:1 830:1 838:1 840:1 851:1 853:1 856:1 860:2 868:1 873:1 875:1 882:1 883:1 894:1 898:1 903:2 917:1 921:1 926:1
```

**gen7/results/overnight-gen22-25/gen25/prepared-2.rows**　间隔数 804079。

TSV gen7/results/overnight-gen22-25/gen25/sample-02.tsv

```text
1:1773 2:306662 3:161182 4:121048 5:71401 6:44152 7:26488 8:16448 9:10244 10:6510 11:4216 12:2954 13:2007 14:1526 15:1173 16:1022 17:885 18:751 19:685 20:719 21:662 22:570 23:597 24:578 25:583 26:602 27:527 28:549 29:501 30:477 31:492 32:463 33:450 34:434 35:435 36:416 37:399 38:437 39:391 40:370 41:364 42:346 43:306 44:323 45:320 46:308 47:278 48:251 49:253 50:263 51:286 52:248 53:264 54:233 55:259 56:206 57:247 58:191 59:203 60:215 61:173 62:184 63:189 64:171 65:183 66:170 67:140 68:158 69:130 70:143 71:145 72:134 73:125 74:114 75:108 76:126 77:119 78:109 79:110 80:90 81:106 82:102 83:96 84:89 85:76 86:88 87:85 88:84 89:72 90:77 91:89 92:70 93:75 94:70 95:72 96:56 97:63 98:63 99:47 100:55 101:60 102:58 103:42 104:48 105:73 106:57 107:43 108:48 109:52 110:49 111:49 112:35 113:32 114:31 115:44 116:37 117:35 118:27 119:31 120:42 121:31 122:35 123:30 124:32 125:29 126:31 127:27 128:14 129:26 130:24 131:23 132:24 133:31 134:21 135:20 136:34 137:21 138:22 139:29 140:18 141:20 142:17 143:13 144:21 145:11 146:14 147:16 148:20 149:17 150:23 151:17 152:19 153:13 154:18 155:20 156:10 157:15 158:15 159:10 160:14 161:11 162:9 163:10 164:12 165:6 166:10 167:14 168:12 169:13 170:10 171:10 172:6 173:7 174:9 175:10 176:10 177:12 178:10 179:6 180:5 181:13 182:8 183:5 184:4 185:6 186:8 187:10 188:8 189:12 190:8 191:7 192:6 193:9 194:9 195:8 196:12 197:5 198:9 199:1 200:6 201:5 202:2 203:6 204:8 205:6 206:2 207:2 208:8 209:7 210:5 211:6 212:4 213:3 214:8 215:6 216:8 217:1 218:6 219:4 220:5 222:3 223:6 224:4 225:9 226:1 227:2 228:4 229:3 230:6 231:2 232:1 233:1 234:2 235:1 236:2 237:1 238:5 239:1 240:5 241:2 242:4 243:2 244:2 245:3 246:2 247:3 248:2 249:5 250:5 251:3 252:1 254:2 255:3 256:4 257:4 258:4 259:4 261:4 263:2 267:1 268:2 269:3 270:5 271:3 272:5 273:3 276:3 278:1 279:1 280:2 281:1 283:2 284:1 285:1 286:1 287:2 289:2 290:5 293:3 295:3 297:1 299:1 300:1 301:3 303:1 304:3 306:3 307:1 308:1 310:3 311:1 313:1 314:1 315:1 316:1 317:2 318:2 319:1 320:1 322:2 326:3 327:1 328:1 329:1 330:1 331:1 332:2 337:1 338:1 339:1 340:2 344:1 347:2 348:2 349:3 351:1 352:2 353:1 355:2 356:1 358:1 364:1 365:1 366:1 367:1 372:1 377:2 380:1 381:1 383:1 384:1 387:1 388:2 390:1 391:2 393:1 395:1 404:1 408:1 412:2 417:1 419:1 422:2 427:2 428:2 429:1 431:1 432:3 433:1 435:1 436:1 438:1 439:1 441:1 443:1 450:1 453:1 465:2 470:1 475:1 476:1 477:1 478:1 481:1 489:1 491:1 494:1 497:1 499:1 501:1 505:1 506:1 508:1 510:1 523:1 524:1 528:1 529:1 530:1 547:1 550:1 567:1 572:1 578:1 587:1 600:1 613:1 626:1 632:1 636:1 645:1 646:1 652:1 658:1 662:1 676:1 687:1 688:2 693:1 696:1 701:1 704:1 721:1 727:1 729:2 741:1 743:4 744:1 745:1 746:1 748:1 749:1 752:1 754:1 755:2 758:2 760:1 766:1 768:1 770:1 775:1 779:1 781:1 782:1 787:1 790:1 793:1 799:1 801:1 809:1 810:1 817:1 818:1 822:1 828:1 832:1 833:1 835:1 836:1 838:1 839:1 843:2 846:1 847:2 851:1 852:1 854:1 857:2 858:2 859:1 866:1 877:1 880:1 886:1 887:1 888:1 890:1 896:1 897:1 899:1 907:1 910:1
```

**gen7/results/overnight-gen22-25/gen25/prepared-3.rows**　间隔数 805317。

TSV gen7/results/overnight-gen22-25/gen25/sample-03.tsv

```text
1:1825 2:307419 3:162140 4:120668 5:71675 6:43798 7:26232 8:16501 9:10204 10:6757 11:4104 12:2892 13:2018 14:1512 15:1192 16:1045 17:834 18:753 19:692 20:685 21:666 22:640 23:587 24:584 25:518 26:537 27:516 28:520 29:527 30:502 31:474 32:423 33:461 34:438 35:423 36:410 37:449 38:428 39:410 40:393 41:350 42:331 43:360 44:319 45:306 46:311 47:312 48:327 49:272 50:268 51:300 52:254 53:249 54:231 55:224 56:212 57:207 58:219 59:214 60:207 61:193 62:159 63:182 64:180 65:164 66:148 67:144 68:146 69:125 70:144 71:123 72:154 73:110 74:113 75:123 76:126 77:113 78:110 79:114 80:119 81:89 82:96 83:100 84:89 85:91 86:99 87:68 88:81 89:81 90:91 91:85 92:78 93:88 94:75 95:68 96:53 97:60 98:49 99:66 100:53 101:68 102:50 103:50 104:60 105:46 106:66 107:41 108:38 109:51 110:36 111:40 112:48 113:47 114:43 115:42 116:38 117:45 118:32 119:47 120:42 121:33 122:35 123:34 124:36 125:27 126:27 127:27 128:20 129:31 130:32 131:34 132:15 133:24 134:19 135:20 136:11 137:25 138:19 139:26 140:23 141:16 142:18 143:13 144:12 145:27 146:22 147:14 148:22 149:19 150:9 151:17 152:17 153:20 154:11 155:10 156:14 157:21 158:21 159:9 160:15 161:7 162:11 163:9 164:14 165:12 166:13 167:14 168:9 169:8 170:15 171:8 172:11 173:5 174:7 175:17 176:5 177:8 178:9 179:11 180:14 181:12 182:8 183:7 184:7 185:4 186:12 187:10 188:10 189:8 190:8 191:5 192:7 193:10 194:4 195:8 196:7 197:2 198:2 199:4 200:8 201:4 202:8 203:9 204:5 205:4 206:6 207:6 208:6 209:2 210:3 211:2 212:2 213:2 214:7 215:6 216:3 217:2 218:10 219:1 220:1 221:3 222:5 223:4 224:3 225:3 226:5 227:6 228:6 229:3 230:7 231:6 232:4 233:3 234:1 235:4 236:6 237:6 238:3 239:3 240:2 241:2 242:6 243:3 244:3 245:5 246:7 247:3 248:4 250:3 251:3 252:3 253:3 254:5 255:3 256:7 257:4 258:4 259:1 260:3 261:3 262:1 263:2 264:1 265:2 266:5 267:2 268:1 269:2 271:1 272:2 273:3 275:2 276:1 277:2 278:2 279:1 280:1 281:1 282:1 283:1 284:2 285:4 286:1 287:1 289:1 290:1 291:1 292:2 293:1 294:1 295:1 296:1 297:1 298:2 300:1 301:1 303:1 305:1 307:1 308:3 309:1 310:3 312:2 313:2 316:1 317:1 318:2 320:3 321:1 323:1 324:1 327:1 328:1 330:2 331:1 333:1 334:1 335:3 338:1 342:1 343:3 344:1 347:2 349:1 351:1 352:2 353:1 354:2 355:1 357:1 360:1 363:1 365:2 366:2 368:2 373:2 374:1 375:1 384:1 385:2 387:2 388:2 394:1 397:1 404:2 408:2 410:1 411:1 415:1 420:1 422:1 424:1 426:1 427:1 428:1 430:1 432:1 433:1 438:1 439:1 444:3 446:1 449:1 451:1 452:1 453:1 459:1 460:1 465:1 468:1 470:1 472:2 475:2 488:1 496:1 497:1 498:1 504:1 507:1 508:1 514:1 516:1 524:1 530:1 532:1 535:1 536:1 541:1 547:1 548:1 552:1 562:1 566:1 571:1 573:1 575:1 579:1 585:1 588:1 593:1 595:2 597:1 603:1 626:1 631:1 634:1 640:1 641:1 644:1 646:1 647:2 652:1 656:1 658:1 660:2 664:1 675:1 691:1 709:1 717:1 721:1 726:1 736:1 753:1 755:1 758:2 765:1 776:1 781:1 794:1 797:1 798:1 804:2 806:1 807:1 814:2 816:1 818:3 819:2 822:1 823:1 825:2 833:1 835:1 839:1 841:1 842:1 843:1 844:1 847:1 851:1 852:1 857:2 860:1 862:1 864:1 865:1 870:1 871:1 872:1 876:1 880:1 884:1 886:1 888:2 901:1 903:1 924:1
```

**gen7/results/overnight-gen22-25/gen25/sample-00.rows**　间隔数 786022。

TSV gen7/results/overnight-gen22-25/gen25/sample-00.tsv

```text
1:1543 2:297618 3:157828 4:119248 5:70184 6:43192 7:26244 8:16469 9:10016 10:6354 11:4045 12:2820 13:2016 14:1505 15:1199 16:943 17:813 18:732 19:726 20:667 21:622 22:613 23:569 24:571 25:533 26:525 27:533 28:543 29:465 30:481 31:467 32:482 33:497 34:397 35:441 36:420 37:409 38:385 39:375 40:357 41:330 42:333 43:325 44:342 45:288 46:296 47:294 48:291 49:304 50:284 51:229 52:258 53:232 54:222 55:216 56:208 57:200 58:204 59:200 60:192 61:204 62:202 63:155 64:140 65:171 66:158 67:156 68:156 69:154 70:153 71:151 72:145 73:101 74:145 75:125 76:114 77:100 78:103 79:127 80:94 81:90 82:87 83:104 84:91 85:89 86:90 87:83 88:83 89:86 90:87 91:79 92:76 93:69 94:77 95:69 96:63 97:68 98:76 99:61 100:61 101:57 102:56 103:43 104:66 105:46 106:47 107:44 108:51 109:48 110:39 111:47 112:48 113:44 114:42 115:33 116:37 117:28 118:24 119:32 120:16 121:29 122:20 123:33 124:36 125:25 126:30 127:22 128:27 129:36 130:30 131:23 132:19 133:22 134:26 135:22 136:25 137:22 138:21 139:17 140:20 141:25 142:12 143:17 144:18 145:9 146:11 147:14 148:12 149:11 150:15 151:14 152:12 153:18 154:16 155:12 156:9 157:12 158:14 159:12 160:16 161:11 162:14 163:13 164:21 165:17 166:9 167:16 168:11 169:9 170:10 171:7 172:6 173:11 174:9 175:11 176:11 177:4 178:6 179:5 180:9 181:6 182:8 183:11 184:6 185:3 186:5 187:8 188:5 189:9 190:5 191:11 192:7 193:8 194:5 195:8 196:6 197:6 198:8 199:5 200:4 201:4 202:6 203:6 204:2 205:7 206:6 207:8 208:2 209:4 210:5 211:3 212:4 213:2 214:2 215:8 216:6 217:4 218:5 219:7 220:1 221:5 222:4 223:4 224:5 225:2 226:5 227:5 228:4 229:6 230:5 231:1 232:5 233:1 234:4 235:2 236:4 237:2 238:6 240:3 241:4 242:3 243:4 244:3 245:6 246:4 247:4 248:3 250:1 251:8 252:4 253:1 254:3 255:2 256:3 257:5 258:1 259:3 260:3 261:3 262:1 264:1 265:3 266:2 268:2 269:2 270:2 271:2 272:2 273:2 274:2 275:2 276:4 277:3 278:1 279:4 280:2 281:1 282:2 283:1 284:4 285:4 286:3 287:6 288:2 289:1 290:3 291:4 292:2 295:1 297:3 298:2 300:2 301:2 302:2 303:2 304:1 305:1 306:1 307:1 309:1 310:2 311:2 312:2 314:1 315:1 316:1 318:1 320:1 321:3 322:1 323:2 324:2 329:3 331:1 332:1 334:1 338:1 339:1 340:1 341:1 343:1 344:2 345:1 347:2 349:1 350:1 351:1 354:2 356:1 357:1 358:1 359:1 360:3 361:2 364:1 368:1 375:2 376:1 377:1 383:1 386:1 388:1 392:2 396:1 397:1 398:1 400:1 401:1 405:1 406:1 409:1 410:2 411:1 413:2 414:1 420:2 421:1 422:1 423:2 425:1 431:1 432:1 434:1 437:1 439:1 448:1 449:1 454:1 455:1 456:1 458:1 461:1 462:1 474:1 476:1 477:1 478:1 479:1 487:1 488:1 489:1 493:1 496:1 503:1 509:1 514:1 515:1 520:1 525:1 527:1 540:1 541:1 552:1 558:1 563:1 565:1 568:2 574:1 576:1 589:1 608:1 617:1 625:1 636:1 641:1 649:1 668:1 679:1 680:1 683:1 697:1 704:2 717:1 718:1 719:1 727:1 729:1 734:1 735:1 737:1 754:1 758:1 759:1 777:2 786:1 788:1 791:1 793:1 794:1 798:2 800:1 813:1 819:1 822:1 824:1 826:3 827:2 828:2 832:1 833:1 834:1 840:1 842:1 845:2 855:1 858:1 859:1 862:1 865:2 876:1 881:1 893:1 900:1 902:1 903:1
```

**gen7/results/overnight-gen22-25/gen25/sample-01.rows**　间隔数 786326。

TSV gen7/results/overnight-gen22-25/gen25/sample-01.tsv

```text
1:1601 2:297447 3:157746 4:119577 5:70001 6:43577 7:25847 8:16284 9:10066 10:6634 11:4241 12:2843 13:1956 14:1470 15:1174 16:974 17:806 18:685 19:699 20:660 21:604 22:633 23:583 24:592 25:521 26:546 27:551 28:526 29:521 30:506 31:462 32:476 33:406 34:439 35:430 36:422 37:426 38:366 39:362 40:369 41:348 42:305 43:343 44:336 45:346 46:329 47:292 48:273 49:261 50:284 51:264 52:268 53:233 54:196 55:228 56:212 57:221 58:205 59:223 60:193 61:192 62:215 63:206 64:175 65:185 66:162 67:144 68:114 69:151 70:124 71:136 72:129 73:121 74:116 75:110 76:120 77:119 78:96 79:112 80:107 81:102 82:104 83:104 84:95 85:79 86:85 87:78 88:85 89:78 90:71 91:83 92:83 93:54 94:68 95:57 96:78 97:81 98:57 99:49 100:67 101:67 102:43 103:54 104:53 105:47 106:51 107:50 108:53 109:55 110:31 111:43 112:43 113:31 114:31 115:36 116:32 117:36 118:43 119:27 120:31 121:39 122:37 123:29 124:26 125:25 126:28 127:26 128:21 129:25 130:20 131:24 132:30 133:25 134:24 135:24 136:30 137:38 138:26 139:19 140:29 141:17 142:19 143:18 144:15 145:13 146:16 147:26 148:19 149:23 150:10 151:11 152:11 153:9 154:6 155:17 156:13 157:14 158:13 159:15 160:11 161:5 162:15 163:18 164:10 165:9 166:21 167:12 168:12 169:11 170:8 171:8 172:14 173:5 174:10 175:10 176:6 177:9 178:11 179:15 180:11 181:8 182:7 183:8 184:8 185:11 186:10 187:6 188:16 189:9 190:5 191:4 192:7 193:6 194:8 195:4 196:6 197:3 198:4 199:4 200:6 201:9 202:7 203:5 204:5 205:5 206:5 207:7 208:2 209:4 210:4 211:7 212:6 213:3 214:1 215:3 216:4 217:5 218:2 219:5 220:5 221:4 222:2 223:3 224:6 225:3 226:6 227:4 228:3 229:4 230:1 231:1 232:5 233:3 234:2 235:2 236:1 237:2 238:6 239:2 240:2 242:1 243:1 244:5 245:1 246:5 247:4 250:5 251:3 252:2 253:1 254:6 255:4 256:1 257:2 258:3 260:3 261:1 262:5 263:2 264:3 266:4 267:3 268:3 269:3 271:3 273:3 274:4 275:1 277:4 278:1 279:3 280:3 282:1 283:3 284:1 285:1 286:3 288:1 289:2 290:1 292:2 293:1 294:2 295:1 296:4 297:1 298:2 300:1 302:2 304:1 305:3 306:1 307:1 308:1 310:1 311:2 312:1 314:2 315:3 317:1 318:2 319:1 321:2 323:1 324:3 325:1 326:2 327:3 328:1 330:2 332:1 333:1 335:1 336:1 337:3 338:2 339:4 340:1 342:4 343:1 344:1 346:3 348:1 351:2 352:1 354:1 355:1 356:1 357:2 359:1 361:1 363:1 364:1 365:3 366:2 372:1 375:1 376:1 377:1 379:1 382:1 385:2 390:1 392:4 401:1 405:1 407:1 408:2 412:3 415:1 417:1 418:1 419:2 421:1 425:1 427:1 431:1 433:1 434:1 436:1 441:1 445:1 454:2 458:2 463:1 464:1 468:1 475:1 483:2 489:1 492:1 493:1 496:1 497:1 499:1 504:1 508:1 527:1 538:1 544:1 547:1 551:1 553:1 560:1 568:1 572:1 582:1 589:1 594:1 601:1 602:1 609:1 622:2 623:1 626:1 632:1 638:1 639:1 643:1 648:1 650:1 654:1 657:1 658:2 662:1 664:1 673:1 683:1 690:1 692:1 693:1 709:1 733:1 749:1 754:1 759:1 765:1 767:1 768:1 769:1 771:1 775:1 779:1 783:1 795:2 798:1 803:1 807:1 808:1 811:2 812:1 816:1 826:1 830:1 838:1 840:1 851:1 853:1 856:1 860:2 868:1 873:1 875:1 882:1 883:1 894:1 898:1 903:2 917:1 921:1 926:1
```

**gen7/results/overnight-gen22-25/gen25/sample-02.rows**　间隔数 791482。

TSV gen7/results/overnight-gen22-25/gen25/sample-02.tsv

```text
1:1766 2:302098 3:158575 4:119032 5:70266 6:43471 7:26060 8:16178 9:10070 10:6423 11:4146 12:2900 13:1976 14:1499 15:1155 16:1006 17:872 18:741 19:676 20:708 21:653 22:560 23:589 24:567 25:574 26:589 27:520 28:541 29:490 30:469 31:482 32:458 33:438 34:427 35:426 36:409 37:393 38:430 39:385 40:361 41:358 42:341 43:302 44:315 45:316 46:305 47:272 48:248 49:250 50:256 51:283 52:247 53:260 54:229 55:253 56:205 57:245 58:187 59:197 60:209 61:171 62:180 63:183 64:168 65:180 66:169 67:139 68:154 69:128 70:139 71:142 72:133 73:122 74:114 75:108 76:122 77:117 78:109 79:110 80:89 81:104 82:101 83:93 84:88 85:74 86:84 87:84 88:82 89:72 90:75 91:88 92:69 93:73 94:68 95:72 96:56 97:60 98:63 99:46 100:53 101:57 102:57 103:42 104:47 105:68 106:56 107:42 108:48 109:51 110:48 111:49 112:34 113:31 114:29 115:44 116:37 117:34 118:27 119:30 120:42 121:30 122:33 123:29 124:32 125:29 126:31 127:26 128:14 129:26 130:24 131:22 132:24 133:31 134:21 135:19 136:34 137:20 138:22 139:29 140:18 141:20 142:17 143:13 144:21 145:11 146:14 147:16 148:20 149:17 150:22 151:17 152:19 153:13 154:18 155:20 156:10 157:14 158:15 159:10 160:14 161:11 162:9 163:10 164:11 165:6 166:10 167:14 168:12 169:13 170:10 171:10 172:6 173:7 174:9 175:10 176:9 177:12 178:10 179:5 180:5 181:13 182:8 183:5 184:4 185:6 186:8 187:10 188:8 189:12 190:8 191:7 192:6 193:9 194:9 195:8 196:12 197:5 198:9 199:1 200:6 201:5 202:1 203:6 204:8 205:6 206:2 207:2 208:8 209:7 210:5 211:6 212:4 213:3 214:8 215:5 216:8 217:1 218:6 219:4 220:5 222:3 223:6 224:4 225:9 226:1 227:2 228:4 229:3 230:6 231:2 232:1 233:1 234:2 235:1 236:2 237:1 238:5 239:1 240:5 241:2 242:4 243:2 244:2 245:3 246:2 247:3 248:2 249:5 250:5 251:3 252:1 254:2 255:3 256:4 257:4 258:4 259:4 261:4 263:2 267:1 268:2 269:3 270:5 271:3 272:4 273:3 276:3 278:1 279:1 280:2 281:1 283:2 284:1 285:1 286:1 287:2 289:2 290:5 293:3 295:3 297:1 299:1 300:1 301:3 303:1 304:3 306:3 307:1 308:1 310:2 311:1 313:1 314:1 315:1 316:1 317:2 318:2 319:1 320:1 322:2 326:3 327:1 328:1 329:1 330:1 331:1 332:2 337:1 338:1 339:1 340:2 344:1 347:2 348:2 349:3 351:1 352:2 353:1 355:2 356:1 358:1 364:1 365:1 366:1 367:1 372:1 377:2 380:1 381:1 383:1 384:1 387:1 388:2 390:1 391:2 393:1 395:1 404:1 408:1 412:2 417:1 419:1 422:2 427:2 428:2 429:1 431:1 432:3 433:1 435:1 436:1 438:1 439:1 441:1 443:1 450:1 453:1 465:2 470:1 475:1 476:1 477:1 478:1 481:1 489:1 491:1 494:1 497:1 499:1 501:1 505:1 506:1 508:1 510:1 523:1 524:1 528:1 529:1 530:1 547:1 550:1 567:1 572:1 578:1 587:1 600:1 613:1 626:1 632:1 636:1 645:1 646:1 652:1 658:1 662:1 676:1 687:1 688:2 693:1 696:1 701:1 704:1 721:1 727:1 729:2 741:1 743:4 744:1 745:1 746:1 748:1 749:1 752:1 754:1 755:2 758:2 760:1 766:1 768:1 770:1 775:1 779:1 781:1 782:1 787:1 790:1 793:1 799:1 801:1 809:1 810:1 817:1 818:1 822:1 828:1 832:1 833:1 835:1 836:1 838:1 839:1 843:2 846:1 847:2 851:1 852:1 854:1 857:2 858:2 859:1 866:1 877:1 880:1 886:1 887:1 888:1 890:1 896:1 897:1 899:1 907:1 910:1
```

**gen7/results/overnight-gen22-25/gen25/sample-03.rows**　间隔数 792745。

TSV gen7/results/overnight-gen22-25/gen25/sample-03.tsv

```text
1:1813 2:302875 3:159565 4:118717 5:70477 6:43076 7:25783 8:16247 9:10040 10:6657 11:4041 12:2845 13:1989 14:1477 15:1177 16:1030 17:821 18:740 19:679 20:677 21:653 22:634 23:577 24:575 25:504 26:530 27:508 28:510 29:520 30:491 31:469 32:418 33:457 34:433 35:417 36:401 37:442 38:425 39:404 40:385 41:342 42:325 43:349 44:314 45:303 46:304 47:308 48:324 49:270 50:262 51:293 52:252 53:244 54:225 55:216 56:208 57:204 58:219 59:209 60:208 61:190 62:155 63:179 64:177 65:159 66:147 67:140 68:146 69:123 70:141 71:122 72:151 73:110 74:113 75:122 76:121 77:110 78:109 79:113 80:117 81:87 82:95 83:99 84:87 85:90 86:98 87:66 88:80 89:78 90:91 91:84 92:77 93:87 94:72 95:67 96:53 97:59 98:46 99:65 100:53 101:66 102:50 103:50 104:59 105:46 106:66 107:41 108:38 109:51 110:36 111:40 112:48 113:46 114:42 115:42 116:38 117:45 118:32 119:46 120:42 121:33 122:34 123:34 124:35 125:26 126:27 127:27 128:20 129:30 130:31 131:34 132:15 133:24 134:18 135:20 136:11 137:25 138:19 139:26 140:23 141:16 142:17 143:13 144:12 145:26 146:21 147:14 148:22 149:19 150:9 151:16 152:17 153:20 154:11 155:9 156:14 157:21 158:21 159:9 160:15 161:7 162:11 163:9 164:14 165:12 166:12 167:14 168:9 169:5 170:14 171:8 172:11 173:4 174:7 175:17 176:5 177:8 178:9 179:11 180:14 181:12 182:8 183:7 184:7 185:4 186:12 187:10 188:10 189:8 190:8 191:5 192:7 193:10 194:3 195:7 196:7 197:2 198:2 199:4 200:8 201:4 202:8 203:9 204:5 205:4 206:6 207:6 208:5 209:2 210:3 211:2 212:2 213:2 214:7 215:6 216:3 217:2 218:9 219:1 220:1 221:3 222:4 223:4 224:3 225:3 226:5 227:5 228:5 229:2 230:7 231:6 232:4 233:3 234:1 235:4 236:6 237:6 238:3 239:3 240:2 241:2 242:6 243:2 244:3 245:5 246:7 247:3 248:4 250:3 251:3 252:3 253:3 254:5 255:3 256:6 257:4 258:4 259:1 260:3 261:3 262:1 263:2 264:1 265:2 266:5 267:2 268:1 269:2 271:1 272:2 273:3 275:2 276:1 277:2 278:2 279:1 280:1 281:1 282:1 283:1 284:2 285:4 286:1 287:1 289:1 290:1 291:1 292:2 293:1 294:1 295:1 296:1 297:1 298:2 300:1 301:1 303:1 305:1 307:1 308:3 309:1 310:3 312:2 313:2 316:1 317:1 318:2 320:3 321:1 323:1 324:1 327:1 328:1 330:2 331:1 333:1 334:1 335:3 338:1 342:1 343:3 344:1 347:2 349:1 351:1 352:2 353:1 354:2 355:1 357:1 360:1 363:1 365:2 366:2 368:2 373:2 374:1 375:1 384:1 385:2 387:2 388:2 394:1 397:1 404:2 408:2 410:1 411:1 415:1 420:1 422:1 424:1 426:1 427:1 428:1 430:1 432:1 433:1 438:1 439:1 444:3 446:1 449:1 451:1 452:1 453:1 459:1 460:1 465:1 468:1 470:1 472:2 475:2 488:1 496:1 497:1 498:1 504:1 507:1 508:1 514:1 516:1 524:1 530:1 532:1 535:1 536:1 541:1 547:1 548:1 552:1 562:1 566:1 571:1 573:1 575:1 579:1 585:1 593:1 595:2 597:1 603:1 626:1 631:1 634:1 640:1 641:1 644:1 646:1 647:2 652:1 656:1 658:1 660:2 664:1 675:1 691:1 709:1 717:1 721:1 726:1 736:1 753:1 755:1 758:2 765:1 776:1 781:1 794:1 797:1 798:1 804:2 806:1 807:1 814:2 816:1 818:3 819:2 822:1 823:1 825:2 833:1 835:1 839:1 841:1 842:1 843:1 844:1 847:1 851:1 852:1 857:2 860:1 862:1 864:1 865:1 870:1 871:1 872:1 876:1 880:1 884:1 886:1 888:2 901:1 903:1 924:1
```

**gen7/results/overnight-gen22-25/gen25/split-train.rows**　间隔数 2998217。

TSV gen7/results/overnight-gen22-25/gen25/sample-00.tsv，gen7/results/overnight-gen22-25/gen25/sample-01.tsv，gen7/results/overnight-gen22-25/gen25/sample-02.tsv，gen7/results/overnight-gen22-25/gen25/sample-03.tsv

```text
1:6490 2:1139961 3:601866 4:452754 5:266757 6:164602 7:98738 8:61895 9:38104 10:24787 11:15592 12:10829 13:7546 14:5661 15:4480 16:3743 17:3164 18:2744 19:2647 20:2578 21:2405 22:2295 23:2184 24:2177 25:2007 26:2074 27:2008 28:2001 29:1890 30:1860 31:1804 32:1740 33:1704 34:1621 35:1633 36:1562 37:1587 38:1535 39:1457 40:1403 41:1322 42:1220 43:1243 44:1244 45:1172 46:1177 47:1109 48:1087 49:1027 50:1030 51:1009 52:975 53:912 54:828 55:869 56:802 57:825 58:769 59:787 60:765 61:714 62:711 63:676 64:633 65:664 66:603 67:550 68:538 69:529 70:532 71:514 72:527 73:434 74:465 75:444 76:453 77:424 78:393 79:423 80:385 81:367 82:365 83:384 84:342 85:318 86:336 87:298 88:312 89:301 90:308 91:319 92:288 93:270 94:267 95:247 96:240 97:261 98:230 99:211 100:220 101:232 102:194 103:182 104:212 105:196 106:207 107:165 108:182 109:198 110:146 111:172 112:165 113:144 114:138 115:146 116:137 117:134 118:120 119:123 120:126 121:125 122:114 123:118 124:121 125:101 126:110 127:98 128:77 129:110 130:102 131:99 132:85 133:92 134:85 135:83 136:91 137:99 138:82 139:85 140:89 141:72 142:61 143:58 144:63 145:57 146:62 147:66 148:69 149:69 150:52 151:56 152:53 153:60 154:51 155:57 156:45 157:59 158:58 159:44 160:52 161:32 162:47 163:48 164:54 165:43 166:50 167:54 168:42 169:37 170:39 171:31 172:34 173:25 174:33 175:47 176:31 177:32 178:34 179:35 180:39 181:38 182:30 183:31 184:23 185:23 186:32 187:32 188:37 189:36 190:24 191:26 192:25 193:31 194:25 195:26 196:31 197:15 198:23 199:12 200:24 201:21 202:22 203:25 204:19 205:19 206:16 207:22 208:14 209:14 210:15 211:16 212:14 213:10 214:16 215:19 216:18 217:12 218:21 219:16 220:11 221:12 222:11 223:16 224:18 225:15 226:17 227:15 228:16 229:15 230:17 231:10 232:15 233:7 234:9 235:8 236:13 237:10 238:19 239:6 240:11 241:7 242:13 243:9 244:13 245:15 246:16 247:14 248:9 249:4 250:12 251:15 252:10 253:5 254:15 255:12 256:13 257:14 258:10 259:8 260:8 261:11 262:6 263:6 264:5 265:4 266:10 267:4 268:8 269:10 270:6 271:8 272:7 273:10 274:5 275:5 276:6 277:9 278:5 279:7 280:7 281:3 282:4 283:6 284:8 285:8 286:8 287:8 288:3 289:6 290:9 291:5 292:6 293:5 294:3 295:6 296:5 297:6 298:6 299:1 300:5 301:6 302:4 303:4 304:5 305:4 306:5 307:4 308:5 309:2 310:8 311:5 312:5 313:3 314:4 315:5 316:3 317:3 318:7 319:2 320:5 321:5 322:3 323:4 324:5 325:1 326:5 327:5 328:3 329:3 330:4 331:3 332:4 333:2 334:2 335:3 336:1 337:4 338:5 339:6 340:4 341:1 342:5 343:5 344:5 345:1 346:3 347:6 348:2 349:5 350:1 351:4 352:5 353:2 354:5 355:4 356:3 357:4 358:2 359:2 360:4 361:3 363:2 364:3 365:6 366:5 367:1 368:3 372:2 373:1 374:1 375:4 376:2 377:4 379:1 380:1 381:1 382:1 383:2 384:2 385:4 386:1 387:3 388:5 390:2 391:2 392:6 393:1 394:1 395:1 396:1 397:2 398:1 400:1 401:2 404:3 405:2 406:1 407:1 408:5 409:1 410:3 411:2 412:5 413:2 414:1 415:2 417:2 418:1 419:3 420:3 421:2 422:4 423:2 424:1 425:2 426:1 427:4 428:3 429:1 430:1 431:3 432:5 433:3 434:2 435:1 436:2 437:1 438:2 439:2 441:2 443:1 444:3 445:1 446:1 448:1 449:2 450:1 451:1 452:1 453:1 454:3 455:1 456:1 458:3 459:1 460:1 461:1 462:1 463:1 464:1 465:3 468:2 470:2 472:2 474:1 475:4 476:2 477:2 478:2 479:1 481:1 483:2 487:1 488:2 489:3 491:1 493:2 494:1 496:3 497:2 498:1 499:2 501:1 503:1 504:2 505:1 506:1 507:1 508:3 509:1 510:1 514:2 516:1 520:1 523:1 524:2 525:1 527:2 528:1 529:1 530:2 532:1 535:1 536:1 538:1 540:1 541:2 544:1 547:3 548:1 550:1 551:1 552:2 553:1 558:1 560:1 562:1 563:1 565:1 566:1 567:1 568:2 571:1 572:2 573:1 574:1 575:1 576:1 578:1 579:1 582:1 585:1 587:1 589:2 593:1 594:1 595:2 597:1 600:1 601:1 602:1 603:1 608:1 609:1 613:1 617:1 622:2 623:1 626:3 631:1 632:2 634:1 636:2 638:1 639:1 640:1 641:2 643:1 644:1 645:1 646:2 647:2 648:1 649:1 650:1 652:2 654:1 656:1 657:1 658:4 660:2 662:1 664:2 668:1 673:1 675:1 676:1 679:1 680:1 683:2 687:1 688:2 690:1 691:1 692:1 693:2 696:1 697:1 701:1 704:3 709:2 717:2 718:1 719:1 721:2 726:1 727:1 729:3 733:1 734:1 735:1 736:1 737:1 741:1 743:4 744:1 745:1 746:1 748:1 749:2 752:1 753:1 754:2 755:2 758:5 759:1 760:1 765:2 766:1 767:1 768:2 770:1 771:1 775:2 776:1 777:2 779:2 781:2 782:1 783:1 786:1 787:1 788:1 790:1 791:1 793:2 794:2 795:2 798:4 799:1 800:1 801:1 803:1 804:2 806:1 807:2 808:1 809:1 810:1 811:2 812:1 813:1 814:2 816:2 817:1 818:4 819:2 822:3 823:1 824:1 825:2 826:4 827:2 828:3 832:2 833:3 834:1 835:2 836:1 838:2 839:2 840:2 841:1 842:2 843:3 844:1 845:2 846:1 847:3 851:3 852:2 853:1 854:1 856:1 857:4 858:3 859:2 860:3 862:2 864:1 865:3 866:1 868:1 870:1 871:1 872:1 873:1 875:1 876:2 877:1 880:2 881:1 882:1 883:1 884:1 886:2 887:1 888:3 890:1 893:1 894:1 896:1 897:1 898:1 899:1 901:1 902:1 903:2 907:1 910:1 917:1 921:1 924:1 926:1
```

**gen7/results/overnight-gen22-25/gen25/split-val.rows**　间隔数 158358。

TSV gen7/results/overnight-gen22-25/gen25/sample-00.tsv，gen7/results/overnight-gen22-25/gen25/sample-01.tsv，gen7/results/overnight-gen22-25/gen25/sample-02.tsv，gen7/results/overnight-gen22-25/gen25/sample-03.tsv

```text
1:233 2:60077 3:31848 4:23820 5:14171 6:8714 7:5196 8:3283 9:2088 10:1281 11:881 12:579 13:391 14:290 15:225 16:210 17:148 18:154 19:133 20:134 21:127 22:145 23:134 24:128 25:125 26:116 27:104 28:119 29:106 30:87 31:76 32:94 33:94 34:75 35:81 36:90 37:83 38:71 39:69 40:69 41:56 42:84 43:76 44:63 45:81 46:57 47:57 48:49 49:58 50:56 51:60 52:50 53:57 54:44 55:44 56:31 57:45 58:46 59:42 60:37 61:43 62:41 63:47 64:27 65:31 66:33 67:29 68:32 69:27 70:25 71:37 72:31 73:20 74:23 75:21 76:24 77:22 78:24 79:39 80:22 81:16 82:22 83:16 84:19 85:14 86:21 87:13 88:18 89:13 90:16 91:15 92:17 93:13 94:18 95:18 96:10 97:7 98:12 99:10 100:14 101:15 102:12 103:7 104:13 105:11 106:13 107:12 108:8 109:7 110:8 111:7 112:8 113:8 114:6 115:9 116:7 117:9 118:6 119:12 120:5 121:6 122:10 123:7 124:8 125:4 126:6 127:3 128:5 129:7 130:3 131:4 132:3 133:10 134:4 135:2 136:9 137:6 138:6 139:6 140:1 141:6 142:4 143:3 144:3 145:2 147:4 148:4 149:1 150:4 151:2 152:6 155:1 156:1 157:2 158:5 159:2 160:4 161:2 162:2 163:2 164:2 165:1 166:2 167:2 168:2 169:1 170:3 171:2 172:3 173:2 174:2 175:1 177:1 178:2 179:1 181:1 182:1 184:2 185:1 186:3 187:2 188:2 189:2 190:2 191:1 192:2 193:2 195:1 197:1 199:2 201:1 203:1 204:1 205:3 206:3 207:1 208:3 209:3 210:2 211:2 212:2 214:2 215:3 216:3 218:1 219:1 220:1 222:2 223:1 225:2 227:1 230:2 233:1 235:1 237:1 238:1 240:1 241:1 242:1 246:2 249:1 250:2 251:2 254:1 256:1 257:1 258:2 260:1 262:1 265:1 266:1 267:2 270:1 271:1 272:1 273:1 274:1 276:2 279:2 280:1 283:1 285:2 287:1 290:1 305:1 317:1 321:1 324:1 329:1 330:1 335:1 348:1 351:1 373:1 439:1 453:1 492:1 497:1 515:1 568:1 625:1 662:1 727:1 754:1 755:1 759:1 769:1 797:1 819:1 830:1 855:1 900:1 903:2
```

**gen7/results/overnight-gen22-25/gen25/train.rows**　间隔数 3156575。

TSV gen7/results/overnight-gen22-25/gen25/sample-00.tsv，gen7/results/overnight-gen22-25/gen25/sample-01.tsv，gen7/results/overnight-gen22-25/gen25/sample-02.tsv，gen7/results/overnight-gen22-25/gen25/sample-03.tsv

```text
1:6723 2:1200038 3:633714 4:476574 5:280928 6:173316 7:103934 8:65178 9:40192 10:26068 11:16473 12:11408 13:7937 14:5951 15:4705 16:3953 17:3312 18:2898 19:2780 20:2712 21:2532 22:2440 23:2318 24:2305 25:2132 26:2190 27:2112 28:2120 29:1996 30:1947 31:1880 32:1834 33:1798 34:1696 35:1714 36:1652 37:1670 38:1606 39:1526 40:1472 41:1378 42:1304 43:1319 44:1307 45:1253 46:1234 47:1166 48:1136 49:1085 50:1086 51:1069 52:1025 53:969 54:872 55:913 56:833 57:870 58:815 59:829 60:802 61:757 62:752 63:723 64:660 65:695 66:636 67:579 68:570 69:556 70:557 71:551 72:558 73:454 74:488 75:465 76:477 77:446 78:417 79:462 80:407 81:383 82:387 83:400 84:361 85:332 86:357 87:311 88:330 89:314 90:324 91:334 92:305 93:283 94:285 95:265 96:250 97:268 98:242 99:221 100:234 101:247 102:206 103:189 104:225 105:207 106:220 107:177 108:190 109:205 110:154 111:179 112:173 113:152 114:144 115:155 116:144 117:143 118:126 119:135 120:131 121:131 122:124 123:125 124:129 125:105 126:116 127:101 128:82 129:117 130:105 131:103 132:88 133:102 134:89 135:85 136:100 137:105 138:88 139:91 140:90 141:78 142:65 143:61 144:66 145:59 146:62 147:70 148:73 149:70 150:56 151:58 152:59 153:60 154:51 155:58 156:46 157:61 158:63 159:46 160:56 161:34 162:49 163:50 164:56 165:44 166:52 167:56 168:44 169:38 170:42 171:33 172:37 173:27 174:35 175:48 176:31 177:33 178:36 179:36 180:39 181:39 182:31 183:31 184:25 185:24 186:35 187:34 188:39 189:38 190:26 191:27 192:27 193:33 194:25 195:27 196:31 197:16 198:23 199:14 200:24 201:22 202:22 203:26 204:20 205:22 206:19 207:23 208:17 209:17 210:17 211:18 212:16 213:10 214:18 215:22 216:21 217:12 218:22 219:17 220:12 221:12 222:13 223:17 224:18 225:17 226:17 227:16 228:16 229:15 230:19 231:10 232:15 233:8 234:9 235:9 236:13 237:11 238:20 239:6 240:12 241:8 242:14 243:9 244:13 245:15 246:18 247:14 248:9 249:5 250:14 251:17 252:10 253:5 254:16 255:12 256:14 257:15 258:12 259:8 260:9 261:11 262:7 263:6 264:5 265:5 266:11 267:6 268:8 269:10 270:7 271:9 272:8 273:11 274:6 275:5 276:8 277:9 278:5 279:9 280:8 281:3 282:4 283:7 284:8 285:10 286:8 287:9 288:3 289:6 290:10 291:5 292:6 293:5 294:3 295:6 296:5 297:6 298:6 299:1 300:5 301:6 302:4 303:4 304:5 305:5 306:5 307:4 308:5 309:2 310:8 311:5 312:5 313:3 314:4 315:5 316:3 317:4 318:7 319:2 320:5 321:6 322:3 323:4 324:6 325:1 326:5 327:5 328:3 329:4 330:5 331:3 332:4 333:2 334:2 335:4 336:1 337:4 338:5 339:6 340:4 341:1 342:5 343:5 344:5 345:1 346:3 347:6 348:3 349:5 350:1 351:5 352:5 353:2 354:5 355:4 356:3 357:4 358:2 359:2 360:4 361:3 363:2 364:3 365:6 366:5 367:1 368:3 372:2 373:2 374:1 375:4 376:2 377:4 379:1 380:1 381:1 382:1 383:2 384:2 385:4 386:1 387:3 388:5 390:2 391:2 392:6 393:1 394:1 395:1 396:1 397:2 398:1 400:1 401:2 404:3 405:2 406:1 407:1 408:5 409:1 410:3 411:2 412:5 413:2 414:1 415:2 417:2 418:1 419:3 420:3 421:2 422:4 423:2 424:1 425:2 426:1 427:4 428:3 429:1 430:1 431:3 432:5 433:3 434:2 435:1 436:2 437:1 438:2 439:3 441:2 443:1 444:3 445:1 446:1 448:1 449:2 450:1 451:1 452:1 453:2 454:3 455:1 456:1 458:3 459:1 460:1 461:1 462:1 463:1 464:1 465:3 468:2 470:2 472:2 474:1 475:4 476:2 477:2 478:2 479:1 481:1 483:2 487:1 488:2 489:3 491:1 492:1 493:2 494:1 496:3 497:3 498:1 499:2 501:1 503:1 504:2 505:1 506:1 507:1 508:3 509:1 510:1 514:2 515:1 516:1 520:1 523:1 524:2 525:1 527:2 528:1 529:1 530:2 532:1 535:1 536:1 538:1 540:1 541:2 544:1 547:3 548:1 550:1 551:1 552:2 553:1 558:1 560:1 562:1 563:1 565:1 566:1 567:1 568:3 571:1 572:2 573:1 574:1 575:1 576:1 578:1 579:1 582:1 585:1 587:1 589:2 593:1 594:1 595:2 597:1 600:1 601:1 602:1 603:1 608:1 609:1 613:1 617:1 622:2 623:1 625:1 626:3 631:1 632:2 634:1 636:2 638:1 639:1 640:1 641:2 643:1 644:1 645:1 646:2 647:2 648:1 649:1 650:1 652:2 654:1 656:1 657:1 658:4 660:2 662:2 664:2 668:1 673:1 675:1 676:1 679:1 680:1 683:2 687:1 688:2 690:1 691:1 692:1 693:2 696:1 697:1 701:1 704:3 709:2 717:2 718:1 719:1 721:2 726:1 727:2 729:3 733:1 734:1 735:1 736:1 737:1 741:1 743:4 744:1 745:1 746:1 748:1 749:2 752:1 753:1 754:3 755:3 758:5 759:2 760:1 765:2 766:1 767:1 768:2 769:1 770:1 771:1 775:2 776:1 777:2 779:2 781:2 782:1 783:1 786:1 787:1 788:1 790:1 791:1 793:2 794:2 795:2 797:1 798:4 799:1 800:1 801:1 803:1 804:2 806:1 807:2 808:1 809:1 810:1 811:2 812:1 813:1 814:2 816:2 817:1 818:4 819:3 822:3 823:1 824:1 825:2 826:4 827:2 828:3 830:1 832:2 833:3 834:1 835:2 836:1 838:2 839:2 840:2 841:1 842:2 843:3 844:1 845:2 846:1 847:3 851:3 852:2 853:1 854:1 855:1 856:1 857:4 858:3 859:2 860:3 862:2 864:1 865:3 866:1 868:1 870:1 871:1 872:1 873:1 875:1 876:2 877:1 880:2 881:1 882:1 883:1 884:1 886:2 887:1 888:3 890:1 893:1 894:1 896:1 897:1 898:1 899:1 900:1 901:1 902:1 903:4 907:1 910:1 917:1 921:1 924:1 926:1
```

逐盘调取任一 game_id 的间隔，p 为上表文件路径，gid 为 TSV 第一列。

```python
a = np.memmap(p, dtype='u1', mode='r').reshape(-1, 48)
mask = a[:, 44:48].view('<u4').ravel() == gid
ply = np.sort(a[mask, 42:44].copy().view('<u2').ravel().astype('int32'))
print(np.unique(np.diff(ply), return_counts=True))
```

两池文件行数相加 6687805；≤11 子 10407；12–16 子 287398；≤16 子 297805。此处仅统计既有文件。

### 每一盘的间隔明细

[逐盘间隔数据](FULL_STACK_AUDIT_GAME_GAPS.npz)。以原 .rows 的相对路径作为键前缀；uint32 game_id 升序、uint32 offset 和 uint16 gap。第 i 盘全部相邻间隔为 gap[offset[i]:offset[i+1]]；单条样本的对局间隔列表为空。每份文件均验证末偏移与全部频数合计相等。

```python
import numpy as np
db = np.load('FULL_STACK_AUDIT_GAME_GAPS.npz', allow_pickle=False)
prefix = 'gen7/results/overnight-gen22-25/gen25/train.rows/'
ids, offsets, gaps = (db[prefix + k] for k in ('game_id', 'offset', 'gap'))
for i, game in enumerate(ids):
    values, counts = np.unique(gaps[offsets[i]:offsets[i+1]], return_counts=True)
    print(int(game), dict(zip(values.tolist(),counts.tolist())))
```

### 开局组集合复查

使用保留下来的实际 .rows 的 game_id 联到 TSV 后取独立 group，按集合精确求交。

| 源池 | train 与 val 交集 | train∪val 与原池的对称差 |
|---|---:|---:|
| Gen 21 | 0 | 0 |
| Gen 22 | 0 | 0 |
| Gen 23 | 0 | 0 |
| Gen 24 | 0 | 0 |
| Gen 25 | 0 | 0 |

Gen 24 × Gen 25 原池开局组交集 0。未写入合池文件。

| Gen 22–25 落盘赛簿 | 预登记对数 | 书内重复 | 与当时或更早现存训练/验证/测试样本池重合组 |
|---|---:|---:|---:|
| gen7/results/overnight-gen22-25/final/anchor15-200/book.json | 64 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen22/formal50/book.json | 256 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen23/anchor15-50/book.json | 128 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen23/formal200/book.json | 64 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen23/formal50/book.json | 256 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen24/anchor15-50/book.json | 128 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen24/formal200/book.json | 64 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen24/formal50/book.json | 256 | 0 | 0 |
| gen7/results/overnight-gen22-25/gen25/formal50/book.json | 256 | 0 | 0 |

## 附录 A　现场 ps aux

快照 2026-12-05T11:05:12.717791+08:00；该命令运行时的全部输出。识别并遮去的命令行凭据字段数 1。

```text
USER               PID  %CPU %MEM      VSZ    RSS   TT  STAT STARTED      TIME COMMAND
intdgy           13519 751.9  0.5 411467072  90064   ??  R    10:56AM  67:12.89 /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-50-arena /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1.dylib /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/student.nnue s17 /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1.dylib /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/teacher.nnue s17 50ms 0 10 770000000 512 3600 1 /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/formal50/match.moves fixed
intdgy           22895  73.8  0.2 427004208  31920   ??  R     7:48PM 372:07.39 /System/Library/PrivateFrameworks/FileProvider.framework/Support/fileproviderd
intdgy           14690  32.4  0.1 410716784  20560   ??  U    11:05AM   0:00.15 (node)
intdgy             709  25.9  0.5 427007536  89760   ??  U     4:20PM 335:21.26 /System/Library/PrivateFrameworks/iCloudDriveCore.framework/Versions/A/Support/bird
intdgy           14691   9.6  0.1 411298880  18752   ??  Ss   11:05AM   0:00.05 /opt/homebrew/Cellar/python@3.14/3.14.2/Frameworks/Python.framework/Versions/3.14/Resources/Python.app/Contents/MacOS/Python /tmp/junqi-full-audit.rsB1sw/snapshot.py
_windowserver      379   9.3  0.7 414987536 123312   ??  Ss    1Apr76 227:35.65 /System/Library/PrivateFrameworks/SkyLight.framework/Resources/WindowServer -daemon
root               348   6.0  0.1 426973744  10752   ??  Ss    1Apr76   6:40.40 /usr/libexec/opendirectoryd
intdgy           29809   4.4  0.2 461309568  36832   ??  S     8:55PM  41:36.77 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --type=gpu-process --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --gpu-preferences=WAAAAAAAAAAgAQAEAAAAAAAAAAAAAGAAQAAAAAAAAAADAAAAAAAAADgAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAKAAAAAAAAAAoAAAAAAAAAAgAAAAAAAAADAAAAAEAAAAAAAAAAAAAAAgAAAAAAAAACAAAAAAAAAA= --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708988185955192 --seatbelt-client=32
root               428   3.4  0.1 426968064  10016   ??  Ss    1Apr76   0:01.30 /usr/libexec/eligibilityd
intdgy           29830   2.9  1.0 1924067808 164832   ??  S     8:55PM  29:01.16 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=7 --launch-time-ticks=15616047953 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708992871164437 --agy-mcp-app-views=1 --seatbelt-client=82
root               309   2.8  0.2 427063536  31216   ??  Ss    1Apr76  20:04.88 /usr/libexec/logd
root             14689   2.5  0.1 426968240  11088   ??  Ss   11:05AM   0:00.05 /usr/libexec/countryd
intdgy             633   2.4  0.9 419682864 156784   ??  S     4:20PM  26:42.20 /Applications/DingTalk.app/Contents/MacOS/DingTalk
intdgy            1300   2.0  5.0 1926252224 832624   ??  S     4:36PM  17:39.37 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/Codex (Aperitif Renderer).app/Contents/MacOS/Codex (Aperitif Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Codex --standard-schemes=app,codex-sandbox --service-worker-schemes=codex-sandbox --secure-schemes=app,codex-sandbox --fetch-schemes=app,codex-sandbox --cors-schemes=codex-sandbox --streaming-schemes=app,codex-sandbox --code-cache-schemes=app --owl-scoped-user-agent-additional-hosts=openai.com,chatgpt.com,chatgpt.site,chatgpt-team.site --owl-scoped-user-agent-prefix=CodexBrowser --enable-blink-features=WebMCP,FocusgroupV2 --disable-blink-features=ReplacedNormalFlowStackingInlinePaint --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=5 --launch-time-ticks=65309299 --shared-files --metrics-shmem-handle=1752395122,r,2264246100904331733,493347419619479280,1572864 --field-trial-handle=1718379636,r,3893330872911242541,17101742480080547296,262144 --enable-features=DevToolsWebMCPSupport,DocumentPolicyIncludeJSCallStacksInCrashReports,ReportStuckThrottle --disable-features=DropInputEventsWhilePaintHolding,OwlNativeCaret,WebUIOmniboxAimPopup,WebUIOmniboxPopup --variations-seed-version --pseudonymization-salt-handle=1935764596,r,8698920932304202803,7177724837898550155,4 --trace-process-track-uuid=3190708990997080739 --seatbelt-client=169 --force-fieldtrials=WebRTC-Sctp-Snap/Enabled/WebRTC-IceHandshakeDtls/Enabled/WebRTC-ForceDtls13/Enabled/
intdgy             949   1.7  0.4 461890512  74592   ??  S     4:20PM   2:38.11 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/Codex (Aperitif).app/Contents/MacOS/Codex (Aperitif) --type=gpu-process --gpu-recent-crash-count=0 --user-data-dir=/Users/yourname/Library/Application Support/Codex --start-stack-profiler --gpu-preferences=WAAAAAAAAACgAAACAAAAAAAAAAAAAGAAQAAAAAAAAAADAAAAAAAAADgAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAKAAAAAAAAAAoAAAAAAAAAAgAAAAAAAAADAAAAAEAAAAAAAAAAAAAAAgAAAAAAAAACAAAAAAAAAA= --shared-files --metrics-shmem-handle=1752395122,r,11496021472003836135,4450741866332218669,262144 --field-trial-handle=1718379636,r,3893330872911242541,17101742480080547296,262144 --enable-features=DevToolsWebMCPSupport,DocumentPolicyIncludeJSCallStacksInCrashReports,ReportStuckThrottle --disable-features=DropInputEventsWhilePaintHolding,OwlNativeCaret,WebUIOmniboxAimPopup,WebUIOmniboxPopup --variations-seed-version --pseudonymization-salt-handle=1935764596,r,8698920932304202803,7177724837898550155,4 --trace-process-track-uuid=3190708988185955192 --seatbelt-client=35
intdgy           14686   1.6  0.1 426971200  11264   ??  U    11:05AM   0:00.05 /usr/libexec/swtransparencyd
_locationd         356   1.4  0.1 426997408  24400   ??  Ss    1Apr76  14:52.16 /usr/libexec/locationd
intdgy            1327   1.1  0.9 412373792 150128   ??  R     4:36PM   2:10.96 /Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex -c features.code_mode_host=true app-server --analytics-default-enabled -c plugins.codex-app-tools@openai-bundled.mcp_servers.codex_app.enabled=true
intdgy            1631   0.8  0.6 1924100464 107520   ??  S     4:36PM  12:08.42 /Applications/Typeless.app/Contents/Frameworks/Typeless Helper (Renderer).app/Contents/MacOS/Typeless Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Typeless --secure-schemes=sentry-ipc --bypasscsp-schemes=sentry-ipc --cors-schemes=sentry-ipc --fetch-schemes=sentry-ipc --app-path=/Applications/Typeless.app/Contents/Resources/app.asar --enable-sandbox --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=4 --time-ticks-at-unix-epoch=-1796373305739927 --launch-time-ticks=108747412 --shared-files --field-trial-handle=1718379636,r,8750368928236191794,15901547286182918728,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,5498390283276984133,9951563893919463656,4 --trace-process-track-uuid=3190708990060038890 --seatbelt-client=63
intdgy             646   0.7  0.1 426972496  11184   ??  U     4:20PM   1:01.85 /usr/libexec/trustd --agent
root                 1   0.6  0.1 426858544  17024   ??  Ss    1Jan70   6:24.86 /sbin/launchd
intdgy            1545   0.5  0.5 1924549984  82864   ??  S     4:36PM   9:55.75 /Applications/Typeless.app/Contents/MacOS/Typeless
intdgy             663   0.4  0.2 412037968  39504   ??  S     4:20PM   8:50.08 /System/Applications/Utilities/Activity Monitor.app/Contents/MacOS/Activity Monitor
intdgy             634   0.4  0.1 426987024  15328   ??  S     4:20PM   1:33.88 /System/Library/PrivateFrameworks/TCC.framework/Support/tccd
intdgy             940   0.3  0.6 461842448 105056   ??  S     4:20PM 207:17.53 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif).app/Contents/MacOS/Google Chrome Helper (Aperitif) --type=gpu-process --gpu-recent-crash-count=0 --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --gpu-preferences=WAAAAAAAAACgAACBAAAAAAAAAAAAAGAAQAAAAAAAAAADAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAAAAAAAAAAoAAAAAAAAAAgAAAAAAAAADAAAAAEAAAAAAAAAAAAAAAgAAAAAAAAACAAAAAAAAAA= --shared-files --metrics-shmem-handle=1752395122,r,8701340217305288818,11921553829121115740,262144 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190708988185955192 --seatbelt-client=25
root               380   0.3  0.1 426987648  14304   ??  Ss    1Apr76   1:50.57 /System/Library/PrivateFrameworks/TCC.framework/Support/tccd system
root               311   0.3  0.1 426975408  11408   ??  Ss    1Apr76   0:12.15 /usr/libexec/UserEventAgent (System)
intdgy            2757   0.3  0.1 1859765648  21616   ??  S     4:43PM   0:01.75 /Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex-code-mode-host --listen grpc+stdio://
root               367   0.2  0.1 426970208  10336   ??  Us    1Apr76   1:45.53 /System/Library/PrivateFrameworks/GenerationalStorage.framework/Versions/A/Support/revisiond
_analyticsd        382   0.2  0.1 426977584  12256   ??  Us    1Apr76   0:07.27 /System/Library/PrivateFrameworks/CoreAnalytics.framework/Support/analyticsd
root               313   0.2  0.0 426939184   6624   ??  Ss    1Apr76   4:17.95 /System/Library/Frameworks/CoreServices.framework/Versions/A/Frameworks/FSEvents.framework/Versions/A/Support/fseventsd
root              2221   0.1  0.1 426984016  24000   ??  Ss    4:38PM   2:42.79 /usr/libexec/PerfPowerServices
intdgy             658   0.1  0.5 1924670528  86384   ??  S     4:20PM   1:27.02 /Applications/Visual Studio Code.app/Contents/MacOS/Code
intdgy            1525   0.1  1.3 421498496 214656   ??  S     4:36PM   2:50.45 /Users/yourname/.openclaw/tools/node-v24.15.0/bin/node /Users/yourname/.openclaw/tools/node-v24.15.0/lib/node_modules/openclaw/dist/index.js gateway --port 18789
intdgy             677   0.1  0.3 413373536  44080   ??  S     4:20PM  15:18.76 /Applications/Yungu Connect.app/Contents/MacOS/CampusConnect
root               579   0.1  0.3 441152784  54432   ??  Ss    4:20PM   3:34.28 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mds_stores
_driverkit         585   0.1  0.2 426919888  37184   ??  Ss    4:20PM  13:01.72 /System/Library/DriverExtensions/com.apple.DriverKit-AppleBCMWLAN.dext/com.apple.DriverKit-AppleBCMWLAN com.apple.bcmwlan 0x100000b84 com.apple.DriverKit-AppleBCMWLAN
root               372   0.1  0.0 426933280   3792   ??  Ss    1Apr76   1:07.17 /usr/sbin/notifyd
intdgy           10845   0.1  0.4 415889824  63648   ??  Ss    5:44PM  12:16.50 /System/Library/ExtensionKit/Extensions/Wi-Fi.appex/Contents/MacOS/Wi-Fi
intdgy           29820   0.1  1.2 413366656 197520   ??  S     8:55PM   3:55.67 /Applications/Antigravity 3.app/Contents/Resources/bin/language_server --standalone --override_ide_name antigravity --subclient_type hub --override_ide_version 2.38.0 --override_user_agent_name antigravity --https_server_port 0 --app_data_dir antigravity --api_server_url https://generativelanguage.googleapis.com --cloud_code_endpoint https://daily-cloudcode-pa.googleapis.com --enable_sidecars --host_bridge_url=http://127.0.0.1:49251 --read_host_bridge_token_from_stdin
intdgy           12953   0.0  0.2 426974032  25536   ??  S    10:55AM   0:01.35 /usr/libexec/siriknowledged
intdgy           12869   0.0  0.0 410198432   1696   ??  Ss   10:55AM   0:00.02 /System/Library/Frameworks/NetFS.framework/Versions/A/XPCServices/PlugInLibraryService.xpc/Contents/MacOS/PlugInLibraryService
intdgy           12865   0.0  0.0 426967424   6080   ??  S    10:55AM   0:00.11 /System/Library/CoreServices/ScopedBookmarkAgent
intdgy           12859   0.0  0.0 426966752   7904   ??  S    10:55AM   0:00.08 /System/Library/PrivateFrameworks/PhotoLibraryServices.framework/Versions/A/Support/photolibraryd
intdgy           12815   0.0  0.0 426967040   5296   ??  S    10:54AM   0:00.07 /System/Library/PrivateFrameworks/AOSKit.framework/Versions/A/XPCServices/com.apple.iCloudHelper.xpc/Contents/MacOS/com.apple.iCloudHelper
root             12784   0.0  0.0 426932944   1744   ??  Us   10:54AM   0:00.04 /usr/libexec/logd_helper
root             12781   0.0  0.0 426966160   6400   ??  Ss   10:54AM   0:00.09 /usr/libexec/powerdatad
root             12780   0.0  0.0 426966272   6832   ??  Ss   10:54AM   0:00.77 /System/Library/CoreServices/osanalyticshelper server-init
intdgy           12727   0.0  0.1 426985632  14496   ??  S    10:54AM   0:03.60 /System/Library/Frameworks/Contacts.framework/Support/contactsd
intdgy           12643   0.0  0.0 410640256   4080   ??  Ss   10:53AM   0:00.02 /System/Library/PrivateFrameworks/iCloudDriveService.framework/XPCServices/TelemetryDiskChecker.xpc/Contents/MacOS/TelemetryDiskChecker
root             12632   0.0  0.0 426929088   1264   ??  Ss   10:53AM   0:00.01 /usr/libexec/smd
intdgy           12621   0.0  0.1 426982912  14752   ??  S    10:53AM   0:00.20 /System/Library/PrivateFrameworks/AppleMediaServicesUI.framework/amsengagementd
intdgy           12620   0.0  0.1 426981920  16800   ??  S    10:53AM   0:00.21 /System/Library/PrivateFrameworks/AppleMediaServices.framework/Resources/amsaccountsd
intdgy           12617   0.0  0.1 426973488   8448   ??  S    10:53AM   0:00.05 /System/Library/PrivateFrameworks/AMPLibrary.framework/Versions/A/Support/AMPArtworkAgent --launchd
intdgy           12508   0.0  0.1 426943744   9888   ??  S    10:52AM   0:00.07 /System/Library/PrivateFrameworks/SocialLayer.framework/sociallayerd.app/Contents/MacOS/sociallayerd
intdgy           12507   0.0  0.1 427142448  11712   ??  S    10:52AM   0:00.14 /System/Cryptexes/App/System/Library/CoreServices/SafariSupport.bundle/Contents/MacOS/SafariBookmarksSyncAgent
root             12492   0.0  0.0 410772752   1808   ??  Ss   10:52AM   0:00.02 /usr/libexec/online-auth-agent
intdgy           12488   0.0  1.3 1924353648 223152   ??  S    10:52AM   0:05.42 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2529 --launch-time-ticks=65860229491 --shared-files --metrics-shmem-handle=1752395122,r,6103547522825133307,5515078011348383348,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711356090707615 --seatbelt-client=221
intdgy           12475   0.0  0.0 426942992   1264   ??  Ss   10:52AM   0:00.48 /System/Library/Frameworks/Metal.framework/Versions/A/XPCServices/MTLCompilerService.xpc/Contents/MacOS/MTLCompilerService
root             12473   0.0  0.0 426928928    752   ??  Ss   10:52AM   0:00.01 /usr/libexec/dirhelper
intdgy           12468   0.0  1.3 1924343408 217120   ??  S    10:52AM   0:05.52 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2527 --launch-time-ticks=65851890200 --shared-files --metrics-shmem-handle=1752395122,r,12026175555709080889,4738221390126702649,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711354216623917 --seatbelt-client=216
intdgy           12463   0.0  1.3 1924352624 220960   ??  S    10:52AM   0:05.26 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2525 --launch-time-ticks=65850390629 --shared-files --metrics-shmem-handle=1752395122,r,8055777528709852677,3247450868984740323,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711352342540219 --seatbelt-client=216
intdgy           12458   0.0  1.3 1924185856 218016   ??  S    10:52AM   0:05.15 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2523 --launch-time-ticks=65848575481 --shared-files --metrics-shmem-handle=1752395122,r,15245868027461111344,1979812754536403584,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711350468456521 --seatbelt-client=216
intdgy           12444   0.0  1.0 1924353808 168752   ??  S    10:52AM   0:05.88 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2521 --launch-time-ticks=65840558869 --shared-files --metrics-shmem-handle=1752395122,r,12672639975343857261,4817648414759654337,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711348594372823 --seatbelt-client=221
intdgy           12436   0.0  1.9 1926401824 316560   ??  S    10:52AM   0:12.86 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2519 --launch-time-ticks=65838378081 --shared-files --metrics-shmem-handle=1752395122,r,9261533347831837437,608590102346143277,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711346720289125 --seatbelt-client=223
intdgy           12430   0.0  2.2 1924428512 362128   ??  S    10:52AM   0:19.10 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2516 --launch-time-ticks=65835660255 --shared-files --metrics-shmem-handle=1752395122,r,13633010757768924318,18421850523158498165,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711343909163578 --seatbelt-client=216
intdgy           12399   0.0  0.0 426967696    336   ??  Ss   10:52AM   0:00.17 /System/Library/PrivateFrameworks/MessagesBlastDoorSupport.framework/Versions/A/XPCServices/MessagesBlastDoorService.xpc/Contents/MacOS/MessagesBlastDoorService
intdgy           12384   0.0  0.0 426966448   6096   ??  S    10:51AM   0:00.08 /System/Library/PrivateFrameworks/BusinessChatService.framework/businessservicesd
root             12372   0.0  0.0 426967872   6544   ??  Ss   10:51AM   0:00.07 /usr/libexec/ospredictiond
intdgy           12367   0.0  0.0 426929056   5728   ??  S    10:51AM   0:00.02 /usr/libexec/feedbackd
intdgy           12365   0.0  0.0 426962448   5584   ??  S    10:51AM   0:00.03 /System/Library/PrivateFrameworks/NewDeviceOutreach.framework/ndoagent
intdgy           12361   0.0  0.0 426933120   4800   ??  S    10:51AM   0:00.06 /usr/libexec/gamecontrolleragentd
_gamecontrollerd 12360   0.0  0.0 426933264   6432   ??  Ss   10:51AM   0:00.07 /usr/libexec/gamecontrollerd
intdgy           12358   0.0  0.1 426979984  13040   ??  S    10:51AM   0:00.23 /System/Library/Frameworks/CoreTelephony.framework/Support/CommCenter -L
intdgy            8296   0.0  0.3 1926020640  55696   ??  S    10:12AM   0:00.87 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --extension-process --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2451 --launch-time-ticks=63465464297 --shared-files --metrics-shmem-handle=1752395122,r,1780125992527164170,1242848990046550777,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711283001443393 --seatbelt-client=121
intdgy            7795   0.0  0.1 426944112  10464   ??  Ss   10:08AM   0:00.12 /System/Library/Frameworks/ExtensionFoundation.framework/Versions/A/XPCServices/extensionkitservice.xpc/Contents/MacOS/extensionkitservice
root              7764   0.0  0.0 426966304   5680   ??  Ss   10:08AM   0:00.29 /System/Library/PrivateFrameworks/PackageKit.framework/Resources/system_installd
intdgy            7700   0.0  0.0 426912496   8016   ??  Ss   10:07AM   0:36.08 /System/Library/Frameworks/VideoToolbox.framework/Versions/A/XPCServices/VTDecoderXPCService.xpc/Contents/MacOS/VTDecoderXPCService
_neuralengine     7698   0.0  0.0 426967216   6752   ??  Ss   10:07AM   0:00.09 /usr/libexec/aneuserd
intdgy            7690   0.0  0.1 426987792  21104   ??  S    10:07AM   0:00.53 /System/Library/PrivateFrameworks/AppStoreDaemon.framework/Support/appstoreagent
root              7689   0.0  0.0 426968048   7808   ??  Ss   10:07AM   0:00.56 /usr/libexec/aned
root              7688   0.0  0.0 426967872   7872   ??  Ss   10:07AM   0:00.36 /usr/libexec/audioanalyticsd
intdgy            7681   0.0  0.1 426998256  13952   ??  S    10:07AM   0:01.30 /usr/libexec/replayd
intdgy            7575   0.0  0.1 426996912  18096   ??  S    10:07AM   0:01.13 /usr/libexec/searchpartyuseragent
intdgy            7364   0.0  0.1 426976816  12928   ??  S    10:06AM   0:00.10 /usr/libexec/neagent
root              7363   0.0  0.0 426967072   6112   ??  Ss   10:06AM   0:00.32 /usr/libexec/nehelper
root              7355   0.0  0.0 426966768   4944   ??  Ss   10:06AM   0:00.05 /usr/libexec/securityd_system
root              7344   0.0  0.0 426933088   4480   ??  Ss   10:06AM   0:00.26 /System/Library/PrivateFrameworks/CacheDelete.framework/deleted_helper
intdgy            7332   0.0  0.0 426933104   3904   ??  S    10:06AM   0:00.06 /System/Library/PrivateFrameworks/GeoServices.framework/geodMachServiceBridge
_assetcache       7331   0.0  0.0 426968944   7232   ??  Ss   10:06AM   0:00.10 /usr/libexec/AssetCache/AssetCache
root              7329   0.0  0.1 426966928   9296   ??  Ss   10:06AM   0:00.15 /System/Library/PrivateFrameworks/CloudKitDaemon.framework/Support/cloudd --system
root              7323   0.0  0.0 426966464   7312   ??  Ss   10:06AM   0:00.55 /usr/libexec/triald_system
dgy               7320   0.0  0.0 426968944   7296   ??  S    10:06AM   0:00.12 /usr/libexec/trustd --agent
dgy               7317   0.0  0.1 426942512   9424   ??  S    10:06AM   0:00.13 /usr/libexec/pkd
root              7314   0.0  0.0 426966304   5680   ??  Ss   10:06AM   0:00.39 /System/Library/PrivateFrameworks/PackageKit.framework/Resources/installd
root              7304   0.0  0.0 426934128   3376   ??  Ss   10:06AM   0:01.49 /System/Library/PrivateFrameworks/CoreSymbolication.framework/coresymbolicationd
root              6969   0.0  0.1 426973296  12048   ??  Ss   10:05AM   0:01.31 /System/Library/PrivateFrameworks/TVIdleServices.framework/idleassetsd
intdgy            6964   0.0  0.1 411474160  22816   ??  Ss   10:05AM   0:00.69 /System/Library/PrivateFrameworks/AppPredictionFoundation.framework/Versions/A/XPCServices/AppPredictionIntentsHelperService.xpc/Contents/MacOS/AppPredictionIntentsHelperService
intdgy            6930   0.0  0.1 426984896  19504   ??  S    10:05AM   0:00.51 /System/Library/PrivateFrameworks/CalendarDaemon.framework/Support/calaccessd
intdgy            6925   0.0  0.1 426966704   8960   ??  Ss   10:05AM   0:00.10 /System/Library/Frameworks/GroupActivities.framework/Versions/A/XPCServices/GroupSessionService.xpc/Contents/MacOS/GroupSessionService
root              6922   0.0  0.1 426979792   9552   ??  Ss   10:05AM   0:00.55 /usr/libexec/coreduetd
intdgy            6918   0.0  0.1 426990944  14112   ??  S    10:05AM   0:00.36 /usr/libexec/linkd
intdgy            6908   0.0  0.0 426977312   6352   ??  S    10:05AM   0:00.04 /System/Library/CoreServices/pbs
intdgy            6901   0.0  0.1 426977824  15280   ??  S    10:05AM   0:00.48 /usr/libexec/swcd
intdgy            6892   0.0  0.3 412446928  55696   ??  S    10:05AM   0:13.05 /System/Applications/Notes.app/Contents/MacOS/Notes
intdgy            6856   0.0  0.1 426982384  11392   ??  S    10:05AM   0:00.22 /System/Library/PrivateFrameworks/SyncedDefaults.framework/Support/syncdefaultsd
intdgy            6854   0.0  0.1 426986656  22592   ??  S    10:05AM   0:01.04 /usr/libexec/networkserviceproxy
intdgy            6173   0.0  0.1 426917504  15696   ??  Ss    9:56AM   0:00.31 /System/Library/Frameworks/QuickLookUI.framework/Versions/A/XPCServices/QuickLookUIService.xpc/Contents/MacOS/QuickLookUIService
intdgy            6171   0.0  0.2 411195104  37648   ??  Ss    9:56AM   0:02.16 /System/Library/Frameworks/AppKit.framework/Versions/C/XPCServices/com.apple.appkit.xpc.openAndSavePanelService.xpc/Contents/MacOS/com.apple.appkit.xpc.openAndSavePanelService
intdgy            6164   0.0  0.1 426917824  16400   ??  Ss    9:56AM   0:00.25 /System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app/Contents/XPCServices/com.apple.Safari.SandboxBroker.xpc/Contents/MacOS/com.apple.Safari.SandboxBroker
intdgy            6160   0.0  0.1 431359792   8816   ??  Ss    9:56AM   0:00.15 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.Networking.xpc/Contents/MacOS/com.apple.WebKit.Networking
intdgy            6149   0.0  0.2 431654400  41360   ??  S     9:56AM   0:05.33 /System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app/Contents/MacOS/Safari
intdgy            5863   0.0  0.2 427304416  29904   ??  S     9:53AM   0:01.69 /System/Library/Services/AppleSpell.service/Contents/MacOS/AppleSpell
intdgy            5861   0.0  0.0 499781824   3136   ??  Ss    9:53AM   0:02.16 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent
intdgy            5762   0.0  3.7 1924222512 619312   ??  S     9:52AM   8:16.56 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2402 --launch-time-ticks=62224126259 --shared-files --metrics-shmem-handle=1752395122,r,16067459815726687301,6632422567683382796,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711237086392792 --seatbelt-client=38
intdgy            5748   0.0  0.5 1924133264  84240   ??  S     9:52AM   0:00.79 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --top-chrome-webui --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2391 --launch-time-ticks=62221967470 --shared-files --metrics-shmem-handle=1752395122,r,6519913744651637730,6091237860131758745,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711226778932453 --seatbelt-client=38
intdgy            5745   0.0  0.1 411361408  20784   ??  Ss    9:52AM   0:00.61 /System/Library/CoreServices/Dock.app/Contents/XPCServices/DockHelper.xpc/Contents/MacOS/DockHelper
intdgy            5533   0.0  0.1 411684544  24368   ??  S     9:50AM   0:00.59 /System/Library/PrivateFrameworks/AppSSO.framework/Support/AppSSOAgent.app/Contents/MacOS/AppSSOAgent
intdgy            4730   0.0  0.1 411467360  19728   ??  S     9:41AM   0:00.77 /System/Library/CoreServices/OSDUIHelper.app/Contents/MacOS/OSDUIHelper
intdgy            4627   0.0  0.1 426967360   9120   ??  S     9:41AM   0:00.24 /System/Library/PrivateFrameworks/Synapse.framework/Support/contentlinkingd
intdgy           94041   0.0  0.1 426979056  15648   ??  S     7:52AM   0:00.73 /usr/libexec/proactived
intdgy           94007   0.0  0.2 431564128  32832   ??  Ss    7:52AM   0:01.55 /System/Library/PrivateFrameworks/UIFoundation.framework/Versions/A/XPCServices/nsattributedstringagent.xpc/Contents/MacOS/nsattributedstringagent
intdgy           94006   0.0  0.1 427150224  24416   ??  S     7:52AM   0:00.64 /System/Library/PrivateFrameworks/SoftwareUpdate.framework/Resources/SoftwareUpdateNotificationManager.app/Contents/MacOS/SoftwareUpdateNotificationManager
intdgy           92254   0.0  0.1 426971232  10240   ??  S     7:32AM   0:00.20 /usr/libexec/intelligentroutingd
intdgy           84708   0.0  0.1 427002400  15728   ??  S     5:58AM   0:00.43 /System/Cryptexes/App/usr/libexec/AuthenticationServicesAgent
intdgy           84184   0.0  0.1 426969952   9616   ??  S     5:53AM   0:00.37 /System/Cryptexes/App/usr/libexec/webinspectord
intdgy           80647   0.0  0.0 426933200   3872   ??  S     5:14AM   0:00.67 /System/Library/Frameworks/ApplicationServices.framework/Versions/A/Frameworks/HIServices.framework/Versions/A/XPCServices/com.apple.hiservices-xpcservice.xpc/Contents/MacOS/com.apple.hiservices-xpcservice
intdgy           78774   0.0  0.1 426999136  16192   ??  S     4:52AM   0:00.34 /System/Library/CoreServices/Keychain Circle Notification.app/Contents/MacOS/Keychain Circle Notification
_neuralengine    78089   0.0  0.0 426933024   1840   ??  S     4:51AM   0:00.38 /usr/sbin/distnoted agent
intdgy           77981   0.0  0.0 426966336   6976   ??  S     4:51AM   0:00.09 /System/Library/PrivateFrameworks/CommerceKit.framework/Versions/A/Resources/storeaccountd
intdgy           65237   0.0  0.1 410425088   9568   ??  Ss    2:15AM   0:00.29 /Library/Input Methods/WeType.app/Contents/PlugIns/WeTypeFinderSync.appex/Contents/MacOS/WeTypeFinderSync -AppleLanguages ("en-US", "zh-Hans-US")
intdgy           65233   0.0  0.0 431383840   5296   ??  Ss    2:15AM   0:00.04 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.GPU.xpc/Contents/MacOS/com.apple.WebKit.GPU
intdgy           65221   0.0  0.7 417667168 122448   ??  S     2:15AM   0:52.70 /Library/Input Methods/WeType.app/Contents/MacOS/WeType
intdgy           65214   0.0  0.2 412198192  25856   ??  S     2:15AM   0:00.96 /System/Library/CoreServices/TextInputMenuAgent.app/Contents/MacOS/TextInputMenuAgent
intdgy           65211   0.0  0.1 426944288  10288   ??  S     2:15AM   0:01.96 /usr/libexec/pboard
root             59157   0.0  0.0 426968048   6752   ??  Ss    1:08AM   0:00.12 /usr/libexec/biometrickitd --launchd
intdgy           55054   0.0  0.0 410771392   1936   ??  S    12:18AM   0:00.24 /usr/bin/ssh -N -T -i /Users/yourname/.ssh/id_ed25519_collab -o BatchMode=yes -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o StrictHostKeyChecking=yes -R 127.0.0.1:18799:127.0.0.1:18799 -R 127.0.0.1:14173:127.0.0.1:14173 root@your-server.example.com
intdgy           46791   0.0  0.1 426966368   8592   ??  S    10:51PM   0:00.13 /System/Library/PrivateFrameworks/IMDPersistence.framework/IMAutomaticHistoryDeletionAgent.app/Contents/MacOS/IMAutomaticHistoryDeletionAgent
root             46686   0.0  0.1 426969952   9888   ??  Ss   10:50PM   0:01.77 /usr/libexec/rtcreportingd
root             46682   0.0  0.0 426932800   6720   ??  Ss   10:50PM   0:24.65 /System/Library/CoreServices/TimeMachine/backupd-helper -launchd
intdgy           45252   0.0  0.0 410784480   3424   ??  S<   10:38PM   0:00.03 /Applications/Visual Studio Code.app/Contents/Frameworks/Squirrel.framework/Resources/ShipIt com.microsoft.VSCode.ShipIt /Users/yourname/Library/Caches/com.microsoft.VSCode.ShipIt/ShipItState.plist
intdgy           44375   0.0  0.0 412620400   6688   ??  Ss   10:31PM   0:22.76 /opt/homebrew/Cellar/python@3.14/3.14.2/Frameworks/Python.framework/Versions/3.14/Resources/Python.app/Contents/MacOS/Python -Bu /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen22_25_overnight.py
intdgy           44377   0.0  0.0 410182288    672   ??  S    10:31PM   0:00.01 /usr/bin/caffeinate -i -m -s /opt/homebrew/opt/python@3.14/bin/python3.14 -Bu /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen22_25_overnight.py
_netbios         42018   0.0  0.0 426966672   3056   ??  SNs  10:17PM   0:00.23 /usr/sbin/netbiosd
root             39849   0.0  0.0 426966736   6256   ??  Ss   10:00PM   0:00.16 /System/Library/Frameworks/LocalAuthentication.framework/Support/coreauthd
intdgy           39157   0.0  0.1 426977264  20256   ??  S     9:54PM   1:17.97 /usr/libexec/pkd
intdgy           39140   0.0  0.1 426978048  13376   ??  S     9:54PM   0:08.27 /usr/libexec/secinitd
intdgy           38797   0.0  0.0 411630464   6848   ??  Ss    9:51PM   0:01.71 /System/Library/PrivateFrameworks/CloudTelemetry.framework/Versions/A/XPCServices/CloudTelemetryService.xpc/Contents/MacOS/CloudTelemetryService
_fpsd            38796   0.0  0.0 426936224   4528   ??  Ss    9:51PM   0:01.56 /System/Library/PrivateFrameworks/CoreADI.framework/adid
intdgy           38795   0.0  0.1 426973616  24960   ??  S     9:51PM   0:01.86 /System/Library/PrivateFrameworks/AuthKit.framework/Versions/A/Support/akd
intdgy           38786   0.0  0.2 426987488  25584   ??  S     9:51PM   2:20.78 /System/Library/PrivateFrameworks/CloudKitDaemon.framework/Support/cloudd
root             38575   0.0  0.1 426978688  17104   ??  Ss    9:50PM   1:42.50 /usr/libexec/mobileassetd
intdgy           38043   0.0  0.1 1923981856  14688   ??  S     9:46PM   0:00.65 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Plugin).app/Contents/MacOS/Code Helper (Plugin) /Applications/Visual Studio Code.app/Contents/Resources/app/extensions/node_modules/typescript/lib/typingsInstaller.js --globalTypingsCacheLocation /Users/yourname/Library/Caches/typescript/6.0 --enableTelemetry --typesMapLocation /Applications/Visual Studio Code.app/Contents/Resources/app/extensions/node_modules/typescript/lib/typesMap.json --validateDefaultNpmLocation
intdgy           38042   0.0  0.1 1923967520  13200   ??  S     9:46PM   0:25.71 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Plugin).app/Contents/MacOS/Code Helper (Plugin) --max-old-space-size=3072 /Applications/Visual Studio Code.app/Contents/Resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --enableTelemetry --cancellationPipeName /var/folders/lq/8xk609ys6yd8ky5jkpwk9xhc0000gn/T/vscode-typescript501/5e24641ebb55e72d9560/tscancellation-2bac79fcfde689c9b112.tmp* --locale en --noGetErrOnBackgroundUpdate --canUseWatchEvents --validateDefaultNpmLocation --useNodeIpc
intdgy           38041   0.0  0.1 1924000288  12864   ??  S     9:46PM   0:06.75 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Plugin).app/Contents/MacOS/Code Helper (Plugin) --max-old-space-size=3072 /Applications/Visual Studio Code.app/Contents/Resources/app/extensions/node_modules/typescript/lib/tsserver.js --serverMode partialSemantic --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --cancellationPipeName /var/folders/lq/8xk609ys6yd8ky5jkpwk9xhc0000gn/T/vscode-typescript501/5e24641ebb55e72d9560/tscancellation-4dab89668a2ac5e8a479.tmp* --locale en --noGetErrOnBackgroundUpdate --canUseWatchEvents --validateDefaultNpmLocation --useNodeIpc
intdgy           36736   0.0  0.0 499241200   2224   ??  Ss    9:37PM   0:01.12 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent
intdgy           29914   0.0  0.1 1923953408  13424   ??  S     8:55PM   0:01.17 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=16 --launch-time-ticks=15619668106 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190709001304541078 --agy-mcp-app-views=1 --seatbelt-client=57
intdgy           29913   0.0  0.2 1923963024  30448   ??  S     8:55PM   0:02.78 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=15 --launch-time-ticks=15619665490 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190709000367499229 --agy-mcp-app-views=1 --seatbelt-client=57
intdgy           29912   0.0  0.2 1923933248  30704   ??  S     8:55PM   0:02.13 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=14 --launch-time-ticks=15619660679 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708999430457380 --agy-mcp-app-views=1 --seatbelt-client=57
intdgy           29911   0.0  0.2 1925900384  30128   ??  S     8:55PM   0:01.94 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=13 --launch-time-ticks=15619657596 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708998493415531 --agy-mcp-app-views=1 --seatbelt-client=57
intdgy           29910   0.0  0.1 1923928704  10480   ??  S     8:55PM   0:00.24 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=12 --launch-time-ticks=15619655511 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708997556373682 --agy-mcp-app-views=1 --seatbelt-client=57
intdgy           29909   0.0  0.1 1923911264  10480   ??  S     8:55PM   0:00.24 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=11 --launch-time-ticks=15619651286 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708996619331833 --agy-mcp-app-views=1 --seatbelt-client=57
intdgy           29878   0.0  0.1 460892688  15936   ??  S     8:55PM   0:01.65 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --type=utility --utility-sub-type=video_capture.mojom.VideoCaptureService --lang=en-US --service-sandbox-type=none --message-loop-type-ui --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708994745248135
intdgy           29877   0.0  0.0 460844656   7968   ??  S     8:55PM   0:01.18 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --type=utility --utility-sub-type=audio.mojom.AudioService --lang=en-US --service-sandbox-type=audio --message-loop-type-ui --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708993808206286 --seatbelt-client=57
intdgy           29850   0.0  0.1 1925844144  14352   ??  S     8:55PM   0:00.65 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --import=file:///Users/yourname/.gemini/antigravity/lib/node_modules/sidecar_sdk/register_loader.js main.mjs
intdgy           29848   0.0  0.0 411918352   3024   ??  S     8:55PM   0:00.14 node sidecars/citations_viewer/dist/mcp_entry.cjs
intdgy           29846   0.0  0.0 1923874656   5456   ??  S     8:55PM   0:00.13 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper sidecars/biomolecular_structure_viewer/dist/mcp_entry.cjs
intdgy           29847   0.0  0.0 412042512   3024   ??  S     8:55PM   0:00.14 node sidecars/curated_dataset_viewer/dist/mcp_entry.cjs
intdgy           29845   0.0  0.1 1925826704  24576   ??  S     8:55PM   0:01.40 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --import=file:///Users/yourname/.gemini/antigravity/lib/node_modules/sidecar_sdk/register_loader.js dist/server.cjs
intdgy           29844   0.0  0.2 1925836944  26848   ??  S     8:55PM   0:08.29 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --import=file:///Users/yourname/.gemini/antigravity/lib/node_modules/sidecar_sdk/register_loader.js dist/server.cjs
intdgy           29842   0.0  0.1 1925846192  13840   ??  S     8:55PM   0:00.40 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --import=file:///Users/yourname/.gemini/antigravity/lib/node_modules/sidecar_sdk/register_loader.js ../launch.mjs compose-preview
intdgy           29841   0.0  0.1 1925845136  24944   ??  S     8:55PM   0:01.41 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --import=file:///Users/yourname/.gemini/antigravity/lib/node_modules/sidecar_sdk/register_loader.js dist/server.cjs
intdgy           29840   0.0  0.1 1925836976  13888   ??  S     8:55PM   0:00.41 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --import=file:///Users/yourname/.gemini/antigravity/lib/node_modules/sidecar_sdk/register_loader.js ../launch.mjs device-hub
intdgy           29827   0.0  0.1 1923925520  10864   ??  S     8:55PM   0:00.25 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=6 --launch-time-ticks=15615683144 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708991934122588 --seatbelt-client=57
intdgy           29819   0.0  0.1 1923921616  11088   ??  S     8:55PM   0:00.27 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper (Renderer).app/Contents/MacOS/Antigravity Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --app-path=/Applications/Antigravity 3.app/Contents/Resources/app.asar --enable-sandbox --disable-blink-features=AutomationControlled --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=4 --launch-time-ticks=15614871551 --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708990060038890 --seatbelt-client=65
intdgy           29810   0.0  0.2 460890144  26080   ??  S     8:55PM   0:13.76 /Applications/Antigravity 3.app/Contents/Frameworks/Antigravity Helper.app/Contents/MacOS/Antigravity Helper --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=network --user-data-dir=/Users/yourname/Library/Application Support/Antigravity --standard-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --secure-schemes=plugin,agy-favicon,agy-browser-stream,agy-mcp-app --cors-schemes=plugin --fetch-schemes=plugin --service-worker-schemes=plugin --code-cache-schemes=plugin --shared-files --field-trial-handle=1718379636,r,15649000635533432744,6418508987636463290,262144 --enable-features=PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,FedCm,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,127476926796415171,16041275879533523526,4 --trace-process-track-uuid=3190708989122997041 --seatbelt-client=32
intdgy           29804   0.0  0.5 1924458672  82160   ??  S     8:55PM   0:35.59 /Applications/Antigravity 3.app/Contents/MacOS/Antigravity
intdgy           28829   0.0  0.1 431811200  24560   ??  Ss    8:49PM   1:02.79 /System/Library/Input Methods/SCIM.app/Contents/PlugIns/SCIM_Extension.appex/Contents/MacOS/SCIM_Extension -AppleLanguages ("en-US", "zh-Hans-US")
intdgy           22904   0.0  0.1 426988880  15024   ??  Ss    7:48PM   1:00.25 /System/Library/PrivateFrameworks/CloudDocs.framework/PlugIns/com.apple.CloudDocs.iCloudDriveFileProvider.appex/Contents/MacOS/com.apple.CloudDocs.iCloudDriveFileProvider
intdgy           10855   0.0  0.1 415977440  22240   ??  Ss    5:44PM   0:02.16 /System/Library/Frameworks/AppKit.framework/Versions/C/XPCServices/ThemeWidgetControlViewService.xpc/Contents/MacOS/ThemeWidgetControlViewService
intdgy            9775   0.0  0.0 410782704   3136   ??  S<    5:37PM   0:00.02 /Applications/Antigravity IDE.app/Contents/Frameworks/Squirrel.framework/Resources/ShipIt com.google.antigravity-ide.ShipIt /Users/yourname/Library/Caches/com.google.antigravity-ide.ShipIt/ShipItState.plist
intdgy            9230   0.0  0.1 427033008  13344   ??  S     5:33PM   0:03.77 /System/Library/CoreServices/PowerChime.app/Contents/MacOS/PowerChime
intdgy            6376   0.0  0.0 412445376   6544 s003  S+    5:05PM   0:13.76 node server.js
intdgy            6254   0.0  0.0 410374336    432 s003  Ss    5:05PM   0:00.02 /bin/zsh -il
intdgy            5871   0.0  0.0 1865238624   6912   ??  S     5:03PM   0:00.78 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Plugin).app/Contents/MacOS/Antigravity IDE Helper (Plugin) /Applications/Antigravity IDE.app/Contents/Resources/app/extensions/node_modules/typescript/lib/typingsInstaller.js --globalTypingsCacheLocation /Users/yourname/Library/Caches/typescript/5.9 --enableTelemetry --typesMapLocation /Applications/Antigravity IDE.app/Contents/Resources/app/extensions/node_modules/typescript/lib/typesMap.json --validateDefaultNpmLocation
intdgy            5868   0.0  0.0 1865248864   4352   ??  S     5:03PM   1:12.04 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Plugin).app/Contents/MacOS/Antigravity IDE Helper (Plugin) --max-old-space-size=3072 /Applications/Antigravity IDE.app/Contents/Resources/app/extensions/node_modules/typescript/lib/tsserver.js --useInferredProjectPerProjectRoot --enableTelemetry --cancellationPipeName /var/folders/lq/8xk609ys6yd8ky5jkpwk9xhc0000gn/T/vscode-typescript501/36875588e0c074ac981c/tscancellation-014bc14f8d651424c88e.tmp* --locale en --noGetErrOnBackgroundUpdate --canUseWatchEvents --validateDefaultNpmLocation --useNodeIpc
intdgy            5867   0.0  0.0 1882017888   4336   ??  S     5:03PM   0:05.79 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Plugin).app/Contents/MacOS/Antigravity IDE Helper (Plugin) --max-old-space-size=3072 /Applications/Antigravity IDE.app/Contents/Resources/app/extensions/node_modules/typescript/lib/tsserver.js --serverMode partialSemantic --useInferredProjectPerProjectRoot --disableAutomaticTypingAcquisition --cancellationPipeName /var/folders/lq/8xk609ys6yd8ky5jkpwk9xhc0000gn/T/vscode-typescript501/36875588e0c074ac981c/tscancellation-9cfeba590e034bf98bdf.tmp* --locale en --noGetErrOnBackgroundUpdate --canUseWatchEvents --validateDefaultNpmLocation --useNodeIpc
intdgy            4782   0.0  0.1 431400752  15872   ??  Ss    4:57PM   0:02.80 /System/Library/Frameworks/QuickLookUI.framework/Versions/A/PlugIns/QLPreviewGenerationExtension.appex/Contents/MacOS/QLPreviewGenerationExtension -AppleLanguages ("en-US", "zh-Hans-US")
intdgy            4413   0.0  0.1 411157872   9568   ??  S     4:54PM   0:03.14 /Users/yourname/Library/Caches/com.openai.codex/org.sparkle-project.Sparkle/Launcher/3McVErPbW/Updater.app/Contents/MacOS/Updater /Applications/ChatGPT.app 0
intdgy            4412   0.0  0.0 412014144   3808   ??  S     4:54PM   0:02.55 /Applications/ChatGPT.app/Contents/Frameworks/Sparkle.framework/Versions/B/Autoupdate com.openai.codex /Users/yourname intdgy
intdgy            3879   0.0  0.0 410903712   3184   ??  S     4:51PM   0:00.12 /System/Library/Frameworks/CoreSpotlight.framework/spotlightknowledged -x
dgy               3853   0.0  0.0 426976336   7504   ??  S     4:50PM   0:00.29 /usr/libexec/lsd
dgy               3850   0.0  0.1 426977408   9776   ??  SN    4:50PM   0:02.92 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mdbulkimport -s mdworker-bundle -c MDSImporterBundleFinder -m com.apple.metadata.mdbulkimport
dgy               3849   0.0  0.0 426933024   2000   ??  S     4:50PM   0:01.19 /usr/sbin/distnoted agent
intdgy            3378   0.0  0.0 412073200   3744   ??  S     4:48PM   0:00.31 /Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node_repl
intdgy            3377   0.0  0.0 412073200   3776   ??  S     4:48PM   0:00.32 /Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node_repl
intdgy            3376   0.0  0.0 412073200   3696   ??  S     4:48PM   0:00.27 /Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node_repl
_rmd              2915   0.0  0.0 426933024   1840   ??  S     4:44PM   0:01.04 /usr/sbin/distnoted agent
intdgy            2713   0.0  0.0 412708640   5728   ??  S     4:43PM   0:00.70 /Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node ./server.mjs
intdgy            2323   0.0  0.0 431660704   6320   ??  Ss    4:39PM   0:00.29 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.GPU.xpc/Contents/MacOS/com.apple.WebKit.GPU
intdgy            2322   0.0  0.1 431453504  11136   ??  Ss    4:39PM   0:00.67 /System/Library/ExtensionKit/Extensions/WebThumbnailExtension.appex/Contents/MacOS/WebThumbnailExtension
intdgy            2321   0.0  0.0 426988304   5632   ??  Ss    4:39PM   0:00.16 /System/Library/ExtensionKit/Extensions/OfficeThumbnailExtension.appex/Contents/MacOS/OfficeThumbnailExtension
intdgy            2291   0.0  0.2 415913040  32352   ??  Ss    4:39PM   0:37.16 /System/Library/Frameworks/AppKit.framework/Versions/C/XPCServices/com.apple.appkit.xpc.openAndSavePanelService.xpc/Contents/MacOS/com.apple.appkit.xpc.openAndSavePanelService
intdgy            1996   0.0  0.1 415715536  23056   ??  Ss    4:38PM   0:07.86 /System/Library/Frameworks/AppKit.framework/Versions/C/XPCServices/ThemeWidgetControlViewService.xpc/Contents/MacOS/ThemeWidgetControlViewService
intdgy            1939   0.0  0.1 431391344  17376   ??  Ss    4:37PM   0:05.22 /System/Library/CoreServices/Siri.app/Contents/XPCServices/SiriNCService.xpc/Contents/MacOS/SiriNCService
intdgy            1927   0.0  0.0 499024992    944   ??  Ss    4:37PM   0:00.64 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent
intdgy            1920   0.0  0.0 426846096   1056   ??  S     4:37PM   0:03.84 /usr/bin/ssh-agent -l
intdgy            1902   0.0  0.0 411657488   3008   ??  S     4:37PM   0:00.06 node sidecars/curated_dataset_viewer/dist/mcp_entry.cjs
intdgy            1901   0.0  0.0 411525136   3008   ??  S     4:37PM   0:00.05 node sidecars/citations_viewer/dist/mcp_entry.cjs
intdgy            1900   0.0  0.0 411526416   3008   ??  S     4:37PM   0:00.06 node sidecars/curated_dataset_viewer/dist/mcp_entry.cjs
intdgy            1899   0.0  0.0 411656208   3008   ??  S     4:37PM   0:00.05 node sidecars/citations_viewer/dist/mcp_entry.cjs
intdgy            1845   0.0  0.1 431777328  15584   ??  Ss    4:37PM   0:08.54 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.GPU.xpc/Contents/MacOS/com.apple.WebKit.GPU
intdgy            1829   0.0  0.1 460997792  18368   ??  S     4:37PM   0:04.82 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif).app/Contents/MacOS/Google Chrome Helper (Aperitif) --type=utility --utility-sub-type=video_capture.mojom.VideoCaptureService --lang=en-US --service-sandbox-type=none --message-loop-type-ui --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --shared-files --metrics-shmem-handle=1752395122,r,13737067508352257109,5184044812128180532,524288 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190709030352838397
intdgy            1828   0.0  0.1 461127056  20800   ??  S     4:37PM   0:21.17 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif).app/Contents/MacOS/Google Chrome Helper (Aperitif) --type=utility --utility-sub-type=audio.mojom.AudioService --lang=en-US --service-sandbox-type=audio --message-loop-type-ui --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --shared-files --metrics-shmem-handle=1752395122,r,7360189715289859885,9917090510936520538,524288 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190709029415796548 --seatbelt-client=213
intdgy            1803   0.0  0.1 431408288  10384   ??  Ss    4:37PM   0:03.35 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.Networking.xpc/Contents/MacOS/com.apple.WebKit.Networking
intdgy            1800   0.0  0.1 411539344  15920   ??  S     4:37PM   0:03.36 /System/Library/PrivateFrameworks/UniversalAccess.framework/Versions/A/Resources/universalAccessAuthWarn.app/Contents/MacOS/universalAccessAuthWarn launchd -s
intdgy            1797   0.0  0.1 415748304  21328   ??  Ss    4:37PM   0:03.48 /System/Library/Frameworks/AppKit.framework/Versions/C/XPCServices/ThemeWidgetControlViewService.xpc/Contents/MacOS/ThemeWidgetControlViewService
intdgy            1795   0.0  0.2 427075232  25584   ??  Ss    4:37PM  13:44.53 /System/Library/ExtensionKit/Extensions/TextThumbnailExtension.appex/Contents/MacOS/TextThumbnailExtension
intdgy            1743   0.0  0.1 1923986464  11168   ??  S     4:37PM   0:00.65 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/Codex (Aperitif Renderer).app/Contents/MacOS/Codex (Aperitif Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Codex --standard-schemes=app,codex-sandbox --service-worker-schemes=codex-sandbox --secure-schemes=app,codex-sandbox --fetch-schemes=app,codex-sandbox --cors-schemes=codex-sandbox --streaming-schemes=app,codex-sandbox --code-cache-schemes=app --owl-scoped-user-agent-additional-hosts=openai.com,chatgpt.com,chatgpt.site,chatgpt-team.site --owl-scoped-user-agent-prefix=CodexBrowser --enable-blink-features=WebMCP,FocusgroupV2 --disable-blink-features=ReplacedNormalFlowStackingInlinePaint --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=14 --launch-time-ticks=118805202 --shared-files --metrics-shmem-handle=1752395122,r,2161770524596326745,12476895949489799796,1572864 --field-trial-handle=1718379636,r,3893330872911242541,17101742480080547296,262144 --enable-features=DevToolsWebMCPSupport,DocumentPolicyIncludeJSCallStacksInCrashReports,ReportStuckThrottle --disable-features=DropInputEventsWhilePaintHolding,OwlNativeCaret,WebUIOmniboxAimPopup,WebUIOmniboxPopup --variations-seed-version --pseudonymization-salt-handle=1935764596,r,8698920932304202803,7177724837898550155,4 --trace-process-track-uuid=3190708999430457380 --seatbelt-client=372
intdgy            1742   0.0  0.2 1924078672  34832   ??  S     4:37PM   0:02.17 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/Codex (Aperitif Renderer).app/Contents/MacOS/Codex (Aperitif Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Codex --standard-schemes=app,codex-sandbox --service-worker-schemes=codex-sandbox --secure-schemes=app,codex-sandbox --fetch-schemes=app,codex-sandbox --cors-schemes=codex-sandbox --streaming-schemes=app,codex-sandbox --code-cache-schemes=app --owl-scoped-user-agent-additional-hosts=openai.com,chatgpt.com,chatgpt.site,chatgpt-team.site --owl-scoped-user-agent-prefix=CodexBrowser --enable-blink-features=WebMCP,FocusgroupV2 --disable-blink-features=ReplacedNormalFlowStackingInlinePaint --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=13 --launch-time-ticks=118770081 --shared-files --metrics-shmem-handle=1752395122,r,13025887200830980058,9914279525566321423,1572864 --field-trial-handle=1718379636,r,3893330872911242541,17101742480080547296,262144 --enable-features=DevToolsWebMCPSupport,DocumentPolicyIncludeJSCallStacksInCrashReports,ReportStuckThrottle --disable-features=DropInputEventsWhilePaintHolding,OwlNativeCaret,WebUIOmniboxAimPopup,WebUIOmniboxPopup --variations-seed-version --pseudonymization-salt-handle=1935764596,r,8698920932304202803,7177724837898550155,4 --trace-process-track-uuid=3190708998493415531 --seatbelt-client=372
intdgy            1721   0.0  0.0 412936096   4320   ??  S     4:37PM   0:05.78 /Users/yourname/Library/Application Support/Codex/artifact-sessions/runtime-generations/generation-2hPZAP/runtime/bin/node /Users/yourname/Library/Application Support/Codex/artifact-sessions/runtime-generations/generation-2hPZAP/runtime/node_modules/@oai/artifact-tool/dist/artifact-session/host-daemon.mjs
intdgy            1678   0.0  0.1 427277904  12592   ??  Ss    4:36PM   0:01.73 /System/Library/Frameworks/VideoToolbox.framework/Versions/A/XPCServices/VTDecoderXPCService.xpc/Contents/MacOS/VTDecoderXPCService
intdgy            1651   0.0  0.1 411880384  20320   ??  S     4:36PM   0:28.94 /Users/yourname/.codex/computer-use/Codex Computer Use.app/Contents/MacOS/SkyComputerUseService
intdgy            1637   0.0  0.3 1924108960  58016   ??  S     4:36PM   0:31.91 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/Codex (Aperitif).app/Contents/MacOS/Codex (Aperitif) --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Codex --standard-schemes=app,codex-sandbox --service-worker-schemes=codex-sandbox --secure-schemes=app,codex-sandbox --fetch-schemes=app,codex-sandbox --cors-schemes=codex-sandbox --streaming-schemes=app,codex-sandbox --code-cache-schemes=app --shared-files --metrics-shmem-handle=1752395122,r,11429389258392799,4609373761026910556,524288 --field-trial-handle=1718379636,r,3893330872911242541,17101742480080547296,262144 --enable-features=DevToolsWebMCPSupport,DocumentPolicyIncludeJSCallStacksInCrashReports,ReportStuckThrottle --disable-features=DropInputEventsWhilePaintHolding,OwlNativeCaret,WebUIOmniboxAimPopup,WebUIOmniboxPopup --variations-seed-version --pseudonymization-salt-handle=1935764596,r,8698920932304202803,7177724837898550155,4 --trace-process-track-uuid=3190708992871164437
intdgy            1634   0.0  0.1 460833888  14544   ??  S     4:36PM   0:04.22 /Applications/Typeless.app/Contents/Frameworks/Typeless Helper.app/Contents/MacOS/Typeless Helper --type=utility --utility-sub-type=video_capture.mojom.VideoCaptureService --lang=en-US --service-sandbox-type=none --message-loop-type-ui --user-data-dir=/Users/yourname/Library/Application Support/Typeless --secure-schemes=sentry-ipc --bypasscsp-schemes=sentry-ipc --cors-schemes=sentry-ipc --fetch-schemes=sentry-ipc --shared-files --field-trial-handle=1718379636,r,8750368928236191794,15901547286182918728,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,5498390283276984133,9951563893919463656,4 --trace-process-track-uuid=3190708991934122588
intdgy            1632   0.0  0.1 460811568   9840   ??  S     4:36PM   0:01.91 /Applications/Typeless.app/Contents/Frameworks/Typeless Helper.app/Contents/MacOS/Typeless Helper --type=utility --utility-sub-type=audio.mojom.AudioService --lang=en-US --service-sandbox-type=audio --message-loop-type-ui --user-data-dir=/Users/yourname/Library/Application Support/Typeless --secure-schemes=sentry-ipc --bypasscsp-schemes=sentry-ipc --cors-schemes=sentry-ipc --fetch-schemes=sentry-ipc --shared-files --field-trial-handle=1718379636,r,8750368928236191794,15901547286182918728,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,5498390283276984133,9951563893919463656,4 --trace-process-track-uuid=3190708990997080739 --seatbelt-client=18
intdgy            1609   0.0  0.1 460881648  21728   ??  S     4:36PM   0:06.03 /Applications/Typeless.app/Contents/Frameworks/Typeless Helper.app/Contents/MacOS/Typeless Helper --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=network --user-data-dir=/Users/yourname/Library/Application Support/Typeless --secure-schemes=sentry-ipc --bypasscsp-schemes=sentry-ipc --cors-schemes=sentry-ipc --fetch-schemes=sentry-ipc --shared-files --field-trial-handle=1718379636,r,8750368928236191794,15901547286182918728,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,5498390283276984133,9951563893919463656,4 --trace-process-track-uuid=3190708989122997041 --seatbelt-client=19
intdgy            1607   0.0  0.1 461061456  18848   ??  S     4:36PM   0:05.30 /Applications/Typeless.app/Contents/Frameworks/Typeless Helper.app/Contents/MacOS/Typeless Helper --type=gpu-process --user-data-dir=/Users/yourname/Library/Application Support/Typeless --gpu-preferences=UAAAAAAAAAAgAQAEAAAAAAAAAAAAAGAAOAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAABgAAAAAAAAAGAAAAAAAAAAIAAAAAAAAAAgAAAAAAAAACAAAAAAAAAA= --shared-files --field-trial-handle=1718379636,r,8750368928236191794,15901547286182918728,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,5498390283276984133,9951563893919463656,4 --trace-process-track-uuid=3190708988185955192 --seatbelt-client=45
intdgy            1605   0.0  0.0 460497888   1616   ??  S     4:36PM   0:00.07 /Applications/Typeless.app/Contents/Frameworks/Electron Framework.framework/Helpers/chrome_crashpad_handler --no-rate-limit --monitor-self-annotation=ptype=crashpad-handler --database=/Users/yourname/Library/Application Support/Typeless/Crashpad --url=https://f.a.k/e --annotation=_productName=Typeless --annotation=_version=2.14.0 --annotation=plat=OS X --annotation=prod=Electron --annotation=ver=43.8.4 --handshake-fd=28
intdgy            1560   0.0  0.5 499550704  82400   ??  Ss    4:36PM   0:17.64 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent
intdgy            1559   0.0  0.1 431386448  12288   ??  Ss    4:36PM   0:05.37 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.Networking.xpc/Contents/MacOS/com.apple.WebKit.Networking
intdgy            1558   0.0  0.0 499231248   4752   ??  Ss    4:36PM   0:01.45 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent
intdgy            1556   0.0  0.1 411960928  11456   ??  S     4:36PM   0:08.51 /opt/homebrew/Cellar/python@3.14/3.14.2/Frameworks/Python.framework/Versions/3.14/Resources/Python.app/Contents/MacOS/Python /Applications/云谷时间.app/Contents/Resources/source/server.py
intdgy            1554   0.0  0.1 431890032  13920   ??  Ss    4:36PM   0:03.34 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.GPU.xpc/Contents/MacOS/com.apple.WebKit.GPU
intdgy            1552   0.0  0.2 416611648  36016   ??  S     4:36PM   0:29.27 /Applications/云谷时间.app/Contents/MacOS/YunguTime --background
intdgy            1533   0.0  0.0 412133264   2480   ??  S     4:36PM   0:05.73 /opt/homebrew/Cellar/python@3.14/3.14.2/Frameworks/Python.framework/Versions/3.14/Resources/Python.app/Contents/MacOS/Python /Users/yourname/Documents/上图/motif/server/app.py --port 4193
intdgy            1548   0.0  0.0 426932672   3056   ??  S     4:36PM   0:00.07 /System/Library/Frameworks/CryptoTokenKit.framework/ctkahp.bundle/Contents/MacOS/ctkahp
intdgy            1546   0.0  0.2 411863360  33344   ??  S     4:36PM   2:14.94 /Users/yourname/Documents/Codex/2026-10-19/ban/outputs/AeroSpace-v0.21.3-Beta/AeroSpace.app/Contents/MacOS/AeroSpace
intdgy            1528   0.0  0.0 410632000   1088   ??  S     4:36PM   0:00.01 /usr/bin/caffeinate -is
intdgy            1538   0.0  0.1 412115952  16064   ??  S     4:36PM   0:02.62 /opt/homebrew/opt/cliproxyapi/bin/cliproxyapi
intdgy            1539   0.0  0.1 411262960  11552   ??  S     4:36PM   0:02.70 /System/Library/CoreServices/AirPlayUIAgent.app/Contents/MacOS/AirPlayUIAgent --launchd
intdgy            1531   0.0  0.1 411542080  16192   ??  S     4:36PM   0:09.74 /System/Library/CoreServices/Siri.app/Contents/MacOS/Siri launchd
root              1544   0.0  0.0 426932640   2560   ??  Ss    4:36PM   0:00.06 /System/Library/Frameworks/CryptoTokenKit.framework/ctkahp.bundle/Contents/MacOS/ctkahp -d
root              1523   0.0  0.0 426968032   7632   ??  Ss    4:36PM   0:01.36 /usr/libexec/wifivelocityd
root              1488   0.0  0.0 426932528   2464   ??  Ss    4:36PM   0:00.02 /System/Library/CoreServices/CrashReporterSupportHelper server-init
intdgy            1483   0.0  0.1 416370384  21328   ??  Ss    4:36PM   0:05.32 /System/Library/Frameworks/AppKit.framework/Versions/C/XPCServices/ThemeWidgetControlViewService.xpc/Contents/MacOS/ThemeWidgetControlViewService
intdgy            1479   0.0  0.0 426971760   7280   ??  S     4:36PM   0:00.39 /System/Library/PrivateFrameworks/TextToSpeechVoiceBankingSupport.framework/Support/voicebankingd
intdgy            1462   0.0  0.1 427020704  15248   ??  S     4:36PM   0:44.77 /System/Library/PrivateFrameworks/CoreSpeech.framework/corespeechd
intdgy            1448   0.0  1.2 1865388096 199824   ??  S     4:36PM   1:23.49 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Renderer).app/Contents/MacOS/Antigravity IDE Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --app-path=/Applications/Antigravity IDE.app/Contents/Resources/app --enable-sandbox --enable-blink-features=HighlightAPI --disable-blink-features=FontMatchingCTMigration,StandardizedBrowserZoom, --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=14 --time-ticks-at-unix-epoch=-1796373305739926 --launch-time-ticks=81400670 --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708999430457380 --vscode-window-config=vscode:97ade39b-0afb-45c0-9aa0-a1eaee97333c --seatbelt-client=116
_trustd           1439   0.0  0.1 426971920  11376   ??  Ss    4:36PM   0:35.43 /usr/libexec/trustd
intdgy            1423   0.0  0.0 410641024   3104   ??  Ss    4:36PM   0:00.05 /System/Library/Frameworks/ImageCaptureCore.framework/Versions/A/XPCServices/mscamerad-xpc.xpc/Contents/MacOS/mscamerad-xpc
intdgy            1424   0.0  0.0 426932896   2992   ??  S     4:36PM   0:00.05 /usr/libexec/ptpcamerad
intdgy            1078   0.0  0.1 426968080  10144   ??  S     4:36PM   0:02.27 /System/Library/CoreServices/diagnostics_agent
root               804   0.0  0.0 426969776   8368   ??  Ss    4:20PM   0:00.71 /System/Library/CoreServices/SubmitDiagInfo server-init
intdgy            1379   0.0  0.7 413444720 118384   ??  S     4:36PM   1:09.53 /Users/yourname/.gemini/bin/agy --hub --hub-port=49583 --app_data_dir=antigravity
intdgy            1377   0.0  0.7 413428256 114832   ??  S     4:36PM   1:08.62 /Users/yourname/.gemini/bin/agy --hub --hub-port=49580 --app_data_dir=antigravity
intdgy            1371   0.0  0.1 1865231968  17024   ??  S     4:36PM   0:02.14 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Plugin).app/Contents/MacOS/Antigravity IDE Helper (Plugin) /Applications/Antigravity IDE.app/Contents/Resources/app/extensions/markdown-language-features/dist/serverWorkerMain --node-ipc --clientProcessId=1351
intdgy            1370   0.0  0.1 1865239136  17184   ??  S     4:36PM   0:02.11 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Plugin).app/Contents/MacOS/Antigravity IDE Helper (Plugin) /Applications/Antigravity IDE.app/Contents/Resources/app/extensions/markdown-language-features/dist/serverWorkerMain --node-ipc --clientProcessId=1352
intdgy            1359   0.0  0.1 427182272  15488   ??  S     4:36PM   0:04.66 /System/Library/CoreServices/UserNotificationCenter.app/Contents/MacOS/UserNotificationCenter
intdgy            1353   0.0  0.1 444054608  10240   ??  S     4:36PM   0:01.99 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper.app/Contents/MacOS/Antigravity IDE Helper --type=utility --utility-sub-type=audio.mojom.AudioService --lang=en-US --service-sandbox-type=audio --message-loop-type-ui --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708998493415531 --seatbelt-client=113
intdgy            1352   0.0  0.3 1867079776  58304   ??  S     4:36PM   2:16.68 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Plugin).app/Contents/MacOS/Antigravity IDE Helper (Plugin) --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --dns-result-order=ipv4first --experimental-network-inspection --inspect-port=0 --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708997556373682
intdgy            1351   0.0  0.4 1867071584  69920   ??  S     4:36PM   0:23.83 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Plugin).app/Contents/MacOS/Antigravity IDE Helper (Plugin) --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --dns-result-order=ipv4first --experimental-network-inspection --inspect-port=0 --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708996619331833
_fpsd             1337   0.0  0.1 426948496  14144   ??  Ss    4:36PM   0:01.72 /System/Library/PrivateFrameworks/CoreFP.framework/Versions/A/fairplayd
intdgy            1335   0.0  0.1 1867064112  23744   ??  S     4:36PM   0:26.57 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper.app/Contents/MacOS/Antigravity IDE Helper --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708995682289984
intdgy            1334   0.0  0.2 1867088688  25504   ??  S     4:36PM   0:11.02 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper.app/Contents/MacOS/Antigravity IDE Helper --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708994745248135
intdgy            1333   0.0  0.2 1867061616  30896   ??  S     4:36PM   0:06.83 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper.app/Contents/MacOS/Antigravity IDE Helper --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708993808206286
intdgy            1332   0.0  0.2 1865360496  38960   ??  S     4:36PM   0:09.40 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Renderer).app/Contents/MacOS/Antigravity IDE Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --app-path=/Applications/Antigravity IDE.app/Contents/Resources/app --enable-sandbox --enable-blink-features=HighlightAPI --disable-blink-features=FontMatchingCTMigration,StandardizedBrowserZoom, --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=7 --time-ticks-at-unix-epoch=-1796373305739926 --launch-time-ticks=67683541 --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708992871164437 --vscode-window-config=vscode:97ade39b-0afb-45c0-9aa0-a1eaee97333c --seatbelt-client=83
intdgy            1331   0.0  0.2 1865377904  33936   ??  S     4:36PM   0:02.97 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Renderer).app/Contents/MacOS/Antigravity IDE Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --app-path=/Applications/Antigravity IDE.app/Contents/Resources/app --enable-sandbox --enable-blink-features=HighlightAPI --disable-blink-features=FontMatchingCTMigration,StandardizedBrowserZoom, --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=6 --time-ticks-at-unix-epoch=-1796373305739926 --launch-time-ticks=67677758 --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708991934122588 --vscode-window-config=vscode:8e0f49a5-03a0-4c35-bda7-61d909dafc8b --seatbelt-client=84
intdgy            1326   0.0  0.1 416240352  21408   ??  Ss    4:36PM   0:03.72 /System/Library/Frameworks/AppKit.framework/Versions/C/XPCServices/ThemeWidgetControlViewService.xpc/Contents/MacOS/ThemeWidgetControlViewService
intdgy            1313   0.0  0.5 1884193728  84704   ??  S     4:36PM   2:11.04 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Renderer).app/Contents/MacOS/Antigravity IDE Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --app-path=/Applications/Antigravity IDE.app/Contents/Resources/app --enable-sandbox --enable-blink-features=HighlightAPI --disable-blink-features=FontMatchingCTMigration,StandardizedBrowserZoom, --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=5 --time-ticks-at-unix-epoch=-1796373305739926 --launch-time-ticks=65774410 --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708990997080739 --vscode-window-config=vscode:97ade39b-0afb-45c0-9aa0-a1eaee97333c --seatbelt-client=63
intdgy            1312   0.0  0.5 1867225648  85440   ??  S     4:36PM   3:38.40 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (Renderer).app/Contents/MacOS/Antigravity IDE Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --app-path=/Applications/Antigravity IDE.app/Contents/Resources/app --enable-sandbox --enable-blink-features=HighlightAPI --disable-blink-features=FontMatchingCTMigration,StandardizedBrowserZoom, --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=4 --time-ticks-at-unix-epoch=-1796373305739926 --launch-time-ticks=65739347 --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708990060038890 --vscode-window-config=vscode:8e0f49a5-03a0-4c35-bda7-61d909dafc8b --seatbelt-client=63
intdgy            1291   0.0  0.1 410687424   8704   ??  S     4:36PM   0:02.08 /Applications/ChatGPT.app/Contents/Resources/native/bare-modifier-monitor --key [凭据省略] --immediate
intdgy            1136   0.0  0.0 411317536   1312   ??  S     4:36PM   0:03.26 /Applications/Visual Studio Code.app/Contents/Resources/app/node_modules.asar.unpacked/@microsoft/copilot-sdk-darwin-arm64/prebuilds/darwin-arm64/copilot-runtime --headless --no-auto-update --log-level info --stdio --no-auto-login
intdgy            1131   0.0  0.0 410415296    384 s002  Ss+   4:36PM   0:00.04 /bin/zsh -il
intdgy            1123   0.0  0.0 410673712   3424   ??  S     4:36PM   0:03.94 /Users/yourname/.codex/plugins/cache/openai-bundled/chrome/latest/extension-host/macos/arm64/ChatGPT for Chrome chrome-extension://hehggadaopoacecdllhhajmbjkdcmajg/
intdgy            1119   0.0  0.1 1923993152  16192   ??  S     4:36PM   0:02.03 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Plugin).app/Contents/MacOS/Code Helper (Plugin) /Applications/Visual Studio Code.app/Contents/Resources/app/extensions/json-language-features/server/dist/node/jsonServerMain --node-ipc --clientProcessId=1108
intdgy            1115   0.0  0.1 1924059312  20000   ??  S     4:36PM   1:25.11 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper.app/Contents/MacOS/Code Helper --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Code --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --cors-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --fetch-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708994745248135
intdgy            1112   0.0  0.1 1924081744  19792   ??  S     4:36PM   0:19.84 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper.app/Contents/MacOS/Code Helper --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Code --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --cors-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --fetch-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708993808206286
intdgy            1111   0.0  0.2 1924075008  40432   ??  S     4:36PM   0:07.42 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper.app/Contents/MacOS/Code Helper --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Code --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --cors-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --fetch-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708992871164437
intdgy            1108   0.0  0.2 1924099504  31616   ??  S     4:36PM   0:11.63 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Plugin).app/Contents/MacOS/Code Helper (Plugin) --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --dns-result-order=ipv4first --experimental-network-inspection --inspect-port=0 --user-data-dir=/Users/yourname/Library/Application Support/Code --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --cors-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --fetch-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708991934122588
intdgy            1101   0.0  0.2 1924081296  41888   ??  S     4:36PM   0:28.33 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper.app/Contents/MacOS/Code Helper --type=utility --utility-sub-type=node.mojom.NodeService --lang=en-US --service-sandbox-type=none --user-data-dir=/Users/yourname/Library/Application Support/Code --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --cors-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --fetch-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708990997080739
intdgy            1100   0.0  0.1 415290448  16976   ??  Ss    4:36PM   0:02.84 /System/Library/ExtensionKit/Extensions/ClassroomSettings.appex/Contents/MacOS/ClassroomSettings
intdgy            1092   0.0  0.1 415290048  19504   ??  Ss    4:36PM   0:02.77 /System/Library/ExtensionKit/Extensions/HeadphoneSettingsExtension.appex/Contents/MacOS/HeadphoneSettingsExtension
intdgy            1091   0.0  0.1 415290880  19808   ??  Ss    4:36PM   0:02.79 /System/Library/ExtensionKit/Extensions/FollowUpSettingsExtension.appex/Contents/MacOS/FollowUpSettingsExtension
intdgy            1090   0.0  0.1 415290592  19824   ??  Ss    4:36PM   0:05.80 /System/Library/ExtensionKit/Extensions/VPN.appex/Contents/MacOS/VPN
intdgy            1085   0.0  0.5 1926049648  79296   ??  S     4:36PM   0:31.87 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --extension-process --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=10 --launch-time-ticks=58281735 --shared-files --metrics-shmem-handle=1752395122,r,16428146178748272109,5103507662300885290,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190708995682289984 --seatbelt-client=95
intdgy            1084   0.0  0.5 1926049504  75616   ??  S     4:36PM   0:15.78 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --extension-process --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=9 --launch-time-ticks=58279038 --shared-files --metrics-shmem-handle=1752395122,r,671650885623043586,12289618671082125502,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190708994745248135 --seatbelt-client=96
root              1075   0.0  0.3 411997904  48864   ??  R     4:36PM   1:36.98 /Library/Application Support/clash-verge-service/cores/verge-mihomo -d /Library/Application Support/clash-verge-service/users/501/runtime -f /Library/Application Support/clash-verge-service/users/501/runtime/config.yaml -ext-ctl-unix /var/run/clash-verge-service/users/501/verge-mihomo.sock
intdgy            1069   0.0  0.2 427253296  35088   ??  Ss    4:36PM   0:24.72 /System/Library/CoreServices/Screen Time.app/Contents/PlugIns/ScreenTimeWidgetExtension.appex/Contents/MacOS/ScreenTimeWidgetExtension
intdgy            1067   0.0  0.1 427009232  22672   ??  Ss    4:36PM   0:03.11 /System/Applications/Clock.app/Contents/PlugIns/WorldClockWidget.appex/Contents/MacOS/WorldClockWidget
intdgy            1066   0.0  0.3 427191776  48992   ??  Ss    4:36PM   0:50.93 /System/Applications/Weather.app/Contents/PlugIns/WeatherWidget.appex/Contents/MacOS/WeatherWidget
intdgy            1063   0.0  0.1 415317456  21072   ??  Ss    4:20PM   0:06.74 /System/Library/ExtensionKit/Extensions/FamilySettings.appex/Contents/MacOS/FamilySettings
intdgy            1003   0.0  0.1 415515200  22656   ??  Ss    4:20PM   0:07.72 /System/Library/ExtensionKit/Extensions/AppleIDSettings.appex/Contents/MacOS/AppleIDSettings
_audiomxd         1002   0.0  0.0 426966224   7312   ??  Ss    4:20PM   0:01.32 /usr/libexec/audiomxd
intdgy            1001   0.0  0.1 444056048  22848   ??  S     4:20PM   0:04.22 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper.app/Contents/MacOS/Antigravity IDE Helper --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=network --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file --cors-schemes=vscode-webview,vscode-file --fetch-schemes=vscode-webview,vscode-file --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708989122997041 --seatbelt-client=33
intdgy            1000   0.0  0.1 461191824  22848   ??  S     4:20PM   0:14.73 /Applications/Antigravity IDE.app/Contents/Frameworks/Antigravity IDE Helper (GPU).app/Contents/MacOS/Antigravity IDE Helper (GPU) --type=gpu-process --user-data-dir=/Users/yourname/Library/Application Support/Antigravity IDE --gpu-preferences=SAAAAAAAAAAgAAAEAAAAAAAAAAAAAGAAAwAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAAAAAACAAAAAAAAAAIAAAAAAAAAA== --shared-files --field-trial-handle=1718379636,r,16668814903889915274,261401171239079831,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma --disable-features=CalculateNativeWinOcclusion,LocalNetworkAccessChecks,MacWebContentsOcclusion,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --trace-process-track-uuid=3190708988185955192 --seatbelt-client=33
intdgy             999   0.0  0.0 443709376   1584   ??  S     4:20PM   0:00.02 /Applications/Antigravity IDE.app/Contents/Frameworks/Electron Framework.framework/Helpers/chrome_crashpad_handler --no-rate-limit --monitor-self-annotation=ptype=crashpad-handler --database=/Users/yourname/Library/Application Support/Antigravity IDE/Crashpad --annotation=_companyName=Google --annotation=_productName=Antigravity IDE --annotation=_version=1.107.0 --annotation=plat=OS X --annotation=prod=Electron --annotation=ver=39.2.3 --handshake-fd=21
intdgy             972   0.0  0.7 1926392400 113136   ??  S     4:20PM   2:48.09 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Renderer).app/Contents/MacOS/Code Helper (Renderer) --type=renderer --user-data-dir=/Users/yourname/Library/Application Support/Code --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --cors-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --fetch-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --app-path=/Applications/Visual Studio Code.app/Contents/Resources/app --enable-sandbox --enable-blink-features=HighlightAPI --max-active-webgl-contexts=32 --disable-blink-features=FontMatchingCTMigration, --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=4 --time-ticks-at-unix-epoch=-1796372401223903 --launch-time-ticks=51772341 --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708990060038890 --vscode-window-config=vscode:65943c31-899a-470f-a6bf-c49be1981adb --seatbelt-client=60
intdgy             961   0.0  0.0 431359536   7776   ??  Ss    4:20PM   0:01.37 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.Networking.xpc/Contents/MacOS/com.apple.WebKit.Networking
intdgy             959   0.0  0.0 499812480   7248   ??  Ss    4:20PM   0:40.64 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent
intdgy             958   0.0  0.1 431630576  10672   ??  Ss    4:20PM   0:23.51 /System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.GPU.xpc/Contents/MacOS/com.apple.WebKit.GPU
intdgy             955   0.0  0.1 460974240  20080   ??  S     4:20PM   0:02.32 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif).app/Contents/MacOS/Google Chrome Helper (Aperitif) --type=utility --utility-sub-type=storage.mojom.StorageService --lang=en-US --service-sandbox-type=service --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --shared-files --metrics-shmem-handle=1752395122,r,9315099739454722982,6634714673749795081,524288 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190708990060038890 --seatbelt-client=36
intdgy             953   0.0  0.4 461282688  58752   ??  S     4:20PM   0:55.61 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif).app/Contents/MacOS/Google Chrome Helper (Aperitif) --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=network --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --shared-files --metrics-shmem-handle=1752395122,r,4434008527357540157,17409049302985633078,524288 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190708989122997041 --seatbelt-client=21
intdgy             951   0.0  0.1 460967600  12064   ??  S     4:20PM   0:01.48 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/Codex (Aperitif).app/Contents/MacOS/Codex (Aperitif) --type=utility --utility-sub-type=storage.mojom.StorageService --lang=en-US --service-sandbox-type=service --user-data-dir=/Users/yourname/Library/Application Support/Codex --standard-schemes=app,codex-sandbox --service-worker-schemes=codex-sandbox --secure-schemes=app,codex-sandbox --fetch-schemes=app,codex-sandbox --cors-schemes=codex-sandbox --streaming-schemes=app,codex-sandbox --code-cache-schemes=app --shared-files --metrics-shmem-handle=1752395122,r,1076278815963366531,8883707442535879099,524288 --field-trial-handle=1718379636,r,3893330872911242541,17101742480080547296,262144 --enable-features=DevToolsWebMCPSupport,DocumentPolicyIncludeJSCallStacksInCrashReports,ReportStuckThrottle --disable-features=DropInputEventsWhilePaintHolding,OwlNativeCaret,WebUIOmniboxAimPopup,WebUIOmniboxPopup --variations-seed-version --pseudonymization-salt-handle=1935764596,r,8698920932304202803,7177724837898550155,4 --trace-process-track-uuid=3190708990060038890 --seatbelt-client=50
intdgy             950   0.0  0.2 461431584  37408   ??  S     4:20PM   0:45.33 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/Codex (Aperitif).app/Contents/MacOS/Codex (Aperitif) --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=network --owl-scoped-user-agent-additional-hosts=openai.com,chatgpt.com,chatgpt.site,chatgpt-team.site --owl-scoped-user-agent-prefix=CodexBrowser --user-data-dir=/Users/yourname/Library/Application Support/Codex --standard-schemes=app,codex-sandbox --service-worker-schemes=codex-sandbox --secure-schemes=app,codex-sandbox --fetch-schemes=app,codex-sandbox --cors-schemes=codex-sandbox --streaming-schemes=app,codex-sandbox --code-cache-schemes=app --start-stack-profiler --shared-files --metrics-shmem-handle=1752395122,r,15912610566490437910,9334442874683298479,524288 --field-trial-handle=1718379636,r,3893330872911242541,17101742480080547296,262144 --enable-features=DevToolsWebMCPSupport,DocumentPolicyIncludeJSCallStacksInCrashReports,ReportStuckThrottle --disable-features=DropInputEventsWhilePaintHolding,OwlNativeCaret,WebUIOmniboxAimPopup,WebUIOmniboxPopup --variations-seed-version --pseudonymization-salt-handle=1935764596,r,8698920932304202803,7177724837898550155,4 --trace-process-track-uuid=3190708989122997041 --seatbelt-client=35
intdgy             925   0.0  0.1 415520608  22640   ??  Ss    4:20PM   0:19.34 /System/Applications/System Settings.app/Contents/PlugIns/GeneralSettings.appex/Contents/MacOS/GeneralSettings
intdgy             916   0.0  0.2 427016528  37760   ??  S     4:20PM   2:26.10 /usr/libexec/duetexpertd
intdgy             901   0.0  0.1 431400560  20416   ??  Ss    4:20PM   0:03.61 /System/Library/Input Methods/PressAndHold.app/Contents/PlugIns/PAH_Extension.appex/Contents/MacOS/PAH_Extension -AppleLanguages ("en-US", "zh-Hans-US")
intdgy             900   0.0  0.2 415863328  27168   ??  S     4:20PM   0:12.24 /System/Library/PrivateFrameworks/TextInputUIMacHelper.framework/Versions/A/XPCServices/CursorUIViewService.xpc/Contents/MacOS/CursorUIViewService
intdgy             897   0.0  0.1 412025824   9952   ??  S     4:20PM   0:02.13 /System/Library/Frameworks/InputMethodKit.framework/Resources/imklaunchagent
intdgy             899   0.0  0.0 460519152   1456   ??  S     4:20PM   0:00.07 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/chrome_crashpad_handler --monitor-self-annotation=ptype=crashpad-handler --database=/Users/yourname/Library/Application Support/Google/Chrome/Crashpad --metrics-dir=/Users/yourname/Library/Application Support/Google/Chrome --url=https://clients2.google.com/cr/report --annotation=channel= --annotation=plat=OS X --annotation=prod=Chrome_Mac --annotation=ver=158.0.8127.108 --handshake-fd=5
intdgy             895   0.0  0.1 460913808  24592   ??  S     4:20PM   0:04.03 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper.app/Contents/MacOS/Code Helper --type=utility --utility-sub-type=network.mojom.NetworkService --lang=en-US --service-sandbox-type=network --user-data-dir=/Users/yourname/Library/Application Support/Code --standard-schemes=vscode-webview,vscode-file --enable-sandbox --secure-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --cors-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --fetch-schemes=vscode-webview,vscode-file,vscode-remote-resource,vscode-managed-remote-resource --service-worker-schemes=vscode-webview --code-cache-schemes=vscode-webview,vscode-file --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708989122997041 --seatbelt-client=29
intdgy             894   0.0  0.1 461327648  21232   ??  S     4:20PM   0:18.43 /Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper.app/Contents/MacOS/Code Helper --type=gpu-process --user-data-dir=/Users/yourname/Library/Application Support/Code --gpu-preferences=UAAAAAAAAAAgAQAEAAAAAAAAAAAAAGAAOAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAABgAAAAAAAAAGAAAAAAAAAAIAAAAAAAAAAgAAAAAAAAACAAAAAAAAAA= --shared-files --field-trial-handle=1718379636,r,11739696261131083795,9342921952398203709,262144 --enable-features=DocumentPolicyIncludeJSCallStacksInCrashReports,EarlyEstablishGpuChannel,EstablishGpuChannelAsync,PdfUseShowSaveFilePicker,ScreenCaptureKitPickerScreen,ScreenCaptureKitStreamPickerSonoma,UpdateCompositorMemoryPolicyOnScreenChange --disable-features=CalculateNativeWinOcclusion,DropInputEventsWhilePaintHolding,LocalNetworkAccessChecks,ScreenAIOCREnabled,SpareRendererForSitePerProcess,TimeoutHangingVideoCaptureStarts,TraceSiteInstanceGetProcessCreation --variations-seed-version --pseudonymization-salt-handle=1935764596,r,13444280741383673795,6206567872029387012,4 --trace-process-track-uuid=3190708988185955192 --seatbelt-client=29
intdgy             893   0.0  0.0 460413104   1536   ??  S     4:20PM   0:00.01 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/browser_crashpad_handler --no-periodic-tasks --monitor-self-annotation=ptype=crashpad-handler --database=/Users/yourname/Library/Application Support/Codex/Crashpad --annotation=plat=OS X --annotation=prod=ChatGPT_Mac --annotation=ver=157.0.8103.78 --handshake-fd=4
intdgy             891   0.0  0.0 460421488   1536   ??  S     4:20PM   0:00.01 /Applications/ChatGPT.app/Contents/Frameworks/Codex Framework.framework/Versions/157.0.8103.78/Helpers/browser_crashpad_handler --monitor-self --monitor-self-annotation=ptype=crashpad-handler --database=/Users/yourname/Library/Application Support/Codex/Crashpad --annotation=plat=OS X --annotation=prod=ChatGPT_Mac --annotation=ver=157.0.8103.78 --handshake-fd=5
intdgy             881   0.0  0.0 410951312   8080   ??  Ss    4:20PM   0:04.20 /System/Library/ExtensionKit/Extensions/WallpaperVideoExtension.appex/Contents/MacOS/WallpaperVideoExtension
_applepay          878   0.0  0.0 426933024   1824   ??  S     4:20PM   0:01.05 /usr/sbin/distnoted agent
intdgy             871   0.0  0.1 426978672  15792   ??  SN    4:20PM   0:05.26 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mdbulkimport -s mdworker-bundle -c MDSImporterBundleFinder -m com.apple.metadata.mdbulkimport
intdgy             870   0.0  0.0 410722640   2816   ??  S     4:20PM   0:02.14 /Library/Apple/System/Library/PrivateFrameworks/RemotePairing.framework/Versions/A/XPCServices/remotepairingd.xpc/Contents/MacOS/remotepairingd
intdgy             867   0.0  0.1 426978832  10512   ??  S     4:20PM   0:01.42 /System/Library/PrivateFrameworks/PassKitCore.framework/passd
intdgy             864   0.0  0.1 427023520  15088   ??  S     4:20PM   0:17.17 /usr/libexec/studentd
_driverkit         860   0.0  0.0 426851568    160   ??  Ss    4:20PM   0:00.01 /System/Library/DriverExtensions/IOUserBluetoothSerialDriver.dext/IOUserBluetoothSerialDriver com.apple.IOUserBluetoothSerialDriver 0x100000e7d com.apple.IOUserBluetoothSerialDriver
root               861   0.0  0.0 426968912   6256   ??  Ss    4:20PM   0:04.09 /usr/libexec/wifianalyticsd
_driverkit         859   0.0  0.0 426851568    160   ??  Ss    4:20PM   0:00.01 /System/Library/DriverExtensions/IOUserBluetoothSerialDriver.dext/IOUserBluetoothSerialDriver com.apple.IOUserBluetoothSerialDriver 0x100000e7b com.apple.IOUserBluetoothSerialDriver
_driverkit         858   0.0  0.0 426851568    160   ??  Ss    4:20PM   0:00.01 /System/Library/DriverExtensions/IOUserBluetoothSerialDriver.dext/IOUserBluetoothSerialDriver com.apple.IOUserBluetoothSerialDriver 0x100000e79 com.apple.IOUserBluetoothSerialDriver
_driverkit         857   0.0  0.0 426851568    160   ??  Ss    4:20PM   0:00.01 /System/Library/DriverExtensions/IOUserBluetoothSerialDriver.dext/IOUserBluetoothSerialDriver com.apple.IOUserBluetoothSerialDriver 0x100000e77 com.apple.IOUserBluetoothSerialDriver
intdgy             744   0.0  0.1 426987264  22720   ??  S     4:20PM   0:17.88 /System/Library/PrivateFrameworks/CoreDuetContext.framework/Resources/ContextStoreAgent
root               849   0.0  0.0 426941312   1200   ??  Ss    4:20PM   0:00.05 /System/Library/Frameworks/OpenGL.framework/Versions/A/Libraries/CVMServer
intdgy             841   0.0  0.1 426978944  13792   ??  Ss    4:20PM   0:00.15 /System/Applications/Books.app/Contents/PlugIns/BooksThumbnail.appex/Contents/MacOS/BooksThumbnail
intdgy             840   0.0  0.0 427186304   7392   ??  Ss    4:20PM   0:00.85 /System/Library/ExtensionKit/Extensions/AudiovisualThumbnailExtension.appex/Contents/MacOS/AudiovisualThumbnailExtension
intdgy             838   0.0  0.0 426999392   6176   ??  Ss    4:20PM   0:12.40 /System/Library/ExtensionKit/Extensions/ImageThumbnailExtension.appex/Contents/MacOS/ImageThumbnailExtension
intdgy             837   0.0  0.1 426945232  10864   ??  Ss    4:20PM   1:25.45 /System/Library/Frameworks/ExtensionFoundation.framework/Versions/A/XPCServices/extensionkitservice.xpc/Contents/MacOS/extensionkitservice
intdgy             833   0.0  0.1 427083072   8640   ??  S     4:20PM   0:00.18 /System/Cryptexes/App/usr/libexec/com.apple.Safari.History
intdgy             824   0.0  0.0 410763472    416 s000  S+    4:20PM   0:00.04 -zsh
root               820   0.0  0.0 410752944   1904 s000  Ss    4:20PM   0:00.02 login -pfl intdgy /bin/bash -c exec -la zsh /bin/zsh
intdgy             819   0.0  0.0 426923776   6480   ??  S     4:20PM   0:00.44 /usr/libexec/avconferenced
intdgy             818   0.0  0.0 426966656   2432   ??  S     4:20PM   0:00.03 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mdwrite
intdgy             817   0.0  0.0 426928416   3104   ??  S     4:20PM   0:00.43 /System/Library/PrivateFrameworks/MediaRemote.framework/Support/mediaremoteagent
intdgy             816   0.0  0.2 426999312  26752   ??  S     4:20PM   0:10.92 /System/Library/PrivateFrameworks/AssistantServices.framework/Versions/A/Support/assistantd
intdgy             813   0.0  0.1 426971632  12208   ??  S     4:20PM   0:00.75 /System/Library/PrivateFrameworks/CommerceKit.framework/Versions/A/Resources/commerce
intdgy             809   0.0  0.0 426966560   3568   ??  S     4:20PM   0:00.14 /System/Library/Image Capture/Support/icdd
intdgy             800   0.0  0.0 460518112   1648   ??  S     4:20PM   0:00.08 /Applications/Visual Studio Code.app/Contents/Frameworks/Electron Framework.framework/Helpers/chrome_crashpad_handler --no-rate-limit --monitor-self-annotation=ptype=crashpad-handler --database=/Users/yourname/Library/Application Support/Code/Crashpad --url=appcenter://code?aid=be71415d-3893-4ae5-b453-e537b9668a10&uid=5eb6128b-bb56-4110-8b7c-fbd7176cc58b&iid=5eb6128b-bb56-4110-8b7c-fbd7176cc58b&sid=5eb6128b-bb56-4110-8b7c-fbd7176cc58b --annotation=_companyName=Microsoft --annotation=_productName=VSCode --annotation=_version=1.148.0 --annotation=plat=OS X --annotation=prod=Electron --annotation=ver=43.8.10 --handshake-fd=17
intdgy             791   0.0  0.2 429863744  29312   ??  S     4:20PM   0:18.98 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/corespotlightd
intdgy             787   0.0  0.2 411752224  33472   ??  S     4:20PM   0:11.17 /System/Library/CoreServices/Spotlight.app/Contents/MacOS/Spotlight
intdgy             781   0.0  0.1 410589216   8736   ??  Ss    4:20PM   0:02.39 /System/Library/CoreServices/Dock.app/Contents/XPCServices/com.apple.dock.external.extra.arm64.xpc/Contents/MacOS/com.apple.dock.external.extra.arm64
intdgy             780   0.0  0.2 410939936  25568   ??  Ss    4:20PM   0:07.81 /System/Library/CoreServices/Dock.app/Contents/XPCServices/com.apple.dock.extra.xpc/Contents/MacOS/com.apple.dock.extra
intdgy             779   0.0  0.1 426968080   8848   ??  S     4:20PM   0:02.47 /System/Library/PrivateFrameworks/UserActivity.framework/Agents/useractivityd
intdgy             775   0.0  0.1 426976640  14672   ??  S     4:20PM   0:11.33 /System/Library/PrivateFrameworks/IMCore.framework/imagent.app/Contents/MacOS/imagent
intdgy             759   0.0  0.2 427034096  30240   ??  Ss    4:20PM   0:02.30 /System/Applications/News.app/Contents/PlugIns/NewsToday2.appex/Contents/MacOS/NewsToday2 -AppleLanguages ("en-US")
intdgy             756   0.0  0.1 427170048  11312   ??  Ss    4:20PM   0:01.53 /System/Applications/Calendar.app/Contents/PlugIns/CalendarWidgetExtension.appex/Contents/MacOS/CalendarWidgetExtension
intdgy             754   0.0  0.1 411333552  21520   ??  S     4:20PM   0:09.84 /System/Library/CoreServices/UIKitSystem.app/Contents/MacOS/UIKitSystem system_app_start
_gamecontrollerd   750   0.0  0.0 426933024   1824   ??  S     4:20PM   0:01.08 /usr/sbin/distnoted agent
intdgy             751   0.0  0.1 426990256  21040   ??  S     4:20PM   0:06.21 /System/Library/PrivateFrameworks/HomeKitDaemon.framework/Support/homed
intdgy             743   0.0  0.0 426967008   6288   ??  S     4:20PM   0:06.18 /System/Library/CoreServices/lockoutagent
intdgy             735   0.0  0.1 426994944  23648   ??  S     4:20PM   0:18.26 /usr/libexec/routined LAUNCHED_BY_LAUNCHD
intdgy             733   0.0  0.2 427272592  26496   ??  S     4:20PM   3:27.54 /System/Library/CoreServices/WiFiAgent.app/Contents/MacOS/WiFiAgent
root               731   0.0  0.1 426979696  13152   ??  Ss    4:20PM   0:43.59 /usr/libexec/gamepolicyd
intdgy             728   0.0  0.1 426980608  21248   ??  S     4:20PM   2:12.06 /System/Library/PrivateFrameworks/CacheDelete.framework/deleted
intdgy             719   0.0  0.0 426978352   5152   ??  S     4:20PM   0:00.47 /System/Library/PrivateFrameworks/AMPDevices.framework/Versions/A/Support/AMPDeviceDiscoveryAgent --launchd
root               716   0.0  0.0 426934304   1616   ??  Ss    4:20PM   0:00.04 automountd
intdgy             715   0.0  0.1 410532720   9184   ??  S     4:20PM   0:03.14 /System/Library/PrivateFrameworks/ViewBridge.framework/Versions/A/XPCServices/ViewBridgeAuxiliary.xpc/Contents/MacOS/ViewBridgeAuxiliary
intdgy             712   0.0  0.2 427196160  26896   ??  S     4:20PM   0:12.65 /System/Library/PrivateFrameworks/CoreSuggestions.framework/Versions/A/Support/suggestd
intdgy             707   0.0  0.1 411690400  19248   ??  S     4:20PM   0:09.19 /System/Library/CoreServices/WallpaperAgent.app/Contents/MacOS/WallpaperAgent
root               708   0.0  0.0 426967536   2928   ??  Ss    4:20PM   0:00.10 /System/Library/PrivateFrameworks/WirelessDiagnostics.framework/Support/awdd
intdgy             705   0.0  2.3 427504128 389040   ??  S     4:20PM   8:55.74 /System/Library/Frameworks/QuickLookThumbnailing.framework/Support/com.apple.quicklook.ThumbnailsAgent
intdgy             702   0.0  0.0 427000336   7408   ??  S     4:20PM   0:01.05 /System/Library/Frameworks/ApplicationServices.framework/Versions/A/Frameworks/ATS.framework/Versions/A/Support/fontworker
root               700   0.0  0.1 426979584  12112   ??  Ss    4:20PM   1:51.05 /usr/sbin/filecoordinationd
intdgy             697   0.0  0.4 412705616  66288   ??  S     4:20PM   2:20.73 /System/Library/CoreServices/Finder.app/Contents/MacOS/Finder
intdgy             695   0.0  0.1 427043776   9872   ??  S     4:20PM   0:39.59 /System/Library/Frameworks/ApplicationServices.framework/Frameworks/ATS.framework/Support/fontd
intdgy             694   0.0  0.1 411279296  15200   ??  S     4:20PM   0:03.37 /System/Library/CoreServices/SystemUIServer.app/Contents/MacOS/SystemUIServer
intdgy             693   0.0  0.3 412436960  49296   ??  S     4:20PM   1:49.74 /System/Library/CoreServices/ControlCenter.app/Contents/MacOS/ControlCenter
intdgy             691   0.0  0.1 426993936  15696   ??  S     4:20PM   0:05.79 /System/Library/PrivateFrameworks/FamilyCircle.framework/Versions/A/Resources/familycircled
intdgy             692   0.0  0.2 411884048  30704   ??  S     4:20PM   0:24.35 /System/Library/CoreServices/Dock.app/Contents/MacOS/Dock
_nearbyd           690   0.0  0.1 426977808   8784   ??  Ss    4:20PM   0:15.45 /usr/libexec/nearbyd
intdgy             689   0.0  0.1 412049728  24768   ??  S     4:20PM   0:20.87 /System/Applications/Calendar.app/Contents/MacOS/Calendar
intdgy             687   0.0  0.2 411669712  35264   ??  S     4:20PM   0:21.22 /System/Applications/Clock.app/Contents/MacOS/Clock
intdgy             685   0.0  0.2 412749648  29744   ??  S     4:20PM   0:47.59 /System/Library/CoreServices/NotificationCenter.app/Contents/MacOS/NotificationCenter
root               686   0.0  0.1 426973888  11184   ??  Ss    4:20PM   0:55.63 /usr/libexec/wifip2pd
intdgy             684   0.0  0.2 412120544  26592   ??  S     4:20PM   1:21.62 /System/Applications/System Settings.app/Contents/MacOS/System Settings
intdgy             681   0.0  0.6 1867547792 105408   ??  S     4:20PM   1:36.04 /Applications/Antigravity IDE.app/Contents/MacOS/Electron
root               680   0.0  0.0 426968304   3568   ??  S     4:20PM   0:00.44 /usr/sbin/systemstats --logger-helper /private/var/db/systemstats
intdgy             678   0.0  0.2 417183456  30544   ??  S     4:20PM   0:55.68 /Applications/Clash Verge.app/Contents/MacOS/clash-verge
intdgy             676   0.0  1.7 1927169920 284976   ??  S     4:20PM   8:59.95 /Applications/ChatGPT.app/Contents/MacOS/ChatGPT
intdgy             673   0.0  0.1 426968672   9760   ??  S     4:20PM   0:03.49 /System/Library/CoreServices/sharedfilelistd
intdgy             671   0.0  0.1 426980192  14000   ??  S     4:20PM   0:03.49 /usr/sbin/usernoted
intdgy             670   0.0  2.1 512316064 349296   ??  S     4:20PM  21:47.10 /Applications/Google Chrome.app/Contents/MacOS/Google Chrome
intdgy             668   0.0  0.1 427141168  16704   ??  S     4:20PM   0:04.18 /System/Library/CoreServices/CoreLocationAgent.app/Contents/MacOS/CoreLocationAgent
intdgy             667   0.0  0.2 412270080  28768   ??  S     4:20PM   0:12.23 /System/Applications/Utilities/Terminal.app/Contents/MacOS/Terminal
intdgy             666   0.0  0.3 427576160  50688   ??  S     4:20PM   0:38.52 /System/Applications/Messages.app/Contents/MacOS/Messages
intdgy             665   0.0  0.2 427396816  25264   ??  S     4:20PM   0:31.30 /usr/libexec/sharingd
intdgy             662   0.0  0.2 412234640  27120   ??  S     4:20PM   0:51.02 /System/Applications/QuickTime Player.app/Contents/MacOS/QuickTime Player
intdgy             660   0.0  0.0 426967168   6688   ??  S     4:20PM   0:17.91 /System/Library/Frameworks/LocalAuthentication.framework/Support/coreauthd
_ctkd              659   0.0  0.0 426933232   2432   ??  Ss    4:20PM   0:00.04 /System/Library/Frameworks/CryptoTokenKit.framework/ctkd -st
intdgy             656   0.0  0.1 426974016  10016   ??  S     4:20PM   0:01.22 /System/Library/PrivateFrameworks/StatusKit.framework/StatusKitAgent
intdgy             653   0.0  0.2 427022320  27648   ??  S     4:20PM   1:45.77 /System/Library/PrivateFrameworks/ChronoCore.framework/Support/chronod
intdgy             652   0.0  0.2 412465856  27184   ??  S     4:20PM   1:22.54 /System/Applications/Preview.app/Contents/MacOS/Preview
intdgy             650   0.0  0.1 426995424  17840   ??  S     4:20PM   0:07.22 /System/Library/PrivateFrameworks/TelephonyUtilities.framework/callservicesd
intdgy             648   0.0  0.0 426968432   8032   ??  S     4:20PM   0:01.83 /usr/libexec/bluetoothuserd
intdgy             647   0.0  0.1 426971488  14496   ??  S     4:20PM   0:02.56 /System/Library/CoreServices/audioaccessoryd
intdgy             645   0.0  0.1 427022416  16304   ??  S     4:20PM   0:18.71 /usr/libexec/nsurlsessiond
intdgy             643   0.0  0.1 426998144  19904   ??  S     4:20PM   0:14.48 /System/Library/PrivateFrameworks/IDS.framework/identityservicesd.app/Contents/MacOS/identityservicesd
intdgy             639   0.0  0.1 427065296  12592   ??  S     4:20PM   0:10.22 /System/Library/CoreServices/talagentd
_appleevents       632   0.0  0.0 426933024   1824   ??  S     4:20PM   0:01.06 /usr/sbin/distnoted agent
intdgy             637   0.0  0.1 426978096  16448   ??  S     4:20PM   0:07.68 /usr/libexec/rapportd
intdgy             635   0.0  0.1 426967824  13520   ??  S     4:20PM   0:28.88 /System/Library/PrivateFrameworks/BiomeStreams.framework/Support/BiomeAgent
_accessoryupdater   631   0.0  0.0 426933024   1824   ??  S     4:20PM   0:01.09 /usr/sbin/distnoted agent
intdgy             609   0.0  0.1 426967744   8656   ??  S     4:20PM   0:00.52 /usr/libexec/ContinuityCaptureAgent server
intdgy             624   0.0  0.1 426987648  15824   ??  S     4:20PM   0:18.85 /usr/libexec/secd
intdgy             621   0.0  0.1 426965696   8496   ??  S     4:20PM   0:31.76 /usr/libexec/containermanagerd --runmode=agent --user-container-mode=current --bundle-container-mode=proxy --system-container-mode=none
intdgy             617   0.0  0.1 426968800  13360   ??  S     4:20PM   2:13.40 /usr/libexec/triald
intdgy             615   0.0  0.1 426979968  14016   ??  S     4:20PM   0:33.50 /usr/libexec/lsd
intdgy             614   0.0  0.1 427010144  23232   ??  S     4:20PM   0:18.39 /System/Library/Frameworks/Accounts.framework/Versions/A/Support/accountsd
intdgy             612   0.0  0.1 426978096  11568   ??  S     4:20PM   0:01.07 /System/Library/PrivateFrameworks/UserNotificationsCore.framework/Support/usernotificationsd
intdgy             599   0.0  0.1 426969920  11712   ??  S     4:20PM   0:07.33 /usr/libexec/UserEventAgent (Aqua)
intdgy             606   0.0  0.1 412044992  13360   ??  S     4:20PM   0:54.40 /usr/sbin/universalaccessd launchd -s
intdgy             603   0.0  0.2 412072032  30816   ??  S     4:20PM   3:51.96 /System/Library/CoreServices/WindowManager.app/Contents/MacOS/WindowManager
intdgy             605   0.0  0.1 412277360  21264   ??  S     4:20PM   0:05.49 /System/Library/CoreServices/CoreServicesUIAgent.app/Contents/MacOS/CoreServicesUIAgent
intdgy             598   0.0  0.0 426936704   5696   ??  S     4:20PM   0:41.18 /usr/sbin/cfprefsd agent
intdgy             596   0.0  0.0 426933024   5584   ??  S     4:20PM   0:26.31 /usr/sbin/distnoted agent
root               593   0.0  0.0 426932736   3376   ??  Ss    4:20PM   8:27.87 /usr/libexec/sysmond
_spotlight         590   0.0  0.0 426933024   1840   ??  S     4:20PM   0:01.08 /usr/sbin/distnoted agent
_driverkit         589   0.0  0.0 426851696    144   ??  Ss    4:20PM   0:00.12 /System/Library/DriverExtensions/com.apple.AppleUserHIDDrivers.dext/com.apple.AppleUserHIDDrivers com.apple.driverkit.AppleUserHIDDrivers 0x100000d34 com.apple.AppleUserHIDDrivers
_driverkit         587   0.0  0.0 426851488    144   ??  Ss    4:20PM   0:00.01 /System/Library/DriverExtensions/com.apple.DriverKit-IOUserDockChannelSerial.dext/com.apple.DriverKit-IOUserDockChannelSerial com.apple.IOUserDockChannelSerial 0x100000d33 com.apple.DriverKit-IOUserDockChannelSerial
_nsurlsessiond     569   0.0  0.0 426933024   1840   ??  S     4:20PM   0:01.09 /usr/sbin/distnoted agent
_softwareupdate    551   0.0  0.0 426933024   1840   ??  S     4:20PM   0:01.13 /usr/sbin/distnoted agent
_oahd              552   0.0  0.0 426929008   1056   ??  Ss    4:20PM   0:00.04 /usr/libexec/rosetta/oahd
root               550   0.0  0.0 426934624   4336   ??  Ss    4:20PM   0:00.56 /System/Library/CoreServices/Software Update.app/Contents/Resources/suhelperd
_modelmanagerd     549   0.0  0.0 426990288   7360   ??  Ss    4:20PM   0:00.51 /usr/libexec/modelmanagerd
root               548   0.0  0.1 427004080  13456   ??  Ss    4:20PM   0:23.92 /usr/libexec/searchpartyd
root               545   0.0  0.0 410809520   3920   ??  Ss    4:20PM   0:25.94 /usr/libexec/audioclocksyncd
_appleevents       543   0.0  0.0 426967216   5296   ??  Ss    4:20PM   0:01.29 /System/Library/CoreServices/appleeventsd --server
root               541   0.0  0.0 426968544   7424   ??  Ss    4:20PM   0:04.00 /usr/sbin/WirelessRadioManagerd
_cmiodalassistants   535   0.0  0.0 426967120   4320   ??  Ss    4:20PM   0:00.14 /System/Library/Frameworks/CoreMediaIO.framework/Versions/A/Resources/UVCAssistant.systemextension/Contents/MacOS/UVCAssistant
_cmiodalassistants   534   0.0  0.0 426966656   6176   ??  Ss    4:20PM   0:03.59 /usr/libexec/cameracaptured
root               530   0.0  0.0 426929008   1328   ??  Ss    4:20PM   0:00.01 /usr/libexec/taskgated
root               524   0.0  0.0 35012052    256   ??  Ss    4:20PM   0:00.47 /Users/yourname/.config/clash/service/clash-core-service
root               523   0.0  0.0 411737360   6144   ??  Ss    4:20PM   0:11.67 /Library/PrivilegedHelperTools/io.github.clash-verge-rev.clash-verge-rev.service.bundle/Contents/MacOS/clash-verge-service
root               511   0.0  0.0 426969360   7600   ??  Ss    4:20PM   1:36.06 /System/Library/CoreServices/TimeMachine/backupd
_locationd         507   0.0  0.0 426933024   1840   ??  S     4:20PM   0:01.11 /usr/sbin/distnoted agent
root               483   0.0  0.1 426977376  11152   ??  Ss    4:20PM   0:57.86 /usr/libexec/syspolicyd
root               459   0.0  0.0 426967056   2832   ??  Ss    4:20PM   0:01.18 /usr/sbin/mDNSResponderHelper
root               452   0.0  0.0 426933056   4480   ??  Ss    4:20PM   0:02.00 /System/Library/Frameworks/Security.framework/Versions/A/XPCServices/com.apple.CodeSigningHelper.xpc/Contents/MacOS/com.apple.CodeSigningHelper
_windowserver      432   0.0  0.0 426933024   1824   ??  S     1Apr76   0:01.13 /usr/sbin/distnoted agent
_mdnsresponder     443   0.0  0.1 426979328  11328   ??  Ss    4:20PM   0:45.40 /usr/sbin/mDNSResponder
_biome             441   0.0  0.0 426967024   6480   ??  Ss    4:20PM   0:02.55 /System/Library/PrivateFrameworks/BiomeStreams.framework/Support/biomed
_networkd          431   0.0  0.1 426972688  12704   ??  Ss    1Apr76   0:32.99 /usr/libexec/symptomsd
root               426   0.0  0.0 426967536   5856   ??  Ss    1Apr76   0:06.14 /System/Library/PrivateFrameworks/SystemStatusServer.framework/Support/systemstatusd
root               425   0.0  0.0 426932704   2800   ??  Ss    1Apr76   0:00.02 /usr/libexec/ApplicationFirewall/socketfilterfw
_coreaudiod        420   0.0  0.0 426933024   1824   ??  S     1Apr76   0:01.13 /usr/sbin/distnoted agent
_cmiodalassistants   413   0.0  0.0 426933024   1824   ??  S     1Apr76   0:01.18 /usr/sbin/distnoted agent
root               422   0.0  0.0 426968176   4688   ??  Ss    1Apr76   0:02.83 /System/Library/Frameworks/Security.framework/Versions/A/XPCServices/authd.xpc/Contents/MacOS/authd
root               411   0.0  0.0 426933024   1888   ??  S     1Apr76   0:01.28 /usr/sbin/distnoted agent
root               412   0.0  0.0 426968496   4576   ??  Ss    1Apr76   0:00.23 /System/Library/Frameworks/SystemExtensions.framework/Versions/A/Helpers/sysextd
_nsurlsessiond     402   0.0  0.1 427014000   9360   ??  Ss    1Apr76   0:03.25 /usr/libexec/nsurlsessiond --privileged
_coreaudiod        395   0.0  0.1 426996320  17056   ??  Ss    1Apr76   4:45.38 /usr/sbin/coreaudiod
root               400   0.0  0.0 426932640   2688   ??  Ss    1Apr76   1:33.89 /usr/libexec/apfsd
_usbmuxd           353   0.0  0.0 426976928   2848   ??  Ss    1Apr76   0:00.18 /System/Library/PrivateFrameworks/MobileDevice.framework/Versions/A/Resources/usbmuxd -launchd
_timed             352   0.0  0.0 426967040   3472   ??  Ss    1Apr76   0:01.10 /usr/libexec/timed
_corespeechd       331   0.0  0.0 410672912   1584   ??  Ss    1Apr76   0:00.02 /System/Library/PrivateFrameworks/CoreSpeech.framework/corespeechd_system
_distnote          362   0.0  0.0 426933024   3184   ??  Ss    1Apr76   0:07.92 /usr/sbin/distnoted daemon
root               392   0.0  0.1 426980928  18000   ??  Ss    1Apr76   6:13.62 /usr/libexec/runningboardd
root               391   0.0  0.1 426973808  24912   ??  Ss    1Apr76  39:27.64 /usr/libexec/airportd
root               390   0.0  0.1 426977424  11136   ??  Ss    1Apr76   0:02.96 /usr/libexec/lsd runAsRoot
root               386   0.0  0.1 426976208  13376   ??  Ss    1Apr76   0:22.63 /System/Library/PrivateFrameworks/CoreDuetContext.framework/Resources/contextstored
root               388   0.0  0.0 426953984   4016   ??  Ss    1Apr76   0:01.99 /System/Library/CoreServices/coreservicesd
intdgy             385   0.0  0.1 411866144  19408   ??  Ss    1Apr76   0:32.90 /System/Library/CoreServices/loginwindow.app/Contents/MacOS/loginwindow console
root               381   0.0  0.0 426934032   5264   ??  Ss    1Apr76   0:44.55 /usr/sbin/cfprefsd daemon
root               323   0.0  0.0 426929040   2480   ??  Ss    1Apr76   0:00.02 /usr/libexec/IOMFB_bics_daemon
root               369   0.0  0.0 426932976   5232   ??  Ss    1Apr76   0:10.70 /usr/libexec/usermanagerd -t 15
root               360   0.0  0.1 426974320  14928   ??  Ss    1Apr76   1:03.35 /usr/libexec/dasd
root               317   0.0  0.1 426978512   9904   ??  Ss    1Apr76   0:04.16 /usr/sbin/systemstats --daemon
root               351   0.0  0.1 426995088  11424   ??  Ss    1Apr76   3:05.62 /System/Library/CoreServices/launchservicesd
root               376   0.0  0.0 426968368   6752   ??  Ss    1Apr76   0:00.42 /System/Library/Frameworks/CoreMediaIO.framework/Versions/A/Resources/com.apple.cmio.registerassistantservice
root               314   0.0  0.1 426972560  13248   ??  Ss    1Apr76   0:06.45 /System/Library/PrivateFrameworks/MediaRemote.framework/Support/mediaremoted
root               344   0.0  0.0 426933728   1632   ??  Ss    1Apr76   0:01.26 /usr/sbin/syslogd
root               374   0.0  0.1 426967056   9744   ??  Ss    1Apr76   1:16.40 /usr/libexec/corebrightnessd --launchd
root               337   0.0  0.1 427030688  24112   ??  Ss    1Apr76   2:43.92 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Support/mds
root               333   0.0  0.0 426933168   2624   ??  Ss    1Apr76   0:01.18 /usr/libexec/watchdogd
root               368   0.0  0.0 426933088   1680   ??  Ss    1Apr76   0:00.41 /usr/sbin/KernelEventAgent
root               327   0.0  0.0 426966704   2224   ??  Ss+   1Apr76   0:00.08 /usr/libexec/remoted
root               371   0.0  0.1 426990544  18944   ??  Ss    1Apr76   1:51.13 /usr/sbin/bluetoothd
root               375   0.0  0.1 426967632   8896   ??  Ss    1Apr76   0:03.64 /usr/libexec/AirPlayXPCHelper
root               359   0.0  0.0 426928976   2064   ??  Ss    1Apr76   0:00.03 autofsd
root               339   0.0  0.0 426970720   5056   ??  Ss    1Apr76   0:00.85 /usr/libexec/kernelmanagerd
root               354   0.0  0.0 426972240   6176   ??  Ss    1Apr76   0:19.10 /usr/sbin/securityd -i
root               340   0.0  0.0 426966576   6032   ??  Ss    1Apr76   0:04.49 /usr/libexec/diskarbitrationd
root               350   0.0  0.1 426971712  13520   ??  Ss    1Apr76   0:10.10 /System/Library/PrivateFrameworks/ApplePushService.framework/apsd
root               347   0.0  0.0 426966288   5552   ??  Ss    1Apr76   0:05.22 /usr/libexec/thermalmonitord
root               373   0.0  0.0 426969952   4848   ??  Ss    1Apr76   0:19.30 /usr/libexec/sandboxd
root               322   0.0  0.1 426968544   9792   ??  Ss    1Apr76   0:15.07 /System/Library/CoreServices/powerd.bundle/powerd
root               320   0.0  0.1 426972256  10688   ??  Ss    1Apr76   0:16.02 /usr/libexec/configd
root               366   0.0  0.0 426932592   3504   ??  Ss    1Apr76   0:00.16 /System/Library/CoreServices/logind
root              5512   0.0  0.0        0      0   ??  Z     9:50AM   0:00.00 <defunct>
root             42074   0.0  0.0        0      0   ??  Z    10:17PM   0:00.00 <defunct>
root             42038   0.0  0.0        0      0   ??  Z    10:17PM   0:00.00 <defunct>
root             41794   0.0  0.0        0      0   ??  Z    10:16PM   0:00.00 <defunct>
root             14700   0.0  0.0 410210208   1888   ??  R    11:05AM   0:00.00 ps aux
root             29653   0.0  0.0        0      0   ??  Z     8:55PM   0:00.00 <defunct>
intdgy           14674   0.0  0.3 1924000832  56160   ??  S    11:05AM   0:00.05 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2545 --launch-time-ticks=66594665585 --shared-files --metrics-shmem-handle=1752395122,r,18373387573023174822,17928496121914184188,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711371083377199 --seatbelt-client=43
intdgy           14670   0.0  0.7 1925980656 112736   ??  S    11:04AM   0:00.12 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2544 --launch-time-ticks=66592638295 --shared-files --metrics-shmem-handle=1752395122,r,10366997990812790623,7191737039187263396,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711370146335350 --seatbelt-client=43
intdgy           14669   0.0  0.6 1925947776  94480   ??  S    11:04AM   0:00.09 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --extension-process --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2543 --launch-time-ticks=66592562897 --shared-files --metrics-shmem-handle=1752395122,r,5418724081720839491,7479994416602986964,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711369209293501 --seatbelt-client=167
intdgy           14663   0.0  0.2 411146544  39712   ??  S    11:04AM   0:00.06 /System/Library/PrivateFrameworks/UniversalAccess.framework/Versions/A/Resources/AXVisualSupportAgent.app/Contents/MacOS/AXVisualSupportAgent launchd -s
intdgy           14625   0.0  0.2 426985168  27312   ??  S    11:04AM   0:00.06 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mdworker_shared -s mdworker -c MDSImporterWorker -m com.apple.mdworker.shared
intdgy           14622   0.0  0.6 1925997952 100848   ??  S    11:04AM   0:00.15 /Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/158.0.8127.108/Helpers/Google Chrome Helper (Aperitif Renderer).app/Contents/MacOS/Google Chrome Helper (Aperitif Renderer) --type=renderer --metrics-client-id=32492f16-348b-44af-93fa-f39910913393 --extension-process --origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors --lang=en-US --num-raster-threads=4 --enable-zero-copy --enable-gpu-memory-buffer-compositor-resources --enable-main-frame-before-activation --renderer-client-id=2542 --launch-time-ticks=66570243268 --shared-files --metrics-shmem-handle=1752395122,r,11104739234440200609,1184796300709333397,1572864 --field-trial-handle=1718379636,r,10607441906105644886,14697147877443847162,262144 --variations-seed-version=20261203-090044.161000-production --pseudonymization-salt-handle=1935764596,r,4512772946724064546,12529794577792280183,4 --trace-process-track-uuid=3190711368272251652 --seatbelt-client=167
intdgy           14613   0.0  0.2 426985168  26096   ??  S    11:04AM   0:00.06 /System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mdworker_shared -s mdworker -c MDSImporterWorker -m com.apple.mdworker.shared
intdgy           14337   0.0  0.2 427020992  33440   ??  S    11:03AM   0:00.26 /System/Library/PrivateFrameworks/AMPLibrary.framework/Versions/A/Support/AMPLibraryAgent --launchd
root             14032   0.0  0.0 426967568   6000   ??  Ss   11:00AM   0:00.07 /usr/libexec/findmybeaconingd
intdgy           13708   0.0  0.1 411307024   8816   ??  Ss   10:57AM   0:00.09 /opt/homebrew/Cellar/python@3.14/3.14.2/Frameworks/Python.framework/Versions/3.14/Resources/Python.app/Contents/MacOS/Python -Bu /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen24_25_pooled.py
intdgy           13709   0.0  0.0 410181264    704   ??  S    10:57AM   0:00.01 /usr/bin/caffeinate -i -m -s /opt/homebrew/opt/python@3.14/bin/python3.14 -Bu /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen24_25_pooled.py
intdgy           13614   0.0  0.1 426986896  19664   ??  S    10:56AM   0:00.41 /usr/libexec/remindd
intdgy           13613   0.0  0.0 426933088   3696   ??  Ss   10:56AM   0:00.07 /System/Library/Frameworks/ImageIO.framework/Versions/A/XPCServices/ImageIOXPCService.xpc/Contents/MacOS/ImageIOXPCService
_iconservices    13611   0.0  0.0 426966848   3200   ??  Ss   10:56AM   0:00.03 /System/Library/CoreServices/iconservicesd
intdgy           13609   0.0  0.0 426977840   6816   ??  S    10:56AM   0:00.04 /System/Library/CoreServices/iconservicesagent
intdgy           13593   0.0  0.0 426933504   4688   ??  S    10:56AM   0:00.02 /System/Library/Frameworks/FamilyControls.framework/Versions/A/FamilyControlsAgent
intdgy           13594   0.0  0.0 426934144   5632   ??  S    10:56AM   0:00.05 /System/Library/Frameworks/ManagedSettings.framework/Versions/A/ManagedSettingsAgent
intdgy           13592   0.0  0.0 426972640   7696   ??  S    10:56AM   0:00.11 /usr/libexec/dmd
intdgy           13591   0.0  0.2 426986672  26144   ??  S    10:56AM   0:00.36 /usr/libexec/knowledge-agent
intdgy           13590   0.0  0.2 426990112  26288   ??  S    10:56AM   0:00.56 /System/Library/PrivateFrameworks/ScreenTimeCore.framework/Versions/A/ScreenTimeAgent
intdgy           13378   0.0  0.1 426969808   8688   ??  Ss   10:56AM   0:00.22 /System/Library/PrivateFrameworks/IntelligencePlatformCompute.framework/Versions/A/XPCServices/IntelligencePlatformComputeService.xpc/Contents/MacOS/IntelligencePlatformComputeService
intdgy           13347   0.0  0.1 426971296   8400   ??  S    10:56AM   0:00.11 /usr/libexec/keyboardservicesd
intdgy           13051   0.0  0.1 426967424   8816   ??  S    10:55AM   0:00.11 /System/Library/PrivateFrameworks/CascadeSets.framework/Versions/A/XPCServices/SetStoreUpdateService.xpc/Contents/MacOS/SetStoreUpdateService
_locationd       13007   0.0  0.0 426965696   3120   ??  S    10:55AM   0:00.06 /usr/libexec/containermanagerd --runmode=agent --user-container-mode=current --bundle-container-mode=proxy --system-container-mode=none
_cmiodalassistants 13006   0.0  0.0 426965696   3120   ??  S    10:55AM   0:00.07 /usr/libexec/containermanagerd --runmode=agent --user-container-mode=current --bundle-container-mode=proxy --system-container-mode=none
_locationd       13005   0.0  0.0 426969136   6784   ??  S    10:55AM   0:00.13 /usr/libexec/trustd --agent
root             13004   0.0  0.0 426966848   3312   ??  Ss   10:55AM   0:00.05 /usr/libexec/trustdFileHelper
_cmiodalassistants 13003   0.0  0.0 426969136   6944   ??  S    10:55AM   0:00.12 /usr/libexec/trustd --agent
_locationd       13002   0.0  0.0 426933072   1776   ??  S    10:55AM   0:00.04 /usr/sbin/cfprefsd agent
_cmiodalassistants 13001   0.0  0.0 426933072   1776   ??  S    10:55AM   0:00.04 /usr/sbin/cfprefsd agent
_locationd       13000   0.0  0.0 426977888   6736   ??  S    10:55AM   0:00.06 /usr/libexec/secinitd
_locationd       12998   0.0  0.1 426969392  11984   ??  S    10:55AM   0:00.17 /System/Library/PrivateFrameworks/GeoServices.framework/Versions/A/XPCServices/com.apple.geod.xpc/Contents/MacOS/com.apple.geod
_cmiodalassistants 12999   0.0  0.0 426977888   6736   ??  S    10:55AM   0:00.06 /usr/libexec/secinitd
_cmiodalassistants 12997   0.0  0.1 426968832  10688   ??  S    10:55AM   0:00.08 /System/Library/PrivateFrameworks/GeoServices.framework/Versions/A/XPCServices/com.apple.geod.xpc/Contents/MacOS/com.apple.geod
root             12992   0.0  0.0 426933456   2752   ??  Ss   10:55AM   0:00.02 /usr/libexec/amfid
intdgy           12989   0.0  0.1 426969168  11328   ??  S    10:55AM   0:00.14 /System/Library/PrivateFrameworks/GeoServices.framework/Versions/A/XPCServices/com.apple.geod.xpc/Contents/MacOS/com.apple.geod
intdgy           12975   0.0  0.0 426966544   5424   ??  S    10:55AM   0:00.05 /System/Library/PrivateFrameworks/AssetCacheServices.framework/Versions/A/XPCServices/AssetCacheLocatorService.xpc/Contents/MacOS/AssetCacheLocatorService -a
intdgy           12963   0.0  0.1 426982976  11664   ??  S    10:55AM   0:00.24 /System/Library/PrivateFrameworks/MapsSync.framework/mapssyncd
intdgy           12954   0.0  0.1 426973520  10816   ??  S    10:55AM   0:00.12 /System/Library/PrivateFrameworks/IMDPersistence.framework/XPCServices/IMDPersistenceAgent.xpc/Contents/MacOS/IMDPersistenceAgent
```


## 附录 B　.rows 现场路径／字节／mtime／birthtime

| 绝对路径 | 字节 | mtime | birthtime |
|---|---|---|---|
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/pool/afk-gen20-train.rows | 170400000 | 2026-12-03T23:38:39.430642+08:00 | 2026-12-03T23:38:39.037785+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/pool/gen13-holdout20k.rows | 1206000 | 2026-12-02T22:04:10.455991+08:00 | 2026-12-02T22:04:10.450276+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/sample-train.rows | 161913552 | 2026-12-04T21:47:46.409325+08:00 | 2026-12-04T21:47:44.835359+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/sample-val.rows | 8390016 | 2026-12-04T21:47:46.415061+08:00 | 2026-12-04T21:47:44.835410+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/test64.rows | 1314816 | 2026-12-03T11:16:36.565538+08:00 | 2026-12-03T11:16:36.563719+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/val64.rows | 1277184 | 2026-12-03T11:16:36.563097+08:00 | 2026-12-03T11:16:36.560605+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-push/test-end16.rows | 229872 | 2026-12-04T10:22:51.337453+08:00 | 2026-12-04T10:22:51.333271+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-00.rows | 40481232 | 2026-12-04T18:13:41.870463+08:00 | 2026-12-04T18:13:41.559823+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-01.rows | 40991904 | 2026-12-04T18:51:17.635810+08:00 | 2026-12-04T18:51:17.320615+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-02.rows | 40295184 | 2026-12-04T19:28:54.518230+08:00 | 2026-12-04T19:28:54.191386+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-03.rows | 38243520 | 2026-12-04T20:06:13.040008+08:00 | 2026-12-04T20:06:12.775964+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/split-train.rows | 152082240 | 2026-12-04T20:06:14.346615+08:00 | 2026-12-04T20:06:13.356683+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/split-val.rows | 7929600 | 2026-12-04T20:06:14.350729+08:00 | 2026-12-04T20:06:13.356790+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/train.rows | 160011840 | 2026-12-04T20:06:13.234489+08:00 | 2026-12-04T20:06:13.060401+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-0.rows | 41024544 | 2026-12-05T00:15:49.179806+08:00 | 2026-12-05T00:15:48.769230+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-1.rows | 40988016 | 2026-12-05T00:53:28.587097+08:00 | 2026-12-05T00:53:28.092323+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-2.rows | 40869456 | 2026-12-05T01:31:07.708300+08:00 | 2026-12-05T01:31:07.340323+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-3.rows | 40752240 | 2026-12-05T02:08:21.003963+08:00 | 2026-12-05T02:08:20.479478+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-00.rows | 40385616 | 2026-12-05T00:15:50.119115+08:00 | 2026-12-05T00:15:49.620787+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-01.rows | 40349088 | 2026-12-05T00:53:29.355950+08:00 | 2026-12-05T00:53:28.987613+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-02.rows | 40230528 | 2026-12-05T01:31:08.490697+08:00 | 2026-12-05T01:31:08.109681+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-03.rows | 40114656 | 2026-12-05T02:08:21.804643+08:00 | 2026-12-05T02:08:21.412242+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/split-train.rows | 152919696 | 2026-12-05T02:08:24.453936+08:00 | 2026-12-05T02:08:22.909679+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/split-val.rows | 8160192 | 2026-12-05T02:08:24.455341+08:00 | 2026-12-05T02:08:22.909846+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/train.rows | 161079888 | 2026-12-05T02:08:22.795173+08:00 | 2026-12-05T02:08:21.810320+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-0.rows | 40761936 | 2026-12-05T02:58:20.088240+08:00 | 2026-12-05T02:58:19.750921+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-1.rows | 40697184 | 2026-12-05T03:36:00.576242+08:00 | 2026-12-05T03:36:00.198236+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-2.rows | 40786272 | 2026-12-05T04:13:42.992213+08:00 | 2026-12-05T04:13:42.627609+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-3.rows | 40564368 | 2026-12-05T04:50:52.170742+08:00 | 2026-12-05T04:50:51.833669+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-00.rows | 40124112 | 2026-12-05T02:58:20.809767+08:00 | 2026-12-05T02:58:20.523442+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-01.rows | 40058256 | 2026-12-05T03:36:01.447852+08:00 | 2026-12-05T03:36:01.043812+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-02.rows | 40147344 | 2026-12-05T04:13:43.799508+08:00 | 2026-12-05T04:13:43.420646+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-03.rows | 39958704 | 2026-12-05T04:50:52.970071+08:00 | 2026-12-05T04:50:52.600958+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/split-train.rows | 152254656 | 2026-12-05T04:50:54.767181+08:00 | 2026-12-05T04:50:53.663637+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/split-val.rows | 8033760 | 2026-12-05T04:50:54.761617+08:00 | 2026-12-05T04:50:53.663711+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/train.rows | 160288416 | 2026-12-05T04:50:53.548541+08:00 | 2026-12-05T04:50:53.088121+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-0.rows | 40671744 | 2026-12-05T05:58:43.267534+08:00 | 2026-12-05T05:58:42.793313+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-1.rows | 40691520 | 2026-12-05T06:36:24.556053+08:00 | 2026-12-05T06:36:24.136751+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-2.rows | 40747104 | 2026-12-05T07:14:06.778486+08:00 | 2026-12-05T07:14:06.354255+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-3.rows | 40658112 | 2026-12-05T07:51:14.281273+08:00 | 2026-12-05T07:51:13.721852+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-00.rows | 40032816 | 2026-12-05T05:58:44.139716+08:00 | 2026-12-05T05:58:43.716038+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-01.rows | 40052592 | 2026-12-05T06:36:25.414997+08:00 | 2026-12-05T06:36:25.000582+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-02.rows | 40108176 | 2026-12-05T07:14:07.660201+08:00 | 2026-12-05T07:14:07.236890+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-03.rows | 40019184 | 2026-12-05T07:51:15.253127+08:00 | 2026-12-05T07:51:14.749839+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/split-train.rows | 152328384 | 2026-12-05T07:51:18.105325+08:00 | 2026-12-05T07:51:16.658562+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/split-val.rows | 7884384 | 2026-12-05T07:51:18.098507+08:00 | 2026-12-05T07:51:16.658635+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/train.rows | 160212768 | 2026-12-05T07:51:16.551704+08:00 | 2026-12-05T07:51:15.410774+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-0.rows | 40659456 | 2026-12-05T09:02:13.009341+08:00 | 2026-12-05T09:02:12.613566+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-1.rows | 40689600 | 2026-12-05T09:39:56.488919+08:00 | 2026-12-05T09:39:56.100087+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-2.rows | 40970640 | 2026-12-05T10:17:42.406146+08:00 | 2026-12-05T10:17:42.021973+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-3.rows | 41037888 | 2026-12-05T10:54:44.095636+08:00 | 2026-12-05T10:54:43.734691+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-00.rows | 40020528 | 2026-12-05T09:02:14.186256+08:00 | 2026-12-05T09:02:13.476893+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-01.rows | 40050672 | 2026-12-05T09:39:57.607125+08:00 | 2026-12-05T09:39:56.953644+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-02.rows | 40331712 | 2026-12-05T10:17:43.277100+08:00 | 2026-12-05T10:17:42.857981+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-03.rows | 40398960 | 2026-12-05T10:54:45.153395+08:00 | 2026-12-05T10:54:44.557379+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/split-train.rows | 152739168 | 2026-12-05T10:54:48.539612+08:00 | 2026-12-05T10:54:46.616848+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/split-val.rows | 8062704 | 2026-12-05T10:54:48.540903+08:00 | 2026-12-05T10:54:46.616925+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/train.rows | 160801872 | 2026-12-05T10:54:46.512584+08:00 | 2026-12-05T10:54:45.161725+08:00 |

## 附录 C　七天源码、脚本、二进制与创建时间

| 绝对路径 | 字节 | mtime | birthtime |
|---|---|---|---|
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/__pycache__/gen15-sync-bench.cpython-314.pyc | 5635 | 2026-12-03T09:09:48.935252+08:00 | 2026-12-03T09:09:48.935209+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/ablation/engine.cpp | 8344 | 2026-11-28T15:20:10.720265+08:00 | 2026-11-28T15:20:10.720191+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/ablation/mixed | 193256 | 2026-11-28T15:20:12.534840+08:00 | 2026-11-28T15:20:12.534760+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/ablation/network.hpp | 3457 | 2026-11-28T15:20:10.717103+08:00 | 2026-11-28T15:20:10.717024+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-close-dialog | 34608 | 2026-12-03T13:17:16.315938+08:00 | 2026-12-03T13:17:16.315766+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen16-sampler | 124728 | 2026-12-03T13:54:26.156842+08:00 | 2026-12-03T13:54:26.156748+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-200ms-arena | 80104 | 2026-12-03T15:20:36.613273+08:00 | 2026-12-03T15:20:36.612771+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-200ms-arena.cpp | 11152 | 2026-12-03T15:20:35.086398+08:00 | 2026-12-03T15:20:35.086164+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-50ms-arena | 80104 | 2026-12-03T15:09:41.468908+08:00 | 2026-12-03T15:09:41.468657+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-50ms-arena.cpp | 11151 | 2026-12-03T15:09:40.077191+08:00 | 2026-12-03T15:09:40.076985+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-anchor-gen15-arena | 80112 | 2026-12-03T15:33:01.434639+08:00 | 2026-12-03T15:33:01.434564+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-anchor-gen15-arena.cpp | 11159 | 2026-12-03T15:33:00.271060+08:00 | 2026-12-03T15:32:58.051172+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-late-vs-merit-arena | 80112 | 2026-12-03T14:58:38.236429+08:00 | 2026-12-03T14:58:38.236370+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen17-late-vs-merit-arena.cpp | 11160 | 2026-12-03T14:58:36.760327+08:00 | 2026-12-03T14:58:36.760198+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-200ms-arena | 80104 | 2026-12-03T17:08:06.257847+08:00 | 2026-12-03T17:08:06.257761+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-200ms-arena.cpp | 11152 | 2026-12-03T17:08:04.943407+08:00 | 2026-12-03T17:08:04.943339+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-50ms-arena | 80104 | 2026-12-03T16:58:07.185013+08:00 | 2026-12-03T16:58:07.184931+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-50ms-arena.cpp | 11151 | 2026-12-03T16:58:06.217020+08:00 | 2026-12-03T16:57:58.201235+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-anchor-gen15-arena | 80112 | 2026-12-03T17:23:25.300804+08:00 | 2026-12-03T17:23:25.299672+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-anchor-gen15-arena.cpp | 11159 | 2026-12-03T17:23:23.862091+08:00 | 2026-12-03T17:23:23.862029+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-late-vs-merit-arena | 80112 | 2026-12-03T16:47:40.005503+08:00 | 2026-12-03T16:47:40.005266+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-gen18-late-vs-merit-arena.cpp | 11160 | 2026-12-03T16:47:38.464190+08:00 | 2026-12-03T16:47:38.464119+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-wdl15-b20-arena | 80096 | 2026-12-03T13:38:10.205267+08:00 | 2026-12-03T13:38:10.204968+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-wdl15-b20-arena.cpp | 11150 | 2026-12-03T13:38:07.208902+08:00 | 2026-12-03T13:38:07.208795+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-wdl15-formal-50ms-arena | 80104 | 2026-12-03T13:48:54.287449+08:00 | 2026-12-03T13:48:54.287354+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/afk-wdl15-formal-50ms-arena.cpp | 11158 | 2026-12-03T13:48:52.674361+08:00 | 2026-12-03T13:48:52.674236+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen18-s090-vs-ep1-arena | 80104 | 2026-12-03T18:35:37.927288+08:00 | 2026-12-03T18:35:37.927209+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen18-s090-vs-ep1-arena.cpp | 11158 | 2026-12-03T18:35:36.441286+08:00 | 2026-12-03T18:35:33.759130+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen19-armB-vs-armA-arena | 80112 | 2026-12-03T18:51:40.290456+08:00 | 2026-12-03T18:51:40.290376+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen19-armB-vs-armA-arena.cpp | 11159 | 2026-12-03T18:51:39.235735+08:00 | 2026-12-03T18:51:37.015640+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen19-formal-50ms-arena | 80104 | 2026-12-03T19:03:39.207798+08:00 | 2026-12-03T19:03:39.207717+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen19-formal-50ms-arena.cpp | 11158 | 2026-12-03T19:03:38.159167+08:00 | 2026-12-03T19:03:32.458669+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen20-formal-200ms-arena | 80112 | 2026-12-04T00:00:05.711873+08:00 | 2026-12-04T00:00:05.710036+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen20-formal-200ms-arena.cpp | 11159 | 2026-12-04T00:00:02.476924+08:00 | 2026-12-04T00:00:02.476689+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen20-formal-50ms-arena | 80104 | 2026-12-03T23:47:47.976997+08:00 | 2026-12-03T23:47:47.976882+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/agy-gen20-formal-50ms-arena.cpp | 11158 | 2026-12-03T23:47:46.590748+08:00 | 2026-12-03T23:47:43.321448+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/blunder-probe | 134368 | 2026-11-29T09:24:58.139508+08:00 | 2026-11-29T09:24:58.139416+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-focus | 190552 | 2026-11-29T13:58:34.835558+08:00 | 2026-11-29T13:58:34.835199+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-focus.cpp | 5228 | 2026-11-29T13:58:31.397865+08:00 | 2026-11-29T13:58:31.397645+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-formal-arena | 130848 | 2026-11-29T13:48:04.240855+08:00 | 2026-11-29T13:48:04.240658+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-formal-arena.cpp | 11149 | 2026-11-29T13:48:02.136246+08:00 | 2026-11-29T13:48:02.135955+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-measure-128 | 114016 | 2026-11-29T14:09:51.611049+08:00 | 2026-11-29T14:09:51.610986+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-measure-64 | 113856 | 2026-11-29T14:09:50.095035+08:00 | 2026-11-29T14:09:50.094957+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-opening-audit | 91424 | 2026-11-30T19:06:41.136854+08:00 | 2026-11-30T19:06:41.136794+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-opening-audit.cpp | 1583 | 2026-11-30T19:06:40.191191+08:00 | 2026-11-30T19:06:40.191109+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-parity-128 | 125680 | 2026-11-29T13:50:12.116817+08:00 | 2026-11-29T13:50:12.116648+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-parity-64 | 109168 | 2026-11-29T13:50:09.947699+08:00 | 2026-11-29T13:50:09.947518+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-prepare | 132576 | 2026-11-29T13:58:36.481235+08:00 | 2026-11-29T13:58:36.477650+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-release-profile.cpp | 2880 | 2026-11-29T14:09:47.994629+08:00 | 2026-11-29T14:09:47.994571+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-replay | 190336 | 2026-11-29T13:57:05.791384+08:00 | 2026-11-29T13:57:05.791195+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-replay.cpp | 5129 | 2026-11-29T13:57:01.584866+08:00 | 2026-11-29T13:57:01.584670+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-sampler | 190560 | 2026-11-29T13:45:43.773597+08:00 | 2026-11-29T13:45:43.773387+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-wide-check | 73376 | 2026-11-29T13:47:32.530071+08:00 | 2026-11-29T13:47:32.529521+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-wide-profile | 114016 | 2026-11-29T13:47:38.567850+08:00 | 2026-11-29T13:47:38.567555+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-wide-web | 120288 | 2026-11-29T13:47:42.207546+08:00 | 2026-11-29T13:47:42.207425+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-wide.dylib | 95552 | 2026-11-29T13:47:35.247853+08:00 | 2026-11-29T13:47:35.247696+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-width-gen7-initiative-network.hpp | 6306 | 2026-11-29T13:47:29.863437+08:00 | 2026-11-29T13:47:29.863375+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/clean-width-nnue-network.hpp | 4113 | 2026-11-29T13:47:29.863298+08:00 | 2026-11-29T13:47:29.863148+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/deep-teacher | 176944 | 2026-11-28T17:53:57.058091+08:00 | 2026-11-28T17:53:57.058009+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/fast-arena | 255288 | 2026-11-28T19:01:02.406671+08:00 | 2026-11-28T19:01:02.406254+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/fast-arena-original | 255288 | 2026-11-28T19:01:02.406671+08:00 | 2026-11-28T19:01:02.406671+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/fast-cache-check | 92496 | 2026-11-28T19:10:20.469114+08:00 | 2026-11-28T19:10:20.468894+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/fast-factory | 260288 | 2026-11-28T19:00:57.099037+08:00 | 2026-11-28T19:00:57.098759+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/fly-matches | 260408 | 2026-11-28T19:44:51.659965+08:00 | 2026-11-28T19:44:51.659616+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/fly-search-ab | 224136 | 2026-11-28T18:15:39.659118+08:00 | 2026-11-28T18:15:39.658299+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/fly-smp-profile | 235360 | 2026-11-28T19:01:06.892485+08:00 | 2026-11-28T19:01:06.889230+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/formation-audit | 132160 | 2026-11-28T19:01:03.652827+08:00 | 2026-11-28T19:01:03.652716+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/formation-match | 79456 | 2026-11-28T16:33:41.220091+08:00 | 2026-11-28T16:33:41.220038+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/formation-match-original | 79456 | 2026-11-28T16:33:41.220091+08:00 | 2026-11-28T16:33:41.220091+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/formation-parity | 140336 | 2026-11-28T16:33:43.629229+08:00 | 2026-11-28T16:33:43.629159+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/formation-tuning | 77936 | 2026-11-28T16:25:10.644003+08:00 | 2026-11-28T16:25:10.643951+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g18-vs-g15-200ms-arena | 80104 | 2026-12-04T08:53:05.744449+08:00 | 2026-12-04T08:53:05.744132+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g18-vs-g15-200ms-arena.cpp | 11158 | 2026-12-04T08:53:02.593667+08:00 | 2026-12-04T08:52:38.487924+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-g18-200ms-arena | 80112 | 2026-12-04T09:36:02.565380+08:00 | 2026-12-04T09:36:02.565095+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-g18-200ms-arena.cpp | 11164 | 2026-12-04T09:36:00.790250+08:00 | 2026-12-04T09:36:00.788952+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-g18-50ms-arena | 80112 | 2026-12-04T09:50:18.051871+08:00 | 2026-12-04T09:50:18.051754+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-g18-50ms-arena.cpp | 11163 | 2026-12-04T09:50:17.033281+08:00 | 2026-12-04T09:50:11.094438+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-wdl15-200ms-arena | 80112 | 2026-12-04T09:11:56.407267+08:00 | 2026-12-04T09:11:56.407140+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-wdl15-200ms-arena.cpp | 11166 | 2026-12-04T09:11:54.516501+08:00 | 2026-12-04T09:11:54.516164+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-wdl15-50ms-arena | 80112 | 2026-12-04T09:25:04.778468+08:00 | 2026-12-04T09:25:04.778365+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/g21p-g20-wdl05-vs-wdl15-50ms-arena.cpp | 11165 | 2026-12-04T09:25:03.207193+08:00 | 2026-12-04T09:25:03.207004+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen0 | 137976 | 2026-11-28T15:25:51.445355+08:00 | 2026-11-28T15:25:51.445144+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-200ms-arena | 80096 | 2026-12-02T08:19:21.416740+08:00 | 2026-12-02T08:19:21.415930+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-200ms-arena.cpp | 11148 | 2026-12-02T08:19:20.407525+08:00 | 2026-12-02T08:19:20.407455+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-200ms-opening-audit | 91432 | 2026-12-02T08:19:22.096534+08:00 | 2026-12-02T08:19:22.096139+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-200ms-opening-audit.cpp | 1698 | 2026-12-02T08:19:21.421543+08:00 | 2026-12-02T08:19:21.421479+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-formal-arena | 80096 | 2026-12-02T08:19:19.818436+08:00 | 2026-12-02T08:19:19.818368+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-formal-arena.cpp | 11149 | 2026-12-02T08:19:18.594048+08:00 | 2026-12-02T08:19:09.221645+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-formal-opening-audit | 91432 | 2026-12-02T08:19:20.399236+08:00 | 2026-12-02T08:19:20.398860+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-formal-opening-audit.cpp | 1700 | 2026-12-02T08:19:19.822561+08:00 | 2026-12-02T08:19:19.822515+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-prepare | 62848 | 2026-12-01T19:28:13.775387+08:00 | 2026-12-01T19:28:13.774972+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10-sampler | 103504 | 2026-12-01T19:28:12.808861+08:00 | 2026-12-01T19:28:12.808498+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10b-check | 73280 | 2026-12-02T08:11:45.158707+08:00 | 2026-12-02T08:11:45.158626+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10b-gen7-initiative-network.hpp | 5461 | 2026-12-02T08:11:42.665730+08:00 | 2026-12-02T08:11:42.665595+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10b-nnue-network.hpp | 4225 | 2026-12-02T08:11:42.665547+08:00 | 2026-12-02T08:11:42.665400+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10b-parity | 57168 | 2026-12-02T08:11:49.665416+08:00 | 2026-12-02T08:11:49.665356+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10b-profile | 113856 | 2026-12-02T08:11:48.326353+08:00 | 2026-12-02T08:11:48.326284+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen10b.dylib | 95440 | 2026-12-02T08:11:46.603564+08:00 | 2026-12-02T08:11:46.603495+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-200ms-arena | 80096 | 2026-12-02T12:10:14.198287+08:00 | 2026-12-02T12:10:14.198187+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-200ms-arena.cpp | 11148 | 2026-12-02T12:10:13.007627+08:00 | 2026-12-02T12:10:13.007442+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-formal-arena | 80096 | 2026-12-02T12:10:12.394947+08:00 | 2026-12-02T12:10:12.394857+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-formal-arena.cpp | 11149 | 2026-12-02T12:10:11.204710+08:00 | 2026-12-02T12:10:11.204621+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-hash-helper | 91424 | 2026-12-02T12:10:14.927801+08:00 | 2026-12-02T12:10:14.927649+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-hash-helper.cpp | 1698 | 2026-12-02T12:10:14.204561+08:00 | 2026-12-02T10:16:06.937511+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-sampler | 103504 | 2026-12-02T10:33:26.508373+08:00 | 2026-12-02T10:33:26.508214+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-step0-200ms-arena | 80104 | 2026-12-02T10:16:12.034457+08:00 | 2026-12-02T10:16:12.034170+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-step0-200ms-arena.cpp | 11154 | 2026-12-02T10:16:10.673313+08:00 | 2026-12-02T10:16:10.673246+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-step0-50ms-arena | 80104 | 2026-12-02T10:16:09.821177+08:00 | 2026-12-02T10:16:09.821109+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11-step0-50ms-arena.cpp | 11153 | 2026-12-02T10:16:08.751778+08:00 | 2026-12-02T10:16:08.751714+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1-check | 73280 | 2026-12-02T13:02:14.462983+08:00 | 2026-12-02T13:02:14.462907+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1-gen7-initiative-network.hpp | 5455 | 2026-12-02T13:02:12.110522+08:00 | 2026-12-02T11:53:59.360997+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1-nnue-network.hpp | 3707 | 2026-12-02T13:02:12.110281+08:00 | 2026-12-02T11:53:59.360433+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1-parity | 57168 | 2026-12-02T13:02:19.054185+08:00 | 2026-12-02T13:02:19.054103+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1-profile | 113856 | 2026-12-02T13:02:17.727735+08:00 | 2026-12-02T13:02:17.727668+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1-web | 120136 | 2026-12-02T13:02:20.934212+08:00 | 2026-12-02T13:02:20.934108+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b1.dylib | 95440 | 2026-12-02T13:02:16.010125+08:00 | 2026-12-02T13:02:16.010034+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b2-check | 73376 | 2026-12-02T11:54:11.011170+08:00 | 2026-12-02T11:54:11.011081+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b2-gen7-initiative-network.hpp | 5493 | 2026-12-02T11:54:09.175050+08:00 | 2026-12-02T11:54:09.174951+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b2-nnue-network.hpp | 5376 | 2026-12-02T11:54:09.174843+08:00 | 2026-12-02T11:54:09.174645+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b2-parity | 57168 | 2026-12-02T11:54:16.526917+08:00 | 2026-12-02T11:54:16.526821+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b2-profile | 113856 | 2026-12-02T11:54:14.812517+08:00 | 2026-12-02T11:54:14.812358+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen11b2.dylib | 95440 | 2026-12-02T11:54:12.498179+08:00 | 2026-12-02T11:54:12.498079+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-200ms-arena | 80096 | 2026-12-02T15:31:49.406708+08:00 | 2026-12-02T15:31:49.406615+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-200ms-arena.cpp | 11148 | 2026-12-02T15:31:48.224809+08:00 | 2026-12-02T15:31:48.224735+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-formal-arena | 80096 | 2026-12-02T15:31:47.524576+08:00 | 2026-12-02T15:31:47.524422+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-formal-arena.cpp | 11149 | 2026-12-02T15:31:46.270889+08:00 | 2026-12-02T15:31:46.270793+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-hash-helper | 91424 | 2026-12-02T15:31:50.011513+08:00 | 2026-12-02T15:31:50.011424+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-hash-helper.cpp | 1698 | 2026-12-02T15:31:49.411838+08:00 | 2026-12-02T15:31:41.459289+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-sampler | 124488 | 2026-12-03T09:08:56.088032+08:00 | 2026-12-03T09:08:56.087811+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12-sampler.pre-checkpoint | 103648 | 2026-12-03T07:40:08.951760+08:00 | 2026-12-03T07:40:08.951694+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12c1-check | 73328 | 2026-12-02T15:28:19.541164+08:00 | 2026-12-02T15:28:19.541007+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12c1-gen7-initiative-network.hpp | 5636 | 2026-12-02T15:28:17.717545+08:00 | 2026-12-02T15:28:17.717489+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12c1-nnue-network.hpp | 3711 | 2026-12-02T15:28:17.717439+08:00 | 2026-12-02T15:28:17.717359+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12c1-parity | 57216 | 2026-12-02T15:28:23.543528+08:00 | 2026-12-02T15:28:23.543452+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12c1-profile | 113904 | 2026-12-02T15:28:22.385497+08:00 | 2026-12-02T15:28:22.385399+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12c1.dylib | 95488 | 2026-12-02T15:28:20.789714+08:00 | 2026-12-02T15:28:20.789500+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12full-200ms-arena | 80104 | 2026-12-02T18:26:22.664276+08:00 | 2026-12-02T18:26:22.664033+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12full-200ms-arena.cpp | 11152 | 2026-12-02T18:26:21.652987+08:00 | 2026-12-02T18:26:21.652711+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12full-formal-arena | 80104 | 2026-12-02T18:26:21.107059+08:00 | 2026-12-02T18:26:21.106144+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12full-formal-arena.cpp | 11153 | 2026-12-02T18:26:20.105777+08:00 | 2026-12-02T18:26:20.105557+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12full-hash-helper | 91432 | 2026-12-02T18:26:23.305024+08:00 | 2026-12-02T18:26:23.303878+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen12full-hash-helper.cpp | 1703 | 2026-12-02T18:26:22.667946+08:00 | 2026-12-02T18:26:15.096874+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s-check | 73280 | 2026-12-02T22:07:07.267198+08:00 | 2026-12-02T22:07:07.266455+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s-gen7-initiative-network.hpp | 5451 | 2026-12-02T22:07:05.229181+08:00 | 2026-12-02T22:07:05.229113+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s-nnue-network.hpp | 3979 | 2026-12-02T22:07:05.228914+08:00 | 2026-12-02T22:07:05.228820+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s-parity | 57168 | 2026-12-02T22:07:11.786390+08:00 | 2026-12-02T22:07:11.786119+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s-profile | 113856 | 2026-12-02T22:07:10.534036+08:00 | 2026-12-02T22:07:10.533974+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s-sampler | 124488 | 2026-12-03T09:09:15.788527+08:00 | 2026-12-03T09:09:15.788376+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s-web | 120136 | 2026-12-02T22:07:15.487170+08:00 | 2026-12-02T22:07:15.487084+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen13s.dylib | 95440 | 2026-12-02T22:07:08.739468+08:00 | 2026-12-02T22:07:08.739370+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen15-check-recovery.py | 3998 | 2026-12-03T09:09:48.863304+08:00 | 2026-12-03T09:05:16.248027+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen15-depth-probe | 195712 | 2026-12-03T09:02:39.004910+08:00 | 2026-12-03T09:02:39.004598+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen15-publish-test.py | 2257 | 2026-12-03T09:07:56.001137+08:00 | 2026-12-03T09:07:55.999148+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen15-sync-bench.py | 3026 | 2026-12-03T09:09:48.862913+08:00 | 2026-12-03T09:00:50.944849+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-b20-hinge-B6-50ms-arena | 80112 | 2026-12-03T12:59:48.320978+08:00 | 2026-12-03T12:59:48.320897+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-b20-hinge-B6-50ms-arena.cpp | 11160 | 2026-12-03T12:59:47.343331+08:00 | 2026-12-03T12:55:47.865227+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-b20-hinge-gen15-200ms-arena | 80112 | 2026-12-03T13:15:42.616417+08:00 | 2026-12-03T13:15:42.616076+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-b20-hinge-gen15-200ms-arena.cpp | 11164 | 2026-12-03T13:15:40.168886+08:00 | 2026-12-03T13:15:40.168296+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-b20-hinge-gen15-50ms-arena | 80112 | 2026-12-03T13:10:30.362157+08:00 | 2026-12-03T13:10:30.362001+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-b20-hinge-gen15-50ms-arena.cpp | 11163 | 2026-12-03T13:10:28.518233+08:00 | 2026-12-03T13:10:28.518074+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-boundary-probe | 138920 | 2026-12-03T09:22:01.736482+08:00 | 2026-12-03T09:22:01.736212+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-endgame | 59824 | 2026-12-03T11:33:47.104567+08:00 | 2026-12-03T11:33:47.104459+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-wall-B-vs-A-200ms-arena | 80112 | 2026-12-03T11:44:43.736699+08:00 | 2026-12-03T11:44:43.736416+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-wall-B-vs-A-200ms-arena.cpp | 11160 | 2026-12-03T11:44:42.165897+08:00 | 2026-12-03T11:44:42.165373+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-wall-B-vs-A-50ms-arena | 80112 | 2026-12-03T11:33:48.160723+08:00 | 2026-12-03T11:33:48.160352+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-wall-B-vs-A-50ms-arena.cpp | 11159 | 2026-12-03T11:33:47.109357+08:00 | 2026-12-03T11:33:47.109051+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen16-wall-sampler | 124480 | 2026-12-03T09:22:03.533201+08:00 | 2026-12-03T09:22:03.532938+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen19-book-audit | 136720 | 2026-12-03T19:11:25.987884+08:00 | 2026-12-03T19:11:25.987723+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen19-forensics | 227968 | 2026-12-04T08:48:31.528519+08:00 | 2026-12-04T08:48:31.528428+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep10-screen-50ms-arena | 80112 | 2026-12-04T23:01:49.317380+08:00 | 2026-12-04T23:01:49.315778+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep10-screen-50ms-arena.cpp | 11166 | 2026-12-04T23:01:48.359466+08:00 | 2026-12-04T23:01:34.649105+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep15-screen-50ms-arena | 80112 | 2026-12-04T23:08:46.648449+08:00 | 2026-12-04T23:08:46.648382+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep15-screen-50ms-arena.cpp | 11166 | 2026-12-04T23:08:45.695121+08:00 | 2026-12-04T23:08:34.712077+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep6-formal-200ms-arena | 80112 | 2026-12-04T23:25:52.975641+08:00 | 2026-12-04T23:25:52.975547+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep6-formal-200ms-arena.cpp | 11166 | 2026-12-04T23:25:51.325232+08:00 | 2026-12-04T23:25:51.325027+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep6-formal-50ms-arena | 80112 | 2026-12-04T23:14:36.562908+08:00 | 2026-12-04T23:14:36.562675+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep6-formal-50ms-arena.cpp | 11165 | 2026-12-04T23:14:35.541309+08:00 | 2026-12-04T23:14:30.366605+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep6-screen-50ms-arena | 80112 | 2026-12-04T22:56:28.085885+08:00 | 2026-12-04T22:56:28.085775+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-cosine-ep6-screen-50ms-arena.cpp | 11165 | 2026-12-04T22:56:26.504436+08:00 | 2026-12-04T22:56:26.504127+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen21-sampler | 104400 | 2026-12-04T08:51:24.518224+08:00 | 2026-12-04T08:51:24.518095+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen4-arena | 224136 | 2026-11-28T18:15:39.651676+08:00 | 2026-11-28T18:15:39.651260+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen4-check | 194008 | 2026-11-28T19:00:58.854810+08:00 | 2026-11-28T19:00:58.854678+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-arena | 322856 | 2026-11-28T22:38:54.186725+08:00 | 2026-11-28T22:38:54.183055+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-check | 125032 | 2026-11-28T22:32:53.649689+08:00 | 2026-11-28T22:32:53.649245+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-check-128 | 125040 | 2026-11-28T23:20:51.101221+08:00 | 2026-11-28T23:20:51.100979+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-factory | 260288 | 2026-11-28T22:26:03.795265+08:00 | 2026-11-28T22:26:03.795013+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-matches | 120192 | 2026-11-28T22:38:54.697102+08:00 | 2026-11-28T22:38:54.696993+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-profile | 117072 | 2026-11-28T22:39:39.832815+08:00 | 2026-11-28T22:39:39.832729+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-profile-128 | 117072 | 2026-11-28T23:20:51.426831+08:00 | 2026-11-28T23:20:51.426761+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen6-web | 123304 | 2026-11-29T10:23:14.151496+08:00 | 2026-11-29T10:23:14.151426+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-arena | 415016 | 2026-11-29T01:17:03.595582+08:00 | 2026-11-29T01:17:03.595152+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-exchange-check | 106240 | 2026-11-29T01:28:19.878659+08:00 | 2026-11-29T01:28:19.877882+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-factory | 415456 | 2026-11-29T01:21:18.884672+08:00 | 2026-11-29T01:21:18.884080+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-net-arena | 581936 | 2026-11-29T01:22:49.936009+08:00 | 2026-11-29T01:22:49.935679+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-net-check | 108592 | 2026-11-29T01:23:28.154810+08:00 | 2026-11-29T01:23:28.154411+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-net-matches | 249120 | 2026-11-29T01:27:42.903993+08:00 | 2026-11-29T01:27:42.903101+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-net-profile | 245392 | 2026-11-29T01:22:44.849821+08:00 | 2026-11-29T01:22:44.849499+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-net-web | 267968 | 2026-11-29T01:22:55.491209+08:00 | 2026-11-29T01:22:55.490937+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7-profile | 395008 | 2026-11-29T01:17:03.507796+08:00 | 2026-11-29T01:17:03.507409+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-arena | 467736 | 2026-11-29T01:50:51.741441+08:00 | 2026-11-29T01:50:51.741219+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-arena-original | 467736 | 2026-11-29T01:50:51.741441+08:00 | 2026-11-29T01:50:51.741441+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-cache-profile | 131104 | 2026-11-29T09:19:27.634677+08:00 | 2026-11-29T09:19:27.634603+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-check | 125256 | 2026-11-29T09:21:27.143247+08:00 | 2026-11-29T09:21:27.143164+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-fused-profile | 113856 | 2026-11-29T09:17:06.674170+08:00 | 2026-11-29T09:17:06.674106+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-matches | 117968 | 2026-11-29T01:50:50.918253+08:00 | 2026-11-29T01:50:50.917822+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-profile | 113936 | 2026-11-29T01:50:42.719861+08:00 | 2026-11-29T01:50:42.719700+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-web | 120136 | 2026-11-29T11:20:29.478500+08:00 | 2026-11-29T11:20:29.478396+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen7i-web-original | 120200 | 2026-11-29T03:55:54.186671+08:00 | 2026-11-29T03:55:54.186671+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-arena | 215432 | 2026-11-29T02:31:26.859054+08:00 | 2026-11-29T02:31:26.858025+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-caps | 139800 | 2026-11-29T02:18:20.053964+08:00 | 2026-11-29T02:18:20.053726+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-corner-check | 88160 | 2026-11-29T02:44:40.976214+08:00 | 2026-11-29T02:44:40.975744+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-flag-check | 107536 | 2026-11-29T02:40:48.333836+08:00 | 2026-11-29T02:40:48.333609+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-holdout | 198112 | 2026-11-29T02:57:08.318483+08:00 | 2026-11-29T02:57:08.318139+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-prepare | 109760 | 2026-11-29T03:24:08.137905+08:00 | 2026-11-29T03:24:08.137386+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-replay | 110840 | 2026-11-29T02:22:21.439434+08:00 | 2026-11-29T02:22:21.436547+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-rescore | 116464 | 2026-11-29T02:56:30.167846+08:00 | 2026-11-29T02:56:30.167682+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8-search-trial | 162880 | 2026-11-29T02:17:20.450224+08:00 | 2026-11-29T02:17:20.450010+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8f-legacy | 503488 | 2026-11-29T02:39:08.401023+08:00 | 2026-11-29T02:39:08.400353+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8f-matches | 154032 | 2026-11-29T02:39:26.254326+08:00 | 2026-11-29T02:39:26.254068+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8f-profile | 150000 | 2026-11-29T02:39:17.581095+08:00 | 2026-11-29T02:39:17.580858+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8f-rescore | 152496 | 2026-11-29T02:53:42.173885+08:00 | 2026-11-29T02:53:42.173668+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8f-web | 156120 | 2026-11-29T02:39:33.709336+08:00 | 2026-11-29T02:39:33.709109+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8p-arena | 240184 | 2026-11-29T03:27:58.062897+08:00 | 2026-11-29T03:27:58.062720+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8p-check | 107160 | 2026-11-29T03:27:53.986693+08:00 | 2026-11-29T03:27:53.986301+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8p-legacy | 440192 | 2026-11-29T03:28:06.280008+08:00 | 2026-11-29T03:28:06.277913+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8p-matches | 89408 | 2026-11-29T03:27:51.939533+08:00 | 2026-11-29T03:27:51.939337+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8p-profile | 85440 | 2026-11-29T03:28:08.933491+08:00 | 2026-11-29T03:28:08.933319+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen8p-web | 91784 | 2026-11-29T10:23:15.584510+08:00 | 2026-11-29T10:23:15.584442+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-formal-arena | 80096 | 2026-11-30T19:58:12.952411+08:00 | 2026-11-30T19:58:12.952012+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-formal-arena.cpp | 11148 | 2026-11-30T19:58:02.796248+08:00 | 2026-11-30T19:58:02.795977+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-opening-audit | 91424 | 2026-11-30T19:58:18.049893+08:00 | 2026-11-30T19:58:18.049268+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-opening-audit.cpp | 1582 | 2026-11-30T19:58:12.981320+08:00 | 2026-11-30T19:58:12.980988+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-parity-128 | 57264 | 2026-11-30T19:20:58.063909+08:00 | 2026-11-30T19:20:58.063820+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-parity-64 | 57168 | 2026-11-30T19:20:55.947508+08:00 | 2026-11-30T19:20:55.947417+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-parity.cpp | 1870 | 2026-11-30T19:20:53.587365+08:00 | 2026-11-30T19:20:47.103075+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-prepare | 132576 | 2026-11-30T19:19:46.998682+08:00 | 2026-11-30T19:19:46.998621+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gen9-sampler | 190560 | 2026-11-30T19:19:46.153703+08:00 | 2026-11-30T19:19:46.153518+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-forensics | 228368 | 2026-12-04T11:26:30.500812+08:00 | 2026-12-04T11:26:30.500353+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16-check | 73288 | 2026-12-04T17:03:08.910048+08:00 | 2026-12-04T17:03:08.909999+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16-gen7-initiative-network.hpp | 5455 | 2026-12-04T17:03:05.600374+08:00 | 2026-12-04T17:03:05.600326+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16-legacy-sampler | 124736 | 2026-12-04T17:03:07.710345+08:00 | 2026-12-04T17:03:07.710275+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16-nnue-network.hpp | 3708 | 2026-12-04T17:03:05.600292+08:00 | 2026-12-04T17:03:05.600255+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16-parity | 57176 | 2026-12-04T17:03:10.002634+08:00 | 2026-12-04T17:03:10.002576+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16-profile | 113864 | 2026-12-04T17:03:11.597394+08:00 | 2026-12-04T17:03:11.597324+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16-web | 120152 | 2026-12-04T17:03:14.462312+08:00 | 2026-12-04T17:03:14.462247+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h16.dylib | 95448 | 2026-12-04T17:03:12.837058+08:00 | 2026-12-04T17:03:12.837010+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32-check | 73288 | 2026-12-04T17:02:26.958398+08:00 | 2026-12-04T17:02:26.958349+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32-gen7-initiative-network.hpp | 5455 | 2026-12-04T17:02:23.363782+08:00 | 2026-12-04T17:02:23.360954+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32-legacy-sampler | 124736 | 2026-12-04T17:02:25.752083+08:00 | 2026-12-04T17:02:25.752001+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32-nnue-network.hpp | 3708 | 2026-12-04T17:02:23.360912+08:00 | 2026-12-04T17:02:23.357245+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32-parity | 57176 | 2026-12-04T17:02:28.110107+08:00 | 2026-12-04T17:02:28.110044+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32-profile | 113864 | 2026-12-04T17:02:29.815676+08:00 | 2026-12-04T17:02:29.815606+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32-web | 120152 | 2026-12-04T17:02:33.394100+08:00 | 2026-12-04T17:02:33.394023+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h32.dylib | 95448 | 2026-12-04T17:02:31.276217+08:00 | 2026-12-04T17:02:31.276016+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/golden-h8-sampler | 135720 | 2026-12-04T17:35:23.333956+08:00 | 2026-12-04T17:35:23.333886+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-200-arena | 80096 | 2026-12-04T20:31:00.904693+08:00 | 2026-12-04T20:31:00.904465+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-200-arena.cpp | 11150 | 2026-12-04T20:30:59.311821+08:00 | 2026-12-04T20:30:59.311648+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-50-arena | 80096 | 2026-12-04T20:19:59.473701+08:00 | 2026-12-04T20:19:59.473618+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-50-arena.cpp | 11149 | 2026-12-04T20:19:58.358616+08:00 | 2026-12-04T20:19:48.046710+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-anchor15-arena | 80104 | 2026-12-04T20:46:00.552331+08:00 | 2026-12-04T20:46:00.552213+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-anchor15-arena.cpp | 11155 | 2026-12-04T20:45:59.523954+08:00 | 2026-12-04T20:45:54.155094+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-ep3-vs-ep1-arena | 80104 | 2026-12-04T20:07:40.865886+08:00 | 2026-12-04T20:07:40.865586+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-gen21-ep3-vs-ep1-arena.cpp | 11157 | 2026-12-04T20:07:39.377395+08:00 | 2026-12-04T20:07:39.377338+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-wide-h16-200-arena | 80104 | 2026-12-04T17:20:14.274098+08:00 | 2026-12-04T17:20:14.274017+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-wide-h16-200-arena.cpp | 11153 | 2026-12-04T17:20:12.309716+08:00 | 2026-12-04T17:20:12.309489+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-wide-h16-50-arena | 80104 | 2026-12-04T17:09:09.583979+08:00 | 2026-12-04T17:09:09.583918+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/gv2-wide-h16-50-arena.cpp | 11152 | 2026-12-04T17:09:08.012761+08:00 | 2026-12-04T17:09:08.012723+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-b4-check | 73552 | 2026-12-01T18:38:27.244142+08:00 | 2026-12-01T18:38:27.243392+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-b4-gen7-initiative-network.hpp | 6836 | 2026-12-01T18:38:25.139736+08:00 | 2026-12-01T18:38:18.039977+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-b4-nnue-network.hpp | 4178 | 2026-12-01T18:38:25.139646+08:00 | 2026-12-01T18:38:18.036741+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-b4-parity | 57264 | 2026-12-01T18:38:37.528028+08:00 | 2026-12-01T18:38:37.527757+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-b4-profile | 113936 | 2026-12-01T18:38:35.755369+08:00 | 2026-12-01T18:38:35.754558+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-b4.dylib | 95440 | 2026-12-01T18:38:30.910853+08:00 | 2026-12-01T18:38:30.910439+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-prepare | 62840 | 2026-12-01T11:12:25.891379+08:00 | 2026-12-01T11:12:25.890912+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-sampler | 103496 | 2026-12-01T11:12:24.902637+08:00 | 2026-12-01T11:12:24.902261+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-single-profile | 113856 | 2026-12-01T18:40:36.704438+08:00 | 2026-12-01T18:40:36.704193+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step1-arena | 80096 | 2026-12-01T11:02:41.068296+08:00 | 2026-12-01T11:02:41.068205+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step1-arena.cpp | 11146 | 2026-12-01T11:02:38.806424+08:00 | 2026-12-01T11:02:38.805511+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step1-opening-audit | 91432 | 2026-12-01T11:02:41.771241+08:00 | 2026-12-01T11:02:41.770347+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step1-opening-audit.cpp | 1580 | 2026-12-01T11:02:41.075203+08:00 | 2026-12-01T11:02:41.075138+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step2-arena | 80096 | 2026-12-01T18:31:03.898724+08:00 | 2026-12-01T18:31:03.898559+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step2-arena.cpp | 11146 | 2026-12-01T18:31:02.414846+08:00 | 2026-12-01T18:31:02.414785+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step2-opening-audit | 91432 | 2026-12-01T18:31:04.475699+08:00 | 2026-12-01T18:31:04.475460+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step2-opening-audit.cpp | 1580 | 2026-12-01T18:31:03.902998+08:00 | 2026-12-01T18:31:03.902934+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step3-arena | 80096 | 2026-12-01T18:41:43.283333+08:00 | 2026-12-01T18:41:43.283233+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step3-arena.cpp | 11146 | 2026-12-01T18:41:41.427591+08:00 | 2026-12-01T18:41:41.427381+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step3-opening-audit | 91432 | 2026-12-01T18:41:44.134095+08:00 | 2026-12-01T18:41:44.133389+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/h12-step3-opening-audit.cpp | 1580 | 2026-12-01T18:41:43.288158+08:00 | 2026-12-01T18:41:43.288095+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/junqi | 149608 | 2026-11-28T15:10:37.950322+08:00 | 2026-11-28T15:10:37.950207+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/junqi-lmr | 148696 | 2026-11-28T14:50:04.926423+08:00 | 2026-11-28T14:50:04.926037+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/junqi-nnue | 192904 | 2026-11-28T15:27:07.299822+08:00 | 2026-11-28T15:27:07.299748+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/junqi-sanitize | 605040 | 2026-11-28T14:50:07.477920+08:00 | 2026-11-28T14:50:07.477798+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-a | 323144 | 2026-11-29T09:15:25.523627+08:00 | 2026-11-29T09:15:25.523524+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-a-lto.o | 4131616 | 2026-11-29T09:15:25.518715+08:00 | 2026-11-29T09:15:25.517690+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-b | 318952 | 2026-11-29T09:19:23.331107+08:00 | 2026-11-29T09:19:23.331023+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-before | 339664 | 2026-11-29T09:13:19.036131+08:00 | 2026-11-29T09:13:19.036025+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-debug-access.hpp | 7672 | 2026-11-29T09:35:25.699955+08:00 | 2026-11-29T09:27:36.094165+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-fused-gen7.hpp | 6306 | 2026-11-29T09:15:20.611031+08:00 | 2026-11-29T09:15:20.611031+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-initial-gen7.hpp | 5540 | 2026-11-29T09:15:20.587874+08:00 | 2026-11-29T09:15:20.587708+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-initial-position.hpp | 5729 | 2026-11-29T09:15:20.585913+08:00 | 2026-11-29T09:15:20.585502+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-lto.o | 4152104 | 2026-11-29T09:13:19.028480+08:00 | 2026-11-29T09:13:19.027334+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-pure | 366808 | 2026-11-29T09:21:57.226167+08:00 | 2026-11-29T09:21:57.226079+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-pure-lto.o | 4497664 | 2026-11-29T09:21:57.221499+08:00 | 2026-11-29T09:21:57.219892+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-training-threats | 88520 | 2026-11-29T09:36:32.536945+08:00 | 2026-11-29T09:36:32.536854+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/kernel-training-threats.cpp | 919 | 2026-11-29T09:36:31.942096+08:00 | 2026-11-29T09:36:31.936609+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/leaf-probe | 76728 | 2026-11-29T09:35:26.879817+08:00 | 2026-11-29T09:35:26.879682+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/leaf_probe.cpp | 1463 | 2026-11-29T09:27:36.098974+08:00 | 2026-11-29T09:27:36.097314+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/nnue-sanitize | 503232 | 2026-11-28T16:04:07.551334+08:00 | 2026-11-28T16:04:07.551254+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/open-performance | 148928 | 2026-11-28T17:53:48.183425+08:00 | 2026-11-28T17:53:48.183363+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/open-trials | 171480 | 2026-11-28T17:39:57.131808+08:00 | 2026-11-28T17:39:57.131496+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/open-web | 341864 | 2026-12-01T18:58:39.633423+08:00 | 2026-12-01T18:58:39.633304+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-lazy-gen7-initiative-network.hpp | 6709 | 2026-11-29T09:48:10.652075+08:00 | 2026-11-29T09:48:10.652040+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-lazy-network.hpp | 4120 | 2026-11-29T09:46:34.607728+08:00 | 2026-11-29T09:46:34.607578+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-lazy-nnue-network.hpp | 4120 | 2026-11-29T09:48:10.652148+08:00 | 2026-11-29T09:48:10.652113+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-magic-gen7-initiative-network.hpp | 6352 | 2026-11-29T09:50:59.645765+08:00 | 2026-11-29T09:50:59.645714+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-magic-src-position.hpp | 8767 | 2026-11-29T09:50:59.645673+08:00 | 2026-11-29T09:50:59.645589+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-mark-gen7-initiative-network.hpp | 5540 | 2026-11-29T09:44:38.158965+08:00 | 2026-11-29T09:44:38.158935+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-mark-src-position.hpp | 5775 | 2026-11-29T09:44:38.158810+08:00 | 2026-11-29T09:44:38.158763+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-mark-upgrade-kernel_profile.cpp | 3743 | 2026-11-29T09:44:38.159767+08:00 | 2026-11-29T09:44:38.159720+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-mark-upgrade-search.hpp | 18576 | 2026-11-29T09:44:38.158582+08:00 | 2026-11-29T09:44:38.158521+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-mobility-position.hpp | 6456 | 2026-11-29T09:46:34.606968+08:00 | 2026-11-29T09:46:34.606906+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-mobility-src-position.hpp | 6456 | 2026-11-29T09:48:10.651254+08:00 | 2026-11-29T09:48:10.651167+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-pick-gen7-initiative-network.hpp | 5540 | 2026-11-29T10:02:49.040763+08:00 | 2026-11-29T10:02:49.040020+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-pick-src-position.hpp | 5775 | 2026-11-29T10:02:49.039558+08:00 | 2026-11-29T10:02:49.039456+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-pick-upgrade-kernel_profile.cpp | 3743 | 2026-11-29T10:02:49.040904+08:00 | 2026-11-29T10:02:49.040858+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-pick-upgrade-search.hpp | 18599 | 2026-11-29T10:02:49.039209+08:00 | 2026-11-29T10:02:49.039131+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-rays-position.hpp | 6525 | 2026-11-29T09:46:34.607110+08:00 | 2026-11-29T09:46:34.607081+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/s2-rays-src-position.hpp | 6525 | 2026-11-29T09:48:10.651561+08:00 | 2026-11-29T09:48:10.651419+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/search-check | 106064 | 2026-11-28T15:10:38.634399+08:00 | 2026-11-28T15:10:38.633466+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/sprt | 129112 | 2026-11-29T09:49:11.813943+08:00 | 2026-11-29T09:49:11.813855+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/sprt-calibration-reference.dylib | 95440 | 2026-11-29T09:23:15.674922+08:00 | 2026-11-29T09:23:15.674922+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/sprt-gen7.dylib | 95440 | 2026-11-29T09:23:15.674922+08:00 | 2026-11-29T09:23:15.674815+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/sprt-legacy.dylib | 229104 | 2026-11-29T09:23:16.660826+08:00 | 2026-11-29T09:23:16.660744+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-applied-gen7-initiative-network.hpp | 7798 | 2026-11-29T11:26:25.906682+08:00 | 2026-11-29T11:26:25.906100+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-applied-upgrade-player.hpp | 5126 | 2026-11-29T11:26:25.903757+08:00 | 2026-11-29T11:26:25.903133+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-applied-upgrade-search.hpp | 20219 | 2026-11-29T11:26:25.900260+08:00 | 2026-11-29T11:26:25.899016+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-audit | 106984 | 2026-11-29T11:10:24.702862+08:00 | 2026-11-29T11:10:24.702019+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-center.py | 999 | 2026-11-29T11:15:28.576690+08:00 | 2026-11-29T11:15:28.574671+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-diff-gen7-initiative-network.hpp | 2335 | 2026-11-29T11:26:25.904389+08:00 | 2026-11-29T11:05:28.032414+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-diff-upgrade-player.hpp | 2075 | 2026-11-29T11:26:25.901213+08:00 | 2026-11-29T11:05:28.028064+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-diff-upgrade-search.hpp | 9065 | 2026-11-29T11:26:25.893955+08:00 | 2026-11-29T11:05:28.018707+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-endgame-check | 108000 | 2026-11-29T11:10:46.284146+08:00 | 2026-11-29T11:10:46.283292+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-find-rescues | 108720 | 2026-11-29T11:08:23.546889+08:00 | 2026-11-29T11:08:23.546697+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-flag.dylib | 147968 | 2026-11-29T10:59:45.764416+08:00 | 2026-11-29T10:59:45.764158+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-impl.py | 4923 | 2026-11-29T11:01:48.974941+08:00 | 2026-11-29T11:01:48.972588+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-original-network.hpp | 6306 | 2026-11-29T11:01:48.962201+08:00 | 2026-11-29T11:01:48.962129+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-original-player.hpp | 4922 | 2026-11-29T11:01:49.018543+08:00 | 2026-11-29T11:01:49.018449+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-original-search.hpp | 18498 | 2026-11-29T11:01:48.961932+08:00 | 2026-11-29T11:01:48.960699+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-base-src-search.hpp | 10935 | 2026-11-29T11:10:09.286511+08:00 | 2026-11-29T11:05:24.898431+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-base-upgrade-search.hpp | 18734 | 2026-11-29T11:10:09.286289+08:00 | 2026-11-29T11:05:24.897865+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-base-upgrade-smp_profile.cpp | 2997 | 2026-11-29T11:10:09.286708+08:00 | 2026-11-29T11:05:24.899127+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-tuned-gen7-initiative-network.hpp | 7798 | 2026-11-29T11:10:12.250264+08:00 | 2026-11-29T11:05:28.037350+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-tuned-src-search.hpp | 10935 | 2026-11-29T11:10:12.250334+08:00 | 2026-11-29T11:05:28.037439+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-tuned-upgrade-player.hpp | 5126 | 2026-11-29T11:10:12.250192+08:00 | 2026-11-29T11:05:28.037264+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-tuned-upgrade-search.hpp | 20455 | 2026-11-29T11:10:12.250115+08:00 | 2026-11-29T11:05:28.036982+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-profile-tuned-upgrade-smp_profile.cpp | 2997 | 2026-11-29T11:10:12.250394+08:00 | 2026-11-29T11:05:28.038117+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-roots-gen7-initiative-network.hpp | 7798 | 2026-11-29T11:17:28.823644+08:00 | 2026-11-29T11:05:31.352916+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-roots-upgrade-player.hpp | 5126 | 2026-11-29T11:17:28.823552+08:00 | 2026-11-29T11:05:31.352830+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-roots-upgrade-search.hpp | 20219 | 2026-11-29T11:17:28.823440+08:00 | 2026-11-29T11:05:31.352736+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-web-gen7-initiative-network.hpp | 7798 | 2026-11-29T11:12:40.364243+08:00 | 2026-11-29T11:12:40.364111+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-web-upgrade-player.hpp | 5126 | 2026-11-29T11:12:40.363964+08:00 | 2026-11-29T11:12:40.363772+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-overlay-web-upgrade-search.hpp | 20219 | 2026-11-29T11:12:40.363544+08:00 | 2026-11-29T11:12:40.363427+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-pair | 59880 | 2026-11-29T11:02:29.452461+08:00 | 2026-11-29T11:02:29.452285+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-pair-recheck | 109712 | 2026-11-29T11:14:37.653480+08:00 | 2026-11-29T11:14:37.653205+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-profile-base | 113856 | 2026-11-29T11:10:12.189727+08:00 | 2026-11-29T11:10:12.188967+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-profile-driver.cpp | 38 | 2026-11-29T11:10:12.249941+08:00 | 2026-11-29T11:05:24.897736+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-profile-tuned | 264896 | 2026-11-29T11:10:15.699475+08:00 | 2026-11-29T11:10:15.699389+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-promote.py | 3515 | 2026-11-29T11:16:17.804636+08:00 | 2026-11-29T11:16:17.800277+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-release-profile | 264904 | 2026-11-29T11:26:29.014564+08:00 | 2026-11-29T11:26:29.014460+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-release-speed-gen7-initiative-network.hpp | 7798 | 2026-11-29T11:26:25.907450+08:00 | 2026-11-29T11:26:25.907410+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-release-speed-upgrade-player.hpp | 5126 | 2026-11-29T11:26:25.907378+08:00 | 2026-11-29T11:26:25.907326+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-release-speed-upgrade-search.hpp | 20219 | 2026-11-29T11:26:25.907194+08:00 | 2026-11-29T11:26:25.907136+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-roots | 267064 | 2026-11-29T11:17:34.980174+08:00 | 2026-11-29T11:17:34.979955+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-sprt-recheck | 129008 | 2026-11-29T11:14:38.741650+08:00 | 2026-11-29T11:14:38.740869+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-tuned.dylib | 246496 | 2026-11-29T11:01:54.301863+08:00 | 2026-11-29T11:01:54.301691+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-web | 269880 | 2026-11-29T11:12:44.232047+08:00 | 2026-11-29T11:12:44.231951+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/spsa-web-qa.py | 775 | 2026-11-29T11:14:56.839774+08:00 | 2026-11-29T11:14:56.837654+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-base-check | 343456 | 2026-11-29T09:46:37.738071+08:00 | 2026-11-29T09:46:37.737804+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-base-profile | 113856 | 2026-11-29T09:17:06.674170+08:00 | 2026-11-29T09:17:06.674170+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-base-web | 120136 | 2026-11-29T09:21:25.664125+08:00 | 2026-11-29T09:21:25.664125+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-base.dylib | 95440 | 2026-11-29T09:23:15.674922+08:00 | 2026-11-29T09:23:15.674922+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-counters | 414816 | 2026-11-29T10:05:42.168479+08:00 | 2026-11-29T10:05:42.168271+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-counters-gen7-initiative-network.hpp | 7028 | 2026-11-29T10:05:34.056263+08:00 | 2026-11-29T10:05:34.056196+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-counters-upgrade-kernel_profile.cpp | 3840 | 2026-11-29T10:05:34.056357+08:00 | 2026-11-29T10:05:34.056309+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-counters-upgrade-search.hpp | 19008 | 2026-11-29T10:05:34.056138+08:00 | 2026-11-29T10:05:34.056032+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-counters.py | 2029 | 2026-11-29T10:05:34.004133+08:00 | 2026-11-29T10:05:34.001483+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-flag-probe | 150320 | 2026-11-29T10:09:59.074821+08:00 | 2026-11-29T10:09:59.074524+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-lazy-check | 343424 | 2026-11-29T09:48:13.863928+08:00 | 2026-11-29T09:48:13.863842+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-magic-check | 344080 | 2026-11-29T09:51:02.811190+08:00 | 2026-11-29T09:51:02.810851+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-magic.py | 2661 | 2026-11-29T09:50:59.611378+08:00 | 2026-11-29T09:50:59.609214+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-magicgen | 87136 | 2026-11-29T09:50:15.429114+08:00 | 2026-11-29T09:50:15.428987+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-magicgen.cpp | 1054 | 2026-11-29T09:50:14.810763+08:00 | 2026-11-29T09:50:14.762411+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-mark.hpp | 265 | 2026-11-29T09:44:38.158179+08:00 | 2026-11-29T09:44:38.158092+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-marked | 360336 | 2026-11-29T09:44:41.545735+08:00 | 2026-11-29T09:44:41.545295+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-measure-final.py | 1533 | 2026-11-29T10:15:35.197097+08:00 | 2026-11-29T10:15:35.194367+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-mobility-check | 343464 | 2026-11-29T09:46:43.276032+08:00 | 2026-11-29T09:46:43.275730+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-original7-gen7-initiative-network.hpp | 5540 | 2026-11-29T09:51:51.659179+08:00 | 2026-11-29T09:51:51.659145+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-original7-profile | 113936 | 2026-11-29T09:55:55.301877+08:00 | 2026-11-29T09:55:55.301531+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-original7-src-position.hpp | 5729 | 2026-11-29T09:51:51.659102+08:00 | 2026-11-29T09:51:51.658970+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-original7.dylib | 95528 | 2026-11-29T09:51:53.112040+08:00 | 2026-11-29T09:51:53.111844+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-pick | 360360 | 2026-11-29T10:02:55.685102+08:00 | 2026-11-29T10:02:55.684622+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-pick.hpp | 265 | 2026-11-29T10:02:49.038722+08:00 | 2026-11-29T10:02:49.038635+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-probe-gen7-initiative-network.hpp | 6306 | 2026-11-29T10:09:55.293534+08:00 | 2026-11-29T10:09:55.292501+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-probe-upgrade-search.hpp | 18748 | 2026-11-29T10:09:55.292406+08:00 | 2026-11-29T09:55:55.346357+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-profile-gen.py | 1744 | 2026-11-29T09:44:38.123989+08:00 | 2026-11-29T09:44:38.121576+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-profile-pick.py | 1771 | 2026-11-29T10:02:49.002800+08:00 | 2026-11-29T10:02:49.002689+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-rays-check | 343456 | 2026-11-29T09:46:48.890918+08:00 | 2026-11-29T09:46:48.889492+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s1041-gen7-initiative-network.hpp | 6672 | 2026-11-29T09:58:44.325520+08:00 | 2026-11-29T09:58:44.325433+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s1041.dylib | 147872 | 2026-11-29T09:58:46.228267+08:00 | 2026-11-29T09:58:46.228078+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s16401-gen7-initiative-network.hpp | 6800 | 2026-11-29T10:17:30.385601+08:00 | 2026-11-29T10:06:49.340042+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s16401-upgrade-search.hpp | 18549 | 2026-11-29T10:17:30.385478+08:00 | 2026-11-29T10:06:49.338904+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s16401.dylib | 147920 | 2026-11-29T10:17:32.366039+08:00 | 2026-11-29T10:17:32.365919+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s17.dylib | 95440 | 2026-11-29T09:52:56.142024+08:00 | 2026-11-29T09:52:56.141955+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s21-gen7-initiative-network.hpp | 6662 | 2026-11-29T10:04:23.076304+08:00 | 2026-11-29T10:04:23.076136+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s21.dylib | 131136 | 2026-11-29T10:04:24.943381+08:00 | 2026-11-29T10:04:24.943317+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s8209-gen7-initiative-network.hpp | 6666 | 2026-11-29T09:52:56.178345+08:00 | 2026-11-29T09:52:56.178309+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s8209-upgrade-search.hpp | 18740 | 2026-11-29T09:52:56.178265+08:00 | 2026-11-29T09:52:56.178198+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-s8209.dylib | 131248 | 2026-11-29T09:52:57.721929+08:00 | 2026-11-29T09:52:57.721821+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-speed.py | 3018 | 2026-11-29T09:48:10.629209+08:00 | 2026-11-29T09:46:34.564781+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-units-counters | 414888 | 2026-11-29T10:07:18.788953+08:00 | 2026-11-29T10:07:18.788539+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-units-counters-gen7-initiative-network.hpp | 7252 | 2026-11-29T10:07:08.969388+08:00 | 2026-11-29T10:07:08.969295+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-units-counters-upgrade-kernel_profile.cpp | 3840 | 2026-11-29T10:07:08.969502+08:00 | 2026-11-29T10:07:08.969449+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-units-counters-upgrade-search.hpp | 19117 | 2026-11-29T10:07:08.969222+08:00 | 2026-11-29T10:07:08.969092+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-units-counters.py | 2150 | 2026-11-29T10:07:08.915595+08:00 | 2026-11-29T10:07:08.915500+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/step2-write-report.py | 8151 | 2026-11-29T10:18:28.639318+08:00 | 2026-11-29T10:10:51.330391+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-arena | 130848 | 2026-11-29T13:13:05.851815+08:00 | 2026-11-29T13:13:05.851714+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-arena.cpp | 11136 | 2026-11-29T13:13:04.490972+08:00 | 2026-11-29T13:13:04.490839+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-crosscheck | 395872 | 2026-11-29T13:19:29.960607+08:00 | 2026-11-29T13:19:29.960514+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-crosscheck.cpp | 3731 | 2026-11-29T13:19:27.012469+08:00 | 2026-11-29T13:19:27.012220+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-dedup.py | 1659 | 2026-11-29T13:17:08.310799+08:00 | 2026-11-29T13:17:08.309016+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-losses | 189872 | 2026-11-29T13:16:49.325141+08:00 | 2026-11-29T13:16:49.324579+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-losses.cpp | 3308 | 2026-11-29T13:16:47.384890+08:00 | 2026-11-29T13:14:59.822069+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-match-stats.py | 1773 | 2026-11-29T13:15:19.005973+08:00 | 2026-11-29T13:15:19.002198+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-phases.py | 2189 | 2026-11-29T13:18:00.134829+08:00 | 2026-11-29T13:14:17.299772+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-sampler | 171152 | 2026-11-29T13:13:52.530153+08:00 | 2026-11-29T13:13:52.529980+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/target-sampler.cpp | 2553 | 2026-11-29T13:13:49.704244+08:00 | 2026-11-29T13:13:49.700244+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/upgrade-arena | 124368 | 2026-11-28T17:18:50.916835+08:00 | 2026-11-28T17:18:50.916606+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/upgrade-trials | 159152 | 2026-11-28T17:20:57.883277+08:00 | 2026-11-28T17:20:57.883084+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/upgrade-undo-sanitize | 300632 | 2026-11-28T17:20:59.584010+08:00 | 2026-11-28T17:20:59.583805+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/write-diagnosis.py | 19398 | 2026-11-29T09:37:13.296695+08:00 | 2026-11-29T09:33:41.598423+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/write-gen15-depth-report.py | 8176 | 2026-12-03T09:10:53.582727+08:00 | 2026-12-03T09:10:53.580698+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/Gen16完成提醒.command | 1612 | 2026-12-03T12:39:09.329333+08:00 | 2026-12-03T12:39:09.326952+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/afk_handoff.cpython-314.pyc | 13734 | 2026-12-03T14:12:26.832428+08:00 | 2026-12-03T14:12:26.831944+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/afk_preflight.cpython-314.pyc | 27132 | 2026-12-03T14:13:50.837387+08:00 | 2026-12-03T14:13:50.837256+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/afk_release.cpython-314.pyc | 11864 | 2026-12-03T14:12:26.834422+08:00 | 2026-12-03T14:12:26.834314+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/afk_run.cpython-314.pyc | 22692 | 2026-12-03T14:12:26.837943+08:00 | 2026-12-03T14:12:26.837736+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/afk_stages.cpython-314.pyc | 40550 | 2026-12-03T14:12:26.843938+08:00 | 2026-12-03T14:12:26.843819+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/agy_supervisor.cpython-314.pyc | 51794 | 2026-12-03T18:35:27.194483+08:00 | 2026-12-03T18:35:27.194384+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/collect.cpython-314.pyc | 3248 | 2026-11-29T01:32:26.580038+08:00 | 2026-11-29T01:32:26.579949+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/depth_probe.cpython-314.pyc | 14667 | 2026-12-03T09:09:48.921679+08:00 | 2026-12-03T09:09:48.921449+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/formations7.cpython-314.pyc | 18432 | 2026-11-29T01:32:26.583621+08:00 | 2026-11-29T01:32:26.583162+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen11_b1_build.cpython-314.pyc | 12463 | 2026-12-03T09:06:50.882830+08:00 | 2026-12-03T09:06:50.882769+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen12full_arena.cpython-314.pyc | 20818 | 2026-12-02T17:05:58.023810+08:00 | 2026-12-02T17:05:58.023532+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen12full_speed.cpython-314.pyc | 5313 | 2026-12-02T17:05:58.018133+08:00 | 2026-12-02T17:05:58.017931+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen12full_train_b1.cpython-314.pyc | 39646 | 2026-12-02T17:05:58.002360+08:00 | 2026-12-02T17:05:58.002068+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen12full_train_b2.cpython-314.pyc | 36611 | 2026-12-02T17:05:58.016270+08:00 | 2026-12-02T17:05:58.016135+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen13_arena.cpython-314.pyc | 19423 | 2026-12-02T21:00:03.279870+08:00 | 2026-12-02T21:00:03.279810+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen13_screlu_build.cpython-314.pyc | 12321 | 2026-12-02T22:07:33.782756+08:00 | 2026-12-02T22:07:33.782661+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen13_train_b1.cpython-314.pyc | 50542 | 2026-12-03T18:35:27.189103+08:00 | 2026-12-03T18:35:27.188985+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen16_b20.cpython-314.pyc | 21131 | 2026-12-03T13:17:53.325335+08:00 | 2026-12-03T13:17:53.325097+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen16_wall_fit.cpython-314.pyc | 27029 | 2026-12-03T10:12:31.611917+08:00 | 2026-12-03T10:12:31.611800+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen16_wall_report.cpython-314.pyc | 16792 | 2026-12-03T10:30:44.808931+08:00 | 2026-12-03T10:30:44.808771+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/gen16_wall_sample.cpython-314.pyc | 13245 | 2026-12-03T22:13:49.630255+08:00 | 2026-12-03T22:13:49.629626+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/official.cpython-314.pyc | 3377 | 2026-11-29T01:32:26.585009+08:00 | 2026-11-29T01:32:26.584943+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/report.cpython-314.pyc | 28796 | 2026-11-29T02:13:58.809820+08:00 | 2026-11-29T02:13:58.809681+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/run_ab_ep14_vs_20.cpython-314.pyc | 10662 | 2026-12-03T08:59:37.619613+08:00 | 2026-12-03T08:59:37.619253+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/run_ab_ep20_vs_30.cpython-314.pyc | 12980 | 2026-12-03T12:39:49.196296+08:00 | 2026-12-03T12:39:49.196187+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/run_forensics_and_book_audit.cpython-314.pyc | 51437 | 2026-12-03T19:11:14.021011+08:00 | 2026-12-03T19:11:14.020781+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/run_gen21_pipeline.cpython-314.pyc | 54632 | 2026-12-04T08:52:36.630765+08:00 | 2026-12-04T08:52:36.630675+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/run_overnight.cpython-314.pyc | 79490 | 2026-12-03T13:17:53.320767+08:00 | 2026-12-03T13:17:53.320647+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/search_trials.cpython-314.pyc | 895 | 2026-11-29T01:32:26.587676+08:00 | 2026-11-29T01:32:26.587623+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/step2_kernels.cpython-314.pyc | 5479 | 2026-11-29T09:51:51.649680+08:00 | 2026-11-29T09:51:51.649608+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/train.cpython-314.pyc | 27600 | 2026-11-29T02:01:28.780221+08:00 | 2026-11-29T02:01:28.780154+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/__pycache__/web_check.cpython-314.pyc | 3472 | 2026-11-29T01:33:00.828601+08:00 | 2026-11-29T01:33:00.828303+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/afk_close_dialog.cpp | 1900 | 2026-12-03T13:17:14.930956+08:00 | 2026-12-03T13:10:31.106899+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/afk_handoff.py | 6933 | 2026-12-03T14:12:08.729044+08:00 | 2026-12-03T14:12:08.728956+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/afk_preflight.py | 11290 | 2026-12-03T14:13:40.965322+08:00 | 2026-12-03T13:15:28.045749+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/afk_release.py | 7890 | 2026-12-05T10:56:24.400432+08:00 | 2026-12-03T13:06:40.119604+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/afk_run.py | 12153 | 2026-12-03T14:11:21.994107+08:00 | 2026-12-03T13:13:53.512154+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/afk_stages.py | 19754 | 2026-12-05T10:29:36.309707+08:00 | 2026-12-03T13:11:32.169006+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/agy_supervisor.py | 30590 | 2026-12-04T16:56:42.694923+08:00 | 2026-12-03T18:27:20.968853+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/book_audit.cpp | 6504 | 2026-12-03T19:10:07.542531+08:00 | 2026-12-03T19:09:27.354550+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/check.cpp | 3237 | 2026-11-29T03:18:07.716484+08:00 | 2026-11-29T01:23:25.206816+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_arena.py | 3860 | 2026-11-29T13:53:38.254042+08:00 | 2026-11-29T13:53:38.248693+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_build.py | 1175 | 2026-11-29T13:47:27.866408+08:00 | 2026-11-29T13:47:27.864271+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_finish.py | 1383 | 2026-11-29T13:58:53.433420+08:00 | 2026-11-29T13:58:53.431414+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_focus.py | 1488 | 2026-11-29T13:58:31.311608+08:00 | 2026-11-29T13:58:31.308640+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_measure.py | 1809 | 2026-11-29T13:56:14.946575+08:00 | 2026-11-29T13:56:14.944123+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_opening_audit.py | 1647 | 2026-11-29T14:01:16.247026+08:00 | 2026-11-29T14:01:16.243876+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_parity.cpp | 1870 | 2026-11-29T13:50:07.413695+08:00 | 2026-11-29T13:50:07.410973+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_prepare.cpp | 3370 | 2026-11-29T13:58:31.354238+08:00 | 2026-11-29T13:47:27.858721+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_recheck.py | 1263 | 2026-11-29T13:56:14.942340+08:00 | 2026-11-29T13:56:14.938888+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_report.py | 8844 | 2026-11-29T14:00:52.339328+08:00 | 2026-11-29T14:00:52.327721+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_sample.cpp | 4778 | 2026-11-29T13:45:40.981120+08:00 | 2026-11-29T13:45:40.978724+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_sample_audit.py | 2228 | 2026-11-29T13:57:01.170770+08:00 | 2026-11-29T13:57:01.165915+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_train.py | 8061 | 2026-11-29T13:53:05.395908+08:00 | 2026-11-29T13:49:03.738899+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/clean_verify.py | 3014 | 2026-11-29T13:58:31.354587+08:00 | 2026-11-29T13:50:07.414987+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/collect.py | 1267 | 2026-11-29T01:22:56.458810+08:00 | 2026-11-29T01:22:56.456543+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/depth_probe.cpp | 7432 | 2026-12-03T09:20:11.413247+08:00 | 2026-12-03T08:56:35.822948+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/depth_probe.py | 6704 | 2026-12-03T09:09:26.303327+08:00 | 2026-12-03T08:58:16.940692+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/exchange.hpp | 2690 | 2026-11-29T01:16:59.563968+08:00 | 2026-11-29T01:16:59.563869+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/exchange_check.cpp | 1956 | 2026-11-29T01:28:18.468268+08:00 | 2026-11-29T01:28:18.463240+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/factory.cpp | 5204 | 2026-11-29T01:21:14.752660+08:00 | 2026-11-29T01:21:14.751406+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/flag_reference.hpp | 1815 | 2026-11-29T11:00:40.845385+08:00 | 2026-11-29T11:00:40.845312+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/flag_threat.hpp | 1338 | 2026-11-29T10:59:43.842382+08:00 | 2026-11-29T10:59:43.840042+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/forensics_analyzer.cpp | 48812 | 2026-12-04T11:26:19.594051+08:00 | 2026-12-03T19:09:12.901211+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/formations7.py | 6984 | 2026-11-29T02:40:04.476663+08:00 | 2026-11-29T01:27:37.063209+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_arena.py | 11875 | 2026-12-02T08:19:17.238369+08:00 | 2026-12-01T19:30:45.814200+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_b_build.py | 11347 | 2026-12-01T19:30:10.805068+08:00 | 2026-12-01T19:30:10.804876+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_b_parity.cpp | 2635 | 2026-12-01T19:30:09.969282+08:00 | 2026-12-01T19:30:09.969179+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_b_speed.py | 3756 | 2026-12-01T19:30:12.783963+08:00 | 2026-12-01T19:30:12.783363+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_prepare.cpp | 6052 | 2026-12-01T19:28:10.095890+08:00 | 2026-12-01T19:28:10.095842+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_sample.cpp | 11242 | 2026-12-03T13:06:03.881797+08:00 | 2026-12-01T19:28:10.095524+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_train_a.py | 12297 | 2026-12-01T19:28:44.179806+08:00 | 2026-12-01T19:28:44.179564+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen10_train_b.py | 16666 | 2026-12-01T19:30:11.833594+08:00 | 2026-12-01T19:30:11.833487+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_arena.py | 13677 | 2026-12-05T10:30:20.501302+08:00 | 2026-12-02T10:19:31.793850+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_b1_build.py | 11205 | 2026-12-03T09:06:50.579602+08:00 | 2026-12-02T10:17:17.048969+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_b1_parity.cpp | 2635 | 2026-12-02T10:17:16.161111+08:00 | 2026-12-02T10:17:16.161031+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_b2_build.py | 12836 | 2026-12-02T10:17:18.046673+08:00 | 2026-12-02T10:17:18.046555+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_speed.py | 3330 | 2026-12-02T12:07:50.988847+08:00 | 2026-12-02T10:18:34.850845+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_step0.py | 9097 | 2026-12-02T10:16:05.189134+08:00 | 2026-12-02T10:16:05.188942+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_train_a.py | 12689 | 2026-12-02T10:18:30.107049+08:00 | 2026-12-02T10:18:30.106899+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_train_b1.py | 15455 | 2026-12-02T10:18:31.926033+08:00 | 2026-12-02T10:18:31.925936+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen11_train_b2.py | 14779 | 2026-12-02T10:18:33.497082+08:00 | 2026-12-02T10:18:33.496943+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12_arena.py | 11226 | 2026-12-02T15:06:53.198026+08:00 | 2026-12-02T15:06:53.197889+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12_c1_build.py | 11318 | 2026-12-02T15:06:48.694871+08:00 | 2026-12-02T15:06:48.694705+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12_c1_parity.cpp | 2638 | 2026-12-02T15:06:47.366688+08:00 | 2026-12-02T15:06:47.366455+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12_speed.py | 2495 | 2026-12-02T15:06:51.998987+08:00 | 2026-12-02T15:06:51.998846+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12_train_a.py | 13210 | 2026-12-02T15:06:49.777961+08:00 | 2026-12-02T15:06:49.777806+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12_train_c1.py | 15728 | 2026-12-02T15:06:50.936980+08:00 | 2026-12-02T15:06:50.936846+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12full_arena.py | 11754 | 2026-12-02T17:05:52.283121+08:00 | 2026-12-02T17:05:52.282913+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12full_speed.py | 2688 | 2026-12-02T17:05:45.688209+08:00 | 2026-12-02T17:05:45.688038+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12full_train_b1.py | 19154 | 2026-12-02T17:05:43.693957+08:00 | 2026-12-02T17:05:43.693763+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen12full_train_b2.py | 16618 | 2026-12-02T17:05:44.668993+08:00 | 2026-12-02T17:05:44.668903+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen13_arena.py | 10482 | 2026-12-02T20:59:55.706973+08:00 | 2026-12-02T20:59:55.706804+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen13_screlu_build.py | 11261 | 2026-12-02T22:05:36.612700+08:00 | 2026-12-02T22:05:36.612513+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen13_train_b1.py | 27084 | 2026-12-04T17:01:10.120021+08:00 | 2026-12-02T20:59:54.529484+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen16_b20.py | 10262 | 2026-12-03T13:06:03.882513+08:00 | 2026-12-03T12:48:51.959149+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen16_endgame.cpp | 3044 | 2026-12-03T09:22:48.635623+08:00 | 2026-12-03T09:22:48.631749+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen16_wall_fit.py | 11107 | 2026-12-03T10:12:31.523368+08:00 | 2026-12-03T09:23:46.876343+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen16_wall_report.py | 8564 | 2026-12-03T10:30:44.552775+08:00 | 2026-12-03T09:25:11.629806+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen16_wall_sample.py | 6034 | 2026-12-03T09:30:26.124278+08:00 | 2026-12-03T09:21:24.033844+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen21_sample.cpp | 7262 | 2026-12-04T17:01:10.120709+08:00 | 2026-12-04T08:51:16.420185+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen9_arena.py | 5353 | 2026-11-30T19:20:44.441193+08:00 | 2026-11-30T19:20:44.441013+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen9_openings.py | 3135 | 2026-11-30T19:20:43.038644+08:00 | 2026-11-30T19:20:43.038516+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen9_prepare.cpp | 2795 | 2026-11-30T19:19:43.229371+08:00 | 2026-11-30T19:19:43.228922+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen9_sample.cpp | 4776 | 2026-11-30T19:19:42.299813+08:00 | 2026-11-30T19:19:42.296472+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen9_speed.py | 1276 | 2026-11-30T19:20:45.935913+08:00 | 2026-11-30T19:20:45.935773+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen9_train.py | 8831 | 2026-11-30T19:20:41.296677+08:00 | 2026-11-30T19:20:41.296376+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/gen9_verify.py | 3432 | 2026-11-30T19:20:42.157039+08:00 | 2026-11-30T19:20:42.156936+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/golden_build.py | 2231 | 2026-12-04T17:02:21.766414+08:00 | 2026-12-04T16:56:42.698191+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/golden_forensics.py | 1724 | 2026-12-04T16:56:42.695697+08:00 | 2026-12-04T11:26:51.352490+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/golden_sample.py | 8644 | 2026-12-05T10:29:36.308829+08:00 | 2026-12-04T16:59:15.512203+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/golden_v2.py | 10713 | 2026-12-04T17:02:21.766141+08:00 | 2026-12-04T17:01:10.123493+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_b4_build.py | 12655 | 2026-12-01T18:38:24.154434+08:00 | 2026-12-01T11:14:27.320119+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_b4_parity.cpp | 3255 | 2026-12-01T11:14:26.324101+08:00 | 2026-12-01T11:14:26.323997+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_b4_speed.py | 3667 | 2026-12-01T11:22:16.205710+08:00 | 2026-12-01T11:22:16.205542+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_b4_train.py | 19364 | 2026-12-01T18:38:02.520978+08:00 | 2026-12-01T11:15:09.442355+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_prepare.cpp | 6053 | 2026-12-01T11:03:53.026067+08:00 | 2026-12-01T11:03:53.025925+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_sample.cpp | 7615 | 2026-12-01T11:03:52.117778+08:00 | 2026-12-01T11:03:52.117529+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_step1.py | 7879 | 2026-12-01T11:02:34.728822+08:00 | 2026-12-01T11:02:34.728658+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_step2_arena.py | 7584 | 2026-12-01T11:22:15.063530+08:00 | 2026-12-01T11:22:15.063337+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_step3_arena.py | 9985 | 2026-12-01T11:22:17.325038+08:00 | 2026-12-01T11:22:17.323869+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/h12_train_single.py | 11949 | 2026-12-01T11:03:54.359581+08:00 | 2026-12-01T11:03:54.359289+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/initiative/__pycache__/train.cpython-314.pyc | 21273 | 2026-11-29T02:01:28.783370+08:00 | 2026-11-29T02:01:28.783291+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/initiative/__pycache__/verify.cpython-314.pyc | 11484 | 2026-11-29T03:00:12.394910+08:00 | 2026-11-29T03:00:12.394756+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/initiative/network.hpp | 6306 | 2026-11-29T11:05:24.830411+08:00 | 2026-11-29T01:50:00.697515+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/initiative/train.py | 7397 | 2026-11-29T02:01:28.703356+08:00 | 2026-11-29T01:53:01.486747+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/initiative/verify.py | 4019 | 2026-11-29T02:07:16.741107+08:00 | 2026-11-29T02:07:16.738571+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/launch_golden_v2.py | 1463 | 2026-12-04T17:02:21.770978+08:00 | 2026-12-04T17:02:21.769506+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/network.hpp | 3694 | 2026-11-29T01:50:00.742974+08:00 | 2026-11-29T01:22:38.647238+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/official.py | 1636 | 2026-11-29T01:54:26.824401+08:00 | 2026-11-29T01:25:51.510513+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/pooled_gsprt.py | 4691 | 2026-12-05T10:53:31.852382+08:00 | 2026-12-05T10:53:31.840797+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/post25_sampling.py | 1386 | 2026-12-05T10:29:36.258878+08:00 | 2026-12-05T10:29:36.256585+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/report.py | 14880 | 2026-11-29T02:13:58.583807+08:00 | 2026-11-29T01:32:26.511389+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen13-start.ts | 11 | 2026-12-02T20:59:01.917575+08:00 | 2026-12-02T20:59:01.915643+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/clean-formal-arena.cpp | 11149 | 2026-11-29T13:48:02.136246+08:00 | 2026-11-29T13:48:02.135955+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/gen11b1-check | 73280 | 2026-12-02T13:02:14.462983+08:00 | 2026-12-02T13:02:14.462907+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/gen11b1-parity | 57168 | 2026-12-02T13:02:19.054185+08:00 | 2026-12-02T13:02:19.054103+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen15-200ms-arena | 80104 | 2026-12-04T22:04:58.980659+08:00 | 2026-12-04T22:04:58.978600+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen15-200ms-arena.cpp | 11156 | 2026-12-04T22:04:57.419435+08:00 | 2026-12-04T22:04:57.419381+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen15-50ms-arena | 80104 | 2026-12-04T21:54:14.056040+08:00 | 2026-12-04T21:54:14.055970+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen15-50ms-arena.cpp | 11155 | 2026-12-04T21:54:13.119740+08:00 | 2026-12-04T21:54:08.311899+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen17-200ms-arena | 80104 | 2026-12-04T22:32:24.694609+08:00 | 2026-12-04T22:32:24.694540+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen17-200ms-arena.cpp | 11156 | 2026-12-04T22:32:23.633474+08:00 | 2026-12-04T22:32:20.030528+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen17-50ms-arena | 80104 | 2026-12-04T22:20:38.321517+08:00 | 2026-12-04T22:20:38.321412+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/build/pure-vs-gen17-50ms-arena.cpp | 11155 | 2026-12-04T22:20:36.888652+08:00 | 2026-12-04T22:20:23.707872+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/gen7/gen10_sample.cpp | 11242 | 2026-12-03T13:06:03.881797+08:00 | 2026-12-01T19:28:10.095524+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/gen7/sample_group.hpp | 554 | 2026-12-03T08:56:35.813996+08:00 | 2026-12-03T08:56:35.813886+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/run_gen16_pure_queued.pyc | 30523 | 2026-12-04T18:19:17.251280+08:00 | 2026-12-04T18:19:17.251131+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine/afk_release.pyc | 12341 | 2026-12-04T21:22:36.978157+08:00 | 2026-12-04T21:22:36.977707+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine/run_gen21_cosine.pyc | 20984 | 2026-12-04T21:29:44.597064+08:00 | 2026-12-04T21:29:44.596914+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/afk_release.pyc | 13579 | 2026-12-04T22:31:25.059336+08:00 | 2026-12-04T22:31:25.059169+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/golden_sample.pyc | 16935 | 2026-12-04T22:31:25.053622+08:00 | 2026-12-04T22:31:25.053534+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/run_gen22_25_overnight.pyc | 46421 | 2026-12-04T22:31:25.050446+08:00 | 2026-12-04T22:31:25.049398+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/step2/speed-lazy.patch | 2419 | 2026-11-29T10:11:31.059105+08:00 | 2026-11-29T10:11:31.059054+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/step2/speed-magic.patch | 3469 | 2026-11-29T10:11:31.061632+08:00 | 2026-11-29T10:11:31.061582+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/step2/speed-mobility.patch | 612 | 2026-11-29T10:11:31.056674+08:00 | 2026-11-29T10:11:31.056603+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/step2/speed-rays.patch | 1730 | 2026-11-29T10:11:31.057544+08:00 | 2026-11-29T10:11:31.057483+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_ab_ep14_vs_20.py | 5420 | 2026-12-03T08:59:31.248217+08:00 | 2026-12-03T08:59:31.248096+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_ab_ep20_vs_30.py | 7111 | 2026-12-03T12:39:45.197863+08:00 | 2026-12-03T09:31:12.586284+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_forensics_and_book_audit.py | 27425 | 2026-12-04T11:26:19.594837+08:00 | 2026-12-03T19:11:03.577109+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen16_pure_queued.py | 16511 | 2026-12-04T18:19:04.972842+08:00 | 2026-12-04T17:50:36.937853+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen21_cosine.py | 10648 | 2026-12-04T21:29:26.629001+08:00 | 2026-12-04T21:04:30.996744+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen21_pipeline.py | 32515 | 2026-12-04T08:52:26.540823+08:00 | 2026-12-04T08:52:26.540583+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen22_25_overnight.py | 23145 | 2026-12-04T22:31:24.974522+08:00 | 2026-12-04T22:27:54.330829+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_gen24_25_pooled.py | 14059 | 2026-12-05T10:56:24.413696+08:00 | 2026-12-05T10:31:38.072260+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/run_overnight.py | 48743 | 2026-12-04T17:02:21.766970+08:00 | 2026-12-02T21:54:32.680458+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/sample_checkpoint.hpp | 5517 | 2026-12-03T09:20:11.412054+08:00 | 2026-12-03T08:59:36.137476+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/sample_group.hpp | 554 | 2026-12-03T08:56:35.813996+08:00 | 2026-12-03T08:56:35.813886+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/sample_layout.hpp | 1349 | 2026-12-03T08:55:42.942341+08:00 | 2026-12-03T08:55:42.942196+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/search_settings.hpp | 1356 | 2026-11-29T11:01:48.970246+08:00 | 2026-11-29T11:01:48.967021+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/search_trials.py | 400 | 2026-11-29T01:16:59.601505+08:00 | 2026-11-29T01:16:59.600349+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa.py | 3458 | 2026-11-29T11:02:27.750452+08:00 | 2026-11-29T11:02:27.746916+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_audit.cpp | 1303 | 2026-11-29T11:10:24.143334+08:00 | 2026-11-29T11:10:24.141914+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_build.py | 3739 | 2026-11-29T11:10:09.236373+08:00 | 2026-11-29T11:05:24.834651+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_endgame_check.cpp | 2324 | 2026-11-29T11:10:45.002883+08:00 | 2026-11-29T11:10:45.000520+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_endings.hpp | 772 | 2026-11-29T11:04:18.448114+08:00 | 2026-11-29T11:03:17.242674+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_find_rescues.cpp | 1991 | 2026-11-29T11:08:22.308154+08:00 | 2026-11-29T11:08:22.305225+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_finish.py | 3049 | 2026-11-29T11:10:09.236702+08:00 | 2026-11-29T11:07:46.604462+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_matches.py | 3750 | 2026-11-29T11:03:50.197522+08:00 | 2026-11-29T11:03:50.186891+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_report.py | 11092 | 2026-11-29T11:26:43.341497+08:00 | 2026-11-29T11:13:47.644009+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_roots.cpp | 4952 | 2026-11-29T11:17:28.721823+08:00 | 2026-11-29T11:00:40.851069+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_search.patch | 13475 | 2026-11-29T11:05:24.830802+08:00 | 2026-11-29T11:05:24.830533+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/spsa_verify.py | 2496 | 2026-11-29T11:11:35.981792+08:00 | 2026-11-29T11:11:35.980463+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/step2_flag_probe.cpp | 5356 | 2026-11-29T11:00:40.845697+08:00 | 2026-11-29T09:55:55.302555+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/step2_kernels.py | 4910 | 2026-11-29T10:20:55.327096+08:00 | 2026-11-29T09:49:11.820079+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/step2_trials.py | 3211 | 2026-11-29T09:51:51.611441+08:00 | 2026-11-29T09:51:51.609723+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/step2_units.py | 1286 | 2026-11-29T10:07:08.880501+08:00 | 2026-11-29T10:07:08.877247+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/step2_verify.py | 2868 | 2026-11-29T10:09:19.355242+08:00 | 2026-11-29T09:59:42.152885+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/train.py | 9718 | 2026-11-29T02:01:28.704020+08:00 | 2026-11-29T01:24:51.728220+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/web_check.py | 1476 | 2026-11-29T03:01:08.716697+08:00 | 2026-11-29T01:33:00.757417+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/rules/board.hpp | 5608 | 2026-11-28T14:34:32.859938+08:00 | 2026-11-28T14:34:32.859687+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/src/main.cpp | 13829 | 2026-11-28T15:08:54.905220+08:00 | 2026-11-28T14:37:46.801409+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/src/opening.hpp | 1323 | 2026-11-28T15:08:54.905031+08:00 | 2026-11-28T15:08:54.904940+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/src/position.hpp | 6233 | 2026-11-29T09:15:20.611160+08:00 | 2026-11-28T14:35:16.419204+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/src/search.hpp | 10888 | 2026-11-28T17:27:56.719341+08:00 | 2026-11-28T14:36:21.263260+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/src/search_check.cpp | 2987 | 2026-11-28T14:46:51.933866+08:00 | 2026-11-28T14:42:39.001900+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/__pycache__/check_pentanomial.cpython-314.pyc | 3912 | 2026-11-30T20:21:42.813335+08:00 | 2026-11-30T20:21:42.813236+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/__pycache__/trials.cpython-314.pyc | 12076 | 2026-11-29T01:17:03.616758+08:00 | 2026-11-29T01:17:03.616690+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/arena.cpp | 5011 | 2026-11-29T03:18:07.714650+08:00 | 2026-11-28T17:18:48.962871+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/blunder_probe.cpp | 4081 | 2026-11-29T09:24:56.419496+08:00 | 2026-11-29T09:24:56.417183+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/check_context.py | 1324 | 2026-11-28T17:59:31.412891+08:00 | 2026-11-28T17:59:31.410943+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/check_pentanomial.py | 1316 | 2026-11-29T09:31:29.627522+08:00 | 2026-11-29T09:31:29.625424+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/data_audit.py | 1882 | 2026-11-28T18:07:30.876597+08:00 | 2026-11-28T18:07:30.872579+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/deep.py | 3134 | 2026-11-28T18:36:15.171520+08:00 | 2026-11-28T17:45:04.087990+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/deep_teacher.cpp | 1771 | 2026-11-28T18:18:45.737185+08:00 | 2026-11-28T17:43:37.282135+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/diagnose_labels.py | 4033 | 2026-11-29T09:28:01.227827+08:00 | 2026-11-29T09:26:39.410927+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/flag_leaf_probe.cpp | 3334 | 2026-11-29T09:31:58.340485+08:00 | 2026-11-29T09:29:57.917214+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/fly_report.py | 8612 | 2026-11-28T18:37:54.756843+08:00 | 2026-11-28T18:24:20.359348+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/fly_search.py | 777 | 2026-11-28T18:29:00.859245+08:00 | 2026-11-28T18:16:06.429594+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/fly_smp.py | 1207 | 2026-11-28T18:29:00.863277+08:00 | 2026-11-28T18:21:22.229408+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/gate.py | 904 | 2026-11-28T17:40:19.338836+08:00 | 2026-11-28T17:40:19.335847+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/kernel_profile.cpp | 3597 | 2026-11-29T09:21:53.199454+08:00 | 2026-11-29T09:13:14.906890+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/kernel_samples.py | 1806 | 2026-11-29T09:26:51.140551+08:00 | 2026-11-29T09:14:35.563556+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/leaf_overlay.py | 550 | 2026-11-29T09:31:58.318089+08:00 | 2026-11-29T09:31:58.316253+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/move_scope.hpp | 1440 | 2026-11-28T17:27:56.719823+08:00 | 2026-11-28T17:20:54.383918+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/performance.cpp | 1052 | 2026-11-28T17:46:45.491961+08:00 | 2026-11-28T17:46:45.490547+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/player.hpp | 4922 | 2026-11-29T11:05:24.830022+08:00 | 2026-11-28T18:15:36.995182+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/report.py | 9368 | 2026-11-28T18:01:32.276353+08:00 | 2026-11-28T17:48:13.335663+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/search.hpp | 18498 | 2026-11-29T11:05:24.829136+08:00 | 2026-11-28T17:27:56.718472+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/shared_table.hpp | 545 | 2026-11-29T03:14:56.251044+08:00 | 2026-11-29T03:14:56.250933+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/smp_profile.cpp | 2812 | 2026-11-29T03:18:07.715103+08:00 | 2026-11-28T18:21:22.218899+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/sprt.cpp | 10157 | 2026-11-29T11:14:36.063617+08:00 | 2026-11-29T09:23:14.172770+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/sprt_engine.cpp | 1481 | 2026-11-29T09:23:14.172117+08:00 | 2026-11-29T09:23:14.170336+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/spsa_pair.cpp | 1545 | 2026-11-29T11:14:36.063935+08:00 | 2026-11-29T11:02:27.743137+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/teacher_openings.py | 1725 | 2026-11-28T18:18:45.750076+08:00 | 2026-11-28T18:18:45.743704+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/trials.py | 4794 | 2026-11-28T18:25:42.729036+08:00 | 2026-11-28T17:22:59.125232+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/undo_check.cpp | 1983 | 2026-11-28T17:27:56.720932+08:00 | 2026-11-28T17:20:54.442565+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/upgrade/web_qa.cjs | 6630 | 2026-11-29T09:16:06.339837+08:00 | 2026-11-28T17:37:05.426323+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/web/__pycache__/server.cpython-314.pyc | 30105 | 2026-12-03T13:17:53.330150+08:00 | 2026-12-03T13:17:53.329899+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/web/board.js | 8387 | 2026-11-29T09:11:14.944499+08:00 | 2026-11-28T17:32:22.390659+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/web/engine.cpp | 5784 | 2026-11-29T03:18:07.715482+08:00 | 2026-11-28T17:30:14.759917+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/web/server.py | 15128 | 2026-12-04T16:56:42.695511+08:00 | 2026-11-29T03:14:07.247550+08:00 |

### 补充数据类二进制（同一七天窗口，与脚本及可执行文件分列）

| 绝对路径 | 字节 | mtime | birthtime |
|---|---|---|---|
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/data/deep-pilot.bin | 4231104 | 2026-11-28T18:48:03.551991+08:00 | 2026-11-28T18:48:03.551138+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/data/gen7-independent.bin | 4940640 | 2026-11-29T01:54:55.475766+08:00 | 2026-11-29T01:54:55.457165+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/data/gen7-quiet.bin | 23903712 | 2026-11-29T01:44:25.183505+08:00 | 2026-11-29T01:44:25.019981+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/data/gen8-081100000.bin | 954960 | 2026-11-29T02:19:20.089640+08:00 | 2026-11-29T02:18:20.074895+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/data/gen8-pure-expanded.bin | 86047632 | 2026-11-29T03:27:59.492905+08:00 | 2026-11-29T03:27:57.172330+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/data/gen8-pure-independent.bin | 846528 | 2026-11-29T02:58:38.405308+08:00 | 2026-11-29T02:57:08.344495+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/data/gen8-pure-train.bin | 74338800 | 2026-11-29T03:21:09.441424+08:00 | 2026-11-29T03:21:07.842134+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/build/resume-smoke.HbGzKx/q.raw | 0 | 2026-12-03T09:01:57.394011+08:00 | 2026-12-03T09:01:57.387285+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/pool/afk-gen20-train.rows | 170400000 | 2026-12-03T23:38:39.430642+08:00 | 2026-12-03T23:38:39.037785+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/pool/gen13-holdout20k.rows | 1206000 | 2026-12-02T22:04:10.455991+08:00 | 2026-12-02T22:04:10.450276+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/pool/gen13-holdout20k.tsv.gz | 17983 | 2026-12-03T08:35:33.009120+08:00 | 2026-12-03T08:35:33.008282+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/pool/gen15-35m.tsv.gz | 2318090 | 2026-12-03T08:35:33.008145+08:00 | 2026-12-03T08:35:33.006540+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/ab-ep14-64.nnue | 107660 | 2026-12-03T09:08:48.011026+08:00 | 2026-12-03T09:05:22.620746+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/ab-ep20-64.nnue | 107660 | 2026-12-03T09:15:07.608567+08:00 | 2026-12-03T09:11:18.446799+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/ab-ep20-vs-ep14-50ms.moves.gz | 120281 | 2026-12-03T09:21:56.136356+08:00 | 2026-12-03T09:21:56.057832+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/ab-ep30-64.nnue | 107660 | 2026-12-03T12:03:35.212996+08:00 | 2026-12-03T12:00:08.579500+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/ab-ep30-vs-ep20-50ms.moves.gz | 145306 | 2026-12-03T12:16:10.105492+08:00 | 2026-12-03T12:16:10.021034+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen17/late-wdl.nnue | 107660 | 2026-12-03T14:58:06.273104+08:00 | 2026-12-03T14:58:06.272328+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen17/previous-release/candidate.nnue | 107660 | 2026-12-03T15:32:50.697212+08:00 | 2026-12-03T15:32:50.697135+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen17/release/candidate.nnue | 107660 | 2026-12-03T15:32:50.697832+08:00 | 2026-12-03T15:32:50.697756+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen17/student.nnue | 107660 | 2026-12-03T14:50:48.285885+08:00 | 2026-12-03T14:50:48.285779+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen17/teacher.nnue | 107660 | 2026-12-03T13:54:23.722178+08:00 | 2026-12-03T13:54:23.721976+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen18/late-wdl-s090.nnue | 107660 | 2026-12-03T18:35:28.961012+08:00 | 2026-12-03T18:35:28.960905+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen18/late-wdl.nnue | 107660 | 2026-12-03T16:47:32.128777+08:00 | 2026-12-03T16:47:32.127834+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen18/previous-release/candidate.nnue | 107660 | 2026-12-03T17:23:16.237542+08:00 | 2026-12-03T17:23:16.237455+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen18/release/candidate.nnue | 107660 | 2026-12-03T17:23:16.238294+08:00 | 2026-12-03T17:23:16.238079+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen18/student.nnue | 107660 | 2026-12-03T16:39:16.636900+08:00 | 2026-12-03T16:39:16.636791+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen18/teacher.nnue | 107660 | 2026-12-03T15:38:11.080873+08:00 | 2026-12-03T15:38:11.080831+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen19/armA.nnue | 107660 | 2026-12-03T18:42:00.441408+08:00 | 2026-12-03T18:42:00.441321+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen19/armB.nnue | 107660 | 2026-12-03T18:50:38.531074+08:00 | 2026-12-03T18:50:38.530859+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen19/student.nnue | 107660 | 2026-12-03T19:03:32.090091+08:00 | 2026-12-03T19:03:32.090035+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen19/teacher.nnue | 107660 | 2026-12-03T17:28:18.050149+08:00 | 2026-12-03T17:28:18.046962+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen20/student.nnue | 107660 | 2026-12-03T23:39:58.315050+08:00 | 2026-12-03T23:39:58.314105+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/gen20/teacher.nnue | 107660 | 2026-12-03T22:13:49.701313+08:00 | 2026-12-03T22:13:49.700483+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/wdl15/student.nnue | 107660 | 2026-12-03T13:28:47.881645+08:00 | 2026-12-03T13:28:47.881356+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen16-20/wdl15/teacher.nnue | 107660 | 2026-12-03T13:27:24.479356+08:00 | 2026-12-03T13:27:24.479289+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen17-200ms.moves.gz | 76353 | 2026-12-03T15:32:50.651644+08:00 | 2026-12-03T15:32:50.600249+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen17-50ms.moves.gz | 272459 | 2026-12-03T15:20:34.805421+08:00 | 2026-12-03T15:20:34.649798+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen17-anchor-gen15.moves.gz | 127622 | 2026-12-03T15:38:09.662471+08:00 | 2026-12-03T15:38:09.581710+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen17-late-vs-merit.moves.gz | 279925 | 2026-12-03T15:09:39.811173+08:00 | 2026-12-03T15:09:39.634283+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen18-200ms.moves.gz | 82031 | 2026-12-03T17:23:16.179514+08:00 | 2026-12-03T17:23:16.130265+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen18-50ms.moves.gz | 261958 | 2026-12-03T17:08:04.637206+08:00 | 2026-12-03T17:08:04.477479+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen18-anchor-gen15.moves.gz | 127706 | 2026-12-03T17:28:16.724559+08:00 | 2026-12-03T17:28:16.650718+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-gen18-late-vs-merit.moves.gz | 272286 | 2026-12-03T16:57:57.882158+08:00 | 2026-12-03T16:57:57.712014+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-wdl15-b20.moves.gz | 308531 | 2026-12-03T13:48:52.413662+08:00 | 2026-12-03T13:48:52.265949+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/afk-wdl15-formal-50ms.moves.gz | 141672 | 2026-12-03T13:54:22.296135+08:00 | 2026-12-03T13:54:22.196048+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/agy-gen18-s090-vs-ep1.moves.gz | 143245 | 2026-12-03T18:41:00.652954+08:00 | 2026-12-03T18:41:00.553365+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/agy-gen19-armB-vs-armA.moves.gz | 307351 | 2026-12-03T19:03:32.011127+08:00 | 2026-12-03T19:03:31.807033+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/agy-gen19-formal-50ms.moves.gz | 301112 | 2026-12-03T19:15:23.456648+08:00 | 2026-12-03T19:15:23.272984+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/agy-gen20-formal-200ms.moves.gz | 90688 | 2026-12-04T00:14:39.537178+08:00 | 2026-12-04T00:14:39.472560+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/agy-gen20-formal-50ms.moves.gz | 373967 | 2026-12-04T00:00:01.650344+08:00 | 2026-12-04T00:00:01.418716+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/candidate.nnue | 107660 | 2026-12-05T08:18:38.907714+08:00 | 2026-12-05T08:18:38.907631+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-bridge-128.nnue | 199408 | 2026-11-29T13:53:44.747312+08:00 | 2026-11-29T13:53:40.775531+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-bridge-64.nnue | 103408 | 2026-11-29T13:53:28.559830+08:00 | 2026-11-29T13:53:24.745140+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-final-128.nnue | 199408 | 2026-11-29T14:09:30.146700+08:00 | 2026-11-29T14:09:13.781629+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-final-64.nnue | 103408 | 2026-11-29T14:09:04.867420+08:00 | 2026-11-29T14:09:04.866531+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-pilot62-128.nnue | 199408 | 2026-11-29T13:49:37.333091+08:00 | 2026-11-29T13:49:37.331615+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-pilot62-64.nnue | 103408 | 2026-11-29T13:49:30.689832+08:00 | 2026-11-29T13:49:30.689687+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-warm-128.nnue | 199408 | 2026-11-29T13:52:08.247106+08:00 | 2026-11-29T13:52:08.246915+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/clean-warm-64.nnue | 103408 | 2026-11-29T13:52:02.016268+08:00 | 2026-11-29T13:52:02.016083+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/compact/candidate.nnue | 103348 | 2026-11-29T01:44:37.130699+08:00 | 2026-11-29T01:44:37.130598+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/exp2-50ms-screlu-vs-crelu.moves.gz | 121111 | 2026-12-02T22:53:11.015089+08:00 | 2026-12-02T22:53:10.900849+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/exp2-crelu-scratch-64.nnue | 107660 | 2026-12-02T22:37:24.824852+08:00 | 2026-12-02T22:30:53.310154+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/exp2-screlu-scratch-64.nnue | 107660 | 2026-12-02T22:46:45.999043+08:00 | 2026-12-02T22:39:39.666077+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/g21p-g18-vs-g15-200ms.moves.gz | 79357 | 2026-12-04T09:06:26.058519+08:00 | 2026-12-04T09:06:26.011975+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/g21p-g20-wdl05-vs-g18-200ms.moves.gz | 85379 | 2026-12-04T09:50:10.496519+08:00 | 2026-12-04T09:50:10.430763+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/g21p-g20-wdl05-vs-g18-50ms.moves.gz | 308249 | 2026-12-04T10:02:28.125971+08:00 | 2026-12-04T10:02:27.931440+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/g21p-g20-wdl05-vs-wdl15-200ms.moves.gz | 84451 | 2026-12-04T09:25:02.730086+08:00 | 2026-12-04T09:25:02.684869+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/g21p-g20-wdl05-vs-wdl15-50ms.moves.gz | 283060 | 2026-12-04T09:36:00.278926+08:00 | 2026-12-04T09:36:00.104838+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen10-a-64.nnue | 103408 | 2026-12-02T08:14:14.429389+08:00 | 2026-12-02T08:12:42.966868+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen10-b-64.nnue | 109676 | 2026-12-02T08:17:29.700491+08:00 | 2026-12-02T08:15:18.245618+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen10-baseline-9b973223.nnue | 103408 | 2026-12-02T13:02:20.948212+08:00 | 2026-12-02T13:02:20.947015+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen11-a-64.nnue | 103408 | 2026-12-02T11:57:48.547218+08:00 | 2026-12-02T11:55:48.449428+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen11-b1-64.nnue | 107660 | 2026-12-02T12:00:55.195554+08:00 | 2026-12-02T11:59:26.938162+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen11-b2-64.nnue | 109676 | 2026-12-02T12:03:58.666726+08:00 | 2026-12-02T12:02:48.661764+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen11-baseline-899bf0b1.nnue | 107660 | 2026-12-02T18:52:36.822717+08:00 | 2026-12-02T18:52:36.822549+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12-a-64.nnue | 107660 | 2026-12-02T15:28:58.666986+08:00 | 2026-12-02T15:28:58.666521+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12-c1-64.nnue | 116044 | 2026-12-02T15:29:54.238847+08:00 | 2026-12-02T15:29:54.237464+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12full-35m.tsv.gz | 2313066 | 2026-12-02T22:04:10.468358+08:00 | 2026-12-02T22:04:10.465780+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12full-b1-64.nnue | 107660 | 2026-12-02T18:19:28.921540+08:00 | 2026-12-02T18:19:28.921438+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12full-b1-scratch-64.nnue | 107660 | 2026-12-02T18:19:22.994739+08:00 | 2026-12-02T18:14:20.983771+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12full-b1-warm-64.nnue | 107660 | 2026-12-02T18:13:06.009429+08:00 | 2026-12-02T18:09:12.483119+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12full-b2-64.nnue | 109676 | 2026-12-02T18:23:09.308856+08:00 | 2026-12-02T18:20:50.872567+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen12full-holdout20k.tsv.gz | 17732 | 2026-12-02T22:04:10.469038+08:00 | 2026-12-02T22:04:10.468636+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen13-200ms-b1-vs-base.moves.gz | 77319 | 2026-12-02T22:29:44.045360+08:00 | 2026-12-02T22:29:43.988971+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen13-35m.tsv.gz | 2324624 | 2026-12-02T22:04:18.271231+08:00 | 2026-12-02T22:04:17.915684+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen13-50ms-b1-vs-base.moves.gz | 127865 | 2026-12-02T22:14:29.380028+08:00 | 2026-12-02T22:14:29.300986+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen13-b1-64.nnue | 107660 | 2026-12-02T22:07:08.360284+08:00 | 2026-12-02T22:05:15.810024+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen13-holdout20k.tsv.gz | 17983 | 2026-12-02T22:04:10.465329+08:00 | 2026-12-02T22:04:10.458569+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen14-200ms-b1-vs-base.moves.gz | 65659 | 2026-12-03T00:28:46.762581+08:00 | 2026-12-03T00:28:46.706091+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen14-35m.tsv.gz | 2316120 | 2026-12-03T00:05:56.533371+08:00 | 2026-12-03T00:05:56.195383+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen14-50ms-b1-vs-base.moves.gz | 145087 | 2026-12-03T00:18:09.809381+08:00 | 2026-12-03T00:18:09.671641+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen14-50ms-b1-vs-gen3.moves.gz | 85275 | 2026-12-03T00:31:58.823956+08:00 | 2026-12-03T00:31:58.760836+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen14-b1-64.nnue | 107660 | 2026-12-03T00:11:25.877884+08:00 | 2026-12-03T00:07:00.732483+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen14_prev_96facb7b.nnue | 107660 | 2026-12-03T00:31:58.829549+08:00 | 2026-12-03T00:31:58.829040+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen15-200ms-b1-vs-base.moves.gz | 67498 | 2026-12-03T08:58:55.740289+08:00 | 2026-12-03T08:58:55.684941+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen15-35m.tsv.gz | 2318090 | 2026-12-03T08:35:32.997360+08:00 | 2026-12-03T08:35:32.644043+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen15-50ms-b1-vs-base.moves.gz | 144599 | 2026-12-03T08:47:52.471049+08:00 | 2026-12-03T08:47:52.357123+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen15-50ms-b1-vs-gen3.moves.gz | 89814 | 2026-12-03T09:02:12.037325+08:00 | 2026-12-03T09:02:11.976799+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen15-b1-64.nnue | 107660 | 2026-12-03T08:40:29.599826+08:00 | 2026-12-03T08:36:39.183706+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen15_prev_58ce183a.nnue | 107660 | 2026-12-03T09:02:12.042506+08:00 | 2026-12-03T09:02:12.039701+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-b20-hinge-B6-50ms.moves.gz | 292642 | 2026-12-03T13:10:28.506940+08:00 | 2026-12-03T13:10:28.331504+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-b20-hinge-gen15-200ms.moves.gz | 81945 | 2026-12-03T13:26:56.254489+08:00 | 2026-12-03T13:26:56.187625+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-b20-hinge-gen15-50ms.moves.gz | 135003 | 2026-12-03T13:15:40.151203+08:00 | 2026-12-03T13:15:39.965889+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-200ms.moves.gz | 86565 | 2026-12-04T22:20:23.703642+08:00 | 2026-12-04T22:20:23.649821+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen15-50ms.moves.gz | 273741 | 2026-12-04T22:04:57.412543+08:00 | 2026-12-04T22:04:57.243010+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-200ms.moves.gz | 83397 | 2026-12-04T22:46:16.087864+08:00 | 2026-12-04T22:46:16.042444+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/arena/gen7/results/pure-vs-gen17-50ms.moves.gz | 291277 | 2026-12-04T22:32:20.022043+08:00 | 2026-12-04T22:32:19.841297+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/gen16-pure.nnue | 107660 | 2026-12-04T21:50:41.273449+08:00 | 2026-12-04T21:48:42.180817+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/sample-train.rows | 161913552 | 2026-12-04T21:47:46.409325+08:00 | 2026-12-04T21:47:44.835359+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-pure-control/sample-val.rows | 8390016 | 2026-12-04T21:47:46.415061+08:00 | 2026-12-04T21:47:44.835410+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall-B-vs-A-200ms.moves.gz | 75011 | 2026-12-03T11:59:06.862759+08:00 | 2026-12-03T11:59:06.818189+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall-B-vs-A-50ms.moves.gz | 280406 | 2026-12-03T11:44:42.056973+08:00 | 2026-12-03T11:44:41.843634+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/A.nnue | 107660 | 2026-12-03T11:21:25.845093+08:00 | 2026-12-03T11:17:47.367392+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/B.nnue | 107660 | 2026-12-03T11:24:39.861587+08:00 | 2026-12-03T11:22:59.578087+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/B20-hinge.nnue | 107660 | 2026-12-03T12:52:58.876701+08:00 | 2026-12-03T12:49:46.027723+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/mix.nnue | 107660 | 2026-12-03T11:31:31.645737+08:00 | 2026-12-03T11:28:48.770699+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/test64.rows | 1314816 | 2026-12-03T11:16:36.565538+08:00 | 2026-12-03T11:16:36.563719+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen16-wall/val64.rows | 1277184 | 2026-12-03T11:16:36.563097+08:00 | 2026-12-03T11:16:36.560605+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine-ep10-screen-50ms.moves.gz | 163861 | 2026-12-04T23:08:34.081989+08:00 | 2026-12-04T23:08:33.979019+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine-ep15-screen-50ms.moves.gz | 140381 | 2026-12-04T23:14:29.765438+08:00 | 2026-12-04T23:14:29.679657+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine-ep6-formal-200ms.moves.gz | 74365 | 2026-12-04T23:38:00.937257+08:00 | 2026-12-04T23:38:00.897866+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine-ep6-formal-50ms.moves.gz | 287202 | 2026-12-04T23:25:50.663598+08:00 | 2026-12-04T23:25:50.479968+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine-ep6-screen-50ms.moves.gz | 125732 | 2026-12-04T23:01:33.995408+08:00 | 2026-12-04T23:01:33.914777+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine/ep10/student.nnue | 107660 | 2026-12-04T22:51:41.298540+08:00 | 2026-12-04T22:51:41.298177+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine/ep15/student.nnue | 107660 | 2026-12-04T22:56:21.765885+08:00 | 2026-12-04T22:56:21.765605+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-cosine/ep6/student.nnue | 107660 | 2026-12-04T22:48:33.020930+08:00 | 2026-12-04T22:48:33.020817+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-push/gen20_wdl05.nnue | 107660 | 2026-12-04T09:10:18.931788+08:00 | 2026-12-04T09:10:18.931690+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-push/gen21/teacher.nnue | 107660 | 2026-12-04T10:22:51.524171+08:00 | 2026-12-04T10:22:51.523088+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen21-push/test-end16.rows | 229872 | 2026-12-04T10:22:51.337453+08:00 | 2026-12-04T10:22:51.333271+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen7-baseline-90edf599.nnue | 103408 | 2026-11-29T01:53:27.217950+08:00 | 2026-11-29T01:53:27.217950+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen7-games.bin | 608132 | 2026-11-29T02:17:47.119010+08:00 | 2026-11-29T02:09:13.441653+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen8-baseline-5236abfe.nnue | 103408 | 2026-12-01T18:58:36.361694+08:00 | 2026-12-01T18:58:36.359850+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen9-final-128.nnue | 199408 | 2026-11-30T19:56:20.601259+08:00 | 2026-11-30T19:56:20.600681+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen9-final-64.nnue | 103408 | 2026-11-30T19:55:33.286057+08:00 | 2026-11-30T19:55:33.284566+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen9-games.tsv.gz | 420926 | 2026-11-30T19:58:26.801483+08:00 | 2026-11-30T19:58:26.647877+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gen9-h12-baseline-5aa3866a.nnue | 103408 | 2026-12-02T08:44:56.700037+08:00 | 2026-12-02T08:44:56.698896+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen18-init-h16.nnue | 108332 | 2026-12-04T17:03:14.467251+08:00 | 2026-12-04T17:03:14.467177+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen18-init-h32.nnue | 109676 | 2026-12-04T17:02:33.438166+08:00 | 2026-12-04T17:02:33.438050+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/epoch1.nnue | 107660 | 2026-12-04T20:07:01.999153+08:00 | 2026-12-04T20:07:01.998678+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/previous-release/candidate.nnue | 107660 | 2026-12-04T20:45:46.838150+08:00 | 2026-12-04T20:45:46.838095+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/release/candidate.nnue | 107660 | 2026-12-04T20:45:46.838660+08:00 | 2026-12-04T20:45:46.838629+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-00.rows | 40481232 | 2026-12-04T18:13:41.870463+08:00 | 2026-12-04T18:13:41.559823+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-01.rows | 40991904 | 2026-12-04T18:51:17.635810+08:00 | 2026-12-04T18:51:17.320615+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-02.rows | 40295184 | 2026-12-04T19:28:54.518230+08:00 | 2026-12-04T19:28:54.191386+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/sample-03.rows | 38243520 | 2026-12-04T20:06:13.040008+08:00 | 2026-12-04T20:06:12.775964+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/split-train.rows | 152082240 | 2026-12-04T20:06:14.346615+08:00 | 2026-12-04T20:06:13.356683+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/split-val.rows | 7929600 | 2026-12-04T20:06:14.350729+08:00 | 2026-12-04T20:06:13.356790+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/student.nnue | 107660 | 2026-12-04T20:07:32.936131+08:00 | 2026-12-04T20:07:32.934987+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/teacher.nnue | 107660 | 2026-12-04T17:35:21.172469+08:00 | 2026-12-04T17:35:21.172406+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/gen21/train.rows | 160011840 | 2026-12-04T20:06:13.234489+08:00 | 2026-12-04T20:06:13.060401+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/golden-v2/wide-h16/student.nnue | 108332 | 2026-12-04T17:07:26.079788+08:00 | 2026-12-04T17:07:26.079647+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gv2-gen21-200.moves.gz | 83640 | 2026-12-04T20:45:46.745109+08:00 | 2026-12-04T20:45:46.696146+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gv2-gen21-50.moves.gz | 272755 | 2026-12-04T20:30:58.632085+08:00 | 2026-12-04T20:30:58.455386+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gv2-gen21-anchor15.moves.gz | 126454 | 2026-12-04T20:51:13.026693+08:00 | 2026-12-04T20:51:12.947758+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gv2-gen21-ep3-vs-ep1.moves.gz | 290600 | 2026-12-04T20:19:47.523181+08:00 | 2026-12-04T20:19:47.292698+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gv2-wide-h16-200.moves.gz | 93553 | 2026-12-04T17:35:21.091003+08:00 | 2026-12-04T17:35:21.036066+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/gv2-wide-h16-50.moves.gz | 294719 | 2026-12-04T17:20:11.719725+08:00 | 2026-12-04T17:20:11.481014+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/h12-12k-64.nnue | 103408 | 2026-12-01T18:30:57.733994+08:00 | 2026-12-01T18:30:57.733854+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/h12-6k-64.nnue | 103408 | 2026-12-01T18:30:45.525947+08:00 | 2026-12-01T18:30:44.333485+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/h12-b4-64.nnue | 398812 | 2026-12-01T18:39:13.431234+08:00 | 2026-12-01T18:39:13.430829+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/formal50/match.moves.gz | 279676 | 2026-12-05T02:20:41.660651+08:00 | 2026-12-05T02:20:41.451314+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-0.rows | 41024544 | 2026-12-05T00:15:49.179806+08:00 | 2026-12-05T00:15:48.769230+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-1.rows | 40988016 | 2026-12-05T00:53:28.587097+08:00 | 2026-12-05T00:53:28.092323+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-2.rows | 40869456 | 2026-12-05T01:31:07.708300+08:00 | 2026-12-05T01:31:07.340323+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/prepared-3.rows | 40752240 | 2026-12-05T02:08:21.003963+08:00 | 2026-12-05T02:08:20.479478+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-00.rows | 40385616 | 2026-12-05T00:15:50.119115+08:00 | 2026-12-05T00:15:49.620787+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-01.rows | 40349088 | 2026-12-05T00:53:29.355950+08:00 | 2026-12-05T00:53:28.987613+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-02.rows | 40230528 | 2026-12-05T01:31:08.490697+08:00 | 2026-12-05T01:31:08.109681+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/sample-03.rows | 40114656 | 2026-12-05T02:08:21.804643+08:00 | 2026-12-05T02:08:21.412242+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/split-train.rows | 152919696 | 2026-12-05T02:08:24.453936+08:00 | 2026-12-05T02:08:22.909679+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/split-val.rows | 8160192 | 2026-12-05T02:08:24.455341+08:00 | 2026-12-05T02:08:22.909846+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/student.nnue | 107660 | 2026-12-05T02:09:40.473873+08:00 | 2026-12-05T02:09:40.473739+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/teacher.nnue | 107660 | 2026-12-04T23:38:12.070155+08:00 | 2026-12-04T23:38:12.069991+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen22/train.rows | 161079888 | 2026-12-05T02:08:22.795173+08:00 | 2026-12-05T02:08:21.810320+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/anchor15-50/match.moves.gz | 136279 | 2026-12-05T05:21:02.410095+08:00 | 2026-12-05T05:21:02.320989+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/formal200/match.moves.gz | 73895 | 2026-12-05T05:15:18.889460+08:00 | 2026-12-05T05:15:18.845556+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/formal50/match.moves.gz | 287515 | 2026-12-05T05:03:35.201731+08:00 | 2026-12-05T05:03:35.019432+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-0.rows | 40761936 | 2026-12-05T02:58:20.088240+08:00 | 2026-12-05T02:58:19.750921+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-1.rows | 40697184 | 2026-12-05T03:36:00.576242+08:00 | 2026-12-05T03:36:00.198236+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-2.rows | 40786272 | 2026-12-05T04:13:42.992213+08:00 | 2026-12-05T04:13:42.627609+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/prepared-3.rows | 40564368 | 2026-12-05T04:50:52.170742+08:00 | 2026-12-05T04:50:51.833669+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/previous-release/candidate.nnue | 107660 | 2026-12-05T05:15:19.003292+08:00 | 2026-12-05T05:15:19.003004+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/release/candidate.nnue | 107660 | 2026-12-05T05:15:19.004182+08:00 | 2026-12-05T05:15:19.003893+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-00.rows | 40124112 | 2026-12-05T02:58:20.809767+08:00 | 2026-12-05T02:58:20.523442+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-01.rows | 40058256 | 2026-12-05T03:36:01.447852+08:00 | 2026-12-05T03:36:01.043812+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-02.rows | 40147344 | 2026-12-05T04:13:43.799508+08:00 | 2026-12-05T04:13:43.420646+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/sample-03.rows | 39958704 | 2026-12-05T04:50:52.970071+08:00 | 2026-12-05T04:50:52.600958+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/split-train.rows | 152254656 | 2026-12-05T04:50:54.767181+08:00 | 2026-12-05T04:50:53.663637+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/split-val.rows | 8033760 | 2026-12-05T04:50:54.761617+08:00 | 2026-12-05T04:50:53.663711+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/student.nnue | 107660 | 2026-12-05T04:52:12.791079+08:00 | 2026-12-05T04:52:12.790555+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/teacher.nnue | 107660 | 2026-12-05T02:20:41.753590+08:00 | 2026-12-05T02:20:41.753204+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen23/train.rows | 160288416 | 2026-12-05T04:50:53.548541+08:00 | 2026-12-05T04:50:53.088121+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/anchor15-50/match.moves.gz | 139406 | 2026-12-05T08:24:31.682204+08:00 | 2026-12-05T08:24:31.594620+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/formal200/match.moves.gz | 84840 | 2026-12-05T08:18:31.644756+08:00 | 2026-12-05T08:18:31.597139+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/formal50/match.moves.gz | 300946 | 2026-12-05T08:04:51.680457+08:00 | 2026-12-05T08:04:51.490730+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-0.rows | 40671744 | 2026-12-05T05:58:43.267534+08:00 | 2026-12-05T05:58:42.793313+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-1.rows | 40691520 | 2026-12-05T06:36:24.556053+08:00 | 2026-12-05T06:36:24.136751+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-2.rows | 40747104 | 2026-12-05T07:14:06.778486+08:00 | 2026-12-05T07:14:06.354255+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/prepared-3.rows | 40658112 | 2026-12-05T07:51:14.281273+08:00 | 2026-12-05T07:51:13.721852+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/previous-release/candidate.nnue | 107660 | 2026-12-05T08:18:31.764153+08:00 | 2026-12-05T08:18:31.764075+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/release/candidate.nnue | 107660 | 2026-12-05T08:18:31.764730+08:00 | 2026-12-05T08:18:31.764690+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-00.rows | 40032816 | 2026-12-05T05:58:44.139716+08:00 | 2026-12-05T05:58:43.716038+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-01.rows | 40052592 | 2026-12-05T06:36:25.414997+08:00 | 2026-12-05T06:36:25.000582+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-02.rows | 40108176 | 2026-12-05T07:14:07.660201+08:00 | 2026-12-05T07:14:07.236890+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/sample-03.rows | 40019184 | 2026-12-05T07:51:15.253127+08:00 | 2026-12-05T07:51:14.749839+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/split-train.rows | 152328384 | 2026-12-05T07:51:18.105325+08:00 | 2026-12-05T07:51:16.658562+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/split-val.rows | 7884384 | 2026-12-05T07:51:18.098507+08:00 | 2026-12-05T07:51:16.658635+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/student.nnue | 107660 | 2026-12-05T07:52:36.962652+08:00 | 2026-12-05T07:52:36.962524+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/teacher.nnue | 107660 | 2026-12-05T05:21:02.509484+08:00 | 2026-12-05T05:21:02.509200+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen24/train.rows | 160212768 | 2026-12-05T07:51:16.551704+08:00 | 2026-12-05T07:51:15.410774+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-0.rows | 40659456 | 2026-12-05T09:02:13.009341+08:00 | 2026-12-05T09:02:12.613566+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-1.rows | 40689600 | 2026-12-05T09:39:56.488919+08:00 | 2026-12-05T09:39:56.100087+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-2.rows | 40970640 | 2026-12-05T10:17:42.406146+08:00 | 2026-12-05T10:17:42.021973+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/prepared-3.rows | 41037888 | 2026-12-05T10:54:44.095636+08:00 | 2026-12-05T10:54:43.734691+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-00.rows | 40020528 | 2026-12-05T09:02:14.186256+08:00 | 2026-12-05T09:02:13.476893+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-01.rows | 40050672 | 2026-12-05T09:39:57.607125+08:00 | 2026-12-05T09:39:56.953644+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-02.rows | 40331712 | 2026-12-05T10:17:43.277100+08:00 | 2026-12-05T10:17:42.857981+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/sample-03.rows | 40398960 | 2026-12-05T10:54:45.153395+08:00 | 2026-12-05T10:54:44.557379+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/split-train.rows | 152739168 | 2026-12-05T10:54:48.539612+08:00 | 2026-12-05T10:54:46.616848+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/split-val.rows | 8062704 | 2026-12-05T10:54:48.540903+08:00 | 2026-12-05T10:54:46.616925+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/student.nnue | 107660 | 2026-12-05T10:56:17.534912+08:00 | 2026-12-05T10:56:17.534794+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/teacher.nnue | 107660 | 2026-12-05T08:24:31.795704+08:00 | 2026-12-05T08:24:31.794302+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/overnight-gen22-25/gen25/train.rows | 160801872 | 2026-12-05T10:54:46.512584+08:00 | 2026-12-05T10:54:45.161725+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/step2/tree-fixed.csv.gz | 246 | 2026-11-29T10:11:30.964059+08:00 | 2026-11-29T10:11:30.963911+08:00 |
| /Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/step2/tree-games.csv.gz | 100990 | 2026-11-29T10:11:31.055542+08:00 | 2026-11-29T10:11:31.054883+08:00 |

## 附录 D　采样、构建、搜索、网页与排重的带行号原文


### gen7/golden_build.py · L1–L28


```text
   1  """Isolated NEON builds. Virtual headers and executables stay under golden-h*."""
   2  from pathlib import Path
   3  import subprocess
   4  import numpy as np
   5  from gen11_b1_build import NNUE_NET, GEN7_NET, overlay, ROOT, BUILD
   6  
   7  def build(width, sampler_only=False):
   8      tag = f'golden-h{width}'
   9      if width == 8:
  10          vfs = BUILD/'gen11b1.json'
  11      else:
  12          base = NNUE_NET.replace('Hidden=8,', f'Hidden={width},').replace('JQNN64P8', f'JQN64H{width}')
  13          game = GEN7_NET.replace('JQG11B11', f'JQG21H{width}').replace('JQNN64P8', f'JQN64H{width}')
  14          vfs = overlay(tag, {'nnue/network.hpp': base, 'gen7/initiative/network.hpp': game})
  15      targets = [('gen7/gen21_sample.cpp','-sampler',['-DJUNQI_INITIATIVE'])] if sampler_only else [
  16          ('gen7/gen10_sample.cpp','-legacy-sampler',['-DJUNQI_INITIATIVE']),
  17          ('gen7/check.cpp','-check',['-DJUNQI_INITIATIVE']),
  18          ('gen7/gen11_b1_parity.cpp','-parity',['-DJUNQI_INITIATIVE']),
  19          ('upgrade/smp_profile.cpp','-profile',['-DJUNQI_GEN7','-DJUNQI_GEN7_NETWORK','-DJUNQI_INITIATIVE']),
  20          ('upgrade/sprt_engine.cpp','.dylib',['-DSPRT_GEN7','-dynamiclib','-fvisibility=hidden','-fvisibility-inlines-hidden']),
  21          ('web/engine.cpp','-web',['-DJUNQI_GEN7','-DJUNQI_GEN7_NETWORK','-DJUNQI_INITIATIVE'])]
  22      for src,suffix,opts in targets:
  23          path=BUILD/(tag+suffix)
  24          tmp=path.with_name(path.name+'.building')
  25          subprocess.run(['clang++','-O3','-std=c++20','-mcpu=native','-flto','-DNDEBUG',
  26                          '-ivfsoverlay',str(vfs),*opts,src,'-o',tmp],cwd=ROOT,check=True)
  27          tmp.replace(path)
  28  
```


### gen7/gen11_b1_build.py · L218–L252


```text
 218  def overlay(tag, files):
 219      entries = []
 220      for path, source in files.items():
 221          output = BUILD / (tag + '-' + path.replace('/', '-'))
 222          output.write_text(source)
 223          entries.append({'type': 'file', 'name': str(ROOT / path), 'external-contents': str(output)})
 224      path = BUILD / (tag + '.json')
 225      path.write_text(json.dumps({'version': 0, 'use-external-names': False, 'roots': entries}))
 226      return path
 227  
 228  
 229  def main():
 230      ap = argparse.ArgumentParser()
 231      ap.add_argument('--web', action='store_true', help='Also build gen11b1-web binary')
 232      args = ap.parse_args()
 233  
 234      BUILD.mkdir(parents=True, exist_ok=True)
 235      vfs = overlay('gen11b1', {
 236          'nnue/network.hpp': NNUE_NET,
 237          'gen7/initiative/network.hpp': GEN7_NET,
 238      })
 239      flags = ['clang++', '-O3', '-std=c++20', '-mcpu=native', '-flto', '-DNDEBUG', '-ivfsoverlay', str(vfs)]
 240      targets = [
 241          ('gen7/check.cpp', 'gen11b1-check', ['-DJUNQI_INITIATIVE']),
 242          ('gen7/gen10_sample.cpp', 'gen12-sampler', ['-DJUNQI_INITIATIVE']),
 243          ('upgrade/sprt_engine.cpp', 'gen11b1.dylib', ['-DSPRT_GEN7', '-fvisibility=hidden', '-fvisibility-inlines-hidden', '-dynamiclib']),
 244          ('upgrade/smp_profile.cpp', 'gen11b1-profile', ['-DJUNQI_GEN7', '-DJUNQI_GEN7_NETWORK', '-DJUNQI_INITIATIVE']),
 245          ('gen7/gen11_b1_parity.cpp', 'gen11b1-parity', ['-DJUNQI_INITIATIVE']),
 246      ]
 247      if args.web:
 248          targets.append(('web/engine.cpp', 'gen11b1-web', ['-DJUNQI_GEN7', '-DJUNQI_GEN7_NETWORK', '-DJUNQI_INITIATIVE']))
 249      for src, out_name, opts in targets:
 250          subprocess.run(flags + opts + [str(ROOT / src), '-o', str(BUILD / out_name)], cwd=ROOT, check=True)
 251          print('built', out_name, flush=True)
 252  
```


### gen7/run_overnight.py · L327–L356


```text
 327      """A proposed book repeats canonical openings or contains an excluded group."""
 328  
 329  
 330  def build_book_and_arena(name: str, seed: int, pairs: int, all_groups: set[str]):
 331      lines = [l.strip() for l in (B / 'target-openings.txt').read_text().splitlines() if l.strip()]
 332      strong_lines = [l for l in lines if l != '- -']
 333      rng = random.Random(seed)
 334      picked_strong = [rng.choice(strong_lines) for _ in range(pairs // 2)]
 335      schedule = ['- -'] * (pairs // 2) + picked_strong
 336      rng.shuffle(schedule)
 337      assert len(schedule) == pairs
 338      openings_rel = f'gen7/results/{name}-openings.txt'
 339      openings_path = ROOT / openings_rel
 340      openings_path.write_text('\n'.join(schedule) + '\n')
 341  
 342      arena_src = (B / 'clean-formal-arena.cpp').read_text().replace(
 343          'gen7/results/clean-formal-openings.txt',
 344          openings_rel,
 345      )
 346      arena_cpp = B / f'{name}-arena.cpp'
 347      arena_bin = B / f'{name}-arena'
 348      arena_cpp.write_text(arena_src)
 349      subprocess.run(
 350          ['clang++', '-O3', '-std=c++20', '-mcpu=native', '-flto', '-DNDEBUG', '-ldl', str(arena_cpp), '-o', str(arena_bin)],
 351          cwd=ROOT, check=True,
 352      )
 353      formal = hash_book_groups(name, openings_rel, seed, pairs)
 354      overlap = len(set(formal) & all_groups)
 355      if len(set(formal)) != pairs or overlap:
 356          raise OpeningBookOverlap(f'{name}: {len(set(formal))}/{pairs} unique pairs, {overlap} historical overlaps')
```


### build/gen11b1-gen7-initiative-network.hpp · L93–L107


```text
  93  }
  94  inline int score(const State& s){
  95      int v=s.turn,b=phase(s);Bits a=roadFront(s.mobile[v]),d=roadFront(s.mobile[1-v]);
  96      auto us=inputs(s,v,a,d),them=inputs(s,1-v,d,a);const auto& w=*s.residual;
  97      int delta=w.tempoBias[b];for(int i=0;i<Fields;++i)delta+=w.value[b][us[i]]-w.value[b][them[i]]+w.tempoTable[b][us[i]];
  98      return std::clamp((base(s,b)*w.scale[b]+128*delta)/1024,-16000,16000);
  99  }
 100  using Player=std::function<Decision(const State&,Limits,const Visits*)>;
 101  inline Player make(const std::string& id,Progress cb={}){
 102      require(id=="smp17" || id=="s17","initiative kernel");
 103      if(id=="smp17")return multiPlayer<LateReduction,State,score>(SafeContacts,std::move(cb));
 104      auto s=std::make_shared<TrialSearch<State,LateReduction>>(score,SafeContacts,nullptr,0,std::move(cb));
 105      return [s](const State& p,Limits l,const Visits* v){return s->choose(p,l,v);};
 106  }
 107  }
```


### build/gen11b1-nnue-network.hpp · L1–L100


```text
   1  #pragma once
   2  #include "../src/search.hpp"
   3  #include "context.hpp"
   4  #include <arm_neon.h>
   5  #include <cstring>
   6  #include <fstream>
   7  #include <memory>
   8  
   9  namespace junqi {
  10  constexpr int Width=64, Hidden=8, FeaturesN=1490, Phases=8;
  11  constexpr auto slotStart=[]{
  12      std::array<int,Kinds> offsets{};
  13      for (int k=1;k<Kinds;++k) offsets[k]=offsets[k-1]+stock[k-1];
  14      return offsets;
  15  }();
  16  struct alignas(16) WeightsNN {
  17      int8_t rows[FeaturesN][Width];
  18      int16_t bias[Width];
  19      int8_t hidden[Hidden][Width];
  20      int32_t hb[Hidden];
  21      int16_t head[Phases][Hidden];
  22      int32_t tempo8[Phases];
  23      int16_t linear[FeaturesN];
  24      bool hasContext=false;
  25      int16_t context[ContextSize]{};
  26      static std::unique_ptr<WeightsNN> load(const char* file) {
  27          auto w=std::make_unique<WeightsNN>();
  28          std::ifstream in(file,std::ios::binary);
  29          char magic[8]{};
  30          in.read(magic,8);
  31          if (std::memcmp(magic,"JQNN64P8",8)) throw std::runtime_error("invalid Gen11B1 NNUE version or missing weights");
  32          w->hasContext=true;
  33          auto read=[&](auto& a){in.read(reinterpret_cast<char*>(&a),sizeof(a));};
  34          read(w->rows);read(w->bias);read(w->hidden);read(w->hb);read(w->head);read(w->tempo8);read(w->linear);read(w->context);
  35          if (!in || in.peek()!=EOF) throw std::runtime_error("invalid Gen11B1 NNUE payload length");
  36          return w;
  37      }
  38  };
  39  
  40  template<int Channels,class Weights> struct alignas(16) IncrementalFeatures {
  41      const Weights* net;
  42      alignas(16) int16_t acc[2][Channels];
  43      uint8_t counts[2][Kinds]{};
  44      bool mirror[2]{};
  45      int linearSum[2]{};
  46      explicit IncrementalFeatures(const Weights& w):net(&w) {
  47          for (auto& a:acc) std::memcpy(a,w.bias,sizeof(a));
  48      }
  49      void orient(const int* file) {
  50          for (int v=0;v<2;++v) mirror[v]=bool(file[v])^bool(v);
  51      }
  52      void update(int side,int kind,int sq,int delta,bool count) {
  53          const int n=counts[side][kind];
  54          if (count) counts[side][kind]+=delta;
  55          for (int v=0;v<2;++v) {
  56              int rel=side^v, s=v?59-sq:sq;
  57              if (mirror[v]) s+=4-2*(s%5);
  58              int sqRow=(rel*Kinds+kind)*Cells+s;
  59              int slotRow=1440+25*rel+slotStart[kind]+n-(delta<0);
  60              auto square=net->rows[sqRow];
  61              auto slot=count ? net->rows[slotRow] : nullptr;
  62              linearSum[v]+=delta*(net->linear[sqRow]+(count?net->linear[slotRow]:0));
  63              for (int i=0;i<Channels;i+=8) {
  64                  int16x8_t a=vld1q_s16(acc[v]+i);
  65                  int16x8_t weight=vmovl_s8(vld1_s8(square+i));
  66                  if (slot) weight=vaddw_s8(weight,vld1_s8(slot+i));
  67                  vst1q_s16(acc[v]+i,delta>0?vaddq_s16(a,weight):vsubq_s16(a,weight));
  68              }
  69          }
  70      }
  71  };
  72  using NetFeatures=IncrementalFeatures<Width,WeightsNN>;
  73  using NetPosition=BoardPosition<NetFeatures>;
  74  using NetSearch=BoardSearch<NetPosition>;
  75  inline int headValue(const NetFeatures& p,int v,int ph) {
  76      int8x16_t x[Width/16];
  77      for (int i=0;i<Width;i+=16) {
  78          auto a=vqmovn_s16(vld1q_s16(p.acc[v]+i));
  79          auto b=vqmovn_s16(vld1q_s16(p.acc[v]+i+8));
  80          x[i/16]=vmaxq_s8(vcombine_s8(a,b),vdupq_n_s8(0));
  81      }
  82      int sum=0;
  83      for (int j=0;j<Hidden;++j) {
  84          int32x4_t r=vdupq_n_s32(0);
  85          for (int i=0;i<Width;i+=16) r=vdotq_s32(r,x[i/16],vld1q_s8(p.net->hidden[j]+i));
  86          int h=std::clamp((vaddvq_s32(r)+p.net->hb[j]+32)>>6,0,127);
  87          sum+=h*p.net->head[ph][j];
  88      }
  89      return sum;
  90  }
  91  inline int netEval(const NetPosition& p) {
  92      int output=headValue(p,p.turn,0)-headValue(p,1-p.turn,0)+p.net->tempo8[0];
  93      int wide=p.linearSum[p.turn]-p.linearSum[1-p.turn];
  94      return std::clamp((output+16*wide)/128,-16000,16000);
  95  }
  96  }
```


### upgrade/shared_table.hpp · L1–L19


```text
   1  #pragma once
   2  #include "../src/search.hpp"
   3  #include <atomic>
   4  #include <functional>
   5  #include <memory>
   6  #include <thread>
   7  namespace junqi {
   8  // A single atomic publication covers both the verification key and all payload fields.
   9  struct SharedEntry {
  10      Key key{};
  11      Action move{};
  12      int16_t value{};
  13      uint8_t depth{}, bound{};
  14      uint16_t generation{};
  15  };
  16  static_assert(sizeof(SharedEntry)==16);
  17  using SharedTable=std::array<std::atomic<SharedEntry>,65536>;
  18  using Progress=std::function<void(const Decision&,const std::vector<Action>&)>;
  19  
```


### upgrade/search.hpp · L1–L416


```text
   1  #pragma once
   2  #include "shared_table.hpp"
   3  #include "../gen7/exchange.hpp"
   4  #include <functional>
   5  #include <atomic>
   6  #include <memory>
   7  #include <thread>
   8  
   9  namespace junqi {
  10  enum TrialOption : unsigned { LateReduction=1, ClusteredTable=2, GuardedNull=4, StaticBounds=8, SafeContacts=16, TieredOrdering=32, Aspiration=64, DepthReplacement=128, StaggeredDepth=256, ExactExchange=512, EvalCorrection=1024, LazyExchange=2048, FlagReplies=4096 };
  11  
  12  template<class State,unsigned Options,bool Shared=false>
  13  class TrialSearch {
  14      enum Bound : uint8_t { Exact, Lower, Upper };
  15      struct Entry {
  16          Key key=0;
  17          Action move;
  18          int16_t value=0;
  19          uint8_t depth=0;
  20          Bound bound=Exact;
  21          uint16_t generation=0;
  22      };
  23      struct Candidate { Action move; int order; };
  24      struct Moves {
  25          // At most 25 pieces, each with at most 59 destinations.
  26          Candidate data[25*(Cells-1)];
  27          int size=0;
  28          Action take(int i) {
  29              int best=i;
  30              for (int j=i+1;j<size;++j) if (data[j].order>data[best].order) best=j;
  31              std::swap(data[i],data[best]);
  32              return data[i].move;
  33          }
  34      };
  35      std::vector<Entry> tt,qtt;
  36      uint16_t generation=0;
  37      Key tableKey(const State& p) const {
  38          if constexpr (Options&ClusteredTable) {
  39              if (p.ply+MaxDepth+QDepth+8<Cap) return p.key;
  40          }
  41          return p.key^tables.clock[p.ply];
  42      }
  43      Entry& findSlot(Key key) {
  44          if constexpr (!(Options&ClusteredTable)) return tt[key&(tt.size()-1)];
  45          size_t start=key&(tt.size()-4);
  46          Entry* replace=&tt[start];int lowest=1000;
  47          for (int i=0;i<4;++i) {
  48              Entry& e=tt[start+i];
  49              if (!e.depth || e.key==key) return e;
  50              int quality=int(e.depth)+int(e.bound==Exact)*2-4*std::min<int>(8,uint16_t(generation-e.generation));
  51              if (quality<lowest) {lowest=quality;replace=&e;}
  52          }
  53          return *replace;
  54      }
  55      unsigned extra;
  56      SharedTable* shared;
  57      int lane;
  58      Progress onDepth;
  59      std::vector<Moves> lists;
  60      Entry lookup(Key key) {
  61          if constexpr (Shared) {
  62              auto s=(*shared)[key&65535].load(std::memory_order_relaxed);
  63              return {s.key,s.move,s.value,s.depth,Bound(s.bound),s.generation};
  64          }
  65          return findSlot(key);
  66      }
  67      void storeEntry(Entry e) {
  68          auto old=lookup(e.key);
  69          if (old.key==e.key && old.depth>e.depth) return;
  70          if ((extra & DepthReplacement) && old.key!=e.key && old.generation==generation
  71                  && old.depth+int(old.bound==Exact)>e.depth+2) return;
  72          if constexpr (Shared) {
  73              (*shared)[e.key&65535].store({e.key,e.move,e.value,e.depth,uint8_t(e.bound),e.generation},std::memory_order_relaxed);
  74          } else findSlot(e.key)=e;
  75      }
  76      static constexpr int QuietDepth=(Options&ExactExchange)?6:QDepth;
  77      struct Empty {};
  78      [[no_unique_address]] std::conditional_t<bool(Options&EvalCorrection),CorrectionTables,Empty> corr;
  79      Action previous[MaxDepth+QuietDepth+2]{};
  80      int staticValue(const State& p,int h){
  81          int v=eval(p);
  82          if constexpr (Options&EvalCorrection){
  83              int delta=corr.entry(p);
  84              if(h && previous[h].from<Cells)delta+=corr.previous[previous[h].index()];
  85              v=std::clamp(v+delta/256,129-Mate,Mate-129);
  86          }
  87          return v;
  88      }
  89      Action killers[MaxDepth+QuietDepth+2][2]{};
  90      int history[2][Cells*Cells]{};
  91      int (*eval)(const State&);
  92      Limits limits;
  93      Clock::time_point deadline;
  94      const Visits* past=nullptr;
  95      Decision stats;
  96      Action iterationBest;
  97      bool stopped=false;
  98      static int pack(int s,int h) { return s>Mate-128 ? s+h : s<128-Mate ? s-h : s; }
  99      static int unpack(int s,int h) { return pack(s,-h); }
 100      bool enter(bool quiet) {
 101          if (limits.nodes && stats.nodes>=limits.nodes) stopped=true;
 102          if (limits.milliseconds && (stats.nodes%32==0) && Clock::now()>=deadline) stopped=true;
 103          if (stopped) return false;
 104          ++stats.nodes;
 105          stats.qnodes+=quiet;
 106          return true;
 107      }
 108      int terminal(const State& p,int h) const {
 109          if (p.winner>=0) return h-Mate;
 110          if (p.ply>=Cap) return p.canMove() ? 0 : h-Mate;
 111          return Infinity;
 112      }
 113      int priority(const State& p,Action m,Action ttMove,int h) const {
 114          if (m==ttMove) return 1000000;
 115          int a=p.rank[m.from], d=p.rank[m.to];
 116          if (d==Flag) return 900000;
 117          if (d>=0) {
 118              int out=battle(a,d);
 119              int sign=p.turn ? -1 : 1;
 120              int own=sign*tables.value[p.turn][p.targetFile[p.turn]][a][m.from];
 121              int enemy=-sign*tables.value[1-p.turn][p.targetFile[1-p.turn]][d][m.to];
 122              int gain=(out>=0 ? enemy : 0)-(out<=0 ? own : 0);
 123              if (extra&TieredOrdering) {
 124                  if (a==Bomb && d>=8 && d<=Marshal) return 800000+enemy;
 125                  if (a==Engineer && d==Mine && distance(m.to,p.flag[1-p.turn])<=2) return 700000+gain;
 126                  if (gain>0) return 600000+gain;
 127              }
 128              return (gain>=0 ? 50000 : -50000)+gain;
 129          }
 130          if (m==killers[h][0]) return 40000;
 131          if (m==killers[h][1]) return 35000;
 132          int advance=distance(m.from,p.flag[1-p.turn])-distance(m.to,p.flag[1-p.turn]);
 133          int order=history[p.turn][m.index()]+advance*3;
 134          if constexpr (Shared) if (lane && h<2) order+=int(mix(m.index()+lane*4096)%17)-8;
 135          return order;
 136      }
 137      // In tactical-only mode keep every contact plus quiet moves that attack the flag.
 138      // Under direct threat, try every reply. A surviving attacker wins on its next move.
 139      bool generate(const State& p,int h,Action best,bool tacticalOnly) {
 140          Moves& list=lists[h];
 141          list.size=0;
 142          Bits men=p.mobile[p.turn], targets=p.occupied[1-p.turn]|(map.road[p.flag[1-p.turn]]&~map.hq);
 143          Bits threat=0;
 144          if constexpr (Options&FlagReplies) {
 145              // On the last ply the cap can save the defender. Otherwise the stationary
 146              // flag can only be saved by removing its sole adjacent mobile attacker.
 147              if (p.ply+1<Cap) threat=p.flagAttackers(1-p.turn);
 148          }
 149          bool any=false;
 150          while (men) {
 151              int from=pop(men);
 152              Bits dst=p.destinations(from,p.turn);
 153              any|=(dst!=0);
 154              if constexpr (Options&FlagReplies) {
 155                  if (threat) dst &= std::has_single_bit(threat) ? threat : 0;
 156              }
 157              if (tacticalOnly) dst&=targets;
 158              while (dst) {
 159                  Action m{uint8_t(from),uint8_t(pop(dst))};
 160                  if constexpr (Options&FlagReplies)
 161                      if (threat && battle(p.rank[from],p.rank[m.to])<0) continue;
 162                  if ((extra&SafeContacts) && tacticalOnly && p.rank[m.to]>=0
 163                         && battle(p.rank[from],p.rank[m.to])<0) continue;
 164                  if constexpr (Options&ExactExchange) {
 165                      if(p.rank[m.to]>=0 && p.rank[m.to]!=Flag){
 166                          int gain=junqi_see(p,m);
 167                          if(tacticalOnly && gain<0)continue;
 168                          int order=m==best?1000000:(gain>=0?50000:-50000)+gain;
 169                          list.data[list.size++]={m,order};
 170                          continue;
 171                      }
 172                  }
 173                  list.data[list.size++]={m,priority(p,m,best,h)};
 174              }
 175          }
 176          return any;
 177      }
 178      int quiet(const State& p,int left,int alpha,int beta,int h) {
 179          if (!enter(true)) return 0;
 180          if constexpr (Options&ClusteredTable) {
 181              Key key=tableKey(p)^mix(5000+left);
 182              Entry& e=qtt[key&(qtt.size()-1)];
 183              if (e.depth && e.key==key) {
 184                  int v=unpack(e.value,h);
 185                  if (e.bound==Exact || (e.bound==Lower && v>=beta) || (e.bound==Upper && v<=alpha)) return v;
 186              }
 187              int value=quietBody(p,left,alpha,beta,h);
 188              if (!stopped) e={key,{},int16_t(pack(value,h)),1,value<=alpha?Upper:value>=beta?Lower:Exact,generation};
 189              return value;
 190          }
 191          return quietBody(p,left,alpha,beta,h);
 192      }
 193      int quietBody(const State& p,int left,int alpha,int beta,int h) {
 194          int end=terminal(p,h);
 195          if (end!=Infinity) return end;
 196          if (p.flagAttackers(p.turn)) return Mate-h-1;
 197          // One legal move remains before the platform cap. No move can retain a
 198          // material advantage as a win here unless it actually immobilizes the opponent.
 199          if (p.ply==Cap-1) {
 200              Bits men=p.mobile[p.turn];
 201              bool any=false;
 202              while (men) {
 203                  int f=pop(men);
 204                  Bits dst=p.destinations(f,p.turn);
 205                  any|=(dst!=0);
 206                  while (dst) {
 207                      State child=p;
 208                      child.apply({uint8_t(f),uint8_t(pop(dst))});
 209                      if (!child.canMove()) return Mate-h-1;
 210                  }
 211              }
 212              return any ? 0 : h-Mate;
 213          }
 214          if (!left) {
 215              if constexpr (Options&FlagReplies) {
 216                  if (p.flagAttackers(1-p.turn)) {
 217                      if (!generate(p,h,{},false)) return h-Mate;
 218                      if (!lists[h].size) return h+2-Mate;
 219                  }
 220              }
 221              return p.canMove() ? staticValue(p,h) : h-Mate;
 222          }
 223          bool danger=p.flagAttackers(1-p.turn)!=0;
 224          int stand=danger ? -Infinity : staticValue(p,h);
 225          if (!danger && stand>=beta) return p.canMove() ? stand : h-Mate;
 226          if (!generate(p,h,{},!danger)) return h-Mate;
 227          if constexpr (Options&FlagReplies) if (danger && !lists[h].size) return h+2-Mate;
 228          int best=stand;
 229          alpha=std::max(alpha,best);
 230          Moves& moves=lists[h];
 231          for (int i=0;i<moves.size;++i) {
 232              Action m=moves.take(i);
 233              if constexpr(Options&LazyExchange){
 234                  static_assert(QuietDepth==3);
 235                  if(!danger && p.rank[m.to]>=0 && p.rank[m.to]!=Flag && junqi_see(p,m)<0)continue;
 236              }
 237  #ifdef JUNQI_QFILTER_TRIAL
 238              if constexpr (requires { p.skipTactic(m,stand,alpha); })
 239                  if (!danger && p.skipTactic(m,stand,alpha)) continue;
 240  #endif
 241              State child=p;
 242              child.apply(m);
 243              if constexpr(Options&EvalCorrection) previous[h+1]=m;
 244              int score=-quiet(child,left-1,-beta,-alpha,h+1);
 245              if (stopped) return 0;
 246              best=std::max(best,score);
 247              alpha=std::max(alpha,score);
 248              if (alpha>=beta) break;
 249          }
 250          return best;
 251      }
 252      int negamax(const State& p,int d,int alpha,int beta,int h,bool allowNull=true) {
 253          if (!d) return quiet(p,QuietDepth,alpha,beta,h);
 254          if (!enter(false)) return 0;
 255          int end=terminal(p,h);
 256          if (end!=Infinity) return end;
 257          Bits attack=p.flagAttackers(p.turn);
 258          if (attack) {
 259              if (!h) iterationBest={uint8_t(pop(attack)),uint8_t(p.flag[1-p.turn])};
 260              return Mate-h-1;
 261          }
 262          Key key=tableKey(p);
 263          Entry slot=lookup(key);
 264          Action preferred;
 265          const int originalAlpha=alpha;
 266          if (slot.depth && slot.key==key) {
 267              preferred=slot.move;
 268              int v=unpack(slot.value,h);
 269              if (h && slot.depth>=d && (slot.bound==Exact || (slot.bound==Lower && v>=beta)
 270                      || (slot.bound==Upper && v<=alpha))) return v;
 271          }
 272          if constexpr (Options&GuardedNull) {
 273              const bool safe=allowNull && h && d>=4 && beta==alpha+1 && std::abs(beta)<Mate-128
 274                  && p.ply+12<Cap && std::popcount(p.mobile[0])>=9 && std::popcount(p.mobile[1])>=9
 275                  && !p.flagAttackers(0) && !p.flagAttackers(1);
 276              if (safe && eval(p)>=beta && p.canMove()) {
 277                  State pass=p;pass.turn^=1;pass.key^=tables.side;++pass.ply;
 278                  int score=-negamax(pass,d-3-d/6,-beta,1-beta,h+1,false);
 279                  if (stopped) return 0;
 280                  if (score>=beta && (d<6 || negamax(p,d-2,alpha,beta,h,false)>=beta)) return beta;
 281              }
 282          }
 283          bool shallow=false;int staticScore=0;
 284          if constexpr (Options&StaticBounds) {
 285              shallow=h && d<=3 && beta==alpha+1 && std::abs(alpha)<Mate-256
 286                  && std::popcount(p.mobile[0])>=6 && std::popcount(p.mobile[1])>=6
 287                  && p.ply+10<Cap && !p.flagAttackers(0) && !p.flagAttackers(1);
 288              if (shallow) {
 289                  staticScore=eval(p);
 290                  if (staticScore>=beta+160*d && p.canMove()) return beta;
 291              }
 292          }
 293          if (!h && rootBest.from!=NoSquare) preferred=rootBest;
 294          if (!generate(p,h,preferred,false)) return h-Mate;
 295          if constexpr (Options&FlagReplies) if (!lists[h].size) {
 296              if (!h) iterationBest=stats.move;
 297              return h+2-Mate;
 298          }
 299          bool reducible=h && d>=3 && std::popcount(p.mobile[0])>=5 && std::popcount(p.mobile[1])>=5
 300              && !p.flagAttackers(1-p.turn);
 301          Moves& moves=lists[h];
 302          Action best;
 303          int value=-Infinity;
 304          for (int i=0;i<moves.size;++i) {
 305              Action m=moves.take(i);
 306              bool contact=p.rank[m.to]>=0;
 307              if constexpr (Options&StaticBounds) {
 308                  if (shallow && d<=2 && i>=4 && value>128-Mate && !contact
 309                      && staticScore+180*d<=alpha && !(map.camps&(bit(m.from)|bit(m.to))) && !(map.hq&bit(m.to))
 310                      && distance(m.to,p.flag[1-p.turn])>2 && distance(m.from,p.flag[p.turn])>2
 311                      && distance(m.to,p.flag[p.turn])>2) continue;
 312              }
 313              State child=p;
 314              child.apply(m);
 315              if constexpr(Options&EvalCorrection) previous[h+1]=m;
 316              // Root preference among recurrent lines. Never adjudicate a repetition.
 317              int cost=(!h && past && !contact) ? past->repeatCost(child) : 0;
 318              int lo=alpha+cost, hi=beta+cost, s;
 319              if (!i) s=-negamax(child,d-1,-hi,-lo,h+1);
 320              else {
 321                  int reduction=0;
 322                  if constexpr (Options&LateReduction) {
 323                      if (reducible && i>=4 && !contact && !(map.hq&bit(m.to)) && !child.flagAttackers(p.turn)
 324                          && m!=killers[h][0] && m!=killers[h][1])
 325                          reduction=1+int(i>=10 && d>=5 && beta==alpha+1);
 326                      stats.reductions+=reduction!=0;
 327                  }
 328                  s=-negamax(child,d-1-reduction,-lo-1,-lo,h+1);
 329                  if (reduction && s>lo && !stopped) s=-negamax(child,d-1,-lo-1,-lo,h+1);
 330                  if (s>lo && s<hi && !stopped) s=-negamax(child,d-1,-hi,-lo,h+1);
 331              }
 332              if (stopped) return 0;
 333              s-=cost;
 334              if (s>value) { value=s; best=m; }
 335              alpha=std::max(alpha,s);
 336              if (alpha>=beta) {
 337                  if (!contact) {
 338                      if (!(m==killers[h][0])) {
 339                          killers[h][1]=killers[h][0];
 340                          killers[h][0]=m;
 341                      }
 342                      int& weight=history[p.turn][m.index()];
 343                      weight+=d*d-weight*d*d/16384;
 344                  }
 345                  break;
 346              }
 347          }
 348          if constexpr(Options&EvalCorrection){
 349              if(best.from<Cells && p.rank[best.to]<0 && value>originalAlpha && value<beta && std::abs(value)<Mate-128){
 350                  int residual=value-eval(p);
 351                  CorrectionTables::update(corr.entry(p),residual,d);
 352                  if(h && previous[h].from<Cells)CorrectionTables::update(corr.previous[previous[h].index()],residual,d);
 353              }
 354          }
 355          if (!h) iterationBest=best;
 356          // Root values may include game-history preferences. Children never use them.
 357          if (!h) rootBest=best;
 358          else {
 359              storeEntry({key,best,int16_t(pack(value,h)),uint8_t(d),
 360                          value<=originalAlpha?Upper:value>=beta?Lower:Exact,generation});
 361          }
 362          return value;
 363      }
 364      // Walk only verified exact entries from this search, stopping at a bound or terminal.
 365      std::vector<Action> principalVariation(State state,const Decision& decision) {
 366          std::vector<Action> line;
 367          Action move=decision.move;
 368          for (int n=0;n<std::min(5,decision.depth);++n) {
 369              if (move.from>=Cells || move.to>=Cells || !(state.destinations(move.from,state.turn)&bit(move.to))) break;
 370              line.push_back(move);state.apply(move);
 371              if (state.result()!=Ongoing) break;
 372              auto key=tableKey(state);auto e=lookup(key);
 373              if (e.key!=key || e.bound!=Exact || e.depth<decision.depth-n-1 || e.generation!=generation) break;
 374              move=e.move;
 375          }
 376          return line;
 377      }
 378      Action rootBest;
 379  public:
 380      explicit TrialSearch(int (*e)(const State&)=evaluate,unsigned settings=0,SharedTable* table=nullptr,int worker=0,Progress callback={}):
 381          tt(Shared?0:1<<16),qtt((Options&ClusteredTable)?1<<17:0),extra(settings),shared(table),lane(worker),
 382          onDepth(std::move(callback)),lists(MaxDepth+QuietDepth+2),eval(e){}
 383      Decision choose(const State& p,Limits requested,const Visits* visited=nullptr,Clock::time_point until={}) {
 384          ++generation;
 385          limits=requested;
 386          stats={};
 387          stopped=false;
 388          past=visited;
 389          deadline=until!=Clock::time_point{} ? until : Clock::now()+std::chrono::milliseconds(limits.milliseconds);
 390          if (p.result()!=Ongoing) return stats;
 391          Bits men=p.mobile[p.turn];
 392          while (men) {
 393              int f=pop(men);
 394              Bits dst=p.destinations(f,p.turn);
 395              if (dst) { stats.move={uint8_t(f),uint8_t(pop(dst))}; break; }
 396          }
 397          rootBest={};
 398          const int firstDepth=1+(Shared && (extra&StaggeredDepth) ? (lane%2) : 0);
 399          for (int d=firstDepth;d<=std::min(limits.depth,MaxDepth);++d) {
 400              int low=-Infinity,high=Infinity;
 401              if ((extra&Aspiration) && d>=4 && std::abs(stats.score)<Mate-256) {
 402                  low=stats.score-65;high=stats.score+65;
 403              }
 404              int val=negamax(p,d,low,high,0);
 405              if (!stopped && (val<=low || val>=high)) val=negamax(p,d,-Infinity,Infinity,0);
 406              if (stopped) break;
 407              stats.score=val;
 408              stats.move=iterationBest;
 409              stats.depth=d;
 410              if (onDepth) onDepth(stats,principalVariation(p,stats));
 411              if (val>=Mate-d || val<=d-Mate) break;
 412          }
 413          return stats;
 414      }
 415  };
 416  }
```


### upgrade/player.hpp · L12–L51


```text
  12  template<unsigned Base,class State=NetPosition,int (*Evaluator)(const State&)=netEval>
  13  std::function<Decision(const State&,Limits,const Visits*)> multiPlayer(unsigned extra,Progress callback) {
  14      struct Team {
  15          std::shared_ptr<SharedTable> table=std::make_shared<SharedTable>();
  16          using Worker=TrialSearch<State,Base,true>;
  17          std::vector<std::unique_ptr<Worker>> workers;
  18          std::array<std::vector<Action>,4> lines;
  19          std::array<std::atomic<uint64_t>,4> reported{};
  20          Progress progress;
  21          Team(unsigned flags,Progress cb):progress(std::move(cb)){
  22              for (int i=0;i<4;++i) {
  23                  Progress observe;
  24                  if (progress) observe=[this,i](const Decision& d,const std::vector<Action>& pv){
  25                      lines[i]=pv;
  26                      reported[i].store(d.nodes,std::memory_order_relaxed);
  27                      if (!i) {
  28                          Decision live=d;
  29                          for(int j=1;j<4;++j)live.nodes+=reported[j].load(std::memory_order_relaxed);
  30                          progress(live,pv);
  31                      }
  32                  };
  33                  workers.emplace_back(std::make_unique<Worker>(Evaluator,flags,table.get(),i,std::move(observe)));
  34              }
  35          }
  36          Decision choose(const State& p,Limits l,const Visits* v){
  37              if (!l.milliseconds || l.nodes) throw std::invalid_argument("SMP requires a common wall clock");
  38              for(auto& n:reported)n.store(0,std::memory_order_relaxed);
  39              auto until=Clock::now()+std::chrono::milliseconds(l.milliseconds);
  40              std::array<Decision,4> results;std::array<std::thread,3> helpers;
  41              auto search=[&](int i){results[i]=workers[i]->choose(p,l,v,until);};
  42              for(int i=1;i<4;++i) helpers[i-1]=std::thread(search,i);
  43              search(0);for(auto& thread:helpers)thread.join();
  44              int best=0;
  45              for(int i=1;i<4;++i) if(results[i].depth>results[best].depth)best=i;
  46              Decision out=results[best];out.nodes=out.qnodes=out.reductions=0;
  47              for(auto& d:results){out.nodes+=d.nodes;out.qnodes+=d.qnodes;out.reductions+=d.reductions;}
  48              if(progress && out.depth) progress(out,lines[best]);
  49              return out;
  50          }
  51      };
```


### src/search.hpp · L8–L41


```text
   8  constexpr int Mate=30000, Infinity=32000, MaxDepth=32, QDepth=3;
   9  using Clock=std::chrono::steady_clock;
  10  struct Visits {
  11      std::unordered_map<Key,int> positions, armies[2];
  12      explicit Visits(const auto& p) {
  13          ++positions[p.key];
  14          for (int c=0;c<2;++c) ++armies[c][p.armyKey[c]];
  15      }
  16      void record(const auto& p,bool hit) {
  17          if (hit) {
  18              positions.clear();
  19              armies[0].clear();
  20              armies[1].clear();
  21          }
  22          ++positions[p.key];
  23          ++armies[1-p.turn][p.armyKey[1-p.turn]];
  24      }
  25      int repeatCost(const auto& child) const {
  26          auto pos=positions.find(child.key);
  27          int exact=pos==positions.end() ? 0 : pos->second;
  28          int mover=1-child.turn;
  29          auto army=armies[mover].find(child.armyKey[mover]);
  30          int own=army==armies[mover].end() ? 0 : army->second;
  31          return std::min(200,20*exact+12*own);
  32      }
  33  };
  34  struct Limits {
  35      int depth=MaxDepth;
  36      uint64_t nodes=12000;
  37      int milliseconds=0;
  38      bool lmr=false;
  39  };
  40  struct Decision {
  41      Action move;
```


### upgrade/sprt_engine.cpp · L1–L38


```text
   1  // Only the public board and played moves cross this interface. Build each
   2  // revision as a separate local dylib so its search state and TT stay private.
   3  #include "../gen7/initiative/network.hpp"
   4  using namespace junqi;
   5  namespace {
   6  #ifdef SPRT_GEN7
   7  using W=gen7::Weights;using S=gen7::State;using F=gen7::Features;
   8  auto player(const char* id){return gen7::make(id);}
   9  #else
  10  using W=WeightsNN;using S=NetPosition;using F=NetFeatures;
  11  auto player(const char* id){return makePlayer(id);}
  12  #endif
  13  struct MatchSide {
  14      std::unique_ptr<W> weights;
  15      S board;
  16      decltype(player("")) ai;
  17      Visits history;
  18      MatchSide(const Layout& l,const char* file,const char* id):
  19          weights(W::load(file)),board(l,F(*weights)),ai(player(id)),history(board){}
  20  };
  21  }
  22  #define API extern "C" __attribute__((visibility("default")))
  23  API void* sprt_open(const int8_t* codes,const char* file,const char* id){
  24      Layout l{};
  25      for(int i=0;i<Cells;++i)if(codes[i])l[i]={(codes[i]-1)/Kinds,(codes[i]-1)%Kinds};
  26      return new MatchSide(l,file,id);
  27  }
  28  API int sprt_choose(void* h,int ms){
  29      auto& p=*static_cast<MatchSide*>(h);
  30      return p.ai(p.board,{MaxDepth,0,ms},&p.history).move.index();
  31  }
  32  API int sprt_push(void* h,int move){
  33      auto& p=*static_cast<MatchSide*>(h);
  34      auto e=p.board.apply({uint8_t(move/60),uint8_t(move%60)});
  35      p.history.record(p.board,e.hit);
  36      return (p.board.result()+2)*8+(e.outcome+1)*2+e.hit;
  37  }
  38  API void sprt_close(void* h){delete static_cast<MatchSide*>(h);}
```


### web/engine.cpp · L88–L124


```text
  88          }
  89          std::cout<<']';
  90          if(d){std::cout<<",\"analysis\":";telemetry(*d,seconds,line);}
  91          std::cout<<'}'<<std::endl;
  92      }
  93  };
  94  }
  95  int main(int argc,char** argv){
  96      try{
  97          if(argc==2&&std::string(argv[1])=="geometry"){geometry();return 0;}
  98          require(argc==4 || argc==5,"weights plus two formations, optional method");auto w=PlayingWeights::load(argv[1]);Layout l{};
  99          for(int c:{0,1}){
 100              std::string a=argv[2+c];require(a.size()==30,"formation length");
 101              for(int i=0;i<30;++i)if(a[i]!='.')l[c?59-i:i]={c,a[i]-'A'};
 102          }
 103          validate(l);Game g(l,*w,argc==5?argv[4]:"gen3");g.state();std::string line;
 104          while(std::getline(std::cin,line)){
 105              try{
 106                  std::istringstream in(line);std::string op;int f,t;
 107                  in>>op;
 108                  if(op=="move"&&in>>f>>t){g.move(f,t);g.state();}
 109                  else if((op=="go" || op=="analyze")&&in>>t){
 110                      require((t==500||t==1500||t==3000)&&result(g.judge)==Ongoing,"invalid thinking time or game ended");
 111                      g.streaming=(op=="analyze");g.line.clear();g.start=Clock::now();auto d=g.ai(g.board,{MaxDepth,0,t},&g.history);
 112                      double sec=std::chrono::duration<double>(Clock::now()-g.start).count();
 113                      g.streaming=false;g.move(d.move.from,d.move.to);g.state(&d,sec);
 114                  }else if(op=="state")g.state();
 115                  else throw std::runtime_error("unknown action");
 116              }catch(std::exception const&){std::cout<<"{\"error\":\"着法无效，请重新选择。\"}"<<std::endl;}
 117          }
 118      }catch(std::exception const& e){std::cerr<<e.what()<<std::endl;return 1;}
 119  }
```


### web/index.html · L6–L13


```text
   6  <div id="setup"><label id="version-label" hidden>走棋引擎<select id="version"><option value="gen7">Gen 7 · 默认</option><option value="gen8">Gen 8 · 纯位置 NNUE</option></select></label><label>我方执色<select id="side"><option value="0">红方 · 先手</option><option value="1">蓝方 · 后手</option></select></label>
   7  <label>我方布阵<select id="own"><option value="custom">自己摆阵</option><option value="champ">旧单阵冠军</option><option value="mix">旧混合池抽阵</option></select></label>
   8  <label>AI 布阵<select id="style"><option value="mix">旧混合池抽阵</option><option value="champ">旧单阵冠军</option></select></label></div>
   9  <label class="time">AI 思考时间<select id="time"><option value="500">0.5 秒 / 步</option><option value="1500">1.5 秒 / 步</option><option value="3000">3.0 秒 / 步</option></select></label>
  10  <button id="start" class="primary">摆好，双方亮棋</button><button id="new" hidden>重新开局</button></section>
  11  <section id="meter" hidden><h3 id="analysis-heading">AI 上一手</h3><dl><div><dt>搜索深度</dt><dd id="depth">—</dd></div><div><dt>每秒节点</dt><dd id="speed">—</dd></div><div><dt>局势评分 <small>AI 视角</small></dt><dd id="score">—</dd></div></dl><p>预计走法 <span id="pv">—</span></p></section>
  12  <section id="logbox" hidden><h3>行棋记录</h3><ol id="log" reversed></ol></section>
  13  <details><summary>布阵与行棋规则</summary><p>军旗在大本营，地雷在后两排，炸弹不能放在最前排。开局前点两枚己子可以交换位置。双方确认后全盘亮棋，红方先走。</p><p>行营里的棋子免吃，进入大本营后不能再动。工兵能沿铁路转弯、能挖雷。炸弹碰子同归于尽。夺旗或困住对方即胜，满 1,023 手由裁判判定。</p></details>
```


### web/server.py · L31–L79


```text
  31  def gen7_release():
  32      manifest=(GEN7/('ready-to-test.json' if os.environ.get('JUNQI_GEN7_PREVIEW')=='1' else 'deployment.json')).resolve()
  33      base=manifest.parent
  34      if not manifest.is_file():return None
  35      record=json.loads(manifest.read_text())
  36      files={'weights':base/'candidate.nnue','locked_sha256':GEN7/'locked.json','red_sha256':GEN7/'red.json'}
  37      gate=json.loads((base/'admission.json').read_text())
  38      if (not gate['passed'] or gate['sha256']!=record['weights'] or record['kernel']!='smp'+gate['kernel'][1:]
  39              or any(hashlib.sha256(p.read_bytes()).hexdigest()!=record[k] for k,p in files.items())):
  40          raise RuntimeError('Gen 7 验收文件校验失败。')
  41      return record
  42  def gen8_release():
  43      name='ready-to-test.json' if os.environ.get('JUNQI_GEN8_PREVIEW')=='1' else 'deployment.json'
  44      manifest=GEN8/name
  45      if not manifest.exists():return None
  46      record=json.loads(manifest.read_text());gate=json.loads((GEN8/'admission.json').read_text())
  47      weight=GEN8/'candidate.nnue'
  48      files={'weights':weight,'locked_sha256':GEN8/'locked.json','red_sha256':GEN8/'red.json'}
  49      if (not gate['validated_for_play'] or gate['architecture']!='piece-square-screlu' or record['generation']!=8 or record['weights']!=gate['sha256']
  50              or record['architecture']!=gate['architecture'] or record['kernel']!='smp'+gate['kernel'][1:]
  51              or any(hashlib.sha256(p.read_bytes()).hexdigest()!=record[k] for k,p in files.items())):
  52          raise RuntimeError('Gen 8 验收文件校验失败。')
  53      return record,weight
  54  def active_engine(version='latest'):
  55      latest=gen8_release() if version=='gen8' else None
  56      if version=='gen8' and not latest:raise ValueError('Gen 8 暂不可用。')
  57      if latest:
  58          release,weight=latest
  59          return 'Gen 8 · 四核',release['kernel'],weight
  60      release=gen7_release()
  61      if release:return 'Gen 7 · 四核',release['kernel'],GEN7/'candidate.nnue'
  62      manifest=GEN6/('ready-to-test.json' if os.environ.get('JUNQI_GEN6_PREVIEW')=='1' else 'deployment.json')
  63      if manifest.is_file():
  64          record=json.loads(manifest.read_text())
  65          generation=record.get('generation',6)
  66          if generation not in (5,6):raise RuntimeError('未知引擎版本。')
  67          path=GEN6/'candidate.nnue' if generation==6 else ROOT/'fast/weights/gen5.nnue'
  68          if (hashlib.sha256(path.read_bytes()).hexdigest()!=record['weights']
  69                  or hashlib.sha256((GEN6/'locked.json').read_bytes()).hexdigest()!=record['locked_sha256']
  70                  or hashlib.sha256((GEN6/'red.json').read_bytes()).hexdigest()!=record['red_sha256']):
  71              raise RuntimeError('Gen 6 验收文件校验失败。')
  72          return f'Gen {generation} · 四核','smp17',path
  73      playing=ROOT/'fast/results/playing.json'
  74      if playing.exists():
  75          record=json.loads(playing.read_text())
  76          path=ROOT/'fast/weights/gen5.nnue'
  77          if record['generation']!=5 or hashlib.sha256(path.read_bytes()).hexdigest()!=record['sha256']:
  78              raise RuntimeError('Gen 5 权重校验失败。')
  79          return 'Gen 5 · 四核','smp17',path
```


### web/server.py · L110–L130


```text
 110  def active_formations(weight):
 111      if weight.parent==GEN8:return json.loads((GEN8/'locked.json').read_text()),'Gen 8'
 112      if weight==GEN7/'candidate.nnue':return json.loads((GEN7/'locked.json').read_text()),'Gen 7'
 113      manifest=GEN6/('ready-to-test.json' if os.environ.get('JUNQI_GEN6_PREVIEW')=='1' else 'deployment.json')
 114      if manifest.is_file() and json.loads(manifest.read_text())['weights']==hashlib.sha256(weight.read_bytes()).hexdigest():
 115          return json.loads((GEN6/'locked.json').read_text()),'跨流派'
 116      fast=weight==ROOT/'fast/weights/gen5.nnue'
 117      root=ROOT/('fast/finals' if fast else 'flywheel/results')
 118      if weight!=WEIGHT and (root/'deployment.json').exists():
 119          record=json.loads((root/'deployment.json').read_text())
 120          locked=root/'locked.json'
 121          if (hashlib.sha256(weight.read_bytes()).hexdigest()==record['weights']
 122              and hashlib.sha256(locked.read_bytes()).hexdigest()==record['locked_sha256']):
 123              return json.loads(locked.read_text()),('Gen 5' if fast else 'Gen 4')
 124      return ORACLE,'Gen 3'
 125  def pick(style,oracle):
 126      if style=='champ':a=oracle['champ']
 127      else:
 128          rows=[r for r in oracle['formations'] if Fraction(r['p'])>0]
 129          a=RNG.choices([r['layout'] for r in rows],[float(Fraction(r['p'])) for r in rows])[0]
 130      return a if RNG.randrange(2) else mirror(a)
```


### web/server.py · L160–L211


```text
 160  def action(data,observe=None):
 161      prune();op=data['op']
 162      if op=='new':
 163          side=data['human'];style=data['style'];own=data.get('own','custom')
 164          if type(side) is not int or side not in (0,1) or style not in ('champ','mix') or own not in ('champ','mix','custom'):
 165              raise ValueError('请选择执色和阵型。')
 166          old=data.get('previous')
 167          if old in GAMES:close(GAMES.pop(old))
 168          if len(GAMES)>=16:raise ValueError('本机已有 16 局，请关闭旧对局再开局。')
 169          token=secrets.token_urlsafe(20)
 170          version=data.get('version','latest')
 171          if version not in ('latest','gen7','gen8'):raise ValueError('未知引擎。')
 172          if version=='gen7' and gen7_release():
 173              label,kernel,weight='Gen 7 · 四核',gen7_release()['kernel'],GEN7/'candidate.nnue'
 174          else:label,kernel,weight=active_engine(version)
 175          pool,generation=active_formations(weight)
 176          g=dict(id=token,label=label,formation_generation=generation,kernel=kernel,weight=weight,human=side,phase='setup',own=(assemble(RNG,{}) if weight.parent==GEN8 else initial(RNG,RNG.randrange(12))) if own=='custom' else pick(own,pool),
 177                 hidden=pick(style,pool),revision=0,seen=time.monotonic())
 178          GAMES[token]=g;return snapshot(g)
 179      g=GAMES.get(data.get('id'))
 180      if not g:raise ValueError('这局已结束，请重新开局。')
 181      g['seen']=time.monotonic()
 182      if op=='state':return snapshot(g)
 183      if data.get('revision')!=g['revision']:raise ValueError('棋盘已更新，请刷新后重试。')
 184      if op=='reveal' and g['phase']=='setup':
 185          own=data.get('layout','')
 186          if not isinstance(own,str) or not valid(own):raise ValueError('摆阵不合法，请检查军旗、地雷、炸弹和棋子数。')
 187          boards=[own,g['hidden']] if g['human']==0 else [g['hidden'],own]
 188          binary=ROOT/'build/gen6-web' if g['weight']==GEN6/'candidate.nnue' else ENGINE
 189          if g['weight'].parent==GEN8:
 190              binary=ROOT/'build/gen8p-web'
 191          if g['weight']==GEN7/'candidate.nnue':
 192              variant=gen7_release().get('architecture','compact')
 193              web_bins={'initiative':'build/gen7i-web','initiative-p8':'build/gen11b1-web','initiative-p8-screlu':'build/gen13s-web','initiative-l2':'build/gen11b2-web'}
 194              for units in (16,32):
 195                  web_bins[f'initiative-p8-h{units}']=f'build/golden-h{units}-web'
 196              binary=ROOT/web_bins.get(variant,'build/gen7-net-web')
 197          g['proc']=subprocess.Popen([binary,g['weight'],*boards,g['kernel']],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
 198          try:receive(g)
 199          except Exception:close(g);g.pop('proc',None);raise
 200          g['phase']='play'
 201      elif g['phase']=='play' and g['state']['result']==-2:
 202          if op=='move' and g['state']['turn']==g['human']:
 203              f,t=data.get('from'),data.get('to')
 204              if type(f) is not int or type(t) is not int or not (0<=f<60 and 0<=t<60 and f*60+t in g['state']['legal']):
 205                  raise ValueError('这步走不到，请选高亮的落点。')
 206              cmd=f'move {f} {t}'
 207          elif op=='go' and g['state']['turn']!=g['human'] and data.get('ms') in (500,1500,3000):
 208              cmd=("analyze" if observe else "go")+f" {data['ms']}"
 209          else:raise ValueError('当前回合不能执行这项操作。')
 210          g['proc'].stdin.write(cmd+'\n');g['proc'].stdin.flush();receive(g,observe)
 211      else:raise ValueError('当前阶段不能执行这项操作。')
```


### gen7/sample_layout.hpp · L1–L43


```text
   1  #pragma once
   2  #include "../src/opening.hpp"
   3  #include <fstream>
   4  
   5  namespace junqi {
   6  inline std::vector<Layout> sampleBases() {
   7      std::ifstream book("build/target-openings.txt");
   8      std::vector<Layout> bases;
   9      std::string a, b;
  10      while (book >> a >> b) {
  11          if (a == "-") continue;
  12          Layout l{};
  13          for (int i = 0; i < 30; ++i) {
  14              if (a[i] != '.') l[i] = {0, a[i] - 'A'};
  15              if (b[i] != '.') l[59 - i] = {1, b[i] - 'A'};
  16          }
  17          validate(l);
  18          bases.push_back(l);
  19      }
  20      require(!bases.empty(), "missing strong setups");
  21      return bases;
  22  }
  23  
  24  inline Layout sampleLayout(uint32_t id, const std::vector<Layout>& bases, bool strong, std::mt19937_64& rng) {
  25      Layout l = strong ? bases[rng() % bases.size()] : opening(id);
  26      if (strong) {
  27          for (int c : {0, 1}) {
  28              for (int j = 0, n = 2 + rng() % 4; j < n; ++j) {
  29                  for (;;) {
  30                      int x = 30 * c + rng() % 30, y = 30 * c + rng() % 30;
  31                      if (l[x].side == c && l[y].side == c && l[x].rank != l[y].rank &&
  32                          allowedSetup(l[x].rank, y, c) && allowedSetup(l[y].rank, x, c)) {
  33                          std::swap(l[x], l[y]);
  34                          break;
  35                      }
  36                  }
  37              }
  38          }
  39      }
  40      validate(l);
  41      return l;
  42  }
  43  }
```


### gen7/sample_group.hpp · L1–L24


```text
   1  #pragma once
   2  #include "../src/opening.hpp"
   3  
   4  namespace junqi {
   5  inline std::array<unsigned char, 61> setupGroup(const Layout& l) {
   6      std::array<unsigned char, 61> best;
   7      best.fill(255);
   8      for (int v = 0; v < 4; ++v) {
   9          std::array<unsigned char, 61> key{};
  10          for (int i = 0; i < 60; ++i) {
  11              int j = (v & 2) ? 59 - i : i;
  12              if (v & 1) j += 4 - 2 * (j % 5);
  13              if (l[i].side >= 0) key[j] = 1 + l[i].rank + 12 * (l[i].side ^ (v >> 1));
  14          }
  15          best = std::min(best, key);
  16      }
  17      return best;
  18  }
  19  
  20  }
```


### src/opening.hpp · L4–L50


```text
   4  #include <stdexcept>
   5  #include <string>
   6  namespace junqi {
   7  inline void require(bool ok,const std::string& message) {
   8      if (!ok) throw std::runtime_error(message);
   9  }
  10  inline void validate(const Layout& l) {
  11      std::array<std::array<int,Kinds>,2> counts{};
  12      for (int p=0;p<Cells;++p) {
  13          Piece v=l[p];
  14          if (v.side<0) continue;
  15          require(v.side<2 && v.rank>=0 && v.rank<Kinds && allowedSetup(v.rank,p,v.side),"invalid setup square");
  16          ++counts[v.side][v.rank];
  17      }
  18      require(counts[0]==stock && counts[1]==stock,"incorrect setup inventory");
  19  }
  20  inline Layout opening(uint64_t seed) {
  21      Layout l{};
  22      for (int c=0;c<2;++c) {
  23          std::mt19937_64 rng(mix(seed*2+c));
  24          std::vector<int> cells;
  25          for (int p=c*30;p<(c+1)*30;++p) if (!(map.camps&bit(p))) cells.push_back(p);
  26          std::shuffle(cells.begin(),cells.end(),rng);
  27          for (int k:{Flag,Mine,Bomb,Engineer,3,4,5,6,7,8,9,Marshal})
  28              for (int j=0;j<stock[k];++j) {
  29                  auto it=std::find_if(cells.begin(),cells.end(),[&](int p){return allowedSetup(k,p,c);});
  30                  require(it!=cells.end(),"cannot place piece");
  31                  l[*it]={c,k};
  32                  cells.erase(it);
  33              }
  34      }
  35      validate(l);
  36      return l;
  37  }
  38  }
```


### rules/board.hpp · L10–L12


```text
  10  using Bits = uint64_t;
  11  constexpr int Cells=60, Kinds=12, Cap=1023;
  12  constexpr int Bomb=0, Flag=1, Engineer=2, Marshal=10, Mine=11;
```


### rules/board.hpp · L49–L61


```text
  49      }
  50      static bool blocked(int a,int b){if(a>b)std::swap(a,b);return (a==26&&b==31)||(a==28&&b==33);}
  51  };
  52  inline const BoardMap map{};
  53  inline bool allowedSetup(int kind,int sq,int side){
  54      int p=side?59-sq:sq;
  55      if(p>=30||(map.camps&bit(sq)))return false;
  56      if(kind==Flag)return p==1||p==3;
  57      if(kind==Mine)return p<10;
  58      if(kind==Bomb)return p<25;
  59      return true;
  60  }
  61  inline int battle(int a,int d){
```


### nnue/sample.hpp · L12–L28


```text
  12  using Sample=std::array<uint8_t,48>;
  13  inline Sample packSample(const auto& p,int score,uint32_t game) {
  14      Sample r{};
  15      for (int sq=0;sq<Cells;++sq) {
  16          if (p.rank[sq]<0) continue;
  17          unsigned code=1+p.rank[sq]+12*bool(p.occupied[1]&bit(sq));
  18          int shift=(5*sq)%8, byte=5*sq/8;
  19          r[byte]|=code<<shift;
  20          if (shift>3) r[byte+1]|=code>>(8-shift);
  21      }
  22      r[38]=p.turn;
  23      uint16_t s=static_cast<int16_t>(score);
  24      r[40]=s; r[41]=s>>8;
  25      r[42]=p.ply; r[43]=p.ply>>8;
  26      for (int i=0;i<4;++i) r[44+i]=game>>(8*i);
  27      return r;
  28  }
```


### gen8/prepare.cpp · L10–L30


```text
  10  template<class F> void rows(const Path& path,F callback){
  11      std::ifstream in(path,std::ios::binary);require(bool(in),"sample file missing");
  12      Sample row;
  13      while(in.read(reinterpret_cast<char*>(row.data()),row.size()))callback(row);
  14      require(in.eof() && !in.gcount(),"partial row");
  15  }
  16  struct Decoded { Layout layout{}; Key key; };
  17  Decoded decode(const Sample& r){
  18      Decoded data; Key sym[4]={};int side=r[38];require(side<2,"side");
  19      for(int v=0;v<4;++v)if(side^(v>>1))sym[v]=tables.side;
  20      for(int i=0;i<60;++i){
  21          int p=5*i/8,c=((r[p]+256*r[p+1])>>(5*i%8))&31;
  22          if(!c)continue;
  23          require(c<=24,"piece code");int s=(c-1)/12,k=(c-1)%12;data.layout[i]={s,k};
  24          for(int v=0;v<4;++v){
  25              int sq=(v&2)?59-i:i;if(v&1)sq+=4-2*(sq%5);
  26              sym[v]^=tables.piece[s^(v>>1)][k][sq];
  27          }
  28      }
  29      data.key=*std::min_element(sym,sym+4);return data;
  30  }
```


### gen7/gen10_prepare.cpp · L1–L150


```text
   1  #define main legacy_prepare_main
   2  #include "../gen8/prepare.cpp"
   3  #undef main
   4  #include <unordered_map>
   5  #include <sstream>
   6  
   7  int main(int argc, char** argv) {
   8      try {
   9          require(argc >= 5, "usage: raw_path tsv_path out_prefix split_mode(single|tv) [exclude_rows ...] [--exclude-tsv tsv ...]");
  10          std::string raw_path = argv[1];
  11          std::string tsv_path = argv[2];
  12          std::string out_prefix = argv[3];
  13          std::string split_mode = argv[4];
  14          require(split_mode == "single" || split_mode == "tv", "split_mode must be single or tv");
  15  
  16          std::vector<std::string> extra_rows;
  17          std::vector<std::string> extra_tsvs;
  18          bool in_tsvs = false;
  19          for (int i = 5; i < argc; ++i) {
  20              std::string arg = argv[i];
  21              if (arg == "--exclude-tsv") {
  22                  in_tsvs = true;
  23                  continue;
  24              }
  25              if (in_tsvs) extra_tsvs.push_back(arg);
  26              else extra_rows.push_back(arg);
  27          }
  28  
  29          std::ifstream meta(tsv_path);
  30          require(bool(meta), "missing tsv_path");
  31          std::unordered_map<uint32_t, uint64_t> group;
  32          uint32_t game;
  33          uint64_t hash;
  34          std::string line;
  35          int family, count;
  36          size_t total = 0;
  37          while (std::getline(meta, line)) {
  38              std::istringstream in(line);
  39              if (!(in >> game >> hash >> family >> count)) break;
  40              group[game] = hash;
  41              total += count;
  42          }
  43  
  44          std::ifstream raw(raw_path, std::ios::binary);
  45          require(bool(raw), "missing raw_path");
  46          std::vector<Sample> samples(total);
  47          raw.read(reinterpret_cast<char*>(samples.data()), total * sizeof(Sample));
  48          total = std::min(total, size_t(raw.gcount()) / 48);
  49          samples.resize(total);
  50  
  51          std::unordered_set<Key> keys;
  52          keys.reserve(total * 1.3 + 16);
  53          std::vector<Key> ids;
  54          ids.reserve(total);
  55          for (auto& r : samples) {
  56              auto k = decode(r).key;
  57              keys.insert(k);
  58              ids.push_back(k);
  59          }
  60          size_t distinct = keys.size();
  61          auto exclude = [&](Sample& r) { keys.erase(decode(r).key); };
  62          if (std::filesystem::exists("build/data")) {
  63              for (auto& path : std::filesystem::directory_iterator("build/data")) {
  64                  if (path.path().extension() == ".bin") rows(path.path(), exclude);
  65              }
  66          }
  67          if (std::filesystem::exists("build/target-minute.bin")) rows("build/target-minute.bin", exclude);
  68          for (const auto& er : extra_rows) {
  69              if (std::filesystem::exists(er)) rows(er, exclude);
  70          }
  71  
  72          std::unordered_set<uint64_t> excluded_groups;
  73          for (const auto& et : extra_tsvs) {
  74              std::ifstream tf(et);
  75              require(bool(tf), "missing exclude tsv");
  76              std::string tl;
  77              while (std::getline(tf, tl)) {
  78                  std::istringstream tin(tl);
  79                  uint32_t g; uint64_t h; int fam, cnt;
  80                  if (!(tin >> g >> h >> fam >> cnt)) break;
  81                  if (cnt > 0) excluded_groups.insert(h);
  82              }
  83          }
  84  
  85          size_t remaining = keys.size();
  86          const int num_splits = (split_mode == "single") ? 1 : 2;
  87          std::array<std::ofstream, 2> out;
  88          if (split_mode == "single") {
  89              out[0].open(out_prefix + ".rows", std::ios::binary);
  90              require(bool(out[0]), "cannot open single output");
  91          } else {
  92              out[0].open(out_prefix + "-train.rows", std::ios::binary);
  93              out[1].open(out_prefix + "-val.rows", std::ios::binary);
  94              require(bool(out[0]) && bool(out[1]), "cannot open tv outputs");
  95          }
  96  
  97          std::array<int, 2> counts{};
  98          std::array<int, 3> stages{};
  99          std::array<std::unordered_set<uint32_t>, 2> games;
 100          std::array<std::unordered_set<uint64_t>, 2> openings;
 101          size_t skipped_group = 0;
 102  
 103          for (size_t i = 0; i < total; ++i) {
 104              if (!keys.erase(ids[i])) continue;
 105              auto& r = samples[i];
 106              uint32_t id;
 107              std::memcpy(&id, r.data() + 44, 4);
 108              auto root = group.at(id);
 109              if (excluded_groups.count(root)) {
 110                  ++skipped_group;
 111                  continue;
 112              }
 113              int split = (split_mode == "single") ? 0 : (root % 100 < 5 ? 1 : 0);
 114              int n = 0;
 115              for (int j = 0; j < 60; ++j) n += bool(((r[5 * j / 8] + 256 * r[5 * j / 8 + 1]) >> (5 * j % 8)) & 31);
 116              ++stages[(n <= 36) + (n <= 22)];
 117              ++counts[split];
 118              games[split].insert(id);
 119              openings[split].insert(root);
 120              out[split].write(reinterpret_cast<char*>(r.data()), 48);
 121          }
 122  
 123          for (int a = 0; a < num_splits; ++a) {
 124              out[a].close();
 125              require(bool(out[a]), "write split");
 126              for (int b = 0; b < a; ++b) {
 127                  for (auto k : games[a]) require(!games[b].count(k), "game leakage");
 128                  for (auto k : openings[a]) require(!openings[b].count(k), "opening leakage");
 129              }
 130          }
 131          require(keys.empty(), "dedup error");
 132  
 133          std::cout << "{\"raw\":" << total
 134                    << ",\"unique_before_archive\":" << distinct
 135                    << ",\"new\":" << remaining
 136                    << ",\"skipped_group\":" << skipped_group
 137                    << ",\"kept\":" << (counts[0] + counts[1])
 138                    << ",\"stages\":[" << stages[0] << ',' << stages[1] << ',' << stages[2] << ']'
 139                    << ",\"splits\":[";
 140          for (int s = 0; s < num_splits; ++s) std::cout << (s ? "," : "") << counts[s];
 141          std::cout << "],\"games\":[";
 142          for (int s = 0; s < num_splits; ++s) std::cout << (s ? "," : "") << games[s].size();
 143          std::cout << "],\"opening_groups\":[";
 144          for (int s = 0; s < num_splits; ++s) std::cout << (s ? "," : "") << openings[s].size();
 145          std::cout << "]}\n";
 146      } catch (std::exception const& e) {
 147          std::cerr << e.what() << '\n';
 148          return 1;
 149      }
 150  }
```


### gen7/agy_supervisor.py · L225–L288


```text
 225  def split_fresh_val(directory: Path, expected_rows: int = 3550000) -> tuple[Path, Path, dict]:
 226      split_json = directory / 'split.json'
 227      tr_out = directory / 'split-train.rows'
 228      va_out = directory / 'split-val.rows'
 229      if split_json.exists() and tr_out.exists() and va_out.exists():
 230          info = rel.read(split_json)
 231          if tr_out.stat().st_size == info['train_rows'] * 48 and va_out.stat().st_size == info['val_rows'] * 48:
 232              return tr_out, va_out, info
 233  
 234      game_to_group = {}
 235      for tsv in sorted(directory.glob('sample-*.tsv')):
 236          with tsv.open() as f:
 237              for line in f:
 238                  gid, grp, _, cnt = map(int, line.split())
 239                  if cnt > 0:
 240                      game_to_group[gid] = grp
 241  
 242      raw_rows = tb.read_rows(directory / 'train.rows')
 243      total_rows = len(raw_rows)
 244      assert total_rows == expected_rows, f'Expected {expected_rows} rows, got {total_rows}'
 245  
 246      tr_part = tr_out.with_suffix('.rows.part')
 247      va_part = va_out.with_suffix('.rows.part')
 248      tr_cnt = 0
 249      va_cnt = 0
 250      tr_groups = set()
 251      va_groups = set()
 252      with tr_part.open('wb') as f_tr, va_part.open('wb') as f_va:
 253          for start in range(0, total_rows, 65536):
 254              chunk = raw_rows[start:start + 65536]
 255              gids = chunk[:, 44:48].copy().view('<u4').ravel()
 256              grps = np.array([game_to_group[int(g)] for g in gids], dtype=np.uint64)
 257              is_val = (grps % 20) == 0
 258              va_chunk = chunk[is_val]
 259              tr_chunk = chunk[~is_val]
 260              if len(va_chunk):
 261                  f_va.write(va_chunk.tobytes())
 262                  va_cnt += len(va_chunk)
 263                  va_groups.update(grps[is_val].tolist())
 264              if len(tr_chunk):
 265                  f_tr.write(tr_chunk.tobytes())
 266                  tr_cnt += len(tr_chunk)
 267                  tr_groups.update(grps[~is_val].tolist())
 268          f_tr.flush()
 269          os.fsync(f_tr.fileno())
 270          f_va.flush()
 271          os.fsync(f_va.fileno())
 272  
 273      overlap = len(tr_groups & va_groups)
 274      assert overlap == 0, f'Group overlap between split train/val: {overlap}'
 275      assert tr_cnt + va_cnt == total_rows, (tr_cnt, va_cnt, total_rows)
 276      tr_part.replace(tr_out)
 277      va_part.replace(va_out)
 278  
 279      info = dict(
 280          train_rows=tr_cnt,
 281          val_rows=va_cnt,
 282          train_groups=len(tr_groups),
 283          val_groups=len(va_groups),
 284          overlap=overlap,
 285          rule='group_id % 20 == 0',
 286          train_bytes=tr_out.stat().st_size,
 287          val_bytes=va_out.stat().st_size,
 288      )
```


### build/gv2-gen21-50-arena.cpp · L1–L195


```text
   1  // Paired pentanomial generalized SPRT. Every statistical look uses a prefix
   2  // of the prespecified opening sequence, never arrival order from the workers.
   3  #include "../src/opening.hpp"
   4  #include <dlfcn.h>
   5  #include <atomic>
   6  #include <chrono>
   7  #include <cmath>
   8  #include <fstream>
   9  #include <iomanip>
  10  #include <iostream>
  11  #include <map>
  12  #include <mutex>
  13  #include <optional>
  14  #include <thread>
  15  using namespace junqi;
  16  namespace {
  17  using Wall=std::chrono::steady_clock;
  18  using Histogram=std::array<int,5>;
  19  constexpr double boundary=2.94;
  20  double expected(double elo){return 1/(1+std::pow(10.,-elo/400));}
  21  double logLikelihood(const Histogram& h,double mean){
  22      // Multinomial maximum likelihood subject to sum(p_i*i/4)=mean.
  23      // Vanishing support mass lets the fit place mass in an empty extreme bin.
  24      double lo=-1/(1-mean),hi=1/mean;
  25      for(int j=0;j<70;++j){
  26          double t=(lo+hi)/2,derivative=0;
  27          for(int i=0;i<5;++i){double d=i*.25-mean;derivative+=(h[i]+1e-8)*d/(1+t*d);}
  28          if(derivative>0)lo=t;else hi=t;
  29      }
  30      double result=0,t=(lo+hi)/2;
  31      for(int i=0;i<5;++i)if(h[i])result-=h[i]*std::log1p(t*(i*.25-mean));
  32      return result; // constant independent of the hypothesis omitted
  33  }
  34  double llr(const Histogram& h,double e0,double e1){
  35      return logLikelihood(h,expected(e1))-logLikelihood(h,expected(e0));
  36  }
  37  struct Engine {
  38      void* lib;
  39      const char *weight,*method;
  40      void* (*open)(const int8_t*,const char*,const char*);
  41      int (*choose)(void*,int);
  42      int (*push)(void*,int);
  43      void (*close)(void*);
  44      Engine(char** args):lib(dlopen(args[0],RTLD_NOW|RTLD_LOCAL|RTLD_FIRST)),weight(args[1]),method(args[2]){
  45          if(!lib)throw std::runtime_error(dlerror());
  46          open=(decltype(open))dlsym(lib,"sprt_open");choose=(decltype(choose))dlsym(lib,"sprt_choose");
  47          push=(decltype(push))dlsym(lib,"sprt_push");close=(decltype(close))dlsym(lib,"sprt_close");
  48          require(open && choose && push && close,"incomplete engine API");
  49      }
  50      ~Engine(){dlclose(lib);}
  51  };
  52  struct Instance{
  53      Engine& e;void* h;
  54      Instance(Engine& e,const int8_t* board):e(e),h(e.open(board,e.weight,e.method)){}
  55      ~Instance(){e.close(h);}
  56  };
  57  struct TimeControl{int move=0;int64_t base=0,inc=0;};
  58  double number(const std::string& s){size_t n=0;double d=std::stod(s,&n);require(n==s.size()&&std::isfinite(d),"invalid number");return d;}
  59  TimeControl parseTime(std::string s){
  60      if(s.ends_with("ms")){
  61          double ms=number(s.substr(0,s.size()-2));require(ms>=1 && ms<=3000 && ms==int(ms),"invalid move time");
  62          return {int(ms),0,0};
  63      }
  64      auto k=s.find("s+");require(k!=s.npos && s.ends_with('s'),"use 10ms or 2s+0.02s");
  65      double b=number(s.substr(0,k)),i=number(s.substr(k+2,s.size()-k-3));
  66      require(b>=.001&&b<=3600&&i>=0&&i<=60,"invalid game clock");return {0,llround(b*1e6),llround(i*1e6)};
  67  }
  68  struct Game {int point=0,redPoint=0,flagged=-1;bool audited=false;std::vector<int> moves;std::vector<int64_t> times;int64_t flagTime=0;};
  69  int ending(const Referee& r){return r.win>=0?r.win:!r.canMove()?1-r.turn:r.ply==Cap?Draw:Ongoing;}
  70  void audit(const Layout& l,const Game& g,int result,const TimeControl& tc){
  71      Referee r(l);int64_t clock[2]={tc.base,tc.base};
  72      for(size_t i=0;i<g.moves.size();++i){
  73          auto m=g.moves[i];int side=r.turn;
  74          require(ending(r)==Ongoing && (r.views[side].destinations(m/60)&bit(m%60)),"referee rejected transcript");
  75          if(!tc.move){require(g.times[i]<clock[side],"played after flag");clock[side]+=tc.inc-g.times[i];}
  76          r.advance({m/60,m%60});
  77      }
  78      if(g.flagged>=0)require(!tc.move && ending(r)==Ongoing && r.turn==g.flagged && g.flagTime>=clock[r.turn] && result==1-r.turn,"invalid flag fall");
  79      else require(ending(r)==result,"referee ending differs");
  80  }
  81  std::optional<Game> play(Layout l,int color,Engine& candidate,Engine& baseline,const TimeControl& tc,
  82                          bool replay,Wall::time_point deadline,const std::atomic_bool& stop){
  83      if(color){Layout m{};for(int i=0;i<Cells;++i)m[i/5*5+4-i%5]=l[i];l=m;}
  84      std::array<int8_t,Cells> codes{};
  85      for(int i=0;i<Cells;++i)if(l[i].side>=0)codes[i]=1+l[i].side*Kinds+l[i].rank;
  86      Instance a(candidate,codes.data()),b(baseline,codes.data());Position board(l);Game g;
  87      int64_t clock[2]={tc.base,tc.base};int result;
  88      while((result=board.result())==Ongoing){
  89          auto& side=board.turn==color?a:b;auto& left=clock[board.turn];
  90          int ms=tc.move?tc.move:std::max<int64_t>(1,std::min(left/1000-1,(left/32+tc.inc*3/4)/1000));
  91          if(stop || Wall::now()+std::chrono::milliseconds(ms+2)>=deadline)return {};
  92          auto start=Wall::now();int m=side.e.choose(side.h,ms);
  93          auto elapsed=std::chrono::duration_cast<std::chrono::microseconds>(Wall::now()-start).count();
  94          if(!tc.move && elapsed>=left){g.flagged=board.turn;g.flagTime=elapsed;result=1-board.turn;break;}
  95          if(!tc.move)left+=tc.inc-elapsed;
  96          require(m>=0 && m<3600 && (board.destinations(m/60,board.turn)&bit(m%60)),"illegal engine choice");
  97          auto outcome=board.apply({uint8_t(m/60),uint8_t(m%60)});
  98          auto encoded=(board.result()+2)*8+(outcome.outcome+1)*2+outcome.hit;
  99          require(a.e.push(a.h,m)==encoded && b.e.push(b.h,m)==encoded,"engines disagree on public move");
 100          g.moves.push_back(m);g.times.push_back(elapsed);
 101      }
 102      if(replay){audit(l,g,result,tc);g.audited=true;}
 103      g.point=result==Draw?1:2*(result==color);g.redPoint=result==Draw?1:2*(result==0);return g;
 104  }
 105  struct Counts {int win=0,draw=0,loss=0,redWins=0,blueWins=0,audits=0,flags=0;};
 106  }
 107  #ifndef JUNQI_SPRT_LIBRARY
 108  int main(int argc,char** argv){try{
 109      if(argc==2 && std::string(argv[1])=="--check"){
 110          Histogram h{8,4,3,4,8};require(std::abs(llr(h,-20,20))<1e-7,"symmetry");
 111          Histogram one{0,0,0,0,9};require(std::abs(llr(one,0,80)-9*std::log(expected(80)/.5))<1e-5,"edge likelihood");
 112          auto control=parseTime("2s+0.02s");
 113          require(control.base==2000000 && control.inc==20000,"increment clock");
 114          auto l=opening(734831);Position p(l);Game g;
 115          // After two legal moves red has 2s - 0.1s + 0.02s left.
 116          for(int i=0;i<2;++i){
 117              Bits men=p.mobile[p.turn];Action m;
 118              while(men){int from=pop(men);Bits to=p.destinations(from,p.turn);if(to){m={uint8_t(from),uint8_t(pop(to))};break;}}
 119              g.moves.push_back(m.index());g.times.push_back(100000);p.apply(m);
 120          }
 121          g.flagged=0;g.flagTime=1920000;audit(l,g,1,control);
 122          --g.flagTime;bool rejected=false;
 123          try{audit(l,g,1,control);}catch(const std::runtime_error&){rejected=true;}
 124          require(rejected,"early flag must be rejected");
 125          std::cout<<"math and clocks OK\n";return 0;
 126      }
 127      const bool fixed=argc==16 && std::string(argv[15])=="fixed";
 128      require(argc==15 || fixed,"A.dylib A.weights A.kernel B.dylib B.weights B.kernel time elo0 elo1 seed maxGames seconds auditEvery output [fixed]");
 129      Engine a(argv+1),b(argv+4);TimeControl tc=parseTime(argv[7]);double e0=number(argv[8]),e1=number(argv[9]);
 130      uint64_t seed=std::stoull(argv[10]);int cap=std::stoi(argv[11]),sec=std::stoi(argv[12]),every=std::stoi(argv[13]);
 131      require(e0<e1 && e0>=-500 && e1<=500 && cap>=2 && cap%2==0 && sec>0 && every>0,"invalid limits");
 132      require(!std::ifstream(argv[14]).good(),"choose a new transcript file");std::ofstream trace(argv[14]);require(bool(trace),"cannot create transcript");
 133      trace<<"# time "<<argv[7]<<" seed "<<seed<<" elo "<<e0<<' '<<e1<<" mode "<<(fixed?"fixed":"sprt")<<" audit-every "<<every<<" (pair color points flagged flag-us moves:index/us)\n";
 134      std::vector<std::pair<std::string,std::string>> book;
 135      std::ifstream input("gen7/results/gv2-gen21-50-openings.txt");std::string ra,bl;
 136      while(input>>ra>>bl)book.emplace_back(ra,bl);
 137      require(book.size()==cap/2,"wrong opening schedule");
 138      auto layout=[&](int id) {
 139          auto [a,b]=book.at(id);if(a=="-")return opening(seed+id);
 140          Layout l{};
 141          for(int j=0;j<30;++j){
 142              if(a[j]!='.')l[j]={0,a[j]-'A'};
 143              if(b[j]!='.')l[59-j]={1,b[j]-'A'};
 144          }
 145          std::mt19937_64 rng(mix(seed+id));
 146          for(int c:{0,1}){
 147              std::vector<std::pair<int,int>> choices;
 148              for(int i=30*c;i<30*(c+1);++i)for(int j=i+1;j<30*(c+1);++j)
 149                  if(l[i].side==c && l[j].side==c && l[i].rank!=l[j].rank &&
 150                     allowedSetup(l[i].rank,j,c) && allowedSetup(l[j].rank,i,c))choices.emplace_back(i,j);
 151              auto [i,j]=choices.at(rng()%choices.size());std::swap(l[i],l[j]);
 152          }
 153          validate(l);return l;
 154      };
 155      std::mutex mutex;std::atomic_bool stop=false;std::atomic<int> next=0;int cursor=0;
 156      std::map<int,std::array<Game,2>> ready;Counts c;Histogram counts{};std::string reason="time";std::exception_ptr failure;
 157      auto start=Wall::now(),deadline=start+std::chrono::seconds(sec);std::vector<std::thread> workers;
 158      auto progress=[&](const char* status){
 159          double seconds=std::chrono::duration<double>(Wall::now()-start).count();
 160          std::cout<<status<<" games="<<2*cursor<<" wdl="<<c.win<<'/'<<c.draw<<'/'<<c.loss<<" redWins="<<c.redWins<<" blueWins="<<c.blueWins
 161            <<" bins=";for(auto n:counts)std::cout<<n<<',';
 162          std::cout<<" LLR="<<std::setprecision(6)<<llr(counts,e0,e1)<<" audited="<<c.audits<<" flags="<<c.flags
 163             <<" seconds="<<seconds<<" games/min="<<(120*cursor/std::max(.001,seconds))<<std::endl;
 164      };
 165      for(int t=0;t<8;++t)workers.emplace_back([&]{try{
 166          while(!stop){
 167              int id=next++;if(id>=cap/2 || Wall::now()>=deadline)return;
 168              auto l=layout(id);std::array<Game,2> pair;
 169              for(int col=0;col<2;++col){auto g=play(l,col,a,b,tc,id%every==0,deadline,stop);if(!g)return;pair[col]=std::move(*g);}
 170              std::lock_guard guard(mutex);if(stop || Wall::now()>=deadline)return;ready.emplace(id,std::move(pair));
 171              while(ready.contains(cursor)){
 172                  auto& pair=ready.at(cursor);++counts[pair[0].point+pair[1].point];
 173                  for(int col=0;col<2;++col){auto& g=pair[col];
 174                      c.win+=g.point==2;c.draw+=g.point==1;c.loss+=g.point==0;c.audits+=g.audited;
 175                      c.redWins+=g.redPoint==2;c.blueWins+=g.redPoint==0;c.flags+=g.flagged>=0;
 176                      trace<<cursor<<' '<<col<<' '<<g.point<<' '<<g.flagged<<' '<<g.flagTime;
 177                      for(size_t i=0;i<g.moves.size();++i)trace<<' '<<g.moves[i]<<'/'<<g.times[i];trace<<'\n';
 178                  }
 179                  ready.erase(cursor++);progress("pair");double r=llr(counts,e0,e1);
 180                  if((!fixed && std::abs(r)>=boundary) || cursor*2==cap){
 181                      reason=fixed?"fixed":r>=boundary?"H1":r<=-boundary?"H0":"cap";stop=true;return;
 182                  }
 183              }
 184          }
 185      }catch(...){std::lock_guard guard(mutex);if(!failure)failure=std::current_exception();stop=true;}});
 186      for(auto& t:workers)t.join();if(failure)std::rethrow_exception(failure);
 187      trace.flush();require(bool(trace),"transcript write failed");progress(reason.c_str());
 188  }catch(std::exception const& e){std::cerr<<e.what()<<'\n';return 1;}}
 189  #endif
```


### gen7/afk_release.py · L40–L96


```text
  40  
  41  def real_files(snapshot):
  42      for name in NAMES:
  43          put(ro.R/name,(snapshot/name).read_bytes())
  44  
  45  
  46  def chrome_timeout(detail):
  47      return bool(re.search(r'(?im)^(?:[\w.]+: )?(?:TimeoutError:|Timeout [0-9]+ms exceeded)',detail)) and not re.search(r'AssertionError|ERR_ASSERTION|pageerror:',detail,re.I)
  48  
  49  
  50  def chrome_run(args, *, env, directory, log, log_path, runner=subprocess.run):
  51      try:
  52          check=runner(args, env=env, cwd=directory, stdout=log,
  53                        stderr=subprocess.STDOUT, timeout=240)
  54      except subprocess.TimeoutExpired:
  55          return dict(qa='pending',reason='Chrome exceeded 240 seconds',log=str(log_path))
  56      if check.returncode:
  57          detail=log_path.read_text(errors='replace')
  58          if chrome_timeout(detail):
  59              return dict(qa='pending',reason='Playwright timeout',log=str(log_path))
  60          raise RuntimeError('Chrome QA failed: '+detail[-2000:])
  61  
  62  
  63  def qa(path):
  64      packages=next((Path.home()/'.npm/_npx').glob('*/node_modules/playwright/package.json')).parent.parent
  65      env=dict(os.environ,FLY_VERIFY='1',NODE_PATH=str(packages),JUNQI_EXPECT_GENERATION='Gen 7',
  66               JUNQI_EXPECT_FORMATIONS='Gen 7',JUNQI_WEB_QA_OUT=str(path))
  67      with subprocess.Popen([sys.executable,'-B','web/server.py','--port','0'],cwd=ro.ROOT,
  68                            stdout=subprocess.PIPE,text=True,env=env) as server:
  69          try:
  70              with selectors.DefaultSelector() as ready:
  71                  ready.register(server.stdout,selectors.EVENT_READ)
  72                  if not ready.select(20):
  73                      raise RuntimeError('Local QA server did not announce its listening port')
  74              url=server.stdout.readline().strip()
  75              if not url.startswith('http://127.0.0.1:'):
  76                  raise RuntimeError('web QA server did not start: '+url)
  77              qa_log=path/'chrome-qa.log'
  78              with qa_log.open('w') as log:
  79                  pending=chrome_run(['node','upgrade/web_qa.cjs',url], env=env, directory=ro.ROOT,
  80                                     log=log, log_path=qa_log)
  81                  if pending:
  82                      return pending
  83          finally:
  84              server.terminate()
  85      result=read(path/'fly-web-qa.json')
  86      assert {c['side'] for c in result['colors']}=={0,1} and not result['pageErrors']
  87      return dict(qa='passed',sides=[c['side'] for c in result['colors']])
  88  
  89  
  90  def recover():
  91      journal=OUT/'release-pending.json'
  92      if journal.exists():
  93          j=read(journal)
  94          snap=Path(j['new'] if (Path(j['receipt'])).exists() else j['old'])
  95          link(ro.R/'afk-live',os.path.relpath(snap,ro.R))
  96          real_files(snap)
```


### gen7/pooled_gsprt.py · L1–L145


```text
   1  """Adjudicate a single pre-registered book at exactly ±2.944 on complete pairs."""
   2  import hashlib
   3  import json
   4  import math
   5  from pathlib import Path
   6  import re
   7  import subprocess
   8  
   9  import run_gen22_25_overnight as on
  10  
  11  BOUNDARY = 2.944
  12  CAP = 1536
  13  ELO0, ELO1 = 0, 20
  14  
  15  
  16  def log_likelihood(bins, elo):
  17      mean = 1 / (1 + 10**(-elo/400))
  18      delta = [i/4-mean for i in range(5)]
  19      lo,hi = -1/(1-mean),1/mean
  20      for _ in range(70):
  21          mid=(lo+hi)/2
  22          slope=sum((n+1e-8)*d/(1+mid*d) for n,d in zip(bins,delta))
  23          if slope>0:
  24              lo=mid
  25          else:
  26              hi=mid
  27      return -sum(n*math.log1p((lo+hi)/2*d) for n,d in zip(bins,delta) if n)
  28  
  29  
  30  def classify(llr, games):
  31      if llr>=BOUNDARY:
  32          return 'H1'
  33      if llr<=-BOUNDARY:
  34          return 'H0'
  35      if games==CAP:
  36          return 'cap'
  37      return None
  38  
  39  
  40  def segment(directory, book, seed, model, opponent, fixed):
  41      root=directory/'arena'
  42      local=root/'gen7/results'/on.BOOK_NAME
  43      local.parent.mkdir(parents=True,exist_ok=True)
  44      schedule='\n'.join(book)+'\n'
  45      if local.exists():
  46          assert local.read_text()==schedule
  47      else:
  48          local.write_text(schedule)
  49      trace=directory/'segment.moves'
  50      log=directory/'segment.log'
  51      if not trace.exists():
  52          dll=on.B/'gen11b1.dylib'
  53          args=[on.ARENA,dll,model,'s17',dll,opponent,'s17','50ms',str(ELO0),str(ELO1),str(seed),
  54                str(2*len(book)),'28800','1',trace]
  55          if fixed:
  56              args.append('fixed')
  57          with log.open('w') as out:
  58              subprocess.run(args,cwd=root,stdout=out,stderr=subprocess.STDOUT,check=True)
  59      last=log.read_text().splitlines()[-1]
  60      lines=trace.read_text().splitlines()
  61      n=len(lines)-1
  62      assert n and n%2==0 and n<=2*len(book)
  63      assert last.split()[0] in (['fixed'] if fixed else ['H0','H1','cap']), last
  64      assert f'audited={n} ' in last and 'flags=0 ' in last
  65      assert f' seed {seed} ' in lines[0]
  66      return lines[1:]
  67  
  68  
  69  def run(where, book_path, model, opponent, seed):
  70      import numpy as np
  71      import run_overnight as ro
  72  
  73      expected=dict(seed=seed,openings_sha256=on.digest(book_path),move_ms=50,
  74                    sha_left=on.digest(model),sha_right=on.digest(opponent),elo0=ELO0,elo1=ELO1,
  75                    boundary=BOUNDARY,cap=CAP)
  76      receipt=where/'match.json'
  77      trace=where/'match.moves'
  78      if receipt.exists():
  79          m=on.read(receipt)
  80          assert all(m[k]==v for k,v in expected.items()) and m['transcript_sha']==on.digest(trace)
  81          assert classify(m['llr'],m['n'])==m['status']
  82          return m
  83  
  84      book=book_path.read_text().splitlines()
  85      assert len(book)==CAP//2
  86      bins=[0]*5
  87      wdl=[0]*3
  88      layouts={'strong':[0]*3,'random':[0]*3}
  89      rows=[]
  90      status=None
  91      llr=0.0
  92      segment_sizes=[]
  93      while not status:
  94          start=len(rows)//2
  95          # Existing arena stops at ±2.940. If that narrower bound fires first,
  96          # play one prebooked pair at a time with its original absolute layout id.
  97          width=1 if start else len(book)
  98          seg=segment(where/f'segment-{start:04}',book[start:start+width],seed+start,model,opponent,start>0)
  99          segment_sizes.append(len(seg))
 100          for off in range(0,len(seg),2):
 101              pair=start+off//2
 102              total=0
 103              for color in (0,1):
 104                  local,col,p,rest=seg[off+color].split(None,3)
 105                  assert int(local)==off//2 and int(col)==color and int(p) in (0,1,2)
 106                  point=int(p)
 107                  wdl[2-point]+=1
 108                  layouts['random' if book[pair]=='- -' else 'strong'][2-point]+=1
 109                  total+=point
 110                  rows.append(f'{pair} {color} {point} {rest}')
 111              bins[total]+=1
 112              llr=log_likelihood(bins,ELO1)-log_likelihood(bins,ELO0)
 113              status=classify(llr,len(rows))
 114              if status:
 115                  break
 116      n=len(rows)
 117      score=(wdl[0]+wdl[1]/2)/n
 118      counts=np.asarray(bins)
 119      independent=float(ro.fit(counts,ELO1)-ro.fit(counts,ELO0))
 120      assert abs(independent-llr)<0.0006,(independent,llr)
 121      content=f'# time 50ms seed {seed} elo {ELO0} {ELO1} mode sprt audit-every 1\n'+'\n'.join(rows)+'\n'
 122      trace.write_text(content)
 123      audit=json.loads(subprocess.check_output([ro.REFEREE_AUDIT,trace,book_path],text=True,cwd=where))
 124      assert audit==dict(games=n,wdl=wdl,referee_errors=0)
 125      result=dict(**expected,n=n,pairs=n//2,status=status,wdl=wdl,score=score,elo=ro.elo_from_score(score),
 126                  bins=bins,llr=llr,independent_llr=independent,referee_audit=audit,by_layout=layouts,
 127                  transcript_sha=hashlib.sha256(content.encode()).hexdigest(),segment_games=segment_sizes)
 128      on.save(receipt,result)
 129      return result
```

