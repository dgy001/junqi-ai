# Gen 24 磁盘、源码和置换表实测

2026-12-05 12:27:23 CST。当前 APFS 可用 4,301,340,672 字节（4.006 GiB）。活动权重 SHA-256 `e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91`。

## 1　清理记录

删除 14 个逐字节验证成功的副本，文件逻辑长度合计 963,397,584 字节。

| 文件 | 字节 |
|---|---:|
| gen7/results/overnight-gen22-25/pooled-gen24-25/split-train.rows | 305,067,552 |
| gen7/results/overnight-gen22-25/pooled-gen24-25/split-val.rows | 15,947,088 |
| gen7/results/overnight-gen22-25/gen24/sample-00.rows | 40,032,816 |
| gen7/results/overnight-gen22-25/gen24/sample-01.rows | 40,052,592 |
| gen7/results/overnight-gen22-25/gen24/sample-02.rows | 40,108,176 |
| gen7/results/overnight-gen22-25/gen24/sample-03.rows | 40,019,184 |
| gen7/results/overnight-gen22-25/gen25/sample-00.rows | 40,020,528 |
| gen7/results/overnight-gen22-25/gen25/sample-01.rows | 40,050,672 |
| gen7/results/overnight-gen22-25/gen25/sample-02.rows | 40,331,712 |
| gen7/results/overnight-gen22-25/gen25/sample-03.rows | 40,398,960 |
| gen7/results/overnight-gen22-25/gen22/split-train.rows | 152,919,696 |
| gen7/results/overnight-gen22-25/gen22/split-val.rows | 8,160,192 |
| gen7/results/overnight-gen22-25/gen23/split-train.rows | 152,254,656 |
| gen7/results/overnight-gen22-25/gen23/split-val.rows | 8,033,760 |

合池 train/val 分别与 Gen 24、25 对应分割按原序拼接逐字节相等，且 SHA-256 与 pool.json 匹配。Gen 24、25 四分片分别与本代 train.rows 逐字节相等。Gen 22、23 从本代 train.rows 及原 sample TSV 按开局组余 20 分流，逐字节对照两个 split 文件。

| 代次 | prepared 字节 | 保留 train.rows 字节 | prepared 多出记录 |
|---|---:|---:|---:|
| gen22 | 163,634,256 | 161,079,888 | 53,216 |
| gen23 | 162,809,760 | 160,288,416 | 52,528 |
| gen24 | 162,768,480 | 160,212,768 | 53,244 |
| gen25 | 163,357,584 | 160,801,872 | 53,244 |

各代 prepared 处于配额截取之前。Gen 20 归档路径列在 gen7/pool/manifest.json；Gen 16-pure 的两份文件是该对照的训练、验证成品。Documents 范围按三个精确字节长度查找，仅找到这三个原件。

## 2　磁盘占用

以下为 du -sh 的本地已分配空间。目录存在包含关系。全数据卷扫描有 macOS 访问拒绝，整卷数取 diskutil。

### junqi-open 全部直接子目录

```text
264M	build
7.6M	fast
 64K	flywheel
3.3M	gen6
2.3G	gen7
5.5M	gen8
912K	logs
1.8M	nnue
 56M	oracle
8.0K	rules
 44K	src
3.4M	upgrade
 80K	web
2.7G	.
```

### Documents 直接子目录

```text
2.1M	~/Documents/%E4%B8%8A%E5%9B%BE
  0B	~/Documents/.UTSystemConfig
3.1G	~/Documents/Archive_Jarvis
4.7G	~/Documents/ChatGPT
 38G	~/Documents/Codex
  0B	~/Documents/N.E.K.O
 14M	~/Documents/New project
336M	~/Documents/New project 2
 80K	~/Documents/New project 3
1.7M	~/Documents/New project 4
 20K	~/Documents/New project 5
  0B	~/Documents/TencentMeeting
 75M	~/Documents/WebcamDepthLab-20260624-221640
780K	~/Documents/app_data
5.3G	~/Documents/edios
1.6M	~/Documents/narrow.one
1.7G	~/Documents/odies
  0B	~/Documents/output
  0B	~/Documents/untitled folder
 17G	~/Documents/上图
```

### Documents/ChatGPT 直接子目录

```text
 30M	~/Documents/ChatGPT/idk
2.7G	~/Documents/ChatGPT/军棋
272M	~/Documents/ChatGPT/垃圾
916M	~/Documents/ChatGPT/生物黑客松
815M	~/Documents/ChatGPT/知伴独立版
```

暗棋项目 `~/Documents/Codex/2026-11-27/xian/work/junqi` 为 9.4 MiB，`junqi-atar` 为 39 MiB。`~/Documents/edios/.eidos/state.db` 为 4.7 GiB，Archive_Jarvis 两份屏幕录制分别为 1.8 GiB、675 MiB。

### 用户目录与应用

| 路径 | du 读到的 GiB |
|---|---:|
| ~/Documents | 71.03 |
| ~/Library | 23.91 |
| ~/Desktop | 19.01 |
| /Applications | 13.52 |
| ~/.codex | 8.59 |
| ~/Downloads | 7.09 |
| /private | 6.48 |
| /opt | 5.87 |
| /Library | 4.44 |

用户目录分项为删除操作前的扫描，Documents 的清理后复测约 70 GiB。APFS 容器容量 245,107,195,904 字节；以下各卷以同一次 diskutil 返回值列示。

| 卷 | 占用字节 | GiB |
|---|---:|---:|
| Macintosh HD | 11,265,417,216 | 10.49 |
| Preboot | 8,921,866,240 | 8.31 |
| Recovery | 2,355,236,864 | 2.19 |
| Update | 2,584,576 | 0.00 |
| Data | 211,669,778,432 | 197.13 |
| VM | 6,453,981,184 | 6.01 |

Time Machine 本地快照输出、Data 卷及系统卷快照原文

```text
Snapshots for disk /:
No snapshots for disk3s5
Snapshot for disk3s1s1 (1 found)
|
+-- B400A82C-D4C9-48BF-99CC-44BDF9363137
    Name:        com.apple.os.update-9E3B7EFBB732B00D98BF266D7444FDC8348CC3B2CCEF551FF262CA73E4E23BAE
    XID:         474673
    Purgeable:   No
    NOTE:        This snapshot limits the minimum size of APFS Container disk3
```

## 3　test64 全桶

两列模型分别为单池 Gen 24、合池末轮。误差单位为 cp。偏置为预测减搜索标签。

| 活子 | 模型 | 条数 | Search BCE | WDL BCE | MAE | 均值偏置 | cp_std |
|---|---|---:|---:|---:|---:|---:|---:|
| 全部 | Gen 24 | 27392 | 0.49366057480932185 | 0.48924052933165646 | 117.75843311915888 | -1.2012631425233644 | 854.2664445762819 |
| 全部 | 合池 | 27392 | 0.49460902315801775 | 0.4874886686692272 | 124.65814836448598 | -1.5056220794392523 | 860.694948364012 |
| ≥37 | Gen 24 | 9160 | 0.5637062603079429 | 0.5185529619528272 | 95.08198689956332 | -0.33329694323144105 | 624.6804458308844 |
| ≥37 | 合池 | 9160 | 0.5643038501034192 | 0.5169303190166681 | 99.80229257641922 | -0.6963973799126637 | 630.3438540221543 |
| 23–36 | Gen 24 | 9194 | 0.4818202762948856 | 0.47777547560269223 | 118.11376984990211 | -0.9989123341309549 | 891.4454046477806 |
| 23–36 | 合池 | 9194 | 0.48276827379841913 | 0.47683449169731784 | 125.56819664998912 | -1.1925168588209702 | 899.9496175295092 |
| 17–22 | Gen 24 | 8593 | 0.43274335163096056 | 0.46803657814100286 | 140.29733504014897 | -2.0752938438263704 | 1012.2346055556397 |
| 17–22 | 合池 | 8593 | 0.43399183738187713 | 0.46503894101926657 | 148.60816944024205 | -2.4934248807168626 | 1017.6214561210363 |
| 12–16 | Gen 24 | 445 | 0.47276826951951645 | 0.5321919310293303 | 141.96629213483146 | -6.370786516853933 | 825.6454585103052 |
| 12–16 | 合池 | 445 | 0.4751544437570472 | 0.5350830407888726 | 155.0179775280899 | -5.557303370786517 | 829.5110838028318 |
| ≤11 | Gen 24 | 0 | — | — | — | — | — |
| ≤11 | 合池 | 0 | — | — | — | — | — |

