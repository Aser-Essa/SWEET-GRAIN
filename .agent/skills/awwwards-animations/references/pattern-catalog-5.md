# Pattern Catalog Part 5 — Patterns 60–74

Production-verified recipes. Copy-paste ready.
See pattern-catalog.md (01–15), pattern-catalog-2.md (16–30), pattern-catalog-3.md (31–45),
pattern-catalog-4.md (46–59) for earlier patterns.

---

## 60 — Canvas Triangle Grid Fill + Horizontal Cards

**Scroll-Synchronized Canvas Triangle Grid Fill Animation with Horizontal Sliding Cards**

### Concept

Sticky section with two stacked canvas elements (outline layer + fill layer) sandwiching horizontal cards via z-index. Triangles render as outlines initially, then fill with orange in randomized scatter order after 65% scroll progress. Canvas pans horizontally matching card movement.

### Key Mechanics

- Two canvases: `outline` (z-index behind cards), `fill` (z-index above cards)
- Canvas sized at `150%` viewport — prevents visible edges during horizontal pan
- `triangleStates` Map: key `'row-col'`, value `{ order, scale, row, col }` — `order` = position in Fisher-Yates shuffled array
- Fill triggers at `progress > 0.65`: `animProgress = (progress - 0.65) / 0.35`
- Per-triangle target: `order ≤ animProgress → scale→1`, else `scale→0`. Lerp at factor `0.05`
- `needsUpdate` flag stops rAF when all triangles converge
- `canvasExposition = -progress × (canvasWidth - viewportWidth)` — unified horizontal pan

### Core Code

```js
const TRIANGLE_SIZE = 150,
  LERP = 0.05;
const triangleStates = new Map();

function setCanvasSize(canvas, ctx) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * 1.5 * dpr;
  canvas.height = window.innerHeight * 1.5 * dpr;
  ctx.scale(dpr, dpr);
  canvas.style.width = window.innerWidth * 1.5 + "px";
  canvas.style.height = window.innerHeight * 1.5 + "px";
}

function initTriangles() {
  triangleStates.clear();
  const cols = Math.ceil(((window.innerWidth * 1.5) / TRIANGLE_SIZE) * 2);
  const rows = Math.ceil((window.innerHeight * 1.5) / TRIANGLE_SIZE);
  const positions = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      positions.push({ row: r, col: c, key: `${r}-${c}` });

  // Fisher-Yates shuffle
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  positions.forEach((p, i) =>
    triangleStates.set(p.key, {
      order: i / positions.length,
      scale: 0,
      row: p.row,
      col: p.col,
    }),
  );
}

function drawGrid(scrollProgress) {
  const W = window.innerWidth * 1.5,
    H = window.innerHeight * 1.5;
  outCtx.clearRect(0, 0, W, H);
  fillCtx.clearRect(0, 0, W, H);
  const animP = scrollProgress <= 0.65 ? 0 : (scrollProgress - 0.65) / 0.35;
  let needsUpdate = false;

  triangleStates.forEach((state) => {
    const target = state.order <= animP ? 1 : 0;
    const newScale = state.scale + (target - state.scale) * LERP;
    if (Math.abs(newScale - state.scale) > 0.001) {
      state.scale = newScale;
      needsUpdate = true;
    }

    const x = state.col * TRIANGLE_SIZE * 0.5 + canvasExposition;
    const y = state.row * TRIANGLE_SIZE;
    const isFlipped = (state.row + state.col) % 2 === 1;

    if (newScale < 0.1) drawOutline(outCtx, x, y, isFlipped);
    else drawFilled(fillCtx, x, y, newScale, isFlipped);
  });

  if (needsUpdate) requestAnimationFrame(() => drawGrid(scrollProgress));
}

ScrollTrigger.create({
  trigger: stickySection,
  start: "top top",
  end: () => "+=" + stickySection.offsetHeight,
  scrub: 1,
  onUpdate(self) {
    canvasExposition = -self.progress * (W - window.innerWidth);
    drawGrid(self.progress);
    gsap.set(cardsContainer, {
      x: -self.progress * (totalCardsW - window.innerWidth),
    });
  },
});
```

---

## 61 — SplitText Character Wave + Horizontal Container Slide

**Scroll-Driven SplitText Character Wave with Horizontal Container Slide and Alternating Stagger**

### Concept

Three full-screen title blocks. Each container slides in horizontally (alternating left/right direction). Characters are split and initialized with alternating Y offsets (even = above, odd = below). As scroll progresses, characters wave into baseline with staggered timing.

### Key Mechanics

- Middle title (index 1) slides from `+100%` (left entry); others from `-100%`
- Middle title: reverse char order for reversed stagger direction
- `staggerFactor = charTimeline / charCount` — distributes evenly
- `charStart = baseDelay + i × staggerFactor` → clamp 0→1 → `y = initY × (1 - charP)`
- `gsap.set()` inside `onUpdate` — **never `gsap.to()`**
- `start: 'top bottom'`, `end: 'top 10%'`, `scrub: true`

