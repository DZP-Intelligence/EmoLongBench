# EmoLongBench 一键评测

## 在受控 Linux 主机运行

仅管理员执行。需要 Docker 和原有 SenseAgent V12 研究环境。SENSE_ROOT 指向包含 demo_v2 和 role_card 的目录，PY_ENV 指向包含 PyTorch、Transformers、OpenAI、websockets 15 和项目依赖的兼容 Linux Python 环境。HF_CACHE 默认使用本机 Hugging Face hub 缓存，需提前准备 paraphrase-multilingual-MiniLM-L12-v2。角色卡和研究环境由服务端只读挂载，用户端不需要这些目录。

首次验证用本地固定模型响应。构建阶段可能需要联网安装包，执行阶段仅允许两个容器通过隔离的回环网络通信。默认 2 张卡、3 轮。结果标记为 fixture，不能用于报告模型分数。

    ./operator/local.sh --smoke
    PROFILES=50 MAX_TURNS=3 ./operator/local.sh --smoke

使用真实 API 前，首次配置两个文件。请勿覆盖已有配置或提交密钥。

    cp -n .env.example .env
    cp -n operator.env.example operator.env
    chmod 600 .env operator.env

- .env 填写 TARGET_BASE_URL、TARGET_MODEL、TARGET_API_KEY。服务端地址和访问令牌由本地启动器自动生成。首次建议 PROFILES=1、MAX_TURNS=3。
- operator.env 填写 SIMULATOR 和 JUDGE 的 BASE_URL、MODEL、API_KEY。使用受信任的接口，支持 Chat Completions、结构化 JSON 和足够的上下文长度。模拟端会接收私有上下文，裁判端会收到简短画像和对话。
- 正式测试设 PROFILES=50、MAX_TURNS=120。每次每卡一场，支持提前终止。最多产生 6000 次待测模型回复，另有模拟器和裁判调用，按各供应商计费。

    ./operator/local.sh --live

真实模式在 Linux 上通过 host 网络访问模型服务，评测进程只监听 127.0.0.1 的随机端口，结束即清理。仅在受控主机运行，禁止向其他人提供该主机的 Docker 管理权限。默认最多并发一个任务。需要另行对外服务时需独立配置 TLS 网关、访问授权、调用配额和滥用防护。当前没有公网入口。

## 读取结果

真实结果在 outputs/live/时间戳/scores.json，测试结果在 outputs/smoke。运行中 progress.json 是部分结果。失败需重新运行。Retention、RRV、BAO 为百分比，Slope/T 为每轮状态变化斜率。无破裂时 RRV 为 null，rrv_profiles 显示有效角色数。TES、VPC、Boundary 的范围依次为 1–7、1–9、1–5。

## 参与者客户端

已有受控评测服务时，参与者只需填 .env 中的 EVALUATOR_URL、EVALUATOR_TOKEN 和三个 TARGET 字段，再执行 docker compose run --rm --build emolongbench。结果保存在 outputs 下。目标模型密钥只发往目标模型接口。对话中自然披露的信息会被目标模型看到。单独下载客户端不能离线获得 50 张私有卡。
