# CIRVIA Phase 2 implementation plan

Dec 14, 2026 · @Guru

Build Phase 2 as a React and TypeScript app on Firebase, in a separate development environment, and start with accounts and friendships. Claude Artifacts cannot reach Firebase, so it can host the plan and a no-backend demo but cannot run or test the real product.

## Summary and first milestone

**Recommended first milestone (M1): sign up, verify email, log in, choose a handle, edit your profile, send and accept friend requests.** Every other feature depends on identity and on who is allowed to see whom. It is also where security mistakes are most costly, so it should be built and tested first, against the Firebase emulators, with its security rules covered by automated tests before any other data exists.

**What carries over unchanged.** The look (colours, type, circles motif), the eight pages, the free-time overlap logic and the meetup voting rules. The existing CSS becomes design tokens and component styles. The overlap and voting logic moves into a framework-free `domain` package that the web app, Cloud Functions and a future Android app can all use.

**What changes.** Every simulated item becomes a real service: sign-in, shared data, other people, notifications and privacy enforcement. A “demo” data adapter stays in the code so the app still runs without Firebase and the prototype’s behaviour is preserved as a test baseline.

**What you need to start.** A Google account for a Firebase project, a computer with a current Node.js LTS release, a recent Java JDK for the emulators, and Git (check the Firebase CLI docs for the exact versions). Functions and Storage need the pay-as-you-go Blaze plan. Everything in M1 fits the free Spark plan.

## What can be done in Artifacts and what cannot

Artifacts can hold the plan, the design tokens and a no-backend demo. It cannot talk to Firebase, so it cannot be the development environment for the real app. This follows from the page rules the artifact server states: a published page may not make fetch, XMLHttpRequest or WebSocket calls to other hosts. The Firebase SDKs use exactly those connections to reach Authentication and Firestore. The `db` capability that artifacts offer is the platform’s own store, not Firestore, and has no Firebase security rules.

This session’s sandbox was checked directly. It has Node 22, the TypeScript compiler, Git, Chrome and Playwright, and it has Java. It has no Firebase CLI, and package installs from the npm registry are refused on this account, so the emulators cannot be installed or run here.

| Task | In Artifacts or this sandbox | Needs your computer or a Firebase project |
| --- | --- | --- |
| Keep the plan, decisions and design tokens | Yes, in this doc and the attached project |  |
| Port the prototype’s CSS into tokens and components | Yes, as source files | Build and preview with Vite |
| Write and unit-test the `domain` logic (overlap, voting, time) | Yes, plain TypeScript tests run with Node here | Run again in CI |
| Typecheck pure TypeScript | Yes, the compiler is installed | Full app typecheck needs installed dependencies |
| Test the existing UI in a real browser | Yes, Playwright and Chrome work here against local files | Cross-browser and device testing |
| Draft React code, `firestore.rules`, indexes and Functions as files | Yes, as text delivered to you as a download | Install, build and run them |
| Run a React and Vite build | No, installs are refused | Your computer or CI |
| Run the Firebase Emulator Suite and rules tests | No | Your computer or CI |
| Sign-in, Firestore, Storage, push, email delivery | No, blocked by the page rules | Firebase project |
| Deploy to Firebase Hosting | No | Firebase CLI with your Google login |
| Build, sign and test an Android app | No | Android Studio and a Play Console account |
| Host a no-backend React demo | Possible as a multi-file page using React from a CDN. Not verified in the viewer | Not a substitute for the real app |

Two practical routes to a real build. First, Claude Code on your computer or a Git repository connected to a Claude session, where installs and emulators work and Claude can write, run and fix code. Second, you run the commands yourself from step-by-step instructions. Either way, this doc and the project stay the shared plan.

## Migrating to React and project structure

Port the prototype page by page rather than rewriting it, so the design and behaviour stay recognisable at every step. The stack is Vite, React, strict TypeScript, React Router, the Firebase modular SDK, Vitest with Testing Library, and Playwright. State lives in React context and hooks over repositories that subscribe to Firestore. There is no Redux and no extra state library.

