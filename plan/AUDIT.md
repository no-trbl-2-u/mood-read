# Site audit

> Latest findings from `/iterate audit`. Rewritten on each audit
> pass. `[needs-user-call]` rows are the `/oversight` queue: each
> stays until the owner answers it, and the loop continues on the
> default it names.

# Site audit — 2026-12-31 (iterate pass 354, base 1887beb: no actionable work, top score 2.7 — below the 3.0 bar; handing to expand)

## Top 5 findings (scored)

No fix shipped this tick, the fifty-sixth in a row. Confirmed fresh rather than assumed, each
check re-run this tick rather than carried over: triage clear (`gh issue list` — 0 unlabeled, 0
`loop:do`, a live call this tick, not cached); the vault's own copy still reads "missing" —
`node scripts/secrets.mjs status` shows 0/14 set, same as every prior cloud tick (`gh auth status`
confirms `GH_TOKEN` is live in this runner's own environment, outside the vault, which is how
triage's live `gh issue list` call works at all); both rate-limited gates stay shut this tick:
critique's own pass ran yesterday (pass 69, base commit 5b34a75 per `plan/CRITIQUE.md`'s header,
HEAD now 1887beb) — 5 commits and ~16h since its own pass, short of 24h (though past 12 commits is
not yet true either since only 5 landed); expand's last pass (263, commit 1887beb per
`plan/CANDIDATES.md`'s header, this tick's own base) is 0 commits back and under an hour elapsed,
short of both 20 commits and 48h; `/next`'s picker (`node scripts/plan/order.mjs`) still names
01.28 as the only structurally-ready chunk — claimed and re-released this tick (through `/march`'s
own Step 3a dispatch to `/next top`, not simulated) after reconfirming the same `[needs-user-call]`
row below, established 2026-10-30, reconfirmed every tick since: the mechanism shipped at commit
24068f1, confirmed still an ancestor of HEAD, and A41's phone check still needs a real device this
cloud checkout doesn't have — reconfirmed this tick directly rather than assumed: `adb` still
exists (`$ANDROID_HOME/platform-tools/adb`, just off `PATH`), `/dev/kvm` is still present, but
there is still no `emulator` package, no `system-images` directory anywhere under `$ANDROID_HOME`,
and no AVD under `~/.android/avd` — the dead end is unchanged; a new dated line was added below for
today's calendar date (2026-12-31), since the prior dated line was from 2026-12-30; `data/` still
doesn't exist (no pending data work); 01.26/01.20/01.27 still blocked on the same unset vault
secrets (0/14 set, the ask already filed and tracked below); live checks re-run directly against
`mood-read.pages.dev` this tick (curl, not assumed from a prior pass) confirm every top row
unchanged: `robots.txt` still two lines with no `Sitemap:` directive, `/sitemap.xml` still carries
no `<lastmod>`, no `theme-color` meta (0 matches), and `/browse`'s `og:url` still hardcodes the
homepage instead of the shared page; also spot-checked `src/app/book/[id].tsx`'s not-found branch
directly: it still renders `TopBar`/`COPY.notFound` with neither a `<Stack.Screen options={{ title
}}>` nor a `<Head><title>` the found-book branch below it has (line 114 vs. line 150), confirming
that row unchanged too; critique's 17 Pending rows are unchanged and `plan/CANDIDATES.md`'s 3
Pending rows are unchanged (both re-counted this tick by walking each file's `## Pending`, not
assumed) — still awaiting `/oversight` promotion; `git log -p --since="2026-12-30T20:26:25Z" --
spec.md design/` is empty (no spec/design drift since the last expand pass). Top stays 2.7; no row
below clears the 3.0 bar, so this falls through to `/expand` per iterate's own failure mode 6
(posture: bold); expand's own gate (just reset by the previous tick's own pass 263, zero commits
and under an hour ago) is nowhere near due, so dispatching into it this tick produces no further
work beyond this row — not simulated, chained in-session and confirmed the gate reads the same way
expand's own procedure would read it. `pnpm verify` runs green as one foreground call before this
plan-only commit lands, confirming nothing regressed before handing off — no app code change this
tick, plan files only.

### [2.7] /book/[id] — the not-found screen never sets a page title (plan/CRITIQUE.md pass 7)
- category: external-critique
- impact: 3 (LOW severity; a dead or mistyped book link keeps whatever tab title was already
  showing instead of a not-found title)
