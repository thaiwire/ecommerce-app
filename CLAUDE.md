# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server with Turbopack at http://localhost:3000
npm run build    # Production build (also uses Turbopack)
npm run start    # Start production server
npm run lint     # Run ESLint
```

No test framework is configured yet.

## Architecture

**Next.js 15 App Router** project using TypeScript, React 19, and Tailwind CSS 4.

- All source code lives under `src/`
- `src/app/` — App Router pages and layouts (file-based routing)
- Path alias `@/*` → `src/*` is configured in tsconfig

**Database:** MySQL2 (`mysql2` package) is installed but not yet connected. No ORM is set up. Raw SQL or a future ORM layer should be wired through a connection module (e.g., `src/lib/db.ts`).

**Styling:** Tailwind CSS 4 via PostCSS (`@tailwindcss/postcss`). No component library is installed.

**State management:** Not yet configured — choose based on complexity (Zustand for simple cart state, or React Context for minimal needs).

**Auth:** No authentication library is installed yet.

## Environment

No `.env.example` exists. When adding database connectivity, create one documenting required vars (e.g., `DATABASE_URL` or individual `DB_HOST`/`DB_USER`/`DB_PASS`/`DB_NAME`).
