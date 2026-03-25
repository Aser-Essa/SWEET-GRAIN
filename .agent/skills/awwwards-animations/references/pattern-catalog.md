# Pattern Catalog — 15 Real-World GSAP Animation Recipes

Each pattern is production-verified. Key code blocks are copy-paste ready.
Use the pattern number as reference in SKILL.md's quick-reference table.

---

## 01 — Infinite Clip-Path Carousel

**Scroll-Triggered Infinite Carousel with Clip-Path Reveal and Parallax Center Image**

### Concept

Fullscreen infinite carousel generating slides dynamically on every scroll event. Each transition: clip-path reveal on incoming bg, scale zoom on outgoing, separately animated center foreground image, staggered text animations. Only 2 slides exist in DOM at any time.

### Key Mechanics

- `html, body { height: 2000vh }` — page never actually scrolls, slider is `position:fixed`
- Clip-path for bg: scroll down → `inset(100% 0 0 0)` → `inset(0% 0 0 0)`
- Center image clip: **opposite** to background — scroll down → `inset(0 0 100% 0)` → `inset(0 0 0 0)`
- Outgoing bg: `gsap.to(currentBgImg, { scale: 1.2, duration: 1.2 })` — always scale UP
- All timeline animations at position `0` (simultaneous)
- `animating + scrollAllowed` flags = mutex. 1000ms cooldown between scroll events
- Touch: 50px swipe threshold

### Core Code

```js
// Factory pattern — keeps DOM creation separate from animation
function createSlide(slideNum, scrollDirection) {
  const slide = document.createElement("div");
  slide.className = "slide";
  const bgWrapper = document.createElement("div");
  bgWrapper.className = "slide-bg-image-wrapper";
  // Initial clip based on direction
  const clipStart =
    scrollDirection === "down" ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)";
  gsap.set(bgWrapper, { clipPath: clipStart });
  // ...build full structure
  return slide;
}

function animateSlide(direction) {
  if (animating || !scrollAllowed) return;
  animating = true;
  scrollAllowed = false;

  const exitY = direction === "down" ? "-100vh" : "100vh";
  const nextSlide = createSlide(nextIndex, direction);
  document.body.appendChild(nextSlide);

  const tl = gsap.timeline({
    onComplete: () => {
      currentSlideEl.remove();
      animating = false;
      setTimeout(() => (scrollAllowed = true), 300);
    },
  });

  // All at position 0 — simultaneous
  tl.to(currentBgImg, { scale: 1.2, duration: 1.2 }, 0)
    .to(
      nextBgWrapper,
      { clipPath: "inset(0% 0 0 0)", duration: 1.0, ease: "power3.inOut" },
      0,
    )
    .to(
      nextCenterWrapper,
      { clipPath: "inset(0 0 0% 0)", duration: 1.0, ease: "power3.inOut" },
      0,
    )
    .to(currentTextEls, { y: exitY, opacity: 0, duration: 0.6 }, 0)
    .from(
      nextTextEls,
      { y: "100%", duration: 0.8, stagger: 0.08, ease: "quart.out" },
      0.2,
    );
}
```

### Scroll + Touch Setup

```js
window.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    if (Date.now() - lastScrollTime < 1000) return;
    animateSlide(e.deltaY > 0 ? "down" : "up");
    lastScrollTime = Date.now();
  },
  { passive: false },
);
```

---

## 02 — Expanding Grid Rows

**Scroll-Driven Expanding Grid Rows with Per-Row Viewport Progress Tracking**

### Concept

Dense project grid where each row starts compressed (125vw) and expands to 500vw independently as it travels through the viewport. Wave-like cascade effect. Next.js + GSAP ticker.

### Key Mechanics

- `rowStartWidth: 125` (vw), `rowEndWidth: 500` (vw). Mobile: `250 / 750`
- Section height pre-calculated by temporarily expanding row 0, measuring, reverting — single paint
- GSAP ticker drives per-frame width calculations (not RAF) for Lenis sync
- `overflow: hidden` on `.projects-section` — mandatory or horizontal scrollbar appears
- `invalidateOnRefresh: true` on all resize-sensitive ScrollTriggers

### Core Code (Next.js)

