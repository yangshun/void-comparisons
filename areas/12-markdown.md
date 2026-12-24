# 12. Markdown & content

**Versions:** Void 1.20.0 · Next.js 16.5 (App Router) · React Router 8.5 (framework mode) · TanStack Start 1.170 (React) · Nuxt 5.0.0-alpha.1 (4.7 is stable) · SvelteKit 3.7 · SolidStart 2.2 · Astro 7.5

**Markers:** [exp] experimental, unstable or canary

**Note:** Every claim that Void lacks something was checked by searching `packages/` and `docs/`; the search terms are listed in each section.

**Paths:** Void file paths are in the `voidzero-dev/void` repo. Short paths such as `pages/scan.ts` are under `packages/void/src/`; paths that start with a package name, such as `react/src/…`, are under `packages/`.

## At a glance

Markdown is a strength: pages work in all four UI libraries, with syntax highlighting, callouts, code tabs and a table of contents built in.

## Most important gaps

1. **Components in Markdown always ship JavaScript.** Even a static chart has to be a hydrated island. Six others can render it on the server only, one of them experimentally. <!-- gap 12: Server-rendered components in Markdown (MDX/MDC-style) -->
2. **No Markdown plugins.** There is no way to add math, diagrams or custom syntax. Next.js and Astro allow it. <!-- gap 12: Markdown plugin hook -->
3. **No checked content collections.** Frontmatter isn't validated against a schema. Astro and Nuxt can do this. <!-- gap 12: Schema-validated content collections -->

## Gap list

| Gap in Void | Who has it (mechanism, briefly) | Notes for design (constraints, dependencies, adapter impact) |
| --- | --- | --- |
| Server-rendered components in Markdown (MDX/MDC-style) | Next.js (MDX); React Router [exp] (MDX in RSC mode only); Nuxt (MDC via `@nuxt/content`); SvelteKit (mdsvex add-on); SolidStart (`.mdx` routes); Astro (MDX) | Void's islands pipeline already server-renders static components in `.island.*` pages. Allowing non-island imports in `.md` `<script>` to render statically would cover most of this without MDX. Real MDX would be JSX-based and React/Solid-flavoured, so the 4-adapter impact is uneven. |
| Markdown plugin hook | Next.js (remark/rehype); Astro (`satteri()` or `unified()` processor) | Expose markdown-it `use()` in `voidMarkdown()` options. |
| Schema-validated content collections | Nuxt (`@nuxt/content` collections); Astro (content + live collections, Zod) | `@void/md/pages` is a starting point (path, title, frontmatter, headings). |

## Where Void is ahead

- **Built-in Markdown pages in 4 UI libraries:** dual-theme highlighting, line/diff/focus notation, line numbers, containers, `::: code-group` tabs, GitHub alerts, footnotes, task-list checkboxes, `[[toc]]`, heading anchors, code-copy (with a `copyLabel`), frontmatter → head, named layouts, islands, companion loaders, auto-prerender, a `@void/md/pages` index and a ready theme. Anchors and the copy button follow `dir="rtl"`. Metadata, TOC, and rendered anchors share heading slugs. Only Astro is comparable, and only for its own `.astro` + islands model.

## Comparison

### Markdown / MDX as pages

