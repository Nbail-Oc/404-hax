404 Hackathon · Official Problem Statement (Live)
The missing
page files.
Turn the web’s most disappointing dead end into its strangest, kindest, most unforgettable detour. Pick one world, serve a true HTTP 404, hide something worth discovering, and lead visitors safely home.

24-hour sprint
1–3 builders
Any web stack
HTTP 404 mandatory
₹85k cash + ₹4L .cv pool

01 Mission
02 Worlds
AI Prompt
03 404 Guide
04 Judging
05 Rules
06 Submit
07 Prizes
01 · The core brief
What you are building
Your deliverable is one deployed error page served whenever someone visits a route on your site that doesn’t exist. Make it strange, personal, and genuinely helpful.

01
Return a true HTTP 404
Arbitrary missing URLs — both top-level (/ghost) and nested (/deep/lost/page) — must serve your custom page with document status 404.

Never redirect to /404 with 200 OK or let an SPA catch-all mask missing routes as 200.

02
Commit to one world
Choose Haunted, Cute, or Old Computer. Adopt its visual voice, material craft, and writing style, then invent your own original place inside it.

Use our theme files to grasp the tone — don’t copy the Lunar, Clover Lane, or Side B samples verbatim.

03
Hide something worth finding
Give the visitor one memorable interaction: tune a dial, open a parcel, inspect a sector, or solve a tiny clue they’d want to screenshot.

Start silent (visible mute if you add sound) and provide a graceful reduced-motion path.

04
Offer a clear escape route
Explain the miss in human language and keep a visible Home, Back, or suggested-route escape that works even in a fresh tab with zero history.

Someone who skips the interaction completely must still know what broke and how to leave.

02 · Creative direction / choose one world
Choose your world
Pick one world, absorb its materials and rules, then invent your own original lost destination inside it.

FILE 04-A
Haunted


yoursite.com/weather/moon
HTTP 404
Interactive specimen
Lunar weather service
404 · Station off air
Carrier lost on 40.4 MHz. Sweep the receiver to check for a surviving broadcast.

Tune to 40.4 FM
Back to Earth ↗
FILE 04-A · Haunted world brief

The Last Transmission
Static, distance, and one signal that still remembers the way back.

A missing URL is the last frequency of a station that went silent. Build its receiver. Let a visitor recover a fragment of the final broadcast and find a working route home.

Art direction & palette
Bone-white station lettering, red recording ink, and a tuning scale worn smooth at one frequency. Let the silence and pacing do half the storytelling.

#12090c
Blackout cabinet
#f1e6d6
Station lettering
#ff5c61
Recording ink
#9dff7a
Tuning phosphor
Nail this
Use restraint: slow carrier drift, tactile frequency controls, and legible contrast.

Avoid
Skip cheap jumpscares, unmuted loud screams, or unreadable black-on-black text.

Starter destinations (inspiration only)
At /weather/moon, tune in for the lunar forecast. The final entry is a message from the night operator.
Try a lighthouse log for a vanished harbour. Sweep the beam to uncover the last ship’s name.
Or an abandoned railway departure board where only one midnight platform still leads to your homepage.


FILE 04-B
Cute

yoursite.com/clover-lane
HTTP 404
Interactive specimen
Clover Lane post
404 · Address missing
Returned parcel from Clover Lane. A little snail left a forwarding note inside.

Lift the envelope flap
Walk back to the post office ↗
FILE 04-B · Cute world brief

The Pocket Post Office
Warm paper, helpful characters, and gentle directions back to town.

A tiny postal worker has a letter addressed to a page that moved. Design a friendly lost-and-found counter where the visitor can help with one delivery and get directions home.

Art direction & palette
Strawberry ink, butter-yellow paper, scalloped stamps, and pencilled addresses. Give your guide a small job, tactile feedback, and a voice of its own.

