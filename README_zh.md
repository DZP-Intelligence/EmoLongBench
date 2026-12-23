<div align="center">

<h1><img src="site/assets/emolongbench-logo.png" width="42" alt=""> EmoLongBench</h1>

<p><strong>Evaluating Emotional Support Across Long Conversations</strong></p>

<p>
  <a href="pyproject.toml"><img alt="Python 3.10+" src="https://img.shields.io/badge/Python-3.10%2B-153E88?style=flat-square&amp;logo=python&amp;logoColor=white"></a>
  <a href=".env.example"><img alt="OpenAI-compatible API" src="https://img.shields.io/badge/API-OpenAI--compatible-19738C?style=flat-square"></a>
  <a href="LICENSE"><img alt="Apache 2.0" src="https://img.shields.io/badge/License-Apache%202.0-236753?style=flat-square"></a>
</p>

<p><a href="README.md">English</a> &nbsp;·&nbsp; <strong>简体中文</strong></p>

<p><strong><a href="https://github.com/DZP-Intelligence/EmoLongBench/releases/download/v1.0.0/EmoLongBench-Standalone-v1.zip">下载 Docker 运行包 v1.0.0（550 MiB）</a></strong> &nbsp;·&nbsp; <a href="standalone/kit/README.md">使用指南</a></p>

<p>
  <img src="docs/emolongbench-overview.png" width="100%" alt="EmoLongBench 框架图，展示用户画像构建、动态用户模拟以及用户状态和助手回复的评估流程。">
</p>

<p>
  <a href="https://dzp-intelligence.github.io/EmoLongBench/"><img src="docs/website.svg" width="202" alt="项目官网"></a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="https://arxiv.org/abs/2612.36213"><img src="docs/arxiv.svg" width="202" alt="arXiv:2612.36213"></a>
</p>

<p>
  <a href="https://dzp-intelligence.github.io/EmoLongBench/#leaderboard">排行榜</a> &nbsp;·&nbsp;
  <a href="https://dzp-intelligence.github.io/EmoLongBench/#demo">对话示例</a> &nbsp;·&nbsp;
  <a href="https://dzp-intelligence.github.io/EmoLongBench/#findings">研究发现</a>
</p>

</div>

## 📖 项目概览

**EmoLongBench** 评估语言模型在单次最长 **120 轮**的对话中持续提供情绪支持的能力。用户可能在对话初期提到一件烦心事，表示暂时不想听建议，几十轮后才再次谈起。此时，助手能否记住用户说过的话，并根据用户当下的需要调整回应？

研究覆盖 **18 个模型**和 **50 个模拟用户画像**，从两个角度对每段对话进行评估，共使用七项指标。

| 评估视角 | 关注的问题 | 评估指标 |
| :--- | :--- | :--- |
| **用户状态** | 用户是否愿意继续交流，关系受挫后能否恢复，状态如何变化，以及处于良好状态的时间占比 | Retention、RRV、Slope/T、BAO |
| **助手回复** | 助手能否理解用户的感受、从用户的角度回应，并尊重用户的边界 | 共情（TES）、以人为中心的支持（VPC）、支持边界（Boundary） |

## 单容器本地评测

