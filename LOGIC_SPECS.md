# Logic Specifications for Jules

## A. Background.js (The Handler)
**Function: `runChain(text, preferredModel, mode)`**
1.  Check `mode`. If `text.length < 5 words`, force `mode = 'dictionary'`.
2.  Try `preferredModel` API call.
3.  `catch (error)` -> Loop through `['gemini-pro', 'deepseek', 'gemini-flash']`.
4.  Return `{ text: response, model: modelName, isPro: boolean }`.

**System Prompts:**
-   *Dictionary:* "Translate, give 3 synonyms, show usage example."
-   *Explain:* "Translate, give analogy, technical breakdown, business value."
-   *Standard:* "Formal IT translation, keep English terms in English."

## B. Content.js (The Parser)
**Function: `parseContent(markdownText)`**
1.  **Sanitize:** Escape HTML tags to prevent XSS.
2.  **Markdown:**
    -   `###` -> `<h3>` (Border bottom style)
    -   `**` -> `<strong>` (Color: #3b82f6)
    -   `- ` -> `<div class="list-item">`
3.  **BiDi Fix (Crucial):**
    -   Regex: `/([A-Za-z0-9\-\.\_\/]{2,})/g`
    -   Replace: `<span class="eng-term" dir="ltr">$1</span>`

## C. Export Logic
**Function: `exportPDF()`**
1.  Create a new window `w = window.open()`.
2.  Write HTML with `<style>@media print { body { color: black; background: white; } }</style>`.
3.  Inject the parsed content.
4.  Append the **EREN Taraneh** Footer.
5.  Call `w.print()`.
