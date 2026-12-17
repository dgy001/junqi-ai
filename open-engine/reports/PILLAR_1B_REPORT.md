# Pillar 1B Report — Staged Move Ordering, Search Tree Modernization & Ply-Stack Lazy NNUE

**Date**: 2026-12-06  
**Baseline**: `P1A v2` ([gen7/results/pillar1a/P1A/engine.dylib](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/P1A/engine.dylib), SHA `075c948b...`, running `gen7/results/candidate.nnue`, SHA `e800d672...`)  
**Pillar 1B Champion (`Width=64`)**: **`P1B1`** ([gen7/results/pillar1b/P1B1/engine.dylib](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/P1B1/engine.dylib), SHA `fc82a6aa56db6db9d66bb01123d068c723a1fae0d17c399431255e8a951cba52`)  
**Staged Wide-NNUE Runtime (`1B.2`)**: **`P1B2`** ([gen7/results/pillar1b/P1B2/engine.dylib](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/P1B2/engine.dylib), SHA `aa2b2cc89ac52ce85b5806a390d42af5abc9f2764c17e0b57abf583698c30bcb`)  
**Status**: **PASSED** — `P1B1` scores **+128.36 Elo** (`67.68%`, `335W/23D/154L`) at 50ms 1c, **+100.42 Elo** (`64.06%`, `77W/10D/41L`, `72.92%` contested) at 200ms 1c, **+54.74 Elo** (`57.81%`, `17W/3D/12L`) at 50ms 4c over `P1A v2`, and reaches **`10.875` ply** (`+1.625` ply over `P1A v2` at 1500ms 4c), with **0 referee errors** and **0 certified flag-loss regressions**. Live web deployment remains untouched pending user promotion.

---

## 1. Executive Summary & Champion Selection

1. **`P1B1` is the verified `Width=64` Pillar 1B champion**:
   - Versus `P1A v2` at identical `candidate.nnue` weights (`e800d672...`), `P1B1` shows virtually **zero LTC decay** in contested games (**`73.21%` / `+174.68 Elo`** at 50ms 1c -> **`72.92%` / `+172.05 Elo`** at 200ms 1c), cuts `qnode_share` from **`78.46%` down to `55.09%`** at 500ms 4c, and gains **`+0.875` to `+1.3125` ply** across Gate 1 500ms 4c probes (`+1.625` ply at 1500ms 4c).
   - Cumulative gain from Stock Gen 24 -> `P1A v2` -> `P1B1` at identical `candidate.nnue` weights breaks the Gen 21–25 plateau wide open (**~`+166` to `+173 Elo` 1-core** and **`+2.0` to `+2.6` ply** at 500ms–1500ms 4-core).
2. **`P1B2` (True Ply-Stack Lazy NNUE Accumulator) is 100% parity-proven and staged for Pillar 3**:
   - Across `25,000` 1–6 ply lazy chains (`acc_parity_test.cpp`) and `16` openings + `3` flag-cases at deterministic `depth=6` (`19/19`), `P1B2` is **100% bit-for-bit identical** to `P1B1`.
   - On `Width=64` (`acc[2][64] = 256 B`), `P1B1` calls `staticValue()` on most nodes (`RFP` + `improving` at interior nodes plus `quietBody`), so identical-node fixed-depth-8 timing is essentially break-even (**`1.0040x`**: `0.1040s` / `6,012,382` NPS vs `0.1036s` / `6,036,457` NPS on `625,394` identical nodes), while 4-core ABBA 500ms throughput measured `0.9414` (`17.07M` vs `18.14M` NPS at identical `9.750` ply).
   - Therefore, **`P1B1` stays the `Width=64` Pillar 1B champion**, while **`P1B2`'s `FastState` + `AccFrame` ply-stack runtime** is preserved cleanly as the infrastructure needed for **Pillar 3's Wide `256`/`384` `SCReLU` NNUE v2** (where eager accumulator copy is `1,024–1,536 B`, 4–6× larger).

---

## 2. Architecture, Ablation Lesson & User-Review Fixes

All `P1B` variants live behind `-ivfsoverlay` in [gen7/experiments/pillar1b/build_variants.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1b/build_variants.py) and are orchestrated by [gen7/experiments/pillar1b/run.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1b/run.py); none of the 5 frozen headers or live production files were modified.

