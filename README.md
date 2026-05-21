# Synthe — AI Knowledge Workspace

Multi-source AI synthesis workspace. Upload PDFs, URLs, Docs and prompts — AI synthesizes them into summaries, notes and articles with citations.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment

Copy `.env.example` to `.env.local` and add your OpenAI API key for real AI synthesis. Without it, the app runs in demo mode with mock responses.

```bash
cp .env.example .env.local
```

## MVP Features

- **Landing Page** — Hero, features, pricing
- **New Session** — Upload PDF/DOCX/TXT, add URLs, notes, select output template
- **AI Document Editor** — TipTap editor with inline editing, AI rewrite toolbar, citations
- **Export** — Copy, Markdown, PDF, DOCX
- **Responsive** — Mobile bottom nav, tablet/desktop sidebar layout

## Not in MVP (coming later)

- Google Login / user accounts
- Project mode with AI memory
- Team collaboration

## Tech Stack

Next.js 16 · TypeScript · Tailwind CSS · TipTap · OpenAI · Zustand

## Note

Project path contains Chinese characters — use `npm run dev` / `npm run build` (webpack mode) instead of default Turbopack.
