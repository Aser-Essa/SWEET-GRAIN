# Pattern Catalog Part 6 — Patterns 75–89

Production-verified recipes. Copy-paste ready.
See earlier catalogs for patterns 01–74.

---

## 75 — Hero Window Zoom + Sky Parallax
**Scroll-Pinned Hero Window Zoom with Sky Parallax and Deferred Copy Reveal**

### Concept
Hero pins for `+=300vh`. A window PNG frame scales `1→3×` in the first half of scroll. Sky image drifts upward (`skyHeight - viewportHeight` travel). Hero header scales + pushes forward in Z. Copy text slides up from below only in the final 25% of scroll. All from one `onUpdate`.

### Key Mechanics
- `skyMoveDistance = skyContainer.offsetHeight - window.innerHeight` — pre-calculated once
- Window scale: `p < 0.5 → interpolate(1, 3, p/0.5)`, else lock at 3
- Hero header: same scale as window + `z: p × 80` — shared 3D context via `perspective:1000px` on parent
- Copy reveal: `copyY = p < 0.75 ? 100 : interpolate(100, 0, (p-0.75)/0.25)`
- `pinSpacing:true` — required or outro collides with pinned hero

### Core Code
```js
const skyMoveDistance = skyContainer.offsetHeight - window.innerHeight;
gsap.set(heroCopy, { yPercent: 100 }); // initial state before scroll

ScrollTrigger.create({
  trigger: heroSection, start: 'top top', end: '+=300vh',
  pin: true, pinSpacing: true, scrub: true,
  onUpdate(self) {
    const p = self.progress;
    const windowScale = p < 0.5 ? gsap.utils.interpolate(1, 3, p / 0.5) : 3;

    gsap.set(windowContainer, { scale: windowScale });
    gsap.set(heroHeader, { scale: windowScale, z: p * 80 });
    gsap.set(skyContainer, { y: -(p * skyMoveDistance) });
    gsap.set(heroCopy, { yPercent: p < 0.75 ? 100 : gsap.utils.interpolate(100, 0, (p - 0.75) / 0.25) });
  }
});
```

---

## 76 — Infinite Clip-Path Carousel + Circular SVG + Magnetic Button
**Infinite Scroll-Driven Carousel with Clip-Path Transitions, Circular SVG Path, and Magnetic Link Button**

### Concept
Fullscreen infinite carousel navigated by scroll. Transitions use clip-path masks that open from top or bottom based on scroll direction. A circular SVG stroke loops continuously around a link button. A magnetic effect makes the button follow cursor proximity via `gsap.quickTo`.

### Key Mechanics
- `isAnimating` flag prevents overlapping transitions
- Slides created on-demand, max 3 in DOM at once, `cleanupSlides()` removes old
- Clip-path direction: down → `inset(100%→0% top)`, up → `inset(0% 100%→0% bottom)`
- SVG stroke: `strokeDashArray = path.getTotalLength()`, animate `strokeDashOffset` in repeat loop
- Magnetic: `const qx = gsap.quickTo(btn, 'x', {duration:0.6})` — persistent smooth target

### Core Code
```js
let isAnimating = false;

function animateSlideTransition(direction) {
  if (isAnimating) return; isAnimating = true;
  const clipStart = direction === 'up' ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)';
  gsap.set(nextSlide, { clipPath: clipStart, zIndex: 0 });

  gsap.timeline({ onComplete: () => { isAnimating = false; cleanupSlides(); } })
    .to(currentImg, { scale: 1.1, duration: 0.8 }, 0)
    .to(nextSlide, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.inOut' }, 0)
    .to(nextImg, { scale: 1, duration: 0.8 }, 0);
}

// SVG looping stroke
function animateCircle(path) {
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, rotate: -90 });
  gsap.timeline({ repeat: -1 })
    .to(path, { strokeDashoffset: 0, duration: 2, ease: 'none' })
    .to(path, { strokeDashoffset: -len, duration: 2, ease: 'none' });
}

// Magnetic button
const qx = gsap.quickTo(linkWrapper, 'x', { duration: 0.6, ease: 'power3' });
const qy = gsap.quickTo(linkWrapper, 'y', { duration: 0.6, ease: 'power3' });
linkWrapper.addEventListener('mousemove', e => {
  const rect = linkWrapper.getBoundingClientRect();
  qx((e.clientX - rect.left - rect.width / 2) * 0.3);
  qy((e.clientY - rect.top - rect.height / 2) * 0.3);
});
linkWrapper.addEventListener('mouseleave', () => { qx(0); qy(0); });
```

---

## 77 — MatterJS Physics Tag Cloud (Footer)
**MatterJS Physics-Simulated Draggable Tag Cloud with Scroll-Triggered Gravity Drop**

