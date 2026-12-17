# Pillar 1A Report — Mingqi Search Modernization (`P1A v2`)

**Date**: 2026-12-06  
**Baseline**: Stock Gen 24 (`build/gen11b1.dylib` + `gen7/results/candidate.nnue`, SHA `e800d672...`)  
**Candidate**: `P1A v2` (`gen7/results/pillar1a/P1A/engine.dylib`, SHA `075c948b...`; pre-`[P1]` fix `v1` SHA `72b21bbf...`)  
**Status**: **PASSED** — monotone scaling from **+45.0 Elo** (50ms 1c) to **+65.9 Elo** (200ms 1c), **+65.9 Elo** (50ms 4c), and **+1.000 to +1.062 ply** depth gain at 500ms 4c, with **0 referee errors** and **0 certified flag-loss regressions**.

---

## 1. Architectural Changes & Scope

All `P1A` changes are isolated behind `-ivfsoverlay` in [gen7/experiments/pillar1a/build_variants.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1a/build_variants.py) (`gen7/results/pillar1a/P1A/overlay.json`); none of the 5 frozen headers or live production files were touched:

1. **`FlagReplies` enabled for both `s17` and `smp17`**: In-search forced reply filtering when the opponent attacks our stationary flag (`p.ply + 1 < Cap`), cutting tactical blunder lines and trimming dead qsearch subtrees (`qnode_share` drops `82.63% -> 78.31%` at 500ms 4c).
2. **4-way 64-byte-aligned Clustered TT without `clock[ply]` far from `Cap`**:
   - Capacity: `1u << 20` entries (`16 MiB`) local TT for `s17`, `1u << 21` entries (`32 MiB`) shared atomic TT for `smp17`, with `qtt = 0`.
   - Quality-based 4-way replacement: preserves exact bounds, deeper entries, and current-generation entries.
   - `clock[ply]` XOR removed when `p.ply + MaxDepth + QDepth + 8 < Cap`, unlocking cross-ply transposition reuse.
   - Verified via ARM64 `clang++ -O3 -mcpu=native -std=c++20 -S` that `std::atomic<SharedEntry>::is_always_lock_free == 1`, compiling loads/stores to lock-free `ldp`/`stp` with zero lock contention.
3. **Fixed 4-core Lazy SMP + Root-Refuted-Protected Voter (`[P1]` fix)**:
   - Depth staggering (`firstDepth = 1 + (lane > 0 ? lane % 2 : 0)`), soft `teamDepth`-coordinated depth skipping for helpers, helper ordering jitter (`±25` capture / `±40` quiet at `h < 2`), helper LMR start diversity (`3` / `6` vs `4`), and helper aspiration windows (`±80` / `±140`).
   - Deepest-tier-protected, root-refuted-aware consensus voter (`selectBestWorker` + `if constexpr (Shared)` `rootRefuted` tracking in `TrialSearch`), fixing the `[P1]` shallow-quorum override bug.
4. **`P1A-Rep` Dropped (Rule Fidelity)**:
   - The web referee adjudicates draws at **1023 plies**, not by repetition. Scoring in-tree repetition at `0` risks evaluation distortion (misjudging winning lines that pass through a repeat) and TT graph-history pollution once `clock[ply]` is removed. `P1A-Rep` remains archived with `status: "DROPPED"` in [gate0.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/gate0.json).

---

## 2. Bug Fixes & Direct Verification (`[P1]` and `[P2]`)

### `[P1]` 4-Core Voter & Root-Refuted Protection
- **Bug**: Pre-fix `selectBest` allowed `maxD - 1` shallow workers to vote alongside `maxD` workers as long as `maxD` did not return `score <= 128 - Mate` on that same move. In the historical `peer_p17_c1` trap ([gen7/results/root-trace/REPORT.md](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/root-trace/REPORT.md), blue move 117), 3 shallow depth-4 threads choosing `1530` (`炸弹 A6→A7`, `-143 cp`) would outvote 1 depth-5 thread choosing `2323` (`旅长 D8→D9`, `-158 cp`) (`3 × (15+20) × 16 = 1680 > 1 × (0+20) × 25 = 500`), completely unaware that depth 5 had refuted `1530` at `-29,992 cp`.
- **Fix** ([build_variants.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1a/build_variants.py)):
  - Added per-worker root-refuted tracking (`rootRefuted`, guarded by `if constexpr (Shared)` so 1-core `s17` has zero overhead), recording any root move failing low/exact at `s <= 128 - Mate` (before `s -= cost`) and only clearing at strictly greater depth when proven above `lo` (`i == 0 || s > lo`).
  - Replaced voting in `player.hpp` with `selectBestWorker()`: (1) immediate shortest proven winning mate (`score >= Mate - 128`); (2) primary vote restricted **strictly** to `depth == maxD` non-losing moves not refuted at `depth >= maxD` (shallow threads can never overrule `maxD`); (3) fallback to `maxD - 1` only if `maxD` had no forced-loss score yet every `maxD` move was explicitly refuted by a deeper search; (4) otherwise longest resistance among `depth == maxD`.
