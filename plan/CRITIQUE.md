# Critique log

> Last pass: 2026-12-26 at commit eec1f53
> Pass count: 65

> External-observer feedback for Mood Read. Populated by
> `/critique`, drained by `/iterate`. See `skills/critique.md`
> for the contract.

## Pending

### [LOW] the deployed Content-Security-Policy has exactly one directive, clickjacking-only

- pass: 63 (commit 6f7202a)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: `public/_headers`' global `/*` block sets `Content-Security-Policy: frame-ancestors
  'none'` and nothing else — no `default-src`, `script-src`, or `object-src`. It stops the page
  from being framed but does nothing to restrict what the page itself can load or execute. The
  pass-4 "no CSP" row (Done) reads as closed, but the shipped policy only ever covers the
  clickjacking case, not a real content policy.
- evidence: `curl -sI https://mood-read.pages.dev/` → `content-security-policy: frame-ancestors
  'none'`, confirmed as the entire policy against `public/_headers`' only CSP line.
- suggested fix: extend the CSP in `public/_headers` with at least `default-src 'self'` and
  `script-src 'self'` (adjusted for any CDN-hosted bundle paths actually in use), keeping
  `frame-ancestors 'none'` alongside it.
- source: web-fetch

### [LOW] no `<meta name="theme-color">` — mobile browser chrome doesn't pick up the dark brand ground

- pass: 63 (commit 6f7202a)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: mobile
- observation: `plan/bearings.md`'s design system is dark-only (near-black violet ground, acid
  lime/hot pink accents, "full gen z chaotic"), but the shared head has no `theme-color` meta, so
  a mobile browser's own chrome (Android Chrome's address bar, iOS Safari's status bar tint)
  renders in the browser's default color instead of the brand's, even before any JS runs.
- evidence: `curl -s https://mood-read.pages.dev/ | grep -i theme-color` → no match; the head
  block lists charset, viewport, title, `og:*`, `twitter:*`, and `apple-touch-icon` — no
  `theme-color` anywhere.
- suggested fix: add `<meta name="theme-color" content="<the near-black violet ground token>" />`
  to `public/index.html`'s head.
- source: web-fetch

### [LOW] viewport meta omits `viewport-fit=cover` — no safe-area support on notched iOS devices

- pass: 63 (commit 6f7202a)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: mobile
- observation: the viewport meta tag has no `viewport-fit=cover`. On notched/safe-area iOS
  devices, page content doesn't extend under the safe areas, so any `env(safe-area-inset-*)` CSS
  the dark, edge-to-edge, bottom-docked-mini-player layout relies on has no effect — risking an
  unstyled bar or clipped content at the screen edges.
- evidence: `curl -s https://mood-read.pages.dev/ | grep -i viewport` → `<meta name="viewport"
  content="width=device-width, initial-scale=1, shrink-to-fit=no" />` — no `viewport-fit` value.
- suggested fix: add `viewport-fit=cover` to the viewport meta content string in
  `public/index.html`, and confirm the mini-player/root view already pads for
  `env(safe-area-inset-bottom)`.
- source: web-fetch

### [LOW] /metadata.json — a Metro/Expo build artifact is publicly served at the site root

- pass: 45 (commit 2c8448d)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: `expo export -p web` (the `build` script) writes a `metadata.json` bundler-manifest
  file into `dist/`, and nothing in the export or deploy path removes it, so it ships to
  production and is reachable at the site root. Its current content is inert (`fileMetadata` is
  empty), but it's a build-tooling implementation detail with no listener-facing purpose, and a
  future Expo/Metro version could start populating it with chunk file paths or hashes.
- evidence: `curl -sI https://mood-read.pages.dev/metadata.json` → `HTTP/2 200`,
  `content-type: application/json`; body `{"version":0,"bundler":"metro","fileMetadata":{}}`.
  Contrast: `/package.json`, `/eas.json`, `/app.json`, `/.env`, `/pnpm-lock.yaml` all correctly
  404 (confirmed `/package.json` → `404`). No `metadata.json` exists in the source tree — Metro
  generates it fresh into `dist/` on every `expo export`.
