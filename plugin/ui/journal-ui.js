var aozoraJournalUI = (function () {
  function element(tag, text, className) {
    var node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function fold(title, entries, render, hint) {
    var details = element("details", "", "acr-scene-fold");
    var summary = element("summary", title);
    if (hint) summary.append(element("span", hint, "acr-scene-hint"));
    summary.append(element("span", entries.length + " 条", "acr-scene-count"));
    var body = element("div", "", "acr-scene-items");
    entries.forEach(function (entry) { body.append(render(entry)); });
    details.append(summary, body);
    return details;
  }
   function isSpecialLabel(value) {
     var label = value.replace(/^[\[【（(]|[\]】）)]$/g, "").trim()
       .replace(/^(?:类型|分类|方向|路线|type|kind|direction)\s*[:：=]\s*/i, "");
     return /^(?:special|(?:特殊|出格)(?:短线|分支|走向|路线|选项)?)$/iu.test(label);
   }

  async function sceneCard(chatId) {
    var fragment = document.createDocumentFragment();
    var [chat, messages] = await Promise.all([tavo.chat.current(), tavo.message.find([])]);
    if (String(chat?.id) !== String(chatId)) return fragment;
    var latest = messages.filter(function (message) { return message.role === "assistant" || message.role === "character"; })
      .sort(function (a, b) { return (a.index || 0) - (b.index || 0); }).at(-1);
    var block = String(latest?.content || "").match(/<!--aozora-short\s+([\s\S]*?)-->/i)?.[1] || "";
    var news = [], thoughts = [], ordinary = [], special = [];
    var seen = new Set();
    block.split(/\r?\n/).forEach(function (line) {
      var [kind, title, ...rest] = line.split(/[｜|]/).map(function (part) { return part.trim(); });
      if (!title || seen.has(line.trim())) return;
      seen.add(line.trim());
      var detail = rest.join("｜");
      if (kind === "见闻" && detail) news.push({title: title, detail: detail});
      if (kind === "心声" && detail && title !== chat.persona?.name) thoughts.push({title: title, detail: detail});
      if (kind === "短线" && detail && isSpecialLabel(title)) special.push(detail);
      else if (kind === "短线") ordinary.push([title, ...rest].join("｜"));
      else if (isSpecialLabel(kind)) special.push(detail && isSpecialLabel(title) ? detail : [title, ...rest].join("｜"));

    });
    function passage(entry) {
      var row = element("div", "", "acr-scene-passage");
      row.append(element("strong", entry.title), element("p", entry.detail));
      return row;
    }
    if (news.length) {
      var section = element("section", "", "acr-scene-news");
      section.append(element("h3", "周边见闻", "acr-scene-news-title"), ...news.map(passage));
      fragment.append(section);
    }
    if (thoughts.length) fragment.append(fold("本幕心声", thoughts, passage));
    var candidates = ordinary.slice(0, 4).map(function (text) { return {text: text}; });
    if (special.length) candidates.push({text: special[0], special: true});
    if (candidates.length) fragment.append(fold("短线建议", candidates, function (entry) {
      var item = element("button", "", "acr-scene-choice" + (entry.special ? " is-special" : ""));
      item.type = "button";
      if (entry.special) item.append(element("span", "特殊", "acr-scene-special"));
      item.append(element("span", entry.text));
      item.addEventListener("click", async function () {
        item.disabled = true;
        try {
          if (String((await tavo.chat.current())?.id) !== String(chatId)) throw Error("聊天已切换");
          await tavo.input.append(entry.text);
          item.classList.add("is-filled");
          setTimeout(function () { item.classList.remove("is-filled"); }, 360);
        } catch (_) { /* The suggestion stays available to retry. */ }
        finally { item.disabled = false; }
      });
      return item;
    }, "点击填入输入框"));
    return fragment;
  }
  return { sceneCard: sceneCard };
})();
