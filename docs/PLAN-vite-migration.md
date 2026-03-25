# Migrate Sweet Grain from Next.js → Vite + React 19

Convert the Sweet Grain bakery website from Next.js 16 (App Router) to a pure **Vite + React 19** SPA with client-side routing via **React Router v7**.

## User Review Required

> [!IMPORTANT]
> **No SSR / SSG** — Vite produces a client-side SPA. SEO will rely on prerendering plugins or a separate strategy. The current site uses no server-side data fetching, so there is no functional loss.

> [!WARNING]
> **`next/image` removal** — All optimized `<Image>` components will become standard `<img>` tags. You lose automatic WebP conversion, lazy-load sizing, and remote pattern enforcement. Consider adding `loading="lazy"` and manual `srcset` if image performance matters.

> [!IMPORTANT]
> **`next/font` removal** — Google Fonts will be loaded via a `<link>` tag in `index.html` instead of Next.js's zero-layout-shift font loader.

---

## Current Project Audit

| Metric | Count |
|---|---|
| Source files (tsx/ts) | ~35 |
| Pages (routes) | 7 (`/`, `/menu`, `/bakery`, `/cookies`, `/cake`, `/gallery`, `/order`) |
| `'use client'` directives | 16 files (all become unnecessary) |
| `next/image` imports | 14 files |
| `next/link` imports | 11 files |
| `next/navigation` (`usePathname`) | 2 files (`Navbar`, `PageTransition`) |
| `next/font/google` | 1 file (`layout.tsx`) |
| `Metadata` export | 1 file (`layout.tsx`) |
| API routes | 0 |
| Server-side data fetching | 0 |

---

## Tech Stack

| Layer | Current (Next.js) | Target (Vite) | Rationale |
|---|---|---|---|
| Bundler | Next.js (Turbopack) | **Vite 6** | Requested by user |
| Framework | Next.js 16 (App Router) | **React 19** | Keep React 19 |
| Routing | File-system (App Router) | **React Router v7** | De-facto SPA router |
| Styling | Tailwind CSS v4 + PostCSS | **Tailwind CSS v4 + PostCSS** | No change |
| Animations | GSAP + Framer Motion + Lenis | **GSAP + Framer Motion + Lenis** | No change |
| Fonts | `next/font/google` | **Google Fonts `<link>`** | Standard approach |
| Images | `next/image` | **Native `<img>`** | No Next.js optimizer |
| Linting | eslint-config-next | **eslint + typescript-eslint** | Remove Next.js ESLint deps |
| TypeScript | Next.js TS plugin | **Vite TS + tsc** | Standard TS setup |

---

## Proposed Changes

### Phase 1 — Project Configuration

