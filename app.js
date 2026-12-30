// FearlessOps — Main application controller for Bo5 Fearless Draft & Client-Side GRID Scouting
import {
  CHAMPIONS,
  CHAMPION_BY_ID,
  DRAFT_SEQUENCE,
  ROLES,
  evaluateComp,
  findChampionByName,
  recommendFearlessPicks,
} from "./champions.js";
import {
  analyzeOpponentTendencies,
  buildSyntheticGridSeries,
  buildSyntheticMultiSeriesPack,
  mergeGridReports,
  parseGridJsonlText,
  parseUploadedGridFiles,
} from "./grid-parser.js";

const STORAGE_KEY = "fearlessops_c9_scenarios_v1";

function createEmptyGame() {
  return {
    blueBans: [],
    redBans: [],
    bluePicks: [],
    redPicks: [],
    history: [],
  };
}

const state = {
  blueTeam: "Cloud9 Kia",
  redTeam: "Opponent",
  activeGame: 1,
  roleFilter: "ALL",
  searchQuery: "",
  games: {
    1: createEmptyGame(),
    2: createEmptyGame(),
    3: createEmptyGame(),
    4: createEmptyGame(),
    5: createEmptyGame(),
  },
  lastGridReport: null,
  selectedScoutTeamId: "",
  lastTendencyAnalysis: null,
  savedScenarios: [],
};

const $ = (id) => document.getElementById(id);

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getGame(num = state.activeGame) {
  return state.games[num];
}

function getCurrentStep(game = getGame()) {
  const idx = game.history.length;
  return idx < DRAFT_SEQUENCE.length ? DRAFT_SEQUENCE[idx] : null;
}

function getFearlessLocksBefore(gameNum) {
  const map = new Map(); // champId -> gameNumber
  for (let g = 1; g < gameNum; g += 1) {
    const gm = state.games[g];
    for (const id of [...gm.bluePicks, ...gm.redPicks]) {
      if (!map.has(id)) map.set(id, g);
    }
  }
  return map;
}

function getCurrentGameUsed(game = getGame()) {
  return new Set([...game.blueBans, ...game.redBans, ...game.bluePicks, ...game.redPicks]);
}

function getUnavailableSet(gameNum = state.activeGame) {
  const locked = getFearlessLocksBefore(gameNum);
  const used = getCurrentGameUsed(state.games[gameNum]);
  return new Set([...locked.keys(), ...used]);
}

function applyDraftSelection(champId) {
  const game = getGame();
  const step = getCurrentStep(game);
  if (!step) return false;
  if (getUnavailableSet().has(champId)) return false;

  if (step.kind === "ban") {
    if (step.side === "blue") game.blueBans.push(champId);
    else game.redBans.push(champId);
  } else {
    if (step.side === "blue") game.bluePicks.push(champId);
    else game.redPicks.push(champId);
  }
  game.history.push({ step: step.step, side: step.side, kind: step.kind, champId });
  renderAll();
  return true;
}

function undoStep() {
  const game = getGame();
  const last = game.history.pop();
  if (!last) return;
  if (last.kind === "ban") {
    if (last.side === "blue") game.blueBans.pop();
    else game.redBans.pop();
  } else {
    if (last.side === "blue") game.bluePicks.pop();
    else game.redPicks.pop();
  }
  renderAll();
}

function autoCompleteCurrentGame() {
  const game = getGame();
  while (getCurrentStep(game)) {
    const step = getCurrentStep(game);
    const unavailable = getUnavailableSet();
    const myPicks = step.side === "blue" ? game.bluePicks : game.redPicks;
    const enemyPicks = step.side === "blue" ? game.redPicks : game.bluePicks;

    if (step.kind === "ban") {
      // Ban highest-priority remaining S+/S threat
      const threat = CHAMPIONS.find((c) => !unavailable.has(c.id));
      if (!threat) break;
      applyDraftSelection(threat.id);
    } else {
      const recs = recommendFearlessPicks({
        side: step.side,
        currentGame: state.activeGame,
        teamPicks: myPicks,
        enemyPicks,
        unavailableSet: unavailable,
        roleFilter: "ALL",
      });
      if (!recs.length) break;
      applyDraftSelection(recs[0].champ.id);
    }
  }
}

