# Graveyard Habits 👻

A habit tracker disguised as a haunted graveyard garden. Each habit is a
tombstone. A daily check-in raises a small ghost above it. Long streaks grow
the garden; missed days wilt the plants. The state of the garden shows your
streaks at a glance — no numbers to read.

Built for **Kiroween 2026** (Devpost, Costume Contest) with **Kiro**.

## How it works

- **Add a habit** (up to 8): name, one of 12 icons, a tombstone colour.
- **Check in daily**: one tap per habit per day. A second tap the same day
  doesn't count twice. You can undo today's check-in only.
- **Streaks**: counted from consecutive local days. Miss a day and the
  streak honestly breaks.
- **The garden**: ghosts rise one level per 7 days of streak (max 3).
  Plants sprout (1–6 days), bloom (7–29), and the garden fills with
  fireflies at 30+. Miss a day and the plants wilt.
- **Stats**: check-ins in the last 7 days, longest streak per habit, and
  active-day percentage this week.
- **Your data stays yours**: everything is stored in your browser's
  localStorage. No account, no backend, no API keys. Export as JSON or
  clear it all whenever you like.
- **Ghost guide**: a small ghost shows new users around, and empty states
  and errors are funny but always tell you the next step.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build
npm run test     # Vitest unit tests
npm run preview  # preview the production build
```

## Built with Kiro

This project was built spec-driven with Kiro:

- **Specs** in `/.kiro/specs/graveyard-habits/` — requirements, design, and
  numbered tasks, worked through in order.
- **Steering** in `/.kiro/steering/` — product, tech, and structure docs
  that kept the build consistent.
- **Hooks** in `/.kiro/hooks/` — see the README there for the real status.

The `/.kiro` directory is committed at the repo root on purpose — it is
part of the submission.

## License

MIT — see `LICENSE`.
