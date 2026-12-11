// Unit tests for the deterministic scorer. Fixtures below are SYNTHETIC sample
// shapes mirroring the CoinGecko response fields — not real token data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreToken, buildMemo } from '../src/risk.js';

const healthy = {
  token: { attributes: { symbol: 'OK', name: 'Okay', price_usd: '1.2', fdv_usd: '9000000', price_change_percentage: { h24: '4' } } },
  info: { attributes: { symbol: 'OK', name: 'Okay', gt_score: 82, gt_verified: true,
    holders: { count: 20000, distribution_percentage: { top_10: '18.5' } } } },
  topPool: { attributes: { name: 'OK / SOL', reserve_in_usd: '800000', locked_liquidity_percentage: '95',
    pool_created_at: '2025-01-01T00:00:00Z', volume_usd: { h24: '50000' } } },
};

const trap = {
  token: { attributes: { symbol: 'RUG', name: 'Rug', price_usd: '0.0001', price_change_percentage: { h24: '240' } } },
  info: { attributes: { symbol: 'RUG', name: 'Rug', gt_score: 21, mint_authority: 'SomeAuthority111',
    holders: { count: 63, distribution_percentage: { top_10: '88.2' } } } },
  topPool: { attributes: { name: 'RUG / SOL', reserve_in_usd: '1200',
    pool_created_at: new Date().toISOString(), volume_usd: { h24: '300' } } },
};

test('healthy token scores GREEN', () => {
  const r = scoreToken(healthy);
  assert.equal(r.verdict, 'GREEN');
  assert.ok(r.score <= 25, `score ${r.score}`);
});

test('trap token scores RED', () => {
  const r = scoreToken(trap);
  assert.equal(r.verdict, 'RED');
  assert.ok(r.score > 55, `score ${r.score}`);
});

test('missing data is penalized, never assumed safe', () => {
  const r = scoreToken({ token: null, info: null, topPool: null });
  assert.ok(r.score > 0);
  assert.ok(r.factors.some((f) => f.value === null));
});

test('revoked authority ("no" from live API) is not penalized', () => {
  const r = scoreToken({
    ...healthy,
    info: { attributes: { ...healthy.info.attributes, mint_authority: 'no', freeze_authority: 'no' } },
  });
  const auth = r.factors.filter((f) => f.name.includes('authority'));
  assert.equal(auth.length, 2);
  assert.ok(auth.every((f) => f.points === 0));
});

test('24h change falls back to pool when token has none (live shape)', () => {
  const r = scoreToken({
    token: { attributes: { symbol: 'X' } },
    info: healthy.info,
    topPool: { attributes: { ...healthy.topPool.attributes, price_change_percentage: { h24: '-120' } } },
  });
  const vol = r.factors.find((f) => f.name.includes('24h price change'));
  assert.equal(vol.points, 18);
});

test('memo cites source and verdict', () => {
  const scoreResult = scoreToken(healthy);
  const memo = buildMemo({ address: 'Addr111', ...healthy, topHolders: [], scoreResult, fetchedAt: '2026-12-11T00:00:00Z' });
  assert.match(memo, /GREEN/);
  assert.match(memo, /Data provided by CoinGecko/);
  assert.match(memo, /not financial advice/);
});

test('null values are missing data, never safe zeros', () => {
  const r = scoreToken({
    token: { attributes: { total_reserve_in_usd: null } },
    info: { attributes: { holders: { count: null, distribution_percentage: { top_10: null } }, gt_score: null } },
    topPool: { attributes: { reserve_in_usd: null } },
  });
  const byName = Object.fromEntries(r.factors.map((f) => [f.name, f.points]));
  assert.equal(byName['Pool liquidity'], 15);
  assert.equal(byName['Top-10 holder share %'], 10);
  assert.equal(byName['Holder count'], 8);
  assert.equal(byName['GT Score'], 12);
  assert.equal(byName['Mint authority'], 6);
  assert.equal(r.verdict, 'RED');
});
