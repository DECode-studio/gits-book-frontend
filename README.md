# GITS Book Catalog — Frontend

Web interface for managing **Books**, **Authors**, and **Publishers**, built with **Next.js 15 (App Router)**, **TypeScript**, **TailwindCSS**, and a **Next.js Proxy API (Backend-for-Frontend)** layer.

## Tech Stack

- **Framework:** Next.js 15 (App Router, `output: 'standalone'`)
- **Language:** TypeScript 5 & React 19
- **Styling & Icons:** TailwindCSS 3 + `lucide-react`
- **State Management:** React Context API (`AuthContext`, `ToastContext`)
- **HTTP Client:** Axios (`/api/*` relative calls with normalized `ApiClientError`)
- **Forms & Validation:** React Hook Form + Zod (`@hookform/resolvers/zod`)
- **Testing:** Vitest + React Testing Library + jsdom

## Key Features

- **Next.js Proxy API (BFF) + `HttpOnly` Cookie Auth:**
  - The browser never communicates directly with the Express backend and never stores raw JWT tokens in `localStorage` or `sessionStorage`.
  - Authentication routes (`/api/auth/login`, `/api/auth/register`) exchange credentials with the Express backend and store the JWT in an `HttpOnly`, `SameSite=Lax` cookie (`gits_book_token`).
  - All authenticated API calls go through `/api/proxy/[...path]`, which reads the cookie server-side, attaches `Authorization: Bearer <token>`, forwards JSON and `multipart/form-data` payloads to `BACKEND_API_URL`, and clears the cookie automatically on `401`.
  - Uploaded book cover files served by the backend are proxied cleanly through `/api/uploads/[...path]`.
- **Route Protection:** `src/middleware.ts` protects `/`, `/dashboard`, `/books`, `/authors`, and `/publishers`, redirecting unauthenticated visitors to `/login` and authenticated users away from `/login` or `/register`.
- **Full CRUD UI with Validation & Error Feedback:**
  - Client-side validation via Zod + React Hook Form before requests leave the browser.
  - Backend validation errors (`400`) and conflict messages (`409`, e.g., deleting an Author/Publisher that still has active books) are mapped back to form fields and toast notifications.
- **Dual-Mode Book Cover Input:** Users can switch between **Upload File** (drag/select JPEG, PNG, WebP, or GIF up to 5MB via `/api/proxy/uploads/cover`) and **Image URL** (`http://` or `https://`), with live preview and graceful fallback.
- **Search, Filtering, Sorting & Pagination:** Debounced search, author/publisher/year filters, nationality filter, column sorting, and configurable page size (`5`, `10`, `20`, `50`).

## Proxy API Architecture

```text
Browser (React / Axios)
   │  (HttpOnly cookie sent automatically; no raw JWT in JS)
   ▼
Next.js Route Handlers
   ├── POST /api/auth/login        ──▶ Express POST /api/v1/auth/login (sets HttpOnly cookie)
   ├── POST /api/auth/register     ──▶ Express POST /api/v1/auth/register (sets HttpOnly cookie)
   ├── POST /api/auth/logout       ──▶ Express POST /api/v1/auth/logout (clears cookie)
   ├── GET  /api/auth/me           ──▶ Express GET  /api/v1/auth/me
   ├── ANY  /api/proxy/[...path]   ──▶ Express /api/v1/* (injects Bearer token)
   └── GET  /api/uploads/[...path] ──▶ Express /uploads/* (proxies cover images)
```

## Project Structure

```text
gits-book-frontend/
├── src/
│   ├── __tests__/
│   │   ├── CoverInput.test.tsx
│   │   ├── Pagination.test.tsx
│   │   ├── setup.ts
│   │   └── validators.test.ts
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── authors/page.tsx
│   │   │   ├── books/page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── publishers/page.tsx
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── logout/route.ts
│   │   │   │   ├── me/route.ts
│   │   │   │   └── register/route.ts
│   │   │   ├── proxy/[...path]/route.ts
│   │   │   └── uploads/[...path]/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── authors/AuthorFormModal.tsx
│   │   ├── books/
│   │   │   ├── BookDetailModal.tsx
│   │   │   └── BookFormModal.tsx
│   │   ├── layout/DashboardShell.tsx
│   │   ├── publishers/PublisherFormModal.tsx
│   │   └── ui/
│   │       ├── ConfirmDialog.tsx
│   │       ├── CoverImage.tsx
│   │       ├── CoverInput.tsx
│   │       ├── Modal.tsx
│   │       └── Pagination.tsx
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── ToastContext.tsx
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── server-proxy.ts
│   │   └── validators.ts
│   ├── types/
│   │   └── api.ts
│   └── middleware.ts
├── .env.example
├── Dockerfile
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## Application Pages

| Route | Access | Description |
| --- | --- | --- |
| `/` | Redirect | Redirects to `/dashboard` (or `/login` when unauthenticated) |
| `/login` | Public | Sign-in form with Zod validation and demo credential helper |
| `/register` | Public | Account registration form with password confirmation |
| `/dashboard` | Protected | Active catalog KPI cards and recently added books table |
| `/books` | Protected | Books CRUD, detail modal, search, author/publisher/year filters, sorting, pagination |
| `/authors` | Protected | Authors CRUD, nationality filter, search, sorting, active book counts |
| `/publishers` | Protected | Publishers CRUD, search, sorting, website links, active book counts |

## Prerequisites

- **Node.js** >= 20 (tested on Node 22 / 24)
- Running instance of `gits-book-backend` (default `http://localhost:4000`)

## Environment Variables

Copy `.env.example` to `.env.local` before running locally:

```bash
cp .env.example .env.local
```

| Variable | Description | Default / Example |
| --- | --- | --- |
| `BACKEND_API_URL` | Base URL of the Express backend (server-side only) | `http://localhost:4000` |
| `NEXT_PUBLIC_APP_NAME` | Application title shown in page metadata | `GITS Book Catalog` |
| `AUTH_COOKIE_NAME` | Name of the `HttpOnly` auth cookie | `gits_book_token` |

## Local Setup & Run Instructions

1. **Ensure the backend API is running** at `http://localhost:4000` (see `../gits-book-backend/README.md`).

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` in your browser.

### Demo Login

Use the **Fill Demo** button on `/login` or sign in with the seeded credentials:
- **Email:** `admin@gitsbooks.com`
- **Password:** `Password123!`

## Testing & Build

```bash
# Typecheck
npm run typecheck

# Run unit & component tests (Vitest + React Testing Library)
npm test

# Build optimized production app
npm run build
```

## Docker (Standalone)

```bash
docker build -t gits-book-frontend .
docker run --rm -p 3000:3000 \
  -e BACKEND_API_URL=http://host.docker.internal:4000 \
  gits-book-frontend
```

For full-stack orchestration with PostgreSQL and the Express backend, run `docker compose up --build` from the parent root directory.

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `next dev` | Start Next.js development server |
| `build` | `next build` | Create production standalone build |
| `start` | `next start` | Start production server |
| `lint` | `next lint` | Run Next.js ESLint checks |
| `typecheck` | `tsc --noEmit` | Run TypeScript type check |
| `test` | `vitest run` | Run Vitest + React Testing Library suite |
# gits-book-frontend
