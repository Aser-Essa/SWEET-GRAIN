# UX Strategy & Information Architecture Reference

Distilled from the CalArts UI/UX Specialization. Use this when designing complex multi-page sites, navigation systems, or content-heavy interfaces.

---

## The 5-Phase UX Process

When building anything beyond a single component, consider where it fits in this process:

| Phase | Question Answered | Output |
|---|---|---|
| **1. Strategy** | Why are we building this? Who is it for? | Goals, target audience, user needs, client needs |
| **2. Scope** | What are we building (and NOT building)? | Content requirements + Functionality requirements |
| **3. Sitemap** | How does it all fit together? | Navigation structure, content hierarchy |
| **4. Wireframes** | What goes where on each page? | Low-fidelity layout sketches |
| **5. Visual Mockups** | What does it look like? | High-fidelity designs with color, type, imagery |

The process moves from **abstract → concrete**. Early phases don't commit to visual decisions. Don't jump to visual design before structure is resolved.

---

## Strategy: The Three Questions

Before designing anything, answer:

1. **What is it?** — Precise description: "A mobile app for amateur scientists to examine microscopic objects using their phone camera"
2. **Who is it for?** — Target audience: age, income, values, lifestyle, experience level
3. **Where does it live?** — Platform: phone app, desktop web, tablet, kiosk

These three answers constrain and focus every decision that follows.

---

## User Needs vs. Client Needs

**User needs** = what visitors need from the site  
**Client needs** = what the business/organization needs from the site

Most of the time these align. Sometimes they conflict:
- Users want to read articles without ads → client needs ad revenue
- Users want to speak to a human → client wants to reduce support calls
- Users want guest checkout → client wants user accounts for data

**Your job as designer:** Be an advocate for the user while also serving the client. When they conflict, find compromises. Never ignore user needs.

**How to write good needs:**
- Too vague: "Make money" → Better: "Increase conversion rate on pro plan upgrades"
- Too vague: "Easy to navigate" → This goes without saying — don't write it
- Too specific (too early): "Yellow background" → Save this for phase 5
- Just right: "Communicate reliability through testimonials and review data"

---

## Target Audience Segmentation

Four methods to define your users:

**1. User Roles** — Groups defined by what they do on the site
- Job seekers vs. job posters
- Logged-in users vs. new visitors
- Students vs. parents vs. faculty

**2. Demographics** — Age, location, income, education, gender, occupation
- "Middle-aged urban professionals" vs. "rural teenagers with limited income"
- Affects: language choices, visual complexity, feature priorities

**3. Psychographics** — Values, interests, personality, lifestyle
- "Eco-conscious DIY homesteaders" vs. "status-driven luxury consumers"
- Affects: tone, imagery, brand voice, color palette

**4. Experience Level** — Novice vs. expert vs. returning user
- Novice needs: clear onboarding, lots of guidance, familiar patterns
- Expert needs: shortcuts, power features, less hand-holding

**User Personas** — Fictional but specific characters representing each user group. Give them a name, age, job, backstory. Makes target audience discussions concrete and human.

---

## Scope: Content vs. Functionality Requirements

**Content requirements** = text, images, video, audio, files  
Relatively passive — users consume it

**Functionality requirements** = systems that let users do things  
Active — users interact to accomplish tasks

| Content Example | Functionality Equivalent |
|---|---|
| List of shipping policies | Shipping cost calculator |
| Phone number to call | Live chat system |
| Staff directory text | Searchable + filterable staff index |
| Blog posts (latest) | Blog with sorting, categories, search |
| Static FAQ text | Interactive FAQ with search |

For each requirement, ask:
- Does this fulfill a user need?
- Does this fulfill a client need?
- Is it feasible given time, budget, and technical constraints?

---

## Information Architecture: Sitemap Principles

**Sitemap** = the table of contents for your site. Shows all pages and how they connect.

**Core decisions:**

**1. How many levels deep?**
- Shallow = everything in 1–2 clicks. Fast but potentially cluttered.
- Deep = content organized in subsections. Clean top-level but more clicks to reach content.
- Rule: Never make users click more than 3 times to reach any content.

**2. How many items per level?**
- Maximum 5–9 items in any navigation (human short-term memory limit)
- If you have 15 items, group them into subcategories of 4–5 each

**3. What to call things?**
- Clear and unambiguous beats clever
- Match the language your users use, not internal jargon
- "Our Story" (warm, narrative) vs "About" (generic but universal)
- "Faves" (casual, youthful) vs "Featured Items" (formal)
- Test labels with actual users — what you assume is obvious often isn't

