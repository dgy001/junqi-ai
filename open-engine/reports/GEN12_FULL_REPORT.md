# Gen 12-Full 修正版评测与上线报告（350 万条 `12k` + 紧凑滚动池 + `< 118 KB` L1 红线）

> **核心结论先行：**
> 1. **为何上次快速版 `gen12-a-fit.json` / `gen12-c1-fit.json` 会在第 1 轮早停（假饱和原因）**：
>    - 复盘两份拟合日志，`gen12-a` 与 `gen12-c1` 从已收敛的教师权重 `gen11-b1-64.nnue` 暖启动（`train = 1,424,997`，仅为常规的一半），验证集基准 `val_base = [0.5134770, 0.5290617]`。由于**初始学习率偏高（`2.0e-4`）且余弦地板过高（`0.30 × 2.0e-4 = 6.0e-5`，第 4 轮仍高达 `1.456e-4`）**，第 1 轮微弱降低 `val_search` 至 `0.5134031`（`+0.0000739`）后，第 2–4 轮 `val_search` 在高位震荡（`0.5134347 → 0.5134646 → 0.5134573`），而同期 `val_wdl` 其实从 `0.5290617` 持续大幅降至 `0.5278707`（第 3 轮，降幅翻倍至 `+0.0011910`）。但旧早停指标 **`merit = min(2 * gain[0], gain[1])`** 被微小的 `gain[0]`（Search BCE）卡死且 **`min_epochs = 4`、`patience = 2`**，叠加强度 `0.002` 全参数锚点正则与减半数据集，直接把模型在第 4 轮按 `best_epoch = 1` 秒停淘汰。
> 2. **本次修正训练收敛轮数与 `B1-warm` vs `B1-scratch` vs `B2`**：
>    - 在 **`3,548,000` 条**新采 `12k` 样本（`3,373,129` train / `174,871` val）上改用：`0.95*search + 0.05*wdl` 标签配比、200/300 步线性预热 + 余弦退火至 `5%`（scratch 为 `2.5e-5`）低谷、仅对主干 `['rows', 'bias', 'linear']` 施加 `0.0005` 轻量锚点正则、复合评分 `merit = 0.75 * gain_search + 0.25 * gain_wdl`（带 `gain_search < -1e-4` 惩罚）及 `min_epochs = 8/10, patience = 3`：
>    - **`B1-warm`（8 阶段单层尾，`107,660 B = 105.14 KB`）**：正常收敛 **`12` 轮，最佳轮次 `Epoch 10`**（`316.1s`），`train_bce` 从 `0.51212` 稳定降至 `0.51166`，`val_wdl` 从 `0.51242` 降至 **`0.50952`**；独立 `20k` 留出集上 **Search (`+0.000218`) 与 WDL (`+0.003476`) 双双显著为正**（`passes_loss_gate = true`）。
>    - **`B1-scratch`（随机初始化同构对照，`107,660 B`）**：跑满 **`14` 轮，最佳轮次 `Epoch 14`**（`326.8s`），`val_wdl` 深降至 `0.50849`（`20k` WDL 增益达 `+0.005598`），但 Search BCE 略差于基线（`-0.000695`），故由双项均赢的 `B1-warm` 胜出作为候选 B1。
>    - **`B2`（8 阶段 + NEON 向量化 `128→16→16→1`，`109,676 B = 107.11 KB`）**：跑了 **`10` 轮，最佳轮次 `Epoch 7`**（`234.8s`），`val_wdl` 降至 **`0.50890`**；`20k` 留出集上同时击败现役 `Gen 11-B1`（`+0.000207` Search / `+0.004185` WDL BCE，复合增益 `+0.001202`）与 `Gen 11-B2`（`+0.000386` / `+0.003402`），`passes_loss_gate = true`。
>    - 三者均通过 `80,000` 局面 C++ vs Python 逐子校验（`max_abs_error = 0`，增量/Referee 差异均为 `0`）。
> 3. **是否恢复显著涨幅与实战上线裁决**：
>    - **显著涨幅全面恢复！** 在 0 开局泄露、全过 `Referee`（`0` 差错）的独立正式赛中：
>      - **`gen12full-b1` vs 现役 `Gen 11-B1` (`899bf0b1...`)**：`50 ms × 256` 盘打出 **`148W / 5D / 103L`**（`58.79%`，**`+61.71 Elo`**，95% 配对 CI **`[54.49%, 63.28%]` / `[+31.30, +94.55] Elo`**）；
>      - **`gen12full-b2` vs 现役 `Gen 11-B1`**：`50 ms × 256` 盘打出 **`146W / 4D / 106L`**（`57.81%`，**`+54.74 Elo`**，95% 配对 CI **`[53.13%, 62.50%]` / `[+21.74, +88.74] Elo`**）；
>      - **冠军 `gen12full-b1` 双锚点加冕**：`200 ms × 128` 盘对 `Gen 11-B1` 再胜至 **`72W / 9D / 47L`**（`59.77%`，**`+68.74 Elo`**，CI `[+21.74, +118.38]`）；`50 ms × 256` 盘对原始 **`Gen 3`** 打出 **`229W / 0D / 27L`**（`89.45%`，累计直打 **`+371.39 Elo`**，较 `Gen 11-B1` 的 `+328.91 Elo` 再涨 `+42.5 Elo`）！
>    - **已晋级上线并过 Chrome 验收**：备份 `899bf0b1...` 至 `gen7/results/gen11-baseline-899bf0b1.*` 后，将 `gen7/results/candidate.nnue` 原子替换为 `gen12full-b1-64.nnue`（`96facb7b...`），更新 `deployment.json` 与 `admission.json`，Chrome 无头双执色验收全部通过（红/蓝均达 `10 层`、`3075.6 万 / 2665.1 万` NPS、`pageErrors: []`）。
> 4. **紧凑滚动历史池、总耗时与剩余磁盘**：
>    - 在 [gen7/pool/](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/pool/manifest.json) 建立唯一紧凑滚动池，仅 **`165 MB`**（`172,634,798 B`，远低于 `250 MB` 上限）；全流程总耗时 **`135.73 分钟`（`8,144s`）**；5 个冻结搜索头文件 SHA-256 逐字节未变，剩余可用磁盘 **`2.1 GiB`**（`≥ 1.5 GiB` 安全线）。

