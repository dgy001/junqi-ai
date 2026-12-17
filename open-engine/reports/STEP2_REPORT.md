三代权重各跑 256 盘，逐手比较增量与全盘重算都是零差异，最终代在 Apple M4 单线程每秒搜约 976 万节点，默认一步平均 1.230 毫秒。  
每步同为 12,000 节点，Gen 3 对 Gen 0 赢 152 盘、输 47 盘、平 1 盘，胜率 76%。  
每步同为 5 毫秒，Gen 3 对 Gen 0 赢 146 盘、输 52 盘、平 2 盘，胜率 73%。  
本轮用本机 MPS 训练，Colab 消耗 0 CU，目录实测峰值约 99 MiB、清理后约 7.2 MiB，切换本机前最后一次只读核对为 `Active assignments: 0`，两道闸门均已通过，可以进入第三棒寻阵。

## 棋力闸门与迭代曲线

每行使用独立留出的 100 对新开局，各下两盘、互换执色。执色交换时保留原布局与红先规则。节点数包括静态搜索。搜到确定杀棋可提前返回。墙钟由各方搜索器独立计时，每 32 个节点检查时限。以下胜率以全部 200 盘为分母。

| 闸门 | 对阵 | 每方每步 | 胜 | 负 | 满手数平 | 胜率 | 候选执红胜 / 执蓝胜 |
|---|---|---:|---:|---:|---:|---:|---:|
| A | Gen 1 对 Gen 0 | 12,000 节点 | 136 | 62 | 2 | 68% | 69 / 67 |
| A | Gen 2 对 Gen 1 | 12,000 节点 | 144 | 55 | 1 | 72% | 74 / 70 |
| A | Gen 3 对 Gen 2 | 12,000 节点 | 124 | 75 | 1 | 62% | 65 / 59 |
| A | **Gen 3 对 Gen 0** | **12,000 节点** | **152** | **47** | **1** | **76%** | 83 / 69 |
| B | **Gen 3 对 Gen 0** | **5 ms** | **146** | **52** | **2** | **73%** | 72 / 74 |

5 ms 组中，Gen 3 每步平均实耗 **4.805 ms**，搜 **39,726** 个节点。Gen 0 平均 **4.808 ms**，搜 **59,314** 个节点。换用网络后同一时间内搜索量较少，两种执色均取得多数胜局，满手数平局率 **1%**。[同时间逐手棋谱](nnue/logs/g3-v0-ms.log) · [裁判重放](nnue/logs/g3-v0-ms-audit.log)

## 静态数据与训练记录

| 导出权重 | 自对弈教师 | 完整对局数 | 每步节点 | 写盘条数 | 搜索分 / 终局标签权重 | 整盘留出条数 | 导出版本的验证 BCE |
|---|---|---:|---:|---:|---|---:|---:|
| Gen 1 | Gen 0 | 37,942 | 6,000 | 2,000,000 | 0.35 / 0.65 | 22,430 | 0.577064 |
| Gen 2 | Gen 1 | 17,781 | 6,000 | 2,000,000 | 0.55 / 0.45 | 19,894 | 0.491630 |
| Gen 3 | Gen 2 | 28,672 | 12,000 | 2,000,000 | 0.65 / 0.35 | 20,195 | 0.512359 |

生成器共走完 **84,395 盘**，采集 **600 万条**。未产生合格静态局面的完整对局也计入表中盘数。三代训练数据、教师与标签比例均不同，跨代棋力以换色对局衡量。每次训练日志记录数据 SHA-256，后两代同时记录实际加载的前代权重哈希。[Gen 1 生成](nnue/logs/g1-data.log) · [Gen 2 生成](nnue/logs/g2-data.log) · [Gen 3 生成](nnue/logs/g3-data.log) · [Gen 1 几何分支](nnue/logs/g1-geometry-train.log) · [Gen 1 微调](nnue/logs/g1-train.log) · [Gen 2 训练](nnue/logs/g2-train.log) · [Gen 3 训练](nnue/logs/g3-train.log)

