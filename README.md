# Mini AI Agent

A small tool-using AI agent. Type a prompt and pick a tool (**web search** or **calculator**). The backend runs the tool, an LLM turns the result into a friendly answer, and every run is saved and shown in a recent-runs history.

## How it works

```text
Next.js UI ──POST /run──▶ Express API
                            │ 1. validate the request (Zod)
                            │ 2. run the tool: web search (DuckDuckGo) or calculator
                            │ 3. LLM writes the answer: OpenAI or Gemini, plain fallback if neither is set
                            │ 4. save the run to PostgreSQL
                            │ 5. refresh the recent-runs cache in Redis (5 min TTL)
                            ▼
                         JSON answer
```

## Features

- **Two tools:** DuckDuckGo instant-answer search and a calculator that only accepts numbers and arithmetic operators
- **Swappable LLM:** uses OpenAI if its key is set, otherwise Gemini; returns a plain answer if no key is set or the LLM call fails
- **Run history:** every run (prompt, tool, tokens used, response) is stored in PostgreSQL
- **Caching:** recent runs are served from Redis, falling back to the database on a cache miss
- **Safe API:** request validation with Zod, security headers with Helmet, graceful shutdown
- **Tests:** Jest tests for the tools and for request validation
- **Docker:** Docker Compose for PostgreSQL and Redis

## Tech stack

| Layer | Tech |
| --- | --- |
| Frontend | Next.js 15, React 19, TypeScript |
| Backend | Node.js, Express, TypeScript, Zod, Helmet |
| AI | OpenAI API, Google Gemini API |
| Data | PostgreSQL, Redis |
| Testing and tooling | Jest, ts-jest, Docker Compose |

## Repository layout

The code is split across two branches:

| Branch | Contents |
| --- | --- |
| `back-end` | `alpha-agent-backend/`: the Express API |
| `front-end` | The Next.js app |

## API

| Method | Route | What it does |
| --- | --- | --- |
| POST | `/run` | Body `{ "prompt": "...", "tool": "web-search" \| "calculator" }`. Runs the tool and returns the answer. |
| GET | `/runs` | The 10 most recent runs (cached) |
| GET | `/health` | Health check |

## Run locally

**Backend** (`back-end` branch):

```bash
cd alpha-agent-backend
npm install
# create a .env file (see below), start PostgreSQL and Redis, then:
npm run dev     # http://localhost:3001
npm test
```

`.env` variables:

```text
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/<db>
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=        # or OPENAI_API_KEY
PORT=3001
```

**Frontend** (`front-end` branch):

```bash
npm install
npm run dev     # http://localhost:3000
```
