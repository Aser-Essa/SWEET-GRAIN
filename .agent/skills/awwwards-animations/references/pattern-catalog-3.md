# Pattern Catalog Part 3 — Patterns 31–45

Production-verified recipes. Copy-paste ready.
See pattern-catalog.md (01–15) and pattern-catalog-2.md (16–30) for earlier patterns.

---

## 31 — Reusable SplitText Line Reveal Component (Next.js)

**Reusable Next.js SplitText Clip-Mask Line Reveal Component with Scroll or Instant Trigger**

### Concept

A drop-in `<Copy>` React component that wraps any text element and reveals lines through an `overflow:hidden` mask. Accepts `animateOnScroll` and `delay` props. Handles multiple children, preserves text-indent, and fully cleans up on unmount.

### Key Mechanics

- `SplitText(el, { type: 'lines', mask: 'lines' })` — `mask:'lines'` creates `overflow:hidden` wrappers automatically
- Lines start at `y: '100%'`, animate to `y: '0%'`, `stagger: 0.1`, `duration: 1`
- `animateOnScroll: true` → `ScrollTrigger` with `start: 'top 75%'`, `once: true`
- `animateOnScroll: false` → immediate `gsap.to` with `delay` prop
- `splitRef.revert()` in cleanup — **required** to restore original DOM
- `data-copy-wrapper` attribute pattern for multi-child detection

### Core Code

```jsx
"use client";
import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(SplitText, ScrollTrigger);

export default function Copy({ children, animateOnScroll = true, delay = 0 }) {
  const containerRef = useRef(null);
  const splitRefs = useRef([]);
  const lineRefs = useRef([]);

  // Single child: clone with ref. Multiple: wrap in div
  const jsx =
    React.Children.count(children) === 1 ? (
      React.cloneElement(children, { ref: containerRef })
    ) : (
      <div ref={containerRef} data-copy-wrapper="true">
        {children}
      </div>
    );

  useGSAP(
    () => {
      if (!containerRef.current) return;
      splitRefs.current = [];
      lineRefs.current = [];

      const elements = containerRef.current.dataset.copyWrapper
        ? Array.from(containerRef.current.children)
        : [containerRef.current];

      elements.forEach((el) => {
        const split = new SplitText(el, {
          type: "lines",
          mask: "lines",
          linesClass: "line-##",
        });
        splitRefs.current.push(split);
        lineRefs.current.push(...split.lines);

        // Preserve text-indent
        const indent = window.getComputedStyle(el).textIndent;
        if (indent && indent !== "0px") {
          split.lines[0].style.paddingLeft = indent;
          el.style.textIndent = "0";
        }
      });

      gsap.set(lineRefs.current, { y: "100%" });

      const animProps = {
        y: "0%",
        duration: 1,
        stagger: 0.1,
        ease: "power2.out",
        delay,
      };

      if (animateOnScroll) {
        gsap.to(lineRefs.current, {
          ...animProps,
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            once: true,
          },
        });
      } else {
        gsap.to(lineRefs.current, animProps);
      }

      return () => splitRefs.current.forEach((s) => s.revert()); // restore DOM
    },
    { scope: containerRef, dependencies: [animateOnScroll, delay] },
  );

  return jsx;
}
```

### Usage

```jsx
// Scroll-triggered (default)
<Copy><h1>Award-winning motion</h1></Copy>

// Immediate with delay
<Copy animateOnScroll={false} delay={0.3}><p>Subtitle text</p></Copy>

// Multiple children
<Copy><h2>Title</h2><p>Paragraph one</p><p>Paragraph two</p></Copy>
```

---

## 32 — SaaS Feature Blocks Converge → Morph to Search Bar

**Scroll-Pinned Feature Blocks Converge, Shrink and Morph into Animated Search Bar UI**

### Concept

Pinned section (3× viewport height). Feature text blocks converge toward center while shrinking to circles. At 50% they vanish and a search bar morphs from the same circle size. A header fades in at 75%. Four phases from a single `onUpdate` callback.

### Key Mechanics

- Phase boundaries: `0–33%` exit spotlight, `0–50%` converge features, `50–75%` morph search bar, `75–100%` reveal header
- `circleSize = parseFloat(getComputedStyle(html).fontSize) × 3` — matches CSS `3rem`
- Feature convergence: interpolate `top/left` from scatter positions to `50%/50%`
- Border/radius interpolate simultaneously: `8px → 50%` border-radius, `1px → 2px` border-width
- **Seamless swap**: search bar starts at same `3rem × 3rem` as collapsed features

### Core Code