function demoGame4FearlessState() {
  resetSeries(false);
  for (let g = 1; g <= 3; g += 1) {
    state.activeGame = g;
    autoCompleteCurrentGame();
  }
  state.activeGame = 4;
  // Seed first 8 steps of Game 4 so judges immediately see active Fearless G4 draft + 30 locked champions
  for (let i = 0; i < 8; i += 1) {
    const step = getCurrentStep();
    if (!step) break;
    const unavailable = getUnavailableSet();
    const game = getGame();
    if (step.kind === "ban") {
      const threat = CHAMPIONS.find((c) => !unavailable.has(c.id));
      if (threat) applyDraftSelection(threat.id);
    } else {
      const myPicks = step.side === "blue" ? game.bluePicks : game.redPicks;
      const enemyPicks = step.side === "blue" ? game.redPicks : game.bluePicks;
      const recs = recommendFearlessPicks({
        side: step.side,
        currentGame: 4,
        teamPicks: myPicks,
        enemyPicks,
        unavailableSet: unavailable,
        roleFilter: "ALL",
      });
      if (recs.length) applyDraftSelection(recs[0].champ.id);
    }
  }
  renderAll();
}

function resetSeries(doRender = true) {
  state.activeGame = 1;
  for (let g = 1; g <= 5; g += 1) state.games[g] = createEmptyGame();
  if (doRender) renderAll();
}

