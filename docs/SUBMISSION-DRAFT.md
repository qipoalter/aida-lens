# Superteam Earn submission draft — Long Tail: AI Agents with CoinGecko Data

Fill the Earn form fields from this draft. Submit only after final approval,
from the user's own browser (Cloudflare blocks the Muse browser login).
Uses 1 of 3 Earn credits. Deadline 16 Dec 2026 06:59 WIB; target 15 Dec night WIB.

## Project name
AIDA Lens — Solana Long-Tail Due-Diligence Agent

## One-liner
Paste a Solana token, get a sourced risk memo in seconds — every number
traceable to the CoinGecko API, nothing invented.

## Description
New Solana tokens launch every minute, and most long-tail tokens are
liquidity traps or holder-concentration plays. Generic AI chatbots invent
numbers about them. AIDA Lens is a read-only due-diligence agent that pulls
live Solana onchain data from the CoinGecko API — pool liquidity and age,
holder count and top-10 concentration, GT Score, mint/freeze authority,
honeypot flag, top-holder wallets — and scores risk deterministically
(0–100, Green/Yellow/Red). Every factor shows its raw value and threshold,
missing data is penalized rather than assumed safe, and the one-page memo
exports to Markdown with CoinGecko attribution and a fetch timestamp.

Modes: analyze any token by address or ticker; scout-rank the newest Solana
pools safest-first with reasons and vet a token minutes after launch; compare
two tokens side by side; and a watchlist that flags verdict changes,
liquidity exits, and rising holder concentration on re-check. Every memo
includes a "Why did it move?" section (price windows, volume/reserve churn,
buy/sell balance, wash flags), ticker resolution is anti-clone (candidates
verified by holders + GT Score), and thresholds are calibrated on a live
20-token sample: established tokens median ~30 with none RED, fresh
long-tail tokens all RED 96–100 (docs/CALIBRATION.md). Live-verified examples:
BONK scores GREEN 18/100 (top-10 holders 40.41%, GT Score 58.9, total reserve ~$1.3M, deepest
pool reserve ~$188k, authorities revoked), while a fresh long-tail token
from new_pools scores RED 100/100 (near-zero reserve, GT Score 0, no holder
distribution). No wallet, no funds, no trading, no price predictions.

## How CoinGecko API is used
Five onchain endpoints on network `solana`, all verified live 11 Dec 2026
with the Analyst hackathon key: tokens/{address}?include=top_pools,
tokens/{address}/info, tokens/{address}/top_holders, search/pools, and
networks/solana/new_pools. Auth via x-cg-pro-api-key on pro-api.coingecko.com.
Data provided by CoinGecko.

## How Solana is used
Solana tokens and DEX pools are the core data: liquidity depth, pool age,
holder distribution, and mint/freeze authority state decide whether a
long-tail token is exit-able at all. The agent never connects a wallet.

## Links to fill in before submit
- GitHub repo (public): TODO — publish only with user approval
- Demo video (≤3 min): https://youtu.be/XAJkZqA74eE (2:13, real UI recording + English voiceover)
- Screenshots: docs/ui-bonk.svg + docs/ui-fresh.svg (live data, 11 Dec 2026)