```js
const circleSize =
  parseFloat(getComputedStyle(document.documentElement).fontSize) * 3;
const featureStartPositions = [
  { top: "15%", left: "10%" },
  { top: "30%", left: "80%" },
  { top: "65%", left: "15%" },
  { top: "70%", left: "75%" },
  { top: "20%", left: "45%" },
  { top: "55%", left: "55%" },
  { top: "40%", left: "25%" },
];

// Capture real pixel dimensions before scroll
const featureStartDimensions = Array.from(featureBgs).map((bg) => {
  const r = bg.getBoundingClientRect();
  return { width: r.width, height: r.height };
});

function animate(p) {
  // Phase 1 — exit spotlight content
  if (p < 0.33) {
    gsap.set(".spotlight-content", {
      y: -window.innerHeight * 0.5 * (p / 0.33),
    });
  }

  // Phase 2 — converge features to circles
  if (p < 0.5) {
    const fp = p / 0.5;
    features.forEach((f, i) => {
      const st = parseFloat(featureStartPositions[i].top);
      const sl = parseFloat(featureStartPositions[i].left);
      gsap.set(f, {
        top: st + (50 - st) * fp + "%",
        left: sl + (50 - sl) * fp + "%",
      });
      const { width: sw, height: sh } = featureStartDimensions[i];
      gsap.set(featureBgs[i], {
        width: sw + (circleSize - sw) * fp,
        height: sh + (circleSize - sh) * fp,
        borderRadius: 8 + 42 * fp + "px", // 8px → 50px ≈ full circle
        borderWidth: 1 + fp + "px",
      });
      gsap.set(featureContents[i], { opacity: 1 - Math.min(1, p / 0.1) });
    });
    gsap.set(".features-wrapper", { opacity: 1 });
  }

  // Phase 3 — morph to search bar
  if (p >= 0.5) {
    gsap.set(".features-wrapper", { opacity: 0 });
    gsap.set(".search-bar", { opacity: 1 });
    if (p <= 0.75) {
      const sp = (p - 0.5) / 0.25;
      gsap.set(".search-bar", {
        width: circleSize + (searchBarFinalWidth - circleSize) * sp,
        height:
          circleSize +
          (parseFloat(getComputedStyle(html).fontSize) * 5 - circleSize) * sp,
        y: sp * 30,
      });
    }
  }

  // Phase 4 — reveal header
  if (p >= 0.75) {
    const fp4 = (p - 0.75) / 0.25;
    gsap.set(".header-content", { opacity: fp4, y: -20 + 20 * fp4 });
    gsap.set(".search-bar p", { opacity: fp4 });
  } else {
    gsap.set(".header-content", { opacity: 0 });
  }
}
```

---

## 33 — Next.js Sticky Cards with Inner-Wrapper Y Animation

**Next.js Scroll-Triggered Sticky Cards with Separated Pin and Inner-Wrapper Y Animation**

### Concept

Cards pin sequentially at `top: 30%`. Instead of animating the pinned card directly (causes position-reset glitch on unpin), each card's **inner wrapper** animates upward on a scrubbed Y axis. All cards unpin when the outro reaches `65% top`.

### Key Mechanics

- Outer `.card` receives `pin: true`, inner `.card-inner` receives Y animation — **never animate the pinned element directly**
- `pinSpacing: false` on all — prevents spacer divs that break the stacking illusion
- Y per card: `-(i + 1) × 14vh` — card 1 rises 14vh, card 2 rises 28vh, etc.
- `endTrigger: '.outro'` on all cards — uniform unpin point
- Last card: no pin, no Y animation — scrolls naturally as the "resting" final card

### Core Code (Next.js + useGSAP)

```jsx
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
gsap.registerPlugin(ScrollTrigger);

export default function StickyCards() {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray(".card");

      // Pin intro alongside cards
      ScrollTrigger.create({
        trigger: cards[0],
        start: "top 30%",
        endTrigger: ".outro",
        end: "bottom 65%",
        pin: ".intro",
        pinSpacing: false,
      });

      cards.forEach((card, i) => {
        if (i === cards.length - 1) return; // skip last card
        const inner = card.querySelector(".card-inner");

        ScrollTrigger.create({
          trigger: card,
          start: "top 30%",
          endTrigger: ".outro",
          end: "top 65%",
          pin: true,
          pinSpacing: false,
        });

        gsap.to(inner, {
          y: `-${(i + 1) * 14}vh`,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top 30%",
            endTrigger: ".outro",
            end: "top 65%",
            scrub: true,
          },
        });
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef}>
      <section className="intro">...</section>
      <section className="cards">
        {cardsData.map((card, i) => (
          <div key={i} className="card" id={`card-${i + 1}`}>
            <div className="card-inner">...</div>
          </div>
        ))}
      </section>
      <section className="outro">...</section>
    </div>
  );
}
```

---

## 34 — Next.js Scroll Page Transition + Footer Progress

**Next.js Scroll-Driven Page Transitions with Pinned Footer Progress Bar and Dynamic Route Change**

### Concept

Multi-page Next.js app. Pinned footer fills a progress bar as user scrolls. At 100%, page transitions to next project via `window.location.href`. Identical hero/footer layouts create the illusion the heading stays fixed during navigation.

### Key Mechanics

