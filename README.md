# EDISurvey

Google Forms-style survey builder for **Lao** users. Built with **Next.js 15 App Router**, **TypeScript**, **PrimeReact**, **PrimeFlex**, **Zustand**, and **react-hook-form + Zod**.

## Features

- **Form Builder** (`/forms/new`, `/forms/[id]/edit`) — drag-free reorder, 8 question types, normalized Zustand store.
- **Form Responder** (`/f/[id]`) — public, schema-driven render, RHF + Zod validation.
- **Analytics** (`/forms/[id]/responses`, `/analytics`) — aggregate distributions and text answers.
- **Lao-first typography** — `Noto Sans Lao` body + `Phetsarath` headings, cascading into PrimeReact widgets.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Architecture

```
src/
├── app/                # Next.js App Router (routes only)
├── modules/            # Feature modules: form-builder, form-responder, analytics
├── components/         # Shared UI (Topbar, etc.)
├── services/           # Data layer (in-memory mock DB)
├── lib/                # Utilities (i18n, toast)
└── types/              # Discriminated-union form/response/user types
```

## Conventions

- Absolute imports via `@/*`.
- Server Components fetch via `services/*.service.ts`; Client Components only at interactive leaves.
- Zod schemas in `modules/form-builder/schemas/` are the **single source of truth** for builder, responder, and API validation.
- `Question` is a TypeScript discriminated union — adding a new field type requires updating: union, Zod schema, builder editor, responder renderer.

## Replacing the mock DB

The in-memory store lives in `src/services/db/client.ts`. Swap it for Prisma/Drizzle/Supabase by reimplementing `formsService` and `responsesService` interfaces.