function renderRadarSvg(blueEval, redEval) {
  const axesKeys = [
    { key: "early", label: "Early Tempo" },
    { key: "engage", label: "Engage" },
    { key: "objective", label: "Objectives" },
    { key: "scaling", label: "Scaling" },
    { key: "sidelane", label: "Side-Lane" },
    { key: "flex", label: "Flex" },
  ];
  const cx = 180;
  const cy = 135;
  const maxR = 92;

  const ptFor = (idx, val) => {
    const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / axesKeys.length;
    const r = (val / 10) * maxR;
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  };

  let rings = "";
  for (const lvl of [2.5, 5, 7.5, 10]) {
    const pts = axesKeys.map((_, i) => ptFor(i, lvl).map((n) => n.toFixed(1)).join(",")).join(" ");
    rings += `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.2)" stroke-width="1" />`;
  }

  let spokes = "";
  let labels = "";
  axesKeys.forEach((ax, i) => {
    const [x2, y2] = ptFor(i, 10);
    const [lx, ly] = ptFor(i, 12.1);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(148,163,184,0.18)" />`;
    labels += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="600">${ax.label}</text>`;
  });

  const polyOf = (ev, fill, stroke) => {
    if (!ev.overallScore) return "";
    const pts = axesKeys.map((ax, i) => ptFor(i, ev.axes[ax.key]).map((n) => n.toFixed(1)).join(",")).join(" ");
    return `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" />`;
  };

  $("compRadarSvg").innerHTML = `
    ${rings}
    ${spokes}
    ${polyOf(blueEval, "rgba(0,174,239,0.28)", "#00aeef")}
    ${polyOf(redEval, "rgba(244,63,94,0.24)", "#f43f5e")}
    ${labels}
  `;
}

function renderAll() {
  const game = getGame();
  const step = getCurrentStep(game);
  const locksBefore = getFearlessLocksBefore(state.activeGame);
  const unavailable = getUnavailableSet();

  // Game pills
  document.querySelectorAll(".game-pill").forEach((btn) => {
    const gNum = Number(btn.dataset.game);
    const isDone = state.games[gNum].history.length === DRAFT_SEQUENCE.length;
    btn.classList.toggle("active", gNum === state.activeGame);
    btn.classList.toggle("completed", isDone);
  });

  $("fearlessLockSummary").textContent = `${locksBefore.size} champions Fearless-locked entering Game ${state.activeGame}`;
  $("undoStepBtn").disabled = game.history.length === 0;
  $("advanceGameBtn").disabled = state.activeGame >= 5;

  // Turn banner & header status
  const banner = $("turnBanner");
  if (step) {
    banner.className = `turn-banner ${step.side === "blue" ? "turn-blue" : "turn-red"}`;
    const teamName = step.side === "blue" ? state.blueTeam : state.redTeam;
    $("turnPhaseLabel").textContent = `GAME ${state.activeGame} · STEP ${step.step} / 20 · ${step.phase.toUpperCase()}`;
    $("turnActionLabel").textContent = `${teamName} (${step.side.toUpperCase()}) — ${step.label}`;
    $("statusText").textContent = `Game ${state.activeGame} · ${step.label}`;
    $("advisorSideChip").textContent = `Active: ${teamName} (${step.kind.toUpperCase()})`;
  } else {
    banner.className = "turn-banner turn-done";
    $("turnPhaseLabel").textContent = `GAME ${state.activeGame} COMPLETE · 10 PICKS READY TO LOCK FOR FEARLESS`;
    $("turnActionLabel").textContent =
      state.activeGame < 5
        ? `Click "Lock Game → Next" to carry all ${locksBefore.size + 10} locked champions into Game ${state.activeGame + 1}`
        : "Full 5-Game Silver Scrapes Fearless Bo5 Draft Complete!";
    $("statusText").textContent = `Game ${state.activeGame} Complete`;
    $("advisorSideChip").textContent = "Game Draft Complete";
  }

  $("blueColTitle").textContent = `Blue Side · ${state.blueTeam}`;
  $("redColTitle").textContent = `Red Side · ${state.redTeam}`;

  // Render Bans & Picks
  const renderBans = (elId, arr, side) => {
    let html = "";
    for (let i = 0; i < 5; i += 1) {
      const id = arr[i];
      const c = id ? CHAMPION_BY_ID[id] : null;
      const isActive = step && step.kind === "ban" && step.side === side && i === arr.length;
      html += `<div class="ban-slot ${c ? "filled" : ""} ${isActive ? "active-slot" : ""}">${c ? escapeHtml(c.name) : `Ban ${i + 1}`}</div>`;
    }
    $(elId).innerHTML = html;
  };
  renderBans("blueBans", game.blueBans, "blue");
  renderBans("redBans", game.redBans, "red");

  const renderPicks = (elId, arr, side) => {
    let html = "";
    for (let i = 0; i < 5; i += 1) {
      const id = arr[i];
      const c = id ? CHAMPION_BY_ID[id] : null;
      const isActive = step && step.kind === "pick" && step.side === side && i === arr.length;
      html += `
        <div class="pick-slot ${c ? (side === "blue" ? "filled-blue" : "filled-red") : ""} ${isActive ? "active-slot" : ""}">
          <div>
            <div class="pick-name">${c ? escapeHtml(c.name) : `${side === "blue" ? "B" : "R"}${i + 1} Open Slot`}</div>
            <div class="pick-sub">${c ? `${c.roles.join("/")} · ${c.dmg} · ${escapeHtml(c.tag)}` : "Select from center pool or advisor"}</div>
          </div>
          ${c ? `<span class="tier-tag">${c.tier}</span>` : ""}
        </div>
      `;
    }
    $(elId).innerHTML = html;
  };
  renderPicks("bluePicks", game.bluePicks, "blue");
  renderPicks("redPicks", game.redPicks, "red");

  // Comp evaluations & radar
  const blueEval = evaluateComp(game.bluePicks);
  const redEval = evaluateComp(game.redPicks);
  $("blueScoreChip").textContent = `Comp ${blueEval.overallScore}`;
  $("redScoreChip").textContent = `Comp ${redEval.overallScore}`;
  $("blueIdentity").textContent = `Identity: ${blueEval.identity} (${blueEval.adCount} AD / ${blueEval.apCount} AP / ${blueEval.mixCount} Mix)`;
  $("redIdentity").textContent = `Identity: ${redEval.identity} (${redEval.adCount} AD / ${redEval.apCount} AP / ${redEval.mixCount} Mix)`;

  const delta = blueEval.overallScore - redEval.overallScore;
  const blueWinProb = Math.max(30, Math.min(70, Math.round(50 + delta * 0.7)));
  $("winProbChip").textContent = `Draft Edge: ${state.blueTeam} ${blueWinProb}% — ${100 - blueWinProb}% ${state.redTeam}`;
  renderRadarSvg(blueEval, redEval);

  const warnHtml = [];
  for (const w of blueEval.warnings) {
    if (!w.includes("No champions")) warnHtml.push(`<div class="warn-item"><strong>${escapeHtml(state.blueTeam)}:</strong> ${escapeHtml(w)}</div>`);
  }
  for (const w of redEval.warnings) {
    if (!w.includes("No champions")) warnHtml.push(`<div class="warn-item"><strong>${escapeHtml(state.redTeam)}:</strong> ${escapeHtml(w)}</div>`);
  }
  if (!warnHtml.length) {
    warnHtml.push(`<div class="ok-item">Damage profile, engage reliability, and objective control look balanced so far.</div>`);
  }
  $("compWarningsBox").innerHTML = warnHtml.join("");

  // Role pool depth gauges
  $("roleDepthBar").innerHTML = ROLES.map((role) => {
    const total = CHAMPIONS.filter((c) => c.roles.includes(role)).length;
    const avail = CHAMPIONS.filter((c) => c.roles.includes(role) && !unavailable.has(c.id)).length;
    const low = avail <= Math.ceil(total * 0.45);
    return `<div class="depth-pill ${low ? "low" : ""}"><span>${role} Pool</span><strong>${avail} / ${total}</strong></div>`;
  }).join("");

  // Champion grid
  const q = state.searchQuery.trim().toLowerCase();
  const visible = CHAMPIONS.filter((c) => {
    if (state.roleFilter !== "ALL" && !c.roles.includes(state.roleFilter)) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.tag.toLowerCase().includes(q)) return false;
    return true;
  });

  $("champGrid").innerHTML = visible
    .map((c) => {
      const lockedInGame = locksBefore.get(c.id);
      const isUnavailable = unavailable.has(c.id) || !step;
      return `
        <button class="champ-card ${lockedInGame ? "fearless-locked" : ""}" data-champ="${c.id}" type="button" ${isUnavailable ? "disabled" : ""}>
          <div class="champ-top">
            <span class="champ-name">${escapeHtml(c.name)}</span>
            <span class="tier-tag">${c.tier}</span>
          </div>
          <div class="champ-meta">${c.roles.join("/")} · ${c.dmg}</div>
          ${lockedInGame ? `<div class="lock-flag">FEARLESS G${lockedInGame}</div>` : ""}
        </button>
      `;
    })
    .join("");

  $("champGrid").querySelectorAll(".champ-card").forEach((btn) => {
    btn.addEventListener("click", () => applyDraftSelection(btn.dataset.champ));
  });

  // Smart Fearless Advisor
  const advSide = step ? step.side : "blue";
  const myPicks = advSide === "blue" ? game.bluePicks : game.redPicks;
  const enemyPicks = advSide === "blue" ? game.redPicks : game.bluePicks;
  const recs = recommendFearlessPicks({
    side: advSide,
    currentGame: state.activeGame,
    teamPicks: myPicks,
    enemyPicks,
    unavailableSet: unavailable,
    roleFilter: state.roleFilter,
  });

  $("advisorList").innerHTML = recs.length
    ? recs
        .map(
          (r) => `
      <div class="adv-row" data-rec="${r.champ.id}" role="button" tabindex="0">
        <div>
          <strong>${escapeHtml(r.champ.name)}</strong> <span class="tier-tag">${r.champ.tier}</span>
          <div class="muted small">${r.champ.roles.join("/")} · ${r.champ.dmg} · ${escapeHtml(r.fearlessNote)}</div>
        </div>
        <span class="adv-score">${r.score} pts</span>
      </div>
    `
        )
        .join("")
    : `<div class="empty-state">No unlocked recommendations match the current filter.</div>`;

  $("advisorList").querySelectorAll(".adv-row").forEach((row) => {
    row.addEventListener("click", () => applyDraftSelection(row.dataset.rec));
  });

  // Lockout matrix across Games 1..5
  const lockCards = [];
  for (let g = 1; g <= 5; g += 1) {
    const picks = [...state.games[g].bluePicks, ...state.games[g].redPicks];
    if (!picks.length) continue;
    const pills = picks.map((id) => `<span class="lock-pill">${escapeHtml(CHAMPION_BY_ID[id]?.name || id)}</span>`).join("");
    lockCards.push(`<div class="lock-game-card"><h4>Game ${g} Locked Pool (${picks.length})</h4><div class="lock-tags">${pills}</div></div>`);
  }
  $("lockoutMatrix").innerHTML = lockCards.length
    ? lockCards.join("")
    : `<div class="empty-state">Complete Game 1 (or click "⚡ Demo Game 4 Fearless State") to inspect cross-game Fearless champion lockouts.</div>`;
}

