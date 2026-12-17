# Gen 21 Push & Diagnostic Pipeline Report

- Status: **stopped** (`Phase 3.3 已按用户要求停止，后续转 Golden V2`)
- Started: `2026-12-04 08:53:01 CST` | Updated: `2026-12-04 11:26:54 CST`
- Active Champion SHA-256: `b260a0095bb4c37e...` | Free Disk: `7.78 GiB`

## Phase 1: Gen 18 vs Gen 15 (200ms) & Gen 20 Pool WDL 5% vs 15%
- **Gen 18 vs Gen 15**: 200ms × 128: W/D/L `76/6/46` | **61.72%** (`+83.0 Elo`) | 95% CI `[54.69%, 68.36%]` | ref_err=0
- **Gen 20 WDL-5% Training**: `best_epoch=10`, `val_path=split-val.rows`

| Model | Ep | `scale[1..3]` | `test64 cp_std` | `split-val` Search / WDL | `test64` Search / WDL |
| --- | ---: | --- | ---: | --- | --- |
| Gen 18 (Teacher) | — | `1.127/1.040/1.022` | `811.6` | `0.493305 / 0.488351` | `0.489390 / 0.495449` |
| Gen 20 (15% WDL) | 1 | `1.165/1.065/1.040` | `829.9` | `0.493597 / 0.486148` | `0.490698 / 0.492658` |
| Gen 20 (5% WDL) | 10 | `1.160/1.053/1.030` | `836.0` | `0.493354 / 0.487039` | `0.489858 / 0.494355` |

- **Gen 20 WDL-5% vs Gen 20 WDL-15% (200ms)**: 200ms × 128: W/D/L `59/6/63` | **48.44%** (`-10.9 Elo`) | 95% CI `[40.23%, 56.64%]` | ref_err=0
- **Gen 20 WDL-5% vs Gen 20 WDL-15% (50ms)**: 50ms × 512: W/D/L `232/16/264` | **46.88%** (`-21.7 Elo`) | 95% CI `[43.46%, 50.29%]` | ref_err=0
- **Gen 20 WDL-5% vs Gen 18 (200ms)**: 200ms × 128: W/D/L `61/9/58` | **51.17%** (`+8.1 Elo`) | 95% CI `[45.31%, 57.03%]` | ref_err=0
- **Gen 20 WDL-5% vs Gen 18 (50ms)**: 50ms × 512: W/D/L `243/32/237` | **50.59%** (`+4.1 Elo`) | 95% CI `[47.07%, 54.10%]` | ref_err=0
- **Selected WDL Weight for Gen 21**: **`0.15`** | Promoted WDL-5%: `False`

## Phase 2: Opening `2ba4255d18` 200ms Final Audit & Champ Decision
- **2ba4255d18 vs old champ (`9d7fe75d75`) @ 200ms**: W/D/L `13/8/11` (32 games) | **53.12%** | draw `25.00%`
- **2ba4255d18 vs `red_0/1/2` @ 200ms**: red_0: `5/2/1` (**75.00%**), red_1: `7/1/0` (**93.75%**), red_2: `8/0/0` (**100.00%**)
- **2ba4255d18 vs `red_0/1/2` @ 50ms**: red_0: `4/3/1` (**68.75%**), red_1: `7/0/1` (**87.50%**), red_2: `7/0/1` (**87.50%**)
- **2ba4255d18 vs 64 random setups @ 50ms**: W/D/L `112/5/11` (128 games) | **89.45%** (vs `9d7fe75d75` baseline `88.28%`)
- **Web `champ` replaced**: `False` (Gate missed: h2h=0.5312, min_red=0.75, rnd=0.8945)

## Phase 3: Sealed `test-end16` Benchmark & Stratified Gen 21 (`<=16` = 10%)
- **`test-end16.rows`**: total `4789` rows (`<=11`: `1589`, `12-16`: `3200`)

| Model | `<=11` Search / WDL | `12-16` Search / WDL | All `end16` `cp_std` |
| --- | --- | --- | ---: |
| Gen 12-Full | `0.649986 / 0.698402` | `0.426237 / 0.498484` | `671.7` |
| Gen 15 | `0.646695 / 0.695023` | `0.420535 / 0.496509` | `736.7` |
| Gen 18 (candidate) | `0.644837 / 0.665779` | `0.418379 / 0.485098` | `778.0` |
| Gen 20 (15% WDL) | `0.645433 / 0.655878` | `0.419044 / 0.482477` | `794.2` |
| Gen 20 (5% WDL) | `0.644959 / 0.671272` | `0.418428 / 0.485370` | `804.7` |

