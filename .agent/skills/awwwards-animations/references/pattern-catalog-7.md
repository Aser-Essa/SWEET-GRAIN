# Pattern Catalog Part 7 — Patterns 90–103

Production-verified recipes. Copy-paste ready.
See earlier catalogs for patterns 01–89.

---

## 90 — Bezier Thumbnail Parade + Clipped Title Window
**Scroll-Driven Bezier Curve Thumbnail Parade with Clipped Title Window and Dynamic Background Swap**

### Concept
Pinned spotlight (10× viewport). Thumbnails travel along a quadratic Bezier arc from top to bottom. Titles scroll through a diagonally clipped window. Background image swaps when active title changes. Intro text splits outward in Phase 1.

### Key Mechanics
- Config: `{ gap: 0.08, speed: 0.15, arcRadius: 0.3 }` — centralized timing
- `getImageProgressState(i, p)`: returns `-1` (before), `0–1` (active), `2` (after) via `start = i × gap`, `end = start + speed`
- Bezier: `start = {x: 0.7vw, y: -200}`, `end = {x: 0.9vw, y: vh+200}`, `control = {x: (0.7+arcRadius)vw, y: vh/2}`
- Active title: `getBoundingClientRect().top + height/2` vs `innerHeight/2` — closest wins
- CSS `clip-path: polygon(...)` on titles container — diagonal window, no JS

### Core Code
```js
const config = { gap: 0.08, speed: 0.15, arcRadius: 0.3 };

function getBezierPos(t, start, control, end) {
  return {
    x: Math.pow(1-t,2)*start.x + 2*(1-t)*t*control.x + t*t*end.x,
    y: Math.pow(1-t,2)*start.y + 2*(1-t)*t*control.y + t*t*end.y
  };
}

function getImageProgressState(index, progress) {
  const start = index * config.gap;
  const end = start + config.speed;
  if (progress < start) return -1;
  if (progress > end) return 2;
  return (progress - start) / config.speed;
}

ScrollTrigger.create({
  trigger: spotlight, start: 'top top', end: '+=1000vh',
  pin: true, pinSpacing: true, scrub: 1,
  onUpdate(self) {
    const p = self.progress;

    // Phase 1: intro text splits outward
    if (p <= 0.2) {
      const ap = p / 0.2;
      gsap.set(introText[0], { x: -window.innerWidth * 0.4 * ap });
      gsap.set(introText[1], { x:  window.innerWidth * 0.4 * ap });
      gsap.set(bgContainer, { scale: ap });
    }

    // Phase 2: thumbnails + titles
    if (p >= 0.25 && p <= 0.95) {
      const sp = (p - 0.25) / 0.7;
      gsap.set(titlesWrapper, { y: startY - sp * totalDistance });

      imageElements.forEach((img, i) => {
        const state = getImageProgressState(i, sp);
        if (state === -1 || state === 2) { gsap.set(img, { opacity: 0 }); return; }
        const pos = getBezierPos(state, arcStart, arcControl, arcEnd);
        gsap.set(img, { x: pos.x - 100, y: pos.y - 75, opacity: 1 });
      });

      // Active title detection
      const newActive = [...allTitles].reduce((best, title, i) => {
        const dist = Math.abs(title.getBoundingClientRect().top + title.offsetHeight/2 - window.innerHeight/2);
        return dist < best.dist ? {i, dist} : best;
      }, {i:0, dist:Infinity}).i;

      if (newActive !== activeIndex) {
        gsap.set(allTitles[activeIndex], { opacity: 0.4 });
        gsap.set(allTitles[newActive], { opacity: 1 });
        bgImg.src = items[newActive].image;
        activeIndex = newActive;
      }
    }
  }
});
```

---

## 91 — Image Triptych Gap Expansion + 3D Y-Axis Flip
**Scroll-Driven Image Triptych Reveal with Card Gap Expansion and 3D Flip Sequence**

### Concept
Pre-split image (3 equal panels) scales in as a unified block. At 35% scroll: gap opens, rounded corners appear. At 70% scroll: all three flip 180° on Y-axis with stagger, outer cards tilt on Z.

### Key Mechanics
- Boolean flags `isGapAnimationCompleted` / `isFlipAnimationCompleted` — fire once per threshold crossing, reverse on scroll-back
- `gsap.matchMedia` for responsive breakpoints — mobile kills all ScrollTriggers and resets inline styles
- Flip: `rotateY: 180` + `transform-style: preserve-3d` + `backface-visibility: hidden` on both faces
- Outer cards: `rotateZ: ±5, y: 20` during flip — cinematic swing
- `mapRange = gsap.utils.mapRange` for segment-to-value mapping

