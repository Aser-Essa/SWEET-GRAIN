# Pattern Catalog Part 9 — Patterns 119–132

Production-verified recipes. Copy-paste ready.
See earlier catalogs for patterns 01–118.

---

## 119 — Awwwards-Style: Image-in-Text + Cursor + Nav Image Previews

**Awwwards-Style Hero Remake with Image-Masked Text and Signature Interaction Details**

### Concept

Three signature Awwwards interactions in one page: (1) hero headline with a background image showing through letterforms via `background-clip:text`, (2) smooth custom cursor with `quickTo` and `mix-blend-mode:difference`, (3) nav links revealing directional image previews that follow the cursor.

### Key Mechanics

- `background-clip:text` + `-webkit-text-fill-color:transparent` — image through text, no canvas
- `quickTo` for cursor: never create `gsap.to()` inside `mousemove` — reuse the same setter function
- Nav preview: `data-image` attribute on each `<a>` stores image src — keeps JS generic
- Preview clip-path: `inset(100% 0% 0% 0%)` → `inset(0%)` — wipe from top down
- Cursor `mix-blend-mode:difference` with white fill — auto-inverts over any background

### Core Code

```js
gsap.registerPlugin(CustomEase);
CustomEase.create("hop", "M0,0 C0.29,0 0.53,0.1 0.72,0.26 0.86,0.38 1,1");

// Cursor with quickTo
const xTo = gsap.quickTo(".cursor", "x", { duration: 0.3, ease: "power3" });
const yTo = gsap.quickTo(".cursor", "y", { duration: 0.3, ease: "power3" });
window.addEventListener("mousemove", (e) => {
  xTo(e.clientX);
  yTo(e.clientY);
});

// Cursor scale on interactive elements
document.querySelectorAll("a, button").forEach((el) => {
  el.addEventListener("mouseenter", () => cursor.classList.add("hovered"));
  el.addEventListener("mouseleave", () => cursor.classList.remove("hovered"));
});

// Nav image previews
const previewContainer = document.querySelector(".image-preview-container");
const previewImg = previewContainer.querySelector("img");
const prevX = gsap.quickTo(previewContainer, "x", {
  duration: 0.6,
  ease: "power3",
});
const prevY = gsap.quickTo(previewContainer, "y", {
  duration: 0.6,
  ease: "power3",
});
window.addEventListener("mousemove", (e) => {
  prevX(e.clientX + 20);
  prevY(e.clientY - 60);
});

navLinks.forEach((link) => {
  link.addEventListener("mouseenter", () => {
    previewImg.src = link.dataset.image;
    gsap.to(previewContainer, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 0.5,
      ease: "hop",
    });
  });
  link.addEventListener("mouseleave", () => {
    gsap.to(previewContainer, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.4,
    });
  });
});

// Page load: dark overlay collapses upward
gsap.to(".overlay", {
  clipPath: "inset(0% 0% 100% 0%)",
  duration: 1.0,
  ease: "power3.inOut",
});
```

```css
h1.image-in-text {
  background-image: url("hero.jpg");
  background-size: cover;
  background-position: center;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
}
.cursor {
  position: fixed;
  pointer-events: none;
  mix-blend-mode: difference;
}
.cursor.hovered {
  transform: translate(-50%, -50%) scale(4);
  background: white;
}
```

---

## 120 — CSS-First Responsive Page + GSAP Entrance + ScrollTrigger Reveals

**CSS-First Responsive Landing Page with GSAP Entrance Sequence and ScrollTrigger Reveals**

### Concept

CSS handles all layout and hover states. GSAP handles only what CSS can't: multi-step load sequences, scroll-triggered reveals, and complex staggers. `gsap.matchMedia()` for responsive animation values.

### Key Mechanics

- `gsap.matchMedia()` — adjust distances/staggers per breakpoint without duplicate JS logic
- `once:true` on ScrollTrigger — content reveals don't re-fire when scrolling back
- `gsap.utils.toArray()` — DRY batch setup across all sections
- CSS `clamp()` for fluid type; CSS transitions for hover states (no GSAP needed for hover)
- Add `.js` class to `<html>` via JS; use `.js .animate { opacity: 0 }` in CSS — prevents flash if GSAP loads late

### Core Code