### Concept
HTML tag elements drop with physics when footer scrolls into view. Tags bounce off walls, collide with each other, and can be grabbed/thrown. All physics config in one object. DOM elements sync to physics body positions via rAF.

### Key Mechanics
- `config` object: `{ gravity, restitution, friction, frictionAir, density, wallThickness, constraintStiffness }`
- Walls: static `Bodies.rectangle` at bottom/left/right of container
- Tags start at random X, `y = -Math.random() * 500` — staggered drop timing
- **Remove default MatterJS mouse listeners**: `mouse.element.removeEventListener('mousewheel', mouse.mousewheel)` — prevents scroll hijacking
- Drag: set `inertia = Infinity` on start (stops spinning), restore on end
- Top wall added via `setTimeout(3000)` — prevents early bounce-back above viewport

### Core Code
```js
const config = { gravity: {x:0,y:1}, restitution:0.4, friction:0.1, frictionAir:0.02, density:0.002, wallThickness:50, constraintStiffness:0.2 };

function initPhysics(container) {
  const engine = Engine.create({ gravity: config.gravity });
  const rect = container.getBoundingClientRect();
  const wt = config.wallThickness;

  const walls = [
    Bodies.rectangle(rect.width/2, rect.height + wt/2, rect.width + wt*2, wt, {isStatic:true}),
    Bodies.rectangle(-wt/2, rect.height/2, wt, rect.height*2, {isStatic:true}),
    Bodies.rectangle(rect.width + wt/2, rect.height/2, wt, rect.height*2, {isStatic:true}),
  ];
  World.add(engine.world, walls);

  container.querySelectorAll('.object').forEach(el => {
    const body = Bodies.rectangle(
      Math.random() * (rect.width - el.offsetWidth) + el.offsetWidth/2,
      -Math.random() * 500 - el.offsetHeight,
      el.offsetWidth, el.offsetHeight,
      { restitution: config.restitution, friction: config.friction, frictionAir: config.frictionAir, density: config.density }
    );
    bodies.push({ body, element: el, width: el.offsetWidth, height: el.offsetHeight });
    World.add(engine.world, body);
  });

  // Remove scroll hijack
  const mouse = Mouse.create(container);
  mouse.element.removeEventListener('mousewheel', mouse.mousewheel);
  mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);
  const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: config.constraintStiffness } });
  World.add(engine.world, mc);

  // Delayed top wall
  setTimeout(() => World.add(engine.world, Bodies.rectangle(rect.width/2, -wt/2, rect.width*2, wt, {isStatic:true})), 3000);

  Runner.run(Runner.create(), engine);
  updatePositions();
}

function updatePositions() {
  bodies.forEach(({ body, element, width, height }) => {
    element.style.left = (body.position.x - width/2) + 'px';
    element.style.top  = (body.position.y - height/2) + 'px';
    element.style.transform = `rotate(${body.angle}rad)`;
  });
  requestAnimationFrame(updatePositions);
}
```

---

## 78 — Project Card Stagger Reveal (Opposing Rotation)
**Scroll-Triggered Project Card Stagger Reveal with Opposing Rotation**

### Concept
Data-driven portfolio grid. Each row has 2 cards — left rotates slightly negative, right positive. When row enters viewport, both animate up from `yPercent:150` and rotate to 0 with a slight stagger. Simple, reliable, highly effective.

### Key Mechanics
- Cards generated from data array with `modulo` cycling for 2× content length
- `overflow:hidden` on `.work` section — prevents off-screen cards extending page height
- `rotation: ±3deg` set before ScrollTrigger fires — no flash on load
- `start: 'top 60%'` — fires near center of screen, natural reading position
- No `scrub` — fires as one-shot animation for decisive, satisfying reveal

### Core Code
```js
// Generate rows from data
for (let i = 0; i < projects.length * 2; i += 2) {
  const row = document.createElement('div');
  row.className = 'row';
  row.appendChild(createWorkItem(projects[i % projects.length]));
  if (i + 1 < projects.length * 2) row.appendChild(createWorkItem(projects[(i+1) % projects.length]));
  workSection.appendChild(row);
}

// Init all cards off-screen
gsap.set(workSection.querySelectorAll('.work-item'), { yPercent: 150 });

// Per-row trigger
workSection.querySelectorAll('.row').forEach(row => {
  const cards = row.querySelectorAll('.work-item');
  if (cards[0]) gsap.set(cards[0], { rotation: -3, transformOrigin: 'center center' });
  if (cards[1]) gsap.set(cards[1], { rotation:  3, transformOrigin: 'center center' });

  ScrollTrigger.create({
    trigger: row, start: 'top 60%',
    onEnter: () => gsap.to(cards, { yPercent: 0, rotation: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08 })
  });
});
```

