# Structure — Graveyard Habits

```
graveyard-habits/
  LICENSE                     MIT
  README.md                   Project description, how to run, Kiro usage
  .gitignore                  node_modules, dist, .env — never .kiro/
  package.json                dev / build / preview / test scripts
  index.html                  Title "Graveyard Habits", dark background
  vite.config.ts              Vite + Vitest config
  tsconfig.json               TypeScript strict
  .kiro/
    specs/graveyard-habits/
      requirements.md         User stories + acceptance criteria
      design.md               Architecture, data model, UI decisions
      tasks.md                Numbered build tasks, in order
    steering/
      product.md              What the product is / is not
      tech.md                 Stack and coding rules
      structure.md            This file
    hooks/
      README.md               Save hook status (active hook or why not)
  src/
    main.tsx                  Entry point
    App.tsx                   Shell: tabs, state, guide, footer
    styles.css                Palette, typography, layout, responsive
    lib/
      habits.ts               Pure domain logic
      habits.test.ts          Vitest tests (≥12)
      storage.ts              localStorage load/save/export/clear
    components/
      Garden.tsx              Tombstone grid
      Tombstone.tsx           One tombstone card
      TodayList.tsx           Today's check-in list
      StatsView.tsx           Weekly stats
      AddHabitForm.tsx        Name + icon + colour form
      GhostGuide.tsx          First-run ghost guide
```

## Conventions

- The `/.kiro` directory stays at the repo root and is committed. It is
  evidence of the spec-driven Kiro workflow for the judges.
- The demo video shows the spec, a hook, or steering docs on screen.
- The public repo contains no secrets of any kind.
