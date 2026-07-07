# Alta Voice AI Platform

A platform where you describe a voice AI agent in natural language → Claude generates a structured agent config → the agent calls leads, qualifies them, and books meetings.

Built as a home assignment demonstrating: multi-agent systems, voice AI (Vapi), Claude API for agent generation, and GTM qualification logic.

---

## Quick Start (2 terminals)

### Prerequisites
- Node.js 18+
- API keys (already in `backend/.env`)

### Terminal 1 — Backend
```bash
cd backend
npm install
npm run dev
# → http://localhost:3001
```

### Terminal 2 — Frontend
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

Or from root with one command:
```bash
npm install
npm run dev
```

Open **http://localhost:5173**

---

## Demo Flow (3 steps)

### Step 1: Build Your Agent
- Go to **Agent Builder**
- Type something like: *"Build me an SDR agent for B2B SaaS companies. It should qualify VP-level buyers with 200+ employees who are actively looking for sales tooling."*
- Claude generates a `VoiceAgentConfig` with ICP criteria, qualification questions, and a system prompt
- You can keep refining: *"Make it more aggressive on urgency"* or *"Add a question about current CRM"*

### Step 2: Call a Lead
- Go to **Leads** — 20 demo leads are pre-seeded (varied titles, company sizes, industries)
- Click **Call** on any lead
- Click **Start Call** — your browser microphone activates
- Talk to the AI voice agent as if you're the lead
- Click **End & Qualify** — the transcript is scored against your ICP criteria

### Step 3: Book a Meeting
- If the lead qualifies (score ≥ threshold), a booking form appears
- Pick a date/time → click **Book**
- See the booked meeting in the **Meetings** tab

---

## Architecture

```
frontend (React + Vite)          backend (Express + TypeScript)
  └─ AgentBuilderPage               └─ /api/agent/chat
       ChatInterface → Claude API        agentService.ts → Anthropic SDK
       AgentConfigPreview

  └─ LeadsPage                      └─ /api/leads (GET, PATCH)
       LeadsTable                        queries.ts → SQLite (better-sqlite3)
       VoiceCallPanel
         useVapi.ts → Vapi SDK      └─ /api/calls/qualify (POST)
                                         qualification.ts (ICP + keyword scoring)

  └─ MeetingsPage                   └─ /api/meetings (GET, POST)
       MeetingsTable                     queries.ts → SQLite
```

### Key Decisions & Why

| Decision | Why | Trade-off |
|---|---|---|
| **Claude Sonnet** for agent builder | Best NL→structured JSON quality | Cost vs Haiku; fine for interactive demo |
| **Vapi browser SDK** (no phone) | Zero phone infra, runs in browser, 5-min setup | Not real calls; in production use Vapi's phone number feature |
| **SQLite** (better-sqlite3) | Zero infrastructure, single file, synchronous | No concurrent writes; production → PostgreSQL |
| **Inline agent config** to Vapi | Config changes take effect immediately, no Vapi dashboard sync needed | In production, save assistants to Vapi for reuse |
| **Frontend-driven qualification** | No public URL needed (browser-only demo), simpler | In production, use Vapi's server-url webhook for real-time qualification |
| **Keyword scoring** for qualification | Fast, deterministic, explainable | Less accurate than Claude transcript analysis; production → AI scoring |
| **No auth** | Scope: demo, single-tenant | Production → JWT auth, per-user agent configs |

### Qualification Scoring
Scores a lead 0–100 across two phases:
1. **ICP criteria** (static data): title seniority, company size, industry — weighted by what the agent builder configured
2. **Qualification questions** (transcript keywords): does the transcript contain positive signals for each question topic?

Score ≥ threshold (default 65) → `qualified` → booking offer.

### Vapi Integration
`useVapi.ts` wraps the `@vapi-ai/web` SDK:
- Creates an inline Vapi assistant from `VoiceAgentConfig` (no saved assistant needed)
- Uses Claude Haiku via Vapi's Anthropic model provider
- Collects transcript via `message` events
- On call end: transcript POSTed to `/api/calls/qualify`

---

## Project Structure

```
alta-voice-platform/
├── backend/
│   └── src/
│       ├── config.ts          # fail-fast env var loading
│       ├── logger.ts          # winston structured logging
│       ├── types.ts           # domain types: Lead, Meeting, VoiceAgentConfig
│       ├── db/
│       │   ├── database.ts    # SQLite init + schema
│       │   ├── queries.ts     # typed query helpers (no ORM)
│       │   └── seed.ts        # 20 demo leads
│       ├── routes/            # thin routes: validate → controller
│       ├── services/
│       │   ├── agentService.ts    # Claude Sonnet → VoiceAgentConfig
│       │   └── qualification.ts  # ICP + keyword scoring engine
│       └── middleware/
│           ├── validate.ts    # Joi schema middleware factory
│           └── errorHandler.ts
└── frontend/
    └── src/
        ├── types.ts           # mirrors backend types
        ├── lib/               # axios client, React Query config
        ├── hooks/             # useLeads, useMeetings, useAgentConfig, useVapi
        ├── components/
        │   ├── agent/         # ChatInterface, AgentConfigPreview
        │   ├── leads/         # LeadsTable
        │   ├── meetings/      # MeetingsTable
        │   └── demo/          # VoiceCallPanel
        └── pages/             # DashboardPage, AgentBuilderPage, LeadsPage, MeetingsPage
```

---

## Environment Variables

```env
# backend/.env
ANTHROPIC_API_KEY=sk-ant-...
VAPI_PRIVATE_KEY=...          # from vapi.ai dashboard → API Keys
PORT=3001
NODE_ENV=development
```

The Vapi public key is hardcoded in `frontend/src/hooks/useVapi.ts` (safe — it's a browser publishable key like a Stripe publishable key).
