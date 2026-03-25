# Pattern Catalog Part 8 — Patterns 104–118

Production-verified recipes. Copy-paste ready.
See earlier catalogs for patterns 01–103.

---

## 104 — Fake 3D Perspective Gallery + Z-Axis Loop + Click Fire
**Fake 3D Perspective Gallery with Z-Axis Infinite Loop and Click Fire Effect**

### Concept
Full-screen gallery simulating 3D using CSS `perspective:2000px` and `translateZ`. Blocks zoom toward viewer in an infinite loop via `stagger repeat:-1`. Clicking triggers a GIF fire effect at cursor and temporarily removes the clicked block. Custom cursor follows mouse in real time.

### Key Mechanics
- `perspective:2000px` on `.gallery`, `transform-style:preserve-3d` — shared 3D context
- `gsap.from(blocks, { scale:0, top:'50%', left:'50%', stagger:{ each:0.3, repeat:-1 } })` — infinite zoom loop
- Seamless loop formula: `duration / stagger ≈ totalBlocks` — last block finishes as first restarts
- `previousGif.remove()` before creating new GIF — prevents GIF pile-up
- `setTimeout(() => gif.src = '', 500)` — clears single-play GIF without canvas overhead
- Safer alternative to `display:none`: use `opacity:0 + pointer-events:none` — avoids breaking GSAP transforms

### Core Code
```js
// Custom cursor
document.body.addEventListener('mousemove', e => {
  gsap.to(cursor, { x: e.clientX - 30, y: e.clientY - 30, duration: 0.05 });
});

// Infinite 3D zoom loop
const blocks = document.querySelectorAll('.block');
gsap.from(blocks, {
  duration: 5, scale: 0, top: '50%', left: '50%',
  transform: 'translateZ(1750px) scale(1)',
  stagger: { each: 0.3, repeat: -1, repeatDelay: 0 },
  ease: 'none'
});

// Click fire effect
let previousGif = null;
blocks.forEach(block => {
  block.addEventListener('click', e => {
    if (previousGif) previousGif.remove();
    const gif = document.createElement('img');
    gif.src = '/fire.gif';
    gif.style.cssText = `position:absolute;left:${e.clientX}px;top:${e.clientY}px;transform:scale(2.5);pointer-events:none`;
    document.body.appendChild(gif);
    setTimeout(() => { gif.src = ''; }, 500);
    previousGif = gif;
    block.style.opacity = '0';
    block.style.pointerEvents = 'none';
    setTimeout(() => { block.style.opacity = '1'; block.style.pointerEvents = 'auto'; }, 5000);
  });
});
```

---

## 105 — Multi-Variant Hover Image Reveal (Directional Clip-Path)
**Multi-Variant Hover-Triggered Image Reveal with Directional Clip-Path Transition**

### Concept
Hovering list items triggers animated image previews sliding in from different directions per variant. Outgoing preview exits while incoming enters. Background crossfades. All previews generated dynamically from a data array.

### Key Mechanics
- 3 variants: `inset(0 100% 0 0)` (from right), `inset(100% 0 0 0)` (from top), `inset(0 0 0 100%)` (from left)
- All open to `inset(0%)` — same target, different entry direction
- `isHovering` + 200ms `setTimeout` on leave — prevents flicker between items
- `applyVariantStyles(slide, show)` centralizes all variant-specific animation logic
- Background crossfade: new `img` element layered on top, fade to opacity:1

### Core Code
```js
let activeSlide = null, isHovering = false;

const defaultClipPaths = {
  'variant-1': 'inset(0 100% 0 0)',
  'variant-2': 'inset(100% 0 0 0)',
  'variant-3': 'inset(0 0 0 100%)'
};

function applyVariantStyles(slide, show) {
  const v = [...slide.classList].find(c => c.startsWith('variant-'));
  const title = slide.querySelector('.title'), tags = slide.querySelector('.tags');
  const starts = { 'variant-1': {x:-50}, 'variant-2': {y:-30}, 'variant-3': {x:50} };
  if (show) {
    gsap.to(slide.querySelector('img'), { clipPath: 'inset(0%)', duration: 0.7, ease: 'power3.inOut' });
    gsap.to(title, { x: 0, y: 0, opacity: 1, duration: 0.5, delay: 0.05 });
    gsap.to(tags, { opacity: 1, duration: 0.4, delay: 0.1 });
  } else {
    gsap.set(slide.querySelector('img'), { clipPath: defaultClipPaths[v] });
    gsap.set(title, { ...starts[v], opacity: 0 });
    gsap.set(tags, { opacity: 0 });
  }
}

listItems.forEach((item, i) => {
  item.addEventListener('mouseenter', () => {
    isHovering = true;
    const newSlide = previews[i];
    if (activeSlide && activeSlide !== newSlide) applyVariantStyles(activeSlide, false);
    gsap.set(newSlide, { opacity: 1 });
    applyVariantStyles(newSlide, true);
    activeSlide = newSlide;
  });
  item.addEventListener('mouseleave', () => {
    isHovering = false;
    setTimeout(() => { if (!isHovering && activeSlide) gsap.to(activeSlide, { opacity: 0, duration: 0.3 }); }, 200);
  });
});
```