---

## 79 — Scroll-Pinned Column Phase Transitions + SplitText Line Swap
**Scroll-Pinned Multi-Column Phase Transition with Clip-Path Image Reveal and SplitText Line Swap**

### Concept
Sticky section pins for 5× viewport height. 4 columns animate through 3 phases from one `onUpdate`. `currentPhase` variable prevents re-triggering. Fully reversible — scrolling back exactly undoes each phase. Line-by-line SplitText swap in Phase 2.

### Key Mechanics
- `currentPhase` prevents re-triggering on every scroll frame — transition fires once per threshold crossing
- Phase 1 at `p > 0.25`, Phase 2 at `p > 0.5`. Reverse Phase 1 at `p < 0.25`, Reverse Phase 2 at `p < 0.5`
- Columns positioned absolutely — free movement without affecting layout
- `gsap.to()` (not `gsap.set`) for phase transitions — smooth even when triggered mid-scroll
- SplitText `overflow:hidden` on parent before splitting — required for line mask

### Core Code
```js
let currentPhase = 0;

// Phase logic in onUpdate
function forwardPhase1(p) {
  if (p > 0.25 && currentPhase === 0) {
    currentPhase = 1;
    gsap.to(col1, { opacity: 0, scale: 0.9, duration: 0.8 });
    gsap.to(col2, { x: 0, duration: 0.9, ease: 'power2.inOut' });
    gsap.to(col3, { y: 0, duration: 0.9, ease: 'power2.inOut' });
    gsap.to(col2HiddenImg, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.9 });
  }
}

function reversePhase1(p) {
  if (p < 0.25 && currentPhase > 0) {
    currentPhase = 0;
    gsap.to(col1, { opacity: 1, scale: 1, duration: 0.8 });
    gsap.to(col2, { x: '100%', duration: 0.9 });
    gsap.to(col3, { y: '100%', duration: 0.9 });
    gsap.to(col2HiddenImg, { clipPath: 'inset(100% 0 0 0)', scale: 1.2, duration: 0.9 });
  }
}

// Line animations
const animLineOut = lines => gsap.to(lines, { yPercent: -105, duration: 0.6, stagger: 0.04, ease: 'power2.in' });
const animLineIn  = lines => gsap.to(lines, { yPercent:    0, duration: 0.6, stagger: 0.04, ease: 'power2.out' });
```

---

## 80 — Single-Trigger 3D Card Stack Peel (Segment State Machine)
**Single-Trigger 3D Card Stack Peel with Segment-Based Progress State Machine**

### Concept
Absolutely positioned cards in a perspective container. One `ScrollTrigger` drives all cards via a three-state machine: **PAST** (exited, fixed at exit pose), **PRESENT** (actively peeling), **FUTURE** (advancing in stack). Future cards shift forward as present card peels, giving continuous depth.

### Key Mechanics
- `segmentSize = 1 / totalCards` — equal scroll fraction per card
- `activeIndex = Math.min(Math.floor(p / segmentSize), totalCards - 1)`
- Future card Y: `behind × stackOffset - segmentP × stackOffset` — subtraction = continuous advance
- `transform-origin: center bottom` — rotation lifts card from its base (physical peel)
- `perspective` on section parent, not on individual cards

### Core Code
```js
const segmentSize = 1 / cards.length;
const stackOffset = 12, scaleDecrement = 0.04;
const exitY = -120, exitRotation = -30;

// Initial stack
cards.forEach((card, i) => gsap.set(card, { xPercent: -50, yPercent: -50, y: i * stackOffset, scale: 1 - i * scaleDecrement }));

ScrollTrigger.create({
  trigger: stickySection, start: 'top top',
  end: () => '+=' + window.innerHeight * cards.length * 1.5,
  pin: true, pinSpacing: true, scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    const ai = Math.min(Math.floor(p / segmentSize), cards.length - 1);
    const segP = (p - ai * segmentSize) / segmentSize;

    cards.forEach((card, i) => {
      if (i < ai) {
        gsap.set(card, { y: exitY, rotateX: exitRotation, scale: 1 });
      } else if (i === ai) {
        gsap.set(card, {
          y: gsap.utils.interpolate(0, exitY, segP),
          rotateX: gsap.utils.interpolate(0, exitRotation, segP),
          scale: 1
        });
      } else {
        const behind = i - ai;
        gsap.set(card, {
          y: behind * stackOffset - segP * stackOffset, // advance toward front
          rotateX: 0,
          scale: 1 - behind * scaleDecrement + segP * scaleDecrement
        });
      }
    });
  }
});
```

