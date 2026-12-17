# Pillar 2 + Pillar 3 Report — Self-Play RL Corpora & Width=256 Dual-Perspective `SCReLU + L1(16)` NNUE

## 1. Executive Summary & Staged Champion

- **Staged Champion Runtime**: `P3_256_L1` (`int8_t` `Width=256` dual-perspective `SCReLU` + `L1(512 -> 16)` + 8-phase head + 8-phase residual initiative, ply-stack lazy accumulator)
  - Engine library: `/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar3_l1/P3_256_L1/engine.dylib` (SHA-256: `18be0d477457d0ef3f2521f9a199ecf18f230e4b136d51ed76e2eeef6e603944`)
  - Champion weights: `/Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar3_l1/p3-256-l1-champion.nnue` (exact copy of `p3-256-l16-v4.nnue`, `401,716` B, magic `JQP3L16_JQNN256S`, SHA-256: `9b6cc0a9b79aba55476bf7182390b59b2a12e28c29bc4605b2dbecab602806a7`)
- **Production Boundary Preserved**:
  - Live web build (`build/gen11b1-web` and `gen7/results/candidate.nnue`, SHA `e800d6729c072732f516886cf04bd33e696153891e8718bef1740c0cdd7c8f91`) was **not** modified.
  - Prior staged `P1B1/engine.dylib` (SHA `30642cd4238867f0a26a444bd6e46be597f2c92f787c13be13956c3ff12768ed`) and all `PROTECTED_OK 5` pins remain intact; free disk space after completion is `16.20 GiB`.

### Headline Strength Progression vs `P1B1 + candidate.nnue` (`Width=64`)

| Milestone | Opponent | Format | W / D / L | Score | Elo | 95% Elo CI | Contested | Ref Errors |
|---|---|---|---:|---:|---:|---:|---:|---:|
| `P3_256` v1 (`512->1`, `wdl=0.20`) | `P1B1 + candidate` | `50ms × 512` 1c | `207 / 19 / 286` | `42.29%` | `-54.04` | `[-77.96, -30.62]` | `39.26%` (`n=340`) | `0` |
| `P3_256_L1` `v1` (`512->16`, dist+`0.08`) | `P1B1 + candidate` | `50ms × 512` 1c | `276 / 21 / 215` | `55.96%` | `+41.59` | `[+17.66, +65.22]` | `57.01%` (`n=314`) | `0` |
| `P3_256_L1` `v1` | `P1B1 + candidate` | `200ms × 128` 1c | `69 / 9 / 50` | `57.42%` | `+51.96` | `[+10.86, +94.55]` | `62.18%` (`n=78`) | `0` |
| `P3_256_L1` `v1` | `P1B1 + candidate` | `50ms × 32` 4c (`smp17`) | `20 / 0 / 12` | `62.50%` | `+88.74` | `[-0.00, +190.85]` | `61.11%` (`n=18`) | `0` |
| `P3_256_L1` `v3-phase2` vs `v1` | `P3_256_L1 + v1` | `50ms × 512` 1c | `268 / 32 / 212` | `55.47%` | `+38.15` | `[+13.58, +62.41]` | `56.45%` (`n=310`) | `0` |
| `P3_256_L1` `v4` vs `v3-phase2` | `P3_256_L1 + v3-p2` | `50ms × 512` 1c | `245 / 29 / 238` | `50.68%` | `+4.75` | `[-20.38, +29.93]` | `49.51%` (`n=308`) | `0` |
| **`P3_256_L1` `v4` (Champion)** | `P1B1 + candidate` | **`200ms × 128` 1c** | **`78 / 5 / 45`** | **`62.89%`** | **`+91.64`** | **`[+43.66, +143.33]`** | **`69.51%` (`n=82`)** | **`0`** |
| **`P3_256_L1` `v4` (Champion)** | `P1B1 + candidate` | **`50ms × 64` 4c (`smp17`)** | **`38 / 2 / 24`** | **`60.94%`** | **`+77.25`** | **`[+10.86, +149.78]`** | **`76.56%` (`n=32`)** | **`0`** |

---

## 2. Pillar 2 & Iterative Self-Play RL Corpora

All corpora were harvested with `p2_sample.cpp`, 1023-ply referee-audited (`referee_errors = 0`), deduplicated via `build/gen10-prepare` against all prior datasets and match opening books, and split strictly 95/5 by opening group (`group % 20 == 0` -> validation, verified `0` game or group leakage).

