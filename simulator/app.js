/* SAA-C03 exam simulator: vanilla JS, no build step. Data comes from questions.js. */
(function () {
  "use strict";

  const KEY = { settings: "saa.settings", current: "saa.current", history: "saa.history", stats: "saa.stats" };
  const DATA = window.SAA_DATA || { domains: {}, topics: [], exams: [], questions: [] };
  const QMAP = new Map(DATA.questions.map((q) => [q.id, q]));
  const TOPIC_TITLE = Object.fromEntries(DATA.topics.map((t) => [t.id, t.title]));
  const DOMAIN_KEYS = Object.keys(DATA.domains);
  const DOMAIN_SHORT = { secure: "Secure", resilient: "Resilient", performance: "High-Performing", cost: "Cost-Optimized" };
  const EXAM_MIX = { secure: 20, resilient: 17, performance: 16, cost: 12 };
  const PASS_PCT = 72;
  const SEC_PER_Q = 120; // 130 min / 65 questions
  const LETTERS = "ABCDEF";
  const QUICK_COUNTS = [10, 20, 30, 40, 65, 0]; // 0 = all

  const app = document.getElementById("app");
  let session = null;
  let timerHandle = null;
  let reviewFilter = "all";

  // ---------- storage ----------
  const load = (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  };
  const store = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      /* storage full or disabled: run without persistence */
    }
  };
  const defaults = {
    theme: null,
    topics: DATA.topics.map((t) => t.id),
    domains: ["any"],
    sources: { topic: true, mock: true },
    filter: "all",
    count: 65,
    mode: "exam",
    timed: true,
    shuffleQ: true,
    shuffleO: true,
    quickTopic: (DATA.topics[0] || {}).id,
    quickCount: 20,
    quickMode: "practice",
    quickMock: true,
  };
  let settings = Object.assign({}, defaults, load(KEY.settings, {}));
  const saveSettings = () => store(KEY.settings, settings);
  const saveSession = () => session && store(KEY.current, session);

  // ---------- helpers ----------
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }

  // Minimal markdown: paragraphs, bullet lists, blockquotes, inline code/bold/italic/links.
  function md(text) {
    const out = [];
    let list = null;
    let para = [];
    const flushPara = () => {
      if (para.length) out.push("<p>" + para.map(inline).join("<br>") + "</p>");
      para = [];
    };
    const flushList = () => {
      if (list) out.push("<ul>" + list.map((i) => "<li>" + inline(i) + "</li>").join("") + "</ul>");
      list = null;
    };
    for (const raw of String(text || "").split("\n")) {
      const line = raw.trim();
      if (!line) {
        flushPara();
        flushList();
        continue;
      }
      const li = line.match(/^[-*•]\s+(.*)$/);
      const bq = line.match(/^>\s?(.*)$/);
      if (li) {
        flushPara();
        (list = list || []).push(li[1]);
      } else if (bq) {
        flushPara();
        flushList();
        out.push("<blockquote>" + inline(bq[1]) + "</blockquote>");
      } else {
        flushList();
        para.push(line);
      }
    }
    flushPara();
    flushList();
    return out.join("").replace(/<\/blockquote><blockquote>/g, "<br>");
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const fmtTime = (sec) => {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
  };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const isMock = (q) => q.src.startsWith("mock-");
  const topicLabel = (id) => (id ? TOPIC_TITLE[id] || id : "Unassigned");
  const howMany = (q) => (q.answer.length === 2 ? "two" : q.answer.length === 3 ? "three" : String(q.answer.length));

  function modal(html, buttons) {
    return new Promise((resolve) => {
      const back = document.createElement("div");
      back.className = "modal-back";
      back.innerHTML =
        '<div class="modal" role="dialog" aria-modal="true">' +
        html +
        '<div class="row">' +
        buttons.map((b, i) => `<button data-i="${i}" class="${b.cls || ""}">${esc(b.label)}</button>`).join("") +
        "</div></div>";
      back.addEventListener("click", (e) => {
        const i = e.target.dataset && e.target.dataset.i;
        if (i !== undefined) {
          back.remove();
          resolve(buttons[+i].value);
        } else if (e.target === back) {
          back.remove();
          resolve(null);
        }
      });
      document.body.appendChild(back);
      const primary = back.querySelector("button.primary") || back.querySelector("button");
      if (primary) primary.focus();
    });
  }

  // ---------- question pool ----------
  function poolFor(s) {
    const stats = load(KEY.stats, {});
    const anyDomain = s.domains.includes("any");
    return DATA.questions.filter((q) => {
      if (isMock(q) ? !s.sources.mock : !s.sources.topic) return false;
      if (!s.topics.includes(q.topic)) return false;
      if (!anyDomain && !s.domains.includes(q.domain)) return false;
      const st = stats[q.id];
      if (s.filter === "unseen" && st) return false;
      if (s.filter === "wrong" && !(st && st.last === false)) return false;
      return true;
    });
  }

  // Pick `count` questions, honoring the official domain mix when the pool is tagged.
  function pickWeighted(pool, count) {
    const tagged = {};
    DOMAIN_KEYS.forEach((d) => (tagged[d] = shuffle(pool.filter((q) => q.domain === d))));
    const total = Object.values(EXAM_MIX).reduce((a, b) => a + b, 0);
    const picked = [];
    DOMAIN_KEYS.forEach((d) => {
      const want = Math.round((EXAM_MIX[d] / total) * count);
      picked.push(...tagged[d].splice(0, want));
    });
    const rest = shuffle(pool.filter((q) => !picked.includes(q)));
    while (picked.length < count && rest.length) picked.push(rest.pop());
    return shuffle(picked.slice(0, count));
  }

  function newSession(questions, opts) {
    const shuffleO = opts.shuffleO !== false;
    const items = questions.map((q) => {
      const letters = Object.keys(q.options);
      return { id: q.id, order: shuffleO ? shuffle(letters) : letters };
    });
    return {
      title: opts.title,
      kind: opts.kind,
      examId: opts.examId || null,
      mode: opts.mode,
      items,
      answers: {},
      checked: {},
      flagged: [],
      pos: 0,
      limit: opts.timed ? items.length * SEC_PER_Q : 0,
      elapsed: 0,
      paused: false,
      startedAt: Date.now(),
    };
  }

  // ---------- home ----------
  function bestFor(examId) {
    const h = load(KEY.history, []).filter((a) => a.examId === examId);
    if (!h.length) return "Not taken yet";
    return `Best ${Math.max(...h.map((a) => a.pct))}% · ${h.length} attempt${h.length > 1 ? "s" : ""}`;
  }

  function renderHome() {
    stopTimer();
    session = load(KEY.current, null);
    const cur = session && !session.finished && session.items.every((it) => QMAP.has(it.id)) ? session : null;
    const stats = load(KEY.stats, {});
    const live = Object.keys(stats).filter((id) => QMAP.has(id));
    const seen = live.length;
    const correctNow = live.filter((id) => stats[id].last).length;

    const examCards = DATA.exams
      .map(
        (e) => `<div class="exam-card">
          <strong>${esc(e.title)}</strong>
          <span class="muted">${e.count} questions · ${Math.round((e.count * SEC_PER_Q) / 60)} min</span>
          <span class="best">${esc(bestFor(e.id))}</span>
          <div class="row"><button class="primary small" data-exam="${e.id}">Start exam</button>
          <button class="small" data-exam-practice="${e.id}">Practice</button></div>
        </div>`
      )
      .join("");

    app.innerHTML = `
      ${
        cur
          ? `<section class="panel resume"><div class="row">
              <div><h2>Resume: ${esc(cur.title)}</h2>
              <span class="muted">${Object.keys(cur.answers).length}/${cur.items.length} answered · ${cur.mode === "exam" ? "exam mode" : "practice mode"}</span></div>
              <span class="spacer"></span>
              <button class="primary" id="resume">Resume</button>
              <button class="danger" id="discard">Discard</button></div></section>`
          : ""
      }
      <section class="panel" id="quick">
        <h2>Practice by topic</h2>
        <p class="muted">Choose one topic and how many questions you want. Questions come only from that topic.</p>
        <div class="options-grid">
          <div class="field"><span>Topic</span>
            <select id="q-topic">${DATA.topics
              .filter((t) => DATA.questions.some((q) => q.topic === t.id))
              .map((t) => `<option value="${t.id}">${esc(t.id.slice(0, 2))} · ${esc(t.title)}</option>`)
              .join("")}</select></div>
          <div class="field"><span>Number of questions</span>
            <select id="q-count">${QUICK_COUNTS.map((n) => `<option value="${n}">${n === 0 ? "All" : n}</option>`).join("")}</select></div>
          <div class="field"><span>Mode</span>
            <select id="q-mode">
              <option value="practice">Practice: check each answer</option>
              <option value="exam">Exam: timed, score at the end</option>
            </select></div>
          <div class="field"><span>Source</span>
            <label><input type="checkbox" id="q-mock"> Include mock exam questions on this topic</label></div>
        </div>
        <div class="row" style="margin-top:14px">
          <span class="pool" id="q-pool"></span><span class="spacer"></span>
          <button class="primary" id="q-start">Start</button>
        </div>
      </section>

      <section class="panel">
        <h2>Full mock exams</h2>
        <p class="muted">65 original questions each, in the official domain mix (Secure 30% · Resilient 26% · High-Performing 24% · Cost 20%). 130 minutes, pass at about ${PASS_PCT}%.</p>
        <div class="grid">${examCards || '<div class="muted">No mock exams found.</div>'}
          <div class="exam-card"><strong>Random full exam</strong>
            <span class="muted">65 questions drawn from all ${DATA.questions.length} questions, weighted by domain</span>
            <span class="best">${esc(bestFor("random"))}</span>
            <div class="row"><button class="primary small" id="random-exam">Start exam</button></div>
          </div>
        </div>
      </section>

      <section class="panel" id="custom">
        <h2>Custom exam: several topics, domain, filters</h2>
        <p class="muted">Combine topics, filter by exam domain, or retry only questions you missed. Questions come only from the checked topics (topic practice questions and mock exam questions tagged with them).</p>
        <h3>Topics <button class="small ghost" id="t-all">all</button><button class="small ghost" id="t-none">none</button></h3>
        <div class="checklist" id="topics"></div>

        <div class="options-grid">
          <div class="field"><span>Exam domain</span>
            <select id="domain">
              <option value="any">All domains</option>
              ${DOMAIN_KEYS.map((d) => `<option value="${d}">${esc(DATA.domains[d])}</option>`).join("")}
            </select></div>
          <div class="field"><span>Question source</span>
            <label><input type="checkbox" id="src-topic"> Topic practice questions</label>
            <label><input type="checkbox" id="src-mock"> Mock exam questions</label></div>
          <div class="field"><span>Which questions</span>
            <select id="filter">
              <option value="all">All matching</option>
              <option value="unseen">Not answered yet</option>
              <option value="wrong">Answered wrong last time</option>
            </select></div>
          <div class="field"><span>Mode</span>
            <select id="mode">
              <option value="exam">Exam: score at the end</option>
              <option value="practice">Practice: check each answer</option>
            </select></div>
          <div class="field"><span>Number of questions</span><input type="number" id="count" min="1"></div>
          <div class="field"><span>Options</span>
            <label><input type="checkbox" id="timed"> Timer (2 min per question)</label>
            <label><input type="checkbox" id="shuffleQ"> Shuffle questions</label>
            <label><input type="checkbox" id="shuffleO"> Shuffle answer options</label></div>
        </div>
        <div class="row" style="margin-top:14px">
          <span class="pool" id="pool"></span><span class="spacer"></span>
          <button class="primary" id="start-custom">Start</button>
        </div>
      </section>

      <section class="panel">
        <div class="row"><h2>Your progress</h2><span class="spacer"></span>
          <button class="small" id="export">Export progress</button>
          <button class="small" id="import-btn">Import progress</button><input type="file" id="import" accept="application/json,.json" hidden>
          <button class="small danger" id="reset">Reset all</button></div>
        <p class="muted">${seen} of ${DATA.questions.length} questions answered at least once · ${correctNow} correct on the last try.</p>
        ${historyTable()}
        ${topicProgressTable(stats)}
      </section>`;

    bindHome(cur);
  }

  function historyTable() {
    const h = load(KEY.history, []).slice(-15).reverse();
    if (!h.length) return '<p class="muted">No finished attempts yet.</p>';
    return `<h3>Recent attempts</h3><table><thead><tr><th>Date</th><th>Exam</th><th>Mode</th><th>Score</th><th>Time</th></tr></thead><tbody>
      ${h
        .map(
          (a) => `<tr><td>${new Date(a.date).toLocaleString()}</td><td>${esc(a.title)}</td><td>${a.mode}</td>
          <td class="${a.pct >= PASS_PCT ? "pass" : "fail"}" style="font-size:1em">${a.correct}/${a.total} (${a.pct}%)</td><td>${fmtTime(a.elapsed)}</td></tr>`
        )
        .join("")}</tbody></table>`;
  }

  function topicProgressTable(stats) {
    const rows = DATA.topics
      .map((t) => {
        const qs = DATA.questions.filter((q) => q.topic === t.id);
        if (!qs.length) return "";
        const seenQs = qs.filter((q) => stats[q.id]);
        const ok = seenQs.filter((q) => stats[q.id].last).length;
        const p = pct(ok, seenQs.length);
        return `<tr><td>${esc(t.title)}</td><td>${seenQs.length}/${qs.length}</td>
          <td>${seenQs.length ? p + "%" : "–"}</td>
          <td><div class="bar"><div style="width:${p}%;background:${p >= PASS_PCT ? "var(--ok)" : "var(--bad)"}"></div></div></td></tr>`;
      })
      .join("");
    return `<h3>By topic (last answer per question)</h3><table><thead><tr><th>Topic</th><th>Answered</th><th>Correct</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function bindHome(cur) {
    const $ = (id) => document.getElementById(id);
    if (cur) {
      $("resume").onclick = () => {
        session = cur;
        renderExam();
      };
      $("discard").onclick = async () => {
        if (await modal("<p>Discard the unfinished attempt?</p>", [{ label: "Cancel", value: false }, { label: "Discard", value: true, cls: "primary" }])) {
          localStorage.removeItem(KEY.current);
          renderHome();
        }
      };
    }
    const confirmReplace = async () =>
      !cur ||
      (await modal("<p>You have an unfinished attempt. Starting a new one will discard it.</p>", [
        { label: "Cancel", value: false },
        { label: "Start new", value: true, cls: "primary" },
      ]));

    app.querySelectorAll("[data-exam],[data-exam-practice]").forEach((b) => {
      b.onclick = async () => {
        if (!(await confirmReplace())) return;
        const examId = b.dataset.exam || b.dataset.examPractice;
        const exam = DATA.exams.find((e) => e.id === examId);
        const qs = DATA.questions.filter((q) => q.src === examId);
        const practice = !!b.dataset.examPractice;
        start(
          newSession(qs, { title: exam.title, kind: "mock", examId, mode: practice ? "practice" : "exam", timed: !practice, shuffleO: settings.shuffleO })
        );
      };
    });
    $("random-exam").onclick = async () => {
      if (!(await confirmReplace())) return;
      const qs = pickWeighted(DATA.questions, Math.min(65, DATA.questions.length));
      start(newSession(qs, { title: "Random full exam", kind: "random", examId: "random", mode: "exam", timed: true, shuffleO: settings.shuffleO }));
    };

    // practice by topic
    const quickPool = () => DATA.questions.filter((q) => q.topic === settings.quickTopic && (settings.quickMock || !isMock(q)));
    if (!$("q-topic").querySelector(`option[value="${settings.quickTopic}"]`)) settings.quickTopic = $("q-topic").value;
    $("q-topic").value = settings.quickTopic;
    $("q-count").value = String(settings.quickCount);
    $("q-mode").value = settings.quickMode;
    $("q-mock").checked = settings.quickMock;
    const updateQuick = () => {
      settings.quickTopic = $("q-topic").value;
      settings.quickCount = parseInt($("q-count").value, 10) || 0;
      settings.quickMode = $("q-mode").value;
      settings.quickMock = $("q-mock").checked;
      saveSettings();
      const pool = quickPool();
      const topicOnly = pool.filter((q) => !isMock(q)).length;
      const n = settings.quickCount ? Math.min(settings.quickCount, pool.length) : pool.length;
      $("q-pool").textContent =
        `${pool.length} questions available` + (settings.quickMock ? ` (${topicOnly} topic + ${pool.length - topicOnly} from mock exams)` : "") + ` · session will have ${n}`;
      $("q-start").disabled = n === 0;
    };
    $("quick").addEventListener("change", updateQuick);
    updateQuick();
    $("q-start").onclick = async () => {
      updateQuick();
      if (!(await confirmReplace())) return;
      const pool = shuffle(quickPool());
      const qs = settings.quickCount ? pool.slice(0, settings.quickCount) : pool;
      const exam = settings.quickMode === "exam";
      start(newSession(qs, { title: topicLabel(settings.quickTopic), kind: "topic", mode: settings.quickMode, timed: exam, shuffleO: settings.shuffleO }));
    };

    // custom builder
    const topicsEl = $("topics");
    topicsEl.innerHTML = DATA.topics
      .map(
        (t) => `<label><input type="checkbox" value="${t.id}" ${settings.topics.includes(t.id) ? "checked" : ""}>
        ${esc(t.id.slice(0, 2))} · ${esc(t.title)} <span class="count" data-count="${t.id}"></span></label>`
      )
      .join("");
    $("domain").value = settings.domains[0] || "any";
    $("src-topic").checked = settings.sources.topic;
    $("src-mock").checked = settings.sources.mock;
    $("filter").value = settings.filter;
    $("mode").value = settings.mode;
    $("count").value = settings.count;
    $("timed").checked = settings.timed;
    $("shuffleQ").checked = settings.shuffleQ;
    $("shuffleO").checked = settings.shuffleO;

    const readForm = () => {
      settings.topics = [...topicsEl.querySelectorAll("input:checked")].map((i) => i.value);
      settings.domains = [$("domain").value];
      settings.sources = { topic: $("src-topic").checked, mock: $("src-mock").checked };
      settings.filter = $("filter").value;
      settings.mode = $("mode").value;
      settings.count = Math.max(1, parseInt($("count").value, 10) || 1);
      settings.timed = $("timed").checked;
      settings.shuffleQ = $("shuffleQ").checked;
      settings.shuffleO = $("shuffleO").checked;
      saveSettings();
      updatePool();
    };
    const updatePool = () => {
      const pool = poolFor(settings);
      const n = Math.min(settings.count, pool.length);
      $("pool").textContent = `${pool.length} questions match · exam will have ${n}`;
      $("start-custom").disabled = n === 0;
      DATA.topics.forEach((t) => {
        const c = poolFor(Object.assign({}, settings, { topics: [t.id] })).length;
        const el = topicsEl.querySelector(`[data-count="${t.id}"]`);
        if (el) el.textContent = c;
      });
    };
    $("custom").addEventListener("change", readForm);
    $("count").addEventListener("input", readForm);
    $("t-all").onclick = () => {
      topicsEl.querySelectorAll("input").forEach((i) => (i.checked = true));
      readForm();
    };
    $("t-none").onclick = () => {
      topicsEl.querySelectorAll("input").forEach((i) => (i.checked = false));
      readForm();
    };
    updatePool();

    $("start-custom").onclick = async () => {
      readForm();
      if (!(await confirmReplace())) return;
      const pool = poolFor(settings);
      const n = Math.min(settings.count, pool.length);
      const picked = settings.shuffleQ ? pickWeighted(pool, n) : pool.slice(0, n);
      const names = settings.topics.length === DATA.topics.length ? "All topics" : settings.topics.map(topicLabel).join(", ");
      const title = names.length > 70 ? `${settings.topics.length} topics` : names;
      start(newSession(picked, { title, kind: "custom", mode: settings.mode, timed: settings.timed, shuffleO: settings.shuffleO }));
    };

    // progress import/export/reset
    $("export").onclick = () => {
      const blob = new Blob([JSON.stringify({ history: load(KEY.history, []), stats: load(KEY.stats, {}) }, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "saa-simulator-progress.json";
      a.click();
      URL.revokeObjectURL(a.href);
    };
    $("import-btn").onclick = () => $("import").click();
    $("import").onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then((t) => {
        try {
          const d = JSON.parse(t);
          if (Array.isArray(d.history)) store(KEY.history, d.history);
          if (d.stats && typeof d.stats === "object") store(KEY.stats, d.stats);
          renderHome();
        } catch (err) {
          modal("<p>Could not read that file.</p>", [{ label: "OK", value: true, cls: "primary" }]);
        }
      });
    };
    $("reset").onclick = async () => {
      if (await modal("<p>Delete all history and per-question progress?</p>", [{ label: "Cancel", value: false }, { label: "Delete", value: true, cls: "primary" }])) {
        [KEY.history, KEY.stats, KEY.current].forEach((k) => localStorage.removeItem(k));
        renderHome();
      }
    };
  }

  // ---------- exam ----------
  function start(s) {
    session = s;
    reviewFilter = "all";
    saveSession();
    renderExam();
    window.scrollTo(0, 0);
  }

  function stopTimer() {
    if (timerHandle) clearInterval(timerHandle);
    timerHandle = null;
  }

  function startTimer() {
    stopTimer();
    let last = Date.now();
    timerHandle = setInterval(() => {
      const now = Date.now();
      if (!session.paused) session.elapsed += (now - last) / 1000;
      last = now;
      paintTimer();
      if (Math.round(session.elapsed) % 5 === 0) saveSession();
      if (session.limit && session.elapsed >= session.limit) {
        stopTimer();
        modal("<p><strong>Time is up.</strong> Your exam has been submitted.</p>", [{ label: "See results", value: true, cls: "primary" }]).then(finish);
      }
    }, 1000);
  }

  function paintTimer() {
    const el = document.getElementById("timer");
    if (!el) return;
    if (session.limit) {
      const left = session.limit - session.elapsed;
      el.textContent = "⏱ " + fmtTime(left);
      el.classList.toggle("low", left < 600);
    } else {
      el.textContent = "⏱ " + fmtTime(session.elapsed);
    }
  }

  const displayLetter = (item, orig) => LETTERS[item.order.indexOf(orig)];

  // Map option letters mentioned in explanation text to the shuffled display letters.
  function remapLetters(text, item) {
    if (!text) return "";
    return text.replace(/\b(Options?|options?)\s+([A-F](?:\s*(?:,|and|or|\/)\s*[A-F])*)\b/g, (m, word, letters) =>
      word + " " + letters.replace(/[A-F]/g, (l) => (item.order.includes(l) ? displayLetter(item, l) : l))
    );
  }

  function questionStatus(i) {
    const item = session.items[i];
    const q = QMAP.get(item.id);
    const a = session.answers[i];
    if (!a || !a.length) return "unanswered";
    return sameSet(a, q.answer) ? "correct" : "wrong";
  }

  function renderExam() {
    if (!session) return renderHome();
    const s = session;
    const i = s.pos;
    const item = s.items[i];
    const q = QMAP.get(item.id);
    if (!q) {
      localStorage.removeItem(KEY.current);
      return renderHome();
    }
    const chosen = s.answers[i] || [];
    const revealed = s.mode === "practice" && s.checked[i];
    const answeredCount = Object.values(s.answers).filter((a) => a && a.length).length;
    const flagged = s.flagged.includes(i);
    const type = q.multi ? "checkbox" : "radio";

    if (s.paused) {
      app.innerHTML = `<section class="panel paused-cover"><h2>Paused</h2><p class="muted">The timer is stopped and the question is hidden.</p>
        <button class="primary" id="resume-exam">Resume</button></section>`;
      document.getElementById("resume-exam").onclick = () => {
        s.paused = false;
        saveSession();
        renderExam();
      };
      return;
    }

    const opts = item.order
      .map((orig, k) => {
        const disp = LETTERS[k];
        const sel = chosen.includes(orig);
        let cls = "opt";
        if (sel) cls += " selected";
        if (revealed) {
          cls += " locked";
          if (q.answer.includes(orig)) cls += " correct";
          else if (sel) cls += " wrong";
        }
        const note = revealed && q.notes[orig] ? `<span class="note">${inline(remapLetters(q.notes[orig], item))}</span>` : "";
        return `<label class="${cls}">
          <input type="${type}" name="opt" value="${orig}" ${sel ? "checked" : ""} ${revealed ? "disabled" : ""}>
          <span class="letter">${disp}.</span><span class="opt-body">${inline(q.options[orig])}${note}</span></label>`;
      })
      .join("");

    let feedback = "";
    if (revealed) {
      const ok = sameSet(chosen, q.answer);
      const right = q.answer.map((l) => displayLetter(item, l)).sort().join(", ");
      feedback = `<div class="verdict ${ok ? "ok" : "bad"}">${ok ? "Correct" : "Incorrect, the answer is " + right}</div>
        <div class="explain">${md(remapLetters(q.explanation, item))}</div>`;
    }

    const cells = s.items
      .map((_, k) => {
        const a = s.answers[k];
        let cls = a && a.length ? "answered" : "";
        if (s.mode === "practice" && s.checked[k]) cls = questionStatus(k) === "correct" ? "ok" : "bad";
        if (k === i) cls += " current";
        if (s.flagged.includes(k)) cls += " flag";
        return `<button class="${cls}" data-go="${k}" title="Question ${k + 1}">${k + 1}</button>`;
      })
      .join("");

    const meta =
      s.mode === "practice" || revealed
        ? `<div class="qmeta"><span class="tag">${esc(topicLabel(q.topic))}</span>${q.domain ? `<span class="tag">${esc(DOMAIN_SHORT[q.domain])}</span>` : ""}<span class="tag">${esc(q.origin)}</span></div>`
        : "";

    app.innerHTML = `
      <div class="exam-head">
        <h2>${esc(s.title)}</h2><span class="muted">${s.mode === "exam" ? "Exam mode" : "Practice mode"}</span>
        <span class="spacer"></span>
        <span class="timer" id="timer"></span>
        <button class="small" id="pause">Pause</button>
        <button class="small secondary" id="finish">Finish</button>
      </div>
      <div class="progress"><div style="width:${pct(answeredCount, s.items.length)}%"></div></div>
      <div class="exam-layout">
        <section class="panel">
          <div class="row"><strong>Question ${i + 1} of ${s.items.length}</strong><span class="spacer"></span>
            <button class="small ${flagged ? "flagged-btn" : ""}" id="flag">${flagged ? "⚑ Flagged" : "⚐ Flag for review"}</button></div>
          ${meta}
          <div class="qtext">${md(q.q)}</div>
          ${q.multi ? `<div class="choose-hint">Select ${howMany(q)} answers.</div>` : ""}
          <form id="opts">${opts}</form>
          ${feedback}
          <div class="qnav">
            <button id="prev" ${i === 0 ? "disabled" : ""}>← Previous</button>
            ${s.mode === "practice" && !revealed ? `<button class="secondary" id="check" ${chosen.length ? "" : "disabled"}>Check answer</button>` : ""}
            <span class="spacer"></span>
            ${i < s.items.length - 1 ? `<button class="primary" id="next">Next →</button>` : `<button class="primary" id="finish2">Finish exam</button>`}
          </div>
        </section>
        <aside class="panel navigator">
          <strong>Questions</strong>
          <p class="muted" style="margin:4px 0 10px">${answeredCount}/${s.items.length} answered · ${s.flagged.length} flagged</p>
          <div class="cells">${cells}</div>
          <div class="legend"><span>■ answered</span><span style="color:var(--flag)">● flagged</span>${s.mode === "practice" ? "<span>green/red = checked</span>" : ""}</div>
          <div class="kbd">Keys: 1–6 or A–F choose · ←/→ move · F flag${s.mode === "practice" ? " · Enter check" : ""}</div>
        </aside>
      </div>`;

    paintTimer();
    if (!timerHandle) startTimer();
    bindExam(q, item);
  }

  function choose(q, orig) {
    const s = session;
    const i = s.pos;
    if (s.mode === "practice" && s.checked[i]) return;
    let a = (s.answers[i] || []).slice();
    if (q.multi) {
      a = a.includes(orig) ? a.filter((x) => x !== orig) : a.concat(orig);
    } else {
      a = [orig];
    }
    s.answers[i] = a;
    saveSession();
    renderExam();
  }

  function recordStat(q, correct) {
    const stats = load(KEY.stats, {});
    const st = stats[q.id] || { n: 0, ok: 0 };
    st.n += 1;
    if (correct) st.ok += 1;
    st.last = correct;
    stats[q.id] = st;
    store(KEY.stats, stats);
  }

  function check() {
    const s = session;
    const i = s.pos;
    const q = QMAP.get(s.items[i].id);
    if (!(s.answers[i] || []).length || s.checked[i]) return;
    s.checked[i] = true;
    recordStat(q, sameSet(s.answers[i], q.answer));
    saveSession();
    renderExam();
  }

  function go(k) {
    if (k < 0 || k >= session.items.length) return;
    session.pos = k;
    saveSession();
    renderExam();
  }

  function toggleFlag() {
    const s = session;
    s.flagged = s.flagged.includes(s.pos) ? s.flagged.filter((x) => x !== s.pos) : s.flagged.concat(s.pos);
    saveSession();
    renderExam();
  }

  async function tryFinish() {
    const s = session;
    const unanswered = s.items.filter((_, k) => !(s.answers[k] || []).length).length;
    const msg =
      `<p><strong>Finish this ${s.mode === "exam" ? "exam" : "session"}?</strong></p>` +
      (unanswered ? `<p>${unanswered} question${unanswered > 1 ? "s are" : " is"} unanswered and will count as wrong.</p>` : "") +
      (s.flagged.length ? `<p>${s.flagged.length} flagged for review.</p>` : "");
    if (await modal(msg, [{ label: "Keep going", value: false }, { label: "Finish", value: true, cls: "primary" }])) finish();
  }

  function bindExam(q, item) {
    const $ = (id) => document.getElementById(id);
    app.querySelectorAll("#opts input").forEach((inp) => {
      inp.addEventListener("click", (e) => {
        e.preventDefault();
        choose(q, inp.value);
      });
    });
    app.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
    $("prev").onclick = () => go(session.pos - 1);
    if ($("next")) $("next").onclick = () => go(session.pos + 1);
    if ($("finish2")) $("finish2").onclick = tryFinish;
    if ($("check")) $("check").onclick = check;
    $("finish").onclick = tryFinish;
    $("flag").onclick = toggleFlag;
    $("pause").onclick = () => {
      session.paused = true;
      saveSession();
      renderExam();
    };
    document.onkeydown = (e) => {
      if (!session || session.finished || session.paused || document.querySelector(".modal-back")) return;
      if (e.target.tagName === "INPUT" && e.target.type === "number") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      let idx = -1;
      if (/^[1-6]$/.test(k)) idx = +k - 1;
      else if (/^[a-fA-F]$/.test(k) && k.toLowerCase() !== "f") idx = LETTERS.indexOf(k.toUpperCase());
      if (idx >= 0 && idx < item.order.length) {
        choose(q, item.order[idx]);
      } else if (k === "ArrowRight") go(session.pos + 1);
      else if (k === "ArrowLeft") go(session.pos - 1);
      else if (k === "f" || k === "F") toggleFlag();
      else if (k === "Enter" && session.mode === "practice") check();
    };
  }

  // ---------- results ----------
  function finish() {
    stopTimer();
    document.onkeydown = null;
    const s = session;
    if (!s.finished) {
      s.finished = true;
      let correct = 0;
      s.items.forEach((it, k) => {
        const q = QMAP.get(it.id);
        const ok = sameSet(s.answers[k] || [], q.answer);
        if (ok) correct++;
        if (!(s.mode === "practice" && s.checked[k]) && (s.answers[k] || []).length) recordStat(q, ok);
      });
      s.result = { correct, total: s.items.length, pct: pct(correct, s.items.length) };
      const h = load(KEY.history, []);
      h.push({ date: Date.now(), title: s.title, examId: s.examId, mode: s.mode, correct, total: s.items.length, pct: s.result.pct, elapsed: Math.round(s.elapsed) });
      store(KEY.history, h.slice(-200));
      localStorage.removeItem(KEY.current);
    }
    renderResults();
    window.scrollTo(0, 0);
  }

  function breakdown(keyFn, labelFn) {
    const s = session;
    const groups = new Map();
    s.items.forEach((it, k) => {
      const q = QMAP.get(it.id);
      const key = keyFn(q);
      if (key === undefined) return;
      const g = groups.get(key) || { ok: 0, n: 0 };
      g.n++;
      if (sameSet(s.answers[k] || [], q.answer)) g.ok++;
      groups.set(key, g);
    });
    const rows = [...groups.entries()]
      .sort((a, b) => pct(a[1].ok, a[1].n) - pct(b[1].ok, b[1].n))
      .map(([key, g]) => {
        const p = pct(g.ok, g.n);
        return `<tr><td>${esc(labelFn(key))}</td><td>${g.ok}/${g.n}</td><td>${p}%</td>
          <td><div class="bar"><div style="width:${p}%;background:${p >= PASS_PCT ? "var(--ok)" : "var(--bad)"}"></div></div></td></tr>`;
      })
      .join("");
    return rows;
  }

  function renderResults() {
    const s = session;
    const r = s.result;
    const passed = r.pct >= PASS_PCT;
    const scaled = Math.round(100 + 9 * r.pct);
    const domainRows = breakdown((q) => q.domain || "untagged", (d) => (d === "untagged" ? "No domain tag (topic questions)" : DATA.domains[d]));
    const topicRows = breakdown((q) => q.topic || "none", topicLabel);
    const wrongIds = s.items.filter((_, k) => questionStatus(k) !== "correct").map((it) => it.id);

    app.innerHTML = `
      <section class="panel">
        <h2>${esc(s.title)}: results</h2>
        <div class="score">
          <div class="big">${r.pct}%</div>
          <div><div class="${passed ? "pass" : "fail"}">${passed ? "PASS" : "NOT YET"}</div>
            <div class="muted">${r.correct} of ${r.total} correct · approx. scaled score ${scaled}/1000 (pass 720) · time ${fmtTime(s.elapsed)}</div></div>
          <span class="spacer"></span>
          <div class="row">
            ${wrongIds.length ? `<button class="secondary" id="retry-wrong">Retry ${wrongIds.length} missed</button>` : ""}
            <button class="primary" id="go-home">Back to start</button>
          </div>
        </div>
        <p class="muted" style="font-size:0.85em">The real exam uses a scaled score with unscored pretest questions; the percentage here is a guide. Aim for 80%+ on mock exams.</p>
      </section>
      <section class="panel">
        <h2>By domain</h2>
        <table><thead><tr><th>Domain</th><th>Correct</th><th>%</th><th></th></tr></thead><tbody>${domainRows}</tbody></table>
        <h2 style="margin-top:18px">By topic</h2>
        <table><thead><tr><th>Topic</th><th>Correct</th><th>%</th><th></th></tr></thead><tbody>${topicRows}</tbody></table>
        <p class="muted" style="font-size:0.85em">Weakest areas are listed first. Study notes for each topic are in the GitHub repo.</p>
      </section>
      <section class="panel">
        <div class="row"><h2>Review</h2><span class="spacer"></span>
          <div class="row filters">
            ${["all", "wrong", "flagged", "unanswered"].map((f) => `<button class="small ${reviewFilter === f ? "active" : ""}" data-filter="${f}">${f}</button>`).join("")}
          </div></div>
        <div id="review" style="margin-top:12px"></div>
      </section>`;

    document.getElementById("go-home").onclick = () => {
      session = null;
      renderHome();
    };
    const retry = document.getElementById("retry-wrong");
    if (retry)
      retry.onclick = () => {
        const qs = wrongIds.map((id) => QMAP.get(id));
        start(newSession(shuffle(qs), { title: "Retry missed: " + s.title, kind: "retry", mode: "practice", timed: false, shuffleO: settings.shuffleO }));
      };
    app.querySelectorAll("[data-filter]").forEach(
      (b) =>
        (b.onclick = () => {
          reviewFilter = b.dataset.filter;
          app.querySelectorAll("[data-filter]").forEach((x) => x.classList.toggle("active", x === b));
          renderReview();
        })
    );
    renderReview();
  }

  function renderReview() {
    const s = session;
    const html = s.items
      .map((item, k) => {
        const q = QMAP.get(item.id);
        const status = questionStatus(k);
        if (reviewFilter === "wrong" && status === "correct") return "";
        if (reviewFilter === "flagged" && !s.flagged.includes(k)) return "";
        if (reviewFilter === "unanswered" && status !== "unanswered") return "";
        const chosen = s.answers[k] || [];
        const opts = item.order
          .map((orig, j) => {
            let cls = "opt locked";
            if (q.answer.includes(orig)) cls += " correct";
            else if (chosen.includes(orig)) cls += " wrong";
            const mark = q.answer.includes(orig) ? " ✓" : chosen.includes(orig) ? " ✗ your answer" : "";
            const mine = chosen.includes(orig) && q.answer.includes(orig) ? " (your answer)" : "";
            const note = q.notes[orig] ? `<span class="note">${inline(remapLetters(q.notes[orig], item))}</span>` : "";
            return `<div class="${cls}"><span class="letter">${LETTERS[j]}.</span><span class="opt-body">${inline(q.options[orig])}<strong>${mark}${mine}</strong>${note}</span></div>`;
          })
          .join("");
        return `<div class="review-item ${status === "correct" ? "is-ok" : "is-bad"}">
          <div class="qmeta"><strong>Q${k + 1}</strong><span class="tag">${status}</span><span class="tag">${esc(topicLabel(q.topic))}</span>
            ${q.domain ? `<span class="tag">${esc(DOMAIN_SHORT[q.domain])}</span>` : ""}<span class="tag">${esc(q.origin)}</span>
            ${s.flagged.includes(k) ? '<span class="tag" style="color:var(--flag)">flagged</span>' : ""}</div>
          <div class="qtext">${md(q.q)}</div>${opts}
          <div class="explain">${md(remapLetters(q.explanation, item))}</div></div>`;
      })
      .join("");
    document.getElementById("review").innerHTML = html || '<div class="empty">Nothing to show for this filter.</div>';
  }

  // ---------- boot ----------
  document.getElementById("home-link").onclick = async (e) => {
    e.preventDefault();
    if (session && !session.finished && document.getElementById("timer")) {
      saveSession();
    }
    session = null;
    renderHome();
  };
  document.getElementById("theme-toggle").onclick = () => {
    const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    settings.theme = next;
    saveSettings();
  };
  if (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches) {
    document.documentElement.dataset.theme = "dark";
  }
  window.addEventListener("beforeunload", saveSession);

  // Drop saved selections that no longer exist (topics renamed/removed).
  settings.topics = settings.topics.filter((t) => TOPIC_TITLE[t]);
  if (!settings.topics.length) settings.topics = defaults.topics.slice();

  if (!DATA.questions.length) {
    app.innerHTML = '<section class="panel"><h2>No questions loaded</h2><p>Run <code>python3 simulator/build_questions.py</code> to generate questions.js.</p></section>';
  } else {
    renderHome();
  }
})();
