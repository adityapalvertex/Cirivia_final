# CIRVIA changelog

## 2026-12-16 session 1
Files created: `packages/domain/{package.json,tsconfig.json,src/{handle,availability,voting,index}.ts,test/domain.test.ts}`, `firebase/{firestore.rules,firebase.json,firestore.indexes.json}`, `firebase/rules-tests/{package.json,rules.test.mjs}`, `package.json`, `.gitignore`, `README.md`, `CIRVIA-HANDOVER.md`, `CIRVIA-CHANGELOG.md`, `NEXT-SESSION-PROMPT.md`, `docs/README-HANDOFF-original.md` (copy of the original README-HANDOFF.md).
Files modified: `tests/test.py`, `tests/probe.py` (hard-coded `/home/claude/cirvia/index.html` -> path relative to `prototype/index.html`).
Unchanged: `prototype/index.html`, `prototype/app.js`, `docs/*` originals, `README-HANDOFF.md`.
Features implemented: domain package (verified by tests). Rules + rules tests (unverified).
Bugs fixed: none in the prototype (none found in baseline run).

## Update 2026-12-16
Added Free time (saved per user, overlap with friends), profile editing, remove friend, and a rules block for availability. NOT run: install, build, rules tests, two-user tests. Still missing: Today, Circles, Meetups, Feed, friend profiles, component split. Next: npm install, build, rules tests, then Meetups.

## Update 2 (2026-12-16)
All 8 sections now have code (social.tsx + rules). Circles/meetups capped at 10 people; owner adds friends directly. Only domain tests run. NOT run: install, typecheck, build, rules/auth/two-user/mobile tests. No rules tests yet for availability, meetups, circles, posts. Feed loads all posts per author (no pagination).