- suggested fix: have `scripts/web-export-paths.mjs` (already run over `dist/` as the second half
  of the `build` script) delete `dist/metadata.json` after export, before the deploy step uploads
  `dist/`. `_redirects` can't fix this after the fact — Cloudflare Pages only accepts 200/301/302/
  303/307/308 statuses there, not 404, and static assets are matched before `_redirects` rules
  anyway.
- source: web-fetch

### [LOW] / (and every route) — the `<noscript>` fallback is generic Expo boilerplate, not Mood Read's voice

- pass: 38 (commit ae177ad)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: voice
- observation: a client with JavaScript disabled (or a non-JS crawler) sees only "You need to
  enable JavaScript to run this app." — the stock Expo web template string. It names no product,
  says nothing about what Mood Read does, and reads as a generic framework error rather than the
  app's "playful and loud" voice (`plan/bearings.md`).
- evidence: `curl -s https://mood-read.pages.dev/ | grep -o '<noscript>.*</noscript>'` →
  `<noscript> You need to enable JavaScript to run this app. </noscript>`. Source:
  `public/index.html:48`, a literal static string, not generated per build.
- suggested fix: replace the boilerplate `<noscript>` text in `public/index.html` with a short,
  on-voice line that names Mood Read and says it needs JavaScript (e.g. "Mood Read needs
  JavaScript to play your audiobooks. Enable it and reload.").
- source: web-fetch

### [LOW] every route — `<title>` and `<meta name="description">` are identical across all 9 static routes

- pass: 38 (commit ae177ad)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: `/`, `/browse`, `/downloads`, `/soundtrack`, `/settings`, `/credits`, `/privacy`,
  `/licenses` and `/import` all serve the exact same `<title>Mood Read</title>` and the exact same
  homepage `<meta name="description">` ("Mood Read plays your own audiobooks..."). This is
  distinct from the already-pending `og:url`-hardcoded-to-homepage row (that's one specific tag;
  this is the title and description too) and from the pre-hydration-empty-body row (that's about
  body content, not the head's own per-route duplication) — but shares the same root blocker:
  `app.json`'s `web.output: "single"` serves one static HTML shell for every route, so no
  per-route `<title>`/description is possible without the static-export (SSG) work already scoped
  for the other rows in this family.
- evidence: `curl -s https://mood-read.pages.dev/<route> | grep -o '<title>[^<]*</title>\|<meta
  name="description"[^>]*>'` for all nine routes returns byte-identical output each time.
- suggested fix: same blocker as the `og:url` and pre-hydration-body rows — once the static-export
  work lands, give each route its own `<title>`/description alongside its own `og:url`. No safe
  narrower stopgap here (unlike `og:url`, dropping the tag entirely would be worse, not better).
- source: web-fetch

### [LOW] /sitemap.xml — mixes content pages with app-chrome utility screens

- pass: 37 (commit 3830046)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: the 9-entry sitemap lists `/settings` and `/import` alongside genuine
  content pages (`/`, `/browse`, `/downloads`, `/soundtrack`, `/credits`, `/privacy`,
  `/licenses`). `/settings` and `/import` are app-functionality screens that depend on
  local device state and carry no unique indexable content for a crawler to surface —
  mixing them in with no priority/changefreq differentiation dilutes the sitemap's
  signal about which pages matter for discovery.
- evidence: `curl -s https://mood-read.pages.dev/sitemap.xml` → `<url>` entries include
  `<loc>https://mood-read.pages.dev/import</loc>` and
  `<loc>https://mood-read.pages.dev/settings</loc>` alongside the content routes, all as
  bare `<loc>` with no distinguishing metadata.
- suggested fix: drop `/settings` and `/import` from `sitemap.xml` (optionally add a
  `Disallow:` for them in `robots.txt` too) since they're app chrome, not discovery
  content.
- source: web-fetch

### [LOW] /favicon.ico — unusually large for an icon asset

- pass: 37 (commit 3830046)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: performance
- observation: `favicon.ico` is 14.5KB (3 embedded icons: 16x16 and 32x32, 32 bits/pixel).
  Typical optimized favicons run 1-5KB; this one is a multi-resolution bitmap bundle that
  adds avoidable weight to the very first request every page load makes, on an app whose
  voice otherwise aims for "loud and playful" but not bloated.
- evidence: `curl -s -o /tmp/favicon.ico -w "size=%{size_download} content-type=%{content_type}\n" https://mood-read.pages.dev/favicon.ico`
  → `size=14510 content-type=image/vnd.microsoft.icon`; `file /tmp/favicon.ico` →
  "MS Windows icon resource - 3 icons, 16x16, 32 bits/pixel, 32x32, 32 bits/pixel".
- suggested fix: re-export `favicon.ico` at a smaller optimized size, or serve a single
  32x32 PNG via `<link rel="icon">` instead of a multi-resolution `.ico`.
- source: web-fetch

### [LOW] every route — `og:url` is hardcoded to the homepage, not the shared page

- pass: 34 (commit 9b05d8f)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: `public/index.html`'s shared `<head>` (the same one-file-for-every-route shell
  behind the already-filed pre-hydration-empty-body row) hardcodes
  `<meta property="og:url" content="https://mood-read.pages.dev/" />`. Every route — `/soundtrack`,
  `/licenses`, `/privacy`, `/browse`, and a book detail page alike — unfurls claiming its canonical
  object URL is the homepage, not the page actually shared. This is distinct from the pass-12 "no
  Open Graph tags" row (now Done) and the still-pending pass-12 "no `<link rel="canonical">`" row:
  those are about *missing* per-route metadata; this is *present* metadata that's actively wrong
  on every route except `/` itself. A link-unfurler or crawler that keys off `og:url` for
  de-duplication or a "visit object" action sends a reader to the homepage instead of the page they
  were sent.
- evidence: `curl -s https://mood-read.pages.dev/soundtrack | grep -o 'property="og:url"[^>]*'`,
  same for `/licenses`, `/privacy`, `/browse`, `/browse/allofgrace_2609_librivox` → all six routes
  checked return the identical `content="https://mood-read.pages.dev/"`. `src/app/book/[id].tsx`
  and `src/app/browse/[id].tsx` each render a per-route `<Head>` but only override `<title>`, never
  `og:url`.
- suggested fix: same blocker as the pre-hydration-empty-body row — `app.json`'s `web.output:
  "single"` means one static HTML shell serves every route, so no per-route `og:url` is possible
  without the static-export (SSG) work already scoped there. Once that lands, set `og:url` to each
  route's real canonical URL alongside the per-route title/description. Until then, a narrower
  stopgap — dropping the `og:url` tag entirely rather than shipping a wrong one — is low-risk and
  cheap if picked up in isolation.
- source: web-fetch

### [MED] every static route — capitalized path variants 404 instead of redirecting to the canonical lowercase route
- pass: 28 (commit 8c50362); scope confirmed at pass 33 (commit 4259be8)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: navigation
- observation: routing is case-sensitive with no normalization. Confirmed across every static
  top-level route, not just `/browse`/`/credits`: `/Settings`, `/Soundtrack`, `/Downloads`,
  `/Import`, `/Privacy`, `/Licenses` all 404 on their capitalized form too, same as `/Browse` and
  `/Credits` — all eight lowercase canonicals load fine. Severity raised LOW → MED since this is
  a site-wide pattern, not an isolated pair. Anyone who types, autocapitalizes (mobile keyboards),
  or links with title-cased casing lands on a dead page instead of the app, on any route.
- evidence: `curl -s -o /dev/null -w "%{http_code}" https://mood-read.pages.dev/Browse` → `404`.
  `curl -s -o /dev/null -w "%{http_code}" https://mood-read.pages.dev/Credits` → `404`. Pass 33:
  same check against `/Settings`, `/Soundtrack`, `/Downloads`, `/Import`, `/Privacy`, `/Licenses`
  → `404` on all six. Control: all eight lowercase forms (`/browse`, `/credits`, `/settings`,
  `/soundtrack`, `/downloads`, `/import`, `/privacy`, `/licenses`) → `200`.
- suggested fix: `public/_redirects` only does exact-path or splat matching, case-sensitively —
  it can't express "any casing of /browse" without one literal line per route per case
  combination, which doesn't scale (and still wouldn't cover `/book/[id]`'s and `/browse/[id]`'s
  dynamic segments). A real fix needs a Cloudflare Pages Function (`functions/_middleware.ts` or
  similar) that lowercases the pathname and 308s when it differs from the canonical route. Low
  ease — don't attempt a blind `_redirects` patch; scope as its own small chunk if picked up.
