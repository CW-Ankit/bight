# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 3: Free Public Beta MVP Hardening (see [030-beta-mvp-roadmap.md](./feature-specs/030-beta-mvp-roadmap.md))

## Current Goal

- `main` is synced and pushed at `1fc9044` (Bight rebrand + `usebight.vercel.app` + `104daca` fixes + local `fix/project-create-errors-and-toaster` + `fix/tidy-auto-layout` + context doc sync). Local folder is renamed to `bight/` and `.vercel/project.json` is re-linked to `usebight`. Next: merge `fix/e2e-bugs-batch` (`920b904`) + wired landing-page bento screenshots into `main`, run checks, push to deploy, sync Convex (`npx convex dev --once`), and complete remaining two-account QA ([031-beta-e2e-checklist.md](./feature-specs/031-beta-e2e-checklist.md)).

## In Progress

- Interactive beta launch QA:
  - [ ] Run two-account checklist in [031-beta-e2e-checklist.md](./feature-specs/031-beta-e2e-checklist.md) and push Convex schema/functions (`npx convex dev --once`).
- Deferred / Previous Tracker Notes:
  - [x] Installed Vercel CLI (`68.5.0`) globally; awaiting user `vercel login` to fix `NEXT_PUBLIC_CLERK_PROXY_URL` directly in Vercel if needed.
  - [x] Switched `SSOCallbackView` to Clerk v7 `<HandleSSOCallback>` (matching `signIn.sso()`/`signUp.sso()`), added `complete_oauth` required-username completion in `BightSignUp`, rendered AI Architect chat responses with `ReactMarkdown`, fixed dark `MiniMap` + wrapping node labels, and redesigned the canvas UI/cursors to Excalidraw style (top-center dock with tool lock `Q`, Rough.js hand-drawn/clean shapes & hachure/cross-hatch fills, Architecture Frame containers, top-left Excalidraw Inspector with Align/Distribute/Layer actions, bottom-left Zoom capsule, `?` Shortcuts dialog, Spacebar pan + Box selection + Drag-to-connect arrows, and sleek zero-lag 1:1 Excalidraw-precision cursors).
  - [x] Probed Mistral models on the active API key and updated `convex/ai.ts`, `AISidebar`, `use-app-settings.ts`, and `BightAccountDialog` to `ministral-14b-latest` (tool-calling + specs), `ministral-8b-latest` (fast tool-calling fallback), and `codestral-latest` (spec fallback), plus added `shallow` equality to `useStorage(readCanvasSnapshot, shallow)`.
  - [x] Fixed TypeScript errors across `canvas.tsx`, `context-menu.tsx`, and `canvas-helpers.ts`, and redesigned `CustomCursor` with smooth, low-lag canvas tracking and morphing Bight-styled tool cursors (`select`, `hand`/`grabbing`, shape/arrow crosshairs, `text`, `freehand`, `eraser`, `connect`, `resize`).
  - [x] Canvas Overhaul (`feat/canvas-overhaul`): maximized all existing canvas capabilities (full `lineType` bezier/straight/step/smooth routing, `dot` arrowheads, edge flow animation, reconnection, optimal handle resolution, deterministic `zIndex` layer ordering, `TextNode` auto-edit/resize/color fix, `FreehandNode` click hit-testing/scaling/point simplification, `CanvasNode` shape-aware padding/Shift aspect-lock, `FrameNode` Fit/Select contents, type-aware `PropertiesPanel`, full `ContextMenu`, edge-preserving `Ctrl+C/X/V/D`, `Ctrl+A`, Arrow nudging, `Enter` label edit, frame drag Liveblocks history batching, and full-bounds PNG/SVG/Clipboard/JSON export honoring `useAppSettings`) and added new canvas capabilities (magnetic alignment snap guides, frame drop highlighting, sweeping eraser brush trail, double-click quick node creation, live collaborator selection awareness overlays, click-to-jump collaborator avatars, and topological auto-layout via `Ctrl+Shift+L` / control bar).
  - [x] Canvas QA & UX Refinements (`feat/canvas-overhaul`): disabled React Flow `zoomOnDoubleClick` so double-clicking empty canvas creates quick nodes cleanly, hid React Flow attribution (`proOptions={{ hideAttribution: true }}`), made `MiniMap` frames translucent and shifted clear of the Liveblocks badge, removed selection drop-shadow glow on shapes, kept basic shapes handle-free unless the Arrow tool (`A`/`9`) is active, fixed `CustomCursor` `getResizeAngle` (`classList` split classes) so all 4 resize arrow orientations render accurately, added scrollable `overflow-y-auto` body to `ShortcutsDialog`, enabled inline double-click renaming on the workspace canvas title, wired `<ReactFlow onEdgeDoubleClick>` + `.react-flow__edge-interaction` CSS pointer-events for full-length edge double-click label editing, and restored explicit `draggable`/`deletable` flags in `interactiveNodes` so unlocking a locked node immediately restores dragging.

## Completed

