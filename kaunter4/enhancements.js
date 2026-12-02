/* Kaunter 4 v1.4 enhancement layer. Kept readable for maintenance. */
(() => {
  "use strict";

  const K4 = {
    version: "1.4.0",
    nativeRandom: Math.random,
    seeded: false,
    effectsVolume: Number(localStorage.k4EffectsVolume ?? 0.8),
    musicVolume: Number(localStorage.k4MusicVolume ?? 0.18),
  };

  // Daily challenge and lifecycle hooks.
  const originals = {
    menu,
    newGame,
    startDay,
    draw,
    pick,
    endDay,
    over,
    board,
    submit,
    loadAudio,
    snd,
    startLoops,
  };
  const dailyKey = () => new Date().toISOString().slice(0, 10);
  const seedHash = (text) => {
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  };
  const seededRandom = (seed) => {
    const getSeed = seedHash(seed);
    let a = getSeed();
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const activateDailyRandom = () => {
    const seed = `k4:${K4.version}:${dailyKey()}`;
    Math.random = seededRandom(seed);
    K4.seed = seed;
    K4.seeded = true;
  };
  const restoreRandom = () => {
    Math.random = K4.nativeRandom;
    K4.seeded = false;
  };

  MD.daily = [
    "📅",
    "Cabaran Harian",
    "Kes dan susunan rawak yang sama untuk semua pemain hari ini.",
    7000,
    1.05,
    0,
    150,
  ];
  PHD["Cabaran Harian"] = "Daily Challenge";
  PHD["Kes dan susunan rawak yang sama untuk semua pemain hari ini."] =
    "The same cases and random order for every player today.";
  PHS.push(
    [
      "Kes dan susunan rawak yang sama untuk semua pemain hari ini.",
      PHD["Kes dan susunan rawak yang sama untuk semua pemain hari ini."],
    ],
    ["Cabaran Harian", "Daily Challenge"],
  );
  PHS.sort((a, b) => b[0].length - a[0].length);
  WHATS.unshift(
    "📅 Cabaran Harian berbenih: kes rawak sama untuk semua pemain",
    "⚖️ Pilihan seimbang semula dan kedudukan kiri/kanan berubah secara adil",
    "📋 Penjelasan peraturan selepas setiap keputusan + semakan hujung syif",
    "🔎 Borang boleh dibesarkan; teks, papan kekunci dan pembaca skrin ditambah baik",
    "🔊 Kawalan muzik/kesan berasingan dan sokongan luar talian diperkukuh",
  );

  menu = function enhancedMenu() {
    if (mode !== "daily") restoreRandom();
    const result = originals.menu();
    queueMicrotask(enhanceMenu);
    return result;
  };
  newGame = function enhancedNewGame() {
    if (mode === "daily") activateDailyRandom();
    else restoreRandom();
    const result = originals.newGame();
    if (S && S.m === "daily") {
      S.seed = dailyKey();
      S.verified = false;
    }
    return result;
  };
  startDay = function enhancedStartDay() {
    const result = originals.startDay();
    const app = document.querySelector("#app");
    if (app && S) {
      const modifier = `${S.mod?.[0] || ""} ${S.sea?.[0] || ""}`.toLowerCase();
      app.classList.toggle("k4-rain", /hujan|banjir/.test(modifier));
      app.classList.toggle("k4-festival", Boolean(S.sea));
      app.classList.toggle("k4-rush", S.m === "rush");
    }
    return result;
  };
  draw = function enhancedDraw() {
    const result = originals.draw();
    const app = document.querySelector("#app");
    const avatar = document.querySelector("#av");
    app?.classList.toggle("k4-case-active", Boolean(S?.c));
    if (avatar) {
      avatar.classList.remove("k4-customer-in");
      requestAnimationFrame(() => avatar.classList.add("k4-customer-in"));
    }
    return result;
  };

  // Learning feedback and progression review.
  const readJSON = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "") || fallback;
    } catch {
      return fallback;
    }
  };
  const writeJSON = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));
  const ruleLabel = (key) =>
    (RL.find((rule) => rule[0] === key) || ["", "Semua peraturan dipatuhi"])[1];

  const recordDecision = (card, choice) => {
    const data = card?.t;
    if (!data) return null;
    const correct = Boolean(choice) === Boolean(data.valid);
    const key = data.valid ? "valid" : data.brk || "unknown";
    const mastery = readJSON("k4Mastery", {});
    const item = mastery[key] || { seen: 0, correct: 0 };
    item.seen++;
    if (correct) item.correct++;
    mastery[key] = item;
    writeJSON("k4Mastery", mastery);

    S.rep ||= { public: 50, supervisor: 50, integrity: 50 };
    S.rep.public = cl(S.rep.public + (correct ? 1 : -2));
    S.rep.supervisor = cl(S.rep.supervisor + (correct ? 2 : -3));
    if (!data.valid && choice === 1) S.rep.integrity = cl(S.rep.integrity - 3);
    else if (correct) S.rep.integrity = cl(S.rep.integrity + 1);

    return { correct, key, valid: data.valid };
  };

  const showDecisionFeedback = (feedback) => {
    if (!feedback) return;
    const coach = document.querySelector("#coach");
    const paper = document.querySelector("#paper");
    if (!coach || !paper) return;
    const reason = feedback.valid
      ? "Dokumen memenuhi semua peraturan hari ini."
      : `Peraturan: ${ruleLabel(feedback.key)}.`;
    coach.textContent = `${feedback.correct ? "✓ Betul" : "✗ Salah"} · ${reason}`;
    coach.style.display = "block";
    coach.setAttribute("role", "status");
    paper.classList.remove("k4-correct", "k4-wrong");
    paper.classList.add(feedback.correct ? "k4-correct" : "k4-wrong");
    setTimeout(() => {
      paper.classList.remove("k4-correct", "k4-wrong");
      if (S?.m !== "tut") coach.style.display = "none";
    }, 1200);
  };

  pick = function enhancedPick(choice) {
    if (busy) return originals.pick(choice);
    const card = S?.c;
    const feedback = recordDecision(card, choice);
    const result = originals.pick(choice);
    setTimeout(() => showDecisionFeedback(feedback), 20);
    return result;
  };

  const appendReview = () => {
    const overlay = document.querySelector("#ov");
    if (!overlay || overlay.querySelector(".k4-review") || !S) return;
    const mastery = readJSON("k4Mastery", {});
    const weak = Object.entries(mastery)
      .filter(([, value]) => value.seen >= 2)
      .sort((a, b) => a[1].correct / a[1].seen - b[1].correct / b[1].seen)
      .slice(0, 3);
    const total = (S.dcr || 0) + (S.dwr || 0);
    const accuracy = total ? Math.round((S.dcr / total) * 100) : 0;
    const review = document.createElement("section");
    review.className = "k4-review";
    review.innerHTML = `<h2>📋 Semakan Syif</h2><p>Ketepatan hari ini: <b>${accuracy}%</b></p>`;
    if (S.rep) {
      const rep = document.createElement("p");
      rep.textContent = `Reputasi — Awam ${S.rep.public} · Penyelia ${S.rep.supervisor} · Integriti ${S.rep.integrity}`;
      review.append(rep);
    }
    if (weak.length) {
      const title = document.createElement("p");
      title.innerHTML = "<b>Perlu latihan:</b>";
      const list = document.createElement("ul");
      weak.forEach(([key, value]) => {
        const li = document.createElement("li");
        li.textContent = `${ruleLabel(key)} (${value.correct}/${value.seen})`;
        list.append(li);
      });
      review.append(title, list);
    }
    const firstButton = overlay.querySelector("button");
    overlay.insertBefore(review, firstButton || null);
  };

  endDay = function enhancedEndDay(reason) {
    const result = originals.endDay(reason);
    queueMicrotask(appendReview);
    return result;
  };
  over = function enhancedOver(reason) {
    const result = originals.over(reason);
    queueMicrotask(() => {
      appendReview();
      if (S?.m === "daily") {
        const seed = document.createElement("p");
        seed.className = "k4-seed";
        seed.textContent = `Cabaran harian ${S.seed} · keputusan boleh diulang`;
        document.querySelector("#ov")?.append(seed);
      }
    });
    return result;
  };

  board = async function enhancedBoard(selectedMode = mode) {
    const result = await originals.board(selectedMode);
    const target = document.querySelector("#bl");
    if (target && !document.querySelector(".k4-board-note")) {
      const note = document.createElement("p");
      note.className = "k4-board-note";
      note.textContent =
        "Papan komuniti (belum disahkan pelayan). Markah luar biasa boleh dipadam selepas semakan.";
      target.after(note);
    }
    return result;
  };

  submit = async function enhancedSubmit(button) {
    const last = Number(localStorage.k4LastSubmit || 0);
    if (Date.now() - last < 30000) {
      toast("Tunggu sebelum menghantar markah lagi.");
      return;
    }
    localStorage.k4LastSubmit = String(Date.now());
    return originals.submit(button);
  };

  // Audio controls.
  loadAudio = async function enhancedLoadAudio() {
    if (!AX) return;
    const jobs = SFXL.map(async (name) => {
      const response = await fetch(`audio/${name}.mp3`);
      if (!response.ok) return;
      const bytes = await response.arrayBuffer();
      BUF[name] = await AX.decodeAudioData(bytes);
    });
    await Promise.allSettled(jobs);
  };

  snd = function enhancedSound(name, fallback) {
    if (mute) return;
    try {
      if (AX?.state === "suspended") AX.resume();
      if (AX && BUF[name]) {
        const source = AX.createBufferSource();
        const gain = AX.createGain();
        source.buffer = BUF[name];
        gain.gain.value = Math.max(0, Math.min(1, K4.effectsVolume));
        source.connect(gain);
        gain.connect(AX.destination);
        source.start();
        return;
      }
    } catch {}
    fallback?.();
  };

  startLoops = function enhancedLoops() {
    if (mute || !AX) return;
    [
      ["ac", 0.65],
      ["bgm", 1],
    ].forEach(([name, ratio]) => {
      if (!BUF[name] || LP[name]) return;
      const source = AX.createBufferSource();
      const gain = AX.createGain();
      source.buffer = BUF[name];
      source.loop = true;
      gain.gain.value = Math.max(0, Math.min(1, K4.musicVolume * ratio));
      source.connect(gain);
      gain.connect(AX.destination);
      source.start();
      source.k4Gain = gain;
      LP[name] = source;
    });
  };

  function enhanceMenu() {
    const overlay = document.querySelector("#ov");
    if (
      !overlay?.querySelector("#sn") ||
      overlay.querySelector(".k4-audio-controls")
    )
      return;
    const controls = document.createElement("div");
    controls.className = "k4-audio-controls";
    controls.innerHTML = `
      <label for="k4-music">Muzik</label><input id="k4-music" type="range" min="0" max="1" step="0.05" value="${K4.musicVolume}"><output>${Math.round(K4.musicVolume * 100)}%</output>
      <label for="k4-effects">Kesan</label><input id="k4-effects" type="range" min="0" max="1" step="0.05" value="${K4.effectsVolume}"><output>${Math.round(K4.effectsVolume * 100)}%</output>`;
    overlay.querySelector(".row")?.after(controls);
    const bind = (id, key, storageKey) => {
      const input = controls.querySelector(`#${id}`);
      const output = input.nextElementSibling;
      input.addEventListener("input", () => {
        K4[key] = Number(input.value);
        localStorage[storageKey] = input.value;
        output.value = `${Math.round(Number(input.value) * 100)}%`;
        Object.values(LP).forEach((source) => {
          if (source.k4Gain) source.k4Gain.gain.value = K4.musicVolume;
        });
      });
    };
    bind("k4-music", "musicVolume", "k4MusicVolume");
    bind("k4-effects", "effectsVolume", "k4EffectsVolume");
  }

  // Accessibility and interaction enhancements.
  const buttonLabels = {
    ba: "Tolak dokumen",
    bb: "Luluskan dokumen",
    fsb: "Skrin penuh",
    cl: "Tutup kaunter",
    ph: "Rujuk penyelia",
    sn: "Hidup atau matikan bunyi",
    vb: "Hidup atau matikan getaran",
    ac: "Pencapaian",
    lb2: "Papan markah",
    bl2: "Buku log",
    hp: "Bantuan",
    nm: "Nama pegawai",
    ld: "Muatkan simpanan",
    fs2: "Skrin penuh",
    ins: "Pasang aplikasi",
  };
  const enhanceDynamic = () => {
    Object.entries(buttonLabels).forEach(([id, label]) => {
      const element = document.getElementById(id);
      if (element) element.setAttribute("aria-label", label);
    });
    ["toast", "say", "coach"].forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        element.setAttribute(
          "aria-live",
          id === "toast" ? "assertive" : "polite",
        );
        element.setAttribute("aria-atomic", "true");
      }
    });
    const paper = document.querySelector("#paper");
    if (paper) {
      paper.tabIndex = 0;
      paper.setAttribute("role", "group");
      paper.setAttribute(
        "aria-label",
        "Dokumen pelanggan. Tekan untuk besarkan.",
      );
      paper.setAttribute(
        "aria-expanded",
        String(paper.classList.contains("k4-paper-zoom")),
      );
    }
    document.querySelectorAll("#pf > div").forEach((row) => {
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute(
        "aria-label",
        `Tandakan medan ${row.textContent.trim()}`,
      );
    });
    enhanceMenu();
  };

  document.addEventListener("click", (event) => {
    const paper = event.target.closest("#paper");
    if (!paper || event.target.closest(".ph") || event.target.closest("#ink"))
      return;
    if (event.target.closest("#pf > div")) return;
    paper.classList.toggle("k4-paper-zoom");
    paper.setAttribute(
      "aria-expanded",
      String(paper.classList.contains("k4-paper-zoom")),
    );
  });
  document.addEventListener("keydown", (event) => {
    const paper = event.target.closest?.("#paper");
    if (paper && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      paper.classList.toggle("k4-paper-zoom");
      paper.setAttribute(
        "aria-expanded",
        String(paper.classList.contains("k4-paper-zoom")),
      );
      return;
    }
    const row = event.target.closest?.("#pf > div");
    if (row && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      row.classList.toggle("hl");
      return;
    }
    if (event.key === "Escape") {
      const zoomed = document.querySelector("#paper.k4-paper-zoom, .ph.zoom");
      zoomed?.classList.remove("k4-paper-zoom", "zoom");
      return;
    }
    if (!S?.run || busy || S.closed || !S.c || S.c.qte) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      pick(0);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      pick(1);
    }
  });

  const observer = new MutationObserver(enhanceDynamic);
  observer.observe(document.querySelector("#app"), {
    childList: true,
    subtree: true,
  });
  enhanceDynamic();

  // Re-render once so the daily mode and readable controls are available.
  menu();

  globalThis.K4_ENHANCEMENTS = K4;
})();
