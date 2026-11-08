<div align="center">

# Aozora 剧情罗盘 · Aozora Story Compass

**为角色扮演故事探索更多值得展开的可能。**

[下载 v1.0.11](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/tag/v1.0.11) · [English](#english)

</div>

Aozora 剧情罗盘是一款面向 Tavo 角色扮演（RP）的多方向剧情探索工具。它不是用来补充“喝水、拿筷子、继续吃饭”之类普通下一步动作，而是结合正在发生的故事，帮助玩家发现真正值得展开的新事件、人物交集、潜在线索、矛盾与关系变化。

## 核心功能

- **多方向剧情探索**：围绕人物交集、潜在线索、矛盾抉择、新事件开拓、情感与关系发展等方向寻找可接入当前故事的剧情机会。
- **发散已有世界**：结合近期剧情、相关记忆、人物设定和世界书，主动考虑尚未登场的人物、角色职业与过往、社会关系及未解决的事件，寻找符合设定但尚未发生的新发展。
- **优先提供有价值的线索**：例如另一位重要角色恰好出现、有人发来消息或邀请、当前角色收到来自旧关系的来电，或眼前事件牵出新的矛盾与线索。避免为了凑数生成没有剧情意义的日常动作。
- **按有效内容展示结果**：以多个不同方向为目标；实际生成几条就展示几条。资料或情境不足时允许少于五条，不要求为了达到固定数量而填充内容。每条都应是完整、可理解、能够继续演绎的入口。
- **有依据时提供特殊走向**：只有人物设定或近期剧情确实支持时，才可能附加特殊方向；它不是每轮必出的固定项目。
- **玩家决定如何推进**：点击线索可复制到输入框，之后可以自行修改；也可以换一批寻找不同机会。复制不会自动发送消息，也不会替玩家决定剧情已经发生。

## 使用方式

1. 在 Tavo 最新一条角色回复下方，点击 **剧情罗盘** 图标。
2. 等待罗盘结合当前剧情与可用设定生成多个方向的线索。
3. 选择感兴趣的线索并复制到输入框，按自己的想法修改后再发送；也可以点击“换一批”。

罗盘仅在玩家主动点击消息下方入口时发起探索，不会在正文生成后自动预探索，也不在加号菜单中提供入口。

## 模型与性能

- 使用当前聊天已经配置的文本 API 与模型，无需为插件单独填写 API 地址、密钥或模型名称。
- 已对上下文读取、提示词组织和生成流程进行多轮性能优化，减少不必要的上下文与处理开销。
- 实际响应速度和线索质量仍取决于所选模型的推理能力、API 服务状态、当前剧情长度及可用设定。

## 安装要求

- Tavo **1.3.0 或更高版本**。
- 当前聊天已配置可用的文本 API 与模型。
- 在 Tavo 插件管理中导入 `Aozora_Story_Compass_v1.0.11.tpg` 并启用。

## 开发与测试

插件源码位于 [`plugin/`](plugin/)。在仓库根目录运行 `npm test` 可执行解析、部分结果展示、升级兼容、手动入口和视觉资源测试。这些本地测试不发起真实模型请求，也不能替代不同设备与 Tavo 实机验证。

本项目使用 MIT License，详见 [LICENSE](LICENSE)。

---

## English

Aozora Story Compass is a multi-directional story exploration plugin for roleplay in Tavo. It uses recent story context, available memories, character settings and lorebooks to suggest meaningful plot openings—such as character encounters, clues, invitations, conflicts, new events and relationship developments—instead of generic everyday actions.

Open it from the **message action below the latest character reply**. The plugin uses the current chat's text API and model. Select a suggestion to copy it into the composer, edit it, and decide whether to send it. You can also ask for another batch. It does not send messages automatically or run automatic pre-exploration after a reply.

The number of displayed suggestions depends on valid generated content; fewer than five are acceptable when the context does not support more. Response quality and latency depend on the selected model and API service.