// ==========================================
// TAB 2: GRID MACRO SCOUTING RENDERING
// ==========================================
function showGridAlert(msg, isErr = false) {
  const el = $("gridAlert");
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  el.textContent = msg;
  el.classList.remove("hidden");
  el.classList.toggle("alert-error", isErr);
}

function renderTendencyAnalysis(report) {
  const select = $("scoutTeamSelect");
  const container = $("tendencySection");
  if (!report || !report.teams.length) {
    select.innerHTML = `<option value="">Load GRID stream first</option>`;
    container.innerHTML = `Click <strong>"Load 3-Series Scouting Pack (11 Games)"</strong> or drop local GRID <code>.jsonl.zst</code> files to profile repeating opponent tendencies and Game 3–5 Fearless shifts.`;
    state.lastTendencyAnalysis = null;
    return;
  }

  // Prefer scoping Rival Roster first when present so coaches immediately see opponent tendencies
  if (!state.selectedScoutTeamId || !report.teams.some((t) => t.id === state.selectedScoutTeamId)) {
    const rival = report.teams.find((t) => !t.name.toLowerCase().includes("cloud9")) || report.teams[0];
    state.selectedScoutTeamId = rival.id;
  }

  select.innerHTML = report.teams
    .map((t) => `<option value="${escapeHtml(t.id)}" ${t.id === state.selectedScoutTeamId ? "selected" : ""}>${escapeHtml(t.name)} (${t.gamesPlayed || t.blueGames + t.redGames}G)</option>`)
    .join("");

  const analysis = analyzeOpponentTendencies(report, state.selectedScoutTeamId, evaluateComp, findChampionByName);
  state.lastTendencyAnalysis = analysis;
  if (!analysis) {
    container.innerHTML = `<div class="empty-state">No games found for selected team.</div>`;
    return;
  }

  const renderHabitRows = (items, isBan = false) =>
    items.length
      ? items
          .map(
            (x) => `
        <div class="habit-row">
          <span><strong>${escapeHtml(x.name)}</strong></span>
          <span class="habit-pill ${isBan ? "ban" : ""}">${x.count}× (${x.ratePct}%${isBan ? "" : ` · ${x.winratePct}% WR`})</span>
        </div>
      `
          )
          .join("")
      : `<div class="muted small">None recorded</div>`;

  const fmtDelta = (d) => {
    if (d > 0.05) return `<span class="delta-pos">+${d.toFixed(2)}</span>`;
    if (d < -0.05) return `<span class="delta-neg">${d.toFixed(2)}</span>`;
    return `<span class="delta-flat">0.00</span>`;
  };

  const e = analysis.earlySummary;
  const d = analysis.deepSummary;

  container.className = "";
  container.innerHTML = `
    <div class="tendency-grid">
      <div class="sub-card">
        <h4>Repeating Phase-1 Bans <span class="chip">${analysis.gamesAnalyzed} Games</span></h4>
        <div class="habit-list">${renderHabitRows(analysis.topPhase1Bans, true)}</div>
      </div>
      <div class="sub-card">
        <h4>Early-Rotation Comfort Picks <span class="chip">P1 / P2 Priority</span></h4>
        <div class="habit-list">${renderHabitRows(analysis.topFirstRotPicks, false)}</div>
      </div>
      <div class="sub-card">
        <h4>Side Split Priorities <span class="chip">Blue ${analysis.blueSide.winratePct}% · Red ${analysis.redSide.winratePct}%</span></h4>
        <div class="small muted" style="margin-bottom:6px;"><strong style="color:#7dd3fc">Blue (${analysis.blueSide.wins}W-${analysis.blueSide.games - analysis.blueSide.wins}L):</strong> ${analysis.blueSide.topPicks.map((p) => `${escapeHtml(p.name)} (${p.count})`).join(", ") || "—"}</div>
        <div class="small muted" style="margin-bottom:8px;"><strong style="color:#fda4af">Red (${analysis.redSide.wins}W-${analysis.redSide.games - analysis.redSide.wins}L):</strong> ${analysis.redSide.topPicks.map((p) => `${escapeHtml(p.name)} (${p.count})`).join(", ") || "—"}</div>
        <div class="small muted"><strong>Top Overall Picks:</strong> ${analysis.topComfortPicks.slice(0, 4).map((p) => `${escapeHtml(p.name)} ${p.winratePct}% WR`).join(" · ") || "—"}</div>
      </div>
    </div>

    <div class="shift-grid">
      <div class="sub-card">
        <h4>Fearless Comp Axis Shift <span class="chip">G1–G2 (${e.games}G) vs G3–G5 (${d.games}G)</span></h4>
        <div class="small muted" style="margin-bottom:10px;">Top bar = Early Series (G1–G2) · Bottom cyan bar = Deep Fearless (G3–G5)</div>
        ${analysis.shiftAxes
          .map(
            (ax) => `
          <div class="shift-row">
            <span>${ax.label}</span>
            <div class="shift-track">
              <div class="shift-bar-early" style="width:${Math.min(100, ax.early * 10)}%"></div>
              <div class="shift-bar-deep" style="width:${Math.min(100, ax.deep * 10)}%"></div>
            </div>
            <span class="mono small">${ax.early.toFixed(1)} → ${ax.deep.toFixed(1)} (${fmtDelta(ax.delta)})</span>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="sub-card">
        <h4>Macro &amp; Winrate Shift (G1–G2 vs G3–G5)</h4>
        <table class="macro-shift-table">
          <thead><tr><th>Metric</th><th>G1–G2</th><th>G3–G5</th></tr></thead>
          <tbody>
            <tr><td>Winrate</td><td class="mono">${e.winratePct}% (${e.wins}/${e.games})</td><td class="mono">${d.winratePct}% (${d.wins}/${d.games})</td></tr>
            <tr><td>First Blood %</td><td class="mono">${e.firstBloodPct}%</td><td class="mono">${d.firstBloodPct}%</td></tr>
            <tr><td>Voidgrubs / Game</td><td class="mono">${e.avgGrubs}</td><td class="mono">${d.avgGrubs}</td></tr>
            <tr><td>Dragons / Game</td><td class="mono">${e.avgDragons}</td><td class="mono">${d.avgDragons}</td></tr>
            <tr><td>Avg AD / AP Picks</td><td class="mono">${e.avgAd} AD / ${e.avgAp} AP</td><td class="mono">${d.avgAd} AD / ${d.avgAp} AP</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="counter-plan-box">
      <h4>Auto-Generated Cloud9 Coaching Counter-Plan — vs ${escapeHtml(analysis.teamName)}</h4>
      <ul>${analysis.counterPlan.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("")}</ul>
    </div>
  `;
}

function renderGridReport(report) {
  state.lastGridReport = report;
  $("syncLocksFromGridBtn").disabled = report.gameCount === 0;

  $("gridSeriesId").textContent = report.seriesCount > 1 ? `${report.seriesCount} Series` : `#${report.seriesId}`;
  $("gridSourceSub").textContent = report.sourceLabel;
  $("gridGamesCount").textContent = String(report.gameCount);
  $("gridRollbackSub").textContent = `Rollbacks dropped: ${report.rolledBackGames}`;
  $("gridEventsCount").textContent = `${report.envelopeCount.toLocaleString()} / ${report.eventCount.toLocaleString()}`;
  $("gridValidSub").textContent = `session_valid: ${report.sessionValid}`;
  $("gridUniqueChamps").textContent = String(report.championPriority.filter((c) => c.picks > 0).length);
  $("gridFearlessSub").textContent = `${report.championPriority.length} total contested champions`;

  const t1 = report.teams[0] || { name: "Team 1", kills: 0, voidgrubs: 0, herald: 0, dragons: 0, barons: 0, towers: 0, firstBloods: 0 };
  const t2 = report.teams[1] || { name: "Team 2", kills: 0, voidgrubs: 0, herald: 0, dragons: 0, barons: 0, towers: 0, firstBloods: 0 };

  const metrics = [
    { label: "Kills", a: t1.kills, b: t2.kills },
    { label: "First Bloods", a: t1.firstBloods, b: t2.firstBloods },
    { label: "Voidgrubs", a: t1.voidgrubs, b: t2.voidgrubs },
    { label: "Rift Heralds", a: t1.herald, b: t2.herald },
    { label: "Dragons", a: t1.dragons, b: t2.dragons },
    { label: "Barons", a: t1.barons, b: t2.barons },
    { label: "Towers Destroyed", a: t1.towers, b: t2.towers },
  ];

  $("macroBarsBox").innerHTML =
    `<div class="muted small" style="margin-bottom:4px;"><strong style="color:#00aeef">${escapeHtml(t1.name)} (${t1.wins}W)</strong> vs <strong style="color:#f43f5e">${escapeHtml(t2.name)} (${t2.wins}W)</strong></div>` +
    metrics
      .map((m) => {
        const sum = Math.max(1, m.a + m.b);
        const p1 = Math.round((m.a / sum) * 100);
        const p2 = 100 - p1;
        return `
        <div>
          <div class="macro-row-head">
            <span class="mono" style="color:#7dd3fc">${m.a}</span>
            <span>${m.label}</span>
            <span class="mono" style="color:#fda4af">${m.b}</span>
          </div>
          <div class="split-bar">
            <div class="bar-t1" style="width:${p1}%"></div>
            <div class="bar-t2" style="width:${p2}%"></div>
          </div>
        </div>
      `;
      })
      .join("");

  const teamName = (id) => report.teams.find((t) => t.id === id)?.name || id || "—";
  $("seriesGamesBody").innerHTML = report.games
    .map(
      (g, idx) => `
    <tr>
      <td class="mono"><strong>${report.seriesCount > 1 ? `S${g.seriesIndex}·G${g.seriesGameNumber}` : `G${idx + 1}`}</strong></td>
      <td>${escapeHtml(teamName(g.blueTeamId))}</td>
      <td>${escapeHtml(teamName(g.redTeamId))}</td>
      <td class="small">${escapeHtml(teamName(g.firstBloodTeamId))}</td>
      <td><strong style="color:#14f195">${escapeHtml(teamName(g.winnerTeamId))}</strong></td>
    </tr>
  `
    )
    .join("");

  renderTendencyAnalysis(report);

  $("priorityBody").innerHTML = report.championPriority
    .slice(0, 20)
    .map(
      (c) => `
    <tr>
      <td><strong>${escapeHtml(c.name)}</strong></td>
      <td class="mono" style="color:#7dd3fc">${c.presencePct}%</td>
      <td class="mono">${c.picks}</td>
      <td class="mono">${c.bans}</td>
      <td class="mono">${c.winratePct === null ? "—" : `${c.winratePct}%`}</td>
      <td class="mono small">${c.gamesUsed.length ? c.gamesUsed.join(", ") : "Banned Only"}</td>
    </tr>
  `
    )
    .join("");
}

