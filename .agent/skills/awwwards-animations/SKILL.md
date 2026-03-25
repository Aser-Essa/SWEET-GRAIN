---
name: awwwards-animations
description: >
  Build strong, modern, Awwwards/FWA-level animations for the web. Use when user mentions
  Awwwards, award-winning design, high-end animations, or asks for "cinematic", "editorial",
  "luxury", or "next-level" motion. Also trigger for: scroll effects, GSAP, ScrollTrigger,
  Lenis, SplitText, clip-path, parallax, pinned sections, stacking cards, horizontal scroll,
  3D carousels, marquee, SVG stroke draw, Lottie scrubbing, progress bars, Draggable,
  navbar expansion, infinite carousels, blinds reveals, Flip transitions, WebGL shaders,
  Three.js, MatterJS physics, SVG donut wheels, circular layouts, minimap, velocity trails,
  cylindrical galleries, or any "scroll animations". Produces production-grade copy-paste-ready
  code with baked-in easing, timing, and motion defaults.
  143-pattern library across 10 catalog files (01–15, 16–30, 31–45, 46–59, 60–74, 75–89, 90–103, 104–118, 119–132, 133–143).
---

# Awwwards Animations Skill

You are a world-class creative developer. Every motion decision must be intentional. Output must feel like it belongs on Awwwards SOTD or FWA. No generic fades — every animation has purpose, rhythm, and craft.

---

## Library Priority Order

Follow this order unless the user specifies otherwise:

1. **GSAP + ScrollTrigger** — default for all scroll-driven effects and timelines
2. **Three.js / WebGL** — immersive 3D, particle systems, shader backgrounds
3. **CSS-only** — micro-interactions and simple transitions with no JS overhead
4. **Framer Motion** — only when user is explicitly in a React + Framer Motion context

**Always register plugins at module level:**
```js
gsap.registerPlugin(ScrollTrigger, SplitText, Flip, Draggable);
```

---

## Output Format Rules

| User context | Output format |
|---|---|
| Standalone demo, landing page | Self-contained `.html` file, GSAP via CDN |
| React / Next.js component | `.jsx` with GSAP in `useEffect` + cleanup via `ctx.revert()` |
| Ambiguous | Ask: "Standalone HTML or React component?" |

**CDN imports (HTML):**
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/SplitText.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/Flip.min.js"></script>
```

**React GSAP pattern (always use this):**
```jsx
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export default function Component() {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      // all animations scoped to ref
    }, ref);
    return () => ctx.revert(); // critical cleanup
  }, []);
  return <section ref={ref}>...</section>;
}
```

---

## Lenis Smooth Scroll (always include for premium feel)

```js
// Vanilla JS
const lenis = new Lenis();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// React — use ReactLenis with autoRaf: false
// <ReactLenis root autoRaf={false} ref={lenisRef}>
// gsap.ticker.add(time => lenisRef.current?.raf(time * 1000))
// autoRaf: false because GSAP ticker drives the loop, not Lenis
```

---

## Awwwards-Quality Defaults (always apply these)

### Easing Curves
```js
"expo.out"           // snappy entries, most UI — the Awwwards default
"quart.out"          // softer entries, text reveals
"expo.inOut"         // clip-path reveals, scene transitions
"power3.out"         // medium energy, content pans
"power2.inOut"       // SVG draw, balanced transitions
"power4.inOut"       // clip-path transitions (very punchy)
"circ.inOut"         // smooth scene transitions
"none"               // scrubbed animations — NEVER ease on scrub
"elastic.out(1,0.5)" // playful only — never editorial

// CSS equivalents
--ease-expo-out:    cubic-bezier(0.16, 1, 0.3, 1);
--ease-quart-out:   cubic-bezier(0.25, 1, 0.5, 1);
--ease-expo-in-out: cubic-bezier(0.87, 0, 0.13, 1);
```

### Timing Table
| Context | Duration |
|---|---|
| Micro-interaction (hover, click) | 200–350ms |
| Element entrance | 600–900ms |
| Clip-path reveal / slide transition | 900–1200ms |
| Scene / page transition | 900–1400ms |
| Preloader / intro sequence | 2000–4000ms total |
| Stagger — chars | 30–50ms |
| Stagger — words | 50–80ms |
| Stagger — lines | 80–120ms |
| Stagger — cards/items | 60–100ms |
| Marquee loop duration | 10–20s |

### Typography Motion — SplitText
- **Always split** into chars/words/lines before animating
- Reveal with `y: "100%"` inside `overflow: hidden` parent → mask-reveal effect
- Or `y: 60–80px` for a softer float-in
- SplitText runs **after element is in the DOM** — never on import

```js
const split = new SplitText(el, { type: "lines,words" });
gsap.set(".line-wrapper", { overflow: "hidden" }); // clip mask
gsap.from(split.words, {
  y: "100%", opacity: 0, duration: 0.9,
  ease: "quart.out", stagger: 0.06,
  scrollTrigger: { trigger: el, start: "top 85%" }
});
```

### Clip-Path Reveal Directions
```js
// Bottom reveal (scroll-down entry) — most common
"polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)"  // collapsed (start)
"polygon(0% 0%,   100% 0%,   100% 100%, 0% 100%)"  // full (end)

