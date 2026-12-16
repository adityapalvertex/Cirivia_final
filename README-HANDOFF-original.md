# CIRVIA hand-off for another Claude

Read this file first. It lets a new Claude chat or account continue the work without the old conversation.

## What CIRVIA is
A premium private social platform for real friendships: private circles, shared free time, spontaneous meetups, voting on plans, and memories. It must not look like WhatsApp, Instagram or Facebook. Working name: CIRVIA.

## The owner and their constraints
- Uses an Android phone as the main device. Has limited access to a Windows PC. Is over 18.
- Very limited budget: no paid subscriptions, no billing, no credit card unless unavoidable. Never enable Firebase billing (Blaze).
- Does not want to write code or run terminal commands. AI should write, debug and test.
- Wants ONE permanent master project. Never create duplicate or competing versions.
- Replies should be short and lead with the answer (phone screen).
- Never claim something works unless it was actually tested. Never present simulated features as real.
- Do not redesign. Preserve the design language, layout and every feature.

## Design identity (keep)
- Fonts: Bricolage Grotesque (headings) and Hanken Grotesk (body).
- Accent: pine green #0E6B5B (light theme), #5ED3B4 (dark theme). Marigold `--sun` marks "common free time".
- Motif: overlapping circles (logo, free-now ring, overlap grid). Light and dark themes.

## What exists
| Path | What it is |
|---|---|
| `prototype/index.html` | The finished single-file prototype (CSS and JS inline). Open it in a browser. This is the reference for design and behaviour. |
| `prototype/app.js` | The same JavaScript as a separate source file. The build splices it between the `<script>` tags of index.html. |
| `docs/CIRVIA-technical-audit.md` | Audit of the prototype: 24 defects found and fixed, remaining limitations, first Firebase sketch. |
| `docs/CIRVIA-Phase-2-implementation-plan.md` | The Phase 2 plan: React migration, Firebase Auth, Firestore model, security rules, milestones, costs. The architecture diagram widget is not in the markdown export. |
| `tests/test.py`, `tests/probe.py` | Playwright scripts used for the browser checks (Chrome at /usr/bin/google-chrome, --no-sandbox). Paths may need editing. |

Prototype facts: hash routing, one state object `S`, full re-render with template strings, event delegation on `data-act` and `data-arg`, localStorage key `cirvia-demo-v3`. Eight areas: today, friends, messages, circles, availability, meetups, feed, profile.

## Agreed Phase 2 stack (do not add technologies without a reason)
Vite, React, strict TypeScript, React Router, Firebase modular SDK (Auth, Firestore, Hosting), Vitest, Testing Library, Playwright. A pure-TypeScript `domain` package (overlap, voting, time, validation). Repository interfaces with a demo adapter (prototype sample data) and a Firebase adapter.

## Milestones
M0 React foundation and UI parity on demo data. M1 auth, profile, handles, friend requests (recommended first). M2 circles and availability. M3 meetups and voting. M4 real-time messaging. M5 feed and notifications. M6 security, testing, launch preparation.

## Free-plan rules (verified 14-15 Dec 2026; re-check before relying on them)
- Firebase Spark (no billing): Auth, Firestore, Hosting. Cloud Functions and Cloud Storage need Blaze, so they are OUT. Spark limits email-link sign-in to 5 emails a day, so use email and password.
- Without Functions, poll locking is host-only on the client. Say plainly that this is weaker than a server-side lock.
- Firebase emulators need Node and Java. Not tested in any environment yet.
- Claude Artifacts cannot reach Firebase (blocked by the page's security policy).
- GitHub Codespaces free: 120 core-hours and 15 GB per month, no payment details to start.
- Replit's Starter plan is closed to new builders (Nov 2026). Not the default.
- The Claude sandbox used so far has no network for npm installs, so it cannot build or run the React app. Every milestone must be tested elsewhere (Codespaces) and only then reported as working.

## Repository state
- GitHub user: `adityapalvertex`. Repo: `https://github.com/adityapalvertex/Cirivia` (named `Cirivia`, not `cirvia`).
- Contains only `README.md` with the heading "Cirivia", on `main`. Currently PUBLIC. The owner wants it PRIVATE before real code goes in.
- Claude could read the public page but could NOT push: the Claude account's GitHub link did not reach the chat ("no GitHub account linked"). Write access is unverified.
- Fallback: Claude writes files, the owner uploads them on github.com (Add file, Upload files).
- Nothing has been pushed, modified or deleted. Development of Phase 2 has NOT started.

## Next steps
1. Check GitHub access first (list repos, read the README). Only if it works, test a harmless branch with one empty file. Report exactly what access exists.
2. Put the contents of this bundle into the repo (prototype/, docs/, tests/) without changing the prototype.
3. Make the repo private again.
4. Start M0 only after the owner approves.

## Open questions for the owner
- Keep the repo name `Cirivia` or rename?
- Chat earlier than the plan's order (accounts, then free time and meetups, then chat)?
- Google sign-in, or email and password only?
