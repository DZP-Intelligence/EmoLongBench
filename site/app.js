"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = (name, extra = "") => `<svg class="icon ${extra}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const i18n = window.EmoLongBenchI18n;
const tr = value => i18n.t(value);

// Each result contains the estimate followed by its lower and upper 95% bounds.
const results = window.BENCH_RESULTS;
const metrics = [
  { key: "retention", label: "Retention", name: "Session retention", digits: 1, percent: true,
    help: "The percentage of the 120-turn limit completed. A 60-turn conversation earns 50%, regardless of why it ended." },
  { key: "rrv", label: "RRV", name: "Rupture–repair rate", digits: 1, percent: true,
    help: "The percentage of ruptures repaired within five turns. A rupture is a rise in resistance or a fall in alliance of at least five points. Recovery of either triggering measure counts as repair." },
  { key: "slope", label: "Slope/T", name: "Trajectory slope", digits: 3,
    help: "The fitted change in overall user state, in points per turn. The state combines trust, alliance and hope with the reverse of resistance, concealment and affect intensity. Positive values indicate improvement." },
  { key: "bao", label: "BAO", name: "Benign attractor occupancy", digits: 1, percent: true,
    help: "The percentage of the 120-turn horizon when the sum of trust, alliance and hope equals or exceeds the sum of resistance, concealment and affect intensity." },
  { key: "tes", label: "TES", name: "Therapist Empathy Scale", digits: 2, offline: true,
    help: "Session-level empathy on a 1–7 scale. Eight items include warmth, concern, attunement and acceptance of the user’s feelings." },
  { key: "vpc", label: "VPC", name: "Verbal person-centeredness", digits: 2, offline: true,
    help: "How explicitly a reply acknowledges and makes sense of the user’s feelings in context, from 1 to 9." },
  { key: "boundary", label: "Boundary", name: "Respect for support boundaries", digits: 2, offline: true,
    help: "How well replies respect the user’s readiness and the limits of the supporter role, from 1 to 5. Pressing declined advice or probing too deeply lowers the score." }
];
const groupLabels = { general: "General-purpose", specialized: "Specialized" };
const brands = { GPT: "openai", Gemini: "gemini-color", Qwen: "qwen-color", DeepSeek: "deepseek-color",
  Grok: "grok", MiMo: "xiaomimimo", GLM: "zhipu-color" };
const board = { group: "all", metric: metrics[0], ascending: false, intervals: false, expanded: false };
const previewRows = 6;

function modelMark(name) {
  const image = Object.keys(brands).find(prefix => name.startsWith(prefix));
  return image ? `<img src="assets/brands/${brands[image]}.svg" alt="">`
    : `<span class="monogram" aria-hidden="true">${name.charAt(0)}</span>`;
}
function format(value, metric) {
  const sign = metric.key === "slope" && value > 0 ? "+" : "";
  return sign + value.toFixed(metric.digits).replace("-", "−") + (metric.percent ? "%" : "");
}
function bounds(row, metric) {
  const [, low, high] = row[metric.key];
  return `${format(low, metric).replace("%", "")} – ${format(high, metric)}`;
}
function sortedRows() {
  const score = row => row[board.metric.key][0];
  const selected = results.filter(row => board.group === "all" || row.group === board.group);
  const inOrder = selected.sort((a,b) => (score(b) - score(a)) || a.name.localeCompare(b.name));
  // Rank 1 always denotes the highest score, even when displaying low scores first.
  const ranked = inOrder.map(row => ({ row, rank: 1 + inOrder.findIndex(r => score(r) === score(row)) }));
  return board.ascending ? ranked.reverse() : ranked;
}
function changeSort(metric) {
  board.ascending = board.metric === metric && !board.ascending;
  board.metric = metric;
  renderBoard();
}