#fff1cb
Parcel paper
#f8c9ba
Apricot counter
#592a35
Strawberry ink
#b87579
Wax stamp
Nail this
Make interactions joyful and gentle: stamps, flaps, notes, and clear friendly directions.

Avoid
Avoid cluttered sticker soup where the visitor can’t spot the actual way home.

Starter destinations (inspiration only)
At /clover-lane, a snail stamps a returned envelope. Lift the flap to find forwarding instructions drawn by its former tenant.
Try a lost seed packet. A field mouse can sort it into a drawer labelled with a real section of your site.
Or a miniature bakery pantry checking a missing recipe card and handing the visitor a warm map back to the menu.


FILE 04-C
Old computer
yoursite.com/side-b/mixtape
HTTP 404
Interactive specimen
Side B recovery utility
404 · File missing
Volume B mounted in read-only recovery mode. Sector 0x194 did not resolve.

List surviving files
Open home directory ↗
FILE 04-C · Old computer world brief

Insert Disk 404
Amber phosphor, directory trees, and honest machine recovery.

An old desktop boots from a disk with one missing file. Build its recovery screen. Give the visitor a simple way to inspect what survived and return to a working directory.

Art direction & palette
Amber phosphor on charcoal, fixed-width file listings, and a chunky block cursor. Pick one specific era of computing and borrow its habits as well as its colours.

#1a1a16
CRT charcoal
#ffcf7b
Amber phosphor
#666258
Bezel ridge
#9dff7a
Readable inode
Nail this
Support real keyboard controls (Enter, arrows, shortcuts) alongside mouse and touch clicks.

Avoid
Don’t trap visitors inside a cryptic shell that requires guessing undocumented commands.

Starter destinations (inspiration only)
At /side-b/mixtape, list the surviving files. The last track is missing, but the liner notes remember its name.
Try a family desktop from 1997. Restore a misplaced shortcut from the recycle bin and open a working folder.
Or a dial-up BBS archive recovering a corrupted sector and offering instant jump keys to real directories.

Upgraded AI Copilot Brief
Bring your agent into the build
Built for Claude, ChatGPT, Cursor, Codex, Antigravity, or v0. Embeds Insert Disk 404, all 4 HTTP 404 pass/fail gates, the 100-point rubric, 6 optional side quests, and live verification steps.

Build Partner
404 & Rubric Audit

Include all 3 worlds so my agent helps compare
01 · Grounding + repo check
02 · HTTP 404 containment gates
03 · Rubric + 6 side quests
04 · 360px + a11y + curl audit

PROMPT THEY PROVIDED - "[ROLE & GROUNDING DIRECTIVE]
Act as my senior design partner, frontend architect, and QA reviewer for the haX.baby 404 Hackathon.
- If you have web access, fetch and inspect https://hax.baby/hack404 and https://hax.baby/hack404/problem first to stay grounded in official event details.
- If we are working inside an existing local repository, inspect its files, routing conventions, package.json, and deployment config (vercel.json, netlify.toml, next.config.*, _redirects, etc.) before writing code.

