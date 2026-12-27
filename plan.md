# Daily Chunk: implementation plan

Status: **decisions confirmed, phase 0 next.** Progress per step: [`docs/progress.md`](docs/progress.md).

## 1. What we are building

A mobile-first vocabulary trainer. **v1: learn German, with Russian or English as the native language.** Built so more languages can be added later (see section 2a). The user types or dictates the words they met today; the app normalises them (dictionary form, article, plural, translation), the user confirms, and the app builds a 6-task lesson from them. Words then go into spaced repetition (1, 3, 7, 14, 21 days). Every 5th lesson unlocks a "Boss round" test. A tutor character ("Chunk") speaks in short, dry one-liners.

Look: "Arcade Night": dark only, scanline ground, square corners, hard pink offset shadows, Russo One / Handjet / IBM Plex Sans. Full visual spec: [`DESIGN.md`](DESIGN.md).

### Sources (copied into `design/`)

| Source                                                      | Link                                                                 | Local copy                                                                              |
| ----------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Screens canvas "Daily Chunk Mobile" (20 artboards, 390×844) | https://claude.ai/code/artifact/612f1a57-16a0-467d-87a6-6097f560f8d7 | `design/screens/*.dc.html`, `design/screens/canvas.json`                                |
| Design system                                               | https://claude.ai/artifact/WPoD6RE9v815a6kdYTLzX8                    | `design/system/README.md`, `design/system/tokens.json`, `design/system/components/*.md` |
| Design spec (single source of truth for visuals)            | —                                                                    | [`DESIGN.md`](DESIGN.md), built from the design system above                            |

**How to use each source:**

- **Canvas = logic and content.** Which screens exist, what is on each one, the flow between them, navigation structure, copy, demo data, interactive behaviour (the `<script data-dc-script>` blocks).
- **`DESIGN.md` = how it looks.** Colours, type scale, spacing (rem), radii, shadows, sizes, breakpoints, motion, the shadcn token mapping, component styling, icon style, accessibility rules. `design/system/` is the original reference it was built from.
- When they disagree: _what_ is shown → canvas; _how_ it looks → `DESIGN.md`. Known conflicts are in section 3.

## 2. Decisions (confirmed 2026-11-03, extended 2026-11-06)

v1 is for the owner's daily use and as a portfolio piece. Test device: Samsung A54 (Android). The same app also runs on web. No Play Store or iOS release in v1.

| #   | Decision                   | Choice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | App stack                  | **Expo (React Native) + TypeScript + Expo Router**. One app for Android, iOS and web (`react-native-web`). **SDK 58** (`expo ~58.0.23`, React Native 0.88.1, React 19.3.0), chosen in step 0.2 on 2026-11-06. Why: it is the newest SDK, and the Expo Go on the Play Store opens it, so any developer can test on a phone without sideloading. History: SDK 56 failed `expo-doctor` (Hermes V1 memory regression with `react-native-reanimated`, fixed in 57: [changelog](https://expo.dev/changelog/sdk-57)); the owner moved to 57, then to 58. Not confirmed officially with the next libraries: React Native Reusables' example app runs SDK 56 + NativeWind ^4.2.2 ([package.json](https://github.com/founded-labs/react-native-reusables/blob/main/apps/showcase/package.json)); NativeWind 4.2.7 (Tailwind 3 only) has no official SDK list, and its peer needs (`react-native-reanimated >=3.6.2`, Tailwind 3) are met on paper. Step 0.3 verifies it; if it blocks, the fallback is SDK 57 with the Expo Go 57 APK. Storybook `@storybook/react-native-web-vite` 10.6.6 accepts `react-native-web` ^0.19-0.21 (SDK 58 uses ~0.21.0).                                                                                                                                                                                                                         |
| D2  | Styling                    | **React Native Reusables (shadcn port) on NativeWind v4 (Tailwind 3.4)**, exactly as DESIGN.md §10. All lengths in rem, `1rem = 16px`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| D3  | State / data               | Zustand for UI state. **Offline-first**: words, lessons and SRS in `expo-sqlite` through **Drizzle ORM** (typed schema, generated migrations). Web support is checked in step 0.4; fallback is IndexedDB on web behind the same `core` interface. Local-only until sign-in exists; then sync to Supabase, each row has `updatedAt`, newest change wins. Web check 0.4: passed, but web needs COOP/COEP headers and an async warm-up before Drizzle's sync driver (see `docs/learn/storage-on-web.md`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| D4  | Backend                    | **Supabase**: Postgres, row-level security, Edge Functions. Config in `supabase/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| D4a | AI                         | **Gemini API**, called only from Edge Functions; key stored as a Supabase secret. Flash for normalising and checking, Flash for stories too (switch to Pro only if stories read badly). `packages/core` defines the request/response types, so the provider can be swapped.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D5  | Auth                       | **Every user has a profile (owner, 2026-12-27).** There is no guest mode: to use the app a person signs in with Google (through Supabase, PKCE), and the profile is created from that account; until sign-in is built (step 5.3) the app runs on a local placeholder profile with an editable name, and the email shows `[Your email]`. Data stays offline-first in local SQLite and syncs to Postgres after sign-in. **Sessions (decided 2026-12-27):** phone keeps tokens in `expo-secure-store` and talks to Supabase directly; web uses an httpOnly, `Secure`, `SameSite=Lax` cookie set by our own server routes (EAS Hosting), so JavaScript never sees the token; web calls to Supabase and the AI functions go through those routes (CSRF: origin check). One small auth module hides which path runs. Every AI function checks the login and rate-limits per user; the Gemini key and the service-role key live only in Supabase secrets. Account deletion in the app and a privacy policy come before any store release. The extension always needs sign-in.                                                                                                                                                                                                                                                                                                |
| D6  | Logo                       | Direction **B, Sheriff badge**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| D7  | App name                   | **Daily Chunk**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| D8  | Languages                  | Target German; native Russian, English. App language follows native by default.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| D9  | Repo                       | **Monorepo: npm workspaces + Nx** (Nx as task runner only, no `@nx/expo` plugin). Internal packages export TypeScript source (section 2b).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| D10 | Component workshop         | **Storybook for web** (`@storybook/react-native-web-vite`). Every component and every screen has a story. No on-device Storybook.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D11 | Tests                      | **One suite: Vitest.** Stories run as browser tests via the Storybook Vitest addon (interactions + accessibility). `packages/core` logic uses plain Vitest; coverage floor 80% for `core`. Fallback to Jest if the addon can't run the React Native web setup. No visual snapshots for now.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D12 | Audio                      | TTS: device voices (`expo-speech`) first; Gemini TTS for story audio in phase 6, cached per lesson. Pronunciation: recording → Edge Function → Gemini returns transcript, score, words to fix (mocked until the backend exists). Dictation: `expo-speech-recognition` (German), Web Speech API on web.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| D13 | Browser extension          | After the core loop. **WXT** + small React popup in `apps/extension`. Saves the selected word, its sentence and the page link to today's list; the app shows them on Home to confirm. Requires sign-in.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| D14 | Hosting and deploys        | **EAS** (Expo Application Services): Hosting for web, Build for the Android APK, Update for over-the-air JS updates. The web app goes to EAS Hosting; Storybook from `main` goes to GitHub Pages (step 3.14). Supabase deploys from `main` (backend phase). Extension zip uploaded by hand later. Details in section 2c.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| D15 | Running on the phone       | Expo Go until a native library is needed (dictation on Home), then a development build.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| D16 | UI strings                 | **i18next + react-i18next** in `packages/i18n` (EN/RU, incl. Russian plural forms), `expo-localization` for the device language.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D17 | Mocks                      | `src/mocks/` uses the real `packages/core` types, one file per feature (`words.ts`, `lesson.ts`, `stats.ts`…), RU and EN copy inside each object.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D18 | Edge Function import proof | Moved from phase 0 to step 5.1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| D19 | Local backend              | The backend runs locally with the **Supabase CLI** (`npx supabase start`), which creates its own Docker containers, so Docker Desktop must be installed from phase 5 on; or in a Supabase cloud project. Decided in step 5.1. The app itself never runs in Docker: `npm start` on the laptop.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| D20 | Level and goals            | Decided 2026-11-23 with the owner. The profile holds `level` (CEFR A1–C2) and `weakSkills` (speaking, writing, listening, reading), asked once in onboarding (a new screen, phase 4; defaults B2, C1, none until then). One level per lesson, stored on the lesson (`lesson.level`); changing the level affects only new lessons. Words keep their own CEFR tag from the AI; a lesson is never split by word level, and the text level follows the profile, not the words. The system chooses the level; the user can nudge it one step easier or harder on the lesson overview, never any level. Later (needs lesson history): suggest harder after quizzes at 80% or better (owner, 2026-11-23), easier after two weak quizzes in a row. Weak skills weight the tasks toward output (Read aloud, writing), not away from reading. Repeating a lesson's words at another level is a replay (phase 4), not a new lesson with full XP. Every AI request carries `{ targetLanguage, nativeLanguage, level, weakSkills }`. Texts and quizzes (2026-11-25): the AI writes at the learner's level and may stretch up to two levels above it, never more (`highestTextLevel`: A1 gets up to B1, B2 up to C2); C1 and C2 learners get sophisticated vocabulary, idioms and colloquial phrases. The app checks the answer (`storyProblems`) and rejects it above the ceiling. |
| D21 | Words per lesson           | Decided 2026-11-23 with the owner, simplified 2026-11-24. A lesson takes at most **6 words**. Changed 2026-12-27 (owner, step 4.11): the limit is a profile setting `wordsPerLesson` (4, 6, 8 or 10; default 6), set in Settings; `startLesson` and `addWordsToLesson` take it as an argument. The Home field stops at the limit; `startLesson` takes at most that many words and only the room left in an open lesson; no splitting into several lessons. No daily limit; a short dry hint from Chunk after the second lesson of a day (phase 4). The Read section has one text with 5 multiple-choice questions; 4 of 5 (80%) counts toward moving up a level.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D22 | AI evaluation              | Decided 2026-12-27 with the owner. The AI is evaluated, not trusted. `packages/evals` holds eval cases per function: **normal** words, **messy** input (typos, wrong language, a sentence instead of a word, duplicates, empty, very long), **hostile** input (instructions inside a word list, requests to reveal the prompt, profanity, odd Unicode, HTML or JSON inside a word) and the owner's own graded words. Three layers: **rule checks** (schema, article matches the gender role, translation exists for the native language, story contains every lesson word, a gap sentence has exactly one gap), a **judge model** (a stronger model from a different provider than the generator, so it does not favour its own style; scores a short rubric and explains every score) and the **owner** as ground truth (the judge is trusted only after its scores agree with the owner's grades). CI runs rule checks on recorded answers (free, stable). A manual live eval command runs the real models and prints a report; it spends money, so it never runs automatically and the API keys exist only in that step. A prompt or model change must show its eval report before merge. User text is passed to the model as data, never as instructions. Real failures from the "this is wrong" button become permanent eval cases.                              |

## 2a. Languages: built to extend

v1 ships one target language (German) and two native languages (Russian, English). Nothing outside `packages/languages/` may hard-code German, Russian or English.

**Three separate language settings**

- `targetLanguage`: what you learn (v1: `de`)
- `nativeLanguage`: translations, hints, explanations (v1: `ru`, `en`)
- `appLanguage`: app interface strings (v1: `en`, `ru`; defaults to `nativeLanguage`)

**Language packs** (`packages/languages/<code>/`)

