# Pattern Catalog Part 4 — Patterns 46–59

Production-verified recipes. Copy-paste ready.
See pattern-catalog.md (01–15), pattern-catalog-2.md (16–30), pattern-catalog-3.md (31–45) for earlier patterns.

---

## 46 — Scatter Exit + Nearest-Edge Entry Card Gallery

**Scroll-Pinned Image Card Gallery with State-Based Scatter-Exit and Nearest-Edge Entry**

### Concept

Pinned gallery. Scroll progress maps to discrete section indices. On state change: current cards scatter to their nearest viewport edge; new cards slide in from their respective edges. Cards distributed in a circular band around viewport center. Heading fades between states.

### Key Mechanics

- `getEdgePosition(card)` — picks nearest of left/right/top/bottom, returns off-screen coords
- Cards positioned with `angle + radius` trig: `x = centerX + cos(angle) × r`
- `animationRunning` mutex — blocks new transition while current one plays
- Entry starts at `animDuration × (1 - overlapRatio)` in timeline — 30% overlap
- `exit ease: 'power2.in'` (thrown away), `entry ease: 'power2.out'` (landing)

### Core Code

```js
function getEdgePosition(cardEl) {
  const rect = cardEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2,
    cy = rect.top + rect.height / 2;
  const d = { left: cx, right: vw - cx, top: cy, bottom: vh - cy };
  const nearest = Object.keys(d).reduce((a, b) => (d[a] < d[b] ? a : b));
  const offset = Math.random() * 100 - 50;
  if (nearest === "left") return { x: -rect.width * 1.5, y: cy + offset };
  if (nearest === "right") return { x: vw + rect.width, y: cy + offset };
  if (nearest === "top") return { x: cx + offset, y: -rect.height * 1.5 };
  return { x: cx + offset, y: vh + rect.height };
}

function animateCards(exiting, entering) {
  state.animationRunning = true;
  const tl = gsap.timeline({
    onComplete: () => {
      exiting.forEach((c) => c.el.remove());
      state.activeCards = entering;
      state.animationRunning = false;
    },
  });
  // Exit — scatter toward nearest edges
  exiting.forEach((c) => {
    const pos = getEdgePosition(c.el);
    tl.to(
      c.el,
      {
        x: pos.x,
        y: pos.y,
        rotation: c.rotation + (Math.random() - 0.5) * 30,
        duration: 0.8,
        ease: "power2.in",
      },
      0,
    );
  });
  // Entry — slide in from edges, overlap at 30%
  entering.forEach((c) => {
    const pos = getEdgePosition(c.el);
    gsap.set(c.el, {
      x: pos.x,
      y: pos.y,
      opacity: 0,
      rotation: (Math.random() - 0.5) * 60,
    });
    galleryEl.appendChild(c.el);
    tl.to(
      c.el,
      {
        x: c.cx - 75,
        y: c.cy - 100,
        rotation: c.rotation,
        opacity: 1,
        duration: 0.8,
        ease: "power2.out",
      },
      0.8 * 0.7,
    );
  });
  return tl;
}

ScrollTrigger.create({
  trigger: ".gallery",
  start: "top top",
  end: "+=400%",
  pin: true,
  pinSpacing: true,
  onUpdate(self) {
    if (state.animationRunning) return;
    const newSection = Math.min(
      numSections - 1,
      Math.floor(self.progress * numSections),
    );
    if (newSection === state.currentSection) return;
    state.currentSection = newSection;
    const newCards = createCards(newSection);
    gsap
      .timeline()
      .add(animateHeading(headings[newSection]), 0)
      .add(animateCards(state.activeCards, newCards), 0);
  },
});
```

---

## 47 — Hero Cards Slide Out → Float Back + Y-Axis Flip

**Hero Cards Slide Out then Float Back, Spread and Y-Axis Flip to Reveal Card Backs**

### Concept

Three cards in the hero slide outward/downward on scroll. In the services section, matching cards float down from above, converge to center, scale to full size, then flip 180° on Y to reveal their back content. Dual-element illusion: separate front-only hero cards + full flip-cards in services section with identical fronts.

### Key Mechanics

- `smoothstep(t) = t*t*(3-2*t)` — applied per-card with staggered `delay` offset
- Card Y path: `-100% → 50% → 0%` via midpoint check at `cp = 0.5`
- `.card-section` switches `position: fixed → absolute` when services section pins (`onEnter`)
- Floating keyframe on `.card-wrapper` — decoupled from GSAP, runs continuously
- Flip: `.flip-card-inner` `rotateY: 0 → 180deg` as card progress increases

### Core Code

