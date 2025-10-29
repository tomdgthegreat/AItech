# Tech Intel Daily - Tech & AI Monthly Newsletter

## Overview

Tech Intel Daily is an automated news aggregation platform focused on delivering the freshest technology and AI content in a monthly curated digest. The application collects, processes, ranks, and displays articles from 20+ trusted sources including official AI company blogs, tech media outlets, research papers, and community platforms. Content is ingested every 2 hours via RSS feeds and public APIs, processed with deduplication and topic classification, then ranked using a weighted scoring algorithm. The frontend provides a clean, content-first reading experience with topic filtering, trending stories, and SEO optimization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Monorepo Structure
The application uses a full-stack TypeScript monorepo with three main layers:
- **Client**: React SPA built with Vite, using shadcn/ui components and Tailwind CSS
- **Server**: Express.js API with TypeScript
- **Shared**: Common schema definitions and types used across client and server

### Frontend Architecture

**Framework & Build Tool**: React 18+ with Vite for development and production builds. Single-page application using wouter for client-side routing.

**UI Component System**: shadcn/ui components built on Radix UI primitives, providing accessible, composable components. The design follows a system-based approach inspired by Linear's minimalism and Hacker News's content-first efficiency.

**Styling**: Tailwind CSS with a custom design system defined in `tailwind.config.ts`. Uses CSS custom properties for theming with light/dark mode support. Typography is Inter for body text and JetBrains Mono for code.

**State Management**: TanStack Query (React Query) for server state management, with queries organized by API endpoints. No global state library—component state handled with React hooks.

**Routing Strategy**: File-based conceptual routing with wouter. Main routes are `/` (home), `/topic/:topic` (topic pages). 404 handling via catch-all route.

### Backend Architecture

**API Server**: Express.js application serving RESTful endpoints at `/api/*`. The server also handles SSR of the Vite app in development and serves static files in production.

**API Endpoints**:
- `GET /api/items` - List articles with optional topic and time filtering
- `GET /api/items/trending` - Trending articles based on scoring algorithm
- `GET /api/topics/:topic` - Articles filtered by specific topic
- `POST /api/newsletter/subscribe` - Newsletter subscription (legacy - Beehiiv used for production)
- `GET /sitemap.xml` - Dynamic sitemap generation
- `GET /robots.txt` - SEO robot directives
- `GET /ads.txt` - Google AdSense publisher verification

**Content Ingestion Worker**: Python-based worker (`ingestion/worker.py`) runs on a cron schedule (every 2 hours via `server/cron-worker.ts`). Fetches from RSS feeds and APIs, performs deduplication, topic extraction, and scoring.

**Ranking Algorithm**: Multi-factor scoring system combining:
- Recency decay (50% weight)
- Source authority (20% weight)
- Social signals like HN points, Product Hunt votes (20% weight)
- Topic relevance boost (10% weight)
- Deduplication penalty (40% reduction)

**Deduplication Strategy**: URL canonicalization (removing UTM parameters) combined with SHA256 content hashing to prevent duplicate articles.

### Data Storage

**Database**: PostgreSQL (via Neon serverless) using Drizzle ORM for type-safe queries and migrations.

**Schema Design**:
- `sources` - Content sources (RSS feeds, APIs) with authority scores
- `items` - News articles with canonical URLs, topics array, scoring metadata
- `newsletter_subscriptions` - Email subscribers

**Connection Pooling**: Neon serverless with WebSocket support for edge deployments.

**ORM Choice Rationale**: Drizzle chosen over Prisma for better TypeScript inference, smaller bundle size, and SQL-like API. Schema-first approach with `drizzle-zod` for runtime validation.

### External Dependencies

**Third-Party Services**:
- **Neon Database**: Serverless PostgreSQL hosting
- **Vite Plugins**: Replit-specific development tools (runtime error overlay, cartographer, dev banner)
- **Content Sources**: 20+ RSS feeds and APIs from OpenAI, Google AI, Meta AI, TechCrunch, The Verge, Ars Technica, Hacker News, arXiv, Reddit, etc.

**Python Dependencies** (for ingestion worker):
- `feedparser` - RSS/Atom feed parsing
- `httpx` - Async HTTP client
- `psycopg2` - PostgreSQL adapter
- Content extraction libraries (readability-lxml, trafilatura, newspaper3k)
- NLP tools for topic extraction (spaCy, scikit-learn)

**Build & Deployment**:
- Production build uses `vite build` for frontend and `esbuild` for server bundling
- Expected deployment platform: Replit with automated cron jobs
- CDN: Handled by deployment platform (Vercel/Replit)

**SEO & AI SEO Optimization** (Fully Implemented):

*Technical SEO:*
- ✅ Dynamic sitemap.xml with hourly updates and recency-based priority
- ✅ Advanced robots.txt with AI crawler optimization (GPTBot, Claude, Gemini, Perplexity, etc.)
- ✅ Canonical URLs on all pages
- ✅ Mobile-optimized viewport and PWA-ready meta tags
- ✅ Theme-color meta tags (light/dark mode support)
- ✅ Preconnect directives for performance
- ✅ Proper language/locale declarations (en_US)

*Meta Tags & Open Graph:*
- ✅ Comprehensive meta tags (description, keywords, author, robots)
- ✅ Open Graph tags with image dimensions (1200x630)
- ✅ Twitter Card support (summary_large_image)
- ✅ Article-specific meta tags (published_time, author, tags)

*Structured Data (JSON-LD):*
- ✅ WebSite schema with SearchAction
- ✅ Organization schema with logo
- ✅ BreadcrumbList schema for topic pages
- ✅ Publisher information for better attribution

*AI SEO Specific:*
- ✅ AI-powered article summaries (OpenAI) for better content quality
- ✅ Explicit AI crawler allowances (GPTBot, anthropic-ai, Google-Extended, CCBot, etc.)
- ✅ Optimized crawl delays (0.5s for Google, 1s for AI crawlers)
- ✅ Clean, semantic HTML structure
- ✅ Rich content excerpts with proper formatting

**Monetization**:
- Google AdSense fully integrated (Publisher ID: ca-pub-7040732287070032)
- ads.txt configured for AdSense verification
- Ad placements ready: top banner, in-feed ads (every 5 articles), sidebar ads
- Beehiiv newsletter integration for monthly digest (replaces custom subscription system)

**Monitoring & Observability**: Console logging for ingestion worker with timestamps. Health checks via cron job success/failure logging. Frontend errors handled via Vite error overlay in development.