# Pattern Catalog Part 2 — Patterns 16–30

Production-verified recipes. Copy-paste ready. See pattern-catalog.md for patterns 01–15.

---

## 16 — SVG Donut-Wheel Circular Slider
**Scroll-Driven SVG Donut-Wheel Circular Image Slider with Inertial Rotation**

### Concept
Fullscreen circular image viewer built entirely from SVG donut-slice clip paths. Each image occupies a curved arc segment. Scrolling rotates the ring and indicator in opposite directions. Active segment detection triggers background crossfades. Runs in a rAF loop with linear interpolation for inertia.

### Key Mechanics
- SVG generated entirely in JS — rebuild on resize
- Donut path per slice: outer arc → inner arc → close. `largeArc = anglePerSegment > PI ? 1 : 0`
- Ring rotates one way; indicator rotates opposite → differential creates scanning effect
- Lerp factor `~0.06` for natural deceleration
- Active segment: `normalizedAngle = ((indicatorAngle - ringAngle) % TAU + TAU) % TAU`, then `floor(angle / anglePerSegment)`
- GSAP used only for background image opacity fade — not for rotation loop

### Core Code
```js
const lerp = (a, b, t) => a + (b - a) * t;

let currentAngleIndicator = 0, targetAngleIndicator = 0;
let currentAngleRing = 0, targetAngleRing = 0;

// Scroll → rotate
window.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = e.deltaY * 0.003;
  targetAngleIndicator += delta;
  targetAngleRing -= delta; // opposite direction
}, { passive: false });

function animate(now) {
  const delta = now - lastTime; lastTime = now;

  // Auto-rotate + lerp to target
  targetAngleIndicator += 0.008;
  targetAngleRing -= 0.004;
  currentAngleIndicator = lerp(currentAngleIndicator, targetAngleIndicator, 0.06);
  currentAngleRing = lerp(currentAngleRing, targetAngleRing, 0.06);

  // Apply rotations
  indicatorEl.setAttribute('transform', `rotate(${toDeg(currentAngleIndicator)}, ${cx}, ${cy})`);
  segmentGroups.forEach(g => g.setAttribute('transform', `rotate(${toDeg(currentAngleRing)}, ${cx}, ${cy})`));

  updateContent();
  requestAnimationFrame(animate);
}

function updateContent() {
  const TAU = Math.PI * 2;
  const diff = ((currentAngleIndicator - currentAngleRing) % TAU + TAU) % TAU;
  const segIdx = Math.floor(diff / anglePerSegment) % widgets.length;
  if (segIdx === lastSegmentIndex) return;
  lastSegmentIndex = segIdx;

  // Update title + crossfade background
  titleEl.innerHTML = widgets[segIdx].name;
  const img = document.createElement('img');
  img.src = widgets[segIdx].image;
  gsap.set(img, { opacity: 0 });
  previewContainer.appendChild(img);
  gsap.to(img, { opacity: 1, duration: 0.4 });

  // Keep max 2 background images
  while (previewContainer.children.length > 2) {
    previewContainer.removeChild(previewContainer.firstChild);
  }
}
```

### SVG Donut Path Formula
```js
function donutPath(startAngle, endAngle, outerR, innerR, cx, cy) {
  const largeArc = (endAngle - startAngle) > Math.PI ? 1 : 0;
  const ox1 = cx + Math.cos(startAngle) * outerR;
  const oy1 = cy + Math.sin(startAngle) * outerR;
  const ox2 = cx + Math.cos(endAngle) * outerR;
  const oy2 = cy + Math.sin(endAngle) * outerR;
  const ix1 = cx + Math.cos(startAngle) * innerR;
  const iy1 = cy + Math.sin(startAngle) * innerR;
  const ix2 = cx + Math.cos(endAngle) * innerR;
  const iy2 = cy + Math.sin(endAngle) * innerR;
  return `M ${ox1} ${oy1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${ox2} ${oy2} L ${ix2} ${iy2} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix1} ${iy1} Z`;
}
```

---

## 17 — WebGL Shader Dissolve + Word Reveal
**Scroll-Driven WebGL Noise Dissolve Hero with Progressive Word-by-Word Text Reveal**

### Concept
Hero section dissolves via a WebGL fragment shader driven by Perlin noise. The next section's heading reveals word by word. Both driven by the same Lenis scroll value — physically unified transition.

### Key Mechanics
- Three.js `OrthographicCamera(-1, 1, 1, -1, 0, 1)` + `2×2 PlaneGeometry` = perfect screen-space shader
- `alpha: true` renderer + `transparent: true` material = canvas overlays hero image
- Uniform `uProgress` (0→1) controls dissolve edge. `uSoftness` (0.1–0.2) controls feathering
- Lenis scroll → write to variable → rAF loop reads it → update uniform (not direct in scroll callback)
- Per-word opacity: `(scrollProgress - i/total) / (1/total)`, clamped 0→1
- `gsap.set(word, { opacity, overwrite: true })` — `overwrite: true` prevents tween accumulation