- Server component: fetches slug, finds next/prev project, passes as props to client component
- Footer pin: `start: 'top top'`, `end: '+=300%'`, `scrub: true`
- Progress bar: `gsap.set(bar, { scaleX: self.progress })` per frame
- At `progress >= 0.98`: set `shouldUpdateProgress = false`, then GSAP timeline → navigate
- **Visual trick**: hero and footer must have **identical CSS layout** — same `h1` position creates continuity illusion
- `window.location.href` not `router.push` — ensures clean GSAP/ScrollTrigger context on new page

### Core Code

```jsx
"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ReactLenis from "lenis/react";

export default function ProjectClient({ project, nextProject }) {
  const footerRef = useRef(null);
  const progressRef = useRef(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const shouldUpdate = useRef(true);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
      trigger: footerRef.current,
      start: "top top",
      end: "+=300%",
      pin: true,
      pinSpacing: true,
      onEnter: () =>
        gsap.to(navRef.current, { y: -100, opacity: 0, duration: 0.4 }),
      onLeaveBack: () =>
        gsap.to(navRef.current, { y: 0, opacity: 1, duration: 0.4 }),
      onUpdate(self) {
        if (!shouldUpdate.current) return;
        gsap.set(progressRef.current, { scaleX: self.progress });

        if (self.progress >= 0.98 && !isTransitioning) {
          shouldUpdate.current = false;
          setIsTransitioning(true);
          gsap
            .timeline()
            .to(progressRef.current, { scaleX: 1, duration: 0.1 })
            .to(footerContentRef.current, { opacity: 0, duration: 0.4 })
            .then(() => {
              window.location.href = `/projects/${nextProject.slug}`;
            });
        }
      },
    });

    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, [nextProject, isTransitioning]);

  return (
    <ReactLenis root>
      {/* Hero and footer MUST have identical layout for continuity illusion */}
      <section className="project-hero">
        <h1>{project.title}</h1>
      </section>
      <footer ref={footerRef}>
        <div ref={progressRef} className="next-progress" />
        <h1>{nextProject.title}</h1>
      </footer>
    </ReactLenis>
  );
}
```

```css
/* CRITICAL: identical positioning for continuity illusion */
.project-hero,
footer {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.project-hero h1,
footer h1 {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
.next-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  width: 100%;
  transform: scaleX(0);
  transform-origin: left;
}
```

---

## 35 — Reusable Parallax Image Component (Next.js + Lenis)

**Next.js Reusable Parallax Image Component with Lenis useScroll Sync and RAF Lerp**

### Concept

Drop-in `<ParallaxImage>` component. Uses `useLenis` hook for scroll sync, lerp for smooth motion, and rAF only when needed (stops when converged). `scale(1.25)` pre-zoom prevents gaps.

### Key Mechanics

- `useLenis(({ scroll }) => { targetY = (scroll - bounds.top) × 0.15 })` — synced with Lenis
- `rAF` only active when `|current - target| > 0.01` — CPU-efficient
- Bounds = `getBoundingClientRect().top + window.scrollY` — absolute page position, not viewport-relative
- `rafIdRef = null` after convergence so `useLenis` can restart it

### Core Code

```jsx
"use client";
import { useRef, useEffect } from "react";
import { useLenis } from "lenis/react";

export default function ParallaxImage({ src, alt, strength = 0.15, ...props }) {
  const imgRef = useRef(null);
  const bounds = useRef(null);
  const current = useRef(0);
  const target = useRef(0);
  const rafId = useRef(null);

  const lerp = (a, b, t) => a + (b - a) * t;

  const updateBounds = () => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    bounds.current = { top: rect.top + window.scrollY };
  };

  const animate = () => {
    current.current = lerp(current.current, target.current, 0.1);
    imgRef.current.style.transform = `translateY(${current.current}px) scale(1.25)`;
    if (Math.abs(current.current - target.current) > 0.01) {
      rafId.current = requestAnimationFrame(animate);
    } else {
      rafId.current = null; // allow useLenis to restart
    }
  };

  useLenis(({ scroll }) => {
    if (!bounds.current) return;
    target.current = (scroll - bounds.current.top) * strength;
    if (!rafId.current) rafId.current = requestAnimationFrame(animate);
  });

  useEffect(() => {
    updateBounds();
    window.addEventListener("resize", updateBounds);
    return () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener("resize", updateBounds);
    };
  }, []);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        objectFit: "cover",
        willChange: "transform",
      }}
      {...props}
    />
  );
}
```

```jsx
// Usage — drop-in replacement for any image
<section style={{ position: "relative", overflow: "hidden" }}>
  <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
    <ParallaxImage src="/hero.jpg" alt="Hero" />
  </div>
</section>
```

---

## 36 — Three.js Curved Plane Canvas-Texture Slider

**Three.js Curved Plane Canvas-Texture Image Slider with Lenis Scroll Progress Mapping**

### Concept

Images drawn onto a 2D canvas, converted to a Three.js texture. A `PlaneGeometry` (200×200 segments) is mathematically curved along Z. Scrolling maps to texture UV offset — slides flow past the curved surface.