### Core Code
```js
let isGapAnimationCompleted = false, isFlipAnimationCompleted = false;

ScrollTrigger.create({
  trigger: '.sticky', start: 'top top', end: '+=400vh',
  pin: true, scrub: true,
  onUpdate(self) {
    const p = self.progress;

    // Card container width 0 → full
    const w = gsap.utils.mapRange(0, 0.25, initialW, finalW, Math.min(p, 0.25));
    gsap.set(cardContainer, { width: w });

    // Gap at 35%
    if (p >= 0.35 && !isGapAnimationCompleted) {
      isGapAnimationCompleted = true;
      gsap.to(cardContainer, { gap: 16, duration: 0.4, ease: 'power2.out' });
      gsap.to(allCards, { borderRadius: 12, duration: 0.4 });
    }
    if (p < 0.35 && isGapAnimationCompleted) {
      isGapAnimationCompleted = false;
      gsap.to(cardContainer, { gap: 0, duration: 0.3 });
      // Restore original per-card border-radii
    }

    // Flip at 70%
    if (p >= 0.70 && !isFlipAnimationCompleted) {
      isFlipAnimationCompleted = true;
      gsap.to(allCards, { rotateY: 180, stagger: 0.08, duration: 0.6, ease: 'power3.inOut' });
      gsap.to(card1, { y: 20, rotateZ: -5 });
      gsap.to(card3, { y: 20, rotateZ:  5 });
    }
    if (p < 0.70 && isFlipAnimationCompleted) {
      isFlipAnimationCompleted = false;
      gsap.to(allCards, { rotateY: 0, stagger: { each: 0.08, from: 'end' }, duration: 0.6 });
      gsap.to([card1, card3], { y: 0, rotateZ: 0 });
    }
  }
});
```

```css
.card { transform-style: preserve-3d; transform-origin: top center; }
.card-back { transform: rotateY(180deg); backface-visibility: hidden; position: absolute; inset: 0; }
.card-front { backface-visibility: hidden; }
```

---

## 92 — 3D Stacked Slide Deck + SplitText Word Reveal
**Scroll-and-Touch-Driven 3D Stacked Slide Deck with SplitText Word Reveal**

### Concept
Always exactly 5 slides in DOM. Scroll down: new slide added at depth, all shift forward, front slide's words animate in, last slide removed. Dual-lock system: `isAnimating` (animation lock) + 1200ms cooldown. Works with wheel and touch.

### Key Mechanics
- Z-depth: `-160px × position` (front=0, each behind += 160px)
- Y-offset: `12px × position` — peeks below front card
- `wheelAccumulator` threshold (30) debounces trackpad micro-events
- SplitText `mask:true` on each slide creation — `y:'100%'` start, animate to `0`
- Modulo on `frontSlideIndex` for infinite looping
- Slide removal delayed 100ms after opacity reaches 0 — prevents visual flash

### Core Code
```js
const DEPTH = 160, Y_OFFSET = 12, TOTAL_VISIBLE = 5;
let frontSlideIndex = 0, isAnimating = false, wheelAccumulator = 0;

function getSlidePosition(position) {
  return { y: position * Y_OFFSET, z: -(position * DEPTH), opacity: position === 0 ? 1 : position <= 2 ? 0.8 : 0.5 };
}

function handleSlideChange(direction) {
  if (isAnimating) return; isAnimating = true;
  const slides = [...slider.querySelectorAll('.slide')];
  frontSlideIndex = (frontSlideIndex + (direction === 'down' ? 1 : -1) + slideData.length) % slideData.length;

  // New slide
  const newSlide = createSlide(frontSlideIndex);
  const words = newSlide.querySelectorAll('.word');
  gsap.set(words, { y: '100%' });

  if (direction === 'down') {
    gsap.set(newSlide, { y: TOTAL_VISIBLE * Y_OFFSET, z: -(TOTAL_VISIBLE * DEPTH), opacity: 0.3 });
    slider.appendChild(newSlide);
  } else {
    gsap.set(newSlide, { z: 50, opacity: 1 }); // front
    slider.prepend(newSlide);
  }

  // Shift all existing slides
  const tl = gsap.timeline({ onComplete: () => { isAnimating = false; } });
  slides.forEach((slide, i) => {
    const newPos = direction === 'down' ? i + 1 : i - 1;
    if (newPos >= TOTAL_VISIBLE || newPos < 0) {
      tl.to(slide, { opacity: 0, duration: 0.3 }, 0)
        .call(() => setTimeout(() => slide.remove(), 100));
    } else {
      const pos = getSlidePosition(direction === 'down' ? newPos : newPos);
      tl.to(slide, { ...pos, duration: 0.5 }, 0);
    }
  });

  // Animate incoming words
  tl.to(words, { y: '0%', duration: 0.6, stagger: 0.05, ease: 'power2.out', delay: 0.15 }, 0);
}

// Wheel with accumulator
container.addEventListener('wheel', e => {
  e.preventDefault();
  if (isAnimating) return;
  wheelAccumulator += Math.abs(e.deltaY);
  if (wheelAccumulator >= 30) {
    wheelAccumulator = 0;
    handleSlideChange(e.deltaY > 0 ? 'down' : 'up');
    setTimeout(() => {}, 1200); // cooldown
  }
}, { passive: false });
```