*Diagram: Screens depend on interfaces, never on Firebase directly (App layers · screens, interfaces, adapters, Firebase)*

Screens call repository interfaces. The demo adapter keeps the prototype’s behaviour, and the Firebase adapter replaces it one feature at a time. The shared domain package is used by the app and by Cloud Functions.

### Migration steps

1. Freeze the current prototype in `legacy/prototype/` as a read-only reference. Keep the audit’s Playwright script as the parity test.
2. Move the CSS variables, dark-theme blocks and fonts into `tokens.css` unchanged. Split the component styles into CSS Modules and keep the class names where practical.
3. Extract the overlap, locked-plan, voting and handle-validation logic into `packages/domain` as pure TypeScript with tests ported from the audit.
4. Define repository interfaces such as `FriendRepo` and `MeetupRepo`. Write a `demo` adapter that reproduces the prototype’s sample data and browser storage, and a `firebase` adapter. Screens import only the interfaces.
5. Port the pages in this order: shell and theme, Today, Friends, Free time, Meetups, Messages, Circles, Feed, You. Each page must pass the parity test on the demo adapter before it moves on.
6. Switch one feature at a time to the Firebase adapter behind a flag as its milestone lands. Replace hash routes with path routes and add a Hosting rewrite to `index.html`.
7. Compare Playwright screenshots of the prototype and the React app at 1280 px and 390 px. Any visible difference is a bug unless deliberately approved.

### Project structure

```text
cirvia/
├─ apps/web/                  React + Vite client
│  ├─ src/app/                shell, routes, providers, error boundary
│  ├─ src/features/           auth, today, friends, circles, messages,
│  │                           availability, meetups, feed, profile, notifications
│  ├─ src/data/repositories/  interfaces only
│  ├─ src/data/demo/          prototype sample data adapter
│  ├─ src/data/firebase/      Firestore and Auth adapters, typed converters
│  ├─ src/components/         Avatar, Stack, Chip, Switch, Modal, Toast
│  ├─ src/styles/             tokens.css, base.css
│  └─ e2e/                    Playwright tests
├─ functions/                 Cloud Functions in TypeScript
├─ packages/domain/           pure TypeScript: availability, voting, time, validation
├─ firebase/                  firestore.rules, indexes, storage.rules, firebase.json
│  └─ rules-tests/            security rule tests
├─ legacy/prototype/          the current single file, reference only
└─ .github/workflows/         lint, tests, emulator tests, deploy
```

Three conventions keep it maintainable. Only `data/firebase` may import the Firebase SDK. Times are stored as UTC timestamps and converted to the viewer’s time zone at the edge. There are three Firebase projects, `dev`, `staging` and `prod`, selected by aliases in `.firebaserc`.

### Keeping a future Android app cheap

- Anything that must be correct, such as locking a poll, sending a notification or creating a chat, runs in Cloud Functions, so every client gets the same result.
- The data model uses plain documents and UTC timestamps with no web-only tricks, so a native client can read it unchanged.
- Email sign-in, Firestore, Storage and Cloud Messaging all have Android SDKs that use the same project and the same security rules.
- Recommended route: ship the installable web app first, wrap it with Capacitor for Google Play using a native push plugin, and consider a native Kotlin app only if the wrapper proves limiting. A native app would reuse the backend and reimplement only the `domain` logic that is not server-authoritative.

## Firebase Authentication for email sign-up and login

