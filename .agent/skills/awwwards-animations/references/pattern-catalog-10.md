# Pattern Catalog Part 10 — Patterns 133–143

Production-verified recipes. Copy-paste ready.
See earlier catalogs for patterns 01–132.

---

## 133 — Interactive Fluid Gradient (WebGL Ping-Pong)
**Interactive Fluid Gradient with WebGL Ping-Pong Shader Simulation**

### Concept
A fully interactive fluid gradient background using Two WebGL render targets in ping-pong. Mouse velocity injects force into a fluid simulation shader. A display shader maps the simulation into a 4-color configurable gradient. Config object controls everything — no shader edits needed.

### Key Mechanics
- Two `WebGLRenderTarget(w, h, { type:FloatType })` — ping-pong: each frame writes to one, reads from the other
- `animationCount = 300` on each `mousemove` — physics loop only runs while > 0 (saves GPU on idle)
- Mouse velocity from `prevX/prevY → curX/curY` — wrong update order kills the velocity field
- `fluid decay`: `0.95–0.99` range; below 0.9 clears too fast, above 0.999 creates permanent staining
- `FloatType` mandatory — 8-bit RGBA loses precision causing banding in decay
- Resize: create **new** `WebGLRenderTarget` instances, don't resize existing ones

### Core Code (Shaders)
```glsl
/* Fluid Fragment Shader */
uniform vec4 mouse; // (curX, curY, prevX, prevY)
uniform sampler2D previousFrame;
uniform float fluidDecay, brushStrength, brushSize;
uniform bool uIsMoving;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec4 prev = texture2D(previousFrame, uv) * fluidDecay;
  if (uIsMoving) {
    vec2 dir = mouse.xy - mouse.zw;
    float len = length(dir);
    if (len > 0.001) {
      vec2 norm = dir / len;
      vec2 toPixel = uv - mouse.zw / resolution;
      float proj = dot(toPixel, norm);
      float dist = length(toPixel - norm * clamp(proj, 0.0, len / resolution.x));
      prev.r += smoothstep(brushSize, 0.0, dist) * brushStrength;
    }
  }
  gl_FragColor = clamp(prev, 0.0, 1.0);
}

/* Display Fragment Shader — 4-color gradient */
uniform sampler2D fluidInput;
uniform vec3 color1, color2, color3, color4;
uniform float distortionAmount, intensity, time;

void main() {
  vec2 uv = vUv;
  float fluid = texture2D(fluidInput, uv).r;
  vec2 distorted = uv + fluid * distortionAmount;
  float t = sin(distorted.x * 3.14 + time * 0.5) * 0.5 + 0.5;
  vec3 colorA = mix(color1, color2, t);
  vec3 colorB = mix(color3, color4, t);
  gl_FragColor = vec4(mix(colorA, colorB, fluid * intensity + uv.y * 0.3), 1.0);
}
```

```js
const config = { brushSize: 0.08, brushStrength: 0.8, distortionAmount: 0.12,
  fluidDecay: 0.97, colors: ['#ff6b6b','#4ecdc4','#45b7d1','#96ceb4'] };

// Two-pass render per frame
function animate() {
  requestAnimationFrame(animate);
  if (animationCount > 0) {
    // Pass 1: simulate fluid to offscreen target
    renderer.setRenderTarget(currentFluidTarget);
    fluidMesh.material.uniforms.previousFrame.value = previousFluidTarget.texture;
    renderer.render(simScene, camera);
    // Pass 2: display to screen
    displayMesh.material.uniforms.fluidInput.value = currentFluidTarget.texture;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    // Swap ping-pong
    [currentFluidTarget, previousFluidTarget] = [previousFluidTarget, currentFluidTarget];
    animationCount--;
  }
}
```

---

## 134 — Three.js GLB Model: Float + Scroll Rotation + SplitType Line Reveal
**Scroll-Driven 3D GLB Model Rotation with Floating Animation and SplitType Line Reveal**

