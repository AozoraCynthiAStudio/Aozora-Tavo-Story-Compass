var aozoraRoute = (function () {
  var key = "aozoraCompass.activeRoute";
  var historyKey = "aozoraCompass.routeHistory";
  function busy() { return document.documentElement.dataset.aozoraExploration || ""; }
  function acquire(kind) {
    if (busy()) return null;
    document.documentElement.dataset.aozoraExploration = kind;
    return function () { delete document.documentElement.dataset.aozoraExploration; };
  }
  async function read() {
    return await tavo.variable.get(key, "chat");
  }
  async function guidance(chatId) {
    try {
      var before = await tavo.chat.current();
      if (!before || String(before.id) !== String(chatId)) return "";
      var state = await read();
      var after = await tavo.chat.current();
      if (!after || String(after.id) !== String(chatId)) return "";
      var route = state?.route;
      var former = state?.retiredRoute;
      var notes = [];
      if (former) {
        notes.push("已停止的旧长线：" + JSON.stringify(former) +
          "。后续若承接旧线，保留新线明确继承的规则和后果；其余部分停止主动扩张。若过渡仍未完成，将未证实的传闻合理澄清或淡出，已证实的变化可退潮、局部化或保留后果。尊重既成事件；若已退场，不再重新提起。有新线时，在新线展开中顺势消化与当前场景有关的余波，无关的逐渐淡出。无需等旧线结清，也不能假定旧线计划中的事件已经发生或结束。");
      }
      if (route) {
        var pace = route.pace === "慢" ? "近期优先让变化逐步显现，留空间给当下互动。" :
          route.pace === "快" ? "减少重复铺垫，让符合当前条件的机会或后果更早显现。" :
          "节奏跟随场景和互动，有快有慢。";
        notes.push("长线节奏：" + pace + "玩家当下明确要求优先，节奏偏好不授权跳时间或代演。");
        notes.push("已启用长线：" + JSON.stringify({
          title: route.title, change: route.change, basis: route.basis, development: route.development
        }) + "。正文、心声、见闻和短线共享世界基调。沿聊天最新回复自然接续，启用或调整后优先从当前场景可感知的环境、规则与客观后果体现变化。只因启用或调整长线，禁止擅自跳过剧情时间，禁止用长线设想替玩家或任何角色补写未发生的行动、决定、对白或内心；后续阶段须等实际互动和剧情因果推进。以后每一次新增的情节变化都须与已启用路线的世界规则、已发生事件和人物性格相容；无自然关联的日常可照常继续。推进长线时，让同一条规则产生连续、可辨认的后果，通过环境、制度、资源或现象表现变化和代价。路线提供世界变化或可发展的剧情契机。从当前互动逐步显现机会，角色回应和结果留给实际互动，由玩家决定节奏。可用新设背景人物、生物、物件或同一世界远方地域的客观异变来说明规则，保持观察简短。不得把观察对象的遭遇移植给玩家、当前剧情的既有角色及人物卡、世界书的重要角色，也不得把路线举例当作聊天事实或剧情任务。续写前核对核心规律的时间方向、触发条件与已确立后果。危机沿同一因果兑现，通过真正减少的时间、资源或退路呈现紧张；慢性腐朽体现公共资源与保障的逐步退化，重度深渊从已经确认的世界损失或正在显露的结构性风险体现压力，候选中的假设、远方侧写和角色后果不得直接当作当前剧情事实，天堂体现切实新增的可能，常规保留原世界的质感。人物仍按本来的性格生活、选择。少临时叠加新机制或重复播报设定。若从旧线切换，保留已发生的事实。优先沿最新一条剧情消息中现有的地点、天气、物件或状态，让新规则留下轻微可观察的迹象。两条路线可以只共享眼前场景，有依据才建立因果。眼前没有自然落点就照常接续，等后续场景满足条件再显现；不跳时间，不指定角色察觉或反应。玩家当前明确要求优先，可顺势展开其他内容。不替玩家决定，保留失败与开放结局。");
      } else if (former) {
        notes.push("当前没有启用新长线。过渡期间及结束后，沿现有世界书与玩家行动自由推进。");
      }
      return notes.join("\n");
    } catch (_) { return ""; }
  }
  function settingParagraphs(text) {
    text = aozoraLongCore.normalizeSetting(text);
    var paragraphs = text.split(/\r?\n+/).map(function (part) { return part.trim(); }).filter(Boolean);
    if (paragraphs.length > 1 || text.length < 140) return paragraphs;
    var sentences = text.match(/[^。！？!?]+(?:[。！？!?]+[」』”’）】]*|$)/g);
    if (!sentences || sentences.length < 3) return paragraphs;
    var groups = [];
    var current = "";
    sentences.forEach(function (sentence, index) {
      current += sentence;
      if (groups.length < 2 && index < sentences.length - 1 && current.length >= text.length / 3) {
        groups.push(current.trim());
        current = "";
      }
    });
    if (current.trim()) groups.push(current.trim());
    return groups;
  }
  function mount(openShort, fragmentRoot, notify, probe, createCompassShell) {
    var dialog, pending = false;
    var introduced = new Set();
    var style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = "/plugins/com.aozora.plot-inspiration/ui/route.css";
    if (!document.querySelector("link[data-aozora-route-css]")) {
      style.setAttribute("data-aozora-route-css", "");
      document.head.append(style);
    }
    function node(tag, value, className) {
      var el = document.createElement(tag);
      if (value) el.textContent = value;
      if (className) el.className = className;
      return el;
    }
    function button(label, action, className) {
      var el = node("button", label, className);
      el.type = "button";
      el.addEventListener("click", action);
      return el;
    }
    var noticeTimer;
    function report(error, root) {
      clearTimeout(noticeTimer);
      var status = root.querySelector("[role=status]");
      if (!status) {
        status = node("span", "", "acr-inline-status");
        status.setAttribute("role", "status");
        root.append(status);
      }
      status.textContent = String(error?.message || error).slice(0, 80);
      noticeTimer = setTimeout(function () { status.remove(); }, 3600);
    }
    function startShort(root) {
      if (busy() === "long" || document.querySelector(".acr-dialog[open]")) return;
      try { Promise.resolve(openShort()).catch(function (error) { report(error, root); }); }
      catch (error) { report(error, root); }
    }
    var cardUpdates = new WeakMap();
    async function update(root, committed) {
      var token = {};
      cardUpdates.set(root, token);
      root.dataset.mounted = "true";
      root.querySelector("[data-route-action=long]")?.addEventListener("click", function () { if (busy() !== "short") show().catch(function (error) { report(error, root); }); });
      root.querySelector("[data-route-action=short]")?.addEventListener("click", function () { startShort(root); });

      try {
        var chat = await tavo.chat.current();
        if (!chat) { delete root.dataset.mounted; return; }
        var chatId = String(chat.id);
        var state = committed?.chatId === chatId ? committed.state : (await read() || {});
        if (!root.isConnected || String((await tavo.chat.current())?.id) !== chatId || cardUpdates.get(root) !== token) return;
        root.classList.remove("acr-invite");
        root.classList.add("acr-scene-card");
        var primary = button(state.route ? "长线 · " + state.route.title + " ›" : "设置长线 ›", function () {
          show().catch(function (error) { report(error, root); });
        }, "acr-link");
        if (state.route) primary.title = state.route.title;
        else {
          primary.replaceChildren(node("span", "设置长线"), node("span", "探索另一种世界走向", "acr-long-hint"), node("span", "›", "acr-entry-chevron"));
        }
        var tools = node("div", "", "acr-scene-tools");
        tools.append(primary, aozoraTextApi.gear());
        var scene = await aozoraJournalUI.sceneCard(chatId);
        if (!root.isConnected || cardUpdates.get(root) !== token) return;
        root.replaceChildren(scene, tools);
        root.hidden = false;
        if (probe) probe("chat-card-ready");
      } catch (error) {
        report(error, root);
        aozoraCompassLog.log("route.entry.failed", aozoraCompassLog.error(error));
      }
    }
    function refresh(committed) {
      if (notify) notify(committed);
      if (fragmentRoot) { if (fragmentRoot.isConnected) update(fragmentRoot, committed); return; }
      document.querySelectorAll("[data-aozora-route]").forEach(function (root) { update(root, committed); });
    }
    function scan() {
      document.querySelectorAll("[data-aozora-route]:not([data-mounted])").forEach(update);
    }
    async function show() {
      if (dialog?.open) return;
      if (busy() === "short") throw new Error("短线正在探索，请稍后。");
      var chat = await tavo.chat.current();
      if (!chat || dialog?.open) return;
      var state = await read() || {};
      var currentChat = await tavo.chat.current();
      if (String(currentChat?.id) !== String(chat.id) || busy() === "short" ||
          document.querySelector(".asi-native-dialog[open], .acr-dialog[open]")) return;
      var target = { chatId: String(chat.id) };
      var existing = Array.from(document.querySelectorAll("dialog[data-aozora-route-chat]")).find(function (el) { return el.dataset.aozoraRouteChat === target.chatId; });
      if (existing?.isConnected) {
        if (!existing.open) {
          existing.showModal();
          existing.dispatchEvent(new Event("aozora-long-reopened"));
        }
        return;
      }
      var panel = node("dialog", "", "acr-dialog");
      dialog = panel;
      panel.dataset.aozoraRouteChat = target.chatId;
      var title = node("h2", "故事长线");
      title.tabIndex = -1;
      title.setAttribute("autofocus", "");
      var header = node("header");
      var close = button("隐藏", function () { panel.close(); }, "acr-quiet");
      header.append(title, aozoraTextApi.gear());
      var footer = node("footer", "", "acr-footer");
      var body = node("div", "", "acr-body");
      var status = node("p", "", "acr-status");
      status.setAttribute("role", "status");
      var pagination = node("nav", "", "acr-pagination");
      pagination.hidden = true;
      var routeStatus = node("div", "", "acr-manage");
      routeStatus.hidden = true;
      panel.append(header, routeStatus, body, pagination, footer, status);
      document.body.append(panel);
      var insets = tavo.ui?.getInsets?.();
      if (Number(insets?.topBar) > 0) panel.style.setProperty("--acr-host-top", Number(insets.topBar) + "px");
      if (Number(insets?.bottomSafe) > 0) panel.style.setProperty("--acr-host-bottom", Number(insets.bottomSafe) + "px");
      panel.showModal();
      if (probe) probe("long-dialog-open");

      var wish = node("textarea");
      wish.rows = 6;
      wish.maxLength = 600;
      wish.placeholder = "例如：接着木屋修缮后的生活，慢一点";
      var label = node("label", "想让故事往哪里发展？");
      wish.id = "acr-wish";
      label.htmlFor = wish.id;
      var history = [];
      try {
        var saved = await tavo.variable.get(historyKey, "chat");
        if (Array.isArray(saved)) history = saved;
      } catch (_) { /* New chats have no saved candidates. */ }
      if (!panel.isConnected || String((await tavo.chat.current())?.id) !== target.chatId) { panel.remove(); return; }
      var draft = history[0];
      var seedRound = history.length;
      var bookCache = {};
      wish.value = draft?.wish || "";
      async function save(route) {
        if (pending || !panel.open) return;
        pending = true;
        try {
          var now = await tavo.chat.current();
          if (!panel.open || String(now?.id) !== target.chatId) return;
          var current = await read();
          if (!panel.open || String((await tavo.chat.current())?.id) !== target.chatId) return;
          var retiredRoute = current?.route && current.route.title !== route?.title
            ? { title: current.route.title, change: current.route.change }
            : current?.retiredRoute;
          if (retiredRoute?.title === route?.title) retiredRoute = undefined;
          var next = { dismissed: true, route: route, retiredRoute: retiredRoute || null };
          await tavo.variable.set(key, next, "chat");
          state = next;
          refresh({ chatId: target.chatId, state: next });
          if (panel.open) panel.close();
          panel.remove();
          if (dialog === panel) dialog = null;
        } catch (_) { status.textContent = "保存失败，请重试。"; }
        finally { pending = false; }
      }
      function manage() {
        var name = state.route?.title;
        var current = node("span", "当前长线：暂未设定", "acr-route-empty");
        if (state.route) {
          current = button("", function () {
            if (!pending && state.route) detail(state.route, body.scrollTop, true);
          }, "acr-route-current");
          current.append(node("span", "当前长线：" + (name || "未命名路线")), node("span", "查看详情 ›", "acr-route-detail-link"));
          if (name) current.title = name;
        }
        var stop = button("", function () {
          if (!pending && state.route) showConfirmation("取消", "当前长线", function () { return save(null); }, stop);
        }, "acr-stop");
        var compass = node("span", "🧭", "acr-stop-icon");
        compass.setAttribute("aria-hidden", "true");
        stop.append(node("span", "不想继续？"), node("strong", "取消此路径"), compass);
        routeStatus.replaceChildren(current);
        if (state.route) routeStatus.append(stop);
        routeStatus.hidden = false;
      }
      var page = 0;
      var hiddenView = false;
      var candidatePage = 0;
      var view = "input";
      function input() {
        view = "input";
        pagination.hidden = true;
        title.textContent = "设定长线方向";
        body.replaceChildren();
        manage();
        body.append(node("p", "长线给故事一个可以继续发展的方向。启用后照常聊天，世界变化或剧情契机会随互动逐渐显现。", "acr-hint acr-intro"), label, wish, node("p", "留空则从丰富的内置题材库中自由探索。", "acr-hint"), node("p", "想让新世界更真实、完整？建议补充相关世界书。", "acr-hint"));
        footer.replaceChildren(close);
        if (history.length) footer.append(button("返回路线", results));
        footer.append(button("开始探索", generate, "acr-primary"));
      }

      function candidates() {
        return history.flatMap(function (batch) { return batch.routes || []; }).filter(function (route) { return typeof route?.change === "string" && route.change.trim(); });
      }
      var batchSelection = null;
      function protectsActive(route) {
        return state.route?.title === route.title && state.route.change === route.change;
      }
      function showConfirmation(label, target, action, trigger) {
        var confirmation = node("dialog", "", "acr-confirm-dialog");
        var heading = node("h3", label + target + "？");
        heading.id = "acr-confirm-title";
        confirmation.setAttribute("aria-labelledby", heading.id);
        var description = node("p", label === "删除" ? "路线将从列表移除，删除后无法恢复。" :
          label === "屏蔽" ? "路线将移到已屏蔽列表，之后可以解除。" :
          label === "取消" ? "当前长线将停止引导，已发生的剧情会保留。" : "路线将移回候选列表。");
        description.id = "acr-confirm-description";
        confirmation.setAttribute("aria-describedby", description.id);
        var actions = node("div", "", "acr-confirm-actions");
        var cancel = button(label === "取消" ? "保留长线" : "取消", function () { confirmation.close(); });
        cancel.autofocus = true;
        var confirm = button("确认" + label, function () {
          confirmation.close();
          return action();
        }, label === "删除" ? "acr-confirm-danger" : "acr-confirm-primary");
        actions.append(cancel, confirm);
        confirmation.append(heading, description, actions);
        confirmation.addEventListener("close", function () {
          confirmation.remove();
          if (trigger.isConnected) trigger.focus({ preventScroll: true });
        });
        panel.append(confirmation);
        confirmation.showModal();
      }
      function confirmAction(label, describe, action) {
        var control = button(label, function () {
          if (pending || control.disabled) return;
          showConfirmation(label, describe(), action, control);
        });
        return control;
      }
      function beginBatch() {
        if (pending) return;
        batchSelection = new Set();
        results();
      }
      function results() {
        view = "list";
        title.textContent = batchSelection ? (hiddenView ? "管理已屏蔽路线" : "批量管理") : hiddenView ? "已屏蔽路线" : "长线方向";
        body.replaceChildren();
        routeStatus.hidden = hiddenView || Boolean(batchSelection);
        if (!hiddenView && !batchSelection) manage();
        var routes = aozoraLongCore.uniqueRoutes(candidates().filter(function (route) { return Boolean(route.disliked) === hiddenView; }));
        var pages = Math.max(1, Math.ceil(routes.length / 5));
        page = Math.min(page, pages - 1);
        var controls = node("div", "", batchSelection ? "acr-batch acr-batch-summary" : "acr-batch");
        var selectAll, selectable = new Map();
        if (batchSelection) {
          controls.append(node("span", "已选 " + batchSelection.size + " 条", "acr-selection-count"));
          controls.firstChild.setAttribute("aria-live", "polite");
          var selectAllLabel = node("label", "", "acr-batch-select-all");
          selectAll = node("input");
          selectAll.type = "checkbox";
          selectAllLabel.append(selectAll, node("span", "全选"));
          controls.append(selectAllLabel);
          selectAll.addEventListener("change", function () {
            if (!pending) {
              batchSelection.clear();
              selectable.forEach(function (checkbox, route) {
                checkbox.checked = selectAll.checked;
                if (selectAll.checked) batchSelection.add(route);
              });
            }
            updateSelectionActions();
          });
        } else if (!hiddenView) {
          controls.append(node("span", "候选路线"), button("已屏蔽路线 ›", function () {
            candidatePage = page;
            hiddenView = true;
            page = 0;
            results();
          }, "acr-filter"));
        }
        var list = node("div", "", "acr-route-list");
        function updateSelectionActions() {
          controls.firstChild.textContent = "已选 " + batchSelection.size + " 条";
          shield.disabled = removeSelected.disabled = !batchSelection.size;
          selectAll.checked = selectable.size > 0 && batchSelection.size === selectable.size;
          selectAll.indeterminate = batchSelection.size > 0 && !selectAll.checked;
          selectAll.disabled = !selectable.size;
        }
        var shield, removeSelected;
        var visibleRoutes = batchSelection ? routes : routes.slice(page * 5, page * 5 + 5);
        visibleRoutes.forEach(function (route) {
          var row = batchSelection ? node("label", "", "acr-route-row acr-batch-row") :
            button("", function () { detail(route, body.scrollTop, false); }, "acr-route-row");
          if (batchSelection) {
            var checkbox = node("input");
            checkbox.type = "checkbox";
            checkbox.checked = batchSelection.has(route);
            checkbox.disabled = protectsActive(route);
            if (!checkbox.disabled) selectable.set(route, checkbox);
            checkbox.addEventListener("change", function () {
              if (pending) { checkbox.checked = batchSelection.has(route); return; }
              if (checkbox.checked) batchSelection.add(route);
              else batchSelection.delete(route);
              updateSelectionActions();
            });
            row.append(checkbox);
          }
          row.append(node("span", route.title, "acr-row-title"));
          if (route.kind) {
            var badge = node("small", route.kind, "acr-kind");
            badge.dataset.kind = route.kind;
            row.append(badge);
          }
          if (!batchSelection) row.append(node("span", "›", "acr-chevron"));
          list.append(row);
        });
        body.append(controls, routes.length ? list : node("p", hiddenView ? "暂无已屏蔽路线。" : "暂无候选路线。", "acr-hint"));
        pagination.hidden = Boolean(batchSelection) || pages <= 1;
        if (!pagination.hidden) {
          var prev = button("‹ 上一页", function () { if (!pending) { page--; results(); } });
          var next = button("下一页 ›", function () { if (!pending) { page++; results(); } });
          prev.disabled = page === 0;
          next.disabled = page + 1 === pages;
          pagination.replaceChildren(prev, node("span", (page + 1) + " / " + pages), next);
        }
        if (batchSelection) {
          var cancel = button("取消", function () {
            if (pending) return;
            batchSelection = null;
            status.textContent = "";
            results();
          }, "acr-quiet");
          var describeSelection = function () { return "所选 " + batchSelection.size + " 条路线"; };
          shield = confirmAction(hiddenView ? "解除屏蔽" : "屏蔽", describeSelection, function () {
            return updateCandidates(batchSelection, false, true);
          });
          removeSelected = confirmAction("删除", describeSelection, function () {
            return updateCandidates(batchSelection, true, true);
          });
          footer.replaceChildren(cancel, shield, removeSelected);
          updateSelectionActions();
        } else if (hiddenView) {
          footer.replaceChildren(button("返回", function () {
            hiddenView = false;
            page = candidatePage;
            results();
          }, "acr-quiet"));
          var manageHidden = button("批量管理", beginBatch);
          manageHidden.disabled = !routes.length;
          footer.append(manageHidden);
        } else {
          footer.replaceChildren(close, button("调整要求", input), button("批量管理", beginBatch), button("再探索", generate, "acr-reroll"));
        }
        body.scrollTop = 0;
      }
      function updateCandidate(route, remove) {
        return updateCandidates(new Set([route]), remove, false);
      }
      async function updateCandidates(selection, remove, bulk) {
        if (pending || !panel.open) return;
        pending = true;
        var selected = new Set(selection);
        try {
          if (String((await tavo.chat.current())?.id) !== target.chatId || !panel.open) return;
          var updated = history.map(function (batch) {
            var removed = batch.removed || [];
            var remaining = batch.routes.flatMap(function (item) {
              if (!selected.has(item) || (bulk && (remove || !hiddenView) && protectsActive(item))) return [item];
              if (!remove) return [Object.assign({}, item, { disliked: bulk ? !hiddenView : !item.disliked })];
              removed = removed.concat({ title: item.title, change: item.change, basis: item.basis });
              return [];
            });
            return Object.assign({}, batch, { routes: remaining, removed: removed });
          });
          await tavo.variable.set(historyKey, updated, "chat");
          history = updated;
          if (bulk) batchSelection = null;
          status.textContent = "";
          if (panel.isConnected && panel.open) results();
        } catch (_) { status.textContent = "保存失败，请重试。"; }
        finally { pending = false; }
      }
      function detail(route, listScroll, active, origin = view, selectedPace = route.pace || "自然") {
        view = "detail";
        pagination.hidden = true;
        title.textContent = route.title;
        routeStatus.hidden = true;
        var edit = button("编辑世界设定", function () {
          if (pending) return;
          var label = node("label", "世界设定");
          label.htmlFor = "acr-route-change";
          var editor = node("textarea");
          editor.id = label.htmlFor;
          editor.className = "acr-setting-editor";
          editor.value = aozoraLongCore.normalizeSetting(route.change);
          var submit = button("保存", async function () {
            var change = aozoraLongCore.normalizeSetting(editor.value).trim();
            if (!change || pending || !panel.open) return;
            if (change === route.change) { detail(route, listScroll, active, origin, selectedPace); return; }
            var updated = Object.assign({}, route, { change: change });
            delete updated.basis;
            delete updated.development;
            delete updated.cost;
            pending = true;
            submit.disabled = cancel.disabled = editor.disabled = true;
            status.textContent = "";
            try {
              var current = active ? await read() : null;
              if (!panel.isConnected || !panel.open || String((await tavo.chat.current())?.id) !== target.chatId) return;
              if (active) {
                if (current?.route?.title !== route.title || current.route.change !== route.change) {
                  status.textContent = "当前路线已变化，请返回后重新打开。";
                  return;
                }
                var next = Object.assign({}, current, { route: updated });
                await tavo.variable.set(key, next, "chat");
                state = next;
                refresh();
              } else {
                var nextHistory = history.map(function (batch) {
                  return Object.assign({}, batch, { routes: batch.routes.map(function (item) {
                    return item === route ? updated : item;
                  }) });
                });
                await tavo.variable.set(historyKey, nextHistory, "chat");
                history = nextHistory;

              }
              if (panel.isConnected && panel.open) detail(updated, listScroll, active, origin, selectedPace);
            } catch (_) {
              status.textContent = "保存失败，请重试。";
            } finally {
              pending = false;
              cancel.disabled = editor.disabled = false;
              submit.disabled = !editor.value.trim();
            }
          }, "acr-primary");
          var cancel = button("取消", function () {
            status.textContent = "";
            detail(route, listScroll, active, origin, selectedPace);
          }, "acr-quiet");
          editor.addEventListener("input", function () { submit.disabled = !editor.value.trim(); });
          var editorFrame = node("div", "", "acr-setting-frame");
          editorFrame.append(editor);
          body.replaceChildren(label, editorFrame);
          footer.replaceChildren(cancel, submit);
          cancel.focus({ preventScroll: true });
        }, "acr-edit-route");
        var paceControls = node("div", "", "acr-pace");
        paceControls.setAttribute("role", "group");
        paceControls.setAttribute("aria-label", "长线节奏");
        var paceOptions = [["慢", "徐徐展开"], ["自然", "自然发展"], ["快", "快速推进"]];
        function showPace() {
          paceOptions.forEach(function (option, index) {
            paceControls.children[index].setAttribute("aria-pressed", String(option[0] === selectedPace));
          });
        }
        paceOptions.forEach(function (option) {
          var pace = option[0];
          var optionButton = button(option[1], async function () {
            if (pending || !panel.open || selectedPace === pace) return;
            if (!active) {
              selectedPace = pace;
              showPace();
              return;
            }
            pending = true;
            status.textContent = "";
            try {
              var current = await read();
              if (String((await tavo.chat.current())?.id) !== target.chatId || !panel.open) return;
              if (current?.route?.title !== route.title || current.route.change !== route.change) {
                status.textContent = "当前路线已变化，请返回后重新打开。";
                return;
              }
              var updated = Object.assign({}, current.route, { pace: pace });
              var next = Object.assign({}, current, { route: updated });
              await tavo.variable.set(key, next, "chat");
              state = next;
              route = updated;
              selectedPace = pace;
              showPace();
            } catch (_) {
              status.textContent = "节奏保存失败，请重试。";
            } finally {
              pending = false;
            }
          }, "acr-filter");
          optionButton.dataset.pace = pace;
          paceControls.append(optionButton);
        });
        showPace();
        body.replaceChildren(paceControls, ...settingParagraphs(route.change).map(function (part) { return node("p", part, "acr-story"); }));
        var actions;
        if (!active) {
          var describeRoute = function () { return "这条路线"; };
          actions = [
            confirmAction(route.disliked ? "解除屏蔽" : "屏蔽", describeRoute, function () { return updateCandidate(route, false); }),
            confirmAction("删除", describeRoute, function () { return updateCandidate(route, true); })
          ];
        }
        var back = button("返回路线", function () {
          if (pending) return;
          if (origin === "input") input();
          else results();
          body.scrollTop = listScroll;
        }, "acr-quiet");
        back.textContent = "返回";
        footer.replaceChildren(edit, back);
        if (active) footer.append(close);
        if (actions) {
          var enable = button("启用", function () { save(Object.assign({}, route, { pace: selectedPace })); }, "acr-primary");
          enable.disabled = !route.change;
          footer.append(...actions, enable);
        }
        body.scrollTop = 0;
        back.focus({ preventScroll: true });
      }
      function restoreRouteShell() {
        panel.classList.remove("asi-native-dialog");
        panel.classList.add("acr-dialog");
        delete panel.dataset.asiSize;
        delete panel.dataset.asiPending;
        delete panel.dataset.asiRouteMode;
        delete panel.dataset.asiRouteError;
        panel.style.removeProperty("top");
        panel.style.removeProperty("max-height");
        panel.replaceChildren(header, routeStatus, body, pagination, footer, status);
      }
      var loadingShell;
      function exploration(message, origin) {
        if (!message) {
          view = "exploration";
          panel.classList.remove("acr-dialog");
          panel.classList.add("asi-native-dialog");
          panel.dataset.asiSize = "compact";
          panel.dataset.asiPending = "true";
          panel.dataset.asiRouteMode = "long";
          panel.replaceChildren();
          var shell = createCompassShell(panel, "长线探索");
          shell.content.querySelector(".asi-loading-copy strong").textContent = "正在探索世界的走向";
          shell.content.querySelector(".asi-loading-copy > span").textContent = "为未来的故事寻找五种可能";
          loadingShell = shell;
          delete panel.dataset.asiRouteError;
          shell.close.addEventListener("click", function () { panel.close(); });
          var top = Number(tavo.ui?.getInsets?.()?.topBar) || 64;
          var available = Math.max(0, (window.innerHeight || document.documentElement.clientHeight) - top - 40);
          panel.style.maxHeight = available + "px";
          var height = Math.min(available, panel.getBoundingClientRect().height);
          panel.style.top = Math.round(top + 8 + (available - height) * 0.40) + "px";
          shell.close.focus({ preventScroll: true });
          return;
        }
        panel.dataset.asiRouteError = "true";
        var copy = loadingShell.content.querySelector(".asi-loading-copy");
        var detail = node("span", message);
        detail.tabIndex = 0;
        copy.replaceChildren(node("strong", "探索未完成"), detail);
        copy.setAttribute("role", "alert");
        var actions = node("div", "", "acr-exploration-actions");
        actions.append(button("返回", function () {
          restoreRouteShell();
          origin();
        }, "asi-loading-hide"), button("重试", generate, "asi-loading-hide"));
        loadingShell.close.replaceWith(actions);
        loadingShell.content.querySelector(".asi-loading-footer").hidden = true;
      }
      var exploreOrigin;
      async function generate() {
        if (pending || !panel.open) return;
        var release = acquire("long");
        if (!release) { status.textContent = "短线正在探索，请稍后。"; return; }
        pending = true;
        if (view !== "exploration") exploreOrigin = view === "input" ? input : results;
        var origin = exploreOrigin;
        exploration("", origin);
        status.textContent = "";
        try {
          var requestWish = wish.value.trim();
          var disliked = candidates().filter(function (route) { return route.disliked; }).map(function (route) {
            return { title: route.title, mechanism: route.development?.[0]?.slice(0, 100) || route.change.slice(0, 100) };
          });
          var explored = candidates();
          var deleted = history.filter(function (batch) { return batch.removed?.length; });
          var previous = aozoraLongCore.uniqueRoutes(explored).slice(0, 10).map(function (route) {
            return { title: route.title, change: (route.basis || route.change || "").slice(0, 100) };
          });
          deleted.flatMap(function (batch) { return batch.removed; }).slice(0, 5).forEach(function (route) {
            previous.push({ title: route.title, change: (route.basis || route.change || "").slice(0, 100), 已删除: true });
          });
          var deprioritizedSeeds = deleted.flatMap(function (batch) { return batch.seedKeys || []; });
          var packet = await aozoraLongCore.prepare({ chatId: target.chatId, bookCache: bookCache }, requestWish, previous, disliked, state.route, seedRound++, deprioritizedSeeds);
          if (!panel.isConnected) return;
          var request = packet.request;
          var raw = await aozoraTextApi.generate(request, function () { return tavo.generate(request, { context: false, timeout: 0 }); });
          if (!panel.isConnected) return;
          var current = await aozoraLongCore.snapshot({ chatId: target.chatId });
          if (!panel.isConnected) return;
          if (current.anchorId !== packet.anchorId || current.signature !== packet.signature) throw new Error("剧情已经变化，点重试可基于最新回复探索。");
          var parsed = aozoraLongCore.parse(raw, requestWish, explored, packet.protection);
          var routes = parsed.routes;

          status.textContent = "";
          history = [{ wish: requestWish, routes: routes, seedKeys: packet.seedKeys }, ...history];
          page = 0;
          hiddenView = false;
          restoreRouteShell();
          results();
          try { await tavo.variable.set(historyKey, history, "chat"); }
          catch (_) { status.textContent = "候选已生成，保存失败。本次打开期间仍可查看。"; }
          if (parsed.partial && panel.isConnected) {
            var message = parsed.missing.length ? "本轮缺 " + parsed.missing.join("、") + "，已显示可用路线。" : "部分候选无效，已显示可用路线。";
            var notice = node("div", message, "acr-partial-notice");
            notice.setAttribute("role", "status");
            panel.append(notice);
            setTimeout(function () { notice.remove(); }, 2500);
          }
        } catch (error) {
          if (panel.isConnected) exploration(error.message || "探索失败，请重试。", origin);
        }
        finally {
          release();
          pending = false;
          if (panel.isConnected && !panel.open && String((await Promise.resolve().then(function () { return tavo.chat.current(); }).catch(function () { return null; }))?.id) === target.chatId &&
              panel.isConnected && !panel.open && !document.querySelector("dialog[open]")) panel.showModal();
        }
      }
      panel.addEventListener("aozora-long-reopened", function () {
        if (!pending && state.route) detail(state.route, 0, true, "results");
      });
      if (state.route) detail(state.route, 0, true, "results");
      else if (draft?.routes) results();
      else input();
    }
    function close() { if (dialog?.open) dialog.close(); dialog?.remove(); dialog = null; }
    if (fragmentRoot) {
      update(fragmentRoot);
      show.refreshCard = refresh;
      return show;
    }
    document.addEventListener("aozora-route-mounted", function (event) {
      var root = event.detail;
      if (root?.isConnected && root.matches("[data-aozora-route]") && !root.dataset.mounted) update(root);
    });
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    tavo.plugin.on("chat:closed", close);
    tavo.plugin.on("message:changed", function (event) {
      if (["added", "deleted", "updated"].includes(event.change)) close();
    });
    scan();
    return show;
  }
  async function dismissInvite() {
    var chat = await tavo.chat.current();
    if (!chat) throw new Error("当前聊天未就绪");
    var state = await read() || {};
    if (String((await tavo.chat.current())?.id) !== String(chat.id)) throw new Error("聊天已切换");
    await tavo.variable.set(key, Object.assign({}, state, { dismissed: true }), "chat");
  }
  return { guidance: guidance, mount: mount, read: read, dismissInvite: dismissInvite, acquire: acquire, busy: busy };
})();
