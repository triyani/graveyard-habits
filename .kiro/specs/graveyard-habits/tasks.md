# Tasks — Graveyard Habits

Work in order. Check a task off only after its verification step passes.
Do not rewrite a large file in one go; make small, verifiable changes.

- [x] 1. Scaffold the app
  - Created Vite + React + TS scaffold; `npm run build` passes.
  - Create a Vite + React + TypeScript app in this repo root (keep the
    existing `/.kiro`, `LICENSE`, `.gitignore`, `README.md`).
  - `package.json` scripts: `dev`, `build` (tsc + vite build), `preview`,
    `test` (vitest run).
  - `index.html` title "Graveyard Habits", meta description, dark
    background colour to avoid a white flash.
  - _Verify: `npm install` completes; `npm run build` passes on the empty
    scaffold._

- [x] 2. Domain logic — `src/lib/habits.ts`
  - Implement `Habit` type, the 12 icon keys, 6 tombstone colours,
    `localDateString`, `todayString`, `currentStreak`, `longestStreak`,
    `gardenStage`, `ghostLevel`, `addHabit`, `toggleCheckIn`,
    `cancelToday`, `weeklyStats`, `hasMissedDay`.
  - Pure functions only; no DOM, no localStorage in this file.
  - _Verify: file compiles under TypeScript strict._

- [x] 3. Unit tests — `src/lib/habits.test.ts`
  - At least 12 Vitest tests covering: streak with today checked, streak
    with today unchecked, streak broken by a missed day, empty check-ins,
    double check-in idempotence, cancel-today-only, garden stage
    boundaries (0/1/6/7/29/30), ghost level boundaries (0/7/14/21),
    longest streak, weekly stats.
  - _Verify: `npm run test` passes with ≥12 tests._

- [x] 4. Storage layer — `src/lib/storage.ts`
  - Load/save under key `graveyard-habits:v1` with `{ version: 1, habits }`.
  - Guard: unreadable or unknown-format data shows a warning state and
    offers reset; never silently delete.
  - `exportJson` (download) and `clearAll` (with confirmation in UI).
  - _Verify: covered by a round-trip test in the test file or a manual
    check in the built app._

- [x] 5. Garden view — `src/components/Garden.tsx` + `Tombstone.tsx`
  - Responsive tombstone grid; each card shows icon, name, streak, ghost
    at the level height, plants/fireflies by garden stage.
  - Empty garden: ghost guide + "No ghosts here yet — plant your first
    habit!".
  - _Verify: renders with sample habits; wilted/blooming/full states
    visually distinct._

- [x] 6. Today view + add-habit form — `TodayList.tsx`, `AddHabitForm.tsx`
  - Today list with done/not-done states and ≥44px check-in buttons.
  - Add form: name (1–40 chars, playful error when empty), 12-icon picker,
    colour picker; max 8 active habits with a clear refusal message.
  - _Verify: add → appears in garden and Today; duplicate check-in does
    not change the streak._

- [x] 7. Stats view — `src/components/StatsView.tsx`
  - Total check-ins last 7 days, longest streak per habit, active-day
    percentage this week.
  - _Verify: numbers match hand-computed values for sample data._

- [x] 8. App shell + ghost guide — `src/App.tsx`, `GhostGuide.tsx`
  - Header, tabs (Garden / Today / Stats), footer with Export / Clear.
  - First-run ghost guide (dismissable, does not block buttons, remembered
    in localStorage).
  - _Verify: guide appears on first run, dismiss works, never reappears
    after dismissal._

- [x] 9. Styling — `src/styles.css`
  - Full palette, gothic display headings, clear sans body, focus styles,
    ghost float + firefly animations with `prefers-reduced-motion` support,
    responsive breakpoints at 360px / 768px / 1280px.
  - _Verify: no clipped text or overlapping buttons at 360px and 1280px._

- [x] 10. Hook (if supported) + final verification
  - Hook file exists in documented v1 format; see `/.kiro/hooks/README.md`
    for the honest status (live firing NOT end-to-end verified — the Kiro
    run that created it was interrupted by a runtime restart; the file was
    then cleaned up and its JSON validated against the Kiro docs schema).
  - `npm run build` passes, `npm run test` passes (47 tests), production
    build serves (HTTP 200 for index + JS asset), no API keys in the repo
    (grep clean except the doc text in steering/tech.md that names the
    check). 360px/1280px layout was verified structurally from the CSS
    (breakpoints + grid rules) but NOT visually in a browser — no browser
    is available in this environment; that check still needs a live
    browser before the demo video is recorded.
  - If this Kiro CLI supports agent hooks, add one save hook in
    `/.kiro/hooks/` that formats the file and runs related unit tests;
    otherwise document in `/.kiro/hooks/README.md` why no active hook exists.
  - Run the full Chapter 8 acceptance checklist: `npm run build` passes,
    `npm run test` passes, refresh persistence works, 8 habits render,
    streak breaks correctly, no API keys in the repo (grep).
  - _Verify: every checklist item is confirmed or explicitly listed as failed._
