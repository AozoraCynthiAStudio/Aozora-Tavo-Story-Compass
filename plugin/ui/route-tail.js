(function () {
  var view = document.defaultView;
  if (!view || view.parent === view) return;
  var tries = 0;
  function announce() {
    view.parent.postMessage("aozora-route-anchor-130", "*");
    if (++tries < 6) setTimeout(announce, 350);
  }
  announce();
})();