### Concept
A 3D GLB model sits in a `position:fixed` container, floating via sine wave and rotating on X-axis proportional to Lenis scroll. `SplitType` line reveals trigger on scroll into outro section. Two animation loops: placeholder during load, full loop after.

### Key Mechanics
- `position:fixed` canvas with `pointer-events:none` — 3D sits behind page content without blocking scroll
- Two loops: `basicAnimate()` (empty scene while loading) → `cancelAnimationFrame(basicId)` → `animate()` (full)
- Model centering: `Box3.setFromObject(model).getCenter(center); model.position.sub(center)`
- Camera auto-distance: `camera.position.z = maxDim * 1.75`
- Float: `model.position.y = Math.sin(time × 1.5) × 0.05` each frame
- Scroll rotation: `lenis.on('scroll', e => currentScroll = e.scroll)` → `model.rotation.x = 0.2 + (currentScroll / totalScrollH) × Math.PI × 2`

### Core Code
```js
let basicId, model, currentScroll = 0;
const totalScrollH = document.body.scrollHeight - window.innerHeight;

// Phase 1: placeholder loop
function basicAnimate() { basicId = requestAnimationFrame(basicAnimate); renderer.render(scene, camera); }
basicAnimate();

// Phase 2: full loop after model loads
new GLTFLoader().load('./model.glb', gltf => {
  model = gltf.scene;
  model.traverse(n => { if (n.isMesh) { n.material.metalness = 0.3; n.material.roughness = 0.6; n.castShadow = true; } });
  // Center model
  const box = new THREE.Box3().setFromObject(model);
  model.position.sub(box.getCenter(new THREE.Vector3()));
  const maxDim = Math.max(...box.getSize(new THREE.Vector3()).toArray());
  camera.position.z = maxDim * 1.75;
  scene.add(model);
  cancelAnimationFrame(basicId);
  // Scale in on load
  gsap.set(model.scale, { x: 0, y: 0, z: 0 });
  gsap.to(model.scale, { x: 1, y: 1, z: 1, duration: 1.2, ease: 'back.out(1.4)' });
  animate();
});

lenis.on('scroll', e => { currentScroll = e.scroll; });

function animate() {
  requestAnimationFrame(animate);
  if (model) {
    model.position.y = Math.sin(clock.getElapsedTime() * 1.5) * 0.05;
    model.rotation.x = 0.2 + (currentScroll / totalScrollH) * Math.PI * 2;
  }
  renderer.render(scene, camera);
}

// SplitType line reveal on scroll
const split = new SplitType('.outro h2', { types: 'lines', lineClass: 'line' });
split.lines.forEach(line => {
  const span = document.createElement('span');
  span.textContent = line.textContent; line.innerHTML = ''; line.appendChild(span);
  gsap.set(span, { y: 70 });
});
gsap.to('.outro h2 .line span', { y: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out',
  scrollTrigger: { trigger: '.outro', start: 'center center', toggleActions: 'play reverse play reverse' }
});
```

---

## 135 — Horizontal Digit Counter + SVG Star Expand Reveal
**Horizontal Sliding Digit Counter with Staggered SVG Star Shape Expand Reveal**

### Concept
Two digit counters slide horizontally through 6 positions (like odometer strips moving left). Then 3 centered SVG star shapes expand from `scale:0` to `scale:45` with staggered delays — the expanding shapes dramatically fill the viewport. After the last star's completion, content reveals with a 3D Y-axis rotated headline.

### Key Mechanics
- Counter strips: `width:fit-content` flex row, move left via `x: -900 + (step × -180)` — reverse digit order in HTML (9→0)
- Wrapper also translates right: `stepDist = (windowWidth - wrapperWidth) / 6` per step
- SVG scale to 45: `Math.ceil(viewport_diagonal / svg_size)` to guarantee full coverage
- `loader.remove()` not `display:none` — avoids z-index conflicts
- H1 starts `rotateY(90deg)` in CSS — prevents FOUC before JS fires

