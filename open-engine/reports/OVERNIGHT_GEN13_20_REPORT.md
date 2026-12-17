# 离线通宵接力评测报告（Gen 13 → Gen 20 + 实验 2 SCReLU + 实验 3 24k）

> **五句大白话总览：**
> 1. **跑到了第几代与总耗时**：本轮离线接力共完成 **3 代（Gen 13 → Gen 15）**，总墙钟耗时 **`81.7 分钟`（`1.36 小时`）**，停止原因：`Running...`。
> 2. **各代晋级与实验 2/3 概况**：主迭代 **2 代晋级**（Gen 14, Gen 15）；实验 2（SCReLU vs CReLU）`已执行`，实验 3（12k→24k）`未触发（全程 12k）`。
> 3. **对原始 `Gen 3` 最高胜率 / Elo**：已实测直打天梯最高达到 **`91.21%`（`+406.44 Elo`）**（起点 `Gen 12-Full B1` 对 `Gen 3` 为 `89.45% / +371.39 Elo`）。
> 4. **最终上线版本与 SHA-256**：当前网页与引擎架构 **`initiative-p8`**，[candidate.nnue](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/results/candidate.nnue) SHA-256 为 **`9e3468f5467ac9b1dc5e1ee9c8fb4f6b1e2fe44b8dbb300c58047d24c0bd5bc7`**（5 个冻结搜索头文件 SHA-256 逐字节未变）。
> 5. **磁盘与滚动池**：每代训完自动删 `.raw` 并覆盖刷新唯一滚动池 [gen7/pool/](file:///Users/yourname/Documents/ChatGPT/%E5%86%9B%E6%A3%8B/work/junqi-open/gen7/pool/manifest.json)（当前 `165.8 MiB`）且压缩 `.moves.gz`，最终系统剩余磁盘 **`8.60 GiB`**。

---

## 主迭代逐代明细（Gen 13 → Gen 20）

| 代次 | 架构 / 节点 | 样本量 / 耗时 | 轮次 / 最佳轮 | `20k` Search / WDL 增益 | `50ms` vs 在位冠军 (W/D/L, Elo, CI) | `200ms` vs 在位冠军 | `50ms` vs `Gen 3` | 晋级 / QA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Gen 13** | `crelu` / `12k` | `3,547,997` / `64.0m` | `Ep 6/10` (`3.9m`) | `-0.000025` / `+0.002414` | `124/9/123` (`50.20%`, `+1.36`, `[45.7%, 54.7%]`) | `77/7/44` (`62.89%`, `+91.64`) | 跳过（未晋级） | 未晋级 |
| **Gen 14** | `crelu` / `12k` | `3,548,000` / `72.7m` | `Ep 12/14` (`6.4m`) | `-0.000012` / `+0.003496` | `138/12/106` (`56.25%`, `+43.66`, `[51.4%, 61.1%]`) | `72/2/54` (`57.03%`, `+49.18`) | 227/1/28 (`88.87%`, `+360.85`) | **晋级** (passed) |
| **Gen 15** | `crelu` / `12k` | `3,547,998` / `54.8m` | `Ep 10/13` (`6.3m`) | `-0.000419` / `+0.002402` | `140/11/105` (`56.84%`, `+47.80`, `[52.3%, 61.3%]`) | `80/3/45` (`63.67%`, `+97.48`) | 232/3/21 (`91.21%`, `+406.44`) | **晋级** (passed) |

## 实验 2：64 路 × 8 阶段 SCReLU vs CReLU 对照（`105.14 KB`）

- **同构 20 轮从零训练对比（vs 当时在位 `candidate.nnue`）**：
  - `CReLU-scratch`：20k gains Search `-0.001057` / WDL `+0.002904`（80k parity `max_abs_error=0`）
  - `SCReLU-scratch`：20k gains Search `-0.001299` / WDL `+0.003624`（80k parity `max_abs_error=0`）
- **NPS 对比（ABBA `500ms × 8`）**：1 核 `+0.11%`，4 核 `-2.57%`（SCReLU `7.xM` / `2xM` vs CReLU）。
- **`50ms × 256` 同条件对打（SCReLU-scratch vs CReLU-scratch）**：`118/6/132`（`47.27%`，`-19.02 Elo`，CI `[42.19%, 52.34%]`）。
- **是否切换上线 `initiative-p8-screlu`**：`False`（QA: `not_tested`）。

## 实验 3：条件深化（`12k → 24k`）状态

- 触发状态：`{'triggered': False, 'triggered_at_gen': None, 'quiet_nodes': 12000}`

## 冻结搜索头文件 SHA-256 核验（逐字节未变）

- `src/search.hpp`: `7e3b4f9f34c7f44c737db6740cc4ec6a353339613ff9ae661d31fc50f1442645` (`OK`)
- `upgrade/search.hpp`: `e397d2f0358d437b476311ddd1cc6056f4b34911b821014de4901d8bc9045af5` (`OK`)
- `upgrade/player.hpp`: `68a65c4e37d9001ed24c878cb899f7acf3c2ec378b14554fb9cdc8b6f5a7f818` (`OK`)
- `src/position.hpp`: `0c85b263755952960676f7dbdbda5ffb908b22cae0a6d8c8a864958275e85434` (`OK`)
- `rules/board.hpp`: `9ae8158eb44b65c9fb94a9268d165522093741b89c46413b68246e44bb07eaaf` (`OK`)
