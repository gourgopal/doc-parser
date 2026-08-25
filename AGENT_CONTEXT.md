# Universal Statement Analyzer - Agent Context

## 1. Project Overview
A 100% private, client-side web application designed to parse, analyze, and convert financial statements (PDF, CSV, XLSX). It uses a Cloudflare Pages Edge Function to securely proxy requests to the Google Gemini API for AI-powered transaction extraction and summarization.

## 2. Tech Stack & Architecture
- **Frontend:** React, Vite, Tailwind CSS v4, Lucide React.
- **Parsers:** pdfjs-dist (via Cloudflare CDN worker), exceljs, papaparse.
- **Backend/Deployment:** Cloudflare Pages with Edge Workers (unctions/analyze.js).
- **AI Model:** Gemini (gemini-flash-latest) via REST API (1beta).

## 3. Design System (CRED neoPOP + Neumorphism)
- **Canvas/Background:** Deep charcoal black/dark grey (#0f0f11).
- **Aesthetic:** High-contrast postmodern pop art mixed with Neumorphism.
- **Elements:** Unselected cards/buttons appear physically extruded outwards (crisp highlights, hard shadows). Active/selected elements look pressed inward.
- **Color Accents:** Vibrant neon pops—Orange Sunshine (#FF5B00) and Yoyo Pink (#FF007F) for highlights and CTAs.

## 4. Critical Technical Rules & Quirks
- **Vite & Tailwind v4:** The app uses the official @tailwindcss/vite plugin. The ite.config.js does NOT exclude pdf-lib or exceljs from optimizeDeps (doing so breaks their CommonJS imports natively in the browser).
- **Cloudflare Functions Routing:** The backend function is located at unctions/analyze.js, which Cloudflare automatically maps to the /analyze route (not /functions/analyze).
- **Secrets Management:** The Gemini API Key must NEVER be committed to GitHub. Locally, it lives in a .dev.vars file (which is gitignored). In production, it is added as a secret environment variable (GEMINI_API_KEY) in the Cloudflare Dashboard.
- **Gemini API:** The API key namespace requires using gemini-flash-latest as the model string in the fetch URL, as standard gemini-1.5-flash throws a 404 for this specific key tier.

## 5. How to Run Locally
Because the app relies on a Cloudflare backend function, running standard 
pm run dev will only serve the UI and API calls will 404. To run the full stack locally:
1. Ensure your .dev.vars file contains GEMINI_API_KEY=your_key_here.
2. Run the Cloudflare Wrangler proxy:
   \
px wrangler pages dev --port 5173 -- npm run dev\

## 6. Current Status & Next Steps (To-Do)
- [x] Set up Vite + Tailwind v4 environment.
- [x] Build Neumorphic UI system.
- [x] Implement local parsing for CSV and XLSX.
- [x] Implement local text extraction for PDFs + password handling.
- [x] Deploy Cloudflare Edge Function proxy for Gemini.
- [x] Fix Vite dependency optimization for CommonJS libraries.
- [ ] Implement robust error handling if the AI returns malformed JSON.
- [ ] Add specific data visualization (charts/graphs) to the dashboard.
- [ ] Expand the export functionality to include stylized PDF reports.