---

## 106 — Circular Card Deck Shuffle + Toss + Responsive Spread
**Circular Card Stack Reveal with Deck Shuffle Toss and Responsive Spread**

### Concept
8 intro cards animate into a circular formation via trig, then exit. 5 outro cards emerge from the same position, fan out, and spread to evenly-spaced viewport positions. Logo footer scales up from bottom. `CustomEase 'hop'` throughout.

### Key Mechanics
- Circle angle: `(i/total) × 2π - π/2` — starts at 12 o'clock position
- Card rotation: `angle × (180/π) + 90` — faces outward from center
- Spread positions: `maxLeft = -(vw/2 - cardWidth)`, evenly interpolated across 5 slots
- `rotateY:90` initial state on outro cards 1–4 — hidden via backface
- Logo: `scale:0.02` start (not 0) → `transform-origin:bottom center`
- Resize: `gsap.set()` (not `gsap.to`) for instant reposition without animation

### Core Code
```js
gsap.registerPlugin(CustomEase);
CustomEase.create('hop', 'M0,0 C0.29,0 0.53,0.1 0.72,0.26 0.86,0.38 1,1');

const radius = window.innerWidth < 768 ? 200 : 320;
const total = introCards.length;

introCards.forEach((card, i) => {
  const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
  gsap.set(card, { x: Math.cos(angle)*radius, y: Math.sin(angle)*radius, rotation: angle*(180/Math.PI)+90, scale: 0 });
});

// Spread calculation
function getSpreadPositions() {
  const cw = outroCards[0].offsetWidth + 20;
  const maxL = -(window.innerWidth / 2 - cw);
  return [maxL, maxL/2, 0, -maxL/2, -maxL];
}

const tl = gsap.timeline({ delay: 0.3 });
tl.to(introCards, { scale: 1, stagger: 0.08, duration: 0.6, ease: 'hop' })
  .set(outroCards, { opacity: 1 })
  .to(introCards, { scale: 0, stagger: 0.06, duration: 0.5 }, '+=0.3')
  .to(outroCards[0], { rotateY: 0, duration: 0.5, ease: 'power3.out' })
  .to(outroCards, { x: i => getSpreadPositions()[i], scale: 1, rotation: 0, duration: 0.8, stagger: 0.05, ease: 'hop' })
  .to(nav, { y: 0, duration: 0.8, ease: 'power3.out' }, '<');

window.addEventListener('resize', () => {
  const positions = getSpreadPositions();
  gsap.set(outroCards, { x: i => positions[i] });
});
```

---

## 107 — Slot-Machine Counter Preloader + Clip-Path Image Cascade
**Animated Counter Preloader with Clip-Path Hero Image Cascade Reveal**

### Concept
4-column rolling digit counter creates a slot-machine effect — each column animates at a different duration. Progress bar fills in two steps (30% then 100%). Hero images then cascade in via staggered clip-paths. Nav and header text enter last.

### Key Mechanics
- Digit column height: `itemHeight × totalChildren` — animate `y: -totalHeight`
- Digit-3 populated dynamically via JS (0-9 repeated) — avoids hardcoding
- Progress bar: two chained `onComplete` calls — `30% → 100% → revealPage()`
- Hero images: varied initial clip-path directions per image for visual richness
- `splitTextIntoSpans` — lightweight char stagger without SplitText plugin

### Core Code
```js
// Slot-machine digit animation
function animateDigit(digitEl, duration, delay = 0) {
  const h = digitEl.children[0].offsetHeight;
  gsap.to(digitEl, { y: -(h * digitEl.children.length), duration, delay, ease: 'power1.inOut' });
}

// Populate digit-3 dynamically
for (let i = 0; i < 20; i++) {
  const p = document.createElement('p');
  p.textContent = i % 10;
  digit3.appendChild(p);
}
digit3.appendChild(Object.assign(document.createElement('p'), { textContent: '0' }));

animateDigit(digit1, 2);
animateDigit(digit2, 2);
animateDigit(digit3, 2.5, 0.2);

// Progress bar chain
gsap.to(progressBar, { width: '30%', duration: 2,
  onComplete: () => gsap.to(progressBar, { width: '100%', opacity: 0, duration: 2,
    onComplete: () => {
      gsap.to(preloader, { opacity: 0, duration: 0.5 });
      gsap.to(heroImages, { clipPath: 'inset(0%)', stagger: 0.1, duration: 1 });
      gsap.from(heroSection, { scale: 1.1, duration: 2, ease: 'power2.out' });
      gsap.to(nav, { y: 0, duration: 1, delay: 0.3 });
      gsap.from(headerSpans, { y: '-100%', stagger: 0.05, duration: 0.8 });
    }
  })
});
```

