<div align="center">

![Aozora剧情罗盘：给故事另一种可能](docs/images/hero.png)

# Aozora剧情罗盘 · Aozora Story Compass

**即时接住眼前，长线探索未来。**

Quick ideas for the current scene. New directions for the story ahead.

[下载 v1.0.2 / Download](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/tag/v1.0.2) · [更新说明](release/v1.0.2.md) · [English](#english) · [MIT License](LICENSE)

</div>

## 一个罗盘，两种用法

想给眼前的互动换个接法，或者真的卡文了、想探索后面的故事？1.0.2把罗盘分成两个部分，各自做好一件事。

| | 即时罗盘 | 长线罗盘 |
|---|---|---|
| 入口 | 闪电图标 | 书页图标 |
| 适合什么时候 | 想更快拿到几个眼前能接的选项 | 想探索支线、关系或世界接下来的发展 |
| 怎么开始 | 点击后直接探索 | 写下期望或留空，再点“开始探索” |
| 主要参考 | 最近两三轮对话与少量当前相关设定 | 当前剧情、可用记忆、人物与世界书资料 |
| 得到什么 | 5条不同的短灵感 | 3个不同的长线方向与眼下第一步 |

<p align="center"><img src="plugin/assets/instant-silhouette.png" width="40" alt="即时罗盘：闪电">&nbsp;&nbsp;&nbsp;&nbsp;<img src="plugin/assets/long-book.png" width="40" alt="长线罗盘：书页"></p>

## 即时罗盘：更快，着眼当前

在最新角色回复的操作区点击“即时罗盘”，就会开始探索。

它主要看最近两三轮对话，少量补充眼前相关的人物和世界设定，给出不同的说法、行动、态度或互动方式。不要求每次都引入新人物、线索或支线，留在同一个场景里也可以有不同体验。

即时版缩短了请求中的资料与规则，优先照顾速度。实际等待时间仍取决于使用的API、模型和正文长度，不保证固定秒数。

<p align="center"><img src="docs/images/instant-v1.0.2.png" width="340" alt="即时罗盘示例：五条当下可接的短灵感"></p>

## 长线罗盘：探索后面的故事

在最新角色回复的操作区点击“长线罗盘”，先告诉它你想看到什么，也可以直接留空探索。

你可以写：

- **人物关系**：“希望两个人慢慢更亲近，但保留各自的边界，不要突然表白。”
- **支线转折**：“想从眼前的小事引出值得追查的支线，不要直接跳到新场景。”
- **世界变化**：“想看到不同势力的诉求慢慢浮现，先从身边的小变化开始。”

输入页也有可点选的示例，填入后可以继续改。点击示例不会调用AI，点击“开始探索”才会生成。

罗盘会结合当前剧情、可用记忆与世界书，提供3个不同的方向。每条包含能接上的依据、可能的发展、需要面对的取舍，以及现在就能采取的第一步。它们是供玩家选择的可能性，不是已发生的剧情或预定结局。

<p align="center"><img src="docs/images/long-input-v1.0.2.png" width="340" alt="长线输入页：方向可不填，提供三个可编辑示例"> <img src="docs/images/long-result-v1.0.2.png" width="340" alt="长线方向示例：发展、取舍与眼下第一步"></p>

*以上1.0.2界面图使用模拟剧情展示当前界面与操作。模型实际给出的内容会随聊天变化。*

选中的方向可以记为“探索意向”，供下次长线探索参考。它仍是尚未发生的偏好，不会改写正文、世界书或长期记忆。

## 原来的特殊走向仍然保留

即时罗盘除了5条普通灵感，在近期实际互动有依据、符合原有条件时，可能追加一条不同配色的特殊走向，不是每次必出。

亲密与欲望可以相互影响，不要求先有很高的好感；相关性化走向需要人物明确成年、双方自愿，并有实际剧情依据。黑化、立场转变等不会因为一次亲近就自动成立。

<p align="center"><img src="docs/images/special-path-example.png" width="640" alt="沿用的特殊走向卡片样式示例"></p>

*这是特殊卡片的界面示例，不是模型实际生成的结果。*

## 等待、复制与换一批

- **生成期间互斥**：一个罗盘在探索时，另一个入口不会发起请求；点击时会提示等待。
- **等待时可隐藏**：后台继续生成，当前剧情仍有效时，完成后自动打开；切换聊天后不会弹出旧结果。
- **复制后自动收起**：内容追加到输入框，面板自动隐藏。你可以修改后再自行发送，插件不会自动发送。
- **不满意可换一批**：上次未采用的结果只用于避重，不作为已经发生的剧情。不完整或失败时保留上一批有效结果，不自动追加API调用。

两种探索都使用**当前聊天选中的文本API与模型**，不需要重复填写URL和密钥。

## 安装与使用

需要 **Tavo 1.3.0或更高版本**，并已配置可用的文本AI。

1. 从[Release](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/tag/v1.0.2)下载 **Aozora_Story_Compass_v1.0.2.tpg**。GitHub自动生成的Source code压缩包不是安装包。
2. 在Tavo插件管理中导入并启用。
3. 打开聊天，在最新角色回复的操作区选择即时罗盘或长线罗盘。
4. 选中灵感，复制到输入框后修改并自行发送。

如果此前安装过独立的即时、长线或测速测试插件，请停用这些测试插件，避免重复入口。

## 验证与边界

1.0.2经过解析、模拟交互、生成互斥、复制后隐藏及宽窄屏检查，也在真实Tavo中试用，并获得玩家可用反馈。不同模型、剧情、主题和插件组合仍可能带来差异；手机键盘和更多长时间使用场景仍需实际使用验证。

模型可能给出不贴合或相似的内容，可以自行改写、换一批或重试。罗盘不保证所有设定都会进入当前请求，也不替玩家决定故事。

## 源码与本地检查

插件源码在 `plugin/`，更新说明在 `release/`。运行 `npm test` 检查解析；浏览器流程检查需先执行 `npm install` 和 `npx playwright install chromium`，再运行 `npm run test:browser`。Windows可通过 `scripts/build.ps1` 打包并逐文件核对源码与安装包。

## English

**Aozora Story Compass** is an on-demand roleplay inspiration plugin for Tavo. Version 1.0.2 offers two tools:

- **Instant Compass** — click the lightning icon for five short suggestions grounded in the current scene. It uses recent exchanges and a small amount of relevant background to favor a lighter, faster request. It does not force a new character or subplot. Actual latency depends on your API, model and context.
- **Long-term Compass** — click the book icon, enter the kind of development you want or leave it blank, then start exploring. It uses the story, available memory and lorebooks to suggest three possible directions, their tradeoffs and a first step you can take now.

Conditional special directions remain available in Instant Compass when supported by recent events and the original eligibility rules. They are optional, not guaranteed. Saved exploration intentions are unrealized preferences, not story history.

Only one mode can generate at a time. You can hide the panel while it works; valid results reopen it on completion. Copying appends the suggestion to the composer and hides the panel without sending it. Failed or incomplete rerolls preserve the last valid batch and do not trigger automatic additional requests.

Both modes use the current chat's text API and model. Requires Tavo 1.3.0 or later. Download the `.tpg` asset from [v1.0.2](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/tag/v1.0.2), import it in Tavo and enable it. The automatic GitHub source archive is not an installable plugin package.

Current-version screenshots above use illustrative mock story content. The plugin has mocked-flow checks, desktop host testing and player feedback; behavior and output quality can still vary across models, themes and devices.

Released under the [MIT License](LICENSE).