## 增量正确性、重放与吞吐

每份正式权重独立运行种子 20261128 起的 256 盘完整随机对局，共 83,544 手、83,800 个含首末局面的状态。全盘参考实现按照原裁判的真值棋盘逐格枚举，用宽整数、标量循环从零重算两个视角的所有通道、存活数、线性读出及输出分。三代均为 **0 差异**。Python 整数前向和 ARM NEON 对每代 1,024 个实际训练样本的输出也逐点一致。ASan/UBSan 严格模式重复跑了这三批完整对局与额外 4 盘搜索对局，均正常退出。[Gen 1 增量](nnue/logs/g1-parity.log) · [Gen 2 增量](nnue/logs/g2-parity.log) · [Gen 3 增量](nnue/logs/g3-parity.log) · [Gen 3 导出对拍](nnue/logs/g3-export.log) · [ASan/UBSan](nnue/logs/sanitizers.log)

原裁判按种子恢复双人盲摆，并独立重放五组正式棋谱，合计 **1,000 盘、114,886 手**，合法性、终局原因对应的胜负和终局手数均吻合。第一棒的 256 盘规则回归和穷举搜索对照亦通过。[Gen 1 对 Gen 0](nnue/logs/g1-nodes-audit.log) · [Gen 2 对 Gen 1](nnue/logs/g2-nodes-audit.log) · [Gen 3 对 Gen 2](nnue/logs/g3-nodes-audit.log) · [最终同节点](nnue/logs/g3-v0-nodes-audit.log) · [最终同时间](nnue/logs/g3-v0-ms-audit.log) · [规则回归](nnue/logs/gen0-regression.log) · [搜索回归](nnue/logs/search-regression.log)

M4 单搜索线程在预热一次后，对 1,024 个独立开局各搜 12,000 节点，每个开局使用冷置换表。累计访问 12,288,000 节点，其中静态搜索节点为 11,138,833 个，占 90.65%。计时覆盖 `choose`，共用 1.25958 秒，**9,755,661 nodes/s，1.23006 ms/步**。Gen 1、Gen 2 的单独测量使用 512 个开局。macOS 自行调度核心。[最终测速原始输出](nnue/logs/g3-bench.log) · [Gen 1 测速](nnue/logs/g1-bench.log) · [Gen 2 测速](nnue/logs/g2-bench.log)

## 本机资源与 Colab 记录

单条 48 字节，每代原始数据固定 96,000,000 字节，三代共用同一文件位置。目录上限为 1.5 GiB，数据生成前按目录已有文件逻辑大小加新文件完整长度做预算检查。Gen 2 生成期间至交付阶段还每 12 秒记录全目录的逻辑字节和已分配字节，包含源码、构建产物、权重及日志。实测已分配峰值约 **99 MiB**。三份原始数据均已清理，权重、样本种子、数据哈希、训练日志和逐手棋谱保留。[磁盘逐次测量](nnue/logs/disk.log) · [环境与正式权重哈希](nnue/logs/environment.log)

训练执行设备为本机 Apple M4 的 PyTorch MPS，生成数据固定 4 个工作线程。收到切换本机的指示前做过只读账户查询，期间从未申请本轮 Colab 运行时。按新指示，此后没有访问 Colab 或操作其他项目的分配。因此本任务费用为 **0 CU**。下列状态是改用本机前的最后一次查询，交付时的账号实时并发状态未再查询。[原始 usage 与 sessions 输出](nnue/logs/colab-before.log)

```text
Current balance: 191.18 compute units
Usage rate: 0.00/hr
Active assignments: 0
[colab] No active sessions found on server.
```

正式权重均已本地落盘。[Gen 1](nnue/weights/gen1.nnue) · [Gen 2](nnue/weights/gen2.nnue) · [Gen 3](nnue/weights/gen3.nnue) · [实际出着回执](nnue/logs/play.log)

