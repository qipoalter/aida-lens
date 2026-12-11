# AIDA Lens calibration sample — 2026-12-11T05:19:43.081Z

Live CoinGecko data. 10 established Solana tokens
(resolved by ticker search) vs 10 freshest new-pool tokens.
Purpose: check the deterministic thresholds separate the two groups,
instead of trusting hand-picked cut-offs.

| Group | n | Median score | GREEN | YELLOW | RED |
|---|---|---|---|---|---|
| Established | 10 | 30 | 3 | 7 | 0 |
| Fresh long-tail | 10 | 100 | 0 | 0 | 10 |

## Established
| Query | Resolved | Score | Verdict | Liquidity | Holders | GT |
|---|---|---|---|---|---|---|
| BONK | Bonk | 18 | GREEN | $1,303,686 | 1,015,527 | 58.9 |
| WIF | $WIF | 10 | GREEN | $2,337,670 | 264,956 | 78.1 |
| POPCAT | POPCAT | 10 | GREEN | $4,079,833 | 137,131 | 89.2 |
| MEW | MEW | 46 | YELLOW | $2,948,768 | 156,431 | 46.0 |
| BOME | BOME | 30 | YELLOW | $4,033,451 | 92,670 | 77.7 |
| JTO | JTO | 28 | YELLOW | $605,965 | 89,460 | 73.1 |
| PYTH | PYTH | 28 | YELLOW | $619,804 | 297,468 | 73.1 |
| RAY | RAY | 30 | YELLOW | $6,647,492 | 214,388 | 94.8 |
| ORCA | ORCA | 40 | YELLOW | $1,242,941 | 82,929 | 70.5 |
| MNDE | MNDE | 38 | YELLOW | $505,818 | 58,840 | 70.7 |

## Fresh long-tail (newest pools)
| Symbol | Score | Verdict | Liquidity | Holders | GT |
|---|---|---|---|---|---|
| EVIL | 100 | RED | $0 | n/a | n/a |
| trench | 100 | RED | $0 | n/a | n/a |
| Inu | 100 | RED | $0 | n/a | n/a |
| MI | 100 | RED | $0 | n/a | n/a |
| $payday | 100 | RED | $0 | n/a | n/a |
| GNB | 100 | RED | $0 | n/a | n/a |
| SOL | 100 | RED | $0 | n/a | n/a |
| ch | 100 | RED | $0 | n/a | n/a |
| ELONPLS | 100 | RED | $0 | n/a | 19.7 |
| dasdas | 100 | RED | $0 | n/a | 19.7 |

## Why-did-it-move example (BONK, live)
- Price down 2.7% in 24h, -1.2% in the last 6h, +0.0% in the last hour.
- 24h volume $149,039 (0.8x pool reserve).
- 1,032 buys vs 1,303 sells in 24h (44% buys) from 637 unique traders.

# AIDA Lens scout digest — 2026-12-11T05:19:43.081Z

Freshest Solana pools ranked safest-first by scout risk (reserve,
volume/reserve churn, unique traders). Even the safest fresh pool is
speculative — run the full memo before touching anything.

| Scout risk | Pool | Reserve | Why |
|---|---|---|---|
| 45/100 | CLAVTOSHI / WBTC | $3,962 | very thin reserve $3,962; 24h volume $4,440; only 46 unique traders 24h |
| 60/100 | Inu / WBTC | $3,586 | very thin reserve $3,586; 24h volume $530; only 1 unique traders 24h |
| 60/100 | SOL / USDC | $3,182 | very thin reserve $3,182; 24h volume $4; only 1 unique traders 24h |
| 60/100 | MI / WBTC | $2,960 | very thin reserve $2,960; 24h volume $57; only 1 unique traders 24h |
| 60/100 | $payday / SOL | $2,741 | very thin reserve $2,741; 24h volume $53; only 3 unique traders 24h |
| 60/100 | trench / SOL | $2,183 | very thin reserve $2,183; 24h volume $1; only 1 unique traders 24h |
| 60/100 | ch / SOL | $1,912 | very thin reserve $1,912; 24h volume $15; only 1 unique traders 24h |
| 60/100 | CCR / SOL | $1,503 | very thin reserve $1,503; 24h volume $33; only 3 unique traders 24h |
| 60/100 | GNB / SOL | $1,474 | very thin reserve $1,474; 24h volume $49; only 1 unique traders 24h |
| 60/100 | EVIL / SOL | $1,304 | very thin reserve $1,304; 24h volume $14; only 1 unique traders 24h |

Data provided by CoinGecko API. Read-only due-diligence aid, not financial advice.

Data provided by CoinGecko API. Read-only due-diligence aid, not financial advice.