---

## 81 — Text Fill Reveal + Multi-Header Collapse
**Scroll-Driven Text Fill Reveal with Multi-Header Horizontal Collapse and Vertical Pin Scale**

### Concept
Two effects: (1) headings with `::after` pseudo-element reveal white text fill via `--clip-progress` CSS variable as they scroll through viewport. (2) Three oversized SVG headers slide in from opposing directions, then collapse vertically and scale down together while pinned.

### Key Mechanics
- `--clip-progress`: `clip-path: inset(0 0 0 var(--clip-progress))` — fills from left as var goes 100%→0%
- `data-text` attribute set from `textContent` at init — `content: attr(data-text)` on `::after`
- Header slide-in: `(1 - progress) × window.innerWidth` — converges to 0
- Pin collapse phase 1 (0→0.5): top/bottom headers drift toward center `±30px`
- Pin collapse phase 2 (0.5→1): all three scale `1 → minScale` (0.3 desktop, 0.5 mobile)
- `pinSpacing:false` + manual `margin-top` on content below

### Core Code
```js
// Text fill via CSS var
document.querySelectorAll('.animate-text').forEach(el => {
  el.setAttribute('data-text', el.textContent);
  ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', scrub: true,
    onUpdate: self => el.style.setProperty('--clip-progress', (1 - self.progress) * 100 + '%')
  });
});

// Header slide-in
ScrollTrigger.create({ trigger: servicesSection, start: 'bottom bottom', end: 'top top', scrub: true,
  onUpdate(self) {
    const offset = (1 - self.progress) * window.innerWidth;
    gsap.set(headers[0], { x:  offset }); // enters from right
    gsap.set(headers[1], { x: -offset }); // enters from left
    gsap.set(headers[2], { x:  offset }); // enters from right
  }
});

// Pinned collapse
ScrollTrigger.create({ trigger: servicesSection, start: 'top top', end: '+=200vh',
  pin: true, pinSpacing: false, scrub: true,
  onUpdate(self) {
    const p = self.progress;
    if (p <= 0.5) {
      const ph1 = p / 0.5;
      gsap.set(headers[0], { y:  ph1 * 30 });
      gsap.set(headers[2], { y: -ph1 * 30 });
    } else {
      const minScale = window.innerWidth < 768 ? 0.5 : 0.3;
      gsap.set(headers, { scale: gsap.utils.interpolate(1, minScale, (p - 0.5) / 0.5) });
    }
  }
});
```

```css
.animate-text { position: relative; }
.animate-text::after {
  content: attr(data-text);
  position: absolute; inset: 0;
  color: white;
  clip-path: inset(0 0 0 var(--clip-progress, 100%));
}
```

---

## 82 — Scroll Slider + SplitText Lines + Side Index Markers + Progress Bar
**Scroll-Driven Image Slider with SplitText Line Reveal, Side Index Markers, and Vertical Progress Bar**

### Concept
Pinned slider cycling through images. Vertical progress bar fills with scroll. Side index markers stretch/shrink to indicate active slide. Each slide change triggers a SplitText line reveal. Images cross-fade with zoom-out scale. Data-driven from slides array.

### Key Mechanics
- `pinDistance = window.innerHeight × slides.length` — one viewport per slide
- Active slide: `Math.min(Math.floor(progress × slides.length), slides.length - 1)`
- `animateNewSlide`: append img at `scale:1.15, opacity:0`, animate to `scale:1, opacity:1`, remove if pool > 3
- `SplitText(h1, { type:'lines', mask:true })` — `mask:true` creates `overflow:hidden` per line automatically
- `currentSplit.revert()` before re-splitting — prevents stale instances
- Index markers: `scaleX:1` active, `scaleX:0` inactive, `transform-origin:'left center'`

### Core Code
```js
function animateNewSlide(index) {
  const img = document.createElement('img');
  img.src = slides[index].image;
  gsap.set(img, { scale: 1.15, opacity: 0, position: 'absolute', inset: 0 });
  sliderImages.appendChild(img);
  gsap.to(img, { scale: 1, opacity: 1, duration: 0.8 });
  const imgs = sliderImages.querySelectorAll('img');
  if (imgs.length > 3) imgs[0].remove();
  animateNewTitle(index);
  animateIndicators(index);
}

function animateNewTitle(index) {
  if (currentSplit) currentSplit.revert();
  sliderTitle.innerHTML = `<h1>${slides[index].title}</h1>`;
  currentSplit = new SplitText(sliderTitle.querySelector('h1'), { type: 'lines', mask: true });
  gsap.set(currentSplit.lines, { y: '100%' });
  gsap.to(currentSplit.lines, { y: '0%', duration: 0.7, stagger: 0.06, ease: 'power2.out' });
}

ScrollTrigger.create({
  trigger: '.slider', start: 'top top', end: '+=' + pinDistance,
  pin: true, pinSpacing: true, scrub: true,
  onUpdate(self) {
    gsap.set(progressBar, { scaleY: self.progress });
    const newIndex = Math.min(Math.floor(self.progress * slides.length), slides.length - 1);
    if (newIndex !== activeSlide) { activeSlide = newIndex; animateNewSlide(activeSlide); }
  }
});
```

