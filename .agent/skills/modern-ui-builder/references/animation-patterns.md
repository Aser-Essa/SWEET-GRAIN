# Animation Patterns Reference

## Entrance Animations

### Fade Up (staggered cards/items)

```css
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.card {
  animation: fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) both;
}
.card:nth-child(1) {
  animation-delay: 0ms;
}
.card:nth-child(2) {
  animation-delay: 80ms;
}
.card:nth-child(3) {
  animation-delay: 160ms;
}
.card:nth-child(4) {
  animation-delay: 240ms;
}
```

### Fade In Scale (modals, popovers)

```css
@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.modal {
  animation: fadeInScale 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### Slide In from Right (drawers, toasts)

```css
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(24px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
```

### Slide In from Bottom (mobile sheets, toasts)

```css
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

## Hover States

### Card Lift

```css
.card {
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}
```

### Glassmorphism Hover

```css
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  transition:
    background 0.2s ease,
    backdrop-filter 0.2s ease;
}
.glass-card:hover {
  background: rgba(255, 255, 255, 0.09);
  backdrop-filter: blur(18px);
}
```

### Button Glow

```css
.btn-primary {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  transition:
    box-shadow 0.2s ease,
    transform 0.1s ease;
}
.btn-primary:hover {
  box-shadow: 0 0 24px rgba(99, 102, 241, 0.5);
  transform: translateY(-1px);
}
.btn-primary:active {
  transform: scale(0.97);
}
```

---

## Background Animations

### Animated Gradient Mesh

```css
@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
.hero-bg {
  background: linear-gradient(-45deg, #0d1117, #1a1040, #0d2137, #0a0f1e);
  background-size: 400% 400%;
  animation: gradientShift 12s ease infinite;
}
```

### Pulsing Orb / Glow

```css
@keyframes pulse-glow {
  0%,
  100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.08);
  }
}
.orb {
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.3), transparent 70%);
  animation: pulse-glow 4s ease-in-out infinite;
  filter: blur(40px);
  position: absolute;
}
```

---

## Loading States

### Shimmer Skeleton

```css
@keyframes shimmer {
  from {
    background-position: -200% 0;
  }
  to {
    background-position: 200% 0;
  }
}
.skeleton {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.04) 25%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.04) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 6px;
}
```

---

## Navigation

### Active Tab Indicator (sliding underline)

```css
.tabs {
  position: relative;
  display: flex;
  gap: 4px;
}
.tab-indicator {
  position: absolute;
  bottom: 0;
  height: 2px;
  background: #6366f1;
  transition:
    left 0.25s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Sidebar Active Item

```css
.nav-item {
  transition:
    background 0.15s ease,
    color 0.15s ease;
  border-radius: 8px;
  padding: 8px 12px;
}
.nav-item:hover {
  background: rgba(255, 255, 255, 0.06);
}
.nav-item.active {
  background: rgba(99, 102, 241, 0.15);
  color: #818cf8;
  box-shadow: inset 3px 0 0 #6366f1;
}
```

---

## Form Interactions

### Floating Label

```css
.field {
  position: relative;
}
.field input {
  padding: 20px 16px 8px;
}
.field label {
  position: absolute;
  left: 16px;
  top: 14px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.4);
  transition: all 0.2s ease;
  pointer-events: none;
}
.field input:focus + label,
.field input:not(:placeholder-shown) + label {
  top: 6px;
  font-size: 11px;
  color: #6366f1;
  letter-spacing: 0.04em;
}
```

### Input Focus Ring

```css
.input {
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
  outline: none;
}
.input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
}
```
