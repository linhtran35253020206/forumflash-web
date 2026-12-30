# LexiArena IELTS 0 → 9.0+ — Project Progress & Auto-Resume State

## Architecture Overview
- **Frontend (`frontend/`)**: React 19 + TypeScript + Vite + Tailwind CSS v4 (`@import "tailwindcss"`), 3-Layer UI/UX Pro Max Design System (`design-system/lexiarena/MASTER.md`, `tokens.json`, `src/index.css`).
- **Cloud Database & Serverless API (`supabase/`)**: Supabase PostgreSQL (`ap-southeast-1` Singapore) with RLS enabled across all tables + Deno Edge Function `lexiarena-api` (`supabase/functions/lexiarena-api/index.ts`).
- **Enterprise Java Backend (`backend/`)**: Java 17 + Spring Boot 3 + Spring Security JWT + JPA/Hibernate (`backend/src/main/java/com/forumflash/...`).
- **Production Hosting**: Vercel (`https://lexiarena.vercel.app` & standalone operations console `https://lexiarena.vercel.app/admin`).

## v1.0 – v2.0 Milestones (Completed)
- [x] Full rebrand to **LexiArena** (zero copyright/trademark overlap) & clean security-hardened `README.md`.
- [x] 7-Stage IELTS 0 → 9.0+ Roadmap, 14 Vocabulary Decks (118 cards with IPA, Collocations & Paraphrase Chains), 3D SRS Flashcards (`10m / 1d / 3d / 7d`), and 7 Stage-aligned Applied Grammar Modules.
- [x] User authentication (Register, Login, OTP Forgot/Reset Password, Change Password), Cloud Sync, 3-Tab ELO/Streak/XP Leaderboards, and Mochi Study Garden.
- [x] Standalone `/admin` Operations & Real-Time Website Visitor Traffic Analytics Console (`site_visits`, `site_page_hits`).

## v3.0 Active Overhaul — Full 4-Skill Multi-Mode Kahoot Arena (0 → 9.0+) & UI/UX Pro Max Elevation
- [x] **Task 1 — UI/UX Pro Max Design System Foundation**: Created `design-system/lexiarena/MASTER.md`, `design-system/lexiarena/tokens.json`, and 3-layer semantic CSS variables, 3D Kahoot tile physics, tactile word-builder chips, aurora stadium mesh, and WCAG focus/reduced-motion rules in `frontend/src/index.css`.
- [x] **Task 2 — Comprehensive 0 → 9.0+ Kahoot Exam Bank (21 Named Decks, 168 Questions, 4 Skills, 5 Mechanics)**:
  - [x] Add `stage_order`, `deck_code`, `deck_title_vi`, `deck_title_en` columns & index to `public.pvp_questions` in Supabase.
  - [x] Seed 21 structured Kahoot Exam Packs (3 packs × 7 Roadmap Stages from `0-3.5` A1 to `9.0+` C2 = 168 questions) across `VOCABULARY`, `GRAMMAR`, `LISTENING`, `WRITING` and 5 question mechanics (`MCQ`, `TRUE_FALSE`, `FILL_BLANK`, `SENTENCE_ORDER`, `WORD_UPGRADE`).
  - [x] Mirror entity & seed bank in Java Spring Boot (`PvpQuestionEntity.java`, `PvpSeedData.java`, `PvpController.java`, `AdminController.java`).
- [x] **Task 3 — Cloud Edge Function (`lexiarena-api`) Multi-Mechanic & Deck Engine**:
  - [x] Support `GET /api/pvp/decks`, `deckCode` / `stageOrder` / 4-skill filtering in `POST /api/pvp/create`, normalized grading for `MCQ`, `TRUE_FALSE`, `FILL_BLANK`, `SENTENCE_ORDER`, and `WORD_UPGRADE`, and smart AI Rival simulation across all 5 mechanics.
  - [x] Deploy updated `lexiarena-api` Edge Function to Supabase.
- [x] **Task 4 — Flagship Kahoot Stadium UI (`PvpArenaView.tsx`)**:
  - [x] Kahoot Exam Pack Browser (21 Exam Sets across Stages 1–7 + Skill & Band filters + Custom Battle + PIN Room + Quick Matchmaking + Instant Guest/Ranked AI Rival).
  - [x] Interactive `SENTENCE_ORDER` click/tap & keyboard word-assembly puzzle, 2-Tile `TRUE_FALSE` speed cards, 4-Tile `MCQ` geometric cards, animated Equalizer `LISTENING` player, `FILL_BLANK` & `WORD_UPGRADE` precision inputs, live Streak Combo meter, and Post-Match Mastery Breakdown.
- [x] **Task 5 — Project-Wide UI/UX Pro Max Upgrade (`RoadmapView.tsx`, `LeaderboardView.tsx`, `AdminView.tsx`, `App.tsx`)**:
  - [x] Direct Stage → Kahoot Exam Pack deep-linking from all 7 stages on `RoadmapView.tsx` + Bento visual polish.
  - [x] Full 4-skill, 7-band, 5-mechanic Kahoot Question & Deck Manager in `AdminView.tsx`.
