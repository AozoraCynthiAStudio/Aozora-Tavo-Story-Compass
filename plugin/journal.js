var aozoraJournal = (function () {
  function fingerprint(text) {
    var hash = 2166136261;
    text = String(text || "").trim().replace(/\r\n/g, "\n");
    for (var char of text) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
    return (hash >>> 0).toString(36) + "." + text.length;
  }


  var jobs = new Map();
  var newsGuide = "先完整写正文。然后在末尾另起一段，用一个 HTML 注释 <!--aozora-short 开始，最后用 --> 结束。注释内每行一项：见闻｜emoji 短标题｜一句具体说明；心声｜角色名｜一句第一人称心声；短线｜玩家能接演的一句话；特殊｜适合本幕的特殊接法。特殊走向必须用单独的「特殊｜」行，不能放在「短线｜」行内，也不要另加分类标签。周边见闻至少一条，有不同地点、活动或变化可写多条，直接说清楚，可写小事，避免复读和邀请语。心声只写本幕出场的非玩家角色，独处时省略。短线通常四条，普通短线无需分类，只有本幕或近期剧情已有明确依据时，才额外写一条特殊走向，例如出格欲望、道德滑坡、冲突升级或立场背离。只给玩家眼下可接演的一步，保留其他角色的选择和后果；普通回忆、寒暄和亲近属于普通短线。性化方向仅限明确成年且自愿的角色。无依据就省略特殊。已有预设同类快讯时，见闻沿用其快讯。";

  async function scene(chatId) {
    var [chat, rows] = await Promise.all([tavo.chat.current(), tavo.message.find([])]);
    if (String(chat?.id) !== String(chatId)) throw Error("已切换对话");
    var latest = rows.filter(function (m) { return m.role === "assistant" || m.role === "character"; })
      .sort(function (a,b) { return (a.index || 0) - (b.index || 0); }).at(-1);
    if (latest?.id == null || !latest.content) throw Error("本幕还没有角色回复");
    var body = String(latest.content).split(/<!--aozora-short|<aozora-journal\b|<!--aozora-journal-ref:|(?:^|\n)[ \t]*(?:——\s*)?🗺️?\s*(?:周边|附近)见闻/u)[0].trim();
    var key = "aozoraCompass.thoughts." + chatId + "." + latest.id + "." + fingerprint(latest.content);
    return {key: key, body: body, player: chat.persona?.name || chat.userName || ""};
  }
  async function explore(chatId, target) {
    var cached = await tavo.variable.get(target.key, "global");
    if (Array.isArray(cached)) return cached;
    if (jobs.has(target.key)) return jobs.get(target.key);
    var job = (async function () {
      var prompt = "只根据这幕正文，给实际在场的每位非玩家角色各写一句符合处境的第一人称心声。排除玩家和只被提到的人，不引入新剧情。只返回 JSON 数组，每项为 {\"name\":\"角色名\",\"text\":\"心声\"}。没有符合条件的角色返回 []。\n玩家：" + target.player + "\n正文：" + target.body;
      var raw = await aozoraTextApi.generate(prompt, function () { return tavo.generate(prompt, {context:false, timeout:60000}); });
      var items = JSON.parse(String(raw).trim().replace(/^```(?:json)?\s*|\s*```$/gi,""));
      if (!Array.isArray(items) || items.some(function (i) { return typeof i?.name !== "string" || !i.name.trim() || typeof i.text !== "string" || !i.text.trim(); })) throw Error("心声格式不完整，请重试");
      items = items.filter(function (i) { return !target.player || i.name.trim() !== target.player; });
      if ((await scene(chatId)).key !== target.key) throw Error("本幕已变化，请重新查看");
      await tavo.variable.set(target.key, items, "global");
      return items;
    })();
    jobs.set(target.key, job);
    try { return await job; } finally { jobs.delete(target.key); }
  }
  return {newsGuide: newsGuide, scene: scene, explore: explore};
})();