### Core Code
```js
// Fragment shader (GLSL)
const fragmentShader = `
  uniform float uProgress;
  uniform vec2 uResolution;
  uniform vec3 uColor;
  uniform float uSoftness;
  varying vec2 vUv;

  // FBM noise (4-6 octaves for organic edge)
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for(int i = 0; i < 5; i++) {
      v += a * noise(p); p *= 2.0; a *= 0.5;
    }
    return v;
  }

  void main() {
    float n = fbm(vUv * 3.0);
    float edge = smoothstep(uProgress - uSoftness, uProgress + uSoftness, n);
    gl_FragColor = vec4(uColor, edge);
  }
`;

// Three.js setup
const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: false });
renderer.setClearColor(0x000000, 0);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const material = new THREE.ShaderMaterial({
  vertexShader, fragmentShader,
  uniforms: {
    uProgress: { value: 0 },
    uResolution: { value: new THREE.Vector2(w, h) },
    uColor: { value: new THREE.Vector3(r, g, b) },
    uSoftness: { value: 0.15 }
  },
  transparent: true
});

// Lenis → variable → rAF (not direct in scroll callback)
let scrollProgress = 0;
lenis.on('scroll', ({ scroll }) => {
  scrollProgress = Math.min(1, (scroll / heroEl.offsetHeight) * config.speedMultiplier);
});

function animate() {
  material.uniforms.uProgress.value = scrollProgress;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

// Word reveal
function revealWords(progress) {
  words.forEach((word, i) => {
    const start = i / words.length, end = (i + 1) / words.length;
    const op = progress >= end ? 1 : progress > start ? (progress - start) / (end - start) : 0;
    gsap.set(word, { opacity: op, overwrite: true });
  });
}
```

### Resize
```js
function resize() {
  const w = heroEl.offsetWidth, h = heroEl.offsetHeight;
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  material.uniforms.uResolution.value.set(w, h);
}
```

---

## 18 — Infinite Parallax Slider (No Library)
**Infinite Looping Parallax Slider with Drag, Scroll, and Per-Image Depth Offset**

### Concept
Pure-JS infinite slider with no dependencies. Slides loop seamlessly via position wrapping (6× duplication). Inner images shift at a slower rate (parallax). Responds to scroll wheel and click-drag. CSS `--slider-moving` custom property blocks hover during motion.

### Key Mechanics
- 6× slide duplication. Start offset at `-(originalCount × slideWidth × 2)` — equal room each direction
- Wrap: when `currentX` crosses 3-loop boundary, shift by exactly one loop width (seamless)
- `lerpFactor: 0.1` on `currentX` — `targetX` updates instantly, `currentX` follows smoothly
- Parallax per slide: `offset = -distanceFromCenter × 0.08` applied as `translateX` inside `scale(1.15)`
- `--slider-moving` CSS var: `calc(1 - var(--slider-moving, 0))` blocks hover opacity during motion
- `hasDragged` flag prevents click from firing after drag

### Core Code
```js
// Infinite wrap logic
function updateSlidePositions() {
  const loopWidth = sliderData.length * state.slideWidth;
  if (state.currentX < -(loopWidth * 3)) { state.currentX += loopWidth; state.targetX += loopWidth; }
  if (state.currentX > -(loopWidth)) { state.currentX -= loopWidth; state.targetX -= loopWidth; }
  slideTrack.style.transform = `translateX(${state.currentX}px)`;
}

// Parallax per slide
function updateParallax() {
  const viewCenter = window.innerWidth / 2;
  state.slides.forEach(slide => {
    const rect = slide.getBoundingClientRect();
    if (rect.right < -500 || rect.left > window.innerWidth + 500) return; // skip off-screen
    const dist = (rect.left + rect.width / 2) - viewCenter;
    slide.querySelector('img').style.transform = `scale(1.15) translateX(${-dist * 0.08}px)`;
  });
}

// Moving state → CSS var
function updateMovingState() {
  state.velocity = Math.abs(state.currentX - state.lastCurrentX);
  state.lastCurrentX = state.currentX;
  state.isMoving = state.velocity > 0.5 || Date.now() - state.lastScrollTime < 500 || state.isDragging;
  document.documentElement.style.setProperty('--slider-moving', state.isMoving ? 1 : 0);
}

function animate() {
  state.currentX += (state.targetX - state.currentX) * config.lerpFactor;
  updateMovingState();
  updateSlidePositions();
  updateParallax();
  requestAnimationFrame(animate);
}
```

```css
/* Blocks hover overlay while slider moves */
.slide:hover .overlay { opacity: calc(1 - var(--slider-moving, 0)); }
```

---

## 19 — Horizontal Slider + Circular Thumbnail Wheel
**Scroll-Driven Horizontal Infinite Slider with Center-Scale Zoom and Synchronized Circular Thumbnail Wheel**

