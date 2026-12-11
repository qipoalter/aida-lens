// AIDA Lens — zero-dependency Node server (Node >= 20, global fetch).
// Run: cp .env.example .env, add key, then `npm start` (loads .env via --env-file).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { hasKey, tokenData, tokenInfo, topHolders, searchPools, newPools, poolOhlcv } from './coingecko.js';
import { scoreToken, buildMemo } from './risk.js';
import { rankScout, explainMove, buildDigest, candidateTokens, diffWatch, holderInsight } from './agent.js';

const here = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const numOrNull = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

async function resolveAddress(q) {
  if (SOLANA_ADDRESS.test(q)) return q;
  // Ticker/name search: aggregate-reserve candidates, verified by holders+GT.
  const found = await searchPools(q);
  const candidates = candidateTokens(found.data, 3, q);
  if (!candidates.length) throw Object.assign(new Error(`No Solana pool found for "${q}"`), { status: 404 });
  if (candidates.length === 1) return candidates[0].address;
  // Verify candidates by holder count + GT Score: clones can fake reserve,
  // they cannot fake a million holders.
  const verified = await Promise.all(candidates.map(async (c) => {
    try {
      const info = await tokenInfo(c.address);
      const holders = Number(info.data?.attributes?.holders?.count) || 0;
      const gt = Number(info.data?.attributes?.gt_score) || 0;
      return { ...c, trust: Math.log10(holders + 1) * 20 + gt };
    } catch { return { ...c, trust: 0 }; }
  }));
  verified.sort((a, b) => b.trust - a.trust);
  return verified[0].address;
}

// Short in-memory cache: watchlist/compare re-checks should not burn API
// quota. fetchedAt stays the original fetch time, so staleness is honest.
const cache = new Map();
const CACHE_TTL_MS = 60_000;
function cached(key) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  cache.delete(key);
  return null;
}

async function analyze(address) {
  const hit = cached(address);
  if (hit) return hit;
  // Start holders in parallel; it is Analyst+ and degrades gracefully.
  const holdersPromise = topHolders(address, 10)
    .then((h) => h?.data?.attributes?.holders ?? null)
    .catch(() => null);
  const [data, info] = await Promise.all([tokenData(address), tokenInfo(address)]);
  const holders = await holdersPromise;

  const pools = (data.included || []).filter((x) => x.type === 'pool');
  const topPool = pools.sort(
    (a, b) => Number(b.attributes?.reserve_in_usd || 0) - Number(a.attributes?.reserve_in_usd || 0),
  )[0] || null;

  // Price chart (hourly OHLCV of deepest pool); degrade gracefully.
  let chart = null;
  const poolAddress = topPool?.attributes?.address || topPool?.id?.replace(/^solana_/, '');
  if (poolAddress) {
    try {
      const o = await poolOhlcv(poolAddress, 48);
      const list = o?.data?.attributes?.ohlcv_list || [];
      chart = list.map(([ts, , , , close, volume]) => ({ ts, close, volume }))
        .sort((a, b) => a.ts - b.ts);
      if (!chart.length) chart = null;
    } catch { /* chart is optional */ }
  }
  const insight = holderInsight(holders);
  const scoreResult = scoreToken({ token: data.data, info: info.data, topPool });
  const fetchedAt = new Date().toISOString();
  const moveLines = explainMove(topPool);
  const memo = buildMemo({
    address, token: data.data, info: info.data, topPool,
    topHolders: holders, scoreResult, fetchedAt, moveLines, holderLines: insight?.lines,
  });
  // Snapshot the watchlist diffs against on the next check.
  const snapshot = {
    address,
    symbol: info.data?.attributes?.symbol ?? data.data?.attributes?.symbol ?? null,
    score: scoreResult.score,
    verdict: scoreResult.verdict,
    liquidityUsd: numOrNull(data.data?.attributes?.total_reserve_in_usd ?? topPool?.attributes?.reserve_in_usd),
    top10Share: numOrNull(info.data?.attributes?.holders?.distribution_percentage?.top_10),
    fetchedAt,
  };
  return { address, fetchedAt, scoreResult, memo, moveLines, chart, holderInsight: insight, snapshot, token: data.data, info: info.data, topPool, pools, topHolders: holders };
}

