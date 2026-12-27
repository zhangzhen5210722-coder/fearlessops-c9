// Curated pro-meta League of Legends tactical champion catalog for Fearless Draft analysis.
// Quantitative axes (1-10): early (Early Tempo), engage (Teamfight Engage), scaling (Late Scaling),
// objective (Objective Control), sidelane (Side-Lane Push), flex (Flex Priority).
// Public game-design attributes only — zero proprietary GRID match data stored here.

export const ROLES = ["TOP", "JGL", "MID", "BOT", "SUP"];

export const DRAFT_SEQUENCE = [
  { step: 1, phase: "Ban Phase 1", side: "blue", kind: "ban", label: "Blue Ban 1" },
  { step: 2, phase: "Ban Phase 1", side: "red", kind: "ban", label: "Red Ban 1" },
  { step: 3, phase: "Ban Phase 1", side: "blue", kind: "ban", label: "Blue Ban 2" },
  { step: 4, phase: "Ban Phase 1", side: "red", kind: "ban", label: "Red Ban 2" },
  { step: 5, phase: "Ban Phase 1", side: "blue", kind: "ban", label: "Blue Ban 3" },
  { step: 6, phase: "Ban Phase 1", side: "red", kind: "ban", label: "Red Ban 3" },
  { step: 7, phase: "Pick Phase 1", side: "blue", kind: "pick", label: "B1 (First Pick)" },
  { step: 8, phase: "Pick Phase 1", side: "red", kind: "pick", label: "R1" },
  { step: 9, phase: "Pick Phase 1", side: "red", kind: "pick", label: "R2" },
  { step: 10, phase: "Pick Phase 1", side: "blue", kind: "pick", label: "B2" },
  { step: 11, phase: "Pick Phase 1", side: "blue", kind: "pick", label: "B3" },
  { step: 12, phase: "Pick Phase 1", side: "red", kind: "pick", label: "R3" },
  { step: 13, phase: "Ban Phase 2", side: "red", kind: "ban", label: "Red Ban 4" },
  { step: 14, phase: "Ban Phase 2", side: "blue", kind: "ban", label: "Blue Ban 4" },
  { step: 15, phase: "Ban Phase 2", side: "red", kind: "ban", label: "Red Ban 5" },
  { step: 16, phase: "Ban Phase 2", side: "blue", kind: "ban", label: "Blue Ban 5" },
  { step: 17, phase: "Pick Phase 2", side: "red", kind: "pick", label: "R4" },
  { step: 18, phase: "Pick Phase 2", side: "blue", kind: "pick", label: "B4" },
  { step: 19, phase: "Pick Phase 2", side: "blue", kind: "pick", label: "B5" },
  { step: 20, phase: "Pick Phase 2", side: "red", kind: "pick", label: "R5 (Counter)" },
];

