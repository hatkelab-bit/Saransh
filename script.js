(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const questions = window.QUIZ_QUESTIONS;
  const config = window.QUIZ_CONFIG;
  const state = { nickname: "", current: 0, answers: {}, score: 0, submission: null, localEntries: [] };
  const screens = ["landing", "quiz", "results"];

  function showScreen(id) {
    screens.forEach((screen) => $(screen).classList.toggle("hidden", screen !== id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function normalize(value) {
    return String(value ?? "").trim().toLocaleLowerCase().replace(/[.,!?]/g, "").replace(/\s+/g, " ");
  }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }
  function getAnswer(question) {
    const value = state.answers[question.id];
    if (question.kind === "multi") return Array.isArray(value) ? value : [];
    return typeof value === "string" ? value : "";
  }
  function answerIsValid(question) {
    const value = getAnswer(question);
    return Array.isArray(value) ? value.length > 0 : value.trim().length > 0;
  }
  function renderQuestion() {
    const q = questions[state.current];
    const number = String(q.id).padStart(2, "0");
    $("step-number").textContent = number;
    $("banner-number").textContent = number;
    $("question-counter").textContent = `${number} OF 15`;
    $("question-type").textContent = q.category;
    $("question-text").textContent = q.text;
    $("question-hint").textContent = q.hint || (q.kind === "multi" ? "Select every answer that you think is right." : "Type your best guess.");
    $("progress-fill").style.width = `${((state.current + 1) / questions.length) * 100}%`;
    $("question-banner").style.backgroundImage = `linear-gradient(115deg,rgba(76,43,93,.72),rgba(30,20,39,.82)),url("assets/questions/q${q.id}.png")`;
    $("answer-error").textContent = "";
    $("back-button").disabled = state.current === 0;
    $("back-button").style.opacity = state.current === 0 ? ".4" : "1";
    $("next-button").innerHTML = state.current === questions.length - 1 ? "Finish quiz <span>✦</span>" : 'Next question <span>→</span>';
    const area = $("answer-area");
    area.replaceChildren();

    if (q.kind === "multi") {
      const grid = document.createElement("div");
      grid.className = "choice-grid";
      const selected = getAnswer(q);
      q.options.forEach((option) => {
        const label = document.createElement("label");
        label.className = "choice";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = option;
        input.checked = selected.includes(option);
        input.addEventListener("change", () => {
          const next = new Set(getAnswer(q));
          input.checked ? next.add(option) : next.delete(option);
          state.answers[q.id] = [...next];
        });
        const span = document.createElement("span");
        span.textContent = option;
        label.append(input, span);
        grid.append(label);
      });
      area.append(grid);
    } else {
      const input = q.kind === "long" ? document.createElement("textarea") : document.createElement("input");
      input.className = "text-answer";
      input.type = "text";
      input.maxLength = q.kind === "long" ? 500 : 120;
      input.placeholder = q.kind === "text-open" ? "Your one-word answer…" : "Type your answer here…";
      if (q.kind === "long") { input.rows = 3; input.style.resize = "vertical"; }
      input.value = getAnswer(q);
      input.addEventListener("input", () => { state.answers[q.id] = input.value; });
      area.append(input);
    }
  }
  function calculateScore() {
    return questions.slice(0, 10).reduce((score, q) => {
      const answer = getAnswer(q);
      if (q.kind === "multi") {
        const chosen = [...new Set(answer)].sort();
        const correct = [...q.correct].sort();
        return score + (chosen.length === correct.length && chosen.every((v, i) => v === correct[i]) ? 1 : 0);
      }
      return score + (q.accepted.some((candidate) => normalize(candidate) === normalize(answer)) ? 1 : 0);
    }, 0);
  }
  function displayAnswer(q, value) {
    if (Array.isArray(value)) return value.length ? value.join(", ") : "No answer";
    return String(value || "").trim() || "No answer";
  }
  function answerCorrect(q, value) {
    if (q.id > 10) return null;
    if (q.kind === "multi") {
      const a = [...new Set(Array.isArray(value) ? value : [])].sort();
      const b = [...q.correct].sort();
      return a.length === b.length && a.every((v, i) => v === b[i]);
    }
    return q.accepted.some((candidate) => normalize(candidate) === normalize(value));
  }
  function reviewMarkup(answers) {
    return questions.map((q) => {
      const value = answers?.[q.id] ?? (answers?.[String(q.id)]);
      const correct = answerCorrect(q, value);
      const status = correct === null ? "NOT SCORED" : correct ? "CORRECT" : "INCORRECT";
      const statusClass = correct === null ? "" : correct ? "correct" : "";
      return `<article class="review-item"><div class="review-top"><span>Q${q.id}. ${escapeHTML(q.text)}</span><strong class="${statusClass}">${status}</strong></div><div class="review-answer">${escapeHTML(displayAnswer(q, value))}</div></article>`;
    }).join("");
  }
  function showResults() {
    state.score = calculateScore();
    $("score-number").textContent = state.score;
    $("score-number").parentElement.parentElement.style.setProperty("--score", `${state.score * 10}%`);
    $("result-title").textContent = state.score === 10 ? "You know me TOO well." : state.score >= 7 ? "Okay, you pay attention!" : state.score >= 4 ? "There's room to learn." : "We need a catch-up session.";
    $("result-copy").textContent = `${state.nickname}, you got ${state.score} out of 10 factual questions right. The last five are just for fun.`;
    $("review-list").innerHTML = reviewMarkup(state.answers);
    $("review-section").classList.add("hidden");
    $("leaderboard-section").classList.add("hidden");
    showScreen("results");
    saveSubmission();
  }
  function localSave(entry) {
    try {
      const existing = JSON.parse(localStorage.getItem("knowMeQuizEntries") || "[]");
      existing.push(entry);
      localStorage.setItem("knowMeQuizEntries", JSON.stringify(existing.slice(-100)));
    } catch (_) { /* Local mode is best-effort. */ }
  }
  function supabaseReady() {
    return Boolean(config?.SUPABASE_URL && config?.SUPABASE_PUBLISHABLE_KEY &&
      /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(config.SUPABASE_URL));
  }
  async function saveSubmission() {
    const entry = {
      nickname: state.nickname,
      answers: Object.fromEntries(questions.map(q => [String(q.id), getAnswer(q)])),
      score: state.score,
      total: 10,
      created_at: new Date().toISOString()
    };
    state.submission = entry;
    localSave(entry);
    if (!supabaseReady()) {
      setLeaderboardMessage("Supabase isn't configured yet. Your quiz is complete; this device can show locally saved scores only.");
      return;
    }
    try {
      const response = await fetch(`${config.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${encodeURIComponent(config.TABLE_NAME || "quiz_submissions")}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": config.SUPABASE_PUBLISHABLE_KEY,
          "Authorization": `Bearer ${config.SUPABASE_PUBLISHABLE_KEY}`,
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({ nickname: entry.nickname, answers: entry.answers, score: entry.score, total: entry.total })
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Supabase returned ${response.status}: ${detail.slice(0, 180)}`);
      }
      state.submission.synced = true;
      $("result-copy").textContent += " Your score has been added to the shared leaderboard.";
    } catch (error) {
      console.warn("Quiz submission could not be synced:", error);
      setLeaderboardMessage("Your quiz is saved on this device, but the shared leaderboard couldn't be reached. Check the Supabase setup and try refreshing later.");
    }
  }
  function setLeaderboardMessage(message) {
    $("leaderboard-list").innerHTML = `<div class="empty-state">${escapeHTML(message)}</div>`;
  }
  function formatDate(date) {
    if (!date) return "Date unavailable";
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? "Date unavailable" : parsed.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }
  async function fetchLeaderboard() {
    $("leaderboard-list").innerHTML = '<div class="loading"><span class="spinner"></span> Loading leaderboard…</div>';
    let entries = [];
    if (supabaseReady()) {
      try {
        const url = `${config.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${encodeURIComponent(config.TABLE_NAME || "quiz_submissions")}?select=id,nickname,answers,score,total,created_at&order=score.desc,created_at.asc&limit=100`;
        const response = await fetch(url, { headers: { apikey: config.SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${config.SUPABASE_PUBLISHABLE_KEY}` } });
        if (!response.ok) throw new Error(`Supabase returned ${response.status}`);
        entries = await response.json();
      } catch (error) {
        console.warn("Leaderboard load failed:", error);
        setLeaderboardMessage("Couldn't load the shared leaderboard. Confirm your Supabase URL, key, table and read policy, then refresh.");
        return;
      }
    } else {
      try { entries = JSON.parse(localStorage.getItem("knowMeQuizEntries") || "[]"); } catch (_) {}
      entries.sort((a, b) => Number(b.score) - Number(a.score) || new Date(a.created_at) - new Date(b.created_at));
    }
    if (!entries.length) { setLeaderboardMessage(supabaseReady() ? "No submissions yet. Be the first!" : "No local submissions yet. Configure Supabase to share scores across visitors."); return; }
    $("leaderboard-list").innerHTML = entries.map((entry, index) =>
      `<button class="leader-row" type="button" data-entry-index="${index}"><span class="rank">${String(index + 1).padStart(2, "0")}</span><span class="leader-name">${escapeHTML(entry.nickname)}<span class="leader-date">${escapeHTML(formatDate(entry.created_at))}</span></span><span class="leader-score">${Number(entry.score) || 0}<small style="font:10px 'DM Sans';color:#94869a"> / ${Number(entry.total) || 10}</small></span></button>`
    ).join("");
    [...$("leaderboard-list").querySelectorAll(".leader-row")].forEach((button) => {
      button.addEventListener("click", () => {
        const entry = entries[Number(button.dataset.entryIndex)];
        $("modal-title").textContent = entry.nickname || "Anonymous";
        $("modal-score").textContent = `Score: ${Number(entry.score) || 0} / ${Number(entry.total) || 10}`;
        $("modal-answers").innerHTML = reviewMarkup(entry.answers || {});
        $("detail-modal").classList.remove("hidden");
      });
    });
  }

  $("start-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const nickname = $("nickname").value.trim();
    if (!nickname || nickname.length > 30) { $("start-error").textContent = "Please enter a nickname between 1 and 30 characters."; return; }
    state.nickname = nickname;
    state.current = 0;
    state.answers = {};
    $("start-error").textContent = "";
    showScreen("quiz");
    renderQuestion();
  });
  $("next-button").addEventListener("click", () => {
    const q = questions[state.current];
    if (!answerIsValid(q)) { $("answer-error").textContent = "Add an answer before moving on."; return; }
    if (state.current === questions.length - 1) showResults();
    else { state.current++; renderQuestion(); }
  });
  $("back-button").addEventListener("click", () => {
    if (state.current > 0) { state.current--; renderQuestion(); }
  });
  $("review-toggle").addEventListener("click", () => {
    $("review-section").classList.toggle("hidden");
    if (!$("review-section").classList.contains("hidden")) $("review-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("leaderboard-toggle").addEventListener("click", async () => {
    $("leaderboard-section").classList.remove("hidden");
    await fetchLeaderboard();
    $("leaderboard-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("refresh-leaderboard").addEventListener("click", fetchLeaderboard);
  $("play-again").addEventListener("click", () => { $("nickname").value = state.nickname; showScreen("landing"); });
  $("modal-close").addEventListener("click", () => $("detail-modal").classList.add("hidden"));
  $("detail-modal").addEventListener("click", (event) => { if (event.target === $("detail-modal")) $("detail-modal").classList.add("hidden"); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") $("detail-modal").classList.add("hidden"); });
  document.title = window.QUIZ_PROFILE?.pageTitle || "How Well Do You Know Me?";
})();