### Core Code

```js
const splits = [];
titleElements.forEach((el) => {
  splits.push(new SplitText(el, { type: "chars", charsClass: "character" }));
});

// Init Y per character
splits.forEach((split) =>
  split.chars.forEach((char, i) =>
    gsap.set(char, { y: i % 2 === 0 ? -60 : 60 }),
  ),
);

titleSections.forEach((section, sI) => {
  const container = section.querySelector(".title-container");
  const chars = splits[sI].chars;
  const isMiddle = sI === 1;
  const initialOffset = isMiddle ? 100 : -100;
  const orderedChars = isMiddle ? [...chars].reverse() : chars;
  gsap.set(container, { x: initialOffset + "%" });

  ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "top 10%",
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      gsap.set(container, { x: initialOffset * (1 - p) + "%" });

      const baseDelay = 0.05,
        charTimeline = 0.85;
      const staggerFactor = charTimeline / chars.length;
      orderedChars.forEach((char, i) => {
        const charStart = baseDelay + i * staggerFactor;
        const charEnd = charStart + staggerFactor;
        const charP = Math.max(
          0,
          Math.min(1, (p - charStart) / (charEnd - charStart)),
        );
        const initY = i % 2 === 0 ? -60 : 60;
        gsap.set(char, { y: initY * (1 - charP) });
      });
    },
  });
});
```

---

## 62 — Circular Arc Card Carousel + IO Counter

**Scroll-Driven Circular Arc Card Carousel with IntersectionObserver Synced Numeric Counter**

### Concept

Five cards orbit a circular arc (40% of full circle) as the user scrolls through a 7× viewport pin. `IntersectionObserver` at 50% threshold detects the active card and slides a stacked numeric counter to show the current position.

### Key Mechanics

- `arcAngle = Math.PI * 2 * 0.4`, `startAngle = -Math.PI/2 - arcAngle/2`
- Per card: `angle = startAngle + (i * arcAngle/(n-1)) + adjustedProgress`
- `rotation = angle × (180/π) + 90` — faces card outward
- `adjustedProgress = -(progress × totalTravel)` where `totalTravel = (n-1) × arcAngle`
- IO threshold `0.5`, counter slides by `-(index × 150px)`
- Two empty placeholder cards appended — allow last real card to reach center

### Core Code

```js
const stickyHeight = window.innerHeight * 7;
const arcAngle = Math.PI * 2 * 0.4;
const startAngle = -Math.PI / 2 - arcAngle / 2;

function positionCards(progress) {
  const radius = window.innerWidth < 900 ? 700 : 450;
  const totalTravel = (cards.length - 1) * arcAngle;
  const adjustedProgress = -(progress * totalTravel);
  cards.forEach((card, i) => {
    const angle =
      startAngle + (i * arcAngle) / (cards.length - 1) + adjustedProgress;
    gsap.set(card, {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rotation: (angle * 180) / Math.PI + 90,
    });
  });
}

ScrollTrigger.create({
  trigger: stepsSection,
  start: "top top",
  end: () => "+=" + stickyHeight,
  pin: true,
  scrub: 1,
  onUpdate: (self) => positionCards(self.progress),
});

// IO counter
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const idx = Array.from(cards).indexOf(entry.target);
      gsap.to(counterContainer, {
        y: -(150 + idx * 150),
        duration: 0.3,
        ease: "power1.out",
        overwrite: true,
      });
    });
  },
  { threshold: 0.5 },
);
cards.forEach((card) => observer.observe(card));
gsap.set(counterContainer, { y: -150 }); // show #1 initially
```

---

## 63 — Classic Pin Scale-Down Stack

**Classic Scroll-Pinned Image Scale-Down Stack with Hero Opacity Fade**

### Concept

Full-screen images pin one by one. Each scales from `1.0 → 0.5` revealing the next behind it. Hero headline fades over first 4 viewport heights. The most universally replicated Awwwards scroll pattern — elegant, reliable, proven.

### Key Mechanics

- `endScalePoint = 'top ' + (nextSection.getBoundingClientRect().top + window.scrollY) + 'px'`
- Last pin section end: `+= lastCard.offsetHeight / 2`
- `pinSpacing: false` — mandatory, no ghost space
- Separate `ScrollTrigger` for pin and scale — same trigger/end, independent control
- `scrub: 1` for weighted, physical feel

### Core Code

```js
const pinSections = gsap.utils.toArray(".pin");
const lastCard = document.querySelector(".card.scroll");

pinSections.forEach((section, i) => {
  const img = section.querySelector("img");
  const isLast = i === pinSections.length - 1;
  const nextSection = isLast ? lastCard : section.nextElementSibling;
  const endTop = nextSection.getBoundingClientRect().top + window.scrollY;
  const endScalePoint = isLast
    ? "top " + (endTop + lastCard.offsetHeight / 2) + "px"
    : "top " + endTop + "px";

  // Scale
  gsap.fromTo(
    img,
    { scale: 1 },
    {
      scale: 0.5,
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: endScalePoint,
        scrub: 1,
      },
    },
  );
  // Pin
  ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: endScalePoint,
    pin: true,
    pinSpacing: false,
    scrub: 1,
  });
});

// Hero fade
ScrollTrigger.create({
  trigger: document.body,
  start: "top top",
  end: "top " + 4 * window.innerHeight,
  scrub: 1,
  onUpdate: (self) => {
    heroH1.style.opacity = 1 - self.progress;
  },
});
```