- source: web-fetch

### [MED] /browse/[id] and /book/[id] — an unknown book id returns HTTP 200, not a real 404
- pass: 24 (commit c101e0a)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: the pass-13 fix made genuinely unmatched top-level paths return a real HTTP 404
  (confirmed still true: `/totally-bogus-path-test-999` → 404). But a nonexistent id under either
  dynamic catalog route stays HTTP 200 — the route pattern itself resolves (SPA fallback), and the
  "not found" state is purely a client-side render after hydration, invisible to a crawler or
  link-checker. This is distinct from the already-pending LOW row below ("`/book/[id]` not-found
  screen never sets a page title") — that's about the `<title>` tag once hydrated; this is about
  the transport-level status code any non-JS client sees, independent of title.
- evidence: `curl -s -o /dev/null -w "%{http_code}" https://mood-read.pages.dev/browse/totally-bogus-book-id-999`
  → `200`. `curl -s -o /dev/null -w "%{http_code}" https://mood-read.pages.dev/book/totally-bogus-book-id-999`
  → `200`. Control: `curl -s -o /dev/null -w "%{http_code}" https://mood-read.pages.dev/totally-bogus-path-test-999`
  → `404`.
- suggested fix: same shape as the pass-13 fix (Cloudflare Pages `_redirects`/Functions layer) but
  scoped to the dynamic id segment — needs a way to tell "unknown top-level path" apart from
  "known route shape, unknown id" at the edge, which the current static `_redirects` rule can't do
  without knowing the catalog. Likely needs either a Cloudflare Pages Function at `/browse/[id]`
  and `/book/[id]` that checks the id against the catalog before falling through, or deferring
  this until the static-export work on the pre-hydration-shell row below lands (which would give
  per-route server-side rendering, including bad-id detection, for free). Low ease until one of
  those lands — don't attempt a blind patch.
- source: web-fetch

### [LOW] every route — no `<link rel="canonical">`, no web app manifest
- pass: 12 (commit 1572637); narrowed at 94a1159 (the same pass's og:/twitter: half shipped,
  moved to Done below)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: the shared root `<head>` still has no `<link rel="canonical">` and no `<link
  rel="manifest">`. Canonical needs per-route heads first — today only `/book/[id]` and
  `/browse/[id]` set their own `<Head>` at all, and even those only override `<title>` — so a
  per-route canonical would be a second change layered on top of a per-route head rollout, not a
  one-line addition to the shared template `og:`/`twitter:` landed in. A manifest (icons,
  theme-color, `display: standalone`) is PWA-install scope nobody has asked for yet.
- evidence: `curl -s https://mood-read.pages.dev/ | grep -io "<link[^>]*>"` → 1 tag (favicon
  only, still true after 94a1159 added the `og:`/`twitter:` `<meta>` tags, which don't touch
  `<link>`). `curl -s -o /dev/null -w "%{content_type}" https://mood-read.pages.dev/manifest.json`
  → `text/html` (no manifest file).
- suggested fix: canonical — once some chunk gives every route its own `<Head>` (or the
  pre-hydration-empty-shell row below is fixed, which would need per-route heads anyway),
  add `<link rel="canonical" href="https://mood-read.pages.dev<path>">` there. Manifest — scope
  it as its own small follow-up (icons already exist in `assets/`) only if PWA install enters
  scope.
- source: web-fetch

### [LOW] /robots.txt — no Sitemap directive pointing at sitemap.xml
- pass: 12 (commit 1572637)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: `robots.txt` is exactly `User-agent: *` / `Allow: /` — two lines, no `Sitemap:`
  line. Crawlers that don't already know the sitemap URL by convention have no robots.txt hint
  to find it.
- evidence: `curl -s https://mood-read.pages.dev/robots.txt` → `User-agent: *\nAllow: /` (no
  third line).
- suggested fix: add `Sitemap: https://mood-read.pages.dev/sitemap.xml` as a third line in the
  static `robots.txt` (or whatever generates it).
- source: web-fetch
- issue: #29 (mirrored 2026-11-25, /iterate; scored [2.7] in plan/AUDIT.md, below the 3.0
  actionable bar alone — not shipped this tick; reuse this number rather than re-mirroring)

