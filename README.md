# Mission Control 🎛️

OpenClaw AI Agent Mission Control Dashboard. Dark mode, ultra-premium glass aesthetic.

## Quick Start

```bash
cd mission-control
npm install
npm run dev
# Open http://localhost:3000
```

## Stack

- **Next.js 15** (App Router, Turbopack)
- **Convex** (real-time backend — optional, works without it)
- **Tailwind CSS v4**
- **Framer Motion** (animations)
- **Lucide Icons**
- **TypeScript** throughout

## Architecture

Two data sources:
1. **API Routes** (`/api/*`) — Read from OpenClaw workspace filesystem (`~/.openclaw/workspace/`). All routes have mock fallback data for development.
2. **Convex** — Real-time database for activities, calendar, tasks, contacts, content drafts, ecosystem products.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard overview — system health, agents, cron, revenue, content pipeline, activity feed |
| `/ops` | Operations (3 tabs: Ops, Tasks, Calendar) |
| `/agents` | Agent registry + model inventory |
| `/chat` | Chat interface + command center |
| `/content` | Content pipeline kanban |
| `/comms` | Communications hub + CRM |
| `/knowledge` | Knowledge search + ecosystem products |
| `/code` | Code pipeline (git repos) |

## Convex Setup (Optional)

The dashboard works without Convex (components gracefully return empty state). To enable real-time features:

```bash
npx convex dev
# Follow prompts to create a project
# Set NEXT_PUBLIC_CONVEX_URL in .env.local

# Seed demo data:
npx convex run seed
```

## Environment Variables

```bash
# Optional: OpenClaw workspace path (default: ~/.openclaw/workspace)
WORKSPACE_ROOT=/path/to/workspace

# Optional: Convex URL
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
```

## API Routes

All 17 routes return JSON with mock data when workspace files aren't present:

- `/api/health` — Server health
- `/api/system-state` — Services + branches
- `/api/agents` — Agent registry
- `/api/agents/[id]` — Agent detail (SOUL.md, RULES.md)
- `/api/cron-health` — Cron job status
- `/api/revenue` — Revenue tracker
- `/api/content-pipeline` — Content queue
- `/api/suggested-tasks` — Task suggestions (GET/POST)
- `/api/observations` — Observation feed
- `/api/priorities` — System priorities
- `/api/chat-history` — Chat transcripts
- `/api/chat-send` — Queue messages
- `/api/clients` — CRM data
- `/api/knowledge?q=term` — Full-text search
- `/api/ecosystem/[slug]` — Product details
- `/api/repos` — Git repositories
- `/api/repos/detail?repo=name` — Repo details