function importGridLocksIntoDraft() {
  const rep = state.lastGridReport?.latestSeries || state.lastGridReport;
  if (!rep || !rep.games.length) return;
  resetSeries(false);
  if (rep.teams[0]) {
    state.blueTeam = rep.teams[0].name;
    $("blueTeamInput").value = state.blueTeam;
  }
  if (rep.teams[1]) {
    state.redTeam = rep.teams[1].name;
    $("redTeamInput").value = state.redTeam;
  }

  const maxImport = Math.min(4, rep.games.length);
  for (let i = 0; i < maxImport; i += 1) {
    const srcGame = rep.games[i];
    const gNum = i + 1;
    const dst = state.games[gNum];
    const blueId = srcGame.blueTeamId || rep.teams[0]?.id;

    for (const b of srcGame.bans.slice(0, 10)) {
      const ch = findChampionByName(b.champion);
      if (!ch) continue;
      if (b.teamId === blueId && dst.blueBans.length < 5) dst.blueBans.push(ch.id);
      else if (dst.redBans.length < 5) dst.redBans.push(ch.id);
    }
    for (const p of srcGame.picks.slice(0, 10)) {
      const ch = findChampionByName(p.champion);
      if (!ch) continue;
      if (p.teamId === blueId && dst.bluePicks.length < 5) dst.bluePicks.push(ch.id);
      else if (dst.redPicks.length < 5) dst.redPicks.push(ch.id);
    }
    // Mark imported games as completed history placeholders
    for (let s = 0; s < dst.blueBans.length + dst.redBans.length + dst.bluePicks.length + dst.redPicks.length; s += 1) {
      dst.history.push({ step: s + 1, imported: true });
    }
  }
  state.activeGame = Math.min(5, maxImport + 1);
  switchTab("draft");
  renderAll();
}