### [LOW] /sitemap.xml — entries carry no `<lastmod>`
- pass: 12 (commit 1572637)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: all 9 `<url>` entries in `sitemap.xml` are bare `<loc>` tags with no sibling
  `<lastmod>`, `<changefreq>`, or `<priority>`. Crawlers have no signal for how fresh each page
  is or how often to re-fetch it.
- evidence: `curl -s https://mood-read.pages.dev/sitemap.xml` → each entry is
  `<url><loc>...</loc></url>`, no other child tags.
- suggested fix: add `<lastmod>` (at minimum, the deploy date or last content-relevant commit
  date) to each entry; `<changefreq>`/`<priority>` are optional polish on top.
- source: web-fetch

### [MED] /browse — the whole catalog has no crawlable path, from any entry point
- pass: 10 (commit bb95dfb)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: `/browse`'s book list (the default "popular on LibriVox" list and every search
  result) is populated entirely client-side from a direct archive.org fetch inside
  `src/app/browse.tsx`'s effect. Neither the server-rendered HTML nor `public/sitemap.xml`
  contains a single `/browse/<id>` link — `sitemap.xml` is a 9-entry static file covering only
  the fixed routes (`/`, `/browse`, `/import`, `/downloads`, `/soundtrack`, `/settings`,
  `/credits`, `/privacy`, `/licenses`). A crawler or no-JS client has no path at all into the
  catalog Browse exists to showcase. This is distinct from the already-filed, already-attempted
  "every route's pre-hydration body is empty" row: that one is about CSR leaving each page blank
  before JS runs; this one is about the sitemap (a static file, unaffected by CSR) never listing
  the dynamic ids in the first place, so even a fix to the CSR problem wouldn't surface the
  catalog without a separate change.