## 4　16 个实战局面 × 3 种限时

同一份 Gen 24 权重，每局面、每种时制各一次，单人局面顺序固定并轮换三个时制的顺序。取自合池 formal50 的 16 个不同换色开局，随机阵 8、强阵 8，按记录顺序选首个未用开局中首次精确达到各目标子数的非终局，复放原棋谱与重复局面历史。每次新建引擎与 65,536 槽冷表。局面选择分层，汇总不代表自然对局占比。

使用与 gen11b1 相同的权重读取与 NEON 源码覆盖、-O3 -std=c++20 -mcpu=native -flto -DNDEBUG。在临时 VFS 副本统计主搜 negamax 查表和真正写入。各 worker 独立计数，最后求和。线程共享表把 relaxed store 换成 relaxed exchange 以得到当次原子写入实际换出的旧键，保留原写前保护判断。计数及 exchange 会影响速度和四线程调度，因此是插桩版计时值。五个冻结源码哈希 5/5 匹配。

覆盖率 = 非空异键覆盖 / 全部已执行写入；命中率 = 非空且完整键相等 / 主搜查表（含排序命中，不含写前查槽与 PV 遍历）；静搜占比 = qnodes / 全部 nodes。汇总比例用总数相除。完成深度取引擎返回的最后完整迭代，四线程取最深工作线程；另列所有工作线程平均。零分母记为 —。

| 时制 | 写入 | 异键覆盖 | 覆盖率 | 命中 / 探测 | 命中率 | 平均完成深度 | 工作者均深 | 写入条目均深 | qnodes / nodes | qnodes 占比 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 50 ms | 291,139 | 50,368 | 17.30% | 188,141 / 433,977 | 43.35% | 5.6250 | 5.6250 | 1.2586 | 2,861,161 / 3,305,496 | 86.56% |
| 200 ms | 1,314,205 | 613,300 | 46.67% | 714,887 / 1,895,414 | 37.72% | 6.8125 | 6.8125 | 1.2561 | 11,044,653 / 13,022,989 | 84.81% |
| 500 ms | 10,708,249 | 7,986,656 | 74.58% | 7,054,894 / 17,188,465 | 41.04% | 7.5000 | 7.4531 | 1.2819 | 88,971,589 / 106,523,564 | 83.52% |

### 每次搜索的计数与比例