### Concept
Horizontal infinite slider (3× duplication). Slides scale up based on distance from viewport center — centered slide stays 1×, outer slides scale to 1.4×. A rotating circular thumbnail wheel orbits around the viewport center, synced to scroll position.

### Key Mechanics
- `END_SCALE = 0.4` — outer slides reach `1 + 0.4 = 1.4×`
- Distance range: `slideWidth × 3` — beyond 3 widths from center = max scale
- Custom ease on scale: `Math.pow(normalized, 0.6)` — faster dropoff near center
- Thumbnail wheel: `newAngle = baseAngle + (scrollProgress × Math.PI * 2 × -8)` — ~4 full rotations per loop
- `window.scrollTo(0, 0)` on each wheel event — page locked, slider handles motion

### Core Code
```js
function animate() {
  currentX += (targetX - currentX) * 0.08;

  // Wrap
  const totalWidth = allSlides.length * slideWidth;
  if (currentX < -(totalWidth * 2/3)) { currentX += totalWidth * (1/3); targetX += totalWidth * (1/3); }
  if (currentX > -(totalWidth * 1/3)) { currentX -= totalWidth * (1/3); targetX -= totalWidth * (1/3); }

  // Position + scale per slide
  let minDist = Infinity, closestIdx = 0;
  allSlides.forEach((slide, i) => {
    const x = i * slideWidth + currentX;
    gsap.set(slide, { x });
    const slideCenter = x + slideWidth / 2;
    const dist = Math.abs(slideCenter - viewportCenter);
    const normalized = Math.min(1, dist / (slideWidth * 3));
    const eased = Math.pow(normalized, 0.6);
    const scale = 1 + END_SCALE * eased;
    gsap.set(slide.querySelector('img'), { scale });
    if (dist < minDist) { minDist = dist; closestIdx = i; }
  });

  slideTitleEl.textContent = titles[closestIdx % titles.length];
  updateThumbnailWheel();
  requestAnimationFrame(animate);
}

function updateThumbnailWheel() {
  const scrollProgress = currentX / (allSlides.length * slideWidth);
  const rotation = scrollProgress * Math.PI * 2 * -8;
  thumbnails.forEach(thumb => {
    const origAngle = parseFloat(thumb.dataset.angle);
    const radius = parseFloat(thumb.dataset.radius);
    const newAngle = origAngle + rotation;
    gsap.set(thumb, {
      x: viewportCenter + Math.cos(newAngle) * radius,
      y: window.innerHeight / 2 + Math.sin(newAngle) * radius
    });
  });
}
```

---

## 20 — Three.js CatmullRom Wave Letters + Horizontal Cards
**Three.js CatmullRom Wavepath Letter Animation with Scroll-Driven Horizontal Card Panel**

### Concept
Letters ('W','O','R','K') follow sinusoidal CatmullRom paths in Three.js 3D space, projected to 2D screen coordinates. Multiple paths with different speed multipliers create layered wave motion. Card elements pan horizontally with scroll. Both driven by a single ScrollTrigger.

### Key Mechanics
- `CatmullRomCurve3` with 21 points per path: `y = sin(i * freq + phase) * amplitude`, `x` spans full width
- `path.getPoint(t)` → `point.project(camera)` → screen coords: `x = (ndcX * 0.5 + 0.5) * vw`, `y = (-ndcY * 0.5 + 0.5) * vh`
- Speed multipliers per path: `[1.0, 0.85, 1.15, 0.7, 1.3]` — creates staggered wave feel
- Distance snap threshold `500px` prevents jump on rapid scroll change
- Cards pan: `targetCardsX = -scrollProgress × totalPanDistance`, lerped with factor `0.1`
- Grid canvas: dot grid with offset `scrollOffset % spacing` for seamless scroll shift

### Core Code
```js
// Generate a sinusoidal CatmullRom path
function generatePath(phaseOffset) {
  const points = [];
  for (let i = 0; i <= 20; i++) {
    points.push(new THREE.Vector3(
      (i / 20) * viewW - viewW / 2,
      Math.sin(i * 0.4 + phaseOffset) * 80,
      (Math.random() - 0.5) * 2
    ));
  }
  return new THREE.CatmullRomCurve3(points);
}

// Project 3D path point to screen coordinates
function updateTargetPositions(scrollProgress) {
  paths.forEach((path, p) => {
    const t = Math.min(1, scrollProgress * speedMultipliers[p]);
    const point = path.getPoint(t).clone();
    point.project(camera); // → NDC (-1 to 1)
    const screenX = (point.x * 0.5 + 0.5) * vw;
    const screenY = (-point.y * 0.5 + 0.5) * vh; // flip Y
    lettersOnPath[p].forEach(letterDiv => {
      letterPositionMap.get(letterDiv).targetX = screenX;
      letterPositionMap.get(letterDiv).targetY = screenY;
    });
  });
}

// Lerp letters toward targets
function animateLetters() {
  letterPositionMap.forEach((pos, div) => {
    const distX = Math.abs(pos.targetX - pos.currentX);
    const distY = Math.abs(pos.targetY - pos.currentY);
    if (distX > 500 || distY > 500) { // snap on large jumps
      pos.currentX = pos.targetX; pos.currentY = pos.targetY;
    } else {
      pos.currentX += (pos.targetX - pos.currentX) * 0.08;
      pos.currentY += (pos.targetY - pos.currentY) * 0.08;
    }
    div.style.transform = `translateZ(0) translate(${pos.currentX}px, ${pos.currentY}px)`;
  });
}
```

