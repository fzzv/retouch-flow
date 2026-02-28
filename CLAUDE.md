# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RetouchFlow is a pnpm monorepo managed by Turborepo. It consists of a NestJS API backend and a Next.js web frontend, with shared packages for database access, UI components, and utilities.

## Commands

```bash
# Install dependencies
pnpm install

# Development (all apps)
pnpm dev

# Build all
pnpm build

# Lint all
pnpm lint

# Format
pnpm format

# Run all tests
pnpm test

# Run e2e tests
pnpm test:e2e
```

### API (apps/api) - NestJS

```bash
cd apps/api
pnpm dev              # nest start --watch
pnpm test             # jest (unit tests)
pnpm test:watch       # jest --watch
pnpm test:e2e         # jest --config ./test/jest-e2e.json
pnpm lint             # eslint
```

### Web (apps/web) - Next.js 16

```bash
cd apps/web
pnpm dev              # next dev --turbopack --port 3001
pnpm build            # next build
pnpm lint             # next lint --max-warnings 0
pnpm check-types      # tsc --noEmit
```

### Database (packages/db)

```bash
cd packages/db
pnpm build            # tsc -b -v
pnpm migrate          # prisma migrate dev
pnpm reset            # prisma migrate reset
pnpm generate:docs    # prisma generate
```

## Architecture

### Monorepo Structure

- **apps/api** - NestJS 11 backend (port 3000). Uses `@retouch-flow/db` for database access. JWT auth via `@nestjs/jwt`. Swagger docs at `/docs`.
- **apps/web** - Next.js 16 frontend (port 3001, Turbopack). Uses `next-intl` for i18n (locales: `en`, `zh`). Routes under `app/[locale]/`. UI framework: Tailwind CSS v4 + DaisyUI v5.
- **packages/db** - Prisma 7 with MariaDB adapter (`@prisma/adapter-mariadb`). Generated client output at `generated/prisma/`. Exports `prisma` client instance and generated types.
- **packages/ui** - Shared React component library. Uses Tailwind + DaisyUI + react-hook-form + vaul (drawer). Consumed by web app via `@retouch-flow/ui`.
- **packages/utils** - Shared utilities (`cn` via clsx+tailwind-merge, file helpers). Consumed by UI package.
- **packages/eslint-config** - Shared ESLint flat configs: `base`, `library`, `next-js`, `nest-js`, `react-internal`, `prettier-base`.
- **packages/typescript-config** - Shared TS configs: `base.json`, `nestjs.json`, `nextjs.json`, `react-library.json`.
- **packages/jest-config** - Shared Jest configs: `base`, `nest`, `next`.

### API Architecture (NestJS)

- `AppModule` imports `ApiModule` (controllers) and `SharedModule` (global providers).
- `SharedModule` is `@Global()` — provides `ConfigModule`, `JwtModule`, and all services to the entire app.
- Controllers are barrel-exported from `src/controllers/index.ts`; services from `src/services/index.ts`.
- Global interceptors: `LoggingInterceptor` and `ResponseInterceptor` (uniform response wrapping).
- Global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, and `transform` enabled.
- API uses `src/` path alias (configured in tsconfig `baseUrl: "./"`).

### Web Architecture (Next.js)

- App Router with `[locale]` dynamic segment for i18n.
- Root `app/layout.tsx` is a pass-through; real layout lives in `app/[locale]/layout.tsx`.
- Route groups: `app/[locale]/(main)/` for main pages.
- State management: Zustand.
- Animations: Framer Motion.

### Key Conventions

- Package manager: **pnpm** (v8.15.5). Always use `pnpm`, never npm or yarn.
- Internal packages use `workspace:*` or `workspace:^` protocol.
- ESLint: flat config (`.mjs` files). `@typescript-eslint/no-explicit-any` is off. `@typescript-eslint/unbound-method` is off.
- The codebase has Chinese comments — this is intentional.
- Environment variables: `.env.local` and `.env` files (gitignored). DB config uses `DATABASE_HOST`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`, `DATABASE_URL`.
