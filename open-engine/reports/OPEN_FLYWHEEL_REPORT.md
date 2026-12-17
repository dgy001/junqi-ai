# 明棋走棋与神经布阵升级实测

1. 走棋已锁定为晚着缩减、保护空步与静搜跳过必败碰子，实战用四核共享搜索，新权重的 256 盘成绩待测。
2. 第零手估分的可靠性和节省时间的倍数等待新权重实测。
3. 旧版扩池已停止，新一轮布阵录取数尚无实测结果。
4. 旧冠军的司令摆在 C6，它在新引擎下的表现要等完整重赛。
5. 旧红队测得的单阵和混合池最低得分率分别为 25% 和 39.34%，新红队成绩待测。
6. 双击「开始下明棋.command」可打开本机棋盘，当前新阵型仍待验货。

## 走棋实战

每项完整比赛使用 128 个配对开局，第二局左右镜像并互换引擎执色。胜得一分，平得半分。表中区间按开局对重采样 5,000 次。

|实验|每步|胜 / 平 / 负|得分率|配对 95% 区间|平均完成深度（候选 / 对照）|证据|
|---|---:|---:|---:|---:|---:|---|
|原地撤子，放弃|20 ms|114 / 7 / 135|45.90%|41.21% 至 50.59%|5.91 / 6.01|[计分](upgrade/results/undo.json) · [重放](upgrade/results/undo.audit)|
|旧静搜收窄，放弃|20 ms|124 / 8 / 124|50.00%|46.09% 至 53.91%|6.03 / 5.88|[计分](upgrade/results/tactics.json) · [重放](upgrade/results/tactics.audit)|
|晚着缩减|20 ms|137 / 10 / 109|55.47%|50.39% 至 60.74%|6.21 / 5.78|[计分](upgrade/results/lmr.json) · [重放](upgrade/results/lmr.audit)|
|在晚着缩减上加入保护空步|20 ms|132 / 8 / 116|53.12%|48.44% 至 57.62%|6.85 / 6.59|[计分](upgrade/results/lmr-null.json) · [重放](upgrade/results/lmr-null.audit)|
|已验收组合对原版|20 ms|149 / 4 / 103|58.98%|54.49% 至 63.48%|6.42 / 5.59|[计分](upgrade/results/search-holdout.json) · [重放](upgrade/results/search-holdout.audit)|
|跳过必败碰子，保留全部救旗应手|20 ms|137 / 3 / 116|54.10%|49.22% 至 58.98%|6.14 / 6.09|[计分](upgrade/results/fly-contacts.json) · [重放](upgrade/results/fly-contacts.audit)|
|锁定前的排序试验|20 ms|132 / 8 / 116|53.12%|47.85% 至 58.40%|6.75 / 6.70|[计分](upgrade/results/fly-ordering.json) · [重放](upgrade/results/fly-ordering.audit)|
|锁定前的愿望窗试验|20 ms|130 / 7 / 119|52.15%|48.24% 至 56.25%|6.34 / 6.42|[计分](upgrade/results/fly-aspiration.json) · [重放](upgrade/results/fly-aspiration.audit)|

Stage 1.1 按用户更新的口径锁定，58.98% 属于此前的组合。静搜过滤在该组合上独立测试，候选得分率 54.10%，其配对区间跨过 50%。最终内核保留 Copy-Make；愿望窗和分层排序均未启用，置换表替换试验中止，其残局样本不参与计分。

四核实战共享原子置换表，各线程独立搜索，在同一截止时间返回。正式 50 毫秒比赛是完整配置之间的一次对照，估值和多核各自贡献无法据此拆分。批量布阵比赛采用四局并行，每局使用单线程、固定节点。

四核快速重放待执行。

## 深搜与估值

教师每步 50 毫秒，安静局面保留搜索分和真实终局。随机开局沿用已产出的样本，补充数据覆盖原有 52 阵及宏变阵。按整盘划分训练集与验证集，本机 PyTorch MPS 导出定点网络。

结构特征包括工兵与敌雷、炸弹与敌方最高军衔、行营和铁路、实际有合法着的棋子数，以及通向敌旗的步数。通路固定其他棋子，沿空格走至夺旗，考虑铁路转弯、其他棋子的阻挡与大本营锁子；一至五步分别编码，更远及不通归入末档。

## 复现与本机入口

以下命令在明棋项目目录内运行。已有比赛和样本可续用。正式比赛一共一组，四核校验另打四盘短时完整棋。

```sh
df -h .
python3 -Bu upgrade/fly_search.py
python3 -Bu upgrade/deep.py
python3 -B upgrade/fly_report.py
./开始下明棋.command
```

Gen 3 权重 SHA-256 为 `776e8d0718457b18d2e6b15190498a45f3a89c4ef223098e4bcf9cb36da5d7fb`。生成本页时项目占 72.7 MiB，磁盘可用 9.8 GiB。本次本机计算使用 0 Colab CU。

[搜索内核](upgrade/search.hpp) · [四核搜索](upgrade/player.hpp) · [估值训练](nnue/train.py) · [结构特征](nnue/context.hpp) · [代理与神经生成器](flywheel/neural.py) · [完整对局](flywheel/matches.cpp) · [网页启动](开始下明棋.command)
