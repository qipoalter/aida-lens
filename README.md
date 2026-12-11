# AIDA Lens — Solana Long-Tail Due-Diligence Agent

Built for the CoinGecko API x Superteam "Long Tail" hackathon, AI Agents track.
Submission deadline: 15 Dec 2026, 23:59 UTC.

**Paste a Solana token. Get a sourced risk memo in seconds — every number
traceable, nothing invented.**

New Solana tokens launch every minute, and most long-tail tokens are liquidity
traps or holder-concentration plays. A generic chatbot will happily invent
numbers about them. AIDA Lens instead pulls live onchain data from the
CoinGecko API and scores risk deterministically: pool liquidity, holder
concentration, GT Score, mint/freeze authority, pool age, and 24h volatility.
Every factor shows its raw value and threshold, so anyone can audit the
Green/Yellow/Red verdict. Read-only: no wallet, no funds, no trading, and no
price predictions.

![AIDA Lens UI — BONK GREEN 18/100, live CoinGecko data](docs/ui-bonk.svg)

Live sample memos (real API data, fetched 11 Dec 2026):
[BONK — GREEN 18/100](docs/sample-memo-bonk.md) ·
[fresh long-tail token — RED 100/100](docs/sample-memo-longtail.md)

## Features
- Analyze by Solana token address or ticker (ticker resolved via pool search).
- Scout mode: ranks the freshest Solana pools safest-first with auditable
  reasons (reserve, volume/reserve churn, unique traders), so you can vet a
  token minutes after launch, before buying anything.
- Compare mode: two tokens side by side, factor by factor.
- Watchlist: save a token's baseline score/liquidity/holder share; re-checks
  flag verdict changes, liquidity exits, and rising concentration.
- "Why did it move?" section in every memo: 24h/6h/1h price windows, volume
  vs reserve churn, buy/sell balance, unique traders, wash-trading flags.
- Price chart: hourly OHLCV of the deepest pool (48h) rendered as an inline
  SVG, with window change — pump/dump shapes visible at a glance.
- Holder-label interpretation: labeled (exchange/known) vs anonymous
  concentration split, largest anonymous wallet flagged.
- Portfolio scan: up to 10 tokens at once, verdicts riskiest-first.
- Bahasa Indonesia / English UI toggle (memo stays English for judges).
- HTTP API documented in [docs/API.md](docs/API.md) for other agents/tools.
- Share card: one-click 1200×630 PNG verdict card for X/Telegram.
- Scout digest export: dated Markdown ranking of the freshest pools.
- Anti-clone ticker resolution: candidates are verified by holder count and
  GT Score, because clones can fake pool reserve (a live POPCAT clone showed
  $210M reserve) but not a million holders.
- Calibration: [docs/CALIBRATION.md](docs/CALIBRATION.md) — 10 established
  Solana tokens (median score ~30, none RED) vs 10 freshest long-tail tokens
  (all RED 96–100), live CoinGecko data, 11 Dec 2026.
- Deterministic risk score (0–100) with an auditable factor table — missing
  data is penalized, never assumed safe.
- One-page Markdown memo export with source attribution and fetch timestamp.
- Top-holder wallets with labels and percentages (Analyst plan and above;
  degrades gracefully without it).

## Setup
Requires Node.js >= 20. Zero dependencies — nothing to install.

1. Copy `.env.example` to `.env` and add your CoinGecko API key.
2. `npm start`, then open http://localhost:3000
3. `npm test` runs the risk-scorer unit tests (synthetic fixtures, including
   regressions for live-API response shapes verified 11 Dec 2026).

Never commit a real API key. `.env` is git-ignored; `.env.example` holds no
secrets.

## How CoinGecko API is used
All figures in the memo come from these CoinGecko onchain endpoints
(network `solana`), each verified live on 11 Dec 2026 with an Analyst key:

- `GET /onchain/networks/solana/tokens/{address}?include=top_pools` — price,
  FDV/market cap, total reserve, and the deepest DEX pools (reserve, 24h
  volume, pool age, 24h price change).
- `GET /onchain/networks/solana/tokens/{address}/info` — GT Score and its
  breakdown, holder count + top-10 distribution %, mint/freeze authority
  (`"no"` means revoked), honeypot flag, GT Verified flag.
- `GET /onchain/networks/solana/tokens/{address}/top_holders?holders=10` —
  top holder wallets, labels, percentages, and USD values.
- `GET /onchain/search/pools?query=...` — resolve a ticker/name to a Solana
  token address via its deepest pool.
- `GET /onchain/networks/solana/new_pools?page=1` — freshest Solana pools for
  the scan mode.

Auth: Analyst/Pro key via the `x-cg-pro-api-key` header on
`pro-api.coingecko.com` (set `COINGECKO_PLAN=demo` for a free Demo key on
`api.coingecko.com`). Data provided by CoinGecko.

## How Solana is used
Solana onchain tokens and DEX pools are the product, not a bolt-on: the agent
reads Solana pool liquidity depth and age, token holder distribution, and
mint/freeze authority state to judge whether a long-tail Solana token is even
exit-able. It never connects a wallet or signs anything.

## Traps this agent is built to catch
| Trap | Live example | Defence |
|---|---|---|
| Clone token, same symbol | POPCAT clone pool with $210M fake reserve | Ticker candidates verified by holder count + GT Score, not reserve |
| Brand impersonation | Fresh "Anthropic" / "GTA" / "ELON" tokens in new_pools | No website/socials +8, not GT Verified +4, fresh pool age penalized |
| Fake liquidity | Reserve near $0, or volume >> reserve | Liquidity factor on total reserve; churn flagged in why-moved |
| Wash trading | High volume, handful of unique traders | Unique-trader checks in scout + why-moved |
| Holder dump risk | Top-10 share >65%, developer holding >10% | Concentration + developer-holding factors |
| Mint/freeze not revoked | Issuer can inflate or freeze | Authority factors (API `"no"` = revoked, verified live) |
| Honeypot | API flag true/yes | +30 points; "unknown" is never assumed safe |
| Liquidity exit after you buy | Reserve pulled post-launch | Watchlist re-checks flag liquidity drops >= 30% |
| Missing data dressed as safety | No holder distribution returned | Missing data is penalized, never assumed safe |

## Scoring, briefly
Points add up from eight factors (pool liquidity ≤30, top-10 holder share
≤30, GT Score ≤24, pool age ≤18, volatility ≤18, holder count ≤16, locked
liquidity ≤14, active mint/freeze authority +12 each, honeypot flag +30),
capped at 100. Verdict: ≤25 GREEN, ≤55 YELLOW, >55 RED. Thresholds are in
`src/risk.js` next to each factor.

## Screenshots
UI review cards rendered from live data (11 Dec 2026): [BONK GREEN](docs/ui-bonk.svg) · [fresh token RED](docs/ui-fresh.svg).
