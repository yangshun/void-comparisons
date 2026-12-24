# Void vs. the major metaframeworks: feature gap analysis

*Covers framework features only: routing, rendering, data, mutations, caching, server, errors, types, head/SEO, assets, build/deploy and dev tooling. Out of scope: auth, databases, KV/storage, queues, cron, email, realtime, i18n, AI, testing, and Void's mode as a deploy layer under other frameworks.*

This page compares **Void** (native "Void app" mode) with seven metaframeworks, area by area. The comparisons go down to individual props and options, and they compare behavior rather than API names. The goal is to find Void's feature gaps and inform its roadmap. Nothing here is scored or graded.

<!--AREA-GRID-->

## Versions compared

Each framework's docs were cloned from its GitHub repo between 2026-11-22 and 2026-12-24. Void was read from both its docs and its source. The commit column records exactly what was read.

| Framework | Version documented | Notes |
|---|---|---|
| Void | 1.20.0 | Docs plus `packages/` source, read at the 1.20.0 release. Since 1.18.1 Void adds `useConfirmLeave()`, `HTTPException` messages on `_error` in the browser, smaller first loads for pages that leave the root layout out, and middleware for static files served at another path. 1.19 also ships the query updaters, CSS order on client navigation, global middleware `paths` and Hono 5 that the last update read on `main` |
| Next.js | 16.5 (16.5.3) | App Router only. The commit below is a 16.6 canary, but the pages describe stable 16.5. Since 16.4: `use cache` entries in a durable handler survive a deploy while the code is unchanged, `prefetch="navigation"`, and `next dev` syncs `AGENTS.md` on every start |
| React Router | 8.5 (8.5.5) | Framework mode only. Since the last update: `unstable_useRoute()`, and response status and header helpers for RSC mode, all experimental |
| TanStack Start | 1.170 (1.170.3) | React flavor; gaps in the Solid flavor are noted. Detected bots now get the complete render by default |
| Nuxt | 5.0.0-alpha.1 **pre-release** (release est. Q4 2026) | Most APIs already shipped in 4.x (4.7.1 is the latest stable); anything new in 5 is flagged. Since the last update: a built-in CSP option, a documented cache layer, static routes with early 404s on by default, and a base path fixed at build |
| SvelteKit | 3.7 (3.7.0) | Generated API types were checked as well as the docs. `enhance` is now also an attachment, and the Cloudflare adapter (10) reads `cloudflare.config.ts` instead of a Wrangler file |
| SolidStart | 2.2 (2.2.5) | The docs still describe 2.0, so 2.1 and 2.2 were read from the package's changelog and source: a cross-site check on server functions, opt-in skew protection, CDN asset URLs and `ssr: "data-only"`. Its Nitro v3 deploy layer is still beta |
| Astro | 7.5 (7.5.3) | The Cloudflare adapter (15) replaces Wrangler with the `cf` CLI. New experiments: collection storage drivers, collection metadata, and `.astro` rendering in any Vite project |