| ID | 开局对/色 | 阵 | 手 | 子 | ms/线程 | 实际 ms | 完成深度 | 写入 | 异键覆盖 | 覆盖率 | 命中 / 探测 | 命中率 | qnodes / nodes | qnodes 占比 |
|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 6/0 | R | 68 | 44 | 50/1 | 50.002 | 7 | 40423 | 9286 | 22.97% | 19880 / 54613 | 36.40% | 321099 / 375712 | 85.46% |
| 1 | 6/0 | R | 68 | 44 | 200/1 | 200.003 | 8 | 183496 | 110783 | 60.37% | 50655 / 220917 | 22.93% | 1383114 / 1604192 | 86.22% |
| 1 | 6/0 | R | 68 | 44 | 500/4 | 500.042 | 8 | 955705 | 783888 | 82.02% | 318486 / 1233587 | 25.82% | 7152294 / 8386592 | 85.28% |
| 2 | 0/0 | S | 9 | 44 | 50/1 | 50.003 | 7 | 31774 | 6768 | 21.30% | 19675 / 47098 | 41.77% | 263626 / 310752 | 84.83% |
| 2 | 0/0 | S | 9 | 44 | 200/1 | 200.001 | 8 | 143691 | 78745 | 54.80% | 56425 / 189623 | 29.76% | 1193778 / 1383680 | 86.28% |
| 2 | 0/0 | S | 9 | 44 | 500/4 | 500.032 | 9 | 1179560 | 940993 | 79.77% | 524382 / 1645864 | 31.86% | 10369599 / 12030336 | 86.20% |
| 3 | 3/1 | R | 24 | 42 | 50/1 | 50.009 | 5 | 17747 | 1884 | 10.62% | 9045 / 24424 | 37.03% | 207736 / 232160 | 89.48% |
| 3 | 3/1 | R | 24 | 42 | 200/1 | 200.008 | 7 | 85570 | 33855 | 39.56% | 32406 / 109509 | 29.59% | 850642 / 960544 | 88.56% |
| 3 | 3/1 | R | 24 | 42 | 500/4 | 500.112 | 8 | 1003127 | 838185 | 83.56% | 358429 / 1306199 | 27.44% | 8989722 / 10300480 | 87.27% |
| 4 | 1/1 | S | 10 | 42 | 50/1 | 50.003 | 7 | 33553 | 7685 | 22.90% | 21872 / 51023 | 42.87% | 204625 / 255648 | 80.04% |
| 4 | 1/1 | S | 10 | 42 | 200/1 | 200.003 | 8 | 146065 | 80668 | 55.23% | 62644 / 196966 | 31.80% | 913818 / 1110784 | 82.27% |
| 4 | 1/1 | S | 10 | 42 | 500/4 | 500.031 | 9 | 1105078 | 767899 | 69.49% | 668026 / 1715850 | 38.93% | 7955669 / 9675552 | 82.22% |
| 5 | 9/0 | R | 147 | 30 | 50/1 | 50.003 | 7 | 29189 | 5576 | 19.10% | 16741 / 41967 | 39.89% | 159783 / 201856 | 79.16% |
| 5 | 9/0 | R | 147 | 30 | 200/1 | 200.003 | 8 | 132927 | 69468 | 52.26% | 51676 / 173704 | 29.75% | 726377 / 900640 | 80.65% |
| 5 | 9/0 | R | 147 | 30 | 500/4 | 500.039 | 9 | 1196803 | 1002478 | 83.76% | 505453 / 1647556 | 30.68% | 6675246 / 8325632 | 80.18% |
| 6 | 2/0 | S | 69 | 30 | 50/1 | 50.001 | 7 | 22542 | 3317 | 14.71% | 15312 / 34290 | 44.65% | 153646 / 187936 | 81.75% |
| 6 | 2/0 | S | 69 | 30 | 200/1 | 200.011 | 8 | 98934 | 42321 | 42.78% | 50408 / 138273 | 36.46% | 673503 / 811776 | 82.97% |
| 6 | 2/0 | S | 69 | 30 | 500/4 | 500.042 | 9 | 862662 | 604129 | 70.03% | 537740 / 1340705 | 40.11% | 6469608 / 7821312 | 82.72% |
| 7 | 5/1 | R | 134 | 26 | 50/1 | 50.005 | 7 | 25325 | 3754 | 14.82% | 15359 / 37137 | 41.36% | 128303 / 165440 | 77.55% |
| 7 | 5/1 | R | 134 | 26 | 200/1 | 200.646 | 8 | 83004 | 31437 | 37.87% | 46871 / 120613 | 38.86% | 430699 / 551488 | 78.10% |
| 7 | 5/1 | R | 134 | 26 | 500/4 | 500.053 | 9 | 771745 | 601138 | 77.89% | 455304 / 1175525 | 38.73% | 4556405 / 5733152 | 79.47% |
| 8 | 7/1 | S | 109 | 26 | 50/1 | 50.004 | 5 | 5284 | 146 | 2.76% | 2760 / 7305 | 37.78% | 60791 / 68096 | 89.27% |
| 8 | 7/1 | S | 109 | 26 | 200/1 | 200.005 | 7 | 51981 | 14668 | 28.22% | 22283 / 69585 | 32.02% | 554248 / 630976 | 87.84% |
| 8 | 7/1 | S | 109 | 26 | 500/4 | 500.128 | 8 | 571045 | 438163 | 76.73% | 242532 / 787728 | 30.79% | 5727491 / 6549792 | 87.45% |
| 9 | 15/0 | R | 86 | 21 | 50/1 | 50.001 | 5 | 12163 | 811 | 6.67% | 7089 / 16615 | 42.67% | 256860 / 273984 | 93.75% |
| 9 | 15/0 | R | 86 | 21 | 200/1 | 200.003 | 6 | 58555 | 17801 | 30.40% | 41807 / 92949 | 44.98% | 1024614 / 1119680 | 91.51% |
| 9 | 15/0 | R | 86 | 21 | 500/4 | 500.047 | 7 | 467880 | 308272 | 65.89% | 307054 / 746842 | 41.11% | 8413316 / 9221152 | 91.24% |
| 10 | 11/0 | S | 122 | 21 | 50/1 | 50.003 | 6 | 16889 | 1786 | 10.57% | 10096 / 23947 | 42.16% | 172786 / 201152 | 85.90% |
| 10 | 11/0 | S | 122 | 21 | 200/1 | 200.004 | 7 | 101148 | 46448 | 45.92% | 73876 / 167224 | 44.18% | 646504 / 820608 | 78.78% |
| 10 | 11/0 | S | 122 | 21 | 500/4 | 500.043 | 8 | 575765 | 410940 | 71.37% | 464799 / 1014701 | 45.81% | 6515676 / 7558560 | 86.20% |
| 11 | 10/1 | R | 141 | 18 | 50/1 | 10.109 | 6 | 3280 | 95 | 2.90% | 3358 / 5486 | 61.21% | 50290 / 56003 | 89.80% |
| 11 | 10/1 | R | 141 | 18 | 200/1 | 11.296 | 6 | 3280 | 95 | 2.90% | 3358 / 5486 | 61.21% | 50290 / 56003 | 89.80% |
| 11 | 10/1 | R | 141 | 18 | 500/4 | 5.151 | 6 | 6154 | 108 | 1.75% | 6384 / 10401 | 61.38% | 110412 / 121632 | 90.78% |
| 12 | 4/1 | S | 216 | 18 | 50/1 | 50.001 | 4 | 2897 | 45 | 1.55% | 1593 / 3844 | 41.44% | 405357 / 409344 | 99.03% |
| 12 | 4/1 | S | 216 | 18 | 200/1 | 97.808 | 8 | 19085 | 1751 | 9.17% | 21306 / 33616 | 63.38% | 744705 / 824309 | 90.34% |
| 12 | 4/1 | S | 216 | 18 | 500/4 | 66.562 | 8 | 44768 | 4924 | 11.00% | 52110 / 82774 | 62.95% | 1904319 / 2075871 | 91.74% |
| 13 | 45/0 | R | 214 | 14 | 50/1 | 50.005 | 7 | 38486 | 8439 | 21.93% | 37597 / 69889 | 53.80% | 237768 / 311136 | 76.42% |
| 13 | 45/0 | R | 214 | 14 | 200/1 | 200.003 | 8 | 108283 | 44136 | 40.76% | 108435 / 196837 | 55.09% | 907094 / 1117984 | 81.14% |
| 13 | 45/0 | R | 214 | 14 | 500/4 | 500.041 | 9 | 1170934 | 735812 | 62.84% | 1543771 / 2654255 | 58.16% | 7660336 / 10365728 | 73.90% |
| 14 | 14/0 | S | 114 | 14 | 50/1 | 50.002 | 5 | 11521 | 776 | 6.74% | 7731 / 16269 | 47.52% | 238078 / 255744 | 93.09% |
| 14 | 14/0 | S | 114 | 14 | 200/1 | 200.005 | 7 | 98120 | 41124 | 41.91% | 92704 / 180042 | 51.49% | 944854 / 1129792 | 83.63% |
| 14 | 14/0 | S | 114 | 14 | 500/4 | 500.042 | 8 | 796886 | 549727 | 68.98% | 1070277 / 1826243 | 58.61% | 6470477 / 8356448 | 77.43% |
| 15 | 175/1 | R | 230 | 10 | 50/1 | 0.000 | 1 | 0 | 0 | — | 0 / 0 | — | 0 / 1 | 0.00% |
| 15 | 175/1 | R | 230 | 10 | 200/1 | 0.000 | 1 | 0 | 0 | — | 0 / 0 | — | 0 / 1 | 0.00% |
| 15 | 175/1 | R | 230 | 10 | 500/4 | 0.081 | 1 | 0 | 0 | — | 0 / 0 | — | 0 / 4 | 0.00% |
| 16 | 56/1 | S | 242 | 10 | 50/1 | 0.045 | 4 | 66 | 0 | 0.00% | 33 / 70 | 47.14% | 413 / 532 | 77.63% |
| 16 | 56/1 | S | 242 | 10 | 200/1 | 0.039 | 4 | 66 | 0 | 0.00% | 33 / 70 | 47.14% | 413 / 532 | 77.63% |
| 16 | 56/1 | S | 242 | 10 | 500/4 | 0.165 | 4 | 137 | 0 | 0.00% | 147 / 235 | 62.55% | 1019 / 1321 | 77.14% |

### 原始探针输出

