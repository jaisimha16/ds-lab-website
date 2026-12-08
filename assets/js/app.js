/* ==========================================================================
   Digital Laboratory
   All rendering and interaction logic.
   Every value shown here is read from assets/js/data.js.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     0. SHORT HELPERS
     --------------------------------------------------------------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const PREVIEW_SECONDS = 15; // length of the hover preview clip

  function plural(n, one, many) {
    return n + " " + (n === 1 ? one : many || one + "s");
  }

  function initialsOf(name) {
    const parts = String(name || "")
      .replace(/[^A-Za-z\s.]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function highlightMatch(text, query) {
    const safe = esc(text);
    if (!query) return safe;
    const needle = query.trim();
    if (!needle) return safe;
    const rx = new RegExp("(" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
    return safe.replace(rx, "<mark>$1</mark>");
  }

  let toastTimer = null;
  function toast(message) {
    const node = $("#toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      node.classList.remove("is-show");
    }, 2200);
  }

  const ICON = {
    play: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M10 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M13.2 5.4 11.8 6.8l4.2 4.2H4v2h12l-4.2 4.2 1.4 1.4L19.8 12 13.2 5.4Z" fill="currentColor"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M10.8 18.6 12.2 17.2 8 13h16v-2H8l4.2-4.2-1.4-1.4L4.2 12l6.6 6.6Z" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    sound: '<svg class="on" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4.5 4.5 0 0 0-2.2-3.9v7.8A4.5 4.5 0 0 0 16.5 12Zm-2.2-8.3v2.1a7 7 0 0 1 0 12.4v2.1a9 9 0 0 0 0-16.6Z"/></svg>',
    soundOff: '<svg class="off" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Zm17.3 1.3-1.4-1.4-2.3 2.3-2.3-2.3-1.4 1.4 2.3 2.3-2.3 2.3 1.4 1.4 2.3-2.3 2.3 2.3 1.4-1.4-2.3-2.3 2.3-2.3Z"/></svg>',
    video: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="5.5" width="13" height="13" rx="2.5"/><path d="m16 10.5 5.5-3.2v9.4L16 13.5v-3Z"/></svg>',
    person: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.8 4-5.7 7.5-5.7s6.1 1.9 7.5 5.7"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A3.5 3.5 0 0 0 3 6.5v6A2.5 2.5 0 0 0 5.5 15"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4.5 4.5L19 7"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2c-.2-1.5-.9-2.3-2.4-2.5C17.2 4.4 14.8 4.4 12 4.4s-5.2 0-7.2.3c-1.5.2-2.2 1-2.4 2.5C2.2 9.2 2.2 10.4 2.2 12s0 2.8.2 4.8c.2 1.5.9 2.3 2.4 2.5 2 .3 4.4.3 7.2.3s5.2 0 7.2-.3c1.5-.2 2.2-1 2.4-2.5.2-2 .2-3.2.2-4.8s0-2.8-.2-4.8ZM10.1 14.9V9.1l5.1 2.9-5.1 2.9Z"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.4-3.4-1.4-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.7.3-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7 0-.3-.4-1.3.1-2.7 0 0 .9-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.8-4.6 5 .3.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5A2.5 2.5 0 1 0 5 8.5a2.5 2.5 0 0 0 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.71h.05c.53-1 1.83-2.06 3.76-2.06C21.4 8.65 22 11 22 14.02V21h-4v-6.2c0-1.48-.03-3.39-2.06-3.39-2.07 0-2.39 1.61-2.39 3.28V21h-4V9Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23a3.7 3.7 0 0 1 .9-1.38c.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16Zm0 1.8c-3.15 0-3.5.01-4.74.07-.9.04-1.38.19-1.71.32-.43.17-.74.37-1.06.69-.32.32-.52.63-.69 1.06-.13.32-.28.8-.32 1.71-.06 1.24-.07 1.59-.07 4.74s.01 3.5.07 4.74c.04.9.19 1.38.32 1.71.17.43.37.74.69 1.06.32.32.63.52 1.06.69.32.13.8.28 1.71.32 1.24.06 1.59.07 4.74.07s3.5-.01 4.74-.07c.9-.04 1.38-.19 1.71-.32.43-.17.74-.37 1.06-.69.32-.32.52-.63.69-1.06.13-.32.28-.8.32-1.71.06-1.24.07-1.59.07-4.74s-.01-3.5-.07-4.74c-.04-.9-.19-1.38-.32-1.71a2.86 2.86 0 0 0-.69-1.06 2.86 2.86 0 0 0-1.06-.69c-.32-.13-.8-.28-1.71-.32-1.24-.06-1.59-.07-4.74-.07Zm0 3.07a4.98 4.98 0 1 1 0 9.95 4.98 4.98 0 0 1 0-9.95Zm0 1.8a3.18 3.18 0 1 0 0 6.36 3.18 3.18 0 0 0 0-6.36Zm5.17-3.07a1.16 1.16 0 1 1 0 2.33 1.16 1.16 0 0 1 0-2.33Z"/></svg>',
    external: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-8.5 8.5M18 14v5a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7.5A1.5 1.5 0 0 1 5 6h5"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a1.8 1.8 0 0 0-1.8 1.8v14.4A1.8 1.8 0 0 0 7 21h10a1.8 1.8 0 0 0 1.8-1.8V7.8L14 3Z"/><path d="M13.8 3v5h5M8.6 12.6h6.8M8.6 16.4h4.8"/></svg>',
    /* Dashboard summary + navigation icons (consistent 1.7-1.8 stroke). */
    flask: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 3h5"/><path d="M10.25 3v6.2L5.6 17.4A2 2 0 0 0 7.35 20.5h9.3a2 2 0 0 0 1.75-3.1L13.75 9.2V3"/><path d="M7.4 15h9.2"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.6 2.6L16 9.2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.4V12l3 2"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.6V20h13V9.6"/><path d="M10 20v-5h4v5"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8.5 8-4 4 4 4"/><path d="m15.5 8 4 4-4 4"/><path d="m13.5 5-3 14"/></svg>',
    layers: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5 2-2Z"/></svg>'
  };

  /* ---------------------------------------------------------------------
     1. PYTHON SYNTAX HIGHLIGHTER  (offline, no external library)
     --------------------------------------------------------------------- */
  const PYTHON_RULES = new RegExp(
    [
      "(?<com>#[^\\n]*)",
      "(?<tri>\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?''')",
      "(?<str>[fFrRbBuU]{0,2}[rR]{0,2}\"(?:\\\\.|[^\"\\\\])*\"|[fFrRbBuU]{0,2}[rR]{0,2}'(?:\\\\.|[^'\\\\])*')",
      "(?<dec>@[A-Za-z_][\\w.]*)",
      "(?<mag>![A-Za-z_]\\w*)",
      "(?<num>\\b0[xXbBoO][0-9a-fA-F_]+\\b|\\b\\d[\\d_]*\\.?[\\d_]*(?:[eE][+-]?\\d+)?\\b)",
      "(?<kw>\\b(?:and|as|assert|async|await|break|case|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|match|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield)\\b)",
      "(?<bi>\\b(?:abs|all|any|bool|dict|enumerate|filter|float|format|frozenset|getattr|hasattr|input|int|isinstance|iter|len|list|map|max|min|next|open|print|range|repr|reversed|round|set|setattr|sorted|str|sum|tuple|type|zip|json|os|re|sys|requests|sqlite3|pd|np|plt|sns|requests|conn|cursor|fig|ax|db|df|text|ax0|ax1|BeautifulSoup|urllib|urlopen)\\b)",
      "(?<fn>\\b[A-Za-z_]\\w*(?=\\s*\\())",
      "(?<id>\\b[A-Za-z_]\\w*\\b)",
      "(?<pun>[{}()\\[\\].,:;=+\\-*/%<>!&|^~$?]+)"
    ].join("|"),
    "gm"
  );

  const TOKEN_CLASS = {
    com: "tok-com", tri: "tok-tri", str: "tok-str", dec: "tok-dec",
    mag: "tok-mag", num: "tok-num", kw: "tok-kw", bi: "tok-bi",
    fn: "tok-fn", id: "tok-id", pun: "tok-pun"
  };

  function highlightPython(code) {
    const source = String(code == null ? "" : code);
    let out = "";
    let cursor = 0;
    let match;

    PYTHON_RULES.lastIndex = 0;
    while ((match = PYTHON_RULES.exec(source)) !== null) {
      if (match[0] === "") { PYTHON_RULES.lastIndex++; continue; }
      if (match.index > cursor) {
        out += esc(source.slice(cursor, match.index));
      }
      const kind = Object.keys(match.groups).find(function (k) {
        return match.groups[k] !== undefined;
      });
      out += '<span class="' + (TOKEN_CLASS[kind] || "tok-id") + '">' + esc(match[0]) + "</span>";
      cursor = match.index + match[0].length;
    }
    if (cursor < source.length) out += esc(source.slice(cursor));
    return out;
  }

  /* ---------------------------------------------------------------------
     1b. STUDENT CARD EDITOR  (edit form + localStorage persistence)
     --------------------------------------------------------------------- */
  const CARD_STORE_KEY = "dslab.student-card.v1";
  const CARD_DEFAULTS = {
    student: JSON.parse(JSON.stringify(student)),
    labMeta: {
      subjectCode: labMeta.subjectCode,
      academicYear: labMeta.academicYear,
      department: labMeta.department
    },
    social: JSON.parse(JSON.stringify(social))
  };

  /* Every editable field of the card, in form order. `group` says which
     data.js object owns the value; `req` / `min` / `max` / `rx` drive
     validation. These are the only keys that are ever written to storage. */
  const CARD_FIELDS = [
    { key: "name", label: "Student Name", group: "student", req: true, min: 2, max: 80 },
    { key: "idNumber", label: "Student ID / Roll Number", group: "student", req: true, max: 32,
      rx: /^[A-Za-z0-9][A-Za-z0-9\-/. ]*$/, rxMsg: "Use letters, numbers and - / . only." },
    { key: "section", label: "Section", group: "student", req: true, max: 40 },
    { key: "department", label: "Branch / Course", group: "labMeta", req: true, max: 100 },
    { key: "subjectCode", label: "Subject Code", group: "labMeta", req: true, max: 40,
      rx: /^[A-Za-z0-9][A-Za-z0-9\-/. ]*$/, rxMsg: "Use letters, numbers and - / . only." },
    { key: "academicYear", label: "Academic Year", group: "labMeta", req: true, max: 30,
      rx: /^\d{4}\s*[-\u2013\u2014/]\s*\d{2,4}$/, rxMsg: "Use a range like 2025 - 2026." },
    { key: "faculty", label: "Faculty", group: "student", req: true, max: 80 },
    { key: "profession", label: "Profession", group: "student", req: true, max: 80 },
    { key: "photo", label: "Photo path / URL", group: "student", req: false, max: 300,
      rx: /^(?:https?:\/\/|assets\/|\.?\.?\/)[^\s]+\.(?:png|jpe?g|webp|gif|avif)$/i,
      rxMsg: "Use an image path or URL ending in .jpg, .png, .webp or .gif.",
      hint: "Optional. Leave empty for the initials placeholder, for example assets/img/student-photo.jpg" },
    { key: "email", label: "Email", group: "student", req: false, max: 120,
      rx: /^(?:$|[^\s@]+@[^\s@]+\.[^\s@]{2,})/, rxMsg: "Enter a valid email address." },
    { key: "phone", label: "Phone", group: "student", req: false, max: 24 },
    { key: "githubUrl", label: "GitHub URL", group: "social", req: false, max: 200,
      rx: /^(?:$|https?:\/\/\S+)/i, rxMsg: "Use a full URL, for example https://github.com/username" },
    { key: "linkedinUrl", label: "LinkedIn URL", group: "social", req: false, max: 200,
      rx: /^(?:$|https?:\/\/\S+)/i, rxMsg: "Use a full URL, for example https://www.linkedin.com/in/username" },
    { key: "instagramUrl", label: "Instagram URL", group: "social", req: false, max: 200,
      rx: /^(?:$|https?:\/\/\S+)/i, rxMsg: "Use a full URL, for example https://www.instagram.com/username" }
  ];

  /* ---- storage ---- */
  function readCardStore() {
    try {
      const raw = localStorage.getItem(CARD_STORE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && typeof data === "object" ? data : null;
    } catch (e) {
      return null;
    }
  }

  function applyCardData(data) {
    if (!data) return;
    CARD_FIELDS.forEach(function (f) {
      const src = f.group === "student" ? data.student
                : f.group === "labMeta" ? data.labMeta
                : data.social;
      if (src && typeof src[f.key] === "string") {
        if (f.group === "student") student[f.key] = src[f.key];
        else if (f.group === "labMeta") labMeta[f.key] = src[f.key];
        else social[f.key] = src[f.key];
      }
    });
  }

  function restoreStudentCard() {
    applyCardData(readCardStore());
  }

  function writeCardStore() {
    const data = { v: 1, student: {}, labMeta: {}, social: {} };
    CARD_FIELDS.forEach(function (f) {
      if (f.group === "student") data.student[f.key] = student[f.key];
      else if (f.group === "labMeta") data.labMeta[f.key] = labMeta[f.key];
      else data.social[f.key] = social[f.key];
    });
    try {
      localStorage.setItem(CARD_STORE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearCardStore() {
    try { localStorage.removeItem(CARD_STORE_KEY); } catch (e) { /* ignore */ }
  }

  /* ---- re-render only what the model change affects ---- */
  function refreshStudentCardUI() {
    const card = document.getElementById("studentCard");
    if (card) {
      const holder = document.createElement("div");
      holder.innerHTML = studentCardHtml();
      const fresh = holder.firstElementChild;
      if (fresh && card.parentNode) card.parentNode.replaceChild(fresh, card);
    }
    const codeNode = $(".univ-card__code b");
    if (codeNode) codeNode.textContent = labMeta.subjectCode;
    paintBranding();
    paintSocial();
  }

  /* ---- modal ---- */
  let cardModal = null;
  let cardModalTrigger = null;

  function cardFieldHtml(f) {
    const id = "cf-" + f.key;
    return (
      '<div class="fld">' +
        '<label class="fld__label" for="' + id + '">' + esc(f.label) +
          (f.req ? ' <span class="fld__req" aria-hidden="true">*</span>' : "") +
        "</label>" +
        '<input class="fld__input" id="' + id + '" name="' + f.key + '" type="text"' +
          ' maxlength="' + f.max + '" autocomplete="off" spellcheck="false"' +
          ' aria-describedby="' + id + '-err">' +
        (f.hint ? '<p class="fld__hint">' + esc(f.hint) + "</p>" : "") +
        '<p class="fld__err" id="' + id + '-err" role="alert"></p>' +
      "</div>"
    );
  }

  function ensureCardModal() {
    if (cardModal) return cardModal;
    const wrap = document.createElement("div");
    wrap.className = "cm";
    wrap.id = "cardModal";
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="cm__backdrop" data-cm-close></div>' +
      '<div class="cm__panel" role="dialog" aria-modal="true" aria-labelledby="cmTitle">' +
        '<div class="cm__head">' +
          "<div>" +
            '<h3 class="cm__title" id="cmTitle">Edit Student Card</h3>' +
            '<p class="cm__sub">Saved in this browser, so the changes stay after you close the site.</p>' +
          "</div>" +
          '<button class="cm__x" type="button" aria-label="Close" data-cm-close>' + ICON.close + "</button>" +
        "</div>" +
        '<form class="cm__form" id="cardEditForm" novalidate>' +
          '<div class="cm__grid">' + CARD_FIELDS.map(cardFieldHtml).join("") + "</div>" +
          '<div class="cm__actions">' +
            '<button class="btn btn--sm btn--ghost cm__reset" id="cardResetBtn" type="button">Reset / Restore Default</button>' +
            '<span class="cm__gap"></span>' +
            '<button class="btn btn--sm" type="button" data-cm-close>Cancel</button>' +
            '<button class="btn btn--sm btn--primary" type="submit">Save</button>' +
          "</div>" +
        "</form>" +
      "</div>";
    document.body.appendChild(wrap);
    cardModal = wrap;

    wrap.addEventListener("click", function (event) {
      if (event.target.closest("[data-cm-close]")) closeCardEditor();
    });
    $("#cardEditForm", wrap).addEventListener("submit", function (event) {
      event.preventDefault();
      saveCardEditor();
    });
    $("#cardResetBtn", wrap).addEventListener("click", resetStudentCard);
    wrap.addEventListener("input", function (event) {
      if (event.target.classList && event.target.classList.contains("fld__input")) {
        clearFieldError(event.target);
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && cardModal && !cardModal.hidden) closeCardEditor();
    });
    return wrap;
  }

  function fillCardForm() {
    CARD_FIELDS.forEach(function (f) {
      const input = $("#cf-" + f.key, cardModal);
      if (!input) return;
      input.value = String((f.group === "student" ? student[f.key]
                         : f.group === "labMeta" ? labMeta[f.key]
                         : social[f.key]) || "");
      clearFieldError(input);
    });
  }

  function showFieldError(input, message) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    const err = document.getElementById(input.id + "-err");
    if (err) err.textContent = message;
  }

  function clearFieldError(input) {
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    const err = document.getElementById(input.id + "-err");
    if (err) err.textContent = "";
  }

  function fieldError(f, raw) {
    const value = String(raw == null ? "" : raw).trim();
    if (f.req && !value) return f.label + " is required.";
    if (!value) return "";
    if (f.min && value.length < f.min) return f.label + " must be at least " + f.min + " characters.";
    if (f.max && value.length > f.max) return f.label + " must be " + f.max + " characters or fewer.";
    if (f.rx && !f.rx.test(value)) return f.rxMsg || (f.label + " is not valid.");
    return "";
  }

  function saveCardEditor() {
    const values = {};
    let firstBad = null;
    CARD_FIELDS.forEach(function (f) {
      const input = $("#cf-" + f.key, cardModal);
      if (!input) return;
      const value = input.value.trim();
      const message = fieldError(f, value);
      if (message) {
        showFieldError(input, message);
        if (!firstBad) firstBad = input;
      } else {
        clearFieldError(input);
      }
      values[f.key] = value;
    });
    if (firstBad) {
      firstBad.focus();
      firstBad.scrollIntoView({ block: "nearest" });
      return;
    }

    CARD_FIELDS.forEach(function (f) {
      if (f.group === "student") student[f.key] = values[f.key];
      else if (f.group === "labMeta") labMeta[f.key] = values[f.key];
      else social[f.key] = values[f.key];
    });
    const stored = writeCardStore();
    refreshStudentCardUI();
    closeCardEditor();
    toast(stored ? "Student card updated" : "Card updated - browser storage is unavailable, changes last for this session only");
  }

  function resetStudentCard() {
    CARD_FIELDS.forEach(function (f) {
      if (f.group === "student") student[f.key] = CARD_DEFAULTS.student[f.key];
      else if (f.group === "labMeta") labMeta[f.key] = CARD_DEFAULTS.labMeta[f.key];
      else social[f.key] = CARD_DEFAULTS.social[f.key];
    });
    clearCardStore();
    fillCardForm();
    refreshStudentCardUI();
    toast("Student card restored to the default details");
  }

  function openCardEditor(trigger) {
    ensureCardModal();
    cardModalTrigger = trigger || document.activeElement;
    fillCardForm();
    cardModal.hidden = false;
    document.body.classList.add("cm-open");
    const first = $("#cf-name", cardModal);
    if (first) first.focus();
  }

  function closeCardEditor() {
    if (!cardModal || cardModal.hidden) return;
    cardModal.hidden = true;
    document.body.classList.remove("cm-open");
    const fresh = document.getElementById("editCardBtn");
    if (fresh) fresh.focus();
    else if (cardModalTrigger && document.contains(cardModalTrigger)) cardModalTrigger.focus();
    cardModalTrigger = null;
  }

  /* ---------------------------------------------------------------------
     1c. EXPERIMENT STORE  (built-in defaults + visitor changes)
     ---------------------------------------------------------------------
     data.js keeps the five built-in experiments exactly as written. Every
     change made through the Add / Edit / Delete dialogs is saved separately
     in localStorage and replayed over those defaults on the next load, so
     the original list can always be restored. Experiments added by the
     visitor are stored whole under `created`. */
  const EXP_STORE_KEY = "dslab.experiments.v1";
  const DEFAULT_EXPERIMENTS = JSON.parse(JSON.stringify(experiments));

  /* module number -> built-in experiment ids, captured once from data.js */
  const DEFAULT_MODULE_MAP = {};
  modules.forEach(function (m) {
    DEFAULT_MODULE_MAP[String(m.number)] = (m.experiments || []).map(String);
  });

  function expKey(id) { return String(id == null ? "" : id).trim(); }

  function readExpStore() {
    try {
      const raw = localStorage.getItem(EXP_STORE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && typeof data === "object" ? data : null;
    } catch (e) {
      return null;
    }
  }

  function writeExpStore(data) {
    try {
      localStorage.setItem(EXP_STORE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function expStore() {
    const store = readExpStore() || {};
    store.edits = store.edits && typeof store.edits === "object" ? store.edits : {};
    store.created = store.created && typeof store.created === "object" ? store.created : {};
    store.deleted = Array.isArray(store.deleted) ? store.deleted : [];
    return store;
  }

  /* Numeric ids sort first, in number order; anything non-numeric stays
     alphabetical at the end, so the catalogue never jumps around. */
  function compareExperiments(a, b) {
    const na = Number(a.id);
    const nb = Number(b.id);
    const an = expKey(a.id) !== "" && !isNaN(na);
    const bn = expKey(b.id) !== "" && !isNaN(nb);
    if (an && bn) return na - nb;
    if (an) return -1;
    if (bn) return 1;
    return expKey(a.id).localeCompare(expKey(b.id));
  }

  /* Rebuild the live `experiments` array in place: defaults, then saved
     edits, then added experiments, minus anything deleted, in id order.
     Mutating the array (instead of reassigning) keeps every reference the
     router and the views already hold valid. */
  function rebuildExperiments() {
    const store = expStore();
    const list = [];

    DEFAULT_EXPERIMENTS.forEach(function (base) {
      const key = expKey(base.id);
      if (store.deleted.indexOf(key) !== -1) return;
      const copy = JSON.parse(JSON.stringify(base));
      if (store.edits[key]) Object.assign(copy, store.edits[key]);
      list.push(copy);
    });

    Object.keys(store.created).forEach(function (key) {
      if (store.deleted.indexOf(key) !== -1) return;
      list.push(JSON.parse(JSON.stringify(store.created[key])));
    });

    list.sort(compareExperiments);
    experiments.length = 0;
    list.forEach(function (experiment) {
      delete experiment.__hay; /* the search index is rebuilt on demand */
      experiments.push(experiment);
    });
  }

  function isBuiltIn(id) {
    return DEFAULT_EXPERIMENTS.some(function (e) { return expKey(e.id) === expKey(id); });
  }

  function isIdTaken(id, exceptId) {
    return experiments.some(function (e) {
      if (expKey(e.id) !== expKey(id)) return false;
      return exceptId == null || expKey(e.id) !== expKey(exceptId);
    });
  }

  /* Built-ins are recorded as edits, added experiments as creations. */
  function persistExperiment(record) {
    const store = expStore();
    const key = expKey(record.id);
    if (isBuiltIn(key)) store.edits[key] = record;
    else store.created[key] = record;
    const stored = writeExpStore(store);
    rebuildExperiments();
    return stored;
  }

  function removeExperiment(id) {
    const store = expStore();
    const key = expKey(id);
    if (isBuiltIn(key)) {
      if (store.deleted.indexOf(key) === -1) store.deleted.push(key);
      delete store.edits[key];
    } else {
      delete store.created[key];
      delete store.edits[key];
    }
    const stored = writeExpStore(store);
    rebuildExperiments();
    return stored;
  }

  /* Puts the built-in experiments back exactly as data.js defines them.
     Experiments the visitor added are kept - they are not defaults. */
  function restoreDefaultExperiments() {
    const store = expStore();
    store.edits = {};
    store.deleted = [];
    const stored = writeExpStore(store);
    rebuildExperiments();
    return stored;
  }

  /* ---------------------------------------------------------------------
     1d. PROGRESS TRACKING  (drives the dashboard summary cards)
     ---------------------------------------------------------------------
     A "practical" is one part of an experiment (Ex 1 part A, part B ...).
     Opening a part marks it complete; the flag is kept in localStorage so
     the dashboard can show how much of the laboratory is finished. This is
     purely a convenience layer - it never hides or changes experiment data. */
  const PROGRESS_KEY = "dslab.progress.v1";

  function readProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const data = raw ? JSON.parse(raw) : null;
      return data && typeof data === "object" ? data : {};
    } catch (e) {
      return {};
    }
  }

  function writeProgress(data) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }

  function progressKey(expId, sectionId) {
    return expKey(expId) + ":" + String(sectionId);
  }

  function markSectionDone(expId, sectionId) {
    const data = readProgress();
    const key = progressKey(expId, sectionId);
    if (!data[key]) { data[key] = Date.now(); writeProgress(data); }
  }

  function clearProgress() {
    try { localStorage.removeItem(PROGRESS_KEY); } catch (e) { /* ignore */ }
  }

  /* Counts every part across the live experiment list and how many are done. */
  function computeStats() {
    const progress = readProgress();
    let parts = 0;
    let done = 0;
    let completedExperiments = 0;

    experiments.forEach(function (experiment) {
      const sections = experiment.sections || [];
      let expDone = 0;
      sections.forEach(function (section) {
        if (progress[progressKey(experiment.id, section.id)]) expDone++;
      });
      parts += sections.length;
      done += expDone;
      if (sections.length && expDone === sections.length) completedExperiments++;
    });

    return {
      experiments: experiments.length,
      modules: modules.length,
      parts: parts,
      done: done,
      pending: parts - done,
      completedExperiments: completedExperiments
    };
  }

  /* ---------------------------------------------------------------------
     1e. DASHBOARD SUMMARY CARDS
     --------------------------------------------------------------------- */
  function statCardHtml(icon, tone, value, label, sub, code) {
    return (
      '<article class="stat-card stat-card--' + tone + (code ? " stat-card--code" : "") + '">' +
        '<span class="stat-card__icon">' + icon + "</span>" +
        '<span class="stat-card__value">' + esc(value) + "</span>" +
        '<span class="stat-card__label">' + esc(label) + "</span>" +
        '<span class="stat-card__sub">' + esc(sub) + "</span>" +
      "</article>"
    );
  }

  function statsCardsHtml() {
    const s = computeStats();
    const parts = s.parts;
    return (
      statCardHtml(ICON.flask, "accent", String(s.experiments), "Total Experiments",
        plural(s.modules, "module") + " in the syllabus") +
      statCardHtml(ICON.book, "gold", labMeta.subjectCode, "Subject",
        labMeta.academicYear + " \u00b7 " + plural(s.modules, "module"), true) +
      statCardHtml(ICON.checkCircle, "green", String(s.done), "Completed Practicals",
        "of " + plural(parts, "part")) +
      statCardHtml(ICON.clock, "indigo", String(s.pending), "Pending Practicals",
        "of " + plural(parts, "part"))
    );
  }

  /* ---------------------------------------------------------------------
     1f. EXPERIMENT CARD
     ---------------------------------------------------------------------
     One shared builder so the initial grid and the live search results stay
     identical. `query` is only used to highlight the matched title text. */
  function experimentCardHtml(experiment, query, hideStatus) {
    const sections = experiment.sections || [];
    const total = sections.length;
    const progress = readProgress();
    let done = 0;
    sections.forEach(function (section) {
      if (progress[progressKey(experiment.id, section.id)]) done++;
    });

    const pct = total ? Math.round((done / total) * 100) : 0;
    const mod = effectiveModule(experiment);
    const status = done === 0 ? "Not started" : (done === total ? "Completed" : "In progress");
    const statusClass = done === 0 ? "is-idle" : (done === total ? "is-done" : "is-progress");

    return (
      '<article class="exp-card" data-exp-card="' + esc(experiment.id) + '" tabindex="0" role="button" ' +
        'aria-label="Open preview of Experiment ' + esc(experiment.id) + ", " + esc(experiment.name) + '">' +

        '<div class="exp-card__head">' +
          '<span class="exp-card__num">' + esc(experiment.id) + "</span>" +
          '<div class="exp-card__heading">' +
            '<h3 class="exp-card__name">' + (query ? highlightMatch(experiment.name, query) : esc(experiment.name)) + "</h3>" +
            '<p class="exp-card__tag">' + esc(experiment.tagline || "") + "</p>" +
          "</div>" +
        "</div>" +

        '<div class="exp-card__meta">' +
          '<span class="chip chip--accent">' + esc(labMeta.subjectCode) + "</span>" +
          (mod ? '<span class="chip chip--gold">Module ' + esc(mod) + "</span>" : "") +
          '<span class="chip">' + plural(total, "part") + "</span>" +
        "</div>" +

        (hideStatus ? "" :
          '<div class="exp-card__progress">' +
            '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" ' +
              'aria-valuenow="' + pct + '" aria-label="Experiment ' + esc(experiment.id) + " progress\">" +
              '<span class="progress__bar" style="width:' + pct + '%"></span>' +
            "</div>" +
            '<span class="exp-card__status ' + statusClass + '">' + esc(status) + "</span>" +
          "</div>"
        ) +

        '<div class="exp-card__foot">' +
          '<span class="exp-card__parts">' + sections.map(function (section) {
            return "<i>" + esc(section.letter) + "</i>";
          }).join("") + "</span>" +
          '<span class="exp-card__cta">Open' + ICON.arrowRight + "</span>" +
        "</div>" +

      "</article>"
    );
  }

  /* ---- module / tools mapping -----------------------------------------
     A built-in experiment belongs to whichever module lists it in data.js;
     an experiment added through the form carries its own `module` value. */
  function effectiveModule(experiment) {
    const own = experiment.module;
    if (own !== undefined && own !== null && String(own).trim() !== "") return String(own).trim();
    const key = expKey(experiment.id);
    const found = Object.keys(DEFAULT_MODULE_MAP).filter(function (num) {
      return DEFAULT_MODULE_MAP[num].indexOf(key) !== -1;
    });
    return found[0] || "";
  }

  function moduleExperiments(moduleDef) {
    const num = String(moduleDef.number);
    return experiments.filter(function (e) { return effectiveModule(e) === num; });
  }

  function toolKey(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  /* Matches a tool against both the ids data.js lists and the `tools`
     names an experiment carries, so an experiment added with
     "Seaborn" shows up under the Seaborn card. */
  function toolExperiments(toolDef) {
    const want = toolKey(toolDef.name);
    return experiments.filter(function (experiment) {
      const listed = (toolDef.experiments || []).some(function (id) {
        return expKey(id) === expKey(experiment.id);
      });
      if (listed) return true;
      return (experiment.tools || []).some(function (name) {
        const got = toolKey(name);
        if (!got || !want) return false;
        if (got === want) return true;
        if (got.length < 3 || want.length < 3) return false;
        return got.indexOf(want) !== -1 || want.indexOf(got) !== -1;
      });
    });
  }

  /* Chips for the module and tools of an experiment, shown on the detail
     pages whenever either is known. */
  function experimentTagsHtml(experiment) {
    const chips = [];
    const mod = effectiveModule(experiment);
    if (mod) chips.push('<span class="chip chip--gold">Module ' + esc(mod) + "</span>");
    (experiment.tools || []).forEach(function (name) {
      chips.push('<span class="chip">' + esc(String(name)) + "</span>");
    });
    return chips.length ? '<div class="meta-row">' + chips.join("") + "</div>" : "";
  }

  /* A browser cannot open the original computer's folder. Keep that private
     local path out of deployed pages; show only the catalogued filenames. */
  function sourceRefHtml(experiment) {
    const path = String(experiment.sourcePath || "").trim();
    if (!path) return "";
    const files = (experiment.sourceFiles || []).map(function (file) {
      return '<span class="chip">' + esc(String(file)) + "</span>";
    }).join("");
    return (
      '<div class="source-ref">' +
        '<span class="source-ref__label">Catalogued source files</span>' +
        (files ? '<div class="source-ref__files">' + files + "</div>" : "") +
        '<span class="source-ref__note">The original local directory is not linked from this website.</span>' +
      "</div>"
    );
  }

  /* ---- small confirm dialog (delete / restore prompts) ----------------- */
  let confirmModal = null;
  let confirmResolve = null;

  function closeConfirm(ok) {
    if (!confirmModal || confirmModal.hidden) return;
    confirmModal.hidden = true;
    document.body.classList.remove("cm-open");
    const resolve = confirmResolve;
    confirmResolve = null;
    if (resolve) resolve(ok);
  }

  function confirmDialog(options) {
    return new Promise(function (resolve) {
      if (!confirmModal) {
        const wrap = document.createElement("div");
        wrap.className = "cm";
        wrap.id = "confirmModal";
        wrap.hidden = true;
        wrap.innerHTML =
          '<div class="cm__backdrop" data-confirm="cancel"></div>' +
          '<div class="cm__panel cm__panel--sm" role="alertdialog" aria-modal="true" ' +
            'aria-labelledby="confirmTitle" aria-describedby="confirmMsg">' +
            '<div class="cm__head">' +
              '<div><h3 class="cm__title" id="confirmTitle"></h3></div>' +
              '<button class="cm__x" type="button" data-confirm="cancel" aria-label="Close">' + ICON.close + "</button>" +
            "</div>" +
            '<div class="cm__body"><p class="cm__msg" id="confirmMsg"></p></div>' +
            '<div class="cm__actions">' +
              '<span class="cm__gap"></span>' +
              '<button class="btn btn--sm" type="button" data-confirm="cancel">Cancel</button>' +
              '<button class="btn btn--sm" type="button" data-confirm="ok" id="confirmOk"></button>' +
            "</div>" +
          "</div>";
        document.body.appendChild(wrap);
        confirmModal = wrap;

        wrap.addEventListener("click", function (event) {
          const action = event.target.closest("[data-confirm]");
          if (action) closeConfirm(action.getAttribute("data-confirm") === "ok");
        });
        document.addEventListener("keydown", function (event) {
          if (event.key === "Escape" && confirmModal && !confirmModal.hidden) closeConfirm(false);
        });
      }

      $("#confirmTitle", confirmModal).textContent = options.title || "Are you sure?";
      $("#confirmMsg", confirmModal).textContent = options.message || "";
      const ok = $("#confirmOk", confirmModal);
      ok.textContent = options.okLabel || "Confirm";
      ok.classList.toggle("btn--danger", !!options.danger);
      ok.classList.toggle("btn--primary", !options.danger);

      confirmResolve = resolve;
      confirmModal.hidden = false;
      document.body.classList.add("cm-open");
      const cancel = $('[data-confirm="cancel"].btn', confirmModal);
      if (cancel) cancel.focus();
    });
  }

  /* ---- Add / Edit experiment form ------------------------------------- */
  const EXP_FIELDS = [
    { key: "id", label: "Experiment ID", req: true, max: 12,
      rx: /^[A-Za-z0-9][A-Za-z0-9\-/. ]*$/, rxMsg: "Use letters, numbers and - / . only.",
      hint: "Number or short code used in the address bar, for example 6." },
    { key: "name", label: "Experiment Title", req: true, min: 3, max: 120, wide: true },
    { key: "tagline", label: "Card line (short description)", req: false, max: 160, wide: true,
      hint: "One line shown under the title on the experiment card." },
    { key: "module", label: "Module", type: "module", req: false,
      hint: "Which syllabus module this experiment belongs to." },
    { key: "tools", label: "Tools / libraries used", req: false, max: 200,
      hint: "Comma separated, for example pandas, Matplotlib." },
    { key: "video", label: "Video path or URL", req: false, max: 300, wide: true,
      hint: "A file such as assets/videos/exp6-preview.mp4, or a YouTube link. Optional." },
    { key: "sourcePath", label: "Experiment folder / file path", req: false, max: 300, wide: true,
      hint: "Where the notebook lives on this computer, for example C:\\Users\\you\\Exp6. Shown as a reference." },
    { key: "objective", label: "Objective", type: "area", req: false, max: 600, wide: true,
      hint: "What the experiment sets out to show." },
    { key: "summary", label: "Description", type: "area", req: false, max: 4000, wide: true },
    { key: "output", label: "Output / Result", type: "area", req: false, max: 2000, wide: true },
    { key: "code", label: "Python code (Part A)", type: "code", req: false, max: 20000, wide: true,
      hint: "Runs on the Code Run page and downloads as the part A .py file." }
  ];

  let expModal = null;
  let expModalTrigger = null;
  let expModalMode = "add";      /* "add" or "edit" */
  let expModalOriginalId = null; /* id of the experiment being edited */

  function expFieldHtml(f) {
    const id = "ef-" + f.key;
    const label =
      '<label class="fld__label" for="' + id + '">' + esc(f.label) +
        (f.req ? ' <span class="fld__req" aria-hidden="true">*</span>' : "") +
      "</label>";
    const described = ' aria-describedby="' + id + '-err"';

    let control;
    if (f.type === "area") {
      control = '<textarea class="fld__input fld__input--area" id="' + id + '" name="' + f.key +
        '" maxlength="' + f.max + '"' + described + "></textarea>";
    } else if (f.type === "code") {
      control = '<textarea class="fld__input fld__input--code" id="' + id + '" name="' + f.key +
        '" maxlength="' + f.max + '" spellcheck="false"' + described + "></textarea>";
    } else if (f.type === "module") {
      const options = ['<option value="">Automatic (from the syllabus)</option>'].concat(
        modules.map(function (m) {
          return '<option value="' + esc(String(m.number)) + '">Module ' +
            esc(String(m.number)) + " - " + esc(m.title) + "</option>";
        })
      ).join("");
      control = '<select class="fld__input" id="' + id + '" name="' + f.key + '"' + described + ">" +
        options + "</select>";
    } else {
      control = '<input class="fld__input" id="' + id + '" name="' + f.key + '" type="text"' +
        ' maxlength="' + f.max + '" autocomplete="off" spellcheck="false"' + described + ">";
    }

    return (
      '<div class="fld' + (f.wide ? " fld--wide" : "") + '">' +
        label + control +
        (f.hint ? '<p class="fld__hint">' + esc(f.hint) + "</p>" : "") +
        '<p class="fld__err" id="' + id + '-err" role="alert"></p>' +
      "</div>"
    );
  }

  function ensureExpModal() {
    if (expModal) return expModal;
    const wrap = document.createElement("div");
    wrap.className = "cm";
    wrap.id = "expModal";
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="cm__backdrop" data-exp-close></div>' +
      '<div class="cm__panel" role="dialog" aria-modal="true" aria-labelledby="efTitle">' +
        '<div class="cm__head">' +
          "<div>" +
            '<h3 class="cm__title" id="efTitle">Add Experiment</h3>' +
            '<p class="cm__sub" id="efSub">Saved in this browser - assets/js/data.js is never changed.</p>' +
          "</div>" +
          '<button class="cm__x" type="button" aria-label="Close" data-exp-close>' + ICON.close + "</button>" +
        "</div>" +
        '<form class="cm__form" id="expEditForm" novalidate>' +
          '<div class="cm__grid">' + EXP_FIELDS.map(expFieldHtml).join("") + "</div>" +
          '<div class="cm__actions">' +
            '<span class="cm__gap"></span>' +
            '<button class="btn btn--sm" type="button" data-exp-close>Cancel</button>' +
            '<button class="btn btn--sm btn--primary" type="submit">Save Experiment</button>' +
          "</div>" +
        "</form>" +
      "</div>";
    document.body.appendChild(wrap);
    expModal = wrap;

    wrap.addEventListener("click", function (event) {
      if (event.target.closest("[data-exp-close]")) closeExpEditor();
    });
    $("#expEditForm", wrap).addEventListener("submit", function (event) {
      event.preventDefault();
      saveExpEditor();
    });
    wrap.addEventListener("input", function (event) {
      if (event.target.classList && event.target.classList.contains("fld__input")) {
        clearFieldError(event.target);
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && expModal && !expModal.hidden) closeExpEditor();
    });
    return wrap;
  }

  function fillExpForm(experiment) {
    const isNew = !experiment;
    EXP_FIELDS.forEach(function (f) {
      const input = $("#ef-" + f.key, expModal);
      if (!input) return;

      let value = "";
      if (f.key === "code") {
        value = isNew ? "" : String((experiment.sections[0] || {}).code || "");
      } else if (f.key === "video") {
        value = isNew ? "" : String(experiment.previewVideo || experiment.youtubeVideo || "");
      } else if (f.key === "tools") {
        value = isNew ? "" : (experiment.tools || []).join(", ");
      } else if (f.key === "module") {
        value = isNew ? "" : effectiveModule(experiment);
      } else {
        value = isNew ? "" : String(experiment[f.key] == null ? "" : experiment[f.key]);
      }

      input.value = value;
      clearFieldError(input);
    });

    /* The id is editable only while adding - it is the key every link and
       every saved change is built from, so editing it would orphan them. */
    const idInput = $("#ef-id", expModal);
    if (idInput) idInput.readOnly = !isNew;
  }

  function openExpEditor(experiment, trigger) {
    ensureExpModal();
    expModalMode = experiment ? "edit" : "add";
    expModalOriginalId = experiment ? expKey(experiment.id) : null;
    expModalTrigger = trigger || document.activeElement;

    $("#efTitle", expModal).textContent = experiment
      ? "Edit Experiment " + experiment.id
      : "Add Experiment";
    $("#efSub", expModal).textContent = experiment
      ? "Changes are stored in this browser only; assets/js/data.js stays untouched."
      : "Saved in this browser - assets/js/data.js is never changed.";

    fillExpForm(experiment);
    expModal.hidden = false;
    document.body.classList.add("cm-open");

    const focusTarget = experiment ? $("#ef-name", expModal) : $("#ef-id", expModal);
    if (focusTarget) focusTarget.focus();
  }

  function closeExpEditor() {
    if (!expModal || expModal.hidden) return;
    expModal.hidden = true;
    document.body.classList.remove("cm-open");
    if (expModalTrigger && document.contains(expModalTrigger)) expModalTrigger.focus();
    expModalTrigger = null;
  }

  function readExpForm() {
    const values = {};
    EXP_FIELDS.forEach(function (f) {
      const input = $("#ef-" + f.key, expModal);
      if (input) values[f.key] = input.value.trim();
    });
    return values;
  }

  function saveExpEditor() {
    const mode = expModalMode;
    const originalId = expModalOriginalId;
    const values = readExpForm();
    let firstBad = null;

    EXP_FIELDS.forEach(function (f) {
      const input = $("#ef-" + f.key, expModal);
      if (!input) return;
      let message = fieldError(f, values[f.key]);
      if (!message && f.key === "id" && mode === "add" && isIdTaken(values.id)) {
        message = "Experiment " + values.id + " already exists - choose another ID.";
      }
      if (message) {
        showFieldError(input, message);
        if (!firstBad) firstBad = input;
      } else {
        clearFieldError(input);
      }
    });

    if (firstBad) {
      firstBad.focus();
      firstBad.scrollIntoView({ block: "nearest" });
      return;
    }

    const existing = mode === "edit" ? findExperiment(originalId) : null;
    const record = existing
      ? JSON.parse(JSON.stringify(existing))
      : {
          id: values.id,
          name: "",
          tagline: "",
          previewVideo: "",
          youtubeVideo: "",
          youtubeLink: "",
          githubLink: "",
          summary: "",
          objective: "",
          output: "",
          sourcePath: "",
          module: "",
          tools: [],
          custom: true,
          authored: true,
          authoredNote: "Added on this site through the Add Experiment form.",
          sections: [{
            id: "a",
            letter: "A",
            title: "Main code and output",
            youtubeVideo: "",
            video: "",
            code: "",
            notes: "",
            outputImage: ""
          }]
        };

    record.id = mode === "edit" ? existing.id : values.id;
    record.name = values.name;
    record.tagline = values.tagline;
    record.summary = values.summary;
    record.objective = values.objective;
    record.output = values.output;
    record.sourcePath = values.sourcePath;
    record.module = values.module;
    record.tools = values.tools
      ? values.tools.split(",").map(function (name) { return name.trim(); }).filter(Boolean)
      : [];

    record.previewVideo = "";
    record.youtubeVideo = "";
    if (values.video) {
      if (youtubeIdOf(values.video)) record.youtubeVideo = values.video;
      else record.previewVideo = values.video;
    }

    if (!record.sections || !record.sections.length) {
      record.sections = [{ id: "a", letter: "A", title: "Main code and output", video: "", youtubeVideo: "", code: "", notes: "", outputImage: "" }];
    }
    record.sections[0].code = values.code;
    delete record.__hay;

    const stored = persistExperiment(record);
    closeExpEditor();
    render();

    if (!stored) {
      toast("Saved for this session only - browser storage is unavailable");
    } else if (mode === "add") {
      toast("Experiment " + record.id + " added");
    } else {
      toast("Experiment " + record.id + " updated");
    }
  }

  /* ---------------------------------------------------------------------
     2. SHARED PARTIALS
     --------------------------------------------------------------------- */
  function studentFieldsHtml() {
    const rows = [
      ["Section", student.section],
      ["Branch", labMeta.department],
      ["Faculty", student.faculty],
      ["Profession", student.profession]
    ];
    if (student.email) rows.push(["Email", student.email]);
    if (student.phone) rows.push(["Phone", student.phone]);
    return rows
      .map(function (row) {
        return '<div class="idcard__field"><dt>' + esc(row[0]) + "</dt><dd>" + esc(row[1]) + "</dd></div>";
      })
      .join("");
  }

  function studentCardHtml() {
    const photo = student.photo
      ? '<img class="idcard__photo" src="' + esc(student.photo) + '" alt="Photograph of ' + esc(student.name) + '">'
      : '<div class="idcard__photo-ph">' +
          ICON.person +
          '<span class="idcard__initials">' + esc(initialsOf(student.name)) + "</span>" +
        "</div>";

    const social = socialIconsHtml();

    return (
      '<aside class="card idcard" id="studentCard">' +
        '<div class="idcard__top">' +
          '<div class="idcard__heading">' +
            '<span class="idcard__heading-icon">' + ICON.person + "</span>" +
            '<strong>Student ID Card</strong>' +
            '<button class="btn btn--sm btn--ghost idcard__edit" id="editCardBtn" type="button">' +
              ICON.pencil + "<span>Edit Profile</span>" +
            "</button>" +
          "</div>" +
          '<div class="idcard__profile">' +
            '<div class="idcard__photo-wrap">' + photo + "</div>" +
            '<div class="idcard__identity">' +
              '<span class="idcard__uni">' + esc(laboratory.name) + "</span>" +
              '<span class="idcard__name">' + esc(student.name) + "</span>" +
              '<span class="idcard__roll">' + esc(student.idNumber) + "</span>" +
              '<span class="idcard__minor">' + esc(student.section) + " &middot; " + esc(labMeta.department) + "</span>" +
            "</div>" +
          "</div>" +
        "</div>" +
        '<dl class="idcard__fields">' + studentFieldsHtml() + "</dl>" +
        '<div class="idcard__social">' + (social || "") + "</div>" +
        '<div class="idcard__foot">' +
          "<span>" + esc(labMeta.subjectCode) + "</span>" +
          "<span>" + esc(labMeta.academicYear) + "</span>" +
        "</div>" +
      "</aside>"
    );
  }

  /* video frame with 10 second hover-to-play behaviour */
  function previewVideoHtml(experiment) {
    const src = experiment.previewVideo;
    const ytId = youtubeIdOf(experiment.previewYoutube || experiment.youtubeVideo);
    const searchUrl = ytSearchUrl(resolveSearchQuery(experiment, null));
    const caption = videoCaptionHtml({
      title: experiment.name,
      desc: experiment.tagline || ("Preview of Experiment " + experiment.id + ".")
    });

    /* YouTube cannot hover-play, mute-autoplay, loop a 15-second window or be
       scrubbed by script without the IFrame API, so when the preview is supplied
       as a YouTube link we show the real thumbnail with a play badge and open
       the player on click. Hover preview needs a local .mp4 (previewVideo). */
    if (!src && ytId) {
      return (
        '<div class="video-block">' +
          '<div class="media media--yt">' +
            '<a class="media__poster" href="https://www.youtube.com/watch?v=' + esc(ytId) + '" ' +
              'target="_blank" rel="noopener noreferrer" aria-label="Watch the preview on YouTube">' +
              '<img class="media__poster-img" alt="" loading="lazy" ' +
                'src="https://i.ytimg.com/vi/' + esc(ytId) + '/hqdefault.jpg">' +
              '<span class="media__poster-play">' + ICON.youtube + ICON.play + "</span>" +
              '<span class="badge badge--live">' + ICON.youtube + " YOUTUBE PREVIEW</span>" +
            "</a>" +
            '<div class="media__hint">' + ICON.youtube + " Click to watch the preview on YouTube</div>" +
          "</div>" +
          caption +
        "</div>"
      );
    }

    if (!src) {
      return (
        '<div class="video-block">' +
          '<div class="media">' +
            '<div class="media__ph media__ph--tall">' + ICON.video +
              "<strong>Preview video not added yet</strong>" +
              "<span>No recording has been added for this experiment yet. You can still find a matching demonstration on YouTube.</span>" +
              '<a class="media__cta" href="' + esc(searchUrl) + '" target="_blank" rel="noopener noreferrer">' +
                ICON.youtube + " Find demonstrations on YouTube" + ICON.external +
              "</a>" +
            "</div>" +
          "</div>" +
          caption +
        "</div>"
      );
    }

    return (
      '<div class="video-block">' +
        '<div class="media" data-preview data-search="' + esc(searchUrl) + '">' +
          '<video class="media__video" src="' + esc(src) + '" playsinline preload="metadata" ' +
            'aria-label="Preview of ' + esc(experiment.name) + '"></video>' +
          '<div class="media__badges">' +
            '<span class="badge badge--live">' + ICON.play + " " + PREVIEW_SECONDS + "s PREVIEW</span>" +
            '<span class="badge">Hover to play</span>' +
          "</div>" +
          '<button class="media__sound is-muted" type="button" data-sound aria-label="Unmute preview">' +
            ICON.sound + ICON.soundOff +
          "</button>" +
          '<div class="media__hint">' + ICON.play + " Move the mouse over the video to preview</div>" +
        "</div>" +
        caption +
      "</div>"
    );
  }

  /* Overlay a "file not found" notice without destroying the player element,
     so the card keeps its shape and badges and works again after a refresh
     once the mp4 has been added. */
  function showMediaFallback(frame, src, tall) {
    if (!frame || frame.querySelector(".media__overlay")) return;
    const video = frame.querySelector("video");
    if (video) video.style.visibility = "hidden";

    /* Prefer a real watch link; otherwise fall back to a topic search so the
       viewer never reaches a dead end when a recording is missing. */
    const watchUrl = frame.getAttribute("data-watch") || "";
    const searchUrl = frame.getAttribute("data-search") || "";
    const link = watchUrl
      ? '<a class="media__cta" href="' + esc(watchUrl) + '" target="_blank" rel="noopener noreferrer">' +
          ICON.youtube + " Watch on YouTube" + ICON.external + "</a>"
      : (searchUrl
        ? '<a class="media__cta" href="' + esc(searchUrl) + '" target="_blank" rel="noopener noreferrer">' +
            ICON.youtube + " Find demonstrations on YouTube" + ICON.external + "</a>"
        : "");

    const overlay = document.createElement("div");
    overlay.className = "media__overlay" + (tall ? " media__ph--tall" : "");
    overlay.innerHTML =
      ICON.video +
      "<strong>Video not available</strong>" +
      "<span>" + (src
        ? "This recording could not be loaded" + (link ? ". You can still watch a demonstration on YouTube." : ".")
        : "No recording has been added yet" + (link ? ". You can still watch a demonstration on YouTube." : ".")) +
      "</span>" +
      link;
    frame.appendChild(overlay);
  }

  /* regular video for an individual section */
  /* Some experiments were written for the site rather than converted from a
     submitted lab-notebook file. Say so plainly instead of implying the whole
     set came from the student's own record. */
  function authoredNoticeHtml(experiment) {
    if (!experiment || experiment.authored !== true) return "";
    return (
      '<p class="notice notice--warn">' +
        '<strong>Added for this site.</strong> ' +
        esc(experiment.authoredNote || "This experiment is not part of the submitted lab record.") +
      "</p>"
    );
  }

  /* Data files each section actually touches, so the button only appears when
     there is a real file behind it. */
  var SECTION_FILES = {
    "1-a": ["StudentOutputs.csv", "StudentsOutputs.csv"],
    "1-b": ["Student.json"],
    "1-c": ["Student.xlsx"],
    "2-b": ["Engineer.db", "ds_experiment2b.db"],
    "5-a": ["iris.csv"]
  };

  function humanFileSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  /* Offers the section's Python source and the data files it reads or writes.
     The .py is built in the browser from the same string that feeds the Code
     Lab, so the download can never drift from the code shown on screen. */
  function downloadsHtml(experiment, section) {
    const key = experiment.id + "-" + section.id;
    const fileName = "experiment-" + experiment.id + "-" + section.id.toLowerCase() + ".py";
    const dataFiles = SECTION_FILES[key] || [];
    const code = String(section.code || "");

    const rows = [];
    if (code.trim()) {
      rows.push(
        '<div class="dl-row">' +
          '<div class="dl-row__text">' +
            '<b>Python source</b>' +
            "<span>" + esc(fileName) + " &middot; " + plural(code.split("\n").length, "line") +
                 " &middot; same code the Code Run page runs</span>" +
          "</div>" +
          '<button class="btn btn--ghost dl-btn" type="button" data-dl-src="' + esc(key) + '">' +
            ICON.download + " Download .py" +
          "</button>" +
        "</div>"
      );
    }

    dataFiles.forEach(function (f) {
      const href = "assets/downloads/" + f;
      rows.push(
        '<div class="dl-row">' +
          '<div class="dl-row__text">' +
            "<b>" + esc(f) + "</b>" +
            "<span>Data file used by this part</span>" +
          "</div>" +
          '<a class="btn btn--ghost dl-btn" href="' + esc(href) + '" download>' +
            ICON.download + " Download" +
          "</a>" +
        "</div>"
      );
    });

    if (!rows.length) return "";
    return (
      '<div class="downloads">' +
        '<h3 class="field-label"><span class="dot"></span>Download</h3>' +
        rows.join("") +
      "</div>"
    );
  }

  function sectionVideoHtml(section, experiment) {
    const src = section.video;
    const ytId = youtubeIdOf(section.youtubeVideo);
    const watchUrl = section.youtubeLink || (ytId ? "https://www.youtube.com/watch?v=" + ytId : "");
    const searchUrl = ytSearchUrl(resolveSearchQuery(experiment, section));
    const caption = videoCaptionHtml({
      title: "Part " + section.letter + " - " + section.title,
      desc: section.videoDescription || defaultVideoDesc(section)
    });

    /* A YouTube link takes priority: the embedded player gives real
       play/pause/scrub/fullscreen, which a linked file also does. */
    if (ytId) {
      return (
        '<div class="video-block">' +
          '<div class="media media--yt" data-watch="' + esc(watchUrl) + '" data-search="' + esc(searchUrl) + '">' +
            '<iframe class="media__embed" src="https://www.youtube-nocookie.com/embed/' + esc(ytId) +
              '?rel=0" title="Video for section ' + esc(section.letter) + '" ' +
              'loading="lazy" referrerpolicy="strict-origin-when-cross-origin" ' +
              'allow="accelerometer; autoplay; clipboard-write; encrypted-media; ' +
              'gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>' +
            '<div class="media__badges">' +
              '<span class="badge badge--live">' + ICON.youtube + " YOUTUBE</span>" +
            "</div>" +
            '<a class="media__watch" href="' + esc(watchUrl) + '" ' +
              'target="_blank" rel="noopener noreferrer">' + ICON.youtube + " Watch on YouTube</a>" +
          "</div>" +
          caption +
        "</div>"
      );
    }

    if (!src) {
      return (
        '<div class="video-block">' +
          '<div class="media" data-search="' + esc(searchUrl) + '">' +
            '<div class="media__ph media__ph--tall">' + ICON.video +
              "<strong>Video not added yet</strong>" +
              "<span>No recording has been added for Part " + esc(section.letter) + " yet. You can still find a demonstration on YouTube.</span>" +
              '<a class="media__cta" href="' + esc(searchUrl) + '" target="_blank" rel="noopener noreferrer">' +
                ICON.youtube + " Find demonstrations on YouTube" + ICON.external +
              "</a>" +
            "</div>" +
          "</div>" +
          caption +
        "</div>"
      );
    }

    return (
      '<div class="video-block">' +
        '<div class="media" data-watch="' + esc(watchUrl) + '" data-search="' + esc(searchUrl) + '">' +
          '<video class="media__video" src="' + esc(src) + '" controls playsinline preload="metadata" ' +
            'aria-label="Video for Part ' + esc(section.letter) + ': ' + esc(section.title) + '"></video>' +
        "</div>" +
        caption +
      "</div>"
    );
  }

  /* Short, honest description of what a part's recording shows. */
  function defaultVideoDesc(section) {
    return "Screen recording of Part " + section.letter + " - the Python code running and the output it produces.";
  }

  function youtubeIdOf(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const m = raw.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{6,}$/.test(raw) ? raw : "";
  }

  /* A YouTube search URL built from a plain-text query. Used only when a real
     recording is missing, so the viewer still reaches relevant material. It is
     never presented as one of the experiment's own recordings. */
  function ytSearchUrl(query) {
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent(String(query || "").trim());
  }

  /* Which search query to use for a missing recording: a section override, then
     the experiment override, otherwise a query built from the topic name. */
  function resolveSearchQuery(experiment, section) {
    if (section && section.videoSearchQuery) return section.videoSearchQuery;
    if (experiment && experiment.videoSearchQuery) return experiment.videoSearchQuery;
    const parts = [];
    if (experiment && experiment.name) parts.push(experiment.name);
    if (section && section.title) parts.push(section.title);
    parts.push("python");
    return parts.join(" ").trim();
  }

  /* Title + short description shown under a video player. */
  function videoCaptionHtml(opts) {
    const title = String((opts && opts.title) || "").trim();
    if (!title) return "";
    const desc = String((opts && opts.desc) || "").trim();
    return (
      '<figcaption class="media__caption">' +
        "<strong>" + esc(title) + "</strong>" +
        (desc ? "<span>" + esc(desc) + "</span>" : "") +
      "</figcaption>"
    );
  }

  function youtubeBlockHtml(experiment) {
    const id = youtubeIdOf(experiment.youtubeVideo);
    const media = id
      ? '<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) +
        '?rel=0" title="YouTube video for ' + esc(experiment.name) +
        '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>'
      : '<div class="media"><div class="media__ph">' + ICON.youtube +
        "<strong>YouTube video pending</strong>" +
        "<span>No YouTube walkthrough is configured for this experiment. Use the search below to find a matching demonstration.</span>" +
        '<a class="media__cta" href="' + esc(ytSearchUrl(resolveSearchQuery(experiment, null))) + '" ' +
          'target="_blank" rel="noopener noreferrer">' + ICON.youtube + " Search YouTube" + ICON.external + "</a>" +
        "</div></div>";

    const link = experiment.youtubeLink
      ? '<a class="link-row link-row--yt" href="' + esc(experiment.youtubeLink) + '" target="_blank" rel="noopener noreferrer">' +
          ICON.youtube +
          '<span class="link-row__text"><b>YouTube Link</b>' +
          '<span class="link-row__url">' + esc(experiment.youtubeLink) + "</span></span>" +
          ICON.external +
        "</a>"
      : '<div class="link-row link-row--yt">' + ICON.youtube +
          '<span class="link-row__text"><b>YouTube Link</b>' +
          '<span class="link-row__url">Set <code>youtubeLink</code> in data.js</span></span>' +
        "</div>";

    const gh = experiment.githubLink
      ? '<a class="link-row link-row--gh" href="' + esc(experiment.githubLink) + '" target="_blank" rel="noopener noreferrer">' +
          ICON.github +
          '<span class="link-row__text"><b>GitHub Link</b>' +
          '<span class="link-row__url">' + esc(experiment.githubLink) + "</span></span>" +
          ICON.external +
        "</a>"
      : '<div class="link-row link-row--gh">' + ICON.github +
          '<span class="link-row__text"><b>GitHub Link</b>' +
          '<span class="link-row__url">Set <code>githubLink</code> in data.js</span></span>' +
        "</div>";

    return (
      '<div class="stack-sm">' + media + link + gh + "</div>"
    );
  }

  /* ---------------------------------------------------------------------
     3. CODE VIEWER
     --------------------------------------------------------------------- */
  function codeViewerHtml(rawCode, fileName) {
    const code = String(rawCode || "").replace(/\s+$/, "");
    const lines = code ? code.split("\n") : [""];

    const rows = lines
      .map(function (line, i) {
        return (
          '<div class="code-line">' +
            '<span class="code-gutter">' + (i + 1) + "</span>" +
            '<span class="code-code">' + (highlightPython(line) || "&nbsp;") + "</span>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<div class="code">' +
        '<div class="code__bar">' +
          '<span class="code__dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="code__name">' + esc(fileName) + "</span>" +
          '<span class="code__bar-spacer"></span>' +
          '<span class="chip chip--accent">Python</span>' +
        "</div>" +
        '<div class="code-panel" data-code-panel tabindex="0">' +
          '<div class="code-table">' + rows + "</div>" +
        "</div>" +
        '<div class="code-foot">' +
          "<span>" + plural(lines.length, "line") + "</span>" +
          '<span class="code-foot__spacer"></span>' +
          '<button class="btn btn--sm" type="button" data-copy>' + ICON.copy + " Copy Code</button>" +
          '<button class="btn btn--sm btn--ghost" type="button" data-download>' + ICON.download + " .py</button>" +
        "</div>" +
      "</div>"
    );
  }

  function wireCodeViewer(root, code, fileName) {
    const copyBtn = $("[data-copy]", root);
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(code).then(function (ok) {
          toast(ok ? "Code copied to clipboard" : "Copy blocked by the browser - select the code manually");
          copyBtn.innerHTML = (ok ? ICON.check : ICON.copy) + " " + (ok ? "Copied" : "Copy Code");
          setTimeout(function () {
            copyBtn.innerHTML = ICON.copy + " Copy Code";
          }, 1900);
        });
      });
    }

    const dlBtn = $("[data-download]", root);
    if (dlBtn) {
      dlBtn.addEventListener("click", function () {
        const blob = new Blob([code], { type: "text/x-python;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
        toast("Downloaded " + fileName);
      });
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  /* ---------------------------------------------------------------------
     4. HOVER PREVIEW BEHAVIOUR
     --------------------------------------------------------------------- */
  function bindHoverPreview(frame) {
    const video = $("video", frame);
    if (!video) return;

    const soundBtn = $("[data-sound]", frame);
    let timer = null;

    // browsers only allow unattended autoplay when muted
    video.muted = true;
    if (soundBtn) soundBtn.classList.add("is-muted");

    function start() {
      clearInterval(timer);
      if (video.currentTime > 0.05) video.currentTime = 0;
      const attempt = video.play();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(function () {
          video.muted = true;           // fall back to muted autoplay
          if (soundBtn) soundBtn.classList.add("is-muted");
          video.play().catch(function () {});
        });
      }
      // keep the preview running for about ten seconds, then loop the clip
      timer = setInterval(function () {
        if (video.ended || video.currentTime >= PREVIEW_SECONDS) {
          video.currentTime = 0;
          video.play().catch(function () {});
        }
      }, 220);
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      video.pause();
      video.currentTime = 0;             // rewind on mouse leave
    }

    frame.addEventListener("mouseenter", start);
    frame.addEventListener("mouseleave", stop);
    frame.addEventListener("click", function (event) {
      if (event.target.closest("[data-sound]")) return;
      if (video.paused) { start(); } else { stop(); }
    });

    video.addEventListener("error", function () {
      stop();
      clearInterval(timer);
      showMediaFallback(frame, video.getAttribute("src") || "", false);
    });

    if (soundBtn) {
      soundBtn.addEventListener("click", function () {
        video.muted = !video.muted;
        soundBtn.classList.toggle("is-muted", video.muted);
        soundBtn.setAttribute("aria-label", video.muted ? "Unmute preview" : "Mute preview");
      });
    }
  }

  function wireAllPreviews(root) {
    $$("[data-preview]", root).forEach(bindHoverPreview);
  }

  function wireVideoErrors(root) {
    $$("video", root).forEach(function (video) {
      if (video.hasAttribute("controls")) {
        video.addEventListener("error", function () {
          showMediaFallback(video.parentElement, video.getAttribute("src") || "", true);
        });
      }
    });
  }

  /* ---------------------------------------------------------------------
     4b. PYTHON CODE LAB
     ---------------------------------------------------------------------
     Runs real Python in the browser with Pyodide (CPython compiled to
     WebAssembly) inside a Web Worker.

     Why a worker: Pyodide executes synchronously, so running it on the main
     thread would freeze the whole page and make the Stop button useless. The
     worker is built from a Blob URL, which keeps the site working when opened
     straight from the filesystem (a file:// worker script is blocked by
     Chrome, a blob:// one is not).

     Why not a server: the whole site stays double-click-and-open, with no
     install and no build step. The only cost is a one-time ~10 MB download
     of the Python runtime, after which the browser caches it.
     --------------------------------------------------------------------- */
  const PYODIDE_VERSION = "0.27.2";
  const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v" + PYODIDE_VERSION + "/full/";

  /* Source handed over by a section page's "Run this code" button. */
  let pendingLabCode = null;

  /* Survives route changes so the runtime is only downloaded once. */
  let labWorker = null;
  let labReady = false;
  let labBusy = false;

  const LAB_SAMPLES = {
    starter: [
      "# Digital Laboratory - Python 3.12",
      "# Press Run (or Ctrl+Enter). Output appears below, plots on the right.",
      "",
      "import pandas as pd",
      "import numpy as np",
      "",
      "marks = [78, 85, 90, 72, 88, 65, 70]",
      "df = pd.DataFrame({\"Marks\": marks})",
      "",
      "print(df)",
      "print(\"Mean:\", df[\"Marks\"].mean())",
      "print(\"Std :\", round(df[\"Marks\"].std(), 3))"
    ].join("\n"),
    plot: [
      "import matplotlib",
      "matplotlib.use(\"Agg\")",
      "import matplotlib.pyplot as plt",
      "import numpy as np",
      "",
      "x = np.linspace(0, 2 * np.pi, 200)",
      "plt.figure(figsize=(6, 3.6))",
      "plt.plot(x, np.sin(x), label=\"sin x\")",
      "plt.plot(x, np.cos(x), label=\"cos x\")",
      "plt.title(\"Trigonometric functions\")",
      "plt.grid(alpha=0.3)",
      "plt.legend()",
      "plt.show()",
      "print(\"figure rendered\")"
    ].join("\n"),
    data: [
      "import pandas as pd",
      "import numpy as np",
      "",
      "df = pd.DataFrame({",
      "    \"Department\": [\"CSE\"] * 5 + [\"ECE\"] * 5,",
      "    \"Marks\": [78, 85, 90, 72, 88, 65, 70, 82, 75, 80],",
      "})",
      "",
      "print(df.groupby(\"Department\")[\"Marks\"].agg([\"mean\", \"max\"]))",
      "",
      "q1 = df[\"Marks\"].quantile(0.25)",
      "q3 = df[\"Marks\"].quantile(0.75)",
      "iqr = q3 - q1",
      "outliers = df[(df[\"Marks\"] < q1 - 1.5 * iqr) | (df[\"Marks\"] > q3 + 1.5 * iqr)]",
      "print(\"IQR outliers:\")",
      "print(outliers if len(outliers) else \"none\")"
    ].join("\n")
  };

  /* The compiler screen reuses the existing Code Run engine/editor. These
     routes select a real language in its saved workspace instead of mounting
     parallel mock editors. */
  const COMPILER_TABS = [
    { slug: "code", label: "Code Run", language: "" },
    { slug: "python", label: "Python", language: "python" },
    { slug: "java", label: "Java", language: "java" },
    { slug: "sql", label: "SQL", language: "sql" },
    { slug: "javascript", label: "JavaScript", language: "javascript" },
    { slug: "html", label: "HTML", language: "html" },
    { slug: "css", label: "CSS", language: "css" },
    { slug: "c", label: "C", language: "c" },
    { slug: "cpp", label: "C++", language: "cpp" },
    { slug: "php", label: "PHP", language: "php" },
    { slug: "kotlin", label: "Kotlin", language: "kotlin" },
    { slug: "go", label: "Go", language: "go" },
    { slug: "rust", label: "Rust", language: "rust" },
    { slug: "csharp", label: "C#", language: "csharp" },
    { slug: "ruby", label: "Ruby", language: "ruby" },
    { slug: "bash", label: "Bash", language: "bash" },
    { slug: "swift", label: "Swift", language: "swift" },
    { slug: "scala", label: "Scala", language: "scala" },
    { slug: "perl", label: "Perl", language: "perl" },
    { slug: "r", label: "R", language: "r" },
    { slug: "elixir", label: "Elixir", language: "elixir" }
  ];

  function renderCompilerPage(activeSlug) {
    const active = COMPILER_TABS.some(function (tab) { return tab.slug === activeSlug; }) ? activeSlug : "code";
    return '<div class="page stack compiler-page">' +
      crumb([{ label: "Home", href: "#/dashboard" }, { label: "Compiler" }]) +
      '<header class="section-title-row compiler-heading">' +
        '<div><p class="eyebrow">DIGITAL LABORATORY · EXECUTION WORKSPACE</p>' +
        '<h1 class="preview-title"><span class="hl">Compiler</span></h1>' +
        '<p class="sec-sub">Choose a language to open its existing editor and execution engine.</p></div>' +
        '<span class="chip chip--accent">Browser + supported remote runtimes</span>' +
      '</header>' +
      '<nav class="compiler-tabs" role="tablist" aria-label="Compiler language">' +
        COMPILER_TABS.map(function (tab) {
          const selected = tab.slug === active;
          return '<a class="compiler-tab' + (selected ? ' is-active' : '') + '" role="tab"' +
            ' aria-selected="' + selected + '"' + (selected ? ' aria-current="page"' : '') +
            ' href="#/compiler/' + tab.slug + '" data-link>' + esc(tab.label) + '</a>';
        }).join("") +
      '</nav>' +
      '<div id="compilerHost" class="compiler-host" aria-live="polite"></div>' +
    '</div>';
  }

  function activateCompilerTab(slug) {
    $$(".compiler-tab").forEach(function (tab) {
      const active = tab.getAttribute("href") === "#/compiler/" + slug;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      if (active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
  }

  function mountCompilerPage(host, language) {
    if (window.DSCodeLab && typeof window.DSCodeLab.mount === "function") {
      window.DSCodeLab.mount(host, {
        language: language || "",
        compiler: true,
        onLanguageChange: function (id) {
          const tab = COMPILER_TABS.filter(function (item) { return item.language === id; })[0];
          go("#/compiler/" + (tab ? tab.slug : "code"));
        }
      });
      return;
    }
    host.innerHTML = '<div class="compiler-load-error" role="alert"><b>Compiler unavailable.</b> The existing Code Run module did not load, so no execution engine is available.</div>';
  }

  function renderCodeLab() {
    const carry = pendingLabCode;
    const seed = carry && carry.code ? carry.code : LAB_SAMPLES.starter;

    return (
      '<div class="page stack">' +
           crumb([{ label: "Home", href: "#/" }, { label: "Code Run" }]) +

        '<header class="section-title-row" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">' +
          '<span class="chip chip--gold">Python 3.12</span>' +
             '<h1 class="sec-title" style="margin:0">Code Run</h1>' +
          '<span class="exp-head__spacer"></span>' +
          '<span class="chip chip--accent" data-lab-runtime>Runtime not loaded</span>' +
        "</header>" +

        (carry && carry.code
          ? '<div class="lab-banner">' + ICON.link +
            "<span><b>Loaded from " + esc(carry.label) + "</b> &middot; " + esc(carry.title || "") + "</span>" +
            '<button class="lab-banner__x" type="button" data-lab-clear aria-label="Discard the loaded code">' + ICON.close + "</button>" +
          "</div>"
          : "") +

        '<p class="sec-sub">A real Python 3.12 interpreter running inside your browser via Pyodide. ' +
          "It supports the whole data-science stack used in these experiments &mdash; " +
          "<code>pandas</code>, <code>numpy</code>, <code>matplotlib</code>, <code>seaborn</code>, " +
          "<code>re</code>, <code>sqlite3</code> and the standard library. " +
          "Nothing you write is uploaded anywhere.</p>" +

        '<div class="lab-grid">' +

          '<section class="card lab-editor">' +
            '<div class="code__bar">' +
              "<span>main.py</span>" +
              '<span class="code__bar-spacer"></span>' +
              '<button class="btn btn--run" type="button" data-lab-run>' + ICON.play + " Run</button>" +
              '<button class="btn btn--stop" type="button" data-lab-stop disabled>' + ICON.stop + " Stop</button>" +
              '<button class="btn btn--ghost btn--sm" type="button" data-lab-reset>Reset</button>' +
            "</div>" +
            '<textarea class="lab-code" id="labEditor" spellcheck="false" autocomplete="off" ' +
              'autocapitalize="off" autocorrect="off" aria-label="Python source editor">' + esc(seed) + "</textarea>" +
            '<div class="lab-samples">' +
              "<span>Examples:</span>" +
              '<button class="btn btn--ghost btn--sm" type="button" data-lab-sample="starter">Starter</button>' +
              '<button class="btn btn--ghost btn--sm" type="button" data-lab-sample="plot">Plot</button>' +
              '<button class="btn btn--ghost btn--sm" type="button" data-lab-sample="data">Data cleaning</button>' +
            "</div>" +
          "</section>" +

          '<section class="card lab-out">' +
            '<div class="code__bar">' +
              "<span>Console</span>" +
              '<span class="code__bar-spacer"></span>' +
              '<button class="btn btn--ghost btn--sm" type="button" data-lab-clearout>Clear</button>' +
            "</div>" +
            '<div class="lab-console" id="labConsole">' +
              '<p class="lab-console__idle">Output will appear here. Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to run.</p>' +
            "</div>" +
            '<div class="lab-status" id="labStatus" hidden></div>' +
            '<div class="lab-figs" id="labFigs"></div>' +
          "</section>" +

        "</div>" +

        '<p class="lab-foot">' +
          ICON.info +
          " First run downloads the Python runtime (about 10 MB) from a public CDN and needs an internet connection. " +
          "After that your browser caches it and later runs start instantly, even offline. " +
          "Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to run, <kbd>Ctrl</kbd>+<kbd>.</kbd> to stop." +
        "</p>" +
      "</div>"
    );
  }

  /* Every DOM reference below is resolved at call time on purpose. The worker
     outlives individual renders, so its message handler must write to whatever
     Code Lab view is on screen *now* - holding on to the nodes from the first
     render would silently post output into a detached element. */
  function labRefs() {
    return {
      editor: $("#labEditor"),
      out: $("#labConsole"),
      figs: $("#labFigs"),
      status: $("#labStatus"),
      chip: $("[data-lab-runtime]"),
      run: $("[data-lab-run]"),
      stop: $("[data-lab-stop]")
    };
  }

  function labSetStatus(msg, kind) {
    const el = labRefs().status;
    if (!el) return;
    if (!msg) { el.hidden = true; return; }
    el.hidden = false;
    el.className = "lab-status lab-status--" + (kind || "info");
    el.textContent = msg;
  }

  function labSetRunning(on) {
    labBusy = on;
    const r = labRefs();
    if (r.run) r.run.disabled = on;
    if (r.stop) r.stop.disabled = !on;
    if (!r.chip) return;
    r.chip.textContent = on ? "Running..." : (labReady ? "Python 3.12 ready" : "Runtime not loaded");
    r.chip.classList.toggle("chip--accent", !labReady);
    r.chip.classList.toggle("chip--gold", labReady);
  }

  function labAppendOut(text, cls) {
    const box = labRefs().out;
    if (!box) return;
    const idle = box.querySelector(".lab-console__idle");
    if (idle) idle.remove();
    const line = document.createElement("div");
    line.className = "lab-console__line" + (cls ? " " + cls : "");
    line.textContent = text;
    box.appendChild(line);
    box.scrollTop = box.scrollHeight;
  }

  function labAddFigures(figsData) {
    const box = labRefs().figs;
    if (!box) return;
    figsData.forEach(function (src, i) {
      box.insertAdjacentHTML("beforeend",
        '<figure class="lab-fig"><img alt="Figure ' + (i + 1) + '" src="data:image/png;base64,' + esc(src) + '">' +
        "<figcaption>Figure " + (i + 1) + "</figcaption></figure>");
    });
  }

  function ensureLabWorker() {
    if (labWorker) return;

    /* The Python side: run the snippet, capture both streams, and export any
       matplotlib figures as base64 PNGs so they can be shown as images. */
    const wrapper = [
      "import sys, io, base64, json",
      "_o, _e = sys.stdout, sys.stderr",
      "_b = io.StringIO()",
      "sys.stdout = _b; sys.stderr = _b",
      "_err = None",
      "try:",
      '    exec(compile(_CODE, "<lab>", "exec"), {"__name__": "__main__"})',
      "except SystemExit:",
      "    pass",
      "except BaseException:",
      "    import traceback",
      "    _err = traceback.format_exc()",
      "_figs = []",
      "try:",
      "    import matplotlib",
      '    matplotlib.use("Agg")',
      "    import matplotlib.pyplot as _plt",
      "    for _n in list(_plt.get_fignums()):",
      "        _f = _plt.figure(_n)",
      "        _buf = io.BytesIO()",
      '        _f.savefig(_buf, format="png", dpi=110, bbox_inches="tight")',
      "        _figs.append(base64.b64encode(_buf.getvalue()).decode())",
      "        _plt.close(_f)",
      '    _plt.close("all")',
      "except Exception:",
      "    pass",
      "sys.stdout = _o; sys.stderr = _e",
      '_RESULT = json.dumps({"out": _b.getvalue(), "err": _err, "figs": _figs})'
    ].join("\n");

    const src = [
      "let py = null;",
      "const post = (m) => self.postMessage(m);",
      "const WRAP = " + JSON.stringify(wrapper) + ";",
      "self.onmessage = async (e) => {",
      "  const { code } = e.data;",
      "  try {",
      "    if (!py) {",
      '      post({ type: "status", msg: "Downloading the Python runtime (~10 MB, first run only)..." });',
      '      importScripts("' + PYODIDE_CDN + 'pyodide.js");',
      "      py = await loadPyodide({ indexURL: \"" + PYODIDE_CDN + "\" });",
      '      post({ type: "ready" });',
      "    }",
      '    post({ type: "status", msg: "Loading packages..." });',
      "    await py.loadPackagesFromImports(code);",
      '    post({ type: "status", msg: "Running..." });',
      "    py.globals.set(\"_CODE\", code);",
      "    py.runPython(WRAP);",
      '    post({ type: "done", data: JSON.parse(py.globals.get("_RESULT")) });',
      "  } catch (err) {",
      '    post({ type: "error", msg: (err && err.message) ? err.message : String(err) });',
      "  }",
      "};"
    ].join("\n");

    labWorker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));

    labWorker.onmessage = function (ev) {
      const msg = ev.data || {};
      if (msg.type === "status") { labSetStatus(msg.msg, "info"); return; }
      if (msg.type === "ready") { labReady = true; labSetStatus("", "info"); labSetRunning(false); return; }
      if (msg.type === "error") {
        labSetRunning(false);
        labSetStatus("Run failed", "error");
        labAppendOut(msg.msg, "lab-console__line--error");
        return;
      }
      if (msg.type === "done") {
        labSetRunning(false);
        labSetStatus("", "info");
        const d = msg.data || {};
        if (d.out && d.out.trim()) labAppendOut(d.out.replace(/\n$/, ""));
        if (d.err) labAppendOut(d.err.replace(/\n$/, ""), "lab-console__line--error");
        if (!((d.out || "").trim() || (d.err || "").trim())) labAppendOut("(no output)");
        labAddFigures(d.figs || []);
      }
    };

    labWorker.onerror = function (ev) {
      labSetRunning(false);
      labSetStatus("Python runtime unavailable", "error");
      labAppendOut(
        "Python could not start. This page runs Python inside your browser with " +
        "Pyodide, which is downloaded once from a public CDN - so the very first run " +
        "needs an internet connection. Check your connection (and any proxy or " +
        "firewall), then press Run again.\n\n" +
        "Once the runtime is cached, pandas, numpy, matplotlib and the rest work " +
        "offline." +
        ((ev && ev.message) ? "\n\nTechnical detail: " + ev.message : ""),
        "lab-console__line--error"
      );
    };
  }

  function labRun() {
    if (labBusy) return;
    const r = labRefs();
    if (r.figs) r.figs.innerHTML = "";
    if (r.out) r.out.innerHTML = "";
    labSetRunning(true);
    labSetStatus("Starting...", "info");
    ensureLabWorker();
    if (r.editor) labWorker.postMessage({ code: r.editor.value });
  }

  function labStop() {
    if (!labWorker) return;
    /* Terminating is the only way to interrupt synchronous CPython code. */
    labWorker.terminate();
    labWorker = null;
    labReady = false;
    labSetRunning(false);
    labSetStatus("Stopped", "warn");
    labAppendOut("(stopped by user)", "lab-console__line--warn");
  }

  function wireCodeLab() {
    const editor = $("#labEditor");
    if (!editor) return;

    /* Editor niceties: Tab inserts spaces, Ctrl+Enter runs, Ctrl+. stops. */
    editor.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        const s = editor.selectionStart, t = editor.selectionEnd;
        editor.value = editor.value.slice(0, s) + "    " + editor.value.slice(t);
        editor.selectionStart = editor.selectionEnd = s + 4;
      } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        labRun();
      } else if (e.key === "." && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        labStop();
      }
    });

    $("[data-lab-run]").addEventListener("click", labRun);
    $("[data-lab-stop]").addEventListener("click", labStop);

    $("[data-lab-reset]").addEventListener("click", function () {
      const box = labRefs().editor;
      if (box) box.value = pendingLabCode && pendingLabCode.code ? pendingLabCode.code : LAB_SAMPLES.starter;
      toast("Editor reset");
    });

    const clearBtn = $("[data-lab-clear]");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        pendingLabCode = null;
        go("#/codelab");
      });
    }

    $$("[data-lab-sample]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const box = labRefs().editor;
        if (box) box.value = LAB_SAMPLES[btn.getAttribute("data-lab-sample")] || "";
        toast("Example loaded");
      });
    });

    $("[data-lab-clearout]").addEventListener("click", function () {
      const r = labRefs();
      if (r.out) r.out.innerHTML = "";
      if (r.figs) r.figs.innerHTML = "";
    });

    labSetRunning(false);
  }

  /* ---------------------------------------------------------------------
     5. ROUTER
     --------------------------------------------------------------------- */
  const view = $("#view");

  function go(hash) {
    if (window.location.hash === hash) render();
    else window.location.hash = hash;
  }

  function parseRoute() {
    const raw = (window.location.hash || "#/").replace(/^#/, "");
    const parts = raw.split("/").filter(Boolean);
    return { name: parts[0] || "home", id: parts[1] || "", sid: parts[2] || "" };
  }

  function findExperiment(id) {
    return experiments.filter(function (e) { return String(e.id) === String(id); })[0] || null;
  }

  function findSection(experiment, sid) {
    return experiment.sections.filter(function (s) {
      return String(s.id) === String(sid) || String(s.letter) === String(sid);
    })[0] || null;
  }

  function crumb(items) {
    return '<nav class="breadcrumb">' + items.map(function (item, i) {
      const last = i === items.length - 1;
      const node = last || !item.href
        ? "<span>" + esc(item.label) + "</span>"
        : '<a href="' + esc(item.href) + '" data-link>' + ICON.arrowLeft + " " + esc(item.label) + "</a>";
      return last ? node : node + '<span aria-hidden="true">/</span>';
    }).join("") + "</nav>";
  }

  function notFound() {
    return (
      '<div class="page stack">' +
        crumb([{ label: "Home", href: "#/" }, { label: "Not found" }]) +
        '<div class="card card--pad center stack">' +
          '<h1 class="sec-title">That page does not exist</h1>' +
          '<p class="sec-sub" style="margin-inline:auto">The link may be out of date, or the experiment was renamed.</p>' +
          '<div class="center"><a class="btn btn--primary" href="#/" data-link>' + ICON.arrowLeft + " Back to the laboratory</a></div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ---------------------------------------------------------------------
     PAGE 1 - MAIN LABORATORY PAGE
     --------------------------------------------------------------------- */
  function renderHome() {
    const recent = experiments.slice(0, 3);
    const recentCards = recent.map(function (experiment) {
      return experimentCardHtml(experiment, "", true);
    }).join("");

    return (
      '<div class="page stack">' +

        '<section class="lab-hero" id="dashboardTop">' +
          '<div class="hero-left card">' +
            '<div class="hero-main">' +
              '<div class="hero-content">' +
                '<div class="hero-eyebrow">Digital Laboratory Platform</div>' +
                '<h1 class="hero-title">' + esc(laboratory.name) + "</h1>" +
                '<p class="hero-subtitle">Explore &bull; Experiment &bull; Build</p>' +
                '<p class="hero-desc">Learn, create, and experiment with data science through hands-on experiments, live code execution, and guided learning resources.</p>' +
                '<div class="hero-actions">' +
                  '<a class="btn btn--primary" href="#/catalogue" data-link>' + ICON.play + " Explore Experiments</a>" +
                  '<a class="btn btn--ghost" href="#/codelab" data-link>' + ICON.code + " Open Code Run</a>" +
                "</div>" +
              "</div>" +
              '<div class="hero-illustration" aria-hidden="true">' +
                '<div class="hero-glow hero-glow--a"></div>' +
                '<div class="hero-glow hero-glow--b"></div>' +
                '<div class="atom">' +
                  '<div class="atom__nucleus"></div>' +
                  '<div class="atom__orbit atom__orbit--a"><div class="atom__electron atom__electron--a"></div></div>' +
                  '<div class="atom__orbit atom__orbit--b"><div class="atom__electron atom__electron--b"></div></div>' +
                  '<div class="atom__orbit atom__orbit--c"><div class="atom__electron atom__electron--c"></div></div>' +
                "</div>" +
                '<div class="particle particle--1"></div>' +
                '<div class="particle particle--2"></div>' +
                '<div class="particle particle--3"></div>' +
                '<div class="particle particle--4"></div>' +
              "</div>" +
            "</div>" +
            '<div class="feature-labels">' +
              '<span class="feature-label">Learn Concepts</span>' +
              '<span class="feature-label">Try Experiments</span>' +
              '<span class="feature-label">Build Projects</span>' +
            "</div>" +
          "</div>" +
          '<div class="hero-right">' +
            studentCardHtml() +
          "</div>" +
        "</section>" +

        '<section class="home-recent card card--pad" id="recent-experiments" aria-label="Recent experiments">' +
          '<div class="exp-head section-title-row">' +
            '<div class="recent-heading">' +
              '<h2 class="exp-head__title"><span class="section-icon">' + ICON.flask + "</span>Recent Experiments</h2>" +
              '<p class="recent-heading__desc">Explore the latest hands-on data science practicals.</p>' +
            "</div>" +
            '<span class="exp-head__spacer"></span>' +
            '<a class="btn btn--sm btn--ghost" href="#/catalogue" data-link>View All Experiments' + ICON.arrowRight + "</a>" +
          "</div>" +
          '<div class="exp-grid" id="recentGrid">' + (recentCards || emptyStateHtml()) + "</div>" +
        "</section>" +

        '<section class="home-categories" aria-label="Laboratory sections">' +
          '<a class="home-category card" href="#/modules" data-link>' +
            '<span class="home-category__icon">' + ICON.book + "</span>" +
            '<span><strong>Modules</strong><small>Learn step by step.</small></span>' +
            '<span class="home-category__arrow">' + ICON.arrowRight + "</span>" +
          "</a>" +
          '<a class="home-category card" href="#/resources" data-link>' +
            '<span class="home-category__icon">' + ICON.doc + "</span>" +
            '<span><strong>Resources</strong><small>Notes &amp; materials.</small></span>' +
            '<span class="home-category__arrow">' + ICON.arrowRight + "</span>" +
          "</a>" +
          '<a class="home-category card" href="#/projects" data-link>' +
            '<span class="home-category__icon">' + ICON.layers + "</span>" +
            '<span><strong>Projects</strong><small>Build your ideas.</small></span>' +
            '<span class="home-category__arrow">' + ICON.arrowRight + "</span>" +
          "</a>" +
          '<a class="home-category card" href="#/tools" data-link>' +
            '<span class="home-category__icon">' + ICON.wrench + "</span>" +
            '<span><strong>Tools</strong><small>Useful utilities.</small></span>' +
            '<span class="home-category__arrow">' + ICON.arrowRight + "</span>" +
          "</a>" +
        "</section>" +

      "</div>"
    );
  }

  function emptyStateHtml() {
    return (
      '<div class="empty-state">' +
        ICON.search +
        "<h3>No experiments match your search</h3>" +
        '<p class="muted">Try a different keyword, or clear the search box to see all ' + plural(experiments.length, "experiment") + ".</p>" +
      "</div>"
    );
  }

  function wireHome() {
    const grid = $("#recentGrid");
    if (!grid) return;
    $$("[data-exp-card]", grid).forEach(function (card) {
      card.addEventListener("click", function () { go("#/experiment/" + encodeURIComponent(card.getAttribute("data-exp-card"))); });
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          go("#/experiment/" + encodeURIComponent(card.getAttribute("data-exp-card")));
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     PAGE 1b - STUDENT PROFILE  (dedicated profile page)
     --------------------------------------------------------------------- */
  function renderStudentProfile() {
    return (
      '<div class="page stack">' +
        crumb([{ label: "Home", href: "#/" }, { label: "Student Profile" }]) +

        '<section class="card card--pad" style="max-width:520px;margin-inline:auto;text-align:left">' +
          '<div class="profile-header" style="margin-bottom:10px">' +
            '<p class="eyebrow">' + esc(laboratory.name) + "</p>" +
            '<h1 class="preview-title"><span class="hl">Student Profile</span></h1>' +
            '<p class="sec-sub">Your laboratory profile and identification card. Use Edit Student Card to update your details; changes are saved in this browser.</p>' +
          "</div>" +
          studentCardHtml() +
        "</section>" +
      "</div>"
    );
  }

  /* ---------------------------------------------------------------------
     PAGE 2b - EXPERIMENTS CATALOGUE (dedicated experiments page)
     --------------------------------------------------------------------- */
  function renderCatalogue() {
    const cards = experiments
      .map(function (experiment) { return experimentCardHtml(experiment, ""); })
      .join("");

    return (
      '<div class="page stack">' +
        crumb([{ label: "Home", href: "#/" }, { label: "Experiments" }]) +

        '<section class="card card--pad">' +
          '<div class="exp-head section-title-row">' +
            '<h2 class="exp-head__title">Experiments</h2>' +
            '<span class="exp-head__count">' + plural(experiments.length, "experiment") + "</span>" +
            '<span class="exp-head__spacer"></span>' +
            '<div class="exp-head__actions">' +
              '<button class="btn btn--sm btn--ghost" id="catRestoreBtn" type="button">Restore Defaults</button>' +
              '<button class="btn btn--sm btn--add" id="catAddBtn" type="button">+ Add Experiment</button>' +
            "</div>" +
          "</div>" +

          '<div class="search" id="catSearch">' +
            '<div class="search__box">' +
              '<span class="search__icon">' + ICON.search + "</span>" +
              '<input class="search__input" id="catSearchInput" type="search" placeholder="Search experiments&hellip;" autocomplete="off" spellcheck="false" aria-label="Search experiments">' +
              '<button class="search__clear" id="catSearchClear" type="button" title="Clear search">' + ICON.close + "</button>" +
            "</div>" +
            '<div class="ac" id="catSearchResults" role="listbox"></div>' +
          "</div>" +

          '<div class="exp-head__hint" style="margin:10px 0 0;color:var(--text-dim);font-size:12.5px">Click a card to open its preview. Use the search box to filter by title, topic, library or code.</div>' +

          '<div class="exp-grid" id="catGrid">' + (cards || emptyStateHtml()) + "</div>" +
        "</section>" +
      "</div>"
    );
  }

  function wireCatalogue() {
    const grid = $("#catGrid");
    const input = $("#catSearchInput");
    const results = $("#catSearchResults");
    const wrapper = $("#catSearch");
    const addBtn = $("#catAddBtn");
    const restoreBtn = $("#catRestoreBtn");
    let activeIndex = -1;
    let visible = experiments.slice();

    if (!grid) return;

    function openExperiment(id) {
      closeList();
      go("#/experiment/" + id);
    }

    if (addBtn) addBtn.addEventListener("click", function () { openExpEditor(null, addBtn); });

    if (restoreBtn) restoreBtn.addEventListener("click", function () {
      const store = expStore();
      const changed = Object.keys(store.edits).length + store.deleted.length;
      if (!changed) {
        toast("The built-in experiments already match the default list");
        return;
      }
      confirmDialog({
        title: "Restore default experiments?",
        message: "Every change made to the built-in experiments, and every built-in experiment you deleted, will be discarded and replaced with the original list from data.js. Experiments you added are kept.",
        okLabel: "Restore defaults"
      }).then(function (ok) {
        if (!ok) return;
        const stored = restoreDefaultExperiments();
        render();
        toast(stored ? "Default experiments restored" : "Restored for this session only - browser storage is unavailable");
      });
    });

    if (grid) {
      $$("[data-exp-card]", grid).forEach(function (card) {
        card.addEventListener("click", function () { openExperiment(card.getAttribute("data-exp-card")); });
        card.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openExperiment(card.getAttribute("data-exp-card"));
          }
        });
      });
    }

    function haystack(e) {
      if (e.__hay) return e.__hay;
      const parts = [e.name, e.tagline, e.summary, e.objective, e.output, e.sourcePath, (e.tools || []).join(" ")];
      (e.sections || []).forEach(function (s) {
        parts.push(s.title);
        if (s.code) parts.push(s.code);
      });
      e.__hay = parts.join(" \u0001 ").toLowerCase();
      return e.__hay;
    }

    function matches(query) {
      const q = query.trim().toLowerCase();
      if (!q) return experiments.slice();
      return experiments.filter(function (e) {
        return haystack(e).indexOf(q) !== -1;
      });
    }

    function paintCards(query) {
      visible = matches(query);
      const q = query.trim();

      if (!visible.length) {
        grid.innerHTML = emptyStateHtml();
        return;
      }

      grid.innerHTML = visible
        .map(function (experiment) { return experimentCardHtml(experiment, q); })
        .join("");

      $$("[data-exp-card]", grid).forEach(function (card) {
        card.addEventListener("click", function () { openExperiment(card.getAttribute("data-exp-card")); });
        card.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openExperiment(card.getAttribute("data-exp-card"));
          }
        });
      });
    }

    function closeList() {
      if (!results) return;
      results.classList.remove("is-open");
      if (input) input.setAttribute("aria-expanded", "false");
      activeIndex = -1;
    }

    function paintList() {
      if (!input || !results) return;
      const q = input.value.trim();
      if (!q) return closeList();
      const found = matches(q).slice(0, 8);

      if (!found.length) {
        results.innerHTML = '<div class="ac__empty">No experiment matches &ldquo;' + esc(q) + "&rdquo;</div>";
      } else {
        results.innerHTML = found
          .map(function (e, i) {
            return (
              '<button class="ac__item" type="button" data-ac="' + e.id + '" role="option" ' +
                'aria-selected="' + (i === activeIndex) + '">' +
                '<span class="ac__num">' + e.id + "</span>" +
                '<span class="ac__name">' + highlightMatch(e.name, q) + "</span>" +
                '<span class="ac__meta">' + plural(e.sections.length, "part") + "</span>" +
              "</button>"
            );
          })
          .join("");
        $$("[data-ac]", results).forEach(function (btn) {
          btn.addEventListener("click", function () { openExperiment(btn.getAttribute("data-ac")); });
        });
      }

      results.classList.add("is-open");
      input.setAttribute("aria-expanded", "true");
      $$("[data-ac]", results).forEach(function (btn, i) {
        btn.classList.toggle("is-active", i === activeIndex);
      });
    }

    function move(delta) {
      if (!results) return;
      const items = $$("[data-ac]", results);
      if (!items.length) return;
      activeIndex = (activeIndex + delta + items.length) % items.length;
      items.forEach(function (btn, i) {
        btn.classList.toggle("is-active", i === activeIndex);
        btn.setAttribute("aria-selected", i === activeIndex);
      });
      items[activeIndex].scrollIntoView({ block: "nearest" });
    }

    if (input) {
      input.addEventListener("input", function () {
        if (wrapper) wrapper.classList.toggle("is-filled", input.value.length > 0);
        activeIndex = -1;
        paintCards(input.value);
        paintList();
      });

      input.addEventListener("focus", function () {
        if (input.value.trim()) paintList();
      });

      input.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
        else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
        else if (event.key === "Enter") {
          const items = $$("[data-ac]", results);
          if (items.length) {
            event.preventDefault();
            openExperiment(items[Math.max(activeIndex, 0)].getAttribute("data-ac"));
          }
        } else if (event.key === "Escape") {
          closeList();
          input.blur();
        }
      });
    }

    if ($("#catSearchClear")) {
      $("#catSearchClear").addEventListener("click", function () {
        input.value = "";
        if (wrapper) wrapper.classList.remove("is-filled");
        activeIndex = -1;
        paintCards("");
        closeList();
        input.focus();
      });
    }

    document.addEventListener("click", function (event) {
      if (wrapper && !wrapper.contains(event.target)) closeList();
    });

    document.addEventListener("keydown", function (event) {
      const tag = (event.target.tagName || "").toLowerCase();
      if (event.key === "/" && tag !== "input" && tag !== "textarea") {
        event.preventDefault();
        if (input) { input.focus(); input.select(); }
      }
      if (event.key === "Escape" && input && document.activeElement === input) closeList();
    });

    paintCards("");
  }

  /* ---------------------------------------------------------------------
     PAGE 2 - EXPERIMENT PREVIEW CARD
     --------------------------------------------------------------------- */
  function renderPreview(experiment) {
    return (
      '<div class="page stack">' +
        crumb([
          { label: "Home", href: "#/" },
          { label: "Experiment " + experiment.id }
        ]) +

        '<section class="split" style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(18px,2.6vw,30px);align-items:start">' +
          previewVideoHtml(experiment) +
          '<div class="preview-aside">' +
            '<p class="eyebrow">Experiment ' + experiment.id + "</p>" +
            '<h1 class="preview-title"><span class="hl">' + esc(experiment.name) + "</span></h1>" +
            '<p class="sec-sub">' + esc(experiment.tagline || "") + "</p>" +
            authoredNoticeHtml(experiment) +
            '<div class="meta-row">' +
              '<span class="chip chip--accent">' + plural(experiment.sections.length, "part") + "</span>" +
              '<span class="chip">' + esc(labMeta.subjectCode) + "</span>" +
              '<span class="chip">' + esc(labMeta.academicYear) + "</span>" +
              '<span class="chip">~' + PREVIEW_SECONDS + "s preview</span>" +
            "</div>" +
            experimentTagsHtml(experiment) +
            sourceRefHtml(experiment) +
            '<div>' +
              "<h3 class=\"field-label\"><span class=\"dot\"></span>Parts in this experiment</h3>" +
              '<ul class="mini-list">' + experiment.sections.map(function (s) {
                return "<li><b>" + esc(s.letter) + "</b><span>" + esc(s.title) + "</span></li>";
              }).join("") + "</ul>" +
            "</div>" +
            '<div class="exp-actions">' +
              '<button class="btn btn--sm" id="editExpBtn" type="button">' + ICON.pencil + " Edit / Update</button>" +
              '<button class="btn btn--sm btn--danger" id="deleteExpBtn" type="button">Delete</button>' +
            "</div>" +
          "</div>" +
        "</section>" +

        '<button class="overview-cta" type="button" id="overviewBtn">' +
          '<span class="overview-cta__label">' + ICON.doc +
            "<span><h2>Overview</h2>" +
            "<p>Read the full description, watch the YouTube walkthrough and open any part A / B / C &hellip;</p></span>" +
          "</span>" +
          '<span class="overview-cta__arrow">' + ICON.arrowRight + "</span>" +
        "</button>" +

      "</div>"
    );
  }

  function wirePreviewPage(experiment) {
    wireAllPreviews(document);
    const btn = $("#overviewBtn");
    if (btn) btn.addEventListener("click", function () { go("#/overview/" + experiment.id); });

    const editBtn = $("#editExpBtn");
    if (editBtn) {
      editBtn.addEventListener("click", function () { openExpEditor(experiment, editBtn); });
    }

    const deleteBtn = $("#deleteExpBtn");
    if (deleteBtn) {
      deleteBtn.addEventListener("click", function () {
        confirmDialog({
          title: "Delete Experiment " + experiment.id + "?",
          message: experiment.name + " will be removed from the catalogue, from search and from the module it belongs to. Built-in experiments can be brought back later with Restore Defaults.",
          okLabel: "Delete experiment",
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          const stored = removeExperiment(experiment.id);
          go("#/catalogue");
          toast(stored ? "Experiment " + experiment.id + " deleted" : "Deleted for this session only - browser storage is unavailable");
        });
      });
    }
  }

  /* ---------------------------------------------------------------------
     PAGE 3 - EXPERIMENT OVERVIEW / DETAILS
     --------------------------------------------------------------------- */
  function renderOverview(experiment) {
    const mod = effectiveModule(experiment);
    const modRow = mod
      ? '<div class="idcard__field"><dt>Module</dt><dd>' + esc(mod) + "</dd></div>"
      : "";
    const modChip = mod
      ? '<div class="meta-row"><span class="chip chip--gold">Module ' + esc(mod) + "</span></div>"
      : "";
    const toolsChips = (experiment.tools || []).length
      ? '<div class="meta-row">' + experiment.tools.map(function (name) {
          return '<span class="chip">' + esc(String(name)) + "</span>";
        }).join("") + "</div>"
      : "";
    const parts = experiment.sections
      .map(function (s) {
        return (
          '<button class="part" type="button" data-part="' + esc(s.id) + '" aria-label="Open section ' + esc(s.letter) + '">' +
            '<span class="part__letter">' + esc(s.letter) + "</span>" +
            '<span class="part__label">' + esc(s.title.split(" ").slice(0, 3).join(" ")) + "</span>" +
          "</button>"
        );
      })
      .join("");

    return (
      '<div class="page stack">' +
        crumb([
          { label: "Home", href: "#/" },
          { label: "Experiment " + experiment.id, href: "#/experiment/" + experiment.id },
          { label: "Overview" }
        ]) +

        '<section class="split" style="display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(18px,2.6vw,30px);align-items:start">' +
          previewVideoHtml(experiment) +
          '<div class="preview-aside">' +
            '<p class="eyebrow">Experiment ' + experiment.id + "</p>" +
            '<h1 class="preview-title"><span class="hl">' + esc(experiment.name) + "</span></h1>" +
            '<p class="sec-sub">' + esc(experiment.tagline || "") + "</p>" +
            authoredNoticeHtml(experiment) +
            modChip +
            "<div>" +
              '<h3 class="field-label"><span class="dot"></span>Experiment sections &middot; ' +
                plural(experiment.sections.length, "part") + "</h3>" +
              '<div class="parts">' + parts + "</div>" +
            "</div>" +
          "</div>" +
        "</section>" +

        '<section class="split" style="display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(18px,2.6vw,30px);align-items:start">' +
          '<div class="card card--pad">' +
            '<h2 class="field-label"><span class="dot"></span>YouTube video</h2>' +
            youtubeBlockHtml(experiment) +
            (experiment.objective
              ? '<h2 class="field-label" style="margin-top:22px"><span class="dot"></span>Objective</h2>' +
                '<p class="summary">' + esc(experiment.objective) + "</p>"
              : "") +
            '<h2 class="field-label" style="margin-top:22px"><span class="dot"></span>Summary of Experiment</h2>' +
            '<p class="summary">' + esc(experiment.summary || "Summary pending - set `summary` in assets/js/data.js.") + "</p>" +
            (experiment.output
              ? '<h2 class="field-label" style="margin-top:22px"><span class="dot"></span>Output / Result</h2>' +
                '<p class="summary">' + esc(experiment.output) + "</p>"
              : "") +
          "</div>" +

          '<div class="card card--pad">' +
            '<h2 class="field-label"><span class="dot"></span>At a glance</h2>' +
            '<dl class="idcard__fields" style="margin-bottom:18px">' +
              "<div class=\"idcard__field\"><dt>Subject Code</dt><dd>" + esc(labMeta.subjectCode) + "</dd></div>" +
              "<div class=\"idcard__field\"><dt>Laboratory</dt><dd>" + esc(laboratory.name) + "</dd></div>" +
              "<div class=\"idcard__field\"><dt>Experiment</dt><dd>" + experiment.id + "</dd></div>" +
              "<div class=\"idcard__field\"><dt>Sections</dt><dd>" + plural(experiment.sections.length, "part") + "</dd></div>" +
              "<div class=\"idcard__field\"><dt>Academic Year</dt><dd>" + esc(labMeta.academicYear) + "</dd></div>" +
              modRow +
            "</dl>" +
            (toolsChips
              ? '<h3 class="field-label"><span class="dot"></span>Tools used</h3>' + toolsChips
              : "") +
            "<h3 class=\"field-label\" style=\"margin-top:18px\"><span class=\"dot\"></span>All sections</h3>" +
            '<ul class="mini-list">' + experiment.sections.map(function (s) {
              return "<li><b>" + esc(s.letter) + "</b><span>" + esc(s.title) + "</span></li>";
            }).join("") + "</ul>" +
            (experiment.sourcePath ? '<div style="margin-top:18px">' + sourceRefHtml(experiment) + "</div>" : "") +
          "</div>" +
        "</section>" +

        '<div class="pager">' +
          '<a class="btn btn--ghost" href="#/experiment/' + experiment.id + '" data-link>' + ICON.arrowLeft + " Back to preview</a>" +
          '<a class="btn btn--primary" href="#/section/' + experiment.id + "/" + experiment.sections[0].id + '" data-link>' +
            "Open part " + esc(experiment.sections[0].letter) + ICON.arrowRight +
          "</a>" +
        "</div>" +

      "</div>"
    );
  }

  function wireOverview(experiment) {
    wireAllPreviews(document);
    $$("[data-part]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        go("#/section/" + experiment.id + "/" + btn.getAttribute("data-part"));
      });
    });
  }

  /* ---------------------------------------------------------------------
     PAGE 4 - INDIVIDUAL EXPERIMENT SECTION
     --------------------------------------------------------------------- */
  function renderSection(experiment, section) {
    const siblings = experiment.sections;
    const at = siblings.indexOf(section);
    const prev = at > 0 ? siblings[at - 1] : null;
    const next = at < siblings.length - 1 ? siblings[at + 1] : null;
    const code = String(section.code || "");
    const fileName = "experiment-" + experiment.id + "-" + section.id.toLowerCase() + ".py";

    const output = section.outputImage
      ? '<figure class="output-figure">' +
          '<h2 class="field-label"><span class="dot"></span>Output</h2>' +
          '<img src="' + esc(section.outputImage) + '" alt="Output produced by section ' + esc(section.letter) + '" loading="lazy">' +
          "<figcaption>" + esc(section.title) + "</figcaption>" +
        "</figure>"
      : "";

    /* Notes carried over from the lab notebook: what the part does, the key
       points, and the traps worth knowing before running it. */
    const sectionNotes = section.notes || section.content || "";
    const notes = sectionNotes
      ? '<div class="refbox">' +
          '<h3 class="field-label"><span class="dot"></span>Notes</h3>' +
          '<pre class="refbox__pre">' + esc(String(sectionNotes)) + "</pre>" +
        "</div>"
      : "";

    return (
      '<div class="page stack">' +
        crumb([
          { label: "Home", href: "#/" },
          { label: "Experiment " + experiment.id, href: "#/experiment/" + experiment.id },
          { label: "Overview", href: "#/overview/" + experiment.id },
          { label: section.letter }
        ]) +

        '<header class="section-title-row" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">' +
          '<span class="chip chip--gold">Experiment ' + experiment.id + "</span>" +
          '<h1 class="sec-title" style="margin:0">' + esc(experiment.name) + "</h1>" +
          '<span class="exp-head__spacer"></span>' +
          '<span class="chip chip--accent" style="font-size:15px;padding:9px 16px">Part ' + esc(section.letter) + "</span>" +
        "</header>" +

        authoredNoticeHtml(experiment) +

        '<section class="split" style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(18px,2.6vw,30px);align-items:start">' +

          /* LEFT : video, then the code block underneath it */
          "<div>" +
            sectionVideoHtml(section, experiment) +
            (code ? '<div style="margin-top:22px">' +
              '<h2 class="field-label"><span class="dot"></span>Code</h2>' +
              codeViewerHtml(code, fileName) +
              '<div class="code-runbar">' +
                '<button class="btn btn--run" type="button" data-run-code>' + ICON.play + " Run this code</button>" +
                '<span class="code-runbar__hint">Opens Code Run with this part pre-loaded</span>' +
              "</div></div>" : "") +
          "</div>" +

          /* RIGHT : details for this part */
          '<aside class="card card--pad stack">' +
            '<div>' +
              '<p class="eyebrow">Experiment ' + experiment.id + " &middot; Part " + esc(section.letter) + "</p>" +
              '<h2 class="sec-title" style="font-size:clamp(19px,2.3vw,24px)">' + esc(section.title) + "</h2>" +
            "</div>" +
            '<dl class="idcard__fields">' +
              '<div class="idcard__field"><dt>Experiment</dt><dd>' + experiment.id + "</dd></div>" +
              '<div class="idcard__field"><dt>Part</dt><dd>' + esc(section.letter) + "</dd></div>" +
              '<div class="idcard__field"><dt>Language</dt><dd>Python</dd></div>' +
              '<div class="idcard__field"><dt>Lines</dt><dd>' + (code ? plural(code.split("\n").length, "line") : "0") + "</dd></div>" +
              '<div class="idcard__field"><dt>Subject</dt><dd>' + esc(labMeta.subjectCode) + "</dd></div>" +
            "</dl>" +
            output +
            notes +
            downloadsHtml(experiment, section) +
            '<div>' +
              '<h3 class="field-label"><span class="dot"></span>Jump to part</h3>' +
              '<div class="parts">' + siblings.map(function (s) {
                const active = s.id === section.id;
                return '<button class="part" type="button" data-goto="' + esc(s.id) + '" ' +
                  (active ? 'style="border-color:var(--accent);box-shadow:var(--glow)"' : "") + '>' +
                  '<span class="part__letter">' + esc(s.letter) + "</span>" +
                  '<span class="part__label">' + (active ? "current" : "part " + esc(s.letter)) + "</span>" +
                "</button>";
              }).join("") + "</div>" +
            "</div>" +
          "</aside>" +

        "</section>" +

        '<div class="pager">' +
          (prev
            ? '<a class="btn btn--ghost" href="#/section/' + experiment.id + "/" + prev.id + '" data-link>' +
                ICON.arrowLeft + " Part " + esc(prev.letter) + "</a>"
            : '<a class="btn btn--ghost" href="#/overview/' + experiment.id + '" data-link>' + ICON.arrowLeft + " Overview</a>") +
          (next
            ? '<a class="btn btn--primary" href="#/section/' + experiment.id + "/" + next.id + '" data-link>' +
                "Part " + esc(next.letter) + ICON.arrowRight + "</a>"
            : '<a class="btn btn--primary" href="#/overview/' + experiment.id + '" data-link>Back to overview ' + ICON.arrowRight + "</a>") +
        "</div>" +

      "</div>"
    );
  }

  function wireSection(experiment, section) {
    wireVideoErrors(document);
    wireCodeViewer(document, String(section.code || ""), "experiment-" + experiment.id + "-" + section.id.toLowerCase() + ".py");

    /* "Run this code" -> Code Lab, carrying this part's source across. */
    $$("[data-run-code]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pendingLabCode = {
          code: String(section.code || ""),
          label: "Experiment " + experiment.id + " · Part " + section.letter,
          title: section.title
        };
        go("#/codelab");
      });
    });

    $$("[data-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        go("#/section/" + experiment.id + "/" + btn.getAttribute("data-goto"));
      });
    });

    /* Save the .py. Built from the same string the Code Lab runs, so the
       file on disk is byte-identical to the code shown on the page. */
    $$("[data-dl-src]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const name = "experiment-" + experiment.id + "-" + section.id.toLowerCase() + ".py";
        const header =
          "# Experiment " + experiment.id + " - Part " + section.letter + "\n" +
          "# " + section.title + "\n" +
          "# " + labMeta.subjectCode + "  " + labMeta.academicYear + "\n" +
          "#\n" +
          "# Source as shown on the Digital Laboratory site.\n\n";
        const blob = new Blob([header + String(section.code || "")], { type: "text/x-python;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        /* release the object URL once the browser has taken the file */
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast("Downloaded " + name);
      });
    });

    if (section.outputImage) {
      const img = $(".output-figure img");
      if (img) {
        img.addEventListener("error", function () {
          img.closest(".output-figure").style.display = "none";
        });
      }
    }
  }

  /* ---------------------------------------------------------------------
     PAGE - MODULES  (syllabus, mapped to the experiments in data.js)
     --------------------------------------------------------------------- */
  function renderModules() {
    const cards = modules.map(function (m) {
      const list = moduleExperiments(m);
      const items = list.map(function (exp) {
        return (
          "<li><b>" + esc(String(exp.id)) + "</b><span>" +
            '<a href="#/experiment/' + esc(String(exp.id)) + '" data-link>' + esc(exp.name) + "</a>" +
          "</span></li>"
        );
      }).join("");

      const num = esc(String(m.number));
      const openBtn = m.pdf
        ? '<a class="btn btn--sm btn--primary module__open" href="' + esc(m.pdf) + '" ' +
            'target="_blank" rel="noopener" aria-label="Open Module ' + num + " PDF: " + esc(m.title) + '">' +
            "Open" + ICON.external + "</a>"
        : "";
      return (
        '<article class="card card--pad module">' +
          '<h2 class="sec-title" style="margin:0">Module ' + num + " \u2014 " + esc(m.title) + "</h2>" +
          '<div class="module__actions">' +
            openBtn +
            '<button class="btn btn--sm btn--ghost module__btn" type="button" ' +
              'data-module-toggle="' + num + '" aria-expanded="false" aria-controls="module-body-' + num + '">' +
              "View Module</button>" +
          "</div>" +
          '<div class="module__body" id="module-body-' + num + '" hidden>' +
            '<p class="sec-sub">' + esc(m.description) + "</p>" +
            '<h3 class="field-label"><span class="dot"></span>Experiments in this module &middot; ' +
              plural(list.length, "experiment") + "</h3>" +
            '<ul class="mini-list">' + (items || "<li><span>No experiments mapped yet.</span></li>") + "</ul>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    return (
      '<div class="page stack">' +
        crumb([{ label: "Home", href: "#/" }, { label: "Modules" }]) +

        '<section class="card card--pad">' +
          '<p class="eyebrow">' + esc(laboratory.name) + "</p>" +
          '<h1 class="preview-title"><span class="hl">Modules</span></h1>' +
          '<p class="sec-sub">The laboratory syllabus is split into ' + plural(modules.length, "module") +
            ", following the same order as the experiment catalogue. Each module lists the experiments that cover it.</p>" +
          '<div class="meta-row">' +
            '<span class="chip">' + plural(modules.length, "module") + "</span>" +
            '<span class="chip">' + plural(experiments.length, "experiment") + "</span>" +
            '<span class="chip">' + esc(labMeta.subjectCode) + "</span>" +
          "</div>" +
        "</section>" +

        '<div class="exp-grid">' + cards + "</div>" +
      "</div>"
    );
  }

  /* Each module card keeps its details collapsed behind a compact
     "View Module" button; opening one shows that module's description and
     the experiments mapped to it in data.js. */
  function wireModules() {
    const toggles = $$("[data-module-toggle]");
    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const body = document.getElementById(btn.getAttribute("aria-controls"));
        if (!body) return;
        const open = body.hidden;
        body.hidden = !open;
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.textContent = open ? "Hide Module" : "View Module";
        btn.classList.toggle("is-open", open);
      });
    });
  }

  /* ---------------------------------------------------------------------
     PAGE - TOOLS  (libraries actually used by the experiment code)
     --------------------------------------------------------------------- */
  function renderTools() {
    const cards = tools.map(function (t) {
      const links = toolExperiments(t).map(function (exp) {
        return '<a class="chip" href="#/experiment/' + esc(String(exp.id)) + '" data-link>Experiment ' +
          esc(String(exp.id)) + "</a>";
      }).join("");
      const where = t.where
        ? '<a class="chip chip--accent" href="' + esc(t.whereHref || "#/codelab") + '" data-link>' + esc(t.where) + "</a>"
        : "";
      const related = (links + where) ||
        '<span class="chip">Not used directly</span>';

      return (
        '<article class="card card--pad">' +
          '<p class="eyebrow">' + esc(t.kind || "Tool") + "</p>" +
          '<h2 class="sec-title" style="margin:0">' + esc(t.name) + "</h2>" +
          '<p class="sec-sub">' + esc(t.definition) + "</p>" +
          '<h3 class="field-label"><span class="dot"></span>Used in this laboratory</h3>' +
          '<p class="summary">' + esc(t.use) + "</p>" +
          '<h3 class="field-label"><span class="dot"></span>Related experiments</h3>' +
          '<div class="meta-row">' + related + "</div>" +
        "</article>"
      );
    }).join("");

    return (
      '<div class="page stack">' +
        crumb([{ label: "Home", href: "#/" }, { label: "Tools" }]) +

        '<section class="card card--pad">' +
          '<p class="eyebrow">' + esc(laboratory.name) + "</p>" +
          '<h1 class="preview-title"><span class="hl">Tools</span></h1>' +
          '<p class="sec-sub">Everything listed here is taken from the experiment source code in this ' +
            "laboratory - libraries, formats and runtimes the experiments really use. Nothing has been added just because it is popular.</p>" +
          '<div class="meta-row">' +
            '<span class="chip">' + plural(tools.length, "tool") + "</span>" +
            '<span class="chip">' + plural(experiments.length, "experiment") + "</span>" +
            '<a class="chip chip--accent" href="#/codelab" data-link>Try them in Code Run</a>' +
          "</div>" +
        "</section>" +

        '<div class="exp-grid">' + cards + "</div>" +
      "</div>"
    );
  }

  /* ---------------------------------------------------------------------
     PAGE - RESOURCES  (official language, library and practical materials)
     --------------------------------------------------------------------- */
  function renderResources() {
    const items = [];
    function addTopics(category, group, practical, topics) {
      topics.forEach(function (topic) {
        items.push({ category: category, group: group, title: topic[0], description: topic[1],
          url: topic[2], practical: practical || "", kind: "Official documentation" });
      });
    }

    const python = "https://docs.python.org/3/";
    addTopics("Programming Languages", "Python", "#/experiment/1", [
      ["Python tutorial", "Language tutorial from the official Python documentation.", python + "tutorial/"],
      ["Syntax and built-in data types", "Numbers, strings, sequences, mappings and other built-in types.", python + "library/stdtypes.html"],
      ["Conditions and loops", "if statements, for loops, range and loop control.", python + "tutorial/controlflow.html"],
      ["Functions", "Defining functions, arguments, return values and scopes.", python + "tutorial/controlflow.html#defining-functions"],
      ["Lists, tuples, sets and dictionaries", "Core collection types and common operations.", python + "tutorial/datastructures.html"],
      ["File handling", "Reading and writing text and binary files.", python + "tutorial/inputoutput.html#reading-and-writing-files"],
      ["Exception handling", "Handling exceptions with try, except, else and finally.", python + "tutorial/errors.html"],
      ["Classes and objects", "Classes, instances, inheritance and namespaces.", python + "tutorial/classes.html"]
    ]);

    const sqlite = "https://www.sqlite.org/";
    addTopics("Programming Languages", "SQL · SQLite dialect", "#/codelab/sql", [
      ["SQL basics and syntax", "SQLite SQL language reference; this compiler executes SQLite, not a MySQL server.", sqlite + "lang.html"],
      ["CREATE TABLE", "Table definitions, column types and table constraints.", sqlite + "lang_createtable.html"],
      ["INSERT", "Insert one or multiple rows into a table.", sqlite + "lang_insert.html"],
      ["SELECT and WHERE", "Query expressions, filtering, joins and result columns.", sqlite + "lang_select.html"],
      ["ORDER BY and LIMIT", "Sort result rows and limit the returned range.", sqlite + "lang_select.html#orderby"],
      ["UPDATE", "Update values in existing rows.", sqlite + "lang_update.html"],
      ["DELETE", "Delete rows from a table.", sqlite + "lang_delete.html"],
      ["Aggregate functions", "COUNT, SUM, AVG, MIN, MAX and related functions.", sqlite + "lang_aggfunc.html"],
      ["GROUP BY and HAVING", "Group rows and filter aggregate groups.", sqlite + "lang_select.html#resultset"],
      ["JOINs", "Join behavior and join constraints in SQLite SELECT statements.", sqlite + "lang_select.html#join"],
      ["Subqueries", "Nested SELECT statements and expression subqueries.", sqlite + "lang_expr.html#subq"],
      ["Constraints", "PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK and NOT NULL.", sqlite + "lang_createtable.html#constraints"],
      ["Transactions and savepoints", "BEGIN, COMMIT, ROLLBACK and SAVEPOINT commands.", sqlite + "lang_transaction.html"],
      ["SQLite and MySQL syntax", "SQLite has no server-managed CREATE DATABASE or USE; this compiler maps those two commands to local databases.", sqlite + "quirks.html"]
    ]);

    const java = "https://docs.oracle.com/javase/tutorial/";
    addTopics("Programming Languages", "Java", "#/codelab/java", [
      ["Java tutorials", "Oracle's Java learning trail and language documentation.", java],
      ["Java basics", "Getting started with the Java platform and first programs.", java + "getStarted/"],
      ["Data types and operators", "Variables, primitive types, arrays and operators.", java + "java/nutsandbolts/"],
      ["Conditions and loops", "Control flow, branching and iteration statements.", java + "java/nutsandbolts/flow.html"],
      ["Arrays and strings", "Array syntax, traversal and string handling.", java + "java/nutsandbolts/arrays.html"],
      ["Object-oriented programming", "Classes, objects, inheritance and interfaces.", java + "java/concepts/"],
      ["Collections", "The Java Collections Framework and its interfaces.", java + "collections/"],
      ["Exception handling", "Throwing, catching and handling exceptions.", java + "essential/exceptions/"],
      ["File handling", "File and stream I/O concepts.", java + "essential/io/"]
    ]);

    addTopics("Programming Languages", "HTML", "#/codelab/html", [
      ["HTML documentation", "Elements, attributes and semantic document structure.", "https://developer.mozilla.org/en-US/docs/Web/HTML"],
      ["HTML forms", "Form controls, labels, validation and submission.", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms"]
    ]);
    addTopics("Programming Languages", "CSS", "#/codelab/css", [
      ["CSS documentation", "Selectors, properties, values and the cascade.", "https://developer.mozilla.org/en-US/docs/Web/CSS"],
      ["CSS layout", "Responsive layout techniques including Grid and Flexbox.", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout"]
    ]);
    addTopics("Programming Languages", "JavaScript", "#/codelab/javascript", [
      ["JavaScript guide", "Core language concepts and reference material.", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"],
      ["JavaScript fundamentals", "Variables, functions, control flow and data structures.", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting"]
    ]);

    addTopics("Libraries & Tools", "pandas · Data analysis", "#/experiment/1", [
      ["Series and DataFrames", "Create and inspect pandas' core data structures.", "https://pandas.pydata.org/docs/user_guide/dsintro.html"],
      ["Read and write CSV files", "Load tabular text data and write it back to disk.", "https://pandas.pydata.org/docs/user_guide/io.html#csv-text-files"],
      ["Selection and filtering", "Select rows and columns with loc, iloc and boolean masks.", "https://pandas.pydata.org/docs/user_guide/indexing.html"],
      ["Missing data", "Detect, remove and fill missing values.", "https://pandas.pydata.org/docs/user_guide/missing_data.html"],
      ["Grouping and aggregation", "Split-apply-combine workflows with groupby.", "https://pandas.pydata.org/docs/user_guide/groupby.html"],
      ["Merging and joining", "Combine DataFrames with merge and join.", "https://pandas.pydata.org/docs/user_guide/merging.html"],
      ["Exporting data", "Write DataFrames to CSV, JSON and Excel formats.", "https://pandas.pydata.org/docs/user_guide/io.html"]
    ]);
    addTopics("Libraries & Tools", "NumPy · Numerical computing", "#/experiment/3", [
      ["Array creation", "Create arrays from data and with NumPy routines.", "https://numpy.org/doc/stable/user/basics.creation.html"],
      ["Indexing arrays", "Index, slice and select NumPy array values.", "https://numpy.org/doc/stable/user/basics.indexing.html"],
      ["Vectorized operations", "Universal functions and element-wise operations.", "https://numpy.org/doc/stable/user/basics.ufuncs.html"],
      ["Reshaping arrays", "Change array shapes and combine dimensions.", "https://numpy.org/doc/stable/user/quickstart.html#changing-the-shape-of-an-array"],
      ["Aggregations", "Compute sums, means, minima and other reductions.", "https://numpy.org/doc/stable/user/basics.ufuncs.html"]
    ]);
    addTopics("Libraries & Tools", "Matplotlib · Visualization", "#/experiment/5", [
      ["Quick start", "A first figure, axes and plotting call.", "https://matplotlib.org/stable/users/explain/quick_start.html"],
      ["Line charts", "Plot lines and customize visual properties.", "https://matplotlib.org/stable/plot_types/basic/plot.html"],
      ["Bar charts", "Create grouped and stacked bar charts.", "https://matplotlib.org/stable/plot_types/basic/bar.html"],
      ["Histograms", "Display the distribution of numerical values.", "https://matplotlib.org/stable/plot_types/stats/hist_plot.html"],
      ["Scatter plots", "Show the relationship between paired observations.", "https://matplotlib.org/stable/plot_types/basic/scatter_plot.html"],
      ["Labels, legends and saved figures", "Annotate charts and save them in supported formats.", "https://matplotlib.org/stable/users/explain/axes/legend_guide.html"]
    ]);
    addTopics("Libraries & Tools", "Seaborn · Statistical plots", "#/experiment/5", [
      ["Seaborn tutorial", "Overview of statistical visualization with Seaborn.", "https://seaborn.pydata.org/tutorial.html"],
      ["Distribution plots", "Visualize univariate and bivariate distributions.", "https://seaborn.pydata.org/tutorial/distributions.html"],
      ["Categorical plots", "Compare distributions across categories.", "https://seaborn.pydata.org/tutorial/categorical.html"],
      ["Relational plots", "Explore relationships with scatter and line plots.", "https://seaborn.pydata.org/tutorial/relational.html"]
    ]);
    addTopics("Libraries & Tools", "scikit-learn · Machine learning", "#/experiment/9", [
      ["Getting started", "Estimator API, fitting and prediction basics.", "https://scikit-learn.org/stable/getting_started.html"],
      ["Preprocessing", "Scale and transform numeric features.", "https://scikit-learn.org/stable/modules/preprocessing.html"],
      ["Training and testing", "Split data for training and evaluation.", "https://scikit-learn.org/stable/modules/cross_validation.html"],
      ["K-means clustering", "Partition observations into clusters.", "https://scikit-learn.org/stable/modules/clustering.html#k-means"],
      ["Clustering evaluation", "Evaluate clusters with measures including silhouette.", "https://scikit-learn.org/stable/modules/clustering.html#clustering-performance-evaluation"],
      ["Model evaluation", "Metrics and validation strategies.", "https://scikit-learn.org/stable/modules/model_evaluation.html"]
    ]);
    addTopics("Libraries & Tools", "SQLite · Relational database", "#/codelab/sql", [
      ["Create tables", "Define SQLite tables and constraints.", sqlite + "lang_createtable.html"],
      ["CRUD operations", "Insert, query, update and delete data.", sqlite + "lang.html"],
      ["Joins", "Combine rows from related tables.", sqlite + "lang_select.html#join"],
      ["Constraints", "Enforce keys, uniqueness and checks.", sqlite + "lang_createtable.html#constraints"],
      ["Transactions", "Control atomic operations with transactions and savepoints.", sqlite + "lang_transaction.html"]
    ]);
    addTopics("Libraries & Tools", "Requests · HTTP", "#/experiment/2", [
      ["Quickstart", "HTTP requests, responses, status codes and JSON.", "https://requests.readthedocs.io/en/latest/user/quickstart/"],
      ["Headers and authentication", "Configure headers and authentication for HTTP calls.", "https://requests.readthedocs.io/en/latest/user/quickstart/#custom-headers"],
      ["Timeouts and errors", "Handle request failures and set timeouts.", "https://requests.readthedocs.io/en/latest/user/quickstart/#errors-and-exceptions"]
    ]);
    addTopics("Libraries & Tools", "Beautiful Soup · HTML parsing", "#/experiment/8", [
      ["Beautiful Soup documentation", "Parse HTML and XML documents with Beautiful Soup.", "https://www.crummy.com/software/BeautifulSoup/bs4/doc/"],
      ["Find elements", "Search a parsed tree with find and find_all.", "https://www.crummy.com/software/BeautifulSoup/bs4/doc/#find-all"],
      ["Navigate the tree", "Move through parents, children and sibling elements.", "https://www.crummy.com/software/BeautifulSoup/bs4/doc/#navigating-the-tree"],
      ["Extract text", "Read element text and attributes from parsed markup.", "https://www.crummy.com/software/BeautifulSoup/bs4/doc/#get-text"]
    ]);
    addTopics("Libraries & Tools", "Jupyter Notebook", "#/experiment/7", [
      ["Jupyter documentation", "Official Jupyter project documentation and notebook resources.", "https://docs.jupyter.org/"]
    ]);

    const materials = [];
    modules.forEach(function (module) {
      if (module.pdf) materials.push({ category: "Study Materials", group: "Module PDFs", title: module.title,
        description: "Module " + module.number + " study notes in the website's included PDF.",
        url: module.pdf, local: true, kind: "PDF · Module " + module.number });
    });
    [
      ["assets/downloads/iris.csv", "Iris dataset", "CSV dataset referenced by the visualization and grouping practicals.", "Dataset · CSV", "#/experiment/5"],
      ["assets/downloads/StudentOutputs.csv", "Student outputs", "CSV output included with the file-format experiment.", "Dataset · CSV", "#/experiment/1"],
      ["assets/downloads/StudentsOutputs.csv", "Students outputs", "CSV file included with the file-format experiment.", "Dataset · CSV", "#/experiment/1"],
      ["assets/downloads/Student.json", "Student records", "JSON export created by the file-format experiment.", "Data file · JSON", "#/experiment/1"],
      ["assets/downloads/Student.xlsx", "Student workbook", "Excel workbook included with the file-format experiment.", "Data file · Excel", "#/experiment/1"],
      ["assets/downloads/Engineer.db", "Engineer SQLite database", "Database file included with Experiment 2.", "Database · SQLite", "#/experiment/2"],
      ["assets/downloads/ds_experiment2b.db", "Experiment 2B SQLite database", "Database file included with Experiment 2.", "Database · SQLite", "#/experiment/2"],
      ["assets/downloads/Exp7.ipynb", "Experiment 7 notebook", "Notebook file for grouping and aggregation practicals.", "Notebook · Jupyter", "#/experiment/7"]
    ].forEach(function (item) {
      materials.push({ category: "Study Materials", group: "Datasets & practical files", url: item[0],
        title: item[1], description: item[2], kind: item[3], practical: item[4], local: true });
    });
    experiments.forEach(function (experiment) {
      materials.push({ category: "Study Materials", group: "Experiment catalogue", title: "Experiment " + experiment.id + " · " + experiment.name,
        description: experiment.tagline || experiment.summary || "Open the practical, source code and available materials.",
        kind: "Practical", practical: "#/experiment/" + experiment.id });
      (experiment.sections || []).forEach(function (section) {
        if (!section.video || !/^assets\/videos\//.test(section.video)) return;
        materials.push({ category: "Study Materials", group: "Practical videos", title: "Experiment " + experiment.id + " · Part " + (section.letter || ""),
          description: section.videoDescription || section.title || experiment.name,
          kind: "MP4 practical video", url: section.video, local: true });
      });
    });
    items.push.apply(items, materials);

    const categories = [];
    items.forEach(function (item) { if (categories.indexOf(item.category) < 0) categories.push(item.category); });
    const cardHtml = function (r) {
      const search = (r.title + " " + r.description + " " + r.group + " " + r.kind).toLowerCase();
      const icon = r.category === "Programming Languages" ? ICON.code : r.category === "Libraries & Tools" ? ICON.wrench : (r.kind || "").indexOf("video") !== -1 ? ICON.play : ICON.doc;
      const localUrl = r.url ? esc(r.url) : "";
      const documentationAction = r.url && !r.local
        ? '<a class="btn btn--sm btn--primary" href="' + localUrl + '" target="_blank" rel="noopener noreferrer">' + ICON.external + " Official Docs</a>"
        : r.url && r.local && r.kind.indexOf("video") !== -1
          ? '<a class="btn btn--sm btn--primary" href="' + localUrl + '" target="_blank" rel="noopener">' + ICON.play + " Watch Demo</a>"
          : r.url && r.local
            ? '<a class="btn btn--sm btn--primary" href="' + localUrl + '" target="_blank" rel="noopener" download>' + ICON.download + " Download</a>"
            : "";
      const practicalAction = r.practical
        ? '<a class="btn btn--sm btn--ghost" href="' + esc(r.practical) + '" data-link>' +
            (r.practical === "#/codelab/sql" ? ICON.code + " Open SQL Compiler" : ICON.arrowRight + " Open Practical") + "</a>"
        : "";
      return '<article class="resource-card" data-resource-card data-category="' + esc(r.category) + '" data-search="' + esc(search) + '">' +
        '<div class="resource-card__icon" aria-hidden="true">' + icon + '</div>' +
        '<div class="resource-card__body"><div class="resource-card__meta"><span>' + esc(r.group) + '</span><span>' + esc(r.kind) + '</span></div>' +
        '<h3>' + esc(r.title) + '</h3><p>' + esc(r.description) + '</p></div>' +
        '<div class="resource-card__actions">' + documentationAction + practicalAction + '</div></article>';
    };
    const sections = categories.map(function (category) {
      const categoryItems = items.filter(function (item) { return item.category === category; });
      const groups = [];
      categoryItems.forEach(function (item) { if (groups.indexOf(item.group) < 0) groups.push(item.group); });
      return '<section class="resource-section" data-resource-section="' + esc(category) + '">' +
        '<header class="resource-section__head"><h2>' + esc(category) + '</h2><span>' + categoryItems.length + (categoryItems.length === 1 ? " resource" : " resources") + '</span></header>' +
        groups.map(function (group) {
          const groupItems = categoryItems.filter(function (item) { return item.group === group; });
          return '<div class="resource-group"><h3>' + esc(group) + '<span>' + groupItems.length + '</span></h3><div class="resource-grid">' + groupItems.map(cardHtml).join("") + '</div></div>';
        }).join("") + '</section>';
    }).join("");
    return (
      '<div class="page stack">' +
        crumb([{ label: "Home", href: "#/" }, { label: "Resources" }]) +

        '<section class="resource-hero card card--pad">' +
          '<p class="eyebrow">' + esc(laboratory.name) + ' · LEARNING LIBRARY</p>' +
          '<h1 class="preview-title"><span class="hl">Learning Resources</span></h1>' +
          '<p class="sec-sub">Explore official documentation, programming languages, libraries, practical examples, datasets, and learning materials used in Digital Laboratory experiments.</p>' +
          '<label class="resource-search"><span class="sr-only">Search resources</span><span aria-hidden="true">' + ICON.search + '</span><input id="resourceSearch" type="search" placeholder="Search languages, libraries, topics and practicals…" autocomplete="off"><kbd>/</kbd></label>' +
          '<div class="resource-filters" role="group" aria-label="Filter resource categories"><button class="resource-filter is-active" type="button" data-resource-filter="all">All <span>' + items.length + '</span></button>' + categories.map(function (cat) {
            return '<button class="resource-filter" type="button" data-resource-filter="' + esc(cat) + '">' + esc(cat) + '<span>' + items.filter(function (r) { return r.category === cat; }).length + '</span></button>';
          }).join("") + '</div>' +
        "</section>" +
        '<div id="resourceLibrary">' + sections + '</div>' +
        '<p class="resource-empty" id="resourceEmpty" hidden>No resources match this search. Try another term or clear the category filter.</p>' +
      "</div>"
    );
  }

  function wireResources() {
    const search = $("#resourceSearch");
    const library = $("#resourceLibrary");
    const empty = $("#resourceEmpty");
    if (!search || !library) return;
    let category = "all";
    function filter() {
      const term = search.value.trim().toLowerCase();
      let visible = 0;
      $$('[data-resource-card]', library).forEach(function (card) {
        const match = (category === "all" || card.getAttribute("data-category") === category) &&
          card.getAttribute("data-search").indexOf(term) !== -1;
        card.hidden = !match;
        if (match) visible++;
      });
      $$('[data-resource-section]', library).forEach(function (section) {
        section.hidden = !Array.prototype.some.call($$('[data-resource-card]', section), function (card) { return !card.hidden; });
      });
      empty.hidden = visible > 0;
    }
    search.addEventListener("input", filter);
    $$('[data-resource-filter]').forEach(function (button) {
      button.addEventListener("click", function () {
        category = button.getAttribute("data-resource-filter");
        $$('[data-resource-filter]').forEach(function (item) {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        filter();
      });
      button.setAttribute("aria-pressed", String(button.getAttribute("data-resource-filter") === "all"));
    });
  }

  /* ---------------------------------------------------------------------
     PAGE - PROJECTS  (capstone / case-study projects)
     --------------------------------------------------------------------- */
  function renderProjects() {
    const cards = projects.length
      ? projects.map(function (p) {
          const techs = p.technologies.map(function (t) {
            return '<span class="chip">' + esc(t) + "</span>";
          }).join("");
          return (
            '<article class="card card--pad project-card">' +
              '<p class="eyebrow">' + esc(p.category) + " &middot; " + esc(p.status) + "</p>" +
              '<h2 class="sec-title" style="margin:0">' + esc(p.title) + "</h2>" +
              '<p class="sec-sub">' + esc(p.description) + "</p>" +
              '<div class="meta-row" style="margin:14px 0 0">' + techs + "</div>" +
              '<div class="module__actions" style="margin-top:16px">' +
                '<a class="btn btn--sm btn--primary" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + ICON.external + " Open Project</a>" +
              "</div>" +
            "</article>"
          );
        }).join("")
      : '<div class="empty-state">' +
        ICON.layers +
        "<h3>No projects</h3>" +
        '<p class="muted">The Projects page is currently empty. Experiments are available on the Experiments page.</p>' +
      "</div>";

    return (
      '<div class="page stack">' +
        crumb([{ label: "Home", href: "#/" }, { label: "Projects" }]) +

        '<section class="card card--pad">' +
          '<p class="eyebrow">' + esc(laboratory.name) + "</p>" +
          '<h1 class="preview-title"><span class="hl">Projects</span></h1>' +
          '<p class="sec-sub">Completed data-science and programming projects.</p>' +
        "</section>" +

        '<div class="exp-grid">' + cards + "</div>" +
      "</div>"
    );
  }

  /* ---------------------------------------------------------------------
     6. RENDER CONTROLLER
     --------------------------------------------------------------------- */
  function render() {
    const route = parseRoute();
    try { applyPageTheme(route); } catch (e) {}
    const scrollY = window.scrollY;
    let pageTitle = laboratory.name;

    switch (route.name) {
      /* The laboratory's root routes all open the Dashboard/Home page:
         an empty hash, "#/" (name "home") and "#/dashboard". Anything
         else falls through to default, which shows the Not Found page. */
      case "":
      case "home":
      case "dashboard":
        view.innerHTML = renderHome();
        wireHome();
        pageTitle = "Home - " + laboratory.name;
        scrollToBlock("#dashboardTop");
        break;

      /* Top-bar navigation targets. These reuse the main page so the
         required 4-step experiment flow is never duplicated or altered;
         they simply bring the relevant block into view. */
      case "catalogue":
        view.innerHTML = renderCatalogue();
        wireCatalogue();
        pageTitle = "Experiments - " + laboratory.name;
        break;

      case "student":
        view.innerHTML = renderStudentProfile();
        pageTitle = "Student Profile - " + laboratory.name;
        break;

      case "compiler": {
        const slug = COMPILER_TABS.some(function (tab) { return tab.slug === route.id; }) ? route.id : "code";
        const selected = COMPILER_TABS.filter(function (tab) { return tab.slug === slug; })[0];
        const existingHost = document.getElementById("compilerHost");
        if (existingHost) {
          activateCompilerTab(slug);
          const languageSelect = document.querySelector("#langSelect");
          if (selected.language && languageSelect && languageSelect.value !== selected.language &&
              window.DSCodeLab && typeof window.DSCodeLab.selectLanguage === "function") {
            window.DSCodeLab.selectLanguage(selected.language);
          }
        } else {
          view.innerHTML = renderCompilerPage(slug);
          mountCompilerPage(document.getElementById("compilerHost"), selected.language);
        }
        pageTitle = "Compiler - " + laboratory.name;
        break;
      }

      case "codelab": {
        const carry = pendingLabCode;
        pageTitle = "Code Run - " + laboratory.name;
        if (window.DSCodeLab && typeof window.DSCodeLab.mount === "function") {
          view.innerHTML = '<div id="lab2Host"></div>';
          window.DSCodeLab.mount(document.getElementById("lab2Host"), {
            code: carry ? carry.code : "",
            name: carry ? carry.label : "",
            language: route.id || ""
          });
          pendingLabCode = null;
        } else {
          view.innerHTML = renderCodeLab();
          wireCodeLab();
        }
        break;
      }

      case "modules":
        view.innerHTML = renderModules();
        wireModules();
        pageTitle = "Modules - " + laboratory.name;
        break;

      case "tools":
        view.innerHTML = renderTools();
        pageTitle = "Tools - " + laboratory.name;
        break;

      case "resources":
        view.innerHTML = renderResources();
        wireResources();
        pageTitle = "Resources - " + laboratory.name;
        break;

      case "projects":
        view.innerHTML = renderProjects();
        pageTitle = "Projects - " + laboratory.name;
        break;

      case "experiment": {
        const exp = findExperiment(route.id);
        if (!exp) { view.innerHTML = notFound(); break; }
        view.innerHTML = renderPreview(exp);
        wirePreviewPage(exp);
        pageTitle = "Experiment " + exp.id + " - " + exp.name;
        break;
      }

      case "overview": {
        const exp = findExperiment(route.id);
        if (!exp) { view.innerHTML = notFound(); break; }
        view.innerHTML = renderOverview(exp);
        wireOverview(exp);
        pageTitle = "Overview - Experiment " + exp.id + " - " + exp.name;
        break;
      }

      case "section": {
        const exp = findExperiment(route.id);
        const sec = exp ? findSection(exp, route.sid) : null;
        if (!exp || !sec) { view.innerHTML = notFound(); break; }
        view.innerHTML = renderSection(exp, sec);
        wireSection(exp, sec);
        pageTitle = "Experiment " + exp.id + " (" + sec.letter + ") - " + exp.name;
        break;
      }

      default:
        view.innerHTML = notFound();
        pageTitle = "Page not found - " + laboratory.name;
    }

    document.title = pageTitle;
    paintNav();
    if (scrollY > 0) window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* Scrolls a block into view once the router has swapped the DOM. */
  function scrollToBlock(selector) {
    const target = $(selector);
    if (!target) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* Highlights whichever top-bar link matches the current route. */
  function applyPageTheme(route) {
    var root = document.documentElement;
    var name = typeof route === "string" ? route : (route && route.name) || "";
    if (name === "codelab" || name === "compiler") root.setAttribute("data-theme", "code");
    else if (name === "catalogue" || name === "experiment" || name === "overview" || name === "section") root.setAttribute("data-theme", "experiments");
    else if (name === "modules" || name === "tools") root.setAttribute("data-theme", "modules");
    else if (name === "resources") root.setAttribute("data-theme", "resources");
    else if (name === "projects") root.setAttribute("data-theme", "projects");
    else if (name === "profile" || name === "student") root.setAttribute("data-theme", "profile");
    else root.setAttribute("data-theme", "home");
  }

function paintNav() {
    const route = parseRoute();
    let active = "dashboard";
    if (route.name === "catalogue") active = "catalogue";
    else if (route.name === "student") active = "student";
    else if (route.name === "codelab" || route.name === "compiler") active = "compiler";
    else if (route.name === "modules") active = "modules";
    else if (route.name === "tools") active = "tools";
    else if (route.name === "resources") active = "resources";
    else if (route.name === "projects") active = "projects";
    else if (route.name === "experiment" || route.name === "overview" || route.name === "section") active = "catalogue";
    $$(".topnav__link").forEach(function (link) {
      const on = link.getAttribute("data-nav") === active;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  /* ---------------------------------------------------------------------
     7. BRANDING + THEME
     --------------------------------------------------------------------- */
  function paintBranding() {
    $$("[data-bind]").forEach(function (node) {
      const path = node.getAttribute("data-bind").split(".");
      let value = window;
      for (let i = 0; i < path.length; i++) {
        if (value == null) break;
        value = value[path[i]];
      }
      if (value != null) node.textContent = value;
    });
    if (!document.title) {
      document.title = laboratory.name;
    }
    paintSocial();
  }

  /* Renders the GitHub / LinkedIn buttons defined by `social` in data.js.
     A blank URL in data.js hides that button automatically. The same markup is
     reused by the Student Card, so links appear in both places. */
  function socialLinksHtml() {
    const cfg = window.social || {};
    const links = [];

    if (cfg.githubUrl) {
      links.push(
        '<a class="social-btn" href="' + esc(cfg.githubUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>' +
          "<span>GitHub" + (cfg.githubLabel ? "<em>" + esc(cfg.githubLabel) + "</em>" : "") + "</span>" +
        "</a>"
      );
    }

    if (cfg.linkedinUrl) {
      links.push(
        '<a class="social-btn" href="' + esc(cfg.linkedinUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M4.98 3.5A2.5 2.5 0 1 0 5 8.5a2.5 2.5 0 0 0 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.71h.05c.53-1 1.83-2.06 3.76-2.06C21.4 8.65 22 11 22 14.02V21h-4v-6.2c0-1.48-.03-3.39-2.06-3.39-2.07 0-2.39 1.61-2.39 3.28V21h-4V9Z"/></svg>' +
          "<span>LinkedIn" + (cfg.linkedinLabel ? "<em>" + esc(cfg.linkedinLabel) + "</em>" : "") + "</span>" +
        "</a>"
      );
    }

    if (cfg.email) {
      links.push(
        '<a class="social-btn" href="mailto:' + esc(cfg.email) + '">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3 5h18v14H3V5Zm2 2v.4l7 4.6 7-4.6V7H5Zm14 2.7-6.4 4.2a1 1 0 0 1-1.2 0L5 9.7V17h14V9.7Z"/></svg>' +
          "<span>Email<em>" + esc(cfg.email) + "</em></span>" +
        "</a>"
      );
    }

    return links.join("");
  }

  /* Exactly three small circular social icons for the Student Card. A URL
     left empty renders the icon as an inactive hint instead of a link, so
     the row always shows GitHub / LinkedIn / Instagram. */
  function socialIconsHtml() {
    const cfg = window.social || {};
    const items = [
      { key: "githubUrl", label: "GitHub", icon: ICON.github },
      { key: "linkedinUrl", label: "LinkedIn", icon: ICON.linkedin },
      { key: "instagramUrl", label: "Instagram", icon: ICON.instagram }
    ];
    return items.map(function (i) {
      const url = cfg[i.key];
      if (url) {
        return (
          '<a class="soc" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" ' +
            'aria-label="' + esc(i.label) + '">' + i.icon + "</a>"
        );
      }
      return (
        '<span class="soc is-empty" title="Add your ' + esc(i.label) +
          " URL via Edit Student Card" + '" aria-label="' + esc(i.label) + ' (not set)">' + i.icon + "</span>"
      );
    }).join("");
  }

  function paintSocial() {
    const host = $("#footerSocial");
    if (!host) return;
    host.innerHTML = socialLinksHtml();
    host.hidden = !host.innerHTML;
  }

  function initTheme() {
    const saved = localStorage.getItem("dsl-theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    /* The shared theme toggle lives in assets/js/nav.js and is bound there for
       every page (including this DS hub), so app.js does not attach its own
       listener to #themeToggle. */
  }

  /* ---------------------------------------------------------------------
     8. BOOT
     --------------------------------------------------------------------- */
  document.addEventListener("click", function (event) {
    const editBtn = event.target.closest("#editCardBtn");
    if (editBtn) {
      event.preventDefault();
      openCardEditor(editBtn);
      return;
    }
    const link = event.target.closest("a[data-link]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href.charAt(0) !== "#") return;
    event.preventDefault();
    go(href);
  });

  window.addEventListener("hashchange", render);

  /* Keeps --topbar-h equal to the real rendered height of the sticky top bar,
     so scroll-padding-top can never drift out of sync with the layout (it
     changes as the nav wraps onto more lines on narrow screens). */
  function syncTopbarHeight() {
    const bar = $(".topbar");
    if (!bar) return;
    const h = Math.round(bar.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--topbar-h", h + "px");
  }
  window.addEventListener("resize", syncTopbarHeight);
  window.addEventListener("load", syncTopbarHeight);

  restoreStudentCard();
  rebuildExperiments();
  paintBranding();
  initTheme();
  render();
  syncTopbarHeight();
})();
