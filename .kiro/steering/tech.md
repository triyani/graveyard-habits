# Tech — Graveyard Habits

## Stack

- Vite + React + TypeScript (strict mode).
- Plain CSS in one stylesheet; no CSS framework, no component library.
- Vitest for unit tests.
- No backend, no database, no network calls, no paid APIs, no API keys.
  The repo must pass a grep for `api_key`, `API_KEY`, `sk-`, and similar
  patterns returning nothing.

## Rules

- Dates are always local device dates in `YYYY-MM-DD` format. Never use
  `toISOString()` for day logic — it is UTC and shifts the day near
  midnight. Build local dates from local year/month/day.
- Streaks are computed from stored check-in dates only. Never store a
  separate streak counter.
- All domain logic lives in pure functions in `src/lib/habits.ts` — no DOM,
  no localStorage in that file — so it is unit-testable.
- Only `src/lib/storage.ts` touches localStorage, under the single key
  `graveyard-habits:v1`.
- Components are small and single-purpose; the App shell owns state.
- Naming: files `PascalCase.tsx` for components, `camelCase.ts` for libs,
  CSS classes in kebab-case prefixed by component (`garden-`, `tomb-`,
  `today-`, `stats-`).
- Buttons are at least 44px tall. Colour is never the only signal for a
  state — always pair it with text or a number.
- Respect `prefers-reduced-motion` for all animations.
