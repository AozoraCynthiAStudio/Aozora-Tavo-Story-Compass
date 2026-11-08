# Aozora 剧情罗盘 · 版本说明

## v1.0.11

Aozora 剧情罗盘为 Tavo RP 提供按需、多方向的剧情探索。它结合近期剧情、相关记忆、人物设定与世界书，寻找值得展开的人物交集、潜在线索、矛盾抉择、新事件和关系发展。

- 单一剧情罗盘入口，位于最新角色回复下方。
- 玩家主动点击后生成线索；不在正文生成后自动预探索。
- 按有效内容展示结果，不要求每轮固定凑满五条。
- 支持选择线索复制到输入框、继续编辑，以及主动换一批。
- 使用当前聊天的文本 API 与模型，无需单独配置 API。
- 对上下文读取、提示词组织与生成流程进行性能优化。

## 1.0.2 — 2026-11-04

- 罗盘拆分为即时与长线两个入口：即时更快地生成5条眼前可接的灵感；长线可输入期望或留空，结合剧情、记忆与世界书探索3个后续方向。
- 即时主要参考最近两三轮对话和少量相关资料，不再强制凑齐固定路线；保留有剧情依据时的可选特殊走向。
- 长线提供人物关系、支线转折和世界变化示例，可记下尚未发生的探索意向。
- 沿用原版面板，使用闪电与书页图标区分入口；生成期间互斥，隐藏后继续，完成后重新打开。
- 复制成功后自动隐藏面板；仍可修改，不自动发送。沿用当前聊天文本API与模型。
- 解析、模拟流程、互斥和复制行为检查通过；已在真实Tavo试用并由玩家反馈可用。不同模型的质量与耗时可能不同。

Adds Instant and Long-term Compass, preserves conditional special directions and the original panel style, and restores auto-hide after copying. Both modes use the current chat's text API and model.


## 1.0.1 — 2026-10-28

- 优化整条选项的解析与分组，减少标题、路线和摘要被拆成选项的出现频率；兼容多行字段和 text/content 等正文标签。
- 排除空白、不可见字符和占位内容；五条常规路线必须完整才显示成功，不完整时明确提示并提供重试。
- 短剧情、资料稀少时仍要求生成完整五条。保持一次手动请求，不自动增加 API 调用。
- 25 项解析与完整性检查、模拟流程检查通过，并经玩家试用；正式版本仍为 1.0.1，更新对应安装包。
- 偶尔仍出现选项异常时，点击“重试”或“换一批”重新生成即可。

Improves whole-option grouping and body parsing to reduce malformed or incomplete suggestions. Supports multiline fields, rejects placeholders, and offers manual retry for incomplete results. These issues may still occur; use Retry or Reroll if needed. No automatic additional API request is made. The refreshed package retains version 1.0.1 and has 25 parser checks plus mocked-flow and player testing.

## 1.0.0 — 2026-10-27

首个正式版本，基于已体验的开发版 1.0.54 整理；仅统一正式版本标识、说明和 MIT 授权，不更改运行逻辑。

First public release, based on development build 1.0.54. Runtime behavior is unchanged; version labels, documentation, and MIT licensing have been prepared for release.