### Core Code
```js
const wrapperW = 180;
const stepDist = (window.innerWidth - wrapperW) / 6;
const tl = gsap.timeline({ delay: 0.5 });

// 6 digit steps
tl.to([count1, count2], { x: -900, duration: 0.35, ease: 'power4.out' });
for (let i = 1; i <= 5; i++) {
  tl.to([count1, count2], { x: -900 + (i * -180), duration: 0.35, ease: 'power4.out' },
    tl.recent()._start, {
      onStart: () => gsap.to([wrapper1, wrapper2], { x: stepDist * i, duration: 0.35 })
    });
}

// SVG star expansion
const revealers = document.querySelectorAll('.revealer svg');
const delays = [0, 0.3, 0.6];
gsap.set(revealers, { scale: 0 });
revealers.forEach((svg, i) => {
  gsap.to(svg, { scale: 45, duration: 1.5, ease: 'power4.inOut', delay: delays[i],
    onComplete: () => {
      if (i === revealers.length - 1) {
        loader.remove();
        // Content reveal
        gsap.to(headerH1, { rotateY: 0, opacity: 1, duration: 0.8, delay: 0.8, ease: 'power3.out',
          onStart: () => {
            gsap.to(toggleBtn, { scale: 1, duration: 0.5 });
            gsap.to('.site-info .line p', { y: 0, stagger: 0.12, duration: 0.6 });
          }
        });
      }
    }
  });
});
```

---

## 136 — Click-Spawned Media Float (Video + Image + Sound)
**Click-Spawned Media Elements with Float-Up Fade and Sound Effect**

### Concept
Every click spawns a random video or image at cursor position, scales in, floats upward 500px, then fades and removes itself. Sound plays on each click. Custom cursor follows mouse. Clean `items` array tracks DOM elements removed in GSAP `onComplete`.

### Key Mechanics
- `new Audio().play()` per click — enables overlapping sounds (vs single Audio object which must be rewound)
- `pointer-events:none` on spawned items — prevents them intercepting subsequent clicks
- GSAP timeline per element with `'<'` offset: scale and float start simultaneously
- `items.splice(items.indexOf(wrapper), 1)` in `onComplete` — clean memory management
- Video requires `autoplay`, `loop`, `muted` — without `muted`, autoplay blocked silently

### Core Code
```js
const items = [];
const cursor = document.querySelector('.cursor');
const container = document.querySelector('.spawned-container');

window.addEventListener('mousemove', e => gsap.to(cursor, { x: e.clientX - 75, y: e.clientY - 75, duration: 0.1 }));

document.addEventListener('click', e => {
  new Audio('./assets/sound.mp3').play().catch(() => {}); // ignore autoplay policy errors
  spawnItem(e);
});

function spawnItem(e) {
  const isVideo = Math.random() > 0.5;
  const wrapper = document.createElement('div');
  const media = document.createElement(isVideo ? 'video' : 'img');
  const index = Math.floor(Math.random() * (isVideo ? videoCount : imageCount)) + 1;
  if (isVideo) { media.src = `./assets/video-${index}.mp4`; media.autoplay = media.loop = media.muted = true; }
  else { media.src = `./assets/image-${index}.jpg`; }
  Object.assign(wrapper.style, { position: 'absolute', width: '700px', pointerEvents: 'none',
    left: (e.clientX - 350) + 'px', top: e.clientY + 'px' });
  wrapper.appendChild(media);
  container.appendChild(wrapper);
  items.push(wrapper);

  const randomScale = 0.5 + Math.random() * 0.5;
  gsap.set(wrapper, { scale: 0, rotation: (Math.random() - 0.5) * 10, transformOrigin: 'center' });
  gsap.timeline()
    .to(wrapper, { scale: randomScale, duration: 0.5, ease: 'power2.out' })
    .to(wrapper, { y: -window.innerHeight, duration: 4, opacity: 1 }, '<')
    .to(wrapper, { opacity: 0, duration: 1 })
    .call(() => { wrapper.remove(); items.splice(items.indexOf(wrapper), 1); });
}
```