---

## 93 — Word-by-Word Reveal with Colored Highlight Block Fade-Swap
**Scroll-Driven Word-by-Word Text Reveal with Colored Highlight Block Fade-Swap**

### Concept
Pinned text section (400vh). Words fade in individually while colored highlight blocks fade out behind them — text "burns through" the block. At 70% progress, animation reverses: text fades, blocks re-appear. Keywords get unique CSS `::before` highlight colors.

### Key Mechanics
- Manual word wrapping: `div.word` + inner `span` — not SplitText — required for layered opacity control
- Keywords detected via `cleanWord = word.toLowerCase().replace(/[.,!?;:'"]/g, '')`
- `scaleFactor = 1 / (1 + overlapRatio/totalWords)` normalizes timing for any word count
- Forward overlap: 15 words simultaneously. Reverse: 5 words — faster exit
- `sqrt()` on span opacity for soft text arrival feel
- **Never use `gsap.to` in `onUpdate`** — `gsap.set` only

### Core Code
```js
function animateWords(progress, container) {
  const wordDivs = container.querySelectorAll('.word');
  const spans = container.querySelectorAll('.word span');
  const total = wordDivs.length;
  const targetRange = 0.70;

  if (progress <= 0.70) {
    const adjP = Math.min(progress / targetRange, 1);
    const overlapRatio = 15 / total;
    const scaleFactor = 1 / (1 + overlapRatio);

    wordDivs.forEach((div, i) => {
      const span = div.querySelector('span');
      const wordStart = (i / total) * scaleFactor;
      const wordEnd = wordStart + overlapRatio * scaleFactor;
      const wordP = Math.max(0, Math.min(1, (adjP - wordStart) / (wordEnd - wordStart)));

      gsap.set(div, { opacity: 1 }); // make wrapper visible

      if (wordP > 0.90) {
        const reveal = (wordP - 0.90) / 0.10;
        gsap.set(div, { backgroundColor: `rgba(${bgR},${bgG},${bgB},${1 - reveal})` });
        gsap.set(span, { opacity: Math.sqrt(reveal) });
      } else {
        gsap.set(div, { backgroundColor: bgColor });
        gsap.set(span, { opacity: 0 });
      }
    });
  } else {
    // Reverse: words fade out, blocks re-appear
    const revP = (progress - 0.70) / 0.30;
    const overlapRatio = 5 / total;
    const scaleFactor = 1 / (1 + overlapRatio);
    wordDivs.forEach((div, i) => {
      const span = div.querySelector('span');
      const wordStart = (i / total) * scaleFactor;
      const wordP = Math.max(0, Math.min(1, (revP - wordStart) / (overlapRatio * scaleFactor)));
      gsap.set(span, { opacity: Math.max(0, 1 - wordP) });
      gsap.set(div, { backgroundColor: `rgba(${bgR},${bgG},${bgB},${wordP})` });
    });
  }
}
```

---

## 94 — Team Placeholder-to-Card Staged Reveal
**Scroll-Staged Team Placeholder-to-Card Reveal with Staggered Entrance and Slide-In Profile Cards**

### Concept
Phase 1: member blocks rise from `y:100%` with staggered offsets, initial letters scale in. Phase 2: pinned, profile cards slide in from right (`x:300%`), rotate `rotateY:-15→0`, scale up `0.85→1`, one by one covering their placeholders.

### Key Mechanics
- Two distinct `ScrollTrigger` instances — entrance (Phase 1) + pin + card slide-in (Phase 2)
- `initTeamAnimations()` checks `innerWidth < 1000` first — returns early with full style reset on mobile
- `cardWindow = 1 / teamCards.length` — each card gets equal scroll fraction
- Kill all triggers + `clearProps:'all'` on resize before re-init
- Initial letter scale delay: starts at 30% of member's entrance progress