---

## 64 — SVG Logo Mask Cinematic Reveal

**SVG Logo Mask Cinematic Reveal with Scroll-Driven Zoom, Background Transition, and Gradient Text Fade-In**

### Concept

Hero pins for 5× viewport height. SVG mask starts at `scale: 350` (logo fills viewport as a window), zooms out to reveal the logo shape. Background image counter-zooms, white overlay fades in, then gradient text reveals word by word.

### Key Mechanics

- SVG `<mask>`: full-screen white `<rect>` + logo `<path>` as cutout → applied to dark `<rect>`
- Path positioned via `getBoundingClientRect()` + `getBBox()` combination
- `overlayScale = initialScale × Math.pow(1 - normP, 2)` — exponential ease-out
- `transform-origin: 'center 15%'` on SVG overlay — biases zoom toward logo position
- Gradient text: `background-clip: text` + `linear-gradient` driven by `backgroundImage` in `gsap.set()`
- 5 phases from one `onUpdate`: logo fade, hero scale, overlay scale, white fade, gradient text

### Core Code

```js
// Path positioning
const containerRect = logoContainer.getBoundingClientRect();
const pathBBox = logoMaskPath.getBBox();
const scaleF = Math.min(
  containerRect.width / pathBBox.width,
  containerRect.height / pathBBox.height,
);
const offsetX =
  containerRect.left +
  (containerRect.width - pathBBox.width * scaleF) / 2 -
  pathBBox.x * scaleF;
const offsetY =
  containerRect.top +
  (containerRect.height - pathBBox.height * scaleF) / 2 -
  pathBBox.y * scaleF;
logoMaskPath.setAttribute(
  "transform",
  `translate(${offsetX},${offsetY}) scale(${scaleF})`,
);
gsap.set(overlayEl, { scale: 350, transformOrigin: "center 15%" });

// onUpdate
ScrollTrigger.create({
  trigger: heroSection,
  start: "top top",
  end: () => "+=" + 5 * window.innerHeight,
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const p = self.progress;

    // Phase 1: fade initial logo
    gsap.set([logoImg, scrollText], { opacity: p < 0.15 ? 1 - p / 0.15 : 0 });

    // Phase 2: hero zoom + overlay scale
    if (p <= 0.85) {
      const nP = p / 0.85;
      gsap.set(heroContainer, { scale: 1.5 - 0.5 * nP });
      gsap.set(overlayEl, { scale: Math.max(350 * Math.pow(1 - nP, 2), 1) });
    }

    // Phase 3: white overlay
    gsap.set(fadeOverlay, {
      opacity: Math.max(0, Math.min(1, (p - 0.25) / 0.4)),
    });

    // Phase 4+5: gradient text reveal
    if (p < 0.6) {
      gsap.set(headingText, { opacity: 0 });
      return;
    }
    const tp = (p - 0.6) / 0.25;
    const gradBottom = 240 - 240 * tp;
    gsap.set(headingText, {
      opacity: tp,
      scale: 1.25 - 0.25 * tp,
      backgroundImage: `linear-gradient(to top, var(--color-dark) ${gradBottom - 100}px, var(--color-accent) ${gradBottom}px)`,
    });
  },
});
```

---

## 65 — Horizontal Gallery + IO Title Swap + Parallax

**Scroll-Driven Horizontal Slide Gallery with IntersectionObserver Title Swap and Image Parallax**

### Concept

5 full-width slides arranged horizontally (500vw total). Vertical scroll converts to horizontal movement. IO detects active slide and animates title in/out. Per-slide image shifts opposite to slide movement (parallax depth).

### Key Mechanics

- `totalMove = slidesContainer.scrollWidth - sliderContainer.clientWidth`
- `slides.style.transform = 'translateX(-' + mainMove + 'px)'` — direct style, faster than `gsap.set`
- IO root: `sliderContainer` (not viewport) — measures visibility within horizontal slider
- Parallax: only current + next slide, `imgX = slideRelativeProgress × -80`
- Image `scale: 1.35` always — parallax headroom without visible gaps

### Core Code