[EVENT CONTEXT & DELIVERABLE]
- Event: haX.baby 404 Hackathon (Transmission #002)
- Sprint window: 29 Nov 2026 at 17:17 IST -> 30 Nov 2026 at 17:17 IST (24 hours)
- Submission window: 30 Nov 2026, 05:17 IST -> 17:17 IST sharp
- Team size: 1–3 builders | Any web stack | Deliverable: ONE deployed, original error page for arbitrary missing URLs.

[ALL THREE OFFICIAL WORLDS — HELP ME PICK ONE]
* FILE 04-A — Haunted: "The Last Transmission"
  Premise: A missing URL is the last frequency of a station that went silent. Build its receiver. Let a visitor recover a fragment of the final broadcast and find a working route home.
  Visual style: Bone-white station lettering, red recording ink, and a tuning scale worn smooth at one frequency. Let the silence and pacing do half the storytelling.
  Palette: #12090c (Blackout cabinet), #f1e6d6 (Station lettering), #ff5c61 (Recording ink), #9dff7a (Tuning phosphor)
  Reference sparks (inspiration only): At /weather/moon, tune in for the lunar forecast. The final entry is a message from the night operator. / Try a lighthouse log for a vanished harbour. Sweep the beam to uncover the last ship’s name.
* FILE 04-B — Cute: "The Pocket Post Office"
  Premise: A tiny postal worker has a letter addressed to a page that moved. Design a friendly lost-and-found counter where the visitor can help with one delivery and get directions home.
  Visual style: Strawberry ink, butter-yellow paper, scalloped stamps, and pencilled addresses. Give your guide a small job, tactile feedback, and a voice of its own.
  Palette: #fff1cb (Parcel paper), #f8c9ba (Apricot counter), #592a35 (Strawberry ink), #b87579 (Wax stamp)
  Reference sparks (inspiration only): At /clover-lane, a snail stamps a returned envelope. Lift the flap to find forwarding instructions drawn by its former tenant. / Try a lost seed packet. A field mouse can sort it into a drawer labelled with a real section of your site.
* FILE 04-C — Old computer: "Insert Disk 404"
  Premise: An old desktop boots from a disk with one missing file. Build its recovery screen. Give the visitor a simple way to inspect what survived and return to a working directory.
  Visual style: Amber phosphor on charcoal, fixed-width file listings, and a chunky block cursor. Pick one specific era of computing and borrow its habits as well as its colours.
  Palette: #1a1a16 (CRT charcoal), #ffcf7b (Amber phosphor), #666258 (Bezel ridge), #9dff7a (Readable inode)
  Reference sparks (inspiration only): At /side-b/mixtape, list the surviving files. The last track is missing, but the liner notes remember its name. / Try a family desktop from 1997. Restore a misplaced shortcut from the recycle bin and open a working folder.
Important: Use these organizer examples only to understand each world's tone — never copy them verbatim. Help me choose ONE world and invent an original setting tailored to my site.

[MANDATORY PASS / FAIL CONTAINMENT GATES — FAIL ONE = NOT RANKED]
1. Real HTTP 404 Status: Missing single-segment (/nope) and nested (/deep/missing/route) URLs MUST render our custom 404 page AND return document HTTP status 404 on direct load and reload (NEVER HTTP 200 or a 302 redirect to /404).
2. Real Routes Preserved: Our homepage (/), existing pages, CSS, JS, fonts, and favicon must still return HTTP 200.
3. Original Sprint Work: Design and code must be made during the 24-hour window; credit open-source assets and record every AI tool used for honest disclosure.
4. Safe & Kind: No malware, trackers, crypto miners, pop-up traps, gory/hateful content, or unmuted auto-playing audio.

[JUDGING RUBRIC (100 PTS) & OPTIONAL SIDE QUESTS]
- Weirdness & originality (30 pts): Is this a 404 nobody has seen before?
- Helpfulness while lost (20 pts): Weird is great. Stranded is not.
- Craft & code quality (20 pts): Does it hold together under the hood?
- Delight & interaction (15 pts): Do people want to stay on a page that doesn’t exist?
- Accessibility & performance (15 pts): Lost should never mean locked out.
Tie-breaker: Weirdness & originality first, then Helpfulness while lost.

Optional Side Quests (no separate points, boost Weirdness / Helpfulness / Delight — pick 1 or 2 that fit naturally):
- The guestbook of the lost: Let visitors leave a note for the next person who gets lost.
- It knows the way back: Guess what the visitor meant from the broken URL and offer it.
- Sound, with a mute: An ambient hum, a creak, a dial-up scream. Always with a visible mute.
- Works offline: Your 404 still shows up when the network is gone too.
- A secret for the curious: Something hidden for people who poke: a key, a code, a click.
- Lost in three languages: Help visitors who don’t read English find their way home.

[ANTI-SLOP & CRAFT GUARDRAILS]
- Refuse generic centered "Oops! 404 Page Not Found" cards, purple/cyan AI gradients, spinning rocket/astronaut clichés, and fake JS-only client 404s.
- Commit to one coherent aesthetic, crisp typographic hierarchy, WCAG-readable contrast, silent-by-default audio (with a clear mute toggle if used), keyboard navigation, and prefers-reduced-motion support.
- Make sure someone who skips every interaction still understands what happened and sees an unmistakable way Home (even in a fresh tab with zero browser history).

[WORKFLOW — FOLLOW IN ORDER]
1 / Interview (ASK FIRST, WAIT FOR MY REPLY)
Ask me: (a) what my site/project is about, (b) who followed the broken link, (c) my stack, hosting target, and skill comfort, (d) teammates and remaining hours. Inspect any existing repo files first. Wait before coding.

2 / Concept Pitch (3 ORIGINAL IDEAS, WAIT FOR MY CHOICE)
Pitch 3 distinct original destinations inside the chosen world (not clones of the reference sparks). For each, give:
- A believable broken URL & opening hook the visitor immediately sees
- One core interactive discovery (worth screenshotting)
- A helpful recovery escape route (+ optional 1–2 fitting side quests)
- Feasibility rating for our remaining hours and which one you recommend first. Wait for me to choose.

3 / Art Direction & Interaction State Spec
Specify first-screen layout at 360px mobile and 1440px desktop, font hierarchy, palette with contrast check, one signature focal visual element, exact human copy (headline, error explanation, CTA, escape link), and all UI states (idle, keyboard focus-visible, activated discovery, reset, reduced-motion, silent audio default).

4 / Time-Boxed Build Plan & Host-Specific 404 Routing
Split remaining hours into routing, smallest playable vertical slice, interaction, visual polish, QA, and deploy. Provide exact configuration for my host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, Next.js, Vite SPA, or custom server) so arbitrary nested missing paths genuinely return HTTP 404 without breaking static assets.