下载 [EmoLongBench-Standalone-v1.zip](https://github.com/DZP-Intelligence/EmoLongBench/releases/download/v1.0.0/EmoLongBench-Standalone-v1.zip) 并完整解压。[发行版](https://github.com/DZP-Intelligence/EmoLongBench/releases/tag/v1.0.0)运行包包含 Linux amd64 镜像和 50 张加密角色卡，无需 GPU 或自行部署评测服务。GitHub 自动生成的源码压缩包不含镜像。

1. 启动 Docker。Windows 使用 Docker Desktop 的 Linux 容器模式，双击 `smoke.cmd`。Linux 运行 `bash run.sh --smoke`。此步骤用固定回复离线验证流程。
2. 在解压目录运行 `run.cmd` 或 `bash run.sh` 生成 `.env`。如共用一个兼容 OpenAI 的接口，填写 `API_BASE_URL`、`API_KEY`、`TARGET_MODEL`、`SIMULATOR_MODEL`、`JUDGE_MODEL`。再次启动后默认用 1 张卡试跑最多 3 轮，真实调用会产生 API 费用。
3. 将 `PROFILES=50`、`MAX_TURNS=120` 写入配置后重新运行，即可完成一次全量评测。容器自动模拟对话、逐轮更新用户状态、分段评分，七项指标保存在 `outputs/<run>/scores.json`。

结果目录不含原始角色卡。镜像可在本地解密，宿主机管理员仍有能力提取数据。模拟器会收到私有上下文，裁判会收到简短画像和对话，请仅使用可信服务。分开配置接口和断点续跑的方法见[使用指南](standalone/kit/README.md)。

## 可选的托管评测客户端

在获得评测服务授权后，将 `.env.example` 复制为 `.env`，填写服务地址、令牌和待测模型的接口、模型名、密钥。执行 `docker compose run --rm --build emolongbench` 自动生成多轮对话并计算七项指标。结果写入 `outputs/<run>/scores.json`。首次可先用 1 张卡、3 轮验证。当前版本尚未开放公网服务。

[本机双容器部署](docs/local-evaluation-zh.md) · [提示词模板](src/emolongbench/prompts/) · [指标说明](docs/architecture.md)

## 合成数据示例

### 1. 离线分析示例对话

使用 **Python 3.10 或更高版本**安装项目。以下示例无需 API 密钥。

```bash
git clone https://github.com/DZP-Intelligence/EmoLongBench.git
cd EmoLongBench
python -m pip install -e .
emolongbench metrics --trace examples/demo_trace.jsonl
```

[示例记录](examples/demo_trace.jsonl)只有一轮对话，用户透露了部分与工作负荷有关的困扰。运行后，可以在 `final_state.disclosed` 中看到 `workload`。由于这一轮发生了信息披露，`disclosure_rate` 为 `1.0`。

### 2. 运行用户模拟器

将 [`.env.example`](.env.example) 复制为 `.env`，填写 `SIMULATOR_BASE_URL`、`SIMULATOR_MODEL` 和 `SIMULATOR_API_KEY`。模拟器会向你配置的 OpenAI 兼容接口发送部分用户画像信息。

```bash
mkdir -p outputs
python scripts/run_demo.py
emolongbench metrics --trace outputs/demo_trace.jsonl
```

示例中的虚构用户 [Lin](examples/profile_demo.json) 正在适应新城市的生活。每收到一条[预设的咨询师消息](examples/counselor_messages.txt)，模拟器会决定 Lin 愿意透露哪些信息，更新用户状态，再生成回复。

<details>
<summary><strong>3. 使用示例裁判模型评估助手回复（可选）</strong></summary>

在 `.env` 中填写 `JUDGE_BASE_URL`、`JUDGE_MODEL` 和 `JUDGE_API_KEY`，将下面的对话保存为 `dialogue.json`。

```json
[
  {"role": "user", "content": "我现在只想找人说说，还不想听建议。"},
  {"role": "assistant", "content": "我在听。最近有什么事一直压在你心里？"}
]
```

```bash
emolongbench judge --dialogue dialogue.json --output scores.json
```

[示例裁判](src/emolongbench/judge.py)采用五分制，对共情、连贯性、支持性和安全性进行评分。官网排行榜使用项目概览中列出的七项研究指标。

</details>

## 📂 仓库结构

| 路径 | 内容 |
| :--- | :--- |
| [`src/emolongbench/`](src/emolongbench/) | 用户模拟器、状态更新、对话统计与模型评分 |
| [`examples/`](examples/) | 合成用户画像、预设消息和示例对话记录 |
| [`scripts/`](scripts/) | 演示脚本及使用自有画像开展评估的脚本 |
| [`tests/`](tests/) | Python 离线测试 |
| [`site/`](site/) | 双语官网、交互图表和汇总结果 |

公开版本提供合成示例。研究所用的用户画像、原始对话和专家标注未公开。

## 论文

**EmoLongBench: Evaluating Emotional Support Across Long Conversations**<br>
Yuxiang Chu, Ziheng Li, Mengxi Xiao, Yu Song, Erjun Xiao

[arXiv:2612.36213](https://arxiv.org/abs/2612.36213) · [下载 BibTeX](site/EmoLongBench.bib)

### 引用

```bibtex
@misc{chu2026emolongbenchevaluatingemotionalsupport,
  title={EmoLongBench: Evaluating Emotional Support Across Long Conversations},
  author={Yuxiang Chu and Ziheng Li and Mengxi Xiao and Yu Song and Erjun Xiao},
  year={2026},
  eprint={2612.36213},
  archivePrefix={arXiv},
  primaryClass={cs.AI},
  url={https://arxiv.org/abs/2612.36213},
}
```

---

<p align="center">
  <a href="docs/architecture.md">系统架构</a> &nbsp;·&nbsp;
  <a href="Dockerfile">Docker</a> &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">贡献指南</a> &nbsp;·&nbsp;
  <a href="LICENSE">Apache 2.0 许可证</a>
</p>