```js
const smoothStep = (t) => t * t * (3 - 2 * t);

// Hero exit
ScrollTrigger.create({
  trigger: ".hero",
  start: "top top",
  end: "75%",
  scrub: true,
  onUpdate(self) {
    const p = self.progress;
    heroCards.forEach((card, i) => {
      const delay = i * 0.05;
      const cp = smoothStep(Math.min(1, Math.max(0, (p - delay) / 0.9)));
      gsap.set(card, {
        y: cp * 200,
        scale: 0.8 - cp * 0.05,
        x: i === 0 ? cp * 50 : i === 2 ? -cp * 50 : 0,
        rotation: i === 0 ? -cp * 3 : i === 2 ? cp * 3 : 0,
      });
    });
  },
});

// Services cards float in + flip
ScrollTrigger.create({
  trigger: ".services",
  start: "bottom bottom",
  end: "+=400%",
  pin: true,
  pinSpacing: false,
  scrub: true,
  onEnter: () => {
    cardSection.style.position = "absolute";
    cardSection.style.top = servicesEl.offsetTop + "px";
  },
  onLeaveBack: () => {
    cardSection.style.position = "fixed";
    cardSection.style.top = "";
  },
  onUpdate(self) {
    const p = self.progress;
    cards.forEach((card, i) => {
      const delay = i * 0.08;
      const cp = smoothStep(Math.min(1, Math.max(0, (p - delay) / 0.85)));
      const x = i === 0 ? (1 - cp) * 100 : i === 2 ? -(1 - cp) * 100 : 0;
      const y = cp < 0.5 ? -100 + cp * 2 * 150 : 50 - (cp - 0.5) * 2 * 50;
      const scale =
        cp < 0.5 ? 0.25 + cp * 2 * 0.5 : 0.75 + (cp - 0.5) * 2 * 0.25;
      gsap.set(card, {
        x: `${x}%`,
        y: `${y}%`,
        scale,
        opacity: Math.min(1, cp * 3),
        rotation: i === 0 ? -(1 - cp) * 5 : i === 2 ? (1 - cp) * 5 : 0,
      });
      gsap.set(card.querySelector(".flip-card-inner"), { rotateY: cp * 180 });
    });
  },
});
```

```css
.flip-card-inner {
  transform-style: preserve-3d;
  width: 100%;
  height: 100%;
}
.flip-card-front,
.flip-card-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
}
.flip-card-back {
  transform: rotateY(180deg);
}
.card-wrapper {
  animation: float 3s ease-in-out infinite;
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-15px);
  }
}
```

---

## 48 — Virtualized Infinite Parallax Scroll + Snap + Minimap

**Virtualized Infinite Parallax Scroll with Snap-to-Project and Synced Minimap Preview Panel**

### Concept

Pure-JS infinite vertical scroll with DOM virtualization (only `bufferSize×2+1` items rendered). Each item has parallax image offset. After scrolling stops, cubic ease-out snap locks to nearest project. Fixed minimap panel mirrors scroll position with thumbnail previews.

### Key Mechanics

- `state.projects` Map keyed by scroll index — `O(1)` create/delete
- Modulo: `((index % n) + n) % n` — handles negative scroll indices
- Snap: cubic `t*t*(3-2*t)` over `snapDuration` ms, triggered after `snapThreshold` ms inactivity
- Minimap scale: `miniY = currentY × (minimapHeight / projectHeight)`
- Parallax closure per element: local `currTY/targTY` lerped independently

### Core Code

```js
const config = {
  scrollSpeed: 1.2,
  lerpFactor: 0.08,
  bufferSize: 3,
  snapDuration: 600,
  snapThreshold: 150,
};

function createParallax(imgEl, projectHeight) {
  let currY = 0,
    targY = 0;
  return {
    update(scrollY) {
      const idx = Math.round(-scrollY / projectHeight);
      targY = (scrollY + idx * projectHeight) * 0.2;
      currY = lerp(currY, targY, 0.1);
      if (Math.abs(currY - targY) > 0.01)
        imgEl.style.transform = `translateY(${currY}px) scale(1.05)`;
    },
  };
}

function snapToProject() {
  state.snapping = true;
  state.snapStart = {
    time: performance.now(),
    y: state.currentY,
    targetY:
      Math.round(-state.targetY / state.projectHeight) * state.projectHeight,
  };
}

function updateSnap(now) {
  const t = Math.min(1, (now - state.snapStart.time) / config.snapDuration);
  const e = t * t * (3 - 2 * t); // cubic ease-out
  state.targetY = lerp(state.snapStart.y, -state.snapStart.targetY, e);
  if (t >= 1) state.snapping = false;
}

function syncElements() {
  const ci = Math.round(-state.targetY / state.projectHeight);
  for (let i = ci - config.bufferSize; i <= ci + config.bufferSize; i++) {
    createElement(i, "main");
    createElement(i, "minimap");
    createElement(i, "info");
  }
  // Remove elements outside buffer + threshold
  state.projects.forEach((_, i) => {
    if (Math.abs(i - ci) > config.bufferSize + 1) {
      state.projects.get(i).el.remove();
      state.projects.delete(i);
    }
  });
}
```