- evidence: WebFetch of `/browse` returns no links; `public/sitemap.xml` lists 9 static routes,
  no `/browse/<id>` entries.
- suggested fix: have a build-time step enumerate the pre-scored/popular book ids (the proxy's
  `GET /v1/prescored`, 05.20) and emit `/browse/<id>` entries into the sitemap, giving the
  catalog a crawlable surface independent of the CSR fix. Likely a new small build script, not a
  one-line change — scope before picking up.
- source: web-fetch

### [LOW] /book/[id] — the not-found screen never sets a page title
- pass: 7 (commit da0cb62)
- viewport: n/a (web-fetch engine, no browser tools on this runner)
- category: seo
- observation: `src/app/book/[id].tsx`'s `<Stack.Screen options={{ title: book.title
  }} />` and `<Head><title>{book.title}</title></Head>` only render in the branch
  where `book` is truthy. The early-return `!book` branch (the dead-link / unknown-id
  case) sets no title at all, so the browser tab keeps whatever title was already
  showing instead of reflecting the not-found state. This is a hydrated-state gap,
  distinct from the already-filed pre-hydration-empty-shell row below, which only
  covers the pre-JS body.
- evidence: `src/app/book/[id].tsx` lines 111-121 (the `!book` branch has no `<Head>`
  or `Stack.Screen` title override) vs lines 150-153 (title set only for a found book).
- suggested fix: set a distinct `<Head><title>Book not found — Mood Read</title></Head>`
  (and matching `Stack.Screen` title) in the `!book` branch.
- source: web-fetch

### [MED] every route (valid or not) — pre-hydration body is empty on every page, not just the catch-all
- pass: 5 (commit 359fe55); supersedes pass-4 row scoped to the catch-all only
- viewport: n/a (static HTML, pre-hydration)
- category: seo
- observation: a WebFetch-only anonymous pass (no browser tools on this
  runner) over `/`, `/import`, `/privacy`, `/settings`, `/credits` found
  every one of them serves the identical empty shell before JS runs: title
  "Mood Read", the shared meta description (pass 1's fix), an empty `<div
  id="root"></div>`, and no H1/lede/nav/body copy of any kind. This isn't
  limited to the unknown-route/unknown-book catch-all filed at pass 4 — it's
  every named route in the app, confirmed directly against raw HTML
  (`curl`), not just the reader's rendered-markdown view. `app.json`'s
  `web.output` is `"single"` (pure CSR bundle); the boilerplate HTML comment
  ("Use static rendering with Expo Router to support running without
  JavaScript") is Expo's default scaffold text and does not reflect
  reality here. Once hydrated, every route (including the not-found copy
  in `src/app/book/[id].tsx`) reads fine — this is a no-JS-client problem
  only: crawlers, link-unfurlers (Slack/iMessage/Discord previews), and
  stale/no-JS share links all see a blank "Mood Read" card for every page,
  not just a mistyped one.
- evidence: `curl -s https://mood-read.pages.dev/<path>` for all five URLs
  → identical `<body><div id="root"></div>...</body>`, no visible text
  besides the `<title>` and the shared `<meta name="description">`.