---

## 83 — Word-by-Word Text Block Swap + Velocity Marquee
**Scroll-Driven Word-by-Word Text Block Transition with Velocity-Reactive Infinite Marquee**

### Concept
Three fixed text blocks transition word-by-word as user scrolls through 6× viewport container. Marquee at bottom accelerates with Lenis scroll velocity and decays naturally. Two phases from one `onUpdate`.

### Key Mechanics
- `getWordProgress(phaseP, wIdx, total)` — pure function for per-word animation window with `overlapCount`
- Phase 1 `p 0→0.5`: blocks 1→2. Phase 2 `p 0.5→1.0`: blocks 2→3
- Outgoing words: `yPercent = -progress × 100`. Incoming: `yPercent = (1 - progress) × 100`
- Marquee: `smoothVelocity += (targetVelocity - smoothVelocity) × 0.5` in `gsap.ticker`
- `targetVelocity × 0.9` decay per tick — exponential back to 0 in ~20 frames
- Marquee loop: duplicate items, reset at `-scrollWidth/2`

### Core Code
```js
const overlapCount = 0.5;

function getWordProgress(phaseP, wIdx, total) {
  const scale = Math.min(1 / (1 + overlapCount / total), 2);
  const start = (wIdx / total) * scale;
  const end = start + overlapCount * scale;
  if (phaseP <= start) return 0;
  if (phaseP >= end) return 1;
  return (phaseP - start) / (end - start);
}

function animateBlock(outWords, inWords, p) {
  outWords.forEach((w, i) => gsap.set(w, { yPercent: -getWordProgress(p, i, outWords.length) * 100 }));
  inWords.forEach((w, i) => gsap.set(w, { yPercent: (1 - getWordProgress(p, i, inWords.length)) * 100 }));
}

// Velocity marquee
let targetVelocity = 0, smoothVelocity = 0, marqueePos = 0;
lenis.on('scroll', () => { targetVelocity = Math.abs(lenis.velocity || 0) * 0.3; });
gsap.ticker.add(() => {
  smoothVelocity += (targetVelocity - smoothVelocity) * 0.5;
  marqueePos -= 1 + smoothVelocity * 9;
  if (marqueePos < -(marqueeTrack.scrollWidth / 2)) marqueePos = 0;
  gsap.set(marqueeTrack, { x: marqueePos });
  targetVelocity *= 0.9;
});
```

---

## 84 — 3D Image Scatter Gallery + Cover + Word Swap
**Scroll-Driven 3D Image Scatter Gallery with Directional Vector Explosion and SplitText Word Swap**

### Concept
15 gallery images start at `z:-2000, scale:0`, scatter outward in predefined direction vectors as scroll progresses. A cover image arrives at 70-100% progress. Intro words fade out (60-75%), outro words fade in (80-95%). All from one `onUpdate` with `15× viewport height` pin.

### Key Mechanics
- Direction vectors: 15 unique `{x, y}` pairs covering all quadrants — art-directable, not random
- Per-image stagger: `imageP = Math.min(Math.max((p - i×0.015) × 1.5, 0), 1)`
- `scatterMult`: `0.4` desktop, `0.7` mobile — proportional to viewport
- Cover window: `p > 0.7 → coverP = (p-0.7)/0.3`
- Word fade window per word: `0.05` progress units — tight stagger

### Core Code
```js
const directions = [
  {x:0.5,y:-0.3},{x:-0.6,y:0.2},{x:0.3,y:0.5},{x:-0.4,y:-0.4},
  {x:0.7,y:0.1},{x:-0.2,y:0.6},{x:0.4,y:-0.5},{x:-0.5,y:0.3},
  {x:0.2,y:0.7},{x:-0.7,y:-0.1},{x:0.6,y:0.4},{x:-0.3,y:-0.6},
  {x:0.1,y:-0.7},{x:-0.4,y:0.5},{x:0.5,y:0.2}
];

ScrollTrigger.create({
  trigger: '.spotlight', start: 'top top', end: '+=1500vh',
  pin: true, pinSpacing: true, scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    const W = window.innerWidth, H = window.innerHeight;
    const mult = W < 1000 ? 0.7 : 0.4;

    images.forEach((img, i) => {
      const imgP = Math.min(Math.max((p - i * 0.015) * 1.5, 0), 1);
      const dir = directions[i];
      gsap.set(img, { x: dir.x * W * mult * imgP, y: dir.y * H * mult * imgP,
        z: gsap.utils.interpolate(-2000, 200, imgP), scale: imgP });
    });

    if (p > 0.7) {
      const cP = Math.min((p - 0.7) / 0.3, 1);
      gsap.set(coverImg, { z: gsap.utils.interpolate(-2000, 0, cP), scale: cP });
    }
  }
});
```