---

## 21 — Minimap Scroll Sync + Theme Toggle
**Vanilla JS Minimap Scroll Synchronization with Dynamic Light/Dark Theme Toggle**

### Concept
Sticky sidebar minimap mirrors scroll position through a gallery. A fixed indicator window shows the current viewport in the minimap. Theme switches at a defined scroll depth via class toggling. Zero dependencies.

### Key Mechanics
- `getElementTop(el)`: sum `offsetTop` up `offsetParent` chain — document-absolute position
- `scrollProgress = (scrollY - imagesTop) / (imagesEnd - imagesTop - vh)`
- `previewTranslateY = -(progress × previewMaxTranslate)` where `multiplier ≈ 2.84`
- `mix-blend-mode: difference` on indicator — automatic contrast on dark and light themes
- Theme: `if (scrollY > vh × 4) wrapper.classList.add('light-theme')` with CSS transition

### Core Code
```js
function getElementTop(el) {
  let top = 0;
  while (el) { top += el.offsetTop; el = el.offsetParent; }
  return top;
}

function handleScroll() {
  const scrollY = window.scrollY;
  const imagesTop = getElementTop(imagesContainer);
  const imagesEnd = imagesTop + imagesContainer.offsetHeight;
  const vh = window.innerHeight;
  const previewMaxTranslate = previewContainer.offsetHeight * 2.84;

  let progress;
  if (scrollY < imagesTop) progress = 0;
  else if (scrollY > imagesEnd - vh) progress = 1;
  else progress = (scrollY - imagesTop) / (imagesEnd - imagesTop - vh);

  previewContainer.style.transform = `translateY(${-(progress * previewMaxTranslate)}px)`;

  // Theme switch
  wrapper.classList.toggle('light-theme', scrollY > vh * 4);
}

window.addEventListener('scroll', handleScroll);
handleScroll();
```

```css
.wrapper { transition: background-color 0.5s, color 0.5s; }
.wrapper.light-theme { background: white; color: black; }
.active-indicator { mix-blend-mode: difference; border: 2px solid white; }
```

---

## 22 — Three.js Cylindrical Gallery
**Three.js Scroll-Driven Cylindrical 3D Image Gallery with Velocity-Based Rotation**

### Concept
Image blocks arranged around an invisible cylinder, rotating as user scrolls. Camera moves vertically through sections. Scroll velocity drives dynamic rotation that decelerates naturally. Custom curved `BufferGeometry` wraps images along cylinder surface.

### Key Mechanics
- `galleryGroup.rotation.y += baseRotationSpeed + dynamicRotationSpeed` — always spinning
- `dynamicRotationSpeed = lenis.velocity × 0.0002` — Lenis provides velocity directly
- Camera Y: `lerp(camera.position.y, targetY, 0.05)` per frame
- Block position: `x = sin(angle) × radius`, `z = cos(angle) × radius`, `rotation.y = -angle`
- `texture.anisotropy = renderer.capabilities.getMaxAnisotropy()` — quality on curved surfaces

### Core Code
```js
// Custom curved plane geometry
function createCurvedPlane(width, height, radius, wSegs = 20, hSegs = 1) {
  const geo = new THREE.BufferGeometry();
  const positions = [], uvs = [], indices = [];
  const arcAngle = width / radius;

  for (let j = 0; j <= hSegs; j++) {
    for (let i = 0; i <= wSegs; i++) {
      const u = i / wSegs, v = j / hSegs;
      const angle = (u - 0.5) * arcAngle;
      positions.push(Math.sin(angle) * radius, (v - 0.5) * height, Math.cos(angle) * radius);
      uvs.push(u, 1 - v);
    }
  }
  // Build triangle indices
  for (let j = 0; j < hSegs; j++) {
    for (let i = 0; i < wSegs; i++) {
      const a = i + j * (wSegs + 1), b = a + wSegs + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Animation loop
function animate() {
  const scrollFraction = currentScroll / (document.body.scrollHeight - window.innerHeight);
  const targetCameraY = lerp(-totalBlockH / 2, totalBlockH / 2, scrollFraction);
  camera.position.y += (targetCameraY - camera.position.y) * 0.05;

  dynamicRotationSpeed = scrollVelocity * 0.0002;
  galleryGroup.rotation.y += baseRotationSpeed + dynamicRotationSpeed;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
```

---

## 23 — Physics Text Explosion (MatterJS)
**Scroll-Pinned Physics Text Explosion with MatterJS Letter Gravity and Color Phase Transitions**