```csv
id,pair,color,layout,ply,alive,turn,key,ms,workers,depth,lane_depth_sum,elapsed_ms,nodes,qnodes,probes,hits,writes,empty,same,collisions,write_depth_sum
1,6,0,R,68,44,0,36efae930ea8833c,50,1,7,7,50.002,375712,321099,54613,19880,40423,25440,5697,9286,49834
1,6,0,R,68,44,0,36efae930ea8833c,200,1,8,8,200.003,1604192,1383114,220917,50655,183496,59470,13243,110783,222242
1,6,0,R,68,44,0,36efae930ea8833c,500,4,8,32,500.042,8386592,7152294,1233587,318486,955705,65525,106292,783888,1168288
2,0,0,S,9,44,1,b457a80aef9f21d,200,1,8,8,200.001,1383680,1193778,189623,56425,143691,54441,10505,78745,176347
2,0,0,S,9,44,1,b457a80aef9f21d,500,4,9,35,500.032,12030336,10369599,1645864,524382,1179560,65531,173036,940993,1465079
2,0,0,S,9,44,1,b457a80aef9f21d,50,1,7,7,50.003,310752,263626,47098,19675,31774,20646,4360,6768,39470
3,3,1,R,24,42,0,5c5eb5d79981c6fa,500,4,8,32,500.112,10300480,8989722,1306199,358429,1003127,65532,99410,838185,1198852
3,3,1,R,24,42,0,5c5eb5d79981c6fa,50,1,5,5,50.009,232160,207736,24424,9045,17747,13487,2376,1884,20403
3,3,1,R,24,42,0,5c5eb5d79981c6fa,200,1,7,7,200.008,960544,850642,109509,32406,85570,43241,8474,33855,101369
4,1,1,S,10,42,0,1591f7339eab30e4,50,1,7,7,50.003,255648,204625,51023,21872,33553,21455,4413,7685,41294
4,1,1,S,10,42,0,1591f7339eab30e4,200,1,8,8,200.003,1110784,913818,196966,62644,146065,53644,11753,80668,176372
4,1,1,S,10,42,0,1591f7339eab30e4,500,4,9,36,500.031,9675552,7955669,1715850,668026,1105078,65528,271651,767899,1373899
5,9,0,R,147,30,1,73837337baf927ff,200,1,8,8,200.003,900640,726377,173704,51676,132927,52552,10907,69468,163794
5,9,0,R,147,30,1,73837337baf927ff,500,4,9,36,500.039,8325632,6675246,1647556,505453,1196803,65536,128789,1002478,1485940
5,9,0,R,147,30,1,73837337baf927ff,50,1,7,7,50.003,201856,159783,41967,16741,29189,19642,3971,5576,36318
6,2,0,S,69,30,1,36d985f5bccf6832,500,4,9,36,500.042,7821312,6469608,1340705,537740,862662,65496,193037,604129,1095942
6,2,0,S,69,30,1,36d985f5bccf6832,50,1,7,7,50.001,187936,153646,34290,15312,22542,15651,3574,3317,28152
6,2,0,S,69,30,1,36d985f5bccf6832,200,1,8,8,200.011,811776,673503,138273,50408,98934,45533,11080,42321,123001
7,5,1,R,134,26,0,1348d4eaf29d666f,50,1,7,7,50.005,165440,128303,37137,15359,25325,18014,3557,3754,31830
7,5,1,R,134,26,0,1348d4eaf29d666f,200,1,8,8,200.646,551488,430699,120613,46871,83004,42296,9271,31437,104771
7,5,1,R,134,26,0,1348d4eaf29d666f,500,4,9,36,500.053,5733152,4556405,1175525,455304,771745,65499,105108,601138,970221
8,7,1,S,109,26,1,487689a4879dc4ba,200,1,7,7,200.005,630976,554248,69585,22283,51981,32630,4683,14668,61279
8,7,1,S,109,26,1,487689a4879dc4ba,500,4,8,32,500.128,6549792,5727491,787728,242532,571045,65434,67448,438163,679341
8,7,1,S,109,26,1,487689a4879dc4ba,50,1,5,5,50.004,68096,60791,7305,2760,5284,4392,746,146,6012
9,15,0,R,86,21,0,73957db0dd942d5b,500,4,7,28,500.047,9221152,8413316,746842,307054,467880,64783,94825,308272,635246
9,15,0,R,86,21,0,73957db0dd942d5b,50,1,5,5,50.001,273984,256860,16615,7089,12163,8706,2646,811,15469
9,15,0,R,86,21,0,73957db0dd942d5b,200,1,6,6,200.003,1119680,1024614,92949,41807,58555,33332,7422,17801,72150
10,11,0,S,122,21,0,89a402234b0afcdb,50,1,6,6,50.003,201152,172786,23947,10096,16889,12056,3047,1786,21633
10,11,0,S,122,21,0,89a402234b0afcdb,200,1,7,7,200.004,820608,646504,167224,73876,101148,46890,7810,46448,125557
10,11,0,S,122,21,0,89a402234b0afcdb,500,4,8,30,500.043,7558560,6515676,1014701,464799,575765,65198,99627,410940,812985
11,10,1,R,141,18,1,a20b178817520047,200,1,6,6,11.296,56003,50290,5486,3358,3280,1917,1268,95,4957
11,10,1,R,141,18,1,a20b178817520047,500,4,6,24,5.151,121632,110412,10401,6384,6154,2226,3820,108,9352
11,10,1,R,141,18,1,a20b178817520047,50,1,6,6,10.109,56003,50290,5486,3358,3280,1917,1268,95,4957
12,4,1,S,216,18,0,a57496f7bcdc74c3,500,4,8,32,66.562,2075871,1904319,82774,52110,44768,17887,21957,4924,70880
12,4,1,S,216,18,0,a57496f7bcdc74c3,50,1,4,4,50.001,409344,405357,3844,1593,2897,2199,653,45,3553
12,4,1,S,216,18,0,a57496f7bcdc74c3,200,1,8,8,97.808,824309,744705,33616,21306,19085,10552,6782,1751,30929
13,45,0,R,214,14,0,93f8711711354309,50,1,7,7,50.005,311136,237768,69889,37597,38486,23819,6228,8439,50983
13,45,0,R,214,14,0,93f8711711354309,200,1,8,8,200.003,1117984,907094,196837,108435,108283,44153,19994,44136,157273
13,45,0,R,214,14,0,93f8711711354309,500,4,9,36,500.041,10365728,7660336,2654255,1543771,1170934,65421,369701,735812,1633033
14,14,0,S,114,14,0,85c1fb1c3794f027,200,1,7,7,200.005,1129792,944854,180042,92704,98120,46179,10817,41124,130577
14,14,0,S,114,14,0,85c1fb1c3794f027,500,4,8,32,500.042,8356448,6470477,1826243,1070277,796886,65467,181692,549727,1127837
14,14,0,S,114,14,0,85c1fb1c3794f027,50,1,5,5,50.002,255744,238078,16269,7731,11521,7754,2991,776,16426
15,175,1,R,230,10,0,43763af721453c1c,500,4,1,4,0.081,4,0,0,0,0,0,0,0,0
15,175,1,R,230,10,0,43763af721453c1c,50,1,1,1,0.000,1,0,0,0,0,0,0,0,0
15,175,1,R,230,10,0,43763af721453c1c,200,1,1,1,0.000,1,0,0,0,0,0,0,0,0
16,56,1,S,242,10,0,31939967e1d62b03,50,1,4,4,0.045,532,413,70,33,66,33,33,0,107
16,56,1,S,242,10,0,31939967e1d62b03,200,1,4,4,0.039,532,413,70,33,66,33,33,0,107
16,56,1,S,242,10,0,31939967e1d62b03,500,4,4,16,0.165,1321,1019,235,147,137,67,70,0,213
```

## 5　源码逐字摘录

每个代码块直接取本机文件对应字节。旧 gen7/initiative/verify.py 使用 JQG7I001JQNN6403 格式与四个输出桶。Gen 24 使用 JQG11B11JQNN64P8 与八桶。s17/smp17 实际搜索入口调用 upgrade/search.hpp 的 TrialSearch。

### build/gen11b1-gen7-initiative-network.hpp · L1–L93