---

## 85 — Hero Thumbnail Handoff + Parallax Column Grid
**Scroll-Pinned Hero Micro-Animation Chain with Scaling Thumbnail Handoff and Parallax Image Column Grid**

### Concept
Hero pins for 3.5× viewport height with 4 micro-animation phases: (1) heading slides up, (2) words fade in word-by-word, (3) words fade out via `gsap.to`, (4) image scales from fullscreen to 200×200 thumbnail with border-radius. Below, 4 image columns scroll with independent parallax.

### Key Mechanics
- `isHeroCopyHidden` boolean prevents `gsap.to` from firing 60× per frame at steady progress
- Image scale: `gsap.utils.interpolate(innerWidth, 200, lp)` and same for height — handles viewport units
- Border-radius: `interpolate(0, 16, lp)` — makes thumbnail feel like polished UI
- `pinSpacing:false` + `marginTop ≥ 350vh` on about section
- Column parallax: CSS initial `translateY(400/200px)`, ScrollTrigger `y:0` via `scrub:true`

### Core Code
```js
let isHeroCopyHidden = false;
const splitCopy = new SplitText(heroCopyH3, { type: 'words' });

ScrollTrigger.create({
  trigger: heroSection, start: 'top top', end: '+=350vh',
  pin: true, pinSpacing: false, scrub: 1,
  onUpdate(self) {
    const p = self.progress;

    // Phase 1: heading slides up
    gsap.set(heroHeader, { yPercent: -Math.min(p / 0.29, 1) * 100 });

    // Phase 2: words fade in (0.29–0.50)
    splitCopy.words.forEach((w, i) => {
      const start = 0.29 + (i / splitCopy.words.length) * 0.15;
      const op = p < start ? 0 : p > start + 0.06 ? 1 : (p - start) / 0.06;
      gsap.set(w, { opacity: op });
    });

    // Phase 3: words fade out (0.64) — one-shot via boolean
    if (p > 0.64 && !isHeroCopyHidden) { isHeroCopyHidden = true;  gsap.to(heroCopyH3, { opacity: 0, duration: 0.3 }); }
    if (p < 0.64 &&  isHeroCopyHidden) { isHeroCopyHidden = false; gsap.to(heroCopyH3, { opacity: 1, duration: 0.3 }); }

    // Phase 4: image thumbnail scale (0.71–1.0)
    if (p >= 0.71) {
      const lp = (p - 0.71) / 0.29;
      gsap.set(heroImage, {
        width: gsap.utils.interpolate(window.innerWidth, 200, lp),
        height: gsap.utils.interpolate(window.innerHeight, 200, lp),
        borderRadius: gsap.utils.interpolate(0, 16, lp)
      });
    }
  }
});

// Column parallax
[400, 200, 200, 400].forEach((travel, i) => {
  gsap.to(columns[i], { y: 0, scrollTrigger: { trigger: aboutSection, start: 'top bottom', end: 'bottom top', scrub: true } });
});
```

---

## 86 — Three.js GLSL Shader Distortion Slider + Snap
**Three.js GLSL Shader Distortion Slider with Scroll-Driven Transitions and Intelligent Snap-to-Slide**

### Concept
Three.js plane with custom GLSL shader. Vertex shader bends plane via `sin` based on scroll intensity. Fragment shader blends two textures using scroll position + `vUv.y`. Snaps to nearest slide when scrolling stops. All in `slides.js` / `shaders.js` modules.

### Key Mechanics
- Vertex: `pos.z += sin(pos.x × 3.14) × uScrollIntensity × 0.3`
- Fragment: `blend = smoothstep(0.0, 1.0, (uScrollPosition - vUv.y) × 5.0 + 0.5)`
- Snap: `isStable → targetScrollPosition = Math.round(targetScrollPosition)` → snaps to integer slide
- `currentScrollPosition += (target - current) × 0.06` — lerp prevents snap jump
- Plane dimensions: `tan(fov/2 × π/180) × cameraZ × 2` — fills viewport exactly
- Intensity decay: `targetScrollIntensity × 0.95` per frame