| Framework | Repo and paths read | Commit (date) |
|---|---|---|
| Void | [voidzero-dev/void](https://github.com/voidzero-dev/void): `docs/`, `packages/` | [`88e282f3d9866927af6e21c485bc31e7b3ce8ca3`](https://github.com/voidzero-dev/void/commit/88e282f3d9866927af6e21c485bc31e7b3ce8ca3) (2026-12-24) |
| Next.js | [vercel/next.js](https://github.com/vercel/next.js): `docs/01-app/` | [`f4e2a0146342763467ae273d4413cf6896e30f71`](https://github.com/vercel/next.js/commit/f4e2a0146342763467ae273d4413cf6896e30f71) (2026-12-23) |
| React Router | [remix-run/react-router](https://github.com/remix-run/react-router): `docs/` | [`be57755bccfb62233f3dbf456317a30ceadbe2b0`](https://github.com/remix-run/react-router/commit/be57755bccfb62233f3dbf456317a30ceadbe2b0) (2026-12-22) |
| TanStack Start | [TanStack/router](https://github.com/TanStack/router): `docs/start/`, `docs/router/` | [`e3bf9585c83e5367ec7b1ea69315b7539d3e7307`](https://github.com/TanStack/router/commit/e3bf9585c83e5367ec7b1ea69315b7539d3e7307) (2026-12-23) |
| Nuxt | [nuxt/nuxt](https://github.com/nuxt/nuxt): `docs/` | [`013ad372c99b2619de7f0d43ad15584d1e131e80`](https://github.com/nuxt/nuxt/commit/013ad372c99b2619de7f0d43ad15584d1e131e80) (2026-12-23) |
| SvelteKit | [sveltejs/kit](https://github.com/sveltejs/kit): `documentation/docs/`, `packages/kit/types/` | [`de9b4a19ba3dc29880ddd432fb5c1eff24709c79`](https://github.com/sveltejs/kit/commit/de9b4a19ba3dc29880ddd432fb5c1eff24709c79) (2026-12-24) |
| SolidStart | [solidjs/solid-docs](https://github.com/solidjs/solid-docs): `src/routes/solid-start/`, `src/routes/solid-router/` | [`6c3aad68785afde886478ad9a33a8e9fac1712ca`](https://github.com/solidjs/solid-docs/commit/6c3aad68785afde886478ad9a33a8e9fac1712ca) (2026-11-22) |
| SolidStart (source) | [solidjs/solid-start](https://github.com/solidjs/solid-start): `packages/start/` | [`bd18300ce2bc69aeab427378798443ed3125f94a`](https://github.com/solidjs/solid-start/commit/bd18300ce2bc69aeab427378798443ed3125f94a) (2026-12-08) |
| Astro | [withastro/docs](https://github.com/withastro/docs): `src/content/docs/en/` | [`ebc639ee5894122ce5c7e9ea96daed64a48e5f29`](https://github.com/withastro/docs/commit/ebc639ee5894122ce5c7e9ea96daed64a48e5f29) (2026-12-23) |

**To update this analysis later**, diff each repo from its recorded commit, limited to the paths above, and re-check only the areas those changes touch. For Void:

```bash
git -C void log --oneline 88e282f3d9866927af6e21c485bc31e7b3ce8ca3..HEAD -- docs packages
```

Then update the affected area pages, `inventories/void.md` (its version, commit, and every claim the diff changes), the Void facts card and sidebar label, and this table. The same command works for each framework repo with its own commit and paths. Leave the other seven inventories as the snapshots that were read.

## How to read the gap lists

- **Prevalence** counts how many of the 7 others have the capability:
  - **Table stakes**: 6–7 of the 7 others have it.
  - **Common**: 3–5 have it.
  - **Differentiator**: 1–2 have it.

  This is a count, not a priority. Stable and opt-in support counts. Experimental support, marked **[exp]**, counts too, but the stable number is shown next to it: “5; 3 stable” means that two of the five are experimental. Support marked **[partial]** is listed but not counted.
- **Most important gaps.** Each area page names up to four gaps above its full list. That order is a judgment: how much the gap affects someone using Void first, then how many others have the capability.
- **Checking.** Every claim that Void lacks something was checked against Void's source (`packages/`), not just its docs. The comparison step corrected the inventories where needed; each area file notes what changed.
- **Unverified items.** A few third-party details could not be checked against docs and are marked as unverified in the area files. Most are options of Nuxt's official modules (`@nuxt/image`, `@nuxt/scripts`, sitemap and og-image).

---

## Void's design shapes both its gaps and its strengths

Three design decisions explain most of what follows:

1. **An Inertia-style page protocol.** Each page has *one* server-only `loader` in a `.server.ts` companion file. Every client navigation is one server request that returns a JSON page object, unless `clientProps` or a shallow query/hash visit answers instead. A default action re-runs that loader in the same response.
   - **Benefits:** no loader waterfalls, predictable cost per navigation, and server middleware sees every navigation.
   - **Costs:** layouts can't load data, there are no isomorphic loaders, a regular query-string change still refetches, and only the prefetch cache exists on the client.
2. **One API across four UI libraries** (React, Vue, Svelte, Solid). No other framework does this. It also means each new feature lands four times. Component streaming is still React-only. `preserveState` now works in all four adapters.
3. **Cloudflare first, with Hono as the server layer.** The benefits are workerd in dev, deploy-time prerendering into an edge page cache (ISR), and the whole Hono middleware ecosystem. The cost is portability: the page cache and the typed env schema are Cloudflare-only, and there are no Vercel or Netlify targets and no adapter API. Portable `waitUntil()` from `void` now works on Node, Bun and Deno.

---

## What to work on first

The gaps cluster around a handful of foundations. Since 1.6.2, Void has shipped in-layout `_error` and `_not-found` components, `c.status()` on rendered pages, devalue page data (`Date`, `Map`, `Set`, `bigint`, and cyclic references survive the wire), and deploy recovery: a tab whose build is gone reloads on its next navigation. 1.13 adds typed page queries (`export const query` and `usePageQuery()`), `useLinkStatus()` in all four adapters, Open Graph images (`void/image`), titles on `_error` and `_not-found`, and `scrollRestoration: false`. 1.18 adds `useRouter().page`, `clientProps`, `requestLocal()`, portable `waitUntil()`, opt-in `reload: false` action results, `useHead()` after hydration, and chunk-load reload. 1.19 adds `useConfirmLeave()`, which asks before unsaved changes are lost, and keeps `HTTPException` messages when a page fails in the browser. What still changes the **page-object protocol** is layout data, and a default action still ignores its return value. **Recommendation: design those together as one protocol revision ("page protocol v2")** rather than migrating the client engine, the prefetch cache, the static `/_void/pages/*.json` files and all four adapters several times over.

The clusters below are in suggested order. The reasoning is in the last column of each.

### A. Correctness and safety (no dependencies; do first)

| Gap | Prevalence | Why it matters now | Area |
|---|---|---|---|
| **Build-time enforcement of server-only code.** A value import from a `.server.ts` companion into a component ships to the client. There is no `server-only` marker, and the client stubs for `void/db`, `kv`, `ai`, `queues`, `storage` and `isr` are silent no-ops. `void/flags` now fails the client build. | Table stakes (6)<!-- gap 06: Build-time enforcement of server-only modules (`.server.*` files, `server-only` marker) --> | `.server.ts` holds loaders and DB access *and* exports the `Props` type, so a mistaken value import leaks server code. The fix: a client-environment resolve check with an import trace; allow `import type`; turn the silent stubs into errors. | [6](areas/06-server-api.md) |

### B. Page protocol v2 (the foundation for most user-facing gaps)

| Gap | Prevalence | Notes | Area |
|---|---|---|---|
| **Layout server companions:** loaders, `head`, mode flags. | Table stakes (7)<!-- gap 03: Layout / nested-segment loaders --><!-- gap 09: Layouts cannot contribute server head --> for loaders and for head | The biggest single unlock. Also gives subtree `ssr`/`prerender` inheritance, parent-data access and nested middleware. Needs parallel execution coalesced into one response, per-layout revalidation (so every navigation doesn't re-run every layout), a page object keyed by layout, and in-place prop updates (layouts persist across navigations in all 4 adapters). Error boundaries no longer depend on this: `_error` and `_not-found` already render inside the surrounding layouts. | [1](areas/01-routing.md), [2](areas/02-rendering.md), [3](areas/03-data-loading.md), [9](areas/09-metadata-seo.md) |
| **Promises anywhere in loader data**, started as soon as they're created | Common (5)<!-- gap 03: Promises anywhere in loader data, started at creation --> | devalue is the wire, but only top-level `defer()` keys stream, and their resolvers start after the loader returns and the first chunk is built. | [3](areas/03-data-loading.md) |
| **Custom serialization hooks** | Common (3)<!-- gap 03: Custom-type serialization hook --> | devalue already keeps `Date`, `Map`, `Set`, `bigint`, `RegExp`, `URL`, `undefined` and cyclic references, and `InferProps` matches that. There is no reducer/reviver API for app types. | [3](areas/03-data-loading.md) |
| **Actions return data to the caller** | Table stakes (7)<!-- gap 04: Returning arbitrary data from a default action to its caller --> | Partial: `definePageAction(..., { reload: false })` puts the return value on `form.result` and `action()` `reply.result`, and skips the loader. A default action still ignores a plain return value, and a non-page 2xx `Response` still forces a full page load. | [4](areas/04-mutations.md) |

### C. Forms and mutations (depends on B)

| Gap | Prevalence | Notes | Area |
|---|---|---|---|
| **Forms that work without JavaScript** | Common (5)<!-- gap 04: Progressive enhancement for `Form` --> | React's `Form` renders a client function as its action. Vue, Svelte and Solid render a `<form>` with no `action`/`method` and call `preventDefault()`. The server already re-renders HTML for non-JS POSTs, `withValidator` accepts urlencoded and multipart bodies, and `form.errors` now includes those validation errors once the page loads. What's missing: `method`/`action` attributes (with `?name`), a method override for PUT/PATCH/DELETE, and seeding `useForm` data from the server page object. | [4](areas/04-mutations.md) |
| **Concurrent submissions that don't navigate** | Common (3; 2 stable)<!-- gap 04: Concurrent non-navigating submissions with tracked state --> | Every submission is a router visit, and a new visit aborts the previous one on the client while the server keeps running. Needs fetcher-style keyed submissions with tracked state. | [4](areas/04-mutations.md) |
| **Targeted or opt-out revalidation** | Common (5)<!-- gap 03: Targeted invalidation by key, tag or URL --> by key, tag or URL; Common (4)<!-- gap 03: Per-route revalidation control --><!-- gap 04: Targeted or partial revalidation after a mutation --> per route or after a mutation | A default action still re-runs the loader, even after a `ValidationError`. `reload: false` is the opt-out. There is still no "only these props", no invalidation by key, tag or URL, and deferred props stay stale after a mutation. | [3](areas/03-data-loading.md), [4](areas/04-mutations.md) |

### D. Streaming

| Gap | Prevalence | Notes | Area |
|---|---|---|---|
| **Deferred content as streamed HTML** (SEO, no-JS) | Table stakes (6; 5 stable)<!-- gap 02: Deferred/Suspense content rendered as **HTML** in the stream (SEO, no-JS) --> | When a page has deferred props, pending keys become never-settling promises and React is aborted after the shell (`DEFERRED_SHELL_CANCEL_REASON`). Resolved content is then rendered on the client in all 4 adapters, so crawlers see only fallbacks. React fix: let React stream the resolved boundaries and keep the data scripts. Keep the property that status and head are settled before the first byte. | [2](areas/02-rendering.md) |
| **Component streaming in the Vue and Solid adapters** | Differentiator (2; 1 stable)<!-- gap 02: Component streaming in Vue/Solid adapters --> | SolidStart streams by default; Nuxt's streaming is experimental. Svelte matches SvelteKit already. | [2](areas/02-rendering.md) |

### E. Server pipeline and request APIs

| Gap | Prevalence | Notes | Area |
|---|---|---|---|
| **A server entry the app owns**, with control over pipeline stages | Table stakes (6)<!-- gap 06: User-owned server entry / control over pipeline stages --> | User middleware always runs after Void's redirect, rewrite, header and auth stages. Expose those stages as composable Hono middleware. | [6](areas/06-server-api.md) |
| **Documented cookie API** with secure defaults | Table stakes (7)<!-- gap 06: Documented cookie helpers with secure defaults (and optionally isomorphic/signed/sealed) --> | `hono/cookie` already works; mostly a docs job, or a thin wrapper. | [6](areas/06-server-api.md) |
| **Request getter usable from deep code** | Common (5)<!-- gap 06: Public request-scoped getter for deep code (request, cookies, response headers) --> | The internal AsyncLocalStorage `requestContext` already exists on every target. `requestLocal()` keeps a value for one request; it is not a request or cookie getter. | [6](areas/06-server-api.md) |

### F. Router and URL model

| Gap | Prevalence | Notes | Area |
|---|---|---|---|
| **Base path** | Table stakes (7)<!-- gap 01: Base path --> | Also a prerequisite for multi-zones and for an asset prefix/CDN, which is Table stakes (6; 5 stable)<!-- gap 13: Asset prefix / CDN --> too. Touches `Link`, `routeUrl` types, static JSON URLs, edge rules and ISR keys. | [1](areas/01-routing.md), [13](areas/13-build-deploy.md) |
| **Matched layout chain** and static route metadata | Common (4)<!-- gap 01: Matched layout chain --><!-- gap 01: Static route metadata (handle/staticData/meta) --> | `useRouter().page` now exposes `id`, `pattern` and `params`. The matched layout chain is still not returned. | [1](areas/01-routing.md) |
| **Navigation lifecycle hooks**, and a leave check that sees the destination | Table stakes (6)<!-- gap 01: Navigation lifecycle hooks (before/after navigate, router events) --> / Common (5)<!-- gap 01: Leave check that sees the destination --> | `useConfirmLeave()` now covers links, `router.visit()`, Back, Forward and tab close. It doesn't tell the app where the visit goes, and there are still no before/after-navigate hooks or router events. | [1](areas/01-routing.md) |
| **Segment features:** optional segments, zero-length catch-all, param matchers that affect matching | Common (5)<!-- gap 01: Optional segments --> / Common (4)<!-- gap 01: Zero-length / optional catch-all --> / Common (4)<!-- gap 01: Param matchers affecting matching --> | Partial-segment params such as `~[username]` now exist. Remaining: one parser plus the client matcher for optional segments, empty catch-alls and matchers. | [1](areas/01-routing.md) |
| **URL/search changes without a loader re-run**, plus history `state` and modal routes | Common (4)<!-- gap 01: URL/search changes without a full loader re-run --><!-- gap 01: Modal routes: intercept / mask -->; Common (5)<!-- gap 01: History `state` per entry --> for history `state` | A regular query change still refetches. `shallow: true` skips the loader for a query or hash change on the current page, and `clientProps` can skip the loader on a client navigation. History `state` and intercepting routes are still missing. | [1](areas/01-routing.md) |
| **Skew recovery beyond navigations:** coverage for static output, and an update signal | Differentiator (2)<!-- gap 13: Skew recovery beyond navigations: an update signal, and coverage for static output --> | Navigations already recover, and a failed page or layout import reloads the document once. Prerendered pages of an `output: "static"` app carry no id, and nothing tells an idle tab that a new build is live. | [13](areas/13-build-deploy.md) |

### G. Caching

| Gap | Prevalence | Notes | Area |
|---|---|---|---|
| **Visited-page client cache** with back/forward reuse | Common (4)<!-- gap 05: Visited-page cache with back/forward reuse --> | **Already implemented** as `cacheVisitedPageData` in the navigation engine but not exposed by any adapter plugin. | [5](areas/05-caching.md) |
| **Automatic request memoization** | Common (4; 3 stable)<!-- gap 03: Automatic request memoization --> | `requestLocal()` is the public per-request store, but the app has to use it by hand. Nothing reuses repeated reads on its own. | [3](areas/03-data-loading.md), [5](areas/05-caching.md) |
| **Cross-request data/function cache** | Common (4; 2 stable)<!-- gap 05: Cross-request data/function cache --> | The two experimental ones run only at build time. This is what makes logged-in traffic cheap, because any request with a cookie bypasses Void's page cache. | [5](areas/05-caching.md) |
| **Pluggable cache provider**, which also brings the page cache to Node/Bun/Deno | Common (3)<!-- gap 05: Pluggable cache provider / handler --><!-- gap 05: Server HTML cache on non-Cloudflare runtimes --> | Keep Void's safety rules in the core rather than in the provider. | [5](areas/05-caching.md), [13](areas/13-build-deploy.md) |
| **A limit on how long stale pages are served** | Common (4)<!-- gap 05: Bounded staleness (`expire` / swr window) --> | Stale entries currently never expire. | [5](areas/05-caching.md) |
| **Draft/preview mode** | Common (4)<!-- gap 05: Draft / preview mode --> | Built into Next.js and Nuxt. SvelteKit and Astro get it through the Vercel adapter. | [5](areas/05-caching.md) |
| **Tag-based invalidation** | Differentiator (2)<!-- gap 05: Tag-based invalidation --> | Central for content sites. Needs a tag index, and per-colo copies in the Cloudflare edge cache can't be purged by tag. | [5](areas/05-caching.md) |

### H. Head, SEO and assets

| Gap | Prevalence | Notes | Area |
|---|---|---|---|
| Head tag coverage: `meta` limited to name/property/content/charset; no `http-equiv`, `media` or `itemprop`; no `style`, `noscript` or `base`; no body-position scripts. Scripts and html/body attributes are not updated on client navigation. | Table stakes (6)<!-- gap 09: Missing tags/attributes: `meta` `http-equiv`/`media`/`itemprop`/arbitrary attrs; `style`, `noscript`, `base`; body-position scripts --> | | [9](areas/09-metadata-seo.md) |
| Crawler-visible head from components | Common (5)<!-- gap 09: Crawler-visible component-level head --> | `useHead()` exists in all four adapters and applies after hydration. Crawlers still need `head()`. Svelte `<svelte:head>` already works on SSR. React renders inside `#app`, so React 19's metadata hoisting can't reach `<head>` during SSR. | [9](areas/09-metadata-seo.md) |
| Async `head()` | Common (3)<!-- gap 09: Async `head()` --> | Await `headFn` in `protocol.ts`. | [9](areas/09-metadata-seo.md) |
| Sitemap generation | Common (3)<!-- gap 09: Sitemap generation --> | | [9](areas/09-metadata-seo.md) |
| Image optimization: a component plus a build-time pipeline and a pluggable runtime service (no sharp on Workers) | Common (4)<!-- gap 10: Image optimization (component + pipeline) --> | | [10](areas/10-assets.md) |
| Font optimization; production critical-CSS inlining | Common (3)<!-- gap 10: Font optimization (self-host, subset, fallback metrics, preload) --> / Common (5; 3 stable)<!-- gap 11: Production critical/inlined CSS --> | | [10](areas/10-assets.md), [11](areas/11-styling.md) |
| Server-rendered components in Markdown (MDX-style) | Table stakes (6; 5 stable)<!-- gap 12: Server-rendered components in Markdown (MDX/MDC-style) --> | The islands pipeline already statically renders unmarked components on island pages. | [12](areas/12-markdown.md) |
| Tailwind and preprocessor docs and scaffolding | Table stakes (7)<!-- gap 11: Tailwind / preprocessor docs and scaffolding --> | Probably works through Vite already; mostly docs plus a `void init` option. | [11](areas/11-styling.md) |

### I. Rendering controls

| Gap | Prevalence | Area |
|---|---|---|
| App-wide SPA mode for Pages apps | Common (5)<!-- gap 02: Global SPA switch for Pages mode (shell + loading template) --> | [2](areas/02-rendering.md), [13](areas/13-build-deploy.md) |
| Client-only components (`<ClientOnly>`/`useHydrated`) in all adapters | Common (5)<!-- gap 02: Component-level client-only rendering --> | [2](areas/02-rendering.md) |
| Prerender controls: crawling, failing the build on errors, configurable concurrency | Common (4)<!-- gap 02: Prerender crawling --> / Common (5)<!-- gap 02: Fail the build on prerender errors --> / Table stakes (6)<!-- gap 02: Configurable prerender concurrency / retries / filter --> | [2](areas/02-rendering.md) |
| More island hydration strategies: interaction, never, delay, options on idle/visible | Differentiator (2; 1 stable)<!-- gap 02: `interaction` hydration (with event replay) --><!-- gap 02: `never` / `condition` / `delay` strategies -->; Common (3; 2 stable)<!-- gap 02: Lazy-hydration options: idle `timeout`, visible `rootMargin`/`threshold` --> for the options | [2](areas/02-rendering.md) |
| Static shell with dynamic holes (PPR / server islands) | Differentiator (2)<!-- gap 02: Static shell with dynamic holes (PPR / server islands) --> | [2](areas/02-rendering.md) |
| Server components (stable only in Next.js) | Common (4; 1 stable)<!-- gap 02: Server components --> | [2](areas/02-rendering.md) |

### J. Deployment portability and observability

| Gap | Prevalence | Area |
|---|---|---|
| Vercel/Netlify/serverless targets | Table stakes (7)<!-- gap 13: Vercel / Netlify / serverless targets --> | [13](areas/13-build-deploy.md) |
| Public adapter/preset API (with post-build hook and per-target feature declarations) | Common (5)<!-- gap 13: Public adapter / preset API --> | [13](areas/13-build-deploy.md) |
| Self-contained Node output; production server settings (host, proxy headers, body limit, graceful shutdown) | Common (3)<!-- gap 13: Self-contained Node output (dependency bundling or tracing) --> / Common (4)<!-- gap 13: Production server settings (host, proxy headers, body limit, graceful shutdown) --> | [13](areas/13-build-deploy.md) |
| Typed env schema on Node/Bun/Deno (`void/env` is Cloudflare-only) | Common (3)<!-- gap 13: Typed env schema on Node/Bun/Deno --> | [8](areas/08-type-safety.md), [13](areas/13-build-deploy.md) |
| Server and client error-reporting hooks | Common (4)<!-- gap 07: Server error reporting hook --><!-- gap 07: Client error reporting hook --> | [7](areas/07-loading-error.md), [14](areas/14-dev-tooling.md) |
| Instrumentation / OpenTelemetry | Common (3)<!-- gap 14: Instrumentation / OpenTelemetry --> | [14](areas/14-dev-tooling.md) |
| In-browser devtools (route, page data, cache), which must work for all four UI libraries | Common (5)<!-- gap 14: In-browser devtools (route, page-data, cache inspection) --> | [14](areas/14-dev-tooling.md) |
| MCP server (an app-aware dev-server MCP is the most valuable kind) | Common (4)<!-- gap 14: MCP server --> | [14](areas/14-dev-tooling.md) |

---

## Where Void is already ahead

The roadmap should protect these:

- **One router, data and form API across React, Vue, Svelte and Solid.** No competitor covers more than two UI libraries with one routing and data API.
- **Prefetching:**
  - 4 triggers that can be combined;
  - a per-link cache TTL with a stale-while-revalidate pair (`cacheFor: [fresh, expire]`);
  - an awaitable `router.prefetch()`;
  - code and data loaded in parallel, with deferred data resolved inline;
  - `Link` prefetch skips Save-Data and 2G connections (Chromium `navigator.connection` only; `router.prefetch()` is not gated);
  - a `visible` link prefetches only after it stays in view for 300 ms.
- **A robust navigation engine:**
  - abort-safe visits, where a stale visit never commits;
  - built-in active-link marking, including query params on the link;
  - `data-void-pending` on every link to the page that is loading, and `useLinkStatus()` (`current`, `active`, `pending`) plus a `Link` children render in all four adapters;
  - scroll restoration that survives a reload, and in-place actions that keep the scroll position;
  - `useConfirmLeave()`, one confirm-leave API for links, programmatic visits, Back, Forward and tab close in all four adapters;
  - view transitions in all 4 adapters;
  - non-GET `Link`s.
- **Correct streaming semantics.** Status, headers and head are settled before the first byte, so there is no "200 on a streamed 404", no dropped headers and no head patch scripts. `c.status()` is the status of the rendered page, and an `HTTPException` renders `_error` or `_not-found` at that status.
- **In-layout errors in all four adapters.** `pages/_error` and `pages/_not-found` take `{ error: { status, message, id, origin, stack? } }`, the nearest directory wins, and surrounding layouts stay. Client navigations commit that page object instead of reloading. Retry is `useRouter().refresh()`.
- **devalue page data in all four adapters.** `Date`, `Map`, `Set`, `bigint`, `RegExp`, `URL`, `undefined`, and repeated or cyclic references survive rendering, hydration, navigation and deferred props. `InferProps` is the value the component receives.
- **Deploy-time prerendering in the production Worker** that seeds the edge page cache before traffic switches. Unique.
- **The most privacy-safe page cache in the set:**
  - it bypasses on any cookie, authorization header, Access identity, `Range`, or `Accept: text/markdown`;
  - it refuses to store `Set-Cookie`, private responses, or a CSP nonce;
  - it evicts a page that later turns private;
  - unlisted query params are never stored.

  Cache keys are scoped by deployment and by host.
- **Config-level edge rules** (headers, redirects, rewrites, fallbacks, Netlify-style files). Richer than 5 of the 7 others, and they work identically on Node, Bun and Deno. In Pages apps the client router applies `routing.rewrites`.
- **Type coverage:**
  - one typed route map covers pages, HTTP and WebSocket routes, `c.rewrite()`, typed `fetch` and forms;
  - a page `query` schema types `routeUrl()`, `visit()` and `c.redirect()`, and `usePageQuery()` returns the validated output when the page opts in;
  - typed `fetch` is strict by default and validator-driven;
  - Drizzle → validator → handler → client in one pipeline.
- **`useForm` state.** Typed field errors, `hasChanges`, `recentlySuccessful`, `reset` variants, routing of errors by status, and 429-aware `Form`. Only SvelteKit's experimental remote `form` is comparable.
- **Named actions on real HTTP methods** (PUT/PATCH/DELETE on the page URL).
- **First-party SSE** on both server and client (`void/sse`), and **Hono-native middleware**: any Hono middleware works globally, per directory under `routes/`, per route or around a page.
- **Env safety.** Schema validation, a per-key build error when client code reads a server key, and validation at deploy and at boot.
- **Markdown pages in all 4 adapters:** Shiki, containers including `::: code-group`, a TOC, and frontmatter that becomes head tags.
- **Generators and agent onboarding:**
  - `void gen model|route|middleware|…`;
  - version-pinned docs in `node_modules`;
  - a managed `AGENTS.md`;
  - skills linked into 18 agents' skill folders.
- **Dev fidelity.** workerd in dev, persisted local resources, and a prompt to restart when a new binding is detected. New apps use Vite+, and starters get `vp check`.
- **Request-scoped state and background work.** `requestLocal()` keeps a value for one request, and `waitUntil()` from `void` works on Cloudflare and on Node, Bun and Deno.
- **Hashed assets and first-load chunks.** Fingerprinted CSS, fonts and other emitted assets are cached as immutable, not only JS chunks. Production first-load client chunks are grouped (`styles` / `vendor` / `shell` / `common` / `shared-lazy`) unless the app sets its own splitting.

---

## Method

1. **Choosing the areas.** The areas were chosen with one rule: an area is in scope if Next.js has it. There were 12 at first; "Assets & styling" was later split into three (images, fonts & scripts; CSS & styling; Markdown & content) because it mixed unrelated topics. The inventories still use the original 12 headings.
2. **Inventories.** For each of the 8 frameworks, an agent read that framework's current docs: Void's docs plus source; the others' docs from a sparse clone of their repos, plus SvelteKit's generated type definitions. Each agent wrote an option-level inventory of every public API in scope, with defaults, behavior and edge cases, citing a file for each claim.
3. **Comparisons.** For each area, an agent compared all 8 inventories by capability, re-checked doubtful claims against the docs, and checked every "Void lacks X" against `packages/`. The comparisons corrected the inventories where needed; each area file notes these corrections. The inventories under **Sources** are the research notes, so where they disagree, the area files win. `inventories/void.md` is brought forward on each Void sync. The other seven stay as the snapshots that were read.
4. **Spot-checks.** The highest-impact claims were checked a second time by reading Void's source directly.
