# CIRVIA technical audit

Dec 14, 2026 · @Guru

## Summary and scope

The first CIRVIA prototype ran without JavaScript errors on desktop (1280 px) and phone (390 px) widths, with no horizontal overflow on any of the 8 pages. The audit found 24 defects, mostly in state handling, accessibility and honesty bout what is simulated. All 24 are fixed in the same artifact; the design and every working feature are kept.

Method: a full read of the 1,000-line single-file app, then a real-browser test in nhhhkm driven by Playwright. Two defects were confirmed in that run: keyboard focus dropped to the page body after every action, and the browser Back button did not move between pages.

## Findings by area

No runtime exceptions were found. The defects were behavioural: state lost on re-render, availability that ignored locked plans, settings with no effect, and interface copy that claimed protection a frontend cannot give. Numbers in the last column refer to the fix list below.

| Area | Finding | Fixes |
| --- | --- | --- |
| 1. JavaScript | No page errors at 1280 px or 390 px. Window-level drag listeners were added on every render and leaked. | 5 |
| 2. Navigation | All 8 pages reachable, but Back did nothing and nav items were not real links. | 2, 3, 4 |
| 3. Mobile | No horizontal overflow on any page. The free toggle and About were unreachable on phones; the chat height ignored browser bars. | 21 |
| 4. Chat | Sending worked. Day labels were mixed into timestamps, drafts vanished on re-render, desktop opened an empty pane, new messages did not move a thread to the top. | 12, 13 |
| 5. Availability | Overlap maths was correct for the sample data. Locked-in plans did not block time, and an empty selection gave a meaningless result. | 6, 7 |
| 6. Voting and confirming | Tied votes silently locked the first option. Past and duplicate time options were accepted. Plans from chats and the overlap picked the wrong circle. | 8, 9, 10, 11, 24 |
| 7. Friend requests | Accept and decline worked. Handles were not validated, and a pending request could not be cancelled. | 16 |
| 8. Feed | Likes worked. Drafts were lost on filter change, the reply box closed on any action, and you could not delete your own post. | 15 |
| 9. Theme | Choice persisted, but “System” removed the host app’s theme attribute and icons went stale on OS changes. | 17 |
| 10. Privacy settings | Switches only stored values. Several now change the demo; the rest are labelled as needing a server. | 18, 19 |
| 11. Accessibility | Switches had no names, modals had no focus handling, the free-time grid had no keyboard path, and focus dropped to the page after every action. | 1, 20 |
| 12. Persistence | Everything except the theme reset on reload. Now saved per browser with a reset control. | 22, 23 |

## Bugs fixed

All 24 were re-tested in Chrome after the fixes: the scripted browser checks pass with no page errors on desktop or phone.

1. Keyboard focus fell to the page body after every click. Focus is now restored to the same control after each re-render.
2. The Back button did nothing because routing used replaceState. Pages now use real hash history.
3. The page entrance animation replayed on every vote, like or toggle. It now plays only when you change page.
4. Navigation items were anchors without a destination. They are real links with current-page state.
5. Drag listeners were attached to the window on every render. They are bound once.
6. Locked-in plans did not remove time from the overlap. Confirmed meetups now count as busy for the people going, and show as striped cells in Edit mine.
7. Clearing every friend in Free time gave a result for one person. It now asks you to pick someone.
8. A tied vote locked the first option silently. The host now chooses between the tied times.
9. Custom options could be in the past or duplicated. Both are rejected.
10. Planning from a direct chat, or from an overlap, defaulted to the wrong circle. The circle now follows the people involved.
11. Creating or locking a poll left no trace in the circle chat. It now posts a poll card or a locked-in line.
12. Chat showed “Sat” or “Yesterday” as a time. Messages now have a day and a time, and threads reorder on send.
13. Typed chat drafts were lost on re-render and desktop opened an empty pane. Drafts are kept, and the latest thread opens.
14. Toggling any switch wiped unsaved profile edits. Edits are held until saved, and names and handle are validated.
15. The feed draft vanished on filter change, the reply box closed on any action, and posts could not be deleted. All three now work.
16. Friend handles were not validated. Format, own handle, existing friends and duplicates are checked, and pending requests can be cancelled.
17. “System” theme overwrote the host app’s theme, and icons did not follow OS changes. Both are handled.
18. Privacy switches only stored values. The feed audience rule, the free-now ring, handle discovery and notification types now change the demo.
19. Copy such as “Nobody else can see it” implied protection that does not exist. It now says what the demo does, and an About sheet lists what is simulated.
20. Accessibility: named every switch and select, added a skip link, modal focus trap and return, labelled dialogs, a keyboard path for the free-time grid, and hid the purely visual overlap grid from screen readers in favour of the text list.
21. On phones there was no way to switch “I’m free” or open About. Both are in the More sheet. The chat height now uses dynamic viewport units.
22. All data reset on reload. State now saves to this browser, validated and versioned, with a Reset demo data control.
23. “New circle” was a stub. It now creates a circle with its own chat and memory timeline, plus an empty state for circles with no memories.
24. “Coming up” still listed meetups you had declined. They are hidden.

