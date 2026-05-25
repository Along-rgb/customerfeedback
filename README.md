# EDL Survey System

Google Forms-style survey platform for **Lao Electricite du Laos (EDL)**. Built with **Next.js 15 App Router**, **TypeScript**, **PrimeReact**, **Zustand**, and **react-hook-form + Zod**.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5+ |
| UI Library | PrimeReact 10 + PrimeFlex + PrimeIcons |
| State | Zustand |
| Forms | react-hook-form + Zod |
| Charts | Chart.js |
| Fonts | Noto Sans Lao, Noto Sans Lao Looped, Phetsarath |

## Features

- **Form Builder** (`/forms`, `/forms/new`) — Create surveys with sections and questions
- **Public Survey** (`/f/[id]`) — Public-facing survey submission form
- **Analytics Dashboard** (`/analytics`) — Response aggregation and reporting
- **User Management** (`/analytics/settings/users`) — RBAC user administration
- **RBAC** — Role-based access control with 3 tiers: SUPER_ADMIN, REGION_ADMIN, PROVINCE_ADMIN
- **Geography** — Region → Province → District → Village cascading dropdowns
- **API Proxy** — Next.js API routes proxy to backend `/v1/*` endpoints

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your API base URL

# 3. Run dev server
npm run dev
```

Open <http://localhost:3000>.

## Environment Variables

```bash
# .env.local — NEVER commit this file
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/v1
```

## Project Structure

```
src/
├── app/                           # Next.js App Router
│   ├── (public)/                  # Public routes (survey form)
│   ├── analytics/                 # Analytics & admin pages
│   │   ├── All/                   # All responses (SUPER_ADMIN)
│   │   ├── settings/              # Settings dropdown pages
│   │   │   ├── page.tsx           # Settings dashboard
│   │   │   ├── users/             # User management (4 tabs)
│   │   │   ├── surveys/           # Survey management
│   │   │   └── customer-types/    # Customer type management
│   │   ├── reports/               # Reports page
│   │   └── export/                # Data export
│   ├── forms/                     # Form builder
│   ├── login/                     # Authentication
│   └── api/proxy/[[...path]]/     # API proxy route
├── components/
│   └── layout/
│       ├── AnalyticsSidebar.tsx   # Dropdown sidebar menu
│       └── Topbar.tsx             # App topbar
├── lib/
│   ├── api/                       # API client & services
│   │   ├── client.ts              # Centralized fetch client
│   │   ├── endpoints.ts           # API endpoint definitions
│   │   ├── geography.service.ts   # Region/Province/District/Village
│   │   ├── survey.service.ts      # Survey CRUD
│   │   ├── response.service.ts    # Survey responses
│   │   └── customer-type.service.ts
│   ├── auth/                      # Auth utilities
│   ├── rbac/
│   │   └── config.ts              # RBAC routes, nav items, permissions
│   └── toast/                     # Toast notification context
├── types/
│   └── v1.ts                      # Core TypeScript types
└── middleware.ts                  # Auth & RBAC middleware
```

## RBAC System

### Roles

| Role | Access |
|------|--------|
| `SUPER_ADMIN` | Full access — all analytics, settings, user management |
| `REGION_ADMIN` | Regional analytics, reports, export |
| `PROVINCE_ADMIN` | Provincial analytics, reports, export |

### Navigation Items

Sidebar dynamically filters based on role:

- `MAIN_NAV_ITEMS` — Top-level navigation
- `ANALYTICS_NAV_ITEMS` — Analytics sidebar (includes `ການຕັ້ງຄ່າ` dropdown)

### Route Guards

- `middleware.ts` — Middleware-level auth redirect
- `isRouteAllowed()` — Client-side route permission check
- `getVisibleNavItems()` — Filter nav items by role

## API Integration

All API calls go through the Next.js proxy at `/api/proxy/*`:

```
Frontend → /api/proxy/v1/regions → Backend /v1/regions
```

### Services

| Service | Endpoints |
|---------|-----------|
| `geographyApiService` | `/regions`, `/provinces`, `/districts`, `/villages` |
| `surveyApiService` | `/surveys`, `/surveys/active` |
| `responseApiService` | `/survey-responses` |
| `customerTypeApiService` | `/customer-types` |

## User Management Page

`/analytics/settings/users` — Tabbed interface:

| Tab | Function |
|-----|----------|
| **ສ້າງຜູ້ໃຊ້** | Create new users |
| **ປ່ຽນລະຫັດຜ່ານ** | Change user passwords |
| **ອັບເດດສິດການໃຊ້ງານ** | Update user roles |
| **ອັບເດດສະຖານະ** | Activate/deactivate users |

Table columns: `ຊື່ຜູ້ໃຊ້`, `ອີເມວ`, `ລະຫັດຜ່ານ`, `ຊື່`, `ສິດຜູ້ໃຊ້`

## Scripts

```bash
npm run dev        # Development server
npm run build      # Production build
npm run start      # Production server
npm run lint       # ESLint
npm run typecheck  # TypeScript check
```

## Conventions

- **Absolute imports** via `@/*` alias
- **Client Components** — Use `'use client'` only when hooks/state needed
- **API Client** — Centralized in `lib/api/client.ts` with automatic auth headers
- **Type Safety** — No `any`; explicit interfaces in `types/v1.ts`
- **Lao Typography** — `Noto Sans Lao Looped` for sidebar (tone mark support), `Phetsarath` for headings
- **Security** — No hardcoded secrets; all sensitive config in `process.env`