### Key Mechanics

- Plane: `width:20, height:75, widthSegments:200, heightSegments:200`
- Curvature: `z = Math.cos(normalizedY * Math.PI) × curvature - curvature` per vertex
- Canvas texture: `2048 × 8192px`. `texture.wrapS = texture.wrapT = THREE.RepeatWrapping`
- `texture.needsUpdate = true` after every canvas redraw (before `renderer.render`)
- Scroll: `lenis.on('scroll', ({scroll, limit}) => updateTexture(scroll / limit))`
- Modulo wrap: extra slides at `-1` and `numSlides+1` prevent empty gaps

### Core Code

```js
// Curve the plane geometry
function curveGeometry(geo, curvature = 35) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const normalizedY = pos.getY(i) / 75; // -0.5 to 0.5
    pos.setZ(i, Math.cos(normalizedY * Math.PI) * curvature - curvature);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

// Canvas texture with aspect-ratio-correct image draw
function updateTexture(scrollProgress) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, texCanvas.width, texCanvas.height);

  for (let i = -1; i < numSlides + 1; i++) {
    const y = i * (slideHeight + gap) - scrollProgress * cycleHeight;
    let wrappedY = y % texCanvas.height;
    if (wrappedY < -slideHeight) wrappedY += texCanvas.height;

    const imgIndex = ((i % numSlides) + numSlides) % numSlides;
    if (images[imgIndex]) {
      const iAR = images[imgIndex].width / images[imgIndex].height;
      const sAR = texCanvas.width / slideHeight;
      let dw, dh, dx, dy;
      if (iAR > sAR) {
        dh = slideHeight;
        dw = dh * iAR;
        dx = (texCanvas.width - dw) / 2;
        dy = wrappedY;
      } else {
        dw = texCanvas.width;
        dh = dw / iAR;
        dx = 0;
        dy = wrappedY + (slideHeight - dh) / 2;
      }
      ctx.drawImage(images[imgIndex], dx, dy, dw, dh);
    }
    ctx.fillStyle = "#fff";
    ctx.fillText(
      titles[imgIndex],
      texCanvas.width / 2,
      wrappedY + slideHeight - 40,
    );
  }
  texture.needsUpdate = true; // MUST be before renderer.render
}

// Camera angle setup
const angle = (20 * Math.PI) / 180;
camera.position.set(Math.sin(angle) * 17.5, 5 + Math.cos(angle) * 17.5, 17.5);
camera.lookAt(0, -2, 0);
camera.rotation.z = 0.05; // subtle tilt
```

---

## 37 — GSAP Infinite Arc Slider (Cosine Scale)

**GSAP Infinite Arc Image Slider with Cosine-Based Scale and Vertical Position Mapping**

### Concept

Images flow along a curved arc. Center slide = full size at baseline. Edge slides scale down and drop vertically via cosine curve. Pure `gsap.set()` + rAF — no ScrollTrigger needed.

### Key Mechanics

- `computeSlideTransform(index, offset)` → pure function returning `{x, y, width, height, zIndex, distance}`
- Modulo wrap: `if (wrapped > trackWidth/2) wrapped -= trackWidth` — keeps slides symmetric around center
- Scale: `1 - (1 - END_SCALE) × Math.pow(distance, 0.7)` — eased distance for organic feel
- Arc drop: `(Math.cos(distance × Math.PI) - 1) × ARC_DEPTH × -1` — bell curve, 0 at center
- Active title: only updates DOM when `closestIndex` changes — no 60fps text writes

### Core Code

```js
const CONFIG = {
  SLIDE_WIDTH: 400,
  SLIDE_HEIGHT: 550,
  GAP: 450,
  ARC_DEPTH: 200,
  CENTER_LIFT: 60,
  END_SCALE: 0.25,
  LERP: 0.05,
};

function computeSlideTransform(index, offset) {
  const trackWidth = slides.length * CONFIG.GAP;
  let wrapped = (index * CONFIG.GAP - offset) % trackWidth;
  if (wrapped > trackWidth / 2) wrapped -= trackWidth;
  else if (wrapped < -trackWidth / 2) wrapped += trackWidth;

  const centerX = (wrapped / trackWidth) * viewW + viewportCenter;
  const distance = Math.min(1.3, Math.abs(centerX - viewportCenter) / viewW);
  const eased = Math.pow(distance, 0.7);
  const scale = 1 - (1 - CONFIG.END_SCALE) * eased;
  const arcDrop = (Math.cos(distance * Math.PI) - 1) * CONFIG.ARC_DEPTH * -1;
  const liftZone = CONFIG.SLIDE_WIDTH / 2 / viewW;
  const centerLift =
    distance < liftZone ? CONFIG.CENTER_LIFT * (1 - distance / liftZone) : 0;

  return {
    x: centerX - (CONFIG.SLIDE_WIDTH * scale) / 2,
    y: arcBaseline + arcDrop - centerLift,
    width: CONFIG.SLIDE_WIDTH * scale,
    height: CONFIG.SLIDE_HEIGHT * scale,
    zIndex: Math.floor((1 - distance) * 10),
    distance,
  };
}

let currentScroll = 0,
  targetScroll = 0;
function animate() {
  currentScroll += (targetScroll - currentScroll) * CONFIG.LERP;
  slides.forEach((slide, i) => {
    const t = computeSlideTransform(i, currentScroll);
    gsap.set(slide, {
      x: t.x,
      y: t.y,
      width: t.width,
      height: t.height,
      zIndex: t.zIndex,
    });
  });
  syncActiveTitle();
  requestAnimationFrame(animate);
}
```

