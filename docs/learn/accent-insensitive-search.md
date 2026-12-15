# Search that ignores umlauts

**What it is.** `'ü'.normalize('NFD')` splits a letter into the plain letter
and its mark. Removing the marks (`\p{M}`) turns `Kühlschrank` into
`kuhlschrank`, so a keyboard without umlauts can still search.

**Why two forms.** German speakers also write `ue` for `ü` and `ss` for `ß`.
Those spellings come from the target language pack (`typingAlternatives`), so
the search checks the plain form and the spelled-out form.

**Where it is.** `filterWordBank` in `packages/core/src/word-bank.ts`.
