// Client-side official Cloud9 GRID (.jsonl.zst / .jsonl) event stream parser.
// Runs 100% locally inside the visitor's browser using fzstd (zero server upload, zero redistribution).
// Follows Cloud9 AGENTS.md rules: handles `series-!started-game` rollbacks, `includesFullState`,
// `team-banned-character`, `team-picked-character`, and LoL macro objective events.

function buildSyntheticSeriesFromPlan(seriesId, t1, t2, gamesPlan, startEpochMs) {
  const lines = [];
  let seq = 1;
  let clockMs = startEpochMs;
  const pushEnv = (events) => {
    lines.push(
      JSON.stringify({
        id: `${seriesId}-env-${seq}`,
        seriesId,
        sequenceNumber: seq,
        occurredAt: new Date(clockMs).toISOString(),
        events,
      })
    );
    seq += 1;
    clockMs += 15_000;
  };

  for (const g of gamesPlan) {
    pushEnv([
      {
        id: `start-${g.gameId}`,
        type: "series-started-game",
        target: { id: g.gameId, type: "game", state: { id: g.gameId, teams: [{ id: g.blue.id, name: g.blue.name, side: "blue" }, { id: g.red.id, name: g.red.name, side: "red" }] } },
      },
    ]);

    for (const [team, champ] of g.bans) {
      pushEnv([
        {
          id: `ban-${seq}`,
          type: "team-banned-character",
          actor: { id: team.id, type: "team", state: { id: team.id, name: team.name } },
          target: { id: champ.toLowerCase(), type: "character", state: { name: champ } },
          seriesState: { games: [{ id: g.gameId }] },
        },
      ]);
    }
    for (const [team, champ] of g.picks) {
      pushEnv([
        {
          id: `pick-${seq}`,
          type: "team-picked-character",
          actor: { id: team.id, type: "team", state: { id: team.id, name: team.name } },
          target: { id: champ.toLowerCase(), type: "character", state: { name: champ } },
          seriesState: { games: [{ id: g.gameId }] },
        },
      ]);
    }

    const emitCount = (type, team, n, minuteStart, minuteStep) => {
      for (let i = 0; i < n; i += 1) {
        clockMs += minuteStep * 1000;
        pushEnv([
          {
            id: `${type}-${seq}`,
            type,
            actor: { id: `${team.id}-p1`, type: "player", state: { teamId: team.id, teamName: team.name, name: `${team.name} Player` } },
            target: { id: type, type: "objective", state: { gameMinute: minuteStart + i * 3 } },
            seriesState: { games: [{ id: g.gameId }] },
          },
        ]);
      }
    };

    const o = g.objectives;
    const fbTeam = o.firstBlood === g.blue.id ? g.blue : g.red;
    emitCount("player-killed-player", fbTeam, 1, 4, 20);
    emitCount("player-killed-player", g.blue, Math.max(0, o.blueKills - (fbTeam.id === g.blue.id ? 1 : 0)), 8, 15);
    emitCount("player-killed-player", g.red, Math.max(0, o.redKills - (fbTeam.id === g.red.id ? 1 : 0)), 9, 15);
    emitCount("player-completed-slayVoidGrub", g.blue, o.blueGrubs, 6, 10);
    emitCount("player-completed-slayVoidGrub", g.red, o.redGrubs, 6, 10);
    emitCount("player-completed-slayRiftHerald", g.blue, o.blueHerald, 14, 10);
    emitCount("player-completed-slayRiftHerald", g.red, o.redHerald, 14, 10);
    emitCount("player-completed-slayDragon", g.blue, o.blueDrakes, 7, 25);
    emitCount("player-completed-slayDragon", g.red, o.redDrakes, 12, 25);
    emitCount("player-completed-slayBaron", g.blue, o.blueBaron, 22, 30);
    emitCount("player-completed-slayBaron", g.red, o.redBaron, 24, 30);
    emitCount("player-destroyed-tower", g.blue, o.blueTowers, 13, 20);
    emitCount("player-destroyed-tower", g.red, o.redTowers, 15, 20);

    pushEnv([
      {
        id: `win-${g.gameId}`,
        type: "team-won-game",
        actor: { id: g.winner.id, type: "team", state: { id: g.winner.id, name: g.winner.name } },
        target: { id: g.gameId, type: "game", state: { id: g.gameId, durationMin: g.durationMin } },
        includesFullState: true,
        seriesState: {
          valid: true,
          teams: [
            { id: t1.id, name: t1.name },
            { id: t2.id, name: t2.name },
          ],
          games: [{ id: g.gameId, finished: true }],
        },
      },
    ]);
  }

  return lines.join("\n");
}