---

## 137 — Video Background Hero + Letter Clip Reveal + Block Wipe + Font Expansion
**Video Background Hero with Clip-Path Letter Reveal, Countdown Counter, and Block Wipe**

### Concept
Individual headline letters each in their own clip-masked container. A `movements` array defines per-letter final Y positions for organic scatter. A pseudo-countdown runs via sequential Y positions. Block wipe removes dark overlay to reveal video. Font size expands dramatically mid-animation while clip-paths are removed. `mix-blend-mode:difference` reacts to video content.

### Key Mechanics
- `movements = [0,-10,5,-8,...]` — one value per letter, applied after block wipe for organic spread
- Counter simulated via sequential `translateY` values, not text content changes — cleaner and DOM-free
- Block collapse: `stagger:{each:0.08, from:'random'}` — scattered wipe vs left-to-right
- Remove clip from header-items as font grows — prevents enlarged letters being cut off
- `mix-blend-mode:difference` on letters — auto-inverts against video, no color theming needed

### Core Code
```js
const movements = [0, -10, 5, -8, 3, -5, 7, -3, 6, -12, 4]; // one per letter
const tl = gsap.timeline({ delay: 1.75 });

// Letters reveal from clip masks
tl.to('.header-item .wrapper span', { y: 0, duration: 1, stagger: 0.05, ease: 'power4.out' })

// Counter: step through Y positions (not text content)
  .to('.counter', { y: 0, duration: 0.3 })
  .to('.counter', { y: -35, duration: 0.3, delay: 0.2 })
  .to('.counter', { y: -70, duration: 0.3, delay: 0.2 })
  .to('.counter', { y: -105, duration: 0.3, delay: 0.2 })

  .to('.tagline', { y: 0, opacity: 1, duration: 0.8 }, '>-=0.3')

// Font expands + clips removed + blocks wipe simultaneously
  .to('.header-item span', { fontSize: '18vw', duration: 1.5, ease: 'power3.out' }, '>+=0.2')
  .to('.header-item', { clipPath: 'none', duration: 0 }, '<')
  .to('.block', { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)',
    stagger: { each: 0.08, from: 'random' }, duration: 0.6, ease: 'power3.inOut' }, '<')

// Per-letter Y scatter after reveal
letters.forEach((el, i) => tl.to(el, { y: movements[i], duration: 0.8, ease: 'power2.out' }, '<+=0.1'))

  .to(['.nav a', '.nav .logo', '.footer p'], { y: 0, opacity: 1, stagger: 0.08, duration: 0.5 }, '<+=0.2');
```

---

## 138 — Matter.js Gravity Toggle Cards + Clip-Path Overlay Reveal
**Toggle-Gravity Physics Cards with Matter.js, Clip-Path Overlay Reveal, and Letter Animation**

### Concept
Image cards laid out in a grid have matching Matter.js physics bodies. Clicking a toggle enables gravity — cards fall with random angular velocity and bounce on a floor. Clicking again springs all cards back to origin via custom `easeOutQuad` lerp in a `requestAnimationFrame` loop. GSAP handles the overlay clip-path reveal and text animations.

### Key Mechanics
- `isStatic:true` initial bodies — toggling `Body.setStatic(b, false)` activates gravity per body
- `Matter.Events.on(engine, 'afterUpdate')` syncs DOM positions to physics bodies every frame
- `animateBack` uses `rAF` + `easeOutQuad(t)` lerp — GSAP can't directly animate Matter.js body positions
- `Body.setAngularVelocity(b, (Math.random()-0.5) × 0.3)` — range ±0.15 rad/frame for tumbling
- Floor: `Bodies.rectangle(innerWidth/2, innerHeight+50, innerWidth+100, 20, {isStatic:true})`
- `isAnimating` flag with per-state timeouts (500ms gravity-on, 1400ms reset) prevents spam

