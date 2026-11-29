import { lowEnd } from '../store';
// Coin configuration. Order = scroll order. `model` tweaks are per-GLB fine tuning on top of
// the automatic normalization in components/three/Coin.tsx.
export type CoinConfig = {
  id: string;
  name: string;
  ticker: string;
  coingeckoId: string;
  glb: string;
  color: string; // accent
  color2?: string; // optional 2nd gradient stop (SOL)
  description: string;
  model: { scale: number; y: number; rotY: number };
  mock: { price: number; change24h: number; marketCap: number; volume: number; supply: number };
};

const base = import.meta.env.BASE_URL;

export const HERO_ACCENT = '#4F7BFF';

export const COINS: CoinConfig[] = [
  {
    id: 'btc', name: 'Bitcoin', ticker: 'BTC', coingeckoId: 'bitcoin', glb: `${base}models/bitcoin.glb`,
    color: '#F7931A',
    description: 'The original decentralized digital currency — a scarce, borderless store of value secured by the largest proof-of-work network.',
    model: { scale: 1, y: 0, rotY: 0 },
    mock: { price: 96850, change24h: 1.84, marketCap: 1.91e12, volume: 3.8e10, supply: 19.79e6 },
  },
  {
    id: 'eth', name: 'Ethereum', ticker: 'ETH', coingeckoId: 'ethereum', glb: `${base}models/ethereum.glb`,
    color: '#8C8CFF',
    description: 'A programmable blockchain powering smart contracts, DeFi and NFTs — the settlement layer for thousands of apps.',
    model: { scale: 1.28, y: 0, rotY: 0 },
    mock: { price: 3420, change24h: -0.92, marketCap: 4.12e11, volume: 1.9e10, supply: 120.4e6 },
  },
  {
    id: 'sol', name: 'Solana', ticker: 'SOL', coingeckoId: 'solana', glb: `${base}models/solana.glb`,
    color: '#14F195', color2: '#9945FF',
    description: 'A high-throughput chain built for speed — sub-second finality and fees that cost a fraction of a cent.',
    model: { scale: 1.3, y: 0, rotY: 0 },
    mock: { price: 182.4, change24h: 3.27, marketCap: 8.6e10, volume: 4.1e9, supply: 472e6 },
  },
  {
    id: 'bnb', name: 'BNB', ticker: 'BNB', coingeckoId: 'binancecoin', glb: `${base}models/bnb.glb`,
    color: '#F3BA2F',
    description: 'The utility token of the BNB Chain ecosystem, used for fees, staking and access across a vast network of apps.',
    model: { scale: 1, y: 0, rotY: 0 },
    mock: { price: 642.1, change24h: 0.56, marketCap: 9.3e10, volume: 1.7e9, supply: 145.9e6 },
  },
  {
    id: 'ada', name: 'Cardano', ticker: 'ADA', coingeckoId: 'cardano', glb: `${base}models/cardano.glb`,
    color: '#3468D1',
    description: 'A research-driven proof-of-stake blockchain focused on security, sustainability and peer-reviewed design.',
    model: { scale: 1, y: 0, rotY: 0 },
    mock: { price: 0.71, change24h: -1.43, marketCap: 2.5e10, volume: 6.2e8, supply: 35.2e9 },
  },
  {
    id: 'xrp', name: 'XRP', ticker: 'XRP', coingeckoId: 'ripple', glb: `${base}models/xrp.glb`,
    color: '#A8B3C7',
    description: 'A fast, low-cost digital asset designed for global payments, settling cross-border transfers in seconds.',
    model: { scale: 1.3, y: 0, rotY: 0 },
    mock: { price: 2.18, change24h: 2.05, marketCap: 1.25e11, volume: 5.4e9, supply: 57.3e9 },
  },
];

// Phones / low-end: 61k-tri hand with 1K textures (0.5 MB) instead of the 188k-tri / 2K desktop hand.
// Same quantization space, so the wrist-neon coordinates in Hand.tsx still line up.
export const HAND_GLB = lowEnd ? `${base}models/hand_mobile.glb` : `${base}models/hand.glb`;
export const HAND_GLOW = `${base}models/hand_glow.webp`; // emissive mask for the neon cracks