export const CHAMPIONS = [
  // TOP
  { id: "ksante", name: "K'Sante", roles: ["TOP"], dmg: "AD", tier: "S+", early: 6, engage: 8, scaling: 9, objective: 7, sidelane: 8, flex: 5, tag: "Warden / Skirmisher" },
  { id: "rumble", name: "Rumble", roles: ["TOP", "MID"], dmg: "AP", tier: "S+", early: 9, engage: 8, scaling: 7, objective: 10, sidelane: 6, flex: 8, tag: "Rumble Equalizer Control" },
  { id: "gnar", name: "Gnar", roles: ["TOP"], dmg: "AD", tier: "S", early: 7, engage: 9, scaling: 8, objective: 8, sidelane: 9, flex: 4, tag: "Mega Engage / Split" },
  { id: "renekton", name: "Renekton", roles: ["TOP"], dmg: "AD", tier: "S", early: 10, engage: 7, scaling: 5, objective: 8, sidelane: 8, flex: 5, tag: "Lane Bully / Dive" },
  { id: "jax", name: "Jax", roles: ["TOP"], dmg: "MIX", tier: "S", early: 6, engage: 7, scaling: 10, objective: 7, sidelane: 10, flex: 5, tag: "Side-Lane Carry" },
  { id: "ambessa", name: "Ambessa", roles: ["TOP", "JGL"], dmg: "AD", tier: "S+", early: 7, engage: 9, scaling: 9, objective: 7, sidelane: 9, flex: 8, tag: "Backline Diver" },
  { id: "aurora", name: "Aurora", roles: ["TOP", "MID"], dmg: "AP", tier: "S+", early: 8, engage: 8, scaling: 8, objective: 8, sidelane: 8, flex: 10, tag: "Flex Realm Engage" },
  { id: "ornn", name: "Ornn", roles: ["TOP"], dmg: "MIX", tier: "A", early: 5, engage: 10, scaling: 10, objective: 8, sidelane: 5, flex: 4, tag: "Scaling Tank / Upgrades" },
  { id: "jayce", name: "Jayce", roles: ["TOP", "MID"], dmg: "AD", tier: "S", early: 9, engage: 3, scaling: 7, objective: 8, sidelane: 9, flex: 9, tag: "Poke / Tempo" },
  { id: "aatrox", name: "Aatrox", roles: ["TOP"], dmg: "AD", tier: "A", early: 7, engage: 7, scaling: 7, objective: 8, sidelane: 8, flex: 4, tag: "Drain Bruiser" },
  { id: "camille", name: "Camille", roles: ["TOP"], dmg: "AD", tier: "A", early: 6, engage: 9, scaling: 9, objective: 6, sidelane: 10, flex: 4, tag: "Pick Isolation" },
  { id: "sion", name: "Sion", roles: ["TOP"], dmg: "AD", tier: "A", early: 5, engage: 8, scaling: 9, objective: 8, sidelane: 7, flex: 5, tag: "Frontline Absorber" },

  // JUNGLE
  { id: "vi", name: "Vi", roles: ["JGL"], dmg: "AD", tier: "S+", early: 8, engage: 10, scaling: 6, objective: 8, sidelane: 4, flex: 4, tag: "Point-Click Lockdown" },
  { id: "sejuani", name: "Sejuani", roles: ["JGL", "TOP"], dmg: "AP", tier: "S", early: 7, engage: 10, scaling: 7, objective: 9, sidelane: 4, flex: 7, tag: "Melee Synergy Tank" },
  { id: "maokai", name: "Maokai", roles: ["JGL", "SUP"], dmg: "AP", tier: "S", early: 6, engage: 9, scaling: 8, objective: 10, sidelane: 3, flex: 8, tag: "Vision / Objective Zone" },
  { id: "skarn", name: "Skarner", roles: ["JGL", "TOP"], dmg: "AD", tier: "S+", early: 8, engage: 10, scaling: 8, objective: 9, sidelane: 6, flex: 7, tag: "Terrain Engage Tank" },
  { id: "viego", name: "Viego", roles: ["JGL"], dmg: "AD", tier: "S", early: 7, engage: 6, scaling: 8, objective: 9, sidelane: 6, flex: 4, tag: "Reset Skirmisher" },
  { id: "zyra", name: "Zyra", roles: ["JGL", "SUP"], dmg: "AP", tier: "S", early: 9, engage: 6, scaling: 7, objective: 10, sidelane: 4, flex: 8, tag: "Fast Clear / AP Zone" },
  { id: "xinzhao", name: "Xin Zhao", roles: ["JGL"], dmg: "AD", tier: "S", early: 10, engage: 8, scaling: 5, objective: 9, sidelane: 5, flex: 4, tag: "Early Skirmish / Grub Control" },
  { id: "wukong", name: "Wukong", roles: ["JGL", "TOP"], dmg: "AD", tier: "S", early: 7, engage: 10, scaling: 7, objective: 8, sidelane: 7, flex: 7, tag: "Double Knockup Engage" },
  { id: "nidalee", name: "Nidalee", roles: ["JGL"], dmg: "AP", tier: "A", early: 10, engage: 2, scaling: 5, objective: 8, sidelane: 6, flex: 4, tag: "Tempo Snowball" },
  { id: "nocturne", name: "Nocturne", roles: ["JGL"], dmg: "AD", tier: "A", early: 7, engage: 9, scaling: 6, objective: 8, sidelane: 8, flex: 4, tag: "Global Paranoia Pick" },
  { id: "ivern", name: "Ivern", roles: ["JGL"], dmg: "AP", tier: "A", early: 7, engage: 5, scaling: 8, objective: 8, sidelane: 3, flex: 4, tag: "Enchanter Jungle" },
  { id: "lillia", name: "Lillia", roles: ["JGL"], dmg: "AP", tier: "A", early: 6, engage: 8, scaling: 9, objective: 9, sidelane: 5, flex: 4, tag: "AP Tempo / Sleep" },

  // MID
  { id: "azir", name: "Azir", roles: ["MID"], dmg: "AP", tier: "S+", early: 6, engage: 9, scaling: 10, objective: 9, sidelane: 8, flex: 4, tag: "Control / Shuffle Hyper" },
  { id: "orianna", name: "Orianna", roles: ["MID"], dmg: "AP", tier: "S+", early: 8, engage: 9, scaling: 9, objective: 9, sidelane: 6, flex: 4, tag: "Ball Delivery Control" },
  { id: "yone", name: "Yone", roles: ["MID", "TOP"], dmg: "MIX", tier: "S+", early: 6, engage: 9, scaling: 10, objective: 7, sidelane: 10, flex: 9, tag: "Flex Side-Lane Carry" },
  { id: "ahri", name: "Ahri", roles: ["MID"], dmg: "AP", tier: "S", early: 8, engage: 8, scaling: 7, objective: 7, sidelane: 8, flex: 5, tag: "Pick / Mobility Tempo" },
  { id: "taliyah", name: "Taliyah", roles: ["MID", "JGL"], dmg: "AP", tier: "S", early: 8, engage: 7, scaling: 8, objective: 9, sidelane: 8, flex: 8, tag: "Anti-Dash / Wall Roam" },
  { id: "corki", name: "Corki", roles: ["MID", "BOT"], dmg: "AD", tier: "S", early: 8, engage: 3, scaling: 9, objective: 8, sidelane: 7, flex: 9, tag: "AD Marksman Flex" },
  { id: "syndra", name: "Syndra", roles: ["MID"], dmg: "AP", tier: "S", early: 8, engage: 6, scaling: 9, objective: 8, sidelane: 6, flex: 4, tag: "Burst / Scatter Control" },
  { id: "sylas", name: "Sylas", roles: ["MID", "TOP"], dmg: "AP", tier: "S", early: 7, engage: 8, scaling: 8, objective: 7, sidelane: 8, flex: 7, tag: "Ult-Steal Counterpick" },
  { id: "galio", name: "Galio", roles: ["MID", "SUP"], dmg: "AP", tier: "A", early: 7, engage: 9, scaling: 7, objective: 8, sidelane: 7, flex: 7, tag: "Anti-AP Global Taunt" },
  { id: "hwei", name: "Hwei", roles: ["MID", "BOT"], dmg: "AP", tier: "A", early: 8, engage: 5, scaling: 8, objective: 9, sidelane: 5, flex: 7, tag: "Waveclear / Siege" },
  { id: "akali", name: "Akali", roles: ["MID", "TOP"], dmg: "AP", tier: "A", early: 6, engage: 7, scaling: 8, objective: 6, sidelane: 9, flex: 7, tag: "Assassin Flank" },
  { id: "tristana", name: "Tristana", roles: ["MID", "BOT"], dmg: "AD", tier: "A", early: 8, engage: 4, scaling: 9, objective: 9, sidelane: 9, flex: 8, tag: "Tower Melt / AD Mid" },

  // BOT
  { id: "kaisa", name: "Kai'Sa", roles: ["BOT"], dmg: "MIX", tier: "S+", early: 6, engage: 7, scaling: 10, objective: 9, sidelane: 6, flex: 4, tag: "Dive Follow-up Hyper" },
  { id: "xayah", name: "Xayah", roles: ["BOT"], dmg: "AD", tier: "S", early: 7, engage: 4, scaling: 9, objective: 9, sidelane: 5, flex: 4, tag: "Anti-Dive Self-Peel" },
  { id: "varus", name: "Varus", roles: ["BOT"], dmg: "MIX", tier: "S+", early: 10, engage: 8, scaling: 7, objective: 9, sidelane: 4, flex: 5, tag: "Lane Priority / Poke" },
  { id: "ezreal", name: "Ezreal", roles: ["BOT"], dmg: "AD", tier: "S", early: 8, engage: 3, scaling: 8, objective: 8, sidelane: 6, flex: 4, tag: "Weakside Safe Poke" },
  { id: "jhin", name: "Jhin", roles: ["BOT"], dmg: "AD", tier: "S", early: 8, engage: 7, scaling: 7, objective: 8, sidelane: 4, flex: 4, tag: "Long-Range Pick" },
  { id: "ashe", name: "Ashe", roles: ["BOT", "SUP"], dmg: "AD", tier: "S", early: 9, engage: 9, scaling: 7, objective: 8, sidelane: 4, flex: 7, tag: "Global Arrow / Hawkshot" },
  { id: "kalista", name: "Kalista", roles: ["BOT"], dmg: "AD", tier: "S", early: 10, engage: 8, scaling: 5, objective: 10, sidelane: 5, flex: 4, tag: "Rend Secure / Early Dom" },
  { id: "ziggs", name: "Ziggs", roles: ["BOT", "MID"], dmg: "AP", tier: "S", early: 8, engage: 3, scaling: 8, objective: 10, sidelane: 7, flex: 8, tag: "AP Bot / Turret Siege" },
  { id: "jinx", name: "Jinx", roles: ["BOT"], dmg: "AD", tier: "A", early: 5, engage: 3, scaling: 10, objective: 9, sidelane: 5, flex: 4, tag: "Reset Hypercarry" },
  { id: "lucian", name: "Lucian", roles: ["BOT", "MID"], dmg: "AD", tier: "A", early: 10, engage: 4, scaling: 6, objective: 8, sidelane: 6, flex: 6, tag: "Burst Tempo Duo" },
  { id: "smolder", name: "Smolder", roles: ["BOT", "MID"], dmg: "MIX", tier: "A", early: 4, engage: 3, scaling: 10, objective: 8, sidelane: 6, flex: 7, tag: "225-Stack Win Con" },
  { id: "zeri", name: "Zeri", roles: ["BOT"], dmg: "AD", tier: "A", early: 5, engage: 4, scaling: 10, objective: 8, sidelane: 6, flex: 4, tag: "Front-to-Back Hyper" },

  // SUPPORT
  { id: "rell", name: "Rell", roles: ["SUP"], dmg: "AP", tier: "S+", early: 8, engage: 10, scaling: 7, objective: 8, sidelane: 2, flex: 4, tag: "AoE Engage Tank" },
  { id: "nautilus", name: "Nautilus", roles: ["SUP"], dmg: "AP", tier: "S+", early: 9, engage: 10, scaling: 6, objective: 7, sidelane: 2, flex: 4, tag: "Pick / Point-Click CC" },
  { id: "rakan", name: "Rakan", roles: ["SUP"], dmg: "AP", tier: "S", early: 7, engage: 10, scaling: 8, objective: 7, sidelane: 3, flex: 4, tag: "Mobile Engage / Peel" },
  { id: "alistar", name: "Alistar", roles: ["SUP"], dmg: "AP", tier: "S", early: 7, engage: 10, scaling: 8, objective: 8, sidelane: 2, flex: 4, tag: "Tower Dive / Disengage" },
  { id: "leona", name: "Leona", roles: ["SUP"], dmg: "AP", tier: "S", early: 8, engage: 10, scaling: 7, objective: 7, sidelane: 2, flex: 4, tag: "Hard Lockdown Tank" },
  { id: "renata", name: "Renata Glasc", roles: ["SUP"], dmg: "AP", tier: "S", early: 8, engage: 6, scaling: 9, objective: 8, sidelane: 2, flex: 4, tag: "Anti-Engage / Bailout" },
  { id: "poppy", name: "Poppy", roles: ["SUP", "JGL", "TOP"], dmg: "AD", tier: "S+", early: 9, engage: 8, scaling: 7, objective: 9, sidelane: 5, flex: 10, tag: "3-Way Anti-Dash Flex" },
  { id: "braum", name: "Braum", roles: ["SUP"], dmg: "AP", tier: "A", early: 7, engage: 6, scaling: 8, objective: 8, sidelane: 2, flex: 4, tag: "Projectile Wall / Peel" },
  { id: "lulu", name: "Lulu", roles: ["SUP"], dmg: "AP", tier: "A", early: 8, engage: 3, scaling: 9, objective: 7, sidelane: 2, flex: 4, tag: "Hypercarry Enchanter" },
  { id: "bard", name: "Bard", roles: ["SUP"], dmg: "AP", tier: "A", early: 8, engage: 8, scaling: 8, objective: 8, sidelane: 4, flex: 4, tag: "Roam / Tempered Fate" },
  { id: "neeko", name: "Neeko", roles: ["SUP", "MID"], dmg: "AP", tier: "A", early: 9, engage: 9, scaling: 6, objective: 8, sidelane: 4, flex: 8, tag: "Disguise Pop-Blossom" },
  { id: "nami", name: "Nami", roles: ["SUP"], dmg: "AP", tier: "A", early: 9, engage: 6, scaling: 7, objective: 7, sidelane: 2, flex: 4, tag: "Lane Sustain / Tide" },
];

