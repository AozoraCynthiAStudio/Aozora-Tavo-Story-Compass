var aozoraTextApi = (function () {
  var key = "aozoraCompass.textApi";
  async function read() {
    return (await tavo.variable.get(key, "global")) || { mode: "tavo" };
  }
  function endpoint(value, token) {
    var url;
    try { url = new URL(value); } catch (_) { throw new Error("请填写完整的 API 地址。"); }
    var local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.username || url.password || url.search || url.hash ||
        (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
      throw new Error("API 地址须使用 HTTPS，本机服务可用 HTTP。");
    }
    var path = url.pathname.replace(/\/+$/, "");
    var explicitOpenAi = path.endsWith("/chat/completions");
    var explicitClaude = path.endsWith("/messages");
    var claude = explicitClaude || (!explicitOpenAi &&
      (url.hostname === "api.anthropic.com" || /^sk-ant-/.test(token || "")));
    var suffix = claude ? "/messages" : "/chat/completions";
    url.pathname = path.endsWith(suffix) ? path : (path || "/v1") + suffix;
    return { url: url.href, claude: claude };
  }
  async function direct(config, prompt, timeout) {
    var target = endpoint(config.address, config.token);
    if (!config.model) throw new Error("请填写模型名称。");
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, timeout);
    try {
      var headers = { "Content-Type": "application/json" };
      var payload = { model: config.model, stream: false, messages: [{ role: "user", content: prompt }] };
      if (target.claude) {
        headers["anthropic-version"] = "2023-06-01";
        headers["anthropic-dangerous-direct-browser-access"] = "true";
        if (config.token) headers["x-api-key"] = config.token;
        payload.max_tokens = timeout === 20000 ? 32 : 4096;
      } else if (config.token) {
        headers.Authorization = "Bearer " + config.token;
      }
      var response = await fetch(target.url, {
        method: "POST", headers: headers, signal: controller.signal, redirect: "error",
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("直连 API 请求失败（HTTP " + response.status + "）。");
      var data = await response.json();
      var content = target.claude ? data?.content : data?.choices?.[0]?.message?.content;
      if (Array.isArray(content)) content = content.filter(function (part) { return part?.type === "text"; }).map(function (part) { return part.text; }).join("\n");
      if (typeof content !== "string" || !content.trim()) throw new Error("直连 API 未返回正文。");
      return content;
    } catch (error) {
      if (controller.signal.aborted) throw new Error("直连 API 等待超时，请重试。");
      if (/^直连 API/.test(error?.message || "")) throw error;
      throw new Error("直连 API 连接失败，请检查地址、模型和跨域支持。");
    } finally { clearTimeout(timer); }
  }
  async function generate(prompt, hostGenerate) {
    var config = await read();
    return config.mode === "direct" ? direct(config, prompt, 180000) : hostGenerate();
  }
  function gear() {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "acr-api-gear";
    button.textContent = "⚙︎";
    button.title = "API 设置";
    button.setAttribute("aria-label", "API 设置");
    button.addEventListener("click", open);
    return button;
  }
  async function open() {
    if (document.querySelector(".acr-api-panel")) return;
    var panel = document.createElement("dialog");
    panel.className = "acr-dialog acr-api-panel";
    panel.setAttribute("aria-label", "API 设置");
    panel.innerHTML = '<header><h2 tabindex="-1" autofocus>API 设置</h2></header><div class="acr-body"><div class="acr-api-mode" role="group" aria-label="生成方式"><button type="button" data-mode="tavo">Tavo 当前模型</button><button type="button" data-mode="direct">直连 API</button></div><section class="acr-api-tavo"><img src="/plugins/com.aozora.plot-inspiration/assets/api-lighthouse.png" alt=""><div><h3>沿用当前聊天模型</h3><p>长线和短线探索都使用 Tavo 当前配置，无需填写 API 信息。</p></div></section><div class="acr-api-fields" hidden><label>API 地址<input type="url" placeholder="https://example.com/v1" autocomplete="off"></label><label>API Key<input type="password" autocomplete="off"></label><label>模型名称<input type="text" autocomplete="off"></label><p class="acr-hint">直连会把探索所需的剧情和设定发送到你填写的服务。支持 OpenAI Chat Completions（/chat/completions）与 Anthropic Messages（/messages）。使用自定义网关时，可填写完整端点来指定协议。测试只发送简短文本。</p></div></div><p class="acr-api-feedback" role="status"></p><footer class="acr-footer"><button type="button">返回</button><button type="button">测试连接</button><button type="button" class="acr-primary">保存</button></footer>';
    document.body.append(panel);
    panel.addEventListener("close", function () { panel.remove(); });
    var mode = "tavo";
    var modes = Array.from(panel.querySelectorAll("[data-mode]"));
    var tavoHint = panel.querySelector(".acr-api-tavo");
    var fields = panel.querySelector(".acr-api-fields");
    var [address, token, model] = fields.querySelectorAll("input");
    var [back, test, save] = panel.querySelectorAll("footer button");
    var feedback = panel.querySelector(".acr-api-feedback");
    function sync() {
      fields.hidden = mode !== "direct";
      tavoHint.hidden = !fields.hidden;
      modes.forEach(function (item) { item.setAttribute("aria-pressed", String(item.dataset.mode === mode)); });
      test.disabled = fields.hidden;
      feedback.textContent = "";
    }
    function values() {
      var config = { mode: mode, address: address.value.trim(), model: model.value.trim(), token: token.value.trim() };
      if (config.mode === "direct") {
        endpoint(config.address, config.token);
        if (!config.model) throw new Error("请填写模型名称。");
      }
      return config;
    }
    back.addEventListener("click", function () { panel.close(); });
    modes.forEach(function (item) { item.addEventListener("click", function () { mode = item.dataset.mode; sync(); }); });
    test.addEventListener("click", async function () {
      test.disabled = true;
      feedback.textContent = "正在测试…";
      var start = Date.now();
      try {
        await direct(values(), "请只回复 OK。", 20000);
        feedback.textContent = "连接成功 · " + (Date.now() - start) + " ms";
      } catch (error) { feedback.textContent = error.message; }
      finally { test.disabled = mode !== "direct"; }
    });
    save.addEventListener("click", async function () {
      save.disabled = true;
      feedback.textContent = "正在保存…";
      try { await tavo.variable.set(key, values(), "global"); feedback.textContent = "✓ 设置已保存，下次探索生效。"; }
      catch (error) { feedback.textContent = error.message; }
      finally { save.disabled = false; }
    });
    modes.forEach(function (item) { item.disabled = true; });
    save.disabled = test.disabled = true;
    panel.showModal();
    try {
      var config = await read();
      mode = config.mode === "direct" ? "direct" : "tavo";
      address.value = config.address || "";
      model.value = config.model || "";
      token.value = config.token || "";
      sync();
      modes.forEach(function (item) { item.disabled = false; });
      save.disabled = false;
    } catch (_) { feedback.textContent = "读取设置失败，请重新打开。"; }
  }
  return { generate: generate, gear: gear };
})();