const json = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store',
    'x-content-type-options': 'nosniff' });
  res.end(JSON.stringify(body));
};

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (req.method !== 'GET' && !(req.method === 'POST' && ['/api/watch','/api/portfolio'].includes(url.pathname))) {
      return json(res, 405, { error: 'method not allowed' });
    }
    if (url.pathname === '/') {
      const html = await readFile(join(here, '..', 'public', 'index.html'), 'utf8');
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' });
      return res.end(html);
    }
    if (url.pathname === '/api/health') {
      return json(res, 200, { ok: true, apiKeyConfigured: hasKey() });
    }
    if (!url.pathname.startsWith('/api/')) return json(res, 404, { error: 'not found' });
    if (!hasKey()) return json(res, 503, { error: 'COINGECKO_API_KEY not configured on the server' });

    if (url.pathname === '/api/fresh' || url.pathname === '/api/scout') {
      const fresh = await newPools(1);
      // Scout ranks fresh pools safest-first with auditable reasons.
      return json(res, 200, { fetchedAt: new Date().toISOString(), pools: rankScout(fresh.data).slice(0, 10) });
    }
    if (url.pathname === '/api/digest') {
      const fresh = await newPools(1);
      const fetchedAt = new Date().toISOString();
      const ranked = rankScout(fresh.data).slice(0, 10);
      return json(res, 200, { fetchedAt, pools: ranked, digest: buildDigest(ranked, fetchedAt) });
    }
    if (url.pathname === '/api/analyze') {
      const q = (url.searchParams.get('q') || '').trim();
      if (!q) return json(res, 400, { error: 'Pass ?q=<solana token address or ticker>' });
      return json(res, 200, await analyze(await resolveAddress(q)));
    }
    if (url.pathname === '/api/watch' && req.method === 'POST') {
      // Server-side diff so UI and agent logic can never drift apart.
      let body = '';
      for await (const chunk of req) { body += chunk; if (body.length > 10_000) break; }
      let prev;
      try { prev = JSON.parse(body).prev; } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
      if (!prev?.address) return json(res, 400, { error: 'Pass {prev: <snapshot>}' });
      const current = await analyze(await resolveAddress(prev.address));
      return json(res, 200, { alerts: diffWatch(prev, current.snapshot), snapshot: current.snapshot });
    }
    if (url.pathname === '/api/portfolio' && req.method === 'POST') {
      let body = '';
      for await (const chunk of req) { body += chunk; if (body.length > 20_000) break; }
      let tokens;
      try { tokens = JSON.parse(body).tokens; } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
      if (!Array.isArray(tokens) || !tokens.length) {
        return json(res, 400, { error: 'Pass {tokens: ["BONK", "<address>", ...]}' });
      }
      const list = [...new Set(tokens.map((t) => String(t).trim()).filter(Boolean))].slice(0, 10);
      const results = [];
      for (const q of list) {
        try {
          const r = await analyze(await resolveAddress(q));
          results.push({ query: q, address: r.address, symbol: r.snapshot.symbol,
            score: r.scoreResult.score, verdict: r.scoreResult.verdict,
            liquidityUsd: r.snapshot.liquidityUsd, top10Share: r.snapshot.top10Share });
        } catch (err) {
          results.push({ query: q, error: err.status ? err.message : 'analysis failed' });
        }
      }
      results.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
      const counts = { GREEN: 0, YELLOW: 0, RED: 0, error: 0 };
      for (const r of results) counts[r.verdict || 'error'] += 1;
      return json(res, 200, { fetchedAt: new Date().toISOString(), counts, results });
    }
    if (url.pathname === '/api/compare') {
      const a = (url.searchParams.get('a') || '').trim();
      const b = (url.searchParams.get('b') || '').trim();
      if (!a || !b) return json(res, 400, { error: 'Pass ?a=<token>&b=<token>' });
      if (a.toLowerCase() === b.toLowerCase()) return json(res, 400, { error: 'Compare needs two different tokens' });
      const [left, right] = await Promise.all([
        resolveAddress(a).then(analyze),
        resolveAddress(b).then(analyze),
      ]);
      return json(res, 200, { fetchedAt: new Date().toISOString(), left, right });
    }
    return json(res, 404, { error: 'not found' });
  } catch (err) {
    if (!err.status) console.error(err);
    return json(res, err.status || 502, {
      error: err.status ? String(err.message) : 'Internal error — check server logs',
    });
  }
}).listen(PORT, () => console.log(`AIDA Lens on http://localhost:${PORT} (API key ${hasKey() ? 'configured' : 'MISSING'})`));