- _Target pack_ (`de`): grammatical genders and their articles (`masc` → der, `fem` → die, `neut` → das, `plural` → die … Pl.), which parts of speech show a gender chip, how a noun is displayed (article + capitalised noun), accepted typing alternatives (ae/oe/ue/ss → ä/ö/ü/ß), TTS voice options, grammar-tip rules used in feedback (e.g. an + dem = am).
- _Native pack_ (`ru`, `en`): name. No font needs: every font covers Latin and Cyrillic (DESIGN.md §5.1).
- _UI strings_ (`packages/i18n/en.json`, `ru.json`): every visible string, including Chunk's lines (EN and RU versions of each).

**What this changes in the design**

- Article colour tokens stay as designed, but code uses them through **semantic gender roles** (`gender-masc`, `gender-fem`, `gender-neut`, `gender-plural`). The German pack maps them to der/die/das. A future language with 2 genders (French, Spanish) uses only masc/fem; one with none (English) hides the chip. Always show the article word with the colour, as the design system requires.
- Task 6 "RU → DE" becomes **"native → target"**, labelled from the pair (`RU → DE`, `EN → DE`).
- The Account rows "Native language" and "German level" become "Native language" and "<target> level"; Settings gets "App language".
- Word data stores translations per native language (`translations: { ru: "вокзал", en: "station" }`), so switching native language doesn't lose words.
- The AI backend (Edge Functions) takes `{ targetLanguage, nativeLanguage }` on every call (normalise, story, gap fill, translation check, pronunciation).
- Mocks: keep the Russian demo copy from the canvas and add an English twin for each screen.

**Adding a language later** = add a pack + UI strings + backend prompt support. No screen changes.

## 2b. Repo layout

```
apps/app/            Expo app (Android, iOS, web) + Storybook (.storybook/)
apps/extension/      WXT browser extension (after the core loop)
packages/core/       domain types, SRS scheduler, lesson generator, AI request/response types
packages/languages/  language packs: de/ (target rules), ru/, en/ (native)
packages/i18n/       EN / RU UI strings, incl. Chunk's lines
packages/evals/      AI evaluation: cases, rule checks, judge, reports (backend phase, D22)
supabase/            migrations, Edge Functions (backend phase)
docs/learn/          short notes per topic
docs/evals/          AI eval reports per function and date (backend phase)
docs/progress.md     step status and results (written by the agent)
```

Inside `apps/app/`: `app/` (routes), `global.css`, `tailwind.config.js`, `src/theme/`, `src/components/ui/`, `src/components/`, `src/features/`, `src/mocks/`.

**Sharing code without "invisible types":**

- Each package's `package.json` points `exports` at its TypeScript source (`"exports": { ".": "./src/index.ts" }`). No build step for packages.
- Every consumer lists what it imports (`"@daily-chunk/core": "*"`).
- One `tsconfig.base.json` at the root, extended by every project. No hand-written `paths` aliases.
- `nx run-many -t typecheck` runs `tsc --noEmit` everywhere, locally and in CI.
- Edge Functions run on Deno and import shared packages through an import map pointing at `packages/*/src` (proved in step 5.1).

## 2c. CI / CD

**CI (GitHub Actions, every PR, merge blocked until green):** four parallel jobs in `.github/workflows/ci.yml` (`format`, `lint-typecheck`, `test`, `build`), sharing the setup action `.github/actions/setup`. Checks go through `nx affected`. Changed 2026-11-09 from one job: separate jobs show in the PR exactly what failed, run in parallel on their own machines, and one failure no longer hides the others.

- `prettier --check`
- `lint`, including the design rule (no hex / px under `src/`, DESIGN.md §10.4; from step 1.1)
- `typecheck`
- `test` (Vitest: stories + core logic, 80% coverage floor on `core`)
- meta check: every component has a `.meta.ts`, every token it names exists (from step 1.1)
- `expo export --platform web`
- backend phase: migrations checked against a local Supabase