```js
document.documentElement.classList.add("js");
gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create("hop", "M0,0 C0.29,0 0.53,0.1 0.72,0.26 0.86,0.38 1,1");

// Responsive animation values
const mm = gsap.matchMedia();
mm.add("(min-width: 769px)", () => {
  gsap.from(nav, { y: "-100%", duration: 0.7, ease: "power3.out" });
  gsap.from(heroLines, { y: "100%", stagger: 0.1, duration: 0.7, delay: 0.3 });
  gsap.from(heroImage, {
    scale: 1.1,
    duration: 1.4,
    ease: "power2.out",
    delay: 0.2,
  });
  gsap.from(ctaBtn, {
    y: 20,
    opacity: 0,
    scale: 0.95,
    ease: "back.out(1.7)",
    delay: 0.8,
  });
});
mm.add("(max-width: 768px)", () => {
  gsap.from(nav, { y: "-100%", duration: 0.5 });
  gsap.from(heroLines, { y: "100%", stagger: 0.06, duration: 0.6, delay: 0.2 });
  gsap.from(ctaBtn, { y: 15, opacity: 0, delay: 0.5 });
});

// Batch section reveals
gsap.utils.toArray("section").forEach((section) => {
  const els = section.querySelectorAll(".animate");
  gsap.from(els, {
    y: 50,
    opacity: 0,
    stagger: 0.1,
    ease: "hop",
    scrollTrigger: { trigger: section, start: "top 75%", once: true },
  });
});

// Feature items horizontal slide
gsap.from(".feature-item", {
  x: -30,
  opacity: 0,
  stagger: 0.12,
  scrollTrigger: { trigger: ".features", start: "top 70%", once: true },
});

// Nav scroll class toggle
ScrollTrigger.create({
  start: "top -80",
  onEnter: () => nav.classList.add("scrolled"),
  onLeaveBack: () => nav.classList.remove("scrolled"),
});
```

---

## 121 — Scroll-Driven Icon Migration into Headline (4-Phase)

**Scroll-Driven Icon Migration into Headline with Phase-Based GSAP ScrollTrigger**

### Concept

The most complex scroll pattern in the library. 5 icons rise from the viewport bottom, travel to center, then individually fly into placeholder gaps in a headline — vertical first, then horizontal. Text segments reveal in randomized order. 4 phases across 8× viewport height pin.

### Key Mechanics

- `exactScale = finalIconSize / icons[0].getBoundingClientRect().width` — device-agnostic size ratio
- Icon clones created lazily in phase 3 — position:absolute on body with `+ window.scrollX/Y` offset
- Phase 3 arc: vertical `(0.6→0.675)` then horizontal `(0.675→0.75)` — natural flight path
- `placeholder: visibility:hidden` (NOT `display:none`) — preserves layout for position calculations
- Background color switch at 50% via conditional, not CSS transition — scrub-compatible

### Core Code

```js
const finalIconSize = window.innerWidth <= 1000 ? 30 : 60;
const exactScale = finalIconSize / icons[0].getBoundingClientRect().width;
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
let iconClones = null;

// Randomize text reveal order once
const randomizedSegments = [...textSegments]
  .map((el, i) => ({ el, i }))
  .sort(() => Math.random() - 0.5);

ScrollTrigger.create({
  trigger: heroSection,
  start: "top top",
  end: "+=800%",
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    if (p <= 0.3) phase1(p);
    else if (p <= 0.6) phase2(p);
    else if (p <= 0.75) phase3(p);
    else phase4(p);
  },
});

function phase3(p) {
  gsap.set(iconsContainer, { opacity: 0 });
  if (!iconClones) {
    iconClones = icons.map((icon) => {
      const clone = icon.cloneNode(true);
      Object.assign(clone.style, {
        position: "absolute",
        width: finalIconSize + "px",
        height: finalIconSize + "px",
        pointerEvents: "none",
      });
      document.body.appendChild(clone);
      return clone;
    });
  }
  icons.forEach((icon, i) => {
    const orig = icon.getBoundingClientRect();
    const ph = iconPlaceholders[i].getBoundingClientRect();
    const origCX = orig.left + orig.width / 2;
    const origCY = orig.top + orig.height / 2;
    const phCX = ph.left + ph.width / 2;
    const phCY = ph.top + ph.height / 2;
    let curX, curY;
    if (p <= 0.675) {
      const sub = (p - 0.6) / 0.075;
      curX = origCX;
      curY = origCY + (phCY - origCY) * sub; // vertical first
    } else {
      const sub = (p - 0.675) / 0.075;
      curX = origCX + (phCX - origCX) * sub;
      curY = phCY; // then horizontal
    }
    gsap.set(iconClones[i], {
      left: curX - finalIconSize / 2 + window.scrollX,
      top: curY - finalIconSize / 2 + window.scrollY,
      opacity: 1,
      display: "flex",
    });
  });
}
```

---

## 122 — Portfolio: Project Hover Previews + Magnetic Buttons + Page Transition

**Portfolio Landing Page with Project Hover Previews, Magnetic Buttons, and Page Transition**

### Concept

Three essential portfolio interactions: image preview follows cursor on project hover, magnetic buttons pull toward cursor with elastic spring-back, smooth page transition on click. Plus: continuous marquee ticker.

### Key Mechanics

