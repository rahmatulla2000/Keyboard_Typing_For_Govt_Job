# Typing Bangla and English

A full-stack Bangla (Bijoy & Avro Phonetic) and English QWERTY typing tutor, speed test, progress analytics, leaderboard, and verified PDF certificate platform built with **Next.js 16 (App Router)**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

## Architecture & Directory Structure

```text
├── prisma/
│   ├── schema.prisma          # PostgreSQL database schema
│   ├── seed.ts                # Core curriculum, demo users & lessons seeder
│   └── seed-top100.ts         # 100-profile mixed (50 BN / 50 EN) leaderboard seeder
├── public/                    # Static public assets
├── src/
│   ├── app/                   # Next.js App Router pages & API route handlers
│   │   ├── api/               # REST API routes (auth, courses, typing, user, admin, etc.)
│   │   ├── admin/login/       # Admin login page
│   │   ├── auth/              # Student/User login & registration
│   │   ├── certificates/      # Verified Bangla & English certificates
│   │   ├── courses/           # Structured lessons & sub-modules
│   │   ├── dashboard/         # Role-based dashboards (student, teacher, institution, admin)
│   │   ├── guide/             # Bijoy & Juktakkhor keyboard guide
│   │   ├── leaderboard/       # Global, Bangla & English rankings
│   │   ├── practice/          # Free practice drills & notepad
│   │   ├── profile/           # Personal & public ([id]) user profiles
│   │   ├── progress/          # Activity calendar, weekly charts & problem-key analytics
│   │   └── test/              # Timed typing speed tests
│   ├── components/            # Feature-grouped React components
│   │   ├── auth/              # Username & auth gates
│   │   ├── dashboard/         # Streak calendar & dashboard widgets
│   │   ├── layout/            # Shared DashboardLayout & navigation shell
│   │   ├── support/           # User-to-admin support modal
│   │   └── typing/            # TypingEngine, VirtualKeyboard, BijoyGuide, BanglaNotepad
│   ├── config/                # App-wide constants & configuration (site.ts)
│   ├── lib/                   # Domain-organized libraries
│   │   ├── certificates/      # Client-side PDF certificate generator
│   │   ├── server/            # Backend helpers (prisma.ts, auth.ts, api.ts)
│   │   └── typing/            # Typing engines (bijoy, avro), problem keys & lesson screens
│   ├── store/                 # Zustand state stores (auth-store, track-store)
│   └── types/                 # Shared TypeScript interfaces & DTOs
├── .env.example               # Environment variable template
├── Dockerfile                 # Multi-stage production container
├── docker-compose.yml         # Local app + PostgreSQL container orchestration
└── netlify.toml               # Netlify Next.js build & plugin config
```

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and set `DATABASE_URL` and `NEXTAUTH_SECRET`.

3. **Push schema & seed database**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   npm run seed:top100
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`)
- `npm run lint` — Run ESLint
- `npm run seed` — Seed core courses, lessons, and demo accounts
- `npm run seed:top100` — Seed 100 mixed leaderboard profiles
