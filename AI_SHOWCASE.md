# FearlessOps — JetBrains + AI-Powered Engineering Workflow Story

> Submitted for **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** (Category 2: League of Legends & Bonus Award: Best AI-Powered Workflow Story).

## Tools Used
- **JetBrains IDE:** **JetBrains IntelliJ IDEA Community Edition 2025.2.6.1** (`Build #IC-252.28539.33`, JDK 21.0.9) — project module layout (`.idea/modules.xml`, `.idea/fearlessops-c9.iml`), custom inspection profile (`.idea/inspectionProfiles/Project_Default.xml`), and headless static code inspection (`idea.bat inspect`).
- **AI Coding Agent:** **Google Antigravity (Gemini)** — architecture design, ES module implementation, synthetic GRID schema test-stream generation, browser E2E verification, and documentation.

---

## How JetBrains + AI Powered the v1 → v2 Iteration Loop

### 1. Problem Decomposition & Zero-Backend Privacy Constraint
Cloud9's official GRID LoL feeds (`events_{seriesId}_grid.jsonl.zst`) are governed by strict non-redistribution rules (`AGENTS.md`). Rather than building a backend server that uploads licensed match feeds, we designed a 100% browser-local Zstandard decompression & event-stream engine (`fzstd@0.1.1`) paired with a synthetic demo generator so judges can test immediately while coaches can drop real local `.jsonl.zst` files safely.

### 2. Building the Category 2 Core Analytics (Multi-Series Tendencies + G3–G5 Fearless Shift)
Using AI-assisted iteration against the exact coaching questions published by Cloud9:
- *"What pick/ban tendencies repeat most often for this opponent?"* → Implemented `mergeGridReports()` and `analyzeOpponentTendencies()` in `grid-parser.js` to aggregate multiple `.jsonl.zst` series files simultaneously, tracking Phase-1 ban repetition rates, early-rotation (`P1/P2`) comfort picks, and Blue vs Red side splits.
- *"How does the opponent's draft strategy shift in a Fearless Draft Game 3, 4, or 5 scenario?"* → Partitioned every scouted team's games into **Early Series (`G1–G2`)** vs **Deep Fearless (`G3–G5`)**, scoring drafted compositions through `evaluateComp()` across all 6 tactical axes (`Early Tempo`, `Teamfight Engage`, `Objective Control`, `Late Scaling`, `Side-Lane Push`, `Draft Flex`) plus macro objective rates to auto-generate a concrete Cloud9 coaching counter-plan.

### 3. Catching Real Defects with IntelliJ IDEA Inspections & Automated Tests
We configured the repository as a JetBrains web module (`.idea/`) with a dedicated inspection profile (`FearlessOps Default`) and ran **IntelliJ IDEA 2025.2.6.1** headless code inspection (`idea.bat inspect`) across all source files (`index.html`, `tests.html`, `app.js`, `champions.js`, `grid-parser.js`, `test-suite.js`, `styles.css`, `README.md`):

- **Real Defect Caught by IntelliJ IDEA:** `HtmlFormInputWithoutLabel` flagged lines 321–322 of `index.html` (`#scenarioTitleInput` and `#scenarioNotesInput` in the Coach Prep Notebook save form had no associated `<label>` elements for accessibility/screen readers).
- **Fix & Re-Verification:** Added accessible `<label for="..." class="sr-only">` bindings for both inputs and re-ran `idea.bat inspect`, reducing structural HTML/JSON/Markdown inspection warnings to **0**.
- **Automated Verification Suite (`tests.html` / `test-suite.js`):** Added 8 deterministic unit tests verifying tournament 20-step draft order, champion lookup normalization, composition skew warnings, Fearless lockout exclusion, `series-!started-game` rollback dropping, 3-series multi-file aggregation (11 games), and G1–G2 vs G3–G5 Engage shift math — all **8/8 passed** with **0 browser console errors**.