- [x] **Task 6 — Verification, Build & Production Deployment**:
  - [x] Zero-leak / zero-trademark audit, `npm.cmd run build` (`frontend`), `mvn.cmd -q compile` (`backend`), push to GitHub `main`, verify Vercel `READY` deployment and live API endpoints on `https://lexiarena.vercel.app`.

## v4.0 Cyber-Tech Overhaul — Cyber Auth Portal, 3 Battle Soundtracks & Infinite Seeded PvP Forge (10 / 15 / 30 / 50)
- [x] **Task 1 — Cyber-Tech Theme Foundation**: Added Tailwind v4 `@theme` Neon Teal & Deep Navy Tech ramps, `Space Grotesk` & `Orbitron` HUD fonts, `.tech-grid-bg`, `.glass-panel`, `.hud-corners`, `.btn-neon`, `.cyber-input`, and Dark Mode default for new learners.
- [x] **Task 2 — Cyber Auth Portal (`AuthModal.tsx`)**: Split Neural Terminal showcase (typed boot sequence, rotating radar SVG) + sliding neon tabs, password visibility toggle, Caps Lock detector, and 4-segment password strength meter.
- [x] **Task 3 — Procedural Seeded Question Forge (`questionForge.ts`, `grammarBank.ts`)**: Deterministic PRNG (`cyrb53` + `mulberry32`) synthesizing unlimited unique Kahoot sets across 4 skills & 5 mechanics weighted toward the learner's studied stages & reviewed words (`FORGE_TESTS_PASSED` across 7,350 items & 2,000 seeds).
- [x] **Task 4 — Cloud Edge Function v4.0 (`lexiarena-api`)**: Added `POST /api/pvp/forge` and upgraded `POST /api/pvp/create` for `10 / 15 / 30 / 50` round counts, `learnedScope` weighting, and shareable seed codes; deployed active version 3 to Supabase.
- [x] **Task 5 — Infinite Forge Arena UI & 3 Web Audio Battle Tracks (`battleMusic.ts`, `PvpArenaView.tsx`)**: Synthesized `Cyber Clash` (138 BPM), `Neon Siege` (96 BPM), and `Overdrive` (165 BPM) running continuously during live duels with final-5s intensity surge & Listening TTS auto-ducking; removed all fixed deck/question count disclosures.
- [x] **Task 6 — Java Parity & Documentation**: Updated `PvpController.java` (`10 / 15 / 30 / 50` clamping & pool cycling), `README.md`, and `PROGRESS.md`.
- [x] **Task 7 — Build, Security/Count Audit & Production Deployment**: Verified `npm.cmd run build`, `mvn.cmd -q compile`, zero-secret & zero-count-disclosure scan, GitHub push, and Vercel `READY` production deployment.

## v5.0 Cyber Evolution — Neural Skill Tree, Daily Cyber Blitz 90s, 1-Click Viral Duel Links & Cyber SOC Admin
- [x] **Task 1 — Cyber SOC Admin Gate & Operations Telemetry Console (`AdminView.tsx`)**: Rebuilt `/admin` login gate and full-screen Cyber SOC console (`#040816` cyber grid, neon KPI HUD cards, 14-day cyan/violet traffic chart, live session monitor, and cyber-styled User/Vocab/PvP managers).
- [x] **Task 2 — Embedded Cyber Neural Auth Terminal & Dark Migration (`SettingsView.tsx`, `storage.ts`)**: Embedded 2-column Neural Auth Terminal directly inside the `Tài khoản` tab (inline Login / Register / OTP Recovery + Holographic Scholar ID Pass) and added one-time `lexiarena_cyber_dark_v5` Dark Mode auto-migration.
- [x] **Task 3 — Interactive Cyber Neural Skill Tree (`RoadmapView.tsx`)**: Added 7-Node SVG synaptic constellation map (`NODE 01` → `NODE 07`) with orbital mastery rings, Node Inspector Dock, Daily Cyber Blitz 90s spotlight strip, and toggle to the 7-Stage Matrix.
- [x] **Task 4 — Daily Cyber Blitz 90s & 1-Click Viral Challenge Links (`PvpArenaView.tsx`, `shareCard.ts`, `App.tsx`)**: Added global daily 90-second 7-question reflex mode (`BLITZ-YYYYMMDD`, `+35 PTS × remaining sec` Overclock bonus), zero-friction `?challenge=` Ghost duel URLs, Wordle-style Emoji Reflex Matrix, and downloadable high-res `<canvas>` Neon Scorecard `.png`.
- [x] **Task 5 — Cloud Edge Function v5.0 (`lexiarena-api` v4) & Branch Comparison Deploy**: Deployed backward-compatible `count: 7` Forge support to Supabase and deployed v5.0 on dedicated comparison branch `v5-cyber-arena` while preserving v4.0 on `https://lexiarena.vercel.app`.
