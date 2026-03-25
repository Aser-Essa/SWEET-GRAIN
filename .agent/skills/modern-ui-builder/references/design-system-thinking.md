# Design System Thinking Reference

This reference covers scalable component architecture, variant systems, usability evaluation methods, and portfolio presentation standards. Derived from production-level design practice.

---

## Table of Contents

1. [Component Architecture & Variants](#component-architecture)
2. [Usability Evaluation Methods](#usability-evaluation)
3. [Psychological Laws Applied](#psychological-laws)
4. [Portfolio & Case Study Standards](#portfolio-standards)
5. [UI Audit Checklist](#ui-audit)

---

## 1. Component Architecture & Variants {#component-architecture}

### The Parent / Instance / Variant Relationship

**Parent component (master):** The source of truth. Any property change here propagates to all children.

**Instance component (child):** A copy linked to the parent. Inherits all properties until overridden.

- Override a property on an instance → that property decouples from the parent.
- All non-overridden properties remain linked.
- Right-click → "Reset all changes" → relinks instance to parent fully.
- Right-click → "Detach instance" → breaks all links permanently; becomes independent.

**Variant set:** Multiple parent components grouped together, representing different states/types of the same component. The instance shows a switcher to move between variants instantly.

```
Variant Set: Button
├── Style: Filled   | State: Enabled
├── Style: Filled   | State: Hover
├── Style: Filled   | State: Pressed
├── Style: Filled   | State: Disabled
├── Style: Outlined | State: Enabled
├── Style: Outlined | State: Hover
└── Style: Text     | State: Enabled
```

**When to use variant sets vs. separate components:**

- Use variants when states/styles are semantically the same component (button types, card states).
- Use separate components when they solve fundamentally different jobs (card vs. list item vs. dialog).

### Nested Components (The Power Move)

Nested components = an instance inside another component. This enables:

- **Icon system inside buttons** — swap the icon without touching the button frame.
- **Rating component inside doctor card** — change rating padding once, updates everywhere.
- **Discovery pill inside a category row** — pill has its own variant states, category row gets those states for free.

**Building rule:** If a sub-element appears in 3+ places across your design, it should be its own component with properties exposed.

### Exposing Component Properties

When you expose text or nested instances as properties:

- Instance shows label inputs directly (no drilling into layers).
- Swapping icons, labels, and states becomes a 1-second operation.
- Your design system becomes as fast to use as the Material 3 design kit.

**Text property:** Select the text layer → create text property → name it (e.g., "label", "name", "specialization"). Now it appears in the instance panel.

**Nested instance property:** Add a "nested instance" property to expose which variant of a child is showing without entering the component.

### Design Tokens (CSS Variable Equivalent)

Tokens are subatomic values that everything references:

| Token Type     | Examples                                                        |
| -------------- | --------------------------------------------------------------- |
| **Color**      | `--primary`, `--neutral-90`, `--surface`, `--accent`            |
| **Typography** | `--font-body`, `--text-sm: 12px`, `--text-lg: 16px`             |
| **Spacing**    | `--space-4: 4px`, `--space-8: 8px`, `--space-16: 16px`          |
| **Shadow**     | `--shadow-subtle`, `--shadow-card`, `--shadow-elevated`         |
| **Radius**     | `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-full: 9999px` |

**Shadow as a token:** Define your box-shadow once (`--shadow-subtle: 0 2px 8px rgba(0,0,0,0.08)`). When a client says "the shadows are too strong," change the token → updates everywhere.

### Color System (Foundation Color Generator Pattern)

Professional color systems generate full ramps, not single colors:

```
Brand Blue (example):
  50:   #eff6ff  ← lightest tint (backgrounds)
  100:  #dbeafe  ← hover backgrounds
  300:  #93c5fd  ← light UI elements
  500:  #3b82f6  ← main brand color (primary CTA)
  700:  #1d4ed8  ← active/pressed state
  900:  #1e3a8a  ← darkest (text on light bg)
```

Each step in the ramp corresponds to a semantic role:

- Light → `background`, `hover`, `tint`
- Mid → `fill`, `normal`
- Dark → `active`, `pressed`, `accessible text`

Accessibility note: the AA/AAA labels on color ramps indicate contrast compliance. Only use colors that pass 4.5:1 for text.

### Scalability Test

Before finalizing a component, ask:

1. **What if there are 100 of these?** → Does the layout still work?
2. **What if the text is 3× longer?** → Does the button/card break?
3. **What if this item is empty/null?** → Does the UI handle zero-state gracefully?
4. **What if this item has an image? What if it doesn't?** → Should be handled.

---

## 2. Usability Evaluation Methods {#usability-evaluation}

### Overview

Usability evaluation = assessing user-friendliness and whether the product meets user needs. Use it to catch problems before shipping — not after.

**The three main types:**

1. **Usability Testing** — direct testing with real users
2. **Usability Inspection** — expert evaluation without users (heuristic review)
3. **Usability Inquiry** — collecting user opinions without testing (surveys, interviews)

### Usability Testing (Direct, User-Centric)

Observe real users completing tasks. Record actions, body language, behavior.

**Moderated testing:**

- Researcher present (in-person or remote).
- Can ask follow-up questions in real time.
- Expensive; produces rich, deep data.
- Tip: call it a "study" not a "test" — users behave more naturally.

**Unmoderated testing:**

- No researcher present.
- User completes tasks alone on own device.
- Cheaper; less detailed feedback.
- Great for: quick validation, large sample sizes, remote/diverse populations.

**Lab testing (moderated + in-person):**

- Special room with observation space.
- Used for: physical product testing, complex interactions, controlled environments.

**Guerrilla testing (moderated + in-person, uncontrolled):**

- Approach random people in context (café, bus stop, shopping center).
- Fast, cheap, surprising results.
- Good for: getting out of your echo chamber, validating obvious usability problems.

**Session recording (unmoderated + remote):**

- Software records clicks, mouse movement, scrolling.
- Heat maps show where attention goes.
- Eye tracking: where users physically look (requires hardware for in-person; software for web).

### Usability Inspection (Expert-Driven)

No users involved. Experts evaluate against known heuristics.

**Heuristic evaluation:** Compare against Nielsen Norman's 10 heuristics:

1. Visibility of system status (progress bars, loading states)
2. Match between system and real world (familiar language and icons)
3. User control and freedom (undo, redo, easy escape)
4. Consistency and standards (same action = same outcome everywhere)
5. Error prevention (warn before destructive actions)
6. Recognition over recall (show options, don't make users memorize)
7. Flexibility and efficiency of use (shortcuts for experts)
8. Aesthetic and minimalist design (remove irrelevant info)
9. Help users recognize and recover from errors (clear error messages)
10. Help and documentation (searchable, task-oriented)

**Cognitive walkthrough:** Step through user tasks from a new user's perspective. For each step, ask:

- Will users know what to do?
- Will they see the right action?
- Will they understand the feedback?

### Quantitative vs. Qualitative

|                 | Quantitative                           | Qualitative                              |
| --------------- | -------------------------------------- | ---------------------------------------- |
| **Data type**   | Numbers, statistics, percentages       | Observations, opinions, emotions         |
| **Goal**        | Measure (how much, how fast, how many) | Understand (why, how, what users feel)   |
| **Example**     | "30% completed checkout in < 2 min"    | "Users felt confused by the date picker" |
| **When to use** | After launch, large sample, A/B tests  | During design, small sample, discovery   |
| **Amazon term** | "Weblab" (A/B test, quantitative)      | Moderated usability study                |

**Google's "41 shades of blue":** Quantitative test showing different blue tones for hyperlinks → measured click-through rate → picked the statistically best hue. Small change, millions in revenue impact because of Google's scale.

**Best practice:** Use both together. Qualitative finds the problems; quantitative measures their severity and validates the fix.

### Moderated vs. Unmoderated Summary

```
Moderated + In-person    = Lab test / Guerrilla test
Moderated + Remote       = Phone/video interview
Unmoderated + Remote     = Session recording, online card sorting
Unmoderated + In-person  = Observation (fly-on-wall)
```

### Card Sorting

Technique for building information architecture. Participants sort items into categories.

**When to use:** When adding many new product categories (Amazon's example: should "hair dryer" go in Beauty or Electronics?). Users decide by their mental model — not yours.

**Open card sort:** Users create their own category names.
**Closed card sort:** Users sort into pre-defined categories.

### 5-Second Test

Show a design for exactly 5 seconds. Then ask questions about what they saw.

**Why it works:** Users don't read interfaces in the real world — they glance. The 5-second test reveals what actually registers at first impression.

**What to measure:** Can they name the product? What's it for? What stood out?

---

## 3. Psychological Laws Applied {#psychological-laws}

### BJ Fogg Behavior Model

```
Behavior = Motivation × Ability × Trigger
```

All three must coincide for action to happen:

- **Motivation:** User wants something (hungry, wants to order food).
- **Ability:** UI makes it easy (simple interface, clear options).
- **Trigger:** Prompt at the right moment (discount notification, push alert).

Applied in design: remove friction (increase ability) when motivation exists. Every extra step, form field, or loading screen is a point where motivation can decay below the action threshold.

### Dual Process Theory

Decisions split into two types:

- **System 1 (fast):** Automatic, habitual. Reordering the same Zomato meal. No decision fatigue.
- **System 2 (slow):** Deliberate, effortful. Choosing a new restaurant after reading reviews.

**Design implication:** Reduce System 2 activation for routine flows (one-tap reorder, saved preferences). Reserve System 2 friction for high-stakes decisions (purchase confirmation, delete account).

### Zeigarnik Effect in UI

Users remember incomplete tasks better than completed ones. Used to:

- Keep users returning (LinkedIn profile completion)
- Motivate progress through multi-step flows
- Design wizard experiences where each completed step feels rewarding

### Serial Position Effect in Navigation

```
[Home] [About] [Features] [Pricing] [Contact] [Sign Up]
  ↑                                               ↑
Most memorable                             Most memorable
```

Put your most important navigation items at the start and end. The ones in the middle are most likely to be forgotten or skipped.

---

## 4. Portfolio & Case Study Standards {#portfolio-standards}

### The UI Sandwich Structure

The most effective case study format:

```
1. Visual opener     ← Screens collage, mockup, hero visual
2. Problem          ← Brief, clear, user-focused
3. Research         ← Key insights only (not full term paper)
4. Process          ← Jobs to be done, personas, journey maps
5. Solution         ← UI decisions with rationale
6. Impact           ← Metrics, user quotes, post-study results
7. Visual closer    ← Final screens, prototype, interactions
```

### Jobs to Be Done (JTBD) Framework

Express user needs as:

```
When [situation], I want to [motivation], so I can [outcome].
```

Example:

```
When I make a payment,
I want the app to automatically categorize my expense,
so I can save the time and effort of manually entering details.
```

This framing is job-agnostic (not solution-specific) and directly validates why a feature should exist.

### Common Portfolio Mistakes

**The term-paper portfolio:**

- 15 pages of research documentation with tiny text
- Every UX framework applied in sequence (affinity map → empathy map → journey map → etc.)
- Research-heavy but design-light
- Fix: Choose 2–3 frameworks that actually shaped your decisions. Cut the rest.

**The formula portfolio:**

- Problem → Research → Wireframe → Visual Design → Prototype → Test
- Everyone has one. Nobody stands out.
- Fix: Find your narrative angle. What's the unique tension in this problem? What surprised you?

**The generalist dump:**

- Shows branding AND app design AND industrial design AND illustration
- Hiring managers can't tell what role you're applying for
- Fix: Tailor portfolio to the specific role and domain.

### What Hiring Teams Actually Evaluate

From the course: "We're hiring you from day one. If you can't produce work from month one, why are we paying you from month one?"

Evaluators look for:

1. **Craft quality** — Is the visual design polished? Is spacing consistent? Are states complete?
2. **Design thinking** — Does the research connect to the decisions? Do you know why you made each choice?
3. **Problem clarity** — Can you explain the problem in 30 seconds?
4. **Iteration evidence** — Did you explore multiple solutions? What did you try and discard?
5. **Communication skill** — Is the portfolio itself well-designed? Is the storytelling clear?

### The Whiteboard Challenge Format (Common in Interviews)

You'll be given a problem like: "Improve the recipe detail page in a healthy eating app."

**Answer structure:**

1. Ask the 5 W's: Who, What, When, Where, Why
2. Define the happy path (what does success look like for the user?)
3. Identify friction points in the happy path
4. Generate multiple solutions (crazy 8s: 8 concepts in 8 minutes)
5. Pick the best one and defend it with UX principles

**Don't:** Immediately jump to UI. Ask about the user first.
**Do:** Show your thinking out loud. Interviewers want to see _how_ you think, not just _what_ you produce.

### Crazy 8s Technique

Time-boxed ideation exercise (8 concepts in 8 minutes):

1. Fold A4 paper into 8 panels
2. Timer starts — sketch one idea per panel
3. No polish — stick figures acceptable
4. Goal: quantity over quality; break out of your first idea

**Why it works:** Forces you past your "obvious" first solution. The 5th and 6th ideas are usually where the interesting solutions appear (after the obvious ones are exhausted).

**Parkinson's Law applied:** "Work expands to fill the time allotted." Time-boxing forces focus and prevents perfection paralysis.

### JTBD → Insight → Design Decision Chain

```
Research finding:
"When I try to cook from a recipe app,
I lose my place because my hands are dirty."

Insight:
Users need hands-free interaction during cooking.

Design Decision:
Add voice control and large, thumb-friendly step navigation
with explicit "Mark complete and go to next step" CTA.
```

Every design decision should be traceable back to a user insight. If you can't explain _why_ you made a choice, that's a design weakness.

---

## 5. UI Audit Checklist {#ui-audit}

Use this when reviewing existing designs or conducting a design critique:

### Hierarchy

- [ ] Can you identify the primary action within 3 seconds?
- [ ] Does the headline dominate in size?
- [ ] Is text color differentiated across 3+ levels (primary, secondary, muted)?

### Interaction

- [ ] Does every interactive element have a hover state?
- [ ] Does every nav item have a clear active state?
- [ ] Are all forms complete: default, focus, error states?
- [ ] Are confirmations shown for destructive actions?
- [ ] Are touch targets ≥44px on mobile?

### Consistency

- [ ] Do similar components use the same spacing values?
- [ ] Are border radii consistent across all cards?
- [ ] Do all icons share the same visual style (stroke weight, fill vs. outline)?
- [ ] Are button sizes consistent across the app?

### Accessibility

- [ ] Do all text elements pass 4.5:1 contrast ratio?
- [ ] Are alerts conveyed with both color AND an icon?
- [ ] Is essential info present as real text (not just in images)?
- [ ] Does the design work at 200% zoom?

### Scalability

- [ ] Does the component handle 1 item and 100 items gracefully?
- [ ] Does long text break the layout or truncate cleanly?
- [ ] Is there an empty/zero-state design?

### Discoverability

- [ ] Is the primary action visible without scrolling?
- [ ] Are secondary features accessible without hunting?
- [ ] Is navigation labeling clear and specific (not "Section 1")?