### Incremental Variants (`P1B0` -> `P1B1` -> `P1B2`)
1. **`P1B0` (Lossless Speed + 5-Stage `TrialSearch::forEachStagedMove`)**:
   - Replaced flat full-list move generation + `std::sort` in `negamax()` with a 5-stage lazy selector shared verbatim between production search and `collectStagedMoves(...)`: **Stage 0** TT move -> **Stage 1** tactical moves (captures + flag-threats) -> **Stage 2** quiet killers (`killer0`, `killer1`) -> **Stage 3** countermove -> **Stage 4** remaining quiet moves scored by `history + contHist` (deferred until Stage 4).
   - **Ablation Fix (`junqi_see` vs PST `battle` gain)**: Calling full `junqi_see(p, m)` (`exchangeAttackers` + `routeFront` BFS) on every Stage 1 capture in [gate1-with-see.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/gate1-with-see.json) caused `P1B0` to drop behind `P1A v2` (`6.94M` vs `7.66M` NPS at 200ms 1c, ABBA `ratio=1.0159`, `depth_diff=-0.1875`). Switching Stage 1 capture scoring to fast PST `battle` gain from `priority()` jumped `P1B0` to **`+21%–26%` NPS** and ABBA **`ratio=1.4850` (`+0.250 ply`)** in [gate1.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/gate1.json).
2. **`P1B1` (Modern Search Tree)**:
   - Built on `P1B0` + `P1A v2` (`FlagReplies`, 4-way clustered TT without `clock[ply]` far from `Cap`, 4-core Lazy SMP + `selectBestWorker` / `rootRefuted`), adding non-PV **Reverse Futility Pruning (`RFP`)**, **`improving`** heuristic, adaptive **LMR** (`sqrt` depth×index table + history + cut-node + `improving` adjustments), **Late Move Pruning (`LMP`)**, **History Pruning**, **Countermove heuristic**, **1-ply Continuation History**, and **Internal Iterative Reductions (`IIR`)**, plus **conservative `qsearch` bomb/losing-capture SEE filtering**.
3. **`P1B2` (True Ply-Stack Lazy NNUE Accumulator)**:
   - Split board search state into `FastFeatures`/`FastState` (no per-node `acc[2][Width]` or `linearSum[2]` copy on `apply()`/`make()`), storing lightweight `AccDelta` records inside an external `AccFrame accStack[MaxDepth + QuietDepth + 8]` per search stack and materializing via 1-pass fused ARM NEON `applyAccDelta(...)` + `ensureAcc(...)` only when `eval()` is reached.

### Three User-Review Hardening Fixes (All Verified)
1. **Production 5-Stage Selector Unit Test** ([movegen_test.cpp](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1b/movegen_test.cpp)): Refactored `TrialSearch` to expose `forEachStagedMove(...)` and `collectStagedMoves(...)` directly from the production template used by `negamax()`, replacing the previous local test stub and explicitly checking edge cases (`illegal preferred`, `preferred == k0`, `flag-adjacent k0`, `k0 == k1 == cm`). Result: **`MOVEGEN_TEST_OK positions=25000 games=78 legal_moves_checked=731685 zero_tactical_nodes=3301 edge_checks=389`**.
2. **4-Core Voter Winning-Mate Refutation Guard** ([pillar1a/build_variants.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1a/build_variants.py) & [pillar1b/build_variants.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1b/build_variants.py)): Moved `!isRefuted(d.move, d.depth)` above the winning-mate short-circuit (`if (d.depth > 0 && d.score >= Mate - 128 && !isRefuted(d.move, d.depth))`) so a shallow thread false-claiming a winning mate on a move already refuted at strictly greater depth cannot bypass `rootRefuted`. Verified with new Case 7 (`SYNTHETIC_TESTS_OK 7/7`) in [voter_test.cpp](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1a/voter_test.cpp).
3. **Resume Parameter Validation** ([pillar1a/run.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1a/run.py) & [pillar1b/run.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1b/run.py)): `--resume` now compares `gate3.json` fields (`label`, `seed`, `ms`, `n`, `cand`) before skipping a completed run, raising on mismatch instead of silently reusing stale parameters.

---

## 3. Gate 0 Verification (`P1B0`, `P1B1`, `P1B2`)