export function buildSyntheticGridSeries() {
  // 100% synthetic Bo5 Fearless Draft GRID-schema demonstration stream (zero proprietary match data).
  const t1 = { id: "c9-sim", name: "Cloud9 Kia (Synthetic Demo)" };
  const t2 = { id: "opp-sim", name: "Rival Roster (Synthetic Demo)" };

  const gamesPlan = [
    {
      gameId: "sim-g1",
      blue: t1,
      red: t2,
      winner: t1,
      durationMin: 31,
      bans: [
        [t1, "Aurora"], [t2, "Skarner"], [t1, "Rumble"], [t2, "Vi"], [t1, "Azir"], [t2, "Poppy"],
        [t2, "Rell"], [t1, "Varus"], [t2, "Nautilus"], [t1, "Kai'Sa"],
      ],
      picks: [
        [t1, "K'Sante"], [t2, "Ambessa"], [t2, "Sejuani"], [t1, "Xin Zhao"], [t1, "Orianna"],
        [t2, "Yone"], [t2, "Xayah"], [t1, "Ezreal"], [t1, "Rakan"], [t2, "Alistar"],
      ],
      objectives: { blueGrubs: 5, redGrubs: 1, blueDrakes: 4, redDrakes: 1, blueHerald: 1, redHerald: 0, blueBaron: 1, redBaron: 0, blueTowers: 9, redTowers: 3, blueKills: 16, redKills: 8, firstBlood: t1.id },
    },
    {
      gameId: "sim-g2",
      blue: t2,
      red: t1,
      winner: t2,
      durationMin: 36,
      bans: [
        [t2, "Skarner"], [t1, "Aurora"], [t2, "Rumble"], [t1, "Kalista"], [t2, "Poppy"], [t1, "Azir"],
        [t1, "Taliyah"], [t2, "Vi"], [t1, "Leona"], [t2, "Renata Glasc"],
      ],
      picks: [
        [t2, "Gnar"], [t1, "Renekton"], [t1, "Maokai"], [t2, "Viego"], [t2, "Ahri"],
        [t1, "Syndra"], [t1, "Varus"], [t2, "Kai'Sa"], [t2, "Rell"], [t1, "Nautilus"],
      ],
      objectives: { blueGrubs: 4, redGrubs: 2, blueDrakes: 3, redDrakes: 2, blueHerald: 1, redHerald: 0, blueBaron: 2, redBaron: 0, blueTowers: 10, redTowers: 5, blueKills: 19, redKills: 13, firstBlood: t2.id },
    },
    {
      gameId: "sim-g3",
      blue: t1,
      red: t2,
      winner: t1,
      durationMin: 29,
      bans: [
        [t1, "Aurora"], [t2, "Skarner"], [t1, "Vi"], [t2, "Rumble"], [t1, "Ziggs"], [t2, "Poppy"],
        [t2, "Wukong"], [t1, "Ashe"], [t2, "Sylas"], [t1, "Braum"],
      ],
      picks: [
        [t1, "Jax"], [t2, "Ornn"], [t2, "Zyra"], [t1, "Wukong"], [t1, "Azir"],
        [t2, "Corki"], [t2, "Jhin"], [t1, "Kalista"], [t1, "Renata Glasc"], [t2, "Leona"],
      ],
      objectives: { blueGrubs: 6, redGrubs: 0, blueDrakes: 3, redDrakes: 1, blueHerald: 1, redHerald: 0, blueBaron: 1, redBaron: 0, blueTowers: 10, redTowers: 2, blueKills: 18, redKills: 7, firstBlood: t1.id },
    },
    {
      gameId: "sim-g4",
      blue: t2,
      red: t1,
      winner: t1,
      durationMin: 34,
      bans: [
        [t2, "Skarner"], [t1, "Aurora"], [t2, "Rumble"], [t1, "Poppy"], [t2, "Taliyah"], [t1, "Ziggs"],
        [t1, "Nocturne"], [t2, "Ashe"], [t1, "Bard"], [t2, "Jinx"],
      ],
      picks: [
        [t2, "Jayce"], [t1, "Aatrox"], [t1, "Vi"], [t2, "Lillia"], [t2, "Hwei"],
        [t1, "Sylas"], [t1, "Ashe"], [t2, "Lucian"], [t2, "Nami"], [t1, "Braum"],
      ],
      objectives: { blueGrubs: 3, redGrubs: 3, blueDrakes: 2, redDrakes: 4, blueHerald: 0, redHerald: 1, blueBaron: 0, redBaron: 1, blueTowers: 4, redTowers: 9, blueKills: 11, redKills: 17, firstBlood: t1.id },
    },
  ];

  return buildSyntheticSeriesFromPlan("synthetic-bo5-demo", t1, t2, gamesPlan, Date.UTC(2026, 11, 20, 18, 0, 0));
}