```jsx
"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function ProjectsGrid() {
  const sectionRef = useRef(null);
  const rowsRef = useRef([]);

  useEffect(() => {
    const rows = rowsRef.current.filter(Boolean);
    const isMobile = window.innerWidth < 1000;
    const startW = isMobile ? 250 : 125;
    const endW = isMobile ? 750 : 500;

    // Pre-calculate expanded section height
    rows[0].style.width = endW + "vw";
    const expandedRowH = rows[0].offsetHeight;
    rows[0].style.width = startW + "vw";

    const style = getComputedStyle(sectionRef.current);
    const gap = parseFloat(style.gap) || 0;
    const padT = parseFloat(style.paddingTop) || 0;
    const padB = parseFloat(style.paddingBottom) || 0;
    const totalH =
      expandedRowH * rows.length + gap * (rows.length - 1) + padT + padB;
    sectionRef.current.style.height = totalH + "px";

    function onScrollUpdate() {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      rows.forEach((row) => {
        const rect = row.getBoundingClientRect();
        const rowTop = rect.top + scrollY;
        const rowBottom = rowTop + row.offsetHeight;
        const animStart = rowTop - vh;
        const range = rowBottom - animStart;
        const progress = Math.min(
          1,
          Math.max(0, (scrollY - animStart) / range),
        );
        row.style.width = startW + (endW - startW) * progress + "vw";
      });
    }

    gsap.ticker.add(onScrollUpdate);
    return () => gsap.ticker.remove(onScrollUpdate);
  }, []);

  return (
    <section ref={sectionRef} style={{ overflow: "hidden" }}>
      {rows.map((row, i) => (
        <div
          key={i}
          ref={(el) => (rowsRef.current[i] = el)}
          className="projects-row"
        >
          {/* project cards */}
        </div>
      ))}
    </section>
  );
}
```

---

## 03 — Section Tilt + Deferred Pin

**Scroll-Scrubbed Section Tilt with Content-Aware Deferred Pinning**

### Concept

Each section enters with a tilt (rotateX/Y) anchored at bottom-left, settles upright, then pins only AFTER full content is seen (`start: 'bottom bottom'`). Next sections slide over the pinned one. The "content-aware pin" — the key innovation.

### Key Mechanics

- `transform-origin: bottom left` on `.container`, initial `rotate: -6deg` in CSS
- Tilt scrub: `start: 'top bottom'`, `end: 'top 30%'`, `ease: 'none'`
- Pin: `start: 'bottom bottom'`, `end: 'bottom top'`, `pinSpacing: false`
- Skip pin on **last section** — no handoff needed
- Do NOT apply transforms to `<section>` — only to `.container` inside it

### Core Code (Next.js + useGSAP)

```jsx
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger);

export default function TiltSections() {
  useGSAP(() => {
    const sections = gsap.utils.toArray("section");
    sections.forEach((section, index) => {
      const container = section.querySelector(".container");

      // Tilt settle
      gsap.to(container, {
        rotation: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "top 30%",
          scrub: true,
        },
      });

      // Content-aware pin — skip last
      if (index === sections.length - 1) return;
      ScrollTrigger.create({
        trigger: section,
        start: "bottom bottom", // ← the content-aware key
        end: "bottom top",
        pin: true,
        pinSpacing: false,
      });
    });
  });
}
```

```css
section {
  height: 100vh;
  overflow: hidden;
}
.container {
  width: 100%;
  height: 100%;
  transform-origin: bottom left;
  rotate: -6deg; /* initial tilt */
  will-change: transform;
}
```

---

## 04 — Multi-Strip Blinds Reveal

**Scroll-Pinned 25-Strip Blinds Image Reveal with Staggered Clip-Path**

### Concept

25 horizontal strips per image, each with its own clip-path. Scrolling reveals strips staggered bottom-to-top. Simultaneously: outgoing image scales up (1 → 1.25), title animates in/out. Custom `transitionRanges` maps scroll progress to image index.

### Key Mechanics

- `stripsCount = 25` — sweet spot
- Strip clip-path: `topPercent = (i/25)*100`, `bottomPercent = ((i+1)/25)*100`
- Collapsed: `polygon(0% ${bottom}, 100% ${bottom}, 100% ${bottom-0.01}%, 0% ${bottom-0.01}%)`
- Per-strip delay: `delay = (stripIndex / stripsCount) × 0.4`
- Speed multiplier ×2 on strip progress
- Title change at progress 0.5 within each transition (strips cover the swap)

### Core Code

