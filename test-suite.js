// FearlessOps Automated Verification Suite (Zero-Dependency ES Modules)
import {
  CHAMPIONS,
  DRAFT_SEQUENCE,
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
} from "./grid-parser.js";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

export function runAllTests() {
  const results = [];
  const test = (name, fn) => {
    try {
      fn();
      results.push({ name, passed: true });
    } catch (err) {
      results.push({ name, passed: false, error: err?.message || String(err) });
    }
  };

  test("Tournament draft sequence has exactly 20 steps (10 bans + 10 picks)", () => {
    assert(DRAFT_SEQUENCE.length === 20, `Expected 20 steps, got ${DRAFT_SEQUENCE.length}`);
    const bans = DRAFT_SEQUENCE.filter((s) => s.kind === "ban").length;
    const picks = DRAFT_SEQUENCE.filter((s) => s.kind === "pick").length;
    assert(bans === 10 && picks === 10, `Expected 10 bans & 10 picks, got ${bans}/${picks}`);
  });

  test("Champion catalog covers all 5 roles with balanced depth (60 champions)", () => {
    assert(CHAMPIONS.length === 60, `Expected 60 champions, got ${CHAMPIONS.length}`);
    assert(findChampionByName("K'Sante")?.id === "ksante", "Apostrophe lookup failed for K'Sante");
    assert(findChampionByName("Renata Glasc")?.id === "renata", "Multi-word lookup failed for Renata Glasc");
  });

  test("evaluateComp flags heavy AD skew and low engage accurately", () => {
    const heavyAd = evaluateComp(["jayce", "viego", "corki", "ezreal", "poppy"]);
    assert(heavyAd.warnings.some((w) => w.includes("Heavy AD skew")), "Expected Heavy AD skew warning");
    assert(heavyAd.axes.engage < 6, `Expected low engage (<6), got ${heavyAd.axes.engage}`);
  });

  test("recommendFearlessPicks never recommends locked or unavailable champions", () => {
    const locked = new Set(CHAMPIONS.slice(0, 30).map((c) => c.id));
    const recs = recommendFearlessPicks({
      side: "blue",
      currentGame: 4,
      teamPicks: ["aatrox", "vi"],
      enemyPicks: ["jayce", "lillia"],
      unavailableSet: locked,
      roleFilter: "ALL",
    });
    assert(recs.length === 6, `Expected 6 recommendations, got ${recs.length}`);
    for (const r of recs) {
      assert(!locked.has(r.champ.id), `Recommended locked champion ${r.champ.id}`);
    }
  });

  test("parseGridJsonlText parses synthetic Bo5 stream deterministically", () => {
    const raw = buildSyntheticGridSeries();
    const rep = parseGridJsonlText(raw, "unit-test");
    assert(rep.gameCount === 4, `Expected 4 valid games, got ${rep.gameCount}`);
    assert(rep.rolledBackGames === 0, `Expected 0 rollbacks, got ${rep.rolledBackGames}`);
    assert(rep.sessionValid === true, "Expected sessionValid === true");
    assert(rep.teams.length === 2, `Expected 2 teams, got ${rep.teams.length}`);
  });

  test("parseGridJsonlText drops rolled-back games on series-!started-game", () => {
    const rollbackStream = [
      JSON.stringify({
        seriesId: "rb-test",
        events: [
          { type: "series-started-game", target: { id: "g-bad", state: { teams: [{ id: "t1", name: "C9", side: "blue" }, { id: "t2", name: "Opp", side: "red" }] } } },
          { type: "team-picked-character", actor: { id: "t1", type: "team" }, target: { state: { name: "Azir" } }, seriesState: { games: [{ id: "g-bad" }] } },
          { type: "series-!started-game", target: { id: "g-bad" } },
          { type: "series-started-game", target: { id: "g-good", state: { teams: [{ id: "t1", name: "C9", side: "blue" }, { id: "t2", name: "Opp", side: "red" }] } } },
          { type: "team-won-game", actor: { id: "t1", type: "team" }, target: { id: "g-good" }, seriesState: { games: [{ id: "g-good" }] } },
        ],
      }),
    ].join("\n");
    const rep = parseGridJsonlText(rollbackStream, "rollback-test");
    assert(rep.rolledBackGames === 1, `Expected 1 rollback, got ${rep.rolledBackGames}`);
    assert(rep.gameCount === 1, `Expected 1 valid game remaining, got ${rep.gameCount}`);
    assert(rep.games[0].id === "g-good", `Expected remaining game g-good, got ${rep.games[0].id}`);
  });

  test("mergeGridReports aggregates 3-series synthetic pack (11 games, 100% resolved champions)", () => {
    const pack = buildSyntheticMultiSeriesPack();
    const merged = mergeGridReports(pack.map((s) => parseGridJsonlText(s.text, s.label)));
    assert(merged.seriesCount === 3, `Expected 3 series, got ${merged.seriesCount}`);
    assert(merged.gameCount === 11, `Expected 11 total games, got ${merged.gameCount}`);
    for (const g of merged.games) {
      for (const p of g.picks) {
        assert(findChampionByName(p.champion), `Unresolved champion in synthetic pack: ${p.champion}`);
      }
    }
  });

  test("analyzeOpponentTendencies quantifies repeating Phase-1 bans and G1-2 vs G3-5 Fearless shift", () => {
    const pack = buildSyntheticMultiSeriesPack();
    const merged = mergeGridReports(pack.map((s) => parseGridJsonlText(s.text, s.label)));
    const analysis = analyzeOpponentTendencies(merged, "opp-sim", evaluateComp, findChampionByName);
    assert(analysis.gamesAnalyzed === 11, `Expected 11 games analyzed, got ${analysis.gamesAnalyzed}`);
    assert(analysis.topPhase1Bans[0].name === "Skarner" && analysis.topPhase1Bans[0].ratePct === 100, "Expected 100% Skarner Phase-1 ban rate");
    assert(analysis.earlySummary.games === 6 && analysis.deepSummary.games === 5, "Expected 6 early (G1-2) and 5 deep (G3-5) games");
    const engageShift = analysis.shiftAxes.find((a) => a.key === "engage");
    assert(engageShift.delta < -1.5, `Expected steep negative Engage shift in G3-G5, got ${engageShift.delta}`);
    assert(analysis.counterPlan.length >= 3, "Expected at least 3 coaching counter-plan bullets");
  });

  return results;
}