---

## 38 — Single-ScrollTrigger Editorial Spotlight

**Single ScrollTrigger — Synced Counter, Image Stack, and Title Activation**

### Concept

Pinned spotlight section. One `ScrollTrigger` drives three parallel streams: a padded counter, a vertical image stack (reveal by viewport-center detection), and per-project title activation. All from one `onUpdate` with DOM measurements.

### Key Mechanics

- All movement ranges calculated from real DOM measurements: `offsetHeight`, `getComputedStyle`
- Image active detection: `getBoundingClientRect` per frame — fresh values since container is translating
- `activationThreshold = window.innerHeight / 2` — viewport center line
- Title windows: `titleStart = i / numProjects`, each title activates for `1/n` of total scroll
- `end` calculated: `(imagesContainerHeight / spotlightHeight) × 100 + '%'`

### Core Code

```js
// Measure all ranges from real DOM after layout
const spotlightH = spotlight.offsetHeight;
const paddings =
  parseFloat(getComputedStyle(spotlight).paddingTop) +
  parseFloat(getComputedStyle(spotlight).paddingBottom);
const imagesMovementRange =
  imagesContainer.offsetHeight - spotlightH + paddings;
const namesMovementRange = namesContainer.offsetHeight - spotlightH + paddings;
const indexMovementRange = spotlightH - paddings - projectIndex.offsetHeight;
const endDist = (imagesContainer.offsetHeight / spotlightH) * 100 + "%";

ScrollTrigger.create({
  trigger: spotlight,
  start: "top top",
  end: endDist,
  pin: true,
  pinSpacing: true,
  scrub: true,
  onUpdate(self) {
    const p = self.progress;

    // Counter
    const ci = Math.min(numProjects, Math.floor(p * numProjects) + 1);
    counterEl.textContent =
      ci.toString().padStart(2, "0") +
      " / " +
      numProjects.toString().padStart(2, "0");

    // Move all containers
    gsap.set(imagesContainer, { y: -(p * imagesMovementRange) });
    gsap.set(namesContainer, { y: -(p * namesMovementRange) });
    gsap.set(projectIndex, { y: -(p * indexMovementRange) });

    // Active image (viewport center detection — fresh rects needed)
    const threshold = window.innerHeight / 2;
    projectImages.forEach((img) => {
      const rect = img.getBoundingClientRect();
      gsap.set(img, {
        opacity: rect.top < threshold && rect.bottom > threshold ? 1 : 0.3,
      });
    });

    // Active title (per-project progress window)
    projectTitles.forEach((title, i) => {
      const lp = Math.min(
        1,
        Math.max(0, (p - i / numProjects) / (1 / numProjects)),
      );
      gsap.set(title, { color: lp > 0 && lp <= 1 ? "#ffffff" : "#555555" });
    });
  },
});
```

---

## 39 — Vanilla Infinite Horizontal Scroll + Momentum

**Vanilla JS Infinite Horizontal Scroll with Dynamic Cloning, Touch Momentum, and Loop Progress Bar**

### Concept

Zero-dependency infinite horizontal scroll. Sections cloned (2× buffer each side) for seamless looping. Progress bar tracks loop cycle position. Touch includes post-swipe velocity decay.

### Key Mechanics

- `bufferSize = 2` clones each side — 4 full sets total, prevents visible edge
- Boundary: `if (currentX > rightBoundary) { currentX -= totalWidth; targetX -= totalWidth }` — teleport seamlessly
- Velocity: `delta / timeDelta × 16` (px/ms → px/frame at 60fps). Decay: `velocity × 0.95` per frame
- Progress: `((relative % total) + total) % total / total` — loop-aware modulo normalization
- `isAnimating` flag: prevents multiple concurrent rAF chains

### Core Code

