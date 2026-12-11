// CoinGecko onchain (GeckoTerminal) API client.
// Endpoints verified against docs.coingecko.com, 11 Dec 2026:
//   GET /onchain/networks/{network}/tokens/{address}?include=top_pools   (Token Data)
//   GET /onchain/networks/{network}/tokens/{address}/info                (Token Info: GT score, holders, mint/freeze authority)
//   GET /onchain/networks/{network}/tokens/{address}/top_holders         (Analyst plan and above)
//   GET /onchain/search/pools?query=...                                  (find pools by name/symbol/address)
// Auth: Analyst/Pro keys use header x-cg-pro-api-key on pro-api.coingecko.com;
// Demo keys use x-cg-demo-api-key on api.coingecko.com. Set COINGECKO_PLAN=demo for a demo key.

const PLAN = (process.env.COINGECKO_PLAN || 'pro').toLowerCase();
const BASE = process.env.COINGECKO_BASE_URL
  || (PLAN === 'demo' ? 'https://api.coingecko.com/api/v3' : 'https://pro-api.coingecko.com/api/v3');
const HEADER = PLAN === 'demo' ? 'x-cg-demo-api-key' : 'x-cg-pro-api-key';
export const NETWORK = 'solana';

export function hasKey() {
  return Boolean(process.env.COINGECKO_API_KEY);
}

async function get(path) {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) throw new Error('COINGECKO_API_KEY is not set (copy .env.example to .env)');
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { accept: 'application/json', [HEADER]: key },
      signal: AbortSignal.timeout(15_000),
    });
  } catch (err) {
    throw Object.assign(new Error('CoinGecko request failed or timed out — try again'), { status: 502, cause: err });
  }
  if (!res.ok) {
    // Log details server-side only; never echo upstream bodies to clients.
    const body = await res.text().catch(() => '');
    console.error(`CoinGecko ${res.status} on ${path}: ${body.slice(0, 200)}`);
    throw Object.assign(
      new Error(res.status === 404 ? 'Token not found on CoinGecko' : `CoinGecko returned ${res.status}`),
      { status: res.status === 404 ? 404 : 502 });
  }
  return res.json();
}

export const tokenData = (address) =>
  get(`/onchain/networks/${NETWORK}/tokens/${encodeURIComponent(address)}?include=top_pools`);

export const tokenInfo = (address) =>
  get(`/onchain/networks/${NETWORK}/tokens/${encodeURIComponent(address)}/info`);

export const topHolders = (address, holders = 10) =>
  get(`/onchain/networks/${NETWORK}/tokens/${encodeURIComponent(address)}/top_holders?holders=${holders}`);

export const searchPools = (query) =>
  get(`/onchain/search/pools?query=${encodeURIComponent(query)}`);

//   GET /onchain/networks/{network}/new_pools?page=1  (freshest pools; verified live 11 Dec 2026)
export const newPools = (page = 1) =>
  get(`/onchain/networks/${NETWORK}/new_pools?page=${page}`);

//   GET /onchain/networks/{network}/pools/{pool}/ohlcv/hour?aggregate=1&limit=48
//   (verified live 11 Dec 2026; ohlcv_list is newest-first [ts,o,h,l,c,volume])
export const poolOhlcv = (poolAddress, limit = 48) =>
  get(`/onchain/networks/${NETWORK}/pools/${encodeURIComponent(poolAddress)}/ohlcv/hour?aggregate=1&limit=${limit}`);