```js
const stripsCount = 25;

// Per-strip clip-path during transition
function getStripClip(i, imageProgress) {
  const top = (i / stripsCount) * 100;
  const bottom = ((i + 1) / stripsCount) * 100;
  const delay = (i / stripsCount) * 0.4;
  let adjusted = (imageProgress - delay) * 2; // speed ×2
  adjusted = Math.min(1, Math.max(0, adjusted));
  const newTop = top * (1 - adjusted);
  return `polygon(0% ${newTop}%, 100% ${newTop}%, 100% ${bottom}%, 0% ${bottom}%)`;
}

// In ScrollTrigger onUpdate:
ScrollTrigger.create({
  trigger: sliderSection,
  start: "top top",
  end: "+=1500%", // ~5 slides × 300vh
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const imageProgress = calculateImageProgress(self.progress); // decimal 0–numSlides
    const currentIndex = Math.floor(imageProgress);
    const slideProgress = imageProgress - currentIndex;

    slides.forEach((slide, i) => {
      const strips = slide.querySelectorAll(".strip");
      strips.forEach((strip, s) => {
        if (i < currentIndex) {
          // completed — full
          gsap.set(strip, {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          });
        } else if (i === currentIndex) {
          // active transition
          gsap.set(strip, { clipPath: getStripClip(s, slideProgress) });
        } else {
          // future — collapsed
          const b = ((s + 1) / stripsCount) * 100;
          gsap.set(strip, {
            clipPath: `polygon(0% ${b}%, 100% ${b}%, 100% ${b}%, 0% ${b}%)`,
          });
        }
      });
    });
  },
});
```

---

## 05 — Lottie Frame Scrubber

**Scroll-Driven Lottie Frame Scrubber with Layout-Aware Behavior Handoff**

### Concept

Lottie animation advances frame-by-frame with scroll (hero zone). At a threshold, hero image compresses toward corner (Zone 2), and Lottie character traverses the page vertically (Zone 3). Three clean ScrollTrigger zones, no overlap.

### Key Mechanics

- `autoplay: false` — scroll IS the playhead
- `frameIndex = Math.floor(scrolledPx / pixelsPerFrame) % totalFrames` (loops)
- `isAnimationPaused` flag flips on Zone 3 `onEnter` — stops frame updates
- `transform-origin: top right` on hero image — shrinks into corner
- Scroll direction flips `scaleX(-1)` on character in ALL zones

### Core Code

```js
import lottie from "lottie-web";

const lottieAnim = lottie.loadAnimation({
  container: document.querySelector(".lottie"),
  path: "/animation.json",
  renderer: "svg",
  autoplay: false,
  loop: false,
});

let isAnimationPaused = false;
let scrollDirection = "down";
let lastScrollY = 0;

// Zone 2: hero image compression
ScrollTrigger.create({
  trigger: ".about",
  start: "top bottom",
  end: "top 30%",
  scrub: true,
  onUpdate(self) {
    const w =
      heroImageInitialWidth + (300 - heroImageInitialWidth) * self.progress;
    gsap.set(heroImageEl, { width: w }); // NOT gsap.to — per frame
  },
});

// Zone 3: character traversal
ScrollTrigger.create({
  trigger: ".about",
  start: "top 30%",
  end: "bottom top",
  scrub: true,
  onEnter: () => (isAnimationPaused = true),
  onLeaveBack: () => (isAnimationPaused = false),
  onUpdate(self) {
    const offset = self.progress * window.innerHeight * 1.2; // 20% overshoot
    gsap.set(lottieContainer, { y: -offset });
    gsap.set(lottieContainer, { scaleX: scrollDirection === "up" ? -1 : 1 });
  },
});

// Zone 1: frame scrubbing
ScrollTrigger.create({
  trigger: ".hero",
  start: "top top",
  end: "bottom bottom",
  scrub: true,
  onUpdate(self) {
    if (!isAnimationPaused) {
      const px = self.progress * heroEl.offsetHeight;
      const frame = Math.floor(px / pixelsPerFrame) % lottieAnim.totalFrames;
      lottieAnim.goToAndStop(frame, true);
    }
    gsap.set(lottieContainer, { scaleX: scrollDirection === "up" ? -1 : 1 });
  },
});
```

---

## 06 — Marquee → Horizontal Flip

**Marquee-to-Full-Screen GSAP Flip Transition with Scroll-Driven Horizontal Panel Reveal**

### Concept

A rotating marquee of images. One image (`.pin`) is cloned at viewport center, positioned with `getBoundingClientRect`, then transitions to fullscreen via GSAP Flip as scroll progresses. Horizontal scroll reveals panels. Single master ScrollTrigger with progress zones.

### Key Mechanics

- Clone to `body` — escapes scrolling parent cleanly
- `Flip.getState(clone)` → apply full-screen styles → `Flip.from(savedState, { paused: true })`
- Drive with `flipAnim.progress(p)` in `onUpdate`
- Color lerp: 0–5% of scroll
- Flip tween: 5%–20% of scroll
- Horizontal scroll: 20%–95% of scroll
- `flipAnim.kill()` + reset on scroll-back

### Core Code