## Remaining limitations

A frontend-only page cannot provide authentication, private messaging or access control. Everything below is true of the fixed version and is stated in the app’s About sheet.

| Area | Limitation | Why it stays |
| --- | --- | --- |
| Accounts | You are always “Aanya”. There is no sign-in, identity or session. | Needs an auth service. |
| Other people | Friends are sample data. They never reply, vote or read. | Needs multiple real users. |
| Messaging | Messages, invites and requests reach nobody. Nothing is encrypted. | Needs a server and security rules. |
| Privacy | Audiences, free-time visibility, memory sharing and read receipts are labels. Anyone on the device can read saved data. | Needs server-side access control. |
| Storage | Data lives in this browser’s localStorage as plain text. It can be missing in sandboxed frames, is not shared across devices, and has no conflict handling. | Needs a database. |
| Time | The week and “now” are fixed at Monday 14 December, 11 am IST. There are no time zones or recurring availability. | Needs real clocks and a calendar model. |
| Notifications | Only an in-page list. No push, email or badges outside the tab. | Needs messaging infrastructure. |
| Third parties | Fonts load from Google Fonts, which exposes the visitor’s IP to that host. | Self-host fonts for production. |
| Scale and offline | All state is held in memory and re-rendered as strings. No pagination, offline mode or media. | A real client needs a framework and a data layer. |
| Accessibility | Not tested with a screen reader or against WCAG contrast tooling. | Needs manual assistive-technology testing. |

## Recommended Firebase architecture

Use Firebase Authentication for identity, Cloud Firestore for shared data, Cloud Functions for logic that must run once, and Cloud Messaging for push. Product names and capabilities are from general knowledge of Firebase; confirm limits and pricing in its current documentation before committing.

*Diagram: Rules guard the data; Functions do the work that must happen once (Firebase architecture · 5 services)*

Clients read and write Firestore under Security Rules. Functions react to changes and are the only place that locks a poll or sends a notification.

### Data model

| Path | Holds | Access rule |
| --- | --- | --- |
| users/{uid} | Profile, handle, status line, privacy settings | Owner writes; friends read only fields the privacy setting allows |
| users/{uid}/availability/{week} | Free hours per day, stored in UTC with the user’s time zone | Owner writes; readable by friends the privacy setting allows |
| friendships/{pairId} | Two user ids and a status of requested or accepted | The two users |
| circles/{circleId} | Name, blurb, member ids | Members read; owner edits |
| circles/{circleId}/messages, posts, memories | Group chat, feed and timeline | Members only |
| circles/{circleId}/polls/{pollId} | Options, a votes map of user id to true, status | Members write only their own vote key; status is written by a Function |
| chats/{chatId}/messages | Direct threads with a participants array | The two participants |
| users/{uid}/devices/{token} | Push tokens | Owner |

### Rules that replace today’s simulations

- Every rule requires a signed-in user, and membership is checked against the circle document.
- Poll locking and the overlap calculation run in a callable Function using server time, so a tied or late vote cannot be resolved differently by two clients.
- Availability stores a time zone with every entry, which the prototype does not have.
- Firestore does not provide end-to-end encryption. If “private messaging” must mean that, add client-side encryption as a separate decision.
- Turn on App Check and per-user rate limits, and test every rule in the Emulator Suite before release.
- Self-host the fonts so visitors’ IP addresses are not sent to a third party.

### Migration path

1. Create the Firebase project, add the Emulator Suite, and move the page onto a bundler with React or Vue.
2. Add sign-in, the users collection and its rules, with rule tests.
3. Replace in-memory state with Firestore listeners one page at a time: profile and friends first, then circles and chat.
4. Move availability, polls and locking into Functions, and add pagination to messages and feed.
5. Add Cloud Messaging for notifications, then run a privacy and accessibility review and deploy to Firebase Hosting.