- Preview uses `quickTo` for x/y — not a new `gsap.to()` per `mousemove` frame
- Magnetic multiplier: `0.35` of cursor offset from button center — dampens pull to feel organic
- Elastic spring-back: `ease:'elastic.out(1, 0.4)'` on `mouseleave`
- Marquee: `xPercent:-50, repeat:-1` on doubled `<span>` — seamless 50% reset loop
- Page transition: `window.location` in `onComplete` — page changes after animation finishes

### Core Code

```js
// Image preview follows cursor
const preview = document.querySelector(".image-preview");
const prevX = gsap.quickTo(preview, "x", { duration: 0.55, ease: "power3" });
const prevY = gsap.quickTo(preview, "y", { duration: 0.55, ease: "power3" });
window.addEventListener("mousemove", (e) => {
  prevX(e.clientX + 24);
  prevY(e.clientY - 80);
});

projectItems.forEach((item) => {
  item.addEventListener("mouseenter", () => {
    preview.querySelector("img").src = item.dataset.image;
    gsap.to(preview, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 0.5,
      ease: "hop",
    });
  });
  item.addEventListener("mouseleave", () => {
    gsap.to(preview, { clipPath: "inset(100% 0% 0% 0%)", duration: 0.4 });
  });
});

// Magnetic buttons
document.querySelectorAll(".magnetic").forEach((btn) => {
  btn.addEventListener("mousemove", (e) => {
    const r = btn.getBoundingClientRect();
    gsap.to(btn, {
      x: (e.clientX - r.left - r.width / 2) * 0.35,
      y: (e.clientY - r.top - r.height / 2) * 0.35,
      duration: 0.3,
      ease: "power3",
    });
  });
  btn.addEventListener("mouseleave", () => {
    gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  });
});

// Seamless marquee
gsap.to(".marquee span", {
  xPercent: -50,
  repeat: -1,
  duration: 12,
  ease: "none",
});

// Page transition
document.querySelectorAll("a[href]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const href = a.href;
    gsap.to("main", {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.5,
      onComplete: () => (window.location = href),
    });
  });
});
```

---

## 123 — Multi-Layer Mouse Parallax Depth Effect

**Parallax MouseMove Hero with Depth-Layered Element Tracking**

### Concept

Multiple elements at different `data-depth` values respond to cursor in real time — each moves at a different speed, creating multi-layer 3D parallax without WebGL. `quickTo` prevents tween allocation on every `mousemove` event.

### Key Mechanics

- Normalize cursor: `normX = (e.clientX / window.innerWidth - 0.5) * 2` → range `-1 to 1`
- `data-depth` attribute on each element — tunable in HTML, not JS
- Depth ranges: foreground `0.2–0.35`, midground `0.06–0.12`, background `0.01–0.03`
- Negative depth creates counter-parallax — most impactful visual technique
- `gsap.matchMedia('(hover:hover) and (pointer:fine)')` — disables on touch devices
- Spring-back on `mouseleave`: `ease:'elastic.out(1, 0.3)'`

### Core Code

```js
const movers = gsap.utils.toArray("[data-depth]").map((el) => ({
  el,
  depth: parseFloat(el.dataset.depth),
  xTo: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
  yTo: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
}));

gsap.matchMedia().add("(hover:hover) and (pointer:fine)", () => {
  window.addEventListener("mousemove", (e) => {
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;
    movers.forEach(({ depth, xTo, yTo }) => {
      xTo(normX * depth * 80);
      yTo(normY * depth * 80);
    });
  });

  document.addEventListener("mouseleave", () => {
    gsap.to(
      movers.map((m) => m.el),
      { x: 0, y: 0, duration: 1.2, ease: "elastic.out(1, 0.3)" },
    );
  });
});
```

```html
<!-- depth > 0 = moves with cursor | depth < 0 = counter-parallax -->
<div class="floating" data-depth="0.25">Foreground</div>
<div class="floating" data-depth="0.08">Midground</div>
<div class="floating" data-depth="-0.04">Background (counter)</div>
```

---

## 124 — 3D Tile Grid Flip + Mouse-Trail Block Highlight

**3D Tile Grid Flip with Mouse-Trail Block Highlight Effect**

### Concept

6×6 grid of 3D flip tiles (front/back faces aligned seamlessly via `background-position`). Mouse hover flips individual tiles with cooldown. Button flips all with `stagger:'random'`. A separate block grid creates a glowing cursor-trail effect beneath the tiles.

### Key Mechanics

- `background-position` per tile: `${col × 50}px ${row × 50}px` — aligns image across full grid
- `background-size: ${COLS × TILE_SIZE}px ${ROWS × TILE_SIZE}px` — makes single image span all tiles
- Cooldown: `Date.now() - lastAnimTime > COOLDOWN` — prevents animation queue buildup
- Block highlight: `index = row × blockCols + col` — O(1) lookup without DOM query
- `stagger:'random'` on flip-all — organic board-wide animation without complex delay calc

