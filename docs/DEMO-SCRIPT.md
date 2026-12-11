# Demo video script — AIDA Lens (max 3 minutes)

Record screen + voiceover (English). Run `npm start` first with the Analyst
key in `.env`. Do not show the `.env` file or the key on screen.

## 0:00–0:25 — Problem
"Solana launches new tokens every minute. Most long-tail tokens are liquidity
traps — and a normal AI chatbot will just invent numbers about them. AIDA Lens
is a due-diligence agent where every number comes from the CoinGecko API, with
a timestamp. Nothing invented."

Show: AIDA Lens home page.

## 0:25–1:10 — Healthy-ish token (BONK)
Type `BONK`, click Analyze.
"Type a ticker. AIDA Lens resolves it through CoinGecko pool search, then
pulls token data, token info, and top holders. BONK scores GREEN, 18 out of
100 — and you can see exactly why: top-10 holders own 40 percent, GT Score
58.9, total reserve about 1.3 million dollars across pools. Mint and freeze
authority are revoked. Every factor shows its raw value and threshold, so the
verdict is auditable, not a black box."

Show: factor table, scroll to top holders and the "Why did it move?" section.

## 1:10–2:00 — Fresh long-tail trap
Click "Scout newest pools" — fresh pools ranked safest-first with reasons — then click a tiny-reserve one.
"This is the real use case: vetting a token minutes after launch. This one
just launched — reserve around a thousand dollars, GT Score zero, no holder
distribution returned. RED, around ninety out of one hundred (live score at recording time). Missing data is penalized, never
assumed safe. That is the difference between research and exit liquidity."

Show: RED verdict + factor table.

## 2:00–2:20 — Agent behaviours
"Add BONK to the watchlist. On re-check, AIDA Lens flags verdict changes,
liquidity exits, and rising holder concentration against the saved baseline.
And any two tokens can be compared side by side, factor by factor."
Show: + Watchlist, Check watchlist, compare field.

## 2:20–2:45 — Memo export + how it works
Click "Download memo (.md)", open it briefly.
"One click exports a Markdown memo with the verdict, key figures, red flags,
and what to check manually — attributed to CoinGecko with the fetch time.
Under the hood: five CoinGecko onchain endpoints on the Solana network —
token data with top pools, token info, top holders, pool search, and new
pools. The scoring is deterministic code, not an LLM guess."

## 2:45–3:00 — Close
"AIDA Lens is read-only: no wallet, no funds, no trading, no price
predictions. Paste a Solana token, get a sourced risk memo in seconds.
Built with the CoinGecko API for the Superteam Long Tail hackathon."

Show: home page / repo README.
