# QA Architect Career Intelligence Node

A modern, highly polished, dark-themed control center and career intelligence platform designed by and for senior QA Engineers, SDET Leads, and Test Infrastructure Architects.

This hub delivers **strict compliance-safe resume tailoring**, **smart post-application follow-up draft generation**, **responsive pipeline filtering**, and an **auditable, real-time scraping sandbox simulator**.

---

## 🎨 Design Theme: "Sleek Interface" Specs
Following the **Sleek Interface** design philosophy, this ecosystem leverages:
- **Color Palette:** Grounded, high-contrast dark palette (`#0A0A0C` background, `#0F0F12` sidebar widgets, and `#050508` terminal command screen) paired with active `#38bdf8` (Sky blue) highlights, and emerald border accents for indicators.
- **Typography:** Refined layout headings and clean monospace details for audit lists, ensuring zero eye fatigue.
- **Micro-interactions:** Staggered fade-ins, border hover states, and standard progress loaders.
- **Honest Layout Principles:** Fully responsive columns and zero low-quality telemetry clutter or fake ports.

---

## 💎 Core Architecture & Capabilities

### 1. Unified Master Resume Clean-up & Matching Engine
- **OCR Garbage Cleaner:** Cleans messy text inputs from parsed PDFs (resolving hyphen breaks, column layout drifts, list symbols, and OCR spelling flub errors). This uses Gemini's understanding of resume schemas.
- **Strict Anti-Hallucination Guardrails:** The resume tailor engine strictly adheres to information already documented inside the master profile. If the target job requests experience the candidate does not have, the engine reports a **Strict Tailoring Reputation Safeguard warning**—highlighting exactly what they *cannot* claim to prevent interview failure or background check discrepancies.

### 2. High-Value Pipelines & Post-Application Trackers
- **Stale Leads Auditor:** Applied roles with no response after **7 days** are flagged automatically as `Stale` with an indicator timer.
- **Outreach Draft Lab:** Tap into the secure server proxy flow to formulate personalized follow-up letters via Gemini 3.5. Candidates can select the messaging format best suited to their pipeline (direct LinkedIn pitch, formal email check-in, or recruiter invite text).
- **Interactive Filtering:** Clean, real-time search and filter controls to slice leads by target company keywords, status levels, or stale duration flags.

### 3. Auditable Scraper Sandbox Studio
- **Compliant Crawling:** Tweak delay millisecond throttling, specify custom user-agents, and preview spider results against active compliance rules (such as respecting `robots.txt` guidelines and sanitizing PII parameters).
- **Audit Console Logs:** Log traces stream into a monospace developer command emulator.
- **1-Click Active Pipeline Promotion:** Easily save prototype roles fetched by the sandbox into your permanent tracker.

---

## 🔒 Security Architecture: Server-Side API Proxy
Our implementation separates critical API actions into a secure, server-side route library (`/server.ts`).
The browser client never communicates directly with external Large Language Models, safeguarding the `GEMINI_API_KEY` environment token from browser inspectors.

### Secure Endpoints:
* `POST /api/resume/cleanup` – Prepares raw txt files for tailoring.
* `POST /api/resume/compare` – Generates structural compatibility matches.
* `POST /api/outreach/draft` – Formulates polished follow-up message text.
* `POST /api/scraper/simulate` – Simulates compliant, auditable, throttling-safe crawl events.

---

## 🛠️ Setup & Running

To run the application locally or in containers, define the `GEMINI_API_KEY` in your environment.

### Local Development
1. **Initialize Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Keys:**
   Create a `.env` file mapped to `.env.example`:
   ```env
   GEMINI_API_KEY="YOUR_ACTUAL_SECRETS_KEY_GOES_HERE"
   ```

3. **Launch Server & Vite dev middlewares:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view.

---

## 🐳 Docker Deployment

Simplify deployment to Google Cloud Run, Kubernetes, or AWS ECS:

1. **Build Streamlined Image:**
   ```bash
   docker build -t qa-career-intelligence .
   ```

2. **Run Container Local Test:**
   ```bash
   docker run -p 3000:3000 -e GEMINI_API_KEY="YOUR_KEY" qa-career-intelligence
   ```