---

## 108 — Random-Increment Counter + Polygon Clip Reveal + Dual Overlay
**Random-Increment Counter with Overlay Clip-Path and Letter Stagger Hero Reveal**

### Concept
`setInterval` counter with random increments (5–30) and a 2000ms ceiling — always completes. Hero section hidden as a polygon collapsed to a bottom line, reveals upward. Dual clip-path layers (hero + dark overlay) animate independently. Header letters stagger in.

### Key Mechanics
- `maxDuration:2000ms` ceiling ensures counter always completes regardless of random speed
- Hero initial: `polygon(0 100%, 100% 100%, 100% 100%, 0 100%)` — collapsed line at bottom
- Hero reveal: top corners move to `0%` — reveals upward
- Overlay collapse: `polygon(0 0, 100% 0, 100% 0, 0 0)` — collapses to line at top
- All post-counter animations in `onStart` of counter exit — perfectly synchronized

### Core Code
```js
let currentValue = 0;
const startTime = Date.now();
const intervalId = setInterval(() => {
  const elapsed = Date.now() - startTime;
  if (elapsed < 2000 && currentValue < 100) {
    currentValue = Math.min(100, currentValue + Math.floor(Math.random() * 26) + 5);
    counterEl.textContent = currentValue;
  } else {
    clearInterval(intervalId);
    counterEl.textContent = '100';
    revealLandingPage();
  }
}, 300);

function revealLandingPage() {
  gsap.to(counterEl, { y: -20, opacity: 0, duration: 0.5, ease: 'power3.out',
    onStart: () => {
      // Hero polygon reveal (bottom → top)
      gsap.to('.hero', { clipPath: 'polygon(0 0%, 100% 0%, 100% 100%, 0 100%)', duration: 2, ease: 'power4.out' });
      gsap.to('.hero', { scale: 1, x: '-50%', y: '-50%', duration: 2.25, ease: 'power4.out', delay: 0.25 });
      // Dark overlay collapses upward
      gsap.to('.overlay', { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)', duration: 1.5 });
      // Hero image zoom-out
      gsap.to('.hero img', { scale: 1, duration: 2.25 });
      // Letters stagger in
      gsap.from('.header span', { y: -100, stagger: 0.1, duration: 0.8, ease: 'power3.out' });
    }
  });
}
```

---

## 109 — Breathing Block Preloader + SplitText Lines + Clip Wipe
**Breathing Block Preloader with SplitText Line Reveal and Clip-Path Wipe**

### Concept
A square block "breathes" through 5 sequential scale stages with increasing easing power — creates organic anticipation. Loading lines and padded counter animate upward during loading. Block bursts to scale:2, preloader wipes upward, hero content slides in.

### Key Mechanics
- 5 stages: `0→0.05` (power1), `0.05→0.1` (power1.in), `0.1→0.4` (power2.out), `0.4→0.8` (power3.inOut), `0.8→2` (power4.in)
- Final scale:2 ensures corners covered on ultrawide screens
- `document.fonts.ready` before `SplitText` — prevents incorrect char dimensions
- Wipe overlap: `'<0.3'` — collapse starts 0.3s into final scale burst, hides the seam
- `padStart(2,'0')` on counter — professional `00–99` display

### Core Code
```js
await document.fonts.ready; // before splitting
const lines = new SplitText('.preloader-copy p', { type: 'lines', linesClass: 'line' }).lines;
gsap.set(lines, { y: '100%' });

const tl = gsap.timeline({ delay: 0.5 });
tl.to(lines, { y: '0%', stagger: 0.1, duration: 1, ease: 'power3.out' }, 1)
  .to(revealer, { scale: 0.05, duration: 0.5, ease: 'power1.out' }, '<')
  .to(revealer, { scale: 0.1,  duration: 0.4, ease: 'power1.in' })
  .to(revealer, { scale: 0.4,  duration: 0.6, ease: 'power2.out' })
  .to(revealer, { scale: 0.8,  duration: 0.8, ease: 'power3.inOut' })
  .to(revealer, { scale: 2,    duration: 0.5, ease: 'power4.in' })
  .to(preloader, { clipPath: 'inset(100% 0 0 0)', duration: 0.8, ease: 'power3.inOut' }, '<0.3')
  .to([nav, heroImage, heroContent], { y: 0, stagger: 0.1, duration: 1, ease: 'power3.out' }, '<');

// Padded random counter
function animateCounter(el, duration, delay) {
  let v = 0; const start = Date.now() + delay * 1000;
  const id = setInterval(() => {
    if (Date.now() < start) return;
    v = Math.min(99, v + Math.floor(Math.random() * 15) + 3);
    el.textContent = String(v).padStart(2, '0');
    if (Date.now() - start > duration * 1000) { clearInterval(id); el.textContent = '99'; }
  }, 300);
}
```