Sources: [gate0.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/gate0.json) and [p1b2-gate0.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/p1b2-gate0.json).

| Check | `P1B0` | `P1B1` | `P1B2` |
| :--- | :---: | :---: | :---: |
| **`engine.dylib` SHA-256** | `e439f31f9b0a...` | **`fc82a6aa56db...`** | `aa2b2cc89ac5...` |
| **5-Stage `movegen-test`** | `25,000` pos / `731,685` moves / `389` edge checks | `25,000` pos / `731,685` moves / `389` edge checks | `25,000` pos / `731,685` moves / `389` edge checks |
| **`80,000`-pos Parity** (`238` games) | `0` incr diffs / `0` ref diffs | `0` incr diffs / `0` ref diffs | `0` incr diffs / `0` ref diffs |
| **`voter-test` (`7/7` + live `peer_p17_c1`)** | `7/7`, picks `2323` (`d=5, -158`), `0` cert losses | `7/7`, picks `2323` (`d=5, -158`), `0` cert losses | `7/7`, picks `2323` (`d=5, -158`), `0` cert losses |
| **`acc_parity_test`** (`25,000` 1–6 ply chains) | N/A | baseline (`depth=6` reference) | **`25,000` chains, `0` diffs + `19/19` (`16+3`) depth-6 trees identical** |
| **Smoke (`5× s17` + `5× smp17`)** | `10/10` (`0` errors) | `10/10` (`0` errors) | `10/10` (`0` errors) |
| **`web-preview` (`smp17` analyze+go)** | `24` updates, `d=11` (`29.32M` NPS), `0` errors | `25` updates, `d=11` (`20.41M` NPS), `0` errors | `25` updates, `d=12` (`22.85M` NPS), `0` errors |

---

## 4. Gate 1 Speed & Depth Benchmarks (`P1A v2` vs `P1B0` vs `P1B1`)

Source: [gate1.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/gate1.json) (`gate1_pass: true`).

### Panel Benchmark (`positions-v2`, 16 positions)

| Budget | Variant | Mean Depth | NPS | TT Hit Rate | TT Collisions | QNode Share |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **50ms 1c** | `P1A v2` | `6.250` | `7,336,887` | `47.86%` | `0.00%` | `79.87%` |
| **50ms 1c** | `P1B0` | `6.313` | **`8,946,670`** (`+21.9%`) | `46.17%` | `0.00%` | `80.63%` |
| **50ms 1c** | **`P1B1`** | **`6.688` (`+0.438`)** | `4,833,931` | `29.50%` | `0.00%` | **`63.73%`** |
| **200ms 1c** | `P1A v2` | `7.188` | `7,394,371` | `51.25%` | `0.10%` | `79.27%` |
| **200ms 1c** | `P1B0` | `7.563` | **`9,295,222`** (`+25.7%`) | `51.19%` | `0.16%` | `79.53%` |
| **200ms 1c** | **`P1B1`** | **`7.938` (`+0.750`)** | `4,986,107` | `28.55%` | `0.09%` | **`60.40%`** |
| **500ms 4c** | `P1A v2` | `8.500` | `26,271,360` | `56.76%` | `3.90%` | `78.46%` |
| **500ms 4c** | `P1B0` | `8.750` | **`31,788,345`** (`+21.0%`) | `57.65%` | `6.78%` | `77.83%` |
| **500ms 4c** | **`P1B1`** | **`9.375` (`+0.875`)** | `15,837,092` | `31.96%` | `5.79%` | **`55.09%`** |

### Interleaved 500ms 4c ABBA (`speed-v2`, 8 positions) & SMP Probe

- **ABBA `P1B0` vs `P1A v2`**: `P1B0` **`29,151,669` NPS (`8.750` ply)** vs `P1A v2` `19,631,049` NPS (`8.500` ply) -> **`ratio = 1.4850`**, **`+0.250 ply`**.
- **ABBA `P1B1` vs `P1A v2`**: `P1B1` `19,008,152` NPS (**`9.8125` ply**) vs `P1A v2` `22,824,444` NPS (`8.500` ply) -> `ratio = 0.8328`, **`+1.3125 ply`**.
- **`smp-probe` (8 positions, 1c -> 4c)**:
  - `500ms`: `P1A v2` `7.750 -> 8.625` (`+0.875`) vs **`P1B1` `9.125 -> 9.875`** (`+0.750`, `+1.250 ply` over `P1A v2` 4c).
  - `1500ms`: `P1A v2` `8.875 -> 9.250` (`+0.375`) vs **`P1B1` `9.875 -> 10.875`** (`+1.000`, **`+1.625 ply` over `P1A v2` 4c**).
