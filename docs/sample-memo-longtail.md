# AIDA Lens risk memo — QSTRK (Quantum Stark)

- Solana address: `MMbwtVyYuGEPTqNYchQXpXaLCt7KdKZknLxuDCsiyXA`
- Verdict: **RED** (risk score 70/100, deterministic — see factors)
- Price: $0.00003146 · FDV: $31,463.96 · Market cap: n/a
- Deepest pool: QSTRK / SOL · reserve $11,356.82 · 24h volume $521.04
- Holders: n/a · top-10 share: n/a
- GT Score: n/a

## Risk factors (raw value → points)
- Pool liquidity: 11,356.82 → +18 ($10k–$50k reserve, slippage likely)
- Top-10 holder share %: unknown → +10 (Holder distribution not returned)
- Holder count: unknown → +8 (Holder count not returned)
- GT Score: unknown → +12 (GT Score not returned)
- Mint authority: revoked → +0 (Mint authority revoked ("no" from API))
- Freeze authority: revoked → +0 (Freeze authority revoked ("no" from API))
- Honeypot flag: unknown → +0 (API cannot tell — test a tiny sell before trusting it)
- GT Verified: no → +4 (Not GT Verified)
- Pool age (days): 0 → +18 (Pool < 2 days old)
- |24h price change| %: 10.1 → +0 (≤ 15% move in 24h)

## Why did it move? (24h, CoinGecko pool data)
- Price up 10.1% in 24h, +10.1% in the last 6h, +10.1% in the last hour.
- 24h volume $521 (0.0x pool reserve).
- 4 buys vs 0 sells in 24h (100% buys) from 4 unique traders.

## Check manually before buying
- Who controls the top wallets, and are they team/treasury or unknown?
- Is liquidity locked/burned, and for how long?
- Does the project have a real product and public team, or only a ticker?

Data provided by CoinGecko API, fetched 2026-12-11T05:23:00.504Z. Read-only due-diligence aid, not financial advice.