---

## 110 — GSAP Object Counter + Two-Phase Polygon Reveal + SplitText Cascade
**Counter-Driven Clip-Path Hero Reveal with Parallax Background and SplitText Cascade**

### Concept
GSAP tweens a JS object `{ value: 0 }` to 100 — smoother than `setInterval`. Hero background reveals in two phases: collapses to a center square (clip-path punch), then expands to full viewport. Background image scales `1.3→1.0` throughout. Characters and words cascade in after reveal.

### Key Mechanics
- `gsap.to(obj, { value:100, onUpdate: () => el.textContent = Math.round(obj.value) })` — 60fps, exact easing
- Phase 1 clip-path: `polygon(25% 25%, 75% 25%, 75% 75%, 25% 75%)` — center square
- Phase 2: `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)` — full viewport
- Absolute timeline positions (e.g., `4.5`, `6`, `7`) — easy to adjust pacing independently
- Counter element removed from DOM after exit — prevents interference with hero

### Core Code
```js
const counterObj = { value: 0 };

const tl = gsap.timeline();
// Counter phase
tl.to(counterObj, { value: 100, duration: 3, ease: 'power1.inOut',
  onUpdate: () => { counterH2.textContent = Math.round(counterObj.value); },
  onComplete: () => {
    const chars = new SplitText(counterH2, { type: 'chars' }).chars;
    gsap.to(chars, { x: -100, stagger: 0.05, delay: 1, onComplete: () => counterEl.remove() });
  }
})
.to(counterContainer, { scale: 1, duration: 3 }, '<')
.to(progressBar, { scaleX: 1, duration: 3 }, '<')

// Two-phase hero reveal
.to(heroBg, { clipPath: 'polygon(25% 25%, 75% 25%, 75% 75%, 25% 75%)', duration: 1.5, ease: 'power4.out' }, 4.5)
.to(heroBgImg, { scale: 1.15, duration: 1.5 }, '<')
.to(heroBg, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.5, ease: 'power3.inOut' }, 6)
.to(heroBgImg, { scale: 1.0, duration: 1.5 }, '<')

// Text cascade
.to('.character', { x: 0, stagger: 0.02, duration: 0.8, ease: 'power4.out' }, 7)
.to('.nav-links .word', { y: 0, stagger: 0.06, duration: 0.6 }, 7.5);
```

---

## 111 — SVG Mask Punch-Out Preloader + Button Clip-Path Reveal
**Progress-Bar Preloader with SVG Mask Punch-Out and Scaling Button Reveal**

### Concept
CSS `mask-composite:subtract` with a pill SVG creates a cutout window. Mask element scales 15× to take over the viewport — the hole expands explosively. Buttons scale in with `back.out` easing, icons reveal via `clip-path:circle(0%→50%)`.

### Key Mechanics
- `mask-image: url('pill.svg')` + `linear-gradient(black)` + `mask-composite:subtract` — pill punches hole in solid overlay
- Scale the mask element (not `mask-size`) — transform uses GPU, mask-size triggers paint
- Scale target: `15 × 120px pill = 1800px` coverage — adjust multiplier per pill size
- `mix-blend-mode:difference` on logo — automatic contrast over any background
- `document.fonts.ready` before SplitText
- `animateProgress()` returns a GSAP timeline, added via `tl.add()`

### Core Code
```js
// SVG mask punch-out
// CSS:
// .preloader-mask {
//   mask: url('pill.svg') no-repeat center, linear-gradient(black 0 100%);
//   mask-composite: subtract;
//   -webkit-mask-composite: source-out;
// }

tl.to('.preloader-mask', { scale: 15, duration: 1.2, ease: 'power4.in' })
  .to('.preloader', { opacity: 0, duration: 0.3 }, '<0.9')
  .to(heroImage, { scale: 1, duration: 1.5, ease: 'power3.out' }, '<0.2')
  // Buttons
  .to(buttons, { scale: 1, stagger: 0.1, duration: 0.6, ease: 'back.out(1.2)' })
  .to(buttonIcons, { clipPath: 'circle(50%)', stagger: 0.1, duration: 0.5 }, '<')
  .to(buttonLabels, { y: '0%', stagger: 0.05, duration: 0.5 }, '<');

// Randomized progress with 5 steps
function animateProgress() {
  const steps = [
    Math.random()*0.25, Math.random()*0.25+0.25,
    Math.random()*0.2+0.5, Math.random()*0.1+0.7, 0.85, 1.0
  ];
  const innerTl = gsap.timeline();
  steps.forEach((target, i) => {
    innerTl.to(progressBar, { scaleX: target, duration: 0.4 + i*0.15 });
  });
  return innerTl;
}
```