**Sitemap visual symbols:**
- Rectangle = a page
- Page stack (3 overlapping rects) = multiple similar pages (blog posts, product pages)
- Dotted line = conditional connection (only if logged in, etc.)
- Arrow = sequential required path (checkout steps)
- Arrow with perpendicular bar = one-way — can't go back

**Color coding sections** helps enormously for complex sitemaps. Same color = same section family.

---

## Clicking vs. Scrolling

Both are valid navigation mechanisms. Choose based on:

**When to click (paginate):**
- Very different types of information on each "page"
- Task-based flows where each step requires decisions (checkout, multi-step forms)
- When you want users to feel they're making progress through stages

**When to scroll:**
- Linear narrative content (blog posts, articles, landing pages)
- Comparative browsing (feeds, product lists, image galleries)
- Mobile — scrolling is MORE natural than clicking on touchscreens
- Never fear long pages; scrolling is foundational to the web

**Hybrid:** Scroll within a section, click to navigate between sections. Many great sites work this way.

---

## Navigation Interaction Patterns

**Drop-down menus:**
- Pros: users see all options quickly without loading pages
- Cons: can become overwhelming if too many items; problematic on mobile
- Fat menus (large drop-downs with images + descriptions): powerful but heavy

**Hamburger menus (mobile):**
- The three-line icon is universally understood
- Opens a slide-in drawer from left or right
- Always make it large enough to tap (44px minimum)
- Don't use hamburgers on desktop unless the design genuinely demands it

**Sticky navigation:**
- Pros: links always accessible no matter how far user has scrolled
- Cons: takes up screen real estate; can be distracting if design is busy
- Common compromise: nav is not sticky by default, but reappears when user scrolls UP

**Accordion menus (mobile secondary nav):**
- Main nav items show as collapsed sections
- Tap to expand and see subsections
- Prevents overwhelming long menus without hiding navigation entirely

---

## Form Design Patterns

**Form field types — when to use which:**

| Field Type | Use When |
|---|---|
| Text input (single line) | Short, open-ended answers (name, email, search) |
| Text area (multi-line) | Long open-ended answers (message, description) |
| Checkbox | User can select MULTIPLE from a list (AND logic) |
| Radio button | User must select EXACTLY ONE from a list (OR logic) |
| Dropdown / select | One-from-many BUT list is too long for radio buttons (5+ items) |
| Slider | Choosing a point on a spectrum (price range, intensity) |
| Number stepper | Selecting a whole number within a range (quantity, guests) |
| Date picker | Selecting a calendar date — avoids format ambiguity errors |
| Toggle (on/off) | Binary choices in settings (notifications: on/off) |
| Button | Triggers an action — always the LAST element |

**Multi-step forms:**
- Break complex forms into pages of 3–5 questions each
- Show progress indicator (step 1 of 4)
- Each step should have a clear, single purpose
- Allow navigating BACK without losing entered data

**Validation timing:**
- Validate on blur (when user leaves the field), not on every keystroke
- For password fields: validate after submit, not while typing
- Error messages: specific, adjacent to the failing field, red border + text

---

## Common Layout Patterns

**Header structure (desktop):**
```
[Logo]   [Nav Item] [Nav Item] [Nav Item]   [Search] [Login] [CTA Button]
```
- Logo: top-left, links to homepage
- Primary nav: center or left-of-center
- Utility nav: right (search, account, cart)
- CTA button: far right, most visually distinct

**Footer structure:**
```
[Logo + tagline]   [Nav column]   [Nav column]   [Social + legal]
```
- Repeat primary navigation links
- Include secondary "utility" links (privacy, contact, careers) you don't put in header
- Copyright + legal at very bottom
- Social media icons

**Content + Sidebar (25/50/25):**
- Left sidebar: 25% — filters, secondary nav, ads
- Main content: 50% — primary content
- Right sidebar: 25% — related content, social sharing, ads
- Great for editorial/blog content with rich hierarchical information

**Stat card grid (dashboard):**
```
[Stat] [Stat] [Stat] [Stat]    ← row of 4 KPIs
[           Chart           ]   ← primary data visualization
[Table / List / Secondary]      ← detailed data
```

---

## Invisible vs. Visible Interface Philosophy

**Invisible interface (minimal, conventional):**
- Pros: fast, familiar, accessible to everyone, low learning curve
- Cons: generic, boring, all experiences feel the same
- Best for: utilities, productivity tools, medical apps, financial services

**Visible interface (expressive, branded):**
- Pros: memorable, strong identity, experience has emotional value
- Cons: can obstruct content, dates faster, may require more learning
- Best for: portfolios, luxury brands, cultural institutions, entertainment

**The best interface** is visible and invisible at the same time — in the right proportions for the content. There is no universal answer. The proportions change depending on what the content is.

Quote worth remembering: *"The best interface is the one that has the best relationship to its content."*