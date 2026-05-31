# dot8pixels.dev — Personal Portfolio & Blog

Personal portfolio website and blog built with [Astro](https://astro.build) 6, [Tailwind CSS](https://tailwindcss.com) v4, and [D3.js](https://d3js.org).

**Stack:** Astro 6 (static SSG) · Tailwind v4 · D3.js v7 · TypeScript 6

## Project Structure

```text
/
├── public/                    # Static assets (favicon)
├── src/
│   ├── components/            # Astro components
│   │   ├── Nav.astro          # Fixed top navigation
│   │   ├── Hero.astro         # Name, tagline, CTA links
│   │   ├── About.astro        # Bio + quick facts
│   │   ├── Skills.astro       # Stack chips by category
│   │   ├── Projects.astro     # Portfolio project cards
│   │   ├── RecentPosts.astro  # Latest 3 blog posts
│   │   └── Contact.astro      # Footer with links
│   ├── content/
│   │   └── blog/              # Blog posts (Markdown)
│   ├── content.config.ts      # Content collection schema
│   ├── layouts/
│   │   └── Layout.astro       # Base HTML shell
│   ├── pages/
│   │   ├── index.astro        # Landing page
│   │   └── blog/
│   │       ├── index.astro    # Blog index + D3 graph view
│   │       └── [slug].astro   # Individual post page
│   └── styles/
│       └── global.css         # Tailwind + prose typography
├── astro.config.mjs           # Astro + Tailwind v4 via Vite
├── tsconfig.json
└── package.json
```

## Pages

| Path | Content |
|---|---|
| `/` | Landing: Nav → Hero → About → Skills → Projects → RecentPosts → Contact |
| `/blog` | Blog index with category filter + D3 force-directed graph view |
| `/blog/[slug]` | Individual post pages with prose typography |

## Blog Features

- **Content collections** with Zod schema validation (title, description, pubDate, category, tags, draft)
- **Category filter** — client-side filtering by category
- **Reading time** — auto-calculated from word count
- **D3 force graph** — interactive node graph where nodes = posts + categories, edges = shared tags, with hover highlight and click navigation
- **Dark theme** with brand indigo (`#5E6AD2`) accent

## Design

- **Theme:** Dark only (`#0F1011` background)
- **Brand color:** `#5E6AD2` (indigo, from GitHub README)
- **Fonts:** Inter (body), JetBrains Mono (code/labels)
- **Typography:** Custom prose styles for blog content

## Commands

All commands run from `site/` directory:

| Command | Action |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start dev server at `localhost:4321` |
| `npm run build` | Build to `./dist/` |
| `npm run preview` | Preview production build |
| `npx astro check` | Run Astro type checking |
