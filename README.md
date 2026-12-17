# ♟️ Junqi AI (`open-engine` & `retrograde-solver`)

> **Pushing open-information Junqi past perceived limits: a 20+ generation C++/Python game engine, NNUE evaluation experiments, SPRT testing harness, and a native retrograde endgame solver.**
>
> *军棋 AI 硬核 R&D 实验室：跨越 20+ 代演进的 C++/Python 明棋引擎、NNUE 探索、SPRT 严苛验证管线，以及支持断点续算的军棋逆向残局求解器。*

Every tactical game hides an endgame cliff—and open-information **Junqi (军棋)** has deceptive sacrifice tactics, minefield bottlenecks, and flag-race geometry that punish naive search.

This repository brings together two complementary engines:
1. **`open-engine/`** — A disciplined, empirical C++/Python search & evaluation R&D stack spanning 20+ generations (`src/`, `fast/`, `nnue/`, `flywheel/`, `web/`), documented with **40+ engineering & SPRT forensics reports** in [`open-engine/reports/`](./open-engine/reports).
2. **`retrograde-solver/`** — A Node.js + browser Web Worker **exact retrograde endgame solver** (`engine.js`, `hullqin-open.js`, `server.cjs`) with compressed checkpoint resume and an interactive HTML proof viewer (`军棋逆向求解.html`, `endgame-proof.html`).

---

### ⚙️ Architecture

```mermaid
flowchart TB
    subgraph OpenEngine["open-engine/ (20+ Gen Heuristic & Search R&D)"]
        S["C++ / Python Core (src/, fast/)"] --> N["NNUE & Eval Probes (nnue/)"]
        N --> F["Self-Play Flywheel & SPRT"]
        F --> R["40+ Forensics Reports (reports/)"]
    end
    subgraph Retrograde["retrograde-solver/ (Exact Endgame Tablebase)"]
        E["Exact State Graph (engine.js, hullqin-open.js)"] --> SV["Background Node Worker (server.cjs --resume)"]
        SV --> UI["Interactive Proof & Board UI (*.html)"]
    end
```

---

### 🚀 Quick Start

#### Run the Retrograde Endgame Solver
```bash
cd retrograde-solver
node server.cjs --resume
# Open http://127.0.0.1:8769/军棋逆向求解.html
```
Or double-click `retrograde-solver/军棋逆向求解.html` directly in your browser for offline Web Worker mode.

#### Explore the Open-Information Engine & Reports
* Check [`open-engine/Makefile`](./open-engine/Makefile) and [`open-engine/AGENTS.md`](./open-engine/AGENTS.md) for C++ build targets.
* Read the engineering post-mortems and SPRT scaling logs under [`open-engine/reports/`](./open-engine/reports).

*(Note: Multi-gigabyte precomputed `.bin` endgame tables, `.rows` training dumps, `.npz` datasets, and `.sqlite3` match logs are excluded to keep the repository lightweight.)*