// ==========================================
// TAB 3: SAVED COACHING SCENARIOS
// ==========================================
function loadScenarios() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    state.savedScenarios = Array.isArray(raw) ? raw : [];
  } catch {
    state.savedScenarios = [];
  }
  renderScenarios();
}

function persistScenarios() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedScenarios.slice(0, 25)));
  } catch {}
  renderScenarios();
}

function saveCurrentScenario() {
  const title = ($("scenarioTitleInput").value || "").trim() || `${state.blueTeam} vs ${state.redTeam} (Game ${state.activeGame})`;
  const notes = ($("scenarioNotesInput").value || "").trim() || "No coach notes";
  const locksCount = getFearlessLocksBefore(state.activeGame).size;

  state.savedScenarios.unshift({
    id: `sc-${Date.now()}`,
    savedAt: new Date().toISOString(),
    title,
    notes,
    blueTeam: state.blueTeam,
    redTeam: state.redTeam,
    activeGame: state.activeGame,
    locksCount,
    games: structuredClone(state.games),
  });
  $("scenarioTitleInput").value = "";
  $("scenarioNotesInput").value = "";
  persistScenarios();
}

function renderScenarios() {
  $("savedCountPill").textContent = `${state.savedScenarios.length} saved`;
  const tbody = $("scenariosBody");
  if (!state.savedScenarios.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-cell">No scenarios saved yet. Build a Fearless draft in Tab 1 and save it here.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.savedScenarios
    .map(
      (sc) => `
    <tr>
      <td><strong>${escapeHtml(sc.title)}</strong><div class="muted small">${escapeHtml(sc.blueTeam)} vs ${escapeHtml(sc.redTeam)}</div></td>
      <td class="mono small">Game ${sc.activeGame} · ${sc.locksCount} locked</td>
      <td class="small">${escapeHtml(sc.notes)}</td>
      <td><button class="btn btn-secondary btn-sm restore-btn" data-id="${escapeHtml(sc.id)}" type="button">Load into Studio</button></td>
    </tr>
  `
    )
    .join("");

  tbody.querySelectorAll(".restore-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sc = state.savedScenarios.find((s) => s.id === btn.dataset.id);
      if (!sc) return;
      state.blueTeam = sc.blueTeam;
      state.redTeam = sc.redTeam;
      $("blueTeamInput").value = sc.blueTeam;
      $("redTeamInput").value = sc.redTeam;
      state.activeGame = sc.activeGame;
      state.games = structuredClone(sc.games);
      switchTab("draft");
      renderAll();
    });
  });
}