### Concept
Paragraph text fades in, highlighted words cycle through color phases (orange → white), then at 60% scroll progress letters explode with MatterJS gravity. Scroll back reverses everything.

### Key Mechanics
- Bodies created as `isStatic: true` at word positions — physics ready but frozen until threshold
- `body.initialX/Y` stored at creation — CSS transform delta applied in `Events.on('afterUpdate')`
- At 60% scroll: `engine.gravity.y = 1`, bodies set dynamic, initial velocity/angular velocity applied
- Color phases via GSAP timelines with `stagger: { each: 0.05, from: 'random' }` — organic feel
- `Engine.run(engine)` — MatterJS handles its own rAF after activation

### Core Code
```js
import Matter from 'matter-js';
const { Engine, Bodies, Body, World, Events } = Matter;

const engine = Engine.create();
engine.gravity.y = 0; // dormant until threshold

// Store initial positions for delta tracking
characterBodies.forEach((body, i) => {
  body.initialX = body.position.x;
  body.initialY = body.position.y;
});

// Sync DOM to physics each frame
Events.on(engine, 'afterUpdate', () => {
  characterElements.forEach((el, i) => {
    const body = characterBodies[i];
    const dx = body.position.x - body.initialX;
    const dy = body.position.y - body.initialY;
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(${body.angle}rad)`;
  });
});

// Activate physics at 60% scroll progress
function enablePhysics() {
  engine.gravity.y = 1;
  characterBodies.forEach(body => {
    Body.setStatic(body, false);
    Body.setVelocity(body, { x: (Math.random() - 0.5) * 8, y: -Math.random() * 5 });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.3 });
  });
  Engine.run(engine);
}

// Reset on scroll back
function resetAnimation() {
  engine.gravity.y = 0;
  characterBodies.forEach(body => {
    Body.setStatic(body, true);
    Body.setPosition(body, { x: body.initialX, y: body.initialY });
    Body.setAngle(body, 0);
  });
  characterElements.forEach(el => { el.style.transform = ''; el.style.opacity = 0; });
  gsap.to(highlightedWordEls, { opacity: 1, duration: 0.3 });
}

// Color phases
const colorTl = gsap.timeline();
colorTl
  .to(words, { color: '#ff6b00', stagger: { each: 0.05, from: 'random' }, duration: 0.3 })
  .to(highlightedWords, { color: '#ffffff', stagger: { each: 0.05, from: 'random' }, duration: 0.3 });
```

---

## 24 — Sticky Bar with Logo Gap + Font Scale
**Fixed Sticky Bar with Scroll-Responsive Logo Row Spacing and Footer-Triggered Font Scaling**

### Concept
Fixed three-column sticky bar in viewport center. As logo rows pass through it, the gap expands then contracts to prevent overlap. When a footer enters viewport, the bar exits upward while its text scales dramatically.

### Key Mechanics
- `getStickyBarCenter()` as function (not cached) — recalculated each trigger
- Two ScrollTriggers per row: one for entry (gap 0→200px), one for exit (gap 200→0px)
- Footer font: `14px → window.innerWidth × 0.08` (8vw)
- `style.gap` direct manipulation — no GSAP needed for per-frame gap

### Core Code
```js
function getStickyBarCenter() {
  return stickyBar.offsetTop + stickyBar.offsetHeight / 2;
}

document.querySelectorAll('.row').forEach(row => {
  // Entry: gap opens as row enters sticky bar zone
  ScrollTrigger.create({
    trigger: row,
    start: () => `top ${getStickyBarCenter()}px`,
    end: () => `bottom ${getStickyBarCenter()}px`,
    scrub: true,
    onUpdate: self => { row.style.gap = (200 * self.progress) + 'px'; }
  });

  // Exit: gap closes as row clears
  ScrollTrigger.create({
    trigger: row,
    start: () => `top ${getStickyBarCenter() - row.offsetHeight}px`,
    end: () => `top ${getStickyBarCenter()}px`,
    scrub: true,
    onUpdate: self => { row.style.gap = (200 * (1 - self.progress)) + 'px'; }
  });
});

// Footer: exit + font scale
ScrollTrigger.create({
  trigger: '.trigger-footer',
  start: 'top bottom-=100',
  end: () => `+=${footerHeight + window.innerHeight}`,
  scrub: true,
  onUpdate(self) {
    const startTop = getStickyBarCenter();
    const endTop = -stickyBar.offsetHeight;
    stickyBar.style.top = (startTop + (endTop - startTop) * self.progress) + 'px';

    const fontSize = 14 + (window.innerWidth * 0.08 - 14) * self.progress;
    stickyBar.querySelectorAll('p').forEach(p => p.style.fontSize = fontSize + 'px');
  }
});
```

---

## 25 — Circular Text Layout + Hover Image Reveal
**Scroll-Driven Circular Text Layout with Hover Clip-Path Image Reveal and Cursor-Follow**

### Concept
Text items positioned in a circle via trigonometry. Scroll rotates the entire circle. Hover triggers a cursor-following image preview with clip-path reveal. `mix-blend-mode: difference` on nav/footer for automatic contrast.

### Key Mechanics
- `x = cx + cos(angle) × radius`, `y = cy + sin(angle) × radius`
- Item rotation: `angle × (180/PI) + 90` — text faces outward (tangent to circle)
- `scrollAmount += e.deltaY × 0.001` — all items recalculated from single additive value
- Cursor image: `inset(0 100% 0 0)` → `inset(0 0% 0 0)` (slides in from right), 0.4s `power2.out`
- Remove image in `onComplete` of leave animation — prevents DOM buildup

### Core Code
```js
let scrollAmount = 0;

