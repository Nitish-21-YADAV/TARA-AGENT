# Tara - Personal Finance Research Agent

Built with Mastra, Express, PostgreSQL.

## Setup

1. `npm install`
2. Create `.env` from `.env.example`
3. Create Postgres database and run schema from `src/db/schema.sql`
4. Run ingest: `DATA_DIR=./data/sample_a npm run ingest`
5. Start server: `npm run dev`
6. Test: `curl -X POST http://localhost:3000/ask -d '{"question":"How much did I spend on food?"}' -H "Content-Type: application/json"`

## Deployed URL

(Provide your Render/Fly.io URL)

## Evals

`npm run eval` (ensure server is running locally)

## Observability

Logs printed to console with requestId, tools called, latency, etc.