- **`cases` 200ms (`flag-cases.txt`)**: `P1B1` reaches `peer_p4_c1` **`d=12`** (`2190, -92`), `peer_p17_c1` **`d=9`** (`1409, -104`), `peer_p22_c0` **`d=10`** (`1709, +211`) — vs `P1A v2` `d=9 / 8 / 7` — with **`certified_losses: []`**.

---

## 5. Gate 2 & Gate 3 Strength Verification (`P1B1` vs `P1A v2`)

Sources: [gate2.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/gate2.json) (`gate2_pass: true`) and [gate3.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/gate3.json). Note: full 500ms × 96 4-core Gate 3 was intentionally skipped in favor of `50ms × 32` 4c per user instruction (`"我感觉当前测试也没必要再跑了，目前战绩已经有很大优势可以证明了"`), after confirming zero LTC decay in Gate 2.

| Match | Config | W / D / L | Score | Elo (95% CI) | Paired Score CI | LLR | Splits (Contested / Strong / Random) | Draws / Med Ply | Ref Errors |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :---: | :---: |
| **`p1b1-vs-p1a-50`** | `50ms × 512`, `s17` 1c, 4 tables, seed `3600000000` | **335 / 23 / 154** | **67.68%** | **+128.36** (`[+104.12, +153.87]`) | `[0.6455, 0.7080]` | `+12.478` | Contested (`n=336`): **73.21%** (`+174.68`) · Strong: **70.90%** (`+154.69`) · Random: **64.45%** (`+103.38`) | `23/512` (`4.49%`) / `160.0` | `0` |
| **`p1b1-vs-p1a-200`** | `200ms × 128`, `s17` 1c, 4 tables, seed `3600010000` | **77 / 10 / 41** | **64.06%** | **+100.42** (`[+54.74, +149.78]`) | `[0.5781, 0.7031]` | `+2.830` | Contested (`n=72`): **72.92%** (`+172.05`) · Strong: **69.53%** (`+143.33`) · Random: **58.59%** (`+60.31`) | `10/128` (`7.81%`) / `173.0` | `0` |
| **`p1b1-vs-p1a-smp50`** | `50ms × 32`, `smp17` 4c, 1 table excl., seed `3600020000` | **17 / 3 / 12** | **57.81%** | **+54.74** (`[-32.67, +149.78]`) | `[0.4531, 0.7031]` | `+0.443` | Contested (`n=16`): **65.62%** (`+112.33`) · Strong: **65.62%** (`+112.33`) · Random: `8-0-8` (`50.00%`, `100%` 1-1 pairs) | `3/32` (`9.38%`) / `147.5` | `0` |

- **Paired outcome bins (`LL / LD / 1-1+DD / WD / WW`)**:
  - `50ms × 512`: `[6, 0, 145, 17, 88]` (`1-1` rate `56.64%`; blowout pairs `n=176`: `57.10%` with `78.41%` 1-1).
  - `200ms × 128`: `[2, 1, 37, 7, 17]` (`1-1` rate `57.81%`; blowout pairs `n=56`: `52.68%` with `85.71%` 1-1).
  - `50ms × 32` 4c: `[1, 0, 11, 1, 3]` (`1-1` rate `68.75%`; all 8 random pairs were blowout/forced `1-1` splits, while contested `n=16` scored `9W/3D/4L = 65.62%`).

---

## 6. `P1B2` Lazy Accumulator Evaluation (`Width=64` vs Wide `256/384`)

Sources: [p1b2-gate0.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/p1b2-gate0.json), [p1b2-gate1.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1b/p1b2-gate1.json), and interleaved fixed-`depth=8` timing on [flag-cases.txt](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/open-strength-gen24/flag-cases.txt).