function exportBriefingJson() {
  const payload = {
    schema: "fearlessops-coaching-briefing/v2",
    exportedAt: new Date().toISOString(),
    matchup: `${state.blueTeam} vs ${state.redTeam}`,
    activeGame: state.activeGame,
    fearlessLockedCount: getFearlessLocksBefore(state.activeGame).size,
    games: state.games,
    gridScoutingSummary: state.lastGridReport
      ? {
          seriesId: state.lastGridReport.seriesId,
          seriesCount: state.lastGridReport.seriesCount || 1,
          gameCount: state.lastGridReport.gameCount,
          teams: state.lastGridReport.teams,
          topPriorityChampions: state.lastGridReport.championPriority.slice(0, 10),
          opponentTendenciesAndFearlessShift: state.lastTendencyAnalysis,
        }
      : null,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `fearlessops-briefing-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach((b) => {
    const on = b.dataset.tab === tabName;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
  });
  document.querySelectorAll(".panel").forEach((p) => {
    p.classList.toggle("active", p.id === `tab-${tabName}`);
  });
}

// Event bindings
document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.querySelectorAll(".game-pill").forEach((b) =>
  b.addEventListener("click", () => {
    state.activeGame = Number(b.dataset.game);
    renderAll();
  })
);
document.querySelectorAll(".role-btn").forEach((b) =>
  b.addEventListener("click", () => {
    state.roleFilter = b.dataset.role;
    document.querySelectorAll(".role-btn").forEach((x) => x.classList.toggle("active", x === b));
    renderAll();
  })
);

$("champSearchInput").addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderAll();
});
$("blueTeamInput").addEventListener("input", (e) => {
  state.blueTeam = e.target.value.trim() || "Blue Side";
  renderAll();
});
$("redTeamInput").addEventListener("input", (e) => {
  state.redTeam = e.target.value.trim() || "Red Side";
  renderAll();
});
$("undoStepBtn").addEventListener("click", undoStep);
$("autoFillGameBtn").addEventListener("click", autoCompleteCurrentGame);
$("advanceGameBtn").addEventListener("click", () => {
  if (state.activeGame < 5) {
    state.activeGame += 1;
    renderAll();
  }
});
$("resetSeriesBtn").addEventListener("click", () => resetSeries(true));
$("simSeriesBtn").addEventListener("click", () => {
  switchTab("draft");
  demoGame4FearlessState();
});
$("printSheetBtn").addEventListener("click", () => window.print());

$("loadMultiSeriesBtn").addEventListener("click", () => {
  showGridAlert("");
  const pack = buildSyntheticMultiSeriesPack();
  const parsed = pack.map((item) => parseGridJsonlText(item.text, item.label));
  const merged = mergeGridReports(parsed);
  state.selectedScoutTeamId = "";
  renderGridReport(merged);
  showGridAlert("Aggregated 3 synthetic Fearless Bo5 series (11 games, 100% original demo data). Drop multiple official GRID .jsonl.zst files above to scout real opponents!", false);
});

$("loadSyntheticGridBtn").addEventListener("click", () => {
  showGridAlert("");
  const text = buildSyntheticGridSeries();
  const single = parseGridJsonlText(text, "Synthetic Bo5 GRID Stream (Zero Proprietary Data)");
  const merged = mergeGridReports([single]);
  state.selectedScoutTeamId = "";
  renderGridReport(merged);
  showGridAlert("Parsed 4-game synthetic GRID event stream (100% original demo data). Drop 1 or more local official GRID .jsonl.zst files above to scout real matches!", false);
});

$("scoutTeamSelect").addEventListener("change", (e) => {
  state.selectedScoutTeamId = e.target.value;
  if (state.lastGridReport) renderTendencyAnalysis(state.lastGridReport);
});

$("syncLocksFromGridBtn").addEventListener("click", importGridLocksIntoDraft);

const dropZone = $("gridDropZone");
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", async (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const files = e.dataTransfer?.files;
  if (!files || !files.length) return;
  try {
    showGridAlert(`Decompressing & parsing ${files.length} GRID file(s) locally in browser...`, false);
    const merged = await parseUploadedGridFiles(files);
    state.selectedScoutTeamId = "";
    renderGridReport(merged);
    showGridAlert(`Successfully aggregated ${files.length} file(s) (${merged.gameCount} valid games, ${merged.eventCount.toLocaleString()} GRID events) — 100% local in browser.`, false);
  } catch (err) {
    showGridAlert(err.message || "Failed to parse GRID file(s).", true);
  }
});

$("gridFileInput").addEventListener("change", async (e) => {
  const files = e.target.files;
  if (!files || !files.length) return;
  try {
    showGridAlert(`Decompressing & parsing ${files.length} GRID file(s) locally in browser...`, false);
    const merged = await parseUploadedGridFiles(files);
    state.selectedScoutTeamId = "";
    renderGridReport(merged);
    showGridAlert(`Successfully aggregated ${files.length} file(s) (${merged.gameCount} valid games, ${merged.eventCount.toLocaleString()} GRID events) — 100% local in browser.`, false);
  } catch (err) {
    showGridAlert(err.message || "Failed to parse GRID file(s).", true);
  }
});

$("saveScenarioBtn").addEventListener("click", saveCurrentScenario);
$("exportBriefingBtn").addEventListener("click", exportBriefingJson);

loadScenarios();
renderAll();

window.__fearlessOps = {
  demoGame4FearlessState,
  loadSyntheticGrid: () => $("loadSyntheticGridBtn").click(),
  loadMultiSeriesPack: () => $("loadMultiSeriesBtn").click(),
  importGridLocksIntoDraft,
  saveCurrentScenario,
  switchTab,
  getState: () => state,
};
