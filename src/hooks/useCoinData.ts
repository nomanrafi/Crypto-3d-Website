// Live market data from CoinGecko (cached, refreshed every 60s) with static fallback.
import { useEffect, useState } from 'react';
import { COINS } from '../data/coins';

export type Market = {
  price: number;
  change24h: number;
  marketCap: number;
  volume: number;
  supply: number;
  sparkline: number[];
  live: boolean;
};

const URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=' +
  COINS.map((c) => c.coingeckoId).join(',') +
  '&sparkline=true&price_change_percentage=24h';
const CACHE_KEY = 'lumoranto-markets-v1';
const TTL = 60_000;

/** Deterministic fake 7d sparkline so the fallback still looks alive. */
function mockSpark(seed: number, price: number, change: number) {
  const pts: number[] = [];
  let v = price * (1 - change / 100) * 0.97;
  let s = seed * 9301 + 49297;
  for (let i = 0; i < 48; i++) {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280 - 0.5;
    v += r * price * 0.012 + (price - v) * 0.04;
    pts.push(v);
  }
  pts.push(price);
  return pts;
}

export const FALLBACK: Record<string, Market> = Object.fromEntries(
  COINS.map((c, i) => [
    c.id,
    { ...c.mock, sparkline: mockSpark(i + 1, c.mock.price, c.mock.change24h), live: false },
  ]),
);

function parse(json: any[]): Record<string, Market> {
  const out: Record<string, Market> = { ...FALLBACK };
  for (const c of COINS) {
    const row = json.find((r) => r.id === c.coingeckoId);
    if (!row) continue;
    const sp: number[] = row.sparkline_in_7d?.price ?? [];
    out[c.id] = {
      price: row.current_price,
      change24h: row.price_change_percentage_24h ?? 0,
      marketCap: row.market_cap,
      volume: row.total_volume,
      supply: row.circulating_supply,
      // downsample to ~50 points
      sparkline: sp.length ? sp.filter((_, i) => i % Math.ceil(sp.length / 50) === 0) : FALLBACK[c.id].sparkline,
      live: true,
    };
  }
  return out;
}

function readCache(): { at: number; data: Record<string, Market> } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function useCoinData() {
  const [data, setData] = useState<Record<string, Market>>(() => readCache()?.data ?? FALLBACK);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const cached = readCache();
      if (cached && Date.now() - cached.at < TTL) {
        setData(cached.data);
        return;
      }
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 8000);
        const res = await fetch(URL, { signal: ctrl.signal });
        clearTimeout(t);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const parsed = parse(await res.json());
        if (!alive) return;
        setData(parsed);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: parsed }));
        } catch {}
      } catch {
        // graceful fallback: keep last good data (cache or static mock)
      }
    };
    load();
    const id = setInterval(load, TTL);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return data;
}

export const fmtUsd = (v: number) =>
  v >= 1
    ? '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '$' + v.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

export const fmtBig = (v: number, prefix = '$') => {
  const abs = Math.abs(v);
  if (abs >= 1e12) return prefix + (v / 1e12).toFixed(2) + 'T';
  if (abs >= 1e9) return prefix + (v / 1e9).toFixed(2) + 'B';
  if (abs >= 1e6) return prefix + (v / 1e6).toFixed(2) + 'M';
  return prefix + v.toLocaleString('en-US');
};
