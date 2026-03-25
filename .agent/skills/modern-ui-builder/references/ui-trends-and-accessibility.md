# UI Trends, Accessibility & Component Specifications

## Current UI Design Trends

Choose a trend that fits the content's personality. Never apply a trend for its own sake.

### Modern Minimal

- Every element exists for a reason — zero decoration
- Generous whitespace, monochromatic or near-monochromatic palette
- Typography does most of the visual work
- Used by: Apple, Google, Revolut, major tech products
- Best for: SaaS, productivity tools, premium products

### Glassmorphism

- Semi-transparent surfaces with `backdrop-filter: blur()`
- Layered depth, gradient backgrounds, soft glows
- Colors: deep purple/blue/navy backgrounds, frosted white cards
- Used by: Apple (iOS blur effects, Apple Intelligence animations), Windows 11

```css
.glass-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
```

### Brutalism

- Intentionally raw: flat design, thick outlines, high contrast
- No grid adherence required — chaotic placement is part of the aesthetic
- Bold typography, real photography, limited color palette (often monochromatic)
- Best for: artist portfolios, punk/counterculture brands, intentionally edgy products
- Warning: requires restraint — easy to make unusable

### Aurora / Gradient Mesh Backgrounds

- Soft, blurred splashes of vibrant color on dark backgrounds
- Feels organic, friendly, modern
- Works as full background or as accent behind key UI elements

```css
.aurora-bg {
  background:
    radial-gradient(
      ellipse at 20% 50%,
      rgba(120, 40, 200, 0.3) 0%,
      transparent 60%
    ),
    radial-gradient(
      ellipse at 80% 20%,
      rgba(40, 120, 255, 0.3) 0%,
      transparent 60%
    ),
    #0a0a14;
}
```

### Claymorphism

- Soft 3D shapes, inflated/puffy appearance
- Pastel colors, inner shadows, thick rounded corners
- Popular for illustrations, icons, app mascots
- Best for: children's apps, casual games, friendly consumer products

### Neomorphism

- Soft UI that looks embossed/debossed into the surface
- Requires very controlled color: all elements same hue as background, shadows split light/dark
- Very low contrast — use carefully, accessibility is a serious risk
- Currently declining in popularity

### Eco-Conscious / Cardboard Style

- Muted earthy tones (beige, cream, tan, olive)
- High contrast typography, minimal decoration
- Real-life photography preferred over illustration
- Best for: sustainability brands, organic products, ethical businesses

### Wild Typography

- Typography as visual art — oversized, overlapping, masked
- Type integrated with imagery
- Best for: portfolios, editorial, fashion brands, cultural institutions

---

## Accessibility Specifications

### WCAG Contrast Requirements

| Text Type                          | Minimum Ratio | AA Pass | AAA Pass |
| ---------------------------------- | ------------- | ------- | -------- |
| Normal text (< 18px)               | 4.5:1         | ✓       | 7:1      |
| Large text (≥ 18px or ≥ 14px bold) | 3:1           | ✓       | 4.5:1    |
| UI components & icons              | 3:1           | ✓       | —        |

**Practical rule:** Black text on white = 21:1 (perfect). White on `#6366f1` (indigo) ≈ 5.9:1 (passes). Always verify accent colors.

### Touch Target Minimums

| Platform               | Minimum Size | Recommended |
| ---------------------- | ------------ | ----------- |
| iOS (Apple HIG)        | 44×44px      | 48×48px     |
| Android (Material)     | 48×48px      | 48×48px     |
| Web (WCAG 2.5.5)       | 44×44px      | 48×48px     |
| Safe universal default | 48×48px      | 50×50px     |

**Important distinction:** The _visual_ icon can be smaller (e.g. 24px), but the _tappable area_ must be at least 44–48px. Use padding to expand the tap target without changing the icon size.

### Font Size Minimums

| Use Case            | Desktop | Mobile  |
| ------------------- | ------- | ------- |
| Display/Hero        | 48px+   | 32px+   |
| H1 / Page Title     | 32–40px | 24–32px |
| H2 / Section Title  | 24–28px | 20–24px |
| Body text           | 16px    | 16px    |
| Secondary/caption   | 14px    | 14px    |
| Minimum readable    | 12px    | 12px    |
| **Never use below** | 12px    | 12px    |

### WCAG 4 Principles (Perceivable, Operable, Understandable, Robust)

**Perceivable:** Users must be able to perceive all content

- All images need alt text (descriptive, not "image of...")
- Videos need captions
- Color alone must not convey information (add icon or text alongside color cues)
- Sufficient color contrast at all times

**Operable:** UI must be operable by all input methods

- All functionality available via keyboard (tab order must be logical)
- No content flashes more than 3 times/second (seizure risk)
- Touch targets meet minimum size requirements
- Don't rely on hover-only interactions for critical information

