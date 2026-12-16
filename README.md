# CIRVIA

CIRVIA is a friendship and coordination app prototype. This compact repository keeps the React/Vite app, Firebase configuration, Firestore rules, and shared domain logic.

## Run locally

1. Install Node.js 20+.
2. `cd apps/web`
3. `npm install`
4. Copy `.env.example` to `.env` and fill in your Firebase web-app configuration.
5. `npm run dev`

Build check: `npm run build`.

## Firebase setup

Create a Firebase project, enable Email/Password Authentication and Cloud Firestore, then deploy the rules in `firebase/firestore.rules` and indexes in `firebase/firestore.indexes.json` using the Firebase CLI from the `firebase` folder.

## Important status

This is an in-progress build, not a finished production app. Test Firebase configuration, authentication, Firestore rules, and messaging before real use. Never commit `.env` or private credentials.

## Update 2 (2026-12-16)
All 8 sections now have code (social.tsx + rules). Circles/meetups capped at 10 people; owner adds friends directly. Only domain tests run. NOT run: install, typecheck, build, rules/auth/two-user/mobile tests. No rules tests yet for availability, meetups, circles, posts. Feed loads all posts per author (no pagination).