- suggested fix: Expo Router supports `web.output: "static"` (SSG — each
  route pre-rendered to its own HTML at export time), which is a config
  flip in `app.json` + `expo export` output path, not a stack change or an
  SSR server to run. That would give every route real per-page HTML
  (and could carry a per-route title/description, closing part of the
  pass-1/pass-4 gap too) without adding a server. Confirm the static
  export still satisfies `expo-router`'s dynamic `[id]` segments
  (`/book/[id]`) before flipping — may need a fallback/catch-all export
  mode for ids not known at build time.
- tried (2026-10-30, /iterate, cloud march tick, reverted — no commit): flipping
  `app.json`'s `web.output` to `"static"` and running `expo export -p web`
  does not just need the config flip. The static export renders every
  route once in a Node (no-DOM) context, and the root layout's providers
  assume a browser unconditionally: `src/lib/network.ts`'s top-level
  `export const network = createNetworkWatch({...})` calls
  `expo-network`'s `addNetworkStateListener` eagerly at module load
  (`window is not defined`; guarding it with a `typeof window !==
  "undefined"` check fixed this one) — then every route still fails
  because `PlayerProvider` (mounted in the root layout, so every page
  gets it) calls `expo-audio`'s `useAudioPlayer` unconditionally at
  render time, which reaches for the DOM's `Audio` global
  (`ReferenceError: Audio is not defined`) even on routes with no player
  UI at all (`/browse` was the one caught; the rest of the tree likely
  shares the same root cause). Making the player SSR-safe (skip or defer
  `useAudioPlayer` until mount, client-side) is a real change to
  `src/player/`'s core provider, not a config flip, and may uncover
  further browser-only assumptions once that one clears (storage,
  sqlite). Ease on this row should read low (not a cheap win) until
  someone scopes the provider-tree audit as its own chunk — recommend
  `/plan-a-spec` over another blind `/iterate` attempt.
- reconfirmed (pass 15, commit 7bc724b): a fresh anonymous WebFetch pass over
  `/`, `/browse`, `/browse/<a live archive.org identifier>`, `/import` and
  `/soundtrack` found the identical empty pre-hydration shell on every one,
  including `/browse/[id]` and the OG-tag routes whose per-route title (pass
  10) and Open Graph/Twitter tags (pass 12) are Done — confirming those fixes
  are client-side only and still never reach a non-JS client. Same root
  cause, no new fix needed beyond the one already on this row.
- reconfirmed (pass 18, commit 84fc3b1): same five-URL anonymous WebFetch pass
  (`/`, `/browse`, `/browse/allofgrace_2609_librivox`, `/import`,
  `/soundtrack`) — every raw `<title>` is the literal string "Mood Read" with
  no per-route text at all, not just the og:/twitter: meta pair called out at
  pass 15. A non-JS client, crawler, or browser tab sees the same title on
  every page, including the book detail page. Same root cause (pure CSR, no
  per-route server-rendered head); no new fix beyond the one already on this
  row.
- reconfirmed (pass 23, commit 4e2cccb): `reader` sub-agent's anonymous
  WebFetch pass over `/`, `/browse/night-vigil`, `/browse`, `/soundtrack`,
  `/downloads` got the identical content-free shell on all five — WebFetch's
  markdown extraction saw nothing but the bare string "Mood Read" per page,
  no headings/nav/body/links. Same root cause, no new fix beyond the one
  already on this row.