## 局面、训练与引擎

每个样本 48 字节，小端。前 38 字节以每格 5 位保存空格或 24 种有色棋子，接下来依次保存行棋方、相对行棋方的胜负标签、16 位搜索分、16 位手数、32 位对局种子。每个工作线程依自己的种子序列独立盲摆双方，各盘前 4–6 手逐手以 50% 概率改走均匀随机合法着，探索阶段的局面全部排除。其后用本代教师自对弈至裁判终局，再把真实胜负写回该盘记录。和局目标为 0.5。[采样与二进制格式](nnue/sample.hpp) · [独立合法开局](src/opening.hpp)

采样要求上一层迭代加深已完整结束、首选着落到空格、双方军旗均未受直接攻击，且搜索绝对分低于 27,952。每代恰好 2,000,000 条。Gen 3 的教师节点数翻倍，每盘静态样本超过 96 条时，在整盘的 96 个等长区段分别抽一条。各代数据生成按 4 个固定种子分片，写入同一个预定长度的临时文件，完成后原子改名。下一代生成前移除上一代的 96,000,000 字节数据。[采样源码](nnue/sample.hpp)

每个视角有 1,440 项格位与棋种特征，另有 50 项分方、分棋种的存活数阶梯槽。举例说，两枚工兵激活该方工兵的第一、第二槽，恰好区分剩零至三枚。蓝方视角旋转 180°，再按敌旗所在侧镜像。双方共用特征权重。更新始于 `BoardPosition::put/remove`。普通移动只改两格，损失棋子时才增减相应的计数槽。每个视角累加 64 路 INT16，截断到 0–127，再经共享的 8 路 INT8 隐藏层。Apple Silicon 使用 NEON 的扩宽加减与 `vdotq_s32`。最终分数由两个视角的差、可训练线性读出和行棋方常数共同给出。每代权重均为 99,040 字节。Gen 0 用同一个搜索模板的空特征特化，计时对手无需更新任何神经特征。[增量局面](src/position.hpp) · [公共搜索](src/search.hpp) · [量化格式与 NEON 内核](nnue/network.hpp)

训练使用 PyTorch MPS。训练目标为 `α × sigmoid(搜索分 / 400) + (1 − α) × 终局结果`，用二元交叉熵拟合。三代的 α 分别为 0.35、0.55、0.65。数据按整盘种子留出验证集，同一盘的相邻局面只进入一个集合。训练时对同棋种、地形、距离及排数共享部分参数，导出时折叠成静态行表。验证使用量化前向，按整盘留出的损失选权重，并用 1,024 个实采局面逐一检查 Python 整数前向与 C++ 导出的结果。[训练程序](nnue/train.py) · [特征编码](nnue/features.py) · [跨语言导出校验](nnue/check_export.py)

### Gen 1 的失败与修正

首版同节点对 Gen 0 为 **82 胜、118 负**。在抽查的静态样本上，首版估值与训练盘终局的相关性约 0.67，在整盘留出的数据上降到约 0.37。第一次修正让相近格位共享参数，整盘验证损失由 0.6255 降至 0.5871，但开发对局仍是 32 胜、30 负、2 平。随后在相同的 32 对开局上做消融，给该网络与原有子力评分各半权重，结果改善到 45 胜、19 负。这个试验定位了安静局面训练后丢失的子力信号。[首版逐盘记录](nnue/logs/g1-rejected-nodes.log) · [格位共享对照](nnue/logs/g1-geometry-dev.log) · [子力消融](nnue/logs/g1-mix-diagnostic.log)