#### [MODIFY] [package.json](file:///d:/bakery/package.json)
- Replace Next.js scripts (`next dev/build/start`) with Vite scripts (`vite`, `vite build`, `vite preview`)
- Remove: `next`, `eslint-config-next`, `babel-plugin-react-compiler`
- Add: `vite`, `@vitejs/plugin-react`, `react-router`, `react-helmet-async`
- Keep: `react`, `react-dom`, `gsap`, `@gsap/react`, `framer-motion`, `lenis`, `lucide-react`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`

#### [NEW] [vite.config.ts](file:///d:/bakery/vite.config.ts)
- Configure `@vitejs/plugin-react`
- Set up path alias `@/` → `./src/`
- Configure dev server port

#### [MODIFY] [tsconfig.json](file:///d:/bakery/tsconfig.json)
- Remove `"next"` plugin
- Remove `.next/types` from includes
- Remove `next-env.d.ts` from includes
- Update paths alias to `./src/*`
- Add `"types": ["vite/client"]`

#### [DELETE] [next.config.ts](file:///d:/bakery/next.config.ts)
#### [DELETE] [next-env.d.ts](file:///d:/bakery/next-env.d.ts)
#### [DELETE] [eslint.config.mjs](file:///d:/bakery/eslint.config.mjs)
#### [NEW] [eslint.config.mjs](file:///d:/bakery/eslint.config.mjs)
- New ESLint config without Next.js dependencies

#### [MODIFY] [postcss.config.mjs](file:///d:/bakery/postcss.config.mjs)
- No change expected (already uses `@tailwindcss/postcss`)

---

### Phase 2 — Entry Point & App Shell

#### [NEW] [index.html](file:///d:/bakery/index.html)
- Root HTML with `<div id="root">`, Google Fonts `<link>`, meta tags (title, description)
- Vite entry `<script type="module" src="/src/main.tsx">`

#### [NEW] [src/main.tsx](file:///d:/bakery/src/main.tsx)
- `createRoot` mount point
- Import `App` component and `globals.css`
- Set CSS custom property classes on `<html>` element (font variables)

#### [NEW] [src/App.tsx](file:///d:/bakery/src/App.tsx)
- React Router `<BrowserRouter>` with `<Routes>`
- Wraps all routes with layout: `SmoothScroll` → `CustomCursor` → `PageTransition` → `Navbar` + `<Outlet>` + `Footer`

#### [NEW] [src/layouts/RootLayout.tsx](file:///d:/bakery/src/layouts/RootLayout.tsx)
- Replaces `app/layout.tsx` — contains the shell (Navbar, Footer, providers)
- Uses `<Outlet>` from React Router for child routes

#### [MOVE] [globals.css](file:///d:/bakery/app/globals.css) → [src/index.css](file:///d:/bakery/src/index.css)
- No content changes needed, Tailwind v4 `@import "tailwindcss"` works the same

---

### Phase 3 — Routing Setup

#### [NEW] [src/router.tsx](file:///d:/bakery/src/router.tsx)
- Define all routes mapping to page components:

```
/ → HomePage
/menu → MenuPage
/bakery → BakeryPage
/cookies → CookiesPage
/cake → CakePage
/gallery → GalleryPage
/order → OrderPage
```

---

### Phase 4 — Component Migration

All components move from `components/` → `src/components/` and `hooks/` → `src/hooks/` and `lib/` → `src/lib/`.

**Common changes across all component files:**
1. Remove `'use client'` directives (not needed in Vite)
2. Replace `import Image from 'next/image'` → use native `<img>` with `loading="lazy"`
3. Replace `import Link from 'next/link'` → `import { Link } from 'react-router'` (change `href` → `to`)
4. Replace `import { usePathname } from 'next/navigation'` → `import { useLocation } from 'react-router'` (use `location.pathname`)

#### Files using `next/image` (14 files — `<Image>` → `<img>`)
- `BakeBoardItem.tsx`, `ChefCard.tsx`, `InstagramGrid.tsx`, `ProductCard.tsx`, `ReviewCard.tsx`
- `FeatureSplitSection.tsx`, `FeaturedProductCTA.tsx`, `FeaturedProductsCarousel.tsx`, `HeroSection.tsx`, `InstagramSection.tsx`, `PatienceSection.tsx`, `ProcessSection.tsx`, `TestimonialsSection.tsx`
- `PageTransition.tsx`, `Footer.tsx`
- Sub-pages: `bakery/page.tsx`, `cake/page.tsx`, `cookies/page.tsx`, `gallery/page.tsx`

#### Files using `next/link` (11 files — `Link href=` → `Link to=`)
- `Button.tsx`, `ChefCard.tsx`, `ReviewCard.tsx`
- `FeatureSplitSection.tsx`, `FeaturedProductCTA.tsx`, `FeaturedProductsCarousel.tsx`, `HeroSection.tsx`, `InstagramSection.tsx`, `PatienceSection.tsx`, `ProcessSection.tsx`
- `Navbar.tsx`, `Footer.tsx`

#### Files using `usePathname` (2 files — → `useLocation().pathname`)
- `Navbar.tsx`, `PageTransition.tsx`

---

### Phase 5 — Page Migration

Move all page files from App Router structure to `src/pages/`:

| Current Path | New Path |
|---|---|
| `app/page.tsx` | `src/pages/HomePage.tsx` |
| `app/menu/page.tsx` | `src/pages/MenuPage.tsx` |
| `app/bakery/page.tsx` | `src/pages/BakeryPage.tsx` |
| `app/cookies/page.tsx` | `src/pages/CookiesPage.tsx` |
| `app/cake/page.tsx` | `src/pages/CakePage.tsx` |
| `app/gallery/page.tsx` | `src/pages/GalleryPage.tsx` |
| `app/order/page.tsx` | `src/pages/OrderPage.tsx` |

---

### Phase 6 — Cleanup

#### [DELETE] Entire `app/` directory
#### [DELETE] `.next/` directory
#### [DELETE] `next-env.d.ts`
#### [DELETE] `next.config.ts`
#### [DELETE] `tsc.log`, `tsconfig.tsbuildinfo`
#### [UPDATE] `.gitignore` — Replace `.next` with `dist`

---

## File Structure (Target)

```
d:/bakery/
├── index.html                    # Vite entry HTML
├── vite.config.ts                # Vite configuration
├── tsconfig.json                 # Updated TypeScript config
├── postcss.config.mjs            # Unchanged
├── package.json                  # Updated deps & scripts
├── eslint.config.mjs             # New ESLint config
├── public/                       # Static assets (unchanged)
├── src/
│   ├── main.tsx                  # React mount point
│   ├── App.tsx                   # Router + providers
│   ├── index.css                 # Global styles (moved from app/globals.css)
│   ├── vite-env.d.ts             # Vite type declarations
│   ├── router.tsx                # Route definitions
│   ├── layouts/
│   │   └── RootLayout.tsx        # Shell layout (Navbar + Footer + Outlet)
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── MenuPage.tsx
│   │   ├── BakeryPage.tsx
│   │   ├── CookiesPage.tsx
│   │   ├── CakePage.tsx
│   │   ├── GalleryPage.tsx
│   │   └── OrderPage.tsx
│   ├── components/
│   │   ├── layout/               # Navbar, Footer
│   │   ├── providers/            # SmoothScroll, PageTransition
│   │   ├── sections/             # All homepage sections
│   │   └── ui/                   # Reusable UI components
│   ├── hooks/
│   │   └── useScrollAnimation.ts
│   └── lib/
│       ├── gsap-config.ts
│       ├── types.ts
│       └── data/                 # Static data files
```

---

## Verification Plan

### Automated
1. **Build check**: `npm run build` — must complete with 0 errors
2. **Type check**: `npx tsc --noEmit` — must pass
3. **Dev server**: `npm run dev` — must start without errors

### Manual (Browser)
1. Open `http://localhost:5173` → Home page renders with all 9 sections
2. Navigate via Navbar to each route: `/menu`, `/bakery`, `/cookies`, `/cake`, `/gallery`, `/order`
3. Verify GSAP scroll animations trigger on all sections
4. Verify Lenis smooth scroll works
5. Verify page transition animation plays on route change
6. Verify custom cursor follows mouse
7. Verify mobile responsive layout (resize browser < 768px)
8. Verify Navbar active state highlights correct route