**Understandable:** Content must be understandable

- Use plain language — no jargon without explanation
- Consistent navigation across pages
- Form errors identified clearly with specific messages adjacent to the field
- Labels for all form controls

**Robust:** Content must be compatible with assistive technologies

- Use semantic HTML (h1–h6, nav, main, section, button vs div)
- ARIA labels for icon-only buttons
- Don't hide critical content inside images as text

---

## Component Sizing Reference

### Spacing System (8px grid)

```
4px   — micro: icon-to-label gap, internal badge padding
8px   — small: element internal padding, icon margin
12px  — compact: tight card padding
16px  — base: standard element padding, list item gaps
24px  — medium: section spacing within a card
32px  — large: between major card sections
48px  — xl: section-to-section spacing
64px  — xxl: major page section separation
```

### Button Sizing Reference

| Size      | Height | Padding H | Font Size | Border Radius |
| --------- | ------ | --------- | --------- | ------------- |
| Small     | 32px   | 12px      | 13px      | 6px           |
| Medium    | 40px   | 16px      | 14px      | 8px           |
| Large     | 48px   | 20px      | 16px      | 10px          |
| XL (hero) | 56px   | 28px      | 18px      | 12px          |

### Input Field Sizing

| State    | Border                    | Background | Font Size   | Min Height |
| -------- | ------------------------- | ---------- | ----------- | ---------- |
| Default  | 1px solid `border-color`  | Surface    | 14–16px     | 40px       |
| Focus    | 2px solid `accent` + glow | Surface    | same        | same       |
| Error    | 2px solid `#ef4444`       | Surface    | same        | same       |
| Disabled | 1px solid `border-light`  | `bg-muted` | same, muted | same       |

### Card Elevation System (light theme)

```
Level 0 (flat):     background: #f8fafc  (page background)
Level 1 (raised):   background: #ffffff, box-shadow: 0 1px 3px rgba(0,0,0,0.08)
Level 2 (floating): background: #ffffff, box-shadow: 0 4px 16px rgba(0,0,0,0.12)
Level 3 (modal):    background: #ffffff, box-shadow: 0 8px 32px rgba(0,0,0,0.16)
```

### Card Elevation System (dark theme — Material 3 style)

```
Level 0: background: #0f0f13  (page)
Level 1: background: #16161c  (+5% lighter tint)
Level 2: background: #1c1c24  (+8% lighter tint)
Level 3: background: #242430  (+11% lighter tint — modals/overlays)
```

Note: In dark themes, elevation is shown through brightness/tint, NOT shadows (shadows are invisible on dark backgrounds).

---

## Icon System Rules

### Choosing an Icon Family

Pick ONE family and use it everywhere. Mixing families breaks visual cohesion.

| Family           | Style                          | Best For                      |
| ---------------- | ------------------------------ | ----------------------------- |
| Material Symbols | Rounded/Sharp/Outlined options | Android apps, Material Design |
| SF Symbols       | iOS-native, animation-ready    | iOS/macOS apps                |
| Heroicons        | Clean, minimal, two weights    | Web/SaaS products             |
| Lucide           | Consistent stroke, 500+ icons  | Modern web apps               |
| Phosphor         | 6 weights, very versatile      | Any platform                  |

### Consistency Checklist

- [ ] All icons from the same family
- [ ] All icons at the same visual weight (stroke thickness)
- [ ] All icons same size within a context (nav = 24px, inline = 16px, etc.)
- [ ] Filled vs. outlined used consistently (active = filled, inactive = outlined — or vice versa)
- [ ] Icon + label alignment consistent (all left-aligned or all center-aligned)

### Icon vs. Symbol Rule

- **Icon** = looks like the thing it represents (pictorial). Headphones = headphones.
- **Symbol** = abstract stand-in for a concept. Magnifying glass = search (not magnification).
- When in doubt, pair an icon/symbol with a text label. Never rely on icon-only UI for critical actions unless the icon is universally known (hamburger menu, close X, back arrow).

---

## Design Trend Selection Guide

Match the trend to the brand's personality:

| Brand Personality                | Recommended Trend            |
| -------------------------------- | ---------------------------- |
| Premium, luxury, serious         | Modern Minimal               |
| Tech-forward, futuristic         | Glassmorphism + Aurora       |
| Edgy, counterculture, artistic   | Brutalism                    |
| Friendly, approachable, consumer | Claymorphism                 |
| Sustainable, ethical, organic    | Eco/Cardboard                |
| Editorial, fashion, cultural     | Wild Typography              |
| Corporate, enterprise            | Clean Minimal (conservative) |
| Gaming, entertainment            | Holographic/Neon             |