---

## 112 — Three-Column Layout + Header Letter Spread + Staggered Clip Reveal
**Three-Column Text Plate Layout with Staggered Clip-Path Reveal and Logo Letter Spread**

### Concept
Three columns (left flex:1, center fixed:300px, right flex:1). Header letters spread apart horizontally then return. Center image zooms in then expands to fill column. Side images and copy text reveal with stagger.

### Key Mechanics
- Letter spread: translate `.header-item:first-child { x:-100 }` + `:last-child { x:100 }`, then reverse
- Main image: `inset(50% 50%)` → `inset(0%)` — collapses to center, opens from center
- Copy mask: `overflow:hidden` on `.copy-wrapper`, child `p` starts at `y:50px` — no clip-path needed
- Side image clip: `inset(0 0 100% 0)` → `inset(0%)` — bottom-to-top reveal
- Single timeline with `'<'` overlaps — readable and synchronizable

### Core Code
```js
gsap.set(nav, { y: -100 });
gsap.set(letters, { yPercent: 100 });

const tl = gsap.timeline({ delay: 0.5 });
tl.to(letters, { yPercent: 0, stagger: 0.05, duration: 0.8, ease: 'power3.out' })
  // Spread letters apart
  .to(headerItems[0], { x: -80 }, '<')
  .to(headerItems[1], { x: 80 }, '<')
  // Main image opens from center
  .to(mainItemImg, { clipPath: 'inset(0%)', duration: 1 }, '<')
  // Letters return, scale up
  .to([headerItems[0], headerItems[1]], { x: 0 }, '+=0.2')
  .to(letters, { scale: 1, duration: 0.8, ease: 'power3.out' }, '<')
  // Main column expands
  .to(mainItem, { height: '100%', duration: 1 }, '<')
  .to(mainItemImg, { scale: 1, duration: 1.2 }, '<')
  .to(header, { y: '+=60' }, '<')
  // Side images cascade
  .to(sideImages, { clipPath: 'inset(0%)', stagger: 0.08, duration: 0.8 }, '<0.3')
  .to(copyTexts, { y: 0, stagger: 0.06, duration: 0.6 }, '<0.1')
  .to(nav, { y: 0, duration: 0.8, ease: 'power3.out' }, '<');
```

---

## 113 — Orbiting SVG TextPath Loader + Yoyo Pulse + Counter
**Orbiting SVG TextPath Loader with Yoyo Pulse Animation and Counter**

### Concept
8 concentric SVG text orbits pulse via `textLength` yoyo animation. Duration scales with radius — outer orbits slower. SVG rotates ±25° randomly for organic motion. GSAP object counter. Orbits fade out in staggered sequence before hero reveals.

### Key Mechanics
- SVG path syntax: `M {r} 0 A {r} {r} 0 0 1 -{r} 0 A {r} {r} 0 0 1 {r} 0` (repeat 3× for seamless wrap)
- Animate via `gsap.to(textPath, { attr: { textLength, startOffset } })` — SVG attrs, not CSS
- Offset correction: `-(delta/2) / pathLength * 100` — keeps text centered during stretch
- `yoyo:true, repeat:-1` — infinite breathe in/out
- Duration scaling: `lerp(1.5, 4, radius/maxRadius)` — natural parallax

### Core Code
```js
const orbitRadii = [450, 380, 310, 250, 200, 160, 120, 90];
const maxRadius = Math.max(...orbitRadii);

textPaths.forEach((tp, i) => {
  const radius = orbitRadii[i];
  const ratio = radius / maxRadius;
  const duration = 1.5 + ratio * 2.5; // lerp 1.5→4
  const pathLength = 2 * Math.PI * radius * 3; // 3× repeated arc
  const initialLength = parseFloat(tp.getAttribute('textLength'));
  const targetLength = targetTextLengths[i];
  const delta = targetLength - initialLength;
  const offsetCorrection = -(delta / 2) / pathLength * 100;
  const targetOffset = parseFloat(tp.getAttribute('startOffset')) + offsetCorrection;

  gsap.to(tp, {
    attr: { textLength: targetLength, startOffset: targetOffset + '%' },
    duration, delay: (textPaths.length - 1 - i) * 0.1, // reversed stagger: outermost first
    ease: 'power1.inOut', yoyo: true, repeat: -1
  });
});

// Random SVG rotation
function randomRotate() {
  gsap.to(svg, { rotation: (Math.random() > 0.5 ? 1 : -1) * 25, duration: 3,
    ease: 'power2.inOut', onComplete: randomRotate });
}
randomRotate();

// Object counter
const obj = { value: 0 };
gsap.to(obj, { value: 100, duration: 4, delay: 1, ease: 'power1.inOut',
  onUpdate: () => counterP.textContent = Math.round(obj.value),
  onComplete: startExit
});
```