export const CHAMPION_BY_ID = Object.fromEntries(CHAMPIONS.map((c) => [c.id, c]));
export const CHAMPION_BY_NAME_LOWER = Object.fromEntries(
  CHAMPIONS.map((c) => [c.name.toLowerCase().replace(/[^a-z0-9]/g, ""), c])
);

export function findChampionByName(rawName) {
  if (!rawName) return null;
  const key = String(rawName).toLowerCase().replace(/[^a-z0-9]/g, "");
  return CHAMPION_BY_NAME_LOWER[key] || null;
}

export function evaluateComp(pickIds) {
  const picks = pickIds.map((id) => CHAMPION_BY_ID[id]).filter(Boolean);
  if (!picks.length) {
    return {
      axes: { early: 0, engage: 0, scaling: 0, objective: 0, sidelane: 0, flex: 0 },
      adCount: 0,
      apCount: 0,
      mixCount: 0,
      overallScore: 0,
      warnings: ["No champions picked yet."],
      identity: "Unformed",
    };
  }
  const avg = (k) => Number((picks.reduce((s, c) => s + c[k], 0) / picks.length).toFixed(1));
  const axes = {
    early: avg("early"),
    engage: avg("engage"),
    scaling: avg("scaling"),
    objective: avg("objective"),
    sidelane: avg("sidelane"),
    flex: avg("flex"),
  };

  let adCount = 0;
  let apCount = 0;
  let mixCount = 0;
  for (const c of picks) {
    if (c.dmg === "AD") adCount += 1;
    else if (c.dmg === "AP") apCount += 1;
    else mixCount += 1;
  }

  const warnings = [];
  if (picks.length >= 4 && adCount >= 4 && apCount === 0) {
    warnings.push("Heavy AD skew — vulnerable to armor stacking (Plated Steelcaps / Frozen Heart).");
  }
  if (picks.length >= 4 && apCount >= 4 && adCount === 0) {
    warnings.push("Heavy AP skew — vulnerable to Kaenic Rookern / Force of Nature.");
  }
  if (picks.length >= 3 && axes.engage < 5.5) {
    warnings.push("Low reliable engage — consider pairing with Rell, Vi, Skarner, or Ornn.");
  }
  if (picks.length >= 3 && axes.objective < 6.8) {
    warnings.push("Below-average Baron/Dragon burn — prioritize Kalista, Azir, Zyra, or Xin Zhao.");
  }

  let identity = "Balanced Standard";
  if (axes.early >= 8.2 && axes.objective >= 8.2) identity = "Early Tempo / Objective Snowball";
  else if (axes.engage >= 8.3) identity = "Hard Engage Teamfight";
  else if (axes.scaling >= 8.4) identity = "Late-Game Scaling Insurance";
  else if (axes.sidelane >= 8.0) identity = "1-3-1 Side-Lane Pressure";

  const damageBalanceBonus = picks.length >= 3 && (adCount > 0 || mixCount > 0) && (apCount > 0 || mixCount > 0) ? 4 : 0;
  const overallScore = Math.min(
    99,
    Math.round(
      (axes.early * 1.8 +
        axes.engage * 2.1 +
        axes.scaling * 1.9 +
        axes.objective * 2.0 +
        axes.sidelane * 1.2 +
        axes.flex * 1.0) +
        damageBalanceBonus
    )
  );

  return { axes, adCount, apCount, mixCount, overallScore, warnings, identity };
}

