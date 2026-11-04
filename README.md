<div align="center">

![Aozora剧情罗盘：给故事另一种可能](docs/images/hero.png)

# Aozora剧情罗盘 · Aozora Story Compass

**眼前的下一句，用即时罗盘。故事的下一段，用长线罗盘。**

Quick ideas for the current scene. New directions for the story ahead.

[下载正式版 v1.0.2](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/tag/v1.0.2) · [更新记录](CHANGELOG.md) · [English](#english) · [MIT License](LICENSE)

[快速开始](#quick-start) · [即时罗盘](#instant) · [长线罗盘](#long-term) · [特殊走向](#special) · [常见问题](#faq)

</div>

## 1.0.2：原罗盘加速，再增加专门的长线探索

剧情罗盘是一个按需使用的RP灵感插件。它在独立面板里给你可选的故事入口，你可以选、改，也可以只借用其中一个想法，再回到聊天里继续玩。

这次把两种不同的需求分开处理：

- **即时罗盘**：眼前的剧情还在继续，想更快拿到几个不同的接法。它注重当前场景，不要求每次都开新支线。
- **长线罗盘**：真的卡文了，或者想让人物关系、支线乃至世界逐渐发生变化。它可以慢一点，重点是找出值得展开的方向。

原版的面板风格、复制后修改的使用方式，以及有剧情依据时才出现的特殊走向，都继续保留。

| | 即时罗盘 | 长线罗盘 |
|---|---|---|
| 入口图标 | <img src="plugin/assets/instant-silhouette.png" width="28" alt="闪电图标"> 闪电 | <img src="plugin/assets/long-book.png" width="28" alt="书页图标"> 书页 |
| 解决什么 | 这一句怎么接、这个场景还能怎么玩 | 后面的故事往哪走、怎样打开新的发展空间 |
| 怎么开始 | 点击入口，直接开始探索 | 先写期望或留空，再点“开始探索” |
| 主要参考 | 最近两三轮对话和少量当前相关设定 | 当前剧情、可用记忆、人物卡与世界书相关资料 |
| 常规结果 | 5条短灵感，偏眼前行动和互动 | 3个长线方向，附发展、取舍和第一步 |
| 使用节奏 | 日常随手用，优先照顾速度 | 卡文、想拓展故事或调整方向时用 |

<a id="quick-start"></a>

## 快速开始

需要 **Tavo 1.3.0或更高版本**，并已为当前聊天配置可用的文本API和模型。

1. 从[正式版Release](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/tag/v1.0.2)下载 **Aozora_Story_Compass_v1.0.2.tpg**。GitHub自动提供的Source code压缩包不是安装包。
2. 在Tavo的插件管理中导入并启用“**Aozora剧情罗盘**”，在聊天中开启高级渲染。
3. 找到最新角色回复下方的操作区，根据需要点击**即时罗盘**或**长线罗盘**。如果操作区收起了，先展开更多操作。
4. 结果出现后，点击“复制到输入框”。面板自动收起，内容进入输入框，你可以修改后再自行发送。

**两种罗盘都沿用当前聊天选中的文本API与模型。** 不必为插件另填URL、密钥或模型名。

从1.0.1升级后，原来的单一入口会变成即时、长线两个入口。如果安装过独立的即时、长线或测速测试插件，请停用那些测试插件，避免重复显示。

<a id="instant"></a>

## 即时罗盘：给眼前几个不同的接法

### 点击就开始，不需要先填写方向

即时罗盘主要参考最近两三轮对话，少量补充与眼前相关的人物身份、关系和世界设定，尝试更快地给出5条可直接接演的短灵感。

这些灵感可以是不同的说法、行动、态度或互动目的。它不再要求把“交集、线索、抉择、开拓、亲密”各凑一条，也不会为了分类而硬塞新人、通知或新任务。当前场景能自然带出变化就带出来，没有这个机会也可以继续留在眼前。

例如，两个人正站在门口，手里有一杯热饮。几种接法可以是聊聊热饮、问候近况、开个小玩笑、提议先坐一会儿，或者接回之前的散步邀约。同一个场景也能有不同的体验。

<p align="center"><img src="docs/images/instant-v1.0.2.png" width="360" alt="即时罗盘示例：不同说法与行动，逐条复制到输入框"></p>

*本文的1.0.2面板截图使用模拟剧情展示当前实际界面。示例文字用于说明操作，不代表模型每次都会生成相同结果。*

### 选项是备选，不是已经发生的剧情

每一条都从当前正文结尾独立出发。没有采用的候选不会被当作已经发生的事；选择一条之后，你仍可以改写动作、语气或内容。

即时版通过缩短资料与规则来优先照顾速度，实际耗时仍取决于API服务、模型和正文长度。它是更轻、更着眼当前的用法，不承诺每次固定几秒完成。

<a id="long-term"></a>

## 长线罗盘：给故事找值得慢慢走进去的方向

### 可以带着愿望，也可以完全留空

点击书页图标后，会先打开方向输入页。此时还没有开始生成；点击“开始探索”才会调用AI。

你可以告诉罗盘想看到什么变化，也可以不填写，直接让它从当前故事中探索。输入页提供“**人物关系、支线转折、世界变化**”三个例子，点一下就能填入，再按自己的想法修改；点例子本身不会发起请求。

<p align="center"><img src="docs/images/long-input-v1.0.2.png" width="360" alt="长线输入页：可点选三个示例，也可直接留空探索"></p>

### 不知道怎么写，可以从这三件事开始

> 我想看到……；希望保留……；不希望出现……。

不用写完整大纲，也不用把结果预先决定好。只说一件想尝试的事就可以。

| 你在意的方向 | 可以这样写 |
|---|---|
| 人物关系 | 想让两个人慢慢更亲近，但保留各自的边界，不要突然表白或强行推进。 |
| 支线转折 | 想从眼前的小事引出一条值得追查的支线，让新线索与当前人物有联系。 |
| 世界变化 | 想看到不同势力的诉求慢慢浮现，先从身边的小变化开始，不要马上卷入宏大冲突。 |
| 共同经历 | 想和当前同伴一起经历一件能持续展开的事，不希望每次都只停留在闲聊。 |
| 找回目标 | 现在有点卡文，希望找到一个能继续追下去的目标，最好接上已有的未完事项。 |

这些是**玩家希望尝试的方向**。罗盘会结合已有剧情和世界书寻找能接上的路径，不会因为你写了某个愿望，就把它当作已经发生的事实。

### 留空时，会探索什么？

留空意味着不额外指定偏好。罗盘会结合当前剧情、可用记忆与世界书，尝试找出3个有实质差别的长线方向。

差别可以来自人物诉求、关系变化、目标、立场或世界里的矛盾。它们应当是不同的发展空间，而不是同一件事的三个步骤，也不是只换一个地点或标题。

### 每个方向，不只有一句概念

先看标题和简介，感兴趣时点“展开”，就能继续查看：

| 内容 | 帮你判断什么 |
|---|---|
| 方向简介 | 如果试着往这边走，故事可能发生什么长期变化。 |
| 从哪里接上 | 它与现有人物、地点、设定或未完事项有什么联系。 |
| 可能的发展 | 从当下入口开始，可以怎样逐渐展开；不是预定结局。 |
| 可能的取舍 | 可能牵动什么关系、机会、风险或时间安排。 |
| 眼下第一步 | 玩家现在就能说或做的短入口，可以直接复制后修改。 |

<p align="center"><img src="docs/images/long-directions-v1.0.2.png" width="520" alt="长线罗盘概览：三个不同的故事方向，按需展开详情"></p>

<details>
<summary>查看一个长线方向展开后的示例界面</summary>

<p align="center"><img src="docs/images/long-result-v1.0.2.png" width="360" alt="展开长线方向：依据、发展、取舍和眼下第一步"></p>

</details>

### 怎样把一个长线方向接进后续聊天？

1. 比较三个方向，选一个自己想玩的。
2. 展开看看它为什么能接上、需要面对什么取舍。
3. 点击“复制到输入框”，填入的是**眼下第一步**。可以改完再发送，先让这个入口在聊天中发生。
4. 按正文实际出现的变化继续玩；之后想重新找路时，再打开长线罗盘探索。

你不必一次采用整条规划，也可以只取其中一个点子。其他人物是否接受、事情能否成功，仍要留在实际剧情里发展。

### “记为探索意向”有什么用？

如果想让下次长线探索继续参考这个方向，可以点“记为探索意向”。它保存在当前聊天中，也可以清除后换方向。

**保存意向不等于推进剧情。** 它不会修改正文、世界书或长期记忆，也不会自动把整段规划塞进后续普通聊天。下次使用长线罗盘时，才会作为尚未发生的玩家偏好，与更新后的实际剧情一起参考。

<a id="special"></a>

## 特殊走向：原来的功能继续保留

即时罗盘通常提供5条普通灵感。在近期实际互动有依据、符合原有条件时，可能在最后追加一条不同配色的“特殊走向”。它不是每轮必出，也不靠凑够六条来制造变化。

相关的情感靠近与欲望变化可以相互影响，不要求先有很高的好感；涉及性化的走向需要人物明确成年、双方自愿，并有实际剧情依据。黑化、立场背离等需要各自的剧情支持，不会因为一次亲近就自动成立。

<p align="center"><img src="docs/images/special-path-example.png" width="640" alt="原版特殊走向卡片样式：不同配色与金色标识"></p>

*上图是特殊卡片的样式示例，不是模型实际生成的结果。*

## 生成、隐藏和复制时，会发生什么？

| 你的操作 | 罗盘的行为 |
|---|---|
| 点击即时入口 | 直接开始探索；已有当前结果时可重新查看。 |
| 点击长线入口 | 先打开输入页；填写或留空后，点“开始探索”。 |
| 点击输入示例 | 把示例填入方向框供你修改，不调用AI。 |
| 点击“隐藏” | 关闭面板，已经开始的生成仍会继续；隐藏不等于取消。 |
| 生成完成 | 当前聊天与剧情仍有效时，重新打开结果；切换聊天后不会弹出旧结果。 |
| 点击“复制到输入框” | 把入口文字追加到现有输入后面，成功后隐藏面板；不自动发送。 |
| 点击“换一批” | 主动发起一次新请求，尝试避开未采用的旧候选。 |
| 换一批失败或不完整 | 保留上一批有效结果，提示你手动重试，不自动追加请求。 |
| 长线点击“调整方向” | 回到输入页，可以修改愿望后重新探索。 |

**两个入口生成期间互斥。** 一个正在探索时，另一个不会再启动请求；入口仍然可见，点击时会提示哪个罗盘正在运行。当前请求结束后就能继续使用。

<a id="faq"></a>

## 常见问题

### 我只是想接下一句，应该用哪个？

用即时罗盘。想看看眼前还能怎么说、怎么做，不需要先为整个故事想好规划。

### 我想换一种玩法，但不想自己写方向呢？

用长线罗盘，输入框留空，直接开始探索。填方向是可选项。

### 为什么长线通常比即时更慢？

长线要参考更广的背景，给出发展、依据、取舍和第一步，生成内容也更多。它面向低频的剧情探索；日常想快速找几个接法时，用即时罗盘更合适。

### 即时还有原来的五种固定分类吗？

1.0.2不再强制每批凑齐五类。即时会围绕眼前提供不同接法，能自然带出新人或支线就带出来，没有也没关系。有依据时的特殊走向仍然保留。

### 能在插件里单独选API吗？

当前正式版沿用当前聊天的文本API与模型。请在Tavo里选择当前聊天要使用的连接，插件不需要你再填一次URL或密钥。

### 复制之后会直接发出去吗？

不会。复制成功后面板自动收起，你可以在输入框里删改、补充，然后自行发送。

### 为什么建议有时会不贴合，或者换一批仍然相似？

结果由你使用的模型生成，模型可能误解人物、时间或设定，相关资料也不一定全部进入这次请求。可以改写、换一批或重试；罗盘提供备选，不保证每个建议都适合采用。

### 安装后找不到入口怎么办？

先确认插件已启用、聊天开启了高级渲染，并查看最新角色回复下方的操作区及更多操作。当前聊天也需要有可用的文本API。使用过独立测试插件的玩家，可以先停用旧测试插件，再检查入口。

<details>
<summary>版本验证、兼容性与开发说明</summary>

1.0.2已完成解析、模拟交互、双入口互斥、复制后隐藏、失败保留旧结果及宽窄屏检查，并在真实Tavo中试用，获得玩家可用反馈。不同模型、角色卡、主题与插件组合仍可能带来差异；真实手机键盘和更多长期使用场景仍需实际使用验证。

插件源码在 plugin/，更新说明在 release/。运行 npm test 检查解析；浏览器流程检查需先执行 npm install 和 npx playwright install chromium，再执行 npm run test:browser。Windows可通过 scripts/build.ps1 打包并逐文件核对源码与安装包。

</details>

## English

<details>
<summary>Read the English guide</summary>

**Aozora Story Compass** is an on-demand roleplay inspiration plugin for Tavo. It offers possible openings in a separate panel; you choose what to use, edit it, and continue the conversation yourself.

### Two modes in v1.0.2

| | Instant Compass | Long-term Compass |
|---|---|---|
| Icon | Lightning | Open book |
| Best for | Finding the next line or action in the current scene | Exploring relationships, subplots and future world developments |
| Start | Click to explore | Enter a preference or leave it blank, then start |
| Context | Recent exchanges and a small amount of relevant background | Current events, available memory, characters and lorebooks |
| Standard output | Five short suggestions | Three possible directions with a first step |

**Instant Compass** favors a lighter, faster request. It does not force a new character, clue or subplot into every batch, nor does it require the former five fixed categories. Different approaches within the same scene are useful too. Actual latency depends on the API, model and context.

**Long-term Compass** is for writer's block or a deliberate change of direction. Tell it what you want to see, what you want to preserve, or what you want to avoid. The input page offers editable examples for relationships, subplot turns and world changes. Selecting an example does not call the model; starting exploration does. You can also leave the input blank.

Each long-term direction includes its connection to the existing story, possible stages, tradeoffs and a short first step. These are possibilities, not predetermined outcomes. Copying a direction inserts only its first step, so you can edit it and introduce it through ordinary play.

### Exploration intentions and special directions

You may save a long-term direction as an exploration intention for that chat. A later Long-term Compass request can refer to it together with updated story context. It remains an unrealized preference: saving does not rewrite story history, lorebooks or long-term memory, and does not automatically inject the plan into ordinary chat requests.

Instant Compass preserves an optional special direction when supported by recent events and the original eligibility rules. It is not guaranteed in every batch. Sexualized directions require explicitly adult participants, consent and supporting story context; changes in allegiance or character outlook require their own narrative basis.

### Everyday behavior

- Only one mode can generate at a time. The other entry remains visible but cannot start another request while it is busy.
- You can hide the panel while it works. Valid results reopen it on completion; changing chats prevents old results from appearing.
- Copying appends the opening to the composer and hides the panel without sending it. You remain free to edit it.
- A reroll is a new, user-triggered request. Failed or incomplete rerolls preserve the last valid batch and do not trigger automatic extra calls.
- Both modes use the current chat's text API and model. No separate API URL or key is required.

### Install

Requires **Tavo 1.3.0 or later**, a configured text API, and Advanced Rendering in the chat. Download **Aozora_Story_Compass_v1.0.2.tpg** from the [release](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/tag/v1.0.2), import it in Tavo and enable it. Find the two entries under the latest character reply. The automatic GitHub source archive is not an installable plugin package.

If you used standalone instant, long-term or speed-test builds, disable those test plugins to avoid duplicate entries. Current-version screenshots use illustrative mock story content. Output quality and compatibility can vary across models, themes and devices.

</details>

Released under the [MIT License](LICENSE).