---

## 114 — Cinematic Preloader + Logo Morph Reveal
**Cinematic Preloader Timeline with Logo Morphing Reveal**

### Concept
Highly choreographed preloader: progress bar (forward + reverse), stacked image reveals with zoom parallax, SplitText char enter/exit with alternating Y offsets, first+last chars preserved and slid to center, then entire logo shrinks to navbar. Preloader wipes upward.

### Key Mechanics
- Alternating char offsets: `gsap.set(chars, { yPercent: i => i % 2 === 0 ? 100 : -100 })`
- Center calc in `onStart`: `getBoundingClientRect()` at animation runtime — not before layout stable
- `overflow:visible` set programmatically on preserved char parents before horizontal slide
- `mix-blend-mode:difference` applied before logo scale — inverts color over hero background
- Image clip-path: `inset(100% 0 0 0)` → `inset(0%)` per image, `stagger:0.15s`

### Core Code
```js
const chars = new SplitText(header, { type: 'chars', charsClass: 'char' }).chars;
gsap.set(chars, { yPercent: i => i % 2 === 0 ? 100 : -100 });
const firstChar = chars[0], lastChar = chars[chars.length - 1];

const tl = gsap.timeline({ delay: 0.5 });
// Progress bar: fill then reverse
tl.to(progressBar, { scaleX: 1, duration: 1.5, transformOrigin: 'left center' })
  .to(progressBar, { scaleX: 0, duration: 1, transformOrigin: 'right center' })
  // Image reveals with zoom parallax
  .to(imageWrappers, { clipPath: 'inset(0%)', stagger: 0.15, duration: 0.8 }, '-=0.5')
  .to(images, { scale: 1, stagger: 0.15, duration: 1.2 }, '<')
  // Chars enter
  .to(chars, { yPercent: 0, stagger: 0.04, duration: 0.6, ease: 'power3.out' })
  // Exit: middle chars alternate out, preserve first/last
  .to(chars.filter((c,i) => i > 0 && i < chars.length-1), {
    yPercent: i => i % 2 === 0 ? 100 : -100, stagger: 0.03
  }, '+=0.5')
  // Center first/last chars
  .call(() => {
    [firstChar, lastChar].forEach(char => {
      char.parentElement.style.overflow = 'visible';
      const rect = char.getBoundingClientRect();
      const offset = window.innerWidth/2 - rect.left - rect.width/2;
      gsap.to(char, { x: offset, duration: 0.5, ease: 'power3.inOut' });
    });
    gsap.set(header, { mixBlendMode: 'difference' });
  })
  // Logo shrinks to navbar
  .to(header, { scale: 0.3, y: -80, duration: 0.8, ease: 'power3.inOut' })
  // Preloader wipes up
  .to(preloader, { clipPath: 'inset(100% 0 0 0)', duration: 0.8, ease: 'power3.inOut' })
  // Hero enter
  .to(heroLines, { yPercent: 0, stagger: 0.05, duration: 0.6 })
  .to(dividers, { scaleX: 1, stagger: 0.08, duration: 0.8, ease: 'power2.out' }, '<');
```

---

## 115 — Three.js Fluid Mouse Trail (Ping-Pong Texture Blend)
**Three.js Fluid Mouse Trail Shader Reveal with Dual-Texture Ping-Pong Blending**

### Concept
Cursor movement paints a fluid trail on a WebGL render target that acts as a mask — reveals second image beneath first. Two ping-pong render targets persist simulation state across frames. Fluid decays at 0.97×/frame. No GSAP needed.

### Key Mechanics
- Two `WebGLRenderTarget` (ping-pong): fluid sim reads prev target, writes to current, alternates each frame
- Fluid shader: decay prev × 0.97, if `isMoving` add intensity along cursor path via distance-to-line calc
- Display shader: `mix(topTexture, bottomTexture, fluidMask.r)` — cover-scale both textures in GLSL
- `type:THREE.FloatType` on render targets — preserves precision for 0.97 decay (integer types cause banding)
- `isMoving = false` after 50ms no movement — trail decays naturally
- Y-axis flip: `normalizedY = 1.0 - (clientY - rect.top) / rect.height`