| Framework | Format and engine | Files become pages? | Components inside Markdown | Frontmatter | Layouts | Syntax highlighting | Plugin hook | Content index / collections |
|---|---|---|---|---|---|---|---|---|
| **Void** | `.md` only (**no MDX**) via `@void/md` (markdown-exit / markdown-it) + `voidMarkdown()`, all 4 adapters | **Yes**: `pages/**/*.md` are island pages (zero JS except islands, the client `<script>` and code-copy). Companion `.server.ts` allowed; auto-prerendered when static. | **Only island imports** in the leading `<script>` block (`with { island: 'load' \| 'visible' \| 'idle' \| 'media:…' }`), used as uppercase tags, so **every component hydrates**. Non-island imports become client code, not server-rendered components (packages/md/src/extract-script.ts). | YAML. `title`/`description` → head; `layout` selects a named `_layouts/` layout (`!name` = exclusive); `useFrontmatter()` in layouts and islands | Inherited chain + named layouts | Dual theme (`voidMarkdown({ themes: { light, dark } })`; default github-light/dark). `shiki.themes` is deprecated. Languages on demand, `{1,3-5}` line highlights, `// [!code ++\|--\|focus\|error\|warning]`, `:line-numbers` | **None.** Fixed plugin set: GFM, task-list checkboxes, `:::` containers, `::: code-group` tabs, GitHub alerts, emoji, footnotes, `{.class #id}`, anchors, `[[toc]]`, `.md` link rewriting. `copyLabel` translates the code-copy button. Anchors and the button follow `dir="rtl"`. A heading `slug` is the rendered `id`, including `{#my-id}`. | `@void/md/pages` → `[{ path, title, frontmatter, headings }]` (sorted, HMR). No schemas, Markdown only. Theme CSS `theme.css` / `theme-content.css`. |
| Next.js | MDX (`@next/mdx`); `.md` via `extension` | Yes (`pageExtensions`) | **MDX JSX**: server components; `mdx-components.tsx` with `useMDXComponents` **required**; global/local/layout mapping | **Not supported by default** (remark-frontmatter) | Via components; `metadata` exports work | Via plugins | remark/rehype (Turbopack: string names + serializable options); `mdxRs` experimental; remote MDX | — |
| React Router | MDX setup documented **only for RSC mode (unstable)** (`@mdx-js/rollup` ≥ 3.1.1). The type-safety guide types `.md` and `.mdx` route modules with `@types/mdx` | RSC only | MDX | — | — | — | — | — |
| TanStack Start | Not a page format. `@tanstack/markdown` renders at runtime (no MDX; escapes raw HTML) | No | No | Via Content Collections | — | TanStack Highlight | — | Content Collections (third-party) |
| Nuxt | Official module `@nuxt/content` (`.md/.yml/.csv/.json`) | **No.** A catch-all page renders `queryCollection(…).path(route.path)` | **MDC** syntax (Vue components) via `<ContentRenderer>` | Yes | Page/layout of the catch-all | (module) | (module) | Collections with a MongoDB-like query API; auto navigation |
| SvelteKit | mdsvex add-on (`npx sv add mdsvex`) | Yes, via `extensions` (e.g. `.svx`, `.svelte.md`) | Svelte components | (mdsvex) | (mdsvex) | (mdsvex) | — | — |
| SolidStart | `.mdx` in `src/routes` treated as a page (compiler plugin unspecified; `extensions`) | Yes | MDX | — | — | — | — | SolidBase recommended for docs sites |
| Astro | `.md` (core) + `.mdx` (`@astrojs/mdx`); v7 default processor Sätteri | Yes | MDX `components` mapping, exported variables, `optimize` | Yes; `layout` key | `layout` frontmatter; `MarkdownLayoutProps` | `syntaxHighlight`: `'shiki'` (default github-dark), `'prism'`, `false`; `excludeLangs` | `satteri({ mdastPlugins, hastPlugins })`; `markdown.processor: unified()` for remark/rehype/recma | **Content collections** (`glob()`/`file()`/custom loaders, Zod schemas, `reference()`) + live collections. Experimental: per-collection storage drivers such as SQLite, and `getCollectionsMetadata()` |

**Behavioral differences that matter:**
- Void Markdown is the most "batteries included" on the rendering side (VitePress-grade features with zero config) and the only one that works the same for 4 UI libraries. Astro is the closest.
- Image attributes can set `width` and `height` (`![Photo](/photo.png){width=640 height=360}`), so the page does not shift while the image loads.
- Void cannot server-render a component inside Markdown. In Next.js, Astro and SolidStart (MDX), SvelteKit (mdsvex) and Nuxt (MDC), a non-interactive component (a callout, a chart rendered to HTML) ships zero JS. In Void it must be a hydrated island.
- There is no way to add a markdown-it plugin (math, mermaid, custom directives). Next.js and Astro allow remark/rehype plugins.

**Void gap:** partial. Missing: MDX or server-rendered (non-hydrated) components in Markdown, a plugin hook, and schema-validated content collections (Astro; Nuxt via module).