- reconfirmed (pass 31, commit b263b36): same anonymous WebFetch pass over
  `/`, `/browse`, `/browse/allofgrace_2609_librivox`, `/soundtrack`,
  `/downloads` — still only the literal string "Mood Read" and an empty
  `<div id="root">` reach a non-JS client on every route. `/credits`
  checked too, same result. Same root cause, no new fix beyond the one
  already on this row.
- reconfirmed (pass 32, commit 382f94b): same anonymous WebFetch pass over
  `/`, `/browse`, `/browse/allofgrace_2609_librivox`, `/soundtrack`,
  `/import` — identical bare "Mood Read" shell on every route, including
  `/import` (no non-JS fallback text at all — not even a label hinting
  what the page does) and the book detail page (no "grace"/"librivox"/
  "chapter"/"author" anywhere in the raw response, confirming the pass-10/
  pass-12 per-book title and OG-tag fixes never reach a non-JS client or
  link-unfurler either). Same root cause, no new fix beyond the one
  already on this row.
- reconfirmed (pass 41, commit d871bfb): anonymous WebFetch pass over `/`,
  `/browse`, `/browse/allofgrace_2609_librivox`, `/credits`, `/licenses` —
  `/licenses` extends the confirmed-affected list (new; `/credits` already
  confirmed at pass 31). Same identical bare "Mood Read" shell, no new fix
  beyond the one already on this row. A candidate finding this pass
  claiming a stray leading-whitespace artifact in `<title>` was checked
  against raw HTML directly (`curl | grep -o '<title>...'`) and disproven —
  `<title>Mood Read</title>` has no leading whitespace on `/`, `/credits`,
  or `/licenses`; the "spaces" were an artifact of the fetch tool's own
  markdown rendering, not filed.
- reconfirmed (pass 42, commit 77fa61c): anonymous WebFetch pass over `/`,
  `/settings`, `/privacy`, `/downloads`, `/soundtrack` — same bare "Mood
  Read" shell on all five, no new static text leaked on any of them. Also
  checked `robots.txt`, `sitemap.xml`, an unknown route, and an unknown
  nested subpath of a real route (`/settings/foo`, clean 404 — no SPA
  catch-all over-broadness) for anything new outside this root cause;
  found nothing. `/licenses.txt` genuinely serves real static license text
  (unlike the SPA routes), confirming that path is already correct, not a
  bug. No new fix beyond the one already on this row.
- reconfirmed (pass 46, commit 29e3e52): anonymous WebFetch pass over `/`,
  `/browse`, `/browse/allofgrace_2609_librivox`, `/downloads`, `/privacy`,
  `/settings`, `/credits` — same bare "Mood Read" shell on all seven, no
  per-page title/description/nav/body copy of any kind, and the dynamic
  book-detail route (`/browse/allofgrace_2609_librivox`) carries no
  book-specific string either. `/sitemap.xml` is the one exception,
  returning real distinct XML. All seven URLs were already on the
  confirmed-affected list from earlier passes; no new route added. No new
  fix beyond the one already on this row.
- reconfirmed (pass 64, commit eeb9158): anonymous WebFetch pass over `/`,
  `/browse`, `/browse/allofgrace_2609_librivox`, `/import`, `/credits` —
  same bare "Mood Read" shell on all five, confirmed directly against raw
  `curl` output, not just the reader's markdown view. A candidate finding
  this pass claiming no `<noscript>` fallback exists was checked against
  raw HTML directly and disproven — every route serves `<noscript>You need
  to enable JavaScript to run this app.</noscript>`; not filed. No new fix
  beyond the one already on this row.