export function buildSyntheticMultiSeriesPack() {
  // 3 distinct 100% synthetic Fearless Bo5 series (11 total games) showcasing repeating opponent
  // pick/ban tendencies and deep-series (Games 3-5) strategic pivots.
  const c9 = { id: "c9-sim", name: "Cloud9 Kia (Synthetic Demo)" };
  const rival = { id: "opp-sim", name: "Rival Roster (Synthetic Demo)" };
  const third = { id: "lcs-alt", name: "Apex Contender (Synthetic Demo)" };

  const series1Text = buildSyntheticGridSeries();

  const series2Games = [
    {
      gameId: "s2-g1",
      blue: rival,
      red: third,
      winner: rival,
      durationMin: 30,
      bans: [
        [rival, "Skarner"], [third, "Ambessa"], [rival, "Aurora"], [third, "Rumble"], [rival, "Azir"], [third, "Poppy"],
        [third, "Rell"], [rival, "Kalista"], [third, "Alistar"], [rival, "Orianna"],
      ],
      picks: [
        [rival, "K'Sante"], [third, "Renekton"], [third, "Xin Zhao"], [rival, "Sejuani"], [rival, "Yone"],
        [third, "Syndra"], [third, "Varus"], [rival, "Kai'Sa"], [rival, "Nautilus"], [third, "Rakan"],
      ],
      objectives: { blueGrubs: 5, redGrubs: 1, blueDrakes: 4, redDrakes: 1, blueHerald: 1, redHerald: 0, blueBaron: 1, redBaron: 0, blueTowers: 10, redTowers: 2, blueKills: 17, redKills: 6, firstBlood: rival.id },
    },
    {
      gameId: "s2-g2",
      blue: third,
      red: rival,
      winner: rival,
      durationMin: 32,
      bans: [
        [third, "Aurora"], [rival, "Skarner"], [third, "Vi"], [rival, "Rumble"], [third, "Poppy"], [rival, "Azir"],
        [rival, "Taliyah"], [third, "Viego"], [rival, "Braum"], [third, "Leona"],
      ],
      picks: [
        [third, "Gnar"], [rival, "Ambessa"], [rival, "Maokai"], [third, "Wukong"], [third, "Ahri"],
        [rival, "Sylas"], [rival, "Xayah"], [third, "Ezreal"], [third, "Renata Glasc"], [rival, "Rell"],
      ],
      objectives: { blueGrubs: 2, redGrubs: 4, blueDrakes: 2, redDrakes: 3, blueHerald: 0, redHerald: 1, blueBaron: 0, redBaron: 1, blueTowers: 4, redTowers: 9, blueKills: 10, redKills: 16, firstBlood: rival.id },
    },
    {
      gameId: "s2-g3",
      blue: third,
      red: rival,
      winner: third,
      durationMin: 38,
      bans: [
        [third, "Aurora"], [rival, "Skarner"], [third, "Rumble"], [rival, "Vi"], [third, "Ziggs"], [rival, "Poppy"],
        [rival, "Nocturne"], [third, "Ashe"], [rival, "Leona"], [third, "Bard"],
      ],
      picks: [
        [third, "Jax"], [rival, "Jayce"], [rival, "Lillia"], [third, "Viego"], [third, "Orianna"],
        [rival, "Hwei"], [rival, "Jhin"], [third, "Kalista"], [third, "Alistar"], [rival, "Nami"],
      ],
      objectives: { blueGrubs: 4, redGrubs: 2, blueDrakes: 4, redDrakes: 2, blueHerald: 1, redHerald: 0, blueBaron: 2, redBaron: 0, blueTowers: 10, redTowers: 5, blueKills: 19, redKills: 12, firstBlood: third.id },
    },
    {
      gameId: "s2-g4",
      blue: rival,
      red: third,
      winner: third,
      durationMin: 35,
      bans: [
        [rival, "Skarner"], [third, "Aurora"], [rival, "Rumble"], [third, "Poppy"], [rival, "Azir"], [third, "Vi"],
        [third, "Corki"], [rival, "Ashe"], [third, "Lucian"], [rival, "Braum"],
      ],
      picks: [
        [rival, "Ornn"], [third, "Aatrox"], [third, "Nocturne"], [rival, "Zyra"], [rival, "Taliyah"],
        [third, "Galio"], [third, "Jinx"], [rival, "Ezreal"], [rival, "Bard"], [third, "Leona"],
      ],
      objectives: { blueGrubs: 2, redGrubs: 4, blueDrakes: 1, redDrakes: 4, blueHerald: 0, redHerald: 1, blueBaron: 0, redBaron: 1, blueTowers: 3, redTowers: 9, blueKills: 9, redKills: 15, firstBlood: third.id },
    },
  ];

  const series3Games = [
    {
      gameId: "s3-g1",
      blue: rival,
      red: c9,
      winner: rival,
      durationMin: 28,
      bans: [
        [rival, "Skarner"], [c9, "Aurora"], [rival, "Rumble"], [c9, "Vi"], [rival, "Poppy"], [c9, "Azir"],
        [c9, "Kai'Sa"], [rival, "Kalista"], [c9, "Rell"], [rival, "Rakan"],
      ],
      picks: [
        [rival, "Ambessa"], [c9, "K'Sante"], [c9, "Xin Zhao"], [rival, "Sejuani"], [rival, "Ahri"],
        [c9, "Orianna"], [c9, "Varus"], [rival, "Xayah"], [rival, "Alistar"], [c9, "Nautilus"],
      ],
      objectives: { blueGrubs: 5, redGrubs: 1, blueDrakes: 3, redDrakes: 1, blueHerald: 1, redHerald: 0, blueBaron: 1, redBaron: 0, blueTowers: 9, redTowers: 3, blueKills: 16, redKills: 8, firstBlood: rival.id },
    },
    {
      gameId: "s3-g2",
      blue: c9,
      red: rival,
      winner: c9,
      durationMin: 33,
      bans: [
        [c9, "Aurora"], [rival, "Skarner"], [c9, "Rumble"], [rival, "Poppy"], [c9, "Viego"], [rival, "Azir"],
        [rival, "Taliyah"], [c9, "Kai'Sa"], [rival, "Leona"], [c9, "Braum"],
      ],
      picks: [
        [c9, "Renekton"], [rival, "Gnar"], [rival, "Maokai"], [c9, "Wukong"], [c9, "Syndra"],
        [rival, "Yone"], [rival, "Ezreal"], [c9, "Kalista"], [c9, "Renata Glasc"], [rival, "Rell"],
      ],
      objectives: { blueGrubs: 4, redGrubs: 2, blueDrakes: 4, redDrakes: 1, blueHerald: 1, redHerald: 0, blueBaron: 1, redBaron: 0, blueTowers: 10, redTowers: 4, blueKills: 17, redKills: 11, firstBlood: c9.id },
    },
    {
      gameId: "s3-g3",
      blue: rival,
      red: c9,
      winner: c9,
      durationMin: 37,
      bans: [
        [rival, "Skarner"], [c9, "Aurora"], [rival, "Rumble"], [c9, "Vi"], [rival, "Azir"], [c9, "Poppy"],
        [c9, "Corki"], [rival, "Ashe"], [c9, "Ziggs"], [rival, "Braum"],
      ],
      picks: [
        [rival, "Jayce"], [c9, "Jax"], [c9, "Nocturne"], [rival, "Lillia"], [rival, "Hwei"],
        [c9, "Sylas"], [c9, "Jinx"], [rival, "Jhin"], [rival, "Nami"], [c9, "Rakan"],
      ],
      objectives: { blueGrubs: 1, redGrubs: 5, blueDrakes: 2, redDrakes: 4, blueHerald: 0, redHerald: 1, blueBaron: 0, redBaron: 2, blueTowers: 4, redTowers: 10, blueKills: 9, redKills: 20, firstBlood: c9.id },
    },
  ];

  return [
    { label: "Synthetic Bo5 #1 (Cloud9 vs Rival Roster)", text: series1Text },
    { label: "Synthetic Bo5 #2 (Rival Roster vs Apex Contender)", text: buildSyntheticSeriesFromPlan("synthetic-bo5-s2", rival, third, series2Games, Date.UTC(2026, 11, 22, 18, 0, 0)) },
    { label: "Synthetic Bo5 #3 (Rival Roster vs Cloud9 Rematch)", text: buildSyntheticSeriesFromPlan("synthetic-bo5-s3", rival, c9, series3Games, Date.UTC(2026, 11, 24, 18, 0, 0)) },
  ];
}

