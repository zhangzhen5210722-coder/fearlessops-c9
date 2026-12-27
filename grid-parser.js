// Client-side official Cloud9 GRID (.jsonl.zst / .jsonl) event stream parser.
// Runs 100% locally inside the visitor's browser using fzstd (zero server upload, zero redistribution).
// Follows Cloud9 AGENTS.md rules: handles `series-!started-game` rollbacks, `includesFullState`,
// `team-banned-character`, `team-picked-character`, and LoL macro objective events.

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

  const lines = [];
  let seq = 1;
  let clockMs = Date.UTC(2026, 11, 20, 18, 0, 0);
  const pushEnv = (events) => {
    lines.push(
      JSON.stringify({
        id: `env-${seq}`,
        seriesId: "synthetic-bo5-demo",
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