1. **Bit-for-bit Equivalence**:
   - `ACC_PARITY_OK positions=25000 games=14 chains=25000 outcomes=22624,779,545,1052` (quiet, winning capture, mutual capture, losing capture across 1..6 ply lazy chains).
   - Fixed `depth=6` deterministic tree check (`acc-parity-test`): `16` openings + `3` flag-cases (`19/19`) matched `P1B1` on every `nodes`, `qnodes`, `move`, `score`, `depth`, and `reductions`.
   - Fixed `depth=8` deterministic tree check (`cases ... depth 8`): `P1B1` and `P1B2` produced **100% identical stdout** across **`625,394` total nodes**.
2. **`Width=64` Throughput Measurements**:
   - **Fixed-depth-8 identical-node ABBA (3 runs each, 1c)**:
     - `P1B1`: `0.1103s / 0.1041s / 0.0977s` -> avg **`0.1040s` (`6,012,382` NPS)**
     - `P1B2`: `0.1066s / 0.1054s / 0.0988s` -> avg **`0.1036s` (`6,036,457` NPS)**
     - **Speedup**: **`1.0040x`** (break-even).
   - **Time-bounded `positions-v2` (16 positions, sequential)**:
     - `P1B2` reached `5.91M` (`d=6.9375` at 50ms 1c), `6.20M` (`d=8.25` at 200ms 1c), and `20.06M` (`d=9.75` at 500ms 4c).
   - **Interleaved 500ms 4c ABBA (`p1b2-gate1.json`)**:
     - `P1B1`: `[16.94M, 19.33M]` avg **`18.14M` NPS (`d=9.750`)**
     - `P1B2`: `[16.46M, 17.69M]` avg **`17.07M` NPS (`d=9.750`)** -> `ratio = 0.9414`, `p1b2_ok: false`.
   - **`smp-probe` (`p1b2-gate1.json`)**: `500ms` `9.000 -> 9.750` (`+0.750`), `1500ms` `10.000 -> 10.375` (`+0.375`); `cases` 200ms `d=12 / 9 / 10` (`1,435,392 / 1,435,040 / 1,122,176` nodes, `0` certified losses).
3. **Why `P1B1` Wins on `Width=64` While `P1B2` Unlocks Pillar 3**:
   - On `Width=64`, `acc[2][64]` is only `256 B` (4 L1 cache lines), and `P1B1`'s `RFP` + `improving` + `quietBody` compute `staticValue()` on ~85% of search nodes, so deferring updates only skips ~15% of evaluations while adding `AccDelta` buffering and `ensureAcc` branch overhead.
   - When Pillar 3 widens `Width` from `64` to **`256` or `384`** (`acc[2][384] = 1,536 B`, `6×` larger, 24 cache lines per `apply()`), eager accumulator copying inside `BoardPosition` overflows stack/registers and tanks NPS; `P1B2`'s decoupled `FastState` + `AccFrame` stack eliminates those `1–1.5 KB` copies on every pruned/TT-cutoff node without rewriting search.

---

## 7. Protected-File Integrity & Pillar 2 + 3 Readiness

- **Protected Hash & Disk Audit**: `protected()` passed (`PROTECTED_OK 5`), confirming `src/search.hpp`, `upgrade/search.hpp`, `upgrade/player.hpp`, `src/position.hpp`, `rules/board.hpp`, `gen7/results/candidate.nnue`, `build/gen11b1-web`, `gen7/results/pillar1a/`, and live deployment JSONs remain untouched. Free disk space: **`18.62 GiB`**.
- **Next Phase (Pillar 2 + Pillar 3)**:
  1. **Pillar 2 (Deeper, Cleaner Training Corpus)**: Generate fresh, deduplicated multi-stage training data using **`P1B1`** (`~+170 Elo` and `+2.0+ ply` deeper than Stock Gen 24), broadening opening/endgame coverage and avoiding eval-book leakage (`val64`/`test64`/`test-end16`/formal match groups) and failed-teacher recycling (`post25_sampling.py`).
  2. **Pillar 3 (Wide `SCReLU` NNUE v2 on `P1B2`'s Ply-Stack Runtime)**: Train a wider **`256`/`384`-channel `SCReLU` (`[STM, NSTM]`)** network with 8-phase heads in PyTorch MPS (`candidate.nnue` is currently `107,660 B` `JQG11B11JQNN64P8` `Width=64`, `Hidden=8`, `CReLU`) and host it directly inside `P1B2`'s verified `FastState` + `AccFrame` lazy-accumulator engine.
