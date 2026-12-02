# Storage on web: SQLite, expo-sqlite, Drizzle

## What they are

- **SQLite**: a small database that lives in one file. No server.
- **expo-sqlite**: lets React Native code use SQLite. On a phone it is the real SQLite. On web it runs SQLite as WebAssembly (`.wasm`) inside a Web Worker and saves to the browser's private file storage, so data survives reloads.
- **Drizzle**: describes tables in TypeScript and gives typed queries. Its `expo-sqlite` driver uses expo-sqlite's synchronous calls, which is why we do not use it (see below).

## What step 0.4 tested

A throwaway screen saved one row and read it back, then the page was reloaded. Result in headless Chromium, both in the dev server and in the exported build: **works**. After a reload the table had 2 rows and the first row's value was unchanged. Android export builds.

## What web needs

- Metro bundles `.wasm` files (`metro.config.js`).
- The page must be "cross-origin isolated" so the browser allows `SharedArrayBuffer`. That needs two headers: `Cross-Origin-Embedder-Policy: credentialless` and `Cross-Origin-Opener-Policy: same-origin`. Dev server: set in `metro.config.js`. Production: the `expo-router` plugin in `app.json` writes them to `dist/_expo/.routes.json`, which EAS Hosting reads. Without the headers the page fails with "SharedArrayBuffer is not defined".
- Any other host for the web app must send the same two headers. GitHub Pages cannot set custom headers (only fragile workarounds such as a service worker exist).
- Only tested in Chromium. Safari support for `credentialless` is unconfirmed, which matters if iOS web is a target.

## What the headers may break

- `Cross-Origin-Opener-Policy: same-origin` cuts the link between a page and a popup it opens, so sign-in flows that use a popup can fail. Redirect-based sign-in is fine.
- `credentialless` blocks third-party resources that need cookies, and embeds that don't allow cross-origin loading.

## Why every call is async

On web the database runs in a Web Worker. A synchronous call freezes the page until the Worker answers, and expo-sqlite waits only a limited number of steps before it throws "Sync operation timeout". On a busy computer Home stayed empty or a save failed. Drizzle's own `expo-sqlite` driver is synchronous, so:

- `async-database.ts` uses Drizzle's `sqlite-proxy` driver: Drizzle builds the SQL, we run it with `prepareAsync` and `executeForRawResultAsync`.
- `run-migrations.ts` runs the migrations with async calls, in one transaction, with the same `__drizzle_migrations` table as before, so existing databases keep their data.

The phone uses the same code. Do not call the `...Sync` functions of expo-sqlite in the app.