```js
const stickyHeight = window.innerHeight * 6;
const totalMove = slidesContainer.scrollWidth - sliderContainer.clientWidth;
const slideWidth = sliderContainer.clientWidth;

// IO for titles
const observer = new IntersectionObserver(
  (entries) => {
    const allTitles = document.querySelectorAll(".slide h1");
    entries.forEach((entry) => {
      const idx = Array.from(slides).indexOf(entry.target);
      if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
        gsap.to(allTitles[idx], { y: 0, duration: 0.6, ease: "power2.out" });
        allTitles.forEach((t, i) => {
          if (i !== idx) gsap.to(t, { y: -200, duration: 0.4 });
        });
      }
    });
  },
  { root: sliderContainer, threshold: [0, 0.25] },
);
slides.forEach((slide) => observer.observe(slide));
gsap.set(document.querySelectorAll(".slide h1"), { y: 100 });

ScrollTrigger.create({
  trigger: stickySection,
  start: "top top",
  end: () => "+=" + stickyHeight,
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const mainMove = self.progress * totalMove;
    slidesContainer.style.transform = `translateX(-${mainMove}px)`;

    // Parallax on current + next slide only
    const ci = Math.floor(mainMove / slideWidth);
    const slideP = (mainMove % slideWidth) / slideWidth;
    slides.forEach((slide, i) => {
      const img = slide.querySelector("img");
      if (i === ci || i === ci + 1) {
        const relP = i === ci ? slideP : slideP - 1;
        gsap.set(img, { x: relP * -80, scale: 1.35 });
      } else {
        gsap.set(img, { x: 0, scale: 1.35 });
      }
    });
  },
});
```

---

## 66 — Sequential Clip-Path Image Reveal with Scale

**Scroll-Driven Sequential Clip-Path Image Reveal with Scale Zoom and Fixed Preview Stack**

### Concept

Fixed image preview stack centered in viewport. Sections have massive `150vh` margins — large trigger spacing. Each section's image reveals via `inset()` clip-path expand + inner image scale. Previous image collapses horizontally as next opens. ID-based section ↔ image linking.

### Key Mechanics

- Entry clip: `'inset(50% 30% 50% 30% round 0px)'` → `'inset(0% 0% 0% 0% round 0px)'`
- Exit clip: `'inset(50% 0% 50% 0% round 0px)'` (horizontal collapse)
- Image inner scale: `1 → 1.3` within `overflow:hidden`
- `start: 'top bottom'`, `end: 'top 30%'` for clip-path reveal
- `scrub: 1` on both clip-path and scale

### Core Code

```js
function animateClipPath(index) {
  const section = document.querySelector(`#section-${index + 1}`);
  const imageWrapper = document.querySelector(`#image-${index + 1}`);
  if (!section || !imageWrapper) return;

  // Exit previous image
  if (index > 0) {
    const prev = document.querySelector(`#image-${index}`);
    gsap.to(prev, {
      clipPath: "inset(50% 0% 50% 0% round 0px)",
      scrollTrigger: {
        trigger: section,
        start: "top bottom",
        end: "top 50%",
        scrub: 1,
      },
    });
  }

  // Reveal current image
  gsap.to(imageWrapper, {
    clipPath: "inset(0% 0% 0% 0% round 0px)",
    scrollTrigger: {
      trigger: section,
      start: "top bottom",
      end: "top 30%",
      scrub: 1,
    },
  });
}

function addImageScaleAnimation(sections) {
  sections.forEach((section, i) => {
    const img = document.querySelector(
      `#image-${section.id.replace("section-", "")} img`,
    );
    if (!img) return;
    gsap.fromTo(
      img,
      { scale: 1 },
      {
        scale: 1.3,
        scrollTrigger: {
          trigger: section,
          start: i === 0 ? "top 80%" : "top bottom",
          end: "bottom center",
          scrub: 1,
        },
      },
    );
  });
}
```

---

## 67 — Responsive Minimap Navigator (Click + Swipe + Wheel)

**Responsive Scroll-and-Click Minimap Navigator with Smooth Lerp and Touch Swipe Support**

### Concept

Minimap panel (vertical desktop / horizontal mobile) with a floating indicator. Users scroll, swipe, or click to navigate. Indicator overlap math detects active item. Preview image updates to match. Zero dependencies.

### Key Mechanics

- `dims` object abstracts `itemSize/containerSize/indicatorSize` for both orientations
- Overlap math: `overlap = min(indicatorEnd, itemEnd) - max(indicatorStart, itemStart)` — best overlap = active
- `clickMove` flag: `lerpFactor = clickMove ? 0.08 : 0.15`
- `maxTranslate = containerSize - indicatorSize`
- Active item: `opacity = 0.3` (70% dimmed); inactive: `opacity = 1`

### Core Code

```js
const lerp = (s, e, f) => s + (e - s) * f;
let currentT = 0,
  targetT = 0,
  clickMove = false;

function getItemUnderIndicator() {
  const start = currentT,
    end = currentT + dims.indicatorSize;
  let best = { index: 0, overlap: 0 };
  allImages.forEach((img, i) => {
    const itemStart = i * dims.itemSize,
      itemEnd = itemStart + dims.itemSize;
    const overlap = Math.min(end, itemEnd) - Math.max(start, itemStart);
    if (overlap > best.overlap) best = { index: i, overlap };
  });
  allImages.forEach(
    (img, i) => (img.style.opacity = i === best.index ? "0.3" : "1"),
  );
  return best.index;
}