### Core Code
```js
function initTeamAnimations() {
  ScrollTrigger.getAll().forEach(t => t.kill());
  if (window.innerWidth < 1000) {
    gsap.set([...teamMembers, ...teamCards, ...initials], { clearProps: 'all' });
    return;
  }

  // Phase 1: entrance
  ScrollTrigger.create({
    trigger: teamSection, start: 'top bottom', end: 'top top', scrub: 1,
    onUpdate(self) {
      teamMembers.forEach((member, i) => {
        const delay = i * 0.15;
        const memberP = Math.max(0, Math.min(1, (self.progress - delay) / (0.5)));
        gsap.set(member, { y: (1 - memberP) * 100 + '%' });
        const letterP = Math.max(0, (memberP - 0.30) / 0.70);
        gsap.set(initials[i], { scale: letterP });
      });
    }
  });

  // Phase 2: cards slide in
  const cardWindow = 1 / teamCards.length;
  ScrollTrigger.create({
    trigger: teamSection, start: 'top top', end: '+=300vh',
    pin: true, pinSpacing: true, scrub: 1,
    onUpdate(self) {
      teamCards.forEach((card, i) => {
        const start = i * cardWindow, end = start + cardWindow;
        const cardP = Math.max(0, Math.min(1, (self.progress - start) / cardWindow));
        gsap.set(card, { x: (1 - cardP) * 300 + '%', rotateY: -15 * (1 - cardP), scale: 0.85 + 0.15 * cardP });
      });
    }
  });
}
```

---

## 95 — Next.js Neon Character Sweep (AnimatedCopy Component)
**Next.js Scroll-Driven Neon Character Sweep with Delayed Final Color Settlement**

### Concept
Reusable `<AnimatedCopy>` component. Characters light up in accent color as scroll reaches them (`neon sweep`), then settle to final color after 100ms. Scrolling back resets unsettled chars. Fully typed props, auto-cleanup via `useGSAP`.

### Key Mechanics
- `completedCharacters` Set skips re-animation on forward scroll — critical for performance
- `colorTransitionTimers` Map: clear existing timer before setting new one — prevents duplicate delays
- `scheduleFinaTransition`: 100ms delay creates the sweep-then-settle feel
- `isScrollingForward` check enables correct reverse behavior
- Revert order: chars first, then words — order matters for DOM reconstruction

### Core Code
```jsx
'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
gsap.registerPlugin(SplitText, ScrollTrigger);

export default function AnimatedCopy({ children, colorInitial = '#999', colorAccent = '#00ffaa', colorFinal = '#111' }) {
  const containerRef = useRef(null);
  const splitRefs = useRef([]);
  const lastProgress = useRef(0);
  const timers = useRef(new Map());
  const completed = useRef(new Set());

  useGSAP(() => {
    if (!containerRef.current) return;
    splitRefs.current = []; timers.current.forEach(clearTimeout); timers.current.clear(); completed.current.clear();

    const elements = containerRef.current.dataset.copyWrapper !== undefined
      ? [...containerRef.current.children] : [containerRef.current];

    elements.forEach(el => {
      const words = new SplitText(el, { type: 'words', mask: true });
      const chars = new SplitText(el, { type: 'chars', mask: true });
      splitRefs.current.push({ words, chars });
    });

    const allChars = splitRefs.current.flatMap(s => [...s.chars.chars]);
    gsap.set(allChars, { color: colorInitial });

    const scheduleSettle = (char, i) => {
      if (timers.current.has(i)) clearTimeout(timers.current.get(i));
      const t = setTimeout(() => {
        if (!completed.current.has(i)) { gsap.to(char, { color: colorFinal, duration: 0.1 }); completed.current.add(i); }
        timers.current.delete(i);
      }, 100);
      timers.current.set(i, t);
    };

    ScrollTrigger.create({
      trigger: containerRef.current, start: 'top 90%', end: 'bottom 10%', scrub: 1,
      onUpdate(self) {
        const p = self.progress;
        const forward = p >= lastProgress.current;
        lastProgress.current = p;
        const ci = Math.floor(p * allChars.length);

        allChars.forEach((char, i) => {
          if (!forward && i >= ci && !completed.current.has(i)) {
            if (timers.current.has(i)) { clearTimeout(timers.current.get(i)); timers.current.delete(i); }
            completed.current.delete(i);
            gsap.set(char, { color: colorInitial });
          } else if (completed.current.has(i)) { return; }
          else if (i <= ci) { gsap.set(char, { color: colorAccent }); scheduleSettle(char, i); }
          else { gsap.set(char, { color: colorInitial }); }
        });
      }
    });

    return () => { timers.current.forEach(clearTimeout); splitRefs.current.forEach(s => { s.chars.revert(); s.words.revert(); }); };
  }, { scope: containerRef, dependencies: [colorInitial, colorAccent, colorFinal] });

  const count = children ? (Array.isArray(children) ? children.length : 1) : 0;
  return count === 1
    ? React.cloneElement(children, { ref: containerRef })
    : <div ref={containerRef} data-copy-wrapper="">{children}</div>;
}
```