### Core Code

```js
const ROWS = 6,
  COLS = 6,
  TILE_SIZE = 50,
  COOLDOWN = 1000;
let flipped = false,
  lastAnimTime = 0;

function createBoard() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = document.createElement("div");
      tile.className = "tile";
      const bgPos = `${c * TILE_SIZE}px ${r * TILE_SIZE}px`;
      tile.innerHTML = `<div class="front" style="background-position:${bgPos}"></div>
                        <div class="back"  style="background-position:${bgPos}"></div>`;
      board.appendChild(tile);
    }
  }
}

// Individual hover flip with cooldown
board.querySelectorAll(".tile").forEach((tile) => {
  tile.addEventListener("mouseenter", () => {
    if (Date.now() - lastAnimTime < COOLDOWN) return;
    lastAnimTime = Date.now();
    gsap.to(tile, {
      rotateY: flipped ? 0 : 180,
      duration: 0.6,
      ease: "power2.inOut",
    });
  });
});

// Flip all with random stagger
flipBtn.addEventListener("click", () => {
  flipped = !flipped;
  gsap.to(".tile", {
    rotateY: flipped ? 180 : 0,
    duration: 0.8,
    stagger: { each: 0.02, from: "random" },
    ease: "power2.inOut",
  });
});

// Mouse-trail block highlight
const BLOCK_SIZE = 44;
const blockCols = Math.ceil(window.innerWidth / BLOCK_SIZE);
const blocks = [
  ...Array(
    Math.ceil(window.innerWidth / BLOCK_SIZE) *
      Math.ceil(window.innerHeight / BLOCK_SIZE),
  ),
].map(() => {
  const b = document.createElement("div");
  b.className = "block";
  blocksWrapper.appendChild(b);
  return b;
});
window.addEventListener("mousemove", (e) => {
  const idx =
    Math.floor(e.clientY / BLOCK_SIZE) * blockCols +
    Math.floor(e.clientX / BLOCK_SIZE);
  if (blocks[idx]) {
    blocks[idx].classList.add("highlight");
    setTimeout(() => blocks[idx].classList.remove("highlight"), 300);
  }
});
```

---

## 125 — Scale-Out Images → GSAP Flip Stack Transition + Clip Mask Text

**Scale-Out Image Reveal with GSAP Flip Stack Transition and Clip-Mask Text Reveal**

### Concept

8 images scale down from `1.2→1` sequentially. Last 3 "main" images transition via `Flip.getState/from` into a stacked corner layout. Text lines reveal through clip-path masks. Three synchronized timelines with negative offsets.

### Key Mechanics

- `Flip.getState('.main')` before adding stack CSS — captures positions before layout change
- `Flip.from(state, { stagger: -0.1 })` — negative stagger cascades last image first
- DOM cleanup: remove non-main images before `Flip` — only 3 participate in transition
- Image stagger overlap: `-=0.5` on 1.25s animation = 0.75s overlap per image
- Cover image `delay:-4.75` — starts 4.75s before its natural position in timeline

### Core Code

```js
gsap.registerPlugin(Flip, CustomEase);
const revealerTL = gsap.timeline();
revealerTL
  .to(".r1", {
    clipPath: "polygon(0 0, 100% 0, 100% 0%, 0 0%)",
    duration: 1.2,
    ease: "hop",
  })
  .to(
    ".r2",
    {
      clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)",
      duration: 1.2,
    },
    "<",
  );

const scaleTL = gsap.timeline();
scaleTL.to(images[0], { scale: 1, duration: 2, ease: "power4.out" });
images
  .slice(1)
  .forEach((img) =>
    scaleTL.to(
      img,
      { opacity: 1, scale: 1, duration: 1.25, ease: "power4.out" },
      "-=0.5",
    ),
  );

const mainTL = gsap.timeline();
mainTL.add(revealerTL).add(scaleTL, "-=0.3");

// After scale: Flip main images to stacked layout
mainTL.call(() => {
  nonMainImages.forEach((img) => img.remove());
  const state = Flip.getState(".main");
  imagesParent.classList.add("stack-container");
  mainImages.forEach((img, i) => {
    img.classList.add("stack");
    img.style.order = i;
  });
  Flip.from(state, {
    duration: 2,
    ease: "hop",
    stagger: -0.1,
    onComplete: () => {
      gsap.to(lineSpans, {
        y: 0,
        duration: 3,
        ease: "hop2",
        stagger: 0.1,
        delay: 1.25,
      });
      gsap.to(coverImage, {
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
        duration: 2,
        ease: "hop",
        delay: -4.75,
      });
    },
  });
});
```

---

## 126 — Clip-Path Expanding Video Reveal + Progress Counter + Logo Char Split