function animate() {
  const lf = clickMove ? 0.08 : 0.15;
  currentT = lerp(currentT, targetT, lf);
  const axis = isHorizontal ? "X" : "Y";
  itemsContainer.style.transform = `translate${axis}(-${currentT}px)`;
  const active = getItemUnderIndicator();
  if (active !== currentImageIndex) {
    currentImageIndex = active;
    previewImg.src = miniItems[active].querySelector("img").src;
  }
  if (Math.abs(currentT - targetT) < 0.5) {
    currentT = targetT;
    clickMove = false;
  }
  requestAnimationFrame(animate);
}

// Wheel
container.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    targetT = Math.max(
      0,
      Math.min(
        maxTranslate,
        targetT + Math.max(-20, Math.min(20, e.deltaY * 0.5)),
      ),
    );
  },
  { passive: false },
);

// Click
miniItems.forEach((item, i) =>
  item.addEventListener("click", () => {
    clickMove = true;
    targetT = Math.max(
      0,
      Math.min(
        maxTranslate,
        i * dims.itemSize - dims.indicatorSize / 2 + dims.itemSize / 2,
      ),
    );
  }),
);
```

---

## 68 — CSS 3D Orbital Gallery + Mouse Parallax

**CSS 3D Rotating Image Gallery with Mouse-Driven Parallax and Scroll-Driven Orbital Rotation**

### Concept

~100 image items in a circular orbital layout via CSS 3D. `transformOrigin` with negative Z (`'50% 50% -600px'`) makes items orbit at radius 600px when rotated. Mouse tilts the whole gallery. Scroll rotates all items a full 360° over 1000vh. Hover scales item + updates preview image.

### Key Mechanics

- `transformOrigin: '50% 50% -' + RADIUS + 'px'` — key to circular orbit, no trig needed per frame
- Base angle: `(i / TOTAL) × 360`. Scroll adds: `progress × 360` offset
- Mouse tilt: `gsap.to(gallery, { rotateY: mx × 30, rotateX: my × -20, duration: 1.5 })` — lazy follow
- `scrub: 0.5` — slight momentum lag on orbital rotation
- Gallery `rotateX(25deg)` base tilt — cinematic looking-down angle

### Core Code

```js
const TOTAL = 100,
  RADIUS = 600;

// Generate items
for (let i = 0; i < TOTAL; i++) {
  const item = document.createElement("div");
  item.classList.add("item");
  item.innerHTML = `<img src="assets/image-${(i % 15) + 1}.jpg" />`;
  gallery.appendChild(item);
}

// Set orbital positions — transformOrigin is the magic
const items = gallery.querySelectorAll(".item");
items.forEach((item, i) => {
  gsap.set(item, {
    rotation: (i / TOTAL) * 360,
    transformOrigin: `50% 50% -${RADIUS}px`,
  });
});

// Mouse tilt — lazy follow
document.addEventListener("mousemove", (e) => {
  const mx = e.clientX / window.innerWidth - 0.5;
  const my = e.clientY / window.innerHeight - 0.5;
  gsap.to(gallery, {
    rotateY: mx * 30,
    rotateX: my * -20,
    duration: 1.5,
    ease: "power2.out",
  });
});

// Scroll orbit
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.create({
  trigger: document.body,
  start: "top top",
  end: "bottom bottom",
  scrub: 0.5,
  onUpdate(self) {
    items.forEach((item, i) => {
      gsap.set(item, { rotation: (i / TOTAL) * 360 + self.progress * 360 });
    });
  },
});

// Hover
items.forEach((item) => {
  item.addEventListener("mouseover", () => {
    gsap.to(item, { scale: 1.3, duration: 0.3, ease: "back.out(1.5)" });
    previewImg.src = item.querySelector("img").src;
  });
  item.addEventListener("mouseout", () =>
    gsap.to(item, { scale: 1, duration: 0.3, ease: "power2.out" }),
  );
});
```

---

## 69 — Three.js Infinite Mesh Distortion Slider

**Scroll-Velocity Mesh Distortion Infinite 3D Slider**

### Concept

Infinite Three.js slider where each `PlaneGeometry` mesh (32×16 subdivisions) bends based on scroll velocity. Distortion intensifies with speed and decays naturally. Velocity history buffer prevents jitter. Infinite loop via position wrapping.

### Key Mechanics

- `transformOrigin` with negative Z via GSAP: slides orbit at z-offset — same principle as pattern 68
- Store `mesh.userData.originalPositions` — distortion is non-cumulative (recomputed each frame from originals)
- `updateCurve(mesh, worldX, distortionFactor)`: per-vertex `z = maxCurv × sin(normDist × π)^3`
- Velocity history (5 frames): `avgVelocity` smooths distortion, prevents single-frame spikes
- `autoScrollSpeed × decayFactor` per frame — natural momentum after input stops
- `geometry.attributes.position.needsUpdate = true` after each vertex update

### Core Code

```js
function updateCurve(mesh, worldX, distortion) {
  const pos = mesh.geometry.attributes.position;
  const orig = mesh.userData.originalPositions;
  const maxCurv = 1.5 * distortion;
  const radius = window.innerWidth * 0.7;

  for (let i = 0; i < pos.count; i++) {
    const vx = orig[i * 3] + worldX;
    const normDist = Math.abs(vx) / radius;
    const zOffset =
      normDist < 1 ? maxCurv * Math.pow(Math.sin(normDist * Math.PI), 3) : 0;
    pos.setZ(i, orig[i * 3 + 2] + zOffset);
  }
  pos.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
}

