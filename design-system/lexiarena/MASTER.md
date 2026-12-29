# LexiArena Design System — MASTER Source of Truth (v3.0)

> **Generated & Verified via `ui-ux-pro-max` + `design-system` + `ui-styling`**
> - **Product Archetype**: Hybrid **Academic Language Learning Platform** (`colors.csv #78`, `#43`, `#103`) + **Competitive 1v1 Kahoot Esports Arena** (`colors.csv #12`)
> - **Visual Direction**: `Soft UI Evolution` (`styles.csv #19`) + `Micro-interactions` (`styles.csv #16`) + `Aurora UI` (`styles.csv #10` hero & stadium accents) + `Accessible & Ethical` (`styles.csv #8`)
> - **Detected Stack**: React 19 + TypeScript + Vite + Tailwind CSS v4 (`@import "tailwindcss"`)

---

## 1. Three-Layer Token Architecture (`Primitive → Semantic → Component`)

### Layer 1 — Primitives
- **Emerald (Academic Growth & Mastery)**: `#ecfdf5` (`50`), `#10b981` (`500`), `#059669` (`600`), `#047857` (`700`)
- **Indigo / Violet (Arena Energy & Cognition)**: `#eef2ff` (`50`), `#6366f1` (`500`), `#4f46e5` (`600`), `#7c3aed` (`violet-600`)
- **Amber (Streak Flame, Rewards & ELO Gold)**: `#fffbeb` (`50`), `#f59e0b` (`500`), `#d97706` (`600`)
- **Kahoot High-Contrast Geometric Palette**:
  - `▲` **Crimson Tile**: `#e11d48` (base) / `#9f1239` (3D lip)
  - `◆` **Cobalt Tile**: `#0284c7` (base) / `#075985` (3D lip)
  - `●` **Amber Tile**: `#d97706` (base) / `#92400e` (3D lip)
  - `■` **Emerald Tile**: `#059669` (base) / `#065f46` (3D lip)

### Layer 2 — Semantic Theme Tokens (Light & OLED-Friendly Dark)
| Token | Light Mode | Dark Mode | Purpose |
|---|---|---|---|
| `--surface-canvas` | `#F4F8F7` | `#060A13` | Main app canvas with subtle cool academic tint |
| `--surface-card` | `#FFFFFF` | `#0F172A` | Primary elevated Bento & stage cards |
| `--surface-subtle` | `#F8FAFC` | `#162033` | Nested sub-cards, word trays, form wells |
| `--surface-glass` | `rgba(255,255,255,0.86)` | `rgba(15,23,42,0.86)` | Sticky header & navigation chrome |
| `--text-primary` | `#0F172A` | `#F8FAFC` | >= 14:1 contrast primary reading text |
| `--text-secondary` | `#475569` | `#94A3B8` | >= 4.8:1 contrast supporting copy |
| `--border-default` | `rgba(203,213,225,0.85)` | `rgba(51,65,85,0.85)` | Distinguishable borders in both themes |
| `--color-primary` | `#059669` | `#10B981` | Academic progress, primary actions, correct state |
| `--color-arena` | `#4F46E5` | `#6366F1` | 1v1 Kahoot Arena & ELO competitive accents |
| `--ring-focus` | `rgba(16,185,129,0.55)` | `rgba(52,211,153,0.6)` | Accessible 3px `:focus-visible` outline |