### Core Code
```js
import { Engine, Runner, Bodies, Body, Events, World } from 'matter-js';

const engine = Engine.create(); engine.gravity.y = 0;
Runner.run(Runner.create(), engine);

// Create bodies matching card positions
const bodies = [...cards].map(el => {
  const r = el.getBoundingClientRect();
  const b = Bodies.rectangle(r.left + r.width/2, r.top + r.height/2, r.width, r.height,
    { restitution: 0.5, friction: 0.1, frictionAir: 0.02, isStatic: true });
  World.add(engine.world, b); return b;
});
World.add(engine.world, Bodies.rectangle(innerWidth/2, innerHeight + 50, innerWidth + 100, 20, { isStatic: true }));

// Sync DOM to physics
Events.on(engine, 'afterUpdate', () => {
  cards.forEach((el, i) => {
    el.style.left  = (bodies[i].position.x - el.offsetWidth/2) + 'px';
    el.style.top   = (bodies[i].position.y - el.offsetHeight/2) + 'px';
    el.style.transform = `rotate(${bodies[i].angle}rad)`;
  });
});

// Toggle
btn.addEventListener('click', () => {
  if (isAnimating) return; isAnimating = true;
  if (!gravityEnabled) {
    engine.gravity.y = 1;
    bodies.forEach(b => { Body.setStatic(b, false); Body.setAngularVelocity(b, (Math.random()-0.5)*0.3); });
    gravityEnabled = true;
    gsap.to(overlay, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8 }); // reveal content
    setTimeout(() => isAnimating = false, 500);
  } else {
    engine.gravity.y = 0; bodies.forEach(b => Body.setStatic(b, true));
    gravityEnabled = false;
    gsap.to(overlay, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.8 }); // hide content
    animateBack(); setTimeout(() => isAnimating = false, 1400);
  }
});

function animateBack() {
  const start = performance.now(), dur = 1200;
  const easeOut = t => t * (2 - t);
  const initials = bodies.map(b => ({ x: b.position.x, y: b.position.y, angle: b.angle }));
  (function loop() {
    const t = Math.min((performance.now() - start) / dur, 1);
    const e = easeOut(t);
    bodies.forEach((b, i) => {
      Body.setPosition(b, { x: initials[i].x + (initialStates[i].x - initials[i].x) * e,
                            y: initials[i].y + (initialStates[i].y - initials[i].y) * e });
      Body.setAngle(b, initials[i].angle * (1 - e));
    });
    if (t < 1) requestAnimationFrame(loop);
  })();
}
```

---

## 139 — Logo-to-Particle Effect (Raw WebGL, Mouse Force Field)
**Logo-to-Particle Fluid Distortion with WebGL Canvas and Mouse Force Field**

### Concept
A logo PNG is sampled pixel-by-pixel to generate a WebGL particle system. Mouse proximity pushes particles away from origin with physics-based force; they spring back via configurable return force. `Float32Array` + `gl.bufferSubData()` for zero-copy GPU uploads at 60fps.

### Key Mechanics
- `getImageData` → filter `alpha > 10` → each qualifying pixel becomes a particle
- `positionBuffer: DYNAMIC_DRAW` (changes every frame), `colorBuffer: STATIC_DRAW` (fixed after init)
- Mouse force: `force = (distortionRadius - dist) / distortionRadius × forceStrength`
- Return spring: `velocity += (origin - current) × returnForce` — pulls toward home position
- Velocity damping: `velocity × 0.92` per frame — prevents infinite oscillation
- `animationCount = 300` on each `mousemove` — physics only runs while > 0
- Fragment shader: `float alpha = smoothstep(1.0, 0.0, length(gl_PointCoord - 0.5) × 2.0)` — soft circular dots

