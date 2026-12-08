/* ==========================================================================
   Shared site navigation (used by every HTML page)
   - Theme toggle (dark / light, remembered in localStorage)
   - Subjects dropdown: open on click, close on outside click and Escape
   - Active navigation states (top-level + dropdown items)
   - Cross-page links; DS hub routes (ds.html#/catalogue, #/modules, #/tools)
     are handled as hash navigation without reloading the page
   - Simple page search on standalone pages
   ========================================================================== */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  function currentPage() {
    const m = location.pathname.match(/([\w\-]+\.html)$/i);
    return (m && m[1]) ? m[1].toLowerCase() : "index.html";
  }

  /* ---------- theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme || "dark");
  }
  function initTheme() {
    const saved = localStorage.getItem("dsl-theme");
    const btn = $("#themeToggle");
    if (saved) applyTheme(saved);
    if (btn) {
      btn.addEventListener("click", function () {
        const now = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(now);
        localStorage.setItem("dsl-theme", now);
      });
    }
  }

  /* ---------- subjects dropdown ---------- */
  function initDropdown() {
    const trigger = $(".nav-dropdown__trigger");
    const menu = $(".nav-dropdown__menu");
    const dropdown = $(".nav-dropdown");
    if (!trigger || !menu || !dropdown) return;

    function open() {
      dropdown.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    }
    function close() {
      dropdown.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    }

    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      dropdown.classList.contains("is-open") ? close() : open();
    });

    /* Close on outside click. */
    document.addEventListener("click", function (event) {
      if (dropdown && !dropdown.contains(event.target)) close();
    });

    /* Close on Escape. */
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && dropdown && dropdown.classList.contains("is-open")) close();
    });
  }

  /* ---------- active states ---------- */
  function pageOfHref(href) {
    if (!href) return "";
    const hashIdx = href.indexOf("#");
    return hashIdx === -1 ? href : href.slice(0, hashIdx);
  }
  function hashOfHref(href) {
    if (!href) return "";
    const hashIdx = href.indexOf("#");
    return hashIdx === -1 ? "" : href.slice(hashIdx);
  }

  function setActiveNav() {
    const page = currentPage();
    const hash = location.hash;

    $$(".topnav__link, .nav-dropdown__link").forEach(function (link) {
      link.classList.remove("is-active", "nav-is-active");
    });

    const trigger = $(".nav-dropdown__trigger");

    /* Top-level single links match by page. */
    $$(".topnav__link").forEach(function (link) {
      if (link.classList.contains("nav-dropdown__trigger")) return;
      const href = link.getAttribute("href") || "";
      if (pageOfHref(href).toLowerCase() === page) {
        link.classList.add("is-active");
      }
    });

    /* Subjects trigger is active on the DS hub and on CC. */
    if (trigger && (page === "ds.html" || page === "cc.html")) {
      trigger.classList.add("nav-is-active");
    }

    /* Dropdown items match by page + hash (exact). */
    let exactMatched = false;
    $$(".nav-dropdown__link").forEach(function (link) {
      const href = link.getAttribute("href") || "";
      if (pageOfHref(href).toLowerCase() === page && hashOfHref(href) === hash) {
        link.classList.add("nav-is-active");
        exactMatched = true;
      }
    });

    /* On the DS hub landing (no hash), highlight the DS group itself. */
    if (!exactMatched && trigger && page === "ds.html" && hash === "") {
      $$(".nav-dropdown__group").forEach(function (group) {
        if (/DS/i.test(group.textContent || "")) group.classList.add("nav-is-active");
      });
    }
  }

  /* ---------- navigation clicks ---------- */
  function initNavClicks() {
    document.addEventListener("click", function (event) {
      const link = event.target.closest("a[data-link]");
      if (!link) return;
      if (link.classList.contains("nav-dropdown__trigger")) return;

      const href = link.getAttribute("href") || "";
      const hashIdx = href.indexOf("#");
      const page = hashIdx === -1 ? href : href.slice(0, hashIdx);
      const hash = hashIdx === -1 ? "" : href.slice(hashIdx);
      const cur = currentPage();

      /* Same page (or root): handle as a hash route so the DS hub (ds.html)
         re-renders via its own router instead of reloading. */
      if (!page || page.toLowerCase() === cur) {
        event.preventDefault();
        if (hash) location.hash = hash;
      }
      /* Different page: let the browser navigate normally. */
    });
  }

  /* ---------- page search (standalone pages) ---------- */
  function initSearch() {
    const input = $("#siteSearch");
    if (!input) return;
    const cards = $$(".dashboard-card, .card");
    input.addEventListener("input", function () {
      const q = input.value.toLowerCase().trim();
      cards.forEach(function (card) {
        const text = card.textContent.toLowerCase();
        card.style.display = q === "" || text.indexOf(q) !== -1 ? "" : "none";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initDropdown();
    setActiveNav();
    initNavClicks();
    initSearch();
  });
  window.addEventListener("hashchange", setActiveNav);
  window.addEventListener("load", setActiveNav);
})();
