# CIRVIA handover (16 Dec 2026)

## Honest status
This session ran in a sandbox where **npm/pip installs and Firebase are unreachable** (proxy refuses all but package-registry-less traffic; `npm view vite` failed). So no React app could be built and nothing could talk to Firebase. I did only what could be verified here. The product is **still a prototype**; no real accounts, no real multi-user data.

## Project overview
CIRVIA: private social app for real-life friendships: Today, Free time, Friends, Messages, Circles, Meetups, Feed, You. Identity: Bricolage Grotesque + Hanken Grotesk, pine green #0E6B5B / #5ED3B4 dark, marigold `--sun` for common free time, overlapping-circle motif. Owner constraints (from original handoff, `docs/README-HANDOFF-original.md`): Android main device, no paid services (never enable Blaze without explicit approval), one master project, short answers, never claim untested things work, no redesign.

## Completed (verified)
- Extracted/audited all handoff files; read README, audit, Phase 2 plan.
- Baseline: `tests/test.py` and `tests/probe.py` pass on the unchanged prototype (no page errors, no horizontal scroll on 8 pages at 1280/390; only error = Google Fonts blocked by sandbox). Test scripts were fixed to use repo-relative paths.
- `packages/domain`: handle validation + `pairId`, availability overlap (`windows`, `best`, `freeHours`, booked plans), poll lock decision (`decideLock`: host-only, no-votes, winner, tie) and `toggleVote`. Ported from `prototype/app.js`. 9 tests pass (`npm run test:domain`); `tsc --noEmit` clean.

## Written but UNVERIFIED
- `firebase/firestore.rules` (M1 scope only; default deny) and `firebase/rules-tests/rules.test.mjs` (~15 tests covering the Phase 2 plan's denial table for M1). Never executed. Expect to fix rule/test mistakes on first run. Known design gaps: `getAfter` handle-ownership check on profile create relies on the batch write; friendship `requesterName/requesterHandle` are unvalidated strings (add size limits); no rate limiting; no App Check.
- `firebase/firebase.json`, `firestore.indexes.json`.

## Pending (everything else)
M0 React/Vite/TS port with demo adapter + parity tests; M1 Auth (email+password+verification), onboarding (handle), profile, friend requests UI on Firebase adapter; M2 circles/availability; M3 meetups (Functions need Blaze — see below); M4 messaging; M5 feed/notifications; M6 hardening. Fonts must be self-hosted. See `docs/CIRVIA-Phase-2-implementation-plan.md`.

## Architecture (agreed)
Vite + React + strict TS + React Router + Firebase modular SDK + Vitest + Testing Library + Playwright. Screens use repository interfaces; `data/demo` adapter (prototype sample data) and `data/firebase` adapter (only place importing the SDK). `packages/domain` is framework-free and shared. Spark plan only for M0-M2. **Cloud Functions/Storage require Blaze: do not enable without owner approval.** Without Functions, poll locking is client-side host-only (weaker; say so).

## Folder structure
```
cirvia/
  prototype/index.html, app.js   original demo (UNCHANGED; build splices app.js into index.html)
  packages/domain/               TS domain logic + tests
  firebase/                      firestore.rules, indexes, firebase.json, rules-tests/
  tests/test.py, probe.py        Playwright checks of the prototype
  docs/                          audit, Phase 2 plan, original handoff README
```
(Planned but not created: apps/web, functions, legacy/, .github/workflows.)

## Database structure
See Phase 2 plan "Cloud Firestore data model". Implemented in rules so far: `users/{uid}`, `users/{uid}/private/{doc}`, `handles/{handle}` ({uid}), `friendships/{pairId}` ({users[2], requester, status pending|accepted, requesterName, requesterHandle, createdAt, respondedAt, schemaVersion}).

## Firebase configuration the owner must do (cannot be done by Claude)
1. Google account -> Firebase console -> create project(s) (dev first) on **Spark**; never upgrade without approval.
2. Add a Web app; copy the web config into `apps/web/.env.local` (public by design, not a secret; do not commit service-account keys).
3. Authentication -> Email/Password on; email-link off; enumeration protection on.
4. Firestore database (choose region; Mumbai `asia-south1` vs US, decision pending). Deploy `firebase/firestore.rules` only after `npm run test:rules` passes.
5. Install Node 20+, Java 21+, `npm i -g firebase-tools`. Easiest free route: GitHub Codespaces.

## Known issues
- Prototype loads Google Fonts (privacy, offline).
- Prototype state is localStorage only; "now" fixed to Mon 14 Dec 11:00.
- `probe.py` `hash_after_back` prints "" because the probe never navigates; the real back test is in `test.py` (`back_ok: true`).
- Open questions for owner: repo name `Cirivia`; chat earlier?; Google sign-in?; Firestore region; GitHub repo is public, should be made private before code is pushed.

## Testing results (this session)
| Suite | Result |
|---|---|
| tests/probe.py (hscroll x16, errors) | pass; only font-load errors |
| tests/test.py (30+ behaviour checks) | all true/expected |
| domain unit tests | 9/9 pass |
| domain typecheck | clean |
| Firestore rules tests | NOT RUN |
| Auth / Firestore integration, messaging, mobile on real device | NOT TESTED / NOT BUILT |

## Exact next steps
1. In an environment with network (Codespaces): `npm run test:domain`, then `npm run test:rules`; fix failures in rules/tests until green.
2. Scaffold `apps/web` (Vite React TS), move CSS vars into `tokens.css`, import `@cirvia/domain`.
3. Define repository interfaces + demo adapter; port Shell, Today, Friends... pages one at a time with parity against `prototype/` using `tests/test.py` ideas + screenshots.
4. M1: auth screens, onboarding transaction (batch: handles + users), friend request flow, two-browser Playwright e2e on emulators.

## Update 2026-12-16
Added Free time (saved per user, overlap with friends), profile editing, remove friend, and a rules block for availability. NOT run: install, build, rules tests, two-user tests. Still missing: Today, Circles, Meetups, Feed, friend profiles, component split. Next: npm install, build, rules tests, then Meetups.

## Update 2 (2026-12-16)
All 8 sections now have code (social.tsx + rules). Circles/meetups capped at 10 people; owner adds friends directly. Only domain tests run. NOT run: install, typecheck, build, rules/auth/two-user/mobile tests. No rules tests yet for availability, meetups, circles, posts. Feed loads all posts per author (no pagination).