Use email and password sign-in with mandatory email verification, and use that verification in the security rules. Email-link sign-in is a poor fit for the free plan: Firebase’s published limits allow only 5 sign-in-link emails a day on Spark, against 25,000 on Blaze ([Firebase Auth limits](https://firebase.google.com/docs/auth/limits)).

### Setup

1. Create three Firebase projects (`dev`, `staging`, `prod`) and register a web app in each.
2. In Authentication, enable the Email/Password provider. Leave email-link sign-in off.
3. Set a password policy in the console, and turn on email enumeration protection so the sign-in form does not reveal which addresses exist.
4. Add your domains to the authorised domains list. Localhost is allowed for development.
5. Customise the verification and password-reset email templates, then configure a custom sender domain before public launch. Default senders are more likely to land in spam.
6. Enable App Check with reCAPTCHA on web before launch, and Play Integrity when the Android app arrives.

### Flows

| Flow | How it works |
| --- | --- |
| Register | `createUserWithEmailAndPassword`, then `sendEmailVerification`, then a “check your inbox” screen |
| Verify | The user opens the link, returns to the app, and the app reloads the user to read `emailVerified` |
| Onboarding | After verification, the user picks a handle and display name. One transaction reserves `handles/{handle}` and creates `users/{uid}` |
| Log in and out | `signInWithEmailAndPassword`, session kept with local persistence, `signOut` clears it |
| Reset password | `sendPasswordResetEmail`, which always reports success so addresses are not revealed |
| Change email or password | Requires a recent sign-in, so the app asks for the password again |
| Delete account | A Function removes the user’s documents, handle and files, then the auth record. Google Play requires an in-app way to request deletion |

### Rules of the design

- The Firestore rules treat an unverified user as signed out for anything social, using `request.auth.token.email_verified`.
- Email addresses are never stored in public profile documents. Friends find each other by handle.
- The Spark plan limits email sending to 1,000 verification emails and 150 password-reset emails a day. That is enough for early testing and should be re-checked before any launch push.
- Phone sign-in is not planned. It bills per SMS and adds abuse risk.

## Cloud Firestore data model

Every document that only some people may see carries the ids of those people, or sits under a parent document that does. Firestore rules cannot search or join, so access must be checkable from the document itself or from one parent lookup. Each lookup in a rule is billed as a read.

| Path | Holds | Who can read | Who can write |
| --- | --- | --- | --- |
| `users/{uid}` | Display name, handle, bio, status line, avatar tone, status of free, busy or away | The user and accepted friends | The user |
| `users/{uid}/private/settings` | Privacy and notification settings | The user | The user |
| `users/{uid}/devices/{token}` | Push tokens | The user | The user |
| `handles/{handle}` | `{uid}`, which reserves a handle and makes it unique | Anyone signed in can get one, nobody can list | Create for yourself, delete your own |
| `friendships/{pairId}` | `users[2]`, `requester`, `status`, name and handle snapshots. `pairId` is the two uids sorted and joined | The two users | Requester creates as pending, the other user accepts, either deletes |
| `circles/{circleId}` | Name, blurb, tone, `ownerId`, `memberIds[]` | Members | Owner edits details. Members are added by a Function that checks friendship |
| `circles/{circleId}/memories/{id}` | Title, place, note, attendee ids, date | Members | Members create, authors delete |
| `circles/{circleId}/posts/{id}` | Feed post: text, mood, `authorId`, `createdAt` | Members | Members create, authors delete |
| `circles/{circleId}/posts/{id}/likes/{uid}` and `/comments/{id}` | Reactions and replies | Members | Own like or comment only |
| `circles/{circleId}/meetups/{id}` | Title, place, host, status, options with UTC start and end, locked option, `goingIds[]` | Members | Members create as voting. Locking and cancelling run in a Function |
| `circles/{circleId}/meetups/{id}/votes/{uid}` | `optionIds[]` | Members | Own vote while voting |
| `circles/{circleId}/meetups/{id}/rsvps/{uid}` | Going, maybe or no | Members | Own RSVP |
| `users/{uid}/availability/{weekId}` | Time zone and free ranges per day, an `audience` field | The user, and friends when audience allows | The user |
| `chats/{chatId}` | `type`, `memberIds[]`, last message preview. Direct chats use the `pairId`. Circle chats use the circle id | Members | Created by a Function |
| `chats/{chatId}/messages/{id}` | `senderId`, text up to 2,000 characters, `createdAt`, optional poll reference | Members | Members create as themselves. Messages are never edited |
| `chats/{chatId}/reads/{uid}` | `lastReadAt`, used for unread counts and real read receipts | Members, if receipts are on | Own document |
| `pulses/{id}` and `/responses/{uid}` | Spontaneous invite: sender, recipients, text, place, time, replies | Sender and recipients | Sender creates, recipient replies |
| `notifications/{uid}/items/{id}` | Type, text, link, read flag | The user | Functions create. The user may only mark read |

### Why it is shaped this way

- **Handles are a separate collection** so uniqueness is enforced by a transaction and friends can be found by exact handle without a searchable directory of users.
- **Friendship snapshots** store the requester’s name and handle on the request, so the recipient can show it without being allowed to read a stranger’s profile.
- **Votes and RSVPs are one document per person.** Nobody overwrites anyone else, and each write is a single small document.
- **Locking is a Function.** It runs in a transaction, requires the host, accepts the host’s choice when votes tie, and writes the locked time and `goingIds[]`. The overlap view then treats that time as busy, as the prototype now does.
- **Feed audiences start with one circle.** “All friends” posts need a per-post list of allowed readers that only a Function can set safely, so they come later.
- **Availability visibility is the hardest rule.** The first version supports “friends” only. Per-circle and “only people I pick” need a viewer list maintained by a Function whenever friendships, circles or privacy settings change.
- **Schema versioning.** Every document has a `schemaVersion` field so later migrations can be scripted.
- **Indexes** go in `firestore.indexes.json` and are tested in the emulator, for example friendships by member, messages by time, and meetups by status.

## Security rules and how to test them

The rules are the only thing between one user’s data and everyone else, because the web app’s code runs on the user’s device and can be changed by them. Deny everything by default, allow narrowly, validate every field that matters, and let only Cloud Functions write anything a user must not forge.

### Principles

1. Default deny. A final `match /{document=**}` rule refuses anything not listed.
2. Identity comes from `request.auth`, never from a field the client sends. A sender id in a message must equal the signed-in uid.
3. Social access requires a verified email, using `email_verified`.
4. Timestamps use `request.time`, so clients cannot back-date messages or votes.
5. Fields are validated for type, length and allowed keys. Updates list the only keys that may change.
6. Membership lists such as `memberIds` and friendship status change only through rules that forbid self-promotion or through Functions.
7. Rule lookups with `get()` and `exists()` cost reads and are capped per request. Keep each rule to one or two lookups, and check the current limits in the Firebase docs.

### Representative rules (draft, to be tested before use)

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function signedIn() { return request.auth != null; }
    function verified() { return signedIn() && request.auth.token.email_verified == true; }
    function isSelf(uid) { return signedIn() && request.auth.uid == uid; }
    function pairId(a, b) { return a < b ? a + '_' + b : b + '_' + a; }
    function friendDoc(uid) {
      return /databases/$(db)/documents/friendships/$(pairId(request.auth.uid, uid));
    }
    function isFriend(uid) {
      return exists(friendDoc(uid)) && get(friendDoc(uid)).data.status == 'accepted';
    }
    function isMember(cid) {
      return verified() && request.auth.uid in
        get(/databases/$(db)/documents/circles/$(cid)).data.memberIds;
    }

    match /users/{uid} {
      allow read: if isSelf(uid) || (verified() && isFriend(uid));
      allow create: if isSelf(uid) && verified();
      allow update: if isSelf(uid);
      allow delete: if false;
      match /private/{doc} { allow read, write: if isSelf(uid); }
    }

    match /friendships/{pid} {
      allow read: if signedIn() && request.auth.uid in resource.data.users;
      allow create: if verified()
        && request.resource.data.requester == request.auth.uid
        && request.resource.data.status == 'pending'
        && request.resource.data.users.size() == 2
        && request.auth.uid in request.resource.data.users;
      allow update: if signedIn()
        && request.auth.uid in resource.data.users
        && request.auth.uid != resource.data.requester
        && resource.data.status == 'pending'
        && request.resource.data.status == 'accepted'
        && request.resource.data.diff(resource.data).affectedKeys()
             .hasOnly(['status', 'respondedAt']);
      allow delete: if signedIn() && request.auth.uid in resource.data.users;
    }

    match /circles/{cid} {
      allow read: if signedIn() && request.auth.uid in resource.data.memberIds;
      allow create: if verified()
        && request.resource.data.ownerId == request.auth.uid
        && request.resource.data.memberIds == [request.auth.uid];
      allow update: if isSelf(resource.data.ownerId)
        && request.resource.data.memberIds == resource.data.memberIds
        && request.resource.data.ownerId == resource.data.ownerId;
      allow delete: if false;
      match /meetups/{mid}/votes/{uid} {
        allow read: if isMember(cid);
        allow write: if isSelf(uid) && isMember(cid)
          && get(/databases/$(db)/documents/circles/$(cid)/meetups/$(mid)).data.status == 'voting';
      }
    }

    match /notifications/{uid}/items/{id} {
      allow read: if isSelf(uid);
      allow update: if isSelf(uid)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['read']);
      allow create, delete: if false;
    }

    match /{document=**} { allow read, write: if false; }
  }
}
```

Storage rules follow the same pattern: avatars writable only by their owner, limited to images under 2 MB, and circle photos checked against circle membership.

### Rule tests that must pass before any deploy

| Case | Expected |
| --- | --- |
| Signed-out request to any path | Denied |
| Unverified user creates a friend request, post or message | Denied |
| User reads a stranger’s profile, a circle they are not in, or another user’s notifications | Denied |
| User accepts a friend request they sent | Denied |
| User edits `memberIds` to add themselves to a circle | Denied |
| User sends a message with someone else’s id as sender | Denied |
| User edits or deletes a sent message | Denied |
| User votes in another person’s name, or after a poll is locked | Denied |
| User writes a meetup’s status, locked time or going list | Denied |
| Member reads a circle’s posts, memories and meetups | Allowed |
| Accepted friend reads a profile | Allowed |

Run these with `@firebase/rules-unit-testing` against the emulator in CI on every pull request. A failing rules test blocks the deploy. Add App Check, per-user rate limits in Functions for sensitive actions, and a way to block and report users before any public launch.

## Feature migration map

No prototype feature is dropped. Each one keeps its screen and gains a real backend, and the sections that were only simulated are named so they are not mistaken for finished work.

| Prototype feature | Production home | What becomes real | Milestone |
| --- | --- | --- | --- |
| Sidebar, tabs, More sheet, skip link, theme | `AppShell`, React Router paths, tokens | Real URLs and Back behaviour. Theme preference saved to the account | M0 |
| Today: best shared time, free-now strip, votes, coming up | `features/today`, `domain/availability` | Live data from friends and circles | M2 |
| Profile and “You” settings | `users/{uid}`, `private/settings`, avatar in Storage | Edits saved to the account. Avatar upload needs Blaze | M1 |
| Friends, requests, add by handle | `friendships`, `handles` | Real requests between real accounts | M1 |
| Circles, members, memory timeline, new circle | `circles` and subcollections | Membership enforced by rules. Adding members goes through a Function | M2 |
| Free-time grid, overlap, locked plans | `availability` and `domain/availability` | Real friends’ availability with time zones, visible by the privacy setting | M2 |
| Meetups: polls, tie choice, lock, RSVP | `meetups`, `votes`, `rsvps`, `lockMeetup` Function | Votes by real people, one vote each, locking checked on the server | M3 |
| Spontaneous “free right now” | `pulses` and push | Real recipients and replies | M5 |
| Messages: direct and circle chats, unread, drafts | `chats`, `messages`, `reads` | Real-time delivery. Drafts stay on the device | M4 |
| Feed: posts, likes, replies, delete own | `circles/{id}/posts` | Posts visible only to the circle. “All friends” later | M5 |
| Notifications bell and preferences | `notifications`, Cloud Messaging | Created by Functions. Real push on web and Android | M5 |
| Privacy settings | `private/settings` plus rules | See the table below | M2 to M5 |
| Browser storage and “Reset demo data” | Firestore offline cache and an emulator seed script | Reset becomes a developer command, not a user button | M0 |
| “What is simulated” sheet | Retained in demo mode only | Removed from the real app once nothing is simulated | M1 onward |

### Which privacy settings become enforceable

| Setting | Today | In production |
| --- | --- | --- |
| Who sees my free time | Stored label | Enforced by rules and a viewer list. “Friends” first, finer options in M2 |
| Feed audience rule | Applied in the composer | Enforced because every post belongs to one circle |
| Memories visible to | Stored label | Enforced by attendee lists on memory documents |
| Free-now ring | Applied | Applied, and hidden from friends when off |
| Read receipts | Stored label | Real, using `reads/{uid}`. When off, other people’s read markers are also hidden from you |
| Findable by handle | Message only | Enforced by removing or keeping the handle document |

The prototype’s tag of “Needs a server” disappears only for settings that rules or Functions really enforce.

## Local testing and deployment

Develop against the Firebase Emulator Suite so nothing touches real data and nothing is billed. The same tests then run in CI before every deploy.

### Daily commands

```text
npm install -g firebase-tools
firebase login
firebase init firestore functions hosting storage emulators