| Cycle / Teacher | Seed Base | Shards × Duration | Sampled Games | Kept Rows | Train Rows | Val Rows | Mean Label Depth | Ref Errors |
|---|---|---|---:|---:|---:|---:|---:|---:|
| **Pillar 2** (`P1B1 + candidate`, `label=24k/36k`) | `4202M–4204M` | `2 × 1800s` | `40,286` | `873,644` | `828,038` | `45,606` | `5.2628` | `0` |
| **Cycle 1** (`P3_256_L1 + v1`, `label=28k/44k`) | `4100M–4110M` | `6 × 1800s` | `47,010` | `1,025,128` | `974,626` | `50,502` | `5.39–5.41` | `0` |
| **Cycle 2** (`P3_256_L1 + v1`, `label=28k/44k`)* | `4120M–4128M` | `5 × 1800s` | `43,123` | `179,128` | `170,592` | `8,536` | `5.39–5.41` | `0` |
| **Cycle 3** (`P3_256_L1 + v3-phase2`, `label=32k/48k`) | `4140M–4144M` | `3 × 1800s` | `45,801` | `998,549` | `949,696` | `48,853` | `5.55–5.57` | `0` |
| **Total Modern Self-Play Corpus (`P2 + C1 + C2 + C3`)** | — | `16` shards | `176,220` | **`3,076,449`** | **`2,922,952`** | **`153,497`** | `5.26–5.57` | **`0`** |

\* *Note on Cycle 2*: `gen10-prepare` caught that seed range `4120M–4126M` overlapped legacy `gen21/sample-00..03` opening groups, cleanly skipping duplicates (keeping `301–376` novel rows in shards 0–3 and `177,895` from shard 4 at `4128M`). Using virgin `4140M–4144M` in Cycle 3 yielded `998,549` disjoint rows across 3 shards.

Pillar 2 stage distribution (`stage_counts_4bin`): `[404600, 379421, 63914, 25709]`, `mean_wdl = 0.47304`, `train_games = 38142`, `val_games = 2068`.

---

## 3. Architecture & Training Findings

### 3.1 Why Direct `P3_256` v1 Failed (`-54.04 Elo`) vs `P3_256_L1` (`+41.59 -> +91.64 Elo`)
- **`P3_256` v1** (`512 -> 1`, `int16_t` `rows`, `782,836 B`, `wdl_weight = 0.20`, `7.55M` rows): despite healthy activations (`28.02%` active, `59.13%` dead, `12.84%` sat, `47` clamped) and `ABBA ratio = 0.7832` (`13.32M` vs `17.01M` NPS), it over-fit noisy game WDL at the expense of tactical search accuracy (`p2-val search_bce = 0.49196`, `test64 = 0.49752`, `end16 = 0.50211` vs `candidate.nnue` `0.48852 / 0.49366 / 0.49855`) and lacked cross-perspective nonlinear interactions, losing `50ms × 512` at `207W/19D/286L` (`42.29%`, `-54.04 Elo`).
- **`P3_256_L1`** switched to `int8_t` `rows` (`[-127, 127]` @ `128`), quantized `[0, 126]` squared ReLU (`(a*a)>>7`) concatenated across STM+NSTM (`512`), `L1(512 -> 16)` via ARM NEON `vdotq_s32`, and an `8`-phase `head[8][16]` (`401,716 B`). Trained with Epoch-1 distillation (`0.60 * y_teacher + 0.40 * y_search`), fixed `temp_wdl = 1.0`, and `wdl_weight = 0.08` across `17.54M` rows (`v1`), it beat `candidate.nnue` on `p2-val` (`0.48825 / 0.44370`), `test64` (`0.49345 / 0.48871`), and `end16` search (`0.49624`), reversing the match outcome by **+95.6 Elo** (`-54.04 -> +41.59 Elo`).

### 3.2 Two Morning Discoveries That Unlocked Another `+40–50 Elo`
1. **Stale Holdout Bias (`+38.15 Elo` unlocked immediately)**: Both overnight runs (`v2` and `v3`) rejected their Phase-2 fine-tuned checkpoints (`v2-phase2`, `v3-phase2`) solely because the old selection formula weighted stale Gen-16 `test64` at `50%` (`0.49365` vs `0.49139`), even though `v3-phase2` decisively beat `v3-phase1` on all three modern validation sets (`c2-val 0.47978/0.45910`, `c1-val 0.48382/0.44063`, `p2-val 0.48802/0.44316`). Directly matching `p3-256-l16-v3-phase2.nnue` vs `v1` proved a **`+38.15 Elo` (`55.47%`, `LLR = +3.553`)** jump.
2. **Modern-Data Upweighting (`v4`)**: Training `p3-256-l16-v4.nnue` with `3×` modern upweighting in Phase 1 (`25,485,414` total rows: `Gen 21–25` + `3 × [P2 + C1 + C2 + C3]`, followed by `2` Phase-2 epochs on all `2,922,952` modern rows with `lr = 8e-5 -> 1e-5`, anchor `3e-3`) plus modern validation selection produced the best `c1-val wdl_bce` (`0.43971`) and `p2-val wdl_bce` (`0.44165`), beating `v3-phase2` `245W/29D/238L` (`50.68%`, `+4.75 Elo`) and reaching **`62.89%` (`+91.64 Elo`) at `200ms × 128` 1c** and **`60.94%` (`+77.25 Elo`) at `50ms × 64` 4c** against `P1B1 + candidate.nnue`.

### 3.3 Evaluation Loss Summary (`P3_256` v1 -> `P3_256_L1 v1` -> `v3` -> `v4`)