function updatePosition() {
  items.forEach((item, i) => {
    const angle = i * angleIncrement + scrollAmount;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    const rotation = (angle * 180 / Math.PI) + 90;
    gsap.set(item, { x, y, rotation });
  });
}

// Hover image reveal
items.forEach((item, i) => {
  item.addEventListener('mouseenter', () => {
    const img = document.createElement('img');
    img.src = data[i].image;
    gsap.set(img, { clipPath: 'inset(0 100% 0 0)' });
    cursor.appendChild(img);
    gsap.to(img, { clipPath: 'inset(0 0% 0 0)', duration: 0.4, ease: 'power2.out' });
  });
  item.addEventListener('mouseleave', () => {
    const existing = cursor.querySelector('img');
    if (existing) gsap.to(existing, {
      clipPath: 'inset(0 100% 0 0)', duration: 0.3,
      onComplete: () => existing.remove()
    });
  });
});

// Cursor follow
window.addEventListener('mousemove', e => {
  gsap.to(cursor, {
    x: e.clientX - cursor.offsetWidth / 2,
    y: e.clientY - cursor.offsetHeight / 2,
    duration: 0.25, ease: 'power1.out'
  });
});

window.addEventListener('wheel', e => { scrollAmount += e.deltaY * 0.001; updatePosition(); });
```

---

## 26 — Clip-Path Image Reveal + Per-Char Text Scrub
**Dual-Phase Scroll-Scrubbed Clip-Path Image Reveal with Per-Character Sequential Text Unlock**

### Concept
Each work item: angled polygon clip-path reveals as section enters (entry trigger), collapses to pillar as it exits (exit trigger). Heading chars each get their own ScrollTrigger with index-based offset — sequentially unlock character by character.

### Key Mechanics
- Entry clip: angled start → full rectangle (`start: 'top bottom'`, `end: 'top top'`)
- Exit clip: full → narrow pillar (`start: 'bottom bottom'`, `end: 'bottom top'`)
- Per-char: `start: 'top ${80 - i*2}%'`, `end: 'top ${30 - i*2}%'` — staggered by index
- `gsap.from(char, { y: '100%', ease: 'linear' })` as ScrollTrigger `animation` property
- `ease: 'none'` / `ease: 'linear'` on ALL — strict 1:1 scroll tracking

### Core Code
```js
workItems.forEach(section => {
  const imageWrapper = section.querySelector('.work-item-image');
  const split = new SplitText(section.querySelector('h1'), { type: 'chars' });

  gsap.set(split.chars, { y: '100%' });

  // Per-character sequential ScrollTrigger
  split.chars.forEach((char, i) => {
    ScrollTrigger.create({
      trigger: section,
      start: `top ${80 - i * 2}%`,
      end:   `top ${30 - i * 2}%`,
      scrub: true,
      animation: gsap.from(char, { y: '100%', ease: 'linear' })
    });
  });

  // Entry clip-path: angled → full
  gsap.to(imageWrapper, {
    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: true }
  });

  // Exit clip-path: full → narrow pillar
  gsap.to(imageWrapper, {
    clipPath: 'polygon(20% 0%, 80% 0%, 80% 100%, 20% 100%)',
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'bottom bottom', end: 'bottom top', scrub: true }
  });
});
```

```css
.work-item { height: 150vh; } /* taller than viewport for scroll room */
.work-item-image {
  position: absolute; inset: 0;
  clip-path: polygon(0% 15%, 100% 0%, 100% 85%, 0% 100%); /* angled start */
  will-change: clip-path;
}
```

---

## 27 — Pinned Horizontal Header + Staggered Card Float
**Pinned Horizontal Parallax Header with Staggered Card Float, Rotation, and Opacity Reveal**

### Concept
Pinned section (5× viewport height). A 250vw header translates horizontally from right to left. 5 cards with unique Y trajectories and rotations animate in from off-screen with staggered delays. Two-phase card paths (start→mid→end) create kinked trajectories.

### Key Mechanics
- `stickyHeight = window.innerHeight × 5` set in JS, matched in ScrollTrigger `end`
- `maxTranslate = stickyHeader.offsetWidth - window.innerWidth`
- Card delay: `index × 0.1`. Card progress: `clamp((progress - delay) × 2, 0, 1)` — ×2 makes cards move faster
- Midpoint: `progress < 0.5` → interpolate `[start, mid]`, else `[mid, end]`
- `transforms` array: `[[yStart, yMid, yEnd], [rotStart, rotMid, rotEnd]]` per card

### Core Code
```js
const transforms = [
  [[50, -20, -40], [3, -2, 1]],
  [[30, 10, -30], [-4, 2, -1]],
  [[-20, 30, 10], [2, -3, 2]],
  [[60, -10, -50], [-2, 4, -2]],
  [[40, 20, -20], [3, -1, 3]]
];

