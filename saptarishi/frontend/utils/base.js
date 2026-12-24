// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/**
 * Set <base href> and SAPTARISHI_DEPLOY_PREFIX for relative assets.
 * GitHub Pages: /saptarishi/frontend/html/kundali.html → prefix /saptarishi
 * Docker clean URLs: /kundali → base /frontend/html/ (inline bootstrap in HTML runs first)
 */
(function () {
  // Keep the page unpainted until common.js has built it (see html.page-booting in
  // styles.css). The timer shows the page anyway if a script fails or is very slow.
  var root = document.documentElement;
  root.classList.add("page-booting");
  setTimeout(function () {
    root.classList.remove("page-booting");
  }, 3000);
  // Until the page is read to #page-end, the browser keeps the previous page on screen
  // instead of an empty one. The full URL is needed: "#page-end" alone follows <base>.
  var expect = document.createElement("link");
  expect.rel = "expect";
  expect.setAttribute("blocking", "render");
  expect.href = location.href.split("#")[0] + "#page-end";
  document.head.appendChild(expect);

  var path = location.pathname;
  var marker = "/frontend/html/";
  var idx = path.indexOf(marker);
  var prefix = idx >= 0 ? path.slice(0, idx) : "";
  if (idx < 0 && !/^\/(kundali|auspicious|future|remedy|profile|login|privacy)?\/?$/.test(path)) {
    return;
  }
  globalThis.SAPTARISHI_DEPLOY_PREFIX = prefix;
  if (document.querySelector("base")) return;
  var base = document.createElement("base");
  base.href = prefix + marker;
  document.head.appendChild(base);
})();
