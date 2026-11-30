# 005. Next.js and TypeScript for the server, the API and the website

**Status:** accepted · **Decided:** 3 October 2026, with the first prototype (`351d2e5`)

## Context

Vaultwise needs an API for the phone app, a website (first the whole prototype, later the reviewer console and the sign-in and policy pages) and server-side rules. Two students had to build and understand all of it.

## Decision

Use **Next.js** (version 16 today) with **TypeScript** throughout: API routes in `src/app/api/v1/**/route.ts`, pages in `src/app/`, business rules in `src/lib/`. **zod** checks every request body. The website uses React 19 and Tailwind CSS 4. Next.js builds with **Turbopack**, its default bundler, for development and for the production build.

## Alternatives considered

| Option | Why not |
|---|---|
| A separate API (Express or similar) plus a React website | Two projects and two deployments to keep in step, for the same result. |
| A Python or Java backend | A second language beside the phone app's TypeScript; types couldn't be shared. |
| webpack instead of Turbopack | Still available (`next dev --webpack`), but slower to rebuild; Turbopack is Next.js 16's default. |

## Consequences

- **Good:** one language and one codebase for the API, the website and the console, in the same language as the phone app; the server-side routes come built in.
- **Cost:** Next.js changes quickly between versions; `AGENTS.md` warns that APIs and conventions differ from older versions, and points to the docs bundled in `node_modules/next/dist/docs/`.

## Where it lives

`src/app/` (pages and `api/v1` routes), `src/lib/` (rules), `next.config.ts` (security headers), `src/instrumentation.ts` (start-up checks).

## Related

[architecture.md](../architecture.md), [reference/api.md](../reference/api.md), [006](006-phone-first-with-expo.md).