function animate() {
  requestAnimationFrame(animate);
  if (isScrolling) {
    targetScroll += autoScrollSpeed;
    autoScrollSpeed *= 0.95;
  }
  currentScroll += (targetScroll - currentScroll) * 0.1;

  // Velocity history
  velocityHistory.push(currentScroll - prevScroll);
  if (velocityHistory.length > 5) velocityHistory.shift();
  const avgV =
    velocityHistory.reduce((a, b) => a + b, 0) / velocityHistory.length;
  prevScroll = currentScroll;

  targetDistortion = Math.min(Math.abs(avgV) * 0.015, 0.4);
  currentDistortion += (targetDistortion - currentDistortion) * 0.05;

  slides.forEach((mesh, i) => {
    let baseX = i * (slideWidth + gap) - currentScroll;
    // Infinite wrap
    if (baseX > totalWidth / 2) baseX -= totalWidth;
    if (baseX < -totalWidth / 2) baseX += totalWidth;
    mesh.position.x = baseX;
    if (Math.abs(baseX) < window.innerWidth * 1.5)
      updateCurve(mesh, baseX, currentDistortion);
  });
  renderer.render(scene, camera);
}
```

---

## 70 — Scroll Video Zoom + Mouse Parallax (Dual System)

**Scroll-Driven Video Container Zoom with Concurrent Parallax Mouse Tracking**

### Concept

Video container scales from 0.25 to 1 on scroll. Mouse adds horizontal parallax that inversely scales with zoom level (full sensitivity when small, zero when fully expanded). Font size animates in two phases. Single `animState` object — scroll writes to it, rAF reads from it.

### Key Mechanics

- `animState` object: unified store for both scroll and mouse state
- Mouse: `translateX = mouseCurrent × movementMultiplier × (1 - scale)` → zero when fullscreen
- Lock X at `scale >= 0.95` — prevents visible drift at near-fullscreen
- Two-phase font: `0–40%` shrinks `80→4px`, `40–100%` grows `4→20px`
- Mobile guard at top: `if (innerWidth < 900) return` — skip all setup
- Breakpoints array: `[{ maxWidth, translateY, multiplier }]` — declarative responsive tuning

### Core Code

```js
const animState = {
  scrollProgress: 0,
  currentTranslateY: initialY,
  scale: 0.25,
  fontSize: 80,
  mouseTarget: 0,
  mouseCurrent: 0,
};

// ScrollTrigger writes to state
gsap.timeline({
  scrollTrigger: {
    trigger: introSection,
    start: "top bottom",
    end: "top 10%",
    scrub: true,
    onUpdate(self) {
      animState.scrollProgress = self.progress;
      animState.currentTranslateY = gsap.utils.interpolate(
        initialY,
        0,
        self.progress,
      );
      animState.scale = gsap.utils.interpolate(0.25, 1, self.progress);
      // Two-phase font
      const p1 = Math.min(self.progress / 0.4, 1);
      animState.fontSize =
        p1 < 1 ? 80 - 76 * p1 : 4 + 16 * ((self.progress - 0.4) / 0.6);
    },
  },
});

// Mouse writes to state
document.addEventListener("mousemove", (e) => {
  animState.mouseTarget = (e.clientX / window.innerWidth - 0.5) * 2;
});

