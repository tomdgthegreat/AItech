# Design Guidelines: Tech & AI News Aggregator

## Design Approach
**System-Based Approach** drawing from Linear's refined minimalism, Hacker News's content-first efficiency, and The Verge's modern tech aesthetic. This balances information density with professional polish suitable for a high-traffic news platform.

---

## Typography System

### Hierarchy
- **Headlines**: Font family: Inter or system-ui. Article titles: font-semibold, text-lg to text-xl
- **Metadata**: Source names, timestamps, authors: text-sm, font-medium for sources, font-normal for secondary info
- **Body/Excerpts**: text-base, leading-relaxed, max 2-3 lines with ellipsis
- **Navigation**: text-sm, font-medium, uppercase tracking-wide for categories
- **CTAs/Buttons**: text-sm, font-semibold

### Font Stack
Primary: Inter (via Google Fonts CDN) for clean readability across densities
Monospace: JetBrains Mono for code snippets or technical tags

---

## Layout System

### Spacing Primitives
Core units: **2, 3, 4, 6, 8, 12, 16** (Tailwind scale)
- Micro spacing (within cards): p-4, gap-2, gap-3
- Component spacing: space-y-6, gap-8
- Section padding: py-12, py-16
- Page margins: px-4 (mobile), px-6 (tablet), px-8 (desktop)

### Grid Structure
- **Container**: max-w-7xl mx-auto for main content area
- **Article Grid**: 
  - Mobile: Single column, full width
  - Tablet: 2 columns for featured stories
  - Desktop: Primary feed (2/3 width) + Sidebar (1/3 width) with sticky positioning
- **Card Spacing**: gap-4 (mobile), gap-6 (desktop)

### Responsive Breakpoints
- sm: 640px (mobile landscape)
- md: 768px (tablet)
- lg: 1024px (desktop)
- xl: 1280px (wide desktop)

---

## Component Library

### 1. Navigation Header (Sticky)
**Structure**: Full-width, backdrop-blur effect, border-b
- Logo/Brand: left-aligned, text-xl font-bold
- Topic Pills: horizontal scroll on mobile, flex-wrap on desktop (AI, LLMs, Research, Hardware, Policy, Startups, etc.)
- Search Icon: right-aligned, opens overlay
- User Actions: Newsletter signup icon, settings icon
- Height: h-16
- Padding: px-4 py-3

### 2. Article Card (Primary)
**Variants**: Featured (large), Standard, Compact (list view)

**Featured Card** (Hero stories):
- Image: aspect-video, rounded-xl, object-cover (16:9)
- Badge: Small pill with source logo + name (absolute positioned on image, bottom-left with m-3, backdrop-blur)
- Title: text-2xl font-bold, mt-4
- Metadata row: Flex layout - Source badge, separator, timestamp, separator, author
- Excerpt: text-base leading-relaxed, line-clamp-3, mt-3
- Topic Tags: flex gap-2, text-xs uppercase tracking-wide, mt-4
- Social Signals: HN points, GitHub stars as small badges (optional)
- Padding: p-6
- Border: rounded-xl with subtle border

**Standard Card**:
- Grid: Image (1/3 width) + Content (2/3 width)
- Image: aspect-square, rounded-lg
- Title: text-lg font-semibold, line-clamp-2
- Metadata: text-sm, flex gap-2
- Excerpt: text-sm, line-clamp-2
- Padding: p-4
- Hover: Subtle scale transform (scale-[1.01])

**Compact Card** (list style):
- No image or small thumbnail (w-12 h-12, rounded)
- Title: text-base font-medium, line-clamp-1
- Single metadata line
- Padding: p-3

### 3. Sidebar Components

**Topic Filter Panel**:
- Sticky positioning (top-20)
- Checkboxes with counts (e.g., "AI Safety (127)")
- Clear filters button
- Padding: p-4, rounded-xl

**Trending Section**:
- Compact card list
- "🔥 Trending" header with text-sm font-bold uppercase
- Top 5-7 stories
- Minimal metadata (just HN points or social signals)

**Ad Slot**:
- Clearly labeled "Sponsored" or "Advertisement"
- Border: rounded-lg with distinct border
- Fixed height: min-h-64
- Padding: p-4

**Newsletter Signup**:
- Simple form: email input + button
- Headline: "Daily AI Digest"
- Description: Single line benefit
- Padding: p-6, rounded-xl

### 4. Filter Bar (Below Header)
- Horizontal chips: "All", "Today", "This Week", "Research", "Companies", etc.
- Active state: filled style
- Inactive: outline style
- Padding: px-1 py-1, rounded-full for each chip
- Container: py-4, border-b

### 5. Feed Container
**Infinite Scroll** with:
- Loading indicator: Simple spinner or skeleton cards
- "Load More" button fallback
- Empty state: Centered message with illustration placeholder

### 6. Footer
- Multi-column layout (4 columns on desktop, stack on mobile)
- Sections: About, Topics, Resources, Legal
- Newsletter signup (duplicate from sidebar)
- Social links (Twitter, GitHub, LinkedIn as icons)
- Copyright + DMCA contact
- Padding: py-16, border-t

---

## Page Layouts

### Homepage
1. **Header** (sticky)
2. **Filter Bar** (sticky below header)
3. **Main Grid**:
   - Left: Featured story (full-width card) → Standard feed (space-y-6)
   - Right: Sidebar (sticky) - Trending, Topics, Newsletter, Ad
4. **Footer**

### Topic/Category Page
- Same structure as homepage
- Breadcrumb navigation (Home → AI → LLMs)
- Topic description header (short paragraph, p-6)

### Search Results
- Search query display (large, bold)
- Results count
- Filters: Date range, source, topic
- List of standard cards

---

## Interactions & States

### Hover States
- Cards: Subtle lift (shadow-lg transition)
- Links: Underline decoration
- Buttons: Slight brightness increase

### Active/Focused States
- Topic pills: Filled background
- Form inputs: Ring outline
- Cards: No change (avoid distraction)

### Loading States
- Skeleton screens for cards (gray pulse animation)
- Spinner for infinite scroll
- Disabled button states (reduced opacity)

---

## Special Features

### Attribution
- Every card must link to original source
- Source logo/icon visible in metadata
- "View on [Source]" link in card footer

### SEO Elements
- Structured markup placeholders (JSON-LD schema for NewsArticle)
- Meta tag areas (title, description)
- Canonical URL handling
- Open Graph image recommendations (1200x630)

### Accessibility
- Semantic HTML (article, nav, aside, main)
- ARIA labels for icons
- Keyboard navigation for filters
- Focus indicators (ring-2)
- Alt text requirements for all images
- Minimum contrast ratios

### Monetization Zones
1. **Top Banner**: Full-width (below header)
2. **Sidebar Slots**: 2-3 positions (sticky/fixed)
3. **In-Feed Ads**: Every 5-7 articles
4. **Newsletter Sponsorship**: Dedicated slot
5. **Footer Ad**: Above footer content

All ad slots: Clear "Sponsored" label, distinct border style

---

## Images

### Hero/Featured Images
- Required for featured stories (top 3-5)
- Aspect ratio: 16:9
- Placement: Full-width within card, rounded corners
- Overlay: Source badge with backdrop-blur at bottom-left

### Thumbnail Images
- Standard cards: 1/3 width, aspect-square
- Compact cards: 48x48px circle or square
- Fallback: Gradient or source logo if no image

### Brand Logos
- Source icons: 20x20px or 24x24px, inline with text
- Navigation logo: 32px height
- Footer: Standard size (120px width)

**No large hero image for main site** - content-first approach prioritizes immediate article access.