```js
const smoothFactor = 0.05,
  bufferSize = 2;
let targetX = 0,
  currentX = 0,
  isAnimating = false,
  touchVelocity = 0;

function setup() {
  const originals = Array.from(
    document.querySelectorAll("section:not(.clone)"),
  );
  const totalW = originals.reduce((sum, s) => sum + s.offsetWidth, 0);

  // Clone buffers
  for (let i = 0; i < bufferSize; i++) {
    originals.forEach((s) => {
      const c = s.cloneNode(true);
      c.classList.add("clone");
      scroller.insertBefore(c, scroller.firstChild);
    });
  }
  for (let i = 0; i < bufferSize; i++) {
    originals.forEach((s) => {
      const c = s.cloneNode(true);
      c.classList.add("clone");
      scroller.appendChild(c);
    });
  }

  currentX = targetX = -(totalW * bufferSize); // start in middle of clones
}

function boundaryCheck(totalW) {
  const right = -(totalW * (bufferSize - 1));
  const left = -(totalW * (bufferSize + 1));
  if (currentX > right) {
    currentX -= totalW;
    targetX -= totalW;
  }
  if (currentX < left) {
    currentX += totalW;
    targetX += totalW;
  }
}

function animate() {
  currentX += (targetX - currentX) * smoothFactor;
  if (touchVelocity > 0.5) {
    targetX -= touchVelocity;
    touchVelocity *= 0.95;
  } else {
    touchVelocity = 0;
  }
  boundaryCheck(totalSectionWidth);
  scroller.style.transform = `translateX(${currentX}px)`;
  updateProgress();
  if (Math.abs(targetX - currentX) > 0.01 || touchVelocity > 0.5)
    requestAnimationFrame(animate);
  else isAnimating = false;
}
```

---

## 40 — Logo Dissolve → 3D Cubes Zoom-In + Rotate

**Scroll-Driven Logo Blur-Out to 3D Image Cubes with Two-Phase Rotation**

### Concept

CSS grid logo dissolves (blur + opacity) while 3D image cubes emerge from deep Z-depth. Phase 1: cubes converge to final positions. Phase 2: cubes 2 and 4 add extra `rotateY`. All cube data externalized in a config object.

### Key Mechanics

- Section height: `4 × window.innerHeight` set in JS, matched in `ScrollTrigger end`
- `interpolate(a, b, p) = a + (b-a) × p` — applies to all properties uniformly
- Cubes have `transform-style: preserve-3d`; parent needs `perspective: 1200px`
- Phase 1P = `min(1, p/0.5)`, Phase 2P = `max(0, (p-0.5)/0.5)`
- `cubesData.js` externalizes all initial/final transforms

### Core Code

```js
// cubesData.js
export const cubesData = {
  cube1: {
    initial: {
      top: "20%",
      left: "30%",
      rotateX: 20,
      rotateY: -30,
      rotateZ: 5,
      z: -2000,
    },
    final: {
      top: "35%",
      left: "25%",
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
      z: 0,
    },
  },
  // ... 5 more cubes
};

// Animation
const lerp = (a, b, p) => a + (b - a) * p;

function animateCubes(p) {
  const p1 = Math.min(1, p / 0.5);
  const p2 = Math.max(0, (p - 0.5) / 0.5);

  Object.keys(cubesData).forEach((key, i) => {
    const { initial: ini, final: fin } = cubesData[key];
    const top = lerp(parseFloat(ini.top), parseFloat(fin.top), p1);
    const left = lerp(parseFloat(ini.left), parseFloat(fin.left), p1);
    const rx = lerp(ini.rotateX, fin.rotateX, p1);
    const ry = lerp(ini.rotateY, fin.rotateY, p1);
    const rz = lerp(ini.rotateZ, fin.rotateZ, p1);
    const z = lerp(ini.z, fin.z, p1);
    let extraRY = 0;
    if (key === "cube2") extraRY = p2 * 180;
    if (key === "cube4") extraRY = p2 * -180;

    cubes[i].style.top = top + "%";
    cubes[i].style.left = left + "%";
    cubes[i].style.transform =
      `translate3d(0,0,${z}px) rotateX(${rx}deg) rotateY(${ry + extraRY}deg) rotateZ(${rz}deg)`;
  });
}
```

---

## 41 — Lenis + IntersectionObserver Height/Width Expand

**Lenis + IntersectionObserver Scroll-Driven Service Item Height and Image Width Expansion**

### Concept

Service items expand height and image width as they scroll into view. IntersectionObserver defers `ScrollTrigger` creation until elements are visible — necessary because pre-expansion trigger coordinates would be wrong.

### Key Mechanics

- IO fires at `threshold: 0.1`, then creates `ScrollTrigger` for that element
- `observer.unobserve()` immediately after — prevents duplicate triggers
- `html { height: FIXED_VALUE }` — **required** for Lenis scroll calculation (not `auto`)
- Two `ScrollTrigger` instances per item (same config): one for width, one for height

### Core Code

```js
const observer = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const imageContainer = entry.target.querySelector(".image-container");

      // Width expansion
      ScrollTrigger.create({
        trigger: entry.target,
        start: "top center",
        end: "bottom center",
        scrub: true,
        onUpdate(self) {
          imageContainer.style.width = 30 + 70 * self.progress + "%";
        },
      });

      // Height expansion
      ScrollTrigger.create({
        trigger: entry.target,
        start: "top center",
        end: "bottom center",
        scrub: true,
        onUpdate(self) {
          entry.target.style.height = 80 + 320 * self.progress + "px";
        },
      });

      observer.unobserve(entry.target); // fire once only
    });
  },
  { threshold: 0.1 },
);

gsap.utils.toArray(".service").forEach((s) => observer.observe(s));
```