// rAF reads and applies state
function animate() {
  if (window.innerWidth < 900) {
    requestAnimationFrame(animate);
    return;
  }
  const { currentTranslateY, scale, mouseTarget, fontSize } = animState;
  animState.mouseCurrent += (mouseTarget - animState.mouseCurrent) * 0.08;
  const xAmount = movementMultiplier * (1 - scale);
  const translateX = scale < 0.95 ? animState.mouseCurrent * xAmount : 0;
  container.style.transform = `translateY(${currentTranslateY}px) translateX(${translateX}px) scale(${scale})`;
  titleParagraphs.forEach((p) => (p.style.fontSize = fontSize + "px"));
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
```

---

## 71 — Layered Mask Image Reveal + Word Reveal

**Scroll-Pinned Layered Mask Image Reveal with Staggered Depth Scaling and Word-by-Word Header Fade**

### Concept

Banner pins for 4× viewport height. Six mask image layers (PNG cutout) scale from staggered initial sizes (`0.4` → `0.4+n×0.08`) to `1`. Image container scales from `0` to `1`. Intro words slide outward. Header words fade in `0.7–0.9` progress. All from one `onUpdate`.

### Key Mechanics

- Layer initial scales: `0.4 + i × 0.08` — top layer smallest, creates depth
- `layerProgress = min(progress / 0.9, 1)` — all layers complete before animation end
- `layerScale = initScale + (1 - initScale) × layerProgress`
- CSS `mask-image: url(cutout.png)` + `mask-size: cover` on `.mask` layers
- Word stagger: `startDelay = (i/n) × 0.5`, `endDelay = startDelay + (1/n) × 0.8`

### Core Code

```js
// Init
maskLayers.forEach((layer, i) => gsap.set(layer, { scale: 0.4 + i * 0.08 }));
gsap.set(imageContainer, { scale: 0 });

ScrollTrigger.create({
  trigger: bannerSection,
  start: "top top",
  end: () => "+=" + window.innerHeight * 4,
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    gsap.set(imageContainer, { scale: p });

    // Mask layer staggered depth
    maskLayers.forEach((layer, i) => {
      const initScale = 0.4 + i * 0.08;
      const lp = Math.min(p / 0.9, 1);
      gsap.set(layer, { scale: initScale + (1 - initScale) * lp });
    });

    // Intro words slide out
    if (p <= 0.9) {
      const dist = (window.innerWidth / 2) * (p / 0.9);
      gsap.set(introTexts[0], { x: -dist });
      gsap.set(introTexts[1], { x: dist });
    }

    // Header word reveal (0.7–0.9)
    if (!splitWords) return;
    if (p < 0.7) {
      gsap.set(splitWords.words, { opacity: 0 });
      return;
    }
    if (p > 0.9) {
      gsap.set(splitWords.words, { opacity: 1 });
      return;
    }
    const hp = (p - 0.7) / 0.2;
    splitWords.words.forEach((word, i) => {
      const s = (i / splitWords.words.length) * 0.5;
      const e = s + (1 / splitWords.words.length) * 0.8;
      gsap.set(word, { opacity: Math.max(0, Math.min(1, (hp - s) / (e - s))) });
    });
  },
});
```

---

## 72 — Vertical Text Stretch + 3D Zoom Void Outro

**Scroll-Driven Vertical Text Stretch with 3D Zoom-Forward Outro and Word-by-Word Reveal**

### Concept

Three sections each stretch a single word to fill the viewport height (`scaleY = sectionHeight / headingHeight`). Third section adds a dramatic outro: text container zooms to `scale(10)`, background fades to transparent revealing a background image, text fades out, then final headline words appear.

### Key Mechanics

- `targetScale = sectionHeight / headingHeight` — recalculated on resize
- `transform-origin: center top` — stretches downward from fixed top edge
- Two `ScrollTrigger` per section 1+2: scale-in (`top bottom` → `top top`) + scale-out (`top top`, pin `+=100vh`)
- Section 3 outro uses `+=400vh` pin with 4 overlapping phases
- `pinSpacing: false` on short pins, `true` on long pin
- CSS variable `--color-dark` extracted via `getComputedStyle` for `rgba()` fade

### Core Code

```js
// Dynamic scale calculation
function calcTargetScales() {
  return sections.map(
    (s) => s.offsetHeight / s.querySelector("h1").offsetHeight,
  );
}

// Generic section setup (sections 1 & 2)
sections.slice(0, 2).forEach((section, i) => {
  const heading = section.querySelector("h1");
  const ts = () => calcTargetScales()[i];

  ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "top top",
    scrub: 1,
    onUpdate: (self) =>
      (heading.style.transform = `scaleY(${ts() * self.progress})`),
  });

  ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: "+=100vh",
    pin: true,
    pinSpacing: false,
    scrub: 1,
    onUpdate: (self) =>
      (heading.style.transform = `scaleY(${ts() * (1 - self.progress)})`),
  });
});