**Clip-Path Expanding Video Reveal with Progress Counter and Logo Character Animation**

### Concept

4-phase clip-path expansion (narrow strip → horizontal → full width → full screen) reveals a background video. Logo middle characters exit downward, dot slides to new position. GSAP object counter runs simultaneously.

### Key Mechanics

- Phase progression using `inset()`: `inset(40% 75% 40% 0%)` → `inset(40% 0% 40% 0%)` → `inset(0%)`
- GSAP object counter: `gsap.to({ val:0 }, { val:100, onUpdate: () => el.textContent = Math.round(obj.val) })`
- Logo `.anim-out` chars: translate `y:'120%'` — slightly beyond 100% clears descenders
- Video container starts `scale:0, rotation:5deg` — subtle tilt adds cinematic quality
- Text/coordinate reveal: parent `overflow:hidden` + inner `translateY(100%)→0`

### Core Code

```js
const tl = gsap.timeline();
const counterObj = { val: 0 };

// 4-phase clip reveal
tl.to(hero, {
  clipPath: "inset(40% 75% 40% 0%)",
  duration: 0.8,
  ease: "power2.out",
}) // Phase 1: slit opens left
  .to(hero, {
    clipPath: "inset(40% 0% 40% 0%)",
    duration: 0.6,
    ease: "power2.out",
  }) // Phase 2: full width strip
  // Counter runs during phase 2–3
  .call(() =>
    gsap.to(counterObj, {
      val: 100,
      duration: 1.5,
      ease: "none",
      onUpdate: () => (counterEl.textContent = Math.round(counterObj.val)),
    }),
  )
  .to(hero, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.0, ease: "hop" }) // Phase 4: full screen
  .to(
    videoContainer,
    { scale: 1, rotation: 0, duration: 1.2, ease: "hop" },
    "<",
  )
  .to(progressBar, { opacity: 0, duration: 0.3 }, "<+=0.8")
  // Logo characters exit
  .to(".anim-out", {
    y: "120%",
    stagger: 0.03,
    duration: 0.5,
    ease: "power2.in",
  })
  .to(dotChar, { x: targetX, duration: 0.5, ease: "hop" }, "<")
  // Text reveals
  .to(headerInnerSpans, { y: 0, stagger: 0.08, duration: 0.8, ease: "hop" });
```

---

## 127 — Overlay Kinetic Text + Flickering Image Grid + Banner Fly-In

**Overlay Kinetic Text Reveal with Flickering Image Grid and Hero Stacking Animation**

### Concept

Dark overlay shows logo with cascading project/location lists (gradient text, item color sweep). Beneath, a 3×3 image grid flickers through 20 rapid cycles. Hero image scales up, non-hero images collapse, two banners fly in from sides, and all text word-reveals into place.

### Key Mechanics

- Logo gradient reveal: animate `background-position` on clipped H1 — gradient sweeps left-to-right
- Image cycling: 20 `setTimeout` iterations × 80ms = ~1.6s of rapid src changes
- `getRandomImageSet()` = Fisher-Yates shuffle of image array, take first 9
- Image grid clip: `polygon(0 0, 0 0, 0 100%, 0 100%)` → `polygon(0 0, 100% 0, 100% 100%, 0 100%)` — left-edge wipe
- Banner exit: `rotate(-12deg) translateX(-30vw)` vs `rotate(12deg) translateX(30vw)` — mirror outward lean

### Core Code

```js
function getRandomImageSet(count) {
  return [...allImages].sort(() => Math.random() - 0.5).slice(0, count);
}

function startImageRotation(iterations = 20, intervalMs = 80) {
  let i = 0;
  const tick = setInterval(() => {
    const set = getRandomImageSet(gridImages.length);
    gridImages.forEach((img, j) => (img.src = set[j]));
    if (++i >= iterations) {
      clearInterval(tick);
      heroGridImage.src = finalHeroSrc; // Lock hero image
      gsap.set(heroGridImage, { scale: 1.1 });
      // Collapse non-hero grid images
      nonHeroGridImages.forEach((img) =>
        gsap.to(img.parentElement, {
          clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)",
          duration: 0.4,
        }),
      );
      // Hero rises and scales
      gsap.to(heroGridImage.parentElement, {
        y: -60,
        scale: 1.15,
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
          // Banners fly in then lean out
          gsap.to(banner1, { scale: 1, duration: 0.8, ease: "back.out(1.4)" });
          gsap.to(banner1, {
            rotate: -12,
            x: "-30vw",
            duration: 1,
            delay: 0.3,
          });
          gsap.to(banner2, { scale: 1, duration: 0.8, ease: "back.out(1.4)" });
          gsap.to(banner2, { rotate: 12, x: "30vw", duration: 1, delay: 0.3 });
          // Text word reveals
          gsap.to(nav, { y: 0, opacity: 1, duration: 0.6 });
          gsap.to(wordSpans, {
            y: 0,
            stagger: 0.04,
            duration: 0.7,
            ease: "hop",
          });
        },
      });
    }
  }, intervalMs);
}
```

