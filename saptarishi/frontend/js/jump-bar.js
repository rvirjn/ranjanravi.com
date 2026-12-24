/*
 * Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
 * The sticky section bar under the site header (Kundali and Remedy pages).
 * Each item is a link to its section: <a data-jump="yog" href="#kundali-yog-section">.
 * "#saptarishi" is the top of the page.
 */
(function (global) {
  "use strict";

  const TOP = "saptarishi";
  let jumpLock = 0;

  function bar() {
    return document.querySelector(".kundali-jump");
  }

  function items() {
    return [...document.querySelectorAll(".kundali-jump [data-jump]")];
  }

  function item(name) {
    return items().find((entry) => entry.dataset.jump === name) || null;
  }

  function targetId(entry) {
    return entry.getAttribute("href").slice(1);
  }

  function track() {
    return document.querySelector(".kundali-jump__track");
  }

  /** Scroll the bar sideways (never the page) so the lit item is in full view. */
  function reveal(entry) {
    const row = track();
    if (!row || row.scrollWidth <= row.clientWidth) return;
    const arrow = 40;
    const left = entry.offsetLeft - row.offsetLeft;
    const right = left + entry.offsetWidth;
    if (left < row.scrollLeft + arrow) row.scrollTo({ left: Math.max(0, left - arrow), behavior: "smooth" });
    else if (right > row.scrollLeft + row.clientWidth - arrow) {
      row.scrollTo({ left: right - row.clientWidth + arrow, behavior: "smooth" });
    }
  }

  function setActive(name) {
    items().forEach((entry) => {
      const on = entry.dataset.jump === name;
      const was = entry.classList.contains("kundali-jump__item--active");
      entry.classList.toggle("kundali-jump__item--active", on);
      if (on) entry.setAttribute("aria-current", "true");
      else entry.removeAttribute("aria-current");
      if (on && !was) reveal(entry);
    });
  }

  /** Show ‹ or › while more items wait on that side of the bar. */
  function syncArrows() {
    const row = track();
    if (!row) return;
    const prev = document.querySelector(".kundali-jump__more--prev");
    const next = document.querySelector(".kundali-jump__more--next");
    if (prev) prev.hidden = row.scrollLeft <= 2;
    if (next) next.hidden = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
  }

  /** How far the sticky site header and the bar cover the top of the screen. */
  function coveredTop() {
    const header = document.querySelector(".site-header");
    const sticky = header && /sticky|fixed/.test(global.getComputedStyle(header).position);
    const headerHeight = sticky ? header.getBoundingClientRect().height : 0;
    const nav = bar();
    document.documentElement.style.setProperty("--kundali-jump-top", `${Math.round(headerHeight)}px`);
    return headerHeight + (nav ? nav.getBoundingClientRect().height : 0);
  }

  function jumpTo(name, behavior = "smooth") {
    const entry = item(name);
    const id = entry && targetId(entry);
    const target = id && document.getElementById(id);
    if (!target) return;
    const top = id === TOP ? 0 : target.getBoundingClientRect().top + global.scrollY - coveredTop() - 8;
    global.scrollTo({ top, behavior });
    setActive(name);
    jumpLock = Date.now() + 900;
  }

  /** Light up the section the reader has scrolled to; the first one until then. */
  function syncToScroll() {
    if (Date.now() < jumpLock) return;
    const line = coveredTop() + 24;
    let current = items()[0].dataset.jump;
    items().forEach((entry) => {
      const id = targetId(entry);
      const target = id !== TOP && document.getElementById(id);
      if (entry.hidden || !target || target.hidden || !target.getClientRects().length) return;
      if (target.getBoundingClientRect().top <= line) current = entry.dataset.jump;
    });
    setActive(current);
  }

  /** The number on an item's corner; none for zero. An item with two numbers names one: "good" or "bad". */
  function setBadge(name, count, kind = "") {
    const badge = item(name)?.querySelector(`.kundali-jump__badge${kind && `--${kind}`}`);
    if (badge) badge.textContent = !count ? "" : count > 99 ? "99+" : String(count);
  }

  function setHidden(name, hidden) {
    const entry = item(name);
    if (entry) entry.hidden = Boolean(hidden);
    syncArrows();
  }

  function bind() {
    const nav = bar();
    if (!nav || nav.dataset.bound === "1") return;
    nav.dataset.bound = "1";
    items().forEach((entry) =>
      entry.addEventListener("click", (event) => {
        event.preventDefault();
        jumpTo(entry.dataset.jump);
      })
    );
    let queued = false;
    global.addEventListener(
      "scroll",
      () => {
        if (queued) return;
        queued = true;
        global.requestAnimationFrame(() => {
          queued = false;
          syncToScroll();
        });
      },
      { passive: true }
    );
    global.addEventListener("resize", () => {
      coveredTop();
      syncArrows();
    });
    const row = track();
    row.addEventListener("scroll", syncArrows, { passive: true });
    // The bar is hidden until a kundali shows, and fonts change its width: recheck the arrows then.
    if ("ResizeObserver" in global) new ResizeObserver(syncArrows).observe(row);
    nav.querySelectorAll(".kundali-jump__more").forEach((arrow) =>
      arrow.addEventListener("click", () => {
        const step = Math.max(80, row.clientWidth * 0.6);
        const back = arrow.classList.contains("kundali-jump__more--prev");
        row.scrollBy({ left: back ? -step : step, behavior: "smooth" });
      })
    );
    syncArrows();
    coveredTop();
  }

  global.SaptarishiJumpBar = { bind, jumpTo, coveredTop, setBadge, setHidden };
})(window);