```js
gsap.registerPlugin(ScrollTrigger, Flip);

let flipAnim = null;
let clone = null;

function createClone() {
  if (clone) return;
  const pinImg = document.querySelector(".pin img");
  const rect = pinImg.getBoundingClientRect();
  clone = pinImg.cloneNode(true);
  gsap.set(clone, {
    position: "fixed",
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    rotation: -5, // match marquee wrapper rotation
    pointerEvents: "none",
    willChange: "transform",
    zIndex: 100,
  });
  document.body.appendChild(clone);
  gsap.set(pinImg, { opacity: 0 });
}

ScrollTrigger.create({
  trigger: ".horizontal-scroll",
  start: "top top",
  end: "+=500%",
  pin: true,
  pinSpacing: true,
  scrub: true,
  onUpdate(self) {
    const p = self.progress;

    // 0–5%: color transition
    if (p < 0.05) {
      container.style.backgroundColor = lerpColor(light, dark, p / 0.05);
    }

    // 5–20%: Flip transition
    if (p >= 0.05 && p < 0.2 && clone) {
      if (!flipAnim) {
        const state = Flip.getState(clone);
        gsap.set(clone, {
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          rotation: 0,
          margin: 0,
        });
        flipAnim = Flip.from(state, { ease: "none", paused: true });
      }
      flipAnim.progress((p - 0.05) / 0.15);
    }

    // 20–95%: horizontal scroll + clone parallax
    if (p >= 0.2 && p < 0.95) {
      const hp = (p - 0.2) / 0.75;
      gsap.set(wrapper, { x: -(hp * 66.67) + "%" });
      gsap.set(clone, { x: -(hp * 22) + "%" });
    }

    // Scroll back cleanup
    if (p < 0.2 && flipAnim) {
      flipAnim.kill();
      flipAnim = null;
      container.style.backgroundColor = "";
      gsap.set(wrapper, { x: 0 });
    }
  },
});
```

---

## 07 — SVG Stroke Draw Transition

**Scroll-Pinned SVG Stroke Draw-On / Sweep-Off Section Transition**

### Concept

9 straight + 2 curved SVG paths draw on in a zigzag sequence as scroll progresses, then sweep off. Section content swaps at 50% progress (masked by strokes). Full sequence on one GSAP timeline scrubbed to scroll.

### Key Mechanics

- `pathLength = path.getTotalLength()` → set `strokeDasharray = strokeDashoffset = pathLength`
- Animate `strokeDashoffset → 0` to draw. `→ -pathLength` to sweep off in same direction
- Reveal order array (not DOM order): `['svg-1-1', 'svg-2-1', 'svg-3-1', ...]` — zigzag
- `spacingFactor = 0.08` per path
- Curved strokes: draw-on 0.25s → pause 0.3s → sweep-off 0.25s
- Row sweep: `x: '-120%'`, stagger `0.06`
- `onUpdate: progress > 0.5` → toggle `.out` class → swap background + headline

### Core Code

```js
// Initialize all paths
document.querySelectorAll(".svg-row path").forEach((path) => {
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
});

const tl = gsap.timeline();

ScrollTrigger.create({
  trigger: introSection,
  start: "top top",
  end: "+=400%",
  pin: true,
  pinSpacing: true,
  scrub: true,
  animation: tl, // ← attach timeline to scrollTrigger
  onUpdate(self) {
    if (self.progress > 0.5) introSection.classList.add("out");
    else introSection.classList.remove("out");
  },
});

// Zigzag reveal order
const revealOrder = [
  "svg-1-1",
  "svg-2-1",
  "svg-3-1",
  "svg-1-2",
  "svg-3-2",
  "svg-2-2",
  "svg-1-3",
  "svg-3-3",
  "svg-2-3",
];
const spacingFactor = 0.08;

revealOrder.forEach((id, i) => {
  const path = document.getElementById(id).querySelector("path");
  tl.to(
    path,
    { strokeDashoffset: 0, duration: 0.3, ease: "power2.inOut" },
    i * spacingFactor,
  );
});

// Curved strokes — draw then sweep
const curveStart = (revealOrder.length - 1) * spacingFactor + 0.15;
["curve-1", "curve-2"].forEach((id, i) => {
  const path = document.getElementById(id).querySelector("path");
  const len = path.getTotalLength();
  const start = curveStart + i * 0.05;
  tl.to(
    path,
    { strokeDashoffset: 0, duration: 0.25, ease: "power2.out" },
    start,
  );
  tl.to(
    path,
    { strokeDashoffset: -len, duration: 0.25, ease: "power2.in" },
    start + 0.3,
  );
});

// Row sweep out
tl.to(
  ".svg-row",
  { x: "-120%", duration: 0.4, ease: "power3.inOut", stagger: 0.06 },
  curveStart + 0.5,
);
```