### Core Code (Shaders)
```glsl
/* Vertex Shader */
varying vec2 vUv;
uniform float uScrollIntensity;
void main() {
  vUv = uv;
  vec3 pos = position;
  pos.z += sin(pos.x * 3.14) * uScrollIntensity * 0.3;
  pos.z += sin(pos.y * 3.14) * uScrollIntensity * 0.15;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

/* Fragment Shader */
varying vec2 vUv;
uniform sampler2D uCurrentTexture;
uniform sampler2D uNextTexture;
uniform float uScrollPosition;
void main() {
  vec4 current = texture2D(uCurrentTexture, vUv);
  vec4 next    = texture2D(uNextTexture,    vUv);
  float blend  = smoothstep(0.0, 1.0, (uScrollPosition - vUv.y) * 5.0 + 0.5);
  gl_FragColor = mix(current, next, clamp(blend, 0.0, 1.0));
}
```

```js
// Snap to nearest slide
function snapToNearest() {
  if (isSnapping) return;
  isSnapping = true;
  targetScrollPosition = Math.round(currentScrollPosition);
  const idx = ((Math.round(currentScrollPosition) % slides.length) + slides.length) % slides.length;
  updateTitle(slides[idx]);
}
```

---

## 87 — Next.js Tactical Field-View: SVG Mask + Grid + Markers
**Next.js Scroll-Driven Tactical Field-View with SVG Mask Scale, Saturation Phase, Grid Overlay, and Location Markers**

### Concept
Next.js hero pins for content height. Background image parallaxes. A field-view SVG mask scales down to reveal an "analytical mode" — desaturating image, fading in a grid overlay, and revealing two staggered location markers. Reverses on second half of scroll. Custom quadratic ease function.

### Key Mechanics
- `ease(t) = t < 0.5 ? 2t² : -1 + (4-2t)t` — smooth in-out, pure JS (no GSAP string needed)
- CSS `mask-image: url(mask.svg)` + `mask-size: cover` — SVG mask via CSS, no Three.js
- Analytical phase `0.3→0.6` entry, `0.6→0.9` exit — centered in scroll timeline
- Markers staggered: Marker 2 appears `0.04` progress after Marker 1
- `scrub: 0.5` — slight lag for controlled multi-phase feel

### Core Code (Next.js)
```jsx
const ease = t => t < 0.5 ? 2*t*t : -1 + (4 - 2*t) * t;

useGSAP(() => {
  ScrollTrigger.create({
    trigger: heroRef.current, start: 'top top',
    end: () => `+=${contentDist + viewportHeight}`,
    pin: true, pinSpacing: true, scrub: 0.5,
    onUpdate(self) {
      const p = self.progress;
      progressBarRef.current?.style.setProperty('--progress', p);
      gsap.set(heroContentRef.current, { y: -(p * contentDist) });

      // Analytical phase
      const inAnalytical  = p >= 0.3 && p <= 0.6;
      const outAnalytical = p > 0.6  && p <= 0.9;
      const maskScale = inAnalytical ? 1 - ease((p-0.3)/0.3) * 0.75
        : outAnalytical ? 0.25 + ease((p-0.6)/0.3) * 0.75 : p < 0.3 ? 1 : 1;
      gsap.set(heroMaskRef.current, { scale: maskScale });

      // Saturation
      const sat = inAnalytical ? 100 - ease((p-0.3)/0.3) * 100
        : outAnalytical ? ease((p-0.6)/0.3) * 100 : p < 0.3 ? 100 : 100;
      imageEl.style.filter = `saturate(${sat}%)`;

      // Markers (staggered)
      const m1 = p>=0.38&&p<=0.52 ? (p-0.38)/0.14 : p>0.62 ? Math.max(0,1-(p-0.62)/0.1) : p>0.52 ? 1 : 0;
      const m2 = p>=0.42&&p<=0.56 ? (p-0.42)/0.14 : p>0.65 ? Math.max(0,1-(p-0.65)/0.1) : p>0.56 ? 1 : 0;
      gsap.set(marker1Ref.current, { opacity: m1 });
      gsap.set(marker2Ref.current, { opacity: m2 });
    }
  });
}, { scope: containerRef });
```

---

## 88 — Parallax Footer Reveal + Three.js 3D Model
**Scroll-Driven Parallax Footer Reveal with Three.js 3D Model and Mouse-Responsive Ambient Rotation**

### Concept
Footer container starts `translateY(-60px)` and reveals as user reaches page bottom. Inside, a Three.js GLTF model advances in Z-depth on scroll and responds to mouse with smooth inertial rotation. Two inputs (scroll + mouse) combine in the rAF loop.