---

## 42 — 3×3 Grid Mask Clip-Path Image Reveal

**Scroll-Triggered 3×3 Grid Mask Staggered Clip-Path Image Reveal**

### Concept

9 mask divs (per image) arranged in a 3×3 grid. Each mask shows the same background image but clip-path crops it to its grid region. Non-linear `animationOrder` creates choreographed reveal. GSAP timeline per row, triggered by scroll.

### Key Mechanics

- Masks use `background-image` (CSS per image class) — not `<img>` — enabling each to show same full image
- `createMasks()` injects 9 `.mask` divs per `.image` container dynamically
- `animationOrder = [4, 0, 8, 2, 6, 1, 7, 3, 5]` — center first, then diagonals, then edges
- Initial clip: `polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)` — zero-width strip (fully hidden)
- Timeline offset: `orderIndex × 0.1` — 100ms between each mask

### Core Code

```js
const finalClips = [
  "polygon(0% 0%, 33% 0%, 33% 33%, 0% 33%)", // top-left
  "polygon(33% 0%, 66% 0%, 66% 33%, 33% 33%)", // top-mid
  "polygon(66% 0%, 100% 0%, 100% 33%, 66% 33%)", // top-right
  "polygon(0% 33%, 33% 33%, 33% 66%, 0% 66%)", // mid-left
  "polygon(33% 33%, 66% 33%, 66% 66%, 33% 66%)", // center
  "polygon(66% 33%, 100% 33%, 100% 66%, 66% 66%)", // mid-right
  "polygon(0% 66%, 33% 66%, 33% 100%, 0% 100%)", // bot-left
  "polygon(33% 66%, 66% 66%, 66% 100%, 33% 100%)", // bot-mid
  "polygon(66% 66%, 100% 66%, 100% 100%, 66% 100%)", // bot-right
];

function createMasks() {
  document.querySelectorAll(".image").forEach((container) => {
    for (let i = 0; i < 9; i++) {
      const mask = document.createElement("div");
      mask.classList.add("mask");
      container.appendChild(mask);
    }
  });
}

const animationOrder = [4, 0, 8, 2, 6, 1, 7, 3, 5];

document.querySelectorAll(".row").forEach((row) => {
  const masks = row.querySelectorAll(".mask");
  gsap.set(masks, { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: row, start: "top 80%", once: true },
  });
  animationOrder.forEach((maskIndex, orderIndex) => {
    tl.to(
      masks[maskIndex],
      { clipPath: finalClips[maskIndex], duration: 0.4, ease: "power2.inOut" },
      orderIndex * 0.1,
    );
  });
});
```

---

## 43 — Multi-Instance ScrollTrigger Revealer (Clip → Scale)

**Multi-Instance ScrollTrigger Revealer: Rotation, Clip-Path Morph, Position Shift, Scale-Up**

### Concept

One `.revealer` element (plus-sign clip-path) orchestrated across 5 separate `ScrollTrigger` instances — rotation, clip-path morph, x-shift, and scale-to-fullscreen — all scrubbed independently across different scroll ranges.

### Key Mechanics

- `ease: 'none'` on all — 1:1 scrub mapping is non-negotiable
- Clip-path morphing: **both polygons must have the same vertex count** (12 pts each)
- `scale: 20` on `80px` element = `1600px` — covers viewport, revealing content beneath
- 5 separate `ScrollTrigger` instances for 5 distinct property types — more explicit than one complex timeline

### Core Code

```js
// Plus-sign clip-path (12 vertices)
// polygon(40% 0%, 60% 0%, 60% 40%, 100% 40%, 100% 60%, 60% 60%, 60% 100%, 40% 100%, 40% 60%, 0% 60%, 0% 40%, 40% 40%)

// 1. Rotation 0 → 360°
gsap.to(".revealer", {
  rotation: 360,
  ease: "none",
  scrollTrigger: {
    trigger: ".pin",
    start: "top top",
    endTrigger: ".header-info",
    end: "bottom bottom",
    scrub: true,
  },
});

// 2. Clip-path morph (must match vertex count)
gsap.to(".revealer", {
  clipPath:
    "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%, 40% 40%, 60% 40%)",
  ease: "none",
  scrollTrigger: {
    trigger: ".pin",
    start: "top top",
    endTrigger: ".header-info",
    end: "bottom bottom",
    scrub: true,
  },
});

// 3. X position shift: 35vw → 50vw (center)
gsap.to(".revealer", {
  left: "50%",
  ease: "none",
  scrollTrigger: {
    trigger: ".header-info",
    start: "top top",
    end: "35%",
    scrub: true,
  },
});

// 4. Scale to fullscreen
gsap.to(".revealer", {
  scale: 20,
  ease: "none",
  scrollTrigger: {
    trigger: ".whitespace",
    start: "top bottom",
    end: "bottom bottom",
    scrub: true,
  },
});
```

