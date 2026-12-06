# QA master plan

- Run lint, typecheck, unit tests, build and Playwright in each implementation
  phase. Check lesson content and diagram references using the existing tests.
- Run desktop and 375px Chromium scenarios for the full journey, failed
  diagnosis, skipped assertion, repair, refresh, backup, reset and restore.
- Use axe, keyboard checks and an actual screen reader before broad release.
  Add Firefox, WebKit, Edge, Android and iOS results with device and version.
- Record resource budgets, reduced motion, offline behavior and low-end
  mobile performance on the actual release artifact.
- Inspect network traffic after placing synthetic markers into private
  input and import paths. Repeat with production analytics enabled and blocked.
- For new simulation states, test normal and invalid inputs, timing limits,
  restart, diagnosis and recovery. Keep simulation and content assertions aligned.