---

## 08 — Portfolio Floating Index

**Portfolio Gallery with Velocity-Responsive Floating Index Mask**

### Concept

Each project section shows a large index number (e.g., "01") in a clip-masked wrapper that floats to viewport center as the section scrolls into view. Scroll velocity adds subtle offset. Sidebar indicator triangle and preview image update per-project.

### Key Mechanics

- `.mask { overflow: hidden }` — `h1` starts at `top: 0`, floats to `window.innerHeight / 2 - maskHeight / 2`
- Velocity: `scrollVelocity = scrollY - lastScrollY` on `scroll` event. Clamp `±30px`. Multiply `×0.05`
- `anticipatePin: 1, fastScrollEnd: true, preventOverlaps: true` on all project triggers
- Progress bar: `scaleY` + `transform-origin: top` (GPU accelerated)
- Preview image: per-image ScrollTrigger at `top: 50%` / `bottom: 50%`

### Core Code

```js
const projects = gsap.utils.toArray(".project");
let scrollVelocity = 0,
  lastScrollTop = 0;

window.addEventListener("scroll", () => {
  scrollVelocity = window.scrollY - lastScrollTop;
  lastScrollTop = window.scrollY;
});

// Progress bar
ScrollTrigger.create({
  trigger: ".gallery",
  start: "top top",
  end: "bottom bottom",
  onUpdate: (self) => gsap.set(progressBar, { scaleY: self.progress }),
});

projects.forEach((project, index) => {
  const mask = project.querySelector(".mask");
  const maskHeight = mask.offsetHeight;

  ScrollTrigger.create({
    trigger: project,
    start: "top bottom",
    end: "bottom top",
    anticipatePin: 1,
    fastScrollEnd: true,
    preventOverlaps: true,
    onUpdate() {
      const rect = project.getBoundingClientRect();
      const center = window.innerHeight / 2;
      const velocityOffset = Math.min(30, Math.max(-30, scrollVelocity * 0.05));

      if (rect.top < center && rect.bottom > center) {
        // Project is in center — float mask to center
        gsap.set(mask, { top: center - maskHeight / 2 + velocityOffset });
      } else if (rect.top >= center) {
        gsap.set(mask, { top: 0 });
      }
    },
  });

  // Indicator
  ScrollTrigger.create({
    trigger: project,
    start: "top 50%",
    end: "bottom 50%",
    onEnter: () => {
      gsap.to(indicator, {
        top: index * indicatorStep,
        ease: "quart.out",
        duration: 0.4,
      });
      document.querySelectorAll(".project-name").forEach((el, i) => {
        el.classList.toggle("active", i === index);
      });
    },
  });
});
```

---

## 09 — Stacking Cards

**Scroll-Pinned Sequential Card Stack with Rotated Entry and Distance-Multiplied Settle**

### Concept

6 cards enter sequentially from below, each with unique rotation. Once a card settles, further scroll shifts it left + up to make room for the next. Earlier cards shift more (distance multiplier), creating a fanned stack.

### Key Mechanics

- Cards: `position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%)`
- Start: `rotation: rotations[i]`, `y: window.innerHeight`
- Pin: `end: '+=800%'`, `scrub: 1` (weighted feel)
- Per-card progress: `(totalProgress - cardStart) / (1/numCards)`, clamped 0–1
- Distance multiplier: `1 - (cardIndex / totalCards) × 0.5` (first card shifts most)
- `duration: 0, ease: 'none'` on `gsap.to` — scroll-synced, no CSS transitions

### Core Code

```js
const cards = gsap.utils.toArray(".card");
const rotations = [-8, 5, -6, 9, -4, 7]; // pre-assigned, not random

gsap.set(cards, (i) => ({ rotation: rotations[i], y: window.innerHeight }));

ScrollTrigger.create({
  trigger: ".sticky-cards",
  start: "top top",
  end: "+=800%",
  pin: true,
  pinSpacing: true,
  scrub: 1, // 1-second lag = physical weight
  onUpdate(self) {
    const p = self.progress;
    const perCard = 1 / cards.length;

    cards.forEach((card, i) => {
      const cardStart = i * perCard;
      const cardProgress = Math.min(1, Math.max(0, (p - cardStart) / perCard));
      const yPos = window.innerHeight * (1 - cardProgress);

      let xPos = 0,
        extraY = 0;
      const cardEnd = cardStart + perCard;

      if (cardProgress === 1 && i < cards.length - 1) {
        const remaining = Math.min(
          1,
          Math.max(0, (p - cardEnd) / (1 - cardEnd)),
        );
        if (remaining > 0) {
          const mult = 1 - (i / cards.length) * 0.5; // earlier = more shift
          xPos = -(window.innerWidth * 0.08 * mult * remaining);
          extraY = -(window.innerHeight * 0.08 * mult * remaining);
        }
      }

      gsap.to(card, { x: xPos, y: yPos + extraY, duration: 0, ease: "none" });
    });
  },
});
```