### Core Code (Key Snippets)
```glsl
/* Fluid Fragment Shader */
uniform sampler2D uPreviousTexture;
uniform vec2 uCurrentMouse, uPreviousMouse, uResolution;
uniform float uDecay;
uniform bool uIsMoving;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec4 prev = texture2D(uPreviousTexture, uv) * uDecay;

  if (uIsMoving) {
    vec2 dir = uCurrentMouse - uPreviousMouse;
    float len = length(dir);
    if (len > 0.0) {
      vec2 norm = dir / len;
      vec2 toPixel = uv - uPreviousMouse;
      float proj = dot(toPixel, norm);
      float dist = length(toPixel - norm * clamp(proj, 0.0, len));
      prev.r += smoothstep(0.02, 0.0, dist) * 0.8;
    }
  }
  gl_FragColor = clamp(prev, 0.0, 1.0);
}
```

```js
// Ping-pong swap
function animate() {
  requestAnimationFrame(animate);
  if (Date.now() - lastMoveTime > 50) isMoving = false;

  const prev = pingPongTargets[currentTarget].texture;
  currentTarget = 1 - currentTarget;
  renderer.setRenderTarget(pingPongTargets[currentTarget]);
  trailMaterial.uniforms.uPreviousTexture.value = prev;
  trailMaterial.uniforms.uIsMoving.value = isMoving;
  renderer.render(simulationScene, camera);

  displayMaterial.uniforms.uFluidTexture.value = pingPongTargets[currentTarget].texture;
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
}
```

---

## 116 — Three.js Fractal Glass Shader + Mouse Parallax
**Three.js Fractal Glass Shader with Mouse Parallax Distortion on Full-Screen Image**

### Concept
GLSL fragment shader applies fractal stripe distortion to a full-screen image. `fract(uv.x × stripeCount)` looped N times creates refracting glass pane effect. Edges fade via `smoothstep`. Mouse parallax shifts UV via lerped position.

### Key Mechanics
- `OrthographicCamera(-1,1,1,-1)` + `PlaneGeometry(2,2)` — standard full-screen WebGL setup
- `CanvasTexture(domImg)` — simpler than `TextureLoader`, just check `img.complete`
- Cover-scale GLSL: `scale = max(screenW/texW, screenH/texH)`, adjust UV by scale ratio
- Lerp in `animate()` loop — smooth regardless of irregular `mousemove` firing rate
- `uLoopCount` as GLSL `int` — float loop bounds fail on some GPUs

### Core Code (GLSL)
```glsl
uniform sampler2D uTexture;
uniform vec2 uResolution, uTextureSize, uMouse;
uniform float uParallaxStrength, uDistortionStrength, uStripeCount;
uniform int uLoopCount;
varying vec2 vUv;

vec2 coverScale(vec2 uv) {
  vec2 s = uResolution / uTextureSize;
  float scale = max(s.x, s.y);
  return (uv - 0.5) / scale + 0.5;
}

vec2 displacement(vec2 uv) {
  return vec2(fract(uv.x * uStripeCount) - 0.5, 0.0) * uDistortionStrength;
}

vec2 fractalGlass(vec2 uv) {
  vec2 total = vec2(0.0);
  for (int i = 0; i < 8; i++) {
    if (i >= uLoopCount) break;
    total += displacement(uv + total);
  }
  return total / float(uLoopCount);
}

void main() {
  vec2 baseUv = coverScale(vUv);
  vec2 dist = fractalGlass(baseUv);
  float edge = smoothstep(0.0, 0.3, baseUv.x) * smoothstep(1.0, 0.7, baseUv.x);
  vec2 mouseOffset = (uMouse - 0.5) * uParallaxStrength * dist.x;
  gl_FragColor = texture2D(uTexture, baseUv + dist * edge + mouseOffset);
}
```

```js
const Config = { lerpFactor: 0.07, parallaxStrength: 0.15, distortionStrength: 0.12, stripeCount: 8.0, loopCount: 4 };
let currentMouse = { x: 0.5, y: 0.5 }, targetMouse = { x: 0.5, y: 0.5 };

window.addEventListener('mousemove', e => {
  targetMouse.x = e.clientX / window.innerWidth;
  targetMouse.y = 1 - e.clientY / window.innerHeight; // Y-flip
});

function animate() {
  requestAnimationFrame(animate);
  currentMouse.x += (targetMouse.x - currentMouse.x) * Config.lerpFactor;
  currentMouse.y += (targetMouse.y - currentMouse.y) * Config.lerpFactor;
  mat.uniforms.uMouse.value.set(currentMouse.x, currentMouse.y);
  renderer.render(scene, camera);
}
```

---

## 117 — Scroll-Driven Logo-to-3D Cube Morph (Dual-Phase)
**Scroll-Driven Logo-to-3D-Cube Morph with Dual-Phase Transition**

### Concept
Logo fades/blurs out as 6 CSS 3D cubes zoom in from deep z-space (`translateZ:-5000px → 0`). Phase 1 (0–50%): cubes converge. Phase 2 (50–100%): two cubes flip 180° revealing alternate faces. All via a single `lerp()` utility in `onUpdate`. External `cubesData.js` holds initial/final states.