---

## 1. 第 1 步：`20k` 封存集、`350 万` 样本采样与紧凑滚动池（`gen7/pool/`）

| 数据集 | 教师权重 | 安静步节点 / 耗时 | 完赛局数 | 去重后保留条数 | 开 / 中 / 残三阶段分布 | 切分与开局组 | 泄露与磁盘处理 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `gen12full-holdout20k` | `gen11-b1-64.nnue` (`899bf0b1...`) | `20,000` / `23.0s` | `1,188` 局 | `25,125` | `10,050 / 10,050 / 5,025` (`40.0% / 40.0% / 20.0%`) | 独立测试 `25,125`（`1,135` 组） | 删 `.raw`；`gen12full-holdout20k.tsv.gz` 存档 |
| **`gen12full-35m`** | `gen11-b1-64.nnue` (`899bf0b1...`) | `12,000` / `3,946.6s` (`65.8m`) | `158,710` 局 | **`3,548,000`** | `1,490,000 / 1,348,000 / 710,000` (**`42.00% / 37.99% / 20.01%`**) | `3,373,129` train (`145,244` 组) / `174,871` val (`7,555` 组) | `skipped_group = 0`；删 `.raw`，干净样本落盘 `gen7/pool/` |

- **滚动历史池清单（[manifest.json](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/pool/manifest.json)，共 `165 MB` / `172,634,798 B`）**：
  - `gen12full-35m-train.rows`：`161,910,192 B`（`154 MiB`，定长 48 字节 `Sample` 二进制，可直接 `np.memmap` 与下代新样本混合）
  - `gen12full-35m-val.rows`：`8,393,808 B`（`8.0 MiB`）
  - `gen12full-35m.tsv.gz`：`2,313,066 B`（`2.2 MiB`，用于跨代开局组去重与 0 泄露审计）
  - `gen12full-holdout20k.tsv.gz`：`17,732 B`（`17 KiB`）

---

## 2. 第 2 步：M4 MPS 收敛对比、`80k` `0` 误差校验、`20k` 损失与 ABBA 测速

### 2.1 训练收敛、`80,000` 局面 `0` 误差校验与独立 `20k` 留出集对比

