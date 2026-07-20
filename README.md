# Desk Pet of the Month

A configurable web app for featuring a monthly "Desk Pet," collecting votes for
next month's pet, and sharing informational PDFs (Referral Program, Exciting
Offers, and a hidden-by-default TBD page). Nearly everything visible in the
app can be edited directly in the UI while **Admin Mode** is active — no code
changes required.

Built with React, TypeScript, Vite, Tailwind CSS, React Router, and DOMPurify.

---

## Table of contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Local development](#local-development)
- [Build](#build)
- [Deployment](#deployment)
- [Using Admin Mode](#using-admin-mode)
- [Data persistence](#data-persistence)
- [Production security recommendations](#production-security-recommendations)
- [Recommended backend & file storage integration](#recommended-backend--file-storage-integration)
- [Architecture](#architecture)
- [Architectural decisions & assumptions](#architectural-decisions--assumptions)

---

## Prerequisites

- Node.js 18.18 or later (Node 20 LTS recommended)
- npm 9+ (ships with Node)

## Installation

```bash
npm install
```

## Local development

```bash
npm run dev
```

Vite will print a local URL (typically `http://localhost:5173`). The app
seeds itself with demo content the first time it loads in a browser — no
extra setup is needed to see a working demo immediately.

Other useful scripts:

```bash
npm run lint      # oxlint static analysis
npm run build     # type-check + production build
npm run preview   # serve the production build locally
```

## Build

```bash
npm run build
```

This runs `tsc -b` (type checking) followed by `vite build`, producing static
assets in `dist/`.

## Deployment

The build output in `dist/` is a static site and can be hosted on any static
host or CDN (Netlify, Vercel, Cloudflare Pages, GitHub Pages, S3 + CloudFront,
etc.):

1. Run `npm run build`.
2. Deploy the contents of `dist/` to your static host.
3. Configure the host to serve `index.html` for unknown paths (SPA fallback),
   since routing is handled client-side by React Router.

### Deploying to GitHub Pages specifically

GitHub Pages serves this site from `https://<username>.github.io/<repo-name>/`
— a subpath, not the domain root — and has no server-side rewrite rules. Two
things in this repo are already configured to handle that:

- **`vite.config.ts`** sets `base: '/desk-pets/'` so built asset URLs
  include that subpath. **Update this to match your actual repo name**
  (case-sensitive) before building, or assets will 404. If you deploy
  somewhere that serves from the root instead (Vercel, Netlify, a custom
  domain), change it back to `base: '/'`.
- **`src/App.tsx`** uses `HashRouter` instead of `BrowserRouter`. GitHub
  Pages can't rewrite arbitrary paths back to `index.html`, so
  `BrowserRouter` 404s the moment someone opens a link to `/vote` directly
  or refreshes the page on a non-home route. `HashRouter` keeps all routing
  after a `#` (e.g. `.../#/vote`), which the browser never sends to the
  server, so it always resolves to `index.html` and works reliably on
  GitHub Pages with zero extra configuration. If you deploy to a host that
  supports SPA rewrites (Vercel, Netlify, Cloudflare Pages), you can switch
  back to `BrowserRouter` for cleaner URLs.

To publish:

```bash
npm run build
```

Then either push the contents of `dist/` to a `gh-pages` branch (e.g. via
the `gh-pages` npm package or a GitHub Actions workflow), or point your
Pages source at `dist/` directly if your workflow builds it in CI.

> This prototype stores all data in the visitor's browser (see
> [Data persistence](#data-persistence)). Before deploying somewhere real
> people will use it, follow the [production security](#production-security-recommendations)
> and [backend](#recommended-backend--file-storage-integration) guidance below
> — otherwise every visitor will have their own private, unsynchronized copy

> of the content and votes.

---

## Using Admin Mode

- Toggle Admin Mode with **Ctrl + Shift + Right-click** anywhere on the page.
  A banner appears at the top of the page confirming Admin Mode is active,
  and an "Exit Admin Mode" button is available in that banner.
- While active, editable sections show a dashed outline with **Edit** and
  **Hide/Show** controls. Hidden sections/pages are shown dimmed to admins
  (with a "Hidden" badge) but are completely absent for regular visitors —
  no blank gaps are left behind.
- **Settings** only appears in the navigation, and is only reachable by URL,
  while Admin Mode is active. Non-admin visitors who load `/settings`
  directly are redirected to Home.
- The **TBD** page is hidden by default. An administrator can visit it
  directly while in Admin Mode to upload its PDF and configure it, then
  enable it for everyone from **Settings → Page management** (or directly on
  the page itself).

⚠️ **This shortcut is not authentication.** It's a convenience for this
prototype only — see [Production security recommendations](#production-security-recommendations).

---

## Data persistence

**What's currently stored locally (in this prototype):**

| Data | Where | Notes |
|---|---|---|
| Page configuration (menu labels, visibility, sort order) | `localStorage` | Single JSON document, key `desk-pet:app-data:v1` |
| Home page content (heading, rich text, image, CTA) | `localStorage` | Same document |
| Vote page content & candidates | `localStorage` | Same document |
| Uploaded images | `localStorage` | Stored inline as base64 data URLs |
| Uploaded PDFs (Referral, Offers, TBD) | `localStorage` | Stored inline as base64 data URLs |
| Vote records | `localStorage` | Same document; see `Vote Record` model |
| Browser vote identifier (duplicate-vote prevention) | `localStorage` | A random ID persisted per-browser, key `desk-pet:browser-id` |
| Admin Mode session state | `sessionStorage` | Clears when the tab closes; key `desk-pet:admin-mode` |

Because this all lives in `localStorage`/`sessionStorage`, **refreshing the
page does not lose data** — but data is private to one browser on one
device, isn't synced between visitors or admins, and can be cleared by the
visitor at any time. This is appropriate for a demo/prototype, not for
production use with real users.

**What would require real backend storage in production:**

- Page configuration, content sections, candidates, and vote records should
  move to a real database (e.g. PostgreSQL/MySQL, or a managed document
  store) behind an authenticated API, so all visitors and admins see the
  same, durable, shared data.
- Vote submissions should be validated and rate-limited server-side, and
  duplicate-vote prevention should be enforced with a server-side signal
  (see below), not just a client-side browser ID.
- Uploaded images and PDFs should not be stored inline as base64 in a
  database or client storage — see the next section.

**How uploaded images and PDFs would be stored in production:**

Right now, `ImageUploader` and `PdfUploader` read the selected file into a
base64 data URL (`utils/ids.ts#fileToDataUrl`) and store it directly inside
the JSON document in `localStorage`. This keeps the prototype dependency-free
and instantly demoable, but doesn't scale (localStorage is typically capped
around 5–10MB per origin) and isn't how production apps should handle binary
files.

In production:

1. Uploads should go to object storage — e.g. **Amazon S3**, **Google Cloud
   Storage**, or **Cloudflare R2** — typically via a short-lived signed
   upload URL issued by your backend, so the browser uploads directly to
   storage without the file passing through your app server.
2. The database record would store only a **reference** (object key / URL),
   not the file bytes.
3. Serve images/PDFs through a CDN in front of the object storage bucket for
   caching and performance.
4. Validate file type and size **server-side** as well as client-side (the
   client-side checks in `utils/validation.ts` are a UX convenience, not a
   security boundary).

## Production security recommendations

The Ctrl+Shift+Right-click gesture that toggles Admin Mode in this prototype
is **only a UI convenience** — it is not authentication, and anyone with the
page open can trigger it. Before shipping this to real users:

1. Replace the gesture with a real authenticated admin login (e.g. email +
   password with a reputable auth provider, SSO/OIDC through your
   organization's identity provider, or a magic-link flow).
2. Gate all admin **mutations** (not just admin **UI visibility**) behind
   server-side authorization checks. In this prototype, anyone who can
   toggle Admin Mode client-side can call any repository method — a real
   backend must independently verify the requester is an authenticated
   admin on every write endpoint, since client-side checks can always be
   bypassed.
3. Serve the app over HTTPS, set secure/HTTP-only session cookies (or use
   short-lived signed tokens) rather than relying on `sessionStorage` for
   anything sensitive.
4. Sanitize rich text **again on the server** in addition to the client-side
   DOMPurify pass in `utils/sanitize.ts` — never trust client-side
   sanitization alone for content that will be rendered to other users.
5. Add CSRF protection and standard security headers (CSP, X-Frame-Options,
   etc.) once there's a real backend to configure.

## Recommended backend & file storage integration

A natural next step for this codebase:

- **API**: A REST or GraphQL API (Node/Express, Fastify, or a serverless
  framework) implementing the same operations as `DeskPetRepository`
  (`src/data/repository.ts`). Swap `LocalStorageRepository` for an
  `HttpRepository` that calls this API — no UI code needs to change, since
  all components consume data through `DataContext`/`useData()`, never
  `localStorage` directly.
- **Database**: PostgreSQL (or similar) with tables mirroring the data
  models in `src/types/index.ts` (`PageConfig`, `ContentSection`,
  `Candidate`, `VoteRecord`).
- **File storage**: S3-compatible object storage (S3, R2, GCS) with signed
  upload URLs, as described above.
- **Auth**: An auth provider (Auth0, Clerk, Cognito, or your organization's
  SSO) issuing sessions/tokens that the API verifies on every admin request.

---

## Architecture

```
desk-pets/
├── src/
│   ├── components/
│   │   ├── common/       # Reusable UI: Modal, RichTextEditor, PdfViewer,
│   │   │                 # ImageUploader, ProgressBar, AdminEditableSection…
│   │   ├── layout/        # Navbar, AdminBanner, Layout, route guards
│   │   ├── pdf/            # Shared shell for the 3 PDF-backed pages
│   │   └── vote/           # CandidateCard, VoteModal, CandidateEditorModal
│   ├── context/            # React Context providers (Data, Admin, Toast)
│   ├── data/                # Data-access layer (see below) + seed data
│   ├── pages/                # One component per route, incl. pages/settings/
│   ├── types/                # Shared TypeScript data models
│   └── utils/                 # Sanitization, validation, date/time, CSV, ids
├── index.html
└── README.md (this file)
```

**Data flow / separation of concerns:**

- **UI components** never touch `localStorage` directly. They call
  `useData()` to read the current `AppData` snapshot and to get a reference
  to the `repository`.
- **`DeskPetRepository`** (`src/data/repository.ts`) is an interface
  describing every read/write operation the UI needs. It's the single seam
  where "local prototype persistence" meets "future real backend."
- **`LocalStorageRepository`** (`src/data/localStorageRepository.ts`) is the
  only implementation today. It reads/writes one JSON document in
  `localStorage`. Every method is `async` and returns a `Promise`, on
  purpose, so swapping in a real `fetch`-based implementation later doesn't
  require changing any call site.
- **`DataContext`** loads the repository's data into React state once and
  exposes a `refresh()` function; components call a repository method, then
  `refresh()`, then show a confirmation toast — a consistent pattern used
  everywhere content is edited.

See `src/types/index.ts` for the full TypeScript definitions of `PageConfig`,
`ContentSection`, `Candidate`, `VoteRecord`, and the aggregate `AppData`
document, matching the "Suggested Data Models" in the project brief.

---

## Architectural decisions & assumptions

- **Single JSON document vs. multiple keys**: all app data lives under one
  `localStorage` key rather than many small keys. This keeps reads/writes
  atomic for this prototype and mirrors how a single "app config" document
  might look in a document database; a real relational backend would instead
  split this into normalized tables per the data models above.
- **Admin Mode session persistence**: Admin Mode state is kept in
  `sessionStorage` (not `localStorage`) so it doesn't silently persist
  across browser sessions/devices, while still surviving an accidental page
  refresh during an editing session.
- **Admins can preview hidden pages directly by URL; regular visitors
  cannot.** The brief requires the TBD page to stay hidden until an admin
  enables it, but also requires admins to be able to upload/configure its
  PDF using the same on-page controls as the other PDF pages. The only way
  to satisfy both is to let an authenticated admin session bypass the
  "hidden → redirect" rule that applies to everyone else.
- **One vote per browser per month**, enforced via a random ID persisted in
  `localStorage` (`getBrowserVoteId`). This is explicitly a stand-in for
  real duplicate-vote prevention (e.g. authenticated accounts, or a
  server-side IP/session/device check) — see `VoteRecord.browserVoteId` and
  the Production security section.
- **Candidates are scoped to a `votingPeriod` ("YYYY-MM")** rather than
  being a single always-current list. This matches "Voting data must be
  associated with the month" and means that when a new month begins, an
  admin adds that month's candidates fresh (the Vote page shows a clear
  empty state prompting this) rather than the app silently reusing last
  month's roster.
- **Rich text editing** uses a `contentEditable` surface with
  `document.execCommand` for Bold/Italic/Underline/Lists/Links, sanitized
  through DOMPurify before every render and before every save. This avoids
  pulling in a heavier WYSIWYG dependency for the small set of formatting
  options the brief requires (bold, italics, underline, lists, links,
  paragraphs/line breaks, special characters).
- **PDF viewing** uses a native `<object type="application/pdf">` embed with
  a download/open fallback link, rather than a JS PDF-rendering library —
  this keeps the bundle small and works well across modern desktop and
  mobile browsers, with a clear fallback for browsers that can't render PDFs
  inline.
- **Seed images** are inline SVG data URIs generated in code
  (`src/data/placeholderArt.ts`), so the demo works with zero network
  dependency and no placeholder-image service to keep alive.
- **A "Reset demo data" utility** is included in Settings as a bonus for
  demoing/QA — it's fully functional (not a placeholder) and lets anyone
  restore the original seed data without clearing browser storage manually.