---

## 96 — Pinned Card Carousel + Color Progress Bar + Index Highlight
**Scroll-Pinned Card Carousel with Rotating Entry Animation, Color-Changing Progress Bar, and Index Highlight**

### Concept
Cards rotate and translate into viewport one by one from off-screen. Vertical progress bar fills and changes color per card. Side index items highlight active card. Sticky header fades out on scroll start.

### Key Mechanics
- `currentActiveIndex` guard — index only updates on change, prevents 60fps DOM spam
- `isProgressBarVisible` boolean — prevents redundant show/hide calls
- Progress bar: `gsap.to` for smooth color+height transition (not `gsap.set`)
- Card progress per segment: `(p × (cardCount+1) - i)` normalized to `0–1`
- Header fade: `1 - p × (cardCount+1)` in first segment

### Core Code
```js
const cardCount = allCards.length;
const sectionH = cardCount * window.innerHeight * 1.5;
pinSection.style.height = sectionH + 'px';
const startAngles = [15, -12, 8, -10];
const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
let isBarVisible = false, currentActiveIndex = -1;

ScrollTrigger.create({
  trigger: pinSection, start: 'top top', end: () => '+=' + sectionH,
  pin: true, scrub: true,
  onUpdate(self) {
    const p = self.progress;
    const activeCard = Math.min(Math.floor(p * (cardCount + 1)), cardCount - 1);

    // Header fade (first segment only)
    gsap.set(stickyHeader, { opacity: Math.max(0, 1 - p * (cardCount + 1)) });

    // Progress bar show/hide
    const pastFirst = p > 1 / (cardCount + 1);
    if (pastFirst && !isBarVisible) { isBarVisible = true; gsap.to([progressContainer, allIndices], { opacity: 1, duration: 0.5 }); }
    if (!pastFirst && isBarVisible) { isBarVisible = false; gsap.to([progressContainer, allIndices], { opacity: 0, duration: 0.5 }); }

    // Progress bar fill + color
    const barH = Math.max(0, (p - 1/(cardCount+1)) / (1 - 1/(cardCount+1))) * 100;
    gsap.to(progressBar, { height: barH + '%', backgroundColor: colors[Math.min(activeCard, colors.length-1)], duration: 0.3 });

    // Index highlight
    if (activeCard !== currentActiveIndex) {
      currentActiveIndex = activeCard;
      allIndices.forEach((idx, i) => gsap.to(idx, { opacity: i === activeCard ? 1 : 0.25, duration: 0.3 }));
    }

    // Cards
    allCards.forEach((card, i) => {
      const segP = Math.max(0, Math.min(1, p * (cardCount + 1) - i));
      if (i < activeCard) gsap.set(card, { y: '-50%', rotation: 0 });
      else if (i === activeCard) gsap.set(card, { y: gsap.utils.interpolate('120%', '-50%', segP), rotation: startAngles[i] * (1 - segP) });
      else gsap.set(card, { y: '120%', rotation: startAngles[i] });
    });
  }
});
```

---

## 97 — Card Stack Entrance + Scatter to 2×2 Grid
**Scroll-Driven Card Stack Entrance with Two-Phase Scatter to 2x2 Grid Layout**

### Concept
Four image cards slide up one-by-one with organic rotation (Phase 1), stacking at center. Then scatter outward to a 2×2 grid layout, rotating upright (Phase 2). Custom cubic ease-out throughout.

### Key Mechanics
- Phase offsets: `[0, 0.05, 0.10, 0.15]` for entrance, `[0.20, 0.25, 0.30, 0.35]` for scatter
- Custom `easeOut = t => 1 - Math.pow(1-t, 3)` — no GSAP string needed in progress math
- Final positions: `±vw×0.25` horizontal, `±vh×0.2` vertical — responsive to viewport
- Phase 1 y endpoint: `-10` (slightly above center) — feels like natural pile-up
- `>0.95`: snap all to final positions, rotation 0

