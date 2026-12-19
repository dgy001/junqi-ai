# 军棋 · Open Junqi

Two complementary projects share this repository. The endgame solver searches for a proof from a small position. The open-information engine compares search and evaluation strategies under a time budget.

## Start with a proof

Use Node.js 24. Run the following commands from the repository root.

```sh
cd retrograde-solver
node tests.cjs
```

The tests exercise small positions and verify a proof. Look for `"valid": true` in the final report. The command also regenerates JSON examples, so use a fresh checkout when comparing saved results.

## Native search on macOS or Linux

A C++20 compiler and zlib development headers are required for persistent search. From `retrograde-solver/`, run

```sh
sh build-native.sh
node server.cjs --resume
```

The build derives the board from the JavaScript rules, compiles the solver, and checks a small endgame against the JavaScript proof verifier. The page at [127.0.0.1:8769](http://127.0.0.1:8769/) also works in browser-only mode without the native binary. Generated proofs, executables and search checkpoints stay local.

## 交互体验

- **浏览器离线模式**。下载仓库后，打开 [军棋逆向求解.html](retrograde-solver/军棋逆向求解.html)。计算由浏览器 Worker 完成，关闭页面会结束计算。
- **持续搜索**。先完成上面的编译，再在 `retrograde-solver` 中运行 `node server.cjs --resume`，打开 [本机求解器](http://127.0.0.1:8769/军棋逆向求解.html)。关闭网页不会停止后台计算，结束后请关闭服务。参阅[检查点说明](retrograde-solver/README.md)。
- **明棋研究**。从 [Makefile](open-engine/Makefile) 和[历次实验报告](open-engine/reports/)阅读 C++ 与 Python 引擎。报告中的训练权重、样本和外部规则参照物不一定随源码提供。

The automated check covers the bundled solver examples. It makes no claim about the full game's outcome, rating or reproducibility of every historical training run.