// Section 3 outro zoom
ScrollTrigger.create({
  trigger: section3,
  start: "top top",
  end: "+=400vh",
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    // Zoom
    textContainer3.style.transform =
      p <= 0.75 ? `scale(${1 + 9 * (p / 0.75)})` : "scale(10)";
    // Bg fade
    if (p <= 0.5) textContainer3.style.backgroundColor = darkColor;
    else if (p <= 0.75)
      textContainer3.style.backgroundColor = hexToRgba(
        darkColor,
        1 - (p - 0.5) / 0.25,
      );
    else textContainer3.style.backgroundColor = "transparent";
    // Text fade
    textContainer3.style.opacity =
      p < 0.5 ? 1 : p < 0.75 ? 1 - (p - 0.5) / 0.25 : 0;
    // Words (0.75–0.95)
    if (!splitWords) return;
    if (p < 0.75) {
      gsap.set(splitWords.words, { opacity: 0 });
      return;
    }
    const wp = (p - 0.75) / 0.2;
    splitWords.words.forEach((word, i) => {
      const s = i / splitWords.words.length,
        e = s + 1 / splitWords.words.length;
      gsap.set(word, { opacity: Math.max(0, Math.min(1, (wp - s) / (e - s))) });
    });
  },
});
```

---

## 73 — Sticky Cards with 3D Tilt Exit + Pseudo-Element Overlay

**Scroll-Driven Sticky Card Stack with 3D Tilt Exit and Pseudo-Element Fade-to-Black**

### Concept

CSS `position:sticky` cards. As next card arrives: current card moves up, pushes back on Z, rotates backward from `transform-origin: center bottom`, and fades to black via a `::after` pseudo-element. Two separate ScrollTrigger instances — one for 3D motion, one for overlay opacity.

### Key Mechanics

- Trigger element: **next card** (not current) — intuitive cause-and-effect timing
- `gsap.fromTo(inner, { y:0, z:0, rotateX:0 }, { y:'-10vh', z:-200, rotateX:-15 })`
- `pin: card` (current card) with `pinSpacing: false`
- CSS `--overlay-opacity` animated via `gsap.to(card, { '--overlay-opacity': 1 })`
- `::after` reads `opacity: var(--overlay-opacity)` — black veil without affecting card stacking
- Last card: skip (no next card to use as trigger)

### Core Code

```js
const cards = gsap.utils.toArray(".card");

cards.forEach((card, i) => {
  if (i === cards.length - 1) return; // skip last
  const nextCard = cards[i + 1];
  const inner = card.querySelector(".card-inner");

  // 3D exit + pin
  gsap.fromTo(
    inner,
    { y: 0, z: 0, rotateX: 0 },
    {
      y: "-10vh",
      z: -200,
      rotateX: -15,
      scrollTrigger: {
        trigger: nextCard,
        start: "top 85%",
        end: "top -75%",
        scrub: true,
        pin: card,
        pinSpacing: false,
      },
    },
  );

  // Overlay fade (separate, tighter range)
  gsap.to(card, {
    "--overlay-opacity": 1,
    scrollTrigger: {
      trigger: nextCard,
      start: "top 75%",
      end: "top 0%",
      scrub: true,
    },
  });
});
```

```css
.card {
  position: sticky;
  top: 0;
  perspective: 1000px;
}
.card-inner {
  transform-origin: center bottom;
  will-change: transform;
}
.card-inner::after {
  content: "";
  position: absolute;
  inset: 0;
  background: black;
  opacity: var(--overlay-opacity, 0);
  pointer-events: none;
  z-index: 10;
}
```

---

## 74 — Next.js Sticky Cards with Scale + Tilt + Overlay (useGSAP)

**Next.js Scroll-Pinned Card Stack with Scale, Alternating Tilt, and CSS Overlay Fade**

### Concept

React/Next.js version of pattern 73. Cards scale to 0.75, rotate alternating ±4°, and overlay fades — all from a single `onUpdate`. Data-driven from a STICKY_CARDS array. `useGSAP` with `scope: containerRef` for scoped, auto-cleaned-up animations.

### Key Mechanics

- `gsap.registerPlugin(ScrollTrigger)` at **module level** (not inside component)
- `useGSAP` with `scope: containerRef` — scoped selectors + auto-cleanup on unmount
- `rotateZ` sign: `i % 2 === 0 ? 1 : -1` — alternating tilt direction
- `pin: true`, `pinSpacing: false`, `endTrigger: cards[cards.length - 1]`, `end: 'bottom bottom'`
- CSS `--overlay-opacity` via `gsap.set(card, { '--overlay-opacity': ov })`
- `ReactLenis` at **root layout** level in Next.js App Router

### Core Code (Next.js)

```jsx
"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ReactLenis from "lenis/react";

gsap.registerPlugin(ScrollTrigger); // module level

export default function StickyCards() {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray(".sticky-card");
      const last = cards[cards.length - 1];

      // Pin all except last
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        ScrollTrigger.create({
          trigger: card,
          start: "top top",
          endTrigger: last,
          end: "bottom bottom",
          pin: true,
          pinSpacing: false,
        });
      });

      // Animate each card as next one enters
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        const nextCard = cards[i + 1];
        const rotDir = i % 2 === 0 ? 1 : -1;
        ScrollTrigger.create({
          trigger: nextCard,
          start: "bottom bottom",
          end: "top top",
          onUpdate(self) {
            const p = self.progress;
            gsap.set(card, {
              scale: 1 - 0.25 * p,
              rotateZ: rotDir * 4 * p,
              "--overlay-opacity": p,
            });
          },
        });
      });
    },
    { scope: containerRef },
  );

  return (
    <ReactLenis root>
      <div className="sticky-cards" ref={containerRef}>
        {STICKY_CARDS.map((card) => (
          <div className="sticky-card" key={card.index}>
            <div className="sticky-card-inner">
              <h1>{card.title}</h1>
              <img src={card.imagePath} alt={card.title} />
            </div>
          </div>
        ))}
      </div>
    </ReactLenis>
  );
}
```