```cpp
#pragma once
#include "../../upgrade/player.hpp"
#include "../../src/opening.hpp"
namespace junqi::gen7 {
constexpr int Slots=256,Fields=12;
struct Weights:WeightsNN {
    int16_t value[Phases][Slots],tempoTable[Phases][Slots],scale[Phases],tempoBias[Phases];
    static void readPayload(std::istream& f,Weights* w){
        auto read=[&](auto& a){f.read(reinterpret_cast<char*>(&a),sizeof a);};char tag[8];read(tag);
        require(!std::memcmp(tag,"JQG11B11",8),"wrong Gen11B1 initiative network");read(tag);
        require(!std::memcmp(tag,"JQNN64P8",8),"wrong Gen11B1 base");w->hasContext=true;
        read(w->rows);read(w->bias);read(w->hidden);read(w->hb);read(w->head);read(w->tempo8);read(w->linear);read(w->context);
        read(w->value);read(w->tempoTable);read(w->scale);read(w->tempoBias);
        require(bool(f),"short Gen11B1 initiative network");
    }
    static std::unique_ptr<Weights> load(const char* path){
        std::ifstream f(path,std::ios::binary);auto w=std::make_unique<Weights>();
        readPayload(f,w.get());require(f.peek()==EOF,"trailing Gen11B1 initiative network data");return w;
    }
};
struct Features:NetFeatures {
    const Weights* residual;
    Bits bomb=0,engineer=0,mine=0,major=0,marshal=0;
    explicit Features(const Weights& w):NetFeatures(w),residual(&w){}
    void update(int side,int k,int sq,int d,bool count){
        NetFeatures::update(side,k,sq,d,count);
        toggle(k,bit(sq));
    }
    void relocate(int side,int kind,int from,int to) {
        for(int v=0;v<2;++v) {
            auto row=[&](int sq){
                int s=v?59-sq:sq;
                if(mirror[v])s+=4-2*(s%5);
                return ((side^v)*Kinds+kind)*Cells+s;
            };
            int old=row(from),next=row(to);
            linearSum[v]+=net->linear[next]-net->linear[old];
            for(int j=0;j<Width;j+=8) {
                auto diff=vsubl_s8(vld1_s8(net->rows[next]+j),vld1_s8(net->rows[old]+j));
                vst1q_s16(acc[v]+j,vaddq_s16(vld1q_s16(acc[v]+j),diff));
            }
        }
        toggle(kind,bit(from)|bit(to));
    }
    void toggle(int k,Bits b){
        switch(k){
            case Bomb:bomb^=b;break;case Engineer:engineer^=b;break;case Mine:mine^=b;break;
            case Marshal:marshal^=b;[[fallthrough]];case 9:case 8:major^=b;break;
        }
    }
};
using State=BoardPosition<Features>;
inline int phase(const State& s){
    int n=std::popcount(s.occupied[0]|s.occupied[1]);
    return std::clamp(std::max(0,n-7)/5,0,Phases-1);
}
inline int base(const State& s,int ph){
    int v=s.turn,wide=s.linearSum[v]-s.linearSum[1-v];
    return std::clamp((headValue(s,v,ph)-headValue(s,1-v,ph)+s.net->tempo8[ph]+16*wide)/128,-16000,16000);
}
inline int base(const State& s){return base(s,phase(s));}
inline const auto ring=[]{
    std::array<Bits,Cells+1> result{};
    for(int f=0;f<Cells;++f)result[f]=roadFront(map.road[f])&~(bit(f)|map.hq|map.road[f]);
    return result;
}();
using Ids=std::array<uint8_t,Fields>;
inline Ids inputs(const State& s,int c,Bits attacked,Bits defended){
    int e=1-c;Bits own=s.mobile[c],enemy=s.occupied[e]&~map.camps;
    Bits mines=s.mine&enemy,bombs=s.bomb&enemy,big=enemy&s.major,exposed=enemy&~defended;
    auto count=[](Bits x,int cap){return std::min(cap,std::popcount(x));};
    Bits bombReach=roadFront(own&s.bomb),officerReach=roadFront(own&s.marshal);
    Bits engineers=own&s.engineer,engReach=roadFront(engineers);
    int home=s.flag[c],f=s.flag[e];
    Bits entrances=home<Cells?map.road[home]:0,oppEntries=f<Cells?map.road[f]:0;
    int powerful=s.marshal&own?2:int(bool(s.major&own));
    int rival=s.marshal&s.mobile[e]?2:int(bool(s.major&s.mobile[e]));
    Ids x{};int i=0;
    x[i++]=16*count(s.occupied[c]&entrances,3)+4*count(s.mobile[e]&ring[home],3)+count(own&ring[home],3);
    x[i++]=64+4*count(attacked&exposed,3)+count(attacked&exposed&big,3);
    x[i++]=80+4*count(bombReach&big,3)+count(bombReach&s.marshal&enemy,1);
    x[i++]=96+4*count(engReach&mines,3)+count(engineers,3);
    x[i++]=112+4*count(officerReach&enemy&~(s.mine|s.bomb|s.marshal),3)+count(officerReach&big,3);
    x[i++]=128+4*count(attacked&bombs,3)+count(s.bomb&own,2);
    x[i++]=144+4*powerful+rival;
    x[i++]=160+4*count(engineers,3)+count(mines&oppEntries,3);
    x[i++]=176+4*count(own&map.rail,3)+count(s.mobile[e]&map.rail,3);
    x[i++]=192+8*count(own,7)+count(s.mobile[e],7);
    x[i++]=156+count(attacked&big,3);
    constexpr uint8_t ordinary[]={82,83,86};
    x[i++]=ordinary[count(attacked&(enemy&~(s.bomb|s.mine|s.major)),2)];
    return x;
}
```

### nnue/features.py · L1–L33

```python
"""Training-side sparse feature layout for 48-byte static positions."""
import numpy as np

FEATURES=1490
STOCK=[2,1,3,3,3,2,2,2,2,1,1,3]
START=np.cumsum([0]+STOCK[:-1])

def features(a):
    squares=np.arange(60)
    code=((a[:,squares*5//8].astype(np.uint16) | (a[:,squares*5//8+1].astype(np.uint16)<<8))
          >> (squares*5%8)) & 31
    assert (code<=24).all()
    side=(code>=13)
    rank=(code.astype(np.int16)-1)%12
    result=np.full((len(a),2,110),FEATURES,np.int16)
    for view in [0,1]:
        rel=side^bool(view)
        oppflag=(code==2+12*(1-view))
        assert (oppflag.sum(1)==1).all()
        sq=(59-squares if view else squares)
        opp=np.argmax(oppflag,axis=1)
        flip=((opp%5==3)^bool(view))[:,None]
        sq=sq+flip*(4-2*(sq%5))
        idx=(rel*12+rank)*60+sq
        result[:,view,:60]=np.where(code,idx,FEATURES)
        pos=60
        for c in range(2):
            for k,n in enumerate(STOCK):
                cnt=((code!=0)&(rel==bool(c))&(rank==k)).sum(1)
                slots=np.arange(n)
                result[:,view,pos:pos+n]=np.where(slots<cnt[:,None],1440+25*c+START[k]+slots,FEATURES)
                pos+=n
    return result
```

### gen7/initiative/verify.py · L1–L62