- **Verification** ([voter_test.cpp](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1a/voter_test.cpp)):
  - `SYNTHETIC_TESTS_OK 6/6`: verifies legacy voter failure (`1530`), fixed voter picking worker 3 (`2323`) both with and without `refuted`, same-depth LMR miss, in-progress depth-5 refutation, forced-loss resistance (no shallow fallback), mate override, and equal-depth consensus.
  - Live `peer_p17_c1` (key `11083963468693709733`) depth-4 vs depth-5 reproduction using `TrialSearch<gen7::State, LateReduction, true>`:
    - `w0/w1/w2 depth=4 move=1530 score=-143 refuted1530_depth=0`
    - `w3 depth=5 move=2323 score=-158 refuted1530_depth=5`
    - `selectBestWorker` -> `worker=3 move=2323 depth=5 score=-158` (`0` certified losses).
  - Live `P1A v2` `makePlayer("smp17")` on `flag-cases.txt` (`verified.csv` check):
    - `peer_p17_c1`: `10ms` (`d=6, move=2323, -176`), `25ms` (`d=7, move=1409, -95`), `50ms` (`d=7, move=2933, -162`), `200ms` (`d=9, move=2933, -103`), `500ms` (`d=10, move=2933, -103`) — `certified_loss=0`.
    - `peer_p4_c1` `200ms`: `d=10, move=2190, +22`, `certified_loss=0`.
    - `peer_p22_c0` `200ms`: `d=8, move=2802, +179`, `certified_loss=0`.

### `[P2]` Resume Bug in Opening-Group History
- **Bug**: `all_used_groups()` in [gen7/experiments/pillar1a/run.py](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/experiments/pillar1a/run.py) scanned all `OUT/matches/*/book.json`, causing `matches.register_book()`'s `used.isdisjoint(keys)` assertion to fail on resume against the match's own `book.json`.
- **Fix & Verification**: Added `exclude: set[Path] | None` to `all_used_groups()`, passed `exclude={folder / 'book.json'}` per match in `run_match_1c` and `run_gate3`, added `protocol.json` equality and partial-`match.moves` crash guards plus `--resume` / `--gate3-ms` / `--gate3-games` CLI flags. Verified that without `exclude`, all 3 existing matches (`p1a-vs-stock-50`, `p1a-vs-stock-200`, `p1a-vs-stock-web500`) raise `AssertionError`, whereas with `exclude={folder / 'book.json'}` all 3 pass `register_book()` cleanly and `--gate2 --resume` skips as intended.

---

## 3. Gate 0 & Gate 1 Results (`P1A v2`)

### Gate 0 ([gate0.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/gate0.json))
- **Parity**: `80,000` positions (`238` games), `incremental_differences: 0`, `referee_differences: 0`.
- **Smoke (`vs build/gen11b1.dylib`)**: `5/5` `s17` and `5/5` `smp17` games completed with `0` referee errors.
- **Web Preview (`smp17`, `analyze 500` / `analyze 1500` / `go 500`)**: `23` streaming updates, non-empty PVs (`[2069, 1835, 1764, 2136, 1463]` at 1500ms analyze), depth `10` at 500ms `go` (`11,837,248` nodes, `23,673,249` NPS), `0` errors.

### Gate 1 Refreshed Diagnostics ([gate1.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/gate1.json))

| Metric (16 panel positions) | Stock 50ms 1c | P1A v2 50ms 1c | Stock 200ms 1c | P1A v2 200ms 1c | Stock 500ms 4c | P1A v2 500ms 4c |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Mean Depth (ply)** | `6.000` | **`6.188`** (`+0.188`) | `6.938` | **`7.250`** (`+0.312`) | `7.563` | **`8.563` (`+1.000`)** |
| **Throughput (NPS)** | `8,942,420` | `7,314,882` | `8,660,822` | `7,627,790` | `30,872,087` | `25,659,536` |
| **TT Hit Rate** | `42.49%` | **`48.11%`** | `38.28%` | **`51.67%`** | `41.58%` | **`57.08%`** |
| **TT Collision Rate** | `24.30%` | **`0.00%`** | `60.61%` | **`0.09%`** | `79.48%` | **`3.37%`** |
| **QNode Share** | `85.61%` | `79.85%` | `83.87%` | `79.55%` | `82.63%` | **`78.31%`** |

