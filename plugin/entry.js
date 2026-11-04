(function () {
  var active = null;
  // One lease for both native actions, including while the panel is hidden or disposed.
  var lease = null;
  var savedKeys = { wish: 'aozoraCompass.longWishV1', intent: 'aozoraCompass.longIntentV1' };
  var modes = {
    short: { name: '即时罗盘', loading: '灵感正在生成中', core: aozoraShortCore, timeout: 90000 },
    long: { name: '长线罗盘', loading: '正在探索故事的不同方向', core: aozoraLongCore, timeout: 180000 }
  };
  function element(tag, text, className) {
    var node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(text, callback, className) {
    var node = element('button', text, className); node.type = 'button'; node.addEventListener('click', callback); return node;
  }
  function notifyBusy() {
    var text = modes[lease.mode].name + '正在探索，请完成后再使用另一种罗盘。';
    if (tavo.utils && typeof tavo.utils.toast === 'function') Promise.resolve(tavo.utils.toast(text)).catch(function () {});
    if (active) { active.show(); active.status(text); }
  }
  function dispose() { if (active) { active.dispose(); active = null; } }
  function open(mode, event) {
    var target = { chatId: String(event.chatId), messageId: String(event.messageId) };
    if (lease && (lease.mode !== mode || lease.target.chatId !== target.chatId || lease.target.messageId !== target.messageId)) { notifyBusy(); return; }
    if (active && active.target.chatId === target.chatId && active.target.messageId === target.messageId) {
      active.mode(mode); active.show(); return;
    }
    dispose();
    var dead = false, view = mode, operation = false, ready = false, wishEdited = false, reveal = false, insets = null, unsubscribe = null;
    var intent = null;
    var states = {
      short: { items: [], previous: [], signature: '', started: false, error: false, status: '', scroll: 0 },
      long: { items: [], previous: [], signature: '', started: false, error: false, status: '', scroll: 0, input: true, wish: '' }
    };
    var dialog = element('dialog', null, 'pc-dialog'); dialog.tabIndex = -1; dialog.setAttribute('aria-labelledby', 'pc-heading');
    var style = element('style'); style.textContent = aozoraCompassStyle; dialog.appendChild(style);
    var header = element('header', null, 'pc-header');
    var mark = element('span', '✦', 'pc-mark'); mark.setAttribute('aria-hidden', 'true');
    var title = element('h1'); title.id = 'pc-heading';
    var hideTop = button('−', hide, 'pc-hide'); hideTop.setAttribute('aria-label', '隐藏罗盘'); hideTop.title = '隐藏后继续生成，完成后自动打开';
    var exportLog = button('导出日志', function(){exportLog.disabled=true;aozoraCompassLog.exportFile().catch(function(){message('日志导出未完成，请重试。',true);}).finally(function(){exportLog.disabled=false;});}, 'pc-log');
    header.append(mark, title, exportLog, hideTop); dialog.appendChild(header);
    var body = element('div', null, 'pc-body asi-dialog-content'); body.setAttribute('data-aozora-story-inspiration',''); dialog.appendChild(body);
    var status = element('p', null, 'pc-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); body.appendChild(status);
    var loading = element('div', null, 'pc-loading');
    loading.innerHTML = "<div class=\"asi-loading\" role=\"status\" aria-live=\"polite\"><div class=\"asi-loading-row\"><span class=\"asi-loading-compass\" aria-hidden=\"true\"><svg class=\"asi-loading-needle\" viewBox=\"0 0 32 32\" fill=\"none\"><path d=\"M16 2v3M30 16h-3M16 30v-3M2 16h3\" stroke=\"#ac99d8\"/><path d=\"m21.5 6.5-2 13-9 6 2-13z\" fill=\"#6e638e\"/><path d=\"m21.5 6.5-9 6 3.5 3.5z\" fill=\"#d1bdfb\"/><path d=\"m21.5 6.5-2 13-3.5-3.5z\" fill=\"#ad8ee4\"/><circle cx=\"16\" cy=\"16\" r=\"1.5\" fill=\"#eee2ff\"/></svg></span><div class=\"asi-loading-copy\"><strong>灵感正在生成中</strong><span>为故事寻找另一种可能</span></div></div><div class=\"asi-loading-footer\"><span class=\"asi-loading-signal\" aria-hidden=\"true\"><i></i><i></i><i></i></span><span>隐藏后继续生成，完成后自动打开</span><span class=\"asi-loading-track\" aria-hidden=\"true\"><i></i></span></div></div>";
    var loadingTitle = loading.querySelector('.asi-loading-copy strong'); body.appendChild(loading);
    var form = element('section', null, 'pc-form');
    form.append(element('h2', '想看到怎样的故事发展？'), element('p', '告诉罗盘你想改变什么、想保留什么，或不想发生什么。只写一句也可以。', 'pc-description'));
    var label = element('label', '故事方向（可选）'); label.htmlFor = 'pc-wish';
    var wish = element('textarea'); wish.id = 'pc-wish'; wish.rows = 5; wish.maxLength = 1200;
    wish.placeholder = '我想看到……\n希望保留……\n不希望出现……';
    wish.addEventListener('input', function () { wishEdited = true; });
    var examples = element('div', null, 'pc-examples');
    var exampleValues = [
      ['人物关系', '我想让两人的关系慢慢更亲近，但保持各自的边界，不要突然表白或强行推进。'],
      ['支线转折', '我想从当前日常引出一条值得追查的支线，逐渐接触新的矛盾；希望由眼前的人和事自然带出来，不要直接跳到新场景。'],
      ['世界变化', '我想看到这个世界逐渐发生变化，让不同人物或势力的诉求浮现；先从身边小事开始，不要立刻安排宏大冲突。']
    ];
    exampleValues.forEach(function(example){examples.appendChild(button(example[0], function(){if(lease||operation||!ready)return;wish.value=example[1];wishEdited=true;}, 'pc-example'));});
    var start = button('开始探索', function () { generate('long'); }, 'pc-start');
    form.append(element('p', '可以先点一个例子，再按你的想法修改：', 'pc-example-hint'), examples, label, wish, start, element('p', '也可以留空：罗盘会结合现有剧情、记忆与世界书，寻找三条能从当下接入的长线方向。', 'pc-hint')); body.appendChild(form);
    var saved = element('div', null, 'pc-intent'); var savedText = element('span');
    var clear = button('清除', clearIntent, 'pc-link'); saved.append(savedText, clear); body.appendChild(saved);
    var options = element('div', null, 'pc-options asi-options'); body.appendChild(options);
    var actions = element('footer', null, 'pc-actions');
    var reroll = button('换一批', function () { generate(view); }, 'pc-reroll');
    var edit = button('调整方向', function () { if (lease || operation) return; states.long.input = true; render(); body.scrollTop = 0; }, 'pc-edit');
    var hideBottom = button('隐藏', hide, 'pc-close'); actions.append(reroll, edit, hideBottom); dialog.appendChild(actions);
    var pendingHint = element('p', '隐藏后继续生成，完成后自动打开', 'pc-pending-hint'); dialog.appendChild(pendingHint);
    document.body.appendChild(dialog);
    function valid() { return !dead && dialog.isConnected; }
    function layout(value) {
      if (value) insets = value;
      if (!valid()) return;
      var top = insets && insets.topBar > 0 ? insets.topBar : 64;
      var bottom = insets && insets.bottomInput > 0 ? insets.bottomInput : 88;
      var available = Math.max(0, window.innerHeight - top - bottom - 16);
      dialog.style.maxHeight = available + 'px';
      var compact = lease && !states[view].items.length && !(view === 'long' && states.long.input);
      dialog.dataset.compact = String(!!compact); dialog.dataset.asiSize = compact ? 'compact' : 'expanded';
      dialog.style.width = 'min(' + (compact ? 350 : 560) + 'px, calc(100vw - 24px))';
      var height = dialog.open ? Math.min(available, dialog.getBoundingClientRect().height) : 0;
      dialog.style.top = Math.round(top + 8 + Math.max(0, (available - height) / 2)) + 'px';
    }
    function onResize() { layout(); }
    if (tavo.ui && typeof tavo.ui.getInsets === 'function') {
      insets = tavo.ui.getInsets();
      if (typeof tavo.ui.onInsetsChanged === 'function') unsubscribe = tavo.ui.onInsetsChanged(layout);
    }
    window.addEventListener('resize', onResize);
    function show() { if (!valid()) return; if (!dialog.open) dialog.showModal(); dialog.focus(); layout(); }
    function hide() { if (lease) reveal = true; if (dialog.open) dialog.close(); }
    dialog.addEventListener('cancel', function (event) { event.preventDefault(); hide(); });
    function message(text, error) { if (!valid()) return; states[view].status = text; states[view].error = !!error; renderStatus(); }
    function renderStatus() {
      if (!valid()) return;
      var state = states[view]; status.textContent = state.status; status.hidden = !state.status || !!lease && !state.items.length;
      status.dataset.error = String(state.error);
    }
    function sync() {
      if (!valid()) return;
      var busy = !!lease || operation;
      start.disabled = busy || !ready; wish.disabled = busy || !ready; examples.querySelectorAll('button').forEach(function(node){node.disabled=busy||!ready;});
      reroll.disabled = busy; edit.disabled = busy; clear.disabled = busy || !ready;
      options.querySelectorAll('button').forEach(function (node) { node.disabled = busy; });
      reroll.textContent = lease ? '探索中…' : states[view].error ? '重试' : '换一批';
      reroll.setAttribute('aria-busy', String(!!lease)); start.setAttribute('aria-busy', String(!!lease));
    }
    function render() {
      if (!valid()) return;
      var state = states[view], isLong = view === 'long', isLoading = !!lease;
      dialog.dataset.mode = view; title.textContent = modes[view].name;
      mark.textContent = isLong ? '✧' : '✦';
      loadingTitle.textContent = modes[view].loading; dialog.dataset.asiPending = String(isLoading);
      loading.hidden = !isLoading;
      form.hidden = !isLong || !state.input || isLoading;
      saved.hidden = !isLong || !intent || isLoading;
      savedText.textContent = intent ? '探索意向：' + intent.title + '（尚未发生）' : '';
      options.hidden = isLong && state.input || !state.items.length;
      options.textContent = '';
      if (!options.hidden) state.items.forEach(function (item, index) { renderCard(item, index, isLong); });
      actions.hidden = !state.items.length && !state.error || isLong && state.input && !state.error;
      reroll.hidden = isLong && state.input;
      edit.hidden = !isLong || state.input;
      pendingHint.hidden = !isLoading;
      renderStatus(); sync(); layout();
    }
    function renderCard(item, index, isLong) {
      var card = element('article', null, 'pc-option asi-option' + (item.direction === '特殊' ? ' asi-option-special' : '')); var heading = element('div', null, 'pc-option-heading');
      var cardTitle = element('h3', item.title, 'asi-title');
      if (item.direction === '特殊') { var badge = element('span', '特殊走向', 'asi-direction'); cardTitle.prepend(badge); }
      heading.appendChild(cardTitle); card.appendChild(heading);
      if (!isLong) {
        card.appendChild(element('p', item.draft, 'pc-draft asi-draft'));
        card.appendChild(copyButton('short', item));
      } else {
        var summary = element('p', item.change, 'pc-draft asi-draft');
        var details = element('div', null, 'pc-details'); details.hidden = index !== 0;
        var toggle = button(details.hidden ? '展开' : '收起', function () { details.hidden = !details.hidden; toggle.textContent = details.hidden ? '展开' : '收起'; toggle.setAttribute('aria-expanded', String(!details.hidden)); layout(); }, 'pc-expand');
        toggle.setAttribute('aria-expanded', String(!details.hidden)); heading.appendChild(toggle); card.appendChild(summary);
        function field(title, text) { var group = element('section', null, 'pc-field'); group.append(element('h4', title), element('p', text)); details.appendChild(group); }
        field('从哪里接上', item.basis);
        field('可能的发展', item.development.join(' → '));
        field('可能的取舍', item.cost);
        field('眼下第一步', item.draft);
        var row = element('div', null, 'pc-card-actions');
        row.append(copyButton('long', item), button('记为探索意向', function () { saveIntent(item); }, 'pc-link'));
        details.appendChild(row); card.appendChild(details);
      }
      options.appendChild(card);
    }
    function copyButton(mode, item) {
      var pick = button('', function () { copy(mode, item); }, 'pc-copy asi-pick');
      pick.append(element('span', '+', 'asi-pick-mark'), element('span', '复制到输入框'));
      return pick;
    }
    async function verify(mode, signature) {
      var current = await modes[mode].core.snapshot(target);
      if (!valid()) throw new Error('当前剧情已变化，请重新打开罗盘。');
      if (signature && signature !== current.signature) throw new Error('剧情已变化，请重新生成。');
    }
    async function generate(mode) {
      if (lease || operation || !valid() || mode === 'long' && !ready) return;
      var state = states[mode], core = modes[mode].core, input = mode === 'long' ? wish.value.trim() : '';
      var currentLease = { mode: mode, target: target }; lease = currentLease; reveal = false;
      state.started = true; state.error = false; state.input = false; state.status = '';
      render();
      try {
        await verify(mode);
        if (mode === 'long') { try { await tavo.variable.set(savedKeys.wish, input, 'chat'); } catch (_) {} }
        if (!valid()) return;
        var packet = await core.prepare(target, input);
        if (!valid()) return;
        var previous = state.signature === packet.signature ? state.previous : [];
        var prompt = mode === 'short' ? core.prompt(packet.context, previous) : core.prompt(packet.context, input, intent, previous);
        var raw = await tavo.generate(prompt, { context: false, timeout: modes[mode].timeout });
        if (!valid()) return;
        await verify(mode, packet.signature);
        var items = core.parse(raw);
        if (state.items.length && state.signature === packet.signature && items.every(function (item) { return state.items.some(function (old) { return old.draft === item.draft; }); })) throw new Error('这一批与上一批重复，请重试。');
        state.items = items; state.signature = packet.signature; state.wish = input;
        state.previous = mode === 'short' ? previous.concat([items.map(function (item) { return { title: item.title, draft: item.draft }; })]).slice(-2) : items.map(function (item) { return { title: item.title, change: item.change }; });
        state.status = mode === 'short' ? '已生成 5 条灵感' + (items.some(function(x){return x.direction === '特殊';}) ? ' · 另有特殊走向' : '') : '已找到 3 个方向';
      } catch (error) {
        if (valid()) { state.error = true; state.status = (error && error.message || '探索未完成，请重试。') + (state.items.length ? ' 上一批结果已保留。' : ''); }
      } finally {
        if (lease === currentLease) lease = null;
        if (valid()) { render(); if (reveal && !dialog.open) { reveal = false; show(); } }
      }
    }
    async function action(mode, task) {
      if (lease || operation || !valid()) return;
      operation = true; sync();
      try { await task(); }
      catch (error) { if (valid()) message(error && error.message || '操作未完成，请重试。', true); }
      finally { operation = false; sync(); }
    }
    function copy(mode, item) {
      return action(mode, async function () {
        await verify(mode, states[mode].signature);
        var input = String(await tavo.input.get() || ''); await verify(mode, states[mode].signature);
        await tavo.input.append((input ? '\n\n' : '') + item.draft);
        if (valid()) {
          message('已填入输入框，可继续修改；尚未发送。');
          hide();
        }
      });
    }
    function saveIntent(item) {
      return action('long', async function () {
        await verify('long', states.long.signature);
        var value = { title: item.title, change: item.change, development: item.development, wish: states.long.wish, status: 'unrealized-player-intent', anchorId: target.messageId };
        await tavo.variable.set(savedKeys.intent, value, 'chat');
        if (valid()) { intent = value; message('已记下探索意向，它尚未成为剧情事实。'); render(); }
      });
    }
    function clearIntent() {
      return action('long', async function () {
        await verify('long'); await tavo.variable.set(savedKeys.intent, null, 'chat');
        if (valid()) { intent = null; message('已清除探索意向。'); render(); }
      });
    }
    function switchMode(next) {
      if (lease && lease.mode !== next || operation) return;
      states[view].scroll = body.scrollTop; view = next;
      render(); body.scrollTop = states[view].scroll;
      if (next === 'short' && !states.short.started) generate('short');
    }
    active = {
      target: target, show: show, mode: switchMode, status: message,
      dispose: function () { dead = true; window.removeEventListener('resize', onResize); if (typeof unsubscribe === 'function') unsubscribe(); dialog.remove(); }
    };
    render(); show();
    if (mode === 'short') generate('short');
    Promise.all([tavo.variable.get(savedKeys.wish, 'chat'), tavo.variable.get(savedKeys.intent, 'chat')]).then(function (values) {
      if (!valid()) return;
      if (!wishEdited && typeof values[0] === 'string') wish.value = values[0].slice(0, 1200);
      if (values[1] && values[1].status === 'unrealized-player-intent' && typeof values[1].title === 'string') intent = values[1];
    }).catch(function () { if (valid() && view === 'long') message('上次意向暂时未能读取，仍可开始探索。'); }).finally(function () { ready = true; if (valid()) render(); });
  }
  tavo.plugin.onLastMessageAction('open-instant', function (event) { open('short', event); });
  tavo.plugin.onLastMessageAction('open-long', function (event) { open('long', event); });
  tavo.plugin.on('chat:closed', dispose);
  tavo.plugin.on('message:changed', dispose);
})();
