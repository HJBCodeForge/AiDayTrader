# AI Day Trader

A full-stack TypeScript app that analyzes market phases (Wyckoff: Accumulation, Markup, Distribution, Markdown) on 4H/1H/15m timeframes, selects a fitting intraday strategy, and executes trades via broker adapters. Includes auth, risk management (10% capital per trade), dashboards for PnL and account growth, and a pluggable broker API with paper trading by default.

- Web client: Next.js + Tailwind for a beautiful UI
- Server: Node + Express + Prisma + PostgreSQL (SQLite dev) + Zod
- Broker adapters: Paper (sim), IBKR stub, Robinhood/Webull/Pepperstone placeholders
- Strategy engine: Implements range-breakout, bull-flag, range-breakdown, bear-flag per provided rules
- Risk: 10% of available funds cap, server-side enforced
- Charts: Trades by asset, PnL, equity curve

## Quick start

Prereqs: Node 18+, pnpm (or npm), Docker (optional for Postgres)

1. Install deps
   - server: `cd server && pnpm i`
   - web: `cd web && pnpm i`
2. Environment
   - Copy `.env.example` to `.env` in both `server/` and `web/`. Fill secrets.
3. Dev
   - server: `pnpm dev`
   - web: `pnpm dev`
4. Open http://localhost:3000

Paper trading is on by default. Switch to real brokers by implementing credentials and enabling the adapter in `server/src/config.ts`.

## Disclaimers
This software is for educational use. Trading involves risk. Ensure compliance with broker terms and local regulations. Use paper trading first.
# AiDayTrader