5 / Live Browser & Terminal QA Checklist
Walk me through testing the deployed URL with:
- `curl -I https://yoursite.com/this-does-not-exist` and `curl -I https://yoursite.com/a/b/c` (verify `HTTP/1.1 404` or `HTTP/2 404`)
- Browser DevTools -> Network -> Doc filter on 2 invented URLs (check status 404 and zero console errors)
- Fresh-tab Home recovery (zero browser history), keyboard-only Tab flow, 360px touch layout, prefers-reduced-motion, and slow 3G load.
Report observed results vs anything still untested.

6 / Rubric Critique & Polish
Score the live build honestly against all 100 rubric points and propose the 2 highest-impact upgrades that fit our remaining time.

7 / Submission Prep
Help prepare the final package: live URL, tested broken URL on the same host, public repo + runnable README, short project story, asset credits, accurate AI disclosure log, and optional 60s demo video notes."

prompt for rubrik audit - [ROLE — 404 HACKATHON TECHNICAL & RUBRIC AUDITOR]
Act as a strict haX.baby 404 Hackathon judge and senior frontend/platform engineer reviewing my current build for the "Insert Disk 404" (Old computer) world.
If we are inside my repository, inspect all routing, host config, and 404 page files now. If I paste a live URL, inspect it carefully.

[PHASE 1 — CONTAINMENT GATE AUDIT (PASS / FAIL)]
Check these four disqualifiers first and tell me immediately if anything fails:
1. Does visiting both /nonexistent-route and /deep/nested/missing-route return an actual HTTP 404 document status (NOT 200 OK, NOT a redirect to /404)?
2. Explain the exact fix for my host/framework (Next.js not-found.tsx, static 404.html without 200 SPA rewrite, Netlify status = 404, Express res.status(404), etc.) if status is 200.
3. Do real routes (/) and static assets (/favicon.ico, CSS, JS, images) still load cleanly with 200 OK even on nested missing paths?
4. Is there any unsafe/hostile behavior (unmuted auto-playing audio, pop-up traps, console errors, broken mobile layout)?

