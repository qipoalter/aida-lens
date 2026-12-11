# AIDA Lens API

Local HTTP API served by `npm start` (default `http://localhost:3000`).
All responses are JSON. The server holds the CoinGecko API key; clients
never see it. Analysis results are cached for 60 seconds per token;
`fetchedAt` always shows the original fetch time.

> Scope note: this documents the public HTTP surface only. Scoring
> internals live in `src/risk.js` and are covered by the README trap table
> and `docs/CALIBRATION.md`.

## GET /api/health

```json
{ "ok": true, "apiKeyConfigured": true }
```

## GET /api/analyze?q=<address-or-ticker>

Full risk memo for one Solana token. Tickers are resolved anti-clone
(candidates verified by holder count + GT Score).

Response fields: `address`, `fetchedAt`, `scoreResult {score, verdict,
factors[]}`, `memo` (Markdown), `moveLines[]` (why-did-it-move),
`chart[]` (48 hourly closes), `holderInsight`, `snapshot` (watchlist
baseline), plus raw `token`, `info`, `topPool`, `topHolders`.

```bash
curl 'http://localhost:3000/api/analyze?q=BONK'
```

## GET /api/compare?a=<token>&b=<token>

Same analysis for two tokens: `{ fetchedAt, left, right }`.

## POST /api/portfolio

Scan up to 10 tokens at once, riskiest first.

```bash
curl -X POST http://localhost:3000/api/portfolio \
  -H 'content-type: application/json' \
  -d '{"tokens":["BONK","WIF"]}'
```

```json
{ "fetchedAt": "…", "counts": {"GREEN":2,"YELLOW":0,"RED":0,"error":0},
  "results": [ { "query":"BONK", "symbol":"Bonk", "score":18,
                 "verdict":"GREEN", "liquidityUsd":1303686, "top10Share":40.41 } ] }
```

## GET /api/scout

Freshest Solana pools ranked safest-first with auditable reasons:
`{ fetchedAt, pools: [{ name, tokenAddress, reserveUsd, score, reasons[] }] }`.

## GET /api/digest

Same ranking as a dated Markdown report: `{ fetchedAt, pools, digest }`.

## POST /api/watch

Re-check a watchlist snapshot and return change alerts.

```bash
curl -X POST http://localhost:3000/api/watch \
  -H 'content-type: application/json' \
  -d '{"prev": <snapshot from /api/analyze>}'
```

```json
{ "alerts": ["Liquidity dropped 42% (…) — possible exit"], "snapshot": { } }
```

## Errors

`400` bad input · `404` token/pool not found · `405` wrong method ·
`502` CoinGecko request failed/timed out · `503` API key not configured.
Error bodies are `{ "error": "…" }` and never echo upstream payloads.

Data provided by CoinGecko API. Read-only due-diligence aid, not financial advice.