---

## 49 — Multi-Card Timeline: Capsule Scale + Character Reveal + Flip

**Scroll-Pinned Multi-Card Timeline with Capsule Scale, Marquee Fade, SplitText Char Reveal, and Card Exit**

### Concept

First card: image container scales from capsule (50% size, 100px border-radius) to full, with inner marquee fading out at 70-85% scale. On reaching full scale, characters animate in from `translateX(100%)`. Subsequent cards pin sequentially with scale/image entry. All outgoing cards scale to 0.8 + fade.

### Key Mechanics

- Capsule: `imageContainer.scale 0.5→1`, `borderRadius 100px→0`, inner `img.scale 2→1`
- Marquee fades at `scale 0.7–0.85` range (not at scroll progress)
- `card._revealed` flag prevents `animateContentIn` from re-firing on scrub
- Character reveal: `.character { overflow:hidden }` + inner span `translateX(100%) → 0`
- Pin: outer `.card` receives `pin:true`; inner `.card-inner` receives Y animation — **never pin and animate same element**

### Core Code

```js
const smoothStep = (t) => t * t * (3 - 2 * t);

// Intro card capsule expand
ScrollTrigger.create({
  trigger: introCard,
  start: "top top",
  end: "+=300%",
  pin: true,
  pinSpacing: true,
  scrub: true,
  onUpdate(self) {
    const p = self.progress;
    const sc = 0.5 + p * 0.5;
    const br = 100 - p * 100;
    gsap.set(imageContainer, { scale: sc, borderRadius: br + "px" });
    gsap.set(imgEl, { scale: 2 - p });

    // Fade marquee only during 0.7–0.85 scale range
    const marqueeOp =
      sc > 0.7 && sc < 0.85 ? 1 - (sc - 0.7) / 0.15 : sc >= 0.85 ? 0 : 1;
    gsap.set(marqueeEl, { opacity: marqueeOp });

    if (p >= 0.99) animateContentIn(introCard);
    else if (p < 0.95) animateContentOut(introCard);
  },
});

function animateContentIn(card) {
  if (card._revealed) return;
  card._revealed = true;
  const chars = card.querySelectorAll(".character span");
  const desc = card.querySelector(".card-description");
  gsap.to(chars, { x: "0%", stagger: 0.03, duration: 0.5, ease: "power2.out" });
  gsap.to(desc, { opacity: 1, y: 0, duration: 0.4, delay: 0.3 });
}

// Outgoing card exit (per card except last)
cards.forEach((card, i) => {
  if (i >= cards.length - 1) return;
  const wrapper = card.querySelector(".card-wrapper");
  ScrollTrigger.create({
    trigger: cards[i + 1],
    start: "top bottom",
    end: "top top",
    scrub: true,
    onUpdate(self) {
      gsap.set(wrapper, {
        scale: 1 - 0.2 * self.progress,
        opacity: 1 - 0.7 * self.progress,
      });
    },
  });
});
```

---

## 50 — Dashboard Scale-Through-Window from Dock

**Scroll-Driven Dashboard Scale-from-Window with Logo Shrink and Transparent-Center Icon Dock**

### Concept

Fixed full-screen dashboard mockup image. As user scrolls: logo shrinks/moves up, dashboard blurs, center window icon fades out, then dashboard scales to 4× from the transparent window cutout — revealing content beneath. Critical: `transformOrigin` must align precisely with the window cutout position.

### Key Mechanics

- `transformOrigin: '50% 85%'` — must align with dock cutout in the image asset (calibrate in DevTools)
- `scale: 4` — calculate as `viewportWidth / windowCutoutWidth`
- Dashboard `display: 'none'` in `onComplete` — prevents blocking pointer events
- White-space `175vh` delays content appearance until scale animation completes
- Separate ScrollTrigger per phase — simpler than one complex timeline

### Core Code

```js
// Logo: shrinks and moves up
gsap.to(logo, {
  y: "-50%",
  scale: 0.35,
  ease: "none",
  scrollTrigger: {
    trigger: "body",
    start: "top top",
    end: "100vh",
    scrub: true,
  },
});

// Dashboard blur onset
gsap.to(dashboard, {
  filter: "blur(8px)",
  ease: "none",
  scrollTrigger: {
    trigger: "body",
    start: "600px",
    end: "1000px",
    scrub: true,
  },
});

// Window icon disappears before scale
gsap.to("#window-icon", {
  opacity: 0,
  scrollTrigger: { trigger: "body", start: "400vh", end: "450vh", scrub: true },
});

// Dashboard scale — zoom through the window cutout
gsap.set(dashboard, { transformOrigin: "50% 85%" }); // calibrate to cutout position
gsap.to(dashboard, {
  scale: 4,
  ease: "none",
  scrollTrigger: {
    trigger: "body",
    start: "500vh",
    end: "1000vh",
    scrub: true,
    onComplete: () => gsap.set(dashboard, { opacity: 0, display: "none" }),
  },
});
```

```css
.dashboard {
  position: fixed;
  width: 100%;
  height: 105vh;
  top: 0;
  object-fit: cover;
}
.content-wrapper {
  position: relative;
  z-index: 1;
}
.white-space {
  height: 175vh;
} /* delays content until after scale completes */
```

---

## 51 — Gallery Zoom + Column Parallax + Counter-Scale

**Scroll-Driven Gallery Zoom with Proportional Column Parallax and Center Image Counter-Scale**

### Concept

Fixed gallery behind a transparent scrollable white-space section. Three values computed from one progress value: gallery wrapper scales up, side columns translate up, center image counter-scales down. Minimal code — three `gsap.set()` calls in one `onUpdate`.

### Key Mechanics

- Gallery: `position:fixed, z-index:-1` — behind all content
- `galleryScale = 1 + progress × 2` (reaches ~3× at progress=1)
- `columnY = -progress × 300` (side columns move up 300px)
- `mainImageScale = 2 - progress × 0.85` (counter-scales from zoomed-in to near-normal)
- White-space `height: 600vh` — determines animation duration
- `scrub: 1` provides built-in smoothing — no per-value easing needed

### Core Code

```js
ScrollTrigger.create({
  trigger: ".ws",
  start: "top bottom",
  end: "bottom bottom",
  scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    gsap.set(galleryWrapper, { scale: 1 + p * 2 });
    gsap.set(sideCols, { y: -p * 300 });
    gsap.set(mainImage, { scale: 2 - p * 0.85 });
  },
});
```

```css
.sticky-section {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  z-index: -1;
  overflow: hidden;
}
.ws {
  height: 600vh;
  background: transparent;
}
.container {
  position: relative;
  z-index: 1;
} /* content scrolls above gallery */
.main-image {
  transform: scale(2);
} /* initial zoomed state */
```

---

## 52 — Lottie Scroll Frame Scrubbing (GSAP Playhead)

**Scroll-Synchronized Lottie Frame Scrubbing via GSAP ScrollTrigger Playhead**

### Concept

Lottie animation (JSON from video) rendered full-screen. GSAP animates a virtual `playhead` object whose `frame` property is tied to `ScrollTrigger`. On each update, `lottie.goToAndStop(playhead.frame, true)` jumps to exact frame — smooth cinematic scrub.

### Key Mechanics

- `const playhead = { frame: 0 }` — GSAP animates the plain JS object
- `lottie.goToAndStop(playhead.frame, true)` — `true` = frame-based (not time)
- `ease: 'none'` — linear progression required for 1-scroll = 1-frame
- Wait for `DOMLoaded` event before reading `lottie.totalFrames`
- `renderer: 'svg'` for clean scaling; `'canvas'` if mobile performance is critical

### Core Code

```js
function lottieScrollTrigger(opts) {
  const playhead = { frame: 0 };
  const lottieAnim = Lottie.loadAnimation({
    container: document.querySelector(opts.target),
    path: opts.path,
    renderer: opts.renderer || "svg",
    loop: false,
    autoplay: false,
  });

  lottieAnim.addEventListener("DOMLoaded", () => {
    gsap.to(playhead, {
      frame: lottieAnim.totalFrames - 1, // 0-based, so -1
      ease: "none",
      onUpdate: () => lottieAnim.goToAndStop(playhead.frame, true),
      scrollTrigger: {
        trigger: opts.trigger,
        start: opts.start || "top top",
        end: opts.end || "bottom bottom",
        endTrigger: opts.endTrigger,
        scrub: opts.scrub || 1, // 1 = 1s smoothing lag
        pin: false,
      },
    });
  });
}

// Usage
lottieScrollTrigger({
  target: ".animation",
  trigger: ".lottie-section",
  endTrigger: ".end-trigger",
  end: "top bottom",
  path: "./animation.json",
  scrub: 1,
});
```

```css
section.lottie-section {
  position: fixed;
  width: 100%;
  height: 100vh;
  top: 0;
  z-index: -1;
}
section.gradient {
  position: relative;
  height: 200vh;
  background: linear-gradient(transparent, black);
  z-index: 1;
}
.website-content {
  background: black;
  position: relative;
  z-index: 2;
}
```

---

## 53 — Next.js Sticky Card Peel + Image Zoom Parallax

**Next.js Scroll-Pinned Card Stack with Clip-Path Peel Reveal and Image Zoom Parallax**

### Concept

Cards stacked via `position:absolute`. GSAP timeline synchronized to ScrollTrigger with `scrub: 0.5`. Per card transition: outgoing wrapper scales to 0.5 + inner image counter-scales to 1.5 (parallax); incoming card slides up from `y: 100%`. Three simultaneous animations per card via timeline positions.

### Key Mechanics

- Timeline `end = window.innerHeight × (totalCards - 1)` — one screen per card
- Three tweens per card at same `position i` in timeline — perfectly sync'd
- Image counter-scale `1.5` at wrapper `0.5` — net 0.75 of original visible area
- `scrub: 0.5` — spring-like feel vs `scrub:true` direct
- `useGSAP` with `scope: containerRef` — auto-cleanup, scoped selectors

### Core Code (Next.js)

```jsx
useGSAP(
  () => {
    const cards = gsap.utils.toArray(".card");
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".sticky-cards",
        start: "top top",
        end: `+=${window.innerHeight * (cards.length - 1)}`,
        pin: true,
        scrub: 0.5,
        pinSpacing: true,
      },
    });

    cards.forEach((card, i) => {
      if (i === cards.length - 1) return;
      const wrapper = card.querySelector(".card-wrapper");
      const img = card.querySelector(".card-image img");
      const next = cards[i + 1];

      tl.to(wrapper, { scale: 0.5, rotation: 2, duration: 1, ease: "none" }, i);
      tl.to(img, { scale: 1.5, duration: 1, ease: "none" }, i); // counter-scale = parallax
      tl.to(next, { y: "0%", duration: 1, ease: "none" }, i);
    });

    return () => tl.kill();
  },
  { scope: containerRef },
);
```

```css
.sticky-cards {
  position: relative;
  overflow: hidden;
  height: 100vh;
}
.card {
  position: absolute;
  width: 100%;
  height: 100%;
}
.card + .card {
  transform: translateY(100%);
} /* all cards below viewport initially */
.card-image {
  overflow: hidden;
} /* required — image scales to 1.5 */
```

---

## 54 — Services Section: Indicator + Image Shuffle + SplitType Counter

**Scroll-Pinned Services with Animated Highlight Indicator, Image Shuffle, SplitType Line Reveal, Counter**

### Concept

Pinned services section. One `ScrollTrigger`. As progress advances through `numServices` equal windows: an indicator bar animates width+position to match active service text, the image container translates up to reveal the active image, description text uses `SplitType` line-by-line transition, and a padded counter updates.

### Key Mechanics

- Indicator width measured via invisible `measure-container` div with identical font styles
- `currentIndex` state variable — only triggers transitions on index change
- Image: single container `translateY = -(currentIndex × imageHeight)` — more efficient than per-image animation
- `SplitType` — free alternative to GSAP SplitText. `cdn.jsdelivr.net/npm/split-type`
- Progress bar: `scaleY = fractional part of (progress × numServices)` — resets each service

### Core Code

```js
// Measure real rendered widths
const measureContainer = document.createElement("div");
measureContainer.style.cssText =
  "position:absolute;opacity:0;font-size:inherit;font-weight:inherit;";
document.body.appendChild(measureContainer);
const measureWidths = Array.from(serviceItems).map((item) => {
  measureContainer.textContent = item.textContent;
  return measureContainer.offsetWidth;
});
measureContainer.remove();

let currentIndex = -1;

ScrollTrigger.create({
  trigger: ".sticky-section",
  start: "top top",
  end: `+=${numServices * window.innerHeight}`,
  pin: true,
  pinSpacing: true,
  scrub: true,
  onUpdate(self) {
    const p = self.progress;
    const rawIndex = p * numServices;
    const ci = Math.min(numServices - 1, Math.floor(rawIndex));
    const withinP = rawIndex - ci;

    gsap.set(progressBar, { scaleY: withinP }); // per-service progress fill

    if (ci !== currentIndex) {
      currentIndex = ci;
      serviceItems.forEach((s, i) => s.classList.toggle("active", i === ci));

      // Indicator slides to active item
      gsap.to(indicator, {
        width: measureWidths[ci],
        left: getServiceLeft(ci),
        duration: 0.4,
        ease: "power2.out",
      });

      // Image container slides up
      gsap.to(serviceImage, {
        y: -ci * imageHeight,
        duration: 0.4,
        ease: "power2.out",
      });

      // Counter
      currentSpan.textContent = String(ci + 1).padStart(2, "0");

      // SplitType text transition
      animateTextChange(ci);
    }
  },
});

function animateTextChange(index) {
  const tl = gsap.timeline();
  if (currentSplit)
    tl.to(currentSplit.lines, {
      opacity: 0,
      y: -10,
      duration: 0.2,
      stagger: 0.04,
    });
  tl.call(() => {
    serviceCopy.textContent = servicesContent[index];
    currentSplit = new SplitType(serviceCopy, { types: "lines" });
    gsap.set(currentSplit.lines, { opacity: 0, y: 10 });
  });
  tl.to(currentSplit.lines, {
    opacity: 1,
    y: 0,
    duration: 0.25,
    stagger: 0.05,
  });
}
```

---

## 55 — Multi-Phase Clip Expansion + Image Scale + 3D Flicker Reveal

**Scroll-Pinned Multi-Phase: Clip-Path Expansion, Image Scale Sequence, and 3D Flicker Text**

### Concept

5 separate `ScrollTrigger` instances on one pinned section (4× viewport height). Intro text flickers in via random-stagger per-letter. Three images animate sequentially: scale, clip-path expand from center rect, clip-path + dramatic scale-up then scale back. Final copy element rotates in from `rotateY: 90deg`.

### Key Mechanics

- Flicker: `stagger: { each: 0.05, from: 'random' }` — organic randomized reveal
- Clip-path polygon interpolation: `gsap.utils.interpolate([flat array of coords], progress)` — all 4 vertices must match count
- Image-3 scale: `1 → 2.9` then separate `fromTo` `2.9 → 1` — two-phase zoom
- Copy `rotateY: 90 → 0`: parent needs `perspective: 1000px`
- Initial clip-path `'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)'` — collapsed vertical center line

### Core Code

```js
const stickyHeight = window.innerHeight * 4;
document.querySelector(".sticky").style.height = stickyHeight + "px";

// 1. Flicker text
ScrollTrigger.create({
  trigger: ".sticky",
  start: "top top",
  endTrigger: ".whitespace",
  end: "bottom bottom",
  pin: true,
  onEnter: () =>
    gsap.to(charSpans, {
      opacity: 1,
      duration: 0.05,
      stagger: { each: 0.05, from: "random" },
    }),
  onLeave: () =>
    gsap.to(charSpans, {
      opacity: 0,
      duration: 0.05,
      stagger: { each: 0.05, from: "random" },
    }),
  onEnterBack: () =>
    gsap.to(charSpans, {
      opacity: 1,
      duration: 0.05,
      stagger: { each: 0.05, from: "random" },
    }),
  onLeaveBack: () =>
    gsap.to(charSpans, {
      opacity: 0,
      duration: 0.05,
      stagger: { each: 0.05, from: "random" },
    }),
});

// 2. Image-2 clip-path expand from center rectangle
const startCoords = [40, 20, 60, 20, 60, 80, 40, 80]; // polygon(40% 20%, 60% 20%, 60% 80%, 40% 80%)
const endCoords = [0, 0, 100, 0, 100, 100, 0, 100];
ScrollTrigger.create({
  trigger: ".sticky",
  start: "top top",
  end: stickyHeight + "px",
  scrub: true,
  onUpdate(self) {
    const coords = gsap.utils.interpolate(
      startCoords,
      endCoords,
      self.progress,
    );
    gsap.set(img2, {
      clipPath: `polygon(${coords[0]}% ${coords[1]}%, ${coords[2]}% ${coords[3]}%, ${coords[4]}% ${coords[5]}%, ${coords[6]}% ${coords[7]}%)`,
      scale: 1 + self.progress * 0.125,
    });
  },
});

// 3. 3D copy reveal
gsap.to(".copy", {
  rotateY: 0,
  scale: 1,
  display: "block",
  duration: 0.6,
  scrollTrigger: {
    trigger: ".sticky",
    start: "70% top",
    end: stickyHeight + "px",
    toggleActions: "play reverse play reverse",
  },
});
```

---

## 56 — SVG Mask Expand + Background Grid Parallax + Word Reveal

**Scroll-Pinned SVG Mask Expansion with Background Grid Parallax and Word-by-Word SplitText Reveal**

### Concept

Three-phase pinned section (7× viewport height). Phase 1: background image grid translates upward. Phase 2: SVG CSS mask grows from 0% to 450%, with counter-scaling image inside. Phase 3: heading words fade in one by one.

### Key Mechanics

- `CSS mask-image: url(shape.svg)` + `mask-size: 0% → 450%` — browser-native, no Three.js
- Always set both `-webkit-mask-*` AND `mask-*` for Safari
- Image inside mask: `scale: 1.5 → 1` as mask grows — zoom-through effect
- Background grid movement: `totalMovement = containerHeight + viewportHeight`
- Word start offsets: `0.75 + (i / total) × 0.2` — distributes reveals from 75% to 95% progress

### Core Code

```js
// Pre-calculate grid movement
const containerH = imageContainer.offsetHeight;
const startPct = 5; // initial CSS offset
const endPct = -(((containerH + window.innerHeight) / containerH) * 100);

ScrollTrigger.create({
  trigger: spotlight,
  start: "top top",
  end: "+=700%",
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const p = self.progress;

    // Phase 1 — background grid moves up
    if (p <= 0.5) {
      gsap.set(imageContainer, {
        yPercent: startPct + (endPct - startPct) * (p / 0.5),
      });
    }

    // Phase 2 — SVG mask expands (0.25–0.75)
    if (p < 0.25) {
      gsap.set(maskContainer, { maskSize: "0%", WebkitMaskSize: "0%" });
      gsap.set(maskImage, { scale: 1.5 });
    } else if (p > 0.75) {
      gsap.set(maskContainer, { maskSize: "450%", WebkitMaskSize: "450%" });
      gsap.set(maskImage, { scale: 1 });
    } else {
      const mp = (p - 0.25) / 0.5;
      gsap.set(maskContainer, {
        maskSize: mp * 450 + "%",
        WebkitMaskSize: mp * 450 + "%",
      });
      gsap.set(maskImage, { scale: 1.5 - mp * 0.5 });
    }

    // Phase 3 — word reveal (0.75–0.95)
    words.forEach((word, i) => {
      const wordStart = 0.75 + (i / words.length) * 0.2;
      const op =
        p < 0.75
          ? 0
          : p > 0.95
            ? 1
            : Math.min(1, Math.max(0, (p - wordStart) / 0.05));
      gsap.set(word, { opacity: op });
    });
  },
});
```

```css
.mask-container {
  position: absolute;
  inset: 0;
  -webkit-mask-image: url(shape.svg);
  mask-image: url(shape.svg);
  -webkit-mask-size: 0%;
  mask-size: 0%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
}
```

---

## 57 — Mouse-Tracked Emoji Parallax + Scroll Section Transform

**Mouse-Tracked Emoji Parallax with Scroll-Driven Section Scale-Rotate-Translate**

### Concept

Hero section scales/rotates/moves downward as user scrolls while website content scales up from beneath. Emoji character follows cursor with nested parallax (outer emoji moves 20% of cursor travel; inner face moves 10%) — creating depth illusion.

### Key Mechanics

- Dual movement factors: `emoji × 0.2`, `face × 0.1` — face appears closer than shell
- `gsap.to` with `duration: 0.5` on mouse tracking — eased following, not instant snap
- Mouse clamp: `Math.max(-maxD, Math.min(maxD, rawOffset))` — limits at `±80px`
- Both `ScrollTrigger` instances share the same `end` calculation for synchronization
- Website content starts at `translateY(100vh) scale(0.9)` — rises and grows simultaneously

### Core Code

```js
const maxD = 80;

function moveEmoji(e) {
  const rect = tracker.getBoundingClientRect();
  const relX = Math.max(
    -maxD,
    Math.min(maxD, (e.clientX - rect.left - rect.width / 2) * 0.2),
  );
  const relY = Math.max(
    -maxD,
    Math.min(maxD, (e.clientY - rect.top - rect.height / 2) * 0.2),
  );
  gsap.to(emojiWrapper, {
    x: relX,
    y: relY,
    duration: 0.5,
    ease: "power1.out",
  });
  gsap.to(emojiFace, {
    x: relX * 0.5,
    y: relY * 0.5,
    duration: 0.5,
    ease: "power1.out",
  });
}

tracker.addEventListener("mousemove", moveEmoji);
tracker.addEventListener("mouseleave", () =>
  gsap.to([emojiWrapper, emojiFace], { x: 0, y: 0, duration: 0.5 }),
);

// Scroll: sticky section exits, website content enters — both on same end
const endVal = `+=${websiteContent.offsetHeight / 2 + window.innerHeight}`;
gsap.to(stickyEl, {
  y: "100vh",
  scale: 0.85,
  rotation: 5,
  ease: "none",
  scrollTrigger: {
    trigger: ".container",
    start: "top top",
    end: endVal,
    scrub: true,
  },
});
gsap.to(websiteContent, {
  scale: 1,
  rotation: 0,
  ease: "none",
  scrollTrigger: {
    trigger: ".container",
    start: "top top",
    end: endVal,
    scrub: true,
  },
});
```

---

## 58 — Pure-JS Virtualized Infinite Vertical Scroll + Snap

**Pure-JS Virtualized Infinite Parallax Vertical Scroll with Snap-to-Project and Circular DOM Buffer**

### Concept

Identical architecture to pattern 48 but zero dependencies (no GSAP). `Map` keyed by scroll index for virtualization. Cubic ease-out snap. Works in both directions from index 0 including negative indices.

### Key Mechanics

- `el.style.transform = 'translateY(...)px'` — no GSAP, direct style mutation
- Snap trigger: `timeSinceLastScroll > 150ms` AND `|currentY - nearestSnap| > 2px`
- Touch momentum: `velocity = delta / timeDelta × 16` (px/ms → px/frame at 60fps), decay `× 0.95`
- Works at index `-∞` to `+∞` from start — no warm-up direction required

_(See pattern 48 for full code — architecture is identical, replace all `gsap.set` calls with direct `el.style.transform` mutations)_

### Key Difference from Pattern 48

```js
// Pattern 48 uses gsap.set:
gsap.set(el, { y: i * projectHeight + state.currentY });

// Pattern 58 uses direct style:
el.style.transform = `translateY(${i * state.projectHeight + state.currentY}px)`;

// Pattern 58 parallax (same closure pattern, no GSAP):
imgEl.style.transform = `translateY(${currY}px) scale(1.05)`;
```

---

## 59 — Multi-Image Clip-Path Cycle + Directional Exit + Per-Image Text

**Scroll-Pinned Multi-Image Clip-Path Reveal Sequence with Scale, Filter, Directional Exit and Per-Image Text Update**

### Concept

Pinned section cycles through 5 images. Each enters with clip-path expand from center + scale + brightness filter. Forward/backward scroll direction drives different exit animations. Text updates character-by-character per image. Progress bar fills per image cycle.

### Key Mechanics

- `rawIndex = progress × numImages` → `floor` = image index, `fractional` = per-image progress
- Direction: `progress > lastProgress ? 'forward' : 'backward'`
- Clip-path: `'polygon(40% 40%, 60% 40%, 60% 60%, 40% 60%)'` → full rectangle (4 vertices always)
- Forward exit: blur + fade. Backward exit: clip-path re-collapse — spatially coherent
- Progress bar `scaleY = fractional part`, `transform-origin: top`
- `gsap.to` (with `duration`) inside `onUpdate` — intentional smoothing on top of `scrub`

### Core Code

```js
let currentImageIndex = -1,
  lastProgress = 0;

ScrollTrigger.create({
  trigger: pinSection,
  start: "top top",
  end: `+=${images.length * window.innerHeight * 2}`,
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    const direction = p > lastProgress ? "forward" : "backward";
    lastProgress = p;

    const rawCycle = p * images.length;
    const ci = Math.min(images.length - 1, Math.floor(rawCycle));
    const cycleP = rawCycle - ci;

    gsap.set(progressFill, { scaleY: cycleP }); // per-image progress bar

    if (ci !== currentImageIndex) {
      if (currentImageIndex >= 0)
        exitImage(images[currentImageIndex], direction);
      currentImageIndex = ci;
      enterImage(images[ci], direction);
      updateText(ci);
    }
  },
});

function enterImage(imgEl, direction) {
  const img = imgEl.querySelector("img");
  gsap.fromTo(
    imgEl,
    {
      clipPath: "polygon(40% 40%, 60% 40%, 60% 60%, 40% 60%)",
      scale: 0.8,
      opacity: 0,
    },
    {
      clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      scale: 1,
      opacity: 1,
      duration: 0.8,
      ease: "power2.out",
    },
  );
  gsap.to(img, {
    scale: 1,
    filter: "brightness(1) contrast(1)",
    duration: 0.8,
  });
}

function exitImage(imgEl, direction) {
  if (direction === "forward") {
    gsap.to(imgEl, { filter: "blur(4px)", opacity: 0, duration: 0.4 });
  } else {
    gsap.to(imgEl, {
      clipPath: "polygon(40% 40%, 60% 40%, 60% 60%, 40% 60%)",
      scale: 0.8,
      opacity: 0,
      duration: 0.5,
    });
  }
}

function updateText(index) {
  textFields.forEach((field) => {
    const chars = field.querySelectorAll("span");
    gsap.to(chars, {
      opacity: 0,
      duration: 0.1,
      onComplete: () => {
        field.innerHTML = data[index][field.dataset.key]
          .split("")
          .map((c) => `<span>${c}</span>`)
          .join("");
        gsap.to(field.querySelectorAll("span"), {
          opacity: 1,
          stagger: 0.03,
          duration: 0.15,
        });
      },
    });
  });
}
```
