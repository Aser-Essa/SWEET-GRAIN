# PLAN: Sweet Grain GSAP Awwwards Integration

## 1. Overview
Transform the existing Sweet Grain bakery Next.js website into a world-class, Awwwards-level interactive experience powered by GSAP. The visual design, colors, and layouts will remain strictly untouched; the focus is exclusively on layering high-fidelity JavaScript-driven motion, micro-interactions, and custom scrolling experiences on top of the existing components.

## 2. Project Type
**WEB** (Next.js / React)

## 3. Success Criteria
- [ ] No visual or layout regression on any viewport.
- [ ] All animations run at 60fps without jank (hardware accelerated `transform` and `opacity`).
- [ ] Proper React GSAP cleanup using `@gsap/react` `useGSAP()` hook to prevent memory leaks and React StrictMode double-fire issues.
- [ ] Perfect syncing of Lenis smooth scroll and GSAP ScrollTrigger.
- [ ] Responsive animation handling via `gsap.matchMedia()` (e.g., disable complex cursors and crumbs on mobile).
- [ ] Delivery of all specified components in full with no truncation.

## 4. Tech Stack & Decisions
- **Core Library**: GSAP + `@gsap/react`
- **GSAP Plugins**: ScrollTrigger (for scroll scenes), SplitText (for typography effects), Flip (for layout transitions).
- **Scroll Hijacking**: Lenis (Smooth Scroll) integrated directly with GSAP's ticker (`gsap.ticker.add((time) => lenis.raf(time * 1000))`).
- **Patterns**: Leverage `awwwards-animations` principles: `expo.out` or `power4.out` easing, `gsap.set()` for unstyled flashes, `will-change: transform` optimization.
- **Micro-Interactions**: Leverage `modern-ui-builder` principles: fluid magnetic hover states, 150-300ms transition windows, pure interaction layers that don't shift layout.

## 5. File Structure
The following components and hooks will be created or modified:

```
├── lib/
│   └── gsap-config.ts                 # GSAP centralized plugin registration
├── hooks/
│   └── useScrollAnimation.ts          # Reusable ScrollTrigger hook
├── components/
│   ├── providers/
│   │   ├── SmoothScroll.tsx           # Lenis integration
│   │   └── PageTransition.tsx         # Route transition overlay
│   ├── ui/
│   │   ├── CustomCursor.tsx           # Magnetic tracker
│   │   └── AnimatedHeading.tsx        # SplitText reusable wrapper
│   ├── layout/
│   │   └── Navbar.tsx                 # Magnetic nav links
│   └── sections/
│       ├── HeroSection.tsx            # Initial curtain-load sequence
│       ├── BakeBoardSection.tsx       # Scroll reveals
│       ├── ChefSpotlight.tsx          # Scroll parallax
│       ├── ProcessSection.tsx         # Scroll sequence
│       ├── PatientSection.tsx         # Scroll text reveals
│       ├── WarmAndFreshSection.tsx    # Parallax image scrub
│       └── InstagramSection.tsx       # Char stagger and image clips
```

## 6. Task Breakdown

### Task 1: Foundation Setup (`frontend-specialist` + `awwwards-animations`)
- **Action**: Install dependencies (`gsap`, `@gsap/react`, `lenis`), set up `lib/gsap-config.ts` to register plugins. Create `hooks/useScrollAnimation.ts`.
- **INPUT**: Fresh project dependencies.
- **OUTPUT**: Configured GSAP environment.
- **VERIFY**: No console errors regarding unregistered GSAP plugins.

### Task 2: Core Providers & Global UI (`frontend-specialist` + `awwwards-animations`)
- **Action**: Create `SmoothScroll.tsx` (Lenis synced to GSAP ticker). Create `PageTransition.tsx` (Route-aware full-screen clip transition). Create `CustomCursor.tsx` (Dual-element hover cursor, desktop only).
- **INPUT**: App layout components.
- **OUTPUT**: Wrapper components actively smoothing scroll and masking navigation.
- **VERIFY**: Scroll feels damped/smoothed. Cursor functions smoothly via `mousemove`.

### Task 3: The Load Sequence (Hero) (`frontend-specialist` + `modern-ui-builder`)
- **Action**: Implement the Master Timeline in `HeroSection.tsx`. Split screen curtain reveal → Navbar drop → Pill reveal → SplitText lines → Buttons → Bake components. Add signature floating bread crumbs.
- **INPUT**: Existing static `HeroSection.tsx`.
- **OUTPUT**: Complex entrance sequence mapped via `useGSAP()`.
- **VERIFY**: Animations occur in exact stated order without Flash of Unstyled Content.

### Task 4: Reusable Elements & Navbar (`frontend-specialist` + `awwwards-animations`)
- **Action**: Build `AnimatedHeading.tsx`. Update `Navbar.tsx` to handle magnetic hover interactions using calculated distances.
- **INPUT**: Existing UI headers and Navbar.
- **OUTPUT**: Interactive magnetic fields on nav links. Animated typography ready for use.
- **VERIFY**: Mouse enters nav bounds -> element warps towards cursor.

### Task 5: Section Scroll Effects (Scrub & Parallax) (`frontend-specialist` + `awwwards-animations`)
- **Action**: Inject ScrollTrigger instances across all remaining sections (`BakeBoardSection`, `ChefSpotlight`, `ProcessSection`, `PatientSection`, `WarmAndFreshSection`, `InstagramSection`). Focus on clip-paths and staggering.
- **INPUT**: Static section files.
- **OUTPUT**: Full interactive sections that respond dynamically to scroll position.
- **VERIFY**: No overlap between animations. Elements naturally slide or scale out of `overflow: hidden` containers as they enter viewport.

## 7. Phase X: Verification (Pre-Flight)
- [ ] **Lint**: Run `npm run lint`. Ensure no unescaped entity errors or unused vars.
- [ ] **Performance**: Run `bundle_analyzer.py` or inspect dev tools for lag-free 60fps on animations (Zero Layout Thrashing). Ensure `lenis` scrolling doesn't conflict with mobile native touch.
- [ ] **Mobile Parity**: Ensure `CustomCursor` and intensive `floating crumbs` are completely removed via `gsap.matchMedia` for `max-width: 767px`.

---
**Agent Assignments**: 
- Primary: `frontend-specialist`
- Skill focus: `awwwards-animations` (motion mechanics) + `modern-ui-builder` (micro-interactions)