npm run dev                                  # Vite dev server
firebase emulators:start --import=./seed     # Auth, Firestore, Functions, Storage, Hosting + UI on :4000
npm test                                     # Vitest: domain and components
npm run test:rules                           # rules tests inside the Firestore emulator
npm run e2e                                  # Playwright against the emulators
firebase use staging && firebase deploy      # rules, indexes, functions, hosting
firebase hosting:channel:deploy pr-123       # temporary preview URL for a pull request
```

The web app connects to the emulators only when an environment flag is set. The `seed` folder recreates the prototype’s eight people, circles, week of availability and polls as emulator data, so a developer sees familiar screens on day one. Verification emails are not sent in the emulator. The link appears in the emulator UI.

### Test layers

| Layer | Tool | Covers |
| --- | --- | --- |
| Unit | Vitest | `domain`: overlap, locked plans, tie handling, handle rules, time zones |
| Component | Testing Library | Forms, switches, modals, keyboard behaviour |
| Security rules | `@firebase/rules-unit-testing` | The table in the rules section |
| Functions | Emulator and `firebase-functions-test` | Lock a poll, create a chat, add a member, notifications |
| End to end | Playwright with two browser contexts | Two real users: request and accept, send and receive, vote and lock |
| Visual parity | Playwright screenshots | React pages against `legacy/prototype` at 1280 px and 390 px |
| Accessibility | `axe` inside Playwright, plus manual screen reader checks | Keyboard paths, names, contrast |

Continuous integration on GitHub Actions runs lint, typecheck, unit, rules, Functions and end-to-end tests on every pull request. A merge to `main` deploys to staging. Production deploys need a manual approval.

### Environments and release

- Three projects: `dev`, `staging`, `prod`. Only `prod` holds real user data.
- The Firebase web configuration is public by design and is not a secret. Real secrets, such as an email provider key, go in Secret Manager for Functions.
- Hosting serves the built app with a rewrite to `index.html`. Hashed asset files get long cache lifetimes, which also keeps data transfer low.
- Roll back a bad web release from the Hosting release history. Roll back rules by redeploying the previous commit.
- Before launch: budget alerts, scheduled Firestore backups (these need billing enabled), error reporting, and a written privacy policy and data deletion process.

## Build order and why

Build in the order of dependency and risk: the foundation first, then identity, then the product’s differentiator, then the features people expect from any social app. Durations are rough planning figures for one developer working with Claude, not commitments.

| Milestone | Scope | Why here | Done when |
| --- | --- | --- | --- |
| M0 Foundation (about 1 week) | Repo, tooling, CI, tokens, app shell, all eight pages on the demo adapter | Proves the React port matches the prototype before any backend risk is added | Parity and screenshot tests pass; the app looks and behaves like today’s prototype |
| **M1 Accounts and friends (about 1 to 2 weeks)** | Sign up, verify, log in, reset, handle onboarding, profile, friend requests, rules, rule tests, staging deploy | Everything else depends on identity and who may see whom, and the rules are the highest-risk code | Two real accounts become friends on staging; the rules table passes; no unverified access |
| M2 Circles and free time (about 2 weeks) | Circles, members through a Function, availability with time zones, overlap, Today hero | The differentiator, and it is cheap to run because it needs few live listeners | Two users see the same overlap; privacy “friends” enforced by rules |
| M3 Meetups (about 1 to 2 weeks) | Polls, votes, RSVP, locking Function, locked time removed from overlap | Completes the plan-together loop. First feature that needs Blaze | A tie is resolved by the host; clients cannot write the result |
| M4 Messaging (about 2 weeks) | Direct and circle chats, unread, read receipts, offline behaviour | The highest read and write volume and the most real-time logic, so it follows the cost and rule patterns proven earlier | Two browsers chat live; unread counts correct |
| M5 Feed, memories, notifications, spontaneous invites (about 2 weeks) | Posts, likes, replies, memory timeline, notification list, push, pulses | Needs friends, circles and Functions to exist first | Push arrives on web; notification list is created by Functions only |
| M6 Hardening and Android (about 2 to 3 weeks) | App Check, rate limits, block and report, account deletion, privacy policy, backups, monitoring, Capacitor Android build, Play internal testing | Required before strangers use it | Security review done; Play internal track build installs and signs in |

**Why accounts first.** A feed or chat built before the identity and rules model would need rewriting. Starting with identity also forces the early decisions about handles, verification and data deletion.

**A real trade-off.** Many social apps ship messaging second. This plan puts free time and meetups before chat because that is what makes CIRVIA different, and because chat is the most expensive feature to run. If early testers expect to message first, move direct chat, which needs only friendships, ahead of M2. Circle chat still follows M2. The architecture does not change, only the order of the rules and indexes.

## Costs and free allowances

M0 to M2 can run entirely on the free Spark plan. The first paid dependency arrives at M3, because Cloud Functions need the pay-as-you-go Blaze plan, and Cloud Storage for Firebase also needs Blaze. Blaze still includes the no-cost quotas below, so a small app can stay at or near zero, but it has no hard spending cap. Figures are from Firebase’s own pages as read on 14 December 2026. Confirm them before committing.

| Service | No-cost allowance | Plan needed | Use in CIRVIA |
| --- | --- | --- | --- |
| Authentication, email and password | 50,000 monthly active users in the no-cost tier. Spark projects that upgrade to Identity Platform are limited to 3,000 daily active users. Spark email limits are 1,000 verification and 150 password-reset emails a day ([limits](https://firebase.google.com/docs/auth/limits), [overview](https://firebase.google.com/docs/auth)) | Spark | Sign-in from M1 |
| Cloud Firestore | 1 GiB stored, 50,000 reads, 20,000 writes and 20,000 deletes a day, 10 GiB outbound a month, one free database per project ([billing](https://firebase.google.com/docs/firestore/pricing)) | Spark | All data from M1 |
| Hosting | 10 GB stored, 360 MB a day transferred, then $0.15 per GB on Blaze ([pricing](https://firebase.google.com/pricing)) | Spark | The web app |
| Cloud Functions | 2 million invocations, 400,000 GB-seconds, 200,000 CPU-seconds and 5 GB outbound a month, then $0.40 per million invocations ([FAQ](https://firebase.google.com/docs/functions/faq-and-troubleshooting)) | Blaze only | Locking, chats, notifications from M3 |
| Cloud Storage | New buckets: 5 GB-months stored, 100 GB downloaded and 5,000 uploads a month. The free quota applies only in us-central1, us-west1 and us-east1 ([FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024)) | Blaze only | Avatars and memory photos |
| Cloud Messaging | No numeric limit listed | Spark | Push from M5 |
| App Check | No cost, with quotas that vary by provider | Spark | Abuse protection from M6 |
| Emulator Suite | Runs on your computer | None | All local testing |

### What the free tier supports

The figures below are an estimate, not a quote. They assume each daily active user causes about 250 document reads and 20 writes a day, counting live listeners and rule lookups, and use Firestore’s listed prices of $0.03 per 100,000 reads and $0.09 per 100,000 writes. Prices differ by region.

| Daily active users | Reads a day | Writes a day | Approximate Firestore cost a month |
| --- | --- | --- | --- |
| 200 | 50,000 | 4,000 | $0, inside the free quota |
| 1,000 | 250,000 | 20,000 | About $2 |
| 10,000 | 2,500,000 | 200,000 | About $27 |

Reads dominate. The biggest levers are fewer live listeners, small documents, paginated message history and not re-reading data that has not changed.

### Decisions and cautions

- **Budget alerts do not stop spending.** Set alerts at a low amount, cap function instances, and review usage weekly in the first month. New Google Cloud accounts may qualify for $300 of credit.
- **Region.** Mumbai (`asia-south1`) gives lower latency for India. Check that the free Firestore quota and prices apply to the region you pick. For Storage, only three US regions get the free quota, so avatar traffic from India would cost a little or add latency.
- **Costs outside Firebase.** A domain name, a Google Play developer registration fee (one-time, verify the current amount), and later a custom email sender if you add one.

## Prerequisites and decisions

Nothing is built until you approve this plan. The first deliverable after approval is M0, the React scaffold with the design tokens, the `domain` package with its tests, the demo adapter and the parity tests.

### Prerequisites

- [ ] A Google account to own the Firebase projects.
- [ ] Three Firebase projects named `dev`, `staging` and `prod`, all on the Spark plan to start.
- [ ] A private Git repository, with GitHub Actions enabled.
- [ ] On the build machine: a current Node.js LTS release, a recent Java JDK, Git and the Firebase CLI.
- [ ] A place where the code is built and run. This cannot be Artifacts (see the section on what Artifacts can do).
- [ ] A billing account, needed from M3, with a low budget alert set before the plan is upgraded.
- [ ] Later: a domain name, a Google Play developer account, and a custom email sender domain.

### Decisions needed from you

1. **Where will the real code be built?** Claude Code on your computer, a Git repository connected to a Claude session, or you running commands from written steps.
2. **Sign-in method.** This plan uses email and password with verification, as you asked. Google sign-in can be added later at little cost.
3. **Firestore region.** Mumbai for speed in India, or a US region for the simplest free-quota rules.
4. **Build order.** Differentiator first (this plan), or direct messaging first.
5. **Launch audience.** A private invite-only beta, or public sign-up. Public sign-up brings forward moderation, blocking and reporting, App Check and a minimum-age policy.
6. **Android route.** A Capacitor wrapper first (recommended), or a native Kotlin app.
7. **Spending ceiling** for the Blaze plan.

### Limitations of this plan

- The Firebase facts, prices and limits come from Firebase’s published pages as read today and change over time.
- The security rules above are a draft. They must be run against the emulator tests before anyone relies on them.
- Email delivery, push on real devices, App Check and Android signing can only be verified in a real Firebase project and on real devices.
- Handling personal data brings legal duties, such as privacy notices, deletion on request and rules about minors. India’s data protection law and, for any European users, GDPR may apply. Get legal advice before a public launch. This plan does not provide it.
- Until each milestone ships, the matching features in the current prototype stay simulated and are labelled as such.