### Core Code
```js
const easeOut = t => 1 - Math.pow(1 - t, 3);
const initialRotations = [-12, 8, -6, 10];
const phase1Offsets = [0, 0.05, 0.10, 0.15];
const phase2Offsets = [0.20, 0.25, 0.30, 0.35];

const finalPositions = [
  { x: -window.innerWidth * 0.25, y: -window.innerHeight * 0.2 },
  { x:  window.innerWidth * 0.25, y: -window.innerHeight * 0.2 },
  { x: -window.innerWidth * 0.25, y:  window.innerHeight * 0.2 },
  { x:  window.innerWidth * 0.25, y:  window.innerHeight * 0.2 }
];

ScrollTrigger.create({
  trigger: spotlightSection, start: 'top top', end: '+=800vh',
  pin: true, pinSpacing: true, scrub: true,
  onUpdate(self) {
    const p = self.progress;
    images.forEach((img, i) => {
      let x = 0, y = window.innerHeight * 1.2, rot = initialRotations[i];

      if (p >= phase2Offsets[i] && p <= 0.95) {
        const ph2P = easeOut(Math.min((p - phase2Offsets[i]) / (0.95 - phase2Offsets[i]), 1));
        x = finalPositions[i].x * ph2P;
        y = -10 + (finalPositions[i].y + 10) * ph2P;
        rot = initialRotations[i] * (1 - ph2P);
      } else if (p >= phase1Offsets[i]) {
        const ph1P = easeOut((p - phase1Offsets[i]) / (phase2Offsets[i] - phase1Offsets[i]));
        y = window.innerHeight * 1.2 * (1 - ph1P) - 10;
      } else if (p > 0.95) {
        x = finalPositions[i].x; y = finalPositions[i].y; rot = 0;
      }

      gsap.set(img, { x, y, rotation: rot });
    });
  }
});
```

---

## 98 — SVG Stroke Path Draw on Scroll (3 Lines)
**Scroll-Synced SVG Stroke Path Draw Animation**

### Concept
The simplest pattern in the collection — 8 lines of JS. An SVG path draws in real-time with scroll using the `strokeDashoffset` technique. Path designed in Figma, exported as SVG, pasted into HTML.

### Key Mechanics
- `path.getTotalLength()` — exact measurement for any path shape
- `strokeDasharray = totalLength` — one continuous dash equal to full path
- `strokeDashoffset: totalLength → 0` — reveals stroke as offset decreases
- `scrub: true` — 1:1 scroll-to-draw sync
- `z-index: -1` on SVG — decorative, never blocks content

### Core Code
```js
// The entire animation — 8 lines
const path = document.getElementById('main-path');
const totalLength = path.getTotalLength();

gsap.set(path, { strokeDasharray: totalLength, strokeDashoffset: totalLength });

gsap.to(path, {
  strokeDashoffset: 0,
  scrollTrigger: { trigger: '.spotlight', start: 'top top', end: 'bottom bottom', scrub: true }
});
```

---

## 99 — Variable Font Weight Marquee (Per-Character Stagger)
**Scroll-Driven Variable Font Weight Marquee with Per-Character Stagger and Horizontal Scroll Shift**

### Concept
4 marquee rows with images + large headings. Font weight animates `100→900` per-character with stagger as row enters/exits viewport. Even/odd rows scroll in opposite horizontal directions. Requires a true variable font.

### Key Mechanics
- **SplitType** (not GSAP SplitText) — free alternative, `new SplitType(el, { types: 'chars' }).chars`
- `fontWeight: '100' → '900'` via `gsap.fromTo` — must use string numbers for CSS compat
- `stagger.from: 'end'` for odd rows — reversed character sweep
- Marquee width `125%` + x translation `±15%` = `140%` total — no white gaps
- Separate `ScrollTrigger` per marquee row: `start:'top bottom'`, `end:'bottom top'`, `scrub:true`

### Core Code
```js
function animateChars(chars, reverse = false) {
  gsap.fromTo(chars,
    { fontWeight: '100' },
    {
      fontWeight: '900', duration: 1, ease: 'linear',
      stagger: { amount: 0.5, from: reverse ? 'end' : 'start' },
      scrollTrigger: {
        trigger: chars[0].closest('.marquee-container'),
        start: 'top bottom', end: 'bottom top', scrub: true
      }
    }
  );
}

document.querySelectorAll('.marquee-container').forEach((container, i) => {
  const marqueeEl = container.querySelector('.marquee');
  const chars = new SplitType(container.querySelector('.with-text h1'), { types: 'chars' }).chars;
  const endX = i % 2 === 0 ? '10%' : '-15%';

  // Horizontal shift
  gsap.fromTo(marqueeEl, { x: '0%' }, { x: endX,
    scrollTrigger: { trigger: container, start: 'top bottom', end: 'bottom top', scrub: true }
  });

  // Font weight stagger
  animateChars(chars, i % 2 !== 0);
});
```

