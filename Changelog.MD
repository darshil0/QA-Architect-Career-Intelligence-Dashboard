# Changelog - QA Architect Career Intelligence Node

All notable changes to this project are recorded here.

## [1.2.2] - 2026-06-07
### Enhanced & Hardened
- **Dynamic Skills Outreach Integration**: Connected the candidate's active custom skills array (`profile.skills`) to the AI outreach module, ensuring outreach drafts generate highly personalized professional summaries dynamically.
- **Robust Markdown JSON Parser Safeguard**: Implemented an automated wrapper cleaner (`safeParseJSON`) on the Express backend server to handle, isolate, and safely parse JSON payloads even if LLM outputs contain markdown code-block artifacts (e.g. ` ```json `), preventing runtime 500 parsing errors.

## [1.2.1] - 2026-06-07
### Fixed
- **Personalized Profile Realignment**: Replaced all instances of the mock candidate placeholders "Darren Miller" and initials "DM" with the user's correct name, initials, and email address (**Darshil Shah**, **DS**, and **darshils99@gmail.com**) across active layout contexts and structured resume mock-ups.

## [1.2.0] - 2026-06-07
### Changed
- **Typography & Clean Theme Configuration**: Linked the elegant fonts **Inter** (sans-serif) and **JetBrains Mono** (mono) inside the `@theme` block of Tailwind's global layout structure.
- **Cleaned Codebase and Unused Elements**: Removed the redundant `Header.tsx` wrapper to implement a fully unified application layout directly under `App.tsx`.
- **Configured Client Metadata**: Updated page title and HTML metadata in `index.html` to clearly brand the application as "QA Architect Career Intelligence Node".
- **Enhanced System Reliability**: Refined package and devDependency configurations, ensuring flawless type-checking and high-performance bundle generation.

## [1.1.0] - 2026-06-07
### Added
- **Interactive Search & Filtering**: Introduced a high-usability search and filter bar directly above the job pipelines collection in `JobDiscovery`.
  - Supports real-time text matching against Company name or Job Title fields.
  - Features a multi-select State routing dropdown allowing users to instant-filter by `Discovered`, `Applied`, `Interviewing`, `Offered`, or `Rejected` categories.
  - Implemented an elegant "Reset" fallback state trigger for quick clearing of search filters.

## [1.0.0] - 2026-06-07
### Added
- **Core Architecture Release**: Established a robust full-stack control system using Express with a Vite proxy bridge.
- **Compliance Scraper Emulator**: Engineered a Sandbox Scraping terminal view that displays auditable crawler logs matching robotic compliance rules.
- **Strict Anti-Hallucination Tailoring**: Enabled safe resume tuning with clear warnings when resume content misses key job criteria.
- **Dockerized Ready-To-Deploy Blueprint**: Created structural Docker instructions for zero-hassle cloud runner compilation.