### Key Mechanics
- Footer `position:relative` — inner container `position:absolute, inset:0` with initial Y offset
- `model.userData.baseDepth` / `baseRotX` written by ScrollTrigger, read by `animate()` loop
- Mouse rotation: `model.rotation.y += (mouseX × 0.5 - model.rotation.y) × 0.05`
- Inertia factor `0.05` — model has genuine weight, follows at its own pace
- `Box3.getCenter()` — centers model regardless of original pivot point
- `scale.setScalar(2 / maxDim)` — normalizes any model to standard size

### Core Code
```js
// Scroll drives base pose (written to userData)
ScrollTrigger.create({
  trigger: footer, start: 'bottom bottom', end: '+=200',
  scrub: 1,
  onUpdate(self) {
    gsap.set(footerContainer, { y: gsap.utils.interpolate(-60, 0, self.progress) });
    if (model) {
      model.userData.baseDepth = gsap.utils.interpolate(-1, 0, self.progress);
      model.userData.baseRotX  = gsap.utils.interpolate(0.3, 0, self.progress);
    }
  }
});

// Mouse tracks in real-time
const mouse = { x: 0, y: 0 };
window.addEventListener('mousemove', e => {
  mouse.x =  (e.clientX / innerWidth  - 0.5);
  mouse.y = -(e.clientY / innerHeight - 0.5);
});

// rAF loop combines both inputs
function animate() {
  requestAnimationFrame(animate);
  if (model) {
    model.rotation.y += (mouse.x * 0.5         + (model.userData.baseDepth || 0) - model.rotation.y) * 0.05;
    model.rotation.x += (mouse.y * 0.3         + (model.userData.baseRotX  || 0) - model.rotation.x) * 0.05;
    model.position.z += ((model.userData.baseDepth || 0) - model.position.z) * 0.05;
  }
  renderer.render(scene, camera);
}
```

---

## 89 — Three.js Product Scroll Timeline (Shader + Model + Tooltips)
**Three.js Product Scroll Timeline with Rotating 3D Model, Marquee Headers, Circular Mask, and SplitText Tooltip Reveals**

### Concept
Pinned product section (10× viewport). Five animations choreographed from one `onUpdate`: (1) character marquee header exits left, (2) circular clip-path expands, (3) second header slides through, (4) tooltip dividers expand, (5) tooltip content reveals. 3D model spins proportionally to scroll.

### Key Mechanics
- Character marquee header: `xPercent = -100 × headerProgress` (0.05→0.35)
- Circular mask: `clipPath: 'circle(${maskP × 150}% at 50% 50%)'` (0.20→0.30) — 150% covers all corners
- Header 2 traverse: `xPercent` from `-100 → -200` — enters right, exits left
- Tooltip dividers: `scaleX: 0 → 1` with opposing `transform-origin` (first: right, second: left)
- Model rotation: `delta = targetRot - currentRot; model.rotateOnAxis(yAxis, delta)` — tracks correctly on reverse

### Core Code
```js
// Model rotation via delta tracking
let currentRotation = 0;
const yAxis = new THREE.Vector3(0, 1, 0);

function rotateModel(p) {
  if (!model || p < 0.05) return;
  const rp = (p - 0.05) / 0.95;
  const target = rp * 4 * Math.PI * 2; // 4 full rotations
  const step = target - currentRotation;
  model.rotateOnAxis(yAxis, step);
  currentRotation = target;
}

// Per-phase functions
const phases = {
  header1Exit:  p => { if (p < 0.05 || p > 0.35) return; gsap.set(header1, { xPercent: -(p-0.05)/0.30 * 100 }); },
  circMask:     p => { const s = p < 0.20 ? '0%' : p > 0.30 ? '150%' : (p-0.20)/0.10 * 150 + '%'; gsap.set(mask, { clipPath: `circle(${s} at 50% 50%)` }); },
  header2Slide: p => { if (p < 0.15 || p > 0.50) return; gsap.set(header2, { xPercent: gsap.utils.interpolate(-100, -200, (p-0.15)/0.35) }); },
  dividers:     p => { if (p < 0.45 || p > 0.65) return; gsap.set([div1, div2], { scaleX: (p-0.45)/0.20 }); },
  tooltips:     p => tooltipGroups.forEach(g => {
    const active = p >= g.triggerAt;
    gsap.to(g.lines, { yPercent: active ? 0 : 125, duration: 0.4, stagger: 0.04 });
  })
};

ScrollTrigger.create({
  trigger: productSection, start: 'top top', end: '+=1000vh',
  pin: true, pinSpacing: true, scrub: true,
  onUpdate: self => Object.values(phases).forEach(fn => fn(self.progress))
});
```