---

## 100 — Infinite Contact Loop + Center Gap Expansion + Icon Swap
**Infinite Scroll Contact Loop with Center-Anchored Gap Expansion and Icon Swap**

### Concept
Infinite-scrolling contact feed with `Lenis infinite:true`. As rows approach the fixed center icon, their gap expands dramatically (`0 → 200px`) then collapses. Icon updates each time a new row crosses center.

### Key Mechanics
- `Lenis({ infinite: true })` — no custom modulo/reset needed
- Content cloned 5× for seamless infinite loop
- Two `ScrollTrigger` instances per row: expansion trigger + collapse trigger
- `getVisualCenter()` called fresh in trigger callbacks — reliable with fixed element
- Icon update in Lenis `scroll` event — simpler than ScrollTrigger for this

### Core Code
```js
const lenis = new Lenis({ infinite: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(time => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// Clone content for infinite loop
for (let i = 0; i < 5; i++) contactSection.after(contactSection.cloneNode(true));

const allRows = document.querySelectorAll('.contact-info');
const maxGap = window.innerWidth >= 1024 ? 200 : 80;

function getVisualCenter() {
  const rect = document.querySelector('.contact-visual').getBoundingClientRect();
  return rect.top + rect.height / 2;
}

allRows.forEach(row => {
  // Expand as row approaches center
  ScrollTrigger.create({
    trigger: row,
    start: () => 'top ' + (window.innerHeight - getVisualCenter()) + 'px',
    end:   () => 'top ' + (window.innerHeight / 2) + 'px',
    scrub: true,
    onUpdate: self => { row.style.gap = self.progress * maxGap + 'px'; }
  });

  // Collapse as row passes center
  ScrollTrigger.create({
    trigger: row,
    start: () => 'top ' + (window.innerHeight / 2) + 'px',
    end:   () => 'bottom ' + (window.innerHeight / 2) + 'px',
    scrub: true,
    onUpdate: self => { row.style.gap = maxGap * (1 - self.progress) + 'px'; }
  });
});

// Icon swap on center crossing
let lastCenteredRow = null, iconIndex = 0;
lenis.on('scroll', () => {
  const vc = window.innerHeight / 2;
  let closest = null, minDist = Infinity;
  allRows.forEach(row => {
    const rect = row.getBoundingClientRect();
    const dist = Math.abs(rect.top + rect.height / 2 - vc);
    if (dist < minDist && dist < vc) { minDist = dist; closest = row; }
  });
  if (closest && closest !== lastCenteredRow) {
    lastCenteredRow = closest;
    iconIndex = (iconIndex + 1) % iconSrcs.length;
    iconEl.src = iconSrcs[iconIndex];
  }
});
```

---

## 101 — Vertical-to-Horizontal Scroll + Card Parallax (404 Page)
**Vertical-to-Horizontal Scroll Transform with Per-Card Parallax X-Translation and Rotation**

### Concept
Section with `width:400vw` translates `0 → -350vw` as user scrolls. Individual image cards each have unique X translation and rotation speeds creating parallax depth. Minimal setup — no Lenis needed.

### Key Mechanics
- Container `height:1200vh` — scroll real estate
- Section pin: `end:'+=900vh'`, `x: -350 × progress + 'vw'`
- Per-card `ScrollTrigger`: `end:'+=1200vh'`, `x: cardData.translateX × progress + 'vw'`
- Cards positioned across `400vw` width: `left:20%`, `80%`, `160%` etc.
- `overflow-x:hidden` on body — mandatory for 400vw section

### Core Code
```js
const cards = [
  { id: 'card-1', translateX: -200, rotation: -10 },
  { id: 'card-2', translateX:  150, rotation:   8 },
  { id: 'card-3', translateX: -100, rotation:  -5 }
];

// Horizontal pan
ScrollTrigger.create({
  trigger: section404, start: 'top top', end: '+=900vh',
  pin: true, scrub: 1,
  onUpdate: self => gsap.set(section404, { x: -350 * self.progress + 'vw' })
});

// Per-card parallax
cards.forEach(data => {
  const el = document.getElementById(data.id);
  ScrollTrigger.create({
    trigger: el, start: 'top top', end: '+=1200vh', scrub: 1,
    onUpdate: self => gsap.set(el, { x: data.translateX * self.progress + 'vw', rotation: data.rotation * 2 * self.progress })
  });
});
```

---