---

## 10 — 3D Scroll Carousel (React)

**React Scroll-Driven 3D Carousel with Mouse-Hover Card Lift**

### Concept

Cards arranged in a perspective 3D stack using `translateZ` + negative margins. Scrolling rotates the whole stack through 3D space. Mouse hover lifts individual cards. 100 images, React state.

### Key Mechanics

- `.slider`: `position: fixed`, `transform-style: preserve-3D`
- Initial rotation: `rotateX(40deg) rotateY(0deg) rotateZ(-15deg)`
- Scroll: adds `rotateX × 0.02`, `rotateY × 0.01`, `translateY × -0.5`
- Negative margin `-300px` collapses cards into 3D stack
- Hover: `translateZ(50px) rotateX(-5deg)` — restore on mouseout

### Core Code

```jsx
import { useState, useEffect, useRef } from "react";
import images from "./images";

export default function Carousel3D() {
  const [cards, setCards] = useState([]);
  const sliderRef = useRef(null);

  function handleScroll() {
    const y = window.scrollY;
    sliderRef.current.style.transform = `rotateX(${y * 0.02}deg) rotateY(${y * 0.01}deg) translateY(-${y * 0.5}px)`;
  }

  useEffect(() => {
    setCards(images.map((src, i) => ({ id: i, src })));
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div ref={sliderRef} className="slider">
      {cards.map((card) => (
        <div
          key={card.id}
          className="card"
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateZ(50px) rotateX(-5deg)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "";
          }}
        >
          <img src={card.src} alt="" />
        </div>
      ))}
    </div>
  );
}
```

```css
html,
body {
  height: 2000vh;
  background: #000;
}
.slider {
  position: fixed;
  top: 50%;
  left: 50%;
  transform-style: preserve-3D;
  transform: rotateX(40deg) rotateY(0deg) rotateZ(-15deg);
  perspective: 1000px; /* set on parent */
}
.card {
  position: relative;
  width: 300px;
  height: 200px;
  margin: -300px auto; /* negative margin = 3D stack */
  will-change: transform;
  transition: transform 0.3s ease; /* hover only */
}
```

---

## 11 — Draggable Timeline Scroller

**Draggable Timeline Bar Controls Horizontal Content Pan**

### Concept

Fixed bottom timeline bar with GSAP Draggable widget. Dragging maps 0–1 progress to horizontal x-translation of content sections. `Power3.easeOut` smooths the pan on each drag update.

### Key Mechanics

- `Draggable.create(scroller, { type: 'x', bounds: { minX: gap, maxX: maxDrag } })`
- `progress = (this.x - gap) / maxDragDistance`
- `containerX = -(progress × 400 × (timelineWidth / 100))`
- `gsap.to(container, { x: containerX, duration: 1, ease: 'power3.out' })` — smooth coupling

### Core Code

```js
gsap.registerPlugin(Draggable);

window.onload = () => {
  const timeline = document.querySelector(".timeline");
  const scroller = document.querySelector(".scroller");
  const container = document.querySelector(".container");

  const timelineWidth = timeline.offsetWidth;
  const scrollerWidth = scroller.offsetWidth;
  const gap = parseFloat(getComputedStyle(document.body).fontSize);
  const maxDragDistance = timelineWidth - scrollerWidth - gap * 2;

  // Create 50 marker lines
  for (let i = 0; i < 50; i++) {
    const m = document.createElement("div");
    m.className = "marker";
    timeline.appendChild(m);
  }

  Draggable.create(scroller, {
    type: "x",
    bounds: { minX: gap, maxX: timelineWidth - scrollerWidth - gap },
    onDrag() {
      const progress = (this.x - gap) / maxDragDistance;
      const x = -(progress * 400 * (timelineWidth / 100));
      gsap.to(container, { x, duration: 1, ease: "power3.out" });
    },
  });
};
```

---

## 12 — 3D Z-Axis Slider

**Scroll-Driven 3D Z-Axis Slider with Opacity-Gated Background Image Sync**

### Concept

Slides positioned at increasing Z-depth (`-2500px` apart). Scrolling moves all slides forward through camera. `mapRange` converts Z to opacity. Background images cross-fade when slide crosses `Z ≈ 0`.

### Key Mechanics