- [x] Interactive Rope Landing Page (`feat/rope-landing-page`):
  - Added the shared 6-rope, 7-dot physics/drawing engine (`src/features/landing/lib/rope-engine.ts`) with draggable system nodes, teammate cursors (`Ana`, `Kai`), pattern switcher (`Event-driven`, `Three-tier`, `Data pipeline`), AI Architect scribble/prompt cycling, Markdown/PDF spec view, interlocking link rings, hanging looped plan ropes with hover sparks, footer wordmark rope `B`, automatic `prefers-reduced-motion` support (no manual play/pause toggle), and full StrictMode-safe cleanup. Removed the WebGL2 contour-line water background (`rope-water.ts` / `<canvas id="water">`) and aligned all surface/border/text/accent/CTA colors directly to `globals.css` tokens (`--bg-shell-deep`, `--bg-surface`, `--bg-elevated`, `--bg-subtle`, `--border-default`, `--border-subtle`, `--text-primary`, `--text-secondary`, `--text-muted`, `--text-faint`, `--accent-primary`, `--accent-primary-text`) matching `/editor`.
  - Added strictly scoped stylesheet `src/features/landing/styles/rope-landing.css` (under `.bight-rope-page` / `.bight-rope-dialog`, reusing the app's local `GoogleSansFlex-Variable.woff2` with zero base64 font duplication and zero leakage into workspace/auth routes) and `isolation: isolate` stacking context.
  - Added `src/features/landing/components/rope-landing-page.tsx` with the 9 `public/logos/*.svg` icons rendered directly in the "Built with" section (no tech-name text list; Flawik linked to `https://flawik-ui.vercel.app`), pricing sourced from `PLAN_CONFIGS`, internal Next.js links (`/editor` vs `/sign-up`, `/privacy`, `/terms`), and lazy-loaded Convex dialogs (`src/features/landing/components/rope-landing-dialogs.tsx`) wired to `api.beta.joinWaitlist` and `api.beta.submitFeedback`.
  - Updated `src/app/(marketing)/page.tsx` to import `RopeLandingPage` directly from `@/features/landing/components/rope-landing-page` (avoiding pulling the legacy `HeroSection`'s `next/font/google` `Big Shoulders` font into the offline build/bundle) and exported it from `src/features/landing/index.ts`.
  - Verified: `npx tsc --noEmit` (0 errors), `pnpm lint` (0 errors, 2 pre-existing warnings), `pnpm test` (28/28 files, 236/236 tests), and `pnpm build` (24/24 routes, `/` static `○`). Browser subagent visual verification against `http://localhost:3199` was blocked by the Clerk dev-browser handshake redirect (`perfect-quetzal-32.clerk.accounts.dev` → `localhost:3199`).

- [x] Canvas Layout, Connector, Overlap & Action Bar Improvements:
  - Fixed default connector mismatch (`src/hooks/use-app-settings.ts`, `src/features/editor/canvas/components/canvas.tsx`, `src/features/editor/canvas/components/toolbar.tsx`, `src/features/auth/components/settings-dialog.tsx`, `src/features/editor/canvas/lib/canvas-actions.ts`): added `'smooth'` (orthogonal rounded 90°) to `ConnectorStyle`, switched default from `'bezier'` to `'smooth'` matching AI and templates, renamed `'bezier'` option label to `Curve`, wired `ConnectionLineType.SmoothStep` preview, and added fallback optimal handle resolution on connect.
  - Reorganized the lower canvas action bar (`src/features/editor/canvas/components/canvas.tsx`): secondary controls (`CanvasControlBar`: zoom, undo/redo, comments, tidy) pinned left, primary tools (`CanvasToolbar`) mathematically centered via `@container` `@[1380px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]` with non-overlapping responsive wrap on narrower panes, and `MiniMap` lifted to `!bottom-16 !right-4`.
  - Added shared `DEFAULT_FIT_VIEW_OPTIONS` directional viewport margin (`top: 72px`, `right: 64px`, `bottom: 96px`, `left: 64px`, `maxZoom: 1.15`, `minZoom: 0.2`) in `src/features/editor/canvas/lib/canvas-actions.ts` and wired it into `<ReactFlow fitViewOptions>` and fit/template/tidy actions in `canvas.tsx`, `context-menu.tsx`, and `workspace-shell.tsx`.
  - Eliminated shape/label/frame-tab overlaps: added proportional shape-aware inner padding, `overflow-hidden`, and adaptive font scaling for compact non-rectangular shapes (`src/features/editor/canvas/components/nodes/canvas-node.tsx`); constrained frame title tabs with `truncate` (`src/features/editor/canvas/components/nodes/frame-node.tsx`); updated `src/features/editor/canvas/lib/edge-routing.ts` to avoid frame title tabs, optimize `bezier`/`straight` label placement, probe perpendicular fallback offsets when crowded, and widen obstacle/channel clearance.
  - Upgraded Tidy Up / shared graph layout (`convex/lib/canvasGraph.ts`, `src/features/editor/canvas/lib/canvas-actions.ts`) to a Sugiyama-style engine with Eades–Lin–Smyth greedy Feedback Arc Set cycle breaking, source-slack layering, virtual dummy nodes for multi-layer skip edges, 12-pass alternating barycenter/median crossing reduction + transpose swaps, dynamic edge-label-aware inter-layer gaps, iterative neighbor-aligned coordinate projection, multi-frame cluster-aware layout with second-pass cross-frame ordering and guaranteed title-tab clearance, auto TB/LR flow detection (respecting single inter-frame edge vectors), and flow-aware handle assignment.
  - Added tests in `convex/lib/canvasGraph.test.ts`, `src/features/editor/canvas/lib/edge-routing.test.ts`, and `src/hooks/use-app-settings.test.ts`. Verified: `npx tsc --noEmit` (0 errors), `pnpm test` (28/28 files, 236/236 tests), and `pnpm lint` (0 errors, 2 pre-existing warnings).

- [x] Flawik UI MCP Setup (Project-Only), Marquee Credit & Initial Enhancements (`feat/flawik-ui-enhancements`):
  - Shallow-cloned `https://github.com/SubhransuNayak007/flawik-ui.git` into project-local gitignored `.flawik-ui/` (ignored in `.gitignore`, `eslint.config.mjs`, `tsconfig.json`, `.prettierignore`, and `vitest.config.mjs`).
  - Installed and built `.flawik-ui/mcp` (`flawik-mcp-server v1.0.0`, 14 tools, 3 prompts, 6 resource templates covering 583 React components, 3,144 HTML/CSS elements, 409 measured `DESIGN.md` brand styles, 55,417 icons across 24 sets, and 1,979 animated icons); all smoke checks passed in 995ms.
  - Registered `"flawik"` solely in `.agents/mcp_config.json` using `/home/ankit/.local/share/fnm/aliases/default/bin/node` (not global `~/.gemini/config/mcp_config.json`).
  - Added dark-mode Flawik mark (`public/logos/flawik.svg`, white fill matching sibling marks) as a clickable credit link (`https://flawik-ui.vercel.app`) inside a hairline-framed `BuiltWithMarquee` (`src/features/landing/components/built-with-marquee.tsx`, fixing `.marquee-viewport` indentation in `src/app/globals.css`).
  - Added `InViewReveal` (`src/features/landing/components/in-view-reveal.tsx`, adapted from Flawik `in-view-reveal`) using `motion/react` + `useReducedMotion` wrapping below-the-fold landing sections in `src/app/(marketing)/page.tsx`.
  - Added `SectionAnchorHeading` (`src/features/landing/components/section-anchor-heading.tsx`, adapted from Flawik `fuma-heading-anchor`) on `#pricing` in `src/features/landing/components/pricing-section.tsx` (+ `tabular-nums` on tier prices).
  - Upgraded `ShortcutsDialog` (`src/features/editor/canvas/components/shortcuts-dialog.tsx`) with individual sculpted monochrome `<kbd>` keycaps (adapted from Flawik `kbd-shortcut-bar`).
  - Switched `UsageMetricRow` progress fill in `src/features/editor/ai/components/ai-sidebar.tsx` from `transition-all`/`width` to GPU `origin-left scaleX(...)` with `transition-transform` (adapted from Flawik `ai-context-meter`).
  - Redesigned all 14 `bight-*.tsx` illustrations onto a unified Blueprint Schematic Plate system (`src/components/illustrations/illustration-base.tsx`, cutting total SVG code from 3,234 → 1,807 lines with zero hardcoded hex literals in any `bight-*.tsx` file and Flawik `agent-thinking`-inspired 3×3 matrix for `BightThinking`), protected by `src/components/illustrations/illustrations.test.ts` (16/16 tests).
  - Removed leftover linear gradient on the Sign-In button (`src/features/auth/components/user-button.tsx`), unified `Ctrl K` / hotkey `<kbd>` keycaps onto sculpted monochrome caps across `search-command-bar.tsx`, `templates-modal.tsx`, and `toolbar.tsx`, and switched `Open canvas` in `public-spec-view.tsx` to `editorButtonClass`.
  - Verified: `tsc --noEmit` (0 errors), `pnpm lint` (0 errors, 2 pre-existing warnings), `pnpm test` (27/27 + new `illustrations.test.ts` 16/16 = 28/28 files, 232/232 tests passing), `pnpm build` (24/24 routes), and SSR curl checks on `/` and `/this-page-does-not-exist`. (Browser subagent visual check hit local Clerk handshake redirect block between `clerk.accounts.dev` and `localhost:3199`.)

- [x] Repo Sync, Docs Commit, Folder Rename & Vercel Re-Link (`1fc9044`):
  - Merged `origin/main` (`104daca`) with local `main` at `791f387`, updated `origin` to `https://github.com/CW-Ankit/bight.git`, committed context doc sync as `1fc9044`, and pushed `main` to `origin/main`.
  - Renamed local directory `/home/ankit/Projects/ghost-ai` → `/home/ankit/Projects/bight` and re-linked `.vercel/project.json` to `usebight` (`prj_wnlbcKehz5k997GqeTMTOFwCq7kY`).
  - Captured 5 landing-page feature screenshots under `public/images/landing/` and wired them into `src/features/landing/components/features-bento.tsx`.
  - Prepared E2E bug-fix octopus branch `fix/e2e-bugs-batch` (`920b904`) combining `fix/ai-architect-zero-nodes` (`ed168b8`), `fix/dashboard-and-modals` (`4dc5991`, `cfdbe31`), `fix/editor-comments-and-cylinder` (`a9b5a59`), and `fix/clerk-landing-noise` (`f8a5c8b`).
  - Verified baseline at `791f387`: `pnpm exec tsc --noEmit` (0 errors), `pnpm test` (27/27 files, 216/216 tests), `pnpm lint` (0 errors, 2 pre-existing `@next/next/no-img-element` warnings).
  - **Pending merge/deploy**: merge `fix/e2e-bugs-batch` (`920b904`) into `main`, commit `features-bento.tsx` + `public/images/landing/*.png` + this tracker update, re-run checks, push `main`, and sync Convex (`npx convex dev --once`).

- [x] Full Rebrand to **Bight** (`rebrand/bight`):
  - Rebranded product identity, copy, metadata, docs, and historical `.agents/` context/issue/spec logs to **Bight** (`BIGHT` hero display), tagline *The Agentic Way to Design your Systems*, repository slug `CW-Ankit/bight`, and target production URL `https://usebight.vercel.app` (`bight.vercel.app` was already claimed on another Vercel team).
  - Merged PR #4 (`25bf4b4`), renamed GitHub repo `CW-Ankit/ghost-ai` → `CW-Ankit/bight`, renamed Clerk app `Ghost AI` → `Bight`, and configured the new `usebight` Vercel project (Node `24.x`, Web Analytics enabled, public env vars copied, live on `https://usebight.vercel.app` with `status: complete` Clerk proxy).
  - Post-cutover QA fixes: handled redacted Convex `v.id()` validation errors on `GET /api/specs/[specId]` (`401` signed out / `400` signed in instead of `500`, plus broadened `handleApiError` validator matching), fixed the `LandingNav`/`PillNav` `sm:w-auto` shrink-wrap deadlock on mobile→desktop resize, reset `panelShown` on uncollapse, and ensured hash-anchor links always smooth-scroll even when `location.hash` already matches.
  - Replaced logo identity with the Concept B Node-Arc "B" geometric monogram (`logo.tsx`, `icon.svg`, `favicon.ico`).
  - Renamed and replaced the 14 active SVG illustrations (`bight-*.tsx`) with geometric arc/rope-curve SVGs and removed `bight-hero-mascot.tsx` (formerly the hero mascot).
  - Hard-renamed UI/landing components (`bight-scroll-area.tsx` / `BightScrollArea`, `bight-fibers.tsx` / `BightFibers`), CSS hooks (`bight-node-handle`, `bight-lb-popover`), custom events (`bight:export-prepare`, `bight:export-done`), and client storage keys (`bight_*`, `bight-autosave-*`).
  - Updated `README.md`, `DEPLOYMENT.md`, and `.agents/` documentation with zero legacy brand leftovers.

- [x] Tidy Up Auto-Layout Overhaul (`fix/tidy-auto-layout`):
  - Fixed `computeLayeredLayout` (`convex/lib/canvasGraph.ts`) and `autoLayoutCanvasGraph` (`src/features/editor/canvas/lib/canvas-actions.ts`):
    - Replaced naive Kahn-only cyclic fallback (which collapsed cycles and downstream nodes into a single trailing layer) with DFS back-edge cycle breaking + longest-path layering.
    - Partitioned disconnected components and laid out isolated 0-edge nodes in a balanced 2D grid (`cols = ceil(sqrt(n))`) instead of stacking them into column 0.
    - Added 2-pass barycenter crossing reduction and exact box-dimension spacing (`getNodeBox`).
    - Added `preserveFrames: true` multi-frame mode so Tidy Up lays out nodes inside each frame, re-fits each frame snugly, and arranges frames cleanly by inter-frame DAG flow without ripping nodes out of frames or overlapping frames (while preserving single-frame pinned behavior when `refitFrames: false`).
  - Added unit tests in `convex/lib/canvasGraph.test.ts` covering cycles (`a.x < b.x < c.x`), isolated 2D grid layout, and multi-frame containment/non-overlap.
  - Verified `npx tsc --noEmit` (0 errors), `pnpm lint` (0 errors), and `pnpm test` (27/27 files, 215/215 tests).

- [x] Fix Silent Project Creation Errors & Missing `<Toaster />` (`fix/project-create-errors-and-toaster`):
  - Root cause: `<Toaster />` from `sonner` was never mounted anywhere in `src/app/layout.tsx`, causing all 15 files calling `toast.error`/`toast.success` (including `Project limit reached (X/3 active projects on the Starter plan)` when Starter accounts exceed 3 active projects) to fail completely silently.
  - Mounted `<Toaster />` globally in `src/app/layout.tsx` styled with Bight's dark theme tokens.
  - Updated `useProjectActions` (`src/hooks/use-project-actions.ts`) to unwrap `ConvexError` payloads cleanly, expose `createError` / `setCreateError`, and return `Promise<boolean>` from `handleCreateProject`.
  - Added an inline error alert inside the `New project` dialog (`src/features/dashboard/components/project-dialogs.tsx`) and kept `StarterTemplatesModal` (`src/features/dashboard/components/templates-modal.tsx`, `src/features/dashboard/components/editor-layout.tsx`) open on failed creation (`result === false`).

- [x] Template Library Refresh & Frame/Edge Preview Upgrade (`feat/refresh-templates`):
  - Extended `convex/lib/templateValidators.ts`, `convex/lib/canvasSnapshot.ts`, `convex/templates.ts` (`listPreviewSummaries`), `src/lib/templates.ts`, and `scripts/upload-templates.mjs` to support `frame` containers (`frameNode`, `zIndex: -10`), top-level `width`/`height`, `fillStyle`, `borderStyle`, `roughness`, `roundness`, `strokeWidth`, `fontSize`, `textAlign`, `seed`, `locked`, and edge `lineStyle`, `lineType`, `arrowType`, `strokeColor`, `strokeWidth`, and `animated`.
  - Updated `findOverlappingNodes` (`src/lib/templates.ts`) and `scripts/upload-templates.mjs` so frames can enclose foreground nodes while still enforcing zero foreground-to-foreground and frame-to-frame overlaps.
  - Upgraded `DiagramSvg` (`src/features/dashboard/components/templates-modal.tsx`) and `CanvasPreview` (`src/features/dashboard/components/canvas-preview.tsx`) to render frames behind edges/nodes with title tabs, borderless `text` annotations, neutral theme-aligned edges (`lineStyle`, `arrowType`, `animated`), and accurate shape silhouettes (`diamond`, `hexagon`, `cylinder`, `circle`, `pill`, `rectangle`).
  - Removed all 14 previous unframed template files and replaced them with 14 new layered, framed blueprints (`roughness: 0`, explicit handle routing, zero overlaps, semantic colors, and Mermaid-ready frame subgraphs) across 9 categories.
  - Updated `src/lib/templates.test.ts` to assert frame `frameNode`/`zIndex < 0` invariants and non-frame connectivity; verified `pnpm test` (27/27 files, 213/213 tests), `npx tsc --noEmit`, and `pnpm lint` (0 errors).
  - Pushed Convex schema/functions (`npx convex dev --once`) and ran `pnpm templates:upload` (`pruneMissing: true`) against `dev:notable-echidna-944` (`inserted: 11, updated: 3, deleted: 11`).

- [x] Zero-Budget Performance Optimization Pass (`perf/zero-budget-optimization`):
  - **Sprint 1 (Auth, API & Blob Latency)**: Extracted shared token-scoped LRU `getCachedConvexClient()` in `src/lib/server/api-auth.ts` (reused in `src/lib/server/project-access.ts`), added `useCache` option on `readVerifiedArtifact()` (`useCache: true` + `Cache-Control: private, max-age=300, stale-while-revalidate=3600` + `?v=${updatedAt ?? createdAt}` cache busting for spec reads), skipped `await auth()` on pure public/proxy routes in `src/proxy.ts`, pooled Nodemailer SMTP transport with tight timeouts (`4s` connect/greeting, `6s` socket) in `src/lib/server/email.ts`, and dropped the duplicate `api.projects.getCanvasUrl` subscription in `src/features/editor/canvas/components/canvas.tsx`.
  - **Sprint 2 (Bundle Slimming & Lazy Loading)**: Removed 7 unused packages (`gsap`, `@gsap/react`, `@hugeicons/core-free-icons`, `@hugeicons/react`, `@fontsource/plus-jakarta-sans`, `@fontsource/space-grotesk`, `geist`) and moved `shadcn` to `devDependencies`; switched `@fontsource/jetbrains-mono` to `latin-{400,500,600}.css`; extracted & dynamically lazy-loaded `@liveblocks/react-ui` (`Composer`, `Thread`, and CSS) in `src/features/editor/canvas/components/canvas-comments-ui.tsx` / `canvas-comments.tsx`; and moved `<ConvexClientProvider>` out of root `src/app/layout.tsx` into `(workspace)/layout.tsx`, `(auth)/layout.tsx`, and lazy-opened landing dialogs. Top JS chunks dropped from `589.8 + 586.3 KB` to `361.8 + 348.9 KB` and global CSS from `197.4 KB` to `173.9 KB` (with the `87.5 KB` Liveblocks UI CSS lazy-loaded on demand).
  - **Sprint 3 (Convex Reactive Churn & Lean Queries)**: Added per-project `api.presence.getActiveCountsForProjects` in `convex/presence.ts` + `src/hooks/use-active-project-counts.ts` and removed the global `presence` table scan from `convex/model/projects.ts` (preventing platform-wide `projects.list` invalidations on every heartbeat); paused presence heartbeats while tabs are hidden and relaxed the interval to 45s in `workspace-shell.tsx`; added `api.notifications.getUnreadCount` (used by `editor-shell.tsx`) and `api.templates.listSummaries` (used by `project-dialogs.tsx`); switched `SearchCommandBar` to `api.projects.listSummary`; pushed Convex functions via `npx convex codegen`; and added `loading.tsx` skeletons for `/editor` and `/editor/[roomId]`.
  - **Sprint 4 (Canvas 60fps, AI Timeouts & Landing Polish)**: Guarded `setSnapGuides` against identical object allocations during drag and stabilized `interactiveNodes` across Spacebar pans in `canvas.tsx`; passed precomputed canonical fingerprints into `saveNow()` in `use-canvas-autosave.ts`; added a 300-entry LRU cache to `buildRoughShapePaths()` in `rough-shape.ts`; added `lastTargetElement` fast-path caching to `CustomCursor`; replaced bare `useOthers()` in `LiveCursors` with a targeted equality-checked selector; added tiered AI request timeouts (`18s` fast / `28s` smart & spec) in `convex/model/aiPipeline.ts`; capped `BightFibers` (`MAX_RENDER_DIM = 1600`, `dpr <= 1.5`) and `PixelCard` (`dpr <= 1.5`, deferred `build()` until near-viewport); and toggled `.is-paused` on `BightHeroMascot` when off-screen.
  - **Sprint 5 (Zero Cascading Renders)**: Migrated `useAppSettings` (`src/hooks/use-app-settings.ts`) to `useSyncExternalStore` with cached `localStorage` snapshots; removed label-sync `useEffect`s from `CanvasNode`, `FrameNode`, and `TextNode` (render-time transition reset on entering edit mode, reading `data.label` directly otherwise); eliminated `setState`-in-effect resets in `FeedbackDialog`, `WaitlistDialog`, `ShareDialog`, and `ThoughtLine`; and switched `PromptBar`'s `useLayoutEffect` dependency to primitive `list.length`. ESLint warnings dropped from `23` to `11` with zero `react-hooks/set-state-in-effect` warnings remaining across the repo.
  - **Sprint 6 (Single-Hop Autosave, Slim Template Previews & Clean Types)**: Collapsed `useCanvasAutosave` from two serial round-trips into one (`POST /api/canvas/save` with `persistToConvex: true`); added `api.templates.listPreviewSummaries` (compact preview nodes/edges omitting editor styles) wired into `StarterTemplatesModal` (hydrating full templates on demand via `getBySlug` in `apply` mode) and `StarterTemplatesRow`; added `loading="lazy" decoding="async" referrerPolicy="no-referrer"` to collaborator avatar `<img>` tags in `live-cursors.tsx` and `presence-avatars.tsx`; and removed all `any` casts in `print-spec.test.ts` (ESLint warnings down to 2).
  - Verified after every sprint: `npx tsc --noEmit` (0 errors), `pnpm lint` (0 errors), `pnpm test` (27/27 files, 213/213 tests), and `pnpm build` (24/24 routes).

- [x] Dashboard Redesign & Project Details Cleanup (`refactor/consolidate-org-invite-acceptance`):
  - Removed the duplicate `Close` footer button from the Project Details dialog in `src/features/dashboard/components/project-dialogs.tsx` (omitting `<DialogFooter>` for trashed items).
  - Updated `CanvasPreview` (`src/features/dashboard/components/canvas-preview.tsx`) to use neutral theme-aligned edge strokes (`rgba(229, 229, 229, 0.22)`), recessed `bg-bg-shell-deep` well, centered single-node rendering, and quiet `Blank canvas` empty copy.
  - Replaced the 4-card `Recent projects` strip in `src/features/dashboard/components/project-dashboard.tsx` with a split `ContinueHero` banner (`Open canvas`, `Share`, `Details`, relative time, status/live presence, description, tags — no node/edge counts), keeping the sidebar clean with `Recent` handled via the shared dashboard sort order.
  - Redesigned `ProjectCard` into a full-bleed `aspect-[16/10]` hairline card with hover-revealed Pin/menu actions (moving `Add tag` into the `...` menu) and updated `ProjectListView`, tag filter bar, and loading skeletons to match.
  - Added conditional `StarterTemplatesRow` (`api.templates.list({ limit: 4 })`, gated via `'skip'`) when the user has 0–2 active projects, wired `onSelectTemplate` from `src/features/dashboard/components/editor-layout.tsx`.
  - Standardized dialog close button alignment across `src/components/ui/dialog.tsx` (`size="icon"`, `top-5 right-4`, `leading-6` title, `closeButtonClassName` prop) and calibrated custom-header dialogs (`settings-shell.tsx`, `templates-modal.tsx`, `spec-preview-dialog.tsx`, `share-dialog.tsx`, `feedback-dialog.tsx`, `waitlist-dialog.tsx`, `org-dialogs.tsx`, `project-dialogs.tsx`), plus aligned multi-line header icons with `items-start` + `mt-0.5` and widened right clearance to `pr-10`.
  - Standardized dismiss controls across all dialogs to `×`-only on standard/info/form/success dialogs (adding `showCloseButton` to `shortcuts-dialog.tsx`, removing redundant `Cancel`/`Close` buttons from `feedback-dialog.tsx`, `waitlist-dialog.tsx`, `org-dialogs.tsx`, and `project-dialogs.tsx` `create`/`rename`/`tags`/`details`, and switching `feedback-dialog.tsx` / `waitlist-dialog.tsx` actions into `<DialogFooter>`), keeping `Cancel` strictly on destructive confirmations (`Move to Trash?`, `Delete forever?`, `Replace canvas?`).

- [x] Architecture Candidate 1 — Consolidated Org Invite Acceptance (`refactor/consolidate-org-invite-acceptance`):
  - Added pure adapter-injected module `src/lib/org-invites.ts` (`reconcilePendingOrgInvites`, `resolveInviteTargetForOrg`, `findPendingInviteForOrg`, `acceptConvexInviteViaApi`, `acceptOrgInvite`) with unit tests in `src/lib/org-invites.test.ts` (6 tests covering dedupe, Clerk/Convex precedence, acceptance sequencing, non-fatal `markRead`, API error/network paths, and stale-invite membership fallback).
  - Added shared React adapter hook `src/hooks/use-org-invite-acceptance.ts` crossing the `shared -> features` seam cleanly.
  - Migrated `org-switcher.tsx`, `notifications-panel.tsx`, and `invite-accept-view.tsx` onto `useOrgInviteAcceptance`, removing ~170 lines of duplicated fetch/revalidation/switching logic and fixing the stale-invite/`markRead` drift.

- [x] UI Deslop Pass — Part 2 (`refactor/deslop-ui-part-2`):
  - **#1 No glows or gradients**: Flattened `editor-button-styles.ts`, Clerk `formButtonPrimary` (`layout.tsx`), `invite-accept-view.tsx`, `features-bento.tsx` (removed all 5 `blur-2xl` radial glow orbs), `pricing-section.tsx`, `pixel-card.tsx`, `templates-modal.tsx` (removed blue ambient radial glows and sheen gradient), `presence-avatars.tsx` (removed blue box-shadow halo), and `prompt-bar.tsx` (removed corner radial glow).
  - **#2 Emoji are not icons & #9 Don't invent numbers**: Verified zero emojis and zero invented metrics/counts across `src/`.
  - **#3 No fake live dots**: Removed pulsing animations from live presence/unsaved indicator dots in `project-dashboard.tsx`, `project-sidebar.tsx`, and `workspace-shell.tsx`.
  - **#5 Fix your scrollbar**: Scoped `scrollbar-width`/`scrollbar-color` in `globals.css` under `@supports not selector(::-webkit-scrollbar)` so Chromium 121+ renders custom symmetric `8px × 8px` thumbs with neutral hover states.
  - **#6 Buttons name the action**: Renamed vague `Done` buttons in `feedback-dialog.tsx` and `waitlist-dialog.tsx` to `Close`.
  - **#7 Use fewer font sizes**: Eliminated `text-[9px]`, `text-[11.5px]`, `text-[13px]`, and `text-[15px]` across `error.tsx`, `auth-forms.tsx`, `settings-shell.tsx`, `settings-dialog.tsx`, `canvas-control-bar.tsx`, `live-cursors.tsx`, and `canvas-node.tsx`.
  - **#8 Avoid unusual characters**: Replaced unnecessary em-dashes in UI copy (`org-invite-page.tsx`, `share-dialog.tsx`, `project-dialogs.tsx`, `presence-avatars.tsx`, `toolbar.tsx`).
  - **#10 Reuse components**: Extracted shared `ProjectMenuContent` into `src/features/dashboard/components/project-menu-content.tsx` for both `project-dashboard.tsx` and `project-sidebar.tsx` (fixing menu drift and cutting ~115 duplicated lines), and reused `editorButtonClass` in `pricing-section.tsx` and `invite-accept-view.tsx`.

- [x] UI Deslop Pass — Part 1 (`refactor/deslop-ui-part-1`):
  - **#1 No colored left borders**: Replaced blockquote left borders in `ai-sidebar.tsx` and `print-spec.ts` with neutral subtle rounded boxes matching `SPEC_MARKDOWN_COMPONENTS`.
  - **#2 Delete extra text & #4 Plain copy & #5 Critique pass**: Removed redundant modal descriptions (`ShareDialog`, `ProjectDialogsComponent`, `ShortcutsDialog`, `SpecPreviewDialog`), echo empty-state subtitles, landing section eyebrow kickers (`THE STUDIO`, `PRICING`), menu row hints (`BightUserButton`), and clunky Trash footer copy; unified `"blueprint"` copy onto `"project"` / `"template"` and sentence-cased labels across dashboard, sidebar, modals, and landing cards.
  - **#3 Never nest modals**: Prevented `StarterTemplatesModal` and its overwrite confirmation dialog from stacking simultaneously (`open={open && !activePending}`).
  - **#6 Badges are for exceptions**: Hid the default `DRAFT` badge in `ProjectDashboard` (`StatusBadge` only renders for `REVIEW`/`ARCHIVED`), removed the default `Restricted` badge in `ShareDialog`, flattened template card category/complexity badges into plain metadata, and removed pill boxes around AI message `modelName`/`effort`.
  - **#7 No layout shift**: Added `tabular-nums` to dynamic counts, zoom %, comment count, and Trash countdowns; matched dashboard/templates/specs skeletons to real loaded geometry.
  - **#8 Full row clickable**: Made full rows clickable in `ProjectSidebar`, `NotificationsPanel` (unread non-link rows mark read on click), `StarterTemplatesModal` cards, and `AISidebar` spec rows.
  - **#10 Use one skeleton**: Added shared `<Skeleton />` in `src/components/layouts/loading-skeleton.tsx` and replaced all ad-hoc `animate-pulse` loading placeholders across auth pages, `BightOrgSwitcher`, `OrgInvitePage`, `BightUserButton`, `ProjectDashboard`, `StarterTemplatesModal`, `NotificationsPanel`, `AISidebar`, and `SpecPreviewDialog`.

- [x] Consistency Sweep (Colors, Controls, Icons, Borders, Copy):
  - Replaced remaining legacy teal/cyan and hardcoded hex colors across `clerk-shared.tsx`, `org-dialogs.tsx`, `org-switcher.tsx`, `settings-dialog.tsx`, `templates-modal.tsx`, `properties-panel.tsx`, `status-mark.tsx`, and `prompt-bar.tsx` with theme tokens.
  - Fixed 7 no-op `text-accent-primary-text hover:text-accent-primary-text` hover states in `auth-forms.tsx`.
  - Moved the full Export menu (PNG, SVG, Copy PNG, Mermaid `.mmd`, Copy Mermaid, JSON Snapshot) from `CanvasControlBar` to the `WorkspaceShell` header using `AnchoredPopup` (passing live `{ nodes }` / `edges`), eliminating the duplicate header PNG button and keeping `CanvasControlBar` focused on Zoom, Undo/Redo, Comments, and Tidy Layout.
  - Reused `@/components/ui/switch` in `SettingsToggleRow` (`settings-shell.tsx`), rounded the notification unread dot (`editor-shell.tsx`), differentiated canvas surface themes (`Obsidian`: `bg-base`, `Blueprint`: `#071526`, `Midnight`: `#04060a`), removed outer card borders from `error.tsx` and `not-found.tsx`, neutralized minor leftover blue chrome in `workspace-shell.tsx`, and sentence-cased quick actions in `editor-layout.tsx` / `workspace-shell.tsx`.
  - Completed the Lucide migration by removing the last `@hugeicons/*` usages in `prompt-bar.tsx`, `thought-line.tsx`, and `ai-catalog.ts`.

- [x] Free Public Beta MVP — Milestone 3 (`feat/beta-mvp-m3-polish-verify`):
  - Added pure Mermaid flowchart exporter `buildMermaidDiagram()`, `exportCanvasToMermaid()`, and `copyCanvasMermaidToClipboard()` in `src/features/editor/canvas/lib/canvas-export.ts` (mapping all shapes, `frame` subgraphs, dashed/dotted/bidirectional/undirected/labeled edges, escaping, ID sanitization, and omitting `freehand` strokes) with unit tests in `src/features/editor/canvas/lib/canvas-export.test.ts`.
  - Wired **Export Mermaid (.mmd)** and **Copy Mermaid Syntax** into `CanvasControlBar`.
  - Added the subtle Starter chat-history teaser (`Chat history is session-only on Starter. Pro waitlist`) in `AISidebar` opening `WaitlistDialog` (`source="ai_chat_history_teaser"`).
  - Added the two-account interactive E2E checklist in `.agents/context/feature-specs/031-beta-e2e-checklist.md`.
  - Verified: `npx tsc --noEmit` (0 errors), `pnpm lint` (0 errors), `pnpm test` (passing), and `pnpm build` (24/24 routes).

- [x] Free Public Beta MVP — Milestone 2 (`feat/beta-mvp-m2-collab-sharing`):
  - Installed `nodemailer` + `@types/nodemailer` and built the provider-agnostic `sendEmail()` adapter in `src/lib/server/email.ts` (`import 'server-only'`) using Gmail SMTP (graceful skip when env vars are unset), with HTML-escaped project/org invite templates and unit tests in `src/lib/server/email.test.ts`.
  - Wired `sendEmail()` into `POST /api/projects/[projectId]/collaborators` and `POST /api/organizations/invites`, returning `emailSent` + `inviteUrl` and updating `ShareDialog` and `OrgInvitePage` with clear fallback copy-link messaging; documented SMTP env vars in `.env.example`.
  - Added typed `ThreadMetadata` (`{ x, y, resolved }`) to `liveblocks.config.ts`, built `CanvasCommentsOverlay` (`src/features/editor/canvas/components/canvas-comments.tsx`) using `@liveblocks/react-ui` (`Composer`, `Thread`), wired toggle/place/resolved controls into `CanvasControlBar` and `CanvasInner`, and added dark `.bight-lb-popover` theme variables in `src/app/globals.css`.
  - Added `api.specs.getShareableById` in `convex/specs.ts` (+ `convex/specs.test.ts` verifying `PRIVATE` vs `VIEW_ONLY` access), whitelisted `/spec` in `src/proxy.ts`, extracted `SPEC_MARKDOWN_COMPONENTS` to `src/features/editor/ai/lib/markdown-components.tsx`, built `PublicSpecView` (`src/features/editor/ai/components/public-spec-view.tsx`) and `/spec/[specId]` (`src/app/spec/[specId]/page.tsx`), and added **Copy share link** buttons in `AISidebar` and `SpecPreviewDialog`.
  - Verified: `npx convex codegen`, `npx tsc --noEmit` (0 errors), `pnpm lint` (0 errors), 25/25 test files (204/204 tests), and `pnpm build` (24/24 routes including `◐ /spec/[specId]`).

- [x] Free Public Beta MVP — Milestone 1 (`feat/beta-mvp-m1-launch-blockers`):
  - Recorded the full approved 3-milestone roadmap in `.agents/context/feature-specs/030-beta-mvp-roadmap.md`.
  - Added `waitlist` and `feedback` tables in `convex/schema.ts` and public validated mutations `api.beta.joinWaitlist` / `api.beta.submitFeedback` in `convex/beta.ts` (+ `convex/beta.test.ts`), pushed schema/codegen cleanly.
  - Built shared `WaitlistDialog` (`src/components/layouts/waitlist-dialog.tsx`) and replaced dead-end Upgrade CTAs in `PricingSection`, `AISidebar` (usage ring + quota banners), and `ProjectDialogsComponent` Trash dialog (keeping the dialog mounted while the waitlist modal is open).
  - Built shared `FeedbackDialog` (`src/components/layouts/feedback-dialog.tsx`) wired into `BightUserButton` and a new `LandingFooter` (`src/features/landing/components/landing-footer.tsx`).
  - Added public `/privacy` and `/terms` routes (`src/app/(marketing)/privacy/page.tsx`, `src/app/(marketing)/terms/page.tsx`), whitelisted them in `src/proxy.ts`, and linked them from `LandingFooter` and `AuthLayout`.
  - Enforced the AI concurrency soft guard on AI Architect `PromptBar` (`disabled={isSomeoneElseThinking && !isGeneratingDesign}`) and defensively in `useAiArchitectSession` (`handleSendMessage`, `handleGenerateSpec`).
  - Added zero-dependency Sentry envelope error reporting (`src/lib/error-reporting.ts`, `src/lib/error-reporting.test.ts`) wired into `src/app/error.tsx`, `src/app/global-error.tsx`, and 5xx `handleApiError` in `src/lib/server/api-auth.ts`, plus documented `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_DSN` in `.env.example`.
  - Aligned `README.md` and `.agents/context/project-overview.md` with the live Cloudflare Workers AI, Convex, Vercel Blob, and free public beta posture.
  - Verified: `npx tsc --noEmit` (0 errors), `pnpm lint` (0 errors), `pnpm test` (23 files, 200/200 passing), `pnpm build` (23/23 routes built cleanly).

- [x] Sidebar Account Switcher & Unified Chevron System:
  - Moved `BightUserButton` from the `EditorShell` top header to the bottom of `ProjectSidebar` (replacing the duplicate `New Project` button) as a full-width card matching `BightOrgSwitcher` (`variant="sidebar"`, upward `AnchoredPopup`, `matchAnchorWidth`).
  - Standardized disclosure and navigation icons across the app onto Lucide: `ChevronsUpDown` on both `BightOrgSwitcher` and `BightUserButton`, removed `ChevronRight` from Account menu rows, switched `templates-modal.tsx` `ArrowLeft` → `ChevronLeft`, dropped `ArrowRight` from AI starter prompt rows, and replaced Hugeicons `ArrowDown01Icon` with Lucide `ChevronDown` in `prompt-bar.tsx` and `thought-line.tsx`.

- [x] Dashboard Empty-State Header Polish (`project-dashboard.tsx`):
  - Removed the redundant `"0 owned blueprints"` subtitle on the active workspace view (counts remain visible on the `Mine`/`Shared` tabs, and on Archive/Trash views where tabs are hidden).
  - Moved the Grid/List view toggle and Sort dropdown to the left of the `Mine`/`Shared` tablist and hid them when the current list is empty so the tabs stay anchored in place with no layout shift.

- [x] Neutral-Dominant Theme Calibration (rebalanced 60-30-10):
  - Desaturated structural surfaces, borders, muted text, and scrollbar hover states in `src/app/globals.css` (`--bg-surface: #0b0d11`, `--bg-elevated: #12151a`, `--bg-subtle: #1a1e24`, `--border-default: #232830`, `--border-subtle: #323842`, `--text-secondary: #c5c8ce`, `--text-muted: #8b9098`, `--text-faint: #5b6069`) while preserving `#000814` base, `#e5e5e5` primary text, and `#01497c` primary CTAs.
  - Updated default canvas node color pair in `convex/lib/canvasGraph.ts` (`#12151a` / `#323842` / `#e5e5e5`) and `convex/lib/canvasGraph.test.ts`.
  - Replaced overused blue fills/text on secondary UI controls (canvas toolbar active/lock/more/quick-settings buttons, `PropertiesPanel` active controls/rings/sliders, `MiniMap` nodes & mask, snap guides, `AISidebar` user bubbles/banners/markdown headings/code/diff badges/spec cards, `SpecPreviewDialog`, `ProjectDashboard` & `ProjectSidebar` icons/filters/tabs, `ShortcutsDialog`, `SettingsDialogShell`, and landing section eyebrows/radial wells) with crisp neutral treatments so `#01497c` / `#5ba8dc` stays reserved for primary CTAs, links, focus, and transient canvas selection cues.

- [x] Bottom-Left Canvas Toolbar & Quick Canvas Settings (`toolbar.tsx`, `canvas-control-bar.tsx`, `canvas.tsx`):
  - Relocated `CanvasToolbar` from top-center to bottom-left (`bottom-4 left-4`) alongside `CanvasControlBar` inside a unified `flex-wrap-reverse` bottom-left dock (so tools stay anchored at bottom-left, tooltips open upward unclipped via `sm:overflow-visible`, and `PropertiesPanel` reserves vertical clearance).
  - Added a **More** (`MoreHorizontal`) trigger to `CanvasToolbar` opening a viewport-aware `AnchoredPopup` with active quick canvas settings (`Show minimap`, `Snap to grid`, `Center on select`, `Collaborator overlay`, `Shortcut hints`, `Compact toolbar`, `Grid pattern`, `Canvas surface`, and `Default connector`), and streamlined `CanvasControlBar` by removing duplicate `Snap to grid` and `Minimap` toggles.

- [x] Monochromatic Primary & Neutral Theme Migration (`#01497c`, `#000814`, `#e5e5e5`):
  - Replaced legacy cyan (`#00c8d4` / `#7ecbd4`), purple AI accent (`#6457f9` / `#8b82ff`), and charcoal/teal surface tokens in `src/app/globals.css` with a unified dark deep-navy neutral ramp (`#000814` base, `#00050d` shell-deep, `#071224` surface, `#0c1a30` elevated, `#12243f` subtle, `#1c2d45`/`#2c4260` borders), `#e5e5e5` primary text, `#01497c` solid CTA fill (`--primary-foreground: #e5e5e5`, 7.42:1), and `#5ba8dc` accessible text/icon/focus tint (`--accent-primary-text`, 7.73:1 on base), aliasing `--accent-ai` / `--accent-ai-text` for monochromatic UI.
  - Updated `layout.tsx`, Clerk theming, `error.tsx`, UI primitives (`checkbox`, `switch`, `editor-button-styles`, `bight-scroll-area`, `anchored-popup`, `dialog`), `custom-cursor.tsx`, landing components (`hero-background`, `bight-fibers`, `features-bento`, `landing-nav`, `pixel-card`, `pricing-section`), auth components, dashboard components, and editor/canvas components to use the new tokens and enforce 60-30-10 restraint.
  - Updated default canvas node palette pair in `convex/lib/canvasGraph.ts` (`#0c1a30`/`#2c4260`/`#e5e5e5`), added `Primary` (`#5ba8dc`) swatch to `SETTINGS_ACCENT_COLORS`, updated `DEFAULT_APP_SETTINGS.defaultShapeColor` + `canvas-tool-context.tsx`, updated `print-spec.ts` (`#01497c`), `canvas-export.ts` (`#000814`), and `liveblocks.ts` / `liveblocks-auth` cursor defaults.
  - Updated `.agents/context/ui-context.md` to document the new token table and 60-30-10 color hierarchy.

- [x] Cloudflare Workers AI Full Migration (`feat/cloudflare-workers-ai`):
  - Replaced `convex/model/nimCatalog.ts` (+ test) with `convex/model/cloudflareCatalog.ts` (+ test), curating 8 verified function-calling models across `fast` (`@cf/ibm-granite/granite-4.0-h-micro`, `@cf/zai-org/glm-4.7-flash`, `@cf/meta/llama-3.1-8b-instruct-fast`), `smart` (`@cf/meta/llama-4-scout-17b-16e-instruct` default, `@cf/mistralai/mistral-small-3.1-24b-instruct`, `@cf/qwen/qwen3-30b-a3b-fp8`, `@cf/qwen/qwen3.8-27b`), and `spec` (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`).
  - Migrated `convex/aiModels.ts`, `convex/ai.ts`, `convex/model/aiPipeline.ts`, `convex/model/aiToolSchemas.ts` (`CF_CANVAS_TOOLS`), `convex/model/aiTools.ts`, `convex/model/aiOffline.ts`, and `convex/crons.ts` (`sync-cloudflare-free-models`) to `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` hitting `/client/v4/accounts/{accountId}/ai/v1/chat/completions`, preserving all P4 strict Starter plan limits and the 8,500/day global free Neuron circuit breaker.
  - Updated frontend preferences and catalog fallbacks (`src/hooks/use-app-settings.ts` with legacy `nim-*` -> `cf-*` migration, `settings-dialog.tsx`, `ai-catalog.ts`, `ai-helpers.ts`, `use-ai-architect.ts`), replaced `public/logos/nvidia.svg` with `public/logos/cloudflare.svg`, updated `.env.example`, `README.md`, and `.agents/context/architecture-context.md`, and updated all backend/frontend tests.

- [x] Pricing Model & Strict Plan Limits (`feat/plans-and-strict-limits`, pre-Cloudflare Workers AI migration):
  - Added `convex/lib/plans.ts` as single source of truth for `starter` (\$0/mo: 3 active projects, 3 AI designs/day, 1 spec/day, 30K tokens/day, 30s cooldown, `fast` tier only, 1,000-char prompt, 25-node AI cap, 1 tool round, 7-day Trash retention), `pro` (\$19/mo), and `team` (\$49/mo), plus `GLOBAL_FREE_NEURON_BUDGET = 8,500` (out of Cloudflare's 10,000/day free Neuron cap) and `estimateNeuronsFromTokens()`.
  - Added `accountPlans` and `usageQuotas` tables to `convex/schema.ts` and atomic serializable mutations/queries in `convex/usageQuotas.ts` (`getMyQuota`, `setAccountPlan`, `reserveAiRun`, `finalizeAiRun` with failed-run refunds and global free-tier circuit breaker).
  - Enforced active project caps and plan-based Trash retention inside `convex/model/projects.ts` (`createProjectRecord`, `duplicateProjectRecord`, `moveProjectToTrashRecord`, `bulkMoveProjectsToTrash`), wired `reserveAiRun`/`finalizeAiRun`/model-tier locking/`maxToolRounds` into `convex/ai.ts` and `convex/model/aiPipeline.ts` (hard rejecting on limit hit with clear upgrade messages instead of silent offline fallback).
  - Added a compact daily usage meter & upgrade prompt in `AISidebar` / `useAiArchitectSession` (filtering the model picker to allowed tiers), synced `TRASH_RETENTION_TIERS` (`convex/lib/specTemplates.ts`) and landing `PricingSection` cards to `PLAN_CONFIGS`, and added quota/circuit-breaker/refund tests in `convex/backend.test.ts`.

- [x] P2 Performance Optimizations (`perf/p2-ai-preview-and-landing`):
  - **AI Pipeline & `taskRuns` Slimming**: Added optional `status` arg to `internal.taskRuns.insertTaskRun` (`convex/taskRuns.ts`) so `convex/ai.ts` (`generateDesign`, `generateSpec`) parallelizes `verifyMemberAccess`, `getUserIdentity`, and `getActiveModelsInternal` with `Promise.all()`, inserts runs directly in `'running'` status (removing redundant round-trips), and stores lightweight summary metadata in `taskRuns.result` instead of full graph JSON or full Markdown.
  - **Spec Preview & Dashboard Previews**: Deferred `<ReactMarkdown>` rendering in `SpecPreviewDialog` `split` mode via `useDeferredValue(draftContent)` + memoized `<MarkdownPreviewPane />`; memoized `CanvasPreview` with an O(N+E) node lookup `Map`; memoized `ProjectDashboard` `filterList` results to avoid recomputing hidden tabs; and gated `SearchCommandBar`'s `api.templates.list` query on `isOpen`.
  - **Landing Page & Invite APIs**: Paused `BightHeroMascot`'s `requestAnimationFrame` loop when settled (`< 0.002`) or scrolled off-screen (`IntersectionObserver`); added explicit dependency arrays to `PixelCard`'s two dependency-less effects; and returned `sessionClaims` from `getAuthenticatedConvex()` so collaborator and organization invite routes skip duplicate `auth()` calls and parallelize `currentUser()` with Clerk user lookups.

- [x] P1 Performance Optimizations (`perf/p1-canvas-load-and-ui`):
  - **Active Canvas Editing**: Throttled `updateMyPresence({ cursor })` to 40ms in `canvas.tsx`; converted freehand drawing to ref-backed mutation + direct SVG `<path>` attribute updates so `CanvasInner` never re-renders mid-stroke; moved `getCanvasFingerprint` inside the debounced autosave timeout (with `saveStatusRef` guard) in `use-canvas-autosave.ts`; removed pretty-print indentation in `POST /api/canvas/save`; and excluded `selected` from Rough.js path generation in `CanvasNode` and `FrameNode` (applying selection stroke color/width during render).
  - **Editor Initial Load & Blob Caching**: Mounted `LiveblocksProvider` + `RoomProvider` in parallel with Convex `api.projects.getByRoomId` inside `CanvasProvider` so `/api/liveblocks-auth` and WS connection overlap; dynamically imported and mount-gated closed overlays (`AISidebar`, `StarterTemplatesModal`, `ProjectDialogsComponent`) in `WorkspaceShell` and `EditorLayout`; and cached detected Vercel Blob store visibility (`detectedBlobAccess` / `BLOB_ACCESS`) in `src/lib/server/api-auth.ts` to eliminate double round-trips.
  - **Global Cursor, Templates Modal & Notifications**: Removed `keyup` `document.elementFromPoint` forced hit-testing, guarded `data-in-canvas` writes, and replaced per-`mousemove` `getComputedStyle` ancestor walks (plus dead offscreen canvas brightness helpers) in `CustomCursor` with dark-default + `data-cursor-tone="light"` opt-in; removed `<feDropShadow>` SVG filters from `DiagramSvg` nodes and switched `InteractiveTemplatePreview` panning to ref-backed `style.transform` updates; mount-gated `NotificationsPanel` on `notificationsOpen`, reused `EditorShell`'s `notifications.listMine` subscription, and cached `POST /api/notifications/sync` per `userId` in `sessionStorage`.

- [x] P0 Performance Optimizations (`perf/p0-canvas-and-convex`):
  - **Convex N+1, Over-Fetch & Unbounded Scan Fixes**: Added `notifications` composite indexes (`by_recipientEmail_and_readAt`, `by_recipientUserId_and_readAt`) in `convex/schema.ts`, parallelized `listMine` and switched `convex/notifications.ts` unread counting to composite `readAt === undefined` index range scans (never scanning read history, preserving exact unread counts) without the nested `ctx.runQuery` hop. Added `api.projects.listSummary` (preserving `api.projects.list` unchanged) in `convex/projects.ts` / `convex/model/projects.ts`, parallelized independent index lookups, replaced per-project `presence` N+1 queries with a single bounded `by_lastActive` query grouped into a `Map`, passed the pre-fetched `project` through `bulkApplyProjectAction`, switched `ProjectSidebar` and `ProjectDialogsComponent` to `listSummary`, and gated `SearchCommandBar`'s `api.projects.list` query on `isOpen`.
  - **Full-Tree Canvas Re-render Elimination**: Added `EditorRoomReadOnlyContext` / `useEditorRoomReadOnly()` and isolated the volatile Liveblocks `useStorage(readRoomFlowSnapshot, shallow)` subscription and `useCanvasAutosave` loop inside a headless `<EditorRoomStorageBridge />` leaf in `src/features/editor/context/editor-room-context.tsx` (replacing `canvasSnapshot` in context with `getCanvasSnapshot()`). Removed `useNodes()`/`useEdges()` from `WorkspaceShell` in favor of `getCanvasGraph`, added custom equality comparators to `PropertiesPanel` `useStore` selectors (fetching live frame nodes on demand), removed `useCanvasTool()` from `CanvasNode` using CSS `[data-canvas-tool='arrow']` hover rules in `src/app/globals.css`, and replaced bare `useOthers()` calls in `useAiArchitectSession`, `PresenceAvatars` (using `room.getOthers()` on click), and `CollaboratorSelections` (early-returning before `useNodes()` and memoizing `nodeMap`).
  - **Edge Routing O(E³) Fix, Single-Pass Cache & SVG Marker Deduplication**: Replaced the `while (changed)` fixpoint clustering loop in `src/features/editor/canvas/lib/edge-routing.ts` with Union-Find over the sorted sliding window, shared `obstacles` and progressively-indexed `occupiedLabels` (`occupiedLabelCount`) by reference to remove O(E×N) and O(E²) array copying, cached single-pass `resolvedGeometry` on `EdgeRoutePlan` (reused by `CanvasEdge` and `computeGraphEdgeRoutes`), preserved unchanged node object references in `CanvasInner`'s `interactiveNodes`, and moved per-edge `<defs><marker>` tags into a single deduplicated `<CanvasEdgeMarkerDefs />` component in `canvas-edge.tsx` / `canvas.tsx`.

- [x] Landing Page Hero Overhaul (`BightHeroMascot` & `HeroSection`) *[Note: `BightHeroMascot` / `bight-hero-mascot.tsx` was later removed during `rebrand/bight` PR #4; `HeroSection` now displays the `BIGHT` wordmark over `BightFibers`]*:
  - Added `BightHeroMascot` (`src/components/illustrations/bight-hero-mascot.tsx`, exported from `src/components/illustrations/index.ts`) with interactive cursor-tracking eyes, subtle body lean, hover halo, click hop/ripple reaction, and `prefers-reduced-motion` support.
  - Built `HeroSection` (`src/features/landing/components/hero-section.tsx`, exported via `src/features/landing/index.ts`) and wired it into `src/app/(marketing)/page.tsx` with top-centered `BIGHT` heading, centered mascot, and balanced hero description using the app's font layout (`--font-heading`, `--font-sans`) and CSS design tokens.

- [x] Standalone Org Invites, Simplified List View & Borderless Chrome Sweep:
  - Added Convex `orgInvites` table and `convex/orgInvites.ts` (`listForOrg`, `listMinePending`, `getByToken`, `createInvite`, `revokeInvite`, `markAccepted`), plus extended `syncRecipientIdentity` in `convex/notifications.ts` so newly registered invitees automatically bind pending `orgInvites`.
  - Added `POST /api/organizations/invites` and `POST /api/organizations/invites/accept` (using Clerk's `createOrganizationMembership` Backend SDK so invitations work on `*.vercel.app` without a Clerk custom domain), `/invite/[token]` acceptance page (`InviteAcceptView`), public `/invite` route allowance in `src/proxy.ts`, and `redirect_url` preservation across password/email/OAuth flows in `src/features/auth/components/auth-forms.tsx`.
  - Replaced `clerk.openOrganizationProfile()` calls with `useOrganizationModal()` (`src/features/auth/components/org-profile-dialog.tsx`), invoking Clerk's native modal with `customPages` + React `createPortal` for the custom **Invite** tab (`OrgInvitePage`) and `__experimental_startPath: '/invite'`, hiding Clerk's built-in Invite button and Invitations tab via `globals.css`/`appearance`, adding an **Invite members** shortcut in `BightOrgSwitcher`, and wiring `BightOrgSwitcher` & `NotificationsPanel` to accept Convex org invites.
  - Redesigned `ProjectListView` in `src/features/dashboard/components/project-dashboard.tsx` to a flat, borderless layout with hover-revealed row backgrounds, hover-revealed bulk checkboxes, and standalone action icons; removed borders/outlines and boxed icon wrappers across custom UI chrome (`user-button.tsx`, `org-switcher.tsx`, `org-dialogs.tsx`, `anchored-popup.tsx`, `dialog.tsx`, `project-dialogs.tsx`, `share-dialog.tsx`, `templates-modal.tsx`, `search-command-bar.tsx`, `project-sidebar.tsx`, `notifications-panel.tsx`, `auth-forms.tsx`, `layout.tsx`, and editor panels).

- [x] Settings Menu Split & UI Upgrade (`BightUserButton`, `BightWorkspaceSettingsDialog`, `BightAccountDialog`, `settings-shell.tsx`):
  - Separated Bight workspace preferences (`src/features/auth/components/bight-workspace-settings-dialog.tsx`: `Canvas`, `Collaboration`, `AI Architect`, `Exports & data`) from Clerk identity and security (`src/features/auth/components/bight-account-dialog.tsx`: `Profile & sign-in`, `Security & devices`) behind a shared token-native modal layout (`src/features/auth/components/settings-shell.tsx`).
  - Upgraded the opening popover menu in `src/features/auth/components/bight-user-button.tsx` with categorized `Bight` and `Account` sections, concise microcopy, framed icons, keyboard arrow navigation, and direct deep links into each dedicated pop-up.
  - Pruned unwired preference toggles (`soundEffects`, `aiAutoFormat`, `aiStreamResponse`) from the UI, surfaced `autoPanOnSelect` (`Center on select`), and replaced raw hexes and `rounded-full` toggles with Bight design tokens and shadcn `<Switch />`.

- [x] UI/UX Fixes, Spec Editor, Invite Notifications & Project Lifecycle (`feat/ui-ux-fixes-and-lifecycle`):
  - **Canvas Arrow Connecting & Detaching**: Unified `CanvasNode` interactive ports onto `*-source` handles (`ConnectionMode.Loose`) while keeping `*-target` handles non-blocking for legacy edge compatibility, added `BightConnectionLine` + port-snapped `arrowDrag` preview (replacing messy bounding boxes), added visual endpoint anchors on `CanvasEdge`, and wired `onReconnectStart` / `onReconnect` / `onReconnectEnd` so either edge endpoint can be detached and dropped onto another handle, node body (optimal handle), or empty canvas (undoable detach/remove).
  - **Specs Tab, GFM Preview & In-App Editor**: Removed the top Generator card and duplicate loading spinner; replaced with a single generating row and a bottom `PromptBar` dock supporting custom instructions and a Spec Template picker (`SPEC_TEMPLATES`: `Full Architecture`, `API & Data Contracts`, `Security & Threat Model`, `Infra & Deployment`, `Architecture Decision`) in place of the model picker. Redesigned spec cards cleanly, installed `remark-gfm`, and created `SpecPreviewDialog` with aligned GFM Markdown rendering and an in-app **Edit / Split / Preview** Markdown editor (`PATCH /api/specs/[specId]` + `api.specs.update`).
  - **Share Dialog & Notifications**: Removed the duplicate `Close` footer button in `ShareDialog`; added `recipientUserId` resolution and `organization_invited` notifications (`POST /api/projects/[projectId]/collaborators`, `POST /api/organizations/notify`, `POST /api/notifications/sync`, `convex/notifications.ts`) plus inline `Accept & Join` actions in `NotificationsPanel` so collaborator and organization invites deliver reliably even when Clerk JWTs omit `email`.
  - **Dashboard Grid/List, Archive, Trash (7-Day Retention), Pinning & Tags**: Redesigned `ProjectCard` and `ProjectListView` with design-system tokens and always-visible actions (removing hover-only `ArrowUpRight`, hidden `...` triggers, and `CanvasPreview` hover zoom); separated `ARCHIVED` projects into a dedicated Archive view; implemented 7-day soft-delete Trash (`moveToTrash`, `restoreFromTrash`, `purgeExpiredTrash` hourly cron, and `TRASH_RETENTION_TIERS` upgrade preview modal for 30d Pro / 90d Team packs); added `duplicate`, clickable Pin toggles (`pinFirst` preserved in search), and an interactive **Manage Tags** dialog (`api.projects.updateTags`).

- [x] NVIDIA NIM Frontend UI & Full Mistral Removal (Phase 2 — Frontend):
  - Migrated `AiModelPreference` in `src/hooks/use-app-settings.ts` and `src/features/auth/components/bight-account-dialog.tsx` to `nim-smart`, `nim-fast`, and `nim-spec`.
  - Updated `src/features/editor/ai/lib/ai-catalog.ts` (`NIM_FALLBACK_MODELS`), `src/features/editor/ai/lib/ai-helpers.ts` (`resolveAiDefaults` matching live catalog tiers), `src/features/editor/ai/hooks/use-ai-architect.ts` (subscribing to `api.aiModels.listActiveModels`), `src/features/editor/ai/components/ai-sidebar.tsx`, and `src/features/editor/ai/components/prompt-bar.tsx` (`modelOverride` preserving reactive default resolution).
  - Replaced `public/logos/mistral.svg` with `public/logos/nvidia.svg`, updated `src/features/landing/components/built-with-marquee.tsx` and `README.md`, and removed all remaining legacy Mistral aliases and test strings.

- [x] NVIDIA NIM Backend & Daily Free-Endpoint Sync (Phase 1 — Backend):
  - Added `aiModels` table (`by_modelId`, `by_active_and_priority` indexes) and extended `taskRuns` with optional `model`, `effort`, and `usage` (`promptTokens`, `completionTokens`, `totalTokens`) in `convex/schema.ts` and `convex/taskRuns.ts` to prepare for future per-account rate limiting and billing.
  - Created `convex/model/nimCatalog.ts` and `convex/aiModels.ts` with `CURATED_NIM_MODELS`, non-LLM filtering (`isExcludedNimModelId`), live endpoint probing (`probeNimToolEndpoint`), `upsertCatalog`, `getActiveModelsInternal`, `listActiveModels`, and a 24-hour Convex cron (`sync-nim-free-models` in `convex/crons.ts`).
  - Migrated `convex/model/aiToolSchemas.ts` (`NIM_CANVAS_TOOLS`, effort-gated `enableThinking` for `High`/`Extra`/`Max`), `convex/model/aiTools.ts`, `convex/model/aiOffline.ts` (`NVIDIA_API_KEY`), `convex/model/aiPipeline.ts` (`createNvidiaNimLlmAdapter`, `parseNvidiaNimChatResponse`, `stripThinkingTags`, `chat_template_kwargs` fallback retry, `toolChoice: 'any' -> 'required'`, token usage aggregation, legacy alias compatibility), and `convex/ai.ts` (`NVIDIA_API_KEY`, active model resolution, usage recording).
  - Updated `.env.example`, `.agents/context/architecture-context.md`, and backend unit tests (`convex/model/nimCatalog.test.ts`, `convex/model/aiPipeline.test.ts`, `convex/model/aiTools.test.ts`, `convex/backend.test.ts`); frontend UI migration (`AISidebar`, `use-app-settings.ts`, `BightAccountDialog`, `BuiltWithMarquee`) deferred to Phase 2 per user request.

- [x] Second-Pass Deepening & Post-AI-Harness Unification (`refactor/deepen-ai-canvas-shared`):
  - Unified cross-tier canvas domain primitives, palette hex resolution, default shape sizes, opacity scaling, alignment, distribution, tiered layer z-index ordering, frame enclosure/fitting, de-overlapping, and Kahn layered topological auto-layout in `convex/lib/canvasGraph.ts` (re-exported by `src/lib/canvas/types.ts` and consumed by both `convex/model/aiTools.ts` and `src/features/editor/canvas/lib/canvas-actions.ts`), cutting ~1,300+ lines of duplicated code across `convex/model/aiTools.ts` and `src/features/editor/canvas/lib/canvas-actions.ts`, with tests in `convex/lib/canvasGraph.test.ts`.
  - Split Mistral tool JSON schemas & system prompts into `convex/model/aiToolSchemas.ts`, modularized `executeCanvasToolCall` into per-tool handlers in `convex/model/aiTools.ts`, and aligned offline node deletion in `convex/model/aiOffline.ts` through `executeCanvasToolCall`.
  - Deepened the client AI session seam: moved catalogs into `src/features/editor/ai/lib/ai-catalog.ts`, pure session helpers (`resolveAiDefaults`, `enrichPromptWithAttachments`, `buildAiHistoryPayload`, `resolveSurfaceViewportCenter`) into `src/features/editor/ai/lib/ai-helpers.ts`, state/spec/presence orchestration into `useAiArchitectSession` (`src/features/editor/ai/hooks/use-ai-architect.ts`), slimmed `ai-sidebar.tsx` from 1,311 LOC to ~490 LOC, aligned spec delete visibility with owner permissions, and forwarded `model`/`effort` in `POST /api/ai/spec`.
  - Consolidated inspector color/style/edge patching and selection classification into `src/features/editor/canvas/lib/canvas-commands.ts` (fixing locked-node protection across color/style inspector edits), extracted `buildFreehandNodeFromPoints`, `resolveDragScreenBounds`, and `findNodeAtFlowPosition` from `canvas.tsx` into `canvas-actions.ts`, and deduplicated node Shift/auto-edit effects into `src/features/editor/canvas/hooks/use-node-interaction.ts`.
  - Consolidated Clerk org claim parsing & email validation into `convex/lib/claims.ts`, eliminated the double DB/auth lookup in `convex/projects.ts` (`verifyMemberAccess`), standardized all `convex/projects.ts` handlers behind `convex/model/projects.ts`, unified `SETTINGS_ACCENT_COLORS` and `formatRelativeTime`, and pruned unused lint imports.

- [x] AI Architect Canvas Harness Optimization (`feat/ai-architect-harness`):
  - Upgraded `convex/model/aiTools.ts` to full canvas parity (`src/lib/canvas/types.ts` & `src/features/editor/canvas/*`): added `'frame'` shape support (`frameNode`, negative `zIndex: -10` tier, `dashed` border, `encloseIds` deterministic bounding-box wrapping), full node styling (`fillStyle`, `roughness`, `roundness`, `strokeWidth`, `strokeColor` palette sync on `update_nodes`, `textAlign`, `width`/`height` resizing updating both `style` and top-level React Flow dimensions, tiered `layer` ordering), fixed the `opacity` `[0.1..1]` vs `[10..100]` percentage bug via `normalizeOpacity`, added locked-node protection in `update_nodes`/`auto_layout` + documented `respectLocked` in `remove_nodes`, symmetric collision avoidance and `viewportCenter` anchoring in `add_nodes`/`annotate_canvas`, optimal handle auto-resolution (`resolveOptimalHandlesForNodes`), full edge parity (`dot` arrowheads, `lineType`, `animated` flow, `strokeColor` palette/hex resolution, `strokeWidth`, `reverse`/self-loop-guarded rewire in `update_edges`), and upgraded `auto_layout` with size-aware centered topological layers, subset anchor preservation, frame re-fitting, static-node exclusion in global `align`/`distribute`, while keeping the 9-tool schema compact (`ARCHITECT_SYSTEM_PROMPT` < 1500 chars, `COMPACT_SPEC_SYSTEM_PROMPT` < 900 chars).
  - Upgraded `convex/model/aiPipeline.ts` and `convex/model/aiOffline.ts` with selection/viewport context forwarding (`selectedNodeIds`, `selectedEdgeIds`, `viewportCenter` wired into tool execution and offline additions), self-healing multi-round tool retry (`MAX_TOOL_ROUNDS = 3` triggering on any failed tool call in a round with duplicate-batch guard), unified JSON fallback via `executeCanvasToolCall`, offline `/layout`/`/frame`/selection support, and cleaner offline spec filtering (`freehand` omitted, `frame` listed as logical boundaries).
  - Wired `selectedNodeIds`, `selectedEdgeIds`, and canvas-surface `viewportCenter` through `convex/ai.ts`, `src/app/api/ai/design/route.ts`, and `src/features/editor/ai/components/ai-sidebar.tsx` (with `/frame` command, lean `prepareGraphForAi` preserving `width`/`height`, default-normalized `computeArchitectureDiffs`, selection-aware placeholder, and smart `shouldRefitViewportAfterAi` preserving zoom/pan on style edits and deletions), and fixed `reconcileLiveEdge` in `src/features/editor/lib/room-flow-storage.ts` to delete `markerEnd` when `arrowType === 'none'`.
  - Expanded unit tests across `convex/model/aiTools.test.ts`, `convex/model/aiPipeline.test.ts`, `src/features/editor/ai/lib/ai-helpers.test.ts`, and `src/features/editor/lib/room-flow-storage.test.ts`.

- [x] Unified Dashboard Project Collection & Room Creation (`refactor/deepen-room-flow-storage`, Candidate #6):
  - Added `sortProjects`, `selectProjectCollection`, and `ProjectSortOrder` in `src/lib/search/search-engine.ts`, replacing divergent filtering/sorting in `ProjectDashboard` and `ProjectSidebar` so both support inline search operators (`status:`, `tag:`, `#`, `pinned:`) and consistent sorting.
  - Added `createRoomId` in `src/lib/utils.ts`, unifying client project creation (`src/hooks/use-project-actions.ts`) and `POST /api/projects` (`src/app/api/projects/route.ts`) onto canonical `room-*` IDs, with unit tests in `src/lib/search/search-engine.test.ts`.

- [x] Collapsed Canvas Command & Shortcut Dispatch (`refactor/deepen-room-flow-storage`, Candidate #4):
  - Created headless `src/features/editor/canvas/lib/canvas-commands.ts` owning `CanvasStoreAdapter`, `buildStyledCanvasNode`, `duplicateSelection`, `deleteUnlockedSelection`, `selectAllElements`, `clearSelection`, `reorderSelectionLayer`, `fitFrameSelection`, `selectFrameContents`, `nudgeSelection`, typed label-edit helpers (`requestEditNodeLabel`/`subscribeEditNodeLabel`, `requestEditEdgeLabel`/`subscribeEditEdgeLabel`), and unified `dispatchCanvasShortcut`.
  - Fixed duplicated-edge deselection inconsistency in `properties-panel.tsx`, fixed locked-node deletion guard in `properties-panel.tsx`, eliminated the `Escape` listener race between `canvas-tool-context.tsx` and `canvas.tsx`, and deleted shallow `src/features/editor/canvas/hooks/use-keyboard-shortcuts.ts`.
  - Added `src/features/editor/canvas/lib/canvas-commands.test.ts` covering node creation, edge deselection on duplicate, locked-node deletion protection, and unified shortcut dispatch.

- [x] Unified Canonical Canvas Snapshot & Template Contract (`refactor/deepen-room-flow-storage`, Candidate #5):
  - Added canonical `toCanvasSnapshot(nodes, edges)` in `convex/lib/canvasSnapshot.ts`, enforcing strict `canvasSnapshotValidator` typing on `convex/projects.ts` (`saveCanvas`, removing `v.any()`) and replacing duplicate snapshot projections in `convex/model/projects.ts`, `src/app/api/canvas/save/route.ts` (fixing the `#171b22` hex fallback color bug to `'default'`), and `src/features/editor/canvas/hooks/use-canvas-autosave.ts`, while removing unused `toTemplateSnapshot` from `src/lib/templates.ts`.
  - Consolidated duplicate `Snapshot` interfaces in `src/features/dashboard/components/canvas-preview.tsx` and `src/lib/search/search-engine.ts` onto `CanvasSnapshot` from `convex/lib/canvasSnapshot.ts`, added `'frame'` support (`frameNode`, `420x280`) to `convex/model/aiTools.ts`, and added `convex/lib/canvasSnapshot.test.ts`.

- [x] Deepened AI Design & Spec Pipeline Behind Model Ports (`refactor/deepen-room-flow-storage`, Candidate #3):
  - Extracted pure offline synthesis (`generateOfflineArchitecture`, `generateOfflineSpecMarkdown`, `extractSpecTitle`) to `convex/model/aiOffline.ts` and orchestration + port contracts (`LlmChatPort`, `SpecUploadPort`, `createMistralLlmAdapter`, `runDesignPipeline`, `runSpecPipeline`, `resolveMistralModel`) to `convex/model/aiPipeline.ts`, slimming `convex/ai.ts` from 1,619 LOC to ~180 LOC.
  - Added `useAppSettings` model alias support (`ministral-14b`, `ministral-8b`, `codestral`) in `MODEL_ALIASES`, wired `useAppSettings` (`aiModel`, `aiDetailLevel`) into `AISidebar` `PromptBar` defaults, fixed the stale `'Mistral Small'` fallback label, and removed the ignored `siteUrl` payload field.
  - Pruned 6 dead legacy exports from `src/features/editor/ai/lib/ai-helpers.ts` and added 8 pipeline unit tests in `convex/model/aiPipeline.test.ts` covering tool-call isolation, JSON fallback, chat-only replies, model fallback retries, and spec upload fallback.

- [x] Consolidated Server Gatekeeper & Route Preconditions (`refactor/deepen-room-flow-storage`, Candidate #2):
  - Deleted dead `src/lib/server/convex.ts`; unified Clerk claim extraction (`extractClerkClaims`, supporting both standard `org_id`/`org_role` and Clerk v2 compact `o.id`/`o.rol`) across `src/lib/server/api-auth.ts`, `src/lib/server/project-access.ts`, and `src/app/api/liveblocks-auth/route.ts`.
  - Consolidated duplicated route preconditions into `resolveWritableRoomProject` and `requireWritableProject` in `src/lib/server/project-access.ts` across `api/ai/design`, `api/ai/spec`, `api/canvas/save`, and `api/specs/upload`, and eliminated the redundant `projects.getById` round-trip in `api/projects/[projectId]/specs/[specId]/download`.
  - Made `getCurrentUserIdentity` and `checkProjectAccess` adapter-injectable and replaced mock-literal tests in `src/lib/server/project-access.test.ts` and `src/app/api/liveblocks-auth/route.test.ts` with real production code coverage.
  - Added `resolveReadableProject` and `requireProjectReader` to `convex/lib/access.ts`, extracted project domain logic into `convex/model/projects.ts`, and slimmed `convex/projects.ts`, `convex/specs.ts`, and `convex/taskRuns.ts` to thin entrypoints.

- [x] Deepened Editor Room Flow Storage & Autosave (`refactor/deepen-room-flow-storage`, Candidate #1):
  - Consolidated 3x duplicated Liveblocks `flow` CRDT serialization, hydration, template replacement, concurrent-edit diff reconciliation, and diff-clearing logic from `canvas.tsx`, `workspace-shell.tsx`, and `ai-sidebar.tsx` into one deep module `src/features/editor/lib/room-flow-storage.ts`, eliminating silent style-field drops (`fillStyle`, `roughness`, `roundness`, `strokeWidth`, `textAlign`, `seed`, `opacity`) during AI reconciliation and recursively sanitizing nested JSON values.
  - Created `EditorRoomProvider` / `useEditorRoom` (`src/features/editor/context/editor-room-context.tsx`) mounted inside `CanvasProvider`, reducing 4 redundant `api.projects.getByRoomId` subscriptions across `CanvasProvider`, `WorkspaceShell`, `Canvas`, and `CanvasInner` to 1 and owning autosave (`useCanvasAutosave`) at the room seam.
  - Deleted shallow pass-through contexts `src/features/editor/canvas/context/save-context.tsx` and `src/features/editor/canvas/context/canvas-context.tsx`, migrating all consumers (`toolbar.tsx`, `properties-panel.tsx`, `nodes/*.tsx`, `canvas-edge.tsx`, `workspace-shell.tsx`, `canvas.tsx`) to `useEditorRoom()`.
  - Added 7 in-memory `@liveblocks/client` CRDT tests in `src/features/editor/lib/room-flow-storage.test.ts` plus snapshot projection and serialized save-queue tests in `src/features/editor/canvas/hooks/use-canvas-autosave.test.ts` (14 test files, 154/154 tests passing, `tsc --noEmit` 0 errors, `eslint .` 0 errors).

- [x] Reorganized repository into a scalable `src/` + vertical-feature structure and automated architectural enforcement:
  - Moved application code into `src/` (`src/app/` with `(auth)`, `(marketing)`, `(workspace)` route groups, `src/components/`, `src/features/` for `auth`, `landing`, `dashboard`, `editor/canvas`, `editor/ai`, `src/hooks/`, `src/lib/`, `src/providers/`, `src/types/`, `src/test/`).
  - Colocated feature-scoped hooks, contexts, utilities, and `*.test.ts(x)` unit tests inside their owning feature slices (`src/features/editor/canvas/`, `src/features/editor/ai/`) and beside shared `src/lib/` & `src/hooks/` modules.
  - Promoted cross-feature UI primitives (`editor-button`, `editor-button-styles`, `anchored-popup`, `bight-scroll-area`) to `src/components/ui/`, shared layouts (`custom-cursor`, `empty-state-illustration`) to `src/components/layouts/`, and shared canvas domain types (`src/lib/canvas/types.ts`) to keep `shared -> features -> app` unidirectional.
  - Hardened server isolation via `server-only` (`import 'server-only'`) across `src/lib/server/*`.
  - Separated Convex pure domain logic into `convex/model/aiTools.ts` (+ colocated `convex/model/aiTools.test.ts`).
  - Configured `tsconfig.json` (`@/convex/*` and `@/*`), `vitest.config.mjs`, `components.json`, `AGENTS.md`, and `eslint.config.mjs` (`eslint-plugin-check-file` + `eslint-plugin-boundaries` + `no-restricted-imports`).

- [x] Fixed Vercel production build failure on `/_not-found`: extracted server-safe button style helpers (`editorButtonClass`, cva variants, tone/size types) into `components/editor/editor-button-styles.ts`, kept the interactive `EditorButton` in `editor-button.tsx`, and repointed all class-helper imports. Full `next build` now prerenders all 16 routes.

- [x] Fixed AI Architect failures on free Mistral accounts: restricted `convex/ai.ts` to free-mode models (Mistral Small 4 via `mistral-small-latest`, Magistral Small 1.2 via `magistral-small-latest`), made Magistral Small the spec-generation primary with Small 4 retry, added HTTP 404 to the Mistral fallback statuses, updated the AI sidebar model picker, the AI Architect settings preference (default `mistral-small`), and the settings test.

- [x] Redesigned the account settings experience: clarified category names, aligned the navigation shell with the app's dark token system, expanded the dialog for readable settings content, and made category navigation adapt to narrow screens. Existing settings, Clerk actions, and local preference persistence remain wired as before.

- [x] Added persistent editor notifications: recipient-email scoped Convex storage and APIs, notifications for collaborator invitations and AI task outcomes, unread count, mark-read actions, and a right-side header drawer.
- [x] Moved project grid/list and sort controls from the editor header into the dashboard workspace toolbar beside the project collection tabs.
- [x] Shortened user-facing copy across landing, editor, AI, account, sharing, and error states; added hover details to controls where extra context helps.
- [x] Standardized editor action icons: removed decorative icons beside clear labels, made compact header/spec actions icon-only, and added accessible names and hover labels to icon-only controls.
- [x] Enabled Clerk Frontend API proxy handling on `/__clerk` in `proxy.ts` and documented the production client proxy URL required for the production domain.

- [x] Implemented Canvas Autosave & State Recovery with Vercel Blob & Convex (21-canvas-autosave.md):
  - Installed `@vercel/blob` for artifact storage.
  - Implemented `saveCanvas` mutation and `getCanvasUrl` query in `convex/projects.ts` with strict project membership authorization checks.
  - Created Next.js API route `/api/canvas/save` handling authenticated serialization and upload of canvas JSON to Vercel Blob (`canvas/{projectId}.json`).
  - Created `useCanvasAutosave` hook (`hooks/use-canvas-autosave.ts`) with debounced auto-sync (2.5s) and structural fingerprint change detection.
  - Implemented state rehydration on editor mount if the Liveblocks room is empty (0 nodes and 0 edges), avoiding overwrites when active collaboration exists.
  - Built `SaveProvider` context (`components/editor/canvas/save-context.tsx`) and `SaveStatusIndicator` in `WorkspaceShell` showing saving, saved, unsaved, and error states with manual save support.
- [x] Implemented AI Workspace Sidebar Shell (20-ai-sidebar-shell.md):
  - Extracted AI workspace sidebar into dedicated `AISidebar` component (`components/editor/ai-sidebar.tsx`).
  - Preserved floating slide-over drawer layout with smooth transition, backdrop blur, and dark technical workspace styling.
  - Built header with Bot icon badge, `AI Workspace` title, subtitle, and close action.
  - Integrated shadcn `Tabs` with `AI Architect` and `Specs` views.
  - Implemented `AI Architect` tab featuring:
    - Empty state with bot icon, description, and 3 starter prompt pills (`Design an e-commerce backend`, `Create a chat app architecture`, `Build a CI/CD pipeline`).
    - Right-aligned user bubbles (`bg-accent-primary-dim border-accent-primary/40`) and left-aligned assistant bubbles (`bg-bg-elevated border-border-default`).
    - Auto-resizing textarea (`72px` min to `160px` max), `Enter` submission, and `Shift+Enter` multi-line editing.
    - Interactive mock responses to verify live message appending and scrolling.
  - Implemented `Specs` tab featuring:
    - `Generate Spec` action button with animated loading state.
    - Structured Markdown preview spec card with metadata badges.
    - Disabled download action ready for backend binding.
  - Integrated `AISidebar` in `WorkspaceShell` with top navbar toggle and clean open/close state.
- [x] Implemented Live Presence Avatars and Multi-User Cursors (19-presence-avatars-cursors.md):
  - Configured shared `Presence` and `UserMeta` types and registered global `Liveblocks` interface in `liveblocks.config.ts`.
  - Updated `RoomProvider` initial presence to `{ cursor: null, thinking: false }`.
  - Built `PresenceAvatars` component in `components/editor/canvas/presence-avatars.tsx` rendering up to 5 collaborator avatars in an overlapping stack with profile pictures or initials, `+N` overflow chip, subtle ring styling, dynamic divider, and Clerk `UserButton` for the active user.
  - Built `LiveCursors` component in `components/editor/canvas/live-cursors.tsx` rendering colored SVG pointers and name badges for all active collaborators, mapped from canvas flow coordinates via `useViewport()`.
  - Integrated `onMouseMove` and `onMouseLeave` in `components/editor/canvas/canvas.tsx` broadcasting cursor coordinates via `useUpdateMyPresence()`.
  - Preserved existing editor home navbar without global modification.
- [x] Implemented Starter System Design Templates Library (18-starter-templates.md):
  - Created `components/editor/starter-templates.ts` defining `CanvasTemplate` and 4 curated architecture blueprints (Microservices E-Commerce, Event-Driven Analytics, Serverless Web App, CI/CD Pipeline) using valid shapes, colors, handles, and arrowheads.
  - Built `StarterTemplatesModal` with responsive SVG diagram previews, search and category filtering, and confirmation prompt before canvas overwrite.
  - Integrated template loader with Liveblocks CRDT storage (`useMutation`) and ReactFlow `fitView()`.
  - Added "Templates" button to the top editor navbar in `WorkspaceShell.tsx`.
- [x] Implemented Canvas Ergonomics (17-canvas-ergonomics.md.md):
  - Created `useKeyboardShortcuts` hook handling zoom (`+`, `-`) and history (`Cmd/Ctrl+Z`, `Cmd/Ctrl+Shift+Z`, `Cmd/Ctrl+Y`) with editable element guard.
  - Added bottom-left floating `CanvasControlBar` with animated zoom in/out/fit view and Liveblocks history undo/redo buttons.
  - Dynamically disabled and visually dimmed history buttons when `!canUndo` / `!canRedo`.
- [x] Implemented advanced edge behavior and custom rendering (16-edge-behavior.md):
  - Added handles on all four sides of nodes with hover fade-in.
  - Created custom `CanvasEdge` with right-angle routing and arrowhead.
  - Implemented inline label editing with `EdgeLabelRenderer`.
  - Added visual pill badges for labels and faint hints for unlabeled edges.
  - Updated collaborative data flow and Convex snapshot to include edge and node labels.
- [x] Implemented Node Color Toolbar (15-node-color-toolbar.md):
  - Added floating color toolbar for selected nodes.
  - Implemented predefined background/text color pairs.
  - Ensured seamless sync with collaborative canvas state.
- [x] Fixed runtime crash in `CanvasInner` due to null nodes/edges.
- [x] Addressed Code Review Findings & Feature Inconsistencies:
  - Fixed security vulnerability in `updateSnapshot` mutation by adding project membership verification.
  - Fixed potential race condition in `WorkspaceShell` presence cleanup.
  - Standardized error reporting in `useProjectActions` to use `toast.error` instead of `alert`.
  - Fixed `getToken({ template: "convex" })` in `lib/project-access.ts` ensuring authenticated Liveblocks room checks.
  - Secured `CanvasProvider` by replacing `publicApiKey` with `authEndpoint="/api/liveblocks-auth"`.
  - Added `.index("by_roomId", ["roomId"])` in `convex/schema.ts` and optimized `getByRoomId` query.
  - Added distinct handle IDs (`id="top-target"`, etc.) across all 4 sides of `CanvasNode`.
  - Attached default arrowhead `MarkerType.ArrowClosed` on edge creation in `canvas.tsx`.
  - Rendered interactive tag filter chips in `ProjectDashboard`.

- [x] Implemented AI Architecture Generation & Spec Generation Pipelines (Phase 2 & 3):
  - Added `@google/genai` (Google Gemini 2.5 Flash) and `react-markdown` dependencies.
  - Extended Convex schema with `taskRuns` table (for tracking durable AI workflows and real-time statuses) and `specs` table (with `by_projectId` index).
  - Strongly typed `canvasSnapshot` in Convex schema replacing loose `v.any()`.
  - Created `convex/ai.ts` background action module running in Node.js runtime:
    - `generateDesign`: Prompt-to-graph synthesis validating output against canvas shapes, colors, and coordinates, saving durable task runs.
    - `generateSpec`: Canvas graph synthesis into detailed Markdown technical specification documents with executive overview, component analysis, data flows, infrastructure, and security sections.
  - Created `convex/taskRuns.ts` containing internal mutations and reactive queries (`getTaskRun`, `getLatestTaskRun`, `getTaskRunsByProject`).
  - Created `convex/specs.ts` containing queries and mutations (`listByProject`, `getById`, `remove`) with strict project authorization checks.
  - Implemented `/api/specs/upload` API route persisting Markdown specs to Vercel Blob at `specs/{projectId}/{specId}.md` with development fallback.
  - Implemented `/api/specs/[specId]` route for authenticated spec streaming and download.
  - Rewrote `AISidebar` (`components/editor/ai-sidebar.tsx`) to directly drive real AI actions:
    - Wired `AI Architect` tab to `api.ai.generateDesign` with live user/assistant messages, loading states, error handling, and Liveblocks CRDT mapping (`applyGeneratedArchitecture`) plus `fitView()`.
    - Wired `Specs` tab to `api.ai.generateSpec` with dynamic node count check, reactive spec listing, Markdown preview dialog with syntax styling, copy to clipboard, direct download, and delete.
  - Passed `projectId` from `WorkspaceShell` to `AISidebar`.
  - Fixed cascade deletion in `projects.remove` mutation to cleanly purge collaborators, favorites, presence, task runs, and specs.
  - Fixed deduplication of owned vs shared projects in `projects.list`.
  - Fixed `ConvexHttpClient` per-request auth pattern in `app/api/projects/[projectId]/collaborators/route.ts`.
  - Removed unused import in `app/editor/page.tsx` and updated docs (`code-standards.md`, `architecture-context.md`).

- [x] Migrated AI Backend to Mistral AI:
  - Replaced `@google/genai` with `@mistralai/mistralai`.
  - Updated `convex/ai.ts` to use Mistral SDK with `mistral-small-latest` (using JSON mode for graph generation) and `mistral-large-latest` (for technical spec drafting).
  - Updated `MISTRAL_API_KEY` configuration and UI error hints in `components/editor/ai-sidebar.tsx`.
  - Updated architecture context documentation.

- [x] Multi-Turn AI Architecture Refinement on Existing Canvas Graphs:
  - Extended `convex/ai.ts` `generateDesign` action with `currentNodes`, `currentEdges`, and `history` arguments.
  - Implemented `REFINEMENT_SYSTEM_PROMPT` tailored for modifying, extending, or refactoring existing canvas graphs while preserving unchanged component IDs, shapes, colors, and coordinates.
  - Built `lib/ai-helpers.ts` utilities: `formatCurrentGraphForPrompt`, `formatConversationHistory`, and `transformAiGraphToCanvas` with `summary` delta reporting.
  - Upgraded `AISidebar` with in-place Liveblocks CRDT reconciliation (patching existing `LiveObject`s by ID instead of clearing maps), preserving live collaborator selection and cursors.
  - Enhanced AI sidebar chat UI with contextual indicators, `REFINEMENT_PROMPTS` suggestions on active canvases, and "Refined Graph" message badges.
  - Added comprehensive unit test suites in `test/ai-helpers.test.ts` (50 total unit tests across starter templates, canvas autosave, and AI generation pipeline).
- [x] Full Codebase Audit, Verification & Bug Fixes:
  - Verified 100% test pass rate across all 3 test files (50/50 unit tests passing in Vitest).
  - Verified strict TypeScript compilation with zero errors across the entire repository (`tsc --noEmit`).
  - Verified Next.js 16 (Turbopack) production build (`next build`) compiling all static pages and dynamic routes with zero errors.
  - Fixed Next.js 16 `proxy.ts` middleware redirect bug blocking unauthenticated Convex background actions from invoking `/api/specs/upload` and ensuring API routes return 401 JSON rather than 307 HTML redirects.
  - Fixed spec download mechanism in `components/editor/ai-sidebar.tsx` to route through `/api/specs/[specId]?url=...` with `Content-Disposition: attachment`, overcoming browser cross-origin download restrictions on remote Vercel Blob URLs.
  - Removed obsolete/dead server file `lib/projects-server.ts`.
  - Cleaned up unused imports in `components/editor/access-denied.tsx` and `components/editor/ai-sidebar.tsx`.
  - Type-safe cleanup of `internal.crons.prunePresence` in `convex/crons.ts`.
  - Aligned `README.md` feature matrix and tech stack to accurately document live implementations.
- [x] Implemented Technical Spec PDF & Print Export:
  - Built `lib/print-spec.ts` generating standalone formatted documents with A4 pagination, header metadata, clean white background, table styling, code formatting, and automatic trigger of native print / Save as PDF dialog.
  - Added "PDF / Print" action in `components/editor/ai-sidebar.tsx` spec preview modal.
  - Added unit test suite in `test/print-spec.test.ts` verifying isolated iframe rendering, style generation, and SSR window safety.
- [x] Implemented Visual Architecture Diffs on Canvas:
  - Implemented `computeArchitectureDiffs` in `lib/ai-helpers.ts` comparing incoming nodes with existing canvas state to tag `added` and `modified` components.
  - Enhanced `CanvasNode` (`components/editor/canvas/nodes/canvas-node.tsx`) with animated status badges (`+ New` in brand cyan glow, `Updated` in AI purple glow) and ring highlight outlines.
  - Integrated in-place Liveblocks CRDT diff tagging with automatic 12-second fade-out via `clearDiffFlags` mutation.
  - Added comprehensive unit tests in `test/ai-helpers.test.ts` verifying diff computation (57 total tests passing).

- [x] Implemented Read-Only Public Architecture Sharing Links & Access Denied Guards:
  - Extended Convex schema (`convex/schema.ts`) with `publicAccess: v.optional(v.union(v.literal('PRIVATE'), v.literal('VIEW_ONLY')))`.
  - Added `setPublicAccess` mutation in `convex/projects.ts` allowing project owners to toggle public sharing.
  - Enhanced `getByRoomId` in `convex/projects.ts` resolving fine-grained `role` (`owner` | `editor` | `viewer`) and `isReadOnly` flags across authenticated members, public viewers, and unauthenticated guests.
  - Enhanced `getCanvasUrl` and `specs` queries (`listByProject`, `getById`) to support public read-only viewers.
  - Updated `lib/project-access.ts` to allow anonymous/guest access checking for public rooms.
  - Updated `/api/liveblocks-auth` to issue `session.allow(roomId, session.READ_ACCESS)` for read-only rooms and `FULL_ACCESS` for editors.
  - Integrated `<AccessDenied />` in `CanvasProvider` and `WorkspaceShell` when projects are missing or inaccessible, preventing unauthorized Liveblocks connections.
  - Built `CanvasContextProvider` (`components/editor/canvas/canvas-context.tsx`) broadcasting `isReadOnly` state to all canvas subcomponents.
  - Updated `ShareDialog` (`components/editor/share-dialog.tsx`) with a dedicated "Public Link Sharing" card, accessible `Switch` toggle (`components/ui/switch.tsx`), permission indicator pills, and copy link action.
  - Adapted `WorkspaceShell`:
    - Shows "View Only" badge in header next to project title.
    - Displays disabled "View Only" indicator in place of Save trigger.
    - Hides "Templates" button to prevent canvas overwrites.
  - Adapted `Canvas`:
    - Disables node dragging, connection creation, drop actions, and keyboard deletion when `isReadOnly`.
    - Hides `ShapePanel` and disables undo/redo controls in `CanvasControlBar`.
    - Disables `useCanvasAutosave` in read-only mode to prevent unnecessary network overhead.
  - Adapted `AISidebar`:
    - Displays prominent read-only notification banner.
    - Disables architecture generation/refinement inputs and starter prompts.
    - Disables spec generation and delete actions while preserving Markdown preview, copy, download, and PDF/print export.
- [x] Real-Time Performance Audit & Optimization for Large Canvas Graphs (100+ Nodes):
  - Memoized `CanvasNode` (`components/editor/canvas/nodes/canvas-node.tsx`) with `React.memo` preventing cascading re-renders across 100+ nodes on single-node movements.
  - Memoized `CanvasEdge` (`components/editor/canvas/edges/canvas-edge.tsx`) with `React.memo`.
  - Memoized `LiveCursors` (`components/editor/canvas/live-cursors.tsx`) with `React.memo` avoiding unnecessary repaints during multi-user collaboration.
  - Configured `onlyRenderVisibleElements={true}` on `ReactFlow` in `components/editor/canvas/canvas.tsx` for dynamic viewport element culling.
  - Configured `minZoom={0.05}` and `maxZoom={2}` for smooth high-scale canvas pan/zoom across complex system diagrams.
  - Added comprehensive test suite in `test/public-access.test.ts` (65 / 65 unit tests passing across 5 test suites).

- [x] Resolved Liveblocks Client Auth Timeout & Convex AI Offline Fallback:
  - **Liveblocks Auth Timeout Elimination**:
    - Replaced blocking remote Clerk `currentUser()` API call in `/api/liveblocks-auth` with zero-network JWT claims decoding via `auth()`.
    - Added 3500ms timeout guard (`Promise.race`) in `lib/project-access.ts` on Convex `getByRoomId` queries to prevent hanging auth requests.
    - Added 1200ms non-blocking fallback race for `currentUser()` only if claims lack display names, completely eliminating the 10-second `AUTH_TIMEOUT` error.
  - **Convex AI Generation Graceful Offline Fallback (`convex/ai.ts`)**:
    - Handled missing `MISTRAL_API_KEY` without unhandled server crashes by synthesizing full-featured, structured architectures based on prompt intent (AI/Agentic, E-Commerce, Streaming/Analytics, Serverless, DevOps, Chat, General Microservices).
    - Added offline refinement support to intelligently add or remove components while preserving existing node coordinates and IDs.
    - Added offline specification generator producing comprehensive technical specification markdown from canvas graph nodes and connections.
    - Updated `/api/specs/upload` and `/api/specs/[specId]` to encode and decode spec markdown as self-contained data URIs (`data:text/markdown;charset=utf-8,...`), guaranteeing instant preview and download in local development when Vercel Blob tokens are absent.
    - Added unit test suite in `test/project-access-and-specs.test.ts` (69 / 69 unit tests passing across 6 test suites).
    - Verified strict TypeScript compilation (0 errors) and successful Next.js 16 (Turbopack) production build.

- [x] Backend Architecture Hardening, REST API Completion & Testing (`feat/backend-architecture-and-testing`):
  - Added missing Convex indexes in `convex/schema.ts` (`favorites.by_projectId`, `presence.by_projectId_and_userId`, `taskRuns.by_projectId_and_type`) to eliminate table scans and `.filter()` queries.
  - Extracted shared Convex access-control, email normalization, and cascade-deletion helpers in `convex/lib/access.ts`.
  - Enforced authentication and project membership checks across `convex/ai.ts` (`generateDesign`, `generateSpec`), `convex/taskRuns.ts` (`getTaskRun`, `getLatestTaskRun`, `getTaskRunsByProject`), `convex/projects.ts` (`getCollaborators`, `togglePin`, `bulkDelete` cascade delete), and `convex/presence.ts` (`setPresence`, `getActiveProjects`).
  - Normalized AI-generated edge handles in `convex/ai.ts` to match `CanvasNode` handle IDs (`*-source` / `*-target`) and forwarded `x-internal-secret` for `/api/specs/upload`.
  - Created `lib/api-auth.ts` with standardized Clerk/Convex auth resolution, JSON body parsing, SSRF-safe artifact URL validation, and HTTP status error mapping (`400`/`401`/`403`/`404`/`409`).
  - Completed and secured REST API routes in `app/api/`:
    - `GET /api/health`
    - `GET/POST /api/projects` and `GET/PATCH/DELETE /api/projects/[projectId]`
    - `GET/POST/DELETE /api/projects/[projectId]/collaborators` (batched Clerk user lookup)
    - `GET/POST /api/canvas/save` (write-access check + JSON rehydration)
    - `POST /api/ai/design`, `POST /api/ai/spec`, `GET /api/task-runs/[taskRunId]`
    - `GET /api/projects/[projectId]/specs` and `GET /api/projects/[projectId]/specs/[specId]/download`
    - `POST /api/specs/upload` and `GET/DELETE /api/specs/[specId]` (SSRF guard)
  - Added `convex/backend.test.ts` (`convex-test`), `test/api-routes.test.ts`, live runner `scripts/test-backend.mjs` (`pnpm test:api`), and Postman collection/environment in `postman/`.
- [x] Wired Optional Clerk Organizations into Backend (`convex/` & `app/api/`):
  - Added optional `orgId` field and `by_orgId` index to `projects` in `convex/schema.ts`.
  - Added `extractOrgContext` (supporting `org_id`/`org_role`, `orgId`/`orgRole`, and Clerk v2 compact `o.id`/`o.rol` claims) and `canManageProject` in `convex/lib/access.ts`.
  - Updated `resolveProjectAccess` and `requireProjectOwner` so personal projects remain scoped to `ownerId` + email collaborators while organization projects grant org members `editor` access and creator / `org:admin` management permissions.
  - Scoped `projects.list` and `projects.create` by active Clerk organization (`orgId`) vs personal profile (`null`), and updated `bulkUpdateStatus`, `bulkDelete`, and `specs.remove` to support organization admins.
  - Exposed `orgId` and `orgRole` in `lib/api-auth.ts` and `POST /api/projects`, aligned server token resolution (`resolveConvexToken` across `lib/api-auth.ts`, `lib/project-access.ts`, and `/api/liveblocks-auth`) with Clerk's native Convex integration (`sessionClaims.aud === 'convex'`), and added unit/Convex tests for personal vs organization isolation and role boundaries.

## Historical Phase 2 Log

*Superseded by Phase 3 above; retained for step-by-step history.*

### Phase 2 Goal

- Advanced Canvas Export (PNG / SVG diagram export) and Interactive Canvas enhancements.

### Phase 2 Steps

- UI & Landing Page Overhaul:
  - [x] Step 1: Added public `/` landing page placeholder with centered `Bight` heading (`app/page.tsx`) and whitelisted `/` in `proxy.ts`.
  - [x] Step 2: Downloaded `GoogleSansFlex-Variable.woff2` into `app/fonts/` and configured `next/font/local` across `app/layout.tsx` and `app/globals.css`.
  - [x] Step 3 & 4: Configure React Bits registry (`@react-bits`) in `components.json` / shadcn MCP and install needed animated components.
  - [x] Step 5: Align Clerk UI layout and styling with app design system.
  - [x] Step 6: Integrated React Bits `PillNav` (`components/pill-nav.tsx`) and `LandingNav` (`components/landing/landing-nav.tsx`) centered at the bottom of `/` with section links (`Overview` → `#overview`, `Canvas` → `#canvas`, `Specs` → `#specs`, `Pricing` → `#pricing`) and an auth-aware separate CTA button.
  - [x] Step 7: Integrated React Bits `BightFibers` (`components/bight-fibers.tsx`) and `HeroBackground` (`components/landing/hero-background.tsx`) as the interactive WebGL hero background on `/` with brand color tokens and pause control.
  - [x] Step 8: Added global `CustomCursor` (`components/custom-cursor.tsx`, `app/globals.css`, `app/layout.tsx`) matching `ankitsahu.indevs.in` across the entire app.
  - [x] Step 9: Integrated React Bits `PixelCard` (`components/pixel-card.tsx`) and built a clean Bento Features Showcase (`components/landing/features-bento.tsx`) with 3D beveled Lucide icon sockets, ambient blur-gradient asset slots, and scrollspy navigation (`#hero`, `#canvas`, `#specs`).
  - [x] Step 10: Updated Bento & Pricing sections (`components/landing/features-bento.tsx`, `components/landing/pricing-section.tsx`, `components/pixel-card.tsx`) with 3D specular surfaces, raised 3D icon sockets (`Sparkles`, `Rocket`, `Users`), 3D tactile CTA buttons, tighter copywriting, and zero unsolicited pills.
  - [x] Step 11: Fixed `LandingNav` active-dot scroll-spy (replaced `-45%` midpoint `IntersectionObserver` with deterministic viewport scroll-spy + smooth-scroll click lock, plus `scroll-mt-8` on section targets), integrated the `Get Started` / `Open Studio` CTA directly inside `PillNav` (`action` slot with synchronized intro animation and exact `44px` vertical alignment), and merged `feat/ui-foundation-and-clerk` into `feat/backend-architecture-and-testing`.
  - [x] Step 12: Replaced `CustomCursor` (`components/custom-cursor.tsx`) with the provided component implementation and removed the duplicate `.custom-cursor` / `.has-custom-cursor` styles from `app/globals.css`.
  - [x] Step 13: Added `BuiltWithMarquee` (`components/landing/built-with-marquee.tsx`) above `PricingSection` on `/` using the 9 SVG logos in `public/logos/` with zero headings/text, edge-fade `mask-image`, compositor `translate3d` loop, hover pause, and `prefers-reduced-motion: no-preference` opt-in.
  - [x] Step 14: Created `EditorButton` (`components/editor/editor-button.tsx`) and updated all `/editor` controls (`editor-home`, `editor-navbar`, `project-dashboard`, `project-sidebar`, `project-dialogs`, `share-dialog`, `workspace-shell`, `starter-templates-modal`, `ai-sidebar`, `shape-panel`, `canvas-control-bar`, `access-denied`) to the 3D specular tactile button styling from the landing page.
  - [x] Step 15: Redesigned `/editor` and `/editor/[roomId]` workspace shell (`components/editor/editor-shell.tsx`, `project-sidebar.tsx`, `editor-layout.tsx`, `workspace-shell.tsx`) with a deep dark cyan-navy outer frame (`--bg-shell`, `--bg-shell-deep`), rounded `rounded-3xl` main work box, page-adaptive upper quick-action bar (hamburger toggle, location breadcrumb, centered search / `Ctrl+K` quick project switcher, contextual actions, AI sidebar switch, and Clerk `UserButton`), and smooth-animating left sidebar housing Clerk `<OrganizationSwitcher />` at the top and projects at the bottom.
  - [x] Step 16: Fixed sidebar Projects vertical fill and refreshed app-wide UI copywriting across landing, auth, empty states, loading states, dialogs, error screens, and `AISidebar` in a warm, human, Discord-inspired voice.
  - [x] Step 17: Toned down excessive cyan/blue usage across `--bg-shell`, `EditorButton`, sidebar, and dashboard cards using deeper navy-slate and muted teal shades, removed unnecessary borders on search/view/sort/org containers, and replaced the native HTML `<select>` sort dropdown in `EditorLayout` with a custom `@base-ui/react/select` floating menu.
  - [x] Step 18: Added global UI select protection (`user-select: none` on `body`, preserving `user-select: text` on inputs, textareas, code, and `[data-selectable="true"]` spec previews) and built the Cosmos-style frontend search engine & anchored popover (`lib/search-engine.ts`, `components/editor/search-command-bar.tsx`) with multi-field fuzzy/typo scoring, inline operators (`status:`, `color:`, `shape:`, `tag:`, `#`), layer color swatches, visual quick cards, in-canvas node jump (`fitView`), starter blueprint search, Raycast-style quick actions, and unit tests in `test/search-engine.test.ts`.
  - [x] Step 19: Recreated all Clerk UI components (`BightUserButton`, `BightAccountDialog`, `BightOrgSwitcher`, `BightCreateOrgDialog`, `BightOrgProfileDialog`, `BightSignIn`, `BightSignUp` in `components/clerk/`) using Clerk v7 headless hooks (`useSignIn`, `useSignUp`, `useUser`, `useOrganization`, `useOrganizationList`, `useClerk`, `HandleSSOCallback`) and wired them into `app/sign-in`, `app/sign-up`, `EditorShell`, `PresenceAvatars`, and `ProjectSidebar` to match Bight's dark navy-slate and muted teal 3D design system.
  - [x] Step 20: Unified all pop-up menus, dropdowns, and dialogs (`components/editor/anchored-popup.tsx`, `components/ui/dialog.tsx`, `BightUserButton`, `BightOrgSwitcher`, `SearchCommandBar`, `EditorLayout` sort menu, `ProjectDashboard` card menu, `ProjectSidebar` row menu, `ProjectDialogsComponent`, `ShareDialog`, `StarterTemplatesModal`, `AISidebar` spec preview, `NodeColorToolbar`) with consistent `#0e141c/95` surface styling, viewport-clamped `createPortal` positioning (preventing clipping inside `overflow-hidden` cards/sidebars), and fixed `sm:max-w-sm` width clamping so modal layouts expand to their intended widths cleanly.
  - [x] Step 21: Refined `/sign-in` and `/sign-up` (`components/auth/auth-layout.tsx`, `components/clerk/bight-clerk-shared.tsx`, `components/clerk/bight-auth-forms.tsx`) by removing side info panels and card subtitles, fixing the Google OAuth icon colors, making one-time code option minimal without icons, splitting Sign-In into Email/Username -> Password or One-Time Code, splitting Sign-Up into Email -> Password + Confirm Password with live strength meter -> Username & Name, and adding Last Used authentication strategy detection.
  - [x] Step 22: Redesigned the main projects space (`components/editor/project-dashboard.tsx`, `components/editor/project-dashboard/canvas-preview.tsx`) to match the `#0e141c` dark-navy and muted teal 3D UI with a workspace header, 3D segmented tab switcher, miniature board banners in `ProjectCard`, unified `ProjectListView`, active `sortBy` support, loading skeletons, and tailored empty/filter states.
  - [x] Step 23: Implemented Excalidraw-Style Collaborative Canvas Tools & Inspection:
    - Extended `types/canvas.ts` with `CANVAS_TOOLS` (`select`, `hand`, `rectangle`, `diamond`, `circle`, `pill`, `cylinder`, `hexagon`, `text`, `arrow`, `freehand`, `eraser`), `text` and `freehand` shapes, extended styling properties (`fontSize`, `textAlign`, `borderStyle`, `opacity`, `locked`), and edge styles (`lineStyle`, `lineType`, `arrowType`, `strokeColor`).
    - Created `CanvasToolProvider` and `useCanvasTool` (`components/editor/canvas/canvas-tool-context.tsx`) with hotkey bindings (`V`, `H`, `R`, `D`, `O`, `P`, `C`, `X`, `T`, `A`, `F`, `E`, `Esc`).
    - Built floating left vertical `CanvasToolbar` (`components/editor/canvas/toolbar.tsx`) with tactile tool buttons, tooltips, hotkeys, and view-only guard.
    - Built dedicated `TextNode` (`components/editor/canvas/nodes/text-node.tsx`) with transparent background, auto-focus editing, font sizing, and text alignment.
    - Built dedicated `FreehandNode` (`components/editor/canvas/nodes/freehand-node.tsx`) with SVG smooth path brush strokes and stroke styling.
    - Built floating `PropertiesPanel` (`components/editor/canvas/properties-panel.tsx`) replacing the old node color toolbar, supporting colors, shape picker, border styles (solid/dashed/dotted/none), typography, opacity slider, lock/unlock, and edge line/arrow styles.
    - Built custom right-click `ContextMenu` (`components/editor/canvas/context-menu.tsx`) for canvas pane, nodes, and edges (Duplicate, Bring to Front, Send to Back, Lock, Delete, Select All).
    - Upgraded `CanvasNode` (`components/editor/canvas/nodes/canvas-node.tsx`) with border styles, opacity, lock guards, and memoized rendering.
    - Upgraded `CanvasEdge` (`components/editor/canvas/edges/canvas-edge.tsx`) with dynamic line styles (solid, dashed, dotted), custom SVG marker arrowheads (arrow, open, both, none), and inline label editing.
    - Built `lib/canvas-export.ts` with `html-to-image` for high-DPI PNG and SVG canvas diagram export and wired "Export" button into `WorkspaceShell`.
    - Added full unit test coverage in `test/canvas-tools.test.ts` (93/93 tests passing across 10 test suites, 0 TypeScript errors).
  - [x] Step 24: Replaced hardcoded starter templates with 14 database-backed use-case template files:
    - Created 14 validated, collision-free JSON blueprint files in `templates/` covering `Microservices`, `SaaS & Enterprise`, `AI & ML`, `Data & Analytics`, `Cloud Native`, `Real-Time`, `FinTech`, `DevOps & Security`, and `Media & Streaming`.
    - Added `templates` table (`by_slug`, `by_category`, `by_order` indexes) and `templateSlug` on `projects` in `convex/schema.ts`, `convex/lib/templateValidators.ts`, `convex/templates.ts` (`list`, `getBySlug`, `upsertBatch`), and `convex/http.ts` (`POST /api/templates/sync`).
    - Built `lib/templates.ts` validation/overlap utilities and `scripts/upload-templates.mjs` (`pnpm templates:upload`), syncing all 14 templates to the Convex database.
    - Removed hardcoded `components/editor/starter-templates.ts` and wired `StarterTemplatesModal`, `SearchCommandBar`, `EditorLayout`, `ProjectDashboard`, `ProjectDialogsComponent`, `useProjectActions`, `WorkspaceShell`, and `CanvasInner` to load templates directly from Convex and support both in-editor apply and dashboard create-from-template flows.
    - Refined `StarterTemplatesModal` & `BightScrollArea`: removed subtitle one-liner, added right-aligned main-nav-style expandable search bar (`Ctrl+K` / `/` expanding full modal width), custom dark `@base-ui/react/scroll-area` scrollbars (`BightScrollArea`), 3D recessed depth thumbnails with SVG drop shadows & curved edges, and an in-modal interactive pan/zoom Preview view replacing node counts and button icons.
  - [x] Step 25: App-wide Settings Center, Collaborator Cursor Avatars & Liveblocks Auth Fix:
    - Resolved Liveblocks 403 authorization issue by enhancing `resolveProjectAccess()` in `convex/lib/access.ts` to recognize owner identity across both token identifier and subject formats, and accepting verified identity claims from Next.js server route `/api/liveblocks-auth` via `CONVEX_INTERNAL_SECRET`.
    - Removed redundant user avatar docked in canvas top-right in `components/editor/canvas/presence-avatars.tsx` (delegating personal account controls to the top navbar `BightUserButton`).
    - Created `hooks/use-app-settings.ts` with reactive localStorage persistence and window event broadcasting across collaboration cursors, canvas grid/theme, AI reasoning engines, export fidelity, and audio preferences.
    - Wired collaborator profile picture avatars and names directly into live canvas cursor pointers (`components/editor/canvas/live-cursors.tsx`), dynamically toggleable in settings.
    - Wired canvas grid snapping (`snapToGrid={settings.snapToGrid}`), grid styles (`dots`, `lines`, `crosses`, `none`), canvas themes (`obsidian`, `blueprint`, `midnight`), and minimap visibility into `components/editor/canvas/canvas.tsx`.
    - Redesigned `BightAccountDialog` (`components/clerk/bight-account-dialog.tsx`) into a 2-column sidebar settings dialog with Profile, Security & Devices, Canvas & Collaboration, AI Architect, Export & Assets, and Preferences & Audio.
    - Updated `BightUserButton` (`components/clerk/bight-user-button.tsx`) with instant navigation shortcuts to Settings categories.
    - Added unit test suite in `test/app-settings.test.ts` (125/125 tests passing across 11 test suites with 0 TypeScript compiler warnings).
  - [x] Step 26: Fixed Next.js 16 `cacheComponents` blocking-route prerender errors and Clerk `createRouteMatcher` deprecation warning:
    - Removed top-level `await auth()` from `app/page.tsx` and moved client-side auth state resolution into `PricingSection` via `useAuth()` (matching `LandingNav`), allowing `/` to prerender as a static shell.
    - Wrapped `<BightSignIn />`, `<BightSignUp />`, and `EditorRoomContent` (`app/sign-in/[[...sign-in]]/page.tsx`, `app/sign-up/[[...sign-up]]/page.tsx`, `app/editor/[roomId]/page.tsx`) in `<Suspense>` boundaries for Partial Prerendering (`cacheComponents: true`).
    - Replaced deprecated `createRouteMatcher` in `proxy.ts` with explicit regex pathname matching.
  - [x] Step 27: Organized and wired the complete animated Bight geometric arc SVG illustration suite (`components/illustrations/`):
    - Created `components/illustrations/` with barrel export `index.ts` containing `BightEmptyState`, `BightAccessDenied`, `BightEmptyShared`, `BightEmptySearch`, `BightEmptySpecs`, `BightArchitectIdle`, `BightThinking`, `BightLockedRoom`, `BightErrorTripped`, `BightNotFound`, `BightConnecting` (`BightLoadingCanvas`), `BightShieldBlocked`, `BightNoCollaborators`, and `BightEmptyCanvas`.
    - Wired `BightEmptyState`, `BightEmptyShared`, `BightEmptySearch`, and `BightEmptySpecs` into `EmptyStateIllustration` (`components/editor/empty-state-illustration.tsx`), `EditorHome`, `SearchCommandBar`, and `StarterTemplatesModal`.
    - Wired `BightArchitectIdle` and `BightThinking` into `AISidebar` (architect empty state, AI generation bubble, and collaborator-thinking banner).
    - Wired `BightLockedRoom` into `AccessDenied`, `BightErrorTripped` and `BightShieldBlocked` into `app/error.tsx`, and added `app/not-found.tsx` with `BightNotFound`.
    - Wired `BightConnecting` into `CanvasProvider` and `Canvas` loading states, `BightNoCollaborators` into `ShareDialog`, and `BightEmptyCanvas` into `Canvas` for 0-node rooms.
  - [x] Step 28: Upgraded AI Architect with Mistral Canvas Tools, Compact Context Window & React Bits UI:
    - Created `convex/lib/aiTools.ts` defining 9 Mistral function-calling canvas tools (`set_architecture`, `add_nodes`, `update_nodes`, `remove_nodes`, `connect_nodes`, `update_edges`, `remove_edges`, `annotate_canvas`, `auto_layout`), deterministic tool execution, effort-based token budgets (`Low` to `Max`), compact graph DSL serialization (`serializeGraphCompact`, ~70% fewer tokens than JSON), and ultra-compact system prompts (`ARCHITECT_SYSTEM_PROMPT`, `COMPACT_SPEC_SYSTEM_PROMPT`).
    - Wired `convex/ai.ts` (`generateDesign`, `generateSpec`) to Mistral tool calling, model selection (`mistral-small-latest`, `mistral-medium-latest`, `mistral-large-latest`), effort levels, and compressed 4-turn history.
    - Integrated React Bits `<PromptBar />`, `<StatusMark />`, and `<ThoughtLine />` into `components/editor/ai/` and redesigned `AISidebar` (`components/editor/ai-sidebar.tsx`) with `@` context sources, `/` commands, file brief attachment, live thinking trace, tool-step status marks, diff badges, and model/effort controls.
    - Added unit tests in `test/ai-tools.test.ts` (129/129 tests passing across 12 test suites, 0 TypeScript errors).
  - [x] Step 29: UI/UX Fixes, Edge Reconnection, Specs Composer & Editor, Invite Notifications, Archive/Trash Lifecycle, and Bight Branding:
    - Upgraded canvas edge UX (`canvas-node.tsx`, `canvas-edge.tsx`, `canvas.tsx`, `globals.css`, `edge-routing.ts`, `edge-routing-context.tsx`) with `ConnectionMode.Loose`, port-snapped drag preview, draggable endpoint anchors, `onReconnectStart`/`onReconnect`/`onReconnectEnd` supporting edge detaching/reconnecting anywhere, and a graph-wide mathematical edge router (flat-face port distribution, parallel/bidirectional lane separation, corridor bend channel de-conflicting, obstacle bypass, and collision-free label placement).
    - Overhauled Specs workflow (`ai-sidebar.tsx`, `prompt-bar.tsx`, `spec-preview-dialog.tsx`, `convex/lib/specTemplates.ts`, `convex/specs.ts`, `/api/specs/[specId]`): single generation loading state, clean spec cards, bottom Specs composer with custom instructions + Templates picker, GFM Markdown preview (`remark-gfm`), and in-app Preview/Edit/Split Markdown editor.
    - Fixed `ShareDialog` duplicate Close button and fixed collaborator + organization invite notifications (`convex/notifications.ts`, `convex/projects.ts`, `/api/projects/[projectId]/collaborators`, `/api/organizations/notify`, `/api/notifications/sync`) using Clerk `recipientUserId` fallback matching and inline org-invite acceptance in `NotificationsPanel`.
    - Redesigned dashboard/editor Grid & List views (`editor-layout.tsx`, `canvas-preview.tsx`, `project-sidebar.tsx`, `project-dashboard.tsx`, `project-dialogs.tsx`, `use-project-actions.ts`), removed hover-only action buttons, added Archive and Trash views (7-day auto-purge cron `purgeExpiredTrash`, restore, duplicate, retention tier comparison), fixed Pinning & Tags management, and replaced user-facing `NVIDIA NIM` strings with `Bight`.
    - Removed unnecessary outlines and nested borders across UI primitives, dashboard cards/lists/banners, AI specs cards & preview/editor panes, dialogs, and canvas property tiles while keeping borders on form inputs, active selections, floating overlays, and diagram shapes.
  - [x] Step 30: Rebuilt Settings Experience & Native Clerk Profile Integration:
    - Removed custom Clerk profile/security and organization management UIs (`bight-account-dialog.tsx` deleted; `BightOrgProfileDialog` removed from `bight-org-dialogs.tsx`) and wired `BightUserButton` and `BightOrgSwitcher` directly to Clerk's built-in `clerk.openUserProfile()` and `clerk.openOrganizationProfile()` modals while keeping `BightCreateOrgDialog` for workspace creation.
    - Rebuilt `settings-shell.tsx` and `bight-workspace-settings-dialog.tsx` from scratch with borderless dark surfaces (`bg-[#0d1219]`, `bg-[#101720]`, `bg-white/[0.03]` groups), concise one-line labels, 3 focused tabs (`Canvas`, `Collaboration & AI`, `Exports & Data`), moved `Shortcut hints` and `Compact toolbar` under `Canvas`, and consolidated `Reset defaults` to a single sidebar footer action.
    - Simplified `BightUserButton` (`bight-user-button.tsx`) dropdown menu to borderless rows: `Settings`, `Manage account`, active organization settings link, and `Sign out`.

## Next Up

- Interactive multi-user end-to-end verification.
- Advanced export options (PNG/SVG canvas export alongside Markdown/PDF specs).
- **Future Idea (Deferred):** Custom user/organization shape library — let users and organizations upload custom SVG/shape icons (e.g., custom databases, cloud icons) scoped per organization or personal user account.

## Open Questions

- None.

## Architecture Decisions

- Switched from Prisma/PostgreSQL to Convex as the backend.
- Using Convex actions (with Node runtime) for AI generation workflows instead of external Trigger.dev.
- Using Cloudflare Workers AI (`https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/v1/chat/completions`) via Convex actions (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`), backed by a daily-verified `aiModels` catalog of tool-calling and spec-writing models, strict per-account quotas (`accountPlans` + `usageQuotas`), and an 8,500/10,000 global free-tier Neuron circuit breaker.
- Using Vercel Blob for large canvas JSON and Markdown spec storage, with metadata in Convex.
- Track postmortems, bugs, and edge-case lessons in `context/lessons-learned.md`.

## Session Notes

- Theme is strict dark-only.
- Components are managed via shadcn CLI.
- **Critical**: Avoid running recursive terminal commands (e.g., `grep -r`, `find .`) that may timeout or take excessively long. Use targeted commands on specific directories or files first.