---

## 128 — Dual Overlay Split Reveal + Logo Char Reposition + Card Expand

**Dual Overlay Split Reveal with Character Cascade and Clip-Path Card Entrance**

### Concept

Two overlays (preloader + split-overlay) create a vertical split reveal. Intro title chars cascade in then exit — all except the first letter, which repositions. Split-overlay is a pre-positioned "dummy" matching the settled state. Both halves animate apart (top up, bottom down) revealing the page. A card then expands horizontally from center.

### Key Mechanics

- Split-overlay is never animated on its own — pre-positioned via `gsap.set()` to match preloader's final char positions
- Preloader gets `clip-path:polygon(0 0,100% 0,100% 50%,0 50%)` (top half only) before split
- Split-overlay gets `clip-path:polygon(0 50%,100% 50%,100% 100%,0 100%)` (bottom half only)
- Container reveals as 2% sliver first then opens — visual confirmation page exists behind overlays
- Card clip-path: `polygon(50% 0%,50% 0%,50% 100%,50% 100%)` → full rect — horizontal center wipe

### Core Code

```js
const tl = gsap.timeline({ defaults: { ease: "hop" } });

// Tags animate in with per-index delay
tags.forEach((tag, i) =>
  tl.to(tag.querySelectorAll(".word span"), { y: 0, stagger: 0.04 }, i * 0.15),
);

// Intro chars cascade in
tl.to(".intro-title .char span", { y: 0, stagger: 0.04, duration: 0.6 })
  // Non-first chars exit alternating
  .to(".intro-title .char:not(.first-char) span", {
    yPercent: (i) => (i % 2 === 0 ? 110 : -110),
    stagger: 0.02,
  })
  // Outro chars enter
  .to(".outro-title .char span", { y: 0, stagger: -0.03, duration: 0.5 })
  // First char repositions + scale/weight change
  .to(".intro-title .first-char", {
    x: finalX,
    scale: 0.4,
    fontWeight: 300,
    duration: 0.6,
  })
  .to(".outro-title .char", { x: -outroOffset, duration: 0.5 }, "<")
  // Tags exit
  .call(() =>
    tags.forEach((tag, i) =>
      tl.to(
        tag.querySelectorAll(".word span"),
        { y: "110%", stagger: 0.02 },
        `>+${i * 0.08}`,
      ),
    ),
  )
  // Sliver preview of page
  .to(container, {
    clipPath: "polygon(0 49%,100% 49%,100% 51%,0 51%)",
    duration: 0.3,
  })
  // Apply clip halves to overlays
  .call(() => {
    gsap.set(preloader, { clipPath: "polygon(0 0,100% 0,100% 50%,0 50%)" });
    gsap.set(splitOverlay, {
      clipPath: "polygon(0 50%,100% 50%,100% 100%,0 100%)",
    });
  })
  // Split apart
  .to(preloader, { y: "-100%", duration: 0.8, ease: "power3.inOut" })
  .to(splitOverlay, { y: "100%", duration: 0.8, ease: "power3.inOut" }, "<")
  .to(
    container,
    { clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)", duration: 0.8 },
    "<",
  )
  // Card expands
  .to(card, { clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)", duration: 0.7 })
  .to(cardChars, { y: 0, stagger: 0.03, duration: 0.5 });
```

---

## 129 — Multi-Column Digit Counter + Flip Image Bounce + SplitText Editorial

**Preloader Counter with Flip Image Transition and SplitText Editorial Reveal**

### Concept

Hero background expands from `scaleY:0` (bottom). Three odometer-style counter columns with different durations. 15-image stack rises with `back.out` spring. Counter fades → GSAP Flip transitions images to corner with per-image scale bounce. All text lines reveal via translateY after Flip.

### Key Mechanics

- Counter total travel: `(digits.length - 1) × digitHeight` — accurate single-digit height measurement
- Three columns: `c1=1.5s`, `c2=2.5s`, `c3=3.5s` — different speeds create real-odometer feel
- Flip bounce: insert per-image `scale:1.4→1` sub-timeline at `index × 0.05` position in main Flip TL
- `animateImages()` returns a timeline — composable into master sequence via `tl.add(flipTL)`
- Dividers: `scaleX(0→1)` with `transform-origin:'left center'` — directional line draw

### Core Code