- Spacing: `2500px` per slide. Total depth: `numSlides × 2500`
- Opacity: `Z in [-2500, 0]` → `mapRange(Z, -2500, 0, 0, 1)`
- Background: visible when `Z > -100 && Z < 100`
- Read initial Z from CSS: `getComputedStyle(el).transform` → parse `matrix3d` → index 14

### Core Code

```js
function mapRange(value, inMin, inMax, outMin, outMax) {
  return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
}

function getInitialZ(el) {
  const t = getComputedStyle(el).transform;
  if (t === "none") return 0;
  const mat = t.match(/matrix3d\((.+)\)/);
  if (mat) return parseFloat(mat[1].split(",")[14]);
  return 0;
}

const slides = Array.from(document.querySelectorAll(".slide"));
const bgImages = Array.from(document.querySelectorAll(".active-slide img"));
const initialZ = slides.map(getInitialZ);
const totalDepth = (slides.length - 1) * 2500;

ScrollTrigger.create({
  trigger: ".container",
  start: "top top",
  end: "bottom bottom",
  scrub: true,
  onUpdate(self) {
    slides.forEach((slide, i) => {
      const newZ = initialZ[i] + self.progress * totalDepth;
      slide.style.transform = `translate(-50%, -50%) translateZ(${newZ}px)`;

      const opacity =
        newZ >= -2500 && newZ <= 0
          ? mapRange(newZ, -2500, 0, 0, 1)
          : newZ > 0
            ? 1
            : 0;
      slide.style.opacity = opacity;

      bgImages[i].style.opacity = newZ > -100 && newZ < 100 ? 1 : 0;
    });
  },
});
```

---

## 13 — SplitText Cinematic Carousel

**Scroll + Swipe Infinite Carousel with GSAP SplitText Cinematic Word/Line Reveal**

### Concept

Fullscreen infinite carousel. Each transition: exit via scale + fade + rotate, entry via clip-path expand + SplitText word-by-word reveal. Data-driven from `slides.js`. One slide in DOM at a time.

### Key Mechanics

- Exit: `scale: 0.8, opacity: 0, rotation: 3, y: exitY` — `ease: 'power2.in'`
- Entry clip-path: `'power3.out'`, 1.0s
- Words from `y: '100%'`, lines from `y: 30px` — stagger `0.05` / `0.03`
- `isAnimating + afterAllowed` flags. 1000ms cooldown applied AFTER animation completes
- `padStart(2, '0')` for counters

### Core Code

```js
function animateSlide(direction) {
  if (isAnimating || !afterAllowed) return;
  isAnimating = true;

  const exitY = direction === "down" ? "-30vh" : "30vh";
  const clipStart =
    direction === "down"
      ? "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)"
      : "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)";

  // Exit current slide
  gsap.to(currentSlideEl, {
    scale: 0.8,
    opacity: 0,
    rotation: 3,
    y: exitY,
    duration: 0.8,
    ease: "power2.in",
    onComplete: () => currentSlideEl.remove(),
  });

  // Build new slide
  const newSlide = createSlide(nextIndex);
  gsap.set(newSlide, { clipPath: clipStart });
  document.querySelector(".slider").appendChild(newSlide);

  // Split text after appending
  const split = new SplitText(newSlide.querySelector("h1"), { type: "words" });
  const lines = [...newSlide.querySelectorAll("p, a")]
    .map((el) => new SplitText(el, { type: "lines" }).lines)
    .flat();

  gsap.set(split.words, { y: "100%" });
  gsap.set(lines, { y: 30 });

  const tl = gsap.timeline({
    onComplete: () => {
      isAnimating = false;
      afterAllowed = false;
      lastScrollTime = Date.now();
    },
  });

  tl.to(
    newSlide,
    {
      clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      duration: 1,
      ease: "power3.out",
    },
    0,
  )
    .to(
      split.words,
      { y: 0, stagger: 0.05, duration: 0.8, ease: "power3.out" },
      0.2,
    )
    .to(lines, { y: 0, stagger: 0.03, duration: 0.6, ease: "power2.out" }, 0.3);
}
```

---

## 14 — Parallax Carousel + Progress Bars

**Scroll-Pinned Parallax Carousel with Clip-Path Transitions and CSS Variable Progress Bars**

### Concept

Pinned carousel (15× viewport height). Each of 5 slides owns 1/5th scroll range. Incoming slide clip-path from bottom/top, with parallax image (`y: 25% → 0%`) and text slide-up. CSS `--progress` variable drives animated progress bars.

### Key Mechanics