```python
"""Independent integer verification from 48-byte boards, including the road-contact inputs."""
import json
from pathlib import Path
import numpy as np
from train import ROOT,R,BIN,PARENT,features,cpp,extract

def decode(records):
    sq=np.arange(60);code=((records[:,sq*5//8].astype('u2')+(records[:,sq*5//8+1].astype('u2')<<8))>>(sq*5%8))&31
    rank=(code.astype(int)-1)%12;occ=[(code>0)&(code<=12),code>12];hq=np.isin(sq,[1,3,56,58])
    movable=[o&(rank!=1)&(rank!=11)&~hq for o in occ]
    camp=np.isin(sq,[11,13,17,21,23,36,38,42,46,48]);rail=np.isin(sq//5,[1,5,6,10])|(np.isin(sq%5,[0,4])&(sq//5>=2)&(sq//5<=9))
    dx=abs(sq%5-(sq%5)[:,None]);dy=abs(sq//5-(sq//5)[:,None])
    road=(dx+dy==1)|((dx==1)&(dy==1)&(camp|camp[:,None]))
    for f,t in [(26,31),(28,33)]:road[f,t]=road[t,f]=False
    ring=(road.astype('u1')@road>0)&~road&~np.eye(60,dtype=bool)&~hq
    touch=lambda m:m.astype('u1')@road>0
    reach=[touch(m) for m in movable];flags=[np.argmax(code==2+12*c,axis=1) for c in [0,1]]
    large=(rank>=8)&(rank<=10);count=lambda m,n:m.sum(1).clip(0,n)
    ans=[]
    for c in [0,1]:
        e=1-c;own=movable[c];enemy=occ[e]&~camp;exposed=enemy&~reach[e];big=enemy&large
        b=touch(own&(rank==0));off=touch(own&(rank==10));eng=own&(rank==2)
        strength=lambda side:np.where((movable[side]&(rank==10)).any(1),2,(movable[side]&large).any(1))
        ans.append(np.stack([
            16*count(occ[c]&road[flags[c]],3)+4*count(movable[e]&ring[flags[c]],3)+count(own&ring[flags[c]],3),
            64+4*count(reach[c]&exposed,3)+count(reach[c]&exposed&big,3),
            80+4*count(b&big,3)+count(b&(rank==10)&enemy,1),
            96+4*count(touch(eng)&(rank==11)&enemy,3)+count(eng,3),
            112+4*count(off&enemy&~np.isin(rank,[11,0,10]),3)+count(off&big,3),
            128+4*count(reach[c]&(rank==0)&enemy,3)+count(own&(rank==0),2),
            144+4*strength(c)+strength(e),
            160+4*count(eng,3)+count(enemy&(rank==11)&road[flags[e]],3),
            176+4*count(own&rail,3)+count(movable[e]&rail,3),
            192+8*count(own,7)+count(movable[e],7),
            156+count(reach[c]&big,3),
            np.array([82,83,86])[count(reach[c]&enemy&~(large|(rank==0)|(rank==11)),2)]],axis=1))
    turn=records[:,38];v=np.stack(ans,axis=1);i=np.arange(len(v))
    return np.searchsorted([12,24,36],(code>0).sum(1)),np.stack((v[i,turn],v[i,1-turn]),axis=1)

def main():
    w=R/'candidate.nnue';raw=w.read_bytes();assert raw[:16]==b'JQG7I001JQNN6403';offset=16
    def take(shape,t):
        nonlocal offset
        a=np.frombuffer(raw,t,int(np.prod(shape)),offset).reshape(shape);offset+=a.nbytes;return a.astype('i4')
    trunk=take((1490,64),'i1');bias=take((64,),'<i2');hidden=take((8,64),'i1');hb=take((8,),'<i4')
    out=take((8,),'<i2');t=take((1,),'<i4');linear=take((1490,),'<i2');take((124,),'<i2')
    val=take((4,256),'<i2');tempo=take((4,256),'<i2');scale=take((4,),'<i2');bt=take((4,),'<i2');assert offset==len(raw)
    r=np.memmap(ROOT/'build/data/gen7-independent.bin','u1','r').reshape(-1,48)
    sample=r[np.linspace(0,len(r)-1,4096,dtype=int)];expected=[]
    for chunk in np.array_split(sample,16):
        f=features(chunk);a=(np.pad(trunk,((0,1),(0,0)))[f].sum(2)+bias).clip(0,127)
        v=(((a@hidden.T+hb+32)//64).clip(0,127)@out)+16*np.pad(linear,(0,1))[f].sum(2)
        base=np.trunc(((v[:,0]-v[:,1])*(1-2*chunk[:,38].astype(int))+t)/128).clip(-16000,16000).astype('i4')
        ph,ix=decode(chunk);k=ph[:,None]
        cb,cp,ci=extract(chunk,w)
        assert np.array_equal(base,cb) and np.array_equal(ph,cp) and np.array_equal(ix,ci)
        delta=bt[ph]+(val[k,ix[:,0]]-val[k,ix[:,1]]+tempo[k,ix[:,0]]).sum(1)
        expected.extend(np.trunc((base*scale[ph]+128*delta)/1024).clip(-16000,16000))
    actual=cpp(sample,w,BIN);error=int(np.max(abs(np.array(expected)-actual)))
    assert error==0
    print(f'independent_full_forward={len(sample)} geometry_differences=0 base_differences=0 integer_max_error={error}')
if __name__=='__main__':main()
```

### src/position.hpp · L1–L166

