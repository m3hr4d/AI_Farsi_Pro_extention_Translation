# ProgrameX AI - Enterprise IT Translator (V6.0)
**Architected & Engineered by:** EREN Taraneh
**Target Platform:** Chromium (Chrome, Edge, Brave) & Gecko (Firefox)
**Manifest Version:** 3

## 1. Directory Structure
programex-ai/
├── manifest.json        # Strict V3 Configuration
├── background.js        # The Brain (API Handling, Fallback Logic)
├── content.js           # The Interface (Shadow DOM, Markdown Parser)
├── popup.html           # The Dashboard (Settings, Stats)
├── popup.js             # Dashboard Logic
├── styles.css           # Global Theme (Midnight Glass)
├── icons/               # icon.svg (16, 48, 128 sizes)
└── fonts/               # Vazirmatn.woff2, Inter.woff2 (Local Bundle)

## 2. Core Features (Must Implement)
1.  **Smart BiDi Isolation:**
    -   Detect English terms (2+ Latin chars) inside Farsi text.
    -   Wrap them in `<span class="eng-term" dir="ltr">` with `unicode-bidi: isolate`.
    -   *Goal:* Prevent text scrambling in RTL mode.

2.  **3-Layer AI Fallback:**
    -   **Primary:** `google/gemini-pro-1.5` (Logic/Explain)
    -   **Secondary:** `deepseek/deepseek-chat` (Coding/Terms)
    -   **Fallback:** `google/gemini-flash-1.5` (Speed)
    -   *Logic:* If Primary fails (4xx/5xx error), try Secondary immediately.

3.  **"Deep Explain" Mode (PRO Feature):**
    -   **Trigger:** User clicks "👑 Deep Explain" in the overlay.
    -   **Action:** Switch overlay to "Wide Mode" (50vw).
    -   **Prompt Engineering:** "Act as a Senior IT Mentor. Explain with analogies. Use Markdown headers."
    -   **Parsing:** Convert raw Markdown (`###`, `**`, `-`) into semantic HTML.

4.  **Export Suite:**
    -   **PDF:** Open a clean, white-paper HTML window with `@media print` styles and trigger `window.print()`.
    -   **Footer:** MUST include: "Architected & Engineered by EREN Taraneh".

## 3. Security & Privacy
-   **CSP:** strictly allow `https://openrouter.ai`.
-   **Shadow DOM:** Use `mode: 'closed'` to prevent host site CSS bleeding.
-   **API Key:** Store in `browser.storage.local`.

## 4. Branding (Strict)
-   **Footer Text:** "Architected & Engineered by EREN Taraneh"
-   **Link:** "Programex.Ai"
-   **Theme:** Midnight Blue (`#0a0a0a`) + Electric Blue (`#3b82f6`).