- `end: '+=1500%'`, 5 slides, each ~300vh
- `isAnimatingSlide` flag + `prevProgress` direction detection
- Progress bars: `bar.style.setProperty('--progress', fill)` per frame
- Marquee: triple text content, `x: -33.33%`, `repeat: -1`, `rotation: 0.01` (GPU subpixel fix)
- `try/catch` around slide creation prevents scroll freeze on DOM error

### Core Code

```js
// CSS for progress bars
// .progress-bar::after {
//   content: ''; display: block; height: 2px; background: white;
//   transform: scaleX(var(--progress, 0)); transform-origin: left;
// }

function updateProgressBars(progress) {
  bars.forEach((bar, i) => {
    const fill = Math.min(1, Math.max(0, progress * 5 - i));
    bar.style.setProperty("--progress", fill);
  });
}

function initMarquee(slideEl) {
  const h1 = slideEl.querySelector("h1");
  const text = h1.textContent;
  h1.textContent = text.repeat(3); // triple for seamless loop
  gsap.to(h1, {
    x: "-33.33%",
    duration: 15,
    ease: "none",
    repeat: -1,
    rotation: 0.01, // subpixel GPU fix
  });
}

ScrollTrigger.create({
  trigger: ".carousel",
  start: "top top",
  end: "+=1500%",
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    if (triggerDestroyed) return;
    const p = self.progress;
    updateProgressBars(p);
    if (isAnimatingSlide) {
      prevProgress = p;
      return;
    }

    const isForward = p > prevProgress;
    const target = Math.min(4, Math.floor(p * 5));
    if (target !== activeSlideIndex) {
      isAnimatingSlide = true;
      try {
        createAndAnimateSlide(target, isForward);
      } catch (e) {
        isAnimatingSlide = false;
      }
    }
    prevProgress = p;
  },
  onKill: () => (triggerDestroyed = true),
});
```

---

## 15 — Scroll Navbar Expansion

**Scroll-Driven Navbar Frame Expansion with GSAP Flip Logo Repositioning**

### Concept

Navbar starts as a compact centered frame (~500×320px) and expands to fill the full viewport as scroll progresses. Logo uses GSAP Flip to animate from bottom-center to top-center. All interpolations (frame size, link widths, logo position) driven by a single scroll progress value.

### Key Mechanics

- `scrub: true` (1:1 — not scrub:1) for frame interpolation
- `Flip.getState(logo)` → add `.pinned` class → `Flip.from(savedState, { paused: true })`
- Drive logo with `flipAnim.progress(p)` in `onUpdate`
- Link widths: `gsap.utils.interpolate(initialWidth, viewportWidth/2, p)`
- Mobile: skip all logic, apply final state directly
- `ScrollTrigger.killAll()` + `gsap.set(elements, { clearProps: 'all' })` on resize before re-init

### Core Code

```js
gsap.registerPlugin(ScrollTrigger, Flip);

function initNavbarAnimations() {
  if (window.innerWidth < 768) {
    // Mobile: final state directly
    navBackground.style.width = "100vw";
    navBackground.style.height = "100vh";
    logoEl.classList.add("navbar-logo-pinned");
    return;
  }

  const vW = window.innerWidth,
    vH = window.innerHeight;
  const initW = navBackground.offsetWidth;
  const initH = navBackground.offsetHeight;
  const initLinkWidths = linkGroups.map((g) => g.getBoundingClientRect().width);

  // GSAP Flip setup
  const flipState = Flip.getState(logoEl);
  logoEl.classList.add("navbar-logo-pinned");
  const flipAnim = Flip.from(flipState, { ease: "none", paused: true });

  ScrollTrigger.create({
    trigger: ".navbar-backdrop",
    start: "top top",
    end: "bottom top",
    pin: true,
    scrub: true, // scrub: true for 1:1 frame sync
    onUpdate(self) {
      const p = self.progress;

      // Expand frame
      gsap.set(navBackground, {
        width: initW + (vW - initW) * p,
        height: initH + (vH - initH) * p,
      });
      gsap.set(navItems, {
        width: initW + (vW - initW) * p,
        height: initH + (vH - initH) * p,
      });

      // Expand link groups
      linkGroups.forEach((group, i) => {
        const targetW = vW / 2;
        gsap.set(group, {
          width: gsap.utils.interpolate(initLinkWidths[i], targetW, p),
        });
      });

      // Drive logo flip
      flipAnim.progress(p);
    },
  });
}

document.addEventListener("DOMContentLoaded", initNavbarAnimations);

// Resize with full re-init
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    ScrollTrigger.killAll();
    gsap.set([navBackground, navItems, logoEl, ...linkGroups], {
      clearProps: "all",
    });
    logoEl.classList.remove("navbar-logo-pinned");
    initNavbarAnimations();
  }, 300);
});
```