| Model | `p2-val` (`s / wdl`) | `test64` (`s / wdl`) | `test-end16` (`s / wdl`) | `c1-val` (`s / wdl`) | `c3-val` (`s / wdl`) | Health (`act / sat / dead`) |
|---|---|---|---|---|---|---|
| `candidate.nnue` (`W=64`) | `0.48852 / 0.44865` | `0.49366 / 0.48924` | `0.49855 / 0.51778` | — | — | — |
| `P3_256` v1 (`512->1`) | `0.49196 / 0.44469` | `0.49752 / 0.48775` | `0.50211 / 0.51063` | — | — | `28.0% / 12.8% / 59.1%` |
| `P3_256_L1` `v1` | `0.48825 / 0.44370` | `0.49345 / 0.48871` | `0.49624 / 0.51949` | — | — | `19.4% / 19.3% / 61.3%` |
| `P3_256_L1` `v3-phase1` | `0.48815 / 0.44662` | `0.49139 / 0.48865` | `0.49507 / 0.52136` | `0.48452 / 0.44452` | — | — |
| `P3_256_L1` `v3-phase2` | `0.48802 / 0.44316` | `0.49365 / 0.48972` | `0.49557 / 0.52317` | `0.48382 / 0.44063` | — | — |
| **`P3_256_L1` `v4` (Champ)** | **`0.48858 / 0.44165`** | `0.49518 / 0.48719` | `0.49647 / 0.52485` | **`0.48411 / 0.43971`** | **`0.48774 / 0.45579`** | `18.7% / 18.0% / 63.2%` |

*(Note: `P3_256_L32` (`L1(512->32)`, `410,228 B`) compiled cleanly under [overnight/P3_256_L32](file:///Users/yourname/Documents/ChatGPT/军棋/work/junqi-open/gen7/results/pillar3_l1/overnight/P3_256_L32) and measured `0.6053x` (`13.03M` vs `21.53M` NPS) on an idle 4-core ABBA run, but was skipped cleanly in automated Stage A after a transient `0.2910x` ABBA reading immediately after Stage 1 finished.)*

---

## 4. Parity, Runtime Speed & Safety Verification

- **Architecture & Lazy-Accumulator Identity**:
  - `arch-smoke`: `80k parity` (`max_abs_error = 0`, `check_1024_max_error = 0`); `ACC_PARITY_OK` (`25,000` positions, `14` games, `25,000` chains); `depth=6` `16` openings + `3` flag cases identical to `P3_256_L1_EAGER`; fixed `depth=8` (`2,884,964` nodes): eager `0.7268s` (`3,969,515` NPS) vs lazy `0.6423s` (`4,491,397` NPS) = **`1.1315x` lazy speedup**.
- **Gate 0 (`v1`, `P3_256_L1/engine.dylib`)**:
  - `MOVEGEN_TEST_OK positions=25000 games=78 legal_moves_checked=731685 zero_tactical_nodes=3301 edge_checks=389`
  - `80k parity`: `max_abs_error = 0`; `ACC_PARITY_OK`; `depth=6` `16+3` identical; `VOTER_TEST_ALL_OK` (7/7); `10/10` kernel smoke (`s17` + `smp17`); `web-preview` 0 errors.
- **Gate 1 (`v1`) & `v4` Trained Safety**:
  - Gate 1 (`v1` vs `P1B1`): `positions-v2` at `500ms`: `P3_256_L1 = 13,840,322` NPS (`d=9.375`, `37.81%` TT hit, `1.82%` collision) vs `P1B1 = 21,709,692` NPS (`d=9.625`); `ABBA 500ms 4c`: `P3_256_L1 = 13,400,755` (`d=9.688`) vs `P1B1 = 20,175,550` (`d=9.812`), **`ratio = 0.6642`** (`depth_diff = -0.125`); `cases 200ms`: `certified_losses = []`.
  - **`v4` Final Verification**: `80k parity` `max_abs_error = 0`; `VOTER_TEST_ALL_OK`; `cases 200ms` `certified = []`; `ABBA 500ms 4c`: `P3_256_L1 + v4 = 15,247,015` NPS (`d=9.625`) vs `P1B1 = 23,510,727` NPS (`d=9.875`), **`ratio = 0.6485`**; `web-preview` (`analyze 500`, `analyze 1500`, `go 500` -> `depth=11`, `8,653,056` nodes, `17,305,334` NPS, `0` errors).

---

## 5. Recommended Next Steps

1. **Web Staging / Promotion (when approved)**: Promote `P3_256_L1/engine.dylib` + `p3-256-l1-champion.nnue` to the web build once you decide to switch off `P1B1` / `candidate.nnue`.
2. **Pillar 1C Search Tuning on `P3_256_L1`**: Because `v4` loses only ~`0.12–0.25` ply on 4-core ABBA despite a `~0.65x` NPS ratio and is `+91.6 Elo` stronger at `200ms`, re-tuning LMR/pruning/futility margins specifically for the stronger `L1(16)` evaluator is the highest-leverage next step.
3. **Architecture Scaling**: Re-test `P3_256_L32` (`L1(512 -> 32)`) or `Width=384` under clean idle conditions using the `v4` modern-weighted recipe, and run Cycle 4+ self-play using `v4` while retiring the oldest `Gen 21–22` rows once modern rows exceed `4M`.