const stickyHeight = window.innerHeight * 5;
stickySection.style.height = stickyHeight + 'px';

ScrollTrigger.create({
  trigger: stickySection,
  start: 'top top', end: stickyHeight + 'px',
  pin: true, scrub: true,
  onUpdate(self) {
    const p = self.progress;
    const maxTranslate = stickyHeader.offsetWidth - window.innerWidth;
    gsap.set(stickyHeader, { x: -(p * maxTranslate) });

    cards.forEach((card, i) => {
      const delay = i * 0.1;
      const cardProgress = Math.max(0, Math.min(1, (p - delay) * 2));
      if (cardProgress <= 0) { gsap.set(card, { opacity: 0 }); return; }

      const cardX = window.innerWidth * 0.25 + (window.innerWidth * -6.5 - window.innerWidth * 0.25) * cardProgress;
      const [yVals, rVals] = transforms[i];
      const mid = 0.5;
      const t = cardProgress < mid ? cardProgress / mid : (cardProgress - mid) / mid;
      const yi = cardProgress < mid ? 0 : 1;
      const cardY = yVals[yi] + (yVals[yi + 1] - yVals[yi]) * t;
      const cardRot = rVals[yi] + (rVals[yi + 1] - rVals[yi]) * t;

      gsap.set(card, { x: cardX, y: cardY + '%', rotation: cardRot, opacity: 1 });
    });
  }
});
```

---

## 28 — Velocity Color Trail + 3D Card Emergence
**Pinned Horizontal Title Scroll with Velocity-Driven Color Trail and 3D Z-Depth Card Emergence**

### Concept
4 title containers scroll horizontally. Each has 3 H1 layers (green, blue, black) — the bottom two offset by velocity × multiplier, creating a chromatic aberration trail. 10 cards emerge from `z: -50000` to `z: -2000` with staggered timing.

### Key Mechanics
- `self.getVelocity()` from ScrollTrigger — no manual velocity tracking
- Normalize: `normalized = velocity === 0 ? 0 : velocity / Math.abs(velocity)`
- `speed = Math.min(Math.abs(velocity) / 500, maxOffset)` → `baseOffset = normalized × speed`
- Layer offsets: `layer1.x = -baseOffset × 4`, `layer2.x = -baseOffset × 2`, `layer3.x = 0`
- Card z-lerp: `z = -50000 + (50000 - 2000) × cardProgress` → at progress=1: `z = -2000`
- Stagger: `(progress - i × 0.075) × 3` clamped 0→1

### Core Code
```js
const maxOffset = 30;
const moveDistance = window.innerWidth * 3;