| 候选模型 | 架构与体积（`< 118 KB`） | 训练 / 最佳轮次 / 耗时 | `train_bce` 与 `val_wdl` 走势 | `80,000` 局面 0 误差校验 | `20k` Search / WDL BCE（vs `Gen 11-B1`） |
| --- | --- | --- | --- | --- | --- |
| 基线 `gen11-b1-64` (`899bf0b1...`) | 64 路 / 8 阶段（`107,660 B = 105.14 KB`） | — | `val_base = [0.510135, 0.512417]` | — | `0.512389` / `0.534883` |
| **`gen12full-b1` (`b1-warm`)** (`96facb7b...`) | 64 路 / **8 阶段单层尾**（`107,660 B = 105.14 KB`） | `12` 轮 / **Epoch `10`** / `316.1s` | `train 0.51212→0.51166`；`val_wdl → 0.50952` | `max_abs_error = 0`（`238` 局，8 桶全覆盖） | **`0.512172` (`+0.000218`) / `0.531407` (`+0.003476`)** |
| 对照 `b1-scratch` (`cf914d94...`) | 64 路 / 8 阶段随机初值（`107,660 B`） | `14` 轮 / **Epoch `14`** / `326.8s` | `train 0.52958→0.51178`；`val_wdl → 0.50849` | `max_abs_error = 0`（`238` 局） | `0.513084` (`-0.000695`) / `0.529285` (`+0.005598`) |
| **`gen12full-b2`** (`b1ac5012...`) | 64 路 / **NEON 8 阶段 + `128→16→16→1`**（`109,676 B = 107.11 KB`） | `10` 轮 / **Epoch `7`** / `234.8s` | `train 0.51214→0.51165`；`val_wdl → 0.50890` | `max_abs_error = 0`（`246` 局，8 桶全覆盖） | **`0.512182` (`+0.000207`) / `0.530698` (`+0.004185`)** |

### 2.2 ABBA 对称镜像 `1s × 16` 局面吞吐表（[gen12full-speed.json](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/gen12full-speed.json)）

| 模型 | 权重大小 | 1 核总节点 / 聚合 NPS（相对 `Gen 11-B1`） | 4 核总节点 / 聚合 NPS（相对 `Gen 11-B1`） | 平均深度 (1c / 4c) |
| --- | --- | --- | --- | --- |
| `gen11-b1-64` (`899bf0b1...`) | `107,660 B` | `124,502,144` / `7,781,337 NPS` (`0.00%`) | `409,600,704` / `25,598,589 NPS` (`0.00%`) | `8.81` / `9.28` |
| **`gen12full-b1-64`** (`96facb7b...`) | `107,660 B` | `121,742,752` / `7,608,875 NPS` (`-2.22%`) | `394,846,848` / `24,676,232 NPS` (`-3.60%`) | **`8.94`** / `9.22` |
| `gen12full-b2-64` (`b1ac5012...`) | `109,676 B` | `114,528,096` / `7,157,965 NPS` (`-8.01%`) | `368,870,816` / `23,053,127 NPS` (`-9.94%`) | `8.81` / `9.09` |

---

## 3. 第 3 步：独立 `50 ms` / `200 ms` / `Gen 3` 实战与 Referee 审计

全部正式开局（`50 ms` `128` 对 + `200 ms` `64` 对）与累计 **`251,521` 组**历史及本轮采样开局 **重合为 `0`**（[gen12full-openings-audit.json](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/gen12full-openings-audit.json)）；全部 4 场共 **`896` 盘**对局通过 `clean_referee_audit` 逐手复放 **`referee_errors = 0`**（[gen12full-transcript-audit.json](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/gen12full-transcript-audit.json)）：

