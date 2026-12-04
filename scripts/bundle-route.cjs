const fs = require('node:fs');
const path = require('node:path');
const plugin = path.join(__dirname, '../plugin');
const read = name => fs.readFileSync(path.join(plugin, name), 'utf8').replace(/^\uFEFF/, '');
const entry = read('entry.js');
const runtimeSources = ["diagnostics.js","dark-seeds.js","heaven-seeds.js","long-core.js","text-api.js","route.js","journal.js","entry.js"];
fs.writeFileSync(path.join(plugin, 'runtime-entry.js'), runtimeSources.map(read).join('\n;\n'));
const start = entry.indexOf('  function register(');
const end = entry.indexOf('  function initialize(', start);
const close = entry.lastIndexOf('})();');
if (start < 0 || end < start || close < end) throw new Error('Compass entry layout changed');
// Chat-level UI uses the scoped Tavo API and owns both panels.
const fragment = entry.slice(0, start) + entry.slice(end, close) + `
  var anchor = null;
  var card = null;
  var refreshCard = null;
  var sceneReady = false;
  var selector = '[data-tavo-plugin-fragment-host][data-tavo-plugin="com.aozora.plot-inspiration"][data-tavo-fragment="story-route-tail"]';
  function report(state, element) {
    Promise.resolve().then(function () {
      return tavo.variable.set("aozoraCompassHostProbe", {
        state: state, visible: !!element && element.getBoundingClientRect().height > 0, at: Date.now()
      }, "global");
    }).catch(function () {});
  }
  function placeCard() {
    var hosts = document.querySelectorAll(selector);
    var next = hosts[hosts.length - 1] || null;
    if (next === anchor && (!next || card?.isConnected)) return;
    if (card) {
      card.remove();
    }
    card = null;
    anchor = next;
    if (!next) return;
    next.hidden = true;
    next.style.setProperty("display", "none", "important");
    if (!sceneReady) return;
    card = document.createElement("div");
    card.setAttribute("data-aozora-route", "");
    card.hidden = true;
    next.insertAdjacentElement("afterend", card);
    refreshCard = aozoraRoute.mount(function () {
      report("short-click-in-chat", card);
      return runAction(null, "story-route");
    }, card, null, function (state) { report(state, card); }, createCompassShell).refreshCard;
  }
  tavo.plugin.on("compass-scene-state", function (state) {
    sceneReady = state.ready === true;
    if (!sceneReady) {
      card?.remove();
      card = null;
      refreshCard = null;
      return;
    }
    if (card?.isConnected) refreshCard?.();
    else placeCard();
  });
  tavo.plugin.emit("compass-scene-request", {});
  report("chat-fragment-ready");
  new MutationObserver(placeCard).observe(document.body, { childList: true, subtree: true });
  placeCard();
})();
`;
fs.writeFileSync(path.join(plugin, 'ui/route-chat.js'),
  ['diagnostics.js', 'dark-seeds.js', 'heaven-seeds.js', 'long-core.js', 'text-api.js', 'journal.js', 'ui/journal-ui.js', 'route.js'].map(read).join('\n') + '\n' + fragment);