```js
function animateCounter(el, duration, delay) {
  const digitH = el.querySelector(".number").clientHeight;
  const total = (el.querySelectorAll(".number").length - 1) * digitH;
  gsap.to(el, { y: -total, duration, delay, ease: "power2.inOut" });
}
animateCounter(counter1, 1.5, 0.5);
animateCounter(counter2, 2.5, 0);
animateCounter(counter3, 3.5, 0);

function animateImages() {
  const state = Flip.getState(".img-wrapper");
  imagesContainer.classList.add("animate-out"); // repositions to corner
  const mainTL = Flip.from(state, {
    duration: 0.8,
    stagger: 0.05,
    ease: "power2.inOut",
  });
  // Add bounce pop per image
  document.querySelectorAll(".img-wrapper").forEach((img, i) => {
    const bounceTL = gsap
      .timeline()
      .to(img, { scale: 1.4, duration: 0.15, ease: "power3.in" })
      .to(img, { scale: 1, duration: 0.3, ease: "power3.out" });
    mainTL.add(bounceTL, i * 0.05);
  });
  return mainTL;
}

// Hero bg expands from bottom
gsap.to(heroBg, {
  scaleY: 1,
  duration: 1.2,
  ease: "power3.out",
  transformOrigin: "bottom",
});
// Image stack rises
gsap.to(".img-wrapper", {
  scale: 1,
  stagger: 0.08,
  duration: 0.6,
  ease: "back.out(1.7)",
});
// Counter fades → Flip
gsap.to(counter, {
  opacity: 0,
  duration: 0.4,
  delay: 4,
  onComplete: () => mainTL.add(animateImages()),
});
```

---

## 130 — 5-Image Array → Collapse to Hero + Overlay Text Ticker

**Staged Image Array Collapse to Single Hero with Overlay Wipe and SplitText Word Reveal**

### Concept

5 images rise from below with stagger. Gap tightens magnetically. Outer 4 images collapse via clip-path to center horizontal lines. Hero image scales up. Overlay wipes upward. Words reveal in final act. Overlay text ticker shows 3 lines sequentially during loading.

### Key Mechanics

- Gap animation: `gsap.to(heroImages, { gap:'8px' })` — magnetic pull between images
- Outer image collapse: `polygon(0 50%, 100% 50%, 100% 50%, 0 50%)` — collapses to center line
- Overlay text ticker: single `translateY` on wrapper div, step = `-1 × lineHeight`
- `SplitText({ mask:true })` auto-wraps lines in `overflow:hidden` — no manual wrapper divs
- Overlay wipe: `polygon(0 0, 100% 0, 100% 0%, 0 0%)` — collapses to top edge

### Core Code

```js
const tl = gsap.timeline();
const counterObj = { val: 0 };

// Overlay text ticker (3 lines, step by lineHeight)
const lineH = overlayText.querySelector("p").offsetHeight;
const overlayTextTL = gsap
  .timeline()
  .to(overlayText, { y: 0 })
  .add("+=0.8")
  .to(overlayText, { y: -lineH })
  .add("+=0.8")
  .to(overlayText, { y: -lineH * 2 })
  .add("+=0.8");

// Counter
gsap.to(counterObj, {
  val: 100,
  duration: 3,
  ease: "none",
  onUpdate: () => (counterEl.textContent = Math.round(counterObj.val)),
});

// Images rise in
tl.to(images, {
  y: 0,
  scale: 1,
  opacity: 1,
  stagger: 0.1,
  duration: 0.8,
  ease: "power3.out",
})
  // Gap tightens
  .to(heroImages, { gap: "8px", duration: 0.6, ease: "power2.inOut" })
  .to(images, { scale: 1.05, duration: 0.4 }, "<")
  // Outer images collapse to center line
  .to(outerImages, {
    clipPath: "polygon(0 50%, 100% 50%, 100% 50%, 0 50%)",
    stagger: 0.05,
    duration: 0.5,
    ease: "power2.in",
  })
  // Hero image scale up
  .to(heroImage, { scale: 1.3, duration: 0.6, ease: "power2.out" })
  // Overlay wipes upward
  .to(heroOverlay, {
    clipPath: "polygon(0 0, 100% 0, 100% 0%, 0 0%)",
    duration: 0.8,
    ease: "power3.inOut",
  })
  // Words cascade in
  .to(wordSpans, { y: 0, stagger: 0.05, duration: 0.6, ease: "hop" });
```

---

## 131 — 5-Column Odometer Loader + Dual Block Wipe + CTA Scale

**5-Column Digit Counter Loader with Dual Block Wipe and Hero Text Cascade**

### Concept

Full-screen loader with styled logo split into 2 words, a vertical divider line, and 5 odometer counter sets (2 digits each). Logo exits opposite directions. Two dark background blocks wipe upward with slight stagger. Hero image zooms, all text lines and CTA cascade in.

### Key Mechanics