交付模型据此增加了可训练的线性读出。Gen 1 以半幅手工子力及位置分初始化该读出，再按 65% 真实胜负的混合目标与神经分支共同微调。两条分支都写入模型文件。NNUE 静态估值只读取文件内的学习参数。Gen 2 和 Gen 3 从上代量化权重继续学习。修正后的 Gen 1 使用全新留出种子进行正式验收。所有相邻代对局和 Gen 3 对 Gen 0 对局都交换执色，使用相同规则、静态搜索、走法排序和重复选步代价。双方各持自己的置换表。胜率按胜盘数除以全部 200 盘计算。[微调记录](nnue/logs/g1-train.log) · [引擎与比赛入口](nnue/engine.cpp)

## 本机复现

在项目根目录运行。训练依赖当前 Mac 已装的 Python 3、NumPy、PyTorch 2.10.0。`--device mps` 可显式选本机 GPU，CPU 回退入口为 `--device cpu`。下列复现命令把新权重写到构建目录。每次删除的数据均为本次命令刚生成、已校验的临时样本。

```sh
cd '/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open'
make all build/gen0 build/search-check
mkdir -p build/repro
d=build/repro/quiet.bin
w=build/repro

build/gen0 "$d" 2000000 6000 100000000
python3 nnue/train.py 1 "$d" "$w/g1-geometry.nnue" --epochs 12 --device mps
python3 nnue/train.py 1 "$d" "$w/gen1.nnue" --bootstrap "$w/g1-geometry.nnue" --epochs 3 --device mps
python3 nnue/check_export.py "$w/gen1.nnue" "$d" build/junqi-nnue
rm "$d"

build/junqi-nnue data "$w/gen1.nnue" "$d" 2000000 6000 200000000
python3 nnue/train.py 2 "$d" "$w/gen2.nnue" --parent "$w/gen1.nnue" --epochs 10 --device mps
python3 nnue/check_export.py "$w/gen2.nnue" "$d" build/junqi-nnue
rm "$d"

build/junqi-nnue data "$w/gen2.nnue" "$d" 2000000 12000 300000000 96
python3 nnue/train.py 3 "$d" "$w/gen3.nnue" --parent "$w/gen2.nnue" --epochs 10 --device mps
python3 nnue/check_export.py "$w/gen3.nnue" "$d" build/junqi-nnue
rm "$d"
```

直接使用随附权重，可以跳过以上重新生成与训练的步骤。实战入口读取第一棒的 60 格有符号布阵格式，可随后追加真实落子历史。固定节点比赛在相同编译环境下可重放。墙钟比赛的着法可能随本机负载变化。

```sh
g1=nnue/weights/gen1.nnue
g2=nnue/weights/gen2.nnue
g3=nnue/weights/gen3.nnue
build/junqi layout 990100 | build/junqi-nnue move "$g3" 12000
build/junqi-nnue parity "$g3" 256 20261128
build/junqi-nnue bench "$g3" 1024 700100
build/junqi-nnue arena "$g1" gen0 nodes 12000 100 711000000 > build/g1-v0.log
build/junqi-nnue arena "$g2" "$g1" nodes 12000 100 712000000 > build/g2-v1.log
build/junqi-nnue arena "$g3" "$g2" nodes 12000 100 713000000 > build/g3-v2.log
build/junqi-nnue arena "$g3" gen0 nodes 12000 100 714000000 > build/g3-v0.log
build/junqi-nnue arena "$g3" gen0 ms 5 100 715000000 > build/g3-v0-ms.log
build/junqi audit build/g3-v0-ms.log 100 715000000

clang++ -std=c++20 -O1 -g -mcpu=native -fsanitize=address,undefined -fno-sanitize-recover=all -fno-omit-frame-pointer nnue/engine.cpp -o build/nnue-sanitize
build/nnue-sanitize parity "$g3" 256 20261128
```

正式同节点棋谱按对局保存。[Gen 1 对 Gen 0](nnue/logs/g1-nodes.log) · [Gen 2 对 Gen 1](nnue/logs/g2-nodes.log) · [Gen 3 对 Gen 2](nnue/logs/g3-nodes.log) · [Gen 3 对 Gen 0](nnue/logs/g3-v0-nodes.log)