### Key Mechanics
- `interpolate(start, end, p)` = `start + (end-start) × p` — used for every transform, filter, opacity
- Phase boundary: `Math.min(p / 0.5, 1)` clamps phase1 — prevents overshoot during phase 2
- Cube faces: 6 `divs` per cube with CSS face transforms (`translateZ:±75px`, `rotateY:90deg` etc.)
- `cubesData.js` module: `{ initial: {top, left, rotateX, rotateY, rotateZ, translateZ}, final: {...} }`
- Logo blur: `interpolate(0, 20, Math.min(p/0.05, 1))` — blurs in first 5% of scroll

### Core Code
```js
const lerp = (s, e, t) => s + (e - s) * t;

ScrollTrigger.create({
  trigger: stickySection, start: 'top top',
  end: () => '+=' + window.innerHeight * 4,
  pin: true, scrub: 1,
  onUpdate(self) {
    const p = self.progress;

    // Logo exit
    gsap.set(logo, { filter: `blur(${lerp(0, 20, Math.min(p/0.05, 1))}px)`, opacity: lerp(1, 0, Math.min((p-0.02)/0.03, 0)) });
    gsap.set(cubesWrapper, { opacity: lerp(0, 1, Math.min(p/0.01, 1)) });

    // Phase 1: cube zoom-in (0–50%)
    const ph1 = Math.min(p / 0.5, 1);
    cubes.forEach((cube, i) => {
      const { initial: ini, final: fin } = cubesData[i];
      cube.style.top = lerp(ini.top, fin.top, ph1) + '%';
      cube.style.left = lerp(ini.left, fin.left, ph1) + '%';
      cube.style.transform = `translate3d(-50%,-50%,0) translateZ(${lerp(ini.z, fin.z, ph1)}px) rotateX(${lerp(ini.rx, fin.rx, ph1)}deg) rotateY(${lerp(ini.ry, fin.ry, ph1)}deg)`;
    });

    // Phase 2: cube flips (50–100%)
    if (p > 0.5) {
      const ph2 = (p - 0.5) / 0.5;
      cubes[1].style.transform += ` rotateY(${lerp(0, 180, ph2)}deg)`;
      cubes[3].style.transform += ` rotateY(${lerp(0, -180, ph2)}deg)`;
    }
  }
});
```

---

## 118 — Linear-to-Circular Gallery Flip + Fake Counter Loader
**Linear-to-Circular Gallery Flip with Fake Counter Loader**

### Concept
30 image items slide in from below in a linear row. A fake counter runs to 100, then GSAP Flip transitions the entire set into a circular formation via `Flip.getState()` + `Flip.from()`. Items rotate to face outward during transition. No WebGL — proves CSS + GSAP Flip can do this.

### Key Mechanics
- `Flip.getState(items)` captures current positions before layout change
- `Flip.from(state, {...})` animates from captured state to new positions
- Circular position: `x = centerX + cos(angle×i) × radius - itemW/2`
- `stagger:-0.03` in Flip — near-simultaneous cascading (negative = last item starts first)
- `isCircularLayout` boolean — prevents re-triggering
- Items use `gsap.set()` (not CSS) for initial state — GSAP must track for Flip to work

### Core Code
```js
gsap.registerPlugin(Flip, CustomEase);
CustomEase.create('hop', 'M0,0 C0.5,0 0.5,1 1,1');

function setCircularLayout() {
  const count = items.length, radius = 200;
  const cx = container.offsetWidth/2, cy = container.offsetHeight/2;
  items.forEach((item, i) => {
    const angle = (i / count) * Math.PI * 2;
    gsap.set(item, {
      left: cx + Math.cos(angle) * radius - item.offsetWidth/2,
      top:  cy + Math.sin(angle) * radius - item.offsetHeight/2,
      rotation: angle * (180/Math.PI) + 90 // face outward
    });
  });
}

function animateToCircularLayout() {
  if (isCircularLayout) return;
  const state = Flip.getState(items);
  setCircularLayout();
  Flip.from(state, {
    duration: 2, ease: 'hop', stagger: -0.03,
    onUpdate: () => items.forEach(item => gsap.to(item, { rotation: '+=360', duration: 0.4 }))
  });
  isCircularLayout = true;
}

// Fake counter with maxDuration ceiling
let v = 0; const start = Date.now();
const id = setInterval(() => {
  if (Date.now() - start > 2000) { clearInterval(id); v = 100; }
  else v = Math.min(100, v + Math.floor(Math.random() * 26) + 5);
  loaderEl.textContent = v;
  if (v >= 100) { clearInterval(id); gsap.to(loaderEl, { y: -50, onComplete: animateToCircularLayout }); }
}, 300);
```