function getGameFromMap(gamesMap, gameId) {
  const key = String(gameId || "game-1");
  if (!gamesMap.has(key)) {
    gamesMap.set(key, {
      id: key,
      index: gamesMap.size + 1,
      rolledBack: false,
      blueTeamId: null,
      redTeamId: null,
      winnerTeamId: null,
      bans: [],
      picks: [],
      firstBloodTeamId: null,
      statsByTeam: {},
    });
  }
  return gamesMap.get(key);
}

function ensureTeamStats(game, teamId) {
  if (!teamId) return null;
  if (!game.statsByTeam[teamId]) {
    game.statsByTeam[teamId] = { kills: 0, voidgrubs: 0, herald: 0, dragons: 0, barons: 0, towers: 0 };
  }
  return game.statsByTeam[teamId];
}

export function parseGridJsonlText(jsonlText, sourceLabel = "Uploaded GRID Stream") {
  const lines = jsonlText.split(/\r?\n/);
  const teams = new Map();
  const gamesMap = new Map();
  let seriesId = "unknown";
  let currentGameId = "game-1";
  let envelopeCount = 0;
  let eventCount = 0;
  let rolledBackGames = 0;
  let sessionValid = true;

  const registerTeam = (id, name) => {
    if (!id) return;
    const key = String(id);
    if (!teams.has(key)) {
      teams.set(key, { id: key, name: name || `Team ${key}` });
    } else if (name && teams.get(key).name.startsWith("Team ")) {
      teams.get(key).name = name;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    let env;
    try {
      env = JSON.parse(line);
    } catch {
      continue;
    }
    envelopeCount += 1;
    if (env.seriesId) seriesId = String(env.seriesId);
    const events = Array.isArray(env.events) ? env.events : [];

    for (const ev of events) {
      eventCount += 1;
      const type = String(ev.type || "");

      // Register teams from full/partial seriesState when available
      if (ev.seriesState?.valid === false) sessionValid = false;
      if (Array.isArray(ev.seriesState?.teams)) {
        for (const t of ev.seriesState.teams) registerTeam(t.id, t.name);
      }
      const stateGames = Array.isArray(ev.seriesState?.games) ? ev.seriesState.games : [];
      if (stateGames.length && stateGames[stateGames.length - 1]?.id) {
        currentGameId = String(stateGames[stateGames.length - 1].id);
      }

      if (type === "series-started-game") {
        const gid = String(ev.target?.id || ev.target?.state?.id || `game-${gamesMap.size + 1}`);
        currentGameId = gid;
        const g = getGameFromMap(gamesMap, gid);
        const gTeams = ev.target?.state?.teams || stateGames[0]?.teams || [];
        for (const t of gTeams) {
          registerTeam(t.id, t.name);
          if (t.side === "blue") g.blueTeamId = String(t.id);
          if (t.side === "red") g.redTeamId = String(t.id);
        }
        continue;
      }

      if (type === "series-!started-game") {
        const gid = String(ev.target?.id || currentGameId);
        if (gamesMap.has(gid)) {
          gamesMap.get(gid).rolledBack = true;
          rolledBackGames += 1;
        }
        continue;
      }

      const g = getGameFromMap(gamesMap, currentGameId);
      const actorTeamId =
        ev.actor?.type === "team"
          ? String(ev.actor?.id || ev.actor?.state?.id || "")
          : String(ev.actor?.state?.teamId || ev.actor?.stateDelta?.teamId || "");
      const actorTeamName =
        ev.actor?.type === "team" ? ev.actor?.state?.name : ev.actor?.state?.teamName;
      if (actorTeamId) registerTeam(actorTeamId, actorTeamName);

      if (type === "team-banned-character") {
        const champName = ev.target?.state?.name || ev.target?.id || "Unknown";
        g.bans.push({ teamId: actorTeamId, champion: champName });
      } else if (type === "team-picked-character") {
        const champName = ev.target?.state?.name || ev.target?.id || "Unknown";
        g.picks.push({ teamId: actorTeamId, champion: champName });
      } else if (type === "player-killed-player") {
        const st = ensureTeamStats(g, actorTeamId);
        if (st) st.kills += 1;
        if (!g.firstBloodTeamId && actorTeamId) g.firstBloodTeamId = actorTeamId;
      } else if (type.includes("slayVoidGrub")) {
        const st = ensureTeamStats(g, actorTeamId);
        if (st) st.voidgrubs += 1;
      } else if (type.includes("slayRiftHerald")) {
        const st = ensureTeamStats(g, actorTeamId);
        if (st) st.herald += 1;
      } else if (type.includes("slayDragon") || type.includes("slayDrake")) {
        const st = ensureTeamStats(g, actorTeamId);
        if (st) st.dragons += 1;
      } else if (type.includes("slayBaron")) {
        const st = ensureTeamStats(g, actorTeamId);
        if (st) st.barons += 1;
      } else if (type === "player-destroyed-tower") {
        const st = ensureTeamStats(g, actorTeamId);
        if (st) st.towers += 1;
      } else if (type === "team-won-game") {
        g.winnerTeamId = actorTeamId || g.winnerTeamId;
      }
    }
  }

  const validGames = [...gamesMap.values()].filter((g) => !g.rolledBack);
  const teamList = [...teams.values()];
  const teamAgg = {};
  for (const t of teamList) {
    teamAgg[t.id] = {
      id: t.id,
      name: t.name,
      wins: 0,
      blueGames: 0,
      blueWins: 0,
      redGames: 0,
      redWins: 0,
      firstBloods: 0,
      kills: 0,
      voidgrubs: 0,
      herald: 0,
      dragons: 0,
      barons: 0,
      towers: 0,
    };
  }

  const champPresence = new Map();
  const touchChamp = (name) => {
    if (!champPresence.has(name)) {
      champPresence.set(name, { name, picks: 0, bans: 0, wins: 0, gamesUsed: [] });
    }
    return champPresence.get(name);
  };

  validGames.forEach((g, idx) => {
    const gNum = idx + 1;
    if (g.blueTeamId && teamAgg[g.blueTeamId]) {
      teamAgg[g.blueTeamId].blueGames += 1;
      if (g.winnerTeamId === g.blueTeamId) teamAgg[g.blueTeamId].blueWins += 1;
    }
    if (g.redTeamId && teamAgg[g.redTeamId]) {
      teamAgg[g.redTeamId].redGames += 1;
      if (g.winnerTeamId === g.redTeamId) teamAgg[g.redTeamId].redWins += 1;
    }
    if (g.winnerTeamId && teamAgg[g.winnerTeamId]) teamAgg[g.winnerTeamId].wins += 1;
    if (g.firstBloodTeamId && teamAgg[g.firstBloodTeamId]) teamAgg[g.firstBloodTeamId].firstBloods += 1;

    for (const [tid, st] of Object.entries(g.statsByTeam)) {
      if (!teamAgg[tid]) continue;
      teamAgg[tid].kills += st.kills;
      teamAgg[tid].voidgrubs += st.voidgrubs;
      teamAgg[tid].herald += st.herald;
      teamAgg[tid].dragons += st.dragons;
      teamAgg[tid].barons += st.barons;
      teamAgg[tid].towers += st.towers;
    }

    for (const b of g.bans) {
      touchChamp(b.champion).bans += 1;
    }
    for (const p of g.picks) {
      const rec = touchChamp(p.champion);
      rec.picks += 1;
      rec.gamesUsed.push(`G${gNum}`);
      if (p.teamId && p.teamId === g.winnerTeamId) rec.wins += 1;
    }
  });

  const priorityList = [...champPresence.values()]
    .map((c) => ({
      ...c,
      presencePct: validGames.length ? Math.round(((c.picks + c.bans) / validGames.length) * 100) : 0,
      winratePct: c.picks ? Math.round((c.wins / c.picks) * 100) : null,
    }))
    .sort((a, b) => b.picks + b.bans - (a.picks + a.bans));

  return {
    sourceLabel,
    seriesId,
    sessionValid,
    envelopeCount,
    eventCount,
    rolledBackGames,
    gameCount: validGames.length,
    teams: Object.values(teamAgg),
    games: validGames,
    championPriority: priorityList,
  };
}

export async function parseUploadedGridFile(file) {
  const name = file.name || "series.jsonl";
  const buf = new Uint8Array(await file.arrayBuffer());
  let text = "";
  if (name.toLowerCase().endsWith(".zst")) {
    if (!window.fzstd || typeof window.fzstd.decompress !== "function") {
      throw new Error("fzstd decompressor failed to load from CDN. You can also drop an uncompressed .jsonl file.");
    }
    const decompressed = window.fzstd.decompress(buf);
    text = new TextDecoder("utf-8").decode(decompressed);
  } else {
    text = new TextDecoder("utf-8").decode(buf);
  }
  return parseGridJsonlText(text, name);
}

export async function parseUploadedGridFiles(fileList) {
  const files = Array.from(fileList || []);
  const reports = [];
  for (const f of files) {
    reports.push(await parseUploadedGridFile(f));
  }
  return mergeGridReports(reports);
}

export function mergeGridReports(reports) {
  const list = Array.isArray(reports) ? reports.filter(Boolean) : [];
  if (!list.length) return null;

  const teamAgg = new Map();
  const champPresence = new Map();
  const allGames = [];
  let envelopeCount = 0;
  let eventCount = 0;
  let rolledBackGames = 0;
  let sessionValid = true;

  const ensureTeam = (t) => {
    if (!teamAgg.has(t.id)) {
      teamAgg.set(t.id, {
        id: t.id,
        name: t.name,
        wins: 0,
        gamesPlayed: 0,
        blueGames: 0,
        blueWins: 0,
        redGames: 0,
        redWins: 0,
        firstBloods: 0,
        kills: 0,
        voidgrubs: 0,
        herald: 0,
        dragons: 0,
        barons: 0,
        towers: 0,
      });
    }
    return teamAgg.get(t.id);
  };

  const touchChamp = (name) => {
    if (!champPresence.has(name)) {
      champPresence.set(name, { name, picks: 0, bans: 0, wins: 0, gamesUsed: [] });
    }
    return champPresence.get(name);
  };

  list.forEach((rep, sIdx) => {
    envelopeCount += rep.envelopeCount;
    eventCount += rep.eventCount;
    rolledBackGames += rep.rolledBackGames;
    if (!rep.sessionValid) sessionValid = false;

    for (const t of rep.teams) {
      const dst = ensureTeam(t);
      dst.wins += t.wins;
      dst.blueGames += t.blueGames;
      dst.blueWins += t.blueWins;
      dst.redGames += t.redGames;
      dst.redWins += t.redWins;
      dst.gamesPlayed = dst.blueGames + dst.redGames;
      dst.firstBloods += t.firstBloods;
      dst.kills += t.kills;
      dst.voidgrubs += t.voidgrubs;
      dst.herald += t.herald;
      dst.dragons += t.dragons;
      dst.barons += t.barons;
      dst.towers += t.towers;
    }

    rep.games.forEach((g, gIdx) => {
      const seriesGameNumber = gIdx + 1;
      allGames.push({
        ...g,
        seriesIndex: sIdx + 1,
        seriesId: rep.seriesId,
        seriesGameNumber,
      });
      for (const b of g.bans) touchChamp(b.champion).bans += 1;
      for (const p of g.picks) {
        const rec = touchChamp(p.champion);
        rec.picks += 1;
        rec.gamesUsed.push(list.length > 1 ? `S${sIdx + 1}G${seriesGameNumber}` : `G${seriesGameNumber}`);
        if (p.teamId && p.teamId === g.winnerTeamId) rec.wins += 1;
      }
    });
  });

  const priorityList = [...champPresence.values()]
    .map((c) => ({
      ...c,
      presencePct: allGames.length ? Math.round(((c.picks + c.bans) / allGames.length) * 100) : 0,
      winratePct: c.picks ? Math.round((c.wins / c.picks) * 100) : null,
    }))
    .sort((a, b) => b.picks + b.bans - (a.picks + a.bans));

  const teamsSorted = [...teamAgg.values()].sort((a, b) => b.gamesPlayed - a.gamesPlayed || b.wins - a.wins);
  const latestSeries = list[list.length - 1];

  return {
    sourceLabel: list.length === 1 ? latestSeries.sourceLabel : `${list.length} GRID Series Aggregated (${allGames.length} Games)`,
    seriesId: list.length === 1 ? latestSeries.seriesId : `${list.length}-series-pack`,
    seriesCount: list.length,
    seriesReports: list,
    latestSeries,
    sessionValid,
    envelopeCount,
    eventCount,
    rolledBackGames,
    gameCount: allGames.length,
    teams: teamsSorted,
    games: allGames,
    championPriority: priorityList,
  };
}

export function analyzeOpponentTendencies(mergedReport, targetTeamId, evaluateCompFn, findChampionFn) {
  if (!mergedReport || !mergedReport.games.length) return null;
  const team = mergedReport.teams.find((t) => t.id === targetTeamId) || mergedReport.teams[0];
  if (!team) return null;
  const tid = team.id;

  const teamGames = mergedReport.games.filter((g) => g.blueTeamId === tid || g.redTeamId === tid);
  if (!teamGames.length) return null;

  const phase1Bans = new Map();
  const totalBans = new Map();
  const comfortPicks = new Map();
  const firstRotPicks = new Map();
  const bluePicks = new Map();
  const redPicks = new Map();
  const blueBans = new Map();
  const redBans = new Map();

  const inc = (map, name, won = false) => {
    if (!map.has(name)) map.set(name, { name, count: 0, wins: 0 });
    const rec = map.get(name);
    rec.count += 1;
    if (won) rec.wins += 1;
  };

  const makeBucket = () => ({
    games: 0,
    wins: 0,
    firstBloods: 0,
    voidgrubs: 0,
    dragons: 0,
    kills: 0,
    adTotal: 0,
    apTotal: 0,
    axesSum: { early: 0, engage: 0, objective: 0, scaling: 0, sidelane: 0, flex: 0 },
    evalCount: 0,
    topChamps: new Map(),
  });

  const earlyBucket = makeBucket(); // Games 1-2
  const deepBucket = makeBucket(); // Games 3-5

  let blueGames = 0;
  let blueWins = 0;
  let redGames = 0;
  let redWins = 0;

  for (const g of teamGames) {
    const isBlue = g.blueTeamId === tid;
    const won = g.winnerTeamId === tid;
    const gNum = g.seriesGameNumber || g.index || 1;
    const bucket = gNum <= 2 ? earlyBucket : deepBucket;

    if (isBlue) {
      blueGames += 1;
      if (won) blueWins += 1;
    } else {
      redGames += 1;
      if (won) redWins += 1;
    }

    const myBans = g.bans.filter((b) => b.teamId === tid);
    myBans.forEach((b, idx) => {
      inc(totalBans, b.champion, won);
      if (idx < 3) inc(phase1Bans, b.champion, won);
      inc(isBlue ? blueBans : redBans, b.champion, won);
    });

    const myPicks = g.picks.filter((p) => p.teamId === tid);
    const champIds = [];
    myPicks.forEach((p, idx) => {
      inc(comfortPicks, p.champion, won);
      if (idx < 2) inc(firstRotPicks, p.champion, won);
      inc(isBlue ? bluePicks : redPicks, p.champion, won);
      inc(bucket.topChamps, p.champion, won);
      const found = findChampionFn ? findChampionFn(p.champion) : null;
      if (found) champIds.push(found.id);
    });

    bucket.games += 1;
    if (won) bucket.wins += 1;
    if (g.firstBloodTeamId === tid) bucket.firstBloods += 1;
    const st = g.statsByTeam?.[tid];
    if (st) {
      bucket.voidgrubs += st.voidgrubs || 0;
      bucket.dragons += st.dragons || 0;
      bucket.kills += st.kills || 0;
    }

    if (evaluateCompFn && champIds.length) {
      const ev = evaluateCompFn(champIds);
      bucket.evalCount += 1;
      bucket.adTotal += ev.adCount;
      bucket.apTotal += ev.apCount;
      for (const k of Object.keys(bucket.axesSum)) {
        bucket.axesSum[k] += ev.axes[k] || 0;
      }
    }
  }

  const rankMap = (map, denom) =>
    [...map.values()]
      .map((x) => ({
        ...x,
        ratePct: denom ? Math.round((x.count / denom) * 100) : 0,
        winratePct: x.count ? Math.round((x.wins / x.count) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || b.wins - a.wins);

  const summarizeBucket = (b) => {
    const axes = {};
    for (const k of Object.keys(b.axesSum)) {
      axes[k] = b.evalCount ? Number((b.axesSum[k] / b.evalCount).toFixed(2)) : 0;
    }
    return {
      games: b.games,
      wins: b.wins,
      winratePct: b.games ? Math.round((b.wins / b.games) * 100) : 0,
      firstBloodPct: b.games ? Math.round((b.firstBloods / b.games) * 100) : 0,
      avgGrubs: b.games ? Number((b.voidgrubs / b.games).toFixed(2)) : 0,
      avgDragons: b.games ? Number((b.dragons / b.games).toFixed(2)) : 0,
      avgKills: b.games ? Number((b.kills / b.games).toFixed(1)) : 0,
      avgAd: b.evalCount ? Number((b.adTotal / b.evalCount).toFixed(1)) : 0,
      avgAp: b.evalCount ? Number((b.apTotal / b.evalCount).toFixed(1)) : 0,
      axes,
      topPicks: rankMap(b.topChamps, b.games).slice(0, 5),
    };
  };

  const earlySummary = summarizeBucket(earlyBucket);
  const deepSummary = summarizeBucket(deepBucket);

  const axisDefs = [
    { key: "early", label: "Early Tempo" },
    { key: "engage", label: "Teamfight Engage" },
    { key: "objective", label: "Objective Control" },
    { key: "scaling", label: "Late Scaling" },
    { key: "sidelane", label: "Side-Lane Push" },
    { key: "flex", label: "Draft Flex" },
  ];

  const shiftAxes = axisDefs.map((ax) => ({
    key: ax.key,
    label: ax.label,
    early: earlySummary.axes[ax.key],
    deep: deepSummary.axes[ax.key],
    delta: Number((deepSummary.axes[ax.key] - earlySummary.axes[ax.key]).toFixed(2)),
  }));

  const topPhase1Bans = rankMap(phase1Bans, teamGames.length).slice(0, 6);
  const topComfortPicks = rankMap(comfortPicks, teamGames.length).slice(0, 6);
  const topFirstRotPicks = rankMap(firstRotPicks, teamGames.length).slice(0, 5);

  // Auto-generate concrete Cloud9 coaching counter-plan bullets
  const counterPlan = [];
  if (topPhase1Bans.length) {
    const topB = topPhase1Bans[0];
    counterPlan.push(
      `Repeating Phase-1 Ban Habit: ${team.name} bans ${topB.name} in ${topB.ratePct}% of games (${topB.count}/${teamGames.length}) — leave it open only if forcing them to spend B1/R1 ban equity.`
    );
  }
  if (topFirstRotPicks.length) {
    const topP = topFirstRotPicks[0];
    counterPlan.push(
      `Early-Rotation Comfort Priority: ${topP.name} appears in ${topP.count} early rotations (${topP.winratePct}% WR) — prep counter-matchups or pinch in Game 1 to burn it out of the Fearless pool.`
    );
  }
  if (earlySummary.games > 0 && deepSummary.games > 0) {
    const sortedDrops = [...shiftAxes].sort((a, b) => a.delta - b.delta);
    const biggestDrop = sortedDrops[0];
    const biggestGain = sortedDrops[sortedDrops.length - 1];
    if (biggestDrop && biggestDrop.delta <= -0.3) {
      counterPlan.push(
        `Deep Fearless Drop-off (G3–G5): ${biggestDrop.label} falls by ${biggestDrop.delta.toFixed(2)} (${biggestDrop.early} → ${biggestDrop.deep}) while winrate shifts ${earlySummary.winratePct}% → ${deepSummary.winratePct}%. Conserve counter-tools in Games 1–2 to punish this drop in Game 4–5.`
      );
    }
    if (biggestGain && biggestGain.delta >= 0.3) {
      counterPlan.push(
        `Deep Fearless Pivot (G3–G5): ${team.name} pivots +${biggestGain.delta.toFixed(2)} into ${biggestGain.label} (${biggestGain.early} → ${biggestGain.deep}) with AP/AD shifting from ${earlySummary.avgAp} AP to ${deepSummary.avgAp} AP.`
      );
    }
  } else {
    counterPlan.push("Load a Bo5 series reaching Games 3–5 (or click 'Load 3-Series Scouting Pack') to unlock full Game 1–2 vs Game 3–5 Fearless shift deltas.");
  }

  return {
    teamId: tid,
    teamName: team.name,
    gamesAnalyzed: teamGames.length,
    blueSide: {
      games: blueGames,
      wins: blueWins,
      winratePct: blueGames ? Math.round((blueWins / blueGames) * 100) : 0,
      topPicks: rankMap(bluePicks, blueGames).slice(0, 4),
      topBans: rankMap(blueBans, blueGames).slice(0, 4),
    },
    redSide: {
      games: redGames,
      wins: redWins,
      winratePct: redGames ? Math.round((redWins / redGames) * 100) : 0,
      topPicks: rankMap(redPicks, redGames).slice(0, 4),
      topBans: rankMap(redBans, redGames).slice(0, 4),
    },
    topPhase1Bans,
    topTotalBans: rankMap(totalBans, teamGames.length).slice(0, 6),
    topComfortPicks,
    topFirstRotPicks,
    earlySummary,
    deepSummary,
    shiftAxes,
    counterPlan,
  };
}