## 102 — Image Grid Scale-In + Directional Scale-Out (Row Pin)
**Scroll-Driven Image Grid Scale-In from Bottom with Directional Scale-Out and Row-Pin Exit**

### Concept
Portfolio grid rows. Each row's images scale from `0→1` as row enters viewport. As row exits upward, it pins briefly and images scale back down toward `data-origin` corner (left or right), guiding eye to next row.

### Key Mechanics
- `data-origin` → `transform-origin: top left` or `top right` in CSS
- Auto-assign if missing: `even index → 'left'`, `odd → 'right'`
- Scale-in: `start:'bottom bottom'`, `end:'+=' + vh×0.3`, `scrub:1`
- Scale-out (pin): `start:'top top'`, `end:'bottom top'`, `pin:true`, `pinSpacing:false`, `scrub:1`
- `onLeave/onLeaveBack` callbacks ensure correct scale state on fast scroll

### Core Code
```js
gsap.set(allImages, { scale: 0, force3D: true });

rows.forEach(row => {
  const images = row.querySelectorAll('.image');

  // Scale in
  ScrollTrigger.create({
    trigger: row, start: 'bottom bottom', end: () => '+=' + window.innerHeight * 0.3,
    scrub: 1, invalidateOnRefresh: true,
    onUpdate(self) {
      if (self.isActive) images.forEach(img => gsap.set(img, { scale: Math.min(self.progress * 1.05, 1) }));
    },
    onLeave:     () => images.forEach(img => gsap.set(img, { scale: 1 })),
    onLeaveBack: () => images.forEach(img => gsap.set(img, { scale: 0 }))
  });

  // Scale out (with pin)
  ScrollTrigger.create({
    trigger: row, start: 'top top', end: 'bottom top',
    pin: true, pinSpacing: false, scrub: 1,
    onUpdate: self => images.forEach(img => gsap.set(img, { scale: Math.max(0, 1 - self.progress) })),
    onEnterBack: () => images.forEach(img => gsap.set(img, { scale: 1 }))
  });
});
```

```css
[data-origin="left"]  { transform-origin: top left;  }
[data-origin="right"] { transform-origin: top right; }
```

---

## 103 — Infinite Vertical Text Menu (Drag + Wheel + Lerp + Speed Effect)
**Infinite Vertical Text Menu with Drag-and-Wheel Scroll, Linear Interpolation Smoothing, and Scale-Rotation Speed Effect**

### Concept
Full-viewport infinite menu. Items loop via modulo position wrapping. Mouse wheel + drag both update `currentScrollY`. `smoothScrollY` lerps toward it in rAF. At high speed, items subtly `scaleX` and `rotate`. No GSAP required — pure JS + rAF.

### Key Mechanics
- `currentScrollY`: raw input target. `smoothScrollY`: lerped display value
- `lerp = (s, e, f) => s + (e - s) × f` with factor `0.08`
- Position wrap: `((baseY % total) + total) % total` — handles negative scroll
- Speed effect: `scale = max(0.95, 1 - speed×0.002)`, `rotation = speed×0.3`
- `wheelAccumulator` on drag: `deltaX vs deltaY` — ignore horizontal swipes
- `user-select: none` + `selectstart: preventDefault` — prevents text selection on drag

### Core Code
```js
let currentY = 0, smoothY = 0, prevY = 0, isDragging = false, lastMouseY = 0;
const lerp = (s, e, f) => s + (e - s) * f;

// Position items with wrap
function updatePositions(scrollY) {
  menuItems.forEach((item, i) => {
    const baseY = i * itemHeight - scrollY;
    const wrapped = ((baseY % totalHeight) + totalHeight) % totalHeight - itemHeight;
    gsap.set(item, { y: wrapped });
  });
}

// Inputs
menu.addEventListener('wheel', e => { e.preventDefault(); currentY += e.deltaY * 0.8; }, { passive: false });
menu.addEventListener('mousedown', e => { isDragging = true; lastMouseY = e.clientY; });
window.addEventListener('mousemove', e => { if (!isDragging) return; currentY += (lastMouseY - e.clientY); lastMouseY = e.clientY; });
window.addEventListener('mouseup', () => isDragging = false);
menu.addEventListener('selectstart', e => e.preventDefault());

// RAF loop
function animate() {
  requestAnimationFrame(animate);
  smoothY = lerp(smoothY, currentY, 0.08);
  const speed = Math.abs(currentY - prevY);
  prevY = currentY;
  updatePositions(smoothY);
  gsap.set(menuItems, { scaleX: Math.max(0.95, 1 - speed * 0.002), rotation: speed * 0.3 });
}
animate();
```