---

## 44 — Next.js Footer Physics Particle Explosion

**Next.js Footer-Triggered Physics Particle Image Explosion with Auto-Reset**

### Concept

`<ExplosionContainer>` client component. When footer scrolls into view, image particles explode upward with physics (gravity, friction, rotation). Auto-resets after all particles fall past container. No animation libraries — pure rAF + custom `Particle` class.

### Key Mechanics

- `Particle.update()`: `vy += gravity`, `vx/vy/rotSpeed × friction`, `x/y += velocity`
- All particles start at `bottom: 0, left: 50%` — explode from single point
- `finished` is a local variable (not state) — checked synchronously each rAF frame
- `explosionTriggered` is React state — prevents double-trigger
- `window.location.href` scroll detection: `footer.getBoundingClientRect().top < window.innerHeight`

### Core Code

```js
class Particle {
  constructor(el) {
    this.el = el;
    this.x = 0;
    this.y = 0;
    this.vx = (Math.random() - 0.5) * 20; // ±10px/frame horizontal
    this.vy = -(15 + Math.random() * 15); // 15–30px/frame upward
    this.rotation = 0;
    this.rotSpeed = (Math.random() - 0.5) * 10;
  }
  update() {
    this.vy += 0.25; // gravity
    this.vx *= 0.99; // friction
    this.vy *= 0.99;
    this.rotSpeed *= 0.99;
    this.x += this.vx;
    this.y += this.vy;
    this.rotation += this.rotSpeed;
    this.el.style.transform = `translate(${this.x}px, ${this.y}px) rotate(${this.rotation}deg)`;
  }
}

function explode() {
  if (explosionTriggered) return;
  setExplosionTriggered(true);
  createParticles();
  let finished = false; // local var — sync check
  const containerH = containerRef.current.offsetHeight;

  function animate() {
    if (finished) return;
    particlesRef.current.forEach((p) => p.update());
    if (particlesRef.current.every((p) => p.y > containerH)) {
      finished = true;
      setTimeout(() => setExplosionTriggered(false), 500);
    } else {
      requestAnimationFrame(animate);
    }
  }
  requestAnimationFrame(animate);
}
```

---

## 45 — Scroll-Driven Canvas Image Sequence (Video Scrub)

**Scroll-Driven Frame-by-Frame Video Playback via Canvas Image Sequence**

### Concept

Video pre-exported as 200+ JPEG frames. Canvas renders the correct frame based on scroll progress. Nav, hero header, and dashboard image animate in 3D alongside the frame sequence. All images preloaded before `ScrollTrigger` is created.

### Key Mechanics

- All frames preloaded: `onImageLoad` counter — `ScrollTrigger` only created when `remaining === 0`
- `devicePixelRatio` scaling: `canvas.width = vw × dpr`, then `ctx.scale(dpr, dpr)` — retina-crisp
- Frame index capped at 90%: `Math.min(p / 0.9, 1)` — leaves buffer for unpin transition
- Canvas draw: manual `object-fit: cover` — compare `imageAR` vs `canvasAR`, scale and center
- `gsap.set()` for per-frame element updates — no tween queue

### Core Code

```js
// Retina canvas setup
function setupCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.scale(dpr, dpr);
}

// Aspect-ratio-cover draw
function renderFrame() {
  const img = frames[frameObj.current];
  if (!img?.complete || !img.naturalWidth) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cAR = canvas.width / canvas.height;
  const iAR = img.naturalWidth / img.naturalHeight;
  let dw, dh, dx, dy;
  if (iAR > cAR) {
    dh = canvas.height;
    dw = dh * iAR;
    dx = (canvas.width - dw) / 2;
    dy = 0;
  } else {
    dw = canvas.width;
    dh = dw / iAR;
    dx = 0;
    dy = (canvas.height - dh) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

// Load all frames first
let remaining = TOTAL_FRAMES;
function onLoad() {
  if (--remaining === 0) {
    renderFrame();
    initScrollTrigger();
  }
}
for (let i = 0; i < TOTAL_FRAMES; i++) {
  const img = new Image();
  img.onload = img.onerror = onLoad;
  img.src = `frames/${String(i).padStart(4, "0")}.jpg`;
  frames.push(img);
}

// ScrollTrigger (created only after all frames loaded)
function initScrollTrigger() {
  ScrollTrigger.create({
    trigger: ".hero",
    start: "top top",
    end: "+=700%",
    pin: true,
    pinSpacing: true,
    scrub: true,
    onUpdate(self) {
      frameObj.current = Math.round(
        Math.min(self.progress / 0.9, 1) * (frames.length - 1),
      );
      renderFrame();
      animateElements(self.progress);
    },
  });
}
```
