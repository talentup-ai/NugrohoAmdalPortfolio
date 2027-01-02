# AGENTS.md — Nugroho Amdal Portfolio & Talent Up Ecosystem

Public-safe technical guide for coding agents working on `talentup-ai/NugrohoAmdalPortfolio` (including Remote Agents / Cloud sessions).

## Tech Stack & Structure
- **Live Site (GitHub Pages):** `https://nugrohoamdalportfolio.dpdns.org` (branch `main`).
- **Frontend:** Static HTML + Tailwind CSS CDN + vanilla inline JS + Google Fonts (`Playfair Display`, `Plus Jakarta Sans`, `Inter`) + FontAwesome 6 CDN.
- **Custom Icon Package:** `assets/icons/` (16 original duotone-outline SVG icons: `sprite.svg`, `icons.css`, `svg/*.svg`, `catalog.html`, `icons.json`).
- **Official CareerCoach AI Logo Kit:** `assets/careercoachai/` (do not stretch, recolor, crop, or invert dark/light variants).
- **Main Pages:** `index.html`, `products.html`, `stories.html`, `bio/index.html`, `careercoachai/index.html`, `careerdevelopment/index.html`, `articles/*`, and HR simulator dashboards (`*-dashboard.html`).
- **SEO/GEO Static Files:** `llms.txt`, `llms-full.txt`, `sitemap.xml`, `robots.txt`, `a7f3c9e2b4d8105692a4f7c1e3b8d902.txt` (IndexNow key — keep in repo root).

## Cloud vs Local-Only Boundaries
- **Available in GitHub / Cloud:** All static HTML, CSS, JS, images, `assets/icons/`, `articles/`, and GEO/SEO files listed above.
- **Local Laptop Only (gitignored / never committed):** `.agents/`, `backend-assistant/` (Vercel serverless API & private assistant prompt), `.icon-work/`, `.env*`, `_backups/`, `jev-seo-reports/`, `scratch/`, `assets/Amdal orbit/`, `orbit-preview.html`.
- **Analytics & AI Backend Notes (Updated 2027-01-01):**
  - Microsoft Clarity tag (`zwh5mymxj6`) is installed on `careercoachai/index.html`, `bio/index.html`, and `careerdevelopment/index.html`.
  - `backend-assistant` (Amel widget API on `backend-assistant-one.vercel.app`) uses **2 Google AI Studio Free Tier Gemini API keys** (`GEMINI_API_KEY` + `GEMINI_API_KEY_2` auto-failover cascade) at Rp 0 cost. Do not commit or print the key values.
  - `backend-assistant/api/articles/publish.js` is server-to-server Bearer-authenticated (no wildcard CORS headers).

## Key Standards & Verification
1. **Branching (Cloud/Remote):** Work on a new feature branch (e.g. `feat/...` or `polish/...`), not directly on `main`.
2. **Pull Before Push:** Always run `git pull --rebase origin main` before pushing to `main` (automated article publisher commits directly to `main`).
3. **1:1 Bilingual Parity (Required):**
   - `index.html` and `products.html`: total `lang-id` occurrences MUST equal `lang-en`.
   - `stories.html`: total `id-text` occurrences MUST equal `en-text`.
4. **Design Tokens:**
   - Main site (`index.html`, `products.html`, `stories.html`, `bio/`, `articles/`): Obsidian Slate (`#070B12`) & Champagne Gold (`#D6B26E` / `#F3DFB6`). Avoid generic indigo/purple AI accents.
   - B2C landing pages (`careercoachai/`, `careerdevelopment/`): Light Glassmorphism (`#F8FAFC` / `#0D9488` teal).
5. **Security & Copy Guardrails:**
   - Never read, print, commit, or request `.env`, API keys, OAuth tokens, or credentials.
   - Never load `llms.txt` inside browser frontend JS.
   - Refer to the owner as **Mas Amdal** and the AI assistant as **Amel**. Avoid AI-slop clichés and excessive emojis.