- reconfirmed (pass 65, commit eec1f53): anonymous WebFetch pass over `/`,
  `/browse`, `/browse/allofgrace_2609_librivox`, `/soundtrack`, `/downloads` —
  same bare "Mood Read" shell on all five; the reader ran its own verbatim
  character-count control (a parallel fetch of `/sitemap.xml` and
  `/robots.txt` on the same host, both returning full real content) to rule
  out a tool malfunction before reporting the blank shell as evidence, not
  assumption. Two other candidate findings this pass — `/sitemap.xml` not
  listing `/browse/<id>` entries, and `/robots.txt` missing a `Sitemap:`
  line — are both exact duplicates of already-open rows below (the
  catalog-crawlability row, and issue #29) and were not re-filed. No new
  fix beyond the one already on this row.
- source: web-fetch

## Done

### [x] [LOW] shared `og:description`/`twitter:description` reads as flat feature-spec copy, not Mood Read's voice (pass 63; issue #35; addressed at 932035d)

Rewrote `app.json`'s `web.description` and the matching `og:description`/`twitter:description` tags in
`public/index.html`: "Score your story, out loud. Mood Read plays your own audiobooks under a
mood-matched soundscape and names each chapter's fitting piece — labels included." Leads with an active
verb and a louder hook, keeps the mechanism sentence after it, still says plainly what the app does.
`e2e/smoke.spec.ts`'s description assertion updated to match.

### [x] [LOW] fingerprinted static assets (`/_expo/static/js/web/*.js`, and every other hashed bundle) carried the same no-cache policy as the HTML shell (pass 56; issue #34; addressed at 8e70498)

Added `/_expo/static/*` and `/assets/*` rules to `public/_headers` setting `Cache-Control: public,
max-age=31536000, immutable` (both directories confirmed 100% content-hashed, not just the JS bundles this
row named); the existing `/*` rule still covers the HTML shell and any non-hashed static file.

### [x] [MED] /credits, /soundtrack, /downloads, /import, /licenses, /privacy, /settings — trailing-slash variants 404 while /browse/ and /book/ don't (pass 51; issue #33; addressed at 7b6be68)

Added a splat rule for each of the seven routes, after the exact rules, mirroring `/book/*` and
`/browse/*`; one smoke test per route asserts the trailing-slash form rewrites to the app shell.

### [x] [LOW] / (every route) — no `apple-touch-icon.png`, so iOS "Add to Home Screen" falls back to a screenshot (pass 43; issue #31; addressed at b2e65b3)

Fixing this surfaced a bigger bug: `assets/icon.png` and `assets/android-icon-background.png`
still carried an icon-design tool's leaked construction guides baked into the pixels (so
`public/og-image.png`, a byte-identical copy, also showed them on every social-share preview).
Both were rebuilt from the already-clean `android-icon-foreground.png` mark; see commit body.

### [x] [HIGH] /browse — the primary catalog route 404s at its own canonical URL (pass 14; issue #23; addressed at 50c43fc)

### [x] [MED] every unmatched path — Cloudflare Pages returns HTTP 200, not a real 404 (pass 13; issue #22; addressed at f8c2170, corrected at a16c61c — see plan/AUDIT.md's Top 5 and plan/bearings.md's standing decision on `_redirects` destinations)

### [x] [MED] every route — no Open Graph/Twitter card tags (pass 12; issue #21; addressed at 94a1159)

Canonical link and the web app manifest, named in the same pass-12 row, are still open: canonical
needs per-route heads first (most routes have none yet), and the manifest is PWA-install scope
nobody has asked for — neither is a cheap-win fix, so they weren't bundled into this one.

### [x] [LOW] TopBar — the shared heading has no explicit level, so some screens have no h1 (pass 10; issue #20; addressed at da9919f)

### [x] [MED] /browse/[id] — every book's page title stays the generic "Browse" (pass 10; issue #19; addressed at 808069a)

### [x] [LOW] /sitemap.xml — still falls back to the SPA shell despite being marked fixed alongside robots.txt (pass 9; issue #18; addressed at 7dde976)

### [x] [MED] /downloads vs /browse/[id] — the one-book-offline-limit warning is surfaced where it can't help (pass 7; issue #17; addressed at 8d38ba1)

### [x] [MED] /soundtrack — "Clear" deletes the whole played-pieces history with no confirmation (pass 7; issue #16; addressed at 0c5aad1)

### [x] [LOW] / — every route's static HTML shares one generic title and no description (pass 1; issue #15; addressed at 0f10efc)

### [x] [LOW] /robots.txt, /sitemap.xml — SPA catch-all serves the app shell instead of real files (pass 3; addressed at b670e89)

### [x] [LOW] no CSP, X-Frame-Options, Strict-Transport-Security or Permissions-Policy header (pass 4; addressed at bfd249b)
