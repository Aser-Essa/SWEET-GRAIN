# UX Patterns Reference

Practical patterns and rules derived from real UI/UX design course critique. These represent common pitfalls and proven solutions.

---

## Visual Hierarchy Rules

**The headline must always be the largest text element on the page.**

- If anything is bigger than the headline — your logo, a card title, a button — you've broken hierarchy.
- Sub-headlines should be noticeably smaller than headlines (not just regular vs. bold — use a meaningful size gap).
- CTA buttons should be the most visually distinct non-text element.

**Size contrast creates hierarchy. Bold alone does not.**

```
Headline:    48–96px, bold, display font
Sub-head:    18–24px, regular or medium
Body:        14–16px, regular
Label:       11–13px, medium, uppercase, tracked
```

---

## Contrast Rules (WCAG)

- Normal text: minimum **4.5:1** contrast ratio
- Large text (18px+ bold or 24px+ regular): minimum **3:1**
- Never use mid-gray (`#888`, `#aaa`) on white or light backgrounds for body text
- Never use light gray text on a colorful background
- Test with a contrast checker before finalizing color choices

**Quick contrast cheat sheet:**
| Combo | Pass? |
|---|---|
| Black on white | ✅ 21:1 |
| White on dark navy `#0f172a` | ✅ ~17:1 |
| Gray `#888` on white | ❌ ~3.5:1 |
| Accent green on white | ⚠️ Depends on shade — always verify |

---

## Color Rules

- **Fewer colors = safer.** Start with 1 accent + neutrals.
- **Primary CTA background = primary brand color.** The most important button should use your accent.
- **Never introduce a new color at a smaller breakpoint** — it breaks brand consistency.
- Avoid mid-gray tones (`#aaa`–`#ddd`) adjacent to vibrant colors. The contrast gap creates a "muddy" aesthetic.
- Desaturated or washed-out designs usually fail because the background and panel colors are too close in value.

**Fix for washed-out designs:**

```
Before: white page + white cards + gray text = invisible
After:  light-gray page (#f1f5f9) + white cards + dark text = clear depth
```

---

## Whitespace Rules

- Too little = cluttered. Too much = sparse and disconnected.
- **Inside cards:** minimum 16–24px padding on all sides.
- **Between nav links:** minimum 40px gap; maximum ~64px. Beyond that they feel disconnected.
- **Between headline and CTA:** more space than between headline and subheadline. The CTA should breathe on its own.
- **Reduce whitespace as viewport shrinks.** Desktop proportions feel bloated on mobile.

---

## Grouping Rules

Items that belong together should be closer to each other than to items outside their group.

```
Headline
Subheadline         ← close together (same group)

[CTA Button]        ← separate — own breathing room
```

**Card grouping:**

- Icon + Title = same group (close)
- Title + Description = same group (close)
- Description + CTA = separate (more space)

---

## Alignment Rules

- Logo, headlines, and body copy should share the same left column edge.
- Never place an element just slightly off-alignment — it looks accidental. Either align it precisely or deliberately break the grid for creative effect.
- Equal whitespace on left and right of a container signals intentional centering. Unequal whitespace signals a mistake.
- In responsive layouts, maintain the same column alignment. Don't re-invent the grid at each breakpoint.

---

## Navigation Patterns

### Desktop Navbar

```
[Logo]    [Home] [About] [Pricing] [Contact]    [Sign Up →]
```

- Logo: left-aligned on the same column as page content
- Links: middle or right, horizontally stacked
- Primary CTA: far right, button-styled, visually distinct
- Active state: one clear visual treatment (bold + accent color, or underline, or filled bg)

### Active State Options (pick one, use consistently)

```css
/* Option 1: Color only */
.nav-link.active {
  color: var(--accent);
}

/* Option 2: Underline */
.nav-link.active {
  border-bottom: 2px solid var(--accent);
}

/* Option 3: Filled pill (sidebar) */
.nav-item.active {
  background: rgba(99, 102, 241, 0.12);
  color: var(--accent);
}

/* Option 4: Left border accent (sidebar) */
.nav-item.active {
  box-shadow: inset 3px 0 0 var(--accent);
}
```

---

## Responsive Design Patterns

### Column Collapse Strategy

```
Desktop (1280px+):  3 columns
Tablet  (768px):    2 columns → or 1 column with wider cards
Mobile  (390px):    1 column stack
```

### Card Collapse Rule

When 3 cards collapse to mobile and one ends up alone on a row:

- **Don't leave it narrow and centered** — extend it to full width
- Use `grid-column: 1 / -1` to span the full row

```css
@media (max-width: 640px) {
  .card:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}
```

### Minimum Touch Targets

- Buttons: min `44px` height
- Nav links: min `44px` tap area (add padding if text is smaller)
- Checkboxes/radios: min `20px` visual size with `44px` tap target via padding

---

## Form UX Patterns

### Field Visibility

Every input must be clearly distinguishable from the background. Use:

- 1px border (`border: 1px solid #e2e8f0`) on white backgrounds
- Slightly lighter/darker fill than the page background

### Field States (all three required)

```
Default: subtle border, placeholder text visible
Focus:   accent-color border + subtle box-shadow glow
Error:   red border + error message text adjacent to the field
```

### Form Layout

- Single-column forms: center the form container, don't stretch to full page width
- Two-column forms: use sparingly (first name / last name side-by-side is fine)
- CTA/submit button: always last, below all fields
- Checkboxes and terms links: above the CTA, clearly readable

### Inline Links in Forms

```html
<!-- Always underline inline clickable text -->
I agree to the <a style="text-decoration: underline;">Terms and Conditions</a>
```

---

## Dashboard Patterns

### Page Background vs. Panel Colors

```
Page background:  #f1f5f9  (light gray)
Cards/panels:     #ffffff  (white)
Elevated modals:  #ffffff + shadow
```

Never use: gray panels on gray background (no contrast, looks flat).

### Stat Card Layout

```
[Icon]
48,291          ← large number, bold, -0.03em letter-spacing
Total Revenue   ← 11-13px, uppercase, muted
↑ 12.4%         ← trend, green/red
```

### Date Picker Placement

Always top-right of the dashboard content area, above the primary chart.

---

## Embellishments & Accent Graphics

Use these to add texture, personality, and visual depth without cluttering:

- **Large typographic watermarks:** 5–10% opacity text behind the content. Reinforces theme without competing.
- **Grid lines / rule lines:** Subtle structural elements that add editorial quality.
- **Rotated containers:** A slightly rotated badge or pill can add dynamism.
- **Abstract shapes:** Large soft blobs, circles, or geometric forms at low opacity as background elements.
- **Pattern brushes / noise textures:** CSS `background-image` with SVG noise or a subtle dot/grid pattern.

**When to use embellishments:**

- Portfolio pages, marketing sites, brand-heavy designs: ✅ encouraged
- Dashboards, data tools, enterprise apps: ⚠️ use minimally
- Forms, checkout flows: ❌ avoid — they distract

**Rule:** If an embellishment makes the text harder to read or the CTA less obvious, remove it.