### Core Code (Physics Loop)
```js
function updatePhysics() {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const dx = p.x - mouseX, dy = p.y - mouseY;
    const dist = Math.sqrt(dx*dx + dy*dy);

    if (dist < config.distortionRadius && dist > 0) {
      const force = (config.distortionRadius - dist) / config.distortionRadius * config.forceStrength;
      const originDist = Math.hypot(p.x - p.ox, p.y - p.oy);
      const strengthMod = 1 - Math.min(originDist / config.maxDisplacement, 1);
      p.vx += (dx / dist) * force * strengthMod;
      p.vy += (dy / dist) * force * strengthMod;
    }

    p.vx *= 0.92; p.vy *= 0.92; // damping
    p.vx += (p.ox - p.x) * config.returnForce; // spring back
    p.vy += (p.oy - p.y) * config.returnForce;
    p.x += p.vx; p.y += p.vy;

    positions[i * 2]     = p.x;
    positions[i * 2 + 1] = p.y;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions); // zero-copy upload
}
```

```glsl
/* Fragment Shader */
varying vec4 vColor;
void main() {
  float dist = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = smoothstep(1.0, 0.0, dist);
  if (alpha < 0.05) discard;
  gl_FragColor = vec4(vColor.rgb, vColor.a * alpha);
}
```

---

## 140 — Emoji Mouse Trail Preloader with Pythagorean Distance Gate
**Mouse-Trail Emoji Spawner Preloader with Pythagorean Distance Threshold and Gravity Fall**

### Concept
During loading, mouse movement spawns emoji images with a minimum movement threshold (Pythagorean distance check). Each emoji pops in with `back.out`, floats up with gravity fall, then removes itself. On `window.onload`, preloader clip-path wipes, spinner scale-rotates out, and header characters cascade in.

### Key Mechanics
- Pythagorean threshold: `Math.sqrt(dx² + dy²) > MIN_DISTANCE` — prevents emoji spam on slow movement
- Fall delay: `Math.max(0, (lastEmojiTime + stayDuration × 1000 - Date.now()) / 1000)` — sequential cascade when paused
- `isLoading` gate — `mousemove` handler returns early once page is loaded
- `y: window.innerHeight + size` exit — guarantees full off-screen removal before `el.remove()`
- Preloader exit: `clipPath:'inset(0% 0% 100% 0%)'` — slides upward off screen

### Core Code
```js
const MIN_DISTANCE = 30, STAY_DURATION = 0.8;
let isLoading = true, lastMouseX = 0, lastMouseY = 0, lastEmojiTime = 0;

document.addEventListener('mousemove', e => {
  if (!isLoading) return;
  const dist = Math.hypot(e.clientX - lastMouseX, e.clientY - lastMouseY);
  if (dist < MIN_DISTANCE) return;
  createEmoji(e.clientX, e.clientY);
  lastMouseX = e.clientX; lastMouseY = e.clientY; lastEmojiTime = Date.now();
});

function createEmoji(x, y) {
  const el = document.createElement('div');
  el.className = 'emoji';
  const size = [40, 60, 80, 100][Math.floor(Math.random() * 4)];
  const variant = Math.floor(Math.random() * 8) + 1;
  const rot = [-30, -15, 0, 15, 30][Math.floor(Math.random() * 5)];
  const fallDelay = Math.max(0, (lastEmojiTime + STAY_DURATION * 1000 - Date.now()) / 1000);
  Object.assign(el.style, { width: size+'px', height: size+'px',
    left: (x - size/2)+'px', top: (y - size/2)+'px',
    backgroundImage: `url('./emojis/emoji-${variant}.png')` });
  document.querySelector('.emojis-container').appendChild(el);

  gsap.set(el, { scale: 0, rotation: rot });
  gsap.to(el, { scale: 1, duration: 0.3, ease: 'back.out(1.7)' });
  gsap.to(el, { y: window.innerHeight + size, rotation: rot + 20, duration: 1.5,
    ease: 'power2.in', delay: STAY_DURATION + fallDelay, onComplete: () => el.remove() });
}

window.onload = () => {
  gsap.to(preloader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'power3.inOut' });
  gsap.to(spinner, { scale: 0, rotation: 360, duration: 0.5, delay: 0.2,
    onComplete: () => { isLoading = false; initPageAnimations(); } });
};
```