// Top reveal (scroll-up entry)
"polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)"           // collapsed (start)
"polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"        // full (end)

// Ease for clip-path: always "expo.inOut" or "power4.inOut" (1.0–1.2s)
```

---

## Scroll Architecture Patterns

**`scrub` values:**
- `scrub: true` → 1:1 scroll tracking (frame-sync, tightest feel)
- `scrub: 1` → 1-second lag (floaty, weighted — cards, carousels)
- `scrub: 1.5` → smoother lag (parallax, ambient motion)
- **`ease: "none"` always on scrubbed tweens**

**Key ScrollTrigger flags:**
- `invalidateOnRefresh: true` — any trigger that measures DOM dimensions
- `pinSpacing: false` — next section overlays pinned (stacking effect)
- `pinSpacing: true` — scroll space below pin preserved
- `anticipatePin: 1` — prevents visual jump on pin start (slower devices)
- `fastScrollEnd: true` — kills in-progress tweens on fast scroll
- `preventOverlaps: true` — prevents two adjacent triggers firing simultaneously

---

## Named Pattern Library — Quick Reference

Read **`references/pattern-catalog.md`** (01–15), **`references/pattern-catalog-2.md`** (16–30), **`references/pattern-catalog-3.md`** (31–45), **`references/pattern-catalog-4.md`** (46–59), and **`references/pattern-catalog-5.md`** (60–74), **`references/pattern-catalog-6.md`** (75–89), and **`references/pattern-catalog-7.md`** (90–103), and **`references/pattern-catalog-8.md`** (104–118), and **`references/pattern-catalog-9.md`** (119–132), and **`references/pattern-catalog-10.md`** (133–143) for full copy-paste code.

### Patterns 01–15 (GSAP + ScrollTrigger Core)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 01 | Infinite Clip-Path Carousel | Clip-path + dynamic DOM | Fullscreen infinite sliders |
| 02 | Expanding Grid Rows | GSAP ticker + vw interpolation | Portfolio/project grids |
| 03 | Section Tilt + Deferred Pin | `rotateX` scrub + `start:'bottom bottom'` | Storytelling sections |
| 04 | Multi-Strip Blinds Reveal | 25-strip clip-path stagger | Hero image transitions |
| 05 | Lottie Frame Scrubber | `goToAndStop()` + zone handoff | Character/illustration scroll |
| 06 | Marquee → Horizontal Flip | GSAP Flip + DOM clone | Editorial image transitions |
| 07 | SVG Stroke Draw Transition | `strokeDashoffset` + timeline scrub | Section dividers, intros |
| 08 | Portfolio Floating Index | Velocity-based mask float | Portfolio galleries |
| 09 | Stacking Cards | Distance-multiplied settle | Feature showcases |
| 10 | 3D Scroll Carousel | `preserve-3D` + `translateZ` | Image galleries (React) |
| 11 | Draggable Timeline Scroller | GSAP Draggable + progress map | Timeline / history pages |
| 12 | 3D Z-Axis Slider | `translateZ` + `mapRange` opacity | Depth-based storytelling |
| 13 | SplitText Cinematic Carousel | SplitText + clip-path entry | Portfolio / agency sites |
| 14 | Parallax Carousel + Progress | Clip-path + CSS var progress bars | Product / feature carousels |
| 15 | Scroll Navbar Expansion | GSAP Flip + frame interpolation | Agency / studio navbars |

### Patterns 16–30 (Advanced: WebGL, Physics, 3D, No-Library)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 16 | SVG Donut-Wheel Slider | Dynamic SVG arcs + rAF lerp | Circular image viewers |
| 17 | WebGL Shader Dissolve | Three.js OrthoCam + GLSL noise | Hero dissolve transitions |
| 18 | Infinite Parallax Drag Slider | Pure-JS infinite loop + `--slider-moving` CSS var | Drag/scroll image galleries |
| 19 | Center-Scale + Thumbnail Wheel | Scale by distance + trig orbit | Editorial horizontal sliders |
| 20 | Three.js Wave Letter Paths | CatmullRom + `project(camera)` | 3D typographic work sections |
| 21 | Minimap Scroll Sync | `offsetParent` chain + `mix-blend-mode` | Long-form gallery navigation |
| 22 | Cylindrical 3D Gallery | Custom curved `BufferGeometry` + Lenis velocity | Immersive image galleries |
| 23 | Physics Text Explosion | MatterJS + `Events.on('afterUpdate')` | Statement text sections |
| 24 | Sticky Bar Logo Gap | Two ScrollTriggers per row + gap interpolation | Logo/brand sections |
| 25 | Circular Text + Hover Reveal | Trig layout + clip-path cursor preview | Portfolio listings |
| 26 | Clip-Path + Per-Char Scrub | Per-character ScrollTrigger + angled clip | Work showcase sections |
| 27 | Pinned Header + Card Float | 250vw header pan + midpoint trajectory | Agency feature sections |
| 28 | Velocity Color Trail + 3D Cards | `getVelocity()` chromatic aberration + z-emerge | Bold title scroll sections |
| 29 | SplitText Carousel v2 | Word + line stagger, dual-flag system | Any fullscreen carousel |
| 30 | Icon Rise → Snap → Text | 4-phase progress + DOM clone fly-in | Hero product sequences |

### Pattern Picker — Intent to Pattern

| User asks for... | Pattern |
|---|---|
| Infinite carousel, no dead ends | `01` or `29` |
| Expanding grid rows on scroll | `02` |
| Sections tilt then stack | `03` |
| Blinds/strips image reveal | `04` |
| Lottie driven by scroll | `05` |
| Marquee expands to full-screen | `06` |
| SVG lines drawing in | `07` |
| Portfolio with floating index numbers | `08` |
| Stacking cards | `09` |
| 3D tunnel / depth scroll | `10` or `12` |
| Draggable controls content | `11` |
| Cinematic slide + word reveals | `13` or `29` |
| Slides with progress bars | `14` |
| Nav expanding from small frame | `15` |
| Circular / dial image viewer | `16` |
| WebGL dissolve / shader effect | `17` |
| Drag + scroll infinite slider | `18` |
| Horizontal slider, cards scale at center | `19` |
| 3D letters on wave path | `20` |
| Sidebar minimap for gallery | `21` |
| Rotating 3D cylinder gallery | `22` |
| Physics explosion on scroll | `23` |
| Fixed bar with gap animation | `24` |
| Items in a rotating circle | `25` |
| Per-character text scrub + clip-path image | `26` |
| Huge heading pans horizontally + cards float | `27` |
| Chromatic aberration / color trail on scroll | `28` |
| Icons fly into headline slots | `30` |

---

## Anti-Patterns — What Kills the Awwwards Feel

| ❌ Never do this | ✅ Do this instead |
|---|---|
| `ease: "linear"` on UI animations | `expo.out` or `quart.out` |
| `ease: "ease-in-out"` on entries | GSAP named ease or custom cubic-bezier |
| Animating `width` / `height` | `transform: scaleX/Y` |
| Opacity fade with no movement | Add `y: 40` or `scale: 0.96` |
| Bounce ease on editorial UI | Reserve `elastic` for playful moments only |
| ScrollTrigger without `invalidateOnRefresh: true` | Always set on dimension-sensitive triggers |
| `will-change: transform` left on permanently | Add it; remove in `onComplete` |
| Animating more than 3 properties per tween | Split into separate tweens |
| All siblings animate simultaneously | Always stagger |
| `setTimeout` to sequence animations | GSAP `timeline()` with labels |
| CSS `transition` on scroll-synced elements | `gsap.set()` per frame — no CSS transition |
| `markers: true` left in production | Remove all debug markers |
| `scrub` with non-none easing | `ease: "none"` on all scrubbed tweens |
| Stale ScrollTrigger instances in React | `ctx.revert()` on every cleanup |
| Accumulating DOM nodes in infinite sliders | Remove outgoing slide in `onComplete` |
| GSAP Flip without killing on scroll-back | `flipAnim.kill()` + reset state |
| Lenis with `autoRaf: true` + GSAP ticker | `autoRaf: false` when GSAP drives the loop |
| `ScrollTrigger.create()` inside resize without `killAll()` first | `ScrollTrigger.killAll()` then re-init |
| SplitText before element is in DOM | Always run after `DOMContentLoaded` / append |
| Updating Three.js uniforms directly in scroll callback | Write to variable in scroll; read in rAF |
| `devicePixelRatio` uncapped on WebGL renderer | `Math.min(devicePixelRatio, 2)` always |
| MatterJS bodies recreated on every physics activation | Create as `isStatic: true`, flip to dynamic |
| rAF loop for simple scroll + CSS transform | Pure scroll event + `style.transform` is enough |
| `getStickyBarCenter()` cached as a variable | Keep as function — layout shifts invalidate cache |
| Parallax image without scale headroom | `scale(1.15)` minimum before applying translateX offset |
| SVG donut path without angle normalization | Always `((angle % TAU) + TAU) % TAU` |
| Per-character ScrollTrigger with easing | `ease: 'linear'` — scrubbed chars must be 1:1 |
| Clone elements inside pinned section | Append clones to `body` — they escape overflow |

---

## Performance Rules (non-negotiable)

1. **Only animate `transform` and `opacity`** — never width, height, top, left, margin
2. **`gsap.set()`** initial states before JS loads → prevents FOUA (flash of unstyled animation)
3. **`ScrollTrigger.refresh()`** after fonts/images load: `document.fonts.ready.then(() => ScrollTrigger.refresh())`
4. **`will-change: transform`** on all heavily animated elements — remove post-animation
5. **`ctx.revert()`** in React `useEffect` return — kills all GSAP + ScrollTrigger instances
6. **`gsap.ticker.lagSmoothing(0)`** always when using Lenis
7. **`gsap.ticker.remove(fn)`** on cleanup when ticker is used directly
8. **`ScrollTrigger.killAll()`** before re-init on resize
9. For Three.js: cancel RAF, dispose geometries + materials on unmount
10. **`scrub: true`** for 1:1 tracking; `scrub: 1+` for smoothed feel

### Patterns 31–45 (Next.js Components, Canvas, Pure-JS, Hybrid)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 31 | Reusable SplitText Line Reveal | `useGSAP` + `mask:'lines'` + `revert()` | Any Next.js text reveal component |
| 32 | Feature Blocks → Search Bar Morph | 4-phase progress + circleSize interpolation | SaaS product spotlight sections |
| 33 | Sticky Cards Inner-Wrapper Y | Pin outer, animate inner — never the pinned element | Next.js stacked card sections |
| 34 | Page Transition Footer Progress | Footer pin + progress bar → `window.location.href` | Multi-page Next.js project sites |
| 35 | Parallax Image (Lenis Hook) | `useLenis` + rAF lerp + `scale(1.25)` | Reusable parallax image component |
| 36 | Three.js Canvas-Texture Slider | Canvas 2D → Three.js texture + curved plane | Scroll-driven image reel |
| 37 | Infinite Arc Slider (Cosine) | `computeSlideTransform()` pure fn + cosine arc | Stage/spotlight image sliders |
| 38 | Single-ST Editorial Spotlight | One ST, three parallel streams (counter/images/titles) | Portfolio spotlight sections |
| 39 | Vanilla Infinite Horizontal Scroll | Clone buffer + boundary teleport + touch momentum | Zero-dependency infinite scroll |
| 40 | Logo Dissolve → 3D Cubes | Two-phase cube config + blur/opacity phasing | Product/brand reveal sections |
| 41 | IO + ScrollTrigger Height Expand | IntersectionObserver defers ST creation | Service list expansion |
| 42 | 3×3 Grid Mask Reveal | 9 mask divs + `background-image` + custom order | Image grid reveal animations |
| 43 | Multi-ST Revealer (Clip → Scale) | 5 ST instances + clip morph + `scale:20` fullscreen | Single-element scroll hero |
| 44 | Footer Physics Explosion | Custom `Particle` class + rAF + auto-reset | Footer surprise interactions |
| 45 | Canvas Image Sequence (Video Scrub) | Frame preload + DPR canvas + object-fit-cover draw | Scroll-driven video/product demos |

### Pattern Picker additions (31–45)

| User asks for... | Pattern |
|---|---|
| Reusable text reveal component | `31` |
| UI elements converge / morph into search bar | `32` |
| Stacking cards without pin glitch | `33` |
| Page transition driven by scroll progress | `34` |
| Drop-in parallax image component | `35` |
| Curved/cylindrical slider with flowing images | `36` |
| Arc-shaped spotlight slider | `37` |
| Counter + image stack + titles all synced | `38` |
| Infinite horizontal scroll, no libraries | `39` |
| Logo dissolves into 3D cubes | `40` |
| Service items expand on scroll | `41` |
| Grid mask reveal (tiled image) | `42` |
| One element rotates, morphs, scales to fullscreen | `43` |
| Confetti / particle explosion on scroll | `44` |
| Scroll scrubs a video frame-by-frame | `45` |

### Patterns 46–59 (State Machines, Virtualization, Hybrid, Multi-Phase)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 46 | Scatter Exit + Nearest-Edge Entry | `getEdgePosition()` + `animationRunning` mutex | Gallery with dramatic state transitions |
| 47 | Cards Slide Out → Float Back + Flip | `smoothstep` + `fixed→absolute` switch + `rotateY` | Hero-to-services card continuity illusion |
| 48 | Virtualized Infinite Scroll + Minimap | DOM virtualization Map + cubic snap | Portfolio infinite scroll with minimap |
| 49 | Capsule Scale + Char Reveal + Flip | `borderRadius` capsule + `card._revealed` flag | Multi-card timeline with dramatic reveals |
| 50 | Dashboard Scale-Through-Window | `transformOrigin` precision + `display:none` cleanup | Product dashboard reveal |
| 51 | Gallery Zoom + Column Parallax | 3 values from 1 progress + `z-index:-1` fixed gallery | Fullscreen gallery zoom effect |
| 52 | Lottie Frame Scrub (Playhead) | `playhead` object + `goToAndStop(frame, true)` | Scroll-driven video/animation |
| 53 | Next.js Card Peel + Image Zoom | Timeline position sync + counter-scale parallax | Next.js card stack with depth |
| 54 | Services Indicator + SplitType | Width measurement + image container translateY | Animated services/features list |
| 55 | Multi-Phase Clip + 3D Flicker | Random stagger flicker + `gsap.utils.interpolate` coords | Complex multi-element reveal |
| 56 | SVG Mask Expand + Word Reveal | CSS `mask-size` 0%→450% + 3-phase onUpdate | Shape-masked image reveal |
| 57 | Emoji Mouse Parallax + Scroll Transform | Dual movement factors + scroll section exit | Interactive hero with cursor tracking |
| 58 | Pure-JS Infinite Vertical + Snap | Zero-dependency virtualized scroll | No-library infinite scroll |
| 59 | Multi-Image Clip Cycle + Directional Exit | `cycleIndex` pattern + direction-aware exit | Multi-image pinned showcase |

### Pattern Picker additions (46–59)

| User asks for... | Pattern |
|---|---|
| Cards scatter to screen edges on transition | `46` |
| Cards flip to reveal back content | `47` |
| Infinite scroll with thumbnail sidebar | `48` |
| Card image that morphs from capsule/pill shape | `49` |
| Dashboard/app mockup zooms to fill screen | `50` |
| Fullscreen photo gallery that zooms outward | `51` |
| Video scrubbed by scroll position | `52` |
| Stacked cards peel away with depth/parallax | `53` |
| Services list with animated active indicator | `54` |
| Text flickers in randomly on scroll | `55` |
| SVG shape mask that expands to reveal image | `56` |
| Emoji or character follows cursor | `57` |
| Infinite scroll with zero dependencies | `58` |
| Cycle through images with different entry/exit per direction | `59` |

### Patterns 60–74 (Canvas, Classic Patterns, Three.js, CSS Masking, Component Patterns)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 60 | Canvas Triangle Grid Fill | Fisher-Yates shuffle + two-canvas z-index sandwich | Geometric reveal with horizontal cards |
| 61 | SplitText Character Wave + Slide | Alternating Y init + staggerFactor per char + container slide | Billboard-style title reveals |
| 62 | Circular Arc Carousel + IO Counter | Arc trig positioning + IntersectionObserver counter | Physical carousel with step indicator |
| 63 | Classic Pin Scale-Down Stack | `pinSpacing:false` + `endScalePoint` pixel anchoring | Universal Awwwards image stack |
| 64 | SVG Logo Mask Cinematic Reveal | `getBBox()` path align + `Math.pow` exponential zoom | Logo hero with cinematic reveal |
| 65 | Horizontal Gallery + IO Title Swap | `totalMove` from `scrollWidth` + IO root: slider | Horizontal scroll with title transitions |
| 66 | Sequential Clip-Path Reveal | `inset()` expand/collapse + ID-based section↔image link | Narrative image reveal sequence |
| 67 | Responsive Minimap Navigator | Overlap math + lerp + axis abstraction | Click/swipe/scroll minimap UI |
| 68 | CSS 3D Orbital Gallery | `transformOrigin -600px Z` orbit + mouse lazy tilt | Immersive 100-item 3D gallery |
| 69 | Three.js Mesh Distortion Slider | Vertex Z displacement + velocity history buffer | Tactile infinite image carousel |
| 70 | Video Zoom + Mouse Parallax | `animState` unified store + inverse scale × mouse | Video hero with cursor depth |
| 71 | Layered Mask Image Reveal | PNG `mask-image` + staggered depth scaling | Subject-cutout depth reveal |
| 72 | Vertical Text Stretch + Void Zoom | `scaleY = sectionH/headingH` + `scale(10)` void exit | Word-as-space typographic section |
| 73 | Sticky Cards 3D Tilt Exit | Next card as trigger + `rotateX` from bottom + `::after` overlay | Classic card stack with 3D depth |
| 74 | Next.js Sticky Cards (useGSAP) | `useGSAP` scope + alternating `rotateZ` + CSS var overlay | React/Next.js card stack component |

### Pattern Picker additions (60–74)

| User asks for... | Pattern |
|---|---|
| Geometric shapes fill in on scroll | `60` |
| Words or letters wave into position | `61` |
| Cards orbiting in a circle / carousel | `62` |
| Classic image scale-down stack | `63` |
| Logo that emerges / zooms out from a mask | `64` |
| Horizontal scroll with title animations | `65` |
| Images reveal one by one as user scrolls through text | `66` |
| Sidebar image navigator with click/swipe | `67` |
| Images in a 3D spinning ring | `68` |
| Slider with elastic / warp distortion | `69` |
| Video that grows from small to fullscreen | `70` |
| Subject cutout with layered depth panels | `71` |
| Text that stretches to fill entire screen | `72` |
| Cards with 3D tilt and black fade on exit | `73` |
| Next.js sticky card component with overlay | `74` |

### Patterns 75–89 (Hero Sequences, Physics, Column Transitions, Three.js, Next.js)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 75 | Hero Window Zoom + Sky Parallax | Sky `offsetHeight - vh` travel + deferred copy reveal | Immersive hero section |
| 76 | Infinite Clip-Path Carousel + Magnetic | On-demand slide creation + `quickTo` magnetic | Scroll-driven fullscreen carousel |
| 77 | MatterJS Physics Tag Cloud | `Bodies` + DOM sync rAF + scroll-triggered drop | Interactive footer tags |
| 78 | Project Card Stagger (Opposing Rotation) | `yPercent:150` + ±rotation + one-shot trigger | Portfolio card grid |
| 79 | Column Phase Transitions + SplitText | `currentPhase` state + reversible `gsap.to` | Multi-column narrative layout |
| 80 | 3D Card Peel State Machine | Segment-based PAST/PRESENT/FUTURE + `center bottom` origin | Premium card stack |
| 81 | Text Fill Reveal + Header Collapse | `--clip-progress` CSS var + `data-text` + SVG scale-down | Long-form editorial pages |
| 82 | Scroll Slider + Side Markers + Progress | `SplitText mask:true` + index `scaleX` + image pool cap | Featured project slider |
| 83 | Word Block Swap + Velocity Marquee | `getWordProgress()` pure function + Lenis velocity tap | Scroll-driven copy reveal |
| 84 | 3D Image Scatter + Cover + Word Swap | Predefined direction vectors + Z scatter + word windows | Portfolio spotlight section |
| 85 | Hero Thumbnail Handoff + Column Parallax | 4-phase chain + `interpolate(vw, 200px)` + boolean guard | Hero-to-about transition |
| 86 | Three.js GLSL Shader Distortion Slider | Vertex sine distortion + fragment texture blend + snap | Premium image slider |
| 87 | Next.js Tactical Field-View + SVG Mask | CSS `mask-image` scale + saturation phase + staggered markers | Interactive data/product hero |
| 88 | Parallax Footer + Three.js GLTF Model | userData bridge + scroll+mouse combined in rAF | Footer with 3D product model |
| 89 | Three.js Product Timeline (5 phases) | Circular clip + char marquee + dividers + model delta rotation | Product showcase section |

### Pattern Picker additions (75–89)

| User asks for... | Pattern |
|---|---|
| Hero that zooms into a window frame | `75` |
| Infinite carousel with directional clip-path | `76` |
| Physics tags / balls dropping in a container | `77` |
| Portfolio grid where cards rotate in | `78` |
| Layout where columns slide and swap content | `79` |
| Card stack where cards peel with 3D rotation | `80` |
| Text that fills with color as you scroll | `81` |
| Pinned slider with numbered side indicators | `82` |
| Text paragraphs that swap word by word | `83` |
| Images that explode outward in 3D | `84` |
| Hero image that shrinks to a thumbnail | `85` |
| Slider where images distort / warp on scroll | `86` |
| Tactical / data overlay with field-view mask | `87` |
| Footer with 3D model that responds to mouse | `88` |
| Product section with rotating 3D model | `89` |

### Patterns 90–103 (Bezier, Triptych, 3D Deck, Highlight Reveal, Sweep, Physics, SVG, Variable Font, Infinite, Horizontal)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 90 | Bezier Thumbnail Parade + Clipped Title | Quadratic Bezier arc + diagonal clip-path window | Cinematic spotlight section |
| 91 | Image Triptych Gap + 3D Flip | Boolean flags + `preserve-3d` + stagger flip | Pre-split image card reveal |
| 92 | 3D Stacked Slide Deck + SplitText | Dynamic slide DOM + `wheelAccumulator` + dual-lock | Scroll/touch slide deck |
| 93 | Word Highlight Block Fade-Swap | Manual word wrap + layered opacity + `scaleFactor` math | Pinned text reveal section |
| 94 | Team Placeholder → Card Staged Reveal | Two `ScrollTrigger` phases + `cardWindow = 1/n` | Team/people section |
| 95 | Next.js Neon Character Sweep | `completedCharacters` Set + 100ms settle timer | Reusable copy component |
| 96 | Pinned Cards + Color Progress Bar | `currentActiveIndex` guard + color-changing bar | Card carousel with indicators |
| 97 | Card Stack Entrance + 2×2 Scatter | Custom cubic ease-out + phase offset arrays | Portfolio spotlight |
| 98 | SVG Stroke Path Draw | `getTotalLength()` + `strokeDashoffset` (8 lines) | Layout-integrated illustration |
| 99 | Variable Font Weight Marquee | `SplitType` + `fontWeight:'100'→'900'` + stagger | Scroll-reactive typography |
| 100 | Infinite Contact Loop + Gap Expansion | `Lenis infinite:true` + two ST per row + icon swap | Infinite contact/service feed |
| 101 | Vertical → Horizontal + Card Parallax | `width:400vw` + per-card translateX/rotation | 404 page / creative layout |
| 102 | Image Grid Scale-In + Directional Out | `data-origin` → `transform-origin` + pin exit | Portfolio work grid |
| 103 | Infinite Text Menu (Drag + Wheel + Lerp) | Modulo position wrap + rAF lerp + speed scale | Fullscreen navigation menu |

### Pattern Picker additions (90–103)

| User asks for... | Pattern |
|---|---|
| Thumbnails floating along a curved arc | `90` |
| Three-panel image that splits apart and flips | `91` |
| 3D card deck navigated by scroll or swipe | `92` |
| Words that light up then settle through colored blocks | `93` |
| Team cards that slide in over placeholder silhouettes | `94` |
| Text that sweeps neon then settles (Next.js component) | `95` |
| Cards rotating in with color progress indicator | `96` |
| Cards stacking then scattering to a grid | `97` |
| SVG line that draws as you scroll | `98` |
| Font that gets bolder as it scrolls into view | `99` |
| Infinitely scrolling contact info with expanding gaps | `100` |
| Horizontal scroll section on a vertical-scroll page | `101` |
| Grid images that scale up from bottom, scale out on exit | `102` |
| Infinite drag/scroll menu with inertia | `103` |

### Patterns 104–118 (Landing Page Reveals, Preloaders, WebGL, Interactive)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 104 | 3D Perspective Gallery + Z Loop + Fire | `perspective:2000px` + `stagger repeat:-1` + GIF at click | Infinite 3D gallery |
| 105 | Multi-Variant Hover Image Reveal | `applyVariantStyles()` + `isHovering` guard + 200ms leave | Navigation with image previews |
| 106 | Circular Card Deck Shuffle + Spread | Trig positioning + `Flip`-free spread calc + `CustomEase 'hop'` | Landing page card reveal |
| 107 | Slot-Machine Counter + Clip Image Cascade | 4 independent digit column strips + two-step progress bar | Loading screen reveal |
| 108 | Random Counter + Polygon Clip + Dual Overlay | `setInterval` maxDuration + polygon hero reveal + dual clip layers | Hero section reveal |
| 109 | Breathing Block Preloader + Clip Wipe | 5-stage scale sequence + `document.fonts.ready` + `padStart` counter | Premium preloader |
| 110 | GSAP Object Counter + Two-Phase Polygon | `{value:0}` tween + center-square → full-viewport | Cinematic preloader |
| 111 | SVG Mask Punch-Out + Button Reveal | `mask-composite:subtract` + scale mask 15× + `back.out` buttons | Creative preloader |
| 112 | Three-Column Header Letter Spread | Letter spread/return + center column expand + clip stagger | Layout-based page load |
| 113 | SVG TextPath Orbital Loader + Counter | `attr:{textLength}` yoyo + offset correction formula + random SVG rotate | Artistic loading screen |
| 114 | Cinematic Preloader + Logo Morph | Alternating char Y offsets + first/last char center slide + blend-mode | Agency/studio preloader |
| 115 | Three.js Fluid Trail (Ping-Pong) | `WebGLRenderTarget` ping-pong + fluid decay shader + dual texture blend | Interactive image reveal |
| 116 | Three.js Fractal Glass + Mouse Parallax | `fract()` stripe loops + `smoothstep` edge fade + lerped mouse UV | Textured hero image effect |
| 117 | Scroll Logo-to-3D Cube Morph | `lerp()` utility + `cubesData.js` module + two-phase cube flip | Scroll-driven 3D transition |
| 118 | Linear-to-Circular Flip + Counter | `Flip.getState/from` + trig circle positions + fake counter | Gallery reveal animation |

### Pattern Picker additions (104–118)

| User asks for... | Pattern |
|---|---|
| Images flying toward viewer in an infinite loop | `104` |
| Navigation list where hovering shows directional image preview | `105` |
| Cards fanning out into a circle then spreading to a row | `106` |
| Slot-machine style digit counter preloader | `107` |
| Loading counter that counts irregularly then reveals hero | `108` |
| Preloader block that breathes/pulses before wiping away | `109` |
| Counter that pauses at a centered square then explodes | `110` |
| Pill-shaped cutout that expands to reveal page | `111` |
| Page load with header letters that spread apart | `112` |
| Loading screen with text orbiting in circles | `113` |
| Preloader where logo morphs to navbar position | `114` |
| Cursor that paints through one image to reveal another | `115` |
| Image with frosted glass / fractal refraction | `116` |
| Logo that dissolves into 3D cubes on scroll | `117` |
| Gallery items that rearrange from a line into a circle | `118` |

### Patterns 119–132 (Landing Pages, Preloaders, Interactions, Editorial Reveals)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 119 | Awwwards: Image-in-Text + Cursor + Nav Previews | `background-clip:text` + `quickTo` + `mix-blend-mode:difference` | Premium agency hero |
| 120 | CSS-First + GSAP Entrance + ScrollTrigger | `gsap.matchMedia()` + `once:true` + `.js` class guard | Responsive landing template |
| 121 | Icon Migration into Headline (4-Phase) | Lazy clones + arc trajectory + `visibility:hidden` placeholders | Cinematic scroll showcase |
| 122 | Portfolio: Hover Preview + Magnetic + Page Transition | `quickTo` preview + `elastic.out` spring + `onComplete` navigate | Portfolio / work showcase |
| 123 | Multi-Layer Mouse Parallax | `data-depth` + `quickTo` per element + `(hover:hover)` guard | Interactive hero depth |
| 124 | 3D Tile Grid Flip + Mouse Trail | `background-position` per tile + cooldown + `stagger:'random'` | Interactive gallery surface |
| 125 | Scale-Out Images → Flip Stack + Clip Text | `Flip.getState/from` + negative stagger + DOM cleanup | Cinematic image reveal |
| 126 | 4-Phase Clip Expand + Video + Logo Char Split | `inset()` phases + object counter + `.anim-out` char exit | Film/studio landing |
| 127 | Overlay Kinetic Text + Flicker Grid + Banner Fly-In | Image cycling `setInterval` + random set + mirror banners | Agency showreel intro |
| 128 | Dual Overlay Split Reveal + Logo Morph + Card | Pre-positioned dummy overlay + clip halves split apart | Studio preloader |
| 129 | Odometer Counter + Flip Bounce + Editorial Reveal | Flip scale bounce sub-TL + `animateImages()` returns TL | Magazine/editorial launch |
| 130 | 5-Image Array → Hero + Overlay Text Ticker | Gap animation + center-line collapse + overlay step ticker | Product/campaign reveal |
| 131 | 5-Column Digit Loader + Dual Block Wipe + CTA | Odometer + 2 block clip wipe + `back.out` CTA pop | Startup landing loader |
| 132 | Modern Hero + ScrollTrigger Reveals + Sticky Nav | `once:true` + `scaleX` dividers + nav CSS class toggle | Clean versatile template |

### Pattern Picker additions (119–132)

| User asks for... | Pattern |
|---|---|
| Image visible through letter shapes (image-in-text) | `119` |
| Cursor that changes blend-mode on hover | `119` |
| Hovering nav links reveals a following image preview | `119`, `122` |
| Responsive landing with clean CSS + GSAP scroll reveals | `120` |
| Icons that fly into gaps in a headline as you scroll | `121` |
| Project list where hovering shows image + magnetic buttons | `122` |
| Multiple elements moving at different speeds on mouse move | `123` |
| Grid of tiles that flip on hover or all at once | `124` |
| Images that scatter down then stack in a corner via Flip | `125` |
| Video that reveals through an expanding slit | `126` |
| Overlay that flickers through images rapidly | `127` |
| Two overlays that split apart like curtains | `128` |
| Odometer-style counter + images bouncing into position | `129` |
| Images that collapse to a single hero + overlay wipes up | `130` |
| Digit counter + two blocks that wipe upward | `131` |
| Clean hero load + scroll section reveals + sticky nav | `132` |

### Patterns 133–143 (WebGL Fluid, Three.js, Physics, Interactive, Preloaders)

| # | Pattern Name | Key Technique | Best For |
|---|---|---|---|
| 133 | Interactive Fluid Gradient (WebGL) | Ping-pong `FloatType` render targets + `animationCount` idle guard | Animated gradient background |
| 134 | Three.js GLB Float + Scroll Rotation | `basicAnimate→animate` phases + `Box3` centering + Lenis scroll rotation | 3D model hero section |
| 135 | Horizontal Digit Counter + SVG Star Expand | Horizontal strip slide + `scale:45` star fill + `rotateY(90deg)` reveal | Premium counter preloader |
| 136 | Click-Spawned Media Float (Sound) | `new Audio().play()` per click + per-element GSAP timeline + `items` cleanup | Interactive media experience |
| 137 | Video Hero + Letter Clip + Block Wipe + Font Expand | `movements[]` per letter + block `stagger:'random'` + `mix-blend-mode:difference` | Video-background hero |
| 138 | Matter.js Gravity Toggle Cards | `Body.setStatic` toggle + `afterUpdate` DOM sync + `easeOutQuad` lerp restore | Physics interactive page |
| 139 | Logo Particle Force Field (Raw WebGL) | `Float32Array` + `bufferSubData` + spring physics + `animationCount` guard | Interactive logo effect |
| 140 | Emoji Mouse Trail Preloader | Pythagorean distance gate + sequential fall delay + `window.onload` wipe | Playful preloader |
| 141 | Image Strip Slide-In Loader | `width:250%` strip + dual clip scissors effect + cascade reveal | Editorial image loader |
| 142 | Random Counter + 10-Bar Block Wipe + Letters | Recursive `setTimeout` variable speed + `height:0` bars + letter divs | Simple clean preloader |
| 143 | 3D Curved Video Gallery + Mouse Parallax | `Math.abs(x)×curvature` bow + `VideoTexture` + per-plane `phaseOffset` | 3D video gallery |

### Pattern Picker additions (133–143)

| User asks for... | Pattern |
|---|---|
| Fluid/lava lamp animated gradient background | `133` |
| 3D model that floats and rotates with scroll | `134` |
| Counter where digits slide like an odometer then stars explode | `135` |
| Page where clicking spawns flying images/videos | `136` |
| Video background where headline letters have organic scatter | `137` |
| Cards that fall with real gravity when toggled | `138` |
| Logo made of particles that react to cursor | `139` |
| Preloader where moving the mouse leaves an emoji trail | `140` |
| Loader where a row of images slides in then wipes away | `141` |
| Simple clean counter + bars wipe preloader | `142` |
| Grid of videos in 3D curved formation | `143` |