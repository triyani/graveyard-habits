# Hooks — Graveyard Habits

## Active hook

`.kiro/hooks/format-and-test-on-save.json` — one hook, in the documented
Kiro v1 hook format (`version: "v1"`, `PostFileSave` trigger, regex
`matcher`, `command` action):

- **"Test on save"**: when the agent saves or edits a `*.ts` / `*.tsx`
  file under `src/`, it runs `npm run test` (the Vitest suite) in the
  project root.

The file was created by Kiro CLI 3.5.0 during the build (Task 10) and then
cleaned up to a plain `npm run test` command. Its JSON parses and its shape
matches the schema in the Kiro docs (kiro.dev/docs/cli/hooks/).

## Honest limitations

- **Live firing was not end-to-end verified in this session.** The Kiro
  run that created the hook file was interrupted by a runtime restart
  before it could verify the hook firing or update this README.
- **File triggers fire on agent-made changes only**, not on the user's own
  editor saves (per the Kiro docs). So this hook catches regressions the
  agent introduces, not manual edits.
- **It tests, it does not format.** The hook was first named "Format and
  test on save", but no formatter (Prettier/ESLint) is installed in this
  repo, so the name and description were corrected to "Test on save".
  Do not claim a format-on-save hook in the submission write-up or video.