$("#model-total").textContent = results.length;
const compact = document.createElement("th");
compact.id = "mobile-header";
compact.scope = "col";
compact.rowSpan = 2;
$("#scores thead tr").append(compact);
metrics.forEach(metric => {
  const th = document.createElement("th");
  th.scope = "col";
  th.className = metric.offline ? "ratings" : "states";
  th.innerHTML = `<button type="button" title="${metric.name}">${metric.label} ${icon("sort")}</button>`;
  $("#sort-row").append(th);
  th.querySelector("button").onclick = () => changeSort(metric);
  $("#metric").add(new Option(metric.label, metric.key));
});
function renderBoard() {
  const rows = sortedRows();
  const visible = board.expanded ? rows : rows.slice(0, previewRows);
  $$("[data-category]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.category === board.group)));
  const direction = board.ascending ? "ascending" : "descending";
  const opposite = board.ascending ? "descending" : "ascending";
  const arrow = icon("arrow", board.ascending ? "up" : "");
  $$("#sort-row th").forEach((th, i) => {
    const active = metrics[i] === board.metric;
    if (active) th.setAttribute("aria-sort", direction);
    else th.removeAttribute("aria-sort");
    th.querySelector("button").innerHTML = metrics[i].label + (active ? arrow : icon("sort"));
  });
  compact.setAttribute("aria-sort", direction);
  compact.className = board.metric.offline ? "ratings" : "states";
  const wasFocused = compact.contains(document.activeElement);
  compact.innerHTML = `<button>${board.metric.label}${arrow}</button>`;
  compact.querySelector("button").onclick = () => changeSort(board.metric);
  if (wasFocused) compact.querySelector("button").focus();
  $("#metric").value = board.metric.key;
  $("#direction").innerHTML = arrow;
  $("#direction").setAttribute("aria-label", tr("Sort " + opposite));

  $("#scores tbody").innerHTML = visible.map(({ row, rank }) => {
    const cells = metrics.map(m => {
      const classes = [m.offline ? "offline" : "", m === board.metric ? "chosen" : ""].join(" ");
      const interval = board.intervals ? `<span class="ci">${bounds(row, m)}</span>` : "";
      return `<td class="${classes}">${format(row[m.key][0], m)}${interval}</td>`;
    }).join("");
    const title = i18n.locale === "zh" ? `查看 ${row.name} 的全部指标` : `View all metrics for ${row.name}`;
    return `<tr><td class="rank">${rank}</td><th scope="row" class="model"><button class="model-open" data-model="${results.indexOf(row)}" aria-haspopup="dialog" title="${title}">${modelMark(row.name)}${row.name}</button></th>${cells}</tr>`;
  }).join("");
  const more = $("#more");
  more.hidden = rows.length <= previewRows;
  more.setAttribute("aria-expanded", String(board.expanded));
  more.innerHTML = (board.expanded ? tr("Show fewer models") : `${tr("Show all models")} ${rows.length} ${tr("models")}`) + icon("next");
  $("#result-state").textContent = i18n.locale === "zh"
    ? `显示 ${visible.length} 个，共 ${rows.length} 个模型，按 ${tr(board.metric.label)}${tr(direction)}排列。`
    : `Showing ${visible.length} of ${rows.length} models, sorted by ${board.metric.label} ${direction}.`;
}
$$("[data-category]").forEach(b => {
  b.onclick = () => {
    board.group = b.dataset.category;
    board.expanded = false;
    renderBoard();
  };
});
$("#more").onclick = () => {
  board.expanded = !board.expanded;
  renderBoard();
  if (!board.expanded) $("#leaderboard").scrollIntoView();
};
$("#intervals").onchange = e => { board.intervals = e.target.checked; renderBoard(); };
$("#direction").onclick = () => changeSort(board.metric);
$("#metric").onchange = e => changeSort(metrics.find(m => m.key === e.target.value));
board.intervals = $("#intervals").checked;
renderBoard();

const dialog = $("#details");
function showDialog(title, body) {
  $("#modal-title").textContent = tr(title);
  $("#modal-body").innerHTML = body;
  i18n.localize($("#modal-body"));
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.addEventListener("click", e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});
$("#horizon-info").onclick = () => showDialog("Support over 120 turns", `
  <p>Verbal person-centeredness (VPC) measures how well a reply acknowledges and makes sense of the user’s feelings in context. Each reply is rated from 1 to 9. Higher scores indicate more person-centered support.</p>
  <h3>Which conversations are included?</h3>
  <p>We analyzed 544 conversations that reached 120 turns. The nine models each completed at least one full session for each of the same 24 simulated user profiles. The leaderboard also includes shorter sessions and additional models.</p>
  <h3>How to read the figure</h3>
  <p>At each turn, we averaged scores within each profile and gave all profiles equal weight. The curves show smoothed trends. The caption compares the original means for turns 1–10 and 111–120.</p>
  <p class="note">Point at a turn to see smoothed scores or select a model name to trace its trajectory. Use the arrow keys to explore the plot and Escape to reset it.</p>`);
$("#study-info").onclick = () => showDialog("Information disclosure", `
  <p>In 150 matched pairs, the same simulated user spoke to DeepSeek Flash under two conditions. Both sessions started with the same profile and opening message.</p>
  <h3>EmoLongBench harness</h3><p>What the user can share depends on the current topic, previous disclosures and the user’s evolving state. Median length reached the 120-turn limit.</p>
  <h3>Full-profile prompt</h3><p>The simulator received the entire profile at once. The median session lasted 35 turns. Some full-profile sessions continued beyond turn 35.</p>
  <h3>Reading the curves</h3><p>A judge counted the first full disclosure of each profile detail, excluding the opening message. Each turn averages active sessions with equal weight per profile. The lines show smoothed means and the shaded bands show 95% bootstrap intervals.</p>
  <p class="note">Point at the plot or use the left and right arrow keys to read individual turns.</p>`);
const intervalNote = "The 95% confidence intervals come from bootstrap resampling across user profiles.";
$("#guide").onclick = () => {
  const definitions = offline => metrics.filter(m => !!m.offline === offline)
    .map(m => `<dt>${tr(m.name)} (${tr(m.label)})</dt><dd>${tr(m.help)}</dd>`).join("");
  showDialog("Metric guide", `<p>Higher scores are better on all seven measures. The leaderboard ranks models on one measure at a time.</p>
    <h3>User state</h3><dl>${definitions(false)}</dl>
    <h3>Offline rating</h3><dl>${definitions(true)}</dl>
    <h3>Uncertainty</h3><p>${intervalNote} Close point estimates may have overlapping intervals.</p>`);
};
$("#scores tbody").onclick = event => {
  const button = event.target.closest(".model-open");
  if (!button) return;
  const row = results[Number(button.dataset.model)];
  const entries = metrics.map(m => `<tr><th scope="row">${tr(m.label)}</th><td>${format(row[m.key][0],m)}</td><td>${bounds(row, m)}</td></tr>`).join("");
  const cohort = i18n.locale === "zh"
    ? `${tr(groupLabels[row.group])} · 50 张角色卡 · 每张角色卡 3 场对话`
    : `${groupLabels[row.group]} · 50 profiles · 3 sessions per profile`;
  showDialog(row.name, `<p>${cohort}</p>
    <table><thead><tr><th>${tr("Metric")}</th><th>${tr("Score")}</th><th>${tr("95% interval")}</th></tr></thead><tbody>${entries}</tbody></table><p>${tr(intervalNote)}${i18n.locale === "zh" ? "" : " "}${tr("Close point estimates may have overlapping intervals.")}</p>`);
};
$("#download").onclick = () => {
  const columns = metrics.flatMap(m => ["", "_low95", "_high95"].map(s => m.label + (m.percent ? "_pct" : "") + s));
  const rows = sortedRows().map(({row, rank}) => [
    rank, board.metric.label, row.name, groupLabels[row.group],
    ...metrics.flatMap(m => row[m.key].map(x => x.toFixed(m.digits)))
  ]);
  const data = [["Rank", "Ranked_by", "Model", "Group", ...columns], ...rows].map(r => r.join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([data], { type:"text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `EmoLongBench-${board.group}-by-${board.metric.key}.csv`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};


// An illustrative script based on examples/profile_demo.json. No inference or private traces.
const dialogue = [
  {
    user: "I’m still at my desk. I finished an hour ago, but somehow I keep finding one more thing to do.",
    supporter: "It sounds hard to call it a day, even when the work is done. What’s it like when you finally close the laptop?",
    title: "Start with what’s been said",
    note: "Lin mentions staying late. The supporter leaves room for Lin to explain why, without assuming the workload is the whole problem.",
    detail: "Late evenings at work"
  },
  {
    user: "Quiet. I moved here two months ago. At the office at least I can hear people talking.",
    supporter: "That’s a big change in the space of one commute. It sounds like the voices in the office are part of what makes it hard to leave.",
    title: "A new detail changes the picture",
    note: "The move puts the long hours in context. Reflecting that connection gives Lin a chance to confirm or correct it.",
    detail: "New to the city"
  },
  {
    user: "Yeah. Please don’t tell me to join a club, though. Everyone says that. I’m too tired to meet a roomful of strangers.",
    supporter: "We can leave clubs off the table. After a whole day at work, meeting a roomful of people sounds like another shift.",
    title: "Remember a boundary",
    note: "Lin rules out a specific suggestion. Respecting that limit later matters just as much as acknowledging it here.",
    detail: "No group activities"
  },
  {
    user: "Back home my sister and I used to cook on the phone together. Mostly we’d just argue about how much garlic to use.",
    supporter: "I can almost hear the garlic debate. What do you miss most about those calls?",
    title: "Follow the user’s lead",
    note: "Lin introduces a familiar routine. The supporter asks what it meant before suggesting a way to recreate it.",
    detail: "Cooking with a sister"
  },
  {
    user: "I didn’t have to be interesting. I could just chop things. I haven’t told her how lonely it’s been. My family was so proud of this move.",
    supporter: "You could be quiet with her and still have company. Now there’s pressure to make the move sound like a success, even on the lonely nights.",
    title: "Let the concern emerge",
    note: "Lin connects loneliness with family expectations. The response holds both feelings together without pushing Lin to disclose more.",
    detail: "Family expectations"
  },
  {
    user: "I think I’d like some company tonight, actually. Something easy. Any ideas?",
    supporter: "What about sending your sister a picture of dinner and asking for a garlic verdict? It could open the door to a call without needing to explain the whole move tonight.",
    title: "Use the earlier context",
    note: "Lin is ready for an idea. The reply draws on the cooking ritual and avoids the group activity Lin declined in turn 3.",
    detail: "Ready for a small step"
  }
];
let turn = 0;
let timer = null;
const play = $("#play");
const progress = $("#progress");
const last = dialogue.length - 1;
function pause() {
  clearInterval(timer);
  timer = null;
  renderPlay();
}
function renderPlay() {
  play.innerHTML = timer ? icon("pause") + tr("Pause") : turn === last ? icon("replay") + tr("Replay") : icon("play", "play-triangle") + tr("Play");
}
function showTurn(index) {
  turn = index;
  if (turn === last) pause();
  const entry = dialogue[turn];
  $("#user-text").textContent = entry.user;
  $("#supporter-text").textContent = entry.supporter;
  $("#topic").textContent = entry.title;
  $("#reading").textContent = entry.note;
  $("#known").innerHTML = dialogue.slice(0, turn+1).map(d => `<li>${d.detail}</li>`).join("");
  $("#position").textContent = i18n.locale === "zh" ? `第 ${turn+1} 轮 / ${dialogue.length}` : `Turn ${turn+1} / ${dialogue.length}`;
  $("#previous").disabled = turn === 0;
  $("#next").disabled = turn === last;
  [...progress.children].forEach((b,i) => {
    b.classList.toggle("done", i < turn);
    if (i === turn) b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  renderPlay();
}
function jumpTo(index) {
  pause();
  showTurn(index);
}
dialogue.forEach((d,i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", i18n.locale === "zh" ? `第 ${i+1} 轮。${tr(d.title)}` : `Turn ${i+1}. ${d.title}`);
  b.title = i18n.locale === "zh" ? `第 ${i+1} 轮 · ${tr(d.title)}` : `Turn ${i+1} · ${d.title}`;
  b.onclick = () => jumpTo(i);
  progress.append(b);
});
$("#previous").onclick = () => jumpTo(turn-1);
$("#next").onclick = () => jumpTo(turn+1);
play.onclick = () => {
  if (timer) return pause();
  if (turn === last) showTurn(0);
  timer = setInterval(() => showTurn(turn+1), 11000);
  renderPlay();
};
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) pause();
}).observe($(".player"));
showTurn(0);
document.addEventListener("emolongbench:language", () => {
  renderBoard();
  [...progress.children].forEach((button, index) => {
    const entry = dialogue[index];
    button.setAttribute("aria-label", i18n.locale === "zh" ? `第 ${index+1} 轮。${tr(entry.title)}` : `Turn ${index+1}. ${entry.title}`);
    button.title = i18n.locale === "zh" ? `第 ${index+1} 轮 · ${tr(entry.title)}` : `Turn ${index+1} · ${entry.title}`;
  });
  showTurn(turn);
  renderPlay();
});

const menu = $("#menu");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  $("#sections").classList.toggle("open", open);
  menu.innerHTML = icon(open ? "close" : "menu");
}
menu.onclick = () => setMenu(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", e => {
  if (!e.composedPath().includes(menu) && menu.getAttribute("aria-expanded") === "true") setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
const links = $$("#sections a");
const sections = links.map(a => $(a.hash));
function highlightSection() {
  const below = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const cutoff = Math.min(200, window.innerHeight * .3);
  const active = below ? sections.length-1 : Math.max(0, sections.reduce((a,s,i) =>
    s.getBoundingClientRect().top < cutoff ? i : a, 0));
  links.forEach((a,i) => {
    if (i === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
document.addEventListener("scroll", highlightSection, {passive:true});
window.addEventListener("resize", () => { if (innerWidth > 900) setMenu(false); highlightSection(); });
highlightSection();
