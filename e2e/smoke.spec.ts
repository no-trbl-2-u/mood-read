// The smoke walk: every route in the contract (plan/bearings.md) loads from the web build, renders its screen's
// title, and logs no console error, throws no page error, fails no request and reaches no origin but localhost.
import { readdirSync } from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { guard } from "./guard";

const DIST = path.resolve(process.env.E2E_DIST ?? "dist");

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

// An empty library (a fresh browser holds no books), and a book id this device does not have: a clear
// not-found state with a way back, not a crash.
const ROUTES = [
  { path: "/", title: "Your shelf", also: "Import a book" },
  { path: "/import", title: "Import", also: "Choose files" },
  { path: "/book/sample-1", title: "Book not found", also: "Back to your shelf" },
  { path: "/settings", title: "Settings", also: "Downloads on Wi-Fi only" },
  { path: "/downloads", title: "Downloads", also: "All caught up." },
  { path: "/privacy", title: "Privacy policy", also: "What the scoring proxy gets" },
  { path: "/licenses", title: "Open-source licenses", also: "Lucide icons" },
  { path: "/credits", title: "Credits", also: "No music yet" },
  { path: "/soundtrack", title: "Your soundtrack", also: "The music that has played for the chapters you reached, by book. Nothing plays from here." },
];

for (const route of ROUTES) {
  test(`${route.path} renders "${route.title}" with no error`, async ({ page }) => {
    const problems = await guard(page);
    await page.goto(route.path);
    await expect(page.getByText(route.title, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(route.also, { exact: true }).first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  });
}

// The web build serves the open-source notices as a plain file beside the app (06.1's rights check, 06.4).
test("/licenses.txt is served with the web build and carries the notices", async ({ request }) => {
  const res = await request.get("/licenses.txt");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/^text\/plain/);
  const body = await res.text();
  expect(body).toContain("Lucide");
  expect(body).toContain("Cole Bemis");
  expect(body).toContain("Horcrux");
  expect(body).toContain("SIL OPEN FONT LICENSE Version 1.1");
});

// A made-up path is a real 404, not the SPA shell at 200 (plan/CRITIQUE.md pass 13); a known pretty-URL
// route still rewrites to the app shell at 200, via public/_redirects.
test("an unmatched path gets a real 404, not the app shell", async ({ request }) => {
  const res = await request.get("/nonexistent-page-xyz123");
  expect(res.status()).toBe(404);
  const body = await res.text();
  expect(body).toContain("Page not found");
});

test("a known pretty-URL route still rewrites to the app shell", async ({ request }) => {
  const res = await request.get("/soundtrack");
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toContain("Mood Read");
});

// /browse itself (no trailing slash, the form sitemap.xml lists) needs its own exact rule: the splat rule
// `/browse/*` only covers `/browse/` and under it on the real platform, so bare `/browse` 404'd until this
// rule was added (plan/CRITIQUE.md pass 14).
test("/browse (no trailing slash) rewrites to the app shell, not a 404", async ({ request }) => {
  const res = await request.get("/browse");
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toContain("Mood Read");
});

// The seven single-segment static routes had only an exact-match rule, so their own trailing-slash
// variant fell through to the real 404 while /book/ and /browse/ (covered by a splat) still rewrote
// to the app shell (plan/CRITIQUE.md pass 51).
for (const route of ["/credits", "/downloads", "/import", "/licenses", "/privacy", "/settings", "/soundtrack"]) {
  test(`${route}/ (trailing slash) rewrites to the app shell, not a 404`, async ({ request }) => {
    const res = await request.get(`${route}/`);
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("Mood Read");
  });
}

// The web build ships a real robots.txt beside the app, so a crawler reads actual directives instead of the
// SPA shell every unmatched path otherwise falls back to (plan/CRITIQUE.md, the robots.txt/sitemap.xml finding).
test("/robots.txt is served with the web build and carries real directives", async ({ request }) => {
  const res = await request.get("/robots.txt");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/^text\/plain/);
  const body = await res.text();
  expect(body).toContain("User-agent: *");
  expect(body).toContain("Allow: /");
});

// The web build ships a real sitemap.xml beside the app (plan/CRITIQUE.md pass 9: the pass-3 fix added
// robots.txt but never actually added this file, so /sitemap.xml kept falling back to the SPA shell).
test("/sitemap.xml is served with the web build and lists the real routes", async ({ request }) => {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/^application\/xml/);
  const body = await res.text();
  expect(body).toContain("<urlset");
  expect(body).toContain("<loc>https://mood-read.pages.dev/</loc>");
  expect(body).toContain("<loc>https://mood-read.pages.dev/soundtrack</loc>");
});

// A baseline security header set ships on every route via public/_headers, Cloudflare Pages' own config file
// (plan/CRITIQUE.md, the missing-security-headers finding): no clickjacking frame, HSTS on, no unused browser
// feature granted.
test("every route carries the baseline security headers", async ({ request }) => {
  for (const path of ["/", "/soundtrack"]) {
    const res = await request.get(path);
    expect(res.headers()["x-frame-options"]).toBe("DENY");
    expect(res.headers()["content-security-policy"]).toBe("frame-ancestors 'none'");
    expect(res.headers()["strict-transport-security"]).toContain("max-age=");
    expect(res.headers()["permissions-policy"]).toContain("microphone=()");
  }
});

// Fingerprinted static assets carry a content hash in their filename, so they are immutable for their whole
// life (plan/CRITIQUE.md pass 56, the shared-no-cache finding): they should skip revalidation entirely,
// unlike the HTML shell, which has no hash and must always revalidate.
test("fingerprinted static assets are cached as immutable; the HTML shell is not", async ({ request }) => {
  const jsFile = walk(path.join(DIST, "_expo", "static", "js", "web")).find((f) => f.endsWith(".js"));
  const assetFile = walk(path.join(DIST, "assets")).find((f) => /\.(wav|ttf|png)$/.test(f));
  expect(jsFile).toBeTruthy();
  expect(assetFile).toBeTruthy();
  for (const file of [jsFile!, assetFile!]) {
    const url = "/" + path.relative(DIST, file).split(path.sep).join("/");
    const res = await request.get(url);
    expect(res.headers()["cache-control"]).toBe("public, max-age=31536000, immutable");
  }
  const home = await request.get("/");
  expect(home.headers()["cache-control"]).not.toContain("immutable");
});

// Every route's static shell carries a real summary, not just the bare app name (plan/CRITIQUE.md pass 1, the
// generic-title/no-description finding): a share link or a client that never runs JS still gets something to show.
test("every route's static head carries a title and a description", async ({ request }) => {
  for (const path of ["/", "/soundtrack"]) {
    const res = await request.get(path);
    const body = await res.text();
    expect(body).toContain("<title>Mood Read</title>");
    expect(body).toMatch(/<meta name="description" content="Score your story, out loud\. Mood Read plays/);
  }
});

// The privacy policy (A6) says what the scoring proxy receives, and the Import screen links to it (as Settings
// does, e2e/settings.spec.ts).
test("/privacy says what the proxy receives, and Import links to it", async ({ page }) => {
  const problems = await guard(page);
  await page.goto("/import");
  await page.getByTestId("privacy-link").click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByText(/receives that book's title, author and chapter titles, nothing more/)).toBeVisible();
  await expect(page.getByText(/LibriVox catalog number and Project Gutenberg ebook number/)).toBeVisible();
  await expect(page.getByText(/reads the book's own public-domain text from Project Gutenberg .* keeps no copy of it/)).toBeVisible();
  await expect(page.getByText("Mood Read keeps no listener data.", { exact: false })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(problems).toEqual([]);
});
