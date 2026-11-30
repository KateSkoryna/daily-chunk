# The Translate task: writing a whole sentence

**What it is.** Task 7, the last one of a lesson. Chunk shows three sentences in the native language, one at a time, and the learner writes each in German. Check sends the answer to the AI service, which says "correct" or "almost" with one fix: the wrong word, the right word and a short explanation.

**Why this way.** Every task before this one gives the learner pieces to choose from (cards, letters, tiles, options). Here nothing is given, so it shows whether the words can really be used.

**How the pieces fit.**

- `AiService.generateTranslationPrompts` writes the sentences for the lesson words; `AiService.checkTranslation` judges an answer. The route never compares strings itself, because a real check has to accept many good translations, and only the AI can do that.
- Until the backend exists, the mock knows one right answer per sentence and uses `firstTranslationDifference` from `core`: it compares word by word, ignoring case, extra spaces and punctuation at the ends of words, and names the first word that differs.
- **Typing alternatives.** Not every keyboard has ä, ö, ü or ß, so German writers type ae, oe, ue and ss. The target pack lists them (`typingAlternatives`), and the comparison turns both texts into that typed form first, so "verspaetet" equals "verspätet". The list lives in `packages/languages`, so another target language brings its own.
- The store keeps the sentences per lesson (`translationPrompts`) and has `checkTranslation`, which adds the languages of the profile to the request (every backend call passes `{ targetLanguage, nativeLanguage }`).
- The route holds the sentence number, the text, the shown fix and which sentences were solved. Any correct check solves a sentence, so Try again still counts. After the third sentence Next saves `translateResult` and opens the Done screen.
