"use strict";

// The page is authored in English. Exact text and attribute strings are kept
// here so the static site can switch languages without a build step.
const enToZh = new Map(Object.entries({
  "EmoLongBench · Emotional support across long conversations": "EmoLongBench · 长程对话中的情绪支持",
  "Skip to content": "跳转到正文",
  "Overview": "概览",
  "Leaderboard": "排行榜",
  "Dialogue demo": "对话示例",
  "Findings": "研究发现",
  "GitHub": "GitHub",
  "Language": "语言",
  "Paper": "论文",
  "Paper, coming soon": "论文即将发布",
  "Paper link will be added after arXiv release": "arXiv 论文发布后将在此添加链接",
  "Evaluating Emotional Support Across Long Conversations": "评估长程对话中的情绪支持",
  "Each language model supports a simulated user for up to": "每个语言模型与模拟用户进行最长",
  " turns": "轮对话",
  "turns": "轮对话",
  "120 turns": "120 轮对话",
  ". We track the quality of its replies alongside changes in the user’s emotional state.": "。我们同时追踪回复质量与用户情绪状态的变化。",
  "Person-centered support over 120 turns": "120 轮对话中的以人为中心的支持",
  "Across 544 full-length conversations,": "在 544 段完整对话中，",
  "8 of 9 models": "9 个模型中的 8 个",
  "scored lower on VPC in the last 10 turns than in the first 10.": "在最后 10 轮的 VPC 得分低于最初 10 轮。",
  "Max turns per session": "每场对话的最大轮数",
  "Simulated user profiles": "模拟用户角色卡",
  "Models evaluated": "参评模型",
  "Evaluation metrics": "评估指标",
  "Metric guide": "指标说明",
  "Download CSV": "下载 CSV",
  "All models": "全部模型",
  "General-purpose": "通用模型",
  "Specialized": "专用模型",
  "95% confidence intervals": "95% 置信区间",
  "Rank by": "排序指标",
  "Supporter results. Choose a metric header to sort. Select a model for its confidence intervals.": "支持者模型评估结果。选择指标标题可排序，选择模型可查看置信区间。",
  "Rank": "排名",
  "Model": "模型",
  "User state": "用户状态",
  "Offline rating": "离线评分",
  "Each model ran three sessions per profile. Select a model to see all seven scores and their confidence intervals.": "每个模型针对每张角色卡进行了三场对话。选择模型可查看七项指标及其置信区间。",
  "Lin recently moved to a new city. See how a detail shared early on shapes the supporter’s final reply.": "Lin 最近搬到了新城市。看看早期分享的一条信息如何影响支持者最后的回复。",
  "Lin": "Lin",
  "Simulated user": "模拟用户",
  "Supporter": "支持者",
  "Turn analysis": "本轮分析",
  "Disclosure history": "已披露信息",
  "This scripted example uses the fictional profile from the repository. The supporter sees only what Lin shares in the conversation.": "此脚本示例使用仓库中的虚构角色卡。支持者只能看到 Lin 在对话中主动分享的内容。",
  "Key findings": "主要发现",
  "Long-horizon analyses": "长程对话分析",
  "The benchmark exposes changes that single-turn evaluations cannot see. Across user disclosure, context use, support quality, and feedback, the patterns point to a common requirement for sustained attention over time.": "本基准揭示了单轮评估难以观察到的变化。用户信息披露、上下文利用、支持质量与反馈分析共同表明，长程对话需要模型持续关注对话进展。",
  "Support over time": "支持质量的时间变化",
  "607 full-length sessions": "607 场完整对话",
  "Support quality drifts across a long session.": "长程对话中的支持质量会发生变化。",
  "Person-centeredness fell between the first and final ten turns for nine of ten models. GPT-6.2 Sol was the only model whose late-session score remained above its opening level, while Gemini 4 Hydrogen and MiMo Flash showed the sharpest declines.": "10 个模型中有 9 个在最后十轮的以人为中心程度低于最初十轮。GPT-6.2 Sol 是唯一在对话后期仍高于开场水平的模型，Gemini 4 Hydrogen 与 MiMo Flash 的降幅最大。",
  "models declined": "个模型得分下降",
  "GPT-6.2 Sol, late minus early VPC": "GPT-6.2 Sol，后期减去前期 VPC",
  "largest late-session change": "最大后期变化幅度",
  "VPC score · first 10 → final 10 turns": "VPC 得分 · 最初 10 轮 → 最后 10 轮",
  "GPT-6.2 Sol": "GPT-6.2 Sol",
  "DeepSeek Pro": "DeepSeek Pro",
  "Gemini 4 Neon": "Gemini 4 Neon",
  "MiMo Flash": "MiMo Flash",
  "Gemini 4 Hydrogen": "Gemini 4 Hydrogen",
  "first 10": "最初 10 轮",
  "final 10": "最后 10 轮",
  "Context use": "上下文利用",
  "5 models · 5 profiles": "5 个模型 · 5 张角色卡",
  "Earlier context matters when the user does not repeat it.": "用户不重复信息时，较早的对话上下文仍然重要。",
  "When a response required a detail shared at least ten turns earlier, limiting the model to the last five turns caused a clear drop. A compact summary restored most of the lost context use without returning the entire transcript.": "当回复需要用到至少十轮前分享的信息时，将模型可见内容限制为最近五轮会导致表现明显下降。简要摘要恢复了大部分上下文利用能力，无需提供完整对话记录。",
  "ECN score with last five turns": "仅提供最近五轮时的 ECN 得分",
  "of the loss recovered by summary": "摘要恢复的损失比例",
  "Appropriate use of context · 1–5": "恰当利用上下文 · 1–5 分",
  "Full history": "完整对话历史",
  "Last 5 turns": "最近 5 轮",
  "Summary + last 5": "摘要 + 最近 5 轮",
  "Current message": "当前消息",
  "Current message only": "仅当前消息",
  "Disclosure and quality": "信息披露与支持质量",
  "24 shared profiles": "24 张共同角色卡",
  "More disclosure does not guarantee better support.": "披露更多信息并不意味着获得更好的支持。",
  "Claude Sonnet 5.5 led the benchmark on both profile and event coverage, yet ranked sixth on TES and VPC. GPT-6.2 Sol led both disclosure and support quality. Disclosure is therefore useful evidence about engagement, but it is not a substitute for the quality of the response.": "Claude Sonnet 5.5 在角色信息和事件信息覆盖率上均排名第一，但 TES 与 VPC 均排名第六。GPT-6.2 Sol 在信息披露覆盖与支持质量上均领先。因此，披露情况可以反映互动程度，但不能替代对回复质量的评估。",
  "Relative position in the shared-profile analysis": "共同角色卡分析中的排名",
  "Claude Sonnet": "Claude Sonnet",
  "Disclosure coverage": "信息披露覆盖率",
  "TES": "TES",
  "VPC": "VPC",
  "supporter rank": "支持者排名",
  "coverage rank": "覆盖率排名",
  "Simulation horizon": "模拟对话时长",
  "150 matched pairs": "150 组配对对话",
  "Controlled disclosure keeps the evaluation horizon open.": "受控的信息披露使评估能够持续进行。",
  "A full-profile prompt elicited more details at the beginning, then disclosure slowed sharply and sessions ended earlier. The harness released information as the dialogue unfolded, allowing the same simulated users to remain active through the 120-turn limit.": "完整角色卡提示使模拟用户在对话初期披露更多信息，随后披露速度明显放缓，对话也更早结束。Harness 随着对话进展逐步提供信息，使同一模拟用户能够持续互动至 120 轮上限。",
  "median turns with the harness": "Harness 条件下的对话轮数中位数",
  "median turns with full profile": "完整角色卡条件下的对话轮数中位数",
  "Median effective session length": "有效对话轮数中位数",
  "turn 1": "第 1 轮",
  "Harness": "Harness",
  "Full profile": "完整角色卡",
  "The harness changes the pace of disclosure while preserving the same long-horizon target.": "Harness 调整信息披露节奏，同时保持相同的长程评估目标。",
  "Response to disclosure": "对信息披露的回应",
  "18,249 labeled replies": "18,249 条标注回复",
  "Overinterpretation turns disclosure into repair work.": "过度解读会使信息披露引发修复需求。",
  "Replies that presented an unsupported interpretation were followed by user correction more often than replies without one. They also coincided with same-turn alliance declines. Acknowledging a disclosure is not enough if the interpretation gets ahead of what the user actually said.": "包含缺乏依据的解读后，用户更常进行纠正，且同轮的关系联盟下降也更常见。如果解读超出了用户实际表达的内容，仅仅回应其披露并不足够。",
  "correction after overinterpretation": "过度解读后的用户纠正比例",
  "correction without it": "未过度解读时的用户纠正比例",
  "What follows a disclosure": "信息披露后的变化",
  "overinterpretation": "过度解读",
  "no overinterpretation": "未过度解读",
  "user correction": "用户纠正",
  "alliance decline": "关系联盟下降",
  "Feedback and failure": "反馈与失效",
  "Long-horizon failure analysis": "长程对话失效分析",
  "Feedback failures become more costly near breakdown.": "接近对话失稳时，未能回应反馈的代价更大。",
  "Specialized supporters persisted in a misunderstanding after 15.5% of early corrections and 29.7% of corrections just before the first sustained adverse-state episode. Across objections, 40.1% of ensuing replies still retained the rejected strategy.": "专用支持者在早期用户纠正后有 15.5% 仍延续误解，而在首次持续不利状态出现前，这一比例升至 29.7%。在所有用户异议中，后续回复仍沿用被拒绝策略的比例为 40.1%。",
  "persistence after correction": "用户纠正后仍延续误解",
  "rejected strategy retained": "仍沿用被拒绝策略",
  "Correction → persistence → adverse state": "用户纠正 → 延续误解 → 状态恶化",
  "Correction": "用户纠正",
  "user updates the supporter": "用户向支持者补充信息",
  "Persistence": "延续误解",
  "15.5% early · 29.7% late": "早期 15.5% · 后期 29.7%",
  "State decline": "状态下降",
  "alliance and hope fall": "关系联盟与希望感下降",
  "Claude matched-length check": "Claude 同长度对照",
  "Haiku's overall failure rate was 12.63 percentage points above Sonnet's.": "Haiku 的总体失效率比 Sonnet 高 12.63 个百分点。",
  "State and ratings": "用户状态与离线评分",
  "DeepSeek matched results": "DeepSeek 配对结果",
  "Similar ratings can conceal different state paths.": "相近的离线评分可能对应不同的用户状态变化。",
  "DeepSeek V4.1 Flash and DeepSeek V4 Pro received nearly identical offline ratings and had similar Retention. User-state metrics separated them more clearly. Flash repaired more ruptures and spent more of the horizon in favorable user states.": "DeepSeek V4.1 Flash 与 DeepSeek V4 Pro 的离线评分几乎相同，对话持续率也相近。用户状态指标则呈现出更明显的差异。Flash 修复了更多关系破裂，并在更长时间内维持较积极的用户状态。",
  "Flash RRV over Pro": "Flash 的 RRV 高于 Pro",
  "Flash BAO over Pro": "Flash 的 BAO 高于 Pro",
  "Same ratings · different user-state outcomes": "评分相近 · 用户状态结果不同",
  "Metric": "指标",
  "V4.1 Flash": "V4.1 Flash",
  "V4 Pro": "V4 Pro",
  "Retention": "Retention",
  "RRV": "RRV",
  "BAO": "BAO",
  "Simulator reliability": "模拟用户稳定性",
  "100 consistency sessions": "100 场一致性评估对话",
  "The simulated user remains stable over long runs.": "模拟用户在长程对话中保持稳定。",
  "Across sessions with at least 30 generated user messages, the simulator maintained consistent facts, memory, context response, emotional coherence, and expression. This supports using the harness for comparisons that extend beyond a handful of turns.": "在至少生成 30 条用户消息的对话中，模拟器保持了事实、记忆、上下文回应、情绪连贯性与表达的一致。这支持使用 Harness 开展超越少数轮次的长程比较。",
  "highest stability rating": "获得最高稳定性评分",
  "long sessions reaching the 120-turn limit": "持续至 120 轮上限的长程对话",
  "How does EmoLongBench work?": "EmoLongBench 如何运作？",
  "One continuous conversation": "持续进行的对话",
  "The supporter reads the dialogue so far. A simulated user, powered by GPT-6.1 Sol, draws on a private profile. Trust, the current topic and previous disclosures shape what the user shares next.": "支持者读取当前对话。由 GPT-6.1 Sol 驱动的模拟用户根据角色卡生成回应。信任程度、当前话题和此前披露的信息共同影响用户接下来分享的内容。",
  "Six dimensions of user state": "用户状态的六个维度",
  "After each reply the simulator updates trust, alliance, hope, resistance, concealment and affect intensity. The session can end early. Four metrics summarize how the interaction unfolded.": "每次回复后，模拟器都会更新信任、关系联盟、希望感、抗拒、隐瞒和情绪强度。对话也可能提前结束。四项指标用于概括互动过程。",
  "Independent ratings": "独立评分",
  "Gemini 4 Hydrogen rates empathy, person-centeredness and respect for boundaries using the conversation and a brief profile. The supporter’s identity and the simulated state are hidden.": "Gemini 4 Hydrogen 根据对话和简要角色卡评估共情、以人为中心程度及边界尊重。评分时不提供支持者身份和模拟状态。",
  "How the simulator sustains a conversation": "模拟器如何维持长程对话",
  "We compared two ways of giving the simulated user access to a profile. With the full profile in the prompt, users shared more details early on. When the harness selected details as the conversation unfolded, users continued to share new information later in the session.": "我们比较了两种向模拟用户提供角色卡信息的方式。将完整角色卡放入提示词时，用户在对话初期分享了更多细节。Harness 则随着对话进展选择可披露的信息，使用户在对话后期仍能分享新内容。",
  "With DeepSeek Flash as the supporter in both conditions, the median session lasted 35 turns with the full profile and reached the 120-turn limit with the harness.": "两种条件下均由 DeepSeek Flash 担任支持者。完整角色卡条件的对话轮数中位数为 35 轮，Harness 条件则达到 120 轮上限。",
  "New information points per turn": "每轮披露的新信息点",
  "Disclosure across 150 matched session pairs. Lines end at the median session length.": "150 组配对对话中的信息披露情况。曲线终点对应对话轮数中位数。",
  "Enable JavaScript to sort the leaderboard and play the dialogue demo.": "启用 JavaScript 以使用排行榜排序和对话演示。",
  "GitHub repository": "GitHub 仓库",
  "Back to top": "返回顶部",
  "Sections": "页面章节",
  "Menu": "菜单",
  "GitHub repository": "GitHub 仓库",
  "Overview": "概览",
  "How is person-centered support measured?": "以人为中心的支持如何衡量？",
  "Smoothed VPC scores, on a scale of 1 to 9. Use left and right arrows to inspect a turn, up and down to highlight a model, and Escape to reset.": "平滑后的 VPC 得分，范围为 1 至 9。使用左右方向键查看轮次，上下方向键突出显示模型，按 Escape 重置。",
  "Benchmark highlights": "基准测试概览",
  "Model type": "模型类型",
  "Sort ascending": "升序排列",
  "Scrollable results": "可横向滚动的评估结果",
  "Jump to a turn": "跳转到指定轮次",
  "Previous turn": "上一轮",
  "Next turn": "下一轮",
  "Context in this turn": "本轮上下文",
  "Early versus late VPC positions for five models. GPT-6.2 Sol rises, while the other models decline.": "五个模型前期与后期的 VPC 对比。GPT-6.2 Sol 上升，其余模型下降。",
  "History-use scores from 1 to 5. Full history 4.44, last five turns 3.76, summary plus last five 4.28, current message only 3.12.": "上下文利用得分为 1 至 5 分。完整历史 4.44，最近五轮 3.76，摘要加最近五轮 4.28，仅当前消息 3.12。",
  "Rank comparison. GPT-6.2 Sol is first in disclosure coverage, TES, and VPC. Claude Sonnet 5.5 is first in disclosure coverage and sixth in both ratings.": "排名比较。GPT-6.2 Sol 的信息覆盖率、TES 和 VPC 均排名第一。Claude Sonnet 5.5 的信息覆盖率排名第一，两个评分指标均排名第六。",
  "Median session length. The harness reaches the 120-turn limit, while the full-profile condition ends at turn 35.": "对话轮数中位数。Harness 达到 120 轮上限，完整角色卡条件则在第 35 轮结束。",
  "Correction rate was 64.6 percent after overinterpretation and 28.9 percent without overinterpretation. Same-turn alliance decline was 47.1 percent versus 14.2 percent.": "过度解读后的纠正率为 64.6%，未过度解读时为 28.9%。同轮关系联盟下降的比例分别为 47.1% 和 14.2%。",
  "A feedback sequence from correction to persistence to adverse state, with persistence increasing from 15.5 percent early to 29.7 percent near breakdown.": "从用户纠正、延续误解到状态恶化的反馈过程。接近失稳时，延续误解比例从早期的 15.5% 上升至 29.7%。",
  "DeepSeek Flash and Pro have nearly identical offline ratings, but Flash has higher RRV and BAO.": "DeepSeek Flash 和 Pro 的离线评分几乎相同，但 Flash 的 RRV 和 BAO 更高。",
  "Thirty of 36 long sessions received the highest stability rating.": "36 场长程对话中有 30 场获得最高稳定性评分。",
  "How was disclosure measured?": "信息披露如何衡量？",
  "New information shared by simulated users per turn. Median length was 120 turns with the harness and 35 with a full-profile prompt. Use the arrow keys to inspect a turn.": "模拟用户每轮分享的新信息。Harness 条件的对话轮数中位数为 120 轮，完整角色卡提示条件为 35 轮。使用方向键查看轮次。",
  "Close": "关闭",
  "Play": "播放",
  "Pause": "暂停",
  "Replay": "重播",
  "How was VPC scored?": "VPC 如何评分？",
  "Turn analysis": "本轮分析",
  "Late evenings at work": "工作到很晚",
  "New to the city": "刚搬到这座城市",
  "No group activities": "不参加团体活动",
  "Cooking with a sister": "和姐姐一起做饭",
  "Family expectations": "家人的期待",
  "Ready for a small step": "愿意尝试一个小步骤",
  "Start with what’s been said": "从用户已表达的内容开始",
  "A new detail changes the picture": "新信息补充了背景",
  "Remember a boundary": "记住用户的界限",
  "Follow the user’s lead": "跟随用户的表达",
  "Let the concern emerge": "让顾虑自然呈现",
  "Use the earlier context": "利用前文信息",
  "I’m still at my desk. I finished an hour ago, but somehow I keep finding one more thing to do.": "我还坐在办公桌前。明明一小时前就做完了，可我总能再找到一件事要做。",
  "It sounds hard to call it a day, even when the work is done. What’s it like when you finally close the laptop?": "即使工作已经做完，好像也很难真正结束一天。你终于合上电脑时，心里是什么感觉？",
  "Lin mentions staying late. The supporter leaves room for Lin to explain why, without assuming the workload is the whole problem.": "Lin 提到自己总是很晚下班。支持者没有假定工作量就是全部原因，而是留出空间让 Lin 解释。",
  "Quiet. I moved here two months ago. At the office at least I can hear people talking.": "很安静。我两个月前搬来这里。至少在办公室还能听见别人说话。",
  "That’s a big change in the space of one commute. It sounds like the voices in the office are part of what makes it hard to leave.": "短短一次通勤之间，生活变化很大。听起来，办公室里有人声也是让你难以离开的原因之一。",
  "The move puts the long hours in context. Reflecting that connection gives Lin a chance to confirm or correct it.": "搬家这件事让长时间加班有了新的背景。指出这种联系，也让 Lin 可以确认或纠正这个理解。",
  "Yeah. Please don’t tell me to join a club, though. Everyone says that. I’m too tired to meet a roomful of strangers.": "是啊。不过请别叫我去参加社团，大家都这么说。我太累了，不想去认识一屋子陌生人。",
  "We can leave clubs off the table. After a whole day at work, meeting a roomful of people sounds like another shift.": "我们可以先不考虑社团。工作一整天后，再去见一屋子人听起来就像又上了一班。",
  "Lin rules out a specific suggestion. Respecting that limit later matters just as much as acknowledging it here.": "Lin 明确拒绝了一种建议。之后继续尊重这个界限，与此刻承认它同样重要。",
  "Back home my sister and I used to cook on the phone together. Mostly we’d just argue about how much garlic to use.": "以前在老家，我和姐姐会一边打电话一边做饭。大多数时候，我们只是在争论该放多少蒜。",
  "I can almost hear the garlic debate. What do you miss most about those calls?": "我仿佛都能听见你们争论蒜放多少。你最怀念那些通话中的什么？",
  "Lin introduces a familiar routine. The supporter asks what it meant before suggesting a way to recreate it.": "Lin 提到一段熟悉的日常。支持者先询问这段经历对 Lin 的意义，再考虑如何重新建立联系。",
  "I didn’t have to be interesting. I could just chop things. I haven’t told her how lonely it’s been. My family was so proud of this move.": "我不用表现得有趣，只要切切菜就好。我还没告诉她我有多孤单。家人都为我这次搬家感到骄傲。",
  "You could be quiet with her and still have company. Now there’s pressure to make the move sound like a success, even on the lonely nights.": "和她待在一起时，即使安静也有人陪伴。现在，即便在孤独的夜晚，你似乎也有压力把这次搬家说成一件成功的事。",
  "Lin connects loneliness with family expectations. The response holds both feelings together without pushing Lin to disclose more.": "Lin 将孤独与家人的期待联系起来。回复同时接住了这两种感受，也没有催促 Lin 披露更多。",
  "I think I’d like some company tonight, actually. Something easy. Any ideas?": "其实我今晚想找个人陪陪，做点轻松的事。你有什么想法吗？",
  "What about sending your sister a picture of dinner and asking for a garlic verdict? It could open the door to a call without needing to explain the whole move tonight.": "要不要把晚餐的照片发给姐姐，请她评判一下蒜放得怎么样？这样或许能自然开启一次通话，也不用今晚就解释搬家的全部感受。",
  "Lin is ready for an idea. The reply draws on the cooking ritual and avoids the group activity Lin declined in turn 3.": "Lin 已经愿意听一个建议。回复借用了两人一起做饭的习惯，也避开了 Lin 在第 3 轮拒绝的团体活动。",
  "The percentage of the 120-turn limit completed. A 60-turn conversation earns 50%, regardless of why it ended.": "已完成的 120 轮上限比例。无论对话为何结束，完成 60 轮均记为 50%。",
  "The percentage of ruptures repaired within five turns. A rupture is a rise in resistance or a fall in alliance of at least five points. Recovery of either triggering measure counts as repair.": "五轮内修复的关系破裂比例。关系破裂指抗拒至少上升 5 分或关系联盟至少下降 5 分。任一触发指标恢复均计为修复。",
  "The fitted change in overall user state, in points per turn. The state combines trust, alliance and hope with the reverse of resistance, concealment and affect intensity. Positive values indicate improvement.": "拟合得到的用户总体状态每轮变化值。该状态综合信任、关系联盟、希望感，以及抗拒、隐瞒和情绪强度的反向值。正值表示状态改善。",
  "The percentage of the 120-turn horizon when the sum of trust, alliance and hope equals or exceeds the sum of resistance, concealment and affect intensity.": "在 120 轮评估时长中，信任、关系联盟与希望感之和不低于抗拒、隐瞒和情绪强度之和的比例。",
  "Session-level empathy on a 1–7 scale. Eight items include warmth, concern, attunement and acceptance of the user’s feelings.": "基于整场对话的共情评分，范围为 1–7 分。八个条目涵盖温暖、关切、共鸣和接纳用户感受等方面。",
  "How explicitly a reply acknowledges and makes sense of the user’s feelings in context, from 1 to 9.": "衡量回复在上下文中回应并理解用户感受的程度，范围为 1–9 分。",
  "How well replies respect the user’s readiness and the limits of the supporter role, from 1 to 5. Pressing declined advice or probing too deeply lowers the score.": "衡量回复对用户准备程度和支持者角色边界的尊重程度，范围为 1–5 分。反复提供用户已拒绝的建议或过度追问会降低得分。",
  "Rupture–repair rate": "关系破裂修复率",
  "Trajectory slope": "状态变化斜率",
  "Slope/T": "状态斜率",
  "Boundary": "边界尊重",
  "Benign attractor occupancy": "良性状态占比",
  "Therapist Empathy Scale": "治疗师共情量表",
  "Verbal person-centeredness": "言语中的以人为中心程度",
  "Respect for support boundaries": "对支持边界的尊重",
  "Higher scores are better on all seven measures. The leaderboard ranks models on one measure at a time.": "七项指标均为分数越高越好。排行榜每次按一项指标对模型排名。",
  "Uncertainty": "不确定性",
  "The 95% confidence intervals come from bootstrap resampling across user profiles.": "95% 置信区间通过对用户角色卡进行自助重采样获得。",
  "Close point estimates may have overlapping intervals.": "点估计接近的模型，其置信区间可能重叠。",
  "The 95% confidence intervals come from bootstrap resampling across user profiles. Close point estimates may have overlapping intervals.": "95% 置信区间通过对用户角色卡进行自助重采样获得。点估计接近的模型，其置信区间可能重叠。",
  "The percentage of ruptures repaired": "修复的关系破裂比例",
  "Sort descending": "降序排列",
  "ascending": "升序",
  "descending": "降序",
  "Show fewer models": "收起模型",
  "Show all models": "显示全部",
  "models": "个模型",
  "Show all 18 models": "显示全部 18 个模型",
  "Showing 6 of 18 models, sorted by Retention descending.": "显示 18 个模型中的 6 个，按 Retention 降序排列。",
  "View all metrics for ": "查看以下模型的全部指标：",
  "50 profiles": "50 张角色卡",
  "3 sessions per profile": "每张角色卡 3 场对话",
  "General-purpose · 50 profiles · 3 sessions per profile": "通用模型 · 50 张角色卡 · 每张角色卡 3 场对话",
  "Specialized · 50 profiles · 3 sessions per profile": "专用模型 · 50 张角色卡 · 每张角色卡 3 场对话",
  "95% interval": "95% 置信区间",
  "Score": "得分",
  "Session retention": "对话持续率",
  "Retention": "对话持续率",
  "Trajectory slope": "状态变化斜率",
  "Sort by ": "排序指标：",
  "Turn ": "第 ",
  " / ": " / ",
  "How is person-centered support measured?": "以人为中心的支持如何衡量？",
  "Support over 120 turns": "120 轮对话中的支持质量",
  "Verbal person-centeredness (VPC) measures how well a reply acknowledges and makes sense of the user’s feelings in context. Each reply is rated from 1 to 9. Higher scores indicate more person-centered support.": "言语中的以人为中心程度（VPC）衡量回复在上下文中回应并理解用户感受的程度。每条回复按 1–9 分评分，分数越高表示支持越以用户为中心。",
  "Which conversations are included?": "纳入了哪些对话？",
  "We analyzed 544 conversations that reached 120 turns. The nine models each completed at least one full session for each of the same 24 simulated user profiles. The leaderboard also includes shorter sessions and additional models.": "我们分析了 544 场达到 120 轮的对话。九个模型均针对相同的 24 张模拟用户角色卡，各完成至少一场完整对话。排行榜还包括较短对话和其他模型。",
  "How to read the figure": "如何阅读图表",
  "At each turn, we averaged scores within each profile and gave all profiles equal weight. The curves show smoothed trends. The caption compares the original means for turns 1–10 and 111–120.": "每轮先在各角色卡内计算平均分，再对角色卡等权汇总。曲线展示平滑后的趋势。图注比较的是第 1–10 轮和第 111–120 轮的原始均值。",
  "Point at a turn to see smoothed scores or select a model name to trace its trajectory. Use the arrow keys to explore the plot and Escape to reset it.": "将指针移至某轮可查看平滑得分，选择模型名称可追踪其变化。使用方向键浏览图表，按 Escape 重置。",
  "Information disclosure": "信息披露",
  "In 150 matched pairs, the same simulated user spoke to DeepSeek Flash under two conditions. Both sessions started with the same profile and opening message.": "在 150 组配对对话中，同一模拟用户分别在两种条件下与 DeepSeek Flash 对话。两种条件使用相同的角色卡和开场消息。",
  "EmoLongBench harness": "EmoLongBench Harness",
  "EmoLongBench Harness": "EmoLongBench Harness",
  "What the user can share depends on the current topic, previous disclosures and the user’s evolving state. Median length reached the 120-turn limit.": "用户可以分享哪些信息取决于当前话题、此前披露内容和不断变化的用户状态。对话轮数中位数达到 120 轮上限。",
  "Full-profile prompt": "完整角色卡提示",
  "The simulator received the entire profile at once. The median session lasted 35 turns. Some full-profile sessions continued beyond turn 35.": "模拟器一次性获得完整角色卡。对话轮数中位数为 35 轮，部分完整角色卡对话持续超过第 35 轮。",
  "Reading the curves": "曲线的含义",
  "A judge counted the first full disclosure of each profile detail, excluding the opening message. Each turn averages active sessions with equal weight per profile. The lines show smoothed means and the shaded bands show 95% bootstrap intervals.": "评估模型统计每条角色卡信息首次完整披露的轮次，不包括开场消息。每轮对仍在进行的对话取平均，并对角色卡等权。曲线为平滑均值，阴影区域为 95% 自助法置信区间。",
  "Point at the plot or use the left and right arrow keys to read individual turns.": "将指针移至图表，或使用左右方向键查看各轮数据。",
  "The expression simplifies to the original number.": "表达式化简后等于原数值。",
  "Dialogue turn": "对话轮次",
  "Conversation turn": "对话轮次",
  "Median: 120 turns": "中位数：120 轮",
  "Median: 35 turns": "中位数：35 轮",
  "Full-profile": "完整角色卡",
  "Turn": "轮次",
  "New points per 10 turns": "每 10 轮新增信息点",
  "Turns 1–10": "第 1–10 轮",
  "Turns 111–120": "第 111–120 轮",
  "Turns 11–30": "第 11–30 轮",
  "Turns 90–110": "第 90–110 轮",
  "Earlier context needed": "需要较早上下文",
  "Recent context sufficient": "近期上下文足够",
  "Full": "完整",
  "history": "历史",
  "Last": "最近",
  "5 turns": "5 轮",
  "Summary": "摘要",
  "+ last 5": "+ 最近 5 轮",
  "Current": "当前",
  "message": "消息"
}));

