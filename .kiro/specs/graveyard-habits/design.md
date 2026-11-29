# Design — Graveyard Habits

## Overview

A single-page Vite + React + TypeScript app. No router, no backend, no
external services. State lives in React, persistence in localStorage, all
date logic in pure functions so it is unit-testable. Styling is plain CSS
(one stylesheet), no CSS framework, to keep the build small and the design
fully under our control.

## Architecture

```
src/
  main.tsx            Entry point, mounts <App />.
  App.tsx             Shell: header, view tabs (Garden / Today / Stats),
                      add-habit form, ghost guide, footer.
  lib/habits.ts       Pure domain logic: types, local dates, streaks,
                      garden stages, stats, habit operations.
  lib/habits.test.ts  Vitest unit tests (≥12) for the domain logic.
  lib/storage.ts      localStorage load/save, export JSON, clear, format guard.
  components/
    Garden.tsx        Tombstone grid, ghost levels, plants/fireflies.
    Tombstone.tsx     One habit's tombstone card.
    TodayList.tsx     Today's check-in list.
    StatsView.tsx     Weekly stats.
    AddHabitForm.tsx  Name + icon picker (12) + colour picker.
    GhostGuide.tsx    First-run ghost guide overlay (dismissable).
  styles.css          Palette, typography, layout, responsive rules.
```

State flow: `App` holds `habits` in `useState`, loaded once from storage;
every mutation goes through `lib/habits.ts` pure helpers and then persists
via `lib/storage.ts`. No component talks to localStorage directly.

## Data model

```ts
type Habit = {
  id: string;          // crypto.randomUUID() with a fallback
  name: string;        // 1–40 chars
  icon: string;        // one of 12 icon keys
  color: string;       // tombstone colour, one of 6 palette colours
  createdAt: string;   // local date "YYYY-MM-DD"
  checkIns: string[];  // unique, sorted local dates "YYYY-MM-DD"
  archived: boolean;
};
```

## Key logic

- **Local date:** build `YYYY-MM-DD` from the device's local year/month/day
  (never `toISOString()`, which is UTC and shifts the day near midnight).
- **Streak:** walk backwards from today: if today is checked in, count it;
  then count consecutive days backwards; stop at the first missing day.
  If today is unchecked, start from yesterday. A missing yesterday means
  streak 0 (or 1 if today is checked in).
- **Garden stage (derived from current streak):** 0 after a missed day =
  `wilted`; 1–6 = `sprout`; 7–29 = `blooming`; 30+ = `full` (fireflies).
- **Ghost level:** `min(3, floor(streak / 7))` — 0 below 7 days, 1 at 7, 2 at
  14, 3 at 21+.
- **Stats:** total check-ins with dates in the last 7 days; longest streak
  per habit (longest consecutive run in its check-in list); active-day
  percentage = days with ≥1 check-in in the last 7 days, divided by 7.
- **Missed day:** a calendar date between `createdAt` and today (exclusive
  of today) with no check-in. The garden shows wilted when the current
  streak is 0 and at least one day has passed since creation.
- **Storage:** key `graveyard-habits:v1`, value `{ version: 1, habits: Habit[] }`.
  Parse failures show a non-destructive warning with a reset offer.

## UI decisions

- **Palette:** near-black `#12100e` background, moss green `#1e3326`,
  faded purple `#2b2140`, candle orange `#e67e22` (accents / glow),
  bone cream `#ede6d6` (text), ghost white `#f5f5f0`, Santa red `#c0392b`
  (small accents only).
- **Typography:** gothic-style display font for headings (system serif
  fallback stack so the app works offline — no webfont download),
  system sans-serif for body. Headings stay readable: no thin decorative
  fonts for body text.
- **Layout:** header with title + subtitle; tab bar (Garden / Today /
  Stats); main content area; footer with Export / Clear data. Garden is a
  responsive grid (1 column at 360px, 2–3 at 768px, 3–4 at 1280px).
- **Tombstone card:** rounded-top stone shape in the habit colour, icon and
  name carved on it, streak number below, ghost floating above at a height
  set by ghost level, plants at its base set by garden stage.
- **Ghost guide:** a small ghost speech bubble anchored near the add-habit
  button on first run (no habits yet), then near the first check-in button;
  "Got it, boo!" dismisses it; stored in localStorage so it does not
  reappear (`graveyard-habits:guide-seen`).
- **Motion:** gentle ghost float (CSS animation), fireflies drift; all
  animation respects `prefers-reduced-motion`.
- **Accessibility:** buttons ≥44px, `aria-label`s on icon-only controls,
  visible focus outlines, colour is never the only signal (streak numbers
  and labels accompany every visual state).

## Kiro workflow evidence

- `/.kiro/specs/graveyard-habits/` — this spec (requirements, design,
  tasks), the source of truth for the build.
- `/.kiro/steering/` — product, tech, and structure steering docs.
- `/.kiro/hooks/` — a hook that runs formatting and related unit tests on
  save, if the Kiro CLI supports it in this environment; if it does not,
  the reason is documented there instead of claiming a hook that does not
  exist.
- No API keys exist anywhere in the repo; verified with a grep before
  submission.

## Testing strategy

- Vitest unit tests for `lib/habits.ts`: streak (today checked / today
  unchecked / broken by a missed day / empty), double check-in idempotence,
  cancel-today-only, garden stage boundaries (0, 1, 6, 7, 29, 30), ghost
  level boundaries (0, 7, 14, 21), longest streak, weekly stats.
- `npm run build` must pass (TypeScript strict + Vite production build).
- Manual acceptance pass against the spec's Chapter 8 checklist, including
  refresh persistence and 360px / 1280px layout checks.