```cpp
#pragma once
#include "../rules/board.hpp"
#include <cstdint>

namespace junqi {
using Key = uint64_t;
constexpr int Ongoing = -2, Draw = -1;
constexpr int NoSquare = 60;
struct Action {
    uint8_t from = NoSquare, to = NoSquare;
    bool operator==(const Action&) const = default;
    unsigned index() const { return from * Cells + to; }
};

inline Key mix(Key n) {
    n += 0x9e3779b97f4a7c15ULL;
    n = (n ^ (n >> 30)) * 0xbf58476d1ce4e5b9ULL;
    n = (n ^ (n >> 27)) * 0x94d049bb133111ebULL;
    return n ^ (n >> 31);
}

// Flags start in HQ and never move. The two flag files determine the PST.
struct Tables {
    Bits rays[Cells][4]{};
    Key piece[2][Kinds][Cells]{}, side = mix(2000), clock[Cap+1]{};
    int value[2][2][Kinds][Cells]{};
    Tables() {
        constexpr int material[Kinds] = {615,0,225,160,195,235,285,355,445,570,740,180};
        for (int p=0; p<Cells; ++p) {
            for (int d=0; d<4; ++d)
                for (int q:map.lines[p][d]) rays[p][d] |= bit(q);
            for (int c=0; c<2; ++c) for (int k=0; k<Kinds; ++k) {
                piece[c][k][p] = mix((c*Kinds+k)*Cells+p);
                for (int file=0; file<2; ++file) {
                    int target=(c?0:55)+(file?3:1);
                    int v=material[k];
                    if (k!=Flag && k!=Mine) {
                        int remaining=distance(p,target);
                        v += 6*(14-remaining) + (remaining<=3 ? 8*(4-remaining) : 0);
                        if (map.camps & bit(p)) v += 18;
                        if (map.hq & bit(p)) v = material[k]/5;
                    }
                    value[c][file][k][p] = c ? -v : v;
                }
            }
        }
        for (int i=0; i<=Cap; ++i) clock[i]=mix(3000+i);
    }
};
inline const Tables tables{};

struct NoFeatures {
    void orient(const int*) {}
    void update(int,int,int,int,bool) {}
};
template<class Features>
struct BoardPosition : Features {
    std::array<int8_t, Cells> rank{};
    Bits occupied[2]{}, mobile[2]{};
    int flag[2]{NoSquare,NoSquare}, targetFile[2]{};
    int turn=0, ply=0, winner=Draw, balance=0;
    unsigned revealed=0; // Historical marshal-death announcement, independent of open visibility.
    Key key=0, armyKey[2]{};
    explicit BoardPosition(const Layout& layout, Features features={}): Features(features) {
        rank.fill(-1);
        for (int p=0;p<Cells;++p) if (layout[p].rank==Flag) flag[layout[p].side]=p;
        for (int c=0;c<2;++c) targetFile[c]=(flag[1-c]%5==3);
        this->orient(targetFile);
        for (int p=0;p<Cells;++p) if (layout[p].side>=0) put(layout[p].side,layout[p].rank,p);
    }
    void put(int c,int k,int p,bool count=true) {
        this->update(c,k,p,1,count);
        putSquare(c,k,p);
    }
    void putSquare(int c,int k,int p) {
        rank[p]=k;
        occupied[c]|=bit(p);
        if (k!=Mine && k!=Flag && !(map.hq&bit(p))) mobile[c]|=bit(p);
        key^=tables.piece[c][k][p];
        armyKey[c]^=tables.piece[c][k][p];
        if constexpr (!requires { Features::omitClassicalBalance; }) balance+=tables.value[c][targetFile[c]][k][p];
    }
    void remove(int c,int p,bool count=true) {
        int k=rank[p];
        this->update(c,k,p,-1,count);
        removeSquare(c,k,p);
    }
    void removeSquare(int c,int k,int p) {
        rank[p]=-1;
        occupied[c]&=~bit(p);
        mobile[c]&=~bit(p);
        key^=tables.piece[c][k][p];
        armyKey[c]^=tables.piece[c][k][p];
        if constexpr (!requires { Features::omitClassicalBalance; }) balance-=tables.value[c][targetFile[c]][k][p];
    }
    Bits destinations(int p,int c) const {
        if (!(mobile[c]&bit(p))) return 0;
        Bits all=occupied[0]|occupied[1], out=map.road[p];
        if (rank[p]==Engineer && (map.rail&bit(p))) {
            Bits front=bit(p), seen=front;
            while (front) {
                Bits neighbors=map.track[pop(front)];
                out|=neighbors;
                front|=neighbors&~(all|seen);
                seen|=neighbors;
            }
        } else {
            for (int d=0;d<4;++d) {
                Bits ray=tables.rays[p][d], blocks=all&ray;
                if (blocks) {
                    int first=(d==0 || d==2) ? std::countr_zero(blocks) : 63-std::countl_zero(blocks);
                    ray &= ~tables.rays[first][d];
                }
                out|=ray;
            }
        }
        return out&~(occupied[c]|(map.camps&occupied[1-c]));
    }
    bool canMove() const {
        Bits men=mobile[turn];
        while (men) if (destinations(pop(men),turn)) return true;
        return false;
    }
    int result() const {
        if (winner>=0) return winner;
        if (!canMove()) return 1-turn;
        return ply>=Cap ? Draw : Ongoing;
    }
    // The flag HQ is off rail. Its only attackers are mobile road neighbors.
    Bits flagAttackers(int attackingSide) const {
        int sq=flag[1-attackingSide];
        return sq==NoSquare ? 0 : mobile[attackingSide]&map.road[sq];
    }
    PublicResult apply(Action m) {
        int c=turn, other=1-c, a=rank[m.from], d=rank[m.to];
        int outcome=d<0 ? 1 : battle(a,d);
        constexpr bool fused=requires(Features f){f.relocate(c,a,m.from,m.to);};
        if constexpr(fused) {
            if(outcome>0) {
                this->relocate(c,a,m.from,m.to);
                removeSquare(c,a,m.from);
            }else remove(c,m.from);
        }else remove(c,m.from,outcome<=0);
        if (d>=0 && outcome>=0) {
            remove(other,m.to);
            if (d==Flag) { flag[other]=NoSquare; winner=c; }
        }
        if (outcome>0) {
            if constexpr(fused) putSquare(c,a,m.to);
            else put(c,a,m.to,false);
        }
        if (a==Marshal && outcome<=0 && flag[c]!=NoSquare) revealed|=1u<<c;
        if (d==Marshal && outcome>=0 && flag[other]!=NoSquare) revealed|=1u<<other;
        turn=other;
        ++ply;
        key^=tables.side;
        return {outcome,d>=0};
    }
};

using Position=BoardPosition<NoFeatures>;

// Replace this callable to change evaluation. Position is full-information.
using Evaluator = int (*)(const Position&);
inline int evaluate(const Position& p) { return p.turn ? -p.balance : p.balance; }
}
```

### src/search.hpp · L42–L287

