# Moving time forward in browser tests

**What:** A review is "due" a day after the lesson. A test cannot wait a day, so Playwright can fake the browser's clock: `await page.clock.setFixedTime(timestamp)` makes `Date.now()` and `new Date()` return that moment on every later page load.

**Why we use it:** The app reads time through `new Date()` (the store gets `now: () => new Date()`), so a test can move one day forward without a code change, a debug switch or a changed database. The code under test is the code that ships.

**How it works here:**

- `e2e/review.mjs` finishes the demo lesson, reads `Date.now()` from the page, calls `page.clock.setFixedTime(finishedAt + 25 hours)` and reloads. Home then shows "3 due for review".
- `setFixedTime` fakes only the date. Timers (`setTimeout`) keep running at normal speed, so animations and waits still work. To move time and run timers, use `page.clock.install()` and `fastForward()` instead; we do not need that yet.
- The fake time lasts for the page. A new page or browser starts on the real clock.

**Where:** `apps/app/e2e/review.mjs`. Rule: Phase 4 e2e scripts move time with `page.clock`, never with a code change (`plan.md` section 6, Phase 4 rules).
