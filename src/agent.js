// Agent behaviours on top of the deterministic scorer:
// watchlist change detection and new-pool scout ranking.
// Pure functions over CoinGecko-shaped data — unit-tested, no invented numbers.

// Number(null)/Number('')/Number(true) are 0/0/1 — missing data must stay
// missing, never silently become a safe-looking zero.
const num = (v) => {
  if (v === null || v === undefined || v === '' || typeof v === 'boolean') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// Compare a stored watchlist snapshot with a fresh analysis.
// Returns human-readable alerts; empty array means nothing material changed.
export function diffWatch(prev, current) {
  if (!prev || !Number.isFinite(prev.score)) return ['First check — baseline saved'];
  const alerts = [];
  const dScore = current.score - prev.score;
  if (current.verdict !== prev.verdict) {
    alerts.push(`Verdict changed ${prev.verdict} → ${current.verdict} (score ${prev.score} → ${current.score})`);
  } else if (Math.abs(dScore) >= 10) {
    alerts.push(`Risk score moved ${prev.score} → ${current.score} (${dScore > 0 ? '+' : ''}${dScore})`);
  }
  const liqPrev = num(prev.liquidityUsd), liqNow = num(current.liquidityUsd);
  if (liqPrev > 0 && liqNow !== null) {
    const pct = ((liqNow - liqPrev) / liqPrev) * 100;
    if (pct <= -30) alerts.push(`Liquidity dropped ${Math.abs(pct).toFixed(0)}% ($${Math.round(liqPrev).toLocaleString('en-US')} → $${Math.round(liqNow).toLocaleString('en-US')}) — possible exit`);
    else if (pct >= 50) alerts.push(`Liquidity grew ${pct.toFixed(0)}% ($${Math.round(liqPrev).toLocaleString('en-US')} → $${Math.round(liqNow).toLocaleString('en-US')})`);
  }
  const topPrev = num(prev.top10Share), topNow = num(current.top10Share);
  if (topPrev !== null && topNow !== null && topNow - topPrev >= 5) {
    alerts.push(`Top-10 holder share rose ${topPrev.toFixed(1)}% → ${topNow.toFixed(1)}% — concentration increasing`);
  }
  return alerts;
}

// Quick scout score for a fresh pool, from pool fields only (no extra API
// calls). Lower is safer. Reasons are shown so the ranking is auditable.
export function scoutScore(pool) {
  const a = pool?.attributes ?? {};
  const reasons = [];
  let score = 0;
  const reserve = num(a.reserve_in_usd) ?? 0;
  if (reserve >= 50_000) reasons.push(`reserve $${Math.round(reserve).toLocaleString('en-US')}`);
  else if (reserve >= 10_000) { score += 15; reasons.push(`thin reserve $${Math.round(reserve).toLocaleString('en-US')}`); }
  else if (reserve >= 1_000) { score += 35; reasons.push(`very thin reserve $${Math.round(reserve).toLocaleString('en-US')}`); }
  else { score += 55; reasons.push(`near-zero reserve $${reserve.toFixed(0)}`); }

  const vol = num(a.volume_usd?.h24) ?? 0;
  if (reserve > 0 && vol / reserve > 5) { score += 15; reasons.push('24h volume >5x reserve (churn/wash risk)'); }
  else if (vol > 0) reasons.push(`24h volume $${Math.round(vol).toLocaleString('en-US')}`);

  const tx = a.transactions?.h24;
  const traders = num(tx?.unique_traders);
  if (traders !== null) {
    if (traders >= 100) reasons.push(`${traders} unique traders 24h`);
    else if (traders >= 20) { score += 10; reasons.push(`only ${traders} unique traders 24h`); }
    else { score += 25; reasons.push(`only ${traders} unique traders 24h`); }
  }
  const chg = Math.abs(num(a.price_change_percentage?.h24) ?? 0);
  if (chg > 100) { score += 15; reasons.push(`|24h move| ${chg.toFixed(0)}%`); }
  return { score: Math.min(100, score), reasons };
}

export function rankScout(pools) {
  return (pools || [])
    .map((p) => ({
      name: p.attributes?.name ?? 'pool',
      reserveUsd: num(p.attributes?.reserve_in_usd),
      createdAt: p.attributes?.pool_created_at ?? null,
      tokenAddress: p.relationships?.base_token?.data?.id?.replace(/^solana_/, '') ?? null,
      ...scoutScore(p),
    }))
    .filter((p) => p.tokenAddress)
    .sort((a, b) => a.score - b.score || (b.reserveUsd || 0) - (a.reserveUsd || 0))
    // One row per token: several fresh pools can share the same base token.
    .filter((p, idx, arr) => arr.findIndex((x) => x.tokenAddress === p.tokenAddress) === idx);
}

// "Why did it move?" — explains 24h movement from pool data only:
// price change windows, volume vs reserve, buy/sell balance, unique traders.
// Descriptive, never predictive.
export function explainMove(pool) {
  const a = pool?.attributes ?? {};
  const lines = [];
  const chg = (k) => num(a.price_change_percentage?.[k]);
  const h24 = chg('h24'), h6 = chg('h6'), h1 = chg('h1');
  if (h24 !== null) {
    const dir = h24 > 1 ? 'up' : h24 < -1 ? 'down' : 'flat';
    lines.push(`Price ${dir} ${Math.abs(h24).toFixed(1)}% in 24h` +
      (h6 !== null ? `, ${h6 >= 0 ? '+' : ''}${h6.toFixed(1)}% in the last 6h` : '') +
      (h1 !== null ? `, ${h1 >= 0 ? '+' : ''}${h1.toFixed(1)}% in the last hour` : '') + '.');
    if (h6 !== null && Math.abs(h6) > 1 && Math.sign(h6) !== Math.sign(h24) && Math.abs(h24) > 5) {
      lines.push('The last 6h moved against the 24h trend — momentum may be reversing.');
    }
  }
  const vol = num(a.volume_usd?.h24), reserve = num(a.reserve_in_usd);
  if (vol !== null) {
    lines.push(`24h volume $${Math.round(vol).toLocaleString('en-US')}` +
      (reserve > 0 ? ` (${(vol / reserve).toFixed(1)}x pool reserve${vol / reserve > 5 ? ' — heavy churn, treat volume with suspicion' : ''})` : '') + '.');
  }
  const tx = a.transactions?.h24;
  if (tx) {
    const buys = num(tx.buys), sells = num(tx.sells), traders = num(tx.unique_traders);
    if (buys !== null && sells !== null && buys + sells > 0) {
      const buyShare = (buys / (buys + sells)) * 100;
      lines.push(`${buys.toLocaleString('en-US')} buys vs ${sells.toLocaleString('en-US')} sells in 24h (${buyShare.toFixed(0)}% buys)` +
        (traders !== null ? ` from ${traders.toLocaleString('en-US')} unique traders` : '') + '.');
      if (traders !== null && traders < 20 && vol > 10_000) {
        lines.push('High volume from very few traders — possible wash trading or a single whale.');
      }
    }
  }
  if (!lines.length) lines.push('No movement data returned by the API for this pool.');
  return lines;
}

// Scout digest: a dated Markdown report from ranked fresh pools.
export function buildDigest(ranked, fetchedAt) {
  const lines = [
    `# AIDA Lens scout digest — ${fetchedAt}`,
    '',
    `Freshest Solana pools ranked safest-first by scout risk (reserve,`,
    `volume/reserve churn, unique traders). Even the safest fresh pool is`,
    `speculative — run the full memo before touching anything.`,
    '',
    '| Scout risk | Pool | Reserve | Why |',
    '|---|---|---|---|',
    ...ranked.map((p) =>
      `| ${p.score}/100 | ${String(p.name).replace(/[|\r\n]+/g, ' ')} | $${Math.round(p.reserveUsd || 0).toLocaleString('en-US')} | ${p.reasons.join('; ')} |`),
    '',
    'Data provided by CoinGecko API. Read-only due-diligence aid, not financial advice.',
  ];
  return lines.join('\n');
}

// Ticker resolution candidates: aggregate reserve per base token across
// search results. A single deepest pool can be a clone with manipulated
// reserve (live example 11 Dec 2026: a POPCAT clone pool showed $210M
// reserve vs ~$2.5M across the real token's pools), so callers should
// verify the top candidates by holder count / GT Score before choosing.
export function candidateTokens(pools, limit = 3, query = '') {
  // Prefer pools where the query is the BASE token ("BONK / SOL"), not the
  // quote ("RAYCAT / RAY" must not resolve a RAY search to RAYCAT).
  const q = String(query).trim().toLowerCase().replace(/^\$/, '');
  const baseMatch = (p) => {
    const base = String(p.attributes?.name || '').split('/')[0].trim().toLowerCase();
    return q && base.replace(/^\$/, '') === q;
  };
  const matched = (pools || []).filter(baseMatch);
  const source = matched.length ? matched : (pools || []);
  const byToken = new Map();
  for (const p of source) {
    if (!p.id?.startsWith('solana_')) continue;
    const addr = p.relationships?.base_token?.data?.id?.replace(/^solana_/, '');
    if (!addr) continue;
    const cur = byToken.get(addr) || { address: addr, aggregateReserve: 0, poolCount: 0, name: p.attributes?.name };
    cur.aggregateReserve += num(p.attributes?.reserve_in_usd) ?? 0;
    cur.poolCount += 1;
    byToken.set(addr, cur);
  }
  return [...byToken.values()]
    .sort((a, b) => b.aggregateReserve - a.aggregateReserve)
    .slice(0, limit);
}

// Holder-label interpretation: concentration in labeled wallets (exchanges,
// known entities) is a different risk from concentration in anonymous ones.
// Live BONK 11 Dec 2026: top holder 10.6% unlabeled, #2 labeled "Wallet 3".
export function holderInsight(holders) {
  if (!Array.isArray(holders) || !holders.length) return null;
  const rows = holders.map((h) => ({
    rank: h.rank ?? null,
    label: h.label || null,
    pct: num(h.percentage ?? h.percent) ?? 0,
  }));
  const labeled = rows.filter((r) => r.label);
  const unlabeled = rows.filter((r) => !r.label);
  const sum = (xs) => xs.reduce((s, r) => s + r.pct, 0);
  const largestUnlabeled = unlabeled.length ? Math.max(...unlabeled.map((r) => r.pct)) : 0;
  const lines = [
    `Top-${rows.length} hold ${sum(rows).toFixed(1)}% of supply: ` +
    `${sum(labeled).toFixed(1)}% in ${labeled.length} labeled wallet(s), ` +
    `${sum(unlabeled).toFixed(1)}% in ${unlabeled.length} unlabeled wallet(s).`,
  ];
  if (largestUnlabeled >= 10) {
    lines.push(`Largest unlabeled wallet holds ${largestUnlabeled.toFixed(1)}% — a single anonymous seller could move the price hard.`);
  } else if (labeled.length && sum(labeled) > sum(unlabeled)) {
    lines.push('Most top-holder supply sits in labeled wallets — concentration is more likely custody/treasury than a hidden whale.');
  }
  return { lines, labeledShare: sum(labeled), unlabeledShare: sum(unlabeled), largestUnlabeled };
}