export function recommendFearlessPicks({ side, currentGame, teamPicks, enemyPicks, unavailableSet, roleFilter }) {
  const myEval = evaluateComp(teamPicks);
  const coveredRoles = new Set();
  for (const id of teamPicks) {
    const c = CHAMPION_BY_ID[id];
    if (c) coveredRoles.add(c.roles[0]);
  }

  const candidates = CHAMPIONS.filter((c) => {
    if (unavailableSet.has(c.id)) return false;
    if (roleFilter && roleFilter !== "ALL" && !c.roles.includes(roleFilter)) return false;
    return true;
  });

  const scored = candidates.map((c) => {
    let score = (c.tier === "S+" ? 26 : c.tier === "S" ? 21 : 16);
    score += c.early * 1.1 + c.engage * 1.3 + c.scaling * 1.1 + c.objective * 1.2;

    // Missing role priority
    const fillsOpenRole = c.roles.some((r) => !coveredRoles.has(r));
    if (fillsOpenRole) score += 12;

    // Damage balance boost
    if (myEval.adCount >= 2 && myEval.apCount === 0 && (c.dmg === "AP" || c.dmg === "MIX")) score += 9;
    if (myEval.apCount >= 2 && myEval.adCount === 0 && (c.dmg === "AD" || c.dmg === "MIX")) score += 9;

    // Engage gap boost
    if (teamPicks.length >= 2 && myEval.axes.engage < 6.5 && c.engage >= 9) score += 10;

    // Early draft flex value
    if (teamPicks.length <= 2 && c.roles.length >= 2) score += 8;

    // Fearless Draft conservation logic (Games 1-2 vs Games 4-5)
    let fearlessNote = "High immediate impact";
    if (currentGame <= 2 && c.tier === "S+" && c.flex >= 8) {
      fearlessNote = "S+ Flex — strong B1/R1 denial, or save if leading series";
    } else if (currentGame >= 4 && c.engage >= 9) {
      fearlessNote = `Game ${currentGame} Scarcity Pick — rare remaining Engage`;
      score += 7;
    } else if (fillsOpenRole) {
      fearlessNote = `Fills open ${c.roles.find((r) => !coveredRoles.has(r))} slot (${c.dmg})`;
    }

    return { champ: c, score: Math.round(score), fearlessNote };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 6);
}
