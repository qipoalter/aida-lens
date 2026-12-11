import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffWatch, scoutScore, rankScout } from '../src/agent.js';

test('watchlist alerts on verdict change and liquidity exit', () => {
  const prev = { score: 20, verdict: 'GREEN', liquidityUsd: 1_000_000, top10Share: 30 };
  const cur = { score: 62, verdict: 'RED', liquidityUsd: 200_000, top10Share: 38 };
  const alerts = diffWatch(prev, cur);
  assert.ok(alerts.some((a) => a.includes('GREEN → RED')));
  assert.ok(alerts.some((a) => a.includes('Liquidity dropped 80%')));
  assert.ok(alerts.some((a) => a.includes('Top-10')));
});

test('watchlist quiet when nothing material changed', () => {
  const snap = { score: 20, verdict: 'GREEN', liquidityUsd: 1_000_000, top10Share: 30 };
  assert.deepEqual(diffWatch(snap, { ...snap, score: 23 }), []);
});

test('scout ranks deep, active pools safer than near-zero ones', () => {
  const pool = (reserve, traders, addr = 'Addr111') => ({
    attributes: {
      name: 'X / SOL', reserve_in_usd: String(reserve),
      volume_usd: { h24: '5000' }, price_change_percentage: { h24: '3' },
      transactions: { h24: { unique_traders: traders } },
    },
    relationships: { base_token: { data: { id: 'solana_' + addr } } },
  });
  const ranked = rankScout([pool(50, 2, 'A'), pool(200_000, 500, 'B'), pool(5_000, 40, 'C'), pool(900_000, 900, 'B')]);
  assert.equal(ranked.length, 3); // duplicate base token deduped
  assert.equal(ranked[0].reserveUsd, 900_000);
  assert.equal(ranked[2].reserveUsd, 50);
  assert.ok(ranked[0].score < ranked[2].score);
  assert.ok(scoutScore(pool(0, 0)).score >= 80);
});

import { explainMove, buildDigest } from '../src/agent.js';

test('explainMove describes direction, churn and wash risk', () => {
  const lines = explainMove({ attributes: {
    price_change_percentage: { h24: '-30', h6: '5', h1: '1' },
    volume_usd: { h24: '500000' }, reserve_in_usd: '20000',
    transactions: { h24: { buys: 900, sells: 100, unique_traders: 8 } },
  }});
  assert.ok(lines.some((l) => l.includes('down 30.0%')));
  assert.ok(lines.some((l) => l.includes('reversing')));
  assert.ok(lines.some((l) => l.includes('wash')));
});

test('digest ranks and attributes', () => {
  const md = buildDigest([{ score: 40, name: 'X / SOL', reserveUsd: 24000, reasons: ['thin reserve'] }], '2026-12-11T00:00:00Z');
  assert.match(md, /scout digest/);
  assert.match(md, /Data provided by CoinGecko/);
});

import { candidateTokens } from '../src/agent.js';

test('candidateTokens prefers base-token match over quote match', () => {
  const pools = [
    { id: 'solana_p1', attributes: { name: 'RAYCAT / RAY', reserve_in_usd: '999999' },
      relationships: { base_token: { data: { id: 'solana_RAYCATADDR' } } } },
    { id: 'solana_p2', attributes: { name: 'RAY / USDC', reserve_in_usd: '1000' },
      relationships: { base_token: { data: { id: 'solana_RAYADDR' } } } },
  ];
  assert.equal(candidateTokens(pools, 3, 'RAY')[0].address, 'RAYADDR');
});

test('explainMove does not call a flat 6h a reversal', () => {
  const lines = explainMove({ attributes: {
    price_change_percentage: { h24: '-10', h6: '0', h1: '0' },
    volume_usd: { h24: '100' }, reserve_in_usd: '1000',
  }});
  assert.ok(!lines.some((l) => l.includes('reversing')));
});

import { holderInsight } from '../src/agent.js';

test('holderInsight separates labeled from anonymous concentration', () => {
  const r = holderInsight([
    { rank: 1, label: null, percentage: '18.5' },
    { rank: 2, label: 'Binance', percentage: '9.0' },
    { rank: 3, label: null, percentage: '4.0' },
  ]);
  assert.equal(r.largestUnlabeled, 18.5);
  assert.ok(r.lines.some((l) => l.includes('anonymous seller')));
  assert.equal(holderInsight([]), null);
});