---

## 141 — Image Strip Slide-In Loader + Clip-Mask H1 Line Reveal
**Loader Image Strip Slide-In with Clip-Mask H1 Line Reveal and Footer Image Cascade**

### Concept
A full-width loader with a `width:250%` image strip slides in from the right while 7 images cascade down from off-screen. Loader clip-path wipes to reveal the page. Nav items, H1 lines, and footer thumbnails then cascade in via translateY reveals.

### Key Mechanics
- Image strip `width:250%` with `position:absolute, transform:translate(-50%,-50%)` — oversized for the slide
- Strip starts `translateX(500px)`, images start `translateY(-500px)` — slide+cascade dual motion
- Logo image (index 3) excluded from clip animations — stable visual anchor
- Loader and image container clip-paths animate in opposite directions simultaneously — scissors effect
- `pointer-events:none` on loader — never blocks content behind it

### Core Code
```js
gsap.set('.img-wrapper img', { y: -500 });
gsap.set('.img-container', { x: 500 });
gsap.set(['.nav-item', 'h1', '.footer-item'], { y: 30, opacity: 0 });

const tl = gsap.timeline({ delay: 0.3 });
tl.to('.img-wrapper img', { y: 0, duration: 1.0, stagger: 0.08, ease: 'power3.out' })
  .to('.img-container', { x: 0, duration: 1.2, ease: 'power3.out' }, '<+=0.2')
  // Scissors effect: loader up + strip down simultaneously
  .to('.loader',      { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power3.inOut' }, '>')
  .to('.img-container', { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)', duration: 0.6 }, '<')
  // Content cascades in
  .to('.nav-item', { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power2.out' }, '<+=0.2')
  .to('h1', { y: 0, opacity: 1, stagger: 0.1, duration: 0.7, ease: 'power3.out' }, '<+=0.1')
  .to('.footer-item', { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: 'power2.out' }, '<-=0.2');
```

---

## 142 — Random-Increment Counter + 10-Bar Vertical Block Wipe + Letter Cascade
**Dynamic Counter Preloader with 10-Bar Vertical Block Wipe and Staggered Letter Reveal**

### Concept
Simplest preloader pattern. A recursive `setTimeout` counter with variable speed (50–250ms, 1–10 increment). 10 vertical bars (`10vw` each) wipe upward via `height:0`. Individual letter divs cascade in via GSAP stagger — no SplitType needed.

### Key Mechanics
- Recursive `setTimeout` (not `setInterval`) — variable delay per increment creates authentic feel
- `height:0` on bars — simplest wipe approach; `clip-path` is GPU-accelerated alternative
- Letter-per-div HTML structure — enables per-letter stagger without any dependency
- `onComplete` chaining: counter → bars → letters — strict sequence without timelines

### Core Code
```js
function startCounter(el, onComplete) {
  let v = 0;
  function tick() {
    v = Math.min(100, v + Math.floor(Math.random() * 10) + 1);
    el.textContent = v;
    if (v < 100) setTimeout(tick, Math.floor(Math.random() * 200) + 50);
    else onComplete();
  }
  tick();
}

startCounter(counterEl, () => {
  gsap.to(counterEl, { opacity: 0, duration: 0.5, delay: 3,
    onComplete: () => {
      gsap.to('.bar', { height: 0, stagger: 0.08, duration: 0.5, ease: 'power4.inOut',
        onComplete: () => {
          gsap.to('.letter', { opacity: 1, y: 0, stagger: 0.04, duration: 0.4, ease: 'power2.out' });
          gsap.to('.hero-image', { opacity: 1, scale: 1, duration: 0.6, delay: 0.3 });
        }
      });
    }
  });
});
```