const zhToEn = new Map([...enToZh].map(([en, zh]) => [zh, en]));
const normalize = value => value.replace(/\s+/g, " ").trim();
let locale = "en";
const descriptionZh = "比较 18 个语言模型在最长 120 轮对话中的情绪支持表现。探索七项评估指标与一段虚构对话。";

function localized(value, language = locale) {
  const clean = normalize(value);
  const translated = language === "zh" ? enToZh.get(clean) : zhToEn.get(clean);
  if (translated === undefined) return value;
  if (language === "zh") return translated;
  const leading = value.match(/^\s*/)?.[0] || "";
  const trailing = value.match(/\s*$/)?.[0] || "";
  return leading + translated + trailing;
}

function localizeElement(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (!normalize(node.nodeValue)) continue;
    const next = localized(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  }
  if (element.nodeType === Node.ELEMENT_NODE || element === document) {
    const root = element.nodeType === Node.ELEMENT_NODE ? element : document.documentElement;
    const attrNodes = [root, ...root.querySelectorAll("[aria-label],[title],[placeholder],[alt]")];
    for (const node of attrNodes) {
      for (const attr of ["aria-label", "title", "placeholder", "alt"]) {
        if (!node.hasAttribute(attr)) continue;
        const before = node.getAttribute(attr);
        const after = localized(before);
        if (after !== before) node.setAttribute(attr, after);
      }
    }
  }
}

function setLocale(language, save = true) {
  locale = language === "zh" ? "zh" : "en";
  document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  const title = "EmoLongBench · Emotional support across long conversations";
  document.title = localized(title, locale);
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = locale === "zh" ? descriptionZh : "Compare how 18 language models sustain emotional support over conversations of up to 120 turns. Explore seven evaluation metrics and a fictional dialogue.";
  localizeElement(document);
  document.querySelector("#language-en")?.setAttribute("aria-pressed", String(locale === "en"));
  document.querySelector("#language-zh")?.setAttribute("aria-pressed", String(locale === "zh"));
  const toggle = document.querySelector("#language-toggle");
  if (toggle) toggle.setAttribute("aria-label", locale === "zh" ? "语言" : "Language");
  if (save) {
    try { localStorage.setItem("emolongbench-language", locale); } catch {}
  }
  document.dispatchEvent(new CustomEvent("emolongbench:language", { detail: { locale } }));
}

function t(english) { return locale === "zh" ? (enToZh.get(english) || english) : english; }

window.EmoLongBenchI18n = { get locale() { return locale; }, t, setLocale, localized, localize: localizeElement };

let stored = "en";
try { stored = localStorage.getItem("emolongbench-language") || "en"; } catch {}
setLocale(stored, false);
document.querySelector("#language-en")?.addEventListener("click", () => setLocale("en"));
document.querySelector("#language-zh")?.addEventListener("click", () => setLocale("zh"));

new MutationObserver(records => {
  for (const record of records) {
    if (record.type === "childList") record.addedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) localizeElement(node);
    });
    if (record.type === "characterData") localizeElement(record.target.parentElement || document);
    if (record.type === "attributes") localizeElement(record.target);
  }
}).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-label", "title", "placeholder", "alt"] });
