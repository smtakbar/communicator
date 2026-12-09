# Communicator Design System

Product-focused, mobile-first (360 px baseline) UI specification for **Communicator** — an AI interview practice coach for Indian undergrads and graduates.

## 1. Design Principles
- **App-first launcher**: No marketing hero, no feature grid landing page. The home screen opens directly into the practice launcher with a primary CTA, streak/score strip, and mode cards.
- **Task-focused & thumb-friendly**: One primary action per screen, minimum `48 px` tap targets (`--tap-min`), bottom navigation bar for primary tabs.
- **Calm coaching tone**: Plain, encouraging India-friendly English; feedback tells students what to do next, never judges them.
- **Zero external font or CDN overhead**: Fast system UI font stack for sub-3s loads on mid-range Android devices over 4G.
- **Accessible by default**: Light and dark mode via `prefers-color-scheme`, WCAG AA contrast ratios, clear `:focus-visible` rings, semantic landmarks.

## 2. Design Tokens (`src/styles/tokens.css`)
- **Accent**: Deep Coaching Teal (`#0F766E` light / `#14B8A6` dark) with high-contrast foreground ink (`#FFFFFF` light / `#042F2E` dark).
- **Surfaces**: `--bg-app`, `--bg-surface`, `--bg-subtle`, `--bg-elevated`.
- **Semantic Status**: `--status-good` (green), `--status-warn` (amber), `--status-bad` (red) with matching `*-soft` pill backgrounds.
- **Spacing**: 4 px scale (`--space-1` to `--space-8`).
- **Radii**: `--radius-sm` (8 px), `--radius-md` (12 px), `--radius-lg` (16 px), `--radius-full` (9999 px).

## 3. Shared Components (`src/components/`)
- `Button`: primary, secondary, ghost, danger; `48 px` min height, loading & disabled states.
- `Card`: surface container with optional interactive hover state.
- `Modal`: bottom-sheet on mobile (`< 520 px`), centered dialog on wider viewports.
- `Toast`: polite live-region status banner above bottom nav.
- `ProgressBar`: accessible `progressbar` with smooth width transition.
- `EmptyState`: consistent zero-data prompt with icon, title, guidance, and optional action.
- `BottomNav`: 4-tab mobile navigation (`Home`, `Practice`, `Progress`, `Help`).

## 4. Screens
- **Home**: Practice launcher with primary CTA, 3-tile summary strip (Last score, Streak, Daily topic), and registry-driven mode cards.
- **Practice**: Distraction-free voice room (question card, recording state badge, live audio meter, timer, quieter secondary controls).
- **Report**: 10-second scannable headline score + top 3 fixes, metric cards (pace, fillers, pauses), expandable rubric details, highlighted transcript, and in-memory audio playback.
- **Progress**: IndexedDB session history rendered as trend charts (no dense tables).
- **Help**: Registry-generated list of all active features/buttons, FAQ, and tour relaunch.
