# FearlessOps — LoL Fearless Draft Organizer & Client-Side GRID Macro Scouting Studio

Built for **Sky's The Limit 2026: Cloud9 x JetBrains Hackathon (Category 2: League of Legends — Macro Scouting & Draft Management System)**.

- **Live Hosted Studio (GitHub Pages):** `https://zhangzhen5210722-coder.github.io/fearlessops-c9/`
- **Open-Source Repository (MIT License):** `https://github.com/zhangzhen5210722-coder/fearlessops-c9`

---

## Why FearlessOps?

Modern Bo3/Bo5 **Fearless Draft** transforms League of Legends coaching: every champion picked in Games 1–4 is permanently locked out for **both teams** in later games (up to 40 champions removed before Game 5 Silver Scrapes). Coaches simultaneously need:
1. A fast, zero-latency **5-Game Fearless Draft Command Center** that tracks cross-game champion lockouts, shrinking role pools, damage-type skew, and engage deficits in real time.
2. **Automated Macro Scouting directly from official Cloud9 GRID `.jsonl.zst` series feeds** — without setting up heavy database pipelines or risking proprietary data redistribution.

## Key Features

### 1. Fearless Bo5 Draft Command Center (Games 1 → 5)
- **Exact 20-Step Tournament Order:** Ban Phase 1 (3+3) → Pick Phase 1 (1-2-2-1) → Ban Phase 2 (2+2) → Pick Phase 2 (1-2-1) with 1-click Undo, Auto-Complete, and Game Lock carry-over.
- **Cross-Game Fearless Lockout Engine:** Automatically marks picked champions `FEARLESS G1..G4` across subsequent games and tracks remaining unlocked pool depth per role (`TOP / JGL / MID / BOT / SUP`).
- **6-Axis Tactical Comp Radar (SVG) & Win-Condition Engine:** Evaluates both compositions live across Early Tempo, Teamfight Engage, Objective Control, Late Scaling, Side-Lane Push, and Draft Flexibility, flagging AD/AP skew and low-engage traps.
- **Smart Fearless Advisor:** Ranks top 6 unlocked recommendations by role gap, damage balance, and Game 4–5 scarcity conservation value.

### 2. Client-Side Official Cloud9 GRID `.jsonl.zst` Macro Scouting Engine
- **100% License-Compliant Local Ingestion:** Decompresses official `stl-hackathon-2026-grid-starter/lol/events_{seriesId}_grid.jsonl.zst` feeds natively inside the visitor's browser via `fzstd@0.1.1`. **Zero files are uploaded to any server and zero proprietary GRID data is committed to this repository** (enforced via `.gitignore`).
- **Full GRID Schema Support:** Handles `series-started-game`, `series-!started-game` rollbacks, `includesFullState`, `session_valid`, `team-banned-character`, `team-picked-character`, `player-killed-player` (First Blood + total kills), `player-completed-slayVoidGrub`, `player-completed-slayRiftHerald`, `player-completed-slayDragon`, `player-completed-slayBaron`, and `player-destroyed-tower`.
- **1-Click Series-to-Draft Bridge:** Import a scouted series' Games 1–4 picks directly into the Fearless Draft Simulator to immediately rehearse Game 5 Silver Scrapes counter-drafts.
- **Built-in Synthetic Bo5 Preview:** Includes a 100% synthetic original demo stream so judges can test the entire GRID macro pipeline immediately in one click.

### 3. Coach Series Prep Notebook & Printable Tactical Sheet
- Save/restore multiple Bo5 Fearless branches in `localStorage`, add coach matchup notes, export Coaching Briefing JSON, or print a clean coach-ready Draft Sheet (`@media print`).

---

## How to Run

### Option 1 — Instant Live Site
Open `https://zhangzhen5210722-coder.github.io/fearlessops-c9/`:
1. Click **⚡ Demo Game 4 Fearless State** to inspect 30 locked champions, live role scarcity gauges, 6-axis comp radar, and Game 4 advisor picks.
2. Switch to **Tab 2 (GRID Macro Scouting)** and click **Load Synthetic Bo5 GRID Stream** — or drag-and-drop any local `lol/events_<seriesId>_grid.jsonl.zst` from your local `stl-hackathon-2026-grid-starter` clone.
3. Click **Import Series Locks → Draft Studio** to carry scouted picks straight into the live Fearless board.

### Option 2 — Local Static Server
```bash
git clone https://github.com/zhangzhen5210722-coder/fearlessops-c9.git
cd fearlessops-c9
python3 -m http.server 8080
# Open http://localhost:8080
```

## GRID Data License Compliance
Per `cloud9esports/stl-hackathon-2026-grid-starter/AGENTS.md`, this repository contains **zero** `.zst`, `.jsonl`, `meta/*.csv`, or `series.csv` files from the GRID starter kit. `.gitignore` explicitly blocks all licensed data formats from ever being staged or committed.