| 对阵（左 vs 右） | 时限 / 盘数 | 战绩 (W/D/L) | 得分率 / Elo（95% 配对 CI） | 五项式 bins / LLR | 随机阵 / 强阵 | Referee 差错 |
| --- | --- | --- | --- | --- | --- | --- |
| **`gen12full-b1` vs `Gen 11-B1`** | `50 ms` / `256` | **`148 / 5 / 103`** | **`58.79%` / `+61.71 Elo`**（`[54.49%, 63.28%]`, **`[+31.30, +94.55]`**） | `8,0,87,5,28` / `+2.0375` | `71/2/55` / `77/3/48` | `0` |
| `gen12full-b2` vs `Gen 11-B1` | `50 ms` / `256` | `146 / 4 / 106` | `57.81%` / `+54.74 Elo`（`[53.13%, 62.50%]`, `[+21.74, +88.74]`） | `11,1,83,3,30` / `+1.6058` | `69/0/59` / `77/4/47` | `0` |
| **`gen12full-b1` vs `Gen 11-B1`**（长考） | `200 ms` / `128` | **`72 / 9 / 47`** | **`59.77%` / `+68.74 Elo`**（`[53.13%, 66.41%]`, **`[+21.74, +118.38]`**） | `4,3,36,6,15` / `+1.0146` | `35/1/28` / `37/8/19` | `0` |
| **`gen12full-b1` vs 原始 `Gen 3`** | `50 ms` / `256` | **`229 / 0 / 27`** | **`89.45%` / `+371.39 Elo`**（`[85.94%, 92.97%]`, **`[+314.45, +448.52]`**） | `0,0,27,0,101` / `+3.6311` | `113/0/15` / `116/0/12` | `0` |

---

## 4. 上线切换、Chrome 验收、冻结核验与清理

- **晋级上线**：`gen12full-b1-64.nnue` 满足 `50 ms` 95% 配对 CI 下界 `54.49% > 50%` 且 `200 ms` 赢至 `+68.74 Elo`。已备份原基线至 `gen7/results/gen11-baseline-899bf0b1{.nnue,-deployment.json,-admission.json}`，原子替换 [candidate.nnue](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/candidate.nnue) 并更新 [deployment.json](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/deployment.json)（`"architecture": "initiative-p8"`）与 [admission.json](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/admission.json)。
- **Chrome 无头浏览器双执色验收（[gen12full-web-qa.json](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/gen12full-web-qa.json)）**：
  - 红方（`side 0`）：`第 2 手`、`10 层`、`3075.6 万` NPS、实时多步 PV 推演正常、`Gen 7 · 四核 · 本机`；
  - 蓝方（`side 1`）：`第 3 手`、`10 层`、`2665.1 万` NPS、实时多步 PV 推演正常、`Gen 7 · 四核 · 本机`；
  - `hidden: 25`、`swap: true`、`reload: true`、`mobile: true`、`pageErrors: []`。
- **冻结搜索头与核心文件 SHA-256 校验（全数逐字节一致）**：
  - `src/search.hpp`: `7e3b4f9f34c7f44c737db6740cc4ec6a353339613ff9ae661d31fc50f1442645`
  - `upgrade/search.hpp`: `e397d2f0358d437b476311ddd1cc6056f4b34911b821014de4901d8bc9045af5`
  - `upgrade/player.hpp`: `68a65c4e37d9001ed24c878cb899f7acf3c2ec378b14554fb9cdc8b6f5a7f818`
  - `src/position.hpp`: `0c85b263755952960676f7dbdbda5ffb908b22cae0a6d8c8a864958275e85434`
  - `rules/board.hpp`: `9ae8158eb44b65c9fb94a9268d165522093741b89c46413b68246e44bb07eaaf`
  - `gen7/results/candidate.nnue`（== `gen12full-b1-64.nnue`）：`96facb7beef1a835b8345da13b7c04cf0a7a395edb87654df73dcd5ca98b51e5`
  - `gen7/results/gen11-b1-64.nnue`（保留基线）：`899bf0b11456758beb267942568624839730959294c66822e4400df3c26a9367`
  - `nnue/weights/gen3.nnue`（保留基线）：`776e8d0718457b18d2e6b15190498a45f3a89c4ef223098e4bcf9cb36da5d7fb`
- **清理与磁盘状态**：已清理 `build/gen12full-holdout20k.{rows,tsv}`、`build/gen12full-35m.tsv`、`build/gen12full-*-parity-64.rows`、`gen7/results/gen12full-start.ts` 与所有 `.raw` 临时文件；保留唯一紧凑滚动池 `gen7/pool/`（`165 MB`），全流程耗时 **`135.73 分钟`（`8,144s`）**，系统卷剩余空间 **`2.1 GiB`**。
