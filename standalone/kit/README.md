# EmoLongBench Standalone v1

本地单容器版，Linux amd64，Windows 请使用 Docker Desktop 的 Linux 容器模式。无需 GPU 或官方服务器。请先完整解压，至少留出 4 GB 磁盘空间，建议给 Docker 分配 4 GB 内存。首次运行自动导入同目录的镜像。

## 1. 本机验证

Windows 双击 smoke.cmd。Linux 运行以下命令。

    bash run.sh --smoke

不需要密钥，测试容器禁止外部联网。默认两张卡、每张三轮。fixture 模式仅用固定响应验证工作流程，不代表模型效果。

## 2. 配置和评测

Windows 双击 run.cmd，首次会创建 .env 并用记事本打开。Linux 运行 bash run.sh 后编辑生成的 .env。每行一个 KEY=value，不要给值添加引号。不要把 .env 分享给别人。

如果三个模型共用 OpenAI 兼容网关，填写以下五项即可。模型名和接口要使用服务商实际支持的值。

    API_BASE_URL=https://your-provider.example/v1
    API_KEY=your-key
    TARGET_MODEL=待测模型名称
    SIMULATOR_MODEL=用户模拟器模型名称
    JUDGE_MODEL=裁判模型名称

如需不同服务，分别设置 TARGET、SIMULATOR、JUDGE 对应的 BASE_URL 和 API_KEY，单独设置的值优先。BASE_URL 不需要包含 /chat/completions。模拟端和裁判须支持 JSON 输出、足够长的上下文和生成长度。若模拟端不支持 reasoning_effort，可加 DISABLE_REASONING_EFFORT=1。使用可信的本地 HTTP 服务时可设置 ALLOW_HTTP=1 并使用容器能访问的地址。

保存后再次运行 run.cmd 或 bash run.sh。模板默认 PROFILES=1、MAX_TURNS=3，先验证真实接口和费用。完整运行修改为以下两行并重新启动。

    PROFILES=50
    MAX_TURNS=120

每张卡一场，支持提前结束。一次全量最多产生 6000 个待测回复，另有模拟、状态更新、分段裁判与重试费用，均由用户自己的 API 承担。完整跑一次与论文三次重复评测的设置有区别。请记录所用的模型、版本和轮数。

## 3. 查看结果和续跑

结果在 outputs/运行编号/scores.json，mode 为 live 或 fixture。Retention、RRV、BAO 为百分比，Slope/T 为状态健康度每轮变化斜率。RRV 忽略没有发生破裂的场次，全无破裂时为 null。rrv_profiles 为有效场次数。TES 为 1–7，VPC 为 1–9，Boundary 为 1–5。短测按所设轮数计算 Retention 和 BAO，不能与 120 轮结果直接比较。

异常中断时保留 progress.json。保持模型名、接口地址、卡数、轮数及镜像版本不变，在解压目录运行下列相应命令。用启动日志中的实际编号替换 RUN_ID。已完成的场次不会重算，未完成的一场从头开始。

    .\run.cmd --resume RUN_ID
    bash run.sh --resume RUN_ID

## 4. 数据范围

镜像包含 50 张卡及配套材料的加密包。运行时按场在内存中读取，临时会话记录使用容器共享内存，输出目录仅保留汇总进度和分数。用户控制宿主机及模型接口，封装只用于减少直接复制，不能阻止有意提取或保存请求。模拟器会收到私有上下文，裁判会收到简短画像和对话，待测模型可以看到对话披露的信息。请只使用可信服务商，遵守数据使用约定。

## English quick start

Extract the entire folder and start Docker. On Windows use smoke.cmd, then run.cmd. On Linux use bash run.sh --smoke, then bash run.sh. Edit the generated .env and run again. A shared API_BASE_URL and API_KEY plus TARGET_MODEL, SIMULATOR_MODEL and JUDGE_MODEL are sufficient for one compatible provider. Test with the default one profile and three turns before setting PROFILES=50 and MAX_TURNS=120. Live runs incur API fees. Only use trusted providers since private context is sent to the simulator and a brief profile to the judge. The embedded profile bundle deters casual copying, not deliberate inspection by a host administrator. See outputs/RUN_ID/scores.json. Resume with --resume RUN_ID.