ScrollTrigger.create({
  trigger: '.sticky', start: 'top top',
  end: window.innerHeight * 5 + 'px',
  pin: true, scrub: 1,
  onUpdate(self) {
    const p = self.progress;
    const velocity = self.getVelocity();
    const absV = Math.abs(velocity);
    const normalized = velocity === 0 ? 0 : velocity / absV;
    const speed = Math.min(absV / 500, maxOffset);

    // Horizontal title pan
    gsap.set(titlesContainer, { x: -(p * moveDistance) });

    // Chromatic trail
    if (p <= 0 || p >= 1) {
      gsap.set([titleLayers1, titleLayers2], { x: 0 });
    } else {
      const offset = normalized * speed;
      gsap.set(titleLayers1, { x: -offset * 4 });
      gsap.set(titleLayers2, { x: -offset * 2 });
    }

    // 3D card emergence
    allCards.forEach((card, i) => {
      const cardP = Math.max(0, Math.min(1, (p - i * 0.075) * 3));
      const finalZ = i === allCards.length - 1 ? -1500 : -2000;
      const z = -50000 + (50000 + finalZ) * cardP;
      const scale = Math.min(1, cardP * 10);
      gsap.set(card, { z, scale });
    });
  }
});
```

```css
.title-1 { color: #ccff00; } /* green trail */
.title-2 { color: #0066ff; } /* blue trail */
.title-3 { color: #000000; } /* solid top */
.title-item h1 { position: absolute; font-size: 15vw; font-style: italic; }
```

---

## 29 — SplitText Carousel (Word + Line Reveal)
**Scroll and Swipe Infinite Carousel with GSAP SplitText Word and Line Reveal**

### Concept
Fullscreen infinite carousel. Exit: scale + fade + rotate. Entry: clip-path expand + SplitText word stagger + line stagger. Data-driven from array. Identical to pattern 13 with refined timing and dual-flag system.

*(See pattern 13 for full code. Key differences: `scale: 0.85`, `rotation: 2`, `stagger: 0.05` for words, `0.03` for lines, 200ms post-completion buffer on `scrollAllowed`.)*

### Quick Setup
```js
// Two-flag system
let isAnimating = false, scrollAllowed = true;

// Entry timeline — all positioned relative to clip-path start
const tl = gsap.timeline({
  onComplete: () => {
    isAnimating = false;
    scrollAllowed = false;
    setTimeout(() => scrollAllowed = true, 200); // 200ms buffer
  }
});
tl.to(newSlide, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.0, ease: 'power3.out' }, 0)
  .to(words,  { y: 0, stagger: 0.05, duration: 0.8, ease: 'power3.out' }, 0.2)
  .to(lines,  { y: 0, stagger: 0.03, duration: 0.6, ease: 'power2.out' }, 0.3);
```

---

## 30 — Icon Rise → Scale → Snap → Text Reveal
**Scroll-Pinned Icon Rise, Center-Scale and Headline Snap-In with Randomized Text Reveal**

### Concept
4-phase animation over 8× viewport heights. Phase 1: icons rise from bottom. Phase 2: icon container translates and scales to viewport center. Phase 3: icons clone themselves and fly into headline placeholder positions (vertical then horizontal). Phase 4: headline text segments reveal in randomized order.

### Key Mechanics
- `exactScale = finalIconSize / currentIconSize` — pixel-accurate targeting
- Icon clones appended to `body` — escape the pinned section's overflow
- Two-step clone movement: 60–67.5% vertical only, 67.5–75% horizontal only
- Clone positions: `getBoundingClientRect().x/y + window.scrollY` — page-relative (needed since pinned)
- Text shuffle: Fisher-Yates on segment array once at init. Each segment: `start = 0.75 + index × 0.035`
- Background toggle at exactly 50% scroll progress

### Core Code
```js
const exactScale = finalIconSize / icons[0].getBoundingClientRect().width;
let iconClones = [], iconOriginalCenters = [];

function animateByProgress(p) {
  // Phase 1: rise (0–30%)
  if (p <= 0.3) {
    if (iconClones.length) removeClones();
    const moveP = p / 0.3;
    gsap.set(iconContainer, { y: -(window.innerHeight * 0.3 * moveP), scale: 1, opacity: 1 });
    const headerP = Math.min(1, p / 0.15);
    gsap.set(heroHeader, { y: -50 * headerP, opacity: 1 - headerP });
    icons.forEach((icon, i) => {
      const iconP = Math.max(0, Math.min(1, (p - i * 0.04) / 0.3));
      gsap.set(icon, { y: -window.innerHeight * 0.15 * iconP });
    });
  }

  // Phase 2: move + scale to center (30–60%)
  else if (p <= 0.6) {
    const scaleP = (p - 0.3) / 0.3;
    const rect = iconContainer.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    const dx = (window.innerWidth / 2 - cx) * scaleP;
    const dy = (window.innerHeight / 2 - cy) * scaleP;
    gsap.set(iconContainer, { x: dx, y: dy, scale: 1 - (1 - exactScale) * scaleP, opacity: 1 });
    heroSection.style.backgroundColor = p >= 0.5 ? lightColor : darkColor;
  }

  // Phase 3: clone and fly to placeholders (60–75%)
  else if (p <= 0.75) {
    const moveP = (p - 0.6) / 0.15;
    gsap.set(iconContainer, { opacity: 0 });
    if (!iconClones.length) createClones();
    iconClones.forEach((clone, i) => {
      const ph = iconPlaceholders[i].getBoundingClientRect();
      const phCX = ph.left + ph.width / 2, phCY = ph.top + ph.height / 2;
      const { x: origCX, y: origCY } = iconOriginalCenters[i];
      const vSub = Math.min(1, moveP * 2);          // 0–50%: vertical
      const hSub = Math.max(0, (moveP - 0.5) * 2); // 50–100%: horizontal
      clone.style.top  = (origCY + (phCY - origCY) * vSub - finalIconSize / 2 + window.scrollY) + 'px';
      clone.style.left = (origCX + (phCX - origCX) * hSub - finalIconSize / 2) + 'px';
    });
  }

  // Phase 4: text reveal (75–100%)
  else {
    iconClones.forEach((clone, i) => {
      const ph = iconPlaceholders[i].getBoundingClientRect();
      clone.style.top  = (ph.top  + window.scrollY) + 'px';
      clone.style.left = ph.left + 'px';
    });
    shuffledSegments.forEach((seg, i) => {
      const start = 0.75 + i * 0.035, end = start + 0.035;
      const segP = Math.max(0, Math.min(1, (p - start) / (end - start)));
      gsap.set(seg.el, { opacity: segP });
    });
  }
}
```