[PHASE 2 — 100-POINT RUBRIC SCORING]
Score my build honestly out of 100 with concrete evidence:
- Weirdness & originality (30 pts): Does it commit to "Insert Disk 404" with an unforgettable twist, or feel templated?
- Helpfulness while lost (20 pts): Does Home/recovery work in a fresh tab with zero history? Is the broken path acknowledged clearly?
- Craft & code quality (20 pts): Clean repo + README, zero console errors, 360px mobile + desktop polish.
- Delight & interaction (15 pts): Is there a rewarding discovery moment people would screenshot?
- Accessibility & performance (15 pts): Keyboard-only Tab order, visible focus outlines, aria-live updates, WCAG contrast, prefers-reduced-motion fallback, fast load.

[PHASE 3 — TOP HIGH-LEVERAGE UPGRADES]
1. List every exact bug or accessibility gap blocking full marks.
2. Recommend the 2 highest-impact improvements (including 1 fitting side quest: Guestbook of the lost, Smart path suggestion, Sound with mute, Offline 404, Hidden secret, or 3 languages) ordered by impact-to-time ratio.
3. Verify my final submission checklist (live URL, broken URL on same host, public repo + README, story, asset credits, honest AI disclosure).

03 · Technical reality check
Verify a real HTTP 404
Most SPA hosts default to serving missing URLs with status 200 OK. Judges inspect document status directly — choose your stack below to avoid the trap.

App & Pages Router
Next.js
Add app/not-found.tsx (App Router) or pages/404.tsx (Pages Router). Next.js automatically responds with HTTP 404 when no route matches.

Watch out: Avoid wildcard [...slug] routes unless you explicitly call notFound() when data is missing — otherwise dynamic catch-alls return 200 OK.

src/app/not-found.tsx
404
export default function NotFound() {
  return (
    <main>{/* 404 world + <a href="/">Home</a> */}</main>
  );
}
Terminal sanity check

Copy command
$ curl -I https://yoursite.com/this-route-does-not-exist
Expect HTTP/2 404 (or HTTP/1.1 404 Not Found) — never 200 or 302. Also test a nested path like /a/b/c.

Browser bench check (60 seconds)
Open DevTools → Network tab and filter by Doc.
Visit two invented URLs on your deployed site (one shallow, one nested) and hard reload.
Confirm document status reads 404 and zero console errors appear.
Open your escape link (Home / Back) in a fresh tab with zero history.

Static hosting
GitHub / Cloudflare
Place a self-contained 404.html at your published output root. Both GitHub Pages and Cloudflare Pages automatically serve it with status 404.

