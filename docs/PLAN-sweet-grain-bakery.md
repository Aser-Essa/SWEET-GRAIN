# PLAN-sweet-grain-bakery.md

## Overview
A complete, production-grade multi-page bakery website called "Sweet Grain" using Next.js (App Router), Tailwind CSS v3+, TypeScript, and Framer Motion. Handcrafted design tokens, typography (Playfair Display, DM Sans), and component specifications are predefined.

## Project Type
WEB

## Success Criteria
- Fully responsive across mobile, tablet, and desktop viewports.
- All specified pages (Home, Menu, Bakery, Cookies, Cake, Gallery, Order) fully implemented.
- Design system and typography match requested tokens exactly.
- Alternate dark/light section backgrounds with visual consistency across routes.
- Fully accessible without any template defaults. No purple/violet hex codes.

## Tech Stack
- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS v3+
- **Language:** TypeScript
- **Fonts:** next/font (Playfair Display, DM Sans)
- **Images:** next/image (Unsplash remote patterns)
- **Icons:** Lucide React
- **Animations:** Framer Motion (installed, inactive)

## File Structure
app/
  layout.tsx
  page.tsx
  menu/page.tsx
  bakery/page.tsx
  cookies/page.tsx
  cake/page.tsx
  gallery/page.tsx
  order/page.tsx
components/
  layout/ (Navbar, Footer)
  ui/ (Button, ProductCard, ReviewCard, ChefCard, InstagramGrid, BakeBoardItem, SectionLabel, NewsletterForm)
  sections/ (HeroSection, FeaturedGrid, ProcessSection, BakeBoardSection, CroissantFeature, ChefSpotlight, ProductFeatureBlock, InstagramSection, FeaturedProductCTA)
lib/
  data/ (products.ts, menu.ts, reviews.ts, instagramPosts.ts)

## Task Breakdown

### Task 1: Project Scaffolding & Configuration
- **Agent:** orchestrator
- **Skills:** app-builder
- **Priority:** P0
- **INPUT:** Next.js init
- **OUTPUT:** package.json, next.config.ts, tsconfig.json configured
- **VERIFY:** `npm run dev` starts successfully

### Task 2: Design System & Root Layout Setup
- **Agent:** frontend-specialist
- **Skills:** frontend-design, nextjs-react-expert
- **Priority:** P1
- **Dependencies:** Task 1
- **INPUT:** tailwind.config.ts, globals.css setup, app/layout.tsx
- **OUTPUT:** Fonts loading, custom colors available, global layout shell operational
- **VERIFY:** Typography and background colors apply on root page; Layout contains Navbar/Footer shells

### Task 3: Data Layer & Types
- **Agent:** frontend-specialist
- **Skills:** clean-code
- **Priority:** P1
- **Dependencies:** Task 1
- **INPUT:** lib/data/*.ts structure
- **OUTPUT:** products.ts, menu.ts, reviews.ts, instagramPosts.ts properly mocked & typed
- **VERIFY:** TypeScript compilation passes (`npx tsc --noEmit`)

### Task 4: Reusable UI Components
- **Agent:** frontend-specialist
- **Skills:** frontend-design
- **Priority:** P2
- **Dependencies:** Task 2, Task 3
- **INPUT:** components/ui/*.tsx
- **OUTPUT:** Button, ProductCard, ReviewCard, ChefCard, NewsletterForm, etc.
- **VERIFY:** Components compile error-free and render correctly based on props

### Task 5: Core Layout Components (Navbar & Footer)
- **Agent:** frontend-specialist
- **Skills:** frontend-design
- **Priority:** P2
- **Dependencies:** Task 4
- **INPUT:** components/layout/{Navbar.tsx, Footer.tsx}
- **OUTPUT:** Sticky navbar with dropdown functionality, robust 5-column footer
- **VERIFY:** Navigation links work across existing routes; Dropdown overlay opens/closes

### Task 6: Homepage Sections Implementation
- **Agent:** frontend-specialist
- **Skills:** frontend-design
- **Priority:** P3
- **Dependencies:** Task 5
- **INPUT:** app/page.tsx, components/sections/*
- **OUTPUT:** Complete Home Page exactly matching detailed UX/UI layout
- **VERIFY:** Visual check of alternating section backgrounds and fully responsive grid

### Task 7: Detail & Subpage Implementation
- **Agent:** frontend-specialist
- **Skills:** frontend-design
- **Priority:** P3
- **Dependencies:** Task 5
- **INPUT:** app/{menu,bakery,cookies,cake,gallery,order}/page.tsx
- **OUTPUT:** All secondary routes complete with unique UX specifications mapping to lib tables
- **VERIFY:** Filter state logic in Menu and interactive form components in Order function reliably

## Phase X: Verification
- [ ] Run Lint & Type Check (`npm run lint`, `npx tsc --noEmit`)
- [ ] Security Scan (`security_scan.py`)
- [ ] Theme validation (no purple colours)
- [ ] Accessibility & UX check (`ux_audit.py`)
- [ ] Performance audit (`lighthouse_audit.py`)
