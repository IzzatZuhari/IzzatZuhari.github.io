/* Kaunter 4 v2 — presentation-only hooks. Gameplay remains engine-owned. */
(() => {
  "use strict";

  const VERSION = "2.0.1";
  const app = document.querySelector("#app");
  const overlay = document.querySelector("#ov");
  let composing = false;
  let refreshQueued = false;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  // ambience
  function installAmbience() {
    if (!app || document.querySelector("#k4-ambience")) return;
    const ambience = make("div");
    ambience.id = "k4-ambience";
    ambience.setAttribute("aria-hidden", "true");

    const motes = [
      [9, 4, 15, -4],
      [18, 3, 18, -12],
      [29, 5, 21, -8],
      [43, 3, 16, -14],
      [57, 4, 19, -2],
      [68, 3, 22, -17],
      [79, 5, 17, -7],
      [91, 3, 20, -11],
    ];
    motes.forEach(([x, size, duration, delay]) => {
      const mote = make("i", "k4-mote");
      mote.style.setProperty("--x", `${x}%`);
      mote.style.setProperty("--s", `${size}px`);
      mote.style.setProperty("--d", `${duration}s`);
      mote.style.setProperty("--delay", `${delay}s`);
      ambience.append(mote);
    });
    ambience.append(make("i", "k4-leaf-shadow"));
    document.querySelector("#tint")?.after(ambience);
  }

  function decorateOffice() {
    const booth = document.querySelector("#booth");
    if (booth && !document.querySelector("#k4-office-sign")) {
      const sign = make(
        "div",
        "",
        "Pejabat Daerah Seri Murni · Kaunter Perkhidmatan 4",
      );
      sign.id = "k4-office-sign";
      sign.setAttribute("aria-hidden", "true");
      booth.prepend(sign);
    }
  }

  // homepage composition
  function sectionLabel(text) {
    return make("div", "k4-section-label", text);
  }

  function syncMenuSelection() {
    document.querySelectorAll(".k4-mode-grid .m").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.classList.contains("on")),
      );
    });
    document.querySelectorAll(".k4-role-row [data-b]").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.classList.contains("on2")),
      );
    });
  }

  function composeHomepage() {
    if (!overlay || composing) return;
    const start = overlay.querySelector("#go");
    if (start && overlay.querySelector(".k4-home-card")) {
      overlay.classList.add("k4-home");
      syncMenuSelection();
      return;
    }
    const modes = [...overlay.querySelectorAll(":scope > .m")];

    if (!start || !modes.length) {
      overlay.classList.remove("k4-home");
      return;
    }
    overlay.classList.add("k4-home");
    composing = true;
    try {
      const card = make("section", "k4-home-card");
      card.setAttribute("aria-label", "Menu utama Kaunter 4");

      const version = [...overlay.children].find(
        (node) => node.tagName === "SMALL" && /v\d/.test(node.textContent),
      );
      if (version) {
        version.textContent = `v${VERSION}`;
        version.classList.add("k4-version");
        card.append(version);
      }

      overlay.querySelector(":scope > .e")?.remove();
      const title = overlay.querySelector(":scope > h1");
      const subtitles = [...overlay.querySelectorAll(":scope > p.sub")];
      const subtitle = subtitles[0];
      const roleNote = subtitles[1];

      const brand = make("header", "k4-brand");
      const crest = make("div", "k4-crest", "K4");
      crest.setAttribute("aria-hidden", "true");
      brand.append(crest);
      if (title) {
        title.id = "k4-title";
        brand.append(title);
      }
      if (subtitle) brand.append(subtitle);
      card.append(brand, sectionLabel("Pilih jenis syif"));

      const modeGrid = make("div", "k4-mode-grid");
      modeGrid.setAttribute("role", "group");
      modeGrid.setAttribute("aria-label", "Jenis syif");
      modes.forEach((button) => modeGrid.append(button));
      card.append(modeGrid, start);

      const roleRow = [...overlay.querySelectorAll(":scope > .row")].find(
        (row) => row.querySelector("[data-b]"),
      );
      const audio = overlay.querySelector(":scope > .k4-audio-controls");
      const toolRow = overlay.querySelector("#ac")?.closest(".row");

      const settings = make("details", "k4-settings");
      const summary = make("summary", "", "Gaya pegawai, bunyi & alat");
      const settingsBody = make("div", "k4-settings-body");
      settings.open = localStorage.k4SettingsOpen === "1";
      settings.addEventListener("toggle", () => {
        localStorage.k4SettingsOpen = settings.open ? "1" : "0";
      });

      if (roleRow) {
        settingsBody.append(sectionLabel("Gaya pegawai"));
        roleRow.classList.add("k4-role-row");
        roleRow.removeAttribute("style");
        roleRow.setAttribute("role", "group");
        roleRow.setAttribute("aria-label", "Gaya pegawai");
        settingsBody.append(roleRow);
      }
      if (roleNote) {
        roleNote.classList.add("k4-role-note");
        settingsBody.append(roleNote);
      }
      if (audio) {
        settingsBody.append(sectionLabel("Audio"), audio);
      }
      if (toolRow) {
        settingsBody.append(sectionLabel("Alat lain"));
        toolRow.classList.add("k4-tool-row");
        toolRow.removeAttribute("style");
        settingsBody.append(toolRow);
      }

      settings.append(summary, settingsBody);
      card.append(settings);
      overlay.append(card);
      syncMenuSelection();
    } finally {
      composing = false;
    }
  }

  // state-aware presentation
  function updateDaylight() {
    const value = document.querySelector("#clk")?.textContent || "";
    const hour = Number.parseInt(value.match(/\d{1,2}/)?.[0] || "8", 10);
    app?.classList.toggle("k4-evening", hour >= 15 || hour < 7);
  }

  function labelIconButtons() {
    document.querySelectorAll("button[aria-label]").forEach((button) => {
      if (!button.title) button.title = button.getAttribute("aria-label");
    });
    document.querySelectorAll(".k4-mode-grid .m small").forEach((small) => {
      small.setAttribute("aria-hidden", "true");
    });
  }

  function updateVersionPanel() {
    const heading = overlay?.querySelector(":scope > h1");
    if (!heading || !/^Versi\b/i.test(heading.textContent)) return;
    if (heading.textContent !== `Versi ${VERSION}`) {
      heading.textContent = `Versi ${VERSION}`;
    }
    const list = overlay.querySelector(":scope > .al");
    if (list && !list.querySelector("[data-k4-visual-release]")) {
      const item = make(
        "div",
        "",
        "🎨 Dunia pejabat pixel-art tropika, pelanggan beruniform dan menu utama lebih kemas",
      );
      item.dataset.k4VisualRelease = "true";
      list.prepend(item);
    }
  }

  function styleCustomerSprite() {
    const svg = document.querySelector("#av svg");
    if (!svg || svg.dataset.k4Styled) return;
    const shirt = svg.querySelector('rect[x="2"][y="12"]');
    if (!shirt) return;
    const source = `${document.querySelector("#say")?.textContent || "customer"}${document.querySelector("#pt")?.textContent || ""}`;
    let hash = 0;
    for (const character of source) hash = (hash * 31 + character.charCodeAt(0)) | 0;
    const palette = ["#356b5b", "#a94f38", "#375b78", "#8b5b3f", "#6b5a8d", "#4f7140"];
    shirt.setAttribute("fill", palette[Math.abs(hash) % palette.length]);

    const ns = "http://www.w3.org/2000/svg";
    const badge = document.createElementNS(ns, "rect");
    badge.setAttribute("x", "11");
    badge.setAttribute("y", "13");
    badge.setAttribute("width", "2");
    badge.setAttribute("height", "1");
    badge.setAttribute("fill", "#f3cf67");
    const collarLeft = document.createElementNS(ns, "rect");
    collarLeft.setAttribute("x", "6");
    collarLeft.setAttribute("y", "12");
    collarLeft.setAttribute("width", "1");
    collarLeft.setAttribute("height", "1");
    collarLeft.setAttribute("fill", "#f8e7bd");
    const collarRight = collarLeft.cloneNode();
    collarRight.setAttribute("x", "9");
    svg.append(collarLeft, collarRight, badge);
    svg.dataset.k4Styled = "true";
  }

  function refreshPresentation() {
    refreshQueued = false;
    decorateOffice();
    composeHomepage();
    syncMenuSelection();
    updateDaylight();
    labelIconButtons();
    updateVersionPanel();
    styleCustomerSprite();
  }

  function scheduleRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    queueMicrotask(refreshPresentation);
  }

  // lifecycle
  const originalMenu = typeof menu === "function" ? menu : null;
  if (originalMenu) {
    menu = function visualMenu(...args) {
      const result = originalMenu.apply(this, args);
      queueMicrotask(composeHomepage);
      return result;
    };
  }

  const originalStartDay = typeof startDay === "function" ? startDay : null;
  if (originalStartDay) {
    startDay = function visualStartDay(...args) {
      const result = originalStartDay.apply(this, args);
      app?.classList.remove("k4-shift-start");
      requestAnimationFrame(() => app?.classList.add("k4-shift-start"));
      setTimeout(() => app?.classList.remove("k4-shift-start"), 900);
      scheduleRefresh();
      return result;
    };
  }

  const originalDraw = typeof draw === "function" ? draw : null;
  if (originalDraw) {
    draw = function visualDraw(...args) {
      const result = originalDraw.apply(this, args);
      updateDaylight();
      requestAnimationFrame(styleCustomerSprite);
      return result;
    };
  }

  document.addEventListener("click", (event) => {
    if (event.target.closest(".k4-mode-grid .m, .k4-role-row [data-b]")) {
      requestAnimationFrame(syncMenuSelection);
    }
  });

  document.addEventListener("dragstart", (event) => {
    if (event.target.closest("#app")) event.preventDefault();
  });

  if (app) {
    new MutationObserver(scheduleRefresh).observe(app, {
      childList: true,
      subtree: true,
    });
  }

  if (Array.isArray(globalThis.WHATS)) {
    WHATS.unshift(
      "🎨 Dunia pejabat pixel-art baharu dengan suasana tropika dan UI lebih kemas",
    );
  }
  if (globalThis.K4_ENHANCEMENTS) K4_ENHANCEMENTS.version = VERSION;

  document.documentElement.dataset.k4Art = "cozy-pixel";
  installAmbience();
  refreshPresentation();

  globalThis.K4_VISUALS = Object.freeze({
    version: VERSION,
    artDirection: "original-cozy-pixel",
  });
})();
