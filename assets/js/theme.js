// 深色/浅色切换：记住选择，跟随系统默认。
(function () {
  var root = document.documentElement;
  var btn = document.getElementById("themeToggle");
  if (!btn) return;

  function current() {
    var stored = null;
    try { stored = localStorage.getItem("theme"); } catch (e) {}
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  btn.addEventListener("click", function () {
    var next = current() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // 用户改了系统设置但本站没手动选过时，跟随系统。
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (ev) {
    var stored = null;
    try { stored = localStorage.getItem("theme"); } catch (e) {}
    if (stored !== "light" && stored !== "dark") {
      root.removeAttribute("data-theme");
    }
  });
})();

// 邮箱拼装：源码里只有 data-u（用户名）和 data-h（域名按点拆成逗号），
// 渲染出来的 HTML 没有连续的 user@domain，正则型邮箱爬虫抓不到。
// 拼完之后把两个属性删掉，DOM 里也只剩一个正常的 mailto 链接。
(function () {
  var links = document.querySelectorAll("a.em[data-u][data-h]");
  for (var i = 0; i < links.length; i++) {
    var el = links[i];
    var user = el.getAttribute("data-u");
    var host = el.getAttribute("data-h").split(",").join(".");
    if (!user || !host) continue;
    var addr = user + "@" + host;
    el.setAttribute("href", "mailto:" + addr);
    if (el.getAttribute("data-keep") === null) el.textContent = addr;
    el.removeAttribute("data-u");
    el.removeAttribute("data-h");
  }
})();