- ease: 9 (two JSX lines, the same pattern the found-book branch already uses)
- next: below the 3.0 actionable threshold alone; re-evaluate once a higher-scored finding lands
  alongside it

### [2.7] /robots.txt — no Sitemap directive pointing at sitemap.xml (plan/CRITIQUE.md pass 12)
- category: external-critique
- impact: 3 (LOW severity; crawlers that don't already know the sitemap URL by convention have no
  robots.txt hint to find it)
- ease: 9 (one line in the static `public/robots.txt`)
- issue: #29 (mirrored 2026-11-25; not shipped yet — reuse this number rather than re-mirroring)
- next: below the 3.0 actionable threshold alone

### [2.7] every route — `og:url` is hardcoded to the homepage, not the shared page (plan/CRITIQUE.md pass 34)
- category: external-critique
- impact: 3 (LOW severity; a link-unfurler or dedup action keying off `og:url` sends a reader to
  `/` instead of the page actually shared)
- ease: 9 (the row's own narrow stopgap — drop the `og:url` tag entirely rather than ship a wrong
  one — is cheap in isolation, distinct from the full per-route-`og:url` fix which is blocked on
  the `web.output: "single"` SSG work)
- next: below the 3.0 actionable threshold alone

### [2.4] /sitemap.xml — entries carry no `<lastmod>` (plan/CRITIQUE.md pass 12)
- category: external-critique
- impact: 3 (LOW severity; crawlers have no freshness signal for any of the 9 static routes)
- ease: 8 (one `<lastmod>` per entry, at minimum the deploy date)
- next: below the 3.0 actionable threshold alone