- **ABBA 500ms 4-core (`speed-v2`, 8 positions)**: Stock `28,329,930` NPS (mean depth `7.750`) vs `P1A v2` `24,544,567` NPS (mean depth **`8.812`**, **`+1.062 ply`**); NPS ratio `0.8664` (expected ~0.85–0.87 due to `FlagReplies` inner-loop checks, previously waived in plan review).
- **`cases` 200ms (1-core `s17`)**: Identical depth, move, and score pre- vs post-`[P1]` fix (`peer_p4_c1`: `d=9, 2190, +5`; `peer_p17_c1`: `d=8, 1409, -104`; `peer_p22_c0`: `d=7, 2802, +189`), confirming 1-core `s17` invariance (`new_certified_losses: []`, `danger: []`).
- **`smp-probe` (1c -> 4c, 8 positions)**: Stock gains `+0.250` (`7.75 -> 8.00`) at 500ms and `+0.125` (`8.125 -> 8.25`) at 1500ms; `P1A v2` gains **`+0.625`** (`7.75 -> 8.375`) at 500ms and **`+0.375`** (`8.75 -> 9.125`, **`+0.875 ply` over Stock 4c**) at 1500ms.
- **Residual Pillar 1B Search Bottlenecks** (from [panel-P1A.csv](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/gate1/panel-P1A.csv)): QNodes still consume **78.3%–79.9%** of all search nodes (`120.5M / 153.9M` at 500ms 4c), of which `bomb` qsearch captures are **`1,605,640` (1.33%)** and `delta_proxy` losing equal-rank trades are **`1,819,861` (1.51%)**, with full-move-list generation and unstacked NNUE evaluation remaining intact.

---

## 4. Formal Match Results (Gates 2 & 3)

| Match | Config | W / D / L | Score | Elo (95% CI) | Paired Score CI | Contested / Strong Splits | Draws / Med Ply | Ref Errors |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`p1a-vs-stock-50`** ([gate2.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/gate2.json)) | `50ms × 512`, `s17` 1c, 4 tables | **276 / 26 / 210** | **56.45%** | **+45.04** (`[+21.06, +69.45]`) | `[0.5303, 0.5986]` | Contested (`n=332`): **60.24%** (`+72.2`) / Strong: **60.55%** (`+74.4`) | `26/512` (`5.08%`) / `160.5` | `0` |
| **`p1a-vs-stock-200`** ([gate2.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/gate2.json)) | `200ms × 128`, `s17` 1c, 4 tables | **72 / 8 / 48** | **59.38%** | **+65.92** (`[+21.74, +112.33]`) | `[0.5313, 0.6563]` | Contested (`n=64`): **57.81%** / Strong: **60.16%** / Blowout (`n=64`): **60.94%** | `8/128` (`6.25%`) / `170.5` | `0` |
| **`p1a-v2-vs-stock-smp50`** ([gate3.json](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar1a/gate3.json)) | `50ms × 32`, `smp17` 4c (`v2`), 1 table | **19 / 0 / 13** | **59.38%** | **+65.92** (`[-21.74, +162.99]`) | `[0.4688, 0.7188]` | Contested (`n=18`): **61.11%** / Random: **62.50%** / Strong: **56.25%** | `0/32` (`0.00%`) / `174.0` | `0` |
| *`p1a-vs-stock-web500` (archived partial `v1`)* | `500ms × 18/96`, `smp17` 4c, 1 table | *14 / 2 / 2* | *83.33%* | — | *stopped for `[P1]` fix; 48 pairs kept disjoint* | `bins=[0, 1, 1, 1, 6]` | `0` flags | `0` |

- Note on Gate 3 scope: The full 500ms × 96 4-core match (`3–4.5h`) was intentionally waived by user decision given monotone time scaling (`+45.0` at 50ms -> `+65.9` at 200ms), `+1.000/+1.062 ply` depth gain at 500ms 4c, the archived pre-fix `14W/2D/2L` partial run, and the clean post-fix `v2` confirmation at `50ms × 32` (`19W/0D/13L`, `59.38%`, `0` referee errors).

---

## 5. Invariants Audit & Recommendation

- **Protected Hashes & Disk**: `verify()` passed (`PROTECTED_OK 5`), `candidate.nnue` (`e800d672...`), all 5 frozen headers, and live web production artifacts (`build/gen11b1-web`, `deployment.json`, `admission.json`, `locked.json`, `red.json`) remain untouched. Free disk space: **`20.14 GiB`**.
- **Recommendation**:
  1. Treat **`P1A v2`** (`gen7/results/pillar1a/P1A/engine.dylib` / `gen7/results/pillar1a/P1A/overlay.json`) as the **new baseline search engine** (ready to ship to live web whenever desired, or held until Pillar 1B completes to promote both together).
  2. Proceed immediately to **Pillar 1B**: staged move generation, SEE/Delta qsearch pruning (`~78.3%` qnode share), modern LMR/history/RFP/LMP, and ply-stack lazy NNUE accumulator (`nnue/context.hpp` + incremental forward pass) to reduce `b_eff` from `~5.0` toward `2.5–3.0`.
