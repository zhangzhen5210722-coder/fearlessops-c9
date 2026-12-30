# FearlessOps — LoL Fearless Draft Organizer & Client-Side GRID Macro Scouting Studio

Built for **Sky's The Limit 2026: Cloud9 x JetBrains Hackathon (Category 2: League of Legends — Macro Scouting & Draft Management System)**.

- **Live Hosted Studio (GitHub Pages):** `https://zhangzhen5210722-coder.github.io/fearlessops-c9/`
- **Automated Browser Test Suite:** `https://zhangzhen5210722-coder.github.io/fearlessops-c9/tests.html`
- **Open-Source Repository (MIT License):** `https://github.com/zhangzhen5210722-coder/fearlessops-c9`
- **JetBrains & AI Workflow Story:** See [`AI_SHOWCASE.md`](./AI_SHOWCASE.md)

---

## Why FearlessOps?

Modern Bo3/Bo5 **Fearless Draft** transforms League of Legends coaching: every champion picked in Games 1–4 is permanently locked out for **both teams** in later games (up to 40 champions removed before Game 5 Silver Scrapes). Coaches simultaneously need to answer two core pre-match questions:
1. *"What pick/ban tendencies repeat most often for this opponent?"*
2. *"How does the opponent's draft strategy shift in a Fearless Draft Game 3, 4, or 5 scenario?"*

FearlessOps combines a zero-latency **5-Game Fearless Draft Command Center** with a **Multi-Series Client-Side Official Cloud9 GRID `.jsonl.zst` Macro Scouting & Fearless Shift Engine** — without requiring heavy backend servers or risking proprietary match data redistribution.

## Key Features

### 1. Fearless Bo5 Draft Command Center (Games 1 → 5)
- **Exact 20-Step Tournament Order:** Ban Phase 1 (3+3) → Pick Phase 1 (1-2-2-1) → Ban Phase 2 (2+2) → Pick Phase 2 (1-2-1) with 1-click Undo, Auto-Complete, and Game Lock carry-over.
- **Cross-Game Fearless Lockout Engine:** Automatically marks picked champions `FEARLESS G1..G4` across subsequent games and tracks remaining unlocked pool depth per role (`TOP / JGL / MID / BOT / SUP`).
- **6-Axis Tactical Comp Radar (SVG) & Win-Condition Engine:** Evaluates both compositions live across Early Tempo, Teamfight Engage, Objective Control, Late Scaling, Side-Lane Push, and Draft Flexibility, flagging AD/AP skew and low-engage traps.
- **Smart Fearless Advisor:** Ranks top 6 unlocked recommendations by role gap, damage balance, and Game 4–5 scarcity conservation value.

### 2. Multi-Series Client-Side Official Cloud9 GRID `.jsonl.zst` Scouting & Fearless Shift Engine
- **100% License-Compliant Multi-File Ingestion:** Drag-and-drop **one or multiple** official `stl-hackathon-2026-grid-starter/lol/events_{seriesId}_grid.jsonl.zst` feeds natively inside the browser via `fzstd@0.1.1`. **Zero files leave the user's machine and zero proprietary GRID data is committed to this repository** (enforced via `.gitignore`).
- **Full GRID Schema Support:** Handles `series-started-game`, `series-!started-game` rollbacks, `includesFullState`, `session_valid`, `team-banned-character`, `team-picked-character`, `player-killed-player` (First Blood + kills), Voidgrubs, Rift Heralds, Dragons, Baron, and Towers.
- **Opponent Pick/Ban Tendency Profiler:** Aggregates across all loaded series per team to expose repeating Phase-1 ban habits, early-rotation (`P1/P2`) comfort priorities, and Blue vs Red side winrate & pick splits.
- **Fearless Draft Strategy Shift Analyzer (`Games 1–2` vs `Games 3–5`):** Compares early-series vs deep-Fearless 6-axis composition profiles, macro objective rates (Voidgrubs/G, Dragons/G, First Blood %, Winrate, AD/AP mix), and generates concrete Cloud9 coaching counter-plan bullets.
- **1-Click Series-to-Draft Bridge:** Import the latest scouted series' Games 1–4 picks directly into the Fearless Draft Studio to immediately rehearse Game 4–5 counter-drafts.
- **Built-in Synthetic Multi-Series Pack (11 Games):** Includes a 100% synthetic original 3-series Bo5 pack so judges can test the entire multi-series tendency and Fearless shift pipeline in one click.

### 3. Coach Series Prep Notebook, Automated Tests & Printable Sheet
- Save/restore multiple Bo5 Fearless branches in `localStorage`, export v2 Coaching Briefing JSON (including opponent tendencies & Fearless shift deltas), print a clean coach-ready Draft Sheet (`@media print`), or run the 8-assertion automated verification suite at `tests.html`.

---

## JetBrains Tooling Workflow (`.idea/`)

This project is configured and inspected with **JetBrains IntelliJ IDEA Community Edition 2025.2.6.1 (`Build #IC-252.28539.33`)**:
- Project module metadata and custom inspection profile are committed in [`.idea/`](./.idea) (`.idea/modules.xml`, `.idea/fearlessops-c9.iml`, `.idea/inspectionProfiles/Project_Default.xml`).
- Headless IntelliJ IDEA static inspection (`idea.bat inspect`) was executed against the full codebase; it caught two missing form input accessibility labels (`HtmlFormInputWithoutLabel` on `#scenarioTitleInput` and `#scenarioNotesInput` in `index.html`), which were fixed and re-verified clean with zero HTML/JSON/Markdown warnings.
- Full workflow details are documented in [`AI_SHOWCASE.md`](./AI_SHOWCASE.md).

---

## How to Run

### Option 1 — Instant Live Site
Open `https://zhangzhen5210722-coder.github.io/fearlessops-c9/`:
1. Click **⚡ Demo Game 4 Fearless State** to inspect 30 locked champions, live role scarcity gauges, 6-axis comp radar, and Game 4 advisor picks.
2. Switch to **Tab 2 (GRID Macro Scouting)** and click **Load 3-Series Scouting Pack (11 Games)** — or drag-and-drop multiple local `lol/events_<seriesId>_grid.jsonl.zst` files from your local `stl-hackathon-2026-grid-starter` clone.
3. Inspect the **Opponent Pick/Ban Tendency Profiler**, **Fearless Shift Analyzer (G1–G2 vs G3–G5)**, and **Auto-Generated Cloud9 Coaching Counter-Plan**, then click **Import Latest Locks → Draft Studio**.
4. Open `https://zhangzhen5210722-coder.github.io/fearlessops-c9/tests.html` to execute all 8 automated verification tests in-browser.

### Option 2 — Local Server / JetBrains IDE
Open the repository in **JetBrains IntelliJ IDEA** (`.idea/` module pre-configured) and serve locally, or run:
```bash
git clone https://github.com/zhangzhen5210722-coder/fearlessops-c9.git
cd fearlessops-c9
python3 -m http.server 8080
# Open http://localhost:8080 and http://localhost:8080/tests.html
```

## GRID Data License Compliance
Per `cloud9esports/stl-hackathon-2026-grid-starter/AGENTS.md`, this repository contains **zero** `.zst`, `.jsonl`, `meta/*.csv`, or `series.csv` files from the GRID starter kit. `.gitignore` explicitly blocks all licensed data formats from ever being staged or committed.
