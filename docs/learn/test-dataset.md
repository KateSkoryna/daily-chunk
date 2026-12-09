# Test dataset

`packages/testdata` holds words that are not part of the product: 40 German words from A1 to C1 with translations, an example sentence and tips.

Why a package and not a folder in the app: the app, unit tests, a later Edge Function check and a Gemini comparison all need the same words. A package is imported by name (`@daily-chunk/testdata`), so there is one copy.

Why JSON: it holds data only, and any tool (Deno, a script, a spreadsheet) can read it. `src/german-words.test.ts` checks the shape so a wrong gender or a missing translation fails a test instead of a lesson.

The mock AI uses the same words, so you can type any of them in the app and get a normalised word back. To add a word, add an entry to `german-words.json` and update the test counts.
