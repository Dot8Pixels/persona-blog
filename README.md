# persona_blog

Personal portfolio website and blog for [Napat Sri-ampun (Dot8Pixels)](https://github.com/Dot8Pixels), plus the memory system for the Doppelganger AI agent.

## What's Here

### 🌐 Website (`site/`)
Portfolio landing page + blog with D3.js force-directed graph view.

**Stack:** Astro 6 · Tailwind CSS v4 · D3.js · TypeScript

[Website README →](site/README.md)

### 🧠 Doppelganger Agent (`.github/` + `memory/`)
An AI agent for VS Code Copilot that mirrors your thinking style, coding conventions, and decision patterns.

- `.github/agents/doppelganger.agent.md` — Core agent definition
- `.github/prompts/init-doppelganger.prompt.md` — Init slash command
- `memory/persona.md` — Identity, style, conventions
- `memory/stm.md` — Short-term memory (session cache)
- `memory/ltm/` — Long-term knowledge files
- `memory/contexts/` — Session checkpoints

### 📄 Personal Info (`my_information/`)
Profile analysis, CV, and bookmarks used to seed agent knowledge and generate blog content.

## Quick Start

```bash
cd site
npm install
npm run dev     # → http://localhost:4321
npm run build   # → site/dist/
```