### Layer 3 — Component Tokens & Tactile Patterns
- **`.card-elevated`**: Dual-shadow Soft UI Evolution depth + crisp 1px border; subtle hover lift (`translateY(-1px)`) without layout shift.
- **`.kahoot-tile-3d`**: Chunky 4px bottom lip (`border-b-4`), 48px+ touch target, instant 90ms press depression (`translateY(2px)`), geometric shape badge (`▲ ◆ ● ■`) so color is never the sole indicator (`ui-ux-pro-max` Priority #1 & #10).
- **`.word-chip-tactile`**: Interactive sentence-assembly chips (`SENTENCE_ORDER` mechanic) with spring pop feedback, keyboard support, and clear active/placed states.
- **`.arena-stadium-mesh`**: Multi-stop Indigo → Violet → Fuchsia radial aurora mesh for the 1v1 PvP Stadium HUD.

---

## 2. Typography Scale (`typography.csv #21 + #13 + #9`)
- **Display & Headings (`--font-display`)**: `'Plus Jakarta Sans', 'Be Vietnam Pro', system-ui, sans-serif` — bold geometric presence with full Vietnamese diacritics fidelity (`letter-spacing: -0.02em`).
- **Body & Bilingual UI (`--font-sans`)**: `'Be Vietnam Pro', system-ui, -apple-system, sans-serif` — 16px base (`md`), 1.55 line-height.
- **Phonetics, PINs & Live Clocks (`--font-mono`)**: `'JetBrains Mono', ui-monospace, monospace` with `font-variant-numeric: tabular-nums` to eliminate timer/score jitter.

---

## 3. UI/UX Pro Max Quality & Anti-Pattern Guardrails
1. **Accessibility First (Priority #1)**: Visible 3px `:focus-visible` ring on all interactive controls; `aria-hidden="true"` on decorative Lucide icons; non-color geometric indicators (`▲ ◆ ● ■`, `✓ / ✕`) on all quiz tiles.
2. **Touch & Ergonomics (Priority #2)**: Minimum `44×44px` hit areas on mobile nav, word chips, audio controls, and Kahoot tiles; `>= 8px` gap between adjacent touch targets.
3. **No Structural Emoji Icons (Priority #4)**: Use crisp Lucide vector icons across navigation, badges, skill tags (`BookOpen`, `GraduationCap`, `Headphones`, `PenTool`, `Swords`, `Puzzle`), and system controls.
4. **Motion Discipline (Priority #7)**: `100–160ms` tactile press states, `cubic-bezier(0.34, 1.56, 0.64, 1)` spring pop for combo badges & placed word chips, and full `@media (prefers-reduced-motion: reduce)` support.
5. **Navigation Clarity (Priority #9)**: Desktop grouped sidebar (`Học tập`, `Thi đấu`, `Cá nhân`) + strictly 5-item mobile bottom bar with safe-area bottom clearance.

---

## 4. v4.0 Cyber Tech Palette & HUD Layer (Tailwind v4 `@theme`)
- **Default Theme**: Dark Cyber Navy (`#050a18` canvas, `#0b1328` card, `#111b36` subtle, `rgba(11,19,40,0.72)` glass panels, `rgba(34,211,238,0.14)` cyan borders); Light Tech-Grid fallback (`#eef3fb` canvas, `rgba(14,116,144,0.16)` borders).
- **Emerald → Neon Teal Ramp**: `50 #effefb`, `100 #c8fff4`, `200 #91ffe9`, `300 #52f7dc`, `400 #1de9c6`, `500 #05cfae`, `600 #00a68f`, `700 #038474`, `800 #08695e`, `900 #0c574e`, `950 #003532`.
- **Slate → Navy Tech Ramp**: `50 #f3f6fc`, `100 #e6ecf7`, `200 #cbd6ea`, `300 #a3b4d3`, `400 #7286ad`, `500 #51648c`, `600 #3d4d72`, `700 #2c3a5c`, `800 #1a2442`, `900 #0f1730`, `950 #070c1d`.
- **Cyber HUD Typography**: `--font-display: 'Space Grotesk', 'Be Vietnam Pro', system-ui, sans-serif` and `--font-hud: 'Orbitron', 'Space Grotesk', sans-serif` (restricted strictly to Latin wordmarks, timers, seeds, and numeric counters; Vietnamese copy uses `Be Vietnam Pro`).
- **HUD Utilities**: `.tech-grid-bg`, `.glass-panel`, `.neon-text`, `.neon-ring`, `.btn-neon`, `.cyber-input`, `.hud-corners`, `.scanline-overlay`.