---

## 143 — 3D Curved Video Gallery Grid + Mouse Parallax + Header Tilt
**3D Curved Video Gallery Grid with Mouse Parallax, Oscillation, and Header Tilt**

### Concept
Three.js landing page with a curved grid of video planes. `calculatePosition(row, col)` uses `Math.abs(x) × curvature` for Z — creates concave bow. Per-plane `parallaxVector` (random `±0.3`) + sine wave `phaseOffset` + mouse-driven camera `lookAt` creates the multi-layer depth effect. HTML header tilts via CSS `rotateX/Y`.

### Key Mechanics
- Curve formula: `z = -depth + Math.abs(x) × curvature` — outer planes push back, center stays forward
- `VideoTexture` + `minFilter:LinearFilter` — prevents mipmap flicker on resize
- `userData` per mesh stores all variation data — keeps animate loop clean, avoids parallel arrays
- `targetX += (mouseX - targetX) × 0.05` lerp — ~20 frame lag for natural parallax feel
- `updateGallery()` = clear all + rebuild — handles resize and param changes consistently
- Header: `header.style.transform = 'rotateX(${targetY×15}deg) rotateY(${targetX×-15}deg)'`

### Core Code
```js
const Params = { rows: 3, cols: 4, curvature: 0.15, spacing: 2.2,
  videoWidth: 1.6, videoHeight: 0.9, depth: 8, cameraFocusRange: 2 };

function calculatePosition(row, col) {
  const x = (col - Params.cols/2) * Params.spacing;
  const y = (row - Params.rows/2) * Params.spacing;
  const z = -Params.depth + Math.abs(x) * Params.curvature; // concave bow
  return { x, y, z };
}

function createVideoPlane(row, col) {
  const video = Object.assign(document.createElement('video'),
    { src: data[Math.floor(Math.random() * data.length)], loop: true, muted: true, playsInline: true, autoplay: true });
  video.play();
  const texture = new THREE.VideoTexture(video);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(Params.videoWidth, Params.videoHeight),
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide })
  );
  const pos = calculatePosition(row, col);
  mesh.position.set(pos.x, pos.y, pos.z);
  mesh.rotation.y = Math.atan(pos.x * Params.curvature / Params.depth); // face inward
  mesh.userData = {
    basePosition: new THREE.Vector3(pos.x, pos.y, pos.z),
    parallaxVector: new THREE.Vector3((Math.random()-0.5)*0.6, (Math.random()-0.5)*0.6, 0),
    phaseOffset: Math.random() * Math.PI * 2,
    randomOffset: new THREE.Vector3((Math.random()-0.5)*0.3, (Math.random()-0.5)*0.3, 0)
  };
  return mesh;
}

let targetX = 0, targetY = 0;
window.addEventListener('mousemove', e => {
  targetX = (e.clientX - innerWidth/2) / innerWidth;
  targetY = -(e.clientY - innerHeight/2) / innerHeight;
});

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  // Smooth mouse lerp
  currentX += (targetX - currentX) * 0.05;
  currentY += (targetY - currentY) * 0.05;
  // Update camera lookAt
  lookAtTarget.set(currentX * Params.cameraFocusRange, currentY * Params.cameraFocusRange, 0);
  camera.lookAt(lookAtTarget);
  // Per-plane parallax + oscillation
  videos.forEach(m => {
    const { basePosition, parallaxVector, phaseOffset, randomOffset } = m.userData;
    m.position.set(
      basePosition.x + currentX * parallaxVector.x + randomOffset.x,
      basePosition.y + currentY * parallaxVector.y + Math.sin(t * 0.8 + phaseOffset) * 0.1 + randomOffset.y,
      basePosition.z
    );
  });
  // HTML header tilt
  header.style.transform = `rotateX(${currentY*15}deg) rotateY(${currentX*-15}deg)`;
  renderer.render(scene, camera);
}
```