- Logo word 1 enters from below, word 2 from above (opposite `yPercent` offsets)
- Divider: `scaleY:0→1`, `transform-origin:'top'` — draws downward line
- Block wipe: `polygon(0 0, 100% 0, 100% 100%, 0 100%)` → `polygon(0 0, 100% 0, 100% 0%, 0 0%)`
- Block stagger: `0.05s` — barely perceptible L/R offset that prevents flat simultaneous reveal
- CTA: `scale:0→1` with `ease:'back.out(1.4)'` — elastic pop for call-to-action

### Core Code

```js
const tl = gsap.timeline({ defaults: { ease: "hop" } });

// Digits slide in then out
tl.to(allDigits, {
  y: 0,
  stagger: { each: 0.05, from: "start" },
  duration: 0.4,
})
  .add("+=0.5")
  .to(allDigits, {
    y: "-100%",
    stagger: { each: 0.05, from: "start" },
    duration: 0.4,
  })
  .to(spinner, { opacity: 0, duration: 0.3 }, "<")
  // Logo words enter from opposite directions
  .to(word1.querySelector("h1"), { y: 0, duration: 0.5 })
  .to(word2.querySelector("h1"), { y: 0, duration: 0.5 }, "<+=0.1")
  // Divider draws down
  .to(divider, { scaleY: 1, transformOrigin: "top", duration: 0.4 })
  .to(divider, { opacity: 0, duration: 0.3 }, "+=0.2")
  // Logo exits opposite
  .to(word1.querySelector("h1"), { y: "100%", duration: 0.4 })
  .to(word2.querySelector("h1"), { y: "-100%", duration: 0.4 }, "<")
  // Dual block wipe with stagger
  .to(blocks, {
    clipPath: "polygon(0 0, 100% 0, 100% 0%, 0 0%)",
    stagger: 0.05,
    duration: 0.6,
    ease: "power3.inOut",
  })
  // Hero content enters
  .to(heroImage, { scale: 1, duration: 0.8, ease: "power2.out" }, "<+=0.1")
  .to(navTextEls, { y: 0, stagger: 0.04, duration: 0.5 })
  .to(heroLineEls, { y: 0, stagger: 0.06, duration: 0.6 })
  .to(ctaContainer, { scale: 1, duration: 0.4, ease: "back.out(1.4)" })
  .to(ctaLabel, { y: 0, duration: 0.4 });
```

---

## 132 — Modern Hero + ScrollTrigger Reveals + Sticky Nav Scroll Class

**Modern Hero Landing Page with Staggered Section Reveal and Scroll-Triggered Fade-Ins**

### Concept

Clean, minimal template pattern. Load timeline reveals hero line-by-line. `ScrollTrigger` watches sections. Dividers draw in with `scaleX`. Cards stagger in per-grid. Sticky nav gets `scrolled` class via `ScrollTrigger.create`. No heavy effects — pure craft.

### Key Mechanics

- Nav `scrolled` class via CSS `transition` (not GSAP) — more maintainable for background changes
- `once:true` on all scroll reveals — content reveals don't re-fire when scrolling back
- `scaleX:0→1` with `transform-origin:'left center'` on dividers — directional line draw
- `back.out(1.7)` on CTA button — draws the eye to call-to-action
- `will-change` set in CSS (not JS) — compositor promotion before animation starts

### Core Code

```js
// Load timeline
gsap
  .timeline({ defaults: { ease: "hop" }, delay: 0.2 })
  .from(nav, { y: "-100%", duration: 0.6 })
  .from(heroLineSpans, { y: "100%", stagger: 0.1, duration: 0.7 })
  .from(heroCopy, { y: 20, opacity: 0, duration: 0.5 })
  .from(heroBtn, { y: 20, opacity: 0, scale: 0.95, ease: "back.out(1.7)" })
  .from(heroVisual, { scale: 1.05, duration: 1.6, ease: "power2.out" }, 0.2);

// Nav sticky class
ScrollTrigger.create({
  start: "top -80",
  onEnter: () => nav.classList.add("scrolled"),
  onLeaveBack: () => nav.classList.remove("scrolled"),
});

// Section reveals (DRY)
gsap.utils.toArray(".section-animate").forEach((el) => {
  gsap.from(el, {
    y: 40,
    opacity: 0,
    duration: 0.8,
    ease: "hop",
    scrollTrigger: { trigger: el, start: "top 80%", once: true },
  });
});

// Card grid stagger
gsap.from(".card", {
  y: 40,
  opacity: 0,
  stagger: 0.1,
  ease: "hop",
  scrollTrigger: { trigger: ".cards-grid", start: "top 75%", once: true },
});

// Dividers draw left → right
document.querySelectorAll("hr, .divider").forEach((el) => {
  gsap.from(el, {
    scaleX: 0,
    transformOrigin: "left center",
    duration: 0.9,
    ease: "power2.out",
    scrollTrigger: { trigger: el, start: "top 85%", once: true },
  });
});
```
