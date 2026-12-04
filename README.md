# Aozora剧情罗盘——长短线共同探索新剧情

**设置长线影响世界，短线快速抉择每一轮行为**

[下载最新版](https://github.com/AozoraCynthiAStudio/Aozora-Tavo-Story-Compass/releases/latest) · [English](#english)

## 🧭 故事长线

点「设置长线」，写下想体验的走向，也可以留空自由探索。罗盘结合当前剧情与世界书，每批给出五条候选。启用一条后照常聊天，设定会在后续多幕中逐步影响世界。已启用的路线可以查看、编辑或调整推进节奏。

- 🌿 **常规** · 沿原有世界规则和人物关系发展，找到新的活动、联系和机会。
- ✨ **天堂** · 为世界新增可能，让日常、关系或力量出现令人向往的变化。
- 🌘 **堕落（深渊）** · 让秩序、资源或信任逐渐改变，角色因此面对新的代价和选择。

留空时默认是一条常规、两条天堂和两条深渊。有具体愿望时，内容与比例跟随愿望。天堂与深渊会从内置种子库随机取少量素材，供模型借用、融合或并存。

## 📖 正文后的卡片

![剧情罗盘正文后卡片，展示周边见闻、心声、短线和长线入口](docs/scene-card-preview.png)

- 🗺️ **周边见闻** · 直接阅读附近的地点、活动和新变化。
- 💭 **本幕心声** · 展开查看出场角色的想法。
- ⚡ **短线建议** · 通常四条，情节合适时额外给一条特殊走向。点选即可填入输入框，由你编辑和发送。

这些内容随正文同轮生成。角色回复保存后，卡片会连同长线入口和设置一起出现。

## ⚙️ 安装和模型设置

1. 下载 Releases 中的 `.tpg`，在 Tavo 插件管理里导入并启用。
2. 开启高级渲染并为当前聊天配置可用的文本模型。
3. 需要单独配置长线模型时，点卡片上的齿轮。长线默认用 Tavo 当前模型，也支持 OpenAI Chat Completions 或 Anthropic Messages 兼容接口。

## 开发

源码位于 [plugin/](plugin/)。修改界面脚本后运行 `node scripts/bundle-route.cjs`，再运行 `npm test` 和 `pwsh -NoProfile -File scripts/build.ps1`。采用 [MIT 许可证](LICENSE)。

## English

Aozora Story Compass is a roleplay plugin for Tavo. Explore five long-term directions and enable one to shape the world across future scenes. After each saved reply, the scene card shows nearby developments, expandable character thoughts, and short suggestions you can add to the composer. Long-term exploration uses the current Tavo model by default and can use a separate compatible text API.

Download the `.tpg` from Releases, import it into Tavo, and enable Advanced Rendering.
