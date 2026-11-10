# AlgoNudge — Problem Summarizer & Hint Generator

A Chrome extension (Manifest V3) designed for competitive programmers and tech interview candidates. It injects a **"Summarize & Hint"** button directly into problem pages on **Codeforces** and **LeetCode**, providing a plain-language summary and progressive discovery hints using Google's **Gemini API** without spoiling the solution code.

---

## 🌟 Key Features

- **In-Page Button Injection:** Mounts directly on Codeforces problem headers and LeetCode action bars.
- **Fair-Play Contest Protection:** Automatically detects active live contests on both LeetCode and Codeforces and hides the extension button to prevent unfair advantages.
- **Progressive Hinting:** Strictly constrained AI coach prompt that provides:
  - **Summary:** Concise distillation of the core objective.
  - **Hint 1:** Pattern, math concept, or underlying data structure (unlocked immediately).
  - **Hint 2 & 3:** Algorithmic direction and critical edge cases/constraints (revealed only on demand).
  - **Strict Anti-Spoiler Rule:** Never leaks full code, pseudo-code, or instant answers.
- **Light-Cream Theme:** Clean, eye-friendly cream and warm-stone palette (`#fdfbf7`) designed to integrate seamlessly with both light and dark problem pages.
- **Identical Layout Everywhere:** Uses React Portals to attach the modal directly to `document.body`, guaranteeing consistent sizing, readable typography, and identical styling on both Codeforces and LeetCode.
- **Persistent Storage & In-Tab Caching:** Reopening the modal on the same problem is instantaneous and reuses cached responses, preventing duplicate Gemini API calls.
- **Regenerate Option:** Allows requesting fresh hints whenever desired with a single click.
- **BYOK (Bring Your Own Key):** Users configure their own Gemini API key via the extension popup, securely stored in `chrome.storage.local`.
- **Keyboard Shortcut:** Press <kbd>Alt</kbd> + <kbd>H</kbd> on any practice problem page to instantly toggle hints.

---

## 🛠️ Tech Stack

- **Framework:** React 18 & TypeScript
- **Styling:** Tailwind CSS (isolated with no global preflight to protect host page styles)
- **AI SDK:** `@google/generative-ai` (Gemini API)
- **Icons:** Lucide React & programmatically built extension PNG assets
- **Manifest:** Chrome Extension Manifest V3
- **Bundler:** Vite + Multi-target build script (`build-extension.js`)

---

## 🚀 How to Build & Load into Chrome

### 1. Build the extension
```bash
npm install
npm run build
```
This runs TypeScript compilation and `build-extension.js`, generating the ready-to-load extension in `dist-extension/`.

### 2. Load into Google Chrome
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** toggle in the top-right corner.
3. Click **Load unpacked** in the top-left corner.
4. Select the `dist-extension` folder inside this repository:
   ```text
   <path-to-repo>/dist-extension
   ```

### 3. Configure Your API Key
1. Click the **AlgoNudge** icon in your Chrome extensions toolbar.
2. Enter your [Google Gemini API Key](https://aistudio.google.com/app/apikey).
3. Click **Save Key**.

### 4. Practice on Codeforces or LeetCode
- Open any practice problem:
  - **Codeforces:** e.g., [4A - Watermelon](https://codeforces.com/problemset/problem/4/A)
  - **LeetCode:** e.g., [Two Sum](https://leetcode.com/problems/two-sum/)
- Click **"Summarize & Hint"** or press <kbd>Alt</kbd> + <kbd>H</kbd>!

*(Note: During active live contests, the button will automatically stay hidden.)*

---

## 📂 Project Structure & Developer Guide

Developers only need to edit files in `src/`. Running `npm run build` generates `dist-extension/` automatically.

```text
AlgoNudge/
├── dist-extension/            # Built Chrome Extension bundle (DO NOT edit manually)
│   ├── manifest.json          # Chrome Manifest V3 configuration
│   ├── background/            # Compiled background service worker
│   ├── content/               # Compiled content script and isolated stylesheet
│   ├── popup/                 # Compiled settings popup
│   └── icons/                 # Extension PNG icons (16px, 48px, 128px)
├── src/
│   ├── background/
│   │   └── index.ts           # Service worker handling chrome.runtime messages & Gemini API
│   ├── content/
│   │   ├── adapters/          # Extensible Platform Adapter Pattern
│   │   │   ├── PlatformAdapter.ts   # Platform interface (scraping & contest detection)
│   │   │   ├── CodeforcesAdapter.ts # Codeforces DOM scraper & contest guard
│   │   │   └── LeetcodeAdapter.ts   # LeetCode DOM scraper & contest guard
│   │   └── index.tsx          # Content script with contest guard, caching & modal injection
│   ├── components/
│   │   ├── SummarizeButton.tsx# Injected "Summarize & Hint" button
│   │   └── HintModal.tsx      # Light-cream floating modal with progressive hints
│   ├── popup/
│   │   ├── index.html         # Settings popup markup
│   │   └── Popup.tsx          # Settings screen for API Key & preferences
│   ├── lib/
│   │   ├── gemini.ts          # Gemini prompt templates & anti-spoiler instructions
│   │   └── storage.ts         # chrome.storage.local abstraction for caching & keys
│   ├── content.css            # Scoped Tailwind CSS for injected modal
│   └── index.css              # Base styles
├── build-extension.js         # Custom Vite bundler script & icon generator
├── package.json
└── tsconfig.json
```
