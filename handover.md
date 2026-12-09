Cupid's Algorithm: Handover

Status: Phases 0 to 3 complete in code. Not yet run end to end in a browser, and not yet connected to a live backend.
Source of truth: the Product Requirements Document (PRD), version 1.0, marked as the approved baseline.
Project location: /home/claude/cupids-algorithm (the latest packaged build is cupids-algorithm-phase3.zip).
Published prototype (superseded): https://claude.ai/artifact/2SN561ig8sFFCgN1BJYgVC

1. What the product is

Cupid's Algorithm is a privacy-first relationship intelligence platform for adults. It helps people understand what they need in a relationship, compare the people they're considering on the dimensions that matter to them, and keep private reflections. Public dating and matchmaking come later, after the private tools are stable.

Core principles, taken from the PRD:

Private data stays on the device by default. Cloud sync needs explicit, granular consent.
A score is a reflection aid, not a prediction of success.
Unknown is not zero. Missing information is excluded from scores.
Dating and discovery are off until a user opts in.
AI only sees what the user explicitly authorises (Phase 4).
2. Phase summary
Phase	Scope (from PRD section 13)	Status
0	Project audit and setup	Complete
1	Design system, responsive shell, landing, onboarding, dashboard	Complete
2	Authentication and data (local-first storage, export, consent, RLS migration)	Complete in code. Backend not connected.
3	Relationship intelligence (assessments, candidates, scoring, comparison, journal)	Complete in code
4	Cupid Intelligence (AI layer)	Not started
5	Commercial readiness (Paystack, entitlements, hosting, monitoring)	Not started
6	Beta and production	Not started
Phase 0: Audit and setup
Created the project scaffold: React, Vite, TypeScript, ESLint, Vitest, and an .env.example that separates browser-safe values (VITE_ prefix) from server-only secrets.
Audited the earlier single-file prototype. Documented what carries over, what gets rewritten, and the gaps against the PRD (in docs/audit.md).
Wrote environment rules (docs/environments.md) and migration rules (docs/migrations.md).
Phase 1: Frontend foundation
Design tokens (ivory, blush, dusty rose, burgundy, ink) as CSS variables, with automatic dark mode from the device setting or a data-theme override.
Tailwind CSS v4, wired to the tokens.
Shared components: Button, Card, PageHeader, Steps (accessible progress).
Responsive shell: a top navigation bar on desktop and a bottom bar on phones. Discover is absent on purpose until opt-in.
Landing page, four-step skippable onboarding, and a dashboard with empty states.
Placeholder routes for modules in later phases.
Phase 2: Authentication and data
Local-first storage: an IndexedDB store (idb) for profile, consents, criteria, candidates, journal and assessment results.
Export and restore: downloads all data as a versioned JSON file. Restores are validated with Zod first, and an invalid file changes nothing. Restoring asks for confirmation.
Delete local data: two taps (a published page can't show a confirm dialog).
Profile page: display name, country, time zone, data controls, and account status.
Consent records: granular consent types (CLOUD_SYNC, AI_CONTEXT_PROCESSING, SOCIAL_DISCOVERY, PROFILE_VISIBILITY, MARKETING_COMMUNICATIONS), each stored with the policy version agreed to.
Auth helpers and sign-in page: sign up, sign in, password reset via Supabase. Without Supabase configured, the app runs in guest mode and says so.
Migration 0001_init.sql: profiles, settings, consents, candidates and journal tables, with row-level security on every table and a trigger that creates a profile on sign-up.
Phase 3: Relationship intelligence
Schema v2: criteria with weights, evaluations with a score (or null), a confidence level (observed, uncertain, unknown) and notes, green and concern flags, journal categories, and versioned assessment results.
Default dimensions: the PRD's eight (physical attraction, intellectual connection, emotional connection, values and beliefs, lifestyle, communication, long-term potential, reciprocity), all weighted 1 by default.
Scoring (src/lib/scoring.ts): weighted score = Σ(score × weight) / Σ(weight), shown as a percentage out of 100. Unknown and unscored dimensions are excluded. Dimensions with a weight of 0 are ignored. If nothing is observed, the result is "not enough information", not zero. Also returns coverage, aligned dimensions (observed and 7 or above), and dimensions worth discussing (4 or below, or unsure).
Assessments (src/lib/assessments.ts): three versioned assessments (relationship goals, communication style, boundaries and non-negotiables). Five-point scale, averaged per area, with plain-language bands rather than clinical labels. Every result is kept.
Know Yourself: list, answer form (all questions required), results view, and retake. Previous results are retained.
Compatibility: add a person by alias, rate them on each dimension with an explicit "not observed yet" option, a live reading, green and concern flags, notes, archive (two taps), and a ranked comparison view.
Criteria page: adjust each weight from 0 to 5, add custom dimensions, remove custom ones, and reset to defaults (two taps).
Journal: private entries with category, optional link to a person, search, category filter, and two-tap delete.
Dashboard: shows real counts and recent entries.
Data layer: TanStack Query hooks, so lists refresh after every write.
3. Project structure
cupids-algorithm/
├── docs/
│   ├── audit.md              Phase 0 audit of the prototype and gaps against the PRD
│   ├── environments.md       Dev, staging and production rules, secret handling
│   └── migrations.md         Database and IndexedDB migration rules
├── supabase/
│   └── migrations/
│       ├── .gitkeep
│       └── 0001_init.sql     Profiles, settings, consents, candidates, journal, RLS
├── src/
│   ├── components/
│   │   ├── layout/AppShell.tsx       Navigation, loading and onboarding guard
│   │   └── ui/                       Button, Card, PageHeader, Steps
│   ├── features/data.ts              TanStack Query hooks for reads and writes
│   ├── lib/
│   │   ├── assessments.ts            Versioned assessment definitions and scoring
│   │   ├── assessments.test.ts
│   │   ├── auth.ts                   Supabase client and auth helpers
│   │   ├── criteria.ts               PRD default dimensions
│   │   ├── env.ts                    Zod validation of browser-safe env variables
│   │   ├── exportSchema.ts           All Zod schemas and types, export version 2
│   │   ├── exportSchema.test.ts      Import validation tests
│   │   ├── goals.ts                  Onboarding goal options
│   │   ├── scoring.ts                Weighted scoring with unknown handling
│   │   ├── scoring.test.ts
│   │   └── storage.ts                IndexedDB store, export, restore, wipe (DB v2)
│   ├── pages/
│   │   ├── Compatibility.tsx         Ranked list, comparison and add
│   │   ├── CandidateDetail.tsx       Rating editor, live reading, flags
│   │   ├── ComingSoon.tsx            Placeholder for Phase 4
│   │   ├── Criteria.tsx              Weights and custom dimensions
│   │   ├── Dashboard.tsx
│   │   ├── Journal.tsx
│   │   ├── KnowYourself.tsx          Assessment list, answers and results
│   │   ├── Landing.tsx
│   │   ├── Onboarding.tsx
│   │   ├── Profile.tsx               Details, account, cloud sync, data controls
│   │   └── SignIn.tsx
│   ├── state/session.tsx             Profile and consent state, backed by IndexedDB
│   ├── styles/index.css              Design tokens and base styles
│   ├── App.tsx                       Routes
│   └── main.tsx
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
4. Running it
bash
npm install
cp .env.example .env.local     # add Supabase values only if you have a project
npm run dev                    # local server at http://localhost:5173

Other scripts: npm run build, npm run lint, npm run typecheck, npm test.

Without Supabase values, the app runs fully in guest mode. All data stays in the browser.

5. Verification status
Check	Result
TypeScript (tsc --noEmit)	Passing
ESLint	Passing
Vitest (12 tests: scoring, assessments, import validation)	Passing
Production build (vite build)	Passing, with a chunk-size warning
Browser run-through of any screen	Not done
Mobile layout on a real device	Not done
WCAG 2.2 AA contrast check	Not done
0001_init.sql run against Postgres or Supabase	Not done
Sign-up, verification and reset against a real project	Not done
Row-level security isolation tests	Not done
6. Known gaps and mismatches

These are things a reviewer should know about before relying on the build.

The SQL schema doesn't match the app yet. 0001_init.sql was written before the Phase 3 data model. The candidates table has values, green_flags and red_flags columns, but the app now uses evaluations and flags. The journal_entries table has no category column. A 0002 migration is needed before any sync work.
Cloud sync is not built. The consent switch records the user's choice, but nothing is uploaded. The Profile page says so.
Account deletion is not built. The PRD requires it. The browser can't delete an auth user, so it needs a server-side function with the service-role key. Only local data deletion exists.
Audit events are not built. The audit_events table from the PRD is not in the migration.
Feelings over time are not tracked. The PRD asks for this. Evaluations keep only the latest score, with no history.
Phase 2 candidate data is discarded on upgrade. Database version 2 clears old candidate records. No real user data was affected, because Phase 2 had no screen for creating candidates.
Assessment wording and default weights are product decisions. They're reasonable starting points, not validated instruments, and need review.
Consent isn't yet enforced anywhere. Consent is recorded but nothing checks it before an action. This matters most for sync and AI.
Nothing has been user-tested. Copy, layout and flow have not been checked with real people.
Removed candidates leave journal links dangling. Deleting a person doesn't clear the link on journal entries. The UI shows the entry as unlinked, but the stored ID remains.
Deleting a custom dimension leaves orphaned scores. Evaluations for removed criteria are ignored by scoring, but they stay in storage.
7. Decisions made, and why
Decision	Reason
Used the PRD's eight dimensions, not the prototype's fifteen parameters	The PRD is the approved baseline. The Phase 0 audit recommended this.
Unknown is excluded from scores, never zero	PRD 3.3 and acceptance test 12. The prototype broke this rule.
Local-first with IndexedDB	PRD 5.5. Private data is not uploaded just because someone signs in.
Two-tap confirmations instead of confirm()	Published pages can't show native dialogs.
Versioned assessments, with results kept	PRD 3.2. Changing a question must not invalidate old results.
Plain-language bands, not clinical labels	PRD 3.2. The platform must not present these as validated diagnoses.
Tailwind v4 with design tokens	PRD 5.2 specifies Tailwind. Tokens keep dark mode and brand colours in one place.
TanStack Query for data	PRD 5.2 specifies it. Keeps lists consistent after writes.
Export version 2, with strict validation on restore	Protects users from corrupt or foreign files.
8. Open decisions for the product owner
Candidate identity: keep aliases only, or allow real names locally? The PRD says anonymous identifiers.
Weights: should defaults stay equal, or should some dimensions start higher?
Pricing: the PRD's ₦2,500 and ₦5,000 figures are hypotheses. They need validation before Phase 5.
Hosting: which provider for the production frontend?
Supabase region: affects data residency and the Nigeria Data Protection Act review.
Legal review: the privacy policy version 2026-12-01-draft needs a lawyer.
9. Recommended next steps

In order:

Run it. Install, start the dev server, and click through onboarding, one candidate with ratings, the comparison view, the journal, and export and restore.
Apply 0001_init.sql to a development Supabase project. Test sign-up, and confirm that one account cannot read another's rows.
Write 0002 migration to align the SQL schema with the Phase 3 data model (see gap 1).
Build cloud sync for the profile and consent records first, then candidates and journal. Enforce consent before every upload.
Build account deletion as a server-side function, with an audit record and a documented retention schedule.
Phase 4 (Cupid Intelligence): build the AI provider abstraction, the context-selection and consent checks, and output validation. This needs an AI provider key and a decision on what the AI is allowed to see.
10. Packaged files
File	Contents
cupids-algorithm-phase0.zip	Scaffold and documentation
cupids-algorithm-phase1.zip	Design system, shell and onboarding
cupids-algorithm-phase2.zip	Storage, export, auth and migration
cupids-algorithm-phase3.zip	Relationship intelligence (latest, supersedes earlier zips)
HANDOVER.md	This document

The later zips contain everything from the earlier ones, so phase3.zip is the one to use.