Watch out: Do NOT add an SPA fallback rewrite (/* /index.html 200) in _redirects — that forces every broken path to respond with HTTP 200.

dist/404.html (or _redirects absence)
404
<!-- Keep assets using root-relative paths (/style.css, /app.js)
     so nested missing URLs like /a/b/c load CSS/JS cleanly! -->
Terminal sanity check

Copy command
$ curl -I https://yoursite.com/this-route-does-not-exist
Expect HTTP/2 404 (or HTTP/1.1 404 Not Found) — never 200 or 302. Also test a nested path like /a/b/c.

Browser bench check (60 seconds)
Open DevTools → Network tab and filter by Doc.
Visit two invented URLs on your deployed site (one shallow, one nested) and hard reload.
Confirm document status reads 404 and zero console errors appear.
Open your escape link (Home / Back) in a fresh tab with zero history.

Platform routing
Vercel / Netlify
A root 404.html works natively on both hosts. Make sure every asset link inside 404.html starts with / (not ./) so deep paths resolve.

Watch out: Never rewrite /* to /index.html with status 200. On Netlify, explicitly use status = 404 if configuring [[redirects]].

netlify.toml / vercel.json
404
# netlify.toml
[[redirects]]
  from = "/*"
  to = "/404.html"
  status = 404
Terminal sanity check

Copy command
$ curl -I https://yoursite.com/this-route-does-not-exist
Expect HTTP/2 404 (or HTTP/1.1 404 Not Found) — never 200 or 302. Also test a nested path like /a/b/c.

Browser bench check (60 seconds)
Open DevTools → Network tab and filter by Doc.
Visit two invented URLs on your deployed site (one shallow, one nested) and hard reload.
Confirm document status reads 404 and zero console errors appear.
Open your escape link (Home / Back) in a fresh tab with zero history.

Common trap
Vite / React SPA
Standard SPAs default to rewriting all paths to index.html with 200 OK. For Hack404, add a dedicated static 404.html entry or edge function returning 404.

Watch out: Rendering a <NotFound /> component inside React Router while the initial HTML document returned HTTP 200 will fail the judge’s Network check.

vite.config.ts (multi-page build)
404
build: {
  rollupOptions: {
    input: { main: "index.html", notFound: "404.html" }
  }
}
Terminal sanity check

Copy command
$ curl -I https://yoursite.com/this-route-does-not-exist
Expect HTTP/2 404 (or HTTP/1.1 404 Not Found) — never 200 or 302. Also test a nested path like /a/b/c.

Browser bench check (60 seconds)
Open DevTools → Network tab and filter by Doc.
Visit two invented URLs on your deployed site (one shallow, one nested) and hard reload.
Confirm document status reads 404 and zero console errors appear.
Open your escape link (Home / Back) in a fresh tab with zero history.

Custom backend
Express / Node / Flask
Register your real pages, API endpoints, and static assets first, then mount a catch-all middleware at the bottom returning status 404.

Watch out: Remember to test /favicon.ico and /styles.css after adding your catch-all so real static assets still respond with 200 OK.

server.js (last middleware)
404
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "public/404.html"));
});
Terminal sanity check

Copy command
$ curl -I https://yoursite.com/this-route-does-not-exist
Expect HTTP/2 404 (or HTTP/1.1 404 Not Found) — never 200 or 302. Also test a nested path like /a/b/c.

Browser bench check (60 seconds)
Open DevTools → Network tab and filter by Doc.
Visit two invented URLs on your deployed site (one shallow, one nested) and hard reload.
Confirm document status reads 404 and zero console errors appear.
Open your escape link (Home / Back) in a fresh tab with zero history.

04 · Bench test & rubric
The judge’s visit
Judges open your live site, deliberately mistype two URLs (one shallow, one nested), inspect DevTools Network status, and try leaving from a fresh tab with zero history.

Mandatory pass / fail containment gate
Fail any single check below and the entry cannot be ranked.

GATE 01
Missing routes render your 404
Judges type two invented URLs on your live host; both must load your custom experience.

GATE 02
Document status is HTTP 404
Verified in browser Network panel (Doc filter) and curl -I. Returning 200 disqualifies ranking.

GATE 03
Built inside the 24h sprint
Planning and setup may precede 17:17 IST; submitted code and design are crafted during the window.

GATE 04
Honest AI & asset disclosure
Credit open-source assets and list every AI tool used (or state None). Keep content safe and kind.

30
Weirdness & originality
20
Helpfulness while lost
20
Craft & code quality
15
Delight & interaction
15
Accessibility & performance
404.1 Weirdness & originality
30 pts
Is this a 404 nobody has seen before?
A clear, memorable idea, not a template with a joke on it · Surprises on the first visit and still on the third · Commits to its own strange logic
404.2 Helpfulness while lost
20 pts
Weird is great. Stranded is not.
A visible way home, back, or to search · Explains what went wrong in human words · Actually returns an HTTP 404 status
404.3 Craft & code quality
20 pts
Does it hold together under the hood?
Clean, readable repository with a working README · No console errors, no broken assets · Works on a phone and a laptop
404.4 Delight & interaction
15 pts
Do people want to stay on a page that doesn’t exist?
Something to play with, find, or discover · Motion, sound or copy with care and timing · A moment people would screenshot
404.5 Accessibility & performance
15 pts
Lost should never mean locked out.
Keyboard and screen reader friendly · Respects reduced motion and has readable contrast · Loads fast on a slow connection
Tie-breaker: Ties go first to Weirdness & originality, then to Helpfulness while lost.

Optional cursed side quests
No separate bonus points — these details naturally elevate Weirdness, Helpfulness, and Delight.

01
The guestbook of the lost
Let visitors leave a note for the next person who gets lost.

02
It knows the way back
Guess what the visitor meant from the broken URL and offer it.

03
Sound, with a mute
An ambient hum, a creak, a dial-up scream. Always with a visible mute.

04
Works offline
Your 404 still shows up when the network is gone too.

05
A secret for the curious
Something hidden for people who poke: a key, a code, a click.

06
Lost in three languages
Help visitors who don’t read English find their way home.

05 · Build conditions
House rules & windows
29 NOV · 17:17 IST
Signal unlocked & clock starts
Choose your world, form your team of 1–3, and start building your 404 experience.

30 NOV · 05:17 IST
Submissions unlock
Submit in your haX.baby workspace. Any teammate can update your team entry until freeze.

30 NOV · 17:17 IST
Build & submission window closes
Form locks cleanly at 17:17 IST sharp. Verify live HTTP 404 responses before this minute.

DECEMBER 2026
Judging, prizes & Hall of Fame
Every valid build is poked and mistyped live. Winners and certificates publish on hax.baby.

Teams of 1 to 3. Build solo or with up to two teammates. Every member registers with their own haX.baby account and belongs to one team via workspace join code.
Built during the sprint. You may plan, sketch, and configure tooling beforehand; submitted design and code must be created after kickoff at 17:17 IST. Any web stack is welcome.
Honest disclosure. Credit third-party/open-source libraries, fonts, audio, and art. Accurately disclose which AI tools you used and what each assisted with.
Safe & respectful visitors’ experience. No malware, hidden trackers, crypto miners, pop-up traps, or hateful, gory, or explicit content. Keep audio silent until clicked.
Accessibility baseline. Check your page at 360px mobile width, with keyboard-only Tab navigation, readable contrast, and prefers-reduced-motion.
Final judging. Judges’ decisions are final; organizers may disqualify entries violating containment gates or house rules.
06 · Delivery instructions
Hand it in
Submissions open 30 November at 05:17 IST and close at 17:17 IST sharp. Submit once per team — any teammate can update the submission until the deadline.

Open submission workspace ↗
Manage team roster ↗
Interactive shipping check
0/5 required ready

Public live site URL
Working home route (/) and real assets returning 200 OK on a publicly reachable host.

Verified HTTP 404 broken URL on the same host
Single and nested missing routes (e.g. /this-does-not-exist) return document status 404.

Public repository + runnable README
Clean GitHub/GitLab repo explaining the stack, local run steps, and 404 routing setup.

Short project story
Which world you chose, what the lost destination represents, and how your team built it.

Honest AI disclosure & asset credits
List every AI tool used and what it helped with (or state None), plus open-source credits.

60-second walkthrough recording
Optional
Quick screen capture showing the interaction, keyboard flow, and DevTools 404 check.
07 · After the sprint
Results & prizes
Judging runs in December 2026. Winners and the permanent Hall of Fame publish on the 404 Hackathon event page.

1st place
₹50,000
Cash + winner certificate + Hall of Fame

2nd place
₹25,000
Cash + winner certificate

3rd place
₹10,000
Cash + winner certificate

Domain partner · All participants
₹4,00,000 pool of .cv domains
Distributed among participants via our official domain partner ola.cv, plus a verified participation certificate for every valid submission.

.cv domains
ola.cv
Need help mid-sprint?
Discord
WhatsApp
Unstop listing