Also pending, tied near the bottom: [2.7] no `<meta name="theme-color">`, so mobile browser chrome
doesn't pick up the dark brand ground (pass 63, impact 3/ease 9 — one line in `public/index.html`;
ties the three other 2.7s but older rows keep the tie-break); [2.4] `/sitemap.xml` mixes content
pages with app-chrome utility screens (pass 37, impact 3/ease 8 — drop `/settings` and `/import` from
the sitemap); [1.8] `/browse` has no crawlable path from any entry point (pass 10, impact 6/ease 3 —
needs a build-time job enumerating prescored ids, tracked as `plan/CANDIDATES.md`'s browse-sitemap
candidate); [1.8] capitalized path variants 404 instead of redirecting (pass 28/33, impact 6/ease 3 —
needs a Cloudflare Pages Function, not a one-line `_redirects` patch); [1.8] the `<noscript>` fallback
is generic Expo boilerplate, not Mood Read's voice (pass 38, impact 2/ease 9 — cheap, but a style nit,
not a functional gap, so it sits below the SEO-impact rows at a comparable score); [1.8]
`/metadata.json` — an inert Metro/Expo build artifact ships to production at the site root (pass 45,
impact 2/ease 9 — a one-line delete in `scripts/web-export-paths.mjs` after export; no listener- or
crawler-facing effect today since `fileMetadata` is empty, so it sits with the noscript row as a
hygiene nit rather than a functional gap); [1.5] the deployed Content-Security-Policy has exactly one
directive, clickjacking-only (pass 63, impact 3/ease 5 — `default-src`/`script-src` need auditing
against the exported bundle's actual resource list before extending `public/_headers`, not a blind
one-liner); [1.2] `/browse/[id]` and `/book/[id]` return HTTP 200 for an unknown id instead of a real
404 (pass 24, impact 6/ease 2 — same catalog-aware-edge-function blocker); [1.2] every route's
pre-hydration body is empty (pass 5, impact 6/ease 2 — needs the SSR-safety pass
`plan/CANDIDATES.md`'s other candidate already covers); [1.2] `favicon.ico` is 14.5KB, large for a
multi-res icon bundle (pass 37, impact 2/ease 6); [1.2] viewport meta omits `viewport-fit=cover` (pass
63, impact 3/ease 4 — shipping the meta value alone with no compensating `env(safe-area-inset-*)`
padding in the layout risks unstyled/clipped edges on notched devices, so it isn't the one-line win it
looks like); [0.8] `<title>`/description are identical across all 9 routes (pass 38, impact 4/ease 2 —
same SSG blocker); [0.6] no `<link rel="canonical">` or web app manifest (pass 12, impact 3/ease 2 —
needs per-route heads first).

## Pending — [needs-user-call]

### [needs-user-call] 01.28 shipped its mechanism; A41's phone check still needs a real device (A41)
- category: infra
- logged: 2026-10-30 (march, cloud tick)
- what: A41 asks for a path that ducks the bed under the narration on Android with no microphone permission,
  "checked on a phone." The mechanism shipped (commit 24068f1, on main): Android no longer tries the live,
  RECORD_AUDIO-gated tap (`expo-audio`'s `Visualizer` path; confirmed against its own Android source and the
  platform's `Visualizer` docs — there is no public, permission-free live-capture API for this in Expo SDK 58,
  and the real workaround, a custom Media3 `AudioProcessor` forked into ExoPlayer's pipeline, needs native
  Android code and on-device testing, out of scope here). Instead it reads the narration file's own loudness
  from a pre-decoded envelope (`src/lib/silence.ts`'s `levelAt`/`createEnvelopeCache`, fed by
  `src/lib/media.ts`'s `storedEnvelope`), looked up by playback position (`src/lib/timeline.ts`'s `locate`) —
  no capture API, so no permission. Same honest limit as the app's existing silence-break detection: only WAV
  decodes locally today, so a WAV-sourced book ducks for real and anything else (MP3, M4B, AAC — most real
  audiobooks) stays level, same as before, with the Mixer's note now saying so per file rather than claiming the
  whole device can't hear the narrator. 170 unit tests (`src/lib/silence.test.ts` covers the new pure logic) and
  the full e2e suite (web's own live-tap duck test, A11, still passes) are green; none of that proves the
  Android *path* actually dips a real phone's bed, since no Android device exists in this cloud checkout.
- open: whether the owner's next phone session (the same kind 01.15 and 04.1 already did for other features)
  confirms a WAV-sourced book really ducks on Android, and separately whether the WAV-only scope here is enough
  to call A41 closed or whether it should widen (the only way to widen is native code, per the dead end above).
- default taken: 01.28 is NOT closed (A41 still names a phone check this tick cannot do); its claim is released
  so a future `/next 01.28` (or the owner, directly) only needs to confirm on a device and write the close. This
  tick falls through to march's next step instead of picking another chunk.
- update 2026-12-25 (march, cloud tick, iterate pass 309): a sharper look this time — `$ANDROID_HOME` does carry
  a real `adb` binary (`platform-tools/adb`, just off `PATH`) and `/dev/kvm` exists, but no `emulator` package,
  no system image and no AVD are installed, so there is still no device, virtual or real, to run A41's check
  against; standing one up from scratch (downloading an emulator + system image, creating and booting an AVD)
  is a bigger scope decision than this row covers, not attempted unilaterally. No change to the open question
  or default above.
- update 2026-12-27 (march, cloud tick, iterate pass 328): reconfirmed directly again — `adb` still present off
  `PATH`, `/dev/kvm` still present, still no `emulator` package, no `system-images` directory under
  `$ANDROID_HOME`, no AVD under `~/.android/avd`. 01.28 was claimed this tick (`/next top` picked it as the
  only structurally-ready chunk) and released immediately once this row's dead end re-confirmed there is no
  new build to ship on top of commit 24068f1. No change to the open question or default above.
- update 2026-12-28 (march, cloud tick, iterate pass 330): reconfirmed directly again — `adb` still present off
  `PATH`, `/dev/kvm` still present, still no `emulator` package, no `system-images` directory under
  `$ANDROID_HOME`, no AVD under `~/.android/avd`. 01.28 was claimed this tick (`/next top` picked it as the
  only structurally-ready chunk) and released immediately once this row's dead end re-confirmed there is no
  new build to ship on top of commit 24068f1. No change to the open question or default above.
- update 2026-12-29 (march, cloud tick, iterate pass 338): reconfirmed directly again — `adb` still present off
  `PATH`, `/dev/kvm` still present, still no `emulator` package, no `system-images` directory under
  `$ANDROID_HOME`, no AVD under `~/.android/avd`. 01.28 was claimed this tick (`/next top` picked it as the
  only structurally-ready chunk) and released immediately once this row's dead end re-confirmed there is no
  new build to ship on top of commit 24068f1. No change to the open question or default above.
- update 2026-12-30 (march, cloud tick, iterate pass 349): reconfirmed directly again — `adb` still present off
  `PATH`, `/dev/kvm` still present, still no `emulator` package, no `system-images` directory under
  `$ANDROID_HOME`, no AVD under `~/.android/avd`. 01.28 was claimed this tick (`/next top` picked it as the
  only structurally-ready chunk) and released immediately once this row's dead end re-confirmed there is no
  new build to ship on top of commit 24068f1. No change to the open question or default above.
- update 2026-12-31 (march, cloud tick, iterate pass 354): reconfirmed directly again — `adb` still present off
  `PATH`, `/dev/kvm` still present, still no `emulator` package, no `system-images` directory under
  `$ANDROID_HOME`, no AVD under `~/.android/avd`. 01.28 was claimed this tick (`/next top` picked it as the
  only structurally-ready chunk) and released immediately once this row's dead end re-confirmed there is no
  new build to ship on top of commit 24068f1. No change to the open question or default above.

### [needs-user-call] 01.11's playlist-save half needs infra nobody has set up (A24)
- category: product
- logged: 2026-10-27 (march, cloud tick)
- what: A24 bundles two different things. The link-out half (search links to the reference piece on Spotify,
  YouTube, YouTube Music and Apple Music, never played) needs no account and no key — buildable now. The
  playlist-save half ("a listener can save a book's reference pieces as a playlist in their own YouTube or Apple
  Music account") needs real API integration per docs/streaming-sources.md's own cost table: YouTube Data API
  playlists.insert/playlistItems.insert behind a listener OAuth sign-in, which needs a Google Cloud OAuth client
  (not secret, but a dashboard registration nobody has made yet); and Apple Music's MusicKit, which needs a
  developer token signed by a private key tied to Apple Developer Program membership — the same membership
  05.14/05.15/05.18 are already held on because the owner doesn't have one. No screen in `plan/bearings.md`
  Layout names where "save as playlist" would even live yet.
- open: whether to scope 01.11 down to the link-out half now (closing a reworded A24, and opening a new chunk +
  A-ID for YouTube's playlist-save once a Google Cloud OAuth client exists, the same placeholder pattern 01.20
  used for `scoringProxyUrl`), with Apple Music's save path held on the same gate as 05.14/05.15/05.18; or to wait
  for the owner to set up the Google Cloud OAuth client first and build the whole chunk against it.
- default taken: 01.11 stays unclaimed and off the pick list in practice; this tick picks 01.29 instead.

### [needs-user-call] 01.26 can't deploy the proxy or run prescore: OPENAI_API_KEY, BRAVE_SEARCH_API_KEY, PRESCORE_TOKEN still unset (A39)
- category: infra
- logged: 2026-10-27 (march, cloud tick); updated 2026-10-29 (march, cloud tick)
- what: 01.26's own text calls for `pnpm secrets:sync` then `wrangler deploy --config proxy/wrangler.jsonc`, then a
  `prescore.yml` workflow run with `PRESCORE_TOKEN`. The chunk line now carries an explicit `secrets` field
  (commit 99b2999) naming `CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, OPENAI_API_KEY, BRAVE_SEARCH_API_KEY,
  PRESCORE_TOKEN`, so `/next`'s picker and `node scripts/secrets.mjs request 01.26` now see the gate instead of a
  builder discovering it mid-chunk. `request` confirms `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` already
  reach this job (wrangler's own deploy credentials; `pnpm deploy:check` runs clean against them) — only
  `OPENAI_API_KEY`, `BRAVE_SEARCH_API_KEY` and `PRESCORE_TOKEN` (the Worker's own secrets) are still missing
  anywhere this loop can reach; the ask is filed in `plan/notes.md`'s Inbox.
- open: the owner sets the three in the vault and pushes them (`node scripts/secrets.mjs set NAME`, then
  `push NAME --to cloudflare` for the first two, `--to github-actions` too for `PRESCORE_TOKEN`); once set,
  `secrets.mjs request 01.26` reports nothing to ask and `/next` picks it up normally.
- default taken: 01.26 (and its dependents 01.20, 01.27) stay unclaimed and off the pick list; spec 01's only
  other candidate today is 01.28 (claimed live elsewhere) -- this tick falls through to /iterate.

### [needs-user-call] [user-issue #24]'s fix is built and verified but cloud can't push it: `.github/workflows/march.yml` needs `workflows` permission
- category: infra
- logged: 2026-11-08 (march, cloud tick)
- what: this tick's `/iterate` picked [user-issue #24] (score 3.0, top of the Top 5) and built the fix the
  row already named: a retry wrapper around the "Run /march (cloud mode)" step, composing the prompt once
  into `$GITHUB_ENV` so a retry sends the identical text, firing exactly once and only when the result
  message matches the exact transient signature (`is_error:true`, `num_turns:1`, `total_cost_usd:0`).
  `pnpm verify` ran fully green on it and `scripts/workflow-lint.mjs` reported 0 problems, but `git push
  origin main` was rejected: "refusing to allow a GitHub App to create or update workflow
  `.github/workflows/march.yml` without `workflows` permission". The owner job's `permissions:` block grants
  `contents: write`, `issues: write`, `id-token: write` — GitHub requires a separate `workflows: write` scope
  for any push touching a file under `.github/workflows/`, and no token available to this cloud checkout
  carries it.
- open: whether the owner adds `workflows: write` to the `owner` job's permissions (a real scope expansion
  for every future cloud tick, not just this fix), sets up an `ACTIONS_PAT` with Workflows: write (switches
  the loop to user-author mode, a bigger change), or just lands this one fix locally. The full verified patch
  is pasted in full in issue #25's body so no work is lost even though this cloud runner's local commit
  (unpushed, ephemeral) won't survive past the job.
- default taken: the fix was not shipped; issue #25 opened with the patch and the three options above. A
  future `/iterate` should not re-pick [user-issue #24] by re-deriving the same fix from scratch — reuse the
  patch in issue #25 once a path to push `.github/workflows/*` from cloud exists, or close #24 once the owner
  lands it locally. This tick ends as a no-op on `main` (see `Cloud-Run` on the run named in issue #25).
- update 2026-11-08 (march, cloud tick): a third occurrence opened issue #26 (run 42469998694), triaged closed
  as a duplicate of this row — its proximate trigger was a Bun-binary download 504 from GitHub's release CDN
  inside the claude-code-action setup (`bun: command not found`, exit 127), not #24's exact SDK init-crash
  signature, but the same underlying gap: no retry around the "Run /march (cloud mode)" step. The already-built
  fix in #25 retries on a specific result signature and may not even catch this CDN-timeout variant (the
  composite action's own setup failed before producing a result message to check); whichever unblock path the
  owner picks, confirm the retry step's condition also covers a pre-model setup failure, not just the
  SDK-erred-with-zero-cost case, before closing this row.
- update 2026-11-09 (march, cloud tick): issue #24 itself is now closed on GitHub (no code change on
  `main` explains it — `.github/workflows/march.yml`'s `permissions:` blocks still grant no
  `workflows: write` — so this was a manual close, not a shipped fix). Dropped from the regenerated
  Top 5 above since it's no longer an open user-issue row; this row (and issue #25) stay the live
  tracker for the underlying gap until the owner picks one of the three options above.
- update 2026-12-10 (march, cloud tick): a fourth occurrence, different surface. This tick's `pnpm
  deploy:check` found the `deploy` workflow run for commit `c2fe3aa` had failed before reaching the
  Cloudflare step — `.github/actions/setup`'s unconditional Playwright/chromium apt install hit a
  transient mirror failure, and `deploy.yml` never needed Playwright at all (it only builds and runs
  `wrangler`). Built and verified the real fix (`workflow-lint` clean): a `playwright` input on the
  composite action, defaulted `true` (march.yml/night.yml unaffected) and set `false` in `deploy.yml`.
  Same `git push` rejection as #24/#25 (`.github/workflows/deploy.yml` needs `workflows` permission);
  the full patch is pasted in issue #32's body. The live site was unaffected (still serving the prior
  commit's successful deploy); this tick ended its two plan-only commits (`e9b377b`, `c2fe3aa`) clean
  on `main`, with the workflow fix left unpushed in this ephemeral checkout per the same reasoning as
  #25. Reuse issue #32's patch once a push path to `.github/workflows/*` exists, rather than re-deriving it.

## Pending — findings

### [3.6] shared `og:description`/`twitter:description`/meta description reads as flat feature-spec copy, not Mood Read's voice [x]
- category: external-critique
- impact: 4 (LOW severity, top of the LOW band; the only prose a non-JS visitor, crawler or
  link-unfurl preview ever sees of Mood Read, identical across every route, with none of
  `plan/bearings.md`'s "playful and loud, labels included" voice; plan/CRITIQUE.md pass 63)
- ease: 9 (one string, set in both `app.json`'s `web.description` and the matching `og:`/`twitter:`
  tags in `public/index.html`)
- seen: 2026-12-24 (march, cloud tick; plan/CRITIQUE.md pass 63, web-fetch)
- issue: #35
- fixed: 2026-12-24 (/march, /iterate) — commit 932035d: rewrote the shared description to "Score
  your story, out loud. Mood Read plays your own audiobooks under a mood-matched soundscape and
  names each chapter's fitting piece — labels included."; `e2e/smoke.spec.ts`'s description
  assertion updated to match.

### [3.6] fingerprinted static assets (`/_expo/static/*`, `/assets/*`) carried the HTML shell's no-cache policy [x]
- category: external-critique
- impact: 4 (LOW severity, top of the LOW band; every content-hashed JS bundle and asset paid a full
  revalidation round trip on every repeat visit instead of reading straight from the browser's disk cache;
  plan/CRITIQUE.md pass 56)
- ease: 9 (two new path-scoped rules in the static `public/_headers`)
- seen: 2026-12-17 (march, cloud tick; plan/CRITIQUE.md pass 56, web-fetch)
- issue: #34
- fixed: 2026-12-17 (/march, /iterate) — commit 8e70498: added `/_expo/static/*` and `/assets/*` rules to
  `public/_headers` setting `Cache-Control: public, max-age=31536000, immutable`; `e2e/smoke.spec.ts` gained
  a test asserting the header on a real hashed JS file and a real hashed asset file, and its absence on `/`.

### [5.4] /credits, /soundtrack, /downloads, /import, /licenses, /privacy, /settings — trailing-slash variants 404 while /browse/ and /book/ don't [x]
- category: external-critique
- impact: 6 (MED severity; a bookmark, share or inbound link appending a trailing slash to one of 7 of
  9 static routes lands on Cloudflare's real 404.html instead of the app; plan/CRITIQUE.md pass 51)
- ease: 9 (one splat rule per route in `public/_redirects`, mirroring the pattern `/book/*` and
  `/browse/*` already use)
- seen: 2026-12-12 (march, cloud tick; plan/CRITIQUE.md pass 51)
- issue: #33
- fixed: 2026-12-13 (/march, /iterate) — commit 7b6be68: added a splat rule for each of the seven
  routes, after the exact rules (static before dynamic); `e2e/smoke.spec.ts` gained one test per
  route asserting the trailing-slash form rewrites to the app shell.

### [3.6] /sitemap.xml — still falls back to the SPA shell despite being marked fixed alongside robots.txt [x]
- category: external-critique
- impact: 4 (LOW severity; the pass-3 [Z.1] fix was recorded as closing both `/robots.txt` and
  `/sitemap.xml`, but only `public/robots.txt` was ever added — a previously claimed fix silently
  half-shipped; plan/CRITIQUE.md pass 9)
- ease: 9 (one static file, the same `public/` pass-through pattern as `public/robots.txt` /
  `public/licenses.txt`, plus one e2e assertion mirroring the existing robots.txt test)
- seen: 2026-11-03 (march, cloud tick; plan/CRITIQUE.md pass 9)
- issue: #18
- fixed: 2026-11-03 (/march, /iterate) — commit 7dde976: `public/sitemap.xml` now lists the app's
  9 real static routes; `e2e/smoke.spec.ts` asserts it's served with `application/xml` and lists
  the real routes; `e2e/serve.mjs` gained an `.xml` content-type mapping (previously unmapped, so
  the hermetic e2e server would have served it as `application/octet-stream`).

### [4.2] /downloads vs /browse/[id] — the one-book-offline-limit warning is surfaced where it can't help [x]
- category: external-critique
- impact: 6 (MED severity; downloading a second book silently evicts the first's offline files, and the only explanation lives inside Downloads' empty-queue state, which a first-time listener has no reason to open before tapping Download; plan/CRITIQUE.md pass 7)
- ease: 7 (surface the note inline on Browse's download CTA, next to the existing Wi-Fi-only caption)
- seen: 2026-11-01 (march, cloud tick; plan/CRITIQUE.md pass 7)
- issue: #17
- fixed: 2026-11-01 (/march, /iterate) — commit 8d38ba1: the Browse detail screen's download button now shows the same one-book-offline limit note next to the Wi-Fi-only caption, before the listener taps Download; `e2e/browse.spec.ts` covers its visibility.

### [5.6] /soundtrack — "Clear" deletes the whole played-pieces history with no confirmation [x]
- category: external-critique
- impact: 7 (MED severity; one tap, no confirm, no undo, erases every book's played-pieces history, despite the row being styled in the danger color; plan/CRITIQUE.md pass 7)
- ease: 8 (reused `RescoreConfirm`'s inline-confirm shape, already in the app for a different destructive action)
- seen: 2026-11-01 (march, cloud tick; plan/CRITIQUE.md pass 7)
- issue: #16
- fixed: 2026-11-01 (/march, /iterate) — a Clear press now asks once (Clear or Cancel) before `soundtrack.clear()` runs, in a `soundtrack-clear-confirm` band matching `RescoreConfirm`'s shape (`src/app/soundtrack.tsx`); `e2e/soundtrack.spec.ts` covers both the Cancel (nothing clears) and Clear (clears for good) paths (commit 0c5aad1).

### [Z.2] No CSP, X-Frame-Options, HSTS or Permissions-Policy header on the web build [x]
- category: external-critique
- impact: 4 (clickjacking/HSTS/permissions hardening gap across the whole site; LOW severity per plan/CRITIQUE.md pass 4)
- ease: 8 (one Cloudflare Pages `_headers` file, the same public/ pass-through pattern as [Z.1]'s robots.txt)
- seen: 2026-10-29 (march, cloud tick; plan/CRITIQUE.md pass 4)
- issue: #14
- fixed: 2026-10-29 (/march, /iterate) — public/_headers now sets X-Frame-Options: DENY, Content-Security-Policy: frame-ancestors 'none', Strict-Transport-Security and a Permissions-Policy granting no microphone, camera or geolocation, on every route; e2e/serve.mjs parses and applies _headers so the hermetic e2e mirrors Cloudflare Pages' real behavior, and e2e/smoke.spec.ts asserts the header set (commit bfd249b).

### [Z.1] /robots.txt, /sitemap.xml served the SPA shell instead of real files [x]
- category: external-critique
- impact: 3 (crawler-facing hygiene across the whole site; LOW severity per plan/CRITIQUE.md pass 3)
- ease: 9 (one static file, the same public/ pass-through pattern as public/licenses.txt, 06.4)
- seen: 2026-10-29 (march, cloud tick; plan/CRITIQUE.md pass 3)
- issue: #13
- fixed: 2026-10-29 (/march, /iterate) - public/robots.txt (User-agent: *, Allow: /) now ships through the web export public/ pass-through, so Cloudflare Pages serves it as a real text/plain file instead of falling back to the SPA shell; e2e/smoke.spec.ts asserts the real status, content-type and body (commit b670e89).

### [5.4] The book screen's tab title never names the open book [x]
- category: a11y
- impact: 6 (the web build's tab/bookmark/shared-link title read "Mood Read" for every open book, a literal
  WCAG 2.4.2 "Page Titled" miss on the app's one genuinely dynamic, most-visited route)
- ease: 9 (book.title is already in scope at the screen's return; the fix is two JSX lines)
- seen: 2026-10-26 (/iterate, cloud march tick)
- issue: #10
- fixed: 2026-10-26 (/march, /iterate) — `src/app/book/[id].tsx` now sets `<Stack.Screen options={{ title: book.title }} />` for the native header and `<Head><title>{book.title}</title></Head>` (expo-router's Head) for the web document title, once the book loads; `e2e/player.spec.ts` asserts `page.title()` names the open book instead of the app's static default.

### [4.4] The web build keeps any number of books offline; spec 05 caps it at one [x]
- category: correctness
- impact: 4 (spec 05 Design, "The web build streams; phones keep": a browser keeps at most one book and its
  pieces and says so in Downloads; 05.4 caps playlists at one book, but book downloads and imports are not capped,
  so a browser's storage quota can evict them unannounced)
- ease: 5 (apply 05.4's one-at-a-time rule to book files on web, through 05.7's `removeDownload`)
- seen: 2026-10-25 (05.7 builder, heads-down arcturus)
- issue: #7
- fixed: 2026-10-25 (/march, /iterate) — on web, a book that lands (import, LibriVox download, "Find the file") takes
  the place of the one on the device: the other goes through `removeDownload`, so it stays on the shelf "Not on
  device" and keeps its position, bookmarks, moods, picks and mix (`booksToEvict`, `newlyOnDevice`, `enforceLimit`
  in `src/lib/book-removal.ts`, wired in `src/lib/library-manage.ts`); the Downloads web note says so. Phones: no cap.

### [4.5] Wi-Fi only gates on the setting alone: the queue never reads the network [x]
- category: correctness
- impact: 4 (with Wi-Fi only on, a phone on mobile data still downloads books and playlist pieces, since
  `onWifi` is never passed to the app's queue and defaults to true)
- ease: 5 (pass an `onWifi` from a network-status module, e.g. expo-network, in `src/lib/downloads.ts`, and
  re-run the queue when the network changes)
- seen: 2026-10-25 (05.4 builder, heads-down arcturus)
- issue: #5
- fixed: 2026-10-25 (/march, /iterate) — `src/lib/network.ts` binds expo-network; the download queue and the verdict
  sender both read `onWifi` from it and re-run when the network changes (`src/lib/network-watch.ts` holds the rules).

### [4.2] A chapter is reached (and its pieces logged) only while the book's screen is open [x]
- category: correctness
- impact: 4 (playback that runs into the next chapter while the listener is on another screen leaves that chapter
  unreached, so its emotions, its fingerprint share and its soundtrack entry wait until the book is opened again)
- ease: 6 (move `reached.reach` and the soundtrack log from `src/app/book/[id].tsx` into `PlayerProvider`)
- seen: 2026-10-24 (07.8 builder, heads-down rigel)
- issue: #8
- fixed: 2026-10-25 (/march, /iterate) - playback now reaches a chapter, moves its place and logs its pieces in
  `PlayerProvider`, decided by `recordPlayback` in `src/lib/chapter-reach.ts` (the book screen no longer does it);
  each store step is idempotent, so nothing logs twice. `e2e/soundtrack.spec.ts` rolls a chapter over from the shelf.

### [4.0] Verdicts keyed by chapter index can light on the wrong chapter after a chapter edit [x]
- category: correctness
- impact: 4 (a merge or split shifts indices, so a kept "Fits" or "Doesn't fit" can show on another chapter that
  plays the same piece; 07.5 would then send it with the wrong chapter's emotions)
- ease: 7 (clear a book's `verdicts:` in the chapter-edit path, or match the chapter title as scores do)
- seen: 2026-10-24 (07.4 builder, heads-down rigel)
- issue: #9
- fixed: 2026-10-25 (/march, /iterate) - a merge or split now moves the book's verdicts with its chapters, as it does their beds: a merge keeps the first chapter's verdicts and drops the second's, a split keeps them on the first half, and later chapters' shift with them (`verdictsAfterMerge`, `verdictsAfterSplit` in `src/lib/verdict-store.ts`, wired by `src/lib/chapter-edits.ts`). A verdict that still applies is kept, none is wiped.

### [4.5] The web export puts package assets under dist/assets/node_modules/, which Pages never uploads [x]
- category: tooling
- impact: 4 (any asset a package ships, such as expo-router's own images or a font loaded from its package, 404s on mood-read.pages.dev while it works locally and in e2e)
- ease: 5 (copy such assets into `assets/` as 06.4 did for Bricolage Grotesque, with a byte-equality test, or rename the folder after `expo export`)
- seen: 2026-10-23 (06.4: the display face, moved to assets/fonts; expo-router's assets still sit there, unrequested today)
- issue: #6
- fixed: 2026-10-25 (/march, /iterate) — `scripts/web-export-paths.mjs` runs after `expo export` (in `pnpm build` and `e2e:owner`): the 18 expo-router assets move to
  `assets/vendor/<package>/` and every reference in the bundle follows, and it fails if a node_modules path is left; `e2e/web-export.spec.ts` and the e2e guard check that none is exported or requested.

### [5.4] Two sessions' gates collide on e2e port 4173 [x]
- category: tooling
- impact: 5 (a parallel session's e2e holds 127.0.0.1:4173, so another session's `git commit` hook fails red with "is already used"; seen three times in one evening)
- ease: 6 (`playwright.config.ts` takes `E2E_PORT` and the hook or `scripts/` picks a free port per worktree)
- issue: #4
- fixed: 2026-10-25 (/iterate, cloud march tick) — `playwright.config.ts` picks a free port automatically (commit 601102b)
  (`scripts/e2e-port.mjs`: a seed derived from the worktree path, probed upward for one that's actually free)
  when `E2E_PORT` is unset, so two worktrees' gates no longer need to coordinate a port by hand.