```cpp
    int depth=0, score=0;
    uint64_t nodes=0, qnodes=0, reductions=0;
};

template<class State>
class BoardSearch {
    enum Bound : uint8_t { Exact, Lower, Upper };
    struct Entry {
        Key key=0;
        Action move;
        int16_t value=0;
        uint8_t depth=0;
        Bound bound=Exact;
    };
    struct Candidate { Action move; int order; };
    struct Moves {
        // At most 25 pieces, each with at most 59 destinations.
        Candidate data[25*(Cells-1)];
        int size=0;
        Action take(int i) {
            int best=i;
            for (int j=i+1;j<size;++j) if (data[j].order>data[best].order) best=j;
            std::swap(data[i],data[best]);
            return data[i].move;
        }
    };
    std::vector<Entry> tt;
    std::vector<Moves> lists;
    Action killers[MaxDepth+QDepth+2][2]{};
    int history[2][Cells*Cells]{};
    int (*eval)(const State&);
    Limits limits;
    Clock::time_point deadline;
    const Visits* past=nullptr;
    Decision stats;
    Action iterationBest;
    bool stopped=false;
    static int pack(int s,int h) { return s>Mate-128 ? s+h : s<128-Mate ? s-h : s; }
    static int unpack(int s,int h) { return pack(s,-h); }
    bool enter(bool quiet) {
        if (limits.nodes && stats.nodes>=limits.nodes) stopped=true;
        if (limits.milliseconds && (stats.nodes%32==0) && Clock::now()>=deadline) stopped=true;
        if (stopped) return false;
        ++stats.nodes;
        stats.qnodes+=quiet;
        return true;
    }
    int terminal(const State& p,int h) const {
        if (p.winner>=0) return h-Mate;
        if (p.ply>=Cap) return p.canMove() ? 0 : h-Mate;
        return Infinity;
    }
    int priority(const State& p,Action m,Action ttMove,int h) const {
        if (m==ttMove) return 1000000;
        int a=p.rank[m.from], d=p.rank[m.to];
        if (d==Flag) return 900000;
        if (d>=0) {
            int out=battle(a,d);
            int sign=p.turn ? -1 : 1;
            int own=sign*tables.value[p.turn][p.targetFile[p.turn]][a][m.from];
            int enemy=-sign*tables.value[1-p.turn][p.targetFile[1-p.turn]][d][m.to];
            int gain=(out>=0 ? enemy : 0)-(out<=0 ? own : 0);
            return (gain>=0 ? 50000 : -50000)+gain;
        }
        if (m==killers[h][0]) return 40000;
        if (m==killers[h][1]) return 35000;
        int advance=distance(m.from,p.flag[1-p.turn])-distance(m.to,p.flag[1-p.turn]);
        return history[p.turn][m.index()]+advance*3;
    }
    // In tactical-only mode keep every contact plus quiet moves that attack the flag.
    // Under direct threat, try every reply. A surviving attacker wins on its next move.
    bool generate(const State& p,int h,Action best,bool tacticalOnly) {
        Moves& list=lists[h];
        list.size=0;
        Bits men=p.mobile[p.turn], targets=p.occupied[1-p.turn]|(map.road[p.flag[1-p.turn]]&~map.hq);
        bool any=false;
        while (men) {
            int from=pop(men);
            Bits dst=p.destinations(from,p.turn);
            any|=(dst!=0);
            if (tacticalOnly) dst&=targets;
            while (dst) {
                Action m{uint8_t(from),uint8_t(pop(dst))};
                list.data[list.size++]={m,priority(p,m,best,h)};
            }
        }
        return any;
    }
    int quiet(const State& p,int left,int alpha,int beta,int h) {
        if (!enter(true)) return 0;
        int end=terminal(p,h);
        if (end!=Infinity) return end;
        if (p.flagAttackers(p.turn)) return Mate-h-1;
        // One legal move remains before the platform cap. No move can retain a
        // material advantage as a win here unless it actually immobilizes the opponent.
        if (p.ply==Cap-1) {
            Bits men=p.mobile[p.turn];
            bool any=false;
            while (men) {
                int f=pop(men);
                Bits dst=p.destinations(f,p.turn);
                any|=(dst!=0);
                while (dst) {
                    State child=p;
                    child.apply({uint8_t(f),uint8_t(pop(dst))});
                    if (!child.canMove()) return Mate-h-1;
                }
            }
            return any ? 0 : h-Mate;
        }
        if (!left) return p.canMove() ? eval(p) : h-Mate;
        bool danger=p.flagAttackers(1-p.turn)!=0;
        int stand=danger ? -Infinity : eval(p);
        if (!danger && stand>=beta) return p.canMove() ? stand : h-Mate;
        if (!generate(p,h,{},!danger)) return h-Mate;
        int best=stand;
        alpha=std::max(alpha,best);
        Moves& moves=lists[h];
        for (int i=0;i<moves.size;++i) {
            Action m=moves.take(i);
#ifdef JUNQI_QFILTER_TRIAL
            if constexpr (requires { p.skipTactic(m,stand,alpha); })
                if (!danger && p.skipTactic(m,stand,alpha)) continue;
#endif
            State child=p;
            child.apply(m);
            int score=-quiet(child,left-1,-beta,-alpha,h+1);
            if (stopped) return 0;
            best=std::max(best,score);
            alpha=std::max(alpha,score);
            if (alpha>=beta) break;
        }
        return best;
    }
    int negamax(const State& p,int d,int alpha,int beta,int h) {
        if (!d) return quiet(p,QDepth,alpha,beta,h);
        if (!enter(false)) return 0;
        int end=terminal(p,h);
        if (end!=Infinity) return end;
        Bits attack=p.flagAttackers(p.turn);
        if (attack) {
            if (!h) iterationBest={uint8_t(pop(attack)),uint8_t(p.flag[1-p.turn])};
            return Mate-h-1;
        }
        Key key=p.key^tables.clock[p.ply];
        Entry& slot=tt[key&(tt.size()-1)];
        Action preferred;
        const int originalAlpha=alpha;
        if (slot.depth && slot.key==key) {
            preferred=slot.move;
            int v=unpack(slot.value,h);
            if (h && slot.depth>=d && (slot.bound==Exact || (slot.bound==Lower && v>=beta)
                    || (slot.bound==Upper && v<=alpha))) return v;
        }
        if (!h && rootBest.from!=NoSquare) preferred=rootBest;
        if (!generate(p,h,preferred,false)) return h-Mate;
#ifdef JUNQI_LMR_TRIAL
        bool narrow=beta-alpha==1;
#endif
        Moves& moves=lists[h];
        Action best;
        int value=-Infinity;
        for (int i=0;i<moves.size;++i) {
            Action m=moves.take(i);
            bool contact=p.rank[m.to]>=0;
            State child=p;
            child.apply(m);
            // Root preference among recurrent lines. Never adjudicate a repetition.
            int cost=(!h && past && !contact) ? past->repeatCost(child) : 0;
            int lo=alpha+cost, hi=beta+cost, s;
            if (!i) s=-negamax(child,d-1,-hi,-lo,h+1);
            else {
#ifdef JUNQI_LMR_TRIAL
                // Only reduce late quiet non-PV moves, away from flag danger and sparse endings.
                bool reduce=limits.lmr && narrow && d>=4 && i>=6 && !contact
                    && std::popcount(p.mobile[0])>=8 && std::popcount(p.mobile[1])>=8
                    && !p.flagAttackers(1-p.turn) && !child.flagAttackers(p.turn)
                    && !(map.hq&bit(m.to)) && !(map.camps&(bit(m.to)|bit(m.from)))
                    && !(m==killers[h][0] || m==killers[h][1]);
                stats.reductions+=reduce;
                s=-negamax(child,d-1-int(reduce),-lo-1,-lo,h+1);
                if (reduce && s>lo && !stopped) s=-negamax(child,d-1,-lo-1,-lo,h+1);
#else
                s=-negamax(child,d-1,-lo-1,-lo,h+1);
#endif
                if (s>lo && s<hi && !stopped) s=-negamax(child,d-1,-hi,-lo,h+1);
            }
            if (stopped) return 0;
            s-=cost;
            if (s>value) { value=s; best=m; }
            alpha=std::max(alpha,s);
            if (alpha>=beta) {
                if (!contact) {
                    if (!(m==killers[h][0])) {
                        killers[h][1]=killers[h][0];
                        killers[h][0]=m;
                    }
                    int& weight=history[p.turn][m.index()];
                    weight+=d*d-weight*d*d/16384;
                }
                break;
            }
        }
        if (!h) iterationBest=best;
        // Root values may include game-history preferences. Children never use them.
        if (!h) rootBest=best;
        else if (slot.key!=key || slot.depth<=d)
            slot={key,best,int16_t(pack(value,h)),uint8_t(d),
                  value<=originalAlpha ? Upper : value>=beta ? Lower : Exact};
        return value;
    }
    Action rootBest;
public:
    explicit BoardSearch(int (*e)(const State&)=evaluate):tt(1<<16),lists(MaxDepth+QDepth+2),eval(e){}
    Decision choose(const State& p,Limits requested,const Visits* visited=nullptr) {
#ifdef JUNQI_LMR_TRIAL
        if (limits.lmr!=requested.lmr) std::fill(tt.begin(),tt.end(),Entry{});
#else
        if (requested.lmr) throw std::invalid_argument("LMR is available in the trial build");
#endif
        limits=requested;
        stats={};
        stopped=false;
        past=visited;
        deadline=Clock::now()+std::chrono::milliseconds(limits.milliseconds);
        if (p.result()!=Ongoing) return stats;
        Bits men=p.mobile[p.turn];
        while (men) {
            int f=pop(men);
            Bits dst=p.destinations(f,p.turn);
            if (dst) { stats.move={uint8_t(f),uint8_t(pop(dst))}; break; }
        }
        rootBest={};
        for (int d=1;d<=std::min(limits.depth,MaxDepth);++d) {
            int val=negamax(p,d,-Infinity,Infinity,0);
            if (stopped) break;
            stats.score=val;
            stats.move=iterationBest;
            stats.depth=d;
            if (val>=Mate-d || val<=d-Mate) break;
        }
        return stats;
    }
};
using Search=BoardSearch<Position>;
}
```


## 6　Gen 16-pure、Gen 20 及 Gen 22–25 独有数据无损归档

2026-12-05 12:47:43 CST。19 个原文件共 993,273,648 字节，已写入一份独立 tar.xz 归档，大小 248,428,656 字节，文件逻辑长度减少 744,844,992 字节。此时 APFS 可用 5,000,830,976 字节（4.66 GiB）。

归档含 Gen 22–25 的 16 个配额前分片、Gen 20 归档训练池和 Gen 16-pure 的训练、验证池。实际解包到空目录，19/19 的相对路径、内容、SHA-256、权限、属主、纳秒修改时间和扩展属性均与原件相符。原件已在验证后删除。Gen 24、25 的 train.rows 与四个指定考卷仍在。

归档 SHA-256 `1427ed5745649592f45b1be8a9cc1e76896bd8d08b1a39f8d98459af758a889f`。[归档](gen7/results/archives/gen16-pure-gen20-gen22-25-rows-20261205.tar.xz) · [逐文件 SHA-256 与还原清单](gen7/results/archives/gen16-pure-gen20-gen22-25-rows-20261205.json)