**Branch protection on `main`:** PR required, CI green required, no approval required (the owner can't approve their own PR), no direct pushes, no force pushes, no deletion, rules apply to admins too. **Applied 2026-11-06** without the CI check; step 0.6 adds the four CI jobs (`format`, `lint-typecheck`, `test`, `build`) as required checks. Deploy jobs are never required.

**CD:** deploys are jobs in `ci.yml` with `needs:` on the four check jobs. Changed 2026-11-09 (was a separate `storybook.yml`, then a `workflow_run` workflow). Why:

- A deploy must start only when every check is green, so hosting capacity is never spent on code that fails. A separate workflow starts at the same time as CI and does not wait for it.
- `workflow_run` could wait for CI, but it runs only from the file on `main` (so it cannot be tested on the PR), and GitHub's security guidance warns against giving it secrets while it builds pull request code.
- `needs:` is simpler, shows the whole flow on one page, and is testable on the PR itself.
- Security rules for every deploy job: run only for pushes to `main` and for PRs from this repository (never forks); the secret is given only to the steps that need it, never to install or build steps that run PR code; permissions are `contents: read` plus `pull-requests: write` only on the job that comments. The one exception is `deploy-storybook` (GitHub Pages), which needs `pages: write` and `id-token: write`, uses no secret and runs no repository code.

- Design phase: Storybook preview link per PR (EAS Hosting) or, on fallback, Storybook from `main` on GitHub Pages
- After the design phase: web app preview link per PR, production web on merge to `main` (EAS Hosting); Storybook from `main` on GitHub Pages
- Android: every merge to `main` publishes an EAS Update. A new APK (EAS Build, internal distribution) only when a native library is added or Expo is upgraded; the PR says so.
- Supabase: migrations + Edge Functions deploy from `main` once the backend phase starts

## 2d. How we work

### Roles

- **Owner**: answers questions, checks results, says "open the PRs", always merges.
- **Agent**: builds one step at a time, verifies it, records results in `docs/progress.md`. **Never commits, pushes, opens PRs or merges unless the owner says so in chat.** Every step stops for the owner's review first.

### Running a phase with `/loop`

The owner starts a phase with `/loop run plan.md phase <N>`. Every loop iteration does exactly this:

1. **Read** `CLAUDE.md`, this file, `docs/progress.md`, and the memory index. Read `DESIGN.md` before any UI step.
2. **Pick** the first step of phase N in section 6 whose status in `docs/progress.md` is `TODO` and whose `Depends on` steps are all `DONE` (or `WAITING-OWNER` if the step says that's enough). If no step can start: write the phase report (step 9) and end the loop.
3. **Branch** from the branch of the previous step in the phase (branches are stacked: 0.2 starts from 0.1's branch, which exists because the owner had 0.1 committed). The first step of a phase starts from `main`. Use the branch name in the step. If the previous step is `WAITING-REVIEW` (uncommitted), don't start: end the loop.
4. **Set** the step to `IN-PROGRESS` in `docs/progress.md`.
5. **Build** only what the step's `Scope` lists. Don't touch `Not in scope` items, open learning-task files, or `DESIGN.md`.
6. **Verify** every item in the step's `Done when` plus the Standard Done list below. Run each command and record the command and result (exit code, key output line, URL or file) under the step in `docs/progress.md`.
7. **Review**: start a reviewer subagent with a fresh context (`Agent`, general-purpose). Give it the step text, the diff (`git diff <base>...HEAD`) and this checklist: tests/lint/typecheck pass, and `npm run test:ci` (the same Ubuntu image as CI, needs Docker running) passes, because layout tests can pass on macOS and fail on CI; design rules and metas (CLAUDE.md); language rules and no hard-coded strings; no AI attribution; scope respected; every `Done when` item has evidence. Fix every finding, re-run verification (including `npm run test:ci`) until it passes, and record "review: N findings, all fixed".
8. **Stop for review. Do not commit.** Leave all changes (including `docs/progress.md`) uncommitted in the working tree on the step's branch. Set the step to `WAITING-REVIEW` (or `WAITING-OWNER` with the exact owner action) and end the loop with a short message: what changed, how to see the diff (`git status`, `git diff`), what to say next. **One step per loop run.**
9. **After the owner's OK** ("approved", "commit"): fix any review comments, commit with clear names (CLAUDE.md git rules), set the step to `DONE`, commit `docs/progress.md`. The owner then starts the next step with `/loop run plan.md phase <N>`.
10. **Phase report** when the phase has no startable step: add a "Phase N report" section to `docs/progress.md` with a table of steps, status, branch, and one line each; then a list "Owner actions" (in order) and "Questions". Then stop the loop.

**Stop rules (set the step to `BLOCKED`, write the question in `docs/progress.md` with 1–2 options and a recommendation, then go on to the next step that doesn't depend on it):**

- anything in CLAUDE.md "Stop and ask the user" (missing token, DESIGN.md conflict, rule that can't be followed)
- a `Done when` command still fails after 3 fix attempts
- a library or version can't do what the step needs
- the step needs the owner (login, secret, device check, push)

**Never (in loop mode):** commit before the owner's OK, push, open a PR, merge, change GitHub settings, change `DESIGN.md`, skip the reviewer, mark `DONE` without evidence, add AI attribution anywhere.

### Standard Done (applies to every step)

- `npm ci` exits 0 from a clean checkout of the branch
- `npx prettier --check .` exits 0
- `npx nx run-many -t lint typecheck test` exits 0 (only the targets that exist at that point)
- New components: meta + stories in the `CLAUDE.md` story pattern (`Default` with typed controls first, one story per state, `play` tests for role, label, state); meta check passes (from step 1.1)
- New concept first used → `docs/learn/<topic>.md` (what it is, why we use it, where it lives in the repo; ≤ 40 lines)
- Reviewer subagent run, all findings fixed
- `docs/progress.md` updated with evidence

### Step format (section 6)

Each step has: **Branch**, **Goal** (SMART: specific result, measurable by `Done when`, achievable in one branch, relevant to the phase, time-boxed to one loop iteration), **Depends on**, **Scope**, **Not in scope**, **Done when** (checkable commands or files), **Owner** (what the owner does or checks, if anything).

### Learning

- Concepts are explained in chat when they first come up, plus a short note in `docs/learn/<topic>.md` in the same branch.

### PRs

After a phase report, the owner reviews `docs/progress.md` and the branches. When the owner says "open the PRs", the agent pushes the stacked branches and opens one PR per step, in order, each based on the previous step's branch (the first on `main`). PR description: what changed and why, short. The owner merges in order; after each merge the agent retargets the next PR to `main` if GitHub didn't.

## 3. Design conflicts (canvas vs. design system)

Split rule: content/logic → canvas, visuals → `DESIGN.md`. "System" below means the original `design/system/` files.

| Topic                 | Kind    | System says                                                                                           | Canvas shows                                                                                                        | Use                                                                                                                                                                                                                           |
| --------------------- | ------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name                  | content | Daily Wort                                                                                            | Daily Chunk                                                                                                         | **Daily Chunk** (resolved: `design/system/` renamed)                                                                                                                                                                          |
| Navigation items      | content | Tabs WORDS · LEARN · REVIEW · ME                                                                      | Tabs HOME · LESSONS · SCORE · STATS + burger menu (Account, Lessons, Review, Word bank, Boss round, Settings, Help) | Canvas (resolved: `design/system/` updated)                                                                                                                                                                                   |
| Tab bar look          | visual  | 56px + safe area, labels pixel 22px / 2px spacing, active yellow, others `ink-muted`, badge pink fill | min 60px, labels 18px, active also has a 3px yellow inset top bar                                                   | System (keep the yellow top bar as the active marker: it doesn't contradict the system)                                                                                                                                       |
| Review (S10) mechanic | logic   | Swipe flashcards (right = knew, left = again)                                                         | der/die/das picker with interval feedback ("NEXT REVIEW IN 14 DAYS" / "BACK TO 1 DAY")                              | Canvas; swipe flashcards can come later as a second review mode                                                                                                                                                               |
| Home main CTA         | content | START LESSON                                                                                          | CHECK MY WORDS → Confirm (which has START LESSON)                                                                   | Canvas                                                                                                                                                                                                                        |
| Tutor quote box       | visual  | padding 24/14/14, text pixel 24/26                                                                    | padding 22/14/12, text 23px / 1.1                                                                                   | System                                                                                                                                                                                                                        |
| Section labels        | visual  | `label` 24px / 2px spacing                                                                            | 20–22px                                                                                                             | System type scale                                                                                                                                                                                                             |
| Flashcard audio       | visual  | 48px cyan-outline audio button in the card footer                                                     | LISTEN button under the card                                                                                        | **Resolved 2026-11-06:** canvas placement (under the card), secondary `Button` style                                                                                                                                          |
| Flashcard border      | visual  | 2px `line`                                                                                            | 2px `line` + `shadow-hard`                                                                                          | Same in both                                                                                                                                                                                                                  |
| Flashcard faces       | content | Front: chip + word. Back: plural, translation, example                                                | Same as the system                                                                                                  | **Owner, 2026-11-12 (step 1.8):** word side = the noun with its article in the gender colour (no chip), the plural with "(Pl.)" in muted text, the translation; sentence side = the German example and its native translation |
| Tablet / desktop      | visual  | Rail 240px, 720px lesson column, 1200px page, 12-col grid, display sizes grow                         | Not drawn                                                                                                           | System (phase 6)                                                                                                                                                                                                              |

Rule for building a screen: take the structure, copy and states from its `.dc.html`, then restyle every element with the matching token or component from `DESIGN.md`, not the inline px values in the canvas file.

## 4. Screens and routes

Expo Router file routes. Tab screens live in `app/(tabs)/`; the lesson flow is a stack in `app/lesson/`.

| Design file             | Canvas title                             | Route                | Interactive bits in the design                                                                                                 |
| ----------------------- | ---------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `Main.dc.html`          | S1 Home · Add words                      | `/(tabs)/index`      | textarea, dictate button, word count "MIN 3", "5 DUE FOR REVIEW" link, boss progress (5 segments)                              |
| `Confirm.dc.html`       | S2 Confirm words                         | `/confirm`           | editable rows (chip + word + forms + RU), plural-normalised notice (dashed orange)                                             |
| `Flashcards.dc.html`    | S3 Task 1 · Flashcards                   | `/lesson/flashcards` | tap to flip (front/back), LISTEN, AGAIN / KNEW IT                                                                              |
| `Listen.dc.html`        | S4 Task 2 · Listen & shadow              | `/lesson/listen`     | 2-step indicator, speed 0.75×, pause, record repeat                                                                            |
| `Read.dc.html`          | S5 Task 3 · Read the story               | `/lesson/read`       | one text, a Listen button, a show/hide translation button, tap an underlined word → popover card under the text, then the quiz |
| `Record.dc.html`        | S6 Task 4 · Read aloud                   | `/lesson/record`     | play recording, score 86%, retry-word chips, tutor verdict                                                                     |
| `GapFill.dc.html`       | S7 Task 5 · Gap fill                     | `/lesson/gap-fill`   | part A article pick (3 options), part B word pick (2×2), ✓/✗ states                                                            |
| `Translate.dc.html`     | S8 Task 6 · native → target (RU/EN → DE) | `/lesson/translate`  | textarea, voice answer, "USE:" chips, correction with diff                                                                     |
| `Done.dc.html`          | S9 Lesson done                           | `/lesson/done`       | 3 stat tiles (XP, streak, accuracy), tutor quote, words added to review                                                        |
| `Review.dc.html`        | S10 Review                               | `/review`            | der/die/das picker, feedback line, NEXT CARD                                                                                   |
| `WordBank.dc.html`      | S11 Word bank                            | `/word-bank`         | 4 counters, search, NEW/LEARNING/LEARNED tabs, article filter, 5-pip SRS stage                                                 |
| `Test.dc.html`          | S12 Boss round                           | `/boss`              | lives (3 hearts), score, 3-part stepper, sentence builder tiles (add/remove)                                                   |
| `Settings.dc.html`      | S13 Settings                             | `/settings`          | Chunk mode radio (Full/Mild/Quiet; removed, P4-9), digest time, word-of-the-moment switch, language & voice rows               |
| `Notifications.dc.html` | Push & home widgets                      | (native)             | 2 push templates, small widgets (word, streak), medium widget (today)                                                          |
| `Menu.dc.html`          | Burger menu (open)                       | drawer               | 312px drawer, dim overlay, profile row, 7 items with badges, log out, version                                                  |
| `Account.dc.html`       | My account                               | `/account`           | profile card, native language, level, daily goal radio (3/5/10/15), plan, export, recordings, delete account                   |
| `Lessons.dc.html`       | Tab · Lessons                            | `/(tabs)/lessons`    | today card (START ▶), past lessons list with score colour                                                                      |
| `Score.dc.html`         | Tab · Score                              | `/(tabs)/score`      | rank card, progress to next rank, 8-rank ladder, 3 badges                                                                      |
| `Stats.dc.html`         | Tab · Stats                              | `/(tabs)/stats`      | WEEK/MONTH tabs, bar chart, article accuracy bars, 3 summary tiles                                                             |
| `Logo.dc.html`          | Logo · 3 directions                      | —                    | reference only; build app icon + `Logo` component from direction B                                                             |

## 5. Component inventory

Each component ships with a meta and a story. Names match the design system where one exists. Components with real behaviour (dialogs, select, switch, toggle group, tabs) come from React Native Reusables into `src/components/ui/`; simple ones (button, text, chips, cards) are written by hand in the same style (owner's decision, step 1.6); DESIGN.md §9 maps each app component to its base and tokens. Every component ships a meta file next to it (`<Name>.meta.ts`, DESIGN.md §14).

**Primitives**

- `Screen`: scanline background, safe-area padding (`pt-screen-top px-gutter pb-screen-bottom`), optional tab bar slot
- `Text` with `variant` (the type scale in DESIGN.md §5.2)
- `GlitchTitle`: the display font with `3px 0 pink, -3px 0 cyan` text shadow
- `Icon`: inline SVGs (`react-native-svg` on phones, a plain `<svg>` on web): back, cross, check, play, pause, mic, speaker, pencil, menu, lock, home, book, trophy, chart. The menu icons (account, lessons, review, word bank, boss round, settings, help) and stop, search, flip, plus, heart are added in the step that first needs them
- `PressableFocus`: wraps every control with the 2px cyan focus ring + 48px minimum target

**Design-system components** (`design/system/components/*.md`)

- `Button`: primary (yellow, hard shadow, pressed = translate 4px + no shadow), secondary (cyan outline), ghost, danger outline (pink, used for AGAIN)
- `ArticleChip`: tag, plural (dashed), picker with answered states
- `WordCard`: flip card, front/back
- `LessonStepper`: N segments (6 for lessons, 5 for boss progress, 3 for boss parts) + label + XP
- `TutorQuote`: box with label tab on the border; variants start/pass/fail
- `GapFill`: sentence with blank + option grid; sentence-build variant
- `RecordButton`: 80px / 64px round, idle/recording/done
- `TabBar`: 4 tabs (canvas version); desktop rail in phase 6

**App components found in the screens**

- `TopBar` (back/close/menu + right label), `HeaderStats` (XP + streak), `LogoBadge`
- `SectionLabel` ("01 / ADD TODAY'S WORDS", pink)
- `ListGroup` + `ListRow` (2px `line` border, 52px rows, cyan value + ›)
- `StatTile` (filled yellow / cyan outline / pink outline)
- `SegmentedTabs` (WEEK/MONTH, NEW/LEARNING/LEARNED)
- `Switch` (square, 64×36), `OptionGrid` (daily goal); `RadioCard` dropped with Chunk mode (P4-9)
- `ProgressPips` (5 SRS pips), `BarChart`, `RankLadder`, `Drawer` (burger menu), `WordPopover` (Read screen)

## 6. Phases and steps

Every step follows section 2d (loop protocol, Standard Done). Status lives in `docs/progress.md`, not here.

### Phase 0: project setup

Phase goal: a monorepo where the Expo app runs on web and Android, styled with the DESIGN.md theme, with Storybook, Vitest, CI and a hosted Storybook, so phase 1 can build components story-first.

Phase done when: steps 0.1–0.7 are `DONE` (0.6 and 0.7 may be `WAITING-OWNER` until the owner acts), and the phase report is in `docs/progress.md`.

#### 0.1 Workspace and shared packages

- **Branch:** `chore/workspace`
- **Goal:** One `npm ci` installs the whole repo, and `nx run-many -t lint typecheck` passes for three empty shared packages.
- **Depends on:** —
- **Scope:** root `package.json` (`"private": true`, `"workspaces": ["apps/*", "packages/*"]`, `engines.node` ≥ 24), `.nvmrc` (24), `nx.json` (task runner only; cacheable `lint`, `typecheck`, `test`; no Nx plugins), `tsconfig.base.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `moduleResolution: "bundler"`), Prettier (`.prettierrc`; `.prettierignore` must list `DESIGN.md` and `design/`: they only change with the owner's approval, never by formatting), ESLint flat config (`eslint.config.mjs` with `typescript-eslint`), `packages/core`, `packages/languages`, `packages/i18n`: each with `package.json` (`name: @daily-chunk/<name>`, `exports: { ".": "./src/index.ts" }`, scripts `typecheck: tsc --noEmit`, `lint: eslint .`), `tsconfig.json` extending the base, `src/index.ts` with `export {};`. `.gitignore` covers `node_modules`, `dist`, `.nx`, `storybook-static`. `docs/learn/monorepo-workspaces-nx.md`.
- **Not in scope:** the Expo app, any domain types, i18next.
- **Done when:**
  - `npm ci` exits 0
  - `npx nx show projects` lists exactly `core`, `languages`, `i18n` (names may carry the `@daily-chunk/` prefix)
  - `npx nx run-many -t lint typecheck` exits 0 for all three
  - `npx prettier --check .` exits 0
  - `npx nx run-many -t typecheck` a second time reports the tasks as cached
- **Owner:** nothing.

#### 0.2 Expo app with Expo Router

- **Branch:** `chore/expo-app`
- **Goal:** `apps/app` is an Expo Router app on a pinned SDK that exports for web and Android and runs through Nx.
- **Depends on:** 0.1
- **Scope:**
  - Pick the SDK: the newest Expo SDK that **all** of these officially support: NativeWind v4 (Tailwind 3.4), React Native Reusables, `@storybook/react-native-web-vite`, and an Expo Go build for that SDK (the Play Store version only follows the newest SDK; older builds are APKs from expo-go-releases). Check each project's docs or release notes. If they don't agree on one SDK → `BLOCKED` with the options.
  - Create the app with `create-expo-app` (TypeScript template) in `apps/app`, name `@daily-chunk/app`; remove the template's example screens and assets; one route `app/index.tsx` showing a placeholder text; `app/_layout.tsx` with a `Stack`.
  - Monorepo setup per the Expo monorepo guide for that SDK (Metro config only if the guide needs it). `tsconfig.json` extends the root base.
  - Scripts: `start`, `web`, `android`, `typecheck`, `lint` (`eslint-config-expo` added to the flat config), `export:web` (`expo export --platform web`).
  - D1 in this file: add "SDK NN, React Native X.Y, React 19.x: chosen because …" (one line per library checked, with the doc link).
  - `docs/learn/expo-and-expo-router.md`.
- **Not in scope:** NativeWind, fonts, Storybook, storage, any `@daily-chunk/core` import in the app.
- **Done when:**
  - `npx expo-doctor` (in `apps/app`) reports no failed checks
  - `npx nx run-many -t lint typecheck` exits 0 for four projects
  - `npx nx run app:export:web` exits 0 and `apps/app/dist/index.html` exists
  - `npx expo export --platform android` (in `apps/app`) exits 0
  - the web dev server started in the background answers `curl -s -o /dev/null -w '%{http_code}' http://localhost:8081` with `200`; the server is stopped afterwards
  - D1 lists the pinned versions with reasons and links
- **Owner:** open the app in Expo Go on the A54 (`npx expo start` → scan the QR code) and see the placeholder.

#### 0.3 Theme: NativeWind, React Native Reusables, fonts

- **Branch:** `chore/theme-setup`
- **Goal:** The app renders DESIGN.md tokens (colours, fonts, rem spacing) on web and Android, and we know whether rem breakpoints work on native.
- **Depends on:** 0.2
- **Scope:**
  - NativeWind v4 + Tailwind 3.4 install and config per NativeWind docs for the pinned SDK (Babel, Metro, `nativewind-env.d.ts`), `inlineRem: 16`.
  - `apps/app/global.css` copied exactly from DESIGN.md §10.1; the theme part of `apps/app/tailwind.config.js` copied exactly from DESIGN.md §10.2; `components.json` per §10.3.
  - Fonts via `@expo-google-fonts` (the six faces in DESIGN.md §5.1) loaded in `app/_layout.tsx`; splash stays until fonts load.
  - A dev-only route `app/dev/theme-check.tsx` that shows `bg-background`, `bg-primary`, `text-foreground`, each font family once, a `p-gutter` box, and one element that changes at the first DESIGN.md §8 breakpoint. Only DESIGN.md classes; no hex or px.
  - Check DESIGN.md §15 Q1 (rem in `screens` on native): record the result and, if it fails, the proposed `tailwind.config.js` conversion in `docs/progress.md` as a question for the owner. Don't edit DESIGN.md.
  - `docs/learn/nativewind-and-tokens.md`.
- **Not in scope:** components in `src/components/`, `Text` variants, lint design rule, HardShadow, scanlines.
- **Done when:**
  - `grep -rnE '#[0-9a-fA-F]{3,8}\b|[0-9]+px' apps/app/app` finds nothing
  - `diff` of the `:root` block in `global.css` against DESIGN.md §10.1 shows no differences (same for the §10.2 theme object)
  - `npx nx run app:export:web` exits 0; serving `dist` and loading `/dev/theme-check` in headless Chromium (Playwright via `npx playwright` or a one-off script in the scratchpad) shows `getComputedStyle(body).backgroundColor` matching `--background`, and `document.fonts.check('1rem Bungee')` (or the loaded family name) is `true`
  - `npx expo export --platform android` exits 0
  - Q1 result written in `docs/progress.md`
- **Owner:** open `/dev/theme-check` in Expo Go and confirm colours and fonts look right; answer the Q1 question if one was raised.

#### 0.4 Web storage check (expo-sqlite + Drizzle)

- **Branch:** `chore/web-storage-check`
- **Goal:** Know, with evidence, whether `expo-sqlite` + Drizzle can save and read a row on web (dev server and exported build) and on Android export, so D3 can be confirmed or switched to the fallback.
- **Depends on:** 0.3
- **Scope:**
  - Temporary: install `expo-sqlite`, `drizzle-orm`, `drizzle-kit`; a throwaway table and a dev route `app/dev/storage-check.tsx` that inserts one row, reads it back, and shows `saved: <value>`; any web headers (COOP/COEP) or Metro/wasm config the expo-sqlite web docs need.
  - Run the check, record results, then **remove** the throwaway table, route and `drizzle-kit` config (keep `expo-sqlite` + `drizzle-orm` installed only if the check passed, plus any required web config).
  - `docs/learn/storage-on-web.md`: what SQLite, expo-sqlite and Drizzle are; what was tested; result; what the headers do and what they may break (e.g. Google sign-in popups, third-party embeds).
  - D3 in this file: append "Web check 0.4: passed" or "failed → IndexedDB fallback proposed (see docs/progress.md)".
- **Not in scope:** the real `words` schema (a later phase), storage interfaces in `core`.
- **Done when:**
  - Evidence in `docs/progress.md` for each: web dev server (row shown after a page reload, checked in headless Chromium), exported web build served locally with the same headers, `npx expo export --platform android` exits 0
  - After cleanup: `git grep -n "storage-check"` finds nothing outside `docs/`
  - If the check failed: step is `BLOCKED` with a question to the owner: keep SQLite on web with a workaround, or IndexedDB on web (recommendation + trade-off)
- **Owner:** read `docs/learn/storage-on-web.md`; answer the question if raised.

#### 0.5 Storybook and Vitest

- **Branch:** `chore/storybook-vitest`
- **Goal:** `nx run-many -t test` runs plain Vitest tests in the packages and a NativeWind-styled story as a browser test, and `build-storybook` produces a static site.
- **Depends on:** 0.3 (not 0.4)
- **Scope:**
  - `@storybook/react-native-web-vite` in `apps/app/.storybook/` with NativeWind working in stories, global decorator that loads `global.css` and the fonts.
  - Storybook Vitest addon with Playwright Chromium (headless) and the a11y addon; `test` script in `apps/app` runs story tests.
  - Vitest in `packages/*` (`test` script, `passWithNoTests` where empty). In `packages/languages`: `export const supportedTargetLanguages = ['de'] as const;` plus one test; in `apps/app` one Vitest test that imports it from `@daily-chunk/languages` (cross-package proof).
  - One throwaway check story `apps/app/.storybook/checks/Theme.stories.tsx` (not under `src/components/`, so no meta): a `View` with `bg-primary p-gutter` and a pixel-font label; its play function asserts the computed background colour equals the `--primary` token and that the a11y check passes. Delete it in step 1.2.
  - Scripts: `storybook`, `build-storybook` (`storybook-static/`).
  - `docs/learn/storybook-and-vitest.md`.
  - If the addon can't run React Native web: try the documented fixes once, then `BLOCKED` with the Jest fallback from D11 as an option.
- **Not in scope:** real components, coverage floor (comes with real `core` logic in phase 3), visual snapshots.
- **Done when:**
  - `npx nx run-many -t test` exits 0 and the output shows the story test and both Vitest tests passing
  - Changing the check story's expected colour to `--secondary` makes the test fail (then revert); the failing run is recorded as evidence
  - `npx nx run app:build-storybook` exits 0 and `apps/app/storybook-static/index.html` exists
- **Owner:** run `npm run storybook -w @daily-chunk/app` and open the check story (optional).

#### 0.6 CI on GitHub Actions

- **Branch:** `chore/ci`
- **Goal:** A CI workflow that runs the section 2c checks on every PR, verified locally now and on GitHub after the owner pushes.
- **Depends on:** 0.5
- **Scope:**
  - `.github/workflows/ci.yml`: on `pull_request` and `push` to `main`; Node from `.nvmrc`; `npm ci`; Nx cache; `npx playwright install --with-deps chromium`; `prettier --check`; `nx affected -t lint typecheck test` (base `origin/main`); `nx run app:export:web`.
  - Branch protection on `main` already exists (PR required, 0 approvals, admins included, no force pushes or deletion). Write, but **don't run**, the command that adds only the CI job as a required status check, in `docs/progress.md`: `gh api -X PATCH repos/KateSkoryna/daily-chunk/branches/main/protection/required_status_checks` with `strict: true` and `contexts: ["<CI job name>"]`, plus a one-line explanation. If GitHub answers 404 because no checks are set yet, the command is instead a `PUT` on `.../branches/main/protection` with the current rules unchanged plus `required_status_checks`. Before writing it, check the current rules with `gh api repos/KateSkoryna/daily-chunk/branches/main/protection`.
  - `docs/learn/ci-github-actions.md`.
- **Not in scope:** deploy jobs (0.7), meta check and design lint (1.1), Supabase checks.
- **Done when:**
  - `npx --yes actionlint` (or the `actionlint` binary) reports no errors on `ci.yml`
  - Every command in `ci.yml` run locally in the same order exits 0 (recorded)
  - Status `WAITING-OWNER` with the actions below
- **Owner:** say "open the PRs" (or push these branches); see CI go green on GitHub; read the required-check command and say "apply it". The agent then runs it and sets the step to `DONE`.

#### 0.7 EAS project and hosted Storybook

- **Branch:** `chore/eas`
- **Goal:** Storybook is live at a public URL from `main`, with per-PR preview links if EAS Hosting supports a Storybook folder, otherwise via GitHub Pages.
- **Depends on:** 0.5; the owner's Expo login for the EAS part
- **Scope:**
  - Without login (do first): `apps/app/eas.json` (profiles `development`, `preview`, `production`; Android `buildType: apk` for `preview`), `docs/learn/eas.md` (what EAS Hosting / Build / Update are, how a deploy works).
  - Check `npx eas-cli deploy --help` for a way to deploy a given folder (e.g. an export-dir option). Record the result.
  - If supported: a job `deploy-storybook` in `.github/workflows/ci.yml` (`needs` the four check jobs, see section 2c) that builds Storybook and runs `eas deploy` with `EXPO_TOKEN`: preview deploy on PRs (comment the URL on the PR), `--prod` on `main`.
  - Changed in step 3.14: `deploy-web` deploys the web app to EAS Hosting, and `deploy-storybook` publishes Storybook to GitHub Pages.
  - If not supported: the same workflow deploys `storybook-static` to GitHub Pages on `main` with `actions/upload-pages-artifact` + `actions/deploy-pages`; note in D14 "Storybook on GitHub Pages".
  - After the owner logs in: `npx eas-cli init` (writes `projectId` into the app config), one manual `eas deploy` of `storybook-static`, record the URL.
- **Not in scope:** web app deploys (after phase 2), EAS Build/Update runs (phase 3).
- **Done when:**
  - Workflow passes `actionlint`
  - `npx eas-cli whoami` prints the owner's username (after login)
  - `curl -s -o /dev/null -w '%{http_code}' <storybook URL>` returns `200` and the page title contains "Storybook"
  - Until the owner acts: status `WAITING-OWNER`
- **Owner:** create an account at https://expo.dev/signup; run `! npx eas-cli login` in the Claude session; create a token at https://expo.dev/settings/access-tokens and add it to GitHub → repo Settings → Secrets and variables → Actions → New repository secret, name `EXPO_TOKEN`. For the Pages fallback: GitHub → Settings → Pages → Source: "GitHub Actions".

#### 0.8 Phase 0 wrap-up

- **Branch:** `chore/phase-0-wrap-up`
- **Goal:** CLAUDE.md lists the real commands, and the phase report tells the owner exactly what to check and do.
- **Depends on:** 0.1–0.5 `DONE`; 0.6, 0.7 `DONE` or `WAITING-OWNER`
- **Scope:** fill the "Commands" section of `CLAUDE.md` (install, start, web, android, typecheck, lint, test, storybook, build-storybook, export, deploy) with the exact commands that were run in this phase; update CLAUDE.md "Status"; write the phase report (2d step 10).
- **Done when:** every command listed in CLAUDE.md runs and exits 0 (except deploy, which needs the owner's login); phase report exists.
- **Owner:** read the phase report, do the owner actions, say "open the PRs", merge in order.

### Phase 1: design system (theme primitives + core-loop components)

Phase goal: every component the core loop (Home → Done) needs exists with meta, story and passing story tests, built only from DESIGN.md tokens, reviewed by the owner in Storybook.

Every component step: **Done when** = component + `.meta.ts` + `.stories.tsx` with stories for each variant and state; story tests assert role, accessibility label and state; meta check passes; a Playwright screenshot of the story at 390 px wide is compared with the matching element in its `.dc.html` and every difference is either a DESIGN.md rule (named) or fixed; Standard Done. Spec sources: DESIGN.md §9 + `design/system/components/<Name>.md`.

| Step | Branch                            | Goal (SMART)                                                                                                                                                                                                                                                                                                                                                                           | Depends on |
| ---- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1.1  | `chore/design-guards`             | Lint fails on any hex/px under `src/` (DESIGN.md §10.4); `ComponentMeta` type in `src/components/meta.ts` (§14); a meta-check script fails when a component has no meta or names an unknown token. Proven by fixture tests that fail on purpose. Both added to CI.                                                                                                                     | phase 0    |
| 1.2  | `feat/i18n-setup`                 | `packages/i18n` with i18next + react-i18next + `expo-localization`, `en.json`/`ru.json`, `useAppLanguage()`; Russian plural test (1/2/5 words) passes. Delete the 0.5 check story.                                                                                                                                                                                                     | 1.1        |
| 1.3  | `feat/text-primitive`             | `Text` with every §5.3 variant; story shows all variants in EN and RU.                                                                                                                                                                                                                                                                                                                 | 1.2        |
| 1.4  | `feat/layout-primitives`          | `Screen` (safe area + scanlines), `HardShadow` (native block / web `boxShadow`), `PressableFocus` (2px cyan ring, 2px offset, ≥48px target).                                                                                                                                                                                                                                           | 1.3        |
| 1.5  | `feat/icons`                      | `Icon` with the icons (12 from the screens plus check and cross; `stop` added in 1.10), `currentColor`, label required when used alone.                                                                                                                                                                                                                                                | 1.4        |
| 1.6  | `feat/button`                     | React Native Reusables `button` restyled per §9.1: primary, secondary, ghost, danger; pressed state.                                                                                                                                                                                                                                                                                   | 1.5        |
| 1.7  | `feat/article-chip`               | `packages/languages/de` maps gender roles → article words; `ArticleChip` tag / plural (dashed) / picker with answered ✓/✗ states.                                                                                                                                                                                                                                                      | 1.6        |
| 1.8  | `feat/word-card`                  | Controlled `WordCard` (`isFlipped` + `onFlip`), no flip animation under reduced motion.                                                                                                                                                                                                                                                                                                | 1.7        |
| 1.9  | `feat/lesson-stepper-tutor-quote` | `LessonStepper` (N segments + label + XP), `TutorQuote` (start/pass/fail).                                                                                                                                                                                                                                                                                                             | 1.6        |
| 1.10 | `feat/gap-fill-record-button`     | `GapFill` (blank + `OptionGrid`, sentence-build variant), `RecordButton` (80/64, idle/recording/done, text alternative).                                                                                                                                                                                                                                                               | 1.7        |
| 1.11 | `feat/app-chrome`                 | `TopBar`, `HeaderStats`, `LogoBadge`, `SectionLabel`, `StatTile`, `TabBar`.                                                                                                                                                                                                                                                                                                            | 1.6        |
| 1.12 | `feat/form-list-primitives`       | `GlitchTitle` (shadow token approved by the owner), `LogoBadge` (the chosen Sheriff badge: yellow star, pink shadow, five tip dots, DC disc), `Textarea` with a trailing icon button, `ListGroup` + `ListRow` (slots left, body, right), `Chip` (pill with an optional icon), `Notice` (dashed box). Needed by two or more core-loop screens (Home, Confirm, Translate, Record, Done). | 1.11       |
| 1.13 | `chore/phase-1-review`            | Phase report; status `WAITING-OWNER` until the owner reviews the kit in Storybook and says OK.                                                                                                                                                                                                                                                                                         | 1.1–1.12   |

### Phase 2: core-loop screen stories

Phase goal: the 9 core-loop screens exist as stories with mock data, matching their `.dc.html` at 390×844.

**One branch for the whole phase:** `feat/phase-2-screens`, from `main`. Each step is its own commit (or a few) on it, so the history still shows one step at a time. Each step still stops for the owner's review and is left uncommitted until the owner says "commit"; the commit goes on the same branch and no PR is opened. One PR for the whole phase is opened after step 2.7.

Every screen step: **Done when** = screen story in EN and RU; Playwright screenshot at 390×844 next to the `.dc.html` screenshot in `docs/progress.md`; every difference is a named DESIGN.md rule or fixed; no strings outside `packages/i18n`; Standard Done.

| Step | Branch                 | Goal (SMART)                                                                                                                                                                                                                                                                                                                                                                          | Depends on |
| ---- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 2.1  | `feat/phase-2-screens` | `Word`, `Lesson`, `ReviewLog`, `Profile` types in `packages/core` (translations per native language); type tests. Also the `LanguagePair` type (`{ targetLanguage, nativeLanguage }`, started in `packages/core`): derive `targetLanguage` from `supportedTargetLanguages` in `packages/languages` instead of the `'de'` literal; `nativeLanguage` stays separate from `appLanguage`. | phase 1    |
| 2.2  | `feat/phase-2-screens` | `src/mocks/` per D17 with the exact demo copy (Bahnhof, Fahrkarte, verspätet, Gleis; lesson 13; 1240 XP; streak 12/13; "Der letzte Zug") + EN twin, typed by `core`.                                                                                                                                                                                                                  | 2.1        |
| 2.3  | `feat/phase-2-screens` | Home and Confirm screen stories.                                                                                                                                                                                                                                                                                                                                                      | 2.2        |
| 2.4  | `feat/phase-2-screens` | Flashcards and Listen screen stories.                                                                                                                                                                                                                                                                                                                                                 | 2.2        |
| 2.5  | `feat/phase-2-screens` | Read (with `WordPopover`) and Record screen stories.                                                                                                                                                                                                                                                                                                                                  | 2.2        |
| 2.6  | `feat/phase-2-screens` | GapFill and Translate screen stories.                                                                                                                                                                                                                                                                                                                                                 | 2.2        |
| 2.7  | `feat/phase-2-screens` | Done screen story; phase report.                                                                                                                                                                                                                                                                                                                                                      | 2.3–2.6    |

### Phase 3: core loop in the app

Phase goal: on the A54 and on web, the owner can add 3+ words, confirm them, finish all 6 tasks, and see them scheduled for review, with data surviving an app restart.

| Step     | Branch                  | Goal (SMART)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Done when (besides Standard Done)                                                                                                                                                                        | Depends on    |
| -------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 3.1      | `feat/navigation-shell` | `(tabs)` layout with `TabBar`, burger `Drawer`, lesson stack; leaving a lesson asks first.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Each tab and drawer item opens its route in a web e2e check; the leave prompt appears on back.                                                                                                           | phase 2       |
| 3.2      | `feat/storage`          | Storage interface in `core` + Drizzle setup (or the 0.4 fallback).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Store a profile row and read it after reload on web; Android export passes.                                                                                                                              | 3.1           |
| 3.3      | `feat/srs-scheduler`    | SRS in `core`: 1, 3, 7, 14, 21 days; wrong → 1; correct at 21 → learned; XP and streak rules.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Vitest table tests for every transition; `core` coverage ≥ 80%.                                                                                                                                          | 2.1           |
| 3.4      | `feat/ai-mocks`         | AI request/response types in `core` + mock implementations (normalise, story, gap sentences, translation check, pronunciation), all taking `{ targetLanguage, nativeLanguage }`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Type tests; mocks return the demo content.                                                                                                                                                               | 2.2           |
| 3.5      | `feat/home-screen`      | Home works with real storage. Switch to a development build when dictation is added.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Typed words appear on Confirm; dev build APK installs (owner).                                                                                                                                           | 3.2, 3.4      |
| 3.9c     | `feat/word-chips-input` | The words field on Home becomes separate word fields (reworked 2026-11-24 from a chip input, owner's request): three single-word fields at the start with a "+ Add a word" button up to 6 (`maxWordsPerLesson`, D21), each field full width with a separate bordered × on its right when there is something to delete; Enter moves to the next field; a pasted list is spread over the fields. New component `WordFields` with meta, stories and a `DESIGN.md` row. Bundles the word cap: `startLesson` takes at most `maxWordsPerLesson` words (and only the room left in an open lesson). No dictation here.                                                                                                                                                                                                                                                        | The fields, the add button, delete, Enter and paste work in a web e2e check on Home; `startLesson` unit tests for the cap (1–6 and 7 words, an open lesson).                                             | 3.5           |
| 3.9d     | `feat/read-quiz`        | The Read task becomes one text (not split) of 6–8 sentences at the profile level using all lesson words, with a Listen button and a show/hide translation button, then a quiz of 5 questions about details of the text (3 short answers each, never whole sentences). `Profile.level` (default B2) with migration; the story request carries `level` and `quizLanguage` and the response is checked by `storyProblems`; new `ReadQuizScreen`; the Read result is the quiz score (4 of 5 = 80% counts toward the next level).                                                                                                                                                                                                                                                                                                                                          | The quiz works in a web e2e check (right and wrong answer, score notice, saved `read 4/5`); `storyProblems` and quiz unit tests.                                                                         | 3.9c          |
| 3.10b    | `feat/crossword-screen` | Task 2 Crossword (owner design 2026-11-27, `design/screens/Crossword*.dc.html`): the lesson becomes 7 tasks (flashcards, crossword, listen, read, answer, gap fill, translate). A grid of the lesson words plus link words that do not count; tapping a numbered cell opens its clue and an on-screen letter keyboard whose rows come from the target pack; every letter is checked at once, three wrong tries on a cell fill it in (dashed); a lamp shows the translation. `core`: crossword types, `crosswordProblems`, the typing session and `crosswordResult` (lesson words without an auto-filled letter); `AiService.generateCrossword` with a mock that returns the designed grid. The layout function that places any words is a later step. New `Crossword`, `LetterKeyboard`, `CrosswordScreen` with metas, stories and `DESIGN.md` rows (owner approved). | The crossword works in a web e2e check (pick a word, a wrong letter, auto-fill after three, the hint, solving all words, saved `crossword n/3`); `core` unit tests for the session, problems and result. | 3.10          |
| 3.6–3.13 | `feat/<screen>-screen`  | One step per screen in order: Confirm, Flashcards, Listen, Read, Answer (a dialog question answered by putting word tiles in order; replaces the Read aloud task, owner 2026-11-25), GapFill, Translate, Done. Answer checking accepts ae/oe/ue/ss from the target pack.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | The screen's interactive bits (section 4) work in a web e2e check; state saved where the screen saves it.                                                                                                | previous step |
| 3.14     | `chore/phase-3-review`  | Web app preview per PR replaces Storybook previews; Storybook from `main` moves to GitHub Pages; phase report.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Full loop e2e on web passes; owner runs it on the A54.                                                                                                                                                   | 3.13          |

### Phase 4: the other screens

Phase goal: every screen in section 4 is reachable from the tab bar or the menu, works with local data, and keeps its data after a reload. No placeholder page is left (`app/[page].tsx` is deleted in 4.16). Changed 2026-12-27 (owner): onboarding, export, level nudge and the second-lesson hint moved to section 8 "Later"; the MVP (Phase 5) comes next.

Phase done when: steps 4.1–4.13 and 4.16 are `DONE` (owner checks may stay `WAITING-OWNER`), and the phase report (4.17) is in `docs/progress.md`.

**Rules for every Phase 4 step** (on top of the Standard Done in section 2d):

- Read `CLAUDE.md`, `DESIGN.md`, the step's `.dc.html` and the metas of existing components before writing code. Reuse a component whose `useWhen` fits. Load the Expo skill the step names (`CLAUDE.md` Workflow).
- Rules and calculations go in `packages/core` as pure functions with Vitest tests. Screens only show data and call store actions.
- Every new screen is a controlled component in `src/features/<feature>/<Name>Screen.tsx` with a meta and stories (Default first, one story per state the step lists, each with a `play` test that holds in EN and RU). The route file in `app/` only connects the store to the screen.
- Every user-visible string goes through `packages/i18n` (EN and RU). Copy comes from the `.dc.html`; where the design has none, the step gives the text or says "owner writes the copy" and the agent uses the placeholder `[COPY: <what>]` in both languages and lists it under the step's owner actions.
- A value, token or component style not in `DESIGN.md` → set the step to `BLOCKED` with the question (section 2d stop rules). Never invent it.
- Web e2e scripts live in `apps/app/e2e/<name>.mjs`, run against `dist` like the Phase 3 ones, and are added to the `e2e` script in `apps/app/package.json`. To move time forward they use Playwright's `page.clock` (`await page.clock.setFixedTime(...)` before `page.goto`), never a code change. A shared helper `e2e/finish-demo-lesson.mjs` (made in 4.2 from `lesson-end.mjs`) finishes the demo lesson.
- Storage changes are new Drizzle migrations (never edit an applied one). A reload test in e2e proves the data stays.
- Each step's evidence in `docs/progress.md` lists: the new core tests (names), the stories, the e2e script and its last line of output, `npm run test:ci` result, the reviewer result.

**Owner decisions** (answered by the owner on 2026-12-09). Steps follow them; anything not covered here is a question for the owner (section 2d stop rules).

| #     | Question                                      | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P4-1  | Review card for words without an article      | Changed 2026-12-10: Review starts from the Home link "Start review · N words due" and runs one task per word (word order or typed gap fill, chosen by word and stage); the words are listed at the end; see 4.2. No `Again` / `Knew it` buttons.                                                                                                                                                                                                        |
| P4-2  | Review when nothing is due                    | An empty state with a Chunk line (owner writes the copy) and a button back to Home. Home hides the "due for review" link at 0.                                                                                                                                                                                                                                                                                                                          |
| P4-3  | Boss round parts A and B (only C is designed) | A "Type it": the native translation is shown, the user types the German word (nouns with article), ae/oe/ue/ss accepted. B "Pick 1 of 3": the German word is shown, pick the native translation. C "Build": the designed sentence builder with one trap tile.                                                                                                                                                                                           |
| P4-4  | Boss round size, lives, result                | Words of one group of 5 finished lessons (finished lessons are grouped in the order they were finished: 1–5, 6–10…; every full group is its own round, owner 2026-12-17). A: 10 items, B: 10, C: 5 (fewer if there are fewer words). 3 hearts; a wrong answer costs one; 0 hearts ends the round as failed (retry any time). Passed = all parts done with at least 1 heart. 10 XP per correct item. Answers go into SRS like Review (`source: 'boss'`). |
| P4-5  | Home after 5 finished lessons                 | The boss row reads "Boss round ready" with a button to `/boss`; a passed round takes its 5 lessons out of the count; the bar shows the lessons that do not fill a group yet. A new lesson can still start before the boss.                                                                                                                                                                                                                              |
| P4-6  | Score badges                                  | 7-DAY STREAK: `longestStreak >= 7`. ARTICLE ACE: 50 article answers in Review or Boss with at least 90% correct. BOSS 2 DOWN: 2 passed boss rounds (retakes do not count). Earned badges never go away.                                                                                                                                                                                                                                                 |
| P4-7  | Stats tiles SPEECH and PRACTICE               | Built later (Phase 6, with recording and practice time). Phase 4 shows only the LEARNED tile.                                                                                                                                                                                                                                                                                                                                                           |
| P4-8  | Settings rows without a feature yet           | Daily digest (Daily or Working days, and a time) and the daily word check (Off, once, 2 or 3 times a day): work and are saved; the notifications themselves come in Phase 6. Changed 2026-12-27 (owner): no "comes later" hint until they exist; no switch. Audio voice row: hidden until Phase 6.                                                                                                                                                      |
| P4-9  | Chunk mode                                    | Removed. One tutor mode only; no Chunk mode section in Settings and no setting in the profile.                                                                                                                                                                                                                                                                                                                                                          |
| P4-10 | Account "DATA" section                        | No delete account, no recordings, no plan row. One row: "Export words". The user picks CSV or PDF; CSV can be shared or saved, PDF can be shared, saved or printed (step 4.13b).                                                                                                                                                                                                                                                                        |
| P4-11 | Onboarding content (moved to Later)           | Three short pages: level (A1–C2, default B2), daily goal (3/5/10/15 new words, default 5), weak skills (multi-select speaking, writing, listening, reading; none allowed). Shown once on first launch, skippable (defaults kept). Copy: owner writes it.                                                                                                                                                                                                |
| P4-12 | Wrong answer in Review and Boss               | Changed 2026-12-10: the word keeps its stage and comes back the next day; it does not fall back to stage 1. A new word (stage 0) answered wrong goes to stage 1.                                                                                                                                                                                                                                                                                        |

#### 4.1 Review history in storage

- **Branch:** `feat/review-history`
- **Goal:** every SRS answer is saved as a `ReviewLog` row, so Review, Boss, Score and Stats can count from history.
- **Depends on:** phase 3
- **Scope:**
  - Drizzle table `review_log` (singular, like `profile`, `word`, `lesson`) (fields of `ReviewLog` in `packages/core/src/review-log.ts`) and a migration.
  - `Storage` gets `reviewLogs: { list(): Promise<ReviewLog[]>; saveMany(logs: ReviewLog[]): Promise<void> }` (core type, Drizzle implementation, the in-memory test storage).
  - Core: `createReviewLog(word, wasCorrect, source, now)` returns the log with `stageBefore`/`stageAfter` from `scheduleAfterAnswer`.
  - Store: where a finished lesson already moves words in SRS, also save one log per word with `source: 'lesson'`. Store state gets `reviewLogs`, loaded in `load`.
- **Not in scope:** any screen, Review/Boss answers (4.2, 4.6).
- **Done when:**
  - core test `createReviewLog` covers a correct and a wrong answer (stages from `scheduleAfterAnswer`)
  - an app store test (`tests/app-store.test.ts`) finishes a lesson with 3 words and finds 3 logs with `source: 'lesson'` in storage
  - `npx nx run @daily-chunk/app:e2e` passes; `e2e/storage.mjs` checks that `review_log` exists after migrate
  - a fresh database (`/dev/storage-check`) and an existing one from Phase 3 both migrate without errors (record both runs)

#### 4.2 Review screen

- **Branch:** `feat/review-screen`
- **Goal:** Home shows "Start review · N words due"; it opens `/review`, which runs one task per word at once (word order or typed gap fill) and ends with the list of the words, got it and not yet. Each answer moves the word in SRS and is logged. The words are not shown before the tasks, so the tasks stay a test. (Changed by the owner on 2026-12-10; the first design was a single article card from `Review.dc.html`.)
- **Depends on:** 4.1
- **Expo skill:** `expo-router`
- **Scope:**
  - Core `review.ts`: `dueWords(words, now)` (due by `isDueForReview`, oldest `nextReviewAt` first), `createReviewSession(words)`, `answerReview(session, wasCorrect)`, `isReviewFinished(session)`, `reviewTaskFor(word)` (word order, or gap fill when the lemma stands in the word's sentence; chosen by stage and word id so a reload gives the same task), `matchesTypedAnswer(typed, answer, alternatives)` (case, spaces and the pack's typing alternatives). `scheduleAfterAnswer`: a wrong answer keeps the stage and asks again tomorrow (P4-12).
  - Screens in `src/features/review/`: `ReviewTaskScreen` (frame: card count, stage line, prompt, feedback with ✓/✗ and the days to the next review, next button), `ReviewWordOrderTask` (translation, `SentenceBuilder`), `ReviewGapFillTask` (`GapFill` with `AnswerField` and Check), `ReviewDoneScreen` (score, the words in two groups, got it and not yet, Chunk line, button Home). New component `AnswerField` (single-line input).
  - Store action `answerReview(wordId, wasCorrect)`: `scheduleAfterAnswer`, save the word, save a log with `source: 'review'`.
  - Route `app/review.tsx` (remove `review` from `page-titles.ts`); the Home link "Start review · N words due" (hidden at 0; `/review` with nothing due goes back to Home, no empty screen, owner 2026-12-10) and the menu item open it.
  - `e2e/finish-demo-lesson.mjs` helper taken out of `lesson-end.mjs` (that script then uses it).
- **Not in scope:** Boss round, notifications, review of words not yet due, crossword or article tasks in Review.
- **Done when:**
  - core tests: due order, a correct answer moves the stage up, a wrong one keeps the stage (tomorrow), finished after the last card, task choice and fallback, typed answer matching
  - stories for each new component (task frame: Default, WordOrder, Correct, Wrong, Learned, LastCard; gap fill: Default, Correct, Wrong; word order: Default, WrongTile; done: Default, AllRight, AllWrong; `AnswerField`: Default, Correct, Wrong), each `play` checks the role and the visible state (✓/✗ text, not colour)
  - `e2e/review.mjs`: finish the demo lesson, set the clock 25 hours later, reload → Home shows "Start review · 3 words due" → tap it, the first task opens at once → answer one right and one wrong → reload → one word left → answer it → done screen → the wrong word is due again the next day

#### 4.3 SegmentedTabs and ProgressPips

- **Branch:** `feat/segmented-tabs`
- **Goal:** the two components the Word bank needs exist, story-first.
- **Depends on:** 4.2
- **Scope:**
  - `SegmentedTabs` + `SegmentedTabs.Tab` from React Native Reusables `tabs`, restyled once per DESIGN.md §9 (selected = `bg-200` + yellow label, as in `WordBank.dc.html`); controlled (`value`, `onValueChange`).
  - `ProgressPips`: 5 pips, `value` 0–5, `accessibilityLabel` from the caller ("Review stage 3 of 5").
  - Metas, stories, `tokens.ts` unchanged unless DESIGN.md already names the token.
- **Not in scope:** the Word bank screen.
- **Done when:**
  - stories `Components/SegmentedTabs` (Default, ThreeTabs, LongLabels) and `Components/ProgressPips` (Default, Empty, Full) with `play` tests: tab role + `aria-selected`, keyboard arrows move selection on web, pip label
  - `npm run check-meta` passes with the two new metas

#### 4.4 Word bank screen

- **Branch:** `feat/word-bank-screen`
- **Goal:** `/word-bank` lists all saved words like `WordBank.dc.html`: 4 counters, search, NEW/LEARNING/LEARNED tabs, article filter, 5 pips per row.
- **Depends on:** 4.3
- **Scope:**
  - Core `word-bank.ts`: `wordBankCounts(words)` (total, learned, learning, new), `wordBankStatus(word)` (new = stage 0, learned = `learnedAt` set, else learning), `filterWordBank(words, { status, selectedPartsOfSpeech, genders, search }, nativeLanguage)`, `sortWordBank(words, sort)` (search matches lemma and native translation, case and umlaut tolerant through the target pack).
  - One header (Menu, logo, XP) and one tab bar stay in place while pages change (owner, 2026-12-11); lessons and Confirm words keep their own header; lesson, review and Confirm words ask before a tab press leaves them; the review has Quit.
  - `WordBankScreen` with `StatTile`s, a search field (existing input styling from DESIGN.md §9), `SegmentedTabs`, Sort and Filter buttons above the list (filter: checkboxes for every part of speech, several at once; under noun, indented gender checkboxes (masculine, feminine, neuter, plural) that work only when noun alone is checked; owner 2026-12-11), rows with `Noun`/article colour, native translation, `ProgressPips`. Empty result → one line "[COPY: no words match]".
  - Route `app/word-bank.tsx`; menu item opens it.
- **Not in scope:** editing or deleting words, word detail page.
- **Done when:**
  - core tests for counts, status, each filter and search ("kuhlschrank" finds "Kühlschrank")
  - stories `Screens/WordBank`: Default (demo words from the design), LearnedTab, FilteredByArticle, SortedByWord, Searching, NoMatch, Empty
  - `e2e/word-bank.mjs`: after the demo lesson, Word bank shows total 3, the LEARNING tab lists the 3 words (new = stage 0, owner 2026-12-11), typing "bahn" leaves 1 row, the filter "die" leaves "Fahrkarte"; after a reload the counts are the same

#### 4.5 Boss round rules in core

- **Branch:** `feat/boss-core`
- **Goal:** `packages/core` can build, run and score a boss round over the last 5 finished lessons (P4-3, P4-4), with no UI.
- **Depends on:** 4.4
- **Scope:**
  - `boss.ts`: `isBossRoundReady(lessons, bossRounds)`, `bossRoundWords(lessons, words)`, `createBossSession(words, sentences)`, `answerBossItem(session, answer)` (Type it uses the target pack's typing alternatives; Pick 1 of 3; Build reuses `answer-task` tile rules), `bossResult(session)` (passed, hearts left, XP, per-word correctness).
  - Type `BossRound` (id, lessonIds, passed, xpEarned, finishedAt) + storage table + migration; `bossRoundProgress` counts finished lessons since the last passed round.
  - AI: `BossSentencesRequest/Response` in `ai.ts` + a mock in the mock AI service (native sentence + tiles + one trap), taking `{ targetLanguage, nativeLanguage }`.
- **Not in scope:** the screen, Home and Lessons changes.
- **Done when:**
  - core tests: ready at exactly 5 finished lessons since the last pass; words come only from those 5 lessons; a wrong answer costs one heart; 0 hearts ends the round failed; umlaut alternatives accepted; XP 10 per correct item; `bossRoundProgress` resets after a pass
  - coverage for `packages/core` stays ≥ 80%

#### 4.6 Boss round screen

- **Branch:** `feat/boss-screen`
- **Goal:** `/boss` plays a full round like `Test.dc.html` (lives, round XP, 3-part stepper, the three parts) and saves the result, answers in SRS and XP.
- **Depends on:** 4.5
- **Expo skill:** `expo-router`
- **Scope:**
  - `BossScreen` reusing `LessonStepper` (3 parts), `SentenceBuilder`, `OptionGrid`, `Textarea`/answer input, `HeaderStats`; lives as the `Lives` squares of the design (owner, 2026-12-16: no heart icon).
  - Result view: passed or failed line (owner writes the copy), XP, button Home; failed → Retry.
  - Store: `startBossRound`, `answerBossItem`, `finishBossRound` (save `BossRound`, SRS + logs with `source: 'boss'`). Not ready → the screen shows how many lessons are left.
  - Route `app/boss.tsx`; menu item opens it.
- **Not in scope:** Home entry point (done in this step with the Boss page).
- **Done when:**
  - stories `Screens/Boss`: TypeIt, PickOne, Build (the design state), WrongAnswer (a heart lost), Passed, Failed; `Screens/Boss list`: Default, NotReady, FirstRound, RoundFromBefore
  - `e2e/boss.mjs`: finish the demo lesson 5 times (helper), open `/boss`, answer every item right → Passed, XP on Home grows by the shown amount; a second run answering wrong 3 times → Failed; reload keeps the passed round (boss counter on Home back to 0/5)

#### 4.7 Boss round on Home and Lessons (dropped)

- **Owner decision (2026-12-17):** the boss round is reached from Home and from the Boss page only. The Lessons tab has no boss card and past boss rounds are not listed there. Home's boss bar and Start link were built in 4.6; the menu entry for `/boss` comes with 4.16. Nothing is left to build; `Lessons.dc.html` no longer has the locked card or the past-round row.

#### 4.8 Score tab

- **Branch:** `feat/score-screen`
- **Goal:** the Score tab shows rank, progress to the next rank, the 8-rank ladder and 3 badges like `Score.dc.html`.
- **Depends on:** 4.6
- **Scope:**
  - Core `ranks.ts`: 8 ranks, one per 10 finished lessons (0, 10 … 70); `rankFor(lessonCount)` returns index, lessons to next; badge rules per P4-6 in `badges.ts`.
  - Rank names and badge labels in i18n (EN from the design; RU: agent writes, marked "the Russian is mine" in progress).
  - `RankLadder` component (current row yellow with "◀ YOU", earned rows ✓, future rows "N TO GO") with meta and stories; `ScoreScreen` with rank card, `HeaderStats`, badges.
  - Route `app/(tabs)/score.tsx` replaces `TabPlaceholder`.
- **Not in scope:** sharing, new rank art.
- **Done when:**
  - core tests: 0 → rank 1, 9 → rank 1 with 1 to go, 10 → rank 2, 75 → rank 8 with no next; each badge earned and not earned
  - stories `Components/RankLadder` (Start, Middle, Top) and `Screens/Score` (Default from the design: 13 lessons, Rookie, AllBadges)
  - `e2e/score.mjs`: after one demo lesson, Score shows rank 1 and "9 TO GO" for rank 2; the text survives a reload

#### 4.9 Stats tab

- **Branch:** `feat/stats-screen`
- **Goal:** the Stats tab shows words learned per day (WEEK) or per week (MONTH), article accuracy and the summary tiles like `Stats.dc.html` (P4-7).
- **Depends on:** 4.8
- **Scope:**
  - Core `stats.ts`: `learnedPerDay(logs, now)` (last 7 days, Monday first, local dates), `learnedPerWeek(logs, now)` (last 7 weeks), `articleAccuracy(logs, words)` per gender role, `weakestGender`.
  - `BarChart` component (bars in `cyan`, today in `yellow`, empty days in `bg-200`; values as text; `accessibilityLabel` with the total) with meta and stories.
  - `StatsScreen`: `SegmentedTabs` WEEK/MONTH, chart, article accuracy bars with the article word next to its colour, the weak-spot line (copy from the design with the numbers filled in), the LEARNED tile only (P4-7).
  - Route `app/(tabs)/stats.tsx` replaces `TabPlaceholder`.
- **Not in scope:** speech score, practice time.
- **Done when:**
  - core tests: days without logs are 0, a log after midnight counts for the new day, month groups by week, accuracy per gender, weakest gender with ties
  - stories `Components/BarChart` (Week, Month, AllZero) and `Screens/Stats` (Week, Month, NoData)
  - `e2e/stats.mjs`: after the demo lesson and one Review answer on the next day (clock), WEEK shows a non-empty bar for today; switching to MONTH changes the total label; reload keeps it

#### 4.10 Profile settings in storage and Switch

- **Branch:** `feat/profile-settings`
- **Goal:** the profile holds every setting Phase 4 needs, and the `Switch` control exists.
- **Depends on:** 4.9
- **Scope:**
  - `Profile` gets `dailyGoal` (3/5/10/15, default 5), `weakSkills` (default `[]`), `digestTime` (default `08:30`), `wordOfTheMoment` (default `true`), `onboardedAt` (`null`). Migration fills the defaults for existing profiles; `createInitialProfile` sets them.
  - Store action `updateProfile(changes)`: saves and updates state.
  - `Switch` from React Native Reusables `switch`, styled per DESIGN.md §9 (square; if a size or colour is not in DESIGN.md, set the step to `BLOCKED`). Meta and stories.
- **Not in scope:** the Settings, Onboarding and Account screens.
- **Done when:**
  - store test: `updateProfile({ dailyGoal: 10 })` is in storage after a new store loads
  - migration run on an existing Phase 3 database keeps its words and lessons (record it)
  - stories `Components/Switch` (Off, On, Disabled) with `play` tests for role and checked state

#### 4.11 Settings screen

- **Branch:** `feat/settings-screen`
- **Goal:** `/settings` works like `Settings.dc.html` within P4-8, without the Chunk mode section (P4-9).
- **Depends on:** 4.10
- **Scope:** `SettingsScreen` with three sections, numbered 01 to 03: lessons (words per lesson: 4, 6, 8 or 10, default 6; the lesson start and the Home field use it), notifications (three rows, each a label with a short explanation and a dropdown: digest days (Daily or Working days), digest time, daily word check (Off, once, 2 or 3 times a day); all saved only) and language (app language RU / EN switcher switches EN/RU at once and saves `appLanguage`; the voice row is hidden). Route `app/settings.tsx`; the menu's Settings item opens it; the Help item stays on Settings.
- **Not in scope:** real notifications, voice choice, Chunk mode.
- **Done when:**
  - stories `Screens/Settings`: Default, WordChecksOff, one story per dropdown; Russian app language is covered by the RU run
  - `e2e/settings.mjs`: turn the daily word check off → reload → still off; set the digest days and time → reload keeps them; switch app language to RU → the tab labels change to Russian → reload keeps RU

#### 4.13 Account screen

- **Branch:** `feat/account-screen`
- **Goal:** `/account` shows who the user is, and `/settings` holds how the app behaves (owner, 2026-12-27): Account = profile card, name, email, sex, level; Settings = pace (words per lesson, daily goal), notifications (one on/off switch plus the three digest rows), languages (language you learn, native language, app language). The DATA section moves to "Later" with the export.
- **Depends on:** 4.11
- **Scope:**
  - `AccountScreen`: profile card (new `AccountCard`: an initial in a square with a hard shadow as in the design, the name or `[Your name]`, the email or `[Your email]`, rank from 4.8, "since" month from `profile.createdAt`); "01 / Profile": name (new `TextField`, saved on every change) and sex (`SettingDropdown`: female, male, diverse; shows "Not chosen" until picked; stored only, no lesson uses it); "02 / Learning": level (`SettingDropdown` with an `OptionList` of `levels`); each row a `SettingText` with its control. The email is read only: it comes from the sign-in (step 5.3), so it shows `[Your email]` until then.
  - Profile fields `name`, `sex`, `notificationsEnabled` (migration 0016).
  - `SettingsScreen` additions: daily goal (`SegmentedTabs` 3, 5, 10, 15) in the Lessons section; a `Switch` row "Notifications" at the top of the Notifications section that hides the digest rows when off; in the Language section, "Language you learn" (a dropdown with German only), "Native language" (RU | EN, translations) and "App language" (RU | EN).
  - Routes `app/account.tsx`; the menu item opens it. New shared `SettingText`, `SettingDropdown`, `TextField`.
- **Not in scope:** sign-in, the real email, plan, recordings, delete account, the export (later).
- **Done when:**
  - stories `Screens/Account` (Default, NameTyped, SignedIn, SexPicked, LevelPicked), `Screens/Settings` (the new rows, NotificationsOff, NotificationsTurnedOn) and the stories of `AccountCard`, `SettingText`, `SettingDropdown`, `TextField`
  - `e2e/account.mjs`: name, sex and level survive a reload; `e2e/settings.mjs`: native RU shows Russian translations in the Word bank and EN English, goal 10 survives a reload, notifications off hides the digest rows and survives a reload

#### 4.16 Menu

- **Branch:** `feat/menu`
- **Goal:** the burger menu matches `Menu.dc.html`, and every item opens a real screen.
- **Depends on:** 4.13
- **Scope:** profile row at the top (name and rank), badges with counts on Review (due words) and Word bank (total), version line from the app config, Help & feedback item (opens Settings until a help page exists), Log out arrives with sign-in (Phase 5). The dev-only "Undo all sections" item stays (development builds only, owner 2026-12-09) until the real AI works (step 5.7 removes it). Delete `app/[page].tsx`, `PlaceholderScreen`, `TabPlaceholder` and `page-titles.ts` if nothing uses them.
- **Not in scope:** sign-in and log out (Phase 5).
- **Done when:**
  - stories `Components/Drawer` WithBadges and WithProfile
  - `e2e/navigation.mjs` (updated): every menu item and every tab opens a screen that is not a placeholder; the Review badge shows the due count from 4.2
  - `grep -r PlaceholderScreen apps/app/src apps/app/app` finds nothing

#### 4.17 Phase 4 report

- **Branch:** `chore/phase-4-review`
- **Goal:** the owner can check Phase 4 in one place.
- **Depends on:** 4.16
- **Scope:** "Phase 4 report" in `docs/progress.md` (section 2d step 10): table of steps, the owner decisions as built, owner actions (A54 run of every new screen, the copy still marked `[COPY: …]`), questions.
- **Done when:** the report lists every step with status and evidence link; `npx nx run @daily-chunk/app:e2e` passes on `main` plus this branch; `npm run test:ci` passes.
- **Owner:** run every Phase 4 screen on the A54; write the missing copy.

### Phase 5: backend, AI and MVP release

Phase goal: the owner, and then one test user, can sign in on web and phone, add words, get lessons generated by Gemini through Supabase, and have their data synced; the app is deployed. This is the MVP. Everything not needed for that is in section 8.

**How the AI is built (decided 2026-12-27 with the owner).** The AI is built in **slices**: one full circle at a time (the owner gives words, the AI makes one lesson section, the owner checks it in the app, the section is evaluated, the prompt is fixed), then the next section. Every AI function is built together with its **evaluation** (D22). Nothing is "done" until its eval report is written.

| Step | Goal (SMART)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Done when                                                                                                                           |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 5.1  | Decide local (Supabase CLI, needs Docker Desktop) or cloud Supabase (D19); a test Edge Function that imports a `core` type through the Deno import map (D18). Write the auth design (D5: sessions, rate limit, secrets, deletion, merge) in `docs/learn/auth.md`.                                                                                                                                                                                                                                                                                                                                              | `supabase functions serve` + `curl` returns the typed response; `deno check` passes; the owner OKs the note.                        |
| 5.2  | Schema + row-level security migrations; CI runs them against local Supabase.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Migration test: a user can't read another user's rows.                                                                              |
| 5.3  | Google sign-in with PKCE, asking only for the basic email and profile permissions: phone with `expo-secure-store`, web with the httpOnly cookie routes; sign-in row on Account. The profile gets from Google: the verified email (read only), the name (pre-filled once, then the name edited in the app wins), the picture link (shown in the avatar instead of the initial; only the link is stored and it is deleted with the account) and the locale (only a hint for the first app and native language). Sex, birthday and phone are not requested. AI functions need a login, so this comes before them. | Sign in on web and on the phone; on web `document.cookie` does not show the token; a function call without a login is refused.      |
| 5.4  | **AI foundation and eval harness** (`packages/evals`, D22): the shared function wrapper (login check, per-user rate limit, input length cap, schema validation, one retry, safe fallback, logs without personal data), the eval case format, rule checks, the recorded-response runner, the live eval command, the judge and the report.                                                                                                                                                                                                                                                                       | A fake function passes through the wrapper; the runner reports a pass rate from recorded answers; the live command prints a report. |
| 5.5  | **Slice 1: words → flashcards.** `normalise` Edge Function (Gemini Flash) replaces its mock: lemma, article role, forms, translation for the native language, example sentence. Eval cases: normal, messy, hostile (D22). The owner grades 20 own words.                                                                                                                                                                                                                                                                                                                                                       | Slice checklist below is complete; the Flashcards section shows real content in the app.                                            |
| 5.6  | **Slice 2: story → Read and Answer.** `story` function with questions (also gives the sentences later sections reuse). Eval cases and judge rubric for level fit and naturalness.                                                                                                                                                                                                                                                                                                                                                                                                                              | Slice checklist below is complete; the Read and Answer sections run on real content.                                                |
| 5.7  | **Slice 3: the remaining sections.** Gap sentences, translate sentences, crossword clues, one at a time with the same checklist. Remove the dev-only "Undo all sections" menu item (kept until real lessons exist, owner 2026-12-09).                                                                                                                                                                                                                                                                                                                                                                          | Slice checklist complete for each function; a full lesson runs on real content.                                                     |
| 5.8  | Sync (`updatedAt`, newest wins; local data made before the first sign-in is uploaded to the new account, and an account that already has data is merged by `updatedAt`).                                                                                                                                                                                                                                                                                                                                                                                                                                       | Edit on web → appears on the phone after sync, and the reverse; local words appear in Postgres after the first sign-in.             |
| 5.9  | Delete account in the app (removes the Postgres rows and the login, clears local data), a privacy policy page, and a "this is wrong" button on every generated item that saves a report.                                                                                                                                                                                                                                                                                                                                                                                                                       | After deletion the user's rows and login are gone; the policy link is on Account; a report becomes a candidate eval case.           |
| 5.10 | MVP release: Edge Functions and secrets deployed, production web deploy on EAS Hosting, an EAS build for Android, one full flow on the real backend (sign in, add words, lesson, review, sync to the second device).                                                                                                                                                                                                                                                                                                                                                                                           | The owner completes the full flow on the deployed web app and on the A54; the final eval report is attached to the progress report. |

**Slice checklist (every AI function, steps 5.5–5.7):**

1. Write the function's input and output types in `core` and its eval cases first.
2. Build the function behind the same `core` interface the mock uses.
3. Rule checks and recorded-answer tests pass in CI.
4. Run the live eval; save the report in `docs/evals/<function>-<date>.md` (pass rate per check, the worst examples, cost, latency).
5. The owner runs the section in the app with their own words and grades a sample; the grades are saved as eval cases.
6. Compare the judge's scores with the owner's grades; fix the judge rubric until they agree (D22).
7. Fix the prompt for the worst failures; rerun the eval; record before and after.

## 7. Out of scope for the first version

- Payments ("FREE · UPGRADE" row is a placeholder)
- Export to CSV / PDF / Anki (see section 8)
- Help & feedback content
- Google Play and iOS releases
- Visual snapshot tests (add once the UI is stable)

## 8. Later (after the MVP)

Moved here on 2026-12-27 (owner) so the MVP comes first. Each step keeps its text and gets a new branch number when it is scheduled; its `Depends on` line is from the old order.

### Phase 4 steps

#### Later: 4.12 Onboarding

- **Branch:** `feat/onboarding`
- **Goal:** on first launch the user sets level, daily goal and weak skills (D20, P4-11), once.
- **Depends on:** 4.11
- **Expo skill:** `expo-router`
- **Scope:** route `app/onboarding.tsx` (3 pages, Back/Next, Skip), shown when `profile.onboardedAt` is `null`; saving sets `onboardedAt`. Level uses `levels` from core and `OptionGrid`; goal `OptionGrid`; weak skills multi-select. Copy: owner writes it (placeholders until then).
- **Not in scope:** changing the AI prompt by weak skills (Phase 5).
- **Done when:**
  - stories `Screens/Onboarding`: Level, Goal, WeakSkills, NoneSelected
  - `e2e/onboarding.mjs`: a fresh browser opens onboarding, picks C1, goal 10, writing → lands on Home; reload goes straight to Home; the profile has the three values. Existing e2e scripts skip it (a helper sets `onboardedAt` or presses Skip) and still pass

#### Later: 4.13b Export words (CSV and PDF)

- **Branch:** `feat/export-words`
- **Goal:** from Account → Export words the user picks CSV or PDF, then shares or saves the file (CSV) or shares, saves or prints it (PDF) (P4-10).
- **Depends on:** 4.13
- **Expo skill:** `expo-overview` first: check that `expo-print`, `expo-sharing` and `expo-file-system` work in Expo Go on SDK 58 and on web; if one does not, set the step to `BLOCKED` with the options.
- **Scope:**
  - Core `export-words.ts`: `wordsToCsv(words, nativeLanguage)` (header row; lemma, article word from the target pack, forms, native translation, stage; quotes and commas escaped) and `wordsToTable(words, nativeLanguage)` (rows for the PDF, same columns, sorted by lemma).
  - App: an export sheet (existing `AlertDialog` or a small sheet, whichever `DESIGN.md` §9 allows) with two choices, CSV and PDF, and Cancel.
  - CSV: Android writes `daily-chunk-words.csv` to the cache and opens the share sheet (save to Files, send by mail, open in Sheets); web downloads the file.
  - PDF: an HTML table styled for print (black on white, the content font, article words next to the noun; it is a printed document, so the dark app theme does not apply) → Android `Print.printToFileAsync` then the share sheet, plus a Print button that opens the system print dialog (`Print.printAsync`); web opens the browser print dialog, where "Save as PDF" is available.
- **Not in scope:** Anki format, choosing which words to export, export of lessons or history.
- **Done when:**
  - core tests: CSV header, a noun with its article word, a translation with a comma and a quote, empty word list gives the header only; table rows sorted by lemma
  - stories `Screens/Account` ExportSheetOpen; the sheet's `play` test checks the two choices and Cancel
  - `e2e/export.mjs` (web): CSV downloads a file whose first line is the header and which has one line per saved word; PDF opens the print dialog (Playwright sees the `window.print` call)
- **Owner:** on the A54, export CSV and PDF, open both from the share sheet, and print or "save as PDF" the PDF once.

#### Later: 4.14 Easier / Harder on the lesson overview

- **Branch:** `feat/level-nudge`
- **Goal:** the user can nudge one lesson's level one step easier or harder (D20).
- **Depends on:** 4.13
- **Scope:** `Lesson.level` (migration: existing lessons get the profile level); `startLesson` stores `profile.level`; core `nudgeLevel(level, direction)` (never below A1 or above C2); two buttons on `LessonOverviewScreen` that change only this lesson's level before its first section starts; the story request uses `lesson.level`.
- **Not in scope:** automatic level suggestions (needs history, later).
- **Done when:**
  - core tests: B2 easier → B1, A1 easier stays A1, C2 harder stays C2
  - stories `Screens/LessonOverview`: Default, AtLowest, AtHighest, AfterStart (buttons hidden)
  - `e2e/lesson-level.mjs`: Harder on the overview shows C1, the lesson keeps C1 after a reload, the profile level is still B2

#### Later: 4.15 Hint after the second lesson of a day

- **Branch:** `feat/second-lesson-hint`
- **Goal:** after the second finished lesson of a local day, Chunk says one short dry line (D21).
- **Depends on:** 4.14
- **Scope:** core `lessonsFinishedOn(lessons, day)`; the lesson summary shows a `TutorQuote` with the line when the count reaches 2 (copy: owner writes it).
- **Not in scope:** any daily limit.
- **Done when:**
  - core test for counting by local day across midnight
  - story `Screens/LessonSummary` SecondLessonToday
  - `e2e/second-lesson.mjs`: two demo lessons the same day → the line shows on the second summary only

### Backend extras

- **Translation check function:** same slice checklist as step 5.5.
- **Pronunciation score function:** recording → Edge Function → Gemini returns transcript, score and words to fix; same slice checklist as step 5.5.

### Other phases

#### Phase 6: extension, device features, larger screens

6.1 extension (WXT: save word + sentence + page link) · 6.2 Gemini TTS story audio + speed · 6.3 notifications (daily digest; word of the moment 3×/day 10:00–20:00) · 6.4 widgets (small, medium) · 6.5 tablet ≥600 and desktop ≥1024 layouts. Each step: SMART goal and Done when written into this file before the phase starts.

#### Phase 7: polish and QA

7.1 reduced motion (no flip, no XP count-up) · 7.2 contrast check (`line-strong` never for text) · 7.3 screen reader pass + ≥48px targets on every screen · 7.4 App language EN/RU switch check · 7.5 full flow once with native = RU and once with native = EN. Each step: Done